"""
Accounts application models.
"""

from __future__ import annotations

import uuid
from datetime import timedelta

from django.contrib.auth.models import AbstractBaseUser, PermissionsMixin
from django.core.validators import RegexValidator
from django.db import models
from django.utils import timezone
from django.utils.translation import gettext_lazy as _

from .managers import UserManager

# FIX: Commission amount in one place. If the Semester Pass price changes,
# adjust this constant (or pull from settings.SEMESTER_PASS_COMMISSION_AMOUNT).
COMMISSION_AMOUNT_GHS = "5.00"


class StudentLevel(models.IntegerChoices):
    LEVEL_100 = 100, _("Level 100")
    LEVEL_200 = 200, _("Level 200")
    LEVEL_300 = 300, _("Level 300")
    LEVEL_400 = 400, _("Level 400")
    LEVEL_500 = 500, _("Level 500")
    LEVEL_600 = 600, _("Level 600")


class CredentialTier(models.TextChoices):
    CERT = "CERT", _("Certificate (2-year)")
    DIPLOMA = "DIPLOMA", _("Diploma / Technical Officer (3-year)")
    DEGREE = "DEGREE", _("Bachelor's / B.Sc. / BPH (4-year)")
    DOCTORATE = "DOCTORATE", _("Professional Doctorate / MLS.D (6-year)")


class RegulatoryCouncil(models.TextChoices):
    NMC = "NMC", _("Nursing & Midwifery Council (N&MC)")
    AHPC = "AHPC", _("Allied Health Professions Council (AHPC)")
    MDC = "MDC", _("Medical & Dental Council (MDC)")


class PlanTier(models.TextChoices):
    FREE = "FREE", _("Free / Standard")
    SPRINT_7 = "SPRINT_7", _("7-Day Exam & Assignment Sprint")
    MONTHLY_30 = "MONTHLY_30", _("30-Day Monthly Pass")
    SEMESTER_120 = "SEMESTER_120", _("120-Day Full Semester Pass")
    SQUAD_REWARD = "SQUAD_REWARD", _("Squad Referral Reward Pass")


ALLIED_HEALTH_PROGRAMS = frozenset({"HIM", "DCE", "HP", "NUT", "MLS", "CMH", "PA"})


class NursingProgram(models.TextChoices):
    # Nursing & Midwifery (N&MC)
    GENERAL = "GENERAL", _("General Nursing (RGN)")
    MIDWIFERY = "MIDWIFERY", _("Midwifery (RM)")
    PSYCHIATRIC = "PSYCHIATRIC", _("Psychiatric Nursing (RPN)")
    COMMUNITY = "COMMUNITY", _("Community Health Nursing (CHN)")
    NAC = "NAC", _("Nurse Assistant Clinical (NAC)")
    NAP = "NAP", _("Nurse Assistant Preventive (NAP)")
    # Allied Health & Medical Sciences (AHPC / MDC)
    HIM = "HIM", _("Health Information Management (HIM)")
    DCE = "DCE", _("Disease Control & Epidemiology (DCE)")
    HP = "HP", _("Health Promotion (HP)")
    NUT = "NUT", _("Community Health Nutrition (NUT)")
    MLS = "MLS", _("Medical Laboratory Sciences (MLS)")
    CMH = "CMH", _("Community Mental Health (CMH)")
    PA = "PA", _("Physician Assistantship (PA)")


GHANA_PHONE_REGEX = RegexValidator(
    regex=r"^(?:\+233|233|0)\d{9}$",
    message=_("Enter a valid Ghanaian phone number (e.g. 0244123456)."),
)


