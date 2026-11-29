import { useState, useEffect } from "react"

interface PwaInstallPromptProps {
    variant?: "dashboard" | "floating"
}

export default function PwaInstallPrompt({ variant = "dashboard" }: PwaInstallPromptProps) {
    const [deferredPrompt, setDeferredPrompt] = useState<any>(null)
    const [isIOS, setIsIOS] = useState(false)
    const [isStandalone, setIsStandalone] = useState(false)
    const [showGuideModal, setShowGuideModal] = useState(false)

    useEffect(() => {
        const isAppInstalled =
            window.matchMedia("(display-mode: standalone)").matches ||
            Boolean((window.navigator as any).standalone)
        setIsStandalone(isAppInstalled)

        const userAgent = window.navigator.userAgent.toLowerCase()
        setIsIOS(/iphone|ipad|ipod/.test(userAgent))

        const handleBeforeInstallPrompt = (e: Event) => {
            e.preventDefault()
            setDeferredPrompt(e)
        }

        const handleAppInstalled = () => {
            setIsStandalone(true)
            setDeferredPrompt(null)
        }

        window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
        window.addEventListener("appinstalled", handleAppInstalled)
        return () => {
            window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt)
            window.removeEventListener("appinstalled", handleAppInstalled)
        }
    }, [])

    const handleInstallClick = async () => {
        if (deferredPrompt) {
            deferredPrompt.prompt()
            const { outcome } = await deferredPrompt.userChoice
            if (outcome === "accepted") {
                setDeferredPrompt(null)
                setIsStandalone(true)
            }
            return
        }
        setShowGuideModal(true)
    }

    if (isStandalone) return null

    return (
        <>
            {/* Unique High-Visibility Dashboard App Install Card */}
            {variant === "dashboard" && (
                <div className="relative overflow-hidden rounded-2xl border-2 border-amber-300/80 bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#064e3b] p-4 sm:p-5 text-white shadow-lg">
                    <div className="absolute -right-8 -top-8 h-32 w-32 rounded-full bg-amber-400/15 blur-2xl pointer-events-none" />
                    <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                        <div className="flex items-center gap-3.5">
                            <div className="relative flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-emerald-400 to-brand-700 text-white shadow-md ring-2 ring-amber-300/80">
                                <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                                </svg>
                                <span className="absolute -top-1.5 -right-1.5 rounded-full bg-amber-400 px-1.5 py-0.5 text-[9px] font-black uppercase text-slate-950 shadow">
                                    APP
                                </span>
                            </div>
                            <div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <h3 className="font-extrabold text-white text-sm sm:text-base">
                                        Install NursifyGH App on Your Phone
                                    </h3>
                                    <span className="rounded-full bg-emerald-400/20 border border-emerald-300/30 px-2 py-0.5 text-[10px] font-bold text-emerald-200">
                                        1-Tap · Low Data
                                    </span>
                                </div>
                                <p className="text-xs text-slate-200 mt-1">
                                    Launch straight from your home screen like a native app—faster loading, full-screen study, no Play Store needed.
                                </p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleInstallClick}
                            className="shrink-0 inline-flex items-center justify-center gap-2 rounded-xl bg-amber-400 hover:bg-amber-300 px-4 py-2.5 text-xs sm:text-sm font-black text-slate-950 shadow-md transition-transform active:scale-95"
                        >
                            <svg className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            <span>{deferredPrompt ? "Install Now (1-Tap)" : "Install App"}</span>
                        </button>
                    </div>
                </div>
            )}

            {/* Floating Banner Variant (For Landing Page) */}
            {variant === "floating" && (
                <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:bottom-6 md:w-96 z-40">
                    <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-900 p-4 shadow-2xl border border-amber-400/40">
                        <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                            </div>
                            <div>
                                <h3 className="font-bold text-white text-sm">Install NursifyGH App</h3>
                                <p className="text-xs text-slate-300 mt-0.5">Add to home screen for 1-tap study.</p>
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={handleInstallClick}
                            className="shrink-0 rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 transition"
                        >
                            Install
                        </button>
                    </div>
                </div>
            )}

            {/* Step-by-Step Visual Install Modal (iOS Safari & Android Chrome/Browser Fallback) */}
            {showGuideModal && (
                <div className="fixed inset-0 z-[100] flex items-end sm:items-center justify-center bg-black/65 p-4 sm:p-0">
                    <div className="w-full max-w-sm rounded-t-3xl sm:rounded-3xl bg-white p-6 shadow-2xl text-center relative">
                        <button
                            type="button"
                            onClick={() => setShowGuideModal(false)}
                            className="absolute top-4 right-4 rounded-lg px-2 py-1 text-sm font-bold text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                        >
                            ✕
                        </button>
                        <div className="w-14 h-14 bg-emerald-50 border border-emerald-200 rounded-2xl flex items-center justify-center mx-auto mb-4 text-brand-700">
                            <svg className="w-7 h-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                        </div>
                        <h3 className="text-lg font-extrabold text-gray-900 mb-1">
                            {isIOS ? "Install NursifyGH on iPhone" : "Install NursifyGH on Android"}
                        </h3>
                        <p className="text-xs text-gray-600 mb-5">
                            Takes 5 seconds — adds the NursifyGH app icon directly to your home screen:
                        </p>

                        {isIOS ? (
                            <div className="space-y-3.5 text-left">
                                <div className="flex items-start gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-xs text-brand-800">1</span>
                                    <p className="text-sm text-gray-700">Open <strong>https://nursifygh.vercel.app</strong> in <strong>Safari</strong>.</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-xs text-brand-800">2</span>
                                    <p className="text-sm text-gray-700">Tap the <strong>Share</strong> icon (square with upward arrow) at the bottom bar.</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-xs text-brand-800">3</span>
                                    <p className="text-sm text-gray-700">Scroll down and tap <strong>"Add to Home Screen"</strong> → <strong>Add</strong>.</p>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-3.5 text-left">
                                <div className="flex items-start gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-xs text-brand-800">1</span>
                                    <p className="text-sm text-gray-700">Tap the <strong>⋮ (3 dots)</strong> menu at the top-right corner of Chrome.</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-xs text-brand-800">2</span>
                                    <p className="text-sm text-gray-700">Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong>.</p>
                                </div>
                                <div className="flex items-start gap-3">
                                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-brand-100 font-bold text-xs text-brand-800">3</span>
                                    <p className="text-sm text-gray-700">Tap <strong>Install</strong> — NursifyGH appears on your home screen immediately.</p>
                                </div>
                            </div>
                        )}

                        <button
                            type="button"
                            onClick={() => setShowGuideModal(false)}
                            className="mt-6 w-full rounded-xl bg-brand-700 px-4 py-3 text-sm font-bold text-white hover:bg-brand-800"
                        >
                            Got it ✓
                        </button>
                    </div>
                </div>
            )}
        </>
    )
}
