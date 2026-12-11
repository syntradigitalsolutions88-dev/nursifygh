import api from "../api/client"
import { useEffect, useRef, useState } from "react"
import { Link } from "react-router-dom"
import { buildAiTutorUrl } from "../utils/tutorPrompt"

interface UnfoldingStage {
    stage: number
    timeLabel: string
    statusBadge: "STABLE" | "DETERIORATING" | "CRITICAL" | "RECOVERING"
    vitals: { bp: string; hr: string; rr: string; spo2: string; temp: string }
    wardUpdate: string
    question: string
    options: Array<{ id: string; text: string }>
    correctId: string
    rationale: string
}

interface UnfoldingCase {
    id: string
    shortLabel: string
    title: string
    cadre: string
    ward: string
    summary: string
    sbarHandover: string
    stages: UnfoldingStage[]
}

const UNFOLDING_CASES: UnfoldingCase[] = [
    {
        id: "unfold-eclampsia",
        shortLabel: "1. Eclampsia (MgSO4)",
        title: "Unfolding Obstetric Case: Severe Pre-Eclampsia to Eclamptic Crisis",
        cadre: "RM & RGN • Labour / Maternity Ward",
        ward: "Antenatal / Labour Ward",
        summary: "A 24-year-old G1P0 at 36 weeks gestation presents with frontal headache, epigastric pain, and 3+ proteinuria.",
        sbarHandover: "SBAR: 24yo G1P0 at 36w with severe pre-eclampsia. Loaded with Pritchard MgSO4; maintenance withheld at 4h for oliguria (18 mL/hr) and absent patellar reflexes; stabilized with 10% Calcium Gluconate and prepared for delivery + 24h postpartum MgSO4.",
        stages: [
            {
                stage: 1,
                timeLabel: "08:00 AM — Initial Admission",
                statusBadge: "DETERIORATING",
                vitals: { bp: "168/112 mmHg", hr: "104 bpm", rr: "20/min", spo2: "97%", temp: "37.0°C" },
                wardUpdate: "Patient reports blurring of vision and severe epigastric pain. Patellar reflexes are brisk (3+) with ankle clonus.",
                question: "Based on Ghana STG & Pritchard Regimen, what is your immediate priority pharmacological intervention?",
                options: [
                    { id: "a", text: "Administer MgSO4 4 g IV loading dose slowly over 5–10 min + 10 g deep IM (5 g in each buttock)" },
                    { id: "b", text: "Give Diazepam 10 mg IV bolus and observe BP every 2 hours" },
                    { id: "c", text: "Start Oxytocin 10 IU in 1 L Normal Saline to induce immediate vaginal birth first" },
                ],
                correctId: "a",
                rationale: "Magnesium Sulfate (Pritchard loading dose: 4 g IV of 20% + 10 g deep IM of 50%) is the drug of choice to prevent and control eclamptic seizures in severe pre-eclampsia.",
            },
            {
                stage: 2,
                timeLabel: "12:15 PM — 4 Hours Later (Maintenance Check)",
                statusBadge: "CRITICAL",
                vitals: { bp: "146/94 mmHg", hr: "78 bpm", rr: "11/min", spo2: "91%", temp: "36.8°C" },
                wardUpdate: "Before giving the next 5 g IM maintenance dose of MgSO4, you assess the patient: urine output is 18 mL/hr over the last 2 hours, RR is 11/min, and patellar reflexes are absent.",
                question: "What is your immediate bedside nursing action?",
                options: [
                    { id: "a", text: "Give half the maintenance dose (2.5 g IM) and recheck in 1 hour" },
                    { id: "b", text: "Withhold MgSO4 immediately, support airway/oxygen, and prepare 10% Calcium Gluconate 10 mL IV slowly" },
                    { id: "c", text: "Administer IV Frusemide 40 mg to force urine output above 30 mL/hr before giving MgSO4" },
                ],
                correctId: "b",
                rationale: "Absent patellar reflexes, RR < 16/min, and oliguria (< 30 mL/hr) signal Magnesium Sulfate toxicity. Withhold MgSO4 immediately and administer its antidote: 10% Calcium Gluconate (1 g / 10 mL) IV over 10 minutes.",
            },
            {
                stage: 3,
                timeLabel: "02:30 PM — Post-Stabilization & Delivery Planning",
                statusBadge: "RECOVERING",
                vitals: { bp: "138/88 mmHg", hr: "84 bpm", rr: "18/min", spo2: "98%", temp: "36.9°C" },
                wardUpdate: "Respiratory rate and reflexes have normalized. Fetal heart rate is 144 bpm (reassuring). The obstetric team plans definitive management.",
                question: "Which statement accurately guides definitive cure and postpartum monitoring?",
                options: [
                    { id: "a", text: "Stop all antihypertensives and MgSO4 the moment the placenta is delivered" },
                    { id: "b", text: "Delivery of the placenta is the only definitive cure, and MgSO4 must continue for 24 hours after delivery or the last fit" },
                    { id: "c", text: "Discharge the mother 6 hours postpartum once blood pressure drops below 140/90 mmHg" },
                ],
                correctId: "b",
                rationale: "Up to 30% of eclamptic seizures occur postpartum. Continue MgSO4 and close neurological/BP/urine monitoring for at least 24 hours after delivery or the last seizure.",
            },
        ],
    },
    {
        id: "unfold-dka",
        shortLabel: "2. DKA Crisis",
        title: "Unfolding Medical Case: Diabetic Ketoacidosis (DKA) Ward Deterioration",
        cadre: "RGN & NAC • Male/Female Medical Ward",
        ward: "Acute Medical Bay",
        summary: "A 19-year-old known Type 1 Diabetic arrives drowsy with Kussmaul breathing, fruity breath, and RBS 28.4 mmol/L.",
        sbarHandover: "SBAR: 19yo T1DM admitted in DKA (RBS 28.4 mmol/L). Resuscitated with 1 L 0.9% NS in Hour 1; insulin held until K+ corrected from 2.9 to 4.1 mmol/L; 5% Dextrose added once RBS reached 13.8 mmol/L while clearing ketones.",
        stages: [
            {
                stage: 1,
                timeLabel: "09:10 AM — Casualty Arrival",
                statusBadge: "CRITICAL",
                vitals: { bp: "88/54 mmHg", hr: "126 bpm", rr: "32/min", spo2: "96%", temp: "37.4°C" },
                wardUpdate: "Mucous membranes are parched, capillary refill is 4 seconds, and serum electrolytes are pending.",
                question: "What is your FIRST life-saving intervention in Hour 1?",
                options: [
                    { id: "a", text: "Administer Soluble Insulin 20 units IV stat bolus immediately" },
                    { id: "b", text: "Establish two wide-bore IV lines and infuse 1 Litre of 0.9% Normal Saline over the first hour" },
                    { id: "c", text: "Infuse 5% Dextrose in Water to prevent cerebral oedema" },
                ],
                correctId: "b",
                rationale: "Severe hypovolaemia kills first in DKA. Isotonic crystalloid (0.9% Normal Saline 1 L in Hour 1) restores intravascular volume and renal perfusion before insulin is started.",
            },
            {
                stage: 2,
                timeLabel: "10:15 AM — Lab Electrolytes Return",
                statusBadge: "DETERIORATING",
                vitals: { bp: "102/66 mmHg", hr: "112 bpm", rr: "26/min", spo2: "97%", temp: "37.2°C" },
                wardUpdate: "First litre of Normal Saline has infused. Urgent lab results show Serum Potassium (K+) = 2.9 mmol/L and RBS = 24.6 mmol/L.",
                question: "How must you manage the insulin infusion right now?",
                options: [
                    { id: "a", text: "Hold insulin, add Potassium Chloride (KCl) to IV Normal Saline replacement, and recheck K+ >= 3.3 mmol/L first" },
                    { id: "b", text: "Start Regular Insulin at 0.1 units/kg/hr immediately and give KCl as an undiluted IV push" },
                    { id: "c", text: "Switch to subcutaneous NPH insulin so potassium drops more slowly" },
                ],
                correctId: "a",
                rationale: "Insulin drives extracellular potassium into cells, which can trigger fatal cardiac arrhythmias if K+ < 3.3 mmol/L. Replace potassium via diluted IV infusion first (never IV push).",
            },
            {
                stage: 3,
                timeLabel: "01:30 PM — Afternoon Ward Reassessment",
                statusBadge: "RECOVERING",
                vitals: { bp: "114/72 mmHg", hr: "90 bpm", rr: "18/min", spo2: "99%", temp: "37.0°C" },
                wardUpdate: "K+ is now 4.1 mmol/L, IV Soluble Insulin is running at 0.1 units/kg/hr, and bedside RBS drops to 13.8 mmol/L while urine ketones remain 2+.",
                question: "What adjustment is required at RBS ~14 mmol/L?",
                options: [
                    { id: "a", text: "Stop the IV insulin infusion immediately because blood glucose is below 15 mmol/L" },
                    { id: "b", text: "Add 5% Dextrose IV alongside ongoing insulin until ketonaemia/acidosis resolves" },
                    { id: "c", text: "Remove all IV lines and encourage oral Lucozade only" },
                ],
                correctId: "b",
                rationale: "Blood glucose falls faster than ketone clearance. Add 5% Dextrose when RBS reaches ~14 mmol/L while continuing insulin until ketones clear and anion gap closes.",
            },
        ],
    },
    {
        id: "unfold-pph",
        shortLabel: "3. Primary PPH",
        title: "Unfolding Maternity Case: Primary Postpartum Haemorrhage (PPH)",
        cadre: "RM & RGN • Labour / Postnatal Ward",
        ward: "Delivery Suite",
        summary: "Twenty minutes after spontaneous vaginal delivery of a 4.1 kg macrosomic baby, a multiparous mother soaks two pads with bright red blood (~700 mL).",
        sbarHandover: "SBAR: Multiparous mother with Primary PPH (~700 mL) 20 min post-delivery of 4.1 kg infant due to uterine atony. Managed with bimanual fundal massage, Oxytocin 10 IU + 40 IU infusion, TXA 1 g IV within 3h, bladder catheterization, and crossmatched whole blood.",
        stages: [
            {
                stage: 1,
                timeLabel: "11:20 AM — Immediate Post-Delivery Bleeding",
                statusBadge: "CRITICAL",
                vitals: { bp: "92/58 mmHg", hr: "124 bpm", rr: "24/min", spo2: "95%", temp: "36.7°C" },
                wardUpdate: "On abdominal palpation, the uterine fundus feels soft and boggy above the umbilicus. Placenta was delivered complete.",
                question: "What is the most likely cause (4 Ts) and your immediate first bedside action?",
                options: [
                    { id: "a", text: "Uterine atony (Tone) — call for help, perform immediate firm fundal uterine massage, and give Oxytocin 10 IU IV/IM" },
                    { id: "b", text: "Thrombin coagulopathy — wait 30 minutes for clotting profile before touching the abdomen" },
                    { id: "c", text: "Inverted uterus — apply downward traction on the cervical lip" },
                ],
                correctId: "a",
                rationale: "Uterine atony accounts for ~70% of Primary PPH, especially after macrosomia or multiparity. Shout for help, massage the boggy fundus immediately, and administer Oxytocin 10 IU.",
            },
            {
                stage: 2,
                timeLabel: "11:35 AM — Ongoing Oozing Despite Initial Oxytocin",
                statusBadge: "DETERIORATING",
                vitals: { bp: "86/50 mmHg", hr: "132 bpm", rr: "26/min", spo2: "94%", temp: "36.5°C" },
                wardUpdate: "Two 16G IV cannulae are sited with warm Ringer's Lactate running. Estimated blood loss is now 1,100 mL.",
                question: "Which antifibrinolytic drug and bladder intervention are indicated right now per Ghana STG / WHO PPH bundle?",
                options: [
                    { id: "a", text: "Tranexamic Acid (TXA) 1 g IV over 10 minutes (within 3 hours of birth) and empty the bladder via Foley catheter" },
                    { id: "b", text: "Oral Aspirin 300 mg and restrict all IV fluids to prevent pulmonary oedema" },
                    { id: "c", text: "Vitamin K 1 mg IM and keep the bladder full to compress the uterus" },
                ],
                correctId: "a",
                rationale: "Tranexamic Acid 1 g IV given within 3 hours of birth significantly reduces PPH mortality, and catheterizing the bladder prevents a full bladder from displacing the uterus and worsening atony.",
            },
            {
                stage: 3,
                timeLabel: "12:15 PM — Haemodynamic Stabilization",
                statusBadge: "RECOVERING",
                vitals: { bp: "108/68 mmHg", hr: "96 bpm", rr: "18/min", spo2: "98%", temp: "36.8°C" },
                wardUpdate: "Uterus is now well contracted and central; 1 unit of crossmatched whole blood is transfusing smoothly.",
                question: "Which ongoing bedside observation best confirms restored end-organ perfusion?",
                options: [
                    { id: "a", text: "Hourly urine output >= 30 mL/hr, firm central fundus, and narrowing shock index (HR / SBP < 0.9)" },
                    { id: "b", text: "Checking blood pressure once every 4 hours while the patient sleeps" },
                    { id: "c", text: "Removing the Foley catheter immediately so the patient can walk to the washroom" },
                ],
                correctId: "a",
                rationale: "Hourly urine output >= 30 mL/hr, a firmly contracted central uterus, and Shock Index (HR ÷ SBP) returning below 0.9 confirm effective resuscitation.",
            },
        ],
    },
    {
        id: "unfold-malaria",
        shortLabel: "4. Paediatric Malaria",
        title: "Unfolding Paediatric Case: Severe Malaria & Hypoglycaemia",
        cadre: "RGN, CHN & NAP • Children's Emergency Ward",
        ward: "Paediatric Emergency Unit",
        summary: "A 3-year-old boy (weight 14 kg) is brought in unable to drink, lethargic, with high fever and RDT positive for P. falciparum.",
        sbarHandover: "SBAR: 3yo male (14 kg) with severe P. falciparum malaria and hypoglycaemia (RBS 2.1 mmol/L). Treated with 10% Dextrose 2 mL/kg IV bolus and IV Artesunate 3.0 mg/kg at 0h, 12h, 24h; transitioned to 3-day oral Artemether-Lumefantrine once tolerating feeds.",
        stages: [
            {
                stage: 1,
                timeLabel: "03:00 PM — Paediatric Triage",
                statusBadge: "CRITICAL",
                vitals: { bp: "84/50 mmHg", hr: "148 bpm", rr: "44/min", spo2: "94%", temp: "39.6°C" },
                wardUpdate: "Child is prostrate (unable to sit unsupported) and bedside glucometer reads RBS = 2.1 mmol/L.",
                question: "What is your FIRST immediate intervention before starting antimalarial infusion?",
                options: [
                    { id: "a", text: "Correct hypoglycaemia immediately with 10% Dextrose 2 mL/kg (28 mL) IV slow bolus, then start IV Artesunate" },
                    { id: "b", text: "Give oral Artemether-Lumefantrine tablets crushed in water via spoon" },
                    { id: "c", text: "Administer Sulfadoxine-Pyrimethamine (SP) single dose IM" },
                ],
                correctId: "a",
                rationale: "In children, RBS < 2.2 mmol/L (or < 3.0 mmol/L in severe malaria) is rapidly fatal—correct immediately with 10% Dextrose 2 mL/kg IV, never give oral drugs to a prostrate child, and never use SP for acute malaria.",
            },
            {
                stage: 2,
                timeLabel: "03:20 PM — Ghana STG Severe Malaria Dosing",
                statusBadge: "DETERIORATING",
                vitals: { bp: "88/54 mmHg", hr: "140 bpm", rr: "40/min", spo2: "96%", temp: "39.1°C" },
                wardUpdate: "Repeat RBS is 5.4 mmol/L. You are preparing Parenteral Artesunate for this 14 kg child.",
                question: "What is the exact Ghana STG IV Artesunate dose and schedule for a child weighing under 20 kg?",
                options: [
                    { id: "a", text: "3.0 mg/kg IV/IM (42 mg) at 0 hours, 12 hours, and 24 hours, then once daily until oral tolerance" },
                    { id: "b", text: "2.4 mg/kg IV once weekly for 3 weeks" },
                    { id: "c", text: "10 mg/kg IV stat followed by 5 mg/kg every 6 hours" },
                ],
                correctId: "a",
                rationale: "Per Ghana STG / WHO guidelines, children < 20 kg require a higher weight-based dose of Artesunate (3.0 mg/kg vs 2.4 mg/kg for >= 20 kg) at 0, 12, and 24 hours.",
            },
            {
                stage: 3,
                timeLabel: "Next Day — Clinical Recovery",
                statusBadge: "RECOVERING",
                vitals: { bp: "96/60 mmHg", hr: "110 bpm", rr: "28/min", spo2: "99%", temp: "37.2°C" },
                wardUpdate: "After 3 parenteral doses of Artesunate (24 hours), the child is alert, afebrile, and drinking porridge without vomiting.",
                question: "How must treatment be completed upon discharge?",
                options: [
                    { id: "a", text: "Stop all antimalarials because 3 IV doses of Artesunate provide complete radical cure" },
                    { id: "b", text: "Administer a full 3-day course of oral Artemether-Lumefantrine (ACT) starting at least 4 hours after the last IV Artesunate dose" },
                    { id: "c", text: "Give Quinine syrup for 1 day only" },
                ],
                correctId: "b",
                rationale: "Parenteral Artesunate must ALWAYS be followed by a complete 3-day oral ACT course (such as Artemether-Lumefantrine) once the patient can tolerate oral medication to prevent recrudescence.",
            },
        ],
    },
]

