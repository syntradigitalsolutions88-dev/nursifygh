"""Idempotent Wave 1 seeder for B.Sc. Health Information Management (Level 200, S1)."""

from __future__ import annotations

import re

from django.core.management.base import BaseCommand
from django.db import transaction

from academics.models import Course, Question, Choice

NURSING_BLOCK_RE = re.compile(
    r"\b(n&mc|nmc|nurse|nurses|nursing|midwife|midwives|midwifery|"
    r"rgn|rpn|chn|nac|nap|nanda|care plan|care plans|bedside|"
    r"ward round|student nurse|registered nurse|patient/family-centred care study)\b",
    re.IGNORECASE,
)

COURSES = [
    {
        "code": "BCOH 211",
        "title": "Basic Epidemiology",
        "description": "Principles of disease distribution, determinants, surveillance, study designs, screening, prevention levels, and epidemic control in Ghana.",
        "category": "EPIDEMIOLOGY",
        "level": 200,
        "program": "HIM",
        "semester": "S1",
        "clone_from": "PHN-322",
        "clone_limit": 45,
        "clone_keywords": r"\b(epidemi|incidence|prevalence|outbreak|epidemic|pandemic|endemic|sporadic|surveillance|screening|sensitivity|specificity|cohort|case-control|cross-sectional|odds ratio|relative risk|herd immunity|chain of infection|reservoir|vector|fomite|carrier|incubation|eradication|elimination|mortality|morbidity|attack rate|case fatality|john snow|prevention|natural history|iceberg|confound)\w*",
    },
    {
        "code": "BHIM 207",
        "title": "Basic Biostatistics",
        "description": "Statistical principles for health data: NOIR scales, sampling methods, Cochran and Yamane sample size formulas, central tendency, dispersion, and data presentation.",
        "category": "BIOSTATISTICS",
        "level": 200,
        "program": "HIM",
        "semester": "S1",
        "clone_from": "NUR-222-P",
        "clone_limit": 45,
        "clone_keywords": r"\b(mean|median|mode|variance|standard deviation|sample|sampling|probability|hypothesis|p-value|chi-square|t-test|normal distribution|variable|nominal|ordinal|interval|ratio|skew|range|percentile|quartile|correlation|regression|confidence interval|statistic|histogram|bar chart|frequency|distribution|cochran|yamane|bias|census|quantitative|biostat)\w*",
    },
    {
        "code": "BHIM 209",
        "title": "Health Information Technology",
        "description": "Electronic health records (LHIMS, EMR/EHR), DHIMS2 aggregate reporting, relational databases, interoperability, data quality, and health information security.",
        "category": "HEALTH_IT",
        "level": 200,
        "program": "HIM",
        "semester": "S1",
        "clone_from": "DHM-222-NAP",
        "clone_limit": 45,
        "clone_keywords": r"\b(dhims|data|record|records|report|reporting|electronic|digital|database|software|system|register|confidential|security|backup|privacy|lhims|icd|indicator|monthly|validation|completeness|timeliness|accuracy|information|computer|aggregate|idsp|archive|audit)\w*",
    },
    {
        "code": "BHIM 211",
        "title": "Medical Terminology",
        "description": "Medical word roots, prefixes, suffixes, combining forms, anatomical planes, directional terms, and ICD-10/ICD-11 clinical coding foundations.",
        "category": "MED_TERMS",
        "level": 200,
        "program": "HIM",
        "semester": "S1",
        "clone_from": None,
        "clone_limit": 0,
        "clone_keywords": "",
    },
    {
        "code": "BHIM 213",
        "title": "Family Health",
        "description": "Family structures, life cycle stages, maternal and child health, nutrition, immunization cold chain, reproductive health, and demographic transition.",
        "category": "COMMUNITY",
        "level": 200,
        "program": "HIM",
        "semester": "S1",
        "clone_from": "HVT-211-NAP",
        "clone_limit": 45,
        "clone_keywords": r"\b(family|antenatal|anc|postnatal|immuniz|vaccin|nutrition|breastfeed|growth|contracept|planning|child|maternal|infant|under-five|adolescent|elderly|household|home visit|weaning|malnutrition|kwashiorkor|marasmus|exclusive|tetanus|bcg|penta|polio|measles|muac)\w*",
    },
    {
        "code": "BHIM 205",
        "title": "Critical Thinking and Practical Reasoning",
        "description": "Arguments, deductive and inductive reasoning, validity and soundness, formal and informal fallacies, and cognitive biases in health decision-making.",
        "category": "RESEARCH",
        "level": 200,
        "program": "HIM",
        "semester": "S1",
        "clone_from": None,
        "clone_limit": 0,
        "clone_keywords": "",
    },
    {
        "code": "BCOH 203",
        "title": "Basic Sign Language",
        "description": "Ghanaian Sign Language (GSL) structure, sign parameters, non-manual markers, Deaf culture, clinical communication etiquette, and interpreter confidentiality.",
        "category": "HEALTH_PROMO",
        "level": 200,
        "program": "HIM",
        "semester": "S1",
        "clone_from": None,
        "clone_limit": 0,
        "clone_keywords": "",
    },
    {
        "code": "BHIM 215",
        "title": "Vacation Practicum III",
        "description": "Practical hospital records operations: Master Patient Index (MPI), LHIMS workflows, Health Data Validation Meetings, filing systems, coding, and Act 843 compliance.",
        "category": "HEALTH_INFO",
        "level": 200,
        "program": "HIM",
        "semester": "S1",
        "clone_from": None,
        "clone_limit": 0,
        "clone_keywords": "",
    },
]

