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

const DEFAULT_GROUP_MSG = `🩺 *NEW UPDATE ON NURSIFYGH — NOW EVEN BETTER (FREE TO USE!)* 🇬🇭

Hello Nursing & Midwifery students! We just upgraded *NursifyGH* with powerful ward & exam tools — and you can jump back in for *FREE*:

✅ *Free Practice & Quizzes:* Daily RGN/RM/RPN MCQs, Readiness Tracker & Study Streaks
🎙️ *Voice AI Oral Viva:* Practice N&MC panel questions with audio & mic answers
🗣️ *Ward Language Bridge:* Hospital *Twi, Ga, Ewe & Hausa* phrases + audio pronunciation
🩺 *Unfolding Ward Cases:* Real Ghanaian emergencies (*Eclampsia, DKA, PPH & Severe Malaria*)

Log in now & refresh your page: 👉 https://nursifygh.vercel.app`

const DEFAULT_PERSONAL_WA = `Hi {{first_name}} 👋, hope school and clinicals are going well!

Just a quick update — *NursifyGH now has a Free Version*, so you can still log in anytime to practice N&MC questions, use the *Ghanaian Ward Language Bridge (Twi/Ga/Ewe/Hausa)*, and try our new *Voice Oral Viva & Ward Cases*.

Come back and test the new features today: 👉 https://nursifygh.vercel.app
_(And whenever you want unlimited AI Tutor & full past questions, you can upgrade right inside the app!)_`

const DEFAULT_EMAIL_SUBJECT = "NursifyGH Update: Free Version + Voice Oral Viva & Ward Language Bridge 🩺"

const DEFAULT_EMAIL_BODY = `Hi {{first_name}},

Hope your studies and clinical rotations are going well!

We are excited to let you know that NursifyGH now includes a FREE version — so you can log back in anytime without paying to practice N&MC questions and explore our latest clinical upgrades:

1. Free Daily Practice & Readiness Tracker: Keep your RGN, RM, or RPN exam prep active every day.
2. Two-Way Voice AI Oral Viva: Practice N&MC panel questions with spoken audio and live microphone answers.
3. Ghanaian Ward Language Bridge (Twi, Ga, Ewe & Hausa): Hospital-accurate bedside phrases, patient symptom decoder, and audio pronunciation.
4. 4 Unfolding Ward Simulations: Manage Eclampsia, DKA, Primary PPH, and Paediatric Severe Malaria stage by stage.

Jump back in now: https://nursifygh.vercel.app
(And whenever you want unlimited AI Tutor & full past question banks, you can upgrade inside the app.)

Warm regards,
NursifyGH Team`

