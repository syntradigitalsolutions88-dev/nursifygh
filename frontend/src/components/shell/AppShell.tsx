import { useQuery, useQueryClient } from "@tanstack/react-query"
import { getAdminFeedback } from "../../api/admin"
import api from "../../api/client"
import ChatWidget from "../support/ChatWidget"
import { useEffect, useState } from "react"
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom"
import GhanaQuickRefDrawer from "../GhanaQuickRefDrawer"

import { useAuth } from "../../contexts/AuthContext"
import Avatar from "../ui/Avatar"
import Badge from "../ui/Badge"
import Logo from "../ui/Logo"
import OnboardingTour from "../OnboardingTour"
import NotificationBell from "../notifications/NotificationBell"
import UnreadBroadcastBanner from "../notifications/UnreadBroadcastBanner"
import FeedbackButton from "../feedback/FeedbackButton"
import UpgradeModal, { openUpgradeModal } from "../UpgradeModal"
import { getSubscriptionStatus } from "../../api/payments"

import { hasClinicalPractice, hasPartographLab, isAlliedHealthProgram, isNursingProgram } from "../../types/api"
type ProgramGate = (program?: string | null) => boolean

interface NavItem {
    label: string
    to: string
    icon: React.ReactNode
    end?: boolean
    visibleFor?: ProgramGate
    alliedLabel?: string
}

function DashboardIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 12l8.954-8.955c.44-.439 1.152-.439 1.591 0L21.75 12M4.5 9.75v10.125c0 .621.504 1.125 1.125 1.125H9.75v-4.875c0-.621.504-1.125 1.125-1.125h2.25c.621 0 1.125.504 1.125 1.125V21h4.125c.621 0 1.125-.504 1.125-1.125V9.75M8.25 21h8.25" /></svg> }
function CoursesIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" /></svg> }
function TrophyIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z" /></svg> }
function ClinicalsIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" /></svg> }
function CarePlansIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" /></svg> }
function TheoryOsceIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125M18 14v4.75A2.25 2.25 0 0115.75 21H5.25A2.25 2.25 0 013 18.75V8.25A2.25 2.25 0 015.25 6H10" /></svg> }
function LibraryIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M12 21v-8.25M15.75 21v-8.25M8.25 21v-8.25M3 9l9-6 9 6m-1.5 12V10.332A48.36 48.36 0 0012 9.75c-2.551 0-5.056.2-7.5.582V21M3 21h18M12 6.75h.008v.008H12V6.75z" /></svg> }
function SubmissionsIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg> }
function ProfileIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM5.001 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z" /></svg> }
function AmbassadorIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" /></svg> }
function HelpIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M9.879 7.519c1.171-1.025 3.071-1.025 4.242 0 1.172 1.025 1.172 2.687 0 3.712-.203.179-.43.326-.67.442-.745.361-1.45.999-1.45 1.827v.75M21 12a9 9 0 11-18 0 9 9 0 0118 0zm-9 5.25h.008v.008H12v-.008z" /></svg> }
function SubscribeIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="M2.25 8.25h19.5M2.25 9h19.5m-16.5 5.25h6m-6 2.25h3m-3.75 3h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5z" /></svg> }
function RevisionIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg> }
function CasesIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> }
function PharmaIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" /></svg> }
function AnalyticsIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg> }
function PlannerIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg> }
function SimulatorIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> }
function TutorIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6"><path d="M22 10v6M2 10l10-5 10 5-10 5z" /><path d="M6 12v5c3 3 9 3 12 0v-5" /><path d="M12 8v4M10 10h4" /></svg> }
function BellIcon() { return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6"><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg> }

const sidebarGroups: Array<{ title: string; items: NavItem[] }> = [
    {
        title: "Exam Prep",
        items: [
            { label: "Dashboard", to: "/dashboard", icon: <DashboardIcon />, end: true },
            { label: "Courses", to: "/courses", icon: <CoursesIcon /> },
            { label: "CBT Simulator", to: "/cbt-simulator", icon: <SimulatorIcon /> },
            { label: "Theory & Practical", to: "/theory-practical", icon: <TheoryOsceIcon /> },
            { label: "AI Tutor", to: "/ai-tutor", icon: <TutorIcon /> },
            { label: "Assignment Studio", to: "/assignments", icon: <CarePlansIcon /> },
            { label: "PowerPoint Studio", to: "/powerpoint", icon: <CarePlansIcon /> },
            { label: "Smart Revision", to: "/revision", icon: <RevisionIcon /> },
        ],
    },
    {
        title: "Study & Ward Tools",
        items: [
            { label: "Smart Flashcards", to: "/dashboard?toolkit=flashcards", icon: <RevisionIcon /> },
            { label: "Ward Audio & Offline", to: "/dashboard?toolkit=audio_offline", icon: <CoursesIcon />, alliedLabel: "Audio & Offline" },
            { label: "Campus Pulse & Share", to: "/dashboard?toolkit=campus_pulse", icon: <TrophyIcon /> },
            { label: "Clinical Diagrams Atlas", to: "/theory-practical?tool=diagrams", icon: <CasesIcon />, visibleFor: isNursingProgram },
            { label: "Care Plan & Logbook", to: "/theory-practical?tool=careplan", icon: <CarePlansIcon />, visibleFor: isNursingProgram },
            { label: "10-Min OSCE Timer", to: "/theory-practical?tool=osce", icon: <TheoryOsceIcon />, visibleFor: isNursingProgram },
            { label: "Partograph & IV Drip Lab", to: "/pharmacology?lab=partograph", icon: <PharmaIcon />, visibleFor: hasPartographLab },
            { label: "Friday NMC Blitz", to: "/leaderboard?blitz=1", icon: <SimulatorIcon />, alliedLabel: "Friday Blitz" },
        ],
    },
    {
        title: "Programme Lab & Tools",
        items: [
            { label: "Practical & OSCE Lab", to: "/allied-lab", icon: <AnalyticsIcon />, visibleFor: isAlliedHealthProgram },
            { label: "Reference Atlas", to: "/reference-atlas", icon: <LibraryIcon />, visibleFor: isAlliedHealthProgram },
            { label: "Track Templates", to: "/reference-atlas?tool=templates", icon: <CasesIcon />, visibleFor: isAlliedHealthProgram },
            { label: "Viva & Practical Timer", to: "/reference-atlas?tool=viva", icon: <TheoryOsceIcon />, visibleFor: isAlliedHealthProgram },
        ],
    },
    {
        title: "Clinical Practice",
        items: [
            { label: "Clinical Cases", to: "/cases", icon: <CasesIcon />, visibleFor: hasClinicalPractice },
            { label: "Clinicals Logbook", to: "/clinicals", icon: <ClinicalsIcon />, alliedLabel: "Practicum Logbook" },
            { label: "Care Plans", to: "/careplans", icon: <CarePlansIcon />, visibleFor: isNursingProgram },
            { label: "Master Care Plans", to: "/library", icon: <LibraryIcon />, visibleFor: isNursingProgram },
            { label: "Pharmacology", to: "/pharmacology", icon: <PharmaIcon /> },
        ],
    },
    {
        title: "Progress & Account",
        items: [
            { label: "Analytics", to: "/analytics", icon: <AnalyticsIcon /> },
            { label: "Study Planner", to: "/study-planner", icon: <PlannerIcon /> },
            { label: "Leaderboard", to: "/leaderboard", icon: <TrophyIcon /> },
            { label: "My Submissions", to: "/my-submissions", icon: <SubmissionsIcon /> },
            { label: "Ambassador", to: "/ambassador", icon: <AmbassadorIcon /> },
            { label: "Profile", to: "/profile", icon: <ProfileIcon /> },
            { label: "Help & Support", to: "/support", icon: <HelpIcon /> },
        ],
    },
]

const allNavItems: NavItem[] = sidebarGroups.flatMap((g) => g.items)

function getVisibleSidebarGroups(program?: string | null, isAdmin = false) {
    const isAllied = isAlliedHealthProgram(program)
    return sidebarGroups
        .map((group) => ({
            ...group,
            items: group.items
                .filter((item) => isAdmin || !item.visibleFor || item.visibleFor(program))
                .map((item) => ({
                    ...item,
                    label: isAllied && item.alliedLabel ? item.alliedLabel : item.label,
                })),
        }))
        .filter((group) => group.items.length > 0)
}

function getStudentMobileNavItems(_program?: string | null, _isAdmin = false): NavItem[] {
    const fourthItem: NavItem = { label: "Theory", to: "/theory-practical", icon: <TheoryOsceIcon /> }

    return [
        { label: "Home", to: "/dashboard", icon: <DashboardIcon />, end: true },
        { label: "Courses", to: "/courses", icon: <CoursesIcon /> },
        { label: "CBT Exam", to: "/cbt-simulator", icon: <SimulatorIcon /> },
        fourthItem,
        { label: "AI Tutor", to: "/ai-tutor", icon: <TutorIcon /> },
    ]
}

const adminMobileNavItems: NavItem[] = [
    { label: "Hub", to: "/admin-control", icon: <SimulatorIcon /> },
    { label: "Users", to: "/admin-commissions", icon: <AmbassadorIcon /> },
    { label: "Installs", to: "/admin-activity", icon: <AnalyticsIcon /> },
    { label: "Alerts", to: "/admin-notifications", icon: <BellIcon /> },
    { label: "Student", to: "/dashboard", icon: <DashboardIcon /> },
]

export default function AppShell({ children }: { children: React.ReactNode }) {
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    try {
      return localStorage.getItem("nursify_dark_mode_v1") === "1"
    } catch {
      return false
    }
  })

  useEffect(() => {
    try {
      localStorage.setItem("nursify_dark_mode_v1", darkMode ? "1" : "0")
      document.documentElement.classList.toggle("dark", darkMode)
      document.body.classList.toggle("nursify-dark", darkMode)
    } catch {}
  }, [darkMode])

    const { user, logout, refreshUser } = useAuth()
    const queryClient = useQueryClient()
    const [isRefreshing, setIsRefreshing] = useState(false)
    const navigate = useNavigate()
    const location = useLocation()
    const [profileOpen, setProfileOpen] = useState(false)
    const [moreOpen, setMoreOpen] = useState(false)
    const [isDark, setIsDark] = useState<boolean>(() => {
        try {
            return localStorage.getItem("nursify_theme") === "dark"
        } catch {
            return false
        }
    })

    useEffect(() => {
        const sync = () => {
            try {
                setIsDark(localStorage.getItem("nursify_theme") === "dark")
            } catch {}
        }
        window.addEventListener("nursify:theme-change", sync)
        return () => window.removeEventListener("nursify:theme-change", sync)
    }, [])

    const toggleGlobalTheme = () => {
        const next = !isDark
        setIsDark(next)
        try {
            localStorage.setItem("nursify_theme", next ? "dark" : "light")
        } catch {}
        document.documentElement.classList.toggle("dark", next)
        window.dispatchEvent(new Event("nursify:theme-change"))
    }
    const [assignmentAlertOpen, setAssignmentAlertOpen] = useState(false)
    const [globalWardRefOpen, setGlobalWardRefOpen] = useState(false)
    const [wardRefInitialCat, setWardRefInitialCat] = useState<string | undefined>(undefined)

    useEffect(() => {
        const openLangs = () => {
            setWardRefInitialCat("Ward Languages")
            setGlobalWardRefOpen(true)
            window.setTimeout(() => {
                window.dispatchEvent(new CustomEvent("nursify:ward-ref-category", { detail: { category: "Ward Languages" } }))
            }, 80)
        }
        window.addEventListener("nursify:open-ward-languages", openLangs)
        return () => window.removeEventListener("nursify:open-ward-languages", openLangs)
    }, [])

    if (!user) return null

    const authUser = user as (typeof user & { is_staff?: boolean; is_superuser?: boolean })
    const isStaff = Boolean(authUser.is_staff || authUser.is_superuser)
    const mobileNavItems =
        isStaff && location.pathname.startsWith("/admin-")
            ? adminMobileNavItems
            : getStudentMobileNavItems(user?.program, Boolean(user?.is_staff || user?.is_superuser))

    const { data: adminNavBadges } = useQuery({
        queryKey: ["admin-command-bar-badges"],
        enabled: isStaff,
        staleTime: 60_000,
        refetchInterval: 120_000,
        queryFn: async () => {
            const [fbRes, commRes] = await Promise.all([
                getAdminFeedback().catch(() => null),
                api.get("/accounts/admin/commissions-overview/").catch(() => null),
            ])
            const fbItems: Array<{ status?: string; admin_response?: string }> =
                fbRes?.feedback || fbRes?.results || []
            const openFeedback = fbItems.filter(
                (f) => String(f.status || "").toUpperCase() !== "RESOLVED" && !String(f.admin_response || "").trim()
            ).length
            const payments: Array<{ status?: string }> = commRes?.data?.payments || []
            const pendingPayments = payments.filter(
                (p) => p.status !== "SUCCESS" && p.status !== "FAILED"
            ).length
            return { openFeedback, pendingPayments }
        },
    })

    const { data: subStatus } = useQuery({
        queryKey: ["subscription-status"],
        queryFn: getSubscriptionStatus,
        staleTime: 60_000,
    })

    const currentNav = allNavItems.find((item) => {
        const [itemPath, itemQuery] = item.to.split("?")
        if (itemQuery) {
            return location.pathname === itemPath && location.search.includes(itemQuery)
        }
        return item.end ? location.pathname === itemPath : location.pathname.startsWith(itemPath)
    })

    function handleLogout() {
        logout()
        navigate("/", { replace: true })
    }

    return (
        <div className="min-h-screen bg-surface overflow-x-hidden">
            {/* SIDEBAR - HIDDEN ON PRINT */}
            <aside className="hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 lg:w-56 xl:w-60 border-r border-border bg-surface-subtle z-20 print:hidden">
                <div className="px-4 py-3.5 border-b border-border">
                    <Link to="/dashboard" aria-label="Dashboard">
                        <Logo size="md" />
                    </Link>
                </div>

                <nav className="sidebar-scroll flex-1 px-2.5 py-3 space-y-4 overflow-y-auto">
                    {isStaff && (
                        <div className="space-y-1 pb-3 border-b border-border">
                            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-brand-800">
                                Admin Command Hub
                            </p>
                            <NavLink
                                to="/admin-control"
                                className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? "bg-brand-100 text-brand-900" : "text-on-surface-muted hover:text-on-surface hover:bg-surface-inset"}`
                                }
                            >
                                <SimulatorIcon />
                                <span>Control Hub</span>
                            </NavLink>
                            <NavLink
                                to="/admin-commissions"
                                className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? "bg-brand-100 text-brand-900" : "text-on-surface-muted hover:text-on-surface hover:bg-surface-inset"}`
                                }
                            >
                                <AmbassadorIcon />
                                <span>Users &amp; Outreach</span>
                            </NavLink>
                            <NavLink
                                to="/admin-activity"
                                className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? "bg-brand-100 text-brand-900" : "text-on-surface-muted hover:text-on-surface hover:bg-surface-inset"}`
                                }
                            >
                                <AnalyticsIcon />
                                <span>App Installs &amp; Activity</span>
                            </NavLink>
                            <NavLink
                                to="/admin-notifications"
                                className={({ isActive }) =>
                                    `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold transition-colors ${isActive ? "bg-brand-100 text-brand-900" : "text-on-surface-muted hover:text-on-surface hover:bg-surface-inset"}`
                                }
                            >
                                <BellIcon />
                                <span>Broadcasts &amp; Feedback</span>
                            </NavLink>
                            <a
                                href="https://nursifygh-api.onrender.com/admin/"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-semibold text-on-surface-muted hover:text-on-surface hover:bg-surface-inset0 transition-colors"
                            >
                                <LibraryIcon />
                                <span>Django Admin ↗</span>
                            </a>
                        </div>
                    )}
                    {getVisibleSidebarGroups(user?.program, Boolean(user?.is_staff || user?.is_superuser)).map((group) => (
                        <div key={group.title} className="space-y-1">
                            <p className="px-3 text-[11px] font-bold uppercase tracking-wider text-on-surface-muted/80">
                                {group.title}
                            </p>
                            {group.items.map((item) => (
                                <NavLink
                                    key={item.to}
                                    to={item.to}

                                    end={item.end}
                                    className={({ isActive }) =>
                                        `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${isActive ? "bg-brand-50 text-brand-800 font-semibold" : "text-on-surface-muted hover:text-on-surface hover:bg-surface-inset"}`
                                    }
                                >
                                    {item.icon}
                                    <span>{item.label}</span>
                                </NavLink>
                            ))}
                        </div>
                    ))}
                </nav>

                <div className="px-3 pb-3">
                    {user.has_active_subscription ? (
                        <div className="rounded-xl border border-border bg-white p-3 space-y-1.5">
                            <div className="flex items-center justify-between gap-1">
                                <div className="flex items-center gap-1.5 min-w-0">
                                    <span className="h-2 w-2 rounded-full bg-emerald-500 shrink-0" />
                                    <p className="text-xs font-bold text-on-surface truncate">
                                        {!user.has_paid
                                            ? "Free Trial"
                                            : user.active_plan_tier === "SPRINT_7"
                                              ? "7-Day Sprint"
                                              : user.active_plan_tier === "MONTHLY_30"
                                                ? "30-Day Pass"
                                                : user.active_plan_tier === "SQUAD_REWARD"
                                                  ? "Squad Pass"
                                                  : "Semester Pass"}
                                    </p>
                                </div>
                                {(subStatus?.streak_shields ?? user.streak_shields ?? 0) > 0 && (
                                    <span className="rounded-full bg-amber-100 px-1.5 py-0.5 text-[10px] font-extrabold text-amber-900">
                                        {subStatus?.streak_shields ?? user.streak_shields} Shield
                                    </span>
                                )}
                            </div>
                            <p className="text-[11px] text-on-surface-muted">
                                {user.subscription_expires_at
                                    ? `Until ${new Date(user.subscription_expires_at).toLocaleDateString("en-GB", { day: "numeric", month: "short" })} (${subStatus?.days_remaining ?? ""}d)`
                                    : "Active"}
                            </p>
                            {!user.has_paid && (
                                <button
                                    type="button"
                                    onClick={() => openUpgradeModal({ defaultTier: "SEMESTER_120" })}
                                    className="w-full rounded-lg bg-teal-700 hover:bg-teal-800 py-1 text-[11px] font-extrabold text-white transition-colors"
                                >
                                    Lock In Pro (GHS 12+) →
                                </button>
                            )}
                        </div>
                    ) : (
                        <button
                            type="button"
                            onClick={() => openUpgradeModal({ defaultTier: "SEMESTER_120" })}
                            className="w-full text-left rounded-xl border border-brand-200 bg-brand-50 p-3 hover:bg-brand-100/80 transition-colors cursor-pointer"
                        >
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-bold text-brand-900">Free Plan</p>
                                <span className="text-[10px] font-extrabold text-brand-700">
                                    {subStatus?.quotas?.mcqs?.remaining ?? 15}/15 Qs
                                </span>
                            </div>
                            <p className="mt-0.5 text-[11px] text-brand-800">From GHS 12 · MoMo / Card</p>
                            <p className="mt-1.5 text-xs font-extrabold text-brand-700">Upgrade to Pro →</p>
                        </button>
                    )}
                </div>

                <div className="border-t border-border px-3 py-3">
                    <div className="flex items-center gap-2">
                        <Avatar name={user.full_name} size="sm" />
                        <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-on-surface">{user.full_name}</p>
                            <p className="truncate text-xs text-on-surface-muted">{user.level_display}</p>
                        </div>
                                      <button
                type="button"
                onClick={() => setDarkMode((d) => !d)}
                aria-label="Toggle dark mode"
                className="rounded-lg border border-slate-300/70 bg-white/90 hover:bg-slate-100 px-2.5 py-1.5 text-xs font-extrabold text-slate-800 transition-colors"
              >
                {darkMode ? "Light" : "Dark"}
              </button>
              <button onClick={handleLogout} className="rounded p-1 text-on-surface-muted hover:bg-surface-inset hover:text-on-surface" aria-label="Log out" title="Log out">
                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-4 w-4"><path strokeLinecap="round" strokeLinejoin="round" d="M15.75 9V5.25A2.25 2.25 0 0013.5 3h-6a2.25 2.25 0 00-2.25 2.25v13.5A2.25 2.25 0 007.5 21h6a2.25 2.25 0 002.25-2.25V15M12 9l-3 3m0 0l3 3m-3-3h12.75" /></svg>
                        </button>
                    </div>
                </div>
            </aside>

            <div className="lg:pl-56 xl:pl-60 print:pl-0">
                {/* HEADER - HIDDEN ON PRINT */}
                <header className="sticky top-0 z-30 bg-surface/95 backdrop-blur-sm border-b border-border print:hidden">
                    {isStaff && (
                        <div className="bg-slate-900 text-white border-b border-emerald-500/30 px-2.5 py-1.5 sm:px-4 lg:px-8">
                            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar text-[11px] font-bold whitespace-nowrap">
                                <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-500/20 border border-emerald-400/40 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-emerald-300 shrink-0">
                                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
                                    Admin
                                </span>
                                <Link
                                    to="/admin-control"
                                    className={`rounded-lg px-2.5 py-1 transition-colors ${
                                        location.pathname.startsWith("/admin-control")
                                            ? "bg-amber-400 text-slate-950 font-extrabold"
                                            : "bg-white/10 text-slate-100 hover:bg-white/20"
                                    }`}
                                >
                                    Control Hub
                                </Link>
                                <Link
                                    to="/admin-commissions"
                                    className={`rounded-lg px-2.5 py-1 transition-colors ${
                                        location.pathname.startsWith("/admin-commissions")
                                            ? "bg-amber-400 text-slate-950 font-extrabold"
                                            : "bg-white/10 text-slate-100 hover:bg-white/20"
                                    }`}
                                >
                                    Users &amp; Outreach
                                    {(adminNavBadges?.pendingPayments ?? 0) > 0 && (
                                        <span className="ml-1.5 inline-flex items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                                            {adminNavBadges!.pendingPayments}
                                        </span>
                                    )}
                                </Link>
                                <Link
                                    to="/admin-activity"
                                    className={`rounded-lg px-2.5 py-1 transition-colors ${
                                        location.pathname.startsWith("/admin-activity")
                                            ? "bg-amber-400 text-slate-950 font-extrabold"
                                            : "bg-white/10 text-slate-100 hover:bg-white/20"
                                    }`}
                                >
                                    App Installs &amp; Activity
                                </Link>
                                <Link
                                    to="/admin-notifications"
                                    className={`rounded-lg px-2.5 py-1 transition-colors ${
                                        location.pathname.startsWith("/admin-notifications")
                                            ? "bg-amber-400 text-slate-950 font-extrabold"
                                            : "bg-white/10 text-slate-100 hover:bg-white/20"
                                    }`}
                                >
                                    Broadcasts &amp; Feedback
                                    {(adminNavBadges?.openFeedback ?? 0) > 0 && (
                                        <span className="ml-1.5 inline-flex items-center justify-center rounded-full bg-rose-500 px-1.5 py-0.5 text-[10px] font-black text-white">
                                            {adminNavBadges!.openFeedback}
                                        </span>
                                    )}
                                </Link>
                                <a
                                    href="https://nursifygh-api.onrender.com/admin/"
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="rounded-lg bg-white/10 text-emerald-200 hover:bg-white/20 px-2.5 py-1 transition-colors"
                                >
                                    Django Admin ↗
                                </a>
                                <Link
                                    to="/dashboard"
                                    className={`ml-auto rounded-lg px-2.5 py-1 transition-colors ${
                                        !location.pathname.startsWith("/admin-")
                                            ? "bg-emerald-500 text-slate-950 font-extrabold"
                                            : "border border-white/20 text-slate-200 hover:bg-white/10"
                                    }`}
                                >
                                    Student View
                                </Link>
                            </div>
                        </div>
                    )}
                    <div className="flex items-center justify-between gap-1 px-2 py-2 sm:px-4 sm:py-2.5 lg:px-6 lg:py-2.5">
                        <div className="lg:hidden shrink-0">
                            <Link to="/dashboard" aria-label="Dashboard">
                                <Logo size="sm" />
                            </Link>
                        </div>
                        <div className="hidden lg:flex items-center gap-2.5">
                            {currentNav ? (
                                <>
                                    <span className="text-brand-600">{currentNav.icon}</span>
                                    <p className="text-caption text-on-surface-muted">{currentNav.label}</p>
                                </>
                            ) : (
                                <p className="text-caption text-on-surface-muted">NursifyGH</p>
                            )}
                        </div>
                        <div className="flex items-center gap-1 sm:gap-2 shrink-0 relative">
                            {!user.has_active_subscription && (
                                <button
                                    type="button"
                                    onClick={() => openUpgradeModal({ defaultTier: "SEMESTER_120" })}
                                    className="hidden sm:block cursor-pointer"
                                >
                                    <Badge variant="brand">
                                        <SubscribeIcon />
                                        <span className="ml-1">Upgrade (GHS 12+)</span>
                                    </Badge>
                                </button>
                            )}

                            <NotificationBell />

                            <button
                                type="button"
                                onClick={async () => {
                                    if (isRefreshing) return
                                    setIsRefreshing(true)
                                    try {
                                        await Promise.all([
                                            refreshUser(),
                                            queryClient.invalidateQueries(),
                                        ])
                                    } finally {
                                        setIsRefreshing(false)
                                    }
                                }}
                                disabled={isRefreshing}
                                className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface transition-colors disabled:opacity-60"
                                aria-label="Refresh page data"
                                title="Refresh page data and subscription status"
                            >
                                <svg
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="1.75"
                                    className={`h-5 w-5 ${isRefreshing ? "animate-spin text-brand-600" : ""}`}
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                            </button>

                            <button
                                type="button"
                                onClick={toggleGlobalTheme}
                                title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                                aria-label={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
                                className="inline-flex h-8 w-8 sm:h-9 sm:w-9 items-center justify-center rounded-full border border-border bg-white text-on-surface hover:bg-surface-subtle transition-colors cursor-pointer"
                            >
                                {isDark ? (
                                    <svg className="h-4 w-4 text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.1">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 3v2.25m6.364.386l-1.591 1.591M21 12h-2.25m-.386 6.364l-1.591-1.591M12 18.75V21m-4.773-4.227l-1.591 1.591M5.25 12H3m4.227-4.773L5.636 5.636M15.75 12a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0z" />
                                    </svg>
                                ) : (
                                    <svg className="h-4 w-4 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.1">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M21.752 15.002A9.718 9.718 0 0118 15.75c-5.385 0-9.75-4.365-9.75-9.75 0-1.33.266-2.597.748-3.752A9.753 9.753 0 003 11.25C3 16.635 7.365 21 12.75 21a9.753 9.753 0 009.002-5.998z" />
                                    </svg>
                                )}
                            </button>

                            <button
                                type="button"
                                onClick={() => { setWardRefInitialCat(undefined); setGlobalWardRefOpen(true) }}
                                title="Open Offline GHS STGs, Normal Labs & Antidotes Pocket Reference"
                                className="inline-flex items-center gap-1 rounded-full border border-teal-300 bg-teal-50 px-2 py-1 sm:px-3 sm:py-1.5 text-[11px] sm:text-xs font-extrabold text-teal-900 hover:bg-teal-100 transition-colors whitespace-nowrap shrink-0"
                            >
                                <span>{isAlliedHealthProgram(user?.program) && !(user?.is_staff || user?.is_superuser) ? "Ref Atlas" : "Ward Ref"}</span>
                            </button>

                            <Link to="/support" className="hidden sm:inline-flex h-9 w-9 items-center justify-center rounded-full text-on-surface-muted hover:bg-surface-subtle hover:text-on-surface" aria-label="Help & Support" title="Help & Support">
                                <HelpIcon />
                            </Link>

                            <button
                                onClick={() => setProfileOpen(!profileOpen)}
                                className="flex items-center gap-1 sm:gap-2 rounded-full border border-border bg-white pl-1 pr-1.5 py-0.5 sm:pl-1.5 sm:pr-3 sm:py-1.5 hover:bg-surface-subtle hover:border-brand-300 transition-all shadow-sm shrink-0"
                                aria-label="User menu"
                            >
                                <Avatar name={user.full_name} size="sm" />
                                <span className="hidden sm:block text-sm font-semibold text-on-surface max-w-[100px] truncate">
                                    {user.full_name.split(" ")[0]}
                                </span>
                                <svg className={`h-4 w-4 text-on-surface-muted transition-transform ${profileOpen ? "rotate-180" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                                </svg>
                            </button>

                            {profileOpen && (
                                <>
                                    <div className="fixed inset-0 z-40" onClick={() => setProfileOpen(false)} />
                                    <div className="absolute right-0 top-12 sm:top-14 z-50 w-64 max-w-[calc(100vw-1rem)] rounded-xl border border-border bg-white shadow-xl py-1 overflow-hidden">
                                        <div className="px-4 py-3 border-b border-border bg-surface-subtle/50">
                                            <p className="text-sm font-bold text-on-surface truncate">{user.full_name}</p>
                                            <p className="text-xs text-on-surface-muted truncate">{user.email}</p>
                                        </div>
                                        <div className="py-1">
                                            <Link to="/profile" className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface hover:bg-brand-50 hover:text-brand-700 transition-colors" onClick={() => setProfileOpen(false)}>
                                                <ProfileIcon /> My Profile
                                            </Link>
                                            <Link to="/leaderboard" className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface hover:bg-brand-50 hover:text-brand-700 transition-colors" onClick={() => setProfileOpen(false)}>
                                                <TrophyIcon /> Leaderboard
                                            </Link>
                                            <Link to="/ambassador" className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface hover:bg-brand-50 hover:text-brand-700 transition-colors" onClick={() => setProfileOpen(false)}>
                                                <AmbassadorIcon /> Ambassador Program
                                            </Link>
                                            {isStaff && (
                                                <>
                                                    <Link to="/admin-control" className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-brand-800 hover:bg-brand-50 transition-colors" onClick={() => setProfileOpen(false)}>
                                                        <SimulatorIcon /> Control Center
                                                    </Link>
                                                    <Link to="/admin-commissions" className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-brand-800 hover:bg-brand-50 transition-colors" onClick={() => setProfileOpen(false)}>
                                                        <AmbassadorIcon /> Commissions &amp; Payouts
                                                    </Link>
                                                    <Link to="/admin-activity" className="flex items-center gap-3 px-4 py-2.5 text-sm font-semibold text-brand-800 hover:bg-brand-50 transition-colors" onClick={() => setProfileOpen(false)}>
                                                        <BellIcon /> Student Activity
                                                    </Link>
                                                </>
                                            )}
                                            <Link to="/my-submissions" className="flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-on-surface hover:bg-brand-50 hover:text-brand-700 transition-colors" onClick={() => setProfileOpen(false)}>
                                                <SubmissionsIcon /> My Submissions
                                            </Link>
                                        </div>
                                        <div className="border-t border-border py-1">
                                            <button onClick={handleLogout} className="w-full text-left flex items-center gap-3 px-4 py-2.5 text-sm font-medium text-danger-600 hover:bg-danger-50 transition-colors">
                                                <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2"><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                                                Log Out
                                            </button>
                                        </div>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>
                </header>

                {!isStaff && (() => {
                    const expiryMs = user.subscription_expires_at ? new Date(user.subscription_expires_at).getTime() : 0
                    const hoursLeft = expiryMs > Date.now() ? (expiryMs - Date.now()) / (1000 * 60 * 60) : 0
                    if (!user.has_active_subscription && location.pathname !== "/subscribe") {
                        return (
                            <div className="bg-amber-950 text-amber-50 border-b border-amber-700/60 px-3 py-2 sm:px-6 lg:px-8 print:hidden">
                                <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <span>
                                        <strong>Your 3-day free access has ended</strong> — your quiz history is safely saved. {isAlliedHealthProgram(user?.program) && !(user?.is_staff || user?.is_superuser) ? "You still have 15 free MCQs & 3 AI Tutor prompts daily — or unlock unlimited CBT, Practicum & Assignment Studio exports from GHS 12." : "You still have 15 free MCQs & 3 AI Tutor prompts daily — or unlock unlimited CBT, OSCE & Assignment Studio exports from GHS 12."}
                                    </span>
                                    <Link
                                        to="/subscribe"
                                        className="shrink-0 rounded-lg bg-amber-400 hover:bg-amber-300 px-3 py-1 text-[11px] font-extrabold text-slate-950 transition-colors"
                                    >
                                        Unlock Pro (GHS 12+) →
                                    </Link>
                                </div>
                            </div>
                        )
                    }
                    if (user.has_active_subscription && hoursLeft > 0 && hoursLeft <= 48 && location.pathname !== "/subscribe") {
                        return (
                            <div className="bg-emerald-950 text-emerald-50 border-b border-emerald-700/60 px-3 py-2 sm:px-6 lg:px-8 print:hidden">
                                <div className="max-w-6xl mx-auto flex flex-wrap items-center justify-between gap-2 text-xs">
                                    <span>
                                        ⏳ <strong>Heads up:</strong> Your NursifyGH access expires in <strong>{Math.max(1, Math.round(hoursLeft))} hour{Math.round(hoursLeft) === 1 ? "" : "s"}</strong>. Activate or extend your 120-day Semester Pass (GHS 80, or from GHS 12) so your revision never pauses.
                                    </span>
                                    <Link
                                        to="/subscribe"
                                        className="shrink-0 rounded-lg bg-emerald-400 hover:bg-emerald-300 px-3 py-1 text-[11px] font-extrabold text-slate-950 transition-colors"
                                    >
                                        Keep Access (From GHS 12) →
                                    </Link>
                                </div>
                            </div>
                        )
                    }
                    return null
                })()}

                {/* MAIN CONTENT - EXPANDS FULL WIDTH ON PRINT */}
                <UnreadBroadcastBanner />
                <main className="pb-40 lg:pb-24 print:pb-0">
                    <div className="max-w-7xl mx-auto px-4 py-5 lg:px-6 lg:py-6 print:max-w-none print:p-0 print:m-0">
                        {children}
                    </div>
                </main>
            </div>

            {/* MOBILE NAV & ORGANIZED STUDY TOOLS DRAWER - HIDDEN ON PRINT */}
            <GhanaQuickRefDrawer open={globalWardRefOpen} initialCategory={wardRefInitialCat} onClose={() => { setGlobalWardRefOpen(false); setWardRefInitialCat(undefined) }} />

            {moreOpen && (
                <div
                    className="lg:hidden fixed inset-0 z-40 bg-slate-950/60 backdrop-blur-[1px] flex flex-col justify-end print:hidden"
                    onClick={() => setMoreOpen(false)}
                >
                    <div
                        className="rounded-t-3xl bg-white px-4 pt-3 pb-24 max-h-[82vh] overflow-y-auto shadow-2xl border-t border-slate-200 space-y-4"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="mx-auto h-1.5 w-12 rounded-full bg-slate-200" />
                        <div className="flex items-center justify-between">
                            <div>
                                <h3 className="text-base font-extrabold text-slate-900">
                                    Clinical &amp; Study Tools
                                </h3>
                                <p className="text-xs text-slate-500">
                                    {isAlliedHealthProgram(user?.program) && !(user?.is_staff || user?.is_superuser) ? "Practicum, revision & account tools" : "Ward practice, revision & account tools"}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setMoreOpen(false)}
                                className="rounded-xl bg-slate-100 hover:bg-slate-200 px-3 py-1.5 text-xs font-bold text-slate-700"
                            >
                                Close
                            </button>
                        </div>

                        <Link
                            to="/assignments"
                            onClick={() => setMoreOpen(false)}
                            className="w-full text-left rounded-2xl border border-teal-300 bg-teal-50/90 hover:bg-teal-100/80 p-3 flex items-center justify-between gap-3 transition-colors"
                        >
                            <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-black text-slate-900">Assignment Studio</span>
                                    <span className="rounded-full bg-emerald-600 text-white px-2 py-0.5 text-[10px] font-black">
                                        LIVE
                                    </span>
                                </div>
                                <p className="text-[11px] font-semibold text-slate-700 mt-0.5">
                                    {isAlliedHealthProgram(user?.program) && !(user?.is_staff || user?.is_superuser) ? "Generate cover pages, structured reports, essays & Word/PPTX files" : "Generate cover pages, essays, NANDA care plans & Word/PPTX files"}
                                </p>
                            </div>
                            <span className="shrink-0 text-xs font-black text-teal-900">Open →</span>
                        </Link>

                        <Link
                            to="/powerpoint"
                            onClick={() => setMoreOpen(false)}
                            className="w-full text-left rounded-2xl border border-amber-300 bg-amber-50/90 hover:bg-amber-100/80 p-3 flex items-center justify-between gap-3 transition-colors"
                        >
                            <div className="min-w-0">
                                <div className="flex items-center gap-1.5">
                                    <span className="text-xs font-black text-slate-900">PowerPoint Studio</span>
                                    <span className="rounded-full bg-amber-600 text-white px-2 py-0.5 text-[10px] font-black">
                                        SLIDES
                                    </span>
                                </div>
                                <p className="text-[11px] font-semibold text-slate-700 mt-0.5">
                                    Generate 16:9 seminar &amp; ward PowerPoint decks with slide images &amp; speaker notes
                                </p>
                            </div>
                            <span className="shrink-0 text-xs font-black text-amber-900">Open →</span>
                        </Link>

                        <div>
                            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                {isAlliedHealthProgram(user?.program) && !(user?.is_staff || user?.is_superuser) ? "Practicum & Study Tools" : "Clinical & Ward Practice"}
                            </p>
                            <div className="grid grid-cols-2 gap-2.5">
                                {[
                                    ...(isAlliedHealthProgram(user?.program) && !(user?.is_staff || user?.is_superuser)
                                        ? [
                                              { label: "Practical & OSCE Lab", to: "/allied-lab", img: "/images/features/analytics.svg", cardBg: "bg-teal-50/70 border-teal-200/80" },
                                              { label: "Reference Atlas", to: "/reference-atlas", img: "/images/features/library.svg", cardBg: "bg-sky-50/70 border-sky-200/80" },
                                              { label: "Practicum Logbook", to: "/clinicals", img: "/images/features/clinicals.svg", cardBg: "bg-emerald-50/70 border-emerald-200/80" },
                                              { label: "Track Templates", to: "/reference-atlas?tool=templates", img: "/images/features/submissions.svg", cardBg: "bg-violet-50/70 border-violet-200/80" },
                                              { label: "Viva Timer", to: "/reference-atlas?tool=viva", img: "/images/features/clinicals.svg", cardBg: "bg-amber-50/70 border-amber-200/80" },
                                              { label: "Smart Revision", to: "/revision", img: "/images/features/revision.svg", cardBg: "bg-cyan-50/70 border-cyan-200/80" },
                                          ]
                                        : [
                                              { label: "Clinical Cases", to: "/cases", img: "/images/features/cases.svg", cardBg: "bg-sky-50/70 border-sky-200/80" },
                                              { label: "Logbook", to: "/clinicals", img: "/images/features/clinicals.svg", cardBg: "bg-teal-50/70 border-teal-200/80" },
                                              { label: "Care Plans", to: "/careplans", img: "/images/features/careplans.svg", cardBg: "bg-emerald-50/70 border-emerald-200/80" },
                                              { label: "Care Library", to: "/library", img: "/images/features/library.svg", cardBg: "bg-violet-50/70 border-violet-200/80" },
                                              { label: "Pharmacology", to: "/pharmacology", img: "/images/features/pharmacology.svg", cardBg: "bg-rose-50/70 border-rose-200/80" },
                                              { label: "Smart Revision", to: "/revision", img: "/images/features/revision.svg", cardBg: "bg-amber-50/70 border-amber-200/80" },
                                              { label: "10-Min OSCE", to: "/theory-practical?tool=osce", img: "/images/features/clinicals.svg", cardBg: "bg-rose-50/70 border-rose-200/80" },
                                              { label: isAlliedHealthProgram(user?.program) && !(user?.is_staff || user?.is_superuser) ? "Study Audio" : "Ward Audio", to: "/dashboard?toolkit=audio_offline", img: "/images/features/courses.svg", cardBg: "bg-cyan-50/70 border-cyan-200/80" },
                                          ]),
                                ].map((tool) => (
                                    <Link
                                        key={tool.to}
                                        to={tool.to}
                                        onClick={() => setMoreOpen(false)}
                                        className={`flex items-center gap-2.5 rounded-xl border ${tool.cardBg} px-3 py-2.5 text-xs font-bold text-slate-900 shadow-2xs hover:shadow-xs transition-all`}
                                    >
                                        <img src={tool.img} alt={tool.label} className="h-9 w-9 shrink-0 rounded-lg" />
                                        <span className="leading-snug">{tool.label}</span>
                                    </Link>
                                ))}
                            </div>
                        </div>

                        <div>
                            <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-slate-400">
                                Progress, Community &amp; Account
                            </p>
                            <div className="grid grid-cols-2 gap-2.5">
                                {[
                                    { label: "Analytics", to: "/analytics", img: "/images/features/analytics.svg", cardBg: "bg-blue-50/70 border-blue-200/80" },
                                    { label: "Study Planner", to: "/study-planner", img: "/images/features/planner.svg", cardBg: "bg-indigo-50/70 border-indigo-200/80" },
                                    { label: "Leaderboard", to: "/leaderboard", img: "/images/features/leaderboard.svg", cardBg: "bg-amber-50/70 border-amber-200/80" },
                                    { label: "Submissions", to: "/my-submissions", img: "/images/features/submissions.svg", cardBg: "bg-cyan-50/70 border-cyan-200/80" },
                                    { label: "Ambassador", to: "/ambassador", img: "/images/features/ambassador.svg", cardBg: "bg-pink-50/70 border-pink-200/80" },
                                    { label: "Profile", to: "/profile", img: "/images/features/profile.svg", cardBg: "bg-slate-100/80 border-slate-200" },
                                ].map((tool) => (
                                    <Link
                                        key={tool.to}
                                        to={tool.to}
                                        onClick={() => setMoreOpen(false)}
                                        className={`flex items-center gap-2.5 rounded-xl border ${tool.cardBg} px-3 py-2.5 text-xs font-bold text-slate-900 shadow-2xs hover:shadow-xs transition-all`}
                                    >
                                        <img src={tool.img} alt={tool.label} className="h-9 w-9 shrink-0 rounded-lg" />
                                        <span className="leading-snug">{tool.label}</span>
                                    </Link>
                                ))}
                                {isStaff && (
                                    <Link
                                        to="/admin-control"
                                        onClick={() => setMoreOpen(false)}
                                        className="col-span-2 rounded-xl border border-brand-300 bg-brand-50 px-3 py-2.5 text-center text-xs font-bold text-brand-900 hover:bg-brand-100"
                                    >
                                        Open Control Center
                                    </Link>
                                )}
                                <button
                                    type="button"
                                    onClick={() => {
                                        setMoreOpen(false)
                                        window.dispatchEvent(new Event("open-feedback-modal"))
                                    }}
                                    className="col-span-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-center text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                >
                                    Send Suggestion or Feedback
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <nav className="lg:hidden fixed bottom-0 inset-x-0 z-50 border-t border-slate-200 bg-white/95 backdrop-blur-xs shadow-[0_-4px_16px_rgba(0,0,0,0.06)] pb-[env(safe-area-inset-bottom)] print:hidden">
                <div className="grid grid-cols-6">
                    {mobileNavItems.map((item) => {
                        const tabColor =
                            item.to === "/ai-tutor"
                                ? "text-indigo-600"
                                : item.to === "/cbt-simulator"
                                ? "text-amber-600"
                                : item.to === "/courses"
                                ? "text-sky-600"
                                : item.to === "/theory-practical"
                                ? "text-rose-600"
                                : "text-emerald-700"
                        return (
                            <NavLink
                                key={item.to}
                                to={item.to}
                                end={item.end}
                                onClick={() => setMoreOpen(false)}
                                className={({ isActive }) =>
                                    `flex flex-col items-center justify-center gap-1 py-2.5 px-1 text-[11px] font-bold transition-colors ${
                                        isActive && !moreOpen
                                            ? "text-brand-700 bg-brand-50/80"
                                            : `${tabColor} opacity-90 hover:opacity-100`
                                    }`
                                }
                            >
                                {item.icon}
                                <span className="truncate max-w-full leading-tight">{item.label}</span>
                            </NavLink>
                        )
                    })}
                    <button
                        type="button"
                        onClick={() => setMoreOpen((prev) => !prev)}
                        className={`flex flex-col items-center justify-center gap-1 py-2.5 px-1 text-[11px] font-bold transition-colors ${
                            moreOpen ? "text-brand-700 bg-brand-50/80" : "text-slate-600 hover:text-slate-900"
                        }`}
                    >
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" className="h-6 w-6">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M3.75 6.75h16.5M3.75 12h16.5m-16.5 5.25h16.5" />
                        </svg>
                        <span className="leading-tight">More</span>
                    </button>
                </div>
            </nav>

            {/* CHAT, FEEDBACK & TOUR - HIDDEN ON PRINT */}
            <div className="print:hidden">
                <FeedbackButton />
                <OnboardingTour />
            </div>
            {!moreOpen && <ChatWidget compact />}
            <UpgradeModal />
            {assignmentAlertOpen && (
                <div
                    className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4"
                    onClick={() => setAssignmentAlertOpen(false)}
                >
                    <div
                        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-2xl space-y-3.5"
                        onClick={(e) => e.stopPropagation()}
                    >
                        <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 border border-amber-300 px-3 py-1 text-xs font-black text-amber-900">
                                Launching Soon • All Courses
                            </span>
                            <button
                                type="button"
                                onClick={() => setAssignmentAlertOpen(false)}
                                className="rounded-lg bg-slate-100 hover:bg-slate-200 px-2.5 py-1 text-xs font-bold text-slate-700"
                            >
                                Close
                            </button>
                        </div>
                        <h3 className="text-lg font-black text-slate-900">
                            Assignment &amp; Academic Studio
                        </h3>
                        <p className="text-xs sm:text-sm text-slate-700 leading-relaxed">
                            This module is currently undergoing final preparation prior to release and will support <strong>all tertiary courses and all academic assignment formats—not limited to care plans</strong>.
                        </p>
                        <button
                            type="button"
                            onClick={() => setAssignmentAlertOpen(false)}
                            className="w-full rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-xs sm:text-sm py-2.5 transition-colors"
                        >
                            Got It
                        </button>
                    </div>
                </div>
            )}
        </div>
    )
}
