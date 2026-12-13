import { useState } from "react"

export type SixProgramFilter = "ALL" | "RGN" | "RM" | "RPN" | "CHN" | "NAC" | "NAP"

interface Hotspot {
    id: string
    label: string
    x: number
    y: number
    detail: string
}

interface DiagramEntry {
    id: string
    program: Exclude<SixProgramFilter, "ALL">
    programBadge: string
    title: string
    subtitle: string
    clinicalNote: string
    hotspots: Hotspot[]
}

const DIAGRAMS: DiagramEntry[] = [
    {
        id: "rgn-ecg-conduction",
        program: "RGN",
        programBadge: "RGN • Adult & Med-Surg",
        title: "Cardiac Conduction & Precordial ECG Leads",
        subtitle: "Impulse pathway from SA node to Purkinje fibres plus V1–V6 chest lead landmarks",
        clinicalNote: "Always check patient rhythm, BP, and chest pain urgency before recording a 12-lead ECG.",
        hotspots: [
            { id: "h1", label: "1", x: 110, y: 78, detail: "SA Node (pacemaker): initiates impulse at 60–100 bpm; generates P wave." },
            { id: "h2", label: "2", x: 148, y: 128, detail: "AV Node & Bundle of His: physiological delay (~0.12–0.20s PR interval) allowing ventricular filling." },
            { id: "h3", label: "3", x: 185, y: 185, detail: "Bundle Branches & Purkinje Fibres: rapid ventricular depolarisation (QRS complex)." },
            { id: "h4", label: "4", x: 315, y: 112, detail: "V1 & V2: 4th intercostal space, right & left sternal borders (septal / RV view)." },
            { id: "h5", label: "5", x: 355, y: 165, detail: "V4–V6: V4 at 5th ICS midclavicular line; V5 & V6 along anterior/mid-axillary line (lateral LV)." },
        ],
    },
    {
        id: "rm-partograph-zones",
        program: "RM",
        programBadge: "RM • Midwifery",
        title: "WHO Partograph Cervical Dilatation Zones",
        subtitle: "Active phase starts at 4 cm; Alert Line (1 cm/hr) and 4-hour Action Line",
        clinicalNote: "Crossing the Alert Line requires close monitoring or referral; crossing the Action Line demands urgent obstetric intervention.",
        hotspots: [
            { id: "p1", label: "1", x: 120, y: 170, detail: "Latent Phase (<4 cm): regular contractions with cervical effacement and slow dilatation." },
            { id: "p2", label: "2", x: 185, y: 145, detail: "Active Phase Entry (4 cm): plot cervical dilatation with 'X' on the Alert Line." },
            { id: "p3", label: "3", x: 255, y: 95, detail: "Alert Line (1 cm/hr slope): progress slower than this signals potential delay." },
            { id: "p4", label: "4", x: 345, y: 95, detail: "Action Line (4 hours right of Alert Line): transfer/augment/expedite delivery per protocol." },
        ],
    },
    {
        id: "rpn-dopamine-tracts",
        program: "RPN",
        programBadge: "RPN • Mental Health",
        title: "Four Major CNS Dopamine Pathways",
        subtitle: "How antipsychotic D2 blockade treats psychosis while causing EPS or hyperprolactinaemia",
        clinicalNote: "High-potency D2 blockade in nigrostriatal and tuberoinfundibular tracts explains acute dystonia, akathisia, and galactorrhoea.",
        hotspots: [
            { id: "d1", label: "1", x: 145, y: 95, detail: "Mesolimbic Pathway: excess dopamine linked to positive symptoms (hallucinations, delusions)." },
            { id: "d2", label: "2", x: 245, y: 78, detail: "Mesocortical Pathway: low dopamine linked to negative & cognitive symptoms (avolition, flat affect)." },
            { id: "d3", label: "3", x: 185, y: 148, detail: "Nigrostriatal Tract: motor control; blockade causes dystonia, akathisia, parkinsonism, tardive dyskinesia." },
            { id: "d4", label: "4", x: 195, y: 195, detail: "Tuberoinfundibular Tract: inhibits prolactin release; blockade causes hyperprolactinaemia & amenorrhoea." },
        ],
    },
    {
        id: "chn-cold-chain-vvm",
        program: "CHN",
        programBadge: "CHN • Community Health",
        title: "EPI Cold-Chain & Vaccine Vial Monitor (VVM)",
        subtitle: "Safe vaccine placement (+2°C to +8°C) and inner-square vs. outer-circle heat exposure rules",
        clinicalNote: "Never freeze DPT, HepB, Pentavalent, Rotavirus, or PCV vaccines; discard any vial where inner square matches or darkens past outer circle.",
        hotspots: [
            { id: "c1", label: "1", x: 130, y: 88, detail: "Top / Freezer Compartment: ice packs & freeze-sensitive OPV/Measles as specified by cold-chain chart." },
            { id: "c2", label: "2", x: 130, y: 155, detail: "Main Refrigerator Shelves (+2°C to +8°C): keep thermometer on middle shelf; leave airflow gaps." },
            { id: "c3", label: "3", x: 295, y: 105, detail: "VVM Stages 1 & 2 (Inner square lighter than outer circle): SAFE to use before expiry." },
            { id: "c4", label: "4", x: 295, y: 168, detail: "VVM Stages 3 & 4 (Inner square equal to or darker than outer circle): UNSAFE — discard immediately." },
        ],
    },
    {
        id: "nac-im-injection-site",
        program: "NAC",
        programBadge: "NAC • Clinical Care",
        title: "IM Injection Landmarks & Z-Track Technique",
        subtitle: "Safe site selection and tissue displacement to prevent medication leakage into subcutaneous fat",
        clinicalNote: "Pull skin/subcutaneous tissue 1.5–2 cm laterally or downward before needle insertion; release tension immediately after withdrawing needle.",
        hotspots: [
            { id: "n1", label: "1", x: 125, y: 95, detail: "Deltoid Landmark: 2–3 fingerbreadths below acromion process; avoid radial nerve & acromial artery." },
            { id: "n2", label: "2", x: 125, y: 168, detail: "Ventrogluteal Site: index finger on ASIS, middle finger spread along iliac crest; safe for larger volumes." },
            { id: "n3", label: "3", x: 295, y: 110, detail: "Skin Displacement (Z-Track): holds tract offset so irritating/iron/depot drugs stay deep in muscle." },
            { id: "n4", label: "4", x: 330, y: 175, detail: "Post-Withdrawal Seal: tract shifts back into alignment, sealing puncture path without rubbing site." },
        ],
    },
    {
        id: "nap-paediatric-dehydration",
        program: "NAP",
        programBadge: "NAP • Preventive Care",
        title: "IMNCI Dehydration Triage (Plan A, B & C)",
        subtitle: "Rapid clinical signs for some dehydration vs. severe dehydration in under-5 children",
        clinicalNote: "Assess general condition, eyes, thirst/drinking ability, and skin pinch return before choosing Plan A, B, or C.",
        hotspots: [
            { id: "m1", label: "1", x: 125, y: 92, detail: "General State: alert/restless (Some dehydration) vs. lethargic/unconscious/floppy (Severe dehydration)." },
            { id: "m2", label: "2", x: 125, y: 165, detail: "Thirst & Eyes: sunken eyes + drinks eagerly (Plan B ORS) vs. drinks poorly/unable (Plan C urgent IV/referral)." },
            { id: "m3", label: "3", x: 310, y: 105, detail: "Skin Pinch: goes back slowly (<2s) = Some dehydration; very slowly (>2s) = Severe dehydration." },
            { id: "m4", label: "4", x: 310, y: 172, detail: "Action & Counselling: ORS + zinc + feeding advice (A/B) or immediate resuscitation/referral (C)." },
        ],
    },
]

