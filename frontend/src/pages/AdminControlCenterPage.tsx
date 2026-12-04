import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import AppShell from "../components/shell/AppShell"
import api from "../api/client"
import { getAdminFeedback } from "../api/admin"
import { loadQuestionFlags, updateQuestionFlagStatus, type QuestionFlagItem } from "../utils/questionFlags"

interface ControlConfig {
    simulator_enabled: boolean
    ai_examiner_enabled: boolean
    theory_mode_enabled: boolean
    practical_mode_enabled: boolean
    sequence_drill_enabled: boolean
    smart_flashcards_enabled: boolean
    ward_audio_enabled: boolean
    campus_pulse_enabled: boolean
    friday_blitz_enabled: boolean
    care_plan_builder_enabled: boolean
    partograph_lab_enabled: boolean
    osce_timer_enabled: boolean
    enabled_programs: string[]
    enabled_programs_csv: string
    default_theory_minutes: number
    default_practical_minutes: number
    pass_mark_percent: number
    announcement_banner: string
}

interface SummaryMetrics {
    total_users: number
    staff_users: number
    total_courses: number
    total_questions: number
    total_quiz_attempts: number
    total_tp_attempts: number
    open_flags: number
    total_flags: number
    blitz_attempts: number
    toolkit_activities: number
    db_flashcards: number
    active_audio_pearls: number
}

interface DbFlagRow {
    id: number
    question_id: string
    course_code: string
    question_preview: string
    reason: string
    note: string
    status: "OPEN" | "RESOLVED" | "DISMISSED"
    student_email: string
    created_at: string
}

interface BlitzRow {
    id: number
    student_name: string
    student_email: string
    college_name: string
    region: string
    score: number
    total_questions: number
    percentage: number
    seconds_taken: number
    created_at: string
}

interface CollegeBoardRow {
    college_name: string
    region: string
    attempts: number
    total_points: number
    avg_pct: number
}

interface AudioPearlRow {
    id: number
    category: string
    title: string
    script: string
    program: string
    sort_order: number
    is_active: boolean
}

interface ToolkitLogRow {
    id: number
    student_name: string
    student_email: string
    tool_type: string
    summary: string
    score_value: number
    max_value: number
    created_at: string
}

interface StudentRow {
    id: string
    full_name: string
    email: string
    program: string
    is_staff: boolean
    has_active_subscription: boolean
    date_joined: string
}

type AdminTab = "switches" | "flags" | "blitz" | "audio" | "students"

const ALL_PROGS = ["RGN", "RM", "RPN", "CHN", "NAC", "NAP"]

const DEFAULT_CFG: ControlConfig = {
    simulator_enabled: true,
    ai_examiner_enabled: true,
    theory_mode_enabled: true,
    practical_mode_enabled: true,
    sequence_drill_enabled: true,
    smart_flashcards_enabled: true,
    ward_audio_enabled: true,
    campus_pulse_enabled: true,
    friday_blitz_enabled: true,
    care_plan_builder_enabled: true,
    partograph_lab_enabled: true,
    osce_timer_enabled: true,
    enabled_programs: [...ALL_PROGS],
    enabled_programs_csv: ALL_PROGS.join(","),
    default_theory_minutes: 25,
    default_practical_minutes: 10,
    pass_mark_percent: 50,
    announcement_banner: "",
}

const DEFAULT_SUMMARY: SummaryMetrics = {
    total_users: 0,
    staff_users: 0,
    total_courses: 0,
    total_questions: 0,
    total_quiz_attempts: 0,
    total_tp_attempts: 0,
    open_flags: 0,
    total_flags: 0,
    blitz_attempts: 0,
    toolkit_activities: 0,
    db_flashcards: 0,
    active_audio_pearls: 0,
}

