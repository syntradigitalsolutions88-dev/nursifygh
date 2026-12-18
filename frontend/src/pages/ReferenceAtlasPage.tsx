import { useEffect, useMemo, useState } from "react"
import { Link, useSearchParams } from "react-router-dom"
import AppShell from "../components/shell/AppShell"
import { useAuth } from "../contexts/AuthContext"
import { ALLIED_VISUAL_SCHEMATICS } from "../data/alliedVisualSchematics"
import { getProgramLabel, getRegulatoryCouncilCode } from "../types/api"

type AlliedTrack = "HIM" | "DCE" | "HP" | "NUT" | "MLS" | "CMH" | "PA"
type AtlasTool = "atlas" | "diagrams" | "templates" | "viva"

const TRACK_CODES: AlliedTrack[] = ["HIM", "DCE", "HP", "NUT", "MLS", "CMH", "PA"]
const VALID_TRACKS = new Set<string>(TRACK_CODES)

interface RefCard {
    title: string
    category: string
    items: string[]
}

interface TrackTemplate {
    title: string
    subtitle: string
    body: string
}

interface VivaPrompt {
    title: string
    scenario: string
    keyPoints: string[]
}

const REFERENCE_DATA: Record<AlliedTrack, RefCard[]> = {
    HIM: [
        {
            title: "Hospital Utilisation Formulas",
            category: "Core Metrics",
            items: [
                "BOR (%) = (Inpatient Service Days / [Beds × Days]) × 100",
                "ALOS = Total Inpatient Service Days / Total Discharges (incl. deaths)",
                "BTR = Total Discharges / Licensed Beds",
                "BTI = ([Beds × Days] − Service Days) / Total Discharges",
            ],
        },
        {
            title: "Data Quality Dimensions (DHIMS2 / LHIMS)",
            category: "Validation",
            items: [
                "Completeness: zero missing mandatory fields or unsigned registers",
                "Accuracy: tally between source register, LHIMS, and monthly return",
                "Timeliness: facility monthly submissions completed on schedule",
                "Consistency: male diagnoses never coded under obstetric codes",
            ],
        },
        {
            title: "Measurement Scales (NOIR) & Sampling",
            category: "Biostatistics",
            items: [
                "Nominal: categories with no order (blood group, sex)",
                "Ordinal: ranked categories without equal gaps (severity mild/mod/severe)",
                "Interval: equal intervals, arbitrary zero (°C temperature)",
                "Ratio: equal intervals + true zero (age, weight, BP)",
            ],
        },
        {
            title: "Ghana Health Data Statutes & Standards",
            category: "Governance",
            items: [
                "Data Protection Act, 2012 (Act 843): health records are special personal data requiring consent or court order",
                "ICD-10 / ICD-11: standardized morbidity & mortality classification for DHIMS2 & NHIS G-DRG claims",
                "Master Patient Index (MPI): unique folder ID prevents duplicate patient episodes",
            ],
        },
    ],
    DCE: [
        {
            title: "IDSR Notification Tiers",
            category: "Surveillance",
            items: [
                "Immediate (within 24 hrs): Cholera, VHF, Measles, Yellow Fever, AFP/Polio, Meningitis",
                "Weekly: Epidemic-prone diseases during alert threshold monitoring",
                "Monthly: Endemic routine conditions reported via DHIMS2",
            ],
        },
        {
            title: "10 Steps of an Outbreak Investigation",
            category: "Epidemiology",
            items: [
                "1. Prepare for fieldwork · 2. Confirm outbreak · 3. Verify diagnosis",
                "4. Construct case definition · 5. Find & line-list cases · 6. Descriptive epi (TPP)",
                "7. Formulate hypothesis · 8. Analytic epi (2×2 RR/OR) · 9. Control measures · 10. Report",
            ],
        },
        {
            title: "Levels of Disease Prevention",
            category: "Control",
            items: [
                "Primordial: policy/environment preventing risk factors from emerging",
                "Primary: immunization, ITNs, sanitation before disease onset",
                "Secondary: screening & early case detection/treatment",
                "Tertiary: rehabilitation to reduce disability & handicap",
            ],
        },
        {
            title: "EPI Cold Chain & Vaccine Potency",
            category: "Immunization",
            items: [
                "Routine fridge temperature: +2°C to +8°C monitored twice daily",
                "Freeze-sensitive vaccines (Penta, PCV, TT/Td, IPV): NEVER freeze — use Shake Test if suspected",
                "VVM Stages 1 & 2: usable if not expired · Stages 3 & 4: discard immediately",
            ],
        },
    ],
    HP: [
        {
            title: "Ottawa Charter 5 Action Areas",
            category: "Framework",
            items: [
                "Build healthy public policy",
                "Create supportive environments",
                "Strengthen community action",
                "Develop personal skills & Reorient health services",
            ],
        },
        {
            title: "Health Belief Model (HBM) Constructs",
            category: "Behaviour Change",
            items: [
                "Perceived susceptibility & Perceived severity",
                "Perceived benefits vs. Perceived barriers",
                "Cues to action & Self-efficacy",
            ],
        },
        {
            title: "BCC / SBCC Campaign Cycle",
            category: "Planning",
            items: [
                "Situation & audience analysis → SMART objectives",
                "Message design & pre-testing → Channel mix selection",
                "Implementation → Monitoring reach, uptake & behaviour evaluation",
            ],
        },
    ],
    NUT: [
        {
            title: "Child MUAC Cutoffs (6–59 Months)",
            category: "CMAM Screening",
            items: [
                "Red (<11.5 cm): Severe Acute Malnutrition (SAM)",
                "Yellow (11.5–12.4 cm): Moderate Acute Malnutrition (MAM)",
                "Green (≥12.5 cm): Well-nourished / Normal",
                "Check bilateral pitting oedema separately (grade +, ++, +++ = SAM)",
            ],
        },
        {
            title: "Adult BMI Classification (WHO)",
            category: "Anthropometry",
            items: [
                "< 18.5: Underweight · 18.5–24.9: Normal",
                "25.0–29.9: Overweight · 30.0–34.9: Obesity Class I",
                "35.0–39.9: Obesity Class II · ≥ 40.0: Obesity Class III",
            ],
        },
        {
            title: "Core IYCF Feeding Standards",
            category: "Community Nutrition",
            items: [
                "Initiate breastfeeding within 1 hour of birth",
                "Exclusive breastfeeding for the first 6 months",
                "Appropriate complementary foods at 6 months + continued BF to 2 years+",
            ],
        },
    ],
    MLS: [
        {
            title: "Order of Draw (Venepuncture)",
            category: "Pre-Analytical",
            items: [
                "1. Blood culture bottles → 2. Light Blue (Citrate/Coag)",
                "3. Red / Gold SST (Serum) → 4. Green (Heparin)",
                "5. Lavender / Purple (EDTA — CBC/HbA1c) → 6. Grey (Fluoride — Glucose)",
            ],
        },
        {
            title: "Key Normal Reference Ranges (Adults)",
            category: "Lab Values",
            items: [
                "Na⁺: 135–145 mmol/L · K⁺: 3.5–5.0 mmol/L · Cl⁻: 98–107 mmol/L",
                "Hb: Male ~13.0–17.0 g/dL · Female ~12.0–15.5 g/dL",
                "MCV: 80–100 fL · Platelets: 150–400 ×10⁹/L · WBC: 4–11 ×10⁹/L",
            ],
        },
        {
            title: "Three Phases of Lab Quality Assurance",
            category: "QA / QC",
            items: [
                "Pre-analytical: labelling, specimen integrity, transport, centrifugation",
                "Analytical: calibration, daily IQC (Levey-Jennings / Westgard rules)",
                "Post-analytical: validation, critical-value call-back, timely reporting",
            ],
        },
    ],
    CMH: [
        {
            title: "Mental Status Examination (MSE) Order",
            category: "Assessment",
            items: [
                "Appearance & Behaviour → Speech → Mood & Affect",
                "Thought Process & Content (incl. SI/HI) → Perceptions",
                "Cognition (orientation, recall) → Insight & Judgment",
            ],
        },
        {
            title: "Ghana Mental Health Act 2012 (Act 846) Essentials",
            category: "Ethics & Law",
            items: [
                "Voluntary admission preferred whenever capacity allows",
                "Strict protection of patient dignity, privacy & freedom from abuse",
                "Involuntary care requires documented clinical justification & review",
            ],
        },
        {
            title: "Screening Cutoffs",
            category: "Tools",
            items: [
                "PHQ-9: 5 Mild · 10 Moderate · 15 Mod-Severe · 20 Severe",
                "GAD-7: 5 Mild · 10 Moderate · 15 Severe",
                "AUDIT-C: ≥4 (men) / ≥3 (women) positive screen",
            ],
        },
    ],
    PA: [
        {
            title: "ABCDE Primary Survey",
            category: "Emergency",
            items: [
                "A — Airway (+ C-spine in trauma) · B — Breathing (RR, SpO₂, auscultation)",
                "C — Circulation (HR, BP, CRT, IV access) · D — Disability (GCS, glucose, pupils)",
                "E — Exposure (temp, rashes, injuries while preventing hypothermia)",
            ],
        },
        {
            title: "CURB-65 Pneumonia Triage",
            category: "Internal Medicine",
            items: [
                "C: Confusion · U: Urea >7 mmol/L · R: RR ≥30/min",
                "B: SBP <90 or DBP ≤60 mmHg · 65: Age ≥65 yrs",
                "0–1: Low risk · 2: Moderate · 3–5: Urgent inpatient management",
            ],
        },
        {
            title: "Ghana STG Emergency Dosing Pearls",
            category: "Therapeutics",
            items: [
                "Severe Malaria (>20 kg): IV Artesunate 2.4 mg/kg at 0, 12, 24 hrs (3.0 mg/kg if <20 kg)",
                "Anaphylaxis (Adult): IM Adrenaline 0.5 mg (0.5 mL of 1:1000) anterolateral thigh",
                "Eclampsia / Severe Pre-eclampsia: MgSO₄ Pritchard loading 4 g IV + 10 g IM (5 g each buttock)",
            ],
        },
    ],
}

