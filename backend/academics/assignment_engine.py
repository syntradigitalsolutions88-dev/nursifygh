"""Print-Ready Nursing & Midwifery Academic Assignment, Care Plan & Practicum Generator."""

from __future__ import annotations
import re
from accounts.permissions import IsSubscribed

from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from academics.ghana_health_institutions import get_institution_grounding
from academics.tutor_views import TutorCoachView


NURSING_MIDWIFERY_INSTITUTIONS: dict[str, dict[str, str]] = {
    "nmtc_moh": {
        "name": "Nursing and Midwifery Training College (NMTC)",
        "affiliation": "Ministry of Health, Ghana • Nursing and Midwifery Council (N&MC) Accredited",
        "citation": "APA 7th Edition",
        "rubric_note": "Follow N&MC Ghana nursing/midwifery academic standards, NANDA-I care plan rigor, and Ghana Health Service Standard Treatment Guidelines (GHS STGs).",
    },
    "cohy_nursing": {
        "name": "College of Health, Yamfo — School of Nursing & Midwifery",
        "affiliation": "MoH / N&MC & UCC Affiliated • Nursing & Midwifery Track",
        "citation": "APA 7th Edition",
        "rubric_note": "Use formal nursing/midwifery academic prose, clear evidence-based arguments, and APA 7th citations.",
    },
    "cohk_nursing": {
        "name": "College of Health and Well-Being, Kintampo — Nursing & Midwifery",
        "affiliation": "MoH / N&MC Accredited • Nursing & Midwifery Track",
        "citation": "APA 7th Edition",
        "rubric_note": "Integrate clinical nursing/midwifery care with community and public health context under GHS STGs and APA 7th citations.",
    },
    "uhas_sonam": {
        "name": "University of Health and Allied Sciences (UHAS) — School of Nursing and Midwifery",
        "affiliation": "Ho, Volta Region • Nursing & Midwifery",
        "citation": "Vancouver Style",
        "rubric_note": "Use numbered Vancouver in-text citations [1], [2] and a matching numbered Vancouver reference list with clinical precision.",
    },
    "knust_nursing": {
        "name": "KNUST — Department of Nursing, College of Health Sciences",
        "affiliation": "Kumasi, Ashanti Region • Nursing & Midwifery",
        "citation": "APA 7th Edition",
        "rubric_note": "Write formal nursing/midwifery scholarly analysis with APA 7th author-date citations.",
    },
    "ug_sonam": {
        "name": "University of Ghana — School of Nursing and Midwifery",
        "affiliation": "Legon, Accra • Nursing & Midwifery",
        "citation": "APA 7th Edition",
        "rubric_note": "Maintain rigorous nursing/midwifery scholarship, clear structure, and APA 7th referencing.",
    },
    "ucc_sonam": {
        "name": "University of Cape Coast — School of Nursing and Midwifery",
        "affiliation": "Cape Coast, Central Region • Nursing & Midwifery",
        "citation": "APA 7th Edition",
        "rubric_note": "Follow formal nursing/midwifery academic structure and strict APA 7th referencing.",
    },
    "uds_sonam": {
        "name": "University for Development Studies — School of Nursing and Midwifery",
        "affiliation": "Tamale, Northern Region • Nursing & Midwifery",
        "citation": "Harvard Style",
        "rubric_note": "Use Harvard author-date citations (Author, Year) with strong clinical and community nursing/midwifery reasoning.",
    },
    "uenr_health": {
        "name": "University of Energy and Natural Resources (UENR) — Department of Nursing & Health Sciences",
        "affiliation": "Sunyani, Bono Region • Nursing & Health Sciences",
        "citation": "APA 7th Edition",
        "rubric_note": "Follow UENR academic standards with clear problem framing, Ghanaian clinical application, and APA 7th citations.",
    },
    "chag_private": {
        "name": "Christian Health / Private University Department of Nursing & Midwifery",
        "affiliation": "N&MC Accredited • Valley View / Central / Pentecost / Christian Service",
        "citation": "APA 7th Edition",
        "rubric_note": "Maintain ethical patient-centered scholarship, N&MC Ghana standards, and APA 7th citations.",
    },
}

