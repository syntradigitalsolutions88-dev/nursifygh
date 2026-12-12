import { Link } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { isAlliedHealthProgram } from "../types/api"
import Button from "./ui/Button"

interface PaywallGateProps {
    feature: string
    description: string
    children: React.ReactNode
}

const ALLIED_PASS_HIGHLIGHTS = [
    "Allied Health Past & Scenario Questions across HIM, DCE, HP, NUT, MLS, CMH & PA",
    "Unlimited Timed CBT Mock Exams & Structured Rationales",
    "Offline Calculator Lab, Reference Atlas & Practicum Logbook",
    "Study Audio Revision, Smart Flashcards & Missed-Question Rescue Deck",
    "Assignment & Academic Studio (Cover Pages, Essays, Reports & Slides)",
    "24/7 AI Study Tutor (Photo Solver, File Reader & Voice)",
]

const PASS_HIGHLIGHTS = [
    "19,789+ N&MC Past & Scenario Questions with Clinical Rationales",
    "All 6 N&MC Programmes (RGN · RM · RPN · CHN · NAC · NAP) across Levels 100–300",
    "Unlimited 60-Minute Timed CBT Mock Exams & Scenario Rationales",
    "Theory & Practical OSCE Simulator with AI Semantic Examiner Grading",
    "Spaced-Repetition Smart Flashcards & Missed-Question Rescue Deck",
    "Ward-Walk Audio Study Mode & Offline Hostel Course Packs",
    "6-Programme Clinical Diagram Atlas & 10-Minute OSCE Station Timer",
    "Interactive NANDA-I Care Plan Builder & 12-Skill Ward Competency Logbook",
    "WHO Partograph Plotter & IV Drip / Paediatric mg/kg Dosage Lab",
    "Friday Night NMC Blitz & Ghana Nursing College Leaderboard",
    "24/7 Chief AI Nursing & Science Tutor (Photo Solver + Voice)",
]

export default function PaywallGate({ feature, description, children }: PaywallGateProps) {
    const { user } = useAuth()

    if (!user) return null
    if (user.has_active_subscription) return <>{children}</>

    const isExpired =
        user.subscription_expires_at !== null && new Date(user.subscription_expires_at) < new Date()
    const isTrialExpired = isExpired && !user.has_paid
    const isAlliedHealth = Boolean(user.program && isAlliedHealthProgram(user.program)) && !(user.is_staff || user.is_superuser)
    const highlights = isAlliedHealth ? ALLIED_PASS_HIGHLIGHTS : PASS_HIGHLIGHTS

    return (
        <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center p-4 bg-surface-subtle">
            <div className="max-w-lg w-full rounded-2xl border border-gray-200 bg-white shadow-lg overflow-hidden">
                <div className="border-b border-gray-100 bg-brand-50/60 px-6 py-6 text-center">
                    <div className="inline-flex h-12 w-12 items-center justify-center rounded-full bg-brand-100 text-brand-700 mb-3">
                        <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
                        </svg>
                    </div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-brand-700">
                        {isTrialExpired
                            ? "Free Trial Ended"
                            : isExpired
                              ? "Semester Pass Expired"
                              : "Semester Pass Required"}
                    </p>
                    <h1 className="text-xl font-bold text-gray-900 mt-1">{feature}</h1>
                    <p className="text-sm text-gray-600 mt-1.5 max-w-md mx-auto leading-relaxed">
                        {isTrialExpired
                            ? "Your 3-day free trial has ended. Your progress is saved — activate your 120-day Semester Pass to continue."
                            : isExpired
                              ? "Your 120-day Semester Pass has expired. Renew for another 120 days to keep studying."
                              : description}
                    </p>
                </div>

                <div className="p-6 space-y-5">
                    <div>
                        <p className="text-xs font-semibold uppercase tracking-wider text-gray-500 mb-2.5">
                            Included in your Semester Pass
                        </p>
                        <ul className="space-y-2">
                            {highlights.map((label) => (
                                <li key={label} className="flex items-start gap-2.5 text-sm text-gray-700">
                                    <svg className="h-4 w-4 text-brand-600 shrink-0 mt-0.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                                    </svg>
                                    <span>{label}</span>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-4 flex items-center justify-between">
                        <div>
                            <p className="text-sm font-bold text-gray-900">Semester Pass</p>
                            <p className="text-xs text-gray-600 mt-0.5">120 full days · One-time payment</p>
                        </div>
                        <div className="text-right">
                            <span className="text-2xl font-bold text-brand-700">GHS 30</span>
                            <span className="block text-xs text-gray-400 line-through">GHS 60</span>
                        </div>
                    </div>

                    <Link to="/subscribe" className="block">
                        <Button size="lg" fullWidth>Subscribe — GHS 30 →</Button>
                    </Link>

                    <p className="text-xs text-center text-gray-500">
                        Pay with MTN MoMo, Telecel Cash, or AT Money
                    </p>
                </div>
            </div>
        </div>
    )
}
