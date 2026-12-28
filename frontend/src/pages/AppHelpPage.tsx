import { Link } from "react-router-dom"

import AppShell from "../components/shell/AppShell"
import HelpSearch from "../components/support/HelpSearch"
import WhatsAppCommunityBanner from "../components/WhatsAppCommunityBanner"
import {
    HELP_ARTICLES,
    HELP_CATEGORIES,
    getArticlesByCategory,
} from "../data/help-articles"

const PLATFORM_FEATURES = [
    {
        title: "1. Courses & 123,500+ Past Questions",
        badge: "13 Programmes (N&MC · AHPC · MDC)",
        desc: "Select your programme (all 13 N&MC, AHPC & MDC programmes) and level (100–600) to practice topic-by-topic MCQs with full clinical rationales.",
        to: "/courses",
        img: "/images/features/courses.svg",
    },
    {
        title: "2. 60-Question CBT Exam Simulator",
        badge: "Licensure Mock",
        desc: "Simulate real N&MC computer-based exams with a countdown timer, domain-balanced questions, and instant readiness scoring.",
        to: "/cbt-simulator",
        img: "/images/features/analytics.svg",
    },
    {
        title: "3. Theory & OSCE Practicals",
        badge: "Ward & Oral Prep",
        desc: "Study step-by-step OSCE procedure checklists, infection prevention steps, and structured essay marking schemes.",
        to: "/theory-practical",
        img: "/images/features/clinicals.svg",
    },
    {
        title: "4. AI Tutor (Photo Solver & Voice)",
        badge: "Full-Screen Mentor",
        desc: "Type a question, speak hands-free, or upload a photo of any handwritten note, past paper, or diagram for step-by-step answers.",
        to: "/ai-tutor",
        img: "/images/features/library.svg",
    },
    {
        title: "5. Floating Draggable 'Nursify AI'",
        badge: "Instant Quick Help",
        desc: "Tap the green stethoscope pill anywhere on the app for quick clinical definitions—and drag it to any corner of your screen.",
        to: "/dashboard",
        img: "/images/features/cases.svg",
    },
    {
        title: "6. Interactive Clinical Case Studies",
        badge: "Bedside Judgment",
        desc: "Assess simulated patients, interpret vital signs and lab findings, choose priority nursing actions, and review with AI Tutor.",
        to: "/cases",
        img: "/images/features/cases.svg",
    },
    {
        title: "7. Pharmacology & Dosage Calculator",
        badge: "Zero-Error Math",
        desc: "Practice IV drop-rate calculations, paediatric mg/kg dosing, emergency obstetric drugs, and essential Ghanaian drug monographs.",
        to: "/pharmacology",
        img: "/images/features/pharmacology.svg",
    },
    {
        title: "8. NANDA Care Plans & Master Library",
        badge: "N&MC Format",
        desc: "Create 3-part NANDA nursing diagnoses with SMART goals and rationales, or copy and adapt public templates from the Master Library.",
        to: "/careplans",
        img: "/images/features/careplans.svg",
    },
    {
        title: "9. Smart Revision & Flashcards",
        badge: "Active Recall",
        desc: "Flip rapid-fire clinical cards and clear your Daily Review Queue so weak topics stay fresh before exam week.",
        to: "/revision",
        img: "/images/features/revision.svg",
    },
    {
        title: "10. Clinical Logbook & PDF Export",
        badge: "Ward Record",
        desc: "Record supervised ward procedures, hospital units, and dates—then export a clean PDF summary for your N&MC logbook.",
        to: "/clinicals",
        img: "/images/features/clinicals.svg",
    },
    {
        title: "11. Study Planner & Exam Countdown",
        badge: "Stay on Track",
        desc: "Set your exam target date on the dashboard and organize daily study blocks around lectures and clinical rotations.",
        to: "/study-planner",
        img: "/images/features/planner.svg",
    },
    {
        title: "12. Friday Night NMC Blitz & College Standings",
        badge: "3-Min Speed Sprint",
        desc: "Open Study & Ward Tools -> Friday NMC Blitz to compete in a 10-question timed sprint and represent your Ghanaian Nursing or Midwifery College.",
        to: "/leaderboard?blitz=1",
        img: "/images/features/leaderboard.svg",
    },
    {
        title: "13. Spaced-Repetition Smart Flashcards",
        badge: "Weak-Topic Rescue",
        desc: "Open Study & Ward Tools -> Smart Flashcards to flip 5-minute hostel cards; missed quiz questions are automatically queued for spaced review.",
        to: "/dashboard?toolkit=flashcards",
        img: "/images/features/revision.svg",
    },
    {
        title: "14. Ward-Walk Audio & Offline Hostel Packs",
        badge: "Data-Free Study",
        desc: "Listen to spoken clinical pearls hands-free on your walk to the ward (0.9x–1.2x speed), or save any course pack on /courses for offline hostel study.",
        to: "/dashboard?toolkit=audio_offline",
        img: "/images/features/courses.svg",
    },
    {
        title: "15. 6-Programme Clinical Diagram Atlas",
        badge: "Visual Reference",
        desc: "Open Study & Ward Tools -> Clinical Diagrams Atlas to study labelled anatomical, obstetric, psychiatric, and community health diagrams.",
        to: "/theory-practical?tool=diagrams",
        img: "/images/features/clinicals.svg",
    },
    {
        title: "16. NANDA-I Care Plan Builder & Ward Logbook",
        badge: "OSCE & Ward Prep",
        desc: "Open Study & Ward Tools -> Care Plan & Logbook to build graded NANDA-I/NIC/NOC plans and tick off your 12 core N&MC ward competencies.",
        to: "/theory-practical?tool=careplan",
        img: "/images/features/careplans.svg",
    },
    {
        title: "17. 10-Minute OSCE Station Timer",
        badge: "Exam Pacing",
        desc: "Open Study & Ward Tools -> 10-Min OSCE Timer to practice practical checklists under real N&MC station time pressure with an audio buzzer.",
        to: "/theory-practical?tool=osce",
        img: "/images/features/clinicals.svg",
    },
    {
        title: "18. WHO Partograph & IV Drip Rate Lab",
        badge: "Labour & Dosage",
        desc: "Open Study & Ward Tools -> Partograph & IV Drip Lab to plot cervical dilatation against Alert/Action lines and verify paediatric mg/kg doses.",
        to: "/pharmacology?lab=partograph",
        img: "/images/features/pharmacology.svg",
    },
    {
        title: "19. Campus Study Pulse & WhatsApp Challenges",
        badge: "Peer Motivation",
        desc: "Open Study & Ward Tools -> Campus Pulse & Share to view live NMTC study activity and send 1-click WhatsApp quiz challenges to classmates.",
        to: "/dashboard?toolkit=campus_pulse",
        img: "/images/features/analytics.svg",
    },
    {
        title: "20. Voice AI Oral Viva Examiner",
        badge: "New • Spoken Grading",
        desc: "Hear clinical panel questions spoken aloud, answer using your microphone, and get instant grading on missing critical steps.",
        to: "/ai-tutor?viva=1",
        img: "/images/features/clinicals.svg",
    },
    {
        title: "21. Ward Language Bridge (Twi, Ga, Ewe & Hausa)",
        badge: "New • Bedside Audio",
        desc: "Practice essential hospital history-taking, OPD, labour ward & medication phrases in Twi, Ga, Ewe, and Hausa with audio.",
        to: "/dashboard",
        img: "/images/features/courses.svg",
    },
    {
        title: "22. Unfolding Ward Cases (Live Vitals)",
        badge: "New • Emergency Sim",
        desc: "Stabilize deteriorating patients step-by-step in Eclampsia (MgSO4), PPH, DKA, and Severe Malaria with SBAR handover feedback.",
        to: "/cases",
        img: "/images/features/cases.svg",
    },
    {
        title: "23. Snap-to-Study-Pack & Assignment Studio",
        badge: "New • Notes, PPTX & DOCX",
        desc: "Snap any handout photo or upload PDFs/DOCX to generate structured notes, 16:9 PowerPoint slides, 15–40 MCQs, and NANDA-I assignments.",
        to: "/study-pack",
        img: "/images/features/snap-study-pack.svg",
    },
]

