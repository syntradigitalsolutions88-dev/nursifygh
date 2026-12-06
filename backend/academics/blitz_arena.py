import random
import string
import time
import uuid

from django.contrib.auth import get_user_model
from django.core.cache import cache
from django.db.models import Avg, Count, Sum
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import NmcBlitzAttempt, Question

READY_POOL_KEY = "nursify_blitz_ready_pool_v1"


def _mask_name(full_name: str) -> str:
    parts = [p for p in (full_name or "").strip().split() if p]
    if not parts:
        return "Student"
    if len(parts) == 1:
        return parts[0]
    return f"{parts[0]} {parts[-1][0].upper()}."


def _is_admin_user(user) -> bool:
    if not user or not getattr(user, "is_authenticated", False):
        return False
    if getattr(user, "is_staff", False) or getattr(user, "is_superuser", False):
        return True
    return str(getattr(user, "role", "")).upper() == "ADMIN"


def _pick_blitz_questions(program: str, level: int, count: int = 15) -> list[dict]:
    prog = (program or "GENERAL").strip().upper()
    try:
        lvl = int(level or 100)
    except (TypeError, ValueError):
        lvl = 100

    base_qs = Question.objects.filter(
        review_status="APPROVED", is_published=True
    ).select_related("course").prefetch_related("choices")

    cohort_ids = list(base_qs.filter(course__program=prog, course__level=lvl).values_list("id", flat=True))
    chosen_ids = random.sample(cohort_ids, min(count, len(cohort_ids)))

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
        choices = sorted(list(q.choices.all()), key=lambda c: c.position)
        if len(choices) < 2:
            continue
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
        if isinstance(info, dict) and (now - float(info.get("updated_at", 0))) <= 90
    }
    if len(fresh) != len(pool):
        cache.set(READY_POOL_KEY, fresh, timeout=3600)
    return fresh


class BlitzLobbyView(APIView):
    """24/7 Blitz leaderboard + live 1v1 open challengers pool."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        User = get_user_model()
        uid_str = str(request.user.id)
        pool = _clean_ready_pool()

        # Refresh heartbeat if current user has 1v1 Ready toggle enabled
        if uid_str in pool:
            pool[uid_str]["updated_at"] = time.time()
            cache.set(READY_POOL_KEY, pool, timeout=3600)

        active_match_id = cache.get(f"nursify_blitz_user_match_{uid_str}")
        if active_match_id and not cache.get(f"nursify_blitz_match_{active_match_id}"):
            cache.delete(f"nursify_blitz_user_match_{uid_str}")
            active_match_id = None

        open_challengers = [
            {
                "user_id": info["user_id"],
                "name": info["name"],
                "program": info["program"],
                "level": info["level"],
                "wins": int(cache.get(f"nursify_blitz_duel_wins_{info['user_id']}") or 0),
            }
            for uid, info in pool.items()
            if uid != uid_str
        ]

        # Build accurate individual Blitz leaderboard from real attempts
        agg_rows = (
            NmcBlitzAttempt.objects.filter(user__is_staff=False, user__is_superuser=False)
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
            if not u or _is_admin_user(u):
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
            NmcBlitzAttempt.objects.filter(user__is_staff=False, user__is_superuser=False)
            .exclude(college_name="")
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
    """Return 15 real N&MC clinical scenario MCQs for Solo Blitz Sprint."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        program = getattr(request.user, "program", "GENERAL")
        level = getattr(request.user, "level", 100)
        try:
            count = max(5, min(25, int(request.query_params.get('count') or 15)))
        except ValueError:
            count = 15
        questions = _pick_blitz_questions(program, level, count=count)
        return Response({"questions": questions, "count": len(questions)})


