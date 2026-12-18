export type AlliedTrackCode = "HIM" | "DCE" | "HP" | "NUT" | "MLS" | "CMH" | "PA"

export interface SchematicNode {
    id: string
    stepLabel: string
    title: string
    badge: string
    summary: string
    keyDetails: string[]
    examPitfall: string
}

export interface TrackSchematic {
    track: AlliedTrackCode
    title: string
    subtitle: string
    diagramKind: "pipeline" | "levey_jennings" | "epi_curve"
    nodes: SchematicNode[]
}

export const ALLIED_VISUAL_SCHEMATICS: Record<AlliedTrackCode, TrackSchematic> = {
    HIM: {
        track: "HIM",
        title: "Ghana Health Data & NHIS Reimbursement Pipeline",
        subtitle: "Click any stage from patient encounter to DHIMS2 & NHIS vetting to inspect HIM duties and exam traps.",
        diagramKind: "pipeline",
        nodes: [
            {
                id: "him-n1",
                stepLabel: "Stage 1",
                title: "Registration & Primary Registers",
                badge: "OPD / IPD / ANC",
                summary: "Accurate patient indexing, folder generation, and daily tally capture at service points.",
                keyDetails: [
                    "Assign unique hospital folder / LHIMS ID to prevent duplicate patient records.",
                    "Record complete demographics: age, sex, locality, NHIS status, and attendance type (New vs. Re-attendance).",
                    "Cross-check physical ward admission/discharge books daily against bed census.",
                ],
                examPitfall: "Counting intra-hospital ward transfers as hospital discharges artificially inflates discharges and lowers ALOS.",
            },
            {
                id: "him-n2",
                stepLabel: "Stage 2",
                title: "Clinical Coding (ICD-10 / ICD-11)",
                badge: "Morbidity & Mortality",
                summary: "Translating clinician final diagnoses and procedures into standardized alphanumeric codes.",
                keyDetails: [
                    "Sequence principal condition treated during the episode first, followed by comorbidities.",
                    "Use Chapter XV codes (O00–O99) as principal codes for conditions complicating pregnancy.",
                    "Verify gender-specific and age-specific code validity before closing discharge summary.",
                ],
                examPitfall: "Coding symptoms (e.g., R50.9 Fever) when a confirmed definitive diagnosis (B50.9 P. falciparum malaria) is documented.",
            },
            {
                id: "him-n3",
                stepLabel: "Stage 3",
                title: "Monthly Data Validation Audit",
                badge: "Quality Assurance",
                summary: "Facility validation team reconciles source registers, LHIMS summaries, and monthly return forms.",
                keyDetails: [
                    "Verify Completeness, Accuracy, Timeliness, and Consistency across all unit returns.",
                    "Investigate outliers (e.g., BOR > 100% or maternal deaths without audit forms).",
                    "Document discrepancies and corrective actions in signed validation meeting minutes.",
                ],
                examPitfall: "Altering figures on summary sheets without tracing back to and correcting the primary source register.",
            },
            {
                id: "him-n4",
                stepLabel: "Stage 4",
                title: "DHIMS2 & NHIS G-DRG Submission",
                badge: "Reporting & Claims",
                summary: "Timely electronic reporting to Ghana Health Service DHIMS2 and vetted NHIS reimbursement claims.",
                keyDetails: [
                    "Submit monthly morbidity, maternal/child health, and hospital KPI returns on schedule.",
                    "Ensure ICD-10 diagnosis aligns with tariff procedures, lab proof, and prescriber credentials.",
                    "Protect all patient data under Ghana's Data Protection Act, 2012 (Act 843).",
                ],
                examPitfall: "Releasing sensitive medical records to third parties (insurers/employers) without written patient consent or a court order.",
            },
        ],
    },
    MLS: {
        track: "MLS",
        title: "Interactive Levey-Jennings Quality Control Chart (Westgard Rules)",
        subtitle: "Click each plotted daily QC run (#1 to #6) on the control chart to interpret the Westgard rule and bench decision.",
        diagramKind: "levey_jennings",
        nodes: [
            {
                id: "mls-qc1",
                stepLabel: "Run #1 (+0.4 SD)",
                title: "In-Control Baseline Run",
                badge: "PASS • Within ±1 SD",
                summary: "Control value falls close to the target mean (+0.4 SD), showing stable analytical performance.",
                keyDetails: [
                    "68.2% of normal QC observations fall within ±1 SD; 95.5% within ±2 SD.",
                    "Analytical system is calibrated and free of random or systematic error.",
                    "Authorize and release patient test results.",
                ],
                examPitfall: "Repeatedly recalibrating an analyser when controls are already within ±1 SD introduces unnecessary variation.",
            },
            {
                id: "mls-qc2",
                stepLabel: "Run #2 (+2.3 SD)",
                title: "Westgard 1₂s Warning Rule",
                badge: "WARNING • > +2 SD",
                summary: "A single control observation exceeds ±2 SD but stays within ±3 SD.",
                keyDetails: [
                    "1₂s is a WARNING rule, not an automatic rejection by itself.",
                    "Inspect previous runs to verify whether 2₂s (two consecutive > +2 SD) or R₄s has occurred.",
                    "If isolated and no other rule is violated, patient results may be released with close monitoring.",
                ],
                examPitfall: "Rejecting an entire batch solely on an isolated 1₂s observation without checking multi-rules.",
            },
            {
                id: "mls-qc3",
                stepLabel: "Run #3 (+2.5 SD)",
                title: "Westgard 2₂s Systematic Error",
                badge: "REJECT • Two Consecutive > +2 SD",
                summary: "Two consecutive control measurements exceed +2 SD on the same side of the mean.",
                keyDetails: [
                    "Indicates SYSTEMATIC error (calibration drift, deteriorating reagent, or temperature shift).",
                    "HOLD patient results immediately; recalibrate and verify reagent stability.",
                    "Repeat both Level 1 and Level 2 controls before releasing patient reports.",
                ],
                examPitfall: "Confusing systematic error (2₂s / 4₁s / 10x — shift/trend) with random error (1₃s / R₄s).",
            },
            {
                id: "mls-qc4",
                stepLabel: "Run #4 (−3.3 SD)",
                title: "Westgard 1₃s Random / Gross Error",
                badge: "REJECT • Exceeds ±3 SD",
                summary: "A single control observation falls outside ±3 SD (−3.3 SD), exceeding 99.7% confidence limits.",
                keyDetails: [
                    "Mandatory REJECTION rule signaling acute random error (pipetting error, air bubble, clot, voltage spike).",
                    "Stop testing, inspect sample/reagent probe, and run a fresh control aliquot.",
                    "Document root cause and corrective action in the IQC logbook.",
                ],
                examPitfall: "Simply repeating the exact same control tube until it falls inside ±2 SD without investigating the fault.",
            },
        ],
    },
    DCE: {
        track: "DCE",
        title: "Epidemic Curve Patterns & Outbreak Transmission Decoder",
        subtitle: "Click each epidemic curve pattern on the visual plot to distinguish source type, incubation clues, and IDSR action.",
        diagramKind: "epi_curve",
        nodes: [
            {
                id: "dce-e1",
                stepLabel: "Pattern A",
                title: "Point-Source Outbreak Curve",
                badge: "Single Sharp Peak",
                summary: "Cases rise rapidly to a single sharp peak and fall within one incubation period.",
                keyDetails: [
                    "All cases are exposed to the same source over a brief, defined period (e.g., contaminated funeral meal).",
                    "Time from first case to peak estimates the average incubation period.",
                    "Calculate food/water-specific Attack Rates and Risk Ratios (RR) via a 2×2 cohort table.",
                ],
                examPitfall: "Failing to line-list non-ill attendees, which prevents calculating true Attack Rates.",
            },
            {
                id: "dce-e2",
                stepLabel: "Pattern B",
                title: "Continuous Common-Source Curve",
                badge: "Broad Plateau",
                summary: "Cases rise and remain on a prolonged plateau because the source stays active over weeks.",
                keyDetails: [
                    "Typical of a persistently contaminated community borehole, piped water supply, or industrial exposure.",
                    "No distinct secondary waves; curve drops only after the source is shut down or chlorinated.",
                    "Immediate WASH intervention: chlorination, safe water distribution, and sanitary inspection.",
                ],
                examPitfall: "Assuming an outbreak has ended during a temporary dip while the contaminated water source remains open.",
            },
            {
                id: "dce-e3",
                stepLabel: "Pattern C",
                title: "Propagated (Person-to-Person) Curve",
                badge: "Successive Taller Peaks",
                summary: "Series of progressively larger waves separated by roughly one incubation period.",
                keyDetails: [
                    "Classic for Measles, Meningococcal Meningitis, COVID-19, or Ebola spreading person-to-person.",
                    "Each peak represents a new generation of secondary and tertiary cases.",
                    "Control requires isolation, contact tracing, and ring/mass immunization (HIT = 1 − 1/R₀).",
                ],
                examPitfall: "Delaying IDSR immediate notification (< 24 hours) while waiting for all secondary waves to finish.",
            },
        ],
    },
    PA: {
        track: "PA",
        title: "ABCDE Emergency Survey & Ghana STG Resuscitation Flow",
        subtitle: "Click each step in sequence to master life-saving stabilization before definitive diagnostics.",
        diagramKind: "pipeline",
        nodes: [
            {
                id: "pa-n1",
                stepLabel: "Step A & B",
                title: "Airway & Breathing Stabilization",
                badge: "First 60 Seconds",
                summary: "Assess airway patency, cervical spine protection in trauma, respiratory rate, and SpO₂.",
                keyDetails: [
                    "Open airway (head-tilt/chin-lift or jaw-thrust in trauma); suction secretions.",
                    "Administer high-flow oxygen if SpO₂ < 94% (or < 90% in severe pneumonia/asthma).",
                    "Look for tracheal deviation, silent chest, or RR ≥ 30/min (CURB-65 criterion).",
                ],
                examPitfall: "Sending an unstable hypoxic or airway-compromised patient to X-ray before stabilizing A & B.",
            },
            {
                id: "pa-n2",
                stepLabel: "Step C",
                title: "Circulation & Shock Resuscitation",
                badge: "IV Access & Fluids",
                summary: "Check pulse, BP, capillary refill time, and establish two wide-bore IV cannulae.",
                keyDetails: [
                    "Draw blood for FBC, malaria film/RDT, grouping & cross-match, and blood cultures before antibiotics.",
                    "Give isotonic crystalloid bolus (Ringer's Lactate / Normal Saline) in hypovolaemic/septic shock.",
                    "Avoid rapid fluid overload in severe anaemia, SAM, or acute pulmonary oedema.",
                ],
                examPitfall: "Using sublingual nifedipine in hypertensive emergency—causes precipitous cerebral/renal ischaemia.",
            },
            {
                id: "pa-n3",
                stepLabel: "Step D",
                title: "Disability (GCS & Random Blood Glucose)",
                badge: "DEFG Rule",
                summary: "Don't Ever Forget Glucose! Check GCS (E+V+M), pupils, and bedside RBG in every altered patient.",
                keyDetails: [
                    "Treat hypoglycaemia (< 3.0 mmol/L) immediately with IV 50% Dextrose (or 10% Dextrose in children).",
                    "GCS ≤ 8 requires urgent airway protection.",
                    "In febrile altered consciousness in Ghana, start IV Artesunate 2.4 mg/kg + empiric IV Ceftriaxone.",
                ],
                examPitfall: "Attributing confusion in severe malaria to cerebral malaria without checking bedside blood glucose first.",
            },
            {
                id: "pa-n4",
                stepLabel: "Step E",
                title: "Exposure & Secondary Head-to-Toe Exam",
                badge: "Full Inspection",
                summary: "Expose fully to check temperature, petechial rash, hidden bleeding, and organomegaly while preventing hypothermia.",
                keyDetails: [
                    "Document full vitals, urine output (target ≥ 0.5 mL/kg/hr), and structured SOAP notes.",
                    "Communicate clear SBAR handover when referring to a regional/teaching hospital.",
                ],
                examPitfall: "Leaving elderly or paediatric patients uncovered after examination, causing iatrogenic hypothermia.",
            },
        ],
    },
    NUT: {
        track: "NUT",
        title: "CMAM Severe Acute Malnutrition (SAM) Management Pathway",
        subtitle: "Click each phase of the Ghana Health Service CMAM protocol from screening to full nutritional recovery.",
        diagramKind: "pipeline",
        nodes: [
            {
                id: "nut-n1",
                stepLabel: "Phase 1",
                title: "Anthropometric Screening & Oedema Check",
                badge: "MUAC / WHZ",
                summary: "Screen children 6–59 months for wasting and bilateral nutritional pitting oedema.",
                keyDetails: [
                    "MUAC < 11.5 cm (Red) or WHZ < −3 SD or bilateral pitting oedema (+, ++, +++) = SAM.",
                    "MUAC 11.5–12.4 cm (Yellow) without oedema = Moderate Acute Malnutrition (MAM).",
                    "Always press both feet for 3 seconds to rule out bilateral pitting oedema.",
                ],
                examPitfall: "Classifying a child with MUAC 12.8 cm as normal when bilateral pedal oedema (++) is present—oedema always equals SAM.",
            },
            {
                id: "nut-n2",
                stepLabel: "Phase 2",
                title: "Appetite Test & Medical Complications",
                badge: "OTP vs. Inpatient SC",
                summary: "Determine whether the SAM child qualifies for Outpatient Therapeutic Care (OTP) or Inpatient Stabilization.",
                keyDetails: [
                    "Good appetite + alert + no IMCI danger signs → manage in OTP with weekly RUTF.",
                    "Failed appetite test, hypothermia, hypoglycaemia, severe dehydration, or grade +++ oedema → Inpatient Stabilization Centre (SC).",
                ],
                examPitfall: "Sending a child with failed appetite test home on RUTF—high risk of early mortality.",
            },
            {
                id: "nut-n3",
                stepLabel: "Phase 3",
                title: "Stabilization (F-75) → Transition (F-100)",
                badge: "Caution First",
                summary: "Restore metabolic balance gently before catch-up weight gain.",
                keyDetails: [
                    "Start with low-protein, low-sodium F-75 (75 kcal/100 mL) every 2–3 hours; do NOT give iron during stabilization.",
                    "Once oedema subsides and appetite returns, transition to F-100 (100 kcal/100 mL) or RUTF.",
                    "Add iron only during the rehabilitation phase once infection is controlled.",
                ],
                examPitfall: "Giving high-protein F-100 or iron on Day 1 of complicated SAM triggers refeeding syndrome and heart failure.",
            },
        ],
    },
    CMH: {
        track: "CMH",
        title: "WHO mhGAP & Ghana Mental Health Act (Act 846) Care Pathway",
        subtitle: "Click each clinical stage from organic exclusion to rights-based community follow-up.",
        diagramKind: "pipeline",
        nodes: [
            {
                id: "cmh-n1",
                stepLabel: "Step 1",
                title: "Organic & Substance Exclusion",
                badge: "Medical Clearance",
                summary: "Rule out acute medical or toxic causes before diagnosing primary psychiatric illness.",
                keyDetails: [
                    "Check vitals, malaria RDT, random blood glucose, HIV/syphilis screening, and substance/alcohol history.",
                    "Acute onset, fluctuating consciousness, disorientation, or fever points to delirium over schizophrenia.",
                ],
                examPitfall: "Starting haloperidol without checking blood glucose or malaria in a confused febrile patient.",
            },
            {
                id: "cmh-n2",
                stepLabel: "Step 2",
                title: "MSE & Suicide / Harm Risk Stratification",
                badge: "Safety First",
                summary: "Complete systematic Mental Status Examination and evaluate PHQ-9 Item 9 / intent / means.",
                keyDetails: [
                    "Ask directly and empathetically about suicidal ideation, specific plan, intent, and lethal means access.",
                    "Never leave an acutely suicidal client unattended; establish a collaborative safety plan.",
                ],
                examPitfall: "Avoiding suicide questions out of fear of 'planting the idea'—evidence shows direct inquiry reduces risk.",
            },
            {
                id: "cmh-n3",
                stepLabel: "Step 3",
                title: "Act 846 Safeguards & Recovery Plan",
                badge: "Dignity & Law",
                summary: "Deliver biopsychosocial care protecting human rights under Ghana's Mental Health Act, 2012 (Act 846).",
                keyDetails: [
                    "Prioritize voluntary community-based care in the least restrictive environment.",
                    "Prohibit chaining, seclusion abuse, or inhuman treatment; ensure Mental Health Review Tribunal oversight for involuntary admissions.",
                    "Combine psychoeducation, family support, and mhGAP first-line pharmacotherapy.",
                ],
                examPitfall: "Detaining a patient involuntarily without documented risk criteria and statutory review timelines.",
            },
        ],
    },
    HP: {
        track: "HP",
        title: "PRECEDE-PROCEED & SBCC Campaign Architecture",
        subtitle: "Click each phase to see how Health Promotion officers design and evaluate district interventions.",
        diagramKind: "pipeline",
        nodes: [
            {
                id: "hp-n1",
                stepLabel: "Phase 1",
                title: "Social & Epidemiological Diagnosis",
                badge: "Needs Assessment",
                summary: "Identify priority community health problems using DHIMS2 data and participatory community dialogue.",
                keyDetails: [
                    "Engage Chiefs, Queen Mothers, Assembly Members, and Community Health Management Committees (CHMCs).",
                    "Disaggregate burden by age, sex, and sub-district to target high-risk groups.",
                ],
                examPitfall: "Designing posters and radio jingles before consulting community gatekeepers and baseline KAP data.",
            },
            {
                id: "hp-n2",
                stepLabel: "Phase 2",
                title: "Educational & Ecological Diagnosis",
                badge: "PRECEDE Factors",
                summary: "Classify behavioural determinants into Predisposing, Enabling, and Reinforcing factors.",
                keyDetails: [
                    "Predisposing: knowledge, attitudes, beliefs, perceived susceptibility/barriers (Health Belief Model).",
                    "Enabling: availability, affordability, accessibility of services/commodities (e.g., ITNs, FP clinics).",
                    "Reinforcing: peer support, family approval, midwife encouragement, community norms.",
                ],
                examPitfall: "Confusing Enabling factors (clinic distance/cost) with Predisposing factors (beliefs/knowledge).",
            },
            {
                id: "hp-n3",
                stepLabel: "Phase 3",
                title: "Process, Impact & Outcome Evaluation",
                badge: "PROCEED M&E",
                summary: "Measure implementation fidelity, short-term behaviour shift, and long-term morbidity reduction.",
                keyDetails: [
                    "Process: number of durbars held, IEC materials distributed, reach %.",
                    "Impact: immediate change in knowledge, attitude, and nightly ITN/service uptake %.",
                    "Outcome: reduction in malaria incidence or maternal mortality over 12–24 months.",
                ],
                examPitfall: "Reporting number of flyers printed (Process) as proof of behaviour change (Impact).",
            },
        ],
    },
}
