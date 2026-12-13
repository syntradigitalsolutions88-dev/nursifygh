"""Admin configuration for the academics app."""

from django.contrib import admin, messages
from django.utils import timezone

from .models import (
    CourseEnrollmentRequest,
    Choice,
    Course,
    Flashcard,
    FlashcardReview,
    Question,
    QuizAnswer,
    QuizAttempt,
    NmcBlitzAttempt,
    StudentQuestionFlag,
    StudentToolkitActivity,
    TheoryPracticalAttemptLog,
    TheoryPracticalControlConfig,
    WardAudioPearl,
)


class ChoiceInline(admin.TabularInline):
    model = Choice
    extra = 4
    fields = ("text", "is_correct", "position", "rationale")
    ordering = ("position",)


@admin.register(Course)
class CourseAdmin(admin.ModelAdmin):
    list_display = (
        "code", "title", "category", "level", "semester",
        "is_published", "question_count_display",
    )
    list_filter = ("level", "semester", "category", "is_published")
    search_fields = ("code", "title", "description")
    ordering = ("level", "semester", "code")

    @admin.display(description="Approved questions")
    def question_count_display(self, obj: Course) -> int:
        return obj.questions.filter(review_status="APPROVED", is_published=True).count()


@admin.register(Question)
class QuestionAdmin(admin.ModelAdmin):
    list_display = (
        "id", "short_text", "course", "review_status",
        "uploaded_by", "reviewed_by", "created_at",
    )
    list_filter = ("review_status", "course__level", "course__program")
    search_fields = ("text", "rationale", "course__code", "course__title")
    readonly_fields = ("id", "created_at", "updated_at", "reviewed_by", "reviewed_at")
    inlines = [ChoiceInline]
    actions = ["approve_questions", "reject_questions"]

    @admin.display(description="Question")
    def short_text(self, obj):
        return obj.text[:80]

    @admin.action(description="Approve selected questions")
    def approve_questions(self, request, queryset):
        count = queryset.update(
            review_status="APPROVED",
            is_published=True,
            reviewed_by=request.user,
            reviewed_at=timezone.now(),
            review_note="",
        )
        self.message_user(request, f"Approved {count} question(s).", messages.SUCCESS)

    @admin.action(description="Reject selected questions")
    def reject_questions(self, request, queryset):
        count = queryset.update(
            review_status="REJECTED",
            is_published=False,
            reviewed_by=request.user,
            reviewed_at=timezone.now(),
        )
        self.message_user(request, f"Rejected {count} question(s).", messages.WARNING)


@admin.register(QuizAttempt)
class QuizAttemptAdmin(admin.ModelAdmin):
    list_display = ("student", "course", "correct_answers", "total_questions", "score_percentage", "completed_at")
    list_filter = ("course", "completed_at")
    search_fields = ("student__email", "course__code")
    readonly_fields = ("id", "started_at", "completed_at")


@admin.register(QuizAnswer)
class QuizAnswerAdmin(admin.ModelAdmin):
    list_display = ("attempt", "question", "selected_choice", "is_correct")
    list_filter = ("is_correct",)


@admin.register(Flashcard)
class FlashcardAdmin(admin.ModelAdmin):
    list_display = ("course", "topic", "difficulty", "is_public", "created_at")
    list_filter = ("difficulty", "is_public", "course")
    search_fields = ("topic", "front", "back", "course__code")


@admin.register(FlashcardReview)
class FlashcardReviewAdmin(admin.ModelAdmin):
    list_display = ("student", "flashcard", "is_bookmarked", "review_count", "next_review_at")
    list_filter = ("is_bookmarked", "next_review_at")
    search_fields = ("student__email", "flashcard__front")


@admin.register(TheoryPracticalControlConfig)
class TheoryPracticalControlConfigAdmin(admin.ModelAdmin):
    list_display = (
        "id",
        "simulator_enabled",
        "ai_examiner_enabled",
        "theory_mode_enabled",
        "practical_mode_enabled",
        "sequence_drill_enabled",
        "default_theory_minutes",
        "default_practical_minutes",
        "pass_mark_percent",
        "updated_at",
    )
    fieldsets = (
        (
            "Feature & AI Examiner Switches",
            {
                "fields": (
                    "simulator_enabled",
                    "ai_examiner_enabled",
                    "theory_mode_enabled",
                    "practical_mode_enabled",
                    "sequence_drill_enabled",
                    "smart_flashcards_enabled",
                    "ward_audio_enabled",
                    "campus_pulse_enabled",
                    "friday_blitz_enabled",
                    "care_plan_builder_enabled",
                    "partograph_lab_enabled",
                    "osce_timer_enabled",
                )
            },
        ),
        (
            "Programmes, Timers & Pass Threshold",
            {
                "fields": (
                    "enabled_programs",
                    "default_theory_minutes",
                    "default_practical_minutes",
                    "pass_mark_percent",
                    "announcement_banner",
                )
            },
        ),
    )

    def has_add_permission(self, request):
        return not TheoryPracticalControlConfig.objects.exists()


