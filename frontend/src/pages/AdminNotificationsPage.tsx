import AdminOutreachPanel from "../components/AdminOutreachPanel"
import { useEffect, useState } from "react"
import AppShell from "../components/shell/AppShell"
import api from "../api/client"
import {
  getAdminNotifications,
  adminNotificationAction,
  getAdminFeedback,
  adminFeedbackAction,
  type BroadcastItem,
  type FeedbackItem,
} from "../api/admin"

interface BroadcastTemplate {
  id: string
  category: string
  title: string
  message: string
  action_url: string
  action_label: string
  notification_type: string
}

const DEFAULT_BROADCAST_TEMPLATES: BroadcastTemplate[] = [
  {
    id: "trial_ended_upgrade",
    category: "⏳ Trial Ended · Paid Pass",
    title: "Your 3-day free trial ended - unlock full semester access",
    message:
      "Your progress is safely saved. Activate your 120-day Semester Pass (GHS 80, or from GHS 12) to unlock all past questions, full CBT mock exams, practice guides & AI Tutor.",
    action_url: "/subscribe",
    action_label: "View Plans (From GHS 12)",
    notification_type: "WARNING",
  },
  {
    id: "trial_ending_soon",
    category: "⏰ Trial Ending Soon",
    title: "Your free trial ends soon - keep your momentum",
    message:
      "You have been making solid progress on NursifyGH. Upgrade to the 120-day Semester Pass (GHS 80, or from GHS 12) before your trial ends so you never lose access to CBT mocks and past questions.",
    action_url: "/subscribe",
    action_label: "Upgrade (From GHS 12)",
    notification_type: "WARNING",
  },
  {
    id: "cbt_simulator",
    category: "🖥️ CBT Mock Exam",
    title: "Test yourself under real N&MC CBT exam timing",
    message:
      "Take a timed 60-question CBT mock exam with instant scoring and detailed clinical rationales. Practising under real exam pressure is the fastest way to boost your pass mark.",
    action_url: "/cbt-simulator",
    action_label: "Start CBT Mock",
    notification_type: "EXAM",
  },
  {
    id: "ai_tutor_photo",
    category: "🩺 AI Tutor & Photo Solver",
    title: "Snap any past question or ward case for instant answers",
    message:
      "Stuck on a tough pharmacology calculation, patho concept, or past question? Open the NursifyGH AI Tutor, snap a photo or type your question, and get clear step-by-step explanations.",
    action_url: "/ai-tutor",
    action_label: "Open AI Tutor",
    notification_type: "FEATURE",
  },
  {
    id: "osce_careplans",
    category: "🏥 OSCE & Care Plans",
    title: "Master your OSCE stations & NANDA-I care plans faster",
    message:
      "Drill step-by-step clinical procedures with the 10-minute OSCE timer and build complete NANDA-I, NIC & NOC nursing care plans in minutes before ward practicals.",
    action_url: "/careplans",
    action_label: "Practice OSCE & Care Plans",
    notification_type: "FEATURE",
  },
  {
    id: "milestone_19k",
    category: "🎉 123,500+ Questions Live",
    title: "123,500+ MCQs now live across all 13 N&MC, AHPC & MDC programmes",
    message:
      "Full question banks with clinical rationales are live across all 13 N&MC, AHPC & MDC programmes (Levels 100–600). Pick your programme and solve 20 targeted questions today.",
    action_url: "/courses",
    action_label: "Browse Courses",
    notification_type: "SUCCESS",
  },
  {
    id: "ambassador_ghs5",
    category: "💰 Earn Up to GHS 16 / Classmate",
    title: "Earn up to GHS 16.00 cash for every classmate you invite",
    message:
      "Join the NursifyGH Campus Ambassador Hub! Share your personal referral code with your class group and earn GHS 2.50 (7-Day Sprint), GHS 6.00 (Monthly), or GHS 16.00 (Semester Pass) straight to MoMo for every colleague who subscribes.",
    action_url: "/ambassador",
    action_label: "Open Ambassador Hub",
    notification_type: "FEATURE",
  },
  {
    id: "exam_focus",
    category: "📅 Exam Countdown Focus",
    title: "N&MC exams are close - revise smart this week",
    message:
      "Check your weakest 3 courses in Performance Analytics, complete 1 timed CBT mock this week, and solve at least 20 past questions daily. Small daily wins build distinction grades.",
    action_url: "/analytics",
    action_label: "Check Weak Areas",
    notification_type: "EXAM",
  },
  {
    id: "first_quiz_welcome",
    category: "👋 First Quiz Welcome",
    title: "Welcome to NursifyGH - start your first 10-question drill",
    message:
      "Ready to test your knowledge? Open your programme courses and take a quick 10-question practice quiz with instant clinical rationales to see where you stand.",
    action_url: "/courses",
    action_label: "Start First Quiz",
    notification_type: "SUCCESS",
  },
  {
    id: "inactive_checkin",
    category: "🔄 Study Check-In",
    title: "We saved your study spot - 15 mins of revision today?",
    message:
      "Even 15 minutes of past questions or smart flashcards today keeps clinical concepts fresh for exams. Jump back into your dashboard and pick up right where you stopped.",
    action_url: "/dashboard",
    action_label: "Continue Revision",
    notification_type: "INFO",
  },
  {
    id: "install_app",
    category: "📲 Install App on Phone",
    title: "Install NursifyGH on your phone home screen",
    message:
      "Get 1-tap access, smoother offline revision, and lower data usage: on Android Chrome tap the 3 dots (⋮) -> 'Install app'; on iPhone Safari tap Share -> 'Add to Home Screen'.",
    action_url: "/dashboard",
    action_label: "Got It",
    notification_type: "FEATURE",
  },
  {
    id: "founder_thank_you",
    category: "🙏 Founder Note",
    title: "Thank you for studying with NursifyGH",
    message:
      "Every quiz you solve, mock exam you finish, and feedback note you send helps us build the best exam-prep companion for Ghanaian nursing & midwifery students. Keep pushing!",
    action_url: "/dashboard",
    action_label: "Back to Dashboard",
    notification_type: "SUCCESS",
  },
]