class User(AbstractBaseUser, PermissionsMixin):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(
        _("email address"), unique=True, db_index=True,
        error_messages={"unique": _("A user with this email already exists.")},
    )
    full_name = models.CharField(_("full name"), max_length=150)
    phone_number = models.CharField(
        _("phone number"), max_length=15,
        validators=[GHANA_PHONE_REGEX], blank=True, db_index=True,
    )
    level = models.PositiveSmallIntegerField(
        _("academic level"), choices=StudentLevel.choices,
        default=StudentLevel.LEVEL_100, db_index=True,
    )
    program = models.CharField(
        _("nursing program"), max_length=20,
        choices=NursingProgram.choices, default=NursingProgram.GENERAL, db_index=True,
    )
    institution = models.CharField(_("institution"), max_length=200, blank=True)

    exam_date = models.DateField(
        _("target exam date"),
        null=True,
        blank=True,
        help_text=_("Student's target NMC licensing exam date."),
    )

    has_seen_tour = models.BooleanField(_("has seen onboarding tour"), default=False)

    is_subscribed = models.BooleanField(_("is subscribed"), default=False, db_index=True)
    has_paid = models.BooleanField(
        _("has paid"),
        default=False,
        db_index=True,
        help_text=_("True if the student has paid for a Semester Pass (admin approved)."),
    )
    subscription_expires_at = models.DateTimeField(_("subscription expires at"), null=True, blank=True)
    last_payment_reference = models.CharField(_("last payment reference"), max_length=100, blank=True)
    active_plan_tier = models.CharField(
        _("active plan tier"),
        max_length=24,
        choices=PlanTier.choices,
        default=PlanTier.FREE,
        db_index=True,
    )
    streak_shields = models.PositiveSmallIntegerField(
        _("streak shields"),
        default=0,
        help_text=_("Automatic streak protectors granted by Monthly/Semester passes."),
    )
    lifetime_study_packs_used = models.PositiveSmallIntegerField(
        _("lifetime study packs used"),
        default=0,
    )
    squad_referral_code = models.CharField(
        _("squad referral code"),
        max_length=16,
        blank=True,
        null=True,
        unique=True,
        db_index=True,
    )
    squad_referred_by = models.ForeignKey(
        "self",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="squad_recruits",
    )
    squad_qualified = models.BooleanField(
        _("squad referral qualified"),
        default=False,
        db_index=True,
    )

    # ── Referral & Ambassador System ──────────────────────────────
    is_ambassador = models.BooleanField(_("is ambassador"), default=False, db_index=True)
    referral_code = models.CharField(
        _("referral code"), max_length=20, blank=True, null=True, unique=True, db_index=True
    )
    referred_by = models.CharField(
        _("referred by code"), max_length=20, blank=True, null=True, db_index=True,
        help_text=_("The referral code used by this student during signup."),
    )
    momo_network = models.CharField(
        _("MoMo network"),
        max_length=30,
        blank=True,
        default="",
        help_text=_("Mobile Money network provider (e.g. MTN MoMo, Telecel Cash, AT Money)."),
    )
    momo_number = models.CharField(
        _("MoMo phone number"),
        max_length=25,
        blank=True,
        default="",
        help_text=_("Mobile Money wallet number for ambassador commission payouts."),
    )
    momo_name = models.CharField(
        _("MoMo registered name"),
        max_length=150,
        blank=True,
        default="",
        help_text=_("Exact account name registered on the Mobile Money wallet."),
    )

    # ── PWA App Install & Engagement Telemetry ─────────────────────
    app_installed = models.BooleanField(
        _("app installed on device"),
        default=False,
        db_index=True,
        help_text=_("True once the student installs/opens NursifyGH as a home-screen PWA."),
    )
    app_installed_at = models.DateTimeField(_("app installed at"), null=True, blank=True)
    app_install_platform = models.CharField(
        _("app install platform"),
        max_length=40,
        blank=True,
        default="",
        help_text=_("Device platform where the PWA was installed (e.g. Android, iPhone / iPad, Desktop)."),
    )
    last_seen_at = models.DateTimeField(_("last seen at"), null=True, blank=True, db_index=True)

    is_active = models.BooleanField(_("active"), default=True)
    is_staff = models.BooleanField(_("staff status"), default=False)
    date_joined = models.DateTimeField(_("date joined"), default=timezone.now)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS = ["full_name"]

    class Meta:
        verbose_name = _("user")
        verbose_name_plural = _("users")
        ordering = ("-date_joined",)
        indexes = [
            models.Index(fields=["level", "is_active"], name="idx_user_level_active"),
            models.Index(fields=["is_subscribed", "subscription_expires_at"], name="idx_user_sub_expiry"),
            models.Index(fields=["program", "level"], name="idx_user_program_level"),
            models.Index(fields=["has_paid"], name="idx_user_has_paid"),
        ]

    def __str__(self) -> str:
        return f"{self.full_name} <{self.email}> (L{self.level})"

    def ensure_squad_referral_code(self) -> str:
        if self.squad_referral_code:
            return self.squad_referral_code
        import secrets
        for _ in range(10):
            candidate = f"NSQ-{secrets.token_hex(3).upper()}"
            if not User.objects.filter(squad_referral_code=candidate).exists():
                self.squad_referral_code = candidate
                self.save(update_fields=["squad_referral_code"])
                return candidate
        return ""

    def activate_subscription(self, *, days: int = 120, reference: str = "", plan_tier: str = "") -> None:
        """Extend or start the subscription. Used for admin approval of payments.

        FIX: When a referred student makes their FIRST successful payment
        (trial → paid transition), an AmbassadorCommission is created for
        the referring ambassador IF the referral code is valid. This is
        idempotent — a second payment does NOT create a second commission.

        This single method covers every activation path in the codebase:
          • accounts/admin.py  (manual admin approval)
          • payments/admin.py  (payment txn approval)
          • payments/services.py  (Paystack webhook + Hubtel webhook)
          • payments/views.py  (verify/manual views)
        """
        from decimal import Decimal  # local import — avoids any circular-import risk

        # FIX: capture the PREVIOUS state BEFORE we flip it, so we know
        # whether this is a first-time payment or an extension.
        was_already_paid = self.has_paid

        now = timezone.now()
        base = (
            self.subscription_expires_at
            if self.subscription_expires_at and self.subscription_expires_at > now
            else now
        )
        resolved_tier = plan_tier or (
            PlanTier.SPRINT_7 if days <= 7 else (PlanTier.MONTHLY_30 if days <= 35 else PlanTier.SEMESTER_120)
        )
        shield_bonus = 4 if resolved_tier == PlanTier.SEMESTER_120 else (2 if resolved_tier == PlanTier.MONTHLY_30 else 0)
        self.subscription_expires_at = base + timedelta(days=days)
        self.is_subscribed = True
        self.has_paid = True
        self.active_plan_tier = resolved_tier
        self.streak_shields = min(10, (self.streak_shields or 0) + shield_bonus)
        if reference:
            self.last_payment_reference = reference
        self.save(update_fields=[
            "is_subscribed", "has_paid", "subscription_expires_at",
            "last_payment_reference", "active_plan_tier", "streak_shields",
        ])
        if resolved_tier == PlanTier.SEMESTER_120:
            try:
                GiftPassCode.mint_for_user(self, days=7)
            except Exception:
                import logging
                logging.getLogger(__name__).exception("GiftPassCode mint failed for %s", self.email)
        try:
            from .email_service import send_subscription_activated
            if self.email:
                send_subscription_activated(
                    to=self.email,
                    full_name=self.full_name or "",
                    expires_at=self.subscription_expires_at,
                )
        except Exception:
            import logging
            logging.getLogger(__name__).exception("Activation email failed for %s", self.email)
        if False:
            self.save(update_fields=[
        ])

        # ── FIX: create the ambassador commission on the first paid activation ──
        if was_already_paid:
            return  # already paid before → no new commission

        if not self.referred_by:
            return  # not a referred user → nothing to do

        try:
            ambassador = User.objects.get(
                referral_code=self.referred_by,
                is_ambassador=True,
            )
        except User.DoesNotExist:
            # Invalid / typo'd / expired code → silently skip.
            # We do NOT want a bad referral code to break the payment activation.
            return

        # FIX: use get_or_create for idempotency — if the commission row already
        # exists (e.g. manually backfilled), don't create a duplicate.
        AmbassadorCommission.objects.get_or_create(
            ambassador=ambassador,
            referred_student=self,
            defaults={"amount_ghs": Decimal(COMMISSION_AMOUNT_GHS)},
        )

    def start_trial(self, *, days: int = 3) -> None:
        """Grant a free trial. Used only at registration."""
        self.subscription_expires_at = timezone.now() + timedelta(days=days)
        self.is_subscribed = True
        self.has_paid = False
        self.save(update_fields=["is_subscribed", "has_paid", "subscription_expires_at"])

    def deactivate_expired_subscription(self) -> bool:
        if (
            self.is_subscribed
            and self.subscription_expires_at
            and self.subscription_expires_at <= timezone.now()
        ):
            self.is_subscribed = False
            self.active_plan_tier = PlanTier.FREE
            self.save(update_fields=["is_subscribed", "active_plan_tier"])
            return True
        return False

    @property
    def has_active_subscription(self) -> bool:
        if not self.is_subscribed:
            return False
        if self.subscription_expires_at is None:
            return True
        return self.subscription_expires_at > timezone.now()

    @property
    def is_on_trial(self) -> bool:
        """True if the user is active but has not paid yet."""
        return self.has_active_subscription and not self.has_paid

    institution_ref = models.ForeignKey(
        "academics.Institution",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="students",
        db_index=True,
    )
    credential_tier = models.CharField(
        max_length=16,
        choices=CredentialTier.choices,
        default=CredentialTier.DEGREE,
        db_index=True,
    )

    @property
    def regulatory_council(self) -> str:
        if self.program == "PA":
            return RegulatoryCouncil.MDC
        if self.program in ALLIED_HEALTH_PROGRAMS:
            return RegulatoryCouncil.AHPC
        return RegulatoryCouncil.NMC

    @property
    def licensure_label(self) -> str:
        if self.program == "PA":
            return "MDC Licentiate"
        if self.program in ALLIED_HEALTH_PROGRAMS:
            return {
                CredentialTier.CERT: "AHPC Assistant",
                CredentialTier.DIPLOMA: "AHPC Technical Officer",
            }.get(self.credential_tier, "AHPC Officer")
        return "N&MC Licensing"

    @property
    def is_allied_health(self) -> bool:
        """True for B.Sc. Allied Health & Medical Sciences programmes."""
        return self.program in ALLIED_HEALTH_PROGRAMS

    @property
    def track(self) -> str:
        return "ALLIED_HEALTH" if self.program in ALLIED_HEALTH_PROGRAMS else "NURSING"


