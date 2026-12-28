import OralVivaExaminer from "../components/OralVivaExaminer"
import { useEffect, useRef, useState, useMemo } from "react"
import { Link, useSearchParams } from "react-router-dom"
import ReactMarkdown from "react-markdown"
import AppShell from "../components/shell/AppShell"
import Badge from "../components/ui/Badge"
import Button from "../components/ui/Button"
import api from "../api/client"
import { exportAsDocx, exportAsPdf, exportAsPptx } from "../utils/documentExport"

import { useAuth } from "../contexts/AuthContext"
import { getRegulatoryCouncilCode, isAlliedHealthProgram, getProgramShortCode } from "../types/api"
type DepartmentId = "RGN" | "RM" | "RPN" | "CHN" | "NAC" | "NAP" | "HIM" | "DCE" | "HP" | "NUT" | "MLS" | "CMH" | "PA"

interface DepartmentTool {
    id: string
    label: string
    hint: string
    promptPrefix: string
}

interface DepartmentConfig {
    id: DepartmentId
    shortName: string
    fullName: string
    badgeText: string
    bannerGradient: string
    accentBorder: string
    accentBg: string
    accentText: string
    tagline: string
    placeholder: string
    tools: DepartmentTool[]
    sampleQuestions: string[]
}

interface TutorMessage {
    id: string
    role: "user" | "tutor"
    content: string
    imageUrl?: string
    framework?: string
    deptBadge?: string
    topicHint?: string
    isLimitReached?: boolean
}

interface SavedPearl {
    id: string
    department: string
    title: string
    content: string
    savedAt: string
}

interface AttachedDocPayload {
    name: string
    ext: string
    base64: string
}

const EXECUTIVE_TOOLS: DepartmentTool[] = [
    {
        id: "exec-all",
        label: "All-Purpose Genius Mode",
        hint: "Ask anything-coding, business, academics, life, or strategy",
        promptPrefix: "",
    },
    {
        id: "exec-code",
        label: "Full-Stack Code & Debug",
        hint: "Python, Django, React, TypeScript, SQL & Git Bash fixes",
        promptPrefix:
            "Act as my Principal Full-Stack Software Architect (Python, Django, React, TypeScript, PostgreSQL, Git Bash). Solve this cleanly with complete, production-ready code and exact commands:\n",
    },
    {
        id: "exec-biz",
        label: "Syntra & NursifyGH Growth",
        hint: "WhatsApp/TikTok copy, proposals, pricing & client replies",
        promptPrefix:
            "Act as my Business & Marketing Strategist for Syntra Digital Solutions and NursifyGH in Ghana. Create sharp, high-converting copy and actionable strategy for:\n",
    },
    {
        id: "exec-him",
        label: "HIM, Biostat & Research",
        hint: "Epidemiology, biostatistics, SPSS/Excel/SQL & academic writing",
        promptPrefix:
            "Act as a Senior Health Information Management (HIM) & Biostatistics Research Advisor. Provide a thorough, well-structured analysis and step-by-step solution for:\n",
    },
    {
        id: "exec-nmc",
        label: "N&MC Exam & Slide Builder",
        hint: "Generate bulk N&MC MCQs, OSCE checklists & lecture outlines",
        promptPrefix:
            "Act as a Ghanaian Nursing & Midwifery Council (N&MC) Curriculum & Assessment Architect. Generate thorough, exam-standard questions/content with clear rationales for:\n",
    },
    {
        id: "exec-ahpc",
        label: "AHPC & PA Exam Builder",
        hint: "Generate AHPC CBE 4-option MCQs, MDC PA vignettes & lab/data rubrics",
        promptPrefix:
            "Act as a Ghanaian Health Professions Assessment Architect (AHPC Ghana Act 857 Part One for HIM/DCE/HP/NUT/MLS/CMH, or MDC Ghana Part Two for Physician Assistantship). Generate thorough, single-best-answer exam questions or rubrics with clear rationales (never bedside nursing care plans) for:\n",
    },
]

const EXECUTIVE_STARTERS = [
    "Write a high-converting WhatsApp Status & TikTok promo for NursifyGH and Syntra Digital Solutions",
    "Help me design and debug a new Django + React feature step by step",
    "Solve a Biostatistics / Epidemiology calculation or explain a study design for my HIM exams",
    "Generate 5 N&MC licensure MCQs with full rationales on Obstetric Emergencies",
    "Generate 5 AHPC CBE-style single-best-answer MCQs for HIM Level 200 on Biostatistics & DHIMS2",
]

