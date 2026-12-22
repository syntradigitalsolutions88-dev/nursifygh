"""API views for the payments app."""

from __future__ import annotations

import logging
import threading
import uuid as _uuid

import requests
from django.conf import settings
from django.utils import timezone
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import PLAN_CATALOG, PaymentProvider, PaymentStatus, PaymentTransaction
from .serializers import (
    InitiateCheckoutSerializer,
    ManualPaymentSubmitSerializer,
    PaymentTransactionSerializer,
)
from .services import (
    initiate_paystack_checkout,
    verify_paystack_transaction,
    process_hubtel_webhook,
    process_paystack_webhook,
    record_webhook_event,
    verify_hubtel_signature,
    verify_paystack_signature,
)

logger = logging.getLogger(__name__)

MANUAL_MOMO_NUMBER = "0556025785"
MANUAL_MOMO_NAME = "ABRAHAM DIVINE DIAME"
MANUAL_PRICE_GHS = 80  # Matches PLAN_CATALOG["SEMESTER_120"] (120 days)
ADMIN_NOTIFICATION_EMAIL = "syntradigitalsolutions88@gmail.com"


# ─── Email helpers ────────────────────────────────────────────────────────────


def _send_email_in_background(subject: str, body: str, recipient: str) -> None:
    """Send an email via Resend's HTTPS API in a background thread."""
    try:
        api_key = getattr(settings, "RESEND_API_KEY", None)
        if not api_key:
            logger.error("RESEND_API_KEY is missing from settings")
            return

        response = requests.post(
            "https://api.resend.com/emails",
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            json={
                "from": "NursifyGH <onboarding@resend.dev>",
                "to": [recipient],
                "subject": subject,
                "text": body,
            },
            timeout=10,
        )

        if response.status_code in (200, 201):
            logger.info("Email sent via Resend to %s", recipient)
        else:
            logger.error(
                "Resend API error: %s - %s",
                response.status_code,
                response.text[:500],
            )
    except Exception as exc:
        logger.error("Failed to send email via Resend: %s", exc)


def notify_admin_new_payment(txn, manual_reference: str, manual_note: str = "") -> None:
    """Queue an email to the admin in a background thread."""
    try:
        subject = f"🔔 New payment: GHS {txn.amount_ghs} from {txn.student.full_name}"
        body = (
            f"NEW MANUAL PAYMENT SUBMITTED\n"
            f"{'=' * 50}\n\n"
            f"Student:       {txn.student.full_name}\n"
            f"Email:         {txn.student.email}\n"
            f"Plan Tier:     {txn.plan_tier} ({txn.duration_days} days)\n"
            f"Amount:        GHS {txn.amount_ghs}\n"
            f"MoMo Ref:      {manual_reference}\n"
            f"System Ref:    {txn.reference}\n"
            f"Note:          {manual_note or '(none)'}\n\n"
            f"{'=' * 50}\n\n"
            f"ACTION REQUIRED:\n"
            f"1. Check your MoMo app for GHS {txn.amount_ghs} from {txn.student.full_name}\n"
            f"2. If the payment arrived, approve here:\n"
            f"   https://nursifygh-api.onrender.com/admin/payments/paymenttransaction/\n"
        )

        threading.Thread(
            target=_send_email_in_background,
            args=(subject, body, ADMIN_NOTIFICATION_EMAIL),
            daemon=True,
        ).start()
    except Exception as exc:
        logger.error("Failed to queue admin notification email: %s", exc)


def _notify_student_subscription_active(txn: PaymentTransaction) -> None:
    """Send the 'subscription active' email to the student."""
    try:
        from accounts.email_service import send_subscription_activated

        txn.student.refresh_from_db()
        send_subscription_activated(
            to=txn.student.email,
            full_name=txn.student.full_name,
            expires_at=txn.student.subscription_expires_at,
        )
    except Exception:
        logger.exception(
            "Failed to send subscription activated email to %s",
            txn.student.email,
        )


# ─── Checkout & history ───────────────────────────────────────────────────────


