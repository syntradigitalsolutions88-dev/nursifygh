import os
import logging
import re
import threading
from django.conf import settings
from django.core.cache import cache
import html as html_lib
from django.conf import settings
from . import email_service
from .notifications import send_sms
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


def _render_outreach_html(personalized_text: str, image_url: str = "") -> str:
    frontend_url = getattr(settings, "FRONTEND_ORIGIN", "https://nursifygh.vercel.app").rstrip("/")
    escaped = html_lib.escape(personalized_text)
    linked = re.sub(
        r"(https?://[^\s<]+)",
        r'<a href="\1" style="color:#047857;font-weight:600;">\1</a>',
        escaped,
    )
    body_html = "<br>".join(linked.splitlines())
    clean_img = (image_url or "").strip()
    if clean_img.startswith("/"):
        clean_img = f"{frontend_url}{clean_img}"
    banner_html = (
        f'<img src="{html_lib.escape(clean_img)}" alt="NursifyGH" '
        'style="width:100%;max-height:290px;object-fit:cover;border-radius:10px;margin-bottom:16px;display:block;" />'
        if clean_img.startswith("https://")
        else ""
    )
    return f"""
    <div style="font-family:sans-serif;max-width:600px;margin:0 auto;padding:28px 20px;border:1px solid #e2e8f0;border-radius:12px;">
      <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:0.06em;color:#047857;margin-bottom:10px;">
        NursifyGH · Student Update
      </div>
      {banner_html}
      <div style="color:#1e293b;font-size:14px;line-height:1.65;margin-bottom:22px;">
        {body_html}
      </div>
      <a href="{frontend_url}/dashboard" style="display:inline-block;background:#047857;color:#ffffff;padding:11px 22px;text-decoration:none;border-radius:8px;font-weight:700;font-size:13px;">
        Open NursifyGH →
      </a>
    </div>
    """


def _send_bulk_emails_bg(rows: list[tuple[str, str]], subject: str, body_template: str, image_url: str = "") -> None:
    sent = 0
    for email, first_name in rows:
        try:
            personalized_subj = _personalize_outreach(subject, first_name)
            personalized = _personalize_outreach(body_template, first_name)
            ok = email_service.send_email(
                to=email,
                subject=personalized_subj,
                html=_render_outreach_html(personalized, image_url=image_url),
                text=personalized,
            )
            if ok:
                sent += 1
            else:
                logger.warning("Bulk outreach email failed for %s: %s", email, email_service.LAST_EMAIL_ERROR)
        except Exception:
            logger.exception("Bulk outreach email exception for %s", email)
    logger.info("Admin bulk outreach completed: %d/%d emails sent", sent, len(rows))