const TEMPLATE_DATA: Record<AlliedTrack, TrackTemplate> = {
    HIM: {
        title: "Health Data Validation & Records Audit Report",
        subtitle: "Ideal for hospital attachment portfolios, Records Unit reviews & DHIMS2 audits.",
        body: `1. Facility / Unit & Reporting Period:
2. Audit Objectives & Registers Reviewed (OPD, Inpatient, ANC, LHIMS):
3. Completeness & Tally Check Table (Source Register vs. LHIMS vs. DHIMS2):
4. Key Discrepancies Found (Missing fields, coding mismatches, duplicates):
5. Root Causes Identified (Workflow, training, internet/downtime):
6. Corrective Action Plan (Action | Responsible Officer | Deadline):
7. Sign-off (Records Officer / Head of Unit / Date):`,
    },
    DCE: {
        title: "Outbreak Line-List & Situation Report (SITREP)",
        subtitle: "Structured IDSR field response brief for DCE practicum & exams.",
        body: `1. Event Summary (Disease, District/Community, Date Detected, Epi Week):
2. Working Case Definition (Suspected / Probable / Confirmed):
3. Line-List Summary (Age, Sex, Location, Onset Date, Lab Status, Outcome):
4. Descriptive Epidemiology (Time, Place, Person + Attack Rate & CFR):
5. Working Hypothesis & Analytic Check (2×2 RR/OR if applicable):
6. Immediate Control & Response Actions (Case mgmt, WASH, vaccination, risk comm):
7. Challenges, Logistics Gaps & Priority Recommendations:`,
    },
    HP: {
        title: "Behaviour Change Communication (BCC) Campaign Plan",
        subtitle: "Ready-to-adapt outline for community mobilization & health education projects.",
        body: `1. Public Health Problem & Local Evidence:
2. Priority Target Audience & Key Barriers (HBM / socio-ecological view):
3. SMART Campaign Objectives (Who | Action | % Target | Timeframe):
4. Core Key Messages (Clear, culturally adapted, actionable):
5. Channels & Activities (Durbar, radio, school/ANC talks, posters, digital):
6. Workplan & Budget Summary (Activity | Timeline | Owner | Est. Cost):
7. M&E Indicators (Reach, Uptake, Dropout & Post-campaign KAP check):`,
    },
    NUT: {
        title: "ADIME Nutrition Care / Diet Assessment Note",
        subtitle: "Standardised outpatient, CMAM & community nutrition counselling plan.",
        body: `A — Assessment (Age, Weight, Height, BMI/MUAC, Oedema, Diet Recall, Labs):
D — Nutrition Diagnosis (PES format: Problem related to Etiology as Evidenced by Signs):
I — Intervention (Energy/macro target, counselling points, supplementation/CMAM plan):
M — Monitoring (Follow-up weight, MUAC, adherence, barrier check date):
E — Evaluation (Progress vs. measurable nutrition target & referral criteria):`,
    },
    MLS: {
        title: "Laboratory SOP / Internal Quality Control (IQC) Log",
        subtitle: "Bench documentation template for routine diagnostics & student logbooks.",
        body: `1. Assay / Analyser Name & SOP Version:
2. Specimen Type, Volume & Rejection Criteria:
3. Reagents / Lot Numbers / Expiry Dates:
4. Daily Calibration & IQC Control Values (Level 1 / Level 2 vs. Target ±2 SD):
5. Westgard Rule Check & Pass/Fail Decision:
6. Corrective Action Taken (if out of control) & Repeat Result:
7. Reviewed & Signed (MLS Intern / Quality Officer / Date):`,
    },
    CMH: {
        title: "Biopsychosocial Formulation & MSE Summary",
        subtitle: "Structured Community Mental Health intake & follow-up documentation.",
        body: `1. Presenting Problem & Duration (Client words + collateral):
2. Screening Scores (PHQ-9 / GAD-7 / AUDIT-C) & Risk Screen (SI/HI/self-neglect):
3. Mental Status Examination (Appearance, Speech, Mood/Affect, Thought, Perception, Cognition, Insight):
4. 4Ps Formulation (Predisposing | Precipitating | Perpetuating | Protective factors):
5. Working Impression & Differential Considerations:
6. Care & Safety Plan (Psychoeducation, family/community support, referral & follow-up):`,
    },
    PA: {
        title: "Clinical SOAP Note & Differential Plan",
        subtitle: "Ward round, OPD & MDC practical clerkship template.",
        body: `S — Subjective (Chief complaint, HPI via SOCRATES, PMH, Drugs/Allergies, Social/Family):
O — Objective (BP, HR, RR, Temp, SpO₂, GCS, focused physical exam, point-of-care results):
A — Assessment (Most likely diagnosis + top 2–3 ranked differentials with reasoning):
P — Plan (Investigations, First-line MoH STG treatment, dosing, monitoring, red-flag safety-net & follow-up):`,
    },
}

