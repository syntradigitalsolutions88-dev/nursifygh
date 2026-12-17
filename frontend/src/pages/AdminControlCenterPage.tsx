import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import AppShell from "../components/shell/AppShell"
import api from "../api/client"
import { listCoursePermissionRequests, reviewCoursePermissionRequest, type AdminCoursePermissionRequest } from "../api/admin"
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

interface TrackMetrics {
    courses: number
    questions: number
    users: number
    active_pro: number
    quiz_attempts: number
}

interface ProgramBreakdownRow {
    code: string
    name: string
    track: "NMC" | "ALLIED"
    council: string
    courses: number
    questions: number
    users: number
    active_pro: number
    quiz_attempts: number
}

interface StudentRow {
    id: string
    full_name: string
    email: string
    program: string
    track?: "NMC" | "ALLIED"
    is_staff: boolean
    has_active_subscription: boolean
    date_joined: string
}

type AdminTab = "switches" | "programs" | "courses" | "flags" | "blitz" | "audio" | "students"
type TrackScope = "all" | "nmc" | "allied"

const NMC_PROGS = ["RGN", "RM", "RPN", "CHN", "NAC", "NAP"]
const ALLIED_PROGS = ["HIM", "DCE", "HP", "NUT", "MLS", "CMH", "PA"]
const ALL_PROGS = [...NMC_PROGS, ...ALLIED_PROGS]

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
    const navigate = useNavigate()
    const queryClient = useQueryClient()
    const { setUser } = useAuth()
    const [switchingTrack, setSwitchingTrack] = useState(false)

    async function switchToStudentTrack(targetProgram: string, targetRoute = "/dashboard") {
        setSwitchingTrack(true)
        try {
            const res = await api.patch("/accounts/me/", { program: targetProgram })
            if (res?.data) {
                setUser(res.data)
            }
            await queryClient.invalidateQueries()
            navigate(targetRoute)
        } catch {
            navigate(targetRoute)
        } finally {
            setSwitchingTrack(false)
        }
    }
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
    const [trackScope, setTrackScope] = useState<TrackScope>("all")
    const [studentTrackFilter, setStudentTrackFilter] = useState<"all" | "NMC" | "ALLIED">("all")
    const [triageOpen, setTriageOpen] = useState(true)
    const [cfg, setCfg] = useState<ControlConfig>(DEFAULT_CFG)
    const [summary, setSummary] = useState<SummaryMetrics>(DEFAULT_SUMMARY)
    const [trackBreakdown, setTrackBreakdown] = useState<{ nmc: TrackMetrics; allied: TrackMetrics } | null>(null)
    const [programBreakdown, setProgramBreakdown] = useState<ProgramBreakdownRow[]>([])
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
        const sTrack = s.track || (ALLIED_PROGS.includes((s.program || "").toUpperCase()) ? "ALLIED" : "NMC")
        if (studentTrackFilter !== "all" && sTrack !== studentTrackFilter) return false
        if (studentTierFilter === "students" && s.is_staff) return false
        if (studentTierFilter === "staff" && !s.is_staff) return false
        if (studentTierFilter === "pro" && !s.has_active_subscription) return false
        if (studentTierFilter === "free" && s.has_active_subscription) return false
        if (!qControl) return true
        return (
            (s.full_name || "").toLowerCase().includes(qControl) ||
            (s.email || "").toLowerCase().includes(qControl) ||
            (s.program || "").toLowerCase().includes(qControl)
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
            if (res.data?.track_breakdown) setTrackBreakdown(res.data.track_breakdown)
            if (Array.isArray(res.data?.program_breakdown)) setProgramBreakdown(res.data.program_breakdown)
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

  const queryClient = useQueryClient()
  const { data: pendingCourseRequests = [], isLoading: isLoadingCourseRequests } = useQuery<AdminCoursePermissionRequest[]>({
    queryKey: ["admin-course-requests", "PENDING"],
    queryFn: () => listCoursePermissionRequests("PENDING"),
  })
  const reviewCourseReqMutation = useMutation({
    mutationFn: ({ requestId, action }: { requestId: string; action: "approve" | "reject" }) =>
      reviewCoursePermissionRequest(requestId, action),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: ["admin-course-requests"] })
    },
  })


    return (
        <AppShell>
            <div className="mx-auto max-w-6xl space-y-6 pb-16">
                {/* Unified Streamlined Admin Hub */}
                <div className="rounded-2xl border border-slate-200 bg-gradient-to-r from-slate-900 via-slate-800 to-emerald-950 p-4 sm:p-5 text-white shadow-sm space-y-3.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="inline-block rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                                    NursifyGH Admin Hub
                                </span>
                                <span
                                    className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[10px] font-bold ${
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
                                    {sessionPwaMode.isStandalone ? "Installed App" : sessionPwaMode.platform}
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
                                        className="rounded-full bg-emerald-400 hover:bg-emerald-300 px-2.5 py-0.5 text-[10px] font-black text-slate-950"
                                    >
                                        Install App ↓
                                    </button>
                                )}
                                {launchpadStats && launchpadStats.expiredCount > 0 && (
                                    <Link
                                        to="/admin-activity?filter=expired"
                                        className="inline-flex items-center gap-1 rounded-full border border-rose-400/50 bg-rose-500/20 hover:bg-rose-500/30 px-2.5 py-0.5 text-[10px] font-extrabold text-rose-200"
                                    >
                                        <span className="h-1.5 w-1.5 rounded-full bg-rose-400 animate-pulse" />
                                        {launchpadStats.expiredCount} Expired →
                                    </Link>
                                )}
                            </div>
                            <h1 className="mt-1 text-lg sm:text-xl font-black text-white">
                                Platform Operations &amp; Control
                            </h1>
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                            <button
                                type="button"
                                onClick={() => {
                                    refreshLaunchpadStats(true)
                                    loadCommandCenter()
                                }}
                                className="rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-xs font-bold text-white"
                                title="Refresh all live stats"
                            >
                                ↻ Refresh
                            </button>
                            <button
                                type="button"
                                onClick={handleCopyAdminLink}
                                className="rounded-xl bg-amber-400 hover:bg-amber-300 px-2.5 py-1.5 text-xs font-extrabold text-slate-950"
                            >
                                {copiedAdminLink ? "✓ Copied!" : "Copy Link"}
                            </button>
                            <a
                                href={djangoAdminUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="rounded-xl border border-white/20 bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-xs font-bold text-white"
                            >
                                Django ↗
                            </a>
                            <button
                                type="button"
                                disabled={switchingTrack}
                                onClick={() => switchToStudentTrack("COMMUNITY", "/dashboard")}
                                className="rounded-xl border border-emerald-300/40 bg-emerald-500/20 hover:bg-emerald-500/30 px-2.5 py-1.5 text-xs font-bold text-emerald-100 disabled:opacity-50"
                            >
                                🩺 N&amp;MC View →
                            </button>
                            <button
                                type="button"
                                disabled={switchingTrack}
                                onClick={() => switchToStudentTrack("HIM", "/dashboard")}
                                className="rounded-xl border border-sky-300/40 bg-sky-500/25 hover:bg-sky-500/35 px-2.5 py-1.5 text-xs font-extrabold text-sky-100 disabled:opacity-50"
                            >
                                🔬 Allied Health View →
                            </button>
                        </div>
                    </div>

                    {/* Single 6-Card Executive KPI Strip */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2">
                        <Link
                            to="/admin-activity"
                            className="rounded-xl border border-white/10 bg-black/25 hover:bg-black/35 px-3 py-2 transition-colors"
                        >
                            <div className="text-[10px] font-bold uppercase tracking-wider text-slate-300">Students</div>
                            <div className="text-base font-black text-white mt-0.5">
                                {launchpadStats ? launchpadStats.totalStudents : loading ? "…" : summary.total_users}
                            </div>
                        </Link>
                        <Link
                            to="/admin-activity?filter=paid"
                            className="rounded-xl border border-emerald-400/35 bg-emerald-500/15 hover:bg-emerald-500/25 px-3 py-2 transition-colors"
                        >
                            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-200">Paid</div>
                            <div className="text-base font-black text-emerald-200 mt-0.5">
                                {launchpadStats ? launchpadStats.paidCount : "…"}{" "}
                                {launchpadStats && (
                                    <span className="text-[10px] font-semibold text-emerald-300/90">
                                        (GHS {launchpadStats.paidCount * 30})
                                    </span>
                                )}
                            </div>
                        </Link>
                        <Link
                            to="/admin-activity?filter=expired"
                            className="rounded-xl border border-rose-400/30 bg-rose-500/15 hover:bg-rose-500/25 px-3 py-2 transition-colors"
                        >
                            <div className="text-[10px] font-bold uppercase tracking-wider text-rose-200">Expired</div>
                            <div className="text-base font-black text-rose-200 mt-0.5">
                                {launchpadStats ? launchpadStats.expiredCount : "…"}{" "}
                                <span className="text-[10px] font-bold underline">View →</span>
                            </div>
                        </Link>
                        <Link
                            to="/admin-activity"
                            className="rounded-xl border border-white/10 bg-black/25 hover:bg-black/35 px-3 py-2 transition-colors"
                        >
                            <div className="text-[10px] font-bold uppercase tracking-wider text-emerald-300">App Installed</div>
                            <div className="text-base font-black text-emerald-300 mt-0.5">
                                {launchpadStats ? `${launchpadStats.installedCount} (${launchpadStats.installRate}%)` : "…"}
                            </div>
                        </Link>
                        <Link
                            to="/admin-commissions"
                            className="rounded-xl border border-white/10 bg-black/25 hover:bg-black/35 px-3 py-2 transition-colors"
                        >
                            <div className="text-[10px] font-bold uppercase tracking-wider text-amber-300">Pending / Feedback</div>
                            <div className="text-base font-black text-amber-300 mt-0.5">
                                {launchpadStats ? `${launchpadStats.pendingPayments} pay · ${launchpadStats.openFeedback} msg` : "…"}
                            </div>
                        </Link>
                        <div className="rounded-xl border border-white/10 bg-black/25 px-3 py-2">
                            <div className="text-[10px] font-bold uppercase tracking-wider text-sky-300">Question Bank</div>
                            <div className="text-base font-black text-sky-200 mt-0.5">
                                {loading ? "…" : summary.total_questions.toLocaleString()}
                            </div>
                        </div>
                    </div>

                    {/* Unified + Split Track Dashboard Switcher (Nursing & Midwifery vs. Allied Health & PA) */}
                    <div className="rounded-2xl border border-white/15 bg-black/30 p-3.5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-300">
                                    Dual-Track Oversight Console
                                </div>
                                <p className="text-xs text-slate-300">
                                    Switch between Combined Platform, Nursing &amp; Midwifery (N&amp;MC), and Allied Health &amp; PA (AHPC / MDC).
                                </p>
                            </div>
                            <div className="inline-flex flex-wrap rounded-xl border border-white/15 bg-slate-950/70 p-1 gap-1">
                                {(
                                    [
                                        ["all", "🌐 All Tracks (Unified)"],
                                        ["nmc", "🩺 Nursing & Midwifery"],
                                        ["allied", "🔬 Allied Health & PA"],
                                    ] as const
                                ).map(([scopeKey, scopeLabel]) => (
                                    <button
                                        key={scopeKey}
                                        type="button"
                                        onClick={() => {
                                            setTrackScope(scopeKey)
                                            setStudentTrackFilter(scopeKey === "all" ? "all" : scopeKey === "nmc" ? "NMC" : "ALLIED")
                                        }}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition ${
                                            trackScope === scopeKey
                                                ? "bg-emerald-500 text-slate-950 shadow-xs"
                                                : "text-slate-200 hover:bg-white/10"
                                        }`}
                                    >
                                        {scopeLabel}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
                            {(trackScope === "all" || trackScope === "nmc") && (
                                <div className="rounded-xl border border-emerald-400/30 bg-emerald-950/35 p-3.5 space-y-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div>
                                            <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-extrabold text-emerald-200">
                                                N&amp;MC GHANA · 6 PROGRAMMES
                                            </span>
                                            <h3 className="text-sm font-black text-white mt-1">
                                                Nursing &amp; Midwifery Dashboard
                                            </h3>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setTrackScope("nmc")
                                                setStudentTrackFilter("NMC")
                                                setActiveTab("programs")
                                            }}
                                            className="rounded-lg border border-emerald-300/40 bg-emerald-400/20 hover:bg-emerald-400/30 px-2.5 py-1 text-[11px] font-extrabold text-emerald-100"
                                        >
                                            Inspect N&amp;MC →
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-4 gap-2 text-center">
                                        <div className="rounded-lg bg-black/30 p-2">
                                            <div className="text-[10px] text-slate-300">Courses</div>
                                            <div className="text-sm font-black text-white">
                                                {trackBreakdown ? trackBreakdown.nmc.courses.toLocaleString() : "…"}
                                            </div>
                                        </div>
                                        <div className="rounded-lg bg-black/30 p-2">
                                            <div className="text-[10px] text-emerald-300">Live MCQs</div>
                                            <div className="text-sm font-black text-emerald-300">
                                                {trackBreakdown ? trackBreakdown.nmc.questions.toLocaleString() : "…"}
                                            </div>
                                        </div>
                                        <div className="rounded-lg bg-black/30 p-2">
                                            <div className="text-[10px] text-slate-300">Students</div>
                                            <div className="text-sm font-black text-white">
                                                {trackBreakdown ? trackBreakdown.nmc.users.toLocaleString() : "…"}
                                            </div>
                                        </div>
                                        <div className="rounded-lg bg-black/30 p-2">
                                            <div className="text-[10px] text-slate-300">Attempts</div>
                                            <div className="text-sm font-black text-sky-200">
                                                {trackBreakdown ? trackBreakdown.nmc.quiz_attempts.toLocaleString() : "…"}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px] font-bold">
                                        <button type="button" onClick={() => switchToStudentTrack("COMMUNITY", "/dashboard")} className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-white">Open N&amp;MC Home ↗</button>
                                        <Link to="/theory-practical" className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-white">OSCE &amp; Theory ↗</Link>
                                        <Link to="/careplans" className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-white">Care Plans ↗</Link>
                                        <Link to="/pharmacology" className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-white">Partograph/Dose ↗</Link>
                                    </div>
                                </div>
                            )}

                            {(trackScope === "all" || trackScope === "allied") && (
                                <div className="rounded-xl border border-sky-400/35 bg-sky-950/35 p-3.5 space-y-2.5">
                                    <div className="flex items-center justify-between gap-2">
                                        <div>
                                            <span className="rounded-full bg-sky-400/20 px-2 py-0.5 text-[10px] font-extrabold text-sky-200">
                                                AHPC &amp; MDC (ACT 857) · 7 PROGRAMMES
                                            </span>
                                            <h3 className="text-sm font-black text-white mt-1">
                                                Allied Health &amp; PA Dashboard
                                            </h3>
                                        </div>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setTrackScope("allied")
                                                setStudentTrackFilter("ALLIED")
                                                setActiveTab("programs")
                                            }}
                                            className="rounded-lg border border-sky-300/40 bg-sky-400/20 hover:bg-sky-400/30 px-2.5 py-1 text-[11px] font-extrabold text-sky-100"
                                        >
                                            Inspect Allied →
                                        </button>
                                    </div>
                                    <div className="grid grid-cols-4 gap-2 text-center">
                                        <div className="rounded-lg bg-black/30 p-2">
                                            <div className="text-[10px] text-slate-300">Courses</div>
                                            <div className="text-sm font-black text-white">
                                                {trackBreakdown ? trackBreakdown.allied.courses.toLocaleString() : "…"}
                                            </div>
                                        </div>
                                        <div className="rounded-lg bg-black/30 p-2">
                                            <div className="text-[10px] text-sky-300">Live MCQs</div>
                                            <div className="text-sm font-black text-sky-300">
                                                {trackBreakdown ? trackBreakdown.allied.questions.toLocaleString() : "…"}
                                            </div>
                                        </div>
                                        <div className="rounded-lg bg-black/30 p-2">
                                            <div className="text-[10px] text-slate-300">Students</div>
                                            <div className="text-sm font-black text-white">
                                                {trackBreakdown ? trackBreakdown.allied.users.toLocaleString() : "…"}
                                            </div>
                                        </div>
                                        <div className="rounded-lg bg-black/30 p-2">
                                            <div className="text-[10px] text-slate-300">Attempts</div>
                                            <div className="text-sm font-black text-amber-200">
                                                {trackBreakdown ? trackBreakdown.allied.quiz_attempts.toLocaleString() : "…"}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5 pt-0.5 text-[11px] font-bold">
                                        <button type="button" onClick={() => switchToStudentTrack("HIM", "/dashboard")} className="rounded-lg bg-sky-400/25 hover:bg-sky-400/35 border border-sky-300/40 px-2.5 py-1 text-sky-100">Open Allied Home ↗</button>
                                        <button type="button" onClick={() => switchToStudentTrack("HIM", "/allied-lab")} className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-white">Allied Lab ↗</button>
                                        <Link to="/courses" className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-white">Allied Courses ↗</Link>
                                        <Link to="/ai-tutor" className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-white">AI Tutor &amp; Viva ↗</Link>
                                        <Link to="/study-pack" className="rounded-lg bg-white/10 hover:bg-white/20 px-2.5 py-1 text-white">Study Pack ↗</Link>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Single Compact 4-Button Workspace Bar */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                        <Link
                            to="/admin-commissions"
                            className="rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 px-3 py-2 text-xs font-extrabold text-amber-300 transition-colors"
                        >
                            1. Users &amp; Payouts →
                        </Link>
                        <Link
                            to="/admin-activity"
                            className="rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 px-3 py-2 text-xs font-extrabold text-emerald-300 transition-colors"
                        >
                            2. Student Activity →
                        </Link>
                        <Link
                            to="/admin-notifications"
                            className="rounded-xl border border-white/15 bg-white/10 hover:bg-white/15 px-3 py-2 text-xs font-extrabold text-sky-300 transition-colors"
                        >
                            3. Broadcasts &amp; Inbox →
                        </Link>
                        <button
                            type="button"
                            onClick={() => setLaunchpadAutoRefresh((prev) => !prev)}
                            className={`rounded-xl border px-3 py-2 text-xs font-bold transition-colors text-left ${
                                launchpadAutoRefresh
                                    ? "border-emerald-400/40 bg-emerald-500/15 text-emerald-200"
                                    : "border-white/15 bg-white/10 text-slate-300"
                            }`}
                        >
                            {launchpadAutoRefresh ? "● Live Sync: ON (60s)" : "○ Live Sync: OFF"}
                        </button>
                    </div>

                    {/* Collapsible Live Triage Inbox */}
                    {launchpadStats && (
                        <div className="pt-1 border-t border-white/10 space-y-2.5">
                            <div className="flex items-center justify-between gap-2">
                                <button
                                    type="button"
                                    onClick={() => setTriageOpen((v) => !v)}
                                    className="inline-flex items-center gap-2 text-xs font-extrabold text-slate-200 hover:text-white"
                                >
                                    <span>Live Triage Inbox</span>
                                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-amber-300">
                                        {launchpadStats.pendingPayments + launchpadStats.openFeedback} action item(s) · {triageOpen ? "Hide ▴" : "Show ▾"}
                                    </span>
                                </button>
                                {launchpadStats.updatedAt && (
                                    <span className="text-[11px] text-slate-400">Synced {launchpadStats.updatedAt}</span>
                                )}
                            </div>

                            {triageOpen && (
                                <div className="grid grid-cols-1 lg:grid-cols-3 gap-2.5">
                                    {/* 1. Latest 3 Pending Manual Payments */}
                                    <div className="rounded-xl border border-white/15 bg-black/25 p-3 space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-extrabold text-amber-300">
                                                Pending Payments ({launchpadStats.pendingPayments})
                                            </span>
                                            <Link
                                                to="/admin-commissions"
                                                className="rounded-lg bg-amber-400/20 hover:bg-amber-400/30 border border-amber-300/40 px-2 py-0.5 text-[10px] font-extrabold text-amber-200"
                                            >
                                                Verify All →
                                            </Link>
                                        </div>
                                        {launchpadStats.pendingPaymentsList.length === 0 ? (
                                            <p className="text-[11px] text-emerald-300/90">✓ All MoMo payments verified.</p>
                                        ) : (
                                            <div className="divide-y divide-white/10">
                                                {launchpadStats.pendingPaymentsList.map((p) => {
                                                    const who = p.student_name || p.student_email || "Student"
                                                    const ref = p.manual_reference || p.reference || p.student_phone || ""
                                                    return (
                                                        <div key={String(p.id)} className="py-1.5 flex items-center justify-between gap-2">
                                                            <div className="min-w-0">
                                                                <div className="text-xs font-bold text-white truncate">
                                                                    {who} {p.amount_ghs ? `· GHS ${p.amount_ghs}` : ""}
                                                                </div>
                                                                <div className="text-[11px] text-slate-300 truncate">
                                                                    {ref ? `Ref: ${ref}` : p.student_email || "Pending"}
                                                                </div>
                                                            </div>
                                                            <Link
                                                                to="/admin-commissions"
                                                                className="shrink-0 rounded-lg bg-amber-400 px-2 py-1 text-[10px] font-black text-slate-950"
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
                                                className="rounded-lg bg-sky-400/20 hover:bg-sky-400/30 border border-sky-300/40 px-2 py-0.5 text-[10px] font-extrabold text-sky-200"
                                            >
                                                Inbox →
                                            </Link>
                                        </div>
                                        {launchpadStats.unansweredFeedbackList.length === 0 ? (
                                            <p className="text-[11px] text-emerald-300/90">✓ No unanswered feedback.</p>
                                        ) : (
                                            <div className="divide-y divide-white/10">
                                                {launchpadStats.unansweredFeedbackList.map((fb) => (
                                                    <div key={String(fb.id)} className="py-1.5 flex items-center justify-between gap-2">
                                                        <div className="min-w-0">
                                                            <div className="text-xs font-bold text-white truncate">
                                                                {fb.subject || "Student Message"}
                                                            </div>
                                                            <div className="text-[11px] text-slate-300 truncate">
                                                                {fb.user_name || fb.user_email || "Student"}
                                                                {fb.message ? ` — ${fb.message}` : ""}
                                                            </div>
                                                        </div>
                                                        <Link
                                                            to="/admin-notifications?tab=feedback"
                                                            className="shrink-0 rounded-lg bg-sky-300 px-2 py-1 text-[10px] font-black text-slate-950"
                                                        >
                                                            Reply →
                                                        </Link>
                                                    </div>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    {/* 3. Latest 3 Browser-Only Signups */}
                                    <div className="rounded-xl border border-white/15 bg-black/25 p-3 space-y-2">
                                        <div className="flex items-center justify-between gap-2">
                                            <span className="text-xs font-extrabold text-emerald-300">
                                                Not Installed ({launchpadStats.notInstalledCount})
                                            </span>
                                            <Link
                                                to="/admin-commissions?outreach=not_installed"
                                                className="rounded-lg bg-emerald-400/20 hover:bg-emerald-400/30 border border-emerald-300/40 px-2 py-0.5 text-[10px] font-extrabold text-emerald-200"
                                            >
                                                Outreach →
                                            </Link>
                                        </div>
                                        {launchpadStats.newestUninstalledList.length === 0 ? (
                                            <p className="text-[11px] text-emerald-300/90">✓ 100% installed!</p>
                                        ) : (
                                            <div className="divide-y divide-white/10">
                                                {launchpadStats.newestUninstalledList.map((st) => (
                                                    <div key={st.id} className="py-1.5 flex items-center justify-between gap-2">
                                                        <div className="min-w-0">
                                                            <div className="text-xs font-bold text-white truncate">
                                                                {st.full_name || st.email}
                                                            </div>
                                                            <div className="text-[11px] text-slate-300 truncate">
                                                                {st.phone_number || st.email}
                                                            </div>
                                                        </div>
                                                        <Link
                                                            to={`/admin-activity?student_id=${st.id}`}
                                                            className="shrink-0 rounded-lg bg-emerald-400 px-2 py-1 text-[10px] font-black text-slate-950"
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
                    )}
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

                {/* Clean Tabbed Oversight Navigation */}
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xs">
                    {[
                        { id: "switches" as AdminTab, label: "🎛️ Feature Switches" },
                        { id: "programs" as AdminTab, label: `📊 Programmes (${programBreakdown.length || 13})` },
                        { id: "courses", label: `Course Requests (${pendingCourseRequests.length})` },
        { id: "flags" as AdminTab, label: `🚩 Flags (${summary.open_flags})` },
                        { id: "blitz" as AdminTab, label: `🏆 Blitz (${summary.blitz_attempts})` },
                        { id: "audio" as AdminTab, label: `🎧 Ward Audio (${audioPearls.length})` },
                        { id: "students" as AdminTab, label: `👥 Students (${summary.total_users})` },
                    ].map((t) => (
                        <button
                            key={t.id}
                            type="button"
                            onClick={() => setActiveTab(t.id as AdminTab)}
                            className={`rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
                                activeTab === t.id ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-100"
                            }`}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>

                {/* TAB 1B: 13-Programme Live Question Bank & Track Audit */}
                {activeTab === "programs" && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h2 className="text-lg font-black text-slate-900">
                                    Live Question Bank &amp; Curriculum Audit (All 13 Programmes)
                                </h2>
                                <p className="text-sm text-slate-600">
                                    Exact PostgreSQL counts across Nursing &amp; Midwifery (N&amp;MC) and Allied Health &amp; PA (AHPC / MDC).
                                </p>
                            </div>
                            <div className="flex flex-wrap gap-1.5">
                                {(
                                    [
                                        ["all", "All (13)"],
                                        ["nmc", "N&MC (6)"],
                                        ["allied", "Allied Health & PA (7)"],
                                    ] as const
                                ).map(([k, lbl]) => (
                                    <button
                                        key={k}
                                        type="button"
                                        onClick={() => setTrackScope(k)}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                                            trackScope === k
                                                ? "bg-slate-900 text-white"
                                                : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                                        }`}
                                    >
                                        {lbl}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div className="overflow-x-auto">
                            <table className="min-w-full divide-y divide-slate-200 text-sm">
                                <thead className="bg-slate-50 text-left text-xs font-bold uppercase text-slate-600">
                                    <tr>
                                        <th className="px-3 py-2.5">Code</th>
                                        <th className="px-3 py-2.5">Programme</th>
                                        <th className="px-3 py-2.5">Track / Council</th>
                                        <th className="px-3 py-2.5 text-right">Courses</th>
                                        <th className="px-3 py-2.5 text-right">Live MCQs</th>
                                        <th className="px-3 py-2.5 text-right">Students</th>
                                        <th className="px-3 py-2.5 text-right">Active Pro</th>
                                        <th className="px-3 py-2.5 text-right">Attempts</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-slate-100">
                                    {programBreakdown
                                        .filter((row) => {
                                            if (trackScope === "nmc") return row.track === "NMC"
                                            if (trackScope === "allied") return row.track === "ALLIED"
                                            return true
                                        })
                                        .map((row) => (
                                            <tr key={row.code} className="hover:bg-slate-50">
                                                <td className="px-3 py-2.5 font-black text-slate-900">{row.code}</td>
                                                <td className="px-3 py-2.5 font-semibold text-slate-800">{row.name}</td>
                                                <td className="px-3 py-2.5">
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${
                                                            row.track === "NMC"
                                                                ? "bg-emerald-100 text-emerald-900"
                                                                : "bg-sky-100 text-sky-900"
                                                        }`}
                                                    >
                                                        {row.council}
                                                    </span>
                                                </td>
                                                <td className="px-3 py-2.5 text-right font-semibold text-slate-700">
                                                    {row.courses.toLocaleString()}
                                                </td>
                                                <td className="px-3 py-2.5 text-right font-black text-emerald-700">
                                                    {row.questions.toLocaleString()}
                                                </td>
                                                <td className="px-3 py-2.5 text-right font-semibold text-slate-700">
                                                    {row.users.toLocaleString()}
                                                </td>
                                                <td className="px-3 py-2.5 text-right font-semibold text-slate-700">
                                                    {row.active_pro.toLocaleString()}
                                                </td>
                                                <td className="px-3 py-2.5 text-right font-semibold text-slate-700">
                                                    {row.quiz_attempts.toLocaleString()}
                                                </td>
                                            </tr>
                                        ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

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
                                            ["all", "All Tracks"],
                                            ["NMC", "N&MC"],
                                            ["ALLIED", "Allied Health"],
                                        ] as const
                                    ).map(([tKey, tLabel]) => (
                                        <button
                                            key={tKey}
                                            type="button"
                                            onClick={() => setStudentTrackFilter(tKey)}
                                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition ${
                                                studentTrackFilter === tKey
                                                    ? "bg-brand-700 text-white"
                                                    : "border border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                                            }`}
                                        >
                                            {tLabel}
                                        </button>
                                    ))}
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
                                            <th className="px-3 py-2.5">Programme</th>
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
                                                    <td className="px-3 py-2.5">
                                                        <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${ALLIED_PROGS.includes((s.program || "").toUpperCase()) ? "bg-sky-100 text-sky-900" : "bg-emerald-100 text-emerald-900"}`}>
                                                            {s.program || "RGN"}
                                                        </span>
                                                    </td>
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
        
            {activeTab === "courses" && (
              <section className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="text-base font-bold text-slate-900">Course Permission Requests</h2>
                    <p className="text-xs text-slate-500">
                      Approve or reject student requests to add courses outside their default curriculum.
                    </p>
                  </div>
                  <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-1 text-xs font-bold text-amber-800">
                    {pendingCourseRequests.length} Pending
                  </span>
                </div>

                {isLoadingCourseRequests ? (
                  <p className="text-xs text-slate-500">Loading course permission requests...</p>
                ) : pendingCourseRequests.length === 0 ? (
                  <p className="text-xs text-slate-500">No pending course permission requests.</p>
                ) : (
                  <div className="space-y-2.5">
                    {pendingCourseRequests.map((req) => (
                      <div
                        key={req.id}
                        className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5"
                      >
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-brand-700">
                            {req.course_code} · {req.course_title}
                          </p>
                          <p className="text-sm font-semibold text-slate-900 truncate">
                            {req.student_name} ({req.student_email})
                          </p>
                          <p className="text-[11px] text-slate-500">
                            {req.program_display} · {req.level_display}
                            {req.reason ? ` · Reason: ${req.reason}` : ""}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <button
                            type="button"
                            disabled={reviewCourseReqMutation.isPending}
                            onClick={() => reviewCourseReqMutation.mutate({ requestId: req.id, action: "approve" })}
                            className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-50"
                          >
                            Approve
                          </button>
                          <button
                            type="button"
                            disabled={reviewCourseReqMutation.isPending}
                            onClick={() => reviewCourseReqMutation.mutate({ requestId: req.id, action: "reject" })}
                            className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-bold text-white hover:bg-red-700 disabled:opacity-50"
                          >
                            Reject
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

        </AppShell>
    )
}
