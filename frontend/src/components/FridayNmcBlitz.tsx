import { useCallback, useEffect, useMemo, useRef, useState } from "react"
import { api } from "../api/client"
import { useAuth } from "../contexts/AuthContext"
import {
    playBlitzTone,
    playChallengeFanfare,
    playMatchStartFanfare,
    requestBlitzBrowserNotifications,
    triggerBackgroundChallengeAlert,
    unlockBlitzAudio,
} from "../utils/blitzSound"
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
    max_players?: number
}

interface RoomPlayer {
    user_id: string
    name: string
    program: string
    level: number
}

interface ActiveRoom {
    code: string
    host_id: string
    max_players: number
    question_count: number
    duration_minutes: number
    players: RoomPlayer[]
}

interface DuelProposal {
    proposal_id: string
    kind?: "challenge" | "rematch"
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
    max_players?: number
    players: Record<string, DuelPlayerState>
}

const SOLO_UNIFORM_SECONDS = 600 // 10:00 for Solo & Friday Showdowns
const DEFAULT_DUEL_Q = 10
const DEFAULT_DUEL_MINS = 7
const DEFAULT_MAX_PLAYERS = 2

function formatClock(totalSeconds: number): string {
    const clamped = Math.max(0, Math.floor(totalSeconds))
    const mins = Math.floor(clamped / 60)
    const secs = clamped % 60
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

export default function FridayNmcBlitz() {
    const { user } = useAuth()
    const [arenaSection, setArenaSection] = useState<"daily247" | "fridayOnly">("daily247")
    const [soundOn, setSoundOn] = useState(true)

    const [loadingLobby, setLoadingLobby] = useState(true)
    const [isReady, setIsReady] = useState(false)
    const [syncingReady, setSyncingReady] = useState(false)
    const [openChallengers, setOpenChallengers] = useState<ReadyChallenger[]>([])
    const [activeBattles, setActiveBattles] = useState<number>(0)
    const [individuals, setIndividuals] = useState<IndividualRank[]>([])
    const [colleges, setColleges] = useState<CollegeRank[]>([])

    const [duelQuestionCount, setDuelQuestionCount] = useState<number>(DEFAULT_DUEL_Q)
    const [duelDurationMinutes, setDuelDurationMinutes] = useState<number>(DEFAULT_DUEL_MINS)
    const [duelMaxPlayers, setDuelMaxPlayers] = useState<number>(DEFAULT_MAX_PLAYERS)
    const [pendingProposal, setPendingProposal] = useState<DuelProposal | null>(null)
    const [sentInviteNotice, setSentInviteNotice] = useState<string>("")

    const [activeRoom, setActiveRoom] = useState<ActiveRoom | null>(null)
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
    const deadlineMsRef = useRef<number>(Date.now() + SOLO_UNIFORM_SECONDS * 1000)
    const [selectedOpt, setSelectedOpt] = useState<number | null>(null)
    const [hiddenOptions, setHiddenOptions] = useState<number[]>([])
    const [usedFiftyFifty, setUsedFiftyFifty] = useState(false)
    const [xpScore, setXpScore] = useState(0)
    const [correctCount, setCorrectCount] = useState(0)
    const [streak, setStreak] = useState(0)
    const [bestStreak, setBestStreak] = useState(0)
    const [startedAt, setStartedAt] = useState<number>(Date.now())
    const [copiedToast, setCopiedToast] = useState<string>("")

    const submittedRef = useRef(false)
    const optimisticReadyLockUntil = useRef<number>(0)
    const lastAlertedProposalRef = useRef<string>("")
    const prevChallengerIdsRef = useRef<Set<string>>(new Set())

    const currentQ = questions[qIndex]
    const multiplier = (streak >= 5 ? 3 : streak >= 3 ? 2 : streak >= 2 ? 1.5 : 1) * modeXpMultiplier

    const flashToast = (msg: string) => {
        setCopiedToast(msg)
        window.setTimeout(() => setCopiedToast(""), 3500)
    }

    const startDuelClient = useCallback(
        (match: ActiveMatch) => {
            submittedRef.current = false
            setTimedOutAutoSubmit(false)
            setPendingProposal(null)
            setSentInviteNotice("")
            setActiveRoom(null)
            setActiveMatch(match)
            setWinnerId(null)
            setSessionToken("")
            setModeXpMultiplier(1)
            setTabSwitches(0)
            setAntiCheatWarning("")
            setQuestions(match.questions || [])
            setQIndex(0)
            const totalSec = match.total_duration_seconds || DEFAULT_DUEL_MINS * 60
            const remSec = typeof (match as ActiveMatch & { remaining_seconds?: number }).remaining_seconds === "number"
                ? Math.max(1, Number((match as ActiveMatch & { remaining_seconds?: number }).remaining_seconds))
                : totalSec
            deadlineMsRef.current = Date.now() + remSec * 1000
            setSessionTotalSeconds(totalSec)
            setSessionTimeLeft(remSec)
            setSelectedOpt(null)
            setHiddenOptions([])
            setUsedFiftyFifty(false)
            setXpScore(0)
            setCorrectCount(0)
            setStreak(0)
            setBestStreak(0)
            setStartedAt(Date.now())
            setIsReady(false)
            setMode("duel")
            if (soundOn) playMatchStartFanfare()
        },
        [soundOn]
    )

    // Launch match only after user explicitly accepted a challenge from another route
    useEffect(() => {
        const raw = sessionStorage.getItem("nursify_pending_accepted_match")
        if (raw) {
            sessionStorage.removeItem("nursify_pending_accepted_match")
            try {
                const parsed = JSON.parse(raw) as ActiveMatch
                if (parsed?.match_id && parsed?.questions?.length) {
                    startDuelClient(parsed)
                }
            } catch {
                // Ignore malformed payload
            }
        }
    }, [startDuelClient])

    const fetchLobby = useCallback(
        async (light = false) => {
            try {
                const res = await api.get("/academics/blitz/lobby/", {
                    params: light ? { light: 1 } : undefined,
                })
                const d = res.data || {}
                const currentReady =
                    Date.now() > optimisticReadyLockUntil.current ? Boolean(d.is_ready) : isReady
                if (Date.now() > optimisticReadyLockUntil.current) {
                    setIsReady(Boolean(d.is_ready))
                }

                setActiveRoom(d.active_room || null)
                const challengers: ReadyChallenger[] = d.open_challengers || []
                setOpenChallengers(challengers)
                setActiveBattles(Number(d.active_battles_count || 0))

                const nextIds = new Set(challengers.map((c) => c.user_id))
                const hasNewChallenger = challengers.some(
                    (c) => !prevChallengerIdsRef.current.has(c.user_id)
                )
                if (hasNewChallenger && currentReady && mode === "lobby") {
                    if (soundOn) playBlitzTone(880, 0.16, "triangle")
                    const newest = challengers.find(
                        (c) => !prevChallengerIdsRef.current.has(c.user_id)
                    )
                    if (newest) {
                        flashToast(`⚡ ${newest.name} is online & ready! Tap their card to send a challenge.`)
                        triggerBackgroundChallengeAlert(
                            `${newest.name} is Ready!`,
                            `${newest.program} L${newest.level} • ${newest.max_players || 2}P • ${newest.question_count} Qs / ${newest.duration_minutes}m`
                        )
                    }
                }
                prevChallengerIdsRef.current = nextIds

                const incomingProp: DuelProposal | null = d.pending_proposal || null
                setPendingProposal(incomingProp)
                if (
                    incomingProp &&
                    incomingProp.proposal_id !== lastAlertedProposalRef.current
                ) {
                    lastAlertedProposalRef.current = incomingProp.proposal_id
                    if (soundOn) playChallengeFanfare()
                    const kindLabel = incomingProp.kind === "rematch" ? "Rematch Invite" : "Challenge"
                    triggerBackgroundChallengeAlert(
                        `${kindLabel} from ${incomingProp.from_user.name}!`,
                        `${incomingProp.question_count} Questions • ${incomingProp.duration_minutes} Mins - Tap Accept to start`
                    )
                }

                if (d.started_match && d.started_match.match_id && mode !== "duel") {
                    setSentInviteNotice("")
                    startDuelClient(d.started_match as ActiveMatch)
                }

                if (!light) {
                    if (Array.isArray(d.individuals)) setIndividuals(d.individuals)
                    if (Array.isArray(d.colleges)) setColleges(d.colleges)
                }
            } catch {
                // Keep prior state
            } finally {
                setLoadingLobby(false)
            }
        },
        [isReady, mode, soundOn]
    )

    useEffect(() => {
        fetchLobby(false)
    }, [fetchLobby, startDuelClient])

    useEffect(() => {
        const fastPoll = isReady || Boolean(activeRoom) || mode === "summary" || Boolean(sentInviteNotice)
        const interval = window.setInterval(() => {
            fetchLobby(fastPoll)
        }, fastPoll ? 2500 : 12000)
        return () => window.clearInterval(interval)
    }, [fetchLobby, isReady, activeRoom, mode, sentInviteNotice])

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
                fetchLobby(false)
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
                    if (res.data?.match) {
                        setActiveMatch(res.data.match)
                        if (typeof res.data.match.remaining_seconds === "number") {
                            const srvLeft = Math.max(0, Number(res.data.match.remaining_seconds))
                            deadlineMsRef.current = Math.min(deadlineMsRef.current, Date.now() + srvLeft * 1000)
                        }
                    }
                    if (res.data?.winner_id !== undefined) {
                        setWinnerId(res.data.winner_id ? String(res.data.winner_id) : null)
                    }
                } catch {
                    // Ignore
                }
                fetchLobby(false)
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
        const syncWallClock = () => {
            const leftSec = Math.max(0, Math.ceil((deadlineMsRef.current - Date.now()) / 1000))
            setSessionTimeLeft(leftSec)
            if (leftSec <= 0) {
                finalizeAndSubmit(true)
            }
        }
        syncWallClock()
        const timer = window.setInterval(syncWallClock, 500)
        document.addEventListener("visibilitychange", syncWallClock)
        return () => {
            window.clearInterval(timer)
            document.removeEventListener("visibilitychange", syncWallClock)
        }
    }, [mode, finalizeAndSubmit])

    useEffect(() => {
        if (mode !== "solo" && mode !== "duel" && mode !== "friday") return
        const handleLeave = () => {
            if (document.hidden) {
                setTabSwitches((prev) => prev + 1)
                setStreak(0)
                setSelectedOpt((prev) => (prev === null ? -1 : prev))
                setAntiCheatWarning("⚠️ Anti-Cheat Alert: Leaving the quiz screen forfeited the active question and reset your streak!")
                if (soundOn) playBlitzTone(180, 0.25, "sawtooth")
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
                if (res.data?.match) {
                        setActiveMatch(res.data.match)
                        if (typeof res.data.match.remaining_seconds === "number") {
                            const srvLeft = Math.max(0, Number(res.data.match.remaining_seconds))
                            deadlineMsRef.current = Math.min(deadlineMsRef.current, Date.now() + srvLeft * 1000)
                        }
                    }
                if (res.data?.winner_id !== undefined) {
                    setWinnerId(res.data.winner_id ? String(res.data.winner_id) : null)
                }
            } catch {
                // Ignore
            }
        }, 2500)
        return () => window.clearInterval(id)
    }, [activeMatchId, mode])

    async function handleToggleReady(overrideQ?: number, overrideM?: number, overrideP?: number) {
        const previousReady = isReady
        const nextReady =
            overrideQ !== undefined || overrideM !== undefined || overrideP !== undefined
                ? true
                : !previousReady
        const qVal = overrideQ ?? duelQuestionCount
        const mVal = overrideM ?? duelDurationMinutes
        const pVal = overrideP ?? duelMaxPlayers

        unlockBlitzAudio()
        if (nextReady) {
            requestBlitzBrowserNotifications()
            if (soundOn) playBlitzTone(660, 0.1, "sine")
        }

        setDuelMsg("")
        setIsReady(nextReady)
        setSyncingReady(true)
        optimisticReadyLockUntil.current = Date.now() + 8000

        try {
            const res = await api.post("/academics/blitz/duel/", {
                action: "TOGGLE_READY",
                ready: nextReady,
                question_count: qVal,
                duration_minutes: mVal,
                max_players: pVal,
            })
            setIsReady(Boolean(res.data?.is_ready))
        } catch {
            setIsReady(previousReady)
            setDuelMsg("Connection slow - could not update status. Tap again to retry.")
        } finally {
            setSyncingReady(false)
            optimisticReadyLockUntil.current = 0
        }
    }

    function handleRuleChange(newQ: number, newM: number, newP: number) {
        setDuelQuestionCount(newQ)
        setDuelDurationMinutes(newM)
        setDuelMaxPlayers(newP)
        if (isReady) {
            handleToggleReady(newQ, newM, newP)
        }
    }

    async function handleCreateGroupRoom() {
        setBusyDuel(true)
        setDuelMsg("")
        unlockBlitzAudio()
        requestBlitzBrowserNotifications()
        try {
            const res = await api.post("/academics/blitz/duel/", {
                action: "CREATE_ROOM",
                question_count: duelQuestionCount,
                duration_minutes: duelDurationMinutes,
                max_players: duelMaxPlayers,
            })
            if (res.data?.room) {
                setActiveRoom(res.data.room)
            }
        } catch {
            setDuelMsg("Could not create battle room.")
        } finally {
            setBusyDuel(false)
        }
    }

    async function handleJoinGroupRoom() {
        if (!joinCodeInput.trim()) return
        setBusyDuel(true)
        setDuelMsg("")
        unlockBlitzAudio()
        try {
            const res = await api.post("/academics/blitz/duel/", {
                action: "JOIN_ROOM",
                room_code: joinCodeInput.trim().toUpperCase(),
            })
            setJoinCodeInput("")
            if (res.data?.room) {
                setActiveRoom(res.data.room)
                flashToast(`Joined room ${res.data.room.code}! Waiting to start.`)
            }
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            setDuelMsg(msg || "Room code not found or already started.")
        } finally {
            setBusyDuel(false)
        }
    }

    async function handleStartRoomNow() {
        if (!activeRoom) return
        setBusyDuel(true)
        setDuelMsg("")
        try {
            const res = await api.post("/academics/blitz/duel/", {
                action: "START_ROOM_NOW",
                room_code: activeRoom.code,
            })
            if (res.data?.match) startDuelClient(res.data.match)
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            setDuelMsg(msg || "Need at least 2 players to start.")
        } finally {
            setBusyDuel(false)
        }
    }

    async function handleLeaveRoom() {
        if (!activeRoom) return
        await api.post("/academics/blitz/duel/", { action: "LEAVE_ROOM", room_code: activeRoom.code }).catch(() => {})
        setActiveRoom(null)
    }

    // Sends a challenge request that the opponent must explicitly accept
    async function handleSendChallenge(opponent: ReadyChallenger, customRules?: { q: number; m: number }) {
        setBusyDuel(true)
        setDuelMsg("")
        unlockBlitzAudio()
        try {
            const res = await api.post("/academics/blitz/duel/", {
                action: customRules ? "PROPOSE_DUEL" : "ACCEPT_OPEN",
                opponent_id: opponent.user_id,
                question_count: customRules ? customRules.q : opponent.question_count,
                duration_minutes: customRules ? customRules.m : opponent.duration_minutes,
            })
            if (res.data?.sent) {
                const qUsed = customRules ? customRules.q : opponent.question_count
                const mUsed = customRules ? customRules.m : opponent.duration_minutes
                setSentInviteNotice(
                    `Challenge sent to ${opponent.name} (${qUsed} Qs • ${mUsed}m). Match starts as soon as ${opponent.name} taps Accept.`
                )
            }
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            setDuelMsg(msg || "Could not send challenge.")
            fetchLobby(true)
        } finally {
            setBusyDuel(false)
        }
    }

    async function handleRespondProposal(accept: boolean) {
        setBusyDuel(true)
        unlockBlitzAudio()
        try {
            const res = await api.post("/academics/blitz/duel/", {
                action: "RESPOND_PROPOSAL",
                accept,
            })
            setPendingProposal(null)
            if (accept && res.data?.accepted && res.data?.match) {
                startDuelClient(res.data.match)
            }
        } catch {
            setPendingProposal(null)
        } finally {
            setBusyDuel(false)
        }
    }

    async function handleSendRematchInvite() {
        if (!activeMatch) return
        setBusyDuel(true)
        setDuelMsg("")
        unlockBlitzAudio()
        try {
            const res = await api.post("/academics/blitz/duel/", {
                action: "REMATCH",
                match_id: activeMatch.match_id,
            })
            if (res.data?.invite_sent) {
                setSentInviteNotice(
                    res.data.detail || "Rematch invite sent! Match starts once your opponent accepts."
                )
            }
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            setDuelMsg(msg || "Could not send rematch invite.")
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
        unlockBlitzAudio()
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
            const remSec = Number(res.data?.remaining_seconds || totalSec)
            deadlineMsRef.current = Date.now() + remSec * 1000
            setSessionTotalSeconds(totalSec)
            setSessionTimeLeft(remSec)
            setSelectedOpt(null)
            setHiddenOptions([])
            setUsedFiftyFifty(false)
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
        if (soundOn) playBlitzTone(520, 0.09)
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
            if (soundOn) playBlitzTone(740, 0.14)
        } else {
            setStreak(0)
            if (soundOn) playBlitzTone(200, 0.2, "sawtooth")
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
                    if (res.data?.match) {
                        setActiveMatch(res.data.match)
                        if (typeof res.data.match.remaining_seconds === "number") {
                            const srvLeft = Math.max(0, Number(res.data.match.remaining_seconds))
                            deadlineMsRef.current = Math.min(deadlineMsRef.current, Date.now() + srvLeft * 1000)
                        }
                    }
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
        setActiveMatch(null)
        setSentInviteNotice("")
        setMode("lobby")
        fetchLobby(false)
    }

    const sortedMatchPlayers: DuelPlayerState[] = useMemo(() => {
        if (!activeMatch) return []
        const list = Object.values(activeMatch.players || {}).map((p) =>
            String(p.user_id) === String(user?.id)
                ? {
                      ...p,
                      score: Math.max(p.score, xpScore),
                      correct: Math.max(p.correct, correctCount),
                      q_index: Math.max(p.q_index, qIndex + (selectedOpt !== null ? 1 : 0)),
                  }
                : p
        )
        return list.sort((a, b) => b.score - a.score || b.correct - a.correct)
    }, [activeMatch, user?.id, xpScore, correctCount, qIndex, selectedOpt])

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
                {mode === "duel" && sortedMatchPlayers.length > 0 && (
                    <div className="rounded-2xl bg-slate-900 text-white p-4 shadow-lg border border-slate-700 space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] font-extrabold text-amber-300">
                            <span>⚔️ {sortedMatchPlayers.length}-PLAYER LIVE STANDINGS</span>
                            <span>{questions.length} Qs / {Math.round(sessionTotalSeconds / 60)}m</span>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {sortedMatchPlayers.map((p, idx) => {
                                const isMe = String(p.user_id) === String(user?.id)
                                const pct = Math.min(100, Math.round((p.q_index / Math.max(1, questions.length)) * 100))
                                return (
                                    <div key={p.user_id} className="rounded-xl bg-slate-800/80 px-3 py-2 space-y-1">
                                        <div className="flex items-center justify-between text-xs font-extrabold">
                                            <span className={isMe ? "text-emerald-400" : "text-sky-300"}>
                                                #{idx + 1} {isMe ? "YOU" : p.name}
                                            </span>
                                            <span className="text-white">
                                                {p.score} XP • Q{Math.min(p.q_index, questions.length)}/{questions.length}
                                            </span>
                                        </div>
                                        <div className="h-1.5 rounded-full bg-slate-950 overflow-hidden">
                                            <div
                                                className={`h-full transition-all ${isMe ? "bg-emerald-400" : "bg-sky-400"}`}
                                                style={{ width: `${pct}%` }}
                                            />
                                        </div>
                                    </div>
                                )
                            })}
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

                    <div className="flex items-center justify-between gap-2">
                        <button type="button" disabled={usedFiftyFifty || selectedOpt !== null} onClick={useFiftyFifty} className="rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-extrabold text-indigo-800 disabled:opacity-40">
                            ✂️ 50/50 {usedFiftyFifty ? "(Used)" : ""}
                        </button>
                        <span className="text-[11px] font-semibold text-slate-400">🛡️ Strict Clock • No Time Extensions</span>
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
        const allFinished = activeMatch ? sortedMatchPlayers.every((p) => p.finished) : true
        const iWon = Boolean(activeMatch && allFinished && winnerId && String(winnerId) === String(user?.id))
        const isDraw = activeMatch && allFinished && winnerId === null
        const champion = sortedMatchPlayers[0]

        return (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center shadow-sm space-y-5">
                {timedOutAutoSubmit && (
                    <div className="rounded-xl bg-amber-100 border border-amber-300 text-amber-950 px-3 py-2 text-xs font-extrabold">
                        ⏱️ Time Limit Reached - Automatically Submitted!
                    </div>
                )}

                <div className="text-4xl">{activeMatch ? (!allFinished ? "⏳" : iWon ? "🏆" : isDraw ? "🤝" : "⚔️") : "⚡"}</div>
                <div className="space-y-1">
                    <h3 className="text-xl font-black text-slate-900">
                        {activeMatch
                            ? !allFinished
                                ? "Waiting for remaining competitors to finish..."
                                : iWon
                                ? "Arena Champion! (+150 Bonus XP)"
                                : isDraw
                                ? "Dead Heat Draw!"
                                : `${champion?.name || "Opponent"} Won This Round`
                            : fridaySchool
                            ? `${fridaySchool.name} Points Recorded!`
                            : "Clinical Lightning Sprint Complete!"}
                    </h3>
                    <p className="text-xs sm:text-sm text-slate-500 font-semibold">
                        You answered {correctCount}/{questions.length} correctly • Best Streak: 🔥 {bestStreak} • {tabSwitches === 0 ? "🛡️ Verified Clean Run" : `⚠️ ${tabSwitches} Tab Exit(s)`}
                    </p>
                </div>

                {activeMatch && sortedMatchPlayers.length > 0 && (
                    <div className="max-w-md mx-auto rounded-xl border border-slate-200 bg-slate-50 divide-y divide-slate-200 text-left">
                        {sortedMatchPlayers.map((p, idx) => {
                            const isMe = String(p.user_id) === String(user?.id)
                            const bonus = allFinished && winnerId && String(winnerId) === String(p.user_id) ? 150 : 0
                            return (
                                <div key={p.user_id} className={`px-4 py-2.5 flex items-center justify-between text-xs ${isMe ? "bg-brand-50/70 font-black" : "font-bold"}`}>
                                    <span>
                                        #{idx + 1} {isMe ? `${p.name} (YOU)` : p.name}
                                        {!p.finished && <span className="ml-2 text-[10px] text-amber-700">(Playing Q{p.q_index}...)</span>}
                                    </span>
                                    <span className="text-brand-800">{p.score + bonus} XP ({p.correct}/{questions.length})</span>
                                </div>
                            )
                        })}
                    </div>
                )}

                {!activeMatch && (
                    <div className="grid grid-cols-2 gap-3 max-w-sm mx-auto">
                        <div className="rounded-xl bg-brand-50 border border-brand-200 p-3">
                            <p className="text-[10px] font-extrabold uppercase text-brand-700">Your Blitz XP</p>
                            <p className="text-lg font-black text-brand-950">{xpScore}</p>
                        </div>
                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3">
                            <p className="text-[10px] font-extrabold uppercase text-slate-500">Accuracy</p>
                            <p className="text-lg font-black text-slate-900">{Math.round((correctCount / Math.max(1, questions.length)) * 100)}%</p>
                        </div>
                    </div>
                )}

                {sentInviteNotice && (
                    <p className="rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs font-bold px-3 py-2 max-w-md mx-auto">{sentInviteNotice}</p>
                )}

                {duelMsg && (
                    <p className="rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-bold px-3 py-2 max-w-md mx-auto">{duelMsg}</p>
                )}

                <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                    {activeMatch && (
                        <button
                            type="button"
                            disabled={busyDuel}
                            onClick={handleSendRematchInvite}
                            className="rounded-xl bg-brand-600 hover:bg-brand-700 text-white font-black text-xs px-5 py-3 shadow-sm"
                        >
                            🔄 Send Rematch Invite ({sortedMatchPlayers.length}P)
                        </button>
                    )}
                    <button
                        type="button"
                        onClick={() =>
                            shareWhatsApp(
                                `⚡ I just scored ${xpScore} XP (${correctCount}/${questions.length}) in the NursifyGH N&MC Blitz Arena! Join a live 2-4 player clinical battle now: https://nursifygh.vercel.app/leaderboard?blitz=1`
                            )
                        }
                        className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs px-4 py-3"
                    >
                        📲 Challenge on WhatsApp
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
                    ⚔️ 24/7 Blitz &amp; Group Battles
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
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-2 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-3 py-1 text-[11px] font-extrabold text-emerald-300">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                                    {openChallengers.length + (isReady ? 1 : 0)} READY NOW
                                </span>
                                {activeBattles > 0 && (
                                    <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-500/20 border border-amber-400/30 px-3 py-1 text-[11px] font-extrabold text-amber-200">
                                        ⚔️ {activeBattles} LIVE {activeBattles === 1 ? "BATTLE" : "BATTLES"}
                                    </span>
                                )}
                            </div>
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
                            <h2 className="text-xl sm:text-2xl font-black tracking-tight">24/7 N&amp;MC Blitz &amp; 2-4 Player Battles</h2>
                            <p className="text-xs sm:text-sm text-slate-300 mt-1">
                                Challenges and room starts require explicit acceptance-nothing launches automatically without your tap.
                            </p>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-slate-100">
                            <div>
                                <h3 className="text-sm sm:text-base font-black text-slate-900">⚔️ Live Peer Challenge (2, 3, or 4 Players)</h3>
                                <p className="text-xs text-slate-500">Choose players, questions &amp; timer below, then go Ready or open a group room.</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setSoundOn(true)
                                        unlockBlitzAudio()
                                        requestBlitzBrowserNotifications()
                                        playChallengeFanfare()
                                        flashToast("🔔 Challenge chime & vibration tested!")
                                    }}
                                    className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2.5 text-xs font-extrabold text-slate-700"
                                >
                                    🔔 Test Alert
                                </button>
                                <button
                                    type="button"
                                    onClick={() => handleToggleReady()}
                                    className={`rounded-xl px-4 py-2.5 text-xs font-black transition-all flex items-center gap-2 ${
                                        isReady ? "bg-emerald-600 text-white shadow-md ring-2 ring-emerald-300" : "bg-slate-900 text-white hover:bg-slate-800"
                                    }`}
                                >
                                    <span className={`h-2.5 w-2.5 rounded-full ${isReady ? "bg-white animate-ping" : "bg-slate-400"}`} />
                                    {isReady
                                        ? `READY (${duelMaxPlayers}P • ${duelQuestionCount}Q • ${duelDurationMinutes}m)${syncingReady ? "..." : ""}`
                                        : "Turn ON Battle Request"}
                                </button>
                            </div>
                        </div>

                        <div className="rounded-xl bg-slate-50 border border-slate-200 p-3.5 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                                    ⚙️ Your Match Terms
                                </span>
                                {duelQuestionCount === DEFAULT_DUEL_Q &&
                                duelDurationMinutes === DEFAULT_DUEL_MINS &&
                                duelMaxPlayers === DEFAULT_MAX_PLAYERS ? (
                                    <span className="rounded-full bg-emerald-100 text-emerald-800 px-2.5 py-0.5 text-[10px] font-extrabold">
                                        Default: 2 Players • 10 Qs • 7 Mins
                                    </span>
                                ) : (
                                    <button
                                        type="button"
                                        onClick={() => handleRuleChange(DEFAULT_DUEL_Q, DEFAULT_DUEL_MINS, DEFAULT_MAX_PLAYERS)}
                                        className="text-[11px] font-extrabold text-brand-700 underline"
                                    >
                                        Reset to Default (2P • 10 Qs • 7m)
                                    </button>
                                )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                <div className="space-y-1.5">
                                    <p className="text-[11px] font-bold text-slate-500">Competitors</p>
                                    <div className="grid grid-cols-3 gap-1.5">
                                        {[2, 3, 4].map((pOpt) => (
                                            <button
                                                key={pOpt}
                                                type="button"
                                                onClick={() => handleRuleChange(duelQuestionCount, duelDurationMinutes, pOpt)}
                                                className={`rounded-lg py-1.5 text-xs font-black border transition-all ${
                                                    duelMaxPlayers === pOpt
                                                        ? "bg-emerald-700 text-white border-emerald-700"
                                                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                                                }`}
                                            >
                                                {pOpt}P{pOpt === DEFAULT_MAX_PLAYERS ? "*" : ""}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <p className="text-[11px] font-bold text-slate-500">Questions</p>
                                    <div className="grid grid-cols-4 gap-1.5">
                                        {[5, 10, 15, 20].map((qOpt) => (
                                            <button
                                                key={qOpt}
                                                type="button"
                                                onClick={() => handleRuleChange(qOpt, duelDurationMinutes, duelMaxPlayers)}
                                                className={`rounded-lg py-1.5 text-xs font-black border transition-all ${
                                                    duelQuestionCount === qOpt
                                                        ? "bg-slate-900 text-white border-slate-900"
                                                        : "bg-white text-slate-700 border-slate-200 hover:border-slate-400"
                                                }`}
                                            >
                                                {qOpt}Q{qOpt === DEFAULT_DUEL_Q ? "*" : ""}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <p className="text-[11px] font-bold text-slate-500">Time Limit</p>
                                    <div className="grid grid-cols-4 gap-1.5">
                                        {[3, 5, 7, 10].map((mOpt) => (
                                            <button
                                                key={mOpt}
                                                type="button"
                                                onClick={() => handleRuleChange(duelQuestionCount, mOpt, duelMaxPlayers)}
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

                        {pendingProposal && (
                            <div className="rounded-xl bg-amber-50 border-2 border-amber-400 p-3.5 space-y-2.5 shadow-sm">
                                <div className="flex items-center justify-between gap-2">
                                    <p className="text-xs sm:text-sm font-black text-amber-950">
                                        {pendingProposal.kind === "rematch" ? "🔄" : "⚔️"} {pendingProposal.from_user.name}{" "}
                                        {pendingProposal.kind === "rematch" ? "invites you to a Rematch!" : "challenges you to a Duel!"}
                                    </p>
                                    <span className="rounded-full bg-amber-200 text-amber-950 px-2.5 py-0.5 text-[10px] font-black">
                                        {pendingProposal.question_count} Qs • {pendingProposal.duration_minutes} Mins
                                    </span>
                                </div>
                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        disabled={busyDuel}
                                        onClick={() => handleRespondProposal(true)}
                                        className="flex-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-2"
                                    >
                                        ✅ Accept &amp; Start Battle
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

                        {sentInviteNotice && (
                            <div className="rounded-xl bg-emerald-50 border border-emerald-300 text-emerald-950 text-xs font-bold px-3.5 py-2.5 flex items-center justify-between gap-2">
                                <span>{sentInviteNotice}</span>
                                <button type="button" onClick={() => setSentInviteNotice("")} className="text-[11px] underline shrink-0">
                                    Dismiss
                                </button>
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
                                        ? `Your ${duelMaxPlayers}-Player request (${duelQuestionCount} Qs • ${duelDurationMinutes}m) is LIVE! Sound chime & notifications are armed.`
                                        : "No open challenger waiting right now. Turn ON your Battle Request above or create a 2-4 Player Room Code below!"}
                                </div>
                            ) : (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    {openChallengers.map((ch) => {
                                        const chPlayers = ch.max_players || 2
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
                                                        {chPlayers}P • {ch.question_count}Q • {ch.duration_minutes}m
                                                    </span>
                                                </div>

                                                <div className="flex gap-1.5">
                                                    <button
                                                        type="button"
                                                        disabled={busyDuel}
                                                        onClick={() => handleSendChallenge(ch)}
                                                        className="flex-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-black text-xs py-2 px-2.5"
                                                    >
                                                        Challenge ({ch.question_count}Q • {ch.duration_minutes}m) ⚔️
                                                    </button>
                                                    {differs && (
                                                        <button
                                                            type="button"
                                                            disabled={busyDuel}
                                                            onClick={() =>
                                                                handleSendChallenge(ch, {
                                                                    q: duelQuestionCount,
                                                                    m: duelDurationMinutes,
                                                                })
                                                            }
                                                            className="shrink-0 rounded-lg bg-white border border-slate-300 hover:border-brand-500 text-slate-800 font-extrabold text-[11px] px-2.5 py-2"
                                                        >
                                                            Send {duelQuestionCount}Q/{duelDurationMinutes}m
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
                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2.5">
                                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">
                                    Group Battle Room ({duelMaxPlayers} Players • {duelQuestionCount} Qs • {duelDurationMinutes}m)
                                </p>
                                {activeRoom ? (
                                    <div className="space-y-2.5">
                                        <div className="flex items-center justify-between rounded-lg bg-white border border-brand-300 px-3 py-2">
                                            <div>
                                                <span className="font-mono font-black text-sm text-brand-800">{activeRoom.code}</span>
                                                <span className="ml-2 text-[11px] font-extrabold text-emerald-700">
                                                    ({activeRoom.players.length}/{activeRoom.max_players} Joined)
                                                </span>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    navigator.clipboard?.writeText(activeRoom.code)
                                                    flashToast(`Copied room code ${activeRoom.code}!`)
                                                }}
                                                className="text-xs font-extrabold text-brand-700 underline"
                                            >
                                                Copy
                                            </button>
                                        </div>

                                        <div className="flex flex-wrap gap-1.5">
                                            {activeRoom.players.map((p) => (
                                                <span key={p.user_id} className="rounded-full bg-emerald-100 text-emerald-900 px-2.5 py-0.5 text-[11px] font-bold">
                                                    ✓ {p.name}
                                                </span>
                                            ))}
                                        </div>

                                        <div className="flex flex-wrap gap-2">
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    shareWhatsApp(
                                                        `⚔️ Join our ${activeRoom.max_players}-Player N&MC Nursing Battle (${activeRoom.question_count} Qs • ${activeRoom.duration_minutes} Mins) on NursifyGH!\n\nOpen https://nursifygh.vercel.app/leaderboard?blitz=1 and enter Room Code: *${activeRoom.code}*`
                                                    )
                                                }
                                                className="flex-1 rounded-lg bg-emerald-600 text-white font-extrabold text-xs py-2 px-3"
                                            >
                                                📲 Invite on WhatsApp
                                            </button>
                                            {String(activeRoom.host_id) === String(user?.id) && activeRoom.players.length >= 2 && (
                                                <button
                                                    type="button"
                                                    disabled={busyDuel}
                                                    onClick={handleStartRoomNow}
                                                    className="rounded-lg bg-slate-900 text-white font-black text-xs py-2 px-3"
                                                >
                                                    Start Match ({activeRoom.players.length}P)
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={handleLeaveRoom}
                                                className="rounded-lg bg-white border border-slate-300 text-slate-700 font-bold text-xs py-2 px-2.5"
                                            >
                                                Leave
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button
                                        type="button"
                                        disabled={busyDuel}
                                        onClick={handleCreateGroupRoom}
                                        className="w-full rounded-lg bg-brand-600 hover:bg-brand-700 text-white font-extrabold text-xs py-2.5"
                                    >
                                        Create {duelMaxPlayers}-Player Code ({duelQuestionCount} Qs • {duelDurationMinutes}m)
                                    </button>
                                )}
                            </div>

                            <div className="rounded-xl bg-slate-50 border border-slate-200 p-3 space-y-2">
                                <p className="text-[11px] font-extrabold uppercase tracking-wider text-slate-600">Have a Battle Code? Join Room</p>
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={joinCodeInput}
                                        onChange={(e) => setJoinCodeInput(e.target.value.toUpperCase())}
                                        placeholder="e.g. NMC-482"
                                        maxLength={8}
                                        className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-bold uppercase"
                                    />
                                    <button type="button" disabled={busyDuel || !joinCodeInput.trim()} onClick={handleJoinGroupRoom} className="shrink-0 rounded-lg bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs px-3.5 py-2 disabled:opacity-40">
                                        Join
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
                        <div className="flex items-center justify-between">
                            <h3 className="text-sm font-black text-slate-900">🏅 Top Individual Blitz Candidates</h3>
                            <span className="text-[11px] font-semibold text-slate-400">Blitz XP + Arena Wins + Accuracy</span>
                        </div>

                        {loadingLobby ? (
                            <p className="text-xs text-slate-500 py-4 text-center">Loading live Blitz standings...</p>
                        ) : individuals.length === 0 ? (
                            <div className="rounded-xl bg-slate-50 p-5 text-center text-xs text-slate-500">
                                No Blitz runs recorded yet. Play a <strong>15-Q Solo Sprint</strong> or win a <strong>2-4 Player Battle</strong> to claim #1!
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
