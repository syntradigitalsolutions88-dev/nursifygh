import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"

import AppShell from "../components/shell/AppShell"
import Alert from "../components/ui/Alert"
import Button from "../components/ui/Button"
import { useAuth } from "../contexts/AuthContext"
import { isAlliedHealthProgram } from "../types/api"
import {
    PLAN_OPTIONS,
    getManualPaymentInfo,
    initiateManualPayment,
    initiatePaystackCheckout,
    redeemGiftCode,
    submitManualPayment,
    type PlanTierCode,
} from "../api/payments"

type NetworkKey = "mtn" | "telecel" | "at"

const NETWORKS: Record<
    NetworkKey,
    {
        name: string
        short: string
        ussd: string
        telHref: string
        dotColor: string
        steps: string[]
    }
> = {
    mtn: {
        name: "MTN MoMo",
        short: "MTN",
        ussd: "*170#",
        telHref: "tel:*170%23",
        dotColor: "bg-amber-400",
        steps: [
            "Dial *170# or open the MTN MoMo App",
            "Choose 1 (Transfer Money) → 1 (MoMo User)",
            "Enter the MoMo number above and selected plan amount",
            "Use your NursifyGH email as Reference and approve",
        ],
    },
    telecel: {
        name: "Telecel Cash",
        short: "Telecel",
        ussd: "*110#",
        telHref: "tel:*110%23",
        dotColor: "bg-rose-500",
        steps: [
            "Dial *110# or open the Telecel Play App",
            "Select 1 (Send Money) → Other Networks (MTN)",
            "Enter the MoMo number above and selected plan amount",
            "Enter your NursifyGH email as Reference and confirm",
        ],
    },
    at: {
        name: "AT Money",
        short: "AT",
        ussd: "*110#",
        telHref: "tel:*110%23",
        dotColor: "bg-sky-500",
        steps: [
            "Dial *110# on your AT line",
            "Select Send Money → Other Networks (MTN)",
            "Enter the MoMo number above and selected plan amount",
            "Add your NursifyGH email as Reference and confirm",
        ],
    },
}

