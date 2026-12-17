"""Seed full Allied Health curriculum (HIM, DCE, HP, NUT, MLS, CMH, PA; L100-L400; S1 & S2).

Creates track-specific Course rows for Allied Health and maps shared Nursing/Midwifery
& HIM Wave 1 courses via CanonicalTopic + InstitutionCourseMap with zero duplicated MCQs.
"""

from __future__ import annotations

from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import CredentialTier
from academics.models import CanonicalTopic, Course, InstitutionCourseMap, TopicQuestion

# Track-specific Allied Health Course rows: (program, level, semester, code, title, category, description)
ALLIED_COURSES = [
    # ── HIM (L200 S1 already seeded as BCOH/BHIM Wave 1) ──────────────────
    ("HIM", 100, "S1", "HIM-111", "Intro to Health Records & Information Management", "HEALTH_INFO", "Filing systems, terminal digit filing, Master Patient Index, ROI, and confidentiality."),
    ("HIM", 100, "S2", "HIM-121", "Health Information Technology Basics", "HEALTH_IT", "Foundations of EHRs, hospital information systems, hardware, and networks."),
    ("HIM", 100, "S2", "HIM-122", "Introduction to Databases & Computing", "HEALTH_IT", "Relational tables, keys, spreadsheets, and structured health data entry."),
    ("HIM", 100, "S2", "HIM-123", "Critical Thinking & Academic Reasoning", "RESEARCH", "Logical fallacies, evidence appraisal, and structured problem solving."),
    ("HIM", 200, "S2", "HIM-221", "ICD-10 / ICD-11 Classification & Clinical Coding", "MED_TERMS", "Diagnostic coding rules, morbidity/mortality selection, and coding audits."),
    ("HIM", 200, "S2", "HIM-222", "Health Data Management (DHIMS2 & LHIMS)", "HEALTH_IT", "Aggregate reporting, DHIMS2 forms, LHIMS workflows, and reporting timelines."),
    ("HIM", 200, "S2", "HIM-223", "Hospital Statistics & Key Performance Indicators", "BIOSTATISTICS", "BOR, ALOS, turnover rate, mortality rates, and outpatient utilization KPIs."),
    ("HIM", 200, "S2", "HIM-224", "Health Law, Ethics & Confidentiality (Act 857)", "ETHICS", "Data Protection Act 843, Patient Charter, AHPC Act 857, and medico-legal records."),
    ("HIM", 300, "S1", "HIM-311", "Health Information Systems & EHR Architecture", "HEALTH_IT", "Interoperability standards (HL7/FHIR), system lifecycle, and clinical workflows."),
    ("HIM", 300, "S1", "HIM-312", "Clinical Coding II (Procedures & Audits)", "MED_TERMS", "Procedure coding, case-mix grouping, and documentation integrity reviews."),
    ("HIM", 300, "S1", "HIM-313", "Database Design & SQL for Health Data", "HEALTH_IT", "Normalization, SQL queries, joins, indexing, and reporting views."),
    ("HIM", 300, "S2", "HIM-321", "Health Data Quality & Validation Audits", "BIOSTATISTICS", "Completeness, accuracy, timeliness, consistency, and validation meeting protocols."),
    ("HIM", 300, "S2", "HIM-322", "Monitoring & Evaluation (M&E) in Health", "EPIDEMIOLOGY", "Logframes, indicators, baselines, supervision, and programme evaluations."),
    ("HIM", 300, "S2", "HIM-323", "Health Planning & Records Department Management", "HEALTH_INFO", "Budgeting, staffing, ergonomics, and records disaster preparedness."),
    ("HIM", 300, "S2", "HIM-324", "Field Practicum / Health Records Portfolio", "HEALTH_INFO", "Applied hospital records attachment, DHIMS2 validation, and reporting."),
    ("HIM", 400, "S1", "HIM-411", "Advanced Biostatistics & Data Analytics", "BIOSTATISTICS", "Regression, hypothesis testing, survival basics, and statistical software."),
    ("HIM", 400, "S1", "HIM-412", "Digital Health Governance & Cybersecurity", "HEALTH_IT", "Access control, encryption, audit logs, disaster recovery, and data governance."),
    ("HIM", 400, "S1", "HIM-413", "Health Economics & NHIS Claims Analytics", "HEALTH_INFO", "Ghana NHIS tariffs, DRG coding, claim rejection analysis, and financing."),
    ("HIM", 400, "S1", "HIM-414", "Research Project I (Proposal Development)", "RESEARCH", "Problem statements, objectives, study designs, sampling, and ethics approval."),
    ("HIM", 400, "S2", "HIM-421", "GIS & Spatial Health Data Mapping", "EPIDEMIOLOGY", "Choropleth maps, hotspot mapping, catchment analysis, and geospatial health."),
    ("HIM", 400, "S2", "HIM-422", "Strategic Health Information Management", "HEALTH_INFO", "National digital health strategies, leadership, and change management."),
    ("HIM", 400, "S2", "HIM-423", "AHPC Licensure Prep Mock (HIM)", "HEALTH_INFO", "Timed comprehensive HIM licensure review aligned to AHPC Act 857."),
    ("HIM", 400, "S2", "HIM-424", "Research Dissertation II & Defence", "RESEARCH", "Data analysis, interpretation, academic reporting, and oral defence."),

    # ── DCE (Disease Control & Epidemiology) ───────────────────────────────
    ("DCE", 100, "S1", "DCE-111", "Intro to Public Health & Disease Control", "EPIDEMIOLOGY", "Prevention levels, natural history of disease, and Ghana health system structure."),
    ("DCE", 100, "S2", "DCE-121", "Environmental Health & Sanitation Basics", "COMMUNITY", "Safe water, excreta disposal, solid waste, housing, and food hygiene."),
    ("DCE", 200, "S1", "DCE-211", "Integrated Disease Surveillance & Response (IDSR)", "EPIDEMIOLOGY", "Immediate/weekly notification, alert vs epidemic thresholds, outbreak line lists, and cold chain."),
    ("DCE", 200, "S1", "DCE-212", "Entomology & Vector Control", "EPIDEMIOLOGY", "Anopheles, Aedes, Simulium biology, LLINs, IRS, and larval source management."),
    ("DCE", 200, "S2", "DCE-221", "Communicable Diseases & Outbreak Control", "EPIDEMIOLOGY", "Cholera, meningitis, measles, yellow fever, rabies, and VHF response."),
    ("DCE", 200, "S2", "DCE-222", "EPI, Immunization & Cold Chain Management", "EPIDEMIOLOGY", "Ghana EPI schedule, ILR temperature logs, VVM reading, and shake test."),
    ("DCE", 300, "S1", "DCE-311", "Non-Communicable Diseases (NCDs) Control", "EPIDEMIOLOGY", "Hypertension, diabetes, cancers, sickle cell, and STEPS surveillance."),
    ("DCE", 300, "S1", "DCE-312", "Port Health & Cross-Border Surveillance", "EPIDEMIOLOGY", "IHR 2005, point-of-entry screening, yellow fever cards, and vessel sanitation."),
    ("DCE", 300, "S1", "DCE-313", "TB, HIV & Malaria Control Programmes", "EPIDEMIOLOGY", "DOTS, PMTCT, ART monitoring, IPTp, SMC, and programme indicators."),
    ("DCE", 300, "S1", "DCE-314", "Water, Sanitation & Hygiene (WASH)", "COMMUNITY", "Water quality testing, chlorination, CLTS, and outbreak WASH."),
    ("DCE", 300, "S2", "DCE-321", "Epidemic Preparedness & Field Epidemiology", "EPIDEMIOLOGY", "10 steps of outbreak investigation, epi curves, and rapid response teams."),
    ("DCE", 300, "S2", "DCE-322", "Disaster & Emergency Public Health Management", "EPIDEMIOLOGY", "Risk mapping, triage, camp sanitation, and emergency coordination."),
    ("DCE", 300, "S2", "DCE-323", "Field Disease Control Practicum", "EPIDEMIOLOGY", "District health directorate surveillance, EPI outreach, and case audits."),
    ("DCE", 400, "S1", "DCE-411", "Analytical Epidemiology & Regression", "BIOSTATISTICS", "Odds ratios, risk ratios, confounding, stratification, and logistic models."),
    ("DCE", 400, "S1", "DCE-412", "Molecular Epidemiology & One Health", "EPIDEMIOLOGY", "Zoonoses, AMR surveillance, genomic tracking, and multisectoral response."),
    ("DCE", 400, "S1", "DCE-413", "Programme M&E & DHIMS2 Surveillance", "HEALTH_IT", "Surveillance evaluation, timeliness/completeness KPIs, and data feedback."),
    ("DCE", 400, "S1", "DCE-414", "Research Project I (Proposal Development)", "RESEARCH", "Epidemiologic protocol, sample size calculation, and ethical clearance."),
    ("DCE", 400, "S1", "DCE-415", "Health Programme Monitoring & Evaluation", "EPIDEMIOLOGY", "Logic models, M&E frameworks, surveillance indicators, data quality audits, and programme evaluation."),
    ("DCE", 400, "S2", "DCE-421", "Health Policy, Ethics & Law (Act 857)", "ETHICS", "Public Health Act 851, AHPC Act 857, quarantine ethics, and rights."),
    ("DCE", 400, "S2", "DCE-422", "Spatial Epidemiology & Outbreak Modelling", "EPIDEMIOLOGY", "R0 estimation, cluster detection, and geospatial disease risk maps."),
    ("DCE", 400, "S2", "DCE-423", "AHPC Licensure Prep Mock (DCE)", "EPIDEMIOLOGY", "Comprehensive Disease Control licensure review."),
    ("DCE", 400, "S2", "DCE-424", "Research Dissertation II & Defence", "RESEARCH", "Field data analysis, report writing, and viva defence."),

    # ── HP (Health Promotion) ──────────────────────────────────────────────
    ("HP", 100, "S1", "HP-111", "Foundations of Health Promotion", "HEALTH_PROMO", "Ottawa Charter, health determinants, prevention levels, and empowerment."),
    ("HP", 100, "S2", "HP-121", "Behavioural Determinants of Health", "HEALTH_PROMO", "Social norms, beliefs, risk perception, and cultural health practices."),
    ("HP", 100, "S2", "HP-122", "Community Entry & Mobilization", "HEALTH_PROMO", "Traditional gatekeepers, durbars, participatory mapping, and CHPS entry."),
    ("HP", 200, "S1", "HP-211", "Social & Behaviour Change Communication (SBCC)", "HEALTH_PROMO", "HBM, Stages of Change, SMART objectives, KAP surveys, and IEC pre-testing."),
    ("HP", 200, "S2", "HP-221", "IEC Materials Design & Digital Health Media", "HEALTH_PROMO", "Plain-language posters, radio spots, visual aids, and social media campaigns."),
    ("HP", 200, "S2", "HP-222", "School & Workplace Health Promotion", "HEALTH_PROMO", "SHP policies, occupational wellness, WASH in schools, and screening drives."),
    ("HP", 300, "S1", "HP-311", "Counselling Skills & Motivational Interviewing", "HEALTH_PROMO", "OARS framework, stages readiness, empathy, and adherence support."),
    ("HP", 300, "S1", "HP-312", "Health Advocacy & Public Policy", "HEALTH_PROMO", "Stakeholder analysis, coalition building, policy briefs, and lobbying ethics."),
    ("HP", 300, "S2", "HP-321", "Cultural Competence & Community Health Projects", "HEALTH_PROMO", "Equity, language access, stigma reduction, and participatory design."),
    ("HP", 300, "S2", "HP-322", "Non-Communicable Disease Prevention", "HEALTH_PROMO", "Diet, tobacco, alcohol, physical activity, and workplace screening."),
    ("HP", 300, "S2", "HP-323", "Programme Planning, M&E & Budgeting", "HEALTH_PROMO", "Logic models, outcome indicators, supervision, and reporting."),
    ("HP", 300, "S2", "HP-324", "Community Health Promotion Practicum", "HEALTH_PROMO", "Field SBCC campaign design, delivery, and evaluation portfolio."),
    ("HP", 400, "S1", "HP-411", "Advanced Qualitative Research Methods", "RESEARCH", "FGDs, KIIs, thematic coding, reflexivity, and trustworthiness."),
    ("HP", 400, "S1", "HP-412", "Social Marketing in Public Health", "HEALTH_PROMO", "4 Ps, audience segmentation, behaviour exchange, and brand equity."),
    ("HP", 400, "S1", "HP-413", "Emergency & Outbreak Risk Communication", "HEALTH_PROMO", "Rumour management, trust building, RCCE frameworks, and crisis messaging."),
    ("HP", 400, "S1", "HP-414", "Research Project I (Proposal Development)", "RESEARCH", "Mixed-methods SBCC proposal, sampling, and ethics submission."),
    ("HP", 400, "S2", "HP-421", "Health Systems Governance & Ethics (Act 857)", "ETHICS", "Regulation, consent in outreach, and professional accountability."),
    ("HP", 400, "S2", "HP-422", "Gender, Equity & Social Determinants", "HEALTH_PROMO", "Health disparities, inclusive interventions, and rights-based approaches."),
    ("HP", 400, "S2", "HP-423", "AHPC Licensure Prep Mock (HP)", "HEALTH_PROMO", "Timed Health Promotion licensure readiness review."),
    ("HP", 400, "S2", "HP-424", "Research Dissertation II & Defence", "RESEARCH", "Findings synthesis, recommendations, and oral defence."),

    # ── NUT (Nutrition & Dietetics) ────────────────────────────────────────
    ("NUT", 100, "S1", "NUT-111", "General Chemistry & Biochemistry I", "NUTRITION", "Macromolecules, pH/buffers, carbohydrates, lipids, and amino acids."),
    ("NUT", 100, "S1", "NUT-112", "Introduction to Human Nutrition", "NUTRITION", "Energy balance, macronutrients, micronutrients, and Ghana food guides."),
    ("NUT", 100, "S2", "NUT-121", "Nutritional Biochemistry II", "NUTRITION", "Metabolic pathways, vitamins/minerals as coenzymes, and energy yield."),
    ("NUT", 100, "S2", "NUT-122", "Food Science, Safety & Preparation", "NUTRITION", "Food spoilage, HACCP basics, nutrient retention, and local staple analysis."),
    ("NUT", 200, "S1", "NUT-211", "Nutritional Assessment & Anthropometry", "NUTRITION", "MUAC cutoffs, bilateral oedema, WHZ/HAZ, adult BMI, ABCD, and 24-hr recall."),
    ("NUT", 200, "S1", "NUT-212", "Maternal, Infant & Young Child Nutrition (IYCF)", "NUTRITION", "Exclusive breastfeeding, complementary feeding, and maternal nutrition."),
    ("NUT", 200, "S2", "NUT-221", "Community Mgmt of Acute Malnutrition (CMAM)", "NUTRITION", "OTP/SC triage, appetite test, F-75/F-100, RUTF dosing, and recovery KPIs."),
    ("NUT", 200, "S2", "NUT-222", "Micronutrient Deficiencies & Fortification", "NUTRITION", "Iron, vitamin A, iodine, zinc, folate deficiencies and salt/oil fortification."),
    ("NUT", 300, "S1", "NUT-311", "Clinical Dietetics & Medical Nutrition Therapy I", "NUTRITION", "Nutrition care process (ADIME), enteral feeding, and hospital diets."),
    ("NUT", 300, "S1", "NUT-312", "Food Toxicology & Hygiene", "NUTRITION", "Aflatoxins, foodborne pathogens, additives, and FDA Ghana compliance."),
    ("NUT", 300, "S1", "NUT-313", "Nutrition Education & Counselling", "NUTRITION", "Meal planning counselling, behaviour change, and household food demos."),
    ("NUT", 300, "S1", "NUT-314", "Public Health Nutrition Policy", "NUTRITION", "National nutrition policies, school feeding, and multisectoral programming."),
    ("NUT", 300, "S2", "NUT-321", "Therapeutic Dietetics II (DM, Renal, CVD)", "NUTRITION", "Carbohydrate counting, sodium/potassium/fluid limits, and lipid diets."),
    ("NUT", 300, "S2", "NUT-322", "Institutional Food Service Management", "NUTRITION", "Menu planning, food cost control, kitchen hygiene, and workflow."),
    ("NUT", 300, "S2", "NUT-323", "Sports & Lifecycle Nutrition", "NUTRITION", "Pregnancy, lactation, adolescence, elderly, and athletic hydration."),
    ("NUT", 300, "S2", "NUT-324", "Clinical & Community Nutrition Practicum", "NUTRITION", "Ward MNT cases, CWC screening, and CMAM logbook portfolio."),
    ("NUT", 400, "S1", "NUT-411", "Advanced Clinical Nutrition & ICU Support", "NUTRITION", "Parenteral nutrition, refeeding syndrome, burns, and sepsis feeding."),
    ("NUT", 400, "S1", "NUT-412", "Food Security & Emergency Nutrition", "NUTRITION", "SMART surveys, food systems, ration planning, and resilience."),
    ("NUT", 400, "S1", "NUT-413", "Nutrition Programme M&E & Surveillance", "BIOSTATISTICS", "DHIMS2 nutrition indicators, stunting trends, and evaluation design."),
    ("NUT", 400, "S1", "NUT-414", "Research Project I (Proposal Development)", "RESEARCH", "Dietary survey tools, anthropometric reliability, and ethics."),
    ("NUT", 400, "S2", "NUT-421", "Food Law, Ethics & Regulation (Act 857 / FDA)", "ETHICS", "Labelling laws, breastmilk substitute code, and AHPC ethics."),
    ("NUT", 400, "S2", "NUT-422", "Health Economics in Nutrition", "NUTRITION", "Cost-effectiveness of fortification, DALYs, and nutrition budgeting."),
    ("NUT", 400, "S2", "NUT-423", "AHPC Licensure Prep Mock (NUT)", "NUTRITION", "Comprehensive Nutrition & Dietetics licensure mock."),
    ("NUT", 400, "S2", "NUT-424", "Research Dissertation II & Defence", "RESEARCH", "Analysis, clinical recommendations, and oral defence."),

    # ── MLS (Medical Laboratory Sciences) ──────────────────────────────────
    ("MLS", 100, "S1", "MLS-111", "General Chemistry & Laboratory Mathematics", "MED_LAB", "Molarity, normality, % solutions, pH, dilutions, and unit conversions."),
    ("MLS", 100, "S1", "MLS-112", "Intro to Medical Laboratory & Biosafety", "MED_LAB", "Biosafety levels, PPE, waste segregation, sharps, and spill response."),
    ("MLS", 100, "S2", "MLS-121", "Specimen Collection, Phlebotomy & Order of Draw", "MED_LAB", "CLSI order of draw, tube additives, labelling, haemolysis, and rejection criteria."),
    ("MLS", 100, "S2", "MLS-122", "Lab Instrumentation & Preventive Maintenance", "MED_LAB", "Microscopes, centrifuges, spectrophotometers, pipettes, and calibration."),
    ("MLS", 200, "S1", "MLS-211", "Clinical Haematology I", "MED_LAB", "CBC, RBC indices (MCV/MCH/MCHC), anaemia workup, and blood film morphology."),
    ("MLS", 200, "S1", "MLS-212", "Clinical Chemistry I & Reagent Dilutions", "MED_LAB", "C1V1=C2V2, Beer-Lambert law, electrolytes, glucose, and renal function."),
    ("MLS", 200, "S1", "MLS-213", "Medical Parasitology & Mycology", "MED_LAB", "Malaria thick/thin films, stool microscopy, schistosomiasis, and fungi."),
    ("MLS", 200, "S2", "MLS-221", "Blood Transfusion Science & Immunohematology", "MED_LAB", "ABO/Rh grouping, crossmatching, Coombs test, and transfusion reactions."),
    ("MLS", 200, "S2", "MLS-222", "Medical Bacteriology & AST", "MED_LAB", "Gram stain, culture media, biochemical ID, Kirby-Bauer AST, and AMR."),
    ("MLS", 200, "S2", "MLS-223", "Histopathology & Cytology I", "MED_LAB", "Fixation, tissue processing, embedding, microtomy, and H&E staining."),
    ("MLS", 300, "S1", "MLS-311", "Clinical Chemistry II & Organ Profiles", "MED_LAB", "LFTs, lipid profile, cardiac markers, thyroid, and acid-base balance."),
    ("MLS", 300, "S1", "MLS-312", "Haematology II & Coagulation", "MED_LAB", "PT/INR, aPTT, D-dimer, sickle cell electrophoresis, and leukaemias."),
    ("MLS", 300, "S1", "MLS-313", "Medical Virology & Serology", "MED_LAB", "HIV, HBV, HCV, syphilis RDT/ELISA algorithms, sensitivity, and specificity."),
    ("MLS", 300, "S1", "MLS-314", "Lab Quality Management (ISO 15189 & Westgard)", "MED_LAB", "IQC/EQA, Levey-Jennings charts, Westgard rules, and CAPA."),
    ("MLS", 300, "S2", "MLS-321", "Molecular Diagnostics & PCR", "MED_LAB", "DNA/RNA extraction, PCR/RT-PCR, GeneXpert TB, and contamination control."),
    ("MLS", 300, "S2", "MLS-322", "Histopathology II & Special Stains", "MED_LAB", "PAS, ZN, Masson trichrome, Pap smear cytology, and IHC basics."),
    ("MLS", 300, "S2", "MLS-323", "Diagnostic Microbiology & Surveillance", "MED_LAB", "Blood cultures, CSF workup, cholera culture, and WHONET reporting."),
    ("MLS", 300, "S2", "MLS-324", "Clinical Laboratory Rotation Portfolio", "MED_LAB", "Bench competency sign-offs across all core lab departments."),
    ("MLS", 400, "S1", "MLS-411", "Advanced Immunology & Autoimmunity", "MED_LAB", "Complement, ANA, rheumatoid factor, flow cytometry, and transplant."),
    ("MLS", 400, "S1", "MLS-412", "Forensic & Toxicological Analysis", "MED_LAB", "Chain of custody, therapeutic drug monitoring, and poison screening."),
    ("MLS", 400, "S1", "MLS-413", "Lab Management, Audits & Accreditation", "MED_LAB", "SLIPTA/ISO 15189 audits, procurement, reagent inventory, and biosafety."),
    ("MLS", 400, "S1", "MLS-414", "Research Project I (Proposal Development)", "RESEARCH", "Method validation protocols, sample size, and ethical clearance."),
    ("MLS", 400, "S2", "MLS-421", "Point-of-Care Testing & LIS Informatics", "HEALTH_IT", "POCT governance, analyser interfacing, critical values, and TAT KPIs."),
    ("MLS", 400, "S2", "MLS-422", "Professional Ethics & AHPC Regulation (Act 857)", "ETHICS", "Scope of practice, patient confidentiality, and malpractice prevention."),
    ("MLS", 400, "S2", "MLS-423", "AHPC Licensure Prep Mock (MLS)", "MED_LAB", "Comprehensive Medical Laboratory Science licensure mock."),
    ("MLS", 400, "S2", "MLS-424", "Research Dissertation II & Defence", "RESEARCH", "Statistical analysis, lab findings, and oral defence."),

    # ── CMH (Community Mental Health) ──────────────────────────────────────
    ("CMH", 100, "S1", "CMH-111", "Intro to Psychology & Human Development", "MENTAL", "Learning theories, memory, lifespan stages, and personality basics."),
    ("CMH", 100, "S2", "CMH-121", "Abnormal Psychology & Symptomatology", "MENTAL", "Perception, thought, mood, anxiety, and somatic symptom clusters."),
    ("CMH", 200, "S1", "CMH-211", "Psychiatric Assessment & Mental Status Exam", "MENTAL", "MSE domains, insight, suicide risk triage, AUDIT-C, PHQ-9, and Act 846."),
    ("CMH", 200, "S1", "CMH-212", "Substance Use Disorders & Harm Reduction", "MENTAL", "Alcohol, cannabis, tramadol, opioids, withdrawal care, and motivational interviewing."),
    ("CMH", 200, "S2", "CMH-221", "Mood, Anxiety & Psychotic Disorders", "MENTAL", "Depression, bipolar, schizophrenia, GAD, PTSD, and mhGAP algorithms."),
    ("CMH", 300, "S1", "CMH-311", "Suicide Risk Assessment & Crisis Intervention", "MENTAL", "Safety planning, acute agitation de-escalation, and referral pathways."),
    ("CMH", 300, "S1", "CMH-312", "Geriatric & Neurocognitive Disorders", "MENTAL", "Delirium vs dementia, depression in elderly, and caregiver support."),
    ("CMH", 300, "S1", "CMH-313", "Stigma Reduction & Mental Health Advocacy", "HEALTH_PROMO", "Human rights campaigns, anti-shackling advocacy, and peer groups."),
    ("CMH", 300, "S2", "CMH-321", "Psychosocial Rehabilitation & Family Therapy", "MENTAL", "Psychoeducation, relapse prevention, vocational recovery, and family care."),
    ("CMH", 300, "S2", "CMH-322", "Forensic Mental Health & Legal Safeguards", "ETHICS", "Act 846 tribunals, fitness/capacity, informed consent, and restraints."),
    ("CMH", 300, "S2", "CMH-323", "Primary Care Integration (WHO mhGAP)", "MENTAL", "Epilepsy, psychosis, depression, and alcohol care at CHPS/health centres."),
    ("CMH", 300, "S2", "CMH-324", "Community Mental Health Practicum", "MENTAL", "Home visits, clinic assessments, and case management portfolio."),
    ("CMH", 400, "S1", "CMH-411", "Trauma-Informed Care & Disaster Mental Health", "MENTAL", "Psychological first aid (PFA), acute stress, and resilience."),
    ("CMH", 400, "S1", "CMH-412", "Mental Health Policy, Ethics & Act 846 / 857", "ETHICS", "Regulatory compliance, involuntary admission safeguards, and rights."),
    ("CMH", 400, "S1", "CMH-413", "Clinical Supervision & Unit Leadership", "MENTAL", "Case conferencing, burnout prevention, and district mental health stats."),
    ("CMH", 400, "S1", "CMH-414", "Research Project I (Proposal Development)", "RESEARCH", "Community mental health study design and vulnerable-group ethics."),
    ("CMH", 400, "S2", "CMH-421", "Global & Public Mental Health M&E", "EPIDEMIOLOGY", "DHIMS2 mental health indicators, service gap analysis, and DALYs."),
    ("CMH", 400, "S2", "CMH-422", "Community Crisis Systems & Tele-Mental Health", "HEALTH_IT", "Crisis hotlines, digital triage, and confidentiality safeguards."),
    ("CMH", 400, "S2", "CMH-423", "AHPC Licensure Prep Mock (CMH)", "MENTAL", "Timed Community Mental Health licensure mock."),
    ("CMH", 400, "S2", "CMH-424", "Research Dissertation II & Defence", "RESEARCH", "Analysis, clinical implications, and viva defence."),

    # ── PA (Physician Assistantship / Clinical Medicine) ───────────────────
    ("PA", 100, "S1", "PA-111", "Biochemistry & Cell Biology", "CLINICAL_MED", "Enzymes, metabolism, membrane transport, genetics, and homeostasis."),
    ("PA", 100, "S2", "PA-121", "History Taking & Clinical Skills I", "CLINICAL_MED", "Presenting complaint, SOCRATES, systems review, and documentation."),
    ("PA", 200, "S1", "PA-211", "General & Systemic Pathology", "CLINICAL_MED", "Inflammation, necrosis, thrombosis, dysplasia, CURB-65, hypersensitivity, and anaemia."),
    ("PA", 200, "S1", "PA-212", "Physical Examination & Diagnostics", "CLINICAL_MED", "IPPA across CVS, respiratory, abdomen, neuro, and vital sign interpretation."),
    ("PA", 200, "S2", "PA-221", "Internal Medicine I (Cardio, Resp & GI)", "MED_SURG", "Hypertension, heart failure, asthma, pneumonia, PUD, and liver disease (STG)."),
    ("PA", 300, "S1", "PA-311", "Internal Medicine II (Renal, Endocrine & Neuro)", "MED_SURG", "AKI/CKD, diabetes/DKA, thyroid, stroke, meningitis, and epilepsy."),
    ("PA", 300, "S2", "PA-321", "Emergency Medicine & Trauma Triage (ATLS/GCS)", "CLINICAL_MED", "ABCDE primary survey, GCS scoring, shock resuscitation, and burns."),
    ("PA", 300, "S2", "PA-322", "Community Medicine & CHPS Management", "COMMUNITY", "Primary care management, referrals, EPI, and district health planning."),
    ("PA", 300, "S2", "PA-323", "Clinical Rotation Portfolio", "CLINICAL_MED", "Medical, surgical, paediatric, O&G, and OPD clerkship logbook."),
    ("PA", 400, "S1", "PA-411", "ENT, Ophthalmology & Dermatology", "CLINICAL_MED", "Otitis, red eye emergencies, glaucoma, fungal/bacterial skin infections."),
    ("PA", 400, "S1", "PA-412", "Orthopaedics & Tropical Infectious Diseases", "CLINICAL_MED", "Fractures, osteomyelitis, severe malaria, typhoid, TB, and HIV."),
    ("PA", 400, "S1", "PA-413", "Medical Ethics, Law & Ghana STG Prescribing", "ETHICS", "Rational prescribing, consent, confidentiality, and MDC standards."),
    ("PA", 400, "S1", "PA-414", "Research Project I (Proposal Development)", "RESEARCH", "Clinical audit / cohort proposal, biostats, and ethics approval."),
    ("PA", 400, "S2", "PA-421", "Clinical Imaging & Lab Interpretation", "CLINICAL_MED", "CXR basics, ultrasound triage, ABGs, CBC, U&Es, and LFT panels."),
    ("PA", 400, "S2", "PA-422", "Primary Care Health Management & NHIS", "HEALTH_INFO", "NHIS clinical audit, facility leadership, quality improvement, and SOPs."),
    ("PA", 400, "S2", "PA-423", "Licensure Prep Mock (PA)", "CLINICAL_MED", "Comprehensive Physician Assistantship clinical licensure mock."),
    ("PA", 400, "S2", "PA-424", "Research Dissertation II & Defence", "RESEARCH", "Clinical data analysis, manuscript drafting, and oral defence."),
]

