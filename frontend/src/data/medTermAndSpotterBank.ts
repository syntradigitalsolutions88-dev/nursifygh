export type AlliedTrackCode = "NMC" | "HIM" | "DCE" | "HP" | "NUT" | "MLS" | "CMH" | "PA"

export interface WordPartSegment {
    segment: string
    role: "Prefix" | "Combining Form / Root" | "Suffix"
    meaning: string
}

export interface MedTermEntry {
    id: string
    term: string
    category: "Surgical & Procedural" | "Pathology & Diagnostics" | "Clinical & Organ Systems" | "Public Health & Lab"
    tracks: AlliedTrackCode[]
    parts: WordPartSegment[]
    combiningRule: string
    plainMeaning: string
    clinicalContext: string
    examDistinction: string
}

export interface ClinicalAbbreviation {
    abbr: string
    expansion: string
    category: "Prescription & Ward" | "Diagnostics & Lab" | "HIM & Public Health"
    meaning: string
    caution?: string
}

export interface RapidSpotterItem {
    id: string
    track: AlliedTrackCode
    stationTag: string
    title: string
    exhibitLabel: string
    exhibitContent: string
    question: string
    options: string[]
    correctIndex: number
    explanation: string
}

export const MED_TERM_ENTRIES: MedTermEntry[] = [
    {
        id: "mt-hepatosplenomegaly",
        term: "Hepatosplenomegaly",
        category: "Clinical & Organ Systems",
        tracks: ["PA", "HIM", "MLS"],
        parts: [
            { segment: "hepat/o", role: "Combining Form / Root", meaning: "liver" },
            { segment: "splen/o", role: "Combining Form / Root", meaning: "spleen" },
            { segment: "-megaly", role: "Suffix", meaning: "abnormal enlargement" },
        ],
        combiningRule: "Combining vowel 'o' is kept between hepat/o + splen/o AND before -megaly because both begin with consonants.",
        plainMeaning: "Simultaneous abnormal enlargement of both the liver and the spleen.",
        clinicalContext: "Documented in severe malaria, sickle cell disease, portal hypertension, and haematological malignancies.",
        examDistinction: "Compare -megaly (enlargement) with -malacia (abnormal softening) and -sclerosis (abnormal hardening).",
    },
    {
        id: "mt-colostomy",
        term: "Colostomy",
        category: "Surgical & Procedural",
        tracks: ["HIM", "PA"],
        parts: [
            { segment: "col/o", role: "Combining Form / Root", meaning: "colon (large intestine)" },
            { segment: "-stomy", role: "Suffix", meaning: "creation of an artificial opening (stoma)" },
        ],
        combiningRule: "Combining vowel 'o' is retained before -stomy (starts with consonant 's').",
        plainMeaning: "Surgical creation of an artificial opening from the colon onto the abdominal wall.",
        clinicalContext: "Used in obstructive colorectal tumours, congenital anorectal malformations, or severe bowel trauma.",
        examDistinction: "EXAM TRIO: -ectomy = surgical removal | -ostomy = creating a new opening | -otomy = cutting into (incision).",
    },
    {
        id: "mt-cholecystectomy",
        term: "Cholecystectomy",
        category: "Surgical & Procedural",
        tracks: ["HIM", "PA"],
        parts: [
            { segment: "chol/e", role: "Combining Form / Root", meaning: "bile / gall" },
            { segment: "cyst", role: "Combining Form / Root", meaning: "sac / bladder" },
            { segment: "-ectomy", role: "Suffix", meaning: "surgical excision / removal" },
        ],
        combiningRule: "Combining vowel 'o' in cyst/o is DROPPED before -ectomy because -ectomy begins with the vowel 'e'.",
        plainMeaning: "Surgical removal of the gallbladder.",
        clinicalContext: "Definitive procedure for symptomatic gallstones (cholelithiasis) or acute cholecystitis.",
        examDistinction: "Do not confuse cyst/o (sac/urinary bladder) with cyt/o (cell).",
    },
    {
        id: "mt-osteoporosis",
        term: "Osteoporosis",
        category: "Pathology & Diagnostics",
        tracks: ["HIM", "PA", "NUT"],
        parts: [
            { segment: "oste/o", role: "Combining Form / Root", meaning: "bone" },
            { segment: "por", role: "Combining Form / Root", meaning: "pore / passage" },
            { segment: "-osis", role: "Suffix", meaning: "abnormal condition / increase" },
        ],
        combiningRule: "Combining vowel 'o' is kept between oste/o and por (consonant 'p'), and dropped before -osis (vowel 'o').",
        plainMeaning: "Abnormal condition of porous, low-density bones prone to fragility fractures.",
        clinicalContext: "Associated with postmenopausal oestrogen decline, calcium/vitamin D deficiency, and prolonged steroids.",
        examDistinction: "Contrast osteoporosis (porous bone matrix loss) with osteomalacia (softening due to defective mineralization).",
    },
    {
        id: "mt-thrombocytopenia",
        term: "Thrombocytopenia",
        category: "Public Health & Lab",
        tracks: ["MLS", "PA", "HIM"],
        parts: [
            { segment: "thromb/o", role: "Combining Form / Root", meaning: "clot / platelet" },
            { segment: "cyt/o", role: "Combining Form / Root", meaning: "cell" },
            { segment: "-penia", role: "Suffix", meaning: "deficiency / abnormal reduction" },
        ],
        combiningRule: "Both combining vowels ('o') are retained because cyt- and -penia begin with consonants.",
        plainMeaning: "Abnormal deficiency of circulating platelets (< 150 × 10⁹/L) increasing bleeding risk.",
        clinicalContext: "Frequently seen on FBC printouts in severe P. falciparum malaria, sepsis, and marrow suppression.",
        examDistinction: "Contrast -penia (deficiency, e.g., leukopenia) with -cytosis / -philia (abnormal increase).",
    },
    {
        id: "mt-electrocardiography",
        term: "Electrocardiography",
        category: "Pathology & Diagnostics",
        tracks: ["PA", "HIM", "MLS"],
        parts: [
            { segment: "electr/o", role: "Combining Form / Root", meaning: "electricity / electrical" },
            { segment: "cardi/o", role: "Combining Form / Root", meaning: "heart" },
            { segment: "-graphy", role: "Suffix", meaning: "process of recording" },
        ],
        combiningRule: "Combining vowels are preserved before consonant-initial roots/suffixes (cardi-, -graphy).",
        plainMeaning: "The process of recording the electrical activity of the heart (ECG).",
        clinicalContext: "Essential diagnostic test for arrhythmias, acute myocardial infarction, and hyperkalaemia.",
        examDistinction: "MEMORIZE TRIO: -graphy = process of recording | -gram = the printed tracing | -graph = the instrument.",
    },
    {
        id: "mt-dyspnoea",
        term: "Dyspnoea",
        category: "Clinical & Organ Systems",
        tracks: ["PA", "HIM", "CMH"],
        parts: [
            { segment: "dys-", role: "Prefix", meaning: "painful, difficult, laboured, or abnormal" },
            { segment: "-pnoea", role: "Suffix", meaning: "breathing" },
        ],
        combiningRule: "Prefixes attach directly to the root/suffix without adding a combining vowel.",
        plainMeaning: "Laboured, uncomfortable, or difficult breathing (shortness of breath).",
        clinicalContext: "Presenting symptom in pneumonia, acute asthma, pulmonary oedema, severe anaemia, and panic attacks.",
        examDistinction: "Compare dyspnoea (difficult), tachypnoea (rapid), bradypnoea (slow), and apnoea (cessation of breathing).",
    },
    {
        id: "mt-oliguria",
        term: "Oliguria",
        category: "Clinical & Organ Systems",
        tracks: ["PA", "MLS", "HIM"],
        parts: [
            { segment: "olig/o", role: "Combining Form / Root", meaning: "scanty, few, little" },
            { segment: "-uria", role: "Suffix", meaning: "urine condition / urination" },
        ],
        combiningRule: "Combining vowel 'o' is dropped before -uria (starts with vowel 'u').",
        plainMeaning: "Abnormally scanty urine output (< 400 mL/24 hrs in adults or < 0.5 mL/kg/hr).",
        clinicalContext: "Early warning sign of hypovolaemic shock, acute kidney injury, or severe malaria blackwater fever.",
        examDistinction: "Compare oliguria (scanty), anuria (< 100 mL/24 hrs), polyuria (excessive), and dysuria (painful urination).",
    },
]

