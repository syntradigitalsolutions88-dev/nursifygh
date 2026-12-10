"""Subscription status, Free/Expired daily quotas, Squad Referrals & Bless-a-Friend gift codes."""

from __future__ import annotations

import logging

from datetime import timedelta

from django.db import transaction
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import DailyUsageQuota, GiftPassCode, PlanTier, User


def build_subscription_payload(user: User) -> dict:
    user.deactivate_expired_subscription()
    squad_code = user.ensure_squad_referral_code()
    quota = DailyUsageQuota.for_today(user)
    is_pro = bool(user.has_active_subscription or user.is_staff or user.is_superuser)
    now = timezone.now()
    is_expired = bool(
        not is_pro
        and user.subscription_expires_at is not None
        and user.subscription_expires_at <= now
    )
    days_remaining = 0
    if is_pro and user.subscription_expires_at and user.subscription_expires_at > now:
        delta = user.subscription_expires_at - now
        days_remaining = max(1, delta.days + (1 if delta.seconds > 0 else 0))

    qualified_recruits = list(
        user.squad_recruits.filter(squad_qualified=True).values("full_name", "institution", "date_joined")
    )
    total_qualified = len(qualified_recruits)
    slots_filled = total_qualified % 3
    unlocks_earned = total_qualified // 3

    gift_codes = list(
        user.created_gift_codes.filter(is_redeemed=False).values("code", "duration_days", "created_at")
    )

    return {
        "is_pro": is_pro,
        "is_expired": is_expired,
        "is_on_trial": bool(user.is_on_trial),
        "has_paid": bool(user.has_paid),
        "active_plan_tier": user.active_plan_tier or PlanTier.FREE,
        "subscription_expires_at": user.subscription_expires_at.isoformat() if user.subscription_expires_at else None,
        "days_remaining": days_remaining,
        "streak_shields": user.streak_shields,
        "quotas": {
            "mcqs": {
                "used": quota.mcqs_used,
                "limit": None if is_pro else DailyUsageQuota.FREE_DAILY_MCQS,
                "remaining": None if is_pro else max(0, DailyUsageQuota.FREE_DAILY_MCQS - quota.mcqs_used),
            },
            "ai_prompts": {
                "used": quota.ai_prompts_used,
                "limit": None if is_pro else DailyUsageQuota.FREE_DAILY_AI_PROMPTS,
                "remaining": None if is_pro else max(0, DailyUsageQuota.FREE_DAILY_AI_PROMPTS - quota.ai_prompts_used),
            },
            "weak_rescue": {
                "used": quota.weak_rescue_used,
                "limit": None if is_pro else DailyUsageQuota.FREE_DAILY_WEAK_RESCUE,
                "remaining": None if is_pro else max(0, DailyUsageQuota.FREE_DAILY_WEAK_RESCUE - quota.weak_rescue_used),
            },
            "ward_audio": {
                "used": quota.ward_audio_used,
                "limit": None if is_pro else DailyUsageQuota.FREE_DAILY_WARD_AUDIO,
                "remaining": None if is_pro else max(0, DailyUsageQuota.FREE_DAILY_WARD_AUDIO - quota.ward_audio_used),
            },
            "study_packs": {
                "used": user.lifetime_study_packs_used,
                "limit": None if is_pro else DailyUsageQuota.FREE_LIFETIME_STUDY_PACKS,
                "remaining": None if is_pro else max(0, DailyUsageQuota.FREE_LIFETIME_STUDY_PACKS - user.lifetime_study_packs_used),
            },
        },
        "squad_referral": {
            "code": squad_code,
            "total_qualified": total_qualified,
            "slots_filled": slots_filled,
            "slots_required": 3,
            "unlocks_earned": unlocks_earned,
            "campus_leader": total_qualified >= 9,
            "recruits": [
                {
                    "name": r["full_name"].split(" ")[0] if r["full_name"] else "Classmate",
                    "institution": r["institution"] or "NMTC / Health College",
                }
                for r in qualified_recruits[:12]
            ],
        },
        "gift_codes": gift_codes,
    }