# Shared existing N&M / HIM Wave 1 courses mapped to Allied Health programmes via CanonicalTopic + InstitutionCourseMap
# Tuple: (backing_code, backing_level, topic_slug, is_shared_foundation, council_scope, targets)
# targets = list of (program, level, semester, local_code, local_title, credits)
SHARED_COURSE_MAPS = [
    ("HAP-111", 100, "shared-hap-1", True, "ALL", [
        ("HIM", 100, "S1", "HAP-111", "Human Anatomy & Physiology I", 3),
        ("DCE", 100, "S1", "HAP-111", "Human Anatomy & Physiology I", 3),
        ("HP",  100, "S1", "HAP-111", "Human Anatomy & Physiology I", 3),
        ("NUT", 100, "S1", "HAP-111", "Human Anatomy & Physiology I", 3),
        ("MLS", 100, "S1", "HAP-111", "Human Anatomy & Physiology I", 3),
        ("PA",  100, "S1", "HAP-111", "Human Anatomy & Physiology I", 3),
    ]),
    ("HAP-111-P", 100, "shared-hap-1-neuro", True, "ALL", [
        ("CMH", 100, "S1", "HAP-111-P", "Human Anatomy & Physiology I (Neuro Focus)", 3),
    ]),
    ("HAP-122", 100, "shared-hap-2", True, "ALL", [
        ("HIM", 100, "S2", "HAP-122", "Human Anatomy & Physiology II", 3),
        ("DCE", 100, "S2", "HAP-122", "Human Anatomy & Physiology II", 3),
        ("HP",  100, "S2", "HAP-122", "Human Anatomy & Physiology II", 3),
        ("NUT", 100, "S2", "HAP-122", "Human Anatomy & Physiology II", 3),
        ("MLS", 100, "S2", "HAP-122", "Human Anatomy & Physiology II", 3),
        ("CMH", 100, "S2", "HAP-122", "Human Anatomy & Physiology II", 3),
        ("PA",  100, "S2", "HAP-122", "Human Anatomy & Physiology II", 3),
    ]),
    ("CMS-111", 100, "shared-comm-skills", True, "ALL", [
        ("HIM", 100, "S1", "CMS-111", "Communicative & Academic Skills", 2),
        ("DCE", 100, "S1", "CMS-111", "Communicative & Academic Skills", 2),
        ("HP",  100, "S1", "CMS-111", "Communicative & Academic Skills", 2),
        ("NUT", 100, "S1", "CMS-111", "Communicative & Academic Skills", 2),
        ("MLS", 100, "S1", "CMS-111", "Communicative & Academic Skills", 2),
        ("CMH", 100, "S1", "CMS-111", "Communicative & Academic Skills", 2),
        ("PA",  100, "S1", "CMS-111", "Communicative & Academic Skills", 2),
    ]),
    ("MIP-111", 100, "shared-micro-ipc", True, "ALL", [
        ("DCE", 100, "S2", "MIP-111", "Microbiology & Infection Prevention", 3),
        ("NUT", 100, "S2", "MIP-111", "Microbiology & Food Safety / IPC", 3),
        ("MLS", 100, "S2", "MIP-111", "Basic Microbiology, Staining & IPC", 3),
        ("PA",  100, "S2", "MIP-111", "Microbiology, Parasitology & IPC", 3),
        ("HIM", 100, "S1", "MIP-111", "Infection Prevention & Safety Basics", 2),
    ]),
    ("FED-111", 100, "shared-first-aid", True, "ALL", [
        ("DCE", 100, "S2", "FED-111", "First Aid, BLS & Emergency Mgmt", 2),
        ("HP",  100, "S2", "FED-111", "First Aid & Basic Life Support", 2),
        ("CMH", 100, "S2", "FED-111", "First Aid & Crisis Safety", 2),
        ("PA",  100, "S2", "FED-111", "Basic Life Support & First Aid", 2),
    ]),
    ("NMI-111", 100, "shared-informatics", True, "ALL", [
        ("HIM", 100, "S1", "NMI-111", "Health Informatics Basics", 2),
        ("MLS", 100, "S1", "NMI-111", "Health & Lab Informatics Intro", 2),
        ("DCE", 100, "S1", "NMI-111", "Health Informatics & Data Basics", 2),
    ]),
    ("SOC-111", 100, "shared-sociology", True, "ALL", [
        ("HP",  100, "S1", "SOC-111", "Sociology in Health", 2),
        ("HIM", 100, "S1", "SOC-111", "Sociology in Health", 2),
        ("CMH", 100, "S1", "SOC-111", "Sociology & Community Health", 2),
    ]),
    ("LAW-111", 100, "shared-health-law", True, "ALL", [
        ("HIM", 100, "S1", "LAW-111", "Health Law & Jurisprudence Basics", 2),
        ("PA",  100, "S1", "LAW-111", "Health Law & Jurisprudence Basics", 2),
        ("MLS", 100, "S1", "LAW-111", "Health Law & Biosafety Ethics", 2),
    ]),
    ("TCM-111-P", 100, "shared-therapeutic-comm", True, "ALL", [
        ("CMH", 100, "S2", "TCM-111-P", "Therapeutic Communication & Counselling", 2),
        ("HP",  100, "S2", "TCM-111-P", "Therapeutic Communication & Counselling", 2),
    ]),
    ("BHS-122-P", 100, "shared-behavioral-sci", True, "ALL", [
        ("CMH", 100, "S2", "BHS-122-P", "Behavioral Sciences & Dev. Psychology", 3),
        ("HP",  100, "S1", "BHS-122-P", "Behavioral Sciences & Psychology", 2),
    ]),
    ("NAD-122", 100, "shared-nutrition-basics", True, "ALL", [
        ("NUT", 100, "S1", "NAD-122", "Foundations of Nutrition & Dietetics", 3),
        ("HP",  100, "S2", "NAD-122", "Nutrition & Health Education", 2),
        ("PA",  100, "S2", "NAD-122", "Applied Nutrition & Dietetics", 2),
    ]),
    ("CPA-122", 100, "shared-child-protection", True, "ALL", [
        ("CMH", 100, "S2", "CPA-122", "Child Protection & Safeguarding", 2),
        ("HP",  100, "S2", "CPA-122", "Child Protection & Safeguarding", 2),
    ]),
    # Existing HIM Wave 1 canonical topics reused across Allied Health tracks
    ("BHIM 207", 200, "biostatistics-basic", True, "ALL", [
        ("DCE", 200, "S1", "BIO-207", "Basic Biostatistics", 3),
        ("HP",  200, "S1", "BIO-207", "Basic Biostatistics", 3),
        ("NUT", 200, "S1", "BIO-207", "Basic Biostatistics", 3),
        ("MLS", 200, "S1", "BIO-207", "Basic Biostatistics", 3),
        ("CMH", 200, "S1", "BIO-207", "Basic Biostatistics", 3),
        ("PA",  200, "S1", "BIO-207", "Basic Biostatistics", 3),
    ]),
    ("BCOH 211", 200, "epidemiology-basic", True, "ALL", [
        ("DCE", 200, "S1", "EPI-211", "Principles of Epidemiology", 3),
        ("HP",  200, "S1", "EPI-211", "Basic Epidemiology", 2),
        ("NUT", 200, "S1", "EPI-211", "Basic Epidemiology", 2),
        ("MLS", 200, "S1", "EPI-211", "Epidemiology & Lab Surveillance", 2),
        ("CMH", 200, "S2", "EPI-211", "Epidemiology of Health & Mental Disorders", 2),
        ("PA",  200, "S2", "EPI-211", "Epidemiology & Preventive Medicine", 2),
    ]),
    ("BHIM 211", 200, "medical-terminology", True, "ALL", [
        ("PA",  100, "S1", "MED-211", "Medical Terminology", 2),
        ("MLS", 100, "S1", "MED-211", "Medical Terminology", 2),
        ("DCE", 100, "S1", "MED-211", "Medical Terminology", 2),
    ]),
    ("BHIM 213", 200, "family-health", True, "ALL", [
        ("HP",  200, "S1", "FAM-213", "Family & Reproductive Health", 2),
        ("NUT", 200, "S1", "FAM-213", "Family Health & MCH", 2),
        ("DCE", 200, "S2", "FAM-213", "Family Health & MCH", 2),
    ]),
    ("BCOH 203", 200, "gsl-basic", True, "ALL", [
        ("HP",  200, "S2", "GSL-203", "Basic Sign Language (GSL)", 2),
        ("CMH", 200, "S1", "GSL-203", "Basic Sign Language (GSL)", 2),
    ]),
    # L200 Shared Nursing/Psych/Clinical banks
    ("PTP-211", 200, "shared-pharm-1", True, "ALL", [
        ("PA",  200, "S1", "PTP-211", "Clinical Pharmacology & Therapeutics I", 3),
    ]),
    ("PTP-222", 200, "shared-pharm-2", True, "ALL", [
        ("PA",  200, "S2", "PTP-222", "Clinical Pharmacology & Therapeutics II", 3),
    ]),
    ("PTP-211-P", 200, "shared-psychopharm-1", True, "ALL", [
        ("CMH", 200, "S1", "PTP-211-P", "Psychopharmacology & Therapeutics I", 3),
    ]),
    ("PTP-222-P", 200, "shared-psychopharm-2", True, "ALL", [
        ("CMH", 200, "S2", "PTP-222-P", "Psychopharmacology & Therapeutics II", 3),
    ]),
    ("PSN-222-P", 200, "shared-psych-adult", True, "ALL", [
        ("CMH", 200, "S2", "PSN-222-P", "Adult Psychiatric Disorders", 3),
    ]),
    ("PAD-222-P", 200, "shared-child-psych", True, "ALL", [
        ("CMH", 200, "S2", "PAD-222-P", "Child & Adolescent Mental Health", 3),
    ]),
    ("PHN-222-P", 200, "shared-comm-mental", True, "ALL", [
        ("CMH", 200, "S1", "PHN-222-P", "Community Mental Health Practice", 3),
    ]),
    ("NUR-222-P", 200, "shared-research-biostat", True, "ALL", [
        ("HIM", 200, "S2", "RES-222", "Research Methodology & Biostatistics", 3),
        ("DCE", 200, "S2", "RES-222", "Research Methodology & Biostatistics", 3),
        ("HP",  200, "S2", "RES-222", "Research Methodology & Biostatistics", 3),
        ("NUT", 200, "S2", "RES-222", "Research Methodology & Biostatistics", 3),
        ("MLS", 200, "S2", "RES-222", "Research Methodology & Biostatistics", 3),
        ("CMH", 200, "S2", "RES-222", "Research Methodology & Biostatistics", 3),
        ("PA",  200, "S2", "RES-222", "Research Methodology & Biostatistics", 3),
    ]),
    ("PHN-222-C", 200, "shared-public-health-2", True, "ALL", [
        ("DCE", 200, "S2", "PHN-222", "Public Health & Control Programmes", 3),
        ("HP",  200, "S2", "PHN-222", "Public Health Practice", 2),
        ("NUT", 200, "S2", "PHN-222", "Public Health Nutrition Context", 2),
        ("HIM", 200, "S2", "PHN-222", "Public Health Reporting Context", 2),
    ]),
    # L300 Shared Nursing/Midwifery/Psych banks
    ("MMN-311", 300, "shared-med-3", True, "ALL", [
        ("PA",  300, "S1", "MMN-311", "Internal Medicine Review", 3),
    ]),
    ("SSN-311", 300, "shared-surg-3", True, "ALL", [
        ("PA",  300, "S1", "SSN-311", "General Surgery & Wound Care", 3),
    ]),
    ("OBN-311-M", 300, "shared-obgyn", True, "ALL", [
        ("PA",  300, "S1", "OBN-311", "Obstetrics & Gynaecology Essentials", 3),
    ]),
    ("PAD-322", 300, "shared-paeds-imnci", True, "ALL", [
        ("PA",  300, "S1", "PAD-322", "Paediatrics & IMNCI", 3),
        ("NUT", 300, "S1", "PAD-322", "Paediatric Growth, Nutrition & IMNCI", 2),
    ]),
    ("CBR-322", 300, "shared-cbr", True, "ALL", [
        ("HP",  300, "S1", "CBR-322", "Community-Based Rehabilitation", 2),
        ("PA",  300, "S2", "CBR-322", "Community-Based Rehabilitation", 2),
        ("NUT", 300, "S2", "CBR-322", "Community-Based Rehabilitation", 2),
    ]),
    ("CBR-322-P", 300, "shared-cbr-psych", True, "ALL", [
        ("CMH", 300, "S1", "CBR-322-P", "Community-Based Psychiatric Rehab", 3),
    ]),
    ("CTM-322-P", 300, "shared-trad-mental", True, "ALL", [
        ("CMH", 400, "S2", "CTM-322-P", "Traditional & Faith-Based Healing Interfaces", 2),
    ]),
    ("PHN-322", 300, "shared-public-health-3", True, "ALL", [
        ("HIM", 300, "S1", "PHN-322", "Public Health & Surveillance", 3),
        ("DCE", 300, "S2", "PHN-322", "Public Health Systems & Act 851", 3),
        ("HP",  300, "S2", "PHN-322", "Public Health & Community Action", 3),
        ("PA",  300, "S2", "PHN-322", "Public & Preventive Medicine", 3),
    ]),
    ("PHN-322-P", 300, "shared-mental-act846", True, "ALL", [
        ("CMH", 300, "S2", "PHN-322-P", "Public & Preventive Mental Health (Act 846)", 3),
    ]),
    ("RMS-322-P", 300, "shared-health-mgmt", True, "ALL", [
        ("HIM", 300, "S2", "RMS-322", "Health Service Mgmt & Entrepreneurship", 2),
        ("DCE", 300, "S2", "RMS-322", "Health Service Mgmt & Entrepreneurship", 2),
        ("HP",  300, "S2", "RMS-322", "Health Service Mgmt & Entrepreneurship", 2),
        ("MLS", 300, "S2", "RMS-322", "Health Service Mgmt & Entrepreneurship", 2),
        ("CMH", 300, "S2", "RMS-322", "Health Service Mgmt & Entrepreneurship", 2),
        ("PA",  300, "S2", "RMS-322", "Health Service Mgmt & Entrepreneurship", 2),
    ]),
    ("GHN-322", 300, "shared-gerontology", True, "ALL", [
        ("CMH", 300, "S1", "GHN-322", "Gerontology & Healthy Ageing", 2),
        ("NUT", 300, "S2", "GHN-322", "Geriatric Nutrition & Ageing", 2),
    ]),
]


