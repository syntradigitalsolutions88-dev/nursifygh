// Print-ready Institutional Assignment Exporter (.pdf, .docx, .pptx)
// Renders formal cover pages (with optional school crest, bordered group members table, and Declaration of Originality),
// unnumbered cover page + Arabic page numbers starting on Body Page 1, page break before References with 0.5" hanging indents,
// structured tables for NANDA Care Plans and Clinical Drug Studies, and plain-white academic seminar slides.

export interface GroupMember {
    name: string
    indexNumber: string
}

export interface ExtraCoverField {
    label: string
    value: string
}

export interface CoverFieldVisibility {
    showProgrammeLevel?: boolean
    showIndexNumber?: boolean
    showLecturer?: boolean
    showCitationStyle?: boolean
    showSubmissionDate?: boolean
    showBlankLinesWhenEmpty?: boolean
}

export interface CustomPlacedImage {
    id: string
    dataUrl: string
    caption?: string
    targetKind: "pptx" | "document"
    targetNumber: number
    side: "right" | "left" | "top" | "bottom"
}

export interface AssignmentCoverMeta {
    institution: string
    department: string
    programme: string
    level: string
    courseCode: string
    courseTitle: string
    assignmentTitle: string
    submissionMode: "INDIVIDUAL" | "GROUP"
    studentName: string
    indexNumber: string
    groupName: string
    groupMembers: GroupMember[]
    groupMembersFormat?: "table" | "list"
    groupMembersPlacement?: "cover" | "last_page"
    groupMembersSerial?: boolean
    lecturerName: string
    submissionDate: string
    citationStyle: string
    fontFamily: string
    fontSize?: "10pt" | "11pt" | "12pt" | "13pt" | "14pt"
    lineSpacing: "1.0" | "1.15" | "1.5" | "2.0"
    pageNumberFormat?: "arabic" | "page_x_of_y" | "roman_lower" | "none"
    pageNumberPosition?: "bottom_center" | "bottom_right" | "top_right"
    numberCoverPage?: boolean
    bodyAlign?: "justify" | "left" | "center" | "right"
    showCoverRuleLines?: boolean
    underlineCoverValues?: boolean
    pptxIncludeVisuals?: boolean
    pptxTargetSlideCount?: number
    pptxSlideImages?: Record<number, string>
    crestSize?: "compact" | "standard" | "large"
    tableMode?: "auto" | "none" | "include"
    includeTableOfContents?: boolean
    pptxIncludeSpeakerNotes?: boolean
    customPlacedImages?: CustomPlacedImage[]
    headingAlign?: "left" | "center" | "right"
    includeDeclaration?: boolean
    declarationText?: string
    coverVisibility?: CoverFieldVisibility
    extraCoverFields?: ExtraCoverField[]
    crestDataUrl?: string
    affiliateCrestDataUrl?: string
    coverLayout?: "centered_classic" | "bordered_frame" | "dual_crest" | "left_meta"
    logoPlacement?: "top" | "middle" | "above_title"
    metaAlign?: "center" | "left"
    showPageBorder?: boolean
    allCapsHeadings?: boolean
}

function buildCoverMetaLines(meta: AssignmentCoverMeta): string[] {
    const vis = meta.coverVisibility || {}
    const showProg = vis.showProgrammeLevel !== false
    const showIdx = vis.showIndexNumber !== false
    const showLec = vis.showLecturer !== false
    const showCit = vis.showCitationStyle !== false
    const showDate = vis.showSubmissionDate !== false
    const allowBlanks = Boolean(vis.showBlankLinesWhenEmpty)

    const lines: string[] = []
    if (meta.submissionMode === "GROUP") {
        if (meta.groupName.trim()) {
            lines.push(`GROUP NAME: ${escapeXml(meta.groupName.trim())}`)
        }
    } else {
        if (meta.studentName.trim() || allowBlanks) {
            lines.push(`STUDENT NAME: ${meta.studentName.trim()}`)
        }
        if (showIdx && (meta.indexNumber.trim() || allowBlanks)) {
            lines.push(`INDEX NUMBER: ${meta.indexNumber.trim()}`)
        }
    }

    if (showProg) {
        const progPart = [meta.programme.trim(), meta.level.trim() ? `(${escapeXml(meta.level.trim())})` : ""].filter(Boolean).join(" ")
        if (progPart) lines.push(`PROGRAMME AND LEVEL: ${progPart}`)
    }

    if (showLec) {
        const lecVal = meta.lecturerName.trim() || (meta.showCoverRuleLines && allowBlanks ? "____________________" : "")
        if (lecVal) lines.push(`LECTURER / PRECEPTOR: ${lecVal}`)
    }

    if (showCit && meta.citationStyle.trim()) {
        lines.push(`CITATION FORMAT: ${meta.citationStyle.trim()}`)
    }

    if (showDate) {
        const dateVal = meta.submissionDate.trim() || (meta.showCoverRuleLines && allowBlanks ? "____________________" : "")
        if (dateVal) lines.push(`DATE OF SUBMISSION: ${dateVal}`)
    }

    for (const extra of meta.extraCoverFields || []) {
        const lbl = extra.label.trim()
        const val = extra.value.trim() || (meta.showCoverRuleLines && allowBlanks ? "____________________" : "")
        if (lbl && val) {
            lines.push(`${lbl.toUpperCase()}: ${val}`)
        }
    }

    return lines
}

type DocBlock =
    | { kind: "heading"; text: string }
    | { kind: "bullet"; text: string }
    | { kind: "paragraph"; text: string }
    | { kind: "table"; headers: string[]; rows: string[][] }

function sanitizeFile(raw: string): string {
    const clean = (raw || "Academic_Assignment")
        .replace(/[^a-zA-Z0-9\s_-]/g, "")
        .trim()
        .replace(/\s+/g, "_")
        .slice(0, 52)
    return clean || "Academic_Assignment"
}

function escapeXml(str: string): string {
    return str
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&apos;")
}

function stripMd(line: string): string {
    return line
        .replace(/^#{1,6}\s*/, "")
        .replace(/\*\*(.*?)\*\*/g, "$1")
        .replace(/__(.*?)__/g, "$1")
        .replace(/`([^`]+)`/g, "$1")
        .trim()
}

export interface AcademicFormalismAuditResult {
    score: number
    atSymbolCount: number
    emojiCount: number
    emDashCount: number
    contractionCount: number
    aiClicheCount: number
    informalVoiceCount: number
    rawMarkdownCount: number
    flaggedItems: string[]
}

const TS_CONTRACTION_MAP: Array<[RegExp, string]> = [
    [/\bcan't\b/gi, "cannot"],
    [/\bwon't\b/gi, "will not"],
    [/\bdon't\b/gi, "do not"],
    [/\bdoesn't\b/gi, "does not"],
    [/\bdidn't\b/gi, "did not"],
    [/\bcouldn't\b/gi, "could not"],
    [/\bwouldn't\b/gi, "would not"],
    [/\bshouldn't\b/gi, "should not"],
    [/\bisn't\b/gi, "is not"],
    [/\baren't\b/gi, "are not"],
    [/\bwasn't\b/gi, "was not"],
    [/\bweren't\b/gi, "were not"],
    [/\bhasn't\b/gi, "has not"],
    [/\bhaven't\b/gi, "have not"],
    [/\bhadn't\b/gi, "had not"],
    [/\bit's\b/gi, "it is"],
    [/\bthat's\b/gi, "that is"],
    [/\bthere's\b/gi, "there is"],
    [/\bhere's\b/gi, "here is"],
    [/\bthey're\b/gi, "they are"],
    [/\bwe're\b/gi, "we are"],
    [/\byou're\b/gi, "you are"],
    [/\bthey've\b/gi, "they have"],
    [/\bwe've\b/gi, "we have"],
    [/\bthey'll\b/gi, "they will"],
    [/\bwe'll\b/gi, "we will"],
    [/\blet's\b/gi, "it is essential to"],
]

const TS_AI_CLICHE_MAP: Array<[RegExp, string]> = [
    [/\bdelve into\b/gi, "examine"],
    [/\bdelves into\b/gi, "examines"],
    [/\bdelved into\b/gi, "examined"],
    [/\bdelving into\b/gi, "examining"],
    [/\brich tapestry of\b/gi, "range of"],
    [/\btapestry of\b/gi, "network of"],
    [/\ba testament to\b/gi, "evidence of"],
    [/\bunderscores? the importance of\b/gi, "highlights the need for"],
    [/\bhealthcare landscape\b/gi, "health system"],
    [/\bever-evolving landscape\b/gi, "changing clinical environment"],
    [/\bnavigate the complexities of\b/gi, "manage"],
    [/\bserves as a beacon\b/gi, "functions as a model"],
    [/\bholistic approach\b/gi, "comprehensive approach"],
    [/\bmyriad of\b/gi, "range of"],
    [/\bplethora of\b/gi, "wide range of"],
    [/\bseamless integration\b/gi, "coordinated integration"],
    [/\bpivotal role\b/gi, "central role"],
    [/\bparamount importance\b/gi, "major clinical significance"],
    [/\bgame[- ]changer\b/gi, "significant clinical advancement"],
    [/\bcutting[- ]edge\b/gi, "evidence-based"],
    [/\bstate[- ]of[- ]the[- ]art\b/gi, "modern standard"],
    [/\brobust framework\b/gi, "structured framework"],
    [/\bin today's fast-paced\b/gi, "in contemporary"],
    [/\bin the realm of\b/gi, "within"],
    [/\bit is worth noting that\b/gi, "Notably,"],
    [/\bdue to the fact that\b/gi, "because"],
    [/\bin light of the fact that\b/gi, "because"],
    [/,\s+(?:thereby|thus)\s+ensuring\b/gi, " to ensure"],
    [/,\s+(?:thereby|thus)\s+allowing\b/gi, " to allow"],
    [/,\s+(?:thereby|thus)\s+improving\b/gi, " to improve"],
    [/,\s+(?:highlighting|underscoring)\s+the\s+(?:importance|need)\s+(?:of|for)\b/gi, ", which demonstrates the need for"],
    [/,\s+paving\s+the\s+way\s+for\b/gi, " and supporting"],
]

export function formatInstitutionTitleCase(raw: string): string {
    const cleaned = (raw || "").replace(/\s+/g, " ").trim()
    if (!cleaned) return ""
    const minorWords = new Set(["of", "and", "the", "for", "in", "at", "on", "to", "by", "with"])
    const knownAcronyms = new Set([
        "KNUST", "UG", "UCC", "UDS", "UHAS", "UEW", "UMAT", "GIMPA", "UPSA",
        "NMTC", "MOH", "GHS", "CHAG", "HTU", "ATU", "KTU", "TTU", "BTU", "STU",
        "CCTU", "SDA", "PRESEC", "UENR", "CKT-UTAS", "SDD-UBIDS", "AAMUSTED",
    ])
    return cleaned
        .split(" ")
        .map((word, idx) => {
            const match = word.match(/^([^A-Za-z0-9]*)([A-Za-z0-9.-]+)([^A-Za-z0-9]*)$/)
            if (!match) return word
            const [, prefix, core, suffix] = match
            const upper = core.toUpperCase()
            if (knownAcronyms.has(upper) || (core.length >= 2 && core.length <= 6 && core === upper && /[A-Z]/.test(core))) {
                return `${prefix}${upper}${suffix}`
            }
            const lower = core.toLowerCase()
            if (idx > 0 && minorWords.has(lower)) {
                return `${prefix}${lower}${suffix}`
            }
            const titled = lower.replace(/(^|[-.])([a-z])/g, (_, sep, ch) => `${sep}${ch.toUpperCase()}`)
            return `${prefix}${titled}${suffix}`
        })
        .join(" ")
}

export function reconcileExportReferencesAndCitations(markdown: string, citationStyle: string = "APA 7th Edition"): string {
    if (!markdown || !markdown.trim()) return markdown
    const refHeadingRx = /^(##\s*(?:\d+\.\s*)?(?:(?:Key|Selected|Academic|Core)\s+)?(?:References|Bibliography|Works Cited)\s*)$/im
    const match = refHeadingRx.exec(markdown)

    const isApa = /apa/i.test(citationStyle || "apa")
    const normalizeApaBody = (txt: string): string => {
        let out = txt
            .replace(/Data Protection Act,\s*2012\s*\(Act\s*842\)/gi, "Data Protection Act, 2012 (Act 843)")
            .replace(/Data Protection Act\s*\(Act\s*842\)/gi, "Data Protection Act, 2012 (Act 843)")
            .replace(/\bet\.\s*al\.?/g, "et al.")
            .replace(/\bet\s+al(?!\.)/g, "et al.")
            .replace(/(?<!\bN)&(?=[A-Z][A-Za-z]+)/g, "& ")
            .replace(/\$([^$\n]+)\$/g, (_m, inner) => inner.replace(/~/g, " ").replace(/\\times/g, "×").replace(/<=/g, "≤").replace(/>=/g, "≥").trim())
            .replace(/<=/g, "≤")
            .replace(/>=/g, "≥")
            .replace(/\bdegC\b/g, "°C")
            .replace(/\bWorldHealth\b/gi, "World Health")
            .replace(/Global strategy on digital health\s*\(World\s*Health Organization,\s*2021\)\s*2020[–-]2025\s*\(World\s*Health Organization,\s*2021[,)]?/gi, "Global strategy on digital health 2020–2025 (World Health Organization, 2021).")
            .replace(/National Health Policy\s*\(World\s*Health Organization,\s*2021\)/gi, "National Health Policy (Ministry of Health, Ghana, 2020)")
            .replace(/(?:^|\n)\s*All data-handling practices described comply with[^\n]*The draft correctly references[^\n]*/gi, "")
            .replace(/\((?:19|20)\d{2}[a-z]?\)\s*\(Republic of Ghana,\s*(?:19|20)\d{2}[a-z]?\)\s*\(Act\s*(\d{3,4})\)(?:\s*\(Republic of Ghana,\s*((?:19|20)\d{2}[a-z]?)\))+/gi, "(Act $1) (Republic of Ghana, $2)")
            .replace(/Local Health Information Management System/g, "Lightwave Health Information Management System")
            .replace(/\(Republic of Ghana,\s*((?:19|20)\d{2})[a-z]?\)\s*\(Act\s*(\d{3,4})\)/gi, "(Act $2) (Republic of Ghana, $1)")
            .replace(/\b(Data Protection Act)(?:,\s*2012|\s*\(2012\))(?!\s*\(Republic of Ghana)/g, "$1 (2012) (Republic of Ghana, 2012)")
            .replace(/\b(Public Health Act)(?:,\s*2012|\s*\(2012\))(?!\s*\(Republic of Ghana)/g, "$1 (2012) (Republic of Ghana, 2012)")
            .replace(/\b(Health Professions Regulatory Bodies Act)(?:,\s*2013|\s*\(2013\))(?!\s*\(Republic of Ghana)/g, "$1 (2013) (Republic of Ghana, 2013)")
            .replace(/\b(Labour Act)(?:,\s*2003|\s*\(2003\))(?!\s*\(Republic of Ghana)/g, "$1 (2003) (Republic of Ghana, 2003)")
        if (!isApa) return out
        out = out
            .replace(/\(([A-Z][A-Za-z&.,'\-\s]{1,55}?[^,\s])\s+((?:19|20)\d{2}[a-z]?)\)/g, "($1, $2)")
            .replace(/\(([A-Z][A-Za-z'\-]+)(?:,\s*[A-Z]\.){0,2},\s+[A-Z][A-Za-z'\-]+(?:,\s*[A-Z]\.){0,2}(?:,\s*[A-Z][A-Za-z'\-]+(?:,\s*[A-Z]\.){0,2})*,?\s*(?:&|and)\s+[A-Z][A-Za-z'\-]+(?:,\s*[A-Z]\.){0,2},\s*((?:19|20)\d{2}[a-z]?)\)/g, "($1 et al., $2)")
            .replace(/\(([A-Z][A-Za-z'\-]+),\s+[A-Z][A-Za-z'\-]+(?:,\s+[A-Z][A-Za-z'\-]+)+,\s*((?:19|20)\d{2}[a-z]?)\)/g, "($1 et al., $2)")
            .replace(/\b([A-Z][A-Za-z'\-]+),\s+[A-Z][A-Za-z'\-]+(?:,\s+[A-Z][A-Za-z'\-]+)*,?\s+(?:and|&)\s+[A-Z][A-Za-z'\-]+\s*\(((?:19|20)\d{2}[a-z]?)\)/g, "$1 et al. ($2)")
            .replace(/\(([A-Z][A-Za-z'\-]+)(?:,\s*[A-Z]\.)?,?\s+(?:and|&)\s+([A-Z][A-Za-z'\-]+)(?:,\s*[A-Z]\.)?,\s*((?:19|20)\d{2}[a-z]?)\)/g, "($1 & $2, $3)")
            .replace(/\b([A-Z][A-Za-z'\-]+)\s+&\s+([A-Z][A-Za-z'\-]+)\s*\(((?:19|20)\d{2}[a-z]?)\)/g, "$1 and $2 ($3)")
            .replace(/\(WHO,\s*(\d{4}[a-z]?)\)/g, "(World Health Organization, $1)")
            .replace(/\(GHS,\s*(\d{4}[a-z]?)\)/g, "(Ghana Health Service, $1)")
            .replace(/\(MoH,\s*(\d{4}[a-z]?)\)/g, "(Ministry of Health, Ghana, $1)")
            .replace(/\(N&MC,\s*(\d{4}[a-z]?)\)/g, "(Nursing and Midwifery Council of Ghana, $1)")
            .replace(/\(AHPC,\s*(\d{4}[a-z]?)\)/g, "(Allied Health Professions Council, $1)")
            .replace(/\(MDC,\s*(\d{4}[a-z]?)\)/g, "(Medical and Dental Council, $1)")
            .replace(/\(APA,\s*(\d{4}[a-z]?)\)/g, "(American Psychological Association, $1)")
        return out
    }

    if (!match || match.index === undefined) {
        return normalizeApaBody(markdown)
    }

    let bodyPart = normalizeApaBody(markdown.slice(0, match.index).trimEnd())
    const headingLine = match[1].trim()
    const refSection = markdown.slice(match.index + match[0].length).trim()
    const rawLines = refSection
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter((l) => l.length > 0 && !/^##\s+/.test(l))

    if (rawLines.length === 0) return bodyPart

    const isVancouver = /vancouver|ama/i.test(citationStyle || "") || rawLines.every((l) => /^(?:\[\d+\]|\d+\.)\s+/.test(l))
    if (isVancouver) {
        const vanLines = rawLines.map((l, idx) => `${idx + 1}. ${l.replace(/^(?:\[\d+\]|\d+[.)])\s+/, "").replace(/\*/g, "")}`)
        return `${bodyPart}\n\n${headingLine}\n${vanLines.join("\n")}`
    }

    const canonicalActs: Array<{ num: string; year: string; entry: string }> = [
        { num: "843", year: "2012", entry: "Republic of Ghana. (2012). *Data Protection Act, 2012 (Act 843)*. Ghana Publishing Corporation." },
        { num: "851", year: "2012", entry: "Republic of Ghana. (2012). *Public Health Act, 2012 (Act 851)*. Ghana Publishing Corporation." },
        { num: "852", year: "2012", entry: "Republic of Ghana. (2012). *Mental Health Act, 2012 (Act 852)*. Ghana Publishing Corporation." },
        { num: "857", year: "2013", entry: "Republic of Ghana. (2013). *Health Professions Regulatory Bodies Act, 2013 (Act 857)*. Ghana Publishing Corporation." },
        { num: "651", year: "2003", entry: "Republic of Ghana. (2003). *Labour Act, 2003 (Act 651)*. Ghana Publishing Corporation." },
    ]

    const fallbackSources: string[] = [
        "American Psychological Association. (2020). *Publication manual of the American Psychological Association* (7th ed.). American Psychological Association.",
        "Creswell, J. W., & Creswell, J. D. (2023). *Research design: Qualitative, quantitative, and mixed methods approaches* (6th ed.). SAGE Publications.",
        "Polit, D. F., & Beck, C. T. (2021). *Nursing research: Generating and assessing evidence for nursing practice* (11th ed.). Wolters Kluwer.",
        "World Health Organization. (2021). *Global patient safety action plan 2021–2030: Towards eliminating avoidable harm in health care*. World Health Organization.",
        "World Health Organization. (2021). *Global strategy on digital health 2020–2025*. World Health Organization.",
        "World Health Organization. (2019). *WHO guideline: Recommendations on digital interventions for health system strengthening*. World Health Organization.",
        "Ghana Health Service. (2022). *National guidelines for clinical governance and patient safety in health facilities*. Ghana Health Service Institutional Care Division.",
        "Ministry of Health, Ghana. (2017). *Standard treatment guidelines* (7th ed.). Ghana National Drugs Programme, Ministry of Health.",
        "Johns, M. L. (2020). *Health information management technology: An applied approach* (6th ed.). AHIMA Press.",
        "Chabner, D. E. (2021). *The language of medicine* (12th ed.). Elsevier.",
        "Gylys, B. A., & Wedding, M. E. (2021). *Medical terminology systems: A body systems approach* (8th ed.). F. A. Davis Company.",
    ]

    const canonicalRefSig = (entry: string): string => {
        const plain = entry.replace(/\*/g, "").toLowerCase()
        const actM = /\bact\s+(\d{3,4})\b/.exec(plain)
        if (actM) return `ghana_act_${actM[1]}`
        const mAy = /^(.+?)\(((?:19|20)\d{2})[a-z]?\)\.?\s*(.*)$/.exec(plain)
        if (mAy) {
            const authStem = mAy[1].replace(/[^a-z0-9]+/g, "").slice(0, 40)
            const titleStem = mAy[3].replace(/[^a-z0-9]+/g, "").slice(0, 45)
            return `${authStem}|${mAy[2]}|${titleStem}`
        }
        return plain.replace(/[^a-z0-9]+/g, "").slice(0, 75)
    }

    const cleanedRefs: string[] = []
    const seen = new Set<string>()
    for (const raw of rawLines) {
        let stripped = raw
            .replace(/^(?:\[\d+\]|\d+[.)]|[-*•])\s+/, "")
            .replace(/\(((?:19|20)\d{2})[a-z]\)/, "($1)")
            .replace(/(\(Act\s*\d+\)\.?)\s+(?:Ghana\s+Publishing(?:\s+Corporation)?|Ghana\s+Corporation|Publishing\s+Corporation|Assembly\s+Press)\.?/gi, "$1 Ghana Publishing Corporation.")
            .replace(/^([^()]{3,200}?),\s+and\s+([^()]{2,80}\(\d{4})/g, "$1, & $2")
            .replace(/&(?=[A-Z][A-Za-z]+)/g, "& ")
            .replace(/\.\s+Assembly\s+Press\.?$/i, ". Ghana Publishing Corporation.")
            .replace(/Ghana Publishing Corporation\.\s*Corporation\.?/gi, "Ghana Publishing Corporation.")
            .replace(/\s*https?:\/\/apps\.who\.int\/iris\/handle\/\S+/gi, "")
            .replace(/^(World Health Organization\. \((?:2019|2021)[a-z]?\)\.[^.]+)\.?$/i, "$1. World Health Organization.")
            .trim()
        const sig = canonicalRefSig(stripped)
        if (stripped && !seen.has(sig)) {
            seen.add(sig)
            cleanedRefs.push(stripped)
        }
    }

    bodyPart = bodyPart.replace(/(\(Republic of Ghana,\s*(?:19|20)\d{2})[a-z](\))/gi, "$1$2")

    // Auto-inject cited Ghanaian Acts
    for (const act of canonicalActs) {
        const actMentioned = new RegExp(`\\bAct\\s+${act.num}\\b`, "i").test(bodyPart) || (act.num === "851" && /Public Health Act/i.test(bodyPart)) || (act.num === "857" && /Health Professions Regulatory Bodies Act/i.test(bodyPart)) || (act.num === "651" && /Labour Act/i.test(bodyPart));
        if (actMentioned && !seen.has(`ghana_act_${act.num}`)) {
            seen.add(`ghana_act_${act.num}`)
            cleanedRefs.push(act.entry)
        }
    }

    // Auto-inject cited canonical sources missing from References
    const citedRx = /\(([A-Z][A-Za-z&.,'\-\s]{1,75}?),\s*((?:19|20)\d{2})[a-z]?\)/g
    let cm: RegExpExecArray | null
    while ((cm = citedRx.exec(bodyPart)) !== null) {
        const lead = cm[1].split(/[,&]|\bet\s+al\.?\b|\band\b/i)[0].trim().toLowerCase()
        const yr = cm[2]
        if (lead.length < 3) continue
        const exists = cleanedRefs.some((r) => r.toLowerCase().slice(0, 95).includes(lead.split(/\s+/)[0]) && r.includes(`(${yr}`))
        if (!exists) {
            const found = fallbackSources.find((s) => s.toLowerCase().slice(0, 95).includes(lead.split(/\s+/)[0]) && s.includes(`(${yr}`))
            if (found) {
                cleanedRefs.push(found)
            }
        }
    }

    // Filter out uncited reference entries so bibliography has 100% two-way parity with body text
    const bodyLow = bodyPart.toLowerCase()
    const citedFiltered = cleanedRefs.filter((ref) => {
        const rLow = ref.toLowerCase()
        const actM = /\bact\s+(\d{3,4})\b/.exec(rLow)
        if (actM && new RegExp(`\\bact\\s+${actM[1]}\\b`, "i").test(bodyLow)) return true
        const yrM = /\(((?:19|20)\d{2})[a-z]?\)/.exec(rLow)
        const lead = rLow.split(/[,(]/)[0].trim()
        if (yrM && lead.length >= 3) {
            return bodyLow.includes(lead.split(/\s+/)[0]) && bodyLow.includes(yrM[1])
        }
        return true
    })
    const activeRefs = citedFiltered.length > 0 ? citedFiltered : cleanedRefs

    const sortKey = (entry: string): [string, string, string] => {
        const clean = entry.replace(/^[^A-Za-z]+/, "").toLowerCase().replace(/^(?:the|an|a)\s+/, "")
        const m = /^(.+?)\(((?:19|20)\d{2})[a-z]?\)\.?\s*(.*)$/.exec(clean)
        if (m) {
            return [m[1].trim(), m[2], m[3].replace(/\*/g, "").trim()]
        }
        return [clean, "9999", clean]
    }

    activeRefs.sort((a, b) => {
        const ka = sortKey(a)
        const kb = sortKey(b)
        if (ka[0] !== kb[0]) return ka[0].localeCompare(kb[0])
        if (ka[1] !== kb[1]) return ka[1].localeCompare(kb[1])
        return ka[2].localeCompare(kb[2])
    })

    const groupCounts = new Map<string, number>()
    for (const ref of activeRefs) {
        const [author, yr] = sortKey(ref)
        if (yr !== "9999") {
            const k = `${author}|${yr}`
            groupCounts.set(k, (groupCounts.get(k) || 0) + 1)
        }
    }

    const groupSeen = new Map<string, number>()
    const finalRefs = activeRefs.map((ref) => {
        const [author, yr] = sortKey(ref)
        const k = `${author}|${yr}`
        if (yr !== "9999" && (groupCounts.get(k) || 0) > 1) {
            const idx = groupSeen.get(k) || 0
            groupSeen.set(k, idx + 1)
            const letter = String.fromCharCode(97 + idx)
            const updatedRef = ref.replace(new RegExp(`\\(${yr}[a-z]?\\)`), `(${yr}${letter})`)
            const actMatch = /\bAct\s+(\d+)\b/i.exec(updatedRef)
            if (actMatch && author.includes("republic of ghana")) {
                const actNum = actMatch[1]
                bodyPart = bodyPart.replace(
                    new RegExp(`(Act[\\s\\u00a0\\u202f]+${actNum}[^\n]*?\\(Republic of Ghana,[\\s\\u00a0\\u202f]*)${yr}[a-z]?(\\))`, "gi"),
                    `$1${yr}${letter}$2`,
                )
            }
            return updatedRef
        }
        return ref
    })

    for (const ref of finalRefs) {
        const actMatch = /\bAct\s+(\d+)\b/i.exec(ref)
        const yrMatch = /\(((?:19|20)\d{2}[a-z]?)\)/.exec(ref)
        if (actMatch && yrMatch && /^Republic of Ghana/i.test(ref)) {
            const actNum = actMatch[1]
            const yrTag = yrMatch[1]
            const hasParen = new RegExp(`Act\\s+${actNum}\\)?\\s*\\(Republic of Ghana,\\s*${yrTag}\\)`, "i").test(bodyPart)
            if (!hasParen) {
                bodyPart = bodyPart.replace(
                    new RegExp(`(\\(Act\\s+${actNum}\\)|\\bAct\\s+${actNum}\\b)(?!\\s*\\(Republic of Ghana)`, "iu"),
                    `$1 (Republic of Ghana, ${yrTag})`,
                )
            }
        }
    }

    bodyPart = bodyPart.replace(/(\(Republic of Ghana,\s*(?:19|20)\d{2}[a-z]?\))(?:\s*\1)+/giu, "$1")
    return `${bodyPart}\n\n${headingLine}\n${finalRefs.join("\n")}`
}

function normalizeClinicalSymbols(raw: string): string {
    return raw
        .replace(/\$([^$\n]+)\$/g, (_m, inner: string) =>
            inner
                .replace(/~/g, " ")
                .replace(/\\times/g, "×")
                .replace(/\\leq|<=/g, "≤")
                .replace(/\\geq|>=/g, "≥")
                .replace(/\\pm/g, "±")
                .replace(/\^\{?([0-9+-]+)\}?/g, "$1")
                .replace(/\s+/g, " ")
                .trim()
        )
        .replace(/\bdeg\s*C\b/g, "°C")
        .replace(/&([A-Z])/g, "& $1")
}

export function cleanAcademicFormalism(raw: string): string {
    let text = (raw || "").trim()
    text = text.replace(/^```[a-zA-Z]*\s*/g, "").replace(/\s*```$/g, "")
    text = text.replace(/^(?:certainly|sure|of course|here is|here are|as an ai)[^\n]*\n+/i, "")
    text = text.replace(/\n+(?:hope this helps|feel free to|let me know if)[^\n]*$/i, "")

    text = text.replace(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2705\u274C\u2B50\u26A0\uFE0F]/gu, "")

    text = text.replace(/(?<=\s)@(?=\s)/g, "at")
    text = text.replace(/(?<=\d)\s*@\s*(?=\d)/g, " at ")
    text = text.replace(/(?<![A-Za-z0-9._%+-])@[A-Za-z0-9_.-]+/g, "")
    text = text.replace(/(?<![A-Za-z0-9._%+-])@(?![A-Za-z0-9._%+-])/g, "at")

    text = text.replace(/\bw\/o\b/gi, "without")
    text = text.replace(/\bw\/\b/gi, "with")
    text = text.replace(/\bb\/c\b/gi, "because")

    text = text.replace(/\s*—\s*/g, ", ")
    text = text.replace(/\s+--\s+/g, ", ")
    text = normalizeClinicalSymbols(text)
    text = text.replace(/(\|[^\n]+\|)\n\s*\n(\|[^\n]+\|)/g, "$1\n$2")
    text = text.replace(/(\|[^\n]+\|)\n\s*\n(\|[^\n]+\|)/g, "$1\n$2")

    for (const [rx, repl] of TS_CONTRACTION_MAP) {
        text = text.replace(rx, (m) => (m[0] === m[0].toUpperCase() ? repl[0].toUpperCase() + repl.slice(1) : repl))
    }

    for (const [rx, repl] of TS_AI_CLICHE_MAP) {
        text = text.replace(rx, (m) => (m[0] === m[0].toUpperCase() ? repl[0].toUpperCase() + repl.slice(1) : repl))
    }

    text = text.replace(
        /(^|[.!?]\s+|\n+)(?:Furthermore,|Moreover,|Additionally,|It is important to note that|It is worth noting that|It is worth mentioning that|In conclusion,|To conclude,|To sum up,|To summarize,|Ultimately,|Fundamentally,|Essentially,|In today's fast-paced world,)\s+([a-zA-Z])/gi,
        (_, lead: string, firstChar: string) => `${lead}${firstChar.toUpperCase()}`,
    )

    text = text.replace(/<\/?(?:br|p|div|span|b|i|strong|em|u)\s*\/?>/gi, " ")
    text = text.replace(/`/g, "")
    text = text.replace(/[ \t]{2,}/g, " ")
    text = text.replace(/\n{3,}/g, "\n\n")
    return reconcileExportReferencesAndCitations(text.trim())
}

