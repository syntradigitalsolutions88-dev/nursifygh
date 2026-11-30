import api from "../api/client"
import { useState } from "react"

interface CarePlanCase {
    id: string
    program: string
    title: string
    patientSummary: string
    nandaOptions: string[]
    correctNandaIndex: number
    interventions: Array<{ text: string; isPriority: boolean }>
    nocOptions: string[]
    correctNocIndex: number
    examinerNote: string
}

const CARE_PLAN_CASES: CarePlanCase[] = [
    {
        id: "cp-eclampsia",
        program: "RM / RGN",
        title: "Severe Pre-Eclampsia at 37 Weeks Gestation",
        patientSummary:
            "A 29-year-old G2P1 at 37 weeks presents to the labour ward with BP 168/112 mmHg, 3+ proteinuria, severe frontal headache, blurred vision, and brisk patellar reflexes.",
        nandaOptions: [
            "Risk for Maternal-Fetal Injury / Ineffective Tissue Perfusion related to severe vasospasm and hypertension",
            "Imbalanced Nutrition: More Than Body Requirements related to dietary intake",
            "Deficient Diversional Activity related to hospital admission",
        ],
        correctNandaIndex: 0,
        interventions: [
            { text: "Administer prescribed IV/IM Magnesium Sulfate loading dose and monitor respiratory rate, urine output, and patellar reflexes", isPriority: true },
            { text: "Position patient in left lateral tilt and maintain quiet, low-stimulus seizure-precaution environment", isPriority: true },
            { text: "Monitor BP every 15 minutes and continuous/intermittent fetal heart rate", isPriority: true },
            { text: "Encourage vigorous ambulation around the corridor to reduce blood pressure", isPriority: false },
        ],
        nocOptions: [
            "Patient remains free of eclamptic seizures, BP stabilizes below 150/100 mmHg, and FHR stays 110–160 bpm within 2 hours",
            "Patient walks 500 metres unassisted within 1 hour of admission",
            "Patient tolerates a high-sodium diet before delivery",
        ],
        correctNocIndex: 0,
        examinerNote:
            "NMC midwifery examiners award top marks when seizure prophylaxis (MgSO4 toxicity checks: RR ≥16/min, urine ≥30 mL/hr, present knee jerk) and left-lateral positioning appear first.",
    },
    {
        id: "cp-psychosis",
        program: "RPN",
        title: "Acute Psychotic Episode with Command Hallucinations",
        patientSummary:
            "A 24-year-old male admitted to the psychiatric unit is pacing restlessly, muttering to unseen voices telling him to 'jump over the balcony', with poor sleep for 4 days.",
        nandaOptions: [
            "Risk for Self-Directed or Other-Directed Violence related to command auditory hallucinations and impaired reality testing",
            "Readiness for Enhanced Self-Care related to insight into illness",
            "Ineffective Airway Clearance related to excessive secretions",
        ],
        correctNandaIndex: 0,
        interventions: [
            { text: "Place patient on close 1:1 / continuous line-of-sight observation away from balconies or sharp hazards", isPriority: true },
            { text: "Use calm, brief, non-judgmental statements without validating or arguing about the voices", isPriority: true },
            { text: "Administer prescribed antipsychotic medication and observe for acute extrapyramidal side effects", isPriority: true },
            { text: "Challenge the patient aggressively to prove the voices are imaginary", isPriority: false },
        ],
        nocOptions: [
            "Patient remains free from physical harm and verbalizes decreased agitation and command distress within 24 hours",
            "Patient debates the reality of hallucinations with staff for 45 minutes",
            "Patient is discharged unsupervised within 2 hours",
        ],
        correctNocIndex: 0,
        examinerNote:
            "In RPN practicals, environmental safety and non-reinforcing therapeutic communication always precede cognitive insight work.",
    },
    {
        id: "cp-malaria",
        program: "RGN / CHN / NAC",
        title: "Severe Paediatric Malaria with Some Dehydration",
        patientSummary:
            "A 3-year-old child (14 kg) presents with axillary temperature 39.4°C, RDT positive for P. falciparum, sunken eyes, dry buccal mucosa, and slow skin pinch (<2 sec).",
        nandaOptions: [
            "Deficient Fluid Volume & Hyperthermia related to febrile illness and poor oral intake",
            "Chronic Low Self-Esteem related to developmental stage",
            "Urinary Retention related to prostatic hypertrophy",
        ],
        correctNandaIndex: 0,
        interventions: [
            { text: "Administer weight-based IV Artesunate (3.0 mg/kg for <20 kg) at 0, 12, and 24 hours as prescribed", isPriority: true },
            { text: "Initiate IMNCI Plan B supervised ORS therapy over 4 hours and monitor urine output", isPriority: true },
            { text: "Apply tepid sponging, expose lightly, and give prescribed paracetamol for fever control", isPriority: true },
            { text: "Wrap child tightly in heavy wool blankets to induce sweating", isPriority: false },
        ],
        nocOptions: [
            "Temperature decreases below 37.8°C, mucous membranes become moist, and child retains ORS without vomiting within 4 hours",
            "Child gains 3 kg of body weight within 6 hours",
            "Child sleeps continuously without neurological checks for 12 hours",
        ],
        correctNocIndex: 0,
        examinerNote:
            "Remember Ghana STG / NMC paediatric dosing: children weighing under 20 kg receive 3.0 mg/kg IV/IM Artesunate (vs 2.4 mg/kg for ≥20 kg).",
    },
    {
        id: "cp-postop",
        program: "RGN / NAC",
        title: "Immediate Post-Operative Exploratory Laparotomy",
        patientSummary:
            "A 41-year-old woman arrives in the recovery ward 20 minutes after general anaesthesia for laparotomy. She is drowsy, snoring lightly, with SpO2 93% on room air and surgical dressing dry.",
        nandaOptions: [
            "Ineffective Airway Clearance / Impaired Gas Exchange related to residual anaesthetic effects and decreased level of consciousness",
            "Risk for Caregiver Role Strain related to home discharge",
            "Impaired Dentition related to oral hygiene habits",
        ],
        correctNandaIndex: 0,
        interventions: [
            { text: "Perform head-tilt/chin-lift or jaw-thrust, position in recovery lateral position, and administer supplemental oxygen", isPriority: true },
            { text: "Monitor SpO2, respiratory rate, pulse, BP, and surgical dressing/drain output every 15 minutes", isPriority: true },
            { text: "Suction oropharyngeal secretions gently if needed and assess return of gag reflex", isPriority: true },
            { text: "Give 250 mL oral water immediately while patient is still drowsy", isPriority: false },
        ],
        nocOptions: [
            "Airway remains patent, SpO2 maintains ≥96%, and vital signs remain stable within baseline within 1 hour",
            "Patient consumes a full solid meal within 30 minutes of anaesthesia",
            "Patient removes surgical dressing independently",
        ],
        correctNocIndex: 0,
        examinerNote:
            "Airway and breathing (ABCDE) always take top priority in immediate post-anaesthesia recovery before oral intake.",
    },
]