@api_view(["POST"])
@permission_classes([permissions.IsAdminUser])
def admin_send_bulk_email(request):
    audience = (request.data.get("audience") or "all").strip().lower()
    subject = (request.data.get("subject") or "").strip()
    message = (request.data.get("message") or "").strip()
    image_url = (request.data.get("image_url") or "").strip()
    test_email = (request.data.get("test_email") or "").strip()
    image_url = (request.data.get("image_url") or "").strip()

    if not subject or not message:
        return Response({"error": "Subject and message are required."}, status=status.HTTP_400_BAD_REQUEST)

    if not email_service._get_brevo_api_key() and not email_service._get_api_key():
        return Response(
            {"error": "No BREVO_API_KEY or RESEND_API_KEY set on Render. Use 'Open in Gmail App (BCC)' for manual bulk sending."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if test_email:
        ok = email_service.send_email(
            to=test_email,
            subject=_personalize_outreach(f"[TEST] {subject}", "Abraham"),
            html=_render_outreach_html(_personalize_outreach(message, "Abraham"), image_url=image_url),
            text=_personalize_outreach(message, "Abraham"),
        )
        if not ok:
            return Response({"error": email_service.LAST_EMAIL_ERROR or "Failed to send test email."}, status=status.HTTP_502_BAD_GATEWAY)
        return Response({"ok": True, "sent": 1, "mode": "test", "message": f"Test email delivered to {test_email}."})

    rows = [(_extract_full_name(u)[1], u.email) for u in _audience_queryset(audience) if u.email and "@" in u.email]
    if not rows:
        return Response({"error": "No valid recipient emails found for this audience."}, status=status.HTTP_400_BAD_REQUEST)

    sent, failed, last_err = 0, 0, ""
    for first_name, email in rows:
        body = _personalize_outreach(message, first_name)
        if email_service.send_email(to=email, subject=_personalize_outreach(subject, first_name), html=_render_outreach_html(body, image_url=image_url), text=body):
            sent += 1
        else:
            failed += 1
            last_err = email_service.LAST_EMAIL_ERROR or last_err

    if sent == 0:
        return Response({"error": last_err or "Email provider rejected all bulk emails."}, status=status.HTTP_502_BAD_GATEWAY)
    msg = f"Sent {sent}/{len(rows)} emails!" + (f" ({failed} failed: {last_err})" if failed else "")
    return Response({"ok": True, "sent": sent, "failed": failed, "mode": "bulk", "message": msg})


def _personalize_outreach(template: str, first_name: str) -> str:
    return (
        template
        .replace("{{first_name}}", first_name)
        .replace("{first_name}", first_name)
        .replace("[First Name]", first_name)
    )


def _send_bulk_sms_bg(rows: list[tuple[str, str]], body_template: str) -> None:
    sent = 0
    for phone, first_name in rows:
        try:
            personalized = _personalize_outreach(body_template, first_name)
            res = send_sms(phone=phone, message=personalized)
            if res.get("ok"):
                sent += 1
            else:
                logger.warning("Bulk outreach SMS failed for %s: %s", phone, res.get("detail"))
        except Exception:
            logger.exception("Bulk outreach SMS exception for %s", phone)
    logger.info("Admin bulk SMS outreach completed: %d/%d sent", sent, len(rows))


@api_view(["POST"])
@permission_classes([permissions.IsAdminUser])
def admin_send_direct_outreach(request):
    channel = (request.data.get("channel") or "email").strip().lower()
    user_ids = request.data.get("user_ids") or []
    subject = (request.data.get("subject") or "").strip()
    message = (request.data.get("message") or "").strip()
    image_url = (request.data.get("image_url") or "").strip()

    if channel not in ("email", "sms"):
        return Response({"error": "Channel must be email or sms."}, status=status.HTTP_400_BAD_REQUEST)
    if not user_ids or not isinstance(user_ids, list):
        return Response({"error": "Select at least one student."}, status=status.HTTP_400_BAD_REQUEST)
    if not message:
        return Response({"error": "Message body is required."}, status=status.HTTP_400_BAD_REQUEST)
    if channel == "email" and not subject:
        return Response({"error": "Email subject is required."}, status=status.HTTP_400_BAD_REQUEST)

    users = list(User.objects.filter(id__in=user_ids))
    if not users:
        return Response({"error": "No matching students found."}, status=status.HTTP_404_NOT_FOUND)

    if channel == "email":
        rows = []
        for u in users:
            if u.email and "@" in u.email:
                _, first_name = _extract_full_name(u)
                rows.append((u.email, first_name))
        if not rows:
            return Response({"error": "Selected student(s) have no valid email address."}, status=status.HTTP_400_BAD_REQUEST)

        if len(rows) <= 3:
            sent = 0
            last_err = ""
            for email, first_name in rows:
                personalized_subj = _personalize_outreach(subject, first_name)
                personalized_body = _personalize_outreach(message, first_name)
                ok = email_service.send_email(
                    to=email,
                    subject=personalized_subj,
                    html=_render_outreach_html(personalized_body, image_url=image_url),
                    text=personalized_body,
                )
                if ok:
                    sent += 1
                else:
                    last_err = email_service.LAST_EMAIL_ERROR or "Email provider rejected the request."
            if sent == 0:
                return Response({"error": last_err}, status=status.HTTP_502_BAD_GATEWAY)
            target_label = rows[0][0] if len(rows) == 1 else f"{sent}/{len(rows)} selected students"
            return Response({"ok": True, "sent": sent, "message": f"Email sent to {target_label}!"})

        threading.Thread(
            target=_send_bulk_emails_bg,
            args=(rows, subject, message, image_url),
            daemon=True,
        ).start()
        return Response({
            "ok": True,
            "queued": len(rows),
            "message": f"Queued personalized email to {len(rows)} selected students via Brevo/Resend.",
        })

    # channel == "sms"
    sms_url = (os.getenv("SMS_API_URL") or getattr(settings, "SMS_API_URL", "") or "").strip()
    sms_key = (os.getenv("SMS_API_KEY") or getattr(settings, "SMS_API_KEY", "") or "").strip()
    if not sms_url or not sms_key:
        return Response(
            {"error": "SMS gateway not configured yet. Add SMS_API_URL and SMS_API_KEY to backend/.env and Render."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    sms_rows = []
    for u in users:
        phone = (getattr(u, "phone_number", "") or "").strip()
        if phone:
            _, first_name = _extract_full_name(u)
            sms_rows.append((phone, first_name))

    if not sms_rows:
        return Response({"error": "Selected student(s) have no phone number."}, status=status.HTTP_400_BAD_REQUEST)

    if len(sms_rows) <= 3:
        sent = 0
        last_err = ""
        for phone, first_name in sms_rows:
            personalized_body = _personalize_outreach(message, first_name)
            res = send_sms(phone=phone, message=personalized_body)
            if res.get("ok"):
                sent += 1
            else:
                last_err = res.get("detail") or "Failed to send SMS."
        if sent == 0:
            return Response({"error": last_err}, status=status.HTTP_502_BAD_GATEWAY)
        target_label = sms_rows[0][0] if len(sms_rows) == 1 else f"{sent}/{len(sms_rows)} selected students"
        return Response({"ok": True, "sent": sent, "message": f"SMS sent to {target_label}!"})

    threading.Thread(
        target=_send_bulk_sms_bg,
        args=(sms_rows, message),
        daemon=True,
    ).start()
    return Response({
        "ok": True,
        "queued": len(sms_rows),
        "message": f"Queued personalized SMS to {len(sms_rows)} selected students.",
    })


@api_view(["POST"])
@permission_classes([permissions.IsAdminUser])
def admin_send_bulk_sms(request):
    audience = (request.data.get("audience") or "all").strip().lower()
    message = (request.data.get("message") or "").strip()
    test_phone = (request.data.get("test_phone") or "").strip()

    if not message:
        return Response(
            {"error": "Message body is required."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    sms_url = (os.getenv("SMS_API_URL") or getattr(settings, "SMS_API_URL", "") or "").strip()
    sms_key = (os.getenv("SMS_API_KEY") or getattr(settings, "SMS_API_KEY", "") or "").strip()
    if not sms_url or not sms_key:
        return Response(
            {"error": "SMS gateway not configured yet. Add SMS_API_URL and SMS_API_KEY to backend/.env and Render."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    if test_phone:
        personalized = _personalize_outreach(message, "Abraham")
        res = send_sms(phone=test_phone, message=personalized)
        if not res.get("ok"):
            return Response(
                {"error": res.get("detail") or "Failed to send test SMS."},
                status=status.HTTP_502_BAD_GATEWAY,
            )
        return Response({
            "ok": True,
            "queued": 1,
            "mode": "test",
            "message": f"Test SMS sent to {test_phone}.",
        })

    qs = _audience_queryset(audience)
    rows = []
    for u in qs:
        phone = (getattr(u, "phone_number", "") or "").strip()
        if phone:
            _, first_name = _extract_full_name(u)
            rows.append((phone, first_name))

    if not rows:
        return Response(
            {"error": "No valid recipient phone numbers found for this audience."},
            status=status.HTTP_400_BAD_REQUEST,
        )

    threading.Thread(
        target=_send_bulk_sms_bg,
        args=(rows, message),
        daemon=True,
    ).start()

    return Response({
        "ok": True,
        "queued": len(rows),
        "mode": "bulk",
        "message": f"Queued personalized bulk SMS to {len(rows)} students via Arkesel.",
    })