export function auditAcademicFormalism(raw: string): AcademicFormalismAuditResult {
    const text = raw || ""
    const flagged: string[] = []

    const atMatches = text.match(/(?<![A-Za-z0-9._%+-])@[A-Za-z0-9_.-]*/g) || []
    if (atMatches.length > 0) flagged.push(`Informal "@" symbol (${atMatches.slice(0, 3).join(", ")})`)

    const emojiMatches = text.match(/[\u{1F300}-\u{1FAFF}\u2600-\u27BF\u2705\u274C\u2B50\u26A0]/gu) || []
    if (emojiMatches.length > 0) flagged.push(`Decorative emoji/icon (${emojiMatches.slice(0, 3).join(" ")})`)

    const emDashMatches = text.match(/—/g) || []
    if (emDashMatches.length > 0) flagged.push(`AI-style em-dash "—" (${emDashMatches.length}x)`)

    const foundContractions: string[] = []
    for (const [rx] of TS_CONTRACTION_MAP) {
        const m = text.match(rx)
        if (m) foundContractions.push(...m)
    }
    if (foundContractions.length > 0) {
        flagged.push(`Informal contractions (${Array.from(new Set(foundContractions)).slice(0, 4).join(", ")})`)
    }

    const foundCliches: string[] = []
    for (const [rx] of TS_AI_CLICHE_MAP) {
        const m = text.match(rx)
        if (m) foundCliches.push(...m)
    }
    if (foundCliches.length > 0) {
        flagged.push(`AI stock phrases (${Array.from(new Set(foundCliches)).slice(0, 4).join(", ")})`)
    }

    const voiceMatches = text.match(/\b(?:you|your|yours|let's|as an ai|here is your|hope this helps)\b/gi) || []
    if (voiceMatches.length > 0) {
        flagged.push(`Conversational second-person/chat tone (${Array.from(new Set(voiceMatches)).slice(0, 4).join(", ")})`)
    }

    const mdMatches = text.match(/(?:```|<br\s*\/?>|\*\*\*|___)/gi) || []
    if (mdMatches.length > 0) {
        flagged.push(`Unrendered markup artifact (${Array.from(new Set(mdMatches)).slice(0, 3).join(", ")})`)
    }

    const totalFlags =
        atMatches.length * 4 +
        emojiMatches.length * 4 +
        emDashMatches.length * 2 +
        foundContractions.length * 3 +
        foundCliches.length * 3 +
        voiceMatches.length * 2 +
        mdMatches.length * 4

    const score = Math.max(40, Math.min(100, 100 - totalFlags))
    return {
        score,
        atSymbolCount: atMatches.length,
        emojiCount: emojiMatches.length,
        emDashCount: emDashMatches.length,
        contractionCount: foundContractions.length,
        aiClicheCount: foundCliches.length,
        informalVoiceCount: voiceMatches.length,
        rawMarkdownCount: mdMatches.length,
        flaggedItems: flagged,
    }
}

function isReferencesHeading(text: string): boolean {
    const clean = text.replace(/^[0-9.]+\s*/, "").trim().toLowerCase()
    return clean.startsWith("references") || clean.startsWith("bibliography") || clean.startsWith("reference list")
}

function parseMarkdownBlocks(markdown: string): DocBlock[] {
    const blocks: DocBlock[] = []
    const lines = cleanAcademicFormalism(markdown).split(/\r?\n/)
    let i = 0

    while (i < lines.length) {
        const trimmed = lines[i].trim()
        if (!trimmed) {
            i++
            continue
        }

        const parseAnyPipeCells = (rowStr: string): string[] => {
            const clean = rowStr.replace(/\|\|/g, "|").replace(/^\||\|$/g, "")
            return clean.split("|").map((c) => c.trim())
        }
        const isAnySeparatorRow = (cells: string[]): boolean =>
            cells.length > 0 && cells.every((c) => /^[:\-\s]+$/.test(c))

        if (trimmed.includes("|") && parseAnyPipeCells(trimmed).filter(Boolean).length >= 2) {
            const tableRows: string[][] = []
            while (i < lines.length) {
                const cur = lines[i].trim()
                if (!cur.includes("|")) break
                const cells = parseAnyPipeCells(cur)
                if (cells.length >= 2 && !isAnySeparatorRow(cells)) {
                    tableRows.push(cells)
                }
                i++
            }
            if (tableRows.length >= 1) {
                const colCount = Math.max(...tableRows.map((r) => r.length))
                const padRow = (r: string[]) => {
                    const copy = [...r]
                    while (copy.length < colCount) copy.push("")
                    return copy.slice(0, colCount)
                }
                const headers = padRow(tableRows[0])
                const dataRows = tableRows.slice(1).map(padRow)
                blocks.push({ kind: "table", headers, rows: dataRows })
            }
            continue
        }

        if (/^#{1,4}\s+/.test(trimmed) || (/^\*\*.*\*\*$/.test(trimmed) && trimmed.length < 95)) {
            blocks.push({ kind: "heading", text: stripMd(trimmed) })
        } else if (/^[-*•]\s+/.test(trimmed)) {
            blocks.push({ kind: "bullet", text: stripMd(trimmed.replace(/^[-*•]\s+/, "")) })
        } else {
            blocks.push({ kind: "paragraph", text: stripMd(trimmed) })
        }
        i++
    }

    return blocks
}



function triggerDownload(blob: Blob, filename: string) {
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = filename
    document.body.appendChild(a)
    a.click()
    setTimeout(() => {
        document.body.removeChild(a)
        URL.revokeObjectURL(url)
    }, 250)
}

const CRC_TABLE = (() => {
    const table = new Uint32Array(256)
    for (let i = 0; i < 256; i++) {
        let c = i
        for (let k = 0; k < 8; k++) {
            c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
        }
        table[i] = c >>> 0
    }
    return table
})()

function crc32(bytes: Uint8Array): number {
    let crc = 0xffffffff
    for (let i = 0; i < bytes.length; i++) {
        crc = CRC_TABLE[(crc ^ bytes[i]) & 0xff] ^ (crc >>> 8)
    }
    return (crc ^ 0xffffffff) >>> 0
}

type ZipEntry = { path: string; content: string | Uint8Array }

function buildZip(files: ZipEntry[], mimeType: string): Blob {
    const encoder = new TextEncoder()
    const localParts: Uint8Array[] = []
    const centralParts: Uint8Array[] = []
    let offset = 0

    for (const f of files) {
        const nameBytes = encoder.encode(f.path)
        const dataBytes = typeof f.content === "string" ? encoder.encode(f.content) : f.content
        const checksum = crc32(dataBytes)

        const localHeader = new Uint8Array(30 + nameBytes.length)
        const lv = new DataView(localHeader.buffer)
        lv.setUint32(0, 0x04034b50, true)
        lv.setUint16(4, 20, true)
        lv.setUint16(6, 0x0800, true)
        lv.setUint32(14, checksum, true)
        lv.setUint32(18, dataBytes.length, true)
        lv.setUint32(22, dataBytes.length, true)
        lv.setUint16(26, nameBytes.length, true)
        localHeader.set(nameBytes, 30)
        localParts.push(localHeader, dataBytes)

        const centralHeader = new Uint8Array(46 + nameBytes.length)
        const cv = new DataView(centralHeader.buffer)
        cv.setUint32(0, 0x02014b50, true)
        cv.setUint16(4, 20, true)
        cv.setUint16(6, 20, true)
        cv.setUint16(8, 0x0800, true)
        cv.setUint32(16, checksum, true)
        cv.setUint32(20, dataBytes.length, true)
        cv.setUint32(24, dataBytes.length, true)
        cv.setUint16(28, nameBytes.length, true)
        cv.setUint32(42, offset, true)
        centralHeader.set(nameBytes, 46)
        centralParts.push(centralHeader)

        offset += localHeader.length + dataBytes.length
    }

    const centralSize = centralParts.reduce((acc, p) => acc + p.length, 0)
    const endRecord = new Uint8Array(22)
    const ev = new DataView(endRecord.buffer)
    ev.setUint32(0, 0x06054b50, true)
    ev.setUint16(8, files.length, true)
    ev.setUint16(10, files.length, true)
    ev.setUint32(12, centralSize, true)
    ev.setUint32(16, offset, true)

    const allParts = [...localParts, ...centralParts, endRecord]
    const totalLen = allParts.reduce((s, p) => s + p.byteLength, 0)
    const combined = new Uint8Array(new ArrayBuffer(totalLen))
    let pos = 0
    for (const p of allParts) {
        combined.set(p, pos)
        pos += p.byteLength
    }
    return new Blob([combined], { type: mimeType })
}

function decodeJpegDataUrl(dataUrl?: string): { bytes: Uint8Array; width: number; height: number } | null {
    if (!dataUrl || !dataUrl.startsWith("data:image/")) return null
    const commaIdx = dataUrl.indexOf(",")
    if (commaIdx === -1) return null
    const b64 = dataUrl.slice(commaIdx + 1)
    try {
        const binary = atob(b64)
        const bytes = new Uint8Array(binary.length)
        for (let i = 0; i < binary.length; i++) {
            bytes[i] = binary.charCodeAt(i)
        }
        let width = 240
        let height = 240
        let i = 2
        while (i + 9 < bytes.length) {
            if (bytes[i] !== 0xff) {
                i++
                continue
            }
            const marker = bytes[i + 1]
            const segLen = (bytes[i + 2] << 8) | bytes[i + 3]
            if (marker === 0xc0 || marker === 0xc2) {
                height = (bytes[i + 5] << 8) | bytes[i + 6]
                width = (bytes[i + 7] << 8) | bytes[i + 8]
                break
            }
            if (segLen < 2) break
            i += 2 + segLen
        }
        return { bytes, width: Math.max(1, width), height: Math.max(1, height) }
    } catch {
        return null
    }
}

function toPdfSafe(text: string): string {
    return normalizeClinicalSymbols(text)
        .replace(/\*\*([^*]+)\*\*/g, "$1")
        .replace(/\*([^*]+)\*/g, "$1")
        .replace(/[•●▪]/g, "-")
        .replace(/[–—‑]/g, "-")
        .replace(/[‘’]/g, "'")
        .replace(/[“”]/g, '"')
        .replace(/→/g, "->")
        .replace(/≤/g, "<=")
        .replace(/≥/g, ">=")
        .replace(/±/g, "+/-")
        .replace(/×/g, "x")
        .replace(/[^\x20-\x7E\xB0]/g, " ")
}

function sanitizeExportReferences(markdown: string): string {
    let text = markdown
        .replace(/Data Protection Act,\s*2012\s*\(Act\s*842\)/gi, "Data Protection Act, 2012 (Act 843)")
        .replace(/Data Protection Act\s*\(Act\s*842\)/gi, "Data Protection Act, 2012 (Act 843)")
        .replace(/(\(Act\s*\d+\)\.)\s+(?:Ghana\s+Corporation|Publishing\s+Corporation)\.?/gi, "$1 Ghana Publishing Corporation.")
        .replace(/Ghana Data Protection Authority\s*\(GDPA\)/gi, "Data Protection Commission (DPC)")
        .replace(/Ghana Data Protection Authority/gi, "Data Protection Commission, Ghana")
        .replace(/\(GDPA\s+(20\d{2})\)/g, "(DPC $1)")

    const refHeaderRegex = /(^##\s*(?:\d+\.\s*)?(?:(?:Key|Selected|Academic|Core)\s+)?(?:References|Bibliography|Works Cited)[^\n]*\n)([\s\S]*)$/im
    const match = text.match(refHeaderRegex)
    if (!match || match.index === undefined) return text

    const bodyPart = text.slice(0, match.index).trimEnd()
    const headingLine = match[1].trim()
    const rawRefLines = match[2]
        .split(/\r?\n/)
        .map((l) => l.trim())
        .filter(Boolean)

    const seenExact = new Set<string>()
    const seenStems = new Set<string>()
    const kept: string[] = []

    const bodyLower = bodyPart.toLowerCase()
    for (const line of rawRefLines) {
        if (line.startsWith("## ")) break
        const cleanLine = line
            .replace(/^[-*•]\s+/, "")
            .replace(/\bWorld Health Organization\.\s+Republic of Ghana\.?$/i, "World Health Organization.")
            .trim()
        const withoutNum = cleanLine.replace(/^\[?\d+\]?[.)]\s*/, "").trim()
        if (withoutNum.length < 20) continue
        const leadAuthor = withoutNum.split(/[,(.]/)[0].trim().toLowerCase()
        const authorTokens = leadAuthor.split(/\s+/).filter((w) => w.length >= 4 && !["republic", "ghana", "ministry", "health", "world", "organization", "service"].includes(w))
        const citedInBody =
            (/world health organization/i.test(withoutNum) && (bodyLower.includes("world health organization") || bodyLower.includes("(who"))) ||
            (/ghana health service/i.test(withoutNum) && (bodyLower.includes("ghana health service") || bodyLower.includes("(ghs"))) ||
            (/ministry of health/i.test(withoutNum) && (bodyLower.includes("ministry of health") || bodyLower.includes("(moh"))) ||
            (/act\s*857/i.test(withoutNum) && bodyLower.includes("857")) ||
            (/act\s*843/i.test(withoutNum) && bodyLower.includes("843")) ||
            (/act\s*651/i.test(withoutNum) && bodyLower.includes("651")) ||
            (authorTokens.length > 0 && authorTokens.slice(0, 2).some((tok) => bodyLower.includes(tok)))
        if (!citedInBody) continue
        if (!/[.)]$/.test(withoutNum) && !/https?:\/\//i.test(withoutNum) && !/\b(19|20)\d{2}\b/.test(withoutNum)) {
            continue
        }
        const years = withoutNum.match(/\b(20\d{2}|21\d{2})\b/g) || []
        if (years.some((y) => Number(y) > 2026)) continue

        const exactKey = withoutNum.toLowerCase().replace(/[^a-z0-9]+/g, " ").trim()
        if (seenExact.has(exactKey)) continue

        const stemKey = withoutNum
            .toLowerCase()
            .replace(/\b\d+\b/g, "#")
            .replace(/[^a-z#]+/g, " ")
            .trim()
            .split(/\s+/)
            .slice(0, 10)
            .join(" ")
        if (seenStems.has(stemKey)) continue

        seenExact.add(exactKey)
        seenStems.add(stemKey)
        kept.push(cleanLine)
        if (kept.length >= 8) break
    }

    const existingRefText = kept.join(" ").toLowerCase()
    const bodyLow = bodyPart.toLowerCase()
    const isChicagoExport = /chicago/i.test(text) || /\b20\d{2}\.\s+[A-Z]/.test(existingRefText)
    const requiredBodyRefs: Array<[boolean, string, string]> = [
        [
            bodyLow.includes("act 851") || bodyLow.includes("public health act"),
            "851",
            isChicagoExport
                ? "Republic of Ghana. 2012. Public Health Act, 2012 (Act 851). Ghana Publishing Corporation."
                : "Republic of Ghana. (2012). Public Health Act, 2012 (Act 851). Ghana Publishing Corporation.",
        ],
        [
            bodyLow.includes("act 651") || bodyLow.includes("labour act"),
            "651",
            isChicagoExport
                ? "Republic of Ghana. 2003. Labour Act, 2003 (Act 651). Ghana Publishing Corporation."
                : "Republic of Ghana. (2003). Labour Act, 2003 (Act 651). Ghana Publishing Corporation.",
        ],
        [
            bodyLow.includes("world health organization 2016") || bodyLow.includes("world health organization, 2016") || bodyLow.includes("who 2016") || bodyLow.includes("who, 2016") || bodyLow.includes("workforce 2030"),
            "2016",
            isChicagoExport
                ? "World Health Organization. 2016. Global Strategy on Human Resources for Health: Workforce 2030. World Health Organization."
                : "World Health Organization. (2016). Global strategy on human resources for health: Workforce 2030. World Health Organization.",
        ],
        [
            bodyLow.includes("857") || bodyLow.includes("republic of ghana 2013") || bodyLow.includes("health professions regulatory bodies act"),
            "857",
            isChicagoExport
                ? "Republic of Ghana. 2013. Health Professions Regulatory Bodies Act, 2013 (Act 857). Ghana Publishing Corporation."
                : "Republic of Ghana. (2013). Health Professions Regulatory Bodies Act, 2013 (Act 857). Ghana Publishing Corporation.",
        ],
        [
            bodyLow.includes("843") || bodyLow.includes("republic of ghana 2012") || bodyLow.includes("data protection act"),
            "843",
            isChicagoExport
                ? "Republic of Ghana. 2012. Data Protection Act, 2012 (Act 843). Ghana Publishing Corporation."
                : "Republic of Ghana. (2012). Data Protection Act, 2012 (Act 843). Ghana Publishing Corporation.",
        ],
        [
            bodyLow.includes("ghana health service 2022") || bodyLow.includes("(ghs 2022") || bodyLow.includes("(ghs, 2022") || bodyLow.includes("national guidelines for clinical governance"),
            "clinical governance",
            isChicagoExport
                ? "Ghana Health Service. 2022. National Guidelines for Clinical Governance and Patient Safety in Health Facilities. Ghana Health Service Institutional Care Division."
                : "Ghana Health Service. (2022). National Guidelines for Clinical Governance and Patient Safety in Health Facilities. Ghana Health Service Institutional Care Division.",
        ],
    ]
    for (const [isCited, keyMarker, refEntry] of requiredBodyRefs) {
        if (isCited && !existingRefText.includes(keyMarker) && kept.length < 8) {
            kept.push(refEntry)
        }
    }
    if (kept.length === 0) return text
    return `${bodyPart}\n\n${headingLine}\n\n${kept.join("\n\n")}`
}

export function cleanAcademicPunctuation(text: string): string {
    if (!text) return ""
    return text
        .replace(/&amp;/gi, "&")
        .replace(/(\d)\s+%/g, "$1%")
        .replace(/[ \t]{2,}/g, " ")
        .trim()
}

function measurePdfTextWidth(text: string, fontSize: number, isBold = false): number {
    let units = 0
    for (let i = 0; i < text.length; i++) {
        const ch = text[i]
        if (ch === " ") {
            units += 0.27
        } else if ("MWGOQDHNU".includes(ch)) {
            units += 0.78
        } else if (ch >= "A" && ch <= "Z") {
            units += 0.68
        } else if ("mw".includes(ch)) {
            units += 0.72
        } else if ("iljtfr.,;:'\"!||()[]".includes(ch)) {
            units += 0.30
        } else if (ch >= "0" && ch <= "9") {
            units += 0.52
        } else {
            units += 0.49
        }
    }
    const boldMult = isBold ? 1.12 : 1.0
    return units * fontSize * boldMult
}

function wrapLinesByPdfWidth(
    text: string,
    maxWidthPt: number,
    fontSize: number,
    isBold = false
): string[] {
    const cleaned = cleanAcademicPunctuation(text)
    if (!cleaned) return []
    const words = cleaned.split(/\s+/)
    const lines: string[] = []
    let current = ""

    for (const word of words) {
        const candidate = current ? `${current} ${word}` : word
        if (measurePdfTextWidth(candidate, fontSize, isBold) <= maxWidthPt) {
            current = candidate
        } else {
            if (current) {
                lines.push(current)
                current = word
            } else {
                let chunk = ""
                for (const ch of word) {
                    if (measurePdfTextWidth(chunk + ch, fontSize, isBold) > maxWidthPt && chunk) {
                        lines.push(chunk)
                        chunk = ch
                    } else {
                        chunk += ch
                    }
                }
                current = chunk
            }
        }
    }
    if (current) lines.push(current)
    return lines
}

interface StyledSegment {
    text: string
    bold?: boolean
    italic?: boolean
}

function parseInlineSegments(raw: string): StyledSegment[] {
    const cleaned = cleanAcademicPunctuation(raw)
    if (!cleaned) return []
    const pattern = /(\*\*[^*]+?\*\*|\*[^*]+?\*|_[^_]+?_)/g
    const out: StyledSegment[] = []
    let lastIdx = 0
    let match: RegExpExecArray | null
    while ((match = pattern.exec(cleaned)) !== null) {
        if (match.index > lastIdx) {
            out.push({ text: cleaned.slice(lastIdx, match.index) })
        }
        const token = match[0]
        if (token.startsWith("**") && token.endsWith("**")) {
            out.push({ text: token.slice(2, -2), bold: true })
        } else {
            out.push({ text: token.slice(1, -1), italic: true })
        }
        lastIdx = match.index + token.length
    }
    if (lastIdx < cleaned.length) {
        out.push({ text: cleaned.slice(lastIdx) })
    }
    return out.length > 0 ? out : [{ text: cleaned }]
}

function stripInlineMarkers(raw: string): string {
    return cleanAcademicPunctuation(
        raw
            .replace(/\*\*([^*]+?)\*\*/g, "$1")
            .replace(/\*([^*]+?)\*/g, "$1")
            .replace(/(^|\s)_([^_]+?)_(?=\s|[.,;:!?]|$)/g, "$1$2")
            .replace(/\*/g, "")
    )
}

function escapePdf(text: string): string {
    return toPdfSafe(text)
        .replace(/\\/g, "\\\\")
        .replace(/\(/g, "\\(")
        .replace(/\)/g, "\\)")
}

function wrapLines(text: string, maxChars: number): string[] {
    const words = text.split(/\s+/).filter(Boolean)
    if (words.length === 0) return [""]
    const out: string[] = []
    let cur = ""
    for (const w of words) {
        if (!cur) cur = w
        else if (cur.length + 1 + w.length <= maxChars) cur += " " + w
        else {
            out.push(cur)
            cur = w
        }
    }
    if (cur) out.push(cur)
    return out
}

function toLowerRoman(num: number): string {
    if (num <= 0) return "i"
    const pairs: Array<[number, string]> = [
        [1000, "m"], [900, "cm"], [500, "d"], [400, "cd"],
        [100, "c"], [90, "xc"], [50, "l"], [40, "xl"],
        [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"],
    ]
    let n = Math.floor(num)
    let out = ""
    for (const [val, sym] of pairs) {
        while (n >= val) {
            out += sym
            n -= val
        }
    }
    return out
}

function formatPageNumberLabel(
    pageNum: number,
    totalPages: number,
    fmt: "arabic" | "page_x_of_y" | "roman_lower" | "none"
): string {
    if (fmt === "none") return ""
    if (fmt === "page_x_of_y") return `Page ${pageNum} of ${totalPages}`
    if (fmt === "roman_lower") return toLowerRoman(pageNum)
    return String(pageNum)
}

export function applyTableModeToBlocks(
    blocks: ReturnType<typeof parseMarkdownBlocks>,
    tableMode?: "auto" | "none" | "include"
) {
    if (tableMode !== "none") return blocks
    const out: ReturnType<typeof parseMarkdownBlocks> = []
    for (const blk of blocks) {
        if (blk.kind === "table") {
            for (const row of blk.rows) {
                const pairs = row
                    .map((cell, idx) => {
                        const h = (blk.headers[idx] || "").trim()
                        const c = (cell || "").trim()
                        if (!c || c === "-") return ""
                        return h ? `${h}: ${c}` : c
                    })
                    .filter(Boolean)
                if (pairs.length > 0) {
                    out.push({ kind: "paragraph", text: `${pairs.join("; ")}.` })
                }
            }
        } else {
            out.push(blk)
        }
    }
    return out
}

export function exportAssignmentPdf(meta: AssignmentCoverMeta, bodyMarkdown: string) {
    bodyMarkdown = cleanAcademicFormalism(bodyMarkdown)
    const serifFonts = new Set(["Times New Roman", "Georgia", "Cambria", "Garamond"])
    const isSerif = serifFonts.has(meta.fontFamily)
    const regFont = isSerif ? "Times-Roman" : "Helvetica"
    const boldFont = isSerif ? "Times-Bold" : "Helvetica-Bold"
    const basePt = Number.parseInt(String(meta.fontSize || "12pt").replace(/[^0-9]/g, ""), 10) || 12
    const headingPt = Math.min(16, basePt + 1)
    const tablePt = Math.max(10.5, basePt - 1)
    const spacingMult =
        meta.lineSpacing === "2.0" ? 1.85 : meta.lineSpacing === "1.5" ? 1.48 : meta.lineSpacing === "1.15" ? 1.25 : 1.15
    const lineStep = Math.round(basePt * spacingMult * 10) / 10
    const jpeg = decodeJpegDataUrl(meta.crestDataUrl)
    const affJpeg = decodeJpegDataUrl(meta.affiliateCrestDataUrl)
    const layout = meta.coverLayout || "centered_classic"
    const logoPlacement = meta.logoPlacement || (layout === "dual_crest" ? "top" : "middle")
    const metaAlign = meta.metaAlign || (layout === "left_meta" ? "left" : "center")
    const useBorder = Boolean(meta.showPageBorder || layout === "bordered_frame")
    const useCaps = meta.allCapsHeadings !== false

    // Page 1: Unnumbered Institutional Cover Page
    const coverOps: string[] = []
    if (useBorder) {
        coverOps.push("q 1.2 w 0.12 0.35 0.31 RG 42 42 511 758 re S 0.6 w 47 47 501 748 re S Q")
    }
    coverOps.push("BT")
    const centerLine = (txt: string, y: number, bold: boolean, size: number) => {
        const safe = toPdfSafe(txt)
        const approxW = safe.length * size * 0.47
        const x = Math.max(58, (595 - approxW) / 2)
        coverOps.push(`${bold ? "/F2" : "/F1"} ${size} Tf 1 0 0 1 ${x.toFixed(1)} ${y.toFixed(1)} Tm (${escapePdf(safe)}) Tj`)
    }
    const drawCrests = (yTop: number) => {
        const pdfCrestScale = meta.crestSize === "compact" ? 0.78 : meta.crestSize === "large" ? 1.32 : 1.0
        coverOps.push("ET")
        const maxSide = Math.round((74) * pdfCrestScale)
        const placeOne = (img: NonNullable<typeof jpeg>, xCenter: number, tag: string) => {
            const aspect = img.width / img.height
            const imgW = aspect >= 1 ? maxSide : maxSide * aspect
            const imgH = aspect >= 1 ? maxSide / aspect : maxSide
            const imgX = xCenter - imgW / 2
            const imgY = yTop - imgH
            coverOps.push(`q ${imgW.toFixed(1)} 0 0 ${imgH.toFixed(1)} ${imgX.toFixed(1)} ${imgY.toFixed(1)} cm ${tag} Do Q`)
            return imgH
        }
        let usedH = 0
        if (jpeg && affJpeg) {
            const h1 = placeOne(jpeg, 225, "/Im1")
            const h2 = placeOne(affJpeg, 370, "/Im2")
            usedH = Math.max(h1, h2) + 12
        } else if (jpeg) {
            usedH = placeOne(jpeg, 297.5, "/Im1") + 12
        } else if (affJpeg) {
            usedH = placeOne(affJpeg, 297.5, "/Im2") + 12
        }
        coverOps.push("BT")
        return yTop - usedH
    }

    let cy = 754
    if (logoPlacement === "top" && (jpeg || affJpeg)) {
        cy = drawCrests(cy) - 6
    }
    const instClean = formatInstitutionTitleCase(cleanAcademicPunctuation(meta.institution))
    const instText = useCaps ? instClean.toUpperCase() : instClean
    for (const line of wrapLinesByPdfWidth(instText, 445, 14.5, true)) {
        centerLine(line, cy, true, 14.5)
        cy -= 21
    }
    cy -= 4
    const deptClean = cleanAcademicPunctuation(meta.department)
    const deptText = useCaps ? deptClean.toUpperCase() : deptClean
    for (const line of wrapLinesByPdfWidth(deptText, 445, 11.5, true)) {
        centerLine(line, cy, true, 11.5)
        cy -= 17
    }
    const progLine = cleanAcademicPunctuation(
        [meta.programme.trim(), meta.level.trim() ? `(${escapeXml(meta.level.trim())})` : ""].filter(Boolean).join(" ")
    )
    if ((meta.coverVisibility?.showProgrammeLevel !== false) && progLine) {
        cy -= 6
        for (const pLine of wrapLinesByPdfWidth(progLine, 445, 11, false)) {
            centerLine(pLine, cy, false, 11)
            cy -= 16
        }
    }
    if (logoPlacement === "middle" && (jpeg || affJpeg)) {
        cy = drawCrests(cy - 12) - 18
    } else {
        cy -= 26
    }

    const drawPdfRule = (yRule: number, x1 = 96, x2 = 499, width = 0.9) => {
        coverOps.push("ET")
        coverOps.push(`0.20 0.25 0.33 RG ${width.toFixed(2)} w ${x1.toFixed(1)} ${yRule.toFixed(1)} m ${x2.toFixed(1)} ${yRule.toFixed(1)} l S`)
        coverOps.push("BT")
    }

    if (meta.showCoverRuleLines) {
        drawPdfRule(cy + 4, 88, 507, 1.0)
        cy -= 22
    } else {
        cy -= 14
    }
    const courseBanner = cleanAcademicPunctuation(
        [meta.courseCode, meta.courseTitle].filter(Boolean).join(": ") || "ACADEMIC ASSIGNMENT"
    )
    for (const line of wrapLinesByPdfWidth(useCaps ? courseBanner.toUpperCase() : courseBanner, 445, 12.5, true)) {
        centerLine(line, cy, true, 12.5)
        cy -= 19
    }
    if (logoPlacement === "above_title" && (jpeg || affJpeg)) {
        cy = drawCrests(cy - 10) - 14
    }
    cy -= 10
    for (const line of wrapLinesByPdfWidth(cleanAcademicPunctuation(meta.assignmentTitle), 445, 12.5, true)) {
        centerLine(line, cy, true, 12.5)
        cy -= 19
    }
    if (meta.showCoverRuleLines) {
        cy -= 6
        drawPdfRule(cy + 2, 88, 507, 1.0)
        cy -= 30
    } else {
        cy -= 28
    }

    const leftMeta: string[] = buildCoverMetaLines(meta)
    const shouldUnderline = Boolean(meta.underlineCoverValues)

    // Pre-parse rows so every label column and every value column align to crisp vertical axes
    const parsedMetaRows = leftMeta.map((rawRow) => {
        const cleanRow = cleanAcademicPunctuation(rawRow.replace(/_{4,}/g, ""))
        const colonIdx = cleanRow.indexOf(":")
        if (colonIdx > 0 && colonIdx < 34) {
            return {
                hasColon: true,
                label: cleanRow.slice(0, colonIdx + 1),
                value: cleanRow.slice(colonIdx + 1).trim(),
                raw: cleanRow,
            }
        }
        return { hasColon: false, label: "", value: "", raw: cleanRow }
    })

    const maxLabelColW = parsedMetaRows.reduce((acc, r) => {
        if (!r.hasColon) return acc
        return Math.max(acc, measurePdfTextWidth(r.label, 10.5, true) + 18)
    }, 135)

    const maxRowTotalW = parsedMetaRows.reduce((acc, r) => {
        if (!r.hasColon) return Math.max(acc, measurePdfTextWidth(r.raw, 10.5, true))
        const vW = r.value
            ? Math.min(285, measurePdfTextWidth(r.value, 10.5, false))
            : meta.showCoverRuleLines
              ? 185
              : 0
        return Math.max(acc, maxLabelColW + vW)
    }, 260)

    const blockStartX =
        metaAlign === "center"
            ? Math.max(72, Math.min(185, (595 - Math.min(451, maxRowTotalW)) / 2))
            : 72
    const valColX = blockStartX + maxLabelColW
    const valColMaxW = Math.max(150, 523 - valColX)

    for (const row of parsedMetaRows) {
        if (row.hasColon) {
            coverOps.push(`/F2 11.5 Tf 1 0 0 1 ${blockStartX.toFixed(1)} ${cy.toFixed(1)} Tm (${escapePdf(row.label)}) Tj`)
            if (row.value) {
                const valLines = wrapLinesByPdfWidth(row.value, valColMaxW, 11.5, false)
                valLines.forEach((vLine, vIdx) => {
                    const lineY = cy - vIdx * 17
                    coverOps.push(`/F1 11.5 Tf 1 0 0 1 ${valColX.toFixed(1)} ${lineY.toFixed(1)} Tm (${escapePdf(vLine)}) Tj`)
                    if (shouldUnderline) {
                        const lineW = measurePdfTextWidth(vLine, 11.5, false)
                        drawPdfRule(lineY - 3, valColX, Math.min(523, valColX + lineW), 0.65)
                    }
                })
                cy -= Math.max(1, valLines.length) * 18 + 3
            } else {
                if (meta.showCoverRuleLines) {
                    drawPdfRule(cy - 3, valColX, Math.min(523, valColX + 185), 0.65)
                }
                cy -= 21
            }
        } else {
            for (const wrapped of wrapLinesByPdfWidth(row.raw, 445, 11.5, true)) {
                if (metaAlign === "center") {
                    centerLine(wrapped, cy, true, 11.5)
                } else {
                    coverOps.push(`/F2 11.5 Tf 1 0 0 1 ${blockStartX.toFixed(1)} ${cy.toFixed(1)} Tm (${escapePdf(wrapped)}) Tj`)
                }
                cy -= 18
            }
        }
    }

    const drawPdfGroupMembers = (
        targetOps: string[],
        startY: number,
        align: "center" | "left"
    ): number => {
        const gmFormat = meta.groupMembersFormat || "table"
        const gmSerial = meta.groupMembersSerial !== false
        const showIdx = meta.coverVisibility?.showIndexNumber !== false
        const validMembers = meta.groupMembers.filter((m) => m.name.trim() || m.indexNumber.trim())
        const rowsData =
            validMembers.length > 0
                ? validMembers
                : [{ name: meta.studentName.trim() || "Student", indexNumber: meta.indexNumber.trim() }]

        let yCur = startY - 4

        if (gmFormat === "list") {
            const hdr = "GROUP MEMBERS:"
            if (align === "center") {
                const w = measurePdfTextWidth(hdr, 11.5, true)
                targetOps.push(`/F2 11.5 Tf 1 0 0 1 ${Math.max(72, (595 - w) / 2).toFixed(1)} ${yCur.toFixed(1)} Tm (${escapePdf(hdr)}) Tj`)
            } else {
                targetOps.push(`/F2 11.5 Tf 1 0 0 1 72.0 ${yCur.toFixed(1)} Tm (${escapePdf(hdr)}) Tj`)
            }
            yCur -= 18

            rowsData.forEach((m, idx) => {
                const numPrefix = gmSerial ? `${idx + 1}. ` : ""
                const idxPart =
                    showIdx && m.indexNumber.trim()
                        ? ` - ${cleanAcademicPunctuation(m.indexNumber.trim())}`
                        : ""
                const rowText = `${numPrefix}${cleanAcademicPunctuation(m.name.trim() || "Member")}${idxPart}`
                for (const line of wrapLinesByPdfWidth(rowText, 445, 11.5, false)) {
                    if (align === "center") {
                        const lw = measurePdfTextWidth(line, 11.5, false)
                        targetOps.push(`/F1 11.5 Tf 1 0 0 1 ${Math.max(72, (595 - lw) / 2).toFixed(1)} ${yCur.toFixed(1)} Tm (${escapePdf(line)}) Tj`)
                    } else {
                        targetOps.push(`/F1 11.5 Tf 1 0 0 1 72.0 ${yCur.toFixed(1)} Tm (${escapePdf(line)}) Tj`)
                    }
                    yCur -= 16.5
                }
            })
            return yCur - 6
        }

        // Table Form (with or without S/N and Index Number)
        const cols: Array<{ header: string; width: number }> = []
        if (gmSerial) cols.push({ header: "S/N", width: 46 })
        cols.push({ header: "Student Full Name", width: showIdx ? (gmSerial ? 259 : 295) : (gmSerial ? 405 : 451) })
        if (showIdx) cols.push({ header: "Index Number", width: gmSerial ? 146 : 156 })

        const x0 = 72
        const tableW = cols.reduce((acc, c) => acc + c.width, 0)
        const rowH = 21

        const drawTableRow = (cells: string[], isHeader: boolean, topY: number) => {
            targetOps.push("ET")
            targetOps.push(
                `0.15 0.18 0.24 RG ${isHeader ? "0.90" : "0.60"} w ${x0.toFixed(1)} ${(topY - rowH).toFixed(1)} ${tableW.toFixed(1)} ${rowH.toFixed(1)} re S`
            )
            let cx = x0
            for (let cIdx = 0; cIdx < cols.length - 1; cIdx++) {
                cx += cols[cIdx].width
                targetOps.push(
                    `0.15 0.18 0.24 RG 0.60 w ${cx.toFixed(1)} ${topY.toFixed(1)} m ${cx.toFixed(1)} ${(topY - rowH).toFixed(1)} l S`
                )
            }
            targetOps.push("BT")

            let tx = x0
            cols.forEach((col, cIdx) => {
                const rawVal = cells[cIdx] || ""
                const maxCellW = col.width - 12
                let fitted = rawVal
                while (fitted.length > 3 && measurePdfTextWidth(fitted, 10.5, isHeader) > maxCellW) {
                    fitted = fitted.slice(0, -1)
                }
                const fontTag = isHeader ? "/F2" : "/F1"
                targetOps.push(
                    `${fontTag} 10.5 Tf 1 0 0 1 ${(tx + 6).toFixed(1)} ${(topY - 14.5).toFixed(1)} Tm (${escapePdf(fitted)}) Tj`
                )
                tx += col.width
            })
        }

        drawTableRow(
            cols.map((c) => c.header),
            true,
            yCur
        )
        yCur -= rowH

        rowsData.forEach((m, idx) => {
            const cellVals: string[] = []
            if (gmSerial) cellVals.push(String(idx + 1))
            cellVals.push(cleanAcademicPunctuation(m.name.trim() || "Member"))
            if (showIdx) cellVals.push(cleanAcademicPunctuation(m.indexNumber.trim() || "N/A"))
            drawTableRow(cellVals, false, yCur)
            yCur -= rowH
        })

        return yCur - 10
    }

    if (meta.submissionMode === "GROUP" && (meta.groupMembersPlacement || "cover") === "cover") {
        cy = drawPdfGroupMembers(coverOps, cy, metaAlign)
    }

    if (meta.includeDeclaration !== false && cy > 110) {
        cy -= 12
        const declTitle = "DECLARATION OF ORIGINALITY"
        if (metaAlign === "center") {
            centerLine(declTitle, cy, true, 11)
        } else {
            coverOps.push(`/F2 11 Tf 1 0 0 1 72 ${cy.toFixed(1)} Tm (${declTitle}) Tj`)
        }
        cy -= 14
        const declText =
            (meta.declarationText || "").trim() ||
            "I/We declare that this assignment is my/our original academic work and that all academic guidelines, textbooks, and literature sources used have been properly cited."
        for (const dLine of wrapLinesByPdfWidth(declText, 445, 11, false)) {
            if (metaAlign === "center") {
                centerLine(dLine, cy, false, 11)
            } else {
                coverOps.push(`/F1 11 Tf 1 0 0 1 72 ${cy.toFixed(1)} Tm (${escapePdf(dLine)}) Tj`)
            }
            cy -= 16
        }
        cy -= 14
        const sigStartX = metaAlign === "center" ? 132 : 72
        coverOps.push(`/F2 11 Tf 1 0 0 1 ${sigStartX.toFixed(1)} ${cy.toFixed(1)} Tm (Signature:) Tj`)
        drawPdfRule(cy - 2.5, sigStartX + 54, sigStartX + 188, 0.65)
        coverOps.push(`/F2 11 Tf 1 0 0 1 ${(sigStartX + 206).toFixed(1)} ${cy.toFixed(1)} Tm (Date:) Tj`)
        drawPdfRule(cy - 2.5, sigStartX + 236, sigStartX + 332, 0.65)
    }
    coverOps.push("ET")

    // Build body pages (1-inch margins = 72pt; Arabic page numbering starts at 1 on Body Page 1)
    const blocks = applyTableModeToBlocks(
        parseMarkdownBlocks(reconcileExportReferencesAndCitations(bodyMarkdown, meta.citationStyle)),
        meta.tableMode
    )
    const bodyPageOps: string[][] = []
    const tocEntries: Array<{ title: string; page: number }> = []
    let curOps: string[] = []
    let y = 755
    const leftMargin = 72
    const contentWidth = 451 // 595 - 2*72 (strict 1-inch margins)
    const bottomLimit = 72
    let inReferences = false

    const startNewBodyPage = () => {
        if (curOps.length > 0) {
            bodyPageOps.push(curOps)
        }
        curOps = []
        y = 755
    }

    startNewBodyPage()

    curOps.push("BT")
    for (const tLine of wrapLines(meta.assignmentTitle.toUpperCase(), 56)) {
        curOps.push(`/F2 12 Tf 1 0 0 1 ${leftMargin} ${y.toFixed(1)} Tm (${escapePdf(tLine)}) Tj`)
        y -= 18
    }
    y -= 8
    curOps.push("ET")

    for (const blk of blocks) {
        if (blk.kind === "table") {
            const cols = Math.max(1, blk.headers.length)
            const colW = contentWidth / cols
            const maxCharsPerCell = Math.max(10, Math.floor((colW - 10) / 5.2))
            const cellLineH = 11.5
            const padV = 6

            const drawSinglePdfRow = (
                ops: string[],
                wrappedCells: string[][],
                rowH: number,
                xStart: number,
                yTop: number,
                wCol: number,
                lh: number,
                pv: number,
                isHdr: boolean
            ) => {
                const yBottom = yTop - rowH
                for (let cIdx = 0; cIdx < cols; cIdx++) {
                    const cx = xStart + cIdx * wCol
                    ops.push("q")
                    ops.push(isHdr ? "0.95 w" : "0.6 w")
                    ops.push("0 0 0 RG")
                    ops.push("1 1 1 rg")
                    ops.push(`${cx.toFixed(1)} ${yBottom.toFixed(1)} ${wCol.toFixed(1)} ${rowH.toFixed(1)} re B`)
                    ops.push("Q")

                    ops.push("BT")
                    ops.push("0 0 0 rg")
                    if (isHdr) {
                        ops.push(`/F2 ${tablePt.toFixed(1)} Tf`)
                    } else {
                        ops.push(`/F1 ${tablePt.toFixed(1)} Tf`)
                    }
                    let ty = yTop - pv - 8.5
                    for (const wLine of wrappedCells[cIdx]) {
                        ops.push(`1 0 0 1 ${(cx + 5).toFixed(1)} ${ty.toFixed(1)} Tm (${escapePdf(wLine)}) Tj`)
                        ty -= lh
                    }
                    ops.push("0 0 0 rg")
                    ops.push("ET")
                }
            }

            const renderRow = (cells: string[], isHeader: boolean) => {
                const wrappedCells = cells.map((c) => wrapLines(c || "-", maxCharsPerCell))
                const maxLines = Math.max(1, ...wrappedCells.map((wc) => wc.length))
                const rowH = maxLines * cellLineH + padV * 2

                if (y - rowH < bottomLimit) {
                    startNewBodyPage()
                    if (!isHeader && blk.headers.length > 0) {
                        const hWrapped = blk.headers.map((c) => wrapLines(c || "-", maxCharsPerCell))
                        const hLines = Math.max(1, ...hWrapped.map((wc) => wc.length))
                        const hRowH = hLines * cellLineH + padV * 2
                        drawSinglePdfRow(curOps, hWrapped, hRowH, leftMargin, y, colW, cellLineH, padV, true)
                        y -= hRowH
                    }
                }
                drawSinglePdfRow(curOps, wrappedCells, rowH, leftMargin, y, colW, cellLineH, padV, isHeader)
                y -= rowH
            }

            y -= 4
            renderRow(blk.headers, true)
            for (const r of blk.rows) {
                renderRow(r, false)
            }
            y -= 10
            continue
        }

        const isHeading = blk.kind === "heading"
        if (isHeading && isReferencesHeading(blk.text)) {
            inReferences = true
            if (curOps.length > 0) {
                startNewBodyPage()
            }
        }

        const prefix = blk.kind === "bullet" && !inReferences ? "- " : ""
        const cleanBlockText = cleanAcademicPunctuation(blk.text)
        const plainForWrap = stripInlineMarkers(prefix + cleanBlockText)
        const pt = isHeading ? headingPt : basePt
        const usableWidth = 595 - leftMargin * 2
        const wrapBudget = inReferences && !isHeading ? usableWidth - 34 : usableWidth - 10
        const wrapped = wrapLinesByPdfWidth(plainForWrap, wrapBudget, pt, isHeading)
        const neededH = wrapped.length * (isHeading ? lineStep + 4 : lineStep) + (isHeading ? 12 : 6)
        const hAlign = meta.headingAlign || "left"
        const bAlign = meta.bodyAlign || "justify"

        if (y - neededH < bottomLimit) {
            startNewBodyPage()
        }
        if (isHeading) {
            tocEntries.push({ title: stripInlineMarkers(cleanBlockText), page: bodyPageOps.length + 1 })
        }

        const styledSegs = isHeading ? [{ text: plainForWrap, bold: true }] : parseInlineSegments(prefix + cleanBlockText)
        const styledTokens: Array<{ word: string; font: "/F1" | "/F2" | "/F3" }> = []
        let attachToPrev = false
        for (const seg of styledSegs) {
            const fTag: "/F1" | "/F2" | "/F3" = seg.bold ? "/F2" : seg.italic ? "/F3" : "/F1"
            const startsWithSpace = /^\s/.test(seg.text)
            const endsWithSpace = /\s$/.test(seg.text)
            const parts = seg.text.split(/\s+/).filter(Boolean)
            parts.forEach((wPart, pIdx) => {
                if (pIdx === 0 && attachToPrev && !startsWithSpace && styledTokens.length > 0) {
                    styledTokens[styledTokens.length - 1].word += wPart
                } else {
                    styledTokens.push({ word: wPart, font: fTag })
                }
            })
            attachToPrev = !endsWithSpace && seg.text.length > 0
        }
        let tokenCursor = 0

        curOps.push("BT")
        if (isHeading) y -= 4
        wrapped.forEach((w, lineIdx) => {
            const lineWordCount = w.split(/\s+/).filter(Boolean).length
            const lineTokens = styledTokens.slice(tokenCursor, tokenCursor + lineWordCount)
            tokenCursor += lineWordCount

            const actualW = measurePdfTextWidth(w, pt, isHeading)
            let xPos = leftMargin
            let extraPerSpace = 0

            if (isHeading) {
                if (hAlign === "center") xPos = Math.max(leftMargin, (595 - actualW) / 2)
                else if (hAlign === "right") xPos = Math.max(leftMargin, 595 - leftMargin - actualW)
            } else {
                const isLastLine = lineIdx === wrapped.length - 1
                const activeAlign = inReferences ? "left" : bAlign
                if (activeAlign === "center") {
                    xPos = Math.max(leftMargin, (595 - actualW) / 2)
                } else if (activeAlign === "right") {
                    xPos = Math.max(leftMargin, 595 - leftMargin - actualW)
                } else if (activeAlign === "justify" && !isLastLine) {
                    const spaces = Math.max(0, lineWordCount - 1)
                    if (spaces > 0 && actualW < usableWidth - 6) {
                        extraPerSpace = Math.min(4.5, Math.max(0, (usableWidth - 6 - actualW) / spaces))
                    }
                }
            }

            if (inReferences && !isHeading && lineIdx > 0) {
                xPos = leftMargin + 28
            }

            const hasMixedFonts = !isHeading && lineTokens.length === lineWordCount && lineTokens.some((t) => t.font !== "/F1")
            if (hasMixedFonts) {
                let runX = xPos
                const spaceAdvance = measurePdfTextWidth(" ", pt, false) + extraPerSpace
                lineTokens.forEach((tok, tIdx) => {
                    const suffix = tIdx < lineTokens.length - 1 ? " " : ""
                    curOps.push(`${tok.font} ${pt} Tf 1 0 0 1 ${runX.toFixed(1)} ${y.toFixed(1)} Tm (${escapePdf(tok.word + suffix)}) Tj`)
                    runX += measurePdfTextWidth(tok.word, pt, tok.font === "/F2") + (suffix ? spaceAdvance : 0)
                })
            } else {
                const fontTag = isHeading ? "/F2" : "/F1"
                const wordSpacingOp = extraPerSpace > 0 ? `${extraPerSpace.toFixed(2)} Tw ` : ""
                const resetSpacingOp = extraPerSpace > 0 ? " 0 Tw" : ""
                curOps.push(`${wordSpacingOp}${fontTag} ${pt} Tf 1 0 0 1 ${xPos.toFixed(1)} ${y.toFixed(1)} Tm (${escapePdf(w)}) Tj${resetSpacingOp}`)
            }
            y -= isHeading ? lineStep + 3 : lineStep
        })
        y -= isHeading ? 6 : 5
        curOps.push("ET")
    }

    if (curOps.length > 0) {
        bodyPageOps.push(curOps)
    }

    if (meta.submissionMode === "GROUP" && meta.groupMembersPlacement === "last_page") {
        const lastOps: string[] = ["BT"]
        let ly = 752
        const pageTitle = "GROUP MEMBERS"
        const titleW = measurePdfTextWidth(pageTitle, 14, true)
        lastOps.push(`/F2 14 Tf 1 0 0 1 ${Math.max(72, (595 - titleW) / 2).toFixed(1)} ${ly.toFixed(1)} Tm (${pageTitle}) Tj`)
        ly -= 22
        if (meta.groupName.trim()) {
            const grpLine = cleanAcademicPunctuation(`GROUP NAME: ${escapeXml(meta.groupName.trim())}`)
            const gw = measurePdfTextWidth(grpLine, 11.5, true)
            lastOps.push(`/F2 11.5 Tf 1 0 0 1 ${Math.max(72, (595 - gw) / 2).toFixed(1)} ${ly.toFixed(1)} Tm (${escapePdf(grpLine)}) Tj`)
            ly -= 20
        }
        const subCourse = cleanAcademicPunctuation([meta.courseCode, meta.courseTitle].filter(Boolean).join(": "))
        if (subCourse) {
            const cw = measurePdfTextWidth(subCourse, 10.5, false)
            lastOps.push(`/F1 10.5 Tf 1 0 0 1 ${Math.max(72, (595 - cw) / 2).toFixed(1)} ${ly.toFixed(1)} Tm (${escapePdf(subCourse)}) Tj`)
            ly -= 22
        } else {
            ly -= 8
        }
        drawPdfGroupMembers(lastOps, ly, metaAlign)
        lastOps.push("ET")
        bodyPageOps.push(lastOps)
    }
    if (bodyPageOps.length === 0) {
        bodyPageOps.push(["BT", `/F2 12 Tf 1 0 0 1 ${leftMargin} 750 Tm (${escapePdf(meta.assignmentTitle)}) Tj`, "ET"])
    }

    const pgFmt = meta.pageNumberFormat || "arabic"
    const pgPos = meta.pageNumberPosition || "bottom_center"
    const includeCoverNum = Boolean(meta.numberCoverPage)
    const totalBodyPages = bodyPageOps.length
    const totalLogicalPages = totalBodyPages + (includeCoverNum ? 1 : 0)

    const buildPdfPageNumOp = (pageNum: number): string[] => {
        const label = formatPageNumberLabel(pageNum, totalLogicalPages, pgFmt)
        if (!label) return []
        const approxW = label.length * 10.5 * 0.48
        let px = (595 - approxW) / 2
        let py = 42
        if (pgPos === "bottom_right") {
            px = Math.max(leftMargin, 595 - leftMargin - approxW)
            py = 42
        } else if (pgPos === "top_right") {
            px = Math.max(leftMargin, 595 - leftMargin - approxW)
            py = 798
        }
        return ["BT", `/F1 10.5 Tf 1 0 0 1 ${px.toFixed(1)} ${py.toFixed(1)} Tm (${escapePdf(label)}) Tj`, "ET"]
    }

    const coverStreamParts = [coverOps.join("\n")]
    if (includeCoverNum && pgFmt !== "none") {
        coverStreamParts.push(...buildPdfPageNumOp(1))
    }
    const pageStreams: string[] = [coverStreamParts.join("\n")]

    if (meta.includeTableOfContents && tocEntries.length > 0) {
        let tOps: string[] = ["BT", `/F2 13 Tf 1 0 0 1 ${leftMargin} 745 Tm (TABLE OF CONTENTS) Tj`]
        let ty = 710
        for (const item of tocEntries) {
            if (ty < 84) {
                tOps.push("ET")
                pageStreams.push(tOps.join("\n"))
                tOps = ["BT"]
                ty = 745
            }
            const cleanT = item.title.slice(0, 58)
            const pgStr = String(item.page)
            const dots = ".".repeat(Math.max(4, 68 - cleanT.length - pgStr.length))
            const lineStr = `${cleanT} ${dots} ${pgStr}`
            tOps.push(`/F1 11.5 Tf 1 0 0 1 ${leftMargin} ${ty.toFixed(1)} Tm (${escapePdf(lineStr)}) Tj`)
            ty -= 20
        }
        tOps.push("ET")
        pageStreams.push(tOps.join("\n"))
    }

    bodyPageOps.forEach((bOps, pIdx) => {
        const logicalPageNum = pIdx + 1 + (includeCoverNum ? 1 : 0)
        const pageNumOp = buildPdfPageNumOp(logicalPageNum)
        pageStreams.push([...bOps, ...pageNumOp].join("\n"))
    })

    const objects: Array<string | Uint8Array> = []
    const pageObjNums: number[] = []
    const italicFont = regFont === "Helvetica" ? "Helvetica-Oblique" : "Times-Italic"
    let nextId = 6

    for (let i = 0; i < pageStreams.length; i++) {
        pageObjNums.push(nextId)
        nextId += 2
    }

    let imgObjNum = 0
    if (jpeg) {
        imgObjNum = nextId
        nextId += 1
    }
    let affImgObjNum = 0
    if (affJpeg) {
        affImgObjNum = nextId
        nextId += 1
    }

    objects[1] = "<< /Type /Catalog /Pages 2 0 R >>"
    objects[2] = `<< /Type /Pages /Kids [${pageObjNums.map((n) => `${n} 0 R`).join(" ")}] /Count ${pageObjNums.length} >>`
    objects[3] = `<< /Type /Font /Subtype /Type1 /BaseFont /${regFont} >>`
    objects[4] = `<< /Type /Font /Subtype /Type1 /BaseFont /${boldFont} >>`
    objects[5] = `<< /Type /Font /Subtype /Type1 /BaseFont /${italicFont} >>`

    pageStreams.forEach((stream, i) => {
        const pObj = pageObjNums[i]
        const cObj = pObj + 1
        const xEntries: string[] = []
        if (i === 0 && imgObjNum) xEntries.push(`/Im1 ${imgObjNum} 0 R`)
        if (i === 0 && affImgObjNum) xEntries.push(`/Im2 ${affImgObjNum} 0 R`)
        const xObjPart = xEntries.length ? ` /XObject << ${xEntries.join(" ")} >>` : ""
        objects[pObj] = `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >>${xObjPart} >> /Contents ${cObj} 0 R >>`
        objects[cObj] = `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`
    })

    if (jpeg && imgObjNum) {
        const headerStr = `<< /Type /XObject /Subtype /Image /Width ${jpeg.width} /Height ${jpeg.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${jpeg.bytes.length} >>\nstream\n`
        const footerStr = `\nendstream`
        const hBytes = new TextEncoder().encode(headerStr)
        const fBytes = new TextEncoder().encode(footerStr)
        const combinedImg = new Uint8Array(hBytes.length + jpeg.bytes.length + fBytes.length)
        combinedImg.set(hBytes, 0)
        combinedImg.set(jpeg.bytes, hBytes.length)
        combinedImg.set(fBytes, hBytes.length + jpeg.bytes.length)
        objects[imgObjNum] = combinedImg
    }
    if (affJpeg && affImgObjNum) {
        const headerStr = `<< /Type /XObject /Subtype /Image /Width ${affJpeg.width} /Height ${affJpeg.height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${affJpeg.bytes.length} >>\nstream\n`
        const footerStr = `\nendstream`
        const hBytes = new TextEncoder().encode(headerStr)
        const fBytes = new TextEncoder().encode(footerStr)
        const combinedImg = new Uint8Array(hBytes.length + affJpeg.bytes.length + fBytes.length)
        combinedImg.set(hBytes, 0)
        combinedImg.set(affJpeg.bytes, hBytes.length)
        combinedImg.set(fBytes, hBytes.length + affJpeg.bytes.length)
        objects[affImgObjNum] = combinedImg
    }

    const encoder = new TextEncoder()
    const chunks: Uint8Array[] = [encoder.encode("%PDF-1.4\n")]
    const offsets: number[] = [0]
    let currentOffset = chunks[0].length

    for (let id = 1; id < objects.length; id++) {
        offsets[id] = currentOffset
        const objStart = encoder.encode(`${id} 0 obj\n`)
        const objBody = typeof objects[id] === "string" ? encoder.encode(objects[id] as string) : (objects[id] as Uint8Array)
        const objEnd = encoder.encode("\nendobj\n")
        chunks.push(objStart, objBody, objEnd)
        currentOffset += objStart.length + objBody.length + objEnd.length
    }

    const xrefStart = currentOffset
    let xrefStr = `xref\n0 ${objects.length}\n0000000000 65535 f \n`
    for (let id = 1; id < objects.length; id++) {
        xrefStr += `${String(offsets[id]).padStart(10, "0")} 00000 n \n`
    }
    const trailerStr = `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefStart}\n%%EOF`
    chunks.push(encoder.encode(xrefStr + trailerStr))

    const totalSize = chunks.reduce((s, c) => s + c.length, 0)
    const pdfBytes = new Uint8Array(totalSize)
    let cursor = 0
    for (const c of chunks) {
        pdfBytes.set(c, cursor)
        cursor += c.length
    }

    triggerDownload(new Blob([pdfBytes], { type: "application/pdf" }), `${sanitizeFile(meta.courseCode || meta.assignmentTitle)}.pdf`)
}

function buildDocxInlineRuns(rawText: string, rFonts: string, sizeHalfPts: number, forceBold = false): string {
    const segs = forceBold
        ? [{ text: stripInlineMarkers(rawText), bold: true }]
        : parseInlineSegments(rawText)
    return segs
        .map((seg) => {
            const bTag = forceBold || seg.bold ? "<w:b/>" : ""
            const iTag = seg.italic ? "<w:i/>" : ""
            return `<w:r><w:rPr>${rFonts}${bTag}${iTag}<w:sz w:val="${sizeHalfPts}"/><w:szCs w:val="${sizeHalfPts}"/></w:rPr><w:t xml:space="preserve">${escapeXml(seg.text)}</w:t></w:r>`
        })
        .join("")
}

export function exportAssignmentDocx(meta: AssignmentCoverMeta, bodyMarkdown: string) {
    bodyMarkdown = cleanAcademicFormalism(bodyMarkdown)
    const fontName = meta.fontFamily || "Times New Roman"
    const basePt = Number.parseInt(String(meta.fontSize || "12pt").replace(/[^0-9]/g, ""), 10) || 12
    const bodyHalfPts = basePt * 2
    const headingHalfPts = Math.min(32, (basePt + 1) * 2)
    const tableHalfPts = Math.max(22, (basePt - 1) * 2)
    const lineTwips =
        meta.lineSpacing === "2.0"
            ? "480"
            : meta.lineSpacing === "1.5"
              ? "360"
              : meta.lineSpacing === "1.15"
                ? "276"
                : "240"
    const rFonts = `<w:rFonts w:ascii="${fontName}" w:hAnsi="${fontName}" w:cs="${fontName}"/>`
    const jpeg = decodeJpegDataUrl(meta.crestDataUrl)
    const affJpeg = decodeJpegDataUrl(meta.affiliateCrestDataUrl)
    const layout = meta.coverLayout || "centered_classic"
    const logoPlacement = meta.logoPlacement || (layout === "dual_crest" ? "top" : "middle")
    const metaAlign = meta.metaAlign || (layout === "left_meta" ? "left" : "center")
    const useCaps = meta.allCapsHeadings !== false

    const centerPara = (text: string, sizeHalfPts: number, bold = true, spaceAfter = 140) =>
        `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="${spaceAfter}"/></w:pPr><w:r><w:rPr>${rFonts}${bold ? "<w:b/>" : ""}<w:sz w:val="${sizeHalfPts}"/><w:szCs w:val="${sizeHalfPts}"/></w:rPr><w:t xml:space="preserve">${escapeXml(text)}</w:t></w:r></w:p>`

    const useCoverRules = Boolean(meta.showCoverRuleLines)
    const useCoverUnderline = Boolean(meta.underlineCoverValues)
    const metaRow = (label: string, value: string) => {
        const cleanVal = cleanAcademicPunctuation(value.replace(/_{4,}/g, ""))
        const uXml = useCoverUnderline ? `<w:u w:val="single"/>` : ""
        if (!cleanVal && useCoverRules) {
            return (
                `<w:p><w:pPr><w:jc w:val="${metaAlign}"/><w:tabs><w:tab w:val="left" w:leader="underscore" w:pos="6400"/></w:tabs><w:spacing w:after="120" w:line="320" w:lineRule="auto"/></w:pPr>` +
                `<w:r><w:rPr>${rFonts}<w:b/><w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(label)}:  </w:t></w:r>` +
                `<w:r><w:rPr>${rFonts}<w:sz w:val="24"/></w:rPr><w:tab/></w:r></w:p>`
            )
        }
        return (
            `<w:p><w:pPr><w:jc w:val="${metaAlign}"/><w:spacing w:after="120" w:line="320" w:lineRule="auto"/></w:pPr>` +
            `<w:r><w:rPr>${rFonts}<w:b/><w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(label)}:  </w:t></w:r>` +
            `<w:r><w:rPr>${rFonts}${uXml}<w:sz w:val="24"/></w:rPr><w:t xml:space="preserve">${escapeXml(cleanVal)}</w:t></w:r></w:p>`
        )
    }

    const buildPicXml = (img: NonNullable<typeof jpeg>, rId: string, docId: number, name: string) => {
        const docxCrestScale = meta.crestSize === "compact" ? 0.78 : meta.crestSize === "large" ? 1.32 : 1.0
        const maxSideEmu = Math.round((affJpeg ? 780000 : 980000) * docxCrestScale)
        const aspect = img.width / img.height
        const cx = aspect >= 1 ? maxSideEmu : Math.round(maxSideEmu * aspect)
        const cy = aspect >= 1 ? Math.round(maxSideEmu / aspect) : maxSideEmu
        return (
            `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing">` +
            `<wp:extent cx="${cx}" cy="${cy}"/>` +
            `<wp:docPr id="${docId}" name="${name}"/>` +
            `<a:graphic xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main">` +
            `<a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
            `<pic:pic xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture">` +
            `<pic:nvPicPr><pic:cNvPr id="0" name="${name}.jpg"/><pic:cNvPicPr/></pic:nvPicPr>` +
            `<pic:blipFill><a:blip r:embed="${rId}" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill>` +
            `<pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr>` +
            `</pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`
        )
    }
    let crestBlock = ""
    if (jpeg || affJpeg) {
        const runs = [
            jpeg ? buildPicXml(jpeg, "rIdCrest", 1, "SchoolCrest") : "",
            affJpeg ? `<w:r><w:t xml:space="preserve">    </w:t></w:r>` + buildPicXml(affJpeg, "rIdAffCrest", 2, "AffiliateCrest") : "",
        ].join("")
        crestBlock = `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:after="180"/></w:pPr>${runs}</w:p>`
    }

    const buildWordTable = (headers: string[], rows: string[][]): string => {
        const cols = Math.max(1, headers.length)
        const totalDxa = 9026
        const colDxa = Math.floor(totalDxa / cols)
        const gridCols = Array.from({ length: cols }, () => `<w:gridCol w:w="${colDxa}"/>`).join("")

        const tblPr =
            `<w:tblPr>` +
            `<w:tblW w:w="${totalDxa}" w:type="dxa"/>` +
            `<w:tblLayout w:type="fixed"/>` +
            `<w:tblBorders>` +
            `<w:top w:val="single" w:sz="8" w:space="0" w:color="000000"/>` +
            `<w:bottom w:val="single" w:sz="8" w:space="0" w:color="000000"/>` +
            `<w:left w:val="single" w:sz="6" w:space="0" w:color="000000"/>` +
            `<w:right w:val="single" w:sz="6" w:space="0" w:color="000000"/>` +
            `<w:insideH w:val="single" w:sz="4" w:space="0" w:color="000000"/>` +
            `<w:insideV w:val="single" w:sz="4" w:space="0" w:color="000000"/>` +
            `</w:tblBorders>` +
            `<w:tblCellMar><w:top w:w="85" w:type="dxa"/><w:bottom w:w="85" w:type="dxa"/><w:left w:w="110" w:type="dxa"/><w:right w:w="110" w:type="dxa"/></w:tblCellMar>` +
            `</w:tblPr>`

        const makeRowXml = (cells: string[], isHdr: boolean) => {
            const tcXml = Array.from({ length: cols }, (_, idx) => {
                const txt = cells[idx] || "-"
                const hdrBorders = isHdr
                    ? `<w:tcBorders><w:bottom w:val="double" w:sz="6" w:space="0" w:color="000000"/></w:tcBorders>`
                    : ""
                const cellRuns = buildDocxInlineRuns(txt, rFonts, tableHalfPts, isHdr)
                return (
                    `<w:tc><w:tcPr><w:tcW w:w="${colDxa}" w:type="dxa"/>${hdrBorders}</w:tcPr>` +
                    `<w:p><w:pPr><w:spacing w:after="40" w:line="240" w:lineRule="auto"/></w:pPr>` +
                    `${cellRuns}</w:p></w:tc>`
                )
            }).join("")
            const trPr = isHdr ? `<w:trPr><w:tblHeader/><w:cantSplit/></w:trPr>` : `<w:trPr><w:cantSplit/></w:trPr>`
            return `<w:tr>${trPr}${tcXml}</w:tr>`
        }

        const allRowsXml = [makeRowXml(headers, true), ...rows.map((r) => makeRowXml(r, false))].join("")
        return `<w:tbl>${tblPr}<w:tblGrid>${gridCols}</w:tblGrid>${allRowsXml}</w:tbl><w:p/>`
    }

    const formattedInst = formatInstitutionTitleCase(meta.institution)
    const instHeading = useCaps ? formattedInst.toUpperCase() : formattedInst
    const deptHeading = useCaps ? meta.department.toUpperCase() : meta.department
    const courseHeading = [meta.courseCode, meta.courseTitle].filter(Boolean).join(": ")
    const coverBlocks: string[] = [
        ...(logoPlacement === "top" && crestBlock ? [crestBlock] : []),
        centerPara(instHeading, 32, true, 110),
        centerPara(deptHeading, 26, true, 90),
        ...(meta.coverVisibility?.showProgrammeLevel !== false
            ? [centerPara(meta.level.trim() ? `${escapeXml(meta.programme)} (${escapeXml(meta.level)})` : meta.programme, 24, false, 180)]
            : []),
        ...(logoPlacement === "middle" && crestBlock ? [crestBlock] : []),
        centerPara((useCaps ? courseHeading.toUpperCase() : courseHeading) || "ACADEMIC ASSIGNMENT", 28, true, 160),
        ...(logoPlacement === "above_title" && crestBlock ? [crestBlock] : []),
        useCoverRules
            ? `<w:p><w:pPr><w:jc w:val="center"/><w:pBdr><w:bottom w:val="single" w:sz="8" w:space="10" w:color="334155"/></w:pBdr><w:spacing w:after="260"/></w:pPr><w:r><w:rPr>${rFonts}<w:b/><w:sz w:val="26"/><w:szCs w:val="26"/></w:rPr><w:t xml:space="preserve">${escapeXml(cleanAcademicPunctuation(meta.assignmentTitle))}</w:t></w:r></w:p>`
            : centerPara(cleanAcademicPunctuation(meta.assignmentTitle), 26, true, 260),
    ]

    const vis = meta.coverVisibility || {}
    const showProg = vis.showProgrammeLevel !== false
    const showIdx = vis.showIndexNumber !== false
    const showLec = vis.showLecturer !== false
    const showCit = vis.showCitationStyle !== false
    const showDate = vis.showSubmissionDate !== false
    const allowBlanks = Boolean(vis.showBlankLinesWhenEmpty)
    const useBorder = Boolean(meta.showPageBorder || layout === "bordered_frame")

    const buildDocxGroupMembersBlocks = (): string[] => {
        const gmFormat = meta.groupMembersFormat || "table"
        const gmSerial = meta.groupMembersSerial !== false
        const members = meta.groupMembers.filter((m) => m.name.trim() || m.indexNumber.trim())
        const normalizedMembers =
            members.length > 0
                ? members
                : [{ name: meta.studentName || "Student", indexNumber: meta.indexNumber || "N/A" }]

        if (gmFormat === "list") {
            const listBlocks: string[] = [
                `<w:p><w:pPr><w:jc w:val="${metaAlign}"/><w:spacing w:before="100" w:after="70"/></w:pPr><w:r><w:rPr>${rFonts}<w:b/><w:sz w:val="23"/><w:szCs w:val="23"/></w:rPr><w:t>GROUP MEMBERS:</w:t></w:r></w:p>`,
            ]
            normalizedMembers.forEach((m, idx) => {
                const prefix = gmSerial ? `${idx + 1}. ` : ""
                const idxPart = showIdx && m.indexNumber.trim() ? ` - ${m.indexNumber.trim()}` : ""
                const lineText = `${prefix}${escapeXml(m.name.trim() || "Member")}${idxPart}`
                listBlocks.push(
                    `<w:p><w:pPr><w:jc w:val="${metaAlign}"/><w:spacing w:after="65" w:line="260" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rFonts}<w:sz w:val="22"/><w:szCs w:val="22"/></w:rPr><w:t xml:space="preserve">${escapeXml(lineText)}</w:t></w:r></w:p>`
                )
            })
            return listBlocks
        }

        const tableHeaders: string[] = []
        if (gmSerial) tableHeaders.push("S/N")
        tableHeaders.push("Student Full Name")
        if (showIdx) tableHeaders.push("Index Number")

        const tableRows = normalizedMembers.map((m, idx) => {
            const row: string[] = []
            if (gmSerial) row.push(String(idx + 1))
            row.push(m.name.trim() || "Member")
            if (showIdx) row.push(m.indexNumber.trim() || "N/A")
            return row
        })
        return [buildWordTable(tableHeaders, tableRows)]
    }

    if (meta.submissionMode === "GROUP") {
        if (meta.groupName.trim()) {
            coverBlocks.push(metaRow("GROUP NAME", meta.groupName.trim()))
        }
        if ((meta.groupMembersPlacement || "cover") === "cover") {
            coverBlocks.push(...buildDocxGroupMembersBlocks())
        }
    } else {
        if (meta.studentName.trim() || allowBlanks || useCoverRules) {
            coverBlocks.push(metaRow("STUDENT NAME", meta.studentName.trim()))
        }
        if (showIdx && (meta.indexNumber.trim() || allowBlanks || useCoverRules)) {
            coverBlocks.push(metaRow("INDEX NUMBER", meta.indexNumber.trim()))
        }
    }

    if (showProg) {
        const progVal = [meta.programme.trim(), meta.level.trim() ? `(${escapeXml(meta.level.trim())})` : ""].filter(Boolean).join(" ")
        if (progVal) coverBlocks.push(metaRow("PROGRAMME AND LEVEL", progVal))
    }
    if (showLec) {
        const lecVal = meta.lecturerName.trim() || (meta.showCoverRuleLines && allowBlanks ? "____________________" : "")
        if (lecVal) coverBlocks.push(metaRow("LECTURER / PRECEPTOR", lecVal))
    }
    if (showCit && meta.citationStyle.trim()) {
        coverBlocks.push(metaRow("CITATION STANDARD", meta.citationStyle.trim()))
    }
    if (showDate) {
        const dateVal = meta.submissionDate.trim() || (meta.showCoverRuleLines && allowBlanks ? "____________________" : "")
        if (dateVal) coverBlocks.push(metaRow("SUBMISSION DATE", dateVal))
    }

    for (const ef of meta.extraCoverFields || []) {
        const lbl = ef.label.trim()
        const val = ef.value.trim() || (meta.showCoverRuleLines && allowBlanks ? "____________________" : "")
        if (lbl && val) coverBlocks.push(metaRow(lbl.toUpperCase(), val))
    }
    if (meta.includeDeclaration !== false) {
        const dText =
            (meta.declarationText || "").trim() ||
            "I/We declare that this assignment is my/our original academic work and that all academic guidelines, textbooks, and literature sources used have been properly cited."
        coverBlocks.push(
            `<w:p><w:pPr><w:jc w:val="${metaAlign}"/><w:spacing w:before="200" w:after="60"/></w:pPr><w:r><w:rPr>${rFonts}<w:b/><w:sz w:val="22"/></w:rPr><w:t>DECLARATION OF ORIGINALITY</w:t></w:r></w:p>`,
            `<w:p><w:pPr><w:jc w:val="${metaAlign === "left" ? "both" : "center"}"/><w:spacing w:after="160" w:line="300" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rFonts}<w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">${escapeXml(dText)}</w:t></w:r></w:p>`,
            `<w:p><w:pPr><w:jc w:val="${metaAlign}"/><w:spacing w:after="120"/></w:pPr><w:r><w:rPr>${rFonts}<w:b/><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">Signature: </w:t></w:r><w:r><w:rPr>${rFonts}<w:u w:val="single"/><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">                              </w:t></w:r><w:r><w:rPr>${rFonts}<w:b/><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">      Date: </w:t></w:r><w:r><w:rPr>${rFonts}<w:u w:val="single"/><w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">                    </w:t></w:r></w:p>`
        )
    }

    const coverBorderXml = useBorder
        ? `<w:pgBorders w:offsetFrom="page"><w:top w:val="double" w:sz="12" w:space="24" w:color="0F766E"/><w:left w:val="double" w:sz="12" w:space="24" w:color="0F766E"/><w:bottom w:val="double" w:sz="12" w:space="24" w:color="0F766E"/><w:right w:val="double" w:sz="12" w:space="24" w:color="0F766E"/></w:pgBorders>`
        : ""

    const pgFmt = meta.pageNumberFormat || "arabic"
    const pgPos = meta.pageNumberPosition || "bottom_center"
    const includeCoverNum = Boolean(meta.numberCoverPage)
    const docxNumFmt = pgFmt === "roman_lower" ? "lowerRoman" : "decimal"
    const useHeaderNum = pgFmt !== "none" && pgPos === "top_right"
    const useFooterNum = pgFmt !== "none" && pgPos !== "top_right"

    const coverHeaderRef =
        includeCoverNum && useHeaderNum ? `<w:headerReference w:type="default" r:id="rIdHeader1"/>` : ""
    const coverFooterRef =
        includeCoverNum && useFooterNum ? `<w:footerReference w:type="default" r:id="rIdFooter1"/>` : ""
    const coverPgNumType =
        includeCoverNum && pgFmt !== "none" ? `<w:pgNumType w:start="1" w:fmt="${docxNumFmt}"/>` : ""

    // Section break separating Cover Page from Body Page 1
    coverBlocks.push(
        `<w:p><w:pPr><w:sectPr>${coverHeaderRef}${coverFooterRef}${coverPgNumType}${coverBorderXml}<w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/></w:sectPr></w:pPr></w:p>`,
        centerPara(meta.assignmentTitle.toUpperCase(), 26, true, 240)
    )

    const blocks = applyTableModeToBlocks(parseMarkdownBlocks(sanitizeExportReferences(bodyMarkdown)), meta.tableMode)
    const tocDocxBlocks: string[] = []
    if (meta.includeTableOfContents) {
        const estEntries: Array<{ title: string; page: number }> = []
        let estLines = 3
        for (const b of blocks) {
            if (b.kind === "heading") {
                if (isReferencesHeading(b.text) && estLines > 4) {
                    estLines = Math.ceil(estLines / 38) * 38 + 1
                }
                estEntries.push({ title: b.text, page: Math.max(1, Math.ceil(estLines / 38)) })
                estLines += 3
            } else if (b.kind === "table") {
                estLines += (b.rows.length + 2) * 2
            } else {
                estLines += Math.max(1, Math.ceil(b.text.length / 78)) + 1
            }
        }
        if (estEntries.length > 0) {
            tocDocxBlocks.push(
                `<w:p><w:pPr><w:jc w:val="center"/><w:spacing w:before="120" w:after="240"/></w:pPr><w:r><w:rPr>${rFonts}<w:b/><w:sz w:val="28"/></w:rPr><w:t>TABLE OF CONTENTS</w:t></w:r></w:p>`
            )
            for (const entry of estEntries) {
                tocDocxBlocks.push(
                    `<w:p><w:pPr><w:tabs><w:tab w:val="right" w:leader="dot" w:pos="9026"/></w:tabs><w:spacing w:after="120"/></w:pPr>` +
                    `<w:r><w:rPr>${rFonts}<w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">${escapeXml(entry.title)}</w:t><w:tab/><w:t>${entry.page}</w:t></w:r></w:p>`
                )
            }
            tocDocxBlocks.push(`<w:p><w:r><w:br w:type="page"/></w:r></w:p>`)
        }
    }
    const bodyBlocks: string[] = [...tocDocxBlocks, ]
    let inReferences = false
    const docxHeadingJc =
        meta.headingAlign === "center" ? "center" : meta.headingAlign === "right" ? "right" : "left"
    const docxBodyJc =
        meta.bodyAlign === "center"
            ? "center"
            : meta.bodyAlign === "right"
              ? "right"
              : meta.bodyAlign === "left"
                ? "left"
                : "both"

    for (const blk of blocks) {
        if (blk.kind === "table") {
            bodyBlocks.push(buildWordTable(blk.headers, blk.rows))
        } else if (blk.kind === "heading") {
            if (isReferencesHeading(blk.text)) {
                inReferences = true
                bodyBlocks.push(`<w:p><w:r><w:br w:type="page"/></w:r></w:p>`)
            }
            bodyBlocks.push(
                `<w:p><w:pPr><w:jc w:val="${docxHeadingJc}"/><w:spacing w:before="220" w:after="100" w:line="${lineTwips}" w:lineRule="auto"/></w:pPr>${buildDocxInlineRuns(blk.text, rFonts, headingHalfPts, true)}</w:p>`
            )
        } else if (blk.kind === "bullet") {
            if (inReferences) {
                bodyBlocks.push(
                    `<w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720" w:hanging="720"/><w:spacing w:after="140" w:line="${lineTwips}" w:lineRule="auto"/></w:pPr>${buildDocxInlineRuns(blk.text, rFonts, bodyHalfPts, false)}</w:p>`
                )
            } else {
                bodyBlocks.push(
                    `<w:p><w:pPr><w:jc w:val="${docxBodyJc}"/><w:ind w:left="420"/><w:spacing w:after="100" w:line="${lineTwips}" w:lineRule="auto"/></w:pPr><w:r><w:rPr>${rFonts}<w:sz w:val="${bodyHalfPts}"/><w:szCs w:val="${bodyHalfPts}"/></w:rPr><w:t xml:space="preserve">•  ${escapeXml(blk.text)}</w:t></w:r></w:p>`
                )
            }
        } else {
            if (inReferences) {
                bodyBlocks.push(
                    `<w:p><w:pPr><w:jc w:val="left"/><w:ind w:left="720" w:hanging="720"/><w:spacing w:after="140" w:line="${lineTwips}" w:lineRule="auto"/></w:pPr>${buildDocxInlineRuns(blk.text, rFonts, bodyHalfPts, false)}</w:p>`
                )
            } else {
                bodyBlocks.push(
                    `<w:p><w:pPr><w:jc w:val="${docxBodyJc}"/><w:spacing w:after="140" w:line="${lineTwips}" w:lineRule="auto"/></w:pPr>${buildDocxInlineRuns(blk.text, rFonts, bodyHalfPts, false)}</w:p>`
                )
            }
        }
    }

    if (meta.submissionMode === "GROUP" && meta.groupMembersPlacement === "last_page") {
        bodyBlocks.push(
            `<w:p><w:r><w:br w:type="page"/></w:r></w:p>`,
            centerPara("GROUP MEMBERS", 28, true, 120)
        )
        if (meta.groupName.trim()) {
            bodyBlocks.push(centerPara(`GROUP NAME: ${escapeXml(meta.groupName.trim())}`, 24, true, 100))
        }
        const subCourse = [meta.courseCode, meta.courseTitle].filter(Boolean).join(": ")
        if (subCourse) {
            bodyBlocks.push(centerPara(subCourse, 22, false, 180))
        }
        bodyBlocks.push(...buildDocxGroupMembersBlocks())
    }

    const fieldRun = (instr: string) =>
        `<w:r><w:rPr>${rFonts}<w:sz w:val="22"/></w:rPr><w:fldChar w:fldCharType="begin"/></w:r>` +
        `<w:r><w:rPr>${rFonts}<w:sz w:val="22"/></w:rPr><w:instrText xml:space="preserve"> ${instr} </w:instrText></w:r>` +
        `<w:r><w:rPr>${rFonts}<w:sz w:val="22"/></w:rPr><w:fldChar w:fldCharType="separate"/></w:r>` +
        `<w:r><w:rPr>${rFonts}<w:sz w:val="22"/></w:rPr><w:t>1</w:t></w:r>` +
        `<w:r><w:rPr>${rFonts}<w:sz w:val="22"/></w:rPr><w:fldChar w:fldCharType="end"/></w:r>`

    const pageFieldRuns =
        pgFmt === "page_x_of_y"
            ? `<w:r><w:rPr>${rFonts}<w:sz w:val="22"/></w:rPr><w:t xml:space="preserve">Page </w:t></w:r>` +
              fieldRun("PAGE") +
              `<w:r><w:rPr>${rFonts}<w:sz w:val="22"/></w:rPr><w:t xml:space="preserve"> of </w:t></w:r>` +
              fieldRun("NUMPAGES")
            : fieldRun("PAGE")

    const jcVal = pgPos === "bottom_right" || pgPos === "top_right" ? "right" : "center"

    const footerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:ftr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr><w:jc w:val="${jcVal}"/></w:pPr>
    ${pageFieldRuns}
  </w:p>
</w:ftr>`

    const headerXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:hdr xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
  <w:p>
    <w:pPr><w:jc w:val="right"/></w:pPr>
    ${pageFieldRuns}
  </w:p>
</w:hdr>`

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  ${(jpeg || affJpeg) ? `<Default Extension="jpg" ContentType="image/jpeg"/>` : ""}
  <Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/>
  <Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/>
  <Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/>
</Types>`

    const rels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/>
</Relationships>`

    const docRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rIdFooter1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/footer" Target="footer1.xml"/>
  <Relationship Id="rIdHeader1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/header" Target="header1.xml"/>
  ${jpeg ? `<Relationship Id="rIdCrest" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/crest.jpg"/>` : ""}
  ${affJpeg ? `<Relationship Id="rIdAffCrest" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="media/aff_crest.jpg"/>` : ""}
</Relationships>`

    const bodyHeaderRef = useHeaderNum ? `<w:headerReference w:type="default" r:id="rIdHeader1"/>` : ""
    const bodyFooterRef = useFooterNum ? `<w:footerReference w:type="default" r:id="rIdFooter1"/>` : ""
    const bodyPgNumType =
        pgFmt !== "none" ? `<w:pgNumType w:start="${includeCoverNum ? 2 : 1}" w:fmt="${docxNumFmt}"/>` : ""

    const documentXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">
  <w:body>
    ${coverBlocks.join("\n    ")}
    ${bodyBlocks.join("\n    ")}
    <w:sectPr>
      ${bodyHeaderRef}
      ${bodyFooterRef}
      ${bodyPgNumType}
      <w:pgSz w:w="11906" w:h="16838"/>
      <w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440"/>
    </w:sectPr>
  </w:body>
</w:document>`

    const zipEntries: ZipEntry[] = [
        { path: "[Content_Types].xml", content: contentTypes },
        { path: "_rels/.rels", content: rels },
        { path: "word/_rels/document.xml.rels", content: docRels },
        { path: "word/footer1.xml", content: footerXml },
        { path: "word/header1.xml", content: headerXml },
        { path: "word/document.xml", content: documentXml },
    ]
    if (jpeg) {
        zipEntries.push({ path: "word/media/crest.jpg", content: jpeg.bytes })
    }
    if (affJpeg) {
        zipEntries.push({ path: "word/media/aff_crest.jpg", content: affJpeg.bytes })
    }

    const blob = buildZip(
        zipEntries,
        "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
    )
    triggerDownload(blob, `${sanitizeFile(meta.courseCode || meta.assignmentTitle)}.docx`)
}

export type PptxTemplateId =
    "ms_photo_clinical" | "ms_photo_diagnostics" | "ms_photo_public_health" | "ms_photo_maternal" | "ms_photo_executive" | "visual_clinical_rounds"
    | "visual_public_health"
    | "visual_maternal_ward"
    | "visual_research_data"
    | "ms_ppt_facet"
    | "ms_ppt_ion_boardroom"
    | "ms_ppt_integral"
    | "ms_ppt_berlin"
    | "ms_ppt_gallery_dark"
    | "clean_classic_white"
    | "clean_moh_executive"
    | "clean_seminar_grid"
    | "clean_editorial_serif"
    | "custom_uploaded_pptx"

export interface PptxTemplateOption {
    id: PptxTemplateId
    name: string
    category: "ILLUSTRATED" | "MINIMALIST" | "POWERPOINT_CLASSIC"
    badge: string
    description: string
    primaryHex: string
    accentHex: string
    bgHex: string
    fontFamily?: string
    coverBgDataUrl?: string
}

export const PPTX_TEMPLATES: PptxTemplateOption[] = [
    {
        id: "ms_photo_clinical",
        name: "MS Photo: Clinical & Hospital Ward",
        category: "POWERPOINT_CLASSIC",
        primaryHex: "0F4C5C",
        accentHex: "E36414",
        bgHex: "FFFFFF",
        description: "Pre-loaded with real clinical hospital photographs on the cover and content slides.",
        badge: "MS Photo Deck",
        fontFamily: "Calibri, sans-serif",
    },
    {
        id: "ms_photo_diagnostics",
        name: "MS Photo: Lab & Medical Technology",
        category: "POWERPOINT_CLASSIC",
        primaryHex: "1E3A8A",
        accentHex: "0284C7",
        bgHex: "F8FAFC",
        description: "Pre-loaded with real diagnostic laboratory and health-records photography.",
        badge: "MS Photo Deck",
        fontFamily: "Segoe UI, Calibri, sans-serif",
    },
    {
        id: "ms_photo_public_health",
        name: "MS Photo: Public & Community Health",
        category: "POWERPOINT_CLASSIC",
        primaryHex: "14532D",
        accentHex: "16A34A",
        bgHex: "FFFFFF",
        description: "Pre-loaded with real public health, immunization, and community outreach photos.",
        badge: "MS Photo Deck",
        fontFamily: "Calibri, sans-serif",
    },
    {
        id: "ms_photo_maternal",
        name: "MS Photo: Nursing & Maternal Care",
        category: "POWERPOINT_CLASSIC",
        primaryHex: "881337",
        accentHex: "E11D48",
        bgHex: "FFFBFB",
        description: "Pre-loaded with real nursing care, maternal ward, and patient education photos.",
        badge: "MS Photo Deck",
        fontFamily: "Georgia, serif",
    },
    {
        id: "ms_photo_executive",
        name: "MS Photo: Academic Defense & Seminar",
        category: "POWERPOINT_CLASSIC",
        primaryHex: "1E293B",
        accentHex: "D97706",
        bgHex: "FFFFFF",
        description: "Pre-loaded with real university seminar, library research, and defense photography.",
        badge: "MS Photo Deck",
        fontFamily: "Calibri, sans-serif",
    },
    {
        id: "ms_ppt_facet",
        name: "MS PowerPoint: Facet Green",
        category: "POWERPOINT_CLASSIC",
        badge: "PowerPoint Theme • Facet",
        description: "Classic Microsoft PowerPoint Facet emerald & mint geometric styling for clean academic seminars.",
        primaryHex: "1B5E20",
        accentHex: "2E7D32",
        bgHex: "FFFFFF",
        fontFamily: "Calibri",
    },
    {
        id: "ms_ppt_ion_boardroom",
        name: "MS PowerPoint: Ion Boardroom",
        category: "POWERPOINT_CLASSIC",
        badge: "PowerPoint Theme • Ion",
        description: "Executive plum-violet and warm coral accents modelled on Microsoft PowerPoint Ion Boardroom.",
        primaryHex: "4A1D4B",
        accentHex: "C2410C",
        bgHex: "FAF8FA",
        fontFamily: "Calibri",
    },
    {
        id: "ms_ppt_integral",
        name: "MS PowerPoint: Integral Academic",
        category: "POWERPOINT_CLASSIC",
        badge: "PowerPoint Theme • Integral",
        description: "Balanced slate-teal header rules and structured layout inspired by PowerPoint Integral.",
        primaryHex: "134E4A",
        accentHex: "0284C7",
        bgHex: "FFFFFF",
        fontFamily: "Calibri",
    },
    {
        id: "ms_ppt_berlin",
        name: "MS PowerPoint: Berlin Terracotta",
        category: "POWERPOINT_CLASSIC",
        badge: "PowerPoint Theme • Berlin",
        description: "Warm terracotta-crimson and charcoal palette inspired by Microsoft PowerPoint Berlin.",
        primaryHex: "7F1D1D",
        accentHex: "D97706",
        bgHex: "FFFDFB",
        fontFamily: "Calibri",
    },
    {
        id: "ms_ppt_gallery_dark",
        name: "MS PowerPoint: Gallery Executive",
        category: "POWERPOINT_CLASSIC",
        badge: "PowerPoint Theme • Gallery",
        description: "Deep obsidian cover with crisp gold accents and clean ivory content slides for thesis defenses.",
        primaryHex: "18181B",
        accentHex: "B45309",
        bgHex: "FAFAF9",
        fontFamily: "Georgia",
    },
    {
        id: "visual_clinical_rounds",
        name: "Clinical Rounds Visual",
        category: "ILLUSTRATED",
        badge: "Illustrated • Clinical",
        description: "Deep emerald clinical header, embedded medical-concept visual panel, and structured ward bullets.",
        primaryHex: "065F46",
        accentHex: "0D9488",
        bgHex: "F8FAFC",
    },
    {
        id: "visual_public_health",
        name: "Public Health & CHPS Infographic",
        category: "ILLUSTRATED",
        badge: "Illustrated • Infographic",
        description: "Cobalt & teal infographic artwork panel with numbered pillar badges for community and health policy talks.",
        primaryHex: "1E3A8A",
        accentHex: "0284C7",
        bgHex: "F8FAFC",
    },
    {
        id: "visual_maternal_ward",
        name: "Maternal & Ward Care Visual",
        category: "ILLUSTRATED",
        badge: "Illustrated • Midwifery",
        description: "Burgundy & warm rose clinical visual panel tailored for midwifery, paediatrics, and bedside case defenses.",
        primaryHex: "881337",
        accentHex: "E11D48",
        bgHex: "FFFBFB",
    },
    {
        id: "visual_research_data",
        name: "Health Informatics & Data Visual",
        category: "ILLUSTRATED",
        badge: "Illustrated • Data & Tech",
        description: "Slate-navy & cyan systems diagram artwork ideal for HIT, epidemiology, biostatistics, and research seminars.",
        primaryHex: "0F172A",
        accentHex: "0891B2",
        bgHex: "F8FAFC",
    },
    {
        id: "clean_classic_white",
        name: "Academic Classic White",
        category: "MINIMALIST",
        badge: "No Images • Pure White",
        description: "Plain white, uncrowded academic slides with crisp dark typography and zero decorative clutter.",
        primaryHex: "0F172A",
        accentHex: "0F766E",
        bgHex: "FFFFFF",
    },
    {
        id: "clean_moh_executive",
        name: "MoH Clinical Executive",
        category: "MINIMALIST",
        badge: "No Images • Clean Rule",
        description: "Pure white canvas with a sharp top institutional accent rule, section tag, and balanced spacing.",
        primaryHex: "115E59",
        accentHex: "0F766E",
        bgHex: "FFFFFF",
    },
    {
        id: "clean_seminar_grid",
        name: "University Seminar Two-Column",
        category: "MINIMALIST",
        badge: "No Images • Structured Grid",
        description: "Plain white slides organizing key points into balanced side-by-side cards for rapid lecturer review.",
        primaryHex: "1E293B",
        accentHex: "2563EB",
        bgHex: "FFFFFF",
    },
    {
        id: "clean_editorial_serif",
        name: "Editorial Serif Defense",
        category: "MINIMALIST",
        badge: "No Images • Formal Serif",
        description: "Classic Georgia serif academic typography on clean white paper for formal viva and thesis defenses.",
        primaryHex: "1C1917",
        accentHex: "78350F",
        bgHex: "FFFFFF",
    }
]

export async function parseUploadedPptxTemplate(file: File): Promise<PptxTemplateOption> {
    const buf = await file.arrayBuffer()
    const bytes = new Uint8Array(buf)
    const view = new DataView(buf)

    // Locate End of Central Directory (EOCD) signature 0x06054b50
    let eocdOffset = -1
    for (let i = bytes.length - 22; i >= Math.max(0, bytes.length - 65557); i--) {
        if (view.getUint32(i, true) === 0x06054b50) {
            eocdOffset = i
            break
        }
    }
    if (eocdOffset === -1) {
        throw new Error("Invalid .pptx archive. Please upload a standard PowerPoint (.pptx) file.")
    }

    const totalEntries = view.getUint16(eocdOffset + 10, true)
    const cdOffset = view.getUint32(eocdOffset + 16, true)

    const rawEntries = new Map<string, { method: number; compSize: number; localOffset: number }>()
    let ptr = cdOffset
    const decoder = new TextDecoder("utf-8")

    for (let i = 0; i < totalEntries && ptr + 46 <= bytes.length; i++) {
        if (view.getUint32(ptr, true) !== 0x02014b50) break
        const method = view.getUint16(ptr + 10, true)
        const compSize = view.getUint32(ptr + 20, true)
        const nameLen = view.getUint16(ptr + 28, true)
        const extraLen = view.getUint16(ptr + 30, true)
        const commentLen = view.getUint16(ptr + 32, true)
        const localOffset = view.getUint32(ptr + 42, true)
        const entryName = decoder.decode(bytes.slice(ptr + 46, ptr + 46 + nameLen))
        rawEntries.set(entryName, { method, compSize, localOffset })
        ptr += 46 + nameLen + extraLen + commentLen
    }

    const extractBytes = async (entryName: string): Promise<Uint8Array | null> => {
        const info = rawEntries.get(entryName)
        if (!info) return null
        const lh = info.localOffset
        if (lh + 30 > bytes.length || view.getUint32(lh, true) !== 0x04034b50) return null
        const fNameLen = view.getUint16(lh + 26, true)
        const fExtraLen = view.getUint16(lh + 28, true)
        const dataStart = lh + 30 + fNameLen + fExtraLen
        const compressed = bytes.slice(dataStart, dataStart + info.compSize)
        if (info.method === 0) return compressed
        if (info.method === 8 && typeof DecompressionStream !== "undefined") {
            const ds = new DecompressionStream("deflate-raw")
            const stream = new Blob([compressed]).stream().pipeThrough(ds)
            const outBuf = await new Response(stream).arrayBuffer()
            return new Uint8Array(outBuf)
        }
        return null
    }

    let primaryHex = "1E3A8A"
    let accentHex = "0D9488"
    let bgHex = "FFFFFF"
    let fontFamily = "Calibri"

    const themeBytes = await extractBytes("ppt/theme/theme1.xml")
    if (themeBytes) {
        const themeXml = decoder.decode(themeBytes)
        const acc1 = themeXml.match(/<a:accent1>[\s\S]*?<a:srgbClr val="([0-9A-Fa-f]{6})"/i)
        const acc2 = themeXml.match(/<a:accent2>[\s\S]*?<a:srgbClr val="([0-9A-Fa-f]{6})"/i)
        const dk2 = themeXml.match(/<a:dk2>[\s\S]*?<a:srgbClr val="([0-9A-Fa-f]{6})"/i)
        const lt1 = themeXml.match(/<a:lt1>[\s\S]*?<a:srgbClr val="([0-9A-Fa-f]{6})"/i)
        const fontMatch = themeXml.match(/<a:majorFont>[\s\S]*?<a:latin typeface="([^"]+)"/i)

        if (dk2?.[1]) primaryHex = dk2[1].toUpperCase()
        else if (acc1?.[1]) primaryHex = acc1[1].toUpperCase()

        if (acc2?.[1]) accentHex = acc2[1].toUpperCase()
        else if (acc1?.[1]) accentHex = acc1[1].toUpperCase()

        if (lt1?.[1]) bgHex = lt1[1].toUpperCase()
        if (fontMatch?.[1] && !fontMatch[1].startsWith("+")) {
            fontFamily = fontMatch[1]
        }
    }

    // Look for an embedded background/master image inside ppt/media/
    let coverBgDataUrl: string | undefined
    const mediaCandidates = Array.from(rawEntries.keys()).filter((k) =>
        /^ppt\/media\/image\d+\.(?:png|jpe?g)$/i.test(k)
    )
    if (mediaCandidates.length > 0) {
        const mediaBytes = await extractBytes(mediaCandidates[0])
        if (mediaBytes && mediaBytes.length > 800 && mediaBytes.length < 3_500_000) {
            const ext = mediaCandidates[0].toLowerCase().endsWith(".png") ? "image/png" : "image/jpeg"
            const blobUrl = URL.createObjectURL(new Blob([mediaBytes as BlobPart], { type: ext }))
            try {
                coverBgDataUrl = await new Promise<string>((resolve) => {
                    const img = new Image()
                    img.onload = () => {
                        const canvas = document.createElement("canvas")
                        const maxW = 1280
                        const scale = img.width > maxW ? maxW / img.width : 1
                        canvas.width = Math.round(img.width * scale)
                        canvas.height = Math.round(img.height * scale)
                        const ctx = canvas.getContext("2d")
                        if (ctx) {
                            ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
                            resolve(canvas.toDataURL("image/jpeg", 0.85))
                        } else {
                            resolve("")
                        }
                        URL.revokeObjectURL(blobUrl)
                    }
                    img.onerror = () => {
                        URL.revokeObjectURL(blobUrl)
                        resolve("")
                    }
                    img.src = blobUrl
                })
            } catch {
                coverBgDataUrl = undefined
            }
        }
    }

    const cleanName = file.name.replace(/\.pptx$/i, "").replace(/[_-]+/g, " ").trim() || "Imported PowerPoint Theme"
    return {
        id: "custom_uploaded_pptx",
        name: `${cleanName} (.PPTX)`,
        category: "POWERPOINT_CLASSIC",
        badge: "Imported .PPTX Theme",
        description: `Imported from ${file.name} • Theme colors #${primaryHex} / #${accentHex} (${fontFamily}).`,
        primaryHex,
        accentHex,
        bgHex,
        fontFamily,
        coverBgDataUrl: coverBgDataUrl || undefined,
    }
}

