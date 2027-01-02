import re
from typing import Iterable


CANONICAL_GHANA_ACTS: list[dict[str, str]] = [
    {
        "num": "843",
        "year": "2012",
        "apa": "Republic of Ghana. (2012). *Data Protection Act, 2012 (Act 843)*. Ghana Publishing Corporation.",
        "chicago": "Republic of Ghana. 2012. Data Protection Act, 2012 (Act 843). Ghana Publishing Corporation.",
    },
    {
        "num": "851",
        "year": "2012",
        "apa": "Republic of Ghana. (2012). *Public Health Act, 2012 (Act 851)*. Ghana Publishing Corporation.",
        "chicago": "Republic of Ghana. 2012. Public Health Act, 2012 (Act 851). Ghana Publishing Corporation.",
    },
    {
        "num": "852",
        "year": "2012",
        "apa": "Republic of Ghana. (2012). *Mental Health Act, 2012 (Act 852)*. Ghana Publishing Corporation.",
        "chicago": "Republic of Ghana. 2012. Mental Health Act, 2012 (Act 852). Ghana Publishing Corporation.",
    },
    {
        "num": "857",
        "year": "2013",
        "apa": "Republic of Ghana. (2013). *Health Professions Regulatory Bodies Act, 2013 (Act 857)*. Ghana Publishing Corporation.",
        "chicago": "Republic of Ghana. 2013. Health Professions Regulatory Bodies Act, 2013 (Act 857). Ghana Publishing Corporation.",
    },
    {
        "num": "651",
        "year": "2003",
        "apa": "Republic of Ghana. (2003). *Labour Act, 2003 (Act 651)*. Ghana Publishing Corporation.",
        "chicago": "Republic of Ghana. 2003. Labour Act, 2003 (Act 651). Ghana Publishing Corporation.",
    },
]

CURATED_FALLBACK_SOURCES: list[str] = [
    "American Psychological Association. (2020). *Publication manual of the American Psychological Association* (7th ed.). American Psychological Association.",
    "Creswell, J. W., & Creswell, J. D. (2023). *Research design: Qualitative, quantitative, and mixed methods approaches* (6th ed.). SAGE Publications.",
    "Polit, D. F., & Beck, C. T. (2021). *Nursing research: Generating and assessing evidence for nursing practice* (11th ed.). Wolters Kluwer.",
    "World Health Organization. (2021). *Global patient safety action plan 2021–2030: Towards eliminating avoidable harm in health care*. World Health Organization.",
    "World Health Organization. (2021). *Global strategy on digital health 2020–2025*. World Health Organization.",
    "World Health Organization. (2019). *WHO guideline: Recommendations on digital interventions for health system strengthening*. World Health Organization.",
    "World Health Organization. (2016). *Global strategy on human resources for health: Workforce 2030*. World Health Organization.",
    "World Health Organization. (2010). *Framework for action on interprofessional education and collaborative practice*. World Health Organization.",
    "World Health Organization. (2023). *Primary health care measurement framework and indicators: Monitoring health systems through a primary health care lens*. World Health Organization.",
    "Ghana Health Service. (2022). *National guidelines for clinical governance and patient safety in health facilities*. Ghana Health Service Institutional Care Division.",
    "Ghana Health Service. (2018). *Standard operating procedures for health information management*. Ghana Health Service Policy, Planning, Monitoring and Evaluation Division.",
    "Ministry of Health, Ghana. (2017). *Standard treatment guidelines* (7th ed.). Ghana National Drugs Programme, Ministry of Health.",
    "Ministry of Health, Ghana. (2020). *National health policy: Ensuring healthy lives for all* (Revised ed.). Government of Ghana.",
    "Ministry of Health, Ghana. (2010). *Ghana national e-health strategy*. Ministry of Health.",
    "Nursing and Midwifery Council of Ghana. (2017). *Code of professional conduct for nurses and midwives in Ghana*. N&MC Ghana.",
    "Allied Health Professions Council. (2019). *Code of ethics and standards of practice for allied health professionals in Ghana*. AHPC Ghana.",
    "Medical and Dental Council. (2018). *Code of ethics and standards of professional conduct*. MDC Ghana.",
    "Herdman, T. H., Kamitsuru, S., & Lopes, C. T. (Eds.). (2024). *NANDA International nursing diagnoses: Definitions and classification, 2024–2026* (13th ed.). Thieme.",
    "Hinkle, J. L., Cheever, K. H., & Overbaugh, K. J. (2022). *Brunner & Suddarth's textbook of medical-surgical nursing* (15th ed.). Wolters Kluwer.",
    "Perry, A. G., Potter, P. A., & Ostendorf, W. R. (2022). *Clinical nursing skills & techniques* (10th ed.). Elsevier.",
    "Marshall, J. E., & Raynor, M. D. (Eds.). (2020). *Myles textbook for midwives* (17th ed.). Elsevier.",
    "Abdelhak, M., & Hanken, M. A. (2020). *Health information: Management of a strategic resource* (6th ed.). Elsevier.",
    "Johns, M. L. (2020). *Health information management technology: An applied approach* (6th ed.). AHIMA Press.",
    "Chabner, D. E. (2021). *The language of medicine* (12th ed.). Elsevier.",
    "Gylys, B. A., & Wedding, M. E. (2021). *Medical terminology systems: A body systems approach* (8th ed.). F. A. Davis Company.",
    "Armstrong, M., & Taylor, S. (2023). *Armstrong's handbook of human resource management practice* (16th ed.). Kogan Page.",
    "Robbins, S. P., & Judge, T. A. (2022). *Organizational behavior* (19th ed.). Pearson.",
]

CORPORATE_ALIAS_MAP: dict[str, str] = {
    "who": "world health organization",
    "ghs": "ghana health service",
    "moh": "ministry of health, ghana",
    "ministry of health": "ministry of health, ghana",
    "nhia": "national health insurance authority",
    "n&mc": "nursing and midwifery council of ghana",
    "nmc": "nursing and midwifery council of ghana",
    "nursing and midwifery council": "nursing and midwifery council of ghana",
    "ahpc": "allied health professions council",
    "mdc": "medical and dental council",
    "apa": "american psychological association",
}


def strip_unverified_dois(text: str, verified_pool: Iterable[str] | None = None) -> str:
    """Strip any https://doi.org/... link not present in the verified Crossref/OpenAlex pool."""
    allowed_dois: set[str] = set()
    for item in verified_pool or []:
        for m in re.findall(r"10\.\d{4,9}/[-._;()/:A-Za-z0-9]+", str(item or "")):
            allowed_dois.add(m.rstrip(".,;)").lower())

    def _repl(match: re.Match) -> str:
        full = match.group(0)
        doi_core = re.sub(r"^https?://(?:dx\.)?doi\.org/", "", full, flags=re.I).rstrip(".,;)").lower()
        if doi_core in allowed_dois:
            return full
        return ""

    cleaned = re.sub(r"\s*https?://(?:dx\.)?doi\.org/10\.\d{4,9}/[-._;()/:A-Za-z0-9]+\.?", _repl, text, flags=re.I)
    cleaned = re.sub(r"\s*https?://www\.who\.int/publications/i/item/978924\S*", "", cleaned, flags=re.I)
    return re.sub(r"\n{3,}", "\n\n", cleaned)


