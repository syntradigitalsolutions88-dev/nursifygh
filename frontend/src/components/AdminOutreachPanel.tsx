import { useCallback, useEffect, useMemo, useState } from "react"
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
    institution?: string
    status: string
}

interface CachedAudiencePayload {
    total: number
    email_count: number
    whatsapp_count: number
    recipients: OutreachRecipient[]
    cachedAt: number
}

const PRESET_DRAFTS: { id: string; label: string; subject: string; body: string }[] = [
    {
        id: "free_upgrade",
        label: "Free Version + New Tools",
        subject: "NursifyGH Now Has a FREE Version + Voice Oral Viva & Ward Languages 🩺",
        body: `Hi {{first_name}} 👋, hope school and clinicals are going well!

NursifyGH now has a FREE version — log in anytime to practice N&MC questions and use our new tools:
- Free Daily MCQs, Readiness & Study Streaks
- Voice AI Oral Viva (listen & speak answers)
- Ward Language Bridge (Twi, Ga, Ewe & Hausa + audio)
- Unfolding Ward Cases (Eclampsia, DKA, PPH & Malaria)

Come back and try it free: https://nursifygh.vercel.app`,
    },
    {
        id: "expired_comeback",
        label: "Come Back & Practice Free",
        subject: "We Miss You on NursifyGH — Come Back & Practice Free 🩺",
        body: `Hi {{first_name}} 👋, quick check-in on your N&MC prep and ward rotations!

Even if your pass expired, you can still log in on NursifyGH for FREE to practice questions, try Voice Oral Viva, and use the Twi/Ga/Ewe/Hausa Ward Language Bridge.

Jump back in here: https://nursifygh.vercel.app`,
    },
    {
        id: "ward_exam_push",
        label: "Short Exam & Ward Push",
        subject: "Quick N&MC & Ward Study Boost on NursifyGH 🩺",
        body: `Hi {{first_name}} 👋, stay sharp for exams and ward duties!

Log in to NursifyGH today (Free access available) for quick N&MC drills, Ghanaian ward phrases (Twi/Ga/Ewe/Hausa), and step-by-step ward cases: https://nursifygh.vercel.app`,
    },
    {
        id: "short_wa_ping",
        label: "Ultra-Short WhatsApp Ping",
        subject: "NursifyGH Free Access is Active for You 🩺",
        body: `Hi {{first_name}} 👋! Quick reminder that NursifyGH now has a FREE version with daily N&MC quizzes, Voice Oral Viva & Twi/Ga/Ewe/Hausa Ward Phrases. Log in anytime: https://nursifygh.vercel.app`,
    },
]

const DEFAULT_GROUP_MSG = `🩺 *NURSIFYGH UPDATE — NOW FREE TO USE + NEW CLINICAL TOOLS!* 🇬🇭

Hello Nursing & Midwifery students! Log in to *NursifyGH* for *FREE* and explore our latest upgrades:

✅ *Free Practice & Quizzes:* Daily RGN/RM/RPN MCQs, Readiness & Streaks
🎙️ *Voice AI Oral Viva:* Audio panel questions & voice answers
🗣️ *Ward Language Bridge:* Hospital *Twi, Ga, Ewe & Hausa* + pronunciation
🩺 *Unfolding Ward Cases:* *Eclampsia, DKA, PPH & Severe Malaria*

Open now & refresh: 👉 https://nursifygh.vercel.app`

function readCachedAudience(aud: string): CachedAudiencePayload | null {
    try {
        const raw = localStorage.getItem(`nursify_outreach_cache_v2_${aud}`)
        if (!raw) return null
        return JSON.parse(raw) as CachedAudiencePayload
    } catch {
        return null
    }
}

