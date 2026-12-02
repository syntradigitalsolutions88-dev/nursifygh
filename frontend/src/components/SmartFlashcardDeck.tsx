import { useState } from "react"
import {
    loadFlashcardDeck,
    reviewFlashcard,
    type RecallRating,
    type SmartFlashcard,
} from "../utils/flashcardDeck"

export default function SmartFlashcardDeck() {
    const [deck, setDeck] = useState<SmartFlashcard[]>(() => loadFlashcardDeck())
    const [flipped, setFlipped] = useState(false)
    const [activeIdx, setActiveIdx] = useState(0)

    const now = Date.now()
    const dueCards = deck.filter((c) => c.dueAt <= now)
    const activePool = dueCards.length > 0 ? dueCards : deck
    const safeIndex = activePool.length > 0 ? activeIdx % activePool.length : 0
    const currentCard = activePool[safeIndex]
    const masteredCount = deck.filter((c) => c.reps >= 1 && c.dueAt > now).length

    function handleRate(rating: RecallRating) {
        if (!currentCard) return
        const nextDeck = reviewFlashcard(currentCard.id, rating)
        setDeck(nextDeck)
        setFlipped(false)
        setActiveIdx((prev) => (rating === "AGAIN" ? prev + 1 : prev))
    }

    if (!currentCard) return null

    return (
        <section className="rounded-2xl border border-border bg-white p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <div className="flex flex-wrap items-center gap-2">
                        <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-bold text-indigo-700">
                            🧠 5-Min Hostel Spaced-Repetition Deck
                        </span>
                        <span className="rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-bold text-amber-800">
                            {dueCards.length} Due Now
                        </span>
                        <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                            {masteredCount}/{deck.length} Scheduled
                        </span>
                    </div>
                    <h2 className="mt-1 text-base font-bold text-on-surface">
                        Smart Flashcards &amp; Weak-Topic Rescue
                    </h2>
                </div>

                <span className="text-xs font-semibold text-on-surface-muted">
                    Card {safeIndex + 1} of {activePool.length} • {/^[0-9a-f-]{20,}$/i.test(String(currentCard.program || "")) ? "N&MC High-Yield" : (currentCard.program || "Clinical Deck")}
                </span>
            </div>

            {/* Flip Card Surface */}
            <div
                onClick={() => setFlipped((prev) => !prev)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault()
                        setFlipped((prev) => !prev)
                    }
                }}
                className={`cursor-pointer rounded-2xl border-2 p-5 transition-all select-none ${
                    flipped
                        ? "border-brand-400 bg-gradient-to-br from-brand-50/90 to-white"
                        : "border-slate-200 bg-gradient-to-br from-slate-50 to-white hover:border-brand-300"
                }`}
            >
                <div className="flex items-center justify-between gap-2 text-xs font-bold uppercase tracking-wider">
                    <span className={flipped ? "text-brand-700" : "text-slate-500"}>
                        {flipped ? "✓ Priority Answer & Rationale" : `Clinical Prompt • ${/^[0-9a-f-]{20,}$/i.test(String(currentCard.topic || "")) ? "Active Recall" : currentCard.topic}`}
                    </span>
                    <span className="rounded-md bg-white px-2 py-0.5 text-slate-600 border border-slate-200">
                        {flipped ? "Tap to show prompt" : "Tap card to reveal answer"}
                    </span>
                </div>

                {!flipped ? (
                    <p className="mt-3 text-sm sm:text-base font-bold text-gray-900 leading-relaxed">
                        {currentCard.front}
                    </p>
                ) : (
                    <div className="mt-3 space-y-2.5">
                        <p className="whitespace-pre-line text-sm font-black text-brand-950 leading-relaxed">
                            {currentCard.back}
                        </p>
                        <p className="rounded-xl bg-white/90 border border-brand-200 p-3 text-sm text-gray-700 leading-relaxed">
                            <span className="font-bold text-brand-800">NMC Rationale: </span>
                            {currentCard.rationale}
                        </p>
                    </div>
                )}
            </div>

            {/* Recall Rating Controls */}
            <div className="flex flex-wrap items-center justify-between gap-2">
                {!flipped ? (
                    <button
                        type="button"
                        onClick={() => setFlipped(true)}
                        className="w-full sm:w-auto rounded-xl bg-brand-700 px-5 py-2 text-xs font-black text-white hover:bg-brand-800"
                    >
                        Reveal Priority Answer
                    </button>
                ) : (
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 w-full">
                        <button
                            type="button"
                            onClick={() => handleRate("AGAIN")}
                            className="rounded-xl border border-rose-300 bg-rose-50 px-3.5 py-2.5 text-sm font-bold text-rose-900 hover:bg-rose-100"
                        >
                            Again (Now)
                        </button>
                        <button
                            type="button"
                            onClick={() => handleRate("HARD")}
                            className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-sm font-bold text-amber-900 hover:bg-amber-100"
                        >
                            Hard (12h)
                        </button>
                        <button
                            type="button"
                            onClick={() => handleRate("GOOD")}
                            className="rounded-xl border border-emerald-300 bg-emerald-50 px-3.5 py-2.5 text-sm font-bold text-emerald-900 hover:bg-emerald-100"
                        >
                            Good (2d)
                        </button>
                        <button
                            type="button"
                            onClick={() => handleRate("EASY")}
                            className="rounded-xl border border-brand-300 bg-brand-50 px-3.5 py-2.5 text-sm font-bold text-brand-900 hover:bg-brand-100"
                        >
                            Easy (5d)
                        </button>
                    </div>
                )}
            </div>
        </section>
    )
}
