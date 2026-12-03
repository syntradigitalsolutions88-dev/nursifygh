import { useEffect, useRef, useState } from "react"
import { useSearchParams } from "react-router-dom"
import SmartFlashcardDeck from "./SmartFlashcardDeck"
import WardWalkAudioPlayer from "./WardWalkAudioPlayer"
import CampusStudyPulse from "./CampusStudyPulse"
import SnapToStudyPack from "./SnapToStudyPack"
import { loadFlashcardDeck } from "../utils/flashcardDeck"
import { listOfflinePacks } from "../utils/offlineExamPack"

type HubTab = "snap_pack" | "flashcards" | "audio_offline" | "campus_pulse"

export default function StudentStudyHub() {
    const [searchParams] = useSearchParams()
    const sectionRef = useRef<HTMLElement>(null)
    const [activeTab, setActiveTab] = useState<HubTab>("snap_pack")

    useEffect(() => {
        const tk = searchParams.get("toolkit")
        if (tk === "snap_pack" || tk === "snap" || tk === "flashcards" || tk === "audio_offline" || tk === "campus_pulse") {
            setActiveTab(tk === "snap" ? "snap_pack" : tk)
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
            className="scroll-mt-20 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 shadow-xs space-y-4"
        >
            <div className="flex items-center justify-between gap-2">
                <div>
                    <span className="text-[11px] font-bold uppercase tracking-wider text-teal-700">
                        Student Studio
                    </span>
                    <h2 className="text-base sm:text-lg font-bold text-slate-900">
                        Snap Notes, Audio, Flashcards &amp; Campus
                    </h2>
                </div>
                <span className="shrink-0 rounded-full bg-slate-100 border border-slate-200/70 px-2.5 py-1 text-[11px] font-bold text-slate-600">
                    {dueCount} due • {offlineCount} offline
                </span>
            </div>

            {/* 4-Tab Switcher */}
            <div className="grid grid-cols-4 gap-1 rounded-xl bg-slate-100 p-1 border border-slate-200/70">
                <button
                    type="button"
                    onClick={() => setActiveTab("snap_pack")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-1.5 text-xs font-bold whitespace-nowrap transition-all ${
                        activeTab === "snap_pack"
                            ? "bg-white text-teal-800 shadow-2xs"
                            : "text-slate-600 hover:text-slate-900"
                    }`}
                >
                    <span>Snap Notes</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab("flashcards")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-1.5 text-xs font-bold whitespace-nowrap transition-all ${
                        activeTab === "flashcards"
                            ? "bg-white text-teal-800 shadow-2xs"
                            : "text-slate-600 hover:text-slate-900"
                    }`}
                >
                    <span>Cards</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab("audio_offline")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-1.5 text-xs font-bold whitespace-nowrap transition-all ${
                        activeTab === "audio_offline"
                            ? "bg-white text-teal-800 shadow-2xs"
                            : "text-slate-600 hover:text-slate-900"
                    }`}
                >
                    <span>Audio</span>
                </button>

                <button
                    type="button"
                    onClick={() => setActiveTab("campus_pulse")}
                    className={`flex items-center justify-center gap-1.5 rounded-lg py-2 px-1.5 text-xs font-bold whitespace-nowrap transition-all ${
                        activeTab === "campus_pulse"
                            ? "bg-white text-teal-800 shadow-2xs"
                            : "text-slate-600 hover:text-slate-900"
                    }`}
                >
                    <span>Campus</span>
                </button>
            </div>

            <div>
                {activeTab === "snap_pack" && <SnapToStudyPack/>}
                {activeTab === "flashcards" && <SmartFlashcardDeck/>}
                {activeTab === "audio_offline" && <WardWalkAudioPlayer/>}
                {activeTab === "campus_pulse" && <CampusStudyPulse/>}
            </div>
        </section>
    )
}
