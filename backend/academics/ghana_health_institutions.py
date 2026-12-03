"""Verified reference knowledge base and lookup helper for Ghanaian Health Training Institutions."""

from __future__ import annotations
import re

INSTITUTION_RECORDS: list[dict[str, object]] = [
    {
        "id": "cohy",
        "aliases": [
            "cohy",
            "yamfo",
            "college of health yamfo",
            "college of health, yamfo",
            "yamfo college of health",
            "college of health sciences yamfo",
        ],
        "record": (
            "VERIFIED RECORD — College of Health, Yamfo (CoHY):\n"
            "• Full Name: College of Health, Yamfo (CoHY)\n"
            "• Location & Region: Yamfo, Tano North Municipality, Ahafo Region, Ghana (along the Sunyani–Kumasi corridor).\n"
            "• Affiliation & Regulation: Public tertiary health training institution under the Ministry of Health (MoH), Ghana; "
            "affiliated with the University of Cape Coast (UCC) for Bachelor of Science degree awards; accredited by the Ghana "
            "Tertiary Education Commission (GTEC); programmes regulated by the Medical and Dental Council (MDC) and the Allied "
            "Health Professions Council (AHPC).\n"
            "• Programmes Offered (7 B.Sc. Programmes):\n"
            "  1. B.Sc. Health Information Management (HIM)\n"
            "  2. B.Sc. Physician Assistantship (Medical)\n"
            "  3. B.Sc. Community Mental Health\n"
            "  4. B.Sc. Community Health Nutrition\n"
            "  5. B.Sc. Disease Control and Epidemiology\n"
            "  6. B.Sc. Medical Laboratory Sciences\n"
            "  7. B.Sc. Health Promotion\n"
            "• Admissions & Official Contact: Applications are submitted online via the Ministry of Health (MoH) Health Training "
            "Institutions Portal (register.healthtraining.gov.gh / healthtraining.gov.gh) using an MoH admissions e-voucher. "
            "Official Website: cohy.edu.gh | Official Email: info@cohy.edu.gh."
        ),
    },
    {
        "id": "cohk",
        "aliases": [
            "cohk",
            "kintampo",
            "college of health kintampo",
            "college of health and well-being",
            "college of health and wellbeing",
            "kintampo college of health",
        ],
        "record": (
            "VERIFIED RECORD — College of Health and Well-Being, Kintampo (CoHK):\n"
            "• Full Name: College of Health and Well-Being, Kintampo (CoHK)\n"
            "• Location & Region: Kintampo, Kintampo North Municipality, Bono East Region, Ghana.\n"
            "• Affiliation & Regulation: Premier public health and allied-health training college under the Ministry of Health (MoH), "
            "Ghana; affiliated with Ghanaian public universities (UCC, UDS, KNUST) for degree programmes; accredited by GTEC and "
            "regulated by the Medical and Dental Council (MDC) and Allied Health Professions Council (AHPC).\n"
            "• Programmes Offered: Degree and diploma programmes in Physician Assistantship (Medical and Dental), Health Information "
            "Management (HIM), Disease Control and Epidemiology, Community Health Nutrition, Health Promotion, Medical Laboratory "
            "Technology, Community Mental Health, Field Epidemiology, and Health Records Management.\n"
            "• Admissions & Contact: Applications are processed through the Ministry of Health (MoH) Health Training Institutions "
            "Portal (register.healthtraining.gov.gh / healthtraining.gov.gh)."
        ),
    },
    {
        "id": "berekum_nmtc",
        "aliases": [
            "holy family nmtc",
            "berekum nmtc",
            "holy family nursing",
            "berekum nursing",
            "holy family midwifery",
        ],
        "record": (
            "VERIFIED RECORD — Holy Family Nursing and Midwifery Training College, Berekum:\n"
            "• Location & Region: Berekum, Berekum East Municipality, Bono Region, Ghana (affiliated with Holy Family Hospital, Berekum).\n"
            "• Affiliation & Regulation: Accredited mission health training institution under CHAG / Ministry of Health (MoH), "
            "regulated by the Nursing and Midwifery Council of Ghana (N&MC).\n"
            "• Programmes Offered: Registered General Nursing (RGN) and Registered Midwifery (RM).\n"
            "• Admissions: Via the Ministry of Health (MoH) Health Training Institutions Portal (register.healthtraining.gov.gh)."
        ),
    },
]

