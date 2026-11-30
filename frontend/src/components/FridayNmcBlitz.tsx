import { useEffect, useState } from "react"
import { Link } from "react-router-dom"

interface CollegeStanding {
    rank: number
    college: string
    region: string
    activeCandidates: number
    avgAccuracy: number
}

const DEFAULT_COLLEGE_STANDINGS: CollegeStanding[] = [
    { rank: 1, college: "Korle Bu NMTC", region: "Greater Accra", activeCandidates: 142, avgAccuracy: 84 },
    { rank: 2, college: "Kumasi NMTC (KATH)", region: "Ashanti", activeCandidates: 128, avgAccuracy: 82 },
    { rank: 3, college: "Holy Family NMTC, Berekum", region: "Bono", activeCandidates: 96, avgAccuracy: 81 },
    { rank: 4, college: "College of Health, Yamfo", region: "Ahafo", activeCandidates: 89, avgAccuracy: 80 },
    { rank: 5, college: "Pantang Nurses Training College", region: "Greater Accra", activeCandidates: 84, avgAccuracy: 79 },
    { rank: 6, college: "Sunyani NMTC", region: "Bono", activeCandidates: 77, avgAccuracy: 78 },
]

function getNextFridayBlitzCountdown(): { isLive: boolean; label: string } {
    const now = new Date()
    const day = now.getDay() // 5 = Friday
    const hour = now.getHours()
    const mins = now.getMinutes()

    // Live window: Friday 20:00 to 21:00 local time
    if (day === 5 && hour === 20) {
        return { isLive: true, label: `LIVE NOW • ${60 - mins} min remaining in tonight's Blitz` }
    }

    const daysUntilFriday = (5 - day + 7) % 7 || (hour >= 21 ? 7 : 0)
    const next = new Date(now)
    next.setDate(now.getDate() + daysUntilFriday)
    next.setHours(20, 0, 0, 0)

    const diffMs = Math.max(0, next.getTime() - now.getTime())
    const totalHrs = Math.floor(diffMs / (1000 * 60 * 60))
    const d = Math.floor(totalHrs / 24)
    const h = totalHrs % 24
    const m = Math.floor((diffMs / (1000 * 60)) % 60)

    return {
        isLive: false,
        label: `Next Blitz: Friday 8:00 PM (${d}d ${h}h ${m}m)`,
    }
}

export default function FridayNmcBlitz() {
    const [countdown, setCountdown] = useState(() => getNextFridayBlitzCountdown())
    const [selectedCampus, setSelectedCampus] = useState<string>(() => {
        return localStorage.getItem("nursify_campus_choice") || "Holy Family NMTC, Berekum"
    })

    useEffect(() => {
        const id = window.setInterval(() => setCountdown(getNextFridayBlitzCountdown()), 30000)
        return () => window.clearInterval(id)
    }, [])

    function handleCampusChange(val: string) {
        setSelectedCampus(val)
        localStorage.setItem("nursify_campus_choice", val)
    }

    return (
        <section className="space-y-5">
            {/* Friday Night NMC Blitz Banner */}
            <div className="rounded-2xl border border-brand-200 bg-gradient-to-r from-slate-900 via-slate-800 to-teal-900 p-6 text-white shadow-lg">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1.5 max-w-xl">
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-teal-300">
                            <span className={`h-2 w-2 rounded-full ${countdown.isLive ? "bg-emerald-400 animate-ping" : "bg-amber-400"}`} />
                            <span>{countdown.label}</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                            Friday Night NMC Blitz (20 Questions • 15 Minutes)
                        </h2>
                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                            Compete every Friday at 8:00 PM with nursing &amp; midwifery students across Ghana. Your score boosts your college&apos;s national ranking!
                        </p>
                    </div>

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                        <Link
                            to="/cbt-simulator?mode=blitz&questions=20&minutes=15"
                            className="inline-flex items-center justify-center rounded-xl bg-teal-400 px-4 py-2.5 text-xs sm:text-sm font-black text-slate-950 shadow hover:bg-teal-300 transition"
                        >
                            ⚡ Enter 15-Min Blitz Arena
                        </Link>
                    </div>
                </div>
            </div>

            {/* College vs. College Leaderboard */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-base font-black text-gray-900">College vs. College Standings</h3>
                        <p className="text-xs text-gray-500">
                            Represent your training college in weekly CBT &amp; Blitz rounds.
                        </p>
                    </div>
                    <select
                        value={selectedCampus}
                        onChange={(e) => handleCampusChange(e.target.value)}
                        aria-label="Select your nursing or midwifery college"
                        className="rounded-xl border border-gray-300 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-800"
                    >
                        {DEFAULT_COLLEGE_STANDINGS.map((c) => (
                            <option key={c.college} value={c.college}>
                                My Campus: {c.college}
                            </option>
                        ))}
                        <option value="Other NMTC / Health Training Institution">Other NMTC / Health College</option>
                    </select>
                </div>

                <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 overflow-hidden">
                    {DEFAULT_COLLEGE_STANDINGS.map((row) => {
                        const isMine = row.college === selectedCampus
                        return (
                            <div
                                key={row.college}
                                className={`flex items-center justify-between gap-3 px-4 py-3 text-sm ${
                                    isMine ? "bg-brand-50/70" : "bg-white"
                                }`}
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <span className="w-6 text-center font-black text-xs text-gray-500">#{row.rank}</span>
                                    <div className="min-w-0">
                                        <div className="font-bold text-gray-900 truncate flex items-center gap-2">
                                            <span>{row.college}</span>
                                            {isMine && (
                                                <span className="rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                                                    Your Campus
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-xs text-gray-500">
                                            {row.region} Region • {row.activeCandidates} active candidates
                                        </div>
                                    </div>
                                </div>
                                <div className="shrink-0 text-right">
                                    <div className="font-black text-brand-700">{row.avgAccuracy}%</div>
                                    <div className="text-[10px] uppercase tracking-wider text-gray-400">Blitz Avg</div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}
