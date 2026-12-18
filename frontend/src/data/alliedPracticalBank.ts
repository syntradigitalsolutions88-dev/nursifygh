export type AlliedTrackCode = "HIM" | "DCE" | "HP" | "NUT" | "MLS" | "CMH" | "PA"

export interface PracticalStep {
    id: string
    prompt: string
    artifactLabel?: string
    artifactBody?: string
    options: string[]
    correctIndex: number
    rationale: string
}

export interface PracticalStation {
    id: string
    track: AlliedTrackCode
    title: string
    setting: string
    durationMinutes: number
    competencyTag: string
    scenarioBrief: string
    steps: PracticalStep[]
}

export const ALLIED_PRACTICAL_STATIONS: PracticalStation[] = [
    // ==================== HIM ====================
    {
        id: "him-dhims2-audit",
        track: "HIM",
        title: "DHIMS2 & LHIMS Monthly Ward Return Data Validation Audit",
        setting: "Records Unit — Municipal Hospital Health Data Validation Meeting",
        durationMinutes: 8,
        competencyTag: "Data Quality & Hospital Statistics",
        scenarioBrief:
            "You are preparing the Female Medical Ward (40-bed capacity) monthly return for a 30-day month before submitting to DHIMS2. The ward register shows 960 inpatient service days, 192 total discharges (including 6 deaths), while the LHIMS automated summary shows 204 discharges.",
        steps: [
            {
                id: "him-1-s1",
                prompt: "What is the exact Bed Occupancy Rate (BOR) and Average Length of Stay (ALOS) using the verified ward register figures?",
                artifactLabel: "Ward Register Extract (30-Day Month)",
                artifactBody: "Available Beds: 40 | Period: 30 days (1,200 available bed-days) | Inpatient Service Days: 960 | Verified Discharges (+Deaths): 192",
                options: [
                    "BOR = 80.0% and ALOS = 5.00 days",
                    "BOR = 75.0% and ALOS = 4.70 days",
                    "BOR = 85.0% and ALOS = 6.25 days",
                    "BOR = 80.0% and ALOS = 0.20 days",
                ],
                correctIndex: 0,
                rationale:
                    "BOR = (960 / (40 × 30)) × 100 = (960 / 1,200) × 100 = 80.0%. ALOS = Inpatient Service Days ÷ Total Discharges = 960 ÷ 192 = 5.00 days.",
            },
            {
                id: "him-1-s2",
                prompt: "During cross-checking, you discover why LHIMS counted 204 discharges instead of 192: 12 intra-hospital transfers from Female Medical to Surgical Ward were counted as hospital discharges. What is the correct HIM validation action?",
                options: [
                    "Exclude internal ward transfers from total hospital discharges so ALOS and Hospital Death Rate are not artificially diluted, and reconcile LHIMS before DHIMS2 entry",
                    "Submit 204 to DHIMS2 because electronic exports always override physical admission/discharge registers",
                    "Delete the 12 patients' entire encounter records from LHIMS",
                    "Add the 12 transfers to the total deaths column to balance the ward census",
                ],
                correctIndex: 0,
                rationale:
                    "Internal transfers between wards within the same inpatient episode are not hospital discharges; counting them inflates discharges and distorts ALOS and mortality rates.",
            },
            {
                id: "him-1-s3",
                prompt: "Using the verified 192 discharges (which include 6 inpatient deaths), what is the Gross Hospital Death Rate for this ward?",
                options: [
                    "3.13% (6 ÷ 192 × 100)",
                    "0.63% (6 ÷ 960 × 100)",
                    "15.00% (6 ÷ 40 × 100)",
                    "2.94% (6 ÷ 204 × 100)",
                ],
                correctIndex: 0,
                rationale:
                    "Gross Death Rate = (Total Inpatient Deaths ÷ Total Discharges including deaths) × 100 = (6 ÷ 192) × 100 = 3.13%.",
            },
        ],
    },
    {
        id: "him-icd-coding",
        track: "HIM",
        title: "ICD-10 Clinical Coding & NHIS G-DRG Documentation Audit",
        setting: "Clinical Coding Desk — Regional Hospital",
        durationMinutes: 8,
        competencyTag: "ICD-10 / ICD-11 & Reimbursement",
        scenarioBrief:
            "A 29-year-old G2P1 pregnant woman at 32 weeks gestation is admitted with severe Plasmodium falciparum malaria confirmed by blood film and severe anaemia (Hb 6.1 g/dL). She receives IV Artesunate and 2 units of packed cells and is discharged stable.",
        steps: [
            {
                id: "him-2-s1",
                prompt: "Under ICD-10 morbidity coding rules for obstetric patients, how should the principal condition be sequenced?",
                artifactLabel: "Discharge Summary Extract",
                artifactBody: "Final Diagnosis: Severe P. falciparum malaria in pregnancy (32 weeks) complicated by severe anaemia. Procedures: IV Artesunate, Blood transfusion.",
                options: [
                    "Assign Chapter XV maternal infectious complication code (O98.6 — Protozoal diseases complicating pregnancy) first, paired with B50.9 and O99.0 (Anaemia complicating pregnancy)",
                    "Assign D50.9 (Iron deficiency anaemia) alone as the sole principal diagnosis",
                    "Assign O80 (Single spontaneous delivery) since the patient is pregnant",
                    "Assign Z00.0 (General medical examination) because she recovered before discharge",
                ],
                correctIndex: 0,
                rationale:
                    "In ICD-10, conditions complicating pregnancy take priority with Chapter XV codes (O98.6 for protozoal/malaria in pregnancy, O99.0 for maternal anaemia) plus the specific infectious code (B50.9) for full clinical specificity and accurate NHIS G-DRG tariff grouping.",
            },
            {
                id: "him-2-s2",
                prompt: "Before submitting the claim for NHIS reimbursement, which missing item would most likely cause a claim query or rejection?",
                options: [
                    "Missing clinician signature/registration number, unrecorded laboratory confirmation reference, or mismatch between prescribed tariff drugs and diagnosis",
                    "Omitting the patient's secondary school name",
                    "Writing the patient's folder number in blue ink instead of red ink",
                    "Recording the patient's weight in kilograms",
                ],
                correctIndex: 0,
                rationale:
                    "NHIS claims vetting strictly audits clinical-coding alignment, diagnostic test documentation, prescriber credentials, and itemized tariff consistency.",
            },
        ],
    },
    {
        id: "him-act843-privacy",
        track: "HIM",
        title: "Health Information Governance & Data Protection (Act 843)",
        setting: "Medical Records Release & Legal Desk",
        durationMinutes: 6,
        competencyTag: "Health Law, Ethics & Confidentiality",
        scenarioBrief:
            "An insurance investigator arrives at the Records Department demanding a copy of an inpatient's HIV and psychiatric folders following a road traffic accident, presenting only a company ID card without patient consent or a court order.",
        steps: [
            {
                id: "him-3-s1",
                prompt: "What is the legally and ethically mandatory response under Ghana's Data Protection Act, 2012 (Act 843) and GHS Patient Charter?",
                options: [
                    "Politely decline immediate release; require either explicit written informed consent from the patient or a valid court subpoena/order, and log the request",
                    "Photocopy the entire folder immediately since insurance companies pay hospital bills",
                    "Read the HIV and psychiatric diagnoses aloud at the counter so the investigator can take notes",
                    "Hand over the original physical folder and ask them to return it next week",
                ],
                correctIndex: 0,
                rationale:
                    "Health records are special personal data under Act 843. Third-party disclosure without explicit patient consent requires a valid court order or statutory mandate, and original records never leave hospital custody.",
            },
        ],
    },

    // ==================== PA ====================
    {
        id: "pa-severe-malaria",
        track: "PA",
        title: "OPD Acute Febrile Illness & Severe Malaria Management (Ghana STG)",
        setting: "District Hospital Emergency & OPD Triage",
        durationMinutes: 8,
        competencyTag: "Clinical Medicine & Ghana STG",
        scenarioBrief:
            "A 22-year-old university student (weight 60 kg) presents with 3 days of high fever, rigors, persistent vomiting, dark cola-coloured urine, and confusion (GCS 12/15). RDT is positive for P. falciparum; random blood glucose is 2.6 mmol/L.",
        steps: [
            {
                id: "pa-1-s1",
                prompt: "Which immediate life-saving stabilization step takes highest priority alongside antimalarial initiation?",
                artifactLabel: "Bedside Vitals & Point-of-Care Labs",
                artifactBody: "Temp: 39.4°C | BP: 98/62 mmHg | PR: 118 bpm | GCS: 12/15 | RDT: Pf (+) | RBG: 2.6 mmol/L | Urine: Dark/haemoglobinuria",
                options: [
                    "Correct hypoglycaemia immediately with IV 50% Dextrose (or 10% Dextrose bolus) and start parenteral IV Artesunate 2.4 mg/kg (144 mg) at 0, 12, and 24 hours",
                    "Give oral Artemether-Lumefantrine tablets with water and discharge home",
                    "Administer IM Diclofenac 75 mg and wait 6 hours for full blood count before treating",
                    "Restrict all IV fluids and withhold dextrose until blood film parasite count returns",
                ],
                correctIndex: 0,
                rationale:
                    "Confusion (GCS < 15), prostration, haemoglobinuria, and hypoglycaemia (< 3.0 mmol/L) define severe malaria. Ghana STG mandates immediate dextrose correction and IV Artesunate 2.4 mg/kg at 0, 12, and 24 hrs.",
            },
            {
                id: "pa-1-s2",
                prompt: "For this 60 kg patient, what is the exact single dose of IV Artesunate required at 0 hours, 12 hours, and 24 hours?",
                options: [
                    "144 mg IV per dose (60 kg × 2.4 mg/kg)",
                    "60 mg IV per dose (60 kg × 1.0 mg/kg)",
                    "180 mg IV per dose (60 kg × 3.0 mg/kg)",
                    "72 mg IV per dose (60 kg × 1.2 mg/kg)",
                ],
                correctIndex: 0,
                rationale:
                    "Adult/adolescent (> 20 kg) IV Artesunate dose is 2.4 mg/kg × 60 kg = 144 mg per dose, followed by a full 3-day oral ACT course once the patient tolerates oral medication after at least 24 hours of parenteral therapy.",
            },
        ],
    },
    {
        id: "pa-htn-emergency",
        track: "PA",
        title: "Hypertensive Emergency & Acute Pulmonary Oedema Workup",
        setting: "Adult Emergency Unit",
        durationMinutes: 8,
        competencyTag: "Cardiovascular Emergencies",
        scenarioBrief:
            "A 56-year-old trader with defaulted antihypertensive therapy arrives severely dyspnoeic, orthopnoeic, with pink frothy sputum, bibasal crackles, and BP 224/132 mmHg.",
        steps: [
            {
                id: "pa-2-s1",
                prompt: "What is the safest initial therapeutic approach in this hypertensive emergency with acute pulmonary oedema?",
                options: [
                    "Prop upright (high Fowler's), give high-flow O₂, IV Furosemide 40–80 mg, and titrated parenteral antihypertensive (e.g., IV Nitroglycerin/Labetalol) aiming to lower MAP by no more than 20–25% in the first hour",
                    "Place sublingual Nifedipine 20 mg under the tongue to drop BP to 110/70 mmHg within 10 minutes",
                    "Lay the patient flat supine and infuse 2 litres of Normal Saline rapidly",
                    "Give oral Bendroflumethiazide alone and review in 2 weeks at OPD",
                ],
                correctIndex: 0,
                rationale:
                    "Acute end-organ damage (pulmonary oedema) requires upright positioning, oxygen, loop diuresis, and controlled BP reduction (≤ 25% in hour 1). Sublingual nifedipine is contraindicated due to unpredictable precipitous hypotension and stroke/MI risk.",
            },
        ],
    },

    // ==================== MLS ====================
    {
        id: "mls-westgard-qc",
        track: "MLS",
        title: "Levey-Jennings Westgard QC & Clinical Chemistry Validation",
        setting: "Chemical Pathology Bench — Teaching Hospital",
        durationMinutes: 8,
        competencyTag: "Quality Control & Clinical Chemistry",
        scenarioBrief:
            "Before releasing morning serum glucose and calcium runs, you review the Levey-Jennings control chart. Today's normal control for glucose falls at +3.2 SD above the mean, while yesterday's was +0.4 SD.",
        steps: [
            {
                id: "mls-1-s1",
                prompt: "Which Westgard multi-rule is violated by a single control observation exceeding ±3 SD (+3.2 SD), and what is your immediate bench action?",
                artifactLabel: "Internal QC Run Log",
                artifactBody: "Analyte: Serum Glucose | Mean: 5.0 mmol/L | SD: 0.25 mmol/L | Today QC1: 5.80 mmol/L (+3.2 SD)",
                options: [
                    "1₃s rejection rule violated (random/gross error) — hold patient results, inspect reagent/pipette/bubbles, rerun fresh QC, and recalibrate if needed before releasing results",
                    "1₂s warning only — release all patient results immediately without documentation",
                    "4₁s rule violated — ignore because the patient samples look normal",
                    "10x rule violated — dilute all patient samples 1:10 and release",
                ],
                correctIndex: 0,
                rationale:
                    "A single control exceeding ±3 SD triggers the 1₃s rejection rule, signaling significant random error or instrument fault; patient results must be held until QC passes.",
            },
            {
                id: "mls-1-s2",
                prompt: "Once QC passes, a hypoalbuminaemic patient sample returns Total Calcium = 1.95 mmol/L and Serum Albumin = 25 g/L. Using Payne's SI formula [Corrected Ca = Measured Ca + 0.02 × (40 − Albumin)], what is the corrected calcium?",
                options: [
                    "2.25 mmol/L (Normal range ~2.15–2.55 mmol/L)",
                    "1.65 mmol/L (Severe hypocalcaemia)",
                    "2.55 mmol/L (Hypercalcaemia)",
                    "1.95 mmol/L (No adjustment needed)",
                ],
                correctIndex: 0,
                rationale:
                    "Corrected Ca = 1.95 + 0.02 × (40 − 25) = 1.95 + 0.30 = 2.25 mmol/L, revealing normocalcaemia masked by low albumin.",
            },
        ],
    },
    {
        id: "mls-malaria-parasitaemia",
        track: "MLS",
        title: "Thick Film Malaria Parasite Density & Haematology Bench",
        setting: "Haematology & Parasitology Unit",
        durationMinutes: 8,
        competencyTag: "Parasitology & RBC Indices",
        scenarioBrief:
            "On a Giemsa-stained thick blood film from a febrile child, you count 150 Plasmodium falciparum ring trophozoites against 200 white blood cells (WBCs). The automated analyser reports total WBC = 8.0 × 10⁹/L (8,000/µL), Hb = 8.4 g/dL, Hct = 26%, RBC = 3.8 × 10¹²/L.",
        steps: [
            {
                id: "mls-2-s1",
                prompt: "Using the WHO thick-film formula [(Parasites counted × Actual WBC/µL) ÷ WBCs counted], what is the patient's parasite density?",
                options: [
                    "6,000 parasites/µL ((150 × 8,000) ÷ 200)",
                    "1,200 parasites/µL ((150 × 8,000) ÷ 1,000)",
                    "30,000 parasites/µL (150 × 200)",
                    "750 parasites/µL (150 ÷ 0.2)",
                ],
                correctIndex: 0,
                rationale:
                    "Parasite density = (150 × 8,000) ÷ 200 = 6,000 asexual parasites/µL of blood.",
            },
            {
                id: "mls-2-s2",
                prompt: "Calculate the child's MCV [(Hct% × 10) ÷ RBC] and classify the red cell morphology:",
                options: [
                    "MCV = 68.4 fL — Microcytic anaemia (< 80 fL)",
                    "MCV = 92.1 fL — Normocytic (80–100 fL)",
                    "MCV = 110.5 fL — Macrocytic (> 100 fL)",
                    "MCV = 32.3 fL — Hyperchromic",
                ],
                correctIndex: 0,
                rationale:
                    "MCV = (26 × 10) ÷ 3.8 = 68.4 fL (< 80 fL), indicating microcytic anaemia.",
            },
        ],
    },

    // ==================== DCE ====================
    {
        id: "dce-cholera-outbreak",
        track: "DCE",
        title: "Acute Watery Diarrhoea Outbreak 2×2 Investigation & IDSR Response",
        setting: "District Health Directorate — Disease Control Unit",
        durationMinutes: 8,
        competencyTag: "Outbreak Epidemiology & IDSR",
        scenarioBrief:
            "Following a community funeral gathering, 54 people present to the sub-district health centre with profuse rice-water stools. Among 80 attendees who drank unboiled borehole-tank water, 48 developed diarrhoea; among 120 attendees who drank sachet water only, 6 developed diarrhoea.",
        steps: [
            {
                id: "dce-1-s1",
                prompt: "Compute the Attack Rate in the tank-water exposed group vs. unexposed group and the Risk Ratio (Relative Risk):",
                artifactLabel: "2×2 Cohort Line-List Summary",
                artifactBody: "Tank Water (Exposed): a = 48 cases, b = 32 well (Total = 80) | Sachet Water (Unexposed): c = 6 cases, d = 114 well (Total = 120)",
                options: [
                    "AR_exposed = 60.0%, AR_unexposed = 5.0%, Risk Ratio (RR) = 12.0",
                    "AR_exposed = 40.0%, AR_unexposed = 10.0%, Risk Ratio (RR) = 4.0",
                    "AR_exposed = 88.9%, AR_unexposed = 11.1%, Risk Ratio (RR) = 8.0",
                    "AR_exposed = 24.0%, AR_unexposed = 3.0%, Risk Ratio (RR) = 1.5",
                ],
                correctIndex: 0,
                rationale:
                    "AR_exposed = 48/80 = 60.0%; AR_unexposed = 6/120 = 5.0%; RR = 60.0% ÷ 5.0% = 12.0, strongly implicating the contaminated borehole tank.",
            },
            {
                id: "dce-1-s2",
                prompt: "Under Ghana Integrated Disease Surveillance and Response (IDSR) guidelines, how quickly must a suspected Cholera outbreak be notified, and what transport medium is used for rectal swabs/stool?",
                options: [
                    "Immediate notification within 24 hours via IDSR case-based form; transport specimens in Cary-Blair medium",
                    "Wait until the end of the quarter; freeze stool samples at −80°C without transport medium",
                    "Report annually only if Case Fatality Rate exceeds 25%",
                    "Transport specimens in 10% neutral buffered formalin",
                ],
                correctIndex: 0,
                rationale:
                    "Cholera is an IDSR immediately notifiable epidemic-prone disease (< 24 hours), and Vibrio cholerae requires alkaline peptone water or Cary-Blair transport medium (never formalin).",
            },
        ],
    },

    // ==================== NUT ====================
    {
        id: "nut-cmam-sam",
        track: "NUT",
        title: "CMAM Severe Acute Malnutrition (SAM) Triage & Stabilization",
        setting: "District Hospital Nutrition & Paediatric Unit",
        durationMinutes: 8,
        competencyTag: "CMAM & Clinical Nutrition",
        scenarioBrief:
            "A 16-month-old child presents with bilateral pitting oedema of both feet and lower legs (++), MUAC = 11.2 cm, lethargy, and failed appetite test.",
        steps: [
            {
                id: "nut-1-s1",
                prompt: "How do you classify this child's nutritional status and where must management begin?",
                options: [
                    "Complicated Severe Acute Malnutrition (SAM) — admit to Inpatient Stabilization Centre (SC) and initiate cautious F-75 therapeutic milk",
                    "Moderate Acute Malnutrition (MAM) — discharge on family diet alone",
                    "Normal nutritional status — schedule routine weighing in 3 months",
                    "Uncomplicated SAM — give high-protein F-100 full strength immediately at home",
                ],
                correctIndex: 0,
                rationale:
                    "MUAC < 11.5 cm and/or bilateral pitting oedema defines SAM; failed appetite/lethargy requires inpatient Stabilization Centre care starting with low-osmolarity, low-protein F-75 (never F-100 or RUTF during initial stabilization).",
            },
        ],
    },

    // ==================== CMH ====================
    {
        id: "cmh-act846-crisis",
        track: "CMH",
        title: "Acute Psychosis, Organic Exclusion & Mental Health Act (Act 846)",
        setting: "District Hospital Community Mental Health Unit",
        durationMinutes: 8,
        competencyTag: "MSE, mhGAP & Mental Health Act",
        scenarioBrief:
            "A 27-year-old man is brought by relatives after 4 days of auditory hallucinations, grandiose beliefs, sleeplessness, and agitation. Before diagnosing primary mania/psychosis, you check vitals and physical history.",
        steps: [
            {
                id: "cmh-1-s1",
                prompt: "Why is checking temperature, malaria RDT, random blood glucose, and substance history mandatory before attributing symptoms purely to functional psychosis?",
                options: [
                    "To rule out acute organic delirium (cerebral malaria, typhoid encephalopathy, hypoglycaemia, or substance-induced psychosis) which requires urgent medical treatment",
                    "Because Ghana's Mental Health Act 846 prohibits treating functional psychosis",
                    "To calculate the patient's Body Mass Index for court records",
                    "Because antipsychotics cure cerebral malaria if given early",
                ],
                correctIndex: 0,
                rationale:
                    "In Ghana, febrile encephalopathies (severe malaria, typhoid, meningitis) and acute substance intoxication frequently mimic acute psychosis and must be excluded first.",
            },
            {
                id: "cmh-1-s2",
                prompt: "Under Ghana's Mental Health Act, 2012 (Act 846), which safeguard protects a patient admitted involuntarily for acute safety risk?",
                options: [
                    "Right to humane treatment in the least restrictive environment, periodic clinical/tribunal review, and protection from chaining or degrading restraint",
                    "Permanent detention without medical review as long as family members request it",
                    "Automatic loss of all property and citizenship rights upon admission",
                    "Administration of electroconvulsive therapy without anaesthesia or consent",
                ],
                correctIndex: 0,
                rationale:
                    "Act 846 enshrines human rights, dignity, prohibition of chaining/abuse, least-restrictive care, and independent Mental Health Review Tribunal oversight.",
            },
        ],
    },

    // ==================== HP ====================
    {
        id: "hp-bcc-campaign",
        track: "HP",
        title: "District ANC & ITN Behaviour Change Campaign (PRECEDE-PROCEED)",
        setting: "Municipal Health Directorate — Health Promotion Unit",
        durationMinutes: 8,
        competencyTag: "SBCC & Community Entry",
        scenarioBrief:
            "Sub-district data shows 82% of pregnant women receive an Insecticide-Treated Net (ITN) at first ANC, yet household follow-up shows only 46% sleep under it nightly because of perceived heat discomfort and misconceptions.",
        steps: [
            {
                id: "hp-1-s1",
                prompt: "In the PRECEDE-PROCEED model, what category do beliefs/misconceptions about ITNs fall under, and what is the strongest combined SBCC intervention?",
                options: [
                    "Predisposing factors — pair community durbars led by respected Queen Mothers/CHMC role models with practical airing/hanging demonstrations and midwife reinforcement",
                    "Purely genetic factors — stop distributing ITNs in the sub-district",
                    "Only tertiary hospital policy — limit education to billboard posters in English",
                    "Punitive enforcement — fine pregnant women who miss ANC visits",
                ],
                correctIndex: 0,
                rationale:
                    "Knowledge, attitudes, and beliefs are predisposing factors; combining trusted community gatekeepers (reinforcing factors) with practical skill demonstrations shifts sustained nightly net use.",
            },
        ],
    },
]
