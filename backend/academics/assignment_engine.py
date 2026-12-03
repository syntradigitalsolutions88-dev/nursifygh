"""Dedicated Print-Ready Academic Assignment & Care Plan Generator for Ghanaian Tertiary Institutions."""

from __future__ import annotations

from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

from academics.ghana_health_institutions import get_institution_grounding
from academics.tutor_views import TutorCoachView


INSTITUTION_STANDARDS: dict[str, dict[str, str]] = {
    "cohy": {
        "name": "College of Health, Yamfo",
        "affiliation": "Affiliated to University of Cape Coast (UCC) • Ministry of Health, Ghana",
        "citation": "APA 7th Edition",
        "typography": "Times New Roman 12pt, 1.5 line spacing, 1-inch margins, A4",
        "rubric_note": "Follow UCC-affiliated academic writing standards with formal paragraphs, critical analysis, and APA 7th in-text citations.",
    },
    "nmtc_moh": {
        "name": "Nursing and Midwifery Training College (MoH / N&MC)",
        "affiliation": "Ministry of Health, Ghana • Regulated by Nursing and Midwifery Council (N&MC)",
        "citation": "APA 7th Edition",
        "typography": "Times New Roman 12pt, 1.5 line spacing, 1-inch margins, A4",
        "rubric_note": "Align all nursing diagnoses with NANDA-I terminology and medical/nursing interventions with Ghana Health Service Standard Treatment Guidelines (GHS STGs).",
    },
    "cohk": {
        "name": "College of Health and Well-Being, Kintampo",
        "affiliation": "Ministry of Health, Ghana • GTEC Accredited",
        "citation": "APA 7th Edition",
        "typography": "Times New Roman 12pt, 1.5 line spacing, 1-inch margins, A4",
        "rubric_note": "Emphasize public health, primary care, and Ghanaian health system context alongside APA 7th citations.",
    },
    "uhas": {
        "name": "University of Health and Allied Sciences (UHAS)",
        "affiliation": "Ho, Volta Region, Ghana",
        "citation": "Vancouver Style",
        "typography": "Times New Roman 12pt, double spacing (2.0), 1-inch margins, A4",
        "rubric_note": "Use numbered Vancouver in-text citations [1], [2] in order of appearance and a matching numbered Vancouver reference list.",
    },
    "knust": {
        "name": "Kwame Nkrumah University of Science and Technology (KNUST)",
        "affiliation": "College of Health Sciences, Kumasi, Ghana",
        "citation": "APA 7th Edition",
        "typography": "Times New Roman 12pt, double spacing (2.0), 1-inch margins, A4",
        "rubric_note": "Use formal academic synthesis with APA 7th author-date citations and peer-reviewed clinical/scientific literature.",
    },
    "ug": {
        "name": "University of Ghana (UG, Legon)",
        "affiliation": "College of Health Sciences, Accra, Ghana",
        "citation": "APA 7th Edition",
        "typography": "Times New Roman 12pt, double spacing (2.0), 1-inch margins, A4",
        "rubric_note": "Use formal University of Ghana academic style with critical discussion, clear thesis statement, and APA 7th references.",
    },
    "ucc": {
        "name": "University of Cape Coast (UCC)",
        "affiliation": "College of Health and Allied Sciences, Cape Coast, Ghana",
        "citation": "APA 7th Edition",
        "typography": "Times New Roman 12pt, double spacing (2.0), 1-inch margins, A4",
        "rubric_note": "Follow UCC academic formatting rules: formal prose, clear section headings, and strict APA 7th referencing.",
    },
    "uds": {
        "name": "University for Development Studies (UDS)",
        "affiliation": "Tamale, Northern Region, Ghana",
        "citation": "Harvard Style",
        "typography": "Times New Roman 12pt, 1.5 line spacing, 1-inch margins, A4",
        "rubric_note": "Use Harvard author-date referencing (Author, Year) and integrate community-based health perspectives.",
    },
}


