import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { listOfflinePacks, type OfflineCoursePack } from "../utils/offlineExamPack"

interface AudioPearl {
    id: string
    category: string
    title: string
    script: string
}

const WARD_WALK_PEARLS: AudioPearl[] = [
    {
        id: "p1",
        category: "Maternal & Midwifery",
        title: "Magnesium Sulfate Toxicity & Antidote",
        script: "In severe pre-eclampsia and eclampsia, monitor respiratory rate at least 16 breaths per minute, urine output at least 30 millilitres per hour, and patellar deep tendon reflexes before each magnesium sulfate dose. If toxicity occurs, stop magnesium sulfate immediately and give 10 millilitres of 10 percent calcium gluconate intravenously slowly.",
    },
    {
        id: "p2",
        category: "Emergency Pharmacology",
        title: "High-Alert Drug Antidotes",
        script: "Memorize these high-yield antidotes: Naloxone reverses opioid respiratory depression. Flumazenil reverses benzodiazepines. Protamine sulfate reverses heparin. Vitamin K reverses warfarin. Acetylcysteine protects the liver in paracetamol overdose, and atropine treats organophosphate poisoning.",
    },
    {
        id: "p3",
        category: "Psychiatric Nursing (RPN)",
        title: "Neuroleptic Malignant Syndrome vs Acute Dystonia",
        script: "Acute dystonia presents early with painful muscle spasms, torticollis, or oculogyric crisis and is treated rapidly with anticholinergics like benztropine. Neuroleptic malignant syndrome is a life-threatening emergency marked by lead-pipe rigidity, high fever, autonomic instability, and elevated creatine kinase; stop the antipsychotic immediately and begin aggressive cooling and hydration.",
    },
    {
        id: "p4",
        category: "Paediatric & IMNCI",
        title: "IMNCI Diarrhoea Dehydration Plans",
        script: "Under IMNCI, a child with no signs of dehydration receives Plan A home care with extra fluids and zinc. Two or more signs of some dehydration such as sunken eyes, restless drinking, or slow skin pinch require Plan B supervised ORS over 4 hours. Lethargy, inability to drink, or very slow skin pinch over 2 seconds requires urgent Plan C intravenous resuscitation.",
    },
    {
        id: "p5",
        category: "Medical-Surgical & Lab Values",
        title: "Critical Electrolyte & Vital Thresholds",
        script: "Normal serum potassium is 3.5 to 5.0 millimoles per litre; never administer potassium chloride as an undiluted IV push. Normal serum sodium is 135 to 145 millimoles per litre. Normal adult fasting blood glucose is 3.9 to 5.5 millimoles per litre, and normal fetal heart rate is 110 to 160 beats per minute.",
    },
]

