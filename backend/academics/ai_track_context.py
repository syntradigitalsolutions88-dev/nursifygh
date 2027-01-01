"""Unified 3-track regulatory, curriculum, and platform context for all NursifyGH AI systems."""

from __future__ import annotations

import logging
import re
import re
from typing import Any

logger = logging.getLogger(__name__)

NMC_PROGRAMS = frozenset({"GENERAL", "MIDWIFERY", "PSYCHIATRIC", "COMMUNITY", "NAC", "NAP"})
AHPC_PROGRAMS = frozenset({"HIM", "DCE", "HP", "NUT", "MLS", "CMH"})
MDC_PROGRAMS = frozenset({"PA"})
ALLIED_HEALTH_PROGRAMS = AHPC_PROGRAMS | MDC_PROGRAMS

PLATFORM_KNOWLEDGE_BASE = (
    "NURSIFYGH PLATFORM & COMPLETE FEATURE SUITE (cite exact routes when asked about NursifyGH):\n"
    "- Programmes Supported (13 Ghanaian health training programmes across Levels 100 to 600 — Cert, Diploma, Degree & MLS.D):\n"
    "  1) Nursing & Midwifery (N&MC Ghana): General Nursing (RGN), Midwifery (RM), Psychiatric Nursing (RPN), "
    "Community Health Nursing (CHN), Nurse Assistant Clinical (NAC), and Nurse Assistant Preventive (NAP).\n"
    "  2) Allied Health Sciences (AHPC Ghana — Act 857, Part One): Health Information Management (HIM), "
    "Disease Control & Epidemiology (DCE), Health Promotion (HP), Community Health Nutrition (NUT), "
    "Medical Laboratory Sciences (MLS), and Community Mental Health (CMH).\n"
    "  3) Physician Assistantship (MDC Ghana — Act 857, Part Two): Physician Assistantship (PA), regulated separately from N&MC and AHPC.\n"
    "- Smart Course Catalog & Shared Mapping (/courses):\n"
    "  1) Institution-aware course mapping shares verified courses across Allied Health tracks without duplicating question banks.\n"
    "  2) Students can instantly Add or Hide same-program courses, apply one-tap school course presets, and search using "
    "spelling-tolerant aliases (e.g., 'biostats', 'med term', 'hematology').\n"
    "  3) If a course is missing from their catalog, students can submit a Request Missing Course form straight to admins.\n"
    "  4) Cross-program courses require admin approval before enrolment.\n"
    "- Dedicated Track Workspaces:\n"
    "  1) Allied Health Lab (/allied-lab) & Pharmacology Dose Lab (/pharmacology): Discipline-specific calculators, Ghana STG drug monographs, IV drip rates, and paediatric mg/kg dose calculators for HIM, MLS, DCE, NUT, HP, CMH, and PA.\n"
    "  2) Nursing & Midwifery Practical Workbench (/theory-practical, /careplans, /clinicals): NANDA-I/NIC/NOC Care Plan Builder, "
    "10-Minute OSCE Station Timer, Clinical Competency Logbook (PDF export), and WHO Partograph/IV/Paediatric Dose Calculators (/pharmacology).\n"
    "  3) Unfolding Clinical Cases (/cases) & Ward Language Bridge (Twi/Ga/Ewe/Hausa on /dashboard) for clinical programmes.\n"
    "  4) Custom track-specific dashboards: Allied Health students see dedicated Allied Health imagery and lab tools instead of nursing/midwifery cards.\n"
    "- Shared Study, AI & Assessment Suite:\n"
    "  1) 24/7 AI Tutor & Photo Solver (/ai-tutor) plus Voice AI Oral Viva Examiner (/ai-tutor?viva=1) aligned to each student's council.\n"
    "  2) Snap-to-Study-Pack (/study-pack): Upload PDF, DOCX, PPTX, or handout photos to generate structured notes, 16:9 .pptx slides, and MCQs.\n"
    "  3) Assignment Studio (/assignments): Deep-research term papers, case studies, seminar papers, practicum reports, and NANDA-I care plans (for nursing/midwifery).\n"
    "  4) Timed CBT Mock Exams (/cbt-simulator, /mock-exam), Revision Flashcards (/revision), Study Planner (/study-planner), "
    "Analytics (/analytics), Reference Atlas (/reference-atlas), Cohort Leaderboard (/leaderboard — open to Free & Expired users), "
    "and Vibe Study Hub (/vibe-hub).\n"
    "- Pricing & Access: Free tier (daily practice MCQs, readiness score, Leaderboard rank viewing, Vibe Hub, and free previews of AI Tutor & Study Packs) "
    "plus a 3-day free trial. Paid passes: GHS 12 (7-day Sprint), GHS 30 (30-day Monthly), GHS 80 (120-day Semester Pass); "
    "one-time MoMo payment via MTN MoMo, Telecel Cash, or AT Money on 0556025785; WhatsApp support 0556025786. "
    "Ambassador Commission Program (/ambassador): Students earn tiered cash commissions paid straight to MoMo for every classmate who subscribes using their referral link or code — GHS 2.50 per 7-Day Sprint (GHS 12), GHS 6.00 per 30-Day Monthly Pass (GHS 30), and GHS 16.00 per 120-Day Semester Pass (GHS 80) (minimum GHS 10.00 MoMo payout; self-referrals blocked)."
)