const VIVA_PROMPTS: Record<AlliedTrack, VivaPrompt[]> = {
    HIM: [
        {
            title: "Data Discrepancy During Validation",
            scenario: "Your facility's OPD malaria register shows 412 cases, LHIMS shows 385, and DHIMS2 reports 440. How do you investigate and resolve this within 5 minutes?",
            keyPoints: ["Freeze/document the three source totals without guessing.", "Check duplicate entries, date cutoffs, and missed paper-to-LHIMS transcription.", "Reconcile age/sex bands and confirm ICD-10 diagnosis mapping.", "Document root cause, update validated tally, and log minutes with Unit Heads."],
        },
        {
            title: "Sample Size & Sampling Choice",
            scenario: "A hospital director asks you to audit 200 records out of 1,600 discharges using systematic sampling. What is k, and what bias must you check first?",
            keyPoints: ["k = N / n = 1,600 / 200 = 8.", "Pick a random starting number between 1 and 8.", "Check for periodicity / cyclical ordering bias (e.g., weekly clinic patterns).", "If records are sorted systematically by cycle, stratify or switch to simple random."],
        },
    ],
    DCE: [
        {
            title: "Suspected Cholera Cluster",
            scenario: "Three adults from one community present with profuse watery diarrhoea in 24 hours. Walk the examiner through your immediate public health response.",
            keyPoints: ["Notify District Health Directorate immediately (IDSR Priority Disease).", "Apply suspected case definition & start line-list immediately.", "Collect stool specimen safely for confirmation before antibiotics where feasible.", "Initiate WASH, chlorine disinfection, safe water, ORS points, and community risk comms."],
        },
        {
            title: "Interpreting a 2×2 Outbreak Table",
            scenario: "Among funeral attendees, 30/50 who ate rice fell ill vs. 5/50 who did not. Calculate the Risk Ratio and state your conclusion.",
            keyPoints: ["AR exposed = 30/50 = 60%; AR unexposed = 5/50 = 10%.", "RR = 60% / 10% = 6.0 (exposed 6× more likely to develop illness).", "Check confounding, recall bias, and dose-response / food handling chain.", "Recommend targeted food-safety control measures immediately."],
        },
    ],
    HP: [
        {
            title: "Low ITN Usage Despite Free Distribution",
            scenario: "A district distributed free bed nets, yet only 38% of pregnant women use them nightly. Design a concise behaviour-change intervention.",
            keyPoints: ["Assess barriers first (heat, myth/misconception, hanging difficulty, net damage).", "Segment audience (pregnant women, partners, grandmothers/mothers-in-law).", "Use trusted channels (ANC talks, community durbars, local radio, peer champions).", "Set a SMART usage target and evaluate uptake at 3 and 6 months."],
        },
    ],
    NUT: [
        {
            title: "Child Screening in Outpatient Clinic",
            scenario: "An 18-month-old has a MUAC of 11.2 cm and no bilateral pitting oedema. Classify the status and state your next 4 steps.",
            keyPoints: ["Classify as Severe Acute Malnutrition (SAM — Red <11.5 cm).", "Perform appetite test & check medical danger signs (IMCI).", "Uncomplicated + good appetite → Outpatient Therapeutic Programme (OTP) with RUTF; complicated → inpatient SC.", "Screen siblings, counsel caregiver on IYCF/hygiene, and schedule weekly follow-up."],
        },
    ],
    MLS: [
        {
            title: "Out-of-Control Chemistry QC",
            scenario: "Your morning glucose Level 2 QC reading exceeds +3 SD on the Levey-Jennings chart. Do you release patient results?",
            keyPoints: ["HOLD patient result release immediately (Westgard 1_3s rejection).", "Inspect reagent expiry, reconstitution, calibration curve, and sample bubble/pipetting.", "Re-run fresh control aliquot; escalate/recalibrate if still out.", "Document corrective action before releasing any patient results."],
        },
    ],
    CMH: [
        {
            title: "High PHQ-9 Score With Item 9 Endorsed",
            scenario: "A 22-year-old university student scores 18 on PHQ-9 and selects '2 — More than half the days' on item 9. Walk through your immediate safe response.",
            keyPoints: ["Maintain calm, non-judgmental rapport; never dismiss or leave client alone if imminent risk.", "Assess ideation, plan, intent, means access, prior attempts & protective factors.", "Involve senior clinician / safety planning & trusted support person per confidentiality/Act 846.", "Arrange immediate referral/escalation and documented follow-up timeline."],
        },
    ],
    PA: [
        {
            title: "Febrile Adult With Altered Consciousness",
            scenario: "A 34-year-old presents with fever, stiff neck, BP 88/54 mmHg, RR 32/min, and GCS 11. Outline your first 5 minutes.",
            keyPoints: ["ABCDE primary survey: airway protection, high-flow O₂, SpO₂/vitals monitor.", "2 large-bore IV lines, blood glucose immediately, draw blood cultures + malaria RDT/film.", "Start resuscitation fluids cautiously & empiric IV antibiotics per MoH STG without delay.", "Calculate CURB-65 / sepsis severity and escalate urgently for senior inpatient care."],
        },
    ],
}

