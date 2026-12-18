import { useState, useRef, useEffect } from "react"
import ReactMarkdown from "react-markdown"

import api from "../../api/client"
import { useAuth } from "../../contexts/AuthContext"
import { getRegulatoryCouncilCode, isAlliedHealthProgram } from "../../types/api"
import { exportAsDocx, exportAsPdf, exportAsPptx } from "../../utils/documentExport"

const API_BASE = (import.meta.env.VITE_API_URL || (import.meta.env.PROD ? "https://nursifygh-api.onrender.com/api" : "http://127.0.0.1:8000/api"))

interface Message {
    role: "user" | "ai"
    text: string
    id: string
    imageUrl?: string
}

interface AttachedDoc {
    name: string
    ext: string
    base64: string
}

const STUDENT_PROMPTS_NMC = [
    "Show me all the study tools on NursifyGH (Flashcards, Audio, Care Plans & Blitz).",
    "Walk me through WHO Partograph Alert vs Action lines & IV drip rate math.",
    "Quiz me with 3 N&MC clinical scenario MCQs with rationales.",
    "How do smart course search, Add/Hide & Request Missing Course work?",
]

const STUDENT_PROMPTS_AHPC = [
    "Show me my Allied Health tools (Allied Lab, Study Packs & CBE Mocks).",
    "Quiz me with 3 AHPC CBE-style MCQs (4 options) with rationales.",
    "How do smart course search, Add/Hide & Request Missing Course work?",
    "Summarize the AHPC exam format and best study plan for my level.",
]

const STUDENT_PROMPTS_MDC = [
    "Show me NursifyGH tools for Physician Assistantship (MDC).",
    "Walk through a clinical case with history, differentials & GHS STG plan.",
    "Quiz me with 3 MDC PA licentiate-style vignette MCQs with rationales.",
    "How do smart course search, Add/Hide & Request Missing Course work?",
]

const PUBLIC_PROMPTS = [
    "Which 13 programmes does NursifyGH cover (N&MC, AHPC & MDC)?",
    "How do the Allied Health Lab, Care Plans, OSCE & CBT Mocks work?",
    "How do shared courses, smart search & Request Missing Course work?",
    "How much does NursifyGH cost and how do I start a free trial?",
]

const BLOCKED_EXTS = new Set([
    ".exe", ".bat", ".cmd", ".com", ".msi", ".scr", ".pif", ".lnk", ".sh", ".ps1",
    ".vbs", ".js", ".mjs", ".ts", ".tsx", ".jsx", ".py", ".php", ".svg", ".html",
    ".htm", ".xml", ".zip", ".rar", ".7z", ".tar", ".gz", ".iso", ".apk", ".dll",
])
const ALLOWED_IMG_EXTS = new Set([".jpg", ".jpeg", ".png", ".webp", ".gif"])
const ALLOWED_DOC_EXTS = new Set([".pdf", ".doc", ".docx", ".ppt", ".pptx", ".txt", ".md", ".csv"])

function formatCaptureError(err: unknown, sourceLabel = "file"): string {
    const raw = err instanceof Error ? `${err.name} ${err.message}` : String(err || "")
    const lower = raw.toLowerCase()
    if (
        lower.includes("quota") ||
        lower.includes("storage") ||
        lower.includes("memory") ||
        lower.includes("out of memory") ||
        lower.includes("notreadableerror") ||
        lower.includes("could not start video source")
    ) {
        return `Device storage or memory is low to process this ${sourceLabel}. Free up a little space, choose a smaller photo/file, or type your question directly.`
    }
    if (lower.includes("notallowederror") || lower.includes("permission")) {
        return `Camera or file access was blocked. Check browser permissions or choose an existing image/document from your device.`
    }
    return `Could not read this ${sourceLabel}. It may be too large or unsupported-try a smaller image/PDF/Word file or type your question.`
}