export const MS_PHOTO_TEMPLATE_QUERIES: Record<string, string[]> = {
    ms_photo_clinical: [
        "hospital ward medical care",
        "stethoscope doctor clinical examination",
        "electronic health record computer hospital",
        "medical team hospital rounds",
        "patient care hospital bed",
    ],
    ms_photo_diagnostics: [
        "medical laboratory microscope scientist",
        "blood sample test tubes laboratory",
        "radiology x-ray medical imaging",
        "health data analytics computer",
        "clinical pathology lab equipment",
    ],
    ms_photo_public_health: [
        "vaccination syringe public health",
        "community health clinic outreach",
        "epidemiology health education",
        "clean water sanitation public health",
        "maternal child health clinic",
    ],
    ms_photo_maternal: [
        "nurse caring for patient hospital",
        "neonatal care hospital incubator",
        "midwife prenatal care clinic",
        "pediatric nurse healthcare",
        "nursing education medical training",
    ],
    ms_photo_executive: [
        "university lecture hall presentation",
        "medical library textbooks research",
        "scientific conference presentation",
        "healthcare leadership meeting",
        "academic research laboratory",
    ],
}

export async function searchRealSlidePhotoChoices(
    queryText: string,
    limit = 8
): Promise<Array<{ title: string; thumbUrl: string; dataUrl: string }>> {
    if (typeof window === "undefined" || typeof document === "undefined") return []
    const cleanQ = queryText.replace(/[^a-zA-Z0-9\s-]/g, " ").replace(/\s+/g, " ").trim().slice(0, 72)
    if (!cleanQ) return []

    const drawToJpeg = (srcUrl: string): Promise<string | null> =>
        new Promise((resolve) => {
            const img = new Image()
            img.crossOrigin = "anonymous"
            const timer = window.setTimeout(() => resolve(null), 5000)
            img.onload = () => {
                window.clearTimeout(timer)
                try {
                    const maxDim = 960
                    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 800, img.naturalHeight || 600))
                    const w = Math.max(320, Math.round((img.naturalWidth || 800) * scale))
                    const h = Math.max(240, Math.round((img.naturalHeight || 600) * scale))
                    const canvas = document.createElement("canvas")
                    canvas.width = w
                    canvas.height = h
                    const ctx = canvas.getContext("2d")
                    if (!ctx) return resolve(null)
                    ctx.fillStyle = "#FFFFFF"
                    ctx.fillRect(0, 0, w, h)
                    ctx.drawImage(img, 0, 0, w, h)
                    resolve(canvas.toDataURL("image/jpeg", 0.88))
                } catch {
                    resolve(null)
                }
            }
            img.onerror = () => {
                window.clearTimeout(timer)
                resolve(null)
            }
            img.src = srcUrl
        })

    const toJpeg = async (imgUrl: string): Promise<string | null> => {
        if (!imgUrl) return null
        const direct = await drawToJpeg(imgUrl)
        if (direct) return direct
        if (/^https?:\/\//i.test(imgUrl) && !imgUrl.includes("proxy.cors.dev")) {
            return drawToJpeg(`https://proxy.cors.dev/${imgUrl}`)
        }
        return null
    }

    type RawHit = { title: string; thumb: string; fallbackUrl?: string }
    const candidates: RawHit[] = []

    const fetchWikimedia = async (): Promise<RawHit[]> => {
        try {
            const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
                cleanQ + " filetype:bitmap"
            )}&gsrnamespace=6&gsrlimit=12&prop=imageinfo&iiprop=url&iiurlwidth=720&format=json&origin=*`
            const res = await fetch(apiUrl)
            if (!res.ok) return []
            const data = await res.json()
            const pages = Object.values(data?.query?.pages || {}) as Array<{
                title?: string
                imageinfo?: Array<{ thumburl?: string; url?: string }>
            }>
            return pages
                .filter((p) => {
                    const t = (p.title || "").toLowerCase()
                    return !/logo|icon|flag|coat_of_arms|map_of|symbol|signature|blank/.test(t)
                })
                .map((p) => ({
                    title: (p.title || "Educational Photo")
                        .replace(/^File:/i, "")
                        .replace(/\.[a-z0-9]+$/i, "")
                        .replace(/[_-]+/g, " ")
                        .slice(0, 52),
                    thumb: p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url || "",
                    fallbackUrl: p.imageinfo?.[0]?.url || "",
                }))
                .filter((x) => Boolean(x.thumb))
        } catch {
            return []
        }
    }

    const fetchOpenverse = async (): Promise<RawHit[]> => {
        try {
            const ovUrl = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(cleanQ)}&page_size=12`
            const res = await fetch(ovUrl)
            if (!res.ok) return []
            const data = await res.json()
            const items = Array.isArray(data?.results) ? data.results : []
            return items
                .map((item: { title?: string; thumbnail?: string; url?: string }) => ({
                    title: String(item.title || "Educational Photo")
                        .replace(/[_-]+/g, " ")
                        .trim()
                        .slice(0, 52),
                    thumb: String(item.thumbnail || item.url || ""),
                    fallbackUrl: String(item.url || ""),
                }))
                .filter((x: RawHit) => Boolean(x.thumb))
        } catch {
            return []
        }
    }

    const [wikiHits, ovHits] = await Promise.all([fetchWikimedia(), fetchOpenverse()])
    const maxLen = Math.max(wikiHits.length, ovHits.length)
    for (let i = 0; i < maxLen; i++) {
        if (wikiHits[i]) candidates.push(wikiHits[i])
        if (ovHits[i]) candidates.push(ovHits[i])
    }

    const seen = new Set<string>()
    const results: Array<{ title: string; thumbUrl: string; dataUrl: string }> = []
    for (const c of candidates) {
        if (results.length >= limit) break
        if (seen.has(c.thumb)) continue
        seen.add(c.thumb)
        const jpeg = (await toJpeg(c.thumb)) || (c.fallbackUrl && c.fallbackUrl !== c.thumb ? await toJpeg(c.fallbackUrl) : null)
        if (jpeg) {
            results.push({
                title: c.title || "Educational Photo",
                thumbUrl: c.thumb,
                dataUrl: jpeg,
            })
        }
    }
    return results
}

