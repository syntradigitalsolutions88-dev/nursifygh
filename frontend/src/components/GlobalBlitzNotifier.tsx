import { useCallback, useEffect, useRef, useState } from "react"
import { useLocation, useNavigate } from "react-router-dom"
import { api } from "../api/client"
import { useAuth } from "../contexts/AuthContext"
import {
    playChallengeFanfare,
    playMatchStartFanfare,
    triggerBackgroundChallengeAlert,
    unlockBlitzAudio,
} from "../utils/blitzSound"

interface IncomingProposal {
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

export default function GlobalBlitzNotifier() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const location = useLocation()

    const [isReady, setIsReady] = useState(false)
    const [proposal, setProposal] = useState<IncomingProposal | null>(null)
    const [busy, setBusy] = useState(false)

    const lastProposalIdRef = useRef<string>("")
    const lastMatchIdRef = useRef<string>("")

    const isInsideBlitzScreen =
        location.pathname === "/leaderboard" && location.search.includes("blitz=1")

    useEffect(() => {
        if (!user) return
        const onInteract = () => unlockBlitzAudio()
        window.addEventListener("pointerdown", onInteract, { once: true })
        return () => window.removeEventListener("pointerdown", onInteract)
    }, [user])

    const checkIncomingChallenges = useCallback(async () => {
        if (!user || isInsideBlitzScreen) return
        try {
            const res = await api.get("/academics/blitz/lobby/", { params: { light: 1 } })
            const d = res.data || {}
            setIsReady(Boolean(d.is_ready))

            if (d.active_match_id && String(d.active_match_id) !== lastMatchIdRef.current) {
                lastMatchIdRef.current = String(d.active_match_id)
                playMatchStartFanfare()
                triggerBackgroundChallengeAlert(
                    "1v1 Duel Started!",
                    "A classmate accepted your 1v1 challenge. Entering Arena..."
                )
                navigate("/leaderboard?blitz=1")
                return
            }

            const incoming: IncomingProposal | null = d.pending_proposal || null
            setProposal(incoming)
            if (incoming && incoming.proposal_id !== lastProposalIdRef.current) {
                lastProposalIdRef.current = incoming.proposal_id
                playChallengeFanfare()
                triggerBackgroundChallengeAlert(
                    `1v1 Challenge from ${incoming.from_user.name}!`,
                    `${incoming.question_count} Questions • ${incoming.duration_minutes} Mins — Tap to battle!`
                )
            }
        } catch {
            // Silent background check
        }
    }, [user, isInsideBlitzScreen, navigate])

    useEffect(() => {
        if (!user || isInsideBlitzScreen) return
        checkIncomingChallenges()
        const timer = window.setInterval(checkIncomingChallenges, isReady ? 3000 : 12000)
        return () => window.clearInterval(timer)
    }, [user, isInsideBlitzScreen, isReady, checkIncomingChallenges])

    async function handleRespond(accept: boolean) {
        if (!proposal) return
        setBusy(true)
        unlockBlitzAudio()
        try {
            const res = await api.post("/academics/blitz/duel/", {
                action: "RESPOND_PROPOSAL",
                accept,
            })
            setProposal(null)
            if (accept && res.data?.accepted) {
                playMatchStartFanfare()
                navigate("/leaderboard?blitz=1")
            }
        } catch {
            setProposal(null)
        } finally {
            setBusy(false)
        }
    }

    if (!user || isInsideBlitzScreen || !proposal) return null

    return (
        <div className="fixed bottom-4 right-4 left-4 sm:left-auto sm:w-96 z-50 rounded-2xl bg-slate-950 text-white border-2 border-emerald-400 p-4 shadow-2xl space-y-3 animate-bounce">
            <div className="flex items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] font-black text-emerald-300">
                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
                    LIVE 1V1 CHALLENGE
                </span>
                <span className="rounded-md bg-amber-400/20 text-amber-200 px-2 py-0.5 text-[10px] font-extrabold">
                    {proposal.question_count} Qs • {proposal.duration_minutes}m
                </span>
            </div>

            <div>
                <p className="text-sm font-black text-white">
                    ⚔️ {proposal.from_user.name} challenged you!
                </p>
                <p className="text-xs text-slate-300 mt-0.5">
                    {proposal.from_user.program} L{proposal.from_user.level} • Agree to {proposal.question_count} questions in {proposal.duration_minutes} mins?
                </p>
            </div>

            <div className="flex gap-2">
                <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleRespond(true)}
                    className="flex-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs py-2.5"
                >
                    ✅ Accept &amp; Battle
                </button>
                <button
                    type="button"
                    disabled={busy}
                    onClick={() => handleRespond(false)}
                    className="rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs px-3.5 py-2.5"
                >
                    Decline
                </button>
            </div>
        </div>
    )
}