export const CLINICAL_ABBREVIATIONS: ClinicalAbbreviation[] = [
    { abbr: "STAT", expansion: "Statim (Latin)", category: "Prescription & Ward", meaning: "Immediately / without delay.", caution: "Highest clinical priority—administer or process specimen right away." },
    { abbr: "PRN", expansion: "Pro re nata", category: "Prescription & Ward", meaning: "As needed / when required.", caution: "Verify minimum dosing interval and maximum 24-hour dose." },
    { abbr: "NBM / NPO", expansion: "Nil By Mouth / Nil Per Os", category: "Prescription & Ward", meaning: "No food or oral fluids permitted.", caution: "Ensure maintenance IV fluids and blood glucose monitoring are prescribed." },
    { abbr: "OD / OS / OU", expansion: "Oculus Dexter / Sinister / Uterque", category: "Prescription & Ward", meaning: "Right eye (OD), Left eye (OS), Both eyes (OU).", caution: "Never confuse OD (right eye) with 'once daily'—write 'once daily' in full." },
    { abbr: "RBG / FBS", expansion: "Random Blood Glucose / Fasting Blood Sugar", category: "Diagnostics & Lab", meaning: "Point-of-care or venous glucose anytime (RBG) vs. ≥ 8 hr fast (FBS).", caution: "Collect venous glucose in Grey-top (Fluoride/Oxalate) tubes to prevent glycolysis." },
    { abbr: "BOR / ALOS", expansion: "Bed Occupancy Rate / Average Length of Stay", category: "HIM & Public Health", meaning: "Core inpatient utilisation KPIs submitted monthly to DHIMS2.", caution: "Exclude internal ward transfers from hospital discharges when computing ALOS." },
    { abbr: "IDSR / AFP", expansion: "Integrated Disease Surveillance & Response / Acute Flaccid Paralysis", category: "HIM & Public Health", meaning: "GHS surveillance framework; AFP is an immediate (< 24 hr) polio proxy alert.", caution: "Collect 2 stool specimens 24–48 hours apart within 14 days of paralysis onset." },
    { abbr: "MUAC / RUTF", expansion: "Mid-Upper Arm Circumference / Ready-to-Use Therapeutic Food", category: "HIM & Public Health", meaning: "CMAM screening tape (< 11.5 cm = SAM) and therapeutic lipid paste for OTP.", caution: "RUTF is only for SAM children who pass the appetite test with no medical complications." },
]

