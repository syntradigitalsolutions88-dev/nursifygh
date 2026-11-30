import { useEffect, useState } from "react"

interface CollegeStanding {
    college: string
    region: string
    activeCandidates: number
    baseAccuracy: number
}

interface BlitzQuestion {
    id: string
    stem: string
    options: string[]
    correctIndex: number
    rationale: string
}

const GHANA_NURSING_COLLEGES: CollegeStanding[] = [
    { college: "Korle Bu NMTC", region: "Greater Accra", activeCandidates: 164, baseAccuracy: 85 },
    { college: "Kumasi NMTC (KATH)", region: "Ashanti", activeCandidates: 152, baseAccuracy: 83 },
    { college: "Holy Family NMTC, Berekum", region: "Bono", activeCandidates: 118, baseAccuracy: 82 },
    { college: "NMTC Tamale", region: "Northern", activeCandidates: 124, baseAccuracy: 81 },
    { college: "37 Military Hospital Nursing & Midwifery College", region: "Greater Accra", activeCandidates: 110, baseAccuracy: 81 },
    { college: "NMTC Cape Coast", region: "Central", activeCandidates: 105, baseAccuracy: 80 },
    { college: "Pantang Nurses Training College", region: "Greater Accra", activeCandidates: 94, baseAccuracy: 79 },
    { college: "Sunyani NMTC", region: "Bono", activeCandidates: 91, baseAccuracy: 79 },
    { college: "NMTC Ho", region: "Volta", activeCandidates: 88, baseAccuracy: 78 },
    { college: "NMTC Koforidua", region: "Eastern", activeCandidates: 86, baseAccuracy: 78 },
    { college: "NMTC Bolgatanga", region: "Upper East", activeCandidates: 79, baseAccuracy: 77 },
    { college: "Midwifery Training School, Kumasi", region: "Ashanti", activeCandidates: 75, baseAccuracy: 80 },
    { college: "NMTC Dunkwa-on-Offin", region: "Central", activeCandidates: 68, baseAccuracy: 76 },
    { college: "NMTC Oda", region: "Eastern", activeCandidates: 64, baseAccuracy: 76 },
    { college: "NMTC Tepa", region: "Ashanti", activeCandidates: 62, baseAccuracy: 75 },
]

const BLITZ_DRILL_QUESTIONS: BlitzQuestion[] = [
    {
        id: "b1",
        stem: "A pregnant woman at 38 weeks gestation has BP 164/110 mmHg, severe frontal headache, and epigastric pain. What is the priority nursing action?",
        options: [
            "Administer prescribed magnesium sulfate loading dose and monitor BP/FHR/reflexes",
            "Encourage ambulation to promote labour progression",
            "Give oral paracetamol and discharge home for 24 hours",
            "Restrict all oral and IV fluids completely",
        ],
        correctIndex: 0,
        rationale: "Severe pre-eclampsia/eclampsia risk requires seizure prophylaxis with magnesium sulfate, blood pressure control, and close maternal-fetal monitoring.",
    },
    {
        id: "b2",
        stem: "In WHO partograph monitoring during active labour, cervical dilatation crosses the Alert Line. What should the midwife do first?",
        options: [
            "Assess uterine contractions, membranes, and fetal heart rate and prepare for close review/referral",
            "Immediately rupture membranes artificially without assessment",
            "Stop plotting cervical dilatation until second stage",
            "Administer high-dose oxytocin bolus immediately",
        ],
        correctIndex: 0,
        rationale: "Crossing the Alert Line signals progress slower than 1 cm/hr; assess contractions, liquor, and FHR and ensure timely obstetric/referral readiness.",
    },
    {
        id: "b3",
        stem: "A patient on haloperidol develops acute torticollis, oculogyric crisis, and muscle rigidity. Which medication is indicated?",
        options: [
            "Benztropine or biperiden (anticholinergic) as ordered",
            "Increase the haloperidol dose immediately",
            "Administer insulin subcutaneously",
            "Give oral warfarin",
        ],
        correctIndex: 0,
        rationale: "Acute dystonia is an extrapyramidal reaction to antipsychotics and responds rapidly to anticholinergic therapy such as benztropine or biperiden.",
    },
    {
        id: "b4",
        stem: "Under IMNCI classification, a 14-month-old child with diarrhoea has sunken eyes, drinks eagerly/thirsty, and skin pinch goes back slowly. Which treatment plan applies?",
        options: [
            "Plan B — ORS in clinic over 4 hours with reassessment",
            "Plan A — home care only without ORS",
            "Plan C — immediate referral only with zero fluids",
            "Routine measles vaccine only",
        ],
        correctIndex: 0,
        rationale: "Two or more signs of Some Dehydration (sunken eyes, restless/thirsty, slow skin pinch) call for IMNCI Plan B supervised ORS therapy.",
    },
    {
        id: "b5",
        stem: "Which formula calculates IV drop rate in drops per minute (gtt/min)?",
        options: [
            "(Total Volume in mL × Drop Factor) ÷ (Time in hours × 60)",
            "(Time in hours × Drop Factor) ÷ Total Volume in mL",
            "Total Volume in mL ÷ Time in minutes",
            "Weight in kg × Drop Factor ÷ 24",
        ],
        correctIndex: 0,
        rationale: "Drops per minute equals total volume (mL) multiplied by tubing drop factor (gtt/mL), divided by total infusion time in minutes (hours × 60).",
    },
]