class ClinicalSkill(models.Model):
    """Tracks a student's completed clinical procedures."""
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name="clinical_skills")
    procedure_name = models.CharField(max_length=100)
    category = models.CharField(max_length=50, default="Core Procedures")
    completed_count = models.PositiveIntegerField(default=0)
    required_count = models.PositiveIntegerField(default=5)
    last_updated = models.DateTimeField(auto_now=True)

    class Meta:
        unique_together = ("student", "procedure_name")
        ordering = ("category", "procedure_name")

    def __str__(self):
        return f"{self.student.full_name} - {self.procedure_name} ({self.completed_count}/{self.required_count})"


class ClinicalLog(models.Model):
    """A detailed log entry for a completed clinical procedure."""
    student = models.ForeignKey(User, on_delete=models.CASCADE, related_name="clinical_logs")
    skill = models.ForeignKey(ClinicalSkill, on_delete=models.CASCADE, related_name="logs")
    date_performed = models.DateField(default=timezone.localdate)
    hospital = models.CharField(max_length=100, blank=True)
    ward = models.CharField(max_length=100, blank=True)
    supervisor_name = models.CharField(max_length=100, blank=True)
    notes = models.TextField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-date_performed", "-created_at")

    def __str__(self):
        return f"{self.student.full_name} - {self.skill.procedure_name} on {self.date_performed}"


