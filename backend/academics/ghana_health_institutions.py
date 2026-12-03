"""Verified reference knowledge base and lookup helper for Ghanaian Health Training Institutions."""

from __future__ import annotations
import re

INSTITUTION_RECORDS: list[dict[str, object]] = [
    {
        "id": "cohy",
        "aliases": ["cohy", "yamfo", "college of health yamfo", "college of health, yamfo", "yamfo college of health"],
        "record": (
            "VERIFIED RECORD — College of Health, Yamfo (CoHY):\n"
            "• Location & Region: Yamfo, Tano North Municipality, Ahafo Region, Ghana.\n"
            "• Affiliation & Regulation: Public tertiary institution under the Ministry of Health (MoH), Ghana; affiliated with "
            "the University of Cape Coast (UCC); accredited by GTEC; programmes regulated by MDC and AHPC.\n"
            "• Programmes Offered (7 B.Sc. Programmes): B.Sc. Health Information Management (HIM), B.Sc. Physician Assistantship "
            "(Medical), B.Sc. Community Mental Health, B.Sc. Community Health Nutrition, B.Sc. Disease Control and Epidemiology, "
            "B.Sc. Medical Laboratory Sciences, and B.Sc. Health Promotion.\n"
            "• Admissions & Official Contact: Online via the MoH Health Training Portal (register.healthtraining.gov.gh). "
            "Website: cohy.edu.gh | Email: info@cohy.edu.gh."
        ),
    },
    {
        "id": "cohk",
        "aliases": ["cohk", "kintampo", "college of health kintampo", "college of health and well-being", "college of health and wellbeing"],
        "record": (
            "VERIFIED RECORD — College of Health and Well-Being, Kintampo (CoHK):\n"
            "• Location & Region: Kintampo, Kintampo North Municipality, Bono East Region, Ghana.\n"
            "• Affiliation & Regulation: Public health and allied-health training college under the Ministry of Health (MoH), "
            "Ghana; affiliated with Ghanaian public universities (UCC, UDS, KNUST); accredited by GTEC and regulated by MDC and AHPC.\n"
            "• Programmes Offered: Degree and diploma programmes in Physician Assistantship (Medical and Dental), Health Information "
            "Management (HIM), Disease Control and Epidemiology, Community Health Nutrition, Health Promotion, Medical Laboratory "
            "Technology, Community Mental Health, and Field Epidemiology.\n"
            "• Admissions: Online via the MoH Health Training Portal (register.healthtraining.gov.gh)."
        ),
    },
    {
        "id": "korle_bu_nmtc",
        "aliases": ["korle bu", "korle-bu", "nmtc korle bu", "nmtc korle-bu", "kbth nmtc", "korle bu nursing", "korle-bu nursing"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Korle-Bu (NMTC Korle-Bu):\n"
            "• Location & Region: Korle-Bu, Accra, Greater Accra Region, Ghana (established 1945).\n"
            "• Affiliation & Regulation: Public MoH health training institution affiliated with KNUST; accredited by the Nursing "
            "and Midwifery Council of Ghana (N&MC) and GTEC.\n"
            "• Programmes Offered: Registered General Nursing (RGN — Diploma & B.Sc.) and Registered Midwifery (RM — Diploma).\n"
            "• Admissions & Official Contact: Online via register.healthtraining.gov.gh. Website: nmtckb.edu.gh | Email: info@nmtckb.edu.gh."
        ),
    },
    {
        "id": "37_military_nmtc",
        "aliases": ["37 military", "37 nmtc", "ghana armed forces college of nursing", "military nursing"],
        "record": (
            "VERIFIED RECORD — Ghana Armed Forces College of Nursing and Midwifery (37 Military Hospital):\n"
            "• Location & Region: 37 Military Hospital, Accra, Greater Accra Region, Ghana.\n"
            "• Affiliation & Regulation: State military health training institution accredited by N&MC Ghana and GTEC.\n"
            "• Programmes Offered: Registered General Nursing (RGN — Diploma & B.Sc.) and Registered Midwifery (RM — Diploma & B.Sc.).\n"
            "• Admissions: Via the MoH Health Training Portal (register.healthtraining.gov.gh)."
        ),
    },
    {
        "id": "teshie_nmtc",
        "aliases": ["teshie nmtc", "nmtc teshie", "teshie nursing"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Teshie:\n"
            "• Location & Region: Teshie, Accra, Greater Accra Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), and Nurse Assistant Clinical (NAC).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "phnts_korle_bu",
        "aliases": ["public health nurses training school", "phnts", "public health nursing korle bu"],
        "record": (
            "VERIFIED RECORD — Public Health Nurses' Training School, Korle-Bu:\n"
            "• Location & Region: Korle-Bu, Accra, Greater Accra Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered Public Health Nursing (RPHN — Diploma & B.Sc.).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "pantang_ntc",
        "aliases": ["pantang", "pantang ntc", "pantang nmtc", "pantang psychiatric", "pantang nursing"],
        "record": (
            "VERIFIED RECORD — Nurses' Training College, Pantang:\n"
            "• Location & Region: Pantang, Accra, Greater Accra Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH specialized mental health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered Mental Nursing (RMN / RPN) and Registered Community Mental Nursing (RCMN).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "kumasi_nmtc",
        "aliases": ["kumasi nmtc", "nmtc kumasi", "kath nmtc", "komfo anokye nursing", "kumasi nursing"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Kumasi (NMTC Kumasi):\n"
            "• Location & Region: Kumasi (Komfo Anokye Teaching Hospital corridor), Ashanti Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), and Post-NAP/NAC Midwifery (PNNM).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "agogo_nmtc",
        "aliases": ["agogo", "agogo nmtc", "agogo nursing", "presby nursing agogo"],
        "record": (
            "VERIFIED RECORD — Presbyterian Nursing and Midwifery Training College, Agogo:\n"
            "• Location & Region: Asante Akim Agogo, Ashanti Region, Ghana.\n"
            "• Affiliation & Regulation: CHAG / Presbyterian mission health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), and Post-NAP/NAC Midwifery (PNNM).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "mampong_nmtc",
        "aliases": ["mampong nmtc", "ashanti mampong", "mampong midwifery", "mampong nursing"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Ashanti Mampong:\n"
            "• Location & Region: Mampong, Ashanti Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN — Diploma & B.Sc.), Registered Midwifery (RM), NAC, and PNNM.\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "kwadaso_sda",
        "aliases": ["kwadaso", "sda nmtc", "sda nursing kwadaso", "kwadaso nmtc"],
        "record": (
            "VERIFIED RECORD — SDA Nursing and Midwifery Training College, Kwadaso:\n"
            "• Location & Region: Kwadaso, Kumasi, Ashanti Region, Ghana.\n"
            "• Affiliation & Regulation: CHAG / Seventh-day Adventist mission health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN) and Registered Midwifery (RM).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "offinso_nmtc",
        "aliases": ["offinso", "maase offinso", "st patrick offinso", "offinso nmtc"],
        "record": (
            "VERIFIED RECORD — St. Patrick's Nursing and Midwifery Training College, Maase-Offinso:\n"
            "• Location & Region: Maase-Offinso, Ashanti Region, Ghana.\n"
            "• Affiliation & Regulation: CHAG / Catholic mission health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), and Registered Mental Nursing (RMN).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "berekum_nmtc",
        "aliases": ["holy family nmtc", "berekum nmtc", "holy family nursing", "berekum nursing", "holy family midwifery", "berekum"],
        "record": (
            "VERIFIED RECORD — Holy Family Nursing and Midwifery Training College, Berekum:\n"
            "• Location & Region: Berekum, Berekum East Municipality, Bono Region, Ghana (affiliated with Holy Family Hospital, Berekum).\n"
            "• Affiliation & Regulation: CHAG / Catholic mission health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), and Post-NAP/NAC Midwifery (PNNM).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "sunyani_nmtc",
        "aliases": ["sunyani nmtc", "nmtc sunyani", "sunyani nursing", "sunyani midwifery"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Sunyani (NMTC Sunyani):\n"
            "• Location & Region: Sunyani, Sunyani Municipal, Bono Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), and Nurse Assistant Clinical (NAC).\n"
            "• Admissions & Website: Online via register.healthtraining.gov.gh | Official Website: nmtcsunyani.edu.gh."
        ),
    },
    {
        "id": "dormaa_nmtc",
        "aliases": ["dormaa", "dormaa ahenkro", "dormaa nmtc", "dormaa nursing"],
        "record": (
            "VERIFIED RECORD — Presbyterian Nursing and Midwifery Training College, Dormaa Ahenkro:\n"
            "• Location & Region: Dormaa Ahenkro, Dormaa Central Municipality, Bono Region, Ghana.\n"
            "• Affiliation & Regulation: CHAG / Presbyterian mission health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), and Post-NAP/NAC Midwifery (PNNM).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "techiman_holy_family",
        "aliases": ["techiman holy family", "kenten techiman", "holy family techiman", "techiman nmtc"],
        "record": (
            "VERIFIED RECORD — Holy Family Nursing and Midwifery Training College, Techiman:\n"
            "• Location & Region: Kenten-Techiman, Bono East Region, Ghana.\n"
            "• Affiliation & Regulation: CHAG / Catholic mission health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), and Post-NAP/NAC Midwifery (PNNM).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "techiman_krobo",
        "aliases": ["techiman krobo", "krobo techiman", "ntc techiman krobo"],
        "record": (
            "VERIFIED RECORD — Nurses' Training College, Techiman Krobo:\n"
            "• Location & Region: Techiman Krobo, Bono East Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), Registered Public Health Nursing (RPHN), NAP, and PNNM.\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "goaso_nmtc",
        "aliases": ["goaso", "goaso nmtc", "goaso nursing"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Goaso:\n"
            "• Location & Region: Goaso, Asunafo North Municipality, Ahafo Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "cape_coast_nmtc",
        "aliases": ["cape coast nmtc", "nmtc cape coast", "cape coast nursing"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Cape Coast:\n"
            "• Location & Region: Cape Coast, Central Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN) and Registered Midwifery (RM).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "ankaful_pntc",
        "aliases": ["ankaful", "pntc ankaful", "ankaful psychiatric", "ankaful nursing"],
        "record": (
            "VERIFIED RECORD — Psychiatric Nurses' Training College, Ankaful (PNTC Ankaful):\n"
            "• Location & Region: Ankaful (at Ankaful Psychiatric Hospital), Cape Coast, Central Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH specialized mental health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered Mental Nursing (RMN / RPN) and Registered Community Mental Nursing (RCMN).\n"
            "• Admissions & Official Contact: Online via register.healthtraining.gov.gh. Website: ntcankaful.edu.gh | Email: info@ntcankaful.edu.gh."
        ),
    },
    {
        "id": "winneba_chntc",
        "aliases": ["winneba", "winneba community health", "winneba nursing", "winneba chntc"],
        "record": (
            "VERIFIED RECORD — Community Health Nurses' Training College, Winneba:\n"
            "• Location & Region: Winneba, Effutu Municipality, Central Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered Public Health Nursing (RPHN — Diploma & B.Sc.), B.Sc. RGN, and Nurse Assistant Preventive (NAP).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "dunkwa_nmtc",
        "aliases": ["dunkwa", "dunkwa on offin", "dunkwa-on-offin", "dunkwa nmtc"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Dunkwa-on-Offin:\n"
            "• Location & Region: Dunkwa-on-Offin, Upper Denkyira East, Central Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN — Diploma & B.Sc.), Registered Midwifery (RM — Diploma & B.Sc.), NAC, and PNNM.\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "koforidua_nmtc",
        "aliases": ["koforidua nmtc", "nmtc koforidua", "koforidua nursing"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Koforidua:\n"
            "• Location & Region: Koforidua, New Juaben South, Eastern Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), and Post-NAP/NAC Midwifery (PNNM).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "nkawkaw_nmtc",
        "aliases": ["nkawkaw", "nkawkaw holy family", "nkawkaw nursing", "nkawkaw nmtc"],
        "record": (
            "VERIFIED RECORD — Holy Family Nursing and Midwifery Training College, Nkawkaw:\n"
            "• Location & Region: Nkawkaw, Kwahu West, Eastern Region, Ghana.\n"
            "• Affiliation & Regulation: CHAG / Catholic mission health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN) and Registered Midwifery (RM).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "atibie_nmtc",
        "aliases": ["atibie", "atibie nmtc", "atibie nursing"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Atibie:\n"
            "• Location & Region: Atibie-Kwahu, Kwahu South, Eastern Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), and Registered Public Health Nursing (RPHN).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "akim_oda_chnts",
        "aliases": ["akim oda", "oda community health", "akim oda nursing"],
        "record": (
            "VERIFIED RECORD — Community Health Nurses' Training School, Akim Oda:\n"
            "• Location & Region: Akim Oda, Birim Central, Eastern Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered Public Health Nursing (RPHN — Diploma & B.Sc.), Nurse Assistant Preventive (NAP), and PNNM.\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "sekondi_nmtc",
        "aliases": ["sekondi nmtc", "nmtc sekondi", "sekondi nursing", "takoradi nursing"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Sekondi:\n"
            "• Location & Region: Sekondi-Takoradi, Western Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN) and Registered Midwifery (RM).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "tarkwa_nmtc",
        "aliases": ["tarkwa", "tarkwa midwifery", "tarkwa nmtc", "tarkwa nursing"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Tarkwa:\n"
            "• Location & Region: Tarkwa, Tarkwa-Nsuaem, Western Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), and Post-NAP/NAC Midwifery (PNNM).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "ho_nmtc",
        "aliases": ["ho nmtc", "nmtc ho", "ho nursing"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Ho:\n"
            "• Location & Region: Ho, Volta Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), and Registered Mental Nursing (RMN).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "hohoe_mtc",
        "aliases": ["hohoe", "hohoe midwifery", "hohoe nmtc"],
        "record": (
            "VERIFIED RECORD — Midwifery Training College, Hohoe:\n"
            "• Location & Region: Hohoe, Volta Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered Midwifery (RM), Registered Public Health Nursing (RPHN — Diploma & B.Sc.), and PNNM.\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "keta_nmtc",
        "aliases": ["keta", "keta nmtc", "keta nursing"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Keta:\n"
            "• Location & Region: Keta, Volta Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), RPHN, and PNNM.\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "tamale_nmtc",
        "aliases": ["tamale nmtc", "nmtc tamale", "tamale nursing", "tamale community health"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Tamale & Community Health NTC, Tamale:\n"
            "• Location & Region: Tamale (near Tamale Teaching Hospital & Sakasaka/Wamale campuses), Northern Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institutions accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), Community Health Nursing (CHN / RPHN), and NAP.\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "bolga_nmtc",
        "aliases": ["bolgatanga", "bolga nmtc", "bolgatanga nmtc", "bolgatanga nursing", "bolgatanga midwifery"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Bolgatanga:\n"
            "• Location & Region: Bolgatanga, Upper East Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN) and Registered Midwifery (RM).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "bawku_nmtc",
        "aliases": ["bawku", "bawku nmtc", "bawku nursing"],
        "record": (
            "VERIFIED RECORD — Presbyterian Nursing and Midwifery Training College, Bawku:\n"
            "• Location & Region: Bawku, Upper East Region, Ghana.\n"
            "• Affiliation & Regulation: CHAG / Presbyterian mission health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN) and Registered Midwifery (RM).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "jirapa_nmtc",
        "aliases": ["jirapa", "jirapa nmtc", "jirapa nursing", "st joseph jirapa"],
        "record": (
            "VERIFIED RECORD — St. Joseph's Nursing, Midwifery & Community Health Training Colleges, Jirapa:\n"
            "• Location & Region: Jirapa, Upper West Region, Ghana.\n"
            "• Affiliation & Regulation: CHAG / Catholic mission health training institutions accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN), Registered Midwifery (RM), and Community Health Nursing (CHN).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "wa_nmtc",
        "aliases": ["wa nmtc", "nmtc wa", "wa nursing"],
        "record": (
            "VERIFIED RECORD — Nursing and Midwifery Training College, Wa:\n"
            "• Location & Region: Wa, Upper West Region, Ghana.\n"
            "• Affiliation & Regulation: Public MoH health training institution accredited by N&MC Ghana.\n"
            "• Programmes Offered: Registered General Nursing (RGN) and Registered Midwifery (RM).\n"
            "• Admissions: Online via register.healthtraining.gov.gh."
        ),
    },
    {
        "id": "uhas",
        "aliases": ["uhas", "university of health and allied sciences"],
        "record": (
            "VERIFIED RECORD — University of Health and Allied Sciences (UHAS):\n"
            "• Location & Region: Ho, Volta Region, Ghana.\n"
            "• Affiliation & Regulation: Public health university accredited by GTEC and N&MC Ghana.\n"
            "• Nursing & Health Programmes: B.Sc. Nursing (RGN), B.Sc. Midwifery (RM), B.Sc. Public Health Nursing (RPHN), Medicine, "
            "Physician Assistantship, Pharmacy, Medical Laboratory Sciences, Dietetics, and Physiotherapy."
        ),
    },
    {
        "id": "cug_fiapre",
        "aliases": ["catholic university", "cug", "fiapre", "catholic university of ghana"],
        "record": (
            "VERIFIED RECORD — Catholic University of Ghana (CUG), Fiapre:\n"
            "• Location & Region: Fiapre-Sunyani, Bono Region, Ghana.\n"
            "• Affiliation & Regulation: Chartered private Catholic university accredited by GTEC and N&MC Ghana.\n"
            "• Nursing & Health Programmes: B.Sc. Registered General Nursing (RGN), B.Sc. Registered Midwifery (RM), "
            "B.Sc. Public Health Nursing (RPHN), and Public Health programmes."
        ),
    },
]

GHANA_HEALTH_INSTITUTIONS_KB = """
VERIFIED GHANA HEALTH TRAINING INSTITUTIONS (HTIs), NMTCs, UNIVERSITIES & N&MC REFERENCE KNOWLEDGE:

1. MINISTRY OF HEALTH (MoH) UNIFIED HEALTH TRAINING PORTAL:
• Official Admissions Portal: register.healthtraining.gov.gh (and healthtraining.gov.gh).
• Regulating Councils: Nursing and Midwifery Council of Ghana (N&MC) for nursing and midwifery programmes; Allied Health Professions Council (AHPC) and Medical and Dental Council (MDC) for allied health and physician assistantship programmes; Ghana Tertiary Education Commission (GTEC) for tertiary accreditation.
• Entry Requirements: WASSCE/SSSCE passes (A1–C6 / A–D) in Core English, Core Mathematics, and Integrated Science plus 3 relevant Elective subjects, followed by an MoH selection interview.

2. SPECIALIZED & DEGREE-AWARDING COLLEGES OF HEALTH (MoH):
• College of Health, Yamfo (CoHY): Yamfo, Tano North Municipality, Ahafo Region, Ghana. Affiliated to UCC; regulated by MDC & AHPC. Offers 7 B.Sc. programmes: B.Sc. Health Information Management, B.Sc. Physician Assistantship (Medical), B.Sc. Community Mental Health, B.Sc. Community Health Nutrition, B.Sc. Disease Control and Epidemiology, B.Sc. Medical Laboratory Sciences, and B.Sc. Health Promotion. Website: cohy.edu.gh | Email: info@cohy.edu.gh.
• College of Health and Well-Being, Kintampo (CoHK): Kintampo, Bono East Region, Ghana. Affiliated to UCC/UDS/KNUST; regulated by MDC & AHPC. Offers Physician Assistantship (Medical & Dental), Health Information Management, Disease Control, Nutrition, Health Promotion, Medical Laboratory Technology, Community Mental Health, and Field Epidemiology.
• Schools of Hygiene (Accra, Ho, Tamale): Environmental Health and Sanitation training under MoH.

3. ACCREDITED NURSING & MIDWIFERY TRAINING COLLEGES (NMTCs) ACROSS ALL 16 REGIONS:
• Greater Accra Region: Korle-Bu NMTC (Accra), Ghana Armed Forces College of Nursing & Midwifery / 37 Military Hospital (Accra), Pantang Nurses' Training College (RMN/RCMN), Teshie NMTC, Public Health Nurses' Training School Korle-Bu (RPHN), Tema NMTC, Ridge NMTC.
• Ashanti Region: Kumasi NMTC (Komfo Anokye), Presbyterian NMTC Agogo, Ashanti Mampong NMTC, SDA NMTC Kwadaso, St. Patrick's NMTC Maase-Offinso, Tepa NMTC, Kokofu NTC, Bekwai NMTC, Fomena NMTC, Jaachie-Pramso Midwifery Training School, SDA Midwifery Asamang.
• Bono, Bono East & Ahafo Regions: Holy Family NMTC Berekum (Bono), Sunyani NMTC (Bono), Presbyterian NMTC Dormaa Ahenkro (Bono), Seikwa NMTC (Bono), Sampa NMTC (Bono), Drobo NMTC (Bono), Holy Family NMTC Kenten-Techiman (Bono East), Techiman Krobo NTC (Bono East), Goaso NMTC (Ahafo), Dadiesoaba NMTC (Ahafo), Ntotroso College of Nursing (Ahafo), Presbyterian Midwifery Duayaw Nkwanta (Ahafo).
• Central Region: Cape Coast NMTC, Psychiatric Nurses' Training College Ankaful (RMN/RCMN), Winneba Community Health NTC, Dunkwa-on-Offin NMTC, Twifo Praso NMTC, Assinman NMTC Assin Fosu.
• Eastern Region: Koforidua NMTC, Holy Family NMTC Nkawkaw, Atibie NMTC, Akim Oda Community Health NTS, Odumase-Krobo NMTC, Asesewa NMTC.
• Western & Western North Regions: Sekondi NMTC, Tarkwa NMTC, Esiama Community Health NTC, Asankragua NMTC, Sefwi Wiawso NMTC, Bibiani NMTC.
• Volta & Oti Regions: Ho NMTC, Hohoe Midwifery Training College, Keta NMTC, Anloga NMTC, Kete Krachi NMTC (Oti).
• Northern, Savannah & North East Regions: Tamale NMTC, Tamale Community Health NTC, Yendi NMTC, Gushegu NMTC, Damongo NMTC (Savannah), Bole NMTC (Savannah), Nalerigu NMTC (North East).
• Upper East & Upper West Regions: Bolgatanga NMTC, Presbyterian NMTC Bawku, Navrongo Community Health NTC, Zuarungu NMTC, St. Joseph's NMTC Jirapa (Upper West), Wa NMTC (Upper West), Lawra NMTC (Upper West), Nandom NMTC (Upper West).

4. GHANAIAN UNIVERSITIES OFFERING B.Sc. NURSING, MIDWIFERY & ALLIED HEALTH:
• University of Ghana (Legon), KNUST (Kumasi), University of Cape Coast (UCC), University of Health and Allied Sciences (UHAS, Ho), University for Development Studies (UDS, Tamale), Catholic University of Ghana (Fiapre-Sunyani), Valley View University, Central University, Pentecost University, Wisconsin International University College, and Presbyterian University Ghana.

5. THE 6 CORE N&MC PROGRAMMES SUPPORTED ON NURSIFYGH:
• RGN: Registered General Nursing (3-year Diploma)
• RM: Registered Midwifery (3-year Diploma)
• RPN / RMN: Registered Mental / Psychiatric Nursing (3-year Diploma)
• CHN / RPHN: Registered Community Health / Public Health Nursing
• NAC: Nurse Assistant Clinical (2-year Certificate)
• NAP: Nurse Assistant Preventive (2-year Certificate)
"""


def _match_institution_text(text: str) -> list[str]:
    q = re.sub(r"[^a-z0-9\s-]", " ", (text or "").lower())
    q = re.sub(r"\s+", " ", q).strip()
    if not q:
        return []
    matched: list[str] = []
    for item in INSTITUTION_RECORDS:
        for alias in item["aliases"]:
            if re.search(rf"(?:^|\b){re.escape(str(alias))}(?:\b|$)", q):
                rec = str(item["record"])
                if rec not in matched:
                    matched.append(rec)
                break
    return matched


def get_institution_grounding(query: str, history: list[dict] | None = None) -> str:
    """Return exact verified institutional record(s) from the query or recent conversation history."""
    q = re.sub(r"[^a-z0-9\s-]", " ", (query or "").lower())
    q = re.sub(r"\s+", " ", q).strip()
    if not q:
        return ""

    matched_blocks = _match_institution_text(q)

    # Check recent conversation history if the user asks a follow-up (e.g., "Can I get more details")
    if not matched_blocks and history:
        for msg in reversed(history[-4:]):
            content = str(msg.get("content") or "")
            hist_matches = _match_institution_text(content)
            if hist_matches:
                matched_blocks = hist_matches
                break

    if matched_blocks:
        return (
            "VERIFIED INSTITUTIONAL DATA (USE ONLY THESE VERIFIED FACTS AND OFFICIAL GHANA MoH / N&MC RULES; "
            "DO NOT INVENT PHONE NUMBERS, WEBSITES, EMAILS, EXACT GHS FEE AMOUNTS, CUT-OFF GRADES, ENTRANCE EXAM DATES, "
            "OR UNVERIFIED COURSE CREDIT TABLES):\n\n"
            + "\n\n".join(matched_blocks)
            + "\n\nVERIFIED GENERAL ADMISSIONS & TRAINING CONTEXT (GHANA MoH / N&MC):\n"
            "• Application Process: Purchase an official Ministry of Health (MoH) admissions e-voucher from designated Ghanaian "
            "banks or mobile money portals and apply online at register.healthtraining.gov.gh, followed by a selection interview.\n"
            "• Minimum Academic Entry: WASSCE (A1–C6) or SSSCE (A–D) passes in Core English, Core Mathematics, and Integrated "
            "Science plus 3 relevant Elective subjects (such as Biology, Chemistry, Physics, Elective Mathematics, or approved "
            "General Arts/Home Economics electives depending on the programme).\n"
            "• Training Structure: 3-year Diploma programmes (RGN, RM, RPN) span 6 semesters combining classroom theory, skills "
            "laboratory practicals, and supervised clinical rotations at accredited Ghanaian hospitals, leading to the N&MC "
            "Licensing Examination. 2-year Certificate programmes (NAC, NAP) span 4 semesters.\n"
            "• Fee & Intake Notice: Current-year tuition/hostel fee schedules and intake deadlines are published annually by the "
            "Ministry of Health on register.healthtraining.gov.gh and should be verified directly there."
        )

    directory_pattern = (
        r"\b(nmtc|college of health|nursing training|midwifery training|health training|"
        r"accredited nursing|accredited midwifery|moh portal|healthtraining|"
        r"seikwa|sampa|drobo|dadiesoaba|ntotroso|duayaw nkwanta|tepa|kokofu|bekwai|fomena|"
        r"pramso|asamang|twifo praso|assin fosu|odumase|asesewa|esiama|asankragua|sefwi wiawso|"
        r"bibiani|anloga|kete krachi|yendi|gushegu|damongo|bole|nalerigu|navrongo|zuarungu|lawra|nandom)\b"
    )
    if re.search(directory_pattern, q) or (
        history and any(re.search(directory_pattern, str(m.get("content") or "").lower()) for m in history[-4:])
    ):
        return (
            "VERIFIED GHANA HEALTH TRAINING INSTITUTIONS DIRECTORY (USE ONLY THESE VERIFIED FACTS; "
            "DO NOT INVENT PHONE NUMBERS, WEBSITES, FEE FIGURES, OR UNLISTED DETAILS):\n"
            + GHANA_HEALTH_INSTITUTIONS_KB
        )

    return ""
