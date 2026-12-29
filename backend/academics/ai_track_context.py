"""Unified 3-track regulatory, curriculum, and platform context for all NursifyGH AI systems."""

from __future__ import annotations

import logging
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


def build_assignment_system_prompt(
    user: Any = None,
    programme: str | None = None,
    assignment_type: str = "ESSAY",
    deep_research: bool = True,
) -> str:
    prof = resolve_program_profile(user=user, program=programme)
    council_ref = (
        "Ministry of Health Ghana STGs, Ghana Health Service, N&MC Ghana, WHO, NANDA-I, Brunner & Suddarth, Myles"
        if prof["council_key"] == "NMC"
        else (
            "Ministry of Health Ghana STGs, Ghana Health Service, MDC Ghana standards, WHO clinical guidelines"
            if prof["council_key"] == "MDC"
            else "Ministry of Health Ghana, Ghana Health Service, AHPC Ghana standards (Act 857), WHO technical guidelines, DHIMS2/LHIMS/IDSR/ISO 15189 as relevant to the discipline"
        )
    )
    depth_note = (
        "Write thorough, deeply reasoned academic paragraphs with mechanisms, real Ghanaian health-system examples, policy context, and verified citations so the paper genuinely hits the requested word count."
        if deep_research
        else "Write clear, concise, well-cited academic prose matching the target word count."
    )
    return (
        f"You are a Ghanaian final-year Honours student and clinical/health-science researcher writing a submission-ready "
        f"{assignment_type.replace('_', ' ').title()} for {prof['program_label']} ({prof['council_code']}).\n\n"
        "TRACK ALIGNMENT (CRITICAL):\n"
        f"- Regulatory Council: {prof['council_name']}\n"
        f"- Discipline Focus: {prof['domain_focus']}\n"
        f"- Alignment Rule: {prof['style_rule']}\n\n"
        "MANDATORY HUMAN WRITING & ANTI-AI CADENCE RULES (STRICT):\n"
        f"1. FULL WORD-COUNT COMPLIANCE: {depth_note}\n"
        "2. NATURAL SENTENCE BURSTINESS & RHYTHM: Vary sentence length deliberately the way a real human scholar writes. "
        "Mix crisp 8–12 word declarative sentences with longer 20–28 word analytical sentences that explain clinical or operational mechanisms. "
        "Never produce monotonous paragraphs where every sentence has the same length or structure.\n"
        "3. ZERO AI SIGNPOSTING OR FORMULAIC TRANSITIONS: Never start sentences with 'Moreover,', 'Furthermore,', 'Additionally,', "
        "'It is important to note that', 'It is worth mentioning that', 'In today's fast-paced', 'In conclusion,', 'To sum up,', or 'Ultimately,'. "
        "Never end sentences with participial crutches like ', thereby ensuring...', ', thus allowing...', or ', highlighting the importance of...'. "
        "Never use AI buzzwords ('delve', 'tapestry', 'lifeblood', 'paramount', 'pivotal', 'underscore', 'multifaceted', 'nuanced', "
        "'foster', 'bolster', 'spearhead', 'streamline', 'cutting-edge', 'game-changer', 'realm', 'beacon', 'healthcare landscape').\n"
        "4. DIRECT GHANAIAN ACADEMIC & CLINICAL GROUNDING: Open every paragraph with a concrete claim, physiological mechanism, or "
        "Ghanaian health-system reality (district hospitals, CHPS compounds, NHIS claims vetting, DHIMS2/LHIMS records, MoH STGs) rather than "
        "generic textbook throat-clearing. Never mention cover-page details in the body.\n"
        f"5. VERIFIED EVIDENCE & ZERO PLACEHOLDERS: Ground arguments in authoritative literature ({council_ref}). "
        "Never output bracketed placeholders like '[Verify year]' or '[Insert source]'.\n"
        "6. CLEAN MARKDOWN STRUCTURE: Use '## Section Title' for main sections, '### Subheading' for subsections, and clean pipe tables "
        "('| Col 1 | Col 2 |') where matrices are requested. Start immediately with '## 1. Introduction' (or the first section)."
    )


def get_track_reference_bank(programme: str | None, default_bank: str) -> str:
    prof = resolve_program_profile(program=programme)
    if prof["council_key"] == "NMC":
        return default_bank
    if prof["council_key"] == "MDC":
        return (
            "VERIFIED REFERENCE BANK (USE REAL, COMPLETE CITATIONS — NEVER OUTPUT BRACKETED PLACEHOLDERS):\n"
            "1. Ministry of Health, Ghana. (2017). Standard treatment guidelines (7th ed.). Ghana National Drugs Programme (GNDP), Ministry of Health.\n"
            "2. Ghana Health Service. (2022). National guidelines for clinical governance and patient safety in health facilities. Ghana Health Service Institutional Care Division.\n"
            "3. Republic of Ghana. (2013). Health Professions Regulatory Bodies Act, 2013 (Act 857) — Part Two: Medical and Dental Council.\n"
            "4. World Health Organization. (2023). Primary health care measurement framework and indicators: Monitoring health systems through a primary health care lens. World Health Organization.\n"
            "5. World Health Organization. (2022). Global strategy on digital health 2020–2025. World Health Organization. https://www.who.int/publications/i/item/9789240020924"
        )
    return (
        "VERIFIED REFERENCE BANK (USE REAL, COMPLETE CITATIONS — NEVER OUTPUT BRACKETED PLACEHOLDERS):\n"
        "1. Republic of Ghana. (2013). Health Professions Regulatory Bodies Act, 2013 (Act 857) — Part One: Allied Health Professions Council.\n"
        "2. Allied Health Professions Council (AHPC), Ghana. AHPC examination policy and professional registration standards. https://ahpc.gov.gh\n"
        "3. Ministry of Health, Ghana. (2017). Standard treatment guidelines (7th ed.). Ghana National Drugs Programme (GNDP), Ministry of Health.\n"
        "4. Ghana Health Service. (2022). National guidelines for clinical governance and patient safety in health facilities. Ghana Health Service Institutional Care Division.\n"
        "5. World Health Organization. (2022). Global strategy on digital health 2020–2025. World Health Organization. https://www.who.int/publications/i/item/9789240020924\n"
        "6. World Health Organization. (2023). Primary health care measurement framework and indicators: Monitoring health systems through a primary health care lens. World Health Organization."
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
