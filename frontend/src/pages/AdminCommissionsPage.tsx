import AdminOutreachPanel from "../components/AdminOutreachPanel"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import { useEffect, useState, type FormEvent } from "react"
import { Link } from "react-router-dom"
import api from "../api/client"
import AppShell from "../components/shell/AppShell"
import { useAuth } from "../contexts/AuthContext"

interface AdminUserRow {
    id: number
    full_name: string
    email: string
    phone_number: string
    program: string
    institution?: string
    level: number | null
    has_paid: boolean
    is_subscribed: boolean
    subscription_expires_at: string | null
    is_ambassador: boolean
    referral_code: string
    momo_network?: string
    momo_number?: string
    momo_name?: string
    app_installed?: boolean
    app_install_platform?: string
    referred_by: string
    is_staff: boolean
    date_joined?: string | null
}

interface AdminReferralRow {
    student_id: number
    student_name: string
    student_email: string
    student_phone: string
    student_has_paid: boolean
    joined_at: string
    referral_code: string
    ambassador_name: string
    ambassador_email: string
    ambassador_phone: string
    ambassador_momo_network?: string
    ambassador_momo_number?: string
    ambassador_momo_name?: string
    commission_amount: string
    is_paid_out: boolean
    created_at?: string | null
    paid_out_at?: string | null
    payout_due_date?: string | null
}

interface AdminPaymentRow {
    id: number
    reference: string
    manual_reference: string
    student_name: string
    student_email: string
    student_phone: string
    referred_by: string
    amount_ghs: string
    provider: string
    status: string
    initiated_at: string | null
    completed_at?: string | null
}

interface AdminOverviewResponse {
    generated_at: string
    users: AdminUserRow[]
    trashed_users?: AdminUserRow[]
    summary: {
        total_users: number
        paid_users: number
        total_referrals: number
        ambassador_count: number
        total_earned: string
        unpaid_ghs: string
        paid_out_ghs: string
        squad_total_invited?: number
        squad_qualified?: number
        squad_pending?: number
        squad_unlocks_earned?: number
        gift_passes_total?: number
        gift_passes_redeemed?: number
    }
    ambassadors: {
        id: number
        full_name: string
        email: string
        phone_number: string
        momo_network?: string
        momo_number?: string
        momo_name?: string
        referral_code: string
        total_referrals: number
        paid_referrals: number
        total_earned: string
        unpaid_ghs: string
        paid_out_ghs: string
    }[]
    referrals: AdminReferralRow[]
    payments: AdminPaymentRow[]
    squad_inviters?: any[]
    gift_passes?: any[]
}

function formatDateTime(iso?: string | null): string {
    if (!iso) return "-"
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return "-"
    return d.toLocaleString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
        hour12: true,
    })
}

function formatDateOnly(iso?: string | null): string {
    if (!iso) return "-"
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return "-"
    return d.toLocaleDateString("en-GB", {
        day: "2-digit",
        month: "short",
        year: "numeric",
    })
}

function matchesDateFilter(
    iso: string | null | undefined,
    quickPreset: "all" | "today" | "month" | "year",
    selectedYear: string,
    selectedMonth: string,
    exactDate: string,
): boolean {
    const hasCustom = Boolean(selectedYear || selectedMonth || exactDate)
    if (quickPreset === "all" && !hasCustom) return true
    if (!iso) return quickPreset === "today" && !hasCustom
    const d = new Date(iso)
    if (Number.isNaN(d.getTime())) return false

    const now = new Date()
    if (exactDate) {
        const localYmd = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
        if (localYmd !== exactDate) return false
    }
    if (selectedYear && String(d.getFullYear()) !== selectedYear) return false
    if (selectedMonth && String(d.getMonth() + 1).padStart(2, "0") !== selectedMonth) return false

    if (quickPreset === "today") {
        return (
            d.getFullYear() === now.getFullYear() &&
            d.getMonth() === now.getMonth() &&
            d.getDate() === now.getDate()
        )
    }
    if (quickPreset === "month") {
        return d.getFullYear() === now.getFullYear() && d.getMonth() === now.getMonth()
    }
    if (quickPreset === "year") {
        return d.getFullYear() === now.getFullYear()
    }
    return true
}