class InitiateCheckoutView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, *args, **kwargs):
        serializer = InitiateCheckoutSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        provider = serializer.validated_data["provider"]
        plan_tier = serializer.validated_data.get("plan_tier") or "SEMESTER_120"
        amount = serializer.validated_data.get("amount_ghs")
        duration = serializer.validated_data.get("duration_days")
        reference = serializer.validated_data.get("reference") or None
        callback_url = serializer.validated_data.get("callback_url") or None

        if provider != PaymentProvider.PAYSTACK:
            return Response(
                {"detail": f"Provider {provider} is not yet supported for checkout."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        txn = initiate_paystack_checkout(
            student=request.user,
            plan_tier=plan_tier,
            amount_ghs=amount,
            duration_days=duration,
            reference=reference,
            callback_url=callback_url,
        )
        return Response(
            PaymentTransactionSerializer(txn).data,
            status=status.HTTP_201_CREATED,
        )


class TransactionListView(generics.ListAPIView):
    serializer_class = PaymentTransactionSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return PaymentTransaction.objects.filter(
            student=self.request.user
        ).order_by("-initiated_at")


class TransactionDetailView(generics.RetrieveAPIView):
    serializer_class = PaymentTransactionSerializer
    permission_classes = (permissions.IsAuthenticated,)
    lookup_field = "id"

    def get_queryset(self):
        return PaymentTransaction.objects.filter(student=self.request.user)


# ─── Webhooks ─────────────────────────────────────────────────────────────────


class PaystackWebhookView(APIView):
    permission_classes = (permissions.AllowAny,)
    authentication_classes = ()

    def post(self, request, *args, **kwargs):
        signature = request.headers.get("x-paystack-signature", "").lower()
        raw_body = request.body

        if not verify_paystack_signature(raw_body, signature):
            logger.warning("Paystack webhook rejected: bad signature.")
            return Response({"detail": "Invalid signature."}, status=401)

        payload = request.data
        event_id = (
            payload.get("data", {}).get("id")
            or payload.get("id")
            or request.headers.get("x-paystack-webhook-id")
            or f"paystack-{payload.get('event', 'unknown')}-{id(payload)}"
        )
        event_id = str(event_id)
        event_type = payload.get("event", "")

        event, created = record_webhook_event(
            provider=PaymentProvider.PAYSTACK,
            event_id=event_id,
            event_type=event_type,
            payload=payload,
        )
        if not created:
            logger.info("Duplicate Paystack webhook: %s — skipping.", event_id)
            return Response({"detail": "duplicate", "idempotent": True})

        try:
            process_paystack_webhook(event)
        except Exception as exc:
            logger.exception("Paystack webhook processing failed: %s", exc)
            event.processing_error = str(exc)
            event.save(update_fields=["processing_error"])
            return Response({"detail": "processing_error"}, status=500)

        return Response({"detail": "processed"})


class HubtelWebhookView(APIView):
    permission_classes = (permissions.AllowAny,)
    authentication_classes = ()

    def post(self, request, *args, **kwargs):
        signature = request.headers.get("x-hubtel-signature", "").lower()
        raw_body = request.body

        if not verify_hubtel_signature(raw_body, signature):
            logger.warning("Hubtel webhook rejected: bad signature.")
            return Response({"detail": "Invalid signature."}, status=401)

        payload = request.data
        data = payload.get("Data", {}) or {}
        event_id = (
            data.get("TransactionId")
            or payload.get("TransactionId")
            or f"hubtel-{data.get('ClientReference', 'unknown')}"
        )
        event_id = str(event_id)
        event_type = payload.get("Status", "") or "hubtel.event"

        event, created = record_webhook_event(
            provider=PaymentProvider.HUBTEL,
            event_id=event_id,
            event_type=event_type,
            payload=payload,
        )
        if not created:
            logger.info("Duplicate Hubtel webhook: %s — skipping.", event_id)
            return Response({"detail": "duplicate", "idempotent": True})

        try:
            process_hubtel_webhook(event)
        except Exception as exc:
            logger.exception("Hubtel webhook processing failed: %s", exc)
            event.processing_error = str(exc)
            event.save(update_fields=["processing_error"])
            return Response({"detail": "processing_error"}, status=500)

        return Response({"detail": "processed"})


# ─── Dev simulation ────────────────────────────────────────────────────────────


class DevSimulatePaystackPaymentView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, *args, **kwargs):
        if not settings.DEBUG:
            return Response({"detail": "Dev-only endpoint is disabled."}, status=403)

        reference = request.data.get("reference")
        if not reference:
            return Response({"detail": "reference is required."}, status=400)

        txn = PaymentTransaction.objects.filter(
            reference=reference, student=request.user
        ).first()
        if not txn:
            return Response({"detail": "Transaction not found."}, status=404)

        if txn.status == PaymentStatus.SUCCESS:
            return Response({"detail": "Already marked SUCCESS."}, status=200)

        txn.mark_success(provider_reference=reference)
        txn.student.activate_subscription(
            days=txn.duration_days, reference=txn.reference
        )

        # NEW: Send the subscription activated email
        _notify_student_subscription_active(txn)

        record_webhook_event(
            provider=PaymentProvider.PAYSTACK,
            event_id=f"dev_sim_{reference}_{int(timezone.now().timestamp())}",
            event_type="charge.success",
            payload={"_dev_simulated": True},
        )

        return Response({"detail": "processed (dev simulation)"})


# ─── Manual MoMo payment flow ─────────────────────────────────────────────────


class ManualPaymentInfoView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request, *args, **kwargs):
        pending = (
            PaymentTransaction.objects.filter(
                student=request.user,
                provider=PaymentProvider.MANUAL,
                status=PaymentStatus.AWAITING_REVIEW,
            )
            .order_by("-initiated_at")
            .first()
        )

        pending_data = None
        if pending:
            pending_data = {
                "id": str(pending.id),
                "reference": pending.reference,
                "manual_reference": pending.manual_reference,
                "manual_note": pending.manual_note,
                "plan_tier": pending.plan_tier,
                "amount_ghs": str(pending.amount_ghs),
                "duration_days": pending.duration_days,
                "submitted_at": pending.initiated_at.isoformat(),
            }

        return Response({
            "momo_number": MANUAL_MOMO_NUMBER,
            "momo_name": MANUAL_MOMO_NAME,
            "amount_ghs": str(MANUAL_PRICE_GHS),
            "duration_days": 120,
            "paystack_enabled": bool(getattr(settings, "PAYSTACK_SECRET_KEY", "")),
            "pending": pending_data,
        })


