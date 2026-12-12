from django.db.models import F, Q
from django.utils import timezone
from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import UserActivityLog, VibePost

BLOCKED_WORDS = {
    "fuck", "shit", "bitch", "bastard", "whore", "slut", "idiot", "stupid",
    "fool", "scam", "fraud", "porn", "sex", "nude",
}


def _clean_text(text: str) -> str:
    cleaned = " ".join((text or "").strip().split())
    words = cleaned.split(" ")
    masked = []
    for w in words:
        alpha = "".join(ch for ch in w.lower() if ch.isalpha())
        if alpha in BLOCKED_WORDS:
            masked.append("***")
        else:
            masked.append(w)
    return " ".join(masked)


def _serialize_post(post: VibePost, user):
    if post.is_anonymous:
        author_label = f"Anonymous {post.program or 'Student'} · L{post.level or 100}"
    else:
        first = (getattr(post.user, "full_name", "") or "Student").strip().split()[0]
        author_label = f"{first} · {post.program or 'Student'} L{post.level or 100}"

    return {
        "id": post.pk,
        "category": post.category,
        "body": post.body,
        "is_anonymous": post.is_anonymous,
        "author_label": author_label,
        "program": post.program or "HEALTH",
        "level": post.level or 100,
        "laugh_count": post.laugh_count,
        "heart_count": post.heart_count,
        "pray_count": post.pray_count,
        "fire_count": post.fire_count,
        "is_mine": post.user_id == user.pk,
        "created_at": post.created_at,
    }


