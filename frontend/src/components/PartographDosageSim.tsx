import { useState } from "react"

type LiquorCode = "C" | "I" | "M" | "B"

interface CalculationDrill {
    id: string
    category: "Paediatric Weight Dose" | "IV Drip Rate" | "Obstetric & Critical Infusion"
    title: string
    prompt: string
    unit: string
    expected: number
    tolerance: number
    steps: string[]
    traps: Array<{
        check: (ans: number) => boolean
        diagnosis: string
    }>
}

const CALCULATION_DRILLS: CalculationDrill[] = [
    {
        id: "paed-pcm",
        category: "Paediatric Weight Dose",
        title: "Paediatric Paracetamol Suspension",
        prompt: "A 14 kg child with malaria fever is prescribed Paracetamol 15 mg/kg stat. Ward stock is 120 mg/5 mL suspension. How many mL should you administer?",
        unit: "mL",
        expected: 8.75,
        tolerance: 0.1,
        steps: [
            "1. Total required dose = 14 kg × 15 mg/kg = 210 mg.",
            "2. Stock concentration = 120 mg per 5 mL (24 mg/mL).",
            "3. Volume to administer = (210 mg ÷ 120 mg) × 5 mL = 8.75 mL.",
        ],
        traps: [
            { check: (a) => Math.abs(a - 210) < 0.5, diagnosis: "You calculated the milligram dose (210 mg) but stopped before converting to millilitres using the 120 mg/5 mL stock." },
            { check: (a) => Math.abs(a - 1.75) < 0.05, diagnosis: "You divided 210 mg by 120 mg (1.75) but forgot to multiply by the 5 mL stock volume." },
        ],
    },
    {
        id: "iv-macro-ns",
        category: "IV Drip Rate",
        title: "Adult Rehydration Macrodrip Rate",
        prompt: "Infuse 1,000 mL of 0.9% Normal Saline over 8 hours using a standard adult giving set (20 drops/mL). Calculate the flow rate in drops/minute.",
        unit: "gtt/min",
        expected: 42,
        tolerance: 1,
        steps: [
            "1. Formula: (Volume in mL × Drop Factor) ÷ (Time in hours × 60 minutes).",
            "2. Numerator = 1,000 mL × 20 gtt/mL = 20,000 drops.",
            "3. Denominator = 8 hours × 60 min = 480 min -> 20,000 ÷ 480 = 41.67 ≈ 42 gtt/min.",
        ],
        traps: [
            { check: (a) => Math.abs(a - 125) <= 2, diagnosis: "125 is the hourly rate in mL/hr (1,000 ÷ 8), not drops/min. Multiply by 20 gtt/mL and divide by 60 minutes." },
            { check: (a) => Math.abs(a - 31) <= 2, diagnosis: "You used a 15 gtt/mL blood/macro factor instead of the prescribed 20 gtt/mL set." },
            { check: (a) => Math.abs(a - 2500) <= 50, diagnosis: "You multiplied 1,000 × 20 ÷ 8 but forgot to divide by 60 to convert hours into minutes." },
        ],
    },
    {
        id: "iv-micro-paed",
        category: "IV Drip Rate",
        title: "Paediatric Burette Microdrip Infusion",
        prompt: "A dehydrated toddler requires 240 mL of Ringers Lactate over 4 hours via a paediatric burette (60 microdrops/mL). Calculate the rate in drops/minute.",
        unit: "gtt/min",
        expected: 60,
        tolerance: 1,
        steps: [
            "1. Formula: (240 mL × 60 gtt/mL) ÷ (4 hours × 60 min).",
            "2. Notice that with a 60 gtt/mL microdrip set, drops/min equals mL/hr.",
            "3. 240 mL ÷ 4 hours = 60 gtt/min.",
        ],
        traps: [
            { check: (a) => Math.abs(a - 20) <= 1, diagnosis: "You used a 20 gtt/mL adult macrodrip set instead of the 60 gtt/mL paediatric microdrip burette." },
            { check: (a) => Math.abs(a - 3600) <= 50, diagnosis: "You multiplied by 60 microdrops/mL without dividing by 60 minutes/hour." },
        ],
    },
    {
        id: "mgso4-pritchard",
        category: "Obstetric & Critical Infusion",
        title: "Pritchard MgSO4 20% IV Bolus Dilution",
        prompt: "To prepare the 4 g IV loading dose of Magnesium Sulfate as a 20% solution from 50% MgSO4 ampoules (5 g/10 mL), how many mL of 50% MgSO4 do you draw up before adding 12 mL sterile water?",
        unit: "mL",
        expected: 8,
        tolerance: 0.1,
        steps: [
            "1. Stock strength: 50% MgSO4 contains 50 g in 100 mL = 0.5 g/mL (5 g in 10 mL).",
            "2. Required IV loading dose = 4 g -> 4 g ÷ 0.5 g/mL = 8 mL of 50% MgSO4.",
            "3. Diluting 8 mL of 50% MgSO4 with 12 mL sterile water yields 4 g in 20 mL (20% solution).",
        ],
        traps: [
            { check: (a) => Math.abs(a - 10) < 0.2, diagnosis: "10 mL of 50% MgSO4 equals 5 g (used for each deep IM buttock injection), whereas the IV bolus requires 4 g (8 mL)." },
            { check: (a) => Math.abs(a - 20) < 0.2, diagnosis: "20 mL is the final diluted volume (8 mL MgSO4 + 12 mL sterile water), not the volume of 50% MgSO4 drawn." },
        ],
    },
    {
        id: "ceftriaxone-iv",
        category: "Paediatric Weight Dose",
        title: "Paediatric IV Ceftriaxone Single Dose",
        prompt: "A 16 kg child with bacterial meningitis is prescribed IV Ceftriaxone 100 mg/kg/day in 2 divided doses (12-hourly). Reconstituted vial concentration is 100 mg/mL. How many mL is given per single dose?",
        unit: "mL",
        expected: 8,
        tolerance: 0.1,
        steps: [
            "1. Total daily dose = 16 kg × 100 mg/kg/day = 1,600 mg/day.",
            "2. Single 12-hourly dose = 1,600 mg ÷ 2 = 800 mg per dose.",
            "3. Volume at 100 mg/mL = 800 mg ÷ 100 mg/mL = 8 mL.",
        ],
        traps: [
            { check: (a) => Math.abs(a - 16) < 0.2, diagnosis: "16 mL is the full 24-hour total daily dose (1,600 mg); divide by 2 for the single 12-hourly dose (8 mL)." },
            { check: (a) => Math.abs(a - 800) < 5, diagnosis: "800 mg is the single dose in milligrams; divide by the 100 mg/mL concentration to get 8 mL." },
        ],
    },
    {
        id: "dka-insulin",
        category: "Obstetric & Critical Infusion",
        title: "DKA Regular Insulin Infusion Rate",
        prompt: "A 65 kg adult in Diabetic Ketoacidosis is ordered IV Regular Insulin at 0.1 units/kg/hr. Standard syringe pump dilution is 50 units Regular Insulin in 50 mL 0.9% Normal Saline (1 unit/mL). Set the infusion pump rate in mL/hr.",
        unit: "mL/hr",
        expected: 6.5,
        tolerance: 0.1,
        steps: [
            "1. Required hourly insulin dose = 65 kg × 0.1 units/kg/hr = 6.5 units/hr.",
            "2. Dilution concentration = 50 units ÷ 50 mL = 1 unit/mL.",
            "3. Pump rate = 6.5 units/hr ÷ 1 unit/mL = 6.5 mL/hr.",
        ],
        traps: [
            { check: (a) => Math.abs(a - 65) < 0.5, diagnosis: "Decimal-shift error (10x overdose): 0.1 units/kg/hr × 65 kg = 6.5 units/hr, not 65." },
        ],
    },
]

