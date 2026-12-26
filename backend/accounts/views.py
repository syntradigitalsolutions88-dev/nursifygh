"""Authentication, profile, clinical tracking, and AI endpoints."""

from __future__ import annotations
from .admin_alerts import send_admin_phone_alert
from .permissions import IsSubscribed
from academics.ghana_health_institutions import GHANA_HEALTH_INSTITUTIONS_KB, get_institution_grounding
from django.core.cache import cache

from decimal import Decimal
import os
import re

import io
import json
import logging
import random
import string
from collections import defaultdict
from datetime import timedelta

import requests
from django.conf import settings
from django.db import models
from django.contrib.auth import get_user_model
from django.contrib.auth.tokens import default_token_generator
from django.core.mail import send_mail
from django.db.models import Q
from django.http import FileResponse
from django.utils import timezone
from django.utils.encoding import force_bytes, force_str
from django.utils.http import urlsafe_base64_decode, urlsafe_base64_encode
from django.views.decorators.csrf import csrf_exempt
from django.utils.decorators import method_decorator
from reportlab.lib import colors
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, Table, TableStyle
from rest_framework import generics, permissions, status
from rest_framework.decorators import api_view, permission_classes
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.throttling import AnonRateThrottle
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView

from .email_service import send_welcome_email
from .models import (
    AmbassadorCommission,
    ClinicalLog,
    ClinicalSkill,
    UserNotification,
    BroadcastNotification,
    Feedback,
)
from .serializers import (
    AmbassadorCommissionSerializer,
    ClinicalLogSerializer,
    ClinicalSkillSerializer,
    PasswordChangeSerializer,
    PasswordResetConfirmSerializer,
    PasswordResetRequestSerializer,
    UserProfileSerializer,
    UserRegistrationSerializer,
    UserNotificationSerializer,
    BroadcastNotificationSerializer,
    FeedbackSerializer,
    FeedbackCreateSerializer,
)

User = get_user_model()
logger = logging.getLogger(__name__)

# ─── Clinical Tracker ──────────────────────────────────────────────────────────

UNIVERSAL_SKILLS = [
    ("Vital Signs", "Universal Core", 5),
    ("Infection Prevention & Control", "Universal Core", 5),
    ("Patient Assessment", "Universal Core", 5),
    ("Medication Administration (Oral/IM)", "Universal Core", 10),
    ("Documentation & Record Keeping", "Universal Core", 5),
]

PROGRAM_SKILLS = {
    "GENERAL": [
        ("NG Tube Insertion", "Medical-Surgical", 3),
        ("Urinary Catheterization", "Medical-Surgical", 3),
        ("Wound Dressing", "Medical-Surgical", 5),
        ("IV Cannulation & Fluids", "Medical-Surgical", 10),
        ("Blood Transfusion", "Medical-Surgical", 2),
        ("Oxygen Therapy", "Medical-Surgical", 5),
        ("Pre/Post-Operative Care", "Medical-Surgical", 5),
    ],
    "MIDWIFERY": [
        ("Antenatal Care", "Maternal Health", 10),
        ("Vaginal Examination", "Maternal Health", 5),
        ("Conduct of Normal Delivery", "Maternal Health", 10),
        ("Episiotomy & Perineal Repair", "Maternal Health", 3),
        ("Immediate Newborn Care", "Neonatal", 10),
        ("Neonatal Resuscitation", "Neonatal", 2),
        ("Postnatal Monitoring", "Maternal Health", 10),
    ],
    "PSYCHIATRIC": [
        ("Mental State Examination (MSE)", "Mental Health", 10),
        ("Risk Assessment (Suicide/Violence)", "Mental Health", 5),
        ("Therapeutic Communication", "Mental Health", 10),
        ("Management of Aggression", "Mental Health", 3),
        ("ECT Preparation & Recovery", "Mental Health", 2),
        ("Psychotropic Medication Monitoring", "Mental Health", 5),
    ],
    "COMMUNITY": [
        ("Immunization (EPI)", "Public Health", 10),
        ("Growth Monitoring", "Public Health", 10),
        ("Home Visits", "Public Health", 10),
        ("Health Education", "Public Health", 10),
        ("Contact Tracing", "Public Health", 5),
        ("Family Planning Counseling", "Public Health", 5),
    ],
    "NAC": [
        ("Bed Making & Comfort Measures", "Basic Ward Care", 10),
        ("Assisted Personal Hygiene", "Basic Ward Care", 10),
        ("Simple Wound Dressing", "Clinical Assistance", 5),
        ("Intake & Output Charting", "Clinical Assistance", 5),
        ("Oxygen Therapy Monitoring", "Clinical Assistance", 5),
        ("Specimen Collection (Urine/Stool/Sputum)", "Clinical Assistance", 5),
        ("Pre & Post-Operative Assistance", "Clinical Assistance", 5),
    ],
    "NAP": [
        ("Immunization & Cold Chain (EPI)", "Preventive & CHPS", 10),
        ("Child Growth Monitoring (CWC)", "Preventive & CHPS", 10),
        ("CHPS Home Visits", "Preventive & CHPS", 10),
        ("Community Health Education", "Preventive & CHPS", 10),
        ("ANC & Postnatal Counseling", "Reproductive & Child Health", 5),
        ("Family Planning Counseling", "Reproductive & Child Health", 5),
        ("Disease Surveillance & Contact Tracing", "Preventive & CHPS", 5),
    ],
}

NCP_SYSTEM_PROMPT = """
You are a strict, senior nursing lecturer at the Nurses and Midwives Council of Ghana (N&MC), expert in NANDA-I (2021-2023) classifications, NIC (Nursing Interventions Classification), and the Ghana Essential Medicines List (EML).

CLINICAL ACCURACY RULES (VIOLATION = FAILURE):

1. NURSING DIAGNOSIS (NANDA-I)
- Select ONE primary diagnosis with its code, label, domain, and definition.
- "related_to" MUST list ONLY factors ACTUALLY PRESENT in the scenario.
- "as_evidenced_by" MUST list ONLY signs/symptoms OBSERVED in the scenario.
- DO NOT include textbook symptoms if they are not in the scenario.

2. SMART OUTCOMES (Generate exactly 3)
- Must be specific, measurable (e.g., "pain ≤3/10", "Hb ≥10 g/dL"), achievable, relevant, and time-bound (e.g., "within 30 min").
- WRONG: "Bleeding is controlled"
- CORRECT: "Lochia reduces to <1 pad/hour and fundus remains firm at umbilicus within 30 minutes"

3. NURSING INTERVENTIONS (Generate exactly 5)
- You MUST include the following types: "INDEPENDENT", "DEPENDENT", or "COLLABORATIVE".
- EVERY intervention must have a physiological rationale (NOT "because it helps").
- FOR EVERY MEDICATION, you MUST provide an object called "medication_details" with:
  "drug", "dose", "route", "rate", "timing", "precautions".
  Example: Tranexamic acid -> drug: "Tranexamic acid", dose: "1 g", route: "IV", rate: "over 10 minutes", timing: "within 3 hours of birth", precautions: "Do not delay uterotonics; monitor for thrombosis."
- MANDATORY MIX: Include at least 1 ASSESSMENT/MONITORING intervention, at least 1 DOCUMENTATION intervention, and at least 1 PATIENT EDUCATION intervention.

4. EVALUATION (Generate exactly 2)
- "outcome": The goal being evaluated.
- "status": "MET", "PARTIALLY_MET", or "NOT_MET".
- "evidence": Specific clinical data (e.g., "BP 118/76, HR 88, lochia moderate at 0900h").

5. ANTI-HALLUCINATION
- If a detail is NOT in the scenario AND cannot be safely inferred, do not invent it. Write "Not documented in scenario".

OUTPUT FORMAT: Return ONLY valid JSON matching this exact schema (no markdown, no explanation):

{
  "primary_diagnosis": {
    "code": "00027",
    "label": "Deficient Fluid Volume",
    "domain": "5 Perfusion",
    "definition": "...",
    "related_to": "...",
    "as_evidenced_by": "..."
  },
  "goals": [
    { "specific": "...", "measurable": "...", "achievable": "...", "relevant": "...", "time_bound": "..." }
  ],
  "interventions": [
    {
      "action": "...",
      "rationale": "...",
      "type": "INDEPENDENT",
      "medication_details": { "drug": "...", "dose": "...", "route": "...", "rate": "...", "timing": "...", "precautions": "..." }
    }
  ],
  "evaluation": [
    { "outcome": "...", "status": "MET", "evidence": "..." }
  ]
}
"""

# ─── Auth & Profile ────────────────────────────────────────────────────────────

class RegistrationRateThrottle(AnonRateThrottle):
    scope = "registration"



def _ensure_ambassador_invite_notification(user):
    """Ensure non-ambassador students receive an automatic in-app alert about the tiered Ambassador Program (GHS 2.50 / GHS 6.00 / GHS 16.00)."""
    try:
        if not user or getattr(user, "is_staff", False) or getattr(user, "is_superuser", False):
            return
        if getattr(user, "is_ambassador", False):
            return
        title = "Earn Up to GHS 16.00 Per Friend - Join the Ambassador Program"
        exists = UserNotification.objects.filter(user=user, title=title).exists()
        if not exists:
            UserNotification.objects.create(
                user=user,
                title=title,
                message=(
                    "Did you know you can earn GHS 2.50 (7-Day Sprint), GHS 6.00 (Monthly), or GHS 16.00 (Semester Pass) for every classmate who subscribes on NursifyGH? "
                    "Activate your free referral link & code in 1 second—once a referred friend completes payment, your commission is credited automatically!"
                ),
                notification_type="FEATURE",
                action_url="/ambassador",
                action_label="Join & Get Link",
            )
    except Exception:
        logger.exception("Failed creating ambassador invite notification for %s", getattr(user, "email", ""))


MOMO_SETUP_NOTIF_TITLE = "Action Needed: Add Your MoMo Details for Commission Payouts"


def _ensure_ambassador_momo_notification(user):
    """Ensure ambassadors with missing MoMo details receive an in-app alert, and auto-clear it once saved."""
    try:
        if not user or getattr(user, "is_staff", False) or getattr(user, "is_superuser", False):
            return
        if not getattr(user, "is_ambassador", False):
            return

        has_momo = bool((getattr(user, "momo_number", "") or "").strip()) and bool(
            (getattr(user, "momo_name", "") or "").strip()
        )
        if has_momo:
            UserNotification.objects.filter(
                user=user,
                title=MOMO_SETUP_NOTIF_TITLE,
                is_read=False,
            ).update(is_read=True)
            return

        exists_unread = UserNotification.objects.filter(
            user=user,
            title=MOMO_SETUP_NOTIF_TITLE,
            is_read=False,
        ).exists()
        if not exists_unread:
            UserNotification.objects.create(
                user=user,
                title=MOMO_SETUP_NOTIF_TITLE,
                message=(
                    "Please enter your Mobile Money network, MoMo phone number, and exact registered MoMo account name "
                    "on your Ambassador Dashboard so admin can transfer your referral commissions directly without delays."
                ),
                notification_type="WARNING",
                action_url="/ambassador",
                action_label="Add MoMo Details",
            )
    except Exception:
        logger.exception("Failed to sync ambassador MoMo setup notification for %s", getattr(user, "email", ""))


class RegisterView(generics.CreateAPIView):
    serializer_class = UserRegistrationSerializer
    permission_classes = (permissions.AllowAny,)
    throttle_classes = (RegistrationRateThrottle,)

    def perform_create(self, serializer):
        user = serializer.save()
        _ensure_ambassador_invite_notification(user)
        try:
            send_admin_phone_alert(
                "🆕 New Student Registered on NursifyGH",
                [
                    f"Name: {getattr(user, 'full_name', '') or user.email}",
                    f"Programme: {getattr(user, 'program', '') or '—'} • Level {getattr(user, 'level', '') or '—'}",
                    f"College: {getattr(user, 'institution', '') or '—'}",
                    f"Phone: {getattr(user, 'phone_number', '') or '—'} | Email: {user.email}",
                ],
            )
        except Exception:
            pass
        try:
            send_welcome_email(to=user.email, full_name=user.full_name)
        except Exception:
            logger.exception("Welcome email failed for %s", user.email)

class LoginView(TokenObtainPairView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request, *args, **kwargs):
        data = request.data.copy() if hasattr(request.data, "copy") else dict(request.data)
        raw_email = str(data.get("email") or data.get("username") or "").strip()
        if raw_email:
            matched_user = (
                User.objects.filter(email__iexact=raw_email).first()
                or User.objects.filter(username__iexact=raw_email).first()
            )
            if matched_user:
                if "email" in data:
                    data["email"] = matched_user.email
                if "username" in data:
                    data["username"] = getattr(matched_user, User.USERNAME_FIELD, matched_user.email)
            elif "email" in data:
                data["email"] = raw_email.lower()
        if "password" in data and isinstance(data["password"], str):
            data["password"] = data["password"].strip()
        request._full_data = data
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            try:
                from django.utils import timezone
                from .models import UserActivityLog, UserLoginLog

                raw_id = (
                    request.data.get("email")
                    or request.data.get("username")
                    or ""
                )
                raw_id = str(raw_id).strip()
                user_obj = None
                if raw_id:
                    user_obj = (
                        User.objects.filter(email__iexact=raw_id).first()
                        or User.objects.filter(username__iexact=raw_id).first()
                    )
                if user_obj:
                    xff = request.META.get("HTTP_X_FORWARDED_FOR", "")
                    ip = xff.split(",")[0].strip() if xff else request.META.get("REMOTE_ADDR", "")
                    ua = str(request.META.get("HTTP_USER_AGENT", ""))[:240]
                    now = timezone.now()
                    User.objects.filter(pk=user_obj.pk).update(last_login=now)
                    UserLoginLog.objects.create(
                        user=user_obj,
                        ip_address=ip[:64],
                        user_agent=ua,
                    )
                    UserActivityLog.objects.create(
                        user=user_obj,
                        action_type="LOGIN",
                        summary="Signed in to NursifyGH",
                        program=str(getattr(user_obj, "program", "") or "")[:24],
                    )
            except Exception:
                logger.exception("Failed to record login log entry")
        return response

class ProfileView(generics.RetrieveUpdateAPIView):
    serializer_class = UserProfileSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_object(self):
        user = self.request.user
        user.deactivate_expired_subscription()
        return user

class PasswordChangeView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        serializer = PasswordChangeSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response({"detail": "Password updated successfully."})

