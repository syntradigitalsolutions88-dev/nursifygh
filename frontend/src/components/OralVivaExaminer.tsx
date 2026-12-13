import { useEffect, useRef, useState } from "react"
import { useLocation, useSearchParams } from "react-router-dom"
import ReactMarkdown from "react-markdown"
import api from "../api/client"
import { useAuth } from "../contexts/AuthContext"
import { getRegulatoryCouncilCode } from "../types/api"

interface VivaTurn {
    questionNum: number
    examinerPrompt: string
    studentAnswer?: string
    feedback?: string
    score?: number
}

const NMC_VIVA_TOPICS = [
    "Primary Postpartum Haemorrhage (PPH) & Active Management of 3rd Stage",
    "Severe Pre-Eclampsia & Eclampsia (Magnesium Sulfate Protocol)",
    "Severe Malaria in Children & Ghana STG Antimalarial Dosing",
    "Diabetic Ketoacidosis (DKA) Fluid & Insulin Priority",
    "Acute Asthma & Oxygen Therapy Nursing Care",
    "N&MC Code of Conduct, Act 857 & Patient Consent",
    "Cold Chain Management & Ghana EPI Immunization Schedule",
    "Post-Operative Shock & Fluid Balance Monitoring",
]

const VIVA_TOPICS_BY_PROGRAM: Record<string, string[]> = {
    HIM: [
        "Hospital Bed Utilization Indicators (BOR, ALOS & BTO)",
        "DHIMS2 Data Quality Audit: Completeness, Accuracy & Timeliness",
        "ICD-10 / ICD-11 Clinical Coding Principles & Error Prevention",
        "Biostatistics: Sampling Methods, Variance & Hypothesis Testing",
        "Epidemiology Study Designs & Disease Frequency Measures",
        "Health Records Confidentiality, LHIMS & Ghana Data Protection",
        "AHPC Act 857 Part One Ethics & Professional Registration",
    ],
    DCE: [
        "IDSR Outbreak Investigation Steps & Epidemic Curve Interpretation",
        "Disease Surveillance, Case Definitions & Attack Rate Calculation",
        "Cold Chain Management & Ghana EPI Immunization Logistics",
        "Cholera, Meningitis & Yellow Fever Field Control Measures",
        "Contact Tracing, Isolation & Community Risk Communication",
        "AHPC Act 857 Part One Ethics & Surveillance Data Integrity",
    ],
    HP: [
        "PRECEDE-PROCEED Planning Model for Community Interventions",
        "Health Belief Model & Social Behaviour Change Communication (SBCC)",
        "Social Determinants of Health & Health Equity in Ghana",
        "Community Mobilization, Advocacy & Stakeholder Engagement",
        "Monitoring & Evaluation Indicators for Health Promotion Campaigns",
        "Risk Communication During Public Health Emergencies",
    ],
    NUT: [
        "Anthropometric Screening: MUAC, WHZ, HAZ & Bilateral Pitting Oedema",
        "CMAM Protocol: Management of Severe Acute Malnutrition (SAM/MAM)",
        "Infant & Young Child Feeding (IYCF) Counselling Standards",
        "Micronutrient Deficiencies: Iron, Vitamin A, Iodine & Zinc",
        "Dietary Assessment Methods & Household Food Security Analysis",
        "Nutrition Surveillance & Maternal-Child Nutrition Interventions",
    ],
    MLS: [
        "Pre-Analytical Specimen Integrity & Error Prevention",
        "Internal Quality Control, Levey-Jennings Charts & Westgard Rules",
        "Haematology: Full Blood Count & Anaemia Differential Interpretation",
        "Malaria Microscopy, RDT Sensitivity & Parasitology Reporting",
        "Clinical Chemistry Reference Ranges & Critical Value Escalation",
        "Blood Banking: ABO/Rh Crossmatching & Transfusion Safety",
        "Biosafety Levels, Spill Management & ISO 15189 Standards",
    ],
    CMH: [
        "Ghana Mental Health Act 2012 (Act 846): Rights & Consent Safeguards",
        "Mental Status Examination (MSE) & Structured Clinical Interview",
        "mhGAP Intervention Guide: Depression, Psychosis & Epilepsy",
        "Suicide Risk Screening, Safety Planning & Crisis Referral",
        "Substance Use Disorders & Community Psychosocial Rehabilitation",
        "Stigma Reduction, Confidentiality & AHPC Ethical Practice",
    ],
    PA: [
        "Acute Sepsis Recognition, Workup & Ghana STG Management",
        "Diabetic Ketoacidosis (DKA): Assessment, Fluids & Electrolyte Priorities",
        "Severe Malaria vs. Bacterial Meningitis Differential Diagnosis",
        "Acute Chest Pain: History, Red Flags & Urgent Investigations",
        "Severe Pre-Eclampsia & Eclampsia Clerking & Referral Criteria",
        "Paediatric Dehydration Assessment & GHS STG Rehydration Plan",
        "MDC Ghana Licentiate Ethics, Clinical Reasoning & Documentation",
    ],
}