GHANA_HEALTH_INSTITUTIONS_KB = """
VERIFIED GHANA HEALTH TRAINING INSTITUTIONS (HTIs), NMTCs, UNIVERSITIES & N&MC REFERENCE KNOWLEDGE:

1. MINISTRY OF HEALTH (MoH) UNIFIED HEALTH TRAINING PORTAL:
• Official Admissions Portal: register.healthtraining.gov.gh (and healthtraining.gov.gh).
• Regulating Councils: Nursing and Midwifery Council of Ghana (N&MC) for nursing and midwifery programmes; Allied Health Professions Council (AHPC) and Medical and Dental Council (MDC) for allied health and physician assistantship programmes; Ghana Tertiary Education Commission (GTEC) for tertiary accreditation.
• Entry Requirements: WASSCE/SSSCE passes (A1–C6 / A–D) in Core English, Core Mathematics, and Integrated Science plus 3 relevant Elective subjects (such as Biology, Chemistry, Physics, Elective Mathematics, or approved General Arts/Home Economics electives depending on the programme), followed by an MoH selection interview.

2. SPECIALIZED & DEGREE-AWARDING COLLEGES OF HEALTH (MoH):
• College of Health, Yamfo (CoHY): Yamfo, Tano North Municipality, Ahafo Region, Ghana. Affiliated to UCC; regulated by MDC & AHPC. Offers 7 B.Sc. programmes: B.Sc. Health Information Management, B.Sc. Physician Assistantship (Medical), B.Sc. Community Mental Health, B.Sc. Community Health Nutrition, B.Sc. Disease Control and Epidemiology, B.Sc. Medical Laboratory Sciences, and B.Sc. Health Promotion. Website: cohy.edu.gh | Email: info@cohy.edu.gh.
• College of Health and Well-Being, Kintampo (CoHK): Kintampo, Bono East Region, Ghana. Affiliated to UCC/UDS/KNUST; regulated by MDC & AHPC. Offers Physician Assistantship (Medical & Dental), Health Information Management, Disease Control, Nutrition, Health Promotion, Medical Laboratory Technology, Community Mental Health, and Field Epidemiology.
• Schools of Hygiene (Accra, Ho, Tamale): Environmental Health and Sanitation training under MoH.

3. ACCREDITED NURSING & MIDWIFERY TRAINING COLLEGES (NMTCs) BY REGION:
• Greater Accra Region: Korle-Bu NMTC (Accra), 37 Military Hospital NMTC (Accra), Pantang Nurses' Training College (Psychiatric Nursing - RPN), Greater Accra Regional Hospital (Ridge) NMTC, Tema NMTC.
• Ashanti Region: Kumasi NMTC (Komfo Anokye), SDA NMTC Kwadaso (Kumasi), Mampong Midwifery Training College, Agogo Presbyterian NMTC, Tepa NMTC, Kokofu NMTC, Bekwai NMTC, Offinso NMTC.
• Bono, Bono East & Ahafo Regions: Holy Family NMTC Berekum (Bono), Sunyani NMTC (Bono), Holy Family NMTC Techiman (Bono East), Seikwa NMTC (Bono), Sampa NMTC (Bono), Dormaa Presbyterian NMTC (Bono), Drobo NMTC (Bono), Goaso NMTC (Ahafo), Dadiesoaba NMTC (Ahafo), Ntotroso College of Nursing (Ahafo), Krobo-Techiman NMTC (Bono East).
• Central Region: Cape Coast NMTC, Ankaful Psychiatric Nurses' Training College (RPN - Cape Coast), Winneba Community Health NTC (CHN), Twifo Praso NMTC, Dunkwa-on-Offin NMTC.
• Eastern Region: Koforidua NMTC, Atibie NMTC, Akim Oda Community Health NTC, Nkawkaw Holy Family NMTC, Asesewa NMTC, Odumase-Krobo CHNTC.
• Western & Western North Regions: Sekondi NMTC, Tarkwa NMTC, Esiama CHNTC, Sefwi Wiawso NMTC, Bibiani NMTC.
• Volta & Oti Regions: Ho NMTC, Hohoe Midwifery Training College, Keta NMTC, Anloga NMTC, Krachi NMTC (Oti).
• Northern, Savannah & North East Regions: Tamale NMTC, Tamale Community Health NTC, Yendi NMTC, Gushegu NMTC, Damongo NMTC (Savannah), Bole NMTC (Savannah), Nalerigu College of Nursing and Midwifery (North East).
• Upper East & Upper West Regions: Bolgatanga NMTC, Bawku Presbyterian NMTC, Navrongo Community Health NTC, Zuarungu NMTC, Jirapa NMTC (Upper West), Wa NMTC (Upper West), Lawra NMTC (Upper West), Nandom NMTC (Upper West).

4. GHANAIAN UNIVERSITIES OFFERING B.Sc. NURSING, MIDWIFERY & ALLIED HEALTH:
• Public Universities: University of Ghana (Legon), KNUST (Kumasi), University of Cape Coast (UCC), University of Health and Allied Sciences (UHAS, Ho), University for Development Studies (UDS, Tamale).
• Private & Mission Universities: Catholic University of Ghana (Fiapre-Sunyani), Valley View University, Central University, Pentecost University, Presbyterian University Ghana, Garden City University College.

5. THE 6 CORE N&MC PROGRAMMES SUPPORTED ON NURSIFYGH:
• RGN: Registered General Nursing (3-year Diploma)
• RM: Registered Midwifery (3-year Diploma)
• RPN: Registered Mental / Psychiatric Nursing (3-year Diploma)
• CHN: Registered Community Health Nursing (2-year Certificate / Diploma track)
• NAC: Nurse Assistant Clinical (2-year Certificate)
• NAP: Nurse Assistant Preventive (2-year Certificate)
"""


