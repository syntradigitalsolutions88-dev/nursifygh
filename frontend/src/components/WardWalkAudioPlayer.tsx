import { useEffect, useState } from "react"
import { listOfflinePacks } from "../utils/offlineExamPack"
import api from "../api/client"

interface AudioTrack {
    id: string
    category: string
    title: string
    script: string
}

const DEFAULT_AUDIO_TRACKS: AudioTrack[] = [
    {
        id: "pph-active",
        category: "Midwifery & Emergency",
        title: "Active Management of Third Stage of Labour (AMTSL)",
        script:
            "Active management of the third stage of labour prevents postpartum haemorrhage. Step one: administer 10 international units of Oxytocin intramuscularly within one minute of birth after ruling out a second twin. Step two: apply controlled cord traction during uterine contraction with counter-traction above the symphysis pubis. Step three: perform uterine massage immediately after placental delivery and check uterine tone every 15 minutes for the first two hours.",
    },
    {
        id: "sepsis-hour1",
        category: "Medical-Surgical & Critical Care",
        title: "Sepsis Hour-1 Bundle & Early Recognition",
        script:
            "In adult sepsis, act within the first hour. Measure serum lactate, obtain two sets of blood cultures before starting antimicrobials, administer broad-spectrum intravenous antibiotics, and infuse 30 millilitres per kilogram of crystalloid fluid rapidly for hypotension or lactate at or above 4 millimoles per litre. Monitor urine output targeting at least 0.5 millilitres per kilogram per hour.",
    },
    {
        id: "rpn-lithium",
        category: "Psychiatric Nursing (RPN)",
        title: "Lithium Carbonate Toxicity & Therapeutic Window",
        script:
            "Lithium has a narrow therapeutic serum range of 0.6 to 1.2 milliequivalents per litre. Levels above 1.5 indicate toxicity. Early signs include coarse hand tremors, persistent diarrhoea, vomiting, drowsiness, and ataxia. Maintain consistent daily sodium and fluid intake because dehydration or thiazide diuretics precipitate acute lithium toxicity.",
    },
    {
        id: "chn-epi",
        category: "Community Health (CHN / NAP)",
        title: "Ghana EPI Cold-Chain & Vaccine Vial Monitor Rules",
        script:
            "Store routine Expanded Programme on Immunization vaccines between plus 2 and plus 8 degrees Celsius. Never freeze Pentavalent, Pneumococcal, Rotavirus, Tetanus-Diphtheria, or Inactivated Polio vaccines. Always check the Vaccine Vial Monitor before administration: use only Stage 1 and Stage 2 vials where the inner square is lighter than the outer circle.",
    },
]

