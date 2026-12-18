import { useEffect, useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import AppShell from "../components/shell/AppShell"
import { useAuth } from "../contexts/AuthContext"
import {
    getProgramLabel,
    getRegulatoryCouncilCode,
    isNursingProgram,
} from "../types/api"
import { ALLIED_PRACTICAL_STATIONS, type PracticalStation } from "../data/alliedPracticalBank"
import { MedTermDecoderLab, RapidSpotterWorkstation } from "../components/allied/SpotterAndMedTermLab"
import { WeakAreasNotebook } from "../components/allied/WeakAreasAndShareLab"
import { DailySprintWorkstation } from "../components/allied/DailySprintAndLeaderboard"

type AlliedTrack = "NMC" | "HIM" | "DCE" | "HP" | "NUT" | "MLS" | "CMH" | "PA"

const TRACKS: Array<{ code: Exclude<AlliedTrack, "NMC">; short: string; focus: string }> = [
    { code: "HIM", short: "HIM", focus: "Hospital KPIs, Biostats & ICD-10" },
    { code: "DCE", short: "DCE", focus: "2×2 Epi, Diagnostics & HIT" },
    { code: "HP", short: "HP", focus: "Reach, KAP Sample & SMART Builder" },
    { code: "NUT", short: "NUT", focus: "BMI, MUAC & BMR/Macros" },
    { code: "MLS", short: "MLS", focus: "Dilutions, RBC Indices & Chemistry" },
    { code: "CMH", short: "CMH", focus: "PHQ-9, GAD-7, AUDIT-C & MSE" },
    { code: "PA", short: "PA", focus: "Dosage/IV, GCS, CURB-65 & BSA" },
]

const VALID_TRACKS = new Set<string>(["NMC", ...TRACKS.map((t) => t.code)])

function toAlliedTrack(value?: string | null): AlliedTrack {
    const up = String(value || "").toUpperCase()
    if (isNursingProgram(up) || up === "NMC") return "NMC"
    if (VALID_TRACKS.has(up)) return up as AlliedTrack
    return "HIM"
}

function num(v: string): number {
    const n = Number(v)
    return Number.isFinite(n) ? n : 0
}

function fmt(n: number, digits = 2): string {
    if (!Number.isFinite(n)) return "—"
    return n.toFixed(digits)
}

function Card({ title, subtitle, children }: { title: string; subtitle?: string; children: React.ReactNode }) {
    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-4">
            <div>
                <h2 className="text-base font-extrabold text-slate-900">{title}</h2>
                {subtitle && <p className="text-xs text-slate-600 mt-0.5">{subtitle}</p>}
            </div>
            {children}
        </section>
    )
}

function Field({
    label,
    value,
    onChange,
    placeholder,
    step = "any",
    min,
    max,
}: {
    label: string
    value: string
    onChange: (v: string) => void
    placeholder?: string
    step?: string
    min?: string
    max?: string
}) {
    return (
        <label className="block space-y-1">
            <span className="text-xs font-bold uppercase tracking-wide text-slate-600">{label}</span>
            <input
                type="number"
                step={step}
                min={min}
                max={max}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                placeholder={placeholder}
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
            />
        </label>
    )
}

function Stat({ label, value, hint }: { label: string; value: string; hint?: string }) {
    return (
        <div className="rounded-xl border border-teal-200/80 bg-teal-50/60 p-3">
            <p className="text-xs font-bold uppercase tracking-wide text-teal-800">{label}</p>
            <p className="text-lg font-extrabold text-slate-900 mt-0.5 tabular-nums">{value}</p>
            {hint && <p className="text-xs text-slate-600 mt-0.5">{hint}</p>}
        </div>
    )
}

const ICD10_CODES = [
    { code: "B50.9", term: "Plasmodium falciparum malaria, unspecified", group: "Infectious" },
    { code: "B54", term: "Unspecified malaria", group: "Infectious" },
    { code: "A01.0", term: "Typhoid fever", group: "Infectious" },
    { code: "A09", term: "Infectious gastroenteritis and colitis, unspecified", group: "Infectious" },
    { code: "A15.0", term: "Tuberculosis of lung, confirmed by sputum microscopy", group: "Infectious" },
    { code: "B20", term: "HIV disease", group: "Infectious" },
    { code: "I10", term: "Essential (primary) hypertension", group: "NCD" },
    { code: "E11.9", term: "Type 2 diabetes mellitus without complications", group: "NCD" },
    { code: "D50.9", term: "Iron deficiency anaemia, unspecified", group: "Blood" },
    { code: "E43", term: "Unspecified severe protein-energy malnutrition", group: "Nutrition" },
    { code: "J06.9", term: "Acute upper respiratory infection, unspecified", group: "Respiratory" },
    { code: "J18.9", term: "Pneumonia, unspecified organism", group: "Respiratory" },
    { code: "K29.7", term: "Gastritis, unspecified", group: "GI" },
    { code: "N39.0", term: "Urinary tract infection, site not specified", group: "Renal" },
    { code: "O14.1", term: "Severe pre-eclampsia", group: "Maternal" },
    { code: "O80", term: "Single spontaneous delivery", group: "Maternal" },
    { code: "P07.3", term: "Other preterm infants", group: "Neonatal" },
    { code: "S09.9", term: "Unspecified injury of head", group: "Trauma" },
]