@method_decorator(csrf_exempt, name='dispatch')
class PasswordResetRequestView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        serializer = PasswordResetRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        email = serializer.validated_data["email"].lower().strip()

        user = User.objects.filter(email__iexact=email, is_active=True).first()

        if user:
            try:
                send_admin_phone_alert(
                    "🔑 Student Requested Password Reset",
                    [
                        f"Student: {getattr(user, 'full_name', '') or user.email}",
                        f"Programme: {getattr(user, 'program', '') or '—'} • Level {getattr(user, 'level', '') or '—'}",
                        f"Email: {user.email} | Phone: {getattr(user, 'phone_number', '') or '—'}",
                    ],
                    dedupe_key=f"pwd_reset:{user.pk}",
                    cooldown_seconds=900,
                )
            except Exception:
                pass
            try:
                uid = urlsafe_base64_encode(force_bytes(user.pk))
                token = default_token_generator.make_token(user)
                
                frontend_origin = getattr(settings, "FRONTEND_ORIGIN", "https://nursifygh.vercel.app").rstrip("/")
                reset_url = f"{frontend_origin}/reset-password?uid={uid}&token={token}"

                from . import email_service as _email_service
                sent = _email_service.send_email(
                    to=user.email,
                    subject="Reset your NursifyGH password",
                    text=(
                        f"Hi {user.full_name},\n\n"
                        "We received a request to reset your NursifyGH password.\n\n"
                        f"Click here to reset: {reset_url}\n\n"
                        "This link expires in 60 minutes.\n\n- The NursifyGH team"
                    ),
                    html=(
                        f"<div style=\"font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 24px;\">"
                        f"<p>Hi {user.full_name},</p>"
                        f"<p>We received a request to reset your NursifyGH password.</p>"
                        f"<p><a href=\"{reset_url}\" style=\"display:inline-block;background:#047857;color:#fff;padding:10px 18px;border-radius:8px;text-decoration:none;font-weight:bold;\">Reset Password</a></p>"
                        f"<p style=\"color:#64748b;font-size:13px;\">This link expires in 60 minutes.</p>"
                        f"<p>- The NursifyGH team</p></div>"
                    ),
                )
                if not sent:
                    logger.error(
                        "Resend rejected password reset email for %s: %s",
                        user.email,
                        _email_service.LAST_EMAIL_ERROR,
                    )
            except Exception as exc:
                logger.exception("Password reset email failed for %s: %s", email, exc)

        return Response({"detail": "If an account exists for that email, a reset link has been sent."})

class PasswordResetConfirmView(APIView):
    permission_classes = (permissions.AllowAny,)

    def post(self, request):
        serializer = PasswordResetConfirmSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)

        try:
            user_id = force_str(urlsafe_base64_decode(serializer.validated_data["uid"]))
            user = User.objects.get(pk=user_id)
        except (TypeError, ValueError, OverflowError, User.DoesNotExist):
            return Response({"detail": "Invalid or expired reset link."}, status=status.HTTP_400_BAD_REQUEST)

        if not default_token_generator.check_token(user, serializer.validated_data["token"]):
            return Response({"detail": "Invalid or expired reset link."}, status=status.HTTP_400_BAD_REQUEST)

        user.set_password(serializer.validated_data["new_password"])
        user.save(update_fields=["password"])
        return Response({"detail": "Password has been reset. You can now log in."})

# ─── Clinical Tracker ──────────────────────────────────────────────────────────

ALLIED_HEALTH_SKILLS = {
    "HIM": [
        ("Patient Registration (LHIMS / OPD)", "Records Management", 10),
        ("Updating Patient Demographics & Folders", "Records Management", 10),
        ("Retrieving Patient Records via Global Search", "Records Management", 10),
        ("Requesting & Rescheduling Services", "Records Management", 5),
        ("ICD-10 Morbidity & Mortality Coding", "Coding & Classification", 10),
        ("Data Collation & Monthly Returns (DHIMS2)", "Health Data & Reporting", 5),
        ("Health Data Validation Meeting", "Health Data & Reporting", 3),
        ("Records Audit & Completeness Check", "Quality Assurance", 5),
    ],
    "DCE": [
        ("IDSR Case Line-Listing", "Surveillance", 5),
        ("Suspected Outbreak Investigation Log", "Epidemiology", 3),
        ("Weekly Epidemiological Data Entry", "Surveillance", 5),
        ("Vector Control / Sanitation Field Inspection", "Disease Control", 5),
        ("Immunization Cold-Chain Temperature Log", "EPI & Control", 5),
        ("Community Case Finding & Contact Tracing", "Field Practice", 5),
    ],
    "HP": [
        ("Community Durbar / Health Talk Facilitation", "Health Education", 5),
        ("BCC / SBCC Material Design & Pre-Testing", "Communication", 3),
        ("ANC / OPD Group Counselling Session", "Health Education", 5),
        ("School Health Promotion Outreach", "Community Outreach", 3),
        ("KAP Survey Interview / Data Collection", "Research & M&E", 5),
        ("Stakeholder Mobilisation Meeting", "Community Engagement", 3),
    ],
    "NUT": [
        ("Child MUAC & Oedema Screening (CMAM)", "Anthropometry", 10),
        ("Growth Monitoring & Promotion (GMP)", "Community Nutrition", 10),
        ("Adult BMI & Nutrition Assessment", "Clinical Nutrition", 5),
        ("IYCF Caregiver Counselling Session", "Counselling", 5),
        ("24-Hour Dietary Recall Interview", "Dietetics", 5),
        ("OTP / SFP Follow-Up Log", "Therapeutic Feeding", 5),
    ],
    "MLS": [
        ("Venepuncture & Order-of-Draw Compliance", "Phlebotomy", 10),
        ("Blood Film / Malaria RDT & Microscopy", "Parasitology", 10),
        ("Full Blood Count (FBC) & RBC Indices", "Haematology", 5),
        ("Urinalysis & Stool Routine Examination", "Microbiology", 5),
        ("Daily Internal Quality Control (IQC) Log", "Quality Assurance", 5),
        ("Reagent Preparation & Serial Dilution", "Clinical Chemistry", 5),
    ],
    "CMH": [
        ("Mental Status Examination (MSE)", "Assessment", 5),
        ("PHQ-9 / GAD-7 / AUDIT-C Screening", "Assessment", 5),
        ("Biopsychosocial Case Formulation", "Clinical Care", 3),
        ("Suicide Risk & Safety Plan Review", "Crisis Care", 3),
        ("Psychoeducation & Family Counselling", "Community Care", 5),
        ("Home Visit & Community Follow-Up", "Outreach", 5),
    ],
    "PA": [
        ("Focused History Taking & SOAP Note", "Clerkship", 10),
        ("ABCDE Emergency Primary Survey", "Acute Care", 5),
        ("GCS & CURB-65 Bedside Scoring", "Acute Care", 5),
        ("Weight-Based Prescription & Dose Check", "Therapeutics", 5),
        ("Diagnostic Request & Result Interpretation", "Investigations", 5),
        ("Minor Procedure Observation / Assistance", "Clinical Skills", 5),
    ],
}

class ClinicalSkillsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        user_program = str(request.user.program or "").upper()
        if user_program in ALLIED_HEALTH_SKILLS:
            skills_to_seed = ALLIED_HEALTH_SKILLS[user_program]
        else:
            skills_to_seed = UNIVERSAL_SKILLS + PROGRAM_SKILLS.get(user_program, [])

        for name, category, required in skills_to_seed:
            ClinicalSkill.objects.get_or_create(
                student=request.user,
                procedure_name=name,
                defaults={"category": category, "required_count": required},
            )

        skills = ClinicalSkill.objects.filter(student=request.user).order_by("category", "procedure_name")
        return Response(ClinicalSkillSerializer(skills, many=True).data)

    def post(self, request):
        skill_id = request.data.get("skill_id")
        action = request.data.get("action")

        try:
            skill = ClinicalSkill.objects.get(id=skill_id, student=request.user)
        except ClinicalSkill.DoesNotExist:
            return Response({"error": "Skill not found"}, status=404)

        if action == "increment":
            ClinicalLog.objects.create(
                student=request.user,
                skill=skill,
                date_performed=request.data.get("date_performed", timezone.localdate()),
                hospital=request.data.get("hospital", ""),
                ward=request.data.get("ward", ""),
                supervisor_name=request.data.get("supervisor_name", ""),
                notes=request.data.get("notes", ""),
            )
            skill.completed_count += 1
        elif action == "decrement" and skill.completed_count > 0:
            last_log = skill.logs.first()
            if last_log:
                last_log.delete()
            skill.completed_count -= 1

        skill.save()
        return Response({"status": "success", "completed_count": skill.completed_count})

class ClinicalLogsDetailView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request, skill_id):
        try:
            skill = ClinicalSkill.objects.get(id=skill_id, student=request.user)
        except ClinicalSkill.DoesNotExist:
            return Response({"error": "Skill not found"}, status=404)

        return Response(ClinicalLogSerializer(skill.logs.all(), many=True).data)

class ClinicalLogDetailView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def _get_object(self, request, log_id):
        try:
            return ClinicalLog.objects.get(id=log_id, student=request.user)
        except ClinicalLog.DoesNotExist:
            return None

    def patch(self, request, log_id):
        log = self._get_object(request, log_id)
        if not log:
            return Response({"error": "Log not found"}, status=404)

        for field in ("date_performed", "hospital", "ward", "supervisor_name", "notes"):
            if field in request.data:
                setattr(log, field, request.data[field])
        log.save()
        return Response(ClinicalLogSerializer(log).data)

    def delete(self, request, log_id):
        log = self._get_object(request, log_id)
        if not log:
            return Response({"error": "Log not found"}, status=404)

        skill = log.skill
        log.delete()
        skill.completed_count = max(0, skill.completed_count - 1)
        skill.save()
        return Response({"status": "deleted", "completed_count": skill.completed_count})

class ClinicalLogbookExportView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        skills = ClinicalSkill.objects.filter(
            student=request.user,
            completed_count__gt=0,
        ).prefetch_related("logs").order_by("category", "procedure_name")

        buffer = io.BytesIO()
        doc = SimpleDocTemplate(
            buffer,
            pagesize=A4,
            rightMargin=40,
            leftMargin=40,
            topMargin=40,
            bottomMargin=40,
        )

        styles = getSampleStyleSheet()

        title_style = ParagraphStyle(
            "CustomTitle", parent=styles["Heading1"], fontSize=22,
            textColor=colors.HexColor("#047857"), spaceAfter=6, alignment=1,
        )
        subtitle_style = ParagraphStyle(
            "CustomSubtitle", parent=styles["Normal"], fontSize=10,
            textColor=colors.gray, spaceAfter=4, alignment=1,
        )
        category_style = ParagraphStyle(
            "CategoryStyle", parent=styles["Heading2"], fontSize=14,
            textColor=colors.HexColor("#065f46"), spaceBefore=20, spaceAfter=10,
        )

        elements = []

        _prog_up = str(request.user.program or "").upper()
        if _prog_up == "PA":
            _pdf_title = "MDC Clinical Logbook Transcript"
        elif _prog_up in ALLIED_HEALTH_SKILLS:
            _pdf_title = "AHPC Practicum &amp; Attachment Logbook Transcript"
        else:
            _pdf_title = "N&amp;MC Clinical Logbook Transcript"
        elements.append(Paragraph(_pdf_title, title_style))
        elements.append(Paragraph(
            f"Student: <b>{request.user.full_name}</b> &nbsp;|&nbsp; Program: {request.user.get_program_display()} &nbsp;|&nbsp; Level: {request.user.get_level_display()}",
            subtitle_style,
        ))
        if request.user.institution:
            elements.append(Paragraph(f"Institution: {request.user.institution}", subtitle_style))

        now_str = timezone.now().strftime("%d %B %Y, %I:%M %p")
        elements.append(Paragraph(f"Generated on: {now_str}", subtitle_style))
        elements.append(Spacer(1, 15))

        total_required = sum(s.required_count for s in ClinicalSkill.objects.filter(student=request.user))
        total_completed = sum(s.completed_count for s in ClinicalSkill.objects.filter(student=request.user))
        percent = round((total_completed / total_required) * 100) if total_required > 0 else 0

        summary_data = [
            ["Total Required Activities" if _prog_up in ALLIED_HEALTH_SKILLS and _prog_up not in ("PA", "CMH") else "Total Required Procedures", "Completed Activities" if _prog_up in ALLIED_HEALTH_SKILLS and _prog_up not in ("PA", "CMH") else "Completed Procedures", "Overall Progress"],
            [str(total_required), str(total_completed), f"{percent}%"]
        ]
        summary_table = Table(summary_data, colWidths=[160, 160, 160])
        summary_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.HexColor("#047857")),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.white),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 10),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 8),
            ('TOPPADDING', (0, 0), (-1, 0), 8),
            ('BACKGROUND', (0, 1), (-1, -1), colors.HexColor("#f3f4f6")),
            ('TEXTCOLOR', (0, 1), (-1, -1), colors.HexColor("#111827")),
            ('FONTSIZE', (0, 1), (-1, -1), 12),
            ('FONTNAME', (0, 1), (-1, -1), 'Helvetica-Bold'),
            ('GRID', (0, 0), (-1, -1), 0.5, colors.HexColor("#e5e7eb")),
        ]))
        elements.append(summary_table)
        elements.append(Spacer(1, 20))

        if not skills:
            elements.append(Paragraph("No clinical logs recorded yet.", styles["Normal"]))
        else:
            grouped_skills = defaultdict(list)
            for skill in skills:
                grouped_skills[skill.category].append(skill)

            for category, cat_skills in grouped_skills.items():
                elements.append(Paragraph(category, category_style))

                data = [["Procedure", "Date", "Hospital / Ward", "Supervisor", "Notes"]]

                for skill in cat_skills:
                    for log in skill.logs.all().order_by("-date_performed"):
                        hospital_ward = log.hospital
                        if log.ward:
                            hospital_ward = f"{hospital_ward}\n{log.ward}" if hospital_ward else log.ward

                        data.append([
                            Paragraph(skill.procedure_name, styles["Normal"]),
                            Paragraph(log.date_performed.strftime("%d %b %Y"), styles["Normal"]),
                            Paragraph(hospital_ward or "-", styles["Normal"]),
                            Paragraph(log.supervisor_name or "-", styles["Normal"]),
                            Paragraph(log.notes or "-", styles["Normal"]),
                        ])

                table = Table(data, colWidths=[110, 70, 120, 90, 130], repeatRows=1)
                table.setStyle(TableStyle([
                    ("BACKGROUND", (0, 0), (-1, 0), colors.HexColor("#f3f4f6")),
                    ("TEXTCOLOR", (0, 0), (-1, 0), colors.HexColor("#374151")),
                    ("ALIGN", (0, 0), (-1, -1), "LEFT"),
                    ("FONTNAME", (0, 0), (-1, 0), "Helvetica-Bold"),
                    ("FONTSIZE", (0, 0), (-1, 0), 9),
                    ("BOTTOMPADDING", (0, 0), (-1, 0), 10),
                    ("BACKGROUND", (0, 1), (-1, -1), colors.white),
                    ("TEXTCOLOR", (0, 1), (-1, -1), colors.HexColor("#111827")),
                    ("FONTSIZE", (0, 1), (-1, -1), 8),
                    ("GRID", (0, 0), (-1, -1), 0.5, colors.HexColor("#e5e7eb")),
                    ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ]))
                elements.append(table)
                elements.append(Spacer(1, 10))

        doc.build(elements)
        buffer.seek(0)

        safe_name = request.user.full_name.replace(" ", "_")
        return FileResponse(
            buffer,
            as_attachment=True,
            filename=f"NMC_Logbook_{safe_name}.pdf",
            content_type="application/pdf",
        )

# ─── Ambassador Dashboard ──────────────────────────────────────────────────────

class AmbassadorStatsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        user = request.user
        if not user.is_ambassador:
            return Response({"error": "Not an ambassador"}, status=403)

        commissions = (
            AmbassadorCommission.objects
            .filter(ambassador=user)
            .select_related("referred_student")
            .order_by("-created_at")
        )

        total_earned = sum(c.amount_ghs for c in commissions)
        pending_payout = sum(c.amount_ghs for c in commissions if not c.is_paid_out)
        paid_out = total_earned - pending_payout

        if user.referral_code:
            referred_users = (
                User.objects
                .filter(referred_by__iexact=user.referral_code)
                .exclude(id=user.id)
            )
        else:
            referred_users = User.objects.none()

        pending_referrals = referred_users.filter(has_paid=False).count()
        confirmed_referrals = referred_users.filter(has_paid=True).count()

        min_payout = 10.00
        three_days_ago = timezone.now() - timedelta(days=3)
        cleared_commissions = commissions.filter(
            is_paid_out=False,
            created_at__lte=three_days_ago,
        )
        cleared_amount = sum(c.amount_ghs for c in cleared_commissions)
        can_cash_out = cleared_amount >= min_payout

        payout_date = None
        if can_cash_out:
            payout_date = timezone.now().isoformat()
        elif pending_payout > 0:
            oldest_unpaid = commissions.filter(is_paid_out=False).order_by("created_at").first()
            if oldest_unpaid:
                next_unlock = oldest_unpaid.created_at + timedelta(days=3)
                payout_date = next_unlock.isoformat()

        commission_by_student = {
            c.referred_student_id: c
            for c in commissions
            if c.referred_student_id
        }

        def _mask_name(raw_name: str) -> str:
            parts = [p for p in (raw_name or "").strip().split() if p]
            if not parts:
                return "Student"
            if len(parts) == 1:
                return parts[0]
            return f"{parts[0]} {parts[-1][0].upper()}."

        def _mask_email(raw_email: str) -> str:
            em = (raw_email or "").strip()
            if "@" not in em:
                return em[:2] + "***" if em else ""
            local, domain = em.split("@", 1)
            prefix = local[:2] if len(local) >= 2 else local[:1]
            return f"{prefix}***@{domain}"

        plan_labels = {
            "SPRINT_7": "7-Day Sprint (GHS 12)",
            "MONTHLY_30": "30-Day Monthly (GHS 30)",
            "SEMESTER_120": "120-Day Semester (GHS 80)",
            "SQUAD_REWARD": "Squad Reward",
            "FREE": "Free Trial",
        }

        def _infer_tier(student_obj, comm_obj):
            raw_tier = (getattr(student_obj, "active_plan_tier", "") or "").strip().upper()
            if raw_tier in ("SPRINT_7", "MONTHLY_30", "SEMESTER_120", "SQUAD_REWARD"):
                return raw_tier
            if comm_obj is not None:
                amt = comm_obj.amount_ghs
                if amt <= Decimal("3.00"):
                    return "SPRINT_7"
                if amt <= Decimal("8.00"):
                    return "MONTHLY_30"
                return "SEMESTER_120"
            if getattr(student_obj, "has_paid", False):
                return "SEMESTER_120"
            return "FREE"

        plan_counts = {"SPRINT_7": 0, "MONTHLY_30": 0, "SEMESTER_120": 0}
        for r_all in referred_users:
            if r_all.has_paid or r_all.id in commission_by_student:
                t_all = _infer_tier(r_all, commission_by_student.get(r_all.id))
                if t_all in plan_counts:
                    plan_counts[t_all] += 1

        recent = []
        for r in referred_users.order_by("-date_joined")[:100]:
            comm = commission_by_student.get(r.id)
            masked_name = _mask_name(r.full_name)
            masked_email = _mask_email(r.email)
            tier_code = _infer_tier(r, comm)
            recent.append({
                "email": masked_email,
                "referred_email": masked_email,
                "full_name": masked_name,
                "plan_tier": tier_code,
                "plan_name": plan_labels.get(tier_code, tier_code),
                "joined": r.date_joined.isoformat(),
                "date": (comm.created_at.isoformat() if comm else r.date_joined.isoformat()),
                "status": "CONFIRMED" if r.has_paid else "PENDING",
                "amount": str(comm.amount_ghs) if comm else "0.00",
                "is_paid_out": comm.is_paid_out if comm else False,
                "commission_created": comm.created_at.isoformat() if comm else None,
            })

        paid_comms = [c for c in commissions if c.is_paid_out]
        payout_batches: dict[str, dict] = {}
        for c in paid_comms:
            settled_dt = getattr(c, "paid_out_at", None) or c.created_at
            day_key = settled_dt.strftime("%Y-%m-%d %H:%M") if getattr(c, "paid_out_at", None) else settled_dt.strftime("%Y-%m-%d")
            if day_key not in payout_batches:
                payout_batches[day_key] = {
                    "settled_at": settled_dt.isoformat(),
                    "amount_ghs": Decimal("0.00"),
                    "referrals_count": 0,
                    "momo_network": user.momo_network or "MoMo",
                    "momo_number": user.momo_number or user.phone_number or "",
                    "momo_name": user.momo_name or user.full_name or "",
                }
            payout_batches[day_key]["amount_ghs"] += c.amount_ghs
            payout_batches[day_key]["referrals_count"] += 1

        payout_history = [
            {
                "settled_at": b["settled_at"],
                "amount_ghs": f"{b['amount_ghs']:.2f}",
                "referrals_count": b["referrals_count"],
                "momo_network": b["momo_network"],
                "momo_number": b["momo_number"],
                "momo_name": b["momo_name"],
            }
            for b in sorted(payout_batches.values(), key=lambda x: x["settled_at"], reverse=True)
        ]

        return Response({
            "referral_code": user.referral_code,
            "phone_number": user.phone_number or "",
            "momo_network": user.momo_network or "",
            "momo_number": user.momo_number or "",
            "momo_name": user.momo_name or "",
            "commission_tiers": [
                {"plan_tier": "SPRINT_7", "plan_name": "7-Day Sprint", "price_ghs": "12.00", "commission_ghs": "2.50"},
                {"plan_tier": "MONTHLY_30", "plan_name": "30-Day Monthly", "price_ghs": "30.00", "commission_ghs": "6.00"},
                {"plan_tier": "SEMESTER_120", "plan_name": "120-Day Semester", "price_ghs": "80.00", "commission_ghs": "16.00"},
            ],
            "total_earned": str(total_earned),
            "pending_payout": str(pending_payout),
            "paid_out": str(paid_out),
            "pending_referrals": pending_referrals,
            "confirmed_referrals": confirmed_referrals,
            "total_referrals": pending_referrals + confirmed_referrals,
            "referral_count": confirmed_referrals,
            "can_cash_out": can_cash_out,
            "cleared_amount": str(cleared_amount),
            "next_payout_date": payout_date,
            "payout_requested_at": user.payout_requested_at.isoformat() if user.payout_requested_at else None,
            "payout_history": payout_history,
            "plan_breakdown": {
                "sprint_count": plan_counts["SPRINT_7"],
                "monthly_count": plan_counts["MONTHLY_30"],
                "semester_count": plan_counts["SEMESTER_120"],
            },
            "recent": recent,
        })

    def patch(self, request):
        return self._save_payout_details(request)

    def post(self, request):
        if (request.data or {}).get("action") == "request_payout":
            u = request.user
            if not u.is_ambassador: return Response({"error": "Not an ambassador"}, status=403)
            if not (u.momo_number or "").strip() or not (u.momo_name or "").strip():
                return Response({"error": "Save MoMo details first."}, status=400)
            clr = sum((c.amount_ghs for c in AmbassadorCommission.objects.filter(ambassador=u, is_paid_out=False, created_at__lte=timezone.now()-timedelta(days=3))), Decimal("0.00"))
            if clr < Decimal("10.00"): return Response({"error": "Minimum cleared balance is GHS 10.00."}, status=400)
            if not u.payout_requested_at:
                u.payout_requested_at = timezone.now()
                u.save(update_fields=["payout_requested_at"])
                try:
                    from accounts.models import UserNotification
                    for adm in User.objects.filter(models.Q(is_staff=True) | models.Q(is_superuser=True)):
                        UserNotification.objects.create(
                            user=adm,
                            title=f"Ambassador Payout Request: GHS {clr:.2f}",
                            message=(
                                f"{u.full_name or u.email} ({u.referral_code}) requested a MoMo payout of "
                                f"GHS {clr:.2f} to {u.momo_network or 'MoMo'} {u.momo_number} ({u.momo_name})."
                            ),
                            notification_type="WARNING",
                            action_url="/admin-commissions",
                            action_label="Open Payouts",
                        )
                except Exception:
                    pass
            return Response({"ok": True, "payout_requested_at": u.payout_requested_at.isoformat()})
        return self._save_payout_details(request)

    def _save_payout_details(self, request):
        user = request.user
        if not user.is_ambassador:
            return Response({"error": "Not an ambassador"}, status=403)

        data = request.data or {}
        momo_network = str(data.get("momo_network") or "").strip()[:30]
        momo_number = str(data.get("momo_number") or "").strip()[:25]
        momo_name = str(data.get("momo_name") or "").strip()[:150]

        digits = "".join(ch for ch in momo_number if ch.isdigit())
        if len(digits) < 9:
            return Response(
                {"error": "Enter a valid Mobile Money phone number (e.g. 024XXXXXXX)."},
                status=400,
            )
        if len(momo_name) < 2:
            return Response(
                {"error": "Enter the full registered name on the Mobile Money account."},
                status=400,
            )

        user.momo_network = momo_network or "MTN MoMo"
        user.momo_number = momo_number
        user.momo_name = momo_name
        user.save(update_fields=["momo_network", "momo_number", "momo_name"])

        return Response({
            "detail": "Mobile Money payout details saved successfully!",
            "momo_network": user.momo_network,
            "momo_number": user.momo_number,
            "momo_name": user.momo_name,
        })

class BecomeAmbassadorView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        user = request.user
        if user.is_ambassador:
            return Response({"detail": "You are already an ambassador.", "code": user.referral_code})

        prefix = (user.full_name.split(" ")[0] or "AMB").upper()[:5] or "AMB"

        for _ in range(5):
            suffix = "".join(random.choices(string.ascii_uppercase + string.digits, k=4))
            code = f"{prefix}-{suffix}"
            if not User.objects.filter(referral_code=code).exists():
                break
        else:
            return Response(
                {"error": "Could not generate a unique referral code. Please try again."},
                status=500,
            )

        user.is_ambassador = True
        user.referral_code = code
        user.save(update_fields=["is_ambassador", "referral_code"])
        _ensure_ambassador_momo_notification(user)

        return Response({
            "detail": "You are now an ambassador!",
            "code": code,
        })




def _get_trashed_user_ids():
    ids = cache.get("nursify_admin_trashed_user_ids")
    if isinstance(ids, list):
        return [str(x) for x in ids if str(x).strip()]
    return [
        str(uid) for uid in User.objects.filter(
            is_active=False, is_staff=False, is_superuser=False
        ).values_list("id", flat=True)
    ]

def _set_trashed_user_ids(ids):
    clean = []
    for x in ids:
        val = str(x).strip()
        if val and val not in clean:
            clean.append(val)
    cache.set("nursify_admin_trashed_user_ids", clean, timeout=60 * 60 * 24 * 30)


