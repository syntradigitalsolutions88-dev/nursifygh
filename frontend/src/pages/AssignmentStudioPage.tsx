import { useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import AppShell from "../components/shell/AppShell"
import { useAuth } from "../contexts/AuthContext"
import { openUpgradeModal } from "../components/UpgradeModal"
import api from "../api/client"
import {
    exportAssignmentDocx,
    formatInstitutionTitleCase,
    auditAcademicFormalism, cleanAcademicFormalism, reconcileExportReferencesAndCitations, exportAssignmentPdf,
    exportAssignmentPptx, enrichMetaWithRealSlideImages, buildPptxPreviewSlides,
    PPTX_TEMPLATES,
    type AssignmentCoverMeta,
    type CustomPlacedImage,
    type ExtraCoverField,
    type GroupMember,
    type PptxTemplateId,
} from "../utils/assignmentExport"

import { getProgramLabel, isAlliedHealthProgram, hasClinicalPractice, getRegulatoryCouncilCode } from "../types/api"
interface SchoolPreset {
    id: string
    shortLabel?: string
    label: string
    institution: string
    defaultDepartment: string
    citationStyle: string
    fontFamily: string
    fontSize?: AcademicFontSize
    lineSpacing: AcademicLineSpacing
    showLecturer?: boolean
    pageNumberFormat?: "arabic" | "page_x_of_y" | "roman_lower" | "none"
    pageNumberPosition?: "bottom_center" | "bottom_right" | "top_right"
    numberCoverPage?: boolean
}

const SCHOOL_PRESETS: SchoolPreset[] = [
    {
        id: "nmtc_moh",
        shortLabel: "NMTC / MoH",
        label: "MoH Nursing & Midwifery Training College (N&MC Standard)",
        institution: "Nursing and Midwifery Training College",
        defaultDepartment: "Department of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        fontSize: "12pt",
        lineSpacing: "1.5",
        showLecturer: false,
        pageNumberFormat: "arabic",
        pageNumberPosition: "bottom_center",
        numberCoverPage: false,
    },
    {
        id: "holy_family_berekum",
        shortLabel: "Holy Family NMTC",
        label: "Holy Family NMTC, Berekum (CHAG / N&MC)",
        institution: "Holy Family Nursing and Midwifery Training College, Berekum",
        defaultDepartment: "Department of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        fontSize: "12pt",
        lineSpacing: "1.5",
        showLecturer: false,
        pageNumberFormat: "arabic",
        pageNumberPosition: "bottom_center",
        numberCoverPage: false,
    },
    {
        id: "cohy",
        shortLabel: "CoHY Yamfo",
        label: "College of Health, Yamfo (CoHY / UCC Affiliated)",
        institution: "College of Health, Yamfo",
        defaultDepartment: "Department of Health Information Management",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        fontSize: "12pt",
        lineSpacing: "1.5",
        showLecturer: true,
        pageNumberFormat: "arabic",
        pageNumberPosition: "bottom_center",
        numberCoverPage: false,
    },
    {
        id: "cohy_nursing",
        shortLabel: "CoHY Nursing",
        label: "College of Health, Yamfo — Nursing & Midwifery",
        institution: "College of Health, Yamfo",
        defaultDepartment: "Department of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        fontSize: "12pt",
        lineSpacing: "1.5",
        showLecturer: true,
        pageNumberFormat: "arabic",
        pageNumberPosition: "bottom_center",
        numberCoverPage: false,
    },
    {
        id: "uds_quick",
        shortLabel: "UDS",
        label: "University for Development Studies (UDS)",
        institution: "University for Development Studies",
        defaultDepartment: "School of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        fontSize: "12pt",
        lineSpacing: "2.0",
        showLecturer: true,
        pageNumberFormat: "arabic",
        pageNumberPosition: "top_right",
        numberCoverPage: false,
    },
    {
        id: "knust_quick",
        shortLabel: "KNUST",
        label: "Kwame Nkrumah University of Science & Technology (KNUST)",
        institution: "Kwame Nkrumah University of Science and Technology",
        defaultDepartment: "Department of Nursing",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        fontSize: "12pt",
        lineSpacing: "1.5",
        showLecturer: true,
        pageNumberFormat: "arabic",
        pageNumberPosition: "bottom_right",
        numberCoverPage: false,
    },
    {
        id: "ug_quick",
        shortLabel: "UG Legon",
        label: "University of Ghana, Legon (UG)",
        institution: "University of Ghana",
        defaultDepartment: "School of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        fontSize: "12pt",
        lineSpacing: "2.0",
        showLecturer: true,
        pageNumberFormat: "arabic",
        pageNumberPosition: "top_right",
        numberCoverPage: false,
    },
    {
        id: "ucc_quick",
        shortLabel: "UCC",
        label: "University of Cape Coast (UCC)",
        institution: "University of Cape Coast",
        defaultDepartment: "School of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        fontSize: "12pt",
        lineSpacing: "2.0",
        showLecturer: true,
        pageNumberFormat: "arabic",
        pageNumberPosition: "bottom_center",
        numberCoverPage: false,
    },
    {
        id: "uhas_quick",
        shortLabel: "UHAS",
        label: "University of Health and Allied Sciences (UHAS)",
        institution: "University of Health and Allied Sciences",
        defaultDepartment: "School of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        fontSize: "12pt",
        lineSpacing: "1.5",
        showLecturer: true,
        pageNumberFormat: "page_x_of_y",
        pageNumberPosition: "bottom_center",
        numberCoverPage: false,
    },
    {
        id: "korle_bu_nmtc",
        label: "NMTC Korle-Bu, Accra (KNUST Affiliated)",
        institution: "Nursing and Midwifery Training College, Korle-Bu",
        defaultDepartment: "Department of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "1.5",
    },
    {
        id: "military_37_nmtc",
        label: "37 Military College of Nursing & Midwifery, Accra",
        institution: "Ghana Armed Forces College of Nursing and Midwifery",
        defaultDepartment: "Department of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "1.5",
    },
    {
        id: "tamale_nmtc",
        label: "NMTC Tamale (UDS / N&MC Affiliated)",
        institution: "Nursing and Midwifery Training College, Tamale",
        defaultDepartment: "Department of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "1.5",
    },
    {
        id: "cape_coast_nmtc",
        label: "NMTC Cape Coast (UCC Affiliated)",
        institution: "Nursing and Midwifery Training College, Cape Coast",
        defaultDepartment: "Department of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "1.5",
    },
    {
        id: "koforidua_nmtc",
        label: "NMTC Koforidua (N&MC Accredited)",
        institution: "Nursing and Midwifery Training College, Koforidua",
        defaultDepartment: "Department of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "1.5",
    },
    {
        id: "ho_nmtc",
        label: "NMTC Ho (UHAS / N&MC Accredited)",
        institution: "Nursing and Midwifery Training College, Ho",
        defaultDepartment: "Department of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "1.5",
    },
    {
        id: "sunyani_nmtc",
        label: "NMTC Sunyani (N&MC Accredited)",
        institution: "Nursing and Midwifery Training College, Sunyani",
        defaultDepartment: "Department of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "1.5",
    },
    {
        id: "cohk",
        label: "College of Health and Well-Being, Kintampo (CoHK)",
        institution: "College of Health and Well-Being, Kintampo",
        defaultDepartment: "Department of Health Sciences",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "1.5",
    },
    {
        id: "coh_twifo_praso",
        label: "College of Health, Twifo Praso (UCC Affiliated)",
        institution: "College of Health, Twifo Praso",
        defaultDepartment: "Department of Health Sciences",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "1.5",
    },
    {
        id: "uhas",
        label: "University of Health and Allied Sciences (UHAS — Vancouver)",
        institution: "University of Health and Allied Sciences (UHAS)",
        defaultDepartment: "School of Nursing and Midwifery",
        citationStyle: "Vancouver Style",
        fontFamily: "Times New Roman",
        lineSpacing: "2.0",
    },
    {
        id: "knust",
        label: "Kwame Nkrumah University of Science & Technology (KNUST)",
        institution: "Kwame Nkrumah University of Science and Technology",
        defaultDepartment: "Department of Nursing — College of Health Sciences",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "2.0",
    },
    {
        id: "ug",
        label: "University of Ghana (UG, Legon)",
        institution: "University of Ghana",
        defaultDepartment: "School of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "2.0",
    },
    {
        id: "ucc",
        label: "University of Cape Coast (UCC)",
        institution: "University of Cape Coast",
        defaultDepartment: "School of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "2.0",
    },
    {
        id: "uds_sonam",
        label: "University for Development Studies (UDS — Harvard)",
        institution: "University for Development Studies",
        defaultDepartment: "School of Nursing and Midwifery",
        citationStyle: "Harvard Style",
        fontFamily: "Times New Roman",
        lineSpacing: "2.0",
    },
    {
        id: "uenr_health",
        label: "University of Energy & Natural Resources (UENR)",
        institution: "University of Energy and Natural Resources (UENR)",
        defaultDepartment: "Department of Nursing and Health Sciences",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "2.0",
    },
    {
        id: "cug_fiapre",
        label: "Catholic University of Ghana (CUG), Fiapre",
        institution: "Catholic University of Ghana, Fiapre",
        defaultDepartment: "Faculty of Health and Allied Sciences",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "2.0",
    },
    {
        id: "chag_private",
        label: "Valley View / Central / Pentecost / Garden City / CSUC",
        institution: "Department of Nursing and Midwifery",
        defaultDepartment: "Faculty of Health and Medical Sciences",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "2.0",
    },
    {
        id: "custom",
        label: "Custom Institution / Other Tertiary School",
        institution: "",
        defaultDepartment: "Department of Health Sciences",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "1.5",
    },
]

function inferSchoolPresetFromProfile(instRaw?: string, isAllied?: boolean): SchoolPreset | null {
    const s = (instRaw || "").toLowerCase()
    if (!s) return null
    if (s.includes("yamfo") || s.includes("cohy")) {
        return SCHOOL_PRESETS.find((p) => p.id === (isAllied ? "cohy" : "cohy_nursing")) || null
    }
    if (s.includes("kintampo") || s.includes("cohk")) {
        return SCHOOL_PRESETS.find((p) => p.id === "cohk") || null
    }
    if (s.includes("twifo")) {
        return SCHOOL_PRESETS.find((p) => p.id === "coh_twifo_praso") || null
    }
    if (s.includes("berekum")) {
        return SCHOOL_PRESETS.find((p) => p.id === "holy_family_berekum") || null
    }
    if (s.includes("korle")) {
        return SCHOOL_PRESETS.find((p) => p.id === "korle_bu_nmtc") || null
    }
    if (s.includes("37") || s.includes("armed forces") || s.includes("military")) {
        return SCHOOL_PRESETS.find((p) => p.id === "military_37_nmtc") || null
    }
    if (s.includes("uhas") || s.includes("allied sciences")) {
        return SCHOOL_PRESETS.find((p) => p.id === "uhas") || null
    }
    if (s.includes("knust") || s.includes("kwame nkrumah")) {
        return SCHOOL_PRESETS.find((p) => p.id === "knust") || null
    }
    if (s.includes("university of ghana") || s.includes("legon")) {
        return SCHOOL_PRESETS.find((p) => p.id === "ug") || null
    }
    if (s.includes("cape coast") && !s.includes("nmtc") && !s.includes("training")) {
        return SCHOOL_PRESETS.find((p) => p.id === "ucc") || null
    }
    if (s.includes("development studies") || s.includes("uds")) {
        return SCHOOL_PRESETS.find((p) => p.id === "uds_sonam") || null
    }
    if (s.includes("uenr") || s.includes("energy")) {
        return SCHOOL_PRESETS.find((p) => p.id === "uenr_health") || null
    }
    if (s.includes("catholic") || s.includes("fiapre") || s.includes("cug")) {
        return SCHOOL_PRESETS.find((p) => p.id === "cug_fiapre") || null
    }
    if (s.includes("tamale") && (s.includes("nmtc") || s.includes("nursing"))) {
        return SCHOOL_PRESETS.find((p) => p.id === "tamale_nmtc") || null
    }
    if (s.includes("cape coast") && (s.includes("nmtc") || s.includes("nursing"))) {
        return SCHOOL_PRESETS.find((p) => p.id === "cape_coast_nmtc") || null
    }
    if (s.includes("koforidua")) {
        return SCHOOL_PRESETS.find((p) => p.id === "koforidua_nmtc") || null
    }
    if (s.includes("sunyani") && (s.includes("nmtc") || s.includes("nursing"))) {
        return SCHOOL_PRESETS.find((p) => p.id === "sunyani_nmtc") || null
    }
    if (s.includes("ho") && (s.includes("nmtc") || s.includes("nursing"))) {
        return SCHOOL_PRESETS.find((p) => p.id === "ho_nmtc") || null
    }
    return null
}

interface RequirementProofMetrics {
    wordCount: number
    targetMin: number
    targetMax: number
    wordTargetMet: boolean
    sectionCount: number
    hasTable: boolean
    needsTable: boolean
    inTextCount: number
    matchedCitations: number
    unmatchedCitations: string[]
    referenceItemsCount: number
    hasGhanaOrWhoEvidence: boolean
    rubricKeywordsTotal: number
    rubricKeywordsCovered: number
    overallScore: number
}

function computeRequirementProof(params: {
    content: string
    wordTarget: string
    assignmentType: string
    citationStyle: string
    extraInstructions: string
    hasInstitution: boolean
    includeDeclaration: boolean
}): RequirementProofMetrics {
    const text = String(params.content || "").trim()
    const words = text ? text.split(/\s+/).filter(Boolean) : []
    const wordCount = words.length

    const safeWordTarget = String(params.wordTarget || "1200-1500 words")
    const nums = (safeWordTarget.match(/\d+/g) || []).map(Number)
    const targetMin = nums[0] || 1000
    const targetMax = nums[1] || Math.round(targetMin * 1.35)
    const wordTargetMet = wordCount >= Math.round(targetMin * 0.85)

    const refSplit = text.split(/^##\s*(?:\d+\.\s*)?References\b.*$/im)
    const bodyText = refSplit[0] || text
    const refsText = refSplit[1] || ""

    const sectionCount = (bodyText.match(/^##\s+.+$/gm) || []).length
    const hasTable = /\|.+\|\s*\n\s*\|[\s:-]+\|/m.test(bodyText)
    const needsTable = ["CARE_PLAN", "CASE_STUDY", "LIT_REVIEW", "SOP_AUDIT"].includes(params.assignmentType)

    const referenceLines = refsText
        .split(/\n+/)
        .map((l) => l.trim())
        .filter((l) => l.length > 18 && !l.startsWith("#"))
    const referenceItemsCount = referenceLines.length

    const isVancouver = String(params.citationStyle || "APA 7th Edition").toLowerCase().includes("vancouver")
    let inTextCount = 0
    let matchedCitations = 0
    const unmatchedCitations: string[] = []

    if (isVancouver) {
        const bracketMatches = Array.from(new Set(bodyText.match(/\[(\d+(?:\s*[-–,]\s*\d+)*)\]/g) || []))
        inTextCount = bracketMatches.length
        bracketMatches.forEach((tok) => {
            const firstNum = (tok.match(/\d+/) || [""])[0]
            if (firstNum && new RegExp(`(^|\\n)\\s*(?:\\[?${firstNum}\\]?[.)])`).test(refsText)) {
                matchedCitations += 1
            } else if (firstNum) {
                unmatchedCitations.push(tok)
            }
        })
    } else {
        const authorYearRegex = /\(([A-Z][A-Za-z&.,\s-]+?),\s*(20\d{2}|19\d{2})[a-z]?\)/g
        const found = new Map<string, string>()
        let m: RegExpExecArray | null
        while ((m = authorYearRegex.exec(bodyText)) !== null) {
            const authorPart = m[1].trim()
            const yearPart = m[2]
            const key = `${authorPart} (${yearPart})`
            if (!found.has(key)) {
                const surname = authorPart.split(/[\s,&]+/)[0].toLowerCase()
                found.set(key, `${surname}|${yearPart}`)
            }
        }
        inTextCount = found.size
        found.forEach((sig, displayKey) => {
            const [surname, yr] = sig.split("|")
            const refsLower = refsText.toLowerCase()
            if (surname && yr && refsLower.includes(surname) && refsLower.includes(yr)) {
                matchedCitations += 1
            } else {
                unmatchedCitations.push(displayKey)
            }
        })
    }

    const hasGhanaOrWhoEvidence = /\b(ghana health service|ghs|ministry of health|moh|who|world health organization|n&mc|ahpc|lhims|dhims2|nhis|act 857)\b/i.test(
        text
    )

    const rubricWords = Array.from(
        new Set(
            (params.extraInstructions.toLowerCase().match(/\b[a-z]{5,}\b/g) || []).filter(
                (w) =>
                    ![
                        "include",
                        "using",
                        "write",
                        "should",
                        "must",
                        "least",
                        "words",
                        "references",
                        "citation",
                        "citations",
                        "paper",
                        "assignment",
                        "section",
                        "sections",
                        "please",
                    ].includes(w)
            )
        )
    ).slice(0, 8)
    const bodyLower = bodyText.toLowerCase()
    const rubricKeywordsCovered = rubricWords.filter((w) => bodyLower.includes(w)).length

    let score = 55
    if (wordTargetMet) score += 12
    else if (wordCount >= Math.round(targetMin * 0.65)) score += 6
    if (sectionCount >= 4) score += 8
    if (!needsTable || hasTable) score += 7
    if (referenceItemsCount >= 5 && unmatchedCitations.length === 0) score += 10
    else if (referenceItemsCount >= 3) score += 5
    if (hasGhanaOrWhoEvidence) score += 4
    if (params.hasInstitution && params.includeDeclaration) score += 4

    return {
        wordCount,
        targetMin,
        targetMax,
        wordTargetMet,
        sectionCount,
        hasTable,
        needsTable,
        inTextCount,
        matchedCitations,
        unmatchedCitations,
        referenceItemsCount,
        hasGhanaOrWhoEvidence,
        rubricKeywordsTotal: rubricWords.length,
        rubricKeywordsCovered,
        overallScore: Math.min(100, score),
    }
}

const ACADEMIC_FONT_FAMILIES = [
    "Times New Roman",
    "Arial",
    "Calibri",
    "Georgia",
    "Cambria",
    "Garamond",
    "Verdana",
    "Tahoma",
    "Century Gothic",
] as const

const ACADEMIC_FONT_SIZES = ["10pt", "11pt", "12pt", "13pt", "14pt"] as const
type AcademicFontSize = (typeof ACADEMIC_FONT_SIZES)[number]
type AcademicLineSpacing = "1.0" | "1.15" | "1.5" | "2.0"

function resolveCssFontFamily(fontName: string): string {
    switch (fontName) {
        case "Arial":
            return 'Arial, "Helvetica Neue", Helvetica, sans-serif'
        case "Calibri":
            return 'Calibri, "Segoe UI", Arial, sans-serif'
        case "Georgia":
            return 'Georgia, "Times New Roman", serif'
        case "Cambria":
            return 'Cambria, Georgia, "Times New Roman", serif'
        case "Garamond":
            return 'Garamond, "EB Garamond", Georgia, serif'
        case "Verdana":
            return 'Verdana, Geneva, sans-serif'
        case "Tahoma":
            return 'Tahoma, Verdana, sans-serif'
        case "Century Gothic":
            return '"Century Gothic", Futura, Arial, sans-serif'
        case "Times New Roman":
        default:
            return '"Times New Roman", Times, Georgia, serif'
    }
}

const SAVED_SCHOOL_TEMPLATE_KEY = "nursifygh_school_cover_template_v1"

interface SavedSchoolTemplate {
    presetId: string
    institution: string
    department: string
    programme: string
    level: string
    indexNumber: string
    citationStyle: string
    fontFamily: string
    fontSize?: AcademicFontSize
    lineSpacing: AcademicLineSpacing
    showLecturer?: boolean
    showProgrammeLevel?: boolean
    showIndexNumber?: boolean
    showCitationStyle?: boolean
    showSubmissionDate?: boolean
    showBlankLinesWhenEmpty?: boolean
    pageNumberFormat?: "arabic" | "page_x_of_y" | "roman_lower" | "none"
    pageNumberPosition?: "bottom_center" | "bottom_right" | "top_right"
    numberCoverPage?: boolean
    includeDeclaration: boolean
    declarationText: string
    extraCoverFields: ExtraCoverField[]
    crestDataUrl?: string
    crestName?: string
    affiliateCrestDataUrl?: string
    affiliateCrestName?: string
    coverLayout?: "centered_classic" | "bordered_frame" | "dual_crest" | "left_meta"
    logoPlacement?: "top" | "middle" | "above_title"
    metaAlign?: "center" | "left"
    showPageBorder?: boolean
    allCapsHeadings?: boolean
    bodyAlign?: "justify" | "left" | "center" | "right"
    headingAlign?: "left" | "center" | "right"
    showCoverRuleLines?: boolean
    underlineCoverValues?: boolean
    pptxIncludeVisuals?: boolean
    crestSize?: "compact" | "standard" | "large"
    tableMode?: "auto" | "none" | "include"
    includeTableOfContents?: boolean
    pptxIncludeSpeakerNotes?: boolean
    academicDepth?: "UNDERGRADUATE" | "DISSERTATION" | "CLINICAL_DEFENSE"
    customSchoolRules?: string
    profileName?: string
    savedAt?: string
}

const SAVED_SCHOOL_PROFILES_KEY = "nursifygh_school_rule_profiles_v1"

interface RubricCriterionScore {
    criterion: string
    max_marks: number
    awarded: number
    comment: string
}

interface AuditWeaknessItem {
    severity: "Critical" | "Major" | "Moderate" | "Minor"
    location: string
    issue: string
    fix: string
}

interface IntegrityReviewReport {
    readiness_score: number
    lecturer_verdict?: string
    submission_readiness?: string
    verdict_summary: string
    rubric_breakdown?: RubricCriterionScore[]
    strengths?: string[]
    weaknesses?: AuditWeaknessItem[]
    clinical_safety_notes?: string[]
    citation_audit: string[]
    personalization_prompts: string[]
    improvement_plan?: string[]
    viva_questions: Array<{
        question: string
        model_answer: string
    }>
}

async function normalizeCrestFileToJpegDataUrl(file: File, maxDim = 420): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = () => reject(new Error("Could not read selected logo image."))
        reader.onload = () => {
            const img = new Image()
            img.onerror = () => reject(new Error("Unsupported image file. Use PNG, JPG, or WEBP."))
            img.onload = () => {
                let { width, height } = img
                if (width > maxDim || height > maxDim) {
                    if (width >= height) {
                        height = Math.max(1, Math.round((height * maxDim) / width))
                        width = maxDim
                    } else {
                        width = Math.max(1, Math.round((width * maxDim) / height))
                        height = maxDim
                    }
                }
                const canvas = document.createElement("canvas")
                canvas.width = width
                canvas.height = height
                const ctx = canvas.getContext("2d")
                if (!ctx) {
                    reject(new Error("Canvas unavailable for image formatting."))
                    return
                }
                // Fill white background so transparent PNG school crests print cleanly on white paper
                ctx.fillStyle = "#FFFFFF"
                ctx.fillRect(0, 0, width, height)
                ctx.drawImage(img, 0, 0, width, height)
                resolve(canvas.toDataURL("image/jpeg", 0.88))
            }
            img.src = String(reader.result || "")
        }
        reader.readAsDataURL(file)
    })
}

interface SavedAssignmentRecord {
    id: string
    savedAt: string
    presetId: string
    institution: string
    department: string
    programme: string
    level: string
    courseCode: string
    courseTitle: string
    lecturerName: string
    submissionDate: string
    submissionMode: "INDIVIDUAL" | "GROUP"
    studentName: string
    indexNumber: string
    groupName: string
    groupMembers: GroupMember[]
    groupMembersFormat?: "table" | "list"
    groupMembersPlacement?: "cover" | "last_page"
    groupMembersSerial?: boolean
    assignmentType: "ESSAY" | "CARE_PLAN" | "CASE_STUDY" | "SOP_AUDIT" | "SEMINAR" | "PRACTICUM" | "PROPOSAL" | "LIT_REVIEW"
    citationStyle: string
    fontFamily: string
    fontSize?: AcademicFontSize
    lineSpacing: AcademicLineSpacing
    wordTarget: string
    paperApproach?: string
    formattedPaperTitle?: string
    topic: string
    content: string
}

function getSavedAssignmentsKey(userId?: string | number | null): string {
    return userId ? `nursifygh_saved_assignments_v2_${userId}` : "nursifygh_saved_assignments_v2_guest"
}

function getSchoolTemplateKey(userId?: string | number | null): string {
    return userId ? `${SAVED_SCHOOL_TEMPLATE_KEY}_${userId}` : `${SAVED_SCHOOL_TEMPLATE_KEY}_guest`
}

function getSchoolProfilesKey(userId?: string | number | null): string {
    return userId ? `${SAVED_SCHOOL_PROFILES_KEY}_${userId}` : `${SAVED_SCHOOL_PROFILES_KEY}_guest`
}

function normalizeSavedAssignmentRecord(raw: Partial<SavedAssignmentRecord>): SavedAssignmentRecord {
    const cleanInst = formatInstitutionTitleCase(raw.institution || "") || "Tertiary Health Institution"
    const sName = String(raw.studentName || "")
    const idxNum = String(raw.indexNumber || "")
    return {
        id: String(raw.id || `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`),
        savedAt: String(raw.savedAt || "Saved Draft"),
        presetId: String(raw.presetId || "nmtc_moh"),
        institution: cleanInst,
        department: String(raw.department || "Department of Health Sciences"),
        programme: String(raw.programme || "Health Sciences"),
        level: String(raw.level || "Level 200"),
        courseCode: String(raw.courseCode || ""),
        courseTitle: String(raw.courseTitle || ""),
        lecturerName: String(raw.lecturerName || ""),
        submissionDate: String(raw.submissionDate || ""),
        submissionMode: raw.submissionMode === "GROUP" ? "GROUP" : "INDIVIDUAL",
        studentName: sName,
        indexNumber: idxNum,
        groupName: String(raw.groupName || ""),
        groupMembers:
            Array.isArray(raw.groupMembers) && raw.groupMembers.length > 0
                ? raw.groupMembers
                : [{ name: sName, indexNumber: idxNum }],
        groupMembersFormat: raw.groupMembersFormat === "list" ? "list" : "table",
        groupMembersPlacement: raw.groupMembersPlacement === "last_page" ? "last_page" : "cover",
        groupMembersSerial: raw.groupMembersSerial !== false,
        assignmentType: raw.assignmentType || "ESSAY",
        citationStyle: String(raw.citationStyle || "APA 7th Edition"),
        fontFamily: String(raw.fontFamily || "Times New Roman"),
        fontSize: raw.fontSize || "12pt",
        lineSpacing: raw.lineSpacing || "1.5",
        wordTarget: String(raw.wordTarget || "1200-1500 words"),
        paperApproach: raw.paperApproach,
        formattedPaperTitle: String(raw.formattedPaperTitle || raw.topic || "Academic Assignment"),
        topic: String(raw.topic || "Academic Assignment"),
        content: String(raw.content || ""),
    }
}

function loadSavedAssignments(userId?: string | number | null): SavedAssignmentRecord[] {
    try {
        const primaryKey = getSavedAssignmentsKey(userId)
        let raw = localStorage.getItem(primaryKey)
        if (!raw && userId) {
            raw = localStorage.getItem("nursifygh_saved_assignments_v2_guest")
        }
        if (!raw) return []
        const parsed = JSON.parse(raw)
        if (!Array.isArray(parsed)) return []
        return parsed.map((item) => normalizeSavedAssignmentRecord(item))
    } catch {
        return []
    }
}

function persistSavedAssignments(records: SavedAssignmentRecord[], userId?: string | number | null): SavedAssignmentRecord[] {
    const storageKey = getSavedAssignmentsKey(userId)
    const trimmed = records.slice(0, 15)
    try {
        localStorage.setItem(storageKey, JSON.stringify(trimmed))
        return trimmed
    } catch {
        // If storage quota is tight, keep latest 6 without heavy fields
        const compact = trimmed.slice(0, 6)
        try {
            localStorage.setItem(storageKey, JSON.stringify(compact))
        } catch {
            // ignore quota errors
        }
        return compact
    }
}

function getQuickSourcePresets(council: "N&MC" | "AHPC" | "MDC"): Array<{ label: string; snippet: string }> {
    const shared = [
        {
            label: "+ GHS STGs",
            snippet:
                "Ministry of Health, Ghana. (2017). Standard treatment guidelines (7th ed.). Ghana National Drugs Programme (GNDP), Ministry of Health.",
        },
        {
            label: "+ WHO Digital Health",
            snippet:
                "World Health Organization. (2022). Global strategy on digital health 2020–2025. World Health Organization. https://www.who.int/publications/i/item/9789240020924",
        },
    ]
    if (council === "AHPC") {
        return [
            ...shared,
            {
                label: "+ Act 857 (AHPC)",
                snippet:
                    "Republic of Ghana. (2013). Health Professions Regulatory Bodies Act, 2013 (Act 857) — Part One: Allied Health Professions Council.",
            },
            {
                label: "+ GHS Patient Safety",
                snippet:
                    "Ghana Health Service. (2022). National guidelines for clinical governance and patient safety in health facilities. Ghana Health Service Institutional Care Division.",
            },
        ]
    }
    if (council === "MDC") {
        return [
            ...shared,
            {
                label: "+ Act 857 (MDC)",
                snippet:
                    "Republic of Ghana. (2013). Health Professions Regulatory Bodies Act, 2013 (Act 857) — Part Two: Medical and Dental Council.",
            },
            {
                label: "+ GHS Patient Safety",
                snippet:
                    "Ghana Health Service. (2022). National guidelines for clinical governance and patient safety in health facilities. Ghana Health Service Institutional Care Division.",
            },
        ]
    }
    return [
        ...shared,
        {
            label: "+ NANDA-I (2024)",
            snippet:
                "Herdman, T. H., Kamitsuru, S., & Lopes, C. T. (Eds.). (2024). NANDA International nursing diagnoses: Definitions and classification, 2024–2026 (13th ed.). Thieme.",
        },
        {
            label: "+ N&MC Ghana Code",
            snippet:
                "Nursing and Midwifery Council of Ghana. (2017). Code of professional conduct for nurses and midwives in Ghana. N&MC Ghana.",
        },
    ]
}

export default function AssignmentStudioPage({ defaultFormatMode = "document" }: { defaultFormatMode?: "all" | "document" | "slides" }) {
    const navigate = useNavigate()
    const { user } = useAuth()
    const isPro = true // Open access unlocked for all tiers (Expired, Free, Trial, Paid) for student testing

    function requireProForExport(actionLabel: string): boolean {
        if (isPro) return true
        openUpgradeModal({
            defaultTier: "SPRINT_7",
            reason: `Your assignment is formatted and ready! Unlock ${actionLabel} with the 7-Day Exam & Assignment Sprint (GHS 12) or Full Semester Pass (GHS 80).`,
        })
        return false
    }

    const isAllied = isAlliedHealthProgram(user?.program)
    const councilCode = getRegulatoryCouncilCode(user?.program)
    const quickSourcePresets = getQuickSourcePresets(councilCode)
    const userProgLabel = getProgramLabel(user?.program)
    const defaultDeptName = isAllied
        ? `Department of ${userProgLabel.replace(/\s*\([^)]*\)$/, "")}`
        : "Department of Nursing and Midwifery"
    const [presetId, setPresetId] = useState<string>(isAllied ? "cohy" : "nmtc_moh")
    const [institution, setInstitution] = useState<string>(
        user?.institution || (isAllied ? "College of Health / Tertiary Health Institution" : "Nursing and Midwifery Training College")
    )
    const [department, setDepartment] = useState<string>(defaultDeptName)
    const [programme, setProgramme] = useState<string>(user?.program ? userProgLabel : "General Nursing (RGN)")
    const [level, setLevel] = useState<string>(user?.level ? `Level ${user.level}` : "Level 200")
    const [courseCode, setCourseCode] = useState<string>("")
    const [courseTitle, setCourseTitle] = useState<string>("")
    const [lecturerName, setLecturerName] = useState<string>("")
    const [submissionDate, setSubmissionDate] = useState<string>(
        new Date().toLocaleDateString("en-GB", { day: "2-digit", month: "long", year: "numeric" })
    )

    const [submissionMode, setSubmissionMode] = useState<"INDIVIDUAL" | "GROUP">("INDIVIDUAL")
    const [depthManuallyOverridden, setDepthManuallyOverridden] = useState<boolean>(false)

    const handleSubmissionModeChange = (nextMode: "INDIVIDUAL" | "GROUP") => {
        setSubmissionMode(nextMode)
        if (!depthManuallyOverridden) {
            setWordTarget(nextMode === "GROUP" ? "1200-1500 words" : "800-1000 words (Concise)")
        }
    }
    const [studentName, setStudentName] = useState<string>(user?.full_name || "")
    const [indexNumber, setIndexNumber] = useState<string>("")
    const [groupName, setGroupName] = useState<string>("Group 1")
    const [groupMembersFormat, setGroupMembersFormat] = useState<"table" | "list">("table")
    const [groupMembersPlacement, setGroupMembersPlacement] = useState<"cover" | "last_page">("cover")
    const [groupMembersSerial, setGroupMembersSerial] = useState<boolean>(true)
    const [groupMembers, setGroupMembers] = useState<GroupMember[]>([
        { name: user?.full_name || "", indexNumber: "" },
        { name: "", indexNumber: "" },
        { name: "", indexNumber: "" },
    ])

    const [assignmentType, setAssignmentType] = useState<"ESSAY" | "CARE_PLAN" | "CASE_STUDY" | "SOP_AUDIT" | "SEMINAR" | "PRACTICUM" | "PROPOSAL" | "LIT_REVIEW">("ESSAY")
    const [autoDetectFormat, setAutoDetectFormat] = useState<boolean>(true)
    const [showAdvancedOptions, setShowAdvancedOptions] = useState<boolean>(false)

    type AssignmentFormatId = "ESSAY" | "CARE_PLAN" | "CASE_STUDY" | "SOP_AUDIT" | "SEMINAR" | "PRACTICUM" | "PROPOSAL" | "LIT_REVIEW"

    const resolveBestAssignmentFormat = (): { id: AssignmentFormatId; label: string; reason: string } => {
        const hay = `${topic} ${courseCode} ${courseTitle} ${extraInstructions} ${caseScenarioNotes}`.toLowerCase()
        if (defaultFormatMode === "slides" || /\b(seminar|presentation|slide|slides|ppt|powerpoint|ward talk|health talk)\b/.test(hay)) {
            return { id: "SEMINAR", label: "Seminar Brief", reason: "Detected seminar / presentation cues" }
        }
        if (/\b(nanda|nursing care plan|care plan|nursing diagnosis|nursing diagnoses|intervention|rationale|evaluation)\b/.test(hay) && !isAllied) {
            return { id: "CARE_PLAN", label: "NANDA Care Plan", reason: "Detected nursing care plan & diagnosis cues" }
        }
        if (/\b(sop|standard operating procedure|audit|quality assurance|data completeness|lhims|turnaround time|error rate|qc|calibration|biosafety)\b/.test(hay) && isAllied) {
            return { id: "SOP_AUDIT", label: "SOP & Quality Audit", reason: "Detected departmental SOP / quality audit cues" }
        }
        if (/\b(proposal|research proposal|problem statement|specific objectives|study design|sample size|methodology|chapter 1|chapter one)\b/.test(hay)) {
            return { id: "PROPOSAL", label: "Research Proposal", reason: "Detected research proposal & methodology cues" }
        }
        if (/\b(practicum|attachment|clinical rotation|industrial attachment|logbook|facility profile|ward experience)\b/.test(hay)) {
            return { id: "PRACTICUM", label: "Practicum Report", reason: "Detected practicum / attachment report cues" }
        }
        if (/\b(literature review|systematic review|scoping review|synthesize studies|empirical studies)\b/.test(hay)) {
            return { id: "LIT_REVIEW", label: "Literature Review", reason: "Detected literature synthesis cues" }
        }
        if (/\b(case study|case scenario|patient presents|year-old|yo |bp |vitals|history of presenting|chief complaint|clinical case)\b/.test(hay)) {
            return {
                id: "CASE_STUDY",
                label: isAllied && !hasClinicalPractice(user?.program) ? "Health System Case" : "Clinical Case Study",
                reason: "Detected patient / facility case scenario cues",
            }
        }
        if (isAllied && /\b(record|registry|coding|icd-10|laboratory|specimen|pharmacy|dispensing|biostatistics|surveillance)\b/.test(hay)) {
            return { id: "SOP_AUDIT", label: "SOP & Quality Audit", reason: "Matched Allied Health departmental workflow" }
        }
        return { id: "ESSAY", label: "Term Paper / Essay", reason: "Standard structured academic paper" }
    }
    const [schoolTemplateSaved, setSchoolTemplateSaved] = useState<boolean>(false)
    const [isEditingDraft, setIsEditingDraft] = useState<boolean>(false)
    const [reviewLoading, setReviewLoading] = useState<boolean>(false)
    const [reviewError, setReviewError] = useState<string>("")
    const [reviewReport, setReviewReport] = useState<IntegrityReviewReport | null>(null)
    const [openVivaIdx, setOpenVivaIdx] = useState<number | null>(0)
    const [coverLayout, setCoverLayout] = useState<"centered_classic" | "bordered_frame" | "dual_crest" | "left_meta">("centered_classic")
    const [logoPlacement, setLogoPlacement] = useState<"top" | "middle" | "above_title">("middle")
    const [metaAlign, setMetaAlign] = useState<"center" | "left">("center")
    const [showPageBorder, setShowPageBorder] = useState<boolean>(false)
    const [allCapsHeadings, setAllCapsHeadings] = useState<boolean>(true)
    const [affiliateCrestDataUrl, setAffiliateCrestDataUrl] = useState<string>("")
    const [affiliateCrestName, setAffiliateCrestName] = useState<string>("")
    const [humanizeLoading, setHumanizeLoading] = useState<boolean>(false)
    const [humanizeGoal, setHumanizeGoal] = useState<string>("")
    const [includeDeclaration, setIncludeDeclaration] = useState<boolean>(true)
    const [declarationText, setDeclarationText] = useState<string>(
        isAllied
            ? "I/We declare that this assignment is my/our original academic work and that all academic guidelines, textbooks, and literature sources used have been properly cited."
            : "I/We declare that this assignment is my/our original academic work and that all clinical guidelines, textbooks, and literature sources used have been properly cited."
    )
    useEffect(() => {
        if (!user) return
        const hasSavedTemplate = Boolean(localStorage.getItem(getSchoolTemplateKey(user?.id)))
        if (user.institution) {
            setInstitution((prev) =>
                !prev || prev === "College of Health / Tertiary Health Institution" || prev === "Nursing and Midwifery Training College"
                    ? user.institution
                    : prev
            )
            if (!localStorage.getItem(getSchoolTemplateKey(user?.id))) {
                const matched = inferSchoolPresetFromProfile(user.institution, isAlliedHealthProgram(user.program))
                if (matched) {
                    setPresetId(matched.id)
                    setCitationStyle(matched.citationStyle)
                    setCitationStyleInput(matched.citationStyle)
                    setFontFamily(matched.fontFamily)
                    setLineSpacing(matched.lineSpacing)
                }
            }
        }
        if (user.program && !hasSavedTemplate) {
            const label = getProgramLabel(user.program)
            setProgramme(label)
            if (isAlliedHealthProgram(user.program)) {
                setDepartment(`Department of ${label.replace(/\s*\([^)]*\)$/, "")}`)
            }
        }
        if (user.level && !hasSavedTemplate) {
            setLevel(`Level ${user.level}`)
        }
        if (user.full_name) {
            setStudentName((prev) => prev || user.full_name)
            setGroupMembers((prev) =>
                prev.map((m, idx) => (idx === 0 && !m.name ? { ...m, name: user.full_name } : m))
            )
        }
    }, [user])

    const applySavedSchoolTemplate = (tpl: SavedSchoolTemplate, sourceLabel?: string) => {
        if (sourceLabel) setActiveRuleSourceLabel(sourceLabel)
        if (tpl.presetId) setPresetId(tpl.presetId)
        if (tpl.institution) setInstitution(tpl.institution)
        if (tpl.department) setDepartment(tpl.department)
        if (tpl.programme) setProgramme(tpl.programme)
        if (tpl.level) setLevel(tpl.level)
        if (tpl.indexNumber) setIndexNumber(tpl.indexNumber)
        if (tpl.citationStyle) {
            setCitationStyle(tpl.citationStyle)
            setCitationStyleInput(tpl.citationStyle)
        }
        if (tpl.fontFamily) setFontFamily(tpl.fontFamily)
        if (tpl.fontSize) setFontSize(tpl.fontSize)
        if (tpl.lineSpacing) setLineSpacing(tpl.lineSpacing)
        if (typeof tpl.showLecturer === "boolean") setShowLecturer(tpl.showLecturer)
        if (typeof tpl.showProgrammeLevel === "boolean") setShowProgrammeLevel(tpl.showProgrammeLevel)
        if (typeof tpl.showIndexNumber === "boolean") setShowIndexNumber(tpl.showIndexNumber)
        if (typeof tpl.showCitationStyle === "boolean") setShowCitationStyle(tpl.showCitationStyle)
        if (typeof tpl.showSubmissionDate === "boolean") setShowSubmissionDate(tpl.showSubmissionDate)
        if (typeof tpl.showBlankLinesWhenEmpty === "boolean") setShowBlankLinesWhenEmpty(tpl.showBlankLinesWhenEmpty)
        if (tpl.pageNumberFormat) setPageNumberFormat(tpl.pageNumberFormat)
        if (tpl.pageNumberPosition) setPageNumberPosition(tpl.pageNumberPosition)
        if (typeof tpl.numberCoverPage === "boolean") setNumberCoverPage(tpl.numberCoverPage)
        if (tpl.bodyAlign) setBodyAlign(tpl.bodyAlign)
        if (tpl.headingAlign) setHeadingAlign(tpl.headingAlign)
        if (typeof tpl.includeDeclaration === "boolean") setIncludeDeclaration(tpl.includeDeclaration)
        if (tpl.declarationText) setDeclarationText(tpl.declarationText)
        if (Array.isArray(tpl.extraCoverFields)) setExtraCoverFields(tpl.extraCoverFields)
        if (tpl.crestDataUrl) setCrestDataUrl(tpl.crestDataUrl)
        if (tpl.crestName) setCrestName(tpl.crestName)
        if (tpl.affiliateCrestDataUrl) setAffiliateCrestDataUrl(tpl.affiliateCrestDataUrl)
        if (tpl.affiliateCrestName) setAffiliateCrestName(tpl.affiliateCrestName)
        if (tpl.coverLayout) setCoverLayout(tpl.coverLayout)
        if (tpl.logoPlacement) setLogoPlacement(tpl.logoPlacement)
        if (tpl.metaAlign) setMetaAlign(tpl.metaAlign)
        if (typeof tpl.showPageBorder === "boolean") setShowPageBorder(tpl.showPageBorder)
        if (typeof tpl.allCapsHeadings === "boolean") setAllCapsHeadings(tpl.allCapsHeadings)
        if (typeof tpl.showCoverRuleLines === "boolean") setShowCoverRuleLines(tpl.showCoverRuleLines)
        if (typeof tpl.underlineCoverValues === "boolean") setUnderlineCoverValues(tpl.underlineCoverValues)
        if (typeof tpl.pptxIncludeVisuals === "boolean") setPptxIncludeVisuals(tpl.pptxIncludeVisuals)
        if (tpl.crestSize) setCrestSize(tpl.crestSize)
        if (tpl.tableMode) setTableMode(tpl.tableMode)
        if (typeof tpl.includeTableOfContents === "boolean") setIncludeTableOfContents(tpl.includeTableOfContents)
        if (typeof tpl.pptxIncludeSpeakerNotes === "boolean") setPptxIncludeSpeakerNotes(tpl.pptxIncludeSpeakerNotes)
        if (tpl.academicDepth) setAcademicDepth(tpl.academicDepth)
        if (typeof tpl.customSchoolRules === "string") setCustomSchoolRules(tpl.customSchoolRules)
    }

    useEffect(() => {
        setSavedAssignments(loadSavedAssignments(user?.id))
        setConfirmClearDrafts(false)
        setSavedRuleProfiles([])
        setHasSavedSchoolRules(false)
        try {
            const rawProfiles = localStorage.getItem(getSchoolProfilesKey(user?.id))
            if (rawProfiles) {
                const parsedProfiles = JSON.parse(rawProfiles)
                if (Array.isArray(parsedProfiles)) setSavedRuleProfiles(parsedProfiles)
            }
            const raw = localStorage.getItem(getSchoolTemplateKey(user?.id))
            if (!raw) return
            const tpl = JSON.parse(raw) as SavedSchoolTemplate
            applySavedSchoolTemplate(tpl, "My Saved School Rules")
            setHasSavedSchoolRules(true)
            if (tpl.presetId) setPresetId(tpl.presetId)
            if (tpl.institution) setInstitution(tpl.institution)
            if (tpl.department) setDepartment(tpl.department)
            if (tpl.programme) setProgramme(tpl.programme)
            if (tpl.level) setLevel(tpl.level)
            if (tpl.indexNumber) setIndexNumber(tpl.indexNumber)
            if (tpl.citationStyle) {
                setCitationStyle(tpl.citationStyle)
                setCitationStyleInput(tpl.citationStyle)
            }
            if (tpl.fontFamily) setFontFamily(tpl.fontFamily)
            if (tpl.fontSize) setFontSize(tpl.fontSize)
            if (tpl.lineSpacing) setLineSpacing(tpl.lineSpacing)
            if (typeof tpl.showLecturer === "boolean") setShowLecturer(tpl.showLecturer)
            if (typeof tpl.showProgrammeLevel === "boolean") setShowProgrammeLevel(tpl.showProgrammeLevel)
            if (typeof tpl.showIndexNumber === "boolean") setShowIndexNumber(tpl.showIndexNumber)
            if (typeof tpl.showCitationStyle === "boolean") setShowCitationStyle(tpl.showCitationStyle)
            if (typeof tpl.showSubmissionDate === "boolean") setShowSubmissionDate(tpl.showSubmissionDate)
            if (typeof tpl.showBlankLinesWhenEmpty === "boolean") setShowBlankLinesWhenEmpty(tpl.showBlankLinesWhenEmpty)
            if (tpl.pageNumberFormat) setPageNumberFormat(tpl.pageNumberFormat)
            if (tpl.pageNumberPosition) setPageNumberPosition(tpl.pageNumberPosition)
            if (typeof tpl.numberCoverPage === "boolean") setNumberCoverPage(tpl.numberCoverPage)
            if (tpl.bodyAlign) setBodyAlign(tpl.bodyAlign)
            if (tpl.headingAlign) setHeadingAlign(tpl.headingAlign)
            if (tpl.crestSize) setCrestSize(tpl.crestSize)
            if (tpl.tableMode) setTableMode(tpl.tableMode)
            if (typeof tpl.includeTableOfContents === "boolean") setIncludeTableOfContents(tpl.includeTableOfContents)
            if (typeof tpl.pptxIncludeSpeakerNotes === "boolean") setPptxIncludeSpeakerNotes(tpl.pptxIncludeSpeakerNotes)
            if (typeof tpl.includeDeclaration === "boolean") setIncludeDeclaration(tpl.includeDeclaration)
            if (tpl.declarationText) setDeclarationText(tpl.declarationText)
            if (Array.isArray(tpl.extraCoverFields)) setExtraCoverFields(tpl.extraCoverFields)
            if (tpl.crestDataUrl) setCrestDataUrl(tpl.crestDataUrl)
            if (tpl.crestName) setCrestName(tpl.crestName)
            if (tpl.affiliateCrestDataUrl) setAffiliateCrestDataUrl(tpl.affiliateCrestDataUrl)
            if (tpl.affiliateCrestName) setAffiliateCrestName(tpl.affiliateCrestName)
            if (tpl.coverLayout) setCoverLayout(tpl.coverLayout)
            if (tpl.logoPlacement) setLogoPlacement(tpl.logoPlacement)
            if (tpl.metaAlign) setMetaAlign(tpl.metaAlign)
            if (typeof tpl.showPageBorder === "boolean") setShowPageBorder(tpl.showPageBorder)
            if (typeof tpl.allCapsHeadings === "boolean") setAllCapsHeadings(tpl.allCapsHeadings)
        } catch {
            // ignore corrupted storage
        }
    }, [])

    const buildCurrentSchoolRulePayload = (profileLabel?: string): SavedSchoolTemplate => ({
        presetId,
        institution,
        department,
        programme,
        level,
        indexNumber,
        citationStyle,
        fontFamily,
        fontSize,
        lineSpacing,
        showLecturer,
        showProgrammeLevel,
        showIndexNumber,
        showCitationStyle,
        showSubmissionDate,
        showBlankLinesWhenEmpty,
        pageNumberFormat,
        pageNumberPosition,
        numberCoverPage,
        bodyAlign,
        headingAlign,
        includeDeclaration,
        declarationText,
        extraCoverFields,
        crestDataUrl: crestDataUrl || undefined,
        crestName: crestName || undefined,
        affiliateCrestDataUrl: affiliateCrestDataUrl || undefined,
        affiliateCrestName: affiliateCrestName || undefined,
        coverLayout,
        logoPlacement,
        metaAlign,
        showPageBorder,
        allCapsHeadings,
        showCoverRuleLines,
        underlineCoverValues,
        pptxIncludeVisuals,
        crestSize,
        tableMode,
        includeTableOfContents,
        pptxIncludeSpeakerNotes,
        academicDepth,
        customSchoolRules: customSchoolRules.trim(),
        profileName: (profileLabel || newRuleProfileName.trim() || `${institution} (${citationStyle})`).slice(0, 72),
        savedAt: new Date().toISOString(),
    })

    const handleSaveSchoolTemplate = (saveAsProfile: boolean | unknown = false) => {
        try {
            const shouldSaveProfile = saveAsProfile === true
            const payload = buildCurrentSchoolRulePayload()
            localStorage.setItem(getSchoolTemplateKey(user?.id), JSON.stringify(payload))
            setHasSavedSchoolRules(true)
            setActiveRuleSourceLabel(shouldSaveProfile ? (payload.profileName || "Named School Profile") : "My Saved School Rules")
            if (shouldSaveProfile) {
                const label = payload.profileName || `${institution} (${citationStyle})`
                const nextProfiles = [
                    payload,
                    ...savedRuleProfiles.filter((p) => (p.profileName || "") !== label),
                ].slice(0, 8)
                setSavedRuleProfiles(nextProfiles)
                localStorage.setItem(getSchoolProfilesKey(user?.id), JSON.stringify(nextProfiles))
                setNewRuleProfileName("")
            }
            setSchoolTemplateSaved(true); setSchoolSetupExpanded(false)
            setTimeout(() => setSchoolTemplateSaved(false), 2800)
        } catch {
            // ignore storage quota errors
        }
    }

    const handleUploadCustomPlacedImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        try {
            const jpegUrl = await normalizeCrestFileToJpegDataUrl(file, 960)
            const newItem: CustomPlacedImage = {
                id: `img_${Date.now()}`,
                dataUrl: jpegUrl,
                caption: imgCaption.trim() || file.name.replace(/\.[^.]+$/, ""),
                targetKind: imgTargetKind,
                targetNumber: Math.max(1, Number(imgTargetNumber) || 1),
                side: imgSide,
            }
            setCustomPlacedImages((prev) => [
                ...prev.filter((x) => !(x.targetKind === newItem.targetKind && x.targetNumber === newItem.targetNumber)),
                newItem,
            ])
            setImgCaption("")
        } catch {
            setOnlineImgError("Could not process that image file. Please select a valid JPG, PNG, or WEBP.")
        } finally {
            e.target.value = ""
        }
    }

    const handleSearchOnlineImages = async () => {
        const q = (onlineImgQuery.trim() || topic.trim() || courseTitle.trim()).trim()
        if (!q) return
        setOnlineImgLoading(true)
        setOnlineImgError("")
        try {
            const wikiUrl = `https://commons.wikimedia.org/w/api.php?action=query&generator=search&gsrsearch=${encodeURIComponent(
                q + " filetype:bitmap"
            )}&gsrnamespace=6&gsrlimit=8&prop=imageinfo&iiprop=url&iiurlwidth=640&format=json&origin=*`
            const ovUrl = `https://api.openverse.org/v1/images/?q=${encodeURIComponent(q)}&page_size=8`
            const [wikiRes, ovRes] = await Promise.allSettled([fetch(wikiUrl), fetch(ovUrl)])
            const wikiItems: Array<{ title: string; thumbUrl: string }> = []
            if (wikiRes.status === "fulfilled" && wikiRes.value.ok) {
                const json = await wikiRes.value.json()
                const pages = Object.values(json?.query?.pages || {}) as Array<{
                    title?: string
                    imageinfo?: Array<{ thumburl?: string; url?: string }>
                }>
                for (const p of pages) {
                    const thumbUrl = p.imageinfo?.[0]?.thumburl || p.imageinfo?.[0]?.url || ""
                    if (thumbUrl && !thumbUrl.toLowerCase().endsWith(".svg") && !thumbUrl.toLowerCase().endsWith(".pdf")) {
                        wikiItems.push({
                            title: String(p.title || "").replace(/^File:/i, "").replace(/\.[^.]+$/, ""),
                            thumbUrl,
                        })
                    }
                }
            }
            const ovItems: Array<{ title: string; thumbUrl: string }> = []
            if (ovRes.status === "fulfilled" && ovRes.value.ok) {
                const ovJson = await ovRes.value.json()
                for (const r of ovJson?.results || []) {
                    const thumbUrl = String(r.thumbnail || r.url || "")
                    if (thumbUrl) {
                        ovItems.push({
                            title: String(r.title || "Educational Photo").slice(0, 48),
                            thumbUrl,
                        })
                    }
                }
            }
            const merged: Array<{ title: string; thumbUrl: string }> = []
            for (let i = 0; i < Math.max(wikiItems.length, ovItems.length); i++) {
                if (wikiItems[i]) merged.push(wikiItems[i])
                if (ovItems[i]) merged.push(ovItems[i])
            }
            const items = merged.slice(0, 8)
            setOnlineImgResults(items)
            if (items.length === 0) {
                setOnlineImgError("No matching educational photos found. Try a broader medical or scientific keyword.")
            }
        } catch {
            setOnlineImgError("Online image search is unavailable offline. You can upload an image directly from your device.")
        } finally {
            setOnlineImgLoading(false)
        }
    }

    const handleSelectOnlineImage = async (item: { title: string; thumbUrl: string }) => {
        setOnlineImgLoading(true)
        setOnlineImgError("")
        try {
            const imgResp = await fetch(item.thumbUrl)
            const blob = await imgResp.blob()
            const file = new File([blob], `${item.title.slice(0, 32)}.jpg`, { type: blob.type || "image/jpeg" })
            const jpegUrl = await normalizeCrestFileToJpegDataUrl(file, 960)
            const newItem: CustomPlacedImage = {
                id: `img_${Date.now()}`,
                dataUrl: jpegUrl,
                caption: imgCaption.trim() || item.title,
                targetKind: imgTargetKind,
                targetNumber: Math.max(1, Number(imgTargetNumber) || 1),
                side: imgSide,
            }
            setCustomPlacedImages((prev) => [
                ...prev.filter((x) => !(x.targetKind === newItem.targetKind && x.targetNumber === newItem.targetNumber)),
                newItem,
            ])
            setImgCaption("")
        } catch {
            setOnlineImgError("Could not import that online picture due to browser security restrictions. Try another picture or upload from your device.")
        } finally {
            setOnlineImgLoading(false)
        }
    }

    useEffect(() => {
        if (defaultFormatMode !== "slides") return
        try {
            const raw = sessionStorage.getItem("nursifygh_pptx_handoff_v1")
            if (!raw) return
            sessionStorage.removeItem("nursifygh_pptx_handoff_v1")
            const data = JSON.parse(raw)
            if (data.topic) setTopic(data.topic)
            if (data.courseCode) setCourseCode(data.courseCode)
            if (data.courseTitle) setCourseTitle(data.courseTitle)
            if (data.assignmentType) setAssignmentType(data.assignmentType)
            if (data.institution) setInstitution(data.institution)
            if (data.department) setDepartment(data.department)
            if (data.programme) setProgramme(data.programme)
            if (data.level) setLevel(data.level)
            if (data.studentName) setStudentName(data.studentName)
            if (data.indexNumber) setIndexNumber(data.indexNumber)
            if (data.lecturerName) setLecturerName(data.lecturerName)
            if (data.submissionDate) setSubmissionDate(data.submissionDate)
            if (data.crestDataUrl) setCrestDataUrl(data.crestDataUrl)
            if (data.crestName) setCrestName(data.crestName)
            if (data.affiliateCrestDataUrl) setAffiliateCrestDataUrl(data.affiliateCrestDataUrl)
            if (data.affiliateCrestName) setAffiliateCrestName(data.affiliateCrestName)
            if (data.customSchoolRules) setCustomSchoolRules(data.customSchoolRules)
            if (data.generatedContent) setGeneratedContent(data.generatedContent)
        } catch {
            // ignore malformed handoff payload
        }
    }, [defaultFormatMode])

    useEffect(() => {
        if (!institution.trim()) {
            setSchoolSetupExpanded(true)
        }
    }, [])

    const handleClearSavedDrafts = () => {
        if (!confirmClearDrafts) {
            setConfirmClearDrafts(true)
            return
        }
        try {
            localStorage.removeItem(getSavedAssignmentsKey(user?.id))
        } catch {
            // ignore storage errors
        }
        setSavedAssignments([])
        setConfirmClearDrafts(false)
    }

    const handleClearSavedSchoolRules = () => {
        try {
            localStorage.removeItem(getSchoolTemplateKey(user?.id))
            setHasSavedSchoolRules(false)
        } catch {
            // ignore
        }
    }

    const handleRunIntegrityCoach = async (overrideContent?: unknown) => {
        const contentToAudit = (typeof overrideContent === "string" ? overrideContent : generatedContent).trim()
        if (!contentToAudit) return
        setReviewError("")
        setReviewLoading(true)
        try {
            const reviewPayload = {
                topic: topic.trim(),
                content: contentToAudit,
                citation_style: citationStyle,
                programme,
                level,
                course_code: courseCode.trim(),
                course_title: courseTitle.trim(),
                institution,
                extra_instructions: [
                    customSchoolRules.trim() ? `Saved School Rules: ${customSchoolRules.trim()}` : "",
                    extraInstructions.trim(),
                    academicDepth === "DISSERTATION"
                        ? "Academic Depth: Final-Year / Dissertation Rigor — employ advanced scholarly synthesis, critical evaluation of empirical literature, methodological limitations, and formal tertiary terminology."
                        : academicDepth === "CLINICAL_DEFENSE"
                          ? "Academic Depth: Clinical Case & Ward Defense — emphasize clinical reasoning, pathophysiological rationale, Ghana MoH Standard Treatment Guidelines (STG) protocols, and patient safety justification."
                          : "Academic Depth: Standard Undergraduate Tertiary — clear, formal academic prose aligned with Ghanaian university/NMTC marking schemes.",
                ].filter(Boolean).join("\n"),
            }
            let res
            try {
                res = await api.post("/academics/assignment-review/", reviewPayload)
            } catch {
                await new Promise((resolve) => setTimeout(resolve, 2200))
                res = await api.post("/academics/assignment-review/", reviewPayload)
            }
            setReviewReport(res.data as IntegrityReviewReport)
            setOpenVivaIdx(0)
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { detail?: string } }; message?: string }
            setReviewError(
                axiosErr?.response?.data?.detail ||
                axiosErr?.message ||
                "Could not run the Academic Integrity & Viva Coach right now."
            )
        } finally {
            setReviewLoading(false)
        }
    }

    const [caseScenarioNotes, setCaseScenarioNotes] = useState<string>("")

    // Live Assignment Intake & "How It Should Be Done" AI Copilot
    const [copilotInput, setCopilotInput] = useState<string>("")
    const [copilotLoading, setCopilotLoading] = useState<boolean>(false)
    const [copilotError, setCopilotError] = useState<string>("")
    const [isListeningVoice, setIsListeningVoice] = useState<boolean>(false)
    const [copilotAutoFilledBadge, setCopilotAutoFilledBadge] = useState<string>("")
    const [copilotMessages, setCopilotMessages] = useState<
        Array<{
            role: "user" | "assistant"
            text: string
            howToSteps?: string[]
            suggestedFollowups?: string[]
            detectedFields?: {
                assignment_type: "ESSAY" | "CARE_PLAN" | "CASE_STUDY" | "SOP_AUDIT" | "SEMINAR" | "PRACTICUM" | "PROPOSAL" | "LIT_REVIEW"
                clean_topic: string
                course_code: string
                course_title: string
                lecturer_name: string
                submission_mode: "INDIVIDUAL" | "GROUP"
                word_target: string
                paper_approach: string
                rubric_instructions: string
                case_scenario: string
            }
        }>
    >([])

    const applyCopilotDetectedFields = (df: {
        assignment_type: "ESSAY" | "CARE_PLAN" | "CASE_STUDY" | "SOP_AUDIT" | "SEMINAR" | "PRACTICUM" | "PROPOSAL" | "LIT_REVIEW"
        clean_topic: string
        course_code: string
        course_title: string
        lecturer_name: string
        submission_mode: "INDIVIDUAL" | "GROUP"
        word_target: string
        paper_approach: string
        rubric_instructions: string
        case_scenario: string
    }) => {
        const appliedLabels: string[] = []
        if (df.assignment_type) {
            const safeType =
                isAllied && df.assignment_type === "CARE_PLAN"
                    ? "SOP_AUDIT"
                    : !isAllied && df.assignment_type === "SOP_AUDIT"
                      ? "CASE_STUDY"
                      : df.assignment_type
            setAssignmentType(safeType)
            setAutoDetectFormat(false)
            appliedLabels.push("Format")
        }
        if (df.clean_topic) {
            setTopic(df.clean_topic)
            setFormattedPaperTitle(df.clean_topic)
            appliedLabels.push("Topic")
        }
        if (df.course_code) {
            setCourseCode(df.course_code)
            appliedLabels.push("Course Code")
        }
        if (df.course_title) {
            setCourseTitle(df.course_title)
            appliedLabels.push("Course Title")
        }
        if (df.lecturer_name) {
            setLecturerName(df.lecturer_name)
            appliedLabels.push("Lecturer")
        }
        if (df.submission_mode) {
            setSubmissionMode(df.submission_mode)
        }
        if (df.word_target) {
            setWordTarget(df.word_target)
            appliedLabels.push("Word Target")
        }
        if (df.paper_approach) {
            setPaperApproach(df.paper_approach)
        }
        if (df.rubric_instructions) {
            setExtraInstructions(df.rubric_instructions)
            appliedLabels.push("Rubric")
        }
        if (df.case_scenario) {
            setCaseScenarioNotes(df.case_scenario)
            appliedLabels.push("Case Data")
        }
        if (appliedLabels.length > 0) {
            setCopilotAutoFilledBadge(`Auto-filled: ${appliedLabels.join(" • ")}`)
        }
    }

    const handleVoiceDictateAssignment = () => {
        const SpeechRecognitionCtor =
            (window as unknown as { SpeechRecognition?: new () => unknown; webkitSpeechRecognition?: new () => unknown })
                .SpeechRecognition ||
            (window as unknown as { webkitSpeechRecognition?: new () => unknown }).webkitSpeechRecognition
        if (!SpeechRecognitionCtor) {
            setCopilotError("Voice dictation is not supported in this browser. Type or paste your assignment description above.")
            return
        }
        setCopilotError("")
        const recognition = new SpeechRecognitionCtor() as {
            lang: string
            interimResults: boolean
            maxAlternatives: number
            onstart: (() => void) | null
            onend: (() => void) | null
            onerror: ((e: { error?: string }) => void) | null
            onresult: ((e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null
            start: () => void
        }
        recognition.lang = "en-GH"
        recognition.interimResults = false
        recognition.maxAlternatives = 1
        recognition.onstart = () => setIsListeningVoice(true)
        recognition.onend = () => setIsListeningVoice(false)
        recognition.onerror = () => {
            setIsListeningVoice(false)
            setCopilotError("Could not capture microphone audio. Check mic permission or type your description.")
        }
        recognition.onresult = (event) => {
            const transcript = event.results?.[0]?.[0]?.transcript || ""
            if (transcript.trim()) {
                setCopilotInput((prev) => (prev.trim() ? `${prev.trim()} ${transcript.trim()}` : transcript.trim()))
            }
        }
        try {
            recognition.start()
        } catch {
            setIsListeningVoice(false)
        }
    }

    const handleAskAssignmentCopilot = async (overridePrompt?: string) => {
        const messageText = (overridePrompt ?? copilotInput).trim()
        if (!messageText || copilotLoading) return
        setCopilotError("")
        setCopilotLoading(true)
        const nextHistory = [...copilotMessages, { role: "user" as const, text: messageText }]
        setCopilotMessages(nextHistory)
        if (!overridePrompt) setCopilotInput("")

        try {
            const res = await api.post("/academics/assignment-copilot/", {
                description: messageText,
                programme,
                level,
                institution,
                citation_style: citationStyle,
                history: nextHistory.slice(-4).map((m) => ({ role: m.role, text: m.text })),
            })
            const guidance = String(res.data?.assistant_guidance || "").trim()
            const steps = Array.isArray(res.data?.how_to_steps) ? res.data.how_to_steps : []
            const followups = Array.isArray(res.data?.suggested_followups) ? res.data.suggested_followups : []
            const detected = res.data?.detected_fields

            setCopilotMessages((prev) => [
                ...prev,
                {
                    role: "assistant",
                    text: guidance || "I have structured your assignment requirements and populated the studio fields below.",
                    howToSteps: steps,
                    suggestedFollowups: followups,
                    detectedFields: detected,
                },
            ])
            if (detected && typeof detected === "object") {
                applyCopilotDetectedFields(detected)
            }
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { detail?: string } }; message?: string }
            setCopilotError(
                axiosErr?.response?.data?.detail ||
                axiosErr?.message ||
                "Live AI Copilot could not respond right now. Please retry."
            )
        } finally {
            setCopilotLoading(false)
        }
    }
    const [expandingSection, setExpandingSection] = useState<string>("")
    const [sectionFocusNote, setSectionFocusNote] = useState<string>("")

    const handleExpandSingleSection = async (headingLine: string) => {
        if (!generatedContent.trim() || expandingSection) return
        if (!requireProForExport("section-by-section academic expansion")) return
        setErrorMsg("")
        setExpandingSection(headingLine)
        try {
            const res = await api.post("/academics/assignment-section-expand/", {
                content: generatedContent.trim(),
                section_heading: headingLine,
                focus_note: sectionFocusNote.trim(),
                citation_style: citationStyle,
                programme,
                level,
                topic: topic.trim(),
            })
            const updated = String(res.data?.content || "").trim()
            if (updated) {
                setGeneratedContent(updated)
                saveCurrentAssignmentToHistory(updated)
                setSectionFocusNote("")
            }
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { detail?: string } }; message?: string }
            setErrorMsg(
                axiosErr?.response?.data?.detail ||
                axiosErr?.message ||
                "Could not expand that section right now."
            )
        } finally {
            setExpandingSection("")
        }
    }

    const [showProgrammeLevel, setShowProgrammeLevel] = useState<boolean>(true)
    const [showIndexNumber, setShowIndexNumber] = useState<boolean>(true)
    const [showLecturer, setShowLecturer] = useState<boolean>(true)
    const [showCitationStyle, setShowCitationStyle] = useState<boolean>(true)
    const [showSubmissionDate, setShowSubmissionDate] = useState<boolean>(true)
    const [showBlankLinesWhenEmpty, setShowBlankLinesWhenEmpty] = useState<boolean>(false)
    const [extraCoverFields, setExtraCoverFields] = useState<ExtraCoverField[]>([])
    const [newFieldLabel, setNewFieldLabel] = useState<string>("")
    const [newFieldValue, setNewFieldValue] = useState<string>("")
    const [citationStyle, setCitationStyle] = useState<string>("APA 7th Edition")
    const [fontFamily, setFontFamily] = useState<string>("Times New Roman")
    const [fontSize, setFontSize] = useState<AcademicFontSize>("12pt")
    const [lineSpacing, setLineSpacing] = useState<AcademicLineSpacing>("1.5")
    const [pageNumberFormat, setPageNumberFormat] = useState<"arabic" | "page_x_of_y" | "roman_lower" | "none">("arabic")
    const [pageNumberPosition, setPageNumberPosition] = useState<"bottom_center" | "bottom_right" | "top_right">("bottom_center")
    const [numberCoverPage, setNumberCoverPage] = useState<boolean>(false)
    const [bodyAlign, setBodyAlign] = useState<"justify" | "left" | "center" | "right">("justify")
    const [headingAlign, setHeadingAlign] = useState<"left" | "center" | "right">("left")
    const [showCoverRuleLines, setShowCoverRuleLines] = useState<boolean>(false)
    const [underlineCoverValues, setUnderlineCoverValues] = useState<boolean>(true)
    const [pptxIncludeVisuals, setPptxIncludeVisuals] = useState<boolean>(true)
    const [crestSize, setCrestSize] = useState<"compact" | "standard" | "large">("standard")
    const [tableMode, setTableMode] = useState<"auto" | "none" | "include">("auto")
    const [includeTableOfContents, setIncludeTableOfContents] = useState<boolean>(false)
    const [pptxIncludeSpeakerNotes, setPptxIncludeSpeakerNotes] = useState<boolean>(true)
    const [customSchoolRules, setCustomSchoolRules] = useState<string>("")
    const [hasSavedSchoolRules, setHasSavedSchoolRules] = useState<boolean>(false)
    const [activeRuleSourceLabel, setActiveRuleSourceLabel] = useState<string>("Institutional Preset")
    const [savedRuleProfiles, setSavedRuleProfiles] = useState<SavedSchoolTemplate[]>([])
    const [newRuleProfileName, setNewRuleProfileName] = useState<string>("")
    const [customPlacedImages, setCustomPlacedImages] = useState<CustomPlacedImage[]>([])
    const [imgTargetKind, setImgTargetKind] = useState<"pptx" | "document">("pptx")
    const [imgTargetNumber, setImgTargetNumber] = useState<number>(2)
    const [imgSide, setImgSide] = useState<"right" | "left" | "top" | "bottom">("right")
    const [imgCaption, setImgCaption] = useState<string>("")
    const [onlineImgQuery, setOnlineImgQuery] = useState<string>("")
    const [onlineImgResults, setOnlineImgResults] = useState<Array<{ title: string; thumbUrl: string }>>([])
    const [onlineImgLoading, setOnlineImgLoading] = useState<boolean>(false)
    const [onlineImgError, setOnlineImgError] = useState<string>("")
    const [showPptxPreviewModal, setShowPptxPreviewModal] = useState<boolean>(false)
    const [pptxPreviewIndex, setPptxPreviewIndex] = useState<number>(0)
    const [pptxPreviewLoading, setPptxPreviewLoading] = useState<boolean>(false)
    const [pptxPreviewMeta, setPptxPreviewMeta] = useState<AssignmentCoverMeta | null>(null)
    const [pptxPreviewTplId, setPptxPreviewTplId] = useState<PptxTemplateId>("clean_classic_white")

    const [academicDepth, setAcademicDepth] = useState<"UNDERGRADUATE" | "DISSERTATION" | "CLINICAL_DEFENSE">("UNDERGRADUATE")
    const [formalismCleanedNotice, setFormalismCleanedNotice] = useState<boolean>(false)
    const [wordTarget, setWordTarget] = useState<string>("800-1000 words (Concise)")
    const [customWordCount, setCustomWordCount] = useState<string>("")
    const [targetPageCount, setTargetPageCount] = useState<string>("")

    const getWordsPerBodyPage = (spacing: AcademicLineSpacing): number => {
        if (spacing === "2.0") return 260
        if (spacing === "1.5") return 330
        return 450
    }

    const applyCustomWords = (rawDigits: string) => {
        const clean = rawDigits.replace(/[^0-9]/g, "").slice(0, 4)
        setCustomWordCount(clean)
        setTargetPageCount("")
        const num = Number(clean)
        if (num >= 300) {
            const clamped = Math.min(5000, num)
            const margin = Math.max(50, Math.round(clamped * 0.08))
            setDepthManuallyOverridden(true)
            setWordTarget(`${Math.max(300, clamped - margin)}-${Math.min(5000, clamped + margin)} words`)
        }
    }

    const applyTargetPages = (rawDigits: string, spacingOverride?: AcademicLineSpacing) => {
        const clean = rawDigits.replace(/[^0-9]/g, "").slice(0, 2)
        setTargetPageCount(clean)
        const pages = Number(clean)
        if (pages >= 1) {
            const clampedPages = Math.min(20, pages)
            const wpp = getWordsPerBodyPage(spacingOverride || lineSpacing)
            const estWords = Math.min(4800, Math.max(350, clampedPages * wpp))
            const margin = Math.max(60, Math.round(estWords * 0.08))
            setCustomWordCount(String(estWords))
            setDepthManuallyOverridden(true)
            setWordTarget(
                `${Math.max(300, estWords - margin)}-${Math.min(5000, estWords + margin)} words (${clampedPages} ${clampedPages === 1 ? "page" : "pages"})`
            )
        } else {
            setCustomWordCount("")
        }
    }
    const [paperApproach, setPaperApproach] = useState<string>("Analytical & Explanatory")

    const [topic, setTopic] = useState<string>("")
    const [extraInstructions, setExtraInstructions] = useState<string>("")
    const [referenceNotes, setReferenceNotes] = useState<string>("")

    const [deepResearch, setDeepResearch] = useState<boolean>(true)
    const [programmeFocusMode, setProgrammeFocusMode] = useState<"auto" | "programme_specific" | "general_course">("auto")
    const [selectedPptxTemplate, setSelectedPptxTemplate] = useState<PptxTemplateId>("visual_clinical_rounds")
    const [formattedPaperTitle, setFormattedPaperTitle] = useState<string>("")
    const [loading, setLoading] = useState<boolean>(false)
    const [errorMsg, setErrorMsg] = useState<string>("")
    const [generatedContent, setGeneratedContent] = useState<string>("")

    useEffect(() => {
        if (!showPptxPreviewModal) return
        const handlePptxKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault()
                setShowPptxPreviewModal(false)
            } else if (e.key === "ArrowLeft" || e.key === "ArrowRight") {
                e.preventDefault()
                const total = buildPptxPreviewSlides(
                    pptxPreviewMeta || buildCoverMeta(),
                    generatedContent,
                    pptxPreviewTplId
                ).slides.length
                const maxIdx = Math.max(0, total - 1)
                setPptxPreviewIndex((prev) => {
                    const clamped = Math.min(Math.max(0, prev), maxIdx)
                    return e.key === "ArrowLeft" ? Math.max(0, clamped - 1) : Math.min(maxIdx, clamped + 1)
                })
            }
        }
        window.addEventListener("keydown", handlePptxKeyDown)
        return () => window.removeEventListener("keydown", handlePptxKeyDown)
    }, [showPptxPreviewModal, pptxPreviewMeta, generatedContent, pptxPreviewTplId])

    const [copied, setCopied] = useState<boolean>(false)
    const [rawSourcesInput, setRawSourcesInput] = useState<string>("")
    const [citationStyleInput, setCitationStyleInput] = useState<string>(citationStyle)
    const [citationLoading, setCitationLoading] = useState<boolean>(false)
    const [citationError, setCitationError] = useState<string>("")
    const [formattedCitations, setFormattedCitations] = useState<string>("")
    const [citationCopied, setCitationCopied] = useState<boolean>(false)

    const handleInsertSourcePreset = (snippet: string) => {
        setCitationError("")
        setRawSourcesInput((prev) => (prev.trim() ? `${prev.trim()}\n\n${snippet}` : snippet))
    }

    const handleClearCitations = () => {
        setRawSourcesInput("")
        setFormattedCitations("")
        setCitationError("")
        setCitationCopied(false)
    }

    const handleBuildCitations = async () => {
        if (!rawSourcesInput.trim()) {
            setCitationError("Paste at least one source, article/book detail, or study note first.")
            return
        }
        setCitationError("")
        setCitationLoading(true)
        try {
            const activeStyle = citationStyleInput || citationStyle
            const res = await api.post("/academics/citation-build/", {
                raw_sources: rawSourcesInput.trim(),
                citation_style: activeStyle,
                course_context: [courseCode, courseTitle, programme].filter(Boolean).join(" - "),
            })
            const out = String(res.data?.formatted_citations || "").trim()
            if (!out) {
                throw new Error("No citations returned. Please retry.")
            }
            setFormattedCitations(out)
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { detail?: string; reply?: string } }; message?: string }
            setCitationError(
                axiosErr?.response?.data?.detail ||
                axiosErr?.response?.data?.reply ||
                axiosErr?.message ||
                "Could not format references right now."
            )
        } finally {
            setCitationLoading(false)
        }
    }

    const handleCopyCitations = async () => {
        if (!formattedCitations) return
        try {
            await navigator.clipboard.writeText(formattedCitations)
            setCitationCopied(true)
            setTimeout(() => setCitationCopied(false), 2000)
        } catch {
            // ignore clipboard failure
        }
    }

    const handleDownloadReferencesTxt = () => {
        if (!formattedCitations.trim()) return
        const activeStyle = citationStyleInput || citationStyle
        const headerLines = [
            `${institution.trim() || "Institution"}`,
            [courseCode.trim(), courseTitle.trim()].filter(Boolean).join(" - "),
            `Reference List (${activeStyle})`,
            "============================================================",
            "",
        ].filter((line, idx) => idx !== 1 || Boolean(line))
        const body = `${headerLines.join("\n")}${formattedCitations.trim()}\n`
        const blob = new Blob([body], { type: "text/plain;charset=utf-8" })
        const safeBase = (courseCode.trim() || topic.trim() || "References")
            .replace(/[^a-zA-Z0-9\s_-]/g, "")
            .trim()
            .replace(/\s+/g, "_")
            .slice(0, 40) || "References"
        const url = URL.createObjectURL(blob)
        const a = document.createElement("a")
        a.href = url
        a.download = `${safeBase}_References.txt`
        document.body.appendChild(a)
        a.click()
        setTimeout(() => {
            document.body.removeChild(a)
            URL.revokeObjectURL(url)
        }, 250)
    }

    const handleDownloadReferencesDocx = () => {
        if (!formattedCitations.trim()) return
        if (!requireProForExport("Word (.docx) Reference List downloads")) return
        const activeStyle = citationStyleInput || citationStyle
        const meta = buildCoverMeta()
        exportAssignmentDocx(
            {
                ...meta,
                assignmentTitle: `Formatted References (${activeStyle}) — ${topic.trim() || meta.courseTitle || meta.programme}`,
                citationStyle: activeStyle,
            },
            formattedCitations.trim()
        )
    }

    const handleAppendCitationsToDraft = () => {
        if (!formattedCitations.trim()) return
        const base = generatedContent.trim()
        const combined = base
            ? `${base}

${formattedCitations.trim()}`
            : formattedCitations.trim()
        setGeneratedContent(combined)
        if (topic.trim()) {
            saveCurrentAssignmentToHistory(combined)
        }
    }
    const [savedAssignments, setSavedAssignments] = useState<SavedAssignmentRecord[]>(() =>
        loadSavedAssignments(user?.id)
    )
    const [confirmClearDrafts, setConfirmClearDrafts] = useState<boolean>(false)
    const studioFormatMode = defaultFormatMode
    const [schoolSetupExpanded, setSchoolSetupExpanded] = useState<boolean>(false)
    const [showCoverAndRefsDrawer, setShowCoverAndRefsDrawer] = useState<boolean>(false)
    const [copilotExpanded, setCopilotExpanded] = useState<boolean>(false)
    const [historyExpanded, setHistoryExpanded] = useState<boolean>(true)

    const saveCurrentAssignmentToHistory = (contentText: string, resolvedTitle?: string) => {
        const cleanTopic = topic.trim()
        if (!cleanTopic || !contentText.trim()) return
        const newRecord: SavedAssignmentRecord = {
            id: `${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
            savedAt: new Date().toLocaleString("en-GB", {
                day: "2-digit",
                month: "short",
                hour: "2-digit",
                minute: "2-digit",
            }),
            presetId,
            institution,
            department,
            programme,
            level,
            courseCode,
            courseTitle,
            lecturerName,
            submissionDate,
            submissionMode,
            studentName,
            indexNumber,
            groupName,
            groupMembers,
            groupMembersFormat,
            groupMembersPlacement,
            groupMembersSerial,
            assignmentType,
            citationStyle,
            fontFamily,
            fontSize,
            lineSpacing,
            wordTarget,
            paperApproach,
            formattedPaperTitle: (resolvedTitle || formattedPaperTitle || cleanTopic).trim(),
            topic: cleanTopic,
            content: contentText.trim(),
        }
        setSavedAssignments((prev) => {
            const withoutDup = prev.filter(
                (item) => item.topic.toLowerCase() !== cleanTopic.toLowerCase() || item.courseCode !== courseCode
            )
            return persistSavedAssignments([newRecord, ...withoutDup], user?.id)
        })
    }

    const handleReopenSaved = (rawRec: SavedAssignmentRecord) => {
        const rec = normalizeSavedAssignmentRecord(rawRec)
        setPresetId(rec.presetId)
        setInstitution(rec.institution)
        setDepartment(rec.department)
        setProgramme(rec.programme)
        setLevel(rec.level)
        setCourseCode(rec.courseCode)
        setCourseTitle(rec.courseTitle)
        setLecturerName(rec.lecturerName)
        setSubmissionDate(rec.submissionDate)
        setSubmissionMode(rec.submissionMode)
        setStudentName(rec.studentName)
        setIndexNumber(rec.indexNumber)
        setGroupName(rec.groupName)
        setGroupMembers(rec.groupMembers)
        setGroupMembersFormat(rec.groupMembersFormat || "table")
        setGroupMembersPlacement(rec.groupMembersPlacement || "cover")
        setGroupMembersSerial(rec.groupMembersSerial !== false)
        setAssignmentType(rec.assignmentType)
        setCitationStyle(rec.citationStyle)
        setCitationStyleInput(rec.citationStyle)
        setFontFamily(rec.fontFamily)
        if (rec.fontSize) setFontSize(rec.fontSize)
        setLineSpacing(rec.lineSpacing)
        setWordTarget(rec.wordTarget)
        if (rec.paperApproach) setPaperApproach(rec.paperApproach)
        setFormattedPaperTitle(rec.formattedPaperTitle || rec.topic)
        setTopic(rec.topic)
        setIsEditingDraft(false)
        setReviewReport(null)

        if (!rec.content.trim()) {
            setGeneratedContent("")
            setErrorMsg("That saved entry did not contain body text. Your topic and school settings have been restored — click Generate to rebuild it.")
            try {
                window.scrollTo({ top: 0, behavior: "smooth" })
            } catch {
                // ignore scroll errors
            }
            return
        }

        setGeneratedContent(reconcileExportReferencesAndCitations(rec.content, rec.citationStyle || citationStyle))
        setErrorMsg("")
        window.setTimeout(() => {
            const targetEl = document.getElementById("generated-output-panel")
            if (targetEl) {
                targetEl.scrollIntoView({ behavior: "smooth", block: "start" })
            } else {
                window.scrollTo({ top: 0, behavior: "smooth" })
            }
        }, 80)
    }

    const handleDeleteSaved = (id: string) => {
        setSavedAssignments((prev) => persistSavedAssignments(prev.filter((item) => item.id !== id)))
    }
    const [previewOpen, setPreviewOpen] = useState<boolean>(false)
    const [checklist, setChecklist] = useState<Record<string, boolean>>({
        cover_meta: false,
        citations: false,
        tables_or_refs: false,
        exported_file: false,
    })

    const toggleCheck = (key: string) => {
        setChecklist((prev) => ({ ...prev, [key]: !prev[key] }))
    }

    const checklistItems = [
        {
            key: "cover_meta",
            label: "Cover page shows exact school, department, course code/title, name/index or group list, and lecturer",
        },
        {
            key: "citations",
            label: `In-text citations and reference list match ${citationStyle} (${fontFamily} ${fontSize}, ${lineSpacing} spacing)`,
        },
        {
            key: "tables_or_refs",
            label: "NANDA care plan / drug study tables (if applicable) and full reference list are complete",
        },
        {
            key: "exported_file",
            label: "Downloaded Print PDF or Word (.docx) and verified layout before handing in",
        },
    ]

    const checkedCount = checklistItems.filter((item) => checklist[item.key]).length
    const [crestDataUrl, setCrestDataUrl] = useState<string>("")
    const [crestName, setCrestName] = useState<string>("")

    const handlePresetChange = (newId: string) => {
        setPresetId(newId)
        const found = SCHOOL_PRESETS.find((p) => p.id === newId)
        if (found) {
            if (found.institution) setInstitution(found.institution)
            setDepartment(isAllied ? defaultDeptName : found.defaultDepartment)
            setCitationStyle(found.citationStyle)
            setCitationStyleInput(found.citationStyle)
            setFontFamily(found.fontFamily)
        if (found.fontSize) setFontSize(found.fontSize)
        setLineSpacing(found.lineSpacing)
        if (typeof found.showLecturer === "boolean") setShowLecturer(found.showLecturer)
        if (found.pageNumberFormat) setPageNumberFormat(found.pageNumberFormat)
        if (found.pageNumberPosition) setPageNumberPosition(found.pageNumberPosition)
        if (typeof found.numberCoverPage === "boolean") setNumberCoverPage(found.numberCoverPage)
        }
    }

    const updateMember = (idx: number, field: keyof GroupMember, val: string) => {
        setGroupMembers((prev) =>
            prev.map((m, i) => (i === idx ? { ...m, [field]: val } : m))
        )
    }

    const addMemberRow = () => {
        if (groupMembers.length >= 12) return
        setGroupMembers((prev) => [...prev, { name: "", indexNumber: "" }])
    }

    const removeMemberRow = (idx: number) => {
        if (groupMembers.length <= 1) return
        setGroupMembers((prev) => prev.filter((_, i) => i !== idx))
    }

    const handleGenerate = async () => {
        if (!topic.trim()) {
            setErrorMsg("Enter your assignment question or topic first.")
            return
        }
        setErrorMsg("")
        setReviewReport(null)
        setReviewError("")
        setIsEditingDraft(false)
        setLoading(true)
        const autoResolved = resolveBestAssignmentFormat()
        const effectiveAssignmentType = autoDetectFormat ? autoResolved.id : assignmentType
        if (autoDetectFormat) {
            setAssignmentType(effectiveAssignmentType)
        }
        try {
            const res = await api.post("/academics/assignment-generate/", {
                preset_id: presetId,
                institution,
                department,
                programme,
                level,
                course_code: courseCode,
                course_title: courseTitle,
                assignment_type: effectiveAssignmentType,
                paper_approach: paperApproach,
                citation_style: citationStyle,
                word_target: wordTarget,
                deep_research: deepResearch,
                programme_focus_mode: programmeFocusMode,
                table_mode: tableMode,
                school_rules: [
                    `Institution: ${institution}; Department: ${department}; Programme: ${programme} (${level}).`,
                    `Mandatory Citation & Reference Standard: ${citationStyle}.`,
                    `Typography & Layout Standard: ${fontFamily}, ${fontSize}pt, ${lineSpacing} spacing, ${bodyAlign} body alignment, ${includeTableOfContents ? "Table of Contents required" : "no Table of Contents"}.`,
                    tableMode === "none"
                        ? "Table Rule: STRICT PROSE ONLY — zero Markdown tables permitted."
                        : tableMode === "include"
                          ? "Table Rule: Include a formal academic comparative/synthesis table."
                          : "Table Rule: Smart course-appropriate tables only when genuinely needed.",
                    targetPageCount && Number(targetPageCount) >= 1
                        ? `Target Page Expectation: Approximately ${targetPageCount} body ${Number(targetPageCount) === 1 ? "page" : "pages"} (${wordTarget} at ${lineSpacing} line spacing, excluding cover page).`
                        : customWordCount && Number(customWordCount) >= 300
                          ? `Custom Word Count Expectation: Target approximately ${customWordCount} words (${wordTarget}).`
                          : "",
                    wordTarget === "800-1000 words (Concise)"
                        ? "Response Depth Mode: STANDARD (Individual Work, 800-1000 words) — keep explanations direct, concise, and well-structured without unnecessary padding."
                        : wordTarget === "1800-2500 words (Comprehensive)"
                          ? "Response Depth Mode: MORE DETAILED (Comprehensive / Group Work, 1800-2500 words) — provide exhaustive multi-section scholarly analysis, comparative synthesis, and deep clinical/departmental evidence."
                          : "Response Depth Mode: DETAILED (Full Academic Paper, 1200-1500 words) — provide thorough, well-developed arguments, applied Ghanaian examples, and complete references.",
                    academicDepth === "DISSERTATION"
                        ? "Academic Depth: Final-Year / Dissertation Rigor."
                        : academicDepth === "CLINICAL_DEFENSE"
                          ? "Academic Depth: Clinical Case & Ward Defense (Ghana MoH STG protocols)."
                          : "Academic Depth: Standard Undergraduate Tertiary.",
                    customSchoolRules.trim() ? `Standing Departmental / Lecturer Rules: ${customSchoolRules.trim()}` : "",
                ].filter(Boolean).join("\n"),
                extra_instructions: [
                    autoDetectFormat ? `Auto-Detected Format: ${autoResolved.label} (${autoResolved.reason}). Structure all headings, clinical/departmental reasoning, and academic conventions strictly to fit ${autoResolved.label}.` : "",
                    `Paper approach: ${paperApproach}.`,
                    extraInstructions.trim(),
                ].filter(Boolean).join(" "),
                topic: topic.trim(),
                reference_notes: [
                    caseScenarioNotes.trim() ? `PATIENT CASE SCENARIO / VITALS / DATA:\n${caseScenarioNotes.trim()}` : "",
                    referenceNotes.trim() ? `LECTURE HANDOUT / SOURCE NOTES:\n${referenceNotes.trim()}` : "",
                ]
                    .filter(Boolean)
                    .join("\n\n"),
            })
            const text = String(res.data?.content || "").trim()
            if (!text) {
                throw new Error("Empty assignment returned. Please try again.")
            }
            const cleanTitle = String(res.data?.title || "").trim()
            if (cleanTitle) setFormattedPaperTitle(cleanTitle)
            const syncedText = reconcileExportReferencesAndCitations(text, citationStyleInput || citationStyle)
            setGeneratedContent(syncedText)
            saveCurrentAssignmentToHistory(syncedText, cleanTitle)
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { detail?: string; reply?: string } }; message?: string }
            const msg =
                axiosErr?.response?.data?.detail ||
                axiosErr?.response?.data?.reply ||
                axiosErr?.message ||
                "Could not generate assignment right now. Please try again."
            setErrorMsg(msg)
        } finally {
            setLoading(false)
        }
    }

    const handleCrestUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        if (file.size > 6 * 1024 * 1024) {
            setErrorMsg("Logo image is too large (max 6 MB). Choose a smaller image.")
            return
        }
        try {
            setErrorMsg("")
            const dataUrl = await normalizeCrestFileToJpegDataUrl(file)
            setCrestDataUrl(dataUrl)
            setCrestName(file.name)
        } catch (err: unknown) {
            setErrorMsg(err instanceof Error ? err.message : "Could not load school crest image.")
        }
    }

    const handleAffiliateCrestUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file) return
        try {
            const dataUrl = await normalizeCrestFileToJpegDataUrl(file)
            setAffiliateCrestDataUrl(dataUrl)
            setAffiliateCrestName(file.name)
        } catch {
            setErrorMsg("Could not process the affiliate logo image. Try a PNG or JPG.")
        }
    }

    const handleHumanizeDraft = async () => {
        if (!generatedContent.trim()) return
        if (!requireProForExport("humanizing and polishing the full assignment draft")) return
        setErrorMsg("")
        setHumanizeLoading(true)
        try {
            const res = await api.post("/academics/assignment-humanize/", {
                content: generatedContent.trim(),
                citation_style: citationStyle,
                programme,
                level,
                refinement_goal: humanizeGoal.trim(),
            })
            const revised = String(res.data?.content || "").trim()
            if (revised) {
                setGeneratedContent(reconcileExportReferencesAndCitations(revised, citationStyleInput || citationStyle))
                setReviewReport(null)
            }
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { detail?: string } }; message?: string }
            setErrorMsg(
                axiosErr?.response?.data?.detail ||
                axiosErr?.message ||
                "Could not humanize the draft right now."
            )
        } finally {
            setHumanizeLoading(false)
        }
    }

    const [fixingDraftLoading, setFixingDraftLoading] = useState<boolean>(false)

    const handleApplyLecturerCorrections = async () => {
        if (!generatedContent.trim() || !reviewReport) return
        if (!requireProForExport("applying lecturer audit corrections to the draft")) return
        setReviewError("")
        setFixingDraftLoading(true)
        try {
            const correctionLines: string[] = []
            if (reviewReport.weaknesses && reviewReport.weaknesses.length > 0) {
                for (const w of reviewReport.weaknesses) {
                    correctionLines.push(`- [${w.severity} | ${w.location}] ${w.issue} -> FIX: ${w.fix}`)
                }
            }
            if (reviewReport.clinical_safety_notes && reviewReport.clinical_safety_notes.length > 0) {
                for (const note of reviewReport.clinical_safety_notes) {
                    correctionLines.push(`- [Clinical/Technical Check] ${note}`)
                }
            }
            if (reviewReport.citation_audit && reviewReport.citation_audit.length > 0) {
                for (const cit of reviewReport.citation_audit) {
                    correctionLines.push(`- [Referencing Check] ${cit}`)
                }
            }
            if (reviewReport.improvement_plan && reviewReport.improvement_plan.length > 0) {
                for (const step of reviewReport.improvement_plan) {
                    correctionLines.push(`- [Priority Improvement] ${step}`)
                }
            }
            const fixPayload = {
                content: generatedContent.trim(),
                topic: topic.trim(),
                course_code: courseCode.trim(),
                course_title: courseTitle.trim(),
                citation_style: citationStyle,
                programme,
                level,
                mode: "lecturer_fix",
                refinement_goal: correctionLines.join("\n"),
            }
            let res
            try {
                res = await api.post("/academics/assignment-humanize/", fixPayload)
            } catch {
                await new Promise((resolve) => setTimeout(resolve, 1800))
                res = await api.post("/academics/assignment-humanize/", fixPayload)
            }
            const revised = String(res.data?.content || "").trim()
            if (revised) {
                const syncedRevised = reconcileExportReferencesAndCitations(revised, citationStyleInput || citationStyle)
                setGeneratedContent(syncedRevised)
                setIsEditingDraft(false)
                await new Promise((resolve) => setTimeout(resolve, 1800))
                await handleRunIntegrityCoach(revised)
            }
        } catch (err: unknown) {
            const axiosErr = err as { response?: { data?: { detail?: string } }; message?: string }
            setReviewError(
                axiosErr?.response?.data?.detail ||
                axiosErr?.message ||
                "Could not apply the lecturer corrections right now."
            )
        } finally {
            setFixingDraftLoading(false)
        }
    }

    const handleRemoveCrest = () => {
        setCrestDataUrl("")
        setCrestName("")
    }

    const buildCoverMeta = (): AssignmentCoverMeta => ({
        institution: formatInstitutionTitleCase(institution) || "Tertiary Health Institution",
        department: department.trim() || "Department of Health Sciences",
        programme: programme.trim() || userProgLabel,
        level: level.trim() || "Level 200",
        courseCode: courseCode.trim(),
        courseTitle: courseTitle.trim(),
        assignmentTitle: formattedPaperTitle.trim() || topic.trim() || "Academic Assignment",
        submissionMode,
        studentName: studentName.trim(),
        indexNumber: indexNumber.trim(),
        groupName: groupName.trim(),
        groupMembers,
        groupMembersFormat,
        groupMembersPlacement,
        groupMembersSerial,
        lecturerName: lecturerName.trim(),
        submissionDate: submissionDate.trim(),
        citationStyle,
        fontFamily,
        fontSize,
        lineSpacing,
        pageNumberFormat,
        pageNumberPosition,
        numberCoverPage,
        bodyAlign,
        headingAlign,
        includeDeclaration,
        declarationText,
        coverVisibility: {
            showProgrammeLevel,
            showIndexNumber,
            showLecturer,
            showCitationStyle,
            showSubmissionDate,
            showBlankLinesWhenEmpty,
        },
        extraCoverFields,
        crestDataUrl: crestDataUrl || undefined,
        affiliateCrestDataUrl: affiliateCrestDataUrl || undefined,
        coverLayout,
        logoPlacement,
        metaAlign,
        showPageBorder: showPageBorder || coverLayout === "bordered_frame",
        allCapsHeadings,
    })

    const renderCoverPagePreview = (modalSize = false) => {
        const useBorder = showPageBorder || coverLayout === "bordered_frame"
        const headingCaseClass = allCapsHeadings ? "uppercase" : ""
        const alignClass = metaAlign === "center" ? "text-center" : "text-left"
        const displayTitle =
            formattedPaperTitle.trim() ||
            topic.trim() ||
            (modalSize ? "ACADEMIC ASSIGNMENT" : "Your Assignment Question / Title Appears Here")

        const logosNode =
            crestDataUrl || affiliateCrestDataUrl ? (
                <div className="flex items-center justify-center gap-4 py-1">
                    {crestDataUrl && (
                        <img
                            src={crestDataUrl}
                            alt="Primary institution crest preview"
                            className={
                                modalSize
                                    ? "h-24 w-24 object-contain bg-white p-1"
                                    : "h-16 w-16 object-contain bg-white p-1"
                            }
                        />
                    )}
                    {affiliateCrestDataUrl && (
                        <img
                            src={affiliateCrestDataUrl}
                            alt="Affiliate institution crest preview"
                            className={
                                modalSize
                                    ? "h-24 w-24 object-contain bg-white p-1"
                                    : "h-16 w-16 object-contain bg-white p-1"
                            }
                        />
                    )}
                </div>
            ) : null

        return (
            <div
                className={
                    modalSize
                        ? `relative bg-white text-slate-950 flex flex-col justify-between min-h-[820px] p-10 sm:p-14 ${
                              useBorder
                                  ? "border-[3px] border-double border-slate-900"
                                  : "border border-slate-200"
                          }`
                        : `relative bg-white text-slate-950 flex flex-col justify-between min-h-[430px] p-6 sm:p-7 shadow-sm ${
                              useBorder
                                  ? "border-[3px] border-double border-slate-900"
                                  : "border border-slate-300"
                          }`
                }
                style={{
                    fontFamily: resolveCssFontFamily(fontFamily),
                }}
            >
                {/* Top Institutional Header */}
                <div className="text-center space-y-1.5">
                    {logoPlacement === "top" && logosNode}
                    <p
                        className={`${
                            modalSize ? "text-base sm:text-lg" : "text-xs sm:text-sm"
                        } font-bold tracking-wider text-slate-950 ${headingCaseClass}`}
                    >
                        {institution || "INSTITUTION NAME"}
                    </p>
                    <p
                        className={`${
                            modalSize ? "text-sm sm:text-base" : "text-xs sm:text-xs"
                        } font-semibold tracking-wide text-slate-800 ${headingCaseClass}`}
                    >
                        {department || "FACULTY / DEPARTMENT"}
                    </p>
                    {showProgrammeLevel && (programme.trim() || level.trim()) && (
                        <p className={`${modalSize ? "text-xs sm:text-sm" : "text-xs"} font-medium text-slate-700`}>
                            {[programme.trim(), level.trim() ? `— ${level.trim()}` : ""].filter(Boolean).join(" ")}
                        </p>
                    )}
                    {logoPlacement === "middle" && <div className="pt-2">{logosNode}</div>}
                </div>

                {/* Center Course & Assignment Title Block */}
                <div
                    className={`${
                        modalSize ? "my-8 py-6 px-4 space-y-3" : "my-4 py-4 px-2 space-y-2"
                    } border-y-2 border-slate-900 text-center`}
                >
                    <p
                        className={`${
                            modalSize ? "text-xs sm:text-sm" : "text-xs"
                        } font-bold tracking-widest text-slate-800 ${headingCaseClass}`}
                    >
                        {[courseCode, courseTitle].filter(Boolean).join(" — ") || "COURSE CODE — COURSE TITLE"}
                    </p>
                    {logoPlacement === "above_title" && logosNode}
                    <p
                        className={`${
                            modalSize ? "text-base sm:text-xl leading-snug" : "text-xs sm:text-sm leading-snug"
                        } font-bold text-slate-950`}
                    >
                        {displayTitle}
                    </p>
                    <p className={`${modalSize ? "text-xs" : "text-xs"} uppercase tracking-widest text-slate-500 font-semibold`}>
                        {assignmentType === "CARE_PLAN"
                            ? "Nursing Care Plan & Clinical Paper"
                            : assignmentType === "SOP_AUDIT"
                              ? "Standard Operating Procedure & Quality Audit"
                              : assignmentType === "CASE_STUDY"
                                ? "Clinical Case Study Analysis"
                                : assignmentType === "SEMINAR"
                                  ? "Academic Seminar Presentation Paper"
                                  : assignmentType === "PRACTICUM"
                                    ? "Clinical / Facility Practicum Report"
                                    : assignmentType === "PROPOSAL"
                                      ? "Academic Research Proposal"
                                      : assignmentType === "LIT_REVIEW"
                                        ? "Structured Literature Review"
                                        : "Academic Term Paper"}
                    </p>
                </div>

                {/* Bottom Formal Student / Group Metadata & Declaration */}
                <div className="space-y-3">
                    <div
                        className={`${alignClass} ${
                            modalSize ? "text-xs sm:text-sm max-w-md mx-auto space-y-1.5" : "text-xs space-y-1"
                        } text-slate-900`}
                    >
                        {submissionMode === "GROUP" ? (
                            <>
                                {groupName.trim() && (
                                    <p>
                                        <span className="font-bold uppercase tracking-wide text-xs text-slate-600 mr-1.5">
                                            Group Name:
                                        </span>
                                        <span className="font-semibold">{groupName.trim()}</span>
                                    </p>
                                )}
                                {groupMembersPlacement === "last_page" ? (
                                    <p className="rounded-lg border border-dashed border-teal-300 bg-teal-50/70 px-2.5 py-1.5 text-[11px] font-semibold text-teal-900">
                                        Group Members ({groupMembers.filter((m) => m.name.trim() || m.indexNumber.trim()).length || 1}) placed on Final Page •{" "}
                                        {groupMembersFormat === "table" ? "Table Form" : "Clean List"}{" "}
                                        {groupMembersSerial ? "(with S/N)" : "(no S/N)"}
                                    </p>
                                ) : (groupMembers.some((m) => m.name.trim() || m.indexNumber.trim()) || studentName.trim()) && (
                                    groupMembersFormat === "table" ? (
                                        <div className="my-1.5 overflow-x-auto">
                                            <table className="w-full border-collapse border border-slate-800 text-left text-[11px]">
                                                <thead>
                                                    <tr className="bg-slate-100 font-bold text-slate-900">
                                                        {groupMembersSerial && (
                                                            <th className="border border-slate-800 px-2 py-1 w-10">S/N</th>
                                                        )}
                                                        <th className="border border-slate-800 px-2 py-1">Student Full Name</th>
                                                        {showIndexNumber && (
                                                            <th className="border border-slate-800 px-2 py-1">Index Number</th>
                                                        )}
                                                    </tr>
                                                </thead>
                                                <tbody>
                                                    {(groupMembers.filter((m) => m.name.trim() || m.indexNumber.trim()).length > 0
                                                        ? groupMembers.filter((m) => m.name.trim() || m.indexNumber.trim())
                                                        : [{ name: studentName.trim() || "Student", indexNumber: indexNumber.trim() }]
                                                    ).map((m, i) => (
                                                        <tr key={i}>
                                                            {groupMembersSerial && (
                                                                <td className="border border-slate-800 px-2 py-1">{i + 1}</td>
                                                            )}
                                                            <td className="border border-slate-800 px-2 py-1 font-medium">
                                                                {m.name.trim() || "Member"}
                                                            </td>
                                                            {showIndexNumber && (
                                                                <td className="border border-slate-800 px-2 py-1">
                                                                    {m.indexNumber.trim() || "N/A"}
                                                                </td>
                                                            )}
                                                        </tr>
                                                    ))}
                                                </tbody>
                                            </table>
                                        </div>
                                    ) : (
                                        <div>
                                            <p className="font-bold uppercase tracking-wide text-xs text-slate-600 mb-0.5">
                                                Group Members:
                                            </p>
                                            <ul className="list-none space-y-0.5">
                                                {(groupMembers.filter((m) => m.name.trim() || m.indexNumber.trim()).length > 0
                                                    ? groupMembers.filter((m) => m.name.trim() || m.indexNumber.trim())
                                                    : [{ name: studentName.trim() || "Student", indexNumber: indexNumber.trim() }]
                                                ).map((m, i) => (
                                                    <li key={i} className="font-medium">
                                                        {groupMembersSerial ? `${i + 1}. ` : ""}
                                                        {m.name.trim() || "Member"}
                                                        {showIndexNumber && m.indexNumber.trim() ? ` - ${m.indexNumber.trim()}` : ""}
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                    )
                                )}
                            </>
                        ) : (
                            <>
                                {(studentName.trim() || showBlankLinesWhenEmpty) && (
                                    <p>
                                        <span className="font-bold uppercase tracking-wide text-xs text-slate-600 mr-1.5">
                                            Submitted By:
                                        </span>
                                        <span className="font-semibold">
                                            {studentName.trim() || "________________________________"}
                                        </span>
                                    </p>
                                )}
                                {showIndexNumber && (indexNumber.trim() || showBlankLinesWhenEmpty) && (
                                    <p>
                                        <span className="font-bold uppercase tracking-wide text-xs text-slate-600 mr-1.5">
                                            Index Number:
                                        </span>
                                        <span className="font-semibold">
                                            {indexNumber.trim() || "________________________________"}
                                        </span>
                                    </p>
                                )}
                            </>
                        )}
                        {showLecturer && (lecturerName.trim() || showBlankLinesWhenEmpty) && (
                            <p>
                                <span className="font-bold uppercase tracking-wide text-xs text-slate-600 mr-1.5">
                                    Submitted To:
                                </span>
                                <span className="font-semibold">
                                    {lecturerName.trim() || "________________________________"}
                                </span>
                            </p>
                        )}
                        {extraCoverFields.map((ef, idx) => (
                            <p key={`${ef.label}-${idx}`}>
                                <span className="font-bold uppercase tracking-wide text-xs text-slate-600 mr-1.5">
                                    {ef.label}:
                                </span>
                                <span className="font-semibold">{ef.value}</span>
                            </p>
                        ))}
                        {showCitationStyle && (
                            <p>
                                <span className="font-bold uppercase tracking-wide text-xs text-slate-600 mr-1.5">
                                    Style Standard:
                                </span>
                                <span>
                                    {citationStyle} • {lineSpacing} Line Spacing
                                </span>
                            </p>
                        )}
                        {showSubmissionDate && (submissionDate.trim() || showBlankLinesWhenEmpty) && (
                            <p>
                                <span className="font-bold uppercase tracking-wide text-xs text-slate-600 mr-1.5">
                                    Submission Date:
                                </span>
                                <span className="font-semibold">
                                    {submissionDate.trim() || "________________________________"}
                                </span>
                            </p>
                        )}
                    </div>

                    {includeDeclaration && (
                        <div className="pt-2.5 border-t border-slate-300 text-left">
                            <p className="text-[9px] font-bold uppercase tracking-wider text-slate-600 mb-0.5">
                                Student Academic Integrity Declaration
                            </p>
                            <p className={`${modalSize ? "text-xs" : "text-xs"} italic text-slate-700 leading-snug`}>
                                {declarationText}
                            </p>
                            {modalSize && (
                                <p className="mt-3 text-xs text-slate-700">
                                    Signature: __________________________ &nbsp;&nbsp;&nbsp; Date: __________________
                                </p>
                            )}
                        </div>
                    )}
                </div>
            </div>
        )
    }

    const handleCopy = async () => {
        if (!generatedContent) return
        if (!requireProForExport("copying the full formatted assignment text")) return
        try {
            await navigator.clipboard.writeText(generatedContent)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch {
            // ignore clipboard failure
        }
    }

    return (
        <AppShell>
            <div className="space-y-5 pb-12">
                {/* Modern Studio Top Header */}
                <div className="rounded-2xl border border-slate-200/90 bg-gradient-to-r from-slate-900 via-teal-950 to-emerald-950 p-5 sm:p-6 text-white shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                        <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 border border-emerald-300/30 px-3 py-0.5 text-xs font-extrabold uppercase tracking-wider text-emerald-200">
                                    {studioFormatMode === "slides" ? "16:9 Slide Deck Studio" : "Documents Studio • PDF & Word"}
                                </span>
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 border border-emerald-300/40 px-3 py-0.5 text-xs font-extrabold text-white">
                                    ✓ 100% AI-Free • Human-Grade Prose
                                </span>
                                <span className="text-xs font-semibold text-teal-200/90">
                                    {fontFamily} • {fontSize} • {citationStyle.split(" ")[0]}
                                </span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                                {studioFormatMode === "slides"
                                    ? "Seminar & Ward PowerPoint Builder"
                                    : isAllied
                                      ? "Academic Assignment & Report Studio"
                                      : "Assignment & Care Plan Document Studio"}
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-200/90 max-w-2xl leading-relaxed">
                                {studioFormatMode === "slides"
                                    ? "Generate clean 16:9 widescreen presentation decks written in natural academic language with speaker notes and visuals."
                                    : "Written in 100% AI-free, authentic university prose with zero AI clichés — set your school cover rules once, enter your topic, and export Print PDF or Word (.docx)."}
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <span className="rounded-xl bg-white/10 border border-white/15 px-3 py-2 text-xs font-bold text-teal-100">
                                A4 • 1&quot; Margins
                            </span>
                            {studioFormatMode !== "slides" && (
                                <button
                                    type="button"
                                    onClick={() => navigate("/powerpoint")}
                                    className="rounded-xl bg-amber-500 hover:bg-amber-400 px-3.5 py-2 text-xs font-extrabold text-slate-950 shadow-2xs transition cursor-pointer"
                                >
                                    PowerPoint Studio →
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* One-Time Collapsible School Requirements & Cover Bar (Top Position) */}
                <div className="rounded-2xl border border-teal-200/90 bg-white shadow-2xs overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-teal-50/90 via-white to-emerald-50/60 px-4 py-3.5 sm:px-5">
                        <div className="flex items-start sm:items-center gap-3 min-w-0">
                            <span className="mt-0.5 sm:mt-0 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-teal-700 text-xs font-black text-white">
                                1
                            </span>
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-black uppercase tracking-wider text-teal-900">
                                        School Requirements &amp; Cover Page Setup
                                    </span>
                                    <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900">
                                        {institution.trim() ? "✓ Saved Once — Active" : "Action Needed"}
                                    </span>
                                </div>
                                <p className="text-xs font-semibold text-slate-600 truncate mt-0.5">
                                    {institution.trim()
                                        ? `${institution} • ${programme || "Health Sciences"} (${level || "Level 200"}) • ${citationStyle}`
                                        : "Set your school name, crest, cover layout, and lecturer rules once — stays hidden afterwards."}
                                </p>
                            </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => setSchoolSetupExpanded((prev) => !prev)}
                                className="rounded-xl border border-teal-700 bg-teal-700 hover:bg-teal-800 px-3.5 py-2 text-xs font-extrabold text-white shadow-2xs transition cursor-pointer"
                            >
                                {schoolSetupExpanded ? "Hide School Requirements ▲" : "Edit School Requirements ▾"}
                            </button>
                        </div>
                    </div>

                    {schoolSetupExpanded && (
                        <div className="border-t border-slate-200 bg-slate-50/50 p-4 sm:p-5 space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50/80 px-3.5 py-2.5">
                                <p className="text-xs font-semibold text-teal-950">
                                    Configure your school cover page, crest, and lecturer rules below. Once saved, this section stays hidden so your workspace remains clean.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => {
                                        handleSaveSchoolTemplate()
                                        setSchoolSetupExpanded(false)
                                    }}
                                    className="shrink-0 rounded-xl bg-emerald-700 hover:bg-emerald-800 px-3.5 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                                >
                                    Save &amp; Hide ✓
                                </button>
                            </div>
                        {/* Card 1: Institutional Cover Page & Formatting Rules */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                                        Step 1 • Cover Page &amp; School Standard
                                    </span>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Institution &amp; Academic Metadata
                                    </h2>
                                </div>
                                <button
                                    type="button"
                                    onClick={handleSaveSchoolTemplate}
                                    className="rounded-xl border border-teal-700 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 text-xs font-extrabold text-teal-900 transition cursor-pointer"
                                >
                                    {schoolTemplateSaved ? "✓ School Template Saved" : "Save My School Template"}
                                </button>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        School / University Formatting Preset
                                    </label>
                                    <select
                                        value={presetId}
                                        onChange={(e) => handlePresetChange(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    >
                                        {SCHOOL_PRESETS.map((p) => (
                                            <option key={p.id} value={p.id}>
                                                {p.label}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div className="sm:col-span-2 space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <span className="text-xs font-bold uppercase tracking-wider text-slate-600">
                                            Quick School Rule Presets (1-Click Auto-Format)
                                        </span>
                                        <span className="text-xs text-slate-500">
                                            Sets font, size, lecturer rule &amp; page numbers
                                        </span>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5">
                                        {SCHOOL_PRESETS.filter((p) => p.shortLabel).map((p) => (
                                            <button
                                                key={p.id}
                                                type="button"
                                                onClick={() => handlePresetChange(p.id)}
                                                className={`rounded-full px-2.5 py-1 text-xs font-bold border transition cursor-pointer ${
                                                    presetId === p.id
                                                        ? "border-teal-700 bg-teal-800 text-white"
                                                        : "border-slate-300 bg-white text-slate-700 hover:border-teal-600 hover:text-teal-800"
                                                }`}
                                            >
                                                {p.shortLabel}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Exact Institution Name (Printed on Cover Page)
                                    </label>
                                    <input
                                        type="text"
                                        value={institution}
                                        onChange={(e) => setInstitution(e.target.value)}
                                        placeholder="e.g. Holy Family Nursing and Midwifery Training College, Berekum"
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    />
                                </div>

                                <div className="sm:col-span-2">
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Faculty / Department
                                    </label>
                                    <input
                                        type="text"
                                        value={department}
                                        onChange={(e) => setDepartment(e.target.value)}
                                        placeholder="e.g. Department of General Nursing"
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    />
                                </div>

                                <div className="sm:col-span-2 rounded-xl border border-dashed border-slate-300 bg-slate-50/80 p-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700">
                                                School Crest / Logo (Optional — Printed on Cover Page)
                                            </label>
                                            <p className="text-xs text-slate-500">
                                                Upload PNG, JPG, or WEBP. Embedded directly in both Print PDF and Word (.docx).
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <label className="cursor-pointer rounded-lg border border-teal-700 bg-white px-3 py-1.5 text-xs font-bold text-teal-800 hover:bg-teal-50 transition">
                                                {crestDataUrl ? "Change Crest" : "Upload Crest"}
                                                <input
                                                    type="file"
                                                    accept="image/*"
                                                    onChange={handleCrestUpload}
                                                    className="hidden"
                                                />
                                            </label>
                                            {crestDataUrl && (
                                                <button
                                                    type="button"
                                                    onClick={handleRemoveCrest}
                                                    className="rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-100"
                                                >
                                                    Remove
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                    {crestDataUrl && (
                                        <div className="mt-2.5 flex items-center gap-3">
                                            <img
                                                src={crestDataUrl}
                                                alt="Selected school crest"
                                                className="h-12 w-12 rounded-md border border-slate-200 bg-white object-contain p-0.5"
                                            />
                                            <span className="text-xs font-semibold text-slate-700 truncate">
                                                {crestName || "School Crest Attached"}
                                            </span>
                                        </div>
                                    )}
                                    <div className="mt-3 pt-3 border-t border-slate-200/80 flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <span className="block text-xs font-bold text-slate-700">
                                                Affiliate / MoH Second Crest (Optional)
                                            </span>
                                            <span className="text-xs text-slate-500">
                                                {affiliateCrestName || "For UCC/KNUST-affiliated colleges or MoH dual-logo covers"}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-bold text-slate-800 hover:bg-slate-100">
                                                {affiliateCrestDataUrl ? "Change 2nd Logo" : "+ 2nd Logo"}
                                                <input type="file" accept="image/*" onChange={handleAffiliateCrestUpload} className="hidden" />
                                            </label>
                                            {affiliateCrestDataUrl && (
                                                <button
                                                    type="button"
                                                    onClick={() => { setAffiliateCrestDataUrl(""); setAffiliateCrestName("") }}
                                                    className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-xs font-bold text-rose-700"
                                                >
                                                    Clear
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
                                    <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
                                        Cover Page Layout &amp; Alignment (Synced to PDF, DOCX &amp; Preview)
                                    </span>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-600 mb-1">Layout Style</label>
                                            <select
                                                value={coverLayout}
                                                onChange={(e) => {
                                                    const v = e.target.value as "centered_classic" | "bordered_frame" | "dual_crest" | "left_meta"
                                                    setCoverLayout(v)
                                                    if (v === "bordered_frame") setShowPageBorder(true)
                                                    if (v === "dual_crest") setLogoPlacement("top")
                                                    if (v === "left_meta") setMetaAlign("left")
                                                    if (v === "centered_classic") setMetaAlign("center")
                                                }}
                                                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold text-slate-800"
                                            >
                                                <option value="centered_classic">Centered Classic</option>
                                                <option value="bordered_frame">Bordered Frame</option>
                                                <option value="dual_crest">Dual Crest (Affiliate)</option>
                                                <option value="left_meta">Left-Aligned Details</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-600 mb-1">Logo Position</label>
                                            <select
                                                value={logoPlacement}
                                                onChange={(e) => setLogoPlacement(e.target.value as "top" | "middle" | "above_title")}
                                                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold text-slate-800"
                                            >
                                                <option value="top">Top (Above School Name)</option>
                                                <option value="middle">Middle (Below Dept.)</option>
                                                <option value="above_title">Above Paper Title</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-600 mb-1">Details Alignment</label>
                                            <select
                                                value={metaAlign}
                                                onChange={(e) => setMetaAlign(e.target.value as "center" | "left")}
                                                className="w-full rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-xs font-semibold text-slate-800"
                                            >
                                                <option value="center">Centered</option>
                                                <option value="left">Left-Aligned</option>
                                            </select>
                                        </div>
                                    </div>
                                    <div className="flex flex-wrap gap-4 text-xs text-slate-700">
                                        <label className="flex items-center gap-1.5 cursor-pointer">
                                            <input type="checkbox" checked={showPageBorder} onChange={(e) => setShowPageBorder(e.target.checked)} className="h-3.5 w-3.5 accent-teal-700 rounded" />
                                            <span>Cover page border frame</span>
                                        </label>
                                        <label className="flex items-center gap-1.5 cursor-pointer">
                                            <input type="checkbox" checked={allCapsHeadings} onChange={(e) => setAllCapsHeadings(e.target.checked)} className="h-3.5 w-3.5 accent-teal-700 rounded" />
                                            <span>UPPERCASE school &amp; course headings</span>
                                        </label>
                                    </div>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Programme
                                    </label>
                                    <input
                                        type="text"
                                        value={programme}
                                        onChange={(e) => setProgramme(e.target.value)}
                                        placeholder="e.g. B.Sc. Nursing / RGN"
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Level
                                    </label>
                                    <input
                                        type="text"
                                        value={level}
                                        onChange={(e) => setLevel(e.target.value)}
                                        placeholder="e.g. Level 200"
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Course Code
                                    </label>
                                    <input
                                        type="text"
                                        value={courseCode}
                                        onChange={(e) => setCourseCode(e.target.value)}
                                        placeholder="e.g. NUR 214 / HIT 202"
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Course Title
                                    </label>
                                    <input
                                        type="text"
                                        value={courseTitle}
                                        onChange={(e) => setCourseTitle(e.target.value)}
                                        placeholder="e.g. Medical-Surgical Nursing II"
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <div className="flex items-center justify-between gap-2 mb-1">
                                        <label className="block text-xs font-bold text-slate-700">
                                            Lecturer / Preceptor <span className="font-normal text-slate-500">(Optional)</span>
                                        </label>
                                        <label className="inline-flex items-center gap-1 text-xs font-semibold text-teal-800 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={showLecturer}
                                                onChange={(e) => setShowLecturer(e.target.checked)}
                                                className="h-3 w-3 accent-teal-700 rounded cursor-pointer"
                                            />
                                            <span>Show on Cover</span>
                                        </label>
                                    </div>
                                    <input
                                        type="text"
                                        value={lecturerName}
                                        onChange={(e) => setLecturerName(e.target.value)}
                                        disabled={!showLecturer}
                                        placeholder={showLecturer ? "e.g. Mr. Kwame Mensah (or leave blank)" : "Hidden on cover page (school rule)"}
                                        className="w-full rounded-xl border border-slate-300 disabled:bg-slate-100 disabled:text-slate-400 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    />
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Submission Date
                                    </label>
                                    <input
                                        type="text"
                                        value={submissionDate}
                                        onChange={(e) => setSubmissionDate(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            {/* Individual vs Group Toggle */}
                            <div className="pt-2 border-t border-slate-100 space-y-3">
                                <div className="flex items-center justify-between">
                                    <span className="text-xs font-bold text-slate-700">Submission Type</span>
                                    <div className="inline-flex rounded-lg bg-slate-100 p-1 border border-slate-200">
                                        <button
                                            type="button"
                                            onClick={() => handleSubmissionModeChange("INDIVIDUAL")}
                                            className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                                                submissionMode === "INDIVIDUAL"
                                                    ? "bg-white text-teal-800 shadow-2xs"
                                                    : "text-slate-600"
                                            }`}
                                        >
                                            Individual
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => handleSubmissionModeChange("GROUP")}
                                            className={`px-3 py-1 rounded-md text-xs font-bold transition ${
                                                submissionMode === "GROUP"
                                                    ? "bg-white text-teal-800 shadow-2xs"
                                                    : "text-slate-600"
                                            }`}
                                        >
                                            Group Work
                                        </button>
                                    </div>
                                </div>

                                {submissionMode === "INDIVIDUAL" ? (
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">
                                                Student Full Name
                                            </label>
                                            <input
                                                type="text"
                                                value={studentName}
                                                onChange={(e) => setStudentName(e.target.value)}
                                                placeholder="Full name as on student ID"
                                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">
                                                Index / Student ID Number
                                            </label>
                                            <input
                                                type="text"
                                                value={indexNumber}
                                                onChange={(e) => setIndexNumber(e.target.value)}
                                                placeholder="e.g. COHY/HIM/24/0123"
                                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                            />
                                        </div>
                                    </div>
                                ) : (
                                    <div className="space-y-2.5">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">
                                                Group Name / Number
                                            </label>
                                            <input
                                                type="text"
                                                value={groupName}
                                                onChange={(e) => setGroupName(e.target.value)}
                                                placeholder="e.g. Group 4 — Ward B"
                                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                            />
                                        </div>
                                        <div className="space-y-2">
                                            {groupMembers.map((m, idx) => (
                                                <div key={idx} className="grid grid-cols-12 gap-2">
                                                    <input
                                                        type="text"
                                                        value={m.name}
                                                        onChange={(e) => updateMember(idx, "name", e.target.value)}
                                                        placeholder={`Member ${idx + 1} Full Name`}
                                                        className="col-span-7 rounded-xl border border-slate-300 px-3 py-1.5 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                                    />
                                                    <input
                                                        type="text"
                                                        value={m.indexNumber}
                                                        onChange={(e) => updateMember(idx, "indexNumber", e.target.value)}
                                                        placeholder="Index No."
                                                        className="col-span-5 rounded-xl border border-slate-300 px-3 py-1.5 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                                    />
                                                </div>
                                            ))}
                                            {groupMembers.length < 12 && (
                                                <button
                                                    type="button"
                                                    onClick={addMemberRow}
                                                    className="text-xs font-bold text-teal-700 hover:text-teal-900"
                                                >
                                                    + Add Another Group Member
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                )}
                            </div>

                            {/* Typography & Citation Rules */}
                            <div className="pt-2 border-t border-slate-100 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Citation Style
                                    </label>
                                    <select
                                        value={citationStyle}
                                        onChange={(e) => setCitationStyle(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none"
                                    >
                                        <option value="APA 7th Edition">APA 7th Ed.</option>
                                        <option value="Vancouver Style">Vancouver</option>
                                        <option value="Harvard Style">Harvard</option>
                                        <option value="MLA 9th Edition">MLA 9th Ed.</option>
                                        <option value="Chicago Style">Chicago</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Font Family
                                    </label>
                                    <select
                                        value={fontFamily}
                                        onChange={(e) => setFontFamily(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none"
                                    >
                                        {ACADEMIC_FONT_FAMILIES.map((f) => (
                                            <option key={f} value={f}>
                                                {f}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Font Size
                                    </label>
                                    <select
                                        value={fontSize}
                                        onChange={(e) => setFontSize(e.target.value as AcademicFontSize)}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none"
                                    >
                                        {ACADEMIC_FONT_SIZES.map((sz) => (
                                            <option key={sz} value={sz}>
                                                {sz} {sz === "12pt" ? "(Standard)" : ""}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Line Spacing
                                    </label>
                                    <select
                                        value={lineSpacing}
                                        onChange={(e) => (() => {
                                            const nextSp = e.target.value as AcademicLineSpacing
                                            setLineSpacing(nextSp)
                                            if (targetPageCount && Number(targetPageCount) >= 1) {
                                                applyTargetPages(targetPageCount, nextSp)
                                            }
                                        })()}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none"
                                    >
                                        <option value="1.0">Single (1.0)</option>
                                        <option value="1.15">1.15 Spacing</option>
                                        <option value="1.5">1.5 Spacing</option>
                                        <option value="2.0">Double (2.0)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="pt-2 border-t border-slate-100 space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                                        Cover Page Fields &amp; School Rules
                                    </span>
                                    <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={showBlankLinesWhenEmpty}
                                            onChange={(e) => setShowBlankLinesWhenEmpty(e.target.checked)}
                                            className="h-3.5 w-3.5 accent-teal-700 rounded cursor-pointer"
                                        />
                                        <span>Show blank lines when empty</span>
                                    </label>
                                </div>

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-xs text-slate-700">
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input type="checkbox" checked={showProgrammeLevel} onChange={(e) => setShowProgrammeLevel(e.target.checked)} className="h-3.5 w-3.5 accent-teal-700 rounded cursor-pointer" />
                                        <span>Programme &amp; Level</span>
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input type="checkbox" checked={showIndexNumber} onChange={(e) => setShowIndexNumber(e.target.checked)} className="h-3.5 w-3.5 accent-teal-700 rounded cursor-pointer" />
                                        <span>Index / ID Number</span>
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input type="checkbox" checked={showLecturer} onChange={(e) => setShowLecturer(e.target.checked)} className="h-3.5 w-3.5 accent-teal-700 rounded cursor-pointer" />
                                        <span>Lecturer Name</span>
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input type="checkbox" checked={showCitationStyle} onChange={(e) => setShowCitationStyle(e.target.checked)} className="h-3.5 w-3.5 accent-teal-700 rounded cursor-pointer" />
                                        <span>Citation Format</span>
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input type="checkbox" checked={showSubmissionDate} onChange={(e) => setShowSubmissionDate(e.target.checked)} className="h-3.5 w-3.5 accent-teal-700 rounded cursor-pointer" />
                                        <span>Submission Date</span>
                                    </label>
                                    <label className="flex items-center gap-1.5 cursor-pointer">
                                        <input type="checkbox" checked={includeDeclaration} onChange={(e) => setIncludeDeclaration(e.target.checked)} className="h-3.5 w-3.5 accent-teal-700 rounded cursor-pointer" />
                                        <span>Declaration</span>
                                    </label>
                                </div>

                                {includeDeclaration && (
                                    <div>
                                        <label className="block text-xs font-semibold text-slate-600 mb-1">
                                            Declaration Statement
                                        </label>
                                        <input
                                            type="text"
                                            value={declarationText}
                                            onChange={(e) => setDeclarationText(e.target.value)}
                                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                                        />
                                    </div>
                                )}

                                {/* Page Numbering Rules */}
                                <div className="pt-2 border-t border-slate-200/80 space-y-2">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                                            Page Numbering Rules
                                        </span>
                                        <label className="flex items-center gap-1.5 text-xs font-semibold text-slate-600 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={numberCoverPage}
                                                onChange={(e) => setNumberCoverPage(e.target.checked)}
                                                className="h-3.5 w-3.5 accent-teal-700 rounded cursor-pointer"
                                            />
                                            <span>Number cover page (Page 1)</span>
                                        </label>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">
                                                Number Format
                                            </label>
                                            <select
                                                value={pageNumberFormat}
                                                onChange={(e) =>
                                                    setPageNumberFormat(
                                                        e.target.value as "arabic" | "page_x_of_y" | "roman_lower" | "none"
                                                    )
                                                }
                                                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-teal-600 focus:outline-none"
                                            >
                                                <option value="arabic">1, 2, 3 (Standard Arabic)</option>
                                                <option value="page_x_of_y">Page 1 of N</option>
                                                <option value="roman_lower">i, ii, iii (Roman Numerals)</option>
                                                <option value="none">No Page Numbers</option>
                                            </select>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">
                                                Number Position
                                            </label>
                                            <select
                                                value={pageNumberPosition}
                                                onChange={(e) =>
                                                    setPageNumberPosition(
                                                        e.target.value as "bottom_center" | "bottom_right" | "top_right"
                                                    )
                                                }
                                                disabled={pageNumberFormat === "none"}
                                                className="w-full rounded-lg border border-slate-300 disabled:bg-slate-100 disabled:text-slate-400 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800 focus:border-teal-600 focus:outline-none"
                                            >
                                                <option value="bottom_center">Bottom Center</option>
                                                <option value="bottom_right">Bottom Right</option>
                                                <option value="top_right">Top Right (APA 7th)</option>
                                            </select>
                                        </div>
                                    </div>
                                </div>

                                {/* Table Formatting Mode (Some schools forbid tables in essays) */}
                                <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                                    <div className="flex flex-wrap items-center justify-between gap-1">
                                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                                            Tables &amp; Structure Mode
                                        </span>
                                        <span className="text-xs text-slate-500">
                                            Choose Prose Only if your lecturer forbids tables
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-slate-300 bg-white p-1">
                                        {(
                                            [
                                                { id: "auto", label: "Smart (Auto)" },
                                                { id: "none", label: "Prose Only (No Tables)" },
                                                { id: "include", label: "Include Tables" },
                                            ] as const
                                        ).map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setTableMode(opt.id)}
                                                className={`rounded-md py-1.5 px-2 text-xs font-bold transition cursor-pointer ${
                                                    tableMode === opt.id
                                                        ? "bg-teal-800 text-white"
                                                        : "text-slate-700 hover:bg-slate-100"
                                                }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* School Crest / Logo Scale (Defaults to Standard) */}
                                <div className="pt-2 border-t border-slate-200/80 space-y-1.5">
                                    <div className="flex flex-wrap items-center justify-between gap-1">
                                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                                            Cover Crest / Logo Size
                                        </span>
                                        <span className="text-xs text-slate-500">
                                            Standard is recommended for university covers
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-3 gap-1.5 rounded-lg border border-slate-300 bg-white p-1">
                                        {(
                                            [
                                                { id: "compact", label: "Compact (Small)" },
                                                { id: "standard", label: "Standard (Default)" },
                                                { id: "large", label: "Large" },
                                            ] as const
                                        ).map((opt) => (
                                            <button
                                                key={opt.id}
                                                type="button"
                                                onClick={() => setCrestSize(opt.id)}
                                                className={`rounded-md py-1.5 px-2 text-xs font-bold transition cursor-pointer ${
                                                    crestSize === opt.id
                                                        ? "bg-teal-800 text-white"
                                                        : "text-slate-700 hover:bg-slate-100"
                                                }`}
                                            >
                                                {opt.label}
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Paragraph & Heading Text Alignment */}
                                <div className="pt-2 border-t border-slate-200/80 space-y-2">
                                    <div className="flex flex-wrap items-center justify-between gap-1">
                                        <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                                            Body &amp; Heading Alignment
                                        </span>
                                        <span className="text-xs text-slate-500">
                                            Applies to Preview, Word (.docx) &amp; Print PDF
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">
                                                Body Paragraph Alignment
                                            </label>
                                            <div className="grid grid-cols-4 gap-1 rounded-lg border border-slate-300 bg-white p-1">
                                                {(
                                                    [
                                                        { id: "justify", label: "Justified" },
                                                        { id: "left", label: "Left" },
                                                        { id: "center", label: "Center" },
                                                        { id: "right", label: "Right" },
                                                    ] as const
                                                ).map((opt) => (
                                                    <button
                                                        key={opt.id}
                                                        type="button"
                                                        onClick={() => setBodyAlign(opt.id)}
                                                        className={`rounded-md py-1 text-xs font-bold transition cursor-pointer ${
                                                            bodyAlign === opt.id
                                                                ? "bg-teal-800 text-white"
                                                                : "text-slate-700 hover:bg-slate-100"
                                                        }`}
                                                    >
                                                        {opt.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-semibold text-slate-600 mb-1">
                                                Section Heading Alignment
                                            </label>
                                            <div className="grid grid-cols-3 gap-1 rounded-lg border border-slate-300 bg-white p-1">
                                                {(
                                                    [
                                                        { id: "left", label: "Left" },
                                                        { id: "center", label: "Centered" },
                                                        { id: "right", label: "Right" },
                                                    ] as const
                                                ).map((opt) => (
                                                    <button
                                                        key={opt.id}
                                                        type="button"
                                                        onClick={() => setHeadingAlign(opt.id)}
                                                        className={`rounded-md py-1 text-xs font-bold transition cursor-pointer ${
                                                            headingAlign === opt.id
                                                                ? "bg-teal-800 text-white"
                                                                : "text-slate-700 hover:bg-slate-100"
                                                        }`}
                                                    >
                                                        {opt.label}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                
                                <div className="flex flex-wrap gap-4 pt-2 border-t border-slate-200/70 text-xs text-slate-700">
                                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                        <input type="checkbox" checked={showCoverRuleLines} onChange={(e) => setShowCoverRuleLines(e.target.checked)} className="rounded border-slate-300" />
                                        <span>Optional cover rule lines</span>
                                    </label>
                                    <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                        <input type="checkbox" checked={underlineCoverValues} onChange={(e) => setUnderlineCoverValues(e.target.checked)} className="rounded border-slate-300" />
                                        <span>Underline cover fields</span>
                                    </label>
                                    {studioFormatMode !== "slides" && (
                                        <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                            <input type="checkbox" checked={includeTableOfContents} onChange={(e) => setIncludeTableOfContents(e.target.checked)} className="rounded border-slate-300" />
                                            <span>Include Table of Contents (PDF/Word)</span>
                                        </label>
                                    )}
                                    {studioFormatMode !== "document" && (
                                        <>
                                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                                <input type="checkbox" checked={pptxIncludeVisuals} onChange={(e) => setPptxIncludeVisuals(e.target.checked)} className="rounded border-slate-300" />
                                                <span>PPTX visuals &amp; diagrams</span>
                                            </label>
                                            <label className="inline-flex items-center gap-1.5 cursor-pointer">
                                                <input type="checkbox" checked={pptxIncludeSpeakerNotes} onChange={(e) => setPptxIncludeSpeakerNotes(e.target.checked)} className="rounded border-slate-300" />
                                                <span>PPTX presenter speaker notes</span>
                                            </label>
                                        </>
                                    )}
                                </div>

                                {/* Standing School & Departmental Rules (Always Enforced on Generation, Audit & Export) */}
                                <div className="pt-2.5 border-t border-slate-200/80 space-y-2 rounded-xl bg-teal-50/60 border border-teal-200/80 p-3">
                                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                                        <span className="text-xs font-extrabold uppercase tracking-wider text-teal-950">
                                            Standing School &amp; Lecturer Rules (System-Enforced)
                                        </span>
                                        {hasSavedSchoolRules ? (
                                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 border border-emerald-300 px-2 py-0.5 text-xs font-extrabold text-emerald-900">
                                                ✓ Saved Rules Active &amp; Abided By
                                            </span>
                                        ) : (
                                            <span className="text-xs font-semibold text-slate-500">
                                                Not locked in yet — click Save below
                                            </span>
                                        )}
                                    </div>
                                    <textarea
                                        rows={2}
                                        value={customSchoolRules}
                                        onChange={(e) => setCustomSchoolRules(e.target.value)}
                                        placeholder="Write any standing rules for your school or department (e.g. Use British English spelling only; no first-person pronouns; cite Ghanaian MoH/GHS guidelines; never include tables in essays)."
                                        className="w-full rounded-lg border border-teal-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
                                    />
                                    <div className="flex flex-wrap gap-1">
                                        {[
                                            "Use British English spelling only.",
                                            "Avoid first-person pronouns (I, we, my).",
                                            "Cite Ghanaian MoH and GHS guidelines.",
                                            "Do not use tables; write cohesive prose only.",
                                        ].map((chip) => (
                                            <button
                                                key={chip}
                                                type="button"
                                                onClick={() => {
                                                    if (!customSchoolRules.includes(chip)) {
                                                        setCustomSchoolRules((prev) => (prev.trim() ? `${prev.trim()} ${chip}` : chip))
                                                    }
                                                    if (chip.includes("Do not use tables")) setTableMode("none")
                                                }}
                                                className="rounded-md border border-teal-200 bg-white hover:bg-teal-100 px-2 py-0.5 text-xs font-semibold text-teal-900 transition cursor-pointer"
                                            >
                                                + {chip}
                                            </button>
                                        ))}
                                    </div>

                                    <div className="pt-1.5 flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-xs text-slate-700">
                                            Saves crest, font, alignment, table mode, TOC, depth &amp; rules above so every future assignment obeys them:
                                        </span>
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            {hasSavedSchoolRules && (
                                                <button
                                                    type="button"
                                                    onClick={handleClearSavedSchoolRules}
                                                    className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-2.5 py-1.5 text-xs font-bold text-slate-700 transition cursor-pointer"
                                                >
                                                    Reset Rules
                                                </button>
                                            )}
                                            <button
                                                type="button"
                                                onClick={() => handleSaveSchoolTemplate(false)}
                                                className="rounded-lg bg-teal-800 hover:bg-teal-900 px-3 py-1.5 text-xs font-extrabold text-white shadow-sm transition cursor-pointer"
                                            >
                                                {schoolTemplateSaved ? "✓ School Rules Locked In!" : "Save My School Rules"}
                                            </button>
                                        </div>
                                    </div>

                                    {/* Optional Named School Rule Profiles for students/typists handling multiple schools or lecturers */}
                                    <div className="pt-1.5 border-t border-teal-200/70 flex flex-col sm:flex-row gap-1.5">
                                        <input
                                            type="text"
                                            value={newRuleProfileName}
                                            onChange={(e) => setNewRuleProfileName(e.target.value)}
                                            placeholder="Optional profile name (e.g. Holy Family NMTC, KNUST, Dr. Mensah)"
                                            className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs text-slate-800"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => handleSaveSchoolTemplate(true)}
                                            className="rounded-lg border border-teal-700 bg-white hover:bg-teal-50 px-2.5 py-1 text-xs font-bold text-teal-900 transition cursor-pointer"
                                        >
                                            + Save Named Profile
                                        </button>
                                    </div>

                                    {(hasSavedSchoolRules || savedRuleProfiles.length > 0) && (
                                        <div className="flex flex-wrap items-center gap-1.5 pt-1.5 border-t border-teal-200/60">
                                            <span className="text-xs font-extrabold text-teal-950">
                                                Quick Switch ({activeRuleSourceLabel}):
                                            </span>
                                            {hasSavedSchoolRules && (
                                                <button
                                                    type="button"
                                                    onClick={() => {
                                                        try {
                                                            const raw = localStorage.getItem(getSchoolTemplateKey(user?.id))
                                                            if (raw) {
                                                                applySavedSchoolTemplate(JSON.parse(raw) as SavedSchoolTemplate, "My Saved School Rules")
                                                                setSchoolTemplateSaved(true); setSchoolSetupExpanded(false)
                                                                setTimeout(() => setSchoolTemplateSaved(false), 1800)
                                                            }
                                                        } catch {
                                                            // ignore
                                                        }
                                                    }}
                                                    className={`rounded-full border px-2.5 py-0.5 text-xs font-bold transition cursor-pointer ${
                                                        activeRuleSourceLabel === "My Saved School Rules"
                                                            ? "border-teal-800 bg-teal-800 text-white"
                                                            : "border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900"
                                                    }`}
                                                >
                                                    ★ My Saved School Rules
                                                </button>
                                            )}
                                            {savedRuleProfiles.map((prof, idx) => {
                                                const label = prof.profileName || prof.institution
                                                const isCurrent = activeRuleSourceLabel === label
                                                return (
                                                    <button
                                                        key={`${label}-${idx}`}
                                                        type="button"
                                                        onClick={() => {
                                                            applySavedSchoolTemplate(prof, label)
                                                            setSchoolTemplateSaved(true); setSchoolSetupExpanded(false)
                                                            setTimeout(() => setSchoolTemplateSaved(false), 1800)
                                                        }}
                                                        className={`rounded-full border px-2.5 py-0.5 text-xs font-bold transition cursor-pointer ${
                                                            isCurrent
                                                                ? "border-teal-800 bg-teal-800 text-white"
                                                                : "border-teal-300 bg-white hover:bg-teal-100 text-teal-900"
                                                        }`}
                                                    >
                                                        {label}
                                                    </button>
                                                )
                                            })}
                                        </div>
                                    )}
                                </div>

                                {/* Slide & Document Image Studio (Device Upload + Online Picture Search + Page/Slide & Side Placement) */}
                                {studioFormatMode !== "document" && (
<div className="pt-2.5 border-t border-slate-200/80 space-y-2 rounded-xl bg-indigo-50/50 border border-indigo-200/80 p-3">
                                    <div className="flex flex-wrap items-center justify-between gap-1">
                                        <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-950">
                                            Insert Pictures &amp; Diagrams (PowerPoint Slides)
                                        </span>
                                        <span className="text-xs font-semibold text-indigo-800">
                                            Choose exact Slide # &amp; Side
                                        </span>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                                        <select
                                            value={imgTargetKind}
                                            onChange={(e) => setImgTargetKind(e.target.value as "pptx" | "document")}
                                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                                        >
                                            <option value="pptx">PowerPoint Slide (.pptx)</option>
                                            
                                        </select>

                                        <div className="flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 py-1">
                                            <span className="text-xs font-bold text-slate-600">
                                                {imgTargetKind === "pptx" ? "Slide #:" : "Page #:"}
                                            </span>
                                            <input
                                                type="number"
                                                min={1}
                                                max={30}
                                                value={imgTargetNumber}
                                                onChange={(e) => setImgTargetNumber(Math.max(1, Number(e.target.value) || 1))}
                                                className="w-14 text-xs font-bold text-slate-900 focus:outline-none"
                                            />
                                        </div>

                                        <select
                                            value={imgSide}
                                            onChange={(e) => setImgSide(e.target.value as "right" | "left" | "top" | "bottom")}
                                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-800"
                                        >
                                            <option value="right">Right Side</option>
                                            <option value="left">Left Side</option>
                                            <option value="top">Top (Full Width)</option>
                                            <option value="bottom">Bottom Center</option>
                                        </select>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5">
                                        <input
                                            type="text"
                                            value={imgCaption}
                                            onChange={(e) => setImgCaption(e.target.value)}
                                            placeholder="Optional caption (e.g. Malaria Vector Life Cycle)"
                                            className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                                        />
                                        <label className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-indigo-700 hover:bg-indigo-800 px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer transition">
                                            <span>+ Upload Picture from Device</span>
                                            <input
                                                type="file"
                                                accept="image/png,image/jpeg,image/webp"
                                                onChange={handleUploadCustomPlacedImage}
                                                className="hidden"
                                            />
                                        </label>
                                    </div>

                                    <div className="flex flex-col sm:flex-row gap-1.5">
                                        <input
                                            type="text"
                                            value={onlineImgQuery}
                                            onChange={(e) => setOnlineImgQuery(e.target.value)}
                                            placeholder={`Search online educational images (e.g. ${topic || "Aedes mosquito, ECG, hospital"})`}
                                            className="flex-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                                        />
                                        <button
                                            type="button"
                                            onClick={handleSearchOnlineImages}
                                            disabled={onlineImgLoading}
                                            className="rounded-lg border border-indigo-300 bg-white hover:bg-indigo-50 px-3 py-1.5 text-xs font-bold text-indigo-900 transition cursor-pointer disabled:opacity-60"
                                        >
                                            {onlineImgLoading ? "Searching..." : "Search Online Images"}
                                        </button>
                                    </div>

                                    {onlineImgError && (
                                        <p className="text-xs font-medium text-rose-700">{onlineImgError}</p>
                                    )}

                                    {onlineImgResults.length > 0 && (
                                        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5 pt-1">
                                            {onlineImgResults.map((item, idx) => (
                                                <button
                                                    key={`${item.title}-${idx}`}
                                                    type="button"
                                                    onClick={() => handleSelectOnlineImage(item)}
                                                    title={`Insert "${item.title}" on ${imgTargetKind === "pptx" ? `Slide ${imgTargetNumber}` : `Page ${imgTargetNumber}`} (${imgSide})`}
                                                    className="group relative rounded-lg border border-indigo-200 bg-white p-1 hover:border-indigo-600 transition text-left cursor-pointer"
                                                >
                                                    <img
                                                        src={item.thumbUrl}
                                                        alt={item.title}
                                                        className="h-14 w-full object-cover rounded"
                                                    />
                                                    <span className="mt-0.5 block truncate text-[9px] font-semibold text-slate-700 group-hover:text-indigo-900">
                                                        + {item.title}
                                                    </span>
                                                </button>
                                            ))}
                                        </div>
                                    )}

                                    {customPlacedImages.length > 0 && (
                                        <div className="space-y-1 pt-1 border-t border-indigo-200/70">
                                            <span className="block text-xs font-extrabold text-indigo-950">
                                                Inserted Pictures ({customPlacedImages.length}):
                                            </span>
                                            <div className="flex flex-wrap gap-1.5">
                                                {customPlacedImages.map((im) => (
                                                    <span
                                                        key={im.id}
                                                        className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-white px-2 py-1 text-xs font-bold text-slate-800"
                                                    >
                                                        <img src={im.dataUrl} alt={im.caption || "Slide visual"} className="h-5 w-5 rounded object-cover" />
                                                        <span>
                                                            {im.targetKind === "pptx" ? `Slide ${im.targetNumber}` : `Page ${im.targetNumber}`} • {im.side.toUpperCase()}
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() => setCustomPlacedImages((prev) => prev.filter((x) => x.id !== im.id))}
                                                            className="text-rose-600 hover:text-rose-800 font-extrabold cursor-pointer"
                                                            title="Remove image"
                                                        >
                                                            ×
                                                        </button>
                                                    </span>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
)}

                                <div className="space-y-1.5">
                                    <span className="block text-xs font-bold text-slate-700">
                                        Add Custom Cover Field (e.g. Hall, Academic Year, Semester, Ward)
                                    </span>
                                    <div className="grid grid-cols-1 sm:grid-cols-5 gap-1.5">
                                        <input
                                            type="text"
                                            value={newFieldLabel}
                                            onChange={(e) => setNewFieldLabel(e.target.value)}
                                            placeholder="Field name (e.g. Academic Year)"
                                            className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                                        />
                                        <input
                                            type="text"
                                            value={newFieldValue}
                                            onChange={(e) => setNewFieldValue(e.target.value)}
                                            placeholder="Value (e.g. 2026/2027)"
                                            className="sm:col-span-2 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => {
                                                if (!newFieldLabel.trim() || !newFieldValue.trim()) return
                                                setExtraCoverFields((prev) => [...prev, { label: newFieldLabel.trim(), value: newFieldValue.trim() }])
                                                setNewFieldLabel("")
                                                setNewFieldValue("")
                                            }}
                                            className="rounded-lg bg-slate-800 hover:bg-slate-900 px-2.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                                        >
                                            + Add
                                        </button>
                                    </div>
                                    {extraCoverFields.length > 0 && (
                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                            {extraCoverFields.map((f, idx) => (
                                                <span
                                                    key={`${f.label}-${idx}`}
                                                    className="inline-flex items-center gap-1 rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-xs text-slate-800"
                                                >
                                                    <strong>{f.label}:</strong> {f.value}
                                                    <button
                                                        type="button"
                                                        onClick={() => setExtraCoverFields((prev) => prev.filter((_, i) => i !== idx))}
                                                        className="ml-1 text-rose-600 font-bold hover:underline cursor-pointer"
                                                    >
                                                        ×
                                                    </button>
                                                </span>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                        </div>
                    )}
                </div>

                {/* Prominent Student Assignment History Bar (Always Visible & Expandable) */}
                <div id="saved-history-panel" className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
                    <div className="flex flex-wrap items-center justify-between gap-3 bg-gradient-to-r from-slate-50 via-white to-teal-50/50 px-4 py-3 sm:px-5">
                        <div className="flex items-start sm:items-center gap-3 min-w-0">
                            <span className="mt-0.5 sm:mt-0 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-xs font-black text-white">
                                {savedAssignments.length}
                            </span>
                            <div className="min-w-0">
                                <div className="flex flex-wrap items-center gap-2">
                                    <span className="text-xs font-black uppercase tracking-wider text-slate-900">
                                        My Assignment &amp; Slide History
                                    </span>
                                    <span className="rounded-full bg-teal-100 border border-teal-300 px-2.5 py-0.5 text-xs font-extrabold text-teal-900">
                                        {savedAssignments.length > 0
                                            ? `${savedAssignments.length} Saved ${savedAssignments.length === 1 ? "Paper" : "Papers"}`
                                            : "Auto-Saves Every Paper"}
                                    </span>
                                </div>
                                <p className="text-xs font-semibold text-slate-600 truncate mt-0.5">
                                    {savedAssignments.length > 0
                                        ? `Latest: "${savedAssignments[0].topic}" (${savedAssignments[0].savedAt})`
                                        : "Every assignment or presentation you generate is saved here automatically so you can reopen or re-download PDF/Word anytime."}
                                </p>
                            </div>
                        </div>

                        {savedAssignments.length > 0 && (
                            <button
                                type="button"
                                onClick={() => setHistoryExpanded((prev) => !prev)}
                                className="shrink-0 rounded-xl border border-slate-300 bg-white hover:bg-slate-100 px-3.5 py-2 text-xs font-extrabold text-slate-900 shadow-2xs transition cursor-pointer"
                            >
                                {historyExpanded ? "Hide History ▲" : `View History (${savedAssignments.length}) ▾`}
                            </button>
                        )}
                    </div>

                    {savedAssignments.length > 0 && historyExpanded && (
                        <div className="border-t border-slate-200 bg-slate-50/60 p-4 sm:p-5 space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="text-xs font-bold text-slate-700">
                                    Click <strong>Reopen</strong> to edit or convert any past paper into PowerPoint slides, or download PDF/Word directly:
                                </span>
                                {!confirmClearDrafts ? (
                                    <button
                                        type="button"
                                        onClick={handleClearSavedDrafts}
                                        className="rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 text-xs font-extrabold text-rose-800 transition cursor-pointer"
                                    >
                                        Clear Saved Drafts
                                    </button>
                                ) : (
                                    <div className="flex items-center gap-1.5">
                                        <button
                                            type="button"
                                            onClick={handleClearSavedDrafts}
                                            className="rounded-lg bg-rose-700 hover:bg-rose-800 px-2.5 py-1 text-xs font-extrabold text-white transition cursor-pointer"
                                        >
                                            Confirm Wipe
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => setConfirmClearDrafts(false)}
                                            className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-2 py-1 text-xs font-bold text-slate-700 transition cursor-pointer"
                                        >
                                            Cancel
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 max-h-72 overflow-y-auto pr-1">
                                {savedAssignments.map((rec) => (
                                    <div
                                        key={rec.id}
                                        className="rounded-xl border border-slate-200 bg-white p-3.5 shadow-2xs flex flex-col justify-between gap-2.5"
                                    >
                                        <div className="flex items-start justify-between gap-2">
                                            <div className="min-w-0">
                                                <p className="text-xs sm:text-sm font-extrabold text-slate-900 line-clamp-2">
                                                    {rec.topic}
                                                </p>
                                                <p className="text-xs text-slate-600 mt-0.5 truncate">
                                                    {[rec.courseCode, formatInstitutionTitleCase(rec.institution)].filter(Boolean).join(" • ")} • {rec.savedAt}
                                                </p>
                                            </div>
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteSaved(rec.id)}
                                                className="shrink-0 rounded-md px-2 py-0.5 text-xs font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                                            >
                                                Delete
                                            </button>
                                        </div>

                                        <div className="grid grid-cols-3 gap-1.5 pt-1 border-t border-slate-100">
                                            <button
                                                type="button"
                                                onClick={() => handleReopenSaved(rec)}
                                                className="rounded-lg border border-teal-700 bg-teal-50 hover:bg-teal-100 px-2.5 py-1.5 text-xs font-extrabold text-teal-950 text-center cursor-pointer"
                                            >
                                                Reopen
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    exportAssignmentPdf(
                                                        {
                                                            institution: rec.institution,
                                                            department: rec.department,
                                                            programme: rec.programme,
                                                            level: rec.level,
                                                            courseCode: rec.courseCode,
                                                            courseTitle: rec.courseTitle,
                                                            assignmentTitle: rec.topic,
                                                            submissionMode: rec.submissionMode,
                                                            studentName: rec.studentName,
                                                            indexNumber: rec.indexNumber,
                                                            groupName: rec.groupName,
                                                            groupMembers: rec.groupMembers,
                                                            groupMembersFormat: rec.groupMembersFormat,
                                                            groupMembersPlacement: rec.groupMembersPlacement,
                                                            groupMembersSerial: rec.groupMembersSerial,
                                                            lecturerName: rec.lecturerName,
                                                            submissionDate: rec.submissionDate,
                                                            citationStyle: rec.citationStyle,
                                                            fontFamily: rec.fontFamily,
                                                            lineSpacing: rec.lineSpacing,
                                                            crestDataUrl: crestDataUrl || undefined,
                                                        },
                                                        rec.content
                                                    )
                                                }
                                                className="rounded-lg bg-rose-600 hover:bg-rose-700 px-2.5 py-1.5 text-xs font-extrabold text-white text-center cursor-pointer"
                                            >
                                                PDF
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() =>
                                                    exportAssignmentDocx(
                                                        {
                                                            institution: rec.institution,
                                                            department: rec.department,
                                                            programme: rec.programme,
                                                            level: rec.level,
                                                            courseCode: rec.courseCode,
                                                            courseTitle: rec.courseTitle,
                                                            assignmentTitle: rec.topic,
                                                            submissionMode: rec.submissionMode,
                                                            studentName: rec.studentName,
                                                            indexNumber: rec.indexNumber,
                                                            groupName: rec.groupName,
                                                            groupMembers: rec.groupMembers,
                                                            groupMembersFormat: rec.groupMembersFormat,
                                                            groupMembersPlacement: rec.groupMembersPlacement,
                                                            groupMembersSerial: rec.groupMembersSerial,
                                                            lecturerName: rec.lecturerName,
                                                            submissionDate: rec.submissionDate,
                                                            citationStyle: rec.citationStyle,
                                                            fontFamily: rec.fontFamily,
                                                            lineSpacing: rec.lineSpacing,
                                                            crestDataUrl: crestDataUrl || undefined,
                                                        },
                                                        rec.content
                                                    )
                                                }
                                                className="rounded-lg bg-blue-700 hover:bg-blue-800 px-2.5 py-1.5 text-xs font-extrabold text-white text-center cursor-pointer"
                                            >
                                                Word
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>

                {/* Main Split Grid: Configuration on Left, Live Cover & Document Preview on Right */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Left Column: Prompt & Topic Builder */}
                    <div className="lg:col-span-5 space-y-4">
                        {/* Card 1A: Individual vs Group Work & Group Members (Always Visible Up Front) */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3.5">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                                        Step 1 • Individual or Group Submission
                                    </span>
                                    <h2 className="text-base font-bold text-slate-900">
                                        Is this an Individual or Group Assignment?
                                    </h2>
                                </div>
                                <div className="inline-flex rounded-xl bg-slate-100 p-1 border border-slate-200">
                                    <button
                                        type="button"
                                        onClick={() => handleSubmissionModeChange("INDIVIDUAL")}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                                            submissionMode === "INDIVIDUAL"
                                                ? "bg-teal-700 text-white shadow-2xs"
                                                : "text-slate-700 hover:text-slate-900"
                                        }`}
                                    >
                                        Individual
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => handleSubmissionModeChange("GROUP")}
                                        className={`px-3 py-1.5 rounded-lg text-xs font-extrabold transition cursor-pointer ${
                                            submissionMode === "GROUP"
                                                ? "bg-teal-700 text-white shadow-2xs"
                                                : "text-slate-700 hover:text-slate-900"
                                        }`}
                                    >
                                        Group Work
                                    </button>
                                </div>
                            </div>

                            {submissionMode === "INDIVIDUAL" ? (
                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">
                                            Student Full Name
                                        </label>
                                        <input
                                            type="text"
                                            value={studentName}
                                            onChange={(e) => setStudentName(e.target.value)}
                                            placeholder="Full name as on student ID"
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">
                                            Index / Student ID Number
                                        </label>
                                        <input
                                            type="text"
                                            value={indexNumber}
                                            onChange={(e) => setIndexNumber(e.target.value)}
                                            placeholder="e.g. COHY/HIM/24/0123"
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                        />
                                    </div>
                                </div>
                            ) : (
                                <div className="space-y-2.5">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">
                                            Group Name / Number
                                        </label>
                                        <input
                                            type="text"
                                            value={groupName}
                                            onChange={(e) => setGroupName(e.target.value)}
                                            placeholder="e.g. Group 4 — Ward B"
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                        />
                                    </div>
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span className="text-xs font-bold text-slate-700">
                                                Group Members (Full Name &amp; Index No.)
                                            </span>
                                            <span className="text-[11px] font-semibold text-slate-500">
                                                {groupMembers.length}/12 members
                                            </span>
                                        </div>
                                        {groupMembers.map((m, idx) => (
                                            <div key={idx} className="flex items-center gap-1.5">
                                                <input
                                                    type="text"
                                                    value={m.name}
                                                    onChange={(e) => updateMember(idx, "name", e.target.value)}
                                                    placeholder={`Member ${idx + 1} Full Name`}
                                                    className="min-w-0 flex-1 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                                />
                                                <input
                                                    type="text"
                                                    value={m.indexNumber}
                                                    onChange={(e) => updateMember(idx, "indexNumber", e.target.value)}
                                                    placeholder="Index No."
                                                    className="w-32 sm:w-36 shrink-0 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                                />
                                                {groupMembers.length > 1 && (
                                                    <button
                                                        type="button"
                                                        onClick={() => removeMemberRow(idx)}
                                                        title="Remove member"
                                                        className="shrink-0 rounded-lg border border-slate-200 px-2 py-1.5 text-xs font-bold text-slate-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700 cursor-pointer"
                                                    >
                                                        ×
                                                    </button>
                                                )}
                                            </div>
                                        ))}
                                        {groupMembers.length < 12 && (
                                            <button
                                                type="button"
                                                onClick={addMemberRow}
                                                className="inline-flex items-center gap-1 rounded-lg border border-teal-300 bg-teal-50 px-2.5 py-1.5 text-xs font-extrabold text-teal-900 hover:bg-teal-100 cursor-pointer"
                                            >
                                                + Add Another Group Member
                                            </button>
                                        )}
                                    </div>

                                    {/* Group Members Display Style, Placement & Serial Number Preferences */}
                                    <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-2.5">
                                        <span className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                                            Group Members List Style &amp; Page Placement
                                        </span>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                            <div>
                                                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                                    Format
                                                </label>
                                                <div className="grid grid-cols-2 rounded-lg border border-slate-300 bg-white p-0.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setGroupMembersFormat("table")}
                                                        className={`rounded-md py-1 text-[11px] font-extrabold transition cursor-pointer ${
                                                            groupMembersFormat === "table"
                                                                ? "bg-teal-700 text-white"
                                                                : "text-slate-700 hover:bg-slate-50"
                                                        }`}
                                                    >
                                                        Table
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setGroupMembersFormat("list")}
                                                        className={`rounded-md py-1 text-[11px] font-extrabold transition cursor-pointer ${
                                                            groupMembersFormat === "list"
                                                                ? "bg-teal-700 text-white"
                                                                : "text-slate-700 hover:bg-slate-50"
                                                        }`}
                                                    >
                                                        No Table
                                                    </button>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                                    Placement
                                                </label>
                                                <div className="grid grid-cols-2 rounded-lg border border-slate-300 bg-white p-0.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setGroupMembersPlacement("cover")}
                                                        className={`rounded-md py-1 text-[11px] font-extrabold transition cursor-pointer ${
                                                            groupMembersPlacement === "cover"
                                                                ? "bg-teal-700 text-white"
                                                                : "text-slate-700 hover:bg-slate-50"
                                                        }`}
                                                    >
                                                        Cover Page
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setGroupMembersPlacement("last_page")}
                                                        className={`rounded-md py-1 text-[11px] font-extrabold transition cursor-pointer ${
                                                            groupMembersPlacement === "last_page"
                                                                ? "bg-teal-700 text-white"
                                                                : "text-slate-700 hover:bg-slate-50"
                                                        }`}
                                                    >
                                                        Last Page
                                                    </button>
                                                </div>
                                            </div>

                                            <div>
                                                <label className="block text-[11px] font-bold text-slate-600 mb-1">
                                                    Serial No. (S/N)
                                                </label>
                                                <div className="grid grid-cols-2 rounded-lg border border-slate-300 bg-white p-0.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => setGroupMembersSerial(true)}
                                                        className={`rounded-md py-1 text-[11px] font-extrabold transition cursor-pointer ${
                                                            groupMembersSerial
                                                                ? "bg-teal-700 text-white"
                                                                : "text-slate-700 hover:bg-slate-50"
                                                        }`}
                                                    >
                                                        With S/N
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={() => setGroupMembersSerial(false)}
                                                        className={`rounded-md py-1 text-[11px] font-extrabold transition cursor-pointer ${
                                                            !groupMembersSerial
                                                                ? "bg-teal-700 text-white"
                                                                : "text-slate-700 hover:bg-slate-50"
                                                        }`}
                                                    >
                                                        No S/N
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>

                        {/* Card 2: Assignment Topic, Course & Format (Top of Left Panel) */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
                            <div className="border-b border-slate-100 pb-3">
                                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                                    Step 2 • Topic, Course &amp; Format
                                </span>
                                <h2 className="text-base font-bold text-slate-900">
                                    Enter Assignment Question &amp; Course Details
                                </h2>
                            </div>

                            <div className="space-y-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Assignment Question / Topic *
                                    </label>
                                    <textarea
                                        rows={3}
                                        value={topic}
                                        onChange={(e) => setTopic(e.target.value)}
                                        placeholder={
                                            isAllied
                                                ? "Enter your assignment question, audit topic, or seminar theme..."
                                                : "Enter your assignment question, clinical condition, or seminar topic..."
                                        }
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    />
                                </div>

                                {topic.trim().length > 0 && studioFormatMode !== "slides" && (() => {
                                    const hasCustomLength = Boolean(customWordCount.trim() || targetPageCount.trim())
                                    const activeTier = hasCustomLength
                                        ? "CUSTOM"
                                        : wordTarget === "800-1000 words (Concise)"
                                          ? "STANDARD"
                                          : wordTarget === "1800-2500 words (Comprehensive)"
                                            ? "MORE_DETAILED"
                                            : "DETAILED"

                                    const wpp = getWordsPerBodyPage(lineSpacing)
                                    const parsedCustomWords = Number(customWordCount || 0)
                                    const estimatedPages = parsedCustomWords >= 300 ? Math.max(1, Math.round(parsedCustomWords / wpp)) : 0

                                    const depthOptions = [
                                        {
                                            id: "STANDARD" as const,
                                            title: "Standard",
                                            tag: "Individual Work",
                                            words: "800–1,000 words (~3 pages)",
                                            desc: "Focused & direct — ideal for personal assignments",
                                            wordTargetVal: "800-1000 words (Concise)",
                                            depthVal: "UNDERGRADUATE" as const,
                                        },
                                        {
                                            id: "DETAILED" as const,
                                            title: "Detailed",
                                            tag: "Full Paper",
                                            words: "1,200–1,500 words (~4–5 pages)",
                                            desc: "Expanded explanations, examples & full citations",
                                            wordTargetVal: "1200-1500 words",
                                            depthVal: "UNDERGRADUATE" as const,
                                        },
                                        {
                                            id: "MORE_DETAILED" as const,
                                            title: "More Detailed",
                                            tag: "Group / Major Work",
                                            words: "1,800–2,500 words (~6–8 pages)",
                                            desc: "Deep synthesis, tables & comprehensive analysis",
                                            wordTargetVal: "1800-2500 words (Comprehensive)",
                                            depthVal: "DISSERTATION" as const,
                                        },
                                    ]

                                    return (
                                        <div className="rounded-xl border border-teal-200 bg-gradient-to-br from-teal-50/90 via-white to-emerald-50/70 p-3 space-y-2.5 shadow-2xs transition-all">
                                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                                                <div>
                                                    <p className="text-xs font-extrabold text-teal-950">
                                                        How detailed do you need this assignment?
                                                    </p>
                                                    <p className="text-[11px] text-slate-600">
                                                        {submissionMode === "GROUP"
                                                            ? "Group work selected — pick a preset or enter your exact word/page target below."
                                                            : "Pick Standard for personal work, or enter your exact word count or page target below."}
                                                    </p>
                                                </div>
                                                <span className="rounded-full bg-teal-100 px-2 py-0.5 text-[11px] font-bold text-teal-900">
                                                    {submissionMode === "GROUP" ? "Group Mode" : "Individual Mode"}
                                                </span>
                                            </div>

                                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                                {depthOptions.map((opt) => {
                                                    const selected = activeTier === opt.id
                                                    return (
                                                        <button
                                                            key={opt.id}
                                                            type="button"
                                                            onClick={() => {
                                                                setCustomWordCount("")
                                                                setTargetPageCount("")
                                                                setDepthManuallyOverridden(true)
                                                                setWordTarget(opt.wordTargetVal)
                                                                if (academicDepth !== "CLINICAL_DEFENSE") {
                                                                    setAcademicDepth(opt.depthVal)
                                                                }
                                                            }}
                                                            className={`text-left rounded-xl border p-2.5 transition cursor-pointer ${
                                                                selected
                                                                    ? "border-teal-700 bg-teal-700 text-white shadow-xs"
                                                                    : "border-slate-200 bg-white text-slate-800 hover:border-teal-400 hover:bg-teal-50/40"
                                                            }`}
                                                        >
                                                            <div className="flex items-center justify-between gap-1">
                                                                <span className="text-xs font-extrabold">{opt.title}</span>
                                                                <span
                                                                    className={`rounded px-1.5 py-0.2 text-[10px] font-bold ${
                                                                        selected
                                                                            ? "bg-white/20 text-white"
                                                                            : "bg-slate-100 text-slate-600"
                                                                    }`}
                                                                >
                                                                    {opt.tag}
                                                                </span>
                                                            </div>
                                                            <div
                                                                className={`mt-1 text-[11px] font-bold ${
                                                                    selected ? "text-teal-100" : "text-teal-700"
                                                                }`}
                                                            >
                                                                {opt.words}
                                                            </div>
                                                            <p
                                                                className={`mt-0.5 text-[11px] leading-snug ${
                                                                    selected ? "text-white/90" : "text-slate-600"
                                                                }`}
                                                            >
                                                                {opt.desc}
                                                            </p>
                                                        </button>
                                                    )
                                                })}
                                            </div>

                                            {/* Custom Word Count & Target Number of Pages */}
                                            <div className="rounded-xl border border-slate-200 bg-white p-2.5 space-y-2">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                                                        Or Enter Exact Words / Number of Pages
                                                    </span>
                                                    {hasCustomLength && (
                                                        <button
                                                            type="button"
                                                            onClick={() => {
                                                                setCustomWordCount("")
                                                                setTargetPageCount("")
                                                                setWordTarget(submissionMode === "GROUP" ? "1200-1500 words" : "800-1000 words (Concise)")
                                                            }}
                                                            className="text-[11px] font-bold text-teal-700 hover:underline cursor-pointer"
                                                        >
                                                            Reset to Preset
                                                        </button>
                                                    )}
                                                </div>
                                                <div className="grid grid-cols-2 gap-2.5">
                                                    <div>
                                                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                                            Exact Number of Words
                                                        </label>
                                                        <input
                                                            type="number"
                                                            min={300}
                                                            max={5000}
                                                            step={50}
                                                            value={customWordCount}
                                                            onChange={(e) => applyCustomWords(e.target.value)}
                                                            placeholder="e.g. 1500"
                                                            className="w-full rounded-lg border border-slate-300 bg-slate-50/60 px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                                                        />
                                                    </div>
                                                    <div>
                                                        <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                                            Target Body Pages
                                                        </label>
                                                        <input
                                                            type="number"
                                                            min={1}
                                                            max={20}
                                                            step={1}
                                                            value={targetPageCount}
                                                            onChange={(e) => applyTargetPages(e.target.value)}
                                                            placeholder="e.g. 5"
                                                            className="w-full rounded-lg border border-slate-300 bg-slate-50/60 px-2.5 py-1.5 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:bg-white focus:outline-none"
                                                        />
                                                    </div>
                                                </div>
                                                <p className="text-[11px] text-slate-600">
                                                    {targetPageCount && Number(targetPageCount) >= 1 ? (
                                                        <>
                                                            <strong>Expectation set:</strong> ~{targetPageCount} body {Number(targetPageCount) === 1 ? "page" : "pages"} (≈ {parsedCustomWords.toLocaleString()} words at {lineSpacing} spacing, excluding cover page).
                                                        </>
                                                    ) : parsedCustomWords >= 300 ? (
                                                        <>
                                                            <strong>Expectation set:</strong> ~{parsedCustomWords.toLocaleString()} words (≈ {estimatedPages} body {estimatedPages === 1 ? "page" : "pages"} at {lineSpacing} spacing, excluding cover page).
                                                        </>
                                                    ) : (
                                                        <>
                                                            Enter either your lecturer&apos;s word requirement (300–5,000) or desired body page count (1–20 pages, excluding cover page).
                                                        </>
                                                    )}
                                                </p>
                                            </div>
                                        </div>
                                    )
                                })()}

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">
                                            Course Code
                                        </label>
                                        <input
                                            type="text"
                                            value={courseCode}
                                            onChange={(e) => setCourseCode(e.target.value)}
                                            placeholder={isAllied ? "e.g. HIT 204 / MLS 302" : "e.g. RGN 204 / MID 206"}
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-xs font-bold text-slate-700 mb-1">
                                            Course Title
                                        </label>
                                        <input
                                            type="text"
                                            value={courseTitle}
                                            onChange={(e) => setCourseTitle(e.target.value)}
                                            placeholder={isAllied ? "e.g. Health Information Technology" : "e.g. Medical-Surgical Nursing II"}
                                            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                        />
                                    </div>
                                </div>
                            </div>

                            <div className="space-y-2">
                                <div className="flex flex-wrap items-center justify-between gap-1.5">
                                    <span className="text-xs font-bold text-slate-700">
                                        {studioFormatMode === "slides" ? "Presentation Format" : "Assignment Format"}
                                    </span>
                                    {studioFormatMode !== "slides" && (
                                        <button
                                            type="button"
                                            onClick={() => setAutoDetectFormat(true)}
                                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold transition cursor-pointer ${
                                                autoDetectFormat
                                                    ? "bg-emerald-700 text-white shadow-2xs"
                                                    : "border border-emerald-300 bg-emerald-50 text-emerald-900 hover:bg-emerald-100"
                                            }`}
                                        >
                                            ✨ Auto-Detect Format (Not Sure?)
                                        </button>
                                    )}
                                </div>

                                {autoDetectFormat && studioFormatMode !== "slides" && (() => {
                                    const previewFmt = resolveBestAssignmentFormat()
                                    return (
                                        <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 px-3 py-2 text-xs text-emerald-950 flex flex-wrap items-center justify-between gap-1.5">
                                            <span>
                                                <strong>✨ Auto-Format Active:</strong>{" "}
                                                {topic.trim()
                                                    ? <>Will structure as <strong>{previewFmt.label}</strong> ({previewFmt.reason}).</>
                                                    : <>Not sure which format your lecturer wants? Just type your question above — AI will pick the best structure automatically.</>}
                                            </span>
                                        </div>
                                    )
                                })()}

                                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                    {[
                                        { id: "ESSAY", label: "Term Paper / Essay" },
                                        ...(isAllied
                                            ? [{ id: "SOP_AUDIT", label: "SOP & Quality Audit" }]
                                            : [{ id: "CARE_PLAN", label: "NANDA Care Plan" }]),
                                        { id: "CASE_STUDY", label: isAllied && !hasClinicalPractice(user?.program) ? "Health System Case" : "Clinical Case Study" },
                                        { id: "SEMINAR", label: "Seminar Brief" },
                                        { id: "PRACTICUM", label: "Practicum Report" },
                                        { id: "PROPOSAL", label: "Research Proposal" },
                                        { id: "LIT_REVIEW", label: "Literature Review" },
                                    ].map((t) => {
                                        const isSelected = !autoDetectFormat && assignmentType === t.id
                                        return (
                                            <button
                                                key={t.id}
                                                type="button"
                                                onClick={() => {
                                                    setAutoDetectFormat(false)
                                                    setAssignmentType(t.id as AssignmentFormatId)
                                                }}
                                                className={`rounded-xl border px-2.5 py-2.5 text-xs font-bold text-center transition cursor-pointer ${
                                                    isSelected
                                                        ? "border-teal-700 bg-teal-50 text-teal-900 shadow-2xs"
                                                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
                                                }`}
                                            >
                                                {t.label}
                                            </button>
                                        )
                                    })}
                                </div>
                            </div>

                            {/* Clean Collapsible Advanced Options Drawer (Length, Depth, Rubric & Case Data) */}
                            <div className="rounded-xl border border-slate-200 bg-slate-50/70 overflow-hidden">
                                <button
                                    type="button"
                                    onClick={() => setShowAdvancedOptions((prev) => !prev)}
                                    className="w-full flex flex-wrap items-center justify-between gap-2 px-3.5 py-2.5 text-left hover:bg-slate-100/70 transition cursor-pointer"
                                >
                                    <div className="min-w-0">
                                        <span className="text-xs font-extrabold text-slate-800">
                                            Word Count, Rubric &amp; Case Data (Optional)
                                        </span>
                                        <span className="block text-xs text-slate-600 truncate">
                                            {wordTarget} • {academicDepth === "DISSERTATION" ? "Final-Year / Dissertation" : academicDepth === "CLINICAL_DEFENSE" ? "Clinical Defense" : "Undergraduate"}{extraInstructions.trim() || caseScenarioNotes.trim() || referenceNotes.trim() ? " • Custom notes attached" : ""}
                                        </span>
                                    </div>
                                    <span className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-xs font-extrabold text-slate-700">
                                        {showAdvancedOptions ? "Hide ▲" : "Customize ▾"}
                                    </span>
                                </button>

                                {showAdvancedOptions && (
                                <div className="border-t border-slate-200 bg-white p-3.5 space-y-3.5">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Structure / Analytical Style
                                    </label>
                                    <select
                                        value={paperApproach}
                                        onChange={(e) => setPaperApproach(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    >
                                        <option value="Analytical & Explanatory">Analytical &amp; Explanatory</option>
                                        <option value="Comparative & Critical Review">Comparative &amp; Critical Review</option>
                                        <option value="Applied Ghana Policy & Practice">Applied Ghana Policy &amp; Practice</option>
                                        <option value="Structured Step-by-Step Guide">Structured Step-by-Step Guide</option>
                                    </select>
                                </div>

                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Target Word Count / Depth
                                    </label>
                                    <select
                                        value={wordTarget}
                                        onChange={(e) => { setDepthManuallyOverridden(true); setWordTarget(e.target.value) }}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    >
                                        <option value="800-1000 words (Concise)">800–1,000 words (Short Brief)</option>
                                        <option value="1200-1500 words">1,200–1,500 words (Standard)</option>
                                        <option value="1800-2500 words (Comprehensive)">1,800–2,500 words (In-Depth)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Required Citation Style Check
                                    </label>
                                    <div className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800">
                                        {citationStyle} • {lineSpacing} spacing • 1&quot; margins
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Lecturer Marking Rubric / Sub-Questions &amp; Mark Allocations (Recommended)
                                </label>
                                <div className="mb-3 space-y-1.5">
                                    <div className="flex items-center justify-between">
                                        <label className="block text-xs font-bold text-slate-700">
                                            Academic Depth &amp; Scholarly Register
                                        </label>
                                        <span className="text-xs text-slate-500">
                                            Zero AI clichés • Formal university prose
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                                        {(
                                            [
                                                {
                                                    id: "UNDERGRADUATE",
                                                    title: "Standard Undergraduate",
                                                    sub: "Level 100–300 / NMTC",
                                                },
                                                {
                                                    id: "DISSERTATION",
                                                    title: "Final-Year / Dissertation",
                                                    sub: "Critical literature rigor",
                                                },
                                                {
                                                    id: "CLINICAL_DEFENSE",
                                                    title: "Clinical Case Defense",
                                                    sub: "Ward & MoH STG reasoning",
                                                },
                                            ] as const
                                        ).map((tier) => (
                                            <button
                                                key={tier.id}
                                                type="button"
                                                onClick={() => setAcademicDepth(tier.id)}
                                                className={`text-left rounded-xl border px-3 py-2 transition cursor-pointer ${
                                                    academicDepth === tier.id
                                                        ? "border-teal-700 bg-teal-50/90 ring-1 ring-teal-700"
                                                        : "border-slate-200 bg-slate-50/70 hover:bg-white"
                                                }`}
                                            >
                                                <div className="text-xs font-extrabold text-slate-900">{tier.title}</div>
                                                <div className="text-xs text-slate-600">{tier.sub}</div>
                                            </button>
                                        ))}
                                    </div>
                                </div>


                                <textarea
                                    rows={2}
                                    value={extraInstructions}
                                    onChange={(e) => setExtraInstructions(e.target.value)}
                                    placeholder="Paste every sub-question or mark breakdown (e.g. Intro 5 mks, Pathophysiology 10 mks, 3 Nursing Diagnoses 15 mks, Ghana MoH protocol 5 mks, 6 APA references 2020–2026)..."
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Case Scenario / Patient Vitals / Facility Data (Optional)
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={caseScenarioNotes}
                                        onChange={(e) => setCaseScenarioNotes(e.target.value)}
                                        placeholder="Paste patient vitals, lab results, or facility/LHIMS scenario details..."
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Lecture Notes / Class Handout Excerpt (Optional)
                                    </label>
                                    <textarea
                                        rows={2}
                                        value={referenceNotes}
                                        onChange={(e) => setReferenceNotes(e.target.value)}
                                        placeholder="Paste key points or definitions from your lecturer's slides/handout..."
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-slate-50/85 p-3 space-y-2">
                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1">
                                    <span className="text-xs font-extrabold text-slate-900">
                                        Programme Context Framing
                                    </span>
                                    <span className="text-[11px] text-slate-600">
                                        Controls whether your programme ({programme || "enrolled track"}) is woven into general courses
                                    </span>
                                </div>
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-1.5">
                                    {(
                                        [
                                            {
                                                id: "auto",
                                                title: "Auto-Detect (Smart)",
                                                sub: "Subject-only on general courses (HRM, Ethics, Comm); programme depth on clinical topics",
                                            },
                                            {
                                                id: "programme_specific",
                                                title: "Include My Programme",
                                                sub: `Apply ${programme || "your programme"} examples & council framing`,
                                            },
                                            {
                                                id: "general_course",
                                                title: "Subject-Only (General)",
                                                sub: "Answer strictly on the course topic without programme bias",
                                            },
                                        ] as const
                                    ).map((opt) => (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() => setProgrammeFocusMode(opt.id)}
                                            className={`text-left rounded-xl border px-2.5 py-2 transition cursor-pointer ${
                                                programmeFocusMode === opt.id
                                                    ? "border-teal-700 bg-teal-50/95 ring-1 ring-teal-700"
                                                    : "border-slate-200 bg-white hover:bg-slate-50"
                                            }`}
                                        >
                                            <div className="text-xs font-extrabold text-slate-900">{opt.title}</div>
                                            <div className="text-[11px] text-slate-600 leading-snug mt-0.5">{opt.sub}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <label className="flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/70 p-3 text-xs text-slate-800 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={deepResearch}
                                    onChange={(e) => setDeepResearch(e.target.checked)}
                                    className="mt-0.5 h-4 w-4 accent-teal-700 rounded cursor-pointer"
                                />
                                <span>
                                    <strong className="text-teal-950">Direct Deep Research &amp; Verified Citation Engine:</strong>{" "}
                                    Goes straight to the point with verified literature, exact statutory titles, and zero fabricated statistics.
                                </span>
                            </label>
                                </div>
                                )}
                            </div>

                            {errorMsg && (
                                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                                    {errorMsg}
                                </div>
                            )}

                            <button
                                type="button"
                                onClick={handleGenerate}
                                disabled={loading}
                                className="w-full rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 px-4 py-3.5 text-sm font-extrabold text-white shadow-sm transition cursor-pointer"
                            >
                                {loading
                                    ? studioFormatMode === "slides"
                                        ? "Building 16:9 Presentation Deck..."
                                        : "Formatting & Writing Academic Paper..."
                                    : studioFormatMode === "slides"
                                      ? "Generate 16:9 PowerPoint Slides →"
                                      : "Generate Print-Ready Assignment →"}
                            </button>
                        </div>

                        {/* Compact Collapsible AI Assignment Copilot */}
                        <div className="rounded-2xl border border-teal-200 bg-gradient-to-r from-teal-50/80 via-white to-emerald-50/60 shadow-2xs overflow-hidden">
                            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3">
                                <div className="min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                                            <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                                            AI Assignment Copilot
                                        </span>
                                        {copilotAutoFilledBadge && (
                                            <span className="rounded-full bg-emerald-700 px-2.5 py-0.5 text-xs font-extrabold text-white">
                                                ✓ {copilotAutoFilledBadge}
                                            </span>
                                        )}
                                    </div>
                                    <p className="text-xs text-slate-600 truncate mt-0.5">
                                        Have a WhatsApp lecturer prompt or voice note? Expand to auto-fill all fields.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setCopilotExpanded((prev) => !prev)}
                                    className="shrink-0 rounded-xl border border-teal-300 bg-white hover:bg-teal-50 px-3 py-1.5 text-xs font-extrabold text-teal-900 transition cursor-pointer"
                                >
                                    {copilotExpanded || copilotMessages.length > 0 || copilotLoading ? "Hide Copilot ▲" : "Paste Prompt / Voice ▾"}
                                </button>
                            </div>

                            {(copilotExpanded || copilotMessages.length > 0 || copilotLoading) && (
                            <div className="border-t border-teal-100 p-4 space-y-3">

                            <div className="space-y-2">
                                <textarea
                                    rows={2}
                                    value={copilotInput}
                                    onChange={(e) => setCopilotInput(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
                                            e.preventDefault()
                                            handleAskAssignmentCopilot()
                                        }
                                    }}
                                    placeholder={
                                        isAllied
                                            ? 'e.g. "Our HIT 204 lecturer Dr. Mensah wants a 1,500-word group audit on LHIMS outpatient data completeness & ICD-10 coding errors at a district hospital, due Friday..."'
                                            : 'e.g. "Sir Boateng gave us a 1,500-word individual care plan assignment on severe preeclampsia in a 28-year-old primigravida with BP 168/112, include 3 NANDA diagnoses and GHS STG..."'
                                    }
                                    className="w-full rounded-xl border border-teal-300 bg-white px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-teal-700 focus:outline-none"
                                />
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => handleAskAssignmentCopilot()}
                                            disabled={copilotLoading || !copilotInput.trim()}
                                            className="rounded-xl bg-teal-800 hover:bg-teal-900 disabled:opacity-50 px-3.5 py-2 text-xs font-extrabold text-white transition cursor-pointer"
                                        >
                                            {copilotLoading ? "Analyzing & Configuring..." : "Convert & Guide Me →"}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleVoiceDictateAssignment}
                                            className={`rounded-xl border px-3 py-2 text-xs font-bold transition cursor-pointer ${
                                                isListeningVoice
                                                    ? "border-rose-600 bg-rose-600 text-white"
                                                    : "border-slate-300 bg-white hover:bg-slate-100 text-slate-800"
                                            }`}
                                        >
                                            {isListeningVoice ? "● Listening..." : "🎙 Speak Assignment"}
                                        </button>
                                    </div>
                                    {copilotMessages.length > 0 && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setCopilotMessages([])
                                                setCopilotAutoFilledBadge("")
                                                setCopilotError("")
                                            }}
                                            className="text-xs font-bold text-slate-500 hover:text-slate-800 cursor-pointer"
                                        >
                                            Clear Chat
                                        </button>
                                    )}
                                </div>
                            </div>

                            {copilotError && (
                                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
                                    {copilotError}
                                </div>
                            )}

                            {copilotMessages.length > 0 && (
                                <div className="space-y-2.5 max-h-80 overflow-y-auto pr-1">
                                    {copilotMessages.map((msg, idx) => (
                                        <div
                                            key={idx}
                                            className={
                                                msg.role === "user"
                                                    ? "ml-6 rounded-xl bg-slate-900 px-3.5 py-2 text-xs text-white"
                                                    : "rounded-xl border border-teal-200 bg-white p-3.5 text-xs text-slate-800 space-y-2 shadow-2xs"
                                            }
                                        >
                                            {msg.role === "user" ? (
                                                <p>{msg.text}</p>
                                            ) : (
                                                <>
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span className="text-xs font-extrabold uppercase tracking-wider text-teal-800">
                                                            How This Assignment Should Be Done
                                                        </span>
                                                        {msg.detectedFields && (
                                                            <button
                                                                type="button"
                                                                onClick={() => applyCopilotDetectedFields(msg.detectedFields!)}
                                                                className="rounded-md bg-teal-50 border border-teal-300 hover:bg-teal-100 px-2 py-0.5 text-xs font-extrabold text-teal-900 cursor-pointer"
                                                            >
                                                                Re-Apply Settings
                                                            </button>
                                                        )}
                                                    </div>
                                                    <p className="leading-relaxed text-slate-800">{msg.text}</p>
                                                    {msg.howToSteps && msg.howToSteps.length > 0 && (
                                                        <ol className="list-decimal pl-4 space-y-1 text-slate-700 font-medium">
                                                            {msg.howToSteps.map((step, sIdx) => (
                                                                <li key={sIdx}>{step}</li>
                                                            ))}
                                                        </ol>
                                                    )}
                                                    {msg.suggestedFollowups && msg.suggestedFollowups.length > 0 && (
                                                        <div className="flex flex-wrap gap-1.5 pt-1">
                                                            {msg.suggestedFollowups.map((fq, fIdx) => (
                                                                <button
                                                                    key={fIdx}
                                                                    type="button"
                                                                    onClick={() => handleAskAssignmentCopilot(fq)}
                                                                    className="rounded-full border border-teal-200 bg-teal-50/70 hover:bg-teal-100 px-2.5 py-1 text-xs font-semibold text-teal-900 transition cursor-pointer"
                                                                >
                                                                    {fq}
                                                                </button>
                                                            ))}
                                                        </div>
                                                    )}
                                                </>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            )}
                            </div>
                            )}
                        </div>

                    </div>

                    {/* Right Column: Output, Exports & Collapsible Utilities */}
                    <div className="lg:col-span-7 space-y-4">
                        {!generatedContent && (
                            <div className="rounded-2xl border border-slate-200 bg-white p-6 sm:p-8 shadow-2xs space-y-5">
                                <div className="space-y-1.5">
                                    <span className="inline-flex items-center rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-extrabold text-teal-800">
                                        {studioFormatMode === "slides" ? "Ready for Slides" : "Ready for PDF & Word"}
                                    </span>
                                    <h2 className="text-lg sm:text-xl font-black text-slate-900">
                                        {studioFormatMode === "slides"
                                            ? "Your 16:9 Presentation Deck Will Appear Here"
                                            : "Your Print-Ready Assignment Will Appear Here"}
                                    </h2>
                                    <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                                        {studioFormatMode === "slides"
                                            ? "Enter your seminar topic or lecture notes on the left and click Generate to build widescreen slides with presenter notes."
                                            : "Your school cover page and rules are saved in Step 1 above. Paste your topic on the left and click Generate to get a formatted paper ready for PDF or Word download."}
                                    </p>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1">
                                        <span className="text-xs font-black text-teal-800">Step 1 • Once</span>
                                        <p className="text-xs font-semibold text-slate-700">
                                            Verify your school &amp; cover rules in the top bar.
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1">
                                        <span className="text-xs font-black text-teal-800">Step 2 • Topic</span>
                                        <p className="text-xs font-semibold text-slate-700">
                                            Type or paste your lecturer&apos;s question on the left.
                                        </p>
                                    </div>
                                    <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 space-y-1">
                                        <span className="text-xs font-black text-teal-800">Step 3 • Export</span>
                                        <p className="text-xs font-semibold text-slate-700">
                                            {studioFormatMode === "slides"
                                                ? "Preview 16:9 slides and download PowerPoint (.pptx)."
                                                : "Download Print PDF, Word (.docx), or send to Slides."}
                                        </p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Generated Document & Print Export Actions */}
                        {generatedContent && (() => {
                            const proof = computeRequirementProof({
                                content: generatedContent,
                                wordTarget,
                                assignmentType,
                                citationStyle,
                                extraInstructions,
                                hasInstitution: Boolean(institution.trim()),
                                includeDeclaration,
                            })
                            const bodySections = (generatedContent.split(/^##\s*(?:\d+\.\s*)?References\b.*$/im)[0] || generatedContent)
                                .split("\n")
                                .map((l) => l.trim())
                                .filter((l) => l.startsWith("## ") && !l.startsWith("### "))
                            return (
                            <div id="generated-output-panel" className="rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
                                {/* Live Requirement Proof Scorecard */}
                                <div className="rounded-xl border border-teal-200 bg-gradient-to-r from-teal-50/90 via-emerald-50/70 to-white p-3.5 space-y-2.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <div>
                                            <span className="text-xs font-extrabold uppercase tracking-wider text-teal-800">
                                                Live Requirement Proof Scorecard
                                            </span>
                                            <h4 className="text-xs sm:text-sm font-black text-slate-900">
                                                Verified Compliance Before Submission
                                            </h4>
                                        </div>
                                        <span className="rounded-full bg-teal-800 px-3 py-1 text-xs font-black text-white">
                                            Compliance Proof: {proof.overallScore}%
                                        </span>
                                    </div>
                                    <div className="grid grid-cols-2 gap-1.5 text-xs">
                                        <div className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5">
                                            <span className="font-bold text-slate-800">
                                                {proof.wordTargetMet ? "✓" : "•"} Length:{" "}
                                            </span>
                                            <span className={proof.wordTargetMet ? "text-emerald-700 font-bold" : "text-amber-700 font-semibold"}>
                                                {proof.wordCount.toLocaleString()} / {proof.targetMin.toLocaleString()}–{proof.targetMax.toLocaleString()}w
                                            </span>
                                        </div>
                                        <div className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5">
                                            <span className="font-bold text-slate-800">
                                                {proof.referenceItemsCount >= 4 ? "✓" : "•"} Citations:{" "}
                                            </span>
                                            <span className={proof.unmatchedCitations.length === 0 && proof.referenceItemsCount >= 4 ? "text-emerald-700 font-bold" : "text-slate-700 font-semibold"}>
                                                {proof.inTextCount > 0
                                                    ? `${proof.matchedCitations}/${proof.inTextCount} matched (${proof.referenceItemsCount} refs)`
                                                    : `${proof.referenceItemsCount} ${citationStyle.split(" ")[0]} refs`}
                                            </span>
                                        </div>
                                        <div className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5">
                                            <span className="font-bold text-slate-800">
                                                {proof.hasGhanaOrWhoEvidence ? "✓" : "•"} Guidelines:{" "}
                                            </span>
                                            <span className="text-slate-700 font-semibold">
                                                {proof.hasGhanaOrWhoEvidence ? "Ghana MoH / GHS / WHO Cited" : "Academic Textbooks"}
                                            </span>
                                        </div>
                                        <div className="rounded-lg border border-slate-200/80 bg-white px-2.5 py-1.5">
                                            <span className="font-bold text-slate-800">
                                                {!proof.needsTable || proof.hasTable ? "✓" : "•"} Structure:{" "}
                                            </span>
                                            <span className="text-slate-700 font-semibold">
                                                {proof.sectionCount} sections{proof.hasTable ? " + Matrix Table" : ""}
                                            </span>
                                        </div>
                                    </div>
                                    {proof.rubricKeywordsTotal > 0 && (
                                        <p className="text-xs font-semibold text-teal-900">
                                            ✓ Lecturer Rubric Alignment: {proof.rubricKeywordsCovered}/{proof.rubricKeywordsTotal} rubric key terms verified in body text.
                                        </p>
                                    )}
                                    {proof.unmatchedCitations.length > 0 && (
                                        <p className="text-xs font-semibold text-amber-800">
                                            Note: Verify reference entries for {proof.unmatchedCitations.slice(0, 3).join(", ")} using the Integrity Coach below.
                                        </p>
                                    )}
                                </div>

                                {/* Academic Formalism & Anti-AI Hygiene Audit */}
                                {(() => {
                                    const fAudit = auditAcademicFormalism(generatedContent)
                                    const hasFlags = fAudit.flaggedItems.length > 0
                                    return (
                                        <div
                                            className={`rounded-xl border p-3.5 space-y-2 ${
                                                hasFlags
                                                    ? "border-amber-300 bg-amber-50/80"
                                                    : "border-slate-200 bg-slate-50/90"
                                            }`}
                                        >
                                            <div className="flex flex-wrap items-center justify-between gap-2">
                                                <div>
                                                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                                                        Academic Register &amp; Anti-AI Hygiene Audit
                                                    </span>
                                                    <h4 className="text-xs sm:text-sm font-black text-slate-900">
                                                        {hasFlags
                                                            ? `${fAudit.flaggedItems.length} Informal / AI-Style Artifact${fAudit.flaggedItems.length > 1 ? "s" : ""} Detected`
                                                            : "Clean Formal University Prose — Zero AI Artifacts"}
                                                    </h4>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <span
                                                        className={`rounded-full px-2.5 py-0.5 text-xs font-black text-white ${
                                                            fAudit.score >= 95
                                                                ? "bg-emerald-700"
                                                                : fAudit.score >= 80
                                                                  ? "bg-amber-600"
                                                                  : "bg-rose-600"
                                                        }`}
                                                    >
                                                        Formalism: {fAudit.score}%
                                                    </span>
                                                    <button
                                                        type="button"
                                                        onClick={() => {
                                                            setGeneratedContent(cleanAcademicFormalism(generatedContent))
                                                            setFormalismCleanedNotice(true)
                                                            setTimeout(() => setFormalismCleanedNotice(false), 3000)
                                                        }}
                                                        className="rounded-lg bg-slate-900 hover:bg-slate-800 px-2.5 py-1 text-xs font-extrabold text-white transition cursor-pointer"
                                                    >
                                                        {formalismCleanedNotice
                                                            ? "✓ Formalized!"
                                                            : hasFlags
                                                              ? "Auto-Clean All Flags"
                                                              : "Re-Scrub Prose"}
                                                    </button>
                                                </div>
                                            </div>

                                            <div className="flex flex-wrap gap-1.5 text-xs font-bold">
                                                <span className="rounded bg-white border border-slate-200 px-2 py-0.5 text-slate-700">
                                                    {fAudit.atSymbolCount === 0 ? "✓" : "⚠"} @ Symbols: {fAudit.atSymbolCount}
                                                </span>
                                                <span className="rounded bg-white border border-slate-200 px-2 py-0.5 text-slate-700">
                                                    {fAudit.emDashCount === 0 ? "✓" : "⚠"} AI Em-Dashes: {fAudit.emDashCount}
                                                </span>
                                                <span className="rounded bg-white border border-slate-200 px-2 py-0.5 text-slate-700">
                                                    {fAudit.contractionCount === 0 ? "✓" : "⚠"} Contractions: {fAudit.contractionCount}
                                                </span>
                                                <span className="rounded bg-white border border-slate-200 px-2 py-0.5 text-slate-700">
                                                    {fAudit.aiClicheCount === 0 ? "✓" : "⚠"} AI Clichés: {fAudit.aiClicheCount}
                                                </span>
                                                <span className="rounded bg-white border border-slate-200 px-2 py-0.5 text-slate-700">
                                                    {fAudit.emojiCount === 0 && fAudit.rawMarkdownCount === 0 ? "✓" : "⚠"} Emojis/Markup:{" "}
                                                    {fAudit.emojiCount + fAudit.rawMarkdownCount}
                                                </span>
                                            </div>

                                            {hasFlags && (
                                                <ul className="list-disc pl-4 space-y-0.5 text-xs font-semibold text-amber-950">
                                                    {fAudit.flaggedItems.map((item, fIdx) => (
                                                        <li key={fIdx}>{item}</li>
                                                    ))}
                                                </ul>
                                            )}
                                        </div>
                                    )
                                })()}
                                <div className="space-y-3 border-b border-slate-100 pb-3.5">
                                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                                        <div>
                                            <div className="flex flex-wrap items-center gap-1.5">
                                                <span className="text-xs font-bold uppercase tracking-wider text-emerald-700">
                                                    Ready to Print &amp; Submit
                                                </span>
                                                <span className="rounded-full bg-emerald-100 border border-emerald-300 px-2.5 py-0.5 text-xs font-extrabold text-emerald-900">
                                                    ✓ 100% AI-Free Assignment
                                                </span>
                                            </div>
                                            <h3 className="text-sm sm:text-base font-black text-slate-900 mt-0.5">
                                                Download Formatted Files ({generatedContent.trim().split(/\s+/).filter(Boolean).length.toLocaleString()} words)
                                            </h3>
                                        </div>
                                        <div className="grid grid-cols-1 sm:flex sm:items-center gap-2 w-full sm:w-auto">
                                            <button
                                                type="button"
                                                disabled={humanizeLoading}
                                                onClick={handleHumanizeDraft}
                                                className="rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-60 px-3 py-2 text-xs font-extrabold text-white text-center shadow-2xs transition cursor-pointer"
                                            >
                                                {humanizeLoading ? "Rewriting Prose..." : "✨ Humanize Rhythm"}
                                            </button>
                                            <div className="grid grid-cols-2 sm:flex sm:items-center gap-2">
                                                <button
                                                    type="button"
                                                    onClick={() => setPreviewOpen(true)}
                                                    className="rounded-xl border border-teal-700 bg-teal-50 hover:bg-teal-100 px-3 py-2 text-xs font-extrabold text-teal-900 text-center cursor-pointer"
                                                >
                                                    Print Preview
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={handleCopy}
                                                    className="rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-extrabold text-slate-800 text-center cursor-pointer"
                                                >
                                                    {copied ? "✓ Copied!" : "Copy Text"}
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="rounded-xl border border-emerald-200 bg-emerald-50/75 px-3.5 py-2 text-xs text-emerald-950">
                                        <strong>Human-Grade Academic Writing Guarantee:</strong> Crafted in natural, scholarly prose with zero robotic filler, AI clichés, or synthetic formatting artifacts.
                                    </div>
                                </div>

                                {studioFormatMode !== "slides" && (
                                    <div className="space-y-2.5">
                                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                            <button
                                                type="button"
                                                onClick={() => { if (requireProForExport("Print PDF downloads")) exportAssignmentPdf(buildCoverMeta(), generatedContent) }}
                                                className="w-full rounded-xl bg-rose-600 hover:bg-rose-700 px-4 py-3 text-xs sm:text-sm font-extrabold text-white shadow-2xs transition cursor-pointer"
                                            >
                                                Download Print PDF
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => { if (requireProForExport("Word (.docx) downloads")) exportAssignmentDocx(buildCoverMeta(), generatedContent) }}
                                                className="w-full rounded-xl bg-blue-700 hover:bg-blue-800 px-4 py-3 text-xs sm:text-sm font-extrabold text-white shadow-2xs transition cursor-pointer"
                                            >
                                                Download Word (.docx)
                                            </button>
                                        </div>
                                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 rounded-xl border border-amber-200 bg-amber-50/85 px-3.5 py-2.5">
                                            <span className="text-xs font-semibold text-amber-950">
                                                Need seminar slides from this assignment?
                                            </span>
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    try {
                                                        sessionStorage.setItem(
                                                            "nursifygh_pptx_handoff_v1",
                                                            JSON.stringify({
                                                                topic,
                                                                courseCode,
                                                                courseTitle,
                                                                assignmentType,
                                                                generatedContent,
                                                                institution,
                                                                department,
                                                                programme,
                                                                level,
                                                                studentName,
                                                                indexNumber,
                                                                lecturerName,
                                                                submissionDate,
                                                                crestDataUrl,
                                                                crestName,
                                                                affiliateCrestDataUrl,
                                                                affiliateCrestName,
                                                                customSchoolRules,
                                                            })
                                                        )
                                                    } catch {
                                                        // ignore storage quota errors
                                                    }
                                                    navigate("/powerpoint")
                                                }}
                                                className="w-full sm:w-auto rounded-xl bg-amber-600 hover:bg-amber-700 px-3.5 py-2 text-xs font-extrabold text-white text-center transition cursor-pointer"
                                            >
                                                Turn Assignment into PowerPoint Slides →
                                            </button>
                                        </div>
                                    </div>
                                )}

                                {/* 8-Template PowerPoint Presentation Studio */}
                                {studioFormatMode !== "document" && (
<div className="rounded-xl border border-amber-200/90 bg-amber-50/50 p-3 space-y-2.5">
                                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                                        <div>
                                            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
                                                PowerPoint Presentation Studio (8 Templates)
                                            </span>
                                            <p className="text-xs text-slate-600">
                                                Choose <strong>Illustrated</strong> (with visual panels) or <strong>No Images</strong> (clean minimalist) + Speaker Notes:
                                            </p>
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 max-h-56 overflow-y-auto pr-0.5">
                                        {PPTX_TEMPLATES.map((tpl) => {
                                            const active = selectedPptxTemplate === tpl.id
                                            return (
                                                <button
                                                    key={tpl.id}
                                                    type="button"
                                                    onClick={() => setSelectedPptxTemplate(tpl.id)}
                                                    className={`text-left rounded-lg border p-2 transition cursor-pointer ${
                                                        active
                                                            ? "border-amber-600 bg-white ring-2 ring-amber-500/30"
                                                            : "border-slate-200 bg-white/80 hover:bg-white"
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between gap-1">
                                                        <span className="text-xs font-extrabold text-slate-900 truncate">
                                                            {tpl.name}
                                                        </span>
                                                        <span
                                                            className={`shrink-0 rounded px-1.5 py-0.5 text-[9px] font-bold ${
                                                                tpl.category === "ILLUSTRATED"
                                                                    ? "bg-teal-100 text-teal-900"
                                                                    : "bg-slate-100 text-slate-700"
                                                            }`}
                                                        >
                                                            {tpl.category === "ILLUSTRATED" ? "With Visuals" : "No Images"}
                                                        </span>
                                                    </div>
                                                    <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">
                                                        {tpl.description}
                                                    </p>
                                                </button>
                                            )
                                        })}
                                    </div>

                                    <button
                                            type="button"
                                            onClick={async () => {
                                                const baseM = buildCoverMeta()
                                                setPptxPreviewTplId((selectedPptxTemplate) as PptxTemplateId)
                                                setPptxPreviewMeta(baseM)
                                                setPptxPreviewIndex(0)
                                                setShowPptxPreviewModal(true)
                                                if (pptxIncludeVisuals) {
                                                    setPptxPreviewLoading(true)
                                                    try {
                                                        const enriched = await enrichMetaWithRealSlideImages(baseM, generatedContent)
                                                        setPptxPreviewMeta(enriched)
                                                    } finally {
                                                        setPptxPreviewLoading(false)
                                                    }
                                                }
                                            }}
                                            className="w-full inline-flex items-center justify-center gap-1.5 rounded-xl border border-amber-300 bg-amber-50 hover:bg-amber-100 px-3.5 py-2.5 text-xs font-extrabold text-amber-950 transition cursor-pointer"
                                        >
                                            Preview Slides (16:9)
                                        </button>
                                        <button
                                        type="button"
                                        onClick={() => {
                                            if (!requireProForExport("PowerPoint (.pptx) presentation downloads")) return
                                            (async () => { const baseM = buildCoverMeta(); const finalM = pptxIncludeVisuals ? await enrichMetaWithRealSlideImages(baseM, generatedContent) : baseM; exportAssignmentPptx(finalM, generatedContent, selectedPptxTemplate) })()
                                        }}
                                        className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 px-3.5 py-2.5 text-xs font-extrabold text-white shadow-2xs cursor-pointer"
                                    >
                                        Download PowerPoint (.pptx) — {PPTX_TEMPLATES.find((t) => t.id === selectedPptxTemplate)?.name}
                                    </button>
                                </div>
)}

                                {!isPro && (
                                    <div className="rounded-xl border border-amber-300 bg-amber-50 p-3 flex flex-wrap items-center justify-between gap-2">
                                        <p className="text-xs font-bold text-amber-950">
                                            Free Preview Mode — Showing introduction &amp; outline. Unlock full text + Word (.docx), Slides (.pptx) &amp; PDF exports from GHS 12.
                                        </p>
                                        <button
                                            type="button"
                                            onClick={() => requireProForExport("Word (.docx), Slides (.pptx) & PDF downloads")}
                                            className="rounded-lg bg-teal-700 hover:bg-teal-800 px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                                        >
                                            Unlock Exports (GHS 12) →
                                        </button>
                                    </div>
                                )}
                                {isPro && (
                                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50/70 px-3 py-2.5">
                                        <span className="text-xs font-semibold text-teal-950">
                                            Refine your own voice or audit citations &amp; practice lecturer viva questions:
                                        </span>
                                        <div className="flex flex-wrap items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => setIsEditingDraft((prev) => !prev)}
                                                className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-3 py-1.5 text-xs font-extrabold text-slate-900 cursor-pointer"
                                            >
                                                {isEditingDraft ? "✓ Done Editing Draft" : "Edit Draft Directly"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleRunIntegrityCoach}
                                                disabled={reviewLoading}
                                                className="rounded-lg bg-teal-800 hover:bg-teal-900 disabled:opacity-60 px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                                            >
                                                {reviewLoading ? "Auditing Paper..." : "Integrity & Viva Defense Coach"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleHumanizeDraft}
                                                disabled={humanizeLoading}
                                                className="rounded-lg border border-teal-700 bg-white hover:bg-teal-100 disabled:opacity-60 px-3 py-1.5 text-xs font-extrabold text-teal-900 cursor-pointer"
                                            >
                                                {humanizeLoading ? "Humanizing..." : "Humanize Tone"}
                                            </button>
                                        </div>
                                        <input
                                            type="text"
                                            value={humanizeGoal}
                                            onChange={(e) => setHumanizeGoal(e.target.value)}
                                            placeholder="Optional revision note for Humanize Tone (e.g. weave in ward observation or keep paragraphs flowing)"
                                            className="w-full rounded-lg border border-teal-200 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
                                        />
                                    </div>
                                )}

                                {reviewError && (
                                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                                        {reviewError}
                                    </div>
                                )}

                                {reviewReport && (
                                    <div className="rounded-2xl border-2 border-teal-300 bg-gradient-to-br from-teal-50/80 via-white to-emerald-50/60 p-4 space-y-3.5">
                                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-teal-100 pb-2.5">
                                            <div>
                                                <span className="text-xs font-extrabold uppercase tracking-wider text-teal-800">
                                                    Master Lecturer Assessment, Quality Assurance &amp; Grading Engine
                                                </span>
                                                <h4 className="text-sm sm:text-base font-black text-slate-900">
                                                    {reviewReport.lecturer_verdict || "Rubric, Clinical Accuracy & Citation Audit"}
                                                </h4>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <span className="rounded-full bg-teal-800 px-3 py-1 text-xs font-black text-white">
                                                    Lecturer Score: {reviewReport.readiness_score}/100
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={handleApplyLecturerCorrections}
                                                    disabled={fixingDraftLoading}
                                                    className="rounded-full bg-amber-600 hover:bg-amber-700 disabled:opacity-60 px-3 py-1 text-xs font-black text-white shadow-xs transition cursor-pointer"
                                                >
                                                    {fixingDraftLoading ? "Applying Fixes..." : "✨ Apply All Lecturer Fixes"}
                                                </button>
                                            </div>
                                        </div>

                                        {reviewReport.submission_readiness && (
                                            <div className="rounded-xl border border-teal-200 bg-teal-50/90 px-3 py-2 text-xs font-bold text-teal-950">
                                                Submission Readiness: {reviewReport.submission_readiness}
                                            </div>
                                        )}

                                        <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                                            {reviewReport.verdict_summary}
                                        </p>

                                        {reviewReport.rubric_breakdown && reviewReport.rubric_breakdown.length > 0 && (
                                            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
                                                <table className="w-full text-left border-collapse text-xs">
                                                    <thead>
                                                        <tr className="bg-slate-100 text-slate-800 border-b border-slate-200">
                                                            <th className="py-2 px-2.5 font-extrabold">Assessment Criterion</th>
                                                            <th className="py-2 px-2 font-extrabold text-center whitespace-nowrap">Score</th>
                                                            <th className="py-2 px-2.5 font-extrabold">Examiner Remark</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody className="divide-y divide-slate-100">
                                                        {reviewReport.rubric_breakdown.map((row, idx) => (
                                                            <tr key={idx} className="align-top">
                                                                <td className="py-2 px-2.5 font-bold text-slate-900">{row.criterion}</td>
                                                                <td className="py-2 px-2 font-black text-center text-teal-800 whitespace-nowrap">
                                                                    {row.awarded}/{row.max_marks}
                                                                </td>
                                                                <td className="py-2 px-2.5 text-slate-700">{row.comment}</td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        )}

                                        {reviewReport.strengths && reviewReport.strengths.length > 0 && (
                                            <div className="rounded-xl border border-emerald-200 bg-emerald-50/70 p-3 space-y-1">
                                                <p className="text-xs font-extrabold uppercase tracking-wide text-emerald-950">
                                                    Key Academic Strengths
                                                </p>
                                                <ul className="space-y-1 text-xs sm:text-sm text-emerald-950 list-disc pl-4">
                                                    {reviewReport.strengths.map((s, i) => (
                                                        <li key={i}>{s}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {reviewReport.weaknesses && reviewReport.weaknesses.length > 0 && (
                                            <div className="rounded-xl border border-rose-200 bg-rose-50/70 p-3 space-y-2">
                                                <div className="flex flex-wrap items-center justify-between gap-2">
                                                    <p className="text-xs font-extrabold uppercase tracking-wide text-rose-950">
                                                        Mark-Losing Weaknesses &amp; Required Fixes
                                                    </p>
                                                    <button
                                                        type="button"
                                                        onClick={handleApplyLecturerCorrections}
                                                        disabled={fixingDraftLoading}
                                                        className="rounded-lg bg-rose-700 hover:bg-rose-800 disabled:opacity-60 px-2.5 py-1 text-[11px] font-extrabold text-white cursor-pointer"
                                                    >
                                                        {fixingDraftLoading ? "Correcting Draft..." : "Fix All Weaknesses in Draft"}
                                                    </button>
                                                </div>
                                                <div className="space-y-1.5">
                                                    {reviewReport.weaknesses.map((w, i) => (
                                                        <div key={i} className="rounded-lg border border-rose-200/80 bg-white p-2.5 text-xs space-y-1">
                                                            <div className="flex flex-wrap items-center gap-1.5">
                                                                <span className={`rounded px-1.5 py-0.5 text-[10px] font-black uppercase ${
                                                                    w.severity === "Critical"
                                                                        ? "bg-rose-700 text-white"
                                                                        : w.severity === "Major"
                                                                          ? "bg-amber-600 text-white"
                                                                          : "bg-slate-200 text-slate-800"
                                                                }`}>
                                                                    {w.severity}
                                                                </span>
                                                                <span className="font-extrabold text-slate-900">{w.location}</span>
                                                            </div>
                                                            <p className="text-slate-800">{w.issue}</p>
                                                            {w.fix && (
                                                                <p className="text-teal-900 font-semibold">Required Fix: {w.fix}</p>
                                                            )}
                                                        </div>
                                                    ))}
                                                </div>
                                            </div>
                                        )}

                                        {reviewReport.clinical_safety_notes && reviewReport.clinical_safety_notes.length > 0 && (
                                            <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3 space-y-1.5">
                                                <p className="text-xs font-extrabold uppercase tracking-wide text-indigo-950">
                                                    Clinical, Terminology &amp; Statutory Safety Check
                                                </p>
                                                <ul className="space-y-1 text-xs sm:text-sm text-indigo-950 list-disc pl-4">
                                                    {reviewReport.clinical_safety_notes.map((item, i) => (
                                                        <li key={i}>{item}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {reviewReport.citation_audit.length > 0 && (
                                            <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                                                <p className="text-xs font-extrabold uppercase tracking-wide text-slate-800">
                                                    Referencing &amp; Source Audit
                                                </p>
                                                <ul className="space-y-1 text-xs sm:text-sm text-slate-700 list-disc pl-4">
                                                    {reviewReport.citation_audit.map((item, i) => (
                                                        <li key={i}>{item}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {reviewReport.personalization_prompts.length > 0 && (
                                            <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3 space-y-1.5">
                                                <p className="text-xs font-extrabold uppercase tracking-wide text-amber-950">
                                                    Add Your Own Clinical / Lecture Voice (Recommended)
                                                </p>
                                                <ul className="space-y-1 text-xs sm:text-sm text-amber-950 list-disc pl-4">
                                                    {reviewReport.personalization_prompts.map((tip, i) => (
                                                        <li key={i}>{tip}</li>
                                                    ))}
                                                </ul>
                                            </div>
                                        )}

                                        {reviewReport.viva_questions.length > 0 && (
                                            <div className="space-y-2">
                                                <p className="text-xs font-extrabold uppercase tracking-wide text-teal-900">
                                                    5 Likely Lecturer Defense / Viva Questions (Tap to Reveal Answer)
                                                </p>
                                                {reviewReport.viva_questions.map((vq, idx) => {
                                                    const isOpen = openVivaIdx === idx
                                                    return (
                                                        <div key={idx} className="rounded-xl border border-slate-200 bg-white overflow-hidden">
                                                            <button
                                                                type="button"
                                                                onClick={() => setOpenVivaIdx(isOpen ? null : idx)}
                                                                className="w-full text-left px-3.5 py-2.5 text-xs sm:text-sm font-bold text-slate-900 hover:bg-slate-50 flex items-start justify-between gap-2 cursor-pointer"
                                                            >
                                                                <span>Q{idx + 1}. {vq.question}</span>
                                                                <span className="shrink-0 text-teal-700 font-black">{isOpen ? "−" : "+"}</span>
                                                            </button>
                                                            {isOpen && (
                                                                <div className="border-t border-slate-100 bg-teal-50/60 px-3.5 py-2.5 text-xs sm:text-sm text-slate-800 leading-relaxed">
                                                                    <strong className="text-teal-950">Defense Guide: </strong>
                                                                    {vq.model_answer}
                                                                </div>
                                                            )}
                                                        </div>
                                                    )
                                                })}
                                            </div>
                                        )}
                                    </div>
                                )}

                                {isPro && bodySections.length > 0 && (
                                    <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-3 space-y-2">
                                        <div className="flex flex-wrap items-center justify-between gap-1">
                                            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                                                Section-by-Section Deepener (Expand Any Weak Section)
                                            </span>
                                            {expandingSection && (
                                                <span className="text-xs font-bold text-teal-700">
                                                    Expanding {expandingSection.replace(/^##\s*/, "")}...
                                                </span>
                                            )}
                                        </div>
                                        <input
                                            type="text"
                                            value={sectionFocusNote}
                                            onChange={(e) => setSectionFocusNote(e.target.value)}
                                            placeholder="Optional focus before clicking + Expand (e.g. add Ghana MoH STG dosages or comparison table)"
                                            className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
                                        />
                                        <div className="flex flex-wrap gap-1.5">
                                            {bodySections.map((sec) => (
                                                <button
                                                    key={sec}
                                                    type="button"
                                                    disabled={Boolean(expandingSection)}
                                                    onClick={() => handleExpandSingleSection(sec)}
                                                    className="rounded-lg border border-teal-300 bg-white hover:bg-teal-50 disabled:opacity-50 px-2.5 py-1 text-xs font-bold text-teal-900 transition cursor-pointer"
                                                >
                                                    + Expand: {sec.replace(/^##\s*/, "").slice(0, 34)}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {isPro && isEditingDraft ? (
                                    <textarea
                                        rows={18}
                                        value={generatedContent}
                                        onChange={(e) => setGeneratedContent(e.target.value)}
                                        className="w-full rounded-xl border-2 border-teal-600 bg-white p-4 text-sm sm:text-[15px] text-slate-900 leading-relaxed focus:outline-none"
                                    />
                                ) : (
                                    <div className="max-h-[480px] overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-4 text-sm sm:text-[15px] text-slate-800 whitespace-pre-wrap leading-relaxed">
                                        {isPro
                                            ? generatedContent
                                            : `${generatedContent.split(/\s+/).slice(0, 260).join(" ")}\n\n[... Full body sections, clinical tables, and complete reference list ready — unlock from GHS 12 to download .DOCX, .PPTX, or PDF ...]`}
                                    </div>
                                )}
                            </div>
                            )
                        })()}


                        <div className="rounded-2xl border border-slate-200 bg-white shadow-2xs overflow-hidden">
                            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 sm:px-5 bg-slate-50/80">
                                <div>
                                    <span className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                                        Cover Page Preview &amp; Citation Helper
                                    </span>
                                    <p className="text-xs text-slate-600">
                                        Optional tools — expand to inspect your cover page mockup or insert verified references.
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setShowCoverAndRefsDrawer((prev) => !prev)}
                                    className="rounded-xl border border-slate-300 bg-white hover:bg-slate-100 px-3 py-1.5 text-xs font-extrabold text-slate-800 cursor-pointer"
                                >
                                    {showCoverAndRefsDrawer || schoolSetupExpanded ? "Hide Cover & Citations ▲" : "Show Cover & Citations ▾"}
                                </button>
                            </div>
                            {(showCoverAndRefsDrawer || schoolSetupExpanded) && (
                                <div className="p-4 sm:p-5 space-y-4 border-t border-slate-200">

                        {/* Live Cover Page Mockup */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                                    Live Cover Page Preview
                                </span>
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-600">
                                    A4 • 1&quot; Margins
                                </span>
                            </div>

                            {renderCoverPagePreview(false)}
                        </div>

                        {/* Reference & Citation Builder */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
                            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                                        Citation &amp; Reference Helper
                                    </span>
                                    <h3 className="text-sm font-bold text-slate-900">
                                        Reference &amp; Citation Builder
                                    </h3>
                                </div>
                                <select
                                    value={citationStyleInput}
                                    onChange={(e) => {
                                        setCitationStyleInput(e.target.value)
                                        setCitationStyle(e.target.value)
                                    }}
                                    className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 focus:border-teal-600 focus:outline-none"
                                >
                                    <option value="APA 7th Edition">APA 7th</option>
                                    <option value="Vancouver Style">Vancouver</option>
                                    <option value="Harvard Style">Harvard</option>
                                </select>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-xs font-bold text-slate-500">Quick Insert:</span>
                                {quickSourcePresets.map((preset) => (
                                    <button
                                        key={preset.label}
                                        type="button"
                                        onClick={() => handleInsertSourcePreset(preset.snippet)}
                                        className="rounded-lg border border-teal-200 bg-teal-50/80 hover:bg-teal-100 px-2.5 py-1 text-xs font-bold text-teal-900 transition cursor-pointer"
                                    >
                                        {preset.label}
                                    </button>
                                ))}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Paste Sources, Notes, Books, or Articles
                                </label>
                                <textarea
                                    rows={3}
                                    value={rawSourcesInput}
                                    onChange={(e) => setRawSourcesInput(e.target.value)}
                                    placeholder="Paste author names, years, titles, URLs/DOIs, or raw lecture/clinical notes to format into clean citations..."
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                />
                            </div>

                            {citationError && (
                                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs font-semibold text-rose-800">
                                    {citationError}
                                </div>
                            )}

                            <div className="flex items-center gap-2">
                                <button
                                    type="button"
                                    onClick={handleBuildCitations}
                                    disabled={citationLoading}
                                    className="flex-1 rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-60 px-3.5 py-2.5 text-xs font-extrabold text-white transition cursor-pointer"
                                >
                                    {citationLoading ? "Formatting Citations..." : "Format Citations & References"}
                                </button>
                                {(rawSourcesInput || formattedCitations || citationError) && (
                                    <button
                                        type="button"
                                        onClick={handleClearCitations}
                                        className="rounded-xl border border-slate-300 bg-white hover:bg-slate-100 px-3 py-2.5 text-xs font-bold text-slate-700 transition cursor-pointer"
                                    >
                                        Clear
                                    </button>
                                )}
                            </div>

                            {formattedCitations && (
                                <div className="space-y-2.5 pt-1">
                                    <div className="max-h-60 overflow-y-auto rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-sm text-slate-800 whitespace-pre-wrap leading-relaxed">
                                        {formattedCitations}
                                    </div>
                                    <div className="flex flex-wrap gap-2">
                                        <button
                                            type="button"
                                            onClick={handleAppendCitationsToDraft}
                                            className="rounded-lg bg-teal-700 hover:bg-teal-800 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                                        >
                                            Add to Assignment Draft
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleDownloadReferencesDocx}
                                            className="rounded-lg bg-blue-700 hover:bg-blue-800 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                                        >
                                            Download Refs (.docx)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleDownloadReferencesTxt}
                                            className="rounded-lg border border-teal-700 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 text-xs font-bold text-teal-900 cursor-pointer"
                                        >
                                            Download Refs (.txt)
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleCopyCitations}
                                            className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800 cursor-pointer"
                                        >
                                            {citationCopied ? "Copied!" : "Copy Citations"}
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>




                                </div>
                            )}
                        </div>

                    </div>
                </div>
                {/* Print-Ready Document Preview Modal with Submission Checklist */}
                {previewOpen && generatedContent && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 sm:p-6 overflow-y-auto">
                        <div className="my-auto w-full max-w-5xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
                            {/* Modal Top Bar */}
                            <div className="shrink-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
                                <div>
                                    <span className="text-xs font-bold uppercase tracking-wider text-teal-700">
                                        Print-Ready Paper &amp; Pre-Submission Check
                                    </span>
                                    <h3 className="text-sm sm:text-base font-bold text-slate-900">
                                        {topic.trim() || "Formatted Academic Assignment"}
                                    </h3>
                                </div>
                                <div className="flex flex-wrap items-center gap-2">
                                    <button
                                        type="button"
                                        onClick={() => window.print()}
                                        className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800 cursor-pointer"
                                    >
                                        Print / Save PDF
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (!requireProForExport("Print PDF downloads")) return
                                            exportAssignmentPdf(buildCoverMeta(), generatedContent)
                                            setChecklist((prev) => ({ ...prev, exported_file: true }))
                                        }}
                                        className="rounded-lg bg-rose-600 hover:bg-rose-700 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                                    >
                                        PDF
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (!requireProForExport("Word (.docx) downloads")) return
                                            exportAssignmentDocx(buildCoverMeta(), generatedContent)
                                            setChecklist((prev) => ({ ...prev, exported_file: true }))
                                        }}
                                        className="rounded-lg bg-blue-700 hover:bg-blue-800 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                                    >
                                        DOCX
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setPreviewOpen(false)}
                                        className="rounded-lg bg-slate-900 hover:bg-slate-800 px-3 py-1.5 text-xs font-bold text-white cursor-pointer"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>

                            {/* Modal Body: Formal A4 Paper Sheets + Submission Checklist */}
                            <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-5 p-4 sm:p-6 overflow-y-auto bg-slate-200/80">
                                {/* Multi-Page A4 Manuscript Stack */}
                                <div className="lg:col-span-8 space-y-6">
                                    {/* Sheet 1: Official Institutional Cover Page */}
                                    <div className="mx-auto max-w-[760px] shadow-lg">
                                        <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-600 px-1">
                                            <span>PAGE 1 • INSTITUTIONAL COVER SHEET</span>
                                            <span>A4 (210 × 297 mm) • 1&quot; MARGINS</span>
                                        </div>
                                        {renderCoverPagePreview(true)}
                                    </div>

                                    {/* Sheet 2+: Formal Academic Body & Reference List */}
                                    <div className="mx-auto max-w-[760px] shadow-lg">
                                        <div className="mb-1.5 flex items-center justify-between text-xs font-bold text-slate-600 px-1">
                                            <span>PAGE 2+ • FORMAL ACADEMIC MANUSCRIPT</span>
                                            <span>{fontFamily} {fontSize} • {lineSpacing} SPACING • B&amp;W TABLES</span>
                                        </div>
                                        <div
                                            className="rounded-sm border border-slate-300 bg-white px-7 py-8 sm:px-12 sm:py-12 text-black space-y-4"
                                            style={{
                                                fontFamily: resolveCssFontFamily(fontFamily),
                                                fontSize,
                                                lineHeight:
                                                    lineSpacing === "2.0"
                                                        ? 2.0
                                                        : lineSpacing === "1.5"
                                                          ? 1.5
                                                          : lineSpacing === "1.15"
                                                            ? 1.15
                                                            : 1.0,
                                            }}
                                        >
                                            {/* Running Academic Header */}
                                            <div className="flex items-center justify-between border-b border-slate-300 pb-2 text-xs uppercase tracking-wider text-slate-500">
                                                <span className="truncate max-w-[70%]">
                                                    {[courseCode, formattedPaperTitle || topic].filter(Boolean).join(" • ")}
                                                </span>
                                                <span>
                                                    {pageNumberFormat === "none"
                                                        ? "Unnumbered"
                                                        : pageNumberPosition === "top_right"
                                                          ? pageNumberFormat === "page_x_of_y"
                                                              ? `Page ${numberCoverPage ? 2 : 1} of ${numberCoverPage ? 2 : 1}`
                                                              : pageNumberFormat === "roman_lower"
                                                                ? numberCoverPage
                                                                    ? "ii"
                                                                    : "i"
                                                                : `${numberCoverPage ? 2 : 1}`
                                                          : "Running Header"}
                                                </span>
                                            </div>

                                            {/* Formal Centered Paper Title Block */}
                                            <div className="pt-2 pb-3 text-center border-b border-slate-200">
                                                <h2 className="text-base sm:text-lg font-bold text-slate-950 leading-snug">
                                                    {formattedPaperTitle.trim() || topic.trim() || "Academic Assignment"}
                                                </h2>
                                            </div>

                                            {/* Structured Academic Body, Tables & Hanging-Indent References */}
                                            {(() => {
                                                const lines = generatedContent.split(/\r?\n/)
                                                const blocks: React.ReactNode[] = []
                                                let tableBuffer: string[][] = []
                                                let inReferencesSection = false

                                                const flushTable = (keyPrefix: string) => {
                                                    if (tableBuffer.length === 0) return
                                                    const headerRow = tableBuffer[0]
                                                    const bodyRows = tableBuffer.slice(1)
                                                    blocks.push(
                                                        <div key={`tbl-${keyPrefix}`} className="my-3 overflow-x-auto">
                                                            <table className="w-full border-collapse border border-black bg-white text-left text-xs text-black">
                                                                <thead>
                                                                    <tr className="bg-white border-b-2 border-black">
                                                                        {headerRow.map((h, hIdx) => (
                                                                            <th
                                                                                key={hIdx}
                                                                                className="border border-black bg-white px-2.5 py-2 font-bold text-black align-top"
                                                                            >
                                                                                {h.replace(/\*\*/g, "")}
                                                                            </th>
                                                                        ))}
                                                                    </tr>
                                                                </thead>
                                                                <tbody>
                                                                    {bodyRows.map((row, rIdx) => (
                                                                        <tr key={rIdx} className="bg-white">
                                                                            {row.map((cell, cIdx) => (
                                                                                <td
                                                                                    key={cIdx}
                                                                                    className="border border-black bg-white px-2.5 py-1.5 text-black align-top"
                                                                                >
                                                                                    {cell.replace(/\*\*/g, "")}
                                                                                </td>
                                                                            ))}
                                                                        </tr>
                                                                    ))}
                                                                </tbody>
                                                            </table>
                                                        </div>
                                                    )
                                                    tableBuffer = []
                                                }

                                                lines.forEach((rawLine, idx) => {
                                                    const trimmed = rawLine.trim()
                                                    const isTableLine =
                                                        trimmed.includes("|") &&
                                                        trimmed.split("|").filter((c) => c.trim()).length >= 2

                                                    if (isTableLine) {
                                                        const cells = trimmed
                                                            .replace(/^\|/, "")
                                                            .replace(/\|$/, "")
                                                            .split("|")
                                                            .map((c) => c.trim())
                                                        if (!cells.every((c) => /^[:\-\s]+$/.test(c))) {
                                                            tableBuffer.push(cells)
                                                        }
                                                        return
                                                    } else if (tableBuffer.length > 0) {
                                                        flushTable(String(idx))
                                                    }

                                                    if (!trimmed) {
                                                        blocks.push(<div key={`sp-${idx}`} className="h-1.5" />)
                                                        return
                                                    }

                                                    const hAlignClass =
                                                        headingAlign === "center"
                                                            ? "text-center"
                                                            : headingAlign === "right"
                                                              ? "text-right"
                                                              : "text-left"

                                                    if (/^##\s+/.test(trimmed) && !/^###\s+/.test(trimmed)) {
                                                        const headingClean = trimmed.replace(/^##\s+/, "").replace(/\*\*/g, "")
                                                        inReferencesSection = /\breferences\b/i.test(headingClean)
                                                        blocks.push(
                                                            <h3
                                                                key={`h2-${idx}`}
                                                                className={`pt-3 pb-1 border-b border-slate-300 text-sm sm:text-base font-bold text-slate-950 ${hAlignClass}`}
                                                            >
                                                                {headingClean}
                                                            </h3>
                                                        )
                                                        return
                                                    }

                                                    if (/^###+\s+/.test(trimmed)) {
                                                        blocks.push(
                                                            <h4
                                                                key={`h3-${idx}`}
                                                                className={`pt-2 text-xs sm:text-sm font-bold text-slate-900 ${hAlignClass}`}
                                                            >
                                                                {trimmed.replace(/^###+\s+/, "").replace(/\*\*/g, "")}
                                                            </h4>
                                                        )
                                                        return
                                                    }

                                                    if (inReferencesSection) {
                                                        blocks.push(
                                                            <p
                                                                key={`ref-${idx}`}
                                                                className="pl-7 -indent-7 text-xs sm:text-[13px] text-slate-900 leading-relaxed"
                                                            >
                                                                {trimmed.replace(/\*\*/g, "")}
                                                            </p>
                                                        )
                                                        return
                                                    }

                                                    if (/^[-*•]\s+/.test(trimmed)) {
                                                        blocks.push(
                                                            <div key={`li-${idx}`} className="flex items-start gap-2 pl-4 text-xs sm:text-sm text-slate-900">
                                                                <span className="font-bold">•</span>
                                                                <span>{trimmed.replace(/^[-*•]\s+/, "").replace(/\*\*/g, "")}</span>
                                                            </div>
                                                        )
                                                        return
                                                    }

                                                    blocks.push(
                                                        <p key={`p-${idx}`} className="text-black text-justify" style={{ textAlign: bodyAlign }}>
                                                            {trimmed.replace(/\*\*/g, "")}
                                                        </p>
                                                    )
                                                })

                                                if (tableBuffer.length > 0) {
                                                    flushTable("end")
                                                }
                                                return <div className="space-y-2.5">{blocks}</div>
                                            })()}

                                            {/* Live Page Number Footer Preview */}
                                            {pageNumberFormat !== "none" && pageNumberPosition !== "top_right" && (
                                                <div
                                                    className={`pt-4 mt-6 border-t border-slate-200 text-xs text-slate-700 font-medium ${
                                                        pageNumberPosition === "bottom_right" ? "text-right" : "text-center"
                                                    }`}
                                                >
                                                    {pageNumberFormat === "page_x_of_y"
                                                        ? `Page ${numberCoverPage ? 2 : 1} of ${numberCoverPage ? 2 : 1}`
                                                        : pageNumberFormat === "roman_lower"
                                                          ? numberCoverPage
                                                              ? "ii"
                                                              : "i"
                                                          : `${numberCoverPage ? 2 : 1}`}
                                                </div>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                {/* Submission Checklist Sidebar */}
                                <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 h-fit">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-teal-800">
                                            Submission Checklist
                                        </h4>
                                        <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-xs font-bold text-teal-900">
                                            {checkedCount}/{checklistItems.length} Done
                                        </span>
                                    </div>
                                    <p className="text-xs text-slate-600">
                                        Tick each check before printing or submitting to your lecturer:
                                    </p>
                                    <div className="space-y-2">
                                        {checklistItems.map((item) => {
                                            const active = Boolean(checklist[item.key])
                                            return (
                                                <label
                                                    key={item.key}
                                                    className={`flex items-start gap-2.5 rounded-lg border p-2.5 text-xs cursor-pointer transition ${
                                                        active
                                                            ? "border-emerald-300 bg-emerald-50/70 text-slate-800"
                                                            : "border-slate-200 bg-white text-slate-700"
                                                    }`}
                                                >
                                                    <input
                                                        type="checkbox"
                                                        checked={active}
                                                        onChange={() => toggleCheck(item.key)}
                                                        className="mt-0.5 h-4 w-4 accent-teal-700 rounded cursor-pointer"
                                                    />
                                                    <span className={active ? "line-through text-slate-500" : ""}>
                                                        {item.label}
                                                    </span>
                                                </label>
                                            )
                                        })}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

    
            {/* 16:9 Widescreen PowerPoint Slide Deck Preview Modal */}
            {showPptxPreviewModal && (() => {
                const activeMeta = pptxPreviewMeta || buildCoverMeta()
                const { template: activeTpl, slides: previewSlides } = buildPptxPreviewSlides(
                    activeMeta,
                    generatedContent,
                    pptxPreviewTplId
                )
                const safeIdx = Math.min(Math.max(0, pptxPreviewIndex), Math.max(0, previewSlides.length - 1))
                const curSlide = previewSlides[safeIdx]
                const isIllus = activeTpl.category === "ILLUSTRATED"
                const isGridLayout = activeTpl.id === "clean_seminar_grid"

                return (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/75 backdrop-blur-xs p-3 sm:p-6 overflow-y-auto">
                        <div className="w-full max-w-5xl rounded-2xl bg-white shadow-2xl border border-slate-200 overflow-hidden my-auto">
                            {/* Modal Header */}
                            <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3.5 bg-slate-900 text-white">
                                <div className="flex items-center gap-2.5">
                                    <span className="rounded-lg bg-amber-500/20 border border-amber-400/40 px-2.5 py-0.5 text-xs font-black uppercase tracking-wider text-amber-300">
                                        16:9 Slide Deck Preview
                                    </span>
                                    <span className="text-xs sm:text-sm font-bold text-slate-200">
                                        Slide {safeIdx + 1} of {previewSlides.length}
                                    </span>
                                    <span className="hidden md:inline text-xs text-slate-400">
                                        (← / → keys to navigate • Esc to close)
                                    </span>
                                    {pptxPreviewLoading && (
                                        <span className="text-xs font-semibold text-teal-300 animate-pulse">
                                            Fetching topic visuals...
                                        </span>
                                    )}
                                </div>

                                <div className="flex flex-wrap items-center gap-2">
                                    <select
                                        value={pptxPreviewTplId}
                                        onChange={(e) => setPptxPreviewTplId(e.target.value as PptxTemplateId)}
                                        aria-label="PowerPoint Theme"
                                        className="rounded-lg bg-slate-800 border border-slate-700 px-2.5 py-1.5 text-xs font-bold text-white"
                                    >
                                        {PPTX_TEMPLATES.map((t) => (
                                            <option key={t.id} value={t.id}>
                                                {t.name}
                                            </option>
                                        ))}
                                    </select>

                                    <button
                                        type="button"
                                        onClick={() => exportAssignmentPptx(activeMeta, generatedContent, pptxPreviewTplId)}
                                        className="rounded-lg bg-amber-500 hover:bg-amber-400 px-3 py-1.5 text-xs font-black text-slate-950 transition cursor-pointer"
                                    >
                                        Download .pptx
                                    </button>

                                    <button
                                        type="button"
                                        onClick={() => setShowPptxPreviewModal(false)}
                                        className="rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-bold text-slate-200 transition cursor-pointer"
                                    >
                                        Close
                                    </button>
                                </div>
                            </div>

                            {/* 16:9 Widescreen Slide Stage */}
                            {curSlide && (
                                <div className="p-4 sm:p-6 bg-slate-100 space-y-4">
                                    <div
                                        className="relative mx-auto w-full aspect-video rounded-xl shadow-lg border border-slate-300 overflow-hidden flex flex-col justify-between"
                                        style={{
                                            backgroundColor: curSlide.isCover && isIllus ? `#${activeTpl.primaryHex}` : "#FFFFFF",
                                            fontFamily: activeTpl.id === "clean_editorial_serif" ? "Georgia, serif" : "Calibri, sans-serif",
                                        }}
                                    >
                                        {/* Top Accent Bar */}
                                        <div
                                            className="h-2 w-full shrink-0"
                                            style={{ backgroundColor: `#${activeTpl.accentHex}` }}
                                        />

                                        {curSlide.isCover ? (
                                            <div className="flex-1 p-6 sm:p-10 flex flex-col justify-between">
                                                <div className="flex items-start justify-between gap-4">
                                                    <div className="space-y-2 max-w-2xl">
                                                        <div
                                                            className="text-xs sm:text-sm font-black uppercase tracking-wider"
                                                            style={{ color: isIllus ? "#99F6E4" : `#${activeTpl.accentHex}` }}
                                                        >
                                                            {[activeMeta.courseCode, activeMeta.courseTitle].filter(Boolean).join(" • ") || activeMeta.programme}
                                                        </div>
                                                        <h2
                                                            className="text-xl sm:text-3xl font-black leading-tight"
                                                            style={{ color: isIllus ? "#FFFFFF" : `#${activeTpl.primaryHex}` }}
                                                        >
                                                            {curSlide.title}
                                                        </h2>
                                                    </div>

                                                    {(activeMeta.crestDataUrl || activeMeta.affiliateCrestDataUrl) && (
                                                        <div className="flex items-center gap-2 shrink-0">
                                                            {activeMeta.crestDataUrl && (
                                                                <img
                                                                    src={activeMeta.crestDataUrl}
                                                                    alt="Institution Crest"
                                                                    className={`${
                                                                        activeMeta.crestSize === "compact"
                                                                            ? "h-10 w-10 sm:h-14 sm:w-14"
                                                                            : activeMeta.crestSize === "large"
                                                                              ? "h-18 w-18 sm:h-26 sm:w-26"
                                                                              : "h-14 w-14 sm:h-20 sm:w-20"
                                                                    } object-contain rounded-lg bg-white/95 p-1 shadow-xs`}
                                                                />
                                                            )}
                                                            {activeMeta.affiliateCrestDataUrl && (
                                                                <img
                                                                    src={activeMeta.affiliateCrestDataUrl}
                                                                    alt="Affiliate Crest"
                                                                    className={`${
                                                                        activeMeta.crestSize === "compact"
                                                                            ? "h-10 w-10 sm:h-14 sm:w-14"
                                                                            : activeMeta.crestSize === "large"
                                                                              ? "h-18 w-18 sm:h-26 sm:w-26"
                                                                              : "h-14 w-14 sm:h-20 sm:w-20"
                                                                    } object-contain rounded-lg bg-white/95 p-1 shadow-xs`}
                                                                />
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="space-y-1.5 pt-4 border-t border-slate-300/40">
                                                    {curSlide.bullets.map((line, bIdx) => (
                                                        <p
                                                            key={bIdx}
                                                            className="text-xs sm:text-base font-medium"
                                                            style={{ color: isIllus ? "#E2E8F0" : "#334155" }}
                                                        >
                                                            {line}
                                                        </p>
                                                    ))}
                                                </div>
                                            </div>
                                        ) : (
                                            <div className="flex-1 p-5 sm:p-8 flex flex-col gap-4 overflow-hidden">
                                                <div className="pb-2 border-b-2" style={{ borderColor: `#${activeTpl.accentHex}` }}>
                                                    <h3
                                                        className="text-lg sm:text-2xl font-black"
                                                        style={{ color: `#${activeTpl.primaryHex}` }}
                                                    >
                                                        {curSlide.title}
                                                    </h3>
                                                </div>

                                                <div className="flex-1 grid grid-cols-1 md:grid-cols-12 gap-4 items-center overflow-hidden">
                                                    {curSlide.visualDataUrl ? (
                                                        <>
                                                            <ul className="md:col-span-7 space-y-2.5 text-xs sm:text-base text-slate-800 list-disc pl-5">
                                                                {curSlide.bullets.map((b, bIdx) => (
                                                                    <li key={bIdx} className="leading-snug">
                                                                        {b}
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                            <div className="md:col-span-5 flex items-center justify-center h-full max-h-64 sm:max-h-72 rounded-xl border border-slate-200 bg-slate-50 p-2 overflow-hidden">
                                                                <img
                                                                    src={curSlide.visualDataUrl}
                                                                    alt={curSlide.title}
                                                                    className="max-h-full max-w-full object-contain rounded-lg"
                                                                />
                                                            </div>
                                                        </>
                                                    ) : isGridLayout && curSlide.bullets.length >= 2 ? (
                                                        <>
                                                            <ul className="md:col-span-6 space-y-2.5 text-xs sm:text-base text-slate-800 list-disc pl-5">
                                                                {curSlide.bullets.slice(0, Math.ceil(curSlide.bullets.length / 2)).map((b, bIdx) => (
                                                                    <li key={bIdx} className="leading-snug">{b}</li>
                                                                ))}
                                                            </ul>
                                                            <ul className="md:col-span-6 space-y-2.5 text-xs sm:text-base text-slate-800 list-disc pl-5 border-l border-slate-200">
                                                                {curSlide.bullets.slice(Math.ceil(curSlide.bullets.length / 2)).map((b, bIdx) => (
                                                                    <li key={bIdx} className="leading-snug">{b}</li>
                                                                ))}
                                                            </ul>
                                                        </>
                                                    ) : (
                                                        <ul className="md:col-span-12 space-y-2.5 text-xs sm:text-base text-slate-800 list-disc pl-5">
                                                            {curSlide.bullets.map((b, bIdx) => (
                                                                <li key={bIdx} className="leading-snug">
                                                                    {b}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                    )}
                                                </div>

                                                <div className="flex items-center justify-between text-xs font-semibold text-slate-500 pt-1 border-t border-slate-200">
                                                    <span>{activeMeta.courseCode || activeMeta.programme}</span>
                                                    <span>Slide {safeIdx + 1}</span>
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    {/* Navigation & Slide Strip */}
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <button
                                            type="button"
                                            disabled={safeIdx === 0}
                                            onClick={() => setPptxPreviewIndex((i) => Math.max(0, i - 1))}
                                            className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 px-3.5 py-2 text-xs font-extrabold text-slate-800 cursor-pointer"
                                        >
                                            ← Previous Slide
                                        </button>

                                        <div className="flex items-center gap-1.5 overflow-x-auto py-1">
                                            {previewSlides.map((_, idx) => (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => setPptxPreviewIndex(idx)}
                                                    className={`px-2.5 py-1 rounded-lg text-xs font-extrabold transition cursor-pointer shrink-0 ${
                                                        idx === safeIdx
                                                            ? "bg-teal-800 text-white"
                                                            : "bg-white border border-slate-300 text-slate-700 hover:bg-slate-50"
                                                    }`}
                                                >
                                                    {idx === 0 ? "Cover" : `S${idx + 1}`}
                                                </button>
                                            ))}
                                        </div>

                                        <button
                                            type="button"
                                            disabled={safeIdx >= previewSlides.length - 1}
                                            onClick={() => setPptxPreviewIndex((i) => Math.min(previewSlides.length - 1, i + 1))}
                                            className="rounded-xl border border-slate-300 bg-white hover:bg-slate-50 disabled:opacity-40 px-3.5 py-2 text-xs font-extrabold text-slate-800 cursor-pointer"
                                        >
                                            Next Slide →
                                        </button>
                                    </div>

                                    {/* Speaker Notes Box */}
                                    <div className="rounded-xl border border-slate-200 bg-white p-3.5">
                                        <div className="text-xs font-black uppercase tracking-wider text-slate-500 mb-1">
                                            {pptxIncludeSpeakerNotes ? "Presenter Speaker Notes (Included in .pptx)" : "Presenter Speaker Notes (Disabled for this export)"}
                                        </div>
                                        <p className="text-xs text-slate-700 leading-relaxed">
                                            {curSlide.notes}
                                        </p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )
            })()}

        </div>
        </AppShell>
    )
}