@admin.register(TheoryPracticalAttemptLog)
class TheoryPracticalAttemptLogAdmin(admin.ModelAdmin):
    list_display = (
        "user",
        "program",
        "scenario_title",
        "mode",
        "score",
        "total_marks",
        "percentage",
        "passed",
        "ai_graded",
        "created_at",
    )
    list_filter = ("program", "mode", "passed", "ai_graded", "created_at")
    search_fields = ("user__email", "user__full_name", "scenario_title", "scenario_id")
    readonly_fields = ("created_at",)


@admin.register(StudentQuestionFlag)
class StudentQuestionFlagAdmin(admin.ModelAdmin):
    list_display = ("status", "course_code", "question_id", "reason", "user", "created_at")
    list_filter = ("status", "reason", "created_at")
    search_fields = ("question_id", "course_code", "question_preview", "note", "user__email")
    readonly_fields = ("created_at", "updated_at")
    actions = ["mark_resolved", "mark_dismissed"]

    @admin.action(description="Mark selected flags as Resolved")
    def mark_resolved(self, request, queryset):
        count = queryset.update(status=StudentQuestionFlag.STATUS_RESOLVED, resolved_by=request.user)
        self.message_user(request, f"Marked {count} flag(s) resolved.", messages.SUCCESS)

    @admin.action(description="Dismiss selected flags")
    def mark_dismissed(self, request, queryset):
        count = queryset.update(status=StudentQuestionFlag.STATUS_DISMISSED, resolved_by=request.user)
        self.message_user(request, f"Dismissed {count} flag(s).", messages.WARNING)


@admin.register(NmcBlitzAttempt)
class NmcBlitzAttemptAdmin(admin.ModelAdmin):
    list_display = ("college_name", "region", "user", "score", "total_questions", "percentage", "seconds_taken", "created_at")
    list_filter = ("region", "college_name", "created_at")
    search_fields = ("college_name", "user__email", "user__full_name")
    readonly_fields = ("created_at",)


@admin.register(WardAudioPearl)
class WardAudioPearlAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "program", "sort_order", "is_active", "created_at")
    list_filter = ("is_active", "program", "category")
    search_fields = ("title", "category", "script")
    list_editable = ("sort_order", "is_active")


@admin.register(StudentToolkitActivity)
class StudentToolkitActivityAdmin(admin.ModelAdmin):
    list_display = ("user", "tool_type", "summary", "score_value", "max_value", "created_at")
    list_filter = ("tool_type", "created_at")
    search_fields = ("user__email", "user__full_name", "summary")
    readonly_fields = ("created_at",)


@admin.register(CourseEnrollmentRequest)
class CourseEnrollmentRequestAdmin(admin.ModelAdmin):
    list_display = ("user", "course", "status", "reason", "created_at", "reviewed_by", "reviewed_at")
    list_filter = ("status", "created_at")
    search_fields = ("user__email", "user__username", "course__code", "course__title", "reason")
    actions = ["approve_requests", "reject_requests"]

    @admin.action(description="Approve selected course requests and grant access")
    def approve_requests(self, request, queryset):
        from django.utils import timezone

        for req in queryset:
            req.status = CourseEnrollmentRequest.Status.APPROVED
            req.reviewed_by = request.user
            req.reviewed_at = timezone.now()
            req.save(update_fields=["status", "reviewed_by", "reviewed_at"])
            StudentCourseEnrollment.objects.get_or_create(user=req.user, course=req.course)

    @admin.action(description="Reject selected course requests")
    def reject_requests(self, request, queryset):
        from django.utils import timezone

        queryset.update(
            status=CourseEnrollmentRequest.Status.REJECTED,
            reviewed_by=request.user,
            reviewed_at=timezone.now(),
        )


try:
    from .models import StudentHiddenCourse as _StudentHiddenCourse

    @admin.register(_StudentHiddenCourse)
    class StudentHiddenCourseAdmin(admin.ModelAdmin):
        list_display = ("user", "course", "created_at")
        search_fields = ("user__email", "course__code", "course__title")
        autocomplete_fields = ("user", "course")
except Exception:
    pass


try:
    from .models import MissingCourseRequest as _MissingCourseRequest

    @admin.register(_MissingCourseRequest)
    class MissingCourseRequestAdmin(admin.ModelAdmin):
        list_display = ("course_title", "course_code", "program", "level", "institution", "status", "user", "created_at")
        list_filter = ("status", "program", "level")
        search_fields = ("course_title", "course_code", "search_query", "institution", "user__email")
        list_editable = ("status",)
except Exception:
    pass