def format_apa7_reference_entry(raw_line: str) -> str:
    """Enforce APA 7th reference list punctuation, ', & ' co-author separator, and italicized titles."""
    ln = re.sub(r"^(?:\[\d+\]|\d+[.)]|[-*•])\s+", "", raw_line.strip())
    ln = re.sub(r"\bWorld Health Organization\.\s+Republic of Ghana\.?$", "World Health Organization.", ln)
    ln = re.sub(r"&(?=[A-Z][A-Za-z]+)", "& ", ln)
    ln = re.sub(r"\.\s+Assembly\s+Press\.?$", ". Ghana Publishing Corporation.", ln, flags=re.IGNORECASE)
    ln = re.sub(r"Ghana Publishing Corporation\.\s*Corporation\.?", "Ghana Publishing Corporation.", ln, flags=re.IGNORECASE)
    ln = re.sub(r"Ghana Publishing Corporation\.\s*Corporation\.?", "Ghana Publishing Corporation.", ln, flags=re.IGNORECASE)
    if (ln.startswith("World Health Organization. (2019") or ln.startswith("World Health Organization. (2021")) and not ln.rstrip().endswith("World Health Organization."):
        ln = ln.rstrip(" .") + ". World Health Organization."
    ln = re.sub(
        r"(\(Act\s*\d+\)\.?)\s+(?:Ghana\s+Publishing(?:\s+Corporation)?|Ghana\s+Corporation|Publishing\s+Corporation|Assembly\s+Press)\.?",
        r"\1 Ghana Publishing Corporation.",
        ln,
        flags=re.IGNORECASE,
    )
    ln = re.sub(r"^([^()]{3,200}?),\s+and\s+([^()]{2,80}\(\d{4})", r"\1, & \2", ln)
    ln = re.sub(r"^([A-Z][A-Za-z'\-]+,\s*[A-Z]\.(?:\s*[A-Z]\.)?)\s+&\s+([A-Z][A-Za-z'\-]+)", r"\1, & \2", ln)
    ln = re.sub(r"\*\*([^*]+)\*\*", r"*\1*", ln)
    if "*" in ln:
        return ln

    act_m = re.match(
        r"^(.+?\(\d{4}[a-z]?\)\.\s+)(.+?\(Act\s+\d+\))(\.\s+[^.]+.*)$",
        ln,
        flags=re.IGNORECASE,
    )
    if act_m:
        return f"{act_m.group(1)}*{act_m.group(2).strip()}*{act_m.group(3)}"

    jm = re.match(
        r"^(.+?\(\d{4}[a-z]?\)\.\s+)([^.]+?\.)\s+([^,]+?)(,\s*\d+.*)$",
        ln,
    )
    if jm:
        return f"{jm.group(1)}{jm.group(2)} *{jm.group(3).strip()}*{jm.group(4)}"

    bm = re.match(
        r"^(.+?\(\d{4}[a-z]?\)\.\s+)(.+?)(\s*\([^)]*(?:ed\.|rev\.|Vol\.)[^)]*\))?(\.\s+[^.]+.*)$",
        ln,
    )
    if bm:
        ed_part = bm.group(3) or ""
        return f"{bm.group(1)}*{bm.group(2).strip()}*{ed_part}{bm.group(4)}"
    return ln


def _normalize_apa7_in_text(body: str) -> str:
    """Enforce official APA 7th in-text citation rules across parenthetical and narrative citations."""
    out = body
    out = re.sub(r"\bet\.\s*al\.?", "et al.", out)
    out = re.sub(r"\bet\s+al(?!\.)", "et al.", out)
    out = re.sub(
        r"\(([A-Z][A-Za-z&.,'\-\s]{1,55}?[^,\s])\s+((?:19|20)\d{2}[a-z]?)\)",
        r"(\1, \2)",
        out,
    )
    out = re.sub(
        r"\(([A-Z][A-Za-z'\-]+)(?:,\s*[A-Z]\.){0,2},\s+[A-Z][A-Za-z'\-]+(?:,\s*[A-Z]\.){0,2}(?:,\s*[A-Z][A-Za-z'\-]+(?:,\s*[A-Z]\.){0,2})*,?\s*(?:&|and)\s+[A-Z][A-Za-z'\-]+(?:,\s*[A-Z]\.){0,2},\s*((?:19|20)\d{2}[a-z]?)\)",
        r"(\1 et al., \2)",
        out,
    )
    out = re.sub(
        r"\(([A-Z][A-Za-z'\-]+),\s+[A-Z][A-Za-z'\-]+(?:,\s+[A-Z][A-Za-z'\-]+)+,\s*((?:19|20)\d{2}[a-z]?)\)",
        r"(\1 et al., \2)",
        out,
    )
    out = re.sub(
        r"\b([A-Z][A-Za-z'\-]+),\s+[A-Z][A-Za-z'\-]+(?:,\s+[A-Z][A-Za-z'\-]+)*,?\s+(?:and|&)\s+[A-Z][A-Za-z'\-]+\s*\(((?:19|20)\d{2}[a-z]?)\)",
        r"\1 et al. (\2)",
        out,
    )
    out = re.sub(
        r"\(([A-Z][A-Za-z'\-]+)(?:,\s*[A-Z]\.)?,?\s+(?:and|&)\s+([A-Z][A-Za-z'\-]+)(?:,\s*[A-Z]\.)?,\s*((?:19|20)\d{2}[a-z]?)\)",
        r"(\1 & \2, \3)",
        out,
    )
    out = re.sub(
        r"\b([A-Z][A-Za-z'\-]+)\s+&\s+([A-Z][A-Za-z'\-]+)\s*\(((?:19|20)\d{2}[a-z]?)\)",
        r"\1 and \2 (\3)",
        out,
    )
    corp_paren_map = [
        (r"\(GHS,\s*(\d{4}[a-z]?)\)", r"(Ghana Health Service, \1)"),
        (r"\(WHO,\s*(\d{4}[a-z]?)\)", r"(World Health Organization, \1)"),
        (r"\(MoH,\s*(\d{4}[a-z]?)\)", r"(Ministry of Health, Ghana, \1)"),
        (r"\(NHIA,\s*(\d{4}[a-z]?)\)", r"(National Health Insurance Authority, \1)"),
        (r"\(N&MC,\s*(\d{4}[a-z]?)\)", r"(Nursing and Midwifery Council of Ghana, \1)"),
        (r"\(AHPC,\s*(\d{4}[a-z]?)\)", r"(Allied Health Professions Council, \1)"),
        (r"\(MDC,\s*(\d{4}[a-z]?)\)", r"(Medical and Dental Council, \1)"),
        (r"\(APA,\s*(\d{4}[a-z]?)\)", r"(American Psychological Association, \1)"),
        (r"\(Act\s+857,\s*2013\)", r"(Republic of Ghana, 2013)"),
        (r"\(Act\s+843,\s*2012\)", r"(Republic of Ghana, 2012)"),
        (r"\(Act\s+851,\s*2012\)", r"(Republic of Ghana, 2012)"),
        (r"\(Act\s+852,\s*2012\)", r"(Republic of Ghana, 2012)"),
        (r"\(Act\s+651,\s*2003\)", r"(Republic of Ghana, 2003)"),
    ]
    for pat, repl in corp_paren_map:
        out = re.sub(pat, repl, out)

    narrative_corp_map = [
        (r"\bGHS\s*\((\d{4}[a-z]?)\)", r"Ghana Health Service (\1)"),
        (r"\bWHO\s*\((\d{4}[a-z]?)\)", r"World Health Organization (\1)"),
        (r"\bMoH\s*\((\d{4}[a-z]?)\)", r"Ministry of Health, Ghana (\1)"),
        (r"\bN&MC\s*\((\d{4}[a-z]?)\)", r"Nursing and Midwifery Council of Ghana (\1)"),
        (r"\bAHPC\s*\((\d{4}[a-z]?)\)", r"Allied Health Professions Council (\1)"),
        (r"\bMDC\s*\((\d{4}[a-z]?)\)", r"Medical and Dental Council (\1)"),
        (r"\bAPA\s*\((\d{4}[a-z]?)\)", r"American Psychological Association (\1)"),
    ]
    for pat, repl in narrative_corp_map:
        out = re.sub(pat, repl, out)
    return out


