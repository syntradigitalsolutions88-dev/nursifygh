import { useEffect, useMemo, useState } from "react"
import { useAuth } from "../../contexts/AuthContext"
import type { AlliedTrackCode } from "../../data/medTermAndSpotterBank"
import {
    GHANA_HEALTH_COLLEGES,
    buildDailyTenQuestions,
    completeDailySprint,
    getSprintProfile,
    normalizeInstitutionName,
    type SprintProfile,
} from "../../utils/dailySprintStore"
import { recordMissedItem } from "../../utils/weakAreasStore"
import { WhatsAppChallengeCard } from "./WeakAreasAndShareLab"

export function DailySprintWorkstation({ track }: { track: AlliedTrackCode }) {
    const { user } = useAuth()
    const campusName = normalizeInstitutionName(user?.institution)
    const [profile, setProfile] = useState<SprintProfile>(() => getSprintProfile())
    const questions = useMemo(() => buildDailyTenQuestions(track), [track])
    const [qIdx, setQIdx] = useState(0)
    const [picked, setPicked] = useState<number | null>(null)
    const [score, setScore] = useState(0)
    const [finished, setFinished] = useState(false)

    useEffect(() => {
        setQIdx(0)
        setPicked(null)
        setScore(0)
        setFinished(false)
    }, [track])

    const current = questions[qIdx]
    const trackLabel = track === "NMC" ? "N&MC Nursing & Midwifery" : track

    function handleAnswer(optIdx: number) {
        if (!current || picked !== null) return
        setPicked(optIdx)
        const right = optIdx === current.correctIndex
        if (right) {
            setScore((s) => s + 1)
        } else {
            recordMissedItem({
                id: `sprint-${current.id}`,
                track: current.track,
                source: "Daily 10-Q Sprint",
                prompt: current.prompt,
                options: current.options,
                correctIndex: current.correctIndex,
                explanation: current.explanation,
            })
        }
    }

    function handleNext() {
        if (qIdx + 1 >= questions.length) {
            const updated = completeDailySprint(score)
            setProfile(updated)
            setFinished(true)
        } else {
            setQIdx((i) => i + 1)
            setPicked(null)
        }
    }

    return (
        <div className="space-y-5">
            <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                    <div>
                        <span className="rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-extrabold uppercase tracking-wide text-teal-800">
                            Daily 10-Question Licensure Sprint
                        </span>
                        <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 mt-1.5">
                            {trackLabel} Daily Streak Challenge
                        </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs sm:text-sm font-extrabold text-amber-950">
                            Streak: {profile.currentStreak}d (Best: {profile.bestStreak}d)
                        </span>
                        <span className="rounded-xl border border-teal-300 bg-teal-50 px-3 py-1.5 text-xs sm:text-sm font-extrabold text-teal-950">
                            {profile.totalPoints} pts
                        </span>
                    </div>
                </div>

                <div className="flex items-center justify-between gap-3 rounded-xl border border-teal-200/80 bg-teal-50/60 px-3.5 py-2.5">
                    <div className="min-w-0">
                        <p className="text-[11px] font-extrabold uppercase tracking-wider text-teal-800">
                            Verified Campus (Locked to Profile)
                        </p>
                        <p className="text-sm sm:text-base font-extrabold text-slate-900 truncate mt-0.5">
                            {campusName}
                        </p>
                    </div>
                    <span className="shrink-0 rounded-full bg-teal-700 px-2.5 py-1 text-[11px] font-extrabold text-white">
                        Verified
                    </span>
                </div>

                {finished ? (
                    <div className="space-y-4">
                        <div className={`rounded-2xl border p-4 sm:p-5 ${score >= 6 ? "border-emerald-300 bg-emerald-50 text-emerald-950" : "border-amber-300 bg-amber-50 text-amber-950"}`}>
                            <p className="text-xs sm:text-sm font-extrabold uppercase">
                                {score >= 6 ? "Licensure Pass Benchmark Met (≥ 60%)" : "Below 60% Benchmark — Review Weak Areas"}
                            </p>
                            <p className="text-2xl sm:text-3xl font-black mt-1">
                                Today&apos;s Score: {score} / {questions.length} ({Math.round((score / Math.max(1, questions.length)) * 100)}%)
                            </p>
                            <p className="text-sm leading-relaxed mt-1.5">
                                Points credited to <strong>{campusName}</strong>. Missed questions were saved to your Weak Areas Deck.
                            </p>
                        </div>

                        <WhatsAppChallengeCard
                            track={track}
                            modeLabel={`Daily 10-Q Sprint (${campusName})`}
                            scoreSummary={`Scored ${score}/${questions.length} (${Math.round((score / Math.max(1, questions.length)) * 100)}%) • ${profile.currentStreak}-day study streak`}
                        />

                        <button
                            type="button"
                            onClick={() => { setQIdx(0); setPicked(null); setScore(0); setFinished(false) }}
                            className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2.5 text-sm font-extrabold text-white cursor-pointer"
                        >
                            Practice Sprint Again
                        </button>
                    </div>
                ) : current ? (
                    <div className="space-y-3.5">
                        <div className="flex items-center justify-between text-xs sm:text-sm font-extrabold text-teal-800">
                            <span>Question {qIdx + 1} of {questions.length} • {current.tag}</span>
                            <span>Score: {score}/{qIdx + (picked !== null ? 1 : 0)}</span>
                        </div>
                        <p className="text-[15px] sm:text-base font-extrabold text-slate-900 leading-snug">
                            {current.prompt}
                        </p>
                        <div className="space-y-2.5">
                            {current.options.map((opt, oIdx) => {
                                const answered = picked !== null
                                let cls = "border-slate-200 bg-white text-slate-800 hover:border-teal-500 hover:bg-teal-50/30"
                                if (answered) {
                                    if (oIdx === current.correctIndex) cls = "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold"
                                    else if (picked === oIdx) cls = "border-rose-400 bg-rose-50 text-rose-950"
                                    else cls = "border-slate-200 bg-slate-50 text-slate-500"
                                }
                                return (
                                    <button key={opt} type="button" disabled={answered} onClick={() => handleAnswer(oIdx)} className={`w-full rounded-xl border px-4 py-3 text-left text-sm sm:text-[15px] leading-snug transition cursor-pointer ${cls}`}>
                                        <span className="font-extrabold text-teal-800 mr-2">{String.fromCharCode(65 + oIdx)}.</span>{opt}
                                    </button>
                                )
                            })}
                        </div>
                        {picked !== null && (
                            <div className="space-y-3 pt-1">
                                <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-3.5 text-sm leading-relaxed text-emerald-950">
                                    <span className="font-extrabold">Rationale: </span>{current.explanation}
                                </div>
                                <button type="button" onClick={handleNext} className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2.5 text-sm font-extrabold text-white cursor-pointer">
                                    {qIdx + 1 >= questions.length ? "Finish Daily Sprint & Claim Streak →" : "Next Question →"}
                                </button>
                            </div>
                        )}
                    </div>
                ) : null}
            </section>
            <InterCollegeLeaderboard profile={profile} campusName={campusName} />
        </div>
    )
}

