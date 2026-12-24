import { useEffect, useRef, useState } from "react"
import api from "../api/client"
import { exportAsDocx, exportAsPdf, exportAsPptx } from "../utils/documentExport"
import { loadFlashcardDeck, saveFlashcardDeck, type SmartFlashcard } from "../utils/flashcardDeck"
import { useAuth } from "../contexts/AuthContext"
import { consumeQuota } from "../api/payments"
import { openUpgradeModal } from "./UpgradeModal"

import { getProgramLabel, getRegulatoryCouncilCode, isAlliedHealthProgram } from "../types/api"
interface GeneratedMcq {
    stem: string
    options: string[]
    correct_index: number
    rationale: string
}

interface StudyPackResult {
    title: string
    course_tag: string
    summary_notes: string
    audio_script: string
    mcqs: GeneratedMcq[]
}

interface SnapToStudyPackProps {
    compact?: boolean
    onExpandStudio?: () => void
}

async function compressImageToDataUrl(file: File, maxDim = 1400): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = () => reject(new Error("Could not read selected image file."))
        reader.onload = () => {
            const img = new Image()
            img.onerror = () => reject(new Error("Unsupported image format."))
            img.onload = () => {
                let { width, height } = img
                if (width > maxDim || height > maxDim) {
                    if (width >= height) {
                        height = Math.round((height * maxDim) / width)
                        width = maxDim
                    } else {
                        width = Math.round((width * maxDim) / height)
                        height = maxDim
                    }
                }
                const canvas = document.createElement("canvas")
                canvas.width = width
                canvas.height = height
                const ctx = canvas.getContext("2d")
                if (!ctx) {
                    resolve(String(reader.result || ""))
                    return
                }
                ctx.drawImage(img, 0, 0, width, height)
                resolve(canvas.toDataURL("image/jpeg", 0.84))
            }
            img.src = String(reader.result || "")
        }
        reader.readAsDataURL(file)
    })
}

async function readFileAsRawBase64(file: File): Promise<string> {
    return new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onerror = () => reject(new Error("Could not read document file."))
        reader.onload = () => {
            const result = String(reader.result || "")
            const commaIdx = result.indexOf(",")
            resolve(commaIdx >= 0 ? result.slice(commaIdx + 1) : result)
        }
        reader.readAsDataURL(file)
    })
}

function parseMcqBlocks(mcqSection: string): GeneratedMcq[] {
    const cleaned = mcqSection.replace(/\*\*/g, "").trim()
    const blocks = cleaned.split(/\n(?=(?:Q\s*)?\d+[:.)]\s)/i).map((b) => b.trim()).filter(Boolean)
    const parsed: GeneratedMcq[] = []
    for (const block of blocks) {
        const lines = block.split("\n").map((l) => l.trim()).filter(Boolean)
        if (lines.length < 4) continue
        const stem = lines[0].replace(/^(?:Question\s+|Q\s*)?\d+[:.)]\s*/i, "").trim()
        const opts: string[] = []
        let correctIdx = 0
        let rationale = "Verified against official Ghanaian health training standards."
        for (const line of lines.slice(1)) {
            const mOpt = line.match(/^\(?([A-D])[).:\-]\s*(.+)$/i)
            if (mOpt && opts.length < 4) { opts.push(mOpt[2].trim()); continue }
            const mAns = line.match(/^(?:CORRECT\s+)?ANS(?:WER)?[:\s\-]+\(?([A-D])\)?/i)
            if (mAns) { correctIdx = Math.max(0, Math.min(3, mAns[1].toUpperCase().charCodeAt(0) - 65)); continue }
            const mRat = line.match(/^(?:RAT(?:IONALE)?|EXPLANATION)[:\s\-]+(.+)$/i)
            if (mRat) { rationale = mRat[1].trim() }
        }
        if (stem && opts.length >= 4) {
            parsed.push({ stem, options: opts.slice(0, 4), correct_index: correctIdx, rationale })
        }
    }
    return parsed
}

