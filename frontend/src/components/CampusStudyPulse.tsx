import { useEffect, useState } from "react"

interface PulseEvent {
    id: string
    campus: string
    activity: string
    timeAgo: string
}

const CAMPUS_PULSE_EVENTS: PulseEvent[] = [
    {
        id: "e1",
        campus: "Holy Family NMTC, Berekum",
        activity: "14 candidates drilling Midwifery & Partograph scenarios",
        timeAgo: "Just now",
    },
    {
        id: "e2",
        campus: "Korle Bu NMTC",
        activity: "19 candidates practicing Medical-Surgical & IV Drip Rate MCQs",
        timeAgo: "1m ago",
    },
    {
        id: "e3",
        campus: "Kumasi NMTC (KATH)",
        activity: "16 candidates running 10-minute OSCE Practical Station timers",
        timeAgo: "2m ago",
    },
    {
        id: "e4",
        campus: "NMTC Tamale",
        activity: "11 candidates revising Paediatric & IMNCI Plan A/B/C drills",
        timeAgo: "3m ago",
    },
    {
        id: "e5",
        campus: "Pantang Nurses Training College",
        activity: "9 candidates reviewing RPN Psychopharmacology & Crisis Care",
        timeAgo: "4m ago",
    },
]

export default function CampusStudyPulse() {
    const [idx, setIdx] = useState(0)
    const [copied, setCopied] = useState(false)

    useEffect(() => {
        const timer = window.setInterval(() => {
            setIdx((prev) => (prev + 1) % CAMPUS_PULSE_EVENTS.length)
        }, 5500)
        return () => window.clearInterval(timer)
    }, [])

    const active = CAMPUS_PULSE_EVENTS[idx]
    const shareText = encodeURIComponent(
        `Join me on Nursify GH to drill NMC Licensure MCQs, OSCE station timers & WHO Partograph scenarios before exams: https://nursifygh.vercel.app`
    )

    function handleCopyLink() {
        navigator.clipboard?.writeText("https://nursifygh.vercel.app")
        setCopied(true)
        window.setTimeout(() => setCopied(false), 2200)
    }

    return (
        <section className="rounded-2xl border border-emerald-200 bg-gradient-to-r from-emerald-50/90 via-white to-teal-50/80 p-4 sm:p-5 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                    <span className="mt-1.5 h-2.5 w-2.5 shrink-0 rounded-full bg-emerald-500 animate-ping" />
                    <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-800">
                            <span>Live Campus Study Pulse</span>
                            <span className="rounded bg-emerald-100 px-1.5 py-0.5 text-[10px] text-emerald-900">
                                {active.timeAgo}
                            </span>
                        </div>
                        <p className="mt-0.5 text-sm font-bold text-gray-900 truncate">
                            {active.campus}: <span className="font-medium text-gray-700">{active.activity}</span>
                        </p>
                    </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 shrink-0">
                    <a
                        href={`https://wa.me/?text=${shareText}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-black text-white shadow-sm hover:bg-emerald-700 transition"
                    >
                        <span>📲 Challenge Class on WhatsApp</span>
                    </a>
                    <button
                        type="button"
                        onClick={handleCopyLink}
                        className="rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-bold text-gray-700 hover:bg-gray-50"
                    >
                        {copied ? "✓ Link Copied" : "Copy Invite"}
                    </button>
                </div>
            </div>
        </section>
    )
}
