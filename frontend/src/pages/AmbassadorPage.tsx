import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useEffect, useMemo, useState } from "react"
import api from "../api/client"
import AppShell from "../components/shell/AppShell"
import Button from "../components/ui/Button"
import { useAuth } from "../contexts/AuthContext"
import type { AmbassadorStats } from "../types/api"

type ReferralFilter = "ALL" | "CONFIRMED" | "PENDING" | "SEMESTER_120" | "MONTHLY_30" | "SPRINT_7"
type AmbassadorTab = "overview" | "promo" | "referrals" | "guide"
type PromoPresetKey = "all_levels" | "tiktok" | "ward_mates" | "friend_dm"

const COMMISSION_TIERS = [
    {
        code: "SPRINT_7",
        label: "7-Day Exam Sprint",
        studentPrice: 12.0,
        commission: 2.5,
        badge: "Quick Exam Prep",
    },
    {
        code: "MONTHLY_30",
        label: "30-Day Monthly Pass",
        studentPrice: 30.0,
        commission: 6.0,
        badge: "Popular Monthly",
    },
    {
        code: "SEMESTER_120",
        label: "120-Day Semester Pass",
        studentPrice: 80.0,
        commission: 16.0,
        badge: "Highest Payout",
    },
] as const

const PUBLIC_APP_URL = "https://nursifygh.vercel.app"

interface ExtendedReferralRow {
    email: string
    referred_email: string
    full_name?: string
    plan_tier?: string
    plan_name?: string
    joined: string
    date: string
    status: "CONFIRMED" | "PENDING"
    amount: string
    is_paid_out: boolean
    commission_created?: string | null
}

