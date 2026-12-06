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

READY_POOL_KEY = "nursify_blitz_ready_pool_v1"
SOLO_DURATION_SECONDS = 600  # 10 minutes for Solo & Friday Showdowns
DEFAULT_DUEL_QUESTIONS = 10
DEFAULT_DUEL_MINUTES = 7
ALLOWED_DUEL_QUESTIONS = (5, 10, 15, 20)
ALLOWED_DUEL_MINUTES = (3, 5, 7, 10)


def _normalize_duel_terms(q_raw, m_raw) -> tuple[int, int]:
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

    return q, m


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


def _clean_ready_pool() -> dict:
    now = time.time()
    pool = cache.get(READY_POOL_KEY) or {}
    fresh = {
        uid: info
        for uid, info in pool.items()
        if isinstance(info, dict) and (now - float(info.get("updated_at", 0))) <= 120
    }
    if len(fresh) != len(pool):
        cache.set(READY_POOL_KEY, fresh, timeout=3600)
    return fresh


def _create_duel_match(
    p1: dict,
    p2: dict,
    question_count: int,
    duration_minutes: int,
    questions: list[dict] | None = None,
) -> dict:
    q_count, d_mins = _normalize_duel_terms(question_count, duration_minutes)
    q_list = questions if questions else _pick_blitz_questions(p1.get("program", "GENERAL"), p1.get("level", 100), count=q_count)
    match_id = uuid.uuid4().hex[:12]
    p1_id = str(p1["user_id"])
    p2_id = str(p2["user_id"])

    match_data = {
        "match_id": match_id,
        "questions": q_list,
        "question_count": len(q_list),
        "duration_minutes": d_mins,
        "total_duration_seconds": d_mins * 60,
        "players": {
            p1_id: {
                "user_id": p1_id,
                "name": p1["name"],
                "program": p1["program"],
                "level": p1["level"],
                "q_index": 0,
                "score": 0,
                "correct": 0,
                "streak": 0,
                "finished": False,
                "recorded": False,
            },
            p2_id: {
                "user_id": p2_id,
                "name": p2["name"],
                "program": p2["program"],
                "level": p2["level"],
                "q_index": 0,
                "score": 0,
                "correct": 0,
                "streak": 0,
                "finished": False,
                "recorded": False,
            },
        },
        "created_at": time.time(),
    }
    cache.set(f"nursify_blitz_match_{match_id}", match_data, timeout=2700)
    cache.set(f"nursify_blitz_user_match_{p1_id}", match_id, timeout=1800)
    cache.set(f"nursify_blitz_user_match_{p2_id}", match_id, timeout=1800)
    return match_data


