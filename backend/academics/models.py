"""
Academics application models.

Course -> Question -> Choice
                    -> QuizAttempt -> QuizAnswer
"""

from __future__ import annotations

import uuid

from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models
from django.utils import timezone
from django.utils.translation import gettext_lazy as _

from accounts.models import CredentialTier, RegulatoryCouncil, StudentLevel


class CourseCategory(models.TextChoices):
    FUNDAMENTALS = "FUNDAMENTALS", _("Fundamentals of Nursing")
    ANATOMY = "ANATOMY", _("Anatomy & Physiology")
    PHARMACOLOGY = "PHARMACOLOGY", _("Pharmacology")
    MEDICAL_SURGICAL = "MED_SURG", _("Medical-Surgical Nursing")
    MATERNAL_CHILD = "MATERNAL", _("Maternal & Child Health")
    COMMUNITY = "COMMUNITY", _("Community Health Nursing")
    MENTAL_HEALTH = "MENTAL", _("Mental Health Nursing")
    MIDWIFERY = "MIDWIFERY", _("Midwifery")
    RESEARCH = "RESEARCH", _("Nursing Research & Statistics")
    ETHICS = "ETHICS", _("Professional Ethics & Law")
    # Allied Health & Medical Sciences
    HEALTH_INFO = "HEALTH_INFO", _("Health Information Management")
    EPIDEMIOLOGY = "EPIDEMIOLOGY", _("Epidemiology & Disease Control")
    BIOSTATISTICS = "BIOSTATISTICS", _("Biostatistics & Health Data")
    HEALTH_PROMO = "HEALTH_PROMO", _("Health Promotion & Education")
    NUTRITION = "NUTRITION", _("Community Health Nutrition")
    MED_LAB = "MED_LAB", _("Medical Laboratory Sciences")
    MED_TERMS = "MED_TERMS", _("Medical Terminology & Coding")
    HEALTH_IT = "HEALTH_IT", _("Health IT & Digital Systems")
    CLINICAL_MED = "CLINICAL_MED", _("Clinical Medicine & PA Studies")


class Semester(models.TextChoices):
    FIRST = "S1", _("First Semester")
    SECOND = "S2", _("Second Semester")