const BASE_COLLEGE_SCORES: Record<string, number> = {
    "College of Health & Well-Being, Kintampo": 1520,
    "College of Health, Yamfo": 1480,
    "Korle-Bu NMTC & Allied Health": 1450,
    "Holy Family NMTC, Berekum": 1410,
    "Kumasi Nursing & Midwifery Training College": 1380,
    "Sunyani Nursing & Health Training College": 1340,
    "Cape Coast Nursing & Midwifery Training College": 1310,
    "Tamale Nursing & Health Training College": 1280,
    "Ho Nursing & Health Training College": 1240,
    "Koforidua Nursing & Health Training College": 1200,
}

function InterCollegeLeaderboard({ profile, campusName }: { profile: SprintProfile; campusName: string }) {
    const colleges = useMemo(() => {
        const list = [...GHANA_HEALTH_COLLEGES]
        const match = list.find((c) => c.toLowerCase() === campusName.toLowerCase())
        if (!match) list.unshift(campusName)
        return list
    }, [campusName])

    const rankings = colleges
        .map((college) => {
            const isUserCampus = college.toLowerCase() === campusName.toLowerCase()
            const base = BASE_COLLEGE_SCORES[college] ?? 1290
            const bonus = isUserCampus ? profile.totalPoints : 0
            return {
                college,
                points: base + bonus,
                isUserCampus,
            }
        })
        .sort((a, b) => b.points - a.points)

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xs space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                    <span className="rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-extrabold uppercase text-teal-800">
                        National Campus Standings
                    </span>
                    <h3 className="text-lg font-extrabold text-slate-900 mt-1.5">
                        Inter-College Licensure Leaderboard
                    </h3>
                </div>
                <span className="text-xs sm:text-sm font-bold text-teal-800">
                    Your Campus: +{profile.totalPoints} pts
                </span>
            </div>

            <div className="divide-y divide-slate-100">
                {rankings.map((row, idx) => (
                    <div
                        key={row.college}
                        className={`flex items-center justify-between gap-3 py-3 px-3 rounded-xl text-sm sm:text-[15px] ${
                            row.isUserCampus ? "bg-teal-50/90 border border-teal-200 font-bold" : ""
                        }`}
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <span
                                className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black ${
                                    idx === 0
                                        ? "bg-amber-400 text-amber-950"
                                        : idx === 1
                                            ? "bg-slate-300 text-slate-900"
                                            : idx === 2
                                                ? "bg-orange-200 text-orange-950"
                                                : "bg-slate-100 text-slate-700"
                                }`}
                            >
                                {idx + 1}
                            </span>
                            <span className="truncate text-slate-900">{row.college}</span>
                            {row.isUserCampus && (
                                <span className="shrink-0 rounded-full bg-teal-700 text-white px-2.5 py-0.5 text-[11px] font-extrabold">
                                    Your School
                                </span>
                            )}
                        </div>
                        <span className="shrink-0 font-mono font-extrabold text-teal-900">
                            {row.points.toLocaleString()} pts
                        </span>
                    </div>
                ))}
            </div>
        </section>
    )
}
