import type { AlliedTrackCode } from "../data/medTermAndSpotterBank"

export interface WeakAreaItem {
    id: string
    track: AlliedTrackCode
    source: "60s Spotter" | "Med Term Blitz" | "Daily 10-Q Sprint"
    prompt: string
    options: string[]
    correctIndex: number
    explanation: string
    streakToGraduate: number
    missedAt: string
}

const STORAGE_KEY = "nursifygh_weak_areas_v1"

export function getWeakAreas(): WeakAreaItem[] {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY)
        if (!raw) return []
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) ? parsed : []
    } catch {
        return []
    }
}

function saveWeakAreas(items: WeakAreaItem[]) {
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
        window.dispatchEvent(new Event("nursify-weak-areas-updated"))
    } catch {
        // ignore storage quota errors
    }
}

export function recordMissedItem(item: Omit<WeakAreaItem, "streakToGraduate" | "missedAt">) {
    const items = getWeakAreas()
    const existingIdx = items.findIndex((x) => x.id === item.id)
    const entry: WeakAreaItem = {
        ...item,
        streakToGraduate: 0,
        missedAt: new Date().toISOString(),
    }
    if (existingIdx >= 0) items[existingIdx] = entry
    else items.unshift(entry)
    saveWeakAreas(items)
}

export function recordReviewAttempt(id: string, isCorrect: boolean): { graduated: boolean; items: WeakAreaItem[] } {
    const items = getWeakAreas()
    const idx = items.findIndex((x) => x.id === id)
    if (idx < 0) return { graduated: false, items }
    if (isCorrect) {
        const nextStreak = items[idx].streakToGraduate + 1
        if (nextStreak >= 2) {
            const remaining = items.filter((x) => x.id !== id)
            saveWeakAreas(remaining)
            return { graduated: true, items: remaining }
        }
        items[idx] = { ...items[idx], streakToGraduate: nextStreak }
        saveWeakAreas(items)
        return { graduated: false, items }
    }
    items[idx] = { ...items[idx], streakToGraduate: 0 }
    saveWeakAreas(items)
    return { graduated: false, items }
}

export function buildWhatsAppChallenge(params: { track: string; modeLabel: string; scoreSummary: string }) {
    const shareUrl = window.location.origin
    const message =
        `NursifyGH Licensure Challenge (${params.track})\n` +
        `Mode: ${params.modeLabel}\n` +
        `Result: ${params.scoreSummary}\n\n` +
        `Think you can beat my score before exams? Try it free on NursifyGH: ${shareUrl}`
    return {
        message,
        url: `https://wa.me/?text=${encodeURIComponent(message)}`,
    }
}
