export interface OfflineCoursePack {
    courseId: string
    courseCode: string
    courseTitle: string
    savedAt: string
    questionCount: number
    questions: unknown[]
}

const PACK_INDEX_KEY = "nursify_offline_packs_index_v1"
const PACK_DATA_PREFIX = "nursify_offline_pack_data_"

export function listOfflinePacks(): OfflineCoursePack[] {
    try {
        const raw = localStorage.getItem(PACK_INDEX_KEY)
        if (!raw) return []
        const list = JSON.parse(raw) as Omit<OfflineCoursePack, "questions">[]
        return Array.isArray(list)
            ? list.map((meta) => ({
                  ...meta,
                  questions: loadOfflinePackQuestions(meta.courseId),
              }))
            : []
    } catch {
        return []
    }
}

export function loadOfflinePackQuestions(courseId: string): unknown[] {
    try {
        const raw = localStorage.getItem(`${PACK_DATA_PREFIX}${courseId}`)
        if (!raw) return []
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) ? parsed : []
    } catch {
        return []
    }
}

export function saveOfflineCoursePack(params: {
    courseId: string
    courseCode?: string
    courseTitle?: string
    questions: unknown[]
}): void {
    if (!params.courseId || !Array.isArray(params.questions) || params.questions.length === 0) return
    try {
        localStorage.setItem(
            `${PACK_DATA_PREFIX}${params.courseId}`,
            JSON.stringify(params.questions)
        )
        const existing = listOfflinePacks().filter((p) => p.courseId !== params.courseId)
        const nextMeta = [
            {
                courseId: params.courseId,
                courseCode: params.courseCode || `COURSE-${params.courseId}`,
                courseTitle: params.courseTitle || "Downloaded Course Pack",
                savedAt: new Date().toISOString(),
                questionCount: params.questions.length,
            },
            ...existing.map(({ questions: _q, ...meta }) => meta),
        ]
        localStorage.setItem(PACK_INDEX_KEY, JSON.stringify(nextMeta))
    } catch {
        // Ignore quota limits cleanly
    }
}

export function removeOfflineCoursePack(courseId: string): void {
    try {
        localStorage.removeItem(`${PACK_DATA_PREFIX}${courseId}`)
        const existing = listOfflinePacks().filter((p) => p.courseId !== courseId)
        localStorage.setItem(
            PACK_INDEX_KEY,
            JSON.stringify(existing.map(({ questions: _q, ...meta }) => meta))
        )
    } catch {
        // Ignore
    }
}
