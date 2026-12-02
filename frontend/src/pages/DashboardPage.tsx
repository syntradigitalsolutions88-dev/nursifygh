import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { useEffect, useState } from "react"

import { getDailyReviewQueue, getQuizHistory, listCourses } from "../api/courses"
import { useAuth } from "../contexts/AuthContext"
import AppShell from "../components/shell/AppShell"
import Button from "../components/ui/Button"
import ExamCountdown from "../components/ExamCountdown"
import GhanaQuickRefDrawer from "../components/GhanaQuickRefDrawer"
import PwaInstallPrompt from "../components/PwaInstallPrompt"
import StudentStudyHub from "../components/StudentStudyHub"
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

    const { data: reviewData } = useQuery({
        queryKey: ["daily-review-queue"],
        queryFn: () => getDailyReviewQueue(10),
        enabled: !!user,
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

    const dueCount = reviewData?.due_count ?? 0
    const missedCount = reviewData?.missed_questions_count ?? 0
    const dueCardsCount = reviewData?.due_flashcards_count ?? 0
    const streakDays = reviewData?.streak_days ?? 0
    const topCourseId = reviewData?.recommended_course_id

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
            <div className="max-w-5xl mx-auto space-y-5 pb-14">
                <PwaInstallPrompt />

                {/* Minimal Admin Bar */}
                {isStaff && (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs shadow-2xs">
                        <span className="font-bold text-slate-500 uppercase tracking-wider text-[10px]">
                            Admin Workspace
                        </span>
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

                {/* Flagship Clinical Command Hero */}
                <header className="rounded-3xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 via-white to-teal-50/60 p-5 sm:p-7 shadow-sm relative overflow-hidden">
                    <div className="pointer-events-none absolute -right-14 -top-14 h-48 w-48 rounded-full bg-teal-400/10 blur-2xl" />

                    <div className="relative z-10 space-y-5">
                        {/* Top Row: Program Badge + Compact Actions */}
                        <div className="flex items-center justify-between gap-2">
                            <div className="inline-flex items-center gap-1.5 rounded-full bg-white border border-emerald-200/80 px-3 py-1 text-[11px] font-bold text-emerald-900 shadow-2xs truncate">
                                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shrink-0" />
                                <span className="truncate">
                                    {formatProgram(user.program)} • {user.level_display}
                                </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => setQuickRefOpen(true)}
                                    className="rounded-xl border border-emerald-200 bg-white hover:bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-900 shadow-2xs transition-colors"
                                >
                                    Quick Ref
                                </button>
                                <Link
                                    to="/profile"
                                    className="rounded-xl border border-slate-200 bg-white hover:bg-slate-50 px-2.5 py-1.5 text-xs font-bold text-slate-700 shadow-2xs transition-colors"
                                >
                                    Profile
                                </Link>
                            </div>
                        </div>

                        {/* Greeting */}
                        <div>
                            <p className="text-xs font-semibold text-slate-500">
                                {getGreeting()},
                            </p>
                            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-slate-900">
                                {firstName}
                            </h1>
                        </div>

                        {/* Readiness Ring + Performance Metrics Card */}
                        <div className="rounded-2xl border border-emerald-100 bg-white/95 p-4 shadow-2xs flex items-center justify-between gap-3">
                            <div className="flex items-center gap-3">
                                <div className="relative h-15 w-15 shrink-0">
                                    <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                                        <path
                                            className="text-slate-100"
                                            strokeWidth="3.8"
                                            stroke="currentColor"
                                            fill="none"
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        />
                                        <path
                                            className="text-teal-600 transition-all duration-700 ease-out"
                                            strokeDasharray={`${readinessScore}, 100`}
                                            strokeWidth="3.8"
                                            strokeLinecap="round"
                                            stroke="currentColor"
                                            fill="none"
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        />
                                    </svg>
                                    <span className="absolute inset-0 flex items-center justify-center text-xs font-black text-slate-900">
                                        {readinessScore}%
                                    </span>
                                </div>
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                                        Readiness
                                    </p>
                                    <p className="text-xs text-slate-500 mt-0.5">
                                        {totalAttempts} {totalAttempts === 1 ? "quiz" : "quizzes"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 sm:gap-6 border-l border-slate-100 pl-3 sm:pl-5">
                                <div>
                                    <p className="text-[11px] font-semibold text-slate-500">Avg. Score</p>
                                    <p className="text-base sm:text-xl font-black text-slate-900">
                                        {averageScore}%
                                    </p>
                                </div>
                                <div>
                                    <p className="text-[11px] font-semibold text-slate-500">Streak</p>
                                    <p className="text-base sm:text-xl font-black text-amber-600">
                                        {streakDays}d
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Primary Study Action Row */}
                        {user.has_active_subscription && (
                            <div className="flex flex-col sm:flex-row gap-2.5">
                                {lastAttempt ? (
                                    <Link
                                        to={`/quizzes/${lastAttempt.course_id}`}
                                        className="flex-1 rounded-2xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 px-4 py-3.5 text-white shadow-sm transition-all flex items-center justify-between gap-3"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-[11px] font-semibold text-emerald-100">
                                                Continue • {lastAttempt.course_code} ({lastAttempt.score_percentage}%)
                                            </p>
                                            <p className="text-sm font-bold truncate">
                                                {lastAttempt.course_title}
                                            </p>
                                        </div>
                                        <span className="text-xs font-extrabold shrink-0 bg-white/15 px-3 py-1.5 rounded-xl">
                                            Resume →
                                        </span>
                                    </Link>
                                ) : (
                                    <Link
                                        to="/courses"
                                        className="flex-1 rounded-2xl bg-gradient-to-r from-teal-700 to-emerald-700 hover:from-teal-800 hover:to-emerald-800 px-4 py-3.5 text-center text-sm font-extrabold text-white shadow-sm transition-all"
                                    >
                                        Start {user.level_display} Quiz →
                                    </Link>
                                )}

                                <Link
                                    to="/cbt-simulator"
                                    className="rounded-2xl border border-emerald-200 bg-white hover:bg-emerald-50/70 px-4 py-3.5 text-center text-sm font-extrabold text-emerald-950 shadow-2xs transition-colors shrink-0 flex items-center justify-center"
                                >
                                    60-Q CBT Mock
                                </Link>
                            </div>
                        )}
                    </div>
                </header>

                {/* Trial / Expiry Alert */}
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
                                    className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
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
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-xs">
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

                {/* Active Recall Queue + N&MC Exam Countdown Bento Row */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs flex flex-col justify-between gap-3">
                        <div>
                            <div className="flex items-center justify-between gap-2">
                                <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-[11px] font-bold text-amber-800">
                                    Active Recall Queue
                                </span>
                                <span className="text-xs font-bold text-slate-500">
                                    {dueCount} due
                                </span>
                            </div>
                            <h2 className="mt-2 text-base font-bold text-slate-900">
                                {dueCount > 0
                                    ? `${missedCount} missed Qs • ${dueCardsCount} due cards`
                                    : "All caught up on missed questions!"}
                            </h2>
                            <p className="text-xs text-slate-500 mt-0.5">
                                Missed questions stay queued until you answer them right.
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                            {topCourseId ? (
                                <Link
                                    to={`/quizzes/${topCourseId}?mode=review&limit=5`}
                                    className="rounded-xl bg-teal-700 hover:bg-teal-800 px-3.5 py-2 text-xs font-bold text-white transition-colors"
                                >
                                    Drill Weakest (5 Qs) →
                                </Link>
                            ) : (
                                <Link
                                    to="/courses"
                                    className="rounded-xl bg-teal-700 hover:bg-teal-800 px-3.5 py-2 text-xs font-bold text-white transition-colors"
                                >
                                    Start 5-Q Warmup →
                                </Link>
                            )}
                            <Link
                                to="/ai-tutor"
                                className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-bold text-slate-700 transition-colors"
                            >
                                Ask AI Tutor
                            </Link>
                        </div>
                    </div>

                    <ExamCountdown />
                </div>

                {/* Student Studio: Cards, Ward Audio & Campus Pulse */}
                <StudentStudyHub />

                {/* Your Level Curriculum */}
                {user.has_active_subscription && myLevelCourses.length > 0 && (
                    <section className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                        <div className="px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                                    Your Curriculum
                                </span>
                                <h2 className="text-base sm:text-lg font-bold text-slate-900">
                                    {user.level_display} Courses
                                </h2>
                            </div>

                            <div className="flex items-center gap-1 rounded-xl bg-slate-100 p-1">
                                {[
                                    { key: "ALL", label: "All" },
                                    { key: "1", label: "Sem 1" },
                                    { key: "2", label: "Sem 2" },
                                ].map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setCourseSemFilter(tab.key as "ALL" | "1" | "2")}
                                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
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

                        <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:gap-px sm:bg-slate-100">
                            {filteredMyCourses.slice(0, 4).map((course) => (
                                <Link
                                    key={course.id}
                                    to={`/quizzes/${course.id}`}
                                    className="bg-white flex items-center justify-between gap-3 px-5 py-3.5 hover:bg-emerald-50/40 transition-colors"
                                >
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="rounded bg-teal-50 px-1.5 py-0.5 text-[11px] font-bold text-teal-800">
                                                {course.code}
                                            </span>
                                            <span className="text-[11px] text-slate-400">
                                                {course.semester_display}
                                            </span>
                                        </div>
                                        <p className="text-sm font-semibold text-slate-900 truncate mt-1">
                                            {course.title}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className="text-[11px] font-medium text-slate-500">
                                            {course.question_count} Qs
                                        </span>
                                        <span className="text-xs font-bold text-teal-700">→</span>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        <div className="px-5 py-3 bg-slate-50/70 border-t border-slate-100 flex items-center justify-between">
                            <span className="text-xs text-slate-500">
                                {formatProgram(user.program)}
                            </span>
                            <Link
                                to="/courses"
                                className="text-xs font-bold text-teal-700 hover:text-teal-900"
                            >
                                View all {myLevelCourses.length} courses →
                            </Link>
                        </div>
                    </section>
                )}

                {/* Recent Quiz Scores */}
                {history && history.length > 0 && (
                    <section className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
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
                                            className={`shrink-0 rounded-lg px-2.5 py-1 text-xs font-bold ${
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

                {/* Student Referral Strip */}
                {!user.is_ambassador && !hideAmbassadorBanner && (
                    <div className="rounded-2xl border border-amber-200/80 bg-gradient-to-r from-amber-50/70 to-white px-5 py-4 flex items-center justify-between gap-3 shadow-2xs">
                        <div className="min-w-0">
                            <p className="text-sm font-bold text-slate-900">
                                Earn GHS 5.00 per referred classmate
                            </p>
                            <p className="text-xs text-slate-600 truncate">
                                Share your NursifyGH invite link with your study group.
                            </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <Link
                                to="/ambassador"
                                className="rounded-xl bg-slate-900 hover:bg-slate-800 px-3.5 py-2 text-xs font-bold text-white"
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

                {/* Official Student WhatsApp Community */}
                <WhatsAppCommunityBanner compact showWelcomeModal />
            </div>

            <GhanaQuickRefDrawer open={quickRefOpen} onClose={() => setQuickRefOpen(false)} />
        </AppShell>
    )
}