# Format: (text, [choice0, choice1, choice2, choice3], correct_index, rationale)
CURATED_BANKS: dict[str, list[tuple[str, list[str], int, str]]] = {
    "BCOH 211": [
        ("The Greek roots of the word 'epidemiology' (epi, demos, logos) literally translate to:",
         ["The study of germs inside the blood", "The study of what is upon the people", "The measurement of hospital expenditure", "The classification of surgical procedures"], 1,
         "'Epi' means upon, 'demos' means people or population, and 'logos' means study. Epidemiology studies the distribution and determinants of health events in populations."),
        ("In epidemiology, the two key components of disease 'distribution' are:",
         ["Sensitivity and specificity", "Incidence and case fatality only", "Frequency and pattern (person, place, time)", "Sensitivity and positive predictive value"], 2,
         "Distribution describes both frequency (how many cases occur via counts, rates, or ratios) and pattern (who is affected, where, and when)."),
        ("John Snow's 1854 Broad Street pump investigation in London is celebrated primarily because it:",
         ["Proved antibiotics cure cholera", "Used spot mapping to link cholera cases to contaminated water before germ theory was widely accepted", "Introduced the first measles vaccine", "Created the International Classification of Diseases"], 1,
         "Snow plotted cholera deaths geographically and compared water suppliers, providing landmark field epidemiology evidence against the prevailing miasma theory."),
        ("According to the epidemiological transition theory, populations moving from early to advanced development experience a shift from:",
         ["Chronic diseases to acute parasitic outbreaks", "Hereditary diseases to trauma only", "High fertility and infectious pandemics to degenerative and non-communicable diseases", "Viral epidemics to exclusively nutritional deficiencies"], 2,
         "Omran's epidemiological transition describes declining infectious disease mortality alongside rising chronic, non-communicable diseases such as hypertension and diabetes."),
        ("In a tuberculosis screening of 1,000 people, 100 show overt symptoms, 400 are infected without symptoms, and 500 are uninfected. Under the iceberg phenomenon, the 400 represent:",
         ["The visible tip of the iceberg", "The submerged portion of undiagnosed/subclinical cases", "Recovered immune hosts", "False-positive laboratory errors"], 1,
         "Only clinically apparent, diagnosed cases sit above the waterline (100). Asymptomatic and subclinical infections (400) lie beneath, driving hidden transmission."),
        ("Which public health milestone refers to reducing a disease's incidence to zero permanently worldwide, requiring no further control measures?",
         ["Disease control", "Regional elimination", "Eradication", "Containment"], 2,
         "Eradication achieves permanent global zero incidence (for example, smallpox). Elimination is limited to a geographic area and still requires ongoing prevention of reintroduction."),
        ("Which epidemiological concept describes when a infectious agent no longer exists anywhere in nature or in any laboratory?",
         ["Elimination", "Extinction", "Control", "Surveillance cessation"], 1,
         "Extinction goes one step beyond eradication: even stored laboratory stocks of the pathogen are completely destroyed."),
        ("Which study design assigns participants prospectively into intervention and control groups to test causality?",
         ["Case-control study", "Cross-sectional survey", "Randomized controlled trial (RCT)", "Ecological study"], 2,
         "An RCT is an interventional (experimental) design where the investigator allocates the exposure, minimizing confounding and selection bias."),
        ("A nested case-control study draws its cases and matched controls from:",
         ["Separate unrelated hospitals", "A single national census snapshot", "Within an already defined cohort followed over time", "Emergency room walk-ins after a disaster"], 2,
         "Because exposure data are collected within the cohort before disease onset, nested case-control studies sharply reduce recall bias and lower cost compared to analyzing the full cohort."),
        ("Which measure counts ONLY newly diagnosed cases occurring within a defined population at risk over a specific time period?",
         ["Point prevalence", "Incidence", "Case fatality rate", "Proportional mortality ratio"], 1,
         "Incidence captures new disease onset over time, measuring risk of developing the condition. Prevalence captures both new and existing cases."),
        ("Herd immunity protects unvaccinated, susceptible members of a community primarily by:",
         ["Strengthening individual innate stomach acid", "Lowering the probability of contact with an infected person and interrupting transmission", "Killing vectors inside the environment", "Eliminating the need for sanitation"], 1,
         "When a sufficiently high proportion of the population is immune, transmission chains break down, indirectly shielding people who cannot be vaccinated."),
        ("A stroke survivor cannot drive or return to their former job due to persistent weakness. In WHO's ICIDH framework, the job barrier represents a:",
         ["Impairment", "Disability", "Handicap", "Pathogen"], 2,
         "Impairment is the organ/function abnormality, disability is the restriction in performing an activity, and handicap is the social disadvantage limiting a normal life role."),
    ],
    "BHIM 207": [
        ("Biostatistics is best defined as the:",
         ["Study of human anatomy using microscopes", "Application of statistical methods to collect, analyze, and interpret biological and health data", "Recording of hospital financial budgets only", "Design of hospital buildings and airflow"], 1,
         "Biostatistics adapts statistical theory and tools to medicine, epidemiology, and public health data to support evidence-based decisions."),
        ("Triage urgency categorized as Mild, Moderate, Severe, and Critical uses which measurement scale?",
         ["Nominal", "Ordinal", "Interval", "Ratio"], 1,
         "Ordinal data have ranked order but unequal or unquantified distances between categories."),
        ("Which of the following variables is measured on a RATIO scale?",
         ["Blood group (A, B, AB, O)", "Degree Celsius body temperature", "Birth weight in kilograms", "Likert satisfaction score (1 to 5)"], 2,
         "Weight has equal intervals and a true absolute zero (0 kg means absence of weight), allowing meaningful ratios."),
        ("The number of live births recorded in a hospital maternity ward during January is an example of a:",
         ["Continuous quantitative variable", "Discrete quantitative variable", "Nominal qualitative variable", "Ordinal qualitative variable"], 1,
         "Live births are countable whole integers (you cannot record 14.5 births), making the variable discrete."),
        ("To draw a systematic sample of n = 30 folders from a shelf of N = 600 folders, the sampling interval k is:",
         ["15", "20", "30", "180"], 1,
         "Systematic sampling interval k = N / n = 600 / 30 = 20. Choose a random start between 1 and 20, then pick every 20th folder."),
        ("Periodicity bias poses the greatest threat to systematic sampling when:",
         ["The sample size exceeds 100", "The ordered sampling frame repeats in a pattern matching the sampling interval k", "Random numbers are generated by a computer", "The population is completely homogeneous"], 1,
         "If the frame cycles in sync with k (for example, every 7th record is a Monday admission), the sample systematically over- or under-represents one subgroup."),
        ("Which sampling technique divides a population into heterogeneous groups and randomly selects entire groups for study?",
         ["Simple random sampling", "Stratified sampling", "Cluster sampling", "Snowball sampling"], 2,
         "Cluster sampling picks whole intact groups (such as districts or schools). Stratified sampling creates homogeneous strata and draws participants from every stratum."),
        ("Using Yamane's formula n = N / (1 + N*e^2) for a population N = 400 and margin of error e = 0.05, the required sample size n is:",
         ["100", "150", "200", "250"], 2,
         "Compute e^2 = 0.0025; N * e^2 = 400 * 0.0025 = 1; n = 400 / (1 + 1) = 200."),
        ("In Cochran's formula n0 = (Z^2 * p * q) / e^2, which estimated proportion p yields the largest (most conservative) sample size when p is unknown?",
         ["p = 0.10", "p = 0.25", "p = 0.50", "p = 0.90"], 2,
         "The product p * q = p(1 - p) reaches its maximum value (0.25) when p = 0.50, ensuring sufficient sample size without under-sampling."),
        ("A survey requires n = 180 completed questionnaires and anticipates a 10% non-response rate. The adjusted sample size to distribute is:",
         ["198", "200", "162", "210"], 1,
         "Use n_adj = n / (1 - r) = 180 / (1 - 0.10) = 180 / 0.90 = 200 so that 180 valid responses remain after 10% dropout."),
        ("Hospital length of stay (days) is heavily right-skewed with a few extreme stays of 90+ days. Which measure of central tendency best represents the typical stay?",
         ["Arithmetic mean", "Median", "Midrange", "Variance"], 1,
         "Extreme outliers pull the mean toward the skewed tail; the median reflects the true middle value and resists distortion."),
        ("Calculate the sample variance s^2 for the dataset {2, 4, 4, 4, 6} (n = 5, mean = 4):",
         ["1.6", "2.0", "4.0", "8.0"], 1,
         "Squared deviations from mean 4 are 4, 0, 0, 0, 4 (sum = 8). Divide by n - 1 = 4 for sample variance: s^2 = 8 / 4 = 2.0."),
    ],
    "BHIM 209": [
        ("What is the core difference between an Electronic Medical Record (EMR) and an Electronic Health Record (EHR)?",
         ["EMRs are paper-based while EHRs are digital", "EMRs remain within a single facility while EHRs are interoperable across multiple facilities and providers", "EHRs cannot store laboratory results", "EMRs are strictly for billing departments"], 1,
         "An EMR digitizes charts inside one practice or hospital; an EHR aggregates longitudinal patient data designed to move securely across facilities."),
        ("In Ghana's public health system, DHIMS2 is used primarily for:",
         ["Printing national passports", "Routine aggregate health facility, district, and national reporting", "Hospital pharmacy point-of-sale billing", "Hospital HR biometric clock-in"], 1,
         "DHIMS2 (built on DHIS2) aggregates monthly morbidity, service delivery, and public health indicators from facilities up to the national level."),
        ("Which of the following is a primary function of an Electronic Medical Record system such as LHIMS in Ghanaian hospitals?",
         ["Replacing physical ambulances", "Patient registration, service requests, clinical notes, and record retrieval", "Designing medical school curricula", "Manufacturing vaccines on site"], 1,
         "LHIMS manages electronic patient folders, demographic updates, service scheduling, orders, and global record search across departments."),
        ("In a relational health database table, a Primary Key must always be:",
         ["Repeated across multiple patients", "Unique for every record and never NULL", "Stored strictly as a date field", "Visible on public hospital posters"], 1,
         "A primary key (for example, patient_id) uniquely identifies each row in a table, preventing ambiguity and orphan records."),
        ("A field in a Visits table that stores `patient_id` referencing the Patients table to link appointments to the right person is called a:",
         ["Composite index", "Foreign key", "Trigger log", "Backup token"], 1,
         "Foreign keys enforce referential integrity by connecting child rows (Visits) to an existing parent record (Patients)."),
        ("Which three principles make up the CIA triad of health information security?",
         ["Coding, Indexing, Archiving", "Confidentiality, Integrity, Availability", "Control, Inspection, Auditing", "Clinical, Inpatient, Ambulatory"], 1,
         "Confidentiality prevents unauthorized viewing, integrity ensures data remain accurate and unaltered, and availability guarantees authorized access when needed."),
        ("Granting a Pharmacist access to medication orders while blocking access to psychiatric psychotherapy notes demonstrates:",
         ["Open-source licensing", "Role-Based Access Control (RBAC)", "Manual terminal filing", "Batch processing"], 1,
         "RBAC applies least-privilege permissions tied to job responsibilities, reducing insider breaches and protecting sensitive health data."),
        ("An input rule that rejects any entered patient age below 0 or above 120 years is an example of a:",
         ["Spell check", "Range validation check", "Cross-tabulation", "Encryption hash"], 1,
         "Range checks verify numeric entries fall within plausible biological or operational bounds before saving to the database."),
        ("Which modern web-API interoperability standard is widely adopted to exchange structured clinical records between health IT systems?",
         ["HL7 FHIR", "PDF/A-1", "SMTP", "MP3"], 0,
         "HL7 FHIR (Fast Healthcare Interoperability Resources) uses lightweight REST APIs and JSON/XML resources for real-time healthcare data exchange."),
        ("Under the 3-2-1 backup rule for critical hospital records, a facility should maintain:",
         ["3 passwords, 2 servers, 1 printer", "3 copies of data on 2 different storage media, with 1 copy kept off-site", "3 monthly paper registers locked in 1 room", "3 USB drives kept beside the main server"], 1,
         "Keeping an off-site copy protects the hospital from localized fire, theft, flood, or ransomware wiping out local disks."),
        ("An automated, tamper-resistant log showing who viewed, created, edited, or deleted a patient chart and at what timestamp is an:",
         ["Executive dashboard", "Audit trail", "ICD crosswalk", "Master form index"], 1,
         "Audit trails support forensic investigation, legal compliance, and accountability for improper record access or alteration."),
        ("Comparing a facility's daily OPD source register tallies against the submitted monthly summary form primarily verifies data:",
         ["Portability", "Accuracy and consistency", "Encryption strength", "Server bandwidth"], 1,
         "Reconciling primary registers with aggregate monthly reports detects transcription, arithmetic, and double-counting errors before national submission."),
    ],
    "BHIM 211": [
        ("In medical terminology, a combining vowel (usually 'o') is normally retained when linking a word root to a suffix that begins with a:",
         ["Vowel (e.g., -itis)", "Consonant (e.g., -scopy)", "Prefix (e.g., hyper-)", "Number"], 1,
         "Keep the combining vowel before a consonant-initial suffix (gastroscopy), and drop it before a vowel-initial suffix (gastritis)."),
        ("Which suffix indicates the surgical creation of an artificial permanent opening (such as into the colon)?",
         ["-ectomy", "-otomy", "-ostomy", "-plasty"], 2,
         "'-ostomy' forms an opening (colostomy), '-otomy' means cutting into (laparotomy), and '-ectomy' means surgical removal (appendectomy)."),
        ("Which prefix means 'slow' as used in slow heart rate?",
         ["Tachy-", "Brady-", "Hyper-", "Poly-"], 1,
         "'Brady-' denotes slow (bradycardia); 'tachy-' denotes fast (tachycardia)."),
        ("The medical term 'dyspnea' translates to:",
         ["Rapid heartbeat", "Difficult or labored breathing", "Coughing up blood", "Absence of breathing"], 1,
         "'Dys-' means difficult, painful, or abnormal, and '-pnea' means breathing."),
        ("A discharge summary lists 'hepatomegaly'. What does this finding describe?",
         ["Inflammation of the gallbladder", "Enlargement of the liver", "Rupture of the spleen", "Narrowing of the bile duct"], 1,
         "'Hepat/o' means liver and '-megaly' means abnormal enlargement."),
        ("The diagnostic term 'nephrolithiasis' means:",
         ["Failure of kidney filtration", "Presence of stones in the kidney", "Surgical fixation of the kidney", "Inflammation of the bladder"], 1,
         "'Nephr/o' (kidney) + 'lith/o' (stone/calculus) + '-iasis' (abnormal condition)."),
        ("What distinguishes 'hemiparesis' from 'hemiplegia'?",
         ["Hemiparesis affects the legs only; hemiplegia affects the arms", "Hemiparesis means weakness on one side; hemiplegia means paralysis on one side", "Hemiparesis is always congenital", "Both terms refer to sensory loss only"], 1,
         "'-paresis' indicates partial weakness, whereas '-plegia' indicates complete paralysis; 'hemi-' indicates one half (left or right side) of the body."),
        ("Cholecystitis is inflammation of which anatomical organ?",
         ["Urinary bladder", "Gallbladder", "Pancreas", "Stomach"], 1,
         "'Chole-' (bile) + 'cyst/o' (sac/bladder) + '-itis' (inflammation) denotes gallbladder inflammation."),
        ("Extremely low urine output (scant urine) is documented clinically as:",
         ["Polyuria", "Oliguria", "Hematuria", "Nocturia"], 1,
         "'Olig/o-' means scanty or deficient, 'poly-' means excessive, and 'an-' means absent (anuria)."),
        ("Which anatomical plane divides the human body into anterior (front) and posterior (back) halves?",
         ["Sagittal plane", "Coronal (frontal) plane", "Transverse (axial) plane", "Oblique plane"], 1,
         "The coronal/frontal plane runs vertically side-to-side separating front and back. Sagittal separates left/right; transverse separates superior/inferior."),
        ("Relative to the trunk of the body, the wrist is _____ to the elbow.",
         ["Proximal", "Distal", "Medial", "Superior"], 1,
         "Distal means farther from the point of attachment or trunk; proximal means closer."),
        ("Which term correctly denotes a blood platelet?",
         ["Erythrocyte", "Leukocyte", "Thrombocyte", "Monocyte"], 2,
         "'Thromb/o' (clot) + '-cyte' (cell) denotes platelets; erythrocytes are red cells and leukocytes are white cells."),
        ("In electroencephalography, which suffix refers to the actual printed or digital tracing/record produced?",
         ["-scopy", "-graphy", "-gram", "-meter"], 2,
         "'-gram' is the resulting record (electroencephalogram), '-graphy' is the recording process, and '-meter' is the measuring instrument."),
        ("A patient presenting with 'glossitis' has inflammation of the:",
         ["Gums", "Tongue", "Esophagus", "Larynx"], 1,
         "'Gloss/o' means tongue (gingiv/o means gums; laryng/o means larynx)."),
        ("The main global purpose of ICD-10 and ICD-11 classification systems is to:",
         ["Replace all hospital laboratory equipment", "Provide standardized codes for morbidity, mortality, epidemiology, and health statistics across countries", "Prescribe fixed drug dosages automatically", "Determine hospital staff shift schedules"], 1,
         "ICD enables consistent international comparison of disease burdens, causes of death, resource planning, and reimbursement data."),
    ],
    "BHIM 213": [
        ("A household consisting of two parents, their children, grandparents, and an uncle living together represents a(n):",
         ["Nuclear family", "Extended family", "Blended-only household", "Single-person household"], 1,
         "An extended family spans multiple generations or collateral relatives sharing a household or close economic/social responsibilities."),
        ("In Duvall's Family Life Cycle, Stage I represents:",
         ["Families with school-age children", "Married couples without children (beginning family)", "Families launching young adults", "Aging families in retirement"], 1,
         "Stage I begins with the newly married couple establishing shared roles before the birth of the first child."),
        ("For healthy infants, WHO and Ghana Health Service recommend exclusive breastfeeding for the first:",
         ["2 months", "4 months", "6 months", "12 months"], 2,
         "For the first 6 months, infants should receive only breast milk—no water, tea, or porridge—except prescribed medicines, vitamins, or ORS."),
        ("Appropriate complementary foods should be introduced into an infant's diet starting at:",
         ["3 months while stopping breast milk", "6 months while continuing breastfeeding up to 2 years and beyond", "9 months with no further breastfeeding", "18 months"], 1,
         "At 6 months breast milk alone no longer supplies all energy and iron needs; nutrient-rich complementary foods are added alongside ongoing breastfeeding."),
        ("The 2016 WHO antenatal care (ANC) guideline recommends a minimum of how many ANC contacts during an uncomplicated pregnancy?",
         ["2 contacts", "4 contacts", "8 contacts", "16 contacts"], 2,
         "The 8-contact model replaced the older 4-visit focused ANC schedule to improve maternal and perinatal survival through closer monitoring."),
        ("Maternal Mortality Ratio (MMR) is expressed as maternal deaths per:",
         ["1,000 total population", "1,000 live births", "100,000 live births", "10,000 women of all ages"], 2,
         "Standard MMR divides maternal deaths (during pregnancy or within 42 days of termination) by live births in the same period, multiplied by 100,000."),
        ("Infant Mortality Rate (IMR) measures deaths occurring before age:",
         ["28 days per 1,000 live births", "1 year per 1,000 live births", "5 years per 100,000 live births", "1 month per 100,000 population"], 1,
         "IMR tracks deaths from birth to under 1 year per 1,000 live births. Under 28 days is the Neonatal Mortality Rate (NMR)."),
        ("Which clinical sign most reliably distinguishes kwashiorkor from marasmus in young children?",
         ["Extreme thinness with loss of subcutaneous fat", "Bilateral pitting edema (fluid swelling of feet/legs)", "Severe hunger and alert eyes", "Weight loss without fluid retention"], 1,
         "Kwashiorkor presents with bilateral pitting edema and often hair/skin changes linked to severe protein deficit; marasmus presents with severe wasting without edema."),
        ("In children aged 6 to 59 months, a Mid-Upper Arm Circumference (MUAC) below which threshold falls in the RED zone (Severe Acute Malnutrition)?",
         ["< 14.5 cm", "< 13.5 cm", "< 12.5 cm", "< 11.5 cm"], 3,
         "Standard MUAC cut-offs: red < 11.5 cm indicates SAM, yellow 11.5–12.4 cm indicates Moderate Acute Malnutrition (MAM), green >= 12.5 cm is normal."),
        ("In reproductive health, 'dual protection' specifically refers to:",
         ["Using two hormonal pills together", "Preventing both unintended pregnancy and STIs/HIV simultaneously (e.g., condoms)", "Combining sterilization with tubal ligation", "Delaying marriage past age 30"], 1,
         "Condoms (male or female) provide dual protection against both pregnancy and sexually transmitted infections including HIV."),
        ("To keep most routine EPI vaccines potent inside a clinic refrigerator, the cold-chain temperature must remain between:",
         ["-10°C and -2°C", "+2°C and +8°C", "+10°C and +15°C", "+18°C and +25°C"], 1,
         "Most liquid vaccines lose potency if frozen or exposed to heat; maintaining +2°C to +8°C preserves efficacy at service delivery points."),
        ("During Stage 2 (early expanding) of the demographic transition, rapid population growth occurs because:",
         ["Both birth and death rates rise sharply", "Death rates fall sharply while birth rates remain high", "Birth rates drop below death rates", "Net emigration halts mortality"], 1,
         "Improvements in sanitation, vaccines, and healthcare lower mortality rapidly before social norms reduce fertility, producing a wide young-age cohort."),
    ],
    "BHIM 205": [
        ("In logic and critical thinking, an 'argument' consists of:",
         ["An angry verbal disagreement between two people", "One or more premises offered as reasons to support a conclusion", "A single unproven opinion stated loudly", "A factual list with no claim"], 1,
         "An argument is a structured claim where supporting statements (premises) aim to establish another statement (the conclusion)."),
        ("A deductive argument is 'valid' when:",
         ["Every sentence sounds emotionally convincing", "It is impossible for the premises to be true while the conclusion is false", "Most experts agree with the topic", "The conclusion is longer than the premise"], 1,
         "Validity evaluates logical structure alone: if the premises are true, the conclusion must follow necessarily."),
        ("A deductive argument is classified as 'sound' only when it is:",
         ["Valid AND has all true premises", "Invalid but emotionally persuasive", "Backed by an inductive poll", "Accepted by the majority"], 0,
         "Soundness requires both structural validity and factual truth of every premise."),
        ("Which valid deductive inference form is: 'If P then Q. P is true. Therefore Q is true.'?",
         ["Modus Tollens", "Modus Ponens", "Affirming the Consequent", "Denying the Antecedent"], 1,
         "Modus Ponens ('the mode that affirms') validly affirms the antecedent P to conclude the consequent Q."),
        ("Identify the fallacy: 'If the hospital has a power outage, backups fail. Backups failed. Therefore the hospital had a power outage.'",
         ["Modus Tollens", "Affirming the Consequent", "Ad Hominem", "Red Herring"], 1,
         "Affirming the consequent is a formal fallacy: backups could have failed for another reason (for example, hardware malfunction or dead batteries)."),
        ("'You cannot trust his biostatistics report because he failed English in secondary school.' This is an example of:",
         ["Straw Man", "Ad Hominem", "Slippery Slope", "Equivocation"], 1,
         "Ad hominem attacks the character, background, or traits of the speaker instead of evaluating the evidence or calculation."),
        ("Distorting or exaggerating an opponent's position so it becomes easy to knock down commits the fallacy of:",
         ["Straw Man", "Circular Reasoning", "Hasty Generalization", "False Dilemma"], 0,
         "A straw man replaces the real claim with a weakened caricature and refutes the caricature instead."),
        ("'I took an herbal tonic on Monday and my cold improved on Thursday; therefore the tonic cured my cold.' This illustrates:",
         ["Post Hoc Ergo Propter Hoc (False Cause)", "Begging the Question", "Bandwagon Fallacy", "Appeal to Authority"], 0,
         "Temporal sequence alone does not prove causation; viral colds naturally resolve over several days regardless of the tonic."),
        ("Claiming that missing one data validation deadline will inevitably lead to total collapse of the entire national health system commits the:",
         ["Slippery Slope fallacy", "No True Scotsman fallacy", "Composition fallacy", "Appeal to Mercy"], 0,
         "Slippery slope asserts an extreme, unsupported chain of consequences from a single minor action."),
        ("During a meeting on missing OPD folders, someone abruptly changes the subject to complain about staff canteen food prices. That tactic is a:",
         ["Red Herring", "Sound Deduction", "Modus Tollens", "Division Fallacy"], 0,
         "A red herring introduces an irrelevant issue to divert attention away from the original argument."),
        ("'No one has ever proven this supplement does not prevent malaria, so it must work.' This commits the:",
         ["Appeal to Ignorance (Ad Ignorantiam)", "False Cause", "Straw Man", "Equivocation"], 0,
         "Absence of disproof does not establish truth; evidence must positively support a causal claim."),
        ("A researcher who highlights only studies supporting their favorite hypothesis while ignoring contradictory datasets is demonstrating:",
         ["Sampling frame precision", "Confirmation bias", "Double-blinding", "Randomization"], 1,
         "Confirmation bias skews evidence evaluation by favoring beliefs already held while discounting conflicting data."),
    ],
    "BCOH 203": [
        ("Which statement accurately describes Ghanaian Sign Language (GSL)?",
         ["It is word-for-word spoken English shown with gestures", "It is a natural visual-spatial language with its own grammar and syntax", "It is understood identically by all hearing citizens without training", "It uses only fingerspelling for every word"], 1,
         "GSL is an independent natural language with distinct grammatical rules, spatial indexing, and non-manual markers."),
        ("The five foundational parameters that distinguish one sign from another are handshape, location, movement, palm orientation, and:",
         ["Volume of speech", "Non-manual markers (facial expression/posture)", "Alphabetical spelling", "Written punctuation"], 1,
         "Changing any single parameter—including eyebrow movement, head tilt, or mouth shape—can change a sign's meaning or grammatical role."),
        ("In sign language grammar, raised eyebrows commonly mark:",
         ["Angry commands only", "Yes/no questions", "Past tense statements", "Medical emergencies exclusively"], 1,
         "Yes/no questions use raised eyebrows with a slight forward lean, while WH-questions (who, what, where, when, why) typically use furrowed/lowered eyebrows."),
        ("Fingerspelling is MOST appropriately used during healthcare communication for:",
         ["Entire discharge summaries word for word", "Proper nouns (names, towns), acronyms, and medical terms without an established sign", "Greeting every patient slowly", "Replacing facial expressions"], 1,
         "Fingerspelling supplements lexical signs for names, drug names, places, and technical words that lack a standardized sign."),
        ("When speaking with a Deaf patient who uses lip-reading as an aid, the clinician or records officer should:",
         ["Shout loudly to carry sound further", "Turn toward the computer screen while speaking", "Face the patient directly under good lighting and speak clearly at a normal pace", "Cover their mouth with a clipboard while talking"], 2,
         "Shouting distorts lip movements. Clear eye contact, unobstructed face, and even lighting make visual cues easier to read."),
        ("In Deaf studies, writing 'Deaf' with a capital D typically refers to:",
         ["Mild age-related hearing loss", "People who identify culturally and linguistically with the Deaf community and sign language", "People who strictly use hearing aids and speech only", "Temporary ear infections"], 1,
         "Uppercase 'Deaf' denotes cultural/linguistic community identity; lowercase 'deaf' refers to the audiological condition of hearing loss."),
        ("During a hospital consultation involving a professional sign language interpreter, whom should the health worker look at and address?",
         ["Look at the interpreter and say 'Tell him to sign the form'", "Look directly at the Deaf patient and speak directly to them", "Address the accompanying relative instead", "Speak toward the wall behind the desk"], 1,
         "Direct eye contact respects the patient's autonomy and keeps the clinical relationship between patient and provider, not the interpreter."),
        ("Which is the most respectful way to get the attention of a Deaf patient who is not currently looking at you?",
         ["Grab their wrist tightly from behind", "Shout their folder number repeatedly", "Give a gentle wave in their line of sight or a light tap on the shoulder/arm", "Throw a pen onto their desk"], 2,
         "Gentle visual waving or a light shoulder tap respects personal space without startling the patient."),
        ("Why is relying on lip-reading alone risky when explaining surgical or data-release consent?",
         ["Lip-reading captures only a small fraction of spoken sounds and many words look identical on the lips", "Deaf patients are legally barred from signing consent", "Lip-reading works only in the dark", "Written forms replace consent automatically"], 0,
         "Sounds formed inside the throat or back of the mouth look invisible on the lips (for example, /p/, /b/, /m/ look alike), making qualified interpretation vital."),
        ("In signed WH-questions (WHO, WHAT, WHERE, WHEN, WHY), the signer typically displays which non-manual marker?",
         ["Wide smile with eyes shut", "Furrowed/lowered eyebrows", "Repeated shoulder shrugs only", "Eyes looking at the ceiling"], 1,
         "Lowered/furrowed eyebrows signal open-ended WH-questions, distinguishing them from yes/no questions (raised eyebrows)."),
        ("Along the visual timeline used in spatial signing, events referring to the past are generally signed:",
         ["Far forward in front of the face", "Over/behind the shoulder", "Directly beneath the feet", "At the left ankle"], 1,
         "The time axis runs from behind the shoulder (past), close to the body (present), to space ahead of the body (future)."),
        ("Why should health facilities avoid asking a Deaf patient's young child to serve as medical interpreter?",
         ["Children cannot hear spoken speech", "It compromises patient confidentiality, accuracy of medical terminology, and emotional neutrality", "It violates hospital parking rules", "Children never understand hospitals"], 1,
         "Trained neutral interpreters safeguard privacy, avoid emotional burden on family minors, and accurately convey clinical terminology."),
    ],
    "BHIM 215": [
        ("What is the main objective of a hospital Health Data Validation Meeting before submitting monthly reports to DHIMS2?",
         ["Setting staff salary scales", "Cross-checking source registers against aggregate monthly reports to catch and resolve errors", "Ordering surgical gauze", "Conducting clinical surgeries"], 1,
         "Validation meetings bring records staff and unit heads together to verify arithmetic, missing values, and consistency between primary registers and summary forms."),
        ("The Master Patient Index (MPI) exists primarily to:",
         ["Track ambulance fuel consumption", "Maintain one unique permanent record linking each patient's demographics and folder number", "Store pharmacy supplier invoices", "Rank hospital doctors annually"], 1,
         "An accurate MPI prevents duplicate registrations and enables reliable retrieval of patient records across visits and departments."),
        ("What is the MOST dangerous consequence of creating duplicate patient records for the same individual?",
         ["Slightly thicker paper shelves", "Fragmented allergy, medication, and lab histories that can cause clinical errors and inflated visit statistics", "Lower electricity usage", "Faster outpatient waiting times"], 1,
         "Split histories hide critical alerts and distort true morbidity and patient-count indicators used for resource planning."),
        ("When searching for a returning patient inside LHIMS before registering a new record, the best practice is to:",
         ["Skip searching during busy mornings", "Search using multiple identifiers (name variants, date of birth, phone number, folder ID)", "Always create a fresh record every year", "Search by first letter of the first name only"], 1,
         "Multi-identifier global search catches spelling differences or married names and keeps patient history unified under one unique ID."),
        ("In OPD morbidity tallying, why must records officers separate 'new cases' from 're-attendance/follow-up' visits?",
         ["To delete old patient files", "To avoid overstating disease incidence by counting repeat visits for the same episode as new cases", "To skip reporting malaria", "To double the facility's workload statistics"], 1,
         "Mixing follow-ups with new episodes inflates morbidity estimates, skewing medicine forecasting and epidemiological surveillance."),
        ("Under the unit numbering system for hospital medical records:",
         ["A patient receives a brand-new folder number at every single admission", "A patient keeps one permanent unique number across all visits, clinics, and admissions", "Only inpatient records receive numbers", "Numbers expire every six months"], 1,
         "Unit numbering consolidates all inpatient and outpatient documentation for one patient into a single lifelong folder/identifier."),
        ("Why do busy hospitals prefer terminal digit filing over straight numeric filing?",
         ["It eliminates the need for shelves", "It spreads new records evenly across the entire shelving area using the last two digits, reducing aisle congestion and misfiles", "It orders patients alphabetically by first name", "It discards records automatically after one week"], 1,
         "Terminal digit filing distributes active folders across 100 sections (00–99), balancing staff workload and minimizing misfiling errors."),
        ("Under Ghana's Data Protection Act, 2012 (Act 843) and patient confidentiality rules, releasing identifiable patient data without authorization violates:",
         ["Hospital parking policy", "Legal privacy and professional confidentiality obligations", "Building maintenance codes", "Supply-chain procurement guidelines"], 1,
         "Identifiable health data are sensitive personal data requiring lawful basis, consent, or authorized clinical/legal mandate for disclosure."),
        ("What distinguishes clinical coding from clinical indexing in health records management?",
         ["Coding converts diagnoses/procedures into standardized alphanumeric codes (e.g., ICD); indexing links those codes to patient IDs for retrieval", "Indexing replaces doctors' signatures", "Coding destroys old records", "Both refer strictly to alphabetical shelving"], 0,
         "Accurate coding assigns standardized classification tags, while indexing builds searchable lists of coded records for research, audits, and statistics."),
        ("When paper patient folders reach the end of their approved statutory retention period, proper disposal requires:",
         ["Selling them to market wrappers", "Throwing intact folders in an open public dump", "Secure authorized destruction (e.g., shredding or incineration) with a documented destruction certificate", "Giving them to interns as scratch paper"], 2,
         "Controlled destruction with logged authorization preserves confidentiality long after active clinical care ends."),
        ("In routine health reporting quality assurance, 'timeliness' measures the percentage of:",
         ["Filled columns on a single ward chart", "Expected facility reports submitted on or before the official reporting deadline", "Patients satisfied with canteen meals", "Folders typed instead of handwritten"], 1,
         "Completeness tracks whether all expected reports/fields arrived; timeliness tracks whether they arrived by the scheduled deadline."),
        ("When processing a valid external request for copies of a patient's medical record, the records officer must ALWAYS:",
         ["Hand over the original physical folder without a receipt", "Verify identity, confirm written patient consent or court/legal mandate, and log every released item", "Read the diagnosis aloud at the reception window", "Send unverified details via social media chat"], 1,
         "Verification, authorization, and disclosure logging create an accountable audit trail while protecting original medical records."),
    ],
}