const DEPARTMENTS: Record<DepartmentId, DepartmentConfig> = {
    RGN: {
        id: "RGN",
        shortName: "RGN",
        fullName: "General Nursing",
        badgeText: "RGN • Medical-Surgical & General Care",
        bannerGradient: "from-[#064e3b] via-[#065f46] to-[#0f766e]",
        accentBorder: "border-emerald-700",
        accentBg: "bg-emerald-50",
        accentText: "text-emerald-900",
        tagline: "Talk through ward cases, med-surg pathophysiology, NANDA care plans, IV calculations & N&MC exam prep.",
        placeholder: "Say hello, share what you're struggling with, or ask any RGN question...",
        tools: [
            {
                id: "rgn-medsurg",
                label: "Med-Surg ABCDE Breakdown",
                hint: "Pathophysiology, red flags & bedside priorities",
                promptPrefix: "As an RGN General Nursing clinical tutor in Ghana, give a structured pathophysiology and ABCDE bedside priority breakdown for:",
            },
            {
                id: "rgn-ncp",
                label: "NANDA Care Plan",
                hint: "PES diagnosis, SMART goals & rationales",
                promptPrefix: "Build a complete RGN NANDA-I nursing care plan (Assessment cues, PES diagnosis, SMART goals, and interventions with rationales) for:",
            },
            {
                id: "rgn-pharma",
                label: "Drug & IV Calculation",
                hint: "Mechanism, ward dosing, toxicity & drip rate",
                promptPrefix: "Provide an RGN pharmacology & dosage safety guide (mechanism, reconstitution/drip calculation, monitoring & antidote) for:",
            },
            {
                id: "rgn-drill",
                label: "RGN Licensure Drill (3 MCQs)",
                hint: "Application & analysis exam questions",
                promptPrefix: "Create 3 Ghanaian N&MC RGN licensure-style multiple-choice questions (A-D) with correct answers and clinical rationales on:",
            },
        ],
        sampleQuestions: [
            "Acute decompensated heart failure & furosemide nursing priorities",
            "Diabetic ketoacidosis (DKA) step-by-step fluid & insulin management",
            "Blood transfusion reaction signs & immediate ward actions",
            "Calculate IV flow rate: 1,000 mL Normal Saline over 8 hours (20 gtt/mL)",
        ],
    },
    RM: {
        id: "RM",
        shortName: "RM",
        fullName: "Midwifery",
        badgeText: "RM • Obstetric, Maternal & Neonatal Care",
        bannerGradient: "from-[#881337] via-[#9f1239] to-[#be185d]",
        accentBorder: "border-rose-700",
        accentBg: "bg-rose-50",
        accentText: "text-rose-900",
        tagline: "Discuss obstetric emergencies, partograph interpretation, MgSO4 & PPH protocols, and newborn care.",
        placeholder: "Say hello, share a labour ward question, or ask any Midwifery topic...",
        tools: [
            {
                id: "rm-emergency",
                label: "Obstetric Emergency Protocol",
                hint: "PPH, eclampsia & maternal stabilization",
                promptPrefix: "As a Ghanaian Midwifery (RM) tutor, outline the urgent obstetric emergency protocol, clinical signs, and life-saving midwifery actions for:",
            },
            {
                id: "rm-partograph",
                label: "Labour & Partograph Guide",
                hint: "Cervical dilatation, alert/action lines & fetal wellbeing",
                promptPrefix: "Explain the midwifery labour assessment, partograph interpretation (alert vs action lines), and fetal heart monitoring for:",
            },
            {
                id: "rm-neonatal",
                label: "Newborn & Postnatal Care",
                hint: "APGAR, Helping Babies Breathe & puerperium",
                promptPrefix: "Give a structured midwifery neonatal/postnatal assessment and care guide aligned with Ghana GHS/N&MC standards for:",
            },
            {
                id: "rm-drill",
                label: "RM Licensure Drill (3 MCQs)",
                hint: "Obstetric & midwifery board questions",
                promptPrefix: "Create 3 Ghanaian N&MC Registered Midwifery (RM) licensure-style MCQs (A-D) with answers and rationales on:",
            },
        ],
        sampleQuestions: [
            "Magnesium sulfate toxicity signs & calcium gluconate antidote protocol",
            "Postpartum haemorrhage (PPH) 4 Ts assessment & immediate management",
            "Partograph alert line vs action line interpretation in active labour",
            "Essential newborn care & neonatal resuscitation first golden minute",
        ],
    },
    RPN: {
        id: "RPN",
        shortName: "RPN",
        fullName: "Mental Health",
        badgeText: "RPN • Psychiatric & Mental Health Nursing",
        bannerGradient: "from-[#312e81] via-[#3730a3] to-[#4338ca]",
        accentBorder: "border-indigo-700",
        accentBg: "bg-indigo-50",
        accentText: "text-indigo-900",
        tagline: "Explore Mental Status Exams (MSE), psychopharmacology, therapeutic communication & Mental Health Act 846.",
        placeholder: "Say hello, talk through a psychiatric case, or ask any RPN question...",
        tools: [
            {
                id: "rpn-mse",
                label: "Mental Status Exam (MSE)",
                hint: "Appearance, speech, mood/affect, thought & insight",
                promptPrefix: "As a Registered Mental Health Nursing (RPN) tutor in Ghana, structure a comprehensive Mental Status Examination (MSE) and risk assessment for:",
            },
            {
                id: "rpn-psychopharm",
                label: "Psychopharmacology Safety",
                hint: "Antipsychotics, EPS, NMS, lithium & mood stabilizers",
                promptPrefix: "Provide an RPN psychopharmacology guide covering mechanism, therapeutic monitoring, extrapyramidal/neuroleptic malignant signs, and patient teaching for:",
            },
            {
                id: "rpn-comm",
                label: "Therapeutic Communication & Act 846",
                hint: "De-escalation, involuntary admission & patient rights",
                promptPrefix: "Explain therapeutic communication techniques, de-escalation, and Ghana Mental Health Act 2012 (Act 846) legal/ethical safeguards for:",
            },
            {
                id: "rpn-drill",
                label: "RPN Licensure Drill (3 MCQs)",
                hint: "Psychiatric clinical judgment questions",
                promptPrefix: "Create 3 Ghanaian N&MC Registered Mental Health Nursing (RPN) licensure-style MCQs (A-D) with rationales on:",
            },
        ],
        sampleQuestions: [
            "Neuroleptic Malignant Syndrome (NMS) vs Extrapyramidal Side Effects (EPS)",
            "Components of a complete Mental Status Examination (MSE)",
            "Ghana Mental Health Act 2012 (Act 846) voluntary vs involuntary admission",
            "Therapeutic communication & safety priorities for an acutely suicidal patient",
        ],
    },
    CHN: {
        id: "CHN",
        shortName: "CHN",
        fullName: "Community Health",
        badgeText: "CHN • Public Health, EPI & Epidemiology",
        bannerGradient: "from-[#115e59] via-[#0f766e] to-[#0284c7]",
        accentBorder: "border-teal-700",
        accentBg: "bg-teal-50",
        accentText: "text-teal-900",
        tagline: "Work through Ghana EPI cold chain, CHPS home visits, IDSR outbreak response & biostatistics.",
        placeholder: "Say hello, share a public health topic, or ask any CHN question...",
        tools: [
            {
                id: "chn-epi",
                label: "EPI & Cold Chain Guide",
                hint: "Ghana immunization schedule, VVM & +2°C to +8°C",
                promptPrefix: "As a Community Health Nursing (CHN) tutor in Ghana, explain the Ghana EPI schedule, cold chain (+2°C to +8°C), VVM stages, and contraindications for:",
            },
            {
                id: "chn-idsr",
                label: "Outbreak & Home Visit Plan",
                hint: "IDSR surveillance, CHPS outreach & contact tracing",
                promptPrefix: "Outline the CHN community diagnosis, IDSR outbreak investigation, and CHPS home-visit priorities for:",
            },
            {
                id: "chn-biostat",
                label: "Epidemiology & Biostat Calc",
                hint: "Incidence, prevalence, attack rate & health indicators",
                promptPrefix: "Explain the epidemiological concept or biostatistics calculation step by step with a Ghanaian public health example for:",
            },
            {
                id: "chn-drill",
                label: "CHN Licensure Drill (3 MCQs)",
                hint: "Public health & RCH exam questions",
                promptPrefix: "Create 3 Ghanaian N&MC Community Health Nursing (CHN) licensure-style MCQs (A-D) with rationales on:",
            },
        ],
        sampleQuestions: [
            "Ghana EPI cold chain management (+2°C to +8°C) & Vaccine Vial Monitor (VVM)",
            "Incidence vs. prevalence, attack rate & maternal mortality ratio formulas",
            "IDSR cholera outbreak response at a sub-district CHPS compound",
            "Home-visit priorities & DOTS contact tracing for pulmonary tuberculosis",
        ],
    },
    NAC: {
        id: "NAC",
        shortName: "NAC",
        fullName: "Clinical Assistant",
        badgeText: "NAC • Bedside Clinical Assistance & Ward Care",
        bannerGradient: "from-[#1e3a8a] via-[#1d4ed8] to-[#0369a1]",
        accentBorder: "border-blue-700",
        accentBg: "bg-blue-50",
        accentText: "text-blue-900",
        tagline: "Practice vital signs, early warning signs, aseptic wound dressing & ward practical checklists.",
        placeholder: "Say hello, share what you're practicing on the ward, or ask any NAC question...",
        tools: [
            {
                id: "nac-osce",
                label: "NAC Practical Checklist",
                hint: "Equipment, IPC, numbered steps & safety alerts",
                promptPrefix: "As a Nurse Assistant Clinical (NAC) tutor in Ghana, give a step-by-step ward practical checklist (equipment, IPC, numbered procedure, and reporting signs) for:",
            },
            {
                id: "nac-vitals",
                label: "Vitals & Early Warning Signs",
                hint: "Normal ranges, abnormal triggers & when to escalate",
                promptPrefix: "Explain the NAC bedside monitoring parameters, normal vs abnormal vital sign thresholds, and immediate escalation rules for:",
            },
            {
                id: "nac-ipc",
                label: "IPC & Wound Care Safety",
                hint: "Sterile technique, waste segregation & pressure ulcer care",
                promptPrefix: "Provide a clear NAC infection prevention, colour-coded waste segregation, and bedside nursing care guide for:",
            },
            {
                id: "nac-drill",
                label: "NAC Exam Drill (3 MCQs)",
                hint: "N&MC NAC licensure practice questions",
                promptPrefix: "Create 3 Ghanaian N&MC Nurse Assistant Clinical (NAC) exam-style MCQs (A-D) with clear rationales on:",
            },
        ],
        sampleQuestions: [
            "Step-by-step aseptic wound dressing checklist & critical safety stops",
            "Adult vital signs normal ranges & red-flag values requiring immediate report",
            "Prevention of pressure ulcers (bedsores) in an immobile ward patient",
            "Ghana GHS colour-coded hospital waste segregation & sharps safety",
        ],
    },
    HIM: {
        id: "HIM",
        shortName: "HIM",
        fullName: "Health Information Management",
        badgeText: "HIM • Health Records, Coding & Biostats",
        bannerGradient: "from-[#0f766e] via-[#0d9488] to-[#0284c7]",
        accentBorder: "border-teal-700",
        accentBg: "bg-teal-700",
        accentText: "text-teal-800",
        tagline: "Health Information Management (HIM) Study & Practicum Coach — Ask about LHIMS/DHIMS2 workflows, ICD-10 coding, hospital KPIs, biostatistics, epidemiology, or research methodology.",
        placeholder: "Ask a HIM, ICD-10, DHIMS2, biostatistics, or research question...",
        tools: [
            {
                id: "him-kpi",
                label: "Hospital KPI & Coding Helper",
                hint: "BOR, ALOS, ICD-10 rules & health records standards",
                promptPrefix: "As a Ghanaian Health Information Management (HIM) tutor, explain the formula, standard, or health records/ICD-10 principle for:",
            },
            {
                id: "him-biostat",
                label: "Biostats & Epi Breakdown",
                hint: "Sampling, Cochran/Yamane, rates & study designs",
                promptPrefix: "Walk step-by-step through the biostatistics or epidemiology concept, formula, and interpretation for:",
            },
            {
                id: "him-drill",
                label: "HIM Exam Drill (3 MCQs)",
                hint: "Multiple-choice questions with rationales",
                promptPrefix: "Create 3 tertiary Health Information Management (HIM) exam-style MCQs (A-D) with clear rationales on:",
            },
        ],
        sampleQuestions: [
            "Calculate Bed Occupancy Rate, Average Length of Stay, and Bed Turnover Interval",
            "ICD-10 coding rules for primary diagnosis, comorbidities, and external causes",
            "Cochran vs Yamane sample size formulas and systematic sampling interval k = N/n",
        ],
    },
    DCE: {
        id: "DCE",
        shortName: "DCE",
        fullName: "Disease Control & Epidemiology",
        badgeText: "DCE • Surveillance, IDSR & Outbreak Control",
        bannerGradient: "from-[#065f46] via-[#047857] to-[#0f766e]",
        accentBorder: "border-emerald-700",
        accentBg: "bg-emerald-700",
        accentText: "text-emerald-800",
        tagline: "Disease Control & Epidemiology (DCE) Coach — Practice IDSR surveillance, outbreak investigation, vector/sanitation control, EPI cold chain, and field epidemiology.",
        placeholder: "Ask about IDSR, outbreak investigation, cold chain, or field epidemiology...",
        tools: [
            {
                id: "dce-idsr",
                label: "IDSR & Outbreak Steps",
                hint: "Case definitions, line-listing & epidemic curve",
                promptPrefix: "As a Ghanaian Disease Control & Epidemiology (DCE) tutor, explain the field surveillance and control response for:",
            },
            {
                id: "dce-drill",
                label: "DCE Exam Drill (3 MCQs)",
                hint: "Epidemiology & disease control MCQs",
                promptPrefix: "Create 3 Disease Control & Epidemiology (DCE) exam-style MCQs (A-D) with clear rationales on:",
            },
        ],
        sampleQuestions: [
            "10 steps of an outbreak investigation in a Ghanaian district",
            "Vaccine cold-chain monitoring (+2°C to +8°C) and shake test",
            "Attack rate, case fatality rate, and incidence vs prevalence",
        ],
    },
    HP: {
        id: "HP",
        shortName: "HP",
        fullName: "Health Promotion",
        badgeText: "HP • SBCC, Outreach & Behavioural Change",
        bannerGradient: "from-[#115e59] via-[#0d9488] to-[#059669]",
        accentBorder: "border-teal-700",
        accentBg: "bg-teal-700",
        accentText: "text-teal-800",
        tagline: "Health Promotion (HP) Coach — Develop SBCC/BCC messages, community outreach plans, health education talks, and KAP survey items.",
        placeholder: "Ask about health promotion models, SBCC campaigns, or community outreach...",
        tools: [
            {
                id: "hp-sbcc",
                label: "SBCC Message Builder",
                hint: "Audience segmentation, channels & key takeaways",
                promptPrefix: "As a Health Promotion tutor in Ghana, structure a practical community outreach and SBCC plan for:",
            },
            {
                id: "hp-drill",
                label: "HP Exam Drill (3 MCQs)",
                hint: "Health promotion & behavioural theory MCQs",
                promptPrefix: "Create 3 Health Promotion exam-style MCQs (A-D) with clear rationales on:",
            },
        ],
        sampleQuestions: [
            "Health Belief Model and stages of behaviour change in community outreach",
            "Designing culturally appropriate malaria/hygiene messages for rural communities",
            "Planning and evaluating a school health promotion campaign",
        ],
    },
    NUT: {
        id: "NUT",
        shortName: "NUT",
        fullName: "Nutrition & Dietetics",
        badgeText: "NUT • Anthropometry, CMAM & Clinical Nutrition",
        bannerGradient: "from-[#14532d] via-[#15803d] to-[#0f766e]",
        accentBorder: "border-green-700",
        accentBg: "bg-green-700",
        accentText: "text-green-800",
        tagline: "Nutrition & Dietetics Coach — Review MUAC/BMI/BMR calculations, CMAM/SAM protocols, IYCF counselling, and therapeutic nutrition.",
        placeholder: "Ask about MUAC, CMAM, IYCF, macronutrients, or therapeutic dietetics...",
        tools: [
            {
                id: "nut-cmam",
                label: "CMAM & IYCF Guide",
                hint: "SAM screening, RUTF/F-75/F-100 & feeding counsel",
                promptPrefix: "As a Nutrition & Dietetics tutor in Ghana, explain the nutritional assessment and management protocol for:",
            },
            {
                id: "nut-drill",
                label: "Nutrition Exam Drill (3 MCQs)",
                hint: "Clinical & community nutrition MCQs",
                promptPrefix: "Create 3 Nutrition & Dietetics exam-style MCQs (A-D) with clear rationales on:",
            },
        ],
        sampleQuestions: [
            "MUAC cut-offs, bilateral pitting oedema, and OTP vs inpatient SAM criteria",
            "Mifflin-St Jeor BMR and protein/energy targets in clinical nutrition",
            "Infant and Young Child Feeding (IYCF) complementary feeding principles",
        ],
    },
    MLS: {
        id: "MLS",
        shortName: "MLS",
        fullName: "Medical Laboratory Science",
        badgeText: "MLS • Haematology, Parasitology, QC & Chemistry",
        bannerGradient: "from-[#0f766e] via-[#0369a1] to-[#1d4ed8]",
        accentBorder: "border-sky-700",
        accentBg: "bg-sky-700",
        accentText: "text-sky-800",
        tagline: "Medical Laboratory Science (MLS) Coach — Work through phlebotomy order of draw, malaria microscopy/RDT, haematology indices, IQC/Westgard rules, and dilutions.",
        placeholder: "Ask a haematology, parasitology, clinical chemistry, or lab QC question...",
        tools: [
            {
                id: "mls-qc",
                label: "Lab QC & Indices Helper",
                hint: "MCV/MCH/MCHC, dilutions & Westgard rules",
                promptPrefix: "As a Medical Laboratory Science (MLS) tutor in Ghana, explain the laboratory principle, calculation, and quality check for:",
            },
            {
                id: "mls-drill",
                label: "MLS Exam Drill (3 MCQs)",
                hint: "Diagnostic & laboratory science MCQs",
                promptPrefix: "Create 3 Medical Laboratory Science exam-style MCQs (A-D) with clear rationales on:",
            },
        ],
        sampleQuestions: [
            "Calculating MCV, MCH, and MCHC and interpreting anaemia patterns",
            "Serial dilutions, C1V1 = C2V2, and internal quality control rules",
            "Order of draw in phlebotomy and specimen rejection criteria",
        ],
    },
    CMH: {
        id: "CMH",
        shortName: "CMH",
        fullName: "Community Mental Health",
        badgeText: "CMH • MSE, Screening & Community Psychiatry",
        bannerGradient: "from-[#134e4a] via-[#0f766e] to-[#047857]",
        accentBorder: "border-teal-700",
        accentBg: "bg-teal-700",
        accentText: "text-teal-800",
        tagline: "Community Mental Health (CMH) Coach — Practice Mental Status Examination (MSE), PHQ-9/GAD-7/AUDIT-C screening, safety planning, and community care.",
        placeholder: "Ask about MSE domains, screening tools, crisis safety, or community mental health...",
        tools: [
            {
                id: "cmh-mse",
                label: "MSE & Risk Formulation",
                hint: "Structured MSE domains, screening & safety plan",
                promptPrefix: "As a Community Mental Health tutor in Ghana, structure a clear assessment and community management guide for:",
            },
            {
                id: "cmh-drill",
                label: "CMH Exam Drill (3 MCQs)",
                hint: "Community mental health MCQs",
                promptPrefix: "Create 3 Community Mental Health exam-style MCQs (A-D) with clear rationales on:",
            },
        ],
        sampleQuestions: [
            "10 components of the Mental Status Examination (MSE) with clinical examples",
            "Assessing suicide risk and building a collaborative safety plan",
            "Community reintegration and family psychoeducation in psychosis/depression",
        ],
    },
    PA: {
        id: "PA",
        shortName: "PA",
        fullName: "Physician Assistantship",
        badgeText: "PA • Differential Diagnosis, Acute Care & STGs",
        bannerGradient: "from-[#064e3b] via-[#0f766e] to-[#0369a1]",
        accentBorder: "border-emerald-800",
        accentBg: "bg-emerald-800",
        accentText: "text-emerald-900",
        tagline: "Physician Assistantship (PA) Clinical Coach — Work through clerkship history/SOAP notes, ABCDE/GCS/CURB-65 scoring, weight-based dosing, and GHS STG management.",
        placeholder: "Ask a PA clinical reasoning, differential, dosing, or GHS STG question...",
        tools: [
            {
                id: "pa-soap",
                label: "SOAP & Differential Coach",
                hint: "Red flags, differentials & GHS STG workup",
                promptPrefix: "As a Physician Assistantship clinical tutor in Ghana, outline the focused assessment, differentials, and GHS STG management for:",
            },
            {
                id: "pa-drill",
                label: "PA Clinical Drill (3 MCQs)",
                hint: "Clinical vignette MCQs with rationales",
                promptPrefix: "Create 3 Physician Assistantship clinical vignette MCQs (A-D) with clear rationales on:",
            },
        ],
        sampleQuestions: [
            "ABCDE emergency assessment, GCS calculation, and CURB-65 pneumonia scoring",
            "Structuring a SOAP note and narrowing differentials for acute abdominal pain",
            "Weight-based paediatric and emergency drug dose verification",
        ],
    },
    NAP: {
        id: "NAP",
        shortName: "NAP",
        fullName: "Preventive Assistant",
        badgeText: "NAP • Preventive Health, IMNCI & Nutrition",
        bannerGradient: "from-[#78350f] via-[#92400e] to-[#b45309]",
        accentBorder: "border-amber-700",
        accentBg: "bg-amber-50",
        accentText: "text-amber-900",
        tagline: "Master IMNCI childhood illness, ORS Plan A/B/C, growth monitoring & community health talks.",
        placeholder: "Say hello, share a child welfare or IMNCI question, or ask any NAP topic...",
        tools: [
            {
                id: "nap-imnci",
                label: "IMNCI Child Care Protocol",
                hint: "Diarrhoea ORS Plan A/B/C, malaria & danger signs",
                promptPrefix: "As a Nurse Assistant Preventive (NAP) tutor in Ghana, explain the IMNCI assessment, danger signs, and home/clinic management for:",
            },
            {
                id: "nap-nutrition",
                label: "Growth & Nutrition Guide",
                hint: "MUAC tape, weighing chart, IYCF & anaemia prevention",
                promptPrefix: "Provide a practical NAP child welfare clinic (CWC) growth monitoring, MUAC interpretation, and infant feeding counselling guide for:",
            },
            {
                id: "nap-healthtalk",
                label: "Community Health Talk Script",
                hint: "Clear caregiver education on WASH, malaria & vaccines",
                promptPrefix: "Write a clear, culturally practical Ghanaian community health education talk with key caregiver takeaways on:",
            },
            {
                id: "nap-drill",
                label: "NAP Exam Drill (3 MCQs)",
                hint: "N&MC NAP licensure practice questions",
                promptPrefix: "Create 3 Ghanaian N&MC Nurse Assistant Preventive (NAP) exam-style MCQs (A-D) with clear rationales on:",
            },
        ],
        sampleQuestions: [
            "IMNCI Plan A home management of acute childhood diarrhoea (ORS & Zinc)",
            "Child Welfare Clinic (CWC) growth chart faltering & MUAC screening",
            "Exclusive breastfeeding benefits & proper attachment counselling",
            "Community malaria prevention: LLIN care & environmental sanitation",
        ],
    },
}

