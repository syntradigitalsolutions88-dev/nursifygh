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
SOLO_DURATION_SECONDS = 600  # Strict 10:00 wall clock for Solo & Friday Showdowns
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
        rationale = (q.rationale or choices[correct_idx].rationale or "Review standard clinical and examination protocol.").strip()
        out.append({
            "id": str(q.id),
            "course_code": getattr(q.course, "code", "GEN"),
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
    now = time.time()
    match_ids = list(cache.get(ACTIVE_MATCHES_KEY) or [])
    if not match_ids:
        return 0
    live_ids: list[str] = []
    for mid in match_ids:
        m = cache.get(f"nursify_blitz_match_{mid}")
        if isinstance(m, dict):
            expired = now >= float(m.get("expires_at") or (float(m.get("created_at", now)) + int(m.get("total_duration_seconds") or 420)))
            players = list((m.get("players") or {}).values())
            if not expired and not all(p.get("finished") for p in players):
                live_ids.append(mid)
    if len(live_ids) != len(match_ids):
        cache.set(ACTIVE_MATCHES_KEY, live_ids, timeout=3600)
    return len(live_ids)


def _settle_match_if_needed(match_data: dict, User) -> str | None:
    """Enforce strict wall-clock deadline and compute winner/standings once all players finish or time expires."""
    now = time.time()
    total_sec = int(match_data.get("total_duration_seconds") or (DEFAULT_DUEL_MINUTES * 60))
    created_at = float(match_data.get("created_at", now))
    expires_at = float(match_data.get("expires_at") or (created_at + total_sec))
    match_data["expires_at"] = expires_at
    match_data["remaining_seconds"] = max(0, round(expires_at - now))

    players = match_data.get("players", {})
    if now >= expires_at:
        for p_obj in players.values():
            p_obj["finished"] = True

    p_list = list(players.values())
    winner_id = None
    if len(p_list) >= 2 and all(p.get("finished") for p in p_list):
        sorted_p = sorted(p_list, key=lambda x: (-x["score"], -x["correct"]))
        top = sorted_p[0]
        runner_up = sorted_p[1]
        if top["score"] > runner_up["score"] or top["correct"] > runner_up["correct"]:
            winner_id = str(top["user_id"])

        total_q = max(1, len(match_data.get("questions") or []))
        strict_elapsed = max(10, min(total_sec, round(min(now, expires_at) - created_at)))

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
                        seconds_taken=strict_elapsed,
                    )

    return winner_id


def _notify_challenger_match_started(challenger_uid: str, match_data: dict) -> None:
    if challenger_uid and match_data.get("match_id"):
        cache.set(
            f"nursify_blitz_started_for_{challenger_uid}",
            match_data["match_id"],
            timeout=300,
        )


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
    now = time.time()
    total_sec = d_mins * 60

    players_map: dict[str, dict] = {}
    for prof in player_profiles:
        pid = str(prof["user_id"])
        _set_user_ready(pid, None)
        cache.delete(f"nursify_blitz_proposal_{pid}")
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
        "total_duration_seconds": total_sec,
        "remaining_seconds": total_sec,
        "max_players": len(players_map),
        "players": players_map,
        "created_at": now,
        "expires_at": now + total_sec,
    }
    cache.set(f"nursify_blitz_match_{match_id}", match_data, timeout=total_sec + 1800)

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

        started_match = None
        started_match_id = cache.get(f"nursify_blitz_started_for_{uid_str}")
        if started_match_id:
            cache.delete(f"nursify_blitz_started_for_{uid_str}")
            m_obj = cache.get(f"nursify_blitz_match_{started_match_id}")
            if isinstance(m_obj, dict):
                _settle_match_if_needed(m_obj, User)
                started_match = m_obj

        pending_proposal = cache.get(f"nursify_blitz_proposal_{uid_str}")
        if pending_proposal and (time.time() - float(pending_proposal.get("created_at", 0))) > 90:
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
            "started_match": started_match,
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
    """Issue N&MC Blitz / Friday Showdown questions with a strict 10-minute server deadline."""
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

        now = time.time()
        expires_at = now + SOLO_DURATION_SECONDS
        session_token = uuid.uuid4().hex
        cache.set(
            f"nursify_blitz_sess_{session_token}",
            {
                "user_id": str(request.user.id),
                "started_at": now,
                "expires_at": expires_at,
                "count": actual_count,
                "mode": activity_mode,
            },
            timeout=SOLO_DURATION_SECONDS + 180,
        )

        return Response({
            "questions": questions,
            "count": actual_count,
            "total_duration_seconds": SOLO_DURATION_SECONDS,
            "remaining_seconds": SOLO_DURATION_SECONDS,
            "xp_multiplier": 2 if activity_mode == "friday_lightning" else 1,
            "session_token": session_token,
        })


