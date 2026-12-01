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

    const tabs: Array<{ id: HubTab; label: string; badge?: string }> = [
        { id: "flashcards", label: "🧠 Smart Flashcards", badge: `${dueCount} due` },
        { id: "audio_offline", label: "🎧 Ward Audio & Offline", badge: offlineCount > 0 ? `${offlineCount} saved` : undefined },
        { id: "campus_pulse", label: "📲 Campus Pulse & Share" },
    ]

    return (
        <section ref={sectionRef} id="daily-study-toolkit" className="scroll-mt-20 rounded-2xl border border-gray-200 bg-slate-50/70 p-4 sm:p-5 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h2 className="text-base sm:text-lg font-black text-gray-900">
                        Daily Study Toolkit
                    </h2>
                    <p className="text-sm text-gray-600">
                        Switch between spaced-repetition cards, hands-free ward audio, and class challenges.
                    </p>
                </div>
            </div>

            {/* Clean Segmented Tabs */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 rounded-xl bg-white p-1.5 border border-gray-200 shadow-xs">
                {tabs.map((tab) => {
                    const active = activeTab === tab.id
                    return (
                        <button
                            key={tab.id}
                            type="button"
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center justify-center gap-2 rounded-lg px-3.5 py-2.5 text-sm font-bold transition ${
                                active
                                    ? "bg-brand-700 text-white shadow-xs"
                                    : "text-gray-700 hover:bg-gray-100"
                            }`}
                        >
                            <span>{tab.label}</span>
                            {tab.badge && (
                                <span
                                    className={`rounded-full px-2 py-0.5 text-xs font-extrabold ${
                                        active ? "bg-white/20 text-white" : "bg-brand-50 text-brand-700"
                                    }`}
                                >
                                    {tab.badge}
                                </span>
                            )}
                        </button>
                    )
                })}
            </div>

            {/* Active Panel Only — Zero Stacking Clutter */}
            <div>
                {activeTab === "flashcards" && <SmartFlashcardDeck />}
                {activeTab === "audio_offline" && <WardWalkAudioPlayer />}
                {activeTab === "campus_pulse" && <CampusStudyPulse />}
            </div>
        </section>
    )
}
