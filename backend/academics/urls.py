from django.urls import path

from .blitz_arena import (
    BlitzDuelActionView,
    BlitzLobbyView,
    BlitzSprintQuestionsView,
    BlitzSprintSubmitView,
)
from .cases_views import (
    ClinicalCaseDetailView,
    ClinicalCaseListView,
    SubmitCaseStageView,
)

from .assignment_engine import AssignmentGenerateView, CitationBuildView, AssignmentIntegrityCoachView, AssignmentHumanizeView, AssignmentSectionExpandView, AssignmentIntakeCopilotView
from .tutor_views import (
    GradeScriptView,
    StudySuiteSyncView,
    SuperAdminCommandCenterView,
    TheoryPracticalActivityAdminView,
    TheoryPracticalControlView,
    CurriculumCoursesByLevelView,
    LiveAiQuizBoardView,
    LiveAiQuizGenerateView,
    LiveAiQuizSubmitView,
    TutorCoachView,
)

from .revision_views import (
    DailyReviewQueueView,
    FlashcardListCreateView,
    FlashcardReviewUpdateView,
    FlashcardStatsView,
    SyncWeakQuizCardsView,
)

from .views import (
    CourseCatalogSearchView,
    CourseCatalogSearchView,
    CourseDetailView,
    CourseEnrollmentRequestListView,
    CourseEnrollmentRequestReviewView,
    ApplySchoolCoursePresetView,
    MissingCourseRequestView,
    CourseEnrollmentView,
    SchoolCoursePresetView,
    CourseEnrollmentView,
    CourseListView,
    CourseQuestionsSmartView,
    MockExamSubmitView,
    MockExamView,
    MySubmissionsView,
    PastPaperExtractView,
    PastPaperSaveView,
    QuizAttemptDetailView,
    QuizHistoryView,
    PracticeAttemptLogView,
    QuizSubmitView,
    WeakAreasView,
    LeaderboardView,
)

app_name = "academics"

urlpatterns = [
    path("courses/", CourseListView.as_view(), name="course-list"),
    path("courses/search/", CourseCatalogSearchView.as_view(), name="course-catalog-search"),
    path("courses/<uuid:course_id>/enroll/", CourseEnrollmentView.as_view(), name="course-enroll"),
    path("school-course-preset/", SchoolCoursePresetView.as_view(), name="school-course-preset"),
    path("school-course-preset/apply/", ApplySchoolCoursePresetView.as_view(), name="school-course-preset-apply"),
    path("missing-course-requests/", MissingCourseRequestView.as_view(), name="missing-course-requests"),
    path("courses/<uuid:id>/", CourseDetailView.as_view(), name="course-detail"),

    # Smart question fetcher (unseen-first priority)
    path("courses/<uuid:course_id>/questions/", CourseQuestionsSmartView.as_view(), name="course-questions-smart"),

    path("quizzes/submit/", QuizSubmitView.as_view(), name="quiz-submit"),
    path("quizzes/log-practice/", PracticeAttemptLogView.as_view(), name="quiz-log-practice"),
    path("quizzes/history/", QuizHistoryView.as_view(), name="quiz-history"),
    path("quizzes/attempts/<uuid:attempt_id>/", QuizAttemptDetailView.as_view(), name="quiz-attempt-detail"),
    path("quizzes/mock-exam/", MockExamView.as_view(), name="mock-exam"),
    path("quizzes/mock-exam/submit/", MockExamSubmitView.as_view(), name="mock-exam-submit"),
    path("past-paper/extract/", PastPaperExtractView.as_view(), name="past-paper-extract"),
    path("past-paper/save/", PastPaperSaveView.as_view(), name="past-paper-save"),
    path("my-submissions/", MySubmissionsView.as_view(), name="my-submissions"),
    path("weak-areas/", WeakAreasView.as_view(), name="weak-areas"),
    path("daily-review-queue/", DailyReviewQueueView.as_view(), name="daily-review-queue"),
    path("leaderboard/", LeaderboardView.as_view(), name="leaderboard"),
    path("flashcards/", FlashcardListCreateView.as_view(), name="flashcard-list-create"),
    path("flashcards/review/", FlashcardReviewUpdateView.as_view(), name="flashcard-review"),
    path("flashcards/sync-weak/", SyncWeakQuizCardsView.as_view(), name="flashcard-sync-weak"),
    path("flashcards/stats/", FlashcardStatsView.as_view(), name="flashcard-stats"),
    path("cases/", ClinicalCaseListView.as_view(), name="clinical-case-list"),
    path("cases/<uuid:case_id>/", ClinicalCaseDetailView.as_view(), name="clinical-case-detail"),
    path("cases/<uuid:case_id>/answer/", SubmitCaseStageView.as_view(), name="clinical-case-answer"),
    path("tutor/", TutorCoachView.as_view(), name="tutor-coach"),
    path("assignment-generate/", AssignmentGenerateView.as_view(), name="assignment-generate"),
    path("citation-build/", CitationBuildView.as_view(), name="citation-build"),
    path("assignment-review/", AssignmentIntegrityCoachView.as_view(), name="assignment-review"),
    path("assignment-humanize/", AssignmentHumanizeView.as_view(), name="assignment-humanize"),
    path("assignment-section-expand/", AssignmentSectionExpandView.as_view(), name="assignment-section-expand"),
    path("assignment-copilot/", AssignmentIntakeCopilotView.as_view(), name="assignment-copilot"),
    path("ai-quiz/generate/", LiveAiQuizGenerateView.as_view(), name="ai-quiz-generate"),
    path("ai-quiz/submit/", LiveAiQuizSubmitView.as_view(), name="ai-quiz-submit"),
    path("ai-quiz/arena-board/", LiveAiQuizBoardView.as_view(), name="ai-quiz-board"),
    path("curriculum-courses/", CurriculumCoursesByLevelView.as_view(), name="curriculum-courses"),
    path("grade-script/", GradeScriptView.as_view(), name="grade-script"),
    path("tp-control/", TheoryPracticalControlView.as_view(), name="tp-control"),
    path("tp-admin-overview/", TheoryPracticalActivityAdminView.as_view(), name="tp-admin-overview"),
    path("study-suite-sync/", StudySuiteSyncView.as_view(), name="study-suite-sync"),
    path("blitz/lobby/", BlitzLobbyView.as_view(), name="blitz-lobby"),
    path("blitz/questions/", BlitzSprintQuestionsView.as_view(), name="blitz-questions"),
    path("blitz/submit/", BlitzSprintSubmitView.as_view(), name="blitz-submit"),
    path("blitz/duel/", BlitzDuelActionView.as_view(), name="blitz-duel"),
    path("admin-command-center/", SuperAdminCommandCenterView.as_view(), name="admin-command-center"),
    path("course-requests/", CourseEnrollmentRequestListView.as_view(), name="course-request-list"),
    path("course-requests/<uuid:request_id>/review/", CourseEnrollmentRequestReviewView.as_view(), name="course-request-review"),
]
