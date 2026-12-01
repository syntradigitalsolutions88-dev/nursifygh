import { useState, useEffect } from "react"
import { useNavigate } from "react-router-dom"
import api from "../api/client"
import Button from "./ui/Button"
import { useAuth } from "../contexts/AuthContext"

const STEPS = [
    {
        title: "Welcome to NursifyGH",
        badge: "All 6 Cadres · RGN · RM · RPN · CHN · NAC · NAP",
        description:
            "Your complete Ghanaian nursing & midwifery exam, ward, and clinical companion—built for fast revision even on low mobile data.",
        img: "/images/features/courses.svg",
        path: "/dashboard",
        cta: "Stay on Dashboard",
    },
    {
        title: "11,900+ Course Quizzes",
        badge: "Semester Past Questions & Rationales",
        description:
            "Practice topic-by-topic MCQs tailored to your exact programme and level, with clear clinical rationales for every right and wrong option.",
        img: "/images/features/courses.svg",
        path: "/courses",
        cta: "Browse Courses →",
    },
    {
        title: "60-Question CBT Exam Simulator",
        badge: "Timed N&MC Licensure Practice",
        description:
            "Sit full 60-question domain-balanced mock exams under real exam countdown conditions, auto-graded with readiness analytics.",
        img: "/images/features/analytics.svg",
        path: "/cbt-simulator",
        cta: "Open CBT Simulator →",
    },
    {
        title: "Theory & OSCE Practicals",
        badge: "Structured Marking Schemes & Checklists",
        description:
            "Master step-by-step OSCE ward procedures, infection prevention protocols, and written essay marking guides.",
        img: "/images/features/clinicals.svg",
        path: "/theory-practical",
        cta: "Practice Theory & OSCE →",
    },
    {
        title: "AI Tutor (Photo Solver & Voice)",
        badge: "Snap Any Question or Speak Hands-Free",
        description:
            "Type a clinical case, speak with your microphone, or snap a photo of any past question/diagram for instant step-by-step explanations.",
        img: "/images/features/library.svg",
        path: "/ai-tutor",
        cta: "Open AI Tutor →",
    },
    {
        title: "Draggable Nursify AI Assistant",
        badge: "Quick Reference on Every Page",
        description:
            "Tap the floating green stethoscope 'Nursify AI' button anytime for instant definitions or drug checks—and drag it anywhere on your screen.",
        img: "/images/features/cases.svg",
        path: "/dashboard",
        cta: "Got It",
    },
    {
        title: "Interactive Clinical Case Studies",
        badge: "Ward Scenarios & Vital Signs",
        description:
            "Work through realistic Ghanaian hospital admissions, interpret vital signs, prioritize ABCDE care, and discuss cases with AI Tutor.",
        img: "/images/features/cases.svg",
        path: "/cases",
        cta: "Explore Clinical Cases →",
    },
    {
        title: "Pharmacology & Dosage Calculator",
        badge: "Safe Drug Calculations & Monographs",
        description:
            "Drill IV drip rates, paediatric mg/kg dosing, emergency drugs (MgSO4, Oxytocin, Adrenaline), and Ghanaian essential medicines.",
        img: "/images/features/pharmacology.svg",
        path: "/pharmacology",
        cta: "Open Pharmacology →",
    },
    {
        title: "NANDA Care Plans & Master Library",
        badge: "3-Part Diagnoses, SMART Goals & Rationales",
        description:
            "Build N&MC-standard nursing care plans from scratch or copy and customize verified templates from the Master Care Plan Library.",
        img: "/images/features/careplans.svg",
        path: "/careplans",
        cta: "Open Care Plans →",
    },
    {
        title: "Smart Flashcards & Rescue Deck",
        badge: "New · Daily Study Toolkit",
        description:
            "Flip 5-minute spaced-repetition hostel cards. Every quiz question you miss is automatically captured for targeted active recall.",
        img: "/images/features/revision.svg",
        path: "/dashboard?toolkit=flashcards",
        cta: "Open Smart Flashcards →",
    },
    {
        title: "Ward-Walk Audio & Offline Hostel Packs",
        badge: "New · Zero-Data Revision",
        description:
            "Listen to spoken N&MC clinical pearls on your walk to the ward (0.9x–1.2x speed) or save full course packs for offline hostel study.",
        img: "/images/features/courses.svg",
        path: "/dashboard?toolkit=audio_offline",
        cta: "Open Ward Audio & Offline →",
    },
    {
        title: "6-Programme Diagrams & 10-Min OSCE Timer",
        badge: "New · Clinical Practical Workbench",
        description:
            "Study labelled clinical diagrams across all 6 programmes, build NANDA-I care plans, and drill OSCE checklists against a 10-minute timer.",
        img: "/images/features/clinicals.svg",
        path: "/theory-practical?tool=diagrams",
        cta: "Open Clinical Diagrams →",
    },
    {
        title: "WHO Partograph & Friday Night NMC Blitz",
        badge: "New · Labour Ward & College Standings",
        description:
            "Plot cervical dilatation against Alert/Action lines, check paediatric mg/kg doses, and sprint for your nursing college in the 3-min NMC Blitz!",
        img: "/images/features/leaderboard.svg",
        path: "/leaderboard?blitz=1",
        cta: "Join Friday NMC Blitz →",
    },
    {
        title: "Study Planner & Ghana Pocket Reference",
        badge: "Everything in 'More' + Legal & EPI Guide",
        description:
            "Count down to exam day, log ward procedures for PDF export, and tap 'Ghana Quick Ref' anytime for Health Acts, EPI schedules, and antidotes.",
        img: "/images/features/planner.svg",
        path: "/study-planner",
        cta: "Open Study Planner →",
    },
]

