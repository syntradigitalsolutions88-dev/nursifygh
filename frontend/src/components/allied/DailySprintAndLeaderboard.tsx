import { useEffect, useMemo, useState } from "react"
import type { AlliedTrackCode } from "../../data/medTermAndSpotterBank"
import {
    GHANA_HEALTH_COLLEGES,
    buildDailyTenQuestions,
    completeDailySprint,
    getSprintProfile,
    saveSprintCollege,
    type SprintProfile,
} from "../../utils/dailySprintStore"
import { recordMissedItem } from "../../utils/weakAreasStore"
import { WhatsAppChallengeCard } from "./WeakAreasAndShareLab"

export function DailySprintWorkstation({ track }: { track: AlliedTrackCode }) {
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
                        <span className="rounded-full bg-amber-50 border border-amber-300 px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-amber-900">
                            Daily 10-Question Licensure Sprint
                        </span>
                        <h2 className="text-lg font-extrabold text-slate-900 mt-1">
                            {track} Daily Streak &amp; Campus Rep Challenge
                        </h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-extrabold text-amber-950">
                            Streak: {profile.currentStreak}d (Best: {profile.bestStreak}d)
                        </span>
                        <span className="rounded-xl border border-teal-300 bg-teal-50 px-3 py-1.5 text-xs font-extrabold text-teal-950">
                            Points: {profile.totalPoints} pts
                        </span>
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                    <label htmlFor="college-select" className="text-xs font-extrabold text-slate-800">
                        Representing Institution:
                    </label>
                    <select
                        id="college-select"
                        value={profile.college}
                        onChange={(e) => setProfile(saveSprintCollege(e.target.value))}
                        className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-900 focus:border-teal-600 focus:outline-none"
                    >
                        {GHANA_HEALTH_COLLEGES.map((col) => (
                            <option key={col} value={col}>{col}</option>
                        ))}
                    </select>
                </div>

                {finished ? (
                    <div className="space-y-4">
                        <div className={`rounded-2xl border p-4 ${score >= 6 ? "border-emerald-300 bg-emerald-50 text-emerald-950" : "border-amber-300 bg-amber-50 text-amber-950"}`}>
                            <p className="text-xs font-extrabold uppercase">
                                {score >= 6 ? "Licensure Pass Benchmark Met (≥ 60%)" : "Below 60% Licensure Benchmark — Review Weak Areas"}
                            </p>
                            <p className="text-2xl font-black mt-1">
                                Today&apos;s Sprint Score: {score} / {questions.length} ({Math.round((score / Math.max(1, questions.length)) * 100)}%)
                            </p>
                            <p className="text-xs mt-1">
                                Points credited to <strong>{profile.college}</strong>. Missed items were saved to your Weak Areas Notebook.
                            </p>
                        </div>

                        <WhatsAppChallengeCard
                            track={track}
                            modeLabel={`Daily 10-Q Sprint (${profile.college})`}
                            scoreSummary={`Scored ${score}/${questions.length} (${Math.round((score / Math.max(1, questions.length)) * 100)}%) • ${profile.currentStreak}-day study streak`}
                        />

                        <button
                            type="button"
                            onClick={() => { setQIdx(0); setPicked(null); setScore(0); setFinished(false) }}
                            className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                        >
                            Practice Sprint Again
                        </button>
                    </div>
                ) : current ? (
                    <div className="space-y-3">
                        <div className="flex items-center justify-between text-xs font-extrabold text-slate-600">
                            <span>Question {qIdx + 1} of {questions.length} • {current.tag}</span>
                            <span>Running Score: {score}/{qIdx + (picked !== null ? 1 : 0)}</span>
                        </div>
                        <p className="text-sm sm:text-base font-extrabold text-slate-900">{current.prompt}</p>
                        <div className="space-y-2">
                            {current.options.map((opt, oIdx) => {
                                const answered = picked !== null
                                let cls = "border-slate-200 bg-white text-slate-800 hover:border-teal-500"
                                if (answered) {
                                    if (oIdx === current.correctIndex) cls = "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold"
                                    else if (picked === oIdx) cls = "border-rose-400 bg-rose-50 text-rose-950"
                                    else cls = "border-slate-200 bg-slate-50 text-slate-500"
                                }
                                return (
                                    <button key={opt} type="button" disabled={answered} onClick={() => handleAnswer(oIdx)} className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition cursor-pointer ${cls}`}>
                                        <span className="font-extrabold mr-2">{String.fromCharCode(65 + oIdx)}.</span>{opt}
                                    </button>
                                )
                            })}
                        </div>
                        {picked !== null && (
                            <div className="space-y-3">
                                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800">
                                    <span className="font-extrabold">Rationale: </span>{current.explanation}
                                </div>
                                <button type="button" onClick={handleNext} className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-xs font-extrabold text-white cursor-pointer">
                                    {qIdx + 1 >= questions.length ? "Finish Daily Sprint & Claim Streak →" : "Next Question →"}
                                </button>
                            </div>
                        )}
                    </div>
                ) : null}
            </section>
            <InterCollegeLeaderboard profile={profile} />
        </div>
    )
}

const BASE_COLLEGE_SCORES: Record<string, number> = {
    "College of Health, Yamfo": 1480,
    "College of Health & Well-Being, Kintampo": 1520,
    "Korle-Bu Allied Health & Nursing Training": 1450,
    "Sunyani Nursing & Health Training College": 1390,
    "Ho College of Health": 1340,
    "Tamale College of Health": 1310,
    "Cape Coast Nursing & Health Training": 1280,
    "Holy Family NMTC, Berekum": 1260,
    "Koforidua Health Training College": 1210,
    "Bolgatanga Health Training College": 1180,
}

function InterCollegeLeaderboard({ profile }: { profile: SprintProfile }) {
    const rankings = GHANA_HEALTH_COLLEGES.map((college) => {
        const base = BASE_COLLEGE_SCORES[college] ?? 1200
        const bonus = college === profile.college ? profile.totalPoints : 0
        return {
            college,
            points: base + bonus,
            isUserCampus: college === profile.college,
        }
    }).sort((a, b) => b.points - a.points)

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xs space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                    <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-teal-800">
                        National Campus Standings
                    </span>
                    <h3 className="text-base sm:text-lg font-extrabold text-slate-900 mt-1">
                        Inter-College Licensure Readiness Leaderboard
                    </h3>
                </div>
                <span className="text-xs font-bold text-slate-500">
                    Your Campus Contribution: +{profile.totalPoints} pts
                </span>
            </div>

            <div className="divide-y divide-slate-100">
                {rankings.map((row, idx) => (
                    <div
                        key={row.college}
                        className={`flex items-center justify-between gap-3 py-2.5 px-3 rounded-xl text-xs sm:text-sm ${
                            row.isUserCampus ? "bg-teal-50/90 border border-teal-200 font-bold" : ""
                        }`}
                    >
                        <div className="flex items-center gap-3 min-w-0">
                            <span
                                className={`inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-black ${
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
                                <span className="shrink-0 rounded-full bg-teal-700 text-white px-2 py-0.5 text-[10px] font-extrabold">
                                    Your Campus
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
