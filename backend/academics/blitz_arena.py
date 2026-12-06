import random
import string
import time
import uuid

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.db.models import Avg, Count, Q, Sum
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import NmcBlitzAttempt, Question

READY_INDEX_KEY = "nursify_blitz_ready_ids_v2"
ACTIVE_MATCHES_KEY = "nursify_blitz_active_matches_v2"
SOLO_DURATION_SECONDS = 600  # 10 minutes for Solo & Friday Showdowns
DEFAULT_DUEL_QUESTIONS = 10
DEFAULT_DUEL_MINUTES = 7
DEFAULT_MAX_PLAYERS = 2
ALLOWED_DUEL_QUESTIONS = (5, 10, 15, 20)
ALLOWED_DUEL_MINUTES = (3, 5, 7, 10)
ALLOWED_MAX_PLAYERS = (2, 3, 4)


def _normalize_duel_terms(q_raw, m_raw, p_raw=DEFAULT_MAX_PLAYERS) -> tuple[int, int, int]:
    try:
        q = int(q_raw)
    except (TypeError, ValueError):
        q = DEFAULT_DUEL_QUESTIONS
    if q not in ALLOWED_DUEL_QUESTIONS:
        q = DEFAULT_DUEL_QUESTIONS

    try:
        m = int(m_raw)
    except (TypeError, ValueError):
        m = DEFAULT_DUEL_MINUTES
    if m not in ALLOWED_DUEL_MINUTES:
        m = DEFAULT_DUEL_MINUTES

    try:
        p = int(p_raw)
    except (TypeError, ValueError):
        p = DEFAULT_MAX_PLAYERS
    if p not in ALLOWED_MAX_PLAYERS:
        p = DEFAULT_MAX_PLAYERS

    return q, m, p


def _mask_name(full_name: str) -> str:
    parts = [p for p in (full_name or "").strip().split() if p]
    if not parts:
        return "Student"
    if len(parts) == 1:
        return parts[0]
    return f"{parts[0]} {parts[-1][0].upper()}."


def _pick_blitz_questions(program: str, level: int, count: int = 15, focus: str = "general") -> list[dict]:
    prog = (program or "GENERAL").strip().upper()
    try:
        lvl = int(level or 100)
    except (TypeError, ValueError):
        lvl = 100

    base_qs = Question.objects.filter(
        review_status="APPROVED", is_published=True
    ).select_related("course").prefetch_related("choices")

    chosen_ids: list = []

    if focus == "friday_ward":
        ward_qs = base_qs.filter(
            Q(course__title__icontains="pharm")
            | Q(course__title__icontains="medical")
            | Q(course__title__icontains="surgical")
            | Q(course__title__icontains="paediatric")
            | Q(course__title__icontains="pediatric")
            | Q(course__title__icontains="emergency")
            | Q(text__icontains="mg")
            | Q(text__icontains="mL")
            | Q(text__icontains="drop")
            | Q(text__icontains="dose")
        )
        ward_ids = list(ward_qs.filter(course__program=prog).values_list("id", flat=True))
        if len(ward_ids) < count:
            ward_ids = list(ward_qs.values_list("id", flat=True))
        chosen_ids.extend(random.sample(ward_ids, min(count, len(ward_ids))))

    if len(chosen_ids) < count:
        cohort_ids = list(
            base_qs.filter(course__program=prog, course__level=lvl)
            .exclude(id__in=chosen_ids)
            .values_list("id", flat=True)
        )
        chosen_ids.extend(random.sample(cohort_ids, min(count - len(chosen_ids), len(cohort_ids))))

    if len(chosen_ids) < count:
        prog_ids = list(
            base_qs.filter(course__program=prog)
            .exclude(id__in=chosen_ids)
            .values_list("id", flat=True)
        )
        chosen_ids.extend(random.sample(prog_ids, min(count - len(chosen_ids), len(prog_ids))))

    if len(chosen_ids) < count:
        any_ids = list(base_qs.exclude(id__in=chosen_ids).values_list("id", flat=True))
        chosen_ids.extend(random.sample(any_ids, min(count - len(chosen_ids), len(any_ids))))

    questions_map = {q.id: q for q in base_qs.filter(id__in=chosen_ids)}
    out = []
    for qid in chosen_ids:
        q = questions_map.get(qid)
        if not q:
            continue
        choices = list(q.choices.all())
        if len(choices) < 2:
            continue
        random.shuffle(choices)
        correct_idx = next((idx for idx, c in enumerate(choices) if c.is_correct), 0)
        rationale = (q.rationale or choices[correct_idx].rationale or "Review N&MC standard clinical protocol.").strip()
        out.append({
            "id": str(q.id),
            "course_code": getattr(q.course, "code", "NMC"),
            "stem": q.text.strip(),
            "options": [c.text.strip() for c in choices],
            "correctIndex": correct_idx,
            "rationale": rationale,
        })
    return out


