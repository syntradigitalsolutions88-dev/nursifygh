import { useEffect, useMemo, useRef, useState } from "react"
import { Link } from "react-router-dom"
import AppShell from "../components/shell/AppShell"
import { useAuth } from "../contexts/AuthContext"
import api from "../api/client"
import { getProgramLabel, isAlliedHealthProgram } from "../types/api"
import {
    PPTX_TEMPLATES,
    buildPptxPreviewSlides,
    enrichMetaWithRealSlideImages,
    exportAssignmentPptx,
    formatInstitutionTitleCase,
    parseUploadedPptxTemplate,
    loadPresetMsTemplatePhotos,
    searchRealSlidePhotoChoices,
    searchSingleRealSlidePhoto,
    type AssignmentCoverMeta,
    type PptxPreviewSlide,
    type PptxTemplateId,
    type PptxTemplateOption,
} from "../utils/assignmentExport"

interface SavedAssignmentLite {
    id: string
    savedAt: string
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
    groupMembers: Array<{ name: string; indexNumber: string }>
    citationStyle: string
    fontFamily: string
    lineSpacing: "1.0" | "1.15" | "1.5" | "2.0"
    topic: string
    content: string
}

function loadSavedAssignmentsForUser(userId?: string | number | null): SavedAssignmentLite[] {
    try {
        const key = userId ? `nursifygh_saved_assignments_v2_${userId}` : "nursifygh_saved_assignments_v2_guest"
        const raw = localStorage.getItem(key)
        if (!raw) return []
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) ? parsed : []
    } catch {
        return []
    }
}