interface Props {
    selectedProgram?: SixProgramFilter
}

export default function ClinicalDiagramsAtlas({ selectedProgram = "ALL" }: Props) {
    const [activeProgram, setActiveProgram] = useState<SixProgramFilter>(selectedProgram)
    const [activeDiagramId, setActiveDiagramId] = useState<string>(DIAGRAMS[0].id)
    const [selectedHotspotId, setSelectedHotspotId] = useState<string>(DIAGRAMS[0].hotspots[0].id)

    const visibleDiagrams =
        activeProgram === "ALL" ? DIAGRAMS : DIAGRAMS.filter((d) => d.program === activeProgram)

    const currentDiagram =
        visibleDiagrams.find((d) => d.id === activeDiagramId) || visibleDiagrams[0] || DIAGRAMS[0]

    const currentHotspot =
        currentDiagram.hotspots.find((h) => h.id === selectedHotspotId) || currentDiagram.hotspots[0]

    function handleSelectDiagram(d: DiagramEntry) {
        setActiveDiagramId(d.id)
        setSelectedHotspotId(d.hotspots[0]?.id || "")
    }

    return (
        <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                    <h2 className="text-lg font-bold text-on-surface">
                        Clinical &amp; Anatomical Diagram Atlas (All 13 Health Programmes)
                    </h2>
                    <p className="text-sm text-on-surface-muted">
                        Click numbered callout pins on any diagram to inspect exam landmarks and nursing care notes.
                    </p>
                </div>
                <button
                    type="button"
                    onClick={() => window.print()}
                    className="rounded-lg border border-border bg-white px-3 py-1.5 text-xs font-semibold text-on-surface hover:bg-surface-subtle print:hidden"
                >
                    Print / Save Diagram
                </button>
            </div>

            {/* 6-Programme Filter Pills */}
            <div className="flex flex-wrap gap-2">
                {(["ALL", "RGN", "RM", "RPN", "CHN", "NAC", "NAP"] as SixProgramFilter[]).map((code) => (
                    <button
                        key={code}
                        type="button"
                        onClick={() => {
                            setActiveProgram(code)
                            const nextList = code === "ALL" ? DIAGRAMS : DIAGRAMS.filter((x) => x.program === code)
                            if (nextList[0]) {
                                setActiveDiagramId(nextList[0].id)
                                setSelectedHotspotId(nextList[0].hotspots[0]?.id || "")
                            }
                        }}
                        className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                            activeProgram === code
                                ? "bg-brand-primary text-white"
                                : "border border-border bg-white text-on-surface hover:bg-surface-subtle"
                        }`}
                    >
                        {code === "ALL" ? "All Programmes" : code}
                    </button>
                ))}
            </div>

            {/* Diagram Switcher Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {visibleDiagrams.map((d) => {
                    const selected = d.id === currentDiagram.id
                    return (
                        <button
                            key={d.id}
                            type="button"
                            onClick={() => handleSelectDiagram(d)}
                            className={`text-left rounded-xl border p-3.5 transition ${
                                selected
                                    ? "border-brand-primary bg-brand-primary/5 shadow-sm"
                                    : "border-border bg-white hover:border-brand-primary/50"
                            }`}
                        >
                            <span className="inline-block rounded-full bg-brand-primary/10 px-2 py-0.5 text-[11px] font-bold text-brand-primary">
                                {d.programBadge}
                            </span>
                            <div className="mt-1.5 text-sm font-bold text-on-surface">{d.title}</div>
                            <div className="mt-0.5 text-xs text-on-surface-muted line-clamp-2">{d.subtitle}</div>
                        </button>
                    )
                })}
            </div>

            {/* Interactive SVG Canvas + Callout Inspector */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 rounded-2xl border border-border bg-white p-5 shadow-sm">
                <div className="lg:col-span-7 flex flex-col justify-between">
                    <div>
                        <div className="flex items-center justify-between gap-2 mb-2">
                            <span className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                                {currentDiagram.programBadge}
                            </span>
                            <span className="text-xs text-on-surface-muted">
                                {currentDiagram.hotspots.length} interactive callouts
                            </span>
                        </div>
                        <h3 className="text-base font-bold text-on-surface">{currentDiagram.title}</h3>
                        <p className="text-xs text-on-surface-muted mt-0.5">{currentDiagram.subtitle}</p>
                    </div>

                    <div className="mt-4 rounded-xl border border-border bg-surface-subtle p-3">
                        <svg
                            viewBox="0 0 420 230"
                            className="w-full h-auto rounded-lg bg-white border border-border/70"
                            role="img"
                            aria-label={currentDiagram.title}
                        >
                            {/* Left & Right Clinical Panels */}
                            <rect x="28" y="24" width="175" height="182" rx="12" fill="#f8fafc" stroke="#cbd5e1" strokeWidth="1.5" />
                            <rect x="217" y="24" width="175" height="182" rx="12" fill="#f0fdf4" stroke="#bbf7d0" strokeWidth="1.5" />

                            {/* Subtle ECG / Clinical Trace Accent */}
                            <polyline
                                points="48,125 78,125 90,92 104,162 118,62 132,175 145,125 182,125"
                                fill="none"
                                stroke="#0d9488"
                                strokeWidth="2.5"
                                opacity="0.45"
                            />
                            <line x1="236" y1="184" x2="372" y2="62" stroke="#16a34a" strokeWidth="2.5" strokeDasharray="6 4" opacity="0.55" />
                            <line x1="268" y1="184" x2="385" y2="80" stroke="#dc2626" strokeWidth="2.5" opacity="0.55" />

                            {/* Interactive Hotspot Pins */}
                            {currentDiagram.hotspots.map((spot) => {
                                const isActive = spot.id === currentHotspot?.id
                                return (
                                    <g
                                        key={spot.id}
                                        onClick={() => setSelectedHotspotId(spot.id)}
                                        className="cursor-pointer"
                                    >
                                        <circle
                                            cx={spot.x}
                                            cy={spot.y}
                                            r={isActive ? 16 : 13}
                                            fill={isActive ? "#0f766e" : "#1e293b"}
                                            stroke="#ffffff"
                                            strokeWidth="2.5"
                                        />
                                        <text
                                            x={spot.x}
                                            y={spot.y + 4.5}
                                            textAnchor="middle"
                                            fill="#ffffff"
                                            fontSize="11"
                                            fontWeight="700"
                                        >
                                            {spot.label}
                                        </text>
                                    </g>
                                )
                            })}
                        </svg>
                    </div>
                </div>

                <div className="lg:col-span-5 flex flex-col justify-between space-y-4">
                    <div className="rounded-xl border border-brand-primary/30 bg-brand-primary/5 p-4">
                        <div className="text-xs font-bold uppercase tracking-wider text-brand-primary">
                            Selected Landmark #{currentHotspot?.label}
                        </div>
                        <p className="mt-2 text-sm leading-relaxed text-on-surface font-medium">
                            {currentHotspot?.detail}
                        </p>
                    </div>

                    <div className="space-y-1.5">
                        <div className="text-xs font-semibold text-on-surface-muted uppercase tracking-wider">
                            All Landmarks in This Diagram
                        </div>
                        <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                            {currentDiagram.hotspots.map((spot) => {
                                const active = spot.id === currentHotspot?.id
                                return (
                                    <button
                                        key={spot.id}
                                        type="button"
                                        onClick={() => setSelectedHotspotId(spot.id)}
                                        className={`w-full text-left rounded-lg px-3 py-2 text-xs transition flex items-start gap-2 ${
                                            active
                                                ? "bg-brand-primary text-white font-semibold"
                                                : "bg-surface-subtle text-on-surface hover:bg-border/40"
                                        }`}
                                    >
                                        <span className="font-bold shrink-0">[{spot.label}]</span>
                                        <span>{spot.detail}</span>
                                    </button>
                                )
                            })}
                        </div>
                    </div>

                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-950">
                        <span className="font-bold">Exam Pearl:</span> {currentDiagram.clinicalNote}
                    </div>
                </div>
            </div>
        </div>
    )
}