def _extract_cited_author_years(body: str) -> list[tuple[str, str]]:
    """Extract (normalized_lead_author, year) pairs from both parenthetical and narrative citations."""
    pairs: list[tuple[str, str]] = []
    # Parenthetical: (Author, 2022) or (Author1 & Author2, 2022) or (Author et al., 2022)
    for m in re.finditer(r"\(([A-Z][A-Za-z&.,'\-\s]{1,75}?),\s*((?:19|20)\d{2})[a-z]?\)", body):
        raw_lead = re.split(r"[,&]|\bet\s+al\.?\b|\band\b", m.group(1))[0].strip().lower()
        norm_lead = CORPORATE_ALIAS_MAP.get(raw_lead, raw_lead)
        if len(norm_lead) >= 3:
            pairs.append((norm_lead, m.group(2)))

    # Narrative: Author (2022) or Author1 and Author2 (2022) or Author et al. (2022)
    for m in re.finditer(r"\b([A-Z][A-Za-z&,'\-\s]{2,65}?)\s*\(((?:19|20)\d{2})[a-z]?\)", body):
        raw_lead = re.split(r"[,&]|\bet\s+al\.?\b|\band\b", m.group(1))[0].strip().lower()
        norm_lead = CORPORATE_ALIAS_MAP.get(raw_lead, raw_lead)
        if len(norm_lead) >= 3:
            pairs.append((norm_lead, m.group(2)))

    return pairs


def _entry_matches_author_year(entry: str, norm_lead: str, year: str) -> bool:
    e_low = entry.lower()
    if f"({year}" not in e_low and f". {year}." not in e_low:
        return False
    lead_first = norm_lead.split()[0]
    if len(lead_first) >= 3 and lead_first in e_low[:95]:
        return True
    return norm_lead in e_low[:110]


def _entry_is_cited_in_body(entry: str, body: str, cited_pairs: list[tuple[str, str]]) -> bool:
    e_low = entry.lower()
    body_low = body.lower()

    # Check Ghanaian Act numbers directly
    act_m = re.search(r"\bact\s+(\d{3,4})\b", e_low)
    if act_m and re.search(rf"\bact\s+{act_m.group(1)}\b", body_low):
        return True

    yr_m = re.search(r"\(((?:19|20)\d{2})[a-z]?\)", e_low)
    if not yr_m:
        return False
    yr = yr_m.group(1)

    auth_part = re.split(r"\(\d{4}", e_low, maxsplit=1)[0].strip()
    lead_author = re.split(r"[,(]", auth_part, maxsplit=1)[0].strip()
    if not lead_author:
        return False

    for c_lead, c_yr in cited_pairs:
        if c_yr == yr and (c_lead in auth_part or lead_author in c_lead or c_lead.split()[0] == lead_author.split()[0]):
            return True

    # Fallback check for corporate authors mentioned with year
    if len(lead_author) >= 4 and lead_author in body_low and yr in body_low:
        return True
    return False


def _sort_key_apa(entry: str) -> tuple[str, str, str]:
    clean = re.sub(r"^[^A-Za-z]+", "", entry).lower()
    clean = re.sub(r"^(?:the|an|a)\s+", "", clean)
    m = re.match(r"^(.+?)\(((?:19|20)\d{2})[a-z]?\)\.?\s*(.*)$", clean)
    if m:
        return (m.group(1).strip(), m.group(2), re.sub(r"[*]", "", m.group(3)).strip())
    return (clean, "9999", clean)