class AssignmentGenerateView(APIView):
    """Generates print-ready, school-compliant academic assignments, care plans, and case studies."""

    permission_classes = [permissions.IsAuthenticated]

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
        standard = INSTITUTION_STANDARDS.get(preset_key, INSTITUTION_STANDARDS["nmtc_moh"])

        institution = str(
            data.get("institution")
            or standard["name"]
            or getattr(user, "institution", "")
        ).strip()[:180]
        department = str(data.get("department") or "School / Department of Nursing and Midwifery").strip()[:160]
        programme = str(data.get("programme") or "Registered General Nursing (RGN) / Midwifery (RM)").strip()[:120]
        level = str(data.get("level") or f"Level {getattr(user, 'level', 200)}").strip()[:40]
        course_code = str(data.get("course_code") or "").strip()[:40]
        course_title = str(data.get("course_title") or "").strip()[:160]
        assignment_type = str(data.get("assignment_type") or "ESSAY").strip().upper()
        citation_style = str(data.get("citation_style") or standard["citation"]).strip()[:60]
        word_target = str(data.get("word_target") or "1200-1500 words").strip()[:60]
        topic = str(data.get("topic") or "").strip()
        extra_instructions = str(data.get("extra_instructions") or "").strip()[:2500]
        reference_notes = str(data.get("reference_notes") or "").strip()[:12000]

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
                "Write a comprehensive, submission-ready Nursing Care Plan grounded in NANDA-I, NIC, NOC, and Ghana MoH/GHS standards with:\n"
                "## 1. Clinical Scenario & Patient Assessment Summary\n"
                "Summarize Subjective Data, Objective Data, Vital Signs, and Key Clinical Findings.\n"
                "## 2. Prioritized Nursing Care Plan Matrix\n"
                "Present 3 to 4 prioritized nursing diagnoses using pipe-delimited table rows with these exact 5 columns:\n"
                "| Nursing Diagnosis | Expected Outcomes (SMART) | Nursing Interventions | Scientific Rationales | Evaluation |\n"
                "| --- | --- | --- | --- | --- |\n"
                "Each row must contain concise, well-structured clinical text for that diagnosis (avoid raw pipe characters inside cell text).\n"
                "## 3. Client & Family Health Education / Discharge Plan\n"
                f"## 4. References ({citation_style})"
            )
        elif assignment_type == "CASE_STUDY":
            structure_instruction = (
                "Write a formal Clinical Case Study / Practicum Report aligned with Ghana Health Service Standard Treatment Guidelines (STGs) with:\n"
                "## 1. Introduction & Anonymized Client Profile\n"
                "## 2. Pathophysiology & Clinical Manifestations\n"
                "## 3. Diagnostic & Laboratory Investigations (include normal reference ranges and clinical interpretation)\n"
                "## 4. Medical & Nursing Management (Ghana GHS STG Protocols)\n"
                "## 5. Pharmacology & Drug Study Table\n"
                "Present 3 to 5 administered/relevant medications using a pipe-delimited table with these exact 5 columns:\n"
                "| Drug Name | Class | Dose & Route | Mechanism of Action | Nursing Implications |\n"
                "| --- | --- | --- | --- | --- |\n"
                "Keep each cell concise and avoid raw pipe characters inside cell text.\n"
                "## 6. Prognosis, Follow-Up & Conclusion\n"
                f"## 7. References ({citation_style})"
            )
        elif assignment_type == "SEMINAR":
            structure_instruction = (
                "Write a structured Seminar / Group Presentation Report & Executive Brief with:\n"
                "## 1. Executive Overview & Learning Objectives\n"
                "## 2. Core Concepts & Ghanaian Institutional/Clinical Application (5 to 7 clear '## Heading' sections with concise analytical points)\n"
                "## 3. Practical Implications & Recommendations\n"
                "## 4. Summary Takeaways\n"
                f"## 5. References ({citation_style})"
            )
        else:
            structure_instruction = (
                "Write a rigorous, submission-ready academic term paper / essay with:\n"
                "## 1. Introduction\n"
                "Establish background, Ghanaian clinical/academic relevance, and a clear thesis statement outlining the paper's scope.\n"
                "## 2. Thematic Body Sections\n"
                "Organize into 3 to 5 descriptive '## Heading' sections. Write cohesive, well-developed academic paragraphs with critical analysis, "
                f"evidence-based arguments, and accurate in-text citations in {citation_style} format.\n"
                "## 3. Conclusion & Recommendations\n"
                f"## 4. References ({citation_style})\n"
                f"Provide a complete, properly formatted {citation_style} reference list of real academic, MoH/GHS, and WHO sources."
            )

        prompt_parts = [
            "TASK: Produce an original, print-ready nursing or midwifery academic assignment for a Ghanaian nursing/midwifery student, aligned with N&MC, GHS, and WHO nursing/midwifery standards.",
            f"INSTITUTION: {institution} ({standard['affiliation']})",
            f"DEPARTMENT: {department}",
            f"PROGRAMME & LEVEL: {programme} ({level})",
            f"COURSE: {course_code} {course_title}".strip(),
            f"INSTITUTIONAL RUBRIC & CITATION STANDARD: {citation_style} — {standard['rubric_note']}",
            f"TARGET LENGTH: {word_target}",
            f"ASSIGNMENT QUESTION / TOPIC: {topic}",
            f"REQUIRED ACADEMIC STRUCTURE:\n{structure_instruction}",
            "ACADEMIC INTEGRITY & FORMATTING RULES:",
            "- Write in formal, natural academic British/Ghanaian English ready to print and submit directly to a lecturer.",
            "- Use '## Section Title' for main section headings and '- Item' only where itemized clinical/analytical points improve clarity; use full, cohesive academic paragraphs for essays and discussions.",
            "- Never include conversational filler like 'Here is your assignment' or 'Sure'. Begin immediately with the academic paper.",
            "- Never invent fake legislation or unverified drug dosages; align clinical content strictly with Ghana MoH/GHS STGs and WHO guidelines.",
        ]
        if inst_grounding:
            prompt_parts.append(f"VERIFIED INSTITUTION CONTEXT:\n{inst_grounding}")
        if extra_instructions:
            prompt_parts.append(f"LECTURER RUBRIC / SPECIFIC INSTRUCTIONS:\n{extra_instructions}")
        if reference_notes:
            prompt_parts.append(f"STUDENT LECTURE NOTES / SOURCE MATERIAL:\n{reference_notes}")

        combined_prompt = "\n\n".join(prompt_parts)

        proxy_payload = {
            "prompt": combined_prompt,
            "department": f"{programme} — {course_code} {course_title}".strip(" —"),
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
        content = str(resp_data.get("reply") or "").strip()
        if not content:
            return Response(
                {"detail": "The generator returned empty content. Please retry."},
                status=status.HTTP_502_BAD_GATEWAY,
            )

        return Response(
            {
                "title": topic,
                "institution": institution,
                "department": department,
                "programme": programme,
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

    permission_classes = [permissions.IsAuthenticated]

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
                "Source/Publisher/Journal Volume(Issue), pages. DOI/URL where applicable) and provide matching author-date in-text citations "
                "such as (Author, Year) or Author (Year)."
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
            "TASK: Convert the student's pasted sources or notes into clean, publication-grade academic citations.",
            f"CITATION STYLE: {citation_style}",
            f"FORMATTING RULE: {rule_detail}",
            f"COURSE / DISCIPLINE CONTEXT: {course_context}" if course_context else "",
            "OUTPUT STRUCTURE:",
            "## In-Text Citations",
            "- List each source's ready-to-use in-text citation (both parenthetical and narrative form where helpful).",
            "## Reference List",
            "- List each formatted reference entry cleanly on its own line in alphabetical order (for APA/Harvard) or numerical order (for Vancouver).",
            "- Do not invent fake DOIs, page numbers, or author names; if a pasted note lacks bibliographic metadata, format what is clearly given and add a brief [Verify details] tag.",
            f"PASTED SOURCES / NOTES:\n{raw_sources}",
        ]).strip()

        proxy_payload = {
            "prompt": prompt,
            "department": course_context or "Academic Reference Builder",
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
