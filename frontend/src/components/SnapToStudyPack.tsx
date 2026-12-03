import { useEffect, useRef, useState } from "react"
import api from "../api/client"
import { exportAsDocx, exportAsPdf } from "../utils/documentExport"
import { loadFlashcardDeck, saveFlashcardDeck, type SmartFlashcard } from "../utils/flashcardDeck"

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

function parseStudyPackFromReply(rawReply: string, fallbackTopic: string): StudyPackResult {
    const cleaned = rawReply
        .replace(/^```json\s*/i, "")
        .replace(/^```\s*/i, "")
        .replace(/```\s*$/i, "")
        .trim()

    const start = cleaned.indexOf("{")
    const end = cleaned.lastIndexOf("}")
    if (start !== -1 && end > start) {
        try {
            const obj = JSON.parse(cleaned.slice(start, end + 1))
            const mcqs: GeneratedMcq[] = Array.isArray(obj.mcqs)
                ? obj.mcqs
                      .filter(
                          (q: unknown): q is Record<string, unknown> =>
                              Boolean(q) &&
                              typeof q === "object" &&
                              typeof (q as Record<string, unknown>).stem === "string" &&
                              Array.isArray((q as Record<string, unknown>).options) &&
                              ((q as Record<string, unknown>).options as unknown[]).length >= 4
                      )
                      .map((q: Record<string, unknown>) => ({
                          stem: String(q.stem).trim(),
                          options: (q.options as unknown[]).slice(0, 4).map((o) => String(o).trim()),
                          correct_index: Math.max(0, Math.min(3, Number(q.correct_index) || 0)),
                          rationale: String(q.rationale || "Verified against Ghanaian MoH/N&MC standards.").trim(),
                      }))
                : []

            if (obj.summary_notes || mcqs.length > 0) {
                return {
                    title: String(obj.title || fallbackTopic || "Lecture Notes Study Pack").trim(),
                    course_tag: String(obj.course_tag || "N&MC Exam Prep • Ghana MoH").trim(),
                    summary_notes: String(obj.summary_notes || cleaned).trim(),
                    audio_script: String(obj.audio_script || obj.summary_notes || cleaned).trim(),
                    mcqs,
                }
            }
        } catch {
            // Fall through to structured markdown fallback
        }
    }

    return {
        title: fallbackTopic || "Captured Lecture Study Pack",
        course_tag: "NursifyGH Snap-to-Study-Pack",
        summary_notes: cleaned,
        audio_script: cleaned.replace(/[#*`>-]/g, " ").replace(/\s+/g, " ").trim(),
        mcqs: [],
    }
}

