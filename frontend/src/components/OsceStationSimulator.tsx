import { useEffect, useRef, useState } from "react"

interface VitalSigns {
    bp: string
    pulse: string
    rr: string
    spo2: string
    extra: string
    statusLabel: string
    statusTone: "critical" | "warning" | "stable"
}

interface BranchOption {
    id: string
    label: string
    isOptimal: boolean
    points: number
    feedback: string
    nextVitals: VitalSigns
}

interface BranchStage {
    stageNumber: number
    title: string
    prompt: string
    options: BranchOption[]
}

interface OsceRubricStep {
    id: string
    phase: "Preparation" | "Execution" | "Post-Procedure"
    action: string
    marks: number
    criticalFail?: boolean
    rationale: string
}

interface OsceStation {
    id: string
    title: string
    programs: string
    durationSec: number
    scenario: string
    criticalWarning: string
    initialVitals: VitalSigns
    branches: BranchStage[]
    steps: OsceRubricStep[]
}

const OSCE_STATIONS: OsceStation[] = [
    {
        id: "osce-pph",
        title: "Primary Postpartum Haemorrhage (PPH) Emergency",
        programs: "RM • RGN",
        durationSec: 600,
        scenario: "A 29-year-old Para 3 mother delivers a 3.9 kg infant vaginally. Five minutes after placental expulsion, she develops heavy bright-red vaginal bleeding (~650 mL) and feels dizzy.",
        criticalWarning: "Delaying uterine massage/oxytocin or failing to summon senior obstetric help and establish large-bore IV access risks hypovolaemic shock.",
        initialVitals: {
            bp: "86/52 mmHg",
            pulse: "126 bpm",
            rr: "26 /min",
            spo2: "92%",
            extra: "Fundus: Soft & Boggy above umbilicus",
            statusLabel: "Haemodynamic Instability — Active PPH",
            statusTone: "critical",
        },
        branches: [
            {
                stageNumber: 1,
                title: "Immediate First-Line Bedside Response",
                prompt: "You palpate a soft, boggy uterus with active vaginal bleeding. What is your immediate priority action?",
                options: [
                    {
                        id: "pph-1a",
                        label: "Shout for help, perform immediate bimanual/fundal uterine massage, and administer Oxytocin 10 IU IV/IM",
                        isOptimal: true,
                        points: 4,
                        feedback: "Correct. Uterine atony accounts for ~70% of primary PPH; immediate fundal massage plus first-line uterotonic (Oxytocin 10 IU) stimulates myometrial contraction while mobilizing the team.",
                        nextVitals: {
                            bp: "90/56 mmHg",
                            pulse: "118 bpm",
                            rr: "24 /min",
                            spo2: "94%",
                            extra: "Fundus: Contracting intermittently",
                            statusLabel: "Partial Uterine Response — Resuscitation Ongoing",
                            statusTone: "warning",
                        },
                    },
                    {
                        id: "pph-1b",
                        label: "Insert an indwelling urinary catheter first and wait 15 minutes to observe bleeding",
                        isOptimal: false,
                        points: 1,
                        feedback: "Unsafe delay. While emptying the bladder helps uterine contraction later, waiting 15 minutes without uterine massage or oxytocin worsens blood loss.",
                        nextVitals: {
                            bp: "78/44 mmHg",
                            pulse: "138 bpm",
                            rr: "30 /min",
                            spo2: "89%",
                            extra: "Fundus: Boggy; ongoing heavy clots",
                            statusLabel: "Deteriorating — Decompensated Shock Risk",
                            statusTone: "critical",
                        },
                    },
                    {
                        id: "pph-1c",
                        label: "Administer Ergometrine 0.5 mg IV rapidly without checking blood pressure or history",
                        isOptimal: false,
                        points: 1,
                        feedback: "Hazardous. Ergometrine is contraindicated in hypertension/pre-eclampsia and rapid IV bolus can provoke severe hypertensive crisis; Oxytocin is first-line.",
                        nextVitals: {
                            bp: "152/98 mmHg",
                            pulse: "132 bpm",
                            rr: "28 /min",
                            spo2: "91%",
                            extra: "Fundus: Firm; severe headache reported",
                            statusLabel: "Hypertensive Reaction — Reassess Immediately",
                            statusTone: "warning",
                        },
                    },
                ],
            },
            {
                stageNumber: 2,
                title: "Circulatory Resuscitation & Antifibrinolytic Therapy",
                prompt: "Uterine massage is underway. Which fluid and pharmacologic bundle aligns with Ghana STG / WHO PPH guidelines?",
                options: [
                    {
                        id: "pph-2a",
                        label: "Site two large-bore IV cannulae (16G–18G), draw blood for GXM/FBC, infuse warm Normal Saline/Ringer's Lactate, and give Tranexamic Acid 1 g IV over 10 min",
                        isOptimal: true,
                        points: 4,
                        feedback: "Optimal. Dual large-bore IV access restores intravascular volume, cross-matching prepares blood products, and Tranexamic Acid 1 g IV within 3 hours significantly reduces PPH mortality.",
                        nextVitals: {
                            bp: "102/64 mmHg",
                            pulse: "104 bpm",
                            rr: "20 /min",
                            spo2: "97%",
                            extra: "Fundus: Firm & central at umbilicus",
                            statusLabel: "Stabilizing — Good Perfusion Response",
                            statusTone: "stable",
                        },
                    },
                    {
                        id: "pph-2b",
                        label: "Infuse 5% Dextrose in Water rapidly via a 24G cannula to restore blood pressure",
                        isOptimal: false,
                        points: 1,
                        feedback: "Incorrect fluid and gauge. Isotonic crystalloids (0.9% Normal Saline or Ringer's Lactate) via wide-bore (16G–18G) cannulae are required for haemorrhagic resuscitation, not 5% Dextrose.",
                        nextVitals: {
                            bp: "82/48 mmHg",
                            pulse: "130 bpm",
                            rr: "26 /min",
                            spo2: "92%",
                            extra: "Fundus: Moderately firm; slow IV flow",
                            statusLabel: "Inadequate Volume Expansion",
                            statusTone: "critical",
                        },
                    },
                ],
            },
            {
                stageNumber: 3,
                title: "Post-Stabilization Surveillance & Documentation",
                prompt: "Bleeding has slowed and the fundus is firm. What ongoing ward surveillance is mandatory?",
                options: [
                    {
                        id: "pph-3a",
                        label: "Empty bladder via Foley catheter, monitor BP/pulse/uterine tone/lochia every 15 min for 2 hours, keep mother warm, and record cumulative blood loss",
                        isOptimal: true,
                        points: 3,
                        feedback: "Complete N&MC standard. Frequent fourth-stage observations detect recurrent uterine atony early while preventing hypothermia and coagulopathy.",
                        nextVitals: {
                            bp: "112/70 mmHg",
                            pulse: "92 bpm",
                            rr: "18 /min",
                            spo2: "99%",
                            extra: "Fundus: Firm; Urine output > 40 mL/hr",
                            statusLabel: "Stabilized — Ready for Handover",
                            statusTone: "stable",
                        },
                    },
                    {
                        id: "pph-3b",
                        label: "Leave the mother to rest undisturbed and recheck vital signs after 4 hours",
                        isOptimal: false,
                        points: 0,
                        feedback: "Critical omission. Recurrent atony can occur silently; observations every 15 minutes during the first 2 hours are mandatory.",
                        nextVitals: {
                            bp: "88/54 mmHg",
                            pulse: "120 bpm",
                            rr: "24 /min",
                            spo2: "94%",
                            extra: "Fundus: Re-relaxed with pooled blood",
                            statusLabel: "Re-bleeding Risk — Monitoring Lapse",
                            statusTone: "critical",
                        },
                    },
                ],
            },
        ],
        steps: [
            { id: "pph1", phase: "Preparation", action: "Call for senior obstetric/midwifery help immediately and explain urgent actions to the mother.", marks: 2, criticalFail: true, rationale: "Team mobilization ensures simultaneous airway, IV access, and uterotonic delivery." },
            { id: "pph2", phase: "Execution", action: "Rub up a uterine contraction via fundal massage and administer Oxytocin 10 IU IV/IM.", marks: 3, criticalFail: true, rationale: "Treats uterine atony—the commonest cause of primary PPH." },
            { id: "pph3", phase: "Execution", action: "Establish two large-bore IV lines (16G–18G), take blood for grouping/cross-match & FBC, and infuse isotonic crystalloids.", marks: 3, criticalFail: true, rationale: "Restores circulating volume and prepares packed red cells." },
            { id: "pph4", phase: "Execution", action: "Administer Tranexamic Acid 1 g IV slowly over 10 minutes and inspect genital tract/placenta for tears or retained tissue.", marks: 2, rationale: "Addresses trauma/tissue causes and inhibits fibrinolysis." },
            { id: "pph5", phase: "Post-Procedure", action: "Insert Foley catheter to keep bladder empty, monitor vitals/uterus every 15 minutes for 2 hours, and document.", marks: 2, rationale: "Prevents bladder-induced atony and tracks ongoing resuscitation." },
        ],
    },
    {
        id: "osce-mgso4-tox",
        title: "Eclampsia & Magnesium Sulfate Toxicity",
        programs: "RM • RGN",
        durationSec: 600,
        scenario: "A 24-year-old primigravida on the Pritchard Magnesium Sulfate maintenance regimen for severe pre-eclampsia becomes drowsy. Assessment shows RR 10 breaths/min and absent patellar reflexes.",
        criticalWarning: "Administering another MgSO4 dose when RR < 16/min, patellar reflexes are absent, or urine output < 30 mL/hr causes respiratory and cardiac arrest.",
        initialVitals: {
            bp: "162/106 mmHg",
            pulse: "88 bpm",
            rr: "10 /min",
            spo2: "90%",
            extra: "Patellar Reflexes: Absent | Urine: 22 mL/hr",
            statusLabel: "Acute Magnesium Sulfate Toxicity",
            statusTone: "critical",
        },
        branches: [
            {
                stageNumber: 1,
                title: "Immediate Toxicity Recognition & Action",
                prompt: "With RR 10/min and absent deep tendon reflexes, what is your immediate nursing action?",
                options: [
                    {
                        id: "mg-1a",
                        label: "Withhold/stop Magnesium Sulfate immediately, place patient in left lateral position, support airway/oxygen, and call for medical review",
                        isOptimal: true,
                        points: 4,
                        feedback: "Correct. Loss of patellar reflexes followed by respiratory depression (<16/min) signals MgSO4 toxicity; stopping further magnesium and protecting oxygenation is life-saving.",
                        nextVitals: {
                            bp: "158/102 mmHg",
                            pulse: "90 bpm",
                            rr: "11 /min",
                            spo2: "95%",
                            extra: "MgSO4 Held | Oxygen 6 L/min via mask",
                            statusLabel: "MgSO4 Stopped — Antidote Required",
                            statusTone: "warning",
                        },
                    },
                    {
                        id: "mg-1b",
                        label: "Give half of the scheduled 5 g IM maintenance dose because BP is still 162/106 mmHg",
                        isOptimal: false,
                        points: 0,
                        feedback: "Fatal error. MgSO4 is an anticonvulsant, not a primary antihypertensive, and giving any further dose during respiratory depression causes respiratory arrest.",
                        nextVitals: {
                            bp: "150/96 mmHg",
                            pulse: "64 bpm",
                            rr: "6 /min",
                            spo2: "81%",
                            extra: "Apnoea impending — Emergency resuscitation needed",
                            statusLabel: "Severe Respiratory Depression",
                            statusTone: "critical",
                        },
                    },
                ],
            },
            {
                stageNumber: 2,
                title: "Specific Pharmacological Antidote",
                prompt: "Which specific antidote and dose must be administered immediately?",
                options: [
                    {
                        id: "mg-2a",
                        label: "Administer 10% Calcium Gluconate 10 mL (1 g) IV slowly over 3–10 minutes while monitoring cardiac rhythm and respirations",
                        isOptimal: true,
                        points: 4,
                        feedback: "Exact N&MC / GHS standard. Calcium ions directly antagonize magnesium at the neuromuscular junction, rapidly restoring respiratory drive and reflexes.",
                        nextVitals: {
                            bp: "156/100 mmHg",
                            pulse: "86 bpm",
                            rr: "16 /min",
                            spo2: "98%",
                            extra: "Patellar Reflexes: Returning | Alert",
                            statusLabel: "Respirations Restored — Antidote Effective",
                            statusTone: "stable",
                        },
                    },
                    {
                        id: "mg-2b",
                        label: "Administer Naloxone 0.4 mg IV push",
                        isOptimal: false,
                        points: 0,
                        feedback: "Incorrect antidote. Naloxone reverses opioid toxicity, not hypermagnesaemia. Calcium Gluconate (10 mL of 10% solution IV) is the specific antidote.",
                        nextVitals: {
                            bp: "160/104 mmHg",
                            pulse: "84 bpm",
                            rr: "10 /min",
                            spo2: "91%",
                            extra: "No response to Naloxone",
                            statusLabel: "Persistent MgSO4 Toxicity",
                            statusTone: "critical",
                        },
                    },
                ],
            },
        ],
        steps: [
            { id: "mg1", phase: "Preparation", action: "Verify MgSO4 safety triad before every dose: RR >= 16/min, patellar reflexes present, urine output >= 30 mL/hr.", marks: 3, criticalFail: true, rationale: "Prevents progression from reflex loss to respiratory arrest." },
            { id: "mg2", phase: "Execution", action: "Immediately withhold/discontinue MgSO4, position left lateral, and administer supplemental oxygen.", marks: 3, criticalFail: true, rationale: "Halts further magnesium absorption and prevents aspiration/hypoxia." },
            { id: "mg3", phase: "Execution", action: "Administer 10 mL of 10% Calcium Gluconate IV slowly over 3–10 minutes.", marks: 3, criticalFail: true, rationale: "Specific physiological antagonist for magnesium toxicity." },
            { id: "mg4", phase: "Post-Procedure", action: "Monitor RR, SpO2, patellar reflexes, FHR, and hourly urine output closely and document incident.", marks: 2, rationale: "Ensures sustained neuromuscular recovery and maternal-fetal safety." },
        ],
    },
    {
        id: "osce-wound-dressing",
        title: "Aseptic Surgical Wound Dressing",
        programs: "RGN • NAC",
        durationSec: 600,
        scenario: "A post-laparotomy patient on Day 3 has mild serosanguinous drainage on an abdominal dressing. Perform aseptic dressing change and wound assessment.",
        criticalWarning: "Breaking sterile field without re-gloving/re-starting or failing to perform hand hygiene is an automatic safety failure.",
        initialVitals: {
            bp: "118/74 mmHg",
            pulse: "82 bpm",
            rr: "18 /min",
            spo2: "98%",
            extra: "Temp: 37.2°C | Dressing: Mild serous stain",
            statusLabel: "Stable Post-Op — Aseptic Technique Required",
            statusTone: "stable",
        },
        branches: [
            {
                stageNumber: 1,
                title: "Pre-Procedure Preparation & Removal of Soiled Dressing",
                prompt: "After hand hygiene, explaining the procedure, and screening the bed, how should you remove the old dressing?",
                options: [
                    {
                        id: "wd-1a",
                        label: "Don clean non-sterile gloves, peel adhesive tape gently toward the incision line while supporting skin, and discard into yellow infectious bin",
                        isOptimal: true,
                        points: 4,
                        feedback: "Correct. Pulling tape toward the incision prevents tension on healing wound edges, and clean gloves protect the nurse from body fluids.",
                        nextVitals: {
                            bp: "118/74 mmHg",
                            pulse: "80 bpm",
                            rr: "18 /min",
                            spo2: "98%",
                            extra: "Incision: Approximated, no purulent exudate",
                            statusLabel: "Wound Exposed — Ready for Sterile Cleansing",
                            statusTone: "stable",
                        },
                    },
                    {
                        id: "wd-1b",
                        label: "Put on sterile gloves first, remove the dirty dressing, and use the same gloves to clean the wound",
                        isOptimal: false,
                        points: 0,
                        feedback: "Aseptic breach. Removing a soiled dressing contaminates sterile gloves; you must remove clean gloves, perform hand hygiene, and don fresh sterile gloves.",
                        nextVitals: {
                            bp: "120/76 mmHg",
                            pulse: "84 bpm",
                            rr: "18 /min",
                            spo2: "98%",
                            extra: "Sterile Field Compromised",
                            statusLabel: "Infection Control Breach",
                            statusTone: "critical",
                        },
                    },
                ],
            },
            {
                stageNumber: 2,
                title: "Sterile Wound Cleansing Technique",
                prompt: "With fresh sterile gloves on and sterile Normal Saline prepared, how do you cleanse the surgical incision?",
                options: [
                    {
                        id: "wd-2a",
                        label: "Cleanse from the incision line (cleanest area) outward to the periphery using one sterile swab per single downward stroke",
                        isOptimal: true,
                        points: 4,
                        feedback: "Exact N&MC aseptic principle. Moving from cleanest to least contaminated with a fresh swab per stroke prevents dragging skin flora into the incision.",
                        nextVitals: {
                            bp: "116/72 mmHg",
                            pulse: "78 bpm",
                            rr: "17 /min",
                            spo2: "99%",
                            extra: "Wound Cleansed & Sterile Dressing Applied",
                            statusLabel: "Aseptic Standard Achieved",
                            statusTone: "stable",
                        },
                    },
                    {
                        id: "wd-2b",
                        label: "Wipe back and forth across the surrounding skin and incision using the same gauze swab to save supplies",
                        isOptimal: false,
                        points: 0,
                        feedback: "Contamination risk. Back-and-forth wiping transfers peri-wound bacteria directly into the surgical incision.",
                        nextVitals: {
                            bp: "120/76 mmHg",
                            pulse: "84 bpm",
                            rr: "18 /min",
                            spo2: "98%",
                            extra: "Peri-wound flora introduced",
                            statusLabel: "Surgical Site Infection Risk",
                            statusTone: "critical",
                        },
                    },
                ],
            },
        ],
        steps: [
            { id: "w1", phase: "Preparation", action: "Perform hand hygiene, explain procedure, and screen/position patient comfortably.", marks: 2, criticalFail: true, rationale: "Infection prevention and informed consent protect patient dignity and prevent SSI." },
            { id: "w2", phase: "Execution", action: "Don clean gloves, loosen tape toward wound, and remove old dressing carefully without contaminating wound.", marks: 2, rationale: "Pulling toward the wound protects fresh granulation/sutures." },
            { id: "w3", phase: "Execution", action: "Assess incision edges for erythema, dehiscence, warmth, odour, or purulent exudate.", marks: 2, rationale: "Early detection catches surgical site infection or wound separation promptly." },
            { id: "w4", phase: "Execution", action: "Perform hand hygiene, don sterile gloves, and cleanse from incision outward using one swab per stroke.", marks: 3, criticalFail: true, rationale: "Wiping inward reintroduces skin flora into the sterile incision line." },
            { id: "w5", phase: "Post-Procedure", action: "Apply sterile gauze and secure dressing; dispose of infectious waste in yellow bin and document findings.", marks: 2, rationale: "Proper waste segregation prevents ward cross-contamination." },
        ],
    },
    {
        id: "osce-dka",
        title: "Diabetic Ketoacidosis (DKA) Initial Resuscitation",
        programs: "RGN • NAC",
        durationSec: 600,
        scenario: "A 22-year-old known Type 1 diabetic presents with vomiting, abdominal pain, deep rapid Kussmaul breathing, and Random Blood Sugar (RBS) of 28.4 mmol/L with ketonuria (+++).",
        criticalWarning: "Starting IV Regular Insulin before fluid resuscitation or when serum potassium (K+) is < 3.3 mmol/L can trigger fatal hypokalaemic cardiac arrhythmia.",
        initialVitals: {
            bp: "92/58 mmHg",
            pulse: "122 bpm",
            rr: "30 /min",
            spo2: "97%",
            extra: "RBS: 28.4 mmol/L | Ketones: +++ | Dehydrated",
            statusLabel: "Severe DKA & Volume Depletion",
            statusTone: "critical",
        },
        branches: [
            {
                stageNumber: 1,
                title: "Initial Priority Intervention in DKA",
                prompt: "The patient is hypotensive (92/58 mmHg) and tachycardic (122 bpm). What is the first priority before insulin?",
                options: [
                    {
                        id: "dka-1a",
                        label: "Establish IV access, draw blood for electrolytes (K+, Na+), FBC, urea/creatinine, and infuse 1,000 mL of 0.9% Normal Saline over the first 1 hour",
                        isOptimal: true,
                        points: 4,
                        feedback: "Correct per Ghana STG & international DKA protocol. Restoring intravascular volume with isotonic 0.9% Normal Saline improves renal perfusion and lowers glucose before insulin.",
                        nextVitals: {
                            bp: "104/66 mmHg",
                            pulse: "108 bpm",
                            rr: "26 /min",
                            spo2: "98%",
                            extra: "RBS: 24.8 mmol/L | Serum K+: 4.1 mmol/L",
                            statusLabel: "Volume Improving — K+ Safe for Insulin",
                            statusTone: "warning",
                        },
                    },
                    {
                        id: "dka-1b",
                        label: "Administer 20 units of Soluble Insulin IV bolus immediately before checking serum potassium or starting fluids",
                        isOptimal: false,
                        points: 0,
                        feedback: "Dangerous. Insulin drives potassium intracellularly and drops intravascular osmolality; giving insulin before fluids and K+ verification risks shock and fatal arrhythmia.",
                        nextVitals: {
                            bp: "80/46 mmHg",
                            pulse: "136 bpm",
                            rr: "32 /min",
                            spo2: "94%",
                            extra: "Hypotension & Hypokalaemia Risk",
                            statusLabel: "Cardiovascular Collapse Risk",
                            statusTone: "critical",
                        },
                    },
                ],
            },
            {
                stageNumber: 2,
                title: "Insulin Infusion & Electrolyte Safety",
                prompt: "Lab results return Serum K+ = 4.1 mmol/L. How do you safely initiate insulin therapy?",
                options: [
                    {
                        id: "dka-2a",
                        label: "Start continuous IV Regular (Soluble) Insulin infusion at 0.1 units/kg/hr, add KCl to maintenance IV fluids once urine output is confirmed, and monitor RBS hourly",
                        isOptimal: true,
                        points: 4,
                        feedback: "Spot on. Fixed-rate IV Regular Insulin (0.1 units/kg/hr) with potassium replacement and hourly RBS checks safely clears ketones without cerebral oedema.",
                        nextVitals: {
                            bp: "112/70 mmHg",
                            pulse: "94 bpm",
                            rr: "20 /min",
                            spo2: "99%",
                            extra: "RBS falling 3.5 mmol/L/hr | Ketones clearing",
                            statusLabel: "Controlled Metabolic Correction",
                            statusTone: "stable",
                        },
                    },
                    {
                        id: "dka-2b",
                        label: "Administer long-acting Insulin Glargine subcutaneously as the sole treatment",
                        isOptimal: false,
                        points: 0,
                        feedback: "Incorrect. Long-acting basal insulin has slow, erratic absorption in dehydrated DKA patients; short-acting Regular (Soluble) IV insulin is required.",
                        nextVitals: {
                            bp: "96/60 mmHg",
                            pulse: "116 bpm",
                            rr: "28 /min",
                            spo2: "96%",
                            extra: "RBS: 25.1 mmol/L | Persistent ketoacidosis",
                            statusLabel: "Unresolved Ketoacidosis",
                            statusTone: "warning",
                        },
                    },
                ],
            },
        ],
        steps: [
            { id: "dka1", phase: "Preparation", action: "Assess ABCs, Glasgow Coma Scale, hydration status, and check bedside capillary RBS & urine ketones.", marks: 2, rationale: "Establishes severity of dehydration and ketoacidosis." },
            { id: "dka2", phase: "Execution", action: "Infuse 0.9% Normal Saline (1 L in 1st hour) and verify serum potassium (K+ >= 3.3 mmol/L) before insulin.", marks: 4, criticalFail: true, rationale: "Prevents hypovolaemic collapse and insulin-induced hypokalaemic arrest." },
            { id: "dka3", phase: "Execution", action: "Administer Regular (Soluble) Insulin IV infusion at 0.1 units/kg/hr and add KCl when K+ is 3.3–5.2 mmol/L.", marks: 3, criticalFail: true, rationale: "Halts ketogenesis and prevents total-body potassium depletion." },
            { id: "dka4", phase: "Post-Procedure", action: "Monitor RBS hourly, switch to 5% Dextrose-Saline when RBS reaches ~14 mmol/L, and chart strict fluid balance.", marks: 2, rationale: "Prevents hypoglycaemia while continuing insulin until ketosis resolves." },
        ],
    },
    {
        id: "osce-mse-risk",
        title: "Acute Psychiatric Risk & Mental Status Exam (MSE)",
        programs: "RPN • RGN",
        durationSec: 600,
        scenario: "A 31-year-old male is brought to the psychiatric outpatient unit by relatives after giving away personal belongings and expressing hopelessness following job loss.",
        criticalWarning: "Leaving an actively suicidal client unattended or applying mechanical restraint without clinical justification violates Ghana Mental Health Act, 2012 (Act 846).",
        initialVitals: {
            bp: "126/80 mmHg",
            pulse: "94 bpm",
            rr: "18 /min",
            spo2: "99%",
            extra: "Affect: Constricted | Speech: Soft & Slow",
            statusLabel: "High Self-Harm / Suicide Risk Alert",
            statusTone: "critical",
        },
        branches: [
            {
                stageNumber: 1,
                title: "Therapeutic Engagement & Direct Suicide Risk Assessment",
                prompt: "You escort the client to a quiet, safe consultation room. How do you assess suicide risk during the MSE?",
                options: [
                    {
                        id: "mse-1a",
                        label: "Maintain calm, non-judgmental eye contact and ask directly and empathetically about suicidal thoughts, specific plans, intent, and access to lethal means",
                        isOptimal: true,
                        points: 4,
                        feedback: "Correct. Asking directly about suicide does not plant the idea; it relieves distress, builds trust, and determines immediate lethality and observation level.",
                        nextVitals: {
                            bp: "122/78 mmHg",
                            pulse: "86 bpm",
                            rr: "17 /min",
                            spo2: "99%",
                            extra: "Client discloses active plan; accepts support",
                            statusLabel: "Rapport Established — Active Plan Identified",
                            statusTone: "warning",
                        },
                    },
                    {
                        id: "mse-1b",
                        label: "Avoid mentioning suicide so you do not put the idea into his head, and lecture him to be grateful for life",
                        isOptimal: false,
                        points: 0,
                        feedback: "Non-therapeutic and unsafe. Moralizing blocks disclosure and failing to ask directly misses acute suicidal intent.",
                        nextVitals: {
                            bp: "134/86 mmHg",
                            pulse: "102 bpm",
                            rr: "20 /min",
                            spo2: "98%",
                            extra: "Client withdraws & refuses further speech",
                            statusLabel: "Therapeutic Alliance Broken",
                            statusTone: "critical",
                        },
                    },
                ],
            },
            {
                stageNumber: 2,
                title: "Environmental Safety & Act 846 Least-Restrictive Care",
                prompt: "The client admits to having purchased pesticide at home with intent to end his life tonight. What is the priority nursing intervention?",
                options: [
                    {
                        id: "mse-2a",
                        label: "Initiate continuous 1:1 observation, remove sharp/ligature hazards from the room, involve the psychiatrist/family to remove lethal means at home, and document MSE",
                        isOptimal: true,
                        points: 4,
                        feedback: "Meets N&MC & Mental Health Act 846 standards. Continuous 1:1 observation and lethal-means restriction protect life while preserving patient dignity without unnecessary restraint.",
                        nextVitals: {
                            bp: "120/76 mmHg",
                            pulse: "80 bpm",
                            rr: "16 /min",
                            spo2: "99%",
                            extra: "1:1 Safe Observation Active | Care Plan Initiated",
                            statusLabel: "Client Safe — Structured Care Initiated",
                            statusTone: "stable",
                        },
                    },
                    {
                        id: "mse-2b",
                        label: "Immediately shackle/tie the cooperative client to a bedpost before speaking with the prescriber",
                        isOptimal: false,
                        points: 0,
                        feedback: "Unlawful under Act 846. Mechanical restraint is strictly a last resort for imminent physical violence when de-escalation fails, never for a cooperative depressed client.",
                        nextVitals: {
                            bp: "148/94 mmHg",
                            pulse: "114 bpm",
                            rr: "24 /min",
                            spo2: "97%",
                            extra: "Severe agitation & trauma induced",
                            statusLabel: "Act 846 Human Rights Violation",
                            statusTone: "critical",
                        },
                    },
                ],
            },
        ],
        steps: [
            { id: "mse1", phase: "Preparation", action: "Ensure a private, hazard-free interview environment and introduce self calmly.", marks: 2, criticalFail: true, rationale: "Establishes physical and psychological safety." },
            { id: "mse2", phase: "Execution", action: "Assess appearance, behaviour, speech, mood/affect, thought content (suicidal ideation/plan), perception, cognition, and insight.", marks: 3, rationale: "Systematic MSE covers all core psychiatric domains." },
            { id: "mse3", phase: "Execution", action: "Ask directly about suicidal ideation, plan, intent, and lethal means without judgment.", marks: 3, criticalFail: true, rationale: "Direct inquiry accurately stratifies imminent self-harm risk." },
            { id: "mse4", phase: "Post-Procedure", action: "Institute 1:1 continuous observation, remove hazards, uphold Act 846 dignity, and hand over to psychiatric team.", marks: 3, criticalFail: true, rationale: "Prevents inpatient self-harm while respecting statutory patient rights." },
        ],
    },
]