class AmbassadorCommission(models.Model):
    """Tracks money earned by ambassadors from referred students."""
    ambassador = models.ForeignKey(User, on_delete=models.CASCADE, related_name="commissions")
    referred_student = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True,
        related_name="generated_commissions",
    )
    amount_ghs = models.DecimalField(max_digits=10, decimal_places=2)
    is_paid_out = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ("-created_at",)
        # FIX: prevent duplicate commissions for the same (ambassador, student) pair.
        # This is a belt-and-braces guard on top of get_or_create().
        constraints = [
            models.UniqueConstraint(
                fields=["ambassador", "referred_student"],
                condition=models.Q(referred_student__isnull=False),
                name="uniq_ambassador_referred_student",
            ),
        ]

    def __str__(self):
        student_email = self.referred_student.email if self.referred_student else "(deleted)"
        return f"{self.ambassador.email} earned GHS {self.amount_ghs} from {student_email}"

    @property
    def payout_due_date(self):
        """Commission is paid out 3 days after it is earned."""
        return self.created_at + timedelta(days=3)
    # ─── Notifications & Feedback ────────────────────────────────────


class UserNotification(models.Model):
    """A personal notification sent to a single user."""
    TYPE_CHOICES = [
        ('INFO', 'Info'),
        ('SUCCESS', 'Success'),
        ('WARNING', 'Warning'),
        ('FEATURE', 'New Feature'),
        ('EXAM', 'Exam Reminder'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='notifications')
    title = models.CharField(max_length=200)
    message = models.TextField()
    notification_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='INFO')
    action_url = models.CharField(max_length=300, blank=True, help_text="e.g. /quizzes/abc123")
    action_label = models.CharField(max_length=60, blank=True, help_text="e.g. Start now")

    is_read = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ('-created_at',)
        indexes = [
            models.Index(fields=['user', 'is_read', '-created_at'], name='idx_notif_user_read'),
        ]

    def __str__(self):
        return f"{self.user.email} - {self.title}"