function InteractiveSchematicViewer({ track }: { track: AlliedTrack }) {
    const schematic = ALLIED_VISUAL_SCHEMATICS[track]
    const [activeNodeIdx, setActiveNodeIdx] = useState(0)

    useEffect(() => {
        setActiveNodeIdx(0)
    }, [track])

    const activeNode = schematic.nodes[activeNodeIdx] ?? schematic.nodes[0]

    return (
        <div className="space-y-4">
            <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xs space-y-4">
                <div>
                    <span className="inline-flex rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-teal-800">
                        Interactive Clinical &amp; Technical Schematic
                    </span>
                    <h2 className="text-lg font-extrabold text-slate-900 mt-1.5">{schematic.title}</h2>
                    <p className="text-xs text-slate-600 mt-0.5">{schematic.subtitle}</p>
                </div>

                {/* Visual Diagram Canvas */}
                {schematic.diagramKind === "levey_jennings" && (
                    <div className="rounded-xl border border-slate-200 bg-slate-950 p-4 text-white overflow-x-auto">
                        <svg viewBox="0 0 640 210" className="w-full min-w-[520px] h-48 select-none">
                            {/* Control zones */}
                            <rect x="60" y="20" width="550" height="25" fill="#7f1d1d" opacity="0.35" />
                            <rect x="60" y="45" width="550" height="25" fill="#78350f" opacity="0.35" />
                            <rect x="60" y="70" width="550" height="60" fill="#064e3b" opacity="0.35" />
                            <rect x="60" y="130" width="550" height="25" fill="#78350f" opacity="0.35" />
                            <rect x="60" y="155" width="550" height="25" fill="#7f1d1d" opacity="0.35" />

                            {/* Horizontal SD grid lines */}
                            {[
                                { y: 20, label: "+3 SD", color: "#f87171", dash: "4 3" },
                                { y: 45, label: "+2 SD", color: "#fbbf24", dash: "4 3" },
                                { y: 70, label: "+1 SD", color: "#6ee7b7", dash: "2 4" },
                                { y: 100, label: "MEAN", color: "#34d399", dash: "" },
                                { y: 130, label: "−1 SD", color: "#6ee7b7", dash: "2 4" },
                                { y: 155, label: "−2 SD", color: "#fbbf24", dash: "4 3" },
                                { y: 180, label: "−3 SD", color: "#f87171", dash: "4 3" },
                            ].map((line) => (
                                <g key={line.label}>
                                    <line
                                        x1="60"
                                        y1={line.y}
                                        x2="610"
                                        y2={line.y}
                                        stroke={line.color}
                                        strokeWidth={line.label === "MEAN" ? "2" : "1"}
                                        strokeDasharray={line.dash}
                                    />
                                    <text x="8" y={line.y + 4} fill={line.color} fontSize="10" fontWeight="700">
                                        {line.label}
                                    </text>
                                </g>
                            ))}

                            {/* Polyline connecting plotted QC runs */}
                            <polyline
                                fill="none"
                                stroke="#38bdf8"
                                strokeWidth="2.5"
                                points="130,88 260,38 390,32 520,188"
                            />

                            {/* Clickable QC Points */}
                            {[
                                { idx: 0, x: 130, y: 88, tag: "Run 1 (+0.4SD)", fill: "#10b981" },
                                { idx: 1, x: 260, y: 38, tag: "Run 2 (+2.3SD)", fill: "#f59e0b" },
                                { idx: 2, x: 390, y: 32, tag: "Run 3 (+2.5SD)", fill: "#ef4444" },
                                { idx: 3, x: 520, y: 188, tag: "Run 4 (−3.3SD)", fill: "#ef4444" },
                            ].map((pt) => {
                                const selected = activeNodeIdx === pt.idx
                                return (
                                    <g
                                        key={pt.tag}
                                        onClick={() => setActiveNodeIdx(pt.idx)}
                                        className="cursor-pointer"
                                    >
                                        {selected && (
                                            <circle cx={pt.x} cy={pt.y} r="14" fill="none" stroke="#ffffff" strokeWidth="2" />
                                        )}
                                        <circle cx={pt.x} cy={pt.y} r="8" fill={pt.fill} stroke="#0f172a" strokeWidth="2" />
                                        <text
                                            x={pt.x}
                                            y={pt.y > 160 ? pt.y - 14 : pt.y + 20}
                                            textAnchor="middle"
                                            fill="#f8fafc"
                                            fontSize="10"
                                            fontWeight="800"
                                        >
                                            {pt.tag}
                                        </text>
                                    </g>
                                )
                            })}
                        </svg>
                    </div>
                )}

                {schematic.diagramKind === "epi_curve" && (
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {[
                            {
                                idx: 0,
                                name: "Point-Source Peak",
                                bars: [10, 35, 92, 65, 25, 8],
                                color: "bg-teal-600",
                            },
                            {
                                idx: 1,
                                name: "Continuous Plateau",
                                bars: [25, 62, 68, 65, 70, 64],
                                color: "bg-amber-500",
                            },
                            {
                                idx: 2,
                                name: "Propagated Waves",
                                bars: [18, 8, 46, 12, 88, 22],
                                color: "bg-rose-600",
                            },
                        ].map((curve) => (
                            <button
                                key={curve.name}
                                type="button"
                                onClick={() => setActiveNodeIdx(curve.idx)}
                                className={`rounded-xl border p-3.5 text-left transition cursor-pointer ${
                                    activeNodeIdx === curve.idx
                                        ? "border-teal-700 bg-teal-50/70 ring-2 ring-teal-600/20"
                                        : "border-slate-200 bg-slate-50 hover:bg-white"
                                }`}
                            >
                                <p className="text-xs font-extrabold text-slate-900">{curve.name}</p>
                                <div className="h-24 flex items-end gap-1.5 pt-4 px-1 border-b border-slate-300 mt-2">
                                    {curve.bars.map((h, bIdx) => (
                                        <div
                                            key={bIdx}
                                            style={{ height: `${h}%` }}
                                            className={`flex-1 rounded-t ${curve.color}`}
                                        />
                                    ))}
                                </div>
                                <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500 mt-1.5">
                                    Click curve to inspect →
                                </p>
                            </button>
                        ))}
                    </div>
                )}

                {/* Interactive Stage Selector Bar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-2.5">
                    {schematic.nodes.map((node, idx) => {
                        const isSel = idx === activeNodeIdx
                        return (
                            <button
                                key={node.id}
                                type="button"
                                onClick={() => setActiveNodeIdx(idx)}
                                className={`rounded-xl border p-3 text-left transition cursor-pointer ${
                                    isSel
                                        ? "border-teal-700 bg-teal-700 text-white shadow-2xs"
                                        : "border-slate-200 bg-slate-50/80 text-slate-800 hover:bg-white"
                                }`}
                            >
                                <span
                                    className={`text-[10px] font-extrabold uppercase tracking-wider ${
                                        isSel ? "text-teal-100" : "text-teal-800"
                                    }`}
                                >
                                    {node.stepLabel} • {node.badge}
                                </span>
                                <p className="text-xs font-extrabold mt-1 leading-snug">{node.title}</p>
                            </button>
                        )
                    })}
                </div>

                {/* Selected Node Deep-Dive Panel */}
                {activeNode && (
                    <div className="rounded-2xl border border-teal-200 bg-teal-50/40 p-4 sm:p-5 space-y-3">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <h3 className="text-base font-extrabold text-slate-900">
                                {activeNode.stepLabel}: {activeNode.title}
                            </h3>
                            <span className="rounded-full bg-teal-700 text-white px-2.5 py-0.5 text-[11px] font-bold">
                                {activeNode.badge}
                            </span>
                        </div>
                        <p className="text-xs sm:text-sm text-slate-700">{activeNode.summary}</p>
                        <ul className="space-y-1.5 text-xs sm:text-sm text-slate-800 list-disc pl-5">
                            {activeNode.keyDetails.map((d) => (
                                <li key={d}>{d}</li>
                            ))}
                        </ul>
                        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-950">
                            <span className="font-extrabold uppercase tracking-wide">AHPC / Exam Trap to Avoid: </span>
                            {activeNode.examPitfall}
                        </div>
                    </div>
                )}
            </section>
        </div>
    )
}