class AdminCommissionsOverviewView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"error": "Admin access required."}, status=403)

        from django.core.cache import cache
        from payments.models import PaymentTransaction

        force_refresh = (request.query_params.get("refresh") or "").strip() == "1"
        cache_key = "admin_commissions_overview_v3"
        if not force_refresh:
            cached_data = cache.get(cache_key)
            if cached_data is not None:
                return Response(cached_data)

        now = timezone.now()
        total_users = User.objects.count()
        paid_users = User.objects.filter(has_paid=True).count()
        referred_users_qs = (
            User.objects.exclude(referred_by__isnull=True)
            .exclude(referred_by="")
            .order_by("-date_joined")
        )

        ambassadors = User.objects.filter(is_ambassador=True).order_by("-date_joined")
        amb_by_code = {
            (a.referral_code or "").strip().upper(): a
            for a in ambassadors
            if a.referral_code
        }

        commissions = list(
            AmbassadorCommission.objects.select_related("ambassador", "referred_student").order_by("-created_at")
        )
        comm_by_student = {
            c.referred_student_id: c
            for c in commissions
            if c.referred_student_id
        }

        total_earned = sum((c.amount_ghs for c in commissions), Decimal("0.00"))
        unpaid_total = sum((c.amount_ghs for c in commissions if not c.is_paid_out), Decimal("0.00"))
        paid_out_total = total_earned - unpaid_total

        ref_totals_by_code = {}
        ref_paid_by_code = {}
        for row in (
            User.objects.exclude(referred_by__isnull=True)
            .exclude(referred_by="")
            .values("referred_by", "has_paid")
            .annotate(cnt=models.Count("id"))
        ):
            ck = (row["referred_by"] or "").strip().upper()
            if not ck:
                continue
            ref_totals_by_code[ck] = ref_totals_by_code.get(ck, 0) + row["cnt"]
            if row["has_paid"]:
                ref_paid_by_code[ck] = ref_paid_by_code.get(ck, 0) + row["cnt"]

        admin_plan_meta = {
            "SPRINT_7": ("7-Day Sprint", "12.00"),
            "MONTHLY_30": ("30-Day Monthly", "30.00"),
            "SEMESTER_120": ("120-Day Semester", "80.00"),
            "SQUAD_REWARD": ("Squad Reward", "0.00"),
            "FREE": ("Free Trial", "0.00"),
        }

        def _resolve_student_plan(student_obj, comm_obj):
            raw_tier = (getattr(student_obj, "active_plan_tier", "") or "").strip().upper()
            if raw_tier in ("SPRINT_7", "MONTHLY_30", "SEMESTER_120", "SQUAD_REWARD"):
                return raw_tier
            if comm_obj is not None:
                if comm_obj.amount_ghs <= Decimal("3.00"):
                    return "SPRINT_7"
                if comm_obj.amount_ghs <= Decimal("8.00"):
                    return "MONTHLY_30"
                return "SEMESTER_120"
            if getattr(student_obj, "has_paid", False):
                return "SEMESTER_120"
            return "FREE"

        ambassador_rows = []
        for amb in ambassadors:
            code_key = (amb.referral_code or "").strip().upper()
            amb_comms = [c for c in commissions if c.ambassador_id == amb.id]
            amb_earned = sum((c.amount_ghs for c in amb_comms), Decimal("0.00"))
            amb_unpaid = sum((c.amount_ghs for c in amb_comms if not c.is_paid_out), Decimal("0.00"))
            amb_paid = amb_earned - amb_unpaid
            amb_sprint = sum(1 for c in amb_comms if c.amount_ghs <= Decimal("3.00"))
            amb_monthly = sum(1 for c in amb_comms if Decimal("3.00") < c.amount_ghs <= Decimal("8.00"))
            amb_semester = sum(1 for c in amb_comms if c.amount_ghs > Decimal("8.00"))
            ambassador_rows.append({
                "id": amb.id,
                "full_name": amb.full_name,
                "email": amb.email,
                "phone_number": amb.phone_number or "",
                "momo_network": amb.momo_network or "",
                "momo_number": amb.momo_number or "",
                "momo_name": amb.momo_name or "",
                "referral_code": amb.referral_code or "",
                "total_referrals": ref_totals_by_code.get(code_key, 0),
                "paid_referrals": ref_paid_by_code.get(code_key, 0),
                "sprint_referrals": amb_sprint,
                "monthly_referrals": amb_monthly,
                "semester_referrals": amb_semester,
                "total_earned": str(amb_earned),
                "unpaid_ghs": str(amb_unpaid),
                "paid_out_ghs": str(amb_paid),
                "payout_requested_at": amb.payout_requested_at.isoformat() if amb.payout_requested_at else None,
            })

        referral_ledger = []
        for student in referred_users_qs[:150]:
            code_key = (student.referred_by or "").strip().upper()
            amb = amb_by_code.get(code_key)
            comm = comm_by_student.get(student.id)
            p_tier = _resolve_student_plan(student, comm)
            p_name, p_price = admin_plan_meta.get(p_tier, ("Free Trial", "0.00"))
            referral_ledger.append({
                "student_id": student.id,
                "student_name": student.full_name,
                "student_email": student.email,
                "student_phone": student.phone_number or "",
                "student_has_paid": student.has_paid,
                "plan_tier": p_tier,
                "plan_name": p_name,
                "plan_price_ghs": p_price,
                "joined_at": student.date_joined.isoformat(),
                "referral_code": student.referred_by,
                "ambassador_name": amb.full_name if amb else "Unassigned / Code",
                "ambassador_email": amb.email if amb else "",
                "ambassador_phone": amb.phone_number if amb else "",
                "ambassador_momo_network": amb.momo_network if amb else "",
                "ambassador_momo_number": amb.momo_number if amb else "",
                "ambassador_momo_name": amb.momo_name if amb else "",
                "commission_amount": str(comm.amount_ghs) if comm else "0.00",
                "is_paid_out": comm.is_paid_out if comm else False,
            })

        txns = (
            PaymentTransaction.objects.select_related("student")
            .order_by("-initiated_at")[:80]
        )

        def _txn_plan(amt):
            if amt <= Decimal("15.00"):
                return ("SPRINT_7", "7-Day Sprint")
            if amt <= Decimal("45.00"):
                return ("MONTHLY_30", "30-Day Monthly")
            return ("SEMESTER_120", "120-Day Semester")

        payment_rows = [
            {
                "id": t.id,
                "reference": t.reference,
                "manual_reference": t.manual_reference or "",
                "student_name": t.student.full_name if t.student else "",
                "student_email": t.student.email if t.student else "",
                "student_phone": t.student.phone_number if t.student else "",
                "referred_by": t.student.referred_by if t.student else "",
                "amount_ghs": str(t.amount_ghs),
                "plan_tier": _txn_plan(t.amount_ghs)[0],
                "plan_name": _txn_plan(t.amount_ghs)[1],
                "provider": t.provider,
                "status": t.status,
                "initiated_at": t.initiated_at.isoformat() if t.initiated_at else None,
            }
            for t in txns
        ]


        trashed_ids = _get_trashed_user_ids()
        users_qs = User.objects.exclude(id__in=trashed_ids).order_by("-date_joined")[:2000]
        trashed_users_qs = User.objects.filter(id__in=trashed_ids).order_by("-date_joined")[:100]
        user_rows = [
            {
                "id": u.id,
                "full_name": u.full_name or "",
                "email": u.email,
                "phone_number": u.phone_number or "",
                "program": u.program or "",
                "institution": getattr(u, "institution", "") or "",
                "level": u.level,
                "has_paid": bool(u.has_paid),
                "is_subscribed": bool(u.is_subscribed),
                "subscription_expires_at": u.subscription_expires_at.isoformat() if u.subscription_expires_at else None,
                "is_ambassador": bool(u.is_ambassador),
                "referral_code": u.referral_code or "",
                "referred_by": u.referred_by or "",
                "momo_network": u.momo_network or "",
                "momo_number": u.momo_number or "",
                "momo_name": u.momo_name or "",
                "app_installed": bool(getattr(u, "app_installed", False)),
                "app_install_platform": getattr(u, "app_install_platform", "") or "",
                "is_staff": bool(u.is_staff or u.is_superuser),
                "date_joined": (getattr(u, "date_joined", None) or getattr(u, "created_at", None) or now).isoformat(),
            }
            for u in users_qs
        ]

        trashed_user_rows = [
            {
                "id": u.id,
                "full_name": u.full_name or "",
                "email": u.email,
                "phone_number": u.phone_number or "",
                "program": u.program or "",
                "institution": getattr(u, "institution", "") or getattr(u, "school", "") or "",
                "level": u.level,
                "has_paid": bool(u.has_paid),
                "is_subscribed": bool(u.is_subscribed),
                "is_ambassador": bool(u.is_ambassador),
                "referral_code": u.referral_code or "",
                "referred_by": u.referred_by or "",
                "is_staff": bool(u.is_staff or u.is_superuser),
                "date_joined": (getattr(u, "date_joined", None) or getattr(u, "created_at", None) or now).isoformat(),
            }
            for u in trashed_users_qs
        ]

        try:
            from .models import GiftPassCode
            sq_total = User.objects.filter(squad_referred_by__isnull=False).count()
            sq_qual = User.objects.filter(squad_referred_by__isnull=False, squad_qualified=True).count()
            inv_qs = User.objects.annotate(
                total_invited=models.Count("squad_recruits", distinct=True),
                qualified_count=models.Count("squad_recruits", filter=models.Q(squad_recruits__squad_qualified=True), distinct=True),
            ).filter(total_invited__gt=0).order_by("-qualified_count", "-total_invited")[:60]
            squad_inviters = [{
                "id": u.id, "full_name": u.full_name or "", "email": u.email, "institution": getattr(u, "institution", "") or "",
                "program": u.program or "", "level": u.level, "squad_code": u.squad_referral_code or "",
                "total_invited": u.total_invited, "qualified_count": u.qualified_count,
                "unlocks_earned": u.qualified_count // 3, "slots_filled": u.qualified_count % 3,
                "is_campus_leader": u.qualified_count >= 9,
            } for u in inv_qs]
            gp_total = GiftPassCode.objects.count()
            gp_redeemed = GiftPassCode.objects.filter(is_redeemed=True).count()
            gift_passes = [{
                "id": g.id, "code": g.code, "duration_days": g.duration_days, "is_redeemed": bool(g.is_redeemed),
                "created_by_name": (g.created_by.full_name or g.created_by.email) if g.created_by else "",
                "created_by_email": g.created_by.email if g.created_by else "",
                "redeemed_by_name": (g.redeemed_by.full_name or g.redeemed_by.email) if g.redeemed_by else "",
                "redeemed_by_email": g.redeemed_by.email if g.redeemed_by else "",
                "created_at": g.created_at.isoformat() if g.created_at else None,
            } for g in GiftPassCode.objects.select_related("created_by", "redeemed_by").order_by("-created_at")[:150]]
        except Exception as squad_exc:
            logger.warning('Squad overview sub-query skipped: %s', squad_exc)
            sq_total = 0
            sq_qual = 0
            squad_inviters = []
            gp_total = 0
            gp_redeemed = 0
            gift_passes = []
            gift_codes = []

        payload = {
            "generated_at": now.isoformat(),
            "users": user_rows,
            "trashed_users": trashed_user_rows,
            "summary": {
                "total_users": total_users, "paid_users": paid_users,
                "total_referrals": referred_users_qs.count(), "ambassador_count": ambassadors.count(),
                "total_earned": str(total_earned), "unpaid_ghs": str(unpaid_total), "paid_out_ghs": str(paid_out_total),
                "sprint_paid": sum(1 for c in commissions if c.amount_ghs <= Decimal("3.00")),
                "monthly_paid": sum(1 for c in commissions if Decimal("3.00") < c.amount_ghs <= Decimal("8.00")),
                "semester_paid": sum(1 for c in commissions if c.amount_ghs > Decimal("8.00")),
                "squad_total_invited": sq_total, "squad_qualified": sq_qual, "squad_pending": max(0, sq_total - sq_qual),
                "squad_unlocks_earned": sum(x["unlocks_earned"] for x in squad_inviters),
                "gift_passes_total": gp_total, "gift_passes_redeemed": gp_redeemed,
            },
            "ambassadors": ambassador_rows,
            "payout_history": [
                {
                    "id": idx + 1,
                    "ambassador_id": b["ambassador_id"],
                    "ambassador_name": b["ambassador_name"],
                    "ambassador_email": b["ambassador_email"],
                    "referral_code": b["referral_code"],
                    "momo_network": b["momo_network"],
                    "momo_number": b["momo_number"],
                    "momo_name": b["momo_name"],
                    "amount_ghs": f"{b['amount_ghs']:.2f}",
                    "referrals_count": b["referrals_count"],
                    "settled_at": b["settled_at"],
                }
                for idx, b in enumerate(
                    sorted(
                        {
                            f"{c.ambassador_id}_{(getattr(c, 'paid_out_at', None) or c.created_at).strftime('%Y-%m-%d %H:%M')}": {
                                "ambassador_id": c.ambassador_id,
                                "ambassador_name": c.ambassador.full_name or c.ambassador.email,
                                "ambassador_email": c.ambassador.email,
                                "referral_code": c.ambassador.referral_code or "",
                                "momo_network": c.ambassador.momo_network or "MoMo",
                                "momo_number": c.ambassador.momo_number or c.ambassador.phone_number or "",
                                "momo_name": c.ambassador.momo_name or "",
                                "settled_at": (getattr(c, "paid_out_at", None) or c.created_at).isoformat(),
                                "amount_ghs": sum(
                                    (
                                        x.amount_ghs
                                        for x in commissions
                                        if x.is_paid_out
                                        and x.ambassador_id == c.ambassador_id
                                        and (getattr(x, "paid_out_at", None) or x.created_at).strftime("%Y-%m-%d %H:%M")
                                        == (getattr(c, "paid_out_at", None) or c.created_at).strftime("%Y-%m-%d %H:%M")
                                    ),
                                    Decimal("0.00"),
                                ),
                                "referrals_count": sum(
                                    1
                                    for x in commissions
                                    if x.is_paid_out
                                    and x.ambassador_id == c.ambassador_id
                                    and (getattr(x, "paid_out_at", None) or x.created_at).strftime("%Y-%m-%d %H:%M")
                                    == (getattr(c, "paid_out_at", None) or c.created_at).strftime("%Y-%m-%d %H:%M")
                                ),
                            }
                            for c in commissions
                            if c.is_paid_out
                        }.values(),
                        key=lambda x: x["settled_at"],
                        reverse=True,
                    )
                )
            ], "referrals": referral_ledger, "payments": payment_rows,
            "squad_inviters": squad_inviters, "gift_passes": gift_passes,
        }
        cache.set(cache_key, payload, timeout=60)
        return Response(payload)



