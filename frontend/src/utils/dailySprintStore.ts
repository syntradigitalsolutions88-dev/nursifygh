import { ALLIED_PRACTICAL_STATIONS } from "../data/alliedPracticalBank"
import { RAPID_SPOTTER_ITEMS, type AlliedTrackCode } from "../data/medTermAndSpotterBank"

export interface SprintQuestion {
    id: string
    track: AlliedTrackCode
    tag: string
    prompt: string
    options: string[]
    correctIndex: number
    explanation: string
}

export interface SprintProfile {
    college: string
    currentStreak: number
    bestStreak: number
    lastCompletedDate: string | null
    todayScore: number | null
    totalPoints: number
}

export const GHANA_HEALTH_COLLEGES = [
    "College of Health, Yamfo",
    "College of Health & Well-Being, Kintampo",
    "Korle-Bu Allied Health & Nursing Training",
    "Sunyani Nursing & Health Training College",
    "Ho College of Health",
    "Tamale College of Health",
    "Cape Coast Nursing & Health Training",
    "Holy Family NMTC, Berekum",
    "Koforidua Health Training College",
    "Bolgatanga Health Training College",
]

const SPRINT_KEY = "nursifygh_daily_sprint_v1"

export function getTodayUtcKey(): string {
    return new Date().toISOString().slice(0, 10)
}

export function getSprintProfile(): SprintProfile {
    const today = getTodayUtcKey()
    const fallback: SprintProfile = {
        college: GHANA_HEALTH_COLLEGES[0],
        currentStreak: 0,
        bestStreak: 0,
        lastCompletedDate: null,
        todayScore: null,
        totalPoints: 0,
    }
    try {
        const raw = window.localStorage.getItem(SPRINT_KEY)
        if (!raw) return fallback
        const parsed = { ...fallback, ...JSON.parse(raw) } as SprintProfile
        if (parsed.lastCompletedDate !== today) {
            parsed.todayScore = null
            if (parsed.lastCompletedDate) {
                const diffDays = Math.floor((Date.parse(today) - Date.parse(parsed.lastCompletedDate)) / 86400000)
                if (diffDays > 1) parsed.currentStreak = 0
            }
        }
        return parsed
    } catch {
        return fallback
    }
}

export function saveSprintCollege(college: string): SprintProfile {
    const cur = getSprintProfile()
    const next = { ...cur, college }
    window.localStorage.setItem(SPRINT_KEY, JSON.stringify(next))
    return next
}

export function completeDailySprint(score: number): SprintProfile {
    const today = getTodayUtcKey()
    const cur = getSprintProfile()
    const alreadyDoneToday = cur.lastCompletedDate === today
    const nextStreak = alreadyDoneToday ? Math.max(1, cur.currentStreak) : cur.currentStreak + 1
    const earned = alreadyDoneToday ? 0 : score * 10 + nextStreak * 5
    const next: SprintProfile = {
        ...cur,
        currentStreak: nextStreak,
        bestStreak: Math.max(cur.bestStreak, nextStreak),
        lastCompletedDate: today,
        todayScore: alreadyDoneToday ? Math.max(cur.todayScore ?? 0, score) : score,
        totalPoints: cur.totalPoints + earned,
    }
    window.localStorage.setItem(SPRINT_KEY, JSON.stringify(next))
    return next
}

export function buildDailyTenQuestions(track: AlliedTrackCode): SprintQuestion[] {
    const seed = getTodayUtcKey().split("-").reduce((acc, n) => acc + Number(n), 0) + track.charCodeAt(0)
    const pool: SprintQuestion[] = []

    for (const spot of RAPID_SPOTTER_ITEMS) {
        pool.push({
            id: `sp-${spot.id}`,
            track: spot.track,
            tag: `${spot.track} • Rapid Spotter`,
            prompt: `${spot.title}: ${spot.question}`,
            options: spot.options,
            correctIndex: spot.correctIndex,
            explanation: spot.explanation,
        })
    }
    for (const st of ALLIED_PRACTICAL_STATIONS) {
        for (const step of st.steps) {
            pool.push({
                id: `os-${step.id}`,
                track: st.track,
                tag: `${st.track} • Practical OSCE`,
                prompt: step.prompt,
                options: step.options,
                correctIndex: step.correctIndex,
                explanation: step.rationale,
            })
        }
    }

    const trackItems = pool.filter((q) => q.track === track)
    const otherItems = pool.filter((q) => q.track !== track)
    const rotate = (arr: SprintQuestion[]) =>
        arr.length === 0 ? [] : arr.map((_, i) => arr[(seed + i) % arr.length])
    const prioritized = [...rotate(trackItems), ...rotate(otherItems)]
    return prioritized.slice(0, Math.min(10, prioritized.length))
}