export async function loadPresetMsTemplatePhotos(templateId: string): Promise<string[]> {
    const queries = MS_PHOTO_TEMPLATE_QUERIES[templateId]
    if (!queries || queries.length === 0) return []
    const settled = await Promise.all(
        queries.map(async (q) => {
            const hits = await searchRealSlidePhotoChoices(q, 1)
            return hits[0]?.dataUrl || ""
        })
    )
    return settled.filter(Boolean)
}

export async function searchSingleRealSlidePhoto(queryText: string): Promise<string | null> {
    if (typeof window === "undefined" || typeof document === "undefined") return null
    const cleanQ = queryText.replace(/[^a-zA-Z0-9\s-]/g, " ").replace(/\s+/g, " ").trim().slice(0, 64)
    if (!cleanQ) return null

    const toJpeg = (imgUrl: string): Promise<string | null> =>
        new Promise((resolve) => {
            const img = new Image()
            img.crossOrigin = "anonymous"
            const timer = window.setTimeout(() => resolve(null), 4500)
            img.onload = () => {
                window.clearTimeout(timer)
                try {
                    const maxDim = 960
                    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 800, img.naturalHeight || 600))
                    const w = Math.max(320, Math.round((img.naturalWidth || 800) * scale))
                    const h = Math.max(240, Math.round((img.naturalHeight || 600) * scale))
                    const canvas = document.createElement("canvas")
                    canvas.width = w
                    canvas.height = h
                    const ctx = canvas.getContext("2d")
                    if (!ctx) return resolve(null)
                    ctx.fillStyle = "#FFFFFF"
                    ctx.fillRect(0, 0, w, h)
                    ctx.drawImage(img, 0, 0, w, h)
                    resolve(canvas.toDataURL("image/jpeg", 0.88))
                } catch {
                    resolve(null)
                }
            }
            img.onerror = () => {
                window.clearTimeout(timer)
                resolve(null)
            }
            img.src = imgUrl
        })

    try {
        const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
            cleanQ + " filetype:bitmap"
        )}&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url&iiurlwidth=800&format=json&origin=*`
        const res = await fetch(apiUrl)
        if (!res.ok) return null
        const data = await res.json()
        const pages = Object.values(data?.query?.pages || {}) as Array<{
            title?: string
            imageinfo?: Array<{ thumburl?: string; url?: string }>
        }>
        const valid = pages.filter((p) => {
            const t = (p.title || "").toLowerCase()
            return !/logo|icon|flag|coat_of_arms|map_of|symbol|signature|engine|motor|gear|machine|circuit|diagram|chart|graph|matrix|screenshot|blank/.test(t)
        })
        // Pick a randomized match among top 4 so clicking "Swap Photo" gives a fresh real photo
        const ordered = valid.slice(0, 4).sort(() => Math.random() - 0.5).concat(valid.slice(4))
        for (const p of ordered) {
            const candidate = p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url || ""
            if (!candidate) continue
            const jpeg = await toJpeg(candidate)
            if (jpeg) return jpeg
        }
    } catch {
        return null
    }
    return null
}

export async function enrichMetaWithRealSlideImages(
    meta: AssignmentCoverMeta,
    bodyMarkdown: string
): Promise<AssignmentCoverMeta> {
    if (typeof window === "undefined" || typeof document === "undefined") return meta
    const blocks = applyTableModeToBlocks(parseMarkdownBlocks(sanitizeExportReferences(bodyMarkdown)), meta.tableMode)
    const topicAnchor = (meta.assignmentTitle || meta.courseTitle || "")
        .replace(/[^a-zA-Z0-9\s-]/g, " ")
        .replace(/\s+/g, " ")
        .trim()
        .split(" ")
        .slice(0, 4)
        .join(" ")

    const headings = blocks
        .filter((b): b is { kind: "heading"; text: string } => b.kind === "heading")
        .map((h) => formatFormalSlideHeading(h.text))
        .filter(
            (h) =>
                h &&
                !isReferencesHeading(h) &&
                !/^(?:overview|outline|presentation outline|comparative summary|summary matrix|conclusion|recommendations|introduction)$/i.test(
                    h
                )
        )
        .slice(0, 4)

    const rawQueries = [
        topicAnchor,
        ...headings.map((h) => {
            const subWords = h
                .replace(/[^a-zA-Z0-9\s-]/g, " ")
                .replace(/\s+/g, " ")
                .trim()
                .split(" ")
                .slice(0, 3)
                .join(" ")
            return topicAnchor && !subWords.toLowerCase().includes(topicAnchor.toLowerCase())
                ? `${topicAnchor} ${subWords}`
                : subWords || topicAnchor
        }),
    ].filter(Boolean)
    const queries = Array.from(new Set(rawQueries)).slice(0, 4)
    if (queries.length === 0) return meta

    const toJpegDataUrl = (imgUrl: string): Promise<string | null> =>
        new Promise((resolve) => {
            const img = new Image()
            img.crossOrigin = "anonymous"
            const timer = window.setTimeout(() => resolve(null), 3500)
            img.onload = () => {
                window.clearTimeout(timer)
                try {
                    const maxDim = 960
                    const scale = Math.min(1, maxDim / Math.max(img.naturalWidth || 800, img.naturalHeight || 600))
                    const w = Math.max(320, Math.round((img.naturalWidth || 800) * scale))
                    const h = Math.max(240, Math.round((img.naturalHeight || 600) * scale))
                    const canvas = document.createElement("canvas")
                    canvas.width = w
                    canvas.height = h
                    const ctx = canvas.getContext("2d")
                    if (!ctx) return resolve(null)
                    ctx.fillStyle = "#FFFFFF"
                    ctx.fillRect(0, 0, w, h)
                    ctx.drawImage(img, 0, 0, w, h)
                    resolve(canvas.toDataURL("image/jpeg", 0.86))
                } catch {
                    resolve(null)
                }
            }
            img.onerror = () => {
                window.clearTimeout(timer)
                resolve(null)
            }
            img.src = imgUrl
        })

    const slideImages: Record<number, string> = { ...(meta.pptxSlideImages || {}) }
    const usedUrls = new Set<string>()

    await Promise.all(
        queries.map(async (q, qIdx) => {
            const targetSlideIdx = qIdx + 2 // Slide 0 = cover, Slide 1 = outline, Slide 2+ = content
            if (slideImages[targetSlideIdx]) return
            try {
                const cleanQ = q.replace(/[^a-zA-Z0-9\s-]/g, " ").replace(/\s+/g, " ").trim().slice(0, 64)
                const apiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
                    cleanQ + " filetype:bitmap"
                )}&gsrnamespace=6&gsrlimit=5&prop=imageinfo&iiprop=url&iiurlwidth=800&format=json&origin=*`
                const ctrl = new AbortController()
                const t = window.setTimeout(() => ctrl.abort(), 3800)
                const res = await fetch(apiUrl, { signal: ctrl.signal })
                window.clearTimeout(t)
                if (!res.ok) return
                const data = await res.json()
                const pages = Object.values(data?.query?.pages || {}) as Array<{
                    title?: string
                    imageinfo?: Array<{ thumburl?: string; url?: string }>
                }>
                for (const p of pages) {
                    const titleLower = (p.title || "").toLowerCase()
                    if (/logo|icon|flag|coat_of_arms|map_of|symbol|signature|engine|motor|gear|machine|circuit|diagram|chart|graph|matrix|screenshot|blank/.test(titleLower)) continue
                    const candidate = p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url || ""
                    if (!candidate || usedUrls.has(candidate)) continue
                    usedUrls.add(candidate)
                    const jpegUrl = await toJpegDataUrl(candidate)
                    if (jpegUrl) {
                        slideImages[targetSlideIdx] = jpegUrl
                        break
                    }
                }
            } catch {
                // Fallback to topic-adaptive diagram automatically
            }
        })
    )

    return { ...meta, pptxSlideImages: slideImages }
}