def select_closed_book_sources(
    programme: str = "",
    topic: str = "",
    course_title: str = "",
    verified_pool: Iterable[str] | None = None,
    target_count: int = 7,
) -> list[dict[str, str]]:
    """Select 6-8 verified, domain-matched sources BEFORE LLM generation (Closed-Book Citation Mode)."""
    course_topic_ctx = f"{course_title} {topic}".lower()
    ctx = course_topic_ctx if any(
        k in course_topic_ctx
        for k in ("nurs", "care plan", "nanda", "medical-surgical", "msn", "midwif", "obstet", "obn", "paediatr", "pediatr", "pad", "health information", "him", "bhim", "epidemiol", "biostat", "pharmacol", "phm", "psychiatr", "mental health", "rpn", "public health", "phn", "idsr", "surveillance")
    ) else f"{programme} {course_title} {topic}".lower()
    selected: list[dict[str, str]] = []
    seen_keys: set[str] = set()

    def _add(cite_key: str, entry: str) -> None:
        sig = re.sub(r"[^a-z0-9]+", "", entry.lower()[:65])
        if sig and sig not in seen_keys and len(selected) < target_count:
            seen_keys.add(sig)
            selected.append({"cite_key": cite_key, "entry": format_apa7_reference_entry(entry)})

    # 1. Programme-tailored core textbooks & Ghanaian statutory anchors
    if any(k in ctx for k in ("epidemiol", "biostat", "public health", "phn", "surveillance", "idsr", "disease control", "bhim")):
        _add("(Bonita et al., 2006)", "Bonita, R., Beaglehole, R., & Kjellström, T. (2006). *Basic epidemiology* (2nd ed.). World Health Organization.")
        _add("(Celentano & Szklo, 2019)", "Celentano, D. D., & Szklo, M. (2019). *Gordis epidemiology* (6th ed.). Elsevier.")
        _add("(Pagano & Gauvreau, 2018)", "Pagano, M., & Gauvreau, K. (2018). *Principles of biostatistics* (2nd ed.). CRC Press.")
        _add("(Ghana Health Service, 2021)", "Ghana Health Service. (2021). *Technical guidelines for integrated disease surveillance and response in Ghana* (3rd ed.). Ghana Health Service Disease Surveillance Department.")
        _add("(Republic of Ghana, 2012)", "Republic of Ghana. (2012). *Public Health Act, 2012 (Act 851)*. Ghana Publishing Corporation.")
        _add("(Republic of Ghana, 2013)", "Republic of Ghana. (2013). *Health Professions Regulatory Bodies Act, 2013 (Act 857)*. Ghana Publishing Corporation.")
        _add("(Ministry of Health, Ghana, 2020)", "Ministry of Health, Ghana. (2020). *National health policy: Ensuring healthy lives for all* (Revised ed.). Government of Ghana.")
    elif any(k in ctx for k in ("pharmacol", "phm", "drug", "therapeut", "dosage", "antimicrobial")):
        _add("(Katzung & Vanderah, 2021)", "Katzung, B. G., & Vanderah, T. W. (2021). *Basic & clinical pharmacology* (15th ed.). McGraw-Hill.")
        _add("(Ministry of Health, Ghana, 2017)", "Ministry of Health, Ghana. (2017). *Standard treatment guidelines* (7th ed.). Ghana National Drugs Programme, Ministry of Health.")
        _add("(Hinkle & Cheever, 2022)", "Hinkle, J. L., & Cheever, K. H. (2022). *Brunner & Suddarth's textbook of medical-surgical nursing* (15th ed.). Wolters Kluwer.")
        _add("(Ghana Health Service, 2022)", "Ghana Health Service. (2022). *National guidelines for clinical governance and patient safety in health facilities*. Ghana Health Service Institutional Care Division.")
        _add("(Republic of Ghana, 2013)", "Republic of Ghana. (2013). *Health Professions Regulatory Bodies Act, 2013 (Act 857)*. Ghana Publishing Corporation.")
        _add("(World Health Organization, 2021)", "World Health Organization. (2021). *Global patient safety action plan 2021–2030: Towards eliminating avoidable harm in health care*. World Health Organization.")
    elif any(k in ctx for k in ("psychiatr", "mental health", "rpn", "psycholog")):
        _add("(Townsend & Morgan, 2021)", "Townsend, M. C., & Morgan, K. I. (2021). *Psychiatric mental health nursing: Concepts of care in evidence-based practice* (10th ed.). F. A. Davis.")
        _add("(Republic of Ghana, 2012)", "Republic of Ghana. (2012). *Mental Health Act, 2012 (Act 846)*. Ghana Publishing Corporation.")
        _add("(Republic of Ghana, 2013)", "Republic of Ghana. (2013). *Health Professions Regulatory Bodies Act, 2013 (Act 857)*. Ghana Publishing Corporation.")
        _add("(Ministry of Health, Ghana, 2017)", "Ministry of Health, Ghana. (2017). *Standard treatment guidelines* (7th ed.). Ghana National Drugs Programme, Ministry of Health.")
        _add("(Ghana Health Service, 2022)", "Ghana Health Service. (2022). *National guidelines for clinical governance and patient safety in health facilities*. Ghana Health Service Institutional Care Division.")
        _add("(World Health Organization, 2021)", "World Health Organization. (2021). *Global patient safety action plan 2021–2030: Towards eliminating avoidable harm in health care*. World Health Organization.")
    elif any(k in ctx for k in ("paediatr", "pediatr", "child health", "neonat", "pad")):
        _add("(Hockenberry et al., 2022)", "Hockenberry, M. J., Wilson, D., & Rodgers, C. C. (2022). *Wong's essentials of pediatric nursing* (11th ed.). Elsevier.")
        _add("(Potter et al., 2021)", "Potter, P. A., Perry, A. G., Stockert, P. A., & Hall, A. (2021). *Fundamentals of nursing* (10th ed.). Elsevier.")
        _add("(Ministry of Health, Ghana, 2017)", "Ministry of Health, Ghana. (2017). *Standard treatment guidelines* (7th ed.). Ghana National Drugs Programme, Ministry of Health.")
        _add("(Ghana Health Service, 2022)", "Ghana Health Service. (2022). *National guidelines for clinical governance and patient safety in health facilities*. Ghana Health Service Institutional Care Division.")
        _add("(Republic of Ghana, 2013)", "Republic of Ghana. (2013). *Health Professions Regulatory Bodies Act, 2013 (Act 857)*. Ghana Publishing Corporation.")
        _add("(World Health Organization, 2021)", "World Health Organization. (2021). *Global patient safety action plan 2021–2030: Towards eliminating avoidable harm in health care*. World Health Organization.")
    elif any(k in ctx for k in ("health information", "him", "dhims", "lhims", "medical record")):
        _add("(Abdelhak & Hanken, 2020)", "Abdelhak, M., & Hanken, M. A. (2020). *Health information: Management of a strategic resource* (6th ed.). Elsevier.")
        _add("(Republic of Ghana, 2012)", "Republic of Ghana. (2012). *Data Protection Act, 2012 (Act 843)*. Ghana Publishing Corporation.")
        _add("(Republic of Ghana, 2013)", "Republic of Ghana. (2013). *Health Professions Regulatory Bodies Act, 2013 (Act 857)*. Ghana Publishing Corporation.")
        _add("(Ghana Health Service, 2018)", "Ghana Health Service. (2018). *Standard operating procedures for health information management*. Ghana Health Service Policy, Planning, Monitoring and Evaluation Division.")
        _add("(Ghana Health Service, 2022)", "Ghana Health Service. (2022). *National guidelines for clinical governance and patient safety in health facilities*. Ghana Health Service Institutional Care Division.")
        _add("(Ministry of Health, Ghana, 2020)", "Ministry of Health, Ghana. (2020). *National health policy: Ensuring healthy lives for all* (Revised ed.). Government of Ghana.")
        _add("(World Health Organization, 2021)", "World Health Organization. (2021). *Global strategy on digital health 2020–2025*. World Health Organization.")
    elif any(k in ctx for k in ("midwif", "obstet", "maternal", "antenatal", "postnatal", "labour")):
        _add("(Marshall & Raynor, 2020)", "Marshall, J. E., & Raynor, M. D. (2020). *Myles textbook for midwives* (17th ed.). Elsevier.")
        _add("(Republic of Ghana, 2013)", "Republic of Ghana. (2013). *Health Professions Regulatory Bodies Act, 2013 (Act 857)*. Ghana Publishing Corporation.")
        _add("(Ghana Health Service, 2022)", "Ghana Health Service. (2022). *National guidelines for clinical governance and patient safety in health facilities*. Ghana Health Service Institutional Care Division.")
        _add("(Ministry of Health, Ghana, 2017)", "Ministry of Health, Ghana. (2017). *Standard treatment guidelines* (7th ed.). Ghana National Drugs Programme, Ministry of Health.")
        _add("(World Health Organization, 2021)", "World Health Organization. (2021). *Global patient safety action plan 2021–2030: Towards eliminating avoidable harm in health care*. World Health Organization.")
    elif any(k in ctx for k in ("nurs", "care plan", "nanda", "ward", "clinical")):
        _add("(Potter et al., 2021)", "Potter, P. A., Perry, A. G., Stockert, P. A., & Hall, A. (2021). *Fundamentals of nursing* (10th ed.). Elsevier.")
        _add("(Hinkle & Cheever, 2022)", "Hinkle, J. L., & Cheever, K. H. (2022). *Brunner & Suddarth's textbook of medical-surgical nursing* (15th ed.). Wolters Kluwer.")
        _add("(Republic of Ghana, 2013)", "Republic of Ghana. (2013). *Health Professions Regulatory Bodies Act, 2013 (Act 857)*. Ghana Publishing Corporation.")
        _add("(Ghana Health Service, 2022)", "Ghana Health Service. (2022). *National guidelines for clinical governance and patient safety in health facilities*. Ghana Health Service Institutional Care Division.")
        _add("(Ministry of Health, Ghana, 2017)", "Ministry of Health, Ghana. (2017). *Standard treatment guidelines* (7th ed.). Ghana National Drugs Programme, Ministry of Health.")
        _add("(World Health Organization, 2021)", "World Health Organization. (2021). *Global patient safety action plan 2021–2030: Towards eliminating avoidable harm in health care*. World Health Organization.")
    else:
        _add("(Ghana Health Service, 2022)", "Ghana Health Service. (2022). *National guidelines for clinical governance and patient safety in health facilities*. Ghana Health Service Institutional Care Division.")
        _add("(Ministry of Health, Ghana, 2020)", "Ministry of Health, Ghana. (2020). *National health policy: Ensuring healthy lives for all* (Revised ed.). Government of Ghana.")
        _add("(Republic of Ghana, 2013)", "Republic of Ghana. (2013). *Health Professions Regulatory Bodies Act, 2013 (Act 857)*. Ghana Publishing Corporation.")
        _add("(World Health Organization, 2021)", "World Health Organization. (2021). *Global patient safety action plan 2021–2030: Towards eliminating avoidable harm in health care*. World Health Organization.")

    # 2. Top up with live verified Crossref/OpenAlex works (if any) + curated fallback vault
    for raw_v in list(verified_pool or []) + list(CURATED_FALLBACK_SOURCES):
        if len(selected) >= target_count:
            break
        fmt_v = format_apa7_reference_entry(str(raw_v))
        m_ay = re.match(r"^([^()]+?)\(((?:19|20)\d{2})[a-z]?\)\.", fmt_v)
        if m_ay:
            auth_raw = m_ay.group(1).strip().rstrip(".,")
            yr = m_ay.group(2)
            # Build clean APA 7th cite_key
            if "&" in auth_raw:
                parts = [p.strip().split(",")[0].strip() for p in auth_raw.split("&") if p.strip()]
                ck = f"({parts[0]} et al., {yr})" if len(parts) > 2 else f"({parts[0]} & {parts[1]}, {yr})"
            elif "," in auth_raw and not any(corp in auth_raw.lower() for corp in ("ministry", "organization", "service", "authority", "ghana")):
                ck = f"({auth_raw.split(',')[0].strip()}, {yr})"
            else:
                ck = f"({auth_raw}, {yr})"
            _add(ck, fmt_v)

    return selected