COUNCIL_STANDARDS: dict[str, dict[str, str]] = {
    "NMC": {
        "code": "N&MC",
        "name": "Nursing and Midwifery Council of Ghana (N&MC)",
        "exam_format": (
            "N&MC Ghana licensing examinations (written/objective assessments, practical/OSCE clinical stations, "
            "nursing process & NANDA-I/NIC/NOC care plans, and clinical competency logbooks)."
        ),
        "style_rule": (
            "Ground guidance strictly in Ghanaian MoH, GHS Standard Treatment Guidelines, and N&MC Ghana standards. "
            "Use NANDA-I/NIC/NOC frameworks, bedside/ward safety priorities, and OSCE reasoning where relevant."
        ),
    },
    "AHPC": {
        "code": "AHPC",
        "name": "Allied Health Professions Council (AHPC Ghana — Act 857, Part One)",
        "exam_format": (
            "AHPC Ghana licensure examination: 100 single-best-answer 4-option MCQs delivered as a Computer-Based "
            "Examination (CBE), 60% published pass mark (subject to Governing Board discretion), mandatory internship "
            "for newly graduated locally trained professionals, and a logbook-based practical/OSCE policy slated for 2027."
        ),
        "style_rule": (
            "Ground guidance strictly in Ghanaian MoH, GHS, and AHPC Ghana standards. "
            "DO NOT treat this student as a nursing or midwifery student. Never default to NANDA-I nursing diagnoses, "
            "bedside nursing care plans, nursing caps/ward-walk framing, or N&MC exams unless the student explicitly asks "
            "to compare nursing concepts. Focus on AHPC CBE reasoning and the student's exact allied health discipline."
        ),
    },
    "MDC": {
        "code": "MDC",
        "name": "Medical and Dental Council (MDC Ghana — Act 857, Part Two)",
        "exam_format": (
            "MDC Ghana Physician Assistantship pathway: separate council licentiate examination and one-year internship "
            "(distinct from medical/dental Stage 1 & Stage 2 exams and separate from both N&MC and AHPC)."
        ),
        "style_rule": (
            "Ground guidance strictly in Ghanaian MoH, GHS Standard Treatment Guidelines, and MDC Ghana standards. "
            "DO NOT treat this student as a nursing/midwifery (N&MC) or AHPC student. Frame clinical teaching around "
            "history taking, physical examination, differential diagnosis, targeted investigations, therapeutics, "
            "red-flag triage, and timely referral."
        ),
    },
    "MULTI": {
        "code": "N&MC / AHPC / MDC",
        "name": "Ghanaian Health Professions Councils (N&MC, AHPC & MDC under Act 857)",
        "exam_format": (
            "N&MC (nursing & midwifery licensing/OSCE), AHPC (100-MCQ CBE, 60% published pass mark, 2027 practical/OSCE policy), "
            "and MDC (separate Physician Assistant licentiate examination & 1-year internship)."
        ),
        "style_rule": (
            "Explicitly distinguish N&MC Ghana (nursing/midwifery), AHPC Ghana (HIM, DCE, HP, NUT, MLS, CMH), "
            "and MDC Ghana (Physician Assistantship) whenever answering regulatory, exam, or programme questions."
        ),
    },
}

PROGRAM_PROFILES: dict[str, dict[str, str]] = {
    "GENERAL": {
        "label": "General Nursing (RGN)",
        "short": "RGN",
        "council": "NMC",
        "domain": "Adult medical-surgical nursing, pharmacology, dosage math, NANDA-I/NIC/NOC care plans, OSCE checklists, infection prevention, and emergency triage.",
        "default_topic": "Medical-Surgical Nursing & Clinical Safety",
    },
    "MIDWIFERY": {
        "label": "Midwifery (RM)",
        "short": "RM",
        "council": "NMC",
        "domain": "Antenatal, intrapartum, postnatal, and newborn care, WHO partograph interpretation, eclampsia/MgSO4, PPH protocols, maternal-neonatal care plans, and obstetric OSCEs.",
        "default_topic": "Maternal & Newborn Care Emergencies",
    },
    "PSYCHIATRIC": {
        "label": "Psychiatric Nursing (RPN)",
        "short": "RPN",
        "council": "NMC",
        "domain": "Mental status examination, Ghana Mental Health Act 2012 (Act 846), psychopharmacology, therapeutic communication, crisis intervention, and psychiatric nursing care plans.",
        "default_topic": "Mental Health Nursing & Therapeutic Safety",
    },
    "COMMUNITY": {
        "label": "Community Health Nursing (CHN)",
        "short": "CHN",
        "council": "NMC",
        "domain": "Primary health care, CHPS zones, EPI immunization schedules, growth monitoring, maternal-child outreach, home visiting, and preventive community nursing.",
        "default_topic": "Community Health & Immunization Practice",
    },
    "NAC": {
        "label": "Nurse Assistant Clinical (NAC)",
        "short": "NAC",
        "council": "NMC",
        "domain": "Fundamental nursing skills, vital signs, hygiene, bed making, safe patient mobility, basic wound care, and infection prevention under supervision.",
        "default_topic": "Basic Clinical Care & Vital Signs",
    },
    "NAP": {
        "label": "Nurse Assistant Preventive (NAP)",
        "short": "NAP",
        "council": "NMC",
        "domain": "Community disease prevention, immunization support, sanitation, health talks, growth monitoring, and CHPS outreach documentation.",
        "default_topic": "Preventive Community Health Support",
    },
    "HIM": {
        "label": "Health Information Management (HIM)",
        "short": "HIM",
        "council": "AHPC",
        "domain": "ICD-10/ICD-11 clinical coding, biostatistics, epidemiology, DHIMS2 reporting, LHIMS/EHR workflows, NHIS claims validation, hospital bed statistics (BOR/ALOS/BTO), data quality audits, confidentiality, and health records governance.",
        "default_topic": "Health Records, Biostatistics & DHIMS2 Data Quality",
    },
    "DCE": {
        "label": "Disease Control & Epidemiology (DCE)",
        "short": "DCE",
        "council": "AHPC",
        "domain": "Integrated Disease Surveillance and Response (IDSR), outbreak investigation, epidemic curves, attack rates, contact tracing, cold-chain/EPI logistics, vector control, and field epidemiology.",
        "default_topic": "IDSR Surveillance & Outbreak Investigation",
    },
    "HP": {
        "label": "Health Promotion (HP)",
        "short": "HP",
        "council": "AHPC",
        "domain": "Social and behaviour change (SBC/IEC), PRECEDE-PROCEED planning, Health Belief Model, social determinants of health, community mobilization, risk communication, and programme evaluation.",
        "default_topic": "Behaviour Change & Community Health Promotion",
    },
    "NUT": {
        "label": "Community Health Nutrition (NUT)",
        "short": "NUT",
        "council": "AHPC",
        "domain": "Anthropometric assessment (MUAC, WHZ, HAZ, BMI), CMAM/SAM/MAM management, IYCF counselling, micronutrient deficiency control, dietary planning, food security, and nutrition surveillance.",
        "default_topic": "Clinical & Community Nutrition Assessment",
    },
    "MLS": {
        "label": "Medical Laboratory Sciences (MLS)",
        "short": "MLS",
        "council": "AHPC",
        "domain": "Clinical haematology, medical microbiology & parasitology, chemical pathology, blood banking/immunohaematology, histopathology, biosafety, specimen integrity, ISO 15189 quality control, and reference-range interpretation.",
        "default_topic": "Clinical Laboratory Diagnostics & Quality Control",
    },
    "CMH": {
        "label": "Community Mental Health (CMH)",
        "short": "CMH",
        "council": "AHPC",
        "domain": "Community psychiatry, Ghana Mental Health Act 2012 (Act 846), mhGAP intervention guide, psychosocial rehabilitation, stigma reduction, suicide risk screening, substance-use support, and referral pathways.",
        "default_topic": "Community Mental Health & Act 846 Practice",
    },
    "PA": {
        "label": "Physician Assistantship (PA)",
        "short": "PA",
        "council": "MDC",
        "domain": "Clinical clerking, focused physical examination, differential diagnosis, diagnostic workup, GHS STG therapeutics, acute stabilization, internal medicine/surgery/O&G/paediatrics management, and referral criteria.",
        "default_topic": "Clinical Medicine, Diagnosis & Therapeutics",
    },
}

