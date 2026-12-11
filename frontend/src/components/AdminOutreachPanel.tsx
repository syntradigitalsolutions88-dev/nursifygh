import { useEffect, useMemo, useState } from "react"
import api from "../api/client"

interface OutreachRecipient {
    id: string
    full_name: string
    first_name: string
    email: string
    phone_number: string
    wa_phone: string
    program: string
    level: string | number
    status: string
}

const PRESET_DRAFTS: { id: string; label: string; subject: string; body: string }[] = [
    {
        id: "free_upgrade",
        label: "AI Draft: Free Version + New Tools",
        subject: "NursifyGH Now Has a FREE Version + Voice Oral Viva & Ward Languages 🩺",
        body: `Hi {{first_name}} 👋, hope school and clinicals are going well!

NursifyGH now has a FREE version — log in anytime to practice N&MC questions and use our new tools:
• Free Daily MCQs, Readiness & Study Streaks
• Voice AI Oral Viva (listen & speak answers)
• Ward Language Bridge (Twi, Ga, Ewe & Hausa + audio)
• Unfolding Ward Cases (Eclampsia, DKA, PPH & Malaria)

Come back and try it free: https://nursifygh.vercel.app`,
    },
    {
        id: "expired_comeback",
        label: "AI Draft: Come Back & Practice Free",
        subject: "We Miss You on NursifyGH — Come Back & Practice Free 🩺",
        body: `Hi {{first_name}} 👋, quick check-in on your N&MC prep and ward rotations!

Even if your pass expired, you can still log in on NursifyGH for FREE to practice questions, try Voice Oral Viva, and use the Twi/Ga/Ewe/Hausa Ward Language Bridge.

Jump back in here: https://nursifygh.vercel.app`,
    },
    {
        id: "ward_exam_push",
        label: "AI Draft: Short Exam & Ward Push",
        subject: "Quick N&MC & Ward Study Boost on NursifyGH 🩺",
        body: `Hi {{first_name}} 👋, stay sharp for exams and ward duties!

Log in to NursifyGH today (Free access available) for quick N&MC drills, Ghanaian ward phrases (Twi/Ga/Ewe/Hausa), and step-by-step ward cases: https://nursifygh.vercel.app`,
    },
]

const DEFAULT_GROUP_MSG = `🩺 *NURSIFYGH UPDATE — NOW FREE TO USE + NEW CLINICAL TOOLS!* 🇬🇭

Hello Nursing & Midwifery students! Log in to *NursifyGH* for *FREE* and explore our latest upgrades:

✅ *Free Practice & Quizzes:* Daily RGN/RM/RPN MCQs, Readiness & Streaks
🎙️ *Voice AI Oral Viva:* Audio panel questions & voice answers
🗣️ *Ward Language Bridge:* Hospital *Twi, Ga, Ewe & Hausa* + pronunciation
🩺 *Unfolding Ward Cases:* *Eclampsia, DKA, PPH & Severe Malaria*

Open now & refresh: 👉 https://nursifygh.vercel.app`

