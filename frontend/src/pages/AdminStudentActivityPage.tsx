import { useEffect, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import AppShell from "../components/shell/AppShell"
import api from "../api/client"

interface LoginRow {
  id: number
  user_name: string
  user_email: string
  program: string
  ip_address: string
  logged_in_at: string | null
}

interface ActionRow {
  id: number
  user_name: string
  user_email: string
  program: string
  action_type: string
  feature_key?: string
  route_path?: string
  summary: string
  created_at: string | null
}

interface FeatureLeaderboardRow {
  feature_key: string
  feature_label: string
  total_visits: number
  unique_students: number
  last_visited_at: string | null
}

interface ActivityPayload {
  contacted_student_ids?: number[]
  pending_payments_count?: number
  supervisor_shift_logs?: Array<{ id: number; summary: string; created_at: string }>
  whatsapp_autopilot_queue?: Array<{ id: number; full_name: string; email: string; phone_number: string; program: string; level: number | string; cohort_tag: string; cohort_label: string; wa_message: string }>
  online_now?: {
    id: number
    full_name: string
    email: string
    phone_number: string
    program: string
    level: number
    last_seen_at: string | null
    last_login: string | null
    has_paid: boolean
    has_active_subscription: boolean
    current_feature?: string
    current_route?: string
  }[]
  logged_in_today_count?: number
  new_features_tracker?: {
    feature_key: string
    label: string
    description: string
    icon: string
    total_uses: number
    today_uses: number
    unique_students: number
    last_used_at: string | null
  }[]
  study_pack_tracker?: {
    total_packs: number
    today_packs: number
    unique_students: number
    top_users: {
      user_id: number
      full_name: string
      email: string
      program: string
      level: number
      packs_count: number
      last_generated_at: string | null
    }[]
    recent_packs: {
      id: number
      user_id: number
      user_name: string
      user_email: string
      program: string
      level: number
      summary: string
      created_at: string | null
    }[]
  }
  total_students: number
  installed_count: number
  not_installed_count: number
  filtered_students_count: number
  program_breakdown: { program: string; count: number }[]
  feature_leaderboard: FeatureLeaderboardRow[]
  nac_nap_courses: {
    code: string
    title: string
    program: string
    level: number
    semester: string
    question_count: number
  }[]
  nac_nap_total_questions: number
  students: {
    id: number
    full_name: string
    email: string
    phone_number: string
    program: string
    level: number
    institution: string
    is_active: boolean
    has_paid?: boolean
    has_active_subscription?: boolean
    subscription_expires_at?: string | null
    app_installed: boolean
    app_installed_at: string | null
    app_install_platform: string
    last_seen_at: string | null
    last_login: string | null
    date_joined: string
    visit_count: number
    top_feature: string
  }[]
  recent_attempts: {
    id: number
    student_name: string
    student_email: string
    program: string
    level: number
    course_code: string
    course_title: string
    score: number | string | null
    created_at: string | null
  }[]
  login_history?: LoginRow[]
  user_actions?: ActionRow[]
  student_detail?: {
    id: number
    feature_breakdown: {
      feature_key: string
      feature_label: string
      visits: number
      last_visited_at: string | null
    }[]
    recent_visits: {
      id: number
      action_type: string
      feature_key: string
      route_path: string
      summary: string
      created_at: string | null
    }[]
  } | null
}

export default function AdminStudentActivityPage() {
  const [data, setData] = useState<ActivityPayload | null>(null)
  const [liveAlertBanner, setLiveAlertBanner] = useState<string | null>(null)
  const [knownOnlineIds, setKnownOnlineIds] = useState<number[]>([])
  const [liveSoundEnabled, setLiveSoundEnabled] = useState<boolean>(true)
  const [program, setProgram] = useState("")
  const [installFilter, setInstallFilter] = useState<"" | "installed" | "not_installed">("")
  const [studentSort, setStudentSort] = useState<"recent" | "most_visits" | "install_status">("recent")
  const [selectedStudentIds, setSelectedStudentIds] = useState<number[]>([])
  const [selectedOnly, setSelectedOnly] = useState(false)
  const [zeroVisitsOnly, setZeroVisitsOnly] = useState(false)
  const [paidOnly, setPaidOnly] = useState(false)
  const [expiredOnly, setExpiredOnly] = useState(false)
  const [newbieRescueOnly, setNewbieRescueOnly] = useState(false)
  const [levelFilter, setLevelFilter] = useState<string>("")
  const [hideContacted, setHideContacted] = useState<boolean>(true)
  const [expiryQueueTab, setExpiryQueueTab] = useState<"all" | "expiring_soon" | "just_expired" | "older_expired">("all")
  const [autopilotEnabled, setAutopilotEnabled] = useState<boolean>(() => {
    try {
      return localStorage.getItem("nursify_autopilot_enabled_v1") !== "false"
    } catch {
      return true
    }
  })
  const [runningSupervisor, setRunningSupervisor] = useState<boolean>(false)
  const [waQueueExpanded, setWaQueueExpanded] = useState<boolean>(false)
  const [expiryQueueExpanded, setExpiryQueueExpanded] = useState<boolean>(false)
  const [studentDirExpanded, setStudentDirExpanded] = useState<boolean>(false)
  const [supervisorReport, setSupervisorReport] = useState<{
    newbies_rescued: number
    expiry_alerts_sent: number
    winbacks_sent: number
    install_nudges_sent: number
    total_automated: number
    pending_payments: number
    open_feedback: number
    ran_at: string
  } | null>(null)
  const [followedUpIds, setFollowedUpIds] = useState<number[]>(() => {
    try {
      const a = JSON.parse(localStorage.getItem("nursify_followed_up_expiry_v1") || "[]")
      const b = JSON.parse(localStorage.getItem("nursify_admin_sent_outreach_v1") || "[]")
      const merged = [...(Array.isArray(a) ? a : []), ...(Array.isArray(b) ? b : [])].map(Number).filter((n) => !Number.isNaN(n))
      return Array.from(new Set(merged))
    } catch {
      return []
    }
  })
  const syncContactedIds = (ids: number[], channel?: string) => {
    if (!ids || ids.length === 0) return
    setFollowedUpIds((prev) => {
      const next = Array.from(new Set([...prev, ...ids]))
      try {
        localStorage.setItem("nursify_followed_up_expiry_v1", JSON.stringify(next))
        localStorage.setItem("nursify_admin_sent_outreach_v1", JSON.stringify(next.map(String)))
      } catch {}
      return next
    })
    if (channel) {
      api
        .post("/accounts/admin/student-activity/", {
          action: "mark_contacted",
          student_ids: ids,
          channel,
        })
        .then((res) => {
          if (Array.isArray(res.data?.contacted_student_ids)) {
            const srv = res.data.contacted_student_ids.map(Number)
            setFollowedUpIds((prev) => Array.from(new Set([...prev, ...srv])))
          }
        })
        .catch(() => {})
    }
  }
  const markFollowedUp = (id: number, channel = "WhatsApp") => syncContactedIds([id], channel)

  async function triggerAutonomousSupervisor(silent = false) {
    if (runningSupervisor) return
    setRunningSupervisor(true)
    try {
      const res = await api.post("/accounts/admin/student-activity/", {
        action: "run_autonomous_supervisor",
      })
      if (res.data?.ok) {
        setSupervisorReport({
          newbies_rescued: res.data.newbies_rescued ?? 0,
          expiry_alerts_sent: res.data.expiry_alerts_sent ?? 0,
          winbacks_sent: res.data.winbacks_sent ?? 0,
          install_nudges_sent: res.data.install_nudges_sent ?? 0,
          total_automated: res.data.total_automated ?? 0,
          pending_payments: res.data.pending_payments ?? 0,
          open_feedback: res.data.open_feedback ?? 0,
          ran_at: new Date().toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" }),
        })
        if (Array.isArray(res.data.contacted_student_ids)) {
          syncContactedIds(res.data.contacted_student_ids.map(Number))
        }
        try {
          localStorage.setItem("nursify_last_supervisor_run_v1", String(Date.now()))
        } catch {}
      }
    } catch {
      if (!silent) alert("Could not run Autonomous Supervisor right now.")
    } finally {
      setRunningSupervisor(false)
    }
  }
  const [activeStudent, setActiveStudent] = useState<ActivityPayload["students"][number] | null>(null)
  const location = useLocation()
  const [focusPasswordCard, setFocusPasswordCard] = useState(false)
  const [studentDetail, setStudentDetail] = useState<NonNullable<ActivityPayload["student_detail"]> | null>(null)
  const [loadingDetail, setLoadingDetail] = useState(false)
  const [togglingInstall, setTogglingInstall] = useState(false)
  const [bulkModalOpen, setBulkModalOpen] = useState(false)

  const [msgType, setMsgType] = useState("INFO")
  const [msgTitle, setMsgTitle] = useState("")
  const [msgBody, setMsgBody] = useState("")
  const [msgActionUrl, setMsgActionUrl] = useState("/dashboard")
  const [msgActionLabel, setMsgActionLabel] = useState("Open App")
  const [sendingMsg, setSendingMsg] = useState(false)
  const [msgFeedback, setMsgFeedback] = useState("")
  const [selectionNotice, setSelectionNotice] = useState("")
  const [resetPwdValue, setResetPwdValue] = useState("")
  const [resettingPwd, setResettingPwd] = useState(false)
  const [resetPwdFeedback, setResetPwdFeedback] = useState<{ ok: boolean; text: string } | null>(null)
  useEffect(() => {
    setResetPwdValue("")
    setResetPwdFeedback(null)
  }, [activeStudent])
  const [query, setQuery] = useState("")

  useEffect(() => {
    const onlineList = data?.online_now || []
    const currentIds = onlineList.map((o) => o.id)
    if (knownOnlineIds.length > 0) {
      const newlyOnline = onlineList.filter((o) => !knownOnlineIds.includes(o.id))
      if (newlyOnline.length > 0) {
        const names = newlyOnline.map((n) => `${n.full_name} (${n.program || "RGN"} L${n.level || 100})`).join(", ")
        setLiveAlertBanner(`New Active Login Alert: ${names} just accessed NursifyGH!`)
        if (liveSoundEnabled && typeof window !== "undefined" && "AudioContext" in window) {
          try {
            const ctx = new window.AudioContext()
            const osc = ctx.createOscillator()
            const gain = ctx.createGain()
            osc.type = "sine"
            osc.frequency.setValueAtTime(880, ctx.currentTime)
            gain.gain.setValueAtTime(0.08, ctx.currentTime)
            osc.connect(gain)
            gain.connect(ctx.destination)
            osc.start()
            osc.stop(ctx.currentTime + 0.18)
          } catch {}
        }
      }
    }
    setKnownOnlineIds(currentIds)
  }, [data?.online_now])

  useEffect(() => {
    const timer = window.setInterval(() => {
      api
        .get("/accounts/admin/student-activity/", {
          params: {
            program: program || undefined,
            q: query.trim() || undefined,
            install_status: installFilter || undefined,
          },
        })
        .then((res) => setData(res.data))
        .catch(() => {})
    }, 20000)
    return () => window.clearInterval(timer)
  }, [program, query, installFilter])

  const [loading, setLoading] = useState(true)
  const [error, setError] = useState("")

  async function loadActivity(nextProgram = program, nextQuery = query, nextInstall = installFilter) {
    setLoading(true)
    setError("")
    try {
      const res = await api.get("/accounts/admin/student-activity/", {
        params: {
          ...(nextProgram ? { program: nextProgram } : {}),
          ...(nextInstall ? { install_status: nextInstall } : {}),
          ...(nextQuery.trim() ? { q: nextQuery.trim() } : {}),
        },
      })
      setData(res.data)
    } catch (err: any) {
      setError(err?.response?.data?.detail || err?.response?.data?.error || "Failed to load student activity.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadActivity()
    if (autopilotEnabled) {
      try {
        const lastRun = Number(localStorage.getItem("nursify_last_supervisor_run_v1") || "0")
        if (Date.now() - lastRun > 6 * 60 * 60 * 1000) {
          triggerAutonomousSupervisor(true)
        }
      } catch {}
    }
  }, [])

  useEffect(() => {
    if (Array.isArray(data?.contacted_student_ids) && data!.contacted_student_ids!.length > 0) {
      syncContactedIds(data!.contacted_student_ids!.map(Number))
    }
  }, [data?.contacted_student_ids])

  const logins = data?.login_history || []
  const actions = data?.user_actions || []
  const leaderboard = data?.feature_leaderboard || []
  const maxFeatureVisits = leaderboard.length > 0 ? Math.max(...leaderboard.map((f) => f.total_visits), 1) : 1

  const matchesNormalizedProgram = (studentProg: string, selectedProg: string): boolean => {
    if (!selectedProg) return true
    const sp = (studentProg || "").trim().toUpperCase()
    const sel = selectedProg.trim().toUpperCase()
    if (sel === "GENERAL" || sel === "RGN") return ["GENERAL", "RGN", "GENERAL NURSING"].includes(sp)
    if (sel === "MIDWIFERY" || sel === "RM") return ["MIDWIFERY", "RM"].includes(sp)
    if (sel === "PSYCHIATRIC" || sel === "RPN") return ["PSYCHIATRIC", "RPN", "PSYCHIATRIC NURSING"].includes(sp)
    if (sel === "COMMUNITY" || sel === "CHN") return ["COMMUNITY", "CHN", "COMMUNITY HEALTH NURSING"].includes(sp)
    return sp === sel
  }

  const formatProgramShort = (rawProg: string): string => {
    const up = (rawProg || "").trim().toUpperCase()
    if (up === "GENERAL" || up === "RGN") return "RGN"
    if (up === "MIDWIFERY" || up === "RM") return "RM"
    if (up === "PSYCHIATRIC" || up === "RPN") return "RPN"
    if (up === "COMMUNITY" || up === "CHN") return "CHN"
    return up || "RGN"
  }

  const sortedStudents = [...(data?.students || [])]
    .filter((s) => {
      if (!matchesNormalizedProgram(s.program, program)) return false
      if (levelFilter && String(s.level ?? "") !== levelFilter) return false
      if (installFilter === "installed" && !s.app_installed) return false
      if (installFilter === "not_installed" && s.app_installed) return false
      const qLow = query.trim().toLowerCase()
      if (qLow) {
        const hay = `${s.full_name || ""} ${s.email || ""} ${s.phone_number || ""} ${s.institution || ""} ${s.program || ""}`.toLowerCase()
        if (!hay.includes(qLow)) return false
      }
      return true
    })
    .sort((a, b) => {
    if (studentSort === "most_visits") {
      if ((b.visit_count || 0) !== (a.visit_count || 0)) {
        return (b.visit_count || 0) - (a.visit_count || 0)
      }
    } else if (studentSort === "install_status") {
      if (Number(Boolean(b.app_installed)) !== Number(Boolean(a.app_installed))) {
        return Number(Boolean(b.app_installed)) - Number(Boolean(a.app_installed))
      }
      if ((b.visit_count || 0) !== (a.visit_count || 0)) {
        return (b.visit_count || 0) - (a.visit_count || 0)
      }
    }
    const aTime = new Date(a.last_seen_at || a.last_login || a.date_joined || 0).getTime()
    const bTime = new Date(b.last_seen_at || b.last_login || b.date_joined || 0).getTime()
    return bTime - aTime
  })

  const nowMs = Date.now()
  const dayMs = 24 * 60 * 60 * 1000
  const getEffectiveExpiryMs = (s: ActivityPayload["students"][number]): number => {
    if (s.subscription_expires_at) {
      const parsed = new Date(s.subscription_expires_at).getTime()
      if (!Number.isNaN(parsed)) return parsed
    }
    if (s.date_joined) {
      const joined = new Date(s.date_joined).getTime()
      if (!Number.isNaN(joined)) return joined + 3 * dayMs
    }
    return 0
  }
  const formatExpiryCountdown = (expiryMs: number, isExpired: boolean): string => {
    if (!expiryMs) return isExpired ? "Expired" : "Active"
    const diffMs = Math.abs(expiryMs - nowMs)
    const hours = Math.max(1, Math.round(diffMs / (60 * 60 * 1000)))
    const days = Math.round(diffMs / dayMs)
    if (!isExpired) {
      return hours < 48 ? `Expires in ${hours}h` : `Expires in ${days}d`
    }
    return hours < 48 ? `Expired ${hours}h ago` : `Expired ${days}d ago`
  }

  const paidStudents = sortedStudents.filter((s) => Boolean(s.has_paid))
  const expiringSoonStudents = sortedStudents
    .filter((s) => {
      if (s.has_active_subscription === false) return false
      const exp = getEffectiveExpiryMs(s)
      return exp > nowMs && exp <= nowMs + 7 * dayMs
    })
    .sort((a, b) => getEffectiveExpiryMs(a) - getEffectiveExpiryMs(b))

  const justExpiredStudents = sortedStudents
    .filter((s) => s.has_active_subscription === false && getEffectiveExpiryMs(s) >= nowMs - 7 * dayMs)
    .sort((a, b) => getEffectiveExpiryMs(b) - getEffectiveExpiryMs(a))

  const olderExpiredStudents = sortedStudents
    .filter((s) => s.has_active_subscription === false && getEffectiveExpiryMs(s) < nowMs - 7 * dayMs)
    .sort((a, b) => getEffectiveExpiryMs(b) - getEffectiveExpiryMs(a))

  const expiredStudents = [...justExpiredStudents, ...olderExpiredStudents]
  const orderedExpiryQueue =
    expiryQueueTab === "expiring_soon"
      ? expiringSoonStudents
      : expiryQueueTab === "just_expired"
        ? justExpiredStudents
        : expiryQueueTab === "older_expired"
          ? olderExpiredStudents
          : [...expiringSoonStudents, ...justExpiredStudents, ...olderExpiredStudents]
  const expiredIds = expiredStudents.map((s) => s.id)
  const newbieRescueStudents = sortedStudents.filter((s) => {
    if ((s.visit_count || 0) !== 0 || !s.date_joined) return false
    const ageMs = nowMs - new Date(s.date_joined).getTime()
    return ageMs >= 18 * 60 * 60 * 1000 && ageMs <= 96 * 60 * 60 * 1000
  })

  const effectiveSelectedOnly = selectedOnly && selectedStudentIds.length > 0
  const displayedStudents = sortedStudents.filter((s) => {
    if (effectiveSelectedOnly && !selectedStudentIds.includes(s.id)) return false
    if (zeroVisitsOnly && (s.visit_count || 0) !== 0) return false
    if (paidOnly && !s.has_paid) return false
    if (expiredOnly && s.has_active_subscription !== false) return false
    if (newbieRescueOnly) {
      const ageMs = s.date_joined ? nowMs - new Date(s.date_joined).getTime() : 0
      if ((s.visit_count || 0) !== 0 || ageMs < 18 * 60 * 60 * 1000 || ageMs > 96 * 60 * 60 * 1000) return false
    }
    return true
  })

  const threeDaysAgoMs = Date.now() - 3 * 24 * 60 * 60 * 1000
  const inactive3DaysIds = sortedStudents
    .filter((s) => {
      const rawTs = s.last_seen_at || s.last_login || s.date_joined
      if (!rawTs) return true
      const ts = new Date(rawTs).getTime()
      return Number.isFinite(ts) ? ts < threeDaysAgoMs : true
    })
    .map((s) => s.id)

  const sevenDaysAgoMs = Date.now() - 7 * 24 * 60 * 60 * 1000
  const inactive7DaysIds = sortedStudents
    .filter((s) => {
      const rawTs = s.last_seen_at || s.last_login || s.date_joined
      if (!rawTs) return true
      const ts = new Date(rawTs).getTime()
      return Number.isFinite(ts) ? ts < sevenDaysAgoMs : true
    })
    .map((s) => s.id)

  const zeroVisitIds = sortedStudents
    .filter((s) => (s.visit_count || 0) === 0)
    .map((s) => s.id)

  const [cleaningLog, setCleaningLog] = useState(false)

  async function handleLogCleanup(action: string, id?: number, confirmText?: string) {
    if (confirmText && !window.confirm(confirmText)) return
    setCleaningLog(true)
    try {
      await api.post("/accounts/admin/student-activity/", id ? { action, id } : { action })
      await loadActivity()
    } catch {
      alert("Could not remove log entry. Please try again.")
    } finally {
      setCleaningLog(false)
    }
  }

  function generateTempPassword() {
    const num = Math.floor(1000 + Math.random() * 9000)
    const generated = `Nursify@${num}`
    setResetPwdValue(generated)
    setResetPwdFeedback(null)
  }

  async function handleResetStudentPassword() {
    if (!activeStudent) return
    const pwd = resetPwdValue.trim()
    if (pwd.length < 8) {
      setResetPwdFeedback({ ok: false, text: "Password must be at least 8 characters." })
      return
    }
    setResettingPwd(true)
    setResetPwdFeedback(null)
    try {
      const res = await api.post("/accounts/admin/student-activity/", {
        action: "reset_student_password",
        student_id: activeStudent.id,
        new_password: pwd,
      })
      setResetPwdFeedback({
        ok: true,
        text: res.data?.detail || `Password updated for ${activeStudent.full_name || activeStudent.email}.`,
      })
    } catch (err: any) {
      const status = err?.response?.status
      const serverMsg =
        err?.response?.data?.error ||
        err?.response?.data?.detail ||
        (status ? `Server error (HTTP ${status})` : err?.message)
      setResetPwdFeedback({
        ok: false,
        text: serverMsg || "Could not reset student password.",
      })
    } finally {
      setResettingPwd(false)
    }
  }

  const installRate =
    data && data.total_students > 0 ? Math.round((data.installed_count / data.total_students) * 100) : 0

  function normalizeGhPhoneForWa(rawPhone?: string | null): string {
    if (!rawPhone) return ""
    const digits = String(rawPhone).replace(/\D/g, "")
    if (!digits) return ""
    if (digits.startsWith("0") && digits.length === 10) return "233" + digits.slice(1)
    if (digits.length === 9) return "233" + digits
    return digits
  }

  function applyComposerPreset(
    preset: "first_welcome" | "install_app" | "check_in" | "upgrade_pass" | "ambassador",
    singleFirstName?: string
  ) {
    const nameToken = singleFirstName || "{first_name}"
    const appUrl = "https://nursifygh.vercel.app"
    setMsgFeedback("")
    if (preset === "install_app") {
      setMsgType("FEATURE")
      setMsgTitle(`Install NursifyGH on Your Phone Home Screen, ${nameToken}`)
      setMsgBody(
        `Hi ${nameToken}! Add NursifyGH (${appUrl}) to your phone home screen for instant 1-tap access, offline revision, and lower data usage:\n` +
        `• Android (Chrome): Tap the 3 dots (⋮) at the top right -> "Install app" or "Add to Home screen".\n` +
        `• iPhone (Safari): Tap Share (□↑) at the bottom -> "Add to Home Screen".`
      )
      setMsgActionUrl("/dashboard")
      setMsgActionLabel("Got It")
    } else if (preset === "check_in") {
      setMsgType("EXAM")
      setMsgTitle(`Quick Study Check-In from NursifyGH, ${nameToken}`)
      setMsgBody(
        `Hi ${nameToken}! How is your revision going this week? Jump into the timed CBT Simulator, Pharmacology Dosage Drills, or AI Tutor Photo Solver on NursifyGH (${appUrl}) for 15 minutes today. Reply via Feedback anytime if you need help!`
      )
      setMsgActionUrl("/cbt-simulator")
      setMsgActionLabel("Practice Now")
    } else if (preset === "upgrade_pass") {
      setMsgType("INFO")
      setMsgTitle(`Unlock Full Semester Access on NursifyGH, ${nameToken}`)
      setMsgBody(
        `Hi ${nameToken}! Ready to unlock unlimited access to all 123,500+ past questions, full CBT mock exams, AI Tutor, and NANDA care plans? Activate your 120-day Semester Pass (GHS 80, or from GHS 12) on ${appUrl}/subscribe (MoMo line: 0556025785).`
      )
      setMsgActionUrl("/subscribe")
      setMsgActionLabel("View Pass")
    } else if (preset === "first_welcome") {
      setMsgType("SUCCESS")
      setMsgTitle(`Welcome to NursifyGH, ${nameToken} - Start Your First Practice Session!`)
      setMsgBody(
        `Hi ${nameToken}! Welcome to NursifyGH (${appUrl}) - we noticed you registered and haven't opened a study tool yet. Try taking your first 10-question practice quiz, testing the 60-question CBT Simulator, or snapping any past question photo in the AI Tutor today, and tap "Install App" so it opens right from your phone home screen!`
      )
      setMsgActionUrl("/courses")
      setMsgActionLabel("Start First Quiz")
    } else {
      setMsgType("SUCCESS")
      setMsgTitle(`Earn Up to GHS 16.00 Per Classmate on NursifyGH, ${nameToken}`)
      setMsgBody(
        `Hi ${nameToken}! Join the NursifyGH Campus Ambassador Program right inside your dashboard (${appUrl}/ambassador). Share your personal referral code with classmates and earn GHS 2.50 (Sprint), GHS 6.00 (Monthly), or GHS 16.00 (Semester Pass) per paid student!`
      )
      setMsgActionUrl("/ambassador")
      setMsgActionLabel("Open Ambassador Hub")
    }
  }

  useEffect(() => {
    if (!data?.students?.length) return
    try {
      const params = new URLSearchParams(location.search || window.location.search)
      if (params.get("filter") === "paid") {
        setZeroVisitsOnly(false)
        setExpiredOnly(false)
        setPaidOnly(true)
        window.history.replaceState({}, "", window.location.pathname)
        return
      }
      if (params.get("filter") === "expired") {
        setZeroVisitsOnly(false)
        setPaidOnly(false)
        setExpiredOnly(true)
        window.history.replaceState({}, "", window.location.pathname)
        window.setTimeout(() => {
          const el = document.getElementById("expired-users-card")
          if (el) el.scrollIntoView({ behavior: "smooth", block: "start" })
        }, 120)
        return
      }
      const targetIdRaw = params.get("student_id")
      if (!targetIdRaw) return
      const targetId = Number(targetIdRaw)
      const shouldFocusPwd = params.get("focus") === "password"
      const match = data.students.find((s) => s.id === targetId)
      if (match) {
        window.history.replaceState({}, "", window.location.pathname)
        setFocusPasswordCard(shouldFocusPwd)
        openStudentDrilldown(match)
      }
    } catch {
      // ignore
    }
  }, [data?.students, location.search])

  useEffect(() => {
    if (!activeStudent || !focusPasswordCard) return
    const timer = window.setTimeout(() => {
      const cardEl = document.getElementById("reset-student-password-card")
      if (cardEl) {
        cardEl.scrollIntoView({ behavior: "smooth", block: "center" })
        const inp = cardEl.parentElement?.querySelector("input") || cardEl.querySelector("input")
        if (inp) inp.focus()
      }
      setFocusPasswordCard(false)
    }, 120)
    return () => window.clearTimeout(timer)
  }, [activeStudent, focusPasswordCard])

  async function handleToggleStudentInstall(st: ActivityPayload["students"][number]) {
    setTogglingInstall(true)
    setMsgFeedback("")
    try {
      const res = await api.post("/accounts/admin/student-activity/", {
        action: "toggle_install_status",
        student_id: st.id,
      })
      const nextInstalled = Boolean(res.data?.app_installed)
      const nextAt = res.data?.app_installed_at || null
      const nextPlatform = res.data?.app_install_platform || ""
      setActiveStudent((prev) =>
        prev && prev.id === st.id
          ? {
              ...prev,
              app_installed: nextInstalled,
              app_installed_at: nextAt,
              app_install_platform: nextPlatform,
            }
          : prev
      )
      setMsgFeedback(
        nextInstalled
          ? `Marked ${st.full_name || st.email} as App Installed.`
          : `Reset ${st.full_name || st.email} to Browser-Only (Not Installed).`
      )
      await loadActivity(program, query, installFilter)
    } catch {
      setMsgFeedback("Could not update app install status.")
    } finally {
      setTogglingInstall(false)
    }
  }

  async function openStudentDrilldown(st: ActivityPayload["students"][number]) {
    setActiveStudent(st)
    setStudentDetail(null)
    setMsgFeedback("")
    const firstName = (st.full_name || "Student").trim().split(/\s+/)[0] || "Student"
    const initialPreset =
      (st.visit_count || 0) === 0 ? "first_welcome" : st.app_installed ? "check_in" : "install_app"
    applyComposerPreset(initialPreset, firstName)
    setLoadingDetail(true)
    try {
      const res = await api.get("/accounts/admin/student-activity/", {
        params: { student_id: st.id },
      })
      setStudentDetail(res.data?.student_detail || null)
    } catch {
      setStudentDetail(null)
    } finally {
      setLoadingDetail(false)
    }
  }

  function openBulkComposer() {
    if (selectedStudentIds.length === 0) return
    const selectedObjs = sortedStudents.filter((s) => selectedStudentIds.includes(s.id))
    const mostlyZeroVisits =
      selectedObjs.length > 0 && selectedObjs.filter((s) => (s.visit_count || 0) === 0).length >= selectedObjs.length / 2
    const mostlyUninstalled =
      selectedObjs.length > 0 && selectedObjs.filter((s) => !s.app_installed).length >= selectedObjs.length / 2
    applyComposerPreset(mostlyZeroVisits ? "first_welcome" : mostlyUninstalled ? "install_app" : "check_in")
    setBulkModalOpen(true)
  }

  async function sendInAppMessage(mode: "single" | "bulk") {
    if (!msgTitle.trim() || !msgBody.trim()) {
      setMsgFeedback("Please enter both a title and a message.")
      return
    }
    setSendingMsg(true)
    setMsgFeedback("")
    try {
      if (mode === "single" && activeStudent) {
        await api.post("/accounts/admin/notifications-action/", {
          action: "send_personal",
          email: activeStudent.email,
          title: msgTitle.trim(),
          message: msgBody.trim(),
          notification_type: msgType,
          action_url: msgActionUrl.trim(),
          action_label: msgActionLabel.trim(),
        })
        setMsgFeedback(`In-app notification delivered to ${activeStudent.full_name || activeStudent.email}!`)
      } else if (mode === "bulk" && selectedStudentIds.length > 0) {
        const res = await api.post("/accounts/admin/notifications-action/", {
          action: "send_bulk_personal",
          user_ids: selectedStudentIds,
          title: msgTitle.trim(),
          message: msgBody.trim(),
          notification_type: msgType,
          action_url: msgActionUrl.trim(),
          action_label: msgActionLabel.trim(),
        })
        const count = res.data?.sent_count ?? selectedStudentIds.length
        setMsgFeedback(`In-app notification delivered to ${count} selected student(s)!`)
      }
    } catch (err: any) {
      setMsgFeedback(err?.response?.data?.error || "Could not send notification. Please try again.")
    } finally {
      setSendingMsg(false)
    }
  }

  function toggleStudentSelect(id: number) {
    setSelectedStudentIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
  }

  function copySelectedContacts(kind: "phones" | "emails") {
    const chosen = sortedStudents.filter((s) => selectedStudentIds.includes(s.id))
    const list = Array.from(
      new Set(
        chosen
          .map((s) => (kind === "phones" ? s.phone_number : s.email).trim())
          .filter(Boolean)
      )
    )
    if (list.length === 0) {
      alert(`No ${kind} available for the selected students.`)
      return
    }
    navigator.clipboard.writeText(list.join(", "))
    alert(`Copied ${list.length} ${kind} to clipboard!`)
  }

  function exportActivityCsv() {
    if (!data?.students?.length) return
    const esc = (val: unknown) => `"${String(val ?? "").replace(/"/g, '""')}"`
    const headers = [
      "Full Name",
      "Email",
      "Phone",
      "Program",
      "Level",
      "Institution",
      "App Installed",
      "Device Platform",
      "Installed At",
      "Most Visited Feature",
      "Total Page Visits",
      "Last Active",
    ]
    const rows = sortedStudents.map((st) => [
      st.full_name,
      st.email,
      st.phone_number,
      st.program,
      st.level || "",
      st.institution,
      st.app_installed ? "INSTALLED" : "BROWSER_ONLY",
      st.app_install_platform,
      st.app_installed_at || "",
      st.top_feature,
      st.visit_count,
      st.last_seen_at || st.last_login || "",
    ])
    const csv = [headers.map(esc).join(","), ...rows.map((r) => r.map(esc).join(","))].join("\n")
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `nursifygh_app_installs_activity_${new Date().toISOString().slice(0, 10)}.csv`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <AppShell>
      <div className="max-w-7xl mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">App Installs, Feature Usage &amp; Student Activity</h1>
            <p className="text-sm text-slate-600">
              See who installed the NursifyGH app on their phone, which features students visit most, and live student activity.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <Link to="/admin-control" className="px-3 py-2 text-sm font-semibold rounded-lg bg-brand-700 text-white hover:bg-brand-800">
              Control Center
            </Link>
            <Link to="/admin-commissions" className="px-3 py-2 text-sm font-medium rounded-lg border border-slate-300 hover:bg-slate-50">
              Commissions &amp; Payouts
            </Link>
            <Link to="/admin-notifications" className="px-3 py-2 text-sm font-medium rounded-lg border border-slate-300 hover:bg-slate-50">
              Notifications &amp; Feedback
            </Link>
            {data && data.students.length > 0 && (
              <button
                type="button"
                onClick={exportActivityCsv}
                className="px-3 py-2 text-sm font-semibold rounded-lg border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
              >
                Export CSV
              </button>
            )}
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault()
            loadActivity(program, query, installFilter)
          }}
          className="flex flex-wrap gap-3 bg-white p-4 rounded-xl border border-slate-200"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search name, email, phone, or school..."
            className="flex-1 min-w-[220px] px-3 py-2 border border-slate-300 rounded-lg text-sm"
          />
          <select
            value={installFilter}
            onChange={(e) => {
              const val = e.target.value as "" | "installed" | "not_installed"
              setInstallFilter(val)
              loadActivity(program, query, val)
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white font-medium"
          >
            <option value="">All App Install Statuses</option>
            <option value="installed">App Installed on Phone</option>
            <option value="not_installed">Not Installed (Browser Only)</option>
          </select>
          <select
            value={program}
            onChange={(e) => {
              const val = e.target.value
              setProgram(val)
              loadActivity(val, query, installFilter)
            }}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white"
          >
            <option value="">All Programs</option>
            <option value="GENERAL">RGN (General)</option>
            <option value="MIDWIFERY">RM (Midwifery)</option>
            <option value="PSYCHIATRIC">RPN (Psychiatric)</option>
            <option value="COMMUNITY">CHN (Community Health)</option>
            <option value="NAC">NAC (Nurse Assistant Clinical)</option>
            <option value="NAP">NAP (Nurse Assistant Preventive)</option>
          </select>
          <select
            value={levelFilter}
            onChange={(e) => setLevelFilter(e.target.value)}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm bg-white font-medium"
          >
            <option value="">All Levels</option>
            <option value="100">Level 100</option>
            <option value="200">Level 200</option>
            <option value="300">Level 300</option>
            <option value="400">Level 400</option>
          </select>
          <button type="submit" className="px-4 py-2 bg-brand-700 text-white rounded-lg text-sm font-semibold">
            Filter
          </button>
          {(query.trim() || program || levelFilter || installFilter || zeroVisitsOnly || paidOnly || expiredOnly || newbieRescueOnly || selectedOnly) && (
            <button
              type="button"
              onClick={() => {
                setQuery("")
                setProgram("")
                setLevelFilter("")
                setInstallFilter("")
                setNewbieRescueOnly(false)
                setZeroVisitsOnly(false)
                setPaidOnly(false)
                setExpiredOnly(false)
                setSelectedOnly(false)
                loadActivity("", "", "")
              }}
              className="px-3.5 py-2 border border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100 rounded-lg text-sm font-semibold transition-colors"
            >
              Reset Filters
            </button>
          )}
        </form>

        {error && <div className="p-4 rounded-lg bg-red-50 text-red-700 text-sm">{error}</div>}
        {loading && !data ? (
          <div className="p-6 text-sm text-slate-500">Loading student activity &amp; install stats...</div>
        ) : data ? (
          <>
            {/* Autonomous Platform Supervisor (Hands-Off Autopilot Mode) */}
            <div className="rounded-xl border border-indigo-300 bg-gradient-to-r from-slate-950 via-indigo-950 to-slate-900 p-4 text-white shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-indigo-500/30 border border-indigo-400/50 px-2 py-0.5 text-[10px] font-black uppercase tracking-wider text-indigo-200">
                      24/7 Autonomous Supervisor
                    </span>
                    <span className="text-sm font-extrabold text-white">
                      Hands-Off Student Care &amp; Conversion Engine
                    </span>
                  </div>
                  <p className="text-xs text-indigo-200 mt-0.5">
                    Self-running 24/7 background supervisor: rescues 0-visit newbies, recovers abandoned MoMo checkouts, alerts expiring trials (&le;24h), wins back expired users, and recruits top learners as Ambassadors even while you sleep.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      const next = !autopilotEnabled
                      setAutopilotEnabled(next)
                      try {
                        localStorage.setItem("nursify_autopilot_enabled_v1", String(next))
                      } catch {}
                    }}
                    className={`rounded-lg px-3 py-1.5 text-xs font-extrabold border transition-colors ${
                      autopilotEnabled
                        ? "bg-emerald-500 text-slate-950 border-emerald-400"
                        : "bg-white/10 text-slate-200 border-white/20"
                    }`}
                  >
                    {autopilotEnabled ? "Autopilot: ON ✓" : "Autopilot: OFF"}
                  </button>
                  <button
                    type="button"
                    disabled={runningSupervisor}
                    onClick={() => triggerAutonomousSupervisor(false)}
                    className="rounded-lg bg-indigo-500 hover:bg-indigo-400 disabled:opacity-50 px-3 py-1.5 text-xs font-extrabold text-white"
                  >
                    {runningSupervisor ? "Running Sweep..." : "Run Auto-Sweep Now ⚡"}
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                <div className="rounded-lg bg-white/10 border border-white/10 px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-indigo-200">Portal &amp; Auth</span>
                  <span className="font-extrabold text-emerald-300">ONLINE</span>
                </div>
                <div className="rounded-lg bg-white/10 border border-white/10 px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-indigo-200">AI Tutor &amp; Packs</span>
                  <span className="font-extrabold text-emerald-300">ACTIVE</span>
                </div>
                <div className="rounded-lg bg-white/10 border border-white/10 px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-indigo-200">Pass Countdowns</span>
                  <span className="font-extrabold text-emerald-300">ARMED</span>
                </div>
                <div className="rounded-lg bg-white/10 border border-white/10 px-2.5 py-1.5 flex items-center justify-between">
                  <span className="text-indigo-200">Outreach Sync</span>
                  <span className="font-extrabold text-emerald-300">{followedUpIds.length} Synced</span>
                </div>
              </div>

              {(data.pending_payments_count ?? 0) > 0 && (
                <div className="rounded-lg bg-amber-400 text-slate-950 px-3 py-2 text-xs font-extrabold flex flex-wrap items-center justify-between gap-2">
                  <span>
                    💰 {data.pending_payments_count} MoMo Payment{(data.pending_payments_count ?? 0) === 1 ? "" : "s"} Waiting for 1-Tap Approval
                  </span>
                  <Link to="/admin-commissions" className="rounded-md bg-slate-950 text-white px-2.5 py-1 text-[11px] font-extrabold">
                    Approve Now →
                  </Link>
                </div>
              )}

              {(() => {
                const readyWaQueue = (data.whatsapp_autopilot_queue || []).filter(
                  (item) => !followedUpIds.includes(item.id) && Boolean(normalizeGhPhoneForWa(item.phone_number))
                )
                const nextLead = readyWaQueue[0]
                const nextWaUrl = nextLead
                  ? `https://wa.me/${normalizeGhPhoneForWa(nextLead.phone_number)}?text=${encodeURIComponent(nextLead.wa_message)}`
                  : ""
                const founderSummaryText =
                  `NURSIFYGH FOUNDER STATUS (${new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short" })})\n` +
                  `• Total Students: ${data.total_students} (${data.installed_count} app installed)\n` +
                  `• Logged In Today: ${data.logged_in_today_count ?? 0}\n` +
                  `• Study Packs Today: ${data.study_pack_tracker?.today_packs ?? 0}\n` +
                  `• Pending MoMo Approvals: ${data.pending_payments_count ?? 0}\n` +
                  `• Ready WhatsApp Leads: ${readyWaQueue.length}`
                return (
                  <div className="rounded-xl bg-emerald-950/70 border border-emerald-400/30 p-3 space-y-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <div className="text-xs font-extrabold text-emerald-200">
                          100% Free WhatsApp Auto-Queue ({readyWaQueue.length} Pre-Written &amp; Ready)
                        </div>
                        <div className="text-[11px] text-emerald-100/80">
                          Supervisor auto-detected your hottest leads &amp; wrote their messages. Tap once to open WhatsApp &amp; auto-tick.
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {nextLead && nextWaUrl && (
                          <a
                            href={nextWaUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => markFollowedUp(nextLead.id, `WhatsApp Auto-Queue (${nextLead.cohort_tag})`)}
                            className="rounded-lg bg-emerald-400 hover:bg-emerald-300 px-3 py-1.5 text-xs font-black text-slate-950 shadow-xs"
                          >
                            Send Next ({(nextLead.full_name || "Student").split(/\s+/)[0]}) ⚡
                          </a>
                        )}
                        <a
                          href={`https://wa.me/?text=${encodeURIComponent(founderSummaryText)}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="rounded-lg border border-emerald-400/40 bg-white/10 hover:bg-white/20 px-2.5 py-1.5 text-[11px] font-bold text-emerald-100"
                        >
                          Report to My WhatsApp ↗
                        </a>
                        {readyWaQueue.length > 0 && (
                          <button
                            type="button"
                            onClick={() => setWaQueueExpanded((v) => !v)}
                            className="rounded-lg border border-white/20 px-2 py-1.5 text-[11px] font-bold text-white"
                          >
                            {waQueueExpanded ? "Hide" : `Show (${readyWaQueue.length})`}
                          </button>
                        )}
                      </div>
                    </div>

                    {waQueueExpanded && readyWaQueue.length > 0 && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                        {readyWaQueue.slice(0, 6).map((lead) => {
                          const href = `https://wa.me/${normalizeGhPhoneForWa(lead.phone_number)}?text=${encodeURIComponent(lead.wa_message)}`
                          return (
                            <div
                              key={lead.id}
                              className="rounded-lg bg-slate-950/80 border border-white/10 p-2.5 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <div className="text-xs font-extrabold text-white truncate">{lead.full_name}</div>
                                <div className="text-[10px] text-emerald-300 font-bold">
                                  {lead.cohort_label} · {formatProgramShort(lead.program)} L{lead.level || 100}
                                </div>
                              </div>
                              <div className="flex items-center gap-1 shrink-0">
                                <a
                                  href={href}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  onClick={() => markFollowedUp(lead.id, `WhatsApp Auto-Queue (${lead.cohort_tag})`)}
                                  className="rounded-md bg-emerald-500 hover:bg-emerald-400 px-2.5 py-1 text-[11px] font-extrabold text-slate-950"
                                >
                                  WhatsApp ↗
                                </a>
                                <button
                                  type="button"
                                  onClick={() => markFollowedUp(lead.id, "Skipped / Already Sent")}
                                  title="Mark already contacted"
                                  className="rounded-md border border-white/20 px-1.5 py-1 text-[10px] font-bold text-slate-300 hover:bg-white/10"
                                >
                                  ✓
                                </button>
                              </div>
                            </div>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })()}

              {(data.supervisor_shift_logs || []).length > 0 && (
                <div className="rounded-lg bg-white/5 border border-white/10 p-2.5 space-y-1">
                  <div className="text-[10px] font-extrabold uppercase tracking-wider text-indigo-300">
                    While You Were Away — Autonomous Shift Log
                  </div>
                  {(data.supervisor_shift_logs || []).slice(0, 3).map((sl) => (
                    <div key={sl.id} className="text-[11px] text-slate-200 flex items-center justify-between gap-2">
                      <span className="truncate">{sl.summary}</span>
                      <span className="shrink-0 text-[10px] text-indigo-300">
                        {new Date(sl.created_at).toLocaleString("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                      </span>
                    </div>
                  ))}
                </div>
              )}

              {supervisorReport && (
                <div className="rounded-lg bg-emerald-500/20 border border-emerald-400/40 px-3 py-2 text-xs text-emerald-100 flex flex-wrap items-center justify-between gap-2">
                  <span>
                    <strong>Auto-Sweep Complete ({supervisorReport.ran_at}):</strong> Sent <strong>{supervisorReport.total_automated}</strong> automated in-app alerts ({supervisorReport.newbies_rescued} newbie rescues, {supervisorReport.expiry_alerts_sent} 24h expiry alerts, {supervisorReport.winbacks_sent} win-backs, {supervisorReport.install_nudges_sent} app install nudges).
                  </span>
                  {supervisorReport.pending_payments > 0 && (
                    <Link to="/admin-commissions" className="underline font-extrabold text-amber-200">
                      {supervisorReport.pending_payments} Pending MoMo →
                    </Link>
                  )}
                </div>
              )}
            </div>

            {/* Solo-Admin Morning Command Strip */}
            <div className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className="font-extrabold uppercase tracking-wider text-slate-500 mr-1">Solo Daily Queue:</span>
                <a
                  href="#expired-users-card"
                  onClick={() => setExpiryQueueTab("expiring_soon")}
                  className="rounded-lg bg-amber-100 hover:bg-amber-200 text-amber-950 px-2.5 py-1.5 font-extrabold transition-colors"
                >
                  ⏳ Expiring Soon ({expiringSoonStudents.length})
                </a>
                <a
                  href="#expired-users-card"
                  onClick={() => setExpiryQueueTab("just_expired")}
                  className="rounded-lg bg-rose-100 hover:bg-rose-200 text-rose-950 px-2.5 py-1.5 font-extrabold transition-colors"
                >
                  🔥 Just Expired 7d ({justExpiredStudents.length})
                </a>
                <button
                  type="button"
                  onClick={() => {
                    setExpiredOnly(false)
                    setPaidOnly(false)
                    setZeroVisitsOnly(false)
                    setNewbieRescueOnly((v) => !v)
                  }}
                  className={`rounded-lg px-2.5 py-1.5 font-extrabold transition-colors ${
                    newbieRescueOnly
                      ? "bg-purple-800 text-white"
                      : "bg-purple-100 hover:bg-purple-200 text-purple-950"
                  }`}
                >
                  🆘 0-Visit Newbies ({newbieRescueStudents.length})
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    const todayLabel = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
                    const digest =
                      `NURSIFYGH SOLO ADMIN DIGEST (${todayLabel})\n` +
                      `• Total Students: ${data.total_students} (App Installed: ${data.installed_count})\n` +
                      `• Active Right Now: ${(data.online_now || []).length} | Logged In Today: ${data.logged_in_today_count ?? 0}\n` +
                      `• Study Packs Generated: ${data.study_pack_tracker?.today_packs ?? 0} today (${data.study_pack_tracker?.total_packs ?? 0} total)\n` +
                      `• Expiring Soon (≤7d): ${expiringSoonStudents.length} | Just Expired (7d): ${justExpiredStudents.length}\n` +
                      `• 0-Visit Newbies (1–4d): ${newbieRescueStudents.length}`
                    navigator.clipboard.writeText(digest)
                    alert("Copied Today's Solo Admin Digest to clipboard!")
                  }}
                  className="rounded-lg border border-slate-300 bg-slate-100 hover:bg-slate-200 text-slate-900 px-3 py-1.5 font-extrabold"
                >
                  Copy Daily Digest
                </button>
                <Link
                  to="/admin-commissions"
                  className="rounded-lg bg-emerald-700 hover:bg-emerald-800 text-white px-3 py-1.5 font-extrabold"
                >
                  MoMo Approvals &amp; Payouts →
                </Link>
              </div>
            </div>

            {/* Live Active Members Alert Banner */}
            <div className="rounded-xl border border-emerald-300 bg-gradient-to-r from-emerald-950 via-emerald-900 to-teal-900 p-4 text-white shadow-sm space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-3 w-3">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-400" />
                  </span>
                  <div>
                    <div className="text-sm font-extrabold">
                      {(data.online_now || []).length} Active Member{(data.online_now || []).length === 1 ? "" : "s"} Accessing NursifyGH Right Now
                    </div>
                    <div className="text-xs text-emerald-200">
                      {data.logged_in_today_count ?? 0} member{(data.logged_in_today_count ?? 0) === 1 ? "" : "s"} logged in today · Auto-refreshing every 20s
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLiveSoundEnabled((v) => !v)}
                    className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition-colors ${
                      liveSoundEnabled
                        ? "border-emerald-400/50 bg-emerald-500/20 text-emerald-100"
                        : "border-white/20 bg-white/10 text-slate-300"
                    }`}
                  >
                    {liveSoundEnabled ? "Login Alert Chime: ON" : "Login Alert Chime: OFF"}
                  </button>
                  <button
                    type="button"
                    onClick={() => loadActivity(program, query, installFilter)}
                    className="rounded-lg bg-white/15 hover:bg-white/25 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    Refresh Now
                  </button>
                  <a
                    href="#live-activity-log"
                    className="rounded-lg bg-emerald-400 hover:bg-emerald-300 px-2.5 py-1 text-[11px] font-extrabold text-slate-950"
                  >
                    Live Visits ↓
                  </a>
                  <a
                    href="#feature-popularity-card"
                    className="rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 px-2.5 py-1 text-[11px] font-bold text-white"
                  >
                    Feature Usage ↓
                  </a>
                </div>
              </div>

              {liveAlertBanner && (
                <div className="flex items-center justify-between gap-2 rounded-lg bg-amber-400/20 border border-amber-300/50 px-3 py-2 text-xs font-bold text-amber-100">
                  <span>{liveAlertBanner}</span>
                  <button
                    type="button"
                    onClick={() => setLiveAlertBanner(null)}
                    className="rounded px-1.5 py-0.5 text-amber-200 hover:bg-amber-400/20"
                  >
                    ✕
                  </button>
                </div>
              )}

              {(data.online_now || []).length === 0 ? (
                <p className="text-xs text-emerald-200/80">
                  No student session pinged in the last 5 minutes. You will see an instant alert here as soon as a member logs in.
                </p>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
                  {(data.online_now || []).map((ou) => {
                    const matched = data.students.find((s) => s.id === ou.id)
                    const firstName = (ou.full_name || "Student").trim().split(/\s+/)[0] || "Student"
                    const waPhone = normalizeGhPhoneForWa(ou.phone_number)
                    const quickWaText = `Hi ${firstName}! Saw you revising on NursifyGH right now - hope your study session is going smoothly! Let me know if you need any help.`
                    return (
                      <div
                        key={ou.id}
                        role="button"
                        tabIndex={0}
                        onClick={() => matched && openStudentDrilldown(matched)}
                        onKeyDown={(e) => {
                          if ((e.key === "Enter" || e.key === " ") && matched) {
                            e.preventDefault()
                            openStudentDrilldown(matched)
                          }
                        }}
                        className="cursor-pointer text-left rounded-lg bg-white/10 hover:bg-white/20 border border-white/15 p-2.5 transition-colors"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-white truncate">{ou.full_name}</span>
                          <span className="shrink-0 rounded-full bg-emerald-400/25 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                            {ou.program || "RGN"} {ou.level ? `L${ou.level}` : ""}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 mt-1">
                          <div className="text-[11px] text-emerald-100 truncate">
                            Using: <strong>{ou.current_feature || "Active"}</strong>
                          </div>
                          {waPhone && (
                            <a
                              href={`https://wa.me/${waPhone}?text=${encodeURIComponent(quickWaText)}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={(e) => { e.stopPropagation(); markFollowedUp(ou.id, "WhatsApp Live") }}
                              className="shrink-0 rounded bg-emerald-500 hover:bg-emerald-400 px-2 py-0.5 text-[10px] font-extrabold text-slate-950"
                            >
                              WhatsApp ↗
                            </a>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Top KPI Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <div className="text-xs font-medium text-slate-500 uppercase">Registered Students</div>
                <div className="text-2xl font-bold text-slate-900 mt-1">{data.total_students}</div>
                <div className="text-xs text-slate-500 mt-0.5">Showing {data.filtered_students_count} matching</div>
              </div>
              <button
                type="button"
                onClick={() => {
                  const next = installFilter === "installed" ? "" : "installed"
                  setInstallFilter(next)
                  loadActivity(program, query, next)
                }}
                className={`text-left bg-white p-4 rounded-xl border transition-all ${
                  installFilter === "installed" ? "border-emerald-600 ring-2 ring-emerald-200" : "border-slate-200 hover:border-emerald-400"
                }`}
              >
                <div className="text-xs font-medium text-emerald-700 uppercase">App Installed (Home Screen)</div>
                <div className="text-2xl font-bold text-emerald-700 mt-1">
                  {data.installed_count} <span className="text-sm font-semibold text-slate-500">({installRate}%)</span>
                </div>
                <div className="text-xs text-slate-500 mt-0.5">Click to filter installed users</div>
              </button>
              <div
                role="button"
                tabIndex={0}
                onClick={() => {
                  const next = installFilter === "not_installed" ? "" : "not_installed"
                  setInstallFilter(next)
                  loadActivity(program, query, next)
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault()
                    const next = installFilter === "not_installed" ? "" : "not_installed"
                    setInstallFilter(next)
                    loadActivity(program, query, next)
                  }
                }}
                className={`cursor-pointer text-left bg-white p-4 rounded-xl border transition-all ${
                  installFilter === "not_installed" ? "border-amber-600 ring-2 ring-amber-200" : "border-slate-200 hover:border-amber-400"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="text-xs font-medium text-amber-800 uppercase">Not Installed (Browser Only)</div>
                  {data.not_installed_count > 0 && (
                    <Link
                      to="/admin-commissions?outreach=not_installed"
                      onClick={(e) => e.stopPropagation()}
                      className="rounded-md bg-amber-100 hover:bg-amber-200 px-2 py-0.5 text-[10px] font-extrabold text-amber-950"
                    >
                      Outreach →
                    </Link>
                  )}
                </div>
                <div className="text-2xl font-bold text-amber-700 mt-1">{data.not_installed_count}</div>
                <div className="text-xs text-slate-500 mt-0.5">Click to filter browser-only users</div>
              </div>
              <div className="bg-white p-4 rounded-xl border border-slate-200">
                <div className="text-xs font-medium text-slate-500 uppercase">Top Visited Feature</div>
                <div className="text-lg font-bold text-brand-800 mt-1 truncate">
                  {leaderboard[0]?.feature_label || "Tracking active"}
                </div>
                <div className="text-xs text-slate-500 mt-0.5">
                  {leaderboard[0] ? `${leaderboard[0].total_visits} visits · ${leaderboard[0].unique_students} students` : "Visits log as students browse"}
                </div>
              </div>
            </div>

            {/* New Features & Clinical Tools Adoption Tracker */}
            <div className="bg-white rounded-xl border border-teal-200 overflow-hidden shadow-xs">
              <div className="px-4 py-3.5 border-b border-teal-100 bg-teal-50/70 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-teal-950">New Features &amp; Clinical Tools Tracker</span>
                  <p className="text-xs text-teal-800">
                    Live student usage across Voice AI Oral Viva, Ward Language Bridge, Unfolding Cases, Snap-to-Study-Pack, AI Tutor &amp; Free Practice.
                  </p>
                </div>
                <span className="rounded-lg bg-teal-900 text-white px-2.5 py-1 text-xs font-extrabold">
                  {(data.new_features_tracker || []).reduce((acc, item) => acc + (item.total_uses || 0), 0)} Total Feature Uses
                </span>
              </div>
              <div className="p-3.5 sm:p-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {(data.new_features_tracker || []).map((nf) => (
                  <div
                    key={nf.feature_key}
                    className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 flex flex-col justify-between gap-2"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-900 flex items-center gap-1.5">
                          <span>{nf.icon}</span>
                          <span className="truncate">{nf.label}</span>
                        </div>
                        <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2">{nf.description}</p>
                      </div>
                      {nf.today_uses > 0 && (
                        <span className="shrink-0 rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-extrabold">
                          +{nf.today_uses} today
                        </span>
                      )}
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-slate-200/80 text-[11px]">
                      <span className="font-extrabold text-slate-900">{nf.total_uses} uses</span>
                      <span className="font-semibold text-teal-700">{nf.unique_students} students</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Snap-to-Study-Pack Tracker */}
            <div className="bg-white rounded-xl border border-purple-200 overflow-hidden shadow-xs">
              <div className="px-4 py-3.5 border-b border-purple-100 bg-purple-50/60 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-purple-950">Snap-to-Study-Pack Tracker</span>
                  <p className="text-xs text-purple-800">
                    Tracks students converting lecture slides, PDFs, and question photos into AI Study Packs.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs font-extrabold">
                  <span className="rounded-lg bg-purple-900 text-white px-2.5 py-1">
                    {data.study_pack_tracker?.total_packs ?? 0} Total Packs
                  </span>
                  <span className="rounded-lg bg-emerald-100 text-emerald-900 px-2.5 py-1">
                    {data.study_pack_tracker?.today_packs ?? 0} Today
                  </span>
                  <span className="rounded-lg bg-slate-100 text-slate-800 px-2.5 py-1">
                    {data.study_pack_tracker?.unique_students ?? 0} Students
                  </span>
                </div>
              </div>

              {(data.study_pack_tracker?.total_packs ?? 0) === 0 ? (
                <div className="p-4 text-xs text-slate-500">
                  No Snap-to-Study-Pack generations recorded yet. New packs generated by students will appear here automatically.
                </div>
              ) : (
                <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-slate-100">
                  <div className="p-4 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Top Study Pack Creators</div>
                    <div className="space-y-1.5">
                      {(data.study_pack_tracker?.top_users || []).map((tu) => {
                        const matched = data.students.find((s) => s.id === tu.user_id)
                        return (
                          <button
                            key={tu.user_id}
                            type="button"
                            onClick={() => matched && openStudentDrilldown(matched)}
                            className="w-full flex items-center justify-between gap-2 rounded-lg border border-slate-200 hover:border-purple-300 hover:bg-purple-50/40 px-3 py-2 text-left transition-colors"
                          >
                            <div className="min-w-0">
                              <div className="text-xs font-bold text-slate-900 truncate">{tu.full_name}</div>
                              <div className="text-[11px] text-slate-500">
                                {tu.program || "RGN"} · Level {tu.level || 100}
                              </div>
                            </div>
                            <span className="shrink-0 rounded-full bg-purple-100 px-2.5 py-0.5 text-xs font-extrabold text-purple-900">
                              {tu.packs_count} pack{tu.packs_count === 1 ? "" : "s"}
                            </span>
                          </button>
                        )
                      })}
                    </div>
                  </div>
                  <div className="p-4 space-y-2">
                    <div className="text-xs font-bold uppercase tracking-wider text-slate-500">Recent Study Packs Generated</div>
                    <div className="space-y-1.5 max-h-64 overflow-y-auto pr-1">
                      {(data.study_pack_tracker?.recent_packs || []).map((rp) => (
                        <div key={rp.id} className="rounded-lg bg-slate-50 border border-slate-200/80 px-3 py-2">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-bold text-slate-900 truncate">{rp.user_name}</span>
                            <span className="text-[10px] font-semibold text-slate-500 shrink-0">
                              {rp.program || "RGN"} {rp.level ? `L${rp.level}` : ""}
                            </span>
                          </div>
                          <div className="text-[11px] text-purple-900 font-medium mt-0.5 truncate">{rp.summary}</div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Most Visited Features Leaderboard */}
            <div id="feature-popularity-card" className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-slate-900">Where Students Visit Most (Feature Popularity)</span>
                  <p className="text-xs text-slate-500">
                    Ranked by total student visits and unique learners across NursifyGH tools.
                  </p>
                </div>
                <span className="text-xs font-semibold text-slate-600">
                  {leaderboard.reduce((acc, item) => acc + item.total_visits, 0)} total tracked visits
                </span>
              </div>
              {leaderboard.length === 0 ? (
                <div className="p-5 text-sm text-slate-500">
                  No feature visits logged yet - as students open Quizzes, CBT Simulator, AI Tutor, Care Plans, or Clinicals, their visits appear here automatically.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {leaderboard.map((item, idx) => {
                    const pct = Math.max(Math.round((item.total_visits / maxFeatureVisits) * 100), 4)
                    return (
                      <div key={item.feature_key} className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-700">
                              {idx + 1}
                            </span>
                            <span className="font-semibold text-sm text-slate-900">{item.feature_label}</span>
                            <span className="text-xs text-slate-500">
                              ({item.unique_students} {item.unique_students === 1 ? "student" : "students"})
                            </span>
                          </div>
                          <div className="h-2 w-full max-w-xl bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-brand-700 rounded-full transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-xs shrink-0">
                          <span className="font-extrabold text-slate-900">{item.total_visits} visits</span>
                          <span className="text-slate-500">
                            Last: {item.last_visited_at ? new Date(item.last_visited_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "-"}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>

            {/* Ordered Expiring & Expired Priority Queue */}
            {(expiringSoonStudents.length > 0 || expiredStudents.length > 0) && (() => {
              const visibleExpiryQueue = hideContacted
                ? orderedExpiryQueue.filter((s) => !followedUpIds.includes(s.id))
                : orderedExpiryQueue
              const contactedInQueueCount = orderedExpiryQueue.filter((s) => followedUpIds.includes(s.id)).length
              return (
                <div id="expired-users-card" className="bg-white rounded-xl border border-amber-200 overflow-hidden shadow-2xs">
                  <div className="px-4 py-3.5 bg-amber-50/70 border-b border-amber-200 flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-bold text-slate-900">
                          Expiring &amp; Expired Priority Queue ({visibleExpiryQueue.length} pending{contactedInQueueCount > 0 ? ` · ${contactedInQueueCount} contacted` : ""})
                        </span>
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-[11px] font-bold text-emerald-900">
                          Auto-Synced &amp; Sorted
                        </span>
                      </div>
                      <p className="text-xs text-slate-600 mt-0.5">
                        Tapping WhatsApp or In-App Message automatically ticks the student across all pages &amp; devices.
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5 text-xs">
                      {(
                        [
                          { key: "all", label: `All (${expiringSoonStudents.length + expiredStudents.length})` },
                          { key: "expiring_soon", label: `Expiring (${expiringSoonStudents.length})` },
                          { key: "just_expired", label: `Expired 7d (${justExpiredStudents.length})` },
                          { key: "older_expired", label: `Older (${olderExpiredStudents.length})` },
                        ] as const
                      ).map((t) => (
                        <button
                          key={t.key}
                          type="button"
                          onClick={() => setExpiryQueueTab(t.key)}
                          className={`rounded-lg px-2.5 py-1.5 font-bold transition-colors ${
                            expiryQueueTab === t.key
                              ? "bg-slate-900 text-white"
                              : "border border-amber-300 bg-white text-amber-950 hover:bg-amber-100"
                          }`}
                        >
                          {t.label}
                        </button>
                      ))}
                      <button
                        type="button"
                        onClick={() => setHideContacted((v) => !v)}
                        className={`rounded-lg px-2.5 py-1.5 font-bold border transition-colors ${
                          hideContacted
                            ? "bg-emerald-800 text-white border-emerald-800"
                            : "bg-white text-slate-800 border-slate-300 hover:bg-slate-100"
                        }`}
                      >
                        {hideContacted ? `Hiding Contacted (${contactedInQueueCount}) ✓` : "Hide Contacted"}
                      </button>
                      {visibleExpiryQueue.length > 0 && (
                        <button
                          type="button"
                          onClick={() => {
                            syncContactedIds(
                              visibleExpiryQueue.map((s) => s.id),
                              "Bulk Marked Already Contacted"
                            )
                          }}
                          className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-2.5 py-1.5 font-bold text-slate-800"
                        >
                          Mark All {visibleExpiryQueue.length} Contacted ✓
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          const phones = Array.from(
                            new Set(visibleExpiryQueue.map((s) => (s.phone_number || "").trim()).filter(Boolean))
                          )
                          if (phones.length === 0) {
                            alert("No phone numbers found in this view.")
                            return
                          }
                          navigator.clipboard.writeText(phones.join(", "))
                          alert(`Copied ${phones.length} phone number(s) to clipboard!`)
                        }}
                        className="rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1.5 font-bold text-emerald-900"
                      >
                        Copy Phones
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          const ids = visibleExpiryQueue.map((s) => s.id)
                          setSelectedStudentIds(ids)
                          syncContactedIds(ids, "Bulk In-App Notification")
                          applyComposerPreset("upgrade_pass")
                          setBulkModalOpen(true)
                        }}
                        className="rounded-lg bg-brand-700 hover:bg-brand-800 px-3 py-1.5 font-bold text-white"
                      >
                        In-App Message ({visibleExpiryQueue.length})
                      </button>
                      <button
                        type="button"
                        onClick={() => setExpiryQueueExpanded((v) => !v)}
                        className="rounded-lg border border-slate-300 bg-slate-900 text-white hover:bg-slate-800 px-3 py-1.5 font-bold"
                      >
                        {expiryQueueExpanded ? "Hide List" : `Show List (${visibleExpiryQueue.length})`}
                      </button>
                    </div>
                  </div>

                  {!expiryQueueExpanded ? (
                    <div className="px-4 py-2.5 bg-amber-50/30 text-xs text-slate-600 flex items-center justify-between">
                      <span>List hidden to save scrolling ({visibleExpiryQueue.length} students ready).</span>
                      <button
                        type="button"
                        onClick={() => setExpiryQueueExpanded(true)}
                        className="font-bold text-brand-700 hover:underline"
                      >
                        Expand →
                      </button>
                    </div>
                  ) : visibleExpiryQueue.length === 0 ? (
                    <div className="p-5 text-center text-xs text-slate-600 space-y-2">
                      <p className="font-bold text-emerald-800">
                        All students in this cohort have been contacted!
                      </p>
                      <button
                        type="button"
                        onClick={() => setHideContacted(false)}
                        className="rounded-lg border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 font-bold text-slate-800"
                      >
                        Show All {orderedExpiryQueue.length} Students
                      </button>
                    </div>
                  ) : (
                    <>
                      {/* Mobile-First Cards (No Horizontal Clipping) */}
                      <div className="md:hidden divide-y divide-slate-100">
                        {visibleExpiryQueue.map((st) => {
                          const firstName = (st.full_name || "Student").trim().split(/\s+/)[0] || "Student"
                          const waPhone = normalizeGhPhoneForWa(st.phone_number)
                          const isExpired = st.has_active_subscription === false
                          const expMs = getEffectiveExpiryMs(st)
                          const timingLabel = formatExpiryCountdown(expMs, isExpired)
                          const isDone = followedUpIds.includes(st.id)
                          const waText = isExpired
                            ? `Hi ${firstName}, your 3-day NursifyGH free trial has ended (${timingLabel.toLowerCase()}). Your progress is saved - whenever you're ready to unlock full access to all 123,500+ N&MC questions, CBT mocks, care plans & AI Tutor for the semester (GHS 80 for 120 days, or from GHS 12), you can activate anytime here:\n\nhttps://nursifygh.vercel.app/subscribe`
                            : `Hi ${firstName}! Quick heads-up that your NursifyGH access ${timingLabel.toLowerCase()}. To keep uninterrupted access to all 123,500+ N&MC questions, CBT mocks, OSCE checklists & AI Tutor for the semester (GHS 80 for 120 days, or from GHS 12), you can activate your pass anytime here:\n\nhttps://nursifygh.vercel.app/subscribe`
                          const waHref = waPhone ? `https://wa.me/${waPhone}?text=${encodeURIComponent(waText)}` : ""
                          return (
                            <div
                              key={st.id}
                              onClick={() => openStudentDrilldown(st)}
                              className={`p-3.5 space-y-2.5 cursor-pointer ${isDone ? "bg-emerald-50/40" : "bg-white"}`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="font-bold text-sm text-slate-900 truncate">
                                    {st.full_name || st.email}
                                  </div>
                                  <div className="text-xs text-slate-600 mt-0.5">
                                    <span className="font-bold text-brand-800">{formatProgramShort(st.program)}</span> · Level {st.level || 100} · {st.phone_number || "No phone"}
                                  </div>
                                </div>
                                <span
                                  className={`shrink-0 rounded-full px-2.5 py-0.5 text-[11px] font-extrabold ${
                                    !isExpired
                                      ? "bg-amber-100 text-amber-950"
                                      : expMs >= nowMs - 7 * dayMs
                                        ? "bg-rose-100 text-rose-900"
                                        : "bg-slate-100 text-slate-700"
                                  }`}
                                >
                                  {timingLabel}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2" onClick={(e) => e.stopPropagation()}>
                                <span className="text-[11px] text-slate-500">
                                  {st.visit_count || 0} visits · {isDone ? "Contacted ✓" : "Awaiting outreach"}
                                </span>
                                <div className="flex items-center gap-1.5">
                                  {waHref && (
                                    <a
                                      href={waHref}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      onClick={() => markFollowedUp(st.id, "WhatsApp")}
                                      className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-1.5 text-xs font-extrabold text-white"
                                    >
                                      WhatsApp ↗
                                    </a>
                                  )}
                                  {!isDone && (
                                    <button
                                      type="button"
                                      onClick={() => markFollowedUp(st.id, "Already Sent")}
                                      className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-[11px] font-bold text-slate-700"
                                    >
                                      Already Sent ✓
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          )
                        })}
                      </div>

                      {/* Desktop Full Table */}
                      <div className="hidden md:block overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                            <tr>
                              <th className="py-2.5 px-4">Student</th>
                              <th className="py-2.5 px-3">Phone</th>
                              <th className="py-2.5 px-3">Program / Level</th>
                              <th className="py-2.5 px-3">Status &amp; Timing</th>
                              <th className="py-2.5 px-4 text-right">Quick Action</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {visibleExpiryQueue.map((st) => {
                              const firstName = (st.full_name || "Student").trim().split(/\s+/)[0] || "Student"
                              const waPhone = normalizeGhPhoneForWa(st.phone_number)
                              const isExpired = st.has_active_subscription === false
                              const expMs = getEffectiveExpiryMs(st)
                              const timingLabel = formatExpiryCountdown(expMs, isExpired)
                              const isDone = followedUpIds.includes(st.id)
                              const waText = isExpired
                                ? `Hi ${firstName}, your 3-day NursifyGH free trial has ended (${timingLabel.toLowerCase()}). Your progress is saved - whenever you're ready to unlock full access to all 123,500+ N&MC questions, CBT mocks, care plans & AI Tutor for the semester (GHS 80 for 120 days, or from GHS 12), you can activate anytime here:\n\nhttps://nursifygh.vercel.app/subscribe`
                                : `Hi ${firstName}! Quick heads-up that your NursifyGH access ${timingLabel.toLowerCase()}. To keep uninterrupted access to all 123,500+ N&MC questions, CBT mocks, OSCE checklists & AI Tutor for the semester (GHS 80 for 120 days, or from GHS 12), you can activate your pass anytime here:\n\nhttps://nursifygh.vercel.app/subscribe`
                              const waHref = waPhone ? `https://wa.me/${waPhone}?text=${encodeURIComponent(waText)}` : ""
                              return (
                                <tr
                                  key={st.id}
                                  onClick={() => openStudentDrilldown(st)}
                                  className={`cursor-pointer transition-colors ${
                                    isDone ? "bg-emerald-50/30 hover:bg-emerald-50/60" : "hover:bg-amber-50/40"
                                  }`}
                                >
                                  <td className="py-2.5 px-4">
                                    <div className="flex items-center gap-1.5">
                                      <span className="font-semibold text-slate-900">{st.full_name || st.email}</span>
                                      {isDone && (
                                        <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-900">
                                          Contacted ✓
                                        </span>
                                      )}
                                    </div>
                                    <div className="text-xs text-slate-500">
                                      {st.email} · {st.visit_count || 0} visits
                                    </div>
                                  </td>
                                  <td className="py-2.5 px-3 font-mono text-xs text-slate-800">
                                    {st.phone_number || "-"}
                                  </td>
                                  <td className="py-2.5 px-3 text-xs text-slate-700">
                                    <span className="font-bold">{formatProgramShort(st.program)}</span> · Level {st.level || 100}
                                  </td>
                                  <td className="py-2.5 px-3 text-xs">
                                    <span
                                      className={`inline-block rounded-full px-2.5 py-0.5 font-extrabold ${
                                        !isExpired
                                          ? "bg-amber-100 text-amber-950"
                                          : expMs >= nowMs - 7 * dayMs
                                            ? "bg-rose-100 text-rose-900"
                                            : "bg-slate-100 text-slate-700"
                                      }`}
                                    >
                                      {timingLabel}
                                    </span>
                                    <div className="text-[11px] text-slate-500 mt-0.5">
                                      {expMs
                                        ? new Date(expMs).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })
                                        : "-"}
                                    </div>
                                  </td>
                                  <td className="py-2.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                                    <div className="inline-flex items-center gap-1.5">
                                      {waHref ? (
                                        <a
                                          href={waHref}
                                          target="_blank"
                                          rel="noopener noreferrer"
                                          onClick={() => markFollowedUp(st.id, "WhatsApp")}
                                          className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1.5 text-xs font-extrabold text-white"
                                        >
                                          WhatsApp ↗
                                        </a>
                                      ) : (
                                        <span className="text-[11px] text-slate-400">No phone</span>
                                      )}
                                      {!isDone && (
                                        <button
                                          type="button"
                                          onClick={() => markFollowedUp(st.id, "Already Sent")}
                                          className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-2 py-1.5 text-[11px] font-bold text-slate-700"
                                        >
                                          Sent ✓
                                        </button>
                                      )}
                                    </div>
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                      </div>
                    </>
                  )}
                </div>
              )
            })()}

            {/* Most Visited Features Leaderboard */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div>
                  <span className="font-bold text-slate-900">Where Students Visit Most (Feature Popularity)</span>
                  <p className="text-xs text-slate-500">
                    Ranked by total student visits and unique learners across NursifyGH tools.
                  </p>
                </div>
                <span className="text-xs font-semibold text-slate-600">
                  {leaderboard.reduce((acc, item) => acc + item.total_visits, 0)} total tracked visits
                </span>
              </div>
              {leaderboard.length === 0 ? (
                <div className="p-5 text-sm text-slate-500">
                  No feature visits logged yet - as students open Quizzes, CBT Simulator, AI Tutor, Care Plans, or Clinicals, their visits appear here automatically.
                </div>
              ) : (
                <div className="divide-y divide-slate-100">
                  {leaderboard.map((item, idx) => {
                    const pct = Math.max(Math.round((item.total_visits / maxFeatureVisits) * 100), 4)
                    return (
                      <div key={item.feature_key} className="px-4 py-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div className="min-w-0 flex-1 space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="inline-flex h-5 w-5 items-center justify-center rounded-full bg-slate-100 text-[11px] font-bold text-slate-700">
                              {idx + 1}
                            </span>
                            <span className="font-semibold text-sm text-slate-900">{item.feature_label}</span>
                            <span className="text-xs text-slate-500">
                              ({item.unique_students} {item.unique_students === 1 ? "student" : "students"})
                            </span>
                          </div>
                          <div className="h-2 w-full max-w-xl bg-slate-100 rounded-full overflow-hidden">
                            <div
                              className="h-full bg-brand-700 rounded-full transition-all duration-500"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                        <div className="flex items-center gap-4 text-xs shrink-0">
                          <span className="font-extrabold text-slate-900">{item.total_visits} visits</span>
                          <span className="text-slate-500">
                            Last: {item.last_visited_at ? new Date(item.last_visited_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "-"}
                          </span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </div>


            {/* Registered Students with App Install Status, Multi-Select & Drilldown */}
            <div id="student-directory-card" className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <div>
                    <span className="font-semibold text-slate-900">
                      Students - App Install Status &amp; Feature Activity ({data.filtered_students_count})
                    </span>
                    <p className="text-[11px] text-slate-500">
                      Click any student to see every feature they visited &amp; send a message, or tick checkboxes to message multiple students.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setStudentDirExpanded((v) => !v)}
                    className="rounded-lg bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs font-bold text-white"
                  >
                    {studentDirExpanded || query.trim() ? "Hide Students" : `Show Students (${displayedStudents.length})`}
                  </button>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <div className="inline-flex items-center gap-1 rounded-lg bg-slate-100 p-0.5">
                    <span className="px-2 text-[11px] font-semibold text-slate-500">Sort:</span>
                    {(
                      [
                        ["recent", "Recently Active"],
                        ["most_visits", "Most Page Visits"],
                        ["install_status", "App Install Status"],
                      ] as const
                    ).map(([sVal, sLbl]) => (
                      <button
                        key={sVal}
                        type="button"
                        onClick={() => setStudentSort(sVal)}
                        className={`rounded-md px-2.5 py-1 font-bold transition-colors ${
                          studentSort === sVal
                            ? "bg-white text-slate-900 shadow-2xs"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        {sLbl}
                      </button>
                    ))}
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5">
                    {(
                      [
                        ["", "All"],
                        ["installed", `Installed (${data.installed_count})`],
                        ["not_installed", `Not Installed (${data.not_installed_count})`],
                      ] as const
                    ).map(([val, lbl]) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => {
                          setZeroVisitsOnly(false)
                          setInstallFilter(val)
                          loadActivity(program, query, val)
                        }}
                        className={`rounded-lg px-2.5 py-1 font-bold ${
                          !zeroVisitsOnly && installFilter === val
                            ? "bg-brand-700 text-white"
                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                        }`}
                      >
                        {lbl}
                      </button>
                    ))}
                    <button
                      type="button"
                      onClick={() => setZeroVisitsOnly((prev) => !prev)}
                      className={`rounded-lg px-2.5 py-1 font-bold ${
                        zeroVisitsOnly
                          ? "bg-indigo-700 text-white"
                          : "bg-indigo-50 text-indigo-900 border border-indigo-200 hover:bg-indigo-100"
                      }`}
                    >
                      Zero Visits ({zeroVisitIds.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setZeroVisitsOnly(false)
                        setExpiredOnly(false)
                        setPaidOnly((prev) => !prev)
                      }}
                      className={`rounded-lg px-2.5 py-1 font-bold ${
                        paidOnly
                          ? "bg-emerald-700 text-white"
                          : "bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100"
                      }`}
                    >
                      Paid ({paidStudents.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setZeroVisitsOnly(false)
                        setPaidOnly(false)
                        setExpiredOnly((prev) => !prev)
                      }}
                      className={`rounded-lg px-2.5 py-1 font-bold ${
                        expiredOnly
                          ? "bg-amber-700 text-white"
                          : "bg-amber-50 text-amber-900 border border-amber-200 hover:bg-amber-100"
                      }`}
                    >
                      Expired ({expiredIds.length})
                    </button>
                  </div>
                </div>
              </div>

              {!(studentDirExpanded || query.trim()) ? (
                <div className="px-4 py-2.5 bg-slate-50/70 text-xs text-slate-600 flex items-center justify-between">
                  <span>Directory collapsed ({displayedStudents.length} students) so you can reach Live Student Visits immediately.</span>
                  <button
                    type="button"
                    onClick={() => setStudentDirExpanded(true)}
                    className="font-bold text-brand-700 hover:underline"
                  >
                    Expand →
                  </button>
                </div>
              ) : (
                <>
              {/* Quick Multi-Select & Bulk Outreach Bar */}
              <div className="px-4 py-2.5 bg-slate-50/90 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => {
                      const allVisibleIds = sortedStudents.map((s) => s.id)
                      const allSelected =
                        allVisibleIds.length > 0 && allVisibleIds.every((id) => selectedStudentIds.includes(id))
                      setSelectedStudentIds(allSelected ? [] : allVisibleIds)
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-bold text-slate-800 hover:bg-slate-100"
                  >
                    {sortedStudents.length > 0 && sortedStudents.every((s) => selectedStudentIds.includes(s.id))
                      ? "Deselect All"
                      : `Select All (${sortedStudents.length})`}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const ids = sortedStudents.filter((s) => !s.app_installed).map((s) => s.id)
                      setSelectedStudentIds(ids)
                      setSelectionNotice(
                        ids.length
                          ? `Selected ${ids.length} browser-only student${ids.length === 1 ? "" : "s"} without the app installed.`
                          : "All students in this view already have the app installed."
                      )
                    }}
                    className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 font-bold text-amber-950 hover:bg-amber-100"
                  >
                    Select Not Installed ({sortedStudents.filter((s) => !s.app_installed).length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const ids = sortedStudents.filter((s) => !s.has_paid).map((s) => s.id)
                      setSelectedStudentIds(ids)
                      setSelectionNotice(
                        ids.length
                          ? `Selected ${ids.length} Free / Trial student${ids.length === 1 ? "" : "s"}.`
                          : "No Free / Trial students in this view."
                      )
                    }}
                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100"
                  >
                    Select Free / Trial ({sortedStudents.filter((s) => !s.has_paid).length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (inactive3DaysIds.length === 0) {
                        setSelectionNotice("No students in this view have been inactive for 3+ days.")
                        return
                      }
                      setSelectedStudentIds(inactive3DaysIds)
                      setSelectionNotice(
                        `Selected ${inactive3DaysIds.length} student${inactive3DaysIds.length === 1 ? "" : "s"} inactive for 3+ days.`
                      )
                    }}
                    className="rounded-lg border border-orange-200 bg-orange-50 px-2.5 py-1 font-bold text-orange-900 hover:bg-orange-100"
                  >
                    Select Inactive (3+ Days) ({inactive3DaysIds.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (inactive7DaysIds.length === 0) {
                        setSelectionNotice("No students in this view have been inactive for 7+ days.")
                        return
                      }
                      setSelectedStudentIds(inactive7DaysIds)
                      setSelectionNotice(
                        `Selected ${inactive7DaysIds.length} student${inactive7DaysIds.length === 1 ? "" : "s"} inactive for 7+ days.`
                      )
                    }}
                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1 font-bold text-rose-900 hover:bg-rose-100"
                  >
                    Select Inactive (7+ Days) ({inactive7DaysIds.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (zeroVisitIds.length === 0) {
                        setSelectionNotice("No students in this view have zero recorded visits.")
                        return
                      }
                      setSelectedStudentIds(zeroVisitIds)
                      setSelectionNotice(
                        `Selected ${zeroVisitIds.length} student${zeroVisitIds.length === 1 ? "" : "s"} with zero visits.`
                      )
                    }}
                    className="rounded-lg border border-indigo-200 bg-indigo-50 px-2.5 py-1 font-bold text-indigo-900 hover:bg-indigo-100"
                  >
                    Select Zero Visits ({zeroVisitIds.length})
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      if (expiredIds.length === 0) {
                        setSelectionNotice("No expired students in this view.")
                        return
                      }
                      setSelectedStudentIds(expiredIds)
                      setSelectionNotice(
                        `Selected ${expiredIds.length} expired student${expiredIds.length === 1 ? "" : "s"}.`
                      )
                    }}
                    className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 font-bold text-amber-950 hover:bg-amber-100"
                  >
                    Select Expired ({expiredIds.length})
                  </button>
                  {selectedStudentIds.length > 0 && (
                    <>
                      <button
                        type="button"
                        onClick={() => setSelectedOnly((prev) => !prev)}
                        className={`rounded-lg border px-2.5 py-1 font-bold transition-colors ${
                          effectiveSelectedOnly
                            ? "border-brand-700 bg-brand-700 text-white"
                            : "border-brand-300 bg-brand-50 text-brand-900 hover:bg-brand-100"
                        }`}
                      >
                        {effectiveSelectedOnly
                          ? `Showing Selected (${selectedStudentIds.length})`
                          : `Selected Only (${selectedStudentIds.length})`}
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setSelectedStudentIds([])
                          setSelectedOnly(false)
                        }}
                        className="rounded-lg px-2 py-1 font-semibold text-slate-500 hover:text-slate-900"
                      >
                        Clear ({selectedStudentIds.length})
                      </button>
                    </>
                  )}
                </div>

                {selectedStudentIds.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="font-extrabold text-brand-800 mr-1">
                      {selectedStudentIds.length} selected:
                    </span>
                    <button
                      type="button"
                      onClick={openBulkComposer}
                      className="rounded-lg bg-brand-700 hover:bg-brand-800 px-3 py-1.5 font-extrabold text-white shadow-2xs"
                    >
                      Send Message ({selectedStudentIds.length})
                    </button>
                    <button
                      type="button"
                      onClick={() => copySelectedContacts("phones")}
                      className="rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 font-bold text-emerald-900"
                    >
                      Copy Phones
                    </button>
                    <button
                      type="button"
                      onClick={() => copySelectedContacts("emails")}
                      className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-2.5 py-1 font-bold text-slate-800"
                    >
                      Copy Emails
                    </button>
                  </div>
                )}
              </div>
              {selectionNotice && (
                <div className="px-4 py-2 border-b border-slate-200 bg-slate-50 flex items-center justify-between gap-2 text-xs font-medium text-slate-700">
                  <span>{selectionNotice}</span>
                  <button
                    type="button"
                    onClick={() => setSelectionNotice("")}
                    className="text-slate-400 hover:text-slate-700 font-bold"
                    aria-label="Dismiss selection notice"
                  >
                    ✕
                  </button>
                </div>
              )}

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="py-2.5 pl-4 pr-2 w-9">
                        <input
                          type="checkbox"
                          aria-label="Select all visible students"
                          checked={
                            sortedStudents.length > 0 &&
                            sortedStudents.every((s) => selectedStudentIds.includes(s.id))
                          }
                          onChange={(e) => {
                            if (e.target.checked) {
                              setSelectedStudentIds(sortedStudents.map((s) => s.id))
                            } else {
                              setSelectedStudentIds([])
                            }
                          }}
                          className="h-4 w-4 rounded border-slate-300 text-brand-700"
                        />
                      </th>
                      <th className="py-2.5 px-3">Student</th>
                      <th className="py-2.5 px-3">Program / Level</th>
                      <th className="py-2.5 px-3">App Install Status</th>
                      <th className="py-2.5 px-3">Most Visited Feature</th>
                      <th className="py-2.5 px-3">Last Active</th>
                      <th className="py-2.5 px-4 text-right">Inspect &amp; Message</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {displayedStudents.length === 0 && effectiveSelectedOnly && (
                      <tr>
                        <td colSpan={7} className="py-6 px-4 text-center text-xs text-slate-500">
                          None of your ticked students match the current search/filter.{" "}
                          <button
                            type="button"
                            onClick={() => setSelectedOnly(false)}
                            className="font-bold text-brand-700 underline"
                          >
                            Show all students
                          </button>
                        </td>
                      </tr>
                    )}
                    {displayedStudents.map((st) => {
                      const isChecked = selectedStudentIds.includes(st.id)
                      const firstName = (st.full_name || "Student").trim().split(/\s+/)[0] || "Student"
                      const waPhone = st.has_active_subscription === false ? normalizeGhPhoneForWa(st.phone_number) : ""
                      const waText = `Hi ${firstName}, your 3-day NursifyGH free trial has ended. Your progress is saved - whenever you're ready to unlock full access to all 123,500+ N&MC questions, CBT mocks, care plans & AI Tutor for the semester (GHS 80 for 120 days, or from GHS 12), you can activate anytime here:\n\nhttps://nursifygh.vercel.app/subscribe`
                      const waHref = waPhone ? `https://wa.me/${waPhone}?text=${encodeURIComponent(waText)}` : ""
                      return (
                        <tr
                          key={st.id}
                          onClick={() => openStudentDrilldown(st)}
                          className={`cursor-pointer transition-colors ${
                            isChecked ? "bg-brand-50/50 hover:bg-brand-50" : "hover:bg-slate-50/80"
                          }`}
                        >
                          <td
                            className="py-2.5 pl-4 pr-2"
                            onClick={(e) => {
                              e.stopPropagation()
                            }}
                          >
                            <input
                              type="checkbox"
                              aria-label={`Select ${st.full_name || st.email}`}
                              checked={isChecked}
                              onChange={() => toggleStudentSelect(st.id)}
                              className="h-4 w-4 rounded border-slate-300 text-brand-700"
                            />
                          </td>
                          <td className="py-2.5 px-3">
                            <div className="flex flex-wrap items-center gap-1.5">
                              <span className="font-semibold text-slate-900">{st.full_name}</span>
                              {st.has_active_subscription === false ? (
                                <span className="inline-flex items-center rounded-full border border-amber-200 bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-900">
                                  Expired
                                </span>
                              ) : st.has_paid ? (
                                <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-900">
                                  Paid
                                </span>
                              ) : (
                                <span className="inline-flex items-center rounded-full border border-sky-200 bg-sky-100 px-2 py-0.5 text-[10px] font-bold text-sky-900">
                                  Active Trial
                                </span>
                              )}
                            </div>
                            <div className="text-xs text-slate-500">
                              {st.email} {st.phone_number ? `· ${st.phone_number}` : ""}
                            </div>
                          </td>
                          <td className="py-2.5 px-3 text-xs">
                            <div className="font-semibold text-slate-800">
                              {st.program || "-"} {st.level ? `· L${st.level}` : ""}
                            </div>
                            <div className="text-slate-500">{st.institution || "-"}</div>
                          </td>
                          <td className="py-2.5 px-3">
                            {st.app_installed ? (
                              <div>
                                <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold text-emerald-900">
                                  Installed{st.app_install_platform ? ` · ${st.app_install_platform}` : ""}
                                </span>
                                {st.app_installed_at && (
                                  <div className="text-[11px] text-slate-500 mt-0.5">
                                    {new Date(st.app_installed_at).toLocaleDateString("en-GB", {
                                      day: "numeric",
                                      month: "short",
                                      year: "numeric",
                                    })}
                                  </div>
                                )}
                              </div>
                            ) : (
                              <span className="inline-flex items-center rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900">
                                Not Installed (Browser)
                              </span>
                            )}
                          </td>
                          <td className="py-2.5 px-3 text-xs">
                            <div className="font-semibold text-slate-900">{st.top_feature}</div>
                            <div className="text-slate-500">{st.visit_count} page visits</div>
                          </td>
                          <td className="py-2.5 px-3 text-xs text-slate-500">
                            {st.last_seen_at
                              ? new Date(st.last_seen_at).toLocaleString()
                              : st.last_login
                                ? new Date(st.last_login).toLocaleString()
                                : "Never"}
                          </td>
                          <td
                            className="py-2.5 px-4 text-right"
                            onClick={(e) => {
                              e.stopPropagation()
                            }}
                          >
                            <div className="inline-flex flex-wrap items-center justify-end gap-1.5">
                              {waHref && (
                                <a
                                  href={waHref}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1 text-xs font-bold text-white"
                                >
                                  WhatsApp
                                </a>
                              )}
                              <button
                                type="button"
                                onClick={() => openStudentDrilldown(st)}
                                className="rounded-lg border border-brand-200 bg-brand-50 hover:bg-brand-100 px-2.5 py-1 text-xs font-bold text-brand-800"
                              >
                                Activity &amp; Message
                              </button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
                </>
              )}
            </div>

            {/* Live Feature & Action Stream */}
            <div id="live-activity-log" className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">Live Student Visits &amp; Actions Log</span>
                {actions.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={cleaningLog}
                      onClick={() => handleLogCleanup("clear_staff_activity")}
                      className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                    >
                      Remove Admin Activity
                    </button>
                    <button
                      type="button"
                      disabled={cleaningLog}
                      onClick={() => handleLogCleanup("clear_system_activity")}
                      className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-800 hover:bg-slate-100 disabled:opacity-50"
                    >
                      Clean System Logs
                    </button>
                    <button
                      type="button"
                      disabled={cleaningLog}
                      onClick={() => handleLogCleanup("clear_all_activity", undefined, "Clear all user activity logs?")}
                      className="rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50"
                    >
                      Clear All
                    </button>
                  </div>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="py-2.5 px-4">Student</th>
                      <th className="py-2.5 px-4">Event</th>
                      <th className="py-2.5 px-4">Feature / Page Visited</th>
                      <th className="py-2.5 px-4">When</th>
                      <th className="py-2.5 px-3 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {actions.map((a) => (
                      <tr key={a.id}>
                        <td className="py-2.5 px-4">
                          <div className="font-medium text-slate-900">{a.user_name}</div>
                          <div className="text-xs text-slate-500">{a.program || "-"}</div>
                        </td>
                        <td className="py-2.5 px-4 text-xs font-bold text-brand-800">{a.action_type}</td>
                        <td className="py-2.5 px-4 text-slate-800">{a.summary}</td>
                        <td className="py-2.5 px-4 text-xs text-slate-500">
                          {a.created_at ? new Date(a.created_at).toLocaleString() : "-"}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            disabled={cleaningLog}
                            onClick={() => handleLogCleanup("delete_activity", a.id)}
                            className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                            title="Delete this activity entry"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {actions.length === 0 && (
                      <tr><td colSpan={5} className="py-4 px-4 text-slate-500">No user actions recorded yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Login History */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 flex flex-wrap items-center justify-between gap-2">
                <span className="font-semibold text-slate-900">Recent User Logins</span>
                {logins.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      disabled={cleaningLog}
                      onClick={() => handleLogCleanup("clear_staff_logins")}
                      className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-semibold text-amber-900 hover:bg-amber-100 disabled:opacity-50"
                    >
                      Remove Admin Logins
                    </button>
                    <button
                      type="button"
                      disabled={cleaningLog}
                      onClick={() => handleLogCleanup("clear_all_logins", undefined, "Clear all recorded login history?")}
                      className="rounded-lg border border-rose-300 bg-rose-50 px-2.5 py-1 text-xs font-semibold text-rose-800 hover:bg-rose-100 disabled:opacity-50"
                    >
                      Clear All
                    </button>
                  </div>
                )}
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="py-2.5 px-4">User</th>
                      <th className="py-2.5 px-4">Program</th>
                      <th className="py-2.5 px-4">IP Address</th>
                      <th className="py-2.5 px-4">Logged In At</th>
                      <th className="py-2.5 px-3 text-right">Remove</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {logins.map((l) => (
                      <tr key={l.id}>
                        <td className="py-2.5 px-4">
                          <div className="font-medium text-slate-900">{l.user_name}</div>
                          <div className="text-xs text-slate-500">{l.user_email}</div>
                        </td>
                        <td className="py-2.5 px-4">{l.program || "-"}</td>
                        <td className="py-2.5 px-4 text-xs text-slate-500">{l.ip_address || "-"}</td>
                        <td className="py-2.5 px-4 text-xs text-slate-500">
                          {l.logged_in_at ? new Date(l.logged_in_at).toLocaleString() : "-"}
                        </td>
                        <td className="py-2.5 px-3 text-right">
                          <button
                            type="button"
                            disabled={cleaningLog}
                            onClick={() => handleLogCleanup("delete_login", l.id)}
                            className="rounded-md border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700 hover:bg-rose-100 disabled:opacity-50"
                            title="Delete this login entry"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                    {logins.length === 0 && (
                      <tr><td colSpan={5} className="py-4 px-4 text-slate-500">No login events recorded yet.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Recent Quiz Attempts */}
            <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
              <div className="px-4 py-3 border-b border-slate-200 font-semibold text-slate-900">
                Recent Quiz Attempts
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600 text-xs uppercase">
                    <tr>
                      <th className="py-2.5 px-4">Student</th>
                      <th className="py-2.5 px-4">Program</th>
                      <th className="py-2.5 px-4">Course</th>
                      <th className="py-2.5 px-4">Score</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {data.recent_attempts.map((att) => (
                      <tr key={att.id}>
                        <td className="py-2.5 px-4">{att.student_name}</td>
                        <td className="py-2.5 px-4">{att.program || "-"}</td>
                        <td className="py-2.5 px-4">{att.course_code ? `${att.course_code} - ${att.course_title}` : "-"}</td>
                        <td className="py-2.5 px-4">{att.score ?? "-"}</td>
                      </tr>
                    ))}
                    {data.recent_attempts.length === 0 && (
                      <tr><td colSpan={4} className="py-4 px-4 text-slate-500">No quiz attempts found.</td></tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        ) : null}
      </div>

      {/* Per-Student Activity Drilldown & Single Message Drawer */}
      {activeStudent && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-[1px]"
          onClick={() => setActiveStudent(null)}
        >
          <div
            className="w-full max-w-xl bg-white h-full overflow-y-auto shadow-2xl border-l border-slate-200 p-5 sm:p-6 space-y-5"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-4">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h2 className="text-lg font-extrabold text-slate-900">
                    {activeStudent.full_name || activeStudent.email}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                      activeStudent.app_installed
                        ? "bg-emerald-100 text-emerald-900"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {activeStudent.app_installed
                      ? `App Installed${activeStudent.app_install_platform ? ` · ${activeStudent.app_install_platform}` : ""}`
                      : "Not Installed (Browser)"}
                  </span>
                  <button
                    type="button"
                    disabled={togglingInstall}
                    onClick={() => handleToggleStudentInstall(activeStudent)}
                    className="rounded-full border border-slate-300 bg-slate-100 hover:bg-slate-200 px-2.5 py-0.5 text-[10px] font-bold text-slate-800 disabled:opacity-50"
                  >
                    {togglingInstall
                      ? "Updating..."
                      : activeStudent.app_installed
                        ? "Reset to Browser-Only"
                        : "Mark as Installed"}
                  </button>
                </div>
                <p className="text-xs text-slate-600 mt-1">
                  {activeStudent.email} {activeStudent.phone_number ? `· ${activeStudent.phone_number}` : ""}
                </p>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeStudent.program || "Program not set"} {activeStudent.level ? `· Level ${activeStudent.level}` : ""}{" "}
                  {activeStudent.institution ? `· ${activeStudent.institution}` : ""}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveStudent(null)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Close ✕
              </button>
            </div>

            {/* Admin Student Password Reset */}
            <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-4 space-y-2.5">
              <div id="reset-student-password-card" className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-amber-950">
                  Reset Student Password
                </h3>
                <button
                  type="button"
                  onClick={generateTempPassword}
                  className="rounded-md border border-amber-300 bg-white hover:bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-950"
                >
                  Generate Temp Password
                </button>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <input
                  type="text"
                  value={resetPwdValue}
                  onChange={(e) => {
                    setResetPwdValue(e.target.value)
                    setResetPwdFeedback(null)
                  }}
                  placeholder="Enter new password (min 8 chars)..."
                  className="flex-1 min-w-[180px] rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-mono"
                />
                {resetPwdValue.trim() && (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(resetPwdValue.trim())
                        setResetPwdFeedback({ ok: true, text: "Password copied to clipboard." })
                      }}
                      className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700"
                    >
                      Copy
                    </button>
                    <a
                      href={(() => {
                        const firstName = (activeStudent.full_name || "Student").trim().split(/\s+/)[0] || "Student"
                        const waText = `Hello ${firstName}, your NursifyGH password has been reset.\nEmail: ${activeStudent.email}\nNew Password: ${resetPwdValue.trim()}\nLog in here: ${window.location.origin}/login`
                        const waPhone = normalizeGhPhoneForWa(activeStudent.phone_number)
                        return waPhone
                          ? `https://wa.me/${waPhone}?text=${encodeURIComponent(waText)}`
                          : `https://wa.me/?text=${encodeURIComponent(waText)}`
                      })()}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() =>
                        setResetPwdFeedback({
                          ok: true,
                          text: activeStudent.phone_number
                            ? `Opened WhatsApp chat for ${activeStudent.phone_number}.`
                            : "Opened WhatsApp share sheet with login credentials.",
                        })
                      }
                      className="rounded-lg border border-emerald-300 bg-emerald-600 hover:bg-emerald-700 px-2.5 py-1.5 text-xs font-extrabold text-white"
                    >
                      Send on WhatsApp
                    </a>
                  </>
                )}
                <button
                  type="button"
                  disabled={resettingPwd || resetPwdValue.trim().length < 8}
                  onClick={handleResetStudentPassword}
                  className="rounded-lg bg-amber-700 hover:bg-amber-800 px-3 py-1.5 text-xs font-extrabold text-white disabled:opacity-50"
                >
                  {resettingPwd ? "Resetting..." : "Reset Password"}
                </button>
              </div>
              {resetPwdFeedback && (
                <div
                  className={`rounded-lg border px-3 py-1.5 text-xs font-semibold ${
                    resetPwdFeedback.ok
                      ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                      : "border-rose-300 bg-rose-50 text-rose-900"
                  }`}
                >
                  {resetPwdFeedback.text}
                </div>
              )}
            </div>

            {/* Feature Breakdown for this Student */}
            <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-800">
                  Features Visited by This Student ({activeStudent.visit_count} total)
                </h3>
              </div>
              {loadingDetail ? (
                <p className="text-xs text-slate-500">Loading feature breakdown...</p>
              ) : studentDetail && studentDetail.feature_breakdown.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {studentDetail.feature_breakdown.map((fb) => (
                    <div
                      key={fb.feature_key}
                      className="rounded-lg border border-slate-200 bg-white px-3 py-2 flex items-center justify-between gap-2"
                    >
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">{fb.feature_label}</div>
                        <div className="text-[10px] text-slate-500">
                          {fb.last_visited_at
                            ? `Last: ${new Date(fb.last_visited_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}`
                            : ""}
                        </div>
                      </div>
                      <span className="shrink-0 rounded-full bg-brand-50 px-2 py-0.5 text-xs font-extrabold text-brand-800">
                        {fb.visits}×
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-slate-500">
                  No feature page visits recorded for this student yet.
                </p>
              )}
            </div>

            {/* Direct Message Composer for this Student */}
            <div className="rounded-xl border border-brand-200 bg-brand-50/40 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-brand-900">
                  Send Message to {activeStudent.full_name?.split(" ")[0] || "Student"}
                </h3>
                <div className="flex flex-wrap gap-1">
                  {(
                    [
                      ["first_welcome", "First-Time Welcome"],
                      ["install_app", "Install App"],
                      ["check_in", "Study Check-In"],
                      ["upgrade_pass", "Semester Pass"],
                      ["ambassador", "Ambassador"],
                    ] as const
                  ).map(([pKey, pLabel]) => (
                    <button
                      key={pKey}
                      type="button"
                      onClick={() =>
                        applyComposerPreset(
                          pKey,
                          (activeStudent.full_name || "Student").trim().split(/\s+/)[0] || "Student"
                        )
                      }
                      className="rounded-md border border-brand-200 bg-white hover:bg-brand-100 px-2 py-0.5 text-[11px] font-bold text-brand-900"
                    >
                      {pLabel}
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <select
                  value={msgType}
                  onChange={(e) => setMsgType(e.target.value)}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
                >
                  <option value="INFO">Info Alert</option>
                  <option value="FEATURE">Feature / App Tip</option>
                  <option value="EXAM">Exam Reminder</option>
                  <option value="SUCCESS">Success / Promo</option>
                  <option value="WARNING">Action Needed</option>
                </select>
                <input
                  type="text"
                  value={msgTitle}
                  onChange={(e) => setMsgTitle(e.target.value)}
                  placeholder="Notification title / subject..."
                  className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                />
              </div>

              <textarea
                rows={4}
                value={msgBody}
                onChange={(e) => setMsgBody(e.target.value)}
                placeholder="Write your message to this student..."
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />

              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  value={msgActionUrl}
                  onChange={(e) => setMsgActionUrl(e.target.value)}
                  placeholder="Button route (e.g. /dashboard)"
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={msgActionLabel}
                  onChange={(e) => setMsgActionLabel(e.target.value)}
                  placeholder="Button label (e.g. Open App)"
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                />
              </div>

              {msgFeedback && (
                <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                  {msgFeedback}
                </div>
              )}

              <div className="flex flex-wrap items-center gap-2 pt-1">
                <button
                  type="button"
                  disabled={sendingMsg}
                  onClick={() => sendInAppMessage("single")}
                  className="rounded-lg bg-brand-700 hover:bg-brand-800 px-3.5 py-2 text-xs font-extrabold text-white disabled:opacity-50"
                >
                  {sendingMsg ? "Sending..." : "Send In-App Bell Alert"}
                </button>
                <a
                  href={
                    normalizeGhPhoneForWa(activeStudent.phone_number)
                      ? `https://wa.me/${normalizeGhPhoneForWa(activeStudent.phone_number)}?text=${encodeURIComponent(msgBody)}`
                      : `https://wa.me/?text=${encodeURIComponent(msgBody)}`
                  }
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg bg-emerald-600 hover:bg-emerald-700 px-3 py-2 text-xs font-extrabold text-white"
                >
                  WhatsApp ↗
                </a>
                <a
                  href={`mailto:${encodeURIComponent(activeStudent.email)}?subject=${encodeURIComponent(msgTitle)}&body=${encodeURIComponent(msgBody)}`}
                  className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800"
                >
                  Email ↗
                </a>
                {activeStudent.phone_number && (
                  <a
                    href={`sms:${activeStudent.phone_number.replace(/[^\d+]/g, "")}?body=${encodeURIComponent(msgBody)}`}
                    className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800"
                  >
                    SMS ↗
                  </a>
                )}
              </div>
            </div>

            {/* Recent Timeline for this Student */}
            <div className="space-y-2">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Recent Visit Timeline
              </h3>
              {studentDetail && studentDetail.recent_visits.length > 0 ? (
                <div className="divide-y divide-slate-100 rounded-xl border border-slate-200 overflow-hidden">
                  {studentDetail.recent_visits.map((v) => (
                    <div key={v.id} className="px-3 py-2 text-xs flex items-center justify-between gap-2 bg-white">
                      <div className="min-w-0">
                        <span className="font-bold text-brand-800 mr-1.5">{v.action_type}</span>
                        <span className="text-slate-800">{v.summary}</span>
                      </div>
                      <span className="shrink-0 text-[11px] text-slate-400">
                        {v.created_at ? new Date(v.created_at).toLocaleString() : ""}
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                !loadingDetail && (
                  <p className="text-xs text-slate-500">No timeline events recorded yet.</p>
                )
              )}
            </div>
          </div>
        </div>
      )}

      {/* Multi-Student Bulk Message Modal */}
      {bulkModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[1px] p-4"
          onClick={() => setBulkModalOpen(false)}
        >
          <div
            className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Send Message to {selectedStudentIds.length} Selected Student{selectedStudentIds.length === 1 ? "" : "s"}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  Use <code className="bg-slate-100 px-1 rounded">{"{first_name}"}</code> to automatically personalize each student&apos;s message.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBulkModalOpen(false)}
                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
              >
                Close ✕
              </button>
            </div>

            {/* Selected Student Chips */}
            <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 rounded-xl bg-slate-50 border border-slate-200">
              {sortedStudents
                .filter((s) => selectedStudentIds.includes(s.id))
                .map((s) => (
                  <span
                    key={s.id}
                    className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-300 px-2.5 py-0.5 text-[11px] font-semibold text-slate-800"
                  >
                    {s.full_name || s.email}
                    <button
                      type="button"
                      onClick={() => toggleStudentSelect(s.id)}
                      className="text-slate-400 hover:text-rose-600 font-bold ml-0.5"
                      title="Remove from selection"
                    >
                      ×
                    </button>
                  </span>
                ))}
            </div>

            {/* Quick Presets */}
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-bold text-slate-500 mr-1">Presets:</span>
              {(
                [
                  ["first_welcome", "First-Time Welcome"],
                  ["install_app", "Install App Reminder"],
                  ["check_in", "Study Check-In"],
                  ["upgrade_pass", "Semester Pass"],
                  ["ambassador", "Ambassador Invite"],
                ] as const
              ).map(([pKey, pLabel]) => (
                <button
                  key={pKey}
                  type="button"
                  onClick={() => applyComposerPreset(pKey)}
                  className="rounded-lg border border-brand-200 bg-brand-50 hover:bg-brand-100 px-2.5 py-1 text-[11px] font-bold text-brand-900"
                >
                  {pLabel}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
              <select
                value={msgType}
                onChange={(e) => setMsgType(e.target.value)}
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold"
              >
                <option value="INFO">Info Alert</option>
                <option value="FEATURE">Feature / App Tip</option>
                <option value="EXAM">Exam Reminder</option>
                <option value="SUCCESS">Success / Promo</option>
                <option value="WARNING">Action Needed</option>
              </select>
              <input
                type="text"
                value={msgTitle}
                onChange={(e) => setMsgTitle(e.target.value)}
                placeholder="Notification title..."
                className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
              />
            </div>

            <textarea
              rows={4}
              value={msgBody}
              onChange={(e) => setMsgBody(e.target.value)}
              placeholder="Write message for all selected students..."
              className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
            />

            <div className="grid grid-cols-2 gap-2">
              <input
                type="text"
                value={msgActionUrl}
                onChange={(e) => setMsgActionUrl(e.target.value)}
                placeholder="Button route (e.g. /dashboard)"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
              <input
                type="text"
                value={msgActionLabel}
                onChange={(e) => setMsgActionLabel(e.target.value)}
                placeholder="Button label (e.g. Open App)"
                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
              />
            </div>

            {msgFeedback && (
              <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                {msgFeedback}
              </div>
            )}

            <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
              <button
                type="button"
                disabled={sendingMsg || selectedStudentIds.length === 0}
                onClick={() => sendInAppMessage("bulk")}
                className="rounded-xl bg-brand-700 hover:bg-brand-800 px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-50"
              >
                {sendingMsg
                  ? "Sending..."
                  : `Send In-App Alert to ${selectedStudentIds.length} Student${selectedStudentIds.length === 1 ? "" : "s"}`}
              </button>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => copySelectedContacts("phones")}
                  className="rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-900"
                >
                  Copy Phones
                </button>
                <a
                  href={`mailto:?bcc=${encodeURIComponent(
                    sortedStudents
                      .filter((s) => selectedStudentIds.includes(s.id))
                      .map((s) => s.email)
                      .filter(Boolean)
                      .join(",")
                  )}&subject=${encodeURIComponent(msgTitle.replace(/\{first_name\}/g, "Student"))}&body=${encodeURIComponent(
                    msgBody.replace(/\{first_name\}/g, "Student")
                  )}`}
                  className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800"
                >
                  BCC Email ↗
                </a>
              </div>
            </div>
          </div>
        </div>
      )}
    </AppShell>
  )
}