export interface PptxPreviewSlide {
    title: string
    bullets: string[]
    notes: string
    isCover?: boolean
    visualDataUrl?: string
    visualCaption?: string
    visualSide?: "right" | "left" | "top" | "bottom"
}

function formatFormalSlideHeading(rawHeading: string): string {
    let h = stripInlineMarkers(rawHeading || "").trim()
    // Remove essay numbering prefixes like "1.", "3.1", "4.2.1"
    h = h.replace(/^\d+(?:\.\d+)*[.):\-]?\s+/, "").trim()
    // Remove redundant "Slide N:" prefix
    h = h.replace(/^Slide\s+\d+\s*[:\-]\s*/i, "").trim()
    return h || "Key Clinical & Academic Concepts"
}

function condenseFormalSlideBullet(rawText: string, maxChars = 128): string {
    let s = stripInlineMarkers(rawText || "").trim()
    // Strip stray markdown pipes or separator lines
    if (/^[|\-:\s]+$/.test(s)) return ""
    s = s.replace(/^\|+\s*|\s*\|+$/g, "").replace(/\s*\|\s*/g, " - ").trim()
    // Strip conversational or essay-style lead-ins
    s = s
        .replace(/^(?:in summary|to summarize|furthermore|moreover|additionally|consequently|it is worth noting that|notably|in conclusion),?\s+/i, "")
        .replace(/^[-*•\d.)]+\s+/, "")
        .trim()
    if (!s || s.length < 4) return ""
    // Capitalize first letter cleanly
    s = s[0].toUpperCase() + s.slice(1)
    if (s.length <= maxChars) return s

    // Trim cleanly at punctuation or whole-word boundary (never mid-word)
    const slice = s.slice(0, maxChars)
    const punctIdx = Math.max(slice.lastIndexOf("; "), slice.lastIndexOf(", "), slice.lastIndexOf(" - "))
    if (punctIdx >= Math.floor(maxChars * 0.58)) {
        return slice.slice(0, punctIdx).replace(/[,;:\-—\s]+$/, "") + "."
    }
    const lastSpace = slice.lastIndexOf(" ")
    const cleanCut = (lastSpace > 40 ? slice.slice(0, lastSpace) : slice).replace(/[,;:\-—\s]+$/, "")
    return cleanCut.endsWith(".") ? cleanCut : `${cleanCut}.`
}

