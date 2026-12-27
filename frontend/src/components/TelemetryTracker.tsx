import { useEffect, useRef } from "react"
import { useLocation } from "react-router-dom"
import api from "../api/client"
import { useAuth } from "../contexts/AuthContext"

const INSTALL_PENDING_KEY = "nursify_pwa_installed_pending_v1"
const INSTALL_SYNCED_USER_KEY = "nursify_pwa_synced_user_v1"
const UNINSTALL_SYNCED_SESSION_KEY = "nursify_pwa_uninstalled_session_v1"
const LAST_VISIT_KEY = "nursify_last_visit_v1"

function detectDevicePlatform(): string {
    if (typeof navigator === "undefined") return "Unknown"
    const ua = navigator.userAgent || ""
    if (/android/i.test(ua)) return "Android"
    if (/iPad|iPhone|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1)) {
        return "iPhone / iPad"
    }
    if (/Windows/i.test(ua)) return "Windows"
    if (/Macintosh|Mac OS X/i.test(ua)) return "Mac"
    if (/Linux/i.test(ua)) return "Linux"
    return "Mobile / Web"
}

function isStandalonePwa(): boolean {
    if (typeof window === "undefined") return false
    const mqStandalone =
        window.matchMedia &&
        (window.matchMedia("(display-mode: standalone)").matches ||
            window.matchMedia("(display-mode: minimal-ui)").matches ||
            window.matchMedia("(display-mode: window-controls-overlay)").matches)
    const iosStandalone = Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
    return Boolean(mqStandalone || iosStandalone)
}

async function checkAndroidRelatedAppInstalled(): Promise<boolean | null> {
    if (typeof navigator === "undefined" || !("getInstalledRelatedApps" in navigator)) {
        return null
    }
    try {
        const related = await (navigator as Navigator & {
            getInstalledRelatedApps: () => Promise<unknown[]>
        }).getInstalledRelatedApps()
        if (Array.isArray(related)) {
            return related.length > 0
        }
    } catch {
        // unsupported in this browser context
    }
    return null
}

function mapRouteToFeature(pathname: string, search = ""): { key: string; label: string } | null {
    const p = pathname.toLowerCase()
    const s = search.toLowerCase()
    if (p === "/dashboard") return { key: "DASHBOARD", label: "Student Dashboard" }
    if (p === "/courses" || p.endsWith("/upload")) return { key: "COURSES", label: "Courses & Past Questions" }
    if (p.startsWith("/quizzes/results/")) return { key: "QUIZ_RESULTS", label: "Quiz Results & Review" }
    if (p.startsWith("/quizzes/")) return { key: "QUIZ_PRACTICE", label: "Practice Quiz & Questions" }
    if (p === "/cbt-simulator") return { key: "CBT_SIMULATOR", label: "CBT Examination Simulator" }
    if (p === "/mock-exam") return { key: "MOCK_EXAM", label: "60-Min Mock Exam" }
    if (p === "/ai-tutor") return { key: "AI_TUTOR", label: "AI Nursing & Health Tutor" }
    if (p === "/study-pack") return { key: "SNAP_STUDY_PACK", label: "Snap-to-Study-Pack Generator" }
    if (p === "/vibe-hub") {
        if (s.includes("viva") || s.includes("oral")) return { key: "VOICE_ORAL_VIVA", label: "Voice AI Oral Viva" }
        if (s.includes("lang") || s.includes("twi")) return { key: "WARD_LANGUAGE_BRIDGE", label: "Ward Language Bridge" }
        if (s.includes("ward") || s.includes("unfolding")) return { key: "UNFOLDING_WARD_CASES", label: "Unfolding Ward Simulations" }
        return { key: "VIBE_STUDY_HUB", label: "Vibe Study Hub" }
    }
    if (p === "/allied-lab") return { key: "ALLIED_CLINICAL_LAB", label: "Allied Health Clinical Lab" }
    if (p === "/reference-atlas") return { key: "REFERENCE_ATLAS", label: "Clinical Reference & Diagram Atlas" }
    if (p === "/assignments") return { key: "ASSIGNMENT_STUDIO", label: "Assignment & Academic Studio" }
    if (p === "/careplans" || p.startsWith("/careplans/")) return { key: "CARE_PLANS", label: "NANDA Care Plans" }
    if (p === "/clinicals") return { key: "CLINICAL_LOGBOOK", label: "Clinical & OSCE Logbook" }
    if (p === "/pharmacology") return { key: "PHARMACOLOGY", label: "Pharmacology & Drug Calc" }
    if (p === "/cases") return { key: "CLINICAL_CASES", label: "Clinical Case Studies" }
    if (p === "/revision") return { key: "SMART_REVISION", label: "Smart Revision & Flashcards" }
    if (p === "/study-planner") return { key: "STUDY_PLANNER", label: "Smart Study Planner" }
    if (p === "/analytics") return { key: "ANALYTICS", label: "Performance Analytics" }
    if (p === "/leaderboard") return { key: "LEADERBOARD", label: "Cohort Leaderboard & Blitz" }
    if (p === "/library" || p.startsWith("/library/")) return { key: "COMMUNITY_LIBRARY", label: "Community NCP Library" }
    if (p === "/theory-practical") return { key: "THEORY_PRACTICAL", label: "Theory & Practical Hub" }
    if (p === "/ambassador") return { key: "AMBASSADOR_HUB", label: "Ambassador Dashboard" }
    if (p === "/my-submissions") return { key: "MY_SUBMISSIONS", label: "My Question Submissions" }
    if (p === "/subscribe") return { key: "SUBSCRIBE_PAGE", label: "Subscription & Pass Page" }
    if (p === "/checkout/callback") return { key: "MOMO_CHECKOUT", label: "MoMo Payment Verification" }
    if (p.startsWith("/shared/")) return { key: "SHARED_PLAN", label: "Shared Study/Care Plan" }
    if (p === "/profile") return { key: "PROFILE", label: "Student Profile" }
    if (p.startsWith("/support")) return { key: "SUPPORT", label: "Help & Support" }
    return null
}