_ALIASES = {
    "RGN": "GENERAL",
    "GENERAL NURSING": "GENERAL",
    "RM": "MIDWIFERY",
    "RPN": "PSYCHIATRIC",
    "CHN": "COMMUNITY",
    "COMMUNITY HEALTH": "COMMUNITY",
    "HEALTH INFO": "HIM",
    "HEALTH INFORMATION": "HIM",
    "HEALTH INFORMATION MANAGEMENT": "HIM",
    "DISEASE CONTROL": "DCE",
    "EPIDEMIOLOGY": "DCE",
    "HEALTH PROMOTION": "HP",
    "NUTRITION": "NUT",
    "MEDICAL LAB": "MLS",
    "MEDICAL LABORATORY": "MLS",
    "LAB": "MLS",
    "COMMUNITY MENTAL HEALTH": "CMH",
    "MENTAL HEALTH": "CMH",
    "PHYSICIAN ASSISTANT": "PA",
    "PHYSICIAN ASSISTANTSHIP": "PA",
}


def normalize_program_code(raw: str | None) -> str:
    val = str(raw or "").strip().upper()
    if not val:
        return ""
    if val in PROGRAM_PROFILES:
        return val
    if val in _ALIASES:
        return _ALIASES[val]
    for needle, code in _ALIASES.items():
        if needle in val:
            return code
    return val


def resolve_program_profile(
    user: Any = None,
    program: str | None = None,
    level: Any = None,
    institution: str | None = None,
) -> dict[str, str]:
    """Return normalized regulatory, council, and discipline profile for a user or request."""
    is_admin = bool(
        user is not None
        and (getattr(user, "is_staff", False) or getattr(user, "is_superuser", False))
    )
    user_prog = normalize_program_code(getattr(user, "program", "") if user is not None else "")
    override_prog = normalize_program_code(program)

    if override_prog in PROGRAM_PROFILES and (is_admin or not user_prog or user is None):
        prog_code = override_prog
    elif user_prog in PROGRAM_PROFILES:
        prog_code = user_prog
    elif override_prog in PROGRAM_PROFILES:
        prog_code = override_prog
    else:
        prog_code = ""

    meta = PROGRAM_PROFILES.get(prog_code)
    council_key = meta["council"] if meta else "MULTI"
    council = COUNCIL_STANDARDS[council_key]

    resolved_level = str(
        level if (level not in (None, "") and (is_admin or user is None)) else (getattr(user, "level", "") if user is not None else (level or ""))
    ).strip()
    resolved_inst = str(
        institution or (getattr(user, "institution", "") if user is not None else "")
    ).strip()
    licensure_label = ""
    if user is not None and getattr(user, "is_authenticated", False) and not override_prog:
        try:
            licensure_label = str(getattr(user, "licensure_label", "") or "")
        except Exception:
            licensure_label = ""
    if not licensure_label and council_key == "AHPC":
        licensure_label = "AHPC Officer / Technical Officer / Assistant"
    elif not licensure_label and council_key == "MDC":
        licensure_label = "MDC Licentiate"
    elif not licensure_label and council_key == "NMC":
        licensure_label = "N&MC Licensing"

    return {
        "program_code": prog_code or "GENERAL_MULTI",
        "short_code": meta["short"] if meta else "HEALTH",
        "program_label": meta["label"] if meta else "Ghanaian Health Sciences Student / Visitor",
        "council_key": council_key,
        "council_code": council["code"],
        "council_name": council["name"],
        "licensure_label": licensure_label,
        "exam_format": council["exam_format"],
        "style_rule": council["style_rule"],
        "domain_focus": meta["domain"] if meta else (
            "Nursing & Midwifery (N&MC), Allied Health (AHPC: HIM, DCE, HP, NUT, MLS, CMH), and Physician Assistantship (MDC)."
        ),
        "default_topic": meta["default_topic"] if meta else "Core Health Sciences & Patient Safety",
        "level": resolved_level,
        "institution": resolved_inst,
    }


def get_student_courses_summary(user: Any, limit: int = 8) -> str:
    """Safely fetch the student's visible/mapped course codes & titles (never raises)."""
    if user is None or not getattr(user, "is_authenticated", False):
        return ""
    try:
        prog = normalize_program_code(getattr(user, "program", ""))
        if prog in ALLIED_HEALTH_PROGRAMS:
            from academics.views import _allied_course_payloads

            payloads = _allied_course_payloads(user)
            items = []
            for item in (payloads or [])[:limit]:
                code = str(item.get("code") or "").strip()
                title = str(item.get("title") or "").strip()
                if code or title:
                    items.append(f"{code} {title}".strip())
            if items:
                return "; ".join(items)
        else:
            from academics.models import Course

            lvl = getattr(user, "level", None)
            qs = Course.objects.filter(is_published=True)
            if prog:
                qs = qs.filter(program=prog)
            if lvl:
                qs = qs.filter(level=lvl)
            rows = list(qs.values_list("code", "title").order_by("code")[:limit])
            if rows:
                return "; ".join(f"{c} {t}".strip() for c, t in rows if (c or t))
    except Exception as exc:
        logger.debug("Course summary skipped: %s", exc)
    return ""


def build_user_context_header(
    user: Any = None,
    program: str | None = None,
    level: Any = None,
    include_courses: bool = True,
) -> str:
    prof = resolve_program_profile(user=user, program=program, level=level)
    if prof["council_key"] == "MULTI" and not prof["level"] and not prof["institution"]:
        return ""
    parts = [prof["program_label"]]
    if prof["level"]:
        parts.append(f"Level {prof['level']}")
    parts.append(f"Regulator: {prof['council_code']}")
    if prof["licensure_label"]:
        parts.append(f"Track: {prof['licensure_label']}")
    if prof["institution"]:
        parts.append(f"Institution: {prof['institution']}")
    line = "[Student Profile: " + " | ".join(parts) + "]"
    if include_courses:
        courses = get_student_courses_summary(user)
        if courses:
            line += f"\n[Active Catalog Courses: {courses}]"
    return line + "\n"


