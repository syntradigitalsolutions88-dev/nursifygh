import ChatWidget from "../components/support/ChatWidget"
import { Link } from "react-router-dom"

import Badge from "../components/ui/Badge"
import Button from "../components/ui/Button"
import Logo from "../components/ui/Logo"
import PwaInstallPrompt from "../components/PwaInstallPrompt"

const corePillars = [
    {
        badge: "Free Version Active",
        title: "13-Programme Question Bank (N&MC, AHPC & MDC)",
        description:
            "Practice 19,789+ scenario MCQs across Nursing & Midwifery (N&MC), Allied Health (AHPC), and Physician Assistantship (MDC) from Levels 100–600.",
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.042A8.967 8.967 0 006 3.75c-1.052 0-2.062.18-3 .512v14.25A8.987 8.987 0 016 18c2.305 0 4.408.867 6 2.292m0-14.25a8.966 8.966 0 016-2.292c1.052 0 2.062.18 3 .512v14.25A8.987 8.987 0 0018 18a8.967 8.967 0 00-6 2.292m0-14.25v14.25" />
            </svg>
        ),
    },
    {
        badge: "CBT Exam Prep",
        title: "Timed 60-Minute Mock Exams",
        description:
            "Simulate real N&MC computer-based exams with instant grading, exam readiness percentages, and weak-topic rescue drills.",
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
        ),
    },
    {
        badge: "Voice & Vision AI",
        title: "Oral Viva, Study Packs & AI Tutor",
        description:
            "Answer spoken Oral Viva questions by voice, convert handouts into notes & PowerPoint slides, or snap any tough question.",
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 18.75a6 6 0 006-6v-1.5m-6 7.5a6 6 0 01-6-6v-1.5m6 7.5v3.75m-3.75 0h7.5M12 15.75a3 3 0 01-3-3V4.5a3 3 0 116 0v8.25a3 3 0 01-3 3z" />
            </svg>
        ),
    },
    {
        badge: "Ward & OSCE Ready",
        title: "Ward Languages, Cases & Logbook",
        description:
            "Speak bedside Twi, Ga, Ewe & Hausa with audio, manage Eclampsia/PPH/DKA cases, run 10-min OSCE timers & export PDF logbooks.",
        icon: (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" className="h-6 w-6">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h3.75M9 15h3.75M9 18h3.75m3 .75H18a2.25 2.25 0 002.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 00-1.123-.08m-5.801 0c-.065.21-.1.433-.1.664 0 .414.336.75.75.75h4.5a.75.75 0 00.75-.75 2.25 2.25 0 00-.1-.664m-5.8 0A2.251 2.251 0 0113.5 2.25H15c1.012 0 1.867.668 2.15 1.586m-5.8 0c-.376.023-.75.05-1.124.08C9.095 4.01 8.25 4.973 8.25 6.108V8.25m0 0H4.875c-.621 0-1.125.504-1.125 1.125v11.25c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V9.375c0-.621-.504-1.125-1.125-1.125H8.25z" />
            </svg>
        ),
    },
]

const visualSpotlights = [
    {
        badge: "New • Snap-to-Study-Pack",
        title: "Turn Lecture Handouts & PDFs into Notes, Slides & MCQs",
        desc: "Snap a photo of your handout or upload any PDF/DOCX to automatically generate structured revision notes, 16:9 PowerPoint decks, and 15–40 N&MC MCQs.",
        image: "/images/features/snap-study-notes.jpg",
        alt: "Nursing student reviewing study notes and flashcards",
        cta: "Try Study Pack Generator →",
    },
    {
        badge: "New • Voice AI Oral Viva & OSCE",
        title: "Voice AI Oral Viva Examiner & 10-Min OSCE Stations",
        desc: "Listen to clinical panel questions spoken aloud, answer using your microphone, and get instant grading alongside timed 10-minute OSCE checklists.",
        image: "/images/features/osce-clinical.jpg",
        alt: "Nursing student practicing clinical OSCE assessment",
        cta: "Practice Oral Viva →",
    },
    {
        badge: "Academic & Clinical Studio",
        title: "Assignment Studio, NANDA-I Care Plans & Logbook",
        desc: "Build school-compliant cover pages, NANDA-I/NIC/NOC care plans, seminar slides, and downloadable N&MC clinical competency logbooks.",
        image: "/images/features/assignment-studio.jpg",
        alt: "Student working on nursing assignment on laptop",
        cta: "Explore Academic Studio →",
    },
    {
        badge: "Ward Audio & Campus Community",
        title: "Ward-Walk Audio, Cohort Leaderboard & Vibe Study Hub",
        desc: "Listen to clinical pearls on your walk to the ward, check your live rank in your programme & level anytime, and study with peers across Ghana.",
        image: "/images/features/ward-audio.jpg",
        alt: "Student nurse listening to ward revision audio",
        cta: "Join Your Cohort →",
    },
]