def _set_user_ready(uid_str: str, info: dict | None) -> None:
    ids = set(cache.get(READY_INDEX_KEY) or [])
    if info is None:
        cache.delete(f"nursify_blitz_ready_u_{uid_str}")
        ids.discard(uid_str)
    else:
        info["updated_at"] = time.time()
        cache.set(f"nursify_blitz_ready_u_{uid_str}", info, timeout=120)
        ids.add(uid_str)
    cache.set(READY_INDEX_KEY, list(ids), timeout=3600)


def _get_ready_pool() -> dict[str, dict]:
    now = time.time()
    ids = list(cache.get(READY_INDEX_KEY) or [])
    fresh: dict[str, dict] = {}
    valid_ids: list[str] = []
    for uid in ids:
        info = cache.get(f"nursify_blitz_ready_u_{uid}")
        if isinstance(info, dict) and (now - float(info.get("updated_at", 0))) <= 120:
            fresh[uid] = info
            valid_ids.append(uid)
    if len(valid_ids) != len(ids):
        cache.set(READY_INDEX_KEY, valid_ids, timeout=3600)
    return fresh


def _count_active_battles() -> int:
    match_ids = list(cache.get(ACTIVE_MATCHES_KEY) or [])
    if not match_ids:
        return 0
    live_ids: list[str] = []
    for mid in match_ids:
        m = cache.get(f"nursify_blitz_match_{mid}")
        if isinstance(m, dict):
            players = list((m.get("players") or {}).values())
            if not all(p.get("finished") for p in players):
                live_ids.append(mid)
    if len(live_ids) != len(match_ids):
        cache.set(ACTIVE_MATCHES_KEY, live_ids, timeout=3600)
    return len(live_ids)


def _create_multi_match(
    player_profiles: list[dict],
    question_count: int,
    duration_minutes: int,
    questions: list[dict] | None = None,
) -> dict:
    q_count, d_mins, _ = _normalize_duel_terms(question_count, duration_minutes, len(player_profiles))
    lead = player_profiles[0]
    q_list = questions if questions else _pick_blitz_questions(lead.get("program", "GENERAL"), lead.get("level", 100), count=q_count)
    match_id = uuid.uuid4().hex[:12]

    players_map: dict[str, dict] = {}
    for prof in player_profiles:
        pid = str(prof["user_id"])
        _set_user_ready(pid, None)
        players_map[pid] = {
            "user_id": pid,
            "name": prof["name"],
            "program": prof["program"],
            "level": prof["level"],
            "q_index": 0,
            "score": 0,
            "correct": 0,
            "streak": 0,
            "finished": False,
            "recorded": False,
        }

    match_data = {
        "match_id": match_id,
        "questions": q_list,
        "question_count": len(q_list),
        "duration_minutes": d_mins,
        "total_duration_seconds": d_mins * 60,
        "max_players": len(players_map),
        "players": players_map,
        "created_at": time.time(),
    }
    cache.set(f"nursify_blitz_match_{match_id}", match_data, timeout=2700)
    for pid in players_map:
        cache.set(f"nursify_blitz_user_match_{pid}", match_id, timeout=1800)

    active_ids = list(cache.get(ACTIVE_MATCHES_KEY) or [])
    if match_id not in active_ids:
        active_ids.append(match_id)
        cache.set(ACTIVE_MATCHES_KEY, active_ids[-100:], timeout=3600)

    return match_data


