import { useState } from "react"

export default function PartographDosageSim() {
    const [hoursElapsed, setHoursElapsed] = useState<number>(3)
    const [cervixCm, setCervixCm] = useState<number>(5)
    const [fhr, setFhr] = useState<number>(138)
    const [liquor, setLiquor] = useState<"C" | "M" | "B" | "I">("C")

    const [volumeMl, setVolumeMl] = useState<number>(500)
    const [durationHr, setDurationHr] = useState<number>(8)
    const [dropFactor, setDropFactor] = useState<15 | 20 | 60>(20)
    const [weightKg, setWeightKg] = useState<number>(12)
    const [doseMgPerKg, setDoseMgPerKg] = useState<number>(3)
    const [stockMgPerMl, setStockMgPerMl] = useState<number>(10)

    const expectedAlertCm = Math.min(10, 4 + hoursElapsed)
    const expectedActionCm = Math.min(10, 4 + Math.max(0, hoursElapsed - 4))
    const crossedAlert = cervixCm < expectedAlertCm
    const crossedAction = cervixCm < expectedActionCm
    const fhrAbnormal = fhr < 110 || fhr > 160

    let statusBadge = "Within Alert Line"
    let advice = "Normal active-phase progress: plot dilatation every 4 hr, contractions & FHR every 30 min."
    if (crossedAction || fhrAbnormal || liquor === "B") {
        statusBadge = "Urgent Obstetric Action Required"
        advice = "Escalate immediately: check for obstructed labour or fetal compromise, prepare IV line/resuscitation, and arrange urgent medical review or referral."
    } else if (crossedAlert || liquor === "M") {
        statusBadge = "Alert Line Crossed — Close Monitoring"
        advice = "Slower than 1 cm/hr progress or meconium-stained liquor: monitor FHR and contractions closely and prepare for timely obstetric decision."
    }

    const mlPerHour = durationHr > 0 ? volumeMl / durationHr : 0
    const gttPerMin = durationHr > 0 ? Math.round((volumeMl * dropFactor) / (durationHr * 60)) : 0
    const totalDoseMg = +(weightKg * doseMgPerKg).toFixed(2)
    const volumeToDrawMl = stockMgPerMl > 0 ? +(totalDoseMg / stockMgPerMl).toFixed(2) : 0

    return (
        <div className="space-y-6">
            <div className="rounded-2xl border border-border bg-white p-5 shadow-sm space-y-4">
                <h3 className="text-base font-bold text-on-surface">
                    Interactive WHO Partograph &amp; Labour Decision Drill
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                    <label className="rounded-xl border border-border bg-surface-subtle p-3 text-xs">
                        <span className="font-semibold block">Active Hours: {hoursElapsed}h</span>
                        <input type="range" min={0} max={8} value={hoursElapsed} onChange={(e) => setHoursElapsed(Number(e.target.value))} className="mt-2 w-full" />
                    </label>
                    <label className="rounded-xl border border-border bg-surface-subtle p-3 text-xs">
                        <span className="font-semibold block">Cervix: {cervixCm} cm</span>
                        <input type="range" min={4} max={10} value={cervixCm} onChange={(e) => setCervixCm(Number(e.target.value))} className="mt-2 w-full" />
                    </label>
                    <label className="rounded-xl border border-border bg-surface-subtle p-3 text-xs">
                        <span className="font-semibold block">FHR: {fhr} bpm</span>
                        <input type="range" min={90} max={185} value={fhr} onChange={(e) => setFhr(Number(e.target.value))} className="mt-2 w-full" />
                    </label>
                    <label className="rounded-xl border border-border bg-surface-subtle p-3 text-xs">
                        <span className="font-semibold block">Liquor</span>
                        <select value={liquor} onChange={(e) => setLiquor(e.target.value as "C" | "M" | "B" | "I")} className="mt-1.5 w-full rounded-lg border border-border bg-white px-2 py-1 text-xs">
                            <option value="C">C — Clear</option>
                            <option value="I">I — Intact membranes</option>
                            <option value="M">M — Meconium-stained</option>
                            <option value="B">B — Blood-stained</option>
                        </select>
                    </label>
                </div>
                <div className="rounded-xl border border-brand-primary/30 bg-brand-primary/5 p-3.5 text-xs space-y-1">
                    <div className="font-bold text-brand-primary">
                        {statusBadge} (Alert: {expectedAlertCm} cm • Action: {expectedActionCm} cm)
                    </div>
                    <p className="text-on-surface">{advice}</p>
                </div>
            </div>

            <div className="rounded-2xl border border-border bg-white p-5 shadow-sm grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="space-y-3">
                    <h3 className="text-base font-bold text-on-surface">IV Drip Rate Drill</h3>
                    <div className="grid grid-cols-3 gap-2.5 text-xs">
                        <label className="space-y-1">
                            <span className="font-semibold">Volume (mL)</span>
                            <input type="number" min={10} value={volumeMl} onChange={(e) => setVolumeMl(Math.max(1, Number(e.target.value)))} className="w-full rounded-lg border border-border px-2.5 py-1.5" />
                        </label>
                        <label className="space-y-1">
                            <span className="font-semibold">Hours</span>
                            <input type="number" min={0.5} step={0.5} value={durationHr} onChange={(e) => setDurationHr(Math.max(0.5, Number(e.target.value)))} className="w-full rounded-lg border border-border px-2.5 py-1.5" />
                        </label>
                        <label className="space-y-1">
                            <span className="font-semibold">Drop Set</span>
                            <select value={dropFactor} onChange={(e) => setDropFactor(Number(e.target.value) as 15 | 20 | 60)} className="w-full rounded-lg border border-border px-2 py-1.5 bg-white">
                                <option value={15}>15 gtt/mL</option>
                                <option value={20}>20 gtt/mL</option>
                                <option value={60}>60 gtt/mL</option>
                            </select>
                        </label>
                    </div>
                    <div className="rounded-xl bg-surface-subtle border border-border p-3 text-xs font-mono">
                        {gttPerMin} gtt/min ({mlPerHour.toFixed(1)} mL/hr) = ({volumeMl} × {dropFactor}) ÷ ({durationHr} × 60)
                    </div>
                </div>

                <div className="space-y-3">
                    <h3 className="text-base font-bold text-on-surface">Paediatric mg/kg Drill</h3>
                    <div className="grid grid-cols-3 gap-2.5 text-xs">
                        <label className="space-y-1">
                            <span className="font-semibold">Weight (kg)</span>
                            <input type="number" min={1} step={0.5} value={weightKg} onChange={(e) => setWeightKg(Math.max(0.5, Number(e.target.value)))} className="w-full rounded-lg border border-border px-2.5 py-1.5" />
                        </label>
                        <label className="space-y-1">
                            <span className="font-semibold">mg/kg</span>
                            <input type="number" min={0.1} step={0.1} value={doseMgPerKg} onChange={(e) => setDoseMgPerKg(Math.max(0.1, Number(e.target.value)))} className="w-full rounded-lg border border-border px-2.5 py-1.5" />
                        </label>
                        <label className="space-y-1">
                            <span className="font-semibold">Stock (mg/mL)</span>
                            <input type="number" min={0.5} step={0.5} value={stockMgPerMl} onChange={(e) => setStockMgPerMl(Math.max(0.5, Number(e.target.value)))} className="w-full rounded-lg border border-border px-2.5 py-1.5" />
                        </label>
                    </div>
                    <div className="rounded-xl bg-surface-subtle border border-border p-3 text-xs font-mono">
                        {totalDoseMg} mg → {volumeToDrawMl} mL ({weightKg} kg × {doseMgPerKg} mg/kg ÷ {stockMgPerMl} mg/mL)
                    </div>
                </div>
            </div>
        </div>
    )
}
