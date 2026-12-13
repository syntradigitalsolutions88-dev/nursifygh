import api from "./client"
import { loadOfflinePackQuestions, saveOfflineCoursePack } from "../utils/offlineExamPack"
import type {
    Course,
    CourseDetail,
    QuizAttemptResult,
    QuizSubmitRequest,
} from "../types/api"

export async function listCourses(): Promise<Course[]> {
    const { data } = await api.get<Course[]>("/academics/courses/")
    return data
}

export async function getCourse(id: string): Promise<CourseDetail> {
    const { data } = await api.get<CourseDetail>(`/academics/courses/${id}/`)
    return data
}

export async function submitQuiz(
    payload: QuizSubmitRequest,
): Promise<QuizAttemptResult> {
    const { data } = await api.post<QuizAttemptResult>(
        "/academics/quizzes/submit/",
        payload,
    )
    return data
}

export async function getQuizHistory(): Promise<QuizAttemptResult[]> {
    // Paginated on the backend; unwrap the `results` array
    const { data } = await api.get<{
        count: number
        results: QuizAttemptResult[]
    }>("/academics/quizzes/history/")
    return data.results
}

export async function getQuizAttempt(id: string): Promise<QuizAttemptResult> {
    try {
        const { data } = await api.get<QuizAttemptResult>(
            `/academics/quizzes/attempts/${id}/`,
        )
        return data
    } catch (err: any) {
        if (err?.response?.status === 404) {
            const attempts = await getQuizHistory()
            const found = attempts.find((a) => a.id === id)
            if (found) return found
        }
        throw err
    }
}

// ─── Smart quiz endpoint (unseen-first + review mode) ───────────

export interface SmartQuizOptions {
    mode?: string
    focusQuestion?: string
}

export interface SmartQuizResponse {
    questions: any[]
    total: number
    unseen_count: number
    seen_count: number
    missed_count?: number
}

export async function getSmartQuizQuestions(
    courseId: string,
    options?: SmartQuizOptions,
): Promise<SmartQuizResponse> {
    const params = new URLSearchParams()
    if (options?.mode) params.set("mode", options.mode)
    if (options?.focusQuestion) params.set("focus_question", options.focusQuestion)
    const query = params.toString()
    try {
        const { data } = await api.get<SmartQuizResponse>(
            `/academics/courses/${courseId}/questions/${query ? `?${query}` : ""}`,
        )
        if (Array.isArray(data?.questions) && data.questions.length > 0) {
            saveOfflineCoursePack({
                courseId,
                questions: data.questions,
            })
        }
        return data
    } catch (err: any) {
        const statusCode = err?.response?.status
        if (statusCode === 401 || statusCode === 403) {
            throw err
        }
        const cached = loadOfflinePackQuestions(courseId)
        if (cached.length > 0) {
            return {
                questions: cached,
                total: cached.length,
                unseen_count: cached.length,
                seen_count: 0,
            }
        }
        throw err
    }
}

// ─── Daily Review Queue endpoint ────────────────────────────────

export interface DailyReviewQueueItem {
    question_id: string
    course_id: string
    course_code: string
    course_title: string
    question_preview: string
    times_missed: number
}

export interface DailyReviewQueueResponse {
    due_count: number
    missed_questions_count: number
    due_flashcards_count: number
    streak_days: number
    recommended_course_id: string | null
    queue_items: DailyReviewQueueItem[]
}

export async function getDailyReviewQueue(limit = 10): Promise<DailyReviewQueueResponse> {
    const { data } = await api.get<DailyReviewQueueResponse>(
        `/academics/daily-review-queue/?limit=${limit}`,
    )
    return data
}

// ─── Legacy (kept for other pages that may still use it) ────────

export async function getQuizQuestions(courseId: string): Promise<any[]> {
    const course = await getCourse(courseId)
    return (course as any).questions ?? []
}

export type CoursePermissionStatus = "PENDING" | "APPROVED" | "REJECTED" | null

export interface CourseWithMeta extends Course {
    is_default?: boolean
    is_extra?: boolean
    is_hidden?: boolean
    is_same_program?: boolean
    peer_count?: number
}

export interface CatalogSearchCourse extends CourseWithMeta {
    is_added?: boolean
    same_program?: boolean
    instant_add?: boolean
    request_status?: CoursePermissionStatus
}

export interface SchoolCoursePreset {
    has_institution: boolean
    institution_label: string
    customizing_peer_count: number
    suggested_adds: CourseWithMeta[]
    suggested_hides: CourseWithMeta[]
    hidden_courses: CourseWithMeta[]
}

export async function searchCourses(q: string): Promise<CatalogSearchCourse[]> {
    const trimmed = q.trim()
    if (trimmed.length < 2) return []
    const { data } = await api.get<{ results: CatalogSearchCourse[]; query: string }>(
        `/academics/courses/search/?q=${encodeURIComponent(trimmed)}`,
    )
    return data.results ?? []
}

export async function browseMyProgramLevel(level: string): Promise<CatalogSearchCourse[]> {
    const { data } = await api.get<{ results: CatalogSearchCourse[] }>(
        `/academics/courses/search/?browse_level=${encodeURIComponent(level)}`,
    )
    return data.results ?? []
}

export async function requestCoursePermission(
    courseId: string,
    reason = "",
): Promise<{
    is_added: boolean
    is_hidden?: boolean
    instant?: boolean
    same_program?: boolean
    request_status: CoursePermissionStatus
    message?: string
}> {
    const { data } = await api.post(`/academics/courses/${courseId}/enroll/`, { reason })
    return data
}

export async function removeCourseFromMyCourses(
    courseId: string,
): Promise<{ course_id: string; is_added: boolean; is_hidden?: boolean; message?: string }> {
    const { data } = await api.delete(`/academics/courses/${courseId}/enroll/`)
    return data
}

export async function getSchoolCoursePreset(): Promise<SchoolCoursePreset> {
    const { data } = await api.get<SchoolCoursePreset>("/academics/school-course-preset/")
    return data
}

export async function applySchoolCoursePreset(): Promise<{
    institution_label: string
    added_count: number
    hidden_count: number
    message: string
}> {
    const { data } = await api.post("/academics/school-course-preset/apply/")
    return data
}

export async function submitMissingCourseRequest(payload: {
    course_title: string
    course_code?: string
    search_query?: string
}): Promise<{ id: string; course_title: string; status: string; message: string }> {
    const { data } = await api.post("/academics/missing-course-requests/", payload)
    return data
}