DISALLOWED_NON_NURSING_TERMS = (
    "senior high",
    "shs",
    "jhs",
    "basic school",
    "tvet",
    "technical institute",
    "law school",
    "business school",
    "engineering faculty",
    "agriculture faculty",
)

AI_CLICHE_REPLACEMENTS: list[tuple[str, str]] = [
    (r"\bIn conclusion, it is paramount that\b", "In summary,"),
    (r"\bIt is crucial to note that\b", "Clinically,"),
    (r"\bIt is imperative that\b", "Nurses must ensure that"),
    (r"\bplays a crucial role in\b", "is central to"),
    (r"\bplays a pivotal role in\b", "directly supports"),
    (r"\bdelve into\b", "examine"),
    (r"\bdelving into\b", "examining"),
    (r"\bdelves into\b", "examines"),
    (r"\ba testament to\b", "evidence of"),
    (r"\brich tapestry of\b", "range of"),
    (r"\btapestry of\b", "network of"),
    (r"\bunderscores the importance of\b", "highlights the need for"),
    (r"\bunderscore the importance of\b", "highlight the need for"),
    (r"\bhealthcare landscape\b", "health system"),
    (r"\bever-evolving landscape\b", "changing clinical environment"),
    (r"\bnavigate the complexities of\b", "manage"),
    (r"\bfoster a culture of\b", "promote"),
    (r"\bmoreover,\s+", "In addition, "),
    (r"\bfurthermore,\s+", "Beyond this, "),
]


def _humanize_academic_prose(text: str) -> str:
    """Scrubs stiff AI stock phrases while preserving clinical accuracy and formatting."""
    cleaned = text.strip()
    for pattern, replacement in AI_CLICHE_REPLACEMENTS:
        cleaned = re.sub(pattern, replacement, cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"\n{3,}", "\n\n", cleaned)
    return cleaned


def _is_nursing_or_midwifery_context(institution: str, department: str, programme: str, clinical_track: str) -> bool:
    combined = f"{institution} {department} {programme} {clinical_track}".lower()
    if any(term in combined for term in DISALLOWED_NON_NURSING_TERMS):
        if not any(k in combined for k in ("nursing", "midwifery", "midwife", "nmtc", "sonam", "health")):
            return False
    return True


