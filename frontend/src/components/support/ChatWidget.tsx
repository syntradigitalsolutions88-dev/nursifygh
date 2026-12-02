import { useState, useRef, useEffect } from "react"
import ReactMarkdown from "react-markdown"

import { useAuth } from "../../contexts/AuthContext"

const API_BASE = import.meta.env.VITE_API_URL ?? "http://127.0.0.1:8000/api"

interface Message {
    role: "user" | "ai"
    text: string
    id: string
}

const STUDENT_PROMPTS = [
    "Show me all the new study tools on NursifyGH (Flashcards, Audio, Care Plans & Blitz).",
    "What are the priority interventions for severe pre-eclampsia?",
    "Walk me through WHO Partograph Alert vs Action lines & IV drip rate math.",
    "Quiz me with 3 N&MC clinical scenario MCQs with rationales.",
]

const PUBLIC_PROMPTS = [
    "What new study features does NursifyGH offer for all 6 nursing programmes?",
    "How do Offline Hostel Packs, Ward-Walk Audio, and Smart Flashcards work?",
    "Tell me about the NANDA-I Care Plan Builder, OSCE Timer & Friday NMC Blitz.",
    "How much does NursifyGH cost and how do I start a free trial?",
]

export default function ChatWidget({ compact = false }: { compact?: boolean }) {
    const { user } = useAuth()
    const [isOpen, setIsOpen] = useState(false)
    const [messages, setMessages] = useState<Message[]>([])
    const [input, setInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [isListening, setIsListening] = useState(false)
    const [copiedId, setCopiedId] = useState<string | null>(null)

    const messagesEndRef = useRef<HTMLDivElement>(null)
    const inputRef = useRef<HTMLInputElement>(null)

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
    }, [messages, isLoading])

    useEffect(() => {
        if (messages.length === 0) {
            setMessages([
                {
                    role: "ai",
                    id: "initial",
                    text: user
                        ? "Akwaaba! I am your **NursifyGH AI Mentor**. Ask me any N&MC clinical question, dosage/Partograph math, NANDA-I care plan, or ask how to use **Smart Flashcards**, **Ward-Walk Audio**, **Offline Hostel Packs**, the **OSCE Timer**, or **Friday Night NMC Blitz**."
                        : "Welcome to **NursifyGH**! Supporting all **6 Ghanaian N&MC programmes** (RGN, RM, RPN, CHN, NAC, NAP). Ask about **Smart Flashcards**, **Ward-Walk Audio & Offline Packs**, **NANDA-I Care Plan Builder**, **WHO Partograph Lab**, **Friday Night NMC Blitz**, pricing, or test me with any nursing/science question!"
                }
            ])
        }
    }, [user, messages.length])

    useEffect(() => {
        if (isOpen) {
            setTimeout(() => inputRef.current?.focus(), 100)
        }
    }, [isOpen])

    const startListening = () => {
        const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        if (!SpeechRecognition) {
            alert("Voice input is not supported in your browser.")
            return
        }
        const recognition = new SpeechRecognition()
        recognition.lang = "en-GB"
        recognition.interimResults = false
        recognition.maxAlternatives = 1

        recognition.onstart = () => setIsListening(true)
        recognition.onresult = (event: any) => {
            const speechResult = event.results[0][0].transcript
            setInput((prev) => prev + (prev ? " " : "") + speechResult)
            setIsListening(false)
        }
        recognition.onerror = () => setIsListening(false)
        recognition.onend = () => setIsListening(false)
        recognition.start()
    }

    const sendMessage = async (text: string) => {
        if (!text.trim() || isLoading) return

        const userMsg = text.trim()
        setInput("")
        setMessages((prev) => [...prev, { role: "user", text: userMsg, id: Date.now().toString() }])
        setIsLoading(true)

        try {
            const response = await fetch(`${API_BASE}/accounts/ai-chat/`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    message: userMsg,
                    mode: user ? "student" : "public",
                    history: messages
                        .filter((m) => m.id !== "initial" && m.text.trim())
                        .slice(-6)
                        .map((m) => ({
                            role: m.role === "ai" ? "assistant" : "user",
                            content: m.text,
                        })),
                }),
            })

            const data = await response.json()

            if (data.reply) {
                setMessages((prev) => [...prev, { role: "ai", text: data.reply, id: Date.now().toString() }])
            } else {
                throw new Error("No reply")
            }
        } catch (error) {
            setMessages((prev) => [
                ...prev,
                {
                    role: "ai",
                    text: "I apologise, but I am experiencing a temporary loss of connection. Please try again shortly.",
                    id: Date.now().toString()
                }
            ])
        } finally {
            setIsLoading(false)
        }
    }

    async function handleSend(e: React.FormEvent) {
        e.preventDefault()
        sendMessage(input)
    }

    // Draggable floating bubble state (top/down/left/right with localStorage persistence)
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
        const width = size
        const height = size
        const margin = 12
        const maxX = Math.max(margin, window.innerWidth - width - margin)
        const maxY = Math.max(margin, window.innerHeight - height - margin)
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
        const next = clampPos(st.origX + dx, st.origY + dy)
        setBubblePos(next)
    }

    const handleBubblePointerUp = (e: React.PointerEvent<HTMLButtonElement>) => {
        const st = dragStateRef.current
        if (!st || st.pointerId !== e.pointerId) return
        if (e.currentTarget.hasPointerCapture(e.pointerId)) {
            e.currentTarget.releasePointerCapture(e.pointerId)
        }
        if (st.moved && bubblePos) {
            try {
                localStorage.setItem("nursify_chief_ai_pos", JSON.stringify(bubblePos))
            } catch {}
        }
        dragStateRef.current = null
    }

    const handleBubbleClick = () => {
        if (didDragRef.current) {
            didDragRef.current = false
            return
        }
        setIsOpen((prev) => !prev)
    }

    const copyToClipboard = (text: string, id: string) => {
        navigator.clipboard.writeText(text)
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
            {/* Draggable Circular Nursify AI Stethoscope Button */}
            <button
                type="button"
                onPointerDown={handleBubblePointerDown}
                onPointerMove={handleBubblePointerMove}
                onPointerUp={handleBubblePointerUp}
                onPointerCancel={handleBubblePointerUp}
                onClick={handleBubbleClick}
                style={
                    bubblePos
                        ? { left: `${bubblePos.x}px`, top: `${bubblePos.y}px`, touchAction: "none" }
                        : { touchAction: "none" }
                }
                className={`fixed ${
                    bubblePos ? "" : "bottom-[72px] right-3 scale-90 opacity-95 hover:opacity-100 lg:bottom-8 lg:right-8"
                } z-50 ${
                    compact ? "h-11 w-11" : "h-13 w-13"
                } rounded-full bg-gradient-to-br from-[#059669] to-[#064e3b] text-white ring-2 ring-white shadow-[0_8px_22px_rgba(4,120,87,0.42)] hover:from-[#10b981] hover:to-[#047857] flex items-center justify-center cursor-grab active:cursor-grabbing select-none transition-transform hover:scale-105 active:scale-95 print:hidden`}
                aria-label="Toggle or drag Nursify AI"
                title="Tap to open Nursify AI · Drag to move anywhere"
            >
                {isOpen ? (
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" className={compact ? "h-5 w-5" : "h-6 w-6"}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                ) : (
                    <span className={`relative flex ${compact ? "h-7 w-7" : "h-9 w-9"} items-center justify-center rounded-full bg-white text-[#064e3b] shadow-sm`}>
                        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" className={compact ? "h-4 w-4" : "h-5 w-5"}>
                            <path d="M4.8 2.3A.3.3 0 1 0 5 2H4a2 2 0 0 0-2 2v5a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6V4a2 2 0 0 0-2-2h-1a.2.2 0 1 0 .3.3" />
                            <path d="M8 15v1a6 6 0 0 0 6 6v0a6 6 0 0 0 6-6v-4" />
                            <circle cx="20" cy="10" r="2" />
                        </svg>
                        <span className={`absolute -top-0.5 -right-0.5 ${compact ? "h-2 w-2 ring-1" : "h-2.5 w-2.5 ring-2"} rounded-full bg-amber-400 ring-white`} />
                    </span>
                )}
            </button>

            {/* Chat Window */}
            {isOpen && (
                <div
                    className={`fixed ${
                        bubblePos && bubblePos.y < window.innerHeight / 2
                            ? "top-24"
                            : "bottom-28 lg:bottom-24"
                    } right-4 lg:right-8 z-50 w-[calc(100vw-2rem)] max-w-md rounded-2xl border border-border bg-white shadow-2xl flex flex-col overflow-hidden animate-in fade-in duration-200 print:hidden`}
                    style={{ height: "min(560px, calc(100vh - 11rem))" }}
                >
                    {/* Header */}
                    <div className="shrink-0 bg-gradient-to-r from-brand-900 via-brand-800 to-brand-900 px-4 py-3 text-white flex items-center justify-between shadow-sm z-10">
                        <div className="flex items-center gap-3">
                            <div className="h-10 w-10 rounded-full bg-white/20 flex items-center justify-center text-sm font-bold tracking-wide shadow-inner">
                                AI
                            </div>
                            <div className="min-w-0">
                                <p className="text-sm font-bold">Nursify AI</p>
                                <div className="flex items-center gap-1.5">
                                    <span className={`h-2 w-2 rounded-full ${isLoading ? "bg-amber-400 animate-pulse" : "bg-green-400"}`} />
                                    <p className="text-[11px] text-brand-100 font-medium">
                                        {isLoading ? "Thinking..." : "Online · NMC Expert"}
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

                    {/* Messages Area */}
                    <div className="flex-1 min-h-0 p-4 overflow-y-auto bg-surface-subtle space-y-5">
                        {messages.map((msg) => (
                            <div key={msg.id} className={`flex flex-col ${msg.role === "user" ? "items-end" : "items-start"}`}>

                                <div
                                    className={`max-w-[88%] rounded-2xl px-4 py-3 text-[15px] leading-relaxed break-words shadow-sm ${msg.role === "user"
                                        ? "bg-brand-700 text-white rounded-br-sm whitespace-pre-wrap"
                                        : "bg-white border border-border text-gray-800 rounded-bl-sm"
                                        }`}
                                >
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

                                {msg.role === "ai" && msg.id !== "initial" && (
                                    <button
                                        onClick={() => copyToClipboard(msg.text, msg.id)}
                                        className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-gray-400 hover:text-brand-600 transition-colors"
                                    >
                                        {copiedId === msg.id ? (
                                            <>
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                                                Copied
                                            </>
                                        ) : (
                                            <>
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-3.5 w-3.5"><path strokeLinecap="round" strokeLinejoin="round" d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" /></svg>
                                                Copy answer
                                            </>
                                        )}
                                    </button>
                                )}
                            </div>
                        ))}

                        {messages.length === 1 && !isLoading && (
                            <div className="pt-2">
                                <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-2">Try asking:</p>
                                <div className="flex flex-col gap-2">
                                    {(user ? STUDENT_PROMPTS : PUBLIC_PROMPTS).map((prompt, i) => (
                                        <button
                                            key={i}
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

                    {/* Input Area */}
                    <form onSubmit={handleSend} className="shrink-0 border-t border-border p-3 bg-white">
                        <div className="flex items-end gap-2">

                            <button
                                type="button"
                                onClick={startListening}
                                className={`shrink-0 flex h-10 w-10 items-center justify-center rounded-xl transition-colors ${isListening ? "bg-red-100 text-red-600 animate-pulse" : "bg-surface-subtle text-gray-500 hover:text-brand-600"
                                    }`}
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
                                placeholder="Ask a clinical question..."
                                className="flex-1 rounded-xl border border-border bg-surface-subtle px-3.5 py-2.5 text-[15px] focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 transition-all"
                            />

                            <button
                                type="submit"
                                disabled={!input.trim() || isLoading}
                                className="shrink-0 flex h-10 w-10 items-center justify-center rounded-xl bg-brand-700 text-white hover:bg-brand-800 disabled:opacity-40 transition-colors"
                            >
                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5">
                                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" />
                                </svg>
                            </button>
                        </div>
                        <p className="text-[10px] text-gray-400 text-center mt-2">
                            AI can make mistakes. Always verify clinical answers.
                        </p>
                    </form>
                </div>
            )}
        </>
    )
}