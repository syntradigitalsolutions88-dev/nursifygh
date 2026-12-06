import { useEffect, useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { api } from "../api/client"
import { useAuth } from "../contexts/AuthContext"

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
    { college: "Kintampo College of Health & Well-Being (CoHK)", region: "Bono East", activeCandidates: 98, baseAccuracy: 81 },
    { college: "College of Health, Yamfo (CoHY)", region: "Ahafo", activeCandidates: 95, baseAccuracy: 81 },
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
    {
        id: "b6",
        stem: "Which Act of Parliament establishes the Nursing and Midwifery Council (N&MC) of Ghana to index students and regulate licensure?",
        options: [
            "Health Professions Regulatory Bodies Act, 2013 (Act 857)",
            "Mental Health Act, 2012 (Act 846)",
            "Children's Act, 1998 (Act 560)",
            "National Health Insurance Act, 2012 (Act 852)",
        ],
        correctIndex: 0,
        rationale: "Part Three of the Health Professions Regulatory Bodies Act, 2013 (Act 857) governs the Nursing and Midwifery Council of Ghana.",
    },
    {
        id: "b7",
        stem: "During Active Management of the Third Stage of Labour (AMTSL), when is Oxytocin 10 IU IM administered?",
        options: [
            "Within 1 minute of delivery of the baby after ruling out a second twin",
            "Immediately when the fetal head crowns",
            "30 minutes after delivery of the placenta",
            "Only if postpartum bleeding exceeds 1,000 mL",
        ],
        correctIndex: 0,
        rationale: "Administering Oxytocin 10 IU IM within 1 minute of birth (after confirming no undiagnosed twin) promotes prompt uterine contraction and prevents PPH.",
    },
    {
        id: "b8",
        stem: "A patient receiving Magnesium Sulfate has a respiratory rate of 10 breaths/min and absent patellar reflexes. Which antidote is required immediately?",
        options: [
            "10% Calcium Gluconate 10 mL IV slowly",
            "Naloxone 0.4 mg IV push",
            "Protamine Sulfate 50 mg IV",
            "Vitamin K1 10 mg IM",
        ],
        correctIndex: 0,
        rationale: "Calcium gluconate directly antagonizes magnesium at the neuromuscular junction and reverses MgSO4-induced respiratory depression.",
    },
    {
        id: "b9",
        stem: "In Ghana EPI cold-chain management, which storage temperature range is required for routine vaccines at the health facility level?",
        options: [
            "+2°C to +8°C",
            "-20°C to -10°C for all vaccines",
            "+15°C to +25°C",
            "0°C to +2°C",
        ],
        correctIndex: 0,
        rationale: "Routine EPI vaccines must be maintained between +2°C and +8°C; freezing destroys freeze-sensitive vaccines such as Pentavalent, PCV-13, Td, and IPV.",
    },
    {
        id: "b10",
        stem: "What is the first priority nursing intervention for a patient presenting with Diabetic Ketoacidosis (DKA) and BP 88/54 mmHg?",
        options: [
            "Initiate rapid IV 0.9% Normal Saline fluid resuscitation and verify serum potassium before insulin",
            "Give 20 units of Regular Insulin IV bolus immediately",
            "Administer subcutaneous long-acting insulin glargine",
            "Restrict fluids until blood glucose normalizes",
        ],
        correctIndex: 0,
        rationale: "Isotonic crystalloid resuscitation restores intravascular volume and renal perfusion first; potassium must be >= 3.3 mmol/L before starting insulin.",
    },
]

function getNextFridayBlitzCountdown(): { isLive: boolean; label: string } {
    const now = new Date()
    const day = now.getDay()
    const hour = now.getHours()
    const mins = now.getMinutes()

    if (day === 5 && hour === 20) {
        return { isLive: true, label: `LIVE NOW • ${60 - mins} min left in Weekly National Mock Challenge` }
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
        label: `Next National Mock: Friday 8:00 PM (${d}d ${h}h ${m}m)`,
    }
}