export default function UnfoldingWardCases() {
    useEffect(() => {
        const k = "nursify_feat_ping_UNFOLDING_WARD_CASES"
        try {
            const last = Number(sessionStorage.getItem(k) || "0")
            if (Date.now() - last < 15 * 60 * 1000) return
            sessionStorage.setItem(k, String(Date.now()))
        } catch {}
        api.post("/accounts/telemetry/event/", {
            event_type: "PAGE_VISIT",
            feature_key: "UNFOLDING_WARD_CASES",
            feature_label: "Unfolding Ward Simulations",
            route_path: "/cases#unfolding",
        }).catch(() => {})
    }, [])

    const [activeCaseId, setActiveCaseId] = useState<string>(UNFOLDING_CASES[0].id)
    const [stageIdx, setStageIdx] = useState<number>(0)
    const [answers, setAnswers] = useState<Record<string, string>>({})
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)

    const currentCase = UNFOLDING_CASES.find((c) => c.id === activeCaseId) || UNFOLDING_CASES[0]
    const stage = currentCase.stages[stageIdx]
    const answerKey = `${currentCase.id}-${stage.stage}`
    const chosen = answers[answerKey]
    const isAnswered = Boolean(chosen)
    const isCorrect = chosen === stage.correctId

    const totalCorrect = currentCase.stages.filter(
        (st) => answers[`${currentCase.id}-${st.stage}`] === st.correctId
    ).length
    const allCompleted = currentCase.stages.every((st) => Boolean(answers[`${currentCase.id}-${st.stage}`]))

    const speakText = (txt: string) => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) return
        try {
            window.speechSynthesis.cancel()
        } catch {}
        const u = new SpeechSynthesisUtterance(txt)
        u.rate = 0.94
        utteranceRef.current = u
        window.speechSynthesis.speak(u)
    }

    const selectCase = (id: string) => {
        setActiveCaseId(id)
        setStageIdx(0)
    }

    const resetCurrentCase = () => {
        setAnswers((prev) => {
            const copy = { ...prev }
            currentCase.stages.forEach((st) => delete copy[`${currentCase.id}-${st.stage}`])
            return copy
        })
        setStageIdx(0)
    }

    const badgeStyle =
        stage.statusBadge === "CRITICAL"
            ? "bg-rose-100 text-rose-900 border-rose-300"
            : stage.statusBadge === "DETERIORATING"
              ? "bg-amber-100 text-amber-900 border-amber-300"
              : "bg-emerald-100 text-emerald-900 border-emerald-300"

    return (
        <section className="rounded-2xl border border-teal-200 bg-white p-4 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-3">
                <div>
                    <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-teal-900">
                        4 Dynamic Unfolding Ward Simulations
                    </span>
                    <h2 className="text-lg sm:text-xl font-black text-slate-900 mt-1">
                        Progressive Deteriorating Patient Cases (Stage-by-Stage)
                    </h2>
                    <p className="text-xs text-slate-600">
                        Manage evolving ward vitals, lab shifts, and time-critical clinical decisions across 3 progressive stages.
                    </p>
                </div>
                <span className="rounded-full bg-slate-900 px-3 py-1 text-xs font-extrabold text-white">
                    Stage Score: {totalCorrect}/{currentCase.stages.length}
                </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {UNFOLDING_CASES.map((c) => (
                    <button
                        key={c.id}
                        type="button"
                        onClick={() => selectCase(c.id)}
                        className={`text-left rounded-xl border p-3 transition-all cursor-pointer ${
                            c.id === currentCase.id
                                ? "border-teal-700 bg-teal-50/80 shadow-2xs"
                                : "border-slate-200 bg-white hover:border-teal-300"
                        }`}
                    >
                        <p className="text-xs font-black text-teal-900">{c.shortLabel}</p>
                        <p className="text-[11px] text-slate-600 mt-0.5 line-clamp-1">{c.ward}</p>
                    </button>
                ))}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-lg bg-slate-900 px-2.5 py-1 text-xs font-extrabold text-white">
                            Stage {stage.stage} of {currentCase.stages.length}
                        </span>
                        <span className="text-xs font-bold text-slate-700">{stage.timeLabel}</span>
                    </div>
                    <div className="flex items-center gap-2">
                        <button
                            type="button"
                            onClick={() => speakText(`Stage ${stage.stage}. ${stage.wardUpdate}. ${stage.question}`)}
                            className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-2.5 py-1 text-[11px] font-extrabold text-slate-800 cursor-pointer"
                        >
                            🔊 Read Stage
                        </button>
                        <span className={`rounded-full border px-2.5 py-0.5 text-[11px] font-extrabold ${badgeStyle}`}>
                            {stage.statusBadge}
                        </span>
                    </div>
                </div>

                {/* Live Bedside Monitor Strip */}
                <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 rounded-xl bg-slate-950 p-3 text-white">
                    <div>
                        <p className="text-[10px] uppercase text-slate-400">BP</p>
                        <p className="text-xs sm:text-sm font-black text-rose-300">{stage.vitals.bp}</p>
                    </div>
                    <div>
                        <p className="text-[10px] uppercase text-slate-400">Pulse (HR)</p>
                        <p className="text-xs sm:text-sm font-black text-amber-300">{stage.vitals.hr}</p>
                    </div>
                    <div>
                        <p className="text-[10px] uppercase text-slate-400">Resp (RR)</p>
                        <p className="text-xs sm:text-sm font-black text-sky-300">{stage.vitals.rr}</p>
                    </div>
                    <div>
                        <p className="text-[10px] uppercase text-slate-400">SpO2</p>
                        <p className="text-xs sm:text-sm font-black text-emerald-300">{stage.vitals.spo2}</p>
                    </div>
                    <div>
                        <p className="text-[10px] uppercase text-slate-400">Temp</p>
                        <p className="text-xs sm:text-sm font-black text-white">{stage.vitals.temp}</p>
                    </div>
                </div>

                <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
                    <span className="font-extrabold text-slate-950">Ward Update: </span>
                    {stage.wardUpdate}
                </div>

                <p className="text-sm font-extrabold text-slate-900">{stage.question}</p>

                <div className="space-y-2">
                    {stage.options.map((opt) => {
                        const isThisChosen = chosen === opt.id
                        const isThisCorrect = opt.id === stage.correctId
                        let cls = "border-slate-200 bg-white hover:border-teal-400 text-slate-800"
                        if (isAnswered) {
                            if (isThisCorrect) cls = "border-emerald-500 bg-emerald-50 text-emerald-950 font-bold"
                            else if (isThisChosen) cls = "border-rose-400 bg-rose-50 text-rose-950"
                            else cls = "border-slate-200 bg-white opacity-70 text-slate-600"
                        }
                        return (
                            <button
                                key={opt.id}
                                type="button"
                                disabled={isAnswered}
                                onClick={() => setAnswers((prev) => ({ ...prev, [answerKey]: opt.id }))}
                                className={`w-full text-left rounded-xl border p-3.5 text-xs sm:text-sm transition-colors cursor-pointer ${cls}`}
                            >
                                <span className="font-mono font-extrabold uppercase mr-2">{opt.id}.</span>
                                {opt.text}
                            </button>
                        )
                    })}
                </div>

                {isAnswered && (
                    <div className={`rounded-xl border p-4 space-y-2.5 ${isCorrect ? "border-emerald-300 bg-emerald-50/90 text-emerald-950" : "border-amber-300 bg-amber-50/90 text-amber-950"}`}>
                        <p className="text-xs font-extrabold uppercase tracking-wider">
                            {isCorrect ? "✓ Sound Clinical Judgement" : "⚠ Clinical Priority Correction"}
                        </p>
                        <p className="text-xs sm:text-sm leading-relaxed">{stage.rationale}</p>

                        {allCompleted && (
                            <div className="rounded-xl border border-teal-300 bg-white p-3 text-xs text-slate-800 space-y-1.5">
                                <div className="flex items-center justify-between">
                                    <span className="font-extrabold text-teal-900">📋 Ward Handover Note (SBAR)</span>
                                    <button
                                        type="button"
                                        onClick={() => speakText(currentCase.sbarHandover)}
                                        className="rounded-lg border border-teal-200 bg-teal-50 px-2 py-0.5 text-[11px] font-bold text-teal-900 cursor-pointer"
                                    >
                                        🔊 Read Handover
                                    </button>
                                </div>
                                <p className="leading-relaxed">{currentCase.sbarHandover}</p>
                            </div>
                        )}

                        <div className="pt-1 flex flex-wrap items-center justify-between gap-2">
                            <Link
                                to={buildAiTutorUrl(`Debrief this unfolding ward case: ${currentCase.title} — ${stage.timeLabel}. Explain the pathophysiology and Ghana STG nursing priorities.`)}
                                className="text-xs font-extrabold text-teal-800 hover:underline"
                            >
                                Ask AI Tutor to Debrief This Stage →
                            </Link>
                            {stageIdx < currentCase.stages.length - 1 ? (
                                <button
                                    type="button"
                                    onClick={() => setStageIdx((s) => s + 1)}
                                    className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                                >
                                    Advance to Stage {stageIdx + 2} →
                                </button>
                            ) : (
                                <button
                                    type="button"
                                    onClick={resetCurrentCase}
                                    className="rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                                >
                                    Replay Unfolding Case
                                </button>
                            )}
                        </div>
                    </div>
                )}
            </div>
        </section>
    )
}