class Command(BaseCommand):
    help = "Seed Wave 1 B.Sc. Health Information Management (HIM) Level 200 S1 courses and MCQs idempotently."

    def add_arguments(self, parser):
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Show planned courses, curated MCQs, and filtered clones without writing to the database.",
        )

    def handle(self, *args, **options):
        dry_run = options["dry_run"]
        total_created_curated = 0
        total_created_cloned = 0
        total_skipped_nursing = 0

        if dry_run:
            self.stdout.write(self.style.WARNING("DRY RUN — no database writes will occur."))

        with transaction.atomic():
            for spec in COURSES:
                code = spec["code"]
                if dry_run:
                    course = Course.objects.filter(code=code, level=spec["level"]).first()
                    existing_texts = (
                        {t.strip().lower() for t in course.questions.values_list("text", flat=True)}
                        if course
                        else set()
                    )
                else:
                    course, _ = Course.objects.update_or_create(
                        code=code,
                        level=spec["level"],
                        defaults={
                            "title": spec["title"],
                            "description": spec["description"],
                            "category": spec["category"],
                            "program": spec["program"],
                            "semester": spec["semester"],
                            "is_published": True,
                        },
                    )
                    existing_texts = {
                        t.strip().lower() for t in course.questions.values_list("text", flat=True)
                    }

                curated_added = 0
                for q_text, options_list, correct_idx, rationale in CURATED_BANKS.get(code, []):
                    key = q_text.strip().lower()
                    if key in existing_texts:
                        continue
                    assert len(options_list) == 4 and 0 <= correct_idx < 4, f"Bad MCQ in {code}: {q_text[:50]}"
                    existing_texts.add(key)
                    curated_added += 1
                    if not dry_run:
                        q_obj = Question.objects.create(
                            course=course,
                            text=q_text.strip(),
                            rationale=rationale.strip(),
                            is_published=True,
                            review_status="APPROVED",
                        )
                        Choice.objects.bulk_create([
                            Choice(
                                question=q_obj,
                                text=opt.strip()[:500],
                                is_correct=(idx == correct_idx),
                                position=idx + 1,
                            )
                            for idx, opt in enumerate(options_list)
                        ])

                cloned_added = 0
                skipped_nursing = 0
                src_code = spec["clone_from"]
                if src_code and spec["clone_limit"] > 0:
                    kw_re = re.compile(spec["clone_keywords"], re.IGNORECASE)
                    src_qs = (
                        Question.objects.filter(
                            course__code=src_code,
                            is_published=True,
                            review_status="APPROVED",
                        )
                        .prefetch_related("choices")
                        .order_by("id")
                    )
                    already_cloned = sum(
                        1 for sq in src_qs if sq.text.strip().lower() in existing_texts
                    )
                    clone_budget = max(0, spec["clone_limit"] - already_cloned)
                    for sq in src_qs:
                        if cloned_added >= clone_budget:
                            break
                        blob = f"{sq.text} {sq.rationale or ''}"
                        if NURSING_BLOCK_RE.search(blob):
                            skipped_nursing += 1
                            continue
                        if not kw_re.search(blob):
                            continue
                        key = sq.text.strip().lower()
                        if key in existing_texts:
                            continue
                        choices = sorted(sq.choices.all(), key=lambda c: c.position)
                        if len(choices) < 4 or sum(1 for c in choices if c.is_correct) != 1:
                            continue
                        existing_texts.add(key)
                        cloned_added += 1
                        if not dry_run:
                            new_q = Question.objects.create(
                                course=course,
                                text=sq.text.strip(),
                                rationale=(sq.rationale or "").strip(),
                                is_published=True,
                                review_status="APPROVED",
                            )
                            Choice.objects.bulk_create([
                                Choice(
                                    question=new_q,
                                    text=c.text.strip()[:500],
                                    is_correct=c.is_correct,
                                    rationale=(c.rationale or "").strip(),
                                    position=idx + 1,
                                )
                                for idx, c in enumerate(choices[:4])
                            ])

                total_created_curated += curated_added
                total_created_cloned += cloned_added
                total_skipped_nursing += skipped_nursing
                self.stdout.write(
                    f"  {code:10s} curated=+{curated_added:2d}  cloned=+{cloned_added:2d}  "
                    f"nursing_filtered={skipped_nursing:2d}  ({spec['title']})"
                )

            if dry_run:
                transaction.set_rollback(True)

        self.stdout.write(
            self.style.SUCCESS(
                f"Done ({'DRY RUN' if dry_run else 'COMMITTED'}): "
                f"curated=+{total_created_curated}, cloned=+{total_created_cloned}, "
                f"nursing_filtered={total_skipped_nursing}"
            )
        )