class BlitzLobbyView(APIView):
    """24/7 Blitz leaderboard + live 1v1 open challengers pool + rule proposals."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        User = get_user_model()
        uid_str = str(request.user.id)
        pool = _clean_ready_pool()

        if uid_str in pool:
            pool[uid_str]["updated_at"] = time.time()
            cache.set(READY_POOL_KEY, pool, timeout=3600)

        active_match_id = cache.get(f"nursify_blitz_user_match_{uid_str}")
        if active_match_id and not cache.get(f"nursify_blitz_match_{active_match_id}"):
            cache.delete(f"nursify_blitz_user_match_{uid_str}")
            active_match_id = None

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
            }
            for uid, info in pool.items()
            if uid != uid_str
        ]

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
            "is_ready": uid_str in pool,
            "my_question_count": int(my_ready_info.get("question_count") or DEFAULT_DUEL_QUESTIONS),
            "my_duration_minutes": int(my_ready_info.get("duration_minutes") or DEFAULT_DUEL_MINUTES),
            "pending_proposal": pending_proposal,
            "active_match_id": active_match_id,
            "open_challengers": open_challengers,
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
    """24/7 Peer-to-Peer (1v1) matchmaking with agreed question count & time + default preset."""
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
        q_count, d_mins = _normalize_duel_terms(d.get("question_count"), d.get("duration_minutes"))

        me_profile = {
            "user_id": uid_str,
            "name": masked,
            "program": prog,
            "level": lvl,
        }

        if action == "TOGGLE_READY":
            ready = bool(d.get("ready"))
            pool = _clean_ready_pool()
            if ready:
                pool[uid_str] = {
                    **me_profile,
                    "question_count": q_count,
                    "duration_minutes": d_mins,
                    "updated_at": time.time(),
                }
            else:
                pool.pop(uid_str, None)
                cache.delete(f"nursify_blitz_proposal_{uid_str}")
            cache.set(READY_POOL_KEY, pool, timeout=3600)
            return Response({
                "ok": True,
                "is_ready": uid_str in pool,
                "question_count": q_count,
                "duration_minutes": d_mins,
            })

        if action == "CREATE_ROOM":
            code = "NMC-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=3))
            questions = _pick_blitz_questions(prog, lvl, count=q_count)
            room = {
                "code": code,
                "host_id": uid_str,
                "host_name": masked,
                "program": prog,
                "level": lvl,
                "question_count": len(questions),
                "duration_minutes": d_mins,
                "questions": questions,
                "created_at": time.time(),
            }
            cache.set(f"nursify_blitz_room_{code}", room, timeout=900)
            return Response({
                "ok": True,
                "room_code": code,
                "question_count": len(questions),
                "duration_minutes": d_mins,
            })

        if action == "JOIN_ROOM":
            code = str(d.get("room_code") or "").strip().upper()
            if not code.startswith("NMC-") and len(code) == 3:
                code = f"NMC-{code}"
            room = cache.get(f"nursify_blitz_room_{code}")
            if not room:
                return Response({"ok": False, "detail": "Room code expired or not found."}, status=status.HTTP_404_NOT_FOUND)
            if str(room["host_id"]) == uid_str:
                return Response({"ok": False, "detail": "Share this code with a friend to join!"}, status=status.HTTP_400_BAD_REQUEST)
            cache.delete(f"nursify_blitz_room_{code}")
            opp_profile = {
                "user_id": str(room["host_id"]),
                "name": room["host_name"],
                "program": room["program"],
                "level": room["level"],
            }
            match_data = _create_duel_match(
                opp_profile,
                me_profile,
                int(room.get("question_count") or DEFAULT_DUEL_QUESTIONS),
                int(room.get("duration_minutes") or DEFAULT_DUEL_MINUTES),
                questions=room.get("questions"),
            )
            return Response({"ok": True, "match": match_data})

        if action == "ACCEPT_OPEN":
            opp_uid_str = str(d.get("opponent_id") or "").strip()
            pool = _clean_ready_pool()
            opp_info = pool.pop(opp_uid_str, None)
            pool.pop(uid_str, None)
            cache.set(READY_POOL_KEY, pool, timeout=3600)
            if not opp_info:
                return Response({"ok": False, "detail": "Challenger just started another match or went offline."}, status=status.HTTP_404_NOT_FOUND)

            agreed_q = int(opp_info.get("question_count") or DEFAULT_DUEL_QUESTIONS)
            agreed_m = int(opp_info.get("duration_minutes") or DEFAULT_DUEL_MINUTES)
            match_data = _create_duel_match(opp_info, me_profile, agreed_q, agreed_m)
            return Response({"ok": True, "match": match_data})

        if action == "PROPOSE_DUEL":
            opp_uid_str = str(d.get("opponent_id") or "").strip()
            pool = _clean_ready_pool()
            if opp_uid_str not in pool:
                return Response({"ok": False, "detail": "Student is no longer in the ready lobby."}, status=status.HTTP_404_NOT_FOUND)
            proposal = {
                "proposal_id": uuid.uuid4().hex[:10],
                "from_user": me_profile,
                "question_count": q_count,
                "duration_minutes": d_mins,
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
            pool = _clean_ready_pool()
            pool.pop(uid_str, None)
            pool.pop(str(from_user["user_id"]), None)
            cache.set(READY_POOL_KEY, pool, timeout=3600)

            match_data = _create_duel_match(
                me_profile,
                from_user,
                int(proposal.get("question_count") or DEFAULT_DUEL_QUESTIONS),
                int(proposal.get("duration_minutes") or DEFAULT_DUEL_MINUTES),
            )
            return Response({"ok": True, "accepted": True, "match": match_data})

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
            if len(p_list) == 2 and all(p.get("finished") for p in p_list):
                p1, p2 = p_list[0], p_list[1]
                if p1["score"] > p2["score"]:
                    winner_id = str(p1["user_id"])
                elif p2["score"] > p1["score"]:
                    winner_id = str(p2["user_id"])
                elif p1["correct"] > p2["correct"]:
                    winner_id = str(p1["user_id"])
                elif p2["correct"] > p1["correct"]:
                    winner_id = str(p2["user_id"])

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
                                region="1v1 Duel",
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
