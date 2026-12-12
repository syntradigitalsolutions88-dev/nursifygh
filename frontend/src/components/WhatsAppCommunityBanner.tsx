import { useEffect, useState } from "react"
import { WHATSAPP_COMMUNITY_URL, getWhatsAppShareUrl } from "../config/community"
import { useAuth } from "../contexts/AuthContext"
import { isAlliedHealthProgram } from "../types/api"

interface WhatsAppCommunityBannerProps {
    compact?: boolean
    showWelcomeModal?: boolean
}

const WELCOME_SEEN_KEY = "nursify_wa_community_prompt_seen_v1"

export default function WhatsAppCommunityBanner({
    compact = false,
    showWelcomeModal = false,
}: WhatsAppCommunityBannerProps) {
    const { user } = useAuth()
    const hasInviteLink = Boolean(WHATSAPP_COMMUNITY_URL)
    const isAdmin = Boolean(user?.is_staff || user?.is_superuser)
    const isAlliedHealth = Boolean(user?.program && isAlliedHealthProgram(user.program))
    const [copiedLink, setCopiedLink] = useState(false)
    const [modalOpen, setModalOpen] = useState(false)

    useEffect(() => {
        if (!showWelcomeModal || !hasInviteLink || !user) return
        try {
            const seen = localStorage.getItem(WELCOME_SEEN_KEY)
            if (!seen) {
                const timer = setTimeout(() => setModalOpen(true), 700)
                return () => clearTimeout(timer)
            }
        } catch {
            // ignore storage restrictions
        }
    }, [showWelcomeModal, hasInviteLink, user])

    function dismissWelcomeModal() {
        setModalOpen(false)
        try {
            localStorage.setItem(WELCOME_SEEN_KEY, "1")
        } catch {
            // ignore
        }
    }

    function handleCopyInvite() {
        const target = WHATSAPP_COMMUNITY_URL || "https://nursifygh.vercel.app"
        navigator.clipboard?.writeText(target)
        setCopiedLink(true)
        setTimeout(() => setCopiedLink(false), 2000)
    }

    return (
        <>
            {/* One-time non-blocking Welcome Modal so ALL old & new users see the invite */}
            {modalOpen && hasInviteLink && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-2xl border border-emerald-200 bg-white p-6 shadow-2xl space-y-4">
                        <div className="flex items-center gap-3">
                            <div className="h-12 w-12 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                                <svg viewBox="0 0 24 24" fill="currentColor" className="h-7 w-7">
                                    <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.758.459 3.475 1.332 4.988L2 22l5.184-1.359a9.93 9.93 0 004.847 1.26h.004c5.515 0 9.968-4.453 9.968-9.969A9.936 9.936 0 0019.08 4.91 9.903 9.903 0 0012.031 2zm5.804 14.256c-.244.688-1.422 1.315-1.976 1.398-.506.076-1.146.108-1.849-.116-.427-.136-.975-.318-1.677-.621-2.951-1.274-4.878-4.244-5.025-4.44-.147-.196-1.2-1.596-1.2-3.045 0-1.449.76-2.161 1.03-2.456.27-.295.589-.368.785-.368.196 0 .393.002.564.01.181.009.424-.069.663.506.245.589.834 2.038.907 2.185.074.147.123.319.025.515-.098.196-.147.319-.295.491-.147.172-.31.384-.442.515-.147.147-.301.307-.129.602.172.295.763 1.258 1.638 2.038 1.125 1.003 2.074 1.314 2.369 1.461.295.147.467.123.639-.074.172-.196.737-.859.933-1.154.196-.295.393-.246.663-.147.27.098 1.719.811 2.014.958.295.147.491.221.564.344.074.123.074.712-.17 1.4z" />
                                </svg>
                            </div>
                            <div>
                                <span className="inline-block rounded-full bg-emerald-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                                    All Health & Allied Health Campuses • Levels 100–400
                                </span>
                                <h3 className="text-lg font-black text-slate-900 mt-0.5">
                                    Join the NursifyGH Student WhatsApp Community
                                </h3>
                            </div>
                        </div>

                        <p className="text-sm text-slate-600 leading-relaxed">
                            {isAlliedHealth ? (
                                <>Connect with nursing, midwifery &amp; allied health colleagues across Ghana—get instant support, exam alerts, Friday Blitz reminders, and study updates right on WhatsApp.</>
                            ) : (
                                <>Connect with nursing &amp; midwifery colleagues across Ghana—get instant support, exam alerts, Friday Blitz reminders, and study updates right on WhatsApp.</>
                            )}
                        </p>

                        <div className="flex flex-col gap-2 pt-1">
                            <a
                                href={WHATSAPP_COMMUNITY_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={dismissWelcomeModal}
                                className="w-full rounded-xl bg-emerald-600 hover:bg-emerald-700 py-3 text-center text-sm font-extrabold text-white shadow-sm transition-colors"
                            >
                                Join WhatsApp Group Now →
                            </a>
                            <button
                                type="button"
                                onClick={dismissWelcomeModal}
                                className="w-full rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 py-2.5 text-xs font-bold text-slate-600"
                            >
                                Maybe Later (Stay on Dashboard)
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Permanent Dashboard & Support Banner */}
            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50 via-teal-50/70 to-white p-4 sm:p-5 shadow-xs">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div className="flex items-start gap-3.5">
                        <div className="h-11 w-11 rounded-xl bg-emerald-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                            <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6">
                                <path d="M12.031 2c-5.516 0-9.969 4.453-9.969 9.969 0 1.758.459 3.475 1.332 4.988L2 22l5.184-1.359a9.93 9.93 0 004.847 1.26h.004c5.515 0 9.968-4.453 9.968-9.969A9.936 9.936 0 0019.08 4.91 9.903 9.903 0 0012.031 2zm5.804 14.256c-.244.688-1.422 1.315-1.976 1.398-.506.076-1.146.108-1.849-.116-.427-.136-.975-.318-1.677-.621-2.951-1.274-4.878-4.244-5.025-4.44-.147-.196-1.2-1.596-1.2-3.045 0-1.449.76-2.161 1.03-2.456.27-.295.589-.368.785-.368.196 0 .393.002.564.01.181.009.424-.069.663.506.245.589.834 2.038.907 2.185.074.147.123.319.025.515-.098.196-.147.319-.295.491-.147.172-.31.384-.442.515-.147.147-.301.307-.129.602.172.295.763 1.258 1.638 2.038 1.125 1.003 2.074 1.314 2.369 1.461.295.147.467.123.639-.074.172-.196.737-.859.933-1.154.196-.295.393-.246.663-.147.27.098 1.719.811 2.014.958.295.147.491.221.564.344.074.123.074.712-.17 1.4z" />
                            </svg>
                        </div>
                        <div className="space-y-1">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-emerald-800">
                                    Official Student Lounge
                                </span>
                                <span className="text-xs font-semibold text-emerald-700">
                                    All Health & Allied Health Campuses • Levels 100–400
                                </span>
                            </div>
                            <h3 className="text-base font-bold text-slate-900">
                                NursifyGH Student WhatsApp Community
                            </h3>
                            {!compact && (
                                <p className="text-xs sm:text-sm text-slate-600 leading-relaxed max-w-2xl">
                                    {isAlliedHealth ? (
                                        <>Connect with nursing, midwifery &amp; allied health students across Ghana—get instant support, share semester &amp; practicum tips, receive exam alerts, and vibe with peers.</>
                                    ) : (
                                        <>Connect with health &amp; allied health students across Ghana—get instant support, share semester &amp; practicum tips, receive exam alerts, and vibe with peers.</>
                                    )}
                                </p>
                            )}
                            {!hasInviteLink && isAdmin && (
                                <p className="text-[11px] font-semibold text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1 inline-block mt-1">
                                    Admin Note: Set <code>VITE_WHATSAPP_GROUP_URL</code> in Vercel to activate your 1-tap group invite link.
                                </p>
                            )}
                        </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 shrink-0">
                        <button
                            type="button"
                            onClick={handleCopyInvite}
                            className="inline-flex items-center justify-center rounded-xl border border-emerald-300 bg-white hover:bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-800 transition-colors"
                        >
                            {copiedLink ? "Link Copied ✓" : "Copy Invite"}
                        </button>

                        {hasInviteLink ? (
                            <a
                                href={WHATSAPP_COMMUNITY_URL}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition-colors"
                            >
                                Join WhatsApp Group →
                            </a>
                        ) : (
                            <a
                                href={getWhatsAppShareUrl()}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs transition-colors"
                            >
                                Share with Classmates →
                            </a>
                        )}
                    </div>
                </div>
            </div>
        </>
    )
}