class SubscriptionStatusView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        return Response(build_subscription_payload(request.user), status=status.HTTP_200_OK)


class ConsumeQuotaView(APIView):
    """Consumes 1 unit (or `amount`) of a capped Free/Expired feature quota."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        user = request.user
        feature = str((request.data or {}).get("feature") or "").strip().lower()
        amount = max(1, min(60, int((request.data or {}).get("amount") or 1)))

        user.deactivate_expired_subscription()
        if user.has_active_subscription or user.is_staff or user.is_superuser:
            return Response({"allowed": True, "is_pro": True, "status": build_subscription_payload(user)})

        quota = DailyUsageQuota.for_today(user)

        if feature == "mcqs":
            if quota.mcqs_used + amount > DailyUsageQuota.FREE_DAILY_MCQS:
                return Response(
                    {
                        "allowed": False,
                        "quota_exceeded": True,
                        "detail": f"You've reached today's {DailyUsageQuota.FREE_DAILY_MCQS} free practice questions. Upgrade to Pro for unlimited drills & 60-Q CBT exams.",
                        "status": build_subscription_payload(user),
                    },
                    status=status.HTTP_402_PAYMENT_REQUIRED,
                )
            quota.mcqs_used += amount
            quota.save(update_fields=["mcqs_used"])
        elif feature == "ai_prompts":
            if quota.ai_prompts_used + amount > DailyUsageQuota.FREE_DAILY_AI_PROMPTS:
                return Response(
                    {
                        "allowed": False,
                        "quota_exceeded": True,
                        "detail": f"You've used all {DailyUsageQuota.FREE_DAILY_AI_PROMPTS} free AI Tutor prompts for today. Upgrade to Pro for unlimited explanations.",
                        "status": build_subscription_payload(user),
                    },
                    status=status.HTTP_402_PAYMENT_REQUIRED,
                )
            quota.ai_prompts_used += amount
            quota.save(update_fields=["ai_prompts_used"])
        elif feature == "weak_rescue":
            if quota.weak_rescue_used + amount > DailyUsageQuota.FREE_DAILY_WEAK_RESCUE:
                return Response(
                    {
                        "allowed": False,
                        "quota_exceeded": True,
                        "detail": f"Daily limit of {DailyUsageQuota.FREE_DAILY_WEAK_RESCUE} free Weak-Topic Rescue questions reached.",
                        "status": build_subscription_payload(user),
                    },
                    status=status.HTTP_402_PAYMENT_REQUIRED,
                )
            quota.weak_rescue_used += amount
            quota.save(update_fields=["weak_rescue_used"])
        elif feature == "ward_audio":
            if quota.ward_audio_used + amount > DailyUsageQuota.FREE_DAILY_WARD_AUDIO:
                return Response(
                    {
                        "allowed": False,
                        "quota_exceeded": True,
                        "detail": f"You've listened to today's {DailyUsageQuota.FREE_DAILY_WARD_AUDIO} free Ward Audio tracks.",
                        "status": build_subscription_payload(user),
                    },
                    status=status.HTTP_402_PAYMENT_REQUIRED,
                )
            quota.ward_audio_used += amount
            quota.save(update_fields=["ward_audio_used"])
        elif feature == "study_packs":
            if user.lifetime_study_packs_used + amount > DailyUsageQuota.FREE_LIFETIME_STUDY_PACKS:
                return Response(
                    {
                        "allowed": False,
                        "quota_exceeded": True,
                        "detail": "You've used your 2 free full Snap to Study Pack conversions. Upgrade to Pro for unlimited packs, audio & PDF/Slides.",
                        "status": build_subscription_payload(user),
                    },
                    status=status.HTTP_402_PAYMENT_REQUIRED,
                )
            user.lifetime_study_packs_used += amount
            user.save(update_fields=["lifetime_study_packs_used"])
        else:
            return Response({"detail": "Unknown feature quota key."}, status=status.HTTP_400_BAD_REQUEST)

        return Response({"allowed": True, "is_pro": False, "status": build_subscription_payload(user)})


@transaction.atomic
def qualify_squad_referral(user_id: int) -> dict:
    """Atomically qualify a squad-referred student on first completed drill and reward inviter every 3 recruits."""
    user = User.objects.select_for_update().get(pk=user_id)
    if user.squad_qualified or not user.squad_referred_by_id:
        return {"qualified": bool(user.squad_qualified), "reward_granted": False}

    user.squad_qualified = True
    user.save(update_fields=["squad_qualified"])

    inviter = User.objects.select_for_update().get(pk=user.squad_referred_by_id)
    qualified_total = inviter.squad_recruits.filter(squad_qualified=True).count()
    reward_granted = False

    if qualified_total > 0 and qualified_total % 3 == 0:
        bonus_days = 30 if qualified_total == 9 else 7
        now = timezone.now()
        base = (
            inviter.subscription_expires_at
            if (inviter.subscription_expires_at and inviter.subscription_expires_at > now)
            else now
        )
        inviter.subscription_expires_at = base + timedelta(days=bonus_days)
        inviter.is_subscribed = True
        inviter.active_plan_tier = PlanTier.SQUAD_REWARD
        inviter.save(update_fields=["subscription_expires_at", "is_subscribed", "active_plan_tier"])
        reward_granted = True

    return {
        "qualified": True,
        "inviter_qualified_count": qualified_total,
        "reward_granted": reward_granted,
    }


def try_qualify_squad_referral(user) -> dict | None:
    """Zero-overhead safe hook called after quiz, mock exam, CBT, arena, or Blitz completion."""
    if not user or not getattr(user, "id", None):
        return None
    if getattr(user, "squad_qualified", True) or not getattr(user, "squad_referred_by_id", None):
        return None
    try:
        res = qualify_squad_referral(user.id)
        if res.get("qualified"):
            user.squad_qualified = True
        return res
    except Exception:
        logging.getLogger(__name__).exception("Squad referral qualification failed for user %s", getattr(user, "id", ""))
        return None


class QualifySquadReferralView(APIView):
    """Marks the current student's squad invite as qualified after completing their first drill."""

    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        return Response(qualify_squad_referral(request.user.pk))