class ManualPaymentInitiateView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, *args, **kwargs):
        raw_tier = str((request.data or {}).get("plan_tier") or "SEMESTER_120").strip().upper()
        plan = PLAN_CATALOG.get(raw_tier, PLAN_CATALOG["SEMESTER_120"])

        awaiting = PaymentTransaction.objects.filter(
            student=request.user,
            provider=PaymentProvider.MANUAL,
            status=PaymentStatus.AWAITING_REVIEW,
        ).first()
        if awaiting:
            return Response(PaymentTransactionSerializer(awaiting).data)

        existing = PaymentTransaction.objects.filter(
            student=request.user,
            provider=PaymentProvider.MANUAL,
            status=PaymentStatus.PENDING,
        ).first()
        if existing:
            existing.plan_tier = plan["code"]
            existing.amount_ghs = plan["amount_ghs"]
            existing.duration_days = plan["duration_days"]
            existing.save(update_fields=["plan_tier", "amount_ghs", "duration_days"])
            return Response(PaymentTransactionSerializer(existing).data)

        ref = f"NSGH-MAN-{_uuid.uuid4().hex[:10].upper()}"
        txn = PaymentTransaction.objects.create(
            student=request.user,
            provider=PaymentProvider.MANUAL,
            reference=ref,
            plan_tier=plan["code"],
            amount_ghs=plan["amount_ghs"],
            duration_days=plan["duration_days"],
            status=PaymentStatus.PENDING,
        )
        return Response(
            PaymentTransactionSerializer(txn).data,
            status=status.HTTP_201_CREATED,
        )


class ManualPaymentSubmitView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, *args, **kwargs):
        serializer = ManualPaymentSubmitSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        reference = serializer.validated_data["reference"]
        manual_reference = serializer.validated_data["manual_reference"]
        manual_note = serializer.validated_data.get("manual_note", "")

        txn = PaymentTransaction.objects.filter(
            reference=reference, student=request.user
        ).first()
        if not txn:
            return Response(
                {"detail": "Transaction not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        if txn.status == PaymentStatus.SUCCESS:
            return Response(
                {"detail": "This payment is already approved."},
                status=status.HTTP_200_OK,
            )

        if txn.status == PaymentStatus.AWAITING_REVIEW:
            return Response(
                {"detail": "This payment is already awaiting review."},
                status=status.HTTP_200_OK,
            )

        txn.mark_awaiting_review(
            manual_reference=manual_reference, manual_note=manual_note
        )

        logger.info("=" * 60)
        logger.info("🔔 NEW MANUAL PAYMENT SUBMITTED")
        logger.info("  Student:    %s", request.user.email)
        logger.info("  Name:       %s", request.user.full_name)
        logger.info("  Amount:     GHS %s", txn.amount_ghs)
        logger.info("  MoMo Ref:   %s", manual_reference)
        logger.info("  System Ref: %s", txn.reference)
        logger.info("=" * 60)

        notify_admin_new_payment(txn, manual_reference, manual_note)

        return Response({
            "detail": "Payment submitted. We'll verify and activate your subscription within 24 hours.",
            "transaction": PaymentTransactionSerializer(txn).data,
        })


class VerifyPaystackPaymentView(APIView):
    """GET /api/payments/verify/<reference>/ — immediate post-checkout verification."""

    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request, reference: str):
        txn, message = verify_paystack_transaction(reference)
        if not txn:
            return Response({"detail": message}, status=status.HTTP_404_NOT_FOUND)
        if txn.student_id != request.user.id and not request.user.is_staff:
            return Response({"detail": "Not authorized for this transaction."}, status=status.HTTP_403_FORBIDDEN)
        return Response(
            {
                "verified": txn.status == PaymentStatus.SUCCESS,
                "message": message,
                "transaction": PaymentTransactionSerializer(txn).data,
            },
            status=status.HTTP_200_OK,
        )
