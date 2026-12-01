import { useEffect, useRef, useState } from "react"

interface OsceRubricStep {
    id: string
    phase: "Preparation" | "Execution" | "Post-Procedure"
    action: string
    marks: number
    criticalFail?: boolean
    rationale: string
}

interface OsceStation {
    id: string
    title: string
    programs: string
    durationSec: number
    scenario: string
    criticalWarning: string
    steps: OsceRubricStep[]
}

const OSCE_STATIONS: OsceStation[] = [
    {
        id: "osce-wound-dressing",
        title: "Aseptic Surgical Wound Dressing",
        programs: "RGN • NAC",
        durationSec: 600,
        scenario: "A post-laparotomy patient on Day 3 has mild serosanguinous drainage on an abdominal dressing. Perform aseptic dressing change and wound assessment.",
        criticalWarning: "Breaking sterile field without re-gloving/re-starting or failing to perform hand hygiene is an automatic safety failure.",
        steps: [
            { id: "w1", phase: "Preparation", action: "Perform hand hygiene, explain procedure, and screen/position patient comfortably.", marks: 2, criticalFail: true, rationale: "Infection prevention and informed consent protect patient dignity and prevent SSI." },
            { id: "w2", phase: "Execution", action: "Don clean gloves, loosen tape toward wound, and remove old dressing carefully without contaminating wound.", marks: 2, rationale: "Pulling toward the wound lifts contaminated dressing across the incision line." },
            { id: "w3", phase: "Execution", action: "Assess incision edges for erythema, dehiscence, warmth, odour, or purulent exudate.", marks: 2, rationale: "Early detection catches surgical site infection or wound separation promptly." },
            { id: "w4", phase: "Execution", action: "Don sterile gloves; cleanse from least contaminated (incision/centre) to most contaminated (periphery) using one swab per stroke.", marks: 3, criticalFail: true, rationale: "Wiping inward reintroduces skin flora into the sterile incision line." },
            { id: "w5", phase: "Post-Procedure", action: "Apply sterile gauze and secure dressing; dispose of sharps/infectious waste safely and document findings.", marks: 2, rationale: "Proper waste segregation prevents needlestick and ward cross-contamination." },
        ],
    },
    {
        id: "osce-tepid-sponging",
        title: "Tepid Sponging for Febrile Child",
        programs: "RGN • NAP • CHN",
        durationSec: 600,
        scenario: "A 2-year-old child presents with fever (39.4°C) and irritability. Perform safe tepid sponging alongside antipyretic/referral care.",
        criticalWarning: "Using cold/ice water or alcohol causes shivering/vasoconstriction and rebound temperature rise—automatic fail.",
        steps: [
            { id: "t1", phase: "Preparation", action: "Verify temperature, explain to caregiver, and prepare tepid water (approx. 27–32°C / lukewarm, never icy or alcohol).", marks: 2, criticalFail: true, rationale: "Cold water or alcohol triggers shivering and peripheral vasoconstriction, trapping heat." },
            { id: "t2", phase: "Execution", action: "Remove excess clothing while maintaining privacy; place protective sheet under child.", marks: 2, rationale: "Allows evaporative and conductive heat loss without chilling." },
            { id: "t3", phase: "Execution", action: "Gently sponge forehead, neck, axillae, groin, and extremities using moistened cloths without rubbing harshly.", marks: 3, rationale: "Major superficial vessels in axillae and groin aid conductive heat transfer." },
            { id: "t4", phase: "Post-Procedure", action: "Pat dry gently, dress in light breathable clothing, recheck temperature after 20–30 min, and watch for shivering/convulsions.", marks: 3, criticalFail: true, rationale: "Stop sponging immediately if shivering occurs to prevent metabolic heat surge." },
        ],
    },
    {
        id: "osce-z-track-im",
        title: "IM Z-Track Depot Antipsychotic Injection",
        programs: "RPN • RGN",
        durationSec: 600,
        scenario: "Administer a prescribed deep intramuscular depot antipsychotic injection in the ventrogluteal or gluteal site using Z-track technique.",
        criticalWarning: "Failing to aspirate before injecting or injecting directly into a vessel/nerve site is a critical safety violation.",
        steps: [
            { id: "z1", phase: "Preparation", action: "Check rights of medication, verify order/expiry/clarity, and draw up exact prescribed volume.", marks: 2, criticalFail: true, rationale: "Prevents wrong drug, wrong dose, or expired depot formulation." },
            { id: "z2", phase: "Preparation", action: "Identify safe IM landmark (ventrogluteal or upper-outer quadrant) and cleanse skin in expanding circles.", marks: 2, rationale: "Avoids sciatic nerve and major blood vessels." },
            { id: "z3", phase: "Execution", action: "Pull skin and subcutaneous tissue 1.5–2 cm laterally/downward with non-dominant hand; insert needle at 90° and aspirate.", marks: 3, criticalFail: true, rationale: "Z-track displacement prevents medication reflux into subcutaneous tissue; aspiration checks intravascular placement." },
            { id: "z4", phase: "Post-Procedure", action: "Inject slowly (~1 mL/10s), wait briefly, withdraw needle, release skin traction immediately, and do NOT massage depot site.", marks: 3, rationale: "Releasing traction seals the needle track; massaging a depot injection alters absorption rate." },
        ],
    },
    {
        id: "osce-ng-tube",
        title: "Nasogastric (NG) Tube Insertion & Verification",
        programs: "RGN • NAC",
        durationSec: 600,
        scenario: "Insert a nasogastric tube for enteral feeding/decompression in an alert cooperative adult patient and verify placement before use.",
        criticalWarning: "Confirming placement solely by 'whoosh' air auscultation or feeding before safe verification is a critical safety fail.",
        steps: [
            { id: "g1", phase: "Preparation", action: "Measure NEX (nose-ear-xiphoid) distance, mark length, and lubricate distal tip with water-soluble gel.", marks: 2, rationale: "Accurate NEX measurement estimates gastric entry length and avoids coiled placement." },
            { id: "g2", phase: "Execution", action: "Position patient upright/Fowler's (unless contraindicated), advance gently along nasal floor, and have patient sip water/swallow as tube passes pharynx.", marks: 3, criticalFail: true, rationale: "Swallowing closes the glottis and guides the tube into the oesophagus rather than the trachea." },
            { id: "g3", phase: "Execution", action: "Stop immediately if patient coughs persistently, chokes, or develops respiratory distress/cyanosis.", marks: 2, criticalFail: true, rationale: "Indicates possible tracheal/bronchial misplacement." },
            { id: "g4", phase: "Post-Procedure", action: "Anchor tube securely without tension on nares and verify gastric placement per facility/clinical protocol before feeding/meds.", marks: 3, rationale: "Prevents nasal necrosis and inadvertent pulmonary aspiration." },
        ],
    },
    {
        id: "osce-partograph-action",
        title: "WHO Partograph Plotting & Labour Triage",
        programs: "RM • CHN",
        durationSec: 600,
        scenario: "A gravida 2 para 1 in active labour is at 5 cm cervical dilatation at 08:00. Plot progress and decide next midwifery action.",
        criticalWarning: "Missing fetal heart rate abnormalities, obstructed labour signs, or failing to escalate at the Action Line is a critical fail.",
        steps: [
            { id: "p1", phase: "Preparation", action: "Confirm active phase criteria (regular contractions + cervical dilatation ≥ 4 cm) and plot initial dilatation with 'X' on the Alert Line.", marks: 2, rationale: "Active phase plotting establishes baseline cervical progress rate." },
            { id: "p2", phase: "Execution", action: "Record fetal heart rate every 30 min, contraction frequency/duration every 30 min, and maternal BP/pulse/urine output.", marks: 3, criticalFail: true, rationale: "Continuous surveillance detects fetal hypoxia and maternal exhaustion early." },
            { id: "p3", phase: "Execution", action: "Assess liquor status (clear, meconium-stained, blood-stained, or membranes intact) and caput/moulding.", marks: 2, rationale: "Thick meconium or increasing moulding/caput warns of cephalopelvic disproportion or distress." },
            { id: "p4", phase: "Post-Procedure", action: "Interpret plotting relative to Alert and Action lines and escalate/refer promptly per Ghana Safe Motherhood / WHO protocol.", marks: 3, criticalFail: true, rationale: "Timely action prevents prolonged/obstructed labour, uterine rupture, and birth asphyxia." },
        ],
    },
    {
        id: "osce-newborn-resus",
        title: "Newborn Resuscitation — Golden Minute (HBB)",
        programs: "RM • CHN • NAP",
        durationSec: 600,
        scenario: "A term newborn delivered through clear amniotic fluid is limp and not crying at birth. Execute initial drying, stimulation, and airway steps.",
        criticalWarning: "Delaying ventilation past the Golden Minute or failing to clear airway/stimulate properly is a critical safety fail.",
        steps: [
            { id: "b1", phase: "Preparation", action: "Call for help, note birth time, dry baby thoroughly with warm towel, and discard wet linen.", marks: 2, criticalFail: true, rationale: "Prevents rapid evaporative and conductive heat loss." },
            { id: "b2", phase: "Execution", action: "Position head in neutral ('sniffing') position, clear secretions gently if needed, and stimulate back/soles.", marks: 3, rationale: "Opens airway and stimulates spontaneous breathing without over-suctioning." },
            { id: "b3", phase: "Execution", action: "Assess breathing and heart rate within the first 60 seconds; initiate bag-and-mask ventilation if apnoeic/gasping or HR < 100 bpm.", marks: 3, criticalFail: true, rationale: "The Golden Minute sets the window for effective initial resuscitation." },
            { id: "b4", phase: "Post-Procedure", action: "Monitor chest rise, heart rate response, warmth, and communicate clearly with mother/team.", marks: 2, rationale: "Visible chest rise confirms effective lung inflation." },
        ],
    },
]