class BlitzLobbyView(APIView):
    """24/7 Blitz leaderboard + fast cache-only (?light=1) 2–4 player concurrent lobby."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        User = get_user_model()
        uid_str = str(request.user.id)
        light = str(request.query_params.get("light") or "").strip().lower() in ("1", "true", "yes")
        pool = _get_ready_pool()

        if uid_str in pool:
            _set_user_ready(uid_str, pool[uid_str])

        active_match_id = cache.get(f"nursify_blitz_user_match_{uid_str}")
        if active_match_id and not cache.get(f"nursify_blitz_match_{active_match_id}"):
            cache.delete(f"nursify_blitz_user_match_{uid_str}")
            active_match_id = None

        # Check if user is waiting inside a multi-player room
        user_room_code = cache.get(f"nursify_blitz_user_room_{uid_str}")
        active_room = None
        if user_room_code:
            room_obj = cache.get(f"nursify_blitz_room_{user_room_code}")
            if isinstance(room_obj, dict):
                active_room = {
                    "code": room_obj["code"],
                    "host_id": room_obj["host_id"],
                    "max_players": room_obj["max_players"],
                    "question_count": room_obj["question_count"],
                    "duration_minutes": room_obj["duration_minutes"],
                    "players": room_obj["players"],
                }
            else:
                cache.delete(f"nursify_blitz_user_room_{uid_str}")

        pending_proposal = cache.get(f"nursify_blitz_proposal_{uid_str}")
        if pending_proposal and (time.time() - float(pending_proposal.get("created_at", 0))) > 60:
            cache.delete(f"nursify_blitz_proposal_{uid_str}")
            pending_proposal = None

        my_ready_info = pool.get(uid_str) or {}
        open_challengers = [
            {
                "user_id": str(info["user_id"]),
                "name": info["name"],
                "program": info["program"],
                "level": info["level"],
                "wins": int(cache.get(f"nursify_blitz_duel_wins_{info['user_id']}") or 0),
                "question_count": int(info.get("question_count") or DEFAULT_DUEL_QUESTIONS),
                "duration_minutes": int(info.get("duration_minutes") or DEFAULT_DUEL_MINUTES),
                "max_players": int(info.get("max_players") or DEFAULT_MAX_PLAYERS),
            }
            for uid, info in pool.items()
            if uid != uid_str
        ]

        base_payload = {
            "is_ready": uid_str in pool,
            "my_question_count": int(my_ready_info.get("question_count") or DEFAULT_DUEL_QUESTIONS),
            "my_duration_minutes": int(my_ready_info.get("duration_minutes") or DEFAULT_DUEL_MINUTES),
            "my_max_players": int(my_ready_info.get("max_players") or DEFAULT_MAX_PLAYERS),
            "pending_proposal": pending_proposal,
            "active_match_id": active_match_id,
            "active_room": active_room,
            "open_challengers": open_challengers,
            "active_battles_count": _count_active_battles(),
        }

        if light:
            return Response(base_payload)

        agg_rows = (
            NmcBlitzAttempt.objects.all()
            .values("user_id")
            .annotate(
                total_xp=Sum("score"),
                sprints=Count("id"),
                avg_acc=Avg("percentage"),
            )
        )
        users_by_id = {
            u.id: u
            for u in User.objects.filter(id__in=[r["user_id"] for r in agg_rows])
        }

        ranked = []
        for r in agg_rows:
            u = users_by_id.get(r["user_id"])
            if not u:
                continue
            wins = int(cache.get(f"nursify_blitz_duel_wins_{u.id}") or 0)
            xp = int(r["total_xp"] or 0)
            acc = round(float(r["avg_acc"] or 0), 1)
            rating = round(xp + (wins * 120) + (acc * 2.5))
            ranked.append({
                "user_id": str(u.id),
                "name": _mask_name(u.full_name),
                "program": getattr(u, "program", "GENERAL"),
                "level": getattr(u, "level", 100),
                "total_xp": xp,
                "sprints": int(r["sprints"] or 0),
                "avg_accuracy": acc,
                "duel_wins": wins,
                "rating": rating,
                "is_current_user": u.id == request.user.id,
            })

        ranked.sort(key=lambda x: (-x["rating"], -x["total_xp"], -x["avg_accuracy"]))
        for idx, item in enumerate(ranked, start=1):
            item["rank"] = idx

        college_rows = (
            NmcBlitzAttempt.objects.exclude(college_name="")
            .exclude(college_name="Independent Candidate")
            .values("college_name", "region")
            .annotate(
                attempts=Count("id"),
                total_xp=Sum("score"),
                avg_pct=Avg("percentage"),
            )
            .order_by("-total_xp", "-avg_pct")[:25]
        )

        return Response({
            **base_payload,
            "individuals": ranked[:25],
            "colleges": [
                {
                    "rank": idx + 1,
                    "college_name": c["college_name"],
                    "region": c["region"] or "Ghana",
                    "attempts": c["attempts"],
                    "total_xp": int(c["total_xp"] or 0),
                    "avg_pct": round(float(c["avg_pct"] or 0), 1),
                }
                for idx, c in enumerate(college_rows)
            ],
        })


class BlitzSprintQuestionsView(APIView):
    """Issue N&MC Blitz / Friday Showdown questions with a 10-minute server clock."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        program = getattr(request.user, "program", "GENERAL")
        level = getattr(request.user, "level", 100)
        activity_mode = str(request.query_params.get("mode") or "solo").strip().lower()
        try:
            count = max(5, min(25, int(request.query_params.get("count") or 15)))
        except ValueError:
            count = 15

        questions = _pick_blitz_questions(program, level, count=count, focus=activity_mode)
        actual_count = len(questions)

        session_token = uuid.uuid4().hex
        max_allowed_seconds = SOLO_DURATION_SECONDS + 30
        cache.set(
            f"nursify_blitz_sess_{session_token}",
            {
                "user_id": str(request.user.id),
                "started_at": time.time(),
                "count": actual_count,
                "mode": activity_mode,
                "max_seconds": max_allowed_seconds,
            },
            timeout=max_allowed_seconds + 120,
        )

        return Response({
            "questions": questions,
            "count": actual_count,
            "total_duration_seconds": SOLO_DURATION_SECONDS,
            "xp_multiplier": 2 if activity_mode == "friday_lightning" else 1,
            "session_token": session_token,
            "max_allowed_seconds": max_allowed_seconds,
        })


