import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { useEffect, useMemo, useState } from "react"
import api from "../api/client"
import AppShell from "../components/shell/AppShell"
import Button from "../components/ui/Button"
import { useAuth } from "../contexts/AuthContext"
import type { AmbassadorStats } from "../types/api"

type ReferralFilter = "ALL" | "CONFIRMED" | "PENDING"
type AmbassadorTab = "overview" | "promo" | "referrals" | "guide"
type PromoPresetKey = "all_levels" | "tiktok" | "ward_mates" | "friend_dm"

const COMMISSION_PER_PAID_REFERRAL = 5.0
const PUBLIC_APP_URL = "https://nursifygh.vercel.app"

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
    const [payoutRequested, setPayoutRequested] = useState(false)
    const [simReferrals, setSimReferrals] = useState(10)
    const [toast, setToast] = useState<{ message: string; type: "success" | "error" } | null>(null)

    const showToast = (message: string, type: "success" | "error" = "success") => {
        setToast({ message, type })
        setTimeout(() => setToast(null), 3500)
    }

    useEffect(() => {
        const params = new URLSearchParams(window.location.search)
        const refParam = (params.get("ref") || params.get("code") || "").trim().toUpperCase()
        if (refParam) {
            localStorage.setItem("nursify_ref", refParam)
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
            showToast("Couldn't auto-copy — select and copy manually.", "error")
        }
    }

    const filteredReferrals = useMemo(() => {
        if (!stats?.recent) return []
        return stats.recent.filter((r) => {
            const matchesFilter =
                filter === "ALL" ||
                (filter === "CONFIRMED" && r.status === "CONFIRMED") ||
                (filter === "PENDING" && r.status !== "CONFIRMED")
            const q = searchQuery.trim().toLowerCase()
            const matchesSearch =
                !q ||
                r.referred_email.toLowerCase().includes(q) ||
                (r.full_name || "").toLowerCase().includes(q)
            return matchesFilter && matchesSearch
        })
    }, [stats?.recent, filter, searchQuery])

    if (user && !user.is_ambassador) {
        return (
            <AppShell>
                <div className="max-w-4xl mx-auto py-6 px-4 space-y-6">
                    <div className="rounded-2xl bg-gradient-to-br from-brand-900 via-brand-800 to-brand-900 p-6 sm:p-10 text-white shadow-2xl">
                        <div className="text-center">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider text-amber-200 mb-4">
                                Student Passive Income Program · All Levels (100–400)
                            </span>
                            <h1 className="text-2xl sm:text-4xl font-extrabold mb-3">
                                Earn GHS 5.00 for Every Paid Student You Refer
                            </h1>
                            <p className="text-brand-100 text-sm sm:text-base mb-6 max-w-xl mx-auto leading-relaxed">
                                Invite trainees from <strong className="text-white">Level 100, Level 200, Level 300, and Level 400</strong> across RGN, RM, RPN, CHN, NAC, and NAP—for semester quizzes, mid-sems, OSCEs, ward clinicals, care plans, and NMC exams. Earn <strong className="text-white">GHS 5.00</strong> whenever a referred student pays for their pass!
                            </p>

                            <Button
                                size="lg"
                                onClick={() => becomeMutation.mutate()}
                                disabled={becomeMutation.isPending}
                                className="!bg-amber-400 hover:!bg-amber-300 !text-slate-950 font-extrabold px-10 h-14 text-base shadow-lg shadow-amber-500/25 w-full sm:w-auto"
                            >
                                {becomeMutation.isPending ? "Activating Your Code…" : "Activate My Free Ambassador Link & Code →"}
                            </Button>

                            <p className="mt-3 text-xs text-brand-200">
                                100% free to join · Instant referral link &amp; code · Withdraw via Mobile Money from GHS 10.00
                            </p>
                        </div>

                        <div className="mt-8 pt-8 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-3">
                            {[
                                { label: "Commission per paid student", value: "GHS 5.00" },
                                { label: "Minimum MoMo cashout", value: "GHS 10.00 (2 paid)" },
                                { label: "Clearance hold window", value: "3 Days" },
                            ].map((item) => (
                                <div key={item.label} className="rounded-xl bg-white/10 border border-white/20 p-4 text-center">
                                    <p className="text-[11px] font-semibold text-brand-200 uppercase tracking-wider">{item.label}</p>
                                    <p className="mt-1 text-lg font-extrabold text-white">{item.value}</p>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="rounded-2xl border border-border bg-white p-6 sm:p-8 shadow-sm space-y-5">
                        <div>
                            <h2 className="text-lg sm:text-xl font-bold text-on-surface">
                                How the Ambassador Program Works (Step-by-Step Guide)
                            </h2>
                            <p className="text-xs sm:text-sm text-on-surface-muted mt-1">
                                Read these simple guidelines so you know exactly how commissions are earned and paid out.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-4">
                                <div className="text-xs font-extrabold uppercase tracking-wider text-brand-800">Step 1 · Activate &amp; Copy</div>
                                <h3 className="mt-1 font-bold text-slate-900">Get Your Personal Referral Link &amp; Code</h3>
                                <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                                    Click the button above to generate your unique NursifyGH referral code and direct registration link immediately.
                                </p>
                            </div>
                            <div className="rounded-xl border border-sky-200 bg-sky-50/50 p-4">
                                <div className="text-xs font-extrabold uppercase tracking-wider text-sky-800">Step 2 · Share Across All Levels</div>
                                <h3 className="mt-1 font-bold text-slate-900">Invite Level 100–400 Mates &amp; Study Circles</h3>
                                <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                                    Share your link with Level 100, 200, 300, and 400 trainees in RGN, RM, RPN, CHN, NAC, and NAP—everyone gets level-specific courses, quizzes, care plans, and AI Tutor support.
                                </p>
                            </div>
                            <div className="rounded-xl border border-amber-300 bg-amber-50/70 p-4">
                                <div className="text-xs font-extrabold uppercase tracking-wider text-amber-900">Step 3 · Qualifying Rule</div>
                                <h3 className="mt-1 font-bold text-slate-900">Referred Friend Must Pay Before Commission Unlocks</h3>
                                <p className="mt-1 text-xs sm:text-sm text-slate-800 leading-relaxed">
                                    Free signups and 3-day free trials show as <strong>Pending Payment</strong>. As soon as your referred friend pays for their GHS 30 Semester Pass, <strong>GHS 5.00</strong> is credited to your balance automatically.
                                </p>
                            </div>
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50/60 p-4">
                                <div className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">Step 4 · Cash Out via MoMo</div>
                                <h3 className="mt-1 font-bold text-slate-900">Withdraw Every Time Cleared Balance Reaches GHS 10</h3>
                                <p className="mt-1 text-xs sm:text-sm text-slate-700 leading-relaxed">
                                    Each GHS 5.00 commission clears after 3 days. Once you have at least <strong>GHS 10.00</strong> cleared (just 2 paid referrals!), request payout to your Mobile Money number.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {toast && (
                    <div className={`fixed top-6 right-6 z-[60] rounded-lg px-4 py-3 shadow-xl text-sm font-medium text-white ${toast.type === "success" ? "bg-brand-700" : "bg-red-600"}`}>
                        {toast.message}
                    </div>
                )}
            </AppShell>
        )
    }

    if (isLoading || !stats) {
        return (
            <AppShell>
                <div className="p-10 text-center text-on-surface-muted">Loading ambassador dashboard…</div>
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

    let badge = { title: "Starter Ambassador", color: "text-blue-700 bg-blue-50 border-blue-200" }
    if ((stats.confirmed_referrals ?? 0) >= 3) badge = { title: "Rising Star", color: "text-purple-700 bg-purple-50 border-purple-200" }
    if ((stats.confirmed_referrals ?? 0) >= 10) badge = { title: "Campus Legend", color: "text-orange-700 bg-orange-50 border-orange-200" }

    const promoMessages: Record<PromoPresetKey, { label: string; badge: string; text: string }> = {
        all_levels: {
            label: "All Levels (100–400) Class Group",
            badge: "Best for WhatsApp Class & Level Groups",
            text:
                `Good day mates! Sharing NursifyGH for students across ALL levels (Level 100, Level 200, Level 300 & Level 400) in RGN, RM, RPN, CHN, NAC & NAP. 🩺\n\n` +
                `Whether you're revising for class quizzes, mid-sems, end-of-semester exams, OSCE practicals, ward clinicals, NANDA care plans, or final licensure—it has 11,900+ past questions with rationales, timed CBT practice, and an AI Tutor that solves question photos!\n\n` +
                `Start your free trial here: ${referralLink}\n` +
                `(Referral code: *${stats.referral_code}*)`,
        },
        tiktok: {
            label: "TikTok / WhatsApp Status Caption",
            badge: "Best for Reels, StudyTok & Status Posts",
            text:
                `Nursing & midwifery students in Ghana (Level 100 to 400) — make semester revision, care plans, OSCEs & exam prep way easier with NursifyGH! 🩺📚 Built for RGN, RM, RPN, CHN, NAC & NAP.\n\n` +
                `Try it free with my link: ${referralLink}\n` +
                `Referral Code: ${stats.referral_code}\n\n` +
                `#NursifyGH #NursingGhana #MidwiferyGhana #GhanaNursingStudents #NursingSchoolGH #StudyTokGH`,
        },
        ward_mates: {
            label: "Ward & Clinical Rotation Mates",
            badge: "Best for Hospital / Clinical Groups",
            text:
                `Hey ward mates! If you need quick NANDA care plans, drug dosage calculations, OSCE procedure checklists, clinical logbook ideas, or semester past questions (Level 100–400 across RGN, RM, RPN, CHN, NAC & NAP), check out NursifyGH:\n\n` +
                `${referralLink}\n` +
                `Use code *${stats.referral_code}* when signing up to test it free!`,
        },
        friend_dm: {
            label: "1-on-1 Friend / Roommate Invite",
            badge: "Best for Direct Chat",
            text:
                `Hey! Have you tried NursifyGH yet? It covers Level 100, 200, 300 & 400 courses, past questions, NANDA care plans, OSCE checklists, and an AI Tutor where you can snap any question photo for instant step-by-step answers. Register with my link so we can revise together:\n` +
                `${referralLink} (Code: *${stats.referral_code}*)`,
        },
    }

    const activePromo = promoMessages[promoPreset]

    const navTabs: Array<{ key: AmbassadorTab; label: string; count?: number }> = [
        { key: "overview", label: "Overview & Link" },
        { key: "promo", label: "Promo Kit (All Levels)" },
        { key: "referrals", label: "My Referrals", count: stats.total_referrals },
        { key: "guide", label: "Rules & Guide" },
    ]

    return (
        <AppShell>
            <div className="max-w-5xl mx-auto space-y-5 pb-12 px-4 pt-5">

                {/* Compact Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                        <p className="text-xs font-bold text-brand-700 uppercase tracking-wider">Ambassador Passive Income Hub · GHS 5.00 / Paid Student</p>
                        <h1 className="text-2xl sm:text-3xl font-extrabold text-on-surface mt-0.5">Referral &amp; Payout Dashboard</h1>
                    </div>
                    <div className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 font-bold text-xs sm:text-sm self-start sm:self-auto ${badge.color}`}>
                        <span>🏆</span> {badge.title}
                    </div>
                </div>

                {/* Quick Menu Tabs — eliminates long scrolling */}
                <div className="sticky top-14 z-20 -mx-4 px-4 py-2 bg-surface/95 backdrop-blur border-b border-border">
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
                                            ? "bg-brand-800 text-white shadow-sm"
                                            : "bg-white border border-border text-slate-700 hover:bg-surface-subtle"
                                    }`}
                                >
                                    <span>{t.label}</span>
                                    {typeof t.count === "number" && (
                                        <span className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${isActive ? "bg-white/20 text-white" : "bg-slate-100 text-slate-700"}`}>
                                            {t.count}
                                        </span>
                                    )}
                                </button>
                            )
                        })}
                    </div>
                </div>

                {/* TAB 1: OVERVIEW & LINK */}
                {activeTab === "overview" && (
                    <div className="space-y-5">
                        {/* Unique Referral Link & Code Card */}
                        <div className="rounded-2xl bg-gradient-to-r from-brand-900 via-brand-800 to-brand-900 p-5 sm:p-7 text-white shadow-xl relative overflow-hidden">
                            <div className="absolute -top-20 -right-20 h-64 w-64 rounded-full bg-brand-500/10 blur-3xl" />

                            <div className="relative z-10 space-y-4">
                                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                                    <div>
                                        <p className="text-xs font-bold text-brand-200 uppercase tracking-widest">Your Personal Referral Code</p>
                                        <div className="mt-2 flex flex-wrap items-center gap-2.5">
                                            <code className="text-2xl sm:text-3xl font-black tracking-tight text-white bg-white/10 px-4 py-1.5 rounded-xl border border-white/20">
                                                {stats.referral_code}
                                            </code>
                                            <button
                                                onClick={() => copyText(stats.referral_code, () => {
                                                    setCopiedCode(true)
                                                    setTimeout(() => setCopiedCode(false), 2000)
                                                }, "Referral code copied!")}
                                                className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-xs sm:text-sm font-semibold transition-all shrink-0 ${copiedCode ? "bg-green-500 text-white" : "bg-white/15 hover:bg-white/25 text-white border border-white/20"}`}
                                            >
                                                {copiedCode ? "Code Copied!" : "Copy Code"}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="flex flex-wrap gap-2 shrink-0">
                                        <button
                                            onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(promoMessages.all_levels.text)}`, "_blank")}
                                            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#25D366] hover:bg-[#20bd5a] px-4 py-2.5 text-xs sm:text-sm font-bold text-white transition-all shadow-lg"
                                        >
                                            Share on WhatsApp ↗
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setActiveTab("promo")}
                                            className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-white/15 hover:bg-white/25 border border-white/25 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-white transition-all"
                                        >
                                            More Post Captions →
                                        </button>
                                    </div>
                                </div>

                                <div className="pt-3.5 border-t border-white/15">
                                    <p className="text-[11px] font-bold text-brand-200 uppercase tracking-wider mb-1.5">
                                        Unique Registration Link (Works for Level 100, 200, 300 &amp; 400)
                                    </p>
                                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                                        <input
                                            type="text"
                                            readOnly
                                            value={referralLink}
                                            className="flex-1 rounded-xl bg-black/25 border border-white/20 px-3.5 py-2 text-xs sm:text-sm text-brand-100 font-mono focus:outline-none"
                                        />
                                        <button
                                            onClick={() => copyText(referralLink, () => {
                                                setCopiedLink(true)
                                                setTimeout(() => setCopiedLink(false), 2000)
                                            }, "Unique referral link copied!")}
                                            className={`rounded-xl px-4 py-2 text-xs sm:text-sm font-bold transition-all shrink-0 ${copiedLink ? "bg-green-500 text-white" : "bg-amber-400 hover:bg-amber-300 text-slate-950"}`}
                                        >
                                            {copiedLink ? "Link Copied!" : "Copy Referral Link"}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Stats Cards */}
                        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
                            <StatCard label="Total Earned (₵5/Paid)" value={`GHS ${totalEarned.toFixed(2)}`} accent="brand" />
                            <StatCard label="Cleared (Ready)" value={`GHS ${clearedAmount.toFixed(2)}`} accent="green" />
                            <StatCard label="In 3-Day Hold" value={`GHS ${pending.toFixed(2)}`} accent="amber" />
                            <StatCard label="Paid Out (MoMo)" value={`GHS ${paidOut.toFixed(2)}`} accent="slate" />
                        </div>

                        {/* Quick Summary Strip + Payment Rule Note */}
                        <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div className="text-xs sm:text-sm text-amber-950">
                                <strong>Rule reminder:</strong> Referred students must complete their <strong>GHS 30 Semester Pass payment</strong> before your <strong>GHS 5.00</strong> commission is credited.
                            </div>
                            <button
                                type="button"
                                onClick={() => setActiveTab("guide")}
                                className="shrink-0 text-xs font-extrabold text-brand-800 hover:underline self-start sm:self-center"
                            >
                                Read Full Rules →
                            </button>
                        </div>

                        {/* Payout Eligibility & Progress */}
                        <div className={`rounded-xl border p-5 shadow-sm ${stats.can_cash_out ? "border-green-300 bg-green-50" : "border-border bg-white"}`}>
                            {stats.can_cash_out ? (
                                <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                                    <div>
                                        <h3 className="text-base sm:text-lg font-bold text-green-900">
                                            Cleared balance ready for Mobile Money payout!
                                        </h3>
                                        <p className="text-xs sm:text-sm text-green-800 mt-1">
                                            GHS {clearedAmount.toFixed(2)} has cleared the 3-day hold (minimum payout is GHS {minPayout.toFixed(2)}).
                                        </p>
                                        {payoutRequested && (
                                            <p className="text-xs text-green-900 font-semibold mt-2 bg-green-200/70 inline-block px-3 py-1 rounded">
                                                Payout noted for MoMo ({user?.phone_number || "profile phone"}) — admin will send your MoMo and mark paid out.
                                            </p>
                                        )}
                                    </div>
                                    <button
                                        onClick={() => {
                                            setPayoutRequested(true)
                                            showToast(`Payout request noted for GHS ${clearedAmount.toFixed(2)}`)
                                        }}
                                        className="shrink-0 rounded-xl bg-green-600 hover:bg-green-700 px-5 py-2.5 text-sm font-bold text-white transition-colors shadow-sm"
                                    >
                                        {payoutRequested ? "Payout Noted ✓" : "Request MoMo Payout"}
                                    </button>
                                </div>
                            ) : (
                                <>
                                    <div className="flex items-center justify-between mb-2">
                                        <p className="text-xs sm:text-sm font-bold text-on-surface">Cleared Payout Threshold (GHS 10.00 = 2 Paid Referrals)</p>
                                        <p className="text-xs font-bold text-brand-700">GHS {clearedAmount.toFixed(2)} / GHS {minPayout.toFixed(2)}</p>
                                    </div>
                                    <div className="h-3 w-full bg-surface-subtle rounded-full overflow-hidden">
                                        <div className="h-full bg-brand-600 rounded-full transition-all duration-700 ease-out" style={{ width: `${progressToPayout}%` }} />
                                    </div>
                                    <div className="flex flex-wrap justify-between items-center gap-2 mt-2">
                                        <p className="text-xs text-brand-700 font-medium">
                                            {amountNeeded > 0
                                                ? `Earn GHS ${amountNeeded.toFixed(2)} more in cleared commissions to unlock Mobile Money cashout.`
                                                : "Your commissions are currently completing the 3-day clearance hold."}
                                        </p>
                                        {stats.next_payout_date && pending > 0 && (
                                            <p className="text-xs text-on-surface-muted">
                                                Next hold clears: <strong>{new Date(stats.next_payout_date).toLocaleDateString("en-GB", { day: "numeric", month: "short" })}</strong>
                                            </p>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                {/* TAB 2: PROMO KIT (ALL LEVELS) & CALCULATOR */}
                {activeTab === "promo" && (
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                        <div className="rounded-2xl border border-border bg-white p-5 sm:p-6 shadow-sm space-y-3.5">
                            <div>
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-purple-700">1-Tap Promotion Toolkit (Levels 100–400)</span>
                                <h2 className="text-base sm:text-lg font-bold text-on-surface mt-0.5">Choose a Message With Your Link</h2>
                                <p className="text-xs text-on-surface-muted mt-0.5">
                                    Tailored for Level 100, 200, 300 &amp; 400 students across semester exams, OSCEs, ward clinicals &amp; licensure:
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
                                                ? "bg-brand-800 text-white"
                                                : "bg-surface-subtle text-slate-700 hover:bg-slate-200"
                                        }`}
                                    >
                                        {promoMessages[k].label}
                                    </button>
                                ))}
                            </div>

                            <div className="text-[11px] font-semibold text-brand-700">{activePromo.badge}</div>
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
                                    className="rounded-xl bg-brand-800 hover:bg-brand-900 px-4 py-2.5 text-xs font-bold text-white"
                                >
                                    {copiedCaption === promoPreset ? "Copied Message ✓" : "Copy Selected Message"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(activePromo.text)}`, "_blank")}
                                    className="rounded-xl bg-[#25D366] hover:bg-[#20bd5a] px-4 py-2.5 text-xs font-bold text-white"
                                >
                                    Send via WhatsApp ↗
                                </button>
                            </div>
                        </div>

                        <div className="rounded-2xl border border-border bg-white p-5 sm:p-6 shadow-sm space-y-4">
                            <div>
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-700">Passive Income Calculator</span>
                                <h2 className="text-base sm:text-lg font-bold text-on-surface mt-0.5">See How Much You Can Earn</h2>
                                <p className="text-xs text-on-surface-muted mt-1">
                                    Slide to estimate your passive income at <strong>GHS 5.00 per paid student</strong> across Levels 100–400:
                                </p>
                            </div>
                            <div className="space-y-2">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="font-semibold text-slate-700">Paid Students Referred:</span>
                                    <span className="font-extrabold text-brand-800 text-base">{simReferrals} students</span>
                                </div>
                                <input
                                    type="range"
                                    min={2}
                                    max={60}
                                    step={1}
                                    value={simReferrals}
                                    onChange={(e) => setSimReferrals(Number(e.target.value))}
                                    className="w-full accent-brand-700 cursor-pointer"
                                />
                                <div className="flex justify-between text-[11px] text-slate-500">
                                    <span>2 mates (GHS 10)</span>
                                    <span>15 mates (GHS 75)</span>
                                    <span>30 mates (GHS 150)</span>
                                    <span>60 mates (GHS 300)</span>
                                </div>
                            </div>
                            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-4 flex items-center justify-between">
                                <div>
                                    <div className="text-xs font-semibold text-emerald-800">Estimated Passive Earnings</div>
                                    <div className="text-xs text-emerald-700 mt-0.5">{simReferrals} × GHS 5.00 per paid subscription</div>
                                </div>
                                <div className="text-2xl font-black text-emerald-900">
                                    GHS {(simReferrals * COMMISSION_PER_PAID_REFERRAL).toFixed(2)}
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* TAB 3: MY REFERRALS */}
                {activeTab === "referrals" && (
                    <div className="rounded-2xl border border-border bg-white shadow-sm overflow-hidden">
                        <div className="border-b border-border px-5 py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base font-bold text-on-surface">Referred Students &amp; Commission Status</h2>
                                <p className="text-xs text-on-surface-muted mt-0.5">
                                    Total signups: <strong>{stats.total_referrals}</strong> · Paid: <strong className="text-emerald-700">{stats.confirmed_referrals}</strong> · Awaiting payment: <strong className="text-amber-700">{stats.pending_referrals}</strong>
                                </p>
                            </div>
                            <div className="flex flex-wrap items-center gap-2">
                                <input
                                    type="text"
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    placeholder="Search student name/email..."
                                    className="rounded-lg border border-border px-3 py-1.5 text-xs focus:outline-none focus:border-brand-500"
                                />
                                {(["ALL", "CONFIRMED", "PENDING"] as ReferralFilter[]).map((tab) => (
                                    <button
                                        key={tab}
                                        onClick={() => setFilter(tab)}
                                        className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${filter === tab ? "bg-brand-700 text-white" : "bg-surface-subtle text-on-surface-muted hover:text-on-surface"}`}
                                    >
                                        {tab === "ALL" ? "All" : tab === "CONFIRMED" ? "Paid (₵5)" : "Awaiting Payment"}
                                    </button>
                                ))}
                            </div>
                        </div>

                        {filteredReferrals.length === 0 ? (
                            <div className="p-10 text-center space-y-2">
                                <p className="text-sm font-semibold text-on-surface">No matching referrals yet</p>
                                <p className="text-xs text-on-surface-muted">Share your referral link with Level 100–400 mates to track signups and GHS 5.00 commissions here.</p>
                            </div>
                        ) : (
                            <div className="divide-y divide-border">
                                {filteredReferrals.map((r, i) => {
                                    const isConfirmed = r.status === "CONFIRMED"
                                    const earnedAmt = parseFloat(r.amount || "0")
                                    return (
                                        <div key={`${r.referred_email}-${i}`} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-3.5 hover:bg-surface-subtle/40 transition-colors">
                                            <div className="flex items-center gap-3 min-w-0">
                                                <div className={`h-9 w-9 rounded-full flex items-center justify-center font-bold text-sm shrink-0 ${isConfirmed ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}>
                                                    {r.referred_email.charAt(0).toUpperCase()}
                                                </div>
                                                <div className="min-w-0">
                                                    <p className="text-sm font-semibold text-on-surface truncate">
                                                        {r.full_name ? `${r.full_name} (${r.referred_email})` : r.referred_email}
                                                    </p>
                                                    <p className="text-xs text-on-surface-muted mt-0.5">
                                                        Joined {new Date(r.date).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" })}
                                                        {" · "}
                                                        {isConfirmed ? (
                                                            <span className="font-bold text-emerald-700">Subscription Paid ✓</span>
                                                        ) : (
                                                            <span className="font-semibold text-amber-700">Free Trial / Awaiting Payment</span>
                                                        )}
                                                    </p>
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-3 shrink-0 self-end sm:self-center">
                                                {isConfirmed ? (
                                                    <>
                                                        <span className="text-sm font-extrabold text-emerald-700">+ GHS {earnedAmt.toFixed(2)}</span>
                                                        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${r.is_paid_out ? "bg-green-100 text-green-800" : "bg-amber-100 text-amber-800"}`}>
                                                            {r.is_paid_out ? "Paid Out" : "Credited"}
                                                        </span>
                                                    </>
                                                ) : (
                                                    <span className="inline-flex items-center rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                                                        GHS 0.00 (Unlocks when friend pays)
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                        )}
                    </div>
                )}

                {/* TAB 4: RULES & GUIDE */}
                {activeTab === "guide" && (
                    <div className="rounded-2xl border border-border bg-white p-5 sm:p-7 shadow-sm space-y-5">
                        <div>
                            <span className="text-[11px] font-extrabold uppercase tracking-wider text-brand-700">Official Ambassador Guidelines</span>
                            <h3 className="text-lg font-bold text-on-surface mt-0.5">Everything You Need to Know Before &amp; After Referring</h3>
                        </div>

                        <div className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-xs sm:text-sm text-amber-950 leading-relaxed">
                            <p className="font-extrabold">Core Rule: Payment Comes Before Commission</p>
                            <p className="mt-1">
                                When someone registers using your link or code, they start on a free trial and show as <strong>Awaiting Payment (GHS 0.00)</strong>. Once they subscribe and complete their <strong>GHS 30 Semester Pass payment</strong>, <strong>GHS 5.00</strong> is credited to your balance automatically.
                            </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs sm:text-sm">
                            <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
                                <h4 className="font-bold text-emerald-950">✓ What Qualifies You for GHS 5.00</h4>
                                <ul className="space-y-1.5 text-emerald-900">
                                    <li>• Your friend registers using your personal link (<code className="font-mono text-[11px]">?ref={stats.referral_code}</code>) or enters your code <strong className="font-mono">{stats.referral_code}</strong> during signup.</li>
                                    <li>• Works for students across <strong>Level 100, Level 200, Level 300, and Level 400</strong> in <strong>RGN, RM, RPN, CHN, NAC, and NAP</strong>.</li>
                                    <li>• They complete their <strong>GHS 30 Semester Pass payment</strong>.</li>
                                    <li>• Unlimited referrals—the more classmates who subscribe, the more you earn.</li>
                                </ul>
                            </div>

                            <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-4 space-y-2">
                                <h4 className="font-bold text-rose-950">! Important Rules &amp; Payout Terms</h4>
                                <ul className="space-y-1.5 text-rose-900">
                                    <li>• <strong>No commission for unpaid trials:</strong> Free signups alone stay at GHS 0.00 until the student subscribes.</li>
                                    <li>• <strong>No self-referrals:</strong> Duplicate accounts created for yourself do not qualify.</li>
                                    <li>• <strong>3-day clearance hold:</strong> Each GHS 5.00 commission clears 3 days after payment confirmation.</li>
                                    <li>• <strong>MoMo cashout threshold:</strong> Save your active Mobile Money number on your Profile page; withdraw once cleared balance reaches <strong>GHS 10.00</strong>.</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                )}
            </div>

            {toast && (
                <div className={`fixed top-6 right-6 z-[60] rounded-lg px-4 py-3 shadow-xl text-sm font-medium text-white ${toast.type === "success" ? "bg-brand-700" : "bg-red-600"}`}>
                    {toast.message}
                </div>
            )}
        </AppShell>
    )
}

function StatCard({ label, value, accent }: { label: string; value: string; accent: "brand" | "green" | "amber" | "slate" }) {
    const accentClasses = {
        brand: "text-brand-700",
        green: "text-green-700",
        amber: "text-amber-700",
        slate: "text-on-surface",
    } as const
    return (
        <div className="rounded-xl border border-border bg-white p-4 sm:p-5 shadow-sm">
            <p className="text-[11px] font-semibold text-on-surface-muted uppercase tracking-wider">{label}</p>
            <p className={`mt-1.5 text-xl sm:text-2xl font-black ${accentClasses[accent]}`}>{value}</p>
        </div>
    )
}