function formatClock(totalSec: number): string {
    const mins = Math.floor(Math.max(0, totalSec) / 60)
    const secs = Math.max(0, totalSec) % 60
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
}

export default function OsceStationSimulator() {
    const [selectedId, setSelectedId] = useState<string>(OSCE_STATIONS[0].id)
    const station = OSCE_STATIONS.find((s) => s.id === selectedId) || OSCE_STATIONS[0]

    const [elapsedSec, setElapsedSec] = useState<number>(0)
    const [running, setRunning] = useState<boolean>(false)
    const [checkedIds, setCheckedIds] = useState<Record<string, boolean>>({})
    const [submitted, setSubmitted] = useState<boolean>(false)
    const [bellNotice, setBellNotice] = useState<string>("")

    const warnedTwoMinRef = useRef<boolean>(false)
    const rangEndRef = useRef<boolean>(false)

    function playStationBell(kind: "warning" | "end") {
        setBellNotice(
            kind === "warning"
                ? "🔔 Station Bell: 2 minutes remaining in this OSCE station!"
                : "🔔 Station Bell: Time is up (10:00) — complete your station notes or submit rubric."
        )
        try {
            const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
            if (!AudioCtx) return
            const ctx = new AudioCtx()
            const notes = kind === "warning" ? [784, 784] : [880, 659, 880]
            notes.forEach((freq, idx) => {
                const osc = ctx.createOscillator()
                const gain = ctx.createGain()
                osc.type = "sine"
                osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.25)
                gain.gain.setValueAtTime(0.18, ctx.currentTime + idx * 0.25)
                gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.25 + 0.22)
                osc.connect(gain)
                gain.connect(ctx.destination)
                osc.start(ctx.currentTime + idx * 0.25)
                osc.stop(ctx.currentTime + idx * 0.25 + 0.24)
            })
        } catch {
            // AudioContext blocked before gesture is handled gracefully via visual bell banner
        }
    }

    useEffect(() => {
        if (!running) return
        const id = window.setInterval(() => {
            setElapsedSec((prev) => {
                const next = prev + 1
                const remaining = station.durationSec - next
                if (remaining === 120 && !warnedTwoMinRef.current) {
                    warnedTwoMinRef.current = true
                    playStationBell("warning")
                }
                if (next >= station.durationSec && !rangEndRef.current) {
                    rangEndRef.current = true
                    setRunning(false)
                    playStationBell("end")
                }
                return Math.min(station.durationSec, next)
            })
        }, 1000)
        return () => window.clearInterval(id)
    }, [running, station.durationSec])

    function selectStation(id: string) {
        setSelectedId(id)
        setElapsedSec(0)
        setRunning(false)
        setCheckedIds({})
        setSubmitted(false)
        setBellNotice("")
        warnedTwoMinRef.current = false
        rangEndRef.current = false
    }

    function toggleStep(stepId: string) {
        setCheckedIds((prev) => ({ ...prev, [stepId]: !prev[stepId] }))
    }

    const totalMarks = station.steps.reduce((acc, s) => acc + s.marks, 0)
    const earnedMarks = station.steps.reduce((acc, s) => (checkedIds[s.id] ? acc + s.marks : acc), 0)
    const missedCriticalSteps = station.steps.filter((s) => s.criticalFail && !checkedIds[s.id])
    const pct = totalMarks > 0 ? Math.round((earnedMarks / totalMarks) * 100) : 0
    const passed = pct >= 70 && missedCriticalSteps.length === 0
    const remainingSec = Math.max(0, station.durationSec - elapsedSec)

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-bold text-on-surface">
                        OSCE Practical Station Simulator (Station Bell + Auto-Fail Rubrics)
                    </h2>
                    <p className="text-sm text-on-surface-muted">
                        Rehearse 10-minute NMC stations with automatic 2-minute warning and end-of-station bells.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => playStationBell("warning")}
                    className="rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-subtle"
                >
                    🔔 Test Station Bell
                </button>
            </div>

            {bellNotice && (
                <div className="rounded-xl border border-amber-300 bg-amber-50 px-4 py-2.5 text-sm font-semibold text-amber-950">
                    {bellNotice}
                </div>
            )}

            {/* Station Selector Pills */}
            <div className="flex flex-wrap gap-2">
                {OSCE_STATIONS.map((s) => (
                    <button
                        key={s.id}
                        type="button"
                        onClick={() => selectStation(s.id)}
                        className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                            s.id === station.id
                                ? "border-brand-primary bg-brand-700 hover:bg-brand-800 text-white font-semibold"
                                : "border-border bg-white text-on-surface hover:bg-surface-subtle"
                        }`}
                    >
                        <div>{s.title}</div>
                        <div className={`text-[10px] ${s.id === station.id ? "text-white/80" : "text-on-surface-muted"}`}>
                            {s.programs}
                        </div>
                    </button>
                ))}
            </div>

            {/* Station Timer & Scenario Card */}
            <div className="rounded-2xl border border-border bg-white p-5 shadow-sm space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-border pb-4">
                    <div>
                        <span className="inline-block rounded-full bg-brand-700 hover:bg-brand-800/10 px-2.5 py-0.5 text-xs font-bold text-brand-primary">
                            {station.programs}
                        </span>
                        <h3 className="mt-1 text-base font-bold text-on-surface">{station.title}</h3>
                        <p className="mt-1 text-sm text-on-surface-muted">{station.scenario}</p>
                    </div>

                    <div className="flex items-center gap-3 bg-surface-subtle rounded-xl px-4 py-3 border border-border">
                        <div>
                            <div className="text-[11px] uppercase tracking-wider text-on-surface-muted font-semibold">
                                Remaining
                            </div>
                            <div className={`text-2xl font-mono font-bold ${remainingSec <= 120 ? "text-red-600" : "text-on-surface"}`}>
                                {formatClock(remainingSec)}
                            </div>
                        </div>
                        <div className="flex gap-1.5">
                            <button
                                type="button"
                                onClick={() => setRunning((r) => !r)}
                                className="rounded-lg bg-brand-700 hover:bg-brand-800 px-3 py-1.5 text-xs font-semibold text-white hover:opacity-95"
                            >
                                {running ? "Pause" : "Start"}
                            </button>
                            <button
                                type="button"
                                onClick={() => selectStation(station.id)}
                                className="rounded-lg border border-border bg-white px-2.5 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-subtle"
                            >
                                Reset
                            </button>
                        </div>
                    </div>
                </div>

                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-2.5 text-xs text-red-900">
                    <span className="font-bold">Critical Safety Alert:</span> {station.criticalWarning}
                </div>

                {/* Rubric Checklist */}
                <div className="space-y-2.5">
                    {station.steps.map((step, index) => {
                        const checked = Boolean(checkedIds[step.id])
                        const missedCrit = submitted && step.criticalFail && !checked
                        return (
                            <label
                                key={step.id}
                                className={`flex items-start gap-3 rounded-xl border p-3.5 cursor-pointer transition ${
                                    missedCrit
                                        ? "border-red-400 bg-red-50/80"
                                        : checked
                                        ? "border-emerald-300 bg-emerald-50/50"
                                        : "border-border bg-white hover:bg-surface-subtle"
                                }`}
                            >
                                <input
                                    type="checkbox"
                                    checked={checked}
                                    onChange={() => toggleStep(step.id)}
                                    className="mt-1 h-4 w-4 rounded border-border text-brand-primary focus:ring-brand-primary"
                                />
                                <div className="flex-1 min-w-0">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="text-xs font-bold text-on-surface-muted">
                                            Step {index + 1} • {step.phase} ({step.marks} marks)
                                        </span>
                                        {step.criticalFail && (
                                            <span className="rounded-full bg-red-600 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                                                Auto-Fail if Missed
                                            </span>
                                        )}
                                    </div>
                                    <div className="mt-1 text-sm font-medium text-on-surface">{step.action}</div>
                                    {submitted && (
                                        <div className="mt-1 text-xs text-on-surface-muted">
                                            <span className="font-semibold text-on-surface">Rationale:</span> {step.rationale}
                                        </div>
                                    )}
                                </div>
                            </label>
                        )
                    })}
                </div>

                <div className="flex flex-wrap items-center justify-between gap-4 pt-2">
                    <button
                        type="button"
                        onClick={() => setSubmitted(true)}
                        className="rounded-xl bg-brand-700 hover:bg-brand-800 px-5 py-2.5 text-sm font-semibold text-white shadow-sm hover:opacity-95"
                    >
                        Grade OSCE Station
                    </button>

                    {submitted && (
                        <div className="flex flex-wrap items-center gap-3">
                            <span
                                className={`rounded-full px-3 py-1 text-xs font-bold ${
                                    passed ? "bg-emerald-100 text-emerald-800" : "bg-red-100 text-red-800"
                                }`}
                            >
                                {passed ? "STATION PASSED" : "STATION DID NOT PASS"} — {earnedMarks}/{totalMarks} ({pct}%)
                            </span>
                            {missedCriticalSteps.length > 0 && (
                                <span className="text-xs font-semibold text-red-700">
                                    {missedCriticalSteps.length} critical safety step(s) missed
                                </span>
                            )}
                        </div>
                    )}
                </div>
            </div>
        </div>
    )
}
