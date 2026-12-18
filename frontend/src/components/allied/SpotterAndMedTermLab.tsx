import { useEffect, useMemo, useState } from "react"
import {
    CLINICAL_ABBREVIATIONS,
    MED_TERM_ENTRIES,
    RAPID_SPOTTER_ITEMS,
    type AlliedTrackCode,
    type MedTermEntry,
} from "../../data/medTermAndSpotterBank"
import { recordMissedItem } from "../../utils/weakAreasStore"
import { WhatsAppChallengeCard } from "./WeakAreasAndShareLab"

export function RapidSpotterWorkstation({ track }: { track: AlliedTrackCode }) {
    const spotters = useMemo(() => RAPID_SPOTTER_ITEMS.filter((s) => s.track === track), [track])
    const [idx, setIdx] = useState(0)
    const [secondsLeft, setSecondsLeft] = useState(60)
    const [timerActive, setTimerActive] = useState(true)
    const [selectedOpt, setSelectedOpt] = useState<number | null>(null)
    const [streak, setStreak] = useState(0)
    const [solvedCount, setSolvedCount] = useState(0)

    useEffect(() => {
        setIdx(0)
        setSecondsLeft(60)
        setTimerActive(true)
        setSelectedOpt(null)
    }, [track])

    const current = spotters[idx % Math.max(1, spotters.length)]
    const locked = selectedOpt !== null || secondsLeft === 0

    useEffect(() => {
        if (!timerActive || locked) return
        const id = window.setInterval(() => {
            setSecondsLeft((prev) => {
                if (prev <= 1) {
                    setTimerActive(false)
                    return 0
                }
                return prev - 1
            })
        }, 1000)
        return () => window.clearInterval(id)
    }, [timerActive, locked])

    if (!current) return null

    function handlePick(optionIdx: number) {
        if (locked) return
        setSelectedOpt(optionIdx)
        setTimerActive(false)
        setSolvedCount((c) => c + 1)
        const right = optionIdx === current.correctIndex
        setStreak((s) => (right ? s + 1 : 0))
        if (!right) {
            recordMissedItem({
                id: current.id,
                track: current.track,
                source: "60s Spotter",
                prompt: `${current.title}: ${current.question}`,
                options: current.options,
                correctIndex: current.correctIndex,
                explanation: current.explanation,
            })
        }
    }

    function nextSpotter() {
        setIdx((i) => (i + 1) % spotters.length)
        setSecondsLeft(60)
        setTimerActive(true)
        setSelectedOpt(null)
    }

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
                <div>
                    <span className="inline-flex rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wide text-teal-800">
                        {current.stationTag} ({(idx % spotters.length) + 1}/{spotters.length})
                    </span>
                    <h2 className="text-lg font-extrabold text-slate-900 mt-1">{current.title}</h2>
                </div>
                <div className="flex items-center gap-2">
                    <span className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-700">
                        Solved: {solvedCount} • Streak: {streak}
                    </span>
                    <span className={`rounded-xl border px-3 py-1.5 text-xs font-mono font-black tabular-nums ${secondsLeft <= 15 ? "border-rose-300 bg-rose-50 text-rose-700" : "border-teal-300 bg-teal-50 text-teal-900"}`}>
                        00:{String(secondsLeft).padStart(2, "0")}
                    </span>
                </div>
            </div>
            <div className="rounded-xl border border-amber-300 bg-amber-50/80 p-3.5 space-y-1">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-amber-900">{current.exhibitLabel}</p>
                <p className="font-mono text-xs sm:text-sm text-slate-900 leading-relaxed">{current.exhibitContent}</p>
            </div>
            <p className="text-sm font-extrabold text-slate-900">{current.question}</p>
            <div className="space-y-2">
                {current.options.map((opt, oIdx) => {
                    const isPicked = selectedOpt === oIdx
                    const isRight = oIdx === current.correctIndex
                    let cls = "border-slate-200 bg-white text-slate-800 hover:border-teal-500"
                    if (locked) {
                        if (isRight) cls = "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold"
                        else if (isPicked) cls = "border-rose-400 bg-rose-50 text-rose-950"
                        else cls = "border-slate-200 bg-slate-50/60 text-slate-500"
                    }
                    return (
                        <button key={opt} type="button" disabled={locked} onClick={() => handlePick(oIdx)} className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition cursor-pointer ${cls}`}>
                            <span className="font-extrabold mr-2">{String.fromCharCode(65 + oIdx)}.</span>
                            {opt}
                        </button>
                    )
                })}
            </div>
            {locked && (
                <div className="space-y-3 pt-1">
                    <div className={`rounded-xl border p-3.5 text-xs sm:text-sm leading-relaxed ${selectedOpt === current.correctIndex ? "border-emerald-300 bg-emerald-50 text-emerald-950" : "border-amber-300 bg-amber-50 text-amber-950"}`}>
                        <span className="font-extrabold">{selectedOpt === current.correctIndex ? "Spot-On! — " : "Examiner Key — "}</span>
                        {current.explanation}
                    </div>
                    <WhatsAppChallengeCard
                        track={track}
                        modeLabel="60-Second Rapid Spotters"
                        scoreSummary={`Solved ${solvedCount} spotter(s) • Current streak: ${streak}`}
                    />
                    <button type="button" onClick={nextSpotter} className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-xs font-extrabold text-white cursor-pointer">
                        Next 60-Second Spotter →
                    </button>
                </div>
            )}
        </section>
    )
}

export function MedTermDecoderLab({ track }: { track: AlliedTrackCode }) {
    const [subTab, setSubTab] = useState<"splitter" | "abbreviations" | "blitz">("splitter")
    const [search, setSearch] = useState("")
    const [selectedTermId, setSelectedTermId] = useState<string>(MED_TERM_ENTRIES[0].id)
    const [blitzIdx, setBlitzIdx] = useState(0)
    const [blitzPick, setBlitzPick] = useState<number | null>(null)
    const [blitzScore, setBlitzScore] = useState(0)

    const filteredTerms = useMemo(() => {
        const q = search.trim().toLowerCase()
        const sorted = [...MED_TERM_ENTRIES].sort((a, b) => (a.tracks.includes(track) ? 0 : 1) - (b.tracks.includes(track) ? 0 : 1))
        if (!q) return sorted
        return sorted.filter((t) => t.term.toLowerCase().includes(q) || t.plainMeaning.toLowerCase().includes(q) || t.parts.some((pt) => pt.segment.toLowerCase().includes(q) || pt.meaning.toLowerCase().includes(q)))
    }, [track, search])

    const activeTerm: MedTermEntry = filteredTerms.find((t) => t.id === selectedTermId) ?? filteredTerms[0] ?? MED_TERM_ENTRIES[0]
    const filteredAbbrs = useMemo(() => {
        const q = search.trim().toLowerCase()
        if (!q) return CLINICAL_ABBREVIATIONS
        return CLINICAL_ABBREVIATIONS.filter((a) => a.abbr.toLowerCase().includes(q) || a.expansion.toLowerCase().includes(q) || a.meaning.toLowerCase().includes(q))
    }, [search])

    const blitzQuestions = [
        { q: "Which suffix means 'creation of an artificial opening' (e.g., Colostomy)?", opts: ["-ostomy", "-otomy", "-ectomy", "-plasty"], ans: 0, note: "-ostomy = artificial opening (stoma); -otomy = cutting into; -ectomy = surgical removal." },
        { q: "Why is 'o' dropped in 'Arthritis' (arthr/o + -itis) but kept in 'Cardiology' (cardi/o + -logy)?", opts: ["Dropped before vowel-initial suffixes (-itis), kept before consonants (-logy)", "Greek roots never use combining vowels", "-itis requires two vowels", "Only bone terms drop vowels"], ans: 0, note: "Drop the combining vowel before a suffix starting with a vowel; keep it before a consonant." },
        { q: "What distinguishes '-graphy', '-gram', and '-graph' in Electrocardiography?", opts: ["-graphy = recording process | -gram = printed record | -graph = instrument", "-graphy = machine | -gram = excision | -graph = pain", "All three have identical meanings", "-gram = process | -graphy = patient"], ans: 0, note: "-graphy = process of recording, -gram = the record/tracing, -graph = the instrument." },
        { q: "What does 'STAT' instruct on a ward prescription or lab request?", opts: ["Administer or process immediately without delay", "Give only at bedtime", "Withhold food and fluids", "Apply to right eye only"], ans: 0, note: "STAT (statim) = immediately." },
    ]
    const currentBlitz = blitzQuestions[blitzIdx % blitzQuestions.length]

    return (
        <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1">
                    {([
                        { id: "splitter", label: "Word-Part Decoder" },
                        { id: "abbreviations", label: "Ward & Lab Abbreviations" },
                        { id: "blitz", label: "Terminology Blitz" },
                    ] as const).map((t) => (
                        <button key={t.id} type="button" onClick={() => setSubTab(t.id)} className={`rounded-lg px-3 py-1.5 text-xs font-extrabold transition cursor-pointer ${subTab === t.id ? "bg-slate-900 text-white" : "text-slate-700 hover:bg-slate-50"}`}>
                            {t.label}
                        </button>
                    ))}
                </div>
                {subTab !== "blitz" && (
                    <input type="text" value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search roots, suffixes, or abbreviations..." className="w-full sm:w-72 rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none" />
                )}
            </div>

            {subTab === "splitter" && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
                    <div className="lg:col-span-4 space-y-2 max-h-[420px] overflow-y-auto pr-1">
                        {filteredTerms.map((item) => (
                            <button key={item.id} type="button" onClick={() => setSelectedTermId(item.id)} className={`w-full rounded-xl border p-3 text-left transition cursor-pointer ${item.id === activeTerm.id ? "border-teal-700 bg-teal-50/90 ring-2 ring-teal-600/20" : "border-slate-200 bg-white hover:bg-slate-50"}`}>
                                <div className="flex items-center justify-between gap-2">
                                    <span className="text-sm font-extrabold text-slate-900">{item.term}</span>
                                    {item.tracks.includes(track) && <span className="rounded-full bg-teal-100 text-teal-900 px-2 py-0.5 text-[10px] font-extrabold">{track} Core</span>}
                                </div>
                                <p className="text-[11px] text-slate-600 mt-0.5">{item.category}</p>
                            </button>
                        ))}
                    </div>
                    <section className="lg:col-span-8 rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
                        <div>
                            <span className="rounded-full bg-teal-50 border border-teal-200 px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-teal-800">{activeTerm.category}</span>
                            <h3 className="text-2xl font-black text-slate-900 mt-1.5">{activeTerm.term}</h3>
                            <p className="text-sm font-semibold text-slate-700 mt-1">{activeTerm.plainMeaning}</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                            {activeTerm.parts.map((part, pIdx) => {
                                const badgeColor = part.role === "Prefix" ? "border-indigo-200 bg-indigo-50 text-indigo-950" : part.role === "Suffix" ? "border-rose-200 bg-rose-50 text-rose-950" : "border-teal-200 bg-teal-50 text-teal-950"
                                return (
                                    <div key={`${part.segment}-${pIdx}`} className={`rounded-xl border p-3 ${badgeColor}`}>
                                        <span className="text-[10px] font-extrabold uppercase tracking-wider opacity-80">{part.role}</span>
                                        <p className="text-base font-black font-mono mt-0.5">{part.segment}</p>
                                        <p className="text-xs font-semibold mt-1">"{part.meaning}"</p>
                                    </div>
                                )
                            })}
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-slate-50 p-3.5 text-xs space-y-1">
                            <p className="font-extrabold text-slate-900 uppercase tracking-wide text-[11px]">Combining Vowel &amp; Structure Rule</p>
                            <p className="text-slate-700">{activeTerm.combiningRule}</p>
                        </div>
                        <div className="rounded-xl border border-slate-200 bg-white p-3.5 text-xs space-y-1">
                            <p className="font-extrabold text-slate-900 uppercase tracking-wide text-[11px]">Hospital &amp; LHIMS Context</p>
                            <p className="text-slate-700">{activeTerm.clinicalContext}</p>
                        </div>
                        <div className="rounded-xl border border-amber-300 bg-amber-50 p-3.5 text-xs text-amber-950">
                            <span className="font-extrabold uppercase tracking-wide">Exam Distinction: </span>{activeTerm.examDistinction}
                        </div>
                    </section>
                </div>
            )}

            {subTab === "abbreviations" && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    {filteredAbbrs.map((item) => (
                        <div key={item.abbr} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                                <span className="rounded-lg bg-slate-900 text-white px-2.5 py-1 font-mono text-xs font-black">{item.abbr}</span>
                                <span className="text-[11px] font-bold text-teal-800">{item.category}</span>
                            </div>
                            <p className="text-xs font-extrabold text-slate-900">{item.expansion}</p>
                            <p className="text-xs text-slate-700">{item.meaning}</p>
                            {item.caution && <p className="text-[11px] font-semibold text-amber-900 bg-amber-50 border border-amber-200 rounded-lg px-2.5 py-1.5 mt-1">Safety / Exam Note: {item.caution}</p>}
                        </div>
                    ))}
                </div>
            )}

            {subTab === "blitz" && (
                <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-2xs space-y-4">
                    <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-extrabold uppercase tracking-wide text-teal-800">Terminology Blitz {(blitzIdx % blitzQuestions.length) + 1}/{blitzQuestions.length}</span>
                        <span className="rounded-full bg-teal-50 border border-teal-200 px-3 py-0.5 text-xs font-extrabold text-teal-900">Score: {blitzScore}</span>
                    </div>
                    <p className="text-sm sm:text-base font-extrabold text-slate-900">{currentBlitz.q}</p>
                    <div className="space-y-2">
                        {currentBlitz.opts.map((opt, oIdx) => {
                            const answered = blitzPick !== null
                            let cls = "border-slate-200 bg-white text-slate-800 hover:border-teal-500"
                            if (answered) {
                                if (oIdx === currentBlitz.ans) cls = "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold"
                                else if (blitzPick === oIdx) cls = "border-rose-400 bg-rose-50 text-rose-950"
                                else cls = "border-slate-200 bg-slate-50 text-slate-500"
                            }
                            return (
                                <button key={opt} type="button" disabled={answered} onClick={() => {
                                    setBlitzPick(oIdx)
                                    if (oIdx === currentBlitz.ans) setBlitzScore((s) => s + 1)
                                    else recordMissedItem({
                                        id: `blitz-${blitzIdx % blitzQuestions.length}`,
                                        track,
                                        source: "Med Term Blitz",
                                        prompt: currentBlitz.q,
                                        options: currentBlitz.opts,
                                        correctIndex: currentBlitz.ans,
                                        explanation: currentBlitz.note,
                                    })
                                }} className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition cursor-pointer ${cls}`}>
                                    <span className="font-extrabold mr-2">{String.fromCharCode(65 + oIdx)}.</span>{opt}
                                </button>
                            )
                        })}
                    </div>
                    {blitzPick !== null && (
                        <div className="space-y-3">
                            <div className="rounded-xl border border-emerald-300 bg-emerald-50 p-3 text-xs text-emerald-950"><span className="font-extrabold">Rule: </span>{currentBlitz.note}</div>
                            <WhatsAppChallengeCard
                                track={track}
                                modeLabel="Medical Terminology Blitz"
                                scoreSummary={`Blitz score: ${blitzScore} answered right`}
                            />
                            <button type="button" onClick={() => { setBlitzIdx((i) => (i + 1) % blitzQuestions.length); setBlitzPick(null) }} className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-xs font-extrabold text-white cursor-pointer">Next Question →</button>
                        </div>
                    )}
                </section>
            )}
        </div>
    )
}