function getVivaTopicsForProgram(prog?: string | null): string[] {
    const code = String(prog || "").trim().toUpperCase()
    return VIVA_TOPICS_BY_PROGRAM[code] || NMC_VIVA_TOPICS
}

function cleanForSpeech(md: string): string {
    return md
        .replace(/[#*_`>~]/g, " ")
        .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
        .replace(/\bBP\b/g, "blood pressure")
        .replace(/\bHR\b/g, "heart rate")
        .replace(/\bRR\b/g, "respiratory rate")
        .replace(/\bIV\b/g, "intravenous")
        .replace(/\bIM\b/g, "intramuscular")
        .replace(/\bSTG\b/g, "Standard Treatment Guidelines")
        .replace(/\s+/g, " ")
        .trim()
}

export default function OralVivaExaminer() {
    useEffect(() => {
        const k = "nursify_feat_ping_VOICE_ORAL_VIVA"
        try {
            const last = Number(sessionStorage.getItem(k) || "0")
            if (Date.now() - last < 15 * 60 * 1000) return
            sessionStorage.setItem(k, String(Date.now()))
        } catch {}
        api.post("/accounts/telemetry/event/", {
            event_type: "PAGE_VISIT",
            feature_key: "VOICE_ORAL_VIVA",
            feature_label: "Voice AI Oral Viva",
            route_path: "/ai-tutor#oral-viva",
        }).catch(() => {})
    }, [])

    const { user } = useAuth()
    const [searchParams] = useSearchParams()
    const location = useLocation()
    const vivaBoxRef = useRef<HTMLDivElement | null>(null)
    const [spotlight, setSpotlight] = useState<boolean>(false)
    const [open, setOpen] = useState<boolean>(
        () =>
            typeof window !== "undefined" &&
            (new URLSearchParams(window.location.search).get("viva") === "1" ||
                window.location.hash === "#oral-viva")
    )

    useEffect(() => {
        const wantsViva = searchParams.get("viva") === "1" || location.hash === "#oral-viva"
        if (wantsViva) {
            setOpen(true)
            setSpotlight(true)
            const t1 = window.setTimeout(() => {
                vivaBoxRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
            }, 120)
            const t2 = window.setTimeout(() => setSpotlight(false), 2200)
            return () => {
                window.clearTimeout(t1)
                window.clearTimeout(t2)
            }
        }
    }, [searchParams, location.hash])
    const [program, setProgram] = useState<string>(user?.program || "GENERAL")
    const vivaTopics = getVivaTopicsForProgram(program)
    const [topic, setTopic] = useState<string>(() => vivaTopics[0])
    useEffect(() => {
        setTopic((prev) => (vivaTopics.includes(prev) ? prev : vivaTopics[0]))
    }, [program])
    const [customTopic, setCustomTopic] = useState<string>("")
    const [turns, setTurns] = useState<VivaTurn[]>([])
    const [answer, setAnswer] = useState<string>("")
    const [interimSpeech, setInterimSpeech] = useState<string>("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string>("")

    // Audio states (Examiner TTS + Candidate Mic STT)
    const [autoSpeak, setAutoSpeak] = useState<boolean>(true)
    const [isSpeaking, setIsSpeaking] = useState<boolean>(false)
    const [isListening, setIsListening] = useState<boolean>(false)
    const [micSupported, setMicSupported] = useState<boolean>(false)
    const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null)
    const recognitionRef = useRef<any>(null)

    useEffect(() => {
        if (typeof window === "undefined") return
        const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        setMicSupported(Boolean(SR))
        if ("speechSynthesis" in window) {
            window.speechSynthesis.getVoices()
            window.speechSynthesis.onvoiceschanged = () => {
                window.speechSynthesis.getVoices()
            }
        }
        return () => {
            try {
                window.speechSynthesis?.cancel()
                recognitionRef.current?.stop()
            } catch {}
        }
    }, [])

    const stopSpeaking = () => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) return
        try {
            window.speechSynthesis.cancel()
        } catch {}
        utteranceRef.current = null
        setIsSpeaking(false)
    }

    const speakText = (rawText: string) => {
        if (typeof window === "undefined" || !("speechSynthesis" in window)) return
        const spoken = cleanForSpeech(rawText)
        if (!spoken) return
        stopSpeaking()
        const u = new SpeechSynthesisUtterance(spoken)
        const voices = window.speechSynthesis.getVoices()
        const preferred =
            voices.find((v) => /en-GH|en-NG|en-GB/i.test(v.lang) && /natural|google|female|daniel|libby/i.test(v.name)) ||
            voices.find((v) => /en-GB|en-US|en/i.test(v.lang))
        if (preferred) u.voice = preferred
        u.rate = 0.94
        u.pitch = 1.0
        u.onstart = () => setIsSpeaking(true)
        u.onend = () => {
            setIsSpeaking(false)
            utteranceRef.current = null
        }
        u.onerror = () => {
            setIsSpeaking(false)
            utteranceRef.current = null
        }
        utteranceRef.current = u
        window.speechSynthesis.speak(u)
    }

    const toggleMic = () => {
        if (typeof window === "undefined") return
        if (isListening) {
            try {
                recognitionRef.current?.stop()
            } catch {}
            setIsListening(false)
            setInterimSpeech("")
            return
        }
        stopSpeaking()
        const SR = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition
        if (!SR) {
            setError("Voice dictation is not supported in this browser. Please type your Viva answer below.")
            return
        }
        setError("")
        const rec = new SR()
        rec.lang = "en-GB"
        rec.continuous = true
        rec.interimResults = true
        rec.onstart = () => setIsListening(true)
        rec.onresult = (event: any) => {
            let finalChunk = ""
            let interimChunk = ""
            for (let i = event.resultIndex; i < event.results.length; i++) {
                const transcript = event.results[i][0]?.transcript || ""
                if (event.results[i].isFinal) finalChunk += transcript + " "
                else interimChunk += transcript
            }
            if (finalChunk.trim()) {
                setAnswer((prev) => `${prev.trim()} ${finalChunk.trim()}`.trim())
            }
            setInterimSpeech(interimChunk)
        }
        rec.onerror = (ev: any) => {
            setIsListening(false)
            setInterimSpeech("")
            if (ev?.error === "not-allowed") {
                setError("Microphone permission denied. Enable microphone access in your browser settings or type your answer.")
            }
        }
        rec.onend = () => {
            setIsListening(false)
            setInterimSpeech("")
        }
        recognitionRef.current = rec
        rec.start()
    }

    const activeTopic = customTopic.trim() || topic
    const currentTurn = turns[turns.length - 1]
    const completedTurns = turns.filter((t) => typeof t.score === "number")
    const totalScore = completedTurns.reduce((acc, t) => acc + (t.score || 0), 0)
    const maxScore = completedTurns.length * 10
    const isFinished = completedTurns.length >= 5

    const extractReply = (data: unknown): string => {
        const d = (data || {}) as Record<string, unknown>
        return String(d.reply || d.answer || d.response || d.content || d.message || "")
    }

    const startViva = async () => {
        stopSpeaking()
        if (isListening) toggleMic()
        setLoading(true)
        setError("")
        setTurns([])
        setAnswer("")
        try {
            const vivaCouncil = getRegulatoryCouncilCode(program)
            const examinerRole =
                vivaCouncil === "AHPC"
                    ? "ACT AS AN AHPC GHANA CHIEF ORAL VIVA EXAMINER (Allied Health Professions Council — Act 857, Part One)."
                    : vivaCouncil === "MDC"
                      ? "ACT AS AN MDC GHANA PHYSICIAN ASSISTANT ORAL VIVA EXAMINER (Medical & Dental Council — Act 857, Part Two)."
                      : "ACT AS AN N&MC GHANA CHIEF ORAL VIVA EXAMINER."
            const qStyle =
                vivaCouncil === "AHPC"
                    ? "Ask ONLY Viva Question 1 of 5 — a realistic, applied allied-health oral question focused on lab, data, surveillance, nutrition, promotion, or community mental health standards as fits the programme (2-3 sentences max). Do NOT frame it as bedside nursing and do NOT give the answer yet."
                    : vivaCouncil === "MDC"
                      ? "Ask ONLY Viva Question 1 of 5 — a focused clinical clerking, differential diagnosis, investigation, or GHS STG therapeutics oral question (2-3 sentences max). Do NOT frame it as a nursing care plan and do NOT give the answer yet."
                      : "Ask ONLY Viva Question 1 of 5 — a realistic, focused clinical ward-board oral question (2-3 sentences max). Do NOT give the answer yet."
            const fallbackQ =
                vivaCouncil === "AHPC"
                    ? `Good day candidate. Outline your key technical standards, quality-assurance checks, and priorities for ${activeTopic} under Ghana MoH/GHS and AHPC standards.`
                    : vivaCouncil === "MDC"
                      ? `Good day candidate. Present your focused history, key differential diagnoses, urgent investigations, and GHS STG priorities for ${activeTopic}.`
                      : `Good day candidate. State your immediate priority nursing actions when managing ${activeTopic} on a Ghanaian hospital ward.`
            const prompt = [
                examinerRole,
                `Candidate Program: ${program} | Regulator: ${vivaCouncil} | Level: ${user?.level || 200}.`,
                `Viva Topic: "${activeTopic}".`,
                qStyle,
            ].join(" ")
            const res = await api.post("/academics/tutor/", {
                prompt,
                message: prompt,
                program,
                department: program,
                mode: "viva",
            })
            const qText = extractReply(res.data) || fallbackQ
            setTurns([{ questionNum: 1, examinerPrompt: qText }])
            if (autoSpeak) speakText(`Question 1. ${qText}`)
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            setError(msg || "Could not start Viva session. Please check your connection or daily AI quota.")
        } finally {
            setLoading(false)
        }
    }

    const submitVivaAnswer = async () => {
        if (!currentTurn || !answer.trim() || loading) return
        if (isListening) toggleMic()
        stopSpeaking()
        const studentReply = answer.trim()
        setLoading(true)
        setError("")
        try {
            const qNum = currentTurn.questionNum
            const nextInstruction =
                qNum < 5
                    ? `Then clearly write "NEXT VIVA QUESTION (${qNum + 1}/5):" followed by the next progressive probing clinical viva question.`
                    : `Since this was Question 5 of 5, conclude with a brief "FINAL VIVA VERDICT:" summarizing strengths and weak areas.`

            const vivaCouncil = getRegulatoryCouncilCode(program)
            const submitRole =
                vivaCouncil === "AHPC"
                    ? `ACT AS AN AHPC GHANA CHIEF ORAL VIVA EXAMINER evaluating Question ${qNum} of 5 on "${activeTopic}" (${program} Level ${user?.level || 200}).`
                    : vivaCouncil === "MDC"
                      ? `ACT AS AN MDC GHANA PHYSICIAN ASSISTANT ORAL VIVA EXAMINER evaluating Question ${qNum} of 5 on "${activeTopic}" (${program} Level ${user?.level || 200}).`
                      : `ACT AS AN N&MC GHANA CHIEF ORAL VIVA EXAMINER evaluating Question ${qNum} of 5 on "${activeTopic}" (${program} Level ${user?.level || 200}).`
            const gradeStd =
                vivaCouncil === "AHPC"
                    ? "Grade strictly using Ghana MoH/GHS & AHPC standards (do NOT demand NANDA-I nursing diagnoses or bedside nursing care plans)."
                    : vivaCouncil === "MDC"
                      ? "Grade strictly using Ghana MoH/GHS STGs & MDC clinical medicine standards (history, differentials, workup, therapeutics, red-flag referral)."
                      : "Grade strictly using Ghana GHS STGs & N&MC standards."
            const prompt = [
                submitRole,
                `Examiner Question: "${currentTurn.examinerPrompt}"`,
                `Candidate's Spoken/Typed Answer: "${studentReply}"`,
                `${gradeStd} Start with "SCORE: X/10" (integer 0-10), give concise examiner feedback & the key points missed, and ${nextInstruction}`,
            ].join("\n")

            const res = await api.post("/academics/tutor/", {
                prompt,
                message: prompt,
                program,
                department: program,
                mode: "viva",
            })
            const fullReply = extractReply(res.data)
            const scoreMatch = fullReply.match(/SCORE\s*:\s*(\d{1,2})\s*\/\s*10/i)
            const parsedScore = scoreMatch ? Math.min(10, Math.max(0, parseInt(scoreMatch[1], 10))) : 7

            const splitMatch = fullReply.split(/NEXT VIVA QUESTION[^:]*:/i)
            const feedbackPart = (splitMatch[0] || fullReply).trim()
            const nextQPart =
                splitMatch[1]?.trim() ||
                getRegulatoryCouncilCode(program) === "AHPC" ? `What key error, quality-control failure, ethical risk, or safety hazard should you anticipate in ${activeTopic}, and how would you mitigate it?` : `What potential life-threatening complication would you monitor for next in ${activeTopic}, and what is your immediate intervention?`

            setTurns((prev) => {
                const updated = [...prev]
                updated[updated.length - 1] = {
                    ...currentTurn,
                    studentAnswer: studentReply,
                    feedback: feedbackPart,
                    score: parsedScore,
                }
                if (qNum < 5) {
                    updated.push({
                        questionNum: qNum + 1,
                        examinerPrompt: nextQPart,
                    })
                }
                return updated
            })
            setAnswer("")
            if (autoSpeak) {
                if (qNum < 5) {
                    speakText(`You scored ${parsedScore} out of 10. Question ${qNum + 1}. ${nextQPart}`)
                } else {
                    speakText(`Viva examination complete. ${feedbackPart}`)
                }
            }
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            setError(msg || "Could not grade your Viva answer. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div id="oral-viva" ref={vivaBoxRef} className={`scroll-mt-20 rounded-2xl border transition-all duration-500 bg-gradient-to-r from-indigo-950 via-slate-900 to-teal-950 text-white shadow-md overflow-hidden ${spotlight ? "border-amber-400 ring-4 ring-amber-400/40" : "border-indigo-200"}`}>
            <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
                            Voice + Text N&amp;MC Board Prep
                        </span>
                        {completedTurns.length > 0 && (
                            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-200">
                                Viva Score: {totalScore}/{maxScore}
                            </span>
                        )}
                    </div>
                    <h2 className="text-base sm:text-lg font-black mt-1">
                        AI Oral Viva Examiner Simulator (Two-Way Voice &amp; Rubric)
                    </h2>
                    <p className="text-xs text-slate-300 mt-0.5">
                        {getRegulatoryCouncilCode(program) === "AHPC" ? "Listen to the AHPC Ghana Examiner speak each question and answer with your microphone or keyboard." : getRegulatoryCouncilCode(program) === "MDC" ? "Listen to the MDC Ghana Physician Assistant Examiner speak each question and answer with your microphone or keyboard." : "Listen to the N&MC Chief Examiner speak each question and answer with your microphone or keyboard."}
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => {
                        if (open) stopSpeaking()
                        setOpen((v) => !v)
                    }}
                    className="rounded-xl bg-amber-400 hover:bg-amber-300 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 transition-colors cursor-pointer"
                >
                    {open ? "Hide Viva Simulator" : "🎙️ Launch Oral Viva"}
                </button>
            </div>

            {open && (
                <div className="border-t border-white/10 bg-white text-slate-900 p-4 sm:p-6 space-y-4">
                    {/* Audio Controls Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-indigo-100 bg-indigo-50/70 px-3.5 py-2.5">
                        <div className="flex items-center gap-2">
                            <span className="text-sm">{isSpeaking ? "🔊" : "🎧"}</span>
                            <span className="text-xs font-extrabold text-indigo-950">
                                {isSpeaking ? "Chief Examiner is speaking..." : "Viva Audio Controls"}
                            </span>
                        </div>
                        <div className="flex flex-wrap items-center gap-2">
                            <button
                                type="button"
                                onClick={() => {
                                    const next = !autoSpeak
                                    setAutoSpeak(next)
                                    if (!next) stopSpeaking()
                                }}
                                className={`rounded-lg px-2.5 py-1 text-[11px] font-extrabold border cursor-pointer ${
                                    autoSpeak
                                        ? "border-teal-600 bg-teal-700 text-white"
                                        : "border-slate-300 bg-white text-slate-700"
                                }`}
                            >
                                {autoSpeak ? "Auto-Speak: ON" : "Auto-Speak: OFF"}
                            </button>
                            {isSpeaking && (
                                <button
                                    type="button"
                                    onClick={stopSpeaking}
                                    className="rounded-lg border border-rose-300 bg-rose-100 px-2.5 py-1 text-[11px] font-extrabold text-rose-900 cursor-pointer"
                                >
                                    ⏹ Stop Audio
                                </button>
                            )}
                        </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                Candidate Cadre
                            </label>
                            <select
                                value={program}
                                onChange={(e) => setProgram(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
                            >
                                <optgroup label="Nursing &amp; Midwifery (N&amp;MC)">
                                    <option value="GENERAL">RGN (General Nursing)</option>
                                    <option value="MIDWIFERY">RM (Midwifery)</option>
                                    <option value="PSYCHIATRIC">RPN (Psychiatric Nursing)</option>
                                    <option value="COMMUNITY">CHN (Community Health Nursing)</option>
                                    <option value="NAC">NAC (Nurse Assistant Clinical)</option>
                                    <option value="NAP">NAP (Nurse Assistant Preventive)</option>
                                </optgroup>
                                <optgroup label="Allied Health Sciences (AHPC)">
                                    <option value="HIM">HIM (Health Information Management)</option>
                                    <option value="DCE">DCE (Disease Control &amp; Epidemiology)</option>
                                    <option value="HP">HP (Health Promotion)</option>
                                    <option value="NUT">NUT (Community Health Nutrition)</option>
                                    <option value="MLS">MLS (Medical Laboratory Sciences)</option>
                                    <option value="CMH">CMH (Community Mental Health)</option>
                                </optgroup>
                                <optgroup label="Physician Assistantship (MDC)">
                                    <option value="PA">PA (Physician Assistantship)</option>
                                </optgroup>
                            </select>
                        </div>
                        <div className="sm:col-span-2">
                            <label className="block text-[11px] font-bold uppercase tracking-wider text-slate-500 mb-1">
                                Viva Examination Station / Topic
                            </label>
                            <select
                                value={topic}
                                onChange={(e) => setTopic(e.target.value)}
                                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-bold text-slate-900"
                            >
                                {vivaTopics.map((t) => (
                                    <option key={t} value={t}>
                                        {t}
                                    </option>
                                ))}
                            </select>
                        </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                        <input
                            type="text"
                            value={customTopic}
                            onChange={(e) => setCustomTopic(e.target.value)}
                            placeholder="Or type any custom Viva topic (e.g. Blood Transfusion Reaction, Placenta Previa)..."
                            className="flex-1 rounded-xl border border-slate-300 px-3.5 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                        />
                        <button
                            type="button"
                            onClick={startViva}
                            disabled={loading}
                            className="rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                        >
                            {loading && turns.length === 0 ? "Convening Panel..." : turns.length > 0 ? "Restart 5-Q Viva" : "Start 5-Question Viva →"}
                        </button>
                    </div>

                    {error && (
                        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-800">
                            {error}
                        </div>
                    )}

                    {turns.length > 0 && (
                        <div className="space-y-4 pt-2">
                            {turns.map((t) => (
                                <div key={t.questionNum} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4 space-y-3">
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        <span className="rounded-lg bg-indigo-900 px-2.5 py-1 text-[11px] font-extrabold text-white">
                                            Examiner Question {t.questionNum} / 5
                                        </span>
                                        <div className="flex items-center gap-2">
                                            <button
                                                type="button"
                                                onClick={() => speakText(`Question ${t.questionNum}. ${t.examinerPrompt}`)}
                                                className="rounded-lg border border-indigo-200 bg-white hover:bg-indigo-50 px-2.5 py-1 text-[11px] font-extrabold text-indigo-900 cursor-pointer"
                                            >
                                                🔊 Listen Question
                                            </button>
                                            {typeof t.score === "number" && (
                                                <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${t.score >= 7 ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}>
                                                    Scored {t.score}/10
                                                </span>
                                            )}
                                        </div>
                                    </div>
                                    <div className="prose prose-sm max-w-none text-slate-900 font-medium">
                                        <ReactMarkdown>{t.examinerPrompt}</ReactMarkdown>
                                    </div>
                                    {t.studentAnswer && (
                                        <div className="rounded-xl border border-teal-200 bg-white p-3 text-xs text-slate-800">
                                            <span className="font-extrabold text-teal-800">Your Viva Response: </span>
                                            {t.studentAnswer}
                                        </div>
                                    )}
                                    {t.feedback && (
                                        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 space-y-2">
                                            <div className="flex items-center justify-between">
                                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-900">
                                                    Examiner Rubric Feedback
                                                </span>
                                                <button
                                                    type="button"
                                                    onClick={() => speakText(t.feedback || "")}
                                                    className="rounded-lg border border-indigo-200 bg-white px-2 py-0.5 text-[11px] font-bold text-indigo-800 cursor-pointer"
                                                >
                                                    🔊 Hear Feedback
                                                </button>
                                            </div>
                                            <div className="prose prose-sm max-w-none text-slate-900">
                                                <ReactMarkdown>{t.feedback}</ReactMarkdown>
                                            </div>
                                        </div>
                                    )}
                                </div>
                            ))}

                            {!isFinished && currentTurn && !currentTurn.studentAnswer && (
                                <div className="space-y-2.5">
                                    {isListening && (
                                        <div className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2 text-xs font-bold text-rose-900 flex items-center justify-between">
                                            <span>🔴 Listening... Speak your Viva response clearly ({interimSpeech || "waiting for voice"})</span>
                                            <button type="button" onClick={toggleMic} className="underline font-extrabold cursor-pointer">
                                                Done Speaking
                                            </button>
                                        </div>
                                    )}
                                    <textarea
                                        rows={3}
                                        value={answer}
                                        onChange={(e) => setAnswer(e.target.value)}
                                        placeholder="Tap 'Speak Answer' below to answer with your voice, or type your clinical response (Assessment -> Priority Action -> Drug/Dose -> Monitoring)..."
                                        className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    />
                                    <div className="flex flex-wrap items-center justify-between gap-2">
                                        {micSupported ? (
                                            <button
                                                type="button"
                                                onClick={toggleMic}
                                                className={`rounded-xl px-4 py-2.5 text-xs sm:text-sm font-extrabold border transition-colors cursor-pointer ${
                                                    isListening
                                                        ? "border-rose-600 bg-rose-600 text-white animate-pulse"
                                                        : "border-indigo-300 bg-indigo-50 hover:bg-indigo-100 text-indigo-950"
                                                }`}
                                            >
                                                {isListening ? "⏹ Stop Mic" : "🎤 Speak Answer"}
                                            </button>
                                        ) : (
                                            <span className="text-[11px] text-slate-500">Type your response above</span>
                                        )}
                                        <button
                                            type="button"
                                            onClick={submitVivaAnswer}
                                            disabled={loading || !answer.trim()}
                                            className="rounded-xl bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white cursor-pointer ml-auto"
                                        >
                                            {loading ? "Examiner Grading..." : "Submit Viva Answer →"}
                                        </button>
                                    </div>
                                </div>
                            )}

                            {isFinished && (
                                <div className="rounded-2xl border-2 border-emerald-400 bg-emerald-50 p-4 text-center space-y-2">
                                    <p className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
                                        Viva Examination Complete
                                    </p>
                                    <p className="text-2xl font-black text-emerald-950">
                                        Final Viva Score: {totalScore} / {maxScore} ({Math.round((totalScore / Math.max(1, maxScore)) * 100)}%)
                                    </p>
                                    <button
                                        type="button"
                                        onClick={startViva}
                                        className="rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs font-extrabold text-white cursor-pointer"
                                    >
                                        Start New Viva Station
                                    </button>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            )}
        </div>
    )
}