class RedeemGiftCodeView(APIView):
    """Redeems a 'Bless-a-Friend' 7-day Sprint Pass code."""

    permission_classes = [permissions.IsAuthenticated]

    @transaction.atomic
    def post(self, request):
        code = str((request.data or {}).get("code") or "").strip().upper()
        if not code:
            return Response({"detail": "Enter a valid Bless-a-Friend gift code."}, status=status.HTTP_400_BAD_REQUEST)

        gift = GiftPassCode.objects.select_for_update().filter(code=code).first()
        if not gift:
            return Response({"detail": "Gift code not found. Double-check the code with your classmate."}, status=status.HTTP_404_NOT_FOUND)
        if gift.is_redeemed:
            return Response({"detail": "This gift code has already been redeemed."}, status=status.HTTP_400_BAD_REQUEST)
        if gift.created_by_id == request.user.id:
            return Response({"detail": "Share this code with a classmate — you cannot redeem your own gift code."}, status=status.HTTP_400_BAD_REQUEST)

        gift.is_redeemed = True
        gift.redeemed_by = request.user
        gift.redeemed_at = timezone.now()
        gift.save(update_fields=["is_redeemed", "redeemed_by", "redeemed_at"])

        now = timezone.now()
        user = request.user
        base = user.subscription_expires_at if (user.subscription_expires_at and user.subscription_expires_at > now) else now
        user.subscription_expires_at = base + timedelta(days=gift.duration_days)
        user.is_subscribed = True
        user.active_plan_tier = PlanTier.SPRINT_7
        user.save(update_fields=["subscription_expires_at", "is_subscribed", "active_plan_tier"])

        return Response({
            "detail": f"Gift redeemed! You unlocked {gift.duration_days} days of NursifyGH Pro.",
            "status": build_subscription_payload(user),
        })
