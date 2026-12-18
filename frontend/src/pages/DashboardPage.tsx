import { Link, useNavigate, useSearchParams } from "react-router-dom"
import { useQuery, useQueryClient } from "@tanstack/react-query"
import api from "../api/client"
import { useEffect, useState, useRef } from "react"

import { getDailyReviewQueue, getQuizHistory, listCourses } from "../api/courses"
import { useAuth } from "../contexts/AuthContext"
import AppShell from "../components/shell/AppShell"
import Button from "../components/ui/Button"
import ExamCountdown from "../components/ExamCountdown"
import GhanaQuickRefDrawer from "../components/GhanaQuickRefDrawer"
import PwaInstallPrompt from "../components/PwaInstallPrompt"
import SmartFlashcardDeck from "../components/SmartFlashcardDeck"
import WardWalkAudioPlayer from "../components/WardWalkAudioPlayer"
import { loadFlashcardDeck } from "../utils/flashcardDeck"
import { listOfflinePacks } from "../utils/offlineExamPack"
import WhatsAppCommunityBanner from "../components/WhatsAppCommunityBanner"
import StudentNotificationInbox from "../components/StudentNotificationInbox"
import { getProgramLabel, getProgramShortCode, isAlliedHealthProgram, isNursingProgram, getRegulatoryCouncilCode } from "../types/api"
import { getSubscriptionStatus } from "../api/payments"
import { openUpgradeModal } from "../components/UpgradeModal"

type DashboardTab = "overview" | "courses" | "recall" | "studio"

function getGreeting(): string {
    const hour = new Date().getHours()
    if (hour < 12) return "Good morning"
    if (hour < 18) return "Good afternoon"
    return "Good evening"
}

function getProgramCode(program: string): string {
    return getProgramShortCode(program)
}