const NURSING_DEPT_ORDER: DepartmentId[] = ["RGN", "RM", "RPN", "CHN", "NAC", "NAP"]
const ALLIED_DEPT_ORDER: DepartmentId[] = ["HIM", "DCE", "HP", "NUT", "MLS", "CMH", "PA"]
const LEVELS = ["All Levels", "Level 100", "Level 200", "Level 300", "Level 400"]
const PEARLS_STORAGE_KEY = "nursify_ai_tutor_saved_pearls_v3"

const BLOCKED_EXTENSIONS = new Set([
    ".exe", ".bat", ".cmd", ".com", ".msi", ".msp", ".scr", ".pif", ".lnk", ".cpl",
    ".sh", ".bash", ".zsh", ".ps1", ".psm1", ".vbs", ".vbe", ".jse", ".wsf", ".wsh",
    ".js", ".mjs", ".cjs", ".ts", ".tsx", ".jsx", ".py", ".rb", ".pl", ".php", ".asp", ".aspx",
    ".svg", ".svgz", ".html", ".htm", ".xhtml", ".xml", ".xsl", ".xslt", ".hta",
    ".zip", ".rar", ".7z", ".tar", ".gz", ".bz2", ".xz", ".iso", ".img", ".dmg", ".apk", ".jar",
    ".dll", ".so", ".dylib", ".reg", ".inf", ".scf",
])

const ALLOWED_IMAGE_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"])
const ALLOWED_DOC_EXTS = new Set([".pdf", ".docx", ".doc", ".pptx", ".ppt", ".txt", ".md", ".csv"])

const MAX_IMAGE_BYTES = 6 * 1024 * 1024 // 10 MB input cap before low-memory compression
const MAX_DOC_BYTES = 5 * 1024 * 1024   // 8 MB document cap

