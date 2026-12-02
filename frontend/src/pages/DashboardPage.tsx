import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { useEffect, useState } from "react"

import { getQuizHistory, listCourses } from "../api/courses"
import { useAuth } from "../contexts/AuthContext"
import AppShell from "../components/shell/AppShell"
import Button from "../components/ui/Button"
import GhanaQuickRefDrawer from "../components/GhanaQuickRefDrawer"
import PwaInstallPrompt from "../components/PwaInstallPrompt"
import WhatsAppCommunityBanner from "../components/WhatsAppCommunityBanner"

function getGreeting(): string {
    const hour = new Date().getHours()
    if (hour < 12) return "Good morning"
    if (hour < 18) return "Good afternoon"
    return "Good evening"
}

function formatProgram(program: string) {
    if (program === "PSYCHIATRIC") return "Psychiatric Nursing (RPN)"
    if (program === "MIDWIFERY") return "Midwifery (RM)"
    if (program === "COMMUNITY") return "Community Health (CHN)"
    if (program === "NAC") return "Nurse Assistant Clinical (NAC)"
    if (program === "NAP") return "Nurse Assistant Preventive (NAP)"
    return "General Nursing (RGN)"
}

function getCountdownText(msLeft: number): string {
    if (msLeft <= 0) return "expired"
    const daysLeft = Math.floor(msLeft / (1000 * 60 * 60 * 24))
    const hoursLeft = Math.floor((msLeft % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60))
    const minutesLeft = Math.floor((msLeft % (1000 * 60 * 60)) / (1000 * 60))

    if (daysLeft > 1) return `${daysLeft} days`
    if (daysLeft === 1) return "1 day"
    if (hoursLeft > 1) return `${hoursLeft} hours`
    if (hoursLeft === 1) return "1 hour"
    if (minutesLeft > 1) return `${minutesLeft} minutes`
    if (minutesLeft === 1) return "1 minute"
    return "less than a minute"
}