class Command(BaseCommand):
    help = "Seed full Allied Health L100-L400 S1/S2 courses and map shared N&M/HIM courses cleanly."

    def add_arguments(self, parser):
        parser.add_argument("--dry-run", action="store_true", help="Roll back DB changes after validation.")

    def handle(self, *args, **opts):
        dry_run = opts["dry_run"]
        if dry_run:
            self.stdout.write(self.style.WARNING("DRY RUN — rolling back at end."))

        with transaction.atomic():
            # 1. Track-specific Allied Health Course rows
            created_courses = 0
            updated_courses = 0
            for prog, level, sem, code, title, cat, desc in ALLIED_COURSES:
                _, created = Course.objects.update_or_create(
                    code=code,
                    level=level,
                    defaults={
                        "title": title,
                        "description": desc,
                        "category": cat,
                        "program": prog,
                        "semester": sem,
                        "is_published": True,
                    },
                )
                if created:
                    created_courses += 1
                else:
                    updated_courses += 1

            self.stdout.write(f"Allied Courses: created=+{created_courses}, updated={updated_courses}")

            # 2. CanonicalTopics + TopicQuestions + National InstitutionCourseMaps for shared courses
            topics_touched = 0
            maps_created = 0
            missing_backing = []

            for back_code, back_level, slug, is_shared, scope, targets in SHARED_COURSE_MAPS:
                bc = Course.objects.filter(code=back_code, level=back_level, is_published=True).first()
                if bc is None:
                    bc = Course.objects.filter(code=back_code, is_published=True).first()
                if bc is None:
                    missing_backing.append(f"{back_code}(L{back_level})")
                    continue

                topic, _ = CanonicalTopic.objects.update_or_create(
                    slug=slug,
                    defaults={
                        "title": bc.title,
                        "category": bc.category,
                        "is_shared_foundation": is_shared,
                        "backing_course": bc,
                        "description": bc.description,
                    },
                )
                topics_touched += 1

                q_ids = list(
                    bc.questions.filter(is_published=True, review_status="APPROVED")
                    .values_list("id", flat=True)
                )
                if q_ids:
                    TopicQuestion.objects.bulk_create(
                        [
                            TopicQuestion(
                                topic=topic,
                                question_id=qid,
                                min_tier=CredentialTier.CERT,
                                max_tier=CredentialTier.DOCTORATE,
                                council_scope=scope,
                                weight=1,
                            )
                            for qid in q_ids
                        ],
                        ignore_conflicts=True,
                    )

                for prog, lvl, sem, loc_code, loc_title, credits in targets:
                    icm, m_created = InstitutionCourseMap.objects.update_or_create(
                        institution=None,
                        program=prog,
                        credential_tier=CredentialTier.DEGREE,
                        level=lvl,
                        semester=sem,
                        local_code=loc_code,
                        defaults={
                            "local_title": loc_title,
                            "credits": credits,
                            "is_published": True,
                        },
                    )
                    icm.topics.add(topic)
                    maps_created += int(m_created)

            self.stdout.write(f"Shared topics touched={topics_touched}, new course maps=+{maps_created}")
            if missing_backing:
                self.stdout.write(self.style.WARNING(f"Missing backing courses skipped: {missing_backing}"))

            if dry_run:
                transaction.set_rollback(True)

        self.stdout.write(self.style.SUCCESS(f"seed_allied_curriculum {'DRY RUN' if dry_run else 'COMMITTED'} OK."))