const ALLIED_INCLUDED_FEATURES = [
    {
        title: "Allied Health Past & Scenario Questions",
        detail: "Question banks and study drills across HIM, DCE, HP, NUT, MLS, CMH, and PA with clear rationales.",
        icon: (
            <svg className="h-5 w-5 text-brand-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
        ),
    },
    {
        title: "Timed CBT Mock Exams & Weak-Topic Rescue",
        detail: "Practice timed exam blocks and sharpen weak course topics with targeted revision.",
        icon: (
            <svg className="h-5 w-5 text-brand-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        ),
    },
    {
        title: "Assignment Studio (.DOCX / .PPTX / PDF)",
        detail: "Generate school-compliant cover pages, structured reports, essays, and slide decks.",
        icon: (
            <svg className="h-5 w-5 text-brand-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2m-6 9l2 2 4-4" />
            </svg>
        ),
    },
    {
        title: "Snap-to-Study-Pack + AI Study Tutor",
        detail: "Turn lecture slides, photos, or notes into MCQs, flashcards, and step-by-step explanations.",
        icon: (
            <svg className="h-5 w-5 text-brand-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
        ),
    },
    {
        title: "Calculator Lab, Reference Atlas & Practicum Logbook",
        detail: "Use offline calculators, reference tools, study audio, and attachment logs across levels.",
        icon: (
            <svg className="h-5 w-5 text-brand-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
        ),
    },
]

const INCLUDED_FEATURES = [
    {
        title: "123,500+ N&MC, AHPC & MDC Questions",
        detail: "Full question banks across all 13 N&MC, AHPC & MDC programmes (Levels 100–600) with clinical rationales.",
        icon: (
            <svg className="h-5 w-5 text-brand-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
        ),
    },
    {
        title: "60-Minute Timed CBT Mocks",
        detail: "Simulate real N&MC, AHPC CBE, or MDC licentiate timing with Weak-Topic Rescue.",
        icon: (
            <svg className="h-5 w-5 text-brand-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        ),
    },
    {
        title: "Assignment Studio (.DOCX / .PPTX / PDF)",
        detail: "Generate school-compliant cover pages, essays, care plans, reports, and slide decks.",
        icon: (
            <svg className="h-5 w-5 text-brand-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2m-6 9l2 2 4-4" />
            </svg>
        ),
    },
    {
        title: "Snap-to-Study-Pack + Examiner X-Ray",
        detail: "Turn lecture slides or handwritten notes into MCQs, flashcards, and STG trap alerts.",
        icon: (
            <svg className="h-5 w-5 text-brand-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            </svg>
        ),
    },
    {
        title: "24/7 Track-Aware AI Tutor & Viva",
        detail: "Tailored explanations, Photo Solver & Voice Oral Viva matched to your exact programme.",
        icon: (
            <svg className="h-5 w-5 text-brand-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 10h.01M12 10h.01M16 10h.01M9 16H5a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v8a2 2 0 01-2 2h-5l-5 5v-5z" />
            </svg>
        ),
    },
    {
        title: "Practical Labs & Study Audio",
        detail: "Access OSCE/Logbook, Allied Health Lab (/allied-lab), and hands-free study audio.",
        icon: (
            <svg className="h-5 w-5 text-brand-700" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
            </svg>
        ),
    },
]

const FAQS = [
    {
        q: "How fast does Paystack MoMo or Card activate my pass?",
        a: "Instantly. Once you approve the MTN MoMo, Telecel Cash, AT Money, or Visa/Mastercard prompt on Paystack, your account upgrades automatically within seconds.",
    },
    {
        q: "What happens if I already have active trial or pass days?",
        a: "Your days stack automatically. Buying a 7-Day Sprint (+7d), 30-Day Pass (+30d), or Semester Pass (+120d) adds directly onto your current expiry date so you lose nothing.",
    },
    {
        q: "What is the Bless-a-Friend Gift Code on the GHS 80 Semester Pass?",
        a: "When you activate the 120-Day Semester Pass (GHS 80), you automatically receive a free 7-day Pro gift code (BLESS-XXXXXX) on your dashboard to share with a classmate.",
    },
    {
        q: "Can I still pay via direct MoMo transfer without Paystack?",
        a: "Yes. Expand the Manual Mobile Money Transfer option below to send directly to our MoMo number and submit your 10-11 digit Transaction ID for verification.",
    },
]

export default function SubscribePage() {
    const { user, refreshUser } = useAuth()
    const queryClient = useQueryClient()

    const { data: info } = useQuery({
        queryKey: ["manual-payment-info"],
        queryFn: getManualPaymentInfo,
        enabled: !!user,
        refetchInterval: (query) => (query.state.data?.pending ? 10000 : false),
    })

    useEffect(() => {
        if (!info?.pending) return
        const id = setInterval(() => {
            refreshUser()
            queryClient.invalidateQueries({ queryKey: ["subscription-status"] })
        }, 10000)
        return () => clearInterval(id)
    }, [info?.pending, refreshUser, queryClient])

    const [selectedTier, setSelectedTier] = useState<PlanTierCode>("SEMESTER_120")
    const [paystackLoading, setPaystackLoading] = useState(false)
    const [paystackError, setPaystackError] = useState<string | null>(null)
    const [showManualMomo, setShowManualMomo] = useState(false)

    const [giftCode, setGiftCode] = useState("")
    const [giftLoading, setGiftLoading] = useState(false)
    const [giftMsg, setGiftMsg] = useState<string | null>(null)
    const [giftError, setGiftError] = useState<string | null>(null)

    const [step, setStep] = useState<"instructions" | "submit">("instructions")
    const [selectedNetwork, setSelectedNetwork] = useState<NetworkKey>("mtn")
    const [manualReference, setManualReference] = useState("")
    const [manualNote, setManualNote] = useState("")
    const [error, setError] = useState<string | null>(null)
    const [txnRef, setTxnRef] = useState<string | null>(null)
    const [copiedField, setCopiedField] = useState<"number" | "email" | null>(null)
    const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0)
    const [copiedSummary, setCopiedSummary] = useState(false)
    const [checkingStatus, setCheckingStatus] = useState(false)

    const initiateMutation = useMutation({
        mutationFn: () => initiateManualPayment(selectedTier),
        onSuccess: (txn) => {
            setTxnRef(txn.reference)
            setStep("submit")
        },
        onError: () => setError("Failed to start manual payment. Please try again."),
    })

    const submitMutation = useMutation({
        mutationFn: submitManualPayment,
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: ["manual-payment-info"] })
            queryClient.invalidateQueries({ queryKey: ["me"] })
            window.scrollTo({ top: 0, behavior: "smooth" })
        },
        onError: () => setError("Failed to submit payment reference. Please try again."),
    })

    const copyText = (value: string, field: "number" | "email") => {
        navigator.clipboard.writeText(value)
        setCopiedField(field)
        setTimeout(() => setCopiedField(null), 2000)
    }

    if (!user) return null

    const activePlan = PLAN_OPTIONS.find((p) => p.code === selectedTier) || PLAN_OPTIONS[2]
    const momoNumber = info?.momo_number || "0556025785"
    const momoName = info?.momo_name || "NursifyGH"
    const activeNet = NETWORKS[selectedNetwork]

    const studentProfile = user as typeof user & {
        full_name?: string
        phone_number?: string
        program?: string
        level?: number | null
    }

    async function handlePaystackCheckout() {
        setPaystackError(null)
        setPaystackLoading(true)
        try {
            const res = await initiatePaystackCheckout({
                plan_tier: selectedTier,
                callback_url: `${window.location.origin}/checkout/callback`,
            })
            if (!res.authorization_url) {
                throw new Error("Paystack checkout URL was not returned. Try Manual MoMo Transfer below.")
            }
            window.location.href = res.authorization_url
        } catch (err: unknown) {
            const detail =
                (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
                (err instanceof Error ? err.message : "Could not start Paystack checkout.")
            setPaystackError(detail)
            setPaystackLoading(false)
        }
    }

    async function handleRedeemGift() {
        if (!giftCode.trim()) return
        setGiftError(null)
        setGiftMsg(null)
        setGiftLoading(true)
        try {
            const res = await redeemGiftCode(giftCode.trim())
            setGiftMsg(res.detail)
            setGiftCode("")
            await Promise.all([
                refreshUser(),
                queryClient.invalidateQueries({ queryKey: ["subscription-status"] }),
            ])
        } catch (err: unknown) {
            const detail =
                (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
                "Invalid or already redeemed gift code."
            setGiftError(detail)
        } finally {
            setGiftLoading(false)
        }
    }

    function buildStudentWaVerifyMessage(refId?: string, senderNote?: string): string {
        const lines = [
            `Hello NursifyGH! I have paid GHS ${activePlan.priceGhs} for my ${activePlan.shortName} (${activePlan.durationDays} days).`,
            studentProfile.full_name ? `• Name: ${studentProfile.full_name}` : "",
            `• Email: ${studentProfile.email}`,
            studentProfile.phone_number ? `• Phone: ${studentProfile.phone_number}` : "",
            studentProfile.program
                ? `• Programme: ${studentProfile.program}${studentProfile.level ? ` (L${studentProfile.level})` : ""}`
                : "",
            refId ? `• Transaction ID: ${refId}` : "",
            senderNote ? `• Sender / Network: ${senderNote}` : "",
            "Please verify and activate my account. Thank you!",
        ].filter(Boolean)
        return lines.join("\n")
    }

    function buildStudentWaVerifyUrl(refId?: string, senderNote?: string): string {
        return `https://wa.me/233556025786?text=${encodeURIComponent(buildStudentWaVerifyMessage(refId, senderNote))}`
    }

    if (info?.pending) {
        const waConfirmUrl = buildStudentWaVerifyUrl(info.pending.manual_reference)
        return (
            <AppShell>
                <div className="max-w-xl mx-auto space-y-5">
                    <div className="rounded-2xl border border-amber-300 bg-white p-6 sm:p-8 shadow-sm">
                        <div className="text-center">
                            <div className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-amber-50 text-amber-700 mb-3">
                                <svg className="h-7 w-7" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                                </svg>
                            </div>
                            <span className="inline-block rounded-full bg-amber-100 px-3 py-0.5 text-xs font-semibold text-amber-900">
                                Pending Verification
                            </span>
                            <h1 className="mt-2 text-xl sm:text-2xl font-bold text-gray-900">
                                Payment submitted
                            </h1>
                            <p className="mt-1.5 text-sm text-gray-600 max-w-md mx-auto">
                                We received your Transaction ID{" "}
                                <strong className="font-mono text-gray-900">{info.pending.manual_reference}</strong>. Your Pro pass will activate shortly.
                            </p>
                        </div>

                        <div className="mt-6 rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-2.5 text-xs">
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white font-bold">✓</span>
                                <span className="text-gray-800">Reference logged for <strong>{user.email}</strong></span>
                            </div>
                            <div className="flex items-center gap-2.5">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-amber-500 text-white font-bold">2</span>
                                <span className="text-gray-800">Confirming MoMo receipt (usually 15-60 mins)</span>
                            </div>
                            <div className="flex items-center gap-2.5 text-gray-500">
                                <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-gray-200 text-gray-700 font-bold">3</span>
                                <span>Pro Pass activates automatically</span>
                            </div>
                        </div>

                        <div className="mt-6 flex flex-col sm:flex-row gap-2.5">
                            <a
                                href={waConfirmUrl}
                                target="_blank"
                                rel="noreferrer"
                                className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors"
                            >
                                Send Reference on WhatsApp →
                            </a>
                            <button
                                type="button"
                                disabled={checkingStatus}
                                onClick={async () => {
                                    setCheckingStatus(true)
                                    try {
                                        await Promise.all([
                                            refreshUser(),
                                            queryClient.invalidateQueries({ queryKey: ["manual-payment-info"] }),
                                            queryClient.invalidateQueries({ queryKey: ["subscription-status"] }),
                                        ])
                                    } finally {
                                        setCheckingStatus(false)
                                    }
                                }}
                                className="inline-flex items-center justify-center rounded-xl border border-brand-300 bg-brand-50 hover:bg-brand-100 px-4 py-2.5 text-xs sm:text-sm font-semibold text-brand-900 transition-colors disabled:opacity-60"
                            >
                                {checkingStatus ? "Checking…" : "Check Activation"}
                            </button>
                            <button
                                type="button"
                                onClick={() => {
                                    navigator.clipboard.writeText(buildStudentWaVerifyMessage(info.pending?.manual_reference))
                                    setCopiedSummary(true)
                                    setTimeout(() => setCopiedSummary(false), 2000)
                                }}
                                className="inline-flex items-center justify-center rounded-xl border border-gray-300 bg-white hover:bg-gray-50 px-3.5 py-2.5 text-xs sm:text-sm font-semibold text-gray-700 transition-colors"
                            >
                                {copiedSummary ? "Copied!" : "Copy Details"}
                            </button>
                        </div>
                        <div className="mt-3 text-center">
                            <Link to="/" className="text-xs font-semibold text-gray-500 hover:text-gray-900">
                                ← Back to Dashboard
                            </Link>
                        </div>
                    </div>
                </div>
            </AppShell>
        )
    }

    const baseTime =
        user.subscription_expires_at && new Date(user.subscription_expires_at).getTime() > Date.now()
            ? new Date(user.subscription_expires_at).getTime()
            : Date.now()
    const newExpiryDate = new Date(baseTime + activePlan.durationDays * 24 * 60 * 60 * 1000)

    return (
        <AppShell>
            <div className="max-w-6xl mx-auto space-y-6 pb-12">
                {/* Active Subscription Status Banner (if active, shows current expiry & allows stacking) */}
                {user.has_active_subscription && user.has_paid && (
                    <div className="rounded-2xl border border-emerald-300 bg-emerald-50/80 p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                            <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white font-black">
                                ✓
                            </span>
                            <div>
                                <p className="text-sm font-extrabold text-emerald-950">
                                    Your NursifyGH Pro Pass is Active
                                </p>
                                <p className="text-xs text-emerald-800 mt-0.5">
                                    Active until{" "}
                                    <strong>
                                        {user.subscription_expires_at
                                            ? new Date(user.subscription_expires_at).toLocaleDateString("en-GB", {
                                                  day: "numeric",
                                                  month: "long",
                                                  year: "numeric",
                                              })
                                            : "Active"}
                                    </strong>
                                    . Any pass you buy below stacks extra days onto your expiry date.
                                </p>
                            </div>
                        </div>
                        <Link
                            to="/"
                            className="rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs font-extrabold text-white"
                        >
                            Back to Dashboard →
                        </Link>
                    </div>
                )}

                {/* Hero & 3-Tier Paystack MoMo / Card Selector */}
                <div className="rounded-3xl border border-slate-200 bg-white p-5 sm:p-7 shadow-sm space-y-6">
                    <div className="flex flex-wrap items-start justify-between gap-3 border-b border-slate-100 pb-4">
                        <div>
                            <div>
                            <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-3 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-teal-800">
                                {user?.program && isAlliedHealthProgram(user.program) && !(user?.is_staff || user?.is_superuser)
                                    ? "NursifyGH Pro · Allied Health (AHPC) & PA (MDC)"
                                    : "NursifyGH Pro · 13 Programmes (N&MC · AHPC · MDC)"}
                            </span>
                            <h1 className="mt-2 text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                                One pass built for Nursing, Midwifery, Allied Health &amp; PA students.
                            </h1>
                            <p className="mt-1.5 text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                                Unlock exam-ready MCQs, AI tutoring, Voice Oral Viva, Assignment Studio, and practical labs tailored directly to your exact council and level (Levels 100–600).
                            </p>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-1">
                            <div className="rounded-xl border border-teal-200/80 bg-teal-50/50 p-4">
                                <p className="text-xs font-extrabold uppercase tracking-wider text-teal-800">
                                    Nursing &amp; Midwifery · N&amp;MC
                                </p>
                                <p className="mt-1.5 text-sm font-bold text-slate-900">
                                    RGN · RM · RPN · CHN · NAC · NAP
                                </p>
                                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                                    123,500+ MCQs, NANDA-I Care Plans, 10-min OSCE Timer, WHO Partograph &amp; Drug Lab.
                                </p>
                            </div>

                            <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/50 p-4">
                                <p className="text-xs font-extrabold uppercase tracking-wider text-indigo-800">
                                    Allied Health · AHPC
                                </p>
                                <p className="mt-1.5 text-sm font-bold text-slate-900">
                                    HIM · DCE · HP · NUT · MLS · CMH
                                </p>
                                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                                    CBE 4-option MCQs, Allied Health Lab, DHIMS2/IDSR/QC tools &amp; tailored AI Tutor.
                                </p>
                            </div>

                            <div className="rounded-xl border border-amber-200/80 bg-amber-50/50 p-4">
                                <p className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
                                    Physician Assistant · MDC
                                </p>
                                <p className="mt-1.5 text-sm font-bold text-slate-900">
                                    PA Clinical Track (Act 857 Part Two)
                                </p>
                                <p className="mt-1.5 text-xs text-slate-600 leading-relaxed">
                                    Clinical vignettes, differentials, GHS STG management plans, Viva &amp; case studies.
                                </p>
                            </div>
                        </div>
                    </div>
                        {user.subscription_expires_at && new Date(user.subscription_expires_at).getTime() > Date.now() && (
                            <div className="rounded-xl bg-teal-50 border border-teal-200 px-4 py-2.5 text-sm text-teal-900">
                                <strong>Stacking active:</strong> extends access to{" "}
                                <strong>
                                    {newExpiryDate.toLocaleDateString("en-GB", {
                                        day: "numeric",
                                        month: "short",
                                        year: "numeric",
                                    })}
                                </strong>
                            </div>
                        )}
                    </div>

                    {/* 3 Tier Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {PLAN_OPTIONS.map((plan) => {
                            const selected = plan.code === selectedTier
                            return (
                                <button
                                    key={plan.code}
                                    type="button"
                                    onClick={() => { setSelectedTier(plan.code); setStep("instructions"); setTxnRef(null); }}
                                    className={`text-left rounded-2xl border-2 p-4 sm:p-5 transition-all flex flex-col justify-between gap-4 cursor-pointer ${
                                        selected
                                            ? "border-teal-700 bg-teal-50/70 shadow-md ring-2 ring-teal-600/20"
                                            : plan.highlight
                                              ? "border-amber-300 bg-amber-50/30 hover:border-teal-500"
                                              : "border-slate-200 bg-white hover:border-slate-300"
                                    }`}
                                >
                                    <div className="space-y-3">
                                        <div className="flex items-center justify-between gap-2">
                                            <span
                                                className={`rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wide ${
                                                    plan.highlight
                                                        ? "bg-amber-400 text-slate-950"
                                                        : "bg-slate-100 text-slate-700"
                                                }`}
                                            >
                                                {plan.badge}
                                            </span>
                                            <span
                                                className={`h-4 w-4 rounded-full border-2 flex items-center justify-center ${
                                                    selected ? "border-teal-700 bg-teal-700" : "border-slate-300"
                                                }`}
                                            >
                                                {selected && <span className="h-1.5 w-1.5 rounded-full bg-white" />}
                                            </span>
                                        </div>

                                        <div>
                                            <p className="text-base font-extrabold text-slate-900">{plan.shortName}</p>
                                            <div className="mt-1 flex items-baseline gap-1.5">
                                                <span className="text-4xl font-black text-slate-950 tracking-tight">
                                                    GHS {plan.priceGhs}
                                                </span>
                                                <span className="text-sm font-semibold text-slate-500">
                                                    / {plan.durationDays} days
                                                </span>
                                            </div>
                                        </div>

                                        <ul className="space-y-2 pt-1 text-xs text-slate-700">
                                            {plan.perks.map((perk, idx) => (
                                                <li key={idx} className="flex items-start gap-2">
                                                    <span className="text-emerald-600 font-black mt-0.5">✓</span>
                                                    <span>{perk}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div
                                        className={`rounded-xl py-2 text-center text-xs font-extrabold ${
                                            selected
                                                ? "bg-teal-700 text-white"
                                                : "bg-slate-100 text-slate-700"
                                        }`}
                                    >
                                        {selected ? "Selected Plan" : `Select GHS ${plan.priceGhs}`}
                                    </div>
                                </button>
                            )
                        })}
                    </div>

                    {paystackError && <Alert variant="danger">{paystackError}</Alert>}

                    {/* Primary Instant Paystack MoMo / Card CTA (shown when Paystack keys are configured) */}
                    {Boolean(info?.paystack_enabled) && (
                        <div className="space-y-2.5">
                            <button
                                type="button"
                                disabled={paystackLoading}
                                onClick={handlePaystackCheckout}
                                className="w-full rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 px-6 py-4 text-sm sm:text-base font-black text-white shadow-md transition cursor-pointer"
                            >
                                {paystackLoading
                                    ? "Opening Paystack MoMo / Card Checkout…"
                                    : `Pay GHS ${activePlan.priceGhs} Instantly via MoMo / Card (${activePlan.shortName}) →`}
                            </button>
                            <p className="text-center text-xs text-slate-500">
                                Supports MTN MoMo, Telecel Cash, AT Money &amp; Visa/Mastercard • Instant automatic activation
                            </p>
                        </div>
                    )}

                    {/* Bless-a-Friend Gift Code Redemption */}
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div>
                            <p className="text-xs font-extrabold text-slate-900">
                                Have a &ldquo;Bless-a-Friend&rdquo; Gift Code?
                            </p>
                            <p className="text-[11px] text-slate-600">
                                Enter a classmate&apos;s <span className="font-mono font-bold">BLESS-XXXXXX</span> code to activate 7 free days of Pro.
                            </p>
                            {giftMsg && <p className="mt-1 text-xs font-bold text-emerald-700">{giftMsg}</p>}
                            {giftError && <p className="mt-1 text-xs font-bold text-rose-700">{giftError}</p>}
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                            <input
                                type="text"
                                value={giftCode}
                                onChange={(e) => setGiftCode(e.target.value.toUpperCase())}
                                placeholder="BLESS-XXXXXX"
                                className="w-36 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-mono font-bold text-slate-900 uppercase focus:border-teal-600 focus:outline-none"
                            />
                            <button
                                type="button"
                                disabled={giftLoading || !giftCode.trim()}
                                onClick={handleRedeemGift}
                                className="rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                            >
                                {giftLoading ? "Redeeming…" : "Redeem"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* COLLAPSIBLE MANUAL MOBILE MONEY TRANSFER FALLBACK */}
                <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <h2 className="text-base font-bold text-gray-900">
                                Alternative: Direct Manual Mobile Money Transfer
                            </h2>
                            <p className="text-xs text-gray-500">
                                Prefer sending directly to our MoMo number and submitting your Transaction ID?
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => setShowManualMomo((v) => !v)}
                            className="rounded-xl border border-gray-300 bg-gray-50 hover:bg-gray-100 px-3.5 py-2 text-xs font-bold text-gray-800 cursor-pointer"
                        >
                            {showManualMomo ? "Hide Manual Transfer" : "Pay via Direct MoMo Transfer"}
                        </button>
                    </div>

                    {(!info?.paystack_enabled || showManualMomo) && (
                        <div className="pt-3 border-t border-gray-100 space-y-5">
                            {step === "instructions" && (
                                <div className="space-y-5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div className="flex items-center gap-2.5">
                                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-700 text-white text-xs font-bold">
                                                1
                                            </span>
                                            <div>
                                                <h3 className="text-sm font-bold text-gray-900">
                                                    Transfer GHS {activePlan.priceGhs} ({activePlan.shortName})
                                                </h3>
                                                <p className="text-xs text-gray-500">Step 1 of 2</p>
                                            </div>
                                        </div>

                                        <div className="inline-flex rounded-lg border border-gray-200 bg-gray-50 p-0.5">
                                            {(["mtn", "telecel", "at"] as NetworkKey[]).map((key) => {
                                                const net = NETWORKS[key]
                                                const active = selectedNetwork === key
                                                return (
                                                    <button
                                                        key={key}
                                                        type="button"
                                                        onClick={() => setSelectedNetwork(key)}
                                                        className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors ${
                                                            active
                                                                ? "bg-white text-gray-900 shadow-xs"
                                                                : "text-gray-500 hover:text-gray-800"
                                                        }`}
                                                    >
                                                        <span className={`h-2 w-2 rounded-full ${net.dotColor}`} />
                                                        {net.short}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-brand-300 bg-brand-50/40 p-4 sm:p-5 space-y-3">
                                        <div className="flex items-start justify-between gap-3">
                                            <div>
                                                <p className="text-xs font-semibold text-brand-800">
                                                    Send GHS {activePlan.priceGhs} to MoMo Number
                                                </p>
                                                <p className="mt-1 text-2xl sm:text-3xl font-bold text-gray-900 tracking-wide font-mono">
                                                    {momoNumber}
                                                </p>
                                                <p className="mt-1 text-xs text-gray-700">
                                                    Account Name: <strong className="text-gray-900">{momoName}</strong>
                                                </p>
                                            </div>

                                            <button
                                                type="button"
                                                onClick={() => copyText(momoNumber, "number")}
                                                className="shrink-0 inline-flex items-center gap-1.5 rounded-lg bg-brand-700 hover:bg-brand-800 px-3.5 py-2 text-xs font-semibold text-white transition-colors"
                                            >
                                                {copiedField === "number" ? "Copied!" : "Copy Number"}
                                            </button>
                                        </div>

                                        <div className="pt-2.5 border-t border-brand-200/70 flex flex-wrap items-center justify-between gap-2">
                                            <div className="min-w-0 text-xs">
                                                <span className="text-gray-600">Reference: </span>
                                                <strong className="font-mono text-gray-900 break-all">{user.email}</strong>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => copyText(user.email, "email")}
                                                className="shrink-0 rounded-lg border border-gray-300 bg-white px-2.5 py-1 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                                            >
                                                {copiedField === "email" ? "Copied!" : "Copy Email"}
                                            </button>
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-4 space-y-2.5">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-semibold text-gray-800">
                                                Steps for {activeNet.name}
                                            </span>
                                            <a
                                                href={activeNet.telHref}
                                                className="text-xs font-bold text-brand-700 hover:underline"
                                            >
                                                Dial {activeNet.ussd} →
                                            </a>
                                        </div>
                                        <ol className="list-decimal list-inside space-y-1.5 text-xs text-gray-700">
                                            {activeNet.steps.map((s) => (
                                                <li key={s}>{s}</li>
                                            ))}
                                        </ol>
                                    </div>

                                    {error && <Alert variant="danger">{error}</Alert>}

                                    <Button
                                        size="lg"
                                        fullWidth
                                        loading={initiateMutation.isPending}
                                        onClick={() => {
                                            setError(null)
                                            initiateMutation.mutate()
                                        }}
                                    >
                                        I&apos;ve Sent GHS {activePlan.priceGhs} - Enter Transaction ID →
                                    </Button>

                                    <a
                                        href={buildStudentWaVerifyUrl()}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex w-full items-center justify-center gap-2 rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs sm:text-sm font-bold text-emerald-900 shadow-2xs transition hover:bg-emerald-100"
                                    >
                                        <span>Already paid or need help? Chat on WhatsApp →</span>
                                    </a>
                                </div>
                            )}

                            {step === "submit" && (
                                <div className="space-y-4">
                                    <div className="flex items-center justify-between">
                                        <div className="flex items-center gap-2.5">
                                            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand-700 text-white text-xs font-bold">
                                                2
                                            </span>
                                            <div>
                                                <h3 className="text-sm font-bold text-gray-900">Confirm Transaction ID</h3>
                                                <p className="text-xs text-gray-500">Step 2 of 2</p>
                                            </div>
                                        </div>
                                        <span className="rounded bg-gray-100 px-2 py-0.5 font-mono text-xs text-gray-700">
                                            {txnRef}
                                        </span>
                                    </div>

                                    <div className="rounded-xl border border-gray-200 bg-gray-50 p-3 text-xs text-gray-700">
                                        Check your Mobile Money SMS receipt for the 10-11 digit{" "}
                                        <strong className="text-gray-900">Transaction ID</strong> (e.g.{" "}
                                        <span className="font-mono">42819045123</span>) and enter it below.
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                            MoMo Transaction ID <span className="text-red-500">*</span>
                                        </label>
                                        <input
                                            type="text"
                                            value={manualReference}
                                            onChange={(e) => setManualReference(e.target.value)}
                                            placeholder="e.g. 42819045123"
                                            className="block w-full h-11 rounded-xl border border-gray-300 px-3.5 text-sm font-mono text-gray-900 focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
                                        />
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-800 mb-1.5">
                                            Sender Name / Network (optional)
                                        </label>
                                        <input
                                            type="text"
                                            value={manualNote}
                                            onChange={(e) => setManualNote(e.target.value)}
                                            placeholder="e.g. MTN MoMo - Ama Mensah"
                                            className="block w-full h-11 rounded-xl border border-gray-300 px-3.5 text-sm focus:outline-none focus:border-brand-600 focus:ring-1 focus:ring-brand-600"
                                        />
                                    </div>

                                    {error && <Alert variant="danger">{error}</Alert>}

                                    <Button
                                        size="lg"
                                        fullWidth
                                        loading={submitMutation.isPending}
                                        disabled={!manualReference.trim() || !txnRef}
                                        onClick={() => {
                                            setError(null)
                                            if (!txnRef) {
                                                setError("Please restart the flow.")
                                                return
                                            }
                                            submitMutation.mutate({
                                                reference: txnRef,
                                                manual_reference: manualReference.trim(),
                                                manual_note: manualNote.trim(),
                                            })
                                        }}
                                    >
                                        Submit &amp; Activate Pass →
                                    </Button>

                                    <a
                                        href={buildStudentWaVerifyUrl(manualReference.trim(), manualNote.trim())}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-4 py-2.5 text-xs sm:text-sm font-semibold text-emerald-900 transition-colors"
                                    >
                                        Also Send Reference on WhatsApp →
                                    </a>

                                    <button
                                        type="button"
                                        onClick={() => setStep("instructions")}
                                        className="w-full text-xs text-gray-500 hover:text-gray-900"
                                    >
                                        ← Back to payment details
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>

                {/* INCLUDED TOOLS */}
                <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
                    <div>
                        <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">What&apos;s included in every Pro Pass (All 13 Programmes)</h2>
                        <p className="mt-0.5 text-sm text-gray-600">Everything unlocks immediately upon activation</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(user?.program && isAlliedHealthProgram(user.program) && !(user?.is_staff || user?.is_superuser) ? ALLIED_INCLUDED_FEATURES : INCLUDED_FEATURES).map((item) => (
                            <div
                                key={item.title}
                                className="rounded-xl border border-gray-200/80 bg-gray-50/50 p-4 flex items-start gap-3.5"
                            >
                                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-brand-50 border border-brand-100">
                                    {item.icon}
                                </div>
                                <div className="min-w-0">
                                    <p className="text-sm sm:text-base font-bold text-gray-900">{item.title}</p>
                                    <p className="mt-1 text-xs sm:text-sm text-gray-600 leading-relaxed">{item.detail}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* FAQ */}
                <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm space-y-3">
                    <h2 className="text-lg sm:text-xl font-extrabold text-gray-900">Frequently Asked Questions</h2>
                    <div className="space-y-2">
                        {FAQS.map((item, idx) => {
                            const isOpen = openFaqIndex === idx
                            return (
                                <div key={item.q} className="rounded-xl border border-gray-200 overflow-hidden">
                                    <button
                                        type="button"
                                        onClick={() => setOpenFaqIndex(isOpen ? null : idx)}
                                        className="w-full flex items-center justify-between gap-3 px-4 py-3 text-left bg-gray-50/60 hover:bg-gray-50"
                                    >
                                        <span className="text-sm sm:text-base font-semibold text-gray-900">{item.q}</span>
                                        <svg
                                            className={`h-4 w-4 shrink-0 text-gray-500 transition-transform ${
                                                isOpen ? "rotate-180" : ""
                                            }`}
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                        >
                                            <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                        </svg>
                                    </button>
                                    {isOpen && (
                                        <div className="px-4 py-3.5 text-sm text-gray-600 leading-relaxed bg-white border-t border-gray-100">
                                            {item.a}
                                        </div>
                                    )}
                                </div>
                            )
                        })}
                    </div>
                </div>
            </div>
        </AppShell>
    )
}