export default function WardWalkAudioPlayer() {
    const [tracks, setTracks] = useState<AudioTrack[]>(DEFAULT_AUDIO_TRACKS)
    const [activeIndex, setActiveIndex] = useState(0)
    const [speaking, setSpeaking] = useState(false)
    const [rate, setRate] = useState(1.0)
    const offlinePacks = listOfflinePacks()

    useEffect(() => {
        api.get("/academics/study-suite-sync/")
            .then((res) => {
                const remote = res.data?.audio_pearls
                if (Array.isArray(remote) && remote.length > 0) {
                    const mapped: AudioTrack[] = remote.map((r: { id: number; category: string; title: string; script: string }) => ({
                        id: `db-${r.id}`,
                        category: r.category,
                        title: r.title,
                        script: r.script,
                    }))
                    setTracks([...mapped, ...DEFAULT_AUDIO_TRACKS])
                }
            })
            .catch(() => {})
    }, [])

    const currentTrack = tracks[activeIndex % tracks.length] || DEFAULT_AUDIO_TRACKS[0]
    const supported = typeof window !== "undefined" && "speechSynthesis" in window

    useEffect(() => {
        return () => {
            if (typeof window !== "undefined" && "speechSynthesis" in window) {
                window.speechSynthesis.cancel()
            }
        }
    }, [])

    function playTrack(idx: number, playbackRate = rate) {
        if (!supported) return
        window.speechSynthesis.cancel()
        const track = tracks[idx % tracks.length]
        const utterance = new SpeechSynthesisUtterance(`${track.category}. ${track.title}. ${track.script}`)
        utterance.rate = playbackRate
        utterance.pitch = 1.0
        utterance.onend = () => setSpeaking(false)
        utterance.onerror = () => setSpeaking(false)
        setActiveIndex(idx % tracks.length)
        setSpeaking(true)
        window.speechSynthesis.speak(utterance)
    }

    function stopAudio() {
        if (!supported) return
        window.speechSynthesis.cancel()
        setSpeaking(false)
    }

    return (
    <div className="space-y-3">
      <div className="relative h-28 sm:h-36 w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900">
        <img
          src="/images/features/ward-audio.jpg"
          onError={(e) => { e.currentTarget.style.display = "none" }}
          alt="Student listening to Ward Walk Audio on campus"
          className="h-full w-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-950/40 to-transparent flex items-end p-3.5">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-300">Hands-Free Revision</span>
            <p className="text-sm sm:text-base font-black text-white">Ward Walk Audio Player</p>
          </div>
        </div>
      </div>
        <section className="rounded-2xl border border-border bg-white p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                            🎧 Ward-Walk Audio &amp; Offline Ready
                        </span>
                        {offlinePacks.length > 0 && (
                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                                {offlinePacks.length} Offline Course Pack{offlinePacks.length === 1 ? "" : "s"} Saved
                            </span>
                        )}
                    </div>
                    <h2 className="mt-1 text-base font-bold text-on-surface">
                        Hands-Free Clinical Audio Revision
                    </h2>
                    <p className="text-sm text-gray-600">
                        Listen to high-yield NMC clinical pearls with earphones while walking to the ward or hostel.
                    </p>
                </div>

                <div className="flex items-center gap-1.5">
                    {[0.9, 1.0, 1.2].map((spd) => (
                        <button
                            key={spd}
                            type="button"
                            onClick={() => {
                                setRate(spd)
                                if (speaking) playTrack(activeIndex, spd)
                            }}
                            className={`rounded-lg px-2.5 py-1.5 text-xs font-bold border ${
                                rate === spd
                                    ? "border-brand-600 bg-brand-600 text-white"
                                    : "border-gray-200 bg-gray-50 text-gray-700 hover:bg-gray-100"
                            }`}
                        >
                            {spd}x
                        </button>
                    ))}
                </div>
            </div>

            <div className="rounded-xl border border-brand-200 bg-brand-50/50 p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-brand-700">
                            {currentTrack.category}
                        </p>
                        <p className="text-base font-bold text-gray-900">{currentTrack.title}</p>
                    </div>
                    <div className="flex items-center gap-2">
                        {!speaking ? (
                            <button
                                type="button"
                                onClick={() => playTrack(activeIndex)}
                                disabled={!supported}
                                className="rounded-xl bg-brand-700 px-4 py-2 text-sm font-black text-white shadow hover:bg-brand-800 disabled:opacity-50"
                            >
                                ▶ Listen Now
                            </button>
                        ) : (
                            <button
                                type="button"
                                onClick={stopAudio}
                                className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-black text-white shadow hover:bg-rose-700"
                            >
                                ⏹ Stop Audio
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={() => playTrack((activeIndex + 1) % tracks.length)}
                            disabled={!supported}
                            className="rounded-xl border border-gray-300 bg-white px-3.5 py-2 text-sm font-bold text-gray-800 hover:bg-gray-50"
                        >
                            Next ⏭
                        </button>
                    </div>
                </div>
                <p className="text-sm text-gray-700 leading-relaxed">{currentTrack.script}</p>
            </div>
        </section>
      </div>
  )
}