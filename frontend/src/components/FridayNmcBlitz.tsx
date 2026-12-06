import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { api } from "../api/client"
import { useAuth } from "../contexts/AuthContext"
import FridayShowdownSection, { type CollegeRank, type FridayActivityMode } from "./FridayShowdownSection"

interface BlitzQuestion {
    id: string
    course_code?: string
    stem: string
    options: string[]
    correctIndex: number
    rationale: string
}

interface ReadyChallenger {
    user_id: string
    name: string
    program: string
    level: number
    wins: number
    question_count: number
    duration_minutes: number
}

interface DuelProposal {
    proposal_id: string
    from_user: {
        user_id: string
        name: string
        program: string
        level: number
    }
    question_count: number
    duration_minutes: number
}

interface IndividualRank {
    rank: number
    user_id: string
    name: string
    program: string
    level: number
    total_xp: number
    sprints: number
    avg_accuracy: number
    duel_wins: number
    rating: number
    is_current_user: boolean
}

interface DuelPlayerState {
    user_id: string
    name: string
    program: string
    level: number
    q_index: number
    score: number
    correct: number
    streak: number
    finished: boolean
}

interface ActiveMatch {
    match_id: string
    questions: BlitzQuestion[]
    question_count?: number
    duration_minutes?: number
    total_duration_seconds?: number
    players: Record<string, DuelPlayerState>
}

const SOLO_UNIFORM_SECONDS = 600 // 10:00 for Solo & Friday Showdowns
const DEFAULT_DUEL_Q = 10
const DEFAULT_DUEL_MINS = 7

function formatClock(totalSeconds: number): string {
    const clamped = Math.max(0, Math.floor(totalSeconds))
    const mins = Math.floor(clamped / 60)
    const secs = clamped % 60
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

function playTone(freq: number, duration = 0.12, type: OscillatorType = "sine") {
    try {
        const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
        const ctx = new AudioCtx()
        const osc = ctx.createOscillator()
        const gain = ctx.createGain()
        osc.type = type
        osc.frequency.value = freq
        gain.gain.setValueAtTime(0.08, ctx.currentTime)
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration)
        osc.connect(gain)
        gain.connect(ctx.destination)
        osc.start()
        osc.stop(ctx.currentTime + duration)
    } catch {
        // Ignore audio errors
    }
}