class AssignmentGenerateView(APIView):
    """Generates print-ready academic assignments, NANDA care plans, case studies, and practicum reports."""

    permission_classes = [permissions.IsAuthenticated, IsSubscribed]

    def post(self, request):
        user = request.user
        is_staff = bool(getattr(user, "is_staff", False) or getattr(user, "is_superuser", False))
        has_sub = bool(getattr(user, "has_active_subscription", False))
        if not (is_staff or has_sub):
            return Response(
                {
                    "detail": "Active Semester Pass or manual payment approval is required to generate print-ready assignments.",
                    "requires_payment": True,
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        data = request.data or {}
        preset_key = str(data.get("preset_id") or "nmtc_moh").strip().lower()
        standard = NURSING_MIDWIFERY_INSTITUTIONS.get(preset_key, NURSING_MIDWIFERY_INSTITUTIONS["nmtc_moh"])

        institution = str(data.get("institution") or standard["name"]).strip()[:180]
        department = str(data.get("department") or "School / Department of Nursing and Midwifery").strip()[:160]
        programme = str(data.get("programme") or getattr(user, "program", "General Nursing (RGN)")).strip()[:120]
        clinical_track = str(data.get("clinical_track") or "Medical-Surgical & Clinical Nursing").strip()[:120]
        level = str(data.get("level") or f"Level {getattr(user, 'level', 200)}").strip()[:40]
        course_code = str(data.get("course_code") or "").strip()[:40]
        course_title = str(data.get("course_title") or "").strip()[:160]
        assignment_type = str(data.get("assignment_type") or "ESSAY").strip().upper()
        citation_style = str(data.get("citation_style") or standard["citation"]).strip()[:60]
        word_target = str(data.get("word_target") or "1200-1500 words").strip()[:60]
        topic = str(data.get("topic") or "").strip()
        extra_instructions = str(data.get("extra_instructions") or "").strip()[:2500]
        reference_notes = str(data.get("reference_notes") or "").strip()[:12000]

        if not _is_nursing_or_midwifery_context(institution, department, programme, clinical_track):
            return Response(
                {
                    "detail": "Assignment Studio is dedicated strictly to Nursing, Midwifery, and Health Sciences schools and programmes.",
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        if not topic:
            return Response(
                {"detail": "Please enter the assignment question or topic."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        inst_grounding = ""
        try:
            inst_grounding = get_institution_grounding(institution) or ""
        except Exception:
            inst_grounding = ""

        if assignment_type == "CARE_PLAN":
            structure_instruction = (
                "Write a thorough, lecturer-ready Nursing/Midwifery Care Plan grounded in NANDA-I, NIC, NOC, N&MC Ghana, and GHS/WHO guidelines:\n"
                "## 1. Client / Maternal-Neonatal Assessment Summary\n"
                "Provide Biographical/Anonymized Summary, Subjective Data, Objective Data, Vital Signs / Obstetric or Clinical Parameters, and Key Nursing/Midwifery Findings.\n"
                "## 2. Prioritized Nursing Care Plan Matrix\n"
                "Present 3 to 4 prioritized nursing/midwifery diagnoses using a pipe-delimited table with these exact 5 columns:\n"
                "| Nursing Diagnosis | Expected Outcomes (SMART) | Nursing Interventions | Scientific Rationales | Evaluation |\n"
                "| --- | --- | --- | --- | --- |\n"
                "Ensure every diagnosis reflects accurate NANDA-I PES phrasing, measurable SMART outcomes, concrete nursing/midwifery actions, physiological/evidence rationales, and clear evaluation statements (no raw '|' inside cells).\n"
                "## 3. Health Education, Discharge & Follow-Up Plan\n"
                f"## 4. References ({citation_style})"
            )
        elif assignment_type == "CASE_STUDY":
            structure_instruction = (
                "Write a comprehensive Clinical Nursing / Midwifery Case Study aligned with Ghana Health Service Standard Treatment Guidelines (STGs) and WHO/N&MC standards:\n"
                "## 1. Introduction & Anonymized Case Presentation\n"
                "## 2. Pathophysiology / Physiological & Clinical Mechanisms\n"
                "## 3. Diagnostic, Laboratory & Clinical Investigations (include normal reference ranges and nursing/midwifery interpretation)\n"
                "## 4. Medical, Obstetric/Clinical & Nursing Management (GHS STGs & Nursing/Midwifery Care Priorities)\n"
                "## 5. Pharmacology & Drug Study Table\n"
                "Present 3 to 5 relevant medications using a pipe-delimited table with these exact 5 columns:\n"
                "| Drug Name | Class | Dose & Route | Mechanism of Action | Nursing Implications |\n"
                "| --- | --- | --- | --- | --- |\n"
                "Keep each cell concise and avoid raw '|' inside cells.\n"
                "## 6. Complications Prevention, Prognosis & Discharge Teaching\n"
                f"## 7. References ({citation_style})"
            )
        elif assignment_type == "SEMINAR":
            structure_instruction = (
                "Write a structured Nursing & Midwifery Seminar / Clinical Case Conference Brief:\n"
                "## 1. Seminar Objectives & Clinical Significance\n"
                "## 2. Core Nursing & Midwifery Analysis (5 to 6 well-structured '## Heading' sections covering pathophysiology/concepts, patient/maternal care, safety, and Ghanaian practice)\n"
                "## 3. Evidence-Based Recommendations for Practice\n"
                "## 4. Key Takeaways for Ward & Seminar Discussion\n"
                f"## 5. References ({citation_style})"
            )
        elif assignment_type == "PRACTICUM":
            structure_instruction = (
                "Write an authentic, formal Clinical Practicum / Ward & CHPS Rotation Report following Ghanaian Nursing & Midwifery college guidelines:\n"
                "## 1. Introduction & Clinical Facility / Unit Profile\n"
                "## 2. Practicum Objectives & Clinical Activities Performed\n"
                "## 3. Key Clinical Procedures & Patient Care Experiences\n"
                "## 4. Challenges Encountered & Professional Lessons Learned\n"
                "## 5. Conclusion & Recommendations for Clinical Training\n"
                f"## 6. References ({citation_style})"
            )
        else:
            structure_instruction = (
                "Write a rigorous, submission-ready Nursing or Midwifery academic essay / term paper:\n"
                "## 1. Introduction\n"
                "Present clinical/academic background, relevance to nursing/midwifery practice in Ghana, and a clear thesis statement.\n"
                "## 2. Thematic Nursing & Midwifery Analysis\n"
                "Organize into 3 to 5 clear '## Heading' sections with cohesive academic paragraphs, critical evaluation, patient safety/ethical considerations, "
                f"and accurate in-text citations in {citation_style} format.\n"
                "## 3. Conclusion & Nursing/Midwifery Recommendations\n"
                f"## 4. References ({citation_style})\n"
                f"Provide a complete, properly formatted {citation_style} reference list of real nursing/midwifery, GHS/MoH, and WHO sources."
            )

        prompt_parts = [
            "TASK: Produce an authoritative, original, print-ready academic paper strictly for a Ghanaian Nursing, Midwifery, or Health Sciences student.",
            f"INSTITUTION: {institution} ({standard['affiliation']})",
            f"DEPARTMENT: {department}",
            f"PROGRAMME & LEVEL: {programme} ({level})",
            f"CLINICAL TRACK / FOCUS: {clinical_track}",
            f"COURSE: {course_code} {course_title}".strip(),
            f"CITATION & RUBRIC STANDARD: {citation_style} — {standard['rubric_note']}",
            f"TARGET LENGTH: {word_target}",
            f"ASSIGNMENT QUESTION / TOPIC: {topic}",
            f"REQUIRED STRUCTURE:\n{structure_instruction}",
            "HUMAN-LIKE ACADEMIC WRITING & ANTI-AI-DETECTION RULES:",
            "- Write like a thoughtful, well-read Ghanaian nursing/midwifery student—never like a generic AI chatbot.",
            "- Vary sentence length and structure naturally; mix direct clinical statements with analytical explanation.",
            "- NEVER use cliché AI words or phrases such as 'delve', 'tapestry', 'paramount', 'underscore', 'pivotal', 'intricate', 'landscape', 'testament', 'foster', 'embark', or 'In conclusion, it is crucial'.",
            "- Ground discussions in authentic Ghanaian clinical realities (CHPS compounds, District and Regional Hospitals, NHIS, Ghana Health Service Standard Treatment Guidelines, and N&MC Ghana ethics).",
            "- Use '## Section Title' for main headings and full, cohesive paragraphs for essays and discussions.",
            "- Start directly with '## 1. Introduction' (or the first section heading). Never include conversational preambles.",
            "- Cite only real, verifiable textbooks and health authorities (WHO, Ghana Health Service, Ministry of Health Ghana, NANDA International, Brunner & Suddarth, Potter & Perry, Myles Textbook for Midwives). Never invent fake DOIs or broken URLs.",
        ]
        if inst_grounding:
            prompt_parts.append(f"VERIFIED INSTITUTION CONTEXT:\n{inst_grounding}")
        if extra_instructions:
            prompt_parts.append(f"LECTURER RUBRIC / SPECIFIC INSTRUCTIONS:\n{extra_instructions}")
        if reference_notes:
            prompt_parts.append(f"STUDENT LECTURE NOTES / CLINICAL CASE DATA:\n{reference_notes}")

        combined_prompt = "\n\n".join(prompt_parts)

        proxy_payload = {
            "prompt": combined_prompt,
            "department": f"Nursing & Midwifery — {programme} ({clinical_track})".strip(),
            "raw_academic_mode": True,
        }
        original_data = getattr(request, "_full_data", None)
        try:
            request._full_data = proxy_payload
            coach_response = TutorCoachView().post(request)
        finally:
            if original_data is not None:
                request._full_data = original_data

        if coach_response.status_code != 200:
            return coach_response

        resp_data = coach_response.data or {}
        raw_content = str(resp_data.get("reply") or "").strip()
        if not raw_content:
            return Response(
                {"detail": "The generator returned empty content. Please retry."},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        content = _humanize_academic_prose(raw_content)

        return Response(
            {
                "title": topic,
                "institution": institution,
                "department": department,
                "programme": programme,
                "clinical_track": clinical_track,
                "level": level,
                "course_code": course_code,
                "course_title": course_title,
                "citation_style": citation_style,
                "assignment_type": assignment_type,
                "content": content,
                "live_llm_used": bool(resp_data.get("live_llm_used", True)),
            },
            status=status.HTTP_200_OK,
        )


class CitationBuildView(APIView):
    """Formats pasted notes, articles, books, or guidelines into clean APA 7th, Vancouver, or Harvard citations."""

    permission_classes = [permissions.IsAuthenticated, IsSubscribed]

    def post(self, request):
        user = request.user
        is_staff = bool(getattr(user, "is_staff", False) or getattr(user, "is_superuser", False))
        has_sub = bool(getattr(user, "has_active_subscription", False))
        if not (is_staff or has_sub):
            return Response(
                {
                    "detail": "Active Semester Pass or manual payment approval is required to use the Reference & Citation Builder.",
                    "requires_payment": True,
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        data = request.data or {}
        raw_sources = str(data.get("raw_sources") or "").strip()[:12000]
        citation_style = str(data.get("citation_style") or "APA 7th Edition").strip()[:60]
        course_context = str(data.get("course_context") or "").strip()[:160]

        if not raw_sources:
            return Response(
                {"detail": "Paste your source details, notes, or reference snippets first."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        style_rules = {
            "APA 7th Edition": (
                "Format every reference strictly according to APA 7th Edition rules (Surname, Initial(s). (Year). Title in sentence case. "
                "Source/Publisher/Journal Volume(Issue), pages.) and provide matching author-date in-text citations (Author, Year)."
            ),
            "Vancouver Style": (
                "Format every reference strictly according to Vancouver biomedical/health citation rules (numbered [1], [2] in order; "
                "Author AA, Author BB. Title. Journal/Book. Year;Vol(Issue):Pages.) and provide matching numbered in-text citations [1]."
            ),
            "Harvard Style": (
                "Format every reference strictly according to Harvard referencing rules (Surname, Initial(s). (Year) Title. Place: Publisher.) "
                "and provide matching author-date in-text citations (Surname, Year)."
            ),
        }
        rule_detail = style_rules.get(citation_style, style_rules["APA 7th Edition"])

        prompt = "\n\n".join([
            "TASK: Convert the student's pasted sources or notes into clean, publication-grade nursing/midwifery academic citations.",
            f"CITATION STYLE: {citation_style}",
            f"FORMATTING RULE: {rule_detail}",
            f"COURSE / NURSING-MIDWIFERY CONTEXT: {course_context}" if course_context else "",
            "OUTPUT STRUCTURE:",
            "## In-Text Citations",
            "- List each source's ready-to-use in-text citation (parenthetical and narrative form).",
            "## References",
            "- List each formatted reference entry cleanly on its own line in alphabetical order (for APA/Harvard) or numerical order (for Vancouver).",
            "- Never invent fake DOIs, page numbers, or author names; if metadata is missing, format what is given and add [Verify edition/year].",
            f"PASTED SOURCES / NOTES:\n{raw_sources}",
        ]).strip()

        proxy_payload = {
            "prompt": prompt,
            "department": course_context or "Nursing & Midwifery Reference Builder",
            "raw_academic_mode": True,
        }
        original_data = getattr(request, "_full_data", None)
        try:
            request._full_data = proxy_payload
            coach_response = TutorCoachView().post(request)
        finally:
            if original_data is not None:
                request._full_data = original_data

        if coach_response.status_code != 200:
            return coach_response

        resp_data = coach_response.data or {}
        formatted = str(resp_data.get("reply") or "").strip()
        if not formatted:
            return Response(
                {"detail": "Could not format citations. Please try again."},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response(
            {
                "citation_style": citation_style,
                "formatted_citations": formatted,
            },
            status=status.HTTP_200_OK,
        )
