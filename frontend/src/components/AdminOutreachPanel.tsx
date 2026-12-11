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

interface FeatureDraftPreset {
    id: string
    pill: string
    aiDirective: string
    subject: string
    body: string
    groupPost: string
}

const FEATURE_PRESETS: FeatureDraftPreset[] = [
    {
        id: "all_super_features",
        pill: "🚀 All NursifyGH Features",
        aiDirective: "Full showcase of NursifyGH's Free Version plus Voice AI Oral Viva, Ward Language Bridge (Twi/Ga/Ewe/Hausa), Unfolding Ward Cases, Snap-to-Study-Pack, AI Nursing Tutor, Cohort Leaderboard & Vibe Study Hub",
        subject: "NursifyGH Now Has a FREE Version + Voice Oral Viva, Ward Languages & Study Packs 🩺",
        body: `Hi {{first_name}} 👋, hope classes and ward rotations are going great!

NursifyGH now has a FREE version — log in anytime to practice N&MC questions and explore our newest clinical & study tools:
- Free Daily Practice: RGN, RM, RPN, CHN & NAC/NAP MCQs + Readiness Score
- Voice AI Oral Viva: Audio panel questions & spoken answer grading
- Ward Language Bridge: Hospital Twi, Ga, Ewe & Hausa + audio pronunciation
- Unfolding Ward Cases: Eclampsia, DKA, PPH & Severe Malaria simulations
- Snap-to-Study-Pack: Turn lecture slides/PDFs into notes, PPTX & MCQs
- Cohort Leaderboard & Vibe Study Hub: Live quiz battles & peer study lounge

Log in free right now: https://nursifygh.vercel.app`,
        groupPost: `🩺 *NURSIFYGH UPDATE — NOW FREE TO USE + NEW CLINICAL & STUDY TOOLS!* 🇬🇭

Hello Nursing & Midwifery students! Log in to *NursifyGH* for *FREE* and explore our latest upgrades:

✅ *Free Daily Practice:* RGN, RM, RPN, CHN & NAC/NAP MCQs + Readiness
🎙️ *Voice AI Oral Viva:* Audio panel questions & spoken answer feedback
🗣️ *Ward Language Bridge:* Hospital *Twi, Ga, Ewe & Hausa* + pronunciation
🩺 *Unfolding Ward Cases:* *Eclampsia, DKA, PPH & Severe Malaria*
📸 *Snap-to-Study-Pack:* Lecture slides & PDFs → Notes, Slides & MCQs
🔥 *Cohort Leaderboard & Vibe Hub:* Inter-school quiz battles & study lounge

Open now & refresh: 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "oral_viva_ward_lang",
        pill: "🎙️ Oral Viva & Ward Languages",
        aiDirective: "Voice AI Oral Viva examiner and Ward Language Bridge (Twi, Ga, Ewe & Hausa with audio pronunciation) for clinical confidence",
        subject: "Practice Oral Viva by Voice & Speak Ward Twi/Ga/Ewe/Hausa on NursifyGH 🎙️🗣️",
        body: `Hi {{first_name}} 👋, getting ready for ward rotations or practical exams?

Try two new clinical tools on NursifyGH (Free access available):
🎙️ Voice AI Oral Viva — listen to examiner questions and answer by voice with instant clinical scoring.
🗣️ Ward Language Bridge — communicate confidently with patients in Twi, Ga, Ewe & Hausa with clear phonetic & audio guides.

Try both free today: https://nursifygh.vercel.app`,
        groupPost: `🎙️🗣️ *NEW ON NURSIFYGH: VOICE AI ORAL VIVA & WARD LANGUAGE BRIDGE!* 🇬🇭

Build real confidence before your next ward round or practical viva:
🎙️ *Voice AI Oral Viva:* Hear clinical panel questions aloud & speak your answers for instant grading.
🗣️ *Ward Language Bridge:* Essential hospital & bedside phrases in *Twi, Ga, Ewe & Hausa* with pronunciation audio.

Log in free & try them now: 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "snap_study_pack",
        pill: "📸 Snap-to-Study-Pack",
        aiDirective: "Snap-to-Study-Pack converting lecture slides, handouts, and PDFs into revision notes, 16:9 PowerPoint slides, and N&MC MCQs",
        subject: "Turn Any Lecture Slide or PDF into Study Notes, Slides & MCQs 📸",
        body: `Hi {{first_name}} 👋, drowning in lecture handouts or PDFs?

Use Snap-to-Study-Pack on NursifyGH — snap a photo or upload any PDF/slide deck and AI instantly builds:
- Clean, exam-focused clinical summary notes
- Downloadable 16:9 PowerPoint slides (.pptx)
- 15 to 40 N&MC-style practice MCQs with rationales

Try it free now: https://nursifygh.vercel.app/study-pack`,
        groupPost: `📸 *SNAP-TO-STUDY-PACK ON NURSIFYGH — TURN HANDOUTS INTO NOTES, SLIDES & MCQs!*

Upload any lecture PDF, DOCX, PPTX, or handout photo and get:
✅ Structured clinical study notes
✅ Downloadable 16:9 PowerPoint slides (.pptx)
✅ 15–40 N&MC practice MCQs with rationales

Try it now: 👉 https://nursifygh.vercel.app/study-pack`,
    },
    {
        id: "unfolding_cases_osce",
        pill: "🩺 Ward Cases & OSCE",
        aiDirective: "Unfolding Ward Cases (Eclampsia, DKA, PPH, Severe Malaria) plus 10-minute OSCE checklists, NANDA Care Plans & Drug Dosage Calculators",
        subject: "Master Eclampsia, DKA, PPH & OSCE Stations Step-by-Step 🩺",
        body: `Hi {{first_name}} 👋, sharpen your clinical judgment on NursifyGH!

Manage deteriorating patients stage-by-stage with our Unfolding Ward Cases (Eclampsia, DKA, Postpartum Haemorrhage & Severe Malaria), plus 10-minute OSCE checklists, NANDA-I Care Plans, and Ghana STG Drug Calculators.

Practice free today: https://nursifygh.vercel.app/cases`,
        groupPost: `🩺 *UNFOLDING WARD CASES & OSCE TOOLKIT ON NURSIFYGH!*

Practice managing real deteriorating ward emergencies step-by-step:
🚨 *Eclampsia (MgSO4 Protocol)*
🚨 *Postpartum Haemorrhage (PPH)*
🚨 *Diabetic Ketoacidosis (DKA) & Severe Malaria*
📋 Plus *10-Min OSCE Checklists, NANDA Care Plans & Drug Calculators*

Start practicing: 👉 https://nursifygh.vercel.app/cases`,
    },
    {
        id: "cohort_vibe_hub",
        pill: "🔥 Cohort Blitz & Vibe Hub",
        aiDirective: "Cohort Leaderboard, Friday Inter-School Blitz quiz battles, and Vibe Study Hub peer community",
        subject: "Represent Your College on the Cohort Leaderboard & Vibe Study Hub 🔥",
        body: `Hi {{first_name}} 👋, see how your college ranks across Ghana on NursifyGH!

Jump into the Cohort Leaderboard & Blitz Arena for fast 15-question clinical sprints, or connect with fellow nursing & midwifery students inside the Vibe Study Hub.

Join the cohort now: https://nursifygh.vercel.app/leaderboard`,
        groupPost: `🔥💬 *COHORT LEADERBOARD, BLITZ BATTLES & VIBE STUDY HUB!*

Represent your Nursing & Midwifery college across Ghana:
🏆 *Cohort Leaderboard:* Climb the national & school rankings
⚡ *15-Q Clinical Blitz:* Fast N&MC drills with rationales
💬 *Vibe Study Hub:* Study discussions & peer support

Jump in now: 👉 https://nursifygh.vercel.app/leaderboard`,
    },
    {
        id: "short_wa_ping",
        pill: "⚡ Short WhatsApp Ping",
        aiDirective: "Ultra-short 3-line friendly WhatsApp check-in reminding the student that NursifyGH is free to use with new AI & clinical tools",
        subject: "NursifyGH Free Access is Active for You 🩺",
        body: `Hi {{first_name}} 👋! Quick reminder that NursifyGH now has a FREE version with daily N&MC quizzes, Voice Oral Viva, Snap-to-Study-Pack & Twi/Ga/Ewe/Hausa Ward Phrases. Log in anytime: https://nursifygh.vercel.app`,
        groupPost: `🩺 *Quick Reminder:* NursifyGH now has a *FREE version* with daily N&MC quizzes, Voice Oral Viva, Snap-to-Study-Pack & Ward Languages! Log in free: 👉 https://nursifygh.vercel.app`,
    },
]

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

    const [groupMsg, setGroupMsg] = useState(FEATURE_PRESETS[0].groupPost)
    const [copiedGroup, setCopiedGroup] = useState(false)

    const [sharedMessage, setSharedMessage] = useState(FEATURE_PRESETS[0].body)
    const [emailSubject, setEmailSubject] = useState(FEATURE_PRESETS[0].subject)
    const [aiTopic, setAiTopic] = useState("")
    const [aiChannel, setAiChannel] = useState<"whatsapp" | "group" | "email">("whatsapp")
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

    const generateAiMessage = async (customDirective?: string, presetFallback?: FeatureDraftPreset) => {
        if (generatingAi) return
        setGeneratingAi(true)
        setErrorMsg("")
        const customNote = (customDirective ?? aiTopic).trim()
        try {
            const res = await api.post("/accounts/admin/generate-broadcast/", {
                mode: "outreach",
                channel: aiChannel,
                topic: customNote || FEATURE_PRESETS[0].aiDirective,
            })
            const draft =
                res.data?.message ||
                res.data?.body ||
                res.data?.text ||
                res.data?.content ||
                ""
            const subj = res.data?.subject || res.data?.title || ""
            const grp = res.data?.group_post || ""

            if (draft && typeof draft === "string" && draft.trim().length > 15) {
                setSharedMessage(draft.trim())
                if (subj && typeof subj === "string" && subj.trim().length > 4) {
                    setEmailSubject(subj.trim())
                }
                if (grp && typeof grp === "string" && grp.trim().length > 15) {
                    setGroupMsg(grp.trim())
                }
                setAppliedBanner("AI drafted both 1-on-1 message & WhatsApp Group post!")
            } else if (presetFallback) {
                setSharedMessage(presetFallback.body)
                setEmailSubject(presetFallback.subject)
                setGroupMsg(presetFallback.groupPost)
                setAppliedBanner(`Loaded "${presetFallback.pill}" into 1-on-1 & Group composers!`)
            } else {
                setSharedMessage(FEATURE_PRESETS[0].body)
                setEmailSubject(FEATURE_PRESETS[0].subject)
                setGroupMsg(FEATURE_PRESETS[0].groupPost)
                setAppliedBanner("Loaded full NursifyGH Super-Features message!")
            }
        } catch {
            if (presetFallback) {
                setSharedMessage(presetFallback.body)
                setEmailSubject(presetFallback.subject)
                setGroupMsg(presetFallback.groupPost)
                setAppliedBanner(`Loaded "${presetFallback.pill}" into 1-on-1 & Group composers!`)
            } else if (customNote) {
                setSharedMessage(
                    `Hi {{first_name}} 👋, quick update on ${customNote}!

NursifyGH now has a FREE version plus Voice AI Oral Viva, Ward Language Bridge (Twi/Ga/Ewe/Hausa), Unfolding Ward Cases, Snap-to-Study-Pack & Cohort Blitz.

Log in free here: https://nursifygh.vercel.app`
                )
                setEmailSubject(`NursifyGH Update: ${customNote.slice(0, 58)} 🩺`)
                setAppliedBanner("AI draft loaded into composer!")
            } else {
                setSharedMessage(FEATURE_PRESETS[0].body)
                setEmailSubject(FEATURE_PRESETS[0].subject)
                setGroupMsg(FEATURE_PRESETS[0].groupPost)
                setAppliedBanner("Loaded full NursifyGH Super-Features message!")
            }
        } finally {
            setGeneratingAi(false)
            setTimeout(() => setAppliedBanner(""), 4200)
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
                            All-Member Outreach (Super AI Writer, Bulk Email &amp; 1-on-1 WhatsApp)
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

            {/* 1. Unified Super AI + Manual Message Composer */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 space-y-3">
                <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                        1. Super AI + Manual Message Composer (All NursifyGH Features)
                    </h3>
                    <p className="text-[11px] text-slate-500 mt-0.5">
                        Tap any feature below to load or let AI write tailored messages for 1-on-1 WhatsApp, Group Broadcast &amp; Email.
                    </p>
                </div>

                {/* One-Tap Feature Focus Pills */}
                <div className="flex flex-wrap gap-1.5">
                    {FEATURE_PRESETS.map((d) => (
                        <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                                setSharedMessage(d.body)
                                setEmailSubject(d.subject)
                                setGroupMsg(d.groupPost)
                                setAppliedBanner(`Loaded "${d.pill}" into 1-on-1 & Group composers.`)
                                setTimeout(() => setAppliedBanner(""), 3200)
                            }}
                            className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-300 px-2.5 py-1.5 text-[11px] font-bold text-slate-800 cursor-pointer transition-colors"
                        >
                            {d.pill}
                        </button>
                    ))}
                </div>

                {/* AI Prompt & Channel/Tone Controls */}
                <div className="rounded-xl border border-slate-200 bg-slate-50/80 p-2.5 space-y-2">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                            AI Style:
                        </span>
                        {(
                            [
                                { id: "whatsapp", label: "💬 WhatsApp DM" },
                                { id: "group", label: "📢 Group Blast" },
                                { id: "email", label: "✉️ Email Campaign" },
                            ] as const
                        ).map((ch) => (
                            <button
                                key={ch.id}
                                type="button"
                                onClick={() => setAiChannel(ch.id)}
                                className={`rounded-lg px-2 py-1 text-[10px] font-bold cursor-pointer ${
                                    aiChannel === ch.id
                                        ? "bg-teal-700 text-white"
                                        : "bg-white border border-slate-200 text-slate-700"
                                }`}
                            >
                                {ch.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                        <input
                            type="text"
                            value={aiTopic}
                            onChange={(e) => setAiTopic(e.target.value)}
                            placeholder="Ask AI to write about any feature, exam prep, school, or offer..."
                            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                        />
                        <button
                            type="button"
                            disabled={generatingAi}
                            onClick={() => generateAiMessage()}
                            className="w-full sm:w-auto rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-white cursor-pointer shrink-0"
                        >
                            {generatingAi ? "AI Writing..." : "✨ Draft with AI"}
                        </button>
                    </div>

                    <div className="flex flex-wrap gap-1.5">
                        <button
                            type="button"
                            disabled={generatingAi}
                            onClick={() =>
                                generateAiMessage(
                                    "Make it ultra-short (3 lines max) for fast WhatsApp reading while highlighting Free access & new tools"
                                )
                            }
                            className="rounded-lg bg-white border border-slate-200 hover:bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700 cursor-pointer"
                        >
                            ⚡ Make Shorter
                        </button>
                        <button
                            type="button"
                            disabled={generatingAi}
                            onClick={() =>
                                generateAiMessage(
                                    "Warm welcome-back message for inactive/expired students showing they can practice FREE + use Voice Oral Viva & Ward Languages"
                                )
                            }
                            className="rounded-lg bg-white border border-slate-200 hover:bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700 cursor-pointer"
                        >
                            💛 Win Back Inactive
                        </button>
                        <button
                            type="button"
                            disabled={generatingAi}
                            onClick={() =>
                                generateAiMessage(
                                    "High-energy N&MC licensure exam & OSCE countdown push using CBT Mock Exams, Snap-to-Study-Pack, Voice Oral Viva & Cohort Blitz"
                                )
                            }
                            className="rounded-lg bg-white border border-slate-200 hover:bg-slate-100 px-2 py-1 text-[10px] font-bold text-slate-700 cursor-pointer"
                        >
                            🎓 N&MC Exam Push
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
                    rows={6}
                    value={sharedMessage}
                    onChange={(e) => setSharedMessage(e.target.value)}
                    placeholder="Type your message manually here or click any feature / AI button above..."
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