export default function AdminOutreachPanel() {
    const [audience, setAudience] = useState<"expired" | "trial_unpaid" | "all">("expired")
    const [recipients, setRecipients] = useState<OutreachRecipient[]>([])
    const [counts, setCounts] = useState({ total: 0, email: 0, whatsapp: 0 })
    const [loading, setLoading] = useState(false)
    const [search, setSearch] = useState("")

    const [groupMsg, setGroupMsg] = useState(DEFAULT_GROUP_MSG)
    const [copiedGroup, setCopiedGroup] = useState(false)

    const [personalWaTemplate, setPersonalWaTemplate] = useState(DEFAULT_PERSONAL_WA)
    const [messagedIds, setMessagedIds] = useState<Record<string, boolean>>(() => {
        try {
            return JSON.parse(localStorage.getItem("nursify_wa_messaged_ids") || "{}")
        } catch {
            return {}
        }
    })

    const [emailSubject, setEmailSubject] = useState(DEFAULT_EMAIL_SUBJECT)
    const [emailBody, setEmailBody] = useState(DEFAULT_EMAIL_BODY)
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
                setRecipients(res.data?.recipients || [])
                setCounts({
                    total: res.data?.total || 0,
                    email: res.data?.email_count || 0,
                    whatsapp: res.data?.whatsapp_count || 0,
                })
            })
            .catch(() => {
                if (!active) return
                setErrorMsg("Could not load outreach recipients. Ensure backend has deployed.")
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
                r.phone_number.includes(q) ||
                r.program.toLowerCase().includes(q)
        )
    }, [recipients, search])

    const copyGroupMessage = () => {
        navigator.clipboard?.writeText(groupMsg).catch(() => {})
        setCopiedGroup(true)
        setTimeout(() => setCopiedGroup(false), 2000)
    }

    const openPersonalWhatsApp = (r: OutreachRecipient) => {
        if (!r.wa_phone) return
        const text = personalWaTemplate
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
                message: emailBody,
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
        <div className="space-y-5">
            {/* Audience Bar */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-base font-bold text-slate-900">
                        Bulk Email &amp; 1-on-1 Personal WhatsApp Outreach
                    </h2>
                    <p className="text-xs text-slate-500 mt-0.5">
                        Target Group: <strong>{counts.total}</strong> students • <strong>{counts.email}</strong> Emails •{" "}
                        <strong>{counts.whatsapp}</strong> WhatsApp numbers
                    </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                    {[
                        { id: "expired", label: "Expired / Inactive" },
                        { id: "trial_unpaid", label: "Free / Unpaid Users" },
                        { id: "all", label: "All Students" },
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

            {/* 1. WhatsApp Group Broadcast Box */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                        1. WhatsApp Group Announcement (Free Version + New Features)
                    </h3>
                    <button
                        type="button"
                        onClick={copyGroupMessage}
                        className="rounded-xl bg-emerald-700 hover:bg-emerald-800 px-3.5 py-1.5 text-xs font-bold text-white cursor-pointer"
                    >
                        {copiedGroup ? "✓ Copied for WhatsApp Group!" : "Copy Group Message"}
                    </button>
                </div>
                <textarea
                    rows={6}
                    value={groupMsg}
                    onChange={(e) => setGroupMsg(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
                />
            </div>

            {/* 2. Bulk Email Blaster */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="text-sm font-bold text-slate-900">
                        2. Bulk Personalized Email ({counts.email} Recipients)
                    </h3>
                    <span className="text-[11px] text-slate-500">
                        Use <code>{"{{first_name}}"}</code> to personalize each email automatically
                    </span>
                </div>
                <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="Email Subject..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none"
                />
                <textarea
                    rows={6}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
                />
                <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div className="flex items-center gap-2">
                        <input
                            type="email"
                            value={testEmail}
                            onChange={(e) => setTestEmail(e.target.value)}
                            placeholder="Your email for test..."
                            className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs text-slate-900"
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
                    <button
                        type="button"
                        disabled={sendingEmail || counts.email === 0}
                        onClick={() => sendBulkEmail(false)}
                        className="rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 px-4 py-2 text-xs font-bold text-white cursor-pointer"
                    >
                        {sendingEmail ? "Queueing Emails..." : `Send Bulk Email to All ${counts.email} Users`}
                    </button>
                </div>
            </div>

            {/* 3. Personal 1-on-1 WhatsApp Queue */}
            <div className="bg-white rounded-2xl border border-slate-200 p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-bold text-slate-900">
                            3. Personal 1-on-1 WhatsApp Sender ({counts.whatsapp} Students with Phone Numbers)
                        </h3>
                        <p className="text-[11px] text-slate-500">
                            Tap <strong>Send WhatsApp</strong> next to each student to open a pre-filled personal chat and track who you have messaged.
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

                <textarea
                    rows={4}
                    value={personalWaTemplate}
                    onChange={(e) => setPersonalWaTemplate(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800 focus:border-teal-600 focus:outline-none"
                />

                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Filter students by name, phone number, email, or program (RGN/RM/RPN)..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                />

                {loading ? (
                    <p className="text-xs text-slate-500 py-4 text-center">Loading students...</p>
                ) : (
                    <div className="divide-y divide-slate-100 max-h-[420px] overflow-y-auto border border-slate-100 rounded-xl">
                        {filteredRecipients.map((r) => {
                            const done = !!messagedIds[r.id]
                            return (
                                <div key={r.id} className="p-3 flex flex-wrap items-center justify-between gap-2 hover:bg-slate-50">
                                    <div>
                                        <p className="text-xs font-bold text-slate-900">
                                            {r.full_name}{" "}
                                            <span className="text-[11px] font-semibold text-slate-500">
                                                • {r.program} {r.level ? `L${r.level}` : ""}
                                            </span>
                                        </p>
                                        <p className="text-[11px] text-slate-500">
                                            {r.phone_number || "No phone"} • {r.email} •{" "}
                                            <span className="font-semibold text-amber-800">{r.status}</span>
                                        </p>
                                    </div>
                                    {r.wa_phone ? (
                                        <button
                                            type="button"
                                            onClick={() => openPersonalWhatsApp(r)}
                                            className={`rounded-xl px-3 py-1.5 text-xs font-bold cursor-pointer ${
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
