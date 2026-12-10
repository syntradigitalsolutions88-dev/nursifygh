import { useState } from "react"
import ReactMarkdown from "react-markdown"
import api from "../api/client"
import { useAuth } from "../contexts/AuthContext"

interface VivaTurn {
    questionNum: number
    examinerPrompt: string
    studentAnswer?: string
    feedback?: string
    score?: number
}

const VIVA_TOPICS = [
    "Primary Postpartum Haemorrhage (PPH) & Active Management of 3rd Stage",
    "Severe Pre-Eclampsia & Eclampsia (Magnesium Sulfate Protocol)",
    "Severe Malaria in Children & Ghana STG Antimalarial Dosing",
    "Diabetic Ketoacidosis (DKA) Fluid & Insulin Priority",
    "Acute Asthma & Oxygen Therapy Nursing Care",
    "N&MC Code of Conduct, Act 857 & Patient Consent",
    "Cold Chain Management & Ghana EPI Immunization Schedule",
    "Post-Operative Shock & Fluid Balance Monitoring",
]

export default function OralVivaExaminer() {
    const { user } = useAuth()
    const [open, setOpen] = useState<boolean>(() => typeof window !== "undefined" && new URLSearchParams(window.location.search).get("viva") === "1")
    const [program, setProgram] = useState<string>(user?.program || "GENERAL")
    const [topic, setTopic] = useState<string>(VIVA_TOPICS[0])
    const [customTopic, setCustomTopic] = useState<string>("")
    const [turns, setTurns] = useState<VivaTurn[]>([])
    const [answer, setAnswer] = useState<string>("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string>("")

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
        setLoading(true)
        setError("")
        setTurns([])
        setAnswer("")
        try {
            const prompt = [
                "ACT AS AN N&MC GHANA CHIEF ORAL VIVA EXAMINER.",
                `Candidate Program: ${program} | Level: ${user?.level || 200}.`,
                `Viva Topic: "${activeTopic}".`,
                "Ask ONLY Viva Question 1 of 5 — a realistic, focused clinical ward-board oral question (2-3 sentences max). Do NOT give the answer yet.",
            ].join(" ")
            const res = await api.post("/academics/tutor/", {
                prompt,
                message: prompt,
                program,
                mode: "viva",
            })
            const qText =
                extractReply(res.data) ||
                `State your immediate priority nursing actions when managing ${activeTopic} on a Ghanaian hospital ward.`
            setTurns([{ questionNum: 1, examinerPrompt: qText }])
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            setError(msg || "Could not start Viva session. Please check your connection or daily AI quota.")
        } finally {
            setLoading(false)
        }
    }

    const submitVivaAnswer = async () => {
        if (!currentTurn || !answer.trim() || loading) return
        const studentReply = answer.trim()
        setLoading(true)
        setError("")
        try {
            const qNum = currentTurn.questionNum
            const nextInstruction =
                qNum < 5
                    ? `Then clearly write "NEXT VIVA QUESTION (${qNum + 1}/5):" followed by the next progressive probing clinical viva question.`
                    : `Since this was Question 5 of 5, conclude with a brief "FINAL VIVA VERDICT:" summarizing strengths and weak areas.`

            const prompt = [
                `ACT AS AN N&MC GHANA CHIEF ORAL VIVA EXAMINER evaluating Question ${qNum} of 5 on "${activeTopic}" (${program} Level ${user?.level || 200}).`,
                `Examiner Question: "${currentTurn.examinerPrompt}"`,
                `Candidate's Spoken/Typed Answer: "${studentReply}"`,
                `Grade strictly using Ghana GHS STGs & N&MC standards. Start with "SCORE: X/10" (integer 0-10), give concise examiner feedback & the key points missed, and ${nextInstruction}`,
            ].join("\n")

            const res = await api.post("/academics/tutor/", {
                prompt,
                message: prompt,
                program,
                mode: "viva",
            })
            const fullReply = extractReply(res.data)
            const scoreMatch = fullReply.match(/SCORE\s*:\s*(\d{1,2})\s*\/\s*10/i)
            const parsedScore = scoreMatch ? Math.min(10, Math.max(0, parseInt(scoreMatch[1], 10))) : 7

            const splitMatch = fullReply.split(/NEXT VIVA QUESTION[^:]*:/i)
            const feedbackPart = (splitMatch[0] || fullReply).trim()
            const nextQPart = splitMatch[1]?.trim()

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
                        examinerPrompt:
                            nextQPart ||
                            `Question ${qNum + 1}/5: What potential life-threatening complication would you monitor for next in ${activeTopic}, and what is your immediate intervention?`,
                    })
                }
                return updated
            })
            setAnswer("")
        } catch (err: unknown) {
            const msg = (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail
            setError(msg || "Could not grade your Viva answer. Please try again.")
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="rounded-2xl border border-indigo-200 bg-gradient-to-r from-indigo-950 via-slate-900 to-teal-950 text-white shadow-md overflow-hidden">
            <div className="p-4 sm:p-5 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-amber-200">
                            N&amp;MC Practical &amp; Board Prep
                        </span>
                        {completedTurns.length > 0 && (
                            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/40 px-2.5 py-0.5 text-[10px] font-extrabold text-emerald-200">
                                Viva Score: {totalScore}/{maxScore}
                            </span>
                        )}
                    </div>
                    <h2 className="text-base sm:text-lg font-black mt-1">
                        AI Oral Viva Examiner Simulator (5-Question Board Drill)
                    </h2>
                    <p className="text-xs text-slate-300 mt-0.5">
                        Face a strict N&amp;MC Chief Examiner with progressive probing questions and live 10-point rubric grading.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => setOpen((v) => !v)}
                    className="rounded-xl bg-amber-400 hover:bg-amber-300 px-4 py-2.5 text-xs sm:text-sm font-extrabold text-slate-950 transition-colors cursor-pointer"
                >
                    {open ? "Hide Viva Simulator" : "🎙️ Launch Oral Viva"}
                </button>
            </div>

            {open && (
                <div className="border-t border-white/10 bg-white text-slate-900 p-4 sm:p-6 space-y-4">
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
                                <option value="GENERAL">RGN (General Nursing)</option>
                                <option value="MIDWIFERY">RM (Midwifery)</option>
                                <option value="MENTAL_HEALTH">RPN (Mental Health)</option>
                                <option value="CHN">CHN (Community Health)</option>
                                <option value="NAC">NAC (Nurse Assistant Clinical)</option>
                                <option value="NAP">NAP (Nurse Assistant Preventive)</option>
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
                                {VIVA_TOPICS.map((t) => (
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
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="rounded-lg bg-indigo-900 px-2.5 py-1 text-[11px] font-extrabold text-white">
                                            Examiner Question {t.questionNum} / 5
                                        </span>
                                        {typeof t.score === "number" && (
                                            <span className={`rounded-full px-2.5 py-0.5 text-xs font-extrabold ${t.score >= 7 ? "bg-emerald-100 text-emerald-900" : "bg-amber-100 text-amber-900"}`}>
                                                Scored {t.score}/10
                                            </span>
                                        )}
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
                                        <div className="rounded-xl border border-indigo-200 bg-indigo-50/70 p-3.5 prose prose-sm max-w-none text-slate-900">
                                            <ReactMarkdown>{t.feedback}</ReactMarkdown>
                                        </div>
                                    )}
                                </div>
                            ))}

                            {!isFinished && currentTurn && !currentTurn.studentAnswer && (
                                <div className="space-y-2">
                                    <textarea
                                        rows={3}
                                        value={answer}
                                        onChange={(e) => setAnswer(e.target.value)}
                                        placeholder="Speak/type your structured clinical answer as you would before the N&MC panel (Assessment -> Priority Action -> Drug/Dose -> Monitoring)..."
                                        className="w-full rounded-xl border border-slate-300 bg-white p-3 text-xs sm:text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
                                    />
                                    <div className="flex justify-end">
                                        <button
                                            type="button"
                                            onClick={submitVivaAnswer}
                                            disabled={loading || !answer.trim()}
                                            className="rounded-xl bg-indigo-700 hover:bg-indigo-800 disabled:opacity-50 px-5 py-2.5 text-xs sm:text-sm font-extrabold text-white cursor-pointer"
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