export default function TelemetryTracker() {
    const { user } = useAuth()
    const location = useLocation()
    const inFlightRef = useRef<string>("")

    // Listen for real browser install & beforeinstallprompt events
    useEffect(() => {
        const onAppInstalled = () => {
            try {
                localStorage.setItem(INSTALL_PENDING_KEY, "1")
                sessionStorage.removeItem(UNINSTALL_SYNCED_SESSION_KEY)
            } catch {
                // ignore storage errors
            }
            if (user?.id) {
                api.post("/accounts/telemetry/event/", {
                    event_type: "PWA_INSTALLED",
                    is_standalone: true,
                    platform: detectDevicePlatform(),
                    route_path: window.location.pathname,
                })
                    .then(() => {
                        try {
                            localStorage.setItem(INSTALL_SYNCED_USER_KEY, `${user.id}:installed`)
                            localStorage.removeItem(INSTALL_PENDING_KEY)
                        } catch {
                            // ignore
                        }
                    })
                    .catch(() => {})
            }
        }

        const onBeforeInstallPrompt = () => {
            // Browser confirms the PWA is NOT currently installed on this device
            try {
                localStorage.removeItem(INSTALL_PENDING_KEY)
                localStorage.removeItem(INSTALL_SYNCED_USER_KEY)
            } catch {
                // ignore
            }
            const userMarkedInstalled = Boolean((user as (typeof user & { app_installed?: boolean }) | null)?.app_installed)
            if (user?.id && userMarkedInstalled) {
                const sessionKey = `${user.id}:uninstalled`
                try {
                    if (sessionStorage.getItem(UNINSTALL_SYNCED_SESSION_KEY) === sessionKey) return
                    sessionStorage.setItem(UNINSTALL_SYNCED_SESSION_KEY, sessionKey)
                } catch {
                    // ignore
                }
                api.post("/accounts/telemetry/event/", {
                    event_type: "PWA_UNINSTALLED",
                    is_standalone: false,
                    platform: detectDevicePlatform(),
                    route_path: window.location.pathname,
                }).catch(() => {})
            }
        }

        window.addEventListener("appinstalled", onAppInstalled)
        window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt)
        return () => {
            window.removeEventListener("appinstalled", onAppInstalled)
            window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt)
        }
    }, [user])

    // Verify & sync real PWA install status once authenticated
    useEffect(() => {
        if (!user?.id) return
        let cancelled = false

        async function verifyAndSyncInstall() {
            let pendingInstall = false
            try {
                pendingInstall = localStorage.getItem(INSTALL_PENDING_KEY) === "1"
            } catch {
                // ignore
            }

            const standalone = isStandalonePwa()
            const relatedInstalled = standalone ? true : await checkAndroidRelatedAppInstalled()
            if (cancelled) return

            const confirmedInstalled = Boolean(standalone || pendingInstall || relatedInstalled === true)

            if (confirmedInstalled) {
                const syncedKey = `${user!.id}:installed`
                try {
                    if (localStorage.getItem(INSTALL_SYNCED_USER_KEY) === syncedKey) return
                } catch {
                    // ignore
                }
                api.post("/accounts/telemetry/event/", {
                    event_type: "PWA_INSTALLED",
                    is_standalone: true,
                    platform: detectDevicePlatform(),
                    route_path: location.pathname,
                })
                    .then(() => {
                        try {
                            localStorage.setItem(INSTALL_SYNCED_USER_KEY, syncedKey)
                            localStorage.removeItem(INSTALL_PENDING_KEY)
                            sessionStorage.removeItem(UNINSTALL_SYNCED_SESSION_KEY)
                        } catch {
                            // ignore
                        }
                    })
                    .catch(() => {})
                return
            }

            // Android Chrome explicitly confirmed WebAPK is not installed on this phone
            if (relatedInstalled === false && !standalone && !pendingInstall) {
                try {
                    localStorage.removeItem(INSTALL_SYNCED_USER_KEY)
                } catch {
                    // ignore
                }
                const userMarkedInstalled = Boolean(
                    (user as (typeof user & { app_installed?: boolean }) | null)?.app_installed
                )
                if (userMarkedInstalled) {
                    const sessionKey = `${user!.id}:uninstalled`
                    try {
                        if (sessionStorage.getItem(UNINSTALL_SYNCED_SESSION_KEY) === sessionKey) return
                        sessionStorage.setItem(UNINSTALL_SYNCED_SESSION_KEY, sessionKey)
                    } catch {
                        // ignore
                    }
                    api.post("/accounts/telemetry/event/", {
                        event_type: "PWA_UNINSTALLED",
                        is_standalone: false,
                        platform: detectDevicePlatform(),
                        route_path: location.pathname,
                    }).catch(() => {})
                }
            }
        }

        verifyAndSyncInstall()
        return () => {
            cancelled = true
        }
    }, [user, location.pathname])

    // Track student page & feature visits (skip admin/staff accounts)
    useEffect(() => {
        if (!user?.id || user.is_staff || user.is_superuser) return

        const feat = mapRouteToFeature(location.pathname, location.search)
        if (!feat) return

        const stampKey = `${user.id}:${feat.key}:${location.pathname}`
        const now = Date.now()
        try {
            const raw = sessionStorage.getItem(LAST_VISIT_KEY)
            if (raw) {
                const parsed = JSON.parse(raw) as { key: string; ts: number }
                if (parsed.key === stampKey && now - parsed.ts < 25_000) {
                    return
                }
            }
            sessionStorage.setItem(LAST_VISIT_KEY, JSON.stringify({ key: stampKey, ts: now }))
        } catch {
            // ignore storage errors
        }

        if (inFlightRef.current === stampKey) return
        inFlightRef.current = stampKey

        api.post("/accounts/telemetry/event/", {
            event_type: "PAGE_VISIT",
            feature_key: feat.key,
            feature_label: feat.label,
            route_path: location.pathname,
            is_standalone: isStandalonePwa(),
            platform: detectDevicePlatform(),
        })
            .catch(() => {})
            .finally(() => {
                if (inFlightRef.current === stampKey) {
                    inFlightRef.current = ""
                }
            })
    }, [user?.id, user?.is_staff, user?.is_superuser, location.pathname, location.search])

    return null
}