export default function AdminControlCenterPage() {
    const [launchpadAutoRefresh, setLaunchpadAutoRefresh] = useState(true)
    const [copiedAdminLink, setCopiedAdminLink] = useState(false)
    const [deferredInstallPrompt, setDeferredInstallPrompt] = useState<any>(null)
    const [sessionPwaMode, setSessionPwaMode] = useState<{
        isStandalone: boolean
        platform: string
    }>(() => {
        if (typeof window === "undefined") return { isStandalone: false, platform: "Web" }
        const ua = navigator.userAgent || ""
        const platform = /android/i.test(ua)
            ? "Android"
            : /iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
              ? "iPhone / iPad"
              : /Windows/i.test(ua)
                ? "Windows"
                : /Macintosh|Mac OS X/i.test(ua)
                  ? "Mac"
                  : /Linux/i.test(ua)
                    ? "Linux"
                    : "Web"
        const mqStandalone =
            window.matchMedia &&
            (window.matchMedia("(display-mode: standalone)").matches ||
                window.matchMedia("(display-mode: minimal-ui)").matches ||
                window.matchMedia("(display-mode: window-controls-overlay)").matches)
        const iosStandalone = Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
        return { isStandalone: Boolean(mqStandalone || iosStandalone), platform }
    })

    useEffect(() => {
        if (typeof window === "undefined") return
        const syncMode = () => {
            const mqStandalone =
                window.matchMedia &&
                (window.matchMedia("(display-mode: standalone)").matches ||
                    window.matchMedia("(display-mode: minimal-ui)").matches ||
                    window.matchMedia("(display-mode: window-controls-overlay)").matches)
            const iosStandalone = Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
            setSessionPwaMode((prev) => ({
                ...prev,
                isStandalone: Boolean(mqStandalone || iosStandalone),
            }))
        }
        const onInstalled = () => {
            setDeferredInstallPrompt(null)
            setSessionPwaMode((prev) => ({ ...prev, isStandalone: true }))
        }
        const onBeforeInstall = (e: Event) => {
            e.preventDefault()
            setDeferredInstallPrompt(e)
        }
        const mq = window.matchMedia ? window.matchMedia("(display-mode: standalone)") : null
        mq?.addEventListener?.("change", syncMode)
        window.addEventListener("appinstalled", onInstalled)
        window.addEventListener("beforeinstallprompt", onBeforeInstall)
        return () => {
            mq?.removeEventListener?.("change", syncMode)
            window.removeEventListener("appinstalled", onInstalled)
            window.removeEventListener("beforeinstallprompt", onBeforeInstall)
        }
    }, [])
    interface PendingPaymentPreview {
        id: string | number
        student_name?: string
        student_email?: string
        student_phone?: string
        amount_ghs?: string | number
        reference?: string
        manual_reference?: string
        provider?: string
        status?: string
        initiated_at?: string | null
    }

    interface UnansweredFeedbackPreview {
        id: string | number
        feedback_type?: string
        subject?: string
        message?: string
        user_name?: string
        user_email?: string
        status?: string
        admin_response?: string
        age?: string
        created_at?: string
    }

    interface NewestUninstalledPreview {
        id: number
        full_name?: string
        email: string
        phone_number?: string
        program?: string
        level?: string | number
        institution?: string
        date_joined?: string | null
    }

    const [launchpadStats, setLaunchpadStats] = useState<{
        totalStudents: number
        installedCount: number
        notInstalledCount: number
        installRate: number
        paidCount: number
        expiredCount: number
        openFeedback: number
        pendingPayments: number
        pendingPaymentsList: PendingPaymentPreview[]
        unansweredFeedbackList: UnansweredFeedbackPreview[]
        newestUninstalledList: NewestUninstalledPreview[]
        updatedAt: string
    } | null>(null)

    async function refreshLaunchpadStats(alsoReloadHub = false) {
        try {
            const [actRes, fbRes, commRes] = await Promise.all([
                api.get("/accounts/admin/student-activity/").catch(() => null),
                getAdminFeedback().catch(() => null),
                api.get("/accounts/admin/commissions-overview/").catch(() => null),
            ])
            const totalStudents = Number(actRes?.data?.total_students ?? 0)
            const installedCount = Number(actRes?.data?.installed_count ?? 0)
            const notInstalledCount = Number(
                actRes?.data?.not_installed_count ?? Math.max(totalStudents - installedCount, 0)
            )
            const installRate = totalStudents > 0 ? Math.round((installedCount / totalStudents) * 100) : 0
            const allStudentsList = Array.isArray(actRes?.data?.students) ? actRes.data.students : []
            const paidCount = allStudentsList.filter((s: any) => Boolean(s.has_paid)).length
            const expiredCount = allStudentsList.filter((s: any) => s.has_active_subscription === false).length
            const newestUninstalledList: NewestUninstalledPreview[] = Array.isArray(actRes?.data?.newest_uninstalled)
                ? actRes.data.newest_uninstalled.slice(0, 3)
                : []

            const fbItems: UnansweredFeedbackPreview[] = fbRes?.feedback || fbRes?.results || []
            const unansweredList = fbItems.filter(
                (f) => String(f.status || "").toUpperCase() !== "RESOLVED" && !String(f.admin_response || "").trim()
            )
            const openFeedback = unansweredList.length

            const payments: PendingPaymentPreview[] = commRes?.data?.payments || []
            const pendingList = payments.filter(
                (p) => p.status !== "SUCCESS" && p.status !== "FAILED"
            )
            const pendingPayments = pendingList.length

            setLaunchpadStats({
                totalStudents,
                installedCount,
                notInstalledCount,
                installRate,
                paidCount,
                expiredCount,
                openFeedback,
                pendingPayments,
                pendingPaymentsList: pendingList.slice(0, 3),
                unansweredFeedbackList: unansweredList.slice(0, 3),
                newestUninstalledList,
                updatedAt: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
            })
            if (alsoReloadHub) { await loadCommandCenter() }
        } catch {
            // keep existing stats on transient network error
        }
    }

    useEffect(() => {
        refreshLaunchpadStats(false)
        if (!launchpadAutoRefresh) return
        const timer = window.setInterval(() => {
            refreshLaunchpadStats(true)
        }, 60_000)
        return () => window.clearInterval(timer)
    }, [launchpadAutoRefresh])

    async function handleCopyAdminLink() {
        const adminUrl = `${window.location.origin}/login`
        try {
            await navigator.clipboard.writeText(adminUrl)
            setCopiedAdminLink(true)
            window.setTimeout(() => setCopiedAdminLink(false), 2500)
        } catch {
            window.prompt("Copy your Admin Login URL:", adminUrl)
        }
    }

    const [activeTab, setActiveTab] = useState<AdminTab>("switches")
    const [cfg, setCfg] = useState<ControlConfig>(DEFAULT_CFG)
    const [summary, setSummary] = useState<SummaryMetrics>(DEFAULT_SUMMARY)
    const [dbFlags, setDbFlags] = useState<DbFlagRow[]>([])
    const [localFlags, setLocalFlags] = useState<QuestionFlagItem[]>(() => loadQuestionFlags())
    const [blitzAttempts, setBlitzAttempts] = useState<BlitzRow[]>([])
    const [collegeBoard, setCollegeBoard] = useState<CollegeBoardRow[]>([])
    const [audioPearls, setAudioPearls] = useState<AudioPearlRow[]>([])
    const [toolkitLogs, setToolkitLogs] = useState<ToolkitLogRow[]>([])
    const [students, setStudents] = useState<StudentRow[]>([])

    const [pearlTitle, setPearlTitle] = useState("")
    const [pearlCategory, setPearlCategory] = useState("Midwifery & Emergency")
    const [pearlProgram, setPearlProgram] = useState("ALL")
    const [pearlScript, setPearlScript] = useState("")

    const [loading, setLoading] = useState(true)
    const [saving, setSaving] = useState(false)
    const [statusMsg, setStatusMsg] = useState<string | null>(null)
    const [errorMsg, setErrorMsg] = useState<string | null>(null)
    const [controlSearch, setControlSearch] = useState("")
    const [flagStatusFilter, setFlagStatusFilter] = useState<"all" | "OPEN" | "RESOLVED" | "DISMISSED">("all")
    const [studentTierFilter, setStudentTierFilter] = useState<"all" | "students" | "staff" | "pro" | "free">("all")

    const qControl = controlSearch.trim().toLowerCase()
    const hasControlFilters = Boolean(qControl || flagStatusFilter !== "all" || studentTierFilter !== "all")

    function resetControlFilters() {
        setControlSearch("")
        setFlagStatusFilter("all")
        setStudentTierFilter("all")
    }

    const filteredDbFlags = dbFlags.filter((f) => {
        if (flagStatusFilter !== "all" && f.status !== flagStatusFilter) return false
        if (!qControl) return true
        return (
            (f.question_preview || "").toLowerCase().includes(qControl) ||
            (f.course_code || "").toLowerCase().includes(qControl) ||
            (f.reason || "").toLowerCase().includes(qControl) ||
            (f.note || "").toLowerCase().includes(qControl) ||
            (f.student_email || "").toLowerCase().includes(qControl)
        )
    })

    const filteredLocalFlags = localFlags.filter((lf) => {
        if (flagStatusFilter !== "all" && lf.status !== flagStatusFilter) return false
        if (lf.status !== "OPEN" && flagStatusFilter === "all") return false
        if (!qControl) return true
        return (
            (lf.questionText || "").toLowerCase().includes(qControl) ||
            (lf.reason || "").toLowerCase().includes(qControl)
        )
    })

    const filteredBlitzAttempts = blitzAttempts.filter((b) => {
        if (!qControl) return true
        return (
            (b.student_name || "").toLowerCase().includes(qControl) ||
            (b.student_email || "").toLowerCase().includes(qControl) ||
            (b.college_name || "").toLowerCase().includes(qControl)
        )
    })

    const filteredAudioPearls = audioPearls.filter((p) => {
        if (!qControl) return true
        return (
            (p.title || "").toLowerCase().includes(qControl) ||
            (p.category || "").toLowerCase().includes(qControl) ||
            (p.program || "").toLowerCase().includes(qControl) ||
            (p.script || "").toLowerCase().includes(qControl)
        )
    })

    const filteredControlStudents = students.filter((s) => {
        if (studentTierFilter === "students" && s.is_staff) return false
        if (studentTierFilter === "staff" && !s.is_staff) return false
        if (studentTierFilter === "pro" && !s.has_active_subscription) return false
        if (studentTierFilter === "free" && s.has_active_subscription) return false
        if (!qControl) return true
        return (
            (s.full_name || "").toLowerCase().includes(qControl) ||
            (s.email || "").toLowerCase().includes(qControl)
        )
    })

    const filteredToolkitLogs = toolkitLogs.filter((t) => {
        if (!qControl) return true
        return (
            (t.student_name || "").toLowerCase().includes(qControl) ||
            (t.tool_type || "").toLowerCase().includes(qControl) ||
            (t.summary || "").toLowerCase().includes(qControl)
        )
    })

    const djangoAdminUrl = `${window.location.origin.includes("localhost") || window.location.origin.includes("127.0.0.1") ? "http://127.0.0.1:8000" : "https://nursifygh-api.onrender.com"}/admin/`

    async function loadCommandCenter() {
        setLoading(true)
        setErrorMsg(null)
        try {
            const res = await api.get("/academics/admin-command-center/")
            if (res.data?.config) setCfg({ ...DEFAULT_CFG, ...res.data.config })
            if (res.data?.summary) setSummary({ ...DEFAULT_SUMMARY, ...res.data.summary })
            if (Array.isArray(res.data?.flags)) setDbFlags(res.data.flags)
            if (Array.isArray(res.data?.blitz_attempts)) setBlitzAttempts(res.data.blitz_attempts)
            if (Array.isArray(res.data?.college_board)) setCollegeBoard(res.data.college_board)
            if (Array.isArray(res.data?.audio_pearls)) setAudioPearls(res.data.audio_pearls)
            if (Array.isArray(res.data?.toolkit_logs)) setToolkitLogs(res.data.toolkit_logs)
            if (Array.isArray(res.data?.recent_students)) setStudents(res.data.recent_students)
            setLocalFlags(loadQuestionFlags())
        } catch (err: unknown) {
            const detail =
                (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
                "Unable to load Super-Admin Command Center. Ensure you are logged in with a staff/admin account."
            setErrorMsg(detail)
        } finally {
            setLoading(false)
        }
    }

    useEffect(() => {
        loadCommandCenter()
    }, [])

    function toggleProgram(code: string) {
        setCfg((prev) => {
            const exists = prev.enabled_programs.includes(code)
            const next = exists ? prev.enabled_programs.filter((p) => p !== code) : [...prev.enabled_programs, code]
            const safeList = next.length > 0 ? next : ["RGN"]
            return { ...prev, enabled_programs: safeList, enabled_programs_csv: safeList.join(",") }
        })
    }

    async function handleSaveSettings(e: React.FormEvent) {
        e.preventDefault()
        setSaving(true)
        setStatusMsg(null)
        setErrorMsg(null)
        try {
            const res = await api.post("/academics/tp-control/", {
                ...cfg,
                enabled_programs: cfg.enabled_programs.join(","),
            })
            setCfg({ ...DEFAULT_CFG, ...res.data })
            setStatusMsg("All global platform switches and timers saved & synced with Django Admin.")
        } catch {
            setErrorMsg("Failed to save global settings. Check staff permissions.")
        } finally {
            setSaving(false)
        }
    }

    async function handleResolveDbFlag(flagId: number, status: "RESOLVED" | "DISMISSED") {
        await api.post("/academics/admin-command-center/", { action: "RESOLVE_FLAG", flag_id: flagId, status })
        setStatusMsg(`Flag #${flagId} marked as ${status}.`)
        loadCommandCenter()
    }

    async function handleCreateAudioPearl(e: React.FormEvent) {
        e.preventDefault()
        if (!pearlTitle.trim() || !pearlScript.trim()) return
        await api.post("/academics/admin-command-center/", {
            action: "CREATE_AUDIO_PEARL",
            category: pearlCategory,
            title: pearlTitle,
            program: pearlProgram,
            script: pearlScript,
        })
        setPearlTitle("")
        setPearlScript("")
        setStatusMsg("New Ward-Walk Audio Pearl published live to all students.")
        loadCommandCenter()
    }

    async function handleTogglePearl(pearlId: number) {
        await api.post("/academics/admin-command-center/", { action: "TOGGLE_AUDIO_PEARL", pearl_id: pearlId })
        loadCommandCenter()
    }

    async function handleDeletePearl(pearlId: number) {
        await api.post("/academics/admin-command-center/", { action: "DELETE_AUDIO_PEARL", pearl_id: pearlId })
        loadCommandCenter()
    }

    async function handleDeleteBlitz(blitzId: number) {
        await api.post("/academics/admin-command-center/", { action: "DELETE_BLITZ", blitz_id: blitzId })
        setStatusMsg("Removed Blitz attempt and updated college leaderboard.")
        loadCommandCenter()
    }

    const switchItems: Array<{ key: keyof ControlConfig; label: string; desc: string }> = [
        { key: "simulator_enabled", label: "Theory & Practical Simulator", desc: "Master switch for Theory & Practical OSCE simulator." },
        { key: "ai_examiner_enabled", label: "AI Semantic Examiner", desc: "AI grading & instant marking-scheme feedback." },
        { key: "smart_flashcards_enabled", label: "Spaced-Repetition Smart Flashcards", desc: "5-min hostel flip cards & weak-topic rescue deck." },
        { key: "ward_audio_enabled", label: "Ward-Walk Audio & Offline Packs", desc: "Hands-free clinical audio player & offline hostel packs." },
        { key: "campus_pulse_enabled", label: "Live Campus Pulse & WhatsApp Share", desc: "Live NMTC study ticker & 1-click WhatsApp challenges." },
        { key: "friday_blitz_enabled", label: "Friday Night NMC Blitz & College Table", desc: "3-minute national sprint & Ghanaian NMTC standings." },
        { key: "care_plan_builder_enabled", label: "NANDA-I Care Plan & Ward Logbook", desc: "Interactive NANDA-I/NIC/NOC builder & 12-skill logbook." },
        { key: "partograph_lab_enabled", label: "WHO Partograph & IV Drip Lab", desc: "Alert/Action line plotter & paediatric mg/kg calculator." },
        { key: "osce_timer_enabled", label: "10-Minute OSCE Station Timer", desc: "Timed practical checklist & audio buzzer on Practical page." },
        { key: "theory_mode_enabled", label: "Theory Essay Mode", desc: "Structured 20-mark scenario essay drills." },
        { key: "practical_mode_enabled", label: "Written Practical Mode", desc: "Step-by-step clinical procedure writing." },
        { key: "sequence_drill_enabled", label: "Interactive Step Ordering", desc: "OSCE sequence ordering drills." },
    ]

    return (
        <AppShell>
            <div className="mx-auto max-w-6xl space-y-6 pb-16">
                {/* Admin Quick-Start Launchpad */}
                <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-4 sm:p-5 text-white shadow-sm space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-block rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                                    Admin Quick-Start Launchpad
                                </span>
                                <span
                                    title="Live PWA detection for your current device session"
                                    className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[10px] font-bold ${
                                        sessionPwaMode.isStandalone
                                            ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200"
                                            : "border-amber-400/40 bg-amber-500/15 text-amber-200"
                                    }`}
                                >
                                    <span
                                        className={`h-1.5 w-1.5 rounded-full ${
                                            sessionPwaMode.isStandalone ? "bg-emerald-400" : "bg-amber-300"
                                        }`}
                                    />
                                    {sessionPwaMode.isStandalone
                                        ? `Installed Standalone App · ${sessionPwaMode.platform}`
                                        : `Regular Browser · ${sessionPwaMode.platform}`}
                                </span>
                                {!sessionPwaMode.isStandalone && deferredInstallPrompt && (
                                    <button
                                        type="button"
                                        onClick={async () => {
                                            try {
                                                await deferredInstallPrompt.prompt()
                                                const choice = await deferredInstallPrompt.userChoice
                                                if (choice?.outcome === "accepted") {
                                                    setDeferredInstallPrompt(null)
                                                }
                                            } catch {
                                                // ignore
                                            }
                                        }}
                                        className="rounded-full bg-emerald-400 hover:bg-emerald-300 px-2.5 py-0.5 text-[10px] font-black text-slate-950 shadow-2xs transition-colors"
                                    >
                                        Install App Now ↓
                                    </button>
                                )}
                                {launchpadStats?.updatedAt && (
                                    <span className="text-[11px] text-slate-300">
                                        Synced {launchpadStats.updatedAt}
                                    </span>
                                )}
                                {launchpadStats && launchpadStats.expiredCount > 0 && (
                                    <Link
                                        to="/admin-activity?filter=expired"
                                        className="inline-flex items-center gap-1.5 rounded-full border border-rose-400/50 bg-rose-500/20 hover:bg-rose-500/30 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-200 transition-colors"
                                    >
                                        <span className="h-1.5 w-1.5 rounded-full bg-rose-400 animate-pulse" />
                                        {launchpadStats.expiredCount} Expired {launchpadStats.expiredCount === 1 ? "User" : "Users"} →
                                    </Link>
                                )}
                            </div>
                            <h2 className="mt-1 text-base sm:text-lg font-extrabold text-white">
                                Everything in One Place
                            </h2>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                            <button
                                type="button"
                                onClick={handleCopyAdminLink}
                                className="rounded-xl bg-amber-400 hover:bg-amber-300 px-3 py-1.5 text-xs font-extrabold text-slate-950 shadow-2xs transition-colors"
                            >
                                {copiedAdminLink ? "✓ Copied Admin Link!" : "Copy Admin Link"}
                            </button>
                            <button
                                type="button"
                                onClick={() => setLaunchpadAutoRefresh((prev) => !prev)}
                                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                                    launchpadAutoRefresh
                                        ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-200 hover:bg-emerald-500/30"
                                        : "border-white/20 bg-white/10 text-slate-300 hover:bg-white/20"
                                }`}
                            >
                                {launchpadAutoRefresh ? "Auto-Refresh: ON (60s)" : "Auto-Refresh: OFF"}
                            </button>
                            <button
                                type="button"
                                onClick={() => refreshLaunchpadStats(true)}
                                className="rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-xs font-bold text-white transition-colors"
                                title="Refresh live counts now"
                            >
                                ↻
                            </button>
                            <Link
                                to="/dashboard"
                                className="rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-bold text-white transition-colors"
                            >
                                Student View →
                            </Link>
                        </div>
                    </div>

                    {/* Live Status Summary Strip */}
                    {launchpadStats && (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                            <Link
                                to="/admin-activity"
                                className="rounded-xl border border-white/10 bg-black/25 hover:bg-black/35 px-3 py-2 transition-colors"
                            >
                                <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">
                                    Registered Students
                                </div>
                                <div className="text-base font-extrabold text-white mt-0.5">
                                    {launchpadStats.totalStudents}
                                </div>
                            </Link>
                            <Link
                                to="/admin-activity"
                                className="rounded-xl border border-white/10 bg-black/25 hover:bg-black/35 px-3 py-2 transition-colors"
                            >
                                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                                    Phone App Installed
                                </div>
                                <div className="text-base font-extrabold text-emerald-300 mt-0.5">
                                    {launchpadStats.installedCount}{" "}
                                    <span className="text-xs font-semibold text-slate-300">
                                        ({launchpadStats.installRate}%)
                                    </span>
                                </div>
                            </Link>
                            <Link
                                to="/admin-activity?filter=paid"
                                className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 hover:bg-emerald-500/25 px-3 py-2 transition-colors"
                            >
                                <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">
                                    Paid Subscribers
                                </div>
                                <div className="text-base font-extrabold text-emerald-200 mt-0.5 flex items-center gap-1.5">
                                    <span>{launchpadStats.paidCount}</span>
                                    <span className="text-[10px] font-semibold text-emerald-300/90">
                                        (GHS {launchpadStats.paidCount * 30})
                                    </span>
                                </div>
                            </Link>
                            <Link
                                to="/admin-activity?filter=expired"
                                className="rounded-xl border border-rose-400/30 bg-rose-500/15 hover:bg-rose-500/25 px-3 py-2 transition-colors"
                            >
                                <div className="text-[10px] font-bold uppercase tracking-wider text-rose-200">
                                    Expired Users
                                </div>
                                <div className="text-base font-extrabold text-rose-200 mt-0.5 flex items-center gap-1.5">
                                    <span>{launchpadStats.expiredCount}</span>
                                    <span className="text-[10px] font-bold underline">View →</span>
                                </div>
                            </Link>
                            <Link
                                to="/admin-commissions"
                                className="rounded-xl border border-white/10 bg-black/25 hover:bg-black/35 px-3 py-2 transition-colors"
                            >
                                <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                                    Pending Payments
                                </div>
                                <div className="text-base font-extrabold text-amber-300 mt-0.5">
                                    {launchpadStats.pendingPayments}
                                </div>
                            </Link>
                            <Link
                                to="/admin-notifications"
                                className="rounded-xl border border-white/10 bg-black/25 hover:bg-black/35 px-3 py-2 transition-colors"
                            >
                                <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">
                                    Open Feedback
                                </div>
                                <div className="text-base font-extrabold text-sky-300 mt-0.5">
                                    {launchpadStats.openFeedback}
                                </div>
                            </Link>
                        </div>
                    )}
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                        <Link
                            to="/admin-commissions"
                            className="rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 p-3 transition-colors"
                        >
                            <div className="text-xs font-extrabold text-amber-300">1. Users &amp; Outreach →</div>
                            <div className="mt-1 text-[11px] text-slate-200 leading-snug">
                                Verify MoMo payments, grant +120d passes, pay ambassadors &amp; send WhatsApp/SMS/Email.
                            </div>
                        </Link>
                        <Link
                            to="/admin-activity"
                            className="rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 p-3 transition-colors"
                        >
                            <div className="text-xs font-extrabold text-emerald-300">2. App Installs &amp; Activity →</div>
                            <div className="mt-1 text-[11px] text-slate-200 leading-snug">
                                See phone home-screen installs, filter zero-visit/inactive students &amp; send bulk alerts.
                            </div>
                        </Link>
                        <Link
                            to="/admin-notifications"
                            className="rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 p-3 transition-colors"
                        >
                            <div className="text-xs font-extrabold text-sky-300">3. Broadcasts &amp; Feedback →</div>
                            <div className="mt-1 text-[11px] text-slate-200 leading-snug">
                                Publish 1-click Install App reminders and reply directly to student feedback.
                            </div>
                        </Link>
                        <a
                            href="https://nursifygh-api.onrender.com/admin/"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 p-3 transition-colors"
                        >
                            <div className="text-xs font-extrabold text-rose-300">4. Django Database Admin ↗</div>
                            <div className="mt-1 text-[11px] text-slate-200 leading-snug">
                                Edit courses, past questions, clinical cases, flashcards &amp; raw database records.
                            </div>
                        </a>
                    </div>

                    {/* Live Triage Inbox: Latest 3 Pending Payments, Unanswered Feedback & Uninstalled Signups */}
                    {launchpadStats && (
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3 pt-1">
                            {/* 1. Latest 3 Pending Manual Payments */}
                            <div className="rounded-xl border border-white/15 bg-black/25 p-3 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-extrabold text-amber-300">
                                        Pending Payments ({launchpadStats.pendingPayments})
                                    </span>
                                    <Link
                                        to="/admin-commissions"
                                        className="rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/40 px-2.5 py-1 text-[11px] font-extrabold text-amber-200 transition-colors"
                                    >
                                        Verify All →
                                    </Link>
                                </div>
                                {launchpadStats.pendingPaymentsList.length === 0 ? (
                                    <p className="text-[11px] text-emerald-300/90 py-1">
                                        ✓ All manual MoMo payments are verified.
                                    </p>
                                ) : (
                                    <div className="divide-y divide-white/10">
                                        {launchpadStats.pendingPaymentsList.map((p) => {
                                            const who = p.student_name || p.student_email || "Student"
                                            const ref = p.manual_reference || p.reference || p.student_phone || ""
                                            return (
                                                <div
                                                    key={String(p.id)}
                                                    className="py-2 first:pt-1 last:pb-0 flex items-center justify-between gap-2"
                                                >
                                                    <div className="min-w-0">
                                                        <div className="text-xs font-bold text-white truncate">
                                                            {who}
                                                            {p.amount_ghs && (
                                                                <span className="ml-1.5 text-amber-300 font-extrabold">
                                                                    · GHS {p.amount_ghs}
                                                                </span>
                                                            )}
                                                        </div>
                                                        <div className="text-[11px] text-slate-300 truncate">
                                                            {ref ? `Ref: ${ref}` : p.student_email || "Awaiting verification"}
                                                            {p.provider ? ` · ${p.provider}` : ""}
                                                        </div>
                                                    </div>
                                                    <Link
                                                        to="/admin-commissions"
                                                        className="shrink-0 rounded-lg bg-amber-400 hover:bg-amber-300 px-2.5 py-1 text-[11px] font-black text-slate-950 transition-colors"
                                                    >
                                                        Review →
                                                    </Link>
                                                </div>
                                            )
                                        })}
                                    </div>
                                )}
                            </div>

                            {/* 2. Latest 3 Unanswered Student Feedback */}
                            <div className="rounded-xl border border-white/15 bg-black/25 p-3 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-extrabold text-sky-300">
                                        Open Feedback ({launchpadStats.openFeedback})
                                    </span>
                                    <Link
                                        to="/admin-notifications?tab=feedback"
                                        className="rounded-lg bg-sky-400/20 hover:bg-sky-400/30 border border-sky-300/40 px-2.5 py-1 text-[11px] font-extrabold text-sky-200 transition-colors"
                                    >
                                        Open Inbox →
                                    </Link>
                                </div>
                                {launchpadStats.unansweredFeedbackList.length === 0 ? (
                                    <p className="text-[11px] text-emerald-300/90 py-1">
                                        ✓ No unanswered student feedback right now.
                                    </p>
                                ) : (
                                    <div className="divide-y divide-white/10">
                                        {launchpadStats.unansweredFeedbackList.map((fb) => (
                                            <div
                                                key={String(fb.id)}
                                                className="py-2 first:pt-1 last:pb-0 flex items-center justify-between gap-2"
                                            >
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5 text-xs font-bold text-white truncate">
                                                        {fb.feedback_type && (
                                                            <span className="rounded bg-sky-500/25 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-sky-200 shrink-0">
                                                                {fb.feedback_type}
                                                            </span>
                                                        )}
                                                        <span className="truncate">{fb.subject || "Student Message"}</span>
                                                    </div>
                                                    <div className="text-[11px] text-slate-300 truncate">
                                                        {fb.user_name || fb.user_email || "Student"}
                                                        {fb.age ? ` (${fb.age})` : ""}
                                                        {fb.message ? ` — ${fb.message}` : ""}
                                                    </div>
                                                </div>
                                                <Link
                                                    to="/admin-notifications?tab=feedback"
                                                    className="shrink-0 rounded-lg bg-sky-300 hover:bg-sky-200 px-2.5 py-1 text-[11px] font-black text-slate-950 transition-colors"
                                                >
                                                    Reply →
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>

                            {/* 3. Latest 3 Browser-Only (Not Installed) Signups */}
                            <div className="rounded-xl border border-white/15 bg-black/25 p-3 space-y-2">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-extrabold text-emerald-300">
                                        Not Installed Yet ({launchpadStats.notInstalledCount})
                                    </span>
                                    <Link
                                        to="/admin-commissions?outreach=not_installed"
                                        className="rounded-lg bg-emerald-400/20 hover:bg-emerald-400/30 border border-emerald-300/40 px-2.5 py-1 text-[11px] font-extrabold text-emerald-200 transition-colors"
                                    >
                                        Bulk Outreach →
                                    </Link>
                                </div>
                                {launchpadStats.newestUninstalledList.length === 0 ? (
                                    <p className="text-[11px] text-emerald-300/90 py-1">
                                        ✓ 100% of registered students have installed the app!
                                    </p>
                                ) : (
                                    <div className="divide-y divide-white/10">
                                        {launchpadStats.newestUninstalledList.map((st) => (
                                            <div
                                                key={st.id}
                                                className="py-2 first:pt-1 last:pb-0 flex items-center justify-between gap-2"
                                            >
                                                <div className="min-w-0">
                                                    <div className="flex items-center gap-1.5 text-xs font-bold text-white truncate">
                                                        <span className="truncate">{st.full_name || st.email}</span>
                                                        {(st.program || st.level) && (
                                                            <span className="rounded bg-white/15 px-1.5 py-0.5 text-[9px] font-extrabold text-emerald-200 shrink-0">
                                                                {st.program || ""}{st.level ? ` L${st.level}` : ""}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <div className="text-[11px] text-slate-300 truncate">
                                                        {st.phone_number || st.email}
                                                        {st.date_joined
                                                            ? ` · Joined ${new Date(st.date_joined).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`
                                                            : ""}
                                                    </div>
                                                </div>
                                                <Link
                                                    to={`/admin-activity?student_id=${st.id}`}
                                                    className="shrink-0 rounded-lg bg-emerald-400 hover:bg-emerald-300 px-2.5 py-1 text-[11px] font-black text-slate-950 transition-colors"
                                                >
                                                    Message →
                                                </Link>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}
                </div>
                {/* Super-Admin Header */}
                <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                            <span className="inline-block rounded-full bg-emerald-50 px-3 py-1 text-xs font-bold text-emerald-800">
                                NursifyGH Super-Admin Command Center
                            </span>
                            <h1 className="mt-2 text-xl font-black text-slate-900 sm:text-2xl">
                                Complete Platform &amp; Django Oversight
                            </h1>
                            <p className="mt-1 text-sm text-slate-600">
                                Control every student study suite, moderate question flags, manage Ward Audio pearls, audit college Blitz standings, and jump straight into Django Admin.
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={loadCommandCenter}
                                className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                            >
                                ↻ Refresh Live Data
                            </button>
                            <a
                                href={djangoAdminUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-xl bg-slate-900 px-4 py-2 text-sm font-bold text-white hover:bg-slate-800"
                            >
                                Open Django Admin (/admin) ↗
                            </a>
                        </div>
                    </div>

                    {/* Quick Admin Navigation Strip */}
                    <div className="flex flex-wrap gap-2 pt-2 border-t border-slate-100 text-sm">
                        <Link to="/admin-activity" className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-bold text-slate-800 hover:bg-slate-100">
                            📊 Student Activity &amp; Analytics
                        </Link>
                        <Link to="/admin-notifications" className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-bold text-slate-800 hover:bg-slate-100">
                            🔔 Broadcast Notifications
                        </Link>
                        <Link to="/admin-commissions" className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 font-bold text-slate-800 hover:bg-slate-100">
                            💳 Subscriptions &amp; Commissions
                        </Link>
                        <Link to="/dashboard" className="rounded-xl border border-brand-200 bg-brand-50 px-3.5 py-2 font-bold text-brand-800 hover:bg-brand-100">
                            👁 Preview Student Dashboard
                        </Link>
                    </div>
                </div>

                {statusMsg && (
                    <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-900">
                        ✓ {statusMsg}
                    </div>
                )}
                {errorMsg && (
                    <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-semibold text-rose-900">
                        ⚠ {errorMsg}
                    </div>
                )}

                {/* Executive KPI Grid */}
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <div className="text-xs font-bold uppercase text-slate-500">Students</div>
                        <div className="mt-1 text-2xl font-black text-slate-900">{loading ? "…" : summary.total_users}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <div className="text-xs font-bold uppercase text-slate-500">Question Bank</div>
                        <div className="mt-1 text-2xl font-black text-brand-700">{loading ? "…" : summary.total_questions}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <div className="text-xs font-bold uppercase text-slate-500">Quiz + OSCE Runs</div>
                        <div className="mt-1 text-2xl font-black text-slate-900">
                            {loading ? "…" : summary.total_quiz_attempts + summary.total_tp_attempts}
                        </div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <div className="text-xs font-bold uppercase text-slate-500">Open Flags</div>
                        <div className="mt-1 text-2xl font-black text-amber-600">{loading ? "…" : summary.open_flags}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <div className="text-xs font-bold uppercase text-slate-500">Blitz Sprints</div>
                        <div className="mt-1 text-2xl font-black text-emerald-700">{loading ? "…" : summary.blitz_attempts}</div>
                    </div>
                    <div className="rounded-2xl border border-slate-200 bg-white p-4">
                        <div className="text-xs font-bold uppercase text-slate-500">Toolkit Logs</div>
                        <div className="mt-1 text-2xl font-black text-indigo-700">{loading ? "…" : summary.toolkit_activities}</div>
                    </div>
                </div>

                {/* Clean Tabbed Oversight Navigation */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
                    {[
                        { id: "switches" as AdminTab, label: "🎛️ Feature Switches" },
                        { id: "flags" as AdminTab, label: `🚩 Flags (${summary.open_flags})` },
                        { id: "blitz" as AdminTab, label: `🏆 Blitz (${summary.blitz_attempts})` },
                        { id: "audio" as AdminTab, label: `🎧 Ward Audio (${audioPearls.length})` },
                        { id: "students" as AdminTab, label: `👥 Students (${summary.total_users})` },
                    ].map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setActiveTab(t.id)}
                            className={`rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
                                activeTab === t.id ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* TAB 1: Feature Switches & Timers */}
                {activeTab === "switches" && (
                    <form onSubmit={handleSaveSettings} className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                        <div>
                            <h2 className="text-lg font-black text-slate-900">Global Feature Toggles &amp; Exam Rules</h2>
                            <p className="text-sm text-slate-600">
                                Turn any student study tool on or off across the entire platform. Changes sync directly with Django Admin.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {switchItems.map((item) => (
                                <label
                                    key={item.key}
                                    className="flex items-start justify-between gap-3 rounded-xl border border-slate-200 p-3.5 cursor-pointer hover:bg-slate-50"
                                >
                                    <div>
                                        <div className="text-sm font-bold text-slate-900">{item.label}</div>
                                        <div className="text-xs text-slate-600 mt-0.5">{item.desc}</div>
                                    </div>
                                    <input
                                        type="checkbox"
                                        checked={Boolean(cfg[item.key])}
                                        onChange={(e) => setCfg((prev) => ({ ...prev, [item.key]: e.target.checked }))}
                                        className="mt-1 h-4 w-4 accent-emerald-600"
                                    />
                                </label>
                            ))}
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-800 mb-2">Active NMC Programmes</label>
                            <div className="flex flex-wrap gap-2">
                                {ALL_PROGS.map((code) => {
                                    const active = cfg.enabled_programs.includes(code)
                                    return (
                                        <button
                                            key={code}
                                            type="button"
                                            onClick={() => toggleProgram(code)}
                                            className={`rounded-xl px-4 py-2 text-sm font-bold border transition ${
                                                active
                                                    ? "border-emerald-600 bg-emerald-600 text-white"
                                                    : "border-slate-300 bg-white text-slate-700 hover:bg-slate-50"
                                            }`}
                                        >
                                            {active ? "✓ " : ""}{code}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Theory Timer (mins)</label>
                                <input
                                    type="number"
                                    min={5}
                                    max={180}
                                    value={cfg.default_theory_minutes}
                                    onChange={(e) => setCfg((prev) => ({ ...prev, default_theory_minutes: Number(e.target.value) || 25 }))}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Practical OSCE Timer (mins)</label>
                                <input
                                    type="number"
                                    min={3}
                                    max={120}
                                    value={cfg.default_practical_minutes}
                                    onChange={(e) => setCfg((prev) => ({ ...prev, default_practical_minutes: Number(e.target.value) || 10 }))}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-bold text-slate-700 mb-1">Pass Mark (%)</label>
                                <input
                                    type="number"
                                    min={1}
                                    max={100}
                                    value={cfg.pass_mark_percent}
                                    onChange={(e) => setCfg((prev) => ({ ...prev, pass_mark_percent: Number(e.target.value) || 50 }))}
                                    className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                                />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-bold text-slate-700 mb-1">Live Student Announcement Banner</label>
                            <input
                                type="text"
                                maxLength={240}
                                placeholder="e.g., Friday Night NMC Licensure Blitz starts at 8:00 PM GMT!"
                                value={cfg.announcement_banner}
                                onChange={(e) => setCfg((prev) => ({ ...prev, announcement_banner: e.target.value }))}
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2 text-sm"
                            />
                        </div>

                        <div className="flex justify-end">
                            <button
                                type="submit"
                                disabled={saving}
                                className="rounded-xl bg-emerald-600 px-6 py-2.5 text-sm font-black text-white shadow-xs hover:bg-emerald-700 disabled:opacity-50"
                            >
                                {saving ? "Saving…" : "Save & Apply Platform Controls"}
                            </button>
                        </div>
                    </form>
                )}

                {/* TAB 2: Question Flag Triage */}
                {activeTab === "flags" && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <h2 className="text-lg font-black text-slate-900">Student Question Error Reports</h2>
                                <p className="text-sm text-slate-600">Review flagged MCQs reported by candidates across Ghana and resolve or dismiss them.</p>
                            </div>
                            <a href={`${djangoAdminUrl}academics/studentquestionflag/`} target="_blank" rel="noreferrer" className="text-sm font-bold text-brand-700 hover:underline">
                                View in Django Admin ↗
                            </a>
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                                {(["all", "OPEN", "RESOLVED", "DISMISSED"] as const).map((st) => (
                                    <button
                                        key={st}
                                        type="button"
                                        onClick={() => setFlagStatusFilter(st)}
                                        className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                                            flagStatusFilter === st
                                                ? "bg-slate-900 text-white"
                                                : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                                        }`}
                                    >
                                        {st === "all" ? `All (${dbFlags.length})` : st}
                                    </button>
                                ))}
                            </div>
                            <div className="flex flex-wrap items-center gap-2 flex-1 sm:justify-end">
                                <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                                    <input
                                        type="text"
                                        value={controlSearch}
                                        onChange={(e) => setControlSearch(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Escape") setControlSearch("")
                                        }}
                                        placeholder="Search question, course, reason, email..."
                                        className="h-8 w-full rounded-lg border border-slate-300 bg-white pl-3 pr-7 text-xs"
                                    />
                                    {controlSearch.trim() && (
                                        <button
                                            type="button"
                                            onClick={() => setControlSearch("")}
                                            className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700"
                                            aria-label="Clear search"
                                        >
                                            ✕
                                        </button>
                                    )}
                                </div>
                                {hasControlFilters && (
                                    <button
                                        type="button"
                                        onClick={resetControlFilters}
                                        className="rounded-lg border border-brand-300 bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-900 hover:bg-brand-100"
                                    >
                                        Reset Filters ✕
                                    </button>
                                )}
                            </div>
                        </div>

                        {dbFlags.length === 0 && localFlags.length === 0 ? (
                            <p className="text-sm text-slate-500 py-4">No question flags submitted yet.</p>
                        ) : filteredDbFlags.length === 0 && filteredLocalFlags.length === 0 ? (
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                                <span>No flagged questions match the current filter.</span>
                                <button
                                    type="button"
                                    onClick={resetControlFilters}
                                    className="rounded-lg bg-slate-900 px-3 py-1.5 font-bold text-white hover:bg-slate-800"
                                >
                                    Reset Filters
                                </button>
                            </div>
                        ) : (
                            <div className="space-y-3">
                                {filteredDbFlags.map((f) => (
                                    <div key={f.id} className="rounded-xl border border-slate-200 p-4 flex flex-wrap items-start justify-between gap-3">
                                        <div className="space-y-1 max-w-2xl">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${f.status === "OPEN" ? "bg-amber-100 text-amber-900" : "bg-emerald-100 text-emerald-900"}`}>
                                                    {f.status}
                                                </span>
                                                <span className="text-xs font-bold text-slate-700">{f.reason}</span>
                                                <span className="text-xs text-slate-500">• {f.course_code || f.question_id} • {f.student_email}</span>
                                            </div>
                                            <p className="text-sm font-semibold text-slate-900">{f.question_preview}</p>
                                            {f.note && <p className="text-xs text-slate-600">{f.note}</p>}
                                        </div>
                                        {f.status === "OPEN" && (
                                            <div className="flex gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => handleResolveDbFlag(f.id, "RESOLVED")}
                                                    className="rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-bold text-white hover:bg-emerald-700"
                                                >
                                                    ✓ Resolve
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleResolveDbFlag(f.id, "DISMISSED")}
                                                    className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm font-bold text-slate-700 hover:bg-slate-50"
                                                >
                                                    Dismiss
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {filteredLocalFlags.map((lf) => (
                                    <div key={lf.id} className="rounded-xl border border-amber-200 bg-amber-50/40 p-4 flex flex-wrap items-center justify-between gap-3">
                                        <div>
                                            <span className="text-xs font-bold text-amber-800">Local Queue • {lf.reason}</span>
                                            <p className="text-sm font-semibold text-slate-900">{lf.questionText}</p>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={async () => setLocalFlags(await updateQuestionFlagStatus(lf.id, lf.questionId, "RESOLVED"))}
                                            className="rounded-xl bg-emerald-600 px-3.5 py-2 text-sm font-bold text-white"
                                        >
                                            ✓ Mark Resolved
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 3: Blitz & College Standings */}
                {activeTab === "blitz" && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                        <div className="flex items-center justify-between gap-2">
                            <div>
                                <h2 className="text-lg font-black text-slate-900">Friday Night NMC Blitz &amp; College Standings</h2>
                                <p className="text-sm text-slate-600">Live Ghanaian nursing &amp; midwifery college scores recorded in PostgreSQL.</p>
                            </div>
                            <a href={`${djangoAdminUrl}academics/nmcblitzattempt/`} target="_blank" rel="noreferrer" className="text-sm font-bold text-brand-700 hover:underline">
                                Manage in Django Admin ↗
                            </a>
                        </div>

                        {collegeBoard.length > 0 && (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                {collegeBoard.map((c, idx) => (
                                    <div key={c.college_name} className="rounded-xl border border-slate-200 bg-slate-50 p-3.5">
                                        <div className="text-xs font-bold text-brand-700">#{idx + 1} • {c.region || "Ghana"}</div>
                                        <div className="text-sm font-black text-slate-900 mt-0.5">{c.college_name}</div>
                                        <div className="text-xs text-slate-600 mt-1">{c.total_points} pts • {c.attempts} sprints • {c.avg_pct}% avg</div>
                                    </div>
                                ))}
                            </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
                                <input
                                    type="text"
                                    value={controlSearch}
                                    onChange={(e) => setControlSearch(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Escape") setControlSearch("")
                                    }}
                                    placeholder="Search Blitz candidate or nursing college..."
                                    className="h-8 w-full rounded-lg border border-slate-300 bg-white pl-3 pr-7 text-xs"
                                />
                                {controlSearch.trim() && (
                                    <button
                                        type="button"
                                        onClick={() => setControlSearch("")}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700"
                                        aria-label="Clear search"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                            {controlSearch.trim() && (
                                <button
                                    type="button"
                                    onClick={() => setControlSearch("")}
                                    className="rounded-lg border border-brand-300 bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-900 hover:bg-brand-100"
                                >
                                    Reset Search ✕
                                </button>
                            )}
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200 text-sm">
                                <thead className="bg-slate-50 text-left text-xs font-bold uppercase text-slate-600">
                                    <tr>
                                        <th className="px-3 py-2.5">Candidate</th>
                                        <th className="px-3 py-2.5">College</th>
                                        <th className="px-3 py-2.5">Score</th>
                                        <th className="px-3 py-2.5">Time</th>
                                        <th className="px-3 py-2.5">Action</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {filteredBlitzAttempts.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="px-3 py-5 text-slate-500">
                                                {blitzAttempts.length === 0
                                                    ? "No Blitz sprints submitted yet."
                                                    : "No Blitz sprints match your search."}
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredBlitzAttempts.map((b) => (
                                            <tr key={b.id}>
                                                <td className="px-3 py-2.5 font-semibold text-slate-900">{b.student_name}</td>
                                                <td className="px-3 py-2.5 text-slate-700">{b.college_name}</td>
                                                <td className="px-3 py-2.5 font-bold text-emerald-700">{b.score}/{b.total_questions} ({b.percentage}%)</td>
                                                <td className="px-3 py-2.5 text-slate-600">{b.seconds_taken}s</td>
                                                <td className="px-3 py-2.5">
                                                    <button type="button" onClick={() => handleDeleteBlitz(b.id)} className="text-xs font-bold text-rose-600 hover:underline">
                                                        Delete
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* TAB 4: Ward Audio Manager */}
                {activeTab === "audio" && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-5">
                        <div>
                            <h2 className="text-lg font-black text-slate-900">Ward-Walk Audio Pearl Publisher</h2>
                            <p className="text-sm text-slate-600">Publish new hands-free audio revision scripts directly to every student&apos;s Dashboard audio player.</p>
                        </div>

                        <form onSubmit={handleCreateAudioPearl} className="grid grid-cols-1 sm:grid-cols-3 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4">
                            <input
                                type="text"
                                required
                                placeholder="Track Title (e.g., Eclampsia MgSO4 Protocol)"
                                value={pearlTitle}
                                onChange={(e) => setPearlTitle(e.target.value)}
                                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                            />
                            <input
                                type="text"
                                placeholder="Category (e.g., Midwifery & Emergency)"
                                value={pearlCategory}
                                onChange={(e) => setPearlCategory(e.target.value)}
                                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                            />
                            <select
                                value={pearlProgram}
                                onChange={(e) => setPearlProgram(e.target.value)}
                                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                            >
                                <option value="ALL">All Programmes</option>
                                {ALL_PROGS.map((p) => <option key={p} value={p}>{p}</option>)}
                            </select>
                            <textarea
                                required
                                rows={3}
                                placeholder="Enter the spoken revision script that the browser voice will read aloud to students..."
                                value={pearlScript}
                                onChange={(e) => setPearlScript(e.target.value)}
                                className="sm:col-span-3 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm"
                            />
                            <div className="sm:col-span-3 flex justify-end">
                                <button type="submit" className="rounded-xl bg-brand-700 px-5 py-2 text-sm font-black text-white hover:bg-brand-800">
                                    + Publish Ward Audio Pearl
                                </button>
                            </div>
                        </form>

                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div className="relative min-w-[220px] flex-1 sm:max-w-sm">
                                <input
                                    type="text"
                                    value={controlSearch}
                                    onChange={(e) => setControlSearch(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Escape") setControlSearch("")
                                    }}
                                    placeholder="Search audio pearl title, category, program..."
                                    className="h-8 w-full rounded-lg border border-slate-300 bg-white pl-3 pr-7 text-xs"
                                />
                                {controlSearch.trim() && (
                                    <button
                                        type="button"
                                        onClick={() => setControlSearch("")}
                                        className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700"
                                        aria-label="Clear search"
                                    >
                                        ✕
                                    </button>
                                )}
                            </div>
                            {controlSearch.trim() && (
                                <button
                                    type="button"
                                    onClick={() => setControlSearch("")}
                                    className="rounded-lg border border-brand-300 bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-900 hover:bg-brand-100"
                                >
                                    Reset Search ✕
                                </button>
                            )}
                        </div>

                        <div className="space-y-2.5">
                            {filteredAudioPearls.length === 0 ? (
                                <p className="text-sm text-slate-500">
                                    {audioPearls.length === 0
                                        ? "No custom database audio pearls yet. Built-in defaults are active for students."
                                        : "No audio pearls match your search."}
                                </p>
                            ) : (
                                filteredAudioPearls.map((p) => (
                                    <div key={p.id} className="rounded-xl border border-slate-200 p-4 flex flex-wrap items-start justify-between gap-3">
                                        <div className="space-y-1 max-w-2xl">
                                            <div className="flex items-center gap-2">
                                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${p.is_active ? "bg-emerald-100 text-emerald-900" : "bg-slate-200 text-slate-700"}`}>
                                                    {p.is_active ? "LIVE" : "PAUSED"}
                                                </span>
                                                <span className="text-xs font-bold text-brand-700">{p.category} ({p.program})</span>
                                            </div>
                                            <div className="text-sm font-black text-slate-900">{p.title}</div>
                                            <p className="text-xs text-slate-600">{p.script}</p>
                                        </div>
                                        <div className="flex gap-2">
                                            <button type="button" onClick={() => handleTogglePearl(p.id)} className="rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50">
                                                {p.is_active ? "Pause" : "Activate"}
                                            </button>
                                            <button type="button" onClick={() => handleDeletePearl(p.id)} className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100">
                                                Delete
                                            </button>
                                        </div>
                                    </div>
                                ))
                            )}
                        </div>
                    </div>
                )}

                {/* TAB 5: Students & Toolkit Logs */}
                {activeTab === "students" && (
                    <div className="space-y-5">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <h2 className="text-lg font-black text-slate-900">
                                    Recent Student &amp; Admin Accounts ({filteredControlStudents.length})
                                </h2>
                                <Link
                                    to="/admin-activity"
                                    className="text-xs font-bold text-brand-700 hover:underline"
                                >
                                    Open Full Student Activity &amp; Bulk Messaging →
                                </Link>
                            </div>

                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                                <div className="flex flex-wrap items-center gap-1.5">
                                    {(
                                        [
                                            ["all", "All"],
                                            ["students", "Students"],
                                            ["staff", "Staff"],
                                            ["pro", "Active Pro"],
                                            ["free", "Free Tier"],
                                        ] as const
                                    ).map(([tierKey, tierLabel]) => (
                                        <button
                                            key={tierKey}
                                            type="button"
                                            onClick={() => setStudentTierFilter(tierKey)}
                                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                                                studentTierFilter === tierKey
                                                    ? "bg-slate-900 text-white"
                                                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                                            }`}
                                        >
                                            {tierLabel}
                                        </button>
                                    ))}
                                </div>
                                <div className="flex flex-wrap items-center gap-2 flex-1 sm:justify-end">
                                    <div className="relative min-w-[220px] flex-1 sm:max-w-xs">
                                        <input
                                            type="text"
                                            value={controlSearch}
                                            onChange={(e) => setControlSearch(e.target.value)}
                                            onKeyDown={(e) => {
                                                if (e.key === "Escape") setControlSearch("")
                                            }}
                                            placeholder="Search student name, email, or log..."
                                            className="h-8 w-full rounded-lg border border-slate-300 bg-white pl-3 pr-7 text-xs"
                                        />
                                        {controlSearch.trim() && (
                                            <button
                                                type="button"
                                                onClick={() => setControlSearch("")}
                                                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700"
                                                aria-label="Clear search"
                                            >
                                                ✕
                                            </button>
                                        )}
                                    </div>
                                    {hasControlFilters && (
                                        <button
                                            type="button"
                                            onClick={resetControlFilters}
                                            className="rounded-lg border border-brand-300 bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-900 hover:bg-brand-100"
                                        >
                                            Reset Filters ✕
                                        </button>
                                    )}
                                </div>
                            </div>

                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200 text-sm">
                                    <thead className="bg-slate-50 text-left text-xs font-bold uppercase text-slate-600">
                                        <tr>
                                            <th className="px-3 py-2.5">Name</th>
                                            <th className="px-3 py-2.5">Email</th>
                                            <th className="px-3 py-2.5">Role</th>
                                            <th className="px-3 py-2.5">Subscription</th>
                                            <th className="px-3 py-2.5 text-right">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredControlStudents.length === 0 ? (
                                            <tr>
                                                <td colSpan={5} className="px-3 py-5 text-slate-500">
                                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                                        <span>No student or admin accounts match your filter.</span>
                                                        {hasControlFilters && (
                                                            <button
                                                                type="button"
                                                                onClick={resetControlFilters}
                                                                className="rounded-lg bg-slate-900 px-3 py-1 text-xs font-bold text-white hover:bg-slate-800"
                                                            >
                                                                Reset Filters
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredControlStudents.map((s) => (
                                                <tr key={s.id} className="hover:bg-slate-50/70">
                                                    <td className="px-3 py-2.5 font-semibold text-slate-900">{s.full_name}</td>
                                                    <td className="px-3 py-2.5 text-slate-600">{s.email}</td>
                                                    <td className="px-3 py-2.5">
                                                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${s.is_staff ? "bg-purple-100 text-purple-900" : "bg-slate-100 text-slate-700"}`}>
                                                            {s.is_staff ? "Admin / Staff" : "Student"}
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-2.5">
                                                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${s.has_active_subscription ? "bg-emerald-100 text-emerald-900" : "bg-amber-50 text-amber-800"}`}>
                                                            {s.has_active_subscription ? "Active Pro" : "Free Tier"}
                                                        </span>
                                                    </td>
                                                    <td className="px-3 py-2.5 text-right">
                                                        <Link
                                                            to={`/admin-activity?focus=password&student_id=${s.id}`}
                                                            className="inline-flex items-center rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-900 hover:bg-brand-100"
                                                        >
                                                            Activity / Reset Password →
                                                        </Link>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                            <h2 className="text-lg font-black text-slate-900">
                                Care Plan &amp; Ward Competency Logbook Activity ({filteredToolkitLogs.length})
                            </h2>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200 text-sm">
                                    <thead className="bg-slate-50 text-left text-xs font-bold uppercase text-slate-600">
                                        <tr>
                                            <th className="px-3 py-2.5">Student</th>
                                            <th className="px-3 py-2.5">Tool</th>
                                            <th className="px-3 py-2.5">Summary</th>
                                            <th className="px-3 py-2.5">Progress / Score</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {filteredToolkitLogs.length === 0 ? (
                                            <tr>
                                                <td colSpan={4} className="px-3 py-4 text-slate-500">
                                                    {toolkitLogs.length === 0
                                                        ? "No Care Plan or Logbook submissions yet."
                                                        : "No Care Plan or Logbook submissions match your search."}
                                                </td>
                                            </tr>
                                        ) : (
                                            filteredToolkitLogs.map((t) => (
                                                <tr key={t.id}>
                                                    <td className="px-3 py-2.5 font-semibold text-slate-900">{t.student_name}</td>
                                                    <td className="px-3 py-2.5 text-xs font-bold text-brand-700">{t.tool_type}</td>
                                                    <td className="px-3 py-2.5 text-slate-700">{t.summary}</td>
                                                    <td className="px-3 py-2.5 font-bold text-emerald-700">{t.score_value}/{t.max_value}</td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </AppShell>
    )
}