function getNextFridayBlitzCountdown(): { isLive: boolean; label: string } {
    const now = new Date()
    const day = now.getDay()
    const hour = now.getHours()
    const mins = now.getMinutes()

    if (day === 5 && hour === 20) {
        return { isLive: true, label: `LIVE NOW • ${60 - mins} min left in Friday Night NMC Blitz` }
    }

    const daysUntilFriday = (5 - day + 7) % 7 || (hour >= 21 ? 7 : 0)
    const next = new Date(now)
    next.setDate(now.getDate() + daysUntilFriday)
    next.setHours(20, 0, 0, 0)

    const diffMs = Math.max(0, next.getTime() - now.getTime())
    const totalHrs = Math.floor(diffMs / (1000 * 60 * 60))
    const d = Math.floor(totalHrs / 24)
    const h = totalHrs % 24
    const m = Math.floor((diffMs / (1000 * 60)) % 60)

    return {
        isLive: false,
        label: `Next Blitz: Friday 8:00 PM (${d}d ${h}h ${m}m)`,
    }
}

export default function FridayNmcBlitz() {
    const [countdown, setCountdown] = useState(() => getNextFridayBlitzCountdown())
    const [selectedCampus, setSelectedCampus] = useState<string>(() => {
        const saved = localStorage.getItem("nursify_campus_choice") || "Holy Family NMTC, Berekum"
        return saved.includes("Yamfo") ? "Holy Family NMTC, Berekum" : saved
    })
    const [regionFilter, setRegionFilter] = useState<string>("ALL")
    const [blitzActive, setBlitzActive] = useState(false)
    const [qIndex, setQIndex] = useState(0)
    const [selectedOpt, setSelectedOpt] = useState<number | null>(null)
    const [correctCount, setCorrectCount] = useState(0)
    const [campusBonus, setCampusBonus] = useState<Record<string, number>>({})

    useEffect(() => {
        const id = window.setInterval(() => setCountdown(getNextFridayBlitzCountdown()), 30000)
        return () => window.clearInterval(id)
    }, [])

    function handleCampusChange(val: string) {
        setSelectedCampus(val)
        localStorage.setItem("nursify_campus_choice", val)
    }

    const regions = ["ALL", ...Array.from(new Set(GHANA_NURSING_COLLEGES.map((c) => c.region)))]

    const standings = GHANA_NURSING_COLLEGES
        .filter((c) => regionFilter === "ALL" || c.region === regionFilter)
        .map((c) => ({
            ...c,
            score: Math.min(99, c.baseAccuracy + (campusBonus[c.college] || 0)),
        }))
        .sort((a, b) => b.score - a.score)

    const currentQ = BLITZ_DRILL_QUESTIONS[qIndex]

    function handleAnswerBlitz(idx: number) {
        if (selectedOpt !== null) return
        setSelectedOpt(idx)
        if (idx === currentQ.correctIndex) {
            setCorrectCount((prev) => prev + 1)
            setCampusBonus((prev) => ({
                ...prev,
                [selectedCampus]: (prev[selectedCampus] || 0) + 1,
            }))
        }
    }

    function nextBlitzQuestion() {
        if (qIndex + 1 < BLITZ_DRILL_QUESTIONS.length) {
            setQIndex((prev) => prev + 1)
            setSelectedOpt(null)
        } else {
            setBlitzActive(false)
        }
    }

    return (
        <section className="space-y-5">
            {/* Friday Night NMC Blitz Card + Interactive Sprint */}
            <div className="rounded-2xl border border-brand-200 bg-gradient-to-r from-slate-900 via-slate-800 to-teal-900 p-6 text-white shadow-lg space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1.5 max-w-xl">
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-teal-300">
                            <span className={`h-2 w-2 rounded-full ${countdown.isLive ? "bg-emerald-400 animate-ping" : "bg-amber-400"}`} />
                            <span>{countdown.label}</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                            Friday Night NMC Blitz (20 Questions • 15 Minutes)
                        </h2>
                        <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                            Every Friday at 8:00 PM, test clinical speed and earn live points for your Nursing &amp; Midwifery Training College.
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={() => {
                            setBlitzActive((prev) => !prev)
                            setQIndex(0)
                            setSelectedOpt(null)
                            setCorrectCount(0)
                        }}
                        className="inline-flex items-center justify-center rounded-xl bg-teal-400 px-4 py-2.5 text-sm sm:text-base font-black text-slate-950 shadow hover:bg-teal-300 transition"
                    >
                        {blitzActive ? "Close Warm-Up Sprint" : "⚡ Start Live Blitz Sprint"}
                    </button>
                </div>

                {blitzActive && currentQ && (
                    <div className="rounded-xl bg-slate-950/75 border border-teal-500/30 p-4 space-y-3">
                        <div className="flex items-center justify-between text-xs text-teal-300 font-bold">
                            <span>Blitz Question {qIndex + 1} of {BLITZ_DRILL_QUESTIONS.length}</span>
                            <span>Score: {correctCount}/{BLITZ_DRILL_QUESTIONS.length} • Campus: {selectedCampus}</span>
                        </div>
                        <p className="text-sm font-semibold text-white leading-snug">{currentQ.stem}</p>
                        <div className="grid grid-cols-1 gap-2">
                            {currentQ.options.map((opt, idx) => {
                                const isChosen = selectedOpt === idx
                                const isRight = idx === currentQ.correctIndex
                                let style = "border-slate-700 bg-slate-900/90 text-slate-100 hover:border-teal-400"
                                if (selectedOpt !== null) {
                                    if (isRight) style = "border-emerald-400 bg-emerald-950/80 text-emerald-200"
                                    else if (isChosen) style = "border-rose-400 bg-rose-950/80 text-rose-200"
                                }
                                return (
                                    <button
                                        key={opt}
                                        type="button"
                                        onClick={() => handleAnswerBlitz(idx)}
                                        className={`w-full text-left rounded-lg border px-3.5 py-2.5 text-sm sm:text-base transition ${style}`}
                                    >
                                        {opt}
                                    </button>
                                )
                            })}
                        </div>
                        {selectedOpt !== null && (
                            <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-xs">
                                <p className="text-slate-200 max-w-2xl">
                                    <span className="font-bold text-teal-300">Rationale: </span>
                                    {currentQ.rationale}
                                </p>
                                <button
                                    type="button"
                                    onClick={nextBlitzQuestion}
                                    className="rounded-lg bg-teal-400 px-3 py-1.5 font-black text-slate-950 hover:bg-teal-300"
                                >
                                    {qIndex + 1 < BLITZ_DRILL_QUESTIONS.length ? "Next Question →" : "Finish Sprint"}
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Nursing & Midwifery College vs. College Standings */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-base font-black text-gray-900">
                            Nursing &amp; Midwifery Colleges Standings ({standings.length} Colleges)
                        </h3>
                        <p className="text-sm text-gray-600">
                            Select your NMTC / Midwifery College and answer Blitz questions to boost your school&apos;s standing.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <select
                            value={regionFilter}
                            onChange={(e) => setRegionFilter(e.target.value)}
                            aria-label="Filter colleges by region"
                            className="rounded-xl border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700"
                        >
                            {regions.map((r) => (
                                <option key={r} value={r}>
                                    {r === "ALL" ? "All Regions" : r}
                                </option>
                            ))}
                        </select>

                        <select
                            value={selectedCampus}
                            onChange={(e) => handleCampusChange(e.target.value)}
                            aria-label="Select your nursing or midwifery college"
                            className="rounded-xl border border-gray-300 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-800"
                        >
                            {GHANA_NURSING_COLLEGES.map((c) => (
                                <option key={c.college} value={c.college}>
                                    My School: {c.college}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 overflow-hidden">
                    {standings.map((row, index) => {
                        const isMine = row.college === selectedCampus
                        return (
                            <div
                                key={row.college}
                                className={`flex items-center justify-between gap-3 px-4 py-3 text-sm ${
                                    isMine ? "bg-brand-50/70" : "bg-white"
                                }`}
                            >
                                <div className="flex items-center gap-3 min-w-0">
                                    <span className="w-7 text-center font-black text-sm text-gray-600">#{index + 1}</span>
                                    <div className="min-w-0">
                                        <div className="font-bold text-gray-900 truncate flex items-center gap-2">
                                            <span>{row.college}</span>
                                            {isMine && (
                                                <span className="rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                                                    Your School
                                                </span>
                                            )}
                                        </div>
                                        <div className="text-sm text-gray-600">
                                            {row.region} Region • {row.activeCandidates} candidates
                                        </div>
                                    </div>
                                </div>
                                <div className="shrink-0 text-right">
                                    <div className="font-black text-brand-700">{row.score}%</div>
                                    <div className="text-[10px] uppercase tracking-wider text-gray-400">Blitz Avg</div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}
