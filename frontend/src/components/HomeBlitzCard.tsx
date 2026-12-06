import { useEffect, useState } from "react"
import { useNavigate } from "react-router-dom"
import { api } from "../api/client"

interface IndividualEntry {
    rank: number
    name: string
    total_xp: number
    duel_wins: number
    is_current_user: boolean
}

export default function HomeBlitzCard() {
    const navigate = useNavigate()
    const [readyCount, setReadyCount] = useState(0)
    const [myStats, setMyStats] = useState<IndividualEntry | null>(null)
    const [topLeader, setTopLeader] = useState<IndividualEntry | null>(null)

    useEffect(() => {
        let mounted = true
        api.get("/academics/blitz/lobby/")
            .then((res) => {
                if (!mounted) return
                const d = res.data || {}
                const openList = Array.isArray(d.open_challengers) ? d.open_challengers : []
                setReadyCount(openList.length + (d.is_ready ? 1 : 0))
                const ranks: IndividualEntry[] = Array.isArray(d.individuals) ? d.individuals : []
                setTopLeader(ranks[0] || null)
                setMyStats(ranks.find((r) => r.is_current_user) || null)
            })
            .catch(() => {})
        return () => {
            mounted = false
        }
    }, [])

    const isFriday = new Date().getDay() === 5

    return (
        <div className="rounded-2xl bg-gradient-to-br from-slate-900 via-brand-950 to-emerald-950 text-white p-4 sm:p-5 shadow-md border border-emerald-900/50 space-y-3.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/30 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-300">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-ping" />
                        24/7 BLITZ &amp; 1V1 ARENA
                    </span>
                    {isFriday && (
                        <span className="rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-[10px] font-extrabold text-amber-200">
                            🏆 FRIDAY INTER-SCHOOL LIVE
                        </span>
                    )}
                </div>
                <span className="text-[11px] font-bold text-emerald-200">
                    {readyCount} {readyCount === 1 ? "Student" : "Students"} Ready
                </span>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="space-y-1">
                    <h3 className="text-base sm:text-lg font-black tracking-tight">
                        {isFriday ? "Friday Inter-School Cup & 1v1 Duels" : "Live 1v1 Nursing Duels & 10-Min Blitz"}
                    </h3>
                    <p className="text-xs text-slate-300 leading-relaxed">
                        {myStats
                            ? `Your Rank: #${myStats.rank} • ${myStats.total_xp} Blitz XP • ${myStats.duel_wins} Duel ${myStats.duel_wins === 1 ? "Win" : "Wins"}`
                            : topLeader
                            ? `#1 Leader: ${topLeader.name} (${topLeader.total_xp} XP) — Enter the arena to claim your rank!`
                            : "Challenge a classmate head-to-head with a friend code or play a 10-minute N&MC Sprint."}
                    </p>
                </div>

                <button
                    type="button"
                    onClick={() => navigate("/leaderboard?blitz=1")}
                    className="shrink-0 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-black text-xs px-4 py-3 shadow-sm transition-all"
                >
                    ⚔️ Enter 1v1 Arena →
                </button>
            </div>
        </div>
    )
}