export default function WardWalkAudioPlayer() {
    const [index, setIndex] = useState(0)
    const [isPlaying, setIsPlaying] = useState(false)
    const [rate, setRate] = useState<number>(1.0)
    const [isOnline, setIsOnline] = useState<boolean>(() => navigator.onLine)
    const [offlinePacks, setOfflinePacks] = useState<OfflineCoursePack[]>(() => listOfflinePacks())

    useEffect(() => {
        const syncStatus = () => {
            setIsOnline(navigator.onLine)
            setOfflinePacks(listOfflinePacks())
        }
        window.addEventListener("online", syncStatus)
        window.addEventListener("offline", syncStatus)
        return () => {
            window.removeEventListener("online", syncStatus)
            window.removeEventListener("offline", syncStatus)
            window.speechSynthesis?.cancel()
        }
    }, [])

    const currentPearl = WARD_WALK_PEARLS[index]

    function speakCurrent(nextIdx = index, nextRate = rate) {
        if (!("speechSynthesis" in window)) return
        window.speechSynthesis.cancel()
        const pearl = WARD_WALK_PEARLS[nextIdx]
        const utter = new SpeechSynthesisUtterance(`${pearl.category}. ${pearl.title}. ${pearl.script}`)
        utter.rate = nextRate
        utter.onend = () => {
            if (nextIdx + 1 < WARD_WALK_PEARLS.length) {
                setIndex(nextIdx + 1)
                speakCurrent(nextIdx + 1, nextRate)
            } else {
                setIsPlaying(false)
            }
        }
        utter.onerror = () => setIsPlaying(false)
        setIsPlaying(true)
        window.speechSynthesis.speak(utter)
    }

    function togglePlay() {
        if (isPlaying) {
            window.speechSynthesis?.cancel()
            setIsPlaying(false)
        } else {
            speakCurrent(index, rate)
        }
    }

    return (
        <section className="rounded-2xl border border-border bg-white p-5 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-[11px] font-bold text-brand-700">
                            🎧 Ward-Walk Audio Mode
                        </span>
                        <span
                            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                                isOnline ? "bg-emerald-50 text-emerald-700" : "bg-amber-100 text-amber-900"
                            }`}
                        >
                            {isOnline ? "Online + Auto-Caching" : "Offline Hostel Mode Active"}
                        </span>
                    </div>
                    <h2 className="mt-1 text-base font-bold text-on-surface">
                        Hands-Free Clinical Pearls &amp; Offline Hostel Packs
                    </h2>
                </div>

                <div className="flex items-center gap-1.5">
                    {[0.9, 1.0, 1.2].map((r) => (
                        <button
                            key={r}
                            type="button"
                            onClick={() => {
                                setRate(r)
                                if (isPlaying) speakCurrent(index, r)
                            }}
                            className={`rounded-lg px-2 py-1 text-xs font-bold ${
                                rate === r
                                    ? "bg-brand-primary text-white"
                                    : "border border-border bg-surface-subtle text-on-surface"
                            }`}
                        >
                            {r}x
                        </button>
                    ))}
                </div>
            </div>

            {/* Active Audio Card */}
            <div className="rounded-xl border border-brand-200 bg-gradient-to-r from-brand-50/80 to-slate-50 p-4 space-y-3">
                <div className="flex items-center justify-between text-xs font-bold text-brand-800">
                    <span>
                        Track {index + 1}/{WARD_WALK_PEARLS.length} • {currentPearl.category}
                    </span>
                    <span>{isPlaying ? "Speaking aloud..." : "Ready for hands-free listening"}</span>
                </div>
                <p className="text-sm font-black text-gray-900">{currentPearl.title}</p>
                <p className="text-xs text-gray-700 leading-relaxed">{currentPearl.script}</p>

                <div className="flex flex-wrap items-center gap-2 pt-1">
                    <button
                        type="button"
                        onClick={() => {
                            const prev = (index - 1 + WARD_WALK_PEARLS.length) % WARD_WALK_PEARLS.length
                            setIndex(prev)
                            if (isPlaying) speakCurrent(prev, rate)
                        }}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50"
                    >
                        ← Prev
                    </button>
                    <button
                        type="button"
                        onClick={togglePlay}
                        className="rounded-lg bg-brand-700 px-4 py-1.5 text-xs font-black text-white hover:bg-brand-800"
                    >
                        {isPlaying ? "⏸ Pause Audio" : "▶ Play Ward-Walk Audio"}
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            const next = (index + 1) % WARD_WALK_PEARLS.length
                            setIndex(next)
                            if (isPlaying) speakCurrent(next, rate)
                        }}
                        className="rounded-lg border border-gray-300 bg-white px-3 py-1.5 text-xs font-bold text-gray-700 hover:bg-gray-50"
                    >
                        Next →
                    </button>
                </div>
            </div>

            {/* Offline Hostel Exam Packs Strip */}
            <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="text-xs">
                    <span className="font-bold text-gray-900">
                        Offline Hostel Packs Saved: {offlinePacks.length} course{offlinePacks.length === 1 ? "" : "s"}
                    </span>
                    <p className="text-gray-500 mt-0.5">
                        {offlinePacks.length > 0
                            ? `Ready without internet: ${offlinePacks.slice(0, 3).map((p) => `${p.courseCode} (${p.questionCount} Qs)`).join(", ")}`
                            : "Download any course pack on the Courses page to revise offline at night when hostel data drops."}
                    </p>
                </div>
                <Link
                    to="/courses"
                    className="rounded-lg border border-brand-300 bg-white px-3 py-1.5 text-xs font-bold text-brand-700 hover:bg-brand-50"
                >
                    Manage Offline Packs →
                </Link>
            </div>
        </section>
    )
}
