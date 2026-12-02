import { useState, useEffect } from "react"

interface PwaInstallPromptProps {
    variant?: "dashboard" | "floating"
}

export default function PwaInstallPrompt({ variant = "dashboard" }: PwaInstallPromptProps) {
    const [deferredPrompt, setDeferredPrompt] = useState<any>(() => (window as any).__deferredInstallPrompt || null)
    const [isIOS, setIsIOS] = useState(false)
    const [isIOSSafari, setIsIOSSafari] = useState(false)
    const [isInAppBrowser, setIsInAppBrowser] = useState(false)
    const [isAppInstalled, setIsAppInstalled] = useState(false)
    const [dismissed, setDismissed] = useState(() => {
        try {
            return sessionStorage.getItem("nursify_pwa_banner_dismissed_v1") === "1"
        } catch {
            return false
        }
    })
    const [showInPlaceGuide, setShowInPlaceGuide] = useState(false)
    const [postRegisterModal, setPostRegisterModal] = useState(false)
    const [copiedLink, setCopiedLink] = useState(false)

    useEffect(() => {
        const ua = window.navigator.userAgent || ""
        const uaLower = ua.toLowerCase()
        const iosDevice =
            /iphone|ipad|ipod/.test(uaLower) ||
            (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)
        setIsIOS(iosDevice)

        // Detect genuine iOS Safari vs Chrome/Firefox/WhatsApp on iPhone
        const iosSafari =
            iosDevice &&
            /safari/.test(uaLower) &&
            !/crios|fxios|opios|edgios|whatsapp|fban|fbav|instagram|tiktok|bytedance|snapchat/.test(uaLower)
        setIsIOSSafari(iosSafari)

        const inApp = /whatsapp|fban|fbav|instagram|tiktok|bytedance|musical_ly|snapchat|twitter|line/i.test(ua)
        setIsInAppBrowser(inApp)

        const checkInstalledState = async () => {
            // 1. Running inside the installed Home Screen app (Android & iPhone)
            const standalone =
                window.matchMedia("(display-mode: standalone)").matches ||
                Boolean((window.navigator as any).standalone)

            if (standalone) {
                setIsAppInstalled(true)
                try {
                    localStorage.setItem("nursify_known_installed", "1")
                } catch {
                    // ignore
                }
                return true
            }

            // 2. Android Chrome: Check if WebAPK is currently installed on the phone
            if ("getInstalledRelatedApps" in navigator) {
                try {
                    const related = await (navigator as any).getInstalledRelatedApps()
                    if (Array.isArray(related) && related.length > 0) {
                        setIsAppInstalled(true)
                        try {
                            localStorage.setItem("nursify_known_installed", "1")
                        } catch {
                            // ignore
                        }
                        return true
                    } else {
                        // App was uninstalled or lost — restore install prompt automatically!
                        setIsAppInstalled(false)
                        try {
                            if (localStorage.getItem("nursify_known_installed") === "1") {
                                localStorage.removeItem("nursify_known_installed")
                                sessionStorage.removeItem("nursify_pwa_banner_dismissed_v1")
                                setDismissed(false)
                            }
                        } catch {
                            // ignore
                        }
                        return false
                    }
                } catch {
                    // ignore unsupported browser error
                }
            }

            setIsAppInstalled(false)
            return false
        }

        checkInstalledState()

        if ((window as any).__deferredInstallPrompt) {
            setDeferredPrompt((window as any).__deferredInstallPrompt)
        }

        const onReady = () => {
            // If beforeinstallprompt fires, Chrome confirms the app is NOT installed
            setIsAppInstalled(false)
            setDismissed(false)
            try {
                localStorage.removeItem("nursify_known_installed")
                sessionStorage.removeItem("nursify_pwa_banner_dismissed_v1")
            } catch {
                // ignore
            }
            setDeferredPrompt((window as any).__deferredInstallPrompt || null)
        }

        const onBeforeInstall = (e: Event) => {
            e.preventDefault()
            ;(window as any).__deferredInstallPrompt = e
            onReady()
        }

        const onInstalled = () => {
            setIsAppInstalled(true)
            setDeferredPrompt(null)
            setShowInPlaceGuide(false)
            setPostRegisterModal(false)
            try {
                localStorage.setItem("nursify_known_installed", "1")
            } catch {
                // ignore
            }
        }

        const onVisibilityChange = () => {
            if (document.visibilityState === "visible") {
                checkInstalledState()
            }
        }

        window.addEventListener("nursify:install-ready", onReady)
        window.addEventListener("beforeinstallprompt", onBeforeInstall)
        window.addEventListener("appinstalled", onInstalled)
        window.addEventListener("nursify:app-installed", onInstalled)
        document.addEventListener("visibilitychange", onVisibilityChange)

        try {
            if (sessionStorage.getItem("nursify_just_registered") === "1") {
                sessionStorage.removeItem("nursify_just_registered")
                checkInstalledState().then((installed) => {
                    if (!installed) {
                        setTimeout(() => setPostRegisterModal(true), 450)
                    }
                })
            }
        } catch {
            // ignore
        }

        return () => {
            window.removeEventListener("nursify:install-ready", onReady)
            window.removeEventListener("beforeinstallprompt", onBeforeInstall)
            window.removeEventListener("appinstalled", onInstalled)
            window.removeEventListener("nursify:app-installed", onInstalled)
            document.removeEventListener("visibilitychange", onVisibilityChange)
        }
    }, [])

    const handleDismiss = () => {
        setDismissed(true)
        try {
            sessionStorage.setItem("nursify_pwa_banner_dismissed_v1", "1")
        } catch {
            // ignore
        }
    }

    const triggerInstantInstall = async () => {
        const promptEvent = deferredPrompt || (window as any).__deferredInstallPrompt
        if (promptEvent && typeof promptEvent.prompt === "function") {
            try {
                await promptEvent.prompt()
                const choice = await promptEvent.userChoice
                if (choice && choice.outcome === "accepted") {
                    ;(window as any).__deferredInstallPrompt = null
                    setDeferredPrompt(null)
                    setIsAppInstalled(true)
                    setPostRegisterModal(false)
                    setShowInPlaceGuide(false)
                    try {
                        localStorage.setItem("nursify_known_installed", "1")
                    } catch {
                        // ignore
                    }
                    return
                }
                return
            } catch {
                // fallback to guided sheet below
            }
        }
        setPostRegisterModal(false)
        setShowInPlaceGuide(true)
    }

    const openInAndroidChrome = () => {
        const url = window.location.href.replace(/^https?:\/\//, "")
        window.location.href = `intent://${url}#Intent;scheme=https;package=com.android.chrome;end`
    }

    const saveToWhatsApp = () => {
        const text = encodeURIComponent(
            "My NursifyGH Exam & Ward App (Open in Chrome or Safari and tap Install): https://nursifygh-frontend.vercel.app"
        )
        window.open(`https://wa.me/?text=${text}`, "_blank", "noopener,noreferrer")
    }

    const copyAppLink = async () => {
        try {
            await navigator.clipboard.writeText(window.location.origin)
            setCopiedLink(true)
            setTimeout(() => setCopiedLink(false), 2500)
        } catch {
            // ignore
        }
    }

    // Automatically hide whenever the phone already has the app installed
    if (isAppInstalled) return null

    const hasOneTapAndroid = Boolean(deferredPrompt || (window as any).__deferredInstallPrompt)

    return (
        <>
            {/* Compact, Signature-Colored Dashboard App Install Bar */}
            {variant === "dashboard" && !dismissed && (
                <div className="relative overflow-hidden rounded-xl border border-amber-300/70 bg-gradient-to-r from-[#0f172a] via-[#1e293b] to-[#064e3b] px-3.5 py-2.5 text-white shadow-sm flex items-center justify-between gap-2.5">
                    <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-emerald-400 to-teal-700 text-white ring-1 ring-amber-300/80">
                            <svg className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.1" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18h.01M8 21h8a2 2 0 002-2V5a2 2 0 00-2-2H8a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                            <span className="absolute -top-1 -right-1 rounded-full bg-amber-400 px-1 text-[8px] font-black uppercase text-slate-950 leading-tight">
                                APP
                            </span>
                        </div>
                        <div className="min-w-0">
                            <p className="font-extrabold text-white text-sm truncate">
                                Install NursifyGH App
                            </p>
                            <p className="text-xs text-emerald-200/90 truncate">
                                {hasOneTapAndroid
                                    ? "1-tap home screen install"
                                    : isIOS
                                    ? "iPhone • 2 taps via Safari Share"
                                    : "Fast access • Low data usage"}
                            </p>
                        </div>
                    </div>

                    <div className="flex items-center gap-1.5 shrink-0">
                        <button
                            type="button"
                            onClick={triggerInstantInstall}
                            className="inline-flex items-center justify-center gap-1 rounded-lg bg-amber-400 hover:bg-amber-300 px-3 py-1.5 text-xs font-black text-slate-950 shadow-2xs transition-transform active:scale-95"
                        >
                            <svg className="h-3.5 w-3.5" fill="none" stroke="currentColor" strokeWidth="2.4" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                            <span>Install</span>
                        </button>
                        <button
                            type="button"
                            onClick={handleDismiss}
                            aria-label="Dismiss install banner"
                            className="rounded-lg bg-white/10 hover:bg-white/20 px-2 py-1.5 text-xs font-bold text-slate-200"
                        >
                            ✕
                        </button>
                    </div>
                </div>
            )}

            {/* Floating Banner Variant (Landing Page Only) */}
            {variant === "floating" && !dismissed && (
                <div className="fixed bottom-4 left-4 right-4 md:left-auto md:right-6 md:bottom-6 md:w-96 z-50">
                    <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-900 p-4 shadow-2xl border border-emerald-500/40">
                        <div className="flex items-center gap-3 min-w-0">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-500/20 text-emerald-300 ring-1 ring-emerald-400/30">
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                                </svg>
                            </div>
                            <div className="min-w-0">
                                <h3 className="font-bold text-white text-sm">Install NursifyGH App</h3>
                                <p className="text-xs text-slate-300 mt-0.5 truncate">
                                    {hasOneTapAndroid
                                        ? "1-tap instant install."
                                        : isIOS
                                        ? "Add to iPhone Home Screen in 2 taps."
                                        : "Add to home screen in 2 taps."}
                                </p>
                            </div>
                        </div>
                        <div className="flex items-center gap-1.5 shrink-0">
                            <button
                                type="button"
                                onClick={triggerInstantInstall}
                                className="rounded-xl bg-amber-400 px-3.5 py-2 text-xs font-black text-slate-950 hover:bg-amber-300 transition"
                            >
                                Install
                            </button>
                            <button
                                type="button"
                                onClick={handleDismiss}
                                aria-label="Close install prompt"
                                className="rounded-lg px-2 py-2 text-xs font-bold text-slate-400 hover:text-white"
                            >
                                ✕
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* Post-Registration Instant Install Modal */}
            {postRegisterModal && (
                <div className="fixed inset-0 z-[105] flex items-end sm:items-center justify-center bg-black/70 backdrop-blur-xs p-4">
                    <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl border-2 border-emerald-500/40 text-center relative">
                        <button
                            type="button"
                            onClick={() => setPostRegisterModal(false)}
                            className="absolute top-4 right-4 rounded-lg px-2.5 py-1 text-xs font-bold text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                        >
                            Later ✕
                        </button>
                        <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-600 text-white shadow-lg">
                            <svg className="h-7 w-7" fill="none" stroke="currentColor" strokeWidth="2.2" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                            </svg>
                        </div>
                        <span className="inline-block rounded-full bg-emerald-50 border border-emerald-200 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                            Account Created · 3-Day Free Trial Active
                        </span>
                        <h3 className="mt-2 text-xl font-extrabold text-gray-900">
                            Install NursifyGH on Your Phone Now
                        </h3>
                        <p className="mt-1.5 text-sm text-gray-600">
                            Add the app icon to your home screen right here so you never lose your account or questions.
                        </p>

                        <div className="mt-5 space-y-2.5">
                            <button
                                type="button"
                                onClick={triggerInstantInstall}
                                className="w-full rounded-xl bg-brand-700 hover:bg-brand-800 px-4 py-3.5 text-sm font-black text-white shadow-md transition active:scale-98"
                            >
                                {hasOneTapAndroid
                                    ? "⚡ Install App Now (1-Tap)"
                                    : isIOS
                                    ? "📲 Add to iPhone Home Screen"
                                    : "📲 Add NursifyGH to Home Screen"}
                            </button>

                            <button
                                type="button"
                                onClick={saveToWhatsApp}
                                className="w-full rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-4 py-2.5 text-xs font-bold text-emerald-900 transition"
                            >
                                💬 Save App Link to My WhatsApp (Backup)
                            </button>
                        </div>
                    </div>
                </div>
            )}

            {/* In-Place Install Guide (Android + iPhone Safari / Non-Safari iOS) */}
            {showInPlaceGuide && (
                <div
                    className="fixed inset-0 z-[110] flex flex-col justify-end bg-black/65 backdrop-blur-[1px] p-3 sm:items-center sm:justify-center"
                    onClick={() => setShowInPlaceGuide(false)}
                >
                    <div
                        className="w-full max-w-md rounded-3xl bg-white p-5 sm:p-6 shadow-2xl border border-emerald-200 relative"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <button
                            type="button"
                            onClick={() => setShowInPlaceGuide(false)}
                            className="absolute top-3.5 right-3.5 rounded-lg px-2.5 py-1 text-xs font-bold text-gray-400 hover:bg-gray-100 hover:text-gray-700"
                        >
                            ✕
                        </button>

                        {isInAppBrowser && !isIOS ? (
                            <div className="space-y-4 text-center">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 font-black text-xl">
                                    !
                                </div>
                                <h3 className="text-lg font-extrabold text-gray-900">
                                    You Opened This Inside WhatsApp / TikTok
                                </h3>
                                <p className="text-sm text-gray-600">
                                    In-app browsers block phone app installation. Tap below to open directly in Chrome for <strong>1-tap install</strong>:
                                </p>
                                <button
                                    type="button"
                                    onClick={openInAndroidChrome}
                                    className="w-full rounded-xl bg-brand-700 hover:bg-brand-800 px-4 py-3 text-sm font-black text-white shadow"
                                >
                                    Open in Chrome &amp; Install (1-Tap) →
                                </button>
                                <button
                                    type="button"
                                    onClick={copyAppLink}
                                    className="w-full rounded-xl border border-gray-300 bg-gray-50 px-4 py-2.5 text-xs font-bold text-gray-800"
                                >
                                    {copiedLink ? "✓ Link Copied!" : "Copy App Link"}
                                </button>
                            </div>
                        ) : isIOS && !isIOSSafari ? (
                            <div className="space-y-4">
                                <div className="text-center">
                                    <span className="rounded-full bg-amber-50 border border-amber-200 px-3 py-0.5 text-xs font-extrabold text-amber-900">
                                        iPhone · Open in Safari First
                                    </span>
                                    <h3 className="mt-1.5 text-lg font-extrabold text-gray-900">
                                        Install NursifyGH on Your iPhone
                                    </h3>
                                    <p className="text-xs text-gray-600 mt-1">
                                        Apple only allows Home Screen app installation from <strong>Safari</strong>.
                                    </p>
                                </div>

                                <div className="space-y-3 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-gray-800">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-black text-white">1</span>
                                        <p>
                                            Tap <strong>Copy Link</strong> below and paste it into <strong>Safari</strong>.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-black text-white">2</span>
                                        <p>
                                            In Safari, tap <strong>Share (↑)</strong> at the bottom → <strong>"Add to Home Screen"</strong> → <strong>Add</strong>.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={copyAppLink}
                                        className="flex-1 rounded-xl bg-brand-700 px-3 py-2.5 text-xs font-bold text-white"
                                    >
                                        {copiedLink ? "✓ Link Copied!" : "Copy Link for Safari"}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={saveToWhatsApp}
                                        className="flex-1 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-900"
                                    >
                                        💬 Save to WhatsApp
                                    </button>
                                </div>
                            </div>
                        ) : isIOS ? (
                            <div className="space-y-4">
                                <div className="text-center">
                                    <span className="rounded-full bg-brand-50 border border-brand-200 px-3 py-0.5 text-xs font-extrabold text-brand-800">
                                        iPhone / iPad · 2 Quick Taps
                                    </span>
                                    <h3 className="mt-1.5 text-lg font-extrabold text-gray-900">
                                        Add NursifyGH to Your iPhone Home Screen
                                    </h3>
                                </div>

                                <div className="space-y-3 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-gray-800">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-black text-white">1</span>
                                        <p>
                                            Tap the <strong>Share icon</strong>{" "}
                                            <span className="inline-flex items-center justify-center rounded border border-gray-300 bg-white px-1.5 py-0.5 text-xs font-bold text-blue-600">
                                                ↑
                                            </span>{" "}
                                            at the bottom of Safari right below.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-black text-white">2</span>
                                        <p>
                                            Scroll down and tap <strong>"Add to Home Screen"</strong> → <strong>Add</strong>.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={saveToWhatsApp}
                                        className="flex-1 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-900"
                                    >
                                        💬 Save to WhatsApp
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowInPlaceGuide(false)}
                                        className="flex-1 rounded-xl bg-brand-700 px-3 py-2.5 text-xs font-bold text-white"
                                    >
                                        Done ✓
                                    </button>
                                </div>

                                <div className="pt-1 text-center text-brand-700 animate-bounce">
                                    <span className="inline-block rounded-full bg-brand-50 border border-brand-200 px-3 py-0.5 text-xs font-extrabold">
                                        ↓ Tap Share (↑) right below ↓
                                    </span>
                                </div>
                            </div>
                        ) : (
                            <div className="space-y-4">
                                <div className="text-center">
                                    <span className="rounded-full bg-brand-50 border border-brand-200 px-3 py-0.5 text-xs font-extrabold text-brand-800">
                                        Android · 2 Quick Taps
                                    </span>
                                    <h3 className="mt-1.5 text-lg font-extrabold text-gray-900">
                                        Add NursifyGH to Your Home Screen
                                    </h3>
                                </div>

                                <div className="space-y-3 rounded-2xl bg-slate-50 border border-slate-200 p-4 text-sm text-gray-800">
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-black text-white">1</span>
                                        <p>
                                            Tap the <strong>⋮ (3 dots)</strong> menu at the top-right corner of your browser.
                                        </p>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-brand-700 text-xs font-black text-white">2</span>
                                        <p>
                                            Tap <strong>"Install app"</strong> or <strong>"Add to Home screen"</strong> → <strong>Install</strong>.
                                        </p>
                                    </div>
                                </div>

                                <div className="flex gap-2">
                                    <button
                                        type="button"
                                        onClick={saveToWhatsApp}
                                        className="flex-1 rounded-xl border border-emerald-300 bg-emerald-50 px-3 py-2.5 text-xs font-bold text-emerald-900"
                                    >
                                        💬 Save to WhatsApp
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setShowInPlaceGuide(false)}
                                        className="flex-1 rounded-xl bg-brand-700 px-3 py-2.5 text-xs font-bold text-white"
                                    >
                                        Done ✓
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            )}
        </>
    )
}