class AdminCommissionsActionView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"error": "Admin access required."}, status=403)

        from django.core.cache import cache
        from payments.models import PaymentStatus, PaymentTransaction

        cache.delete("admin_commissions_overview_v2")
        cache.delete("admin_outreach_recipients_v2:all")
        cache.delete("admin_outreach_recipients_v2:expired")
        cache.delete("admin_outreach_recipients_v2:trial_unpaid")

        action = (request.data.get("action") or "").strip()

        if action == "reset_student_password":
            from django.contrib.auth.password_validation import validate_password
            from django.core.exceptions import ValidationError as DjangoValidationError

            student_id = str(request.data.get("student_id") or "").strip()
            new_password = str(request.data.get("new_password") or "").strip()
            if not student_id:
                return Response({"error": "student_id is required."}, status=400)
            if len(new_password) < 8:
                return Response({"error": "New password must be at least 8 characters."}, status=400)
            try:
                student = User.objects.get(id=student_id)
            except (User.DoesNotExist, ValueError, TypeError):
                return Response({"error": "Student account not found."}, status=404)
            if student.is_superuser and not request.user.is_superuser:
                return Response({"error": "Only a superuser can reset a superuser password."}, status=403)
            try:
                validate_password(new_password, user=student)
            except DjangoValidationError as exc:
                return Response({"error": " ".join(exc.messages)}, status=400)
            student.set_password(new_password)
            update_cols = ["password"]
            if not student.is_active:
                student.is_active = True
                update_cols.append("is_active")
            student.save(update_fields=update_cols)
            student.refresh_from_db()
            if not student.check_password(new_password):
                return Response({"error": "Password verification failed after save. Please retry."}, status=500)
            return Response({
                "ok": True,
                "action": "reset_student_password",
                "email": student.email,
                "detail": f"Password reset & verified for {student.full_name or student.email} ({student.email}).",
            })

        if action == "mark_commission_paid":
            commission_id = request.data.get("commission_id")
            ambassador_id = request.data.get("ambassador_id")
            qs = AmbassadorCommission.objects.filter(is_paid_out=False)
            if commission_id:
                qs = qs.filter(id=commission_id)
            elif ambassador_id:
                qs = qs.filter(ambassador_id=ambassador_id)
            else:
                return Response({"error": "commission_id or ambassador_id is required."}, status=400)

            now = timezone.now()
            updated = 0
            ids = set()
            for c in qs:
                ids.add(c.ambassador_id)
                c.is_paid_out = True
                if hasattr(c, "paid_out_at"):
                    c.paid_out_at = now
                    c.save(update_fields=["is_paid_out", "paid_out_at"])
                else:
                    c.save(update_fields=["is_paid_out"])
                updated += 1
            if ids:
                User.objects.filter(id__in=ids).update(payout_requested_at=None)
                try:
                    from accounts.models import UserNotification
                    for amb_u in User.objects.filter(id__in=ids):
                        settled_amt = sum(
                            (c.amount_ghs for c in AmbassadorCommission.objects.filter(ambassador=amb_u, is_paid_out=True, paid_out_at=now) if hasattr(c, "paid_out_at")),
                            Decimal("0.00"),
                        )
                        first = ((amb_u.full_name or "").strip().split() or ["Ambassador"])[0]
                        amt_txt = f" of GHS {settled_amt:.2f}" if settled_amt > 0 else ""
                        UserNotification.objects.create(
                            user=amb_u,
                            title="Ambassador MoMo Payout Sent!",
                            message=(
                                f"Hi {first}! Your NursifyGH Ambassador commission payout{amt_txt} has been sent to "
                                f"{amb_u.momo_network or 'MoMo'} ({amb_u.momo_number or amb_u.phone_number}). "
                                "Your payout history has been updated!"
                            ),
                            notification_type="SUCCESS",
                            action_url="/ambassador",
                            action_label="View Payout History",
                        )
                except Exception:
                    pass
            return Response({"ok": True, "action": action, "updated": updated})

        if action == "approve_payment":
            payment_id = request.data.get("payment_id")
            if not payment_id:
                return Response({"error": "payment_id is required."}, status=400)
            try:
                txn = PaymentTransaction.objects.select_related("student").get(id=payment_id)
            except PaymentTransaction.DoesNotExist:
                return Response({"error": "Payment transaction not found."}, status=404)

            if txn.status != PaymentStatus.SUCCESS:
                txn.mark_success(provider_reference=txn.manual_reference or txn.reference or "")
                if hasattr(txn, "reviewed_by"):
                    txn.reviewed_by = request.user
                    txn.reviewed_at = timezone.now()
                    txn.save(update_fields=["reviewed_by", "reviewed_at"])

            student_payload = {}
            if txn.student:
                txn.student.activate_subscription(
                    days=txn.duration_days or 120,
                    reference=txn.manual_reference or txn.reference or "",
                    plan_tier=txn.plan_tier or "",
                )
                first_name = ((txn.student.full_name or "").strip().split() or ["Student"])[0]
                try:
                    from accounts.models import UserNotification
                    UserNotification.objects.create(
                        user=txn.student,
                        title=f"120-Day Semester Pass Activated, {first_name}!",
                        message=(
                            f"Hi {first_name}! Your payment (GHS {txn.amount_ghs}) has been confirmed and your "
                            "120-day NursifyGH Semester Pass is now active. Enjoy full access to all past questions, "
                            "timed CBT mock exams, AI Tutor, and NANDA care plans!"
                        ),
                        notification_type="SUCCESS",
                        action_url="/dashboard",
                        action_label="Start Studying",
                    )
                except Exception:
                    pass
                student_payload = {
                    "student_id": txn.student.id,
                    "student_name": txn.student.full_name or txn.student.email,
                    "student_email": txn.student.email,
                    "student_phone": getattr(txn.student, "phone_number", "") or "",
                    "amount_ghs": str(txn.amount_ghs),
                }

            return Response({"ok": True, "action": action, "payment_id": txn.id, **student_payload})

        if action == "toggle_ambassador":
            user_id = request.data.get("user_id")
            if not user_id:
                return Response({"error": "user_id is required."}, status=400)
            try:
                target = User.objects.get(id=user_id)
            except User.DoesNotExist:
                return Response({"error": "User not found."}, status=404)
            if target.is_staff or target.is_superuser:
                return Response({"error": "Staff or superuser admin accounts cannot be moved to Trash."}, status=400)

            target.is_ambassador = not bool(target.is_ambassador)
            if target.is_ambassador and not target.referral_code:
                base = "".join(ch for ch in (target.full_name or "AMB").upper() if ch.isalnum())[:6] or "AMB"
                target.referral_code = f"{base}-{target.id.hex[:4].upper()}"
            target.save(update_fields=["is_ambassador", "referral_code"])
            return Response({
                "ok": True,
                "action": action,
                "user_id": target.id,
                "is_ambassador": target.is_ambassador,
                "referral_code": target.referral_code,
            })


        if action == "revert_commission_paid":
            ambassador_id = request.data.get("ambassador_id")
            if not ambassador_id:
                return Response({"error": "ambassador_id is required."}, status=400)
            qs = AmbassadorCommission.objects.filter(ambassador_id=ambassador_id, is_paid_out=True)
            now = timezone.now()
            updated = 0
            for c in qs:
                c.is_paid_out = False
                if hasattr(c, "paid_out_at"):
                    c.paid_out_at = None
                    c.save(update_fields=["is_paid_out", "paid_out_at"])
                else:
                    c.save(update_fields=["is_paid_out"])
                updated += 1
            return Response({"ok": True, "action": action, "updated": updated})

        if action == "reject_payment":
            payment_id = request.data.get("payment_id")
            if not payment_id:
                return Response({"error": "payment_id is required."}, status=400)
            try:
                txn = PaymentTransaction.objects.select_related("student").get(id=payment_id)
            except PaymentTransaction.DoesNotExist:
                return Response({"error": "Payment transaction not found."}, status=404)
            txn.mark_failed(provider_reference=txn.manual_reference or txn.reference or "")
            if hasattr(txn, "reviewed_by"):
                txn.reviewed_by = request.user
                txn.reviewed_at = timezone.now()
                txn.save(update_fields=["reviewed_by", "reviewed_at"])
            return Response({"ok": True, "action": action, "payment_id": txn.id})

        if action == "promote_ambassador":
            email = (request.data.get("email") or "").strip().lower()
            custom_code = (request.data.get("referral_code") or "").strip().upper()
            if not email:
                return Response({"error": "email is required."}, status=400)
            try:
                target = User.objects.get(email__iexact=email)
            except User.DoesNotExist:
                return Response({"error": "No user found with that email address."}, status=404)

            target.is_ambassador = True
            if custom_code:
                target.referral_code = custom_code
            elif not target.referral_code:
                base = "".join(ch for ch in (target.full_name or "AMB").upper() if ch.isalnum())[:6] or "AMB"
                target.referral_code = f"{base}-{target.id.hex[:4].upper()}"
            target.save(update_fields=["is_ambassador", "referral_code"])
            return Response({
                "ok": True,
                "action": action,
                "user_id": target.id,
                "referral_code": target.referral_code,
            })


        if action == "grant_pass":
            user_id = request.data.get("user_id")
            if not user_id:
                return Response({"error": "user_id is required."}, status=400)
            try:
                target = User.objects.get(id=user_id)
            except User.DoesNotExist:
                return Response({"error": "User not found."}, status=404)
            target.activate_subscription(days=120, reference=f"ADMIN-GRANT-{target.id}")
            first_name = ((target.full_name or "").strip().split() or ["Student"])[0]
            try:
                from accounts.models import UserNotification
                UserNotification.objects.create(
                    user=target,
                    title=f"120-Day Semester Pass Activated, {first_name}!",
                    message=(
                        f"Hi {first_name}! Your 120-day NursifyGH Semester Pass has been activated. "
                        "You now have full access to all 11,900+ past questions, timed CBT mock exams, "
                        "AI Tutor, and NANDA care plans!"
                    ),
                    notification_type="SUCCESS",
                    action_url="/dashboard",
                    action_label="Start Studying",
                )
            except Exception:
                pass
            return Response({
                "ok": True,
                "action": action,
                "user_id": target.id,
                "student_id": target.id,
                "student_name": target.full_name or target.email,
                "student_email": target.email,
                "student_phone": getattr(target, "phone_number", "") or "",
            })

        if action == "revoke_pass":
            user_id = request.data.get("user_id")
            if not user_id:
                return Response({"error": "user_id is required."}, status=400)
            try:
                target = User.objects.get(id=user_id)
            except User.DoesNotExist:
                return Response({"error": "User not found."}, status=404)
            target.has_paid = False
            target.is_subscribed = False
            target.subscription_expires_at = timezone.now()
            target.save(update_fields=["has_paid", "is_subscribed", "subscription_expires_at"])
            return Response({"ok": True, "action": action, "user_id": target.id})

        if action == "delete_user":
            raw_user_id = request.data.get("user_id")
            if raw_user_id is None or str(raw_user_id).strip() == "":
                return Response({"error": "user_id is required."}, status=400)
            user_id_str = str(raw_user_id).strip()
            if user_id_str == str(request.user.id):
                return Response({"error": "You cannot move your own currently logged-in account to Trash."}, status=400)
            try:
                target_user = User.objects.filter(id=user_id_str).first()
            except Exception:
                return Response({"error": "Invalid user_id."}, status=400)
            if not target_user:
                return Response({"error": "User not found."}, status=404)
            target_user.is_active = False
            if hasattr(target_user, "is_ambassador"):
                target_user.is_ambassador = False
            target_user.save(update_fields=[f for f in ["is_active", "is_ambassador"] if hasattr(target_user, f)])
            trashed = _get_trashed_user_ids()
            if str(target_user.id) not in trashed:
                trashed.append(str(target_user.id))
                _set_trashed_user_ids(trashed)
            return Response({
                "ok": True,
                "user_id": str(target_user.id),
                "email": target_user.email,
                "trashed": True,
            })
        if action == "restore_user":
            user_id = str(request.data.get("user_id") or "").strip()
            if not user_id:
                return Response({"error": "user_id is required."}, status=400)
            try:
                target = User.objects.get(id=user_id)
            except (User.DoesNotExist, ValueError):
                return Response({"error": "User not found."}, status=404)
            trashed = [x for x in _get_trashed_user_ids() if str(x) != str(target.id)]
            _set_trashed_user_ids(trashed)
            target.is_active = True
            target.save(update_fields=["is_active"])
            return Response({"ok": True, "action": action, "user_id": str(target.id)})

        if action == "permanent_delete_user":
            user_id = str(request.data.get("user_id") or "").strip()
            if not user_id:
                return Response({"error": "user_id is required."}, status=400)
            if user_id == str(request.user.id):
                return Response({"error": "You cannot permanently delete your own currently logged-in admin account."}, status=400)
            try:
                target = User.objects.get(id=user_id)
            except (User.DoesNotExist, ValueError):
                return Response({"error": "User not found."}, status=404)
            try:
                from payments.models import PaymentTransaction
                PaymentTransaction.objects.filter(student=target).delete()
            except Exception:
                pass
            try:
                AmbassadorCommission.objects.filter(ambassador=target).delete()
                AmbassadorCommission.objects.filter(referred_student=target).delete()
            except Exception:
                pass
            target.delete()
            trashed = [x for x in _get_trashed_user_ids() if str(x) != user_id]
            _set_trashed_user_ids(trashed)
            return Response({"ok": True, "action": action, "user_id": user_id})

        if action == "send_notification":
            from accounts.notifications import dispatch_admin_message

            audience = (request.data.get("audience") or "single").strip().lower()
            target_email = (request.data.get("email") or "").strip().lower()
            channels = request.data.get("channels") or ["email"]
            if isinstance(channels, str):
                channels = [c.strip() for c in channels.split(",") if c.strip()]
            subject = (request.data.get("subject") or "NursifyGH Notification").strip()
            message = (request.data.get("message") or "").strip()
            category = (request.data.get("category") or "Update").strip()

            if not message:
                return Response({"error": "Message body is required."}, status=400)

            qs = User.objects.filter(is_active=True)
            if audience == "single":
                if not target_email:
                    return Response({"error": "Select a user or provide target email for single-user notification."}, status=400)
                qs = qs.filter(email__iexact=target_email)
            elif audience == "paid":
                qs = qs.filter(models.Q(has_paid=True) | models.Q(is_subscribed=True))
            elif audience == "trial":
                qs = qs.filter(has_paid=False, is_subscribed=False)
            elif audience == "all":
                pass
            else:
                return Response({"error": f"Unknown audience: {audience}"}, status=400)

            recipients = list(qs.distinct())
            if not recipients:
                return Response({"error": "No matching recipients found."}, status=404)

            summary = dispatch_admin_message(
                users=recipients,
                channels=channels,
                subject=subject,
                message=message,
                category=category,
            )
            return Response({"ok": True, "action": action, "summary": summary})

        if action == "delete_payment":
            payment_id = request.data.get("payment_id")
            if not payment_id:
                return Response({"error": "payment_id is required."}, status=400)
            try:
                txn = PaymentTransaction.objects.get(id=payment_id)
            except PaymentTransaction.DoesNotExist:
                return Response({"error": "Payment transaction not found."}, status=404)
            txn.delete()
            return Response({"ok": True, "action": action, "payment_id": payment_id})

        if action == "delete_commission":
            student_id = request.data.get("student_id")
            if not student_id:
                return Response({"error": "student_id is required."}, status=400)
            deleted_count, _ = AmbassadorCommission.objects.filter(referred_student_id=student_id).delete()
            return Response({"ok": True, "action": action, "deleted": deleted_count})

        if action == "clear_referral":
            student_id = request.data.get("student_id")
            if not student_id:
                return Response({"error": "student_id is required."}, status=400)
            try:
                student = User.objects.get(id=student_id)
            except User.DoesNotExist:
                return Response({"error": "Student not found."}, status=404)
            student.referred_by = ""
            student.save(update_fields=["referred_by"])
            return Response({"ok": True, "action": action, "student_id": student.id})

        return Response({"error": "Unsupported action."}, status=400)


# ─── AI ────────────────────────────────────────────────────────────────────────

@api_view(["POST"])
@permission_classes([AllowAny])
def ai_chat_proxy(request):
    message = (request.data.get("message") or "").strip()
    mode = (request.data.get("mode") or "public").strip().lower()

    if not message:
        return Response({"error": "Message is required"}, status=400)

    from academics.tutor_views import _clean_ai_output, _generate_tutor_response

    api_key = (
        getattr(settings, "GROQ_API_KEY", None)
        or os.getenv("LLM_API_KEY")
        or os.getenv("GROQ_API_KEY")
        or ""
    ).strip()

    api_url = (
        getattr(settings, "LLM_API_URL", None)
        or os.getenv("LLM_API_URL")
        or "https://api.groq.com/openai/v1/chat/completions"
    ).strip()
    model = (
        getattr(settings, "LLM_MODEL", None)
        or os.getenv("LLM_MODEL")
        or "openai/gpt-oss-120b"
    ).strip()

    from academics.ai_track_context import (
        build_tutor_system_prompt,
        build_user_context_header,
    )

    is_authed = bool(getattr(request, "user", None) and request.user.is_authenticated)
    system_prompt = build_tutor_system_prompt(
        user=request.user if is_authed else None,
        mode="student" if (mode == "student" or is_authed) else "public",
    )
    user_ctx = build_user_context_header(
        user=request.user if is_authed else None,
        include_courses=is_authed,
    )

    if api_key:
        try:
            response = requests.post(
                api_url,
                json={
                    "model": model or "openai/gpt-oss-120b",
                    "messages": [
                        {"role": "system", "content": GHANA_HEALTH_INSTITUTIONS_KB + "\n\n" + system_prompt},
                        *[{"role": ("assistant" if m.get("role") == "assistant" else "user"), "content": str(m.get("content") or "")[:1200]} for m in (request.data.get("history") if isinstance(request.data.get("history"), list) else [])[-6:] if str(m.get("content") or "").strip()],
                        {"role": "user", "content": (f"{user_ctx}{message}\n\n{get_institution_grounding(message, request.data.get('history') if isinstance(request.data.get('history'), list) else None)}\n\n[Strict Instruction: Use ONLY the verified institutional facts above; never invent phone numbers, websites, regions, or programmes.]" if get_institution_grounding(message, request.data.get('history') if isinstance(request.data.get('history'), list) else None) else f"{user_ctx}{message}")},
                    ],
                    "temperature": 0.1 if get_institution_grounding(message, request.data.get('history') if isinstance(request.data.get('history'), list) else None) else 0.25,
                    "max_tokens": 950,
                    "frequency_penalty": 0.45,
                    "presence_penalty": 0.25,
                },
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                timeout=45,
            )
            if response.status_code == 200:
                data = response.json()
                content = (((data.get("choices") or [{}])[0].get("message") or {}).get("content") or "").strip()
                if content:
                    return Response({"reply": _clean_ai_output(content)})
            else:
                logger.warning("Groq ai_chat_proxy HTTP %s: %s", response.status_code, response.text[:300])
        except Exception as exc:
            logger.warning("Groq ai_chat_proxy failed (%s): %s", type(exc).__name__, exc)

    fallback = _generate_tutor_response(message)
    return Response({"reply": fallback["reply"]})

@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated, IsSubscribed])
def ai_ncp_autofill(request):
    scenario = (request.data.get("scenario") or "").strip()
    if len(scenario) < 20:
        return Response(
            {"error": "Please provide a detailed clinical scenario (at least 20 characters)."},
            status=400,
        )

    api_key = getattr(settings, "GROQ_API_KEY", None)
    if not api_key:
        logger.error("GROQ_API_KEY is missing in settings")
        return Response({"error": "AI is not configured."}, status=500)

    content = ""
    try:
        r = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            json={
                "model": (getattr(settings, "LLM_MODEL", None) or os.getenv("LLM_MODEL") or "openai/gpt-oss-120b").strip(),
                "messages": [
                    {"role": "system", "content": NCP_SYSTEM_PROMPT},
                    {"role": "user", "content": f"Patient scenario: {scenario}"},
                ],
                "temperature": 0.1,
                "max_tokens": 4096, 
                # REMOVED response_format: Groq's strict JSON validator is buggy and causes failures on complex prompts.
            },
            headers={
                "Authorization": f"Bearer {api_key}",
                "Content-Type": "application/json",
            },
            timeout=60,
        )

        if r.status_code != 200:
            logger.error("Groq API error: %s - %s", r.status_code, r.text)
            return Response({"error": f"Groq API error ({r.status_code}). Please try again."}, status=500)

        content = (r.json()["choices"][0]["message"]["content"] or "").strip()

        # Bulletproof JSON cleaning
        if content.startswith("```json"):
            content = content[7:]
        elif content.startswith("```"):
            content = content[3:]
        if content.endswith("```"):
            content = content[:-3]
        
        content = content.strip()

        # Extract outermost JSON object if extra text wraps it
        start_idx = content.find("{")
        end_idx = content.rfind("}")
        if start_idx != -1 and end_idx != -1 and end_idx > start_idx:
            content = content[start_idx : end_idx + 1]

        parsed = json.loads(content)
        return Response(parsed)

    except json.JSONDecodeError:
        logger.error("Groq returned invalid JSON: %s", content)
        return Response({"error": "AI returned invalid formatting. Please try again."}, status=500)
    except Exception as exc:
        logger.exception("Groq exception: %s", exc)
        return Response({"error": f"AI request failed: {str(exc)}"}, status=500)



# ─── Notifications & Feedback ──────────────────────────────────────