export default function ReferenceAtlasPage() {
    const { user } = useAuth()
    const [searchParams, setSearchParams] = useSearchParams()
    const qTrack = searchParams.get("track")
    const qTool = searchParams.get("tool")

    const initialTrack: AlliedTrack =
        qTrack && VALID_TRACKS.has(qTrack.toUpperCase())
            ? (qTrack.toUpperCase() as AlliedTrack)
            : user?.program && VALID_TRACKS.has(user.program.toUpperCase())
                ? (user.program.toUpperCase() as AlliedTrack)
                : "HIM"

    const initialTool: AtlasTool =
        qTool === "diagrams" || qTool === "templates" || qTool === "viva" ? qTool : "atlas"

    const [track, setTrack] = useState<AlliedTrack>(initialTrack)
    const [tool, setTool] = useState<AtlasTool>(initialTool)
    const [query, setQuery] = useState("")
    const [copiedTemplate, setCopiedTemplate] = useState(false)

    // Active Recall Blur Mode on Reference Atlas
    const [recallMode, setRecallMode] = useState(false)
    const [revealedItems, setRevealedItems] = useState<Record<string, boolean>>({})

    // Viva Timer & Self-Scoring Rubric state
    const [presetSec, setPresetSec] = useState(600)
    const [secondsLeft, setSecondsLeft] = useState(600)
    const [running, setRunning] = useState(false)
    const [promptIdx, setPromptIdx] = useState(0)
    const [showKeys, setShowKeys] = useState(false)
    const [vivaNotes, setVivaNotes] = useState("")
    const [checkedPoints, setCheckedPoints] = useState<Record<number, boolean>>({})

    useEffect(() => {
        if (qTrack && VALID_TRACKS.has(qTrack.toUpperCase())) {
            setTrack(qTrack.toUpperCase() as AlliedTrack)
            setPromptIdx(0)
            setShowKeys(false)
            setCheckedPoints({})
            setVivaNotes("")
        }
    }, [qTrack])

    useEffect(() => {
        setTool(qTool === "diagrams" || qTool === "templates" || qTool === "viva" ? qTool : "atlas")
    }, [qTool])

    useEffect(() => {
        if (!running) return
        const id = window.setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev <= 1) {
                    setRunning(false)
                    return 0
                }
                return prev - 1
            })
        }, 1000)
        return () => window.clearInterval(id)
    }, [running])

    function updateNav(nextTool: AtlasTool, nextTrack: AlliedTrack) {
        setTool(nextTool)
        setTrack(nextTrack)
        setSearchParams({ tool: nextTool, track: nextTrack }, { replace: true })
    }

    function selectDuration(sec: number) {
        setRunning(false)
        setPresetSec(sec)
        setSecondsLeft(sec)
    }

    const cards = useMemo(() => {
        const list = REFERENCE_DATA[track]
        const q = query.trim().toLowerCase()
        if (!q) return list
        return list.filter(
            (c) =>
                c.title.toLowerCase().includes(q) ||
                c.category.toLowerCase().includes(q) ||
                c.items.some((i) => i.toLowerCase().includes(q))
        )
    }, [track, query])

    const activeTemplate = TEMPLATE_DATA[track]
    const prompts = VIVA_PROMPTS[track]
    const activePrompt = prompts[promptIdx % prompts.length]
    const mm = String(Math.floor(secondsLeft / 60)).padStart(2, "0")
    const ss = String(secondsLeft % 60).padStart(2, "0")
    const pctDone = presetSec > 0 ? Math.min(100, Math.round(((presetSec - secondsLeft) / presetSec) * 100)) : 0

    const hitCount = activePrompt.keyPoints.filter((_, i) => checkedPoints[i]).length
    const vivaPct = activePrompt.keyPoints.length > 0 ? Math.round((hitCount / activePrompt.keyPoints.length) * 100) : 0

    function copyTemplate() {
        navigator.clipboard?.writeText(`${activeTemplate.title}

${activeTemplate.body}`).catch(() => {})
        setCopiedTemplate(true)
        window.setTimeout(() => setCopiedTemplate(false), 1800)
    }

    return (
        <AppShell>
            <div className="max-w-5xl mx-auto space-y-5 pb-20">
                <header className="rounded-2xl bg-gradient-to-r from-slate-900 via-teal-950 to-teal-900 p-5 sm:p-6 text-white shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider text-teal-100">
                                {getRegulatoryCouncilCode(track)} Visual Academy &amp; Reference
                            </span>
                            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight mt-2">
                                {tool === "diagrams"
                                    ? "Interactive Visual Diagrams & Workflows"
                                    : tool === "templates"
                                        ? "Track Templates Library"
                                        : tool === "viva"
                                            ? "Viva & Practical Defense Simulator"
                                            : "Programme Reference Atlas"}
                            </h1>
                            <p className="text-xs sm:text-sm text-teal-100/90 mt-1">
                                Interactive schematics, active-recall tables, templates &amp; timed viva drills for {getProgramLabel(track)}.
                            </p>
                        </div>
                        <Link
                            to={`/allied-lab?track=${track}`}
                            className="rounded-xl bg-white hover:bg-teal-50 px-3.5 py-2 text-xs font-extrabold text-teal-900"
                        >
                            Open Practical &amp; OSCE Lab →
                        </Link>
                    </div>
                </header>

                {/* Tool Switcher */}
                <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-3">
                    {[
                        { id: "atlas" as AtlasTool, label: "Reference Atlas" },
                        { id: "diagrams" as AtlasTool, label: "Visual Diagrams & Flows" },
                        { id: "templates" as AtlasTool, label: "Track Templates" },
                        { id: "viva" as AtlasTool, label: "Viva & Practical Timer" },
                    ].map((tab) => (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => updateNav(tab.id, track)}
                            className={`rounded-lg px-3.5 py-2 text-xs font-extrabold transition cursor-pointer ${
                                tool === tab.id
                                    ? "bg-teal-700 text-white"
                                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                        >
                            {tab.label}
                        </button>
                    ))}
                </div>

                {/* Programme Track Pills */}
                <div className="flex flex-wrap gap-1.5">
                    {TRACK_CODES.map((code) => (
                        <button
                            key={code}
                            type="button"
                            onClick={() => {
                                setPromptIdx(0)
                                setShowKeys(false)
                                setCheckedPoints({})
                                setVivaNotes("")
                                setRevealedItems({})
                                updateNav(tool, code)
                            }}
                            className={`rounded-full border px-3 py-1 text-xs font-bold transition cursor-pointer ${
                                track === code
                                    ? "border-slate-900 bg-slate-900 text-white"
                                    : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                            }`}
                        >
                            {code}
                        </button>
                    ))}
                </div>

                {tool === "atlas" && (
                    <div className="space-y-4">
                        <div className="flex flex-col sm:flex-row gap-2.5">
                            <input
                                type="text"
                                value={query}
                                onChange={(e) => setQuery(e.target.value)}
                                placeholder={`Search ${track} formulas, cutoffs, acts, or steps...`}
                                className="flex-1 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                            />
                            <button
                                type="button"
                                onClick={() => {
                                    setRecallMode((m) => !m)
                                    setRevealedItems({})
                                }}
                                className={`rounded-xl border px-4 py-2.5 text-xs font-extrabold transition cursor-pointer shrink-0 ${
                                    recallMode
                                        ? "border-amber-500 bg-amber-50 text-amber-900"
                                        : "border-slate-300 bg-white text-slate-800 hover:bg-slate-50"
                                }`}
                            >
                                {recallMode ? "Active Recall: ON (Tap items to reveal)" : "Active Recall Mode (Test Memory)"}
                            </button>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {cards.map((card) => (
                                <section key={card.title} className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-2.5">
                                    <span className="inline-flex rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-xs font-bold uppercase text-teal-800">
                                        {card.category}
                                    </span>
                                    <h2 className="text-base font-extrabold text-slate-900">{card.title}</h2>
                                    <ul className="space-y-2 text-xs text-slate-700 list-disc pl-4">
                                        {card.items.map((item) => {
                                            const key = `${track}:${card.title}:${item}`
                                            const isHidden = recallMode && !revealedItems[key]
                                            return (
                                                <li key={item}>
                                                    {isHidden ? (
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setRevealedItems((prev) => ({ ...prev, [key]: true }))
                                                            }
                                                            className="rounded-md bg-slate-200/80 hover:bg-teal-100 px-2.5 py-1 text-left font-bold text-slate-700 cursor-pointer transition"
                                                        >
                                                            Tap to reveal memory item...
                                                        </button>
                                                    ) : (
                                                        <span>{item}</span>
                                                    )}
                                                </li>
                                            )
                                        })}
                                    </ul>
                                </section>
                            ))}
                            {cards.length === 0 && (
                                <p className="text-sm text-slate-500 col-span-full text-center py-6">
                                    No reference cards match that search.
                                </p>
                            )}
                        </div>
                    </div>
                )}

                {tool === "diagrams" && <InteractiveSchematicViewer track={track} />}

                {tool === "templates" && (
                    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
                        <div>
                            <h2 className="text-lg font-extrabold text-slate-900">{activeTemplate.title}</h2>
                            <p className="text-xs text-slate-600 mt-0.5">{activeTemplate.subtitle}</p>
                        </div>
                        <pre className="whitespace-pre-wrap rounded-xl border border-slate-200 bg-slate-50 p-4 text-xs sm:text-sm text-slate-800 font-sans leading-relaxed">
                            {activeTemplate.body}
                        </pre>
                        <div className="flex flex-wrap gap-2">
                            <button
                                type="button"
                                onClick={copyTemplate}
                                className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                            >
                                {copiedTemplate ? "Copied to Clipboard!" : "Copy Outline"}
                            </button>
                            <Link
                                to="/assignments"
                                className="rounded-xl border border-slate-300 hover:bg-slate-50 px-4 py-2 text-xs font-bold text-slate-800"
                            >
                                Build Full Document in Assignment Studio →
                            </Link>
                        </div>
                    </section>
                )}

                {tool === "viva" && (
                    <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
                        <section className="lg:col-span-2 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4 text-center">
                            <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-600">
                                Station Countdown
                            </h2>
                            <p className={`text-5xl font-black tabular-nums ${secondsLeft === 0 ? "text-rose-600" : secondsLeft <= 60 ? "text-amber-600" : "text-slate-900"}`}>
                                {mm}:{ss}
                            </p>
                            <div className="h-2 w-full rounded-full bg-slate-100 overflow-hidden">
                                <div
                                    className="h-full bg-teal-600 transition-all duration-300"
                                    style={{ width: `${pctDone}%` }}
                                />
                            </div>
                            <div className="flex justify-center gap-2">
                                {[
                                    { sec: 180, label: "3 Min" },
                                    { sec: 300, label: "5 Min" },
                                    { sec: 600, label: "10 Min" },
                                ].map((opt) => (
                                    <button
                                        key={opt.sec}
                                        type="button"
                                        onClick={() => selectDuration(opt.sec)}
                                        className={`rounded-lg border px-2.5 py-1 text-xs font-bold cursor-pointer ${
                                            presetSec === opt.sec
                                                ? "border-teal-700 bg-teal-50 text-teal-900"
                                                : "border-slate-200 text-slate-600 hover:bg-slate-50"
                                        }`}
                                    >
                                        {opt.label}
                                    </button>
                                ))}
                            </div>
                            <div className="flex justify-center gap-2 pt-1">
                                <button
                                    type="button"
                                    onClick={() => setRunning((r) => !r)}
                                    className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                                >
                                    {running ? "Pause" : secondsLeft === 0 ? "Restart" : "Start Timer"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setRunning(false)
                                        setSecondsLeft(presetSec)
                                    }}
                                    className="rounded-xl border border-slate-300 hover:bg-slate-50 px-4 py-2 text-xs font-bold text-slate-700 cursor-pointer"
                                >
                                    Reset
                                </button>
                            </div>
                        </section>

                        <section className="lg:col-span-3 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
                            <div className="flex items-start justify-between gap-2">
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-teal-800 bg-teal-50 border border-teal-200 px-2.5 py-0.5 rounded-full">
                                        {track} Mock Station {(promptIdx % prompts.length) + 1}/{prompts.length}
                                    </span>
                                    <h2 className="text-lg font-extrabold text-slate-900 mt-1.5">
                                        {activePrompt.title}
                                    </h2>
                                </div>
                                {prompts.length > 1 && (
                                    <button
                                        type="button"
                                        onClick={() => {
                                            setPromptIdx((i) => (i + 1) % prompts.length)
                                            setShowKeys(false)
                                            setCheckedPoints({})
                                            setVivaNotes("")
                                        }}
                                        className="rounded-lg border border-slate-300 px-2.5 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer shrink-0"
                                    >
                                        Next Station →
                                    </button>
                                )}
                            </div>
                            <p className="text-sm text-slate-800 leading-relaxed rounded-xl bg-slate-50 border border-slate-200 p-3.5">
                                {activePrompt.scenario}
                            </p>
                            <label className="block space-y-1">
                                <span className="text-[11px] font-bold uppercase tracking-wide text-slate-600">
                                    Your Structured Viva Outline (Draft before revealing marking scheme)
                                </span>
                                <textarea
                                    rows={3}
                                    value={vivaNotes}
                                    onChange={(e) => setVivaNotes(e.target.value)}
                                    placeholder="Outline your immediate priority, calculations/rules, and escalation steps..."
                                    className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                />
                            </label>
                            <button
                                type="button"
                                onClick={() => setShowKeys((s) => !s)}
                                className="rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                            >
                                {showKeys ? "Hide Examiner Marking Rubric" : "Reveal Examiner Marking Rubric"}
                            </button>
                            {showKeys && (
                                <div className="space-y-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-4">
                                    <div className="flex items-center justify-between gap-2">
                                        <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-950">
                                            Tick each point you covered aloud:
                                        </p>
                                        <span className="rounded-full bg-white border border-emerald-300 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900">
                                            {hitCount}/{activePrompt.keyPoints.length} ({vivaPct}%)
                                        </span>
                                    </div>
                                    <div className="space-y-2">
                                        {activePrompt.keyPoints.map((pt, idx) => (
                                            <label key={pt} className="flex items-start gap-2.5 text-xs text-slate-800 cursor-pointer">
                                                <input
                                                    type="checkbox"
                                                    checked={Boolean(checkedPoints[idx])}
                                                    onChange={(e) =>
                                                        setCheckedPoints((prev) => ({
                                                            ...prev,
                                                            [idx]: e.target.checked,
                                                        }))
                                                    }
                                                    className="mt-0.5"
                                                />
                                                <span>{pt}</span>
                                            </label>
                                        ))}
                                    </div>
                                </div>
                            )}
                        </section>
                    </div>
                )}
            </div>
        </AppShell>
    )
}