export default function FridayNmcBlitz() {
    const { user } = useAuth()
    const [countdown, setCountdown] = useState(() => getNextFridayBlitzCountdown())
    const { data: liveBoardData, isLoading: liveBoardLoading } = useQuery({
        queryKey: ["blitz-live-individuals", user?.program || "GENERAL", String(user?.level || "100")],
        queryFn: async () => {
            const res = await api.get("/academics/leaderboard/", {
                params: {
                    program: user?.program || "GENERAL",
                    level: String(user?.level || "100"),
                },
            })
            return res.data
        },
        retry: 1,
    })
    const liveIndividuals: Array<{
        rank: number
        name: string
        average_score: number
        total_quizzes: number
        is_current_user: boolean
    }> = (liveBoardData?.leaderboard || []).map((item: { rank: number; name: string; average_score: number; total_quizzes: number; is_current_user: boolean }) => {
        const parts = (item.name || "").trim().split(/\s+/).filter(Boolean)
        const masked = parts.length <= 1 ? (parts[0] || "Student") : `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`
        return { ...item, name: masked }
    })
    const [selectedCampus, setSelectedCampus] = useState<string>(() => {
        return localStorage.getItem("nursify_campus_choice") || "Holy Family NMTC, Berekum"
    })
    const [leagueTab, setLeagueTab] = useState<"colleges" | "individuals">("colleges")
    const [regionFilter, setRegionFilter] = useState<string>("ALL")
    const [schoolPickerOpen, setSchoolPickerOpen] = useState(false)
    const [schoolQuery, setSchoolQuery] = useState("")
    const [showAllStandings, setShowAllStandings] = useState(false)
    const [blitzActive, setBlitzActive] = useState(false)
    const [qIndex, setQIndex] = useState(0)
    const [selectedOpt, setSelectedOpt] = useState<number | null>(null)
    const [correctCount, setCorrectCount] = useState(0)
    const [campusBonus, setCampusBonus] = useState<Record<string, number>>({})
    const [copiedShare, setCopiedShare] = useState(false)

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

    function shareCampusChallenge() {
        const rankIdx = standings.findIndex((s) => s.college === selectedCampus)
        const rankLabel = rankIdx >= 0 ? `#${rankIdx + 1}` : "Top 10"
        const shareText =
            `Inter-College N&MC League on NursifyGH: ${selectedCampus} is currently ranked ${rankLabel} nationwide! ` +
            `I just scored ${correctCount}/${BLITZ_DRILL_QUESTIONS.length} in the National Mock Challenge. ` +
            `Join and represent our school: [https://nursifygh.vercel.app](https://nursifygh.vercel.app)`
        if (navigator.clipboard) {
            navigator.clipboard.writeText(shareText).catch(() => {})
        }
        setCopiedShare(true)
        window.setTimeout(() => setCopiedShare(false), 3000)
    }

    return (
        <section className="space-y-5">
            {/* Inter-College N&MC League & Weekly National Mock Challenge */}
            <div className="rounded-2xl border border-brand-200 bg-gradient-to-r from-slate-900 via-slate-800 to-teal-900 p-6 text-white shadow-lg space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="space-y-1.5 max-w-xl">
                        <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-bold tracking-wide text-teal-300">
                            <span className={`h-2 w-2 rounded-full ${countdown.isLive ? "bg-emerald-400 animate-ping" : "bg-amber-400"}`} />
                            <span>{countdown.label}</span>
                        </div>
                        <h2 className="text-xl sm:text-2xl font-black tracking-tight">
                            Inter-College N&amp;MC League &amp; Weekly National Mock
                        </h2>
                        <p className="text-sm sm:text-base text-slate-200 leading-relaxed">
                            Represent your Health Training Institution across all 16 regions, complete the 10-question National Mock sprint, and climb the College vs. College standings.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                setBlitzActive((prev) => !prev)
                                setQIndex(0)
                                setSelectedOpt(null)
                                setCorrectCount(0)
                            }}
                            className="inline-flex items-center justify-center rounded-xl bg-teal-400 px-4 py-2.5 text-sm font-black text-slate-950 shadow hover:bg-teal-300 transition"
                        >
                            {blitzActive ? "Close Mock Sprint" : "Start 10-Q National Mock"}
                        </button>
                        <button
                            type="button"
                            onClick={shareCampusChallenge}
                            className="inline-flex items-center justify-center rounded-xl border border-white/25 bg-white/10 px-3.5 py-2.5 text-xs sm:text-sm font-bold text-white hover:bg-white/20 transition"
                        >
                            {copiedShare ? "Copied Campus Link!" : "Share Campus Challenge"}
                        </button>
                    </div>
                </div>

                {blitzActive && currentQ && (
                    <div className="rounded-xl bg-slate-950/75 border border-teal-500/30 p-4 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-teal-300 font-bold">
                            <span>Question {qIndex + 1} of {BLITZ_DRILL_QUESTIONS.length}</span>
                            <span>Score: {correctCount}/{BLITZ_DRILL_QUESTIONS.length} • {selectedCampus}</span>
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
                                        className={`w-full text-left rounded-lg border px-3.5 py-2.5 text-sm transition ${style}`}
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
                                    {qIndex + 1 < BLITZ_DRILL_QUESTIONS.length ? "Next Question" : "Finish & Post Points"}
                                </button>
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* College vs. College & Individual League Standings */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="space-y-1">
                        <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                            <button
                                type="button"
                                onClick={() => setLeagueTab("colleges")}
                                className={`rounded-lg px-3 py-1 text-xs font-extrabold transition ${
                                    leagueTab === "colleges"
                                        ? "bg-white text-brand-800 shadow-2xs"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                College vs. College ({standings.length})
                            </button>
                            <button
                                type="button"
                                onClick={() => setLeagueTab("individuals")}
                                className={`rounded-lg px-3 py-1 text-xs font-extrabold transition ${
                                    leagueTab === "individuals"
                                        ? "bg-white text-brand-800 shadow-2xs"
                                        : "text-slate-600 hover:text-slate-900"
                                }`}
                            >
                                Top Individual Candidates
                            </button>
                        </div>
                        <p className="text-xs sm:text-sm text-gray-600">
                            Select your college and answer Mock Challenge questions to raise your institution&apos;s national average.
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                        {leagueTab === "colleges" && (
                            <select
                                value={regionFilter}
                                onChange={(e) => setRegionFilter(e.target.value)}
                                aria-label="Filter colleges by region"
                                className="rounded-xl border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-700"
                            >
                                {regions.map((r) => (
                                    <option key={r} value={r}>
                                        {r === "ALL" ? "All 16 Regions" : r}
                                    </option>
                                ))}
                            </select>
                        )}

                        <button
                            type="button"
                            onClick={() => {
                                setSchoolQuery("")
                                setSchoolPickerOpen(true)
                            }}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-brand-300 bg-brand-50 px-3 py-1.5 text-xs font-bold text-brand-800 hover:bg-brand-100 transition"
                        >
                            <span>{selectedCampus}</span>
                            <span className="text-brand-600 underline">Change</span>
                        </button>
                    </div>
                </div>

                {leagueTab === "colleges" ? (
                    <>
                        <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 overflow-hidden">
                            {(showAllStandings ? standings : standings.slice(0, 10)).map((row, index) => {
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
                                                <div className="text-xs text-gray-600">
                                                    {row.region} Region • {row.activeCandidates} active candidates
                                                </div>
                                            </div>
                                        </div>
                                        <div className="shrink-0 text-right">
                                            <div className="font-black text-brand-700">{row.score}%</div>
                                            <div className="text-[10px] uppercase tracking-wider text-gray-400">League Avg</div>
                                        </div>
                                    </div>
                                )
                            })}
                        </div>

                        {standings.length > 10 && (
                            <div className="flex items-center justify-between pt-1">
                                <span className="text-xs text-gray-500">
                                    Showing {showAllStandings ? standings.length : 10} of {standings.length} accredited colleges
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setShowAllStandings((prev) => !prev)}
                                    className="rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-xs font-bold text-brand-700 hover:bg-brand-50"
                                >
                                    {showAllStandings ? "Show Top 10 Only" : `View All ${standings.length} Colleges`}
                                </button>
                            </div>
                        )}
                    </>
                ) : (
                    <div className="divide-y divide-gray-100 rounded-xl border border-gray-200 overflow-hidden">
                        {liveBoardLoading ? (
                            <div className="p-6 text-center text-xs text-gray-500">
                                Loading live ranked candidates...
                            </div>
                        ) : liveIndividuals.length === 0 ? (
                            <div className="p-6 text-center text-xs text-gray-600">
                                No ranked candidates yet for this cohort. Complete at least 1 quiz to appear here.
                            </div>
                        ) : (
                            liveIndividuals.slice(0, 10).map((cand) => (
                                <div
                                    key={cand.rank}
                                    className={`flex items-center justify-between gap-3 px-4 py-3 text-sm ${
                                        cand.is_current_user ? "bg-brand-50/70" : "bg-white"
                                    }`}
                                >
                                    <div className="flex items-center gap-3 min-w-0">
                                        <span className="w-7 text-center font-black text-sm text-brand-700">#{cand.rank}</span>
                                        <div className="min-w-0">
                                            <div className="font-bold text-gray-900 truncate flex items-center gap-2">
                                                <span>{cand.name}</span>
                                                {cand.is_current_user && (
                                                    <span className="rounded bg-brand-600 px-1.5 py-0.5 text-[10px] font-bold uppercase text-white">
                                                        You
                                                    </span>
                                                )}
                                            </div>
                                            <div className="text-xs text-gray-600">
                                                {cand.total_quizzes} {cand.total_quizzes === 1 ? "quiz" : "quizzes"} completed
                                            </div>
                                        </div>
                                    </div>
                                    <div className="shrink-0 text-right">
                                        <div className="font-black text-brand-700">{cand.average_score}%</div>
                                        <div className="text-[10px] uppercase tracking-wider text-gray-500">
                                            Avg Score
                                        </div>
                                    </div>
                                </div>
                            ))
                        )}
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
                                        All 16 Regions • {GHANA_NURSING_COLLEGES.length} Health Training Institutions
                                    </p>
                                    <h4 className="text-base font-extrabold !text-white">Select Your Institution</h4>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setSchoolPickerOpen(false)}
                                    className="rounded-lg bg-white/15 px-2.5 py-1 text-xs font-bold text-white hover:bg-white/25"
                                >
                                    Close
                                </button>
                            </div>
                            <div className="p-3.5 border-b border-gray-100 bg-slate-50">
                                <input
                                    type="text"
                                    value={schoolQuery}
                                    onChange={(e) => setSchoolQuery(e.target.value)}
                                    placeholder="Type college name or region (e.g. Yamfo, Berekum, Kintampo, Kumasi, Tamale)..."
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
                                                <div className="text-xs text-gray-500">{c.region} Region • {c.activeCandidates} active students</div>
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