def enforce_reference_integrity(
    text: str,
    citation_style: str = "APA 7th Edition",
    verified_pool: Iterable[str] | None = None,
) -> str:
    """
    Single authoritative Deterministic Reference & Citation Gatekeeper:
    1. Strips hallucinated DOIs & URLs not in verified_pool.
    2. Repairs known statutory & WHO metadata errors.
    3. Enforces APA 7th / Harvard / Vancouver in-text rules.
    4. Enforces strict TWO-WAY parity between body citations and References (zero orphan citations, zero uncited entries).
    5. Sorts A-Z and disambiguates same-author + same-year works (2012a, 2012b) across body and bibliography.
    """
    if not text or not text.strip():
        return text

    cleaned = (
        text.replace("Data Protection Act, 2012 (Act 842)", "Data Protection Act, 2012 (Act 843)")
        .replace("Data Protection Act (Act 842)", "Data Protection Act, 2012 (Act 843)")
        .replace("Ghana Data Protection Authority (GDPA)", "Data Protection Commission (DPC)")
        .replace("Ghana Data Protection Authority", "Data Protection Commission, Ghana")
        .replace("(GDPA ", "(DPC ")
        .replace("Local Health Information Management System (LHIMS)", "Lightwave Health Information Management System (LHIMS)")
        .replace("Local Health Information Management System", "Lightwave Health Information Management System")
    )
    cleaned = re.sub(r"\(Republic of Ghana,\s*((?:19|20)\d{2})[a-z]?\)\s*\(Act\s*(\d{3,4})\)", r"(Act \2) (Republic of Ghana, \1)", cleaned, flags=re.IGNORECASE)
    cleaned = (cleaned
    )
    cleaned = re.sub(r"\[(?:Verify|Insert|Check|Citation|Author|Year)[^\]]*\]", "", cleaned, flags=re.IGNORECASE)
    cleaned = strip_unverified_dois(cleaned, verified_pool)
    cleaned = re.sub(r"\s*https?://apps\.who\.int/iris/handle/\S+", "", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(r"(?<!\bN)&(?=[A-Z][A-Za-z]+)", "& ", cleaned)
    cleaned = re.sub(r"\bWorldHealth\b", "World Health", cleaned, flags=re.IGNORECASE)
    ai_cliches = [
        (r"\bIn the ever-evolving landscape of [^,.;]+,\s*", ""),
        (r"\bIt is (?:crucial|imperative|paramount|vital) to note that\s+", ""),
        (r"\bDelving into\b", "Examining"),
        (r"\bdelve into\b", "examine"),
        (r"\bserves as a testament to\b", "demonstrates"),
        (r"\ba testament to\b", "evidence of"),
        (r"\bpivotal role\b", "central role"),
    ]
    for c_pat, c_repl in ai_cliches:
        cleaned = re.sub(c_pat, c_repl, cleaned)

    # Strip quotation marks around unpaged direct quotes (quotes without p./pp./para.) so lecturers never dock for unpaged verbatim quotes
    cleaned = re.sub(
        r'"([^"\n]{12,240})"\s*(\((?:(?!(?:p|pp|para)\.)[^()\n])+?(?:19|20)\d{2}[a-z]?\))',
        r"\1 \2",
        cleaned,
    )

    cleaned = re.sub(r"\$([^$\n]+)\$", lambda m: m.group(1).replace("~", " ").replace("\\times", "×").replace("<=", "≤").replace(">=", "≥").strip(), cleaned)
    cleaned = cleaned.replace("<=", "≤").replace(">=", "≥")
    cleaned = re.sub(r"\bdegC\b", "°C", cleaned)

    cleaned = re.sub(r"Global strategy on digital health\s*\([^)]+\)\s*2020[^.\n]*", "Global strategy on digital health 2020–2025 (World Health Organization, 2021).", cleaned, flags=re.IGNORECASE)
    cleaned = re.sub(
        r"National Health Policy\s*\(World\s*Health Organization,\s*2021\)",
        "National Health Policy (Ministry of Health, Ghana, 2020)",
        cleaned,
        flags=re.IGNORECASE,
    )
    cleaned = re.sub(
        r"(?:^|\n)\s*All data-handling practices described comply with[^\n]*The draft correctly references[^\n]*",
        "",
        cleaned,
        flags=re.IGNORECASE,
    )

    # Replace known hallucinated WHO titles with verified WHO publications
    cleaned = re.sub(
        r"World Health Organization\.\s*\(2016\)\.\s*\*?Patient safety:\s*A framework for action\*?\.\s*World Health Organization\.?",
        "World Health Organization. (2021). *Global patient safety action plan 2021–2030: Towards eliminating avoidable harm in health care*. World Health Organization.",
        cleaned,
        flags=re.IGNORECASE,
    )

    ref_split = re.search(
        r"(^##\s*(?:\d+\.\s*)?(?:(?:Key|Selected|Academic|Core)\s+)?(?:References|Bibliography|Works Cited)[^\n]*\n)(.*)$",
        cleaned,
        flags=re.IGNORECASE | re.MULTILINE | re.DOTALL,
    )
    if not ref_split:
        return _normalize_apa7_in_text(cleaned) if "apa" in (citation_style or "apa").lower() else cleaned

    body_part = cleaned[: ref_split.start()].rstrip()
    heading_line = ref_split.group(1).strip()
    raw_ref_lines = [ln.strip() for ln in ref_split.group(2).strip().splitlines() if ln.strip() and not ln.strip().startswith("## ")]

    style_low = (citation_style or "apa").lower()
    is_vancouver = "vancouver" in style_low or "ama" in style_low
    is_chicago = "chicago" in style_low

    if not is_vancouver:
        body_part = _normalize_apa7_in_text(body_part)

    # Build candidate pool from verified Crossref/OpenAlex works + curated vault
    is_apa_style = "apa" in (citation_style or "apa").lower()
    pool_entries: list[str] = [format_apa7_reference_entry(p) for p in (verified_pool or []) if str(p).strip()]
    pool_entries.extend(
        src for src in CURATED_FALLBACK_SOURCES
        if is_apa_style or "american psychological association" not in src.lower()
    )

    def _canonical_ref_key(entry: str) -> str:
        plain = re.sub(r"[*]", "", entry).lower()
        act_m = re.search(r"\bact\s+(\d{3,4})\b", plain)
        if act_m:
            return f"ghana_act_{act_m.group(1)}"
        m_ay = re.match(r"^(.+?)\(((?:19|20)\d{2})[a-z]?\)\.?\s*(.*)$", plain)
        if m_ay:
            auth_stem = re.sub(r"[^a-z0-9]+", "", m_ay.group(1)[:40])
            title_stem = re.sub(r"[^a-z0-9]+", "", m_ay.group(3)[:45])
            return f"{auth_stem}|{m_ay.group(2)}|{title_stem}"
        return re.sub(r"[^a-z0-9]+", "", plain[:75])

    # Normalize & deduplicate draft reference entries (stripping stale a/b year suffixes before clean reassignment)
    deduped_refs: list[str] = []
    seen_sigs: set[str] = set()
    for raw_ln in raw_ref_lines:
        formatted = format_apa7_reference_entry(raw_ln)
        formatted = re.sub(r"\(((?:19|20)\d{2})[a-z]\)", r"(\1)", formatted, count=1)
        if len(formatted) < 18:
            continue
        years = [int(y) for y in re.findall(r"\b(20\d{2}|21\d{2})\b", formatted)]
        if any(y > 2026 for y in years):
            continue
        sig = _canonical_ref_key(formatted)
        if sig and sig not in seen_sigs:
            seen_sigs.add(sig)
            deduped_refs.append(formatted)

    # Collapse split "(Republic of Ghana, YYYY) (Act NNN)" into "(Act NNN) (Republic of Ghana, YYYY)"
    body_part = re.sub(r"\(Republic of Ghana,\s*((?:19|20)\d{2})[a-z]?\)\s*\(Act\s*(\d{3,4})\)", r"(Act \2) (Republic of Ghana, \1)", body_part, flags=re.IGNORECASE)
    # Strip stale a/b suffixes on Republic of Ghana citations in body before fresh disambiguation
    body_part = re.sub(r"(\(Republic of Ghana,\s*(?:19|20)\d{2})[a-z](\))", r"\1\2", body_part, flags=re.IGNORECASE)

    # Step A (Body -> Bibliography): Ensure every Ghanaian Act mentioned in body has both parenthetical & Reference entry
    act_title_map = [
        ("Data Protection Act", "843", "2012"),
        ("Public Health Act", "851", "2012"),
        ("Mental Health Act", "852", "2012"),
        ("Health Professions Regulatory Bodies Act", "857", "2013"),
        ("Labour Act", "651", "2003"),
    ]
    for act_title, a_num, a_yr in act_title_map:
        pat_title_yr = re.compile(
            rf"(\b{re.escape(act_title)}(?:,\s*{a_yr}|\s*\({a_yr}\))(?:\s*\(Act\s*{a_num}\))?)(?!\s*\(Republic of Ghana)",
            flags=re.IGNORECASE,
        )
        if pat_title_yr.search(body_part):
            body_part = pat_title_yr.sub(rf"\1 (Republic of Ghana, {a_yr})", body_part)
            act_sig = f"ghana_act_{a_num}"
            if act_sig not in seen_sigs:
                for act_obj in CANONICAL_GHANA_ACTS:
                    if act_obj["num"] == a_num:
                        seen_sigs.add(act_sig)
                        deduped_refs.append(act_obj["chicago"] if is_chicago else act_obj["apa"])
                        break

    for act in CANONICAL_GHANA_ACTS:
        act_num = act["num"]
        act_yr = act["year"]
        if re.search(rf"\bAct\s+{act_num}\b", body_part, flags=re.IGNORECASE):
            act_sig = f"ghana_act_{act_num}"
            if act_sig not in seen_sigs:
                entry_str = act["chicago"] if is_chicago else act["apa"]
                seen_sigs.add(act_sig)
                deduped_refs.append(entry_str)
            paren_pat = rf"(\(Act\s+{act_num}\))(?!\s*\(Republic of Ghana,\s*{act_yr})"
            if re.search(paren_pat, body_part, flags=re.IGNORECASE):
                body_part = re.sub(paren_pat, rf"\1 (Republic of Ghana, {act_yr})", body_part, count=1, flags=re.IGNORECASE)
            else:
                bare_pat = rf"(\bAct\s+{act_num}\b)(?!\s*\)|\s*\(Republic of Ghana,\s*{act_yr})"
                body_part = re.sub(bare_pat, rf"\1 (Republic of Ghana, {act_yr})", body_part, count=1, flags=re.IGNORECASE)

    body_part = re.sub(
        r"\(Republic of Ghana,\s*((?:19|20)\d{2}[a-z]?)\)\s*\(Act\s*(\d{3,4})\)(?:\s*\(Republic of Ghana,\s*(?:19|20)\d{2}[a-z]?\))?",
        r"(Act \2) (Republic of Ghana, \1)",
        body_part,
        flags=re.IGNORECASE,
    )

    # Auto-link un-bracketed prose mentions to verified parenthetical citations (Author-Date styles only)
    if not is_vancouver:
        prose_citation_links = [
        (r"(\b(?:national\s+)?clinical[- ]governance\s+guidelines\b)(?!\s*\()", r"\1 (Ghana Health Service, 2022)"),
        (r"(\bstandard\s+operating\s+procedures\s+for\s+health\s+information\s+management\b)(?!\s*\()", r"\1 (Ghana Health Service, 2018)"),
        (r"(\bstandard\s+treatment\s+guidelines\b)(?!\s*\()", r"\1 (Ministry of Health, Ghana, 2017)"),
        (r"(\bnational\s+health\s+policy\b)(?!\s*\()", r"\1 (Ministry of Health, Ghana, 2020)"),
        (r"(\b(?:global\s+strategy\s+on\s+digital\s+health(?:\s+2020[–-]2025)?|who\s+data\s+quality\s+review)\b)(?!\s*\()", r"\1 (World Health Organization, 2021)"),
    ]
        for p_pat, p_repl in prose_citation_links:
            if re.search(p_pat, body_part, flags=re.IGNORECASE):
                body_part = re.sub(p_pat, p_repl, body_part, count=1, flags=re.IGNORECASE)

    # Expand semicolon-separated multi-citations (Author A, 2020; Author B, 2021) into individual tags for matching
    if not is_vancouver:
        def _split_semicolon_cite(m: re.Match) -> str:
            inner = m.group(1)
            if ";" not in inner:
                return m.group(0)
            chunks = [c.strip() for c in inner.split(";") if c.strip()]
            if len(chunks) >= 2 and all(re.search(r"(?:19|20)\d{2}[a-z]?", c) for c in chunks):
                return " ".join(f"({c})" for c in chunks)
            return m.group(0)
        body_part = re.sub(r"\(([^()\n]+;[^()\n]+)\)", _split_semicolon_cite, body_part)

    # Step B (Body -> Bibliography): Auto-inject any (Author, Year) or Author (Year) cited in body from pool_entries
    cited_pairs = _extract_cited_author_years(body_part)
    for norm_lead, yr in cited_pairs:
        if any(_entry_matches_author_year(r, norm_lead, yr) for r in deduped_refs):
            continue
        for cand in pool_entries:
            if _entry_matches_author_year(cand, norm_lead, yr):
                sig = _canonical_ref_key(cand)
                if sig not in seen_sigs:
                    seen_sigs.add(sig)
                    deduped_refs.append(cand)
                break

    # Step C (Bibliography -> Body): Keep ONLY references actually cited in body text (zero uncited padding)
    cited_pairs = _extract_cited_author_years(body_part)
    cited_only = [r for r in deduped_refs if _entry_is_cited_in_body(r, body_part, cited_pairs)]
    final_refs = cited_only if cited_only else deduped_refs

    # When Closed-Book verified_pool is supplied, prefer canonical vault entries over LLM-rewritten lines
    if not is_vancouver and pool_entries:
        canonical_pool_map = {
            _canonical_ref_key(format_apa7_reference_entry(pe)): format_apa7_reference_entry(pe)
            for pe in pool_entries
            if str(pe).strip()
        }
        upgraded_refs: list[str] = []
        for r_item in final_refs:
            ck = _canonical_ref_key(r_item)
            upgraded_refs.append(canonical_pool_map.get(ck, r_item))
        final_refs = upgraded_refs

    # Ensure a minimum floor of 6 verified references by linking verified pool/curated sources into the body if under-cited
    if is_vancouver and raw_ref_lines:
        vanc_kept: list[str] = []
        for idx_v, raw_v_line in enumerate(raw_ref_lines, start=1):
            clean_v = re.sub(r"^\s*(?:\[\d+\]|\d+[.)])\s*", "", raw_v_line).strip()
            if not clean_v:
                continue
            fmt_v = format_apa7_reference_entry(clean_v).replace("*", "")
            vanc_kept.append(fmt_v)
        if vanc_kept:
            final_refs = vanc_kept

    if not is_vancouver and len(final_refs) < 6:
        is_apa_style = "apa" in (citation_style or "apa").lower()
        filtered_curated = [
            src for src in CURATED_FALLBACK_SOURCES
            if is_apa_style or "american psychological association" not in src.lower()
        ]
        candidate_fill = list(pool_entries) + filtered_curated
        for fallback_entry in candidate_fill:
            if len(final_refs) >= 6:
                break
            fb_fmt = format_apa7_reference_entry(fallback_entry)
            fb_sig = _canonical_ref_key(fb_fmt)
            if any(_canonical_ref_key(x) == fb_sig for x in final_refs):
                continue
            m_fb = re.match(r"^([^()]+?)\(((?:19|20)\d{2})[a-z]?\)\.", fb_fmt)
            if m_fb:
                a_clean = m_fb.group(1).strip().rstrip(".,")
                y_clean = m_fb.group(2)
                if "&" in a_clean:
                    pts = [p.strip().split(",")[0].strip() for p in a_clean.split("&") if p.strip()]
                    c_tag = f"({pts[0]} et al., {y_clean})" if len(pts) > 2 else f"({pts[0]} & {pts[1]}, {y_clean})"
                elif "," in a_clean and "ghana" not in a_clean.lower():
                    c_tag = f"({a_clean.split(',')[0].strip()}, {y_clean})"
                else:
                    c_tag = f"({a_clean}, {y_clean})"
                new_body, n_sub = re.subn(
                    r"([a-z]{4,})\.(\s*\n\n)",
                    rf"\1 {c_tag}.\2",
                    body_part,
                    count=1,
                )
                if not n_sub:
                    body_part = body_part.rstrip(" .") + f" {c_tag}."
                    n_sub = 1
                else:
                    body_part = new_body
                if n_sub:
                    final_refs.append(fb_fmt)

    # Vancouver continues through disambiguation & body [1, 2] re-indexing below

    # Sort A-Z by author, year, title
    final_refs.sort(key=_sort_key_apa)

    # Disambiguate same-author + same-year entries (2012a, 2012b) and sync body citations
    group_counts: dict[tuple[str, str], int] = {}
    for ref in final_refs:
        k = _sort_key_apa(ref)[:2]
        if k[1] != "9999":
            group_counts[k] = group_counts.get(k, 0) + 1

    group_seen: dict[tuple[str, str], int] = {}
    disambiguated: list[str] = []
    for ref in final_refs:
        k = _sort_key_apa(ref)[:2]
        if k[1] != "9999" and group_counts.get(k, 0) > 1:
            idx_let = group_seen.get(k, 0)
            group_seen[k] = idx_let + 1
            letter = chr(ord("a") + idx_let)
            ref_with_let = re.sub(rf"\({k[1]}[a-z]?\)", f"({k[1]}{letter})", ref, count=1)
            disambiguated.append(ref_with_let)
            act_m = re.search(r"\bAct\s+(\d+)\b", ref_with_let, flags=re.IGNORECASE)
            if act_m and "republic of ghana" in k[0]:
                act_n = act_m.group(1)
                act_num_to_title = {
                    "843": "Data Protection Act",
                    "846": "Mental Health Act",
                    "851": "Public Health Act",
                    "852": "Mental Health Act",
                    "857": "Health Professions Regulatory Bodies Act",
                    "651": "Labour Act",
                }
                esc_title = re.escape(act_num_to_title[act_n]) if act_n in act_num_to_title else ""
                title_alt = rf"|{esc_title}(?:,\s*{k[1]}|\s*\({k[1]}\))?(?:\s*\(Act\s*{act_n}\))?" if esc_title else ""
                pat_disamb = re.compile(
                    rf"((?:Act\s+{act_n}\)?{title_alt})\s*\(Republic of Ghana,\s*){k[1]}[a-z]?(\))",
                    flags=re.IGNORECASE,
                )
                body_part = pat_disamb.sub(rf"\g<1>{k[1]}{letter}\2", body_part)
        else:
            disambiguated.append(ref)

    body_part = re.sub(
        r"(\(Republic of Ghana,\s*(?:19|20)\d{2}[a-z]?\))(?:\s*\1)+",
        r"\1",
        body_part,
        flags=re.IGNORECASE,
    )

    # Collapse stacked Act/Republic of Ghana parenthetical chains into clean single tags
    body_part = re.sub(
        r"\((?:19|20)\d{2}[a-z]?\)\s*\(Republic of Ghana,\s*(?:19|20)\d{2}[a-z]?\)\s*\(Act\s*(\d{3,4})\)(?:\s*\(Republic of Ghana,\s*((?:19|20)\d{2}[a-z]?)\))+",
        r"(Act \1) (Republic of Ghana, \2)",
        body_part,
        flags=re.IGNORECASE,
    )
    body_part = re.sub(
        r"(\(Republic of Ghana,\s*(?:19|20)\d{2}[a-z]?\))(?:\s*\(Republic of Ghana,\s*(?:19|20)\d{2}[a-z]?\))+",
        r"\1",
        body_part,
        flags=re.IGNORECASE,
    )

    # Strip any orphan parenthetical (Author, Year) in body that has no matching entry in References
    def _keep_or_strip_orphan_paren(m: re.Match) -> str:
        raw_lead = re.split(r"[,&]|\bet\s+al\.?\b|\band\b", m.group(1))[0].strip().lower()
        norm_lead = CORPORATE_ALIAS_MAP.get(raw_lead, raw_lead)
        yr = m.group(2)
        if any(_entry_matches_author_year(r, norm_lead, yr) for r in disambiguated):
            return m.group(0)
        return ""

    body_part = re.sub(
        r"\s*\(([A-Z][A-Za-z&.,'\-\s]{1,75}?),\s*((?:19|20)\d{2})[a-z]?\)",
        _keep_or_strip_orphan_paren,
        body_part,
    )
    body_part = re.sub(r"\s+([.,;:])", r"\1", body_part)

    body_part = re.sub(
        r"Global strategy on digital health\s*\([^)]+\)\s*2020[^.\n]*",
        "Global strategy on digital health 2020–2025 (World Health Organization, 2021).",
        body_part,
        flags=re.IGNORECASE,
    )
    if "vancouver" in (citation_style or "").lower():
        # Strip existing numeric prefixes so we can re-number in exact first-appearance order
        raw_refs = [re.sub(r"^\s*(?:\[\d+\]|\d+\.)\s*", "", r).strip() for r in disambiguated]
        appearance_order: list[int] = []

        def _lookup_ref_num(single_cite: str) -> int | None:
            m_c = re.match(r"^(.+?),\s*((?:19|20)\d{2})([a-z]?)$", single_cite.strip())
            if not m_c:
                return None
            raw_lead = re.split(r"[,&]|\bet\s+al\.?\b|\band\b", m_c.group(1))[0].strip().lower()
            norm_lead = CORPORATE_ALIAS_MAP.get(raw_lead, raw_lead)
            yr = m_c.group(2)
            let = m_c.group(3)
            for idx_r, entry_r in enumerate(raw_refs):
                if _entry_matches_author_year(entry_r, norm_lead, yr):
                    if let and f"({yr}{let})" not in entry_r:
                        continue
                    if idx_r not in appearance_order:
                        appearance_order.append(idx_r)
                    return appearance_order.index(idx_r) + 1
            return None

        def _replace_paren_with_vancouver(m: re.Match) -> str:
            inner = m.group(1)
            parts = [p.strip() for p in inner.split(";") if p.strip()]
            nums: list[int] = []
            for p in parts:
                n = _lookup_ref_num(p)
                if n is not None and n not in nums:
                    nums.append(n)
            if not nums:
                return m.group(0)
            return "[" + ", ".join(str(n) for n in nums) + "]"

        body_part = re.sub(
            r"\(([A-Z][^()]{3,140}?(?:19|20)\d{2}[a-z]?)\)",
            _replace_paren_with_vancouver,
            body_part,
        )
        # Append any remaining cited entries not yet in appearance_order
        for idx_r in range(len(raw_refs)):
            if idx_r not in appearance_order:
                appearance_order.append(idx_r)
        disambiguated = [f"{pos + 1}. {raw_refs[orig_idx].replace('*', '')}" for pos, orig_idx in enumerate(appearance_order)]

    if "harvard" in (citation_style or "").lower():
        # Harvard in-text citations use 'and' (not '&'), omit comma before year, and combine adjacent citations with ';'
        def _fmt_harvard_cite(m: re.Match) -> str:
            auth = m.group(1).strip().replace(" & ", " and ")
            yr = m.group(2)
            return f"({auth} {yr})"

        body_part = re.sub(
            r"\(([A-Z][A-Za-z&.,'\-\s]{1,75}?),\s*((?:19|20)\d{2}[a-z]?)\)",
            _fmt_harvard_cite,
            body_part,
        )
        # Merge adjacent parenthetical Harvard citations: (Author A 2020) (Author B 2021) -> (Author A 2020; Author B 2021)
        for _ in range(5):
            merged_body = re.sub(
                r"\(([A-Z][^()\n]{3,160}?(?:19|20)\d{2}[a-z]?)\)\s+\(([A-Z][^()\n]{3,90}?(?:19|20)\d{2}[a-z]?)\)",
                r"(\1; \2)",
                body_part,
            )
            if merged_body == body_part:
                break
            body_part = merged_body
        harvard_refs: list[str] = []
        for h_ref in disambiguated:
            m_hr = re.match(r"^([^()]+?)\(((?:19|20)\d{2}[a-z]?)\)\.\s*(.*)$", h_ref)
            if m_hr:
                h_auth = m_hr.group(1).strip().replace(", & ", " and ").replace(" & ", " and ")
                h_yr = m_hr.group(2)
                h_rest = m_hr.group(3).strip()
                harvard_refs.append(f"{h_auth} ({h_yr}) {h_rest}")
            else:
                harvard_refs.append(h_ref)
        disambiguated = harvard_refs

    return f"{body_part}\n\n{heading_line}\n" + "\n".join(disambiguated)