function safeFileName(name: string): string {
    return (name || "file")
        .replace(/[\\/:*?"<>|]/g, "_")
        .replace(/[^a-zA-Z0-9._-]/g, "_")
        .slice(0, 100) || "file"
}

function getExt(name: string): string {
    const idx = name.lastIndexOf(".")
    return idx >= 0 ? name.slice(idx).toLowerCase() : ""
}

async function readMagicHeader(file: File): Promise<number[]> {
    const buf = await file.slice(0, 12).arrayBuffer()
    return Array.from(new Uint8Array(buf))
}

function isSafeImageBytes(b: number[]): boolean {
    if (b.length < 4) return false
    if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return true // JPEG
    if (b[0] === 0x89 && b[1] === 0x50 && b[2] === 0x4e && b[3] === 0x47) return true // PNG
    if (b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x38) return true // GIF
    if (b.length >= 12 && b[0] === 0x52 && b[1] === 0x49 && b[2] === 0x46 && b[3] === 0x46 && b[8] === 0x57 && b[9] === 0x45 && b[10] === 0x42 && b[11] === 0x50) return true // WEBP
    return false
}

async function compressLowMemImage(file: File): Promise<string> {
    if (file.size <= 0 || file.size > 6 * 1024 * 1024) {
        throw new Error("Image must be under 6 MB.")
    }
    const header = await readMagicHeader(file)
    if (!isSafeImageBytes(header)) {
        throw new Error("Only verified JPG, PNG, WebP, or GIF images are allowed.")
    }
    const url = URL.createObjectURL(file)
    try {
        if (typeof createImageBitmap === "function") {
            const bmp = await createImageBitmap(file)
            try {
                if (!bmp.width || !bmp.height) throw new Error("Invalid image.")
                const maxDim = 720
                let w = bmp.width
                let h = bmp.height
                if (w > maxDim || h > maxDim) {
                    if (w > h) {
                        h = Math.max(1, Math.round((h * maxDim) / w))
                        w = maxDim
                    } else {
                        w = Math.max(1, Math.round((w * maxDim) / h))
                        h = maxDim
                    }
                }
                const canvas = document.createElement("canvas")
                canvas.width = w
                canvas.height = h
                const ctx = canvas.getContext("2d")
                if (!ctx) throw new Error("Canvas unavailable.")
                ctx.drawImage(bmp, 0, 0, w, h)
                const out = canvas.toDataURL("image/jpeg", 0.62)
                canvas.width = 0
                canvas.height = 0
                return out
            } finally {
                bmp.close()
            }
        }
        return await new Promise<string>((resolve, reject) => {
            const img = new Image()
            img.onload = () => {
                try {
                    const maxDim = 720
                    let w = img.naturalWidth || 800
                    let h = img.naturalHeight || 800
                    if (w > maxDim || h > maxDim) {
                        if (w > h) {
                            h = Math.max(1, Math.round((h * maxDim) / w))
                            w = maxDim
                        } else {
                            w = Math.max(1, Math.round((w * maxDim) / h))
                            h = maxDim
                        }
                    }
                    const canvas = document.createElement("canvas")
                    canvas.width = w
                    canvas.height = h
                    const ctx = canvas.getContext("2d")
                    if (!ctx) {
                        reject(new Error("Canvas unavailable."))
                        return
                    }
                    ctx.drawImage(img, 0, 0, w, h)
                    const out = canvas.toDataURL("image/jpeg", 0.62)
                    canvas.width = 0
                    canvas.height = 0
                    resolve(out)
                } catch {
                    reject(new Error("Could not process image."))
                }
            }
            img.onerror = () => reject(new Error("Could not decode image."))
            img.src = url
        })
    } finally {
        URL.revokeObjectURL(url)
    }
}

async function readSafeDocument(file: File, ext: string, cleanName: string): Promise<AttachedDoc> {
    if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
        throw new Error("Study file must be under 5 MB.")
    }
    const header = await readMagicHeader(file)
    if (header.length >= 2 && header[0] === 0x4d && header[1] === 0x5a) {
        throw new Error("Executable files are blocked.")
    }
    if (ext === ".pdf" && !(header.length >= 4 && header[0] === 0x25 && header[1] === 0x50 && header[2] === 0x44 && header[3] === 0x46)) {
        throw new Error("Invalid PDF file signature.")
    }
    if ((ext === ".docx" || ext === ".pptx") && !(header.length >= 2 && header[0] === 0x50 && header[1] === 0x4b)) {
        throw new Error("Invalid Word/PowerPoint file signature.")
    }
    const bytes = new Uint8Array(await file.arrayBuffer())
    let bin = ""
    const step = 0x8000
    for (let i = 0; i < bytes.length; i += step) {
        bin += String.fromCharCode(...bytes.subarray(i, i + step))
    }
    return {
        name: cleanName,
        ext: ext.replace(".", "").toUpperCase() || "DOC",
        base64: btoa(bin),
    }
}

export default function ChatWidget({ compact = false, bottomOffsetClass }: { compact?: boolean; bottomOffsetClass?: string }) {
    const { user } = useAuth()
    const pathname = typeof window !== "undefined" ? window.location.pathname.toLowerCase() : ""
    const isPublicPage =
        pathname === "/" ||
        pathname === "" ||
        pathname.startsWith("/landing") ||
        pathname.startsWith("/login") ||
        pathname.startsWith("/register") ||
        pathname.startsWith("/about") ||
        pathname.startsWith("/contact") ||
        pathname.startsWith("/help") ||
        pathname.startsWith("/privacy") ||
        pathname.startsWith("/terms")
    const isAuthenticatedStudent = Boolean(user?.has_active_subscription) && !isPublicPage
    const userCouncil = user?.program ? getRegulatoryCouncilCode(user.program) : "N&MC"
    const isAlliedStudent = Boolean(user?.program && isAlliedHealthProgram(user.program))
    const isPaStudent = userCouncil === "MDC"
    const studentQuickPrompts = isPaStudent
        ? STUDENT_PROMPTS_MDC
        : isAlliedStudent
          ? STUDENT_PROMPTS_AHPC
          : STUDENT_PROMPTS_NMC
    const welcomeSubtitle = isAuthenticatedStudent
        ? isPaStudent
            ? "Revising clinical cases, differentials, GHS STGs, or MDC PA licentiate prep? Ask anything below:"
            : isAlliedStudent
              ? "Revising for AHPC CBE exams, lab/data practicals, or semester coursework? Ask anything below:"
              : "What are we revising today — a tricky course topic, ward skill, care plan, or N&MC past questions?"
        : "Studying Nursing, Midwifery (N&MC), Allied Health (AHPC), or PA (MDC) in Ghana? Ask anything or tap below:"
    const welcomeChips = isAuthenticatedStudent
        ? isPaStudent
            ? [
                  "Quiz me on 5 MDC PA clinical vignette MCQs with differentials",
                  "Walk through clerking, investigations & GHS STG management",
                  "Drill me on clinical pharmacology doses and red-flag referrals",
                  "Show me my PA tools (Allied Lab, Cases, Study Packs & Oral Viva)",
              ]
            : isAlliedStudent
              ? [
                    "Quiz me on 5 AHPC CBE-style single-best-answer MCQs",
                    "Walk through key formulas & workflows in my Allied Health Lab",
                    "Help me search, add, hide, or request a missing course",
                    "Break down a high-yield topic for my upcoming exam",
                ]
              : [
                    "Quiz me on 5 high-yield N&MC scenario questions now",
                    "Help me write a complete NANDA-I nursing care plan",
                    "Walk me through an OSCE station checklist step by step",
                    "Drill me on IV drip rates, drug doses & WHO Partograph",
                ]
        : [
              "How does NursifyGH serve N&MC, AHPC & MDC programmes?",
              "Test me with 1 live clinical or allied health MCQ right now",
              "Show me what's inside: Allied Lab, CBT mocks, Care Plans & AI Tutor",
              "How do I start free & install NursifyGH on my phone?",
          ]

    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [isListening, setIsListening] = useState(false)
    const [copiedId, setCopiedId] = useState<string | null>(null)
    const [attachedImage, setAttachedImage] = useState<string | null>(null)
    const [attachedImageName, setAttachedImageName] = useState("")
    const [attachedDoc, setAttachedDoc] = useState<AttachedDoc | null>(null)
    const [statusMsg, setStatusMsg] = useState<string | null>(null)

    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)
    const fileInputRef = useRef<HTMLInputElement>(null)
    const panelRef = useRef<HTMLDivElement>(null)
    const triggerRef = useRef<HTMLButtonElement>(null)

    const notify = (msg: string) => {
        setStatusMsg(msg)
        setTimeout(() => setStatusMsg((prev) => (prev === msg ? null : prev)), 3500)
    }

    useEffect(() => {
        try {
            localStorage.removeItem("nursify_chat_messages")
            sessionStorage.removeItem("nursify_chat_messages")
        } catch {}
    }, [])

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages, isLoading])

