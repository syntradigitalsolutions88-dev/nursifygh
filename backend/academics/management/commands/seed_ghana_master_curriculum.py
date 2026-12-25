"""Seed deduped master Ghanaian Allied Health & PA curriculum (UCC, KNUST, UDS, UHAS, UG, CoH Yamfo & Kintampo).

Adds missing canonical Course rows across MLS, HIM, DCE, NUT, PA, HP, and CMH (L100-L400, S1 & S2)
using non-colliding canonical codes, cross-maps shared university foundation courses via
CanonicalTopic + InstitutionCourseMap (institution=None) without duplicating existing maps or
backing courses on the same (program, level), and marks fulfilled MissingCourseRequest rows ADDED.

Safe & idempotent: uses update_or_create and supports --dry-run.
"""

from __future__ import annotations

from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import CredentialTier
from academics.models import (
    CanonicalTopic,
    Course,
    InstitutionCourseMap,
    MissingCourseRequest,
    TopicQuestion,
)

# (program, level, semester, code, title, category, description)
MASTER_COURSES = [
    # ── MLS (KNUST MLT + UCC MLS + CoH Yamfo L200 S1 slip) ──────────────
    ("MLS", 100, "S1", "MLS-113", "Cell Structure & Medical Genetics", "MED_LAB", "Cell ultrastructure, organelles, mitosis/meiosis, Mendelian inheritance, and chromosomal disorders."),
    ("MLS", 100, "S1", "MLS-114", "Biological Chemistry I", "MED_LAB", "Water, pH, buffers, amino acids, proteins, carbohydrates, lipids, and enzyme fundamentals."),
    ("MLS", 100, "S1", "MLS-115", "General Physics & Biophysics I", "MED_LAB", "Mechanics, optics, electricity, radiation, and physics principles applied to medical diagnostics."),
    ("MLS", 100, "S1", "MLS-116", "Diversity of Living Organisms (Biology)", "MED_LAB", "Taxonomy, prokaryotic vs eukaryotic life, and foundational biology for health sciences."),
    ("MLS", 100, "S1", "MLS-117", "Algebra & Subsidiary Mathematics", "BIOSTATISTICS", "Logarithms, indices, algebraic equations, dilutions, and quantitative reasoning for lab sciences."),
    ("MLS", 100, "S2", "MLS-123", "Biological Chemistry II", "MED_LAB", "Metabolic pathways, bioenergetics, nucleic acids, vitamins, and hormones."),
    ("MLS", 100, "S2", "MLS-124", "Organic Chemistry & Practicals", "MED_LAB", "Functional groups, stereochemistry, reaction mechanisms, and organic lab analysis."),
    ("MLS", 100, "S2", "MLS-125", "General Physics & Biophysics II", "MED_LAB", "Spectrophotometry, acoustics, fluid dynamics, electronics, and biosensing fundamentals."),
    ("MLS", 100, "S2", "MLS-126", "Basic Cytology & Genetics", "MED_LAB", "Cytological techniques, gene expression, mutation, and clinical genetics basics."),
    ("MLS", 200, "S1", "MLS-214", "Introduction to Molecular Biology", "MED_LAB", "DNA replication, transcription, translation, gene regulation, and PCR/blotting fundamentals."),
    ("MLS", 200, "S1", "MLS-215", "General Pathology", "MED_LAB", "Cell injury, necrosis, inflammation, healing, hemodynamic disorders, and neoplasia."),
    ("MLS", 200, "S1", "MLS-216", "Clinical Immunology I", "MED_LAB", "Innate and adaptive immunity, antigens, antibodies, complement, MHC, and hypersensitivity."),
    ("MLS", 200, "S1", "MLS-217", "Biochemistry II (Intermediary Metabolism)", "MED_LAB", "Glycolysis, Krebs cycle, lipid/protein metabolism, and clinical metabolic defects."),
    ("MLS", 200, "S1", "MLS-218", "Practicum III (Medical Laboratory Attachment)", "MED_LAB", "Supervised diagnostic bench rotation covering pre-analytical, analytical, and QC skills."),
    ("MLS", 200, "S1", "MLS-219", "Human Anatomy II", "ANATOMY", "Regional and systemic gross anatomy supporting clinical pathology, phlebotomy, and histopathology."),
    ("MLS", 200, "S1", "MLS-220", "Human Physiology II", "ANATOMY", "Renal, endocrine, GI, reproductive, and neurophysiology linked to clinical laboratory biomarkers."),
    ("MLS", 200, "S2", "MLS-224", "General Microbiology II", "MED_LAB", "Systematic bacteriology, antimicrobial resistance, sterilization, and culture interpretation."),
    ("MLS", 200, "S2", "MLS-225", "Human Anatomy III (Systemic & Histology)", "ANATOMY", "Microscopic tissue organization and regional anatomy relevant to histopathology and lab diagnostics."),
    ("MLS", 200, "S2", "MLS-226", "Biochemistry III (Clinical & Special Topics)", "MED_LAB", "Enzymology, acid-base balance, molecular endocrinology, and metabolic disease markers."),
    ("MLS", 300, "S1", "MLS-315", "Chemical Pathology I (Theory & Practicals)", "MED_LAB", "Carbohydrate, lipid, protein, and renal function assays with clinical correlation."),
    ("MLS", 300, "S1", "MLS-316", "Immunodiagnostic Techniques", "MED_LAB", "ELISA, immunofluorescence, agglutination, lateral flow, and serologic assay validation."),
    ("MLS", 300, "S1", "MLS-317", "Drug Metabolism & Toxicology", "PHARMACOLOGY", "Biotransformation, pharmacokinetics, heavy metals, poisoning screens, and therapeutic drug monitoring."),
    ("MLS", 300, "S1", "MLS-318", "Vocational Training I (Clinical Lab)", "MED_LAB", "Hospital rotation integrating chemistry, haematology, microbiology, and blood banking."),
    ("MLS", 300, "S2", "MLS-325", "Chemical Pathology II (Theory & Practicals)", "MED_LAB", "Liver function, cardiac biomarkers, electrolytes, blood gases, and endocrine panels."),
    ("MLS", 300, "S2", "MLS-326", "Haematology III & IV (Theory & Practicals)", "MED_LAB", "Haemoglobinopathies, sickle cell, bone marrow disorders, leukaemias, and coagulation workups."),
    ("MLS", 300, "S2", "MLS-327", "Histopathology III (Theory & Practicals)", "MED_LAB", "Tissue processing, microtomy, routine and special staining, and cytopathology screening."),
    ("MLS", 400, "S1", "MLS-415", "Chemical Pathology III (Theory & Practicals)", "MED_LAB", "Tumour markers, paediatric/neonatal chemistry, prenatal screens, and method validation."),
    ("MLS", 400, "S1", "MLS-416", "Haematology V & VI (Theory & Practicals)", "MED_LAB", "Complex anaemias, myeloproliferative neoplasms, flow cytometry, and transfusion reactions."),
    ("MLS", 400, "S1", "MLS-417", "Histopathology IV & V (Theory & Practicals)", "MED_LAB", "Immunohistochemistry, diagnostic cytology, museum techniques, and biopsy reporting workflows."),
    ("MLS", 400, "S1", "MLS-418", "Medical Microbiology V & VI (Theory & Practicals)", "MED_LAB", "Systemic infectious diseases, anaerobic/mycobacterial diagnostics, and outbreak lab confirmation."),
    ("MLS", 400, "S2", "MLS-425", "Vocational Training II & III (Lab Internship)", "MED_LAB", "Capstone hospital laboratory posting, QA audits, SOP review, and diagnostic case logs."),

    # ── HIM (UCC DHIM + UDS BSc HIM + CoH Yamfo BHIM) ────────────────────
    ("HIM", 100, "S1", "HIM-112", "Introduction to Computing", "HEALTH_IT", "Computer hardware, operating systems, productivity suites, and file security in healthcare."),
    ("HIM", 100, "S1", "HIM-113", "Health Systems & Ghana Healthcare Structure", "HEALTH_INFO", "MOH, GHS, CHAG, NHIS, teaching/district hospitals, and CHPS organization."),
    ("HIM", 100, "S2", "HIM-124", "Medical Terminology for Health Information", "MED_TERMS", "Roots, prefixes, suffixes, body-system vocabulary, and standard medical abbreviations."),
    ("HIM", 100, "S2", "HIM-125", "Information Systems for Health Information Management", "HEALTH_IT", "Components of HIM systems, patient registration workflows, and data life cycle."),
    ("HIM", 100, "S2", "HIM-126", "Principles of Management", "HEALTH_INFO", "Planning, organizing, staffing, leading, controlling, and management theories in health units."),
    ("HIM", 100, "S2", "HIM-127", "Introduction to Medical Statistics", "BIOSTATISTICS", "Data types, NOIR scales, summary tables, central tendency, dispersion, and rates."),
    ("HIM", 200, "S1", "HIM-216", "Basic Biochemistry for HIM", "MED_LAB", "Biomolecules, enzymes, clinical chemistry markers, lab test interpretation, and medical coding relevance."),
    ("HIM", 200, "S1", "HIM-217", "Data Structures & Information Management", "HEALTH_IT", "Structured data storage, indexing, arrays, trees, and health data retrieval."),
    ("HIM", 200, "S1", "HIM-218", "Data Quality Assessment & Improvement", "BIOSTATISTICS", "DQ dimensions, validation rules, discrepancy resolution, and DHIMS2 audit protocols."),
    ("HIM", 200, "S1", "HIM-219", "Principles of Healthcare Financing", "HEALTH_INFO", "Health insurance models, NHIS funding, capitation, DRG, and user-fee analysis."),
    ("HIM", 200, "S1", "HIM-220", "Programming & Software Development I", "HEALTH_IT", "Programming logic, variables, control flow, and scripting fundamentals for health data."),
    ("HIM", 200, "S2", "HIM-225", "System Analysis & Design", "HEALTH_IT", "SDLC, requirements gathering, DFDs, UML, prototyping, and health workflow redesign."),
    ("HIM", 200, "S2", "HIM-226", "Database Structures & Management", "HEALTH_IT", "ER modelling, relational schemas, normalization, integrity constraints, and backups."),
    ("HIM", 200, "S2", "HIM-227", "Data Communications & Networks in Healthcare", "HEALTH_IT", "LAN/WAN, TCP/IP, wireless clinic networks, firewalls, and uptime troubleshooting."),
    ("HIM", 200, "S2", "HIM-228", "Pathophysiology for Health Information", "ANATOMY", "Disease mechanisms across organ systems to support accurate clinical coding and records review."),
    ("HIM", 200, "S2", "HIM-229", "Programming & Software Development II", "HEALTH_IT", "Object-oriented concepts, data processing, forms, APIs, and applied health software."),
    ("HIM", 200, "S2", "HIM-230", "Introduction to Quality & Patient Safety", "ETHICS", "Patient safety indicators, incident reporting, medical error prevention, and accreditation."),
    ("HIM", 200, "S2", "HIM-231", "Entrepreneurship & Management Skills", "HEALTH_INFO", "Business planning, innovation, leadership, ethics, and health startup fundamentals."),
    ("HIM", 300, "S1", "HIM-314", "Medical Records Management I", "HEALTH_INFO", "Admission/discharge records, forms design, retention schedules, and medico-legal filing."),
    ("HIM", 300, "S1", "HIM-315", "Healthcare Systems Implementation & Integration", "HEALTH_IT", "Change management, training, go-live readiness, and interoperability integration."),
    ("HIM", 300, "S1", "HIM-316", "Human Resource Management in Healthcare", "HEALTH_INFO", "Recruitment, appraisal, scheduling, labour laws, and team motivation in records departments."),
    ("HIM", 300, "S1", "HIM-317", "Special Topics in Health Information", "HEALTH_INFO", "Emerging digital health trends, AI triage, telemedicine records, and policy shifts."),
    ("HIM", 300, "S1", "HIM-318", "Healthcare Billing, Coding & Reimbursement", "MED_TERMS", "Revenue cycle management, claims submission, G-DRG, and rejection audit workflows."),
    ("HIM", 300, "S1", "HIM-319", "Research Methods I", "RESEARCH", "Problem statements, literature review, study designs, sampling, and ethics clearance."),
    ("HIM", 300, "S2", "HIM-325", "Medical Records Management II", "HEALTH_INFO", "Specialty registries (cancer, trauma, HIV), archiving, microfilming, and electronic migration."),
    ("HIM", 300, "S2", "HIM-326", "Electronic Health Records (EHR)", "HEALTH_IT", "EHR modules, clinical decision support, patient portals, privacy controls, and LHIMS."),
    ("HIM", 300, "S2", "HIM-327", "Data Warehousing & Mining", "HEALTH_IT", "ETL pipelines, star schemas, BI dashboards, Power BI/SQL analytics, and pattern discovery."),
    ("HIM", 300, "S2", "HIM-328", "Research Methods II (Data Analysis)", "RESEARCH", "SPSS/Excel/R analysis, tables, hypothesis tests, interpretation, and report writing."),
    ("HIM", 400, "S1", "HIM-415", "Information Security & Compliance", "HEALTH_IT", "ISO 27001, Ghana Data Protection Act 843, encryption, IAM, and breach response."),
    ("HIM", 400, "S1", "HIM-416", "Project Management in Health IT", "HEALTH_INFO", "Scope, WBS, scheduling, risk registers, budgeting, and agile/waterfall delivery."),
    ("HIM", 400, "S1", "HIM-417", "Medical Records Management III", "HEALTH_INFO", "Enterprise records governance, legal discovery, subpoenas, and accreditation audits."),
    ("HIM", 400, "S1", "HIM-418", "Web Technology for Healthcare", "HEALTH_IT", "HTML/CSS/JS, web APIs, health portals, accessibility, and cloud deployment basics."),
    ("HIM", 400, "S1", "HIM-419", "HIM Professional Internship", "HEALTH_INFO", "Extended health records and health analytics placement with supervisor evaluation."),
    ("HIM", 400, "S2", "HIM-425", "Leadership & Management in Healthcare Technology", "HEALTH_INFO", "IT governance, vendor management, digital transformation, and executive communication."),
    ("HIM", 400, "S2", "HIM-426", "Health Information Management Seminar", "HEALTH_INFO", "Capstone policy briefings, journal critiques, and national health data presentations."),
    ("HIM", 400, "S2", "HIM-427", "Group Processes, Team Building & Leadership", "HEALTH_INFO", "Team dynamics, conflict resolution, negotiation, and multidisciplinary collaboration."),
    ("HIM", 400, "S2", "HIM-428", "Personal & Professional Development", "ETHICS", "Career planning, CV/portfolio ethics, CPD licensing, and professional conduct."),

    # ── DCE (Handwritten sheet L100-L200 S1 + verified public domains) ──
    # (HAP-111/122 and MIP-111 are already mapped; Basic Sign Language uses GH-BCOH203 map)
    ("DCE", 100, "S1", "DCE-113", "Behavioural Science", "HEALTH_PROMO", "Human behaviour, perception, motivation, attitude change, and social determinants in health."),
    ("DCE", 100, "S1", "DCE-114", "Health Sociology", "COMMUNITY", "Culture, family structure, health beliefs, stigma, illness behaviour, and Ghanaian society."),
    ("DCE", 100, "S1", "DCE-115", "Environmental Health Science", "COMMUNITY", "Water quality, air/soil pollution, waste management, housing, and occupational hazards."),
    ("DCE", 100, "S1", "DCE-116", "Computer Studies & Applications Software", "HEALTH_IT", "Office suites, spreadsheets, data entry, presentations, and basic digital tools for field work."),
    ("DCE", 100, "S1", "DCE-117", "African Studies", "ETHICS", "Ghanaian and African history, governance, cultural heritage, and development context."),
    ("DCE", 100, "S2", "DCE-122", "Public Health Surveillance", "EPIDEMIOLOGY", "Passive, active, sentinel, and syndromic surveillance, case definitions, and reporting flows."),
    ("DCE", 100, "S2", "DCE-123", "Basic Medicine", "CLINICAL_MED", "Foundational clinical presentation, history, common tropical conditions, and referral thresholds."),
    ("DCE", 100, "S2", "DCE-124", "Medical Laboratory Techniques", "MED_LAB", "Specimen handling, RDTs, blood smears, stool/urine microscopy, and biosafety for disease control."),
    ("DCE", 100, "S2", "DCE-125", "Introduction to Healthcare System", "HEALTH_INFO", "Health system building blocks, Ghana MOH/GHS tiers, CHPS, and health financing basics."),
    ("DCE", 100, "S2", "DCE-126", "Introduction to Biochemistry", "MED_LAB", "Carbohydrates, proteins, lipids, enzymes, and biochemical tests relevant to public health."),
    ("DCE", 200, "S1", "DCE-213", "Basic Statistics", "BIOSTATISTICS", "Descriptive stats, frequency distributions, mean/median/mode, variance, SD, and graphing."),
    ("DCE", 200, "S1", "DCE-214", "Principles of Disease Control", "EPIDEMIOLOGY", "Iceberg theory, eradication vs elimination, herd immunity, prevention levels, and outbreak control."),
    ("DCE", 200, "S1", "DCE-215", "Information Literacy Skills", "RESEARCH", "Searching academic databases, evaluating sources, citation styles, and avoiding plagiarism."),
    ("DCE", 200, "S1", "DCE-216", "Demography", "BIOSTATISTICS", "Fertility, mortality, migration, population pyramids, life tables, and vital statistics."),
    ("DCE", 200, "S1", "DCE-218", "Pharmacology (Disease Control)", "PHARMACOLOGY", "Antimicrobials, antimalarials, vaccines, antifungals, resistance, and adverse event reporting."),
    ("DCE", 200, "S1", "DCE-219", "Basic Immunology", "MED_LAB", "Innate/adaptive response, antibodies, vaccines, herd protection, and hypersensitivity."),
    ("DCE", 200, "S2", "DCE-223", "Community Participatory Health & Entry", "COMMUNITY", "Community entry protocols, durbars, PRA tools, stakeholder mapping, and CBSVs."),
    ("DCE", 300, "S1", "DCE-315", "Nutrition in Public Health", "NUTRITION", "Malnutrition surveillance, micronutrient supplementation, IYCF, and emergency nutrition."),
    ("DCE", 300, "S1", "DCE-316", "Health Promotion & Education in Disease Control", "HEALTH_PROMO", "Risk communication, SBCC campaigns, community mobilization, and IEC design."),
    ("DCE", 300, "S2", "DCE-324", "Environmental Health & Sanitation Engineering", "COMMUNITY", "Vector habitats, sanitary inspection, food safety regulation, and waste treatment systems."),

    # ── NUT (UCC DND + UHAS BDTS + UG Dietetics) ─────────────────────────
    ("NUT", 100, "S1", "NUT-113", "Socio-Cultural Aspects of Food", "NUTRITION", "Cultural beliefs, food taboos, dietary patterns, and food security in Ghanaian communities."),
    ("NUT", 100, "S1", "NUT-114", "Introduction to Probability & Statistics", "BIOSTATISTICS", "Probability rules, sampling, descriptive statistics, and graphs for nutrition studies."),
    ("NUT", 100, "S1", "NUT-115", "Human Growth & Development I", "NUTRITION", "Prenatal, infant, and child growth standards, milestones, and developmental nutrition."),
    ("NUT", 100, "S2", "NUT-123", "Nutrition & Dietetics Standards and Guidelines", "NUTRITION", "WHO/GHS dietary guidelines, RDAs, food composition tables, and clinical standards."),
    ("NUT", 100, "S2", "NUT-124", "Introduction to Professional Practice", "ETHICS", "Scope of dietetics/nutrition practice, AHPC registration, ethics, and interdisciplinary care."),
    ("NUT", 100, "S2", "NUT-125", "Clinical Practices I", "NUTRITION", "Introductory hospital kitchen, nutrition clinic observation, and anthropometric skills."),
    ("NUT", 200, "S1", "NUT-213", "Food Chemistry", "NUTRITION", "Water activity, carbohydrates, lipids, proteins, pigments, additives, and spoilage chemistry."),
    ("NUT", 200, "S1", "NUT-214", "Meal Planning", "NUTRITION", "Menu cycles, portion exchanges, cost control, and balanced diets across income groups."),
    ("NUT", 200, "S1", "NUT-215", "Nutritional Immunology", "NUTRITION", "Micronutrients, protein-energy malnutrition, gut immunity, and infection-nutrition cycle."),
    ("NUT", 200, "S1", "NUT-216", "Basic Pharmacology in Dietetics", "PHARMACOLOGY", "Drug classes, pharmacokinetics, and clinically significant food-drug interactions."),
    ("NUT", 200, "S1", "NUT-217", "Quantity Food Purchasing, Production & Service", "NUTRITION", "Procurement, storage, batch cooking, HACCP, and hospital tray distribution."),
    ("NUT", 200, "S1", "NUT-218", "Human Growth & Development II", "NUTRITION", "Adolescent, adult, maternal, and geriatric physiological and nutritional transitions."),
    ("NUT", 200, "S2", "NUT-223", "Food Microbiology & Safety", "NUTRITION", "Foodborne pathogens, toxins, spoilage microbes, preservation, and FDA hygiene standards."),
    ("NUT", 200, "S2", "NUT-224", "Food Analysis & Product Development", "NUTRITION", "Proximate analysis, fortification testing, sensory evaluation, and local food innovation."),
    ("NUT", 200, "S2", "NUT-225", "Clinical Reasoning & Decision Making in Dietetics", "NUTRITION", "Nutrition Care Process (NCP): ADIME assessment, diagnosis, intervention, and monitoring."),
    ("NUT", 200, "S2", "NUT-226", "General Pathology (Nutrition Focus)", "ANATOMY", "Pathologic mechanisms linking inflammation, metabolic injury, and chronic diet-related disease."),
    ("NUT", 200, "S2", "NUT-227", "Clinical Practice II", "NUTRITION", "Supervised outpatient clinic shadowing, dietary recalls, and growth monitoring."),
    ("NUT", 300, "S1", "NUT-315", "Diet and Disease I", "NUTRITION", "Pathophysiology and dietary management of GI, hepatic, biliary, and malabsorption disorders."),
    ("NUT", 300, "S1", "NUT-316", "Nutrition & Human Metabolism", "NUTRITION", "Energy expenditure, hormonal regulation, starvation, obesity, and metabolic integration."),
    ("NUT", 300, "S1", "NUT-317", "Food Processing, Quality & Preservation", "NUTRITION", "Thermal/non-thermal processing, drying, fermentation, packaging, and shelf-life QC."),
    ("NUT", 300, "S1", "NUT-318", "Nutrition in Exercise Physiology & Sports", "NUTRITION", "Fuel systems, hydration, ergogenic aids, recovery nutrition, and athletic performance."),
    ("NUT", 300, "S1", "NUT-319", "Clinical Practice III", "NUTRITION", "Inpatient therapeutic diet rotation, NCP documentation, and ward rounds."),
    ("NUT", 300, "S2", "NUT-325", "Diet and Disease II", "NUTRITION", "Renal, cardiovascular, diabetes, pulmonary, and oncology medical nutrition therapy."),
    ("NUT", 300, "S2", "NUT-326", "Nutritional Pharmacology", "PHARMACOLOGY", "Enteral drug compatibility, nutrient depletion by medications, and herbal supplements."),
    ("NUT", 300, "S2", "NUT-327", "Ethics & Law in Dietetics Practice", "ETHICS", "Informed consent, confidentiality, Act 857, FDA food regulations, and professional liability."),
    ("NUT", 300, "S2", "NUT-328", "Clinical Practice IV", "NUTRITION", "Specialized clinical placement in maternity, paediatrics, renal, and diabetic clinics."),
    ("NUT", 400, "S1", "NUT-415", "Diet and Disease III & IV", "NUTRITION", "Critical care, burns, trauma, HIV/TB, sepsis, and complex multi-morbidity dietetics."),
    ("NUT", 400, "S1", "NUT-416", "Therapeutic Diet Formulations", "NUTRITION", "Blenderized tube feeds, F-75/F-100, RUTF, renal/diabetic recipes, and nutrient profiling."),
    ("NUT", 400, "S1", "NUT-417", "Nutritional Epidemiology", "EPIDEMIOLOGY", "Dietary survey designs, FFQs, confounding, bias, and diet-chronic disease associations."),
    ("NUT", 400, "S1", "NUT-418", "Nutrition & Genetics (Nutrigenomics)", "NUTRITION", "Gene-nutrient interactions, inborn errors of metabolism, and personalized nutrition."),
    ("NUT", 400, "S1", "NUT-419", "Food Systems Management", "NUTRITION", "Supply chains, agricultural policy, school feeding, sustainability, and institutional budgets."),
    ("NUT", 400, "S2", "NUT-425", "Community Nutrition II", "NUTRITION", "Programme design, SBCC, anaemia control, Vitamin A/IFA, and district nutrition plans."),
    ("NUT", 400, "S2", "NUT-426", "Applied Health Services Management (Nutrition)", "HEALTH_INFO", "Department leadership, staffing, quality improvement, and NHIS/clinic operations."),
    ("NUT", 400, "S2", "NUT-427", "Special Topics in Nutrition & Dietetics", "NUTRITION", "Emerging evidence, food policy debates, and journal-club appraisal."),
    ("NUT", 400, "S2", "NUT-428", "Dietetic Clinical Practicum / Attachment", "NUTRITION", "Capstone clinical & community dietetics posting with competency sign-offs."),

    # ── PA (UCC DPAS full L100-400 + Pentecost Univ) ─────────────────────
    # (PTP-211/222, EPI-211, and GH-BHIM213 Family Health are mapped cleanly without duplicating)
    ("PA", 100, "S1", "PA-112", "Clinical Anatomy I", "ANATOMY", "Gross anatomy of thorax, upper limb, abdomen, and clinical surface landmarks."),
    ("PA", 100, "S1", "PA-113", "Human Physiology I", "ANATOMY", "Cell physiology, nerve/muscle, blood, cardiovascular, and respiratory physiology."),
    ("PA", 100, "S1", "PA-114", "Basic Nursing I", "FUNDAMENTALS", "Vital signs, patient hygiene, asepsis, positioning, and foundational bedside care."),
    ("PA", 100, "S1", "PA-115", "History of Medicine, Healthcare Ethics & Law", "ETHICS", "Medical history, MDC Ghana regulation, bioethics, informed consent, and jurisprudence."),
    ("PA", 100, "S1", "PA-116", "Medical Sociology I", "COMMUNITY", "Social determinants, culture, illness roles, doctor-patient relationships, and Ghana society."),
    ("PA", 100, "S2", "PA-122", "Biochemistry II", "CLINICAL_MED", "Metabolism, clinical enzymology, acid-base, nutrition biochemistry, and metabolic disease."),
    ("PA", 100, "S2", "PA-123", "Clinical Anatomy II", "ANATOMY", "Pelvis, lower limb, head, neck, neuroanatomy, and clinical correlates."),
    ("PA", 100, "S2", "PA-124", "Human Physiology II", "ANATOMY", "Renal, GI, endocrine, reproductive, and central nervous system physiology."),
    ("PA", 100, "S2", "PA-125", "Basic Nursing II", "FUNDAMENTALS", "Injections, wound care, catheterization, IV cannulation, and basic emergency procedures."),
    ("PA", 100, "S2", "PA-126", "Physician Assistant Practical I (COBES)", "CLINICAL_MED", "Early clinical skills lab, vitals, nursing procedures, and community orientation."),
    ("PA", 200, "S1", "PA-214", "Clinical Microbiology I", "MED_LAB", "Medical bacteriology, mycology, virology, IPC, and diagnostic lab requests."),
    ("PA", 200, "S1", "PA-215", "Clinical Methods I", "CLINICAL_MED", "Structured history taking, SOAP notes, general survey, and system examination."),
    ("PA", 200, "S1", "PA-216", "Nutrition & Dietetics (Clinical)", "NUTRITION", "Clinical nutritional assessment, malnutrition, micronutrient deficiency, and therapeutic diets."),
    ("PA", 200, "S1", "PA-217", "Psychology for Clinical Practice", "MENTAL", "Learning, cognition, stress, coping, personality, and therapeutic communication."),
    ("PA", 200, "S1", "PA-218", "Community & Public Health I", "COMMUNITY", "Primary health care, CHPS, immunization, sanitation, and maternal-child public health."),
    ("PA", 200, "S2", "PA-222", "Pathology II (Systemic)", "CLINICAL_MED", "Cardiovascular, respiratory, GI, renal, endocrine, CNS, and haematologic pathology."),
    ("PA", 200, "S2", "PA-224", "Clinical Microbiology II", "MED_LAB", "Medical parasitology, tropical infections, malaria, helminths, and antimicrobial stewardship."),
    ("PA", 200, "S2", "PA-225", "Clinical Methods II", "CLINICAL_MED", "Differential diagnosis, clinical reasoning, case presentation, and procedure basics."),
    ("PA", 200, "S2", "PA-227", "Community & Public Health II", "COMMUNITY", "Health education, occupational health, disaster preparedness, and district health systems."),
    ("PA", 200, "S2", "PA-228", "Physician Assistant Practical II (COBES)", "CLINICAL_MED", "Supervised history/physical exam posting and community health diagnosis."),
    ("PA", 300, "S1", "PA-312", "Obstetrics & Gynaecology I", "MATERNAL", "ANC, normal labour, obstetric emergencies, contraception, STIs, and gynaecologic disorders."),
    ("PA", 300, "S1", "PA-313", "Paediatric & Child Health I", "MATERNAL", "Neonatology, IMCI, childhood infections, immunization, and growth/nutrition emergencies."),
    ("PA", 300, "S1", "PA-314", "General Surgery I", "MED_SURG", "Surgical principles, shock, fluids, wound healing, acute abdomen, and trauma."),
    ("PA", 300, "S1", "PA-315", "Laboratory Techniques & Skills", "MED_LAB", "Bedside labs, malaria RDT/microscopy, Hb, urinalysis, stool RE, and result interpretation."),
    ("PA", 300, "S1", "PA-316", "Health Systems Management & Administration I", "HEALTH_INFO", "Leadership, resource planning, facility supervision, and Ghana health policy."),
    ("PA", 300, "S2", "PA-324", "Obstetrics & Gynaecology II", "MATERNAL", "High-risk pregnancy, PPH, eclampsia, abortion care, gynae oncology, and referral."),
    ("PA", 300, "S2", "PA-325", "Paediatric & Child Health II", "MATERNAL", "Paediatric cardiology, neurology, nephrology, haematology, and sickle cell care."),
    ("PA", 300, "S2", "PA-326", "General Surgery II", "MED_SURG", "Hernias, urology, orthopaedics, burns, breast/thyroid masses, and peri-operative care."),
    ("PA", 300, "S2", "PA-327", "Health Promotion & Social Marketing", "HEALTH_PROMO", "Behaviour change, clinic counselling, community campaigns, and NCD prevention."),
    ("PA", 300, "S2", "PA-328", "Quality Assurance in Clinical Care", "ETHICS", "Clinical audits, morbidity/mortality reviews, SOPs, and patient safety standards."),
    ("PA", 300, "S2", "PA-329", "Health Systems Management & Administration II", "HEALTH_INFO", "Logistics, drug supply chain, NHIS management, HR, and DHIMS2 reporting."),
    ("PA", 300, "S2", "PA-330", "Physician Assistant Practical III (COBES)", "CLINICAL_MED", "Clinical ward rotations across medicine, surgery, paediatrics, and obstetrics."),
    ("PA", 400, "S1", "PA-415", "Internal Medicine Clerkship", "CLINICAL_MED", "Supervised adult inpatient/OPD clerkship, clerking, orders, and case defences."),
    ("PA", 400, "S1", "PA-416", "Paediatric & Child Health Clerkship", "MATERNAL", "Supervised paediatric ward, NICU, emergency, and immunization clinic rotation."),
    ("PA", 400, "S1", "PA-417", "General Surgery Clerkship", "MED_SURG", "Surgical wards, theatre observation, dressing clinics, and emergency trauma care."),
    ("PA", 400, "S1", "PA-418", "Obstetrics & Gynaecology Clerkship", "MATERNAL", "Labour ward, partograph monitoring, ANC/PNC, and gynaecology clinic clerkship."),
    ("PA", 400, "S1", "PA-419", "Psychiatry Clerkship", "MENTAL", "Mental status exam, acute psychosis, depression, substance use, and Act 846 care."),
    ("PA", 400, "S2", "PA-425", "Emergency Medicine Clerkship", "CLINICAL_MED", "A&E triage, ACLS/BLS, resuscitation, toxicology, and stabilization before referral."),
    ("PA", 400, "S2", "PA-426", "Preceptorship / Primary Care Clerkship", "CLINICAL_MED", "District hospital / health centre longitudinal primary care preceptorship."),
    ("PA", 400, "S2", "PA-427", "ENT Clerkship", "CLINICAL_MED", "Otitis, sinusitis, epistaxis, airway foreign bodies, tonsillitis, and hearing loss."),
    ("PA", 400, "S2", "PA-428", "Ophthalmology Clerkship", "CLINICAL_MED", "Red eye, glaucoma, cataract, trachoma, refractive screening, and eye trauma."),
    ("PA", 400, "S2", "PA-429", "Oral Health Clerkship", "CLINICAL_MED", "Dental caries, abscesses, oral manifestations of systemic disease, and referrals."),
    ("PA", 400, "S2", "PA-430", "Medical Imaging Clerkship", "CLINICAL_MED", "CXR, abdominal X-ray, ultrasound, CT basics, and radiology request ethics."),

    # ── HP (CoH Kintampo / Ghana SBCC / PHS verified modules) ────────────
    ("HP", 100, "S1", "HP-112", "Culture, Social Norms & Health Behaviour", "HEALTH_PROMO", "Cultural beliefs, norms, gender dynamics, and socio-ecological influences on health."),
    ("HP", 100, "S2", "HP-123", "Health Education & Learning Theories", "HEALTH_PROMO", "Adult learning, HBM, TPB, stages of change, and participatory teaching methods."),
    ("HP", 200, "S1", "HP-212", "Community Health Needs Assessment", "HEALTH_PROMO", "Situational analysis, KAP surveys, stakeholder prioritization, and problem trees."),
    ("HP", 200, "S1", "HP-213", "Maternal, Child & Immunization Promotion (FANC / EPI)", "MATERNAL", "Demand generation for ANC, skilled delivery, EPI, malaria IPTp, and family planning."),
    ("HP", 200, "S1", "HP-214", "Basic Medicine", "CLINICAL", "Foundational clinical medicine, common tropical conditions, vital sign interpretation, and referral criteria for health promotion officers."),
    ("HP", 200, "S1", "HP-215", "Primary Health Care", "COMMUNITY", "Alma-Ata & Astana declarations, Ghana CHPS compound model, essential health packages, and community participation."),
    ("HP", 200, "S1", "HP-216", "Team Building and Communication", "HEALTH_PROMO", "Interprofessional health team dynamics, conflict resolution, active listening, and organizational communication."),
    ("HP", 200, "S2", "HP-223", "Patient Education, Counselling & Wellness Desks", "HEALTH_PROMO", "Hospital wellness centres, lifestyle screening, and chronic disease self-care coaching."),
    ("HP", 200, "S2", "HP-224", "Healthy Public Policies & SDGs", "ETHICS", "Ottawa Charter, health-in-all-policies, tobacco/alcohol law, and SDG 3 targets."),
    ("HP", 300, "S1", "HP-313", "Healthy Lifestyle, Dietary Counselling & Growth Monitoring", "NUTRITION", "Physical activity, balanced diets, under-five growth promotion, and NCD prevention."),
    ("HP", 300, "S1", "HP-314", "Advocacy & Social Mobilization", "HEALTH_PROMO", "Coalition building, policy briefs, media advocacy, and community ownership."),
    ("HP", 300, "S1", "HP-315", "Spoken French I (Health Communication)", "HEALTH_PROMO", "Functional medical French greetings, history phrases, and clinic directions."),
    ("HP", 300, "S2", "HP-325", "Spoken French II (Clinical Interviews)", "HEALTH_PROMO", "Patient counselling, symptom vocabulary, and cross-border West African care in French."),
    ("HP", 400, "S1", "HP-415", "Operational Research, Data Collation & Reporting", "RESEARCH", "Implementation research, DHIMS2 health promotion indicators, and donor/district reporting."),

    # ── CMH (Kintampo Rural Health Training School + UCC verified L400) ──
    ("CMH", 100, "S1", "CMH-112", "History of Psychiatry in Ghana", "MENTAL", "Evolution of psychiatric care, traditional healing, psychiatric hospitals, and Act 846."),
    ("CMH", 100, "S2", "CMH-122", "Introduction to Community Mental Health", "MENTAL", "Community psychiatry model, task-shifting, CMHO scope, and primary care integration."),
    ("CMH", 200, "S1", "CMH-213", "Psychopharmacology: Medications & Adverse Effects", "PHARMACOLOGY", "Antipsychotics, antidepressants, mood stabilizers, EPS, NMS, and monitoring."),
    ("CMH", 200, "S1", "CMH-214", "Psychiatric Presentations in Physical Illness", "MENTAL", "Delirium, HIV/malaria/endocrine psychosis, epilepsy, and organic differential diagnosis."),
    ("CMH", 200, "S2", "CMH-222", "Counselling & Helping Skills in Mental Health", "MENTAL", "Active listening, empathy, CBT basics, problem-solving therapy, and confidentiality."),
    ("CMH", 200, "S2", "CMH-223", "Child & Adolescent Mental Health Care", "MENTAL", "ADHD, autism, conduct disorder, school mental health, trauma, and abuse safeguarding."),
    ("CMH", 200, "S2", "CMH-224", "Dual Diagnosis (Mental Illness & Substance Use)", "MENTAL", "Co-occurring psychosis/mood and alcohol/cannabis/opioid disorders, integrated care."),
    ("CMH", 300, "S1", "CMH-314", "Psychotherapies & Psychosocial Treatments", "MENTAL", "CBT, IPT, group therapy, family psychoeducation, and culturally adapted interventions."),
    ("CMH", 300, "S1", "CMH-315", "Adherence Management & Continuity of Care", "MENTAL", "Depot clinics, home visits, relapse prevention plans, and defaulter tracing."),
    ("CMH", 300, "S1", "CMH-316", "Recovery & Rehabilitation in Mental Health", "MENTAL", "Vocational rehab, peer support, stigma reduction, and community reintegration."),
    ("CMH", 300, "S2", "CMH-325", "Multi-Agency Teamwork & Referral Networks", "MENTAL", "Liaising with police, social welfare, faith healers, courts, and district hospitals."),
    ("CMH", 300, "S2", "CMH-326", "Intellectual Disability & Vulnerable Populations", "MENTAL", "Neurodevelopmental care, caregiver support, and Ghana Persons with Disability Act 715."),
    ("CMH", 400, "S1", "CMH-415", "Clinical Audit & Evidence-Based Psychiatry", "RESEARCH", "Service audits, outcome measures, mhGAP fidelity checks, and literature appraisal."),
]