class NotificationFeedView(APIView):
    """Return combined feed: active broadcasts + personal unread notifications."""
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        user = request.user
        _ensure_ambassador_invite_notification(user)
        _ensure_ambassador_momo_notification(user)
        now = timezone.now()

        broadcasts = BroadcastNotification.objects.filter(is_active=True).filter(
            Q(expires_at__isnull=True) | Q(expires_at__gt=now)
        )
        broadcasts = broadcasts.filter(
            Q(target_program="") | Q(target_program=user.program)
        )
        broadcasts = broadcasts.filter(
            Q(target_level__isnull=True) | Q(target_level=user.level)
        )
        broadcasts = broadcasts.filter(
            Q(target_paid_only=False) | Q(target_paid_only=user.has_paid)
        )
        if getattr(user, "app_installed", False):
            broadcasts = broadcasts.filter(target_uninstalled_only=False)

        personal = UserNotification.objects.filter(user=user, is_read=False)[:20]

        broadcast_count = broadcasts.count()
        personal_unread = UserNotification.objects.filter(user=user, is_read=False).count()

        return Response({
            "broadcasts": BroadcastNotificationSerializer(broadcasts, many=True).data,
            "personal": UserNotificationSerializer(personal, many=True).data,
            "unread_count": broadcast_count + personal_unread,
        })


class MarkNotificationReadView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, notification_id):
        try:
            n = UserNotification.objects.get(id=notification_id, user=request.user)
        except UserNotification.DoesNotExist:
            return Response({"error": "Not found"}, status=404)
        n.is_read = True
        n.save(update_fields=["is_read"])
        return Response({"status": "ok"})


class MarkAllNotificationsReadView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        n = UserNotification.objects.filter(user=request.user, is_read=False).update(is_read=True)
        return Response({"marked": n})


class FeedbackListCreateView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        items = Feedback.objects.filter(user=request.user)[:20]
        return Response(FeedbackSerializer(items, many=True).data)

    def post(self, request):
        serializer = FeedbackCreateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        fb = serializer.save(user=request.user)
        try:
            u = request.user
            msg_preview = (getattr(fb, "message", "") or getattr(fb, "description", "") or "")[:180]
            send_admin_phone_alert(
                "📩 New Student Support / Feedback Ticket",
                [
                    f"From: {getattr(u, 'full_name', '') or u.email} ({getattr(u, 'program', '') or '—'} L{getattr(u, 'level', '') or '—'})",
                    f"Phone: {getattr(u, 'phone_number', '') or '—'} | Email: {u.email}",
                    f"Message: {msg_preview}",
                ],
            )
        except Exception:
            pass
        return Response(FeedbackSerializer(fb).data, status=status.HTTP_201_CREATED)
        

# ─── Admin Notification & Feedback API ──────────────────────────────


class AdminNotificationsOverviewView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"error": "Admin access required."}, status=403)

        now = timezone.now()

        broadcasts = list(BroadcastNotification.objects.order_by("-created_at")[:50])
        broadcast_rows = []
        for b in broadcasts:
            # Count matching users
            target_qs = User.objects.filter(is_active=True)
            if b.target_program:
                target_qs = target_qs.filter(program=b.target_program)
            if b.target_level:
                target_qs = target_qs.filter(level=b.target_level)
            if getattr(b, "target_uninstalled_only", False):
                target_qs = target_qs.filter(app_installed=False)
            if b.target_paid_only:
                target_qs = target_qs.filter(has_paid=True)

            status = "INACTIVE"
            if b.is_active:
                if b.expires_at and b.expires_at <= now:
                    status = "EXPIRED"
                else:
                    status = "LIVE"

            broadcast_rows.append({
                "id": b.id,
                "title": b.title,
                "message": b.message,
                "notification_type": b.notification_type,
                "target_program": b.target_program or "",
                "target_level": b.target_level,
                "target_paid_only": b.target_paid_only,
                "target_uninstalled_only": bool(getattr(b, "target_uninstalled_only", False)),
                "action_url": b.action_url,
                "action_label": b.action_label,
                "is_active": b.is_active,
                "expires_at": b.expires_at.isoformat() if b.expires_at else None,
                "created_at": b.created_at.isoformat(),
                "status": status,
                "audience_size": target_qs.count(),
            })

        recent_personal = list(
            UserNotification.objects.filter(is_read=False)
            .select_related("user")
            .order_by("-created_at")[:20]
        )
        personal_rows = [
            {
                "id": n.id,
                "user_email": n.user.email,
                "user_name": n.user.full_name,
                "title": n.title,
                "message": n.message,
                "notification_type": n.notification_type,
                "created_at": n.created_at.isoformat(),
            }
            for n in recent_personal
        ]

        return Response({
            "summary": {
                "total_broadcasts": BroadcastNotification.objects.count(),
                "live_broadcasts": BroadcastNotification.objects.filter(
                    is_active=True
                ).filter(Q(expires_at__isnull=True) | Q(expires_at__gt=now)).count(),
                "total_personal": UserNotification.objects.count(),
                "unread_personal": UserNotification.objects.filter(is_read=False).count(),
            },
            "broadcasts": broadcast_rows,
            "personal": personal_rows,
        })


class AdminNotificationsActionView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"error": "Admin access required."}, status=403)

        action = (request.data.get("action") or "").strip()

        if action == "create_broadcast":
            title = (request.data.get("title") or "").strip()
            message = (request.data.get("message") or "").strip()
            if not title or not message:
                return Response({"error": "Title and message required."}, status=400)

            broadcast = BroadcastNotification.objects.create(
                title=title,
                message=message,
                notification_type=request.data.get("notification_type") or "INFO",
                action_url=request.data.get("action_url") or "",
                action_label=request.data.get("action_label") or "",
                target_program=request.data.get("target_program") or "",
                target_level=request.data.get("target_level") or None,
                target_paid_only=bool(request.data.get("target_paid_only")),
                target_uninstalled_only=bool(request.data.get("target_uninstalled_only")),
                is_active=True,
            )
            return Response({"ok": True, "id": broadcast.id})

        if action == "toggle_broadcast":
            bid = request.data.get("broadcast_id")
            try:
                b = BroadcastNotification.objects.get(id=bid)
            except BroadcastNotification.DoesNotExist:
                return Response({"error": "Broadcast not found."}, status=404)
            b.is_active = not b.is_active
            b.save(update_fields=["is_active"])
            return Response({"ok": True, "is_active": b.is_active})

        if action == "delete_broadcast":
            bid = request.data.get("broadcast_id")
            BroadcastNotification.objects.filter(id=bid).delete()
            return Response({"ok": True})

        if action == "send_bulk_personal":
            raw_ids = request.data.get("user_ids") or []
            title = (request.data.get("title") or "").strip()
            message = (request.data.get("message") or "").strip()
            if not raw_ids or not title or not message:
                return Response({"error": "Select at least one student and enter a title and message."}, status=400)

            try:
                clean_ids = [int(x) for x in raw_ids]
            except (TypeError, ValueError):
                return Response({"error": "Invalid student IDs provided."}, status=400)

            targets = list(User.objects.filter(id__in=clean_ids))
            if not targets:
                return Response({"error": "No matching students found."}, status=404)

            delivery = (request.data.get("delivery") or "in_app").strip().lower()
            ntype = request.data.get("notification_type") or "INFO"
            act_url = request.data.get("action_url") or ""
            act_lbl = request.data.get("action_label") or ""

            from . import email_service as _email_service
            from .email_service import send_custom_notification_email

            notifs = []
            email_sent = 0
            email_failed = 0
            for u in targets:
                full_nm = (getattr(u, "full_name", "") or "").strip()
                parts = full_nm.split()
                fname = parts[0] if parts else "Student"
                p_title = title.replace("{first_name}", fname)[:200]
                p_msg = message.replace("{first_name}", fname)

                if delivery in ("in_app", "both"):
                    notifs.append(
                        UserNotification(
                            user=u,
                            title=p_title,
                            message=p_msg,
                            notification_type=ntype,
                            action_url=act_url,
                            action_label=act_lbl,
                        )
                    )

                if delivery in ("email", "both"):
                    u_email = (getattr(u, "email", "") or "").strip()
                    if u_email:
                        ok_mail = send_custom_notification_email(
                            to=u_email,
                            full_name=full_nm or fname,
                            subject=p_title,
                            message=p_msg,
                            category=ntype.title(),
                        )
                        if ok_mail:
                            email_sent += 1
                        else:
                            email_failed += 1

            if notifs:
                UserNotification.objects.bulk_create(notifs)

            return Response({
                "ok": True,
                "delivery": delivery,
                "sent_count": email_sent if delivery == "email" else len(targets),
                "email_sent": email_sent,
                "email_failed": email_failed,
                "in_app_sent": len(notifs),
                "last_email_error": getattr(_email_service, "LAST_EMAIL_ERROR", ""),
            })

        if action == "send_personal":
            email = (request.data.get("email") or "").strip().lower()
            title = (request.data.get("title") or "").strip()
            message = (request.data.get("message") or "").strip()
            if not (email and title and message):
                return Response({"error": "Email, title, and message required."}, status=400)

            try:
                user = User.objects.get(email__iexact=email)
            except User.DoesNotExist:
                return Response({"error": f"No user with email {email}"}, status=404)

            parts = (getattr(user, "full_name", "") or "").strip().split()
            fname = parts[0] if parts else "Student"

            notif = UserNotification.objects.create(
                user=user,
                title=title.replace("{first_name}", fname)[:200],
                message=message.replace("{first_name}", fname),
                notification_type=request.data.get("notification_type") or "INFO",
                action_url=request.data.get("action_url") or "",
                action_label=request.data.get("action_label") or "",
            )
            return Response({"ok": True, "id": notif.id, "user": user.email})

        return Response({"error": "Unknown action."}, status=400)


class AdminFeedbackOverviewView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"error": "Admin access required."}, status=403)

        status_filter = request.query_params.get("status") or "ALL"
        type_filter = request.query_params.get("type") or "ALL"

        qs = Feedback.objects.select_related("user").order_by("-created_at")
        if status_filter != "ALL":
            qs = qs.filter(status=status_filter)
        if type_filter != "ALL":
            qs = qs.filter(feedback_type=type_filter)

        items = qs[:100]
        rows = []
        for f in items:
            delta = timezone.now() - f.created_at
            hours = int(delta.total_seconds() / 3600)
            age = "just now" if hours < 1 else (f"{hours}h ago" if hours < 24 else f"{hours // 24}d ago")

            rows.append({
                "id": f.id,
                "feedback_type": f.feedback_type,
                "subject": f.subject,
                "message": f.message,
                "page_url": f.page_url,
                "status": f.status,
                "admin_response": f.admin_response,
                "responded_at": f.responded_at.isoformat() if f.responded_at else None,
                "user_email": f.user.email,
                "user_name": f.user.full_name,
                "created_at": f.created_at.isoformat(),
                "age": age,
            })

        return Response({
            "summary": {
                "total": Feedback.objects.count(),
                "open": Feedback.objects.filter(status="OPEN").count(),
                "in_progress": Feedback.objects.filter(status="IN_PROGRESS").count(),
                "resolved": Feedback.objects.filter(status="RESOLVED").count(),
                "bugs": Feedback.objects.filter(feedback_type="BUG").count(),
                "suggestions": Feedback.objects.filter(feedback_type="SUGGESTION").count(),
            },
            "items": rows,
        })


class AdminFeedbackActionView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"error": "Admin access required."}, status=403)

        action = (request.data.get("action") or "").strip()

        if action == "reply":
            fid = request.data.get("feedback_id")
            response_text = (request.data.get("response") or "").strip()
            if not response_text:
                return Response({"error": "Response text required."}, status=400)

            try:
                fb = Feedback.objects.select_related("user").get(id=fid)
            except Feedback.DoesNotExist:
                return Response({"error": "Feedback not found."}, status=404)

            fb.admin_response = response_text
            fb.responded_at = timezone.now()
            fb.status = "RESOLVED"
            fb.save(update_fields=["admin_response", "responded_at", "status"])

            # Also create a personal notification to alert the user
            UserNotification.objects.create(
                user=fb.user,
                title=f"We responded to your {fb.feedback_type.lower()}: {fb.subject[:60]}",
                message=response_text[:500],
                notification_type="SUCCESS",
            )
            return Response({"ok": True})

        if action == "update_status":
            fid = request.data.get("feedback_id")
            new_status = request.data.get("status") or ""
            if new_status not in ("OPEN", "IN_PROGRESS", "RESOLVED"):
                return Response({"error": "Invalid status."}, status=400)
            Feedback.objects.filter(id=fid).update(status=new_status)
            return Response({"ok": True})

        if action == "delete":
            fid = request.data.get("feedback_id")
            Feedback.objects.filter(id=fid).delete()
            return Response({"ok": True})

        return Response({"error": "Unknown action."}, status=400)
    

# ─── Admin Broadcast: Templates + AI Generator ──────────────────────