function formatTableAsFormalSlideBullets(headers: string[], rows: string[][]): string[] {
    const out: string[] = []
    for (const row of rows.slice(0, 5)) {
        const cleanCells = row.map((c) => stripInlineMarkers(c || "").trim())
        if (cleanCells.every((c) => !c || /^[:\-]+$/.test(c))) continue
        const lead = cleanCells[0]
        const details = cleanCells
            .slice(1)
            .map((val, idx) => {
                if (!val || /^[:\-]+$/.test(val)) return ""
                const hdr = stripInlineMarkers(headers[idx + 1] || "").trim()
                return hdr ? `${hdr}: ${val}` : val
            })
            .filter(Boolean)
        const combined = lead && details.length > 0 ? `${lead}: ${details.join("; ")}` : cleanCells.filter(Boolean).join(" - ")
        const formatted = condenseFormalSlideBullet(combined, 132)
        if (formatted) out.push(formatted)
    }
    return out
}

export function fitSlidesToTargetCount<
    T extends {
        title: string
        bullets: string[]
        notes: string
        isCover?: boolean
        visualDataUrl?: string
        visualCaption?: string
        visualSide?: "right" | "left" | "top" | "bottom"
    }
>(slides: T[], targetCount?: number): T[] {
    if (!targetCount || !Number.isFinite(targetCount)) return slides
    const desired = Math.max(3, Math.min(25, Math.round(targetCount)))
    if (slides.length <= desired) return slides

    const cover = slides[0]
    const hasOutline =
        slides.length > 2 &&
        !slides[1].isCover &&
        /outline|learning objectives|agenda/i.test(slides[1].title)

    const prefix: T[] = hasOutline ? [cover, slides[1]] : [cover]
    const rawBody = slides.slice(prefix.length)
    const refSlides = rawBody.filter((s) => /^references(?:\s*\(cont\.\))?$/i.test(s.title.trim()))
    const body = rawBody.filter((s) => !/^references(?:\s*\(cont\.\))?$/i.test(s.title.trim()))

    const reservedRefSlots = Math.min(refSlides.length, Math.max(1, desired - prefix.length - 1))
    const keptRefSlides = refSlides.slice(0, reservedRefSlots)
    const remainingSlots = desired - prefix.length - keptRefSlides.length
    if (remainingSlots <= 0 || body.length <= remainingSlots) {
        return [...prefix, ...body.slice(0, Math.max(0, remainingSlots)), ...keptRefSlides]
    }

    // Preserve final summary/conclusion slide before References when we have >= 2 content slots
    const keepClosing = remainingSlots >= 2 && body.length >= 2
    const closingSlide = keepClosing ? body[body.length - 1] : null
    const pool = keepClosing ? body.slice(0, -1) : body
    const poolSlots = keepClosing ? remainingSlots - 1 : remainingSlots

    const mergedPool: T[] = []
    for (let slot = 0; slot < poolSlots; slot++) {
        const startIdx = Math.floor((slot * pool.length) / poolSlots)
        const endIdx = Math.max(startIdx + 1, Math.floor(((slot + 1) * pool.length) / poolSlots))
        const chunk = pool.slice(startIdx, endIdx)
        if (chunk.length === 0) continue
        const primary = chunk[0]
        if (chunk.length === 1) {
            mergedPool.push({ ...primary })
        } else {
            const combinedBullets: string[] = []
            for (const item of chunk) {
                for (const b of item.bullets) {
                    if (combinedBullets.length < 6 && !combinedBullets.includes(b)) {
                        combinedBullets.push(b)
                    }
                }
            }
            const withVisual = chunk.find((c) => Boolean(c.visualDataUrl)) || primary
            mergedPool.push({
                ...primary,
                bullets: combinedBullets.length > 0 ? combinedBullets : primary.bullets,
                notes: chunk.map((c) => c.notes).filter(Boolean).join(" ").slice(0, 1600),
                visualDataUrl: withVisual.visualDataUrl,
                visualCaption: withVisual.visualCaption,
                visualSide: withVisual.visualSide,
            })
        }
    }

    const finalSlides = closingSlide
        ? [...prefix, ...mergedPool, closingSlide, ...keptRefSlides]
        : [...prefix, ...mergedPool, ...keptRefSlides]
    return finalSlides.slice(0, desired)
}