export default function AppHelpPage() {
    return (
        <AppShell>
            <div className="space-y-8 pb-10">
                {/* Hero Banner with Interactive Tour Launcher */}
                <div className="rounded-2xl bg-gradient-to-r from-brand-900 via-brand-800 to-emerald-900 p-6 text-white shadow-lg flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-emerald-200">
                            Complete Student Walkthrough
                        </p>
                        <h1 className="mt-1 text-2xl sm:text-3xl font-extrabold text-white">
                            How to Use NursifyGH
                        </h1>
                        <p className="mt-1.5 text-sm text-emerald-100 max-w-xl">
                            Master every study, OSCE, AI Tutor, and clinical ward tool on the platform in minutes.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => window.dispatchEvent(new Event("open-onboarding-tour"))}
                        className="shrink-0 rounded-xl bg-amber-400 hover:bg-amber-300 px-4 py-3 text-xs sm:text-sm font-black text-slate-950 shadow-md transition"
                    >
                        Launch Interactive Tour →
                    </button>
                </div>

                {/* Visual Complete Feature Guide */}
                <div>
                    <div className="flex items-center justify-between mb-3">
                        <h2 className="text-h3">All 23 Platform Features Explained</h2>
                        <span className="text-xs font-semibold text-brand-700">Tap any card to open</span>
                    </div>
                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                        {PLATFORM_FEATURES.map((feat) => (
                            <Link
                                key={feat.title}
                                to={feat.to}
                                className="group rounded-2xl border border-border bg-white p-4 hover:border-brand-400 hover:shadow-md transition-all flex items-start gap-3.5"
                            >
                                <img
                                    src={feat.img}
                                    alt={feat.title}
                                    className="h-12 w-12 shrink-0 rounded-xl shadow-xs group-hover:scale-105 transition-transform"
                                />
                                <div className="min-w-0">
                                    <span className="inline-block rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700 mb-1">
                                        {feat.badge}
                                    </span>
                                    <h3 className="text-sm font-bold text-on-surface group-hover:text-brand-700">
                                        {feat.title}
                                    </h3>
                                    <p className="mt-1 text-xs text-slate-600 leading-relaxed">
                                        {feat.desc}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                </div>

                <div className="max-w-xl">
                    <HelpSearch />
                </div>

                <div>
                    <h2 className="text-h3 mb-3">Browse by topic</h2>
                    <div className="grid gap-4 sm:grid-cols-2">
                        {HELP_CATEGORIES.map((cat) => {
                            const count = getArticlesByCategory(cat.value).length
                            return (
                                <div key={cat.value} className="rounded-xl border border-border bg-white p-5">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-h4">{cat.label}</h3>
                                        <span className="text-xs font-medium text-on-surface-muted">
                                            {count} article{count === 1 ? "" : "s"}
                                        </span>
                                    </div>
                                    <p className="mt-1 text-sm text-on-surface-muted">{cat.description}</p>
                                    <ul className="mt-4 space-y-2">
                                        {getArticlesByCategory(cat.value).map((article) => (
                                            <li key={article.slug}>
                                                <Link
                                                    to={`/help/${article.slug}`}
                                                    className="text-sm text-brand-600 hover:underline"
                                                >
                                                    {article.title}
                                                </Link>
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )
                        })}
                    </div>
                </div>

                <div>
                    <h2 className="text-h3 mb-3">All articles</h2>
                    <div className="grid gap-3 sm:grid-cols-2">
                        {HELP_ARTICLES.map((article) => (
                            <Link
                                key={article.slug}
                                to={`/help/${article.slug}`}
                                className="rounded-lg border border-border bg-white p-4 hover:border-brand-300 hover:shadow-sm transition-all"
                            >
                                <p className="text-sm font-medium text-on-surface">{article.title}</p>
                                <p className="mt-1 text-xs text-on-surface-muted">{article.summary}</p>
                            </Link>
                        ))}
                    </div>
                </div>

                <WhatsAppCommunityBanner />

                <div className="rounded-xl border border-border bg-surface-subtle p-6">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                        <div>
                            <h3 className="text-h4 text-on-surface">Still need help?</h3>
                            <p className="mt-1 text-sm text-on-surface-muted">
                                We usually respond within 1 business day.
                            </p>
                        </div>
                        <Link to="/support/contact" className="shrink-0">
                            <span className="inline-flex h-10 items-center justify-center rounded-lg border border-border bg-white px-5 text-sm font-medium text-on-surface hover:border-brand-300">
                                Contact support →
                            </span>
                        </Link>
                    </div>
                </div>
            </div>
        </AppShell>
    )
}