BROADCAST_TEMPLATES = [
    {
        "id": "trial_ended_upgrade",
        "category": "⏳ Trial Ended · GHS 30 Pass",
        "title": "Your 3-day free trial ended - unlock full semester access",
        "message": "Your progress is safely saved. Activate your 120-day Semester Pass (GHS 80, or from GHS 12) to unlock all past questions, full CBT mock exams, study guides & AI Tutor.",
        "action_url": "/subscribe",
        "action_label": "Activate GHS 30 Pass",
        "notification_type": "WARNING",
    },
    {
        "id": "trial_ending_soon",
        "category": "⏰ Trial Ending Soon",
        "title": "Your free trial ends soon - keep your momentum",
        "message": "You have been making solid progress on NursifyGH. Upgrade to the 120-day Semester Pass (GHS 80, or from GHS 12) before your trial ends so you never lose access to CBT mocks and past questions.",
        "action_url": "/subscribe",
        "action_label": "Upgrade for GHS 30",
        "notification_type": "WARNING",
    },
    {
        "id": "cbt_simulator",
        "category": "🖥️ CBT Mock Exam",
        "title": "Test yourself under real N&MC CBT exam timing",
        "message": "Take a timed 60-question CBT mock exam with instant scoring and detailed clinical rationales. Practising under real exam pressure is the fastest way to boost your pass mark.",
        "action_url": "/cbt-simulator",
        "action_label": "Start CBT Mock",
        "notification_type": "EXAM",
    },
    {
        "id": "ai_tutor_photo",
        "category": "🩺 AI Tutor & Photo Solver",
        "title": "Snap any past question or ward case for instant answers",
        "message": "Stuck on a tough pharmacology calculation, patho concept, or past question? Open the NursifyGH AI Tutor, snap a photo or type your question, and get clear step-by-step explanations.",
        "action_url": "/ai-tutor",
        "action_label": "Open AI Tutor",
        "notification_type": "FEATURE",
    },
    {
        "id": "osce_careplans",
        "category": "🏥 OSCE & Care Plans",
        "title": "Master your OSCE stations & NANDA-I care plans faster",
        "message": "Drill step-by-step clinical procedures with the 10-minute OSCE timer and build complete NANDA-I, NIC & NOC nursing care plans in minutes before ward practicals.",
        "action_url": "/careplans",
        "action_label": "Practice OSCE & Care Plans",
        "notification_type": "FEATURE",
    },
    {
        "id": "milestone_19k",
        "category": "🎉 19,789+ Questions Live",
        "title": "19,789+ N&MC questions now live across all 6 programmes",
        "message": "Full question banks with clinical rationales are live for RGN, RM, RPN, CHN, NAC, and NAP. Pick your programme and solve 20 targeted questions today.",
        "action_url": "/courses",
        "action_label": "Browse Courses",
        "notification_type": "SUCCESS",
    },
    {
        "id": "ambassador_tiered",
        "category": "💰 Earn Up to GHS 16 / Classmate",
        "title": "Earn up to GHS 16.00 cash for every classmate you invite",
        "message": "Join the NursifyGH Campus Ambassador Hub! Share your personal referral code with your class group and earn GHS 2.50 (7-Day Sprint), GHS 6.00 (Monthly), or GHS 16.00 (Semester Pass) straight to MoMo for every colleague who subscribes.",
        "action_url": "/ambassador",
        "action_label": "Open Ambassador Hub",
        "notification_type": "FEATURE",
    },
    {
        "id": "exam_focus",
        "category": "📅 Exam Countdown Focus",
        "title": "N&MC exams are close - revise smart this week",
        "message": "Check your weakest 3 courses in Performance Analytics, complete 1 timed CBT mock this week, and solve at least 20 past questions daily. Small daily wins build distinction grades.",
        "action_url": "/analytics",
        "action_label": "Check Weak Areas",
        "notification_type": "EXAM",
    },
    {
        "id": "first_quiz_welcome",
        "category": "👋 First Quiz Welcome",
        "title": "Welcome to NursifyGH - start your first 10-question drill",
        "message": "Ready to test your knowledge? Open your programme courses and take a quick 10-question practice quiz with instant clinical rationales to see where you stand.",
        "action_url": "/courses",
        "action_label": "Start First Quiz",
        "notification_type": "SUCCESS",
    },
    {
        "id": "inactive_checkin",
        "category": "🔄 Study Check-In",
        "title": "We saved your study spot - 15 mins of revision today?",
        "message": "Even 15 minutes of past questions or smart flashcards today keeps clinical concepts fresh for exams. Jump back into your dashboard and pick up right where you stopped.",
        "action_url": "/dashboard",
        "action_label": "Continue Revision",
        "notification_type": "INFO",
    },
    {
        "id": "install_app",
        "category": "📲 Install App on Phone",
        "title": "Install NursifyGH on your phone home screen",
        "message": "Get 1-tap access, smoother offline revision, and lower data usage: on Android Chrome tap the 3 dots (⋮) -> 'Install app'; on iPhone Safari tap Share -> 'Add to Home Screen'.",
        "action_url": "/dashboard",
        "action_label": "Got It",
        "notification_type": "FEATURE",
    },
    {
        "id": "founder_thank_you",
        "category": "🙏 Founder Note",
        "title": "Thank you for studying with NursifyGH",
        "message": "Every quiz you solve, mock exam you finish, and feedback note you send helps us build the best exam-prep companion for Ghanaian nursing & midwifery students. Keep pushing!",
        "action_url": "/dashboard",
        "action_label": "Back to Dashboard",
        "notification_type": "SUCCESS",
    },
]

@api_view(["GET"])
@permission_classes([permissions.IsAuthenticated])
def admin_broadcast_templates(request):
    """Return pre-made broadcast templates for the admin console."""
    if not (request.user.is_staff or request.user.is_superuser):
        return Response({"error": "Admin access required."}, status=403)
    return Response({"templates": BROADCAST_TEMPLATES})


@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def admin_generate_broadcast(request):
    """Use AI to generate a broadcast title + message from a topic hint."""
    if not (request.user.is_staff or request.user.is_superuser):
        return Response({"error": "Admin access required."}, status=403)

    topic = (request.data.get("topic") or "").strip()
    mode = (request.data.get("mode") or "notification").strip().lower()
    channel = (request.data.get("channel") or "whatsapp").strip().lower()
    tone = (request.data.get("tone") or "hype").strip().lower()
    current_message = (request.data.get("current_message") or "").strip()
    if len(topic) < 3 and not current_message:
        return Response({"error": "Please describe what the message is about."}, status=400)

    api_key = getattr(settings, "GROQ_API_KEY", None)
    if not api_key:
        return Response({"error": "AI is not configured."}, status=500)

    tone_guides = {
        "hype": "Electric, exciting, high-energy, scroll-stopping, and ultra-convincing — make the student feel they are missing out on a massive advantage if they don't open NursifyGH right now.",
        "humor": "Witty, entertaining, relatable Ghanaian nursing/midwifery student humor (mentioning ward rounds, strict matrons/preceptors, thick handouts, hostel night study, or clinic language moments) while staying respectful and persuasive.",
        "clinical": "Sharp, practical, confidence-building clinical & ward-ready mentor tone focused on real patient care, OSCEs, and emergency protocols.",
        "urgent": "High-stakes N&MC licensure exam countdown & academic urgency — motivating, action-driven, zero fluff.",
        "warm": "Warm, encouraging, peer-to-founder VIP check-in reminding them NursifyGH has a FREE version waiting for them.",
    }
    chosen_tone = tone_guides.get(tone, tone_guides["hype"])

    if mode == "outreach":
        remix_note = (
            f"\nEXISTING DRAFT TO REMIX/UPGRADE:\n{current_message}\nMake this version noticeably punchier, more entertaining, and more convincing while keeping all facts accurate."
            if current_message
            else ""
        )
        system_prompt = f"""You are the Lead Viral Growth & Student Success Copywriter for NursifyGH (https://nursifygh.vercel.app), Ghana's #1 Nursing & Midwifery study, ward simulation, and N&MC licensure exam platform (for RGN, RM, RPN, CHN, NAC & NAP students).

ALL REAL NURSIFYGH FEATURES YOU CAN HIGHLIGHT:
1. FREE VERSION ACCESS: Students can log in anytime for FREE to practice N&MC past questions, track exam readiness, and build study streaks without paying first.
2. Voice AI Oral Viva: Interactive audio panel examiner that asks nursing viva questions out loud and grades spoken student answers.
3. Ward Language Bridge: Practical hospital & bedside phrases in Twi, Ga, Ewe, and Hausa with phonetic guides and audio pronunciation for clinical rotations.
4. Unfolding Ward Cases: Step-by-step deteriorating patient simulations (Eclampsia, DKA, Postpartum Haemorrhage / PPH, Severe Malaria) with live vitals and SBAR handover.
5. Snap-to-Study-Pack: Students snap or upload lecture slides, handouts, or PDFs and AI converts them into structured study notes, 16:9 PowerPoint slides (.pptx), and 15-40 N&MC CBT MCQs.
6. 24/7 AI Nursing Tutor & Photo Solver: Instant clinical rationales and step-by-step explanations.
7. Clinical & OSCE Toolkit: 10-minute OSCE checklists, NANDA-I Nursing Care Plans, Ghana STG Pharmacology & IV/paediatric dosage calculators.
8. CBT Exam Simulator & 60-Min Mock Exams: Timed N&MC licensure exam practice.
9. Cohort Leaderboard & Friday Inter-School Blitz: Live 1v1/class quiz battles and inter-college rankings across Ghana.
10. Vibe Study Hub: Peer study lounge, clinical discussions, and campus collaboration.

TARGET CHANNEL: {channel}
STYLE & VIBE: {chosen_tone}{remix_note}

RULES:
- Start with a scroll-stopping hook in the first line.
- Make it lively, entertaining, emotionally convincing, and tailored to Ghanaian nursing/midwifery student life.
- Personalization: Include {{{{first_name}}}} naturally in the 1-on-1 message (e.g., "Hi {{{{first_name}}}} 👋" or "Yo {{{{first_name}}}} 👀").
- Include https://nursifygh.vercel.app clearly as the call-to-action link.
- Use clean spacing, punchy bullets, and expressive emojis (🔥 🩺 🎙️ 🗣️ 📸 🚨 🏆).
- NEVER invent fake discounts, fake giveaways, or nonexistent features.

Return ONLY valid JSON:
{{
  "subject": "Irresistible email subject line (45-70 chars)",
  "message": "Complete, ready-to-send personalized 1-on-1 message using {{{{first_name}}}} and https://nursifygh.vercel.app",
  "group_post": "Viral WhatsApp Group broadcast version (using *bold* asterisks, punchy formatting, and https://nursifygh.vercel.app, NO {{{{first_name}}}})"
}}"""
    else:
        system_prompt = """You are writing a short in-app notification for Ghanaian nursing students using NursifyGH, an NMC exam-prep platform.

TONE: Warm, direct, founder-speaking-to-student. Never corporate. Never robotic. Occasionally warm emoji (max 1-2).

RULES:
- Title: 5-10 words, punchy, specific
- Message: 1-3 short sentences, under 280 characters total
- Lead with the point - don't bury it
- If relevant, include a specific action the student should take
- Suggest an action URL ONLY if it makes sense (options: /courses, /dashboard, /cbt-simulator, /analytics, /revision, /careplans, /subscribe, /ambassador, /ai-tutor)
- Do not invent features that don't exist

Return ONLY valid JSON, no markdown:
{
  "title": "...",
  "message": "...",
  "suggested_action_url": "/courses or empty string",
  "suggested_action_label": "short CTA or empty string",
  "suggested_type": "INFO"
}

suggested_type must be one of: INFO, SUCCESS, WARNING, FEATURE, EXAM"""

    try:
        r = requests.post(
            "https://api.groq.com/openai/v1/chat/completions",
            json={
                "model": "llama-3.3-70b-versatile",
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": f"Topic for the broadcast: {topic}"},
                ],
                "temperature": 0.7,
                "max_tokens": 500,
                "response_format": {"type": "json_object"},
            },
            headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
            timeout=30,
        )

        if r.status_code != 200:
            logger.error("Groq broadcast gen error: %s - %s", r.status_code, r.text[:300])
            return Response({"error": f"AI error ({r.status_code})."}, status=500)

        content = (r.json()["choices"][0]["message"]["content"] or "").strip()
        if content.startswith("```json"):
            content = content[7:]
        if content.startswith("```"):
            content = content[3:]
        if content.endswith("```"):
            content = content[:-3]
        content = content.strip()

        start = content.find("{")
        end = content.rfind("}")
        if start != -1 and end != -1:
            content = content[start:end + 1]

        parsed = json.loads(content)
        return Response(parsed)

    except json.JSONDecodeError:
        return Response({"error": "AI returned invalid formatting. Try again."}, status=500)
    except Exception as e:
        logger.exception("Broadcast generation failed")
        return Response({"error": f"AI error: {str(e)}"}, status=500)