export default function PartographDosageSim() {
    // WHO Partograph active labour state
    const [hoursElapsed, setHoursElapsed] = useState<number>(3)
    const [cervixCm, setCervixCm] = useState<number>(5)
    const [fhr, setFhr] = useState<number>(138)
    const [liquor, setLiquor] = useState<LiquorCode>("C")
    const [contractions, setContractions] = useState<number>(3)

    // Interactive Calculators state
    const [volumeMl, setVolumeMl] = useState<number>(500)
    const [durationHr, setDurationHr] = useState<number>(8)
    const [dropFactor, setDropFactor] = useState<15 | 20 | 60>(20)
    const [weightKg, setWeightKg] = useState<number>(12)
    const [doseMgPerKg, setDoseMgPerKg] = useState<number>(3)
    const [stockMgPerMl, setStockMgPerMl] = useState<number>(10)

    // Mastery Lab & Automated Mistake Detector state
    const [drillIndex, setDrillIndex] = useState<number>(0)
    const [studentInput, setStudentInput] = useState<string>("")
    const [checkedResult, setCheckedResult] = useState<{
        correct: boolean
        message: string
    } | null>(null)
    const [solvedIds, setSolvedIds] = useState<Record<string, boolean>>({})

    const alertTargetCm = Math.min(10, 4 + hoursElapsed)
    const actionTargetCm = Math.min(10, 4 + Math.max(0, hoursElapsed - 4))
    const crossedAlert = cervixCm < alertTargetCm
    const crossedAction = cervixCm < actionTargetCm
    const fhrAbnormal = fhr < 110 || fhr > 160

    let triageTitle = "Normal Active-Phase Progress"
    let triageTone = "border-emerald-300 bg-emerald-50 text-emerald-950"
    let triageGuidance =
        "Dilatation is progressing at or above the Alert Line with reassuring FHR (110–160 bpm). Plot cervical dilatation every 4 hours and FHR/contractions every 30 minutes."

    if (crossedAction || fhrAbnormal || liquor === "B") {
        triageTitle = "Urgent Obstetric Escalation / Referral"
        triageTone = "border-rose-300 bg-rose-50 text-rose-950"
        triageGuidance =
            "Danger/Action threshold reached or fetal distress/bleeding detected. Rule out obstructed labour or placental/cord complication, secure IV access, prepare resuscitation equipment, and arrange urgent medical review or referral."
    } else if (crossedAlert || liquor === "M") {
        triageTitle = "Alert Line Crossed — Intensive Monitoring"
        triageTone = "border-amber-300 bg-amber-50 text-amber-950"
        triageGuidance =
            "Progress is slower than 1 cm/hr or meconium-stained liquor is present. Reassess contractions, membranes, and fetal heart closely and verify readiness for timely obstetric intervention."
    }

    const mlPerHour = durationHr > 0 ? volumeMl / durationHr : 0
    const gttPerMin = durationHr > 0 ? Math.round((volumeMl * dropFactor) / (durationHr * 60)) : 0
    const totalDoseMg = Number((weightKg * doseMgPerKg).toFixed(2))
    const volumeToDrawMl = stockMgPerMl > 0 ? Number((totalDoseMg / stockMgPerMl).toFixed(2)) : 0

    const currentDrill = CALCULATION_DRILLS[drillIndex]

    function selectDrill(idx: number) {
        setDrillIndex(idx)
        setStudentInput("")
        setCheckedResult(null)
    }

    function evaluateCalculation() {
        const val = Number(studentInput)
        if (!studentInput.trim() || Number.isNaN(val)) {
            setCheckedResult({
                correct: false,
                message: "Enter a numeric answer first so the Mistake Detector can check your step-by-step math.",
            })
            return
        }

        if (Math.abs(val - currentDrill.expected) <= currentDrill.tolerance) {
            setSolvedIds((prev) => ({ ...prev, [currentDrill.id]: true }))
            setCheckedResult({
                correct: true,
                message: `Exact Clinical Match (${currentDrill.expected} ${currentDrill.unit}). Zero unit or decimal errors detected.`,
            })
            return
        }

        const matchedTrap = currentDrill.traps.find((t) => t.check(val))
        if (matchedTrap) {
            setCheckedResult({
                correct: false,
                message: `Mistake Detected: ${matchedTrap.diagnosis}`,
            })
            return
        }

        if (Math.abs(val * 10 - currentDrill.expected) <= currentDrill.tolerance || Math.abs(val / 10 - currentDrill.expected) <= currentDrill.tolerance) {
            setCheckedResult({
                correct: false,
                message: `Decimal-Point Shift Detected: Your answer (${val}) is off by a factor of 10 from ${currentDrill.expected} ${currentDrill.unit}. Recheck your unit conversion.`,
            })
            return
        }

        setCheckedResult({
            correct: false,
            message: `Entered ${val} ${currentDrill.unit}; expected ${currentDrill.expected} ${currentDrill.unit}. Review the 3-step formula below to see where the calculation diverged.`,
        })
    }

    return (
        <div className="space-y-6">
            {/* 1. Drug & IV Infusion Mastery Lab with Automated Mistake Detector */}
            <div className="rounded-2xl border border-teal-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3.5">
                    <div>
                        <span className="inline-block rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-teal-800">
                            N&amp;MC Dosage &amp; IV Lab • Automated Mistake Detector
                        </span>
                        <h3 className="mt-1 text-base sm:text-lg font-black text-gray-900">
                            1. Step-by-Step Ward Calculation Mastery Trainer
                        </h3>
                        <p className="text-sm text-gray-600">
                            Solve Ghanaian hospital dosage and IV drip problems—our analyzer pinpoints unit, drop-factor, or decimal errors automatically.
                        </p>
                    </div>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-extrabold text-emerald-800">
                        Mastered: {Object.keys(solvedIds).length}/{CALCULATION_DRILLS.length}
                    </span>
                </div>

                {/* Drill Pills */}
                <div className="flex flex-wrap gap-2">
                    {CALCULATION_DRILLS.map((d, idx) => (
                        <button
                            key={d.id}
                            type="button"
                            onClick={() => selectDrill(idx)}
                            className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition ${
                                idx === drillIndex
                                    ? "border-teal-700 bg-teal-700 text-white"
                                    : solvedIds[d.id]
                                    ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                                    : "border-gray-200 bg-slate-50 text-gray-700 hover:bg-gray-100"
                            }`}
                        >
                            {solvedIds[d.id] ? "✓ " : ""}{d.title}
                        </button>
                    ))}
                </div>

                {/* Active Calculation Case */}
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 sm:p-5 space-y-4">
                    <div className="space-y-1">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-700">
                            {currentDrill.category}
                        </span>
                        <p className="text-sm sm:text-base font-bold text-slate-900 leading-relaxed">
                            {currentDrill.prompt}
                        </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-3">
                        <div className="flex items-center gap-2">
                            <input
                                type="number"
                                step="any"
                                value={studentInput}
                                onChange={(e) => setStudentInput(e.target.value)}
                                onKeyDown={(e) => e.key === "Enter" && evaluateCalculation()}
                                placeholder={`Enter value (${currentDrill.unit})`}
                                className="w-44 rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-sm font-bold text-gray-900 focus:border-teal-600 focus:outline-none"
                            />
                            <span className="text-xs font-extrabold text-slate-600">{currentDrill.unit}</span>
                        </div>
                        <button
                            type="button"
                            onClick={evaluateCalculation}
                            className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2.5 text-xs sm:text-sm font-bold text-white shadow-2xs"
                        >
                            Check Step-by-Step
                        </button>
                        {drillIndex + 1 < CALCULATION_DRILLS.length && (
                            <button
                                type="button"
                                onClick={() => selectDrill(drillIndex + 1)}
                                className="rounded-xl border border-gray-300 bg-white px-3.5 py-2.5 text-xs font-bold text-gray-700 hover:bg-gray-50"
                            >
                                Next Case
                            </button>
                        )}
                    </div>

                    {checkedResult && (
                        <div
                            className={`rounded-xl border p-4 space-y-2.5 ${
                                checkedResult.correct
                                    ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                                    : "border-amber-300 bg-amber-50 text-amber-950"
                            }`}
                        >
                            <div className="text-xs sm:text-sm font-extrabold">{checkedResult.message}</div>
                            <div className="rounded-lg bg-white/80 p-3 text-xs font-mono text-slate-800 space-y-1">
                                {currentDrill.steps.map((st) => (
                                    <div key={st}>{st}</div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            {/* 2. Interactive WHO Partograph Active Labour Plotter */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                    <div>
                        <h3 className="text-base sm:text-lg font-black text-gray-900">
                            2. Interactive WHO Partograph Active Labour Plotter
                        </h3>
                        <p className="text-sm text-gray-600">
                            Adjust cervical dilatation, time, and fetal heart rate to test Alert Line and Action Line thresholds.
                        </p>
                    </div>
                    <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700">
                        Contractions: {contractions}/10 min • Liquor: {liquor}
                    </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
                    <label className="space-y-1 rounded-xl border border-gray-200 bg-slate-50 p-3">
                        <span className="font-bold text-gray-700">Active Hours ({hoursElapsed}h)</span>
                        <input
                            type="range"
                            min={0}
                            max={10}
                            value={hoursElapsed}
                            onChange={(e) => setHoursElapsed(Number(e.target.value))}
                            className="w-full accent-teal-700"
                        />
                    </label>
                    <label className="space-y-1 rounded-xl border border-gray-200 bg-slate-50 p-3">
                        <span className="font-bold text-gray-700">Cervix ({cervixCm} cm)</span>
                        <input
                            type="range"
                            min={4}
                            max={10}
                            value={cervixCm}
                            onChange={(e) => setCervixCm(Number(e.target.value))}
                            className="w-full accent-teal-700"
                        />
                    </label>
                    <label className="space-y-1 rounded-xl border border-gray-200 bg-slate-50 p-3">
                        <span className="font-bold text-gray-700">FHR ({fhr} bpm)</span>
                        <input
                            type="range"
                            min={90}
                            max={180}
                            value={fhr}
                            onChange={(e) => setFhr(Number(e.target.value))}
                            className="w-full accent-teal-700"
                        />
                    </label>
                    <label className="space-y-1 rounded-xl border border-gray-200 bg-slate-50 p-3">
                        <span className="font-bold text-gray-700">Contractions /10m</span>
                        <select
                            value={contractions}
                            onChange={(e) => setContractions(Number(e.target.value))}
                            className="w-full rounded-lg border border-gray-300 bg-white px-2 py-1 font-semibold"
                        >
                            {[1, 2, 3, 4, 5].map((n) => (
                                <option key={n} value={n}>{n} in 10 min</option>
                            ))}
                        </select>
                    </label>
                    <label className="space-y-1 rounded-xl border border-gray-200 bg-slate-50 p-3">
                        <span className="font-bold text-gray-700">Liquor Status</span>
                        <select
                            value={liquor}
                            onChange={(e) => setLiquor(e.target.value as LiquorCode)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-2 py-1 font-semibold"
                        >
                            <option value="C">C — Clear</option>
                            <option value="I">I — Intact</option>
                            <option value="M">M — Meconium</option>
                            <option value="B">B — Blood-stained</option>
                        </select>
                    </label>
                </div>

                {/* Partograph SVG Grid */}
                <div className="overflow-x-auto rounded-xl border border-gray-200 bg-slate-50 p-3">
                    <svg viewBox="0 0 540 190" className="w-full max-w-2xl mx-auto">
                        {[4, 5, 6, 7, 8, 9, 10].map((cm) => {
                            const y = 160 - (cm - 4) * 20
                            return (
                                <g key={cm}>
                                    <line x1="60" y1={y} x2="510" y2={y} stroke="#cbd5e1" strokeWidth="1" />
                                    <text x="48" y={y + 4} textAnchor="end" fontSize="10" fill="#475569">
                                        {cm}cm
                                    </text>
                                </g>
                            )
                        })}
                        {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((hr) => {
                            const x = 60 + hr * 45
                            return (
                                <g key={hr}>
                                    <line x1={x} y1="40" x2={x} y2="160" stroke="#e2e8f0" strokeWidth="1" />
                                    <text x={x} y="176" textAnchor="middle" fontSize="10" fill="#475569">
                                        {hr}h
                                    </text>
                                </g>
                            )
                        })}
                        <line x1="60" y1="160" x2="330" y2="40" stroke="#d97706" strokeWidth="2.5" />
                        <text x="190" y="34" fontSize="10" fontWeight="700" fill="#b45309">Alert Line (1 cm/hr)</text>
                        <line x1="240" y1="160" x2="510" y2="40" stroke="#dc2626" strokeWidth="2.5" strokeDasharray="5 3" />
                        <text x="338" y="34" fontSize="10" fontWeight="700" fill="#b91c1c">Action Line (+4h)</text>

                        {(() => {
                            const px = 60 + hoursElapsed * 45
                            const py = 160 - Math.max(0, cervixCm - 4) * 20
                            return (
                                <g>
                                    <circle cx={px} cy={py} r="11" fill="#0f766e" opacity="0.16" />
                                    <text x={px} y={py + 4} textAnchor="middle" fontSize="13" fontWeight="800" fill="#0f766e">
                                        X
                                    </text>
                                </g>
                            )
                        })()}
                    </svg>
                </div>

                {/* Decision Banner */}
                <div className={`rounded-xl border p-4 space-y-1 ${triageTone}`}>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-black uppercase tracking-wide">
                        <span>{triageTitle}</span>
                        <span>Alert Target: {alertTargetCm} cm • Action Target: {actionTargetCm} cm</span>
                    </div>
                    <p className="text-sm sm:text-base leading-relaxed">{triageGuidance}</p>
                </div>
            </div>

            {/* 3. Two-Column Drug Calculation Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
                    <div className="border-b border-gray-100 pb-3">
                        <h3 className="text-base font-black text-gray-900">3. IV Drip Rate Calculator</h3>
                        <p className="text-sm text-gray-600 mt-0.5">
                            Compute exact drops per minute (gtt/min) and hourly infusion rate (mL/hr).
                        </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-xs">
                        <label className="space-y-1">
                            <span className="font-bold text-gray-700">Volume (mL)</span>
                            <input
                                type="number"
                                min={1}
                                value={volumeMl}
                                onChange={(e) => setVolumeMl(Math.max(1, Number(e.target.value)))}
                                className="w-full rounded-xl border border-gray-300 px-3 py-2 font-semibold"
                            />
                        </label>
                        <label className="space-y-1">
                            <span className="font-bold text-gray-700">Duration (hr)</span>
                            <input
                                type="number"
                                min={0.5}
                                step={0.5}
                                value={durationHr}
                                onChange={(e) => setDurationHr(Math.max(0.5, Number(e.target.value)))}
                                className="w-full rounded-xl border border-gray-300 px-3 py-2 font-semibold"
                            />
                        </label>
                        <label className="space-y-1">
                            <span className="font-bold text-gray-700">Drop Set</span>
                            <select
                                value={dropFactor}
                                onChange={(e) => setDropFactor(Number(e.target.value) as 15 | 20 | 60)}
                                className="w-full rounded-xl border border-gray-300 bg-white px-2.5 py-2 font-semibold"
                            >
                                <option value={15}>15 gtt/mL</option>
                                <option value={20}>20 gtt/mL</option>
                                <option value={60}>60 gtt/mL</option>
                            </select>
                        </label>
                    </div>

                    <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-4 space-y-1">
                        <div className="text-lg font-black text-brand-900">
                            {gttPerMin} gtt/min <span className="text-sm font-semibold text-brand-700">({mlPerHour.toFixed(1)} mL/hr)</span>
                        </div>
                        <div className="text-xs font-mono text-gray-700">
                            ({volumeMl} mL × {dropFactor} gtt/mL) ÷ ({durationHr} hr × 60 min) = {gttPerMin} gtt/min
                        </div>
                    </div>
                </div>

                <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
                    <div className="border-b border-gray-100 pb-3">
                        <h3 className="text-base font-black text-gray-900">4. Paediatric Weight Dose &amp; Vial Draw</h3>
                        <p className="text-sm text-gray-600 mt-0.5">
                            Calculate ordered milligram dose and exact syringe volume to draw up.
                        </p>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-xs">
                        <label className="space-y-1">
                            <span className="font-bold text-gray-700">Weight (kg)</span>
                            <input
                                type="number"
                                min={0.5}
                                step={0.5}
                                value={weightKg}
                                onChange={(e) => setWeightKg(Math.max(0.5, Number(e.target.value)))}
                                className="w-full rounded-xl border border-gray-300 px-3 py-2 font-semibold"
                            />
                        </label>
                        <label className="space-y-1">
                            <span className="font-bold text-gray-700">Order (mg/kg)</span>
                            <input
                                type="number"
                                min={0.1}
                                step={0.1}
                                value={doseMgPerKg}
                                onChange={(e) => setDoseMgPerKg(Math.max(0.1, Number(e.target.value)))}
                                className="w-full rounded-xl border border-gray-300 px-3 py-2 font-semibold"
                            />
                        </label>
                        <label className="space-y-1">
                            <span className="font-bold text-gray-700">Stock (mg/mL)</span>
                            <input
                                type="number"
                                min={0.5}
                                step={0.5}
                                value={stockMgPerMl}
                                onChange={(e) => setStockMgPerMl(Math.max(0.5, Number(e.target.value)))}
                                className="w-full rounded-xl border border-gray-300 px-3 py-2 font-semibold"
                            />
                        </label>
                    </div>

                    <div className="rounded-xl border border-brand-200 bg-brand-50/60 p-4 space-y-1">
                        <div className="text-lg font-black text-brand-900">
                            {totalDoseMg} mg <span className="text-sm font-semibold text-brand-700">→ Draw {volumeToDrawMl} mL</span>
                        </div>
                        <div className="text-xs font-mono text-gray-700">
                            ({weightKg} kg × {doseMgPerKg} mg/kg) = {totalDoseMg} mg ÷ {stockMgPerMl} mg/mL = {volumeToDrawMl} mL
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
