import { useEffect, useRef } from "react"
import { useLocation } from "react-router-dom"
import api from "../api/client"
import { useAuth } from "../contexts/AuthContext"

const INSTALL_PENDING_KEY = "nursify_pwa_installed_pending_v1"
const INSTALL_SYNCED_USER_KEY = "nursify_pwa_synced_user_v1"
const LAST_VISIT_KEY = "nursify_last_visit_v1"

function detectDevicePlatform(): string {
    if (typeof navigator === "undefined") return "Unknown"
    const ua = navigator.userAgent || ""
    if (/android/i.test(ua)) return "Android"
    if (/iPad|iPhone|iPod/.test(ua)) return "iPhone / iPad"
    if (/Windows/i.test(ua)) return "Windows"
    if (/Macintosh|Mac OS X/i.test(ua)) return "Mac"
    if (/Linux/i.test(ua)) return "Linux"
    return "Mobile / Web"
}

function isStandalonePwa(): boolean {
    if (typeof window === "undefined") return false
    const mqStandalone = window.matchMedia && window.matchMedia("(display-mode: standalone)").matches
    const iosStandalone = Boolean((window.navigator as Navigator & { standalone?: boolean }).standalone)
    return Boolean(mqStandalone || iosStandalone)
}

function mapRouteToFeature(pathname: string): { key: string; label: string } | null {
    const p = pathname.toLowerCase()
    if (p === "/dashboard") return { key: "DASHBOARD", label: "Student Dashboard" }
    if (p === "/courses" || p.endsWith("/upload")) return { key: "COURSES", label: "Courses & Past Questions" }
    if (p.startsWith("/quizzes/")) return { key: "QUIZ_PRACTICE", label: "Practice Quiz & Results" }
    if (p === "/cbt-simulator") return { key: "CBT_SIMULATOR", label: "CBT Examination Simulator" }
    if (p === "/mock-exam") return { key: "MOCK_EXAM", label: "60-Min Mock Exam" }
    if (p === "/ai-tutor") return { key: "AI_TUTOR", label: "AI Nursing Tutor" }
    if (p === "/assignments") return { key: "ASSIGNMENT_STUDIO", label: "Assignment & Academic Studio" }
    if (p === "/careplans" || p.startsWith("/careplans/")) return { key: "CARE_PLANS", label: "NANDA Care Plans" }
    if (p === "/clinicals") return { key: "CLINICAL_LOGBOOK", label: "Clinical & OSCE Logbook" }
    if (p === "/pharmacology") return { key: "PHARMACOLOGY", label: "Pharmacology & Drug Calc" }
    if (p === "/cases") return { key: "CLINICAL_CASES", label: "Clinical Case Studies" }
    if (p === "/revision") return { key: "SMART_REVISION", label: "Smart Revision & Flashcards" }
    if (p === "/study-planner") return { key: "STUDY_PLANNER", label: "Smart Study Planner" }
    if (p === "/analytics") return { key: "ANALYTICS", label: "Performance Analytics" }
    if (p === "/leaderboard") return { key: "LEADERBOARD", label: "Cohort Leaderboard" }
    if (p === "/library" || p.startsWith("/library/")) return { key: "COMMUNITY_LIBRARY", label: "Community NCP Library" }
    if (p === "/theory-practical") return { key: "THEORY_PRACTICAL", label: "Theory & Practical Hub" }
    if (p === "/ambassador") return { key: "AMBASSADOR_HUB", label: "Ambassador Dashboard" }
    if (p === "/subscribe") return { key: "SUBSCRIBE_PAGE", label: "Subscription & Pass Page" }
    if (p === "/profile") return { key: "PROFILE", label: "Student Profile" }
    if (p.startsWith("/support")) return { key: "SUPPORT", label: "Help & Support" }
    return null
}

export default function TelemetryTracker() {
    const { user } = useAuth()
    const location = useLocation()
    const inFlightRef = useRef<string>("")

    // Listen for browser PWA install event even before login
    useEffect(() => {
        const onAppInstalled = () => {
            try {
                localStorage.setItem(INSTALL_PENDING_KEY, "1")
            } catch {
                // ignore storage errors
            }
            if (user?.id) {
                api.post("/accounts/telemetry/event/", {
                    event_type: "PWA_INSTALLED",
                    is_standalone: true,
                    platform: detectDevicePlatform(),
                    route_path: window.location.pathname,
                }).catch(() => {})
            }
        }
        window.addEventListener("appinstalled", onAppInstalled)
        return () => window.removeEventListener("appinstalled", onAppInstalled)
    }, [user?.id])

    // Sync PWA install status once authenticated
    useEffect(() => {
        if (!user?.id) return
        let pendingInstall = false
        try {
            pendingInstall = localStorage.getItem(INSTALL_PENDING_KEY) === "1"
        } catch {
            // ignore
        }

        const standalone = isStandalonePwa() || pendingInstall
        if (!standalone) return

        const syncedKey = `${user.id}:installed`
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
                } catch {
                    // ignore
                }
            })
            .catch(() => {})
    }, [user?.id, location.pathname])

    // Track student page & feature visits (skip admin/staff accounts)
    useEffect(() => {
        if (!user?.id || user.is_staff || user.is_superuser) return

        const feat = mapRouteToFeature(location.pathname)
        if (!feat) return

        const stampKey = `${user.id}:${feat.key}:${location.pathname}`
        const now = Date.now()
        try {
            const raw = sessionStorage.getItem(LAST_VISIT_KEY)
            if (raw) {
                const parsed = JSON.parse(raw) as { key: string; ts: number }
                if (parsed.key === stampKey && now - parsed.ts < 120_000) {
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
    }, [user?.id, user?.is_staff, user?.is_superuser, location.pathname])

    return null
}
