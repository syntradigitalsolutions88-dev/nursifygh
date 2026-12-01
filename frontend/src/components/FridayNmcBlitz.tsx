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
    // Greater Accra
    { college: "Korle Bu NMTC", region: "Greater Accra", activeCandidates: 164, baseAccuracy: 85 },
    { college: "37 Military Hospital NMTC", region: "Greater Accra", activeCandidates: 110, baseAccuracy: 81 },
    { college: "Pantang Nurses Training College", region: "Greater Accra", activeCandidates: 94, baseAccuracy: 79 },
    { college: "Ridge (Greater Accra Regional) NMTC", region: "Greater Accra", activeCandidates: 88, baseAccuracy: 79 },
    { college: "Tema General Hospital NMTC", region: "Greater Accra", activeCandidates: 76, baseAccuracy: 78 },
    // Ashanti
    { college: "Kumasi NMTC (KATH)", region: "Ashanti", activeCandidates: 152, baseAccuracy: 83 },
    { college: "Midwifery Training School, Kumasi", region: "Ashanti", activeCandidates: 82, baseAccuracy: 80 },
    { college: "NMTC Mampong-Ashanti", region: "Ashanti", activeCandidates: 74, baseAccuracy: 78 },
    { college: "Agogo Presbyterian NMTC", region: "Ashanti", activeCandidates: 79, baseAccuracy: 80 },
    { college: "NMTC Tepa", region: "Ashanti", activeCandidates: 64, baseAccuracy: 76 },
    { college: "Offinso Midwifery Training School", region: "Ashanti", activeCandidates: 58, baseAccuracy: 76 },
    // Bono, Bono East & Ahafo
    { college: "Holy Family NMTC, Berekum", region: "Bono", activeCandidates: 122, baseAccuracy: 83 },
    { college: "Sunyani NMTC", region: "Bono", activeCandidates: 96, baseAccuracy: 80 },
    { college: "NMTC Seikwa", region: "Bono", activeCandidates: 61, baseAccuracy: 76 },
    { college: "Holy Family NMTC, Techiman", region: "Bono East", activeCandidates: 84, baseAccuracy: 79 },
    { college: "Kintampo College of Health & Well-Being", region: "Bono East", activeCandidates: 92, baseAccuracy: 80 },
    { college: "Goaso Midwifery Training School", region: "Ahafo", activeCandidates: 59, baseAccuracy: 76 },
    { college: "NMTC Dadiesoaba", region: "Ahafo", activeCandidates: 54, baseAccuracy: 75 },
    // Central
    { college: "NMTC Cape Coast", region: "Central", activeCandidates: 105, baseAccuracy: 80 },
    { college: "Ankaful Psychiatric Nurses Training College", region: "Central", activeCandidates: 86, baseAccuracy: 79 },
    { college: "Winneba Community Health NMTC", region: "Central", activeCandidates: 78, baseAccuracy: 78 },
    { college: "NMTC Dunkwa-on-Offin", region: "Central", activeCandidates: 68, baseAccuracy: 76 },
    // Eastern
    { college: "NMTC Koforidua", region: "Eastern", activeCandidates: 89, baseAccuracy: 79 },
    { college: "Atibie NMTC (Kwahu)", region: "Eastern", activeCandidates: 73, baseAccuracy: 78 },
    { college: "NMTC Oda", region: "Eastern", activeCandidates: 66, baseAccuracy: 76 },
    { college: "Holy Family NMTC, Nkawkaw", region: "Eastern", activeCandidates: 71, baseAccuracy: 77 },
    // Volta & Oti
    { college: "NMTC Ho", region: "Volta", activeCandidates: 91, baseAccuracy: 79 },
    { college: "Midwifery Training School, Hohoe", region: "Volta", activeCandidates: 67, baseAccuracy: 77 },
    { college: "NMTC Keta", region: "Volta", activeCandidates: 63, baseAccuracy: 76 },
    { college: "Jasikan Midwifery Training School", region: "Oti", activeCandidates: 52, baseAccuracy: 75 },
    // Northern, Savannah & North East
    { college: "NMTC Tamale", region: "Northern", activeCandidates: 126, baseAccuracy: 81 },
    { college: "Yendi College of Health Sciences", region: "Northern", activeCandidates: 72, baseAccuracy: 77 },
    { college: "Damongo NMTC", region: "Savannah", activeCandidates: 61, baseAccuracy: 76 },
    { college: "Nalerigu College of Nursing & Midwifery", region: "North East", activeCandidates: 77, baseAccuracy: 78 },
    // Upper East & Upper West
    { college: "NMTC Bolgatanga", region: "Upper East", activeCandidates: 83, baseAccuracy: 78 },
    { college: "Bawku Presbyterian NMTC", region: "Upper East", activeCandidates: 74, baseAccuracy: 78 },
    { college: "Navrongo Community Health NMTC", region: "Upper East", activeCandidates: 69, baseAccuracy: 77 },
    { college: "NMTC Wa", region: "Upper West", activeCandidates: 81, baseAccuracy: 78 },
    { college: "Jirapa NMTC", region: "Upper West", activeCandidates: 76, baseAccuracy: 78 },
    { college: "Lawra NMTC", region: "Upper West", activeCandidates: 58, baseAccuracy: 75 },
    // Western & Western North
    { college: "Sekondi NMTC", region: "Western", activeCandidates: 87, baseAccuracy: 79 },
    { college: "Tarkwa Midwifery Training School", region: "Western", activeCandidates: 65, baseAccuracy: 77 },
    { college: "Sefwi Wiawso NMTC", region: "Western North", activeCandidates: 62, baseAccuracy: 76 },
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
    const [schoolPickerOpen, setSchoolPickerOpen] = useState(false)
    const [schoolQuery, setSchoolQuery] = useState("")
    const [showAllStandings, setShowAllStandings] = useState(false)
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

                        <button
                            type="button"
                            onClick={() => {
                                setSchoolQuery("")
                                setSchoolPickerOpen(true)
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-300 bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-800 hover:bg-brand-100 transition"
                        >
                            <span>🏫 {selectedCampus}</span>
                            <span className="text-brand-600">Change</span>
                        </button>
                    </div>
                </div>

                {/* Compact Top 8 Standings (with Your School pinned if outside Top 8) */}
                <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 overflow-hidden">
                    {(showAllStandings ? standings : standings.slice(0, 8)).map((row, index) => {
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

                {standings.length > 8 && (
                    <div className="flex items-center justify-between pt-1">
                        <span className="text-xs text-gray-500">
                            Showing {showAllStandings ? standings.length : 8} of {standings.length} accredited colleges
                        </span>
                        <button
                            type="button"
                            onClick={() => setShowAllStandings((prev) => !prev)}
                            className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-bold text-brand-700 hover:bg-brand-50"
                        >
                            {showAllStandings ? "Show Top 8 Only ↑" : `View All ${standings.length} Colleges ↓`}
                        </button>
                    </div>
                )}

                {/* Searchable Region-Grouped School Picker Modal */}
                {schoolPickerOpen && (
                    <div
                        className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
                        onClick={() => setSchoolPickerOpen(false)}
                    >
                        <div
                            className="w-full max-w-lg rounded-2xl border border-gray-200 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[82vh]"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <div className="flex items-center justify-between border-b border-gray-100 bg-brand-900 px-5 py-3.5 text-white">
                                <div>
                                    <p className="text-[11px] font-bold uppercase tracking-wider text-brand-200">
                                        All 16 Regions · {GHANA_NURSING_COLLEGES.length} Colleges
                                    </p>
                                    <h4 className="text-base font-extrabold !text-white">Select Your Nursing / Midwifery College</h4>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSchoolPickerOpen(false)}
                                    className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-bold text-white hover:bg-white/25"
                                >
                                    ✕
                                </button>
                            </div>
                            <div className="p-3.5 border-b border-gray-100 bg-slate-50">
                                <input
                                    type="text"
                                    value={schoolQuery}
                                    onChange={(e) => setSchoolQuery(e.target.value)}
                                    placeholder="Type college name or region (e.g. Berekum, Kumasi, Tamale, Ho)..."
                                    autoFocus
                                    className="w-full rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-sm text-gray-900 focus:border-brand-600 focus:outline-none"
                                />
                            </div>
                            <div className="flex-1 overflow-y-auto divide-y divide-gray-100">
                                {GHANA_NURSING_COLLEGES.filter((c) => {
                                    const q = schoolQuery.trim().toLowerCase()
                                    return !q || c.college.toLowerCase().includes(q) || c.region.toLowerCase().includes(q)
                                }).map((c) => {
                                    const active = c.college === selectedCampus
                                    return (
                                        <button
                                            key={c.college}
                                            type="button"
                                            onClick={() => {
                                                handleCampusChange(c.college)
                                                setSchoolPickerOpen(false)
                                            }}
                                            className={`w-full flex items-center justify-between px-4 py-3 text-left transition ${
                                                active ? "bg-brand-50 text-brand-900" : "hover:bg-gray-50 text-gray-900"
                                            }`}
                                        >
                                            <div>
                                                <div className="text-sm font-bold">{c.college}</div>
                                                <div className="text-xs text-gray-500">{c.region} Region · {c.activeCandidates} active students</div>
                                            </div>
                                            {active && (
                                                <span className="rounded-full bg-brand-700 px-2.5 py-0.5 text-[11px] font-bold text-white">
                                                    Selected
                                                </span>
                                            )}
                                        </button>
                                    )
                                })}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </section>
    )
}
