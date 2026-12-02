import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import SmartFlashcardDeck from "./SmartFlashcardDeck"
import WardWalkAudioPlayer from "./WardWalkAudioPlayer"
import CampusStudyPulse from "./CampusStudyPulse"
import { loadFlashcardDeck } from "../utils/flashcardDeck"
import { listOfflinePacks } from "../utils/offlineExamPack"

type HubTab = "flashcards" | "audio_offline" | "campus_pulse"

export default function StudentStudyHub() {
    const [searchParams] = useSearchParams()
    const sectionRef = useRef<HTMLElement>(null)
    const [activeTab, setActiveTab] = useState<HubTab>("flashcards")

    useEffect(() => {
        const tk = searchParams.get("toolkit")
        if (tk === "flashcards" || tk === "audio_offline" || tk === "campus_pulse") {
            setActiveTab(tk)
            setTimeout(() => {
                sectionRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
            }, 80)
        }
    }, [searchParams])

    const dueCount = loadFlashcardDeck().filter((c) => c.dueAt <= Date.now()).length
    const offlineCount = listOfflinePacks().length

    return (
        <section
            ref={sectionRef}
            id="daily-study-toolkit"
            className="scroll-mt-20 rounded-2xl border border-slate-200/90 bg-white p-4 sm:p-5 shadow-xs space-y-4"
        >
            <div className="flex items-center justify-between gap-2">
                <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                        Student Studio
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900">
                        Audio, Flashcards &amp; Campus Pulse
                    </h2>
                </div>
                <span className="rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">
                    {dueCount} due • {offlineCount} offline
                </span>
            </div>

            {/* Compact 3-Column Horizontal Switcher (Fits 1 row on mobile) */}
            <div className="grid grid-cols-3 gap-1.5 rounded-xl bg-slate-100/90 p-1 border border-slate-200/70">
                <button
                    type="button"
                    onClick={() => setActiveTab("flashcards")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-2 text-xs sm:text-sm font-bold transition-all ${
                        activeTab === "flashcards"
                            ? "bg-white text-teal-800 shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                    }`}
                >
                    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
                    </svg>
                    <span>Cards</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab("audio_offline")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-2 text-xs sm:text-sm font-bold transition-all ${
                        activeTab === "audio_offline"
                            ? "bg-white text-teal-800 shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                    }`}
                >
                    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                    </svg>
                    <span>Ward Audio</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab("campus_pulse")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-2 text-xs sm:text-sm font-bold transition-all ${
                        activeTab === "campus_pulse"
                            ? "bg-white text-teal-800 shadow-xs"
                            : "text-slate-600 hover:text-slate-900"
                    }`}
                >
                    <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span>Campus</span>
                </button>
            </div>

            {/* Active Panel */}
            <div>
                {activeTab === "flashcards" && <SmartFlashcardDeck />}
                {activeTab === "audio_offline" && <WardWalkAudioPlayer />}
                {activeTab === "campus_pulse" && <CampusStudyPulse />}
            </div>
        </section>
    )
}