def get_institution_grounding(query: str) -> str:
    """Return exact verified institutional record(s) when a Ghanaian health institution is mentioned."""
    q = re.sub(r"[^a-z0-9\s-]", " ", (query or "").lower())
    q = re.sub(r"\s+", " ", q).strip()
    if not q:
        return ""

    matched_blocks: list[str] = []
    for item in INSTITUTION_RECORDS:
        aliases = item["aliases"]
        for alias in aliases:
            if re.search(rf"(?:^|\b){re.escape(str(alias))}(?:\b|$)", q):
                matched_blocks.append(str(item["record"]))
                break

    if matched_blocks:
        return (
            "VERIFIED INSTITUTIONAL DATA (USE ONLY THESE FACTS; DO NOT INVENT ANY PHONE NUMBERS, "
            "WEBSITES, EMAILS, REGIONS, OR PROGRAMMES NOT STATED HERE):\n\n"
            + "\n\n".join(matched_blocks)
        )

    if re.search(
        r"\b(nmtc|college of health|nursing training|midwifery training|health training|"
        r"accredited nursing|accredited midwifery|moh portal|healthtraining)\b",
        q,
    ):
        return (
            "VERIFIED GHANA HEALTH TRAINING INSTITUTIONS DIRECTORY (USE ONLY THESE VERIFIED FACTS; "
            "DO NOT INVENT PHONE NUMBERS, WEBSITES, OR UNLISTED DETAILS):\n"
            + GHANA_HEALTH_INSTITUTIONS_KB
        )

    return ""