function formatProgram(program: string): string {
    return getProgramLabel(program)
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
    const { user, setUser } = useAuth()
    const queryClient = useQueryClient()
    const [switchingTrack, setSwitchingTrack] = useState(false)
    const navigate = useNavigate()
    const [searchParams] = useSearchParams()
    const [activeTab, setActiveTab] = useState<DashboardTab>("overview")
    const workspaceNavRef = useRef<HTMLElement | null>(null)
    

    const [quickRefOpen, setQuickRefOpen] = useState(false)
    const [darkMode, setDarkMode] = useState<boolean>(() => {
        try {
            return localStorage.getItem("nursify_theme") === "dark"
        } catch {
            return false
        }
    })

    useEffect(() => {
        const syncTheme = () => {
            try {
                setDarkMode(localStorage.getItem("nursify_theme") === "dark")
            } catch {}
        }
        window.addEventListener("nursify:theme-change", syncTheme)
        return () => window.removeEventListener("nursify:theme-change", syncTheme)
    }, [])

    const toggleDarkMode = () => {
        setDarkMode((prev) => {
            const next = !prev
            try {
                localStorage.setItem("nursify_theme", next ? "dark" : "light")
            } catch {}
            document.documentElement.classList.toggle("dark", next)
            window.dispatchEvent(new Event("nursify:theme-change"))
            return next
        })
    }
    const [assignmentSoonOpen, setAssignmentSoonOpen] = useState(false)
    const [courseSemFilter, setCourseSemFilter] = useState<"ALL" | "1" | "2">("ALL")
    const [studioSubTab, setStudioSubTab] = useState<"audio" | "exam">("audio")
    const [hideAmbassadorBanner, setHideAmbassadorBanner] = useState(() => {
        try {
            return sessionStorage.getItem("nursify_hide_amb_banner_v1") === "1"
        } catch {
            return false
        }
    })

    useEffect(() => {
        const tk = searchParams.get("toolkit")
        if (tk === "flashcards") {
            setActiveTab("recall")
        } else if (tk === "audio_offline") {
            setActiveTab("studio")
            setStudioSubTab("audio")
        } else if (tk === "campus_pulse") {
            navigate("/vibe-hub")
        }
    }, [searchParams])

    const [, setTick] = useState(0)
    useEffect(() => {
        const interval = setInterval(() => setTick((t) => t + 1), 60 * 1000)
        return () => clearInterval(interval)
    }, [])

    const { data: history } = useQuery({
        queryKey: ["quiz-history"],
        queryFn: getQuizHistory,
        enabled: !!user,
    })

    const { data: allCourses } = useQuery({
        queryKey: ["courses"],
        queryFn: listCourses,
        enabled: !!user,
    })

    const { data: subStatus } = useQuery({
        queryKey: ["subscription-status"],
        queryFn: getSubscriptionStatus,
        enabled: !!user,
        staleTime: 60_000,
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

    const localDueCards = loadFlashcardDeck().filter((c) => c.dueAt <= Date.now()).length
    const totalRecallBadge = dueCount > 0 ? dueCount : localDueCards
    const offlineCount = listOfflinePacks().length

    const examDaysLeft = user.exam_date
        ? Math.ceil((new Date(user.exam_date).getTime() - Date.now()) / (1000 * 3600 * 24))
        : null

    const myLevelCourses = (allCourses || []).filter(
        (c) =>
            c.category !== "N&MC Focus" &&
            String(c.program).toUpperCase() === String(user.program).toUpperCase() &&
            Number(c.level) === Number(user.level)
    )

    const filteredMyCourses = myLevelCourses.filter((c) => {
        if (courseSemFilter === "ALL") return true
        return String(c.semester).includes(courseSemFilter)
    })

    const isStaff = Boolean(user.is_staff || user.is_superuser)
    const isAlliedHealth = isAlliedHealthProgram(user.program)
    const showNursingTools = isStaff || isNursingProgram(user.program)

    const quickTools = [
        isAlliedHealth
            ? {
                  label: "Practical & OSCE Lab",
                  to: "/allied-lab",
                  img: "/images/features/analytics.svg",
                  bg: "bg-emerald-50/80 border-emerald-200/80",
              }
            : showNursingTools
                ? {
                      label: "Care Plans",
                      to: "/careplans",
                      img: "/images/features/careplans.svg",
                      bg: "bg-emerald-50/80 border-emerald-200/80",
                  }
                : {
                      label: "Assignments",
                      to: "/assignments",
                      img: "/images/features/submissions.svg",
                      bg: "bg-emerald-50/80 border-emerald-200/80",
                  },
        {
            label: "Pharmacology",
            to: "/pharmacology",
            img: "/images/features/pharmacology.svg",
            bg: "bg-rose-50/80 border-rose-200/80",
        },
        isAlliedHealth
            ? {
                  label: "Reference Atlas",
                  to: "/reference-atlas",
                  img: "/images/features/library.svg",
                  bg: "bg-teal-50/80 border-teal-200/80",
              }
            : {
                  label: "Smart Revision",
                  to: "/revision",
                  img: "/images/features/revision.svg",
                  bg: "bg-rose-50/80 border-rose-200/80",
              },
        {
            label: "Analytics",
            to: "/analytics",
            img: "/images/features/analytics.svg",
            bg: "bg-sky-50/80 border-sky-200/80",
        },
        {
            label: "Study Planner",
            to: "/study-planner",
            img: "/images/features/planner.svg",
            bg: "bg-indigo-50/80 border-indigo-200/80",
        },
    ]

    return (
        <AppShell>
            <div className="max-w-5xl mx-auto space-y-5 pb-20">
                                
                        <PwaInstallPrompt />

                {/* Slim Admin Bar (Staff Only) */}
                {isStaff && (
                    <div className="flex items-center justify-between gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs shadow-2xs">
                        <span className="font-bold text-slate-500 uppercase tracking-wider">
                            Admin
                        </span>
                        <div className="flex items-center gap-2">
                            <Link
                                to="/admin-control"
                                className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800"
                            >
                                Control Center
                            </Link>
                            <Link
                                to="/admin-commissions"
                                className="rounded-lg bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs font-bold text-white"
                            >
                                Outreach →
                            </Link>
                        </div>
                    </div>
                )}

                <StudentNotificationInbox />

                {/* Admin-Only Live Track Switcher (Nursing & Midwifery vs. Allied Health & PA) */}
                {isStaff && (
                    <div className="rounded-2xl border border-slate-300 bg-slate-900 px-3.5 py-2.5 text-white shadow-xs flex flex-wrap items-center justify-between gap-2">
                        <div className="flex flex-wrap items-center gap-1.5">
                            <Link
                                to="/admin-control"
                                className="rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-2.5 py-1 text-xs font-extrabold text-amber-300"
                            >
                                ← Admin Hub
                            </Link>
                            <button
                                type="button"
                                disabled={switchingTrack}
                                onClick={async () => {
                                    setSwitchingTrack(true)
                                    try {
                                        const res = await api.patch("/accounts/me/", { program: "COMMUNITY" })
                                        if (res?.data) setUser(res.data)
                                        await queryClient.invalidateQueries()
                                    } finally {
                                        setSwitchingTrack(false)
                                    }
                                }}
                                className={`rounded-xl px-2.5 py-1 text-xs font-extrabold transition ${
                                    !isAlliedHealth
                                        ? "bg-emerald-500 text-slate-950"
                                        : "border border-white/15 bg-white/10 text-slate-200 hover:bg-white/20"
                                }`}
                            >
                                🩺 Nursing &amp; Midwifery
                            </button>
                            <button
                                type="button"
                                disabled={switchingTrack}
                                onClick={async () => {
                                    setSwitchingTrack(true)
                                    try {
                                        const res = await api.patch("/accounts/me/", { program: "HIM" })
                                        if (res?.data) setUser(res.data)
                                        await queryClient.invalidateQueries()
                                    } finally {
                                        setSwitchingTrack(false)
                                    }
                                }}
                                className={`rounded-xl px-2.5 py-1 text-xs font-extrabold transition ${
                                    isAlliedHealth
                                        ? "bg-sky-400 text-slate-950"
                                        : "border border-white/15 bg-white/10 text-slate-200 hover:bg-white/20"
                                }`}
                            >
                                🔬 Allied Health &amp; PA
                            </button>
                        </div>

                        <div className="flex items-center gap-1.5">
                            <select
                                aria-label="Preview Programme"
                                disabled={switchingTrack}
                                value={String(user.program || "").toUpperCase()}
                                onChange={async (e) => {
                                    const nextProg = e.target.value
                                    setSwitchingTrack(true)
                                    try {
                                        const res = await api.patch("/accounts/me/", { program: nextProg })
                                        if (res?.data) setUser(res.data)
                                        await queryClient.invalidateQueries()
                                    } finally {
                                        setSwitchingTrack(false)
                                    }
                                }}
                                className="rounded-xl border border-white/20 bg-slate-800 px-2.5 py-1 text-xs font-bold text-white"
                            >
                                <optgroup label="Allied Health & PA (7)">
                                    <option value="HIM">HIM (Health Info)</option>
                                    <option value="MLS">MLS (Medical Lab)</option>
                                    <option value="DCE">DCE (Disease Control)</option>
                                    <option value="NUT">NUT (Nutrition)</option>
                                    <option value="HP">HP (Health Promotion)</option>
                                    <option value="CMH">CMH (Community Mental)</option>
                                    <option value="PA">PA (Physician Asst.)</option>
                                </optgroup>
                                <optgroup label="Nursing & Midwifery (6)">
                                    <option value="CHN">CHN (Community Health)</option>
                                    <option value="GENERAL">RGN (General Nursing)</option>
                                    <option value="MIDWIFERY">RM (Midwifery)</option>
                                    <option value="PSYCHIATRIC">RPN (Psychiatric)</option>
                                    <option value="NAC">NAC (Nurse Asst. Clin.)</option>
                                    <option value="NAP">NAP (Nurse Asst. Prev.)</option>
                                </optgroup>
                            </select>
                            <select
                                aria-label="Preview Level"
                                disabled={switchingTrack}
                                value={Number(user.level || 200)}
                                onChange={async (e) => {
                                    const nextLvl = Number(e.target.value)
                                    setSwitchingTrack(true)
                                    try {
                                        const res = await api.patch("/accounts/me/", { level: nextLvl })
                                        if (res?.data) setUser(res.data)
                                        await queryClient.invalidateQueries()
                                    } finally {
                                        setSwitchingTrack(false)
                                    }
                                }}
                                className="rounded-xl border border-white/20 bg-slate-800 px-2 py-1 text-xs font-bold text-white"
                            >
                                <option value={100}>L100</option>
                                <option value={200}>L200</option>
                                <option value={300}>L300</option>
                                <option value={400}>L400</option>
                            </select>
                        </div>
                    </div>
                )}

                {/* Executive Midnight-Slate Clinical Hero */}
                <header className="rounded-2xl border border-slate-800 bg-gradient-to-br from-slate-950 via-slate-900 to-teal-950 p-6 sm:p-7 text-white shadow-lg relative overflow-hidden">
                    <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full bg-emerald-500/15 blur-2xl" />

                    <div className="relative z-10 space-y-5">
                        {/* Cohort Tag + Daily Streak + Quick Utility Pills */}
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap items-center gap-2">
                                <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 border border-white/15 px-2.5 py-1 text-xs font-bold text-emerald-300 whitespace-nowrap shrink-0">
                                    <span className="h-2 w-2 rounded-full bg-emerald-400" />
                                    <span>
                                        {getProgramCode(user.program)} • {user.level_display}
                                    </span>
                                </div>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 border border-amber-300/30 pl-1.5 pr-2.5 py-0.5 text-xs font-extrabold text-amber-200 whitespace-nowrap">
                                    <img src="/images/features/streak.svg" alt="" className="h-4 w-4 rounded-sm object-cover" />
                                    <span>{streakDays > 0 ? `${streakDays}-Day Streak` : "Start 1-Day Streak"}</span>
                                </span>
                            </div>

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={toggleDarkMode}
                                    aria-label={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                                    title={darkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
                                    className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 px-2.5 py-1.5 text-xs font-bold text-slate-100 whitespace-nowrap transition-colors cursor-pointer"
                                >
                                    {darkMode ? (
                                        <svg className="h-3.5 w-3.5 text-amber-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                                        </svg>
                                    ) : (
                                        <svg className="h-3.5 w-3.5 text-emerald-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
                                        </svg>
                                    )}
                                    <span>{darkMode ? "Light" : "Dark"}</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setQuickRefOpen(true)}
                                    className="rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 px-2.5 py-1.5 text-xs font-bold text-slate-100 whitespace-nowrap transition-colors"
                                >
                                    Quick Ref
                                </button>
                                <Link
                                    to="/profile"
                                    className="rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 px-2.5 py-1.5 text-xs font-bold text-slate-100 whitespace-nowrap transition-colors"
                                >
                                    Profile
                                </Link>
                            </div>
                        </div>

                        {/* Greeting + Inline Exam Target */}
                        <div className="flex items-end justify-between gap-3">
                            <div>
                                <p className="text-base font-medium text-emerald-200/90">
                                    {getGreeting()},
                                </p>
                                <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white mt-0.5">
                                    {firstName}
                                </h1>
                            </div>

                            <button
                                type="button"
                                onClick={() => {
                                    setActiveTab("studio")
                                    setStudioSubTab("exam")
                                }}
                                className="rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-3 py-1.5 text-right transition-colors"
                            >
                                <p className="text-xs font-medium text-slate-400">
                                    {isAlliedHealth ? `${getRegulatoryCouncilCode(user.program)} Exam` : "N&MC Exam"}
                                </p>
                                <p className="text-sm font-extrabold text-emerald-300 tabular-nums">
                                    {examDaysLeft !== null && examDaysLeft > 0
                                        ? `${examDaysLeft} days left`
                                        : "Set Date →"}
                                </p>
                            </button>
                        </div>

                        {/* 1-Tap Retention Strip: Daily Streak + Weak Topic Rescue + Inter-School League */}
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                            <Link
                                to="/cbt-simulator"
                                className="group flex items-center gap-3 rounded-2xl border border-emerald-400/25 bg-emerald-500/15 hover:bg-emerald-500/25 p-2.5 transition-all"
                            >
                                <img
                                    src="/images/features/streak.svg"
                                    alt="Daily Study Streak"
                                    className="h-11 w-11 rounded-xl shrink-0 shadow-md ring-1 ring-white/15 group-hover:scale-105 transition-transform"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-extrabold text-white truncate">Keep Streak Alive</p>
                                    <p className="text-[11px] font-bold text-emerald-300 mt-0.5">10-Q Timed Drill →</p>
                                </div>
                            </Link>
                            <button
                                type="button"
                                onClick={() => setActiveTab("recall")}
                                className="group flex items-center gap-3 rounded-2xl border border-white/15 bg-white/10 hover:bg-white/15 p-2.5 text-left transition-all"
                            >
                                <img
                                    src="/images/features/target-rescue.svg"
                                    alt="Weak Topic Rescue"
                                    className="h-11 w-11 rounded-xl shrink-0 shadow-md ring-1 ring-white/15 group-hover:scale-105 transition-transform"
                                />
                                <div className="min-w-0 flex-1">
                                    <p className="text-xs font-extrabold text-white truncate">Weak Topic Rescue</p>
                                    <p className="text-[11px] font-bold text-amber-300 mt-0.5">
                                        {missedCount + dueCount > 0 ? `${missedCount + dueCount} Questions Due →` : "Smart Recall →"}
                                    </p>
                                </div>
                            </button>
                            
                        </div>

                        {/* Performance Metrics Bar */}
                        <div className="rounded-xl border border-white/10 bg-white/[0.06] pl-3.5 pr-12 sm:px-4 py-3.5 flex items-center justify-between gap-2.5">
                            <div className="flex items-center gap-3">
                                <div className="relative h-14 w-14 shrink-0">
                                    <svg className="h-full w-full -rotate-90" viewBox="0 0 36 36">
                                        <path
                                            className="text-white/15"
                                            strokeWidth="3.8"
                                            stroke="currentColor"
                                            fill="none"
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        />
                                        <path
                                            className="text-emerald-400 transition-all duration-700"
                                            strokeDasharray={`${readinessScore}, 100`}
                                            strokeWidth="3.8"
                                            strokeLinecap="round"
                                            stroke="currentColor"
                                            fill="none"
                                            d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                                        />
                                    </svg>
                                    <span className="absolute inset-0 flex items-center justify-center text-xs font-extrabold text-white tabular-nums">
                                        {readinessScore}%
                                    </span>
                                </div>
                                <div>
                                    <p className="text-xs font-bold uppercase tracking-wider text-emerald-300">
                                        Readiness
                                    </p>
                                    <p className="text-sm text-slate-300 tabular-nums">
                                        {totalAttempts} {totalAttempts === 1 ? "quiz" : "quizzes"}
                                    </p>
                                </div>
                            </div>

                            <div className="flex items-center gap-4 sm:gap-6 border-l border-white/10 pl-4 tabular-nums">
                                <div>
                                    <p className="text-xs sm:text-sm font-medium text-slate-300">
                                        Avg. Score
                                    </p>
                                    <p className="text-lg sm:text-xl font-black text-white">
                                        {averageScore}%
                                    </p>
                                </div>
                                <div>
                                    <p className="text-xs sm:text-sm font-medium text-slate-300">
                                        Streak
                                    </p>
                                    <p className="text-lg sm:text-xl font-black text-amber-400">
                                        {streakDays}d
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Split Primary Action Row */}
                        {true && (
                            <div className="grid grid-cols-12 gap-2.5">
                                {lastAttempt ? (
                                    <Link
                                        to={`/quizzes/${lastAttempt.course_id}`}
                                        className="col-span-8 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-3 text-white transition-colors flex items-center justify-between gap-2"
                                    >
                                        <div className="min-w-0">
                                            <p className="text-xs font-semibold text-emerald-100 truncate">
                                                Resume • {lastAttempt.course_code}
                                            </p>
                                            <p className="text-sm font-bold truncate">
                                                {lastAttempt.course_title}
                                            </p>
                                        </div>
                                        <span className="text-sm font-extrabold shrink-0">→</span>
                                    </Link>
                                ) : (
                                    <Link
                                        to="/courses"
                                        className="col-span-8 rounded-xl bg-emerald-600 hover:bg-emerald-500 px-4 py-3 text-center text-sm font-extrabold text-white transition-colors flex items-center justify-center"
                                    >
                                        Start {user.level_display} Quiz →
                                    </Link>
                                )}

                                <Link
                                    to="/cbt-simulator"
                                    className="col-span-4 rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 px-3 py-3 text-center text-sm font-extrabold text-white transition-colors flex items-center justify-center"
                                >
                                    60-Q CBT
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
                        const isTrial = !user.has_paid

                        if (msLeft > 0 && (daysLeft <= 7 || isTrial)) {
                            const countdownText = getCountdownText(msLeft)
                            const isUrgent = daysLeft < 1
                            const isEndingSoon = daysLeft <= 7

                            return (
                                <div
                                    className={`rounded-xl border p-4 flex flex-wrap items-center justify-between gap-3 ${
                                        isUrgent
                                            ? "border-red-200 bg-red-50 text-red-900"
                                            : isEndingSoon
                                              ? "border-amber-200 bg-amber-50 text-amber-950"
                                              : "border-brand-200 bg-brand-50/70 text-brand-950"
                                    }`}
                                >
                                    <div className="text-sm">
                                        <p className="font-bold">
                                            {isTrial
                                                ? `Free trial active · ${countdownText} left`
                                                : `Semester Pass — ${countdownText} left`}
                                        </p>
                                        <p className="text-xs sm:text-sm opacity-85">
                                            {isTrial
                                                ? "Upgrade anytime for GHS 80 (120 days) — or from GHS 12 — and days stack on top of your remaining trial."
                                                : "Renew anytime for GHS 80 (120 days), GHS 30 (30 days), or GHS 12 (7 days)."}
                                        </p>
                                    </div>
                                    <Link to="/subscribe" className="shrink-0">
                                        <Button
                                            size="sm"
                                            className={`!text-white ${
                                                isUrgent
                                                    ? "!bg-red-600 hover:!bg-red-700"
                                                    : isEndingSoon
                                                      ? "!bg-amber-600 hover:!bg-amber-700"
                                                      : "!bg-brand-700 hover:!bg-brand-800"
                                            }`}
                                        >
                                            {isTrial ? "Activate Pass →" : "Renew →"}
                                        </Button>
                                    </Link>
                                </div>
                            )
                        }
                        return null
                    })()}

                {/* Free / Expired Plan Status & Live Quota Meters */}
                {!(user.has_active_subscription || (user as any).is_staff || (user as any).is_superuser) && (() => {
                    const q = (subStatus as any)?.quotas || {}
                    const mcqLeft = Math.max(0, Number(q.mcqs?.remaining ?? 15))
                    const aiLeft = Math.max(0, Number(q.ai_prompts?.remaining ?? 3))
                    const packUsed = Number((user as any)?.lifetime_study_packs_used ?? 0)
                    const packLeft = Math.max(0, Number(q.study_packs?.remaining ?? (2 - packUsed)))
                    return (
                        <div className="rounded-2xl border border-amber-200 bg-gradient-to-br from-amber-50/90 via-white to-teal-50/40 p-4 sm:p-5 space-y-4 shadow-2xs">
                            <div className="flex flex-wrap items-center justify-between gap-3">
                                <div>
                                    <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">Free Plan • Daily &amp; Lifetime Allowances</p>
                                    <h2 className="text-base font-extrabold text-slate-900 mt-0.5">{isAlliedHealth ? `Your Free ${getRegulatoryCouncilCode(user.program)} Study Quotas` : "Your Free N&MC Study Quotas"}</h2>
                                </div>
                                <button type="button" onClick={() => openUpgradeModal({ defaultTier: "SEMESTER_120" })} className="shrink-0 rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-xs sm:text-sm font-extrabold text-white shadow-xs cursor-pointer">
                                    Unlock Unlimited Pro →
                                </button>
                            </div>
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                                <Link to="/courses" className="rounded-xl border border-slate-200 bg-white p-3 hover:border-teal-300 transition-colors">
                                    <div className="flex items-center justify-between text-xs font-bold text-slate-700"><span>Practice MCQs</span><span className="text-teal-700">{mcqLeft}/15 today</span></div>
                                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full bg-teal-600" style={{ width: `${Math.min(100, Math.round((mcqLeft / 15) * 100))}%` }} /></div>
                                </Link>
                                <Link to="/ai-tutor" className="rounded-xl border border-slate-200 bg-white p-3 hover:border-teal-300 transition-colors">
                                    <div className="flex items-center justify-between text-xs font-bold text-slate-700"><span>{isAlliedHealth ? "AI Study Tutor" : "AI Nursing Tutor"}</span><span className="text-indigo-700">{aiLeft}/3 today</span></div>
                                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full bg-indigo-600" style={{ width: `${Math.min(100, Math.round((aiLeft / 3) * 100))}%` }} /></div>
                                </Link>
                                <Link to="/study-pack" className="rounded-xl border border-slate-200 bg-white p-3 hover:border-teal-300 transition-colors">
                                    <div className="flex items-center justify-between text-xs font-bold text-slate-700"><span>Snap to Study Pack</span><span className="text-amber-700">{packLeft}/2 free</span></div>
                                    <div className="mt-2 h-1.5 w-full rounded-full bg-slate-100 overflow-hidden"><div className="h-full rounded-full bg-amber-500" style={{ width: `${Math.min(100, Math.round((packLeft / 2) * 100))}%` }} /></div>
                                </Link>
                            </div>
                        </div>
                    )
                })()}

                {/* 1-Tap Clinical & Ward Readiness Launchers (Mobile + Desktop) */}
                <section aria-label={isAlliedHealth ? "Practicum and study readiness tools" : "Clinical and ward readiness tools"} className="grid grid-cols-3 gap-2.5 sm:gap-3.5">
                    {isAlliedHealth ? (
                        <Link
                            to="/clinicals"
                            className="group relative text-left rounded-2xl border-2 border-teal-400/80 bg-gradient-to-br from-teal-50 via-white to-emerald-50/80 hover:border-teal-500 p-3 sm:p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-2.5"
                        >
                            <div className="flex items-center justify-between gap-1">
                                <span className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs group-hover:scale-105 transition-transform">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className="h-5 w-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                    </svg>
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-2xs">
                                    Field
                                </span>
                            </div>
                            <div>
                                <p className="text-xs sm:text-sm font-black text-slate-900 leading-tight">Practicum Log</p>
                                <p className="text-xs text-teal-800 font-bold mt-0.5 line-clamp-1">{getProgramShortCode(user.program)} attachment tasks</p>
                                <p className="text-xs font-extrabold text-teal-700 mt-1">Open Logbook →</p>
                            </div>
                        </Link>
                    ) : (
                        <button
                            type="button"
                            onClick={() => window.dispatchEvent(new Event("nursify:open-ward-languages"))}
                            className="group relative text-left rounded-2xl border-2 border-teal-400/80 bg-gradient-to-br from-teal-50 via-white to-emerald-50/80 hover:border-teal-500 p-3 sm:p-4 shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between gap-2.5"
                        >
                            <div className="flex items-center justify-between gap-1">
                                <span className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-teal-600 text-white shadow-xs group-hover:scale-105 transition-transform">
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className="h-5 w-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M10.5 21l5.25-11.25L21 21m-9-3h7.5M3 5.621a48.474 48.474 0 016-.371m0 0c1.12 0 2.233.038 3.334.114M9 5.25V3m3.334 2.364C11.176 10.658 7.69 15.08 3 17.502m9.334-12.138c.896.061 1.785.147 2.666.257m-4.589 8.495a18.023 18.023 0 01-3.827-5.802" />
                                    </svg>
                                </span>
                                <span className="inline-flex items-center gap-1 rounded-full bg-teal-600 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-2xs">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-200 animate-ping" />
                                    Audio
                                </span>
                            </div>
                            <div>
                                <p className="text-xs sm:text-sm font-black text-slate-900 leading-tight">Ward Languages</p>
                                <p className="text-xs text-teal-800 font-bold mt-0.5 line-clamp-1">Twi • Ga • Ewe • Hausa</p>
                                <p className="text-xs font-extrabold text-teal-700 mt-1">Tap to Listen →</p>
                            </div>
                        </button>
                    )}

                    <Link
                        to="/ai-tutor?viva=1"
                        className="group relative rounded-2xl border-2 border-indigo-400/80 bg-gradient-to-br from-indigo-50 via-white to-purple-50/80 hover:border-indigo-500 p-3 sm:p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-2.5"
                    >
                        <div className="flex items-center justify-between gap-1">
                            <span className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-xs group-hover:scale-105 transition-transform">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className="h-5 w-5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
                                </svg>
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-indigo-600 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-2xs">
                                <span className="h-1.5 w-1.5 rounded-full bg-amber-300 animate-ping" />
                                Voice AI
                            </span>
                        </div>
                        <div>
                            <p className="text-xs sm:text-sm font-black text-slate-900 leading-tight">AI Oral Viva</p>
                            <p className="text-xs text-indigo-800 font-bold mt-0.5 line-clamp-1">5-Q Panel Examiner</p>
                            <p className="text-xs font-extrabold text-indigo-700 mt-1">Speak Live →</p>
                        </div>
                    </Link>

                    <Link
                        to="/cases"
                        className="group relative rounded-2xl border-2 border-amber-400/80 bg-gradient-to-br from-amber-50 via-white to-orange-50/80 hover:border-amber-500 p-3 sm:p-4 shadow-sm hover:shadow-md transition-all flex flex-col justify-between gap-2.5"
                    >
                        <div className="flex items-center justify-between gap-1">
                            <span className="inline-flex h-9 w-9 sm:h-10 sm:w-10 shrink-0 items-center justify-center rounded-xl bg-amber-600 text-white shadow-xs group-hover:scale-105 transition-transform">
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className="h-5 w-5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M21 8.25c0-2.485-2.099-4.5-4.688-4.5-1.935 0-3.597 1.126-4.312 2.733-.715-1.607-2.377-2.733-4.313-2.733C5.1 3.75 3 5.765 3 8.25c0 7.22 9 12 9 12s9-4.78 9-12z" />
                                </svg>
                            </span>
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-600 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wide text-white shadow-2xs">
                                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" />
                                Live
                            </span>
                        </div>
                        <div>
                            <p className="text-xs sm:text-sm font-black text-slate-900 leading-tight">Unfolding Cases</p>
                            <p className="text-xs text-amber-800 font-bold mt-0.5 line-clamp-1">{isAlliedHealth ? `${getProgramShortCode(user.program)} case scenarios` : "Eclampsia • PPH • DKA"}</p>
                            <p className="text-xs font-extrabold text-amber-700 mt-1">{isAlliedHealth ? "Explore Cases →" : "Treat Patient →"}</p>
                        </div>
                    </Link>
                </section>

                {/* 4-Tab Dashboard Workspace Menu */}
                <nav
                    ref={workspaceNavRef} aria-label="Dashboard workspace menu"
                    className="grid grid-cols-5 gap-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xs"
                >
                    {[
                        { id: "overview", label: "Overview" },
                        {
                            id: "courses",
                            label: "Courses",
                            badge: myLevelCourses.length > 0 ? String(myLevelCourses.length) : undefined,
                        },
                        {
                            id: "recall",
                            label: "Recall",
                            badge: totalRecallBadge > 0 ? String(totalRecallBadge) : undefined,
                        },
                        {
                            id: "studio",
                            label: "Studio",
                            badge: offlineCount > 0 ? String(offlineCount) : undefined,
                        },
                    ].map((tab) => {
                        const isActive = activeTab === tab.id
                        return (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => {
                                    setActiveTab(tab.id as DashboardTab)
                                    window.setTimeout(() => {
                                        workspaceNavRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
                                    }, 60)
                                }}
                                className={`flex flex-col sm:flex-row items-center justify-center gap-0.5 sm:gap-1.5 rounded-xl py-2.5 px-1.5 text-xs sm:text-sm font-bold transition-all ${
                                    isActive
                                        ? "bg-slate-900 text-white shadow-2xs"
                                        : "text-slate-700 hover:bg-slate-50 hover:text-slate-900"
                                }`}
                            >
                                <span className="leading-tight">{tab.label}</span>
                                {tab.badge && (
                                    <span
                                        className={`rounded-full px-1.5 py-0.2 text-[11px] font-extrabold tabular-nums leading-tight ${
                                            isActive
                                                ? "bg-emerald-500/25 text-emerald-300"
                                                : "bg-slate-100 text-slate-700"
                                        }`}
                                    >
                                        {tab.badge}
                                    </span>
                                )}
                            </button>
                        )
                    })}
                </nav>

                {/* =========================================================
                    TAB 1: OVERVIEW (Illustrated Feature Cards + Normal Typography)
                ========================================================= */}
                {activeTab === "overview" && (
                    <div className="space-y-4">
                        {/* Featured Real-Photo AI Clinical Tutor Card */}
                        <Link
                            to="/ai-tutor"
                            className="group block rounded-2xl border border-indigo-400/40 bg-gradient-to-r from-indigo-950 via-slate-900 to-teal-950 p-4 sm:p-5 text-white shadow-md hover:shadow-lg transition-all"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 min-w-0 flex-1">
                                    <div className="relative w-full sm:w-36 h-40 sm:h-24 rounded-xl border border-indigo-300/30 overflow-hidden shrink-0 bg-slate-900">
                                        <img
                                            src={isAlliedHealth ? "/images/features/allied-tutor-banner.jpg" : "/images/features/osce-clinical.jpg"}
                                            onError={(e) => {
                                                const img = e.currentTarget
                                                if (!img.dataset.fallback) {
                                                    img.dataset.fallback = "1"
                                                    img.src = isAlliedHealth ? "/images/features/assignment-studio.jpg" : "/images/features/osce-clinical.jpg"
                                                } else if (img.dataset.fallback === "1") {
                                                    img.dataset.fallback = "2"
                                                    img.src = "/images/features/osce-clinical.jpg"
                                                }
                                            }}
                                            alt={isAlliedHealth ? "Student practicing with AI Study Tutor" : "Nursing student practicing clinical reasoning with AI Tutor"}
                                            className="h-full w-full object-cover object-top group-hover:scale-105 transition-transform duration-300"
                                        />
                                        <span className="sm:hidden absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 rounded-full bg-slate-950/85 border border-emerald-400/40 px-2.5 py-0.5 text-[11px] font-extrabold text-emerald-200">
                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                            AI Study Tutor • 24/7 Teaching
                                        </span>
                                    </div>
                                    <div className="space-y-1.5 min-w-0 flex-1">
                                        <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-emerald-500/20 border border-emerald-400/35 px-2.5 py-0.5 text-xs font-extrabold text-emerald-200 whitespace-nowrap">
                                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                                            AI Study Tutor • 24/7 Teaching
                                        </span>
                                        <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                                            {isAlliedHealth ? "24/7 AI Study Tutor & Photo Question Solver" : "24/7 AI Nursing Tutor & Photo Question Solver"}
                                        </h2>
                                        <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                                            {isAlliedHealth ? "Ask or snap any exam question, calculation, data/lab scenario, or study topic for step-by-step explanations." : "Ask or snap any N&MC question, NANDA care plan, dosage math, or OSCE topic for step-by-step clinical explanations."}
                                        </p>
                                    </div>
                                </div>
                                <span className="w-full sm:w-auto text-center shrink-0 rounded-xl bg-emerald-400 group-hover:bg-emerald-300 text-slate-950 px-4 py-2.5 text-sm font-extrabold shadow-xs transition-colors">
                                    Ask AI Tutor →
                                </span>
                            </div>
                        </Link>

                        {isAlliedHealth && (
                        <Link
                            to="/allied-lab"
                            className="group flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-2xl border border-teal-300/80 bg-gradient-to-r from-teal-50 via-white to-emerald-50 p-3.5 sm:p-4 shadow-2xs hover:border-teal-400 hover:shadow-sm transition-all"
                        >
                            <div className="flex items-center gap-3.5 min-w-0">
                                <div className="w-20 h-16 sm:w-28 sm:h-20 rounded-xl border border-teal-200 overflow-hidden shrink-0 bg-teal-900">
                                    <img
                                        src="/images/features/allied-lab-banner.jpg"
                                        onError={(e) => {
                                            const img = e.currentTarget
                                            if (!img.dataset.fallback) {
                                                img.dataset.fallback = "1"
                                                img.src = "/images/features/courses.svg"
                                            }
                                        }}
                                        alt="Allied Health laboratory and calculator tools"
                                        className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                                    />
                                </div>
                                <div className="min-w-0">
                                    <span className="inline-flex items-center rounded-full bg-teal-700 px-2.5 py-0.5 text-xs font-extrabold uppercase tracking-wider text-white">
                                        {getRegulatoryCouncilCode(user.program)} Lab • Works Offline
                                    </span>
                                    <p className="text-sm sm:text-base font-bold text-slate-900 mt-1">
                                        {getProgramShortCode(user.program)} Calculators, Reference Atlas &amp; Viva Timer
                                    </p>
                                    <p className="text-xs text-slate-600 mt-0.5">
                                        Instant track-specific calculators, templates, and timed practical prompts — zero data cost.
                                    </p>
                                </div>
                            </div>
                            <span className="w-full sm:w-auto text-center shrink-0 rounded-xl bg-teal-700 group-hover:bg-teal-800 px-3.5 py-2 text-xs font-extrabold text-white transition-colors">
                                Open Lab →
                            </span>
                        </Link>
                        )}
                        {/* Prosper's N&MC High-Yield Conditions & Rapid MCQ-Only Drill Launcher */}
                        {!isAlliedHealth && (
                        <Link
                            to="/courses#nmc-focus"
                            className="flex items-center justify-between gap-3 rounded-2xl border border-amber-300/80 bg-gradient-to-r from-amber-50 via-white to-teal-50 px-4 py-3.5 shadow-2xs hover:border-amber-400 hover:shadow-sm transition-all"
                        >
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    <span className="rounded-full bg-amber-500 text-slate-950 px-2.5 py-0.5 text-xs font-black uppercase tracking-wider">
                                        N&amp;MC Focus
                                    </span>
                                    <span className="text-xs font-extrabold text-teal-900">
                                        High-Yield Conditions &amp; Rapid MCQ-Only Drill
                                    </span>
                                </div>
                                <p className="text-xs text-slate-600 mt-0.5 truncate">
                                    Jump straight to top-tested N&amp;MC exam conditions and pure MCQ drills →
                                </p>
                            </div>
                            <span className="shrink-0 rounded-xl bg-slate-900 text-amber-300 px-3 py-1.5 text-xs font-extrabold">
                                Open →
                            </span>
                        </Link>
                        )}

                        {/* Clinical & Terminology Mastery Strip (Nursing/Midwifery + Allied Health) */}
                        <div className="rounded-2xl border border-slate-200/90 bg-white p-3.5 sm:p-4 shadow-2xs space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <p className="text-xs font-extrabold uppercase tracking-wider text-teal-800">
                                        {isAlliedHealth ? `${getRegulatoryCouncilCode(user.program)} Practical & Sprint Lab` : "N&MC Ward & Terminology Lab"}
                                    </p>
                                    <h3 className="text-sm sm:text-base font-black text-slate-900">
                                        Daily Sprint, Spotters &amp; Medical Decoder
                                    </h3>
                                </div>
                                {user.institution && (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-teal-50 border border-teal-200 px-2.5 py-1 text-[11px] font-extrabold text-teal-900 max-w-[210px] truncate">
                                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-teal-600" />
                                        <span className="truncate">{user.institution}</span>
                                    </span>
                                )}
                            </div>

                            <div className="grid grid-cols-2 gap-2.5 sm:gap-3">
                                <Link
                                    to="/allied-lab?mode=sprint"
                                    className="group rounded-2xl border-2 border-emerald-400/75 bg-gradient-to-br from-emerald-50 via-white to-teal-50/70 hover:border-emerald-600 p-3.5 shadow-2xs transition-all flex flex-col justify-between gap-2"
                                >
                                    <div className="flex items-center justify-between gap-1.5">
                                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-600 text-white shadow-2xs group-hover:scale-105 transition-transform">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-5 w-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                                            </svg>
                                        </span>
                                        <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-white">
                                            Campus
                                        </span>
                                    </div>
                                    <div>
                                        <p className="text-sm sm:text-[15px] font-black text-slate-900 leading-tight">Daily 10-Q Sprint</p>
                                        <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-snug">
                                            Represent your school &amp; build streak →
                                        </p>
                                    </div>
                                </Link>

                                <Link
                                    to="/allied-lab?mode=medterm"
                                    className="group rounded-2xl border-2 border-teal-400/75 bg-gradient-to-br from-teal-50 via-white to-cyan-50/70 hover:border-teal-600 p-3.5 shadow-2xs transition-all flex flex-col justify-between gap-2"
                                >
                                    <div className="flex items-center justify-between gap-1.5">
                                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-teal-700 text-white shadow-2xs group-hover:scale-105 transition-transform">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-5 w-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
                                            </svg>
                                        </span>
                                        <span className="rounded-full bg-teal-700 px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-white">
                                            Decoder
                                        </span>
                                    </div>
                                    <div>
                                        <p className="text-sm sm:text-[15px] font-black text-slate-900 leading-tight">Med Term &amp; Abbr</p>
                                        <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-snug">
                                            Prefixes, roots &amp; ward shorthand →
                                        </p>
                                    </div>
                                </Link>

                                <Link
                                    to="/allied-lab?mode=spotter"
                                    className="group rounded-2xl border-2 border-indigo-400/75 bg-gradient-to-br from-indigo-50 via-white to-sky-50/70 hover:border-indigo-600 p-3.5 shadow-2xs transition-all flex flex-col justify-between gap-2"
                                >
                                    <div className="flex items-center justify-between gap-1.5">
                                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-indigo-600 text-white shadow-2xs group-hover:scale-105 transition-transform">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-5 w-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </span>
                                        <span className="rounded-full bg-indigo-600 px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-white">
                                            60s Drill
                                        </span>
                                    </div>
                                    <div>
                                        <p className="text-sm sm:text-[15px] font-black text-slate-900 leading-tight">60s Rapid Spotters</p>
                                        <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-snug">
                                            Timed chart, drug &amp; lab exhibits →
                                        </p>
                                    </div>
                                </Link>

                                <Link
                                    to="/allied-lab?mode=weakareas"
                                    className="group rounded-2xl border-2 border-amber-400/75 bg-gradient-to-br from-amber-50 via-white to-orange-50/70 hover:border-amber-600 p-3.5 shadow-2xs transition-all flex flex-col justify-between gap-2"
                                >
                                    <div className="flex items-center justify-between gap-1.5">
                                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-amber-600 text-white shadow-2xs group-hover:scale-105 transition-transform">
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-5 w-5">
                                                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                                            </svg>
                                        </span>
                                        <span className="rounded-full bg-amber-600 px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-white">
                                            Mastery
                                        </span>
                                    </div>
                                    <div>
                                        <p className="text-sm sm:text-[15px] font-black text-slate-900 leading-tight">Weak Areas Deck</p>
                                        <p className="text-xs sm:text-sm text-slate-700 mt-1 leading-snug">
                                            Auto-saved missed items (2× pass) →
                                        </p>
                                    </div>
                                </Link>
                            </div>
                        </div>

                        {/* Featured Illustrated Snap-to-Study-Pack Redirect Card */}
                        <Link
                            to="/study-pack"
                            className="block rounded-2xl border border-teal-200/90 bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-900 p-4 sm:p-5 text-white shadow-sm hover:shadow-md transition-all"
                        >
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                                <div className="flex flex-col sm:flex-row sm:items-center gap-3.5 min-w-0 flex-1">
                                    <div className="w-full sm:w-36 h-36 sm:h-24 rounded-xl border border-emerald-400/30 overflow-hidden shrink-0 bg-slate-900">
                                        <img
                                            src={isAlliedHealth ? "/images/features/allied-snap-banner.jpg" : "/images/features/snap-study-notes.jpg"}
                                            onError={(e) => {
                                                const img = e.currentTarget
                                                if (!img.dataset.fb) {
                                                    img.dataset.fb = "1"
                                                    img.src = isAlliedHealth ? "/images/features/snap-study-notes.jpg" : "/images/features/snap-study-pack.svg"
                                                } else if (img.dataset.fb === "1") {
                                                    img.dataset.fb = "2"
                                                    img.src = "/images/features/snap-study-pack.svg"
                                                }
                                            }}
                                            alt="Snap to Study Pack"
                                            className="h-full w-full object-cover object-center rounded-xl"
                                        />
                                    </div>
                                    <div className="space-y-1.5 min-w-0 flex-1">
                                        <span className="inline-flex items-center rounded-full bg-emerald-400/20 border border-emerald-300/35 px-2.5 py-0.5 text-[11px] sm:text-xs font-bold text-emerald-200">
                                            Snap to Study Pack • Vision &amp; Doc AI
                                        </span>
                                        <h2 className="text-base sm:text-lg font-extrabold text-white leading-snug">
                                            Snap Any Handout → Notes, PDF, Slides &amp; MCQs
                                        </h2>
                                        <p className="text-xs sm:text-sm text-teal-100/90 leading-relaxed">
                                            Upload a photo, PDF, or Word handout to generate structured notes, slides, audio, and 20 practice MCQs.
                                        </p>
                                    </div>
                                </div>

                                <span className="shrink-0 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-3.5 py-2.5 text-sm font-extrabold shadow-xs">
                                    Open →
                                </span>
                            </div>
                        </Link>

                        {/* 2x2 Illustrated Clinical & Study Features Grid */}
                        {/* Live Assignment & Academic Studio Card (Wide Real Human Student Photography) */}
                        <Link
                            to="/assignments"
                            className="group overflow-hidden rounded-2xl border border-slate-200 bg-white hover:border-teal-400 shadow-2xs hover:shadow-sm transition-all flex flex-col sm:flex-row"
                        >
                            <div className="relative h-44 w-full sm:h-auto sm:w-56 shrink-0 overflow-hidden bg-slate-900">
                                <img
                                    src={isAlliedHealth ? "/images/features/allied-studio-banner.jpg" : "/images/features/assignment-studio.jpg"}
                                    onError={(e) => {
                                        const img = e.currentTarget
                                        if (!img.dataset.fallback) {
                                            img.dataset.fallback = "1"
                                            img.src = "/images/features/assignment-studio.jpg"
                                        } else if (img.dataset.fallback === "1") {
                                            img.dataset.fallback = "2"
                                            img.src = isAlliedHealth ? "/images/features/courses.svg" : "/images/features/osce-clinical.jpg"
                                        }
                                    }}
                                    alt={isAlliedHealth ? "Student preparing academic assignment on laptop" : "Nursing student preparing academic assignment on laptop"}
                                    className="h-full w-full object-cover object-center group-hover:scale-103 transition-transform duration-300"
                                />
                                <span className="absolute top-3 left-3 rounded-full bg-slate-950/85 text-emerald-300 border border-emerald-400/40 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider">
                                    Academic Studio
                                </span>
                            </div>
                            <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between gap-3 bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950 text-white">
                                <div className="space-y-1.5">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-base sm:text-lg font-extrabold tracking-tight text-white">
                                            {isAlliedHealth ? "Assignment & Academic Studio" : "Assignment & Care Plan Studio"}
                                        </span>
                                        <span className="rounded-full bg-teal-400/20 border border-teal-300/35 px-2.5 py-0.5 text-[10px] font-extrabold text-teal-200">
                                            DOCX • PPTX • PDF
                                        </span>
                                    </div>
                                    <p className="text-xs sm:text-sm text-slate-200 leading-relaxed">
                                        {isAlliedHealth ? "Format school-ready cover pages, structured reports, seminar slides & referenced term papers in minutes." : "Format school-ready cover pages, NANDA-I nursing care plans, seminar slides & referenced term papers in minutes."}
                                    </p>
                                </div>
                                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                                    <span className="text-xs font-semibold text-emerald-300">
                                        Free outline preview • Full export on Pro
                                    </span>
                                    <span className="rounded-xl bg-emerald-400 group-hover:bg-emerald-300 text-slate-950 font-extrabold text-xs px-3.5 py-2">
                                        Open Studio →
                                    </span>
                                </div>
                            </div>
                        </Link>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                            <button
                                type="button"
                                onClick={() => setActiveTab("recall")}
                                className="text-left rounded-2xl border border-slate-200 bg-white hover:border-teal-300 p-4 shadow-2xs transition-all flex flex-col justify-between gap-3"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="h-11 w-11 rounded-xl bg-amber-50 border border-amber-200/80 p-1.5 flex items-center justify-center shrink-0">
                                        <img
                                            src="/images/features/revision.svg"
                                            alt="Active Recall"
                                            className="h-full w-full object-contain"
                                        />
                                    </div>
                                    <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-extrabold text-amber-900 tabular-nums">
                                        {dueCount} due
                                    </span>
                                </div>
                                <div>
                                    <p className="text-base font-bold text-slate-900">
                                        Active Recall
                                    </p>
                                    <p className="text-sm font-semibold text-teal-700 mt-0.5">
                                        Drill weakest →
                                    </p>
                                </div>
                            </button>

                            <Link
                                to={isAlliedHealth ? "/clinicals" : "/theory-practical"}
                                className="text-left rounded-2xl border border-slate-200 bg-white hover:border-teal-300 p-4 shadow-2xs transition-all flex flex-col justify-between gap-3"
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <div className="h-11 w-11 rounded-xl bg-rose-50 border border-rose-200/80 p-1.5 flex items-center justify-center shrink-0">
                                        <img
                                            src="/images/features/clinicals.svg"
                                            alt={isAlliedHealth ? "Practicum Logbook" : "Theory and OSCE"}
                                            className="h-full w-full object-contain"
                                        />
                                    </div>
                                    <span className="rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-xs font-bold text-rose-800">
                                        {isAlliedHealth ? "Logbook" : "OSCE"}
                                    </span>
                                </div>
                                <div>
                                    <p className="text-base font-bold text-slate-900">
                                        {isAlliedHealth ? "Practicum Logbook" : "Theory & OSCE"}
                                    </p>
                                    <p className="text-sm font-semibold text-teal-700 mt-0.5">
                                        {isAlliedHealth ? "Track attachment →" : "Practice guides →"}
                                    </p>
                                </div>
                            </Link>

                            <button
                                type="button"
                                onClick={() => {
                                    setActiveTab("studio")
                                    setStudioSubTab("audio")
                                }}
                                className="col-span-2 text-left rounded-2xl border border-slate-200 bg-white hover:border-teal-300 p-3.5 sm:p-4 shadow-2xs transition-all flex items-center justify-between gap-3"
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="relative h-14 w-20 rounded-xl bg-teal-900 border border-teal-200 overflow-hidden shrink-0">
                                        <img
                                            src={isAlliedHealth ? "/images/features/allied-audio-banner.jpg" : "/images/features/ward-audio.jpg"}
                                            onError={(e) => {
                                                const img = e.currentTarget
                                                if (!img.dataset.fb) {
                                                    img.dataset.fb = "1"
                                                    img.src = "/images/features/ward-audio.jpg"
                                                } else if (img.dataset.fb === "1") {
                                                    img.dataset.fb = "2"
                                                    img.src = "/images/features/osce-clinical.jpg"
                                                }
                                            }}
                                            alt={isAlliedHealth ? "Student listening to audio revision" : "Student nurse listening to Ward Walk Audio"}
                                            className="h-full w-full object-cover object-center"
                                        />
                                        <span className="absolute bottom-1 right-1 inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-950/80 text-white">
                                            <svg viewBox="0 0 20 20" fill="currentColor" className="h-3 w-3 ml-0.5">
                                                <path d="M6.3 2.841A1.5 1.5 0 004 4.11V15.89a1.5 1.5 0 002.3 1.269l9.344-5.89a1.5 1.5 0 000-2.538L6.3 2.84z" />
                                            </svg>
                                        </span>
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <p className="text-base font-bold text-slate-900">
                                                {isAlliedHealth ? "Study Audio" : "Ward Audio"}
                                            </p>
                                            {offlineCount > 0 && (
                                                <span className="rounded-full bg-teal-50 border border-teal-200 px-2 py-0.5 text-[11px] font-bold text-teal-800 tabular-nums">
                                                    {offlineCount} saved
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs sm:text-sm text-slate-600 truncate">
                                            {isAlliedHealth ? "Hands-free audio revision between lectures and attachment" : "Hands-free audio revision on your walk to ward or class"}
                                        </p>
                                    </div>
                                </div>
                                <span className="shrink-0 text-xs sm:text-sm font-bold text-teal-700">
                                    Listen →
                                </span>
                            </button>

                            
                        </div>

                        {/* Horizontal Illustrated Clinical Toolkit Strip */}
                        <div className="flex gap-2.5 overflow-x-auto pb-1">
                            {quickTools.map((tool) => (
                                <Link
                                    key={tool.to}
                                    to={tool.to}
                                    className={`shrink-0 inline-flex items-center gap-2.5 rounded-xl border ${tool.bg} px-3.5 py-2.5 text-sm font-bold text-slate-900 shadow-2xs hover:shadow-xs transition-all`}
                                >
                                    <img
                                        src={tool.img}
                                        alt={tool.label}
                                        className="h-7 w-7 shrink-0 rounded-lg"
                                    />
                                    <span>{tool.label}</span>
                                </Link>
                            ))}
                        </div>

                        {/* Leaderboard & Live Arena Spotlight Card */}
                        <div className="rounded-2xl border border-emerald-200/90 bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-900 p-4 sm:p-5 text-white shadow-sm">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
                                <div className="flex items-start sm:items-center gap-3.5 min-w-0">
                                    <div className="h-12 w-12 rounded-2xl bg-white/10 border border-white/15 p-2 flex items-center justify-center shrink-0">
                                        <img
                                            src="/images/features/leaderboard.svg"
                                            alt="Student Leaderboard"
                                            className="h-full w-full object-contain"
                                        />
                                    </div>
                                    <div className="min-w-0">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <span className="rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
                                                Live Arena · Cohort Ranks
                                            </span>
                                        </div>
                                        <h3 className="text-base sm:text-lg font-extrabold text-white mt-1">
                                            Student Leaderboard
                                        </h3>
                                        <p className="text-xs sm:text-sm text-teal-100/90 mt-0.5 leading-relaxed">
                                            Compete in Live AI Quiz Arena and check your cohort rank &amp; average score.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 shrink-0">
                                    <Link
                                        to="/leaderboard"
                                        className="flex-1 sm:flex-initial text-center rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-extrabold px-4 py-2.5 text-xs sm:text-sm transition-colors shadow-xs whitespace-nowrap"
                                    >
                                        Open Leaderboard →
                                    </Link>
                                    
                                </div>
                            </div>
                        </div>

                        {/* Horizontal Swipeable Level Course Shelf */}
                        {myLevelCourses.length > 0 && (
                            <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3">
                                <div className="flex items-center justify-between gap-2">
                                    <div>
                                        <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                                            {user.level_display} Courses
                                        </h2>
                                        <p className="text-sm text-slate-500">
                                            {formatProgram(user.program)}
                                        </p>
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => setActiveTab("courses")}
                                        className="text-sm font-bold text-teal-700 hover:text-teal-900"
                                    >
                                        All {myLevelCourses.length} →
                                    </button>
                                </div>

                                <div className="flex gap-3 overflow-x-auto pb-1 snap-x snap-mandatory">
                                    {myLevelCourses.slice(0, 6).map((course) => (
                                        <Link
                                            key={course.id}
                                            to={`/quizzes/${course.id}`}
                                            className="snap-start shrink-0 w-64 rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-emerald-50/50 hover:border-teal-300 p-4 transition-colors flex flex-col justify-between gap-3"
                                        >
                                            <div>
                                                <div className="flex items-center justify-between gap-2">
                                                    <span className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-xs font-bold text-teal-800">
                                                        {course.code}
                                                    </span>
                                                    <span className="text-xs text-slate-500">
                                                        {course.semester_display}
                                                    </span>
                                                </div>
                                                <p className="mt-2 text-base font-bold text-slate-900 line-clamp-2">
                                                    {course.title}
                                                </p>
                                            </div>
                                            <div className="flex items-center justify-between text-sm">
                                                <span className="text-slate-600 tabular-nums">
                                                    {course.question_count} Qs
                                                </span>
                                                <span className="font-bold text-teal-700">
                                                    Practice →
                                                </span>
                                            </div>
                                        </Link>
                                    ))}
                                </div>
                            </section>
                        )}

                        {/* Recent Scores */}
                        {history && history.length > 0 && (
                            <section className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
                                <div className="px-4 sm:px-5 py-3 border-b border-slate-100 flex items-center justify-between">
                                    <h2 className="text-base font-extrabold text-slate-900">
                                        Recent Scores
                                    </h2>
                                    <Link
                                        to="/courses"
                                        className="text-sm font-bold text-teal-700 hover:underline"
                                    >
                                        View all
                                    </Link>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {history.slice(0, 2).map((attempt) => {
                                        const passed = parseFloat(attempt.score_percentage) >= 50
                                        return (
                                            <Link
                                                key={attempt.id}
                                                to={`/quizzes/results/${attempt.id}`}
                                                className="px-4 sm:px-5 py-3.5 flex items-center justify-between gap-3 hover:bg-slate-50 transition-colors"
                                            >
                                                <div className="min-w-0">
                                                    <p className="text-base font-bold text-slate-900 truncate">
                                                        {attempt.course_title}
                                                    </p>
                                                    <p className="text-sm text-slate-500 mt-0.5">
                                                        {attempt.course_code} •{" "}
                                                        {new Date(attempt.started_at).toLocaleDateString("en-GB", {
                                                            day: "numeric",
                                                            month: "short",
                                                        })}
                                                    </p>
                                                </div>
                                                <span
                                                    className={`shrink-0 rounded-lg px-2.5 py-1 text-sm font-extrabold tabular-nums ${
                                                        passed
                                                            ? "bg-emerald-50 text-emerald-700"
                                                            : "bg-red-50 text-red-600"
                                                    }`}
                                                >
                                                    {attempt.score_percentage}%
                                                </span>
                                            </Link>
                                        )
                                    })}
                                </div>
                            </section>
                        )}

                        {/* Student Referral Banner */}
                        {!user.is_ambassador && !hideAmbassadorBanner && (
                            <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 px-4 py-3.5 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <img
                                        src="/images/features/ambassador.svg"
                                        alt="Ambassador"
                                        className="h-8 w-8 shrink-0 rounded-lg"
                                    />
                                    <p className="text-sm font-semibold text-slate-800">
                                        Earn <span className="font-extrabold text-amber-800">GHS 5.00</span> per referred classmate
                                    </p>
                                </div>
                                <div className="flex items-center gap-2 shrink-0">
                                    <Link
                                        to="/ambassador"
                                        className="rounded-lg bg-slate-900 px-3 py-1.5 text-xs font-bold text-white"
                                    >
                                        Invite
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
                                        className="text-slate-400 hover:text-slate-600 text-sm px-1"
                                    >
                                        ✕
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Ambassador Missing MoMo Details Reminder Banner */}
                        {user.is_ambassador && (!user.momo_number?.trim() || !user.momo_name?.trim()) && (
                            <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-3.5 flex items-center justify-between gap-3">
                                <div className="flex items-center gap-2.5 min-w-0">
                                    <img
                                        src="/images/features/ambassador.svg"
                                        alt="Ambassador MoMo Setup"
                                        className="h-8 w-8 shrink-0 rounded-lg"
                                    />
                                    <div className="min-w-0">
                                        <p className="text-xs sm:text-sm font-bold text-amber-950">
                                            Action Needed: Add your MoMo number &amp; registered account name
                                        </p>
                                        <p className="text-[11px] sm:text-xs text-amber-900/90 truncate">
                                            Required so admin can send your referral commissions directly to your wallet.
                                        </p>
                                    </div>
                                </div>
                                <Link
                                    to="/ambassador"
                                    className="shrink-0 rounded-lg bg-emerald-800 hover:bg-emerald-900 px-3 py-1.5 text-xs font-bold text-white"
                                >
                                    Set MoMo
                                </Link>
                            </div>
                        )}

                        <div
                            onClick={() => navigate("/vibe-hub")}
                            role="button"
                            tabIndex={0}
                            onKeyDown={(e) => {
                                if (e.key === "Enter" || e.key === " ") navigate("/vibe-hub")
                            }}
                            className="group cursor-pointer overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 text-white shadow-sm hover:border-teal-400/60 transition-all grid grid-cols-1 sm:grid-cols-12"
                        >
                            <div className="sm:col-span-5 relative h-36 sm:h-full min-h-[132px] overflow-hidden bg-slate-900">
                                <img
                                    src={isAlliedHealth ? "/images/features/allied-vibe-banner.jpg" : "/images/features/vibe-hub-fun.jpg"}
                                    onError={(e) => {
                                        const img = e.currentTarget
                                        if (!img.dataset.fallback) {
                                            img.dataset.fallback = "1"
                                            img.src = "/images/features/vibe-hub-fun.jpg"
                                        } else if (img.dataset.fallback === "1") {
                                            img.dataset.fallback = "2"
                                            img.src = "/images/features/vibe-hub-students.svg"
                                            img.className = "h-full w-full object-cover"
                                        }
                                    }}
                                    alt="Students celebrating together in Nursify Vibe Hub"
                                    className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300"
                                />
                                <span className="absolute top-2.5 left-2.5 rounded-full bg-slate-950/80 backdrop-blur-xs border border-teal-400/40 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-teal-300">
                                    Campus Lounge
                                </span>
                            </div>
                            <div className="sm:col-span-7 p-4 flex flex-col justify-between gap-3">
                                <div className="space-y-1">
                                    <div className="text-base sm:text-lg font-black tracking-tight text-white">
                                        Nursify Vibe Hub
                                    </div>
                                    <p className="text-xs text-slate-300 leading-relaxed">
                                        Friday N&amp;MC Blitz, 2–4P Duels, Inter-School Wars, Tertiary Games, Campus Wall, Daily Spin &amp; Allowance Tracker.
                                    </p>
                                </div>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-bold text-teal-300">
                                        All Programs &amp; Levels
                                    </span>
                                    <span className="rounded-xl bg-teal-400 group-hover:bg-teal-300 text-slate-950 font-black text-xs px-3.5 py-2 transition-colors">
                                        Enter Vibe Hub →
                                    </span>
                                </div>
                            </div>
                        </div>
                        {/* 3-Friend Squad Referral & Bless-a-Friend Pass Card */}
                        {subStatus?.squad_referral && (
                            <div className="rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-950 via-slate-900 to-teal-950 p-4 sm:p-5 text-white shadow-sm space-y-3.5">
                                <div className="flex flex-wrap items-start justify-between gap-3">
                                    <div>
                                        <span className="inline-flex items-center rounded-full bg-indigo-400/20 border border-indigo-300/35 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-indigo-200">
                                            Study Squad Pass • Invite 3 Classmates = 7 Days Free Pro
                                        </span>
                                        <h3 className="mt-1.5 text-base sm:text-lg font-black text-white">
                                            Invite 3 Friends, Unlock 7 Days Free Pro
                                        </h3>
                                        <p className="text-xs text-slate-300 mt-0.5">
                                            Share code <span className="font-mono font-extrabold text-amber-300">{subStatus.squad_referral.code}</span>. When 3 classmates sign up &amp; finish 1 practice drill, you get 7 days Pro automatically!
                                        </p>
                                    </div>
                                    <span className="rounded-xl bg-white/10 border border-white/15 px-3 py-1.5 text-xs font-extrabold text-emerald-300 tabular-nums">
                                        {subStatus.squad_referral.slots_filled}/3 Friends
                                    </span>
                                </div>

                                {/* 3 Visual Slots */}
                                <div className="grid grid-cols-3 gap-2">
                                    {[0, 1, 2].map((slotIdx) => {
                                        const filled = slotIdx < subStatus.squad_referral.slots_filled
                                        return (
                                            <div
                                                key={slotIdx}
                                                className={`rounded-xl border px-3 py-2 text-center text-xs font-extrabold ${
                                                    filled
                                                        ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                                                        : "border-white/15 bg-white/5 text-slate-400"
                                                }`}
                                            >
                                                {filled ? `✓ Friend ${slotIdx + 1}` : `Slot ${slotIdx + 1}`}
                                            </div>
                                        )
                                    })}
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <a
                                        href={`https://wa.me/?text=${encodeURIComponent(
                                            `Join me on NursifyGH to revise ${isAlliedHealth ? `${getRegulatoryCouncilCode(user.program)} & course past questions` : "19,700+ N&MC past questions"} and generate formatted assignments! Register with my squad code ${subStatus.squad_referral.code} at ${window.location.origin}/register`
                                        )}`}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-extrabold text-xs px-4 py-2 transition-colors"
                                    >
                                        Share on WhatsApp →
                                    </a>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            navigator.clipboard?.writeText(
                                                `${window.location.origin}/register?ref=${subStatus.squad_referral.code}`
                                            )
                                        }}
                                        className="rounded-xl border border-white/20 bg-white/10 hover:bg-white/15 text-white font-bold text-xs px-3.5 py-2 transition-colors cursor-pointer"
                                    >
                                        Copy Invite Link
                                    </button>
                                </div>

                                {subStatus.gift_codes && subStatus.gift_codes.length > 0 && (
                                    <div className="rounded-xl border border-amber-300/40 bg-amber-400/15 p-3 flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-200">
                                                Your Bless-a-Friend 7-Day Gift Pass
                                            </p>
                                            <p className="text-xs text-amber-100">
                                                Gift code: <span className="font-mono font-black text-white">{subStatus.gift_codes[0].code}</span> — share with any classmate!
                                            </p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() =>
                                                navigator.clipboard?.writeText(subStatus.gift_codes[0].code)
                                            }
                                            className="rounded-lg bg-amber-400 hover:bg-amber-300 px-3 py-1.5 text-xs font-black text-slate-950 cursor-pointer"
                                        >
                                            Copy Gift Code
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}

                        <WhatsAppCommunityBanner compact showWelcomeModal />

                    </div>
                )}

                {/* =========================================================
                    TAB 2: LEVEL COURSES
                ========================================================= */}
                {activeTab === "courses" && (
                    <section className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
                        <div className="px-4 sm:px-5 py-4 border-b border-slate-100 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-base sm:text-lg font-extrabold text-slate-900">
                                    {user.level_display} Curriculum ({filteredMyCourses.length})
                                </h2>
                                <p className="text-sm text-slate-500">
                                    {formatProgram(user.program)}
                                </p>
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
                                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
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
                            {filteredMyCourses.map((course) => (
                                <Link
                                    key={course.id}
                                    to={`/quizzes/${course.id}`}
                                    className="flex items-center justify-between gap-3 px-4 sm:px-5 py-3.5 hover:bg-slate-50 transition-colors"
                                >
                                    <div className="min-w-0">
                                        <div className="flex items-center gap-2">
                                            <span className="rounded bg-teal-50 px-2 py-0.5 text-xs font-bold text-teal-800">
                                                {course.code}
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                {course.semester_display}
                                            </span>
                                        </div>
                                        <p className="text-base font-bold text-slate-900 truncate mt-1">
                                            {course.title}
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-2 shrink-0">
                                        <span className="text-sm font-medium text-slate-500 tabular-nums">
                                            {course.question_count} Qs
                                        </span>
                                        <span className="text-sm font-bold text-teal-700">→</span>
                                    </div>
                                </Link>
                            ))}
                        </div>
                    </section>
                )}

                {/* =========================================================
                    TAB 3: ACTIVE RECALL & FLASHCARDS
                ========================================================= */}
                {activeTab === "recall" && (
                    <div className="space-y-4">
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <span className="rounded-full bg-amber-50 border border-amber-200 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                                    Active Recall Queue
                                </span>
                                <h2 className="mt-2 text-base sm:text-lg font-extrabold text-slate-900">
                                    {dueCount > 0
                                        ? `${missedCount} missed Qs • ${dueCardsCount} due flashcards`
                                        : "All caught up on missed questions!"}
                                </h2>
                                <p className="text-sm text-slate-500 mt-0.5">
                                    Missed questions stay queued until you answer them right.
                                </p>
                            </div>

                            <div className="flex items-center gap-2 shrink-0">
                                {topCourseId ? (
                                    <Link
                                        to={`/quizzes/${topCourseId}?mode=review&limit=5`}
                                        className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2.5 text-sm font-bold text-white transition-colors"
                                    >
                                        Drill Weakest (5 Qs) →
                                    </Link>
                                ) : (
                                    <Link
                                        to="/courses"
                                        className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2.5 text-sm font-bold text-white transition-colors"
                                    >
                                        Start 5-Q Warmup →
                                    </Link>
                                )}
                            </div>
                        </div>

                        <SmartFlashcardDeck />
                    </div>
                )}

                {/* =========================================================
                    TAB 4: STUDENT STUDIO (Ward Audio, Campus Pulse & Exam Target)
                ========================================================= */}
                {activeTab === "studio" && (
                    <div className="space-y-4">
                        <div className="grid grid-cols-2 gap-1.5 rounded-xl border border-slate-200 bg-slate-100 p-1">
                            {[
                                { id: "audio", label: isAlliedHealth ? "Study Audio" : "Ward Audio" },
                                { id: "exam", label: "Exam Target" },
                            ].map((sub) => (
                                <button
                                    key={sub.id}
                                    type="button"
                                    onClick={() =>
                                        setStudioSubTab(sub.id as "audio" | "exam")
                                    }
                                    className={`rounded-lg py-2 px-2 text-xs sm:text-sm font-bold transition-all ${
                                        studioSubTab === sub.id
                                            ? "bg-white text-teal-900 shadow-2xs"
                                            : "text-slate-600 hover:text-slate-900"
                                    }`}
                                >
                                    {sub.label}
                                </button>
                            ))}
                        </div>

                        {studioSubTab === "audio" && !isAlliedHealth && <WardWalkAudioPlayer />}
                        {studioSubTab === "audio" && isAlliedHealth && (
                            <div className="rounded-2xl border border-teal-200 bg-white p-4 sm:p-5 shadow-2xs space-y-3">
                                <div className="space-y-1">
                                    <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[11px] font-extrabold text-teal-800">
                                        {getRegulatoryCouncilCode(user.program)} • {getProgramShortCode(user.program)} Study Kit
                                    </span>
                                    <h3 className="text-base font-extrabold text-slate-900">
                                        Allied Health Revision &amp; Offline Tools
                                    </h3>
                                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                        Audio walk sessions focus on clinical ward rounds, while your {getProgramShortCode(user.program)} calculators, reference atlas, study audio, and practicum logbook are ready right below.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-2">
                                    <Link
                                        to="/allied-lab"
                                        className="rounded-xl bg-teal-700 hover:bg-teal-800 text-white text-xs font-extrabold px-3.5 py-2 transition-colors"
                                    >
                                        Open Practical & OSCE Lab →
                                    </Link>
                                    <Link
                                        to="/reference-atlas"
                                        className="rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-900 text-xs font-bold px-3.5 py-2 transition-colors"
                                    >
                                        Reference Atlas
                                    </Link>
                                    <Link
                                        to="/clinicals"
                                        className="rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 text-slate-900 text-xs font-bold px-3.5 py-2 transition-colors"
                                    >
                                        Practicum Logbook
                                    </Link>
                                </div>
                            </div>
                        )}
                        {studioSubTab === "exam" && <ExamCountdown />}
                    </div>
                )}

                {/* =========================================================
                    TAB 5: CAMPUS VIBE HUB (Moods, Spin, Status Card & Gist Wall)
                ========================================================= */}
                
            </div>

            <GhanaQuickRefDrawer open={quickRefOpen} onClose={() => setQuickRefOpen(false)} />
            {assignmentSoonOpen && (
                <div
                    className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
                    onClick={() => setAssignmentSoonOpen(false)}
                >
                    <div
                        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl space-y-3.5"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-black text-amber-900">
                                Launching Soon • All Courses
                            </span>
                            <button
                                type="button"
                                onClick={() => setAssignmentSoonOpen(false)}
                                className="rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700"
                            >
                                Close
                            </button>
                        </div>
                        <h3 className="text-lg font-black text-slate-900">
                            Assignment &amp; Academic Studio
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                            {isAlliedHealth ? <>This module is currently undergoing final preparation prior to release. Upon launch, it will support <strong>all tertiary courses and structured academic assignment formats</strong>.</> : <>This module is currently undergoing final preparation prior to release. Upon launch, it will support <strong>all tertiary courses and all academic assignment formats—not limited to care plans</strong>.</>}
                        </p>
                        <div className="rounded-xl bg-teal-50 border border-teal-200 p-3 text-xs text-teal-950 space-y-1">
                            <p className="font-extrabold">What you will be able to generate:</p>
                            <p>• Academic essays, term papers, seminar reports, and presentations across all courses</p>
                            <p>{isAlliedHealth ? "• Comprehensive coursework assignments, case analyses, and structured reports across disciplines" : "• Comprehensive coursework assignments, case analyses, and care plans across disciplines"}</p>
                            <p>• Print-ready formatting with your school&apos;s exact cover page</p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setAssignmentSoonOpen(false)}
                            className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm py-2.5 transition-colors"
                        >
                            Acknowledge
                        </button>
                    </div>
                </div>
            )}
        </AppShell>
    )
}