export const RAPID_SPOTTER_ITEMS: RapidSpotterItem[] = [
    {
        id: "nmc-spot-1",
        track: "NMC",
        stationTag: "N&MC Spotter 1 • Obstetric Emergency",
        title: "Magnesium Sulphate Toxicity Check",
        exhibitLabel: "LABOUR WARD OBSERVATION CHART",
        exhibitContent:
            "26yo G2P1 at 36 wks with severe pre-eclampsia receiving IV MgSO4 maintenance (1g/hr) | RR: 10 breaths/min | Patellar reflex: Absent | Urine output: 18 mL/hr",
        question: "What is your immediate priority nursing/midwifery action?",
        options: [
            "Stop the MgSO4 infusion immediately, maintain airway, and prepare 10% Calcium Gluconate",
            "Increase MgSO4 infusion to 2g/hr to prevent eclamptic seizures",
            "Administer IV Furosemide 40 mg and continue MgSO4",
            "Reassess vital signs in 2 hours",
        ],
        correctIndex: 0,
        explanation:
            "Respiratory rate <12/min, absent deep tendon reflexes, and oliguria (<30 mL/hr) indicate MgSO4 toxicity. Stop infusion immediately and administer the antidote: 10 mL of 10% Calcium Gluconate slow IV.",
    },
    {
        id: "nmc-spot-2",
        track: "NMC",
        stationTag: "N&MC Spotter 2 • Postpartum Care",
        title: "Primary Postpartum Hemorrhage (PPH)",
        exhibitLabel: "POSTNATAL WARD ALERT",
        exhibitContent:
            "30 mins post-SVD | Estimated blood loss: 650 mL | Uterus: Boggy and deviated to the right | BP: 92/58 mmHg | Pulse: 118 bpm",
        question: "Which immediate sequence of interventions is indicated?",
        options: [
            "Massage the uterine fundus, empty the bladder, start Oxytocin infusion, and establish 2 large-bore IV lines",
            "Pack the vagina with sterile gauze and wait for the doctor",
            "Place the mother in high Fowler's position and restrict IV fluids",
            "Administer oral Ergometrine and recheck in 1 hour",
        ],
        correctIndex: 0,
        explanation:
            "Uterine atony (boggy uterus) with bladder distension (deviated fundus) is the leading cause of primary PPH: rub up a contraction, catheterize, administer uterotonics, and resuscitate with IV crystalloids.",
    },
    {
        id: "nmc-spot-3",
        track: "NMC",
        stationTag: "N&MC Spotter 3 • Medical-Surgical",
        title: "Diabetic Ketoacidosis (DKA) Initial Resuscitation",
        exhibitLabel: "EMERGENCY BAY VITALS & LABS",
        exhibitContent:
            "19yo with Type 1 DM | Kussmaul breathing | RBS: 26.4 mmol/L | Ketones: +++ | Serum K+: 3.1 mmol/L | BP: 88/54 mmHg",
        question: "What must be prioritized before starting continuous IV regular insulin?",
        options: [
            "Aggressive 0.9% Normal Saline fluid resuscitation and Potassium (K+) replacement",
            "Immediate IV bolus of 50 units Soluble Insulin",
            "Subcutaneous long-acting Glargine insulin",
            "Oral glucose tolerance testing",
        ],
        correctIndex: 0,
        explanation:
            "Insulin drives potassium into cells; starting insulin when serum K+ is <3.3 mmol/L can trigger fatal cardiac arrhythmias. Restore intravascular volume with 0.9% NaCl and correct K+ first.",
    },
    {
        id: "spot-him-1",
        track: "HIM",
        stationTag: "HIM Spotter 1 • ICD-10 Audit",
        title: "Spot the Clinical Coding & Gender Edit Error",
        exhibitLabel: "LHIMS Discharge Coding Extract",
        exhibitContent: "Patient: Kwame Mensah | Sex: Male | Age: 34 yrs | Principal Code: O80.0 (Single spontaneous delivery) | Secondary: R50.9 (Fever) | Lab: P. falciparum (+)",
        question: "Identify the TWO critical coding violations before DHIMS2/NHIS export:",
        options: [
            "Male patient assigned an obstetric code (O80.0) AND symptom code R50.9 used instead of confirmed malaria code B50.9",
            "Age 34 is too young for B50.9 AND Kwame Mensah should be coded under Z00.0",
            "O80.0 is valid for male nurses AND R50.9 is mandatory whenever labs are positive",
            "No error exists; LHIMS automatically converts O80.0 to malaria in DHIMS2",
        ],
        correctIndex: 0,
        explanation: "Consistency checks reject Chapter XV obstetric codes (O00–O99) on male patients, and ICD-10 rules require coding the confirmed diagnosis (B50.9) rather than a symptom (R50.9).",
    },
    {
        id: "spot-him-2",
        track: "HIM",
        stationTag: "HIM Spotter 2 • Hospital Statistics",
        title: "Spot the Ward Census Anomaly",
        exhibitLabel: "Paediatric Ward Monthly Return (28-Day Month)",
        exhibitContent: "Licensed Beds: 25 | Available Bed-Days: 700 | Reported Inpatient Service Days: 735 | Calculated BOR: 105.0%",
        question: "What does a Bed Occupancy Rate (BOR) of 105.0% indicate during a Health Data Validation Meeting?",
        options: [
            "Patients exceeded licensed bed capacity (floor mattresses/overflow) OR service days were double-counted and must be audited against midnight census",
            "A mathematical error because 735 ÷ 700 equals 73.5%",
            "The ward had 35 empty beds every single night",
            "Delete 35 patient folders to bring BOR back to 100%",
        ],
        correctIndex: 0,
        explanation: "BOR > 100% occurs when overflow beds/floor mattresses are used during surge admissions or when discharge days are over-counted; verify against daily midnight census sheets.",
    },
    {
        id: "spot-pa-1",
        track: "PA",
        stationTag: "PA Spotter 1 • Paediatric STG Dosing",
        title: "Spot the Severe Malaria Dosing Adjustment (< 20 kg)",
        exhibitLabel: "Paediatric Emergency Drug Chart",
        exhibitContent: "Patient: 3-year-old child | Weight: 15 kg | Diagnosis: Severe P. falciparum malaria | Draft Order: IV Artesunate 2.4 mg/kg = 36 mg at 0, 12, 24 hrs.",
        question: "What correction is required per Ghana STG / WHO guidelines?",
        options: [
            "Children weighing < 20 kg require 3.0 mg/kg per dose (15 kg × 3.0 = 45 mg IV), NOT 2.4 mg/kg",
            "Reduce the dose to 1.0 mg/kg (15 mg IV) because the child is under 5 years",
            "Give oral Artemether-Lumefantrine instead of IV Artesunate",
            "The 36 mg dose is exact for all children under 20 kg",
        ],
        correctIndex: 0,
        explanation: "Higher drug clearance in children < 20 kg requires 3.0 mg/kg per dose (15 × 3 = 45 mg IV) versus 2.4 mg/kg for patients ≥ 20 kg.",
    },
    {
        id: "spot-pa-2",
        track: "PA",
        stationTag: "PA Spotter 2 • CURB-65 Triage",
        title: "Calculate CURB-65 Pneumonia Score in 60 Seconds",
        exhibitLabel: "OPD Adult Triage Slip",
        exhibitContent: "Age: 68 yrs | Mental State: New disorientation | RR: 32/min | BP: 86/54 mmHg | Serum Urea: 8.6 mmol/L",
        question: "What is this patient's CURB-65 score and mandatory disposition?",
        options: [
            "Score 5/5 (High mortality risk) — Immediate inpatient / HDU admission and parenteral IV antibiotics",
            "Score 2/5 — Discharge home on oral amoxicillin",
            "Score 1/5 — Outpatient review in 7 days",
            "Score 3/5 — Oral paracetamol only and observe 1 hour",
        ],
        correctIndex: 0,
        explanation: "Confusion (1) + Urea > 7 (1) + RR ≥ 30 (1) + BP < 90/60 (1) + Age ≥ 65 (1) = 5/5, requiring urgent inpatient admission.",
    },
    {
        id: "spot-mls-1",
        track: "MLS",
        stationTag: "MLS Spotter 1 • Pre-Analytical",
        title: "Spot the Venepuncture Order-of-Draw Error",
        exhibitLabel: "Phlebotomy Tray Sequence",
        exhibitContent: "Drawn Order: (1) Blood Culture → (2) Lavender EDTA → (3) Light Blue Citrate → (4) Gold SST Serum",
        question: "What critical error results from drawing Lavender EDTA BEFORE Citrate and Serum tubes?",
        options: [
            "Potassium-EDTA carryover causes falsely elevated K⁺, markedly decreased Ca²⁺/Mg²⁺, and prolonged PT/APTT coagulation times",
            "Citrate turns the EDTA tube into a blood culture bottle",
            "Glucose drops to zero inside the Gold SST tube",
            "No error occurs; order of draw applies only to urine containers",
        ],
        correctIndex: 0,
        explanation: "CLSI order of draw places Light Blue (Citrate) and Serum (Red/Gold) BEFORE Lavender (K₂/K₃-EDTA) to prevent K⁺ and Ca²⁺-chelating EDTA contamination.",
    },
    {
        id: "spot-mls-2",
        track: "MLS",
        stationTag: "MLS Spotter 2 • Microbiology",
        title: "CSF Microscopy & Chemistry Spotter",
        exhibitLabel: "Emergency CSF Bench Report",
        exhibitContent: "Appearance: Turbid | WBC: 2,400/µL (92% neutrophils) | CSF Glucose: 1.1 mmol/L (RBG: 5.8 mmol/L) | Protein: 2.8 g/L | Gram: Gram-negative intracellular diplococci",
        question: "What is the most likely pathogen and required public health action?",
        options: [
            "Neisseria meningitidis (acute bacterial meningitis) — phone clinician immediately AND trigger immediate IDSR notification",
            "Cryptococcus neoformans — no notification needed",
            "Normal viral aseptic meningitis — discharge patient",
            "Contaminated tap — discard CSF without culture",
        ],
        correctIndex: 0,
        explanation: "Turbid CSF, neutrophilic pleocytosis, low CSF-to-blood glucose ratio (< 0.4), high protein, and Gram-negative intracellular diplococci indicate meningococcal meningitis (IDSR immediately notifiable).",
    },
    {
        id: "spot-dce-1",
        track: "DCE",
        stationTag: "DCE Spotter 1 • EPI Cold Chain",
        title: "Vaccine Vial Monitor (VVM) Potency Spotter",
        exhibitLabel: "Outreach Immunization Cooler Check",
        exhibitContent: "Vaccine: Measles-Rubella (MR) 10-dose vial | Expiry: 11/2027 | VVM Status: Inner square is the EXACT SAME dark shade as outer circle (Stage 3).",
        question: "Can this MR vaccine vial be used during today's child welfare clinic?",
        options: [
            "NO — VVM Stage 3/4 indicates cumulative heat damage; discard immediately regardless of the 2027 expiry date",
            "YES — printed expiry date always overrides the VVM square",
            "YES — freeze the vial for 2 hours to turn the inner square white again",
            "YES — use only for children older than 2 years",
        ],
        correctIndex: 0,
        explanation: "Once the VVM inner square matches (Stage 3) or is darker than (Stage 4) the outer circle, the vaccine has lost potency and must be discarded immediately.",
    },
    {
        id: "spot-dce-2",
        track: "DCE",
        stationTag: "DCE Spotter 2 • Herd Immunity",
        title: "Calculate Herd Immunity Threshold (HIT)",
        exhibitLabel: "District Measles Elimination Brief",
        exhibitContent: "Pathogen: Measles Virus | Basic Reproduction Number (R₀): 15 | Current District MR2 Coverage: 81%",
        question: "Using HIT = 1 − (1 / R₀), what minimum population immunity is required to interrupt transmission?",
        options: [
            "93.3% (1 − 1/15 = 93.3%) — current 81% coverage leaves an outbreak-prone immunity gap",
            "50.0% — current 81% coverage exceeds herd immunity",
            "15.0% — only 15% of children need vaccination",
            "66.7% — current 81% coverage guarantees eradication",
        ],
        correctIndex: 0,
        explanation: "HIT = 1 − (1/15) = 93.3%. Coverage of 81% leaves susceptible pockets that sustain propagated measles outbreaks.",
    },
    {
        id: "spot-nut-1",
        track: "NUT",
        stationTag: "NUT Spotter 1 • CMAM Triage",
        title: "Spot the Bilateral Pitting Oedema Trap",
        exhibitLabel: "CWC Growth Monitoring Card",
        exhibitContent: "Age: 20 months | MUAC: 12.7 cm (Green zone) | Physical Check: Bilateral pitting oedema (++) on dorsum of both feet and lower legs",
        question: "How must this child be classified under Ghana CMAM guidelines?",
        options: [
            "Severe Acute Malnutrition (SAM / Kwashiorkor) — bilateral pitting oedema overrides a green MUAC reading",
            "Well-nourished / Normal because MUAC is ≥ 12.5 cm",
            "Moderate Acute Malnutrition (MAM) — supplementary porridge only",
            "Overweight — restrict dietary protein",
        ],
        correctIndex: 0,
        explanation: "Bilateral nutritional pitting oedema (+, ++, or +++) ALWAYS classifies a child as Severe Acute Malnutrition (SAM), even when MUAC is green.",
    },
    {
        id: "spot-nut-2",
        track: "NUT",
        stationTag: "NUT Spotter 2 • Inpatient SAM",
        title: "Spot the Dangerous Day-1 Inpatient SAM Order",
        exhibitLabel: "Paediatric Stabilization Ward Treatment Sheet",
        exhibitContent: "Patient: 14-month-old with Complicated SAM (+++ oedema) | Day 1 Orders: (1) F-100 milk 200 kcal/kg/day (2) Oral Ferrous Sulphate 6 mg/kg/day",
        question: "Why are BOTH Day-1 orders contraindicated during initial stabilization?",
        options: [
            "High-protein F-100 and iron on Day 1 precipitate refeeding heart failure and worsen sepsis; start F-75 WITHOUT iron until rehabilitation",
            "Infants cannot digest milk proteins at any age",
            "Iron causes severe hypothermia",
            "Both orders are standard for Day 1 stabilization",
        ],
        correctIndex: 0,
        explanation: "During Phase 1 stabilization, use low-protein/low-sodium F-75 and withhold iron until transition/rehabilitation.",
    },
    {
        id: "spot-cmh-1",
        track: "CMH",
        stationTag: "CMH Spotter 1 • Suicide Risk",
        title: "PHQ-9 Item 9 Acute Safety Escalation",
        exhibitLabel: "Outpatient Mental Health Screening Form",
        exhibitContent: "Client: 21-year-old student | PHQ-9 Total: 20/27 | Item 9: Score 3 (Nearly every day) | Statement: 'I bought rat poison yesterday.'",
        question: "What is your immediate clinical priority?",
        options: [
            "Do NOT leave the client alone; remove lethal means access, conduct immediate safety planning, and escalate urgently to the senior clinician/psychiatrist",
            "Schedule a routine follow-up appointment in 4 weeks",
            "Tell the client to go home and sleep it off",
            "Ignore Item 9 because only the total PHQ-9 score matters",
        ],
        correctIndex: 0,
        explanation: "Item 9 endorsement plus specific plan and lethal means access represents imminent suicide risk requiring continuous observation and urgent escalation.",
    },
    {
        id: "spot-cmh-2",
        track: "CMH",
        stationTag: "CMH Spotter 2 • Act 846 Rights",
        title: "Spot the Mental Health Act (Act 846) Violation",
        exhibitLabel: "Community Outreach Home Visit Note",
        exhibitContent: "Observation: A 30-year-old man with bipolar relapse is found shackled with iron chains to a tree in a compound.",
        question: "What does Ghana's Mental Health Act, 2012 (Act 846) mandate regarding chaining?",
        options: [
            "Chaining and inhumane/degrading treatment are strictly prohibited by law; coordinate dignified clinical care and Mental Health Authority protection",
            "Chaining is permitted indefinitely if relatives approve",
            "Act 846 applies only to teaching hospitals, not communities",
            "Leave the chains in place for 6 months while giving oral tablets",
        ],
        correctIndex: 0,
        explanation: "Act 846 explicitly outlaws chaining, shackling, and degrading treatment across both health facilities and community/prayer-camp settings.",
    },
    {
        id: "spot-hp-1",
        track: "HP",
        stationTag: "HP Spotter 1 • PRECEDE-PROCEED",
        title: "Classify the Behavioural Determinant",
        exhibitLabel: "Sub-District Maternal Health Focus Group Finding",
        exhibitContent: "Finding: 'Pregnant women know skilled delivery is safer, but the nearest CHPS compound with a midwife is 16 km away with no night transport.'",
        question: "In the PRECEDE model, what type of factor is the 16 km distance and lack of night transport?",
        options: [
            "Enabling factor (structural/resource barrier affecting access to the desired behaviour)",
            "Predisposing factor (lack of knowledge)",
            "Genetic factor",
            "Outcome evaluation metric",
        ],
        correctIndex: 0,
        explanation: "Availability, distance, cost, and transport accessibility of services are classic Enabling factors in PRECEDE-PROCEED.",
    },
    {
        id: "spot-hp-2",
        track: "HP",
        stationTag: "HP Spotter 2 • KAP Survey Design",
        title: "Spot the Leading Survey Question Bias",
        exhibitLabel: "Draft Community KAP Questionnaire Item 4",
        exhibitContent: "Draft Item 4: 'Since exclusive breastfeeding protects babies from diarrhoea, you breastfeed your baby exclusively for 6 months, don't you?' [Yes / No]",
        question: "Why must this item be rewritten before pre-testing?",
        options: [
            "It is a leading/loaded question that induces social-desirability bias and inflates reported exclusive breastfeeding rates",
            "KAP surveys are never allowed to ask about breastfeeding",
            "'Yes/No' options are prohibited in public health",
            "No rewrite needed; leading questions improve accuracy",
        ],
        correctIndex: 0,
        explanation: "Leading questions cue respondents toward the expected answer; use neutral 24-hour dietary recall wording instead.",
    },
]
