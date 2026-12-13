import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { useQueryClient } from "@tanstack/react-query"
import {
    PLAN_OPTIONS,
    initiatePaystackCheckout,
    redeemGiftCode,
    type PlanTierCode,
} from "../api/payments"
import { useAuth } from "../contexts/AuthContext"

export interface OpenUpgradeModalDetail {
    defaultTier?: PlanTierCode
    reason?: string
}

export function openUpgradeModal(detail?: OpenUpgradeModalDetail) {
    window.dispatchEvent(new CustomEvent("open-upgrade-modal", { detail: detail || {} }))
}

export default function UpgradeModal() {
    const { refreshUser } = useAuth()
    const queryClient = useQueryClient()
    const [open, setOpen] = useState(false)
    const [selectedTier, setSelectedTier] = useState<PlanTierCode>("SEMESTER_120")
    const [reason, setReason] = useState<string>("")
    const [loadingCheckout, setLoadingCheckout] = useState(false)
    const [errorMsg, setErrorMsg] = useState("")

    const [giftCode, setGiftCode] = useState("")
    const [giftLoading, setGiftLoading] = useState(false)
    const [giftMsg, setGiftMsg] = useState("")

    useEffect(() => {
        const handler = (e: Event) => {
            const custom = e as CustomEvent<OpenUpgradeModalDetail>
            if (custom.detail?.defaultTier) {
                setSelectedTier(custom.detail.defaultTier)
            } else {
                setSelectedTier("SEMESTER_120")
            }
            setReason(custom.detail?.reason || "")
            setErrorMsg("")
            setGiftMsg("")
            setOpen(true)
        }
        window.addEventListener("open-upgrade-modal", handler)
        return () => window.removeEventListener("open-upgrade-modal", handler)
    }, [])

    if (!open) return null

    const activePlan = PLAN_OPTIONS.find((p) => p.code === selectedTier) || PLAN_OPTIONS[2]

    async function handlePaystackCheckout() {
        setErrorMsg("")
        setLoadingCheckout(true)
        try {
            const res = await initiatePaystackCheckout({
                plan_tier: selectedTier,
                callback_url: `${window.location.origin}/checkout/callback`,
            })
            if (!res.authorization_url) {
                throw new Error("Paystack checkout link was not returned. Use Manual MoMo below.")
            }
            window.location.href = res.authorization_url
        } catch (err: unknown) {
            const detail =
                (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
                (err instanceof Error ? err.message : "Could not start Paystack checkout.")
            setErrorMsg(detail)
            setLoadingCheckout(false)
        }
    }

    async function handleRedeemGift() {
        if (!giftCode.trim()) return
        setErrorMsg("")
        setGiftMsg("")
        setGiftLoading(true)
        try {
            const res = await redeemGiftCode(giftCode.trim())
            setGiftMsg(res.detail)
            await Promise.all([
                refreshUser(),
                queryClient.invalidateQueries({ queryKey: ["subscription-status"] }),
            ])
            setTimeout(() => setOpen(false), 1400)
        } catch (err: unknown) {
            const detail =
                (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
                "Invalid or already used gift code."
            setErrorMsg(detail)
        } finally {
            setGiftLoading(false)
        }
    }

    return (
        <div
            className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto print:hidden"
            onClick={() => setOpen(false)}
        >
            <div
                className="my-auto w-full max-w-3xl rounded-3xl border border-slate-200 bg-white shadow-2xl overflow-hidden"
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                <div className="bg-gradient-to-r from-slate-950 via-teal-950 to-emerald-950 px-5 py-4 sm:px-6 sm:py-5 text-white flex items-start justify-between gap-3">
                    <div>
                        <span className="inline-flex items-center rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-200">
                            NursifyGH Pro • 13 Programmes (N&amp;MC · AHPC · MDC)
                        </span>
                        <h2 className="mt-1.5 text-lg sm:text-2xl font-black tracking-tight">
                            One Pass for Nursing, Midwifery, Allied Health &amp; PA
                        </h2>
                        <p className="mt-0.5 text-xs sm:text-sm text-teal-100/90">
                            {reason ||
                                "Instant access via MTN MoMo, Telecel Cash, AT Money, or Visa/Mastercard. Days stack onto any active time."}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => setOpen(false)}
                        className="rounded-xl bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-bold text-white shrink-0"
                    >
                        Close
                    </button>
                </div>

                <div className="p-4 sm:p-6 space-y-5">
                    {/* 3-Track Quick Strip */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                        <div className="rounded-xl border border-teal-200/80 bg-teal-50/60 px-3 py-2.5">
                            <p className="text-[11px] font-extrabold uppercase tracking-wider text-teal-800">N&amp;MC · 6 Programmes</p>
                            <p className="mt-0.5 text-xs font-semibold text-slate-800">RGN · RM · RPN · CHN · NAC · NAP</p>
                        </div>
                        <div className="rounded-xl border border-indigo-200/80 bg-indigo-50/60 px-3 py-2.5">
                            <p className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-800">AHPC · 6 Programmes</p>
                            <p className="mt-0.5 text-xs font-semibold text-slate-800">HIM · DCE · HP · NUT · MLS · CMH</p>
                        </div>
                        <div className="rounded-xl border border-amber-200/80 bg-amber-50/60 px-3 py-2.5">
                            <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-800">MDC · PA Track</p>
                            <p className="mt-0.5 text-xs font-semibold text-slate-800">Physician Assistant (Levels 100–600)</p>
                        </div>
                    </div>

                    {/* 3 Tier Cards */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        {PLAN_OPTIONS.map((plan) => {
                            const selected = plan.code === selectedTier
                            return (
                                <button
                                    key={plan.code}
                                    type="button"
                                    onClick={() => setSelectedTier(plan.code)}
                                    className={`text-left rounded-2xl border-2 p-4 transition-all flex flex-col justify-between gap-3 cursor-pointer ${
                                        selected
                                            ? "border-teal-700 bg-teal-50/70 shadow-md ring-2 ring-teal-600/20"
                                            : plan.highlight
                                              ? "border-amber-300 bg-amber-50/30 hover:border-teal-500"
                                              : "border-slate-200 bg-white hover:border-slate-300"
                                    }`}
                                >
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between gap-1.5">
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
                                            <div className="mt-1 flex items-baseline gap-1">
                                                <span className="text-3xl font-black text-slate-950 tracking-tight">
                                                    GHS {plan.priceGhs}
                                                </span>
                                                <span className="text-sm font-semibold text-slate-500">
                                                    / {plan.durationDays} days
                                                </span>
                                            </div>
                                        </div>

                                        <ul className="space-y-1.5 pt-1 text-xs sm:text-[13px] text-slate-700">
                                            {plan.perks.map((perk, idx) => (
                                                <li key={idx} className="flex items-start gap-1.5">
                                                    <span className="text-emerald-600 font-black mt-0.5">✓</span>
                                                    <span>{perk}</span>
                                                </li>
                                            ))}
                                        </ul>
                                    </div>

                                    <div
                                        className={`rounded-lg py-2 text-center text-xs sm:text-sm font-extrabold ${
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

                    {errorMsg && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                            {errorMsg}
                        </div>
                    )}

                    {giftMsg && (
                        <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-bold text-emerald-900">
                            {giftMsg}
                        </div>
                    )}

                    {/* Primary Paystack MoMo / Card CTA */}
                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                        <button
                            type="button"
                            disabled={loadingCheckout}
                            onClick={handlePaystackCheckout}
                            className="flex-1 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 px-5 py-3.5 text-sm font-black text-white shadow-md transition cursor-pointer"
                        >
                            {loadingCheckout
                                ? "Opening Paystack MoMo Checkout..."
                                : `Pay GHS ${activePlan.priceGhs} with MoMo / Card (${activePlan.shortName}) →`}
                        </button>
                        <Link
                            to="/subscribe"
                            onClick={() => setOpen(false)}
                            className="rounded-2xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-4 py-3.5 text-center text-xs font-bold text-slate-800 transition"
                        >
                            Manual MoMo Transfer
                        </Link>
                    </div>

                    {/* Bless-a-Friend Gift Code Box */}
                    <div className="rounded-2xl border border-slate-200 bg-slate-50 p-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                        <div>
                            <p className="text-xs sm:text-sm font-extrabold text-slate-900">
                                Have a &ldquo;Bless-a-Friend&rdquo; Gift Code?
                            </p>
                            <p className="text-xs text-slate-600">
                                Enter a classmate&apos;s <span className="font-mono font-bold">BLESS-XXXXXX</span> code to unlock 7 free days.
                            </p>
                        </div>
                        <div className="flex items-center gap-2">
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
                                className="rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 px-3.5 py-2 text-xs font-extrabold text-white cursor-pointer"
                            >
                                {giftLoading ? "..." : "Redeem"}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
