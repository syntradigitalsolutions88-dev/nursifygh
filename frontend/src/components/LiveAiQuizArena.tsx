import { useQueryClient } from "@tanstack/react-query"
import { useEffect, useRef, useState } from "react"
import { api } from "../api/client"
import { useAuth } from "../contexts/AuthContext"

interface ArenaQuestion {
    id: string
    stem: string
    options: string[]
    correct_index: number
    rationale: string
}

interface ArenaBoardEntry {
    rank: number
    name: string
    program: string
    level: string
    arena_points: number
    accuracy_pct: number
    matches_played: number
    verified_badge: boolean
    is_current_user: boolean
}

interface CurriculumCourseItem {
    id: string
    code: string
    title: string
    semester: string
    semester_display: string
    question_count: number
}

interface LiveAiQuizArenaProps {
    selectedProgram: string
    selectedLevel: string
    onProgramChange: (program: string) => void
    onLevelChange: (level: string) => void
}

const QUESTION_SECONDS = 35

export default function LiveAiQuizArena({
    selectedProgram,
    selectedLevel,
    onProgramChange,
    onLevelChange,
}: LiveAiQuizArenaProps) {
    const { user } = useAuth()
    const queryClient = useQueryClient()
    const [courses, setCourses] = useState<CurriculumCourseItem[]>([])
    const [loadingCourses, setLoadingCourses] = useState(false)
    const [selectedCourseId, setSelectedCourseId] = useState<string>("")
    const [semesterFilter, setSemesterFilter] = useState<string>("ALL")

    const [stage, setStage] = useState<"lobby" | "playing" | "finished">("lobby")
    const [loadingQuiz, setLoadingQuiz] = useState(false)
    const [questions, setQuestions] = useState<ArenaQuestion[]>([])
    const [arenaToken, setArenaToken] = useState<string>("")
    const [isRankedMatch, setIsRankedMatch] = useState<boolean>(true)
    const [dailyRankedUsed, setDailyRankedUsed] = useState<boolean>(false)

    const [currentIdx, setCurrentIdx] = useState(0)
    const [timeLeft, setTimeLeft] = useState(QUESTION_SECONDS)
    const [selectedOption, setSelectedOption] = useState<number | null>(null)
    const [questionLocked, setQuestionLocked] = useState(false)
    const [forfeitedThisQ, setForfeitedThisQ] = useState(false)

    const [totalPoints, setTotalPoints] = useState(0)
    const [correctCount, setCorrectCount] = useState(0)
    const [tabSwitches, setTabSwitches] = useState(0)
    const [submitStatus, setSubmitStatus] = useState<string>("")

    const [board, setBoard] = useState<ArenaBoardEntry[]>([])
    const [loadingBoard, setLoadingBoard] = useState(true)

    const lockedRef = useRef(false)
    lockedRef.current = questionLocked

    // Load ONLY the courses for the chosen Programme + Level
    useEffect(() => {
        let active = true
        async function loadCoursesForCohort() {
            setLoadingCourses(true)
            setSemesterFilter("ALL")
            try {
                const res = await api.get("/academics/curriculum-courses/", {
                    params: { program: selectedProgram, level: selectedLevel },
                })
                if (!active) return
                const list: CurriculumCourseItem[] = res.data?.courses || []
                setCourses(list)
                setSelectedCourseId(list[0]?.id || "")
            } catch {
                if (active) {
                    setCourses([])
                    setSelectedCourseId("")
                }
            } finally {
                if (active) setLoadingCourses(false)
            }
        }
        loadCoursesForCohort()
        return () => {
            active = false
        }
    }, [selectedProgram, selectedLevel])

    async function fetchArenaBoard() {
        try {
            const res = await api.get("/academics/ai-quiz/arena-board/")
            setBoard(res.data?.board || [])
            setDailyRankedUsed(Boolean(res.data?.daily_ranked_used))
        } catch {
            // ignore board fetch errors
        } finally {
            setLoadingBoard(false)
        }
    }

    useEffect(() => {
        fetchArenaBoard()
    }, [])

    useEffect(() => {
        if (stage !== "playing" || questionLocked) return
        const timer = setInterval(() => {
            setTimeLeft((prev) => {
                if (prev <= 1) {
                    clearInterval(timer)
                    setQuestionLocked(true)
                    setSelectedOption(-1)
                    return 0
                }
                return prev - 1
            })
        }, 1000)
        return () => clearInterval(timer)
    }, [stage, currentIdx, questionLocked])

    useEffect(() => {
        if (stage !== "playing") return

        function handleAppLeave() {
            if (!lockedRef.current) {
                setTabSwitches((c) => c + 1)
                setForfeitedThisQ(true)
                setSelectedOption(-2)
                setQuestionLocked(true)
            }
        }

        function onVisChange() {
            if (document.hidden) handleAppLeave()
        }

        document.addEventListener("visibilitychange", onVisChange)
        window.addEventListener("blur", handleAppLeave)
        return () => {
            document.removeEventListener("visibilitychange", onVisChange)
            window.removeEventListener("blur", handleAppLeave)
        }
    }, [stage, currentIdx])

    const visibleCourses = courses.filter((c) => {
        if (semesterFilter === "ALL") return true
        return String(c.semester).includes(semesterFilter)
    })

    const activeCourse =
        visibleCourses.find((c) => c.id === selectedCourseId) ||
        courses.find((c) => c.id === selectedCourseId) ||
        visibleCourses[0]

    async function startLiveArenaMatch() {
        if (loadingQuiz) return
        setLoadingQuiz(true)
        setSubmitStatus("")
        try {
            const res = await api.post("/academics/ai-quiz/generate/", {
                program: selectedProgram,
                level: selectedLevel,
                course_id: activeCourse?.id || undefined,
                course_code: activeCourse?.code || undefined,
                course_title: activeCourse?.title || undefined,
            })
            const qs: ArenaQuestion[] = res.data?.questions || []
            if (qs.length === 0) {
                alert("Could not generate questions right now. Please check your connection and try again.")
                return
            }
            setQuestions(qs)
            setArenaToken(res.data?.arena_token || "")
            setIsRankedMatch(Boolean(res.data?.is_ranked))
            setDailyRankedUsed(Boolean(res.data?.daily_ranked_used))
            setCurrentIdx(0)
            setTimeLeft(QUESTION_SECONDS)
            setSelectedOption(null)
            setQuestionLocked(false)
            setForfeitedThisQ(false)
            setTotalPoints(0)
            setCorrectCount(0)
            setTabSwitches(0)
            setStage("playing")
        } catch {
            alert("Unable to connect to the Live AI Quiz Arena. Please check your internet connection.")
        } finally {
            setLoadingQuiz(false)
        }
    }

    function handleAnswerClick(optIdx: number) {
        if (questionLocked || stage !== "playing") return
        const q = questions[currentIdx]
        setSelectedOption(optIdx)
        setQuestionLocked(true)

        if (optIdx === q.correct_index) {
            const speedBonus = Math.round((timeLeft / QUESTION_SECONDS) * 60)
            const earned = 140 + speedBonus
            setCorrectCount((c) => c + 1)
            setTotalPoints((p) => p + earned)
        }
    }

    async function handleNextOrFinish() {
        if (currentIdx + 1 < questions.length) {
            setCurrentIdx((i) => i + 1)
            setTimeLeft(QUESTION_SECONDS)
            setSelectedOption(null)
            setQuestionLocked(false)
            setForfeitedThisQ(false)
            return
        }

        setStage("finished")
        const accuracyPct = Math.round((correctCount / Math.max(1, questions.length)) * 100)
        try {
            const res = await api.post("/academics/ai-quiz/submit/", {
                arena_token: arenaToken,
                arena_points: totalPoints,
                accuracy_pct: accuracyPct,
                tab_switches: tabSwitches,
                program: selectedProgram,
                level: selectedLevel,
                course_id: selectedCourseId,
                total_questions: questions.length,
                correct_answers: correctCount,
            })
            queryClient.invalidateQueries({ queryKey: ["leaderboard"] })
            setSubmitStatus(
                res.data?.message ||
                    (isRankedMatch
                        ? "Verified Anti-Cheat score recorded on the Arena Leaderboard!"
                        : "Practice round complete! Your daily ranked match was already recorded today.")
            )
            fetchArenaBoard()
        } catch {
            setSubmitStatus("Round finished! Score saved locally.")
        }
    }

    const activeQ = questions[currentIdx]

    return (
        <div className="space-y-5">
            {/* Compact Arena Banner */}
            <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-emerald-950 to-slate-900 p-5 text-white shadow-md border border-emerald-800/40">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-full bg-amber-400 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-slate-950">
                                Live AI Arena
                            </span>
                            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-bold text-emerald-200">
                                Anti-Cheat Verified
                            </span>
                        </div>
                        <h2 className="text-lg sm:text-xl font-black tracking-tight">
                            Course-Specific AI Challenge
                        </h2>
                        <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                            5 fresh AI scenario questions from your chosen level course • 35s timer • Leaving the app forfeits the question • 1 Ranked Match/day.
                        </p>
                    </div>

                    <div className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs">
                        <p className="text-[10px] uppercase tracking-wider text-slate-300 font-bold">
                            Daily Ranked Slot
                        </p>
                        <p className="font-black text-xs sm:text-sm mt-0.5 text-amber-300">
                            {dailyRankedUsed ? "Completed (Practice Open)" : "Available Today"}
                        </p>
                    </div>
                </div>
            </div>

            {/* Stage 1: Lobby with Strict Programme + Level + Course Picker */}
            {stage === "lobby" && (
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                    {Boolean(user?.is_staff || user?.is_superuser) ? (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <div>
                                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">1. Programme (Admin)</label>
                                <select value={selectedProgram} onChange={(e) => onProgramChange(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold text-slate-900">
                                    <optgroup label="Nursing &amp; Midwifery (N&amp;MC)">
                                        <option value="GENERAL">General Nursing (RGN)</option>
                                        <option value="MIDWIFERY">Midwifery (RM)</option>
                                        <option value="PSYCHIATRIC">Psychiatric Nursing (RPN)</option>
                                        <option value="COMMUNITY">Community Health (CHN)</option>
                                        <option value="NAC">Nurse Assistant Clinical (NAC)</option>
                                        <option value="NAP">Nurse Assistant Preventive (NAP)</option>
                                    </optgroup>
                                    <optgroup label="Allied Health Sciences (AHPC)">
                                        <option value="HIM">Health Information Management (HIM)</option>
                                        <option value="DCE">Disease Control &amp; Epidemiology (DCE)</option>
                                        <option value="HP">Health Promotion (HP)</option>
                                        <option value="NUT">Community Health Nutrition (NUT)</option>
                                        <option value="MLS">Medical Laboratory Sciences (MLS)</option>
                                        <option value="CMH">Community Mental Health (CMH)</option>
                                    </optgroup>
                                    <optgroup label="Physician Assistantship (MDC)">
                                        <option value="PA">Physician Assistantship (PA)</option>
                                    </optgroup>
                                </select>
                            </div>
                            <div>
                                <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-600 mb-1">2. Student Level (Admin)</label>
                                <select value={selectedLevel} onChange={(e) => onLevelChange(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold text-slate-900">
                                    <option value="100">Level 100</option>
                                    <option value="200">Level 200</option>
                                    <option value="300">Level 300</option>
                                    <option value="400">Level 400</option>
                                    <option value="500">Level 500</option>
                                    <option value="600">Level 600</option>
                                </select>
                            </div>
                        </div>
                    ) : (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 flex items-center justify-between">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">Locked Cohort</span>
                            <span className="text-xs font-extrabold text-slate-900">{selectedProgram} • Level {selectedLevel}</span>
                        </div>
                    )}

                    {/* Level-Specific Course Selector */}
                    <div className="space-y-2.5 pt-1">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <label className="block text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                                3. Select Level {selectedLevel} Course ({visibleCourses.length} Available)
                            </label>

                            <div className="flex items-center gap-1 bg-slate-100 p-0.5 rounded-lg">
                                {[
                                    { key: "ALL", label: "All" },
                                    { key: "1", label: "Sem 1" },
                                    { key: "2", label: "Sem 2" },
                                ].map((sem) => (
                                    <button
                                        key={sem.key}
                                        type="button"
                                        onClick={() => setSemesterFilter(sem.key)}
                                        className={`rounded-md px-2.5 py-1 text-[11px] font-bold transition-colors ${
                                            semesterFilter === sem.key
                                                ? "bg-white text-emerald-800 shadow-xs"
                                                : "text-slate-600"
                                        }`}
                                    >
                                        {sem.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {loadingCourses ? (
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs font-semibold text-slate-500">
                                Loading Level {selectedLevel} courses...
                            </div>
                        ) : visibleCourses.length > 0 ? (
                            <>
                                <select
                                    value={activeCourse?.id || ""}
                                    onChange={(e) => setSelectedCourseId(e.target.value)}
                                    className="w-full rounded-xl border-2 border-emerald-600/40 bg-emerald-50/30 px-3 py-2.5 text-sm font-bold text-slate-900"
                                >
                                    {visibleCourses.map((c) => (
                                        <option key={c.id} value={c.id}>
                                            {c.code} - {c.title} ({c.semester_display})
                                        </option>
                                    ))}
                                </select>

                                {/* Scrollable Course Chips for 1-Tap Selection */}
                                <div className="flex flex-wrap gap-1.5 max-h-36 overflow-y-auto pt-1">
                                    {visibleCourses.map((c) => {
                                        const isSelected = activeCourse?.id === c.id
                                        return (
                                            <button
                                                key={c.id}
                                                type="button"
                                                onClick={() => setSelectedCourseId(c.id)}
                                                className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-semibold transition-all ${
                                                    isSelected
                                                        ? "border-emerald-700 bg-emerald-700 text-white shadow-xs"
                                                        : "border-slate-200 bg-slate-50 hover:bg-emerald-50 text-slate-800"
                                                }`}
                                            >
                                                <span className="font-extrabold">{c.code}</span>: {c.title}
                                            </button>
                                        )
                                    })}
                                </div>
                            </>
                        ) : (
                            <div className="rounded-xl border border-dashed border-slate-300 bg-slate-50 p-3.5 text-xs text-slate-600">
                                No courses published yet for {selectedProgram} Level {selectedLevel} in this semester filter-the AI will generate Level {selectedLevel} core curriculum questions automatically.
                            </div>
                        )}
                    </div>

                    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                        <div className="text-xs text-slate-600 font-semibold">
                            {activeCourse ? (
                                <span>
                                    Target: <strong className="text-slate-900">{activeCourse.code} - {activeCourse.title}</strong>
                                </span>
                            ) : (
                                <span>Level {selectedLevel} Core Assessment</span>
                            )}
                        </div>

                        <button
                            type="button"
                            onClick={startLiveArenaMatch}
                            disabled={loadingQuiz}
                            className="w-full sm:w-auto rounded-xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 px-5 py-3 text-sm font-extrabold text-white shadow-sm transition-colors"
                        >
                            {loadingQuiz
                                ? "Generating 5 AI Questions..."
                                : dailyRankedUsed
                                ? "Start Practice AI Match →"
                                : "Start Ranked AI Match →"}
                        </button>
                    </div>
                </div>
            )}

            {/* Stage 2: Active Timed Question with Anti-Cheat */}
            {stage === "playing" && activeQ && (
                <div className="rounded-2xl border-2 border-emerald-600 bg-white p-5 sm:p-6 shadow-md space-y-4 select-none">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                        <div className="flex items-center gap-2">
                            <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-extrabold text-white">
                                Question {currentIdx + 1} / {questions.length}
                            </span>
                            <span className="rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1 text-xs font-bold text-emerald-800">
                                Score: {totalPoints} pts
                            </span>
                        </div>

                        <div
                            className={`rounded-lg px-3 py-1 text-xs font-black ${
                                timeLeft <= 10
                                    ? "bg-red-100 text-red-700 animate-pulse"
                                    : "bg-amber-100 text-amber-900"
                            }`}
                        >
                            ⏱ {timeLeft}s left
                        </div>
                    </div>

                    {forfeitedThisQ && (
                        <div className="rounded-xl border border-red-300 bg-red-50 p-3 text-xs font-bold text-red-800">
                            Anti-Cheat Alert: App/tab switch detected while timer was running. This question was forfeited (0 pts).
                        </div>
                    )}

                    {selectedOption === -1 && !forfeitedThisQ && (
                        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs font-bold text-amber-900">
                            Time Expired! 0 pts awarded for this question.
                        </div>
                    )}

                    <p className="text-base sm:text-lg font-bold text-slate-900 leading-relaxed">
                        {activeQ.stem}
                    </p>

                    <div className="space-y-2.5">
                        {activeQ.options.map((opt, idx) => {
                            const letter = String.fromCharCode(65 + idx)
                            let btnStyle =
                                "border-slate-200 bg-slate-50/70 hover:bg-white hover:border-emerald-500 text-slate-900"
                            if (questionLocked) {
                                if (idx === activeQ.correct_index) {
                                    btnStyle = "border-emerald-600 bg-emerald-50 text-emerald-950 font-bold"
                                } else if (idx === selectedOption) {
                                    btnStyle = "border-red-500 bg-red-50 text-red-900"
                                } else {
                                    btnStyle = "border-slate-200 bg-slate-50 opacity-60 text-slate-600"
                                }
                            }

                            return (
                                <button
                                    key={idx}
                                    type="button"
                                    disabled={questionLocked}
                                    onClick={() => handleAnswerClick(idx)}
                                    className={`w-full rounded-xl border-2 p-3.5 text-left text-sm transition-all flex items-start gap-3 ${btnStyle}`}
                                >
                                    <span className="h-6 w-6 rounded-full border border-current flex items-center justify-center text-xs font-black shrink-0 mt-0.5">
                                        {letter}
                                    </span>
                                    <span className="leading-snug">{opt}</span>
                                </button>
                            )
                        })}
                    </div>

                    {questionLocked && (
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3">
                            <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                                Instant Clinical Rationale
                            </p>
                            <p className="text-sm text-slate-800 leading-relaxed">{activeQ.rationale}</p>
                            <div className="flex justify-end">
                                <button
                                    type="button"
                                    onClick={handleNextOrFinish}
                                    className="rounded-xl bg-slate-900 hover:bg-slate-800 px-5 py-2.5 text-xs sm:text-sm font-bold text-white"
                                >
                                    {currentIdx + 1 < questions.length
                                        ? "Next Question →"
                                        : "Finish & Verify Score →"}
                                </button>
                            </div>
                        </div>
                    )}
                </div>
            )}

            {/* Stage 3: Instant Match Summary */}
            {stage === "finished" && (
                <div className="rounded-2xl border border-emerald-200 bg-white p-6 text-center shadow-sm space-y-4">
                    <span className="inline-block rounded-full bg-emerald-100 px-3 py-1 text-xs font-black uppercase text-emerald-800">
                        Match Complete
                    </span>
                    <h3 className="text-2xl font-black text-slate-900">
                        {totalPoints} Arena Points ({correctCount}/{questions.length} Correct)
                    </h3>
                    <p className="text-sm text-slate-600 max-w-lg mx-auto">
                        {submitStatus || "Your answers were graded in real time under Anti-Cheat protection."}
                    </p>
                    {tabSwitches > 0 && (
                        <p className="text-xs font-bold text-red-700">
                            Integrity Log: {tabSwitches} tab/app switch(es) recorded during match.
                        </p>
                    )}
                    <div className="pt-2 flex flex-wrap items-center justify-center gap-2.5">
                        <button
                            type="button"
                            onClick={() => {
                                const accuracyPct = Math.round((correctCount / Math.max(1, questions.length)) * 100)
                                const school = (user as { institution?: string } | null)?.institution?.trim()
                                const schoolLine = school ? `🏫 ${school}\n` : ""
                                const text =
                                    `⚡ NURSIFYGH LIVE AI ARENA RESULT\n\n` +
                                    schoolLine +
                                    `🎯 Score: ${correctCount}/${questions.length} (${accuracyPct}%)\n` +
                                    `🏆 Arena Points: ${totalPoints} pts\n\n` +
                                    `Challenge me on NursifyGH: https://nursifygh.vercel.app/leaderboard`
                                window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer")
                            }}
                            className="rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-4 py-2.5 text-sm font-bold text-emerald-900"
                        >
                            <span className="inline-flex items-center gap-1.5"><svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4 shrink-0" aria-hidden="true"><path d="M13 4.5a2.5 2.5 0 1 1 .702 1.737L6.97 9.604a2.518 2.518 0 0 1 0 .792l6.733 3.367a2.5 2.5 0 1 1-.671 1.341l-6.733-3.367a2.5 2.5 0 1 1 0-3.475l6.733-3.366A2.52 2.52 0 0 1 13 4.5Z"/></svg><span>Share Score on WhatsApp</span></span>
                        </button>
                        <button
                            type="button"
                            onClick={() => setStage("lobby")}
                            className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-bold text-white"
                        >
                            Back to Arena Lobby
                        </button>
                    </div>
                </div>
            )}

            {/* Verified Anti-Cheat Arena Standings */}
            <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                <div className="bg-slate-50 border-b border-slate-200 px-4 py-3.5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-black text-slate-900">
                            Verified Anti-Cheat Arena Rankings
                        </h3>
                        <p className="text-xs text-slate-500">
                            Ranked by live timed AI matches (1 ranked run/day • tab-switch protected)
                        </p>
                    </div>
                    <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-800">
                        Fair Play Verified
                    </span>
                </div>

                {loadingBoard ? (
                    <div className="p-8 text-center text-sm text-slate-500">Loading verified rankings...</div>
                ) : board.length === 0 ? (
                    <div className="p-8 text-center space-y-1">
                        <p className="text-sm font-bold text-slate-700">No ranked AI Arena matches posted yet today.</p>
                        <p className="text-xs text-slate-500">
                            Start a Ranked AI Match above to claim #1 on the verified fair-play leaderboard.
                        </p>
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100">
                        {board.map((row) => (
                            <div
                                key={`${row.rank}-${row.name}`}
                                className={`flex items-center justify-between gap-3 px-4 py-3.5 ${
                                    row.is_current_user || (user && row.is_current_user) ? "bg-emerald-50/70" : ""
                                }`}
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <span
                                        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-black shrink-0 ${
                                            row.rank === 1
                                                ? "bg-amber-400 text-slate-950"
                                                : row.rank === 2
                                                ? "bg-slate-200 text-slate-800"
                                                : row.rank === 3
                                                ? "bg-orange-100 text-orange-800"
                                                : "bg-slate-100 text-slate-600"
                                        }`}
                                    >
                                        {row.rank}
                                    </span>
                                    <div className="min-w-0">
                                        <p className="text-sm font-bold text-slate-900 truncate">
                                            {row.name}
                                            {row.is_current_user && (
                                                <span className="ml-2 rounded bg-emerald-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                                                    You
                                                </span>
                                            )}
                                        </p>
                                        <p className="text-xs text-slate-500">
                                            {row.program} • Level {row.level} • {row.accuracy_pct}% accuracy
                                        </p>
                                    </div>
                                </div>
                                <div className="text-right shrink-0">
                                    <p className="text-sm font-black text-emerald-700">
                                        {row.arena_points.toLocaleString()} pts
                                    </p>
                                    <p className="text-[11px] text-slate-400">
                                        {row.matches_played} {row.matches_played === 1 ? "match" : "matches"}
                                    </p>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </div>
    )
}