export default function OnboardingTour() {
    const { user, refreshUser } = useAuth()
    const [isOpen, setIsOpen] = useState(false)
    const [step, setStep] = useState(0)
    const navigate = useNavigate()

    useEffect(() => {
        if (user && !user.has_seen_tour) {
            const t = setTimeout(() => setIsOpen(true), 800)
            return () => clearTimeout(t)
        }
    }, [user])

    useEffect(() => {
        const handleOpenTour = () => {
            setStep(0)
            setIsOpen(true)
        }
        window.addEventListener("open-onboarding-tour", handleOpenTour)
        return () => window.removeEventListener("open-onboarding-tour", handleOpenTour)
    }, [])

    if (!isOpen || !user) return null

    const current = STEPS[step]
    const isLast = step === STEPS.length - 1
    const progress = ((step + 1) / STEPS.length) * 100

    async function finishTour() {
        try {
            if (!user?.has_seen_tour) {
                await api.patch("/accounts/me/", { has_seen_tour: true })
                await refreshUser()
            }
        } catch {
            /* non-fatal */
        }
        setIsOpen(false)
    }

    function next() {
        if (isLast) return finishTour()
        setStep((s) => s + 1)
    }

    function prev() {
        if (step > 0) setStep((s) => s - 1)
    }

    function goToStep() {
        setIsOpen(false)
        navigate(current.path)
    }

    return (
        <div className="fixed inset-0 z-[100] bg-black/65 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="max-w-md w-full bg-white rounded-3xl shadow-2xl border border-emerald-100 overflow-hidden">
                {/* Progress bar */}
                <div className="h-1.5 bg-gray-100">
                    <div
                        className="h-full bg-gradient-to-r from-emerald-600 to-brand-700 transition-all duration-300"
                        style={{ width: `${progress}%` }}
                    />
                </div>

                {/* Top Step Counter & Close */}
                <div className="flex items-center justify-between px-6 pt-4">
                    <span className="inline-flex items-center rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-[11px] font-bold text-emerald-800">
                        Guide {step + 1} of {STEPS.length}
                    </span>
                    <button
                        type="button"
                        onClick={finishTour}
                        className="rounded-lg px-2.5 py-1 text-xs font-semibold text-gray-500 hover:bg-gray-100 hover:text-gray-800"
                    >
                        Skip tour ✕
                    </button>
                </div>

                {/* Content */}
                <div className="px-6 pt-4 pb-6 text-center">
                    <img
                        src={current.img}
                        alt={current.title}
                        className="h-20 w-20 mx-auto mb-4 rounded-2xl shadow-md"
                    />
                    <p className="text-[11px] font-bold uppercase tracking-wider text-brand-700 mb-1">
                        {current.badge}
                    </p>
                    <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 mb-2.5">
                        {current.title}
                    </h2>
                    <p className="text-sm text-gray-700 leading-relaxed mb-4">
                        {current.description}
                    </p>

                    {current.path !== "/dashboard" && (
                        <button
                            type="button"
                            onClick={goToStep}
                            className="inline-flex items-center gap-1 rounded-full bg-brand-50 border border-brand-200 px-4 py-1.5 text-xs font-bold text-brand-800 hover:bg-brand-100 transition-colors"
                        >
                            {current.cta}
                        </button>
                    )}
                </div>

                {/* Step Dots */}
                <div className="flex items-center justify-center gap-1.5 pb-4">
                    {STEPS.map((_, idx) => (
                        <button
                            key={idx}
                            type="button"
                            onClick={() => setStep(idx)}
                            aria-label={`Go to step ${idx + 1}`}
                            className={`h-2 rounded-full transition-all ${
                                idx === step ? "w-6 bg-brand-700" : "w-2 bg-gray-300 hover:bg-gray-400"
                            }`}
                        />
                    ))}
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between gap-3 border-t border-gray-100 bg-gray-50/80 px-6 py-4">
                    <button
                        type="button"
                        onClick={prev}
                        disabled={step === 0}
                        className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-xs font-bold text-gray-700 disabled:opacity-40 hover:bg-gray-50"
                    >
                        ← Back
                    </button>
                    <Button onClick={next} size="sm">
                        {isLast ? "Start Studying ✓" : "Next Feature →"}
                    </Button>
                </div>
            </div>
        </div>
    )
}