function saveDeckToLocalHistory(
    userId: string | number | null | undefined,
    record: Omit<SavedAssignmentLite, "id" | "savedAt">
): SavedAssignmentLite[] {
    const key = userId ? `nursifygh_saved_assignments_v2_${userId}` : "nursifygh_saved_assignments_v2_guest"
    const existing = loadSavedAssignmentsForUser(userId)
    const entry: SavedAssignmentLite = {
        ...record,
        id: `deck_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        savedAt: new Date().toISOString(),
    }
    const deduped = existing.filter(
        (item) => !(item.topic.trim().toLowerCase() === entry.topic.trim().toLowerCase() && (item.courseCode || "") === (entry.courseCode || ""))
    )
    const updated = [entry, ...deduped].slice(0, 15)
    try {
        localStorage.setItem(key, JSON.stringify(updated))
    } catch {
        // ignore quota errors
    }
    return updated
}

function loadSavedSchoolDefaults(): Partial<AssignmentCoverMeta> {
    try {
        const keys = Object.keys(localStorage).filter((k) => k.startsWith("nursifygh_school_template"))
        for (const k of keys) {
            const raw = localStorage.getItem(k)
            if (!raw) continue
            const parsed = JSON.parse(raw)
            if (parsed && typeof parsed === "object") {
                return parsed as Partial<AssignmentCoverMeta>
            }
        }
    } catch {
        // ignore storage errors
    }
    return {}
}

export default function PowerPointStudioPage() {
    const { user } = useAuth()
    const isAllied = isAlliedHealthProgram(user?.program)
    const savedDefaults = useMemo(() => loadSavedSchoolDefaults(), [])

    const [savedPapers, setSavedPapers] = useState<SavedAssignmentLite[]>([])
    const [topic, setTopic] = useState<string>("")
    const [courseCode, setCourseCode] = useState<string>("")
    const [courseTitle, setCourseTitle] = useState<string>("")
    const [institution, setInstitution] = useState<string>(
        savedDefaults.institution || (user as { institution?: string } | null)?.institution || "Nursing and Midwifery Training College"
    )
    const [department, setDepartment] = useState<string>(
        savedDefaults.department || (isAllied ? "Department of Allied Health Sciences" : "Department of Nursing and Midwifery")
    )
    const [programme, setProgramme] = useState<string>(
        savedDefaults.programme || getProgramLabel(user?.program) || "Nursing & Health Sciences"
    )
    const [level, setLevel] = useState<string>(
        savedDefaults.level || (user?.level ? `Level ${user.level}` : "Level 200")
    )
    const [studentName, setStudentName] = useState<string>(
        savedDefaults.studentName || (user as { full_name?: string; name?: string } | null)?.full_name || ""
    )
    const [indexNumber, setIndexNumber] = useState<string>(savedDefaults.indexNumber || "")
    const [lecturerName, setLecturerName] = useState<string>(savedDefaults.lecturerName || "")
    const [submissionDate, setSubmissionDate] = useState<string>(
        savedDefaults.submissionDate ||
            new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" })
    )
    const [crestDataUrl, setCrestDataUrl] = useState<string>(savedDefaults.crestDataUrl || "")
    const [slideCountTarget, setSlideCountTarget] = useState<number>(8)
    const [sourceNotes, setSourceNotes] = useState<string>("")
    const [showSourceDrawer, setShowSourceDrawer] = useState<boolean>(false)

    const [selectedTemplate, setSelectedTemplate] = useState<PptxTemplateId>("ms_ppt_facet")
    const [customUploadedTemplate, setCustomUploadedTemplate] = useState<PptxTemplateOption | null>(null)
    const [customPrimaryHex, setCustomPrimaryHex] = useState<string>("")
    const [customAccentHex, setCustomAccentHex] = useState<string>("")
    const [polishingNotes, setPolishingNotes] = useState<boolean>(false)
    const [includeVisuals, setIncludeVisuals] = useState<boolean>(true)
    const [programmeFocusMode, setProgrammeFocusMode] = useState<"auto" | "programme_specific" | "general_course">("auto")
    const [includeSpeakerNotes, setIncludeSpeakerNotes] = useState<boolean>(true)
    const pptxTemplateInputRef = useRef<HTMLInputElement | null>(null)

    const [slides, setSlides] = useState<PptxPreviewSlide[]>([])
    const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0)
    const [rawDeckMarkdown, setRawDeckMarkdown] = useState<string>("")

    const [generating, setGenerating] = useState<boolean>(false)
    const [errorMsg, setErrorMsg] = useState<string>("")
    const [statusBanner, setStatusBanner] = useState<string>("")
    const [notesCopied, setNotesCopied] = useState<boolean>(false)

    // Full-Deck Slide Show Preview & Single-Slide Real Photo Fetch
    const [fullPreviewOpen, setFullPreviewOpen] = useState<boolean>(false)
    const [singlePhotoLoading, setSinglePhotoLoading] = useState<boolean>(false)
    const [picModalOpen, setPicModalOpen] = useState<boolean>(false)
    const [picTargetSlideIdx, setPicTargetSlideIdx] = useState<number>(0)
    const [picPosition, setPicPosition] = useState<"right" | "left" | "top" | "bottom">("right")
    const [picCaption, setPicCaption] = useState<string>("")
    const [picSearchQuery, setPicSearchQuery] = useState<string>("")
    const [picSearchLoading, setPicSearchLoading] = useState<boolean>(false)
    const [picSearchResults, setPicSearchResults] = useState<Array<{ title: string; thumbUrl: string; dataUrl: string }>>([])

    // Presenter Rehearsal Mode
    const [rehearsalOpen, setRehearsalOpen] = useState<boolean>(false)
    const [rehearsalSeconds, setRehearsalSeconds] = useState<number>(0)
    const [rehearsalRunning, setRehearsalRunning] = useState<boolean>(false)

    const slideImageInputRef = useRef<HTMLInputElement | null>(null)

    const buildMeta = (overrideTitle?: string): AssignmentCoverMeta => ({
        institution: formatInstitutionTitleCase(institution) || "Tertiary Health Institution",
        department: department.trim() || "Department of Health Sciences",
        programme: programme.trim() || "Health Sciences",
        level: level.trim() || "Level 200",
        courseCode: courseCode.trim(),
        courseTitle: courseTitle.trim(),
        assignmentTitle: (overrideTitle || topic || "Academic Seminar Presentation").trim(),
        submissionMode: "INDIVIDUAL",
        studentName: studentName.trim() || "Student Presenter",
        indexNumber: indexNumber.trim(),
        groupName: "",
        groupMembers: [],
        lecturerName: lecturerName.trim(),
        submissionDate: submissionDate.trim(),
        citationStyle: "APA 7th Edition",
        fontFamily: selectedTemplate === "clean_editorial_serif" ? "Georgia" : "Calibri",
        lineSpacing: "1.15",
        pptxIncludeVisuals: includeVisuals,
        pptxTargetSlideCount: Math.max(3, Math.min(25, Number(slideCountTarget) || 8)),
        pptxIncludeSpeakerNotes: includeSpeakerNotes,
        crestDataUrl: crestDataUrl || undefined,
    })

    // Load saved assignments & check one-click handoff from Documents Studio
    useEffect(() => {
        setSavedPapers(loadSavedAssignmentsForUser(user?.id))
        try {
            const rawHandoff = sessionStorage.getItem("nursifygh_pptx_handoff_v1")
            if (!rawHandoff) return
            sessionStorage.removeItem("nursifygh_pptx_handoff_v1")
            const data = JSON.parse(rawHandoff)
            if (data.topic) setTopic(data.topic)
            if (data.courseCode) setCourseCode(data.courseCode)
            if (data.courseTitle) setCourseTitle(data.courseTitle)
            if (data.institution) setInstitution(data.institution)
            if (data.department) setDepartment(data.department)
            if (data.programme) setProgramme(data.programme)
            if (data.level) setLevel(data.level)
            if (data.studentName) setStudentName(data.studentName)
            if (data.indexNumber) setIndexNumber(data.indexNumber)
            if (data.lecturerName) setLecturerName(data.lecturerName)
            if (data.submissionDate) setSubmissionDate(data.submissionDate)
            if (data.crestDataUrl) setCrestDataUrl(data.crestDataUrl)
            if (data.generatedContent) {
                setRawDeckMarkdown(data.generatedContent)
                const built = buildPptxPreviewSlides(
                    {
                        institution: data.institution || institution,
                        department: data.department || department,
                        programme: data.programme || programme,
                        level: data.level || level,
                        courseCode: data.courseCode || "",
                        courseTitle: data.courseTitle || "",
                        assignmentTitle: data.topic || "Seminar Presentation",
                        submissionMode: "INDIVIDUAL",
                        studentName: data.studentName || studentName || "Student Presenter",
                        indexNumber: data.indexNumber || "",
                        groupName: "",
                        groupMembers: [],
                        lecturerName: data.lecturerName || "",
                        submissionDate: data.submissionDate || submissionDate,
                        citationStyle: "APA 7th Edition",
                        fontFamily: "Calibri",
                        lineSpacing: "1.15",
                        pptxIncludeVisuals: true,
                        pptxIncludeSpeakerNotes: true,
                        crestDataUrl: data.crestDataUrl || undefined,
                    },
                    data.generatedContent,
                    "ms_ppt_facet"
                )
                setSlides(built.slides)
                setActiveSlideIndex(0)
                setStatusBanner(`Imported "${data.topic || "your assignment"}" from Documents Studio into ${built.slides.length} editable slides.`)
            }
        } catch {
            // ignore malformed handoff
        }
    }, [user?.id])

    // Rehearsal timer tick
    useEffect(() => {
        if (!rehearsalOpen || !rehearsalRunning) return
        const id = window.setInterval(() => {
            setRehearsalSeconds((s) => s + 1)
        }, 1000)
        return () => window.clearInterval(id)
    }, [rehearsalOpen, rehearsalRunning])

    const allTemplates = useMemo(
        () => (customUploadedTemplate ? [customUploadedTemplate, ...PPTX_TEMPLATES] : PPTX_TEMPLATES),
        [customUploadedTemplate]
    )

    const baseActiveTpl = useMemo(
        () => allTemplates.find((t) => t.id === selectedTemplate) || allTemplates[0],
        [allTemplates, selectedTemplate]
    )

    const activeTpl = useMemo<PptxTemplateOption>(() => {
        const cleanP = customPrimaryHex.replace(/[^0-9A-Fa-f]/g, "").toUpperCase()
        const cleanA = customAccentHex.replace(/[^0-9A-Fa-f]/g, "").toUpperCase()
        return {
            ...baseActiveTpl,
            primaryHex: cleanP.length === 6 ? cleanP : baseActiveTpl.primaryHex,
            accentHex: cleanA.length === 6 ? cleanA : baseActiveTpl.accentHex,
        }
    }, [baseActiveTpl, customPrimaryHex, customAccentHex])

    const handleUploadPptxTemplateFile = async (file: File | undefined) => {
        if (!file) return
        setErrorMsg("")
        try {
            const parsedTpl = await parseUploadedPptxTemplate(file)
            setCustomUploadedTemplate(parsedTpl)
            setSelectedTemplate("custom_uploaded_pptx")
            setCustomPrimaryHex("")
            setCustomAccentHex("")
            setStatusBanner(`Loaded PowerPoint template "${parsedTpl.name}" (#${parsedTpl.primaryHex} / #${parsedTpl.accentHex}).`)
        } catch (err: unknown) {
            setErrorMsg((err as Error)?.message || "Could not read that .pptx template file.")
        }
    }

    const handlePolishSpeakerNotes = async () => {
        if (slides.length === 0) return
        setPolishingNotes(true)
        setErrorMsg("")
        try {
            const compiled = slides
                .map((sl, idx) => `## Slide ${idx + 1}: ${sl.title}\n${sl.notes || sl.bullets.join(". ")}`)
                .join("\n\n")
            const res = await api.post("/academics/assignment-humanize/", {
                content: compiled,
                programme,
                level,
                refinement_goal:
                    "Rewrite these presentation speaker notes into natural, confident spoken English for a Ghanaian nursing/health-science student presenting to lecturers. Keep every '## Slide N:' heading intact.",
            })
            const rewritten = String(res.data?.content || "").trim()
            if (rewritten) {
                const sections = rewritten.split(/^##\s+Slide\s+\d+:[^\n]*\n+/im).filter(Boolean)
                if (sections.length > 0) {
                    setSlides((prev) =>
                        prev.map((sl, idx) => ({
                            ...sl,
                            notes: sections[idx] ? sections[idx].trim() : sl.notes,
                        }))
                    )
                    setStatusBanner("Polished all speaker notes into natural spoken delivery.")
                }
            }
        } catch {
            setErrorMsg("Could not polish speaker notes right now. Please retry.")
        } finally {
            setPolishingNotes(false)
        }
    }

    const handleSwitchTemplate = (tplId: PptxTemplateId) => {
        if (tplId !== "custom_uploaded_pptx") {
            setCustomUploadedTemplate(null)
        }
        setSelectedTemplate(tplId)
        setCustomPrimaryHex("")
        setCustomAccentHex("")
        const targetTotal = Math.max(3, Math.min(25, Number(slideCountTarget) || 8))
        if (rawDeckMarkdown.trim()) {
            const rebuilt = buildPptxPreviewSlides(
                {
                    ...buildMeta(),
                    pptxIncludeVisuals: includeVisuals,
                    pptxIncludeSpeakerNotes: includeSpeakerNotes,
                    pptxTargetSlideCount: targetTotal,
                },
                rawDeckMarkdown,
                tplId
            )
            setSlides((prev) =>
                rebuilt.slides.map((sl, idx) => ({
                    ...sl,
                    title: prev[idx]?.title ?? sl.title,
                    bullets: prev[idx]?.bullets ?? sl.bullets,
                    notes: prev[idx]?.notes ?? sl.notes,
                    visualDataUrl:
                        prev[idx]?.visualDataUrl && prev[idx].visualDataUrl?.startsWith("data:image/") && !sl.visualDataUrl
                            ? prev[idx].visualDataUrl
                            : sl.visualDataUrl,
                    visualSide: prev[idx]?.visualSide ?? sl.visualSide,
                    visualCaption: prev[idx]?.visualCaption ?? sl.visualCaption,
                }))
            )
        }
        void applyPresetMsPhotosIfNeeded(tplId)
    }

    const handleChangeSlideCount = (rawCount: number) => {
        const clamped = Number.isNaN(rawCount) ? 8 : Math.max(3, Math.min(25, rawCount))
        setSlideCountTarget(clamped)
        if (rawDeckMarkdown.trim()) {
            const rebuilt = buildPptxPreviewSlides(
                {
                    ...buildMeta(),
                    pptxIncludeVisuals: includeVisuals,
                    pptxIncludeSpeakerNotes: includeSpeakerNotes,
                    pptxTargetSlideCount: clamped,
                },
                rawDeckMarkdown,
                selectedTemplate
            )
            setSlides((prev) =>
                rebuilt.slides.map((sl, idx) => ({
                    ...sl,
                    visualDataUrl: prev[idx]?.visualDataUrl || sl.visualDataUrl,
                    visualSide: prev[idx]?.visualSide || sl.visualSide,
                    visualCaption: prev[idx]?.visualCaption || sl.visualCaption,
                }))
            )
            setActiveSlideIndex((idx) => Math.min(idx, Math.max(0, rebuilt.slides.length - 1)))
        }
    }

    const handleImportSavedPaper = (rec: SavedAssignmentLite) => {
        setTopic(rec.topic)
        setCourseCode(rec.courseCode || "")
        setCourseTitle(rec.courseTitle || "")
        if (rec.institution) setInstitution(rec.institution)
        if (rec.department) setDepartment(rec.department)
        if (rec.programme) setProgramme(rec.programme)
        if (rec.level) setLevel(rec.level)
        if (rec.studentName) setStudentName(rec.studentName)
        if (rec.indexNumber) setIndexNumber(rec.indexNumber)
        if (rec.lecturerName) setLecturerName(rec.lecturerName)
        if (rec.submissionDate) setSubmissionDate(rec.submissionDate)
        setRawDeckMarkdown(rec.content)

        const built = buildPptxPreviewSlides(
            {
                institution: rec.institution || institution,
                department: rec.department || department,
                programme: rec.programme || programme,
                level: rec.level || level,
                courseCode: rec.courseCode || "",
                courseTitle: rec.courseTitle || "",
                assignmentTitle: rec.topic,
                submissionMode: rec.submissionMode || "INDIVIDUAL",
                studentName: rec.studentName || studentName || "Student Presenter",
                indexNumber: rec.indexNumber || "",
                groupName: rec.groupName || "",
                groupMembers: rec.groupMembers || [],
                lecturerName: rec.lecturerName || "",
                submissionDate: rec.submissionDate || submissionDate,
                citationStyle: rec.citationStyle || "APA 7th Edition",
                fontFamily: "Calibri",
                lineSpacing: "1.15",
                pptxIncludeVisuals: includeVisuals,
                pptxIncludeSpeakerNotes: includeSpeakerNotes,
                crestDataUrl: crestDataUrl || undefined,
            },
            rec.content,
            selectedTemplate
        )
        const targetTotal = Math.max(3, Math.min(25, Number(slideCountTarget) || 8))
        const trimmedImport = built.slides.slice(0, targetTotal)
        setSlides(trimmedImport)
        setActiveSlideIndex(0)
        setErrorMsg("")
        setStatusBanner(`Converted "${rec.topic}" into ${trimmedImport.length} presentation slides.`)
        if (includeVisuals) {
            enrichMetaWithRealSlideImages(
                { ...buildMeta(rec.topic), pptxIncludeVisuals: true },
                rec.content
            )
                .then((enr) => {
                    setSlides((prev) =>
                        prev.map((sl, idx) => ({
                            ...sl,
                            visualDataUrl: enr.pptxSlideImages?.[idx] || sl.visualDataUrl,
                        }))
                    )
                })
                .catch(() => {})
        }
    }

    const persistCurrentDeckToHistory = (deckTitle: string, deckMarkdown: string) => {
        const updatedList = saveDeckToLocalHistory(user?.id, {
            institution: formatInstitutionTitleCase(institution) || "Tertiary Health Institution",
            department: department.trim() || "Department of Health Sciences",
            programme: programme.trim() || "Health Sciences",
            level: level.trim() || "Level 200",
            courseCode: courseCode.trim(),
            courseTitle: courseTitle.trim(),
            lecturerName: lecturerName.trim(),
            submissionDate: submissionDate.trim(),
            submissionMode: "INDIVIDUAL",
            studentName: studentName.trim() || "Student Presenter",
            indexNumber: indexNumber.trim(),
            groupName: "",
            groupMembers: [],
            citationStyle: "APA 7th Edition",
            fontFamily: selectedTemplate === "clean_editorial_serif" ? "Georgia" : "Calibri",
            lineSpacing: "1.15",
            topic: deckTitle,
            content: deckMarkdown,
        })
        setSavedPapers(updatedList)
    }

    const handleSaveDeckClick = () => {
        if (slides.length === 0) return
        const mdToSave =
            rawDeckMarkdown.trim() ||
            slides
                .filter((s) => !s.isCover)
                .map((s) => `## ${s.title}\n${s.bullets.map((b) => `- ${b}`).join("\n")}`)
                .join("\n\n")
        const deckTitle = (topic || slides[0]?.title || "Seminar Presentation").trim()
        persistCurrentDeckToHistory(deckTitle, mdToSave)
        setStatusBanner(`Saved "${deckTitle}" to your Presentation & Assignment History.`)
    }

    const handleGenerateDeck = async () => {
        if (!topic.trim()) {
            setErrorMsg("Enter your presentation or seminar topic first.")
            return
        }
        setErrorMsg("")
        setStatusBanner("")
        setGenerating(true)
        try {
            const contentSlideGoal = Math.max(2, Number(slideCountTarget || 8) - 2)
            const contextRule =
                programmeFocusMode === "general_course"
                    ? "4. Answer directly on the course subject matter (e.g. Human Resources, Management, Ethics, Communication, Research) with Ghanaian organizational/health-sector context where relevant — DO NOT force unrelated programme jargon (no ICD-10, DHIMS2, LHIMS, or nursing care plans unless explicitly asked)."
                    : programmeFocusMode === "programme_specific"
                      ? `4. Frame clinical, operational, and regulatory examples specifically for ${programme.trim() || "the student's programme"} under Ghanaian standards (MoH, GHS, Act 857, WHO).`
                      : "4. Auto-detect course scope: if the topic is a general management, HRM, ethics, or communication course, keep slides strictly on that subject without unrelated programme jargon; if it is a clinical/technical topic, apply accurate Ghanaian regulatory/clinical context."

            const slideGuide = [
                `Create an executive, lecturer-ready academic seminar presentation of ${contentSlideGoal} content slides (plus cover and outline).`,
                "STRICT SLIDE FORMAT RULES:",
                "1. Use clean formal titles in Title Case with '## Slide Title' — DO NOT put section numbers like '1.1', '3.2', or '4.' in slide titles.",
                "2. Under each slide heading, write exactly 4 or 5 direct, non-repetitive academic bullet points ('- Bullet text'), 12 to 18 words each, going straight to the point without filler.",
                "3. DO NOT include any Markdown tables, pipe characters ('|'), or divider lines ('|---|'). Convert any comparative data into clear, parallel bullet points.",
                contextRule,
                "5. ZERO FABRICATED FIGURES: Never invent percentages, sample sizes, headcounts, or fake hospital audit scores unless supplied in the notes.",
                "6. End with a '## Key References (APA 7th)' slide containing 5 to 6 distinct, real, verified sources cited in the slides — NEVER repeat sequential Act numbers or years.",
                "7. After the bullets on each slide, add 'Speaker Notes: ' followed by 2-3 natural spoken sentences for oral delivery.",
                sourceNotes.trim() ? `Incorporate these lecture/case notes:\n${sourceNotes.trim()}` : "",
            ]
                .filter(Boolean)
                .join("\n")

            const payload = {
                institution: formatInstitutionTitleCase(institution) || "Tertiary Health Institution",
                department: department.trim() || "Department of Health Sciences",
                programme: programme.trim() || "Health Sciences",
                level: level.trim() || "Level 200",
                course_code: courseCode.trim(),
                course_title: courseTitle.trim(),
                assignment_type: "SEMINAR",
                citation_style: "APA 7th Edition",
                word_target: "900-1200 words",
                deep_research: true,
                programme_focus_mode: programmeFocusMode,
                table_mode: "none",
                school_rules: `Institution: ${institution}; Programme: ${programme} (${level}); Formal Academic Seminar Slide Deck (${slideCountTarget} total slides, zero Markdown tables, zero fabricated statistics).`,
                topic: topic.trim(),
                extra_instructions: slideGuide,
            }

            let res
            try {
                res = await api.post("/academics/assignment-generate/", payload, { timeout: 140000 })
            } catch (firstErr: unknown) {
                const status = (firstErr as { response?: { status?: number } })?.response?.status
                // If Render was waking from cold start (no status / 502 / 503 / 504), retry once automatically
                if (!status || status === 502 || status === 503 || status === 504) {
                    setStatusBanner("Waking up academic slide server and retrying automatically...")
                    res = await api.post("/academics/assignment-generate/", payload, { timeout: 140000 })
                } else {
                    throw firstErr
                }
            }

            const content = String(res.data?.content || "").trim()
            const finalTitle = String(res.data?.title || topic).trim()
            if (!content) {
                setErrorMsg("No slide content returned. Please try again.")
                return
            }
            setTopic(finalTitle)
            setRawDeckMarkdown(content)

            const baseM = buildMeta(finalTitle)
            const built = buildPptxPreviewSlides(baseM, content, selectedTemplate)
            const targetTotal = Math.max(3, Math.min(25, Number(slideCountTarget) || 8))
            const trimmedSlides = built.slides.slice(0, targetTotal)
            setSlides(trimmedSlides)
            setActiveSlideIndex(0)
            persistCurrentDeckToHistory(finalTitle, content)
            setStatusBanner(`Generated ${trimmedSlides.length} widescreen slides & saved to your history.`)

            if (includeVisuals) {
                try {
                    const enrichedM = await enrichMetaWithRealSlideImages(
                        { ...baseM, pptxTargetSlideCount: targetTotal },
                        content
                    )
                    const enrichedBuilt = buildPptxPreviewSlides(
                        { ...enrichedM, pptxTargetSlideCount: targetTotal },
                        content,
                        selectedTemplate
                    )
                    setSlides(enrichedBuilt.slides.slice(0, targetTotal))
                } catch {
                    // keep built-in vector/canvas illustrations if network photo lookup fails
                } finally {
                }
            }
        } catch (err: unknown) {
            const axErr = err as {
                code?: string
                message?: string
                response?: { status?: number; data?: { detail?: string; error?: string } }
            }
            const status = axErr?.response?.status
            const detail = axErr?.response?.data?.detail || axErr?.response?.data?.error
            if (detail) {
                setErrorMsg(detail)
            } else if (status === 401) {
                setErrorMsg("Your login session expired. Please sign in again and retry.")
            } else if (axErr?.code === "ECONNABORTED") {
                setErrorMsg("Slide generation took longer than expected while waking the server. Tap Generate again now that the server is warm.")
            } else {
                setErrorMsg(`Could not reach the slide generator${status ? ` (HTTP ${status})` : ""}. Check your mobile data/Wi-Fi and tap Generate again.`)
            }
        } finally {
            setGenerating(false)
        }
    }

    const handleFindRealPhotoForCurrentSlide = async () => {
        if (!currentSlide) return
        setSinglePhotoLoading(true)
        setErrorMsg("")
        try {
            const q = currentSlide.isCover ? topic : `${currentSlide.title} ${topic}`.trim()
            const photoUrl = await searchSingleRealSlidePhoto(q)
            if (photoUrl) {
                updateSlideField(activeSlideIndex, { visualDataUrl: photoUrl })
                setStatusBanner(`Attached real photo to Slide ${activeSlideIndex + 1}.`)
            } else {
                setErrorMsg("No matching public photo found for that heading—you can upload any picture from your phone/PC.")
            }
        } finally {
            setSinglePhotoLoading(false)
        }
    }

    const currentSlide = slides[activeSlideIndex] || null

    const updateSlideField = (idx: number, patch: Partial<PptxPreviewSlide>) => {
        setSlides((prev) => prev.map((sl, i) => (i === idx ? { ...sl, ...patch } : sl)))
    }

    const handleBulletChange = (slideIdx: number, bulletIdx: number, value: string) => {
        setSlides((prev) =>
            prev.map((sl, i) => {
                if (i !== slideIdx) return sl
                const nextBullets = [...sl.bullets]
                nextBullets[bulletIdx] = value
                return { ...sl, bullets: nextBullets }
            })
        )
    }

    const handleAddBullet = (slideIdx: number) => {
        setSlides((prev) =>
            prev.map((sl, i) =>
                i === slideIdx ? { ...sl, bullets: [...sl.bullets, "New key point for presentation"] } : sl
            )
        )
    }

    const handleRemoveBullet = (slideIdx: number, bulletIdx: number) => {
        setSlides((prev) =>
            prev.map((sl, i) => {
                if (i !== slideIdx) return sl
                const next = sl.bullets.filter((_, bi) => bi !== bulletIdx)
                return { ...sl, bullets: next.length > 0 ? next : [""] }
            })
        )
    }

    const handleAddSlide = () => {
        const newSlide: PptxPreviewSlide = {
            title: "New Seminar Slide",
            bullets: [
                "Key clinical or analytical finding",
                "Supporting Ghanaian health-system or evidence context",
                "Practical implication for patient care or service delivery",
            ],
            notes: "Present the core points clearly and link back to your main seminar objective.",
        }
        const insertAt = Math.min(slides.length, activeSlideIndex + 1)
        const next = [...slides.slice(0, insertAt), newSlide, ...slides.slice(insertAt)]
        setSlides(next)
        setActiveSlideIndex(insertAt)
    }

    const handleDuplicateSlide = (idx: number) => {
        const target = slides[idx]
        if (!target) return
        const copy: PptxPreviewSlide = {
            ...target,
            title: target.isCover ? target.title : `${target.title} (Cont.)`,
            bullets: [...target.bullets],
            isCover: false,
        }
        const next = [...slides.slice(0, idx + 1), copy, ...slides.slice(idx + 1)]
        setSlides(next)
        setActiveSlideIndex(idx + 1)
    }

    const handleMoveSlide = (idx: number, dir: -1 | 1) => {
        const targetIdx = idx + dir
        if (targetIdx < 0 || targetIdx >= slides.length) return
        const next = [...slides]
        const [moved] = next.splice(idx, 1)
        next.splice(targetIdx, 0, moved)
        setSlides(next)
        setActiveSlideIndex(targetIdx)
    }

    const handleDeleteSlide = (idx: number) => {
        if (slides.length <= 1) return
        const next = slides.filter((_, i) => i !== idx)
        setSlides(next)
        setActiveSlideIndex(Math.max(0, Math.min(activeSlideIndex, next.length - 1)))
    }

    const handleUploadCustomSlideImage = (file: File | undefined) => {
        if (!file || !currentSlide) return
        const reader = new FileReader()
        reader.onload = () => {
            const rawUrl = String(reader.result || "")
            if (!rawUrl) return
            const img = new Image()
            img.onload = () => {
                const canvas = document.createElement("canvas")
                const maxW = 960
                const scale = img.width > maxW ? maxW / img.width : 1
                canvas.width = Math.round(img.width * scale)
                canvas.height = Math.round(img.height * scale)
                const ctx = canvas.getContext("2d")
                if (ctx) {
                    ctx.drawImage(img, 0, 0, canvas.width, canvas.height)
                    const jpegUrl = canvas.toDataURL("image/jpeg", 0.88)
                    updateSlideField(activeSlideIndex, { visualDataUrl: jpegUrl })
                    setStatusBanner(`Attached custom visual to Slide ${activeSlideIndex + 1}.`)
                }
            }
            img.src = rawUrl
        }
        reader.readAsDataURL(file)
    }

    const openPicturePlacementModal = (slideIdx = activeSlideIndex) => {
        const clampedIdx = Math.max(0, Math.min(Math.max(0, slides.length - 1), slideIdx))
        const target = slides[clampedIdx]
        setPicTargetSlideIdx(clampedIdx)
        setPicPosition(target?.visualSide || "right")
        setPicCaption(target?.visualCaption || "")
        const defaultQuery = (target?.isCover ? topic : target?.title || topic)
            .replace(/^Slide\s+\d+\s*[:\-–]\s*/i, "")
            .trim()
        setPicSearchQuery(defaultQuery)
        setPicSearchResults([])
        setPicModalOpen(true)
    }

    const applyPictureToTargetSlide = (dataUrl: string, sourceLabel: string) => {
        const targetIdx = Math.max(0, Math.min(Math.max(0, slides.length - 1), picTargetSlideIdx))
        updateSlideField(targetIdx, {
            visualDataUrl: dataUrl,
            visualSide: picPosition,
            visualCaption: picCaption.trim() || undefined,
        })
        setActiveSlideIndex(targetIdx)
        setIncludeVisuals(true)
        setPicModalOpen(false)
        const posLabel =
            targetIdx === 0
                ? "Cover Background"
                : picPosition === "left"
                  ? "Left Side"
                  : picPosition === "top"
                    ? "Top Banner"
                    : picPosition === "bottom"
                      ? "Bottom Panel"
                      : "Right Side"
        setStatusBanner(`Inserted ${sourceLabel} on Slide ${targetIdx + 1} (${posLabel}).`)
    }

    const handleSearchPicturesInModal = async () => {
        if (!picSearchQuery.trim()) return
        setPicSearchLoading(true)
        try {
            const items = await searchRealSlidePhotoChoices(picSearchQuery.trim(), 6)
            setPicSearchResults(items)
            if (items.length === 0) {
                setErrorMsg("No public photos matched that keyword—try a shorter topic word or upload from your device.")
            } else {
                setErrorMsg("")
            }
        } finally {
            setPicSearchLoading(false)
        }
    }

    const applyPresetMsPhotosIfNeeded = async (tplId: string) => {
        if (!tplId.startsWith("ms_photo_")) return
        setSinglePhotoLoading(true)
        setStatusBanner("Loading real photographs built into this MS PowerPoint template...")
        try {
            const photos = await loadPresetMsTemplatePhotos(tplId)
            if (photos.length > 0) {
                setIncludeVisuals(true)
                setSlides((prev) =>
                    prev.map((sl, idx) => {
                        if (idx === 0) return { ...sl, visualDataUrl: photos[0] }
                        const photoForSlide =
                            photos[((idx - 1) % Math.max(1, photos.length - 1)) + (photos.length > 1 ? 1 : 0)]
                        return photoForSlide
                            ? { ...sl, visualDataUrl: photoForSlide, visualSide: "right" }
                            : sl
                    })
                )
                setStatusBanner("Applied MS Photo Template with real embedded photographs across your slides.")
            }
        } finally {
            setSinglePhotoLoading(false)
        }
    }

    const handleDownloadPptx = () => {
        if (slides.length === 0) return
        const mdFallback =
            rawDeckMarkdown.trim() ||
            slides
                .filter((s) => !s.isCover)
                .map((s) => `## ${s.title}\n${s.bullets.map((b) => `- ${b}`).join("\n")}`)
                .join("\n\n")
        exportAssignmentPptx(buildMeta(), mdFallback, selectedTemplate, slides, activeTpl)
    }

    const handleCopyAllSpeakerNotes = () => {
        const compiled = slides
            .map((sl, i) => `Slide ${i + 1}: ${sl.title}\n${sl.notes || sl.bullets.join(" ")}`)
            .join("\n\n---\n\n")
        navigator.clipboard?.writeText(compiled)
        setNotesCopied(true)
        setTimeout(() => setNotesCopied(false), 2500)
    }

    const formatTimer = (totalSec: number) => {
        const mins = Math.floor(totalSec / 60)
        const secs = totalSec % 60
        return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
    }

    return (
        <AppShell>
            <div className="mx-auto max-w-7xl px-3 py-4 sm:px-6 lg:px-8 space-y-4">
                {/* Executive PowerPoint Studio Header */}
                <div className="rounded-2xl bg-gradient-to-r from-slate-950 via-teal-950 to-amber-950 p-4 sm:p-6 text-white shadow-sm">
                    <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
                        <div className="space-y-1.5">
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="rounded-full bg-amber-400 px-3 py-0.5 text-xs font-black uppercase tracking-wider text-slate-950">
                                    16:9 PowerPoint Studio
                                </span>
                                <span className="rounded-full bg-emerald-400/20 border border-emerald-300/35 px-3 py-0.5 text-xs font-extrabold text-emerald-200">
                                    ✓ Pre-Illustrated MS Photo Themes • Custom .PPTX • Real Photos
                                </span>
                            </div>
                            <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                                Seminar &amp; Ward Presentation Deck Builder
                            </h1>
                            <p className="text-xs sm:text-sm text-slate-200 max-w-3xl leading-relaxed">
                                Build clean 16:9 widescreen slides from any topic, import a saved assignment in one click, edit every slide &amp; speaker note live on stage, and export straight to PowerPoint (.pptx).
                            </p>
                        </div>

                        <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <Link
                                to="/assignments"
                                className="rounded-xl border border-white/25 bg-white/10 hover:bg-white/20 px-3.5 py-2.5 text-xs font-extrabold text-white transition"
                            >
                                ← Documents Studio (PDF &amp; Word)
                            </Link>
                            {slides.length > 0 && (
                                <button
                                    type="button"
                                    onClick={() => {
                                        setRehearsalOpen(true)
                                        setRehearsalRunning(true)
                                    }}
                                    className="rounded-xl bg-amber-400 hover:bg-amber-300 px-3.5 py-2.5 text-xs font-black text-slate-950 shadow-2xs transition cursor-pointer"
                                >
                                    ▶ Rehearse Presentation
                                </button>
                            )}
                        </div>
                    </div>
                </div>

                {/* One-Click Import from Saved Assignments */}
                {savedPapers.length > 0 && (
                    <div className="rounded-2xl border border-teal-200 bg-teal-50/60 p-3.5 sm:p-4 space-y-2.5">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <span className="text-xs font-black uppercase tracking-wider text-teal-900">
                                    One-Click Assignment-to-Slides Importer
                                </span>
                                <p className="text-xs text-slate-700">
                                    Convert any of your {savedPapers.length} saved assignments into an editable 16:9 presentation deck:
                                </p>
                            </div>
                        </div>
                        <div className="flex gap-2 overflow-x-auto pb-1">
                            {savedPapers.slice(0, 6).map((rec) => (
                                <button
                                    key={rec.id}
                                    type="button"
                                    onClick={() => handleImportSavedPaper(rec)}
                                    className="shrink-0 max-w-xs text-left rounded-xl border border-teal-300 bg-white hover:border-teal-600 hover:bg-teal-50/70 px-3 py-2 shadow-2xs transition cursor-pointer"
                                >
                                    <p className="text-xs font-extrabold text-slate-900 line-clamp-1">{rec.topic}</p>
                                    <p className="text-[11px] font-semibold text-teal-800 mt-0.5">
                                        {rec.courseCode ? `${rec.courseCode} • ` : ""}Convert to Slides →
                                    </p>
                                </button>
                            ))}
                        </div>
                    </div>
                )}

                {statusBanner && (
                    <div className="rounded-xl border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-950 flex items-center justify-between gap-2">
                        <span>✓ {statusBanner}</span>
                        <button
                            type="button"
                            onClick={() => setStatusBanner("")}
                            className="text-emerald-800 hover:text-emerald-950 font-black cursor-pointer"
                        >
                            ✕
                        </button>
                    </div>
                )}

                {errorMsg && (
                    <div className="rounded-xl border border-rose-300 bg-rose-50 px-4 py-2.5 text-xs font-bold text-rose-900">
                        {errorMsg}
                    </div>
                )}

                {/* Main Split Studio: Deck Builder & Theme Controls (Left) + Live 16:9 Slide Stage & Editor (Right) */}
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                    {/* Left Control Column (4 cols) */}
                    <div className="lg:col-span-4 space-y-4">
                        {/* Topic & Deck Generator Card */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
                            <div>
                                <span className="text-xs font-black uppercase tracking-wider text-amber-800">
                                    Step 1 • Topic &amp; Deck Setup
                                </span>
                                <h2 className="text-sm font-black text-slate-900">Generate or Configure Slides</h2>
                            </div>

                            <div>
                                <label className="block text-xs font-extrabold text-slate-800 mb-1">
                                    Presentation / Seminar Topic *
                                </label>
                                <textarea
                                    rows={3}
                                    value={topic}
                                    onChange={(e) => setTopic(e.target.value)}
                                    placeholder="e.g., Prevention and Clinical Management of Postpartum Haemorrhage in District Hospitals"
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm font-medium text-slate-900 focus:border-amber-600 focus:outline-none"
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Course Code</label>
                                    <input
                                        type="text"
                                        value={courseCode}
                                        onChange={(e) => setCourseCode(e.target.value)}
                                        placeholder="e.g., MID 204"
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">
                                        Number of Slides (3–25)
                                    </label>
                                    <input
                                        type="number"
                                        min={3}
                                        max={25}
                                        value={slideCountTarget}
                                        onChange={(e) => handleChangeSlideCount(parseInt(e.target.value, 10))}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-black text-slate-900"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-wrap items-center gap-1.5">
                                <span className="text-[11px] font-bold text-slate-500 mr-1">Quick picks:</span>
                                {[5, 8, 10, 12, 15, 20].map((cnt) => (
                                    <button
                                        key={cnt}
                                        type="button"
                                        onClick={() => handleChangeSlideCount(cnt)}
                                        className={`rounded-lg px-2 py-0.5 text-[11px] font-extrabold transition cursor-pointer ${
                                            slideCountTarget === cnt
                                                ? "bg-amber-600 text-white"
                                                : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                                        }`}
                                    >
                                        {cnt} slides
                                    </button>
                                ))}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Presenter Name</label>
                                    <input
                                        type="text"
                                        value={studentName}
                                        onChange={(e) => setStudentName(e.target.value)}
                                        placeholder="Your Full Name"
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                                    />
                                </div>
                                <div>
                                    <label className="block text-xs font-bold text-slate-700 mb-1">Index Number</label>
                                    <input
                                        type="text"
                                        value={indexNumber}
                                        onChange={(e) => setIndexNumber(e.target.value)}
                                        placeholder="e.g., NMTC/24/0192"
                                        className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-900"
                                    />
                                </div>
                            </div>

                            <div>
                                <button
                                    type="button"
                                    onClick={() => setShowSourceDrawer((v) => !v)}
                                    className="text-xs font-extrabold text-teal-800 hover:text-teal-950 cursor-pointer"
                                >
                                    {showSourceDrawer ? "▾ Hide Lecture Notes & School Details" : "▸ Add Lecture Notes / School Cover Details"}
                                </button>
                                {showSourceDrawer && (
                                    <div className="mt-2 space-y-2 rounded-xl border border-slate-200 bg-slate-50 p-3">
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">Institution</label>
                                            <input
                                                type="text"
                                                value={institution}
                                                onChange={(e) => setInstitution(e.target.value)}
                                                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                                            />
                                        </div>
                                        <div className="grid grid-cols-2 gap-2">
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 mb-1">Programme</label>
                                                <input
                                                    type="text"
                                                    value={programme}
                                                    onChange={(e) => setProgramme(e.target.value)}
                                                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-xs font-bold text-slate-700 mb-1">Lecturer</label>
                                                <input
                                                    type="text"
                                                    value={lecturerName}
                                                    onChange={(e) => setLecturerName(e.target.value)}
                                                    placeholder="Optional"
                                                    className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-900"
                                                />
                                            </div>
                                        </div>
                                        <div>
                                            <label className="block text-xs font-bold text-slate-700 mb-1">
                                                Paste Handout / Case Notes (Optional)
                                            </label>
                                            <textarea
                                                rows={3}
                                                value={sourceNotes}
                                                onChange={(e) => setSourceNotes(e.target.value)}
                                                placeholder="Paste key points, case findings, or lecturer rubric..."
                                                className="w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                                            />
                                        </div>
                                    </div>
                                )}
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-slate-50/90 p-2.5 space-y-1.5">
                                <div className="flex items-center justify-between gap-1">
                                    <span className="text-[11px] font-extrabold text-slate-900">
                                        Programme Context Framing
                                    </span>
                                    <span className="text-[10px] text-slate-500">
                                        Smart scope filter
                                    </span>
                                </div>
                                <div className="grid grid-cols-3 gap-1">
                                    {(
                                        [
                                            { id: "auto", title: "Auto-Detect", sub: "Smart scope" },
                                            { id: "programme_specific", title: "My Programme", sub: "Track depth" },
                                            { id: "general_course", title: "Subject-Only", sub: "General course" },
                                        ] as const
                                    ).map((opt) => (
                                        <button
                                            key={opt.id}
                                            type="button"
                                            onClick={() => setProgrammeFocusMode(opt.id)}
                                            className={`text-left rounded-lg border px-2 py-1.5 transition cursor-pointer ${
                                                programmeFocusMode === opt.id
                                                    ? "border-amber-600 bg-amber-50 ring-1 ring-amber-600"
                                                    : "border-slate-200 bg-white hover:bg-slate-50"
                                            }`}
                                        >
                                            <div className="text-[11px] font-extrabold text-slate-900 leading-tight">{opt.title}</div>
                                            <div className="text-[10px] text-slate-500 leading-tight">{opt.sub}</div>
                                        </button>
                                    ))}
                                </div>
                            </div>

                            <button
                                type="button"
                                disabled={generating}
                                onClick={handleGenerateDeck}
                                className="w-full rounded-xl bg-amber-600 hover:bg-amber-700 disabled:opacity-60 px-4 py-3 text-xs sm:text-sm font-black text-white shadow-xs transition cursor-pointer"
                            >
                                {generating ? "Building 16:9 Slide Deck..." : "✨ Generate 16:9 Slide Deck"}
                            </button>
                        </div>

                        {/* Visual 8-Template Color-Swatch Gallery */}
                        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3">
                            <div className="flex flex-wrap items-center justify-between gap-2">
                                <div>
                                    <span className="text-xs font-black uppercase tracking-wider text-slate-700">
                                        Step 2 • PowerPoint Themes ({allTemplates.length})
                                    </span>
                                    <h3 className="text-sm font-black text-slate-900">MS PowerPoint, Visual &amp; Clean Designs</h3>
                                </div>
                                <div>
                                    <input
                                        ref={pptxTemplateInputRef}
                                        type="file"
                                        accept=".pptx"
                                        className="hidden"
                                        onChange={(e) => handleUploadPptxTemplateFile(e.target.files?.[0])}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => pptxTemplateInputRef.current?.click()}
                                        className="rounded-lg border border-amber-400 bg-amber-50 hover:bg-amber-100 px-2.5 py-1 text-xs font-extrabold text-amber-950 transition cursor-pointer"
                                    >
                                        + Import .PPTX Theme
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 gap-2 max-h-72 overflow-y-auto pr-1">
                                {allTemplates.map((tpl) => {
                                    const isSelected = selectedTemplate === tpl.id
                                    return (
                                        <button
                                            key={tpl.id}
                                            type="button"
                                            onClick={() => handleSwitchTemplate(tpl.id)}
                                            className={`text-left rounded-xl border p-2.5 transition cursor-pointer ${
                                                isSelected
                                                    ? "border-amber-600 bg-amber-50/70 ring-2 ring-amber-500/25"
                                                    : "border-slate-200 bg-white hover:bg-slate-50"
                                            }`}
                                        >
                                            <div className="flex items-center justify-between gap-2">
                                                <div className="flex items-center gap-2 min-w-0">
                                                    <span className="flex items-center gap-0.5 shrink-0">
                                                        <span
                                                            className="h-4 w-4 rounded-full border border-black/15"
                                                            style={{ backgroundColor: `#${tpl.primaryHex}` }}
                                                        />
                                                        <span
                                                            className="h-4 w-4 rounded-full border border-black/15 -ml-1.5"
                                                            style={{ backgroundColor: `#${tpl.accentHex}` }}
                                                        />
                                                    </span>
                                                    <span className="text-xs font-extrabold text-slate-900 truncate">
                                                        {tpl.name}
                                                    </span>
                                                </div>
                                                <span
                                                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
                                                        tpl.category === "ILLUSTRATED"
                                                            ? "bg-teal-100 text-teal-900"
                                                            : tpl.category === "POWERPOINT_CLASSIC"
                                                              ? "bg-amber-100 text-amber-950"
                                                              : "bg-slate-100 text-slate-700"
                                                    }`}
                                                >
                                                    {tpl.category === "ILLUSTRATED"
                                                        ? "Illustrated"
                                                        : tpl.category === "POWERPOINT_CLASSIC"
                                                          ? "PowerPoint"
                                                          : "No Images"}
                                                </span>
                                            </div>
                                            <p className="mt-1 text-[11px] text-slate-600 line-clamp-2">{tpl.description}</p>
                                        </button>
                                    )
                                })}
                            </div>

                            <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 space-y-2">
                                <div className="flex items-center justify-between">
                                    <span className="text-[11px] font-extrabold uppercase tracking-wider text-slate-700">
                                        Customize Theme Colors
                                    </span>
                                    {(customPrimaryHex || customAccentHex) && (
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setCustomPrimaryHex("")
                                                setCustomAccentHex("")
                                            }}
                                            className="text-[11px] font-extrabold text-amber-800 hover:text-amber-950 cursor-pointer"
                                        >
                                            Reset Colors
                                        </button>
                                    )}
                                </div>
                                <div className="grid grid-cols-2 gap-2">
                                    <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 cursor-pointer">
                                        <span>Primary</span>
                                        <input
                                            type="color"
                                            value={`#${activeTpl.primaryHex}`}
                                            onChange={(e) => setCustomPrimaryHex(e.target.value.replace("#", "").toUpperCase())}
                                            className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
                                        />
                                    </label>
                                    <label className="flex items-center justify-between gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-bold text-slate-800 cursor-pointer">
                                        <span>Accent</span>
                                        <input
                                            type="color"
                                            value={`#${activeTpl.accentHex}`}
                                            onChange={(e) => setCustomAccentHex(e.target.value.replace("#", "").toUpperCase())}
                                            className="h-6 w-8 cursor-pointer rounded border-0 bg-transparent p-0"
                                        />
                                    </label>
                                </div>
                            </div>

                            <div className="space-y-2 pt-2 border-t border-slate-100 text-xs">
                                <label className="flex items-center justify-between gap-2 font-bold text-slate-800 cursor-pointer">
                                    <span>Include Slide Pictures / Diagrams</span>
                                    <input
                                        type="checkbox"
                                        checked={includeVisuals}
                                        onChange={(e) => setIncludeVisuals(e.target.checked)}
                                        className="h-4 w-4 rounded accent-amber-600"
                                    />
                                </label>
                                <label className="flex items-center justify-between gap-2 font-bold text-slate-800 cursor-pointer">
                                    <span>Include Speaker Notes in .PPTX</span>
                                    <input
                                        type="checkbox"
                                        checked={includeSpeakerNotes}
                                        onChange={(e) => setIncludeSpeakerNotes(e.target.checked)}
                                        className="h-4 w-4 rounded accent-amber-600"
                                    />
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* Right Stage Column (8 cols): Interactive 16:9 Slide Deck Canvas + Inline Editor */}
                    <div className="lg:col-span-8 space-y-4">
                        {slides.length === 0 ? (
                            <div className="rounded-2xl border-2 border-dashed border-slate-300 bg-white p-8 sm:p-12 text-center space-y-3">
                                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-amber-100 text-amber-800 text-lg font-black">
                                    16:9
                                </div>
                                <h2 className="text-base sm:text-lg font-black text-slate-900">
                                    Your Live 16:9 Presentation Stage
                                </h2>
                                <p className="text-xs sm:text-sm text-slate-600 max-w-lg mx-auto leading-relaxed">
                                    Enter a seminar topic on the left and click <strong>Generate 16:9 Slide Deck</strong>, or pick any of your saved assignments above to preview, edit, rehearse, and download as PowerPoint (.pptx).
                                </p>
                            </div>
                        ) : (
                            <>
                                {/* Top Download & Deck Toolbar */}
                                <div className="rounded-2xl border border-slate-200 bg-white p-3.5 sm:p-4 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <div>
                                        <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-700">
                                            Ready to Present • {slides.length} Widescreen Slides
                                        </span>
                                        <h2 className="text-sm sm:text-base font-black text-slate-900">
                                            {activeTpl.name}
                                        </h2>
                                    </div>
                                    <div className="grid grid-cols-1 sm:flex sm:flex-wrap sm:items-center gap-2 w-full sm:w-auto">
                                        <button
                                            type="button"
                                            onClick={() => setFullPreviewOpen(true)}
                                            className="rounded-xl border border-teal-700 bg-teal-50 hover:bg-teal-100 px-3 py-2 text-xs font-extrabold text-teal-950 transition cursor-pointer"
                                        >
                                            👁 Preview Full Deck
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleSaveDeckClick}
                                            className="rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-2 text-xs font-extrabold text-slate-900 transition cursor-pointer"
                                        >
                                            Save Deck
                                        </button>
                                        <button
                                            type="button"
                                            onClick={handleDownloadPptx}
                                            className="rounded-xl bg-amber-600 hover:bg-amber-700 px-4 py-2.5 text-xs sm:text-sm font-black text-white shadow-2xs transition cursor-pointer"
                                        >
                                            Download PowerPoint (.pptx)
                                        </button>
                                    </div>
                                </div>

                                {/* Slide Strip Navigator + Slide Management Controls */}
                                <div className="rounded-2xl border border-slate-200 bg-white p-3 shadow-2xs space-y-2.5">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="text-xs font-extrabold text-slate-700">
                                            Slide {activeSlideIndex + 1} of {slides.length}
                                        </span>
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <button
                                                type="button"
                                                onClick={() => openPicturePlacementModal(activeSlideIndex)}
                                                className="rounded-lg bg-teal-700 hover:bg-teal-800 px-2.5 py-1 text-xs font-extrabold text-white cursor-pointer"
                                            >
                                                📷 Insert Picture
                                            </button>
                                            <button
                                                type="button"
                                                disabled={singlePhotoLoading}
                                                onClick={handleFindRealPhotoForCurrentSlide}
                                                className="rounded-lg border border-teal-300 bg-teal-50 hover:bg-teal-100 disabled:opacity-50 px-2.5 py-1 text-xs font-extrabold text-teal-950 cursor-pointer"
                                            >
                                                {singlePhotoLoading ? "Finding Photo..." : "🔍 Real Photo"}
                                            </button>
                                            <button
                                                type="button"
                                                onClick={handleAddSlide}
                                                className="rounded-lg bg-slate-900 hover:bg-slate-800 px-2.5 py-1 text-xs font-extrabold text-white cursor-pointer"
                                            >
                                                + Add Slide
                                            </button>
                                            <button
                                                type="button"
                                                onClick={() => handleDuplicateSlide(activeSlideIndex)}
                                                className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-800 cursor-pointer"
                                            >
                                                Duplicate
                                            </button>
                                            <button
                                                type="button"
                                                disabled={activeSlideIndex === 0}
                                                onClick={() => handleMoveSlide(activeSlideIndex, -1)}
                                                className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 px-2 py-1 text-xs font-bold text-slate-800 cursor-pointer"
                                            >
                                                ← Move
                                            </button>
                                            <button
                                                type="button"
                                                disabled={activeSlideIndex === slides.length - 1}
                                                onClick={() => handleMoveSlide(activeSlideIndex, 1)}
                                                className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 px-2 py-1 text-xs font-bold text-slate-800 cursor-pointer"
                                            >
                                                Move →
                                            </button>
                                            {slides.length > 1 && (
                                                <button
                                                    type="button"
                                                    onClick={() => handleDeleteSlide(activeSlideIndex)}
                                                    className="rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2.5 py-1 text-xs font-bold text-rose-800 cursor-pointer"
                                                >
                                                    Delete
                                                </button>
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex gap-2 overflow-x-auto pb-1">
                                        {slides.map((sl, idx) => {
                                            const active = idx === activeSlideIndex
                                            return (
                                                <button
                                                    key={idx}
                                                    type="button"
                                                    onClick={() => setActiveSlideIndex(idx)}
                                                    className={`shrink-0 w-36 text-left rounded-xl border p-2 transition cursor-pointer ${
                                                        active
                                                            ? "border-amber-600 bg-amber-50 ring-2 ring-amber-500/30"
                                                            : "border-slate-200 bg-slate-50 hover:bg-white"
                                                    }`}
                                                >
                                                    <div className="flex items-center justify-between text-[10px] font-black text-slate-500">
                                                        <span>SLIDE {idx + 1}</span>
                                                        {sl.isCover && <span className="text-amber-700">COVER</span>}
                                                    </div>
                                                    <p className="mt-0.5 text-xs font-extrabold text-slate-900 line-clamp-2">
                                                        {sl.title}
                                                    </p>
                                                </button>
                                            )
                                        })}
                                    </div>
                                </div>

                                {/* Live 16:9 Widescreen Slide Preview Canvas */}
                                {currentSlide && (
                                    <div
                                        className="relative rounded-2xl border border-slate-300 shadow-md overflow-hidden aspect-video flex flex-col justify-between p-5 sm:p-8 transition-colors"
                                        style={{
                                            backgroundColor: currentSlide.isCover ? `#${activeTpl.primaryHex}` : `#${activeTpl.bgHex}`,
                                            backgroundImage:
                                                currentSlide.isCover && activeTpl.coverBgDataUrl
                                                    ? `linear-gradient(rgba(15, 23, 42, 0.62), rgba(15, 23, 42, 0.68)), url(${activeTpl.coverBgDataUrl})`
                                                    : undefined,
                                            backgroundSize: "cover",
                                            backgroundPosition: "center",
                                            color: currentSlide.isCover ? "#FFFFFF" : "#0F172A",
                                            fontFamily: activeTpl.fontFamily || (activeTpl.id === "clean_editorial_serif" ? "Georgia, serif" : "inherit"),
                                        }}
                                    >
                                        {currentSlide.isCover ? (
                                            <div className="relative z-10 my-auto space-y-4 text-center max-w-2xl mx-auto">
                                                {crestDataUrl && (
                                                    <img
                                                        src={crestDataUrl}
                                                        alt="Institution Crest"
                                                        className="mx-auto h-14 w-14 sm:h-16 sm:w-16 object-contain rounded-lg bg-white/95 p-1"
                                                    />
                                                )}
                                                <div
                                                    className="inline-block rounded-full px-3 py-1 text-[11px] font-extrabold uppercase tracking-wider"
                                                    style={{ backgroundColor: `#${activeTpl.accentHex}`, color: "#FFFFFF" }}
                                                >
                                                    {courseCode || programme || "Academic Seminar"}
                                                </div>
                                                <h2 className="text-lg sm:text-2xl md:text-3xl font-black leading-snug text-white">
                                                    {currentSlide.title}
                                                </h2>
                                                <div className="space-y-1 text-xs sm:text-sm text-white/90 font-medium">
                                                    {currentSlide.bullets.map((line, bIdx) => (
                                                        <p key={bIdx}>{line}</p>
                                                    ))}
                                                </div>
                                            </div>
                                        ) : (
                                            <>
                                                <div className="space-y-2">
                                                    <div className="flex items-center justify-between gap-2">
                                                        <span
                                                            className="text-[11px] font-black uppercase tracking-wider"
                                                            style={{ color: `#${activeTpl.accentHex}` }}
                                                        >
                                                            {courseCode ? `${courseCode} • ` : ""}Slide {activeSlideIndex + 1}
                                                        </span>
                                                        <span className="text-[11px] font-semibold text-slate-400">
                                                            {institution}
                                                        </span>
                                                    </div>
                                                    <h3
                                                        className="text-base sm:text-xl md:text-2xl font-black leading-tight border-b-2 pb-2"
                                                        style={{
                                                            color: `#${activeTpl.primaryHex}`,
                                                            borderColor: `#${activeTpl.accentHex}`,
                                                        }}
                                                    >
                                                        {currentSlide.title}
                                                    </h3>
                                                </div>

                                                <div
                                                    className={`my-auto py-3 grid gap-4 items-center ${
                                                        currentSlide.visualDataUrl && includeVisuals
                                                            ? currentSlide.visualSide === "top" || currentSlide.visualSide === "bottom"
                                                                ? "grid-cols-1"
                                                                : "grid-cols-1 sm:grid-cols-12"
                                                            : "grid-cols-1"
                                                    }`}
                                                >
                                                    <div
                                                        className={
                                                            currentSlide.visualDataUrl && includeVisuals
                                                                ? currentSlide.visualSide === "top"
                                                                    ? "order-2 col-span-1"
                                                                    : currentSlide.visualSide === "bottom"
                                                                      ? "order-1 col-span-1"
                                                                      : currentSlide.visualSide === "left"
                                                                        ? "sm:col-span-7 sm:order-2"
                                                                        : "sm:col-span-7 sm:order-1"
                                                                : "col-span-1"
                                                        }
                                                    >
                                                        {activeTpl.id === "clean_seminar_grid" ? (
                                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                                                                {currentSlide.bullets.map((b, bIdx) => (
                                                                    <div
                                                                        key={bIdx}
                                                                        className="rounded-xl border border-slate-200 bg-slate-50/90 p-2.5 text-xs sm:text-sm font-medium text-slate-800"
                                                                    >
                                                                        <span
                                                                            className="font-black mr-1.5"
                                                                            style={{ color: `#${activeTpl.accentHex}` }}
                                                                        >
                                                                            0{bIdx + 1}.
                                                                        </span>
                                                                        {b}
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <ul className="space-y-2 text-xs sm:text-sm md:text-base font-medium text-slate-800">
                                                                {currentSlide.bullets.map((b, bIdx) => (
                                                                    <li key={bIdx} className="flex items-start gap-2.5">
                                                                        <span
                                                                            className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                                                                            style={{ backgroundColor: `#${activeTpl.accentHex}` }}
                                                                        />
                                                                        <span>{b}</span>
                                                                    </li>
                                                                ))}
                                                            </ul>
                                                        )}
                                                    </div>

                                                    {currentSlide.visualDataUrl && includeVisuals && (
                                                        <div
                                                            className={`${
                                                                currentSlide.visualSide === "top"
                                                                    ? "order-1 col-span-1"
                                                                    : currentSlide.visualSide === "bottom"
                                                                      ? "order-2 col-span-1"
                                                                      : currentSlide.visualSide === "left"
                                                                        ? "sm:col-span-5 sm:order-1"
                                                                        : "sm:col-span-5 sm:order-2"
                                                            } flex flex-col items-center justify-center gap-1.5`}
                                                        >
                                                            <img
                                                                src={currentSlide.visualDataUrl}
                                                                alt={currentSlide.title}
                                                                className="max-h-44 sm:max-h-56 w-full rounded-xl border border-slate-200 object-cover shadow-sm bg-white"
                                                            />
                                                            {currentSlide.visualCaption && (
                                                                <span className="text-[10px] font-semibold text-slate-500 text-center">
                                                                    {currentSlide.visualCaption}
                                                                </span>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>

                                                <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400 pt-1 border-t border-slate-200/70">
                                                    <span>{[courseCode, formatInstitutionTitleCase(institution)].filter(Boolean).join(" • ") || studentName || "Academic Seminar"}</span>
                                                    <span>
                                                        {activeSlideIndex + 1} / {slides.length}
                                                    </span>
                                                </div>
                                            </>
                                        )}
                                    </div>
                                )}

                                {/* Inline Slide Title, Bullets, Custom Visual & Speaker Notes Editor */}
                                {currentSlide && (
                                    <div className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-2xs space-y-4">
                                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2.5">
                                            <div>
                                                <span className="text-xs font-black uppercase tracking-wider text-teal-800">
                                                    Inline Slide Editor • Slide {activeSlideIndex + 1}
                                                </span>
                                                <h3 className="text-sm font-black text-slate-900">
                                                    Customize Slide Content, Visual &amp; Presenter Notes
                                                </h3>
                                            </div>
                                            <div className="flex flex-wrap items-center gap-2">
                                                <input
                                                    ref={slideImageInputRef}
                                                    type="file"
                                                    accept="image/*"
                                                    className="hidden"
                                                    onChange={(e) => handleUploadCustomSlideImage(e.target.files?.[0])}
                                                />
                                                <button
                                                    type="button"
                                                    onClick={() => openPicturePlacementModal(activeSlideIndex)}
                                                    className="rounded-lg bg-teal-700 hover:bg-teal-800 px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                                                >
                                                    📷 Insert Picture from Device
                                                </button>
                                                <button
                                                    type="button"
                                                    disabled={singlePhotoLoading}
                                                    onClick={handleFindRealPhotoForCurrentSlide}
                                                    className="rounded-lg border border-teal-300 bg-teal-50 hover:bg-teal-100 px-3 py-1.5 text-xs font-extrabold text-teal-950 cursor-pointer"
                                                >
                                                    {singlePhotoLoading ? "Searching..." : "🔍 Swap Real Photo"}
                                                </button>
                                                {currentSlide.visualDataUrl && (
                                                    <button
                                                        type="button"
                                                        onClick={() => updateSlideField(activeSlideIndex, { visualDataUrl: undefined, visualCaption: undefined })}
                                                        className="rounded-lg border border-rose-200 bg-rose-50 hover:bg-rose-100 px-2.5 py-1.5 text-xs font-bold text-rose-800 cursor-pointer"
                                                    >
                                                        Remove Picture
                                                    </button>
                                                )}
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-xs font-extrabold text-slate-800 mb-1">
                                                Slide Heading
                                            </label>
                                            <input
                                                type="text"
                                                value={currentSlide.title}
                                                onChange={(e) => updateSlideField(activeSlideIndex, { title: e.target.value })}
                                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs sm:text-sm font-bold text-slate-900"
                                            />
                                        </div>

                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between">
                                                <label className="text-xs font-extrabold text-slate-800">
                                                    {currentSlide.isCover ? "Cover Subtitle Lines" : "Slide Bullet Points"}
                                                </label>
                                                <button
                                                    type="button"
                                                    onClick={() => handleAddBullet(activeSlideIndex)}
                                                    className="text-xs font-extrabold text-teal-800 hover:text-teal-950 cursor-pointer"
                                                >
                                                    + Add Line
                                                </button>
                                            </div>
                                            {currentSlide.bullets.map((b, bIdx) => (
                                                <div key={bIdx} className="flex items-center gap-2">
                                                    <input
                                                        type="text"
                                                        value={b}
                                                        onChange={(e) => handleBulletChange(activeSlideIndex, bIdx, e.target.value)}
                                                        className="flex-1 rounded-xl border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-900"
                                                    />
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRemoveBullet(activeSlideIndex, bIdx)}
                                                        className="rounded-lg px-2 py-1.5 text-xs font-bold text-rose-700 hover:bg-rose-50 cursor-pointer"
                                                    >
                                                        ✕
                                                    </button>
                                                </div>
                                            ))}
                                        </div>

                                        <div>
                                            <div className="flex flex-wrap items-center justify-between gap-2 mb-1">
                                                <label className="text-xs font-extrabold text-slate-800">
                                                    Presenter Speaker Notes (For Seminar / Viva Defense)
                                                </label>
                                                <div className="flex items-center gap-3">
                                                    <button
                                                        type="button"
                                                        disabled={polishingNotes}
                                                        onClick={handlePolishSpeakerNotes}
                                                        className="text-xs font-extrabold text-emerald-800 hover:text-emerald-950 disabled:opacity-50 cursor-pointer"
                                                    >
                                                        {polishingNotes ? "Polishing Speech..." : "✨ Polish Speaker Notes"}
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={handleCopyAllSpeakerNotes}
                                                        className="text-xs font-extrabold text-slate-700 hover:text-slate-950 cursor-pointer"
                                                    >
                                                        {notesCopied ? "✓ Copied All Notes!" : "Copy All Deck Notes"}
                                                    </button>
                                                </div>
                                            </div>
                                            <textarea
                                                rows={3}
                                                value={currentSlide.notes}
                                                onChange={(e) => updateSlideField(activeSlideIndex, { notes: e.target.value })}
                                                placeholder="What you will say aloud when presenting this slide..."
                                                className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs text-slate-800 leading-relaxed"
                                            />
                                        </div>
                                    </div>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>

            {picModalOpen && slides.length > 0 && (
                <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
                    <div className="w-full max-w-2xl rounded-2xl bg-white border border-slate-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
                        <div className="px-5 py-4 bg-slate-900 text-white flex items-center justify-between">
                            <div>
                                <span className="text-[11px] font-black uppercase tracking-wider text-amber-400">
                                    Slide Visual Studio
                                </span>
                                <h3 className="text-base sm:text-lg font-black">
                                    Insert &amp; Position Picture on Slide
                                </h3>
                            </div>
                            <button
                                type="button"
                                onClick={() => setPicModalOpen(false)}
                                className="rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                            >
                                ✕
                            </button>
                        </div>
                        <div className="p-5 overflow-y-auto space-y-4">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                <div>
                                    <label className="block text-xs font-extrabold text-slate-800 mb-1">1. Choose Target Slide</label>
                                    <select
                                        value={picTargetSlideIdx}
                                        onChange={(e) => setPicTargetSlideIdx(Number(e.target.value))}
                                        className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
                                    >
                                        {slides.map((sl, idx) => (
                                            <option key={idx} value={idx}>
                                                Slide {idx + 1} {sl.isCover ? "(Cover Slide)" : `— ${sl.title.slice(0, 34)}`}
                                            </option>
                                        ))}
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-xs font-extrabold text-slate-800 mb-1">2. Picture Position on Slide</label>
                                    {picTargetSlideIdx === 0 ? (
                                        <div className="rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-xs font-bold text-amber-950">
                                            Full-Bleed Cover Background (Slide 1)
                                        </div>
                                    ) : (
                                        <div className="grid grid-cols-2 gap-1.5">
                                            {(
                                                [
                                                    { id: "right", label: "Right Side →" },
                                                    { id: "left", label: "← Left Side" },
                                                    { id: "top", label: "↑ Top Banner" },
                                                    { id: "bottom", label: "↓ Bottom Panel" },
                                                ] as const
                                            ).map((pos) => (
                                                <button
                                                    key={pos.id}
                                                    type="button"
                                                    onClick={() => setPicPosition(pos.id)}
                                                    className={`rounded-lg border px-2.5 py-1.5 text-xs font-extrabold transition cursor-pointer ${
                                                        picPosition === pos.id
                                                            ? "border-teal-700 bg-teal-700 text-white"
                                                            : "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                                                    }`}
                                                >
                                                    {pos.label}
                                                </button>
                                            ))}
                                        </div>
                                    )}
                                </div>
                            </div>
                            <div>
                                <label className="block text-xs font-extrabold text-slate-800 mb-1">3. Optional Photo Caption</label>
                                <input
                                    type="text"
                                    value={picCaption}
                                    onChange={(e) => setPicCaption(e.target.value)}
                                    placeholder="e.g., Figure 1: Clinical Workflow"
                                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs font-medium text-slate-900"
                                />
                            </div>
                            <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-3.5 space-y-2">
                                <button
                                    type="button"
                                    onClick={() => slideImageInputRef.current?.click()}
                                    className="w-full rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2.5 text-xs sm:text-sm font-black text-white cursor-pointer"
                                >
                                    📁 Choose Image File &amp; Place on Slide {picTargetSlideIdx + 1}
                                </button>
                            </div>
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 space-y-2.5">
                                <div className="flex gap-2">
                                    <input
                                        type="text"
                                        value={picSearchQuery}
                                        onChange={(e) => setPicSearchQuery(e.target.value)}
                                        placeholder="Search real photos by keyword..."
                                        className="flex-1 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-medium text-slate-900"
                                    />
                                    <button
                                        type="button"
                                        disabled={picSearchLoading}
                                        onClick={handleSearchPicturesInModal}
                                        className="rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                                    >
                                        {picSearchLoading ? "Searching..." : "Search Photos"}
                                    </button>
                                </div>
                                {picSearchResults.length > 0 && (
                                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                                        {picSearchResults.map((item, idx) => (
                                            <button
                                                key={idx}
                                                type="button"
                                                onClick={() => applyPictureToTargetSlide(item.dataUrl, `"${item.title}"`)}
                                                className="rounded-xl border border-slate-200 bg-white overflow-hidden text-left hover:border-teal-600 cursor-pointer"
                                            >
                                                <img src={item.dataUrl} alt={item.title} className="h-24 w-full object-cover" />
                                                <div className="p-2">
                                                    <p className="text-[11px] font-bold text-slate-800 line-clamp-1">{item.title}</p>
                                                </div>
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Full-Deck Slide Show Preview Modal */}
            {fullPreviewOpen && currentSlide && (
                <div className="fixed inset-0 z-50 bg-slate-950/95 backdrop-blur-xs flex flex-col justify-between p-3 sm:p-6">
                    <div className="mx-auto w-full max-w-6xl flex flex-wrap items-center justify-between gap-2 text-white">
                        <div className="flex items-center gap-2.5">
                            <span className="rounded-lg bg-teal-500 px-2.5 py-1 text-xs font-black text-slate-950">
                                FULL DECK PREVIEW
                            </span>
                            <span className="text-xs sm:text-sm font-bold text-slate-200">
                                Slide {activeSlideIndex + 1} of {slides.length} • {activeTpl.name}
                            </span>
                        </div>
                        <div className="flex items-center gap-2">
                            <button
                                type="button"
                                onClick={handleDownloadPptx}
                                className="rounded-xl bg-amber-500 hover:bg-amber-400 px-3.5 py-1.5 text-xs font-black text-slate-950 cursor-pointer"
                            >
                                Download .PPTX
                            </button>
                            <button
                                type="button"
                                onClick={() => setFullPreviewOpen(false)}
                                className="rounded-xl bg-slate-800 hover:bg-slate-700 px-3.5 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                            >
                                Close Preview ✕
                            </button>
                        </div>
                    </div>

                    <div className="mx-auto w-full max-w-5xl my-auto">
                        <div
                            className="relative rounded-2xl border border-slate-700 shadow-2xl overflow-hidden aspect-video flex flex-col justify-between p-6 sm:p-12"
                            style={{
                                backgroundColor: currentSlide.isCover ? `#${activeTpl.primaryHex}` : `#${activeTpl.bgHex}`,
                                backgroundImage:
                                    currentSlide.isCover && activeTpl.coverBgDataUrl
                                        ? `linear-gradient(rgba(15, 23, 42, 0.62), rgba(15, 23, 42, 0.68)), url(${activeTpl.coverBgDataUrl})`
                                        : undefined,
                                backgroundSize: "cover",
                                backgroundPosition: "center",
                                color: currentSlide.isCover ? "#FFFFFF" : "#0F172A",
                                fontFamily: activeTpl.fontFamily || "inherit",
                            }}
                        >
                            {currentSlide.isCover ? (
                                <div className="relative z-10 my-auto space-y-4 text-center max-w-3xl mx-auto">
                                    {crestDataUrl && (
                                        <img
                                            src={crestDataUrl}
                                            alt="Crest"
                                            className="mx-auto h-16 w-16 sm:h-20 sm:w-20 object-contain rounded-xl bg-white/95 p-1.5"
                                        />
                                    )}
                                    <div
                                        className="inline-block rounded-full px-3.5 py-1 text-xs font-extrabold uppercase tracking-wider"
                                        style={{ backgroundColor: `#${activeTpl.accentHex}`, color: "#FFFFFF" }}
                                    >
                                        {courseCode || programme || "Academic Seminar"}
                                    </div>
                                    <h2 className="text-xl sm:text-3xl md:text-4xl font-black leading-tight text-white">
                                        {currentSlide.title}
                                    </h2>
                                    <div className="space-y-1.5 text-xs sm:text-base text-white/90 font-medium">
                                        {currentSlide.bullets.map((line, i) => (
                                            <p key={i}>{line}</p>
                                        ))}
                                    </div>
                                </div>
                            ) : (
                                <>
                                    <div className="space-y-2">
                                        <div className="flex items-center justify-between">
                                            <span
                                                className="text-xs font-black uppercase tracking-wider"
                                                style={{ color: `#${activeTpl.accentHex}` }}
                                            >
                                                {courseCode ? `${courseCode} • ` : ""}Slide {activeSlideIndex + 1}
                                            </span>
                                            <span className="text-xs font-semibold text-slate-400">{institution}</span>
                                        </div>
                                        <h3
                                            className="text-lg sm:text-2xl md:text-3xl font-black leading-tight border-b-2 pb-2.5"
                                            style={{
                                                color: `#${activeTpl.primaryHex}`,
                                                borderColor: `#${activeTpl.accentHex}`,
                                            }}
                                        >
                                            {currentSlide.title}
                                        </h3>
                                    </div>

                                    <div
                                        className={`my-auto py-4 grid gap-6 items-center ${
                                            currentSlide.visualDataUrl && includeVisuals
                                                ? "grid-cols-1 sm:grid-cols-12"
                                                : "grid-cols-1"
                                        }`}
                                    >
                                        <div className={currentSlide.visualDataUrl && includeVisuals ? "sm:col-span-7" : "col-span-1"}>
                                            <ul className="space-y-3 text-sm sm:text-lg font-medium text-slate-800">
                                                {currentSlide.bullets.map((b, i) => (
                                                    <li key={i} className="flex items-start gap-3">
                                                        <span
                                                            className="mt-2 h-2.5 w-2.5 shrink-0 rounded-full"
                                                            style={{ backgroundColor: `#${activeTpl.accentHex}` }}
                                                        />
                                                        <span>{b}</span>
                                                    </li>
                                                ))}
                                            </ul>
                                        </div>
                                        {currentSlide.visualDataUrl && includeVisuals && (
                                            <div className="sm:col-span-5 flex flex-col items-center justify-center">
                                                <img
                                                    src={currentSlide.visualDataUrl}
                                                    alt={currentSlide.title}
                                                    className="max-h-56 sm:max-h-72 w-full rounded-xl border border-slate-200 object-cover shadow-md bg-white"
                                                />
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex items-center justify-between text-xs font-semibold text-slate-400 pt-2 border-t border-slate-200/70">
                                        <span>{[courseCode, formatInstitutionTitleCase(institution)].filter(Boolean).join(" • ") || studentName || "Academic Seminar"}</span>
                                        <span>
                                            {activeSlideIndex + 1} / {slides.length}
                                        </span>
                                    </div>
                                </>
                            )}
                        </div>
                    </div>

                    <div className="mx-auto w-full max-w-5xl flex items-center justify-between gap-3">
                        <button
                            type="button"
                            disabled={activeSlideIndex === 0}
                            onClick={() => setActiveSlideIndex((i) => Math.max(0, i - 1))}
                            className="rounded-xl bg-slate-800 hover:bg-slate-700 disabled:opacity-40 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white cursor-pointer"
                        >
                            ← Previous Slide
                        </button>
                        <div className="flex gap-1.5 overflow-x-auto max-w-md py-1">
                            {slides.map((_, idx) => (
                                <button
                                    key={idx}
                                    type="button"
                                    onClick={() => setActiveSlideIndex(idx)}
                                    className={`h-2.5 rounded-full transition cursor-pointer ${
                                        idx === activeSlideIndex ? "w-7 bg-amber-400" : "w-2.5 bg-slate-600 hover:bg-slate-400"
                                    }`}
                                />
                            ))}
                        </div>
                        <button
                            type="button"
                            disabled={activeSlideIndex === slides.length - 1}
                            onClick={() => setActiveSlideIndex((i) => Math.min(slides.length - 1, i + 1))}
                            className="rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 px-4 py-2.5 text-xs sm:text-sm font-black text-slate-950 cursor-pointer"
                        >
                            Next Slide →
                        </button>
                    </div>
                </div>
            )}

            {/* Presenter Rehearsal & Viva Teleprompter Modal */}
            {rehearsalOpen && currentSlide && (
                <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6">
                    <div className="w-full max-w-5xl rounded-2xl bg-slate-900 border border-slate-700 text-white shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 px-4 py-3">
                            <div className="flex items-center gap-3">
                                <span className="rounded-lg bg-amber-400 px-2.5 py-1 text-xs font-black text-slate-950">
                                    PRESENTER REHEARSAL
                                </span>
                                <span className="text-xs font-bold text-slate-300">
                                    Slide {activeSlideIndex + 1} of {slides.length}
                                </span>
                                <span className="rounded-lg bg-slate-800 px-2.5 py-1 font-mono text-xs font-bold text-emerald-300">
                                    ⏱ {formatTimer(rehearsalSeconds)}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => setRehearsalRunning((r) => !r)}
                                    className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-bold text-slate-200 hover:bg-slate-800 cursor-pointer"
                                >
                                    {rehearsalRunning ? "Pause" : "Resume"}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setRehearsalSeconds(0)}
                                    className="rounded-lg border border-slate-700 px-2.5 py-1 text-xs font-bold text-slate-200 hover:bg-slate-800 cursor-pointer"
                                >
                                    Reset
                                </button>
                            </div>
                            <button
                                type="button"
                                onClick={() => {
                                    setRehearsalOpen(false)
                                    setRehearsalRunning(false)
                                }}
                                className="rounded-lg bg-slate-800 hover:bg-slate-700 px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer"
                            >
                                Exit Rehearsal ✕
                            </button>
                        </div>

                        <div className="p-4 sm:p-6 overflow-y-auto grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
                            <div className="lg:col-span-7 rounded-xl bg-white text-slate-900 p-5 space-y-3">
                                <span className="text-xs font-black uppercase tracking-wider text-teal-800">
                                    On-Screen Slide
                                </span>
                                <h3 className="text-lg sm:text-xl font-black text-slate-950">{currentSlide.title}</h3>
                                <ul className="space-y-2 text-xs sm:text-sm font-medium text-slate-800 list-disc pl-5">
                                    {currentSlide.bullets.map((b, i) => (
                                        <li key={i}>{b}</li>
                                    ))}
                                </ul>
                            </div>
                            <div className="lg:col-span-5 rounded-xl bg-slate-800/90 border border-slate-700 p-5 space-y-2">
                                <span className="text-xs font-black uppercase tracking-wider text-amber-300">
                                    Your Teleprompter Notes
                                </span>
                                <p className="text-sm sm:text-base text-slate-100 leading-relaxed whitespace-pre-wrap">
                                    {currentSlide.notes || "Speak through the key points displayed on this slide."}
                                </p>
                            </div>
                        </div>

                        <div className="border-t border-slate-800 px-4 py-3 flex items-center justify-between gap-2">
                            <button
                                type="button"
                                disabled={activeSlideIndex === 0}
                                onClick={() => setActiveSlideIndex((i) => Math.max(0, i - 1))}
                                className="rounded-xl border border-slate-700 bg-slate-800 hover:bg-slate-700 disabled:opacity-40 px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                            >
                                ← Previous Slide
                            </button>
                            <button
                                type="button"
                                disabled={activeSlideIndex === slides.length - 1}
                                onClick={() => setActiveSlideIndex((i) => Math.min(slides.length - 1, i + 1))}
                                className="rounded-xl bg-amber-400 hover:bg-amber-300 disabled:opacity-40 px-4 py-2 text-xs font-black text-slate-950 cursor-pointer"
                            >
                                Next Slide →
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </AppShell>
    )
}