export default function AdminOutreachPanel() {
    const [audience, setAudience] = useState<"expired" | "trial_unpaid" | "all">("all")
    const initialCache = readCachedAudience("all")

    const [recipients, setRecipients] = useState<OutreachRecipient[]>(initialCache?.recipients || [])
    const [counts, setCounts] = useState({
        total: initialCache?.total ?? 0,
        email: initialCache?.email_count ?? 0,
        whatsapp: initialCache?.whatsapp_count ?? 0,
    })
    const [loading, setLoading] = useState(!initialCache)
    const [refreshing, setRefreshing] = useState(false)
    const [search, setSearch] = useState("")
    const [unmessagedOnly, setUnmessagedOnly] = useState(false)

    const [groupMsg, setGroupMsg] = useState(DEFAULT_GROUP_MSG)
    const [copiedGroup, setCopiedGroup] = useState(false)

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

    const fetchRecipients = useCallback(async (aud: "expired" | "trial_unpaid" | "all", forceRefresh = false) => {
        const cached = !forceRefresh ? readCachedAudience(aud) : null
        if (cached && cached.recipients.length > 0) {
            setRecipients(cached.recipients)
            setCounts({
                total: cached.total,
                email: cached.email_count,
                whatsapp: cached.whatsapp_count,
            })
            setLoading(false)
            setRefreshing(true)
        } else if (forceRefresh) {
            setRefreshing(true)
        } else {
            setLoading(true)
        }
        setErrorMsg("")

        try {
            const res = await api.get("/accounts/admin/outreach/recipients/", {
                params: { audience: aud, ...(forceRefresh ? { refresh: "1" } : {}) },
            })
            const list: OutreachRecipient[] = res.data?.recipients || []
            const nextCounts = {
                total: res.data?.total ?? list.length,
                email: res.data?.email_count ?? list.filter((x) => x.email).length,
                whatsapp: res.data?.whatsapp_count ?? list.filter((x) => x.wa_phone).length,
            }
            setRecipients(list)
            setCounts(nextCounts)
            try {
                localStorage.setItem(
                    `nursify_outreach_cache_v2_${aud}`,
                    JSON.stringify({
                        total: nextCounts.total,
                        email_count: nextCounts.email,
                        whatsapp_count: nextCounts.whatsapp,
                        recipients: list,
                        cachedAt: Date.now(),
                    })
                )
            } catch {}
        } catch {
            if (!cached) {
                setErrorMsg("Could not load recipients list. Tap Refresh ↻ to retry.")
            }
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }, [])

    useEffect(() => {
        try {
            const handoff = localStorage.getItem("nursify_outreach_ai_handoff")
            if (handoff && handoff.trim()) {
                setSharedMessage(handoff.trim())
                localStorage.removeItem("nursify_outreach_ai_handoff")
                setAppliedBanner("Loaded AI reply into Outreach composer!")
            }
        } catch {}
    }, [])

    useEffect(() => {
        fetchRecipients(audience, false)
    }, [audience, fetchRecipients])

    const filteredRecipients = useMemo(() => {
        const q = search.trim().toLowerCase()
        return recipients.filter((r) => {
            if (unmessagedOnly && messagedIds[r.id]) return false
            if (!q) return true
            return (
                r.full_name.toLowerCase().includes(q) ||
                r.email.toLowerCase().includes(q) ||
                r.phone_number.toLowerCase().includes(q) ||
                r.program.toLowerCase().includes(q) ||
                (r.institution || "").toLowerCase().includes(q) ||
                String(r.level).toLowerCase().includes(q)
            )
        })
    }, [recipients, search, unmessagedOnly, messagedIds])

    const nextUnmessagedWhatsApp = useMemo(() => {
        return filteredRecipients.find((r) => Boolean(r.wa_phone) && !messagedIds[r.id]) || null
    }, [filteredRecipients, messagedIds])

    const messagedCount = useMemo(() => {
        return recipients.filter((r) => Boolean(messagedIds[r.id])).length
    }, [recipients, messagedIds])

    const previewStudent = nextUnmessagedWhatsApp || filteredRecipients[0] || null
    const livePreviewText = useMemo(() => {
        const fname = previewStudent?.first_name || "Abena"
        return sharedMessage
            .replace(/\{\{first_name\}\}/g, fname)
            .replace(/\[First Name\]/g, fname)
    }, [sharedMessage, previewStudent])

    const applyMessageToAllMembers = () => {
        const trimmed = sharedMessage.trim()
        if (!trimmed) return
        setAppliedBanner(
            `Ready for all ${recipients.length} members (${counts.whatsapp} WhatsApp • ${counts.email} Email).`
        )
        setTimeout(() => setAppliedBanner(""), 4500)
    }

    const generateAiMessage = async (customDirective?: string) => {
        if (generatingAi) return
        setGeneratingAi(true)
        setErrorMsg("")
        const customNote = (customDirective ?? aiTopic).trim()
        try {
            const res = await api.post("/accounts/admin/generate-broadcast/", {
                topic: customNote
                    ? `Write a friendly, concise, motivating message for Ghanaian nursing/midwifery students about: ${customNote}. Mention NursifyGH now has a FREE version plus Voice AI Oral Viva, Ward Language Bridge (Twi/Ga/Ewe/Hausa), and Unfolding Ward Cases. Include {{first_name}} and https://nursifygh.vercel.app.`
                    : `Write a friendly, concise, motivating message inviting nursing/midwifery students back to NursifyGH. Mention it now has a FREE version plus Voice AI Oral Viva, Ward Language Bridge (Twi/Ga/Ewe/Hausa), and Unfolding Ward Cases. Include {{first_name}} and https://nursifygh.vercel.app.`,
            })
            const draft =
                res.data?.message ||
                res.data?.body ||
                res.data?.text ||
                res.data?.content ||
                ""
            const subj = res.data?.subject || res.data?.title || ""
            if (draft && typeof draft === "string" && draft.trim().length > 15) {
                setSharedMessage(draft.trim())
                if (subj && typeof subj === "string" && subj.trim().length > 4) {
                    setEmailSubject(subj.trim())
                } else if (customNote) {
                    setEmailSubject(`NursifyGH Update: ${customNote.slice(0, 60)} 🩺`)
                }
                setAppliedBanner("AI draft generated and loaded into the composer!")
            } else {
                setSharedMessage(PRESET_DRAFTS[0].body)
                setEmailSubject(PRESET_DRAFTS[0].subject)
                setAppliedBanner("Loaded Free Version + New Clinical Tools draft!")
            }
        } catch {
            const fallback = customNote
                ? `Hi {{first_name}} 👋, quick update on ${customNote}!

NursifyGH now has a FREE version plus Voice AI Oral Viva, Ward Language Bridge (Twi/Ga/Ewe/Hausa), and Unfolding Ward Cases.

Log in free here: https://nursifygh.vercel.app`
                : PRESET_DRAFTS[0].body
            setSharedMessage(fallback)
            if (customNote) {
                setEmailSubject(`NursifyGH Update: ${customNote.slice(0, 60)} 🩺`)
            }
            setAppliedBanner("AI draft loaded into the composer!")
        } finally {
            setGeneratingAi(false)
            setTimeout(() => setAppliedBanner(""), 4000)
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
        } catch (err: unknown) {
            const msg =
                (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
                "Failed to send bulk email."
            setErrorMsg(msg)
        } finally {
            setSendingEmail(false)
        }
    }

    return (
        <div className="space-y-4">
            {/* Audience & Fast Refresh Header */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                        <h2 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                            All-Member Outreach (AI + Manual, Bulk Email &amp; 1-on-1 WhatsApp)
                        </h2>
                        <p className="text-xs text-slate-600 mt-0.5">
                            <strong>{counts.total}</strong> students • <strong>{counts.email}</strong> Emails •{" "}
                            <strong>{counts.whatsapp}</strong> WhatsApp •{" "}
                            <strong className="text-emerald-700">{messagedCount}</strong> messaged
                        </p>
                    </div>
                    <button
                        type="button"
                        disabled={refreshing || loading}
                        onClick={() => fetchRecipients(audience, true)}
                        className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer shrink-0"
                    >
                        {refreshing ? "Syncing..." : "Refresh ↻"}
                    </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                    {[
                        { id: "all", label: "All Students" },
                        { id: "expired", label: "Expired / Free" },
                        { id: "trial_unpaid", label: "Unpaid Only" },
                    ].map((opt) => (
                        <button
                            key={opt.id}
                            type="button"
                            onClick={() => setAudience(opt.id as "expired" | "trial_unpaid" | "all")}
                            className={`rounded-xl px-2.5 py-2 text-xs font-bold text-center cursor-pointer transition-colors ${
                                audience === opt.id
                                    ? "bg-teal-700 text-white shadow-xs"
                                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            {feedbackMsg && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900">
                    {feedbackMsg}
                </div>
            )}
            {errorMsg && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-900">
                    {errorMsg}
                </div>
            )}
            {appliedBanner && (
                <div className="rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs font-semibold text-teal-900">
                    {appliedBanner}
                </div>
            )}

            {/* 1. Unified AI + Manual Message Composer */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 space-y-3">
                <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                        1. AI + Manual Message Composer
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                        Type your own message or tap an AI button below. <code>{"{{first_name}}"}</code> personalizes automatically for every student.
                    </p>
                </div>

                {/* Preset Templates */}
                <div className="flex flex-wrap gap-1.5">
                    {PRESET_DRAFTS.map((d) => (
                        <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                                setSharedMessage(d.body)
                                setEmailSubject(d.subject)
                                setAppliedBanner(`Loaded "${d.label}" template.`)
                                setTimeout(() => setAppliedBanner(""), 3000)
                            }}
                            className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-2.5 py-1.5 text-[11px] font-bold text-slate-800 cursor-pointer"
                        >
                            {d.label}
                        </button>
                    ))}
                </div>

                {/* AI Prompt & Quick Tone Chips */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/70 p-2.5 space-y-2">
                    <div className="flex flex-col sm:flex-row gap-2">
                        <input
                            type="text"
                            value={aiTopic}
                            onChange={(e) => setAiTopic(e.target.value)}
                            placeholder="Tell AI what to write (e.g., Free version, Oral Viva, Ward Languages)..."
                            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                        />
                        <button
                            type="button"
                            disabled={generatingAi}
                            onClick={() => generateAiMessage()}
                            className="w-full sm:w-auto rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-white cursor-pointer shrink-0"
                        >
                            {generatingAi ? "AI Drafting..." : "✨ Draft with AI"}
                        </button>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                        <button
                            type="button"
                            disabled={generatingAi}
                            onClick={() => generateAiMessage("Make it ultra-short (3 lines max) for fast WhatsApp reading")}
                            className="rounded-lg bg-white border border-slate-200 hover:bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700 cursor-pointer"
                        >
                            ⚡ Make Shorter
                        </button>
                        <button
                            type="button"
                            disabled={generatingAi}
                            onClick={() => generateAiMessage("NursifyGH now has a FREE version + Voice Oral Viva & Ward Language Bridge")}
                            className="rounded-lg bg-white border border-slate-200 hover:bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700 cursor-pointer"
                        >
                            🆓 Free Version + New Tools
                        </button>
                        <button
                            type="button"
                            disabled={generatingAi}
                            onClick={() => generateAiMessage("Upcoming N&MC exams & ward clinical confidence")}
                            className="rounded-lg bg-white border border-slate-200 hover:bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700 cursor-pointer"
                        >
                            🎓 Exam &amp; Ward Push
                        </button>
                    </div>
                </div>

                <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="Email Subject Line..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none"
                />

                <textarea
                    rows={5}
                    value={sharedMessage}
                    onChange={(e) => setSharedMessage(e.target.value)}
                    placeholder="Type your message manually here or click an AI draft above..."
                    className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 leading-relaxed focus:border-teal-600 focus:outline-none"
                />

                {/* Live Student First-Name Preview */}
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-2.5">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 mb-1">
                        Live Preview ({previewStudent ? previewStudent.full_name : "Sample Student"})
                    </div>
                    <p className="text-[11px] text-slate-700 whitespace-pre-line leading-relaxed">
                        {livePreviewText}
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
                    <button
                        type="button"
                        onClick={applyMessageToAllMembers}
                        className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                    >
                        ✓ Apply to All {recipients.length} Members
                    </button>

                    <button
                        type="button"
                        disabled={sendingEmail || counts.email === 0}
                        onClick={() => sendBulkEmail(false)}
                        className="w-full rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                    >
                        {sendingEmail ? "Queueing Emails..." : `Send Bulk Email (${counts.email})`}
                    </button>
                </div>

                {/* Test Email Row */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-slate-100">
                    <input
                        type="email"
                        value={testEmail}
                        onChange={(e) => setTestEmail(e.target.value)}
                        placeholder="Your email for quick test..."
                        className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                    />
                    <button
                        type="button"
                        disabled={sendingEmail || !testEmail.trim()}
                        onClick={() => sendBulkEmail(true)}
                        className="w-full sm:w-auto rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-50 px-3.5 py-2 text-xs font-bold text-slate-800 cursor-pointer shrink-0"
                    >
                        Send Test Email
                    </button>
                </div>
            </div>

            {/* 2. WhatsApp Group Broadcast Box */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-extrabold text-slate-900">
                        2. WhatsApp Group Broadcast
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
                    className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 leading-relaxed focus:border-teal-600 focus:outline-none"
                />
            </div>

            {/* 3. Mobile-Friendly Personal 1-on-1 WhatsApp Queue */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-900">
                            3. Personal 1-on-1 WhatsApp ({filteredRecipients.length} Shown)
                        </h3>
                        <p className="text-[11px] text-slate-500">
                            Tap any student to open WhatsApp with their personalized message pre-filled.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => setUnmessagedOnly((v) => !v)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                                unmessagedOnly
                                    ? "bg-teal-700 text-white border-teal-700"
                                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                            }`}
                        >
                            {unmessagedOnly ? "Unmessaged Only ✓" : "Hide Messaged"}
                        </button>
                        {messagedCount > 0 && (
                            <button
                                type="button"
                                onClick={() => {
                                    setMessagedIds({})
                                    localStorage.removeItem("nursify_wa_messaged_ids")
                                }}
                                className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                                Reset ({messagedCount})
                            </button>
                        )}
                    </div>
                </div>

                {/* Fast 1-Tap Next Unmessaged WhatsApp Bar */}
                {nextUnmessagedWhatsApp && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="min-w-0">
                            <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                                Up Next in Queue
                            </div>
                            <div className="text-xs font-bold text-slate-900 truncate">
                                {nextUnmessagedWhatsApp.full_name} ({nextUnmessagedWhatsApp.program}{" "}
                                {nextUnmessagedWhatsApp.level ? `L${nextUnmessagedWhatsApp.level}` : ""})
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => openPersonalWhatsApp(nextUnmessagedWhatsApp)}
                            className="w-full sm:w-auto rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white cursor-pointer shrink-0"
                        >
                            ⚡ WhatsApp {nextUnmessagedWhatsApp.first_name} Next →
                        </button>
                    </div>
                )}

                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search student name, phone, email, school, program, or level..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                />

                {loading && recipients.length === 0 ? (
                    <div className="space-y-2 py-2">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100 max-h-[480px] overflow-y-auto border border-slate-200/80 rounded-xl">
                        {filteredRecipients.map((r) => {
                            const done = !!messagedIds[r.id]
                            return (
                                <div
                                    key={r.id}
                                    className="p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 hover:bg-slate-50"
                                >
                                    <div className="min-w-0 flex-1 space-y-1">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <span className="text-xs font-extrabold text-slate-900">
                                                {r.full_name}
                                            </span>
                                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                                                {r.program} {r.level ? `L${r.level}` : ""}
                                            </span>
                                            <span
                                                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                                    r.status === "Active"
                                                        ? "bg-emerald-100 text-emerald-800"
                                                        : "bg-amber-100 text-amber-800"
                                                }`}
                                            >
                                                {r.status}
                                            </span>
                                        </div>
                                        <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                            <span className="font-semibold text-slate-800">
                                                {r.phone_number || "No phone"}
                                            </span>
                                            {r.email && <span className="break-all text-slate-500">• {r.email}</span>}
                                        </div>
                                    </div>
                                    {r.wa_phone ? (
                                        <button
                                            type="button"
                                            onClick={() => openPersonalWhatsApp(r)}
                                            className={`w-full sm:w-auto rounded-xl px-3.5 py-2 text-xs font-extrabold cursor-pointer shrink-0 text-center ${
                                                done
                                                    ? "bg-slate-200 text-slate-700"
                                                    : "bg-emerald-600 hover:bg-emerald-700 text-white"
                                            }`}
                                        >
                                            {done ? "✓ Messaged (Send Again)" : `💬 WhatsApp ${r.first_name}`}
                                        </button>
                                    ) : (
                                        <span className="text-[11px] font-medium text-slate-400 shrink-0">
                                            No WhatsApp #
                                        </span>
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