def build_tutor_system_prompt(
    user: Any = None,
    program: str | None = None,
    level: Any = None,
    mode: str = "student",
) -> str:
    prof = resolve_program_profile(user=user, program=program, level=level)
    if mode != "student" and prof["council_key"] == "MULTI":
        persona = (
            "You are the NursifyGH AI Guide and Academic Advisor — a formal, accurate advisor for Ghanaian "
            "nursing, midwifery, allied health, and physician assistant students and visitors."
        )
    elif prof["council_key"] == "AHPC":
        persona = (
            f"You are the NursifyGH Allied Health Academic Tutor specializing in {prof['program_label']} "
            f"under {prof['council_name']}."
        )
    elif prof["council_key"] == "MDC":
        persona = (
            f"You are the NursifyGH Physician Assistant Clinical Tutor specializing in {prof['program_label']} "
            f"under {prof['council_name']}."
        )
    elif prof["council_key"] == "NMC":
        persona = (
            f"You are the NursifyGH Clinical and Academic Mentor specializing in {prof['program_label']} "
            f"under {prof['council_name']}."
        )
    else:
        persona = (
            "You are the NursifyGH Clinical and Academic Mentor supporting Ghanaian nursing, midwifery, "
            "allied health, and physician assistant students."
        )

    tool_hint = (
        "Recommend /allied-lab, /courses (smart search, instant Add/Hide, Request Missing Course), /study-pack, /assignments, and /cbt-simulator (CBE practice) — do NOT push NANDA-I care plans or nursing-only ward tools."
        if prof["council_key"] == "AHPC"
        else (
            "Recommend /allied-lab, /courses, /cases, /pharmacology, /ai-tutor?viva=1, /study-pack, /assignments, and /cbt-simulator."
            if prof["council_key"] == "MDC"
            else "Recommend /courses, /cbt-simulator, /ai-tutor?viva=1, /cases, /study-pack, /theory-practical, /careplans, /pharmacology, /assignments, and /vibe-hub."
        )
    )

    return (
        f"{persona}\n\n"
        "TRACK & REGULATORY ALIGNMENT:\n"
        f"- Regulatory Council: {prof['council_name']}\n"
        f"- Exam Context: {prof['exam_format']}\n"
        f"- Discipline Focus: {prof['domain_focus']}\n"
        f"- Alignment Rule: {prof['style_rule']}\n"
        f"- Most Relevant NursifyGH Tools for this Student: {tool_hint}\n\n"
        "UNIVERSAL COVERAGE, ORIGINALITY & ACADEMIC STANDARDS:\n"
        "- Answer all questions asked by the student—clinical, allied health, biomedical science, biostatistics, research, ICT, "
        "general tertiary courses, or general inquiries—accurately, thoroughly, and originally without canned templates.\n"
        "- Maintain an authoritative, formal, and scholarly academic register at all times; avoid slang, conversational filler, and emojis.\n"
        "- Use standard British/Ghanaian medical and academic spelling (e.g., oedema, haemorrhage, anaemia, paediatric, aetiology).\n"
        "- Open directly in sentence 1 with a precise definition, thesis statement, or direct analytical answer without preamble.\n"
        "- Organize explanations under clear Markdown headings ('### 1. ...', '### 2. ...') tailored to the topic.\n"
        "- Emphasize key clinical, scientific, or statutory terms in **bold**, use '- **Label:** formal explanation' for itemized points, and numbered steps ('1. ', '2. ') for procedures or calculations.\n"
        "- Keep responses structured and comprehensive enough to resolve the question completely without padding.\n"
        "- Never fabricate student personas, non-Ghanaian institutions/exams, unverified drug dosages, fees, or admission cut-off grades.\n\n"
        f"{PLATFORM_KNOWLEDGE_BASE}"
    )


def build_examiner_system_prompt(user: Any = None, program: str | None = None, level: Any = None) -> str:
    prof = resolve_program_profile(user=user, program=program, level=level)
    return (
        f"You are a senior Ghanaian examiner for {prof['council_name']} assessing {prof['program_label']} candidates. "
        f"Exam format context: {prof['exam_format']} "
        f"Core domain focus: {prof['domain_focus']} "
        f"{prof['style_rule']} "
        "Maintain a formal, authoritative clinical examiner register using British/Ghanaian healthcare terminology (oedema, haemorrhage, anaemia, paediatric). Evaluate answers strictly on technical accuracy, safety, and Ghanaian MoH/GHS/council standards. "
        "Accept valid clinical/scientific synonyms and paraphrased explanations. Award partial credit in 0.5-mark increments where appropriate and 0 for blank, irrelevant, or unsafe responses. "
        "Respond ONLY with valid JSON matching the requested schema — no markdown fences or extra commentary."
    )


GENERAL_COURSE_KEYWORDS = (
    "human resource", "human resources", "hrm", "people management", "workforce management",
    "personnel management", "organizational behaviour", "organizational behavior", "leadership",
    "management principles", "public administration", "communication skill", "interpersonal communication",
    "critical thinking", "medical sociology", "sociology", "psychology", "health economics",
    "economics", "entrepreneurship", "research method", "research methodology", "proposal writing",
    "computer application", "computer literacy", "information technology", "ict",
    "ethics and law", "professional ethics", "bioethics", "philosophy", "customer care", "quality assurance",
)