class BlitzSprintSubmitView(APIView):
    """Record completed Solo Blitz Sprint in NmcBlitzAttempt."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        d = request.data or {}
        xp_score = max(0, int(d.get("xp_score") or 0))
        correct_count = max(0, int(d.get("correct_count") or 0))
        total_questions = max(1, int(d.get("total_questions") or 15))
        seconds_taken = max(1, int(d.get("seconds_taken") or 60))
        pct = min(100, round((correct_count / total_questions) * 100))

        if not _is_admin_user(request.user):
            NmcBlitzAttempt.objects.create(
                user=request.user,
                college_name=(str(d.get("college_name") or "").strip() or getattr(request.user, "institution", "") or "Independent Candidate")[:140],
                region=str(d.get("region") or "").strip()[:64],
                score=xp_score,
                total_questions=total_questions,
                percentage=pct,
                seconds_taken=seconds_taken,
            )

        return Response({"ok": True, "xp_score": xp_score, "percentage": pct}, status=status.HTTP_201_CREATED)


class BlitzDuelActionView(APIView):
    """24/7 Peer-to-Peer (1v1) matchmaking, friend room codes, and live score sync."""
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        d = request.data or {}
        action = str(d.get("action") or "").strip().upper()
        user = request.user
        uid_str = str(user.id)
        masked = _mask_name(user.full_name)
        prog = str(getattr(user, "program", "GENERAL")).upper()
        lvl = int(getattr(user, "level", 100) or 100)

        if action == "TOGGLE_READY":
            ready = bool(d.get("ready"))
            pool = _clean_ready_pool()
            if ready:
                pool[uid_str] = {
                    "user_id": str(user.id),
                    "name": masked,
                    "program": prog,
                    "level": lvl,
                    "updated_at": time.time(),
                }
            else:
                pool.pop(uid_str, None)
            cache.set(READY_POOL_KEY, pool, timeout=3600)
            return Response({"ok": True, "is_ready": uid_str in pool})

        if action == "CREATE_ROOM":
            code = "NMC-" + "".join(random.choices(string.ascii_uppercase + string.digits, k=3))
            questions = _pick_blitz_questions(prog, lvl, count=10)
            room = {
                "code": code,
                "host_id": str(user.id),
                "host_name": masked,
                "program": prog,
                "level": lvl,
                "questions": questions,
                "created_at": time.time(),
            }
            cache.set(f"nursify_blitz_room_{code}", room, timeout=900)
            return Response({"ok": True, "room_code": code})

        if action in ("JOIN_ROOM", "ACCEPT_OPEN"):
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
                opp_id = room["host_id"]
                opp_name = room["host_name"]
                opp_prog = room["program"]
                opp_lvl = room["level"]
                questions = room["questions"]
            else:
                opp_uid_str = str(d.get("opponent_id") or "").strip()
                pool = _clean_ready_pool()
                opp_info = pool.pop(opp_uid_str, None)
                pool.pop(uid_str, None)
                cache.set(READY_POOL_KEY, pool, timeout=3600)
                if not opp_info:
                    return Response({"ok": False, "detail": "Challenger just started another match or went offline."}, status=status.HTTP_404_NOT_FOUND)
                opp_id = opp_info["user_id"]
                opp_name = opp_info["name"]
                opp_prog = opp_info["program"]
                opp_lvl = opp_info["level"]
                questions = _pick_blitz_questions(prog, lvl, count=10)

            match_id = uuid.uuid4().hex[:12]
            match_data = {
                "match_id": match_id,
                "questions": questions,
                "players": {
                    str(opp_id): {
                        "user_id": str(opp_id),
                        "name": opp_name,
                        "program": opp_prog,
                        "level": opp_lvl,
                        "q_index": 0,
                        "score": 0,
                        "correct": 0,
                        "streak": 0,
                        "finished": False,
                        "recorded": False,
                    },
                    uid_str: {
                        "user_id": str(user.id),
                        "name": masked,
                        "program": prog,
                        "level": lvl,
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
            cache.set(f"nursify_blitz_user_match_{opp_id}", match_id, timeout=1800)
            cache.set(f"nursify_blitz_user_match_{uid_str}", match_id, timeout=1800)
            return Response({"ok": True, "match": match_data})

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

            # Check if match is complete and award winner bonus once
            p_list = list(players.values())
            winner_id = None
            if len(p_list) == 2 and all(p.get("finished") for p in p_list):
                p1, p2 = p_list[0], p_list[1]
                if p1["score"] > p2["score"]:
                    winner_id = p1["user_id"]
                elif p2["score"] > p1["score"]:
                    winner_id = p2["user_id"]
                elif p1["correct"] > p2["correct"]:
                    winner_id = p1["user_id"]
                elif p2["correct"] > p1["correct"]:
                    winner_id = p2["user_id"]

                if me and not me.get("recorded"):
                    me["recorded"] = True
                    won = str(winner_id) == str(user.id)
                    if won:
                        win_key = f"nursify_blitz_duel_wins_{user.id}"
                        cache.set(win_key, int(cache.get(win_key) or 0) + 1, timeout=60 * 60 * 24 * 365)
                    total_q = max(1, len(match_data.get("questions") or []))
                    final_xp = me["score"] + (150 if won else 0)
                    if not _is_admin_user(user):
                        NmcBlitzAttempt.objects.create(
                            user=user,
                            college_name=(getattr(user, "institution", "") or "Independent Candidate")[:140],
                            region="1v1 Duel",
                            score=final_xp,
                            total_questions=total_q,
                            percentage=min(100, round((me["correct"] / total_q) * 100)),
                            seconds_taken=max(10, int(d.get("seconds_taken") or 90)),
                        )

            cache.set(f"nursify_blitz_match_{match_id}", match_data, timeout=2700)
            return Response({"ok": True, "match": match_data, "winner_id": winner_id})

        if action == "LEAVE_MATCH":
            cache.delete(f"nursify_blitz_user_match_{uid_str}")
            return Response({"ok": True})

        return Response({"ok": False, "detail": "Unknown action."}, status=status.HTTP_400_BAD_REQUEST)
