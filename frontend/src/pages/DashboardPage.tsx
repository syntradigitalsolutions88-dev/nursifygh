import { Link } from "react-router-dom"
import { useQuery } from "@tanstack/react-query"
import { buildAiTutorUrl } from "../utils/tutorPrompt"
import { useEffect, useState } from "react"

import { getQuizHistory, listCourses } from "../api/courses"
import { useAuth } from "../contexts/AuthContext"
import AppShell from "../components/shell/AppShell"
import Badge from "../components/ui/Badge"
import Button from "../components/ui/Button"
import ExamCountdown from "../components/ExamCountdown"
import WeakAreasCard from "../components/WeakAreasCard"
import DailyReviewQueueCard from "../components/DailyReviewQueueCard"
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
    if (daysLeft === 1) return `1 day`
    if (hoursLeft > 1) return `${hoursLeft} hours`
    if (hoursLeft === 1) return `1 hour`
    if (minutesLeft > 1) return `${minutesLeft} minutes`
    if (minutesLeft === 1) return `1 minute`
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

    // Strictly filter to the student's own program & level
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
            <div className="space-y-5 max-w-6xl mx-auto pb-12">
                <PwaInstallPrompt />

                {/* Slim Admin Strip (Staff Only — keeps Student Hero clean) */}
                {isStaff && (
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200 bg-emerald-950 px-4 py-2.5 text-xs text-white shadow-xs">
                        <span className="font-bold tracking-wide text-emerald-300 uppercase">
                            Admin Workspace
                        </span>
                        <div className="flex items-center gap-2">
                            <Link
                                to="/admin-control"
                                className="rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1 font-bold text-white transition-colors"
                            >
                                Control Center
                            </Link>
                            <Link
                                to="/admin-commissions"
                                className="rounded-lg bg-amber-400 text-slate-950 hover:bg-amber-300 px-3 py-1 font-extrabold transition-colors"
                            >
                                Outreach &amp; Payouts →
                            </Link>
                        </div>
                    </div>
                )}

                {/* Modern Study Command Center Hero */}
                <section className="rounded-3xl bg-gradient-to-br from-[#042f2e] via-[#064e3b] to-[#065f46] p-5 sm:p-7 text-white shadow-xl relative overflow-hidden border border-emerald-700/40">
                    <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-emerald-400/10 blur-3xl" />
                    <div className="pointer-events-none absolute -left-16 -bottom-16 h-56 w-56 rounded-full bg-amber-400/10 blur-3xl" />

                    <div className="relative z-10 space-y-5">
                        {/* Top Identity Row */}
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <div className="inline-flex items-center gap-2 rounded-full bg-white/10 border border-white/15 px-3 py-1 text-[11px] font-bold tracking-wide text-emerald-100">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
                                    {formatProgram(user.program)} • {user.level_display}
                                </div>
                                <p className="mt-2.5 text-xs font-semibold uppercase tracking-widest text-emerald-200/80">
                                    {getGreeting()}
                                </p>
                                <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
                                    Welcome back, {firstName}
                                </h1>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                <button
                                    type="button"
                                    onClick={() => window.dispatchEvent(new Event("open-onboarding-tour"))}
                                    className="rounded-xl bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/30 px-3 py-2 text-xs font-bold text-amber-100 transition-colors"
                                >
                                    Guide
                                </button>
                                <Link
                                    to="/profile"
                                    className="rounded-xl bg-white/10 hover:bg-white/20 border border-white/15 px-3 py-2 text-xs font-bold text-white transition-colors"
                                >
                                    Profile
                                </Link>
                            </div>
                        </div>

                        {/* Integrated 4-Metric Live HUD */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            <div className="rounded-2xl bg-black/25 border border-white/10 p-3.5">
                                <p className="text-[11px] font-semibold text-emerald-200/80">Exam Readiness</p>
                                <p className="mt-1 text-2xl font-black text-white">
                                    {readinessScore}
                                    <span className="text-sm font-bold text-emerald-300">%</span>
                                </p>
                            </div>

                            <div className="rounded-2xl bg-black/25 border border-white/10 p-3.5">
                                <p className="text-[11px] font-semibold text-emerald-200/80">Average Score</p>
                                <p className="mt-1 text-2xl font-black text-amber-300">
                                    {averageScore}
                                    <span className="text-sm font-bold text-amber-200">%</span>
                                </p>
                            </div>

                            <div className="rounded-2xl bg-black/25 border border-white/10 p-3.5">
                                <p className="text-[11px] font-semibold text-emerald-200/80">Quizzes Done</p>
                                <p className="mt-1 text-2xl font-black text-white">{totalAttempts}</p>
                            </div>

                            <div className="rounded-2xl bg-black/25 border border-white/10 p-3.5">
                                <p className="text-[11px] font-semibold text-emerald-200/80">Your Courses</p>
                                <p className="mt-1 text-2xl font-black text-emerald-300">
                                    {myLevelCourses.length}
                                </p>
                            </div>
                        </div>

                        {/* 2x2 Primary Action Grid (Clean, thumb-friendly mobile tiles) */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                            <Link
                                to="/courses"
                                className="flex items-center gap-2.5 rounded-2xl bg-white hover:bg-emerald-50 p-3.5 text-[#064e3b] shadow-sm transition-transform active:scale-[0.99]"
                            >
                                <span className="h-9 w-9 rounded-xl bg-emerald-100 text-emerald-800 flex items-center justify-center font-black text-base shrink-0">
                                    📚
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs sm:text-sm font-extrabold leading-tight truncate">
                                        Level Courses
                                    </p>
                                    <p className="text-[11px] text-emerald-700 truncate">
                                        {user.level_display}
                                    </p>
                                </div>
                            </Link>

                            <Link
                                to="/cbt-simulator"
                                className="flex items-center gap-2.5 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/15 p-3.5 text-white transition-colors"
                            >
                                <span className="h-9 w-9 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center font-black text-base shrink-0">
                                    ⏱️
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs sm:text-sm font-extrabold leading-tight truncate">
                                        CBT Exam
                                    </p>
                                    <p className="text-[11px] text-emerald-200 truncate">
                                        60-Q Timed Mock
                                    </p>
                                </div>
                            </Link>

                            <Link
                                to="/ai-tutor"
                                className="flex items-center gap-2.5 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/15 p-3.5 text-white transition-colors"
                            >
                                <span className="h-9 w-9 rounded-xl bg-sky-400/20 text-sky-200 flex items-center justify-center font-black text-base shrink-0">
                                    🤖
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs sm:text-sm font-extrabold leading-tight truncate">
                                        AI Study Tutor
                                    </p>
                                    <p className="text-[11px] text-emerald-200 truncate">
                                        Notes &amp; Solver
                                    </p>
                                </div>
                            </Link>

                            <button
                                type="button"
                                onClick={() => setQuickRefOpen(true)}
                                className="flex items-center gap-2.5 rounded-2xl bg-white/12 hover:bg-white/20 border border-white/15 p-3.5 text-left text-white transition-colors"
                            >
                                <span className="h-9 w-9 rounded-xl bg-emerald-400/20 text-emerald-200 flex items-center justify-center font-black text-base shrink-0">
                                    🇬🇭
                                </span>
                                <div className="min-w-0">
                                    <p className="text-xs sm:text-sm font-extrabold leading-tight truncate">
                                        Quick Reference
                                    </p>
                                    <p className="text-[11px] text-emerald-200 truncate">
                                        Acts, EPI &amp; Drugs
                                    </p>
                                </div>
                            </button>
                        </div>
                    </div>
                </section>

                {/* Trial / Active Banner */}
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
                                    className={`rounded-2xl border p-4 sm:p-5 ${
                                        isUrgent
                                            ? "border-red-300 bg-red-50/80"
                                            : "border-amber-300 bg-amber-50/80"
                                    }`}
                                >
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                        <div>
                                            <p
                                                className={`text-sm font-bold ${
                                                    isUrgent ? "text-red-900" : "text-amber-900"
                                                }`}
                                            >
                                                {isTrial
                                                    ? `Your free trial ends in ${countdownText}`
                                                    : `Semester Pass — ${countdownText} left`}
                                            </p>
                                            <p
                                                className={`text-xs mt-1 ${
                                                    isUrgent ? "text-red-800" : "text-amber-800"
                                                }`}
                                            >
                                                {isTrial ? (
                                                    <>
                                                        Subscribe now and get{" "}
                                                        <strong>120 days added on top of your trial</strong> until{" "}
                                                        <strong>
                                                            {expiry.toLocaleDateString("en-GB", {
                                                                day: "numeric",
                                                                month: "short",
                                                                year: "numeric",
                                                            })}
                                                        </strong>
                                                        .
                                                    </>
                                                ) : (
                                                    <>
                                                        Your pass expires{" "}
                                                        <strong>
                                                            {expiry.toLocaleDateString("en-GB", {
                                                                day: "numeric",
                                                                month: "short",
                                                                year: "numeric",
                                                            })}
                                                        </strong>
                                                        . Renew early to add 120 days.
                                                    </>
                                                )}
                                            </p>
                                        </div>
                                        <Link to="/subscribe" className="shrink-0">
                                            <Button
                                                size="md"
                                                className={`!text-white ${
                                                    isUrgent
                                                        ? "!bg-red-600 hover:!bg-red-700"
                                                        : "!bg-amber-600 hover:!bg-amber-700"
                                                }`}
                                            >
                                                {isTrial ? "Subscribe — GHS 30 →" : "Renew — GHS 30 →"}
                                            </Button>
                                        </Link>
                                    </div>
                                </div>
                            )
                        }
                        return null
                    })()}

                {/* Subscription Banner — only when trial is fully expired */}
                {!user.has_active_subscription && (
                    <div className="rounded-2xl border border-brand-200 bg-brand-50/80 p-5">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                            <div>
                                <Badge variant="brand">Semester Pass</Badge>
                                <h2 className="mt-2 text-h3 text-brand-950">
                                    Unlock all 19,789+ NMC questions for GHS 30
                                </h2>
                                <p className="mt-1 text-body-sm text-brand-800">
                                    120 full days of access to all courses, CBT mock exams, AI tutor, and care plan tools.
                                </p>
                            </div>
                            <Link to="/subscribe" className="shrink-0">
                                <Button size="lg">Subscribe now →</Button>
                            </Link>
                        </div>
                    </div>
                )}

                {/* Your Programme & Level Courses Shelf (Strictly filtered to user's own level & program) */}
                {user.has_active_subscription && myLevelCourses.length > 0 && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                                    Your Curriculum
                                </span>
                                <h2 className="text-lg font-black text-slate-900">
                                    {formatProgram(user.program)} • {user.level_display} Courses
                                </h2>
                            </div>

                            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
                                {[
                                    { key: "ALL", label: "All" },
                                    { key: "1", label: "Sem 1" },
                                    { key: "2", label: "Sem 2" },
                                ].map((tab) => (
                                    <button
                                        key={tab.key}
                                        type="button"
                                        onClick={() => setCourseSemFilter(tab.key as "ALL" | "1" | "2")}
                                        className={`rounded-lg px-3 py-1 text-xs font-bold transition-colors ${
                                            courseSemFilter === tab.key
                                                ? "bg-white text-emerald-800 shadow-xs"
                                                : "text-slate-600 hover:text-slate-900"
                                        }`}
                                    >
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                            {filteredMyCourses.slice(0, 6).map((course) => (
                                <Link
                                    key={course.id}
                                    to={`/quizzes/${course.id}`}
                                    className="group rounded-xl border border-slate-200 hover:border-emerald-500 bg-slate-50/50 hover:bg-emerald-50/40 p-4 transition-all flex flex-col justify-between gap-3"
                                >
                                    <div>
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="rounded-md bg-emerald-100 px-2 py-0.5 text-[11px] font-extrabold text-emerald-900">
                                                {course.code}
                                            </span>
                                            <span className="text-[11px] font-semibold text-slate-500">
                                                {course.semester_display}
                                            </span>
                                        </div>
                                        <h3 className="mt-2 text-sm font-bold text-slate-900 group-hover:text-emerald-800 line-clamp-2">
                                            {course.title}
                                        </h3>
                                    </div>
                                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/70 text-xs">
                                        <span className="font-semibold text-slate-600">
                                            {course.question_count} Questions
                                        </span>
                                        <span className="font-extrabold text-emerald-700 group-hover:translate-x-0.5 transition-transform">
                                            Start Quiz →
                                        </span>
                                    </div>
                                </Link>
                            ))}
                        </div>

                        <div className="flex justify-end">
                            <Link
                                to="/courses"
                                className="text-xs font-extrabold text-emerald-700 hover:text-emerald-900 hover:underline"
                            >
                                View all {myLevelCourses.length} {user.level_display} courses →
                            </Link>
                        </div>
                    </section>
                )}

                {/* Daily Review & Weak Areas */}
                <DailyReviewQueueCard onOpenQuickRef={() => setQuickRefOpen(true)} />
                <WeakAreasCard />

                {/* Exam Countdown + Daily Study Hub */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    <div className="lg:col-span-2">
                        <StudentStudyHub />
                    </div>
                    <div className="lg:col-span-1 space-y-5">
                        <ExamCountdown />

                        {/* Ambassador Invite Card */}
                        {!user.is_ambassador && !hideAmbassadorBanner && (
                            <div className="rounded-2xl border border-amber-300 bg-gradient-to-br from-amber-50 to-yellow-50 p-4 shadow-xs relative">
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
                                    aria-label="Dismiss ambassador notice"
                                    className="absolute top-3 right-3 rounded-lg p-1 text-slate-400 hover:text-slate-700 text-xs font-bold"
                                >
                                    ✕
                                </button>
                                <span className="inline-block rounded-full bg-amber-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-amber-950">
                                    Earn GHS 5.00 / Referral
                                </span>
                                <h3 className="mt-2 text-sm font-extrabold text-slate-900">
                                    Invite Classmates, Earn Cash
                                </h3>
                                <p className="mt-1 text-xs text-slate-700 leading-relaxed">
                                    Share your personal link in your study group—earn <strong>GHS 5.00</strong> per paid pass!
                                </p>
                                <Link to="/ambassador" className="mt-3 block">
                                    <Button size="sm" fullWidth className="!bg-brand-800 hover:!bg-brand-900 !text-white font-bold">
                                        Get Referral Link →
                                    </Button>
                                </Link>
                            </div>
                        )}
                    </div>
                </div>

                {/* Continue Learning + Clinical Pearl + Recent Activity */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <div className="lg:col-span-2 space-y-5">
                        {lastAttempt ? (
                            <Link
                                to={`/quizzes/${lastAttempt.course_id}`}
                                className="block group rounded-2xl border border-brand-200 bg-gradient-to-br from-white to-brand-50/40 p-6 shadow-xs hover:shadow-md hover:border-brand-300 transition-all"
                            >
                                <div className="flex items-start justify-between">
                                    <div>
                                        <Badge variant="brand" className="mb-2">
                                            Continue Learning
                                        </Badge>
                                        <h3 className="text-xl font-bold text-on-surface group-hover:text-brand-700 transition-colors">
                                            {lastAttempt.course_title}
                                        </h3>
                                        <p className="text-sm text-slate-600 mt-1">
                                            {lastAttempt.course_code} • Last played{" "}
                                            {new Date(lastAttempt.started_at).toLocaleDateString()}
                                        </p>
                                    </div>
                                    <div className="h-12 w-12 rounded-full bg-brand-100 flex items-center justify-center text-brand-700 shrink-0">
                                        <svg className="h-6 w-6 ml-0.5" fill="currentColor" viewBox="0 0 24 24">
                                            <path d="M8 5v14l11-7z" />
                                        </svg>
                                    </div>
                                </div>
                                <div className="mt-5">
                                    <div className="flex justify-between text-xs mb-1">
                                        <span className="font-medium text-on-surface">Last Score</span>
                                        <span className="font-bold text-brand-700">
                                            {lastAttempt.score_percentage}%
                                        </span>
                                    </div>
                                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                                        <div
                                            className="h-full bg-brand-500 rounded-full"
                                            style={{ width: `${lastAttempt.score_percentage}%` }}
                                        />
                                    </div>
                                </div>
                            </Link>
                        ) : (
                            <div className="rounded-2xl border border-dashed border-border bg-white p-7 text-center flex flex-col items-center justify-center">
                                <p className="text-base font-bold text-slate-800">
                                    Ready to start your first {user.level_display} quiz?
                                </p>
                                <p className="text-xs text-slate-500 mt-1 max-w-md">
                                    Pick any course from your curriculum above or launch a timed CBT mock exam.
                                </p>
                                <Link to="/courses" className="mt-4">
                                    <Button size="sm">Browse {user.level_display} Courses →</Button>
                                </Link>
                            </div>
                        )}

                        {/* High-Yield Clinical Pearl */}
                        <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                            <div>
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">
                                    High-Yield Ward &amp; N&amp;MC Pearl
                                </span>
                                <p className="mt-1 text-xs sm:text-sm text-slate-800 leading-relaxed">
                                    In severe pre-eclampsia on Magnesium Sulfate, always check respiratory rate, patellar reflexes, and hourly urine output—and keep 10% calcium gluconate ready.
                                </p>
                            </div>
                            <Link
                                to={buildAiTutorUrl(
                                    "Quiz me with 3 clinical-judgment questions on severe pre-eclampsia, Magnesium Sulfate monitoring, and postpartum haemorrhage priorities."
                                )}
                                className="shrink-0 text-xs font-extrabold text-brand-700 underline"
                            >
                                Drill with AI Tutor →
                            </Link>
                        </div>
                    </div>

                    <div className="lg:col-span-1">
                        <div className="rounded-2xl border border-border bg-white h-full flex flex-col shadow-xs">
                            <div className="border-b border-border px-5 py-4 flex items-center justify-between">
                                <h2 className="text-sm font-bold text-on-surface">Recent Activity</h2>
                                <Link to="/courses" className="text-xs font-semibold text-brand-600 hover:underline">
                                    View all
                                </Link>
                            </div>
                            <div className="flex-1 p-5">
                                {history && history.length > 0 ? (
                                    <div className="relative border-l border-border ml-3 space-y-5">
                                        {history.slice(0, 4).map((attempt) => (
                                            <div key={attempt.id} className="relative pl-6">
                                                <div className="absolute -left-1.5 top-1.5 h-3 w-3 rounded-full bg-brand-400 border-2 border-white ring-2 ring-brand-50" />
                                                <div className="flex flex-col">
                                                    <span className="text-xs font-medium text-slate-500 mb-0.5">
                                                        {new Date(attempt.started_at).toLocaleDateString("en-GB", {
                                                            day: "numeric",
                                                            month: "short",
                                                        })}
                                                    </span>
                                                    <span className="text-sm font-bold text-on-surface leading-tight">
                                                        {attempt.course_code}
                                                    </span>
                                                    <span className="text-xs text-slate-600 truncate">
                                                        {attempt.course_title}
                                                    </span>
                                                    <span
                                                        className={`text-xs font-extrabold mt-0.5 ${
                                                            parseFloat(attempt.score_percentage) >= 50
                                                                ? "text-green-600"
                                                                : "text-red-500"
                                                        }`}
                                                    >
                                                        {attempt.score_percentage}% Score
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="flex flex-col items-center justify-center h-full text-center py-6">
                                        <p className="text-xs text-slate-600">
                                            No recent activity yet. Take a quiz to see your timeline!
                                        </p>
                                        <Link to="/courses" className="mt-3">
                                            <Button size="sm" variant="secondary">
                                                Start a Quiz
                                            </Button>
                                        </Link>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Student WhatsApp Community (Welcome Modal active for Old & New Users) */}
                <WhatsAppCommunityBanner showWelcomeModal />
            </div>

            <GhanaQuickRefDrawer open={quickRefOpen} onClose={() => setQuickRefOpen(false)} />
        </AppShell>
    )
}