useEffect(() => {
        if (!isOpen) return
        const focusTimer = setTimeout(() => inputRef.current?.focus(), 100)

        const handleKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") {
                e.preventDefault()
                setIsOpen(false)
            }
        }

        const handlePointerDownOutside = (e: PointerEvent) => {
            const target = e.target as Node | null
            if (!target) return
            if (panelRef.current?.contains(target)) return
            if (triggerRef.current?.contains(target)) return
            setIsOpen(false)
        }

        window.addEventListener("keydown", handleKeyDown)
        document.addEventListener("pointerdown", handlePointerDownOutside)
        return () => {
            clearTimeout(focusTimer)
            window.removeEventListener("keydown", handleKeyDown)
            document.removeEventListener("pointerdown", handlePointerDownOutside)
        }
    }, [isOpen])

    useEffect(() => {
        if (!isAuthenticatedStudent) {
            setAttachedImage(null)
            setAttachedImageName("")
            setAttachedDoc(null)
        }
    }, [isAuthenticatedStudent])

    async function handleStudentFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0]
        e.target.value = ""
        if (!file || !isAuthenticatedStudent) return

        const clean = safeFileName(file.name)
        const ext = getExt(clean)
        if (!ext || BLOCKED_EXTS.has(ext)) {
            notify(`Blocked unsafe file (${ext || "unknown"}).`)
            return
        }
        const isImg = ALLOWED_IMG_EXTS.has(ext) || file.type.startsWith("image/")
        const isDoc = ALLOWED_DOC_EXTS.has(ext)
        if (!isImg && !isDoc) {
            notify(`Unsupported file "${ext}". Use JPG, PNG, WebP, PDF, DOCX, PPTX, TXT, or CSV.`)
            return
        }

        try {
            if (isImg) {
                const compressed = await compressLowMemImage(file)
                setAttachedDoc(null)
                setAttachedImage(compressed)
                setAttachedImageName(clean)
                notify(`Attached image: ${clean}`)
            } else {
                const doc = await readSafeDocument(file, ext, clean)
                setAttachedImage(null)
                setAttachedImageName("")
                setAttachedDoc(doc)
                notify(`Attached file: ${clean}`)
            }
        } catch (err) {
            notify(formatCaptureError(err, "file or photo"))
        }
    }

    const startListening = () => {
        try {
            const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
            if (!SpeechRecognition) {
                notify("Voice input is not supported in this browser.")
                return
            }
            const recognition = new SpeechRecognition()
            recognition.lang = "en-GB"
            recognition.interimResults = false
            recognition.maxAlternatives = 1

            recognition.onstart = () => setIsListening(true)
            recognition.onresult = (event: any) => {
                const speechResult = event.results?.[0]?.[0]?.transcript || ""
                if (speechResult.trim()) {
                    setInput((prev) => prev + (prev ? " " : "") + speechResult.trim())
                }
                setIsListening(false)
            }
            recognition.onerror = () => setIsListening(false)
            recognition.onend = () => setIsListening(false)
            recognition.start()
        } catch {
            setIsListening(false)
        }
    }

    const sendMessage = async (text: string) => {
        const cleanText = text.trim()
        const imgPayload = isAuthenticatedStudent && attachedImage?.startsWith("data:image/") ? attachedImage : null
        const docPayload = isAuthenticatedStudent ? attachedDoc : null

        if ((!cleanText && !imgPayload && !docPayload) || isLoading) return

        const displayText =
            cleanText ||
            (docPayload
                ? `Uploaded ${docPayload.name} - Summarize and explain key points.`
                : "Analyze this image and explain key clinical/study points.")

        setInput("")
        setAttachedImage(null)
        setAttachedImageName("")
        setAttachedDoc(null)
        setMessages((prev) => [
            ...prev,
            {
                role: "user",
                text: displayText,
                id: Date.now().toString(),
                imageUrl: imgPayload || undefined,
            },
        ])
        setIsLoading(true)

        try {
            const historyPayload = messages
                .filter((m) => m.text.trim())
                .slice(-6)
                .map((m) => ({
                    role: m.role === "ai" ? "assistant" : "user",
                    content: m.text,
                }))

            if (isAuthenticatedStudent && (imgPayload || docPayload)) {
                const res = await api.post("/academics/tutor/", {
                    prompt:
                        cleanText ||
                        (docPayload
                            ? `Summarize and explain key study points from ${docPayload.name}.`
                            : "Describe what is in this image and explain any study/clinical points clearly."),
                    department: user?.program || "GENERAL",
                    mode: "student_mentor",
                    image_data_url: imgPayload || undefined,
                    document_base64: docPayload?.base64 || undefined,
                    document_name: docPayload?.name || undefined,
                    history: historyPayload,
                })
                const reply = res.data?.reply
                if (reply) {
                    setMessages((prev) => [...prev, { role: "ai", text: reply, id: (Date.now() + 1).toString() }])
                } else {
                    throw new Error("No reply")
                }
            } else {
                const response = await fetch(`${API_BASE}/accounts/ai-chat/`, {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                        message: displayText,
                        mode: user && !isPublicPage ? "student" : "public",
                        history: historyPayload,
                    }),
                })

                const data = await response.json()

                if (data.reply) {
                    setMessages((prev) => [...prev, { role: "ai", text: data.reply, id: (Date.now() + 1).toString() }])
                } else {
                    throw new Error("No reply")
                }
            }
        } catch {
            setMessages((prev) => [
                ...prev,
                {
                    role: "ai",
                    text: "I apologise, but I am experiencing a temporary loss of connection. Please try again shortly.",
                    id: (Date.now() + 1).toString(),
                },
            ])
        } finally {
            setIsLoading(false)
        }
    }

    async function handleSend(e: React.FormEvent) {
        e.preventDefault()
        sendMessage(input)
    }

    const [bubblePos, setBubblePos] = useState<{ x: number; y: number } | null>(() => {
        try {
            const saved = localStorage.getItem("nursify_chief_ai_pos")
            if (saved) {
                const parsed = JSON.parse(saved)
                if (typeof parsed?.x === "number" && typeof parsed?.y === "number") {
                    return parsed
                }
            }
        } catch {}
        return null
    })
    const dragStateRef = useRef<{
        pointerId: number
        startX: number
        startY: number
        origX: number
        origY: number
        moved: boolean
    } | null>(null)
    const didDragRef = useRef(false)

    const clampPos = (x: number, y: number) => {
        const size = compact ? 44 : 52
        const margin = 12
        const maxX = Math.max(margin, window.innerWidth - size - margin)
        const maxY = Math.max(margin, window.innerHeight - size - margin)
        return {
            x: Math.min(Math.max(margin, x), maxX),
            y: Math.min(Math.max(margin, y), maxY),
        }
    }

    const handleBubblePointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
        const rect = e.currentTarget.getBoundingClientRect()
        dragStateRef.current = {
            pointerId: e.pointerId,
            startX: e.clientX,
            startY: e.clientY,
            origX: rect.left,
            origY: rect.top,
            moved: false,
        }
        didDragRef.current = false
        e.currentTarget.setPointerCapture(e.pointerId)
    }

    const handleBubblePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
        const st = dragStateRef.current
        if (!st || st.pointerId !== e.pointerId) return
        const dx = e.clientX - st.startX
        const dy = e.clientY - st.startY
        if (!st.moved && Math.hypot(dx, dy) < 6) return
        st.moved = true
        didDragRef.current = true
        setBubblePos(clampPos(st.origX + dx, st.origY + dy))
    }

    const handleBubblePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
        const st = dragStateRef.current
        if (!st || st.pointerId !== e.pointerId) return
        const wasMoved = st.moved
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            try {
                e.currentTarget.releasePointerCapture(e.pointerId)
            } catch {}
        }
        if (wasMoved && bubblePos) {
            try {
                localStorage.setItem("nursify_chief_ai_pos", JSON.stringify(bubblePos))
            } catch {}
            didDragRef.current = true
        } else {
            didDragRef.current = false
            setIsOpen((prev) => !prev)
        }
        dragStateRef.current = null
    }

    const handleBubbleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
        if (e.detail === 0) {
            setIsOpen((prev) => !prev)
            return
        }
        if (didDragRef.current) {
            didDragRef.current = false
        }
    }

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard?.writeText(text).catch(() => {})
        setCopiedId(id)
        setTimeout(() => setCopiedId(null), 2000)
    }

    const clearChat = () => {
        if (confirm("Are you sure you want to clear this conversation?")) {
            setMessages([])
        }
    }

    return (
        <>
            <button
                ref={triggerRef}
                type="button"
                onPointerDown={handleBubblePointerDown}
                onPointerMove={handleBubblePointerMove}
                onPointerUp={handleBubblePointerUp}
                onClick={handleBubbleClick}
                style={
                    bubblePos
                        ? { left: 0, top: 0, right: "auto", bottom: "auto", transform: `translate3d(${bubblePos.x}px, ${bubblePos.y}px, 0)`, touchAction: "none" }
                        : { touchAction: "none" }
                }
                className={`group fixed ${bottomOffsetClass || "bottom-[78px] right-3.5 lg:bottom-6 lg:right-6"} z-40 h-14 w-14 lg:h-15 lg:w-15 rounded-full bg-gradient-to-br from-emerald-600 via-teal-600 to-emerald-800 hover:from-emerald-500 hover:to-teal-700 text-white shadow-xl ring-4 ring-emerald-500/25 flex flex-col items-center justify-center will-change-transform active:scale-95`}
                title="Open Nursify AI Chat"
                aria-label="Open Nursify AI Chat"
            >
                <span className="absolute -top-0.5 -right-0.5 flex h-3.5 w-3.5">
                    <span className="absolute inline-flex h-full w-full rounded-full bg-amber-300/40" />
                    <span className="relative inline-flex rounded-full h-3.5 w-3.5 bg-amber-400 border-2 border-white" />
                </span>
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.1" className="h-6 w-6">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4.5 4.5v5a4.5 4.5 0 009 0v-5M9 14v1.5a6 6 0 0012 0V12" />
                    <circle cx="21" cy="10.5" r="1.5" />
                </svg>
                <span className="text-[9px] font-black tracking-wider uppercase leading-none mt-0.5 text-emerald-50">
                    AI
                </span>
            </button>

            {isOpen && (
                <div
                    ref={panelRef}
                    role="dialog"
                    aria-label="Nursify AI Chat"
                    className="fixed bottom-[76px] right-3 left-3 sm:left-auto sm:right-6 lg:bottom-6 z-50 sm:w-[400px] h-[72vh] max-h-[560px] flex flex-col rounded-2xl bg-white border border-border shadow-2xl overflow-hidden transition-opacity duration-150"
                >
                    <div className="shrink-0 bg-gradient-to-r from-brand-800 to-brand-700 px-4 py-3 text-white flex items-center justify-between">
                        <div className="flex items-center gap-2.5 min-w-0">
                            <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold tracking-wide shadow-inner">
                                AI
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-bold">Nursify AI</p>
                                <div className="flex items-center gap-1.5">
                                    <span className={`h-2 w-2 rounded-full ${isLoading ? "bg-amber-400 animate-pulse" : "bg-emerald-400"}`} />
                                    <p className="text-[11px] text-brand-100 font-medium">
                                        {isLoading ? "Thinking..." : isAuthenticatedStudent ? "Student Chat · Files & Exports" : user && !isPublicPage ? "AI Chat · Upgrade for Files & Exports" : "Text Chat"}
                                    </p>
                                </div>
                            </div>
                        </div>
                        <div className="flex items-center gap-1">
                            <button
                                type="button"
                                onClick={clearChat}
                                className="p-2 text-brand-200 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                                title="Clear conversation"
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                </svg>
                            </button>
                            <button
                                type="button"
                                onClick={() => setIsOpen(false)}
                                className="p-2 text-white bg-white/15 hover:bg-white/25 rounded-lg transition-colors"
                                title="Close Nursify AI"
                                aria-label="Close chat"
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" className="h-4 w-4">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                                </svg>
                            </button>
                        </div>
                    </div>

                    <div className="flex-1 min-h-0 p-4 overflow-y-auto bg-surface-subtle space-y-5">
                        {messages.length === 0 && (
                            <div className="rounded-2xl border border-emerald-200 bg-gradient-to-br from-emerald-50 via-white to-teal-50 p-4 shadow-xs space-y-3">
                                <div className="flex items-center gap-2.5">
                                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-brand-700 text-white text-xs font-extrabold shadow-xs">
                                        AI
                                    </span>
                                    <div>
                                        <h3 className="text-sm font-extrabold text-slate-900">
                                            {isAuthenticatedStudent
                                                ? "Akwaaba back! Ready to study?"
                                                : "Welcome to NursifyGH!"}
                                        </h3>
                                        <p className="text-[11px] text-slate-600 leading-snug">
                                            {welcomeSubtitle}
                                        </p>
                                    </div>
                                </div>
                                <div className="grid grid-cols-1 gap-1.5">
                                    {welcomeChips.map((chip) => (
                                        <button
                                            key={chip}
                                            type="button"
                                            onClick={() => sendMessage(chip)}
                                            className="w-full text-left rounded-xl border border-emerald-200/90 bg-white hover:bg-emerald-50 hover:border-emerald-400 px-3 py-2 text-xs font-semibold text-slate-800 transition-colors flex items-center justify-between gap-2 shadow-2xs"
                                        >
                                            <span>{chip}</span>
                                            <span className="text-brand-700 font-bold shrink-0">→</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>
                                <div
                                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed break-words shadow-sm ${msg.role === "user"
                                        ? "bg-brand-700 text-white rounded-br-sm whitespace-pre-wrap"
                                        : "bg-white border border-border text-gray-800 rounded-bl-sm"
                                        }`}
                                >
                                    {msg.imageUrl && isAuthenticatedStudent && (
                                        <img
                                            src={msg.imageUrl}
                                            alt="Uploaded study visual"
                                            className="max-h-40 rounded-lg mb-2 object-contain bg-black/10"
                                        />
                                    )}
                                    {msg.role === "user" ? (
                                        msg.text
                                    ) : (
                                        <div className="
                                            [&_p]:mb-3 [&_p:last-child]:mb-0
                                            [&_strong]:font-bold [&_strong]:text-gray-900
                                            [&_ul]:list-disc [&_ul]:ml-4 [&_ul]:mb-3 [&_ul]:space-y-1
                                            [&_ol]:list-decimal [&_ol]:ml-4 [&_ol]:mb-3 [&_ol]:space-y-1
                                            [&_li]:pl-1 [&_li]:marker:text-brand-600
                                            [&_h1]:text-lg [&_h2]:text-base [&_h3]:text-sm [&_h1]:font-bold [&_h2]:font-bold [&_h3]:font-bold [&_h1]:mb-2 [&_h2]:mb-2 [&_h3]:mb-1 [&_h1]:mt-4 [&_h2]:mt-3 [&_h3]:mt-2 [&_h1]:text-gray-900 [&_h2]:text-gray-900 [&_h3]:text-gray-900
                                            [&_code]:bg-gray-100 [&_code]:px-1.5 [&_code]:py-0.5 [&_code]:rounded-md [&_code]:text-sm [&_code]:font-mono [&_code]:text-brand-800
                                        ">
                                            <ReactMarkdown>{msg.text}</ReactMarkdown>
                                        </div>
                                    )}
                                </div>

                                {msg.role === "ai" && (
                                    <div className="mt-1.5 flex flex-wrap items-center gap-2 text-[11px] font-medium text-gray-500">
                                        <button
                                            type="button"
                                            onClick={() => copyToClipboard(msg.text, msg.id)}
                                            className="hover:text-brand-600 transition-colors"
                                        >
                                            {copiedId === msg.id ? "Copied" : "Copy"}
                                        </button>

                                        {isAuthenticatedStudent && (
                                            <>
                                                <button
                                                    type="button"
                                                    onClick={() => exportAsPdf("NursifyGH AI Chat Notes", "Student AI Chat", msg.text)}
                                                    className="rounded border border-red-200 bg-red-50 px-1.5 py-0.5 text-[10px] font-bold text-red-800 hover:bg-red-100"
                                                >
                                                    PDF
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => exportAsDocx("NursifyGH AI Chat Notes", "Student AI Chat", msg.text)}
                                                    className="rounded border border-blue-200 bg-blue-50 px-1.5 py-0.5 text-[10px] font-bold text-blue-800 hover:bg-blue-100"
                                                >
                                                    Word
                                                </button>
                                                <button
                                                    type="button"
                                                    onClick={() => exportAsPptx("NursifyGH AI Chat Slides", "Student AI Chat", msg.text)}
                                                    className="rounded border border-amber-200 bg-amber-50 px-1.5 py-0.5 text-[10px] font-bold text-amber-900 hover:bg-amber-100"
                                                >
                                                    Slides
                                                </button>
                                            </>
                                        )}
                                    </div>
                                )}
                            </div>
                        ))}

                        {messages.length === 1 && !isLoading && (
                            <div className="pt-2">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Try asking:</p>
                                <div className="flex flex-col gap-2">
                                    {(isAuthenticatedStudent ? studentQuickPrompts : PUBLIC_PROMPTS).map((prompt, i) => (
                                        <button
                                            key={i}
                                            type="button"
                                            onClick={() => sendMessage(prompt)}
                                            className="text-left text-sm bg-white border border-border rounded-xl px-3 py-2.5 text-gray-700 hover:border-brand-400 hover:text-brand-700 transition-colors shadow-sm"
                                        >
                                            {prompt}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        {isLoading && (
                            <div className="flex justify-start">
                                <div className="bg-white border border-border rounded-2xl rounded-bl-sm px-4 py-3 shadow-sm flex gap-1.5 items-center h-11">
                                    <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                                    <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                                    <span className="w-2 h-2 bg-brand-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                                </div>
                            </div>
                        )}
                        <div ref={messagesEndRef} />
                    </div>

                    <form onSubmit={handleSend} className="shrink-0 border-t border-border p-3 bg-white space-y-2">
                        {statusMsg && (
                            <p className="text-[11px] font-semibold text-brand-800 bg-brand-50 border border-brand-200 rounded-lg px-2.5 py-1">
                                {statusMsg}
                            </p>
                        )}

                        {isAuthenticatedStudent && (attachedImage || attachedDoc) && (
                            <div className="flex items-center justify-between gap-2 rounded-lg border border-brand-200 bg-brand-50/70 px-2.5 py-1.5 text-xs">
                                <span className="font-semibold text-slate-800 truncate">
                                    {attachedDoc ? `${attachedDoc.ext}: ${attachedDoc.name}` : `Image: ${attachedImageName}`}
                                </span>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setAttachedImage(null)
                                        setAttachedImageName("")
                                        setAttachedDoc(null)
                                    }}
                                    className="text-red-700 font-bold shrink-0"
                                >
                                    Clear
                                </button>
                            </div>
                        )}

                        {isAuthenticatedStudent && (
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp,.gif,.pdf,.doc,.docx,.ppt,.pptx,.txt,.md,.csv,image/jpeg,image/png,image/webp,image/gif,application/pdf"
                                onChange={handleStudentFileChange}
                                className="hidden"
                            />
                        )}

                        <div className="flex items-center gap-1.5 min-w-0">
                            {isAuthenticatedStudent && (
                                <button
                                    type="button"
                                    onClick={() => fileInputRef.current?.click()}
                                    className="shrink-0 flex h-10 w-10 items-center justify-center rounded-xl bg-surface-subtle text-gray-600 hover:text-brand-700 transition-colors"
                                    title="Attach image or study document"
                                    aria-label="Attach file"
                                >
                                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                                    </svg>
                                </button>
                            )}

                            <button
                                type="button"
                                onClick={startListening}
                                className={`shrink-0 flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${isListening ? "bg-red-100 text-red-600 animate-pulse" : "bg-surface-subtle text-gray-500 hover:text-brand-600"}`}
                                title="Voice input"
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z" />
                                </svg>
                            </button>

                            <input
                                ref={inputRef}
                                type="text"
                                value={input}
                                onChange={(e) => setInput(e.target.value)}
                                placeholder={isAuthenticatedStudent ? "Ask or attach a study file..." : "Ask a question..."}
                                className="min-w-0 flex-1 rounded-xl border border-border bg-surface-subtle px-3 py-2 text-[14px] focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                            />

                            <button
                                type="submit"
                                disabled={(!input.trim() && (!isAuthenticatedStudent || (!attachedImage && !attachedDoc))) || isLoading}
                                className="shrink-0 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white hover:bg-brand-800 disabled:opacity-40 transition-colors"
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </button>
                        </div>
                        <p className="text-[10px] text-gray-400 text-center">
                            {isAuthenticatedStudent
                                ? "AI can make mistakes. Always verify clinical answers."
                                : user && !isPublicPage ? "Text AI Chat active. Subscribe to attach photos/files or export documents." : "Text chat only on public pages. Sign in to attach files or export documents."}
                        </p>
                    </form>
                </div>
            )}
        </>
    )
}