const fullFeatureCatalog = [
    {
        tag: "Free Daily Access",
        title: "Free N&MC Daily Practice & Readiness Meter",
        desc: "Log in anytime on the Free Version to solve daily RGN, RM, RPN, CHN & NAC/NAP questions and track your readiness score.",
    },
    {
        tag: "Bedside Communication",
        title: "Ward Language Bridge (Twi, Ga, Ewe & Hausa)",
        desc: "Essential hospital history-taking, OPD, labour ward & medication phrases with phonetic spelling and tap-to-listen audio.",
    },
    {
        tag: "Emergency Simulation",
        title: "Unfolding Ward Cases (Eclampsia, PPH, DKA & Malaria)",
        desc: "Manage deteriorating patients stage-by-stage as vitals shift, choose priority interventions, and practice SBAR handover.",
    },
    {
        tag: "24/7 Photo & Voice AI",
        title: "AI Nursing Tutor & Photo Question Solver",
        desc: "Upload a screenshot of any tough exam question or drug calculation for step-by-step explanations grounded in Ghana GHS/N&MC standards.",
    },
    {
        tag: "Labour & Pharmacology",
        title: "WHO Partograph Plotter & IV / Paediatric Dose Lab",
        desc: "Plot cervical dilatation across Alert and Action lines and master drops/min, mg/kg paediatric dosing, and emergency drug protocols.",
    },
    {
        tag: "National Rankings",
        title: "Cohort Leaderboard, Friday Blitz & 1v1 Battles",
        desc: "View your exact position in your level & programme anytime (even on Free/Expired accounts) and compete in fast Blitz sprints.",
    },
    {
        tag: "Hostel Revision",
        title: "Smart Flashcards, Weak-Topic Rescue & Offline Packs",
        desc: "Every missed quiz question automatically enters your spaced-repetition rescue deck, plus save course packs for offline hostel study.",
    },
    {
        tag: "Student Lounge & Articles",
        title: "Vibe Study Hub, Study Guides & Support",
        desc: "Read revision guides & study notes, vibe with Nursing, Midwifery & Allied Health peers in Vibe Hub, and get help anytime via in-app Support.",
    },
]

const faqs = [
    {
        q: "Who is NursifyGH for?",
        a: "Nursing, Midwifery, and Allied Health students in Ghana — RGN, RM, RPN, CHN, NAC, and NAP alongside Allied Health tracks (HIM, DCE, HP, NUT, MLS, CMH, and PA) across Levels 100–400.",
    },
    {
        q: "Is there a free version of NursifyGH?",
        a: "Yes. You can register and use NursifyGH for free every day — including daily N&MC practice questions, exam readiness tracking, Cohort Leaderboard rank viewing, Vibe Study Hub, and free previews of AI Tutor and Study Packs.",
    },
    {
        q: "How much does the full Semester Pass cost?",
        a: "GHS 80 for a full 120-day Semester Pass (or GHS 12 for a 7-Day Sprint / GHS 30 for a 30-Day Pass). One payment unlocks unlimited access to past questions, 60-minute CBT mock exams, Snap-to-Study-Pack, AI Tutor, Assignment Studio, and programme clinical tools. No auto-renewals.",
    },
    {
        q: "Can I pay with Mobile Money?",
        a: "Yes — MTN MoMo, Telecel Cash, or AT Money. Send your payment to our MoMo line, submit your transaction ID, and your account activates rapidly.",
    },
    {
        q: "Is NursifyGH an official NMC platform?",
        a: "No. NursifyGH is an independent study platform built for Ghanaian nursing, midwifery, and allied health students. It is not affiliated with, endorsed by, or connected to the Nursing and Midwifery Council (NMC) of Ghana.",
    },
    {
        q: "Who built NursifyGH and how do I get support?",
        a: "NursifyGH was founded and built in Ghana by Divine Abraham (Syntra Digital Solutions) to help health trainees master semester courses and licensure exams. For quick help, message WhatsApp 055 602 5786 or use the in-app Support desk.",
    },
]