class BroadcastNotification(models.Model):
    """Admin broadcast shown to matching users."""
    TYPE_CHOICES = UserNotification.TYPE_CHOICES

    title = models.CharField(max_length=200)
    message = models.TextField()
    notification_type = models.CharField(max_length=20, choices=TYPE_CHOICES, default='INFO')
    action_url = models.CharField(max_length=300, blank=True)
    action_label = models.CharField(max_length=60, blank=True)

    # Targeting — all blank = everyone
    target_program = models.CharField(
        max_length=20, blank=True, choices=NursingProgram.choices,
        help_text="Leave blank to send to all programs"
    )
    target_level = models.PositiveSmallIntegerField(
        null=True, blank=True, choices=StudentLevel.choices,
        help_text="Leave blank to send to all levels"
    )
    target_paid_only = models.BooleanField(
        default=False,
        help_text="If checked, only sends to users who have paid"
    )
    target_uninstalled_only = models.BooleanField(
        default=False,
        help_text="If checked, only shows to students who have NOT installed the app on their phone home screen yet"
    )

    is_active = models.BooleanField(default=True, db_index=True)
    expires_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ('-created_at',)

    def __str__(self):
        return f"[Broadcast] {self.title}"


class Feedback(models.Model):
    """User-submitted feedback, bug report, or suggestion."""
    TYPE_CHOICES = [
        ('SUGGESTION', 'Suggestion'),
        ('BUG', 'Bug Report'),
        ('QUESTION', 'Question'),
        ('COMPLAINT', 'Complaint'),
        ('PRAISE', 'Praise'),
    ]
    STATUS_CHOICES = [
        ('OPEN', 'Open'),
        ('IN_PROGRESS', 'In Progress'),
        ('RESOLVED', 'Resolved'),
    ]

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name='feedback')
    feedback_type = models.CharField(max_length=20, choices=TYPE_CHOICES)
    subject = models.CharField(max_length=200)
    message = models.TextField()
    page_url = models.CharField(max_length=300, blank=True, help_text="Auto-captured from browser")

    status = models.CharField(max_length=20, choices=STATUS_CHOICES, default='OPEN', db_index=True)
    admin_response = models.TextField(blank=True)
    responded_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ('-created_at',)
        indexes = [
            models.Index(fields=['user', 'status', '-created_at'], name='idx_feedback_user'),
        ]

    def __str__(self):
        return f"[{self.feedback_type}] {self.subject} — {self.user.email}"

class UserLoginLog(models.Model):
    """Records every time a user logs into NursifyGH."""

    user = models.ForeignKey(
        "accounts.User",
        on_delete=models.CASCADE,
        related_name="login_logs",
    )
    ip_address = models.CharField(max_length=64, blank=True, default="")
    user_agent = models.CharField(max_length=240, blank=True, default="")
    logged_in_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-logged_in_at"]
        verbose_name = "User Login Log"
        verbose_name_plural = "User Login Logs"