@api_view(["POST"])
@permission_classes([permissions.IsAuthenticated])
def admin_ai_copilot(request):
    """Omniscient Admin AI Copilot with exact live database visibility and clean plain-text output."""
    if not (request.user.is_staff or request.user.is_superuser):
        return Response({"error": "Admin access required."}, status=403)

    try:
        from collections import defaultdict
        from datetime import timedelta
        from decimal import Decimal
        import re
        import requests as http_requests
        from django.conf import settings as dj_settings
        from django.db.models import Count
        from django.utils import timezone as dj_timezone

        def clean_plain_text(raw_text: str) -> str:
            text = (raw_text or "").replace("<br>", "\n").replace("<br/>", "\n").replace("<br />", "\n")
            text = text.replace("```", "")
            cleaned_lines = []
            for line in text.splitlines():
                stripped = line.strip()
                # Remove markdown horizontal rules and table separator lines like |---|---|
                if re.fullmatch(r"[-*_]{3,}", stripped):
                    continue
                if stripped.startswith("|") and re.fullmatch(r"[|\s:-]+", stripped):
                    continue
                # Strip heading hashes (#, ##, ###)
                line = re.sub(r"^\s*#{1,6}\s*", "", line)
                # Strip bold/italic asterisks (**text** or *text*)
                line = re.sub(r"\*\*(.+?)\*\*", r"\1", line)
                line = re.sub(r"(?<!\w)\*([^\n*]+?)\*(?!\w)", r"\1", line)
                # Clean markdown table pipes into readable bullet rows
                if stripped.startswith("|") and stripped.endswith("|"):
                    cells = [c.strip() for c in stripped.strip("|").split("|") if c.strip()]
                    if cells:
                        line = "• " + " | ".join(cells)
                cleaned_lines.append(line)
            out = "\n".join(cleaned_lines)
            out = re.sub(r"\n{3,}", "\n\n", out).strip()
            return out

        question = (request.data.get("question") or request.data.get("prompt") or "").strip()
        if not question:
            return Response({"error": "Please enter a question for the Admin AI."}, status=400)

        api_key = getattr(dj_settings, "GROQ_API_KEY", None)
        if not api_key:
            return Response({"error": "GROQ_API_KEY is not configured on the server."}, status=500)

        from academics.models import (
            Course,
            Question,
            QuizAttempt,
            TheoryPracticalAttemptLog,
            StudentQuestionFlag,
            NmcBlitzAttempt,
        )
        from payments.models import PaymentTransaction

        now = dj_timezone.now()
        yesterday = now - timedelta(days=1)
        trial_cutoff = now - timedelta(days=3)

        all_users = list(
            User.objects.filter(is_staff=False)
            .order_by("-date_joined")
            .values(
                "id",
                "full_name",
                "email",
                "phone_number",
                "program",
                "level",
                "institution",
                "has_paid",
                "is_subscribed",
                "subscription_expires_at",
                "is_ambassador",
                "referral_code",
                "referred_by",
                "momo_network",
                "momo_number",
                "momo_name",
                "app_installed",
                "app_install_platform",
                "last_seen_at",
                "date_joined",
            )
        )

        def classify_student(u):
            if u["has_paid"]:
                return "PAID"
            sub_exp = u["subscription_expires_at"]
            if sub_exp and sub_exp > now:
                return "ACTIVE_TRIAL"
            if u["is_subscribed"] and (not sub_exp or sub_exp > now):
                return "ACTIVE_TRIAL"
            if not sub_exp and u["date_joined"] and u["date_joined"] >= trial_cutoff:
                return "ACTIVE_TRIAL"
            return "EXPIRED"

        paid_users = [u for u in all_users if classify_student(u) == "PAID"]
        active_trial_users = [u for u in all_users if classify_student(u) == "ACTIVE_TRIAL"]
        expired_users = [u for u in all_users if classify_student(u) == "EXPIRED"]
        installed_users = [u for u in all_users if u["app_installed"]]

        qa_field_names = {f.name for f in QuizAttempt._meta.get_fields()}
        qa_user_col = "user_id" if "user" in qa_field_names else ("student_id" if "student" in qa_field_names else None)
        quiz_counts_by_user = {}
        if qa_user_col:
            quiz_counts_by_user = dict(
                QuizAttempt.objects.values(qa_user_col)
                .annotate(cnt=Count("id"))
                .values_list(qa_user_col, "cnt")
            )

        inst_counts = defaultdict(lambda: {"total": 0, "paid": 0, "active_trial": 0, "expired": 0, "installed": 0})
        prog_counts = defaultdict(int)
        for u in all_users:
            st = classify_student(u)
            inst = (u["institution"] or "Unspecified Institution").strip()
            inst_counts[inst]["total"] += 1
            if st == "PAID":
                inst_counts[inst]["paid"] += 1
            elif st == "ACTIVE_TRIAL":
                inst_counts[inst]["active_trial"] += 1
            else:
                inst_counts[inst]["expired"] += 1
            if u["app_installed"]:
                inst_counts[inst]["installed"] += 1
            prog_counts[u["program"] or "UNKNOWN"] += 1

        all_payments = list(
            PaymentTransaction.objects.select_related("student").order_by("-initiated_at")
        )
        payment_rows = []
        total_revenue_ghs = Decimal("0.00")
        pending_payments_count = 0
        for idx_p, p in enumerate(all_payments):
            amt = p.amount_ghs or Decimal("0.00")
            if p.status == "SUCCESS":
                total_revenue_ghs += amt
            elif p.status not in ("FAILED", "ABANDONED"):
                pending_payments_count += 1
            if idx_p < 100:
                ref_val = p.provider_reference or p.reference
                init_str = p.initiated_at.strftime("%Y-%m-%d %H:%M") if p.initiated_at else ""
                comp_str = p.completed_at.strftime("%Y-%m-%d %H:%M") if p.completed_at else "not-completed"
                payment_rows.append(
                    f"{p.student.full_name} | {p.student.phone_number or p.student.email} | GHS {amt} | {p.provider} | {p.status} | ref={ref_val} | initiated={init_str} | completed={comp_str}"
                )

        all_commissions = list(
            AmbassadorCommission.objects.select_related("ambassador", "referred_student").order_by("-created_at")
        )
        unpaid_comm_ghs = Decimal("0.00")
        paid_comm_ghs = Decimal("0.00")
        amb_owes = defaultdict(Decimal)
        amb_paid = defaultdict(Decimal)
        amb_meta = {}
        for c in all_commissions:
            amt = c.amount_ghs or Decimal("0.00")
            amb_email = c.ambassador.email
            momo_str = f"{c.ambassador.momo_network} {c.ambassador.momo_number} ({c.ambassador.momo_name})".strip()
            amb_meta[amb_email] = (
                c.ambassador.full_name,
                c.ambassador.referral_code or "",
                c.ambassador.phone_number or "",
                momo_str,
            )
            if c.is_paid_out:
                paid_comm_ghs += amt
                amb_paid[amb_email] += amt
            else:
                unpaid_comm_ghs += amt
                amb_owes[amb_email] += amt

        owed_amb_lines = [
            f"{amb_meta[em][0]} | code={amb_meta[em][1]} | phone={amb_meta[em][2]} | momo={amb_meta[em][3] or 'NOT SET'} | owes GHS {owed:.2f} (paid GHS {amb_paid[em]:.2f})"
            for em, owed in amb_owes.items()
            if owed > 0
        ]

        recent_feedback = list(
            Feedback.objects.select_related("user").order_by("-created_at")[:30]
        )
        feedback_lines = [
            f"[{f.status} | {f.feedback_type}] {f.user.full_name} ({f.user.institution or 'No school'}): {f.subject} - {f.message[:180]}"
            for f in recent_feedback
        ]

        total_courses = Course.objects.count()
        total_questions = Question.objects.count()
        total_quiz_attempts = QuizAttempt.objects.count()
        total_osce_attempts = TheoryPracticalAttemptLog.objects.count()
        total_blitz_attempts = NmcBlitzAttempt.objects.count()
        open_flags_count = StudentQuestionFlag.objects.filter(status="OPEN").count()

        from academics.ai_track_context import resolve_program_profile
        council_counts = defaultdict(int)
        for u in all_users:
            ck = resolve_program_profile(program=u.get("program") or "")["council_code"]
            council_counts[ck] += 1

        catalog_metrics = "unavailable"
        try:
            from academics.models import (
                Institution as InstModel,
                InstitutionCourseMap,
                MissingCourseRequest,
                CourseEnrollmentRequest,
                StudentCourseEnrollment,
            )
            inst_count = InstModel.objects.count()
            map_count = InstitutionCourseMap.objects.count()
            enroll_count = StudentCourseEnrollment.objects.count()
            mcr_fields = {f.name for f in MissingCourseRequest._meta.get_fields()}
            cer_fields = {f.name for f in CourseEnrollmentRequest._meta.get_fields()}
            mcr_total = MissingCourseRequest.objects.count()
            mcr_pending = (
                MissingCourseRequest.objects.filter(status__iexact="PENDING").count()
                if "status" in mcr_fields
                else mcr_total
            )
            cer_total = CourseEnrollmentRequest.objects.count()
            cer_pending = (
                CourseEnrollmentRequest.objects.filter(status__iexact="PENDING").count()
                if "status" in cer_fields
                else cer_total
            )
            catalog_metrics = (
                f"{inst_count} mapped institutions | {map_count} shared course mappings | "
                f"{enroll_count} extra enrollments | {mcr_pending}/{mcr_total} pending missing-course requests | "
                f"{cer_pending}/{cer_total} pending cross-program enrollment requests"
            )
        except Exception as cat_exc:
            logger.debug("Admin copilot catalog metrics skipped: %s", cat_exc)

        user_directory_lines = []
        for u in all_users:
            st = classify_student(u)
            inst_lbl = u["institution"] or "Unspecified Institution"
            last_seen_lbl = u["last_seen_at"].strftime("%Y-%m-%d %H:%M") if u["last_seen_at"] else "never"
            joined_lbl = u["date_joined"].strftime("%Y-%m-%d %H:%M") if u["date_joined"] else ""
            exp_lbl = f"accessExpires={u['subscription_expires_at'].strftime('%Y-%m-%d')}" if u["subscription_expires_at"] else "noExpiryDate"
            ref_lbl = f"refCode={u['referral_code']}" if u["referral_code"] else ""
            by_lbl = f"referredBy={u['referred_by']}" if u["referred_by"] else ""
            app_lbl = f"PWA={u['app_install_platform'] or 'Yes'}" if u["app_installed"] else "BrowserOnly"
            q_cnt = quiz_counts_by_user.get(u["id"], 0)
            user_directory_lines.append(
                f"- {u['full_name']} | {u['phone_number'] or 'no-phone'} | {u['email']} | {u['program']} L{u['level']} | {inst_lbl} | status={st} | quizzes={q_cnt} | {app_lbl} | joined={joined_lbl} | {exp_lbl} | lastSeen={last_seen_lbl} {ref_lbl} {by_lbl}".strip()
            )

        snapshot = f"""OFFICIAL NURSIFYGH PLATFORM FACTS & LIVE DATABASE ({now.strftime('%Y-%m-%d %H:%M GMT')} | Yesterday: {yesterday.strftime('%Y-%m-%d')}):
- Official App URL: [https://nursifygh.vercel.app](https://nursifygh.vercel.app)
- Free Version + Semester Pass Offer: Free Version active (daily N&MC MCQs, readiness score, Leaderboard access & Vibe Hub) + GHS 80 for 120 days unlimited Pro access (also GHS 12 7-Day Sprint & GHS 30 30-Day Pass) (Voice AI Oral Viva, Ward Language Bridge Twi/Ga/Ewe/Hausa, Unfolding Ward Cases, Snap-to-Study-Pack, 19,789+ MCQs, 60-min CBT mocks, OSCE & Care Plan Simulator, AI Tutor Photo Solver, 10-min OSCE checklists, NANDA-I care plans, Friday Blitz)
- Subscribe / MoMo Payment Line: 0556025785 | Founder Support WhatsApp: 0556025786 | Ambassador Commission: GHS 2.50 (7-Day Sprint GHS 12), GHS 6.00 (30-Day Monthly GHS 30), GHS 16.00 (120-Day Semester GHS 80)
- Available Outreach & WhatsApp Group Message Library (44 templates built into Admin Hub):
  1) WhatsApp Group Daily Drops (22 posts): Monday Clinical Priority Case, Tuesday Pharmacology & Drug Calc Drill, Wednesday 10-Min OSCE Ward Station, Thursday NANDA-I Care Plan Hack, Friday Night Blitz Leaderboard Alert, Saturday 60-Question CBT Marathon, Sunday Blessing & Study Reset, Midwifery PPH/Eclampsia Drill, Pediatric IMCI Drill, Psychiatric & Community Health Pearl, AI Tutor Photo Solver Wow Post, Fresh Past Questions Update, Install App on Home Screen Tip, Exam Countdown Alert, Group Welcome Pin, Open Chat Window (60-Min Discussion), Close Chat Window Wrap-Up, GHS 80 Semester Pass Value Breakdown, Campus Ambassador Tiered Invite (GHS 2.50–GHS 16), National College Leaderboard Shoutout.
  2) Direct Student & Course Rep Outreach (22 templates): Warm Welcome, Free Trial Check-In, Expired Trial Win-Back (GHS 12 / GHS 30), Course Rep / SRC VIP Invite, Honest Feedback & Feature Request, AI Photo Solver Hook, OSCE & NANDA Care Plan Prep, First 10-Question Quiz Nudge, Class/Hostel Friday Blitz Challenge, Install App on Home Screen, Share With Course Mates, Group Admin Permission Intro, TikTok/Status Caption, Ambassador Passive Income Invite, Ambassador Weekly Boost, Ambassador MoMo Payout Setup, Weekly Exam Tip, Payment Confirmed Receipt, Technical Upgrade Notice, Renewal Reminder.

LIVE METRICS:
- Students: {len(all_users)} total | {len(paid_users)} PAID (has_paid=True) | {len(active_trial_users)} ACTIVE_TRIAL (free 3-day trial active) | {len(expired_users)} EXPIRED | {len(installed_users)} App Installs ({round((len(installed_users)/len(all_users))*100, 1) if all_users else 0}%)
- Programmes: {dict(prog_counts)}
- Regulatory Councils (Act 857): {dict(council_counts)}
- Catalog & Course Mapping: {catalog_metrics}
- Institutions breakdown: { {k: dict(v) for k, v in sorted(inst_counts.items(), key=lambda x: -x[1]['total'])} }
- Revenue & Payments: GHS {total_revenue_ghs:.2f} confirmed revenue ({len([p for p in all_payments if p.status == 'SUCCESS'])} successful payments) | {pending_payments_count} pending/review payments
- Ambassador Commissions: GHS {unpaid_comm_ghs:.2f} unpaid owed | GHS {paid_comm_ghs:.2f} already paid out
- Ambassadors Owed Payouts: {owed_amb_lines or ['None (all settled)']}
- Academics & Content: {total_courses} courses | {total_questions} questions (N&MC + Allied Health + PA) | {total_quiz_attempts} quiz attempts | {total_osce_attempts} OSCE/CarePlan runs | {total_blitz_attempts} Friday Blitz runs | {open_flags_count} open question flags

ALL PAYMENT TRANSACTIONS ({len(all_payments)} total):
{chr(10).join(payment_rows) or 'None'}

RECENT STUDENT FEEDBACK ({len(recent_feedback)} shown):
{chr(10).join(feedback_lines) or 'None'}

ALL REGISTERED STUDENTS DIRECTORY ({len(all_users)} students):
{chr(10).join(user_directory_lines) or 'None'}
"""

        system_prompt = """You are the Super-Admin AI Copilot for NursifyGH, built by founder Divine Abraham for Ghanaian Nursing, Midwifery, Allied Health, and Physician Assistant students across 13 programmes and Levels 100 to 600.
You have live visibility into students, regulatory council splits, payments, commissions, feedback, academic metrics, shared course mapping, and outreach templates.

PLATFORM & REGULATORY SCOPE (ACT 857):
- N&MC Ghana (6 programmes): General Nursing (RGN), Midwifery (RM), Psychiatric Nursing (RPN), Community Health Nursing (CHN), Nurse Assistant Clinical (NAC), Nurse Assistant Preventive (NAP).
- AHPC Ghana — Part One (6 programmes): Health Information Management (HIM), Disease Control & Epidemiology (DCE), Health Promotion (HP), Community Health Nutrition (NUT), Medical Laboratory Sciences (MLS), Community Mental Health (CMH). Licensure exam: 100 single-best-answer 4-option MCQs (CBE), 60% published pass mark (subject to Board discretion), mandatory internship, logbook practical/OSCE slated for 2027.
- MDC Ghana — Part Two (1 programme): Physician Assistantship (PA), separate licentiate exam and 1-year internship.
- Key Platform Features: Allied Health Lab (/allied-lab) with 6 custom Allied Health dashboard banners, InstitutionCourseMap shared courses, instant same-program Add/Hide, spelling/alias course search, Request Missing Course workflow, cross-program approval queue, SchoolCoursePreset, AI Tutor & Voice Viva (/ai-tutor), Snap-to-Study-Pack (/study-pack), Assignment Studio (/assignments), N&MC Care Plans/OSCE (/careplans, /theory-practical), and CBT Mock Exams (/cbt-simulator).

STRICT OUTPUT & ACCURACY RULES:
1. PLAIN TEXT ONLY - NO MARKDOWN MARKS: Never use asterisks (** or *), hashtags (##), pipe tables (|---|---|), HTML tags (<br>), or horizontal lines (---). Use clean headings, numbered lines, or concise bullet points ('• ').
2. NO PLACEHOLDER BRACKETS: Never output {{firstName}}, {{refCode}}, *[Rep Name]*, or [YOUR-CLASS-CODE]. Always use real student names, numbers, and links.
3. STRICT ACCURACY ON STATUSES & PRICING:
   - Only students with status=PAID have completed a confirmed payment (plans: GHS 12 for 7-day Sprint, GHS 30 for 30-day Monthly, or GHS 80 for 120-day Semester Pass). Never assume every paid student paid GHS 30 unless their transaction row shows GHS 30.
   - Students with status=ACTIVE_TRIAL are on their free 3-day trial (not paid yet).
   - Students with status=EXPIRED ended their free trial without paying.
   - Distinguish new signups/free trials from confirmed paid transactions when answering "who subscribed yesterday" or "who joined yesterday".
4. REAL PLATFORM FACTS ONLY: Always use https://nursifygh.vercel.app (never nursifygh.com or pay.nursifygh.com), MoMo line 0556025785, WhatsApp support 0556025786, and Ambassador commission GHS 2.50 / GHS 6.00 / GHS 16.00 per paid referral depending on plan tier (minimum GHS 10.00 MoMo payout).
5. READY-TO-SEND MESSAGES: Whenever Divine asks for messages (for expired users, specific students, course reps, Allied Health cohorts, or WhatsApp groups), produce clean copy-paste-ready WhatsApp text matching the exact target council/programme."""

        candidate_models = [
            "openai/gpt-oss-120b",
            "openai/gpt-oss-20b",
            "llama-3.1-8b-instant",
        ]
        for model_name in candidate_models:
            r = http_requests.post(
                "https://api.groq.com/openai/v1/chat/completions",
                json={
                    "model": model_name,
                    "messages": [
                        {"role": "system", "content": system_prompt},
                        {"role": "user", "content": f"{snapshot}\n\nADMIN QUESTION:\n{question}"},
                    ],
                    "temperature": 0.25,
                    "max_tokens": 1300,
                },
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                timeout=35,
            )
            if r.status_code == 200:
                raw_reply = (r.json()["choices"][0]["message"]["content"] or "").strip()
                if raw_reply:
                    return Response({"reply": clean_plain_text(raw_reply)})
            logger.warning("Admin AI Copilot model fallback (%s -> HTTP %s)", model_name, r.status_code)
            if r.status_code not in (400, 404, 429, 503):
                break

        # Deterministic plain-text fallback
        fallback_lines = [
            f"Live NursifyGH Summary ({now.strftime('%Y-%m-%d %H:%M GMT')}):",
            f"• Students: {len(all_users)} total | {len(paid_users)} Paid (GHS 12/30/80) | {len(active_trial_users)} Active 3-Day Trial | {len(expired_users)} Expired Trial | {len(installed_users)} App Installs",
            f"• Revenue: GHS {total_revenue_ghs:.2f} confirmed | {pending_payments_count} pending payments",
            f"• Commissions: GHS {unpaid_comm_ghs:.2f} unpaid | GHS {paid_comm_ghs:.2f} paid out",
        ]
        return Response({"reply": "\n".join(fallback_lines)})
    except Exception as exc:
        logger.exception("Admin AI Copilot unhandled error")
        return Response({"error": f"{type(exc).__name__}: {str(exc)}"}, status=500)