class BlitzSprintSubmitView(APIView):
    """Enforce strict server wall-clock timing & bounds before recording Solo / Friday Showdown attempt."""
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

        now = time.time()
        started_at = float(sess["started_at"])
        expires_at = float(sess.get("expires_at") or (started_at + SOLO_DURATION_SECONDS))
        # Strict wall-clock cap: anything submitted past expires_at is clamped to full duration
        clamped_end = min(now, expires_at + 2.0)
        server_elapsed = max(1, min(SOLO_DURATION_SECONDS, round(clamped_end - started_at)))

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
        from accounts.subscription_views import try_qualify_squad_referral
        try_qualify_squad_referral(request.user)

        return Response(
            {
                "ok": True,
                "xp_score": verified_xp,
                "percentage": pct,
                "server_elapsed": server_elapsed,
                "timed_out": now >= expires_at,
                "tab_switches": tab_switches,
            },
            status=status.HTTP_201_CREATED,
        )


class BlitzDuelActionView(APIView):
    """Strict-clock 2–4 Player Battles, Group Rooms & Rematch Invites."""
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

        if action in ("ACCEPT_OPEN", "PROPOSE_DUEL"):
            opp_uid_str = str(d.get("opponent_id") or "").strip()
            if not opp_uid_str or opp_uid_str == uid_str:
                return Response({"ok": False, "detail": "Invalid challenger."}, status=status.HTTP_400_BAD_REQUEST)

            opp_info = cache.get(f"nursify_blitz_ready_u_{opp_uid_str}")
            if not opp_info:
                return Response(
                    {"ok": False, "detail": "Student is no longer in the ready lobby."},
                    status=status.HTTP_404_NOT_FOUND,
                )

            if action == "ACCEPT_OPEN":
                agreed_q = int(opp_info.get("question_count") or DEFAULT_DUEL_QUESTIONS)
                agreed_m = int(opp_info.get("duration_minutes") or DEFAULT_DUEL_MINUTES)
                agreed_p = int(opp_info.get("max_players") or DEFAULT_MAX_PLAYERS)
            else:
                agreed_q, agreed_m, agreed_p = q_count, d_mins, 2

            proposal = {
                "proposal_id": uuid.uuid4().hex[:10],
                "kind": "challenge",
                "from_user": me_profile,
                "question_count": agreed_q,
                "duration_minutes": agreed_m,
                "max_players": agreed_p,
                "created_at": time.time(),
            }
            cache.set(f"nursify_blitz_proposal_{opp_uid_str}", proposal, timeout=90)
            return Response({
                "ok": True,
                "sent": True,
                "opponent_name": opp_info.get("name", "Classmate"),
                "proposal": proposal,
            })

        if action == "RESPOND_PROPOSAL":
            accept = bool(d.get("accept"))
            proposal = cache.get(f"nursify_blitz_proposal_{uid_str}")
            cache.delete(f"nursify_blitz_proposal_{uid_str}")
            if not accept or not proposal:
                return Response({"ok": True, "accepted": False})

            prop_q = int(proposal.get("question_count") or DEFAULT_DUEL_QUESTIONS)
            prop_m = int(proposal.get("duration_minutes") or DEFAULT_DUEL_MINUTES)

            if proposal.get("kind") == "rematch":
                rematch_profiles = proposal.get("players") or [me_profile, proposal["from_user"]]
                match_data = _create_multi_match(rematch_profiles, prop_q, prop_m)
                for prof in rematch_profiles:
                    if str(prof["user_id"]) != uid_str:
                        _notify_challenger_match_started(str(prof["user_id"]), match_data)
                return Response({"ok": True, "accepted": True, "match": match_data})

            from_user = proposal["from_user"]
            match_data = _create_multi_match([from_user, me_profile], prop_q, prop_m)
            _notify_challenger_match_started(str(from_user["user_id"]), match_data)
            return Response({"ok": True, "accepted": True, "match": match_data})

        if action == "REMATCH":
            prev_match_id = str(d.get("match_id") or "").strip()
            prev_match = cache.get(f"nursify_blitz_match_{prev_match_id}")
            if not prev_match:
                return Response({"ok": False, "detail": "Previous match expired. Start a new duel from the lobby."}, status=status.HTTP_404_NOT_FOUND)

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
            prop_q = int(prev_match.get("question_count") or DEFAULT_DUEL_QUESTIONS)
            prop_m = int(prev_match.get("duration_minutes") or DEFAULT_DUEL_MINUTES)

            sent_to = 0
            for prof in profiles:
                if str(prof["user_id"]) != uid_str:
                    rematch_prop = {
                        "proposal_id": uuid.uuid4().hex[:10],
                        "kind": "rematch",
                        "from_user": me_profile,
                        "players": profiles,
                        "question_count": prop_q,
                        "duration_minutes": prop_m,
                        "max_players": len(profiles),
                        "created_at": time.time(),
                    }
                    cache.set(f"nursify_blitz_proposal_{prof['user_id']}", rematch_prop, timeout=90)
                    sent_to += 1

            return Response({
                "ok": True,
                "invite_sent": True,
                "sent_to": sent_to,
                "detail": "Rematch invite sent! Match starts once your opponent accepts.",
            })

        if action == "SYNC_PROGRESS":
            match_id = str(d.get("match_id") or "").strip()
            match_data = cache.get(f"nursify_blitz_match_{match_id}")
            if not match_data:
                return Response({"ok": False, "detail": "Match ended."}, status=status.HTTP_404_NOT_FOUND)

            now = time.time()
            total_sec = int(match_data.get("total_duration_seconds") or (DEFAULT_DUEL_MINUTES * 60))
            expires_at = float(match_data.get("expires_at") or (float(match_data.get("created_at", now)) + total_sec))
            time_expired = now >= expires_at

            players = match_data.get("players", {})
            me = players.get(uid_str)
            if me and not me.get("finished"):
                if "q_index" in d:
                    me["q_index"] = max(me["q_index"], int(d.get("q_index") or 0))
                if "score" in d:
                    me["score"] = max(me["score"], int(d.get("score") or 0))
                if "correct" in d:
                    me["correct"] = max(me["correct"], int(d.get("correct") or 0))
                if "streak" in d:
                    me["streak"] = max(0, int(d.get("streak") or 0))
                if d.get("finished") or time_expired:
                    me["finished"] = True

            winner_id = _settle_match_if_needed(match_data, User)
            cache.set(f"nursify_blitz_match_{match_id}", match_data, timeout=total_sec + 1800)
            return Response({
                "ok": True,
                "match": match_data,
                "winner_id": winner_id,
                "timed_out": time_expired,
                "remaining_seconds": match_data.get("remaining_seconds", 0),
            })

        if action == "LEAVE_MATCH":
            return Response({"ok": True})

        return Response({"ok": False, "detail": "Unknown action."}, status=status.HTTP_400_BAD_REQUEST)