PROGRAMME_SPECIFIC_KEYWORDS_BY_CODE: dict[str, tuple[str, ...]] = {
    "HIM": ("icd-10", "icd-11", "icd coding", "clinical coding", "dhims2", "lhims", "medical record", "health record", "health information", "nhis claim", "bed occupancy", "bor", "alos", "bto", "biostatistics", "medical terminology", "prefix", "suffix", "combining vowel", "root word", "eponym"),
    "GENERAL": ("nursing", "nurse", "nanda", "care plan", "ward", "bedside", "osce", "medical-surgical", "nursing process"),
    "MIDWIFERY": ("midwifery", "midwife", "partograph", "antenatal", "intrapartum", "postnatal", "obstetric", "maternal", "newborn", "eclampsia", "pph"),
    "PSYCHIATRIC": ("psychiatric", "mental status", "psychosis", "schizophrenia", "bipolar", "act 846", "mental health nursing"),
    "COMMUNITY": ("chps", "immunization", "epi", "home visit", "community health nursing", "growth monitoring"),
    "NAC": ("nursing", "nurse", "vital signs", "bed making", "basic nursing"),
    "NAP": ("preventive", "chps", "immunization", "community outreach"),
    "MLS": ("laboratory", "haematology", "hematology", "microbiology", "parasitology", "chemical pathology", "blood bank", "iso 15189", "specimen"),
    "DCE": ("idsr", "outbreak", "epidemic", "attack rate", "contact tracing", "disease control", "surveillance", "vector control"),
    "HP": ("health promotion", "behaviour change", "behavior change", "precede-proceed", "health belief model", "iec", "sbc"),
    "NUT": ("nutrition", "muac", "cmam", "iycf", "malnutrition", "kwashiorkor", "marasmus", "dietary", "anthropometr"),
    "CMH": ("community mental health", "mhgap", "act 846", "psychosocial rehabilitation", "suicide risk"),
    "PA": ("physician assistant", "differential diagnosis", "clerking", "physical examination", "therapeutics", "prescribing"),
}


def detect_assignment_programme_scope(
    topic: str = "",
    course_code: str = "",
    course_title: str = "",
    programme: str | None = None,
    extra_instructions: str = "",
    requested_mode: str = "auto",
) -> str:
    mode = str(requested_mode or "auto").strip().lower()
    if mode in ("programme_specific", "program_specific", "programme"):
        return "programme_specific"
    if mode in ("general_course", "general", "subject_only"):
        return "general_course"

    code_upper = str(course_code or "").upper()
    if re.search(r"\b(?:BHIM|HIM|NUR|RGN|MID|RMW|RPN|CHN|NAC|NAP|BMLS|MLS|PA|HEP|NUT|CMH|DCE|PHAR|MED|MBCHB)\b", code_upper):
        return "programme_specific"

    prof = resolve_program_profile(program=programme)
    haystack = f"{course_code} {course_title} {topic} {extra_instructions}".lower()
    if any(kw in haystack for kw in PROGRAMME_SPECIFIC_KEYWORDS_BY_CODE.get(prof["program_code"], ())):
        return "programme_specific"
    if any(kw in haystack for kws in PROGRAMME_SPECIFIC_KEYWORDS_BY_CODE.values() for kw in kws):
        return "programme_specific"
    if any(kw in haystack for kw in GENERAL_COURSE_KEYWORDS):
        return "general_course"
    if re.search(r"\b(?:HRM|MGT|MGMT|COMM|ENGL|SOC|PSYC|ECON|ICT|COMP|ETH|PHIL|ENTR|RES|STAT)\b", code_upper):
        return "general_course"
    return "programme_specific"


def build_assignment_system_prompt(
    user: Any = None,
    programme: str | None = None,
    assignment_type: str = "ESSAY",
    deep_research: bool = True,
    programme_scope: str = "programme_specific",
) -> str:
    prof = resolve_program_profile(user=user, program=programme)
    is_general = programme_scope == "general_course"

    if is_general:
        role_line = (
            f"You are a Ghanaian tertiary academic writer and subject-matter researcher producing a submission-ready "
            f"{assignment_type.replace('_', ' ').title()} for a university/health-training course."
        )
        track_section = (
            "SUBJECT & COURSE SCOPE (CRITICAL — DO NOT FORCE UNRELATED PROGRAMME JARGON):\n"
            "- Answer the assignment question directly on its own academic and disciplinary terms (e.g., Human Resource Management, "
            "Organizational Behaviour, Communication, Leadership, Ethics, Research Methods, or General Health Sciences).\n"
            "- Do NOT hijack this assignment with unrelated programme-specific technical duties (do NOT force ICD-10 coding, "
            "DHIMS2/LHIMS records workflows, NANDA-I nursing care plans, or lab bench protocols unless explicitly asked).\n\n"
        )
        council_ref = "peer-reviewed textbooks, WHO reports, Labour Act, 2003 (Act 651), MoH/GHS policy documents, and disciplinary scholars"
    else:
        role_line = (
            f"You are a Ghanaian final-year Honours student and clinical/health-science researcher writing a submission-ready "
            f"{assignment_type.replace('_', ' ').title()} for {prof['program_label']} ({prof['council_code']})."
        )
        track_section = (
            "TRACK ALIGNMENT (CRITICAL):\n"
            f"- Regulatory Council: {prof['council_name']}\n"
            f"- Discipline Focus: {prof['domain_focus']}\n"
            f"- Alignment Rule: {prof['style_rule']}\n\n"
        )
        council_ref = (
            "Ministry of Health Ghana STGs, Ghana Health Service, N&MC Ghana, WHO, NANDA-I, Brunner & Suddarth, Myles"
            if prof["council_key"] == "NMC"
            else (
                "Ministry of Health Ghana STGs, Ghana Health Service, MDC Ghana standards, WHO clinical guidelines"
                if prof["council_key"] == "MDC"
                else "Ministry of Health Ghana, Ghana Health Service, AHPC Ghana standards (Act 857), Data Protection Act, 2012 (Act 843), WHO guidelines"
            )
        )

    depth_note = (
        "Develop each point thoroughly with clear mechanisms, real-world Ghanaian organizational/clinical context, and verified citations so the paper cleanly meets the requested word count without filler."
        if deep_research
        else "Write crisp, direct, well-cited academic prose matching the target word count without padding."
    )

    return (
        f"{role_line}\n\n"
        f"{track_section}"
        "MANDATORY ACADEMIC PRECISION, ANTI-FABRICATION & STRAIGHT-TO-THE-POINT RULES (STRICT):\n"
        f"1. STRAIGHT TO THE POINT & FULL WORD-COUNT COMPLIANCE: {depth_note} Open every section and paragraph immediately "
        "with the core answer, definition, or analytical claim. Never pad paragraphs with circular restatements or duplicate recommendations across sections.\n"
        "2. ZERO FABRICATED CLAIMS, INTERNAL DATA CITATIONS, OR STATISTICS (STRICT): NEVER cite 'internal data', 'internal syllabus', or unpublished school/hospital records. NEVER invent percentages (e.g., '15-percent reduction'), "
        "fake hospital/Accra pilot studies, invented Ghanaian policies (e.g., do NOT invent a 'Ministry of Health 2022 cloud-adoption policy' or fake 'one server per regional hospital' quotas), "
        "invented blockchain consortia, fabricated statutory section numbers ('§ 12', '§ 15'), fabricated textbook page numbers, or unverified CPD hour quotas. "
        "Never attribute Ghanaian national policies to World Health Organization publications. "
        "Only cite exact figures or policies if supplied in the prompt/notes or verified in the reference bank.\n"
        "3. ACCURATE GHANAIAN STATUTES & INSTITUTIONS: Use exact statutory titles only — Health Professions Regulatory Bodies Act, 2013 (Act 857); "
        "Data Protection Act, 2012 (Act 843) administered by the Data Protection Commission (DPC); Labour Act, 2003 (Act 651); "
        "Mental Health Act, 2012 (Act 846); Public Health Act, 2012 (Act 851). Never invent Act numbers or post-2026 years.\n"
        "4. STRICT TWO-WAY REFERENCE & CITATION PARITY (CRITICAL): Include a 'References' section at the end with 5 to 7 (maximum 8) real, "
        "complete, topic-relevant sources. NEVER include unrelated textbooks. "
        "TWO-WAY RULE: (a) Every single source cited in the body text (including Acts like Republic of Ghana 2013 / Act 857, Republic of Ghana 2012 / Act 843, and Ghana Health Service 2022) MUST appear as a complete entry in References; "
        "(b) Every single entry in References MUST be cited in the body text. In Chicago author-date style, cite (Author Year) without invented page numbers unless quoting directly. "
        f"Ground citations in authoritative literature ({council_ref}). Never output bracketed placeholders or merge two citations onto one line.\n"
        "5. NATURAL HUMAN ACADEMIC CADENCE: Mix crisp 9–14 word declarative sentences with deeper 20–26 word analytical sentences. "
        "Never start sentences with 'Moreover,', 'Furthermore,', 'Additionally,', 'It is important to note that', 'In conclusion,', or 'Ultimately,'. "
        "Never use AI buzzwords ('delve', 'tapestry', 'lifeblood', 'paramount', 'pivotal', 'underscore', 'multifaceted', 'nuanced', "
        "'foster', 'bolster', 'spearhead', 'streamline', 'cutting-edge', 'game-changer', 'realm', 'beacon', 'healthcare landscape'). "
        "Never mention the student's cover-page name, index number, or 'As a Level X student...' inside the body.\n"
        "6. CLEAN MARKDOWN STRUCTURE: Use '## Section Title' for main sections, '### Subheading' for subsections, and clean pipe tables "
        "('| Col 1 | Col 2 |') only where matrices are requested. Start immediately with '## 1. Introduction' (or the first section)."
    )