class UserActivityLog(models.Model):
    """Records notable actions performed by users across the platform."""

    user = models.ForeignKey(
        "accounts.User",
        on_delete=models.CASCADE,
        related_name="activity_logs",
    )
    action_type = models.CharField(max_length=48, default="ACTIVITY", db_index=True)
    feature_key = models.CharField(max_length=64, blank=True, default="", db_index=True)
    route_path = models.CharField(max_length=200, blank=True, default="")
    summary = models.CharField(max_length=255)
    program = models.CharField(max_length=24, blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "User Activity Log"
        verbose_name_plural = "User Activity Logs"


class VibePost(models.Model):
    """Campus confessions, ward gist, and motivational posts for the Nursify Vibe Hub."""

    CATEGORY_CHOICES = [
        ("WARD_GIST", "Ward Gist"),
        ("CONFESSION", "Confession"),
        ("MOTIVATION", "Motivation"),
        ("HOSTEL_LIFE", "Hostel & Campus"),
    ]

    user = models.ForeignKey(
        "accounts.User",
        on_delete=models.CASCADE,
        related_name="vibe_posts",
    )
    category = models.CharField(max_length=24, choices=CATEGORY_CHOICES, default="WARD_GIST", db_index=True)
    body = models.CharField(max_length=320)
    is_anonymous = models.BooleanField(default=True)
    program = models.CharField(max_length=24, blank=True, default="")
    level = models.PositiveSmallIntegerField(default=100)

    laugh_count = models.PositiveIntegerField(default=0)
    heart_count = models.PositiveIntegerField(default=0)
    pray_count = models.PositiveIntegerField(default=0)
    fire_count = models.PositiveIntegerField(default=0)
    report_count = models.PositiveIntegerField(default=0)
    is_hidden = models.BooleanField(default=False, db_index=True)

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Campus Vibe Post"
        verbose_name_plural = "Campus Vibe Posts"

    def __str__(self):
        return f"[{self.category}] {self.body[:50]}"


class DailyUsageQuota(models.Model):
    """Tracks daily feature usage for Free & Expired accounts (0 MB storage overhead)."""

    FREE_DAILY_MCQS = 15
    FREE_DAILY_AI_PROMPTS = 3
    FREE_DAILY_WEAK_RESCUE = 5
    FREE_DAILY_WARD_AUDIO = 2
    FREE_WEEKLY_PACK_PREVIEWS = 1
    FREE_LIFETIME_STUDY_PACKS = 2

    user = models.ForeignKey(User, on_delete=models.CASCADE, related_name="daily_quotas")
    usage_date = models.DateField(default=timezone.localdate, db_index=True)
    mcqs_used = models.PositiveSmallIntegerField(default=0)
    ai_prompts_used = models.PositiveSmallIntegerField(default=0)
    weak_rescue_used = models.PositiveSmallIntegerField(default=0)
    ward_audio_used = models.PositiveSmallIntegerField(default=0)
    study_pack_previews_used = models.PositiveSmallIntegerField(default=0)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["user", "usage_date"], name="uniq_user_daily_quota"),
        ]
        ordering = ["-usage_date"]

    @classmethod
    def for_today(cls, user: User) -> "DailyUsageQuota":
        obj, _ = cls.objects.get_or_create(user=user, usage_date=timezone.localdate())
        return obj


class GiftPassCode(models.Model):
    """Shareable 7-day 'Bless-a-Friend' Sprint Pass code minted for Full Semester Pass buyers."""

    code = models.CharField(max_length=20, unique=True, db_index=True)
    created_by = models.ForeignKey(User, on_delete=models.CASCADE, related_name="created_gift_codes")
    redeemed_by = models.ForeignKey(
        User, on_delete=models.SET_NULL, null=True, blank=True, related_name="redeemed_gift_codes"
    )
    duration_days = models.PositiveSmallIntegerField(default=7)
    is_redeemed = models.BooleanField(default=False, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    redeemed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["-created_at"]

    @classmethod
    def mint_for_user(cls, user: User, days: int = 7) -> "GiftPassCode":
        import secrets
        for _ in range(10):
            code = f"BLESS-{secrets.token_hex(3).upper()}"
            if not cls.objects.filter(code=code).exists():
                return cls.objects.create(code=code, created_by=user, duration_days=days)
        raise RuntimeError("Could not generate unique GiftPassCode")