export default function DashboardPage() {
    const { user } = useAuth()
    const [quickRefOpen, setQuickRefOpen] = useState(false)
    const [courseSemFilter, setCourseSemFilter] = useState<"ALL" | "1" | "2">("ALL")
    const [hideAmbassadorBanner, setHideAmbassadorBanner] = useState(() => {
        try {
            return sessionStorage.getItem("nursify_hide_amb_banner_v1") === "1"
        } catch {
            return false
        }
    })

    const [, setTick] = useState(0)
    useEffect(() => {
        const interval = setInterval(() => setTick((t) => t + 1), 60 * 1000)
        return () => clearInterval(interval)
    }, [])

    const { data: history } = useQuery({
        queryKey: ["quiz-history"],
        queryFn: getQuizHistory,
        enabled: !!user?.has_active_subscription,
    })

    const { data: allCourses } = useQuery({
        queryKey: ["courses"],
        queryFn: listCourses,
        enabled: !!user?.has_active_subscription,
    })

    if (!user) return null

    const firstName = user.full_name.split(" ")[0]
    const totalAttempts = history?.length || 0
    const averageScore =
        totalAttempts > 0
            ? Math.round(
                  history!.reduce((sum, a) => sum + parseFloat(a.score_percentage), 0) /
                      totalAttempts
              )
            : 0
    const readinessScore =
        totalAttempts > 0
            ? Math.min(Math.round(averageScore * 0.7 + totalAttempts * 0.5), 100)
            : 0
    const lastAttempt = history?.[0]

    const myLevelCourses = (allCourses || []).filter(
        (c) =>
            String(c.program).toUpperCase() === String(user.program).toUpperCase() &&
            Number(c.level) === Number(user.level)
    )

    const filteredMyCourses = myLevelCourses.filter((c) => {
        if (courseSemFilter === "ALL") return true
        return String(c.semester).includes(courseSemFilter)
    })

    const isStaff = Boolean(user.is_staff || user.is_superuser)

    return (
        <AppShell>
            <div className="max-w-4xl mx-auto space-y-5 pb-12">
                <PwaInstallPrompt />

                {/* Minimal Staff Bar (Only visible to Admin) */}
                {isStaff && (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs shadow-2xs">
                        <span className="font-semibold text-slate-500">Admin</span>
                        <div className="flex items-center gap-2">
                            <Link
                                to="/admin-control"
                                className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 font-semibold text-slate-800"
                            >
                                Control Center
                            </Link>
                            <Link
                                to="/admin-commissions"
                                className="rounded-lg bg-slate-900 hover:bg-slate-800 px-2.5 py-1 font-semibold text-white"
                            >
                                Outreach →
                            </Link>
                        </div>
                    </div>
                )}

                {/* Clean Editorial Header */}
                <header className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-2xs space-y-5">
                    <div className="flex items-start justify-between gap-3">
                        <div>
                            <p className="text-xs font-medium text-slate-500">
                                {getGreeting()} • {formatProgram(user.program)}
                            </p>
                            <h1 className="mt-1 text-2xl sm:text-3xl font-bold tracking-tight text-slate-900">
                                {firstName}
                            </h1>
                            <div className="mt-1.5 inline-flex items-center gap-1.5 rounded-md bg-teal-50 border border-teal-200/80 px-2.5 py-0.5 text-xs font-semibold text-teal-800">
                                <span className="h-1.5 w-1.5 rounded-full bg-teal-600" />
                                {user.level_display}
                            </div>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                            <button
                                type="button"
                                onClick={() => setQuickRefOpen(true)}
                                className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors"
                            >
                                Quick Ref
                            </button>
                            <Link
                                to="/profile"
                                className="rounded-lg border border-slate-200 bg-white hover:bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 transition-colors"
                            >
                                Profile
                            </Link>
                        </div>
                    </div>

                    {/* Unified 3-Metric Strip */}
                    <div className="grid grid-cols-3 divide-x divide-slate-200 rounded-xl border border-slate-200 bg-slate-50/70 py-3">
                        <div className="px-3 sm:px-4">
                            <p className="text-[11px] font-medium text-slate-500">Readiness</p>
                            <p className="mt-0.5 text-xl sm:text-2xl font-bold text-slate-900">
                                {readinessScore}
                                <span className="text-xs font-semibold text-slate-400">%</span>
                            </p>
                        </div>
                        <div className="px-3 sm:px-4">
                            <p className="text-[11px] font-medium text-slate-500">Avg. Score</p>
                            <p className="mt-0.5 text-xl sm:text-2xl font-bold text-teal-700">
                                {averageScore}
                                <span className="text-xs font-semibold text-teal-500">%</span>
                            </p>
                        </div>
                        <div className="px-3 sm:px-4">
                            <p className="text-[11px] font-medium text-slate-500">Quizzes</p>
                            <p className="mt-0.5 text-xl sm:text-2xl font-bold text-slate-900">
                                {totalAttempts}
                            </p>
                        </div>
                    </div>

                    {/* Focused Primary Action Row */}
                    {user.has_active_subscription && (
                        <div className="flex flex-col sm:flex-row gap-2.5">
                            {lastAttempt ? (
                                <Link
                                    to={`/quizzes/${lastAttempt.course_id}`}
                                    className="flex-1 rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-3 text-white transition-colors flex items-center justify-between gap-3"
                                >
                                    <div className="min-w-0">
                                        <p className="text-[11px] font-medium text-teal-100">
                                            Continue • {lastAttempt.course_code} ({lastAttempt.score_percentage}%)
                                        </p>
                                        <p className="text-sm font-bold truncate">
                                            {lastAttempt.course_title}
                                        </p>
                                    </div>
                                    <span className="text-xs font-bold shrink-0 bg-white/15 px-2.5 py-1 rounded-lg">
                                        Resume →
                                    </span>
                                </Link>
                            ) : (
                                <Link
                                    to="/courses"
                                    className="flex-1 rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-3 text-center text-sm font-bold text-white transition-colors"
                                >
                                    Start {user.level_display} Quiz →
                                </Link>
                            )}

                            <Link
                                to="/cbt-simulator"
                                className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-3 text-center text-sm font-semibold text-slate-800 transition-colors shrink-0 flex items-center justify-center"
                            >
                                60-Q CBT Mock
                            </Link>
                        </div>
                    )}
                </header>

                {/* Trial / Expiry Alert (Only shown when <= 7 days remaining) */}
                {user.has_active_subscription &&
                    user.subscription_expires_at &&
                    (() => {
                        const expiry = new Date(user.subscription_expires_at)
                        const msLeft = expiry.getTime() - Date.now()
                        const daysLeft = Math.floor(msLeft / (1000 * 60 * 60 * 24))

                        if (daysLeft <= 7 && msLeft > 0) {
                            const countdownText = getCountdownText(msLeft)
                            const isUrgent = daysLeft < 1
                            const isTrial = !user.has_paid

                            return (
                                <div
                                    className={`rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                                        isUrgent
                                            ? "border-red-200 bg-red-50 text-red-900"
                                            : "border-amber-200 bg-amber-50 text-amber-950"
                                    }`}
                                >
                                    <div className="text-xs sm:text-sm">
                                        <p className="font-bold">
                                            {isTrial
                                                ? `Free trial ends in ${countdownText}`
                                                : `Semester Pass — ${countdownText} left`}
                                        </p>
                                        <p className="mt-0.5 opacity-85">
                                            Add 120 full days of access for GHS 30.
                                        </p>
                                    </div>
                                    <Link to="/subscribe" className="shrink-0">
                                        <Button
                                            size="sm"
                                            className={`!text-white ${
                                                isUrgent
                                                    ? "!bg-red-600 hover:!bg-red-700"
                                                    : "!bg-amber-600 hover:!bg-amber-700"
                                            }`}
                                        >
                                            {isTrial ? "Activate Pass →" : "Renew Pass →"}
                                        </Button>
                                    </Link>
                                </div>
                            )
                        }
                        return null
                    })()}

                {/* Expired Subscription Prompt */}
                {!user.has_active_subscription && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-2xs">
                        <div>
                            <p className="text-xs font-bold uppercase tracking-wider text-teal-700">
                                Semester Pass • GHS 30
                            </p>
                            <h2 className="mt-1 text-lg font-bold text-slate-900">
                                Unlock all 19,789+ NMC questions for 120 days
                            </h2>
                            <p className="mt-0.5 text-xs text-slate-600">
                                Full access to your level courses, timed CBT mocks, and AI study tutor.
                            </p>
                        </div>
                        <Link to="/subscribe" className="shrink-0">
                            <Button size="md">Subscribe Now →</Button>
                        </Link>
                    </div>
                )}

                {/* Your Level Courses (Compact Scannable List) */}
                {user.has_active_subscription && myLevelCourses.length > 0 && (
                    <section className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-base font-bold text-slate-900">
                                    {user.level_display} Courses
                                </h2>
                                <p className="text-xs text-slate-500">
                                    {formatProgram(user.program)} • {myLevelCourses.length} courses
                                </p>
                            </div>

                            <div className="flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
                                {[
                                    { key: "ALL", label: "All" },
                                    { key: "1", label: "Sem 1" },
                                    { key: "2", label: "Sem 2" },
                                ].map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setCourseSemFilter(tab.key as "ALL" | "1" | "2")}
                                        className={`rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                                            courseSemFilter === tab.key
                                                ? "bg-white text-slate-900 shadow-2xs"
                                                : "text-slate-600 hover:text-slate-900"
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="divide-y divide-slate-100">
                            {filteredMyCourses.slice(0, 4).map((course) => (
                                <Link
                                    key={course.id}
                                    to={`/quizzes/${course.id}`}
                                    className="flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50 transition-colors"
                                >
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="text-xs font-bold text-teal-700">
                                                {course.code}
                                            </span>
                                            <span className="text-[11px] text-slate-400">
                                                • {course.semester_display}
                                            </span>
                                        </div>
                                        <p className="text-sm font-semibold text-slate-900 truncate mt-0.5">
                                            {course.title}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3 shrink-0">
                                        <span className="text-xs text-slate-500 hidden sm:inline">
                                            {course.question_count} Qs
                                        </span>
                                        <span className="text-xs font-bold text-teal-700">
                                            Practice →
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-xs text-slate-500">
                                Showing {Math.min(4, filteredMyCourses.length)} of {filteredMyCourses.length}
                            </span>
                            <Link
                                to="/courses"
                                className="text-xs font-bold text-teal-700 hover:text-teal-900"
                            >
                                All {myLevelCourses.length} courses →
                            </Link>
                        </div>
                    </section>
                )}

                {/* Recent Quiz Activity (Clean 3-Row Card) */}
                {history && history.length > 0 && (
                    <section className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
                        <div className="px-5 py-3.5 border-b border-slate-100 flex items-center justify-between">
                            <h2 className="text-sm font-bold text-slate-900">Recent Scores</h2>
                            <Link to="/courses" className="text-xs font-semibold text-teal-700 hover:underline">
                                View all
                            </Link>
                        </div>
                        <div className="divide-y divide-slate-100">
                            {history.slice(0, 3).map((attempt) => {
                                const passed = parseFloat(attempt.score_percentage) >= 50
                                return (
                                    <div
                                        key={attempt.id}
                                        className="px-5 py-3 flex items-center justify-between gap-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-sm font-semibold text-slate-900 truncate">
                                                {attempt.course_title}
                                            </p>
                                            <p className="text-xs text-slate-500">
                                                {attempt.course_code} •{" "}
                                                {new Date(attempt.started_at).toLocaleDateString("en-GB", {
                                                    day: "numeric",
                                                    month: "short",
                                                })}
                                            </p>
                                        </div>
                                        <span
                                            className={`shrink-0 rounded-md px-2 py-0.5 text-xs font-bold ${
                                                passed
                                                    ? "bg-emerald-50 text-emerald-700"
                                                    : "bg-red-50 text-red-600"
                                            }`}
                                        >
                                            {attempt.score_percentage}%
                                        </span>
                                    </div>
                                )
                            })}
                        </div>
                    </section>
                )}

                {/* Subtle Student Referral Strip */}
                {!user.is_ambassador && !hideAmbassadorBanner && (
                    <div className="rounded-2xl border border-slate-200 bg-white px-5 py-4 flex items-center justify-between gap-3 shadow-2xs">
                        <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900">
                                Earn GHS 5.00 per referred classmate
                            </p>
                            <p className="text-xs text-slate-500 truncate">
                                Share your NursifyGH invite link with your study group.
                            </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <Link
                                to="/ambassador"
                                className="rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800"
                            >
                                Get Link
                            </Link>
                            <button
                                type="button"
                                onClick={() => {
                                    setHideAmbassadorBanner(true)
                                    try {
                                        sessionStorage.setItem("nursify_hide_amb_banner_v1", "1")
                                    } catch {
                                        // ignore
                                    }
                                }}
                                aria-label="Dismiss referral notice"
                                className="text-slate-400 hover:text-slate-600 text-xs px-1"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                )}

                {/* Compact Official Student WhatsApp Community */}
                <WhatsAppCommunityBanner compact showWelcomeModal />
            </div>

            <GhanaQuickRefDrawer open={quickRefOpen} onClose={() => setQuickRefOpen(false)} />
        </AppShell>
    )
}