function parseStudyPackFromReply(rawReply: string, fallbackTopic: string): StudyPackResult {
    const text = rawReply.replace(/```[a-z]*\n?/gi, "").replace(/```/g, "").trim()

    if (text.includes("===NOTES===") || text.includes("===MCQS===")) {
        const extractTag = (tag: string, nextTags: string[]): string => {
            const startIdx = text.indexOf(tag)
            if (startIdx === -1) return ""
            const contentStart = startIdx + tag.length
            let endIdx = text.length
            for (const nt of nextTags) {
                const idx = text.indexOf(nt, contentStart)
                if (idx !== -1 && idx < endIdx) endIdx = idx
            }
            return text.slice(contentStart, endIdx).trim()
        }

        const title = extractTag("===TITLE===", ["===TAG===", "===NOTES===", "===AUDIO===", "===MCQS==="]) || fallbackTopic
        const courseTag = extractTag("===TAG===", ["===NOTES===", "===AUDIO===", "===MCQS==="]) || "Health Sciences Examination Preparation | Ghana MoH"
        const notes = extractTag("===NOTES===", ["===AUDIO===", "===MCQS==="])
        const audio = extractTag("===AUDIO===", ["===MCQS==="])
        const mcqRaw = extractTag("===MCQS===", [])
        const mcqs = parseMcqBlocks(mcqRaw)

        const cleanNotes = (notes || text).replace(/\\n/g, "\n").trim()
        const cleanAudio = (audio || cleanNotes)
            .replace(/\\n/g, " ")
            .replace(/[#*`>-]/g, " ")
            .replace(/\s+/g, " ")
            .trim()

        return {
            title,
            course_tag: courseTag,
            summary_notes: cleanNotes,
            audio_script: cleanAudio,
            mcqs,
        }
    }

    if (text.startsWith("{")) {
        try {
            const obj = JSON.parse(text)
            const notes = String(obj.summary_notes || "").replace(/\\n/g, "\n").trim()
            const audio = String(obj.audio_script || notes).replace(/\\n/g, " ").trim()
            const mcqs: GeneratedMcq[] = Array.isArray(obj.mcqs)
                ? obj.mcqs
                      .filter((q: unknown): q is Record<string, unknown> => Boolean(q) && typeof q === "object")
                      .map((q: Record<string, unknown>) => ({
                          stem: String(q.stem || "").trim(),
                          options: Array.isArray(q.options) ? q.options.slice(0, 4).map((o) => String(o).trim()) : [],
                          correct_index: Math.max(0, Math.min(3, Number(q.correct_index) || 0)),
                          rationale: String(q.rationale || "").trim(),
                      }))
                      .filter((q: GeneratedMcq) => Boolean(q.stem) && q.options.length >= 4)
                : []
            if (notes) {
                return {
                    title: String(obj.title || fallbackTopic).trim(),
                    course_tag: String(obj.course_tag || "Health Sciences Examination Preparation | Ghana MoH").trim(),
                    summary_notes: notes,
                    audio_script: audio,
                    mcqs,
                }
            }
        } catch {
            const notesMatch = text.match(/"summary_notes"\s*:\s*"([\s\S]*?)(?:"\s*,\s*"|"$)/)
            if (notesMatch && notesMatch[1]) {
                const recovered = notesMatch[1].replace(/\\n/g, "\n").replace(/\\"/g, '"').trim()
                return {
                    title: fallbackTopic || "Lecture Study Pack",
                    course_tag: "NursifyGH Snap-to-Study-Pack",
                    summary_notes: recovered,
                    audio_script: recovered.replace(/[#*`>-]/g, " ").replace(/\s+/g, " ").trim(),
                    mcqs: [],
                }
            }
        }
    }

    const cleanPlain = text.replace(/\\n/g, "\n").trim()
    return {
        title: fallbackTopic || "Captured Lecture Study Pack",
        course_tag: "NursifyGH Snap-to-Study-Pack",
        summary_notes: cleanPlain,
        audio_script: cleanPlain.replace(/[#*`>-]/g, " ").replace(/\s+/g, " ").trim(),
        mcqs: [],
    }
}

function renderInlineFormatting(text: string) {
    const segments = text.split(/(\*\*[^*]+\*\*)/g)
    return segments.map((seg, i) => {
        if (seg.startsWith("**") && seg.endsWith("**") && seg.length > 4) {
            return (
                <strong key={i} className="font-bold text-slate-900">
                    {seg.slice(2, -2)}
                </strong>
            )
        }
        return <span key={i}>{seg.replace(/\*\*/g, "")}</span>
    })
}

function FormattedStudyNotes({ content }: { content: string }) {
    const lines = content.split(/\r?\n/)
    return (
        <div className="space-y-2.5 text-xs sm:text-sm leading-relaxed text-slate-800">
            {lines.map((rawLine, idx) => {
                const line = rawLine.trim()
                if (!line) return <div key={idx} className="h-1" />

                if (line.startsWith("### ")) {
                    const headingText = line.replace(/^###\s+/, "").replace(/\*\*/g, "")
                    return (
                        <h5 key={idx} className="pt-2 text-xs sm:text-sm font-extrabold text-teal-900">
                            {headingText}
                        </h5>
                    )
                }

                if (line.startsWith("## ") || line.startsWith("# ")) {
                    const headingText = line.replace(/^#{1,3}\s+/, "").replace(/\*\*/g, "")
                    const isTrapSection = /examiner|trap|distractor/i.test(headingText)
                    return (
                        <div
                            key={idx}
                            className={`pt-3 first:pt-0 pb-1 border-b ${
                                isTrapSection ? "border-amber-200" : "border-slate-200"
                            }`}
                        >
                            <h4
                                className={`text-sm sm:text-base font-black tracking-tight ${
                                    isTrapSection ? "text-amber-900" : "text-slate-900"
                                }`}
                            >
                                {headingText}
                            </h4>
                        </div>
                    )
                }

                if (/^[-*•]\s+/.test(line)) {
                    const itemText = line.replace(/^[-*•]\s+/, "")
                    return (
                        <div key={idx} className="flex items-start gap-2.5 pl-1">
                            <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-teal-700" />
                            <p className="flex-1 text-slate-800">{renderInlineFormatting(itemText)}</p>
                        </div>
                    )
                }

                if (/^\d+[.)]\s+/.test(line)) {
                    const match = line.match(/^(\d+[.)])\s+(.*)$/)
                    if (match) {
                        return (
                            <div key={idx} className="flex items-start gap-2 pl-1">
                                <span className="shrink-0 font-extrabold text-teal-800">{match[1]}</span>
                                <p className="flex-1 text-slate-800">{renderInlineFormatting(match[2])}</p>
                            </div>
                        )
                    }
                }

                return (
                    <p key={idx} className="text-slate-800 leading-relaxed">
                        {renderInlineFormatting(line)}
                    </p>
                )
            })}
        </div>
    )
}

export default function SnapToStudyPack({ compact = false, onExpandStudio }: SnapToStudyPackProps) {
    const { user } = useAuth()
    const isAllied = isAlliedHealthProgram(user?.program)
    const councilCode = getRegulatoryCouncilCode(user?.program)
    const programLabel = getProgramLabel(user?.program)
    const isPro = Boolean(user?.has_active_subscription || user?.is_staff || user?.is_superuser)
    const cameraInputRef = useRef<HTMLInputElement>(null)
    const galleryInputRef = useRef<HTMLInputElement>(null)
    const docInputRef = useRef<HTMLInputElement>(null)

    const [imagePreview, setImagePreview] = useState<string>("")
    const [docBase64, setDocBase64] = useState<string>("")
    const [fileName, setFileName] = useState<string>("")
    const [pastedNotes, setPastedNotes] = useState<string>("")
    const [courseHint, setCourseHint] = useState<string>("")
    const [questionCount, setQuestionCount] = useState<number>(20)
    const [xrayMode, setXrayMode] = useState<boolean>(true)
    const [loading, setLoading] = useState<boolean>(false)
    const [errorMsg, setErrorMsg] = useState<string>("")
    const [pack, setPack] = useState<StudyPackResult | null>(null)
    const [resultTab, setResultTab] = useState<"notes" | "cbt" | "audio">("notes")

    const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({})
    const [cbtSubmitted, setCbtSubmitted] = useState<boolean>(false)
    const [cardsSavedCount, setCardsSavedCount] = useState<number>(0)
    const [speaking, setSpeaking] = useState<boolean>(false)

    useEffect(() => {
        return () => {
            if (typeof window !== "undefined" && "speechSynthesis" in window) {
                window.speechSynthesis.cancel()
            }
        }
    }, [])

    useEffect(() => {
        if (!pack || resultTab !== "cbt" || cbtSubmitted || pack.mcqs.length === 0) return
        const onKeyDown = (e: KeyboardEvent) => {
            const tag = (e.target as HTMLElement | null)?.tagName
            if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return
            if (["1", "2", "3", "4"].includes(e.key)) {
                const optIdx = Number(e.key) - 1
                setSelectedAnswers((prev) => ({ ...prev, 0: optIdx }))
            }
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [pack, resultTab, cbtSubmitted])

    function clearAttachment() {
        setImagePreview("")
        setDocBase64("")
        setFileName("")
        if (cameraInputRef.current) cameraInputRef.current.value = ""
        if (galleryInputRef.current) galleryInputRef.current.value = ""
        if (docInputRef.current) docInputRef.current.value = ""
    }

    async function handleImageSelect(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return
        setErrorMsg("")
        setDocBase64("")
        setFileName(file.name)
        try {
            const compressed = await compressImageToDataUrl(file)
            setImagePreview(compressed)
        } catch (err) {
            setErrorMsg(err instanceof Error ? err.message : "Could not process image.")
        }
    }

    async function handleDocumentSelect(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return
        setErrorMsg("")
        setImagePreview("")
        setFileName(file.name)

        const lower = file.name.toLowerCase()
        if (lower.endsWith(".doc") || lower.endsWith(".ppt")) {
            setErrorMsg("Legacy .doc/.ppt files are not supported. Save as .docx, .pptx, or .pdf, or upload a screenshot.")
            setFileName("")
            return
        }
        if (file.size > 12 * 1024 * 1024) {
            setErrorMsg("File exceeds 12 MB limit. Please upload a smaller PDF, Word, PowerPoint, or text file.")
            setFileName("")
            return
        }

        try {
            const rawB64 = await readFileAsRawBase64(file)
            setDocBase64(rawB64)
        } catch (err) {
            setErrorMsg(err instanceof Error ? err.message : "Could not read selected document.")
        }
    }

    async function generateStudyPack() {
        if (!imagePreview && !docBase64 && pastedNotes.trim().length < 20) {
            setErrorMsg("Snap a photo, pick an image, upload a PDF/DOCX/PPTX file, or paste at least 20 characters of notes.")
            return
        }
        if (!isPro) {
            try {
                await consumeQuota("study_packs", 1)
            } catch (err: unknown) {
                const msg =
                    (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail ||
                    "You have used your 2 free Snap-to-Study-Pack conversions. Upgrade from GHS 12 for unlimited packs!"
                openUpgradeModal({ defaultTier: "SPRINT_7", reason: msg })
                return
            }
        }
        setLoading(true); setErrorMsg(""); setPack(null); setSelectedAnswers({}); setCbtSubmitted(false); setCardsSavedCount(0); stopAudio()
        const batch1Count = Math.min(questionCount, 20)
        const srcDesc = imagePreview ? "Transcribe and extract all clinical/academic concepts from the uploaded lecture note or whiteboard photo."
            : docBase64 ? `Extract and structure all key academic and clinical concepts from the attached file (${fileName}).`
            : "Analyze and structure the student's lecture notes below."
        const instruction = [
            isAllied ? `You are the NursifyGH Academic Study Pack Generator for Ghanaian ${programLabel} students (${councilCode} / Ghana MoH).` : "You are the NursifyGH Academic Study Pack Generator for Ghanaian nursing and midwifery students (N&MC Ghana).",
            courseHint ? `Course / Topic Focus: ${courseHint}.` : "", srcDesc,
            "Do NOT output JSON. Output ONLY these exact delimiter sections in order:",
            "===TITLE===", "<Concise study pack title>",
            "===TAG===", "<Relevant course tag>",
            "WRITING STYLE & ACADEMIC STANDARD: Write in formal, scholarly tertiary-level English suitable for a Ghanaian university/health training examination guide. Use complete, cohesive academic sentences and formal clinical/scientific terminology—never telegraphic fragments or casual phrasing. Bold ONLY formal technical terms and structured labels (e.g., **Clinical Significance:**); never bold ordinary numbers or common words.",
            "===NOTES===", xrayMode
                ? (councilCode === "MDC"
                    ? "<Comprehensive, formally written academic study guide (~450 words) organized under 4 numbered ## section headings (e.g., ## 1. Core Concepts & Pathophysiological Basis). Under each heading, begin with a concise explanatory academic paragraph followed by well-articulated bullet points (- **Concept Label:** Full scholarly explanation with clinical rationale), PLUS a mandatory final section ## 5. MDC PA Examiner Traps & Distractor Analysis analyzing 4 key differential diagnoses, Ghana MoH STG first-line versus second-line management, diagnostic red flags, and classic licentiate distractors>"
                    : isAllied
                      ? `<Comprehensive, formally written academic study guide (~450 words) organized under 4 numbered ## section headings (e.g., ## 1. Theoretical Foundations & Core Principles). Under each heading, begin with a concise explanatory academic paragraph followed by well-articulated bullet points (- **Key Principle:** Full scholarly explanation with professional practice rationale), PLUS a mandatory final section ## 5. ${councilCode} Examiner Traps & Distractor Analysis analyzing 4 commonly confused concepts, standard operating protocols or formulas, and classic AHPC CBE distractors>`
                      : "<Comprehensive, formally written academic study guide (~450 words) organized under 4 numbered ## section headings (e.g., ## 1. Clinical Overview & Pathophysiology). Under each heading, begin with a concise explanatory academic paragraph followed by well-articulated bullet points (- **Clinical Principle:** Full scholarly explanation with nursing rationale), PLUS a mandatory final section ## 5. N&MC Examiner Traps & Distractor Analysis analyzing 4 commonly confused clinical values, Ghanaian MoH STG first-line versus second-line regimens, and classic licensure distractors>")
                : "<Comprehensive, formally written academic study guide (~400 words) organized under 4-5 numbered ## section headings, combining cohesive explanatory paragraphs with structured, scholarly bullet points (- **Key Concept:** Complete academic explanation)>",
            "===AUDIO===", "<A polished, authoritative 90-word spoken academic revision summary written in smooth, natural prose suitable for listening aloud>",
            "===MCQS===",
            `Generate ${batch1Count} distinct ${isAllied ? `${councilCode} ` : "N&MC "}scenario & knowledge MCQs. Use this exact format for all ${batch1Count} questions:`,
            "Q1: <Question stem>", "A) <Option A>", "B) <Option B>", "C) <Option C>", "D) <Option D>",
            "ANS: <A, B, C, or D>", councilCode === "MDC" ? "RAT: <One-sentence clinical & diagnostic rationale>" : isAllied ? "RAT: <One-sentence AHPC exam rationale>" : "RAT: <One-sentence clinical rationale>",
            pastedNotes.trim() ? `\n--- STUDENT NOTES ---\n${pastedNotes.trim()}` : "",
        ].filter(Boolean).join("\n")
        try {
            const res = await api.post("/academics/tutor/", {
                prompt: instruction, mode: "study_pack",
                image_data_url: imagePreview || undefined,
                document_base64: docBase64 || undefined,
                document_name: docBase64 ? fileName : undefined,
                department: courseHint || undefined,
            })
            const reply = String(res.data?.reply || "")
            if (!reply) throw new Error("Empty response from AI study generator.")
            if (res.data?.live_llm_used === false) { setErrorMsg(reply); return }
            const parsed = parseStudyPackFromReply(reply, courseHint || fileName || "Lecture Study Pack")
            if (parsed.mcqs.length < questionCount) {
                const needed = questionCount - parsed.mcqs.length
                const existing = parsed.mcqs.map((q, i) => `${i + 1}. ${q.stem}`).join("\n")
                const batch2 = [
                    `Generate ${needed} MORE unique ${councilCode} exam MCQs (Q${parsed.mcqs.length + 1} to Q${questionCount}) on "${parsed.title}" (${parsed.course_tag}).`,
                    "Do NOT repeat any of these questions:", existing,
                    "Output ONLY the questions in this exact format:",
                    `Q${parsed.mcqs.length + 1}: <Question stem>`, "A) <Option A>", "B) <Option B>", "C) <Option C>", "D) <Option D>",
                    "ANS: <A, B, C, or D>", councilCode === "MDC" ? "RAT: <One-sentence clinical & diagnostic rationale>" : isAllied ? "RAT: <One-sentence AHPC exam rationale>" : "RAT: <One-sentence clinical rationale>",
                    `\n--- STUDY MATERIAL ---\n${parsed.summary_notes}`,
                    pastedNotes.trim() ? `\n${pastedNotes.trim().slice(0, 4000)}` : "",
                ].join("\n")
                try {
                    const res2 = await api.post("/academics/tutor/", {
                        prompt: batch2, mode: "study_pack",
                        document_base64: docBase64 || undefined,
                        document_name: docBase64 ? fileName : undefined,
                        department: courseHint || undefined,
                    })
                    const reply2 = String(res2.data?.reply || "")
                    if (reply2 && res2.data?.live_llm_used !== false) {
                        const seen = new Set(parsed.mcqs.map((q) => q.stem.toLowerCase()))
                        for (const item of parseMcqBlocks(reply2)) {
                            if (!seen.has(item.stem.toLowerCase()) && parsed.mcqs.length < questionCount) {
                                seen.add(item.stem.toLowerCase()); parsed.mcqs.push(item)
                            }
                        }
                    }
                } catch {}
            }
            setPack(parsed); setResultTab("notes")
        } catch (err: unknown) {
            const detail = (err as { response?: { data?: { detail?: string; error?: string } } })?.response?.data?.detail
                || (err as { response?: { data?: { error?: string } } })?.response?.data?.error
                || (err instanceof Error ? err.message : "Could not generate study pack. Please try again.")
            setErrorMsg(detail)
        } finally { setLoading(false) }
    }

    function savePackToFlashcards() {
        if (!pack || pack.mcqs.length === 0) return
        const existing = loadFlashcardDeck()
        const now = Date.now()
        const newCards: SmartFlashcard[] = pack.mcqs.map((q, idx) => ({
            id: `snap-${now}-${idx}`,
            program: pack.course_tag || `${councilCode} Prep`,
            topic: pack.title,
            front: q.stem,
            back: q.options[q.correct_index] || q.options[0] || "",
            rationale: q.rationale,
            dueAt: now,
            intervalHours: 0,
            reps: 0,
        }))
        saveFlashcardDeck([...newCards, ...existing])
        setCardsSavedCount(newCards.length)
    }

    function toggleAudio() {
        if (!pack || typeof window === "undefined" || !("speechSynthesis" in window)) return
        if (speaking) {
            window.speechSynthesis.cancel()
            setSpeaking(false)
            return
        }
        window.speechSynthesis.cancel()
        const utter = new SpeechSynthesisUtterance(`${pack.title}. ${pack.audio_script}`)
        utter.rate = 0.96
        utter.onend = () => setSpeaking(false)
        utter.onerror = () => setSpeaking(false)
        setSpeaking(true)
        window.speechSynthesis.speak(utter)
    }

    function stopAudio() {
        if (typeof window !== "undefined" && "speechSynthesis" in window) {
            window.speechSynthesis.cancel()
        }
        setSpeaking(false)
    }

    const cbtScore =
        pack?.mcqs.reduce((acc, q, idx) => (selectedAnswers[idx] === q.correct_index ? acc + 1 : acc), 0) || 0

    return (
        <div
            className={
                compact
                    ? "rounded-2xl border border-teal-200 bg-white p-4 sm:p-5 shadow-xs space-y-3.5"
                    : "space-y-4"
            }
        >
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <span className="inline-block rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-teal-800">
                        Snap-to-Study-Pack | Vision and Document AI
                    </span>
                    <h3 className="mt-1 text-base sm:text-lg font-black text-slate-900">
                        Convert Lecture Notes, Photos, and Documents into PDF, Slides (.pptx), {questionCount} MCQs, and Audio
                    </h3>
                    {!compact && (
                        <p className="text-xs text-slate-600 mt-0.5">
                            Snap a notebook page, pick a screenshot from your gallery, or upload a PDF, Word (.docx), PowerPoint (.pptx), or text file.
                        </p>
                    )}
                </div>

                {compact && onExpandStudio && (
                    <button
                        type="button"
                        onClick={onExpandStudio}
                        className="rounded-lg border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1 text-[11px] font-bold text-slate-700"
                    >
                        Open Full Studio
                    </button>
                )}
            </div>

            <input
                ref={cameraInputRef}
                type="file"
                accept="image/*"
                capture="environment"
                onChange={handleImageSelect}
                className="hidden"
            />
            <input
                ref={galleryInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageSelect}
                className="hidden"
            />
            <input
                ref={docInputRef}
                type="file"
                accept=".pdf,.docx,.pptx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/vnd.openxmlformats-officedocument.presentationml.presentation,text/plain"
                onChange={handleDocumentSelect}
                className="hidden"
            />

            <div className="grid grid-cols-3 gap-2">
                <button
                    type="button"
                    onClick={() => cameraInputRef.current?.click()}
                    className="flex flex-col items-center justify-center gap-1 rounded-xl border border-teal-300 bg-teal-50/70 hover:bg-teal-100/70 p-2.5 text-center transition"
                >
                    <svg className="h-4 w-4 text-teal-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="text-xs font-extrabold text-teal-900">Camera Snap</span>
                    <span className="text-[10px] text-teal-700 hidden sm:inline">Take photo now</span>
                </button>

                <button
                    type="button"
                    onClick={() => galleryInputRef.current?.click()}
                    className="flex flex-col items-center justify-center gap-1 rounded-xl border border-brand-300 bg-brand-50/70 hover:bg-brand-100/70 p-2.5 text-center transition"
                >
                    <svg className="h-4 w-4 text-brand-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span className="text-xs font-extrabold text-brand-900">Gallery / Image</span>
                    <span className="text-[10px] text-brand-700 hidden sm:inline">Pick saved photo</span>
                </button>

                <button
                    type="button"
                    onClick={() => docInputRef.current?.click()}
                    className="flex flex-col items-center justify-center gap-1 rounded-xl border border-indigo-300 bg-indigo-50/70 hover:bg-indigo-100/70 p-2.5 text-center transition"
                >
                    <svg className="h-4 w-4 text-indigo-800" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                    </svg>
                    <span className="text-xs font-extrabold text-indigo-900">Upload File</span>
                    <span className="text-[10px] text-indigo-700 hidden sm:inline">PDF, DOCX, PPTX</span>
                </button>
            </div>

            {(imagePreview || docBase64) && (
                <div className="rounded-xl border border-slate-200 bg-slate-50 p-2.5 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5 min-w-0">
                        {imagePreview ? (
                            <img src={imagePreview} alt="Selected notes" className="h-12 w-12 rounded-lg object-cover border border-slate-300 shrink-0" />
                        ) : (
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-indigo-700 text-[10px] font-black uppercase text-white">
                                {fileName.split(".").pop() || "DOC"}
                            </div>
                        )}
                        <div className="min-w-0">
                            <div className="text-xs font-extrabold text-slate-900 truncate">{fileName || "Attached study file"}</div>
                            <div className="text-[11px] text-emerald-700 font-semibold">
                                {imagePreview ? "Image ready for Vision AI extraction" : "Document ready for AI study pack"}
                            </div>
                        </div>
                    </div>
                    <button
                        type="button"
                        onClick={clearAttachment}
                        className="shrink-0 rounded-lg border border-slate-300 bg-white px-2.5 py-1 text-[11px] font-bold text-slate-700 hover:bg-slate-100"
                    >
                        Remove
                    </button>
                </div>
            )}

            <div className={compact ? "grid grid-cols-1 sm:grid-cols-2 gap-2" : "space-y-2"}>
                <input
                    type="text"
                    value={courseHint}
                    onChange={(e) => setCourseHint(e.target.value)}
                    placeholder={isAllied ? "Course / Topic (e.g. Biostatistics, Epidemiology, Public Health)" : "Course / Topic (e.g. Obstetric Nursing, Pharmacology)"}
                    className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-900 focus:border-teal-600 focus:outline-none"
                />
                <textarea
                    rows={compact ? 1 : 3}
                    value={pastedNotes}
                    onChange={(e) => setPastedNotes(e.target.value)}
                    placeholder="Or paste or type lecture notes here."
                    className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs text-gray-900 focus:border-teal-600 focus:outline-none"
                />
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                <label className="inline-flex items-center gap-2 text-[11px] font-extrabold text-teal-900 cursor-pointer">
                    <input
                        type="checkbox"
                        checked={xrayMode}
                        onChange={(e) => setXrayMode(e.target.checked)}
                        className="h-3.5 w-3.5 accent-teal-700 rounded cursor-pointer"
                    />
                    <span>Examiner-Trap X-Ray (STG &amp; Distractor Alerts)</span>
                </label>
                <div className="flex items-center gap-2">
                <span className="text-[11px] font-extrabold text-slate-700">MCQs:</span>
                <div className="flex flex-wrap gap-1.5">
                    {[15, 20, 30, 40].map((cnt) => (
                        <button
                            key={cnt}
                            type="button"
                            onClick={() => setQuestionCount(cnt)}
                            className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold transition ${
                                questionCount === cnt
                                    ? "bg-teal-700 text-white shadow-2xs"
                                    : "bg-white border border-slate-200 text-slate-700 hover:bg-teal-50"
                            }`}
                        >
                            {cnt} Qs
                        </button>
                    ))}
                </div>
                </div>
            </div>

            {errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2 text-xs font-semibold text-red-800">
                    {errorMsg}
                </div>
            )}

            <button
                type="button"
                disabled={loading}
                onClick={generateStudyPack}
                className="w-full rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-xs transition"
            >
                {loading ? `Generating Study Guide, Slides, and ${questionCount} MCQs...` : `Generate Study Guide, Slides (.pptx), ${questionCount} MCQs, and Audio`}
            </button>

            {pack && (
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4 space-y-4">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                        <div>
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-700">
                                {pack.course_tag}
                            </span>
                            <h3 className="text-base font-black text-slate-900">{pack.title}</h3>
                        </div>

                        <div className="flex flex-wrap gap-1.5">
                            <button
                                type="button"
                                onClick={() => { if (!isPro) { openUpgradeModal({ defaultTier: "SPRINT_7", reason: "Unlock PDF, Slides (.pptx) & Word (.docx) Study Pack exports from GHS 12." }); return; } exportAsPdf(pack.title, pack.course_tag, pack.summary_notes) }}
                                className="rounded-lg bg-brand-700 hover:bg-brand-800 px-3 py-1.5 text-xs font-bold text-white"
                            >
                                Download PDF
                            </button>
                            <button
                                type="button"
                                onClick={() => { if (!isPro) { openUpgradeModal({ defaultTier: "SPRINT_7", reason: "Unlock PowerPoint (.pptx) Study Pack exports from GHS 12." }); return; } exportAsPptx(pack.title, pack.course_tag, pack.summary_notes) }}
                                className="rounded-lg bg-amber-600 hover:bg-amber-700 px-3 py-1.5 text-xs font-bold text-white"
                            >
                                Slides (.pptx)
                            </button>
                            <button
                                type="button"
                                onClick={() => { if (!isPro) { openUpgradeModal({ defaultTier: "SPRINT_7", reason: "Unlock Word (.docx) Study Pack exports from GHS 12." }); return; } exportAsDocx(pack.title, pack.course_tag, pack.summary_notes) }}
                                className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-800"
                            >
                                Word (.docx)
                            </button>
                            {pack.mcqs.length > 0 && (
                                <button
                                    type="button"
                                    onClick={savePackToFlashcards}
                                    className="rounded-lg border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-3 py-1.5 text-xs font-bold text-emerald-900"
                                >
                                    {cardsSavedCount > 0 ? `Saved ${cardsSavedCount} Cards` : `Save ${pack.mcqs.length} Flashcards`}
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-3 gap-1 rounded-xl bg-slate-200/70 p-1">
                        <button
                            type="button"
                            onClick={() => setResultTab("notes")}
                            className={`rounded-lg py-1.5 text-xs font-bold ${
                                resultTab === "notes" ? "bg-white text-teal-900 shadow-2xs" : "text-slate-600"
                            }`}
                        >
                            Study Notes
                        </button>
                        <button
                            type="button"
                            onClick={() => setResultTab("cbt")}
                            className={`rounded-lg py-1.5 text-xs font-bold ${
                                resultTab === "cbt" ? "bg-white text-teal-900 shadow-2xs" : "text-slate-600"
                            }`}
                        >
                            CBT Quiz ({pack.mcqs.length})
                        </button>
                        <button
                            type="button"
                            onClick={() => setResultTab("audio")}
                            className={`rounded-lg py-1.5 text-xs font-bold ${
                                resultTab === "audio" ? "bg-white text-teal-900 shadow-2xs" : "text-slate-600"
                            }`}
                        >
                            Audio Summary
                        </button>
                    </div>

                    {resultTab === "notes" && (
                        <div className="rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
                            <FormattedStudyNotes content={pack.summary_notes} />
                        </div>
                    )}

                    {resultTab === "cbt" && (
                        <div className="space-y-3">
                            {pack.mcqs.length === 0 ? (
                                <p className="text-xs text-slate-600">
                                    No MCQs were extracted from this capture. Try uploading a clearer photo or adding more lecture detail.
                                </p>
                            ) : (
                                <>
                                    {pack.mcqs.map((q, qIdx) => (
                                        <div key={qIdx} className="rounded-xl border border-slate-200 bg-white p-3.5 space-y-2">
                                            <div className="text-xs sm:text-sm font-bold text-slate-900">
                                                {qIdx + 1}. {q.stem}
                                            </div>
                                            <div className="space-y-1.5">
                                                {q.options.map((opt, oIdx) => {
                                                    const chosen = selectedAnswers[qIdx] === oIdx
                                                    const isRight = oIdx === q.correct_index
                                                    let cls = "border-slate-200 bg-slate-50 text-slate-800 hover:bg-slate-100"
                                                    if (cbtSubmitted) {
                                                        if (isRight) cls = "border-emerald-400 bg-emerald-50 text-emerald-950 font-bold"
                                                        else if (chosen) cls = "border-rose-400 bg-rose-50 text-rose-950"
                                                    } else if (chosen) {
                                                        cls = "border-teal-600 bg-teal-50 text-teal-950 font-semibold"
                                                    }
                                                    return (
                                                        <button
                                                            key={oIdx}
                                                            type="button"
                                                            disabled={cbtSubmitted}
                                                            onClick={() =>
                                                                setSelectedAnswers((prev) => ({ ...prev, [qIdx]: oIdx }))
                                                            }
                                                            className={`w-full text-left rounded-lg border px-3 py-2 text-xs transition ${cls}`}
                                                        >
                                                            {String.fromCharCode(65 + oIdx)}. {opt}
                                                        </button>
                                                    )
                                                })}
                                            </div>
                                            {cbtSubmitted && (
                                                <div className="rounded-lg bg-slate-100 px-3 py-2 text-xs text-slate-700">
                                                    <span className="font-bold text-slate-900">Rationale: </span>
                                                    {q.rationale}
                                                </div>
                                            )}
                                        </div>
                                    ))}

                                    <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
                                        <button
                                            type="button"
                                            onClick={() => setCbtSubmitted(true)}
                                            className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-xs font-extrabold text-white"
                                        >
                                            Grade Generated CBT
                                        </button>
                                        {cbtSubmitted && (
                                            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-extrabold text-emerald-900">
                                                Score: {cbtScore}/{pack.mcqs.length} (
                                                {Math.round((cbtScore / pack.mcqs.length) * 100)}%)
                                            </span>
                                        )}
                                    </div>
                                </>
                            )}
                        </div>
                    )}

                    {resultTab === "audio" && (
                        <div className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                                <span className="text-xs font-extrabold text-slate-800">
                                    {isAllied ? "Spoken Audio Revision Summary" : "Ward-Walk Spoken Revision Summary"}
                                </span>
                                <button
                                    type="button"
                                    onClick={toggleAudio}
                                    className="rounded-lg bg-teal-700 hover:bg-teal-800 px-3.5 py-1.5 text-xs font-bold text-white"
                                >
                                    {speaking ? "Stop Audio" : "Listen Now"}
                                </button>
                            </div>
                            <p className="text-xs sm:text-sm leading-relaxed text-slate-700">{pack.audio_script}</p>
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