const WARD_COMPETENCIES = [
    "Vital Signs, SpO2 & Pain Score Charting",
    "Aseptic Surgical Wound Dressing",
    "IV Cannulation & Drop-Rate Calculation",
    "IM (Ventrogluteal / Deltoid) & Z-Track Injection",
    "Sterile Urinary Catheterization",
    "Nasogastric (NG) Tube Insertion & Feeding Check",
    "Active-Phase WHO Partograph Plotting",
    "Focused Antenatal Palpation (Leopold's Maneuvers)",
    "Mental Status Examination (MSE) & Suicide Risk Screen",
    "Therapeutic De-escalation & Crisis Containment",
    "IMNCI Sick Child Classification & ORS Plan B",
    "EPI Cold-Chain & Vaccine Vial Monitor (VVM) Audit",
]

const LOGBOOK_STORAGE_KEY = "nursify_ward_logbook_v1"

export default function CarePlanLogbookSuite() {
    const [caseId, setCaseId] = useState<string>(CARE_PLAN_CASES[0].id)
    const [selectedNanda, setSelectedNanda] = useState<number | null>(null)
    const [checkedInterventions, setCheckedInterventions] = useState<number[]>([])
    const [selectedNoc, setSelectedNoc] = useState<number | null>(null)
    const [graded, setGraded] = useState(false)
    const [copiedPlan, setCopiedPlan] = useState(false)

    const [completedSkills, setCompletedSkills] = useState<string[]>(() => {
        try {
            const raw = localStorage.getItem(LOGBOOK_STORAGE_KEY)
            const parsed = raw ? JSON.parse(raw) : []
            return Array.isArray(parsed) ? parsed : []
        } catch {
            return []
        }
    })

    const activeCase = CARE_PLAN_CASES.find((c) => c.id === caseId) || CARE_PLAN_CASES[0]

    function switchCase(nextId: string) {
        setCaseId(nextId)
        setSelectedNanda(null)
        setCheckedInterventions([])
        setSelectedNoc(null)
        setGraded(false)
    }

    function toggleIntervention(idx: number) {
        setCheckedInterventions((prev) =>
            prev.includes(idx) ? prev.filter((i) => i !== idx) : [...prev, idx]
        )
    }

    function toggleSkill(skill: string) {
        setCompletedSkills((prev) => {
            const next = prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
            try {
                localStorage.setItem(LOGBOOK_STORAGE_KEY, JSON.stringify(next))
                if (!prev.includes(skill)) { api.post("/academics/study-suite-sync/", { event_type: "TOOLKIT_ACTIVITY", tool_type: "LOGBOOK", summary: `Signed off: ${skill}`, score_value: next.length, max_value: WARD_COMPETENCIES.length }).catch(() => {}) }
            } catch {
                // Ignore
            }
            return next
        })
    }

    // Compute Care Plan score out of 10
    const nandaScore = selectedNanda === activeCase.correctNandaIndex ? 3 : 0
    const priorityCount = checkedInterventions.filter(
        (i) => activeCase.interventions[i]?.isPriority
    ).length
    const wrongCount = checkedInterventions.filter(
        (i) => !activeCase.interventions[i]?.isPriority
    ).length
    const nicScore = Math.max(0, Math.min(4, priorityCount + (priorityCount === 3 ? 1 : 0) - wrongCount * 2))
    const nocScore = selectedNoc === activeCase.correctNocIndex ? 3 : 0
    const totalScore = nandaScore + nicScore + nocScore

    function handleCopyCarePlan() {
        const text = [
            `NURSING CARE PLAN — ${activeCase.title} (${activeCase.program})`,
            `Assessment: ${activeCase.patientSummary}`,
            `Nursing Diagnosis (NANDA-I): ${activeCase.nandaOptions[activeCase.correctNandaIndex]}`,
            `Priority Interventions (NIC):`,
            ...activeCase.interventions
                .filter((i) => i.isPriority)
                .map((i, idx) => `  ${idx + 1}. ${i.text}`),
            `Expected Outcome / Evaluation (NOC): ${activeCase.nocOptions[activeCase.correctNocIndex]}`,
        ].join("\n")
        navigator.clipboard?.writeText(text)
        setCopiedPlan(true)
        window.setTimeout(() => setCopiedPlan(false), 2200)
    }

    const logbookPct = Math.round((completedSkills.length / WARD_COMPETENCIES.length) * 100)

    return (
        <section className="space-y-6">
            {/* 1. Interactive NANDA-I / NIC / NOC Care Plan Builder */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-4">
                    <div>
                        <span className="inline-block rounded-full bg-brand-50 px-3 py-0.5 text-xs font-bold uppercase tracking-wider text-brand-700">
                            NANDA-I • NIC • NOC Practical Builder
                        </span>
                        <h2 className="mt-1 text-lg sm:text-xl font-black text-gray-900">
                            Interactive Nursing Care Plan Workspace
                        </h2>
                        <p className="text-sm text-gray-600 mt-0.5">
                            Build and grade a structured care plan against NMC practical marking rubrics.
                        </p>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                        {CARE_PLAN_CASES.map((c) => (
                            <button
                                key={c.id}
                                type="button"
                                onClick={() => switchCase(c.id)}
                                className={`rounded-xl px-3.5 py-2 text-sm font-bold transition ${
                                    c.id === activeCase.id
                                        ? "bg-brand-700 text-white"
                                        : "border border-gray-300 bg-gray-50 text-gray-700 hover:bg-gray-100"
                                }`}
                            >
                                {c.program}: {c.title.split(" ").slice(0, 2).join(" ")}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Patient Scenario */}
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-4">
                    <div className="text-xs font-black uppercase tracking-wider text-slate-600">
                        Clinical Case ({activeCase.program}) — {activeCase.title}
                    </div>
                    <p className="mt-1 text-sm text-gray-800 leading-relaxed">{activeCase.patientSummary}</p>
                </div>

                {/* Step 1: NANDA-I Diagnosis */}
                <div className="space-y-2">
                    <label className="block text-xs font-black uppercase tracking-wider text-gray-800">
                        Step 1: Select Priority NANDA-I Nursing Diagnosis (3 Marks)
                    </label>
                    <div className="space-y-2">
                        {activeCase.nandaOptions.map((opt, idx) => (
                            <button
                                key={opt}
                                type="button"
                                onClick={() => setSelectedNanda(idx)}
                                className={`w-full text-left rounded-xl border p-3 text-sm sm:text-base transition ${
                                    selectedNanda === idx
                                        ? "border-brand-600 bg-brand-50 font-semibold text-brand-950"
                                        : "border-gray-200 bg-white text-gray-700 hover:border-brand-300"
                                }`}
                            >
                                {opt}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Step 2: NIC Interventions */}
                <div className="space-y-2">
                    <label className="block text-xs font-black uppercase tracking-wider text-gray-800">
                        Step 2: Select All 3 Priority NIC Nursing Interventions (4 Marks)
                    </label>
                    <div className="space-y-2">
                        {activeCase.interventions.map((item, idx) => {
                            const checked = checkedInterventions.includes(idx)
                            return (
                                <label
                                    key={item.text}
                                    className={`flex items-start gap-3 rounded-xl border p-3 text-sm sm:text-base cursor-pointer transition ${
                                        checked
                                            ? "border-brand-600 bg-brand-50/70 text-gray-900 font-medium"
                                            : "border-gray-200 bg-white text-gray-700 hover:border-brand-300"
                                    }`}
                                >
                                    <input
                                        type="checkbox"
                                        checked={checked}
                                        onChange={() => toggleIntervention(idx)}
                                        className="mt-0.5 h-4 w-4 rounded border-gray-300 text-brand-600"
                                    />
                                    <span>{item.text}</span>
                                </label>
                            )
                        })}
                    </div>
                </div>

                {/* Step 3: NOC Evaluation */}
                <div className="space-y-2">
                    <label className="block text-xs font-black uppercase tracking-wider text-gray-800">
                        Step 3: Select Measurable NOC Evaluation Criterion (3 Marks)
                    </label>
                    <div className="space-y-2">
                        {activeCase.nocOptions.map((opt, idx) => (
                            <button
                                key={opt}
                                type="button"
                                onClick={() => setSelectedNoc(idx)}
                                className={`w-full text-left rounded-xl border p-3 text-sm sm:text-base transition ${
                                    selectedNoc === idx
                                        ? "border-brand-600 bg-brand-50 font-semibold text-brand-950"
                                        : "border-gray-200 bg-white text-gray-700 hover:border-brand-300"
                                }`}
                            >
                                {opt}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                        type="button"
                        onClick={() => { setGraded(true); api.post("/academics/study-suite-sync/", { event_type: "TOOLKIT_ACTIVITY", tool_type: "CARE_PLAN", summary: `${activeCase.program}: ${activeCase.title}`, score_value: totalScore, max_value: 10 }).catch(() => {}) }}
                        className="rounded-xl bg-brand-700 px-5 py-2.5 text-sm sm:text-base font-black text-white shadow hover:bg-brand-800"
                    >
                        Grade My Care Plan (10 Marks)
                    </button>
                    <button
                        type="button"
                        onClick={handleCopyCarePlan}
                        className="rounded-xl border border-gray-300 bg-white px-4 py-2 text-xs font-bold text-gray-700 hover:bg-gray-50"
                    >
                        {copiedPlan ? "✓ Model Care Plan Copied" : "📋 Copy Model Care Plan"}
                    </button>
                </div>

                {graded && (
                    <div
                        className={`rounded-xl border p-4 space-y-1.5 ${
                            totalScore >= 7
                                ? "border-emerald-300 bg-emerald-50 text-emerald-950"
                                : "border-amber-300 bg-amber-50 text-amber-950"
                        }`}
                    >
                        <div className="text-sm font-black">
                            Care Plan Score: {totalScore} / 10 ({totalScore * 10}%) —{" "}
                            {totalScore >= 7 ? "Pass / Exam Ready" : "Review Priority Steps"}
                        </div>
                        <p className="text-xs leading-relaxed">
                            <span className="font-bold">NMC Examiner Pearl: </span>
                            {activeCase.examinerNote}
                        </p>
                    </div>
                )}
            </div>

            {/* 2. NMC Ward Competency & Clinical Logbook Tracker */}
            <div className="rounded-2xl border border-gray-200 bg-white p-5 sm:p-6 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                        <h3 className="text-base font-black text-gray-900">
                            NMC Ward Competency &amp; Practical Logbook Tracker
                        </h3>
                        <p className="text-sm text-gray-600 mt-0.5">
                            Check off clinical procedures you have rehearsed or signed off on the ward.
                        </p>
                    </div>
                    <div className="text-right">
                        <span className="text-sm font-black text-brand-700">
                            {completedSkills.length} / {WARD_COMPETENCIES.length} Signed Off ({logbookPct}%)
                        </span>
                        <div className="mt-1 h-2 w-36 rounded-full bg-gray-100 overflow-hidden">
                            <div
                                className="h-full bg-brand-600 transition-all duration-300"
                                style={{ width: `${logbookPct}%` }}
                            />
                        </div>
                    </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5">
                    {WARD_COMPETENCIES.map((skill) => {
                        const done = completedSkills.includes(skill)
                        return (
                            <button
                                key={skill}
                                type="button"
                                onClick={() => toggleSkill(skill)}
                                className={`flex items-center gap-2.5 rounded-xl border p-3 text-left text-xs font-semibold transition ${
                                    done
                                        ? "border-emerald-300 bg-emerald-50/80 text-emerald-950"
                                        : "border-gray-200 bg-gray-50/60 text-gray-700 hover:border-brand-300"
                                }`}
                            >
                                <span
                                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md text-xs font-black ${
                                        done ? "bg-emerald-600 text-white" : "border border-gray-300 bg-white text-transparent"
                                    }`}
                                >
                                    ✓
                                </span>
                                <span className="leading-snug">{skill}</span>
                            </button>
                        )
                    })}
                </div>
            </div>
        </section>
    )
}