# Cross-programme shared course mappings (deduped against existing seed_allied_curriculum maps & direct rows):
# (backing_code, backing_level, topic_slug, is_shared_foundation, council_scope, targets)
# targets = list of (program, level, semester, local_code, local_title, credits)
MASTER_SHARED_MAPS = [
    # Basic Sign Language (CoH Yamfo BCOH 203 -> HP & CMH already have GSL-203)
    ("BCOH 203", 200, "master-sign-lang", True, "ALL", [
        ("MLS", 200, "S1", "GH-BCOH203", "Basic Sign Language", 2),
        ("DCE", 200, "S1", "GH-BCOH203", "Basic Sign Language", 2),
        ("NUT", 200, "S1", "GH-BCOH203", "Basic Sign Language", 2),
        ("PA",  200, "S1", "GH-BCOH203", "Basic Sign Language", 2),
    ]),
    # Critical Thinking & Practical Reasoning (BHIM 205 -> HIM already has HIM-123 & BHIM 205)
    ("BHIM 205", 200, "master-critical-thinking", True, "ALL", [
        ("MLS", 200, "S1", "GH-BHIM205", "Critical Thinking & Practical Reasoning", 2),
        ("DCE", 200, "S1", "GH-BHIM205", "Critical Thinking & Practical Reasoning", 2),
        ("HP",  200, "S1", "GH-BHIM205", "Critical Thinking & Practical Reasoning", 2),
        ("NUT", 200, "S2", "GH-BHIM205", "Critical Thinking & Practical Reasoning", 2),
        ("CMH", 200, "S1", "GH-BHIM205", "Critical Thinking & Practical Reasoning", 2),
        ("PA",  200, "S2", "GH-BHIM205", "Critical Thinking & Practical Reasoning", 2),
    ]),
    # Medical Terminology (BHIM 211 -> MLS, DCE, PA already have MED-211 in L100 S1)
    ("BHIM 211", 200, "master-med-terms", True, "ALL", [
        ("HP",  200, "S1", "GH-BHIM211", "Medical Terminology", 2),
        ("NUT", 200, "S1", "GH-BHIM211", "Medical Terminology", 2),
        ("CMH", 200, "S1", "GH-BHIM211", "Medical Terminology", 2),
    ]),
    # Family Health (BHIM 213 -> DCE, HP, NUT already have FAM-213)
    ("BHIM 213", 200, "master-family-health", True, "ALL", [
        ("CMH", 200, "S1", "GH-BHIM213", "Family Health", 2),
        ("PA",  300, "S1", "GH-BHIM213", "Family Health", 2),
    ]),
    # Biochemistry II (HIM already has direct HIM-216; NUT has NUT-121; PA has PA-122)
    ("MLS-217", 200, "master-biochem-2", True, "ALL", [
        ("DCE", 200, "S1", "GH-BCH201", "Biochemistry II", 2),
    ]),
    # Intro Biochemistry I (DCE has direct DCE-126; NUT has NUT-111; PA has PA-111)
    ("NUT-111", 100, "master-biochem-1", True, "ALL", [
        ("HIM", 100, "S2", "GH-BCH101", "Introduction to Biochemistry", 2),
        ("MLS", 100, "S1", "GH-BCH101", "Biochemistry I", 3),
    ]),
    # Molecular Biology (MLS has direct MLS-214)
    ("MLS-214", 200, "master-mol-bio", True, "ALL", [
        ("DCE", 200, "S1", "GH-MOL201", "Introduction to Molecular Biology", 2),
        ("NUT", 200, "S1", "GH-MOL201", "Introduction to Molecular Biology", 2),
        ("PA",  200, "S1", "GH-MOL201", "Molecular Biology Basics", 2),
    ]),
    # General Pathology (MLS has MLS-215; HIM has HIM-228; NUT has NUT-226; PA has PA-211)
    ("MLS-215", 200, "master-gen-path", True, "ALL", [
        ("DCE", 200, "S1", "GH-PAT201", "General Pathology", 2),
    ]),
    # Clinical Immunology I (MLS has MLS-216; DCE has DCE-219)
    ("MLS-216", 200, "master-clin-immuno", True, "ALL", [
        ("NUT", 200, "S1", "GH-IMM201", "Nutritional / Basic Immunology I", 2),
        ("PA",  200, "S1", "GH-IMM201", "Clinical Immunology I", 2),
        ("HIM", 200, "S1", "GH-IMM201", "Immunology Basics", 2),
        ("HP",  200, "S1", "GH-IMM201", "Immunology", 2),
    ]),
    # Behavioural Science (DCE has DCE-113; HP & CMH already have BHS-122-P)
    ("DCE-113", 100, "master-behavioural-sci", True, "ALL", [
        ("MLS", 200, "S1", "GH-BEH203", "Behavioural Science", 2),
        ("HIM", 100, "S1", "GH-BEH103", "Behavioural Science", 2),
        ("NUT", 100, "S1", "GH-BEH103", "Behavioural Science", 2),
        ("PA",  100, "S1", "GH-BEH103", "Behavioural Science", 2),
    ]),
    # Health / Medical Sociology (DCE has DCE-114; HIM, HP, CMH have SOC-111; PA has PA-116)
    ("DCE-114", 100, "master-health-soc", True, "ALL", [
        ("MLS", 100, "S1", "GH-SOC101", "Health / Medical Sociology", 2),
        ("NUT", 100, "S1", "GH-SOC101", "Medical Sociology", 2),
        ("HP",  200, "S1", "GH-SOC201", "Health Sociology", 2),
    ]),
    # Computer Studies & Appreciation (DCE has DCE-116; HIM has HIM-112 & HIM-122)
    ("DCE-116", 100, "master-comp-studies", True, "ALL", [
        ("MLS", 100, "S1", "GH-CMP101", "Computer Studies & Appreciation", 2),
        ("HP",  100, "S1", "GH-CMP101", "Computer Studies & Applications", 2),
        ("NUT", 100, "S1", "GH-CMP101", "Information Technology / Computer Studies", 2),
        ("CMH", 100, "S1", "GH-CMP101", "Computer Studies & Applications", 2),
        ("PA",  100, "S1", "GH-CMP101", "Introduction to Computing", 2),
    ]),
    # African Studies (DCE has DCE-117)
    ("DCE-117", 100, "master-african-studies", True, "ALL", [
        ("HIM", 100, "S1", "GH-AFS101", "African Studies", 2),
        ("MLS", 100, "S1", "GH-AFS101", "African Studies", 2),
        ("HP",  100, "S1", "GH-AFS101", "African Studies", 2),
        ("NUT", 100, "S2", "GH-AFS101", "African Studies", 2),
        ("CMH", 100, "S1", "GH-AFS101", "African Studies", 2),
        ("PA",  100, "S1", "GH-AFS101", "African Studies", 2),
    ]),
    # Information Literacy Skills (DCE has DCE-215)
    ("DCE-215", 200, "master-info-literacy", True, "ALL", [
        ("HIM", 100, "S1", "GH-ILT101", "Information Literacy Skills", 1),
        ("MLS", 100, "S1", "GH-ILT101", "Information Literacy Skills", 1),
        ("HP",  100, "S1", "GH-ILT101", "Information Literacy Skills", 1),
        ("NUT", 100, "S1", "GH-ILT101", "Information Literacy Skills", 1),
        ("CMH", 100, "S1", "GH-ILT101", "Information Literacy Skills", 1),
        ("PA",  100, "S1", "GH-ILT101", "Information Literacy Skills", 2),
    ]),
    # Demography & Vital Statistics (DCE has DCE-216)
    ("DCE-216", 200, "master-demography", True, "ALL", [
        ("HIM", 200, "S1", "GH-DEM201", "Demography & Vital Statistics", 2),
        ("HP",  200, "S1", "GH-DEM201", "Demography & Population Health", 2),
        ("NUT", 200, "S1", "GH-DEM201", "Demography", 2),
        ("CMH", 200, "S1", "GH-DEM201", "Demography & Population Health", 2),
    ]),
    # Basic Statistics (DCE has DCE-213; NUT has NUT-114; HIM has HIM-127)
    ("DCE-213", 200, "master-basic-stats", True, "ALL", [
        ("MLS", 100, "S1", "GH-STA101", "Statistical Methods / Basic Statistics", 2),
        ("HP",  200, "S1", "GH-STA201", "Basic Statistics", 2),
        ("CMH", 200, "S1", "GH-STA201", "Basic Statistics", 2),
    ]),
    # Healthcare System in Ghana (DCE has DCE-125; HIM has HIM-113)
    ("DCE-125", 100, "master-healthcare-sys", True, "ALL", [
        ("MLS", 100, "S2", "GH-HCS101", "Healthcare System in Ghana", 2),
        ("HP",  100, "S2", "GH-HCS101", "Healthcare System in Ghana", 2),
        ("NUT", 200, "S1", "GH-HCS101", "Healthcare System in Ghana", 2),
        ("CMH", 100, "S2", "GH-HCS101", "Healthcare System in Ghana", 2),
        ("PA",  100, "S2", "GH-HCS101", "Healthcare System in Ghana", 2),
    ]),
    # Anatomy & Physiology II at L200 (MLS uses direct MLS-219 & MLS-220; PA uses PA-112/113/123/124)
    ("HAP-122", 100, "master-hap-2-l200", True, "ALL", [
        ("HIM", 200, "S1", "GH-HAP201", "Anatomy & Physiology II", 3),
        ("NUT", 200, "S1", "GH-HAP201", "Basic Anatomy & Physiology II", 3),
    ]),
    # Pharmacology (DCE has DCE-218; NUT has NUT-216; CMH has PTP-211-P/CMH-213; PA has PTP-211/PTP-222)
    ("PTP-211", 200, "master-pharmacology", True, "ALL", [
        ("MLS", 200, "S1", "GH-PHM201", "Pharmacology I", 2),
        ("HIM", 200, "S2", "GH-PHM201", "Pharmacology Basics", 2),
        ("HP",  200, "S1", "GH-PHM201", "Pharmacology", 2),
    ]),
    # Research Methods I & II (HIM hosts HIM-319 & HIM-328)
    ("HIM-319", 300, "master-research-1", True, "ALL", [
        ("MLS", 300, "S1", "GH-RES301", "Research Methods I", 3),
        ("DCE", 300, "S1", "GH-RES301", "Research Methods I", 3),
        ("HP",  300, "S1", "GH-RES301", "Research Methods I", 3),
        ("NUT", 300, "S1", "GH-RES301", "Research Methods I", 3),
        ("CMH", 300, "S1", "GH-RES301", "Research Methods I", 3),
        ("PA",  300, "S1", "GH-RES301", "Research Methods I", 3),
    ]),
    ("HIM-328", 300, "master-research-2", True, "ALL", [
        ("MLS", 300, "S2", "GH-RES302", "Research Methods II", 3),
        ("DCE", 300, "S2", "GH-RES302", "Research Methods II", 3),
        ("HP",  300, "S2", "GH-RES302", "Research Methods II", 3),
        ("NUT", 300, "S2", "GH-RES302", "Research Methods II", 3),
        ("CMH", 300, "S2", "GH-RES302", "Research Methods II", 3),
        ("PA",  300, "S2", "GH-RES302", "Research Methods II", 3),
    ]),
    # Disease Control (DCE hosts DCE-111)
    ("DCE-111", 100, "master-disease-control", True, "ALL", [
        ("HP",  200, "S1", "GH-DSC201", "Disease Control", 3),
    ]),
    # Basic Sign Language (HIM hosts BCOH 203)
    ("BCOH 203", 200, "master-sign-language", True, "ALL", [
        ("HP",  200, "S1", "GH-SGL201", "Sign Language", 2),
    ]),
    # Spoken French I & II (HP hosts HP-315 & HP-325)
    ("HP-315", 300, "master-french-1", True, "ALL", [
        ("HIM", 300, "S2", "GH-FRN301", "Spoken French I", 2),
        ("MLS", 300, "S1", "GH-FRN301", "Spoken French I", 2),
        ("PA",  300, "S1", "GH-FRN301", "Spoken French I", 2),
    ]),
    ("HP-325", 300, "master-french-2", True, "ALL", [
        ("HIM", 400, "S1", "GH-FRN401", "Spoken French II", 2),
        ("PA",  300, "S2", "GH-FRN302", "Spoken French II", 2),
    ]),
    # Entrepreneurship & Management (HIM hosts HIM-231)
    ("HIM-231", 200, "master-entrepreneurship", True, "ALL", [
        ("MLS", 300, "S2", "GH-ENT301", "Entrepreneurship & Management", 2),
        ("DCE", 200, "S2", "GH-ENT201", "Management & Entrepreneurial Skills", 2),
        ("HP",  300, "S1", "GH-ENT301", "Entrepreneurship & Health Innovation", 2),
        ("NUT", 300, "S2", "GH-ENT301", "Introduction to Entrepreneurship", 1),
        ("CMH", 300, "S2", "GH-ENT301", "Entrepreneurship & Leadership", 2),
        ("PA",  200, "S2", "GH-ENT201", "Management & Entrepreneurial Skills", 2),
    ]),
]