export function buildPptxPreviewSlides(
    meta: AssignmentCoverMeta,
    bodyMarkdown: string,
    templateId: PptxTemplateId = "clean_classic_white"
): {
    template: (typeof PPTX_TEMPLATES)[number]
    slides: PptxPreviewSlide[]
} {
    const tpl = PPTX_TEMPLATES.find((t) => t.id === templateId) || PPTX_TEMPLATES[0]
    const blocks = applyTableModeToBlocks(parseMarkdownBlocks(sanitizeExportReferences(bodyMarkdown)), meta.tableMode)
    const slides: PptxPreviewSlide[] = []

    const presenterLine =
        meta.submissionMode === "GROUP"
            ? `${meta.groupName || "Study Group"}: ${
                  meta.groupMembers
                      .filter((m) => m.name.trim())
                      .map((m) => `${m.name}${m.indexNumber ? ` (${m.indexNumber})` : ""}`)
                      .join(", ") || meta.studentName || "Students"
              }`
            : `Presented by: ${meta.studentName || "Student"}${meta.indexNumber ? ` (${meta.indexNumber})` : ""}`

    const pptxCoverBullets: string[] = [
        formatInstitutionTitleCase(meta.institution),
        [
            meta.department,
            meta.coverVisibility?.showProgrammeLevel !== false
                ? [meta.programme, meta.level ? `(${escapeXml(meta.level)})` : ""].filter(Boolean).join(" ")
                : "",
        ]
            .filter(Boolean)
            .join(" • "),
        [meta.courseCode, meta.courseTitle].filter(Boolean).join(": "),
        presenterLine,
    ]
    const lecAndDate: string[] = []
    if (meta.coverVisibility?.showLecturer !== false && meta.lecturerName.trim()) {
        lecAndDate.push(`Lecturer: ${meta.lecturerName.trim()}`)
    }
    if (meta.coverVisibility?.showSubmissionDate !== false && meta.submissionDate.trim()) {
        lecAndDate.push(meta.submissionDate.trim())
    }
    if (lecAndDate.length > 0) {
        pptxCoverBullets.push(lecAndDate.join(" • "))
    }

    slides.push({
        isCover: true,
        title: stripInlineMarkers(meta.assignmentTitle),
        bullets: pptxCoverBullets.filter(Boolean),
        notes: `Good day. Today we present on ${meta.assignmentTitle} for ${meta.courseCode || meta.programme}.`,
    })

    const outlineHeadings = blocks
        .filter((b): b is { kind: "heading"; text: string } => b.kind === "heading")
        .map((h) => formatFormalSlideHeading(h.text))
        .filter((h) => h && !/^overview$/i.test(h))
        .slice(0, 6)

    if (outlineHeadings.length >= 2) {
        slides.push({
            title: "Presentation Outline & Learning Objectives",
            bullets: outlineHeadings,
            notes: `In this seminar presentation, we will examine: ${outlineHeadings.join("; ")}.`,
        })
    }

    let curTitle = "Background & Clinical Context"
    let curBullets: string[] = []
    let curNotes: string[] = []

    let refSlideCount = 0
    const flushSlide = () => {
        const isRefHeading = /^references$/i.test(curTitle.trim())
        const maxItems = isRefHeading ? 4 : 5
        const cleanBullets = curBullets.filter(Boolean).slice(0, maxItems)
        if (cleanBullets.length > 0) {
            const slideTitle = isRefHeading
                ? (refSlideCount === 0 ? "References" : "References (Cont.)")
                : curTitle
            if (isRefHeading) refSlideCount += 1
            slides.push({
                title: slideTitle,
                bullets: cleanBullets,
                notes: isRefHeading
                    ? "Verified academic references supporting this presentation."
                    : (stripInlineMarkers(curNotes.join(" ")).slice(0, 1600) || slideTitle),
            })
        }
        curBullets = []
        curNotes = []
    }

    for (const blk of blocks) {
        if (blk.kind === "heading") {
            flushSlide()
            curTitle = formatFormalSlideHeading(blk.text)
        } else if (blk.kind === "table") {
            flushSlide()
            const validRows = blk.rows.filter((r) => r.some((c) => Boolean(c && c.trim() && !/^[:\-]+$/.test(c.trim()))))
            const chunkSize = 4
            for (let rIdx = 0; rIdx < validRows.length; rIdx += chunkSize) {
                const chunkRows = validRows.slice(rIdx, rIdx + chunkSize)
                const tableBullets = formatTableAsFormalSlideBullets(blk.headers, chunkRows)
                if (tableBullets.length > 0) {
                    const partSuffix = validRows.length > chunkSize ? ` (${Math.floor(rIdx / chunkSize) + 1}/${Math.ceil(validRows.length / chunkSize)})` : ""
                    slides.push({
                        title: `${curTitle}${partSuffix}`,
                        bullets: tableBullets,
                        notes: chunkRows.map((r) => r.filter(Boolean).join(": ")).join(". "),
                    })
                }
            }
        } else {
            // Skip speaker-note label lines if present in markdown
            if (/^speaker\s*notes?\s*:/i.test(blk.text)) {
                curNotes.push(blk.text.replace(/^speaker\s*notes?\s*:/i, "").trim())
                continue
            }
            if (/^references$/i.test(curTitle.trim())) {
                const refLine = stripInlineMarkers(blk.text).trim()
                if (refLine) {
                    curBullets.push(refLine)
                    if (curBullets.length >= 4) flushSlide()
                }
                continue
            }
            curNotes.push(blk.text)
            const sentences = blk.text
                .split(/(?<=[.!?])\s+/)
                .map((s) => s.trim())
                .filter((s) => s.length > 16)
            const preserveSlideCitation = (rawS: string, maxLen: number): string => {
                const citeMatch = rawS.match(/(\([A-Z][^()]{2,55},\s*(?:19|20)\d{2}[a-z]?\)|\[\d+(?:\s*[,–-]\s*\d+)*\])\s*\.?$/)
                const citeTail = citeMatch ? ` ${citeMatch[1]}` : ""
                const coreText = citeMatch ? rawS.slice(0, citeMatch.index).trim() : rawS.trim()
                const condensedCore = condenseFormalSlideBullet(coreText, Math.max(48, maxLen - citeTail.length))
                return condensedCore ? `${condensedCore}${citeTail}` : ""
            }
            if (sentences.length >= 2 && blk.kind === "paragraph") {
                for (const s of sentences.slice(0, 3)) {
                    const bText = preserveSlideCitation(s, 96)
                    if (bText) curBullets.push(bText)
                    if (curBullets.length >= 5) flushSlide()
                }
            } else {
                const bText = preserveSlideCitation(blk.text, 98)
                if (bText) curBullets.push(bText)
                if (curBullets.length >= 5) flushSlide()
            }
        }
    }
    flushSlide()

    const fittedSlides = fitSlidesToTargetCount(slides, meta.pptxTargetSlideCount)

    const enableVisuals = meta.pptxIncludeVisuals !== false
    if (enableVisuals) {
        fittedSlides.forEach((sl, idx) => {
            if (sl.isCover) return
            const realUrl = meta.pptxSlideImages?.[idx]
            if (realUrl) {
                sl.visualDataUrl = realUrl
            }
        })
    }

    if (meta.pptxIncludeSpeakerNotes === false) { fittedSlides.forEach((s) => { s.notes = "" }) }
    return { template: tpl, slides: fittedSlides }
}

