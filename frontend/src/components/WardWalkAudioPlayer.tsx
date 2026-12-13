import { useEffect, useState } from "react"
import { listOfflinePacks } from "../utils/offlineExamPack"
import api from "../api/client"
import { useAuth } from "../contexts/AuthContext"
import { getRegulatoryCouncilCode, isAlliedHealthProgram } from "../types/api"

interface AudioTrack {
    id: string
    category: string
    title: string
    script: string
}

const NMC_AUDIO_TRACKS: AudioTrack[] = [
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

const AHPC_AUDIO_TRACKS: AudioTrack[] = [
    {
        id: "him-bed-stats",
        category: "Health Information Management (HIM)",
        title: "Hospital Bed Utilization Metrics & Data Quality",
        script:
            "Key inpatient utilization indicators drive health facility planning. Bed Occupancy Rate equals total inpatient service days divided by available bed days, multiplied by one hundred. Average Length of Stay equals total inpatient service days divided by total discharges including deaths. Verify completeness, accuracy, and timeliness before submitting facility summaries into DHIMS2.",
    },
    {
        id: "dce-idsr",
        category: "Disease Control & Epidemiology (DCE)",
        title: "Core Steps of an IDSR Outbreak Investigation",
        script:
            "When investigating a suspected outbreak under Integrated Disease Surveillance and Response, confirm the diagnosis and verify the outbreak first. Establish a clear case definition, line-list cases systematically, describe the event by person, place, and time using an epidemic curve, compute attack rates, implement immediate control measures, and report findings promptly to district and regional teams.",
    },
    {
        id: "mls-qc",
        category: "Medical Laboratory Sciences (MLS)",
        title: "Pre-Analytical Integrity & Laboratory Quality Control",
        script:
            "Most diagnostic errors occur in the pre-analytical phase before a specimen reaches the analyzer. Always confirm dual patient identifiers, select the correct sample container and additive, avoid haemolysis during collection, and maintain required transport conditions and timing. Run internal quality control materials routinely and investigate any out-of-control trend before releasing patient results.",
    },
    {
        id: "nut-hp-cmh",
        category: "Nutrition, Health Promotion & CMH",
        title: "Screening, Behaviour Change & Act 846 Principles",
        script:
            "Effective public health practice combines early screening, evidence-based behaviour change, and ethical care. In community nutrition, pair MUAC, weight-for-height, and bilateral pitting oedema checks for timely referral. In health promotion, align communication to community beliefs and barriers. In community mental health, uphold patient rights, confidentiality, and voluntary-care safeguards under Ghana's Mental Health Act, 2012 (Act 846).",
    },
]

const MDC_AUDIO_TRACKS: AudioTrack[] = [
    {
        id: "pa-sepsis",
        category: "Physician Assistantship (PA)",
        title: "Structured Sepsis Recognition & Acute Workup",
        script:
            "Suspect sepsis early in any patient with infection plus acute organ dysfunction or haemodynamic instability. Prioritize airway, breathing, and circulation, obtain focused history and examination, draw appropriate cultures and baseline labs promptly, start empirical antimicrobials per Ghana Standard Treatment Guidelines, resuscitate fluids cautiously while monitoring urine output and vital trends, and escalate or refer unstable patients without delay.",
    },
    {
        id: "pa-dka",
        category: "Physician Assistantship (PA)",
        title: "Diabetic Ketoacidosis Assessment Priorities",
        script:
            "In suspected diabetic ketoacidosis, confirm hyperglycaemia, ketonaemia or ketonuria, and metabolic acidosis while actively searching for precipitating triggers such as infection or missed therapy. Assess dehydration, mental status, and electrolytes early, initiate controlled intravenous fluid replacement and insulin according to Ghana STGs, monitor potassium and glucose serially, and arrange urgent higher-level care when indicated.",
    },
    {
        id: "pa-differential",
        category: "Physician Assistantship (PA)",
        title: "Clinical Reasoning & Red-Flag Triage",
        script:
            "Strong Physician Assistant consultation follows disciplined diagnostic reasoning. Anchor your focused history on onset, severity, progression, and systemic features. Build a ranked differential diagnosis covering both the most likely condition and dangerous must-not-miss causes. Order targeted investigations rather than shotgun testing, treat according to verified guidelines, document clearly, and arrange timely specialist referral for red flags.",
    },
]

export default function WardWalkAudioPlayer() {
    const { user } = useAuth()
    const isAllied = Boolean(user?.program && isAlliedHealthProgram(user.program))
    const isPa = Boolean(user?.program && getRegulatoryCouncilCode(user.program) === "MDC")
    const defaultTracks = isPa ? MDC_AUDIO_TRACKS : isAllied ? AHPC_AUDIO_TRACKS : NMC_AUDIO_TRACKS
    const [tracks, setTracks] = useState<AudioTrack[]>(defaultTracks)
    const [activeIndex, setActiveIndex] = useState(0)
    const [speaking, setSpeaking] = useState(false)
    const [rate, setRate] = useState(1.0)
    const offlinePacks = listOfflinePacks()

    useEffect(() => {
        setTracks(defaultTracks)
        setActiveIndex(0)
        if (isAllied) return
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
                    setTracks([...mapped, ...defaultTracks])
                }
            })
            .catch(() => {})
    }, [isAllied, isPa])

    const currentTrack = tracks[activeIndex % tracks.length] || defaultTracks[0]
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
          src={isAllied ? "/images/features/allied-audio-banner.jpg" : "/images/features/ward-audio.jpg"}
          onError={(e) => { e.currentTarget.style.display = "none" }}
          alt={isAllied ? "Student listening to Campus Study Audio" : "Student listening to Ward Walk Audio on campus"}
          className="h-full w-full object-cover opacity-85"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-950/80 via-slate-950/40 to-transparent flex items-end p-3.5">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-wider text-teal-300">Hands-Free Revision</span>
            <p className="text-sm sm:text-base font-black text-white">{isPa ? "PA Clinical Audio Player" : isAllied ? "Allied Health Audio Player" : "Ward Walk Audio Player"}</p>
          </div>
        </div>
      </div>
        <section className="rounded-2xl border border-border bg-white p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <div className="flex items-center gap-2">
                        <span className="rounded-full bg-brand-50 px-2.5 py-0.5 text-xs font-bold text-brand-700">
                            {isAllied ? "🎧 Study Audio & Offline Ready" : "🎧 Ward-Walk Audio & Offline Ready"}
                        </span>
                        {offlinePacks.length > 0 && (
                            <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-bold text-emerald-700">
                                {offlinePacks.length} Offline Course Pack{offlinePacks.length === 1 ? "" : "s"} Saved
                            </span>
                        )}
                    </div>
                    <h2 className="mt-1 text-base font-bold text-on-surface">
                        {isAllied && !isPa ? "Hands-Free Allied Health Audio Revision" : "Hands-Free Clinical Audio Revision"}
                    </h2>
                    <p className="text-sm text-gray-600">
                        {isPa ? "Listen to high-yield MDC Physician Assistant clinical pearls with earphones while revising on campus." : isAllied ? "Listen to high-yield AHPC discipline pearls with earphones while commuting or revising on campus." : "Listen to high-yield NMC clinical pearls with earphones while walking to the ward or hostel."}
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