function HimLab() {
    const [patientDays, setPatientDays] = useState("2400")
    const [beds, setBeds] = useState("100")
    const [periodDays, setPeriodDays] = useState("30")
    const [discharges, setDischarges] = useState("520")
    const [deaths, setDeaths] = useState("14")
    const [infantDeaths, setInfantDeaths] = useState("5")
    const [liveBirths, setLiveBirths] = useState("240")

    const [zScore, setZScore] = useState("1.96")
    const [propP, setPropP] = useState("0.5")
    const [marginE, setMarginE] = useState("0.05")
    const [popN, setPopN] = useState("1200")
    const [nonRespPct, setNonRespPct] = useState("10")
    const [icdQuery, setIcdQuery] = useState("")

    const pd = num(patientDays)
    const b = num(beds)
    const days = num(periodDays)
    const dis = num(discharges)
    const availableBedDays = b * days
    const bor = availableBedDays > 0 ? (pd / availableBedDays) * 100 : NaN
    const alos = dis > 0 ? pd / dis : NaN
    const btr = b > 0 ? dis / b : NaN
    const bti = dis > 0 ? (availableBedDays - pd) / dis : NaN
    const hospDeathRate = dis > 0 ? (num(deaths) / dis) * 100 : NaN
    const imr = num(liveBirths) > 0 ? (num(infantDeaths) / num(liveBirths)) * 1000 : NaN

    const z = num(zScore)
    const pVal = num(propP)
    const eVal = num(marginE)
    const nPop = num(popN)
    const r = Math.min(0.95, Math.max(0, num(nonRespPct) / 100))
    const cochran = eVal > 0 && pVal > 0 && pVal < 1 ? (z * z * pVal * (1 - pVal)) / (eVal * eVal) : NaN
    const fpc = Number.isFinite(cochran) && nPop > 0 ? cochran / (1 + (cochran - 1) / nPop) : cochran
    const yamane = nPop > 0 && eVal > 0 ? nPop / (1 + nPop * eVal * eVal) : NaN
    const adjSample = Number.isFinite(fpc) ? fpc / (1 - r) : NaN
    const systK = Number.isFinite(adjSample) && adjSample > 0 && nPop > 0 ? nPop / Math.ceil(adjSample) : NaN

    const filteredIcd = useMemo(() => {
        const q = icdQuery.trim().toLowerCase()
        if (!q) return ICD10_CODES
        return ICD10_CODES.filter(
            (row) =>
                row.code.toLowerCase().includes(q) ||
                row.term.toLowerCase().includes(q) ||
                row.group.toLowerCase().includes(q)
        )
    }, [icdQuery])

    return (
        <div className="space-y-4">
            <Card
                title="Hospital Performance Indicators (DHIMS2 / Monthly Returns)"
                subtitle="Enter inpatient service days, bed complement, discharges (including deaths), and period length."
            >
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <Field label="Inpatient Service Days" value={patientDays} onChange={setPatientDays} min="0" />
                    <Field label="Available Beds" value={beds} onChange={setBeds} min="1" />
                    <Field label="Days in Period" value={periodDays} onChange={setPeriodDays} min="1" />
                    <Field label="Total Discharges (+Deaths)" value={discharges} onChange={setDischarges} min="0" />
                    <Field label="Total Deaths" value={deaths} onChange={setDeaths} min="0" />
                    <Field label="Infant Deaths (<1 yr)" value={infantDeaths} onChange={setInfantDeaths} min="0" />
                    <Field label="Total Live Births" value={liveBirths} onChange={setLiveBirths} min="0" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <Stat label="Bed Occupancy (BOR)" value={Number.isFinite(bor) ? `${fmt(bor, 1)}%` : "—"} hint="Target often 75–85%" />
                    <Stat label="Avg Length of Stay (ALOS)" value={Number.isFinite(alos) ? `${fmt(alos, 2)} days` : "—"} hint="Service days ÷ discharges" />
                    <Stat label="Bed Turnover Rate (BTR)" value={Number.isFinite(btr) ? `${fmt(btr, 2)} pts/bed` : "—"} hint="Discharges ÷ beds" />
                    <Stat label="Turnover Interval (BTI)" value={Number.isFinite(bti) ? `${fmt(bti, 2)} days` : "—"} hint="Avg vacant days per turnover" />
                    <Stat label="Hospital Death Rate" value={Number.isFinite(hospDeathRate) ? `${fmt(hospDeathRate, 2)}%` : "—"} hint="Deaths ÷ total discharges" />
                    <Stat label="Infant Mortality Rate" value={Number.isFinite(imr) ? `${fmt(imr, 1)} / 1,000` : "—"} hint="Per 1,000 live births" />
                </div>
            </Card>

            <Card
                title="Biostatistics Sample Size & Systematic k"
                subtitle="Cochran (infinite), finite-population correction, Yamane's formula, non-response adjustment, and k = N/n."
            >
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <Field label="Z-score (1.96 = 95%)" value={zScore} onChange={setZScore} step="0.01" />
                    <Field label="Proportion p (0–1)" value={propP} onChange={setPropP} step="0.01" min="0.01" max="0.99" />
                    <Field label="Margin e (e.g. 0.05)" value={marginE} onChange={setMarginE} step="0.01" min="0.005" max="0.5" />
                    <Field label="Population N" value={popN} onChange={setPopN} min="0" />
                    <Field label="Non-Response (%)" value={nonRespPct} onChange={setNonRespPct} min="0" max="90" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <Stat label="Cochran n₀" value={Number.isFinite(cochran) ? `${Math.ceil(cochran)}` : "—"} hint={Number.isFinite(cochran) ? `Exact: ${fmt(cochran, 1)}` : ""} />
                    <Stat label="Finite Pop (n)" value={Number.isFinite(fpc) ? `${Math.ceil(fpc)}` : "—"} hint="Adjusted for N" />
                    <Stat label="Adjusted + Non-Resp" value={Number.isFinite(adjSample) ? `${Math.ceil(adjSample)}` : "—"} hint={`+${num(nonRespPct)}% buffer`} />
                    <Stat label="Yamane n" value={Number.isFinite(yamane) ? `${Math.ceil(yamane)}` : "—"} hint="N / (1 + Ne²)" />
                    <Stat label="Systematic k" value={Number.isFinite(systK) ? fmt(systK, 2) : "—"} hint="Every k-th record" />
                </div>
            </Card>

            <Card
                title="ICD-10 High-Frequency Quick Lookup (Ghana OPD / Inpatient)"
                subtitle="Search by code, diagnosis, or group (e.g. malaria, maternal, I10, NCD)."
            >
                <input
                    type="text"
                    value={icdQuery}
                    onChange={(e) => setIcdQuery(e.target.value)}
                    placeholder="Filter ICD-10 codes (e.g. malaria, O14, hypertension)..."
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none focus:ring-2 focus:ring-teal-600/20"
                />
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 uppercase tracking-wide">
                            <tr>
                                <th className="px-3 py-2 font-bold">Code</th>
                                <th className="px-3 py-2 font-bold">Diagnosis</th>
                                <th className="px-3 py-2 font-bold">Group</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {filteredIcd.map((row) => (
                                <tr key={row.code} className="hover:bg-slate-50">
                                    <td className="px-3 py-2 font-mono font-bold text-teal-800 whitespace-nowrap">{row.code}</td>
                                    <td className="px-3 py-2 text-slate-800">{row.term}</td>
                                    <td className="px-3 py-2 text-slate-600 whitespace-nowrap">{row.group}</td>
                                </tr>
                            ))}
                            {filteredIcd.length === 0 && (
                                <tr>
                                    <td colSpan={3} className="px-3 py-4 text-center text-slate-500">
                                        No matching code in quick list.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    )
}

function DceLab() {
    const [a, setA] = useState("40")
    const [b, setB] = useState("60")
    const [c, setC] = useState("10")
    const [d, setD] = useState("90")

    const [tp, setTp] = useState("85")
    const [fp, setFp] = useState("15")
    const [fn, setFn] = useState("10")
    const [tn, setTn] = useState("90")

    const [cfrDeaths, setCfrDeaths] = useState("12")
    const [cfrCases, setCfrCases] = useState("300")
    const [r0, setR0] = useState("4")

    const va = num(a), vb = num(b), vc = num(c), vd = num(d)
    const expTotal = va + vb
    const unexpTotal = vc + vd
    const grandTotal = expTotal + unexpTotal
    const arExp = expTotal > 0 ? va / expTotal : NaN
    const arUnexp = unexpTotal > 0 ? vc / unexpTotal : NaN
    const arAll = grandTotal > 0 ? (va + vc) / grandTotal : NaN
    const rr = Number.isFinite(arExp) && Number.isFinite(arUnexp) && arUnexp > 0 ? arExp / arUnexp : NaN
    const attrRisk = Number.isFinite(arExp) && Number.isFinite(arUnexp) ? (arExp - arUnexp) * 100 : NaN
    const or = vb * vc > 0 ? (va * vd) / (vb * vc) : NaN

    const vtp = num(tp), vfp = num(fp), vfn = num(fn), vtn = num(tn)
    const sens = vtp + vfn > 0 ? (vtp / (vtp + vfn)) * 100 : NaN
    const spec = vtn + vfp > 0 ? (vtn / (vtn + vfp)) * 100 : NaN
    const ppv = vtp + vfp > 0 ? (vtp / (vtp + vfp)) * 100 : NaN
    const npv = vtn + vfn > 0 ? (vtn / (vtn + vfn)) * 100 : NaN
    const acc = vtp + vfp + vfn + vtn > 0 ? ((vtp + vtn) / (vtp + vfp + vfn + vtn)) * 100 : NaN

    const cfr = num(cfrCases) > 0 ? (num(cfrDeaths) / num(cfrCases)) * 100 : NaN
    const r0Val = num(r0)
    const hit = r0Val > 1 ? (1 - 1 / r0Val) * 100 : r0Val > 0 ? 0 : NaN

    return (
        <div className="space-y-4">
            <Card
                title="2×2 Outbreak & Association Table"
                subtitle="Compute Attack Rate, Risk Ratio (Relative Risk), Attributable Risk, and Odds Ratio."
            >
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <Field label="Exposed + Case (a)" value={a} onChange={setA} min="0" />
                    <Field label="Exposed + Non-Case (b)" value={b} onChange={setB} min="0" />
                    <Field label="Unexposed + Case (c)" value={c} onChange={setC} min="0" />
                    <Field label="Unexposed + Non-Case (d)" value={d} onChange={setD} min="0" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <Stat label="Attack Rate (Exposed)" value={Number.isFinite(arExp) ? `${fmt(arExp * 100, 1)}%` : "—"} hint="a / (a+b)" />
                    <Stat label="Attack Rate (Unexposed)" value={Number.isFinite(arUnexp) ? `${fmt(arUnexp * 100, 1)}%` : "—"} hint="c / (c+d)" />
                    <Stat label="Overall Attack Rate" value={Number.isFinite(arAll) ? `${fmt(arAll * 100, 1)}%` : "—"} hint="(a+c) / total" />
                    <Stat label="Risk Ratio (RR)" value={fmt(rr, 2)} hint="Cohort / outbreak studies" />
                    <Stat label="Odds Ratio (OR)" value={fmt(or, 2)} hint="Case-control: (a×d)/(b×c)" />
                    <Stat label="Attributable Risk" value={Number.isFinite(attrRisk) ? `${fmt(attrRisk, 1)} pp` : "—"} hint="AR_exp − AR_unexp" />
                </div>
            </Card>

            <Card
                title="Diagnostic / Screening Test Accuracy"
                subtitle="Evaluate RDTs, PCR, and screening tools from TP, FP, FN, and TN counts."
            >
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <Field label="True Positive (TP)" value={tp} onChange={setTp} min="0" />
                    <Field label="False Positive (FP)" value={fp} onChange={setFp} min="0" />
                    <Field label="False Negative (FN)" value={fn} onChange={setFn} min="0" />
                    <Field label="True Negative (TN)" value={tn} onChange={setTn} min="0" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <Stat label="Sensitivity" value={Number.isFinite(sens) ? `${fmt(sens, 1)}%` : "—"} hint="TP / (TP+FN)" />
                    <Stat label="Specificity" value={Number.isFinite(spec) ? `${fmt(spec, 1)}%` : "—"} hint="TN / (TN+FP)" />
                    <Stat label="PPV" value={Number.isFinite(ppv) ? `${fmt(ppv, 1)}%` : "—"} hint="TP / (TP+FP)" />
                    <Stat label="NPV" value={Number.isFinite(npv) ? `${fmt(npv, 1)}%` : "—"} hint="TN / (TN+FN)" />
                    <Stat label="Accuracy" value={Number.isFinite(acc) ? `${fmt(acc, 1)}%` : "—"} hint="(TP+TN) / total" />
                </div>
            </Card>

            <Card
                title="Case Fatality Rate & Herd Immunity Threshold"
                subtitle="HIT = (1 − 1/R₀) × 100% — essential immunization planning formula."
            >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <Field label="Deaths from Disease" value={cfrDeaths} onChange={setCfrDeaths} min="0" />
                    <Field label="Confirmed/Total Cases" value={cfrCases} onChange={setCfrCases} min="1" />
                    <Field label="Basic Repro Number (R₀)" value={r0} onChange={setR0} step="0.1" min="0.1" />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <Stat label="Case Fatality Rate (CFR)" value={Number.isFinite(cfr) ? `${fmt(cfr, 2)}%` : "—"} hint="Deaths ÷ Cases × 100" />
                    <Stat label="Herd Immunity Threshold" value={Number.isFinite(hit) ? `${fmt(hit, 1)}%` : "—"} hint="Measles R₀ ≈ 12–18 → 92–95%" />
                </div>
            </Card>
        </div>
    )
}

function HpLab() {
    const [targetPop, setTargetPop] = useState("5000")
    const [reached, setReached] = useState("3800")
    const [adopted, setAdopted] = useState("2450")
    const [completed, setCompleted] = useState("1980")

    const [z, setZ] = useState("1.96")
    const [p, setP] = useState("0.5")
    const [e, setE] = useState("0.05")
    const [nPop, setNPop] = useState("5000")
    const [nonResp, setNonResp] = useState("10")

    const [group, setGroup] = useState("pregnant women attending ANC in the district")
    const [behaviour, setBehaviour] = useState("sleep under insecticide-treated nets (ITNs) nightly")
    const [targetPct, setTargetPct] = useState("85")
    const [months, setMonths] = useState("6")
    const [copied, setCopied] = useState(false)

    const tp = num(targetPop), rch = num(reached), adp = num(adopted), cmp = num(completed)
    const reachPct = tp > 0 ? (rch / tp) * 100 : NaN
    const uptakePct = rch > 0 ? (adp / rch) * 100 : NaN
    const effCov = tp > 0 ? (adp / tp) * 100 : NaN
    const dropout = adp > 0 ? ((adp - cmp) / adp) * 100 : NaN

    const zv = num(z), pv = num(p), ev = num(e), nv = num(nPop)
    const nr = Math.min(0.95, Math.max(0, num(nonResp) / 100))
    const n0 = ev > 0 && pv > 0 && pv < 1 ? (zv * zv * pv * (1 - pv)) / (ev * ev) : NaN
    const nFpc = Number.isFinite(n0) && nv > 0 ? n0 / (1 + (n0 - 1) / nv) : n0
    const nFinal = Number.isFinite(nFpc) ? nFpc / (1 - nr) : NaN

    const smartSentence = `To increase the proportion of ${group.trim() || "target community members"} who ${behaviour.trim() || "adopt the target health behaviour"} to ${targetPct || "80"}% within ${months || "6"} months through structured SBCC outreach and monitoring.`

    function copyObjective() {
        navigator.clipboard?.writeText(smartSentence).catch(() => {})
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1800)
    }

    return (
        <div className="space-y-4">
            <Card title="Campaign Reach, Uptake & Dropout Metrics" subtitle="Track BCC / outreach programme coverage and retention.">
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <Field label="Target Population" value={targetPop} onChange={setTargetPop} min="1" />
                    <Field label="Number Reached" value={reached} onChange={setReached} min="0" />
                    <Field label="Adopted / Accepted" value={adopted} onChange={setAdopted} min="0" />
                    <Field label="Completed Follow-up" value={completed} onChange={setCompleted} min="0" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <Stat label="Campaign Reach" value={Number.isFinite(reachPct) ? `${fmt(reachPct, 1)}%` : "—"} hint="Reached ÷ Target" />
                    <Stat label="Uptake Rate" value={Number.isFinite(uptakePct) ? `${fmt(uptakePct, 1)}%` : "—"} hint="Adopted ÷ Reached" />
                    <Stat label="Effective Coverage" value={Number.isFinite(effCov) ? `${fmt(effCov, 1)}%` : "—"} hint="Adopted ÷ Target" />
                    <Stat label="Dropout Rate" value={Number.isFinite(dropout) ? `${fmt(dropout, 1)}%` : "—"} hint="(Adopted − Completed) ÷ Adopted" />
                </div>
            </Card>

            <Card title="KAP Survey Sample Size Calculator" subtitle="Cochran formula with finite-population correction and non-response buffer.">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <Field label="Z-score" value={z} onChange={setZ} step="0.01" />
                    <Field label="Expected p" value={p} onChange={setP} step="0.01" min="0.01" max="0.99" />
                    <Field label="Margin e" value={e} onChange={setE} step="0.01" min="0.01" max="0.5" />
                    <Field label="Community Pop N" value={nPop} onChange={setNPop} min="0" />
                    <Field label="Non-Response (%)" value={nonResp} onChange={setNonResp} min="0" max="90" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                    <Stat label="Cochran n₀" value={Number.isFinite(n0) ? `${Math.ceil(n0)}` : "—"} />
                    <Stat label="FPC Adjusted" value={Number.isFinite(nFpc) ? `${Math.ceil(nFpc)}` : "—"} />
                    <Stat label="Final (+Buffer)" value={Number.isFinite(nFinal) ? `${Math.ceil(nFinal)}` : "—"} hint="Recommended target" />
                </div>
            </Card>

            <Card title="SMART Health Promotion Objective Builder" subtitle="Draft clean behavioural objectives for proposals and BCC campaign plans.">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <label className="block space-y-1">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-600">Target Group</span>
                        <input
                            type="text"
                            value={group}
                            onChange={(ev) => setGroup(ev.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                        />
                    </label>
                    <label className="block space-y-1">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-600">Target Behaviour / Action</span>
                        <input
                            type="text"
                            value={behaviour}
                            onChange={(ev) => setBehaviour(ev.target.value)}
                            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                        />
                    </label>
                    <Field label="Target Percentage (%)" value={targetPct} onChange={setTargetPct} min="1" max="100" />
                    <Field label="Timeframe (Months)" value={months} onChange={setMonths} min="1" max="60" />
                </div>
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-800 space-y-2">
                    <p>{smartSentence}</p>
                    <button
                        type="button"
                        onClick={copyObjective}
                        className="rounded-lg bg-teal-700 hover:bg-teal-800 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                        {copied ? "Copied!" : "Copy SMART Objective"}
                    </button>
                </div>
            </Card>
        </div>
    )
}

function NutLab() {
    const [weight, setWeight] = useState("64")
    const [heightCm, setHeightCm] = useState("168")
    const [age, setAge] = useState("24")
    const [sex, setSex] = useState<"F" | "M">("F")
    const [activity, setActivity] = useState("1.55")
    const [muacCm, setMuacCm] = useState("12.1")

    const w = num(weight)
    const hCm = num(heightCm)
    const hM = hCm / 100
    const a = num(age)
    const bmi = w > 0 && hM > 0 ? w / (hM * hM) : NaN
    const bmiBand = !Number.isFinite(bmi)
        ? "—"
        : bmi < 18.5
            ? "Underweight (<18.5)"
            : bmi < 25
                ? "Normal (18.5–24.9)"
                : bmi < 30
                    ? "Overweight (25.0–29.9)"
                    : bmi < 35
                        ? "Obesity Class I"
                        : bmi < 40
                            ? "Obesity Class II"
                            : "Obesity Class III"

    const bmr = w > 0 && hCm > 0 && a > 0 ? 10 * w + 6.25 * hCm - 5 * a + (sex === "M" ? 5 : -161) : NaN
    const tdee = Number.isFinite(bmr) ? bmr * num(activity) : NaN
    const carbsG = Number.isFinite(tdee) ? (tdee * 0.55) / 4 : NaN
    const protG = Number.isFinite(tdee) ? (tdee * 0.15) / 4 : NaN
    const fatG = Number.isFinite(tdee) ? (tdee * 0.30) / 9 : NaN

    const muac = num(muacCm)
    const muacResult =
        muac <= 0
            ? { label: "—", color: "text-slate-700 bg-slate-50 border-slate-200", note: "Enter child 6–59 months MUAC in cm." }
            : muac < 11.5
                ? { label: "RED — SAM (<11.5 cm)", color: "text-rose-800 bg-rose-50 border-rose-300", note: "Severe Acute Malnutrition: assess appetite/complications for OTP or SC." }
                : muac < 12.5
                    ? { label: "YELLOW — MAM (11.5–12.4 cm)", color: "text-amber-900 bg-amber-50 border-amber-300", note: "Moderate Acute Malnutrition: counsel & supplementary feeding (SFP)." }
                    : { label: "GREEN — Normal (≥12.5 cm)", color: "text-emerald-900 bg-emerald-50 border-emerald-300", note: "Adequate nutrition; continue routine GMP & IYCF counselling." }

    return (
        <div className="space-y-4">
            <Card title="BMI, BMR (Mifflin-St Jeor) & Daily Macros" subtitle="Instant anthropometric status and baseline 55/15/30 macronutrient split.">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <Field label="Weight (kg)" value={weight} onChange={setWeight} min="1" />
                    <Field label="Height (cm)" value={heightCm} onChange={setHeightCm} min="50" />
                    <Field label="Age (years)" value={age} onChange={setAge} min="1" />
                    <label className="block space-y-1">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-600">Sex</span>
                        <select
                            value={sex}
                            onChange={(e) => setSex(e.target.value as "F" | "M")}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                        >
                            <option value="F">Female</option>
                            <option value="M">Male</option>
                        </select>
                    </label>
                    <label className="block space-y-1">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-600">Activity Level</span>
                        <select
                            value={activity}
                            onChange={(e) => setActivity(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                        >
                            <option value="1.2">Sedentary (1.2)</option>
                            <option value="1.375">Light (1.375)</option>
                            <option value="1.55">Moderate (1.55)</option>
                            <option value="1.725">Very Active (1.725)</option>
                            <option value="1.9">Heavy Labour (1.9)</option>
                        </select>
                    </label>
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <Stat label="BMI (kg/m²)" value={fmt(bmi, 1)} hint={bmiBand} />
                    <Stat label="BMR (kcal/day)" value={Number.isFinite(bmr) ? `${Math.round(bmr)}` : "—"} hint="Resting energy need" />
                    <Stat label="Daily Energy (TDEE)" value={Number.isFinite(tdee) ? `${Math.round(tdee)} kcal` : "—"} hint="Maintenance estimate" />
                    <Stat label="Carbs (55%)" value={Number.isFinite(carbsG) ? `${Math.round(carbsG)} g` : "—"} hint="4 kcal/g" />
                    <Stat label="Protein (15%)" value={Number.isFinite(protG) ? `${Math.round(protG)} g` : "—"} hint="4 kcal/g" />
                    <Stat label="Fat (30%)" value={Number.isFinite(fatG) ? `${Math.round(fatG)} g` : "—"} hint="9 kcal/g" />
                </div>
            </Card>

            <Card title="CMAM MUAC Screening Cutoff (Children 6–59 Months)" subtitle="Standard Red / Yellow / Green tape cutoffs used in Ghana Health Service nutrition clinics.">
                <div className="max-w-xs">
                    <Field label="MUAC Reading (cm)" value={muacCm} onChange={setMuacCm} step="0.1" min="5" max="35" />
                </div>
                <div className={`rounded-xl border p-3.5 ${muacResult.color}`}>
                    <p className="text-sm font-extrabold">{muacResult.label}</p>
                    <p className="text-xs mt-1">{muacResult.note}</p>
                </div>
            </Card>
        </div>
    )
}

function MlsLab() {
    const [c1, setC1] = useState("10")
    const [c2, setC2] = useState("2")
    const [v2, setV2] = useState("50")
    const [serFactor, setSerFactor] = useState("2")
    const [serStart, setSerStart] = useState("100")
    const [serSteps, setSerSteps] = useState("6")

    const [hb, setHb] = useState("11.2")
    const [hct, setHct] = useState("34")
    const [rbc, setRbc] = useState("4.2")

    const [ca, setCa] = useState("2.05")
    const [alb, setAlb] = useState("30")
    const [na, setNa] = useState("140")
    const [cl, setCl] = useState("104")
    const [hco3, setHco3] = useState("24")

    const vc1 = num(c1), vc2 = num(c2), vv2 = num(v2)
    const v1 = vc1 > 0 ? (vc2 * vv2) / vc1 : NaN
    const diluent = Number.isFinite(v1) ? vv2 - v1 : NaN

    const stepsCount = Math.min(10, Math.max(1, Math.round(num(serSteps))))
    const factor = num(serFactor)
    const startConc = num(serStart)
    const serialRows = Array.from({ length: stepsCount }, (_, i) => {
        const denom = Math.pow(factor > 0 ? factor : 1, i + 1)
        return { tube: i + 1, ratio: `1:${denom}`, conc: startConc / denom }
    })

    const vhb = num(hb), vhct = num(hct), vrbc = num(rbc)
    const mcv = vrbc > 0 ? (vhct * 10) / vrbc : NaN
    const mch = vrbc > 0 ? (vhb * 10) / vrbc : NaN
    const mchc = vhct > 0 ? (vhb * 100) / vhct : NaN
    const rbcMorph = !Number.isFinite(mcv)
        ? "—"
        : mcv < 80
            ? "Microcytic (<80 fL)"
            : mcv > 100
                ? "Macrocytic (>100 fL)"
                : "Normocytic (80–100 fL)"

    const corrCa = num(ca) + 0.02 * (40 - num(alb))
    const anionGap = num(na) - (num(cl) + num(hco3))

    return (
        <div className="space-y-4">
            <Card title="Reagent Dilution (C₁V₁ = C₂V₂) & Serial Dilutions" subtitle="Use identical concentration units for C₁ and C₂; same volume unit for V₁ and V₂.">
                <div className="grid grid-cols-3 gap-3">
                    <Field label="Stock Conc C₁" value={c1} onChange={setC1} min="0.0001" />
                    <Field label="Target Conc C₂" value={c2} onChange={setC2} min="0" />
                    <Field label="Final Volume V₂ (mL)" value={v2} onChange={setV2} min="0" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <Stat label="Stock Volume (V₁)" value={Number.isFinite(v1) ? `${fmt(v1, 2)} mL` : "—"} hint="Pipette from stock" />
                    <Stat label="Diluent to Add" value={Number.isFinite(diluent) && diluent >= 0 ? `${fmt(diluent, 2)} mL` : "Check C₂ ≤ C₁"} hint="V₂ − V₁" />
                </div>
                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                    <Field label="Start Conc" value={serStart} onChange={setSerStart} min="0" />
                    <Field label="Step Factor (e.g. 2 or 10)" value={serFactor} onChange={setSerFactor} min="1.1" />
                    <Field label="Tubes (1–10)" value={serSteps} onChange={setSerSteps} min="1" max="10" step="1" />
                </div>
                <div className="overflow-x-auto rounded-xl border border-slate-200">
                    <table className="w-full text-left text-xs">
                        <thead className="bg-slate-50 text-slate-600 uppercase">
                            <tr>
                                <th className="px-3 py-1.5 font-bold">Tube</th>
                                <th className="px-3 py-1.5 font-bold">Cumulative Dilution</th>
                                <th className="px-3 py-1.5 font-bold">Concentration</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                            {serialRows.map((row) => (
                                <tr key={row.tube}>
                                    <td className="px-3 py-1.5 font-bold text-slate-800">#{row.tube}</td>
                                    <td className="px-3 py-1.5 font-mono text-teal-800">{row.ratio}</td>
                                    <td className="px-3 py-1.5 tabular-nums text-slate-700">{fmt(row.conc, 4)}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </Card>

            <Card title="RBC Indices (Haematology)" subtitle="MCV = (Hct × 10) / RBC · MCH = (Hb × 10) / RBC · MCHC = (Hb × 100) / Hct">
                <div className="grid grid-cols-3 gap-3">
                    <Field label="Hb (g/dL)" value={hb} onChange={setHb} step="0.1" min="0" />
                    <Field label="Hct / PCV (%)" value={hct} onChange={setHct} step="0.1" min="0" />
                    <Field label="RBC (×10¹²/L)" value={rbc} onChange={setRbc} step="0.1" min="0.1" />
                </div>
                <div className="grid grid-cols-3 gap-3">
                    <Stat label="MCV" value={Number.isFinite(mcv) ? `${fmt(mcv, 1)} fL` : "—"} hint={rbcMorph} />
                    <Stat label="MCH" value={Number.isFinite(mch) ? `${fmt(mch, 1)} pg` : "—"} hint="Normal: 27–33 pg" />
                    <Stat label="MCHC" value={Number.isFinite(mchc) ? `${fmt(mchc, 1)} g/dL` : "—"} hint="Normal: 32–36 g/dL" />
                </div>
            </Card>

            <Card title="Clinical Chemistry: Corrected Calcium & Anion Gap (SI Units)">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <Field label="Calcium (mmol/L)" value={ca} onChange={setCa} step="0.01" />
                    <Field label="Albumin (g/L)" value={alb} onChange={setAlb} step="1" />
                    <Field label="Na⁺ (mmol/L)" value={na} onChange={setNa} step="1" />
                    <Field label="Cl⁻ (mmol/L)" value={cl} onChange={setCl} step="1" />
                    <Field label="HCO₃⁻ (mmol/L)" value={hco3} onChange={setHco3} step="1" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <Stat label="Corrected Ca²⁺" value={`${fmt(corrCa, 2)} mmol/L`} hint="Ca + 0.02 × (40 − Albumin)" />
                    <Stat label="Anion Gap" value={`${fmt(anionGap, 1)} mmol/L`} hint={anionGap > 12 ? "Elevated (>12): check HAGMA" : "Normal range ~8–12 mmol/L"} />
                </div>
            </Card>
        </div>
    )
}

const PHQ9_ITEMS = [
    "Little interest or pleasure in doing things",
    "Feeling down, depressed, or hopeless",
    "Trouble falling/staying asleep, or sleeping too much",
    "Feeling tired or having little energy",
    "Poor appetite or overeating",
    "Feeling bad about yourself or letting family down",
    "Trouble concentrating on tasks or reading",
    "Moving/speaking noticeably slowly or restless",
    "Thoughts of being better off dead or self-harm",
]

const GAD7_ITEMS = [
    "Feeling nervous, anxious, or on edge",
    "Not being able to stop or control worrying",
    "Worrying too much about different things",
    "Trouble relaxing",
    "Being so restless it is hard to sit still",
    "Becoming easily annoyed or irritable",
    "Feeling afraid something awful might happen",
]

function CmhLab() {
    const [phq, setPhq] = useState<number[]>(Array(9).fill(0))
    const [gad, setGad] = useState<number[]>(Array(7).fill(0))
    const [audSex, setAudSex] = useState<"M" | "F">("M")
    const [aud1, setAud1] = useState(0)
    const [aud2, setAud2] = useState(0)
    const [aud3, setAud3] = useState(0)

    const [mseApp, setMseApp] = useState("Neat, appropriately dressed, good eye contact")
    const [mseSpeech, setMseSpeech] = useState("Normal rate, tone, and volume")
    const [mseMood, setMseMood] = useState("Anxious / \"feeling overwhelmed\"")
    const [mseAffect, setMseAffect] = useState("Congruent, restricted range")
    const [mseThought, setMseThought] = useState("Logical, goal-directed; denies SI/HI")
    const [msePercep, setMsePercep] = useState("No auditory or visual hallucinations reported")
    const [mseInsight, setMseInsight] = useState("Fair insight and intact judgment")
    const [copied, setCopied] = useState(false)

    const phqSum = phq.reduce((acc, v) => acc + v, 0)
    const phqBand =
        phqSum <= 4 ? "Minimal (0–4)" : phqSum <= 9 ? "Mild (5–9)" : phqSum <= 14 ? "Moderate (10–14)" : phqSum <= 19 ? "Moderately Severe (15–19)" : "Severe (20–27)"
    const gadSum = gad.reduce((acc, v) => acc + v, 0)
    const gadBand = gadSum <= 4 ? "Minimal (0–4)" : gadSum <= 9 ? "Mild (5–9)" : gadSum <= 14 ? "Moderate (10–14)" : "Severe (15–21)"
    const audSum = aud1 + aud2 + aud3
    const audPositive = audSex === "M" ? audSum >= 4 : audSum >= 3

    const mseNote = [
        "MENTAL STATUS EXAMINATION (MSE)",
        `Appearance & Behaviour: ${mseApp}`,
        `Speech: ${mseSpeech}`,
        `Mood (subjective): ${mseMood}`,
        `Affect (objective): ${mseAffect}`,
        `Thought Process & Content: ${mseThought}`,
        `Perceptions: ${msePercep}`,
        `Insight & Judgment: ${mseInsight}`,
    ].join("\n")

    function copyMse() {
        navigator.clipboard?.writeText(mseNote).catch(() => {})
        setCopied(true)
        window.setTimeout(() => setCopied(false), 1800)
    }

    return (
        <div className="space-y-4">
            <Card title="PHQ-9 Depression Screening Tool" subtitle="0 = Not at all · 1 = Several days · 2 = More than half the days · 3 = Nearly every day.">
                <div className="space-y-2">
                    {PHQ9_ITEMS.map((item, idx) => (
                        <div key={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
                            <span className="text-xs text-slate-800">{idx + 1}. {item}</span>
                            <select
                                value={phq[idx]}
                                onChange={(e) => {
                                    const next = [...phq]
                                    next[idx] = Number(e.target.value)
                                    setPhq(next)
                                }}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-900 shrink-0"
                            >
                                <option value={0}>0 — Not at all</option>
                                <option value={1}>1 — Several days</option>
                                <option value={2}>2 — More than half</option>
                                <option value={3}>3 — Nearly every day</option>
                            </select>
                        </div>
                    ))}
                </div>
                <Stat
                    label="PHQ-9 Total Score"
                    value={`${phqSum} / 27 — ${phqBand}`}
                    hint={phq[8] > 0 ? "Alert: Item 9 > 0 — perform immediate suicide risk & safety assessment." : "Use alongside full clinical interview and Ghana Mental Health Act safeguards."}
                />
            </Card>

            <Card title="GAD-7 Anxiety & AUDIT-C Alcohol Quick Screens">
                <div className="space-y-2">
                    {GAD7_ITEMS.map((item, idx) => (
                        <div key={item} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-3 py-2">
                            <span className="text-xs text-slate-800">{idx + 1}. {item}</span>
                            <select
                                value={gad[idx]}
                                onChange={(e) => {
                                    const next = [...gad]
                                    next[idx] = Number(e.target.value)
                                    setGad(next)
                                }}
                                className="rounded-md border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-900 shrink-0"
                            >
                                <option value={0}>0</option>
                                <option value={1}>1</option>
                                <option value={2}>2</option>
                                <option value={3}>3</option>
                            </select>
                        </div>
                    ))}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                    <Stat label="GAD-7 Total" value={`${gadSum} / 21 — ${gadBand}`} hint="Score ≥10 warrants clinical follow-up" />
                    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 space-y-2">
                        <div className="flex items-center justify-between">
                            <span className="text-[11px] font-bold uppercase text-slate-700">AUDIT-C (0–12)</span>
                            <select
                                value={audSex}
                                onChange={(e) => setAudSex(e.target.value as "M" | "F")}
                                className="rounded border border-slate-300 bg-white px-1.5 py-0.5 text-[11px] font-bold"
                            >
                                <option value="M">Male (≥4 pos)</option>
                                <option value="F">Female (≥3 pos)</option>
                            </select>
                        </div>
                        <div className="grid grid-cols-3 gap-2">
                            <select value={aud1} onChange={(e) => setAud1(Number(e.target.value))} className="rounded border border-slate-300 bg-white px-2 py-1 text-xs">
                                <option value={0}>Freq: 0</option><option value={1}>1</option><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option>
                            </select>
                            <select value={aud2} onChange={(e) => setAud2(Number(e.target.value))} className="rounded border border-slate-300 bg-white px-2 py-1 text-xs">
                                <option value={0}>Qty: 0</option><option value={1}>1</option><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option>
                            </select>
                            <select value={aud3} onChange={(e) => setAud3(Number(e.target.value))} className="rounded border border-slate-300 bg-white px-2 py-1 text-xs">
                                <option value={0}>Binge: 0</option><option value={1}>1</option><option value={2}>2</option><option value={3}>3</option><option value={4}>4</option>
                            </select>
                        </div>
                        <p className="text-xs font-extrabold text-slate-900">
                            Score: {audSum}/12 — {audPositive ? "Positive (hazardous screen)" : "Below cutoff"}
                        </p>
                    </div>
                </div>
            </Card>

            <Card title="MSE Quick Documentation Builder" subtitle="Edit fields to assemble a clean, copy-ready Mental Status Examination summary.">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {[
                        ["Appearance & Behaviour", mseApp, setMseApp],
                        ["Speech", mseSpeech, setMseSpeech],
                        ["Mood (subjective)", mseMood, setMseMood],
                        ["Affect (objective)", mseAffect, setMseAffect],
                        ["Thought Process & Content", mseThought, setMseThought],
                        ["Perceptions", msePercep, setMsePercep],
                        ["Insight & Judgment", mseInsight, setMseInsight],
                    ].map(([lbl, val, setter]) => (
                        <label key={lbl as string} className="block space-y-1">
                            <span className="text-[11px] font-bold uppercase text-slate-600">{lbl as string}</span>
                            <input
                                type="text"
                                value={val as string}
                                onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 px-3 py-2 text-xs text-slate-900"
                            />
                        </label>
                    ))}
                </div>
                <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 font-sans">
                    {mseNote}
                </pre>
                <button
                    type="button"
                    onClick={copyMse}
                    className="rounded-lg bg-teal-700 hover:bg-teal-800 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                >
                    {copied ? "Copied!" : "Copy MSE Note"}
                </button>
            </Card>
        </div>
    )
}

function PaLab() {
    const [wt, setWt] = useState("70")
    const [htCm, setHtCm] = useState("172")
    const [dosePerKg, setDosePerKg] = useState("15")
    const [stockMg, setStockMg] = useState("250")
    const [stockMl, setStockMl] = useState("5")

    const [ivVol, setIvVol] = useState("1000")
    const [ivHours, setIvHours] = useState("8")
    const [dropFactor, setDropFactor] = useState("20")

    const [eye, setEye] = useState(4)
    const [verbal, setVerbal] = useState(5)
    const [motor, setMotor] = useState(6)

    const [curbC, setCurbC] = useState(false)
    const [curbU, setCurbU] = useState(false)
    const [curbR, setCurbR] = useState(false)
    const [curbB, setCurbB] = useState(false)
    const [curb65, setCurb65] = useState(false)

    const weight = num(wt), height = num(htCm)
    const totalDoseMg = weight * num(dosePerKg)
    const volToGive = num(stockMg) > 0 ? (totalDoseMg / num(stockMg)) * num(stockMl) : NaN
    const ivHrs = num(ivHours)
    const mlPerHr = ivHrs > 0 ? num(ivVol) / ivHrs : NaN
    const gttPerMin = ivHrs > 0 ? (num(ivVol) * num(dropFactor)) / (ivHrs * 60) : NaN
    const bsa = weight > 0 && height > 0 ? Math.sqrt((height * weight) / 3600) : NaN
    const bmi = weight > 0 && height > 0 ? weight / Math.pow(height / 100, 2) : NaN

    const gcs = eye + verbal + motor
    const gcsSeverity = gcs >= 13 ? "Mild (13–15)" : gcs >= 9 ? "Moderate (9–12)" : "Severe (3–8) — protect airway"
    const curbScore = [curbC, curbU, curbR, curbB, curb65].filter(Boolean).length
    const curbPlan =
        curbScore <= 1 ? "Low risk (0–1): consider outpatient care if stable" : curbScore === 2 ? "Moderate risk (2): short-stay / supervised admission" : "High risk (3–5): urgent inpatient management"

    return (
        <div className="space-y-4">
            <Card title="Weight-Based Dosage, IV Drip Rate & BSA / BMI" subtitle="Fast PA bedside checks (no obstetric Partograph clutter).">
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                    <Field label="Weight (kg)" value={wt} onChange={setWt} min="0.5" />
                    <Field label="Height (cm)" value={htCm} onChange={setHtCm} min="30" />
                    <Field label="Dose (mg/kg)" value={dosePerKg} onChange={setDosePerKg} min="0" />
                    <Field label="Stock Conc (mg)" value={stockMg} onChange={setStockMg} min="0.1" />
                    <Field label="per Stock Vol (mL)" value={stockMl} onChange={setStockMl} min="0.1" />
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <Stat label="Calculated Dose" value={`${fmt(totalDoseMg, 1)} mg`} />
                    <Stat label="Volume to Give" value={Number.isFinite(volToGive) ? `${fmt(volToGive, 2)} mL` : "—"} />
                    <Stat label="Mosteller BSA" value={Number.isFinite(bsa) ? `${fmt(bsa, 2)} m²` : "—"} />
                    <Stat label="BMI" value={Number.isFinite(bmi) ? `${fmt(bmi, 1)} kg/m²` : "—"} />
                </div>
                <div className="grid grid-cols-3 gap-3 pt-2 border-t border-slate-100">
                    <Field label="IV Volume (mL)" value={ivVol} onChange={setIvVol} min="1" />
                    <Field label="Duration (Hours)" value={ivHours} onChange={setIvHours} step="0.5" min="0.1" />
                    <label className="block space-y-1">
                        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-600">Giving Set</span>
                        <select
                            value={dropFactor}
                            onChange={(e) => setDropFactor(e.target.value)}
                            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900"
                        >
                            <option value="20">Macro (20 gtt/mL)</option>
                            <option value="15">Macro (15 gtt/mL)</option>
                            <option value="60">Micro / Paediatric (60 gtt/mL)</option>
                        </select>
                    </label>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <Stat label="Pump Rate" value={Number.isFinite(mlPerHr) ? `${fmt(mlPerHr, 1)} mL/hr` : "—"} />
                    <Stat label="Manual Drip Rate" value={Number.isFinite(gttPerMin) ? `${Math.round(gttPerMin)} gtt/min` : "—"} hint={`Exact: ${fmt(gttPerMin, 1)}`} />
                </div>
            </Card>

            <Card title="Glasgow Coma Scale (GCS) & CURB-65 Pneumonia Score">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <label className="block space-y-1">
                        <span className="text-[11px] font-bold uppercase text-slate-600">Eye Opening (E)</span>
                        <select value={eye} onChange={(e) => setEye(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                            <option value={4}>4 — Spontaneous</option>
                            <option value={3}>3 — To speech</option>
                            <option value={2}>2 — To pain/pressure</option>
                            <option value={1}>1 — None</option>
                        </select>
                    </label>
                    <label className="block space-y-1">
                        <span className="text-[11px] font-bold uppercase text-slate-600">Verbal Response (V)</span>
                        <select value={verbal} onChange={(e) => setVerbal(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                            <option value={5}>5 — Oriented</option>
                            <option value={4}>4 — Confused</option>
                            <option value={3}>3 — Words</option>
                            <option value={2}>2 — Sounds</option>
                            <option value={1}>1 — None</option>
                        </select>
                    </label>
                    <label className="block space-y-1">
                        <span className="text-[11px] font-bold uppercase text-slate-600">Motor Response (M)</span>
                        <select value={motor} onChange={(e) => setMotor(Number(e.target.value))} className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm">
                            <option value={6}>6 — Obeys commands</option>
                            <option value={5}>5 — Localizes pain</option>
                            <option value={4}>4 — Withdraws from pain</option>
                            <option value={3}>3 — Flexion (decorticate)</option>
                            <option value={2}>2 — Extension (decerebrate)</option>
                            <option value={1}>1 — None</option>
                        </select>
                    </label>
                </div>
                <Stat label="GCS Score" value={`${gcs} / 15 (E${eye} V${verbal} M${motor})`} hint={gcsSeverity} />

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2 pt-2 border-t border-slate-100">
                    {[
                        ["C — Confusion", curbC, setCurbC],
                        ["U — Urea > 7 mmol/L", curbU, setCurbU],
                        ["R — RR ≥ 30 /min", curbR, setCurbR],
                        ["B — SBP < 90 or DBP ≤ 60", curbB, setCurbB],
                        ["65 — Age ≥ 65 yrs", curb65, setCurb65],
                    ].map(([lbl, checked, setter]) => (
                        <label key={lbl as string} className="flex items-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-semibold text-slate-800 cursor-pointer">
                            <input
                                type="checkbox"
                                checked={checked as boolean}
                                onChange={(e) => (setter as (v: boolean) => void)(e.target.checked)}
                            />
                            <span>{lbl as string}</span>
                        </label>
                    ))}
                </div>
                <Stat label="CURB-65 Score" value={`${curbScore} / 5`} hint={curbPlan} />
            </Card>
        </div>
    )
}


const MASTERY_STORAGE_KEY = "nursify_allied_osce_mastery_v1"

function loadMastery(): Record<string, { score: number; total: number }> {
    try {
        const raw = localStorage.getItem(MASTERY_STORAGE_KEY)
        return raw ? JSON.parse(raw) : {}
    } catch {
        return {}
    }
}

function OsceWorkstation({ track }: { track: AlliedTrack }) {
    const stations = useMemo(
        () => ALLIED_PRACTICAL_STATIONS.filter((s) => s.track === track),
        [track]
    )
    const [selectedId, setSelectedId] = useState<string>(stations[0]?.id ?? "")
    const [answers, setAnswers] = useState<Record<string, number>>({})
    const [submitted, setSubmitted] = useState(false)
    const [timerRunning, setTimerRunning] = useState(false)
    const [secondsLeft, setSecondsLeft] = useState(480)
    const [mastery, setMastery] = useState<Record<string, { score: number; total: number }>>(loadMastery)

    useEffect(() => {
        const first = stations[0]
        setSelectedId(first?.id ?? "")
        setAnswers({})
        setSubmitted(false)
        setTimerRunning(false)
        setSecondsLeft((first?.durationMinutes ?? 8) * 60)
    }, [track, stations])

    const activeStation: PracticalStation | undefined =
        stations.find((s) => s.id === selectedId) ?? stations[0]

    useEffect(() => {
        if (!timerRunning || submitted) return
        const id = window.setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev <= 1) {
                    setTimerRunning(false)
                    return 0
                }
                return prev - 1
            })
        }, 1000)
        return () => window.clearInterval(id)
    }, [timerRunning, submitted])

    if (!activeStation) return null

    const totalSteps = activeStation.steps.length
    const answeredCount = activeStation.steps.filter((st) => answers[st.id] !== undefined).length
    const correctCount = activeStation.steps.filter((st) => answers[st.id] === st.correctIndex).length
    const pct = totalSteps > 0 ? Math.round((correctCount / totalSteps) * 100) : 0
    const passed = pct >= 60

    const mins = Math.floor(secondsLeft / 60)
    const secs = secondsLeft % 60
    const timeFormatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`

    function selectStation(st: PracticalStation) {
        setSelectedId(st.id)
        setAnswers({})
        setSubmitted(false)
        setTimerRunning(false)
        setSecondsLeft(st.durationMinutes * 60)
    }

    function handleGrade() {
        setSubmitted(true)
        setTimerRunning(false)
        const next = {
            ...mastery,
            [activeStation!.id]: { score: correctCount, total: totalSteps },
        }
        setMastery(next)
        try {
            localStorage.setItem(MASTERY_STORAGE_KEY, JSON.stringify(next))
        } catch {}
    }

    function handleReset() {
        setAnswers({})
        setSubmitted(false)
        setTimerRunning(false)
        setSecondsLeft(activeStation!.durationMinutes * 60)
    }

    const completedInTrack = stations.filter((s) => {
        const m = mastery[s.id]
        return m && m.total > 0 && m.score / m.total >= 0.6
    }).length

    return (
        <div className="space-y-4">
            <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <p className="text-xs font-extrabold uppercase tracking-wider text-teal-800">
                        {track} Licensure Practical Readiness • 60% Pass Benchmark
                    </p>
                    <p className="text-sm font-bold text-slate-900 mt-0.5">
                        {completedInTrack} of {stations.length} {track} Practical Stations Passed
                    </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                    <span
                        className={`rounded-xl border px-3 py-1.5 text-xs font-mono font-extrabold tabular-nums ${
                            secondsLeft <= 60 && timerRunning
                                ? "border-rose-300 bg-rose-50 text-rose-800"
                                : "border-slate-300 bg-white text-slate-900"
                        }`}
                    >
                        OSCE Clock: {timeFormatted}
                    </span>
                    <button
                        type="button"
                        onClick={() => setTimerRunning((v) => !v)}
                        disabled={submitted || secondsLeft === 0}
                        className="rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                        {timerRunning ? "Pause Timer" : "Start Timed Drill"}
                    </button>
                </div>
            </div>

            {stations.length > 1 && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {stations.map((st, idx) => {
                        const m = mastery[st.id]
                        const stPassed = m && m.total > 0 && m.score / m.total >= 0.6
                        const isSel = st.id === activeStation.id
                        return (
                            <button
                                key={st.id}
                                type="button"
                                onClick={() => selectStation(st)}
                                className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                                    isSel
                                        ? "border-teal-700 bg-teal-50/90 ring-2 ring-teal-600/20"
                                        : "border-slate-200 bg-white hover:bg-slate-50"
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-[11px] font-extrabold uppercase tracking-wide text-teal-800">
                                        Station {idx + 1}
                                    </span>
                                    {stPassed ? (
                                        <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[10px] font-extrabold">
                                            PASSED ({m.score}/{m.total})
                                        </span>
                                    ) : (
                                        <span className="text-[10px] font-semibold text-slate-500">
                                            {st.durationMinutes} min
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs font-extrabold text-slate-900 mt-1 line-clamp-2">
                                    {st.title}
                                </p>
                            </button>
                        )
                    })}
                </div>
            )}

            <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xs space-y-5">
                <div className="border-b border-slate-100 pb-4">
                    <div className="flex flex-wrap items-center gap-2 text-[11px] font-bold uppercase tracking-wide text-teal-800">
                        <span className="rounded-md bg-teal-50 border border-teal-200 px-2 py-0.5">
                            {activeStation.competencyTag}
                        </span>
                        <span className="text-slate-500">• {activeStation.setting}</span>
                    </div>
                    <h2 className="text-lg font-extrabold text-slate-900 mt-2">{activeStation.title}</h2>
                    <p className="text-sm text-slate-700 mt-1.5 leading-relaxed">{activeStation.scenarioBrief}</p>
                </div>

                <div className="space-y-5">
                    {activeStation.steps.map((step, sIdx) => {
                        const chosen = answers[step.id]
                        return (
                            <div key={step.id} className="rounded-xl border border-slate-200 bg-slate-50/60 p-4 space-y-3">
                                <p className="text-xs font-extrabold uppercase tracking-wide text-teal-800">
                                    Task {sIdx + 1} of {totalSteps}
                                </p>
                                {step.artifactBody && (
                                    <div className="rounded-lg border border-amber-200 bg-amber-50/80 p-3 text-xs">
                                        <p className="font-extrabold text-amber-900 uppercase tracking-wide text-[11px]">
                                            {step.artifactLabel || "Station Exhibit"}
                                        </p>
                                        <p className="font-mono text-slate-800 mt-1">{step.artifactBody}</p>
                                    </div>
                                )}
                                <p className="text-sm font-bold text-slate-900">{step.prompt}</p>
                                <div className="space-y-2">
                                    {step.options.map((opt, oIdx) => {
                                        const isPicked = chosen === oIdx
                                        const isRight = oIdx === step.correctIndex
                                        let cls = "border-slate-200 bg-white text-slate-800 hover:border-teal-400"
                                        if (submitted) {
                                            if (isRight) cls = "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold"
                                            else if (isPicked) cls = "border-rose-400 bg-rose-50 text-rose-950"
                                            else cls = "border-slate-200 bg-white/70 text-slate-500"
                                        } else if (isPicked) {
                                            cls = "border-teal-700 bg-teal-50 text-teal-950 font-semibold ring-2 ring-teal-600/20"
                                        }
                                        return (
                                            <button
                                                key={opt}
                                                type="button"
                                                disabled={submitted}
                                                onClick={() => setAnswers((prev) => ({ ...prev, [step.id]: oIdx }))}
                                                className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition cursor-pointer ${cls}`}
                                            >
                                                <span className="font-extrabold mr-2">{String.fromCharCode(65 + oIdx)}.</span>
                                                {opt}
                                            </button>
                                        )
                                    })}
                                </div>
                                {submitted && (
                                    <div
                                        className={`rounded-lg border p-3 text-xs leading-relaxed ${
                                            chosen === step.correctIndex
                                                ? "border-emerald-300 bg-emerald-50/90 text-emerald-950"
                                                : "border-amber-300 bg-amber-50/90 text-amber-950"
                                        }`}
                                    >
                                        <span className="font-extrabold">
                                            {chosen === step.correctIndex ? "Correct — " : "Examiner Rationale — "}
                                        </span>
                                        {step.rationale}
                                    </div>
                                )}
                            </div>
                        )
                    })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-100">
                    {!submitted ? (
                        <button
                            type="button"
                            disabled={answeredCount < totalSteps}
                            onClick={handleGrade}
                            className="rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white cursor-pointer"
                        >
                            Submit Station for Examiner Grading ({answeredCount}/{totalSteps})
                        </button>
                    ) : (
                        <div className="flex flex-wrap items-center gap-3">
                            <div
                                className={`rounded-xl border px-4 py-2 text-xs sm:text-sm font-extrabold ${
                                    passed
                                        ? "border-emerald-300 bg-emerald-50 text-emerald-900"
                                        : "border-rose-300 bg-rose-50 text-rose-900"
                                }`}
                            >
                                Score: {correctCount}/{totalSteps} ({pct}%) —{" "}
                                {passed ? "PASS (Licensure Standard Met)" : "BELOW 60% — Review Rationales & Retry"}
                            </div>
                            <button
                                type="button"
                                onClick={handleReset}
                                className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 px-4 py-2 text-xs font-extrabold text-slate-800 cursor-pointer"
                            >
                                Retry Station
                            </button>
                        </div>
                    )}
                </div>
            </section>
        </div>
    )
}