export default function AdminCommissionsPage() {
    const { user } = useAuth()
    const queryClient = useQueryClient()
    const [tab, setTab] = useState<"users" | "ambassadors" | "referrals" | "squad" | "payments" | "trash">("users")
    const [search, setSearch] = useState("")
    const [quickDate, setQuickDate] = useState<"all" | "today" | "month" | "year">("all")
    const [filterYear, setFilterYear] = useState("")
    const [filterMonth, setFilterMonth] = useState("")
    const [exactDate, setExactDate] = useState("")
    const [unpaidOnly, setUnpaidOnly] = useState(false)
    const [activatedBanner, setActivatedBanner] = useState<{ studentId?: number; name: string; email: string; phone: string; amountGhs?: string } | null>(null)
    const [resetPwdTarget, setResetPwdTarget] = useState<{
        id: number
        name: string
        email: string
        phone: string
    } | null>(null)
    const [resetPwdInput, setResetPwdInput] = useState("")
    const [resetPwdSaving, setResetPwdSaving] = useState(false)
    const [resetPwdStatus, setResetPwdStatus] = useState<{ ok: boolean; text: string } | null>(null)

    function openInlineResetModal(target: { id: number; name: string; email: string; phone: string }) {
        setResetPwdTarget(target)
        setResetPwdInput("")
        setResetPwdStatus(null)
    }

    function generateQuickTempPassword() {
        const digits = Math.floor(1000 + Math.random() * 9000)
        setResetPwdInput(`Nursify@${digits}`)
        setResetPwdStatus(null)
    }

    async function submitInlinePasswordReset() {
        if (!resetPwdTarget) return
        const pwd = resetPwdInput.trim()
        if (pwd.length < 8) {
            setResetPwdStatus({ ok: false, text: "Password must be at least 8 characters." })
            return
        }
        setResetPwdSaving(true)
        setResetPwdStatus(null)
        try {
            const res = await api.post("/accounts/admin/commissions-action/", {
                action: "reset_student_password",
                student_id: resetPwdTarget.id,
                new_password: pwd,
            })
            setResetPwdStatus({
                ok: true,
                text: res.data?.detail || `Password updated for ${resetPwdTarget.name || resetPwdTarget.email}.`,
            })
        } catch (err: unknown) {
            const maybeResp = err as {
                response?: { status?: number; data?: { error?: string; detail?: string } }
                message?: string
            }
            const status = maybeResp?.response?.status
            const serverMsg =
                maybeResp?.response?.data?.error ||
                maybeResp?.response?.data?.detail ||
                (status ? `Server error (HTTP ${status})` : maybeResp?.message)
            setResetPwdStatus({
                ok: false,
                text: serverMsg || "Could not reset student password.",
            })
        } finally {
            setResetPwdSaving(false)
        }
    }
    const [momoReadiness, setMomoReadiness] = useState<"all" | "ready_to_pay" | "missing_momo">("all")
    const [userSelectionNotice, setUserSelectionNotice] = useState("")
    const [feedback, setFeedback] = useState<string | null>(null)
    const [promoteEmail, setPromoteEmail] = useState("")
    const [promoteCode, setPromoteCode] = useState("")
    const [aiPrompt, setAiPrompt] = useState("")
    const [aiReply, setAiReply] = useState<string | null>(null)

    const [manualProgramFilter, setManualProgramFilter] = useState<string>("all")
    const [manualInstitutionFilter, setManualInstitutionFilter] = useState<string>("all")
    const [manualLevelFilter, setManualLevelFilter] = useState<string>("all")
    const [manualSearchQuery, setManualSearchQuery] = useState<string>("")
    const [manualUnsentOnly, setManualUnsentOnly] = useState<boolean>(false)
    const [manualGroupFilter, setManualGroupFilter] = useState<"all" | "paid" | "trial" | "ambassadors" | "not_installed" | "installed">(() => {

        try {
            return new URLSearchParams(window.location.search).get("outreach") === "not_installed" ? "not_installed" : "all"
        } catch {
            return "all"
        }
    })
    const [manualSelectedUserId, setManualSelectedUserId] = useState<string>("")
    const [manualSubject, setManualSubject] = useState("Welcome to NursifyGH - Quick Guide & Phone App Setup")
    const [manualMessage, setManualMessage] = useState(
        "Hi there! Welcome to NursifyGH (https://nursifygh.vercel.app) - we're glad to have you on board.\n\n" +
        "During your free access, you can explore:\n" +
        "• N&MC Past Question Quizzes & Timed CBT Simulator\n" +
        "• AI Tutor & Photo Solver (snap any question or handout for instant explanations & study packs)\n" +
        "• 10-Minute OSCE Checklists, Pharmacology Dosage Drills & NANDA Care Plans\n\n" +
        "For faster 1-tap access and lower data usage, install NursifyGH onto your phone home screen:\n" +
        "• Android (Chrome): Open https://nursifygh.vercel.app tap the 3 dots at the top right, and select \"Install app\" or \"Add to Home screen\".\n" +
        "• iPhone (Safari): Open https://nursifygh.vercel.app tap the Share icon at the bottom, and select \"Add to Home Screen\".\n\n" +
        "If you need any help getting started, reply right here. Wishing you the very best in your studies and clinicals!"
    )
    const [manualCopiedNote, setManualCopiedNote] = useState<string | null>(null)
    const [sentUserIds, setSentUserIds] = useState<string[]>(() => {
        try {
            const raw = localStorage.getItem("nursify_admin_sent_outreach_v1")
            const parsed = raw ? JSON.parse(raw) : []
            return Array.isArray(parsed) ? parsed.map(String) : []
        } catch {
            return []
        }
    })

    useEffect(() => {
        try {
            localStorage.setItem("nursify_admin_sent_outreach_v1", JSON.stringify(sentUserIds))
        } catch {
            // ignore
        }
    }, [sentUserIds])
    const [manualSectionTab, setManualSectionTab] = useState<"ai" | "outreach">("outreach")
    const [workspaceOpen, setWorkspaceOpen] = useState<boolean>(() => {
        try {
            return Boolean(new URLSearchParams(window.location.search).get("outreach"))
        } catch {
            return false
        }
    })
    const [filtersExpanded, setFiltersExpanded] = useState(false)
    const [aiLoading, setAiLoading] = useState(false)
    const [messageDrawerOpen, setMessageDrawerOpen] = useState(false)
    const [messageDrawerSearch, setMessageDrawerSearch] = useState("")
    const [messageDrawerCategory, setMessageDrawerCategory] = useState<string>("All")
    const [activePresetKey, setActivePresetKey] = useState<OutreachPresetKey>("warm_welcome")

    const authUser = user as (typeof user & { id?: number; is_staff?: boolean; is_superuser?: boolean }) | null
    const isStaff = Boolean(authUser?.is_staff || authUser?.is_superuser)

    useEffect(() => {
        if (!isStaff) return
        api
            .get("/accounts/admin/student-activity/")
            .then((res) => {
                if (Array.isArray(res.data?.contacted_student_ids)) {
                    const srv = res.data.contacted_student_ids.map(String)
                    setSentUserIds((prev) => Array.from(new Set([...prev, ...srv])))
                }
            })
            .catch(() => {})
    }, [isStaff])

    const { data, isLoading, isError, refetch } = useQuery<AdminOverviewResponse>({
        queryKey: ["admin-commissions-overview"],
        retry: 2,
        retryDelay: 2500,
        queryFn: async () => {
            const res = await api.get("/accounts/admin/commissions-overview/")
            return res.data
        },
        enabled: isStaff,
    })

    const actionMutation = useMutation({
        mutationFn: async (payload: Record<string, unknown>) => {
            const res = await api.post("/accounts/admin/commissions-action/", payload)
            return res.data
        },
        onSuccess: (res, vars) => {
            const act = String(vars.action || "")
            const messages: Record<string, string> = {
                mark_commission_paid: `Marked ${res.updated ?? 1} commission(s) as PAID OUT.`,
                revert_commission_paid: `Reverted ${res.updated ?? 1} commission(s) back to UNPAID.`,
                approve_payment: "Payment approved and student 120-day pass + commission activated.",
                reject_payment: "Payment marked as FAILED.",
                delete_payment: "Payment record deleted.",
                promote_ambassador: `Ambassador active with referral code ${res.referral_code}.`,
                toggle_ambassador: res.is_ambassador
                    ? `Enabled ambassador (${res.referral_code}).`
                    : "Disabled ambassador status.",
                grant_pass: "Granted 120-day subscription pass to user.",
                revoke_pass: "Revoked active subscription pass from user.",
                delete_user: "Moved user to Trash. You can restore or permanently delete them in the Trash tab.",
                restore_user: "Restored user account from Trash.",
                permanent_delete_user: "Permanently deleted user account.",
                delete_commission: "Commission record deleted.",
                clear_referral: "Cleared referral code from student.",
            }
            setFeedback(messages[act] || "Action completed.")
            if ((act === "grant_pass" || act === "approve_payment") && (res.student_name || res.student_email)) {
                setActivatedBanner({
                    studentId: res.student_id || res.user_id,
                    name: String(res.student_name || res.student_email || "Student"),
                    email: String(res.student_email || ""),
                    phone: String(res.student_phone || ""),
                    amountGhs: res.amount_ghs ? String(res.amount_ghs) : undefined,
                })
            }
            if (act === "promote_ambassador") {
                setPromoteEmail("")
                setPromoteCode("")
            }
            queryClient.invalidateQueries({ queryKey: ["admin-commissions-overview"] })
        },
        onError: (err: unknown) => {
            const maybeResp = err as { response?: { data?: { error?: string } } }
            setFeedback(maybeResp?.response?.data?.error || "Could not complete that action. Try again.")
        },
    })


    async function handleAdminAiCommand(rawQuery?: string) {
        const qText = String(rawQuery ?? aiPrompt ?? "").trim()
        if (!qText) {
            setAiReply("Type any question about your students, payments, schools, feedback, or ask me to draft a message.")
            return
        }
        const lower = qText.toLowerCase()

        // Helpful instant tab switching alongside full AI reasoning
        if (lower.includes("unpaid") || lower.includes("payout") || lower.includes("who to pay")) {
            setTab("ambassadors")
            setUnpaidOnly(true)
        } else if (lower.includes("pending") || lower.includes("payment") || lower.includes("approve")) {
            setTab("payments")
        } else if (lower.includes("subscrib") || lower.includes("paid user") || lower.includes("trial") || lower.includes("today")) {
            setTab("users")
        }

        setAiLoading(true)
        setAiReply("Thinking across all NursifyGH students, payments, commissions, feedback & academic logs…")
        try {
            const res = await api.post("/accounts/admin/ai-copilot/", { question: qText })
            if (res?.data?.reply) {
                setAiReply(res.data.reply)
                return
            }
            setAiReply("Admin AI returned an empty response. Please try asking again.")
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { error?: string; detail?: string } }; message?: string }
            const serverMsg = axiosErr?.response?.data?.error || axiosErr?.response?.data?.detail
            if (serverMsg) {
                setAiReply(`Admin AI Error: ${serverMsg}`)
            } else {
                setAiReply(`Could not reach Admin AI (${axiosErr?.message || "network error"}). Please check your internet and try again.`)
            }
        } finally {
            setAiLoading(false)
        }
    }

    const DEFAULT_WA_GROUP_URL = "https://chat.whatsapp.com/nursifygh-study-lounge"
    const WA_GROUP_STORAGE_KEY = "nursifygh_manual_wa_group_url"
    const [manualWaGroupUrl, setManualWaGroupUrl] = useState<string>(() => {
        try {
            const saved = localStorage.getItem(WA_GROUP_STORAGE_KEY)
            return saved && saved.trim() ? saved.trim() : DEFAULT_WA_GROUP_URL
        } catch {
            return DEFAULT_WA_GROUP_URL
        }
    })
    const activeGroupLink = (manualWaGroupUrl || DEFAULT_WA_GROUP_URL).trim() || DEFAULT_WA_GROUP_URL
    const OUTREACH_SENDER_PHONE = "0556025786"
    const SUBSCRIBE_PAYMENT_PHONE = "0556025785"

    function normalizeGhPhoneForWa(rawPhone?: string | null): string {
        if (!rawPhone) return ""
        const digits = String(rawPhone).replace(/\D/g, "")
        if (!digits) return ""
        if (digits.startsWith("0") && digits.length === 10) return "233" + digits.slice(1)
        if (digits.length === 9) return "233" + digits
        return digits
    }

    type OutreachPresetKey =
    | "welcome_install"
        | "course_rep_vip"
        | "expired_winback"
        | "feedback_improve"
        | "ai_photo_hook"
        | "osce_practical"
        | "zero_quiz_nudge"
        | "class_blitz"
        | "warm_welcome"
        | "free_trial"
        | "share_friends"
        | "ambassador_invite"
        | "ambassador_boost"
        | "ambassador_momo"
        | "install_app"
        | "tiktok_post"
        | "group_admin"
        | "exam_tip"
        | "push_sub"
        | "rgn_trial"
        | "payment"
        | "technical"
        | "renewal"
        | "wa_group_join"
        | "past_user_reengage"
        | "friday_blitz_post"
        | "osce_careplan_post"
        | "group_welcome_pin"
        | "grp_mon_clinical"
        | "grp_tue_pharma"
        | "grp_wed_osce"
        | "grp_thu_careplan"
        | "grp_sat_cbt"
        | "grp_sun_blessing"
        | "grp_ai_photo_wow"
        | "grp_new_questions"
        | "grp_install_app"
        | "grp_exam_countdown"
        | "grp_midwifery_pph"
        | "grp_peds_imci"
        | "grp_psych_chn"
        | "grp_open_chat_quiz"
        | "grp_close_chat_wrap"
        | "grp_semester_pass_value"
        | "grp_ambassador_earn"
        | "grp_leaderboard_shoutout"
        | "grp_247_blitz_duel"
        | "grp_friday_interschool"
        | "grp_snap_study_pack"
        | "grp_night_study_drop"
        | "grp_clinical_ward_prep"
        | "grp_weekend_mock_marathon"
        | "grp_class_rep_collab"
        | "dm_blitz_rival_invite"

    const OUTREACH_MESSAGE_LIBRARY: Array<{
        key: OutreachPresetKey
        label: string
        category: "Conversion & Trial" | "Course Reps & Campus" | "WhatsApp Group" | "Study & Features" | "Feedback & Retention" | "Ambassadors & Billing"
        badge: string
        preview: string
    }> = [
        {
            key: "wa_group_join",
            label: "Invite Student to WhatsApp Group",
            category: "WhatsApp Group",
            badge: "Group Invite",
            preview: "Warm, zero-pressure DM inviting a student to join your NursifyGH WhatsApp study group.",
        },
        {
            key: "group_welcome_pin",
            label: "WhatsApp Group Welcome Pin",
            category: "WhatsApp Group",
            badge: "Post in Group",
            preview: "Welcome message to pin or post inside your WhatsApp group for new nursing & midwifery members.",
        },
        {
            key: "friday_blitz_post",
            label: "WhatsApp Group: Friday Blitz Alert",
            category: "WhatsApp Group",
            badge: "Post in Group",
            preview: "High-energy group post rallying students to compete on Friday Blitz & check their college rank.",
        },
        {
            key: "osce_careplan_post",
            label: "WhatsApp Group: OSCE & Care Plans",
            category: "WhatsApp Group",
            badge: "Post in Group",
            preview: "Helpful group post reminding members to practice OSCE checklists, NANDA care plans & AI Tutor.",
        },
        {
            key: "grp_mon_clinical",
            label: "Monday Drop: N&MC Clinical Case Challenge",
            category: "WhatsApp Group",
            badge: "Monday Post",
            preview: "Kick off the week with a high-yield ward priority scenario & interactive reply poll for the group.",
        },
        {
            key: "grp_tue_pharma",
            label: "Tuesday Drop: Pharmacology & Drug Calc Drill",
            category: "WhatsApp Group",
            badge: "Tuesday Post",
            preview: "Test the group on IV drip rates, emergency drugs & high-alert nursing pharmacology.",
        },
        {
            key: "grp_wed_osce",
            label: "Wednesday Drop: 10-Min OSCE Ward Station",
            category: "WhatsApp Group",
            badge: "Wednesday Post",
            preview: "Mid-week practical booster: step-by-step OSCE checklists & critical safety steps examiners mark.",
        },
        {
            key: "grp_thu_careplan",
            label: "Thursday Drop: NANDA-I Care Plan Mastery",
            category: "WhatsApp Group",
            badge: "Thursday Post",
            preview: "Show members how to build full NANDA-I, NIC & NOC care plans in 2 minutes for ward submissions.",
        },
        {
            key: "grp_sat_cbt",
            label: "Saturday Drop: 60-Question CBT Mock Marathon",
            category: "WhatsApp Group",
            badge: "Saturday Post",
            preview: "Weekend 60-question timed N&MC CBT simulator challenge with instant rationales.",
        },
        {
            key: "grp_sun_blessing",
            label: "Sunday Drop: Blessing, Reflection & Week Goal",
            category: "WhatsApp Group",
            badge: "Sunday Post",
            preview: "Uplifting Sunday encouragement for Ghanaian nursing & midwifery trainees ahead of lectures & ward duty.",
        },
        {
            key: "grp_ai_photo_wow",
            label: "Group Wow Feature: Snap Any Question Photo!",
            category: "WhatsApp Group",
            badge: "Viral Wow",
            preview: "Mind-blowing demo post showing members they can snap any past question photo for instant AI rationales.",
        },
        {
            key: "grp_new_questions",
            label: "Group Update: Fresh Past Questions Added!",
            category: "WhatsApp Group",
            badge: "Platform Update",
            preview: "Announce fresh semester & N&MC licensing questions across RGN, RM, RPN, CHN, NAC & NAP.",
        },
        {
            key: "grp_install_app",
            label: "Group Tip: Add NursifyGH to Phone Home Screen",
            category: "WhatsApp Group",
            badge: "Low Data Tip",
            preview: "Show group members how to install NursifyGH on Android & iPhone for fast, low-data revision.",
        },
        {
            key: "grp_exam_countdown",
            label: "Group Alert: Exams & Practicals Countdown",
            category: "WhatsApp Group",
            badge: "Exam Focus",
            preview: "High-motivation exam season post uniting study partners across all nursing training colleges.",
        },
        {
            key: "grp_midwifery_pph",
            label: "Midwifery Drop: PPH & Eclampsia Emergency",
            category: "WhatsApp Group",
            badge: "RM / Midwifery",
            preview: "High-yield obstetric emergency drill (Magnesium Sulfate & active management of 3rd stage).",
        },
        {
            key: "grp_peds_imci",
            label: "Pediatric Drop: IMCI Danger Signs & ORS",
            category: "WhatsApp Group",
            badge: "Pediatrics",
            preview: "Child health & IMCI dehydration assessment drill for ward and N&MC licensing prep.",
        },
        {
            key: "grp_psych_chn",
            label: "Psychiatric & Community Health Pearl",
            category: "WhatsApp Group",
            badge: "RPN & CHN",
            preview: "Therapeutic communication & EPI immunization schedule refresher for RPN, CHN, NAC & NAP.",
        },
        {
            key: "grp_open_chat_quiz",
            label: "Open Chat Window: 60-Min Live Quiz Discussion",
            category: "WhatsApp Group",
            badge: "Open Chat",
            preview: "Announce that group chat is open for 60 minutes so members can debate answers & ask questions.",
        },
        {
            key: "grp_close_chat_wrap",
            label: "Close Chat Window: Answer Key & Clean Wrap-Up",
            category: "WhatsApp Group",
            badge: "Close Chat",
            preview: "Polite wrap-up message posting the official rationale before switching group back to Admin-Only.",
        },
        {
            key: "grp_semester_pass_value",
            label: "Group Spotlight: Why GHS 30 Semester Pass Saves",
            category: "WhatsApp Group",
            badge: "Conversion",
            preview: "Break down 120 days of full access (19,789+ MCQs, AI Photo Solver, OSCE & Care Plans) for GHS 30.",
        },
        {
            key: "grp_ambassador_earn",
            label: "Group Opportunity: Earn GHS 5 Per Classmate",
            category: "WhatsApp Group",
            badge: "Ambassadors",
            preview: "Invite active members & course reps to become Campus Ambassadors and earn GHS 5 MoMo per referral.",
        },
        {
            key: "grp_leaderboard_shoutout",
            label: "Group Hype: Top Nursing Colleges Leaderboard",
            category: "WhatsApp Group",
            badge: "Social Proof",
            preview: "Challenge members to represent their training college on the live national NursifyGH Leaderboard.",
        },
        {
            key: "course_rep_vip",
            label: "Course Rep / SRC VIP Invite",
            category: "Course Reps & Campus",
            badge: "Best for Reps",
            preview: "Invite a course rep to test NursifyGH first, share with their class & earn GHS 5 per pass.",
        },
        {
            key: "expired_winback",
            label: "Expired Trial Win-Back (GHS 30)",
            category: "Conversion & Trial",
            badge: "High Convert",
            preview: "Remind students whose 3-day trial ended that their progress is saved & unlock 120 days for GHS 30.",
        },
        {
            key: "feedback_improve",
            label: "Honest Feedback & Feature Request",
            category: "Feedback & Retention",
            badge: "Improve App",
            preview: "Ask students what course, past questions, or feature they want added next to make NursifyGH better.",
        },
        {
            key: "ai_photo_hook",
            label: "AI Tutor Photo Solver Hook",
            category: "Study & Features",
            badge: "Wow Feature",
            preview: "Show students they can snap any past question or ward case photo for instant step-by-step rationales.",
        },
        {
            key: "osce_practical",
            label: "OSCE & NANDA Care Plan Prep",
            category: "Study & Features",
            badge: "Ward Prep",
            preview: "Help students prepare for ward practicals with the 10-min OSCE timer & auto NANDA-I care plans.",
        },
        {
            key: "zero_quiz_nudge",
            label: "First 10-Question Quiz Nudge",
            category: "Feedback & Retention",
            badge: "Activation",
            preview: "Friendly nudge for new signups who haven't tried their first 10-question N&MC drill yet.",
        },
        {
            key: "class_blitz",
            label: "Class / Hostel Friday Blitz Challenge",
            category: "Course Reps & Campus",
            badge: "Viral",
            preview: "Challenge a study circle or hostel group to top their college leaderboard on Friday Blitz.",
        },
        {
            key: "warm_welcome",
            label: "Warm Welcome (Free Trial)",
            category: "Conversion & Trial",
            badge: "Onboarding",
            preview: "Warm founder welcome introducing past questions, AI Tutor, OSCE checklists & NANDA care plans.",
        },
        {
            key: "free_trial",
            label: "Free Trial Explorer Check-In",
            category: "Conversion & Trial",
            badge: "Day 1-2",
            preview: "Check in on active trial students across RGN, RM, RPN, CHN, NAC & NAP and highlight CBT simulator.",
        },
        {
            key: "push_sub",
            label: "Gentle Semester Pass Upgrade + App",
            category: "Conversion & Trial",
            badge: "GHS 30 Pass",
            preview: "Invite trial users to unlock all 19,789+ questions & install NursifyGH on their phone home screen.",
        },
        {
            key: "welcome_install",
            label: "Complete Welcome + Install App on Phone",
            category: "Conversion & Trial",
            badge: "All-in-One",
            preview: "Complete welcome guide covering NursifyGH study tools plus step-by-step Android & iPhone home-screen install instructions.",
        },
        {
            key: "install_app",
            label: "Install App on Home Screen",
            category: "Study & Features",
            badge: "Low Data",
            preview: "Step-by-step Android Chrome & iPhone Safari instructions to install NursifyGH as a home-screen app.",
        },
        {
            key: "share_friends",
            label: "Share With Course Mates",
            category: "Course Reps & Campus",
            badge: "Word of Mouth",
            preview: "Encourage happy students to share NursifyGH with their ward & study group mates.",
        },
        {
            key: "group_admin",
            label: "Respectful Group Admin Intro",
            category: "Course Reps & Campus",
            badge: "Group Entry",
            preview: "Polite introduction asking a nursing WhatsApp group admin for permission before sharing study resources.",
        },
        {
            key: "tiktok_post",
            label: "TikTok / WhatsApp Status Caption",
            category: "Course Reps & Campus",
            badge: "Social",
            preview: "Ready-to-post viral caption with hashtags for TikTok and WhatsApp status.",
        },
        {
            key: "ambassador_invite",
            label: "Ambassador Passive Income Invite",
            category: "Ambassadors & Billing",
            badge: "GHS 5 / Ref",
            preview: "Invite students to join the Campus Ambassador Program and earn GHS 5 cash per paid classmate.",
        },
        {
            key: "ambassador_boost",
            label: "Ambassador Weekly Boost Tip",
            category: "Ambassadors & Billing",
            badge: "Motivation",
            preview: "Give active ambassadors practical tips to share their referral link in class groups.",
        },
        {
            key: "ambassador_momo",
            label: "Ambassador MoMo Payout Setup",
            category: "Ambassadors & Billing",
            badge: "Payouts",
            preview: "Remind ambassadors to enter their MoMo network, number & registered name for fast payouts.",
        },
        {
            key: "exam_tip",
            label: "Weekly Exam & Dosage Drill Tip",
            category: "Study & Features",
            badge: "Study Tip",
            preview: "Encourage 15 mins daily on timed CBT mocks and pharmacology dosage drills.",
        },
        {
            key: "rgn_trial",
            label: "Test App Free Walkthrough",
            category: "Conversion & Trial",
            badge: "Quick Demo",
            preview: "Short invite to test the 60-question CBT simulator, clinical cases & flashcards on mobile.",
        },
        {
            key: "payment",
            label: "Payment Confirmed & Activated",
            category: "Ambassadors & Billing",
            badge: "Receipt",
            preview: "Confirm MoMo payment receipt and welcome student to 120-day Semester Pass access.",
        },
        {
            key: "technical",
            label: "App Speed Upgrade & Support",
            category: "Feedback & Retention",
            badge: "Support",
            preview: "Let students know new speed/content updates are live and offer direct WhatsApp help.",
        },
        {
            key: "renewal",
            label: "Semester Pass Renewal Reminder",
            category: "Ambassadors & Billing",
            badge: "Renewal",
            preview: "Friendly reminder for students whose semester pass is due for renewal.",
        },
        {
            key: "grp_247_blitz_duel",
            label: "WhatsApp Group: 24/7 N&MC Blitz & 2-4P Battles",
            category: "WhatsApp Group",
            badge: "Live Arena",
            preview: "Promote live 1v1 and 2-4 player peer battles with custom timers, sound alerts & rematches.",
        },
        {
            key: "grp_friday_interschool",
            label: "WhatsApp Group: Friday Inter-School Showdown",
            category: "WhatsApp Group",
            badge: "Friday Cup",
            preview: "Rally students to rep their training college in Friday Cup, 2X XP Night Lightning & Drug Calc.",
        },
        {
            key: "grp_snap_study_pack",
            label: "WhatsApp Group: Snap Notes → PDF & PPTX Slides",
            category: "WhatsApp Group",
            badge: "Study Pack",
            preview: "Show students how snapping lecture notes generates a styled PDF, PowerPoint slides & 10 MCQs.",
        },
        {
            key: "grp_night_study_drop",
            label: "WhatsApp Group: Late-Night Hostel Study Drop",
            category: "WhatsApp Group",
            badge: "Night Prep",
            preview: "Evening motivation post encouraging a 15-minute bedtime revision sprint before sleep.",
        },
        {
            key: "grp_clinical_ward_prep",
            label: "WhatsApp Group: Ward Rotation & OSCE Survival",
            category: "WhatsApp Group",
            badge: "Clinicals",
            preview: "Practical post for students on clinical rotation covering emergency drugs, OSCE & care plans.",
        },
        {
            key: "grp_weekend_mock_marathon",
            label: "WhatsApp Group: Weekend 60-Q Mock Marathon",
            category: "WhatsApp Group",
            badge: "Weekend CBT",
            preview: "Weekend challenge inviting members to complete a timed 60-question N&MC mock and share scores.",
        },
        {
            key: "grp_class_rep_collab",
            label: "Class Rep / Course Rep Group Partnership",
            category: "Course Reps & Campus",
            badge: "Course Rep",
            preview: "Message for class reps to host a 15-minute NursifyGH live battle for their class group.",
        },
        {
            key: "dm_blitz_rival_invite",
            label: "DM: Challenge Classmates in 2-4P Blitz",
            category: "Study & Features",
            badge: "Direct DM",
            preview: "Personal DM inviting a student to test the new 2-4 player live battle arena & study pack.",
        },
    ]

    function applyManualPreset(presetKey: OutreachPresetKey, explicitUser?: AdminUserRow | null) {
        setActivePresetKey(presetKey)
        const usersList = data?.users || []
        const chosen =
            explicitUser !== undefined
                ? explicitUser
                : usersList.find((u) => String(u.id) === manualSelectedUserId) || usersList[0]
        const firstName = (chosen?.full_name || "Friend").trim().split(/\s+/)[0] || "Friend"
        const refCode = (chosen as (AdminUserRow & { referral_code?: string | null }) | undefined)?.referral_code
        const appUrl = "https://nursifygh.vercel.app"

        if (presetKey === "course_rep_vip") {
            setManualSubject(`Quick Intro for Your Class - NursifyGH Study Platform`)
            setManualMessage(
                `Hello ${firstName}! I'm Divine, creator of NursifyGH (${appUrl}) - built specifically for Ghanaian nursing and midwifery students across RGN, RM, RPN, CHN, NAC, and NAP.\n\n` +
                `It gives your class 19,789+ N&MC and semester past questions, timed 60-question CBT mock exams, 10-minute OSCE checklists, NANDA-I care plans, and an AI Tutor that solves question photos.\n\n` +
                `Since you lead your class, I'd love for you to test it free first and share your honest feedback. Inside the Ambassador menu, you can also grab your personal class link and earn GHS 5.00 MoMo for every colleague who activates a Semester Pass.`
            )
        } else if (presetKey === "expired_winback") {
            setManualSubject(`Your NursifyGH Progress Is Saved - Unlock Full Semester Access, ${firstName}`)
            setManualMessage(
                `Hi ${firstName}! Your 3-day free access on NursifyGH (${appUrl}) just ended, and all your quiz history and progress are safely saved.\n\n` +
                `You can unlock 120 full days of unlimited access to all 19,789+ N&MC past questions, timed CBT mocks, OSCE stations, care plans, and AI Photo Solver for just GHS 30 (MoMo line: ${SUBSCRIBE_PAYMENT_PHONE}). Reply here if you need quick activation help!`
            )
        } else if (presetKey === "feedback_improve") {
            setManualSubject(`Quick Question to Help Improve NursifyGH, ${firstName}`)
            setManualMessage(
                `Hi ${firstName}! I'm Divine, developer of NursifyGH (${appUrl}). Because we are building this for Ghanaian nursing and midwifery trainees, your honest feedback means a lot.\n\n` +
                `What course, past question set, or feature would help you most in class or on the ward right now? Even a short reply helps us make the platform much better for you.`
            )
        } else if (presetKey === "ai_photo_hook") {
            setManualSubject(`Try Snapping Any Past Question on NursifyGH AI Tutor, ${firstName}`)
            setManualMessage(
                `Hi ${firstName}! Have you tried the Photo Solver inside NursifyGH AI Tutor (${appUrl}/ai-tutor)?\n\n` +
                `Whenever you are stuck on a tough past question, drug calculation, or ward case scenario, just snap a photo of the page and get clear step-by-step explanations with N&MC rationales in seconds.`
            )
        } else if (presetKey === "osce_practical") {
            setManualSubject(`Prepare Faster for OSCE & Care Plans on NursifyGH, ${firstName}`)
            setManualMessage(
                `Hi ${firstName}! Getting ready for ward practicals or OSCEs? Open NursifyGH (${appUrl}/careplans) to drill step-by-step clinical procedure checklists with the 10-minute OSCE timer and generate structured NANDA-I, NIC, and NOC nursing care plans in minutes.`
            )
        } else if (presetKey === "zero_quiz_nudge") {
            setManualSubject(`Ready for Your First 10-Question N&MC Drill, ${firstName}?`)
            setManualMessage(
                `Hi ${firstName}! Saw you created your NursifyGH account (${appUrl}) - welcome on board!\n\n` +
                `Whenever you have 5 spare minutes today, open your programme courses and try a quick 10-question quiz with instant rationales. If anything isn't clear, reply right here and I'll guide you.`
            )
        } else if (presetKey === "class_blitz") {
            setManualSubject(`Challenge Your Study Circle on NursifyGH Friday Blitz, ${firstName}!`)
            setManualMessage(
                `Hey ${firstName}! Think your class or hostel study group can top the national NursifyGH Leaderboard this week? Jump into the timed CBT and Friday Blitz arena at ${appUrl} and invite 3 or 4 course mates to beat your score!`
            )
        } else if (presetKey === "warm_welcome") {
            setManualSubject(`Welcome to NursifyGH, ${firstName}!`)
            setManualMessage(
                `Hi ${firstName}! Welcome to NursifyGH - we're genuinely glad to have you with us.\n\n` +
                `Take your time exploring ${appUrl}: try the past question quizzes, AI Tutor (you can snap any question photo), 10-minute OSCE checklists, and NANDA care plans during your free access. No pressure at all - if you ever need help navigating anything, just reply here. Wishing you the very best in your studies and clinicals!`
            )
        } else if (presetKey === "free_trial") {
            setManualSubject(`Your Free NursifyGH Study Access Is Live, ${firstName}`)
            setManualMessage(
                `Hello ${firstName}! Just checking in to make sure you're enjoying your free access on NursifyGH (${appUrl}).\n\n` +
                `Whether you're in RGN, RM, RPN, CHN, NAC, or NAP, you can test the 60-question CBT simulator, pharmacology dosage drills, and AI Tutor right on your phone - and tap "Install App" so it opens like a native app with low data. Happy studying!`
            )
        } else if (presetKey === "share_friends") {
            setManualSubject(`Study Smarter Together - Share NursifyGH With Your Course Mates`)
            setManualMessage(
                `Hi ${firstName}! Revision is always easier when your study group and ward mates are on the same page.\n\n` +
                `Feel free to share NursifyGH (${appUrl}) with your classmates in RGN, RM, RPN, CHN, NAC, or NAP so they can also practice past questions, OSCE checklists, and care plans ahead of exams. Together we pass!`
            )
        } else if (presetKey === "ambassador_invite") {
            setManualSubject(`Earn Extra Income as a NursifyGH Campus Ambassador, ${firstName}`)
            setManualMessage(
                `Hi ${firstName}! Since you're already part of NursifyGH (${appUrl}), would you like to earn steady extra cash while helping your classmates pass?\n\n` +
                `Join our NursifyGH Campus Ambassador Program - you get your personal referral link and code, and every time a course mate or friend activates a Semester Pass through you, you earn GHS 5.00 cash commission per paid student across Levels 100, 200, 300, and 400.\n\n` +
                `Open "Ambassador" in your menu or reply here and we'll set up your code right away.`
            )
        } else if (presetKey === "ambassador_boost") {
            setManualSubject(`Ambassador Tip: Grow Your Referrals This Week, ${firstName}`)
            setManualMessage(
                `Hi ${firstName}! Keep sharing your NursifyGH referral link${refCode ? ` (Code: ${refCode})` : ""} in your class WhatsApp groups, study circles, and WhatsApp/TikTok status (${appUrl}).\n\n` +
                `Encourage classmates to try the free access and install the app on their phone home screen first - once they test the CBT mock exams and AI Photo Solver, subscriptions follow naturally and your MoMo payout grows.`
            )
        } else if (presetKey === "ambassador_momo") {
            setManualSubject(`Action Needed: Add Your MoMo Details for NursifyGH Payouts, ${firstName}`)
            setManualMessage(
                `Hi ${firstName}! Quick update from NursifyGH: please log in to your Ambassador Dashboard (${appUrl}/ambassador)${refCode ? ` (Code: ${refCode})` : ""} and save your Mobile Money Network, MoMo Phone Number, and exact Registered MoMo Account Name under "Mobile Money (MoMo) Payout Details".\n\n` +
                `Saving it there ensures we send your referral commissions straight to your MoMo wallet without any delay.`
            )
        } else if (presetKey === "welcome_install") {
            setManualSubject(`Welcome to NursifyGH, ${firstName} - Quick Guide & Phone App Setup`)
            setManualMessage(
                `Hi ${firstName}! Welcome to NursifyGH (${appUrl}) - we're glad to have you on board.\n\n` +
                `During your free access, you can explore:\n` +
                `• N&MC Past Question Quizzes & Timed CBT Simulator\n` +
                `• AI Tutor & Photo Solver (snap any question or handout for instant explanations & study packs)\n` +
                `• 10-Minute OSCE Checklists, Pharmacology Dosage Drills & NANDA Care Plans\n\n` +
                `For faster 1-tap access and lower data usage, install NursifyGH onto your phone home screen:\n` +
                `• Android (Chrome): Open ${appUrl}, tap the 3 dots at the top right, and select "Install app" or "Add to Home screen".\n` +
                `• iPhone (Safari): Open ${appUrl}, tap the Share icon at the bottom, and select "Add to Home Screen".\n\n` +
                `If you ever need help navigating anything, reply right here or message ${OUTREACH_SENDER_PHONE}. Wishing you success in your studies and clinicals!`
            )
        } else if (presetKey === "install_app") {
            setManualSubject(`Quick Tip: Install NursifyGH on Your Phone Home Screen, ${firstName}`)
            setManualMessage(
                `Hi ${firstName}! Quick tip from NursifyGH: install the NursifyGH app straight onto your phone home screen for instant 1-tap opening, smoother offline revision, and lower data usage.\n\n` +
                `Android (Chrome): Open ${appUrl}, tap the 3 dots at the top right, and tap "Install app" or "Add to Home screen".\n` +
                `iPhone (Safari): Open ${appUrl}, tap the Share icon at the bottom, and tap "Add to Home Screen".\n\n` +
                `Need any help? Reply here or message ${OUTREACH_SENDER_PHONE}.`
            )
        } else if (presetKey === "tiktok_post") {
            setManualSubject("Ready-to-Post TikTok / WhatsApp Status Caption for NursifyGH")
            setManualMessage(
                `Studying nursing or midwifery in Ghana (Level 100, 200, 300, or 400)? Try NursifyGH for semester quizzes, 19,789+ past questions, timed CBT mocks, 10-min OSCE checklists, NANDA care plans, and an AI Tutor that solves question photos! Built for RGN, RM, RPN, CHN, NAC, and NAP.\n\n` +
                `Start free here: ${appUrl}\n\n` +
                `#NursifyGH #NursingGhana #MidwiferyGhana #GhanaNursingStudents #NMCGhana #StudyTokGH`
            )
        } else if (presetKey === "group_admin") {
            setManualSubject("Respectful Introduction - NursifyGH Student Study Resource")
            setManualMessage(
                `Hello Admin, I hope you're doing well. My name is Divine Abraham, creator of NursifyGH (${appUrl}), a study companion built for Ghanaian nursing and midwifery trainees across RGN, RM, RPN, CHN, NAC, and NAP with past questions, OSCE checklists, and care plan tools.\n\n` +
                `I wanted to reach out respectfully first to ask if there are any group guidelines I should follow before sharing helpful study tips with members. Thank you for managing the community!`
            )
        } else if (presetKey === "exam_tip") {
            setManualSubject(`Quick Exam & Ward Tip from NursifyGH, ${firstName}`)
            setManualMessage(
                `Hi ${firstName}! Quick study tip for this week: spend 15 minutes a day on the timed CBT Simulator and Pharmacology Dosage Calculator on NursifyGH (${appUrl}) - practicing under a real countdown builds speed and confidence before exam week. Keep pushing, future nurse/midwife!`
            )
        } else if (presetKey === "push_sub") {
            setManualSubject(`Unlock Unlimited NursifyGH Access Anytime You're Ready, ${firstName}`)
            setManualMessage(
                `Hi ${firstName}! Whenever you're ready to unlock unlimited access to all 19,789+ past questions, full CBT mocks, AI Photo Solver, and NANDA care plans on ${appUrl}, you can activate your 120-day Semester Pass (GHS 30) directly on the platform (payment line: ${SUBSCRIBE_PAYMENT_PHONE}).\n\n` +
                `Also install the app on your phone home screen for instant 1-tap revision!`
            )
        } else if (presetKey === "rgn_trial") {
            setManualSubject(`Test NursifyGH Free on Your Phone, ${firstName}`)
            setManualMessage(
                `Hi ${firstName}! Your NursifyGH access is ready at ${appUrl} - test your programme courses, 60-question CBT simulator, clinical case studies, pharmacology drills, flashcards, and AI Tutor right on your phone. Need any walkthrough help? Message ${OUTREACH_SENDER_PHONE}.`
            )
        } else if (presetKey === "payment") {
            setManualSubject("Payment Confirmed - Your NursifyGH Semester Pass Is Active!")
            setManualMessage(
                `Hi ${firstName}, your payment to ${SUBSCRIBE_PAYMENT_PHONE} is confirmed and your 120-day NursifyGH Semester Pass (${appUrl}) is now active! Log in to start practicing now, and tap "Install App" to add NursifyGH to your phone home screen for instant access.`
            )
        } else if (presetKey === "technical") {
            setManualSubject("Quick NursifyGH Update - Faster Study Sessions")
            setManualMessage(
                `Hi ${firstName}, we've rolled out speed and usability upgrades on NursifyGH (${appUrl}) so your study sessions stay fast and smooth. Refresh your app or browser to get the latest version, and message ${OUTREACH_SENDER_PHONE} anytime if you need help.`
            )
        } else if (presetKey === "renewal") {
            setManualSubject(`Friendly Renewal Reminder for Your NursifyGH Pass, ${firstName}`)
            setManualMessage(
                `Hi ${firstName}! Your NursifyGH Semester Pass is coming up for renewal. Keep uninterrupted access to all 19,789+ past questions, CBT mock exams, OSCE stations, and AI Photo Solver for another 120 days (GHS 30) at ${appUrl}/subscribe (MoMo line: ${SUBSCRIBE_PAYMENT_PHONE}). Wishing you strong grades this semester!`
            )
        } else if (presetKey === "wa_group_join") {
            setManualSubject(`Join the NursifyGH Student WhatsApp Group, ${firstName}`)
            setManualMessage(
                `Hi ${firstName}! We are inviting NursifyGH learners into our Student WhatsApp Study Circle. It is a calm, zero-pressure group for daily N&MC clinical drills, Friday Blitz alerts, and practical ward tips - no noisy chat stress, and you can mute anytime.\n\n` +
                `Join here: ${activeGroupLink}\n` +
                `Platform: ${appUrl} · Questions: ${OUTREACH_SENDER_PHONE}`
            )
        } else if (presetKey === "past_user_reengage") {
            setManualSubject(`Quick Study Check-In & Group Invite for ${firstName}`)
            setManualMessage(
                `Hello ${firstName}! It has been a while since we last saw you on NursifyGH (${appUrl}). Whenever exams, quizzes, or clinicals come up, your account is ready for quick practice - and you can also join our WhatsApp study circle for low-pressure revision drills: ${activeGroupLink}`
            )
        } else if (presetKey === "friday_blitz_post") {
            setManualSubject(`Friday Blitz & Student Leaderboard - Ready to Test Yourself?`)
            setManualMessage(
                `FRIDAY BLITZ & NATIONAL COLLEGE LEADERBOARD\n\n` +
                `Future Nurses & Midwives, it's Friday! Log in to NursifyGH (${appUrl}), take a timed sprint or CBT mock, and push your Nursing/Midwifery Training College higher on the live national leaderboard.\n\n` +
                `Invite your classmates to join our study circle: ${activeGroupLink}`
            )
        } else if (presetKey === "osce_careplan_post") {
            setManualSubject(`OSCE Checklists, Care Plans & AI Tutor on NursifyGH`)
            setManualMessage(
                `WARD PRACTICALS, OSCE & CARE PLANS ON NURSIFYGH\n\n` +
                `Preparing for ward assessments, NANDA-I care plans, or OSCE stations? Practice step-by-step clinical checklists with the 10-minute OSCE timer and AI Photo Solver on NursifyGH (${appUrl}/careplans).\n\n` +
                `Share our group link with your clinical group mates: ${activeGroupLink}`
            )
        } else if (presetKey === "group_welcome_pin") {
            setManualSubject(`Welcome Note - NursifyGH Student WhatsApp Group`)
            setManualMessage(
                `WELCOME TO THE NURSIFYGH OFFICIAL STUDY CIRCLE\n\n` +
                `We're glad to have future Nurses and Midwives from across Ghana here! Every week in this group, we drop:\n` +
                `- High-yield N&MC clinical scenarios and drug calculation drills\n` +
                `- OSCE station checklists and NANDA-I care plan tips\n` +
                `- Friday Blitz leaderboard challenges\n\n` +
                `Start Practicing Free: ${appUrl}\n` +
                `Invite a Classmate: ${activeGroupLink}\n\n` +
                `Together we pass with distinction!`
            )
        } else if (presetKey === "grp_mon_clinical") {
            setManualSubject(`Monday Clinical Case Challenge - NursifyGH`)
            setManualMessage(
                `HAPPY NEW WEEK, FUTURE NURSES & MIDWIVES!\n\n` +
                `MONDAY CLINICAL PRIORITY CHALLENGE:\n` +
                `A post-op patient on your ward suddenly develops restlessness, tachycardia (124 bpm), cold clammy skin, and BP 86/54 mmHg.\n\n` +
                `What is your FIRST nursing priority before the medical officer arrives?\n` +
                `A) Administer prescribed oral analgesics\n` +
                `B) Place supine with legs elevated, ensure patent airway and high-flow oxygen, and check surgical dressing and IV access\n` +
                `C) Document vital signs and recheck in 30 minutes\n` +
                `D) Encourage oral fluids immediately\n\n` +
                `Drop A, B, C, or D in the chat and test 19,789+ real N&MC scenarios with full rationales on NursifyGH: ${appUrl}`
            )
        } else if (presetKey === "grp_tue_pharma") {
            setManualSubject(`Tuesday Pharmacology & Drug Calc Brainteaser`)
            setManualMessage(
                `TUESDAY PHARMACOLOGY & DOSAGE DRILL\n\n` +
                `Quick ward calculation - no calculator panic!\n` +
                `A doctor prescribes 1,000 mL of Normal Saline to infuse over 8 hours using a macrodrip giving set with a drop factor of 20 gtt/mL.\n\n` +
                `How many drops per minute (gtt/min) will you set the infusion to?\n` +
                `A) 21 gtt/min\n` +
                `B) 32 gtt/min\n` +
                `C) 42 gtt/min\n` +
                `D) 50 gtt/min\n\n` +
                `Reply with your answer! Want unlimited instant dosage drills and pharmacology rationales? Open NursifyGH now: ${appUrl}`
            )
        } else if (presetKey === "grp_wed_osce") {
            setManualSubject(`Wednesday OSCE Ward Station Pearl - NursifyGH`)
            setManualMessage(
                `WEDNESDAY OSCE & WARD PRACTICAL PEARL\n\n` +
                `Examiners don't just mark speed - they mark critical safety steps! Before touching any patient during your OSCE station, always remember the golden sequence:\n` +
                `1. Verify patient identity and explain the procedure clearly (informed consent)\n` +
                `2. Perform hand hygiene and gather a complete sterile or clean tray\n` +
                `3. Ensure privacy (screen or curtain) and comfortable positioning\n` +
                `4. Document findings accurately right after care\n\n` +
                `Practice 10-minute timed OSCE checklists across RGN, RM, RPN, CHN, NAC, and NAP at: ${appUrl}/careplans`
            )
        } else if (presetKey === "grp_thu_careplan") {
            setManualSubject(`Thursday NANDA-I Care Plan Mastery - NursifyGH`)
            setManualMessage(
                `THURSDAY CARE PLAN HACK FOR WARD SUBMISSIONS\n\n` +
                `Stuck writing nursing diagnoses, SMART goals, NIC interventions, and NOC evaluations for your ward book or clinical exam?\n\n` +
                `Inside NursifyGH Care Plans (${appUrl}/careplans), you can generate structured, exam-ready NANDA-I nursing care plans for Medical-Surgical, Midwifery, Pediatric, Psychiatric, and Community cases in seconds.\n\n` +
                `Share this group with your clinical group mates so nobody struggles alone: ${activeGroupLink}`
            )
        } else if (presetKey === "grp_sat_cbt") {
            setManualSubject(`Saturday 60-Question CBT Mock Marathon - NursifyGH`)
            setManualMessage(
                `SATURDAY 60-QUESTION N&MC CBT MARATHON\n\n` +
                `Turn your Saturday into exam-ready confidence! Take a full 60-question timed CBT mock exam on NursifyGH today and see:\n` +
                `- Your exact percentage score and time per question\n` +
                `- Instant step-by-step rationales for every single option\n` +
                `- Where your Nursing/Midwifery College ranks nationally\n\n` +
                `Start your Saturday mock now: ${appUrl}`
            )
        } else if (presetKey === "grp_sun_blessing") {
            setManualSubject(`Sunday Encouragement & Study Reset - NursifyGH`)
            setManualMessage(
                `HAPPY BLESSED SUNDAY, FUTURE NURSES & MIDWIVES!\n\n` +
                `Whether you're resting after heavy clinical shifts or revising your lecture notes for the new week, remember why you started: patients will one day trust their lives to the skill and compassion you are building right now.\n\n` +
                `Take 15 peaceful minutes tonight to review your weak topics on NursifyGH (${appUrl}) so you step into Monday sharp and confident. Wishing everyone a victorious week ahead!`
            )
        } else if (presetKey === "grp_ai_photo_wow") {
            setManualSubject(`Snap Any Question Photo on NursifyGH AI Tutor`)
            setManualMessage(
                `HAVE YOU TRIED THIS ON NURSIFYGH YET?\n\n` +
                `Stuck on a tough past question, lecturer handout, or ward case scenario? You don't even have to type it out!\n\n` +
                `Open NursifyGH AI Tutor (${appUrl}/ai-tutor), SNAP A PHOTO of the question, and watch it break down the correct answer and N&MC clinical rationale step-by-step in seconds.\n\n` +
                `Try it right now and share with a course mate who needs this!`
            )
        } else if (presetKey === "grp_new_questions") {
            setManualSubject(`Fresh Past Questions & Rationales Live on NursifyGH!`)
            setManualMessage(
                `FRESH STUDY UPDATE ON NURSIFYGH\n\n` +
                `We just upgraded the question bank and study tools for RGN, RM, RPN, CHN, NAC, and NAP across Levels 100, 200, 300, and 400:\n` +
                `- 19,789+ semester and N&MC licensing MCQs\n` +
                `- Timed 60-Question CBT Exam Simulator\n` +
                `- 10-Min OSCE Checklists and NANDA-I Care Plans\n` +
                `- AI Tutor Photo Solver\n\n` +
                `Log in now to test your level: ${appUrl}`
            )
        } else if (presetKey === "grp_install_app") {
            setManualSubject(`Quick Tip to Save Data on NursifyGH - Add to Home Screen`)
            setManualMessage(
                `QUICK TIP TO SAVE DATA ON NURSIFYGH\n\n` +
                `Welcome again to everyone who just joined! Before we drop tonight's practice questions, put NursifyGH on your phone home screen so it opens in 1 tap like a normal app, uses almost zero phone storage (under 2 MB - no Play Store needed), and saves your mobile data.\n\n` +
                `How to add it in 10 seconds:\n` +
                `1. Open ${appUrl} (if it opens inside WhatsApp, tap the 3 dots at the top right and tap "Open in Chrome" or "Open in Safari" first).\n` +
                `2. Android (Chrome): Tap the 3 dots at the top right, then tap "Install app" or "Add to Home screen".\n` +
                `3. iPhone (Safari): Tap the Share icon at the bottom, then tap "Add to Home Screen".\n\n` +
                `Reply "DONE" in the chat once the icon shows up on your home screen!`
            )
        } else if (presetKey === "grp_exam_countdown") {
            setManualSubject(`Examination and Practicals Countdown: Daily Revision Plan`)
            setManualMessage(
                `EXAMINATION AND PRACTICALS COUNTDOWN\n\n` +
                `Consistent daily preparation is far more effective than last-minute revision. Completing 20 practice questions and one OSCE checklist each day on NursifyGH builds strong clinical recall.\n\n` +
                `Log in at ${appUrl}, select your course, and review your rationales today.`
            )
        } else if (presetKey === "grp_midwifery_pph") {
            setManualSubject(`Midwifery Clinical Drill: Pre-Eclampsia & MgSO4`)
            setManualMessage(
                `MIDWIFERY & OBSTETRIC EMERGENCY DRILL\n\n` +
                `A 26-year-old G2P1 at 36 weeks gestation presents with BP 168/112 mmHg, severe frontal headache, blurred vision, and 3+ proteinuria. Magnesium Sulfate (Pritchard regimen) is ordered.\n\n` +
                `Before administering the maintenance dose of MgSO4, which assessment finding requires you to WITHHOLD the drug immediately?\n` +
                `A) Respiratory rate of 18 cycles/min\n` +
                `B) Urine output of 45 mL/hr\n` +
                `C) Absent patellar (deep tendon) reflexes and respiratory rate < 12/min\n` +
                `D) Fetal heart rate of 144 bpm\n\n` +
                `Drop your answer! Drill 1,000+ Midwifery and Reproductive Health N&MC questions at: ${appUrl}`
            )
        } else if (presetKey === "grp_peds_imci") {
            setManualSubject(`Pediatric IMCI Drill: Child Dehydration & Danger Signs`)
            setManualMessage(
                `PEDIATRIC & IMCI WARD CHALLENGE\n\n` +
                `A 14-month-old child is brought to the OPD with watery diarrhea for 3 days. On assessment, the child is lethargic/unconscious, has sunken eyes, drinks poorly, and a skin pinch goes back very slowly (> 2 seconds).\n\n` +
                `Under IMCI guidelines, how do you classify and manage this child?\n` +
                `A) No Dehydration - Plan A (home fluids)\n` +
                `B) Some Dehydration - Plan B (75 mL/kg ORS over 4 hours)\n` +
                `C) Severe Dehydration - Plan C (urgent IV Ringer's Lactate or Normal Saline and referral)\n` +
                `D) Persistent Diarrhea - Vitamin A only\n\n` +
                `Reply A, B, C, or D and practice more Pediatric Nursing MCQs on NursifyGH: ${appUrl}`
            )
        } else if (presetKey === "grp_psych_chn") {
            setManualSubject(`Psychiatric & Community Health High-Yield Pearl`)
            setManualMessage(
                `PSYCHIATRIC & COMMUNITY HEALTH QUICK PEARL\n\n` +
                `1. Therapeutic Communication Rule: Never argue with a hallucinating or delusional client, and never validate the delusion as real - acknowledge their feelings and gently orient to reality.\n` +
                `2. Ghana EPI Schedule Pearl: At Birth, a newborn receives BCG + OPV-0 (and Hep B birth dose where applicable).\n\n` +
                `Built for RGN, RM, RPN, CHN, NAC, and NAP across all levels! Test yourself free today: ${appUrl}`
            )
        } else if (presetKey === "grp_open_chat_quiz") {
            setManualSubject(`Study Group Forum Open for 60 Minutes`)
            setManualMessage(
                `THE STUDY GROUP FORUM IS NOW OPEN FOR 60 MINUTES.\n\n` +
                `Please share:\n` +
                `1. Your answer and short rationale to today's clinical question\n` +
                `2. Any tough topic or course you want us to post next\n` +
                `3. Your Nursing/Midwifery College name to rep your school\n\n` +
                `Please keep chat focused strictly on nursing/midwifery studies and NursifyGH - we'll lock the chat back at the top of the hour so everyone gets a clean summary.`
            )
        } else if (presetKey === "grp_close_chat_wrap") {
            setManualSubject(`Study Session Wrap-Up & Official Rationale`)
            setManualMessage(
                `STUDY SESSION SUMMARY AND OFFICIAL RATIONALE\n\n` +
                `Thank you to everyone who shared clinical rationales and represented their colleges! We're switching the group back to Admin-Only so important study drops and exam alerts stay easy to find without clutter.\n\n` +
                `Continue unlimited practice (19,789+ past questions, AI Photo Solver, OSCE, and Care Plans) anytime on NursifyGH: ${appUrl}`
            )
        } else if (presetKey === "grp_semester_pass_value") {
            setManualSubject(`Unlock Full 120-Day Semester Pass for Just GHS 30`)
            setManualMessage(
                `STUDY SMARTER ALL SEMESTER FOR JUST GHS 30\n\n` +
                `Less than the cost of one handout - and you get 120 full days of unlimited access on NursifyGH:\n` +
                `- 19,789+ N&MC and Semester Past Questions with full rationales\n` +
                `- Timed 60-Question CBT Mock Exams\n` +
                `- AI Tutor Photo Solver (snap any question)\n` +
                `- 10-Min OSCE Checklists and NANDA-I Care Plans\n\n` +
                `Activate your Semester Pass inside the app (${appUrl}) or MoMo ${SUBSCRIBE_PAYMENT_PHONE} and message ${OUTREACH_SENDER_PHONE} for instant activation.`
            )
        } else if (presetKey === "grp_ambassador_earn") {
            setManualSubject(`Become a NursifyGH Campus Ambassador - Earn GHS 5/Student`)
            setManualMessage(
                `HELP YOUR CLASSMATES PASS & EARN GHS 5.00 PER STUDENT\n\n` +
                `Are you a Course Rep, SRC leader, or active student on campus? Join the NursifyGH Campus Ambassador Program:\n` +
                `- Get your personal referral link and code inside the app\n` +
                `- Every time a colleague activates a GHS 30 Semester Pass with your link, you earn GHS 5.00 cash straight to your MoMo\n\n` +
                `Log in to ${appUrl} and open "Ambassador" in your menu to get your link today!`
            )
        } else if (presetKey === "grp_leaderboard_shoutout") {
            setManualSubject(`Which Nursing College Is #1 on NursifyGH This Week?`)
            setManualMessage(
                `WHICH TRAINING COLLEGE IS TOPPING THE NATIONAL LEADERBOARD?\n\n` +
                `Students across Ghana are logging in daily to push their Nursing & Midwifery Training College to #1 on NursifyGH!\n\n` +
                `Don't let your school fall behind - take a 10-question sprint or CBT mock right now at ${appUrl} and invite your classmates to join this group: ${activeGroupLink}`
            )
        } else if (presetKey === "grp_247_blitz_duel") {
            setManualSubject(`24/7 N&MC Blitz and Multi-Player Clinical Revision Rooms`)
            setManualMessage(
                `*24/7 N&MC BLITZ AND MULTI-PLAYER CLINICAL REVISION*\n\n` +
                `Practise under timed examination conditions with classmates on NursifyGH:\n` +
                `- *1v1 and 2-4 Player Rooms:* Create a room code and invite study partners.\n` +
                `- *Custom Question Sets and Strict Timer:* Select 5, 10, 15, or 20 questions with a strict countdown clock.\n` +
                `- *Confirmed Start and Rematch:* Sessions begin once participants accept.\n` +
                `- *15-Question Solo Sprint:* Timed clinical drills with detailed rationales.\n\n` +
                `Access the Blitz Arena: ${appUrl}/leaderboard?blitz=1`
            )
        } else if (presetKey === "grp_friday_interschool") {
            setManualSubject(`Friday Inter-School Clinical Challenge`)
            setManualMessage(
                `*FRIDAY INTER-SCHOOL CLINICAL CHALLENGE ON NURSIFYGH*\n\n` +
                `Every Friday, nursing and health training students across Ghana represent their institutions in three structured events:\n` +
                `1. *Friday Inter-School Cup:* 20 clinical questions contributing to institutional standings.\n` +
                `2. *Friday Night Lightning:* Timed rapid-recall revision session.\n` +
                `3. *Friday Ward and Drug Calculation Sprint:* Focused practice on mg, mL, drops/min, and acute care.\n\n` +
                `Participate here: ${appUrl}/leaderboard?blitz=1`
            )
        } else if (presetKey === "grp_snap_study_pack") {
            setManualSubject(`Convert Lecture Notes into Study PDFs, Slides, and Practice MCQs`)
            setManualMessage(
                `*SNAP-TO-STUDY-PACK: LECTURE NOTES TO STUDY GUIDES, SLIDES, AND CBT PRACTICE*\n\n` +
                `Convert handouts, whiteboard photos, or lecture slides into structured study resources under *Studio - Snap Notes* on NursifyGH:\n` +
                `- Capture a photo or upload a PDF, DOCX, or PPTX document.\n` +
                `- Export a structured *Clinical Study Guide (PDF or Word)*.\n` +
                `- Generate *16:9 Presentation Slides (.pptx)* for group study.\n` +
                `- Practise *15 to 40 in-app N&MC CBT MCQs* and listen to the *Ward-Walk Audio Summary*.\n\n` +
                `Access the platform: ${appUrl}`
            )
        } else if (presetKey === "grp_night_study_drop") {
            setManualSubject(`Late-Night Hostel Study Drop - 15 Mins Before Sleep`)
            setManualMessage(
                `*EVENING REVISION REMINDER*\n\n` +
                `Before you sleep tonight, invest just 15 focused minutes:\n` +
                `• Take one 15-Q Blitz Sprint or 10-Q Quick Quiz\n` +
                `• Read every clinical rationale-especially the ones you miss\n` +
                `• Save tough questions to your Smart Flashcards for tomorrow morning\n\n` +
                `Consistency beats last-minute cramming. Log in now: ${appUrl}`
            )
        } else if (presetKey === "grp_clinical_ward_prep") {
            setManualSubject(`Ward Rotation & OSCE Clinical Survival Toolkit`)
            setManualMessage(
                `*CLINICAL ROTATION AND OSCE REFERENCE TOOLKIT*\n\n` +
                `NursifyGH provides offline-ready clinical tools for ward rotations and practical assessments:\n` +
                `- *10-Minute OSCE Station Simulator* with critical step verification.\n` +
                `- *Ghana MoH / GHS Clinical Reference* (PPH, Eclampsia, Sepsis, DKA, EPI Cold Chain).\n` +
                `- *Partograph, IV Drip Rate, and Paediatric Dosage Calculators*.\n` +
                `- *NANDA-I Nursing Care Plan Builder*.\n\n` +
                `Open your clinical toolkit: ${appUrl}`
            )
        } else if (presetKey === "grp_weekend_mock_marathon") {
            setManualSubject(`Weekend 60-Question N&MC Mock Exam Challenge`)
            setManualMessage(
                `*WEEKEND 60-QUESTION N&MC CBT MOCK EXAMINATION*\n\n` +
                `Treat this weekend like exam day:\n` +
                `1. Open *CBT Exam* on NursifyGH\n` +
                `2. Complete a full timed 60-question licensure mock\n` +
                `3. Drop your percentage score (no spoilers!) in this group to inspire your colleagues\n\n` +
                `Start your mock exam: ${appUrl}`
            )
        } else if (presetKey === "grp_class_rep_collab") {
            setManualSubject(`Host a 15-Min Live N&MC Battle for Your Class Group`)
            setManualMessage(
                `*NOTICE FOR COURSE REPRESENTATIVES AND CLASS LEADERS*\n\n` +
                `Want to organize a fun, high-yield 15-minute revision session for your class WhatsApp group tonight?\n` +
                `Use NursifyGH's *2-4 Player Battle Room* or *Friday Inter-School Arena*-create a room code in 5 seconds, drop it in your class chat, and let your classmates compete live with instant rationales!\n\n` +
                `Set up your class room here: ${appUrl}/leaderboard?blitz=1`
            )
        } else if (presetKey === "dm_blitz_rival_invite") {
            setManualSubject(`Quick 1v1 Clinical Battle & Study Pack on NursifyGH, ${firstName}`)
            setManualMessage(
                `Dear ${firstName}, explore the new *24/7 N&MC Blitz* and *Snap-to-Study-Pack* tools on NursifyGH. You can revise under timed examination conditions and convert lecture handouts into structured study guides, slides, and in-app practice MCQs at ${appUrl}/leaderboard?blitz=1.`
            )
        } else {
            setManualSubject("Keep Your NursifyGH Study Streak Going, " + firstName)
            setManualMessage(
                `Hi ${firstName}, stay sharp for your upcoming assessments and clinicals! You can renew your NursifyGH access anytime at ${appUrl} (payment line: ${SUBSCRIBE_PAYMENT_PHONE}) and keep the app installed on your phone for daily practice. Support: ${OUTREACH_SENDER_PHONE}.`
            )
        }
        setManualCopiedNote(null)
    }

    async function copyTextToClipboard(text: string, label: string) {
        try {
            await navigator.clipboard.writeText(text)
            setManualCopiedNote(`${label} copied to clipboard.`)
        } catch {
            setManualCopiedNote(`Could not auto-copy ${label}. Select and copy manually.`)
        }
    }

    function toggleSingleUserSent(userId: string | number, userName?: string | null) {
        const key = String(userId)
        setSentUserIds((prev) => {
            const exists = prev.includes(key)
            const next = exists ? prev.filter((id) => id !== key) : [...prev, key]
            setManualCopiedNote(
                exists
                    ? `Unmarked sent status for ${userName || "user"}.`
                    : `Message recorded as sent to ${userName || "user"}.`
            )
            return next
        })
    }

    function handlePromoteSubmit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault()
        if (!promoteEmail.trim() || actionMutation.isPending) return
        actionMutation.mutate({
            action: "promote_ambassador",
            email: promoteEmail.trim(),
            referral_code: promoteCode.trim().toUpperCase(),
        })
    }

    function resetDateFilters() {
        setQuickDate("all")
        setFilterYear("")
        setFilterMonth("")
        setExactDate("")
        setUnpaidOnly(false)
    }

    if (!isStaff) {
        return (
            <AppShell>
                <div className="max-w-2xl mx-auto py-12 px-4 text-center">
                    <h1 className="text-xl font-bold text-on-surface">Admin Access Only</h1>
                    <p className="text-sm text-on-surface-muted mt-2">
                        This control center is restricted to staff/admin accounts.
                    </p>
                </div>
            </AppShell>
        )
    }

    const q = search.trim().toLowerCase()
    useEffect(() => {
        try {
            if (
                data?.users?.length &&
                new URLSearchParams(window.location.search).get("outreach") === "not_installed"
            ) {
                setManualGroupFilter("not_installed")
                applyManualPreset("install_app")
                window.history.replaceState({}, "", window.location.pathname)
            }
        } catch {
            // ignore
        }
    }, [data?.users?.length])

    const [selectedUserIds, setSelectedUserIds] = useState<number[]>([])
    const [selectedUsersOnly, setSelectedUsersOnly] = useState(false)
    const [bulkUserModalOpen, setBulkUserModalOpen] = useState(false)
    const [bulkDelivery, setBulkDelivery] = useState<"email" | "both" | "in_app">("email")
    const [bulkTitle, setBulkTitle] = useState("")
    const [bulkBody, setBulkBody] = useState("")
    const [bulkType, setBulkType] = useState("INFO")
    const [bulkActionUrl, setBulkActionUrl] = useState("/dashboard")
    const [bulkActionLabel, setBulkActionLabel] = useState("Open App")
    const [sendingBulkUsers, setSendingBulkUsers] = useState(false)
    const [bulkUserFeedback, setBulkUserFeedback] = useState("")

    function toggleSelectUser(id: number) {
        setSelectedUserIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]))
    }

    function applyBulkUserPreset(preset: "welcome_install" | "install_app" | "check_in" | "upgrade_pass" | "ambassador") {
        const appUrl = "https://nursifygh.vercel.app"
        setBulkUserFeedback("")
        if (preset === "welcome_install") {
            setBulkType("INFO")
            setBulkTitle("Welcome to NursifyGH, {first_name} - Quick Guide & Phone App Setup")
            setBulkBody(
                `Hi {first_name}! Welcome to NursifyGH (${appUrl}) - we're glad to have you on board.\n\n` +
                `During your free access, you can explore:\n` +
                `• N&MC Past Question Quizzes & Timed CBT Simulator\n` +
                `• AI Tutor & Photo Solver (snap any question or handout for instant explanations & study packs)\n` +
                `• 10-Minute OSCE Checklists, Pharmacology Dosage Drills & NANDA Care Plans\n\n` +
                `For faster 1-tap access and lower data usage, install NursifyGH onto your phone home screen:\n` +
                `• Android (Chrome): Open ${appUrl}, tap the 3 dots at the top right, and select "Install app" or "Add to Home screen".\n` +
                `• iPhone (Safari): Open ${appUrl}, tap the Share icon at the bottom, and select "Add to Home Screen".\n\n` +
                `If you need any help getting started, reply right here. Wishing you the very best in your studies and clinicals!`
            )
            setBulkActionUrl("/dashboard")
            setBulkActionLabel("Open NursifyGH")
        } else if (preset === "install_app") {
            setBulkType("FEATURE")
            setBulkTitle("Install NursifyGH on Your Mobile Home Screen, {first_name}")
            setBulkBody(
                `Dear {first_name},\n\nAdd NursifyGH (${appUrl}) to your mobile home screen for direct one-tap access, offline revision, and reduced mobile data usage:\n` +
                `- Android (Chrome): Open the browser menu (three dots at the top right) and select "Install app" or "Add to Home screen".\n` +
                `- iPhone (Safari): Select the Share icon at the bottom of the screen and choose "Add to Home Screen".`
            )
            setBulkActionUrl("/dashboard")
            setBulkActionLabel("Got It")
        } else if (preset === "check_in") {
            setBulkType("EXAM")
            setBulkTitle("Quick Study Check-In from NursifyGH, {first_name}")
            setBulkBody(
                `Dear {first_name},\n\nThis is a brief study reminder from NursifyGH. Dedicate 15 minutes today to practising with the timed CBT Simulator, Pharmacology Dosage Drills, or AI Tutor on ${appUrl}.`
            )
            setBulkActionUrl("/cbt-simulator")
            setBulkActionLabel("Practice Now")
        } else if (preset === "upgrade_pass") {
            setBulkType("INFO")
            setBulkTitle("Unlock Full Semester Access on NursifyGH, {first_name}")
            setBulkBody(
                `Dear {first_name},\n\nUnlock unlimited access to all 19,789+ past questions, timed CBT mock examinations, AI Tutor, and NANDA care plans with a 120-day Semester Pass (GHS 30) at ${appUrl}/subscribe (Mobile Money: 0556025785).`
            )
            setBulkActionUrl("/subscribe")
            setBulkActionLabel("View Pass")
        } else {
            setBulkType("SUCCESS")
            setBulkTitle("Earn GHS 5.00 Per Classmate on NursifyGH, {first_name}")
            setBulkBody(
                `Dear {first_name},\n\nYou are invited to join the NursifyGH Campus Ambassador Programme via your dashboard (${appUrl}/ambassador). Share your personal referral code with classmates and earn GHS 5.00 for every activated Semester Pass.`
            )
            setBulkActionUrl("/ambassador")
            setBulkActionLabel("Open Ambassador Hub")
        }
    }

    function openBulkUsersComposer(mode: "email" | "both" | "in_app" = "email") {
        if (selectedUserIds.length === 0) return
        setBulkDelivery(mode)
        const allList = data?.users || []
        const chosen = allList.filter((u) => selectedUserIds.includes(u.id))
        const mostlyUninstalled =
            chosen.length > 0 && chosen.filter((u) => !u.app_installed).length >= chosen.length / 2
        applyBulkUserPreset(mostlyUninstalled ? "welcome_install" : "check_in")
        setBulkUserModalOpen(true)
    }

    async function sendBulkUsersNotification() {
        if (!bulkTitle.trim() || !bulkBody.trim() || selectedUserIds.length === 0) {
            setBulkUserFeedback("Select at least one user and enter an email subject/title and message.")
            return
        }
        setSendingBulkUsers(true)
        setBulkUserFeedback("")
        try {
            const res = await api.post("/accounts/admin/notifications-action/", {
                action: "send_bulk_personal",
                delivery: bulkDelivery,
                user_ids: selectedUserIds,
                title: bulkTitle.trim(),
                message: bulkBody.trim(),
                notification_type: bulkType,
                action_url: bulkActionUrl.trim(),
                action_label: bulkActionLabel.trim(),
            })
            const eSent = res.data?.email_sent ?? 0
            const eFail = res.data?.email_failed ?? 0
            const inApp = res.data?.in_app_sent ?? 0
            const errNote = res.data?.last_email_error ? ` (${res.data.last_email_error})` : ""
            if (bulkDelivery === "email") {
                setBulkUserFeedback(
                    eFail > 0
                        ? `Email dispatched to ${eSent} selected user(s); ${eFail} failed${errNote}.`
                        : `Personalized email dispatched to ${eSent} selected user(s).`
                )
            } else if (bulkDelivery === "both") {
                setBulkUserFeedback(
                    `Dispatched ${eSent} email(s) and ${inApp} in-app notification(s) to selected users${eFail > 0 ? ` (${eFail} email failed${errNote})` : ""}.`
                )
            } else {
                setBulkUserFeedback(`In-app notification sent to ${inApp || selectedUserIds.length} selected user(s).`)
            }
        } catch (err: any) {
            setBulkUserFeedback(err?.response?.data?.error || "Could not send message.")
        } finally {
            setSendingBulkUsers(false)
        }
    }

    function copySelectedUserContacts(kind: "phones" | "emails") {
        const chosen = (data?.users || []).filter((u) => selectedUserIds.includes(u.id))
        const items = Array.from(
            new Set(
                chosen
                    .map((u) => (kind === "phones" ? u.phone_number : u.email).trim())
                    .filter(Boolean)
            )
        )
        if (items.length === 0) {
            alert(`No ${kind} found for the selected users.`)
            return
        }
        navigator.clipboard.writeText(items.join(", "))
        alert(`Copied ${items.length} ${kind} to clipboard!`)
    }

    const effectiveSelectedUsersOnly = selectedUsersOnly && selectedUserIds.length > 0
    function formatGhWaPhone(raw?: string | null): string {
        const digits = String(raw || "").replace(/\D/g, "")
        if (!digits) return ""
        if (digits.startsWith("233") && digits.length >= 12) return digits
        if (digits.startsWith("0") && digits.length === 10) return `233${digits.slice(1)}`
        if (digits.length === 9) return `233${digits}`
        return digits
    }

    const hasActiveFilters = Boolean(
        search.trim() ||
        quickDate !== "all" ||
        filterYear ||
        filterMonth ||
        exactDate ||
        unpaidOnly ||
        momoReadiness !== "all" ||
        effectiveSelectedUsersOnly
    )

    function resetAllAdminFilters() {
        resetDateFilters()
        setSearch("")
        setUnpaidOnly(false)
        setMomoReadiness("all")
        setSelectedUsersOnly(false)
        setUserSelectionNotice("")
    }

    const todayJoinCount = (data?.users || []).filter((u) =>
        matchesDateFilter(u.date_joined, "today", "", "", "")
    ).length
    const pendingPaymentCount = (data?.payments || []).filter((p) => p.status !== "SUCCESS" && p.status !== "FAILED").length

    function buildStudentPassWaUrl(name?: string | null, phone?: string | null, hasPass?: boolean): string {
        const firstName = (name || "Student").trim().split(/\s+/)[0] || "Student"
        const targetPhone = formatGhWaPhone(phone)
        const appUrl = "https://nursifygh.vercel.app"
        const text = hasPass
            ? `Hello ${firstName}! Your 120-day NursifyGH Semester Pass is now active. Open ${appUrl}/dashboard to access all 19,789+ past questions, timed CBT mock exams, AI Tutor, and NANDA care plans. Best wishes in your revision!`
            : `Hello ${firstName}! Welcome to NursifyGH (${appUrl}). Let us know if you need any help activating your 120-day Semester Pass or finding your programme courses!`
        return targetPhone
            ? `https://wa.me/${targetPhone}?text=${encodeURIComponent(text)}`
            : `https://wa.me/?text=${encodeURIComponent(text)}`
    }

    const filteredUsers = (data?.users || [])
        .filter((u) => {
            if (effectiveSelectedUsersOnly && !selectedUserIds.includes(u.id)) return false
            if (!matchesDateFilter(u.date_joined, quickDate, filterYear, filterMonth, exactDate)) return false
            if (!q) return true
            return (
                u.full_name.toLowerCase().includes(q) ||
                u.email.toLowerCase().includes(q) ||
                u.phone_number.toLowerCase().includes(q) ||
                u.referral_code.toLowerCase().includes(q) ||
                u.referred_by.toLowerCase().includes(q) ||
                (u.institution || "").toLowerCase().includes(q)
            )
        })
        .sort((a, b) => {
            const ta = a.date_joined ? new Date(a.date_joined).getTime() : 0
            const tb = b.date_joined ? new Date(b.date_joined).getTime() : 0
            if (tb !== ta) return tb - ta
            return b.id - a.id
        })

    const filteredAmbassadors = (data?.ambassadors || []).filter((a) => {
        const unpaidAmt = parseFloat(a.unpaid_ghs)
        const hasMomo = Boolean((a.momo_number || "").trim())
        if (unpaidOnly && unpaidAmt <= 0) return false
        if (momoReadiness === "ready_to_pay" && (unpaidAmt <= 0 || !hasMomo)) return false
        if (momoReadiness === "missing_momo" && hasMomo) return false
        if (!q) return true
        return (
            a.full_name.toLowerCase().includes(q) ||
            a.email.toLowerCase().includes(q) ||
            a.phone_number.toLowerCase().includes(q) ||
            (a.momo_number || "").toLowerCase().includes(q) ||
            (a.momo_name || "").toLowerCase().includes(q) ||
            a.referral_code.toLowerCase().includes(q)
        )
    })

    const filteredReferrals = (data?.referrals || []).filter((r) => {
        const refStamp = r.created_at || r.joined_at
        if (!matchesDateFilter(refStamp, quickDate, filterYear, filterMonth, exactDate)) return false
        if (unpaidOnly && (r.is_paid_out || parseFloat(r.commission_amount) <= 0)) return false
        if (!q) return true
        return (
            r.student_name.toLowerCase().includes(q) ||
            r.student_email.toLowerCase().includes(q) ||
            r.ambassador_name.toLowerCase().includes(q) ||
            (r.ambassador_momo_number || "").toLowerCase().includes(q) ||
            (r.ambassador_momo_name || "").toLowerCase().includes(q) ||
            r.referral_code.toLowerCase().includes(q)
        )
    })

    const filteredPayments = (data?.payments || []).filter((p) => {
        if (!matchesDateFilter(p.initiated_at, quickDate, filterYear, filterMonth, exactDate)) return false
        if (unpaidOnly && p.status === "SUCCESS") return false
        if (!q) return true
        return (
            p.student_name.toLowerCase().includes(q) ||
            p.student_email.toLowerCase().includes(q) ||
            p.reference.toLowerCase().includes(q) ||
            p.manual_reference.toLowerCase().includes(q) ||
            p.referred_by.toLowerCase().includes(q)
        )
    })

    return (
        <AppShell>
            <div className="max-w-6xl mx-auto space-y-6 pb-12 px-4 pt-6">
                <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold text-brand-700 uppercase tracking-wider">Admin Control Board</p>
                        <h1 className="text-3xl font-bold text-on-surface mt-1">Users, Commissions &amp; Payments</h1>
                        <p className="text-xs text-on-surface-muted mt-1">
                            Filter by date, month, year, or today · View exact date &amp; time · Control payouts, approvals, and users
                        </p>
                    </div>
                    <button
                        onClick={() => {
                            setFeedback(null)
                            refetch()
                        }}
                        className="rounded-xl border border-border bg-white px-4 py-2 text-xs font-bold text-on-surface hover:bg-surface-subtle self-start sm:self-auto"
                    >
                        Refresh Data
                    </button>
                    <a href="https://nursifygh-api.onrender.com/admin/" target="_blank" rel="noopener noreferrer" className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-4 py-2 text-xs font-bold text-white hover:bg-slate-800 self-start sm:self-auto">Django Admin ↗</a>
                </div>

                {feedback && (
                    <div className="rounded-xl border border-brand-200 bg-brand-50 px-4 py-3 text-xs sm:text-sm font-medium text-brand-900 flex items-center justify-between gap-3">
                        <span>{feedback}</span>
                        <button onClick={() => setFeedback(null)} className="text-xs font-bold text-brand-700 hover:underline">
                            Dismiss
                        </button>
                    </div>
                )}

                {activatedBanner && (
                    <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-3 text-xs sm:text-sm text-emerald-950 flex flex-wrap items-center justify-between gap-3 shadow-xs">
                        <div>
                            <div className="font-extrabold text-emerald-900">
                                Pass Activated &amp; In-App Bell Notification Sent: {activatedBanner.name}
                            </div>
                            <div className="text-xs text-emerald-800 mt-0.5">
                                {activatedBanner.email}{activatedBanner.phone ? ` · ${activatedBanner.phone}` : ""}
                                {activatedBanner.amountGhs ? ` · GHS ${parseFloat(activatedBanner.amountGhs).toFixed(2)}` : ""}
                            </div>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <a
                                href={buildStudentPassWaUrl(activatedBanner.name, activatedBanner.phone, true)}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="rounded-lg bg-emerald-700 px-3 py-1.5 text-xs font-extrabold text-white hover:bg-emerald-800"
                            >
                                Send WhatsApp Confirmation ↗
                            </a>
                            <button
                                type="button"
                                onClick={() => {
                                    const first = (activatedBanner.name || "Student").trim().split(/\s+/)[0] || "Student"
                                    const receipt =
                                        `Hi ${first}! Your NursifyGH 120-Day Semester Pass is now ACTIVE.\n\n` +
                                        `• Account: ${activatedBanner.email}\n` +
                                        (activatedBanner.amountGhs ? `• Amount Confirmed: GHS ${parseFloat(activatedBanner.amountGhs).toFixed(2)}\n` : "") +
                                        `• Access: Full N&MC Past Questions, CBT Mocks, OSCE Checklists, Care Plans & AI Tutor\n\n` +
                                        `Open NursifyGH anytime: https://nursifygh.vercel.app/dashboard`
                                    copyTextToClipboard(receipt, "WhatsApp activation receipt")
                                }}
                                className="rounded-lg border border-emerald-400 bg-white px-2.5 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                            >
                                Copy Receipt
                            </button>
                            {activatedBanner.studentId && (
                                <Link
                                    to={`/admin-activity?focus=password&student_id=${activatedBanner.studentId}`}
                                    className="rounded-lg border border-emerald-400 bg-white px-2.5 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                                >
                                    Student Drawer →
                                </Link>
                            )}
                            <button
                                type="button"
                                onClick={() => setActivatedBanner(null)}
                                className="text-xs font-bold text-emerald-800 hover:underline px-1"
                            >
                                Dismiss
                            </button>
                        </div>
                    </div>
                )}

                {isLoading && <div className="p-10 text-center text-on-surface-muted">Loading admin data…</div>}
                {isError && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50/80 px-3.5 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-2">
                        <span>Overview stats are still waking up on Render. Outreach &amp; AI below are ready to use.</span>
                        <button type="button" onClick={() => refetch()} className="font-bold underline shrink-0 cursor-pointer">
                            Retry
                        </button>
                    </div>
                )}

                {/* Collapsible Outreach & Admin AI Drawer */}
                <div className="rounded-2xl border border-border bg-white p-3 sm:p-3.5 shadow-sm space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                        <button
                            type="button"
                            onClick={() => setWorkspaceOpen((v) => !v)}
                            className="flex items-center gap-2 text-left"
                        >
                            <span className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
                                Outreach &amp; Admin AI
                            </span>
                            <span className="rounded-full bg-brand-50 border border-brand-200 px-2 py-0.5 text-[10px] font-bold text-brand-800">
                                {workspaceOpen ? "Hide ▴" : `${OUTREACH_MESSAGE_LIBRARY.length} Templates & AI ▾`}
                            </span>
                        </button>
                        <div className="inline-flex rounded-xl border border-border bg-surface-subtle p-0.5 gap-1">
                            <button
                                type="button"
                                onClick={() => {
                                    setManualSectionTab("outreach")
                                    setWorkspaceOpen(true)
                                }}
                                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                                    workspaceOpen && manualSectionTab === "outreach"
