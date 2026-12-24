import { useEffect, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { api } from "../api/client"
import { useAuth } from "../contexts/AuthContext"
import AppShell from "../components/shell/AppShell"
import FridayNmcBlitz from "../components/FridayNmcBlitz"
import LiveAiQuizArena from "../components/LiveAiQuizArena"

import { ALLIED_HEALTH_PROGRAM_LIST, NURSING_PROGRAM_LIST, getProgramLabel, getProgramShortCode, getRegulatoryCouncilCode } from "../types/api"
interface LeaderboardEntry {
    rank: number
    name: string
    average_score: number
    raw_average_score?: number
    total_quizzes: number
    total_questions?: number
    program?: string
    level?: number
    is_current_user: boolean
}

function maskStudentName(rawName?: string): string {
    const parts = (rawName || "").trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return "Student"
    if (parts.length === 1) return parts[0]
    return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`
}

function getInitials(maskedName: string): string {
    const parts = maskedName.replace(/\./g, "").trim().split(/\s+/).filter(Boolean)
    if (parts.length === 0) return "ST"
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase()
    return `${parts[0][0]}${parts[1][0]}`.toUpperCase()
}

function formatProgramLabel(program?: string): string {
    if (String(program || "").toUpperCase() === "ALL") return "All Programmes (Global)"
    return getProgramLabel(program)
}

export default function LeaderboardPage() {
  useEffect(() => {
    const k = "nursify_feat_ping_LEADERBOARD"
    try {
      const last = Number(sessionStorage.getItem(k) || "0")
      if (Date.now() - last < 15 * 60 * 1000) return
      sessionStorage.setItem(k, String(Date.now()))
    } catch {}
    api.post("/accounts/telemetry/event/", {
      event_type: "PAGE_VISIT",
      feature_key: "LEADERBOARD",
      feature_label: "Cohort Leaderboard & Blitz",
      route_path: "/leaderboard",
    }).catch(() => {})
  }, [])

    const { user } = useAuth()
    const [searchParams] = useSearchParams()
    const [activeTab, setActiveTab] = useState<"arena" | "cohort" | "blitz">(() =>
        searchParams.get("blitz") === "1" ? "blitz" : "arena"
    )
    const isAdmin = Boolean(user?.is_staff || user?.is_superuser)
    const [selectedProgram, setSelectedProgram] = useState<string>(() =>
        isAdmin ? "ALL" : (user?.program || "GENERAL")
    )
    const [selectedLevel, setSelectedLevel] = useState<string>(() =>
        isAdmin ? "ALL" : String(user?.level || "100")
    )

    useEffect(() => {
        if (isAdmin) {
            setSelectedProgram((prev) => prev || "ALL")
            setSelectedLevel((prev) => prev || "ALL")
            return
        }
        if (user?.program) setSelectedProgram(user.program)
        if (user?.level) setSelectedLevel(String(user.level))
    }, [isAdmin, user?.program, user?.level])

    const activeProgram = isAdmin ? selectedProgram : (user?.program || "GENERAL")
    const activeLevel = isAdmin ? selectedLevel : String(user?.level || "100")

    useEffect(() => {
        if (searchParams.get("blitz") === "1") setActiveTab("blitz")
    }, [searchParams])

    const { data, isLoading, isError } = useQuery({
        queryKey: ["leaderboard", activeProgram, activeLevel, isAdmin],
        queryFn: async () => {
            const res = await api.get("/academics/leaderboard/", {
                params: isAdmin ? { program: activeProgram, level: activeLevel } : undefined,
            })
            return res.data
        },
        retry: 1,
    })

    const leaderboard: LeaderboardEntry[] = (data?.leaderboard || []).map((item: LeaderboardEntry) => ({
        ...item,
        name: maskStudentName(item.name),
    }))
    const myRank: number | null = data?.my_rank ?? null
    const myScore: number = data?.my_score ?? 0
    const top3 = leaderboard.slice(0, 3)
    const rest = leaderboard.slice(3)
    const programLabel = formatProgramLabel(activeProgram)

    return (
        <AppShell>
            <div className="max-w-4xl lg:max-w-5xl mx-auto space-y-5 pb-12 px-3 sm:px-4">
                {/* Header */}
                <header className="text-center space-y-1.5 pt-3">
                    <h1 className="text-2xl sm:text-3xl font-black text-gray-900 tracking-tight">
                        Arena &amp; Rankings
                    </h1>
                    <p className="text-gray-500 font-semibold text-xs sm:text-sm">
                        {programLabel} • {activeLevel === "ALL" ? "All Levels" : `Level ${activeLevel}`}
                    </p>
                </header>

                                {/* Free & Expired Cohort Rank Access Banner */}
                {!isAdmin && !user?.has_active_subscription && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50/90 px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="text-xs text-amber-950 space-y-0.5">
                            <p className="font-extrabold">
                                {myRank
                                    ? `Your Current Cohort Position: #${myRank} (${myScore}% Mastery Score)`
                                    : "Free Leaderboard Access Active — View Your Cohort Position Anytime"}
                            </p>
                            <p className="text-amber-800">
                                {myRank
                                    ? "You can always view your live ranking here. Take free daily quizzes or upgrade to climb higher."
                                    : `Complete any free daily ${getRegulatoryCouncilCode(activeProgram)} practice quiz to place your name on your programme & level leaderboard.`}
                            </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <Link
                                to="/courses"
                                className="rounded-xl bg-teal-700 hover:bg-teal-800 px-3 py-1.5 text-xs font-bold text-white"
                            >
                                Free Practice
                            </Link>
                            <Link
                                to="/subscribe"
                                className="rounded-xl border border-amber-300 bg-white hover:bg-amber-100 px-3 py-1.5 text-xs font-bold text-amber-900"
                            >
                                Unlock Full Pass
                            </Link>
                        </div>
                    </div>
                )}

                {/* Clean 3-Tab Menu Bar */}
                <nav
                    aria-label="Leaderboard sections"
                    className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1.5 border border-slate-200 shadow-xs"
                >
                    <button
                        type="button"
                        onClick={() => setActiveTab("arena")}
                        className={`rounded-xl py-2.5 px-2 text-xs sm:text-sm font-extrabold transition-all ${
                            activeTab === "arena"
                                ? "bg-emerald-700 text-white shadow-sm"
                                : "text-slate-700 hover:bg-white/70"
                        }`}
                    >
                        ⚔️ Live AI Arena
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab("cohort")}
                        className={`rounded-xl py-2.5 px-2 text-xs sm:text-sm font-extrabold transition-all ${
                            activeTab === "cohort"
                                ? "bg-emerald-700 text-white shadow-sm"
                                : "text-slate-700 hover:bg-white/70"
                        }`}
                    >
                        🏆 Cohort Ranks
                    </button>
                    <button
                        type="button"
                        onClick={() => setActiveTab("blitz")}
                        className={`rounded-xl py-2.5 px-2 text-xs sm:text-sm font-extrabold transition-all ${
                            activeTab === "blitz"
                                ? "bg-emerald-700 text-white shadow-sm"
                                : "text-slate-700 hover:bg-white/70"
                        }`}
                    >
                        ⚡ Friday Blitz
                    </button>
                </nav>

                {/* TAB 1: Live Anti-Cheat AI Quiz Arena (with Strict Level & Programme Courses) */}
                {activeTab === "arena" && (
                    <LiveAiQuizArena
                        selectedProgram={activeProgram}
                        selectedLevel={activeLevel}
                        onProgramChange={setSelectedProgram}
                        onLevelChange={setSelectedLevel}
                    />
                )}

                {/* TAB 2: Programme & Level Cohort Leaderboard */}
                {activeTab === "cohort" && (
                    <div className="space-y-6">
                        {/* Cohort Filter: Admin Switcher vs Locked Student Cohort */}
                        {isAdmin ? (
                            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2.5">
                                <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-700">Admin Cohort Switcher</span>
                                    <span className="text-[11px] text-slate-500">Students see only their own cohort</span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">Programme</label>
                                        <select value={selectedProgram} onChange={(e) => setSelectedProgram(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900">
                                            <option value="ALL">All Programmes (Global)</option>
                                            <optgroup label="Nursing & Midwifery (N&MC)">
                                                {NURSING_PROGRAM_LIST.map((code) => (
                                                    <option key={code} value={code}>{getProgramLabel(code)}</option>
                                                ))}
                                            </optgroup>
                                            <optgroup label="Allied Health & Medical (AHPC / MDC)">
                                                {ALLIED_HEALTH_PROGRAM_LIST.map((code) => (
                                                    <option key={code} value={code}>{getProgramLabel(code)}</option>
                                                ))}
                                            </optgroup>
                                        </select>
                                    </div>
                                    <div>
                                        <label className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-500 mb-1">Level</label>
                                        <select value={selectedLevel} onChange={(e) => setSelectedLevel(e.target.value)} className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm font-bold text-slate-900">
                                            <option value="ALL">All Levels (100–600)</option>
                                            <option value="100">Level 100</option>
                                            <option value="200">Level 200</option>
                                            <option value="300">Level 300</option>
                                            <option value="400">Level 400</option>
                                            <option value="500">Level 500</option>
                                            <option value="600">Level 600</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        ) : (
                            <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-xs flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">Your Cohort Board</p>
                                    <p className="text-sm font-extrabold text-slate-900">{programLabel} • {activeLevel === "ALL" ? "All Levels" : `Level ${activeLevel}`}</p>
                                </div>
                                <span className="rounded-full bg-brand-50 border border-brand-200 px-2.5 py-1 text-[11px] font-bold text-brand-800">Fair Mastery Rating</span>
                            </div>
                        )}

                        {myRank && (
                            <div className="bg-gray-900 rounded-2xl p-6 text-white shadow-xl flex items-center justify-between gap-4 relative overflow-hidden">
                                <div className="absolute top-0 right-0 w-64 h-64 bg-brand-500 opacity-20 rounded-full blur-3xl -mr-20 -mt-20" />
                                <div className="relative z-10">
                                    <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">
                                        Your Standing
                                    </p>
                                    <div className="flex items-baseline gap-2">
                                        <span className="text-4xl font-black">#{myRank}</span>
                                        <span className="text-gray-400 text-sm">
                                            of {leaderboard.length} ranked
                                        </span>
                                    </div>
                                </div>
                                <div className="relative z-10 text-right">
                                    <p className="text-gray-400 text-xs font-bold uppercase tracking-widest mb-1">
                                        Avg. Score
                                    </p>
                                    <p className="text-4xl font-black text-brand-400">{myScore}%</p>
                                </div>
                            </div>
                        )}

                        {isLoading ? (
                            <div className="text-center py-16 text-gray-400 font-medium">
                                Loading {programLabel} Level {activeLevel} rankings...
                            </div>
                        ) : isError ? (
                            <div className="text-center py-12 bg-red-50 text-red-600 rounded-xl border border-red-200">
                                Failed to load leaderboard.
                            </div>
                        ) : leaderboard.length === 0 ? (
                            <div className="text-center py-16 bg-gray-50 rounded-2xl border border-gray-200 border-dashed px-4">
                                <p className="text-lg font-bold text-gray-700">
                                    No rankings yet for {programLabel} Level {activeLevel}.
                                </p>
                                <p className="text-gray-500 mt-1 text-sm">
                                    Complete at least 1 Level {activeLevel} quiz to appear on this cohort board.
                                </p>
                            </div>
                        ) : (
                            <div className="space-y-6">
                                {/* TOP 3 PODIUM */}
                                <div className="grid grid-cols-3 gap-2 sm:gap-4 items-end pt-8">
                                    {top3[1] && (
                                        <div
                                            className={`relative rounded-xl border p-3 sm:p-4 text-center shadow-sm min-w-0 ${
                                                top3[1].is_current_user
                                                    ? "bg-brand-50/60 border-brand-300"
                                                    : "bg-white border-gray-200"
                                            }`}
                                        >
                                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-gray-100 text-gray-600 font-bold text-[10px] px-2 py-1 rounded-full border border-gray-200">
                                                2ND
                                            </div>
                                            <div className="w-11 h-11 sm:w-12 sm:h-12 mx-auto bg-gray-100 rounded-full flex items-center justify-center text-sm sm:text-base font-black text-gray-600 mb-2 sm:mb-3 mt-1 border border-gray-200">
                                                {getInitials(top3[1].name)}
                                            </div>
                                            <h3 className="font-bold text-gray-900 text-xs sm:text-sm truncate">
                                                {top3[1].name}
                                            </h3>
                                            {top3[1].is_current_user && (
                                                <span className="inline-block mt-1 text-[10px] bg-brand-600 text-white px-1.5 py-0.5 rounded uppercase tracking-wider font-semibold">
                                                    You
                                                </span>
                                            )}
                                            <p className="text-xs sm:text-sm font-bold text-gray-700 mt-1">
                                                {top3[1].average_score}%
                                            </p>
                                            <p className="text-[11px] text-gray-400">
                                                {top3[1].total_quizzes} {top3[1].total_quizzes === 1 ? "quiz" : "quizzes"}
                                            </p>
                                        </div>
                                    )}

                                    {top3[0] && (
                                        <div
                                            className={`relative bg-gradient-to-b from-gray-900 to-gray-800 rounded-xl border p-3.5 sm:p-5 text-center shadow-lg transform sm:-translate-y-4 min-w-0 ${
                                                top3[0].is_current_user
                                                    ? "border-brand-400 ring-2 ring-brand-400/40"
                                                    : "border-gray-700"
                                            }`}
                                        >
                                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-500 text-white font-bold text-[10px] px-3 py-1 rounded-full shadow-sm">
                                                1ST
                                            </div>
                                            <div className="w-14 h-14 sm:w-16 sm:h-16 mx-auto bg-gray-800 rounded-full flex items-center justify-center text-base sm:text-lg font-black text-brand-400 mb-2 sm:mb-3 mt-1 border border-gray-700">
                                                {getInitials(top3[0].name)}
                                            </div>
                                            <h3 className="font-black text-white text-xs sm:text-sm truncate">
                                                {top3[0].name}
                                            </h3>
                                            {top3[0].is_current_user && (
                                                <span className="inline-block mt-1 text-[10px] bg-brand-500 text-white px-1.5 py-0.5 rounded uppercase tracking-wider font-semibold">
                                                    You
                                                </span>
                                            )}
                                            <p className="text-xs sm:text-sm font-bold text-brand-400 mt-1">
                                                {top3[0].average_score}%
                                            </p>
                                            <p className="text-[11px] text-gray-400">
                                                {top3[0].total_quizzes} {top3[0].total_quizzes === 1 ? "quiz" : "quizzes"}
                                            </p>
                                        </div>
                                    )}

                                    {top3[2] && (
                                        <div
                                            className={`relative rounded-xl border p-3 sm:p-4 text-center shadow-sm min-w-0 ${
                                                top3[2].is_current_user
                                                    ? "bg-brand-50/60 border-brand-300"
                                                    : "bg-white border-gray-200"
                                            }`}
                                        >
                                            <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-orange-50 text-orange-600 font-bold text-[10px] px-2 py-1 rounded-full border border-orange-100">
                                                3RD
                                            </div>
                                            <div className="w-11 h-11 sm:w-12 sm:h-12 mx-auto bg-orange-50 rounded-full flex items-center justify-center text-sm sm:text-base font-black text-orange-600 mb-2 sm:mb-3 mt-1 border border-orange-100">
                                                {getInitials(top3[2].name)}
                                            </div>
                                            <h3 className="font-bold text-gray-900 text-xs sm:text-sm truncate">
                                                {top3[2].name}
                                            </h3>
                                            {top3[2].is_current_user && (
                                                <span className="inline-block mt-1 text-[10px] bg-brand-600 text-white px-1.5 py-0.5 rounded uppercase tracking-wider font-semibold">
                                                    You
                                                </span>
                                            )}
                                            <p className="text-xs sm:text-sm font-bold text-gray-700 mt-1">
                                                {top3[2].average_score}%
                                            </p>
                                            <p className="text-[11px] text-gray-400">
                                                {top3[2].total_quizzes} {top3[2].total_quizzes === 1 ? "quiz" : "quizzes"}
                                            </p>
                                        </div>
                                    )}
                                </div>

                                {rest.length > 0 && (
                                    <div className="bg-white rounded-xl border border-gray-200 shadow-sm overflow-hidden">
                                        {rest.map((entry) => (
                                            <div
                                                key={entry.rank}
                                                className={`flex items-center justify-between gap-3 p-4 border-b border-gray-100 last:border-0 transition-colors ${
                                                    entry.is_current_user
                                                        ? "bg-brand-50/50"
                                                        : "hover:bg-gray-50"
                                                }`}
                                            >
                                                <div className="flex items-center gap-3 min-w-0">
                                                    <span
                                                        className={`w-6 shrink-0 text-center font-bold text-sm ${
                                                            entry.is_current_user
                                                                ? "text-brand-700"
                                                                : "text-gray-400"
                                                        }`}
                                                    >
                                                        {entry.rank}
                                                    </span>
                                                    <div
                                                        className={`w-8 h-8 rounded-full shrink-0 flex items-center justify-center text-xs font-bold ${
                                                            entry.is_current_user
                                                                ? "bg-brand-600 text-white"
                                                                : "bg-gray-100 text-gray-600"
                                                        }`}
                                                    >
                                                        {getInitials(entry.name)}
                                                    </div>
                                                    <div className="min-w-0">
                                                        <p
                                                            className={`font-semibold text-sm truncate ${
                                                                entry.is_current_user
                                                                    ? "text-brand-900"
                                                                    : "text-gray-900"
                                                            }`}
                                                        >
                                                            {entry.name}
                                                            {entry.is_current_user && (
                                                                <span className="ml-2 text-[10px] bg-brand-600 text-white px-1.5 py-0.5 rounded uppercase tracking-wider align-middle">
                                                                    You
                                                                </span>
                                                            )}
                                                        </p>
                                                        <p className="text-xs text-gray-500 font-medium">
                                                            {isAdmin && entry.program ? `${getProgramShortCode(entry.program)}${entry.level ? ` L${entry.level}` : ""} • ` : ""}{entry.total_quizzes} {entry.total_quizzes === 1 ? "quiz" : "quizzes"}{entry.total_questions ? ` • ${entry.total_questions} Qs` : ""}
                                                        </p>
                                                    </div>
                                                </div>
                                                <div
                                                    className={`shrink-0 font-bold text-sm pr-12 sm:pr-0 ${
                                                        entry.is_current_user
                                                            ? "text-brand-700"
                                                            : "text-gray-700"
                                                    }`}
                                                >
                                                    {entry.average_score}%
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 3: Friday NMC Blitz */}
                {activeTab === "blitz" && (
                    <div id="friday-nmc-blitz">
                        <FridayNmcBlitz />
                    </div>
                )}
            </div>
        </AppShell>
    )
}