export default function AdminNotificationsPage() {

    function isFeedbackResolved(fb: any): boolean {
        if (!fb) return false
        if (typeof fb.resolved === "boolean") return fb.resolved
        if (typeof fb.is_resolved === "boolean") return fb.is_resolved
        const st = String(fb.status || fb.state || "").toUpperCase()
        return st === "RESOLVED" || st === "CLOSED"
    }

    async function handleToggleFeedbackResolved(fb: any) {
        if (!fb || !fb.id || togglingFeedbackId === fb.id) return
        const nextResolved = !isFeedbackResolved(fb)
        setTogglingFeedbackId(fb.id)
        try {
            await adminFeedbackAction({
                action: nextResolved ? "resolve" : "reopen",
                feedback_id: fb.id,
                resolved: nextResolved,
                status: nextResolved ? "RESOLVED" : "OPEN",
            } as any).catch(async () => {
                await api.post("/api/accounts/admin/notifications/feedback/", {
                    feedback_id: fb.id,
                    resolved: nextResolved,
                    status: nextResolved ? "RESOLVED" : "OPEN",
                })
            })
            await loadAll()
        } finally {
            setTogglingFeedbackId(null)
        }
    }


    const [selectedFeedbackIds, setSelectedFeedbackIds] = useState<string[]>([])
    const [togglingFeedbackId, setTogglingFeedbackId] = useState<string | null>(null)
    const [selectedFeedbackOnly, setSelectedFeedbackOnly] = useState(false)
    const [feedbackStatusFilter, setFeedbackStatusFilter] = useState<"all" | "unresolved" | "resolved">("all")
    const [feedbackReplyFilter, setFeedbackReplyFilter] = useState<"all" | "unreplied" | "replied">("all")
    const [feedbackSearch, setFeedbackSearch] = useState("")
    const [bulkFeedbackModalOpen, setBulkFeedbackModalOpen] = useState(false)
    const [bulkFeedbackReply, setBulkFeedbackReply] = useState("")
    const [bulkFeedbackResolve, setBulkFeedbackResolve] = useState(true)
    const [sendingBulkFeedback, setSendingBulkFeedback] = useState(false)
    const [bulkFeedbackStatus, setBulkFeedbackStatus] = useState("")

    const FEEDBACK_REPLY_PRESETS = [
        {
            id: "received",
            label: "Thanks & In Review",
            text: "Hi {first_name}, thank you for sharing your feedback with NursifyGH. Our team has reviewed your note and is working on an update.",
        },
        {
            id: "fixed",
            label: "Issue Resolved",
            text: "Hi {first_name}, the issue you reported on NursifyGH has now been resolved. Please refresh the app and let us know if you need further help.",
        },
        {
            id: "request",
            label: "Study Request Noted",
            text: "Hi {first_name}, thanks for your suggestion! We have logged your study material/feature request for our upcoming NursifyGH update.",
        },
    ]

    function toggleSelectFeedback(id: string) {
        setSelectedFeedbackIds((prev) =>
            prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
        )
    }

    function openBulkFeedbackComposer() {
        setBulkFeedbackStatus("")
        if (!bulkFeedbackReply.trim()) {
            setBulkFeedbackReply(FEEDBACK_REPLY_PRESETS[0].text)
        }
        setBulkFeedbackModalOpen(true)
    }

    async function handleBulkResolveFeedback(itemsToResolve: any[]) {
        if (!itemsToResolve.length || sendingBulkFeedback) return
        setSendingBulkFeedback(true)
        setBulkFeedbackStatus("")
        let okCount = 0
        try {
            for (const fb of itemsToResolve) {
                const payload: Record<string, any> = {
                    feedback_id: fb.id,
                    status: "RESOLVED",
                    resolved: true,
                    reply: fb.admin_reply || fb.reply || "Resolved by admin.",
                }
                const res = await api.post("/api/accounts/admin/notifications/feedback/", payload).catch(async () =>
                    api.post("/api/accounts/admin/feedback/reply/", payload)
                )
                if (res && (res.status === 200 || res.status === 201)) {
                    okCount += 1
                }
            }
            setBulkFeedbackStatus(`Marked ${okCount} of ${itemsToResolve.length} feedback item(s) as resolved.`)
            await loadAll()
        } catch (err: any) {
            setBulkFeedbackStatus(err?.response?.data?.detail || "Could not update all selected items.")
        } finally {
            setSendingBulkFeedback(false)
        }
    }

    async function handleBulkSendReply(targetItems: any[]) {
        if (!targetItems.length || !bulkFeedbackReply.trim() || sendingBulkFeedback) return
        setSendingBulkFeedback(true)
        setBulkFeedbackStatus("")
        let sent = 0
        try {
            for (const fb of targetItems) {
                const firstName =
                    (fb.user_name || fb.full_name || fb.student_name || fb.user_email || "Student")
                        .trim()
                        .split(/\s+/)[0] || "Student"
                const personalized = bulkFeedbackReply.replace(/\{first_name\}/g, firstName)
                const payload: Record<string, any> = {
                    feedback_id: fb.id,
                    reply: personalized,
                    admin_reply: personalized,
                    resolved: bulkFeedbackResolve,
                    status: bulkFeedbackResolve ? "RESOLVED" : "REVIEWED",
                }
                await api.post("/api/accounts/admin/notifications/feedback/", payload).catch(async () =>
                    api.post("/api/accounts/admin/feedback/reply/", payload)
                )
                sent += 1
            }
            setBulkFeedbackStatus(
                `Sent personalized reply to ${sent} student(s)${bulkFeedbackResolve ? " and marked resolved" : ""}.`
            )
            await loadAll()
            setTimeout(() => {
                setBulkFeedbackModalOpen(false)
                setBulkFeedbackStatus("")
            }, 900)
        } catch (err: any) {
            setBulkFeedbackStatus(err?.response?.data?.detail || "Failed to send bulk reply.")
        } finally {
            setSendingBulkFeedback(false)
        }
    }

  const [tab, setTab] = useState<"broadcasts" | "feedback">(() => {
    try {
      return new URLSearchParams(window.location.search).get("tab") === "feedback" ? "feedback" : "broadcasts"
    } catch {
      return "broadcasts"
    }
  })
  const [broadcasts, setBroadcasts] = useState<BroadcastItem[]>([])
  const [feedbackList, setFeedbackList] = useState<FeedbackItem[]>([])
  const [templates, setTemplates] = useState<BroadcastTemplate[]>(DEFAULT_BROADCAST_TEMPLATES)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [generatingAi, setGeneratingAi] = useState(false)
  const [aiTopic, setAiTopic] = useState("")
  const [error, setError] = useState("")
  const [notice, setNotice] = useState("")

  const [title, setTitle] = useState("")
  const [message, setMessage] = useState("")
  const [notificationType, setNotificationType] = useState("INFO")
  const [targetProgram, setTargetProgram] = useState("")
  const [targetLevel, setTargetLevel] = useState<string>("")
  const [targetPaidOnly, setTargetPaidOnly] = useState(false)
  const [targetUninstalledOnly, setTargetUninstalledOnly] = useState(false)
  const [audienceSegment, setAudienceSegment] = useState<"all" | "past_inactive">("all")
  const [actionUrl, setActionUrl] = useState("")
  const [actionLabel, setActionLabel] = useState("")
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({})

  async function loadAll() {
    setLoading(true)
    setError("")
    try {
      const [notifRes, fbRes, tplRes] = await Promise.all([
        getAdminNotifications(),
        getAdminFeedback(),
        api.get("/accounts/admin/broadcast-templates/").catch(() => ({ data: { templates: [] } })),
      ])
      setBroadcasts(notifRes?.broadcasts || notifRes?.results || [])
      setFeedbackList(fbRes?.items || fbRes?.feedback || fbRes?.results || [])
      const apiTemplates = tplRes?.data?.templates
      setTemplates(Array.isArray(apiTemplates) && apiTemplates.length > 0 ? apiTemplates : DEFAULT_BROADCAST_TEMPLATES)
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.response?.data?.detail || "Failed to load data.")
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { loadAll() }, [])

  function applyTemplate(tpl: BroadcastTemplate) {
    setTitle(tpl.title)
    setMessage(tpl.message)
    setNotificationType(tpl.notification_type || "INFO")
    setActionUrl(tpl.action_url || "")
    setActionLabel(tpl.action_label || "")
    setTargetUninstalledOnly(tpl.id === "install_app")
    if (tpl.id === "inactive_checkin") {
      setAudienceSegment("past_inactive")
    }
    setNotice(`Loaded "${tpl.category}" into New Broadcast below - review audience and tap Publish Broadcast.`)
    window.setTimeout(() => {
      document.getElementById("new-broadcast-form")?.scrollIntoView({ behavior: "smooth", block: "start" })
    }, 80)
  }

  async function handleGenerateAi() {
    if (aiTopic.trim().length < 5) {
      setError("Describe the topic in at least 5 characters.")
      return
    }
    setGeneratingAi(true)
    setError("")
    try {
      const { data } = await api.post("/accounts/admin/generate-broadcast/", { topic: aiTopic.trim() })
      if (data?.title) setTitle(data.title)
      if (data?.message) setMessage(data.message)
      if (data?.suggested_type) setNotificationType(data.suggested_type)
      if (typeof data?.suggested_action_url === "string") setActionUrl(data.suggested_action_url)
      if (typeof data?.suggested_action_label === "string") setActionLabel(data.suggested_action_label)
      setNotice("AI draft generated.")
    } catch (err: any) {
      setError(err?.response?.data?.error || "Could not generate AI broadcast.")
    } finally {
      setGeneratingAi(false)
    }
  }

  function loadInstallAppPreset() {
    setTitle("Install NursifyGH on Your Phone Home Screen")
    setMessage(
      "Get faster 1-tap access, smoother offline revision, and lower data usage by adding NursifyGH to your home screen:\n" +
      "• Android (Chrome): Tap the 3 dots (⋮) at the top right, then tap \"Install app\" or \"Add to Home screen\".\n" +
      "• iPhone (Safari): Tap the Share button (□↑), then tap \"Add to Home Screen\"."
    )
    setNotificationType("FEATURE")
    setTargetUninstalledOnly(true)
    setActionUrl("/dashboard")
    setActionLabel("Got It")
    setNotice("Loaded Install App Reminder preset (auto-hides once a student installs the app).")
  }

  async function handleOneClickInstallBroadcast() {
    setSubmitting(true)
    setError("")
    setNotice("")
    try {
      await adminNotificationAction({
        action: "create_broadcast",
        title: "Install NursifyGH on Your Phone Home Screen",
        message:
          "Get faster 1-tap access, smoother offline revision, and lower data usage by adding NursifyGH to your home screen:\n" +
          "• Android (Chrome): Tap the 3 dots (⋮) at the top right, then tap \"Install app\" or \"Add to Home screen\".\n" +
          "• iPhone (Safari): Tap the Share button (□↑), then tap \"Add to Home Screen\".",
        notification_type: "FEATURE",
        target_program: targetProgram,
        target_level: targetLevel ? Number(targetLevel) : null,
        target_paid_only: targetPaidOnly,
        target_uninstalled_only: true,
        audience_segment: "all",
        action_url: "/dashboard",
        action_label: "Got It",
      })
      setNotice("Published 1-click Install App Reminder to all students who have not installed the app yet!")
      await loadAll()
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.response?.data?.detail || "Could not publish install reminder.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleCreateBroadcast(e: React.FormEvent) {
    e.preventDefault()
    if (!title.trim() || !message.trim()) return
    setSubmitting(true)
    setError("")
    setNotice("")
    try {
      await adminNotificationAction({
        action: "create_broadcast",
        title: title.trim(),
        message: message.trim(),
        notification_type: notificationType,
        target_program: targetProgram,
        target_level: targetLevel ? Number(targetLevel) : null,
        target_paid_only: targetPaidOnly,
        target_uninstalled_only: targetUninstalledOnly,
        audience_segment: audienceSegment,
        action_url: actionUrl.trim() && !actionUrl.trim().startsWith("/") && !actionUrl.trim().startsWith("http") ? `/${actionUrl.trim()}` : actionUrl.trim(),
        action_label: actionLabel.trim(),
      })
      setTitle("")
      setMessage("")
      setActionUrl("")
      setActionLabel("")
      setTargetUninstalledOnly(false)
      setNotice("Broadcast published successfully!")
      await loadAll()
    } catch (err: any) {
      setError(err?.response?.data?.error || err?.response?.data?.detail || "Could not create broadcast.")
    } finally {
      setSubmitting(false)
    }
  }

  async function handleBroadcastAction(action: "toggle_broadcast" | "delete_broadcast", broadcastId: string) {
    setError("")
    setNotice("")
    try {
      await adminNotificationAction({ action, broadcast_id: broadcastId })
      setNotice("Broadcast updated.")
      await loadAll()
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to update broadcast.")
    }
  }

  async function handleFeedbackReply(feedbackId: string) {
    const response = (replyDrafts[feedbackId] || "").trim()
    if (!response) return
    setError("")
    setNotice("")
    try {
      await adminFeedbackAction({ action: "reply", feedback_id: feedbackId, response })
      setNotice("Reply sent and student notified!")
      await loadAll()
    } catch (err: any) {
      setError(err?.response?.data?.error || "Failed to send reply.")
    }
  }

    const normalizedSearch = feedbackSearch.trim().toLowerCase()
    useEffect(() => {
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key !== "Escape") return
            if (bulkFeedbackModalOpen) {
                setBulkFeedbackModalOpen(false)
            } else if (feedbackSearch.trim().length > 0) {
                setFeedbackSearch("")
                setFeedbackReplyFilter("all")
            }
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [bulkFeedbackModalOpen, feedbackSearch])

    const hasFeedbackReply = (fb: any) =>
        Boolean(String(fb?.admin_reply || fb?.reply || fb?.response || fb?.resolved_response || "").trim())
    const filteredFeedback = (feedbackList || []).filter((fb: any) => {
        if (feedbackStatusFilter === "resolved" && !isFeedbackResolved(fb)) return false
        if (feedbackStatusFilter === "unresolved" && isFeedbackResolved(fb)) return false
        if (selectedFeedbackOnly && !selectedFeedbackIds.includes(fb.id)) return false
        if (feedbackReplyFilter === "unreplied" && hasFeedbackReply(fb)) return false
        if (feedbackReplyFilter === "replied" && !hasFeedbackReply(fb)) return false
        if (normalizedSearch) {
            const haystack = [
                fb.user_name,
                fb.full_name,
                fb.student_name,
                fb.user_email,
                fb.email,
                fb.message,
                fb.comment,
                fb.body,
                fb.feedback_type,
            ]
                .filter(Boolean)
                .join(" ")
                .toLowerCase()
            if (!haystack.includes(normalizedSearch)) return false
        }
        return true
    })


  return (
    <AppShell>
      <div className="max-w-6xl mx-auto px-4 py-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Admin Broadcasts &amp; Student Feedback</h1>
            <p className="text-sm text-slate-600">Send targeted announcements and reply to student feedback.</p>
          </div>
          <div className="inline-flex rounded-xl bg-slate-100 p-1">
            <button type="button" onClick={() => setTab("broadcasts")} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === "broadcasts" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600"}`}>
              Broadcasts ({broadcasts.length})
            </button>
            <button type="button" onClick={() => setTab("feedback")} className={`px-4 py-2 rounded-lg text-sm font-medium ${tab === "feedback" ? "bg-white text-emerald-700 shadow-sm" : "text-slate-600"}`}>
              Student Feedback ({feedbackList.length})
            </button>
          </div>
        </div>

        {error && <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">{error}</div>}
        {notice && <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">{notice}</div>}

        <div className="mb-6"><AdminOutreachPanel /></div>
          {tab === "broadcasts" ? (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-1 space-y-4">
              <div className="bg-amber-50/90 rounded-2xl border border-amber-300 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-extrabold uppercase text-amber-950">App Install Outreach</p>
                  <span className="rounded-full bg-amber-200/80 px-2 py-0.5 text-[10px] font-bold text-amber-950">
                    Auto-hides on install
                  </span>
                </div>
                <p className="text-xs text-amber-900 leading-snug">
                  Notify browser-only students to install NursifyGH on their phone home screen. Automatically disappears once they install.
                </p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    disabled={submitting}
                    onClick={handleOneClickInstallBroadcast}
                    className="flex-1 rounded-xl bg-amber-600 hover:bg-amber-700 px-3 py-2 text-xs font-extrabold text-white disabled:opacity-50"
                  >
                    {submitting ? "Publishing..." : "1-Click Publish Reminder"}
                  </button>
                  <button
                    type="button"
                    onClick={loadInstallAppPreset}
                    className="rounded-xl border border-amber-400 bg-white hover:bg-amber-100/60 px-3 py-2 text-xs font-bold text-amber-950"
                  >
                    Edit Draft
                  </button>
                </div>
              </div>

              <div className="bg-emerald-50/70 rounded-2xl border border-emerald-200 p-4 space-y-2.5">
                <p className="text-xs font-bold uppercase text-emerald-800">AI Broadcast Writer</p>
                <div className="flex gap-2">
                  <input type="text" value={aiTopic} onChange={(e) => setAiTopic(e.target.value)} placeholder="Topic hint..." className="flex-1 rounded-xl border border-emerald-300 bg-white px-3 py-2 text-xs" />
                  <button type="button" disabled={generatingAi} onClick={handleGenerateAi} className="rounded-xl bg-emerald-700 px-3 py-2 text-xs font-semibold text-white">
                    {generatingAi ? "..." : "Draft"}
                  </button>
                </div>
                <div className="pt-1 space-y-1">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <span className="text-[11px] font-bold text-slate-700">Audience Segment</span>
                      <button
                        type="button"
                        onClick={() => {
                          setAudienceSegment("all")
                          setTargetProgram("")
                          setTargetLevel("")
                          setTargetPaidOnly(false)
                          setTargetUninstalledOnly(false)
                          setNotice("Selected all users and cleared narrow outreach filters.")
                        }}
                        className="rounded-md border border-emerald-300 bg-white px-2 py-0.5 text-[10px] font-bold text-emerald-800 hover:bg-emerald-100 transition-colors"
                      >
                        Select All
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setAudienceSegment("past_inactive")
                          setNotice("Selected past / inactive users for outreach.")
                        }}
                        className="rounded-md border border-amber-300 bg-white px-2 py-0.5 text-[10px] font-bold text-amber-900 hover:bg-amber-100 transition-colors"
                      >
                        Select Inactive
                      </button>
                    </div>
                    <div className="inline-flex rounded-lg border border-emerald-200 bg-white p-0.5 text-[11px] font-bold">
                      <button
                        type="button"
                        onClick={() => setAudienceSegment("all")}
                        className={`rounded-md px-2.5 py-0.5 transition-colors ${
                          audienceSegment === "all"
                            ? "bg-emerald-700 text-white"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        All Users
                      </button>
                      <button
                        type="button"
                        onClick={() => setAudienceSegment("past_inactive")}
                        className={`rounded-md px-2.5 py-0.5 transition-colors ${
                          audienceSegment === "past_inactive"
                            ? "bg-amber-600 text-white"
                            : "text-slate-600 hover:text-slate-900"
                        }`}
                      >
                        Past / Inactive Users
                      </button>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-500">
                    {audienceSegment === "past_inactive"
                      ? "Targeting past / inactive users - ideal for WhatsApp group invites & comeback check-ins."
                      : "Targeting all matching registered users."}
                  </p>
                  {audienceSegment === "past_inactive" && (
                    <button
                      type="button"
                      onClick={() => {
                        setTitle("We Miss You on NursifyGH - Resume Your Revision")
                        setMessage(
                          "Hi student, it has been a while since your last study session on NursifyGH.\n\n" +
                          "Jump back in to practice exam-style questions, review GHS Standard Treatment Guidelines & quick clinical references, and stay sharp for upcoming tests."
                        )
                        setNotificationType("INFO")
                        setActionUrl("/dashboard")
                        setActionLabel("Continue Revision")
                        setNotice("Loaded re-engagement message preset for past / inactive users.")
                      }}
                      className="mt-1 inline-flex items-center rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-950 hover:bg-amber-100 transition-colors"
                    >
                      Load Re-engagement Preset
                    </button>
                  )}
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-emerald-200 p-4 space-y-3 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-900">
                      Ready-to-Send Best Messages ({templates.length})
                    </p>
                    <p className="text-[11px] text-slate-500">
                      Tap any proven message below to load it into the broadcast form.
                    </p>
                  </div>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2 max-h-[340px] overflow-y-auto pr-0.5">
                  {templates.map((tpl) => (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => applyTemplate(tpl)}
                      className="text-left rounded-xl border border-slate-200 hover:border-emerald-400 bg-slate-50/70 hover:bg-emerald-50/60 p-2.5 transition-colors space-y-1"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold text-emerald-800">{tpl.category}</span>
                        <span className="text-[10px] font-bold text-brand-700">Use →</span>
                      </div>
                      <div className="text-xs font-bold text-slate-900 line-clamp-1">{tpl.title}</div>
                      <div className="text-[11px] text-slate-600 line-clamp-2 leading-snug">{tpl.message}</div>
                    </button>
                  ))}
                </div>
              </div>

              <form id="new-broadcast-form" onSubmit={handleCreateBroadcast} className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4 shadow-sm">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-base font-semibold text-slate-900">New Broadcast</h2>
                  <button
                    type="button"
                    onClick={() => {
                      setTitle("")
                      setMessage("")
                      setActionUrl("")
                      setActionLabel("")
                      setNotice("Cleared broadcast draft fields.")
                    }}
                    className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    Clear Draft
                  </button>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Title</label>
                  <input type="text" required value={title} onChange={(e) => setTitle(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-700 mb-1">Message</label>
                  <textarea required rows={4} value={message} onChange={(e) => setMessage(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Type</label>
                    <select value={notificationType} onChange={(e) => setNotificationType(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                      <option value="INFO">Info</option>
                      <option value="SUCCESS">Success</option>
                      <option value="WARNING">Warning</option>
                      <option value="FEATURE">Feature</option>
                      <option value="EXAM">Exam</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Program</label>
                    <select value={targetProgram} onChange={(e) => setTargetProgram(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                      <option value="">All Programs</option>
                      <option value="GENERAL">RGN</option>
                      <option value="MIDWIFERY">RM</option>
                      <option value="PSYCHIATRIC">RPN</option>
                      <option value="COMMUNITY">CHN</option>
                      <option value="NAC">NAC</option>
                      <option value="NAP">NAP</option>
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 items-center">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Level</label>
                    <select value={targetLevel} onChange={(e) => setTargetLevel(e.target.value)} className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm">
                      <option value="">All Levels</option>
                      <option value="100">Level 100</option>
                      <option value="200">Level 200</option>
                      <option value="300">Level 300</option>
                    </select>
                  </div>
                  <label className="flex items-center gap-2 pt-5 text-xs font-medium text-slate-700">
                    <input type="checkbox" checked={targetPaidOnly} onChange={(e) => setTargetPaidOnly(e.target.checked)} />
                    Paid only
                  </label>
                </div>
                <label className="flex items-center gap-2 text-xs font-medium text-slate-700">
                  <input type="checkbox" checked={targetUninstalledOnly} onChange={(e) => setTargetUninstalledOnly(e.target.checked)} />
                  Only students who haven&apos;t installed the app yet (auto-hides after install)
                </label>
                <div className="flex items-center justify-between pt-1">
                  <span className="text-[11px] text-slate-500">
                    Segment: <strong className="text-slate-700">{audienceSegment === "past_inactive" ? "Past / Inactive" : "All Users"}</strong>
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setAudienceSegment("all")
                      setTargetProgram("")
                      setTargetLevel("")
                      setTargetPaidOnly(false)
                      setTargetUninstalledOnly(false)
                      setNotice("Reset audience segment and targeting filters to defaults.")
                    }}
                    className="rounded-lg border border-slate-300 bg-slate-50 px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition-colors"
                  >
                    Reset Targeting
                  </button>
                </div>
                <div className="hidden">
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Action URL</label>
                    <input type="text" value={actionUrl} onChange={(e) => setActionUrl(e.target.value)} placeholder="/courses" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Button Label</label>
                    <input type="text" value={actionLabel} onChange={(e) => setActionLabel(e.target.value)} placeholder="Practice Now" className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                  </div>
                </div>
                <button type="submit" disabled={submitting} className="w-full rounded-xl bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white hover:bg-emerald-800 disabled:opacity-50">
                  {submitting ? "Sending..." : "Publish Broadcast"}
                </button>
              </form>
            </div>

            <div className="lg:col-span-2 space-y-3">
              {loading ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">Loading...</div>
              ) : broadcasts.length === 0 ? (
                <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">No broadcasts yet.</div>
              ) : (
                broadcasts.map((item) => (
                  <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-xs">
                        <span className={`px-2 py-0.5 rounded-full font-semibold ${item.is_active ? "bg-emerald-100 text-emerald-800" : "bg-slate-100 text-slate-600"}`}>
                          {item.status || (item.is_active ? "LIVE" : "INACTIVE")}
                        </span>
                        <span className="text-slate-500">{item.target_program || "All Programs"} · {item.target_level ? `Level ${item.target_level}` : "All Levels"}</span>
                        {item.target_uninstalled_only && (
                          <span className="px-2 py-0.5 rounded-full font-semibold bg-amber-100 text-amber-900">
                            Not Installed Only
                          </span>
                        )}
                      </div>
                      <h3 className="text-base font-semibold text-slate-900">{item.title}</h3>
                      <p className="text-sm text-slate-600 whitespace-pre-line">{item.message}</p>
                    </div>
                    <div className="flex gap-2 shrink-0">
                      <button type="button" onClick={() => handleBroadcastAction("toggle_broadcast", item.id)} className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-medium">
                        {item.is_active ? "Deactivate" : "Activate"}
                      </button>
                      <button type="button" onClick={() => handleBroadcastAction("delete_broadcast", item.id)} className="rounded-lg border border-red-200 px-3 py-1.5 text-xs font-medium text-red-600">
                        Delete
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4">
<div className="mb-2.5 flex flex-wrap items-center gap-1.5 text-xs">
              {(
                [
                  { id: "all", label: `All (${(feedbackList || []).length})` },
                  { id: "unresolved", label: `Unresolved (${(feedbackList || []).filter((x) => !isFeedbackResolved(x)).length})` },
                  { id: "resolved", label: `Resolved (${(feedbackList || []).filter((x) => isFeedbackResolved(x)).length})` },
                ] as const
              ).map((pill) => {
                const active = feedbackStatusFilter === pill.id
                return (
                  <button
                    key={pill.id}
                    type="button"
                    onClick={() => setFeedbackStatusFilter(pill.id)}
                    className={`rounded-full px-3 py-1 font-bold border transition-colors ${
                      active
                        ? "bg-emerald-700 text-white border-emerald-700"
                        : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                    }`}
                  >
                    {pill.label}
                  </button>
                )
              })}
              <div className="relative flex-1 min-w-[200px] sm:max-w-xs ml-auto">
                <input
                  type="search"
                  value={feedbackSearch}
                  onChange={(e) => setFeedbackSearch(e.target.value)}
                  placeholder="Search student name, email, message..."
                  aria-label="Search student feedback"
                  className="w-full rounded-full border border-slate-300 bg-white px-3.5 py-1 text-xs text-slate-800 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
                />
                {feedbackSearch && (
                  <button
                    type="button"
                    onClick={() => { setFeedbackSearch(""); setFeedbackReplyFilter("all"); }}
                    aria-label="Clear feedback search"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[11px] font-bold text-slate-400 hover:text-slate-700"
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {(feedbackStatusFilter !== "all" || feedbackReplyFilter !== "all" || selectedFeedbackOnly || feedbackSearch.trim().length > 0) && (
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-emerald-200/80 bg-emerald-50/60 px-3 py-1.5 text-[11px] text-slate-700">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-bold text-emerald-900">Active filters:</span>
                  {feedbackStatusFilter !== "all" && (
                    <button type="button" onClick={() => setFeedbackStatusFilter("unresolved")} title="Filter unresolved student feedback" className="inline-flex items-center cursor-pointer hover:opacity-80 transition-opacity"><button type="button" onClick={() => setFeedbackStatusFilter("resolved")} title="Filter resolved student feedback" className="inline-flex items-center cursor-pointer hover:opacity-80 transition-opacity"><span className="rounded-full bg-white px-2 py-0.5 font-semibold text-slate-800 border border-emerald-200">
                      Status: {feedbackStatusFilter === "resolved" ? "Resolved" : "Unresolved"}
                    </span></button></button>
                  )}
                  {selectedFeedbackOnly && (
                    <span className="rounded-full bg-white px-2 py-0.5 font-semibold text-slate-800 border border-emerald-200">
                      Selected Only ({selectedFeedbackIds.length})
                    </span>
                  )}
                  {feedbackSearch.trim().length > 0 && (
                    <span className="rounded-full bg-white px-2 py-0.5 font-semibold text-slate-800 border border-emerald-200">
                      Search: &ldquo;{feedbackSearch.trim()}&rdquo;
                    </span>
                  )}
                  {feedbackReplyFilter !== "all" && (
                    <span className="rounded-full bg-white px-2 py-0.5 font-semibold text-slate-800 border border-emerald-200">
                      Reply: {feedbackReplyFilter === "replied" ? "Replied" : "Unreplied"}
                    </span>
                  )}
                  <span className="text-slate-500">
                    ({filteredFeedback.length} match{filteredFeedback.length === 1 ? "" : "es"})
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setFeedbackStatusFilter("all")
                    setFeedbackReplyFilter("all")
                    setSelectedFeedbackOnly(false)
                    setFeedbackSearch("")
                  }}
                  className="font-bold text-emerald-800 underline hover:text-emerald-950"
                >
                  Clear filters
                </button>
              </div>
            )}
            <div className="mb-3 rounded-xl border border-border bg-slate-50 px-3.5 py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const visibleIds = filteredFeedback.map((x) => x.id).filter(Boolean)
                    const allChecked = visibleIds.length > 0 && visibleIds.every((id) => selectedFeedbackIds.includes(id))
                    if (allChecked) {
                      setSelectedFeedbackIds((prev) => prev.filter((id) => !visibleIds.includes(id)))
                    } else {
                      setSelectedFeedbackIds((prev) => Array.from(new Set([...prev, ...visibleIds])))
                    }
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-bold text-slate-800 hover:bg-slate-100"
                >
                  {filteredFeedback.length > 0 && filteredFeedback.every((x) => selectedFeedbackIds.includes(x.id))
                    ? `Unselect All (${filteredFeedback.length})`
                    : `Select All (${filteredFeedback.length})`}
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const visibleIds = filteredFeedback.map((x: any) => x.id).filter(Boolean)
                    if (visibleIds.length === 0) {
                      setNotice("No visible feedback items to select.")
                      return
                    }
                    setSelectedFeedbackIds((prev) => Array.from(new Set([...prev, ...visibleIds])))
                    setNotice(`Selected all ${visibleIds.length} visible feedback item${visibleIds.length === 1 ? "" : "s"}.`)
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-bold text-slate-800 hover:bg-slate-100 transition-colors"
                >
                  Select All Visible ({filteredFeedback.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const visibleIds = Array.from(new Set(filteredFeedback.map((x: any) => x.id).filter(Boolean)))
                    if (visibleIds.length === 0) {
                      setNotice("No visible feedback items to select.")
                      return
                    }
                    setSelectedFeedbackIds(visibleIds)
                    setNotice(`Selected only the ${visibleIds.length} visible feedback item${visibleIds.length === 1 ? "" : "s"}.`)
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-bold text-slate-800 hover:bg-slate-100 transition-colors"
                >
                  Select Visible Only
                </button>
                <button
                  type="button"
                  onClick={() => {
                    if (selectedFeedbackIds.length === 0) {
                      setNotice("No feedback items are currently selected.")
                      return
                    }
                    const clearedCount = selectedFeedbackIds.length
                    setSelectedFeedbackIds([])
                    setSelectedFeedbackOnly(false)
                    setNotice(`Cleared selection of ${clearedCount} feedback item${clearedCount === 1 ? "" : "s"}.`)
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Clear Selection ({selectedFeedbackIds.length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const unresolvedIds = filteredFeedback
                      .filter((x: any) => !isFeedbackResolved(x))
                      .map((x: any) => x.id)
                      .filter(Boolean)
                    if (unresolvedIds.length === 0) {
                      setNotice("No unresolved feedback items match the current view.")
                      return
                    }
                    setSelectedFeedbackIds((prev) => Array.from(new Set([...prev, ...unresolvedIds])))
                    setNotice(`Selected ${unresolvedIds.length} unresolved feedback item${unresolvedIds.length === 1 ? "" : "s"}.`)
                  }}
                  className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 font-bold text-amber-950 hover:bg-amber-100 transition-colors"
                >
                  Select Unresolved ({filteredFeedback.filter((x: any) => !isFeedbackResolved(x)).length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const resolvedIds = filteredFeedback
                      .filter((x: any) => isFeedbackResolved(x))
                      .map((x: any) => x.id)
                      .filter(Boolean)
                    if (resolvedIds.length === 0) {
                      setNotice("No resolved feedback items match the current view.")
                      return
                    }
                    setSelectedFeedbackIds((prev) => Array.from(new Set([...prev, ...resolvedIds])))
                    setNotice(`Selected ${resolvedIds.length} resolved feedback item${resolvedIds.length === 1 ? "" : "s"}.`)
                  }}
                  className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 font-bold text-emerald-950 hover:bg-emerald-100 transition-colors"
                >
                  Select Resolved ({filteredFeedback.filter((x: any) => isFeedbackResolved(x)).length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const visibleIds = filteredFeedback.map((x: any) => x.id).filter(Boolean)
                    const removedCount = selectedFeedbackIds.filter((id) => visibleIds.includes(id)).length
                    if (removedCount === 0) {
                      setNotice("No visible feedback items are currently selected.")
                      return
                    }
                    setSelectedFeedbackIds((prev) => prev.filter((id) => !visibleIds.includes(id)))
                    setNotice(`Unselected ${removedCount} visible feedback item${removedCount === 1 ? "" : "s"}.`)
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Unselect Visible
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const visibleIds = filteredFeedback.map((x: any) => x.id).filter(Boolean)
                    if (visibleIds.length === 0) {
                      setNotice("No visible feedback items to invert.")
                      return
                    }
                    setSelectedFeedbackIds((prev) => {
                      const prevSet = new Set(prev)
                      const visibleSet = new Set(visibleIds)
                      const keptOutside = prev.filter((id) => !visibleSet.has(id))
                      const flippedVisible = visibleIds.filter((id) => !prevSet.has(id))
                      return [...keptOutside, ...flippedVisible]
                    })
                    setNotice(`Inverted selection across ${visibleIds.length} visible feedback item${visibleIds.length === 1 ? "" : "s"}.`)
                  }}
                  className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-bold text-slate-700 hover:bg-slate-100 transition-colors"
                >
                  Invert Visible
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const repliedIds = filteredFeedback
                      .filter((x: any) => Boolean(String(x?.admin_reply || x?.reply || x?.response || x?.resolved_response || "").trim()))
                      .map((x: any) => x.id)
                      .filter(Boolean)
                    if (repliedIds.length === 0) {
                      setNotice("No replied feedback items match the current view.")
                      return
                    }
                    setSelectedFeedbackIds((prev) => Array.from(new Set([...prev, ...repliedIds])))
                    setNotice(`Selected ${repliedIds.length} replied feedback item${repliedIds.length === 1 ? "" : "s"}.`)
                  }}
                  className="rounded-lg border border-sky-300 bg-sky-50 px-2.5 py-1 font-bold text-sky-950 hover:bg-sky-100 transition-colors"
                >
                  Select Replied ({filteredFeedback.filter((x: any) => Boolean(String(x?.admin_reply || x?.reply || x?.response || x?.resolved_response || "").trim())).length})
                </button>
                <button
                  type="button"
                  onClick={() => {
                    const unrepliedIds = filteredFeedback
                      .filter((x: any) => !Boolean(String(x?.admin_reply || x?.reply || x?.response || x?.resolved_response || "").trim()))
                      .map((x: any) => x.id)
                      .filter(Boolean)
                    if (unrepliedIds.length === 0) {
                      setNotice("All visible feedback items already have a reply.")
                      return
                    }
                    setSelectedFeedbackIds((prev) => Array.from(new Set([...prev, ...unrepliedIds])))
                    setNotice(`Selected ${unrepliedIds.length} unreplied feedback item${unrepliedIds.length === 1 ? "" : "s"}.`)
                  }}
                  className="rounded-lg border border-violet-300 bg-violet-50 px-2.5 py-1 font-bold text-violet-950 hover:bg-violet-100 transition-colors"
                >
                  Select Unreplied ({filteredFeedback.filter((x: any) => !Boolean(String(x?.admin_reply || x?.reply || x?.response || x?.resolved_response || "").trim())).length})
                </button>
                {selectedFeedbackIds.length > 0 && (
                  <>
                    <button
                      type="button"
                      onClick={() => setSelectedFeedbackOnly((v) => !v)}
                      className={`rounded-lg px-2.5 py-1 font-bold border transition-colors ${
                        selectedFeedbackOnly
                          ? "bg-brand-700 text-white border-brand-700"
                          : "bg-white text-brand-700 border-brand-200 hover:bg-brand-50"
                      }`}
                    >
                      {selectedFeedbackOnly ? `Showing Selected (${selectedFeedbackIds.length})` : `Selected Only (${selectedFeedbackIds.length})`}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedFeedbackIds([])
                        setSelectedFeedbackOnly(false)
                        setFeedbackReplyFilter("all")
                      }}
                      className="rounded-lg border border-border bg-white px-2.5 py-1 font-semibold text-on-surface-muted hover:text-on-surface"
                    >
                      Clear ({selectedFeedbackIds.length})
                    </button>
                  </>
                )}
              </div>

              {selectedFeedbackIds.length > 0 && (
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="font-semibold text-on-surface-muted mr-1">
                    {selectedFeedbackIds.length} selected:
                  </span>
                  <button
                    type="button"
                    onClick={openBulkFeedbackComposer}
                    className="rounded-lg bg-brand-700 px-3 py-1 font-bold text-white hover:bg-brand-800"
                  >
                    Bulk Reply ({selectedFeedbackIds.length})
                  </button>
                  <button
                    type="button"
                    disabled={sendingBulkFeedback}
                    onClick={() => {
                      const chosen = (feedbackList || []).filter((x) => selectedFeedbackIds.includes(x.id))
                      handleBulkResolveFeedback(chosen)
                    }}
                    className="rounded-lg bg-emerald-700 px-3 py-1 font-bold text-white hover:bg-emerald-800 disabled:opacity-50"
                  >
                    {sendingBulkFeedback ? "Updating..." : `Mark Resolved (${selectedFeedbackIds.length})`}
                  </button>
                </div>
              )}
            </div>

            <div className="mb-2.5 flex flex-wrap items-center gap-1.5 text-xs">
              <span className="text-[11px] font-bold text-slate-600 mr-1">Reply Filter:</span>
              <button
                type="button"
                onClick={() => setFeedbackReplyFilter("all")}
                className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                  feedbackReplyFilter === "all"
                    ? "bg-slate-900 text-white"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                All ({feedbackList.length})
              </button>
              <button
                type="button"
                onClick={() => setFeedbackReplyFilter("unreplied")}
                className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                  feedbackReplyFilter === "unreplied"
                    ? "bg-violet-700 text-white"
                    : "border border-violet-300 bg-violet-50 text-violet-950 hover:bg-violet-100"
                }`}
              >
                Unreplied ({feedbackList.filter((x: any) => !hasFeedbackReply(x)).length})
              </button>
              <button
                type="button"
                onClick={() => setFeedbackReplyFilter("replied")}
                className={`rounded-lg px-2.5 py-1 font-semibold transition-colors ${
                  feedbackReplyFilter === "replied"
                    ? "bg-sky-700 text-white"
                    : "border border-sky-300 bg-sky-50 text-sky-950 hover:bg-sky-100"
                }`}
              >
                Replied ({feedbackList.filter((x: any) => hasFeedbackReply(x)).length})
              </button>
            </div>
            {feedbackList.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-sm text-slate-500">No student feedback yet.</div>
            ) : filteredFeedback.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-6 text-center space-y-2.5">
                <p className="text-sm font-medium text-slate-600">No student feedback matches your current filters.</p>
                <button
                  type="button"
                  onClick={() => {
                    setFeedbackStatusFilter("all")
                    setFeedbackReplyFilter("all")
                    setSelectedFeedbackOnly(false)
                    setFeedbackSearch("")
                  }}
                  className="inline-flex items-center rounded-xl bg-emerald-700 px-3.5 py-1.5 text-xs font-bold text-white hover:bg-emerald-800"
                >
                  Reset Filters
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFeedbackStatusFilter("unresolved")
                    setFeedbackReplyFilter("all")
                    setSelectedFeedbackOnly(false)
                    setFeedbackSearch("")
                    setNotice("Showing unresolved student feedback.")
                  }}
                  className="ml-2 inline-flex items-center rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
                >
                  Show Unresolved
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFeedbackStatusFilter("resolved")
                    setFeedbackReplyFilter("all")
                    setSelectedFeedbackOnly(false)
                    setFeedbackSearch("")
                    setNotice("Showing resolved student feedback.")
                  }}
                  className="ml-2 inline-flex items-center rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-1.5 text-xs font-bold text-emerald-950 hover:bg-emerald-100"
                >
                  Show Resolved
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFeedbackStatusFilter("all")
                    setFeedbackReplyFilter("unreplied")
                    setSelectedFeedbackOnly(false)
                    setFeedbackSearch("")
                    setNotice("Showing unreplied student feedback.")
                  }}
                  className="ml-2 inline-flex items-center rounded-xl border border-violet-300 bg-violet-50 px-3.5 py-1.5 text-xs font-bold text-violet-950 hover:bg-violet-100"
                >
                  Show Unreplied
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFeedbackStatusFilter("all")
                    setFeedbackReplyFilter("replied")
                    setSelectedFeedbackOnly(false)
                    setFeedbackSearch("")
                    setNotice("Showing replied student feedback.")
                  }}
                  className="ml-2 inline-flex items-center rounded-xl border border-sky-300 bg-sky-50 px-3.5 py-1.5 text-xs font-bold text-sky-950 hover:bg-sky-100"
                >
                  Show Replied
                </button>
              </div>
            ) : (
              filteredFeedback.map((fb) => (
                <div key={fb.id} className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3">
                  <input
                    type="checkbox"
                    aria-label="Select feedback"
                    checked={selectedFeedbackIds.includes(fb.id)}
                    onChange={() => toggleSelectFeedback(fb.id)}
                    className="mt-1 h-4 w-4 shrink-0 rounded border-slate-300 text-brand-700 focus:ring-brand-600"
                  />
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-semibold text-emerald-700 mr-2">{fb.feedback_type}</span>
                      <span className="text-sm font-semibold text-slate-900">{fb.subject}</span>
                      <p className="text-xs text-slate-500">From {fb.user_name || fb.user_email}</p>
                    </div>
                    <span className="px-2.5 py-0.5 rounded-full text-xs bg-slate-100">{fb.status}</span>
                  </div>
                  <p className="text-sm text-slate-700">{fb.message}</p>
                  <div className="flex gap-2">
                    <input type="text" value={replyDrafts[fb.id] ?? fb.admin_response ?? ""} onChange={(e) => setReplyDrafts((p) => ({ ...p, [fb.id]: e.target.value }))} placeholder="Write admin reply..." className="flex-1 rounded-xl border border-slate-300 px-3 py-2 text-sm" />
                    <button type="button" onClick={() => handleFeedbackReply(fb.id)} className="rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white">
                      Save &amp; Resolve
                    </button>
                      <button
                        type="button"
                        disabled={togglingFeedbackId === fb.id}
                        onClick={() => handleToggleFeedbackResolved(fb)}
                        className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition-colors disabled:opacity-50 ${
                          isFeedbackResolved(fb)
                            ? "border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100"
                            : "border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                        }`}
                      >
                        {togglingFeedbackId === fb.id
                          ? "Saving..."
                          : isFeedbackResolved(fb)
                          ? "Unresolve"
                          : "Resolve"}
                      </button>
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      
            {bulkFeedbackModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[1px] p-4"
                    onClick={() => setBulkFeedbackModalOpen(false)}
                >
                    <div
                        className="w-full max-w-xl rounded-2xl border border-border bg-white p-5 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3 border-b border-border pb-3">
                            <div>
                                <h3 className="text-base font-extrabold text-on-surface">
                                    Bulk Reply to {selectedFeedbackIds.length} Student Feedback Item{selectedFeedbackIds.length === 1 ? "" : "s"}
                                </h3>
                                <p className="text-xs text-on-surface-muted mt-0.5">
                                    Use <code className="rounded bg-slate-100 px-1 py-0.5">{"{first_name}"}</code> to personalize each student reply automatically.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setBulkFeedbackModalOpen(false)}
                                className="rounded-lg border border-border px-2.5 py-1 text-xs font-bold text-on-surface-muted hover:text-on-surface"
                            >
                                Close
                            </button>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            {FEEDBACK_REPLY_PRESETS.map((preset) => (
                                <button
                                    key={preset.id}
                                    type="button"
                                    onClick={() => setBulkFeedbackReply(preset.text)}
                                    className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-800 hover:bg-brand-100"
                                >
                                    {preset.label}
                                </button>
                            ))}
                        </div>

                        <div>
                            <label className="block text-xs font-bold text-on-surface mb-1">Reply Message</label>
                            <textarea
                                rows={4}
                                value={bulkFeedbackReply}
                                onChange={(e) => setBulkFeedbackReply(e.target.value)}
                                placeholder="Write your reply to selected students..."
                                className="w-full rounded-xl border border-border p-3 text-xs text-on-surface focus:border-brand-600 focus:outline-none" />

                        </div>
                        <label className="flex items-center gap-2 text-xs font-semibold text-on-surface cursor-pointer">
                            <input
                                type="checkbox"
                                checked={bulkFeedbackResolve}
                                onChange={(e) => setBulkFeedbackResolve(e.target.checked)}
                                className="h-4 w-4 rounded border-slate-300 text-brand-700" />
                            Mark all selected feedback items as Resolved after sending reply
                        </label>

                        {bulkFeedbackStatus && (
                            <div className="rounded-xl border border-brand-200 bg-brand-50 px-3 py-2 text-xs font-semibold text-brand-900">
                                {bulkFeedbackStatus}
                            </div>
                        )}

                        <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-border">
                            <button
                                type="button"
                                onClick={() => setBulkFeedbackModalOpen(false)}
                                className="rounded-xl border border-border px-3.5 py-2 text-xs font-bold text-on-surface-muted hover:text-on-surface"
                            >
                                Cancel
                            </button>
                            <button
                                type="button"
                                disabled={sendingBulkFeedback || !bulkFeedbackReply.trim()}
                                onClick={() => {
                                    const targetItems = feedbackList.filter((x: any) => selectedFeedbackIds.includes(x.id))
                                    handleBulkSendReply(targetItems)
                                }}
                                className="rounded-xl bg-brand-700 px-4 py-2 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50"
                            >
                                {sendingBulkFeedback
                                    ? "Sending..."
                                    : `Send Bulk Reply (${selectedFeedbackIds.length})`}
                            </button>
                </div>
                    </div>
                </div>
            )}

        </div>
    </AppShell>
  )
}