function sanitizeFileName(raw: string): string {
    const cleaned = (raw || "file")
        .replace(/[\/:*?"<>|]/g, "_")
        .replace(/[^a-zA-Z0-9._-]/g, "_")
        .slice(0, 120)
    return cleaned || "attachment"
}

function getFileExtension(name: string): string {
    const idx = name.lastIndexOf(".")
    return idx >= 0 ? name.slice(idx).toLowerCase() : ""
}

async function readHeaderBytes(file: File, count = 16): Promise<number[]> {
    const slice = file.slice(0, Math.min(count, file.size))
    const buf = await slice.arrayBuffer()
    return Array.from(new Uint8Array(buf))
}

function hasTextPayloadSignature(bytes: number[]): boolean {
    // Reject ELF, Mach-O, MZ/PE binaries, or UTF-16 BOM / null bytes in text/doc headers
    if (bytes.length >= 2 && bytes[0] === 0x4d && bytes[1] === 0x5a) return false // MZ executable
    if (bytes.length >= 4 && bytes[0] === 0x7f && bytes[1] === 0x45 && bytes[2] === 0x4c && bytes[3] === 0x46) return false // ELF
    return true
}

function isValidImageSignature(bytes: number[]): boolean {
    if (bytes.length < 4) return false
    // JPEG: FF D8 FF
    if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return true
    // PNG: 89 50 4E 47 0D 0A 1A 0A
    if (bytes.length >= 8 && bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47) return true
    // GIF87a / GIF89a
    if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38) return true
    // WEBP: RIFF....WEBP
    if (
        bytes.length >= 12 &&
        bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
        bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50
    ) {
        return true
    }
    return false
}

function formatCaptureError(err: unknown, sourceLabel = "file"): string {
    const raw = err instanceof Error ? `${err.name} ${err.message}` : String(err || "")
    const lower = raw.toLowerCase()
    if (
        lower.includes("quota") ||
        lower.includes("storage") ||
        lower.includes("memory") ||
        lower.includes("out of memory") ||
        lower.includes("notreadableerror") ||
        lower.includes("could not start video source")
    ) {
        return `Device storage or memory is low to process this ${sourceLabel}. Free up a little space, choose a smaller photo/file, or type your question directly.`
    }
    if (lower.includes("notallowederror") || lower.includes("permission")) {
        return `Camera or file access was blocked. Check browser permissions or choose an existing image/document from your device.`
    }
    return `Could not read this ${sourceLabel}. It may be too large or unsupported-try a smaller image/PDF/Word file or type your question.`
}

async function validateAndCompressImage(file: File): Promise<string> {
    if (file.size <= 0 || file.size > MAX_IMAGE_BYTES) {
        throw new Error("Image must be between 1 byte and 10 MB.")
    }
    const header = await readHeaderBytes(file, 16)
    if (!isValidImageSignature(header)) {
        throw new Error("Unsupported or unverified image format. Please use JPG, PNG, WebP, or GIF.")
    }

    const objectUrl = URL.createObjectURL(file)
    try {
        // Prefer memory-safe createImageBitmap downsampling when supported
        if (typeof createImageBitmap === "function") {
            const bitmap = await createImageBitmap(file)
            try {
                if (!bitmap.width || !bitmap.height) {
                    throw new Error("Corrupted image dimensions.")
                }
                const maxSide = 720
                let w = bitmap.width
                let h = bitmap.height
                if (w > maxSide || h > maxSide) {
                    if (w > h) {
                        h = Math.max(1, Math.round((h * maxSide) / w))
                        w = maxSide
                    } else {
                        w = Math.max(1, Math.round((w * maxSide) / h))
                        h = maxSide
                    }
                }
                const canvas = document.createElement("canvas")
                canvas.width = w
                canvas.height = h
                const ctx = canvas.getContext("2d")
                if (!ctx) {
                    throw new Error("Canvas unavailable")
                }
                ctx.drawImage(bitmap, 0, 0, w, h)
                const dataUrl = canvas.toDataURL("image/jpeg", 0.62)
                canvas.width = 0
                canvas.height = 0
                return dataUrl
            } finally {
                bitmap.close()
            }
        }

        // Fallback for older browsers
        return await new Promise<string>((resolve, reject) => {
            const img = new Image()
            img.onload = () => {
                try {
                    if (!img.naturalWidth || !img.naturalHeight) {
                        reject(new Error("Invalid image"))
                        return
                    }
                    const maxSide = 720
                    let w = img.naturalWidth
                    let h = img.naturalHeight
                    if (w > maxSide || h > maxSide) {
                        if (w > h) {
                            h = Math.max(1, Math.round((h * maxSide) / w))
                            w = maxSide
                        } else {
                            w = Math.max(1, Math.round((w * maxSide) / h))
                            h = maxSide
                        }
                    }
                    const canvas = document.createElement("canvas")
                    canvas.width = w
                    canvas.height = h
                    const ctx = canvas.getContext("2d")
                    if (!ctx) {
                        reject(new Error("Canvas unavailable"))
                        return
                    }
                    ctx.drawImage(img, 0, 0, w, h)
                    const out = canvas.toDataURL("image/jpeg", 0.62)
                    canvas.width = 0
                    canvas.height = 0
                    resolve(out)
                } catch {
                    reject(new Error("Image processing failed"))
                }
            }
            img.onerror = () => reject(new Error("Could not decode image"))
            img.src = objectUrl
        })
    } finally {
        URL.revokeObjectURL(objectUrl)
    }
}

async function validateAndReadDocument(file: File, ext: string, safeName: string): Promise<AttachedDocPayload> {
    if (file.size <= 0 || file.size > MAX_DOC_BYTES) {
        throw new Error("Document must be under 8 MB.")
    }
    const header = await readHeaderBytes(file, 8)
    if (!hasTextPayloadSignature(header)) {
        throw new Error("Blocked executable or unsafe binary file.")
    }

    if (ext === ".pdf") {
        // %PDF-
        if (!(header.length >= 4 && header[0] === 0x25 && header[1] === 0x50 && header[2] === 0x44 && header[3] === 0x46)) {
            throw new Error("Invalid PDF signature.")
        }
    } else if (ext === ".docx" || ext === ".pptx") {
        // PK.. ZIP container expected for OOXML files
        if (!(header.length >= 2 && header[0] === 0x50 && header[1] === 0x4b)) {
            throw new Error("Invalid Word/PowerPoint archive signature.")
        }
    }

    const arrayBuffer = await file.arrayBuffer()
    const bytes = new Uint8Array(arrayBuffer)
    // Convert in chunks to avoid call-stack limits on mobile browsers
    let binary = ""
    const chunkSize = 0x8000
    for (let i = 0; i < bytes.length; i += chunkSize) {
        binary += String.fromCharCode(...bytes.subarray(i, i + chunkSize))
    }
    const base64 = btoa(binary)
    return {
        name: safeName,
        ext: ext.replace(".", "").toUpperCase() || "DOC",
        base64,
    }
}

function stripMarkdownForSpeech(md: string): string {
    return md
        .replace(/[#*_`>-]+/g, " ")
        .replace(/\s+/g, " ")
        .trim()
}

function detectStoredAdminFlag(): boolean {
    try {
        for (let i = 0; i < localStorage.length; i++) {
            const k = localStorage.key(i)
            if (!k) continue
            const raw = localStorage.getItem(k) || ""
            if (raw.includes('"is_staff":true') || raw.includes('"is_superuser":true')) {
                return true
            }
        }
    } catch {
        // ignore storage errors
    }
    return false
}

export default function AiTutorPage() {
    const { user } = useAuth()
    const [searchParams] = useSearchParams()
    const handledParamRef = useRef<string | null>(null)
    const threadEndRef = useRef<HTMLDivElement | null>(null)
    const fileInputRef = useRef<HTMLInputElement | null>(null)
    const cameraInputRef = useRef<HTMLInputElement | null>(null)
    const videoRef = useRef<HTMLVideoElement | null>(null)
    const streamRef = useRef<MediaStream | null>(null)

    const initialAdmin = Boolean(user?.is_staff || user?.is_superuser) || (!user && detectStoredAdminFlag())
    const [isAdminAccount, setIsAdminAccount] = useState<boolean>(initialAdmin)
    const [executiveMode, setExecutiveMode] = useState<boolean>(initialAdmin)

    useEffect(() => {
        if (!user) {
            setIsAdminAccount(false)
            setExecutiveMode(false)
            return
        }
        const liveAdmin = Boolean(user.is_staff || user.is_superuser)
        setIsAdminAccount(liveAdmin)
        setExecutiveMode(liveAdmin)
    }, [user])
    const [activeExecToolId, setActiveExecToolId] = useState<string>("exec-all")

    const isAlliedHealth = Boolean(user?.program && isAlliedHealthProgram(user.program)) && !isAdminAccount
    const registeredDeptId: DepartmentId = useMemo(() => {
        const code = getProgramShortCode(user?.program || "").toUpperCase() as DepartmentId
        return code && code in DEPARTMENTS ? code : "RGN"
    }, [user?.program])

    const registeredLevelLabel: string = useMemo(() => {
        if (user?.level && [100, 200, 300, 400].includes(Number(user.level))) {
            return `Level ${user.level}`
        }
        if (user?.level_display && LEVELS.includes(user.level_display)) {
            return user.level_display
        }
        return "Level 100"
    }, [user?.level, user?.level_display])

    const [activeDeptId, setActiveDeptId] = useState<DepartmentId>(registeredDeptId)

    useEffect(() => {
        if (!isAdminAccount) {
            setActiveDeptId(registeredDeptId)
            return
        }
        if (registeredDeptId && registeredDeptId in DEPARTMENTS) {
            setActiveDeptId(registeredDeptId)
        }
    }, [isAdminAccount, registeredDeptId])

    const [selectedLevel, setSelectedLevel] = useState<string>(
        isAdminAccount ? "All Levels" : registeredLevelLabel
    )
    const visibleLevels = useMemo(() => {
        if (!isAdminAccount) {
            return [registeredLevelLabel]
        }
        return LEVELS
    }, [isAdminAccount, registeredLevelLabel])

    useEffect(() => {
        if (!isAdminAccount) {
            setSelectedLevel(registeredLevelLabel)
        } else if (!visibleLevels.includes(selectedLevel)) {
            setSelectedLevel("All Levels")
        }
    }, [isAdminAccount, registeredLevelLabel, visibleLevels, selectedLevel])
    const [activeToolId, setActiveToolId] = useState<string | null>(null)
    const [workspaceTab, setWorkspaceTab] = useState<"tools" | "questions" | "notes">("tools")

    const [prompt, setPrompt] = useState("")
    const [attachedImage, setAttachedImage] = useState<string | null>(null)
    const [attachedImageName, setAttachedImageName] = useState<string>("")
    const [attachedDoc, setAttachedDoc] = useState<AttachedDocPayload | null>(null)
    const [notice, setNotice] = useState<{ text: string; tone: "info" | "warn" } | null>(null)

    const [liveCameraOpen, setLiveCameraOpen] = useState<boolean>(false)
    const [startingCamera, setStartingCamera] = useState<boolean>(false)

    const [sending, setSending] = useState(false)
    const [isListening, setIsListening] = useState(false)
    const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null)
    const [autoSpeak, setAutoSpeak] = useState<boolean>(false)
    const [copiedId, setCopiedId] = useState<string | null>(null)
    const [openNoteIds, setOpenNoteIds] = useState<Record<string, boolean>>({})

    const [savedPearls, setSavedPearls] = useState<SavedPearl[]>(() => {
        try {
            const raw = localStorage.getItem(PEARLS_STORAGE_KEY)
            return raw ? (JSON.parse(raw) as SavedPearl[]) : []
        } catch {
            return []
        }
    })

    const [messages, setMessages] = useState<TutorMessage[]>([])

    function showNotice(text: string, tone: "info" | "warn" = "info") {
        setNotice({ text, tone })
        setTimeout(() => {
            setNotice((curr) => (curr?.text === text ? null : curr))
        }, 4200)
    }

    function stopLiveCamera() {
        try {
            if (streamRef.current) {
                streamRef.current.getTracks().forEach((track) => track.stop())
                streamRef.current = null
            }
            if (videoRef.current) {
                videoRef.current.srcObject = null
            }
        } catch {
            // ignore camera cleanup errors
        } finally {
            setLiveCameraOpen(false)
            setStartingCamera(false)
        }
    }

    useEffect(() => {
        return () => {
            stopLiveCamera()
            window.speechSynthesis?.cancel()
        }
    }, [])

    useEffect(() => {
        let cancelled = false
        async function checkAdminProfile() {
            if (!user) {
                if (!cancelled) {
                    setIsAdminAccount(false)
                    setExecutiveMode(false)
                }
                return
            }
            const profilePaths = ["/accounts/me/", "/accounts/profile/", "/auth/me/", "/users/me/"]
            for (const p of profilePaths) {
                try {
                    const res = await api.get(p)
                    const data = res.data || {}
                    if (typeof data.is_staff === "boolean" || typeof data.is_superuser === "boolean" || data.id !== undefined) {
                        const isStaffNow = Boolean(data.is_staff || data.is_superuser)
                        if (!cancelled) {
                            setIsAdminAccount(isStaffNow)
                            setExecutiveMode(isStaffNow)
                            if (isStaffNow) {
                                setMessages((prev) =>
                                    prev.length === 1 && prev[0].id === "welcome-1"
                                        ? [
                                              {
                                                  id: "welcome-1",
                                                  role: "tutor",
                                                  framework: "Personal Executive AI • Unrestricted Super-Assistant",
                                                  content:
                                                      "Welcome back, Divine! Your Personal Executive AI Super-Assistant is active with full multi-domain power-use me for coding & debugging, Syntra Digital Solutions & NursifyGH business/marketing, HIM & biostatistics, N&MC exam authoring, live camera/photo & document analysis, or anything else you need.",
                                              },
                                          ]
                                        : prev
                                )
                            }
                        }
                        return
                    }
                } catch {
                    // try next path
                }
            }
        }
        checkAdminProfile()
        return () => {
            cancelled = true
        }
    }, [user?.id, user?.is_staff, user?.is_superuser])

    const visibleDeptOrder: DepartmentId[] = useMemo(() => {
        if (!isAdminAccount) {
            return [registeredDeptId]
        }
        return [...NURSING_DEPT_ORDER, ...ALLIED_DEPT_ORDER]
    }, [isAdminAccount, registeredDeptId])

    const effectiveDeptId: DepartmentId = !isAdminAccount
        ? registeredDeptId
        : visibleDeptOrder.includes(activeDeptId)
        ? activeDeptId
        : visibleDeptOrder[0] || "RGN"
    const dept = DEPARTMENTS[effectiveDeptId]
    const activeScopeKey = executiveMode ? "EXEC" : activeDeptId
    const selectedTool = executiveMode
        ? EXECUTIVE_TOOLS.find((t) => t.id === activeExecToolId) || EXECUTIVE_TOOLS[0]
        : activeToolId
        ? dept.tools.find((t) => t.id === activeToolId) || null
        : null

    const deptPearls = savedPearls.filter((p) => p.department === activeScopeKey)

    useEffect(() => {
        try {
            localStorage.setItem(PEARLS_STORAGE_KEY, JSON.stringify(savedPearls))
        } catch {
            // ignore storage errors
        }
    }, [savedPearls])

    useEffect(() => {
        threadEndRef.current?.scrollIntoView({ behavior: "smooth", block: "nearest" })
    }, [messages, sending])

    function speakText(msgId: string, text: string) {
        try {
            if (!("speechSynthesis" in window)) return
            if (speakingMsgId === msgId) {
                window.speechSynthesis.cancel()
                setSpeakingMsgId(null)
                return
            }
            window.speechSynthesis.cancel()
            const utterance = new SpeechSynthesisUtterance(stripMarkdownForSpeech(text))
            utterance.lang = "en-GB"
            utterance.rate = 0.98
            utterance.onstart = () => setSpeakingMsgId(msgId)
            utterance.onend = () => setSpeakingMsgId(null)
            utterance.onerror = () => setSpeakingMsgId(null)
            window.speechSynthesis.speak(utterance)
        } catch {
            setSpeakingMsgId(null)
        }
    }

    function handleSelectDepartment(newDept: DepartmentId) {
        if (!isAdminAccount && newDept !== registeredDeptId) {
            return
        }
        setExecutiveMode(false)
        setActiveDeptId(newDept)
        setActiveToolId(null)
        const cfg = DEPARTMENTS[newDept]
        setMessages((prev) => {
            if (prev.length === 1 && prev[0].id === "welcome-1") {
                return [
                    {
                        id: "welcome-1",
                        role: "tutor",
                        framework: `${cfg.badgeText} • AI Mentor Listening`,
                        content: `Welcome to ${cfg.fullName} (${cfg.shortName})! Tell me what topic, procedure, or exam problem you want help with today-or tap Microphone, Live Camera, or Upload File.`,
                    },
                ]
            }
            return prev
        })
    }

    async function processIncomingFile(rawFile: File | undefined | null) {
        if (!rawFile) return
        const safeName = sanitizeFileName(rawFile.name)
        const ext = getFileExtension(safeName)

        if (!ext || BLOCKED_EXTENSIONS.has(ext)) {
            showNotice(`Blocked unsafe or unsupported file type (${ext || "unknown"}). Only safe images and study documents are allowed.`, "warn")
            return
        }

        const isImage = ALLOWED_IMAGE_EXTS.has(ext) || rawFile.type.startsWith("image/")
        const isDoc = ALLOWED_DOC_EXTS.has(ext)

        if (!isImage && !isDoc) {
            showNotice(`File type "${ext}" is not supported. Use JPG, PNG, WebP, GIF, PDF, DOCX, PPTX, TXT, MD, or CSV.`, "warn")
            return
        }

        try {
            if (isImage) {
                const compressed = await validateAndCompressImage(rawFile)
                setAttachedDoc(null)
                setAttachedImage(compressed)
                setAttachedImageName(safeName)
                showNotice(`Attached image: ${safeName}`, "info")
            } else {
                const docPayload = await validateAndReadDocument(rawFile, ext, safeName)
                setAttachedImage(null)
                setAttachedImageName("")
                setAttachedDoc(docPayload)
                showNotice(`Attached document: ${safeName}`, "info")
            }
        } catch (err) {
            const msg = formatCaptureError(err, "file or camera photo")
            showNotice(msg, "warn")
        }
    }

    async function handleFilePicked(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        e.target.value = ""
        await processIncomingFile(file)
    }

    async function openLiveCamera() {
        setStartingCamera(false)
        cameraInputRef.current?.click()
        return
        try {
            if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== "function") {
                setStartingCamera(false)
                cameraInputRef.current?.click()
                return
            }

            const stream = await navigator.mediaDevices.getUserMedia({
                video: {
                    facingMode: { ideal: "environment" },
                    width: { ideal: 1280 },
                    height: { ideal: 720 },
                },
                audio: false,
            })

            streamRef.current = stream
            setLiveCameraOpen(true)
            setStartingCamera(false)

            setTimeout(() => {
                if (videoRef.current && streamRef.current) {
                    videoRef.current.srcObject = streamRef.current
                    videoRef.current.play().catch(() => {})
                }
            }, 60)
        } catch {
            setStartingCamera(false)
            showNotice("Live preview unavailable-opening camera capture.", "info")
            cameraInputRef.current?.click()
        }
    }

    function captureFromLiveCamera() {
        try {
            const video = videoRef.current
            if (!video || !video.videoWidth || !video.videoHeight) {
                showNotice("Camera frame not ready yet. Try again in a moment.", "warn")
                return
            }
            const maxSide = 720
            let w = video.videoWidth
            let h = video.videoHeight
            if (w > maxSide || h > maxSide) {
                if (w > h) {
                    h = Math.max(1, Math.round((h * maxSide) / w))
                    w = maxSide
                } else {
                    w = Math.max(1, Math.round((w * maxSide) / h))
                    h = maxSide
                }
            }
            const canvas = document.createElement("canvas")
            canvas.width = w
            canvas.height = h
            const ctx = canvas.getContext("2d")
            if (!ctx) {
                showNotice("Could not capture camera image.", "warn")
                return
            }
            ctx.drawImage(video, 0, 0, w, h)
            const dataUrl = canvas.toDataURL("image/jpeg", 0.62)
            canvas.width = 0
            canvas.height = 0

            setAttachedDoc(null)
            setAttachedImage(dataUrl)
            setAttachedImageName(`camera_${Date.now()}.jpg`)
            stopLiveCamera()
            showNotice("Captured live camera photo.", "info")
        } catch {
            stopLiveCamera()
            showNotice("Camera capture failed safely. Try uploading a photo instead.", "warn")
        }
    }

    async function askTutor(rawTopic: string, overridePrefix?: string) {
        const cleanTopic = rawTopic.trim()
        const imgToSend = attachedImage && attachedImage.startsWith("data:image/") ? attachedImage : null
        const docToSend = attachedDoc
        if (!cleanTopic && !imgToSend && !docToSend) return
        if (sending) return

        const levelTag = !executiveMode && selectedLevel !== "All Levels" ? ` • ${selectedLevel}` : ""
        const activePrefix = overridePrefix ?? selectedTool?.promptPrefix ?? ""
        const modeName = docToSend
            ? `${docToSend.ext} Document Reader`
            : imgToSend
            ? "Visual Reader & Solver"
            : selectedTool
            ? selectedTool.label
            : executiveMode
            ? "All-Purpose Genius Mode"
            : "Open Mentor Chat"

        const deptBadge = executiveMode
            ? `EXECUTIVE AI • ${modeName}`
            : `${dept.shortName}${levelTag} • ${modeName}`

        const userDisplayText =
            cleanTopic ||
            (docToSend
                ? `Uploaded ${docToSend.name} - Summarize and explain key points.`
                : "Describe everything in this image and explain or solve what is shown.")

        const apiPrompt = imgToSend
            ? cleanTopic
                ? `Examine the uploaded image thoroughly. First describe everything visible in the image (all text, code, errors, numbers, labels, diagrams, people, or visuals), and also address this request: "${cleanTopic}".`
                : "Examine the uploaded image thoroughly and describe everything visible in full detail (all text, headings, code, errors, numbers, labels, diagrams, people, objects, and layout). If there is a question, bug, calculation, or study topic in the image, solve and explain it step by step."
            : activePrefix
            ? executiveMode
                ? `${activePrefix}${cleanTopic}`
                : `${activePrefix} ${cleanTopic} (Curriculum context: ${isAlliedHealth ? `${getRegulatoryCouncilCode(user?.program)} / Ghana MoH` : "Ghanaian N&MC"} ${dept.fullName} [${dept.shortName}]${levelTag}.)`
            : cleanTopic

        const userMsg: TutorMessage = {
            id: `u-${Date.now()}`,
            role: "user",
            content: userDisplayText,
            imageUrl: imgToSend || undefined,
            deptBadge,
        }

        setMessages((prev) => [...prev, userMsg])
        setPrompt("")
        setAttachedImage(null)
        setAttachedImageName("")
        setAttachedDoc(null)
        if (!executiveMode && activeToolId) {
            setActiveToolId(null)
        }
        setSending(true)

        try {
            const history = messages
                .slice(1)
                .slice(executiveMode ? -16 : -8)
                .map((m) => ({
                    role: m.role === "tutor" ? "assistant" : "user",
                    content: m.content,
                }))

            const res = await api.post("/academics/tutor/", {
                prompt: apiPrompt,
                department: executiveMode ? "EXECUTIVE" : dept.shortName,
                level: executiveMode ? selectedLevel : registeredLevelLabel,
                mode: executiveMode ? "executive_assistant" : "student_mentor",
                image_data_url: imgToSend || undefined,
                document_base64: docToSend?.base64 || undefined,
                document_name: docToSend?.name || undefined,
                history,
            })

            const replyText =
                typeof res.data?.reply === "string" && res.data.reply.trim()
                    ? res.data.reply.trim()
                    : `I'm ready! Share a bit more detail and we will solve it together.`

            const frameworkLabel =
                typeof res.data?.framework === "string" && res.data.framework.trim()
                    ? res.data.framework.trim()
                    : deptBadge

            const replyId = `t-${Date.now() + 1}`
            setMessages((prev) => [
                ...prev,
                {
                    id: replyId,
                    role: "tutor",
                    content: replyText,
                    framework: frameworkLabel,
                    topicHint: cleanTopic.length > 4 ? cleanTopic : undefined,
                },
            ])

            if (autoSpeak) {
                speakText(replyId, replyText)
            }
        } catch (err: unknown) {
            const axiosErr = err as {
                response?: { status?: number; data?: { detail?: string; error?: string } }
            }
            const statusCode = axiosErr?.response?.status
            const serverDetail = (
                axiosErr?.response?.data?.detail ||
                axiosErr?.response?.data?.error ||
                ""
            ).trim()
            const isLimitError =
                statusCode === 403 ||
                /limit|quota|upgrade|subscribe|free daily|free trial/i.test(serverDetail)

            setMessages((prev) => [
                ...prev,
                isLimitError
                    ? {
                          id: `t-${Date.now() + 1}`,
                          role: "tutor",
                          content:
                              serverDetail ||
                              "You have reached your free daily AI Tutor limit (3 free prompts per day). Please subscribe to a NursifyGH Student Pass (from GHS 12) to unlock unlimited 24/7 AI Tutor coaching, Oral Viva, and past questions.",
                          framework: "Free Limit Reached • Subscribe to Continue",
                          isLimitReached: true,
                      }
                    : {
                          id: `t-${Date.now() + 1}`,
                          role: "tutor",
                          content:
                              "Could not connect to the AI Tutor server right now. Check your internet connection or wait a few seconds and tap Send again.",
                          framework: `${activeScopeKey} Connection Notice`,
                      },
            ])
        } finally {
            setSending(false)
        }
    }

    useEffect(() => {
        const qParam = searchParams.get("q")
        if (qParam && qParam.trim() && handledParamRef.current !== qParam) {
            handledParamRef.current = qParam
            askTutor(qParam)
        }
    }, [searchParams])

    function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        askTutor(prompt)
    }

    function handleCopy(id: string, text: string) {
        navigator.clipboard?.writeText(text).catch(() => {})
        setCopiedId(id)
        setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 2000)
    }

    function handleSavePearl(msg: TutorMessage) {
        if (deptPearls.some((p) => p.content === msg.content)) return
        const newId = `pearl-${Date.now()}`
        setSavedPearls((prev) => [
            {
                id: newId,
                department: activeScopeKey,
                title: msg.topicHint || msg.framework || `${activeScopeKey} Note`,
                content: msg.content,
                savedAt: new Date().toLocaleDateString("en-GB", {
                    day: "numeric",
                    month: "short",
                }),
            },
            ...prev,
        ])
        setOpenNoteIds((prev) => ({ ...prev, [newId]: true }))
    }

    function toggleOpenNote(id: string) {
        setOpenNoteIds((prev) => ({ ...prev, [id]: !prev[id] }))
    }

    function startVoiceDictation() {
        try {
            const win = window as unknown as Record<string, unknown>
            const SpeechRec = (win.SpeechRecognition || win.webkitSpeechRecognition) as
                | (new () => {
                      lang: string
                      interimResults: boolean
                      maxAlternatives: number
                      onstart: (() => void) | null
                      onend: (() => void) | null
                      onerror: (() => void) | null
                      onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
                      start: () => void
                  })
                | undefined

            if (!SpeechRec) {
                showNotice("Voice dictation is not supported in this browser. Type or upload a file instead.", "info")
                return
            }

            const recognition = new SpeechRec()
            recognition.lang = "en-GH"
            recognition.interimResults = false
            recognition.maxAlternatives = 1
            recognition.onstart = () => setIsListening(true)
            recognition.onend = () => setIsListening(false)
            recognition.onerror = () => setIsListening(false)
            recognition.onresult = (event) => {
                const spoken = event.results?.[0]?.[0]?.transcript || ""
                if (spoken.trim()) {
                    setPrompt((prev) => (prev.trim() ? `${prev.trim()} ${spoken.trim()}` : spoken.trim()))
                }
            }
            recognition.start()
        } catch {
            setIsListening(false)
            showNotice("Could not start microphone right now.", "warn")
        }
    }

    return (
        <AppShell>
{!isAlliedHealth && (
                <div className="max-w-7xl mx-auto pt-2">
                    <OralVivaExaminer />
                </div>
            )}
            <div className="max-w-6xl xl:max-w-7xl mx-auto space-y-4 pb-28 sm:pb-10">
                {/* Live Camera Modal */}
                {liveCameraOpen && (
                    <div className="fixed inset-0 z-50 bg-slate-950/90 flex flex-col items-center justify-center p-4">
                        <div className="w-full max-w-lg rounded-2xl bg-slate-900 border border-slate-700 overflow-hidden shadow-2xl">
                            <div className="flex items-center justify-between px-4 py-3 border-b border-slate-800 text-white">
                                <span className="text-sm font-bold">Live Camera - Point at Notes, Question or Screen</span>
                                <button
                                    type="button"
                                    onClick={stopLiveCamera}
                                    className="rounded-lg bg-slate-800 hover:bg-slate-700 px-2.5 py-1 text-xs font-bold text-slate-200"
                                >
                                    Close
                                </button>
                            </div>
                            <div className="bg-black flex items-center justify-center">
                                <video
                                    ref={videoRef}
                                    autoPlay
                                    playsInline
                                    muted
                                    className="w-full max-h-[60vh] object-contain"
                                />
                            </div>
                            <div className="p-4 flex items-center justify-between gap-3 bg-slate-900">
                                <button
                                    type="button"
                                    onClick={stopLiveCamera}
                                    className="rounded-xl border border-slate-700 px-4 py-2.5 text-xs font-bold text-slate-200 hover:bg-slate-800"
                                >
                                    Cancel
                                </button>
                                <button
                                    type="button"
                                    onClick={captureFromLiveCamera}
                                    className="flex-1 rounded-xl bg-emerald-500 hover:bg-emerald-400 px-4 py-2.5 text-sm font-extrabold text-slate-950"
                                >
                                    Snap &amp; Attach Photo
                                </button>
                            </div>
                        </div>
                    </div>
                )}

                {isAdminAccount && (
                    <div className="rounded-2xl border border-amber-300 bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 p-3.5 text-white shadow-xs flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <div className="flex items-center gap-2">
                                <span className="rounded-md bg-amber-400 px-2 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-950">
                                    Admin Private AI
                                </span>
                                <span className="text-sm font-bold text-white">
                                    Divine&apos;s Personal Executive Super-Assistant
                                </span>
                            </div>
                            <p className="text-xs text-slate-300 mt-0.5">
                                Full-power AI for coding, Syntra Digital Solutions, NursifyGH, HIM academics &amp; everything else.
                            </p>
                        </div>

                        <button
                            type="button"
                            onClick={() => setExecutiveMode((prev) => !prev)}
                            className={`rounded-xl px-3.5 py-2 text-xs font-extrabold transition-all ${
                                executiveMode
                                    ? "bg-amber-400 text-slate-950 shadow-xs"
                                    : "bg-white/15 text-white hover:bg-white/25"
                            }`}
                        >
                            {executiveMode ? "Executive Mode: ACTIVE" : "Switch to Executive Mode"}
                        </button>
                    </div>
                )}

                {/* Registered Programme & Level (Locked for Students; Switchable for Admin Preview) */}
                {!isAdminAccount ? (
                    <div className="rounded-2xl border border-slate-200 bg-white px-4 py-3 shadow-2xs flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                            <span className="rounded-lg bg-emerald-700 px-2.5 py-1 text-xs font-extrabold text-white">
                                {dept.shortName}
                            </span>
                            <div>
                                <p className="text-sm font-bold text-slate-900 leading-tight">{dept.fullName}</p>
                                <p className="text-xs text-slate-500">Registered Programme Track</p>
                            </div>
                        </div>
                        <span className="rounded-lg border border-slate-200 bg-slate-100 px-3 py-1 text-xs font-bold text-slate-800">
                            {registeredLevelLabel}
                        </span>
                    </div>
                ) : (
                    <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs">
                        <div className="flex items-center justify-between gap-2 mb-2 px-1">
                            <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                                {executiveMode ? "Or Preview Student Departments" : "Preview Student Department"}
                            </span>
                            {!executiveMode && (
                                <div className="flex items-center gap-1">
                                    {visibleLevels.map((lvl) => (
                                        <button
                                            key={lvl}
                                            type="button"
                                            onClick={() => setSelectedLevel(lvl)}
                                            className={`rounded-md px-2 py-0.5 text-xs font-semibold transition-colors ${
                                                selectedLevel === lvl
                                                    ? "bg-slate-900 text-white"
                                                    : "text-slate-600 hover:bg-slate-100"
                                            }`}
                                        >
                                            {lvl === "All Levels" ? "All" : lvl.replace("Level ", "L")}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
                            {visibleDeptOrder.map((id) => {
                                const item = DEPARTMENTS[id]
                                const isActive = !executiveMode && id === activeDeptId
                                return (
                                    <button
                                        key={id}
                                        type="button"
                                        onClick={() => handleSelectDepartment(id)}
                                        className={`rounded-xl border px-2.5 py-2 text-center transition-all ${
                                            isActive
                                                ? "border-emerald-700 bg-emerald-700 text-white shadow-xs"
                                                : "border-slate-200 bg-white text-slate-800 hover:border-emerald-300 hover:bg-emerald-50/40"
                                        }`}
                                    >
                                        <p className="text-sm font-bold leading-tight">{item.shortName}</p>
                                        <p className="text-xs opacity-90 truncate mt-0.5">{item.fullName}</p>
                                    </button>
                                )
                            })}
                        </div>
                    </div>
                )}

                {/* Hero Banner */}
                <div
                    className={`rounded-2xl bg-gradient-to-br ${
                        executiveMode
                            ? "from-slate-950 via-indigo-950 to-slate-900"
                            : dept.bannerGradient
                    } p-5 text-white shadow-xs`}
                >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1 max-w-2xl">
                            <span className="inline-block rounded-full bg-white/15 px-3 py-0.5 text-xs font-bold tracking-wide text-white">
                                {executiveMode
                                    ? "EXECUTIVE AI • Code, Business, Academics, Camera & Files"
                                    : dept.badgeText}
                            </span>
                            <h1 className="text-xl sm:text-2xl font-bold text-white leading-snug">
                                {executiveMode
                                    ? "Personal Executive AI Super-Assistant"
                                    : `${dept.fullName} AI Clinical Mentor`}
                            </h1>
                            <p className="text-sm text-white/90 leading-relaxed">
                                {executiveMode
                                    ? "Ask anything without restrictions-build & debug apps, write Syntra Digital Solutions & NursifyGH content, analyze data/HIM topics, generate N&MC questions, or use live camera & study files."
                                    : dept.tagline}
                            </p>
                        </div>

                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    const next = !autoSpeak
                                    setAutoSpeak(next)
                                    if (!next) {
                                        window.speechSynthesis?.cancel()
                                        setSpeakingMsgId(null)
                                    }
                                }}
                                className={`rounded-xl border px-3 py-1.5 text-xs font-bold transition-colors ${
                                    autoSpeak
                                        ? "bg-white text-slate-900 border-white"
                                        : "bg-black/20 hover:bg-black/30 border-white/20 text-white"
                                }`}
                            >
                                {autoSpeak ? "Voice Replies: ON" : "Voice Replies: OFF"}
                            </button>

                            {messages.length > 1 && (
                                <button
                                    type="button"
                                    onClick={() => setMessages((prev) => prev.slice(0, 1))}
                                    className="rounded-xl bg-black/20 hover:bg-black/30 border border-white/20 px-3 py-1.5 text-xs font-semibold text-white transition-colors"
                                >
                                    Clear Chat
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* Workspace Tabs */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
                    <div className="flex items-center gap-1.5 border-b border-slate-200 pb-2.5">
                        <button
                            type="button"
                            onClick={() => setWorkspaceTab("tools")}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                                workspaceTab === "tools"
                                    ? "bg-slate-900 text-white"
                                    : "text-slate-700 hover:bg-slate-100"
                            }`}
                        >
                            {executiveMode ? "Executive Modes" : `${dept.shortName} Study Modes`}
                        </button>
                        <button
                            type="button"
                            onClick={() => setWorkspaceTab("questions")}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ${
                                workspaceTab === "questions"
                                    ? "bg-slate-900 text-white"
                                    : "text-slate-700 hover:bg-slate-100"
                            }`}
                        >
                            {executiveMode ? "Quick Prompts" : `${dept.shortName} Topics`}
                        </button>
                        <button
                            type="button"
                            onClick={() => setWorkspaceTab("notes")}
                            className={`rounded-lg px-3 py-1.5 text-xs font-bold transition-colors ml-auto ${
                                workspaceTab === "notes"
                                    ? "bg-slate-900 text-white"
                                    : "text-slate-700 hover:bg-slate-100"
                            }`}
                        >
                            {activeScopeKey} Saved ({deptPearls.length})
                        </button>
                    </div>

                    {workspaceTab === "tools" && executiveMode && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {EXECUTIVE_TOOLS.map((tool, idx) => {
                                const isSel = tool.id === activeExecToolId
                                return (
                                    <button
                                        key={tool.id}
                                        type="button"
                                        onClick={() => setActiveExecToolId(tool.id)}
                                        className={`rounded-xl border p-3 text-left transition-all ${
                                            idx === 0 ? "sm:col-span-2" : ""
                                        } ${
                                            isSel
                                                ? "border-indigo-700 bg-indigo-50 text-indigo-950"
                                                : "border-slate-200 bg-white hover:bg-slate-50"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <p className="text-sm font-bold">{tool.label}</p>
                                            {isSel && (
                                                <span className="text-[11px] font-bold uppercase text-indigo-800">
                                                    Active
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-600 mt-0.5">{tool.hint}</p>
                                    </button>
                                )
                            })}
                        </div>
                    )}

                    {workspaceTab === "tools" && !executiveMode && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            <button
                                type="button"
                                onClick={() => setActiveToolId(null)}
                                className={`rounded-xl border p-3 text-left transition-all sm:col-span-2 ${
                                    activeToolId === null
                                        ? "border-emerald-600 bg-emerald-50/80 shadow-2xs"
                                        : "border-slate-200 bg-white hover:bg-slate-50"
                                }`}
                            >
                                <div className="flex items-center justify-between gap-2">
                                    <p className={`text-sm font-bold ${activeToolId === null ? "text-emerald-950" : "text-slate-900"}`}>
                                        Open Mentor Conversation (Listen &amp; Guide)
                                    </p>
                                    {activeToolId === null && (
                                        <span className="rounded-full bg-emerald-700 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wide text-white">
                                            Active
                                        </span>
                                    )}
                                </div>
                                <p className="text-xs text-slate-600 mt-0.5">
                                    Talk naturally-tell the AI what you&apos;re studying or struggling with, and it will listen and guide you step by step.
                                </p>
                            </button>

                            {dept.tools.map((tool) => {
                                const isSel = tool.id === activeToolId
                                return (
                                    <button
                                        key={tool.id}
                                        type="button"
                                        onClick={() => setActiveToolId(isSel ? null : tool.id)}
                                        className={`rounded-xl border p-3 text-left transition-all ${
                                            isSel
                                                ? `${dept.accentBorder} ${dept.accentBg}`
                                                : "border-slate-200 bg-white hover:bg-slate-50"
                                        }`}
                                    >
                                        <div className="flex items-center justify-between gap-2">
                                            <p className={`text-sm font-bold ${isSel ? dept.accentText : "text-slate-900"}`}>
                                                {tool.label}
                                            </p>
                                            {isSel && (
                                                <span className={`text-[11px] font-bold uppercase ${dept.accentText}`}>
                                                    Active
                                                </span>
                                            )}
                                        </div>
                                        <p className="text-xs text-slate-600 mt-0.5">{tool.hint}</p>
                                    </button>
                                )
                            })}
                        </div>
                    )}

                    {workspaceTab === "questions" && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                            {(executiveMode ? EXECUTIVE_STARTERS : dept.sampleQuestions).map((q) => (
                                <button
                                    key={q}
                                    type="button"
                                    onClick={() => askTutor(q)}
                                    className="rounded-xl border border-slate-200 bg-slate-50/70 hover:bg-white hover:border-slate-400 px-3.5 py-2.5 text-sm font-medium text-slate-800 text-left flex items-center justify-between gap-2 transition-colors"
                                >
                                    <span>{q}</span>
                                    <span className="font-bold text-slate-500 shrink-0">-&gt;</span>
                                </button>
                            ))}
                        </div>
                    )}

                    {workspaceTab === "notes" && (
                        <div className="space-y-2.5">
                            <div className="flex items-center justify-between">
                                <p className="text-xs font-semibold text-slate-600">
                                    Showing notes saved specifically for <strong>{activeScopeKey}</strong>
                                </p>
                                {deptPearls.length > 0 && (
                                    <button
                                        type="button"
                                        onClick={() =>
                                            setSavedPearls((prev) =>
                                                prev.filter((item) => item.department !== activeScopeKey)
                                            )
                                        }
                                        className="text-xs font-semibold text-red-700 hover:underline"
                                    >
                                        Clear {activeScopeKey} Notes
                                    </button>
                                )}
                            </div>

                            {deptPearls.length === 0 ? (
                                <p className="text-sm text-slate-600 py-2">
                                    No saved notes in <strong>{activeScopeKey}</strong> yet. Tap <strong>Save to {activeScopeKey}</strong> under any answer to keep it here.
                                </p>
                            ) : (
                                deptPearls.map((pearl) => {
                                    const isOpen = openNoteIds[pearl.id] ?? true
                                    return (
                                        <div
                                            key={pearl.id}
                                            className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5"
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => toggleOpenNote(pearl.id)}
                                                    className="text-left flex-1 min-w-0"
                                                >
                                                    <span className="text-sm font-bold text-slate-900">
                                                        [{pearl.department}] {pearl.title}
                                                    </span>
                                                    <span className="ml-2 text-xs text-slate-500">
                                                        {pearl.savedAt}
                                                    </span>
                                                </button>

                                                <div className="flex items-center gap-2 shrink-0">
                                                    <button
                                                        type="button"
                                                        onClick={() => toggleOpenNote(pearl.id)}
                                                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100"
                                                    >
                                                        {isOpen ? "Close Note" : "Open Note"}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => handleCopy(pearl.id, pearl.content)}
                                                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                                    >
                                                        {copiedId === pearl.id ? "Copied" : "Copy"}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() =>
                                                            setSavedPearls((prev) =>
                                                                prev.filter((x) => x.id !== pearl.id)
                                                            )
                                                        }
                                                        className="text-xs font-semibold text-red-600 hover:underline px-1"
                                                    >
                                                        Remove
                                                    </button>
                                                </div>
                                            </div>

                                            {isOpen && (
                                                <div
                                                    className="rounded-xl border border-slate-200 bg-white p-3.5 text-[15px] leading-relaxed text-slate-900
                                                    [&_p]:mb-2.5 [&_p:last-child]:mb-0
                                                    [&_strong]:font-bold [&_strong]:text-slate-950
                                                    [&_ul]:list-disc [&_ul]:ml-5 [&_ul]:mb-2.5 [&_ul]:space-y-1
                                                    [&_ol]:list-decimal [&_ol]:ml-5 [&_ol]:mb-2.5 [&_ol]:space-y-1
                                                    [&_h1]:text-base [&_h2]:text-[15px] [&_h3]:text-[15px] [&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-bold [&_h1]:mb-1.5 [&_h2]:mb-1.5 [&_h3]:mb-1"
                                                >
                                                    <ReactMarkdown>{pearl.content}</ReactMarkdown>
                                                </div>
                                            )}
                                        </div>
                                    )
                                })
                            )}
                        </div>
                    )}
                </div>

                {/* Conversation Thread & Composer */}
                <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 space-y-4 shadow-xs">
                    <div className="space-y-4">
                        {messages.length === 0 && (
                            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4 sm:p-5 space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div>
                                        <span className="inline-flex items-center rounded-full bg-emerald-700 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                                            Your AI Study Partner
                                        </span>
                                        <h3 className="mt-1.5 text-base font-extrabold text-slate-900">
                                            {executiveMode
                                                ? "Personal Executive AI & Clinical Super-Assistant"
                                                : "What are we mastering in class or on the ward today?"}
                                        </h3>
                                        <p className="text-xs text-slate-600">
                                            Pick a quick study action below-or type, speak, or snap a photo of any question or lecture note.
                                        </p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    {(Boolean(user?.program && isAlliedHealthProgram(user.program))
                                        ? [
                                            `Quiz me on 5 high-yield ${getProgramShortCode(user?.program || "")} exam questions with rationales`,
                                            `Break down a structured ${getProgramShortCode(user?.program || "")} case study step by step`,
                                            "Walk through key calculations, formulas, and data/lab interpretation",
                                            `Summarize core ${getProgramShortCode(user?.program || "")} concepts for exam revision`,
                                        ]
                                        : [
                                            "Quiz me on 5 high-yield N&MC exam questions with rationales",
                                            "Build a NANDA-I / NIC / NOC care plan for my patient case",
                                            "Step-by-step IV drip rate & paediatric dosage calculations",
                                            "Explain priority nursing interventions for severe pre-eclampsia",
                                        ]
                                    ).map((chip) => (
                                        <button
                                            key={chip}
                                            type="button"
                                            onClick={() => setPrompt(chip)}
                                            className="text-left rounded-xl border border-emerald-200 bg-white hover:bg-emerald-50 hover:border-emerald-400 px-3.5 py-2.5 text-xs font-semibold text-slate-800 transition-colors flex items-center justify-between gap-2 shadow-2xs"
                                        >
                                            <span>{chip}</span>
                                            <span className="text-emerald-700 font-bold shrink-0">→</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        {messages.map((m) => {
                            const isSaved = deptPearls.some((p) => p.content === m.content)
                            const isSpeakingThis = speakingMsgId === m.id
                            return (
                                <div
                                    key={m.id}
                                    className={`rounded-2xl p-4 ${
                                        m.role === "user"
                                            ? "bg-slate-900 text-white ml-auto max-w-2xl"
                                            : "bg-slate-50 border border-slate-200 text-slate-900"
                                    }`}
                                >
                                    {m.role === "user" && m.deptBadge && (
                                        <div className="mb-1.5">
                                            <span className="inline-block rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-slate-200">
                                                {m.deptBadge}
                                            </span>
                                        </div>
                                    )}

                                    {m.role === "tutor" && m.framework && (
                                        <div className="mb-2 flex items-center justify-between gap-2">
                                            <Badge variant="neutral">{m.framework}</Badge>
                                            <button
                                                type="button"
                                                onClick={() => speakText(m.id, m.content)}
                                                className={`rounded-lg border px-2.5 py-1 text-xs font-bold transition-colors ${
                                                    isSpeakingThis
                                                        ? "border-emerald-600 bg-emerald-50 text-emerald-800"
                                                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                                                }`}
                                            >
                                                {isSpeakingThis ? "Stop Audio" : "Listen"}
                                            </button>
                                        </div>
                                    )}

                                    {m.imageUrl && (
                                        <div className="mb-2.5">
                                            <img
                                                src={m.imageUrl}
                                                alt="Uploaded visual"
                                                className="max-h-64 rounded-xl border border-white/20 object-contain bg-black/10"
                                            />
                                        </div>
                                    )}

                                    {m.role === "user" ? (
                                        <p className="text-[15px] leading-relaxed whitespace-pre-line">
                                            {m.content}
                                        </p>
                                    ) : (
                                        <div
                                            className="text-[15px] leading-relaxed text-slate-900
                                            [&_h2]:text-base [&_h2]:font-bold [&_h2]:text-slate-950 [&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:pb-1 [&_h2]:border-b [&_h2]:border-slate-200 [&_h2:first-child]:mt-0
                                            [&_h3]:text-[15px] [&_h3]:font-bold [&_h3]:text-teal-900 [&_h3]:mt-3.5 [&_h3]:mb-1.5 [&_h3:first-child]:mt-0
                                            [&_h4]:text-xs [&_h4]:font-bold [&_h4]:uppercase [&_h4]:tracking-wider [&_h4]:text-slate-700 [&_h4]:mt-3 [&_h4]:mb-1
                                            [&_p]:mb-3 [&_p:last-child]:mb-0
                                            [&_strong]:font-bold [&_strong]:text-slate-950
                                            [&_ul]:list-disc [&_ul]:ml-5 [&_ul]:mb-3 [&_ul]:space-y-1.5
                                            [&_ol]:list-decimal [&_ol]:ml-5 [&_ol]:mb-3 [&_ol]:space-y-1.5
                                            [&_li]:pl-1
                                            [&_blockquote]:border-l-4 [&_blockquote]:border-teal-600 [&_blockquote]:bg-teal-50/60 [&_blockquote]:pl-3.5 [&_blockquote]:pr-3 [&_blockquote]:py-2 [&_blockquote]:my-2.5 [&_blockquote]:rounded-r-lg [&_blockquote]:text-slate-800
                                            [&_hr]:my-3 [&_hr]:border-slate-200
                                            [&_pre]:bg-slate-900 [&_pre]:text-slate-100 [&_pre]:p-3 [&_pre]:rounded-xl [&_pre]:overflow-x-auto [&_pre]:text-xs [&_pre]:my-2.5
                                            [&_code]:bg-slate-200/80 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded [&_code]:text-sm [&_code]:font-mono [&_pre_code]:bg-transparent [&_pre_code]:p-0 [&_pre_code]:text-slate-100"
                                        >
                                            <ReactMarkdown>{m.content}</ReactMarkdown>
                                        </div>
                                    )}

                                    {m.role === "tutor" && m.isLimitReached && (
                                        <div className="mt-3.5 pt-3 border-t border-amber-200 flex flex-wrap items-center justify-between gap-2">
                                            <span className="text-xs font-semibold text-amber-900">
                                                Unlimited AI Tutor starts from GHS 12
                                            </span>
                                            <Link
                                                to="/subscribe"
                                                className="inline-flex items-center justify-center rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs font-extrabold text-white shadow-xs transition-colors"
                                            >
                                                Subscribe Now →
                                            </Link>
                                        </div>
                                    )}

                                    {m.role === "tutor" && m.id !== "welcome-1" && !m.isLimitReached && (
                                        <div className="mt-3.5 pt-2.5 border-t border-slate-200 flex flex-wrap items-center gap-2">
                                            {!executiveMode && m.topicHint && (
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        askTutor(
                                                            m.topicHint!,
                                                            `Create 3 Ghanaian N&MC ${dept.shortName} multiple-choice questions (A-D) with answers and rationales on:`
                                                        )
                                                    }
                                                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100"
                                                >
                                                    Quiz Me ({dept.shortName})
                                                </button>
                                            )}

                                            <button
                                                type="button"
                                                onClick={() => handleSavePearl(m)}
                                                className={`rounded-lg border px-2.5 py-1 text-xs font-semibold ${
                                                    isSaved
                                                        ? "border-emerald-300 bg-emerald-50 text-emerald-800"
                                                        : "border-slate-300 bg-white text-slate-700 hover:bg-slate-100"
                                                }`}
                                            >
                                                {isSaved ? `Saved in ${activeScopeKey}` : `Save to ${activeScopeKey}`}
                                            </button>

                                            <button
                                                type="button"
                                                onClick={() => {
                                                    const focus = m.topicHint || m.framework || "this topic"
                                                    askTutor(`Generate 10 similar ${getRegulatoryCouncilCode(user?.program)}-style multiple-choice exam questions (4 options A-D, clearly stated correct answer, and brief ${isAlliedHealthProgram(user?.program) ? "exam" : "clinical"} rationale) based on: ${focus}`)
                                                }}
                                                disabled={sending}
                                                className="rounded-lg border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition-colors"
                                            >
                                                +10 Similar MCQs
                                            </button>

                                            <div className="flex flex-wrap items-center gap-1.5 ml-auto">
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        exportAsPdf(
                                                            m.topicHint || m.framework || "NursifyGH Study Notes",
                                                            m.framework || "NursifyGH AI Tutor",
                                                            m.content
                                                        )
                                                    }
                                                    title="Download formatted PDF study sheet"
                                                    className="rounded-lg border border-red-200 bg-red-50 px-2.5 py-1 text-xs font-bold text-red-800 hover:bg-red-100"
                                                >
                                                    PDF
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        exportAsDocx(
                                                            m.topicHint || m.framework || "NursifyGH Study Notes",
                                                            m.framework || "NursifyGH AI Tutor",
                                                            m.content
                                                        )
                                                    }
                                                    title="Download Microsoft Word (.docx) document"
                                                    className="rounded-lg border border-blue-200 bg-blue-50 px-2.5 py-1 text-xs font-bold text-blue-800 hover:bg-blue-100"
                                                >
                                                    Word
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() =>
                                                        exportAsPptx(
                                                            m.topicHint || m.framework || "NursifyGH Lecture Slides",
                                                            m.framework || "NursifyGH AI Tutor",
                                                            m.content
                                                        )
                                                    }
                                                    title="Download PowerPoint (.pptx) slides"
                                                    className="rounded-lg border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-900 hover:bg-amber-100"
                                                >
                                                    Slides
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => handleCopy(m.id, m.content)}
                                                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-semibold text-slate-700 hover:bg-slate-100"
                                                >
                                                    {copiedId === m.id ? "Copied" : "Copy"}
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )
                        })}

                        {sending && (
                            <div className="rounded-2xl bg-slate-50 border border-slate-200 p-4 flex items-center gap-3">
                                <div className="flex gap-1.5">
                                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-600 animate-bounce" />
                                    <span
                                        className="h-2.5 w-2.5 rounded-full bg-emerald-600 animate-bounce"
                                        style={{ animationDelay: "150ms" }}
                                    />
                                    <span
                                        className="h-2.5 w-2.5 rounded-full bg-emerald-600 animate-bounce"
                                        style={{ animationDelay: "300ms" }}
                                    />
                                </div>
                                <span className="text-sm font-medium text-slate-700">
                                    {executiveMode
                                        ? "Executive AI is working on your request..."
                                        : `${dept.shortName} Mentor is thinking...`}
                                </span>
                            </div>
                        )}
                        <div ref={threadEndRef} />
                    </div>

                    {/* Composer */}
                    <form onSubmit={handleSubmit} className="pt-3 border-t border-slate-200 space-y-2.5">
                        {notice && (
                            <div
                                className={`rounded-xl px-3.5 py-2 text-xs font-semibold border ${
                                    notice.tone === "warn"
                                        ? "border-amber-300 bg-amber-50 text-amber-950"
                                        : "border-emerald-200 bg-emerald-50 text-emerald-900"
                                }`}
                            >
                                {notice.text}
                            </div>
                        )}

                        {attachedDoc && (
                            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/70 p-2.5">
                                <div className="flex items-center gap-3 min-w-0">
                                    <div className="h-11 w-11 rounded-lg bg-emerald-700 text-white flex items-center justify-center text-xs font-black shrink-0">
                                        {attachedDoc.ext}
                                    </div>
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-slate-900 truncate">
                                            {attachedDoc.name}
                                        </p>
                                        <div className="flex flex-wrap gap-1.5 mt-1">
                                            {[
                                                "Summarize all key points",
                                                "Explain simply step by step",
                                                "Set 10 N&MC MCQs from this file",
                                            ].map((quickDocPrompt) => (
                                                <button
                                                    key={quickDocPrompt}
                                                    type="button"
                                                    onClick={() => setPrompt(quickDocPrompt)}
                                                    className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50"
                                                >
                                                    {quickDocPrompt}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setAttachedDoc(null)}
                                    className="rounded-lg px-2 py-1 text-xs font-bold text-red-700 hover:bg-red-50 shrink-0"
                                >
                                    Remove
                                </button>
                            </div>
                        )}

                        {attachedImage && (
                            <div className="flex items-center justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50/60 p-2.5">
                                <div className="flex items-center gap-3 min-w-0">
                                    <img
                                        src={attachedImage}
                                        alt="Preview"
                                        className="h-14 w-14 rounded-lg object-cover border border-slate-300 shrink-0"
                                    />
                                    <div className="min-w-0">
                                        <p className="text-xs font-bold text-slate-900 truncate">
                                            {attachedImageName || "Selected image"}
                                        </p>
                                        <div className="flex flex-wrap gap-1.5 mt-1">
                                            {[
                                                "Describe & transcribe everything",
                                                "Solve & explain this",
                                                "Debug / fix what is shown",
                                            ].map((quickImgPrompt) => (
                                                <button
                                                    key={quickImgPrompt}
                                                    type="button"
                                                    onClick={() => setPrompt(quickImgPrompt)}
                                                    className="rounded-md bg-white border border-slate-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-50"
                                                >
                                                    {quickImgPrompt}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAttachedImage(null)
                                        setAttachedImageName("")
                                    }}
                                    className="rounded-lg px-2 py-1 text-xs font-bold text-red-700 hover:bg-red-50 shrink-0"
                                >
                                    Remove
                                </button>
                            </div>
                        )}

                        <div className="flex items-center justify-between text-xs text-slate-600 px-0.5">
                            <span>
                                {attachedImage || attachedDoc ? (
                                    <>Mode: <strong className="text-slate-900">Visual &amp; File Reader</strong></>
                                ) : selectedTool ? (
                                    <>Mode: <strong className="text-slate-900">{selectedTool.label}</strong></>
                                ) : (
                                    <>Mode: <strong className="text-slate-900">Open Mentor Conversation</strong></>
                                )}
                            </span>
                            <span>Live Camera, Files, Voice, or Text</span>
                        </div>

                        <div className="rounded-2xl border-2 border-slate-300 bg-white shadow-xs focus-within:border-emerald-600 focus-within:ring-4 focus-within:ring-emerald-500/15 transition-all overflow-hidden">
                            {/* Native camera capture fallback */}
                            <input
                                ref={cameraInputRef}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                capture="environment"
                                onChange={handleFilePicked}
                                className="hidden"
                            />

                            {/* Safe image & document picker */}
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.csv,image/jpeg,image/png,image/webp,image/gif,application/pdf"
                                onChange={handleFilePicked}
                                className="hidden"
                            />

                            <textarea
                                rows={4}
                                value={prompt}
                                onChange={(e) => setPrompt(e.target.value)}
                                onKeyDown={(e) => {
                                    if (e.key === "Enter" && !e.shiftKey && window.innerWidth >= 768) {
                                        e.preventDefault()
                                        askTutor(prompt)
                                    }
                                }}
                                placeholder={
                                    attachedImage || attachedDoc
                                        ? "Optional: ask a specific question about this photo or file..."
                                        : executiveMode
                                        ? "Ask your Personal Executive AI anything (code, business, HIM, exams, writing)..."
                                        : dept.placeholder
                                }
                                className="w-full min-h-[112px] max-h-56 resize-y rounded-t-2xl border-0 bg-white px-4 pt-3.5 pb-2.5 text-[15px] leading-relaxed text-slate-900 placeholder:text-slate-500 focus:outline-none"
                            />

                            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 bg-slate-50/80 px-3 py-2">
                                <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
                                    <button
                                        type="button"
                                        onClick={openLiveCamera}
                                        disabled={startingCamera}
                                        title="Open live camera to snap notes, questions, or diagrams"
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-300 bg-emerald-50/80 px-2.5 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100 transition-colors"
                                    >
                                        <span>{startingCamera ? "Starting..." : "Live Camera"}</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => fileInputRef.current?.click()}
                                        title="Upload safe image or study document (JPG, PNG, WebP, PDF, DOCX, PPTX, TXT, CSV)"
                                        className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-700 hover:border-emerald-600 hover:text-emerald-800 transition-colors"
                                    >
                                        <span>File / Photo</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            const base = prompt.trim() || (isAlliedHealth ? `Explain this ${getProgramShortCode(user?.program || "")} topic clearly step-by-step with exam pearls and key definitions.` : "Explain this nursing/midwifery topic clearly like a Ghanaian NMTC lecturer step-by-step with exam pearls.")
                                            askTutor(`Explain like an experienced Ghanaian NMTC lecturer (clear steps, clinical priorities, common exam traps): ${base}`)
                                        }}
                                        disabled={sending}
                                        className="inline-flex items-center gap-1 rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-800 hover:bg-slate-100 transition-colors"
                                    >
                                        <span>Lecturer Mode</span>
                                    </button>

                                    <button
                                        type="button"
                                        onClick={startVoiceDictation}
                                        title="Speak to your AI Assistant"
                                        className={`shrink-0 rounded-xl border px-3 py-2 text-xs font-bold flex items-center justify-center transition-colors ${
                                            isListening
                                                ? "border-red-300 bg-red-50 text-red-700 animate-pulse"
                                                : "border-slate-300 bg-white text-slate-700 hover:border-emerald-600 hover:text-emerald-800"
                                        }`}
                                    >
                                        <span>{isListening ? "Listening..." : "Mic"}</span>
                                    </button>
                                </div>

                                <Button type="submit" disabled={sending || (!prompt.trim() && !attachedImage && !attachedDoc)}>
                                    {sending ? "Working..." : "Send →"}
                                </Button>
                            </div>
                        </div>
                    </form>
                </div>
            </div>
        </AppShell>
    )
}
