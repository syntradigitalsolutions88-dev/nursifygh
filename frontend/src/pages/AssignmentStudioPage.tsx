import { useEffect, useState } from "react"
import AppShell from "../components/shell/AppShell"
import { useAuth } from "../contexts/AuthContext"
import { openUpgradeModal } from "../components/UpgradeModal"
import api from "../api/client"
import {
    exportAssignmentDocx,
    exportAssignmentPdf,
    exportAssignmentPptx,
    PPTX_TEMPLATES,
    type AssignmentCoverMeta,
    type ExtraCoverField,
    type GroupMember,
    type PptxTemplateId,
} from "../utils/assignmentExport"

import { getProgramLabel, isAlliedHealthProgram, hasClinicalPractice, getRegulatoryCouncilCode } from "../types/api"
interface SchoolPreset {
    id: string
    label: string
    institution: string
    defaultDepartment: string
    citationStyle: string
    fontFamily: "Times New Roman" | "Arial"
    lineSpacing: "1.5" | "2.0"
}

const SCHOOL_PRESETS: SchoolPreset[] = [
    {
        id: "cohy",
        label: "College of Health, Yamfo (CoHY / UCC Affiliated)",
        institution: "College of Health, Yamfo",
        defaultDepartment: "Department of Health Sciences",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "1.5",
    },
    {
        id: "nmtc_moh",
        label: "MoH Nursing & Midwifery Training College (N&MC Standard)",
        institution: "Nursing and Midwifery Training College",
        defaultDepartment: "Department of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "1.5",
    },
    {
        id: "holy_family_berekum",
        label: "Holy Family NMTC, Berekum (CHAG / N&MC)",
        institution: "Holy Family Nursing and Midwifery Training College, Berekum",
        defaultDepartment: "Department of Nursing and Midwifery",
        citationStyle: "APA 7th Edition",
        fontFamily: "Times New Roman",
        lineSpacing: "1.5",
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
        id: "cohk",
        label: "College of Health and Well-Being, Kintampo (CoHK)",
        institution: "College of Health and Well-Being, Kintampo",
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
        label: "Valley View / Central / Pentecost / Christian Service Univ.",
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

const SAVED_SCHOOL_TEMPLATE_KEY = "nursifygh_school_cover_template_v1"

interface SavedSchoolTemplate {
    presetId: string
    institution: string
    department: string
    programme: string
    level: string
    indexNumber: string
    citationStyle: string
    fontFamily: "Times New Roman" | "Arial"
    lineSpacing: "1.5" | "2.0"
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
}

interface IntegrityReviewReport {
    readiness_score: number
    verdict_summary: string
    citation_audit: string[]
    personalization_prompts: string[]
    viva_questions: Array<{ question: string; model_answer: string }>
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
    assignmentType: "ESSAY" | "CARE_PLAN" | "CASE_STUDY" | "SEMINAR" | "PRACTICUM" | "PROPOSAL" | "LIT_REVIEW"
    citationStyle: string
    fontFamily: "Times New Roman" | "Arial"
    lineSpacing: "1.5" | "2.0"
    wordTarget: string
    topic: string
    content: string
}

const SAVED_ASSIGNMENTS_KEY = "nursifygh_saved_assignments_v1"

function loadSavedAssignments(): SavedAssignmentRecord[] {
    try {
        const raw = localStorage.getItem(SAVED_ASSIGNMENTS_KEY)
        if (!raw) return []
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) ? parsed : []
    } catch {
        return []
    }
}

function persistSavedAssignments(records: SavedAssignmentRecord[]): SavedAssignmentRecord[] {
    const trimmed = records.slice(0, 15)
    try {
        localStorage.setItem(SAVED_ASSIGNMENTS_KEY, JSON.stringify(trimmed))
        return trimmed
    } catch {
        // If storage quota is tight, keep latest 6 without heavy fields
        const compact = trimmed.slice(0, 6)
        try {
            localStorage.setItem(SAVED_ASSIGNMENTS_KEY, JSON.stringify(compact))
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

export default function AssignmentStudioPage() {
    const { user } = useAuth()
    const isAdminUser = Boolean(user?.is_staff || user?.is_superuser)
    if (!isAdminUser) {
        return (
            <div className="max-w-2xl mx-auto my-12 rounded-2xl border border-teal-200 bg-white p-8 text-center shadow-sm space-y-4">
                <span className="inline-block rounded-full bg-teal-50 border border-teal-200 px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-teal-800">
                    Coming Soon
                </span>
                <h2 className="text-2xl font-black text-slate-900">
                    Assignment &amp; Academic Studio Is Soon to Be Done
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                    We are finalizing institution cover templates, citation audits, and human-grade academic formatting before opening this hub to all students.
                </p>
                <div className="pt-2">
                    <a
                        href="/dashboard"
                        className="inline-flex items-center justify-center rounded-xl bg-teal-800 hover:bg-teal-900 px-5 py-2.5 text-sm font-extrabold text-white transition"
                    >
                        Back to Student Dashboard
                    </a>
                </div>
            </div>
        )
    }
    const isPro = Boolean(isAdminUser || user?.has_active_subscription || user?.is_staff || user?.is_superuser)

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
    const [studentName, setStudentName] = useState<string>(user?.full_name || "")
    const [indexNumber, setIndexNumber] = useState<string>("")
    const [groupName, setGroupName] = useState<string>("Group 1")
    const [groupMembers, setGroupMembers] = useState<GroupMember[]>([
        { name: user?.full_name || "", indexNumber: "" },
        { name: "", indexNumber: "" },
        { name: "", indexNumber: "" },
    ])

    const [assignmentType, setAssignmentType] = useState<"ESSAY" | "CARE_PLAN" | "CASE_STUDY" | "SEMINAR" | "PRACTICUM" | "PROPOSAL" | "LIT_REVIEW">("ESSAY")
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
        if (user.institution) {
            setInstitution((prev) =>
                !prev || prev === "College of Health / Tertiary Health Institution" || prev === "Nursing and Midwifery Training College"
                    ? user.institution
                    : prev
            )
        }
        if (user.program) {
            const label = getProgramLabel(user.program)
            setProgramme(label)
            if (isAlliedHealthProgram(user.program)) {
                setDepartment(`Department of ${label.replace(/\s*\([^)]*\)$/, "")}`)
            }
        }
        if (user.level) {
            setLevel(`Level ${user.level}`)
        }
        if (user.full_name) {
            setStudentName((prev) => prev || user.full_name)
            setGroupMembers((prev) =>
                prev.map((m, idx) => (idx === 0 && !m.name ? { ...m, name: user.full_name } : m))
            )
        }
    }, [user])

    useEffect(() => {
        try {
            const raw = localStorage.getItem(SAVED_SCHOOL_TEMPLATE_KEY)
            if (!raw) return
            const tpl = JSON.parse(raw) as SavedSchoolTemplate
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
            if (tpl.lineSpacing) setLineSpacing(tpl.lineSpacing)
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

    const handleSaveSchoolTemplate = () => {
        try {
            const payload: SavedSchoolTemplate = {
                presetId,
                institution,
                department,
                programme,
                level,
                indexNumber,
                citationStyle,
                fontFamily,
                lineSpacing,
                includeDeclaration,
                declarationText,
                extraCoverFields,
                crestDataUrl: crestDataUrl || undefined,
            affiliateCrestDataUrl: affiliateCrestDataUrl || undefined,
            coverLayout,
            logoPlacement,
            metaAlign,
            showPageBorder,
            allCapsHeadings,
                crestName: crestName || undefined,
            }
            localStorage.setItem(SAVED_SCHOOL_TEMPLATE_KEY, JSON.stringify(payload))
            setSchoolTemplateSaved(true)
            setTimeout(() => setSchoolTemplateSaved(false), 2600)
        } catch {
            // ignore storage quota errors
        }
    }

    const handleRunIntegrityCoach = async () => {
        if (!generatedContent.trim()) return
        setReviewError("")
        setReviewLoading(true)
        try {
            const res = await api.post("/academics/assignment-review/", {
                topic: topic.trim(),
                content: generatedContent.trim(),
                citation_style: citationStyle,
                programme,
                institution,
                extra_instructions: extraInstructions.trim(),
            })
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
    const [fontFamily, setFontFamily] = useState<"Times New Roman" | "Arial">("Times New Roman")
    const [lineSpacing, setLineSpacing] = useState<"1.5" | "2.0">("1.5")
    const [wordTarget, setWordTarget] = useState<string>("1200-1500 words")
    const [paperApproach, setPaperApproach] = useState<string>("Analytical & Explanatory")

    const [topic, setTopic] = useState<string>("")
    const [extraInstructions, setExtraInstructions] = useState<string>("")
    const [referenceNotes, setReferenceNotes] = useState<string>("")

    const [deepResearch, setDeepResearch] = useState<boolean>(true)
    const [selectedPptxTemplate, setSelectedPptxTemplate] = useState<PptxTemplateId>("visual_clinical_rounds")
    const [formattedPaperTitle, setFormattedPaperTitle] = useState<string>("")
    const [loading, setLoading] = useState<boolean>(false)
    const [errorMsg, setErrorMsg] = useState<string>("")
    const [generatedContent, setGeneratedContent] = useState<string>("")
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
        loadSavedAssignments()
    )

    const saveCurrentAssignmentToHistory = (contentText: string) => {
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
            assignmentType,
            citationStyle,
            fontFamily,
            lineSpacing,
            wordTarget,
            topic: cleanTopic,
            content: contentText.trim(),
        }
        setSavedAssignments((prev) => {
            const withoutDup = prev.filter(
                (item) => item.topic.toLowerCase() !== cleanTopic.toLowerCase() || item.courseCode !== courseCode
            )
            return persistSavedAssignments([newRecord, ...withoutDup])
        })
    }

    const handleReopenSaved = (rec: SavedAssignmentRecord) => {
        setPresetId(rec.presetId || "nmtc_moh")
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
        setGroupMembers(
            rec.groupMembers && rec.groupMembers.length > 0
                ? rec.groupMembers
                : [{ name: rec.studentName || "", indexNumber: rec.indexNumber || "" }]
        )
        setAssignmentType(rec.assignmentType)
        setCitationStyle(rec.citationStyle)
        setFontFamily(rec.fontFamily)
        setLineSpacing(rec.lineSpacing)
        setWordTarget(rec.wordTarget)
        setTopic(rec.topic)
        setGeneratedContent(rec.content)
        setErrorMsg("")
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
            label: `In-text citations and reference list match ${citationStyle} (${fontFamily}, ${lineSpacing} spacing)`,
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
            setFontFamily(found.fontFamily)
            setLineSpacing(found.lineSpacing)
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
        try {
            const res = await api.post("/academics/assignment-generate/", {
                preset_id: presetId,
                institution,
                department,
                programme,
                level,
                course_code: courseCode,
                course_title: courseTitle,
                assignment_type: assignmentType,
                paper_approach: paperApproach,
                citation_style: citationStyle,
                word_target: wordTarget,
                deep_research: deepResearch,
                extra_instructions: [
                    `Paper approach: ${paperApproach}.`,
                    extraInstructions.trim(),
                ].filter(Boolean).join(" "),
                topic: topic.trim(),
                reference_notes: referenceNotes.trim(),
            })
            const text = String(res.data?.content || "").trim()
            if (!text) {
                throw new Error("Empty assignment returned. Please try again.")
            }
            const cleanTitle = String(res.data?.title || "").trim()
            if (cleanTitle) setFormattedPaperTitle(cleanTitle)
            setGeneratedContent(text)
            saveCurrentAssignmentToHistory(text)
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
                setGeneratedContent(revised)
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

    const handleRemoveCrest = () => {
        setCrestDataUrl("")
        setCrestName("")
    }

    const buildCoverMeta = (): AssignmentCoverMeta => ({
        institution: institution.trim() || "Tertiary Health Institution",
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
        lecturerName: lecturerName.trim(),
        submissionDate: submissionDate.trim(),
        citationStyle,
        fontFamily,
        lineSpacing,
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
    })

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
                {/* Header Banner */}
                <div className="rounded-2xl border border-teal-200/80 bg-gradient-to-br from-teal-900 via-teal-800 to-emerald-900 p-5 sm:p-6 text-white shadow-sm">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-teal-100">
                                Print-Ready Academic Studio
                            </span>
                            <h1 className="mt-2 text-xl sm:text-2xl font-extrabold tracking-tight">
                                {isAllied ? "School-Compliant Assignment & Academic Studio" : "School-Compliant Assignment & Care Plan Studio"}
                            </h1>
                            <p className="mt-1 text-xs sm:text-sm text-teal-100/90 max-w-2xl">
                                {isAllied ? "Build submission-ready essays, research briefs, case analyses, and seminar reports with your school cover page, crest, margins, and APA 7th, Vancouver, or Harvard citations." : "Build submission-ready nursing and midwifery essays, NANDA-I care plans, clinical case studies, and seminar briefs with your school cover page, crest, margins, and APA 7th, Vancouver, or Harvard citations."}
                            </p>
                        </div>
                        <div className="flex flex-wrap gap-2 text-xs font-semibold">
                            <span className="rounded-lg bg-white/10 px-3 py-1.5 border border-white/15">
                                1-Inch Margins • {fontFamily}
                            </span>
                            <span className="rounded-lg bg-white/10 px-3 py-1.5 border border-white/15">
                                PDF • DOCX • PPTX Export
                            </span>
                        </div>
                    </div>
                </div>

                {/* Main Split Grid: Configuration on Left, Live Cover & Document Preview on Right */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    {/* Left Column: School Rules & Prompt Form */}
                    <div className="lg:col-span-7 space-y-4">
                        {/* Card 1: Institutional Cover Page & Formatting Rules */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
                            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                                <div>
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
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
                                            <p className="text-[11px] text-slate-500">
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
                                            <span className="block text-[11px] font-bold text-slate-700">
                                                Affiliate / MoH Second Crest (Optional)
                                            </span>
                                            <span className="text-[10px] text-slate-500">
                                                {affiliateCrestName || "For UCC/KNUST-affiliated colleges or MoH dual-logo covers"}
                                            </span>
                                        </div>
                                        <div className="flex items-center gap-1.5">
                                            <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-800 hover:bg-slate-100">
                                                {affiliateCrestDataUrl ? "Change 2nd Logo" : "+ 2nd Logo"}
                                                <input type="file" accept="image/*" onChange={handleAffiliateCrestUpload} className="hidden" />
                                            </label>
                                            {affiliateCrestDataUrl && (
                                                <button
                                                    type="button"
                                                    onClick={() => { setAffiliateCrestDataUrl(""); setAffiliateCrestName("") }}
                                                    className="rounded-lg border border-rose-200 bg-rose-50 px-2 py-1 text-[11px] font-bold text-rose-700"
                                                >
                                                    Clear
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                </div>

                                <div className="sm:col-span-2 rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5">
                                    <span className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                                        Cover Page Layout &amp; Alignment (Synced to PDF, DOCX &amp; Preview)
                                    </span>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                                        <div>
                                            <label className="block text-[10px] font-bold text-slate-600 mb-1">Layout Style</label>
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
                                            <label className="block text-[10px] font-bold text-slate-600 mb-1">Logo Position</label>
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
                                            <label className="block text-[10px] font-bold text-slate-600 mb-1">Details Alignment</label>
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
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Lecturer / Preceptor Name
                                    </label>
                                    <input
                                        type="text"
                                        value={lecturerName}
                                        onChange={(e) => setLecturerName(e.target.value)}
                                        placeholder="e.g. Mr. Kwame Mensah"
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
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
                                            onClick={() => setSubmissionMode("INDIVIDUAL")}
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
                                            onClick={() => setSubmissionMode("GROUP")}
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
                            <div className="pt-2 border-t border-slate-100 grid grid-cols-3 gap-2.5">
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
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
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                        Font Standard
                                    </label>
                                    <select
                                        value={fontFamily}
                                        onChange={(e) => setFontFamily(e.target.value as "Times New Roman" | "Arial")}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none"
                                    >
                                        <option value="Times New Roman">Times New Roman 12pt</option>
                                        <option value="Arial">Arial 12pt</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-[11px] font-bold text-slate-700 mb-1">
                                        Line Spacing
                                    </label>
                                    <select
                                        value={lineSpacing}
                                        onChange={(e) => setLineSpacing(e.target.value as "1.5" | "2.0")}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-2.5 py-2 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none"
                                    >
                                        <option value="1.5">1.5 Spacing</option>
                                        <option value="2.0">Double (2.0)</option>
                                    </select>
                                </div>
                            </div>

                            <div className="pt-2 border-t border-slate-100 space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                                        Cover Page Fields &amp; School Rules
                                    </span>
                                    <label className="flex items-center gap-1.5 text-[11px] font-semibold text-slate-600 cursor-pointer">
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
                                        <label className="block text-[11px] font-semibold text-slate-600 mb-1">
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

                                <div className="space-y-1.5">
                                    <span className="block text-[11px] font-bold text-slate-700">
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
                                                    className="inline-flex items-center gap-1 rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[11px] text-slate-800"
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

                        {/* Card 2: Assignment Template & Question */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4">
                            <div className="border-b border-slate-100 pb-3">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                                    Step 2 • Template &amp; Assignment Prompt
                                </span>
                                <h2 className="text-base font-bold text-slate-900">
                                    Select Format &amp; Enter Question
                                </h2>
                            </div>

                            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                {[
                                    { id: "ESSAY", label: "Term Paper / Essay" },
                                    ...(isAllied ? [] : [{ id: "CARE_PLAN", label: "NANDA Care Plan" }]),
                                    { id: "CASE_STUDY", label: isAllied && !hasClinicalPractice(user?.program) ? "Case Study" : "Clinical Case Study" },
                                    { id: "SEMINAR", label: "Seminar Brief" },
                                    { id: "PRACTICUM", label: "Practicum Report" },
                                    { id: "PROPOSAL", label: "Research Proposal" },
                                    { id: "LIT_REVIEW", label: "Literature Review" },
                                ].map((t) => (
                                    <button
                                        key={t.id}
                                        type="button"
                                        onClick={() =>
                                            setAssignmentType(t.id as "ESSAY" | "CARE_PLAN" | "CASE_STUDY" | "SEMINAR" | "PRACTICUM" | "PROPOSAL" | "LIT_REVIEW")
                                        }
                                        className={`rounded-xl border px-2.5 py-2.5 text-xs font-bold text-center transition ${
                                            assignmentType === t.id
                                                ? "border-teal-700 bg-teal-50 text-teal-900 shadow-2xs"
                                                : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-white"
                                        }`}
                                    >
                                        {t.label}
                                    </button>
                                ))}
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Assignment Question / Topic *
                                </label>
                                <textarea
                                    rows={3}
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    placeholder="Paste the exact assignment question or topic given by your lecturer..."
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2.5 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                />
                            </div>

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
                                        onChange={(e) => setWordTarget(e.target.value)}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    >
                                        <option value="800-1000 words (Concise)">800–1,000 words (Short Brief)</option>
                                        <option value="1200-1500 words">1,200–1,500 words (Standard)</option>
                                        <option value="1800-2500 words (Comprehensive)">1,800–2,500 words (In-Depth)</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Lecturer Rubric / Specific Instructions (Optional)
                                    </label>
                                    <input
                                        type="text"
                                        value={extraInstructions}
                                        onChange={(e) => setExtraInstructions(e.target.value)}
                                        placeholder="e.g. Include at least 5 references from 2020–2026"
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-xs font-bold text-slate-700 mb-1">
                                    Paste Lecture Notes / Patient Vitals / Source Handout (Optional)
                                </label>
                                <textarea
                                    rows={3}
                                    value={referenceNotes}
                                    onChange={(e) => setReferenceNotes(e.target.value)}
                                    placeholder="Optional: paste any class handout points, case vitals, or specific readings you want woven into the paper..."
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                />
                            </div>

                            {errorMsg && (
                                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                                    {errorMsg}
                                </div>
                            )}

                            <label className="flex items-start gap-2.5 rounded-xl border border-teal-200 bg-teal-50/70 p-3 text-xs text-slate-800 cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={deepResearch}
                                    onChange={(e) => setDeepResearch(e.target.checked)}
                                    className="mt-0.5 h-4 w-4 accent-teal-700 rounded cursor-pointer"
                                />
                                <span>
                                    <strong className="text-teal-950">Active Deep Research &amp; Full Word-Count Engine:</strong>{" "}
                                    Expands all sections to full university depth with verified Ghana MoH/GHS, WHO, and textbook citations.
                                </span>
                            </label>

                            <button
                                type="button"
                                onClick={handleGenerate}
                                disabled={loading}
                                className="w-full rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 px-4 py-3 text-sm font-extrabold text-white shadow-sm transition cursor-pointer"
                            >
                                {loading
                                    ? "Formatting & Writing Academic Paper..."
                                    : "Generate Print-Ready Assignment →"}
                            </button>
                        </div>
                    </div>

                    {/* Right Column: Live Institutional Cover Preview & Export Suite */}
                    <div className="lg:col-span-5 space-y-4">
                        {/* Live Cover Page Mockup */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
                            <div className="flex items-center justify-between">
                                <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                                    Live Cover Page Preview
                                </span>
                                <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-[11px] font-semibold text-slate-600">
                                    A4 • 1&quot; Margins
                                </span>
                            </div>

                            <div
                                className="rounded-xl border border-slate-300 bg-slate-50/70 p-5 text-center space-y-2.5"
                                style={{ fontFamily: fontFamily === "Times New Roman" ? "Georgia, serif" : "sans-serif" }}
                            >
                                <p className="text-xs sm:text-sm font-bold uppercase tracking-wide text-slate-900">
                                    {institution || "INSTITUTION NAME"}
                                </p>
                                <p className="text-[11px] sm:text-xs font-semibold uppercase text-slate-700">
                                    {department || "FACULTY / DEPARTMENT"}
                                </p>
                                {showProgrammeLevel && (programme.trim() || level.trim()) && (
                                    <p className="text-[11px] text-slate-600">
                                        {[programme.trim(), level.trim() ? `(${level.trim()})` : ""].filter(Boolean).join(" ")}
                                    </p>
                                )}

                                {crestDataUrl && (
                                    <div className="flex justify-center py-1">
                                        <img
                                            src={crestDataUrl}
                                            alt="Cover page school logo preview"
                                            className="h-16 w-16 object-contain rounded border border-slate-200 bg-white p-1"
                                        />
                                    </div>
                                )}

                                <div className="my-3 border-y border-slate-300 py-3 space-y-1.5">
                                    <p className="text-xs font-bold uppercase text-slate-900">
                                        {[courseCode, courseTitle].filter(Boolean).join(": ") || "COURSE CODE & TITLE"}
                                    </p>
                                    <p className="text-xs sm:text-sm font-bold text-slate-800">
                                        {topic.trim() || "Your Assignment Question / Title Appears Here"}
                                    </p>
                                </div>

                                <div className="text-left text-[11px] text-slate-700 space-y-1 pt-1">
                                    {submissionMode === "GROUP" ? (
                                        <>
                                            {groupName.trim() && (
                                                <p>
                                                    <strong>Group:</strong> {groupName.trim()}
                                                </p>
                                            )}
                                            {(groupMembers.some((m) => m.name.trim()) || studentName.trim()) && (
                                                <p>
                                                    <strong>Members:</strong>{" "}
                                                    {groupMembers
                                                        .filter((m) => m.name.trim())
                                                        .map((m) => `${m.name}${showIndexNumber && m.indexNumber ? ` (${m.indexNumber})` : ""}`)
                                                        .join(", ") || studentName.trim()}
                                                </p>
                                            )}
                                        </>
                                    ) : (
                                        <>
                                            {(studentName.trim() || showBlankLinesWhenEmpty) && (
                                                <p>
                                                    <strong>Student:</strong> {studentName.trim() || "________________________"}
                                                </p>
                                            )}
                                            {showIndexNumber && (indexNumber.trim() || showBlankLinesWhenEmpty) && (
                                                <p>
                                                    <strong>Index No:</strong> {indexNumber.trim() || "________________________"}
                                                </p>
                                            )}
                                        </>
                                    )}
                                    {showLecturer && (lecturerName.trim() || showBlankLinesWhenEmpty) && (
                                        <p>
                                            <strong>Lecturer:</strong> {lecturerName.trim() || "________________________"}
                                        </p>
                                    )}
                                    {extraCoverFields.map((ef, idx) => (
                                        <p key={`${ef.label}-${idx}`}>
                                            <strong>{ef.label}:</strong> {ef.value}
                                        </p>
                                    ))}
                                    {showCitationStyle && (
                                        <p>
                                            <strong>Format:</strong> {citationStyle} • {lineSpacing} spacing
                                        </p>
                                    )}
                                    {showSubmissionDate && (submissionDate.trim() || showBlankLinesWhenEmpty) && (
                                        <p>
                                            <strong>Date:</strong> {submissionDate.trim() || "________________________"}
                                        </p>
                                    )}
                                    {includeDeclaration && (
                                        <p className="pt-1 border-t border-slate-200 text-[10px] italic text-slate-600">
                                            {declarationText}
                                        </p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Reference & Citation Builder */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
                            <div className="flex items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                                <div>
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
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
                                <span className="text-[11px] font-bold text-slate-500">Quick Insert:</span>
                                {quickSourcePresets.map((preset) => (
                                    <button
                                        key={preset.label}
                                        type="button"
                                        onClick={() => handleInsertSourcePreset(preset.snippet)}
                                        className="rounded-lg border border-teal-200 bg-teal-50/80 hover:bg-teal-100 px-2.5 py-1 text-[11px] font-bold text-teal-900 transition cursor-pointer"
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

                        {/* Saved Assignments on This Device */}
                        {savedAssignments.length > 0 && (
                            <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
                                <div className="flex items-center justify-between">
                                    <div>
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                                            Device History (Offline Safe)
                                        </span>
                                        <h3 className="text-sm font-bold text-slate-900">
                                            Saved Assignments ({savedAssignments.length})
                                        </h3>
                                    </div>
                                </div>
                                <div className="space-y-2 max-h-64 overflow-y-auto pr-1">
                                    {savedAssignments.map((rec) => (
                                        <div
                                            key={rec.id}
                                            className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-2"
                                        >
                                            <div className="flex items-start justify-between gap-2">
                                                <div className="min-w-0">
                                                    <p className="text-xs font-bold text-slate-900 line-clamp-2">
                                                        {rec.topic}
                                                    </p>
                                                    <p className="text-[11px] text-slate-600 mt-0.5 truncate">
                                                        {[rec.courseCode, rec.institution].filter(Boolean).join(" • ")} • {rec.savedAt}
                                                    </p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteSaved(rec.id)}
                                                    className="shrink-0 rounded-md px-2 py-0.5 text-[11px] font-bold text-rose-700 hover:bg-rose-100 cursor-pointer"
                                                >
                                                    Delete
                                                </button>
                                            </div>
                                            <div className="flex flex-wrap gap-1.5">
                                                <button
                                                    type="button"
                                                    onClick={() => handleReopenSaved(rec)}
                                                    className="rounded-lg border border-teal-700 bg-white hover:bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-900 cursor-pointer"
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
                                                    className="rounded-lg bg-rose-600 hover:bg-rose-700 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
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
                                                    className="rounded-lg bg-blue-700 hover:bg-blue-800 px-2.5 py-1 text-[11px] font-bold text-white cursor-pointer"
                                                >
                                                    DOCX
                                                </button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        )}

                        {/* Generated Document & Print Export Actions */}
                        {generatedContent && (
                            <div className="rounded-2xl border border-emerald-200 bg-white p-4 sm:p-5 shadow-xs space-y-3">
                                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                                    <div>
                                        <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-700">
                                            Ready to Print &amp; Submit
                                        </span>
                                        <h3 className="text-sm font-bold text-slate-900">
                                            Download Formatted Files ({generatedContent.trim().split(/\s+/).filter(Boolean).length.toLocaleString()} words)
                                        </h3>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <button
                                            type="button"
                                            onClick={() => setPreviewOpen(true)}
                                            className="rounded-lg border border-teal-700 bg-teal-50 hover:bg-teal-100 px-3 py-1 text-xs font-bold text-teal-900 cursor-pointer"
                                        >
                                            Print Preview &amp; Checklist
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleCopy}
                                            className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700 cursor-pointer"
                                        >
                                            {copied ? "Copied!" : "Copy Text"}
                                        </button>
                                    </div>
                                </div>

                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                    <button
                                        type="button"
                                        onClick={() => { if (requireProForExport("Print PDF downloads")) exportAssignmentPdf(buildCoverMeta(), generatedContent) }}
                                        className="rounded-xl bg-rose-600 hover:bg-rose-700 px-3 py-2.5 text-xs font-extrabold text-white shadow-2xs cursor-pointer"
                                    >
                                        Download Print PDF
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => { if (requireProForExport("Word (.docx) downloads")) exportAssignmentDocx(buildCoverMeta(), generatedContent) }}
                                        className="rounded-xl bg-blue-700 hover:bg-blue-800 px-3 py-2.5 text-xs font-extrabold text-white shadow-2xs cursor-pointer"
                                    >
                                        Download Word (.docx)
                                    </button>
                                </div>

                                {/* 8-Template PowerPoint Presentation Studio */}
                                <div className="rounded-xl border border-amber-200/90 bg-amber-50/50 p-3 space-y-2.5">
                                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                                        <div>
                                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-800">
                                                PowerPoint Presentation Studio (8 Templates)
                                            </span>
                                            <p className="text-[11px] text-slate-600">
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
                                                        <span className="text-[11px] font-extrabold text-slate-900 truncate">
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
                                                    <p className="mt-0.5 text-[10px] text-slate-600 line-clamp-2">
                                                        {tpl.description}
                                                    </p>
                                                </button>
                                            )
                                        })}
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => {
                                            if (!requireProForExport("PowerPoint (.pptx) presentation downloads")) return
                                            exportAssignmentPptx(
                                                buildCoverMeta(),
                                                generatedContent,
                                                selectedPptxTemplate
                                            )
                                        }}
                                        className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 px-3.5 py-2.5 text-xs font-extrabold text-white shadow-2xs cursor-pointer"
                                    >
                                        Download PowerPoint (.pptx) — {PPTX_TEMPLATES.find((t) => t.id === selectedPptxTemplate)?.name}
                                    </button>
                                </div>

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
                                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-800">
                                                    Academic Integrity &amp; Oral Defense Readiness
                                                </span>
                                                <h4 className="text-sm sm:text-base font-black text-slate-900">
                                                    Rubric &amp; Citation Audit Report
                                                </h4>
                                            </div>
                                            <span className="rounded-full bg-teal-800 px-3 py-1 text-xs font-black text-white">
                                                Readiness: {reviewReport.readiness_score}/100
                                            </span>
                                        </div>

                                        <p className="text-xs sm:text-sm text-slate-800 leading-relaxed">
                                            {reviewReport.verdict_summary}
                                        </p>

                                        {reviewReport.citation_audit.length > 0 && (
                                            <div className="rounded-xl border border-slate-200 bg-white p-3 space-y-1.5">
                                                <p className="text-xs font-extrabold uppercase tracking-wide text-slate-800">
                                                    Citation &amp; Reference Hygiene Check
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
                        )}
                    </div>
                </div>
                {/* Print-Ready Document Preview Modal with Submission Checklist */}
                {previewOpen && generatedContent && (
                    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-3 sm:p-6 overflow-y-auto">
                        <div className="my-auto w-full max-w-5xl rounded-2xl border border-slate-200 bg-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
                            {/* Modal Top Bar */}
                            <div className="shrink-0 z-10 flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 bg-slate-50 px-4 py-3">
                                <div>
                                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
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

                            {/* Modal Body: Paper Sheet + Submission Checklist */}
                            <div className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-12 gap-4 p-4 sm:p-6 overflow-y-auto">
                                {/* A4 Sheet Preview */}
                                <div
                                    className="lg:col-span-8 rounded-xl border border-slate-300 bg-white p-6 sm:p-8 text-slate-900 shadow-inner space-y-6"
                                    style={{
                                        fontFamily: fontFamily === "Times New Roman" ? "Georgia, serif" : "sans-serif",
                                        lineHeight: lineSpacing === "2.0" ? 2.0 : 1.5,
                                    }}
                                >
                                    {/* Cover Page Block */}
                                    <div className="border-b-2 border-dashed border-slate-300 pb-6 text-center space-y-2.5">
                                        <p className="text-sm sm:text-base font-bold uppercase tracking-wide">
                                            {institution || "INSTITUTION NAME"}
                                        </p>
                                        <p className="text-xs sm:text-sm font-semibold uppercase text-slate-700">
                                            {department || "FACULTY / DEPARTMENT"}
                                        </p>
                                        <p className="text-xs text-slate-600">
                                            {programme} ({level})
                                        </p>

                                        {crestDataUrl && (
                                            <div className="flex justify-center py-2">
                                                <img
                                                    src={crestDataUrl}
                                                    alt="School crest on print preview"
                                                    className="h-20 w-20 object-contain rounded border border-slate-200 bg-white p-1"
                                                />
                                            </div>
                                        )}

                                        <div className="my-4 border-y border-slate-300 py-3 space-y-1">
                                            <p className="text-xs sm:text-sm font-bold uppercase">
                                                {[courseCode, courseTitle].filter(Boolean).join(": ") || "COURSE CODE & TITLE"}
                                            </p>
                                            <p className="text-sm sm:text-base font-bold">
                                                {topic.trim() || "Assignment Title"}
                                            </p>
                                        </div>

                                        <div className="text-left text-xs text-slate-800 space-y-1 max-w-lg mx-auto">
                                            {submissionMode === "GROUP" ? (
                                                <>
                                                    <p>
                                                        <strong>Group:</strong> {groupName || "Group 1"}
                                                    </p>
                                                    {groupMembers
                                                        .filter((m) => m.name.trim() || m.indexNumber.trim())
                                                        .map((m, idx) => (
                                                            <p key={idx}>
                                                                <strong>Member {idx + 1}:</strong> {m.name || "Member"}{" "}
                                                                {m.indexNumber ? `— Index No: ${m.indexNumber}` : ""}
                                                            </p>
                                                        ))}
                                                </>
                                            ) : (
                                                <>
                                                    <p>
                                                        <strong>Student Name:</strong> {studentName || "________________________"}
                                                    </p>
                                                    <p>
                                                        <strong>Index Number:</strong> {indexNumber || "________________________"}
                                                    </p>
                                                </>
                                            )}
                                            <p>
                                                <strong>Lecturer / Preceptor:</strong> {lecturerName || "________________________"}
                                            </p>
                                            <p>
                                                <strong>Citation &amp; Layout:</strong> {citationStyle} • {fontFamily} • {lineSpacing} spacing
                                            </p>
                                            <p>
                                                <strong>Submission Date:</strong> {submissionDate}
                                            </p>
                                        </div>
                                    </div>

                                    {/* Formatted Body Preview */}
                                    <div className="space-y-3 text-xs sm:text-sm text-slate-800">
                                        {generatedContent.split(/\r?\n/).map((rawLine, idx) => {
                                            const trimmed = rawLine.trim()
                                            if (!trimmed) return <div key={idx} className="h-2" />
                                            if (trimmed.includes("|") && trimmed.split("|").filter((c) => c.trim()).length >= 2) {
                                                const cells = trimmed
                                                    .replace(/^\|/, "")
                                                    .replace(/\|$/, "")
                                                    .split("|")
                                                    .map((c) => c.trim())
                                                if (cells.every((c) => /^[:\-\s]+$/.test(c))) return null
                                                return (
                                                    <div
                                                        key={idx}
                                                        className="grid gap-1 rounded border border-slate-300 bg-slate-50 px-2.5 py-1.5 text-[11px]"
                                                        style={{ gridTemplateColumns: `repeat(${cells.length}, minmax(0, 1fr))` }}
                                                    >
                                                        {cells.map((cell, cIdx) => (
                                                            <span key={cIdx} className="break-words">
                                                                {cell.replace(/\*\*/g, "")}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )
                                            }
                                            if (/^#{1,4}\s+/.test(trimmed)) {
                                                return (
                                                    <h4 key={idx} className="pt-2 text-sm sm:text-base font-bold text-slate-900">
                                                        {trimmed.replace(/^#{1,4}\s+/, "").replace(/\*\*/g, "")}
                                                    </h4>
                                                )
                                            }
                                            return (
                                                <p key={idx} className="text-justify">
                                                    {trimmed.replace(/\*\*/g, "")}
                                                </p>
                                            )
                                        })}
                                    </div>
                                </div>

                                {/* Submission Checklist Sidebar */}
                                <div className="lg:col-span-4 rounded-xl border border-slate-200 bg-slate-50 p-4 space-y-3 h-fit">
                                    <div className="flex items-center justify-between">
                                        <h4 className="text-xs font-extrabold uppercase tracking-wider text-teal-800">
                                            Submission Checklist
                                        </h4>
                                        <span className="rounded-full bg-teal-100 px-2.5 py-0.5 text-[11px] font-bold text-teal-900">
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

            </div>
        </AppShell>
    )
}