export default function LandingPage() {
    return (
        <div className="min-h-screen bg-white">
            <div className="bg-brand-950 border-b border-brand-900">
                <div className="container-page py-2 text-center">
                    <p className="text-[11px] font-medium text-brand-200 uppercase tracking-wide">
                        Independent study tool. Not affiliated with or endorsed by the Nursing and Midwifery Council (NMC) of Ghana.
                    </p>
                </div>
            </div>

            <header className="border-b border-border bg-white/90 backdrop-blur-md sticky top-0 z-40">
                <div className="container-page flex items-center justify-between py-3.5">
                    <Link to="/" aria-label="NursifyGH home">
                        <Logo size="md" />
                    </Link>
                    <nav className="flex items-center gap-4">
                        <a
                            href="#features"
                            className="hidden md:inline-flex text-sm font-semibold text-gray-600 hover:text-gray-900"
                        >
                            Features
                        </a>
                        <a
                            href="#pricing"
                            className="hidden md:inline-flex text-sm font-semibold text-gray-600 hover:text-gray-900"
                        >
                            Free &amp; Pro Plans
                        </a>
                        <Link
                            to="/login"
                            className="inline-flex h-10 items-center px-3 text-sm font-semibold text-on-surface hover:text-brand-700"
                        >
                            Log in
                        </Link>
                        <Link to="/register">
                            <Button size="md" className="shadow-md shadow-brand-500/20">Start Free</Button>
                        </Link>
                    </nav>
                </div>
            </header>

            {/* Hero Section */}
            <section className="relative overflow-hidden bg-brand-950 pt-20 pb-28">
                <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute -top-40 -right-40 w-[600px] h-[600px] rounded-full bg-brand-800/30 blur-3xl" />
                    <div className="absolute top-40 -left-40 w-[600px] h-[600px] rounded-full bg-brand-600/20 blur-3xl" />
                </div>

                <div className="container-page relative z-10 text-center">
                    <Badge variant="brand" className="mx-auto mb-6 bg-white/10 text-white border-white/20 backdrop-blur-sm">
                        <span className="h-1.5 w-1.5 rounded-full bg-green-400" />
                        For Nursing, Midwifery, Allied Health &amp; PA Students in Ghana (Levels 100–600)
                    </Badge>

                    <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white tracking-tight max-w-4xl mx-auto leading-[1.1]">
                        Ace every exam, lab &amp; ward round from <span className="text-brand-400">Level 100 to 600.</span>
                    </h1>

                    <p className="mt-6 max-w-2xl mx-auto text-base sm:text-lg text-brand-100/85 leading-relaxed">
                        Built for <strong className="text-white">Nursing &amp; Midwifery</strong> and{" "}
                        <strong className="text-white">Allied Health</strong> students in Ghana—practice{" "}
                        <strong className="text-white">19,789+ MCQs</strong>, train with{" "}
                        <strong className="text-white">Voice AI Oral Viva</strong>, turn notes &amp; articles into study packs, and vibe in{" "}
                        <strong className="text-white">Vibe Study Hub</strong>.
                    </p>

                    <div className="mt-9 flex flex-col sm:flex-row items-center justify-center gap-3.5">
                        <Link to="/register">
                            <Button size="lg" className="!bg-brand-500 hover:!bg-brand-400 !text-brand-950 font-bold px-8">
                                Start Free — Practice Today
                            </Button>
                        </Link>
                        <a
                            href="#features"
                            className="inline-flex h-13 items-center px-6 text-base font-semibold text-white hover:text-brand-300"
                        >
                            Explore all tools →
                        </a>
                    </div>

                    {/* Dashboard Preview Frame */}
                    <div className="mt-16 relative mx-auto max-w-5xl">
                        <div className="absolute inset-x-12 top-12 -bottom-12 rounded-3xl bg-brand-500/20 blur-3xl" />
                        <div className="relative rounded-2xl border border-white/10 bg-white/5 p-2 backdrop-blur-sm shadow-2xl">
                            <div className="rounded-xl overflow-hidden bg-white ring-1 ring-white/10">
                                <div className="flex items-center gap-2 border-b border-border bg-surface-subtle px-4 py-3">
                                    <div className="h-3 w-3 rounded-full bg-red-400" />
                                    <div className="h-3 w-3 rounded-full bg-amber-400" />
                                    <div className="h-3 w-3 rounded-full bg-green-400" />
                                    <span className="ml-4 text-xs font-medium text-on-surface-muted">
                                        nursifygh.vercel.app/dashboard
                                    </span>
                                </div>
                                <div className="p-6 sm:p-9 text-left bg-white">
                                    <div className="flex items-center justify-between mb-6">
                                        <div>
                                            <p className="text-sm font-medium text-gray-500">Good morning, Ama</p>
                                            <p className="mt-1 text-2xl font-bold text-gray-900">Level 200 Clinical &amp; N&amp;MC Dashboard</p>
                                            <p className="mt-1 text-xs font-semibold text-brand-700">General Nursing (RGN) · Free &amp; Semester Pass Ready</p>
                                        </div>
                                        <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-bold text-emerald-800">
                                            Live Readiness
                                        </span>
                                    </div>
                                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                                        <div className="rounded-xl border border-border bg-surface p-4">
                                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Exam Readiness</p>
                                            <p className="mt-2 text-3xl font-black text-brand-700">78%</p>
                                            <div className="mt-3 h-1.5 bg-gray-100 rounded-full"><div className="h-full w-[78%] bg-brand-600 rounded-full" /></div>
                                        </div>
                                        <div className="rounded-xl border border-border bg-surface p-4">
                                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Voice Oral Viva</p>
                                            <p className="mt-2 text-xl font-black text-gray-900">5-Q Panel</p>
                                            <p className="text-xs text-gray-500 mt-2">Spoken clinical grading</p>
                                        </div>
                                        <div className="rounded-xl border border-border bg-surface p-4">
                                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Ward Languages</p>
                                            <p className="mt-2 text-xl font-black text-gray-900">4 Languages</p>
                                            <p className="text-xs text-gray-500 mt-2">Twi · Ga · Ewe · Hausa</p>
                                        </div>
                                        <div className="rounded-xl border border-border bg-surface p-4">
                                            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider">Cohort Rank</p>
                                            <p className="mt-2 text-3xl font-black text-emerald-700">#4</p>
                                            <p className="text-xs text-gray-500 mt-2">RGN Level 200 Ghana</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* Schools, NMTCs & Allied Health Colleges Strip */}
            <div className="border-b border-border bg-gray-50 py-8">
                <div className="container-page">
                    <p className="text-center text-xs font-semibold text-gray-400 uppercase tracking-widest mb-5">
                        Built for Ghanaian Nursing, Midwifery &amp; Allied Health Schools
                    </p>
                    <div className="flex flex-wrap justify-center items-center gap-6 md:gap-12 text-gray-600">
                        <span className="text-base sm:text-lg font-bold">College of Health, Yamfo</span>
                        <span className="text-base sm:text-lg font-bold">Holy Family NMTC, Berekum</span>
                        <span className="text-base sm:text-lg font-bold">Kumasi &amp; Sunyani NMTCs</span>
                        <span className="text-base sm:text-lg font-bold">Korle-Bu &amp; 37 Military</span>
                        <span className="text-base sm:text-lg font-bold text-brand-700">+ Health &amp; Allied Health Campuses</span>
                    </div>
                </div>
            </div>

            {/* 4 Core Pillars */}
            <section id="features" className="py-20 bg-white">
                <div className="container-page">
                    <div className="text-center max-w-2xl mx-auto mb-14">
                        <span className="inline-block rounded-full bg-brand-50 border border-brand-200 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-800">
                            Complete Academic &amp; Clinical Suite
                        </span>
                        <h2 className="mt-3 text-3xl font-bold text-gray-900 tracking-tight">
                            Built for every level, every ward rotation, and N&amp;MC licensing.
                        </h2>
                        <p className="mt-4 text-base sm:text-lg text-gray-600">
                            From your first Level 100 fundamentals quiz to Level 200 clinical rotations and final licensure exams.
                        </p>
                    </div>

                    <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
                        {corePillars.map((f) => (
                            <div key={f.title} className="rounded-2xl border border-border bg-white p-6 shadow-xs hover:border-brand-300 transition-colors flex flex-col justify-between">
                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-5">
                                        <div className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-700">
                                            {f.icon}
                                        </div>
                                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-bold text-slate-700">
                                            {f.badge}
                                        </span>
                                    </div>
                                    <h3 className="text-lg font-bold text-gray-900">{f.title}</h3>
                                    <p className="mt-2.5 text-sm text-gray-600 leading-relaxed">{f.description}</p>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Visual Feature Spotlights with Real Student Photography */}
            <section className="py-20 bg-slate-50 border-y border-gray-200">
                <div className="container-page">
                    <div className="max-w-3xl mx-auto text-center mb-12">
                        <span className="inline-block rounded-full bg-emerald-100 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-emerald-900">
                            See NursifyGH In Action
                        </span>
                        <h2 className="mt-3 text-3xl font-bold text-gray-900 tracking-tight">
                            Real Tools Designed for Ghanaian Nursing &amp; Midwifery Students
                        </h2>
                        <p className="mt-3 text-base text-gray-600">
                            Every tool works seamlessly on your phone or laptop—whether you are revising in the hostel or preparing for ward rounds.
                        </p>
                    </div>

                    <div className="grid gap-6 md:grid-cols-2">
                        {visualSpotlights.map((item) => (
                            <div
                                key={item.title}
                                className="overflow-hidden rounded-2xl border border-gray-200 bg-white shadow-xs hover:border-brand-300 transition-all flex flex-col"
                            >
                                <div className="relative h-56 w-full overflow-hidden bg-slate-900">
                                    <img
                                        src={item.image}
                                        alt={item.alt}
                                        className="h-full w-full object-cover object-center"
                                    />
                                    <span className="absolute top-3.5 left-3.5 rounded-full bg-slate-950/85 text-white px-3 py-1 text-xs font-bold">
                                        {item.badge}
                                    </span>
                                </div>
                                <div className="p-6 flex-1 flex flex-col justify-between">
                                    <div>
                                        <h3 className="text-xl font-bold text-gray-900">{item.title}</h3>
                                        <p className="mt-2.5 text-sm text-gray-600 leading-relaxed">{item.desc}</p>
                                    </div>
                                    <Link
                                        to="/register"
                                        className="mt-5 inline-flex items-center text-sm font-bold text-brand-700 hover:text-brand-800"
                                    >
                                        {item.cta}
                                    </Link>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Complete 8-Feature Matrix */}
                    <div className="mt-14">
                        <h3 className="text-center text-xl font-bold text-gray-900 mb-6">
                            Everything Included Inside Your Student Workspace
                        </h3>
                        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
                            {fullFeatureCatalog.map((feat) => (
                                <div
                                    key={feat.title}
                                    className="rounded-2xl border border-gray-200 bg-white p-5 shadow-2xs flex flex-col justify-between"
                                >
                                    <div>
                                        <span className="inline-block rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-800">
                                            {feat.tag}
                                        </span>
                                        <h4 className="mt-2.5 text-base font-bold text-gray-900">{feat.title}</h4>
                                        <p className="mt-1.5 text-xs sm:text-sm text-gray-600 leading-relaxed">{feat.desc}</p>
                                    </div>
                                    <Link to="/register" className="mt-4 inline-flex items-center text-xs font-bold text-brand-700 hover:text-brand-800">
                                        Open in app →
                                    </Link>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </section>

            {/* Free Version vs. 120-Day Semester Pass Pricing */}
            <section id="pricing" className="py-24 bg-white relative">
                <div className="container-page">
                    <div className="text-center max-w-2xl mx-auto mb-14">
                        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Start Free. Upgrade Anytime.</h2>
                        <p className="mt-4 text-base sm:text-lg text-gray-600">
                            Use the Free Version every day, or unlock unlimited access for the entire semester with one MoMo payment.
                        </p>
                    </div>

                    <div className="grid gap-8 md:grid-cols-2 max-w-4xl mx-auto items-stretch">
                        {/* Free Plan Card */}
                        <div className="rounded-3xl border border-gray-200 bg-slate-50/70 p-8 flex flex-col justify-between">
                            <div>
                                <div className="pb-6 border-b border-gray-200">
                                    <p className="text-sm font-bold text-gray-600 uppercase tracking-widest">Free Version</p>
                                    <div className="mt-3 flex items-baseline gap-1">
                                        <span className="text-xl font-semibold text-gray-500">GHS</span>
                                        <span className="text-5xl font-black text-gray-900 tracking-tighter">0</span>
                                    </div>
                                    <p className="mt-2 text-sm font-medium text-gray-600">Free forever · No payment required to start</p>
                                </div>

                                <ul className="mt-6 space-y-3.5">
                                    {[
                                        "Daily practice MCQs across all 13 N&MC, AHPC & MDC programmes",
                                        "Live Exam Readiness & Study Streak tracking",
                                        "Cohort Leaderboard rank & mastery score access",
                                        "Vibe Study Hub peer lounge access",
                                        "Free previews of AI Tutor, Study Packs & Assignment Studio",
                                    ].map((item) => (
                                        <li key={item} className="flex items-start gap-3 text-sm font-medium text-gray-700">
                                            <div className="rounded-full bg-emerald-100 p-1 mt-0.5 shrink-0">
                                                <svg className="h-3 w-3 text-emerald-700" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <Link to="/register" className="mt-8 block">
                                <Button size="lg" variant="secondary" fullWidth className="h-13 text-base">
                                    Create Free Account
                                </Button>
                            </Link>
                        </div>

                        {/* Semester Pass Card */}
                        <div className="rounded-3xl border-2 border-brand-600 bg-white p-8 shadow-2xl shadow-brand-500/10 relative overflow-hidden flex flex-col justify-between">
                            <div>
                                <div className="absolute top-0 right-0 bg-brand-600 text-white text-xs font-bold px-3.5 py-1 rounded-bl-xl">
                                    FULL ACCESS
                                </div>
                                <div className="pb-6 border-b border-gray-100">
                                    <p className="text-sm font-bold text-brand-600 uppercase tracking-widest">120-Day Semester Pass</p>
                                    <div className="mt-3 flex items-baseline gap-1">
                                        <span className="text-xl font-semibold text-gray-500">GHS</span>
                                        <span className="text-5xl font-black text-gray-900 tracking-tighter">80</span>
                                    </div>
                                    <p className="mt-2 text-sm font-medium text-gray-500">From GHS 12 (7-day) · GHS 30 (30-day) · GHS 80 (120-day) · No auto-renewal</p>
                                </div>

                                <ul className="mt-6 space-y-3.5">
                                    {[
                                        "Unlimited access to 19,789+ MCQs across all 13 programmes (Levels 100–600)",
                                        "Unlimited 60-minute timed CBT Mock Exams",
                                        "Voice AI Oral Viva Examiner & 24/7 Photo Solver Tutor",
                                        "Ward Language Bridge (Twi, Ga, Ewe & Hausa audio)",
                                        "Unfolding Ward Cases (Eclampsia, PPH, DKA & Severe Malaria)",
                                        "Snap-to-Study-Pack (PDF/Image → Notes, PPTX Slides & MCQs)",
                                        "Allied Health Lab (/allied-lab), 10-Min OSCE Timer, NANDA-I Care Plans & Drug Lab",
                                        "Assignment Studio full DOCX/PPTX/PDF exports & Logbook PDF",
                                    ].map((item) => (
                                        <li key={item} className="flex items-start gap-3 text-sm font-medium text-gray-700">
                                            <div className="rounded-full bg-brand-100 p-1 mt-0.5 shrink-0">
                                                <svg className="h-3 w-3 text-brand-700" viewBox="0 0 20 20" fill="currentColor">
                                                    <path fillRule="evenodd" d="M16.704 4.153a.75.75 0 01.143 1.052l-8 10.5a.75.75 0 01-1.127.075l-4.5-4.5a.75.75 0 011.06-1.06l3.894 3.893 7.48-9.817a.75.75 0 011.05-.143z" clipRule="evenodd" />
                                                </svg>
                                            </div>
                                            {item}
                                        </li>
                                    ))}
                                </ul>
                            </div>

                            <div className="mt-8">
                                <Link to="/register" className="block">
                                    <Button size="lg" fullWidth className="h-13 text-base shadow-lg shadow-brand-500/25">
                                        Get Started Now →
                                    </Button>
                                </Link>
                                <p className="mt-3 text-center text-xs font-medium text-gray-400">
                                    MTN MoMo · Telecel Cash · AT Money accepted
                                </p>
                            </div>
                        </div>
                    </div>
                </div>
            </section>

            {/* FAQs */}
            <section className="py-20 bg-slate-50 border-t border-gray-200">
                <div className="container-page max-w-3xl">
                    <div className="text-center mb-12">
                        <h2 className="text-3xl font-bold text-gray-900 tracking-tight">Frequently asked questions</h2>
                    </div>

                    <div className="space-y-4">
                        {faqs.map((faq) => (
                            <details
                                key={faq.q}
                                className="group rounded-xl border border-border bg-white p-6 shadow-2xs [&_summary::-webkit-details-marker]:hidden"
                            >
                                <summary className="flex cursor-pointer items-center justify-between gap-4">
                                    <span className="text-base font-bold text-gray-900">{faq.q}</span>
                                    <svg className="h-5 w-5 shrink-0 text-gray-400 transition-transform group-open:rotate-180" viewBox="0 0 20 20" fill="currentColor">
                                        <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" clipRule="evenodd" />
                                    </svg>
                                </summary>
                                <p className="mt-4 text-sm text-gray-600 leading-relaxed">{faq.a}</p>
                            </details>
                        ))}
                    </div>
                </div>
            </section>

            <footer className="bg-brand-950 pt-16 pb-8">
                <div className="container-page">
                    <div className="flex flex-col md:flex-row items-center justify-between gap-6 pb-12 border-b border-brand-900">
                        <div className="bg-white rounded-xl px-4 py-2.5">
                            <Logo size="md" showWordmark={true} />
                        </div>
                        <div className="flex gap-6 text-sm font-medium text-brand-200">
                            <Link to="/login" className="hover:text-white transition-colors">Log in</Link>
                            <Link to="/register" className="hover:text-white transition-colors">Sign up</Link>
                            <Link to="/about" className="hover:text-white transition-colors">About</Link>
                            <Link to="/contact" className="hover:text-white transition-colors">Contact</Link>
                        </div>
                    </div>
                    <div className="pt-8 text-center md:text-left">
                        <p className="text-xs text-brand-400 max-w-4xl leading-relaxed">
                            NursifyGH is an independent educational study platform for Ghanaian nursing, midwifery, and allied health students—offering practice questions, study guides, Vibe Study Hub, and student support. It is not affiliated with or endorsed by the Nursing and Midwifery Council (NMC) or allied health regulatory bodies.
                        </p>
                        <p className="mt-4 text-xs text-brand-500">
                            © {new Date().getFullYear()} NursifyGH. All rights reserved.
                        </p>
                    </div>
                </div>
            </footer>

            <PwaInstallPrompt variant="floating" />
            <ChatWidget bottomOffsetClass="bottom-4 right-4" />
        </div>
    )
}
