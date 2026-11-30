import api from "../api/client"

export type FlagReason = "Typo / Grammar" | "Ambiguous Answer Key" | "Duplicate Question" | "Out of NMC Syllabus"

export interface QuestionFlagItem {
    id: string
    questionId: string
    courseId: string
    questionText: string
    reason: FlagReason
    reportedBy: string
    createdAt: string
    status: "OPEN" | "RESOLVED" | "UNPUBLISHED"
}

const STORAGE_KEY = "nursify_question_flags_v1"

export function loadQuestionFlags(): QuestionFlagItem[] {
    try {
        const raw = localStorage.getItem(STORAGE_KEY)
        if (!raw) return []
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) ? parsed : []
    } catch {
        return []
    }
}

export function saveQuestionFlags(items: QuestionFlagItem[]): void {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    } catch {
        // Ignore storage quota errors
    }
}

export async function reportQuestionIssue(params: {
    questionId: string
    courseId: string
    questionText: string
    reason: FlagReason
    reportedBy?: string
}): Promise<QuestionFlagItem> {
    const newItem: QuestionFlagItem = {
        id: `flag-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        questionId: params.questionId,
        courseId: params.courseId,
        questionText: params.questionText,
        reason: params.reason,
        reportedBy: params.reportedBy || "Student",
        createdAt: new Date().toISOString(),
        status: "OPEN",
    }

    const existing = loadQuestionFlags()
    saveQuestionFlags([newItem, ...existing])

    try {
        await api.post("/academics/study-suite-sync/", {
            event_type: "FLAG_QUESTION",
            question_id: params.questionId,
            course_code: params.courseId,
            reason: params.reason,
            question_preview: params.questionText,
        })
    } catch {
        // Local queue already persisted for admin review
    }

    return newItem
}

export async function updateQuestionFlagStatus(
    flagId: string,
    questionId: string,
    status: "RESOLVED" | "UNPUBLISHED"
): Promise<QuestionFlagItem[]> {
    const updated = loadQuestionFlags().map((item) =>
        item.id === flagId ? { ...item, status } : item
    )
    saveQuestionFlags(updated)

    try {
        await api.post(`/academics/flags/${flagId}/triage/`, {
            question_id: questionId,
            action: status,
        })
    } catch {
        // Local state updated cleanly
    }

    return updated
}