class Command(BaseCommand):
    help = "Seed deduped master Ghanaian university curriculum (UCC/KNUST/UDS/UHAS/UG/CoH) for Allied Health & PA."

    def add_arguments(self, parser):
        parser.add_argument(
            "--dry-run",
            action="store_true",
            help="Run inside a transaction and roll back at the end to verify safely.",
        )

    def handle(self, *args, **opts):
        dry_run = opts["dry_run"]

        # 1. Static safety checks: no duplicate (code, level), no two maps sharing backing course on same (prog, level)
        seen_courses = set()
        for prog, level, sem, code, title, cat, desc in MASTER_COURSES:
            key = (code, level)
            if key in seen_courses:
                raise ValueError(f"Duplicate MASTER_COURSES entry for {key}")
            seen_courses.add(key)

        seen_prog_lvl_backing = set()
        for back_code, back_level, slug, is_shared, scope, targets in MASTER_SHARED_MAPS:
            for prog, lvl, sem, loc_code, loc_title, credits in targets:
                bk = (prog, lvl, back_code)
                if bk in seen_prog_lvl_backing:
                    raise ValueError(
                        f"Duplicate backing course {back_code} mapped twice to {prog} L{lvl} "
                        f"(_allied_course_payloads would drop one!)"
                    )
                seen_prog_lvl_backing.add(bk)

        if dry_run:
            self.stdout.write(self.style.WARNING("DRY RUN — rolling back at end."))

        with transaction.atomic():
            created_c = 0
            updated_c = 0
            for prog, level, sem, code, title, cat, desc in MASTER_COURSES:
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
                    created_c += 1
                else:
                    updated_c += 1

            self.stdout.write(f"Master Courses: created=+{created_c}, updated={updated_c}")

            topics_touched = 0
            maps_created = 0
            missing_backing = []

            for back_code, back_level, slug, is_shared, scope, targets in MASTER_SHARED_MAPS:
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
                raise RuntimeError(f"Missing backing courses: {missing_backing}")

            reqs_closed = MissingCourseRequest.objects.filter(
                program="HIM",
                level=200,
                course_title__iexact="Basic Biochemistry for HIM",
                status="OPEN",
            ).update(status="ADDED")
            self.stdout.write(f"MissingCourseRequests marked ADDED: {reqs_closed}")

            self.stdout.write("\nPost-seed totals (Allied Health & PA):")
            for p in ["HIM", "MLS", "DCE", "NUT", "HP", "CMH", "PA"]:
                cnt = Course.objects.filter(program=p, is_published=True).count()
                mcnt = InstitutionCourseMap.objects.filter(program=p, is_published=True).count()
                self.stdout.write(f"  {p:4s}: {cnt:3d} direct courses | {mcnt:3d} shared maps")

            if dry_run:
                transaction.set_rollback(True)

        self.stdout.write(
            self.style.SUCCESS(f"seed_ghana_master_curriculum {'DRY RUN' if dry_run else 'COMMITTED'} OK.")
        )