class BlitzSprintSubmitView(APIView):
    """Verify server clock & anti-cheat bounds before recording Solo / Friday Showdown attempt."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        d = request.data or {}
        session_token = str(d.get("session_token") or "").strip()
        sess = cache.get(f"nursify_blitz_sess_{session_token}") if session_token else None
        if session_token:
            cache.delete(f"nursify_blitz_sess_{session_token}")

        if not sess or str(sess.get("user_id")) != str(request.user.id):
            return Response(
                {"ok": False, "detail": "Invalid or expired quiz session. Score not recorded."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        server_elapsed = max(1, min(SOLO_DURATION_SECONDS, round(time.time() - float(sess["started_at"]))))
        raw_elapsed = round(time.time() - float(sess["started_at"]))
        max_seconds = int(sess.get("max_seconds") or (SOLO_DURATION_SECONDS + 30))
        if raw_elapsed > max_seconds:
            return Response(
                {"ok": False, "detail": "10-minute time limit exceeded on server clock."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        total_questions = max(1, int(sess.get("count") or d.get("total_questions") or 15))
        correct_count = max(0, min(total_questions, int(d.get("correct_count") or 0)))
        tab_switches = max(0, int(d.get("tab_switches") or 0))

        mode_bonus = 2 if sess.get("mode") == "friday_lightning" else 1
        max_possible_xp = correct_count * 470 * mode_bonus
        raw_xp = max(0, int(d.get("xp_score") or 0))
        verified_xp = min(raw_xp, max_possible_xp)
        if tab_switches >= 2:
            verified_xp = round(verified_xp * 0.5)

        pct = min(100, round((correct_count / total_questions) * 100))

        NmcBlitzAttempt.objects.create(
            user=request.user,
            college_name=(str(d.get("college_name") or "").strip() or getattr(request.user, "institution", "") or "Independent Candidate")[:140],
            region=str(d.get("region") or "").strip()[:64],
            score=verified_xp,
            total_questions=total_questions,
            percentage=pct,
            seconds_taken=server_elapsed,
        )

        return Response(
            {
                "ok": True,
                "xp_score": verified_xp,
                "percentage": pct,
                "server_elapsed": server_elapsed,
                "tab_switches": tab_switches,
            },
            status=status.HTTP_201_CREATED,
        )


class BlitzDuelActionView(APIView):
    """2–4 Player Concurrent Battles, Group Rooms, Agreed Rules & 1-Tap Rematch."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        User = get_user_model()
        d = request.data or {}
        action = str(d.get("action") or "").strip().upper()
        user = request.user
        uid_str = str(user.id)
        masked = _mask_name(user.full_name)
        prog = str(getattr(user, "program", "GENERAL")).upper()
        lvl = int(getattr(user, "level", 100) or 100)
        q_count, d_mins, max_players = _normalize_duel_terms(
            d.get("question_count"), d.get("duration_minutes"), d.get("max_players")
        )

        me_profile = {
            "user_id": uid_str,
            "name": masked,
            "program": prog,
            "level": lvl,
        }

        if action == "TOGGLE_READY":
            ready = bool(d.get("ready"))
            if ready:
                _set_user_ready(uid_str, {
                    **me_profile,
                    "question_count": q_count,
                    "duration_minutes": d_mins,
                    "max_players": max_players,
                })
            else:
                _set_user_ready(uid_str, None)
                cache.delete(f"nursify_blitz_proposal_{uid_str}")
            return Response({
                "ok": True,
                "is_ready": ready,
                "question_count": q_count,
                "duration_minutes": d_mins,
                "max_players": max_players,
            })

        if action == "CREATE_ROOM":
            code = "NMC-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=3))
            questions = _pick_blitz_questions(prog, lvl, count=q_count)
            room = {
                "code": code,
                "host_id": uid_str,
                "max_players": max_players,
                "question_count": len(questions),
                "duration_minutes": d_mins,
                "questions": questions,
                "players": [me_profile],
                "created_at": time.time(),
            }
            cache.set(f"nursify_blitz_room_{code}", room, timeout=900)
            cache.set(f"nursify_blitz_user_room_{uid_str}", code, timeout=900)
            return Response({
                "ok": True,
                "room": {
                    "code": code,
                    "host_id": uid_str,
                    "max_players": max_players,
                    "question_count": len(questions),
                    "duration_minutes": d_mins,
                    "players": [me_profile],
                },
            })

        if action == "JOIN_ROOM":
            code = str(d.get("room_code") or "").strip().upper()
            if not code.startswith("NMC-") and len(code) == 3:
                code = f"NMC-{code}"
            room = cache.get(f"nursify_blitz_room_{code}")
            if not room:
                return Response({"ok": False, "detail": "Room code expired, full, or already started."}, status=status.HTTP_404_NOT_FOUND)

            players = list(room.get("players") or [])
            if not any(str(p["user_id"]) == uid_str for p in players):
                if len(players) >= int(room.get("max_players") or 2):
                    return Response({"ok": False, "detail": "This battle room is already full."}, status=status.HTTP_409_CONFLICT)
                players.append(me_profile)
                room["players"] = players

            cache.set(f"nursify_blitz_user_room_{uid_str}", code, timeout=900)

            # Auto-start as soon as the target player count (2, 3, or 4) joins
            if len(players) >= int(room.get("max_players") or 2):
                cache.delete(f"nursify_blitz_room_{code}")
                for p in players:
                    cache.delete(f"nursify_blitz_user_room_{p['user_id']}")
                match_data = _create_multi_match(
                    players,
                    int(room.get("question_count") or DEFAULT_DUEL_QUESTIONS),
                    int(room.get("duration_minutes") or DEFAULT_DUEL_MINUTES),
                    questions=room.get("questions"),
                )
                return Response({"ok": True, "started": True, "match": match_data})

            cache.set(f"nursify_blitz_room_{code}", room, timeout=900)
            return Response({
                "ok": True,
                "started": False,
                "room": {
                    "code": room["code"],
                    "host_id": room["host_id"],
                    "max_players": room["max_players"],
                    "question_count": room["question_count"],
                    "duration_minutes": room["duration_minutes"],
                    "players": players,
                },
            })

        if action == "START_ROOM_NOW":
            code = str(d.get("room_code") or cache.get(f"nursify_blitz_user_room_{uid_str}") or "").strip().upper()
            room = cache.get(f"nursify_blitz_room_{code}")
            if not room:
                return Response({"ok": False, "detail": "Room not found."}, status=status.HTTP_404_NOT_FOUND)
            players = list(room.get("players") or [])
            if len(players) < 2:
                return Response({"ok": False, "detail": "Need at least 2 players in the room to start."}, status=status.HTTP_400_BAD_REQUEST)
            cache.delete(f"nursify_blitz_room_{code}")
            for p in players:
                cache.delete(f"nursify_blitz_user_room_{p['user_id']}")
            match_data = _create_multi_match(
                players,
                int(room.get("question_count") or DEFAULT_DUEL_QUESTIONS),
                int(room.get("duration_minutes") or DEFAULT_DUEL_MINUTES),
                questions=room.get("questions"),
            )
            return Response({"ok": True, "match": match_data})

        if action == "LEAVE_ROOM":
            code = str(d.get("room_code") or cache.get(f"nursify_blitz_user_room_{uid_str}") or "").strip().upper()
            cache.delete(f"nursify_blitz_user_room_{uid_str}")
            room = cache.get(f"nursify_blitz_room_{code}")
            if isinstance(room, dict):
                remaining = [p for p in (room.get("players") or []) if str(p["user_id"]) != uid_str]
                if not remaining or str(room.get("host_id")) == uid_str:
                    for p in remaining:
                        cache.delete(f"nursify_blitz_user_room_{p['user_id']}")
                    cache.delete(f"nursify_blitz_room_{code}")
                else:
                    room["players"] = remaining
                    cache.set(f"nursify_blitz_room_{code}", room, timeout=900)
            return Response({"ok": True})

        if action == "ACCEPT_OPEN":
            opp_uid_str = str(d.get("opponent_id") or "").strip()
            if not opp_uid_str or opp_uid_str == uid_str:
                return Response({"ok": False, "detail": "Invalid challenger."}, status=status.HTTP_400_BAD_REQUEST)

            lock_key = f"nursify_blitz_accept_lock_{opp_uid_str}"
            if not cache.add(lock_key, uid_str, timeout=5):
                return Response(
                    {"ok": False, "detail": "Another student just matched with this challenger! Pick another online student."},
                    status=status.HTTP_409_CONFLICT,
                )

            try:
                opp_info = cache.get(f"nursify_blitz_ready_u_{opp_uid_str}")
                if not opp_info:
                    return Response(
                        {"ok": False, "detail": "Challenger just started another match or went offline."},
                        status=status.HTTP_404_NOT_FOUND,
                    )

                target_players = int(opp_info.get("max_players") or 2)
                agreed_q = int(opp_info.get("question_count") or DEFAULT_DUEL_QUESTIONS)
                agreed_m = int(opp_info.get("duration_minutes") or DEFAULT_DUEL_MINUTES)

                # If the challenger requested a 3-player or 4-player battle, open a group room with both players inside
                if target_players > 2:
                    _set_user_ready(opp_uid_str, None)
                    _set_user_ready(uid_str, None)
                    code = "NMC-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=3))
                    questions = _pick_blitz_questions(opp_info.get("program", prog), opp_info.get("level", lvl), count=agreed_q)
                    room = {
                        "code": code,
                        "host_id": opp_uid_str,
                        "max_players": target_players,
                        "question_count": len(questions),
                        "duration_minutes": agreed_m,
                        "questions": questions,
                        "players": [
                            {
                                "user_id": opp_uid_str,
                                "name": opp_info["name"],
                                "program": opp_info["program"],
                                "level": opp_info["level"],
                            },
                            me_profile,
                        ],
                        "created_at": time.time(),
                    }
                    cache.set(f"nursify_blitz_room_{code}", room, timeout=900)
                    cache.set(f"nursify_blitz_user_room_{opp_uid_str}", code, timeout=900)
                    cache.set(f"nursify_blitz_user_room_{uid_str}", code, timeout=900)
                    return Response({"ok": True, "room_created": True, "room": room})

                match_data = _create_multi_match([opp_info, me_profile], agreed_q, agreed_m)
                return Response({"ok": True, "match": match_data})
            finally:
                cache.delete(lock_key)

        if action == "PROPOSE_DUEL":
            opp_uid_str = str(d.get("opponent_id") or "").strip()
            opp_info = cache.get(f"nursify_blitz_ready_u_{opp_uid_str}")
            if not opp_info:
                return Response({"ok": False, "detail": "Student is no longer in the ready lobby."}, status=status.HTTP_404_NOT_FOUND)
            proposal = {
                "proposal_id": uuid.uuid4().hex[:10],
                "from_user": me_profile,
                "question_count": q_count,
                "duration_minutes": d_mins,
                "max_players": 2,
                "created_at": time.time(),
            }
            cache.set(f"nursify_blitz_proposal_{opp_uid_str}", proposal, timeout=65)
            return Response({"ok": True, "proposal": proposal})

        if action == "RESPOND_PROPOSAL":
            accept = bool(d.get("accept"))
            proposal = cache.get(f"nursify_blitz_proposal_{uid_str}")
            cache.delete(f"nursify_blitz_proposal_{uid_str}")
            if not accept or not proposal:
                return Response({"ok": True, "accepted": False})

            from_user = proposal["from_user"]
            match_data = _create_multi_match(
                [me_profile, from_user],
                int(proposal.get("question_count") or DEFAULT_DUEL_QUESTIONS),
                int(proposal.get("duration_minutes") or DEFAULT_DUEL_MINUTES),
            )
            return Response({"ok": True, "accepted": True, "match": match_data})

        if action == "REMATCH":
            prev_match_id = str(d.get("match_id") or "").strip()
            prev_match = cache.get(f"nursify_blitz_match_{prev_match_id}")
            if not prev_match:
                return Response({"ok": False, "detail": "Previous match expired. Start a new duel from the lobby."}, status=status.HTTP_404_NOT_FOUND)

            rematch_key = f"nursify_blitz_rematch_for_{prev_match_id}"
            existing_rematch_id = cache.get(rematch_key)
            if existing_rematch_id:
                rematch_data = cache.get(f"nursify_blitz_match_{existing_rematch_id}")
                if rematch_data:
                    return Response({"ok": True, "match": rematch_data})

            prev_players = list((prev_match.get("players") or {}).values())
            if len(prev_players) < 2:
                return Response({"ok": False, "detail": "Not enough players for rematch."}, status=status.HTTP_400_BAD_REQUEST)

            profiles = [
                {
                    "user_id": str(p["user_id"]),
                    "name": p["name"],
                    "program": p["program"],
                    "level": p["level"],
                }
                for p in prev_players
            ]
            rematch_data = _create_multi_match(
                profiles,
                int(prev_match.get("question_count") or DEFAULT_DUEL_QUESTIONS),
                int(prev_match.get("duration_minutes") or DEFAULT_DUEL_MINUTES),
            )
            cache.set(rematch_key, rematch_data["match_id"], timeout=600)
            return Response({"ok": True, "match": rematch_data})

        if action == "SYNC_PROGRESS":
            match_id = str(d.get("match_id") or "").strip()
            match_data = cache.get(f"nursify_blitz_match_{match_id}")
            if not match_data:
                return Response({"ok": False, "detail": "Match ended."}, status=status.HTTP_404_NOT_FOUND)

            players = match_data.get("players", {})
            me = players.get(uid_str)
            if me:
                if "q_index" in d:
                    me["q_index"] = max(me["q_index"], int(d.get("q_index") or 0))
                if "score" in d:
                    me["score"] = max(me["score"], int(d.get("score") or 0))
                if "correct" in d:
                    me["correct"] = max(me["correct"], int(d.get("correct") or 0))
                if "streak" in d:
                    me["streak"] = max(0, int(d.get("streak") or 0))
                if d.get("finished"):
                    me["finished"] = True

            limit_sec = int(match_data.get("total_duration_seconds") or (DEFAULT_DUEL_MINUTES * 60))
            elapsed_match = time.time() - float(match_data.get("created_at", time.time()))
            if elapsed_match >= limit_sec:
                for p_obj in players.values():
                    p_obj["finished"] = True

            p_list = list(players.values())
            winner_id = None
            if len(p_list) >= 2 and all(p.get("finished") for p in p_list):
                sorted_p = sorted(p_list, key=lambda x: (-x["score"], -x["correct"]))
                top = sorted_p[0]
                runner_up = sorted_p[1]
                # Tie check between 1st and 2nd
                if top["score"] > runner_up["score"] or top["correct"] > runner_up["correct"]:
                    winner_id = str(top["user_id"])

                total_q = max(1, len(match_data.get("questions") or []))
                for p_uid, p_obj in players.items():
                    if not p_obj.get("recorded"):
                        p_obj["recorded"] = True
                        won = winner_id == str(p_uid)
                        if won:
                            win_key = f"nursify_blitz_duel_wins_{p_uid}"
                            cache.set(win_key, int(cache.get(win_key) or 0) + 1, timeout=60 * 60 * 24 * 365)
                        final_xp = p_obj["score"] + (150 if won else 0)
                        p_user = User.objects.filter(id=p_uid).first()
                        if p_user:
                            NmcBlitzAttempt.objects.create(
                                user=p_user,
                                college_name=(getattr(p_user, "institution", "") or "Independent Candidate")[:140],
                                region=f"{len(p_list)}P Arena",
                                score=final_xp,
                                total_questions=total_q,
                                percentage=min(100, round((p_obj["correct"] / total_q) * 100)),
                                seconds_taken=max(10, min(limit_sec, int(d.get("seconds_taken") or 90))),
                            )

            cache.set(f"nursify_blitz_match_{match_id}", match_data, timeout=2700)
            return Response({"ok": True, "match": match_data, "winner_id": winner_id})

        if action == "LEAVE_MATCH":
            cache.delete(f"nursify_blitz_user_match_{uid_str}")
            return Response({"ok": True})

        return Response({"ok": False, "detail": "Unknown action."}, status=status.HTTP_400_BAD_REQUEST)