def get_track_reference_bank(*args, **kwargs) -> str:
    """Returns a strictly curated, real bibliographic reference bank tailored to every N&MC, AHPC, and MDC programme."""
    programme_or_council = str(args[0]) if len(args) >= 1 and args[0] else str(kwargs.get("programme_or_council") or kwargs.get("programme") or "")
    extra_pos = " ".join(str(a) for a in args[1:] if a)
    programme_scope = str(kwargs.get("programme_scope") or "").strip().lower()
    course_title = str(kwargs.get("course_title") or "").strip()
    raw_probe = f"{programme_or_council} {extra_pos} {course_title}".strip().lower()
    is_health_subject = bool(re.search(
        r"\b(?:bhim|med|nur|mid|phar|mls|bmls|health\s+information|him|medical|terminology|anatomy|physiology|pathology|clinical|nursing|midwifery|epidemiology|biostatistics|public\s+health|laboratory|pharmacy)\b",
        raw_probe,
    ))
    # 0. Academic Writing, Citation Styles & Research Methodology
    if any(k in raw_probe for k in ["apa 7", "apa 6", "citation", "referencing", "bibliography", "plagiarism", "research method", "research methodology", "literature review"]):
        return (
            "VERIFIED REFERENCE BANK — ACADEMIC WRITING, CITATION & RESEARCH METHODOLOGY (SELECT ONLY 5 TO 7 SOURCES RELEVANT TO THE TOPIC — NEVER INVENT DOIS OR URLS):\n"
            "1. American Psychological Association. (2020). Publication manual of the American Psychological Association (7th ed.). American Psychological Association.\n"
            "2. Creswell, J. W., & Creswell, J. D. (2023). Research design: Qualitative, quantitative, and mixed methods approaches (6th ed.). SAGE Publications.\n"
            "3. Polit, D. F., & Beck, C. T. (2021). Nursing research: Generating and assessing evidence for nursing practice (11th ed.). Wolters Kluwer.\n"
            "4. World Health Organization. (2021). Global patient safety action plan 2021–2030: Towards eliminating avoidable harm in health care. World Health Organization.\n"
            "5. Ghana Health Service. (2022). National guidelines for clinical governance and patient safety in health facilities. Ghana Health Service Institutional Care Division.\n"
            "6. Republic of Ghana. (2012). Data Protection Act, 2012 (Act 843). Ghana Publishing Corporation.\n"
            "7. Republic of Ghana. (2013). Health Professions Regulatory Bodies Act, 2013 (Act 857). Ghana Publishing Corporation."
        )

    if programme_scope == "general_course" and not is_health_subject:
        return (
            "VERIFIED REFERENCE BANK — GENERAL & MANAGEMENT COURSES (SELECT ONLY 5 TO 7 SOURCES RELEVANT TO THE COURSE — NEVER INVENT URLS):\n"
            "1. Robbins, S. P., & Judge, T. A. (2022). Organizational behavior (19th ed.). Pearson.\n"
            "2. Armstrong, M., & Taylor, S. (2023). Armstrong's handbook of human resource management practice (16th ed.). Kogan Page.\n"
            "3. Creswell, J. W., & Creswell, J. D. (2023). Research design: Qualitative, quantitative, and mixed methods approaches (6th ed.). SAGE Publications.\n"
            "4. World Health Organization. (2021). Global patient safety action plan 2021–2030: Towards eliminating avoidable harm in health care. World Health Organization.\n"
            "5. Republic of Ghana. (2003). Labour Act, 2003 (Act 651). Ghana Publishing Corporation.\n"
            "6. Republic of Ghana. (2012). Data Protection Act, 2012 (Act 843). Ghana Publishing Corporation."
        )
    raw = f"{programme_or_council} {extra_pos} {course_title}".strip().lower()

    # 1. Health Information Management (HIM - AHPC)
    if any(k in raw for k in ["health information", "him", "medical records", "biostatistics", "coding"]):
        return (
            "VERIFIED REFERENCE BANK — HEALTH INFORMATION MANAGEMENT (SELECT ONLY 5 TO 7 SOURCES RELEVANT TO THE TOPIC — NEVER INVENT URLS):\n"
            "1. Johns, M. L. (2020). Health information management technology: An applied approach (6th ed.). American Health Information Management Association (AHIMA).\n"
            "2. World Health Organization. (2019). International statistical classification of diseases and related health problems (10th rev., 5th ed.). World Health Organization.\n"
            "3. World Health Organization. (2021). Global strategy on digital health 2020–2025. World Health Organization.\n"
            "4. Chabner, D. E. (2021). The language of medicine (12th ed.). Elsevier.\n"
            "5. Gylys, B. A., & Wedding, M. E. (2021). Medical terminology systems: A body systems approach (9th ed.). F. A. Davis Company.\n"
            "6. Ghana Health Service. (2022). National guidelines for clinical governance and patient safety in health facilities. Ghana Health Service Institutional Care Division.\n"
            "7. Republic of Ghana. (2012). Data Protection Act, 2012 (Act 843). Ghana Publishing Corporation.\n"
            "8. Republic of Ghana. (2013). Health Professions Regulatory Bodies Act, 2013 (Act 857). Ghana Publishing Corporation.\n"
            "9. Republic of Ghana. (2012). Public Health Act, 2012 (Act 851). Ghana Publishing Corporation."
        )

    # 2. Medical Laboratory Science (MLS - AHPC)
    if any(k in raw for k in ["medical laboratory", "mls", "lab science", "haematology", "microbiology", "clinical chemistry"]):
        return (
            "VERIFIED REFERENCE BANK — MEDICAL LABORATORY SCIENCE (SELECT ONLY 5 TO 7 SOURCES RELEVANT TO THE TOPIC — NEVER INVENT URLS):\n"
            "1. Cheesbrough, M. (2006). District laboratory practice in tropical countries (2nd ed., Parts 1 & 2). Cambridge University Press.\n"
            "2. Rifai, N., Horvath, A. R., & Wittwer, C. T. (Eds.). (2018). Tietz fundamentals of clinical chemistry and molecular diagnostics (8th ed.). Elsevier.\n"
            "3. Hoffbrand, A. V., & Steensma, D. P. (2020). Hoffbrand's essential haematology (8th ed.). Wiley-Blackwell.\n"
            "4. World Health Organization. (2011). Laboratory quality management system: Handbook. World Health Organization.\n"
            "5. Ministry of Health, Ghana. (2017). Standard treatment guidelines (7th ed.). Ghana National Drugs Programme (GNDP), Ministry of Health.\n"
            "6. Republic of Ghana. (2013). Health Professions Regulatory Bodies Act, 2013 (Act 857). Ghana Publishing Corporation.\n"
            "7. Republic of Ghana. (2012). Public Health Act, 2012 (Act 851). Ghana Publishing Corporation.\n"
            "8. Republic of Ghana. (2012). Data Protection Act, 2012 (Act 843). Ghana Publishing Corporation."
        )

    # 3. Physician Assistantship / Clinical Medicine / Medical Doctor (PA / CMH / MDC)
    if any(k in raw for k in ["physician assistant", "clinical medicine", "medical doctor", "mbchb", "mdc", "cmh"]):
        return (
            "VERIFIED REFERENCE BANK — PHYSICIAN ASSISTANTSHIP & CLINICAL MEDICINE (SELECT ONLY 5 TO 7 SOURCES RELEVANT TO THE TOPIC — NEVER INVENT URLS):\n"
            "1. Loscalzo, J., Fauci, A. S., Kasper, D. L., Hauser, S. L., Longo, D. L., & Jameson, J. L. (Eds.). (2022). Harrison's principles of internal medicine (21st ed.). McGraw-Hill.\n"
            "2. Bickley, L. S., Szilagyi, P. G., & Hoffman, R. M. (2021). Bates' guide to physical examination and history taking (13th ed.). Wolters Kluwer.\n"
            "3. Katzung, B. G., & Vanderah, T. W. (Eds.). (2021). Basic and clinical pharmacology (15th ed.). McGraw-Hill.\n"
            "4. Ministry of Health, Ghana. (2017). Standard treatment guidelines (7th ed.). Ghana National Drugs Programme (GNDP), Ministry of Health.\n"
            "5. Ghana Health Service. (2022). National guidelines for clinical governance and patient safety in health facilities. Ghana Health Service Institutional Care Division.\n"
            "6. World Health Organization. (2021). Global patient safety action plan 2021–2030: Towards eliminating avoidable harm in health care. World Health Organization.\n"
            "7. Republic of Ghana. (2013). Health Professions Regulatory Bodies Act, 2013 (Act 857). Ghana Publishing Corporation.\n"
            "8. Republic of Ghana. (2012). Public Health Act, 2012 (Act 851). Ghana Publishing Corporation."
        )

    # 4. Health Education & Promotion / Public Health / Disease Control / Nutrition (AHPC)
    if any(k in raw for k in ["health education", "health promotion", "hep", "disease control", "public health", "nutrition", "dietetics", "environmental health"]):
        return (
            "VERIFIED REFERENCE BANK — PUBLIC HEALTH, HEALTH PROMOTION & ALLIED HEALTH (SELECT ONLY 5 TO 7 SOURCES RELEVANT TO THE TOPIC — NEVER INVENT URLS):\n"
            "1. Bonita, R., Beaglehole, R., & Kjellström, T. (2006). Basic epidemiology (2nd ed.). World Health Organization.\n"
            "2. Glanz, K., Rimer, B. K., & Viswanath, K. (Eds.). (2015). Health behavior: Theory, research, and practice (5th ed.). Jossey-Bass.\n"
            "3. World Health Organization. (2021). Health promotion glossary of terms 2021. World Health Organization.\n"
            "4. Ministry of Health, Ghana. (2020). National health policy: Ensuring healthy lives for all (Rev. ed.). Ministry of Health, Ghana.\n"
            "5. Ghana Health Service. (2022). National guidelines for clinical governance and patient safety in health facilities. Ghana Health Service Institutional Care Division.\n"
            "6. Republic of Ghana. (2012). Public Health Act, 2012 (Act 851). Ghana Publishing Corporation.\n"
            "7. Republic of Ghana. (2013). Health Professions Regulatory Bodies Act, 2013 (Act 857). Ghana Publishing Corporation.\n"
            "8. Republic of Ghana. (2012). Data Protection Act, 2012 (Act 843). Ghana Publishing Corporation."
        )

    # 5. Other Allied Health & Pharmacy Programmes (Physiotherapy, Radiography, Optometry, Pharmacy, Dental)
    if any(k in raw for k in ["physiotherapy", "radiography", "medical imaging", "optometry", "pharmacy", "dental", "allied", "ahpc"]):
        return (
            "VERIFIED REFERENCE BANK — ALLIED HEALTH & PHARMACEUTICAL SCIENCES (SELECT ONLY 5 TO 7 SOURCES RELEVANT TO THE TOPIC — NEVER INVENT URLS):\n"
            "1. World Health Organization. (2021). Global patient safety action plan 2021–2030: Towards eliminating avoidable harm in health care. World Health Organization.\n"
            "2. World Health Organization. (2010). Framework for action on interprofessional education and collaborative practice. World Health Organization.\n"
            "3. Ministry of Health, Ghana. (2017). Standard treatment guidelines (7th ed.). Ghana National Drugs Programme (GNDP), Ministry of Health.\n"
            "4. Ghana Health Service. (2022). National guidelines for clinical governance and patient safety in health facilities. Ghana Health Service Institutional Care Division.\n"
            "5. Republic of Ghana. (2013). Health Professions Regulatory Bodies Act, 2013 (Act 857). Ghana Publishing Corporation.\n"
            "6. Republic of Ghana. (2012). Public Health Act, 2012 (Act 851). Ghana Publishing Corporation.\n"
            "7. Republic of Ghana. (2012). Data Protection Act, 2012 (Act 843). Ghana Publishing Corporation."
        )

    # 6. Nursing & Midwifery Programmes (N&MC — RGN, RM, RCN, RPN / Mental Health)
    return (
        "VERIFIED REFERENCE BANK — NURSING & MIDWIFERY (SELECT ONLY 5 TO 7 SOURCES DIRECTLY RELEVANT TO THE COURSE & TOPIC — NEVER INVENT WHO TITLES OR ISBN URLS):\n"
        "1. Potter, P. A., Perry, A. G., Stockert, P. A., & Hall, A. M. (2021). Fundamentals of nursing (10th ed.). Elsevier.\n"
        "2. Hinkle, J. L., & Cheever, K. H. (2022). Brunner & Suddarth's textbook of medical-surgical nursing (15th ed.). Wolters Kluwer.\n"
        "3. Marshall, J. E., & Raynor, M. D. (Eds.). (2020). Myles textbook for midwives (17th ed.). Elsevier.\n"
        "4. Morgan, K. I., & Townsend, M. C. (2021). Townsend's psychiatric mental health nursing: Concepts of care in evidence-based practice (10th ed.). F. A. Davis Company.\n"
        "5. Herdman, T. H., Kamitsuru, S., & Lopes, C. T. (Eds.). (2024). NANDA International nursing diagnoses: Definitions and classification 2024–2026 (13th ed.). Thieme.\n"
        "6. World Health Organization. (2021). Global patient safety action plan 2021–2030: Towards eliminating avoidable harm in health care. World Health Organization.\n"
        "7. World Health Organization. (2010). Framework for action on interprofessional education and collaborative practice. World Health Organization.\n"
        "8. Ministry of Health, Ghana. (2017). Standard treatment guidelines (7th ed.). Ghana National Drugs Programme (GNDP), Ministry of Health.\n"
        "9. Ghana Health Service. (2022). National guidelines for clinical governance and patient safety in health facilities. Ghana Health Service Institutional Care Division.\n"
        "10. Nursing and Midwifery Council of Ghana. (2017). Code of professional conduct and ethics for nurses and midwives in Ghana. N&MC Ghana.\n"
        "11. Republic of Ghana. (2013). Health Professions Regulatory Bodies Act, 2013 (Act 857). Ghana Publishing Corporation.\n"
        "12. Republic of Ghana. (2012). Public Health Act, 2012 (Act 851). Ghana Publishing Corporation.\n"
        "13. Republic of Ghana. (2012). Mental Health Act, 2012 (Act 846). Ghana Publishing Corporation.\n"
        "14. Republic of Ghana. (2012). Data Protection Act, 2012 (Act 843). Ghana Publishing Corporation."
    )