class VibeHubFeedView(APIView):
    """Lists campus vibe posts and allows students to post confessional/ward gist or spin daily vibe."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        sort_mode = (request.query_params.get("sort") or "recent").strip().lower()
        category = (request.query_params.get("category") or "").strip().upper()
        only_mine = (request.query_params.get("mine") or "").strip().lower() in ("1", "true", "yes")

        qs = VibePost.objects.filter(is_hidden=False).select_related("user")
        if category and category != "ALL":
            qs = qs.filter(category=category)
        if only_mine:
            qs = qs.filter(user=request.user)

        if sort_mode == "trending":
            qs = qs.annotate(
                total_reactions=F("laugh_count") + F("heart_count") + F("pray_count") + F("fire_count")
            ).order_by("-total_reactions", "-created_at")
        else:
            qs = qs.order_by("-created_at")

        posts = [_serialize_post(p, request.user) for p in qs[:40]]

        now = timezone.now()
        today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
        spun_today = UserActivityLog.objects.filter(
            user=request.user,
            feature_key="VIBE_DAILY_SPIN",
            created_at__gte=today_start,
        ).exists()

        vibe_xp = UserActivityLog.objects.filter(
            user=request.user,
            feature_key__in=["VIBE_DAILY_SPIN", "VIBE_POST", "VIBE_REACT"],
        ).count() * 25

        return Response({
            "posts": posts,
            "spun_today": spun_today,
            "vibe_xp": vibe_xp,
            "referral_code": getattr(request.user, "referral_code", "") or "",
        })

    def post(self, request):
        action = (request.data.get("action") or "create_post").strip().lower()
        now = timezone.now()

        if action == "daily_spin":
            today_start = now.replace(hour=0, minute=0, second=0, microsecond=0)
            if UserActivityLog.objects.filter(
                user=request.user,
                feature_key="VIBE_DAILY_SPIN",
                created_at__gte=today_start,
            ).exists():
                return Response(
                    {"detail": "You already claimed today's Vibe Spin! Come back tomorrow for a fresh reward."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            perks = [
                "Golden Ward Badge +50 Vibe XP",
                "Campus Trendsetter Boost +50 Vibe XP",
                "Study Resilience Streak +50 Vibe XP",
                "Hostel VIP Aura +50 Vibe XP",
                "Exam Confidence Surge +50 Vibe XP",
            ]
            day_idx = now.timetuple().tm_yday + (request.user.pk.int % 7)
            reward = perks[day_idx % len(perks)]

            UserActivityLog.objects.create(
                user=request.user,
                action_type="VIBE",
                feature_key="VIBE_DAILY_SPIN",
                route_path="/dashboard",
                summary=f"Vibe Spin Reward: {reward}"[:255],
                program=str(getattr(request.user, "program", "") or "")[:24],
            )
            vibe_xp = UserActivityLog.objects.filter(
                user=request.user,
                feature_key__in=["VIBE_DAILY_SPIN", "VIBE_POST", "VIBE_REACT"],
            ).count() * 25
            return Response({"ok": True, "reward": reward, "spun_today": True, "vibe_xp": vibe_xp})

        raw_body = _clean_text(request.data.get("body") or "")
        if len(raw_body) < 6:
            return Response(
                {"detail": "Write at least 6 characters to share on the Campus Vibe Wall."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        if len(raw_body) > 320:
            raw_body = raw_body[:320]

        cat = (request.data.get("category") or "WARD_GIST").strip().upper()
        valid_cats = {k for k, _ in VibePost.CATEGORY_CHOICES}
        if cat not in valid_cats:
            cat = "WARD_GIST"

        is_anon = bool(request.data.get("is_anonymous", True))
        prog_code = str(getattr(request.user, "program", "") or "").upper()
        short_prog = {
            "GENERAL": "RGN",
            "MIDWIFERY": "RM",
            "PSYCHIATRIC": "RPN",
            "COMMUNITY": "CHN",
        }.get(prog_code, prog_code[:6] or "HEALTH")
        lvl_val = int(getattr(request.user, "level", 100) or 100)

        post = VibePost.objects.create(
            user=request.user,
            category=cat,
            body=raw_body,
            is_anonymous=is_anon,
            program=short_prog,
            level=lvl_val,
        )

        UserActivityLog.objects.create(
            user=request.user,
            action_type="VIBE",
            feature_key="VIBE_POST",
            route_path="/dashboard",
            summary=f"Posted {cat} on Vibe Hub"[:255],
            program=short_prog[:24],
        )

        vibe_xp = UserActivityLog.objects.filter(
            user=request.user,
            feature_key__in=["VIBE_DAILY_SPIN", "VIBE_POST", "VIBE_REACT"],
        ).count() * 25

        return Response(
            {"ok": True, "post": _serialize_post(post, request.user), "vibe_xp": vibe_xp},
            status=status.HTTP_201_CREATED,
        )


class VibePostReactView(APIView):
    """Handles reactions (laugh, heart, pray, fire) and community auto-hide reporting."""

    permission_classes = [IsAuthenticated]

    def post(self, request, post_id: int):
        try:
            post = VibePost.objects.get(pk=post_id, is_hidden=False)
        except VibePost.DoesNotExist:
            return Response({"detail": "Post not found."}, status=status.HTTP_404_NOT_FOUND)

        kind = (request.data.get("reaction") or "").strip().lower()
        field_map = {
            "laugh": "laugh_count",
            "heart": "heart_count",
            "pray": "pray_count",
            "fire": "fire_count",
        }

        if kind == "report":
            post.report_count = F("report_count") + 1
            post.save(update_fields=["report_count"])
            post.refresh_from_db()
            if post.report_count >= 3:
                post.is_hidden = True
                post.save(update_fields=["is_hidden"])
            return Response({"ok": True, "hidden": post.is_hidden})

        field_name = field_map.get(kind)
        if not field_name:
            return Response({"detail": "Invalid reaction."}, status=status.HTTP_400_BAD_REQUEST)

        setattr(post, field_name, F(field_name) + 1)
        post.save(update_fields=[field_name])
        post.refresh_from_db()

        UserActivityLog.objects.create(
            user=request.user,
            action_type="VIBE",
            feature_key="VIBE_REACT",
            route_path="/dashboard",
            summary=f"Reacted {kind} to vibe #{post.pk}"[:255],
            program=str(getattr(request.user, "program", "") or "")[:24],
        )

        return Response({"ok": True, "post": _serialize_post(post, request.user)})