function formatClock(sec: number): string {
    const mins = Math.floor(sec / 60)
    const rem = sec % 60
    return `${String(mins).padStart(2, "0")}:${String(rem).padStart(2, "0")}`
}

export default function OsceStationSimulator() {
    const [stationId, setStationId] = useState<string>(OSCE_STATIONS[0].id)
    const [simMode, setSimMode] = useState<"branching" | "rubric">("branching")
    const [remainingSec, setRemainingSec] = useState<number>(OSCE_STATIONS[0].durationSec)
    const [running, setRunning] = useState<boolean>(false)

    // Branching clinical simulator state
    const [stageIdx, setStageIdx] = useState<number>(0)
    const [branchChoices, setBranchChoices] = useState<Record<number, BranchOption>>({})
    const [currentVitals, setCurrentVitals] = useState<VitalSigns>(OSCE_STATIONS[0].initialVitals)

    // Rubric checklist state
    const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({})
    const [submitted, setSubmitted] = useState<boolean>(false)
    const timerRef = useRef<number | null>(null)

    const station = OSCE_STATIONS.find((s) => s.id === stationId) || OSCE_STATIONS[0]

    useEffect(() => {
        if (!running) return
        timerRef.current = window.setInterval(() => {
            setRemainingSec((prev) => {
                if (prev <= 1) {
                    setRunning(false)
                    setSubmitted(true)
                    return 0
                }
                return prev - 1
            })
        }, 1000)
        return () => {
            if (timerRef.current) window.clearInterval(timerRef.current)
        }
    }, [running])

    function selectStation(id: string) {
        const next = OSCE_STATIONS.find((s) => s.id === id) || OSCE_STATIONS[0]
        setStationId(next.id)
        setRemainingSec(next.durationSec)
        setRunning(false)
        setStageIdx(0)
        setBranchChoices({})
        setCurrentVitals(next.initialVitals)
        setCheckedIds({})
        setSubmitted(false)
    }

    function handleSelectBranch(opt: BranchOption) {
        if (branchChoices[stageIdx]) return
        if (!running) setRunning(true)
        setBranchChoices((prev) => ({ ...prev, [stageIdx]: opt }))
        setCurrentVitals(opt.nextVitals)
    }

    function toggleStep(id: string) {
        if (submitted) return
        setCheckedIds((prev) => ({ ...prev, [id]: !prev[id] }))
    }

    const totalMarks = station.steps.reduce((acc, s) => acc + s.marks, 0)
    const earnedMarks = station.steps.reduce((acc, s) => (checkedIds[s.id] ? acc + s.marks : acc), 0)
    const missedCriticalSteps = station.steps.filter((s) => s.criticalFail && !checkedIds[s.id])
    const pct = totalMarks > 0 ? Math.round((earnedMarks / totalMarks) * 100) : 0
    const passed = submitted && missedCriticalSteps.length === 0 && pct >= 70

    const maxBranchPoints = station.branches.reduce(
        (sum, b) => sum + Math.max(...b.options.map((o) => o.points)),
        0
    )
    const earnedBranchPoints = Object.values(branchChoices).reduce((sum, o) => sum + o.points, 0)
    const branchPct = maxBranchPoints > 0 ? Math.round((earnedBranchPoints / maxBranchPoints) * 100) : 0

    const currentStage = station.branches[stageIdx]
    const chosenForStage = branchChoices[stageIdx]

    const vitalBadgeClass =
        currentVitals.statusTone === "critical"
            ? "border-red-300 bg-red-50 text-red-900"
            : currentVitals.statusTone === "warning"
            ? "border-amber-300 bg-amber-50 text-amber-900"
            : "border-emerald-300 bg-emerald-50 text-emerald-900"

    return (
        <div className="space-y-5">
            {/* Station Selector Pills */}
            <div className="flex flex-wrap gap-2">
                {OSCE_STATIONS.map((s) => (
                    <button
                        key={s.id}
                        type="button"
                        onClick={() => selectStation(s.id)}
                        className={`rounded-xl border px-3.5 py-2 text-left text-xs font-semibold transition ${
                            s.id === station.id
                                ? "border-brand-600 bg-brand-700 text-white shadow-xs"
                                : "border-border bg-white text-on-surface hover:bg-surface-subtle"
                        }`}
                    >
                        <div className="opacity-80 text-[10px] uppercase tracking-wider">{s.programs}</div>
                        <div className="mt-0.5 font-bold">{s.title}</div>
                    </button>
                ))}
            </div>

            {/* Station Timer & Scenario Card */}
            <div className="rounded-2xl border border-border bg-white p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                    <div className="max-w-2xl">
                        <span className="inline-block rounded-full bg-brand-50 border border-brand-200 px-2.5 py-0.5 text-xs font-bold text-brand-800">
                            {station.programs} • N&amp;MC Practical Station
                        </span>
                        <h3 className="mt-1.5 text-base sm:text-lg font-extrabold text-on-surface">{station.title}</h3>
                        <p className="mt-1 text-sm text-on-surface-muted leading-relaxed">{station.scenario}</p>
                    </div>

                    <div className="flex items-center gap-3 bg-surface-subtle rounded-xl px-4 py-3 border border-border">
                        <div>
                            <div className="text-[11px] uppercase tracking-wider text-on-surface-muted font-semibold">
                                Station Clock
                            </div>
                            <div className={`text-2xl font-mono font-bold ${remainingSec <= 120 ? "text-red-600" : "text-on-surface"}`}>
                                {formatClock(remainingSec)}
                            </div>
                        </div>
                        <div className="flex gap-1.5">
                            <button
                                type="button"
                                onClick={() => setRunning((r) => !r)}
                                className="rounded-lg bg-brand-700 hover:bg-brand-800 px-3 py-1.5 text-xs font-semibold text-white"
                            >
                                {running ? "Pause" : "Start"}
                            </button>
                            <button
                                type="button"
                                onClick={() => selectStation(station.id)}
                                className="rounded-lg border border-border bg-white px-2.5 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-subtle"
                            >
                                Reset
                            </button>
                        </div>
                    </div>
                </div>

                {/* Mode Switcher */}
                <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                        <button
                            type="button"
                            onClick={() => setSimMode("branching")}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                                simMode === "branching"
                                    ? "bg-white text-brand-800 shadow-2xs"
                                    : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            1. Interactive Ward Simulation (Live Vitals)
                        </button>
                        <button
                            type="button"
                            onClick={() => setSimMode("rubric")}
                            className={`rounded-lg px-3.5 py-1.5 text-xs font-bold transition ${
                                simMode === "rubric"
                                    ? "bg-white text-brand-800 shadow-2xs"
                                    : "text-slate-600 hover:text-slate-900"
                            }`}
                        >
                            2. N&amp;MC Examiner Checklist ({totalMarks} Marks)
                        </button>
                    </div>

                    <span className="text-xs font-semibold text-slate-500">
                        {simMode === "branching"
                            ? `Decision Stage ${stageIdx + 1} of ${station.branches.length}`
                            : `${Object.values(checkedIds).filter(Boolean).length} of ${station.steps.length} steps marked`}
                    </span>
                </div>

                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-900">
                    <span className="font-bold">Critical Safety Rule:</span> {station.criticalWarning}
                </div>

                {simMode === "branching" ? (
                    <div className="space-y-4">
                        {/* Live Patient Bedside Monitor */}
                        <div className={`rounded-2xl border p-4 space-y-3 transition-colors ${vitalBadgeClass}`}>
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-[11px] font-black uppercase tracking-wider">
                                    Live Bedside Patient Monitor
                                </span>
                                <span className="rounded-full bg-white/80 px-3 py-0.5 text-xs font-extrabold">
                                    {currentVitals.statusLabel}
                                </span>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
                                <div className="rounded-xl bg-white/90 p-2.5 border border-black/5">
                                    <div className="text-[10px] font-bold uppercase text-slate-500">Blood Pressure</div>
                                    <div className="mt-0.5 text-sm font-black text-slate-900">{currentVitals.bp}</div>
                                </div>
                                <div className="rounded-xl bg-white/90 p-2.5 border border-black/5">
                                    <div className="text-[10px] font-bold uppercase text-slate-500">Heart Rate</div>
                                    <div className="mt-0.5 text-sm font-black text-slate-900">{currentVitals.pulse}</div>
                                </div>
                                <div className="rounded-xl bg-white/90 p-2.5 border border-black/5">
                                    <div className="text-[10px] font-bold uppercase text-slate-500">Resp Rate</div>
                                    <div className="mt-0.5 text-sm font-black text-slate-900">{currentVitals.rr}</div>
                                </div>
                                <div className="rounded-xl bg-white/90 p-2.5 border border-black/5">
                                    <div className="text-[10px] font-bold uppercase text-slate-500">SpO2</div>
                                    <div className="mt-0.5 text-sm font-black text-slate-900">{currentVitals.spo2}</div>
                                </div>
                                <div className="col-span-2 sm:col-span-1 rounded-xl bg-white/90 p-2.5 border border-black/5">
                                    <div className="text-[10px] font-bold uppercase text-slate-500">Clinical Finding</div>
                                    <div className="mt-0.5 text-xs font-extrabold text-slate-900">{currentVitals.extra}</div>
                                </div>
                            </div>
                        </div>

                        {/* Branching Decision Prompt */}
                        {currentStage && (
                            <div className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 sm:p-5 space-y-3.5">
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-xs font-extrabold uppercase tracking-wider text-brand-700">
                                        Stage {currentStage.stageNumber}: {currentStage.title}
                                    </span>
                                    <div className="flex gap-1">
                                        {station.branches.map((b, i) => (
                                            <span
                                                key={b.stageNumber}
                                                className={`h-2 w-6 rounded-full ${
                                                    branchChoices[i]
                                                        ? branchChoices[i].isOptimal
                                                            ? "bg-emerald-600"
                                                            : "bg-amber-500"
                                                        : i === stageIdx
                                                        ? "bg-brand-600"
                                                        : "bg-slate-300"
                                                }`}
                                            />
                                        ))}
                                    </div>
                                </div>

                                <p className="text-sm sm:text-base font-bold text-slate-900">{currentStage.prompt}</p>

                                <div className="space-y-2.5">
                                    {currentStage.options.map((opt, idx) => {
                                        const isSelected = chosenForStage?.id === opt.id
                                        const reveal = Boolean(chosenForStage)
                                        let cardStyle = "border-slate-200 bg-white hover:border-brand-400 hover:bg-brand-50/30"
                                        if (reveal) {
                                            if (opt.isOptimal) {
                                                cardStyle = "border-emerald-400 bg-emerald-50 text-emerald-950"
                                            } else if (isSelected) {
                                                cardStyle = "border-rose-400 bg-rose-50 text-rose-950"
                                            } else {
                                                cardStyle = "border-slate-200 bg-white opacity-60"
                                            }
                                        }
                                        return (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                disabled={reveal}
                                                onClick={() => handleSelectBranch(opt)}
                                                className={`w-full text-left rounded-xl border p-3.5 transition ${cardStyle}`}
                                            >
                                                <div className="flex items-start gap-3">
                                                    <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full border border-current text-xs font-extrabold">
                                                        {String.fromCharCode(65 + idx)}
                                                    </span>
                                                    <div className="space-y-1">
                                                        <div className="text-sm font-semibold">{opt.label}</div>
                                                        {reveal && (isSelected || opt.isOptimal) && (
                                                            <div className="text-xs leading-relaxed opacity-90">
                                                                <span className="font-extrabold">
                                                                    {opt.isOptimal ? "Clinical Rationale: " : "Consequence: "}
                                                                </span>
                                                                {opt.feedback}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>
                                            </button>
                                        )
                                    })}
                                </div>

                                {chosenForStage && (
                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                                        {stageIdx + 1 < station.branches.length ? (
                                            <button
                                                type="button"
                                                onClick={() => setStageIdx((prev) => prev + 1)}
                                                className="rounded-xl bg-brand-700 hover:bg-brand-800 px-4 py-2 text-xs sm:text-sm font-bold text-white"
                                            >
                                                Proceed to Stage {stageIdx + 2}
                                            </button>
                                        ) : (
                                            <div className="flex flex-wrap items-center gap-3">
                                                <span
                                                    className={`rounded-full px-3.5 py-1.5 text-xs font-extrabold ${
                                                        branchPct >= 75
                                                            ? "bg-emerald-100 text-emerald-900"
                                                            : "bg-amber-100 text-amber-900"
                                                    }`}
                                                >
                                                    Ward Simulation Score: {earnedBranchPoints}/{maxBranchPoints} ({branchPct}%)
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => setSimMode("rubric")}
                                                    className="rounded-xl border border-brand-300 bg-white px-3.5 py-1.5 text-xs font-bold text-brand-800 hover:bg-brand-50"
                                                >
                                                    Review Full N&amp;MC Rubric
                                                </button>
                                            </div>
                                        )}
                                    </div>
                                )}
                            </div>
                        )}
                    </div>
                ) : (
                    <>
                        {/* Rubric Checklist */}
                        <div className="space-y-2.5">
                            {station.steps.map((step, index) => {
                                const checked = Boolean(checkedIds[step.id])
                                const missedCrit = submitted && step.criticalFail && !checked
                                return (
                                    <label
                                        key={step.id}
                                        className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition ${
                                            missedCrit
                                                ? "border-red-400 bg-red-50/80"
                                                : checked
                                                ? "border-emerald-300 bg-emerald-50/50"
                                                : "border-border bg-white hover:bg-surface-subtle"
                                        }`}
                                    >
                                        <input
                                            type="checkbox"
                                            checked={checked}
                                            onChange={() => toggleStep(step.id)}
                                            className="mt-1 h-4 w-4 rounded border-border text-brand-primary focus:ring-brand-primary"
                                        />
                                        <div className="flex-1 min-w-0">
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="text-xs font-bold text-on-surface-muted">
                                                    Step {index + 1} • {step.phase} ({step.marks} marks)
                                                </span>
                                                {step.criticalFail && (
                                                    <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                                                        Auto-Fail if Missed
                                                    </span>
                                                )}
                                            </div>
                                            <div className="mt-1 text-sm font-medium text-on-surface">{step.action}</div>
                                            {submitted && (
                                                <div className="mt-1 text-xs text-on-surface-muted">
                                                    <span className="font-semibold text-on-surface">Rationale:</span> {step.rationale}
                                                </div>
                                            )}
                                        </div>
                                    </label>
                                )
                            })}
                        </div>

                        <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                            <button
                                type="button"
                                onClick={() => setSubmitted(true)}
                                className="rounded-xl bg-brand-700 hover:bg-brand-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm"
                            >
                                Grade OSCE Station
                            </button>

                            {submitted && (
                                <div className="flex flex-wrap items-center gap-3">
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-bold ${
                                            passed ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                                        }`}
                                    >
                                        {passed ? "STATION PASSED" : "STATION DID NOT PASS"} — {earnedMarks}/{totalMarks} ({pct}%)
                                    </span>
                                    {missedCriticalSteps.length > 0 && (
                                        <span className="text-xs font-semibold text-red-700">
                                            {missedCriticalSteps.length} critical safety step(s) missed
                                        </span>
                                    )}
                                </div>
                            )}
                        </div>
                    </>
                )}
            </div>
        </div>
    )
}
