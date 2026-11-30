import { useState } from "react"

type LiquorCode = "C" | "I" | "M" | "B"

export default function PartographDosageSim() {
    // WHO Partograph active labour state (starts at 4 cm, Alert Line = +1 cm/hr, Action Line = +4 hr offset)
    const [hoursElapsed, setHoursElapsed] = useState<number>(3)
    const [cervixCm, setCervixCm] = useState<number>(5)
    const [fhr, setFhr] = useState<number>(138)
    const [liquor, setLiquor] = useState<LiquorCode>("C")
    const [contractions, setContractions] = useState<number>(3)

    // IV Drip Rate & Paediatric Weight Dose state
    const [volumeMl, setVolumeMl] = useState<number>(500)
    const [durationHr, setDurationHr] = useState<number>(8)
    const [dropFactor, setDropFactor] = useState<15 | 20 | 60>(20)
    const [weightKg, setWeightKg] = useState<number>(12)
    const [doseMgPerKg, setDoseMgPerKg] = useState<number>(3)
    const [stockMgPerMl, setStockMgPerMl] = useState<number>(10)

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
    const totalDoseMg = +(weightKg * doseMgPerKg).toFixed(2)
    const volumeToDrawMl = stockMgPerMl > 0 ? +(totalDoseMg / stockMgPerMl).toFixed(2) : 0

    return (
        <div className="space-y-6">
            {/* Section Header */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <span className="inline-block rounded-full bg-brand-50 px-3 py-0.5 text-[11px] font-bold uppercase tracking-wider text-brand-700">
                            Clinical Calculation &amp; Monitoring Suite
                        </span>
                        <h2 className="mt-1 text-lg sm:text-xl font-black text-gray-900">
                            WHO Partograph, IV Infusion &amp; Paediatric Dosage Lab
                        </h2>
                    </div>
                    <div className="flex flex-wrap gap-2">
                        <button
                            type="button"
                            onClick={() => {
                                setHoursElapsed(2)
                                setCervixCm(6)
                                setFhr(140)
                                setLiquor("C")
                                setContractions(3)
                            }}
                            className="rounded-lg border border-gray-300 bg-gray-50 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-100"
                        >
                            Preset: Normal Labour
                        </button>
                        <button
                            type="button"
                            onClick={() => {
                                setHoursElapsed(5)
                                setCervixCm(5)
                                setFhr(168)
                                setLiquor("M")
                                setContractions(2)
                            }}
                            className="rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-800 hover:bg-rose-100"
                        >
                            Preset: Delayed + Tachycardia
                        </button>
                    </div>
                </div>
            </div>

            {/* 1. Structured WHO Partograph Card */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
                <div className="border-b border-gray-100 pb-3">
                    <h3 className="text-base font-black text-gray-900">1. Active-Phase Partograph Plotter</h3>
                    <p className="text-xs text-gray-500 mt-0.5">
                        Active phase begins at 4 cm cervical dilatation. Alert Line rises at 1 cm/hr; Action Line sits 4 hours to the right.
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                    <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3 space-y-1.5">
                        <div className="flex justify-between text-xs font-bold text-gray-800">
                            <span>Active Time</span>
                            <span>{hoursElapsed} hr</span>
                        </div>
                        <input
                            type="range"
                            min={0}
                            max={8}
                            value={hoursElapsed}
                            onChange={(e) => setHoursElapsed(Number(e.target.value))}
                            className="w-full accent-brand-600"
                        />
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3 space-y-1.5">
                        <div className="flex justify-between text-xs font-bold text-gray-800">
                            <span>Cervix</span>
                            <span>{cervixCm} cm</span>
                        </div>
                        <input
                            type="range"
                            min={4}
                            max={10}
                            value={cervixCm}
                            onChange={(e) => setCervixCm(Number(e.target.value))}
                            className="w-full accent-brand-600"
                        />
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3 space-y-1.5">
                        <div className="flex justify-between text-xs font-bold text-gray-800">
                            <span>Fetal HR</span>
                            <span>{fhr} bpm</span>
                        </div>
                        <input
                            type="range"
                            min={90}
                            max={185}
                            value={fhr}
                            onChange={(e) => setFhr(Number(e.target.value))}
                            className="w-full accent-brand-600"
                        />
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3 space-y-1.5">
                        <div className="flex justify-between text-xs font-bold text-gray-800">
                            <span>Contractions</span>
                            <span>{contractions}/10m</span>
                        </div>
                        <input
                            type="range"
                            min={1}
                            max={5}
                            value={contractions}
                            onChange={(e) => setContractions(Number(e.target.value))}
                            className="w-full accent-brand-600"
                        />
                    </div>

                    <div className="rounded-xl border border-gray-200 bg-gray-50/70 p-3 space-y-1.5">
                        <label htmlFor="liquor-select" className="block text-xs font-bold text-gray-800">
                            Amniotic Liquor
                        </label>
                        <select
                            id="liquor-select"
                            value={liquor}
                            onChange={(e) => setLiquor(e.target.value as LiquorCode)}
                            className="w-full rounded-lg border border-gray-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-gray-800"
                        >
                            <option value="C">C — Clear</option>
                            <option value="I">I — Intact membranes</option>
                            <option value="M">M — Meconium-stained</option>
                            <option value="B">B — Blood-stained</option>
                        </select>
                    </div>
                </div>

                {/* SVG Partograph Visual */}
                <div className="rounded-xl border border-gray-200 bg-slate-50 p-3">
                    <svg viewBox="0 0 440 190" className="w-full h-auto rounded-lg bg-white border border-gray-200">
                        {[0, 1, 2, 3, 4, 5, 6].map((cm) => {
                            const y = 160 - cm * 20
                            return (
                                <g key={cm}>
                                    <line x1="48" y1={y} x2="415" y2={y} stroke="#e5e7eb" strokeWidth="1" />
                                    <text x="12" y={y + 4} fontSize="10" fill="#4b5563">{4 + cm} cm</text>
                                </g>
                            )
                        })}
                        <line x1="60" y1="160" x2="240" y2="40" stroke="#16a34a" strokeWidth="2.4" />
                        <text x="176" y="34" fontSize="10" fontWeight="700" fill="#15803d">Alert Line</text>

                        <line x1="240" y1="160" x2="415" y2="43" stroke="#dc2626" strokeWidth="2.4" strokeDasharray="5 3" />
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
                    <p className="text-xs sm:text-sm leading-relaxed">{triageGuidance}</p>
                </div>
            </div>

            {/* 2. Two-Column Drug Calculation Cards */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
                    <div className="border-b border-gray-100 pb-3">
                        <h3 className="text-base font-black text-gray-900">2. IV Drip Rate Calculator</h3>
                        <p className="text-xs text-gray-500 mt-0.5">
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
                        <h3 className="text-base font-black text-gray-900">3. Paediatric Weight Dose &amp; Vial Draw</h3>
                        <p className="text-xs text-gray-500 mt-0.5">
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