class Course(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    code = models.CharField(_("course code"), max_length=20)
    title = models.CharField(_("title"), max_length=200)
    description = models.TextField(_("description"), blank=True)

    category = models.CharField(_("category"), max_length=20, choices=CourseCategory.choices, db_index=True)
    level = models.PositiveSmallIntegerField(_("level"), choices=StudentLevel.choices, db_index=True)
    program = models.CharField(
        _("program"),
        max_length=20,
        choices=[
            ("GENERAL", "General (all students)"),
            ("MIDWIFERY", "Midwifery"),
            ("PSYCHIATRIC", "Psychiatric"),
            ("COMMUNITY", "Community Health"),
            ("NAC", "Nurse Assistant Clinical (NAC)"),
            ("NAP", "Nurse Assistant Preventive (NAP)"),
            ("HIM", "Health Information Management (HIM)"),
            ("DCE", "Disease Control & Epidemiology (DCE)"),
            ("HP", "Health Promotion (HP)"),
            ("NUT", "Community Health Nutrition (NUT)"),
            ("MLS", "Medical Laboratory Sciences (MLS)"),
            ("CMH", "Community Mental Health (CMH)"),
            ("PA", "Physician Assistantship (PA)"),
        ],
        default="GENERAL",
        db_index=True,
    )
    semester = models.CharField(_("semester"), max_length=2, choices=Semester.choices, db_index=True)

    is_published = models.BooleanField(_("published"), default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("course")
        verbose_name_plural = _("courses")
        ordering = ("level", "semester", "code")
        indexes = [
            models.Index(fields=["level", "is_published"], name="idx_course_level_pub"),
            models.Index(fields=["category", "level"], name="idx_course_cat_level"),
            models.Index(fields=["program", "level", "is_published"], name="idx_course_program_level"),
        ]
        constraints = [
            models.UniqueConstraint(fields=["code", "level"], name="uniq_course_code_level"),
        ]

    def __str__(self) -> str:
        return f"{self.code} — {self.title} (L{self.level})"

    @property
    def question_count(self) -> int:
        return self.questions.filter(review_status="APPROVED", is_published=True).count()


class Question(models.Model):
    """A single MCQ belonging to a course."""

    REVIEW_STATUS_CHOICES = [
        ("PENDING", "Pending review"),
        ("APPROVED", "Approved"),
        ("REJECTED", "Rejected"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    course = models.ForeignKey(Course, on_delete=models.CASCADE, related_name="questions", db_index=True)
    text = models.TextField(_("question text"))
    rationale = models.TextField(_("general rationale"), blank=True)
    is_published = models.BooleanField(default=True, db_index=True)

    # ── Review workflow ────────────────────────────────────────────
    review_status = models.CharField(
        max_length=20,
        choices=REVIEW_STATUS_CHOICES,
        default="APPROVED",
        db_index=True,
    )
    uploaded_by = models.ForeignKey(
        "accounts.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="uploaded_questions",
    )
    reviewed_by = models.ForeignKey(
        "accounts.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_questions",
    )
    review_note = models.TextField(blank=True, default="")
    reviewed_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("question")
        verbose_name_plural = _("questions")
        ordering = ("course", "created_at")
        indexes = [
            models.Index(fields=["course", "is_published"], name="idx_question_course_pub"),
            models.Index(fields=["review_status"], name="idx_question_review_status"),
        ]

    def __str__(self) -> str:
        preview = self.text[:60].replace("\n", " ")
        return f"[{self.course.code}] {preview}"

    @property
    def correct_choice(self) -> "Choice | None":
        return self.choices.filter(is_correct=True).first()


class Choice(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name="choices", db_index=True)
    text = models.CharField(_("choice text"), max_length=500)
    is_correct = models.BooleanField(_("is correct"), default=False, db_index=True)
    rationale = models.TextField(_("choice rationale"), blank=True)
    position = models.PositiveSmallIntegerField(_("display position"), default=0)

    class Meta:
        verbose_name = _("choice")
        verbose_name_plural = _("choices")
        ordering = ("question", "position")
        indexes = [models.Index(fields=["question", "is_correct"], name="idx_choice_q_correct")]
        constraints = [
            models.UniqueConstraint(fields=["question", "position"], name="uniq_choice_position_per_question"),
        ]

    def __str__(self) -> str:
        marker = "✓" if self.is_correct else "✗"
        return f"{marker} {self.text[:40]}"


class QuizAttempt(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.PROTECT, related_name="quiz_attempts", db_index=True)
    course = models.ForeignKey(Course, on_delete=models.PROTECT, related_name="quiz_attempts", db_index=True)

    total_questions = models.PositiveIntegerField(default=0)
    correct_answers = models.PositiveIntegerField(default=0)
    score_percentage = models.DecimalField(
        _("score %"), max_digits=5, decimal_places=2, default=0,
        validators=[MinValueValidator(0), MaxValueValidator(100)],
    )

    started_at = models.DateTimeField(default=timezone.now)
    completed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = _("quiz attempt")
        verbose_name_plural = _("quiz attempts")
        ordering = ("-started_at",)
        indexes = [
            models.Index(fields=["student", "-started_at"], name="idx_attempt_student_time"),
            models.Index(fields=["course", "-started_at"], name="idx_attempt_course_time"),
        ]

    def __str__(self) -> str:
        return f"{self.student.email} • {self.course.code} • {self.score_percentage}%"


class QuizAnswer(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    attempt = models.ForeignKey(QuizAttempt, on_delete=models.CASCADE, related_name="answers")
    question = models.ForeignKey(Question, on_delete=models.PROTECT, related_name="answers")
    selected_choice = models.ForeignKey(Choice, on_delete=models.PROTECT, related_name="answers", null=True, blank=True)
    is_correct = models.BooleanField(default=False)

    class Meta:
        verbose_name = _("quiz answer")
        verbose_name_plural = _("quiz answers")
        ordering = ("attempt", "question")
        constraints = [
            models.UniqueConstraint(fields=["attempt", "question"], name="uniq_answer_per_attempt_question"),
        ]
        indexes = [models.Index(fields=["attempt", "is_correct"], name="idx_answer_attempt_correct")]

    def __str__(self) -> str:
        status_marker = "✓" if self.is_correct else "✗"
        return f"Attempt {self.attempt_id} • Q{self.question_id} • {status_marker}"


class Flashcard(models.Model):
    """Revision flashcard linked to a N&MC course (and optionally a source quiz question)."""

    DIFFICULTY_CHOICES = [
        ("BEGINNER", "Beginner"),
        ("INTERMEDIATE", "Intermediate"),
        ("ADVANCED", "Advanced"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="flashcards",
        db_index=True,
    )
    source_question = models.ForeignKey(
        Question,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="derived_flashcards",
    )
    created_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="created_flashcards",
    )
    topic = models.CharField(_("topic"), max_length=120, blank=True, default="", db_index=True)
    front = models.TextField(_("front / prompt"))
    back = models.TextField(_("back / answer"))
    rationale = models.TextField(_("clinical rationale"), blank=True, default="")
    difficulty = models.CharField(
        max_length=16,
        choices=DIFFICULTY_CHOICES,
        default="INTERMEDIATE",
        db_index=True,
    )
    is_public = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("flashcard")
        verbose_name_plural = _("flashcards")
        ordering = ("course", "topic", "created_at")
        indexes = [
            models.Index(fields=["course", "is_public"], name="idx_card_course_pub"),
            models.Index(fields=["created_by", "course"], name="idx_card_creator_course"),
        ]

    def __str__(self) -> str:
        return f"[{self.course.code}] {self.front[:55]}"


class FlashcardReview(models.Model):
    """Per-student spaced repetition state (SM-2) and bookmark for a flashcard."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="flashcard_reviews",
        db_index=True,
    )
    flashcard = models.ForeignKey(
        Flashcard,
        on_delete=models.CASCADE,
        related_name="reviews",
        db_index=True,
    )
    ease_factor = models.FloatField(default=2.5)
    interval_days = models.PositiveIntegerField(default=0)
    repetitions = models.PositiveIntegerField(default=0)
    lapses = models.PositiveIntegerField(default=0)
    correct_count = models.PositiveIntegerField(default=0)
    review_count = models.PositiveIntegerField(default=0)
    is_bookmarked = models.BooleanField(default=False, db_index=True)
    next_review_at = models.DateTimeField(default=timezone.now, db_index=True)
    last_reviewed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        verbose_name = _("flashcard review")
        verbose_name_plural = _("flashcard reviews")
        ordering = ("next_review_at",)
        constraints = [
            models.UniqueConstraint(
                fields=["student", "flashcard"],
                name="uniq_flashcard_review_student_card",
            ),
        ]
        indexes = [
            models.Index(fields=["student", "next_review_at"], name="idx_rev_student_due"),
            models.Index(fields=["student", "is_bookmarked"], name="idx_rev_student_bmark"),
        ]

    def apply_rating(self, rating: str) -> None:
        """
        rating: 'again' | 'hard' | 'good' | 'easy'
        Uses SM-2 with a 1.30 ease-factor floor to avoid 'ease hell'.
        """
        now = timezone.now()
        self.review_count += 1
        self.last_reviewed_at = now

        if rating == "again":
            self.repetitions = 0
            self.lapses += 1
            self.interval_days = 0
            self.ease_factor = max(1.3, round(self.ease_factor - 0.2, 2))
            self.next_review_at = now + timezone.timedelta(hours=4)
        elif rating == "hard":
            self.correct_count += 1
            self.ease_factor = max(1.3, round(self.ease_factor - 0.15, 2))
            if self.repetitions == 0:
                self.interval_days = 1
            else:
                self.interval_days = max(1, round(self.interval_days * 1.2))
            self.repetitions += 1
            self.next_review_at = now + timezone.timedelta(days=self.interval_days)
        elif rating == "easy":
            self.correct_count += 1
            self.ease_factor = max(1.3, round(self.ease_factor + 0.15, 2))
            if self.repetitions == 0:
                self.interval_days = 4
            elif self.repetitions == 1:
                self.interval_days = 7
            else:
                self.interval_days = max(4, round(self.interval_days * self.ease_factor * 1.3))
            self.repetitions += 1
            self.next_review_at = now + timezone.timedelta(days=self.interval_days)
        else:  # 'good'
            self.correct_count += 1
            if self.repetitions == 0:
                self.interval_days = 1
            elif self.repetitions == 1:
                self.interval_days = 3
            else:
                self.interval_days = max(3, round(self.interval_days * self.ease_factor))
            self.repetitions += 1
            self.next_review_at = now + timezone.timedelta(days=self.interval_days)


class ClinicalCase(models.Model):
    """Progressive clinical case study rooted in Ghanaian nursing & midwifery scenarios."""

    DIFFICULTY_CHOICES = [
        ("BEGINNER", "Beginner"),
        ("INTERMEDIATE", "Intermediate"),
        ("ADVANCED", "Advanced"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    course = models.ForeignKey(
        Course,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="clinical_cases",
    )
    title = models.CharField(_("title"), max_length=200)
    condition_tag = models.CharField(_("condition / focus"), max_length=120, db_index=True)
    setting = models.CharField(
        _("clinical setting"),
        max_length=140,
        default="District Hospital Ward / OPD, Ghana",
    )
    difficulty = models.CharField(
        max_length=16,
        choices=DIFFICULTY_CHOICES,
        default="INTERMEDIATE",
        db_index=True,
    )
    patient_summary = models.TextField(_("presenting scenario"))
    learning_objectives = models.TextField(_("learning objectives"), blank=True, default="")
    is_published = models.BooleanField(default=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("clinical case")
        verbose_name_plural = _("clinical cases")
        ordering = ("difficulty", "title")

    def __str__(self) -> str:
        return f"{self.title} ({self.get_difficulty_display()})"


class CaseStage(models.Model):
    """A progressive stage inside a clinical case with vitals, question, and rationale."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    case = models.ForeignKey(
        ClinicalCase,
        on_delete=models.CASCADE,
        related_name="stages",
        db_index=True,
    )
    step_number = models.PositiveSmallIntegerField(default=1)
    title = models.CharField(max_length=160)
    vitals_summary = models.CharField(max_length=240, blank=True, default="")
    clinical_update = models.TextField()
    question_prompt = models.TextField()
    options = models.JSONField(default=list)
    rationale = models.TextField()
    nursing_takeaway = models.TextField(blank=True, default="")

    class Meta:
        verbose_name = _("case stage")
        verbose_name_plural = _("case stages")
        ordering = ("case", "step_number")
        constraints = [
            models.UniqueConstraint(
                fields=["case", "step_number"],
                name="uniq_case_stage_step_number",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.case.title} — Stage {self.step_number}: {self.title}"


class CaseAttempt(models.Model):
    """Student attempt and progress tracker for a clinical case."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="case_attempts",
        db_index=True,
    )
    case = models.ForeignKey(
        ClinicalCase,
        on_delete=models.CASCADE,
        related_name="attempts",
        db_index=True,
    )
    current_step = models.PositiveSmallIntegerField(default=1)
    correct_steps = models.PositiveSmallIntegerField(default=0)
    total_steps = models.PositiveSmallIntegerField(default=0)
    answers_map = models.JSONField(default=dict)
    completed_at = models.DateTimeField(null=True, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = _("case attempt")
        verbose_name_plural = _("case attempts")
        ordering = ("-updated_at",)
        constraints = [
            models.UniqueConstraint(
                fields=["student", "case"],
                name="uniq_case_attempt_student_case",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.student.email} • {self.case.title} • {self.correct_steps}/{self.total_steps}"


class TheoryPracticalControlConfig(models.Model):
    """Singleton control configuration for Theory & Practical Simulator and AI Examiner."""

    simulator_enabled = models.BooleanField(default=True)
    ai_examiner_enabled = models.BooleanField(default=True)
    theory_mode_enabled = models.BooleanField(default=True)
    practical_mode_enabled = models.BooleanField(default=True)
    sequence_drill_enabled = models.BooleanField(default=True)
    smart_flashcards_enabled = models.BooleanField(default=True)
    ward_audio_enabled = models.BooleanField(default=True)
    campus_pulse_enabled = models.BooleanField(default=True)
    friday_blitz_enabled = models.BooleanField(default=True)
    care_plan_builder_enabled = models.BooleanField(default=True)
    partograph_lab_enabled = models.BooleanField(default=True)
    osce_timer_enabled = models.BooleanField(default=True)
    enabled_programs = models.CharField(
        max_length=64,
        default="RGN,RM,RPN,CHN,NAC,NAP,HIM,HP,DCE,NUT,MLS,CMH,PA",
        help_text="Comma-separated programme codes: RGN,RM,RPN,CHN,NAC,NAP",
    )
    default_theory_minutes = models.PositiveIntegerField(default=25)
    default_practical_minutes = models.PositiveIntegerField(default=10)
    pass_mark_percent = models.PositiveIntegerField(default=50)
    announcement_banner = models.CharField(max_length=240, blank=True, default="")
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        verbose_name = "Theory & Practical Control Setting"
        verbose_name_plural = "Theory & Practical Control Settings"

    @classmethod
    def get_solo(cls):
        obj, _ = cls.objects.get_or_create(pk=1)
        return obj

    def programs_list(self):
        all_codes = ["RGN", "RM", "RPN", "CHN", "NAC", "NAP", "HIM", "HP", "DCE", "NUT", "MLS", "CMH", "PA"]
        valid = set(all_codes)
        items = [p.strip().upper() for p in (self.enabled_programs or "").split(",") if p.strip()]
        filtered = [p for p in items if p in valid]
        return filtered or all_codes

    def to_dict(self):
        return {
            "simulator_enabled": self.simulator_enabled,
            "ai_examiner_enabled": self.ai_examiner_enabled,
            "theory_mode_enabled": self.theory_mode_enabled,
            "practical_mode_enabled": self.practical_mode_enabled,
            "sequence_drill_enabled": self.sequence_drill_enabled,
            "smart_flashcards_enabled": self.smart_flashcards_enabled,
            "ward_audio_enabled": self.ward_audio_enabled,
            "campus_pulse_enabled": self.campus_pulse_enabled,
            "friday_blitz_enabled": self.friday_blitz_enabled,
            "care_plan_builder_enabled": self.care_plan_builder_enabled,
            "partograph_lab_enabled": self.partograph_lab_enabled,
            "osce_timer_enabled": self.osce_timer_enabled,
            "enabled_programs": self.programs_list(),
            "enabled_programs_csv": self.enabled_programs,
            "default_theory_minutes": self.default_theory_minutes,
            "default_practical_minutes": self.default_practical_minutes,
            "pass_mark_percent": self.pass_mark_percent,
            "announcement_banner": self.announcement_banner,
            "updated_at": self.updated_at.isoformat() if self.updated_at else None,
        }


class TheoryPracticalAttemptLog(models.Model):
    """Tracks student attempts and scores on Theory & Practical OSCE stations."""

    MODE_THEORY = "THEORY"
    MODE_PRACTICAL_WRITE = "PRACTICAL_WRITE"
    MODE_PRACTICAL_SEQUENCE = "PRACTICAL_SEQUENCE"
    MODE_CHOICES = [
        (MODE_THEORY, "Theory"),
        (MODE_PRACTICAL_WRITE, "Practical (Written)"),
        (MODE_PRACTICAL_SEQUENCE, "Practical (Sequence)"),
    ]

    user = models.ForeignKey(
        "accounts.User",
        on_delete=models.CASCADE,
        related_name="tp_attempt_logs",
    )
    scenario_id = models.CharField(max_length=64)
    scenario_title = models.CharField(max_length=200)
    program = models.CharField(max_length=16, default="RGN")
    mode = models.CharField(max_length=32, choices=MODE_CHOICES, default=MODE_THEORY)
    score = models.FloatField(default=0.0)
    total_marks = models.FloatField(default=20.0)
    percentage = models.IntegerField(default=0)
    passed = models.BooleanField(default=False)
    ai_graded = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Theory & Practical Activity Log"
        verbose_name_plural = "Theory & Practical Activity Logs"


class StudentQuestionFlag(models.Model):
    """Student-reported question quality or answer key flags for admin triage."""

    STATUS_OPEN = "OPEN"
    STATUS_RESOLVED = "RESOLVED"
    STATUS_DISMISSED = "DISMISSED"
    STATUS_CHOICES = [
        (STATUS_OPEN, "Open"),
        (STATUS_RESOLVED, "Resolved"),
        (STATUS_DISMISSED, "Dismissed"),
    ]

    user = models.ForeignKey(
        "accounts.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="question_flags",
    )
    question_id = models.CharField(max_length=64, db_index=True)
    course_code = models.CharField(max_length=32, blank=True, default="")
    question_preview = models.CharField(max_length=255)
    reason = models.CharField(max_length=80)
    note = models.TextField(blank=True, default="")
    status = models.CharField(max_length=16, choices=STATUS_CHOICES, default=STATUS_OPEN, db_index=True)
    resolved_by = models.ForeignKey(
        "accounts.User",
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="resolved_question_flags",
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Student Question Flag"
        verbose_name_plural = "Student Question Flags"

    def __str__(self):
        return f"[{self.status}] {self.course_code or self.question_id} - {self.reason}"


class NmcBlitzAttempt(models.Model):
    """Stores Friday Night NMC Blitz sprint scores and Ghanaian college standings."""

    user = models.ForeignKey(
        "accounts.User",
        on_delete=models.CASCADE,
        related_name="blitz_attempts",
    )
    college_name = models.CharField(max_length=140, db_index=True)
    region = models.CharField(max_length=64, blank=True, default="")
    score = models.PositiveIntegerField(default=0)
    total_questions = models.PositiveIntegerField(default=10)
    percentage = models.PositiveIntegerField(default=0)
    seconds_taken = models.PositiveIntegerField(default=0)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-score", "seconds_taken", "-created_at"]
        verbose_name = "NMC Blitz Sprint Attempt"
        verbose_name_plural = "NMC Blitz Sprint Attempts"

    def __str__(self):
        return f"{self.college_name} ({self.score}/{self.total_questions})"


class WardAudioPearl(models.Model):
    """Admin-managed hands-free audio revision pearls for Ward-Walk Audio Mode."""

    category = models.CharField(max_length=80, default="Clinical Pearl")
    title = models.CharField(max_length=160)
    script = models.TextField()
    program = models.CharField(max_length=32, default="ALL")
    sort_order = models.PositiveIntegerField(default=10)
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["sort_order", "-created_at"]
        verbose_name = "Ward-Walk Audio Pearl"
        verbose_name_plural = "Ward-Walk Audio Pearls"

    def __str__(self):
        return f"{self.category}: {self.title}"


class StudentToolkitActivity(models.Model):
    """Tracks student usage of Care Plan Builder, Ward Competency Logbook, and Flashcards."""

    TOOL_CARE_PLAN = "CARE_PLAN"
    TOOL_LOGBOOK = "LOGBOOK"
    TOOL_FLASHCARD = "FLASHCARD"
    TOOL_OFFLINE_PACK = "OFFLINE_PACK"
    TOOL_CHOICES = [
        (TOOL_CARE_PLAN, "NANDA-I Care Plan"),
        (TOOL_LOGBOOK, "Ward Competency Logbook"),
        (TOOL_FLASHCARD, "Smart Flashcards"),
        (TOOL_OFFLINE_PACK, "Offline Hostel Pack"),
    ]

    user = models.ForeignKey(
        "accounts.User",
        on_delete=models.CASCADE,
        related_name="toolkit_activities",
    )
    tool_type = models.CharField(max_length=24, choices=TOOL_CHOICES, db_index=True)
    summary = models.CharField(max_length=220)
    score_value = models.PositiveIntegerField(default=0)
    max_value = models.PositiveIntegerField(default=10)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        verbose_name = "Student Toolkit Activity"
        verbose_name_plural = "Student Toolkit Activities"


class Institution(models.Model):
    """Ghanaian tertiary health training institution for syllabus mapping."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    slug = models.SlugField(max_length=40, unique=True)
    name = models.CharField(max_length=160)
    short_name = models.CharField(max_length=32)
    grading_system = models.CharField(max_length=16, default="GPA")
    supported_tiers = models.JSONField(default=list)
    is_active = models.BooleanField(default=True, db_index=True)

    class Meta:
        ordering = ["name"]

    def __str__(self) -> str:
        return f"{self.short_name} ({self.slug})"


class CanonicalTopic(models.Model):
    """Single source of truth for a subject question bank shared across schools."""
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    slug = models.SlugField(max_length=80, unique=True)
    title = models.CharField(max_length=160)
    category = models.CharField(
        max_length=max(20, Course._meta.get_field("category").max_length or 20),
        choices=Course._meta.get_field("category").choices,
        db_index=True,
    )
    is_shared_foundation = models.BooleanField(default=False)
    backing_course = models.ForeignKey(
        Course,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="canonical_topic_alias",
    )
    description = models.TextField(blank=True)

    class Meta:
        ordering = ["title"]

    def __str__(self) -> str:
        return f"{self.title} ({self.slug})"


class TopicQuestion(models.Model):
    """M2M link allowing one Question row to serve multiple topics & schools."""
    TIER_RANK = {"CERT": 1, "DIPLOMA": 2, "DEGREE": 3, "DOCTORATE": 4}
    COUNCIL_SCOPE_CHOICES = [
        ("ALL", "Shared Neutral"),
        ("NMC", "N&MC Only"),
        ("AHPC", "AHPC Only"),
        ("MDC", "MDC Only"),
    ]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    topic = models.ForeignKey(CanonicalTopic, on_delete=models.CASCADE, related_name="question_links")
    question = models.ForeignKey(Question, on_delete=models.CASCADE, related_name="topic_links")
    min_tier = models.CharField(
        max_length=16,
        choices=CredentialTier.choices,
        default=CredentialTier.CERT,
        db_index=True,
    )
    max_tier = models.CharField(
        max_length=16,
        choices=CredentialTier.choices,
        default=CredentialTier.DOCTORATE,
    )
    council_scope = models.CharField(
        max_length=12,
        choices=COUNCIL_SCOPE_CHOICES,
        default="ALL",
        db_index=True,
    )
    weight = models.PositiveSmallIntegerField(default=1)

    class Meta:
        constraints = [
            models.UniqueConstraint(fields=["topic", "question"], name="uniq_topic_question"),
        ]
        indexes = [
            models.Index(fields=["topic", "council_scope", "min_tier"], name="idx_tq_topic_scope_tier"),
        ]

    def __str__(self) -> str:
        return f"{self.topic.slug} -> {self.question_id}"


class InstitutionCourseMap(models.Model):
    """School-specific code, title, level, semester, and credit mapping to CanonicalTopics."""
    SEMESTER_CHOICES = [("S1", "Semester 1"), ("S2", "Semester 2")]

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    institution = models.ForeignKey(
        Institution,
        on_delete=models.CASCADE,
        null=True,
        blank=True,
        related_name="course_maps",
    )
    program = models.CharField(max_length=20, db_index=True)
    credential_tier = models.CharField(max_length=16, choices=CredentialTier.choices, db_index=True)
    level = models.PositiveSmallIntegerField(choices=StudentLevel.choices, db_index=True)
    semester = models.CharField(max_length=2, choices=SEMESTER_CHOICES, db_index=True)
    local_code = models.CharField(max_length=24)
    local_title = models.CharField(max_length=200)
    credits = models.PositiveSmallIntegerField(default=3)
    topics = models.ManyToManyField(CanonicalTopic, related_name="course_maps")
    is_published = models.BooleanField(default=True, db_index=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["institution", "program", "credential_tier", "level", "semester", "local_code"],
                condition=models.Q(institution__isnull=False),
                name="uniq_icm_inst_prog_tier_lvl_sem_code",
            ),
            models.UniqueConstraint(
                fields=["program", "credential_tier", "level", "semester", "local_code"],
                condition=models.Q(institution__isnull=True),
                name="uniq_icm_nat_prog_tier_lvl_sem_code",
            ),
        ]
        indexes = [
            models.Index(fields=["institution", "program", "credential_tier", "level"], name="idx_icm_lookup"),
        ]
        ordering = ["program", "level", "semester", "local_code"]

    def __str__(self) -> str:
        inst = self.institution.short_name if self.institution_id else "NATIONAL"
        return f"{inst} {self.program} L{self.level} {self.semester} {self.local_code}"


class LicensureExamBlueprint(models.Model):
    """Metadata driving N&MC Focus, AHPC Focus, and MDC PA Focus separately."""
    code = models.CharField(max_length=32, unique=True)
    council = models.CharField(max_length=12, choices=RegulatoryCouncil.choices, db_index=True)
    program = models.CharField(max_length=20, db_index=True)
    credential_tier = models.CharField(max_length=16, choices=CredentialTier.choices)
    title = models.CharField(max_length=160)
    mcq_count = models.PositiveSmallIntegerField(default=100)
    duration_minutes = models.PositiveSmallIntegerField(default=120)
    pass_mark_pct = models.PositiveSmallIntegerField(default=60)
    has_practical_osce = models.BooleanField(default=False)
    is_pro_only = models.BooleanField(default=True)
    topics = models.ManyToManyField(CanonicalTopic, related_name="licensure_blueprints")

    class Meta:
        ordering = ["council", "program", "credential_tier"]

    def __str__(self) -> str:
        return f"{self.code} ({self.council}, {self.pass_mark_pct}% pass)"


class StudentCourseEnrollment(models.Model):
    """Courses explicitly added/enrolled by a student outside their default level/program."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="enrolled_courses",
    )
    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="student_enrollments",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "course"],
                name="uniq_student_course_enrollment",
            )
        ]
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.user_id} -> {self.course.code}"


class CourseEnrollmentRequest(models.Model):
    """Requires staff/admin approval before a student can add a course outside default scope."""

    class Status(models.TextChoices):
        PENDING = "PENDING", "Pending Approval"
        APPROVED = "APPROVED", "Approved"
        REJECTED = "REJECTED", "Rejected"

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="course_enrollment_requests",
    )
    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="enrollment_requests",
    )
    reason = models.CharField(max_length=240, blank=True, default="")
    status = models.CharField(
        max_length=16,
        choices=Status.choices,
        default=Status.PENDING,
        db_index=True,
    )
    reviewed_by = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="reviewed_course_requests",
    )
    reviewed_at = models.DateTimeField(null=True, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "course"],
                name="uniq_user_course_enrollment_request",
            )
        ]
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"{self.user_id} -> {self.course.code} [{self.status}]"


class StudentHiddenCourse(models.Model):
    """Default curriculum courses hidden by a student whose school teaches them at another level."""

    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="hidden_courses",
    )
    course = models.ForeignKey(
        Course,
        on_delete=models.CASCADE,
        related_name="hidden_by_students",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        constraints = [
            models.UniqueConstraint(
                fields=["user", "course"],
                name="uniq_student_hidden_course",
            )
        ]
        ordering = ["-created_at"]

    def __str__(self) -> str:
        return f"hidden:{self.user_id} -> {self.course.code}"


class MissingCourseRequest(models.Model):
    """Student-submitted missing course report so admins add high-demand real courses first."""

    class Status(models.TextChoices):
        OPEN = "OPEN", "Open"
        ADDED = "ADDED", "Added to Catalog"
        DECLINED = "DECLINED", "Declined"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="missing_course_requests",
    )
    course_code = models.CharField(max_length=40, blank=True, default="")
    course_title = models.CharField(max_length=200)
    search_query = models.CharField(max_length=200, blank=True, default="")
    program = models.CharField(max_length=24, blank=True, default="", db_index=True)
    level = models.PositiveSmallIntegerField(default=100, db_index=True)
    institution = models.CharField(max_length=200, blank=True, default="")
    status = models.CharField(
        max_length=16,
        choices=Status.choices,
        default=Status.OPEN,
        db_index=True,
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        ordering = ["-created_at"]
        indexes = [
            models.Index(fields=["program", "level", "status"], name="idx_missing_course_pl_stat"),
        ]

    def __str__(self) -> str:
        code = f"{self.course_code} - " if self.course_code else ""
        return f"[{self.program} L{self.level}] {code}{self.course_title}"