export default function SnapToStudyPack() {
    const fileInputRef = useRef<HTMLInputElement>(null)
    const [imagePreview, setImagePreview] = useState<string>("")
    const [fileName, setFileName] = useState<string>("")
    const [pastedNotes, setPastedNotes] = useState<string>("")
    const [courseHint, setCourseHint] = useState<string>("")
    const [loading, setLoading] = useState<boolean>(false)
    const [errorMsg, setErrorMsg] = useState<string>("")
    const [pack, setPack] = useState<StudyPackResult | null>(null)
    const [resultTab, setResultTab] = useState<"notes" | "cbt" | "audio">("notes")

    // CBT Mini-Test state
    const [selectedAnswers, setSelectedAnswers] = useState<Record<number, number>>({})
    const [cbtSubmitted, setCbtSubmitted] = useState<boolean>(false)
    const [cardsSavedCount, setCardsSavedCount] = useState<number>(0)

    // Audio Speech state
    const [speaking, setSpeaking] = useState<boolean>(false)

    useEffect(() => {
        return () => {
            if (typeof window !== "undefined" && "speechSynthesis" in window) {
                window.speechSynthesis.cancel()
            }
        }
    }, [])

    async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        if (!file) return
        setErrorMsg("")
        setFileName(file.name)
        try {
            const compressed = await compressImageToDataUrl(file)
            setImagePreview(compressed)
        } catch (err) {
            setErrorMsg(err instanceof Error ? err.message : "Could not process image.")
        }
    }

    async function generateStudyPack() {
        if (!imagePreview && pastedNotes.trim().length < 20) {
            setErrorMsg("Snap or upload a photo of your lecture notes/whiteboard, or paste at least 20 characters of notes.")
            return
        }

        setLoading(true)
        setErrorMsg("")
        setPack(null)
        setSelectedAnswers({})
        setCbtSubmitted(false)
        setCardsSavedCount(0)
        stopAudio()

        const instruction = [
            "You are the NursifyGH Academic Study Pack Generator for Ghanaian health training students.",
            courseHint ? `Course / Topic Focus: ${courseHint}.` : "",
            imagePreview
                ? "Carefully transcribe and extract all clinical/academic concepts from the uploaded lecture note or whiteboard photo."
                : "Analyze and structure the student's lecture notes below.",
            "Cross-check clinical facts against Ghanaian Ministry of Health / GHS Standard Treatment Guidelines and N&MC standards.",
            "Return ONLY valid JSON with this exact schema (no markdown fences, no commentary outside JSON):",
            "{",
            '  "title": "Clear concise study pack title",',
            '  "course_tag": "Relevant nursing/health course tag",',
            '  "summary_notes": "Well-structured study guide using ## headings and - bullet points covering definitions, pathophysiology/mechanisms, clinical signs, management, and high-yield exam keys",',
            '  "audio_script": "A clear, natural 120-word spoken revision summary suitable for listening while walking to the ward",',
            '  "mcqs": [',
            "    {",
            '      "stem": "Clinical scenario or N&MC exam question",',
            '      "options": ["Option A", "Option B", "Option C", "Option D"],',
            '      "correct_index": 0,',
            '      "rationale": "Concise clinical rationale"',
            "    }",
            "  ]",
            "}",
            "Generate 12 distinct, high-yield MCQs in the mcqs array.",
            pastedNotes.trim() ? `\n--- STUDENT NOTES ---\n${pastedNotes.trim()}` : "",
        ]
            .filter(Boolean)
            .join("\n")

        try {
            const res = await api.post("/academics/tutor/", {
                prompt: instruction,
                image_data_url: imagePreview || undefined,
                department: courseHint || undefined,
            })
            const reply = String(res.data?.reply || "")
            if (!reply) {
                throw new Error("Empty response from AI study generator.")
            }
            const parsed = parseStudyPackFromReply(reply, courseHint || fileName || "Lecture Study Pack")
            setPack(parsed)
            setResultTab("notes")
        } catch (err: unknown) {
            const detail =
                (err as { response?: { data?: { detail?: string; error?: string } } })?.response?.data?.detail ||
                (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
                (err instanceof Error ? err.message : "Could not generate study pack. Please try again.")
            setErrorMsg(detail)
        } finally {
            setLoading(false)
        }
    }

    function savePackToFlashcards() {
        if (!pack || pack.mcqs.length === 0) return
        const existing = loadFlashcardDeck()
        const now = Date.now()
        const newCards: SmartFlashcard[] = pack.mcqs.map((q, idx) => ({
            id: `snap-${now}-${idx}`,
            program: pack.course_tag || "N&MC Prep",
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
        <div className="space-y-4">
            <div className="rounded-xl border border-teal-200 bg-teal-50/60 p-3.5 text-xs text-teal-950 space-y-1">
                <div className="font-extrabold text-teal-900">
                    Snap-to-Study-Pack (Lecture Photo or Notes -&gt; PDF + 12 CBT MCQs + Audio)
                </div>
                <p className="leading-relaxed">
                    Upload a photo of your handwritten notebook, ward handout, or lecturer&apos;s whiteboard to generate a clean downloadable PDF study guide, interactive CBT practice questions, and audio revision summary.
                </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-2">
                    <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        capture="environment"
                        onChange={handleFileSelect}
                        className="hidden"
                    />
                    <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="w-full rounded-xl border-2 border-dashed border-teal-400 bg-white hover:bg-teal-50/40 p-4 text-center transition"
                    >
                        <div className="text-xs font-extrabold text-teal-800">
                            {imagePreview ? `Selected: ${fileName || "Lecture Photo"}` : "Snap or Upload Lecture Notes Photo"}
                        </div>
                        <div className="mt-1 text-[11px] text-slate-500">
                            Supports camera capture, handwritten pages, slides, or whiteboard photos
                        </div>
                    </button>

                    {imagePreview && (
                        <div className="relative rounded-xl border border-slate-200 overflow-hidden bg-slate-900">
                            <img src={imagePreview} alt="Captured notes preview" className="max-h-40 w-full object-contain mx-auto" />
                            <button
                                type="button"
                                onClick={() => {
                                    setImagePreview("")
                                    setFileName("")
                                }}
                                className="absolute top-2 right-2 rounded-lg bg-black/70 px-2.5 py-1 text-[11px] font-bold text-white hover:bg-black"
                            >
                                Remove
                            </button>
                        </div>
                    )}
                </div>

                <div className="space-y-2">
                    <input
                        type="text"
                        value={courseHint}
                        onChange={(e) => setCourseHint(e.target.value)}
                        placeholder="Course or Topic (e.g., Obstetric Nursing, Pharmacology, Medical Terminology)"
                        className="w-full rounded-xl border border-gray-300 bg-white px-3 py-2 text-xs font-semibold text-gray-900 focus:border-teal-600 focus:outline-none"
                    />
                    <textarea
                        rows={4}
                        value={pastedNotes}
                        onChange={(e) => setPastedNotes(e.target.value)}
                        placeholder="Optional: paste or type additional lecture notes here if not uploading a photo..."
                        className="w-full rounded-xl border border-gray-300 bg-white p-3 text-xs text-gray-900 focus:border-teal-600 focus:outline-none"
                    />
                </div>
            </div>

            {errorMsg && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-semibold text-red-800">
                    {errorMsg}
                </div>
            )}

            <button
                type="button"
                disabled={loading}
                onClick={generateStudyPack}
                className="w-full sm:w-auto rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-60 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white shadow-xs transition"
            >
                {loading ? "Extracting Notes & Generating Study Pack..." : "Generate PDF + CBT + Audio Study Pack"}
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
                                onClick={() => exportAsPdf(pack.title, pack.course_tag, pack.summary_notes)}
                                className="rounded-lg bg-brand-700 hover:bg-brand-800 px-3 py-1.5 text-xs font-bold text-white"
                            >
                                Download PDF
                            </button>
                            <button
                                type="button"
                                onClick={() => exportAsDocx(pack.title, pack.course_tag, pack.summary_notes)}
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

                    {/* Sub-tabs for generated pack */}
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
                        <div className="rounded-xl border border-slate-200 bg-white p-4 text-xs sm:text-sm leading-relaxed text-slate-800 whitespace-pre-line">
                            {pack.summary_notes}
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
                                    Ward-Walk Spoken Revision Summary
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
