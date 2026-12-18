import { useEffect, useState } from "react"
import type { AlliedTrackCode } from "../../data/medTermAndSpotterBank"
import {
    buildWhatsAppChallenge,
    getWeakAreas,
    recordReviewAttempt,
    type WeakAreaItem,
} from "../../utils/weakAreasStore"

export function WhatsAppChallengeCard({
    track,
    modeLabel,
    scoreSummary,
}: {
    track: string
    modeLabel: string
    scoreSummary: string
}) {
    const [copied, setCopied] = useState(false)
    const { message, url } = buildWhatsAppChallenge({ track, modeLabel, scoreSummary })

    async function copyCard() {
        try {
            await navigator.clipboard.writeText(message)
            setCopied(true)
            window.setTimeout(() => setCopied(false), 2200)
        } catch {
            // fallback ignored
        }
    }

    return (
        <div className="rounded-xl border border-emerald-300 bg-emerald-50/90 p-3.5 flex flex-wrap items-center justify-between gap-3">
            <div>
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-900">
                    Challenge Classmates on WhatsApp
                </p>
                <p className="text-xs font-semibold text-emerald-950 mt-0.5">{scoreSummary}</p>
            </div>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    onClick={copyCard}
                    className="rounded-lg border border-emerald-400 bg-white hover:bg-emerald-100 px-3 py-1.5 text-xs font-extrabold text-emerald-950 cursor-pointer"
                >
                    {copied ? "Copied!" : "Copy Text"}
                </button>
                <a
                    href={url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-emerald-700 hover:bg-emerald-800 px-3.5 py-1.5 text-xs font-extrabold text-white"
                >
                    Share to WhatsApp
                </a>
            </div>
        </div>
    )
}

export function WeakAreasNotebook({ track }: { track: AlliedTrackCode }) {
    const [items, setItems] = useState<WeakAreaItem[]>(() => getWeakAreas())
    const [showAllTracks, setShowAllTracks] = useState(false)
    const [idx, setIdx] = useState(0)
    const [picked, setPicked] = useState<number | null>(null)
    const [statusNote, setStatusNote] = useState<string | null>(null)

    useEffect(() => {
        const sync = () => setItems(getWeakAreas())
        window.addEventListener("nursify-weak-areas-updated", sync)
        return () => window.removeEventListener("nursify-weak-areas-updated", sync)
    }, [])

    const deck = showAllTracks ? items : items.filter((x) => x.track === track)
    const current = deck[idx % Math.max(1, deck.length)]

    function handleReviewPick(oIdx: number) {
        if (!current || picked !== null) return
        setPicked(oIdx)
        const isCorrect = oIdx === current.correctIndex
        const res = recordReviewAttempt(current.id, isCorrect)
        setItems(res.items)
        if (res.graduated) {
            setStatusNote("Mastered (2/2 right)! Removed from Weak Areas deck.")
        } else if (isCorrect) {
            setStatusNote("1/2 consecutive right — get it right once more to graduate it.")
        } else {
            setStatusNote("Streak reset to 0/2 — review the examiner key below.")
        }
    }

    function nextCard() {
        setPicked(null)
        setStatusNote(null)
        setIdx((i) => i + 1)
    }

    return (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6 shadow-2xs space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3">
                <div>
                    <span className="rounded-full bg-rose-50 border border-rose-200 px-2.5 py-0.5 text-[11px] font-extrabold uppercase text-rose-800">
                        Spaced Repetition Notebook
                    </span>
                    <h2 className="text-lg font-extrabold text-slate-900 mt-1">
                        Missed-Question Mastery Deck ({deck.length} Pending)
                    </h2>
                </div>
                <button
                    type="button"
                    onClick={() => { setShowAllTracks((v) => !v); setIdx(0); setPicked(null); setStatusNote(null) }}
                    className="rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-extrabold text-slate-800 cursor-pointer"
                >
                    {showAllTracks ? `Filter: ${track} Only` : `Show All Tracks (${items.length})`}
                </button>
            </div>

            {deck.length === 0 ? (
                <div className="rounded-xl border border-teal-200 bg-teal-50/70 p-4 text-xs sm:text-sm text-teal-950">
                    <p className="font-extrabold">Zero pending weak items for {showAllTracks ? "all tracks" : track}!</p>
                    <p className="mt-1 text-teal-900">
                        Any question you miss in <strong>60s Rapid Spotters</strong> or <strong>Terminology Blitz</strong> is saved here automatically until you answer it right twice in a row.
                    </p>
                </div>
            ) : current ? (
                <div className="space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                        <span className="font-extrabold text-slate-600">
                            {current.track} • {current.source}
                        </span>
                        <span className="rounded-full bg-amber-100 text-amber-950 px-2.5 py-0.5 font-extrabold">
                            Mastery Progress: {current.streakToGraduate}/2
                        </span>
                    </div>
                    <p className="text-sm sm:text-base font-extrabold text-slate-900">{current.prompt}</p>
                    <div className="space-y-2">
                        {current.options.map((opt, oIdx) => {
                            const answered = picked !== null
                            let cls = "border-slate-200 bg-white text-slate-800 hover:border-teal-500"
                            if (answered) {
                                if (oIdx === current.correctIndex) cls = "border-emerald-500 bg-emerald-50 text-emerald-950 font-semibold"
                                else if (picked === oIdx) cls = "border-rose-400 bg-rose-50 text-rose-950"
                                else cls = "border-slate-200 bg-slate-50 text-slate-500"
                            }
                            return (
                                <button key={opt} type="button" disabled={answered} onClick={() => handleReviewPick(oIdx)} className={`w-full rounded-xl border px-3.5 py-2.5 text-left text-xs sm:text-sm transition cursor-pointer ${cls}`}>
                                    <span className="font-extrabold mr-2">{String.fromCharCode(65 + oIdx)}.</span>{opt}
                                </button>
                            )
                        })}
                    </div>
                    {picked !== null && (
                        <div className="space-y-2.5">
                            {statusNote && (
                                <p className="text-xs font-extrabold text-teal-900 bg-teal-50 border border-teal-200 rounded-lg px-3 py-2">
                                    {statusNote}
                                </p>
                            )}
                            <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs text-slate-800">
                                <span className="font-extrabold">Examiner Key: </span>{current.explanation}
                            </div>
                            <button type="button" onClick={nextCard} className="rounded-xl bg-teal-700 hover:bg-teal-800 px-4 py-2 text-xs font-extrabold text-white cursor-pointer">
                                Next Weak-Area Card →
                            </button>
                        </div>
                    )}
                </div>
            ) : null}
        </section>
    )
}