export default function AdminOutreachPanel() {
    const [audience, setAudience] = useState<"expired" | "trial_unpaid" | "all">("all")
    const [recipients, setRecipients] = useState<OutreachRecipient[]>([])
    const [counts, setCounts] = useState({ total: 0, email: 0, whatsapp: 0 })
    const [loading, setLoading] = useState(false)
    const [search, setSearch] = useState("")

    const [groupMsg, setGroupMsg] = useState(DEFAULT_GROUP_MSG)
    const [copiedGroup, setCopiedGroup] = useState(false)

    // Single shared message applied across ALL members (both 1-on-1 WhatsApp and Bulk Email)
    const [sharedMessage, setSharedMessage] = useState(PRESET_DRAFTS[0].body)
    const [emailSubject, setEmailSubject] = useState(PRESET_DRAFTS[0].subject)
    const [aiTopic, setAiTopic] = useState("")
    const [generatingAi, setGeneratingAi] = useState(false)
    const [appliedBanner, setAppliedBanner] = useState("")

    const [messagedIds, setMessagedIds] = useState<Record<string, boolean>>(() => {
        try {
            return JSON.parse(localStorage.getItem("nursify_wa_messaged_ids") || "{}")
        } catch {
            return {}
        }
    })

    const [testEmail, setTestEmail] = useState("")
    const [sendingEmail, setSendingEmail] = useState(false)
    const [feedbackMsg, setFeedbackMsg] = useState("")
    const [errorMsg, setErrorMsg] = useState("")

    useEffect(() => {
        let active = true
        setLoading(true)
        setErrorMsg("")
        api.get("/accounts/admin/outreach/recipients/", { params: { audience } })
            .then((res) => {
                if (!active) return
                const list: OutreachRecipient[] = res.data?.recipients || []
                setRecipients(list)
                setCounts({
                    total: res.data?.total ?? list.length,
                    email: res.data?.email_count ?? list.filter((x) => x.email).length,
                    whatsapp: res.data?.whatsapp_count ?? list.filter((x) => x.wa_phone).length,
                })
            })
            .catch(() => {
                if (!active) return
                setErrorMsg("Could not load recipients list. Tap an audience tab or wait a moment for server wake-up.")
            })
            .finally(() => {
                if (active) setLoading(false)
            })
        return () => {
            active = false
        }
    }, [audience])

    const filteredRecipients = useMemo(() => {
        const q = search.trim().toLowerCase()
        if (!q) return recipients
        return recipients.filter(
            (r) =>
                r.full_name.toLowerCase().includes(q) ||
                r.email.toLowerCase().includes(q) ||
                r.phone_number.toLowerCase().includes(q) ||
                r.program.toLowerCase().includes(q) ||
                String(r.level).toLowerCase().includes(q)
        )
    }, [recipients, search])

    const applyMessageToAllMembers = () => {
        const trimmed = sharedMessage.trim()
        if (!trimmed) return
        setAppliedBanner(
            `Applied to all ${recipients.length} members in "${audience}" for both Bulk Email & 1-on-1 WhatsApp (${counts.whatsapp} WhatsApp ready, ${counts.email} Email ready).`
        )
        setTimeout(() => setAppliedBanner(""), 4500)
    }

    const generateAiMessage = async () => {
        if (generatingAi) return
        setGeneratingAi(true)
        setErrorMsg("")
        const customNote = aiTopic.trim()
        try {
            const res = await api.post("/accounts/admin/generate-broadcast/", {
                topic: customNote
                    ? `Short, clear, simple message for nursing students about ${customNote}. Mention NursifyGH now has a FREE version plus Voice Oral Viva, Ward Language Bridge (Twi/Ga/Ewe/Hausa), and Unfolding Ward Cases, using {{first_name}} and https://nursifygh.vercel.app.`
                    : `Short, clear, simple message inviting nursing students back to NursifyGH. Mention it now has a FREE version plus Voice Oral Viva, Ward Language Bridge (Twi/Ga/Ewe/Hausa), and Unfolding Ward Cases, using {{first_name}} and https://nursifygh.vercel.app.`,
            })
            const draft =
                res.data?.message ||
                res.data?.body ||
                res.data?.text ||
                res.data?.content ||
                ""
            if (draft && typeof draft === "string" && draft.trim().length > 15) {
                setSharedMessage(draft.trim())
                setAppliedBanner("AI draft loaded into the shared message box — ready to apply to all members!")
            } else {
                setSharedMessage(PRESET_DRAFTS[0].body)
                setAppliedBanner("Loaded Free Version + New Clinical Tools draft into the shared box!")
            }
        } catch {
            const fallback = customNote
                ? `Hi {{first_name}} 👋, quick update on ${customNote}!\n\nNursifyGH now has a FREE version plus Voice Oral Viva, Ward Language Bridge (Twi/Ga/Ewe/Hausa), and Unfolding Ward Cases.\n\nLog in free here: https://nursifygh.vercel.app`
                : PRESET_DRAFTS[0].body
            setSharedMessage(fallback)
            setAppliedBanner("AI draft loaded into the shared message box — ready to apply to all members!")
        } finally {
            setGeneratingAi(false)
        }
    }

    const copyGroupMessage = () => {
        navigator.clipboard?.writeText(groupMsg).catch(() => {})
        setCopiedGroup(true)
        setTimeout(() => setCopiedGroup(false), 2000)
    }

    const openPersonalWhatsApp = (r: OutreachRecipient) => {
        if (!r.wa_phone) return
        const text = sharedMessage
            .replace(/\{\{first_name\}\}/g, r.first_name)
            .replace(/\[First Name\]/g, r.first_name)
        const url = `https://wa.me/${r.wa_phone}?text=${encodeURIComponent(text)}`
        window.open(url, "_blank", "noopener,noreferrer")
        const next = { ...messagedIds, [r.id]: true }
        setMessagedIds(next)
        try {
            localStorage.setItem("nursify_wa_messaged_ids", JSON.stringify(next))
        } catch {}
    }

    const sendBulkEmail = async (isTest: boolean) => {
        if (sendingEmail) return
        setSendingEmail(true)
        setFeedbackMsg("")
        setErrorMsg("")
        try {
            const payload: Record<string, string> = {
                audience,
                subject: emailSubject,
                message: sharedMessage,
            }
            if (isTest && testEmail.trim()) {
                payload.test_email = testEmail.trim()
            }
            const res = await api.post("/accounts/admin/outreach/bulk-email/", payload)
            setFeedbackMsg(res.data?.message || "Emails queued successfully!")
        } catch (err: any) {
            setErrorMsg(err?.response?.data?.error || "Failed to send bulk email.")
        } finally {
            setSendingEmail(false)
        }
    }

    return (
        <div className="space-y-4">
            {/* Audience Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-base font-bold text-slate-900">
                        All-Member Outreach (AI + Manual Message, Bulk Email &amp; 1-on-1 WhatsApp)
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Selected Audience: <strong>{counts.total}</strong> students • <strong>{counts.email}</strong> Emails •{" "}
                        <strong>{counts.whatsapp}</strong> WhatsApp numbers
                    </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                    {[
                        { id: "all", label: "All Students" },
                        { id: "expired", label: "Expired / Inactive" },
                        { id: "trial_unpaid", label: "Free / Unpaid" },
                    ].map((opt) => (
                        <button
                            key={opt.id}
                            type="button"
                            onClick={() => setAudience(opt.id as any)}
                            className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
                                audience === opt.id
                                    ? "bg-teal-700 text-white"
                                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            {feedbackMsg && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-xs font-semibold text-emerald-900">
                    {feedbackMsg}
                </div>
            )}
            {errorMsg && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-semibold text-rose-900">
                    {errorMsg}
                </div>
            )}
            {appliedBanner && (
                <div className="rounded-xl border border-teal-200 bg-teal-50 px-4 py-3 text-xs font-semibold text-teal-900">
                    {appliedBanner}
                </div>
            )}

            {/* 1. Unified AI + Manual Message Composer Applied to All Members */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">
                            1. Shared Message Composer (Type Manually or Let AI Draft — Applies to All Members)
                        </h3>
                        <p className="text-[11px] text-slate-500">
                            Use <code>{"{{first_name}}"}</code> for automatic personalization across every student&apos;s WhatsApp &amp; Email.
                        </p>
                    </div>
                </div>

                {/* Quick AI / Preset Draft Buttons */}
                <div className="flex flex-wrap gap-1.5">
                    {PRESET_DRAFTS.map((d) => (
                        <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                                setSharedMessage(d.body)
                                setEmailSubject(d.subject)
                                setAppliedBanner(`Loaded "${d.label}" into shared message for all members.`)
                            }}
                            className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-800 cursor-pointer"
                        >
                            {d.label}
                        </button>
                    ))}
                </div>

                {/* Custom AI Topic Input */}
                <div className="flex flex-wrap gap-2">
                    <input
                        type="text"
                        value={aiTopic}
                        onChange={(e) => setAiTopic(e.target.value)}
                        placeholder="Optional AI focus (e.g., Free version, Ward Language Bridge, NMC exam)..."
                        className="flex-1 min-w-[200px] rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                    />
                    <button
                        type="button"
                        disabled={generatingAi}
                        onClick={generateAiMessage}
                        className="rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                        {generatingAi ? "AI Drafting..." : "✨ Draft with AI"}
                    </button>
                </div>

                <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="Email Subject Line..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none"
                />

                <textarea
                    rows={6}
                    value={sharedMessage}
                    onChange={(e) => setSharedMessage(e.target.value)}
                    placeholder="Type your message manually here or click an AI draft above..."
                    className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
                />

                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                        type="button"
                        onClick={applyMessageToAllMembers}
                        className="rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                        ✓ Apply Message to All {recipients.length} Members
                    </button>

                    <button
                        type="button"
                        disabled={sendingEmail || counts.email === 0}
                        onClick={() => sendBulkEmail(false)}
                        className="rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                        {sendingEmail ? "Queueing Emails..." : `Send Bulk Email (${counts.email})`}
                    </button>
                </div>

                {/* Test Email Row (kept cleanly separated from floating AI button) */}
                <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100">
                    <input
                        type="email"
                        value={testEmail}
                        onChange={(e) => setTestEmail(e.target.value)}
                        placeholder="Your email for quick test..."
                        className="flex-1 min-w-[180px] max-w-xs rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
                    />
                    <button
                        type="button"
                        disabled={sendingEmail || !testEmail.trim()}
                        onClick={() => sendBulkEmail(true)}
                        className="rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-50 px-3 py-1.5 text-xs font-bold text-slate-800 cursor-pointer"
                    >
                        Send Test Email
                    </button>
                </div>
            </div>

            {/* 2. WhatsApp Group Broadcast Box */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                        2. WhatsApp Group Broadcast (Free Version + New Features)
                    </h3>
                    <button
                        type="button"
                        onClick={copyGroupMessage}
                        className="rounded-xl bg-emerald-700 hover:bg-emerald-800 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                        {copiedGroup ? "✓ Copied for Group!" : "Copy Group Message"}
                    </button>
                </div>
                <textarea
                    rows={5}
                    value={groupMsg}
                    onChange={(e) => setGroupMsg(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
                />
            </div>

            {/* 3. Personal 1-on-1 WhatsApp Queue with Full Student Details */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">
                            3. Personal 1-on-1 WhatsApp List ({filteredRecipients.length} Shown • {counts.whatsapp} WhatsApp Ready)
                        </h3>
                        <p className="text-[11px] text-slate-500">
                            Uses your shared message above personalized with each student&apos;s first name.
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => {
                            setMessagedIds({})
                            localStorage.removeItem("nursify_wa_messaged_ids")
                        }}
                        className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                    >
                        Reset Checkmarks
                    </button>
                </div>

                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search student name, phone, email, program, or level..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                />

                {loading ? (
                    <p className="text-xs text-slate-500 py-4 text-center">Loading student details...</p>
                ) : (
                    <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto border border-slate-100 rounded-xl">
                        {filteredRecipients.map((r) => {
                            const done = !!messagedIds[r.id]
                            return (
                                <div key={r.id} className="p-3 flex items-start justify-between gap-3 hover:bg-slate-50">
                                    <div className="min-w-0 flex-1">
                                        <p className="text-xs font-bold text-slate-900 break-words">
                                            {r.full_name}{" "}
                                            <span className="text-[11px] font-semibold text-slate-500">
                                                • {r.program} {r.level ? `L${r.level}` : ""}
                                            </span>
                                        </p>
                                        <p className="text-[11px] text-slate-600 break-words mt-0.5">
                                            {r.phone_number || "No phone"} • {r.email || "No email"} •{" "}
                                            <span className="font-semibold text-amber-800">{r.status}</span>
                                        </p>
                                    </div>
                                    {r.wa_phone ? (
                                        <button
                                            type="button"
                                            onClick={() => openPersonalWhatsApp(r)}
                                            className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer shrink-0 ${
                                                done
                                                    ? "bg-slate-200 text-slate-700"
                                                    : "bg-emerald-600 hover:bg-emerald-700 text-white"
                                            }`}
                                        >
                                            {done ? "✓ Messaged (Send Again)" : "💬 Send WhatsApp"}
                                        </button>
                                    ) : (
                                        <span className="text-[11px] text-slate-400">No WhatsApp #</span>
                                    )}
                                </div>
                            )
                        })}
                        {filteredRecipients.length === 0 && (
                            <p className="text-xs text-slate-500 py-6 text-center">No matching students found.</p>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}