export default function AlliedLabPage() {
    const { user } = useAuth()
    const [searchParams, setSearchParams] = useSearchParams()
    const isNmcStudent = isNursingProgram(user?.program)
    const queryTrack = searchParams.get("track")
    const defaultTrack = queryTrack && VALID_TRACKS.has(queryTrack.toUpperCase())
        ? toAlliedTrack(queryTrack)
        : toAlliedTrack(user?.program)
    const [activeTrack, setActiveTrack] = useState<AlliedTrack>(defaultTrack)
    const mParam = searchParams.get("mode")
    const fallbackMode = isNmcStudent ? "sprint" : "osce"
    const [labMode, setLabMode] = useState<"osce" | "sprint" | "spotter" | "medterm" | "weakareas" | "calculators">(
        mParam === "osce" || mParam === "calculators" || mParam === "sprint" || mParam === "spotter" || mParam === "medterm" || mParam === "weakareas"
            ? mParam
            : fallbackMode
    )

    useEffect(() => {
        if (queryTrack && VALID_TRACKS.has(queryTrack.toUpperCase())) {
            setActiveTrack(toAlliedTrack(queryTrack))
        } else if (user?.program) {
            setActiveTrack(toAlliedTrack(user.program))
        }
    }, [queryTrack, user?.program])

    useEffect(() => {
        if (mParam === "osce" || mParam === "calculators" || mParam === "sprint" || mParam === "spotter" || mParam === "medterm" || mParam === "weakareas") {
            setLabMode(mParam)
        }
    }, [mParam])

    function selectTrack(code: AlliedTrack) {
        setActiveTrack(code)
        const nextParams: Record<string, string> = { track: code }
        if (labMode !== fallbackMode) nextParams.mode = labMode
        setSearchParams(nextParams, { replace: true })
    }

    const isNmcMode = activeTrack === "NMC"
    const council = isNmcMode ? "N&MC" : getRegulatoryCouncilCode(activeTrack)
    const headerTitle = isNmcMode
        ? `${getProgramLabel(user?.program)} Clinical & Terminology Lab`
        : `${getProgramLabel(activeTrack)} Workstation`

    return (
        <AppShell>
            <div className="max-w-5xl mx-auto space-y-4 pb-24">
                <header className="rounded-2xl bg-gradient-to-r from-teal-900 via-teal-800 to-emerald-800 p-4 sm:p-6 text-white shadow-xs">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <span className="inline-flex items-center rounded-full bg-white/15 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-teal-100">
                                {council} Clinical Lab • Works Offline
                            </span>
                            <h1 className="text-lg sm:text-2xl font-extrabold tracking-tight mt-1.5">
                                {headerTitle}
                            </h1>
                        </div>
                        <div className="flex items-center gap-2">
                            <Link
                                to={isNmcMode ? "/reference-atlas" : `/reference-atlas?track=${activeTrack}`}
                                className="rounded-xl bg-white/15 hover:bg-white/25 border border-white/20 px-3.5 py-2 text-xs sm:text-sm font-bold text-white"
                            >
                                {isNmcMode ? "Ward Ref Atlas" : "Reference Atlas"}
                            </Link>
                            <Link
                                to={isNmcMode ? "/theory-practical" : `/reference-atlas?tool=viva&track=${activeTrack}`}
                                className="rounded-xl bg-white hover:bg-teal-50 px-3.5 py-2 text-xs sm:text-sm font-extrabold text-teal-900"
                            >
                                {isNmcMode ? "OSCE Guides" : "Viva Timer"}
                            </Link>
                        </div>
                    </div>
                </header>

                <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs space-y-3">
                    {!isNmcMode && (
                        <>
                            <div className="grid grid-cols-4 sm:grid-cols-7 gap-1.5">
                                {TRACKS.map((tr) => (
                                    <button
                                        key={tr.code}
                                        type="button"
                                        onClick={() => selectTrack(tr.code)}
                                        className={`rounded-xl py-2 text-center text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                                            activeTrack === tr.code
                                                ? "bg-teal-700 text-white shadow-2xs"
                                                : "bg-slate-100 text-slate-700 hover:bg-teal-50 hover:text-teal-900"
                                        }`}
                                    >
                                        {tr.short}
                                    </button>
                                ))}
                            </div>
                            <p className="text-xs sm:text-sm font-semibold text-teal-900 bg-teal-50/80 border border-teal-100 rounded-xl px-3 py-2">
                                Track Focus: {TRACKS.find((t) => t.code === activeTrack)?.focus}
                            </p>
                        </>
                    )}

                    <div className={`grid ${isNmcMode ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-2 sm:grid-cols-3 lg:grid-cols-6"} gap-2`}>
                        {(isNmcMode
                            ? ([
                                  { id: "sprint", label: "Daily 10-Q Sprint" },
                                  { id: "spotter", label: "60s Ward Spotters" },
                                  { id: "medterm", label: "Med Term & Abbr" },
                                  { id: "weakareas", label: "Weak Areas Deck" },
                              ] as const)
                            : ([
                                  { id: "osce", label: "OSCE Stations" },
                                  { id: "sprint", label: "Daily 10-Q Sprint" },
                                  { id: "spotter", label: "60s Spotters" },
                                  { id: "medterm", label: "Med Term & Abbr" },
                                  { id: "weakareas", label: "Weak Areas" },
                                  { id: "calculators", label: "Calculators" },
                              ] as const)
                        ).map((tab) => (
                            <button
                                key={tab.id}
                                type="button"
                                onClick={() => setLabMode(tab.id)}
                                className={`rounded-xl border px-3 py-2.5 text-center text-xs sm:text-sm font-extrabold transition cursor-pointer ${
                                    labMode === tab.id
                                        ? "border-teal-700 bg-teal-700 text-white shadow-2xs"
                                        : "border-slate-200 bg-slate-50/70 text-slate-800 hover:border-teal-400 hover:bg-white"
                                }`}
                            >
                                {tab.label}
                            </button>
                        ))}
                    </div>
                </div>

                {labMode === "osce" && <OsceWorkstation track={activeTrack} />}
                {labMode === "sprint" && <DailySprintWorkstation track={activeTrack} />}
                {labMode === "spotter" && <RapidSpotterWorkstation track={activeTrack} />}
                {labMode === "medterm" && <MedTermDecoderLab track={activeTrack} />}
                {labMode === "weakareas" && <WeakAreasNotebook track={activeTrack} />}
                {labMode === "calculators" && (
                    <>
                        {activeTrack === "HIM" && <HimLab />}
                        {activeTrack === "DCE" && <DceLab />}
                        {activeTrack === "HP" && <HpLab />}
                        {activeTrack === "NUT" && <NutLab />}
                        {activeTrack === "MLS" && <MlsLab />}
                        {activeTrack === "CMH" && <CmhLab />}
                        {activeTrack === "PA" && <PaLab />}
                    </>
                )}
            </div>
        </AppShell>
    )
}