export default function FridayNmcBlitz() {
    const { user } = useAuth()
    const [arenaSection, setArenaSection] = useState<"daily247" | "fridayOnly">("daily247")
    const [soundOn, setSoundOn] = useState(true)

    const [loadingLobby, setLoadingLobby] = useState(true)
    const [isReady, setIsReady] = useState(false)
    const [togglingReady, setTogglingReady] = useState(false)
    const [openChallengers, setOpenChallengers] = useState<ReadyChallenger[]>([])
    const [individuals, setIndividuals] = useState<IndividualRank[]>([])
    const [colleges, setColleges] = useState<CollegeRank[]>([])

    // Agreed 1v1 Rules State (with Default: 10 Questions, 7 Mins)
    const [duelQuestionCount, setDuelQuestionCount] = useState<number>(DEFAULT_DUEL_Q)
    const [duelDurationMinutes, setDuelDurationMinutes] = useState<number>(DEFAULT_DUEL_MINS)
    const [pendingProposal, setPendingProposal] = useState<DuelProposal | null>(null)

    const [roomCode, setRoomCode] = useState<string>("")
    const [roomTermsLabel, setRoomTermsLabel] = useState<string>("")
    const [joinCodeInput, setJoinCodeInput] = useState<string>("")
    const [duelMsg, setDuelMsg] = useState<string>("")
    const [busyDuel, setBusyDuel] = useState(false)

    const [mode, setMode] = useState<"lobby" | "solo" | "duel" | "friday" | "summary">("lobby")
    const [fridayActivity, setFridayActivity] = useState<FridayActivityMode>("friday_cup")
    const [fridaySchool, setFridaySchool] = useState<{ name: string; region: string } | null>(null)
    const [sessionToken, setSessionToken] = useState<string>("")
    const [modeXpMultiplier, setModeXpMultiplier] = useState<number>(1)
    const [tabSwitches, setTabSwitches] = useState<number>(0)
    const [antiCheatWarning, setAntiCheatWarning] = useState<string>("")
    const [timedOutAutoSubmit, setTimedOutAutoSubmit] = useState<boolean>(false)

    const [activeMatch, setActiveMatch] = useState<ActiveMatch | null>(null)
    const [winnerId, setWinnerId] = useState<string | null>(null)
    const [questions, setQuestions] = useState<BlitzQuestion[]>([])
    const [qIndex, setQIndex] = useState(0)
    const [sessionTotalSeconds, setSessionTotalSeconds] = useState(SOLO_UNIFORM_SECONDS)
    const [sessionTimeLeft, setSessionTimeLeft] = useState(SOLO_UNIFORM_SECONDS)
    const [selectedOpt, setSelectedOpt] = useState<number | null>(null)
    const [hiddenOptions, setHiddenOptions] = useState<number[]>([])
    const [usedFiftyFifty, setUsedFiftyFifty] = useState(false)
    const [usedFreeze, setUsedFreeze] = useState(false)
    const [xpScore, setXpScore] = useState(0)
    const [correctCount, setCorrectCount] = useState(0)
    const [streak, setStreak] = useState(0)
    const [bestStreak, setBestStreak] = useState(0)
    const [startedAt, setStartedAt] = useState<number>(Date.now())
    const [copiedToast, setCopiedToast] = useState<string>("")

    const submittedRef = useRef(false)

    const currentQ = questions[qIndex]
    const multiplier = (streak >= 5 ? 3 : streak >= 3 ? 2 : streak >= 2 ? 1.5 : 1) * modeXpMultiplier

    const flashToast = (msg: string) => {
        setCopiedToast(msg)
        window.setTimeout(() => setCopiedToast(""), 3500)
    }

    const startDuelClient = useCallback((match: ActiveMatch) => {
        submittedRef.current = false
        setTimedOutAutoSubmit(false)
        setPendingProposal(null)
        setActiveMatch(match)
        setWinnerId(null)
        setSessionToken("")
        setModeXpMultiplier(1)
        setTabSwitches(0)
        setAntiCheatWarning("")
        setQuestions(match.questions || [])
        setQIndex(0)
        const totalSec = match.total_duration_seconds || DEFAULT_DUEL_MINS * 60
        setSessionTotalSeconds(totalSec)
        setSessionTimeLeft(totalSec)
        setSelectedOpt(null)
        setHiddenOptions([])
        setUsedFiftyFifty(false)
        setUsedFreeze(false)
        setXpScore(0)
        setCorrectCount(0)
        setStreak(0)
        setBestStreak(0)
        setStartedAt(Date.now())
        setIsReady(false)
        setRoomCode("")
        setMode("duel")
    }, [])

    const fetchLobby = useCallback(async () => {
        try {
            const res = await api.get("/academics/blitz/lobby/")
            const d = res.data || {}
            setIsReady(Boolean(d.is_ready))
            setOpenChallengers(d.open_challengers || [])
            setIndividuals(d.individuals || [])
            setColleges(d.colleges || [])
            setPendingProposal(d.pending_proposal || null)

            if (d.active_match_id && mode === "lobby") {
                const syncRes = await api.post("/academics/blitz/duel/", {
                    action: "SYNC_PROGRESS",
                    match_id: d.active_match_id,
                })
                if (syncRes.data?.match) startDuelClient(syncRes.data.match)
            }
        } catch {
            // Keep prior state
        } finally {
            setLoadingLobby(false)
        }
    }, [mode, startDuelClient])

    useEffect(() => {
        fetchLobby()
        const interval = window.setInterval(fetchLobby, isReady || roomCode ? 2000 : 10000)
        return () => window.clearInterval(interval)
    }, [fetchLobby, isReady, roomCode])

    const finalizeAndSubmit = useCallback(
        async (isAutoTimeout = false) => {
            if (submittedRef.current) return
            submittedRef.current = true
            setTimedOutAutoSubmit(isAutoTimeout)
            setAntiCheatWarning("")

            const currentRunMode = mode
            setMode("summary")

            const elapsed = Math.max(5, Math.min(sessionTotalSeconds, Math.round((Date.now() - startedAt) / 1000)))
            if (currentRunMode === "solo" || currentRunMode === "friday") {
                try {
                    await api.post("/academics/blitz/submit/", {
                        session_token: sessionToken,
                        xp_score: xpScore,
                        correct_count: correctCount,
                        total_questions: questions.length,
                        seconds_taken: elapsed,
                        tab_switches: tabSwitches,
                        college_name: fridaySchool?.name || "",
                        region: fridaySchool?.region || "",
                    })
                } catch {
                    // Ignore
                }
                fetchLobby()
            } else if (currentRunMode === "duel" && activeMatch) {
                try {
                    const res = await api.post("/academics/blitz/duel/", {
                        action: "SYNC_PROGRESS",
                        match_id: activeMatch.match_id,
                        q_index: questions.length,
                        score: xpScore,
                        correct: correctCount,
                        streak,
                        finished: true,
                        seconds_taken: elapsed,
                    })
                    if (res.data?.match) setActiveMatch(res.data.match)
                    if (res.data?.winner_id !== undefined) {
                        setWinnerId(res.data.winner_id ? String(res.data.winner_id) : null)
                    }
                } catch {
                    // Ignore
                }
                fetchLobby()
            }
        },
        [
            activeMatch,
            correctCount,
            fetchLobby,
            fridaySchool,
            mode,
            questions.length,
            sessionToken,
            sessionTotalSeconds,
            startedAt,
            streak,
            tabSwitches,
            xpScore,
        ]
    )

    useEffect(() => {
        if (mode !== "solo" && mode !== "duel" && mode !== "friday") return
        const timer = window.setInterval(() => {
            setSessionTimeLeft((prev) => {
                if (prev <= 1) {
                    window.clearInterval(timer)
                    finalizeAndSubmit(true)
                    return 0
                }
                return prev - 1
            })
        }, 1000)
        return () => window.clearInterval(timer)
    }, [mode, finalizeAndSubmit])

    useEffect(() => {
        if (mode !== "solo" && mode !== "duel" && mode !== "friday") return
        const handleLeave = () => {
            if (document.hidden) {
                setTabSwitches((prev) => prev + 1)
                setStreak(0)
                setSelectedOpt((prev) => (prev === null ? -1 : prev))
                setAntiCheatWarning("⚠️ Anti-Cheat Alert: Leaving the quiz screen forfeited the active question and reset your streak!")
                if (soundOn) playTone(180, 0.25, "sawtooth")
            }
        }
        document.addEventListener("visibilitychange", handleLeave)
        return () => document.removeEventListener("visibilitychange", handleLeave)
    }, [mode, soundOn])

    const activeMatchId = activeMatch?.match_id
    useEffect(() => {
        if (!activeMatchId || (mode !== "duel" && mode !== "summary")) return
        const id = window.setInterval(async () => {
            try {
                const res = await api.post("/academics/blitz/duel/", {
                    action: "SYNC_PROGRESS",
                    match_id: activeMatchId,
                })
                if (res.data?.match) setActiveMatch(res.data.match)
                if (res.data?.winner_id !== undefined) {
                    setWinnerId(res.data.winner_id ? String(res.data.winner_id) : null)
                }
            } catch {
                // Ignore
            }
        }, 2000)
        return () => window.clearInterval(id)
    }, [activeMatchId, mode])

    async function handleToggleReady(overrideQ?: number, overrideM?: number) {
        setTogglingReady(true)
        setDuelMsg("")
        const nextReady = overrideQ !== undefined || overrideM !== undefined ? true : !isReady
        const qVal = overrideQ ?? duelQuestionCount
        const mVal = overrideM ?? duelDurationMinutes
        try {
            const res = await api.post("/academics/blitz/duel/", {
                action: "TOGGLE_READY",
                ready: nextReady,
                question_count: qVal,
                duration_minutes: mVal,
            })
            setIsReady(Boolean(res.data?.is_ready))
        } catch {
            setDuelMsg("Unable to update 1v1 status right now.")
        } finally {
            setTogglingReady(false)
        }
    }

    function handleRuleChange(newQ: number, newM: number) {
        setDuelQuestionCount(newQ)
        setDuelDurationMinutes(newM)
        if (isReady) {
            handleToggleReady(newQ, newM)
        }
    }

    async function handleCreateFriendRoom() {
        setBusyDuel(true)
        setDuelMsg("")
        try {
            const res = await api.post("/academics/blitz/duel/", {
                action: "CREATE_ROOM",
                question_count: duelQuestionCount,
                duration_minutes: duelDurationMinutes,
            })
            if (res.data?.room_code) {
                setRoomCode(res.data.room_code)
                setRoomTermsLabel(`${res.data.question_count} Qs • ${res.data.duration_minutes} Mins`)
            }
        } catch {
            setDuelMsg("Could not create duel room.")
        } finally {
            setBusyDuel(false)
        }
    }

    async function handleJoinFriendRoom() {
        if (!joinCodeInput.trim()) return
        setBusyDuel(true)
        setDuelMsg("")
        try {
            const res = await api.post("/academics/blitz/duel/", {
                action: "JOIN_ROOM",
                room_code: joinCodeInput.trim().toUpperCase(),
            })
            if (res.data?.match) startDuelClient(res.data.match)
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            setDuelMsg(msg || "Room code not found or already started.")
        } finally {
            setBusyDuel(false)
        }
    }

    async function handleAcceptOpenDuel(opponentId: string) {
        setBusyDuel(true)
        setDuelMsg("")
        try {
            const res = await api.post("/academics/blitz/duel/", { action: "ACCEPT_OPEN", opponent_id: opponentId })
            if (res.data?.match) startDuelClient(res.data.match)
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            setDuelMsg(msg || "Challenger is no longer available.")
            fetchLobby()
        } finally {
            setBusyDuel(false)
        }
    }

    async function handleProposeCustomDuel(ch: ReadyChallenger) {
        setBusyDuel(true)
        setDuelMsg("")
        try {
            await api.post("/academics/blitz/duel/", {
                action: "PROPOSE_DUEL",
                opponent_id: ch.user_id,
                question_count: duelQuestionCount,
                duration_minutes: duelDurationMinutes,
            })
            flashToast(`Sent ${duelQuestionCount} Qs • ${duelDurationMinutes}m proposal to ${ch.name}!`)
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            setDuelMsg(msg || "Could not send proposal.")
        } finally {
            setBusyDuel(false)
        }
    }

    async function handleRespondProposal(accept: boolean) {
        setBusyDuel(true)
        try {
            const res = await api.post("/academics/blitz/duel/", {
                action: "RESPOND_PROPOSAL",
                accept,
            })
            setPendingProposal(null)
            if (res.data?.accepted && res.data?.match) {
                startDuelClient(res.data.match)
            }
        } catch {
            setPendingProposal(null)
        } finally {
            setBusyDuel(false)
        }
    }

    async function startQuestionRun(
        runMode: "solo" | "friday",
        activityMode: FridayActivityMode = "friday_cup",
        school?: { name: string; region: string }
    ) {
        setBusyDuel(true)
        setDuelMsg("")
        try {
            const count = runMode === "friday" && activityMode === "friday_cup" ? 20 : 15
            const reqMode = runMode === "friday" ? activityMode : "solo"
            const res = await api.get("/academics/blitz/questions/", { params: { count, mode: reqMode } })
            const list: BlitzQuestion[] = res.data?.questions || []
            if (list.length === 0) {
                setDuelMsg("No questions available right now.")
                return
            }
            submittedRef.current = false
            setTimedOutAutoSubmit(false)
            setFridayActivity(activityMode)
            setFridaySchool(school || null)
            setSessionToken(String(res.data?.session_token || ""))
            setModeXpMultiplier(Number(res.data?.xp_multiplier || 1))
            setTabSwitches(0)
            setAntiCheatWarning("")
            setActiveMatch(null)
            setWinnerId(null)
            setQuestions(list)
            setQIndex(0)
            const totalSec = Number(res.data?.total_duration_seconds || SOLO_UNIFORM_SECONDS)
            setSessionTotalSeconds(totalSec)
            setSessionTimeLeft(totalSec)
            setSelectedOpt(null)
            setHiddenOptions([])
            setUsedFiftyFifty(false)
            setUsedFreeze(false)
            setXpScore(0)
            setCorrectCount(0)
            setStreak(0)
            setBestStreak(0)
            setStartedAt(Date.now())
            setMode(runMode)
        } catch {
            setDuelMsg("Could not load N&MC Blitz questions.")
        } finally {
            setBusyDuel(false)
        }
    }

    function useFiftyFifty() {
        if (usedFiftyFifty || selectedOpt !== null || !currentQ) return
        const wrong = currentQ.options.map((_, i) => i).filter((i) => i !== currentQ.correctIndex)
        setHiddenOptions(wrong.sort(() => Math.random() - 0.5).slice(0, 2))
        setUsedFiftyFifty(true)
        if (soundOn) playTone(520, 0.09)
    }

    function useTimeBoost() {
        if (usedFreeze || selectedOpt !== null) return
        setSessionTimeLeft((prev) => Math.min(sessionTotalSeconds, prev + 30))
        setUsedFreeze(true)
        if (soundOn) playTone(660, 0.12)
    }

    function handleSelectAnswer(idx: number) {
        if (selectedOpt !== null || !currentQ) return
        setSelectedOpt(idx)
        setAntiCheatWarning("")
        const isCorrect = idx === currentQ.correctIndex
        let nextXp = xpScore
        let nextCorrect = correctCount
        let nextStreak = 0

        if (isCorrect) {
            nextStreak = streak + 1
            const baseMult = nextStreak >= 5 ? 3 : nextStreak >= 3 ? 2 : nextStreak >= 2 ? 1.5 : 1
            const paceBonus = Math.round((sessionTimeLeft / Math.max(1, sessionTotalSeconds)) * 50)
            const earned = Math.round((100 + paceBonus) * baseMult * modeXpMultiplier)
            nextXp = xpScore + earned
            nextCorrect = correctCount + 1
            setXpScore(nextXp)
            setCorrectCount(nextCorrect)
            setStreak(nextStreak)
            setBestStreak((b) => Math.max(b, nextStreak))
            if (soundOn) playTone(740, 0.14)
        } else {
            setStreak(0)
            if (soundOn) playTone(200, 0.2, "sawtooth")
        }

        if (mode === "duel" && activeMatch) {
            api.post("/academics/blitz/duel/", {
                action: "SYNC_PROGRESS",
                match_id: activeMatch.match_id,
                q_index: qIndex + 1,
                score: nextXp,
                correct: nextCorrect,
                streak: nextStreak,
            })
                .then((res) => {
                    if (res.data?.match) setActiveMatch(res.data.match)
                })
                .catch(() => {})
        }
    }

    function handleNextQuestion() {
        setAntiCheatWarning("")
        if (qIndex + 1 < questions.length) {
            setQIndex((prev) => prev + 1)
            setSelectedOpt(null)
            setHiddenOptions([])
            return
        }
        finalizeAndSubmit(false)
    }

    function exitToLobby() {
        if (activeMatch) {
            api.post("/academics/blitz/duel/", { action: "LEAVE_MATCH" }).catch(() => {})
        }
        setActiveMatch(null)
        setMode("lobby")
        fetchLobby()
    }

    const opponentState: DuelPlayerState | null = useMemo(() => {
        if (!activeMatch || !user) return null
        return Object.values(activeMatch.players || {}).find((p) => String(p.user_id) !== String(user.id)) || null
    }, [activeMatch, user])

    function shareWhatsApp(text: string) {
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer")
    }

    if ((mode === "solo" || mode === "duel" || mode === "friday") && currentQ) {
        const fridayBannerTitle =
            fridayActivity === "friday_lightning"
                ? "⚡ FRIDAY NIGHT LIGHTNING (2X XP)"
                : fridayActivity === "friday_ward"
                ? "💉 FRIDAY WARD & DRUG CALC SPRINT"
                : "🏆 FRIDAY INTER-SCHOOL CUP"

        return (
            <div className="space-y-4">
                {mode === "duel" && opponentState && (
                    <div className="rounded-2xl bg-slate-900 text-white p-4 shadow-lg border border-slate-700 space-y-2.5">
                        <div className="flex items-center justify-between text-xs font-extrabold">
                            <span className="text-emerald-400">YOU • {xpScore} XP (Q{Math.min(qIndex + 1, questions.length)}/{questions.length})</span>
                            <span className="px-2 py-0.5 rounded-full bg-amber-500/20 text-amber-300 text-[10px]">
                                1V1 • {questions.length} Qs / {Math.round(sessionTotalSeconds / 60)}m
                            </span>
                            <span className="text-sky-300">{opponentState.name} • {opponentState.score} XP (Q{opponentState.q_index}/{questions.length})</span>
                        </div>
                        <div className="grid grid-cols-2 gap-2">
                            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                                <div className="h-full bg-emerald-400 transition-all" style={{ width: `${Math.min(100, ((qIndex + (selectedOpt !== null ? 1 : 0)) / questions.length) * 100)}%` }} />
                            </div>
                            <div className="h-2 rounded-full bg-slate-800 overflow-hidden">
                                <div className="h-full bg-sky-400 transition-all" style={{ width: `${Math.min(100, (opponentState.q_index / questions.length) * 100)}%` }} />
                            </div>
                        </div>
                    </div>
                )}

                {mode === "friday" && fridaySchool && (
                    <div className="rounded-xl bg-emerald-950 text-emerald-100 px-4 py-2.5 text-xs font-extrabold flex flex-wrap items-center justify-between gap-2">
                        <span>{fridayBannerTitle}</span>
                        <span>{fridaySchool.name} • 🛡️ 10:00 Auto-Submit</span>
                    </div>
                )}

                {antiCheatWarning && (
                    <div className="rounded-xl bg-rose-600 text-white px-4 py-2.5 text-xs font-extrabold">
                        {antiCheatWarning}
                    </div>
                )}

                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                            <span className="rounded-lg bg-slate-900 text-white px-2.5 py-1 text-xs font-black">Q{qIndex + 1}/{questions.length}</span>
                            {currentQ.course_code && (
                                <span className="rounded-lg bg-brand-50 text-brand-800 border border-brand-200 px-2 py-1 text-[11px] font-bold">{currentQ.course_code}</span>
                            )}
                            {(streak >= 2 || modeXpMultiplier > 1) && (
                                <span className="rounded-lg bg-amber-100 text-amber-900 px-2 py-1 text-xs font-black">🔥 {multiplier}x XP</span>
                            )}
                        </div>
                        <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-brand-700">{xpScore} XP</span>
                            <span className={`rounded-full px-3 py-1 text-xs font-black font-mono ${sessionTimeLeft <= 60 ? "bg-rose-100 text-rose-700 animate-pulse" : "bg-slate-100 text-slate-800"}`}>
                                ⏱ {formatClock(sessionTimeLeft)}
                            </span>
                            <button type="button" onClick={() => setSoundOn((s) => !s)} className="rounded-lg border border-slate-200 px-2 py-1 text-xs">
                                {soundOn ? "🔊" : "🔇"}
                            </button>
                        </div>
                    </div>

                    <div className="flex items-center gap-2">
                        <button type="button" disabled={usedFiftyFifty || selectedOpt !== null} onClick={useFiftyFifty} className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-extrabold text-indigo-800 disabled:opacity-40">
                            ✂️ 50/50 {usedFiftyFifty ? "(Used)" : ""}
                        </button>
                        <button type="button" disabled={usedFreeze || selectedOpt !== null} onClick={useTimeBoost} className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-1.5 text-xs font-extrabold text-sky-800 disabled:opacity-40">
                            ❄️ +30s Boost {usedFreeze ? "(Used)" : ""}
                        </button>
                    </div>

                    <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">{currentQ.stem}</p>

                    <div className="space-y-2.5">
                        {currentQ.options.map((opt, idx) => {
                            if (hiddenOptions.includes(idx)) return null
                            const answered = selectedOpt !== null
                            const isRight = idx === currentQ.correctIndex
                            const isPicked = idx === selectedOpt
                            let style = "border-slate-200 bg-white hover:border-brand-400 text-slate-800"
                            if (answered) {
                                if (isRight) style = "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold"
                                else if (isPicked) style = "border-rose-500 bg-rose-50 text-rose-950"
                                else style = "border-slate-100 bg-slate-50 text-slate-400"
                            }
                            return (
                                <button key={idx} type="button" disabled={answered} onClick={() => handleSelectAnswer(idx)} className={`w-full text-left rounded-xl border p-3.5 text-xs sm:text-sm transition-all flex items-start gap-2.5 ${style}`}>
                                    <span className="font-black shrink-0">{String.fromCharCode(65 + idx)}.</span>
                                    <span>{opt}</span>
                                </button>
                            )
                        })}
                    </div>

                    {selectedOpt !== null && (
                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-3">
                            <p className="text-xs text-slate-700 leading-relaxed">
                                <span className="font-extrabold text-slate-900">Clinical Pearl: </span>
                                {currentQ.rationale}
                            </p>
                            <button type="button" onClick={handleNextQuestion} className="w-full rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs sm:text-sm py-3">
                                {qIndex + 1 < questions.length ? "Next Question →" : "Finish & View Results 🏆"}
                            </button>
                        </div>
                    )}
                </div>
            </div>
        )
    }

    if (mode === "summary") {
        const oppFinished = opponentState ? opponentState.finished : true
        const iWon = Boolean(activeMatch && oppFinished && winnerId && String(winnerId) === String(user?.id))
        const isDraw = activeMatch && oppFinished && winnerId === null
        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm space-y-5">
                {timedOutAutoSubmit && (
                    <div className="rounded-xl bg-amber-100 border border-amber-300 text-amber-950 px-3 py-2 text-xs font-extrabold">
                        ⏱️ Time Limit Reached — Automatically Submitted!
                    </div>
                )}

                <div className="text-4xl">{activeMatch ? (!oppFinished ? "⏳" : iWon ? "🏆" : isDraw ? "🤝" : "⚔️") : "⚡"}</div>
                <div className="space-y-1">
                    <h3 className="text-xl font-black text-slate-900">
                        {activeMatch
                            ? !oppFinished
                                ? `Waiting for ${opponentState?.name || "opponent"} to finish...`
                                : iWon
                                ? "1v1 Victory! (+150 Bonus XP)"
                                : isDraw
                                ? "Dead Heat Draw!"
                                : `${opponentState?.name || "Opponent"} Won This Round`
                            : fridaySchool
                            ? `${fridaySchool.name} Points Recorded!`
                            : "Clinical Lightning Sprint Complete!"}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 font-semibold">
                        You answered {correctCount}/{questions.length} correctly • Best Streak: 🔥 {bestStreak} • {tabSwitches === 0 ? "🛡️ Verified Clean Run" : `⚠️ ${tabSwitches} Tab Exit(s)`}
                    </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 max-w-md mx-auto">
                    <div className="rounded-xl bg-brand-50 border border-brand-200 p-3">
                        <p className="text-[10px] font-extrabold uppercase text-brand-700">Your Blitz XP</p>
                        <p className="text-lg font-black text-brand-950">{xpScore + (iWon ? 150 : 0)}</p>
                    </div>
                    <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                        <p className="text-[10px] font-extrabold uppercase text-slate-500">Accuracy</p>
                        <p className="text-lg font-black text-slate-900">{Math.round((correctCount / Math.max(1, questions.length)) * 100)}%</p>
                    </div>
                    {opponentState && (
                        <div className="rounded-xl bg-sky-50 border border-sky-200 p-3 col-span-2 sm:col-span-1">
                            <p className="text-[10px] font-extrabold uppercase text-sky-700">{opponentState.name}</p>
                            <p className="text-lg font-black text-sky-950">{opponentState.score} XP</p>
                        </div>
                    )}
                </div>

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    <button
                        type="button"
                        onClick={() =>
                            shareWhatsApp(
                                `⚡ I just scored ${xpScore} XP (${correctCount}/${questions.length}) in the NursifyGH N&MC Blitz Arena! Think you can beat me in a live 1v1 clinical duel? Join now: https://nursifygh.vercel.app/leaderboard?blitz=1`
                            )
                        }
                        className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-3"
                    >
                        📲 Challenge Classmates on WhatsApp
                    </button>
                    <button type="button" onClick={exitToLobby} className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-slate-800 font-extrabold text-xs px-4 py-3">
                        Back to Arena Lobby
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-4">
            {copiedToast && (
                <div className="rounded-xl bg-emerald-900 text-white text-xs font-bold px-4 py-2.5 text-center shadow-md">{copiedToast}</div>
            )}

            <div className="grid grid-cols-2 gap-2 rounded-2xl bg-slate-100 p-1.5">
                <button
                    type="button"
                    onClick={() => setArenaSection("daily247")}
                    className={`rounded-xl py-2.5 px-3 text-xs font-black transition-all ${
                        arenaSection === "daily247" ? "bg-white text-slate-900 shadow-xs" : "text-slate-600"
                    }`}
                >
                    ⚔️ 24/7 Blitz &amp; 1v1 Duels
                </button>
                <button
                    type="button"
                    onClick={() => setArenaSection("fridayOnly")}
                    className={`rounded-xl py-2.5 px-3 text-xs font-black transition-all ${
                        arenaSection === "fridayOnly" ? "bg-emerald-700 text-white shadow-xs" : "text-slate-600"
                    }`}
                >
                    🏆 Friday Inter-School
                </button>
            </div>

            {arenaSection === "fridayOnly" ? (
                <FridayShowdownSection
                    colleges={colleges}
                    busy={busyDuel}
                    onStartFridayActivity={(activityMode, name, region) =>
                        startQuestionRun("friday", activityMode, { name, region })
                    }
                />
            ) : (
                <div className="space-y-5">
                    <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-brand-950 to-emerald-950 text-white p-5 sm:p-6 shadow-lg space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-[11px] font-extrabold text-emerald-300">
                                <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                                24/7 OPEN ARENA • {openChallengers.length + (isReady ? 1 : 0)} READY NOW
                            </span>
                            <button
                                type="button"
                                onClick={() => startQuestionRun("solo")}
                                disabled={busyDuel}
                                className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs px-4 py-2.5 shadow-sm"
                            >
                                ⚡ Play 15-Q Solo Sprint (10 Mins)
                            </button>
                        </div>
                        <div>
                            <h2 className="text-xl sm:text-2xl font-black tracking-tight">24/7 N&amp;MC Blitz &amp; 1v1 Peer Challenge</h2>
                            <p className="text-xs sm:text-sm text-slate-300 mt-1">
                                Agree on your 1v1 question count &amp; time limit (Default: 10 Qs • 7 Mins) or accept an online challenger in 1 tap.
                            </p>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                            <div>
                                <h3 className="text-sm sm:text-base font-black text-slate-900">⚔️ Live 1v1 Peer Challenge (All Day)</h3>
                                <p className="text-xs text-slate-500">Pick your preferred questions &amp; timer below, then go Ready or generate a code.</p>
                            </div>
                            <button
                                type="button"
                                disabled={togglingReady}
                                onClick={() => handleToggleReady()}
                                className={`rounded-xl px-4 py-2.5 text-xs font-black transition-all flex items-center gap-2 ${
                                    isReady ? "bg-emerald-600 text-white shadow-md ring-2 ring-emerald-300" : "bg-slate-900 text-white hover:bg-slate-800"
                                }`}
                            >
                                <span className={`h-2.5 w-2.5 rounded-full ${isReady ? "bg-white animate-ping" : "bg-slate-400"}`} />
                                {isReady
                                    ? `READY (${duelQuestionCount} Qs • ${duelDurationMinutes}m)`
                                    : "Turn ON 1v1 Request"}
                            </button>
                        </div>

                        {/* Agreed 1v1 Match Rules Selector with Default Preset */}
                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                                    ⚙️ Your 1v1 Match Terms
                                </span>
                                {duelQuestionCount === DEFAULT_DUEL_Q && duelDurationMinutes === DEFAULT_DUEL_MINS ? (
                                    <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-extrabold">
                                        Default: 10 Qs • 7 Mins
                                    </span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => handleRuleChange(DEFAULT_DUEL_Q, DEFAULT_DUEL_MINS)}
                                        className="text-[11px] font-extrabold text-brand-700 underline"
                                    >
                                        Reset to Default (10 Qs • 7m)
                                    </button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="space-y-1.5">
                                    <p className="text-[11px] font-bold text-slate-500">Number of Questions</p>
                                    <div className="grid grid-cols-4 gap-1.5">
                                        {[5, 10, 15, 20].map((qOpt) => (
                                            <button
                                                key={qOpt}
                                                type="button"
                                                onClick={() => handleRuleChange(qOpt, duelDurationMinutes)}
                                                className={`rounded-lg py-1.5 text-xs font-black border transition-all ${
                                                    duelQuestionCount === qOpt
                                                        ? "bg-slate-900 text-white border-slate-900"
                                                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                                                }`}
                                            >
                                                {qOpt} Qs{qOpt === DEFAULT_DUEL_Q ? "*" : ""}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <p className="text-[11px] font-bold text-slate-500">Time Limit (Auto-Submit)</p>
                                    <div className="grid grid-cols-4 gap-1.5">
                                        {[3, 5, 7, 10].map((mOpt) => (
                                            <button
                                                key={mOpt}
                                                type="button"
                                                onClick={() => handleRuleChange(duelQuestionCount, mOpt)}
                                                className={`rounded-lg py-1.5 text-xs font-black border transition-all ${
                                                    duelDurationMinutes === mOpt
                                                        ? "bg-brand-600 text-white border-brand-600"
                                                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                                                }`}
                                            >
                                                {mOpt}m{mOpt === DEFAULT_DUEL_MINS ? "*" : ""}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Incoming Custom Rule Proposal Card */}
                        {pendingProposal && (
                            <div className="rounded-xl bg-amber-50 border-2 border-amber-400 p-3.5 space-y-2.5 shadow-sm">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-xs sm:text-sm font-black text-amber-950">
                                        ⚔️ {pendingProposal.from_user.name} proposes a 1v1 Duel!
                                    </p>
                                    <span className="rounded-full bg-amber-200 text-amber-950 px-2.5 py-0.5 text-[10px] font-black">
                                        {pendingProposal.question_count} Qs • {pendingProposal.duration_minutes} Mins
                                    </span>
                                </div>
                                <p className="text-xs text-amber-900">
                                    Do you agree to battle for <strong>{pendingProposal.question_count} questions</strong> in <strong>{pendingProposal.duration_minutes} minutes</strong>?
                                </p>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        disabled={busyDuel}
                                        onClick={() => handleRespondProposal(true)}
                                        className="flex-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-2"
                                    >
                                        ✅ Agree &amp; Start Battle
                                    </button>
                                    <button
                                        type="button"
                                        disabled={busyDuel}
                                        onClick={() => handleRespondProposal(false)}
                                        className="rounded-lg bg-white border border-amber-300 text-amber-900 font-extrabold text-xs px-3 py-2"
                                    >
                                        Decline
                                    </button>
                                </div>
                            </div>
                        )}

                        {duelMsg && (
                            <p className="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold px-3 py-2">{duelMsg}</p>
                        )}

                        <div className="space-y-2">
                            <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-500">
                                Online Students Ready Now ({openChallengers.length})
                            </p>
                            {openChallengers.length === 0 ? (
                                <div className="rounded-xl bg-slate-50 border border-dashed border-slate-200 p-4 text-center text-xs text-slate-500">
                                    {isReady
                                        ? `Your 1v1 request (${duelQuestionCount} Qs • ${duelDurationMinutes}m) is LIVE! When a classmate accepts or proposes terms, you'll see it right here.`
                                        : "No open challenger waiting right now. Turn ON your 1v1 Request above or send a Friend Code below!"}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    {openChallengers.map((ch) => {
                                        const differs =
                                            ch.question_count !== duelQuestionCount ||
                                            ch.duration_minutes !== duelDurationMinutes
                                        return (
                                            <div key={ch.user_id} className="rounded-xl border border-emerald-200 bg-emerald-50/40 p-3 space-y-2.5">
                                                <div className="flex items-start justify-between gap-2">
                                                    <div className="min-w-0">
                                                        <p className="text-xs sm:text-sm font-black text-slate-900 truncate">{ch.name}</p>
                                                        <p className="text-[11px] text-slate-600 font-semibold">
                                                            {ch.program} • L{ch.level} • {ch.wins} {ch.wins === 1 ? "Win" : "Wins"}
                                                        </p>
                                                    </div>
                                                    <span className="shrink-0 rounded-md bg-white border border-emerald-200 px-2 py-0.5 text-[10px] font-extrabold text-emerald-800">
                                                        {ch.question_count} Qs • {ch.duration_minutes}m
                                                    </span>
                                                </div>

                                                <div className="flex gap-1.5">
                                                    <button
                                                        type="button"
                                                        disabled={busyDuel}
                                                        onClick={() => handleAcceptOpenDuel(ch.user_id)}
                                                        className="flex-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-2 px-2.5"
                                                    >
                                                        Accept ({ch.question_count} Qs • {ch.duration_minutes}m) ⚔️
                                                    </button>
                                                    {differs && (
                                                        <button
                                                            type="button"
                                                            disabled={busyDuel}
                                                            onClick={() => handleProposeCustomDuel(ch)}
                                                            className="shrink-0 rounded-lg bg-white border border-slate-300 hover:border-brand-500 text-slate-800 font-extrabold text-[11px] px-2.5 py-2"
                                                            title={`Propose your ${duelQuestionCount} Qs • ${duelDurationMinutes}m rules`}
                                                        >
                                                            Propose {duelQuestionCount}Q/{duelDurationMinutes}m
                                                        </button>
                                                    )}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-slate-100">
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                                    Challenge a Friend ({duelQuestionCount} Qs • {duelDurationMinutes}m)
                                </p>
                                {roomCode ? (
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between rounded-lg bg-white border border-brand-300 px-3 py-2">
                                            <div>
                                                <span className="font-mono font-black text-sm text-brand-800">{roomCode}</span>
                                                {roomTermsLabel && (
                                                    <span className="ml-2 text-[10px] font-bold text-slate-500">({roomTermsLabel})</span>
                                                )}
                                            </div>
                                            <button type="button" onClick={() => { navigator.clipboard?.writeText(roomCode); flashToast(`Copied code ${roomCode}!`) }} className="text-xs font-extrabold text-brand-700 underline">
                                                Copy
                                            </button>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => shareWhatsApp(`⚔️ I'm challenging you to a live 1v1 N&MC Nursing Duel (${duelQuestionCount} Qs • ${duelDurationMinutes} Mins) on NursifyGH!\n\nOpen https://nursifygh.vercel.app/leaderboard?blitz=1 and enter my Duel Code: *${roomCode}*`)}
                                            className="w-full rounded-lg bg-emerald-600 text-white font-extrabold text-xs py-2"
                                        >
                                            📲 Send Code on WhatsApp
                                        </button>
                                    </div>
                                ) : (
                                    <button type="button" disabled={busyDuel} onClick={handleCreateFriendRoom} className="w-full rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs py-2.5">
                                        Generate Friend Code ({duelQuestionCount} Qs • {duelDurationMinutes}m)
                                    </button>
                                )}
                            </div>

                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">Have a Friend&apos;s Code? Join Duel</p>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={joinCodeInput}
                                        onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                                        placeholder="e.g. NMC-482"
                                        maxLength={8}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-bold uppercase"
                                    />
                                    <button type="button" disabled={busyDuel || !joinCodeInput.trim()} onClick={handleJoinFriendRoom} className="shrink-0 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs px-3.5 py-2 disabled:opacity-40">
                                        Battle
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-black text-slate-900">🏅 Top Individual Blitz Candidates</h3>
                            <span className="text-[11px] font-semibold text-slate-400">Blitz XP + Duel Wins + Accuracy</span>
                        </div>

                        {loadingLobby ? (
                            <p className="text-xs text-slate-500 py-4 text-center">Loading live Blitz standings...</p>
                        ) : individuals.length === 0 ? (
                            <div className="rounded-xl bg-slate-50 p-5 text-center text-xs text-slate-500">
                                No Blitz runs recorded yet. Play a <strong>15-Q Solo Sprint</strong> or win a <strong>1v1 Duel</strong> to claim #1!
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-100">
                                {individuals.map((row) => (
                                    <div key={row.user_id} className={`py-3 flex items-center justify-between gap-3 ${row.is_current_user ? "bg-brand-50/50 -mx-2 px-2 rounded-xl" : ""}`}>
                                        <div className="flex items-center gap-3 min-w-0">
                                            <span className="w-6 text-center font-black text-xs text-brand-700">#{row.rank}</span>
                                            <div className="min-w-0">
                                                <p className="text-xs sm:text-sm font-extrabold text-slate-900 truncate">
                                                    {row.name} {row.is_current_user && <span className="ml-1 rounded bg-brand-600 text-white px-1.5 py-0.5 text-[10px]">YOU</span>}
                                                </p>
                                                <p className="text-[11px] text-slate-500">{row.program} L{row.level} • {row.avg_accuracy}% acc • {row.duel_wins}W</p>
                                            </div>
                                        </div>
                                        <div className="text-right shrink-0">
                                            <p className="text-xs sm:text-sm font-black text-brand-700">{row.total_xp} XP</p>
                                            <p className="text-[10px] text-slate-400">{row.sprints} {row.sprints === 1 ? "match" : "matches"}</p>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}