export function exportAssignmentPptx(
    meta: AssignmentCoverMeta,
    bodyMarkdown: string,
    templateId: PptxTemplateId = "clean_classic_white",
    overrideSlides?: PptxPreviewSlide[],
    customTemplate?: PptxTemplateOption | null
) {
    bodyMarkdown = cleanAcademicFormalism(bodyMarkdown)
    const baseTpl = PPTX_TEMPLATES.find((t) => t.id === templateId) || PPTX_TEMPLATES[4]
    const tpl = customTemplate ? { ...baseTpl, ...customTemplate } : baseTpl
    const isIllustrated = tpl.category === "ILLUSTRATED" || tpl.category === "POWERPOINT_CLASSIC"
    const isSerif = tpl.id === "clean_editorial_serif" || tpl.fontFamily === "Georgia"
    const isGrid = tpl.id === "clean_seminar_grid"
    const fontName = tpl.fontFamily || (isSerif ? "Georgia" : "Calibri")

    const blocks = applyTableModeToBlocks(parseMarkdownBlocks(sanitizeExportReferences(bodyMarkdown)), meta.tableMode)
    const slides: Array<{ title: string; bullets: string[]; notes: string; isCover?: boolean }> = []

    const presenterLine =
        meta.submissionMode === "GROUP"
            ? `${meta.groupName || "Study Group"}: ${
                  meta.groupMembers
                      .filter((m) => m.name.trim())
                      .map((m) => `${m.name}${m.indexNumber ? ` (${m.indexNumber})` : ""}`)
                      .join(", ") || meta.studentName || "Students"
              }`
            : `Presented by: ${meta.studentName || "Student"}${meta.indexNumber ? ` (${meta.indexNumber})` : ""}`

    const pptxCoverBullets: string[] = [
        formatInstitutionTitleCase(meta.institution),
        [meta.department, (meta.coverVisibility?.showProgrammeLevel !== false) ? [meta.programme, meta.level ? `(${escapeXml(meta.level)})` : ""].filter(Boolean).join(" ") : ""].filter(Boolean).join(" • "),
        [meta.courseCode, meta.courseTitle].filter(Boolean).join(": "),
        presenterLine,
    ]
    const lecAndDate: string[] = []
    if ((meta.coverVisibility?.showLecturer !== false) && meta.lecturerName.trim()) {
        lecAndDate.push(`Lecturer: ${meta.lecturerName.trim()}`)
    }
    if ((meta.coverVisibility?.showSubmissionDate !== false) && meta.submissionDate.trim()) {
        lecAndDate.push(meta.submissionDate.trim())
    }
    if (lecAndDate.length > 0) {
        pptxCoverBullets.push(lecAndDate.join(" • "))
    }

    slides.push({
        isCover: true,
        title: stripInlineMarkers(meta.assignmentTitle),
        bullets: pptxCoverBullets.filter(Boolean),
        notes: `Good day. Today we present on ${meta.assignmentTitle} for ${meta.courseCode || meta.programme}.`,
    })

    const outlineHeadings = blocks
        .filter((b): b is { kind: "heading"; text: string } => b.kind === "heading")
        .map((h) => formatFormalSlideHeading(h.text))
        .filter((h) => h && !/^overview$/i.test(h))
        .slice(0, 6)

    if (outlineHeadings.length >= 2) {
        slides.push({
            title: "Presentation Outline & Learning Objectives",
            bullets: outlineHeadings,
            notes: `In this seminar presentation, we will examine: ${outlineHeadings.join("; ")}.`,
        })
    }

    let curTitle = "Background & Clinical Context"
    let curBullets: string[] = []
    let curNotes: string[] = []

    const flushSlide = () => {
        const cleanBullets = curBullets.filter(Boolean).slice(0, 5)
        if (cleanBullets.length > 0) {
            slides.push({
                title: curTitle,
                bullets: cleanBullets,
                notes: stripInlineMarkers(curNotes.join(" ")).slice(0, 1600) || curTitle,
            })
        }
        curBullets = []
        curNotes = []
    }

    for (const blk of blocks) {
        if (blk.kind === "heading") {
            flushSlide()
            curTitle = formatFormalSlideHeading(blk.text)
        } else if (blk.kind === "table") {
            flushSlide()
            const tableBullets = formatTableAsFormalSlideBullets(blk.headers, blk.rows)
            if (tableBullets.length > 0) {
                slides.push({
                    title: curTitle,
                    bullets: tableBullets,
                    notes: blk.rows.map((r) => r.filter(Boolean).join(": ")).join(". "),
                })
            }
        } else {
            // Skip speaker-note label lines if present in markdown
            if (/^speaker\s*notes?\s*:/i.test(blk.text)) {
                curNotes.push(blk.text.replace(/^speaker\s*notes?\s*:/i, "").trim())
                continue
            }
            curNotes.push(blk.text)
            const sentences = blk.text
                .split(/(?<=[.!?])\s+/)
                .map((s) => s.trim())
                .filter((s) => s.length > 16)
            if (sentences.length >= 2 && blk.kind === "paragraph") {
                for (const s of sentences.slice(0, 3)) {
                    const bText = condenseFormalSlideBullet(s, 126)
                    if (bText) curBullets.push(bText)
                    if (curBullets.length >= 5) flushSlide()
                }
            } else {
                const bText = condenseFormalSlideBullet(blk.text, 128)
                if (bText) curBullets.push(bText)
                if (curBullets.length >= 5) flushSlide()
            }
        }
    }
    flushSlide()

    if ((!overrideSlides || overrideSlides.length === 0) && meta.pptxTargetSlideCount) {
        const fittedExport = fitSlidesToTargetCount(slides, meta.pptxTargetSlideCount)
        slides.splice(0, slides.length, ...fittedExport)
    }

    let coverOverrideUrl = ""
    const overrideSideMap = new Map<number, { side?: "right" | "left" | "top" | "bottom"; caption?: string }>()
    if (overrideSlides && overrideSlides.length > 0) {
        slides.length = 0
        const customImgs: Record<number, string> = { ...(meta.pptxSlideImages || {}) }
        overrideSlides.forEach((os, oIdx) => {
            slides.push({
                title: os.title,
                bullets: [...os.bullets],
                notes: os.notes,
                isCover: os.isCover,
            })
            if (os.visualDataUrl && os.visualDataUrl.startsWith("data:image/")) {
                customImgs[oIdx] = os.visualDataUrl
                overrideSideMap.set(oIdx, { side: os.visualSide || "right", caption: os.visualCaption })
            } else {
                delete customImgs[oIdx]
            }
        })
        if (overrideSlides[0]?.isCover && overrideSlides[0]?.visualDataUrl) {
            coverOverrideUrl = overrideSlides[0].visualDataUrl
        }
        meta = { ...meta, pptxSlideImages: customImgs }
    }

    const entries: ZipEntry[] = []
    const mediaOverrides: string[] = []
    let mediaCounter = 0

    // Optional uploaded school crest(s) on Cover Slide
    const crestDecoded = decodeJpegDataUrl(meta.crestDataUrl)
    let crestMediaName = ""
    if (crestDecoded) {
        mediaCounter += 1
        crestMediaName = `image${mediaCounter}.jpg`
        entries.push({ path: `ppt/media/${crestMediaName}`, content: crestDecoded.bytes })
    }
    const affCrestDecoded = decodeJpegDataUrl(meta.affiliateCrestDataUrl)
    let affCrestMediaName = ""
    if (affCrestDecoded) {
        mediaCounter += 1
        affCrestMediaName = `image${mediaCounter}.jpg`
        entries.push({ path: `ppt/media/${affCrestMediaName}`, content: affCrestDecoded.bytes })
    }
    const tplCoverBgDecoded = decodeJpegDataUrl(coverOverrideUrl || tpl.coverBgDataUrl)
    let tplCoverBgMediaName = ""
    if (tplCoverBgDecoded) {
        mediaCounter += 1
        tplCoverBgMediaName = `image${mediaCounter}.jpg`
        entries.push({ path: `ppt/media/${tplCoverBgMediaName}`, content: tplCoverBgDecoded.bytes })
    }

    const slideImageMap = new Map<number, { name: string; width: number; height: number; side?: "right" | "left" | "top" | "bottom"; caption?: string }>()
    const customPptxList = (meta.customPlacedImages || []).filter((im) => im.targetKind === "pptx")
    const enableVisuals = meta.pptxIncludeVisuals !== false
    if (enableVisuals || isIllustrated || customPptxList.length > 0) {
        let visualCount = 0
        slides.forEach((sl, idx) => {
            if (sl.isCover) return
            const customSlideImg = customPptxList.find((im) => im.targetNumber === idx + 1)
            if (customSlideImg) {
                const decodedCustom = decodeJpegDataUrl(customSlideImg.dataUrl)
                if (decodedCustom) {
                    mediaCounter += 1
                    const mName = `image${mediaCounter}.jpg`
                    entries.push({ path: `ppt/media/${mName}`, content: decodedCustom.bytes })
                    slideImageMap.set(idx, {
                        name: mName,
                        width: decodedCustom.width,
                        height: decodedCustom.height,
                        side: customSlideImg.side,
                        caption: customSlideImg.caption,
                    })
                    visualCount += 1
                    return
                }
            }
            const realDataUrl = meta.pptxSlideImages?.[idx]
            const realDecoded = realDataUrl ? decodeJpegDataUrl(realDataUrl) : null
            if (realDecoded) {
                mediaCounter += 1
                const mName = `image${mediaCounter}.jpg`
                entries.push({ path: `ppt/media/${mName}`, content: realDecoded.bytes })
                const ovMeta = overrideSideMap.get(idx)
                slideImageMap.set(idx, {
                    name: mName,
                    width: realDecoded.width,
                    height: realDecoded.height,
                    side: ovMeta?.side,
                    caption: ovMeta?.caption,
                })
                visualCount += 1
                return
            }

        })
    }

    if (mediaCounter > 0) {
        mediaOverrides.push(`<Default Extension="jpg" ContentType="image/jpeg"/>`)
    }

    const presentationXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:presentation xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:sldIdLst>
    ${slides.map((_, idx) => `<p:sldId id="${256 + idx}" r:id="rId${idx + 1}"/>`).join("\n    ")}
  </p:sldIdLst>
  <p:sldSz cx="12192000" cy="6858000"/>
  <p:notesSz cx="6858000" cy="9144000"/>
</p:presentation>`

    const presRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${slides.map((_, idx) => `<Relationship Id="rId${idx + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="slides/slide${idx + 1}.xml"/>`).join("\n  ")}
</Relationships>`

    const contentTypes = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types">
  <Default Extension="rels" ContentType="application/vnd.openxmlformats-officedocument.presentationml.relationships+xml"/>
  <Default Extension="xml" ContentType="application/xml"/>
  ${mediaOverrides.join("\n  ")}
  <Override PartName="/ppt/presentation.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.presentation.main+xml"/>
  ${slides.map((_, idx) => `<Override PartName="/ppt/slides/slide${idx + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.slide+xml"/>`).join("\n  ")}
  ${slides.map((_, idx) => `<Override PartName="/ppt/notesSlides/notesSlide${idx + 1}.xml" ContentType="application/vnd.openxmlformats-officedocument.presentationml.notesSlide+xml"/>`).join("\n  ")}
</Types>`

    const rootRels = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="ppt/presentation.xml"/>
</Relationships>`

    entries.push(
        { path: "[Content_Types].xml", content: contentTypes },
        { path: "_rels/.rels", content: rootRels },
        { path: "ppt/presentation.xml", content: presentationXml },
        { path: "ppt/_rels/presentation.xml.rels", content: presRels }
    )

    slides.forEach((sl, idx) => {
        const sNum = idx + 1
        const slideImgMeta = sl.isCover ? null : slideImageMap.get(idx) || null
        const slideImg = sl.isCover ? crestMediaName : slideImgMeta?.name || ""
        const hasSlideImg = Boolean(slideImg)
        const hasAffCoverImg = Boolean(sl.isCover && affCrestMediaName)
        const hasTplCoverBg = Boolean(sl.isCover && tplCoverBgMediaName)

        const relsList: string[] = []
        if (hasSlideImg) {
            relsList.push(
                `<Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/${slideImg}"/>`
            )
        }
        if (hasAffCoverImg) {
            relsList.push(
                `<Relationship Id="rId3" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/${affCrestMediaName}"/>`
            )
        }
        if (hasTplCoverBg) {
            relsList.push(
                `<Relationship Id="rId4" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/image" Target="../media/${tplCoverBgMediaName}"/>`
            )
        }

        const isReferenceSlide = /^references(?:\s*\(cont\.\))?$/i.test(sl.title.trim())
        const buildPptxRuns = (rawLine: string, sz: number) => {
            const parts = rawLine.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/g).filter(Boolean)
            if (parts.length === 0) return ""
            return parts
                .map((seg) => {
                    const isBold = seg.startsWith("**") && seg.endsWith("**") && seg.length > 4
                    const isItalic = !isBold && seg.startsWith("*") && seg.endsWith("*") && seg.length > 2
                    const cleanSeg = isBold ? seg.slice(2, -2) : isItalic ? seg.slice(1, -1) : seg.replace(/\*+/g, "")
                    const styleAttrs = `${isBold ? ' b="1"' : ""}${isItalic ? ' i="1"' : ""}`
                    return `<a:r><a:rPr lang="en-GB" sz="${sz}"${styleAttrs}><a:solidFill><a:srgbClr val="1E293B"/></a:solidFill><a:latin typeface="${fontName}"/></a:rPr><a:t>${escapeXml(cleanSeg)}</a:t></a:r>`
                })
                .join("")
        }
        const buildBulletXml = (items: string[], sz = isReferenceSlide ? 1380 : 1750) =>
            items
                .filter((b) => Boolean(b && b.trim() && !/^[|\-:\s]+$/.test(b)))
                .map(
                    (b) =>
                        (isReferenceSlide
                            ? `<a:p><a:pPr algn="l" marL="340000" indent="-340000"><a:lnSpc><a:spcPct val="115000"/></a:lnSpc><a:spcBef><a:spcPts val="800"/></a:spcBef><a:buNone/></a:pPr>`
                            : `<a:p><a:pPr algn="l" marL="280000" indent="-280000"><a:lnSpc><a:spcPct val="118000"/></a:lnSpc><a:spcBef><a:spcPts val="1000"/></a:spcBef><a:buChar char="•"/></a:pPr>`) +
                        `${buildPptxRuns(b, sz)}</a:p>`
                )
                .join("")

        let bodyShapesXml = ""

        if (sl.isCover) {
            const coverBg = isIllustrated ? tpl.primaryHex : "FFFFFF"
            const titleColor = isIllustrated ? "FFFFFF" : tpl.primaryHex
            const metaColor = isIllustrated ? "E2E8F0" : "334155"
            const badgeText = [meta.courseCode, meta.courseTitle].filter(Boolean).join(" • ") || meta.programme

            const pptxCrestScale = meta.crestSize === "compact" ? 0.78 : meta.crestSize === "large" ? 1.32 : 1.0
            const pptxCrestExt = Math.round(1450000 * pptxCrestScale)
            const crestXml = [
                hasSlideImg
                    ? `<p:pic>
                        <p:nvPicPr><p:cNvPr id="10" name="Crest"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr>
                        <p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>
                        <p:spPr><a:xfrm><a:off x="9850000" y="760000"/><a:ext cx="${pptxCrestExt}" cy="${pptxCrestExt}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
                      </p:pic>`
                    : "",
                hasAffCoverImg
                    ? `<p:pic>
                        <p:nvPicPr><p:cNvPr id="12" name="AffiliateCrest"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr>
                        <p:blipFill><a:blip r:embed="rId3"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>
                        <p:spPr><a:xfrm><a:off x="9850000" y="2320000"/><a:ext cx="${pptxCrestExt}" cy="${pptxCrestExt}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
                      </p:pic>`
                    : "",
            ].join("")

            const coverMetaParas = sl.bullets
                .map(
                    (b) =>
                        `<a:p><a:pPr algn="l"><a:lnSpc><a:spcPct val="120000"/></a:lnSpc><a:spcBef><a:spcPts val="700"/></a:spcBef></a:pPr>` +
                        `<a:r><a:rPr lang="en-GB" sz="1650"><a:solidFill><a:srgbClr val="${metaColor}"/></a:solidFill><a:latin typeface="${fontName}"/></a:rPr><a:t>${escapeXml(b)}</a:t></a:r></a:p>`
                )
                .join("")

            bodyShapesXml = `
              <p:sp>
                <p:nvSpPr><p:cNvPr id="5" name="AccentBar"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
                <p:spPr>
                  <a:xfrm><a:off x="0" y="0"/><a:ext cx="12192000" cy="180000"/></a:xfrm>
                  <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                  <a:solidFill><a:srgbClr val="${tpl.accentHex}"/></a:solidFill>
                </p:spPr>
              </p:sp>
              <p:sp>
                <p:nvSpPr><p:cNvPr id="6" name="CourseKicker"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
                <p:spPr><a:xfrm><a:off x="760000" y="760000"/><a:ext cx="8800000" cy="480000"/></a:xfrm></p:spPr>
                <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr algn="l"/><a:r><a:rPr lang="en-GB" sz="1550" b="1"><a:solidFill><a:srgbClr val="${isIllustrated ? "99F6E4" : tpl.accentHex}"/></a:solidFill><a:latin typeface="${fontName}"/></a:rPr><a:t>${escapeXml(badgeText.toUpperCase())}</a:t></a:r></a:p></p:txBody>
              </p:sp>
              <p:sp>
                <p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
                <p:spPr><a:xfrm><a:off x="760000" y="1350000"/><a:ext cx="8800000" cy="2100000"/></a:xfrm></p:spPr>
                <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/><a:p><a:pPr algn="l"><a:lnSpc><a:spcPct val="112000"/></a:lnSpc></a:pPr><a:r><a:rPr lang="en-GB" sz="3000" b="1"><a:solidFill><a:srgbClr val="${titleColor}"/></a:solidFill><a:latin typeface="${fontName}"/></a:rPr><a:t>${escapeXml(sl.title)}</a:t></a:r></a:p></p:txBody>
              </p:sp>
              <p:sp>
                <p:nvSpPr><p:cNvPr id="3" name="CoverMeta"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph idx="1"/></p:nvPr></p:nvSpPr>
                <p:spPr><a:xfrm><a:off x="760000" y="3700000"/><a:ext cx="10500000" cy="2400000"/></a:xfrm></p:spPr>
                <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${coverMetaParas}</p:txBody>
              </p:sp>
              ${crestXml}`

            const slideXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="${coverBg}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      ${hasTplCoverBg ? `<p:pic>
        <p:nvPicPr><p:cNvPr id="15" name="TemplateCoverBg"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr>
        <p:blipFill><a:blip r:embed="rId4"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>
        <p:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="12192000" cy="6858000"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
      </p:pic>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="16" name="CoverBgScrim"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr>
          <a:xfrm><a:off x="0" y="0"/><a:ext cx="12192000" cy="6858000"/></a:xfrm>
          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
          <a:solidFill><a:srgbClr val="0F172A"><a:alpha val="62000"/></a:srgbClr></a:solidFill>
        </p:spPr>
      </p:sp>` : ""}
      ${bodyShapesXml}
    </p:spTree>
  </p:cSld>
</p:sld>`
            entries.push({ path: `ppt/slides/slide${sNum}.xml`, content: slideXml })
        } else {
            const topRuleXml =
                tpl.id !== "clean_classic_white"
                    ? `<p:sp>
                        <p:nvSpPr><p:cNvPr id="5" name="TopRule"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
                        <p:spPr>
                          <a:xfrm><a:off x="685800" y="1480000"/><a:ext cx="10820400" cy="36000"/></a:xfrm>
                          <a:prstGeom prst="rect"><a:avLst/></a:prstGeom>
                          <a:solidFill><a:srgbClr val="${tpl.accentHex}"/></a:solidFill>
                        </p:spPr>
                      </p:sp>`
                    : ""

            if (hasSlideImg && slideImgMeta) {
                const imgSide = slideImgMeta.side || "right"
                let boxX = 7680000
                let boxY = 1680000
                let boxW = 3826200
                let boxH = 4320000
                let txtX = 685800
                let txtY = 1680000
                let txtW = 6700000
                let txtH = 4320000
                if (imgSide === "left") {
                    boxX = 685800
                    boxY = 1680000
                    boxW = 3826200
                    boxH = 4320000
                    txtX = 4806200
                    txtY = 1680000
                    txtW = 6700000
                    txtH = 4320000
                } else if (imgSide === "top") {
                    boxX = 2596000
                    boxY = 1580000
                    boxW = 7000000
                    boxH = 2120000
                    txtX = 685800
                    txtY = 3840000
                    txtW = 10820400
                    txtH = 2240000
                } else if (imgSide === "bottom") {
                    txtX = 685800
                    txtY = 1620000
                    txtW = 10820400
                    txtH = 2240000
                    boxX = 2596000
                    boxY = 3980000
                    boxW = 7000000
                    boxH = 2100000
                }
                const aspect = Math.max(0.4, Math.min(2.4, (slideImgMeta.width || 640) / (slideImgMeta.height || 760)))
                let picW = boxW
                let picH = Math.round(boxW / aspect)
                if (picH > boxH) {
                    picH = boxH
                    picW = Math.round(boxH * aspect)
                }
                const picX = boxX + Math.round((boxW - picW) / 2)
                const picY = boxY + Math.round((boxH - picH) / 2)

                bodyShapesXml = `
                  ${topRuleXml}
                  <p:sp>
                    <p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
                    <p:spPr><a:xfrm><a:off x="685800" y="380000"/><a:ext cx="10820400" cy="980000"/></a:xfrm></p:spPr>
                    <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/><a:p><a:pPr algn="l"/><a:r><a:rPr lang="en-GB" sz="2450" b="1"><a:solidFill><a:srgbClr val="${tpl.primaryHex}"/></a:solidFill><a:latin typeface="${fontName}"/></a:rPr><a:t>${escapeXml(sl.title)}</a:t></a:r></a:p></p:txBody>
                  </p:sp>
                  <p:sp>
                    <p:nvSpPr><p:cNvPr id="3" name="ContentBody"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph idx="1"/></p:nvPr></p:nvSpPr>
                    <p:spPr><a:xfrm><a:off x="${txtX}" y="${txtY}"/><a:ext cx="${txtW}" cy="${txtH}"/></a:xfrm></p:spPr>
                    <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${buildBulletXml(sl.bullets, 1650)}</p:txBody>
                  </p:sp>
                  <p:pic>
                    <p:nvPicPr><p:cNvPr id="11" name="SlideVisual"/><p:cNvPicPr/><p:nvPr/></p:nvPicPr>
                    <p:blipFill><a:blip r:embed="rId2"/><a:stretch><a:fillRect/></a:stretch></p:blipFill>
                    <p:spPr><a:xfrm><a:off x="${picX}" y="${picY}"/><a:ext cx="${picW}" cy="${picH}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></p:spPr>
                  </p:pic>`
            } else if (isGrid && !isReferenceSlide && sl.bullets.length >= 2) {
                const mid = Math.ceil(sl.bullets.length / 2)
                const leftItems = sl.bullets.slice(0, mid)
                const rightItems = sl.bullets.slice(mid)
                bodyShapesXml = `
                  ${topRuleXml}
                  <p:sp>
                    <p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
                    <p:spPr><a:xfrm><a:off x="685800" y="380000"/><a:ext cx="10820400" cy="980000"/></a:xfrm></p:spPr>
                    <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/><a:p><a:pPr algn="l"/><a:r><a:rPr lang="en-GB" sz="2450" b="1"><a:solidFill><a:srgbClr val="${tpl.primaryHex}"/></a:solidFill><a:latin typeface="${fontName}"/></a:rPr><a:t>${escapeXml(sl.title)}</a:t></a:r></a:p></p:txBody>
                  </p:sp>
                  <p:sp>
                    <p:nvSpPr><p:cNvPr id="3" name="LeftCol"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph idx="1"/></p:nvPr></p:nvSpPr>
                    <p:spPr><a:xfrm><a:off x="685800" y="1700000"/><a:ext cx="5180000" cy="4320000"/></a:xfrm></p:spPr>
                    <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${buildBulletXml(leftItems, 1850)}</p:txBody>
                  </p:sp>
                  <p:sp>
                    <p:nvSpPr><p:cNvPr id="6" name="RightCol"/><p:cNvSpPr/></p:nvSpPr>
                    <p:spPr><a:xfrm><a:off x="6240000" y="1700000"/><a:ext cx="5260000" cy="4320000"/></a:xfrm></p:spPr>
                    <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${buildBulletXml(rightItems, 1850)}</p:txBody>
                  </p:sp>`
            } else {
                bodyShapesXml = `
                  ${topRuleXml}
                  <p:sp>
                    <p:nvSpPr><p:cNvPr id="2" name="Title"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="title"/></p:nvPr></p:nvSpPr>
                    <p:spPr><a:xfrm><a:off x="685800" y="420000"/><a:ext cx="10820400" cy="1020000"/></a:xfrm></p:spPr>
                    <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/><a:p><a:pPr algn="l"/><a:r><a:rPr lang="en-GB" sz="2500" b="1"><a:solidFill><a:srgbClr val="${tpl.primaryHex}"/></a:solidFill><a:latin typeface="${fontName}"/></a:rPr><a:t>${escapeXml(sl.title)}</a:t></a:r></a:p></p:txBody>
                  </p:sp>
                  <p:sp>
                    <p:nvSpPr><p:cNvPr id="3" name="Content"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph idx="1"/></p:nvPr></p:nvSpPr>
                    <p:spPr><a:xfrm><a:off x="685800" y="1720000"/><a:ext cx="10820400" cy="4320000"/></a:xfrm></p:spPr>
                    <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/>${buildBulletXml(sl.bullets, isReferenceSlide ? 1380 : 1950)}</p:txBody>
                  </p:sp>`
            }

            const slideXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:sld xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:bg><p:bgPr><a:solidFill><a:srgbClr val="${tpl.bgHex}"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      ${bodyShapesXml}
      <p:sp>
        <p:nvSpPr><p:cNvPr id="4" name="Footer"/><p:cNvSpPr/><p:nvPr/></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="6248400"/><a:ext cx="10820400" cy="365760"/></a:xfrm></p:spPr>
        <p:txBody><a:bodyPr/><a:lstStyle/><a:p><a:pPr algn="l"/><a:r><a:rPr lang="en-GB" sz="1100"><a:solidFill><a:srgbClr val="64748B"/></a:solidFill><a:latin typeface="${fontName}"/></a:rPr><a:t>${escapeXml(`${[meta.courseCode, formatInstitutionTitleCase(meta.institution)].filter(Boolean).join("  •  ") ? `${[meta.courseCode, formatInstitutionTitleCase(meta.institution)].filter(Boolean).join("  •  ")}  |  Slide ${sNum} of ${slides.length}` : `Slide ${sNum} of ${slides.length}`}`)}</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:sld>`
            entries.push({ path: `ppt/slides/slide${sNum}.xml`, content: slideXml })
        }

        const slideRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  ${relsList.join("\n  ")}
</Relationships>`

        const slideRelsWithNotes = slideRelsXml.replace(
            "</Relationships>",
            `  <Relationship Id="rId9" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/notesSlide" Target="../notesSlides/notesSlide${sNum}.xml"/>\n</Relationships>`
        )
        const notesText = escapeXml((sl.notes || sl.title || "").trim())
        const notesSlideXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<p:notes xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main">
  <p:cSld>
    <p:spTree>
      <p:nvGrpSpPr><p:cNvPr id="1" name=""/><p:cNvGrpSpPr/><p:nvPr/></p:nvGrpSpPr>
      <p:grpSpPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="0" cy="0"/><a:chOff x="0" y="0"/><a:chExt cx="0" cy="0"/></a:xfrm></p:grpSpPr>
      <p:sp>
        <p:nvSpPr><p:cNvPr id="2" name="NotesPlaceholder"/><p:cNvSpPr><a:spLocks noGrp="1"/></p:cNvSpPr><p:nvPr><p:ph type="body" idx="1"/></p:nvPr></p:nvSpPr>
        <p:spPr><a:xfrm><a:off x="685800" y="1143000"/><a:ext cx="5486400" cy="6858000"/></a:xfrm></p:spPr>
        <p:txBody><a:bodyPr wrap="square"/><a:lstStyle/><a:p><a:r><a:rPr lang="en-GB" sz="1200"/><a:t>${notesText}</a:t></a:r></a:p></p:txBody>
      </p:sp>
    </p:spTree>
  </p:cSld>
</p:notes>`
        const notesSlideRelsXml = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">
  <Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/slide" Target="../slides/slide${sNum}.xml"/>
</Relationships>`

        entries.push({ path: `ppt/slides/_rels/slide${sNum}.xml.rels`, content: slideRelsWithNotes })
        entries.push({ path: `ppt/notesSlides/notesSlide${sNum}.xml`, content: notesSlideXml })
        entries.push({ path: `ppt/notesSlides/_rels/notesSlide${sNum}.xml.rels`, content: notesSlideRelsXml })
    })

    const blob = buildZip(
        entries,
        "application/vnd.openxmlformats-officedocument.presentationml.presentation"
    )
    triggerDownload(blob, `${sanitizeFile(meta.courseCode || meta.assignmentTitle)}_${tpl.id}.pptx`)
}