? "bg-brand-700 text-white shadow-xs"
                                        : "text-on-surface hover:bg-white"
                                }`}
                            >
                                Outreach
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    setManualSectionTab("ai")
                                    setWorkspaceOpen(true)
                                }}
                                className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition ${
                                    workspaceOpen && manualSectionTab === "ai"
                                        ? "bg-slate-900 text-white shadow-xs"
                                        : "text-on-surface hover:bg-white"
                                }`}
                            >
                                Admin AI
                            </button>
                        </div>
                    </div>

                    {workspaceOpen && (manualSectionTab === "ai" ? (
                        <div className="rounded-2xl border border-brand-200 bg-brand-50/50 p-3.5 sm:p-4 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <div className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
                                        Omniscient Super-Admin AI Copilot
                                    </div>
<p className="text-xs text-on-surface-muted">
                                        Knows every student, school, payment, commission, feedback note, quiz/OSCE stat &amp; drafts custom messages.
                                    </p>
                                </div>
                                <div className="flex flex-wrap gap-1.5">
                                    {[
                                        { label: "Full Platform Audit", q: "Give me a complete audit of all users, paid vs expired trials, app installs, revenue, and top institutions." },
                                        { label: "Who to Pay", q: "Which ambassadors have unpaid commissions right now, how much are they owed, and what are their MoMo details?" },
                                        { label: "Pending Payments", q: "List any pending or unapproved manual payments with student names, references, and amounts." },
                                        { label: "Student Feedback", q: "Summarize all recent student feedback and bug/feature suggestions so I know what to improve." },
                                        { label: "Conversion Plan", q: "Give me 4 concrete actions based on our real numbers to convert expired trial students into GHS 30 Semester Pass subscribers." },
                                        { label: "Course Rep Pitch", q: "Write a short, persuasive WhatsApp pitch I can send to a nursing class course rep to onboard their class." },
                                    ].map((chip) => (
                                        <button
                                            key={chip.label}
                                            type="button"
                                            onClick={() => {
                                                setAiPrompt(chip.q)
                                                handleAdminAiCommand(chip.q)
                                            }}
                                            disabled={aiLoading}
                                            className="rounded-full border border-brand-200 bg-white px-3 py-1 text-[11px] font-semibold text-brand-800 hover:bg-brand-100 disabled:opacity-50"
                                        >
                                            {chip.label}
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <form
                                onSubmit={(e) => {
                                    e.preventDefault()
                                    handleAdminAiCommand(aiPrompt)
                                }}
                                className="flex flex-col sm:flex-row gap-2"
                            >
                                <input
                                    type="text"
                                    value={aiPrompt}
                                    onChange={(e) => setAiPrompt(e.target.value)}
                                    placeholder="Ask anything: e.g. Which Holy Family students haven't paid? or Draft a follow-up for Seidu..."
                                    className="flex-1 rounded-xl border border-border bg-white px-3.5 py-2.5 text-xs text-on-surface focus:border-brand-500 focus:outline-none"
                                />
                                <button
                                    type="submit"
                                    disabled={aiLoading}
                                    className="rounded-xl bg-brand-700 px-4 py-2.5 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-60"
                                >
                                    {aiLoading ? "Analyzing…" : "Ask Admin AI"}
                                </button>
                            </form>

                            {aiReply && (
                                <div className="rounded-xl border border-brand-200 bg-white p-3.5 space-y-2">
                                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-1.5">
                                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-brand-700">
                                            Admin AI Response
                                        </span>
                                        <div className="flex items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    setManualMessage(aiReply)
                                                    setManualSectionTab("outreach")
                                                    setWorkspaceOpen(true)
                                                }}
                                                className="rounded-lg bg-emerald-700 px-2.5 py-0.5 text-[10px] font-bold text-white hover:bg-emerald-800"
                                            >
                                                Use in Outreach ↗
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => copyTextToClipboard(aiReply, "AI reply")}
                                                className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-0.5 text-[10px] font-bold text-brand-800 hover:bg-brand-100"
                                            >
                                                Copy Reply
                                            </button>
                                        </div>
                                    </div>
                                    <div className="text-xs text-slate-800 whitespace-pre-wrap leading-relaxed">
                                        {aiReply}
                                    </div>
                                </div>
                            )}
                        </div>
                    ) : (
                        <div className="rounded-2xl border border-brand-200 bg-brand-50/40 p-3.5 sm:p-4 space-y-3">
                            <div className="mb-4"><AdminOutreachPanel /></div>
                            {(() => {
                                const allUsers = data?.users || []
                                const ambassadorEmails = new Set(
                                    (data?.ambassadors || []).map((a) => (a.email || "").trim().toLowerCase()).filter(Boolean)
                                )
                                const ambassadorIds = new Set(
                                    (data?.ambassadors || []).map((a) => String(a.id))
                                )
                                const isAmbassadorUser = (u: AdminUserRow) => {
                                    const rowAny = u as AdminUserRow & { is_ambassador?: boolean; referral_code?: string | null }
                                    return Boolean(
                                        rowAny.is_ambassador ||
                                        rowAny.referral_code ||
                                        ambassadorIds.has(String(u.id)) ||
                                        (u.email && ambassadorEmails.has(u.email.trim().toLowerCase()))
                                    )
                                }

                                const paidCount = allUsers.filter((u) => u.has_paid || u.is_subscribed).length
                                const trialCount = allUsers.filter((u) => !u.has_paid && !u.is_subscribed).length
                                const ambassadorCount = allUsers.filter(isAmbassadorUser).length
                                const notInstalledCount = allUsers.filter((u) => !u.is_staff && !u.app_installed).length
                                const installedCount = allUsers.filter((u) => !u.is_staff && Boolean(u.app_installed)).length

                                const filteredUsers = allUsers.filter((u) => {
                                    if (manualGroupFilter === "paid" && !(u.has_paid || u.is_subscribed)) return false
                                    if (manualGroupFilter === "trial" && (u.has_paid || u.is_subscribed)) return false
                                    if (manualGroupFilter === "ambassadors" && !isAmbassadorUser(u)) return false
                                    if (manualGroupFilter === "not_installed" && (u.is_staff || u.app_installed)) return false
                                    if (manualGroupFilter === "installed" && (u.is_staff || !u.app_installed)) return false
                                    if (manualProgramFilter !== "all") {
                                        const up = String(u.program || "").trim().toUpperCase()
                                        const sel = manualProgramFilter.toUpperCase()
                                        const matchesProg =
                                            sel === "GENERAL" ? ["GENERAL", "RGN", "GENERAL NURSING"].includes(up)
                                            : sel === "MIDWIFERY" ? ["MIDWIFERY", "RM"].includes(up)
                                            : sel === "PSYCHIATRIC" ? ["PSYCHIATRIC", "RPN", "PSYCHIATRIC NURSING"].includes(up)
                                            : sel === "COMMUNITY" ? ["COMMUNITY", "CHN", "COMMUNITY HEALTH NURSING"].includes(up)
                                            : up === sel
                                        if (!matchesProg) return false
                                    }
                                    if (manualLevelFilter !== "all" && String(u.level ?? "") !== manualLevelFilter) return false
                                    if (manualInstitutionFilter !== "all" && (u.institution || "").trim() !== manualInstitutionFilter) return false
                                    if (manualUnsentOnly && sentUserIds.includes(String(u.id))) return false
                                    const sq = manualSearchQuery.trim().toLowerCase()
                                    if (sq) {
                                        const hay = `${u.full_name || ""} ${u.email || ""} ${u.phone_number || ""} ${u.institution || ""}`.toLowerCase()
                                        if (!hay.includes(sq)) return false
                                    }
                                    return true
                                })
                                const unsentInFiltered = filteredUsers.filter((u) => !sentUserIds.includes(String(u.id)))
                                const sentInFilteredCount = filteredUsers.length - unsentInFiltered.length
                                const cohortPct = filteredUsers.length > 0 ? Math.round((sentInFilteredCount / filteredUsers.length) * 100) : 0
                                const instCounts = new Map<string, number>()
                                allUsers.forEach((u) => {
                                    const inst = (u.institution || "").trim()
                                    if (inst) instCounts.set(inst, (instCounts.get(inst) || 0) + 1)
                                })
                                const institutionOptions = Array.from(instCounts.entries()).sort((a, b) => b[1] - a[1])
                                const selectedUser =
                                    filteredUsers.find((u) => String(u.id) === manualSelectedUserId) ||
                                    allUsers.find((u) => String(u.id) === manualSelectedUserId) ||
                                    filteredUsers[0] ||
                                    null

                                const waDigits = normalizeGhPhoneForWa(selectedUser?.phone_number)
                                const smsDigits = (selectedUser?.phone_number || "").replace(/[^\d+]/g, "")
                                const recipientEmail = (selectedUser?.email || "").trim()
                                const waHref = waDigits
                                    ? `https://wa.me/${waDigits}?text=${encodeURIComponent(manualMessage)}`
                                    : `https://wa.me/?text=${encodeURIComponent(manualMessage)}`
                                const mailHref = `mailto:${encodeURIComponent(recipientEmail)}?subject=${encodeURIComponent(manualSubject)}&body=${encodeURIComponent(manualMessage)}`
                                const smsHref = smsDigits
                                    ? `sms:${smsDigits}?body=${encodeURIComponent(manualMessage)}`
                                    : `sms:?body=${encodeURIComponent(manualMessage)}`

                                const groupEmailsList = filteredUsers
                                    .map((u) => (u.email || "").trim())
                                    .filter(Boolean)
                                const groupEmails = Array.from(new Set(groupEmailsList)).join(", ")
                                const groupPhones = Array.from(
                                    new Set(
                                        filteredUsers
                                            .map((u) => (u.phone_number || "").trim())
                                            .filter(Boolean)
                                    )
                                ).join(", ")
                                const bulkMailHref = groupEmails
                                    ? `mailto:?bcc=${encodeURIComponent(groupEmails)}&subject=${encodeURIComponent(manualSubject)}&body=${encodeURIComponent(manualMessage)}`
                                    : ""

                                return (
                                    <>
                                        <div className="space-y-2">
                                            <div className="flex flex-col gap-1">
                                                <div className="text-[11px] font-bold uppercase tracking-wider text-brand-700">
                                                    Free Manual Outreach Menu (WhatsApp · Email · SMS)
                                                </div>
                                                <p className="text-xs text-on-surface-muted leading-snug">
                                                    Best daily channel: <strong className="text-emerald-700">WhatsApp</strong> from <strong className="text-on-surface">{OUTREACH_SENDER_PHONE}</strong> · Subscribe / payment line: <strong className="text-brand-800">{SUBSCRIBE_PAYMENT_PHONE}</strong>.
                                                </p>
                                            </div>
                                            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5 space-y-2">
                                                <div className="flex flex-col sm:flex-row sm:items-center gap-1.5">
                                                    <label htmlFor="manual-wa-group-input" className="text-[11px] font-bold text-emerald-900 shrink-0">
                                                        WhatsApp Group Link:
                                                    </label>
                                                    <input
                                                        id="manual-wa-group-input"
                                                        type="url"
                                                        value={manualWaGroupUrl}
                                                        onChange={(e) => {
                                                            const v = e.target.value
                                                            setManualWaGroupUrl(v)
                                                            try {
                                                                localStorage.setItem(WA_GROUP_STORAGE_KEY, v)
                                                            } catch {}
                                                        }}
                                                        placeholder="https://chat.whatsapp.com/your-invite-code"
                                                        className="flex-1 rounded-lg border border-emerald-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                                                    />
                                                </div>
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <a
                                                        href={activeGroupLink}
                                                        target="_blank"
                                                        rel="noopener noreferrer"
                                                        onClick={() => copyTextToClipboard(manualMessage, "Group post")}
                                                        className="inline-flex items-center justify-center rounded-lg bg-emerald-700 hover:bg-emerald-800 px-3 py-1.5 text-[11px] font-extrabold text-white"
                                                    >
                                                        Copy Post &amp; Open Group ↗
                                                    </a>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            const dayKeys: OutreachPresetKey[] = [
                                                                "grp_sun_blessing",
                                                                "grp_mon_clinical",
                                                                "grp_tue_pharma",
                                                                "grp_wed_osce",
                                                                "grp_thu_careplan",
                                                                "friday_blitz_post",
                                                                "grp_sat_cbt",
                                                            ]
                                                            const todayKey = dayKeys[new Date().getDay()] || "grp_mon_clinical"
                                                            applyManualPreset(todayKey)
                                                            setMessageDrawerOpen(false)
                                                        }}
                                                        className="rounded-lg bg-slate-900 hover:bg-slate-800 px-2.5 py-1.5 text-[11px] font-extrabold text-white"
                                                    >
                                                        Load Today&apos;s Daily Post ✨
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setMessageDrawerCategory("WhatsApp Group")
                                                            setMessageDrawerOpen(true)
                                                        }}
                                                        className="rounded-lg border border-emerald-300 bg-white hover:bg-emerald-100 px-2.5 py-1.5 text-[11px] font-bold text-emerald-900"
                                                    >
                                                        Group Posts (22)
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => copyTextToClipboard(activeGroupLink, "WhatsApp group link")}
                                                        className="rounded-lg border border-emerald-300 bg-white hover:bg-emerald-100 px-2.5 py-1.5 text-[11px] font-bold text-emerald-900"
                                                    >
                                                        Copy Group Link
                                                    </button>
                                                </div>
                                            </div>
                                            {/* Searchable & Collapsible 22-Message Drawer */}
                                            <div className="rounded-xl border border-emerald-200 bg-white p-2.5 space-y-2">
                                                <div className="flex items-center gap-2">
                                                    <div className="relative flex-1">
                                                        <input
                                                            type="text"
                                                            value={messageDrawerSearch}
                                                            onFocus={() => setMessageDrawerOpen(true)}
                                                            onChange={(e) => {
                                                                setMessageDrawerSearch(e.target.value)
                                                                setMessageDrawerOpen(true)
                                                            }}
                                                            placeholder={`Search all ${OUTREACH_MESSAGE_LIBRARY.length} ready messages (e.g. course rep, expired, feedback, OSCE, MoMo)...`}
                                                            className="h-8 w-full rounded-lg border border-emerald-200 bg-emerald-50/40 pl-2.5 pr-7 text-xs text-slate-900 focus:border-emerald-500 focus:bg-white focus:outline-none"
                                                        />
                                                        {messageDrawerSearch && (
                                                            <button
                                                                type="button"
                                                                onClick={() => setMessageDrawerSearch("")}
                                                                className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700"
                                                            >
                                                                ✕
                                                            </button>
                                                        )}
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={() => setMessageDrawerOpen((v) => !v)}
                                                        className="h-8 shrink-0 rounded-lg bg-emerald-700 hover:bg-emerald-800 px-3 text-[11px] font-extrabold text-white"
                                                    >
                                                        {messageDrawerOpen ? "Close Drawer ▴" : `All Messages (${OUTREACH_MESSAGE_LIBRARY.length}) ▾`}
                                                    </button>
                                                </div>

                                                {messageDrawerOpen && (
                                                    <div className="space-y-2 pt-1 border-t border-slate-100">
                                                        <div className="flex flex-wrap gap-1">
                                                            {(
                                                                [
                                                                    "All",
                                                                    "WhatsApp Group",
                                                                    "Conversion & Trial",
                                                                    "Course Reps & Campus",
                                                                    "Study & Features",
                                                                    "Feedback & Retention",
                                                                    "Ambassadors & Billing",
                                                                ] as const
                                                            ).map((cat) => (
                                                                <button
                                                                    key={cat}
                                                                    type="button"
                                                                    onClick={() => setMessageDrawerCategory(cat)}
                                                                    className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold transition-colors ${
                                                                        messageDrawerCategory === cat
                                                                            ? "bg-emerald-700 text-white"
                                                                            : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                                                    }`}
                                                                >
                                                                    {cat}
                                                                </button>
                                                            ))}
                                                        </div>

                                                        {(() => {
                                                            const q = messageDrawerSearch.trim().toLowerCase()
                                                            const filteredLib = OUTREACH_MESSAGE_LIBRARY.filter((item) => {
                                                                if (messageDrawerCategory !== "All" && item.category !== messageDrawerCategory) {
                                                                    return false
                                                                }
                                                                if (!q) return true
                                                                return (
                                                                    item.label.toLowerCase().includes(q) ||
                                                                    item.category.toLowerCase().includes(q) ||
                                                                    item.badge.toLowerCase().includes(q) ||
                                                                    item.preview.toLowerCase().includes(q)
                                                                )
                                                            })
                                                            if (filteredLib.length === 0) {
                                                                return (
                                                                    <p className="py-3 text-center text-xs text-slate-500">
                                                                        No templates match &ldquo;{messageDrawerSearch}&rdquo;. Try another keyword or reset category.
                                                                    </p>
                                                                )
                                                            }
                                                            return (
                                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-64 overflow-y-auto pr-0.5">
                                                                    {filteredLib.map((item) => (
                                                                        <button
                                                                            key={item.key}
                                                                            type="button"
                                                                            onClick={() => {
                                                                                if (item.key === "install_app") {
                                                                                    setManualGroupFilter("not_installed")
                                                                                } else if (item.key === "expired_winback") {
                                                                                    setManualGroupFilter("trial")
                                                                                }
                                                                                const nextGroup =
                                                                                    item.key === "install_app"
                                                                                        ? "not_installed"
                                                                                        : item.key === "expired_winback"
                                                                                          ? "trial"
                                                                                          : manualGroupFilter
                                                                                const nextList = allUsers.filter((u) => {
                                                                                    if (nextGroup === "paid") return Boolean(u.has_paid || u.is_subscribed)
                                                                                    if (nextGroup === "trial") return !u.has_paid && !u.is_subscribed
                                                                                    if (nextGroup === "ambassadors") return isAmbassadorUser(u)
                                                                                    if (nextGroup === "not_installed") return !u.is_staff && !u.app_installed
                                                                                    if (nextGroup === "installed") return !u.is_staff && Boolean(u.app_installed)
                                                                                    return true
                                                                                })
                                                                                const targetRecipient =
                                                                                    nextList.find((u) => String(u.id) === String(selectedUser?.id || "")) ||
                                                                                    nextList[0] ||
                                                                                    null
                                                                                if (targetRecipient && String(targetRecipient.id) !== manualSelectedUserId) {
                                                                                    setManualSelectedUserId(String(targetRecipient.id))
                                                                                }
                                                                                applyManualPreset(item.key, targetRecipient)
                                                                                setMessageDrawerOpen(false)
                                                                            }}
                                                                            className="text-left rounded-xl border border-slate-200 hover:border-emerald-400 bg-slate-50/70 hover:bg-emerald-50/60 p-2.5 transition-colors space-y-1"
                                                                        >
                                                                            <div className="flex items-center justify-between gap-1.5">
                                                                                <span className="text-xs font-extrabold text-slate-900 line-clamp-1">
                                                                                    {item.label}
                                                                                </span>
                                                                                <span className="shrink-0 rounded-full bg-emerald-100 px-2 py-0.5 text-[9px] font-extrabold text-emerald-900">
                                                                                    {item.badge}
                                                                                </span>
                                                                            </div>
                                                                            <p className="text-[11px] text-slate-600 line-clamp-2 leading-snug">
                                                                                {item.preview}
                                                                            </p>
                                                                        </button>
                                                                    ))}
                                                                </div>
                                                            )
                                                        })()}
                                                    </div>
                                                )}
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">                                        </div>

                                        {/* Cohort Filters: Program, Level, Search & Uncontacted Speed Controls */}
                                        <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 space-y-2">
                                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                                                <select
                                                    value={manualProgramFilter}
                                                    onChange={(e) => setManualProgramFilter(e.target.value)}
                                                    className="w-full rounded-xl border border-border bg-white px-2.5 py-2 text-xs font-semibold text-on-surface"
                                                >
                                                    <option value="all">All Programs ({allUsers.length})</option>
                                                    <option value="GENERAL">RGN · General ({allUsers.filter((u) => String(u.program || "").toUpperCase() === "GENERAL").length})</option>
                                                    <option value="MIDWIFERY">RM · Midwifery ({allUsers.filter((u) => String(u.program || "").toUpperCase() === "MIDWIFERY").length})</option>
                                                    <option value="PSYCHIATRIC">RPN · Psychiatric ({allUsers.filter((u) => String(u.program || "").toUpperCase() === "PSYCHIATRIC").length})</option>
                                                    <option value="COMMUNITY">CHN · Community ({allUsers.filter((u) => String(u.program || "").toUpperCase() === "COMMUNITY").length})</option>
                                                    <option value="NAC">NAC ({allUsers.filter((u) => String(u.program || "").toUpperCase() === "NAC").length})</option>
                                                    <option value="NAP">NAP ({allUsers.filter((u) => String(u.program || "").toUpperCase() === "NAP").length})</option>
                                                </select>

                                                <select
                                                    value={manualLevelFilter}
                                                    onChange={(e) => setManualLevelFilter(e.target.value)}
                                                    className="w-full rounded-xl border border-border bg-white px-2.5 py-2 text-xs font-semibold text-on-surface"
                                                >
                                                    <option value="all">All Levels</option>
                                                    <option value="100">Level 100 ({allUsers.filter((u) => String(u.level ?? "") === "100").length})</option>
                                                    <option value="200">Level 200 ({allUsers.filter((u) => String(u.level ?? "") === "200").length})</option>
                                                    <option value="300">Level 300 ({allUsers.filter((u) => String(u.level ?? "") === "300").length})</option>
                                                    <option value="400">Level 400 ({allUsers.filter((u) => String(u.level ?? "") === "400").length})</option>
                                                </select>

                                                <select
                                                    value={manualInstitutionFilter}
                                                    onChange={(e) => setManualInstitutionFilter(e.target.value)}
                                                    className="w-full rounded-xl border border-border bg-white px-2.5 py-2 text-xs font-semibold text-on-surface"
                                                >
                                                    <option value="all">All Colleges ({institutionOptions.length})</option>
                                                    {institutionOptions.map(([instName, cnt]) => (
                                                        <option key={instName} value={instName}>
                                                            {instName} ({cnt})
                                                        </option>
                                                    ))}
                                                </select>

                                                <input
                                                    type="text"
                                                    value={manualSearchQuery}
                                                    onChange={(e) => setManualSearchQuery(e.target.value)}
                                                    placeholder="Search name, phone, school..."
                                                    className="w-full rounded-xl border border-border bg-white px-3 py-2 text-xs text-on-surface"
                                                />
                                            </div>

                                            {/* Cohort Outreach Progress Bar */}
                                            <div className="space-y-1">
                                                <div className="flex items-center justify-between text-[11px] font-bold text-slate-700">
                                                    <span>Cohort Progress: {sentInFilteredCount} of {filteredUsers.length} contacted ({cohortPct}%)</span>
                                                    <span className="text-emerald-700">{unsentInFiltered.length} remaining</span>
                                                </div>
                                                <div className="h-1.5 w-full rounded-full bg-slate-200 overflow-hidden">
                                                    <div className="h-full bg-emerald-600 transition-all" style={{ width: `${cohortPct}%` }} />
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div className="flex flex-wrap items-center gap-1.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setManualUnsentOnly((v) => !v)}
                                                        className={`rounded-lg px-2.5 py-1 text-[11px] font-bold border transition-colors ${
                                                            manualUnsentOnly
                                                                ? "bg-brand-700 text-white border-brand-700"
                                                                : "bg-white text-slate-700 border-slate-300 hover:bg-slate-100"
                                                        }`}
                                                    >
                                                        {manualUnsentOnly ? "Showing Uncontacted Only ✓" : `Uncontacted Only (${unsentInFiltered.length})`}
                                                    </button>
                                                    {(manualProgramFilter !== "all" || manualLevelFilter !== "all" || manualInstitutionFilter !== "all" || manualSearchQuery || manualUnsentOnly) && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setManualProgramFilter("all")
                                                                setManualLevelFilter("all")
                                                                setManualInstitutionFilter("all")
                                                                setManualSearchQuery("")
                                                                setManualUnsentOnly(false)
                                                            }}
                                                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                                                        >
                                                            Reset Cohort Filters
                                                        </button>
                                                    )}
                                                </div>

                                                <div className="flex items-center gap-1.5">
                                                    {sentUserIds.length > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => setSentUserIds([])}
                                                            className="rounded-lg border border-slate-300 bg-white px-2 py-1 text-[10px] font-bold text-slate-600 hover:bg-slate-100"
                                                        >
                                                            Clear Sent ({sentUserIds.length})
                                                        </button>
                                                    )}
                                                    {unsentInFiltered.length > 0 && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                const idsToMark = unsentInFiltered.map((u) => Number(u.id)).filter((n) => !Number.isNaN(n))
                                                                setSentUserIds((prev) => Array.from(new Set([...prev, ...idsToMark.map(String)])))
                                                                api.post("/accounts/admin/student-activity/", {
                                                                    action: "mark_contacted",
                                                                    student_ids: idsToMark,
                                                                    channel: "Bulk Marked in Outreach",
                                                                }).catch(() => {})
                                                                setManualCopiedNote(`Marked ${idsToMark.length} student(s) as already contacted across all pages!`)
                                                            }}
                                                            className="rounded-lg border border-emerald-300 bg-emerald-50 px-2 py-1 text-[10px] font-extrabold text-emerald-900 hover:bg-emerald-100"
                                                        >
                                                            Mark {unsentInFiltered.length} Already Sent ✓
                                                        </button>
                                                    )}
                                                    <button
                                                        type="button"
                                                        disabled={unsentInFiltered.length === 0}
                                                        onClick={() => {
                                                            const nextTarget =
                                                                unsentInFiltered.find((u) => String(u.id) !== String(selectedUser?.id || "")) ||
                                                                unsentInFiltered[0] ||
                                                                null
                                                            if (nextTarget) {
                                                                setManualSelectedUserId(String(nextTarget.id))
                                                                applyManualPreset(activePresetKey, nextTarget)
                                                                setManualCopiedNote(`Loaded next uncontacted student: ${nextTarget.full_name || nextTarget.email}`)
                                                            }
                                                        }}
                                                        className="rounded-lg bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 px-3 py-1 text-[11px] font-extrabold text-white"
                                                    >
                                                        Next Unsent Student →
                                                    </button>
                                                </div>
                                            </div>
                                        </div>

                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                            <select
                                                value={manualGroupFilter}
                                                onChange={(e) => {
                                                    const nextGrp = e.target.value as "all" | "paid" | "trial" | "ambassadors" | "not_installed" | "installed"
                                                    setManualGroupFilter(nextGrp)
                                                    const nextFiltered = allUsers.filter((u) => {
                                                        if (nextGrp === "paid") return Boolean(u.has_paid || u.is_subscribed)
                                                        if (nextGrp === "trial") return !u.has_paid && !u.is_subscribed
                                                        if (nextGrp === "ambassadors") return isAmbassadorUser(u)
                                                        if (nextGrp === "not_installed") return !u.is_staff && !u.app_installed
                                                        if (nextGrp === "installed") return !u.is_staff && Boolean(u.app_installed)
                                                        return true
                                                    })
                                                    const firstInGroup = nextFiltered[0] || null
                                                    setManualSelectedUserId(firstInGroup ? String(firstInGroup.id) : "")
                                                    if (firstInGroup) {
                                                        applyManualPreset(activePresetKey, firstInGroup)
                                                    }
                                                }}
                                                className="w-full rounded-xl border border-border bg-white px-3 py-2.5 text-xs font-medium text-on-surface"
                                            >
                                                <option value="all">All Users ({allUsers.length})</option>
                                                <option value="paid">Paid Users ({paidCount})</option>
                                                <option value="trial">Trial / Unpaid ({trialCount})</option>
                                                <option value="ambassadors">Ambassadors ({ambassadorCount})</option>
                                                <option value="not_installed">Not Installed App ({notInstalledCount})</option>
                                                <option value="installed">App Installed ({installedCount})</option>
                                            </select>

                                            <select
                                                value={selectedUser ? String(selectedUser.id) : ""}
                                                onChange={(e) => {
                                                    const chosenId = e.target.value
                                                    setManualSelectedUserId(chosenId)
                                                    const pickedUser =
                                                        filteredUsers.find((u) => String(u.id) === chosenId) ||
                                                        allUsers.find((u) => String(u.id) === chosenId) ||
                                                        null
                                                    if (pickedUser) {
                                                        applyManualPreset(activePresetKey, pickedUser)
                                                    }
                                                }}
                                                className="w-full sm:col-span-2 rounded-xl border border-border bg-white px-3 py-2.5 text-xs font-medium text-on-surface"
                                            >
                                                {filteredUsers.length === 0 ? (
                                                    <option value="">No users in selected group</option>
                                                ) : (
                                                    filteredUsers.map((u) => (
                                                        <option key={u.id} value={String(u.id)}>
                                                            {sentUserIds.includes(String(u.id)) ? "[SENT] " : ""}{u.full_name || "Unnamed"} ({u.program || "RGN"} L{u.level || 100}) - {u.phone_number || "No phone"}
                                                        </option>
                                                    ))
                                                )}
                                            </select>
                                        </div>

                                        <div className="rounded-xl border border-brand-200 bg-white p-2.5 space-y-2">
                                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                                                <div className="text-[11px] font-bold text-slate-800">
                                                    Bulk Group Batch ({filteredUsers.length} {manualGroupFilter === "all" ? "total users" : `${manualGroupFilter} users`})
                                                </div>
                                                <div className="flex flex-wrap gap-1.5">
                                                    {groupPhones && (
                                                        <button
                                                            type="button"
                                                            onClick={() => copyTextToClipboard(groupPhones, `${filteredUsers.length} group phones`)}
                                                            className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-900 hover:bg-emerald-100"
                                                        >
                                                            Copy Group Phones
                                                        </button>
                                                    )}
                                                    {groupEmails && (
                                                        <button
                                                            type="button"
                                                            onClick={() => copyTextToClipboard(groupEmails, `${filteredUsers.length} group emails`)}
                                                            className="rounded-lg border border-brand-300 bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-900 hover:bg-brand-100"
                                                        >
                                                            Copy Group Emails
                                                        </button>
                                                    )}
                                                    {bulkMailHref && (
                                                        <a
                                                            href={bulkMailHref}
                                                            className="rounded-lg bg-slate-900 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-slate-800"
                                                        >
                                                            Bulk Email (BCC) ↗
                                                        </a>
                                                    )}
                                                </div>
                                            </div>
                                            <input
                                                type="text"
                                                value={manualSubject}
                                                onChange={(e) => setManualSubject(e.target.value)}
                                                placeholder="Email subject"
                                                className="w-full rounded-xl border border-border bg-white px-3 py-2 text-xs text-on-surface"
                                            />
                                        </div>

                                        <textarea
                                            rows={3}
                                            value={manualMessage}
                                            onChange={(e) => setManualMessage(e.target.value)}
                                            placeholder="Ready-to-send message text..."
                                            className="w-full rounded-xl border border-border bg-white px-3.5 py-2.5 text-xs text-on-surface leading-relaxed"
                                        />

                                        <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2">
                                            <a
                                                href={waHref}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                onClick={() => {
                                                    if (selectedUser) {
                                                        const sid = String(selectedUser.id)
                                                        if (!sentUserIds.includes(sid)) setSentUserIds((prev) => [...prev, sid])
                                                        api.post("/accounts/admin/student-activity/", {
                                                            action: "mark_contacted",
                                                            student_ids: [Number(selectedUser.id)],
                                                            channel: "WhatsApp Outreach",
                                                        }).catch(() => {})
                                                    }
                                                }}
                                                className="inline-flex items-center justify-center rounded-xl bg-emerald-600 px-3 py-2.5 text-xs font-bold text-white hover:bg-emerald-700"
                                            >
                                                WhatsApp {selectedUser?.phone_number ? `(${selectedUser.phone_number})` : ""} ↗
                                            </a>
                                            {selectedUser && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        const currentId = String(selectedUser.id)
                                                        const nextSent = sentUserIds.includes(currentId) ? sentUserIds : [...sentUserIds, currentId]
                                                        setSentUserIds(nextSent)
                                                        window.open(waHref, "_blank", "noopener,noreferrer")
                                                        const nextTarget =
                                                            filteredUsers.find((u) => String(u.id) !== currentId && !nextSent.includes(String(u.id))) ||
                                                            null
                                                        if (nextTarget) {
                                                            setManualSelectedUserId(String(nextTarget.id))
                                                            applyManualPreset(activePresetKey, nextTarget)
                                                            setManualCopiedNote(`Sent to ${selectedUser.full_name || selectedUser.email} -> Loaded next: ${nextTarget.full_name || nextTarget.email}`)
                                                        } else {
                                                            setManualCopiedNote(`Completed all ${filteredUsers.length} students in this cohort!`)
                                                        }
                                                    }}
                                                    className="inline-flex items-center justify-center rounded-xl bg-emerald-900 px-3 py-2.5 text-xs font-extrabold text-white hover:bg-emerald-950"
                                                >
                                                    WhatsApp &amp; Next →
                                                </button>
                                            )}
                                            <a
                                                href={mailHref}
                                                className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-3 py-2.5 text-xs font-bold text-white hover:bg-slate-800"
                                            >
                                                Email ↗
                                            </a>
                                            <a
                                                href={smsHref}
                                                className="inline-flex items-center justify-center rounded-xl border border-border bg-white px-3 py-2.5 text-xs font-bold text-on-surface hover:bg-surface-subtle"
                                            >
                                                SMS ↗
                                            </a>
                                            <button
                                                type="button"
                                                onClick={() => copyTextToClipboard(manualMessage, "Message")}
                                                className="inline-flex items-center justify-center rounded-xl border border-brand-200 bg-brand-50 px-3 py-2.5 text-xs font-bold text-brand-800 hover:bg-brand-100"
                                            >
                                                Copy Message
                                            </button>
                                            {selectedUser && (
                                                <button
                                                    type="button"
                                                    onClick={() => toggleSingleUserSent(selectedUser.id, selectedUser.full_name)}
                                                    className={`inline-flex items-center justify-center rounded-xl border px-3 py-2.5 text-xs font-bold ${
                                                        sentUserIds.includes(String(selectedUser.id))
                                                            ? "border-emerald-400 bg-emerald-100 text-emerald-950"
                                                            : "border-slate-300 bg-slate-50 text-slate-800 hover:bg-slate-100"
                                                    }`}
                                                >
                                                    {sentUserIds.includes(String(selectedUser.id)) ? "Sent ✓" : "Mark Single Sent"}
                                                </button>
                                            )}
                                        </div>

                                        {manualCopiedNote && (
                                            <div className="text-xs font-semibold text-brand-700">{manualCopiedNote}</div>
                                        )}
                                    </>
                                )
                            })()}
                        </div>
                    ))}
                </div>

                {data && (
                    <>
                        {(() => {
                            const pendingCount = (data.payments || []).filter(
                                (p) => p.status !== "SUCCESS" && p.status !== "FAILED"
                            ).length
                            const unpaidAmbsCount = (data.ambassadors || []).filter(
                                (a) => parseFloat(a.unpaid_ghs || "0") > 0
                            ).length
                            const exportCsv = () => {
                                const rows = filteredUsers.map((u) => [
                                    u.id,
                                    u.full_name || "",
                                    u.email || "",
                                    u.phone_number || "",
                                    u.program || "",
                                    u.level ?? "",
                                    u.institution || "",
                                    u.has_paid || u.is_subscribed ? "ACTIVE" : "FREE_TRIAL",
                                    u.referral_code || "",
                                    u.referred_by || "",
                                    u.date_joined || "",
                                ])
                                const headers = [
                                    "ID",
                                    "Full Name",
                                    "Email",
                                    "Phone",
                                    "Program",
                                    "Level",
                                    "Institution",
                                    "Status",
                                    "Referral Code",
                                    "Referred By",
                                    "Date Joined",
                                ]
                                const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`
                                const csv = [headers, ...rows].map((r) => r.map(esc).join(",")).join("\n")
                                const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" })
                                const url = URL.createObjectURL(blob)
                                const a = document.createElement("a")
                                a.href = url
                                a.download = `nursifygh-users-${new Date().toISOString().slice(0, 10)}.csv`
                                a.click()
                                URL.revokeObjectURL(url)
                                setFeedback(`Exported ${filteredUsers.length} user row(s) to CSV.`)
                            }
                            return (
                                <>
                                    {(pendingCount > 0 || unpaidAmbsCount > 0) && (
                                        <div className="rounded-xl border border-amber-300 bg-amber-50/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                                            <div className="font-semibold text-amber-950">
                                                Action Queue:{" "}
                                                {pendingCount > 0 && (
                                                    <span>{pendingCount} pending payment(s) to review</span>
                                                )}
                                                {pendingCount > 0 && unpaidAmbsCount > 0 && <span> · </span>}
                                                {unpaidAmbsCount > 0 && (
                                                    <span>
                                                        {unpaidAmbsCount} ambassador(s) awaiting GHS{" "}
                                                        {parseFloat(data.summary.unpaid_ghs || "0").toFixed(2)} payout
                                                    </span>
                                                )}
                                            </div>
                                            <div className="flex items-center gap-2">
                                                {pendingCount > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => setTab("payments")}
                                                        className="rounded-lg bg-amber-600 px-3 py-1 font-bold text-white hover:bg-amber-700"
                                                    >
                                                        Review Payments
                                                    </button>
                                                )}
                                                {unpaidAmbsCount > 0 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setTab("ambassadors")
                                                            setUnpaidOnly(true)
                                                        }}
                                                        className="rounded-lg bg-brand-700 px-3 py-1 font-bold text-white hover:bg-brand-800"
                                                    >
                                                        View Unpaid Payouts
                                                    </button>
                                                )}
                                            </div>
                                        </div>
                                    )}

                                    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                                        <KpiCard label="Total Users" value={String(data.summary.total_users)} />
                                        <KpiCard label="Unpaid Commissions" value={`GHS ${parseFloat(data.summary.unpaid_ghs).toFixed(2)}`} />
                                        <KpiCard label="Paid Out" value={`GHS ${parseFloat(data.summary.paid_out_ghs).toFixed(2)}`} />
                                        <KpiCard
                                            label="Referrals / Paid Users"
                                            value={`${data.summary.total_referrals} / ${data.summary.paid_users}`}
                                        />
                                    </div>
                                    <div className="rounded-2xl border border-emerald-200 bg-emerald-50/80 p-4 flex flex-wrap items-center justify-between gap-3">
                                        <div className="flex flex-wrap gap-6 text-xs">
                                            <div><span className="font-bold text-emerald-800 uppercase">Squad Invites:</span> <strong className="text-sm text-emerald-950">{data.summary.squad_qualified ?? 0} / {data.summary.squad_total_invited ?? 0} qualified</strong></div>
                                            <div><span className="font-bold text-teal-800 uppercase">3-Friend Unlocks:</span> <strong className="text-sm text-teal-950">{data.summary.squad_unlocks_earned ?? 0}</strong></div>
                                            <div><span className="font-bold text-indigo-800 uppercase">Gift Passes:</span> <strong className="text-sm text-indigo-950">{data.summary.gift_passes_redeemed ?? 0} / {data.summary.gift_passes_total ?? 0} redeemed</strong></div>
                                        </div>
                                        <button type="button" onClick={() => setTab("squad")} className="rounded-xl bg-emerald-700 hover:bg-emerald-800 px-3 py-1.5 text-xs font-extrabold text-white">View Squad &amp; Gift Passes →</button>
                                    </div>

                                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-on-surface-muted">
                                        <span>
                                            Outreach marked sent: <strong className="text-on-surface">{sentUserIds.length}</strong> user(s) · Filtered users: <strong className="text-on-surface">{filteredUsers.length}</strong>
                                        </span>
                                        <button
                                            type="button"
                                            onClick={exportCsv}
                                            className="rounded-lg border border-border bg-white px-3 py-1.5 font-bold text-on-surface hover:bg-surface-subtle"
                                        >
                                            Export Users CSV ↓
                                        </button>
                                    </div>
                                </>
                            )
                        })()}

                        {/* Compact Search-First Filter Bar */}
                        <div className="rounded-2xl border border-border bg-white p-3 shadow-sm space-y-2.5">
                            <div className="flex items-center gap-2">
                                <div className="relative flex-1">
                                    <input
                                        type="text"
                                        value={search}
                                        onChange={(e) => setSearch(e.target.value)}
                                        onKeyDown={(e) => {
                                            if (e.key === "Escape") setSearch("")
                                        }}
                                        placeholder="Search name, email, phone, code…"
                                        className="h-9 w-full rounded-xl border border-border pl-3 pr-7 text-xs"
                                    />
                                    {search.trim() && (
                                        <button
                                            type="button"
                                            onClick={() => setSearch("")}
                                            aria-label="Clear search"
                                            className="absolute right-2 top-1/2 -translate-y-1/2 text-xs font-bold text-slate-400 hover:text-slate-700"
                                        >
                                            ✕
                                        </button>
                                    )}
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setFiltersExpanded((v) => !v)}
                                    className={`h-9 shrink-0 rounded-xl border px-3 text-xs font-bold transition-colors ${
                                        filtersExpanded || hasActiveFilters
                                            ? "border-brand-300 bg-brand-50 text-brand-900"
                                            : "border-border bg-surface-subtle text-on-surface hover:bg-slate-100"
                                    }`}
                                >
                                    {filtersExpanded ? "Filters ▴" : hasActiveFilters ? "Filters (Active) ▾" : "Filters ▾"}
                                </button>
                                {hasActiveFilters && (
                                    <button
                                        type="button"
                                        onClick={resetAllAdminFilters}
                                        className="h-9 shrink-0 rounded-xl border border-rose-200 bg-rose-50 px-2.5 text-xs font-bold text-rose-800 hover:bg-rose-100"
                                    >
                                        Reset ✕
                                    </button>
                                )}
                            </div>

                            {filtersExpanded && (
                                <div className="pt-1 border-t border-slate-100 space-y-2.5">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        {(
                                            [
                                                ["all", "All Dates"],
                                                ["today", "Today"],
                                                ["month", "This Month"],
                                                ["year", "This Year"],
                                            ] as const
                                        ).map(([k, lbl]) => (
                                            <button
                                                key={k}
                                                type="button"
                                                onClick={() => {
                                                    setQuickDate(k)
                                                    setExactDate("")
                                                }}
                                                className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                                                    quickDate === k && !exactDate
                                                        ? "bg-brand-700 text-white"
                                                        : "bg-surface-subtle text-on-surface-muted hover:text-on-surface"
                                                }`}
                                            >
                                                {lbl}
                                            </button>
                                        ))}
                                        <button
                                            type="button"
                                            onClick={() => setUnpaidOnly((v) => !v)}
                                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                                                unpaidOnly
                                                    ? "bg-amber-600 text-white"
                                                    : "bg-amber-50 text-amber-800 border border-amber-200 hover:bg-amber-100"
                                            }`}
                                        >
                                            {unpaidOnly ? "Showing Unpaid / Pending" : "Unpaid / Pending Only"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setTab("users")
                                                setQuickDate((prev) => (prev === "today" ? "all" : "today"))
                                            }}
                                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                                                tab === "users" && quickDate === "today"
                                                    ? "bg-brand-700 text-white"
                                                    : "bg-brand-50 text-brand-900 border border-brand-200 hover:bg-brand-100"
                                            }`}
                                        >
                                            Signed Up Today ({todayJoinCount})
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const goingPending = !(tab === "payments" && unpaidOnly)
                                                setTab("payments")
                                                setUnpaidOnly(goingPending)
                                            }}
                                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                                                tab === "payments" && unpaidOnly
                                                    ? "bg-indigo-700 text-white"
                                                    : "bg-indigo-50 text-indigo-900 border border-indigo-200 hover:bg-indigo-100"
                                            }`}
                                        >
                                            Pending Payments ({pendingPaymentCount})
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setTab("ambassadors")
                                                setMomoReadiness((prev) => (prev === "ready_to_pay" ? "all" : "ready_to_pay"))
                                            }}
                                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                                                momoReadiness === "ready_to_pay"
                                                    ? "bg-emerald-700 text-white"
                                                    : "bg-emerald-50 text-emerald-900 border border-emerald-200 hover:bg-emerald-100"
                                            }`}
                                        >
                                            {momoReadiness === "ready_to_pay" ? "Showing Ready to Pay" : "Ready to Pay (MoMo)"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setTab("ambassadors")
                                                setMomoReadiness((prev) => (prev === "missing_momo" ? "all" : "missing_momo"))
                                            }}
                                            className={`rounded-lg px-2.5 py-1 text-xs font-bold transition-colors ${
                                                momoReadiness === "missing_momo"
                                                    ? "bg-rose-700 text-white"
                                                    : "bg-rose-50 text-rose-900 border border-rose-200 hover:bg-rose-100"
                                            }`}
                                        >
                                            {momoReadiness === "missing_momo" ? "Showing Missing MoMo" : "Missing MoMo"}
                                        </button>
                                    </div>

                                    <div className="grid grid-cols-3 gap-2">
                                        <select
                                            value={filterYear}
                                            onChange={(e) => setFilterYear(e.target.value)}
                                            className="h-9 rounded-lg border border-border bg-white px-2 text-xs"
                                        >
                                            <option value="">All Years</option>
                                            <option value="2026">2026</option>
                                            <option value="2025">2025</option>
                                            <option value="2024">2024</option>
                                        </select>
                                        <select
                                            value={filterMonth}
                                            onChange={(e) => setFilterMonth(e.target.value)}
                                            className="h-9 rounded-lg border border-border bg-white px-2 text-xs"
                                        >
                                            <option value="">All Months</option>
                                            <option value="01">January</option>
                                            <option value="02">February</option>
                                            <option value="03">March</option>
                                            <option value="04">April</option>
                                            <option value="05">May</option>
                                            <option value="06">June</option>
                                            <option value="07">July</option>
                                            <option value="08">August</option>
                                            <option value="09">September</option>
                                            <option value="10">October</option>
                                            <option value="11">November</option>
                                            <option value="12">December</option>
                                        </select>
                                        <input
                                            type="date"
                                            value={exactDate}
                                            onChange={(e) => setExactDate(e.target.value)}
                                            className="h-9 rounded-lg border border-border bg-white px-2 text-xs"
                                        />
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* 1-Paste MoMo Payment Matcher */}
                        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-2.5 flex flex-col sm:flex-row sm:items-center gap-2">
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-950 shrink-0">
                                1-Paste MoMo Matcher:
                            </span>
                            <input
                                type="text"
                                value={search}
                                onChange={(e) => {
                                    const val = e.target.value
                                    setSearch(val)
                                    if (val.trim()) {
                                        setTab("payments")
                                    }
                                }}
                                placeholder="Paste student MoMo phone, name, email, or transaction ref to approve fast..."
                                className="flex-1 rounded-lg border border-indigo-300 bg-white px-3 py-1.5 text-xs text-slate-900 focus:border-indigo-600 focus:outline-none"
                            />
                            {search && (
                                <button
                                    type="button"
                                    onClick={() => setSearch("")}
                                    className="rounded-lg border border-indigo-300 bg-white px-2.5 py-1.5 text-[11px] font-bold text-indigo-900 hover:bg-indigo-100 shrink-0"
                                >
                                    Clear
                                </button>
                            )}
                        </div>

                        <div className="flex flex-wrap gap-2 border-b border-border pb-3">
                            {(
                                [
                                    ["users", `All Users (${filteredUsers.length})`],
                                    ["ambassadors", `Ambassadors & Payouts (${filteredAmbassadors.length})`],
                                    ["referrals", `Referral Ledger (${filteredReferrals.length})`],
                                    ["squad", `Squad & Gift Passes (${(data.squad_inviters || []).length + (data.gift_passes || []).length})`],
                                    ["payments", `Payments (${filteredPayments.length})`],
                                    ["trash", `Trash (${(data.trashed_users || []).length})`],
                                ] as const
                            ).map(([key, label]) => (
                                <button
                                    key={key}
                                    onClick={() => setTab(key)}
                                    className={`shrink-0 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition-colors ${
                                        tab === key ? "bg-brand-700 text-white" : "bg-surface-subtle text-on-surface-muted hover:text-on-surface"
                                    }`}
                                >
                                    {label}
                                </button>
                            ))}
                        </div>

                        {tab === "users" && (
                            <div className="rounded-2xl border border-border bg-white shadow-sm overflow-hidden">
                                <div className="px-4 py-2.5 bg-slate-50 border-b border-border flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <div className="flex flex-wrap items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const visIds = filteredUsers.map((u) => u.id)
                                                const allTicked = visIds.length > 0 && visIds.every((id) => selectedUserIds.includes(id))
                                                if (allTicked) {
                                                    setSelectedUserIds([])
                                                    setSelectedUsersOnly(false)
                                                    setUserSelectionNotice("Cleared user selection.")
                                                } else {
                                                    setSelectedUserIds(visIds)
                                                    setUserSelectionNotice(
                                                        visIds.length
                                                            ? `Selected all ${visIds.length} visible user${visIds.length === 1 ? "" : "s"}.`
                                                            : "No users in this view to select."
                                                    )
                                                }
                                            }}
                                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-bold text-slate-800 hover:bg-slate-100"
                                        >
                                            {filteredUsers.length > 0 && filteredUsers.every((u) => selectedUserIds.includes(u.id))
                                                ? "Deselect All"
                                                : `Select All (${filteredUsers.length})`}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const ids = filteredUsers.filter((u) => !u.is_staff && !u.app_installed).map((u) => u.id)
                                                setSelectedUserIds(ids)
                                                setUserSelectionNotice(
                                                    ids.length
                                                        ? `Selected ${ids.length} student${ids.length === 1 ? "" : "s"} without the app installed.`
                                                        : "All visible students already have the app installed."
                                                )
                                            }}
                                            className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 font-bold text-amber-950 hover:bg-amber-100"
                                        >
                                            Select Not Installed ({filteredUsers.filter((u) => !u.is_staff && !u.app_installed).length})
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                const ids = filteredUsers.filter((u) => !u.is_staff && !u.has_paid).map((u) => u.id)
                                                setSelectedUserIds(ids)
                                                setUserSelectionNotice(
                                                    ids.length
                                                        ? `Selected ${ids.length} unpaid student${ids.length === 1 ? "" : "s"}.`
                                                        : "No unpaid students in this view."
                                                )
                                            }}
                                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 font-semibold text-slate-700 hover:bg-slate-100"
                                        >
                                            Select Unpaid ({filteredUsers.filter((u) => !u.is_staff && !u.has_paid).length})
                                        </button>
                                        {selectedUserIds.length > 0 && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => setSelectedUsersOnly((prev) => !prev)}
                                                    className={`rounded-lg border px-2.5 py-1 font-bold ${
                                                        effectiveSelectedUsersOnly
                                                            ? "border-brand-700 bg-brand-700 text-white"
                                                            : "border-brand-300 bg-brand-50 text-brand-900 hover:bg-brand-100"
                                                    }`}
                                                >
                                                    {effectiveSelectedUsersOnly
                                                        ? `Showing Selected (${selectedUserIds.length})`
                                                        : `Selected Only (${selectedUserIds.length})`}
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        setSelectedUserIds([])
                                                        setSelectedUsersOnly(false)
                                                    }}
                                                    className="rounded-lg px-2 py-1 font-semibold text-slate-500 hover:text-slate-900"
                                                >
                                                    Clear ({selectedUserIds.length})
                                                </button>
                                            </>
                                        )}
                                    </div>

                                    {selectedUserIds.length > 0 && (
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <span className="font-extrabold text-brand-800 mr-1">
                                                {selectedUserIds.length} selected:
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => openBulkUsersComposer("email")}
                                                className="rounded-lg bg-brand-700 hover:bg-brand-800 px-3 py-1.5 font-extrabold text-white shadow-2xs"
                                            >
                                                Email Selected ({selectedUserIds.length})
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => openBulkUsersComposer("in_app")}
                                                className="rounded-lg border border-brand-300 bg-brand-50 hover:bg-brand-100 px-2.5 py-1.5 font-bold text-brand-900"
                                            >
                                                In-App Alert
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => copySelectedUserContacts("phones")}
                                                className="rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-1 font-bold text-emerald-900"
                                            >
                                                Copy Phones
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => copySelectedUserContacts("emails")}
                                                className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-2.5 py-1 font-bold text-slate-800"
                                            >
                                                Copy Emails
                                            </button>
                                        </div>
                                    )}
                                </div>
                                {userSelectionNotice && (
                                    <div className="px-4 py-2 border-b border-border bg-slate-50 flex items-center justify-between gap-2 text-xs font-medium text-slate-700">
                                        <span>{userSelectionNotice}</span>
                                        <button
                                            type="button"
                                            onClick={() => setUserSelectionNotice("")}
                                            className="text-slate-400 hover:text-slate-700 font-bold"
                                            aria-label="Dismiss selection notice"
                                        >
                                            ✕
                                        </button>
                                    </div>
                                )}
                                <div className="overflow-x-auto">
                                <table className="w-full text-left text-xs sm:text-sm">
                                    <thead className="bg-surface-subtle text-on-surface-muted uppercase text-[11px]">
                                        <tr>
                                            <th className="py-3 pl-4 pr-2 w-9">
                                                <input
                                                    type="checkbox"
                                                    aria-label="Select all visible users"
                                                    checked={
                                                        filteredUsers.length > 0 &&
                                                        filteredUsers.every((u) => selectedUserIds.includes(u.id))
                                                    }
                                                    onChange={(e) => {
                                                        if (e.target.checked) {
                                                            setSelectedUserIds(filteredUsers.map((u) => u.id))
                                                        } else {
                                                            setSelectedUserIds([])
                                                        }
                                                    }}
                                                    className="h-4 w-4 rounded border-slate-300 text-brand-700"
                                                />
                                            </th>
                                            <th className="px-4 py-3">User</th>
                                            <th className="px-4 py-3">Joined (Date &amp; Time)</th>
                                            <th className="px-4 py-3">Program / Ref</th>
                                            <th className="px-4 py-3">Pass Status</th>
                                            <th className="px-4 py-3">Role</th>
                                            <th className="px-4 py-3">Controls</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {filteredUsers.map((u) => {
                                            const isSelf = authUser?.id === u.id
                                            return (
                                                <tr key={u.id} className="hover:bg-surface-subtle/40">
                                                    <td className="py-3 pl-4 pr-2 align-top">
                                                        <input
                                                            type="checkbox"
                                                            aria-label={`Select ${u.full_name || u.email}`}
                                                            checked={selectedUserIds.includes(u.id)}
                                                            onChange={() => toggleSelectUser(u.id)}
                                                            className="h-4 w-4 rounded border-slate-300 text-brand-700"
                                                        />
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="font-bold text-on-surface">{u.full_name || "-"}</div>
                                                        <div className="text-xs text-on-surface-muted">
                                                            {u.email} {u.phone_number ? `· ${u.phone_number}` : ""}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-xs whitespace-nowrap">{formatDateTime(u.date_joined)}</td>
                                                    <td className="px-4 py-3 text-xs">
                                                        <div>{u.program || "-"} {u.level ? `· L${u.level}` : ""}</div>
                                                        <div className="text-on-surface-muted">{u.institution || "School not set"}</div>
                                                        <div className="font-mono text-on-surface-muted">
                                                            {u.referral_code ? `Code: ${u.referral_code}` : ""}{" "}
                                                            {u.referred_by ? `· Ref by: ${u.referred_by}` : ""}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${u.has_paid || u.is_subscribed ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                                                            {u.has_paid ? "PAID PASS" : u.is_subscribed ? "TRIAL/ACTIVE" : "FREE"}
                                                        </span>
                                                        {!u.is_staff && (
                                                            <div className="mt-1">
                                                                <span className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${u.app_installed ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-slate-100 text-slate-600"}`}>
                                                                    {u.app_installed ? `App Installed${u.app_install_platform ? ` · ${u.app_install_platform}` : ""}` : "Browser Only"}
                                                                </span>
                                                            </div>
                                                        )}
                                                    </td>
                                                    <td className="px-4 py-3 text-xs font-semibold">
                                                        {u.is_staff ? "ADMIN" : u.is_ambassador ? "AMBASSADOR" : "STUDENT"}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex flex-wrap gap-1.5 min-w-[140px]">
                                                            <button
                                                                disabled={actionMutation.isPending}
                                                                onClick={() => actionMutation.mutate({ action: "grant_pass", user_id: u.id })}
                                                                className="rounded-lg bg-brand-700 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-brand-800 disabled:opacity-50"
                                                            >
                                                                +120d Pass
                                                            </button>
                                                            {(u.has_paid || u.is_subscribed) && (
                                                                <button
                                                                    disabled={actionMutation.isPending}
                                                                    onClick={() => actionMutation.mutate({ action: "revoke_pass", user_id: u.id })}
                                                                    className="rounded-lg border border-border bg-white px-2.5 py-1 text-[11px] font-semibold text-on-surface-muted hover:text-on-surface disabled:opacity-50"
                                                                >
                                                                    Revoke
                                                                </button>
                                                            )}
                                                            <button
                                                                disabled={actionMutation.isPending}
                                                                onClick={() => actionMutation.mutate({ action: "toggle_ambassador", user_id: u.id })}
                                                                className="rounded-lg border border-border bg-white px-2.5 py-1 text-[11px] font-semibold text-on-surface hover:bg-surface-subtle disabled:opacity-50"
                                                            >
                                                                {u.is_ambassador ? "Unset Amb" : "Make Amb"}
                                                            </button>
                                                            <button
                                                                type="button"
                                                                onClick={() =>
                                                                    openInlineResetModal({
                                                                        id: u.id,
                                                                        name: u.full_name || u.email,
                                                                        email: u.email,
                                                                        phone: u.phone_number || "",
                                                                    })
                                                                }
                                                                className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-[11px] font-bold text-amber-950 hover:bg-amber-100"
                                                            >
                                                                Reset Password
                                                            </button>
                                                            <Link
                                                                to={`/admin-activity?student_id=${u.id}`}
                                                                className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-[11px] font-bold text-brand-900 hover:bg-brand-100"
                                                            >
                                                                Activity →
                                                            </Link>
                                                            <a
                                                                href={buildStudentPassWaUrl(u.full_name, u.phone_number, Boolean(u.has_paid || u.is_subscribed))}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-900 hover:bg-emerald-100"
                                                            >
                                                                WhatsApp
                                                            </a>
                                                            {!isSelf && (
                                                                <button
                                                                    disabled={actionMutation.isPending}
                                                                    onClick={() => {
                                                                        if (window.confirm(`Move ${u.email} to Trash? You can restore them or delete permanently from the Trash tab.`)) {
                                                                            actionMutation.mutate({ action: "delete_user", user_id: u.id })
                                                                        }
                                                                    }}
                                                                    className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-[11px] font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                                                                >
                                                                    Delete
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
                            </div>
                        )}

                        {tab === "ambassadors" && (
                            <div className="space-y-4">
                                <form
                                    onSubmit={handlePromoteSubmit}
                                    className="rounded-2xl border border-border bg-white p-4 shadow-sm flex flex-col sm:flex-row items-stretch sm:items-end gap-3"
                                >
                                    <div className="flex-1">
                                        <label className="block text-[11px] font-bold uppercase text-on-surface-muted mb-1">
                                            Add / Activate Ambassador by Email
                                        </label>
                                        <input
                                            type="email"
                                            required
                                            value={promoteEmail}
                                            onChange={(e) => setPromoteEmail(e.target.value)}
                                            placeholder="student@example.com"
                                            className="w-full h-10 rounded-lg border border-border px-3 text-xs sm:text-sm"
                                        />
                                    </div>
                                    <div className="sm:w-44">
                                        <label className="block text-[11px] font-bold uppercase text-on-surface-muted mb-1">
                                            Custom Code (Optional)
                                        </label>
                                        <input
                                            type="text"
                                            value={promoteCode}
                                            onChange={(e) => setPromoteCode(e.target.value.toUpperCase())}
                                            placeholder="e.g. AMA-10"
                                            className="w-full h-10 rounded-lg border border-border px-3 text-xs sm:text-sm uppercase font-mono"
                                        />
                                    </div>
                                    <button
                                        type="submit"
                                        disabled={actionMutation.isPending}
                                        className="h-10 rounded-lg bg-brand-700 px-4 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50 shrink-0"
                                    >
                                        Activate Ambassador
                                    </button>
                                </form>

                                {(() => {
                                    const payableAmbs = filteredAmbassadors.filter((a) => parseFloat(a.unpaid_ghs || "0") >= 10)
                                    const totalPayableGhs = payableAmbs.reduce((sum, a) => sum + parseFloat(a.unpaid_ghs || "0"), 0)
                                    if (payableAmbs.length === 0) return null
                                    return (
                                        <div className="rounded-xl border border-emerald-300 bg-emerald-50/80 p-3 flex flex-wrap items-center justify-between gap-3">
                                            <div>
                                                <div className="text-xs font-extrabold text-emerald-950">
                                                    1-Click Ambassador MoMo Payout Sheet: {payableAmbs.length} Ambassador{payableAmbs.length === 1 ? "" : "s"} Ready (Total: GHS {totalPayableGhs.toFixed(2)})
                                                </div>
                                                <div className="text-[11px] text-emerald-800">
                                                    Includes all filtered ambassadors who reached the GHS 10.00 minimum payout threshold.
                                                </div>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const lines = payableAmbs.map((a, idx) => {
                                                        const net = a.momo_network ? `${a.momo_network} ` : ""
                                                        const num = a.momo_number || "NO MOMO SAVED"
                                                        const acc = a.momo_name ? ` (${a.momo_name})` : ""
                                                        return `${idx + 1}. ${a.full_name || a.email} — ${net}${num}${acc} — GHS ${parseFloat(a.unpaid_ghs || "0").toFixed(2)}`
                                                    })
                                                    const sheet = `NURSIFYGH AMBASSADOR PAYOUT SHEET (Total: GHS ${totalPayableGhs.toFixed(2)})\n\n` + lines.join("\n")
                                                    copyTextToClipboard(sheet, `${payableAmbs.length}-ambassador MoMo payout sheet`)
                                                }}
                                                className="rounded-lg bg-emerald-700 hover:bg-emerald-800 px-3 py-1.5 text-xs font-extrabold text-white"
                                            >
                                                Copy MoMo Payout Sheet
                                            </button>
                                        </div>
                                    )
                                })()}

                                <div className="rounded-2xl border border-border bg-white shadow-sm overflow-x-auto">
                                    <table className="w-full text-left text-xs sm:text-sm">
                                        <thead className="bg-surface-subtle text-on-surface-muted uppercase text-[11px]">
                                            <tr>
                                                <th className="px-4 py-3">Ambassador</th>
                                                <th className="px-4 py-3">MoMo Payout Details</th>
                                                <th className="px-4 py-3">Code</th>
                                                <th className="px-4 py-3">Referrals (Paid)</th>
                                                <th className="px-4 py-3">Unpaid GHS</th>
                                                <th className="px-4 py-3">Paid Out GHS</th>
                                                <th className="px-4 py-3">Payout Controls</th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-border">
                                            {filteredAmbassadors.map((a) => {
                                                const unpaidVal = parseFloat(a.unpaid_ghs)
                                                const paidOutVal = parseFloat(a.paid_out_ghs)
                                                return (
                                                    <tr key={a.id} className="hover:bg-surface-subtle/40">
                                                        <td className="px-4 py-3">
                                                            <div className="font-bold text-on-surface">{a.full_name || "-"}</div>
                                                            <div className="text-xs text-on-surface-muted">{a.email}</div>
                                                        </td>
                                                        <td className="px-4 py-3">
                                                                {a.momo_number || a.momo_name ? (
                                                                    <div className="space-y-0.5">
                                                                        <div className="flex flex-wrap items-center gap-1.5">
                                                                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] font-extrabold text-emerald-900">
                                                                                {a.momo_network || "MoMo"}
                                                                            </span>
                                                                            <span className="font-mono font-bold text-on-surface">
                                                                                {a.momo_number || "No number"}
                                                                            </span>
                                                                            {a.momo_number && (
                                                                                <button
                                                                                    type="button"
                                                                                    onClick={() => copyTextToClipboard(a.momo_number || "", `${a.full_name || "Ambassador"} MoMo number`)}
                                                                                    className="rounded border border-emerald-300 bg-emerald-50 px-1.5 py-0.5 text-[10px] font-bold text-emerald-900 hover:bg-emerald-100"
                                                                                >
                                                                                    Copy
                                                                                </button>
                                                                            )}
                                                                        </div>
                                                                        <div className="text-xs font-bold text-emerald-800">
                                                                            {a.momo_name || "Name not entered"}
                                                                        </div>
                                                                        {a.phone_number && a.phone_number !== a.momo_number && (
                                                                            <div className="text-[11px] text-on-surface-muted font-mono">
                                                                                Signup phone: {a.phone_number}
                                                                            </div>
                                                                        )}
                                                                    </div>
                                                                ) : (
                                                                    <div>
                                                                        <div className="font-mono text-on-surface">{a.phone_number || "-"}</div>
                                                                        <div className="text-[11px] font-semibold text-amber-700">
                                                                            MoMo details not set yet
                                                                        </div>
                                                                    </div>
                                                                )}
                                                            </td>
                                                        <td className="px-4 py-3">
                                                            <code className="rounded bg-brand-50 px-2 py-0.5 font-bold text-brand-800">{a.referral_code}</code>
                                                        </td>
                                                        <td className="px-4 py-3 font-semibold">
                                                            {a.total_referrals} ({a.paid_referrals} paid)
                                                        </td>
                                                        <td className="px-4 py-3 font-bold text-amber-700">
                                                            GHS {unpaidVal.toFixed(2)}
                                                        </td>
                                                        <td className="px-4 py-3 font-bold text-green-700">
                                                            GHS {paidOutVal.toFixed(2)}
                                                        </td>
                                                        <td className="px-4 py-3">
                                                            <div className="flex flex-wrap items-center gap-2">
                                                                {unpaidVal > 0 && (
                                                                    <button
                                                                        disabled={actionMutation.isPending}
                                                                        onClick={() =>
                                                                            actionMutation.mutate({
                                                                                action: "mark_commission_paid",
                                                                                ambassador_id: a.id,
                                                                            })
                                                                        }
                                                                        className="rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50"
                                                                    >
                                                                        Mark Paid
                                                                    </button>
                                                                )}
                                                                {paidOutVal > 0 && (
                                                                    <button
                                                                        disabled={actionMutation.isPending}
                                                                        onClick={() =>
                                                                            actionMutation.mutate({
                                                                                action: "revert_commission_paid",
                                                                                ambassador_id: a.id,
                                                                            })
                                                                        }
                                                                        className="rounded-lg border border-border bg-white px-2.5 py-1.5 text-xs font-semibold text-on-surface-muted hover:text-on-surface disabled:opacity-50"
                                                                    >
                                                                        Mark Unpaid
                                                                    </button>
                                                                )}
                                                                {(paidOutVal > 0 || unpaidVal > 0) && (
                                                                    <a
                                                                        href={(() => {
                                                                            const firstName = (a.full_name || "Ambassador").trim().split(/\s+/)[0] || "Ambassador"
                                                                            const targetPhone = formatGhWaPhone(a.momo_number || a.phone_number)
                                                                            const momoInfo = a.momo_number
                                                                                ? `${a.momo_network || "MoMo"} (${a.momo_number}${a.momo_name ? ` - ${a.momo_name}` : ""})`
                                                                                : "your registered MoMo account"
                                                                            const msg = unpaidVal > 0
                                                                                ? `Hello ${firstName}! Your NursifyGH Ambassador payout of GHS ${unpaidVal.toFixed(2)} (Code: ${a.referral_code}) is being processed to ${momoInfo}. Thank you for sharing NursifyGH!`
                                                                                : `Hello ${firstName}! Your NursifyGH Ambassador commission payout of GHS ${paidOutVal.toFixed(2)} (Code: ${a.referral_code}) has been sent to ${momoInfo}. Thank you for representing NursifyGH!`
                                                                            return targetPhone
                                                                                ? `https://wa.me/${targetPhone}?text=${encodeURIComponent(msg)}`
                                                                                : `https://wa.me/?text=${encodeURIComponent(msg)}`
                                                                        })()}
                                                                        target="_blank"
                                                                        rel="noopener noreferrer"
                                                                        className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                                                                    >
                                                                        WhatsApp Receipt
                                                                    </a>
                                                                )}
                                                                <button
                                                                    disabled={actionMutation.isPending}
                                                                    onClick={() =>
                                                                        actionMutation.mutate({
                                                                            action: "toggle_ambassador",
                                                                            user_id: a.id,
                                                                        })
                                                                    }
                                                                    className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-100 disabled:opacity-50"
                                                                >
                                                                    Remove Amb
                                                                </button>
                                                            </div>
                                                        </td>
                                                    </tr>
                                                )
                                            })}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {tab === "referrals" && (
                            <div className="rounded-2xl border border-border bg-white shadow-sm overflow-x-auto">
                                <table className="w-full text-left text-xs sm:text-sm">
                                    <thead className="bg-surface-subtle text-on-surface-muted uppercase text-[11px]">
                                        <tr>
                                            <th className="px-4 py-3">Referred Student</th>
                                            <th className="px-4 py-3">Ambassador</th>
                                            <th className="px-4 py-3">Date &amp; Time</th>
                                            <th className="px-4 py-3">Commission / Due</th>
                                            <th className="px-4 py-3">Payout</th>
                                            <th className="px-4 py-3">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {filteredReferrals.map((r) => (
                                            <tr key={r.student_id} className="hover:bg-surface-subtle/40">
                                                <td className="px-4 py-3">
                                                    <div className="font-bold text-on-surface">{r.student_name || "-"}</div>
                                                    <div className="text-xs text-on-surface-muted">
                                                        {r.student_email} {r.student_phone ? `· ${r.student_phone}` : ""}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="font-semibold text-on-surface">{r.ambassador_name}</div>
                                                    <div className="text-xs font-mono text-on-surface-muted">{r.referral_code}</div>
                                                    {(r.ambassador_momo_number || r.ambassador_momo_name) ? (
                                                        <div className="mt-0.5 text-[11px] font-semibold text-emerald-800">
                                                            {r.ambassador_momo_network ? `${r.ambassador_momo_network} · ` : ""}
                                                            <span className="font-mono">{r.ambassador_momo_number}</span>
                                                            {r.ambassador_momo_name ? ` (${r.ambassador_momo_name})` : ""}
                                                        </div>
                                                    ) : r.ambassador_phone ? (
                                                        <div className="mt-0.5 text-[11px] font-mono text-on-surface-muted">
                                                            Phone: {r.ambassador_phone}
                                                        </div>
                                                    ) : null}
                                                </td>
                                                <td className="px-4 py-3 text-xs whitespace-nowrap">
                                                    <div>{formatDateTime(r.created_at || r.joined_at)}</div>
                                                    {r.paid_out_at && (
                                                        <div className="text-green-700">Paid: {formatDateTime(r.paid_out_at)}</div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3 text-xs">
                                                    <div className="font-bold text-brand-700">
                                                        GHS {parseFloat(r.commission_amount).toFixed(2)}
                                                    </div>
                                                    {r.payout_due_date && !r.is_paid_out && (
                                                        <div className="text-on-surface-muted">Due: {formatDateOnly(r.payout_due_date)}</div>
                                                    )}
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${r.is_paid_out ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                                                        {r.is_paid_out ? "PAID OUT" : "UNPAID"}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex flex-wrap gap-1.5 min-w-[140px]">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                openInlineResetModal({
                                                                    id: r.student_id,
                                                                    name: r.student_name || r.student_email,
                                                                    email: r.student_email,
                                                                    phone: r.student_phone || "",
                                                                })
                                                            }
                                                            className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-950 hover:bg-amber-100"
                                                        >
                                                            Reset Password
                                                        </button>
                                                        <Link
                                                            to={`/admin-activity?student_id=${r.student_id}`}
                                                            className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1 text-xs font-bold text-brand-900 hover:bg-brand-100"
                                                        >
                                                            Activity →
                                                        </Link>
                                                        {r.student_phone && (
                                                            <a
                                                                href={buildStudentPassWaUrl(r.student_name, r.student_phone, Boolean(r.student_has_paid))}
                                                                target="_blank"
                                                                rel="noopener noreferrer"
                                                                className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                                                            >
                                                                WhatsApp
                                                            </a>
                                                        )}
                                                        <button
                                                            disabled={actionMutation.isPending}
                                                            onClick={() => actionMutation.mutate({ action: "clear_referral", student_id: r.student_id })}
                                                            className="rounded-lg border border-border bg-white px-2.5 py-1 text-xs font-semibold text-on-surface-muted hover:text-on-surface disabled:opacity-50"
                                                        >
                                                            Clear Ref
                                                        </button>
                                                        {parseFloat(r.commission_amount) > 0 && (
                                                            <button
                                                                disabled={actionMutation.isPending}
                                                                onClick={() => {
                                                                    if (window.confirm("Delete this commission record?")) {
                                                                        actionMutation.mutate({ action: "delete_commission", student_id: r.student_id })
                                                                    }
                                                                }}
                                                                className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                                                            >
                                                                Delete Comm
                                                            </button>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {tab === "trash" && (
                            <div className="rounded-2xl border border-border bg-white shadow-sm overflow-x-auto">
                                <table className="w-full text-left text-xs sm:text-sm">
                                    <thead className="bg-surface-subtle text-on-surface-muted uppercase text-[11px]">
                                        <tr>
                                            <th className="px-4 py-3">Trashed User</th>
                                            <th className="px-4 py-3">Program / School</th>
                                            <th className="px-4 py-3">Actions</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {(data.trashed_users || []).length === 0 ? (
                                            <tr>
                                                <td colSpan={3} className="px-4 py-6 text-center text-on-surface-muted">
                                                    Trash is empty. Deleted users appear here so you can restore or delete permanently.
                                                </td>
                                            </tr>
                                        ) : (
                                            (data.trashed_users || []).map((tu) => (
                                                <tr key={tu.id} className="hover:bg-surface-subtle/40">
                                                    <td className="px-4 py-3">
                                                        <div className="font-bold text-on-surface">{tu.full_name || "-"}</div>
                                                        <div className="text-xs text-on-surface-muted">
                                                            {tu.email} {tu.phone_number ? `· ${tu.phone_number}` : ""}
                                                        </div>
                                                    </td>
                                                    <td className="px-4 py-3 text-xs">
                                                        <div>{tu.program || "-"} {tu.level ? `· L${tu.level}` : ""}</div>
                                                        <div className="text-on-surface-muted">{tu.institution || "School not set"}</div>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1">
                                                            <button
                                                                disabled={actionMutation.isPending}
                                                                onClick={() => actionMutation.mutate({ action: "restore_user", user_id: tu.id })}
                                                                className="rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50"
                                                            >
                                                                Restore
                                                            </button>
                                                            <button
                                                                disabled={actionMutation.isPending}
                                                                onClick={() => {
                                                                    if (window.confirm(`Permanently delete ${tu.email}? This cannot be undone.`)) {
                                                                        actionMutation.mutate({ action: "permanent_delete_user", user_id: tu.id })
                                                                    }
                                                                }}
                                                                className="rounded-lg border border-red-200 bg-red-50 px-3 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                                                            >
                                                                Delete Forever
                                                            </button>
                                                        </div>
                                                    </td>
                                                </tr>
                                            ))
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        )}

                        {tab === "squad" && (
                            <div className="space-y-6">
                                <div className="rounded-2xl border border-border bg-white shadow-sm overflow-x-auto">
                                    <div className="px-4 py-3 bg-emerald-50/70 border-b border-border flex items-center justify-between">
                                        <h3 className="text-sm font-extrabold text-emerald-950">Student Squad Inviters ({(data.squad_inviters || []).length})</h3>
                                        <span className="text-xs font-bold text-emerald-800">{data.summary.squad_qualified ?? 0} Qualified · {data.summary.squad_pending ?? 0} Pending 1st Quiz</span>
                                    </div>
                                    <table className="w-full text-left text-xs sm:text-sm">
                                        <thead className="bg-surface-subtle text-on-surface-muted uppercase text-[11px]"><tr><th className="px-4 py-3">Student</th><th className="px-4 py-3">Squad Code</th><th className="px-4 py-3">Qualified / Invited</th><th className="px-4 py-3">Unlocks</th></tr></thead>
                                        <tbody className="divide-y divide-border">
                                            {(data.squad_inviters || []).length === 0 ? <tr><td colSpan={4} className="px-4 py-6 text-center text-xs text-on-surface-muted">No Squad referrals yet.</td></tr> : (data.squad_inviters || []).map((inv: any) => (
                                                <tr key={inv.id}><td className="px-4 py-3"><div className="font-bold">{inv.full_name || inv.email}</div><div className="text-xs text-on-surface-muted">{inv.institution || "NMTC"} · {inv.program} L{inv.level ?? "-"}</div></td><td className="px-4 py-3 font-mono font-bold text-brand-700">{inv.squad_code}</td><td className="px-4 py-3 font-bold text-emerald-800">{inv.qualified_count} / {inv.total_invited}</td><td className="px-4 py-3 font-bold">{inv.unlocks_earned} ({inv.slots_filled}/3) {inv.is_campus_leader ? "👑" : ""}</td></tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                                <div className="rounded-2xl border border-border bg-white shadow-sm overflow-x-auto">
                                    <div className="px-4 py-3 bg-indigo-50/70 border-b border-border flex items-center justify-between">
                                        <h3 className="text-sm font-extrabold text-indigo-950">Bless-a-Friend Gift Passes ({(data.gift_passes || []).length})</h3>
                                        <span className="text-xs font-bold text-indigo-800">{data.summary.gift_passes_redeemed ?? 0} Redeemed / {data.summary.gift_passes_total ?? 0} Total</span>
                                    </div>
                                    <table className="w-full text-left text-xs sm:text-sm">
                                        <thead className="bg-surface-subtle text-on-surface-muted uppercase text-[11px]"><tr><th className="px-4 py-3">Gift Code</th><th className="px-4 py-3">Buyer</th><th className="px-4 py-3">Status</th><th className="px-4 py-3">Redeemed By</th></tr></thead>
                                        <tbody className="divide-y divide-border">
                                            {(data.gift_passes || []).length === 0 ? <tr><td colSpan={4} className="px-4 py-6 text-center text-xs text-on-surface-muted">No Gift Passes minted yet.</td></tr> : (data.gift_passes || []).map((gp: any) => (
                                                <tr key={gp.id}><td className="px-4 py-3 font-mono font-extrabold text-indigo-800">{gp.code}</td><td className="px-4 py-3"><div className="font-bold">{gp.created_by_name}</div><div className="text-xs text-on-surface-muted">{gp.created_by_email}</div></td><td className="px-4 py-3">{gp.is_redeemed ? <span className="rounded-full bg-emerald-100 text-emerald-900 px-2 py-0.5 text-[11px] font-bold">REDEEMED</span> : <span className="rounded-full bg-amber-100 text-amber-900 px-2 py-0.5 text-[11px] font-bold">UNREDEEMED</span>}</td><td className="px-4 py-3">{gp.is_redeemed ? `${gp.redeemed_by_name} (${gp.redeemed_by_email})` : "Awaiting classmate"}</td></tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}

                        {tab === "payments" && (
                            <div className="rounded-2xl border border-border bg-white shadow-sm overflow-x-auto">
                                <table className="w-full text-left text-xs sm:text-sm">
                                    <thead className="bg-surface-subtle text-on-surface-muted uppercase text-[11px]">
                                        <tr>
                                            <th className="px-4 py-3">Student</th>
                                            <th className="px-4 py-3">Date &amp; Time</th>
                                            <th className="px-4 py-3">Amount / Ref</th>
                                            <th className="px-4 py-3">Status</th>
                                            <th className="px-4 py-3">Action</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-border">
                                        {filteredPayments.map((p) => (
                                            <tr key={p.id} className="hover:bg-surface-subtle/40">
                                                <td className="px-4 py-3">
                                                    <div className="font-bold text-on-surface">{p.student_name || "-"}</div>
                                                    <div className="text-xs text-on-surface-muted">
                                                        {p.student_email} {p.student_phone ? `· ${p.student_phone}` : ""}
                                                    </div>
                                                </td>
                                                <td className="px-4 py-3 text-xs whitespace-nowrap">{formatDateTime(p.initiated_at)}</td>
                                                <td className="px-4 py-3 font-mono text-xs">
                                                    <div className="font-sans font-bold text-on-surface">
                                                        GHS {parseFloat(p.amount_ghs).toFixed(2)} · {p.provider}
                                                    </div>
                                                    <div className="text-on-surface-muted">{p.manual_reference || p.reference}</div>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <span className="rounded-full bg-surface-subtle px-2.5 py-0.5 text-[10px] font-bold">
                                                        {p.status}
                                                    </span>
                                                </td>
                                                <td className="px-4 py-3">
                                                    <div className="flex flex-wrap gap-1.5 min-w-[140px]">
                                                        {p.status !== "SUCCESS" && (
                                                            <button
                                                                disabled={actionMutation.isPending}
                                                                onClick={() =>
                                                                    actionMutation.mutate({
                                                                        action: "approve_payment",
                                                                        payment_id: p.id,
                                                                    })
                                                                }
                                                                className="rounded-lg bg-brand-700 px-3 py-1.5 text-xs font-bold text-white hover:bg-brand-800 disabled:opacity-50"
                                                            >
                                                                Approve
                                                            </button>
                                                        )}
                                                        {p.status !== "SUCCESS" && p.status !== "FAILED" && (
                                                            <button
                                                                disabled={actionMutation.isPending}
                                                                onClick={() =>
                                                                    actionMutation.mutate({
                                                                        action: "reject_payment",
                                                                        payment_id: p.id,
                                                                    })
                                                                }
                                                                className="rounded-lg border border-border bg-white px-2.5 py-1.5 text-xs font-semibold text-on-surface-muted hover:text-on-surface disabled:opacity-50"
                                                            >
                                                                Reject
                                                            </button>
                                                        )}
                                                        {(() => {
                                                            const matchedUser = (data?.users || []).find(
                                                                (u) => u.email.toLowerCase() === (p.student_email || "").toLowerCase()
                                                            )
                                                            return matchedUser ? (
                                                                <>
                                                                    <button
                                                                        type="button"
                                                                        onClick={() =>
                                                                            openInlineResetModal({
                                                                                id: matchedUser.id,
                                                                                name: matchedUser.full_name || matchedUser.email,
                                                                                email: matchedUser.email,
                                                                                phone: matchedUser.phone_number || "",
                                                                            })
                                                                        }
                                                                        className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-bold text-amber-950 hover:bg-amber-100"
                                                                    >
                                                                        Reset Password
                                                                    </button>
                                                                    <Link
                                                                        to={`/admin-activity?student_id=${matchedUser.id}`}
                                                                        className="rounded-lg border border-brand-200 bg-brand-50 px-2.5 py-1.5 text-xs font-bold text-brand-900 hover:bg-brand-100"
                                                                    >
                                                                        Activity →
                                                                    </Link>
                                                                </>
                                                            ) : null
                                                        })()}
                                                        <a
                                                            href={buildStudentPassWaUrl(p.student_name, p.student_phone, p.status === "SUCCESS")}
                                                            target="_blank"
                                                            rel="noopener noreferrer"
                                                            className="rounded-lg border border-emerald-300 bg-emerald-50 px-2.5 py-1.5 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                                                        >
                                                            WhatsApp
                                                        </a>
                                                        <button
                                                            disabled={actionMutation.isPending}
                                                            onClick={() => {
                                                                if (window.confirm("Delete this payment record?")) {
                                                                    actionMutation.mutate({ action: "delete_payment", payment_id: p.id })
                                                                }
                                                            }}
                                                            className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1.5 text-xs font-bold text-red-700 hover:bg-red-100 disabled:opacity-50"
                                                        >
                                                            Delete
                                                        </button>
                                                    </div>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        )}
                    </>
                )}
            </div>
        
            {/* Multi-User Bulk Message Modal */}
            {bulkUserModalOpen && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[1px] p-4"
                    onClick={() => setBulkUserModalOpen(false)}
                >
                    <div
                        className="w-full max-w-xl rounded-2xl bg-white border border-slate-200 shadow-2xl p-5 sm:p-6 space-y-4 max-h-[90vh] overflow-y-auto"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3 border-b border-slate-200 pb-3">
                            <div>
                                <h2 className="text-lg font-extrabold text-slate-900">
                                    {bulkDelivery === "email"
                                        ? `Email ${selectedUserIds.length} Selected User${selectedUserIds.length === 1 ? "" : "s"}`
                                        : bulkDelivery === "both"
                                          ? `Email & Alert ${selectedUserIds.length} Selected User${selectedUserIds.length === 1 ? "" : "s"}`
                                          : `Send In-App Alert to ${selectedUserIds.length} Selected User${selectedUserIds.length === 1 ? "" : "s"}`}
                                </h2>
                                <p className="text-xs text-slate-500 mt-0.5">
                                    Use <code className="bg-slate-100 px-1 rounded">{"{first_name}"}</code> to personalize each user&apos;s alert automatically.
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setBulkUserModalOpen(false)}
                                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
                            >
                                Close
                            </button>
                        </div>

                        <div className="flex flex-wrap gap-1.5 max-h-24 overflow-y-auto p-2 rounded-xl bg-slate-50 border border-slate-200">
                            {(data?.users || [])
                                .filter((u) => selectedUserIds.includes(u.id))
                                .map((u) => (
                                    <span
                                        key={u.id}
                                        className="inline-flex items-center gap-1 rounded-full bg-white border border-slate-300 px-2.5 py-0.5 text-[11px] font-semibold text-slate-800"
                                    >
                                        {u.full_name || u.email}
                                        <button
                                            type="button"
                                            onClick={() => toggleSelectUser(u.id)}
                                            className="text-slate-400 hover:text-rose-600 font-bold ml-0.5"
                                        >
                                            ×
                                        </button>
                                    </span>
                                ))}
                        </div>

                        <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100 p-1">
                            {(
                                [
                                    ["email", "Email Only"],
                                    ["both", "Email + Bell"],
                                    ["in_app", "In-App Bell"],
                                ] as const
                            ).map(([mKey, mLabel]) => (
                                <button
                                    key={mKey}
                                    type="button"
                                    onClick={() => setBulkDelivery(mKey)}
                                    className={`rounded-lg py-1.5 text-xs font-extrabold transition ${
                                        bulkDelivery === mKey
                                            ? "bg-brand-700 text-white shadow-2xs"
                                            : "text-slate-700 hover:bg-white/70"
                                    }`}
                                >
                                    {mLabel}
                                </button>
                            ))}
                        </div>

                        <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[11px] font-bold text-slate-500 mr-1">Presets:</span>
                            {(
                                [
                                    ["welcome_install", "Welcome + Install App"],
                                    ["install_app", "Install App Reminder"],
                                    ["check_in", "Study Check-In"],
                                    ["upgrade_pass", "Semester Pass"],
                                    ["ambassador", "Ambassador Invite"],
                                ] as const
                            ).map(([pKey, pLabel]) => (
                                <button
                                    key={pKey}
                                    type="button"
                                    onClick={() => applyBulkUserPreset(pKey)}
                                    className="rounded-lg border border-brand-200 bg-brand-50 hover:bg-brand-100 px-2.5 py-1 text-[11px] font-bold text-brand-900"
                                >
                                    {pLabel}
                                </button>
                            ))}
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                            <select
                                value={bulkType}
                                onChange={(e) => setBulkType(e.target.value)}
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
                                value={bulkTitle}
                                onChange={(e) => setBulkTitle(e.target.value)}
                                placeholder="Notification title..."
                                className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                            />
                        </div>

                        <textarea
                            rows={4}
                            value={bulkBody}
                            onChange={(e) => setBulkBody(e.target.value)}
                            placeholder="Write message for all selected users..."
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs"
                        />

                        <div className="grid grid-cols-2 gap-2">
                            <input
                                type="text"
                                value={bulkActionUrl}
                                onChange={(e) => setBulkActionUrl(e.target.value)}
                                placeholder="Button route (e.g. /dashboard)"
                                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                            <input
                                type="text"
                                value={bulkActionLabel}
                                onChange={(e) => setBulkActionLabel(e.target.value)}
                                placeholder="Button label (e.g. Open App)"
                                className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs"
                            />
                        </div>

                        {bulkUserFeedback && (
                            <div className="rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-900">
                                {bulkUserFeedback}
                            </div>
                        )}

                        <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                            <button
                                type="button"
                                disabled={sendingBulkUsers || selectedUserIds.length === 0}
                                onClick={sendBulkUsersNotification}
                                className="rounded-xl bg-brand-700 hover:bg-brand-800 px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-50"
                            >
                                {sendingBulkUsers
                                    ? "Sending..."
                                    : bulkDelivery === "email"
                                      ? `Send Email to ${selectedUserIds.length} Selected User${selectedUserIds.length === 1 ? "" : "s"}`
                                      : bulkDelivery === "both"
                                        ? `Send Email + Alert (${selectedUserIds.length})`
                                        : `Send In-App Alert to ${selectedUserIds.length} User${selectedUserIds.length === 1 ? "" : "s"}`}
                            </button>
                            <div className="flex flex-wrap gap-1.5">
                                <button
                                    type="button"
                                    onClick={() => copySelectedUserContacts("phones")}
                                    className="rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-3 py-2 text-xs font-bold text-emerald-900"
                                >
                                    Copy Phones
                                </button>
                                <a
                                    href={`mailto:?bcc=${encodeURIComponent(
                                        (data?.users || [])
                                            .filter((u) => selectedUserIds.includes(u.id))
                                            .map((u) => u.email)
                                            .filter(Boolean)
                                            .join(",")
                                    )}&subject=${encodeURIComponent(bulkTitle.replace(/\{first_name\}/g, "Student"))}&body=${encodeURIComponent(
                                        bulkBody.replace(/\{first_name\}/g, "Student")
                                    )}`}
                                    className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-3 py-2 text-xs font-bold text-slate-800"
                                >
                                    Open in Mail Client
                                </a>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Inline Reset Student Password Modal */}
            {resetPwdTarget && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-[1px] p-4"
                    onClick={() => setResetPwdTarget(null)}
                >
                    <div
                        className="w-full max-w-md rounded-2xl border border-amber-200 bg-white p-5 sm:p-6 shadow-2xl space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-start justify-between gap-3">
                            <div>
                                <span className="inline-block rounded-full bg-amber-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-950">
                                    Student Password Reset
                                </span>
                                <h3 className="mt-1 text-base sm:text-lg font-extrabold text-slate-900">
                                    {resetPwdTarget.name}
                                </h3>
                                <p className="text-xs text-slate-600">
                                    {resetPwdTarget.email}
                                    {resetPwdTarget.phone ? ` · ${resetPwdTarget.phone}` : ""}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setResetPwdTarget(null)}
                                className="rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-bold text-slate-600 hover:bg-slate-100"
                            >
                                ✕
                            </button>
                        </div>

                        <div className="space-y-2">
                            <div className="flex items-center justify-between gap-2">
                                <label className="text-xs font-bold text-slate-800">
                                    New Temporary Password (min 8 chars)
                                </label>
                                <button
                                    type="button"
                                    onClick={generateQuickTempPassword}
                                    className="rounded-md border border-amber-300 bg-amber-50 hover:bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-950"
                                >
                                    Generate Temp Password
                                </button>
                            </div>
                            <input
                                type="text"
                                autoFocus
                                value={resetPwdInput}
                                onChange={(e) => setResetPwdInput(e.target.value)}
                                placeholder="e.g. Nursify@4821"
                                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm font-mono text-slate-900 focus:border-amber-500 focus:outline-none focus:ring-1 focus:ring-amber-500"
                            />
                        </div>

                        {resetPwdStatus && (
                            <div
                                className={`rounded-xl border px-3.5 py-2.5 text-xs font-semibold ${
                                    resetPwdStatus.ok
                                        ? "border-emerald-200 bg-emerald-50 text-emerald-900"
                                        : "border-red-200 bg-red-50 text-red-800"
                                }`}
                            >
                                {resetPwdStatus.text}
                            </div>
                        )}

                        <div className="flex flex-wrap items-center gap-2 pt-1">
                            <button
                                type="button"
                                disabled={resetPwdSaving || resetPwdInput.trim().length < 8}
                                onClick={submitInlinePasswordReset}
                                className="flex-1 rounded-xl bg-amber-600 hover:bg-amber-700 px-4 py-2.5 text-xs font-extrabold text-white disabled:opacity-50"
                            >
                                {resetPwdSaving ? "Saving..." : "Save New Password"}
                            </button>

                            {resetPwdInput.trim().length >= 8 && (
                                <a
                                    href={(() => {
                                        const firstName =
                                            (resetPwdTarget.name || "Student").trim().split(/\s+/)[0] || "Student"
                                        const waText =
                                            `Hello ${firstName}, your NursifyGH password has been reset.\n` +
                                            `Email: ${resetPwdTarget.email}\n` +
                                            `New Password: ${resetPwdInput.trim()}\n` +
                                            `Log in here: https://nursifygh.vercel.app/login`
                                        const waPhone = formatGhWaPhone(resetPwdTarget.phone)
                                        return waPhone
                                            ? `https://wa.me/${waPhone}?text=${encodeURIComponent(waText)}`
                                            : `https://wa.me/?text=${encodeURIComponent(waText)}`
                                    })()}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-3.5 py-2.5 text-xs font-extrabold text-white"
                                >
                                    Send on WhatsApp ↗
                                </a>
                            )}
                        </div>
                    </div>
                </div>
            )}
</AppShell>
    )
}

function KpiCard({ label, value }: { label: string; value: string }) {
    return (
        <div className="rounded-xl border border-border bg-white p-5 shadow-sm">
            <p className="text-xs font-semibold text-on-surface-muted uppercase tracking-wider">{label}</p>
            <p className="mt-2 text-2xl font-black text-on-surface">{value}</p>
            </div>
    )
}
