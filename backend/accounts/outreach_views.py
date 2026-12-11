import logging
import re
import threading
from django.conf import settings
from django.core.cache import cache
from django.core.mail import send_mail
from django.db.models import Q
from django.utils import timezone
from rest_framework import permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.response import Response

from .models import User

logger = logging.getLogger(__name__)


def _to_ghana_wa_phone(raw: str) -> str:
    digits = re.sub(r"\D+", "", str(raw or ""))
    if not digits:
        return ""
    if digits.startswith("233") and len(digits) == 12:
        return digits
    if digits.startswith("0") and len(digits) == 10:
        return "233" + digits[1:]
    if len(digits) == 9:
        return "233" + digits
    return digits


def _audience_queryset(audience: str):
    now = timezone.now()
    qs = User.objects.filter(is_active=True, is_staff=False, is_superuser=False)
    if audience == "expired":
        return qs.filter(
            Q(is_subscribed=False) | Q(subscription_expires_at__lte=now)
        ).order_by("-subscription_expires_at", "-date_joined")
    if audience == "trial_unpaid":
        paid_filter = Q(has_paid=False) if hasattr(User, "has_paid") else Q(is_subscribed=False)
        return qs.filter(paid_filter).order_by("-date_joined")
    return qs.order_by("-date_joined")


def _extract_phone(u: User) -> str:
    for attr in ("phone_number", "whatsapp_number", "momo_number", "phone"):
        val = (getattr(u, attr, "") or "").strip()
        if val:
            return val
    return ""


def _extract_full_name(u: User) -> tuple[str, str]:
    full_name = (getattr(u, "full_name", "") or "").strip()
    if not full_name:
        parts = [
            (getattr(u, "first_name", "") or "").strip(),
            (getattr(u, "last_name", "") or "").strip(),
        ]
        full_name = " ".join([p for p in parts if p]).strip()
    if not full_name:
        full_name = (u.email.split("@")[0] if u.email else "Student").replace(".", " ").title()
    first_name = full_name.split()[0] if full_name else "Student"
    return full_name, first_name


@api_view(["GET"])
@permission_classes([permissions.IsAdminUser])
def admin_outreach_recipients(request):
    audience = (request.query_params.get("audience") or "all").strip().lower()
    force_refresh = (request.query_params.get("refresh") or "").strip() == "1"
    cache_key = f"admin_outreach_recipients_v2:{audience}"

    if not force_refresh:
        cached_payload = cache.get(cache_key)
        if cached_payload is not None:
            return Response(cached_payload)

    qs = _audience_queryset(audience)
    total_count = qs.count()
    now = timezone.now()

    recipients = []
    email_count = 0
    whatsapp_count = 0

    for u in qs[:600]:
        raw_phone = _extract_phone(u)
        wa_phone = _to_ghana_wa_phone(raw_phone)
        has_email = bool(u.email and "@" in u.email)
        if has_email:
            email_count += 1
        if wa_phone:
            whatsapp_count += 1

        exp = getattr(u, "subscription_expires_at", None)
        if exp and exp > now and getattr(u, "is_subscribed", False):
            sub_status = "Active"
        elif exp:
            sub_status = f"Expired ({exp.strftime('%d %b %Y')})"
        else:
            sub_status = "Free Plan"

        full_name, first_name = _extract_full_name(u)

        recipients.append({
            "id": str(u.id),
            "full_name": full_name,
            "first_name": first_name,
            "email": u.email or "",
            "phone_number": raw_phone,
            "wa_phone": wa_phone,
            "program": getattr(u, "program", "") or "RGN",
            "level": getattr(u, "level", "") or "",
            "institution": getattr(u, "institution", "") or "",
            "status": sub_status,
        })

    payload = {
        "audience": audience,
        "total": total_count,
        "email_count": email_count,
        "whatsapp_count": whatsapp_count,
        "recipients": recipients,
    }
    cache.set(cache_key, payload, timeout=60)
    return Response(payload)


def _send_bulk_emails_bg(rows: list[tuple[str, str]], subject: str, body_template: str, from_email: str) -> None:
    sent = 0
    for email, first_name in rows:
        try:
            personalized = (
                body_template
                .replace("{{first_name}}", first_name)
                .replace("[First Name]", first_name)
            )
            send_mail(
                subject=subject,
                message=personalized,
                from_email=from_email,
                recipient_list=[email],
                fail_silently=True,
            )
            sent += 1
        except Exception:
            logger.exception("Bulk outreach email failed for %s", email)
    logger.info("Admin bulk outreach completed: %d/%d emails sent", sent, len(rows))


@api_view(["POST"])
@permission_classes([permissions.IsAdminUser])
def admin_send_bulk_email(request):
    audience = (request.data.get("audience") or "all").strip().lower()
    subject = (request.data.get("subject") or "").strip()
    message = (request.data.get("message") or "").strip()
    test_email = (request.data.get("test_email") or "").strip()

    if not subject or not message:
        return Response(
            {"error": "Subject and message are required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    from_email = getattr(settings, "DEFAULT_FROM_EMAIL", None) or getattr(settings, "EMAIL_HOST_USER", "noreply@nursifygh.com")

    if test_email:
        personalized = message.replace("{{first_name}}", "Abraham").replace("[First Name]", "Abraham")
        send_mail(
            subject=f"[TEST] {subject}",
            message=personalized,
            from_email=from_email,
            recipient_list=[test_email],
            fail_silently=False,
        )
        return Response({"ok": True, "queued": 1, "mode": "test", "message": f"Test email sent to {test_email}."})

    qs = _audience_queryset(audience)
    rows = []
    for u in qs:
        if u.email and "@" in u.email:
            _, first_name = _extract_full_name(u)
            rows.append((u.email, first_name))

    if not rows:
        return Response({"error": "No valid recipient emails found for this audience."}, status=status.HTTP_400_BAD_REQUEST)

    threading.Thread(
        target=_send_bulk_emails_bg,
        args=(rows, subject, message, from_email),
        daemon=True,
    ).start()

    return Response({
        "ok": True,
        "queued": len(rows),
        "mode": "bulk",
        "message": f"Queued personalized bulk email to {len(rows)} students in the background.",
    })