export default function AmbassadorPage() {
    const { user, refreshUser } = useAuth()
    const queryClient = useQueryClient()
    const [activeTab, setActiveTab] = useState<AmbassadorTab>("overview")
    const [promoPreset, setPromoPreset] = useState<PromoPresetKey>("all_levels")
    const [copiedCode, setCopiedCode] = useState(false)
    const [copiedLink, setCopiedLink] = useState(false)
    const [copiedCaption, setCopiedCaption] = useState<string | null>(null)
    const [filter, setFilter] = useState<ReferralFilter>("ALL")
    const [searchQuery, setSearchQuery] = useState("")
    const [payoutRequestedLocal, setPayoutRequestedLocal] = useState(false)
    const reqPayout = useMutation({ mutationFn: async () => (await api.post("/accounts/ambassador/stats/", { action: "request_payout" })).data, onSuccess: () => { setPayoutRequestedLocal(true); queryClient.invalidateQueries({ queryKey: ["ambassador-stats"] }); showToast("MoMo payout request submitted to admin!") }, onError: (e: any) => showToast(e?.response?.data?.error || "Could not submit payout request.", "error") })
    const [momoNetwork, setMomoNetwork] = useState("MTN MoMo")
    const [momoNumber, setMomoNumber] = useState("")
    const [momoName, setMomoName] = useState("")
    const [simSprintCount, setSimSprintCount] = useState(4)
    const [simMonthlyCount, setSimMonthlyCount] = useState(4)
    const [simSemesterCount, setSimSemesterCount] = useState(4)
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null)

    const showToast = (message: string, type: "success" | "error" = "success") => {
        setToast({ message, type })
        setTimeout(() => setToast(null), 3500)
    }

    useEffect(() => {
        try {
            const params = new URLSearchParams(window.location.search)
            const refParam = (params.get("ref") || params.get("code") || "").trim().toUpperCase()
            if (refParam) {
                localStorage.setItem("nursify_ref", refParam)
            }
        } catch {
            // ignore storage errors
        }
    }, [])

    const { data: stats, isLoading } = useQuery<AmbassadorStats>({
        queryKey: ["ambassador-stats"],
        queryFn: async () => {
            const res = await api.get("/accounts/ambassador/stats/")
            return res.data
        },
        enabled: !!user?.is_ambassador,
    })

    const becomeMutation = useMutation({
        mutationFn: async () => {
            const res = await api.post("/accounts/ambassador/become/")
            return res.data as { code: string }
        },
        onSuccess: async (data) => {
            await refreshUser()
            queryClient.invalidateQueries({ queryKey: ["ambassador-stats"] })
            showToast(`Ambassador activated! Your referral code is ${data.code}`)
        },
        onError: () => showToast("Failed to activate ambassador account.", "error"),
    })

    useEffect(() => {
        if (!stats) return
        if (stats.momo_network) setMomoNetwork(stats.momo_network)
        if (stats.momo_number) setMomoNumber(stats.momo_number)
        if (stats.momo_name) setMomoName(stats.momo_name)
        setPayoutRequestedLocal(Boolean(stats.payout_requested_at))
    }, [stats])

    const saveMomoMutation = useMutation({
        mutationFn: async () => {
            const res = await api.patch("/accounts/ambassador/stats/", {
                momo_network: momoNetwork,
                momo_number: momoNumber.trim(),
                momo_name: momoName.trim(),
            })
            return res.data as { detail: string; momo_network: string; momo_number: string; momo_name: string }
        },
        onSuccess: async (resData) => {
            await refreshUser()
            queryClient.invalidateQueries({ queryKey: ["ambassador-stats"] })
            showToast(resData.detail || "Mobile Money payout details saved!")
        },
        onError: (err: unknown) => {
            const msg =
                (err as { response?: { data?: { error?: string; detail?: string } } })?.response?.data?.error ||
                (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
                "Please enter both a valid MoMo number and registered MoMo account name."
            showToast(msg, "error")
        },
    })

    const referralLink = useMemo(() => {
        if (!stats?.referral_code) return ""
        return `${PUBLIC_APP_URL}/register?ref=${encodeURIComponent(stats.referral_code)}`
    }, [stats?.referral_code])

    async function copyText(text: string, onDone: () => void, successLabel: string) {
        try {
            await navigator.clipboard.writeText(text)
            onDone()
            showToast(successLabel)
        } catch {
            showToast("Couldn't auto-copy - select and copy manually.", "error")
        }
    }

    const filteredReferrals = useMemo(() => {
        const list = (stats?.recent || []) as ExtendedReferralRow[]
        return list.filter((r) => {
            const tier = (r.plan_tier || "").toUpperCase()
            const matchesFilter =
                filter === "ALL" ||
                (filter === "CONFIRMED" && r.status === "CONFIRMED") ||
                (filter === "PENDING" && r.status !== "CONFIRMED") ||
                (filter === "SEMESTER_120" && tier === "SEMESTER_120") ||
                (filter === "MONTHLY_30" && tier === "MONTHLY_30") ||
                (filter === "SPRINT_7" && tier === "SPRINT_7")
            const q = searchQuery.trim().toLowerCase()
            const matchesSearch =
                !q ||
                r.referred_email.toLowerCase().includes(q) ||
                (r.full_name || "").toLowerCase().includes(q) ||
                (r.plan_name || "").toLowerCase().includes(q)
            return matchesFilter && matchesSearch
        })
    }, [stats?.recent, filter, searchQuery])

    if (user && !user.is_ambassador) {
        return (
            <AppShell>
                <div className="max-w-4xl mx-auto py-5 px-4 space-y-6">
                    <div className="rounded-3xl bg-gradient-to-br from-emerald-950 via-teal-900 to-slate-950 p-6 sm:p-9 text-white shadow-xl border border-teal-700/40 relative overflow-hidden">
                        <div className="pointer-events-none absolute -top-24 -right-24 h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
                        <div className="pointer-events-none absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-emerald-400/10 blur-3xl" />

                        <div className="relative z-10 max-w-2xl mx-auto text-center space-y-4">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/15 border border-amber-300/35 px-3.5 py-1 text-[11px] sm:text-xs font-extrabold uppercase tracking-wider text-amber-200">
                                Student Ambassador Program · Levels 100–600
                            </span>

                            <h1 className="text-2xl sm:text-4xl font-black tracking-tight text-white leading-tight">
                                Earn Up to <span className="text-amber-300">GHS 16.00</span> Per Paid Student Referral
                            </h1>

                            <p className="text-teal-100/90 text-sm sm:text-base leading-relaxed">
                                Share NursifyGH with classmates across all <strong className="text-white">13 N&amp;MC, AHPC &amp; MDC programmes</strong>. Earn <strong className="text-white">GHS 2.50</strong> on 7-Day Sprint passes, <strong className="text-white">GHS 6.00</strong> on Monthly passes, and <strong className="text-white">GHS 16.00</strong> on Full Semester passes—cash out via MoMo from <strong className="text-white">GHS 10.00</strong>.
                            </p>

                            <div className="pt-2 flex flex-col items-center gap-2.5">
                                <Button
                                    size="lg"
                                    onClick={() => becomeMutation.mutate()}
                                    disabled={becomeMutation.isPending}
                                    className="!bg-amber-400 hover:!bg-amber-300 !text-slate-950 font-extrabold px-6 py-3.5 min-h-[50px] text-sm sm:text-base rounded-2xl shadow-lg shadow-amber-500/20 w-full sm:w-auto inline-flex items-center justify-center gap-2 whitespace-nowrap"
                                >
                                    <span>
                                        {becomeMutation.isPending ? "Activating Code..." : "Activate Free Ambassador Code"}
                                    </span>
                                    <span aria-hidden="true">-&gt;</span>
                                </Button>

                                <p className="text-xs text-teal-200/85">
                                    Free to join · Instant link &amp; code · MoMo payout from GHS 10.00
                                </p>
                            </div>
                        </div>

                        <div className="relative z-10 mt-7 pt-6 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-4">
                            {COMMISSION_TIERS.map((tier) => (
                                <div
                                    key={tier.code}
                                    className="rounded-2xl bg-white/10 border border-white/15 px-3.5 py-3.5 text-center backdrop-blur-xs"
                                >
                                    <p className="text-[10px] sm:text-xs font-bold text-amber-200 uppercase tracking-wider leading-tight">
                                        {tier.label} (GHS {tier.studentPrice.toFixed(0)})
                                    </p>
                                    <p className="mt-1 text-lg sm:text-2xl font-black text-white">
                                        GHS {tier.commission.toFixed(2)}
                                    </p>
                                    <p className="text-[11px] text-teal-200/85 mt-0.5">Your cash commission</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-5">
                        <div>
                            <h2 className="text-lg sm:text-xl font-extrabold text-slate-900">
                                How It Works in 4 Simple Steps
                            </h2>
                            <p className="text-xs sm:text-sm text-slate-600 mt-1">
                                Built for health &amp; nursing students who want transparent tiered referral commissions and fast MoMo payouts.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/60 p-4">
                                <div className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-800">Step 1 · Instant Activation</div>
                                <h3 className="mt-1 font-bold text-slate-900 text-sm sm:text-base">Get Your Personal Link &amp; Code</h3>
                                <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                                    Activate with one tap to unlock your unique referral code and shareable registration link immediately.
                                </p>
                            </div>
                            <div className="rounded-2xl border border-sky-200 bg-sky-50/60 p-4">
                                <div className="text-[11px] font-extrabold uppercase tracking-wider text-sky-800">Step 2 · Share With Classmates</div>
                                <h3 className="mt-1 font-bold text-slate-900 text-sm sm:text-base">Reach Levels 100–600 Across All 13 Programmes</h3>
                                <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                                    Invite friends across Nursing, Midwifery, Allied Health &amp; Physician Assistantship to revise past questions, OSCEs, and AI Tutor tools.
                                </p>
                            </div>
                            <div className="rounded-2xl border border-amber-300 bg-amber-50/75 p-4">
                                <div className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">Step 3 · Tiered Commission Unlocks</div>
                                <h3 className="mt-1 font-bold text-slate-900 text-sm sm:text-base">Earn GHS 2.50, GHS 6.00, or GHS 16.00</h3>
                                <p className="mt-1 text-xs sm:text-sm text-slate-800 leading-relaxed">
                                    Free trial signups appear as pending. Once your friend pays for any pass, your matching commission (<strong>GHS 2.50 / GHS 6.00 / GHS 16.00</strong>) credits automatically.
                                </p>
                            </div>
                            <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-4">
                                <div className="text-[11px] font-extrabold uppercase tracking-wider text-teal-900">Step 4 · Cash Out via MoMo</div>
                                <h3 className="mt-1 font-bold text-slate-900 text-sm sm:text-base">Withdraw From GHS 10.00 Cleared</h3>
                                <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                                    After the 3-day clearance hold, request a Mobile Money payout once your cleared balance reaches <strong>GHS 10.00</strong> (e.g. just 1 Semester Pass referral!).
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {toast && (
                    <div className={`fixed top-6 right-6 z-[60] rounded-xl px-4 py-3 shadow-xl text-sm font-semibold text-white ${toast.type === "success" ? "bg-emerald-700" : "bg-red-600"}`}>
                        {toast.message}
                    </div>
                )}
            </AppShell>
        )
    }

    if (isLoading || !stats) {
        return (
            <AppShell>
                <div className="p-10 text-center text-slate-600 font-medium">Loading ambassador dashboard...</div>
            </AppShell>
        )
    }

    const totalEarned = parseFloat(stats.total_earned || "0")
    const pending = parseFloat(stats.pending_payout || "0")
    const paidOut = parseFloat(stats.paid_out || "0")
    const clearedAmount = parseFloat(stats.cleared_amount || "0")

    const minPayout = 10.0
    const progressToPayout = Math.min((clearedAmount / minPayout) * 100, 100)
    const amountNeeded = Math.max(minPayout - clearedAmount, 0)

    let badge = { title: "Starter Ambassador", color: "text-blue-800 bg-blue-50 border-blue-200" }
    if ((stats.confirmed_referrals ?? 0) >= 3) badge = { title: "Rising Star", color: "text-purple-800 bg-purple-50 border-purple-200" }
    if ((stats.confirmed_referrals ?? 0) >= 10) badge = { title: "Campus Legend", color: "text-amber-900 bg-amber-50 border-amber-300" }

    async function sharePromoMessage(text: string) {
        if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
            try {
                const res = await fetch("/og-preview.jpg")
                const blob = await res.blob()
                const file = new File([blob], "NursifyGH.jpg", { type: "image/jpeg" })
                if (typeof navigator.canShare === "function" && navigator.canShare({ files: [file] })) {
                    await navigator.share({ files: [file], text })
                    return
                }
            } catch (err) {
                if ((err as { name?: string })?.name === "AbortError") return
            }
        }
        window.open(`https://wa.me/?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer")
    }

    const promoMessages: Record<PromoPresetKey, { label: string; badge: string; text: string }> = {
        all_levels: {
            label: "All Levels (100–600) Class Group",
            badge: "Best for WhatsApp Class & Level Groups",
            text:
                `Good day mates! Sharing NursifyGH for students across ALL levels (Levels 100–600) in RGN, RM, RPN, CHN, NAC, NAP & Allied Health (HIM, MLS, PA, DCE, HP, NUT, CMH).\n\n` +
                `Whether you're revising for class quizzes, mid-sems, end-of-semester exams, OSCE practicals, ward clinicals, NANDA care plans, or final licensure—it has thousands of past questions with rationales, timed CBT practice, and an AI Tutor that solves question photos & files!\n\n` +
                `Start free (or grab a pass from GHS 12) using code *${stats.referral_code}*:\n\n` +
                `${referralLink}`,
        },
        tiktok: {
            label: "TikTok / WhatsApp Status",
            badge: "Best for Reels, StudyTok & Status Posts",
            text:
                `Health & nursing students in Ghana (Levels 100–600) — make semester revision, care plans, OSCEs & exam prep way easier with NursifyGH! Built for all 13 N&MC, AHPC & MDC programmes.\n\n` +
                `Try it with my link: ${referralLink}\n` +
                `Referral Code: ${stats.referral_code}\n\n` +
                `#NursifyGH #NursingGhana #MidwiferyGhana #AlliedHealthGH #GhanaNursingStudents`,
        },
        ward_mates: {
            label: "Ward & Clinical Mates",
            badge: "Best for Hospital / Clinical Groups",
            text:
                `Hey ward mates! If you need quick NANDA care plans, drug dosage calculations, OSCE procedure checklists, or semester past questions across Levels 100–600, check out NursifyGH:\n\n` +
                `${referralLink}\n` +
                `Use code *${stats.referral_code}* when signing up!`,
        },
        friend_dm: {
            label: "1-on-1 Friend Invite",
            badge: "Best for Direct Chat",
            text:
                `Hey! Have you tried NursifyGH yet? It covers Levels 100–600 courses across all 13 N&MC, AHPC & MDC programmes, past questions, NANDA care plans, OSCE checklists, and an AI Tutor where you can snap any question photo or document for step-by-step answers. Register with my link so we can revise together:\n` +
                `Use code *${stats.referral_code}* when signing up:\n\n` +
                `${referralLink}`,
        },
    }

    const activePromo = promoMessages[promoPreset]
    const simulatedTotal =
        simSprintCount * 2.5 + simMonthlyCount * 6.0 + simSemesterCount * 16.0

    const navTabs: Array<{ key: AmbassadorTab; label: string; count?: number }> = [
        { key: "overview", label: "Overview & Link" },
        { key: "promo", label: "Promo Kit" },
        { key: "referrals", label: "My Referrals", count: stats.total_referrals },
        { key: "guide", label: "Commission Tiers & Rules" },
    ]

    return (
        <AppShell>
            <div className="max-w-5xl mx-auto space-y-5 pb-12 px-4 pt-5">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <p className="text-xs font-bold text-emerald-700 uppercase tracking-wider">
                            Ambassador Hub · GHS 2.50 / GHS 6.00 / GHS 16.00 Per Paid Student
                        </p>
                        <h1 className="text-2xl sm:text-3xl font-black text-slate-900 mt-0.5">Referral &amp; Payout Dashboard</h1>
                    </div>
                    <div className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-bold text-xs sm:text-sm self-start sm:self-auto ${badge.color}`}>
                        <span>Tier:</span> {badge.title}
                    </div>
                </div>

                {(!stats.momo_number?.trim() || !stats.momo_name?.trim()) && (
                    <div className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-2xs">
                        <div className="space-y-0.5">
                            <p className="text-xs sm:text-sm font-extrabold text-amber-950">
                                Action Needed: Add your MoMo number &amp; exact registered MoMo account name
                            </p>
                            <p className="text-xs text-amber-900">
                                Save your Mobile Money details below so admin can send your referral commissions directly without delays.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                setActiveTab("overview")
                                setTimeout(() => {
                                    document.getElementById("momo-payout-card")?.scrollIntoView({ behavior: "smooth", block: "center" })
                                }, 50)
                            }}
                            className="shrink-0 rounded-xl bg-amber-600 hover:bg-amber-700 px-4 py-2 text-xs font-extrabold text-white shadow-2xs self-start sm:self-center cursor-pointer"
                        >
                            Enter MoMo Details
                        </button>
                    </div>
                )}

                <div className="sticky top-14 z-20 -mx-4 px-4 py-2 bg-white/95 backdrop-blur border-b border-slate-200">
                    <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
                        {navTabs.map((t) => {
                            const isActive = activeTab === t.key
                            return (
                                <button
                                    key={t.key}
                                    type="button"
                                    onClick={() => setActiveTab(t.key)}
                                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-bold whitespace-nowrap transition-all ${
                                        isActive
                                            ? "bg-emerald-900 text-white shadow-xs"
                                            : "bg-slate-50 border border-slate-200 text-slate-700 hover:bg-slate-100"
                                    }`}
                                >
                                    <span>{t.label}</span>
                                    {typeof t.count === "number" && (
                                        <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${isActive ? "bg-white/20 text-white" : "bg-slate-200 text-slate-800"}`}>
                                            {t.count}
                                        </span>
                                    )}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {activeTab === "overview" && (
                    <div className="space-y-5">
                        <div className="rounded-3xl bg-gradient-to-r from-emerald-950 via-teal-900 to-slate-950 p-5 sm:p-7 text-white shadow-lg relative overflow-hidden">
                            <div className="relative z-10 space-y-4">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-bold text-teal-200 uppercase tracking-widest">Your Personal Referral Code</p>
                                        <div className="mt-2 flex flex-wrap items-center gap-2.5">
                                            <code className="text-2xl sm:text-3xl font-black tracking-tight text-white bg-white/10 px-4 py-1.5 rounded-xl border border-white/20">
                                                {stats.referral_code}
                                            </code>
                                            <button
                                                type="button"
                                                onClick={() => copyText(stats.referral_code, () => {
                                                    setCopiedCode(true)
                                                    setTimeout(() => setCopiedCode(false), 2000)
                                                }, "Referral code copied!")}
                                                className={`inline-flex items-center gap-2 rounded-xl px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all shrink-0 ${copiedCode ? "bg-emerald-500 text-white" : "bg-white/15 hover:bg-white/25 text-white border border-white/20"}`}
                                            >
                                                {copiedCode ? "Code Copied" : "Copy Code"}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2 shrink-0">
                                        <button
                                            type="button"
                                            onClick={() => sharePromoMessage(promoMessages.all_levels.text)}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-xs sm:text-sm font-bold text-slate-950 transition-all shadow-sm"
                                        >
                                            Share on WhatsApp
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab("promo")}
                                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-white transition-all"
                                        >
                                            Promo Captions -&gt;
                                        </button>
                                    </div>
                                </div>

                                <div className="pt-3.5 border-t border-white/15">
                                    <p className="text-[11px] font-bold text-teal-200 uppercase tracking-wider mb-1.5">
                                        Unique Registration Link (Levels 100–600 · N&amp;MC, AHPC &amp; MDC)
                                    </p>
                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                        <input
                                            type="text"
                                            readOnly
                                            value={referralLink}
                                            className="flex-1 rounded-xl bg-black/30 border border-white/20 px-3.5 py-2 text-xs sm:text-sm text-teal-100 font-mono focus:outline-none"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => copyText(referralLink, () => {
                                                setCopiedLink(true)
                                                setTimeout(() => setCopiedLink(false), 2000)
                                            }, "Unique referral link copied!")}
                                            className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all shrink-0 ${copiedLink ? "bg-emerald-500 text-white" : "bg-amber-400 hover:bg-amber-300 text-slate-950"}`}
                                        >
                                            {copiedLink ? "Link Copied" : "Copy Referral Link"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {COMMISSION_TIERS.map((tier) => (
                                <div
                                    key={tier.code}
                                    className="rounded-2xl border border-emerald-200/80 bg-emerald-50/50 p-4 flex items-center justify-between"
                                >
                                    <div>
                                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                                            {tier.badge}
                                        </span>
                                        <p className="text-sm font-bold text-slate-900 mt-0.5">{tier.label}</p>
                                        <p className="text-xs text-slate-600">Student pays GHS {tier.studentPrice.toFixed(2)}</p>
                                    </div>
                                    <div className="text-right">
                                        <span className="text-[10px] font-bold uppercase text-slate-500 block">You Earn</span>
                                        <span className="text-lg font-black text-emerald-800">
                                            GHS {tier.commission.toFixed(2)}
                                        </span>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                            <StatCard label="Total Earned" value={`GHS ${totalEarned.toFixed(2)}`} accent="brand" />
                            <StatCard label="Cleared (Ready)" value={`GHS ${clearedAmount.toFixed(2)}`} accent="green" />
                            <StatCard label="In 3-Day Hold" value={`GHS ${pending.toFixed(2)}`} accent="amber" />
                            <StatCard label="Paid Out (MoMo)" value={`GHS ${paidOut.toFixed(2)}`} accent="slate" />
                        </div>

                        <div id="momo-payout-card" className="rounded-2xl border border-emerald-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
                                <div>
                                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                                        Commission Payout Account
                                    </span>
                                    <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">
                                        Mobile Money (MoMo) Payout Details
                                    </h2>
                                    <p className="text-xs text-slate-600 mt-0.5">
                                        Enter your exact MoMo number and registered account name so admin can send your commission directly without delays.
                                    </p>
                                </div>
                                {stats.momo_number && stats.momo_name ? (
                                    <span className="inline-flex items-center rounded-full bg-emerald-100 border border-emerald-300 px-3 py-1 text-xs font-bold text-emerald-900 self-start sm:self-center">
                                        Saved: {stats.momo_network || "MoMo"} · {stats.momo_number}
                                    </span>
                                ) : (
                                    <span className="inline-flex items-center rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-bold text-amber-900 self-start sm:self-center">
                                        Action Needed: Add MoMo Details
                                    </span>
                                )}
                            </div>

                            <form
                                onSubmit={(e) => {
                                    e.preventDefault()
                                    saveMomoMutation.mutate()
                                }}
                                className="grid grid-cols-1 sm:grid-cols-12 gap-3 items-end"
                            >
                                <div className="sm:col-span-3">
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Network
                                    </label>
                                    <select
                                        value={momoNetwork}
                                        onChange={(e) => setMomoNetwork(e.target.value)}
                                        className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm font-semibold text-slate-900 focus:outline-none focus:border-emerald-600"
                                    >
                                        <option value="MTN MoMo">MTN MoMo</option>
                                        <option value="Telecel Cash">Telecel Cash</option>
                                        <option value="AT Money">AT Money</option>
                                    </select>
                                </div>

                                <div className="sm:col-span-4">
                                    <div className="flex items-center justify-between mb-1">
                                        <label className="block text-xs font-bold text-slate-700">
                                            MoMo Phone Number
                                        </label>
                                        {user?.phone_number && momoNumber !== user.phone_number && (
                                            <button
                                                type="button"
                                                onClick={() => setMomoNumber(user.phone_number || "")}
                                                className="text-[11px] font-bold text-emerald-700 hover:underline"
                                            >
                                                Use profile phone
                                            </button>
                                        )}
                                    </div>
                                    <input
                                        type="tel"
                                        required
                                        value={momoNumber}
                                        onChange={(e) => setMomoNumber(e.target.value)}
                                        placeholder="e.g. 024XXXXXXX"
                                        className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm font-mono text-slate-900 focus:outline-none focus:border-emerald-600"
                                    />
                                </div>

                                <div className="sm:col-span-5">
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Registered MoMo Account Name
                                    </label>
                                    <input
                                        type="text"
                                        required
                                        value={momoName}
                                        onChange={(e) => setMomoName(e.target.value)}
                                        placeholder="Exact name shown on MoMo prompt"
                                        className="w-full h-10 rounded-xl border border-slate-300 bg-white px-3 text-xs sm:text-sm text-slate-900 focus:outline-none focus:border-emerald-600"
                                    />
                                </div>

                                <div className="sm:col-span-12 flex flex-wrap items-center justify-between gap-2 pt-1">
                                    <p className="text-[11px] text-slate-500">
                                        Double-check spelling so your MoMo name matches before admin transfers your payout.
                                    </p>
                                    <button
                                        type="submit"
                                        disabled={saveMomoMutation.isPending}
                                        className="rounded-xl bg-emerald-800 hover:bg-emerald-900 px-5 py-2.5 text-xs sm:text-sm font-bold text-white transition-colors shadow-xs disabled:opacity-50 cursor-pointer"
                                    >
                                        {saveMomoMutation.isPending ? "Saving..." : "Save MoMo Details"}
                                    </button>
                                </div>
                            </form>
                        </div>

                        <div className="rounded-2xl border border-amber-300 bg-amber-50/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="text-xs sm:text-sm text-amber-950">
                                <strong>Qualifying rule:</strong> Commission matches your friend&apos;s first paid plan — <strong>GHS 2.50</strong> (Sprint), <strong>GHS 6.00</strong> (Monthly), or <strong>GHS 16.00</strong> (Semester Pass).
                            </div>
                            <button
                                type="button"
                                onClick={() => setActiveTab("guide")}
                                className="shrink-0 text-xs font-extrabold text-emerald-900 hover:underline self-start sm:self-center"
                            >
                                Read Full Rules -&gt;
                            </button>
                        </div>

                        <div className={`rounded-2xl border p-5 shadow-xs ${stats.can_cash_out ? "border-emerald-300 bg-emerald-50" : "border-slate-200 bg-white"}`}>
                            {stats.can_cash_out ? (
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                    <div>
                                        <h3 className="text-base sm:text-lg font-bold text-emerald-950">
                                            Cleared balance ready for Mobile Money payout
                                        </h3>
                                        <p className="text-xs sm:text-sm text-emerald-800 mt-1">
                                            GHS {clearedAmount.toFixed(2)} has cleared the 3-day hold (minimum payout is GHS {minPayout.toFixed(2)}).
                                        </p>
                                        {(Boolean(stats.payout_requested_at) || payoutRequestedLocal) && (
                                            <p className="text-xs text-emerald-950 font-semibold mt-2 bg-emerald-200/70 inline-block px-3 py-1 rounded-lg">
                                                Payout noted for {stats.momo_network || "MoMo"} · {stats.momo_number || user?.phone_number || "profile phone"}{stats.momo_name ? ` (${stats.momo_name})` : ""} - admin will process and mark paid out.
                                            </p>
                                        )}
                                    </div>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (!stats.momo_number?.trim() || !stats.momo_name?.trim()) {
                                                showToast("Please save your MoMo number and registered account name above first.", "error")
                                                document.getElementById("momo-payout-card")?.scrollIntoView({ behavior: "smooth", block: "center" })
                                                return
                                            }
                                            reqPayout.mutate()
                                        }}
                                        className="shrink-0 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-5 py-2.5 text-sm font-bold text-white transition-colors shadow-xs"
                                    >
                                        {reqPayout.isPending ? "Submitting..." : (Boolean(stats.payout_requested_at) || payoutRequestedLocal) ? "Payout Requested" : "Request MoMo Payout"}
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-xs sm:text-sm font-bold text-slate-900">Cleared Payout Threshold (Minimum GHS 10.00)</p>
                                        <p className="text-xs font-bold text-emerald-800">GHS {clearedAmount.toFixed(2)} / GHS {minPayout.toFixed(2)}</p>
                                    </div>
                                    <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                                        <div className="h-full bg-emerald-600 rounded-full transition-all duration-700 ease-out" style={{ width: `${progressToPayout}%` }} />
                                    </div>
                                    <div className="flex flex-wrap justify-between items-center gap-2 mt-2">
                                        <p className="text-xs text-emerald-800 font-medium">
                                            {amountNeeded > 0
                                                ? `Earn GHS ${amountNeeded.toFixed(2)} more in cleared commissions to unlock Mobile Money cashout.`
                                                : "Your commissions are currently completing the 3-day clearance hold."}
                                        </p>
                                        {stats.next_payout_date && pending > 0 && (
                                            <p className="text-xs text-slate-600">
                                                Next hold clears: <strong>{new Date(stats.next_payout_date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</strong>
                                            </p>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>

                        {(stats.payout_history && stats.payout_history.length > 0) && (
                            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                                    <div>
                                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">
                                            Settled Transfers
                                        </span>
                                        <h3 className="text-base font-bold text-slate-900">
                                            MoMo Payout History
                                        </h3>
                                    </div>
                                    <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                                        Total Paid Out: GHS {paidOut.toFixed(2)}
                                    </span>
                                </div>
                                <div className="divide-y divide-slate-100">
                                    {stats.payout_history.map((ph, idx) => (
                                        <div key={`${ph.settled_at}-${idx}`} className="py-2.5 flex flex-wrap items-center justify-between gap-2 text-xs sm:text-sm">
                                            <div>
                                                <div className="font-bold text-slate-900">
                                                    GHS {parseFloat(ph.amount_ghs || "0").toFixed(2)}{" "}
                                                    <span className="text-xs font-normal text-slate-500">
                                                        ({ph.referrals_count} referral{ph.referrals_count === 1 ? "" : "s"})
                                                    </span>
                                                </div>
                                                <div className="text-xs text-slate-600">
                                                    Sent to {ph.momo_network || "MoMo"} · <span className="font-mono">{ph.momo_number}</span>
                                                    {ph.momo_name ? ` (${ph.momo_name})` : ""}
                                                </div>
                                            </div>
                                            <div className="text-right">
                                                <span className="inline-flex items-center rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-900">
                                                    PAID OUT
                                                </span>
                                                <div className="text-[11px] text-slate-500 mt-0.5">
                                                    {new Date(ph.settled_at).toLocaleDateString("en-GB", {
                                                        day: "numeric",
                                                        month: "short",
                                                        year: "numeric",
                                                    })}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {activeTab === "promo" && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-3.5">
                            <div>
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-700">1-Tap Promotion Toolkit (Levels 100–600)</span>
                                <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">Choose a Message With Your Link</h2>
                                <p className="text-xs text-slate-600 mt-0.5">
                                    Ready-to-send templates for class groups, WhatsApp status, clinical rotations, and direct invites:
                                </p>
                            </div>

                            <div className="flex flex-wrap gap-1.5">
                                {(Object.keys(promoMessages) as PromoPresetKey[]).map((k) => (
                                    <button
                                        key={k}
                                        type="button"
                                        onClick={() => setPromoPreset(k)}
                                        className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                                            promoPreset === k
                                                ? "bg-emerald-900 text-white"
                                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        }`}
                                    >
                                        {promoMessages[k].label}
                                    </button>
                                ))}
                            </div>

                            <div className="text-[11px] font-semibold text-emerald-800">{activePromo.badge}</div>
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs text-slate-800 whitespace-pre-line leading-relaxed">
                                {activePromo.text}
                            </div>
                            <div className="flex flex-wrap gap-2">
                                <button
                                    type="button"
                                    onClick={() => copyText(activePromo.text, () => {
                                        setCopiedCaption(promoPreset)
                                        setTimeout(() => setCopiedCaption(null), 2500)
                                    }, "Message copied! Paste in WhatsApp or TikTok.")}
                                    className="rounded-xl bg-emerald-900 hover:bg-emerald-950 px-4 py-2.5 text-xs font-bold text-white"
                                >
                                    {copiedCaption === promoPreset ? "Copied Message" : "Copy Selected Message"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => sharePromoMessage(activePromo.text)}
                                    className="rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs font-bold text-white"
                                >
                                    Send via WhatsApp
                                </button>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6 shadow-xs space-y-4">
                            <div>
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">Tiered Income Calculator</span>
                                <h2 className="text-base sm:text-lg font-bold text-slate-900 mt-0.5">Estimate Your Referral Earnings</h2>
                                <p className="text-xs text-slate-600 mt-1">
                                    Adjust the sliders below for each pass tier your classmates buy:
                                </p>
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                                        <span>7-Day Sprint (GHS 2.50 each)</span>
                                        <span className="font-extrabold text-emerald-800">{simSprintCount} = GHS {(simSprintCount * 2.5).toFixed(2)}</span>
                                    </div>
                                    <input
                                        type="range"
                                        min={0}
                                        max={40}
                                        value={simSprintCount}
                                        onChange={(e) => setSimSprintCount(Number(e.target.value))}
                                        className="w-full accent-emerald-700 cursor-pointer"
                                    />
                                </div>

                                <div>
                                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                                        <span>30-Day Monthly (GHS 6.00 each)</span>
                                        <span className="font-extrabold text-emerald-800">{simMonthlyCount} = GHS {(simMonthlyCount * 6.0).toFixed(2)}</span>
                                    </div>
                                    <input
                                        type="range"
                                        min={0}
                                        max={40}
                                        value={simMonthlyCount}
                                        onChange={(e) => setSimMonthlyCount(Number(e.target.value))}
                                        className="w-full accent-emerald-700 cursor-pointer"
                                    />
                                </div>

                                <div>
                                    <div className="flex justify-between text-xs font-semibold text-slate-700 mb-1">
                                        <span>120-Day Semester (GHS 16.00 each)</span>
                                        <span className="font-extrabold text-emerald-800">{simSemesterCount} = GHS {(simSemesterCount * 16.0).toFixed(2)}</span>
                                    </div>
                                    <input
                                        type="range"
                                        min={0}
                                        max={40}
                                        value={simSemesterCount}
                                        onChange={(e) => setSimSemesterCount(Number(e.target.value))}
                                        className="w-full accent-emerald-700 cursor-pointer"
                                    />
                                </div>
                            </div>

                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between">
                                <div>
                                    <div className="text-xs font-semibold text-emerald-800">Estimated Total Commission</div>
                                    <div className="text-xs text-emerald-700 mt-0.5">
                                        {simSprintCount + simMonthlyCount + simSemesterCount} paid classmates total
                                    </div>
                                </div>
                                <div className="text-2xl font-black text-emerald-900">
                                    GHS {simulatedTotal.toFixed(2)}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {activeTab === "referrals" && (() => {
                    const allRows = (stats?.recent || []) as ExtendedReferralRow[]
                    const semCount = allRows.filter((x) => x.status === "CONFIRMED" && x.plan_tier === "SEMESTER_120").length
                    const monCount = allRows.filter((x) => x.status === "CONFIRMED" && x.plan_tier === "MONTHLY_30").length
                    const sprCount = allRows.filter((x) => x.status === "CONFIRMED" && x.plan_tier === "SPRINT_7").length
                    return (
                    <div className="rounded-2xl border border-slate-200 bg-white shadow-xs overflow-hidden">
                        <div className="border-b border-slate-200 px-5 py-4 space-y-3">
                            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                <div>
                                    <h2 className="text-base font-bold text-slate-900">Referred Students &amp; Paid Plan Type</h2>
                                    <p className="text-xs text-slate-600 mt-0.5">
                                        Total signups: <strong>{stats.total_referrals}</strong> · Paid: <strong className="text-emerald-700">{stats.confirmed_referrals}</strong> · Awaiting payment: <strong className="text-amber-700">{stats.pending_referrals}</strong>
                                    </p>
                                </div>
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search student or plan..."
                                    className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:outline-none focus:border-emerald-600"
                                />
                            </div>
                            <div className="flex flex-wrap items-center gap-1.5">
                                {(
                                    [
                                        ["ALL", `All (${allRows.length})`],
                                        ["CONFIRMED", `Paid (${stats.confirmed_referrals})`],
                                        ["PENDING", `Awaiting Payment (${stats.pending_referrals})`],
                                        ["SEMESTER_120", `120-Day Semester (${semCount})`],
                                        ["MONTHLY_30", `30-Day Monthly (${monCount})`],
                                        ["SPRINT_7", `7-Day Sprint (${sprCount})`],
                                    ] as [ReferralFilter, string][]
                                ).map(([fKey, fLabel]) => (
                                    <button
                                        key={fKey}
                                        type="button"
                                        onClick={() => setFilter(fKey)}
                                        className={`rounded-lg px-2.5 py-1.5 text-xs font-bold transition-colors ${
                                            filter === fKey
                                                ? "bg-emerald-800 text-white"
                                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        }`}
                                    >
                                        {fLabel}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {filteredReferrals.length === 0 ? (
                            <div className="p-10 text-center space-y-2">
                                <p className="text-sm font-semibold text-slate-900">No matching referrals yet</p>
                                <p className="text-xs text-slate-600">Share your referral link with mates across Levels 100–600 to track signups, subscription plans, and commissions here.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-slate-200">
                                {filteredReferrals.map((r, i) => {
                                    const isConfirmed = r.status === "CONFIRMED"
                                    const earnedAmt = parseFloat(r.amount || "0")
                                    const tier = (r.plan_tier || "").toUpperCase()
                                    const planBadgeClass =
                                        tier === "SEMESTER_120"
                                            ? "bg-emerald-100 text-emerald-900 border-emerald-300"
                                            : tier === "MONTHLY_30"
                                              ? "bg-indigo-100 text-indigo-900 border-indigo-300"
                                              : tier === "SPRINT_7"
                                                ? "bg-sky-100 text-sky-900 border-sky-300"
                                                : "bg-amber-50 text-amber-800 border-amber-200"
                                    return (
                                        <div key={`${r.referred_email}-${i}`} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-slate-50 transition-colors">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${isConfirmed ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                                                    {(r.full_name || r.referred_email || "S").charAt(0).toUpperCase()}
                                                </div>
                                                <div className="min-w-0 space-y-1">
                                                    <p className="text-sm font-semibold text-slate-900 truncate">
                                                        {r.full_name ? `${r.full_name} · ${r.referred_email}` : r.referred_email}
                                                    </p>
                                                    <div className="flex flex-wrap items-center gap-2 text-xs text-slate-600">
                                                        <span>
                                                            Joined {new Date(r.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                                                        </span>
                                                        <span className={`inline-flex items-center rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${planBadgeClass}`}>
                                                            {isConfirmed ? (r.plan_name || "Subscription Paid") : "Free Trial · Awaiting Payment"}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                                                {isConfirmed ? (
                                                    <>
                                                        <span className="text-sm font-extrabold text-emerald-700">+ GHS {earnedAmt.toFixed(2)}</span>
                                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${r.is_paid_out ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                                                            {r.is_paid_out ? "Paid Out" : "Credited"}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-700">
                                                        GHS 0.00 (Unlocks on payment)
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                    )
                })()}

                {activeTab === "guide" && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-7 shadow-xs space-y-5">
                        <div>
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-700">Official Ambassador Guidelines</span>
                            <h3 className="text-lg font-bold text-slate-900 mt-0.5">Tiered Commission &amp; Payout Rules</h3>
                        </div>

                        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950 leading-relaxed space-y-2">
                            <p className="font-extrabold">Core Rule: Commission Matches Your Friend&apos;s First Paid Plan</p>
                            <p>
                                Free trial signups appear as <strong>Awaiting Payment (GHS 0.00)</strong>. As soon as your referred classmate completes their first paid subscription, your commission unlocks automatically:
                            </p>
                            <ul className="space-y-1 font-semibold">
                                <li>• 7-Day Exam Sprint (GHS 12.00) → <strong>GHS 2.50 commission</strong></li>
                                <li>• 30-Day Monthly Pass (GHS 30.00) → <strong>GHS 6.00 commission</strong></li>
                                <li>• 120-Day Full Semester Pass (GHS 80.00) → <strong>GHS 16.00 commission</strong></li>
                            </ul>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                                <h4 className="font-bold text-emerald-950">What Qualifies for Commission</h4>
                                <ul className="space-y-1.5 text-emerald-900">
                                    <li>- Friend signs up via your link (<code className="font-mono text-[11px]">?ref={stats.referral_code}</code>) or code <strong className="font-mono">{stats.referral_code}</strong>.</li>
                                    <li>- Valid across <strong>Levels 100–600</strong> in all <strong>13 N&amp;MC, AHPC &amp; MDC programmes</strong>.</li>
                                    <li>- Friend completes a paid pass via Paystack or approved Manual MoMo.</li>
                                </ul>
                            </div>

                            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 space-y-2">
                                <h4 className="font-bold text-rose-950">Payout &amp; Fair-Use Terms</h4>
                                <ul className="space-y-1.5 text-rose-900">
                                    <li>- Unpaid trials remain at GHS 0.00 until payment succeeds.</li>
                                    <li>- Duplicate or self-referral accounts do not qualify.</li>
                                    <li>- Commissions clear after a <strong>3-day hold</strong> and can be cashed out via MoMo once cleared balance reaches <strong>GHS 10.00</strong>.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {toast && (
                <div className={`fixed top-6 right-6 z-[60] rounded-xl px-4 py-3 shadow-xl text-sm font-semibold text-white ${toast.type === "success" ? "bg-emerald-700" : "bg-red-600"}`}>
                    {toast.message}
                </div>
            )}
        </AppShell>
    )
}

function StatCard({ label, value, accent }: { label: string; value: string; accent: "brand" | "green" | "amber" | "slate" }) {
    const accentClasses = {
        brand: "text-emerald-800",
        green: "text-emerald-700",
        amber: "text-amber-700",
        slate: "text-slate-900",
    } as const
    return (
        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs">
            <p className="text-[11px] font-semibold text-slate-600 uppercase tracking-wider">{label}</p>
            <p className={`mt-1.5 text-xl sm:text-2xl font-black ${accentClasses[accent]}`}>{value}</p>
        </div>
    )
}