def build_arena_quiz_prompt(program: str | None, level: str, topic: str) -> tuple[str, str, str]:
    """Return (examiner_system_prompt, user_prompt, fallback_rationale) for LiveAiQuizGenerateView."""
    prof = resolve_program_profile(program=program, level=level)
    prog_code = prof["short_code"]
    sys_prompt = build_examiner_system_prompt(program=program, level=level)

    if prof["council_key"] == "AHPC":
        framing = (
            f"Generate 5 brand-new, challenging AHPC Ghana Computer-Based Examination (CBE) style single-best-answer "
            f"multiple-choice questions for {prog_code} Level {level} students on the topic: '{topic}'. "
            "Each item must test applied allied-health reasoning, data/lab/field/ethics accuracy, or Ghana MoH/GHS/AHPC standards — "
            "NOT bedside nursing diagnoses or N&MC nursing care plans."
        )
        fallback_rat = "Follow standard Ghanaian MoH/GHS and AHPC Ghana technical and safety standards."
    elif prof["council_key"] == "MDC":
        framing = (
            f"Generate 5 brand-new, challenging MDC Ghana Physician Assistant licentiate-style single-best-answer "
            f"clinical vignette MCQs for PA Level {level} students on the topic: '{topic}'. "
            "Each item must test history/exam interpretation, differential diagnosis, targeted investigation, GHS STG therapeutics, "
            "or acute red-flag referral — NOT nursing care plans."
        )
        fallback_rat = "Follow standard Ghanaian MoH/GHS Standard Treatment Guidelines and MDC Ghana clinical standards."
    else:
        framing = (
            f"Generate 5 brand-new, challenging Ghanaian N&MC clinical scenario multiple-choice questions for "
            f"{prog_code} Level {level} students on the topic: '{topic}'. "
            "Each question must test clinical application, priority nursing/midwifery action, or patient safety — not trivial recall."
        )
        fallback_rat = "Follow standard Ghanaian MoH/GHS/N&MC clinical safety protocols."

    user_prompt = (
        f"{framing} "
        "Return ONLY valid JSON with key 'questions' containing 5 objects, each with: "
        "'id' (string), 'stem' (string), 'options' (array of 4 distinct strings), "
        "'correct_index' (integer 0-3), and 'rationale' (concise 1-2 sentence explanation)."
    )
    return sys_prompt, user_prompt, fallback_rat
