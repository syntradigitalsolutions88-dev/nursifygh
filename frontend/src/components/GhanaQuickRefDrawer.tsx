import { useEffect, useState } from "react"
import WardLanguageBridge from "./WardLanguageBridge"

type RefCategory =
    | "GHS STGs"
    | "Labs & Vitals"
    | "NANDA Linkages"
    | "Antidotes"
    | "Ghana Acts"
    | "EPI & Child"
    | "Maternal & IMCI"
    | "Ward Languages"

interface QuickRefCard {
    category: RefCategory
    badge: string
    yearOrTag: string
    title: string
    clinicalRule: string
    examFocus: string
}

interface Props {
    open: boolean
    onClose: () => void
    initialCategory?: string
}

const QUICK_REF_CARDS: QuickRefCard[] = [
    // GHS STGs
    {
        category: "GHS STGs",
        badge: "GHS STG • Malaria",
        yearOrTag: "First-Line ACT",
        title: "Uncomplicated & Severe Malaria Treatment (Ghana STG)",
        clinicalRule: "Uncomplicated malaria: Artemether-Lumefantrine (AL) or Artesunate-Amodiaquine (AA) or Dihydroartemisinin-Piperaquine (DHAP) for 3 days after parasitological confirmation (RDT/microscopy). Severe malaria: Parenteral Artesunate 2.4 mg/kg IV/IM (3.0 mg/kg for children < 20 kg) at 0, 12, and 24 hours, then daily until oral tolerance.",
        examFocus: "Sulfadoxine-Pyrimethamine (SP) is reserved strictly for IPTp in pregnancy (from 16 weeks, at least 3–7 monthly DOT doses) and must NEVER be used to treat acute malaria.",
    },
    {
        category: "GHS STGs",
        badge: "GHS STG • PPH",
        yearOrTag: "Obstetric Emergency",
        title: "Primary Postpartum Haemorrhage (PPH) Bundle",
        clinicalRule: "Blood loss >= 500 mL after vaginal delivery or >= 1,000 mL after Caesarean section. Call for help, perform immediate fundal uterine massage, give Oxytocin 10 IU IV/IM, site two wide-bore IV cannulae (16G–18G) with 0.9% Normal Saline/Ringer's Lactate, and administer Tranexamic Acid 1 g IV over 10 minutes within 3 hours of birth.",
        examFocus: "Check the 4 Ts: Tone (atony—70%), Trauma (lacerations), Tissue (retained placenta), and Thrombin (coagulopathy).",
    },
    {
        category: "GHS STGs",
        badge: "GHS STG • Eclampsia",
        yearOrTag: "Pritchard Regimen",
        title: "Severe Pre-Eclampsia & Eclampsia Protocol",
        clinicalRule: "Severe BP (>= 160/110 mmHg) or eclamptic seizures: Airway/left-lateral positioning, Pritchard MgSO4 loading dose 4 g IV (20% over 5–10 min) + 10 g deep IM (5 g in each buttock of 50% solution), followed by 5 g IM every 4 hours in alternate buttocks for 24 hours. Control severe hypertension with IV Hydralazine, IV Labetalol, or oral Nifedipine.",
        examFocus: "Check patellar reflexes, RR >= 16/min, and urine output >= 30 mL/hr before every maintenance dose.",
    },
    {
        category: "GHS STGs",
        badge: "GHS STG • DKA",
        yearOrTag: "Endocrine Emergency",
        title: "Diabetic Ketoacidosis (DKA) Management",
        clinicalRule: "Triad of hyperglycaemia (> 11.1 mmol/L), ketonaemia/ketonuria, and metabolic acidosis. Infuse 1 L of 0.9% Normal Saline over the 1st hour; verify serum K+ >= 3.3 mmol/L before starting Regular (Soluble) Insulin IV infusion at 0.1 units/kg/hr. Add 5% Dextrose when RBS falls to ~14 mmol/L.",
        examFocus: "Fluid resuscitation always precedes insulin; never start insulin if K+ < 3.3 mmol/L.",
    },
    {
        category: "GHS STGs",
        badge: "GHS STG • Sepsis",
        yearOrTag: "Hour-1 Bundle",
        title: "Adult Sepsis & Septic Shock Recognition",
        clinicalRule: "Within 1 hour: measure serum lactate, obtain two sets of blood cultures before antibiotics, administer broad-spectrum IV antimicrobials, and infuse 30 mL/kg isotonic crystalloid for hypotension or lactate >= 4 mmol/L. Target MAP >= 65 mmHg and urine output >= 0.5 mL/kg/hr.",
        examFocus: "qSOFA screening: Respiratory rate >= 22/min, altered mentation (GCS < 15), and Systolic BP <= 100 mmHg.",
    },

    // Labs & Vitals
    {
        category: "Labs & Vitals",
        badge: "Normal Vitals",
        yearOrTag: "Adult vs Child",
        title: "Normal Vital Signs Across Age Groups",
        clinicalRule: "Adult: HR 60–100 bpm, RR 12–20/min, BP 90/60–120/80 mmHg, Temp 36.5–37.5°C, SpO2 95–100%. Infant (1–12 mo): HR 100–160 bpm, RR 30–60/min. Child (1–5 yr): HR 80–130 bpm, RR 20–30/min.",
        examFocus: "IMNCI fast-breathing cut-offs for pneumonia: >= 50 breaths/min (2–11 months) and >= 40 breaths/min (12 months–5 years).",
    },
    {
        category: "Labs & Vitals",
        badge: "Electrolytes & Renal",
        yearOrTag: "Critical Values",
        title: "Serum Electrolytes, Glucose & Renal Reference Ranges",
        clinicalRule: "Potassium (K+): 3.5–5.0 mmol/L (critical < 3.0 or > 6.0). Sodium (Na+): 135–145 mmol/L. Fasting Blood Glucose: 3.9–5.5 mmol/L (Random < 11.1 mmol/L; hypoglycaemia < 3.9 mmol/L). Serum Creatinine: 53–106 µmol/L (0.6–1.2 mg/dL).",
        examFocus: "Never administer Potassium Chloride (KCl) as an undiluted IV push—always dilute in IV infusion and verify urine output >= 30 mL/hr.",
    },
    {
        category: "Labs & Vitals",
        badge: "Haematology",
        yearOrTag: "FBC & Coagulation",
        title: "Haemoglobin, WBC, Platelets & Therapeutic Drug Levels",
        clinicalRule: "Haemoglobin (Hb): Adult Male 13.5–17.5 g/dL, Adult Female 12.0–15.5 g/dL, Pregnancy >= 11.0 g/dL. WBC: 4.0–11.0 × 10^9/L. Platelets: 150–400 × 10^9/L. Therapeutic Lithium: 0.6–1.2 mEq/L (toxic > 1.5). Therapeutic Digoxin: 0.5–2.0 ng/mL.",
        examFocus: "In pregnancy, Hb < 11.0 g/dL indicates anaemia; Hb < 7.0 g/dL is severe anaemia requiring urgent hospital care.",
    },

    // NANDA Linkages
    {
        category: "NANDA Linkages",
        badge: "NANDA 00030",
        yearOrTag: "Domain 3 • Oxygenation",
        title: "Impaired Gas Exchange -> NOC & NIC Linkage",
        clinicalRule: "NANDA-I: Impaired Gas Exchange (00030) r/t alveolar-capillary membrane changes AEB SpO2 < 92%, dyspnoea, restlessness, cyanosis. NOC Goal: Respiratory Status: Gas Exchange (0402) — SpO2 >= 95% within 1 hour. NIC Interventions: Airway Management (3140), Oxygen Therapy (3320), Respiratory Monitoring (3350), High-Fowler's positioning.",
        examFocus: "Restlessness and irritability are early neurological signs of cerebral hypoxia before late cyanosis appears.",
    },
    {
        category: "NANDA Linkages",
        badge: "NANDA 00031",
        yearOrTag: "Domain 11 • Safety",
        title: "Ineffective Airway Clearance -> NOC & NIC Linkage",
        clinicalRule: "NANDA-I: Ineffective Airway Clearance (00031) r/t retained tracheobronchial secretions/bronchospasm AEB adventitious breath sounds (rhonchi/wheezes) and ineffective cough. NOC Goal: Respiratory Status: Airway Patency (0410). NIC Interventions: Airway Suctioning (3160), Cough Enhancement (3250), Chest Physiotherapy (3230), hydration.",
        examFocus: "Limit endotracheal/oropharyngeal suction passes to <= 10–15 seconds and pre-oxygenate to prevent suction-induced hypoxia.",
    },
    {
        category: "NANDA Linkages",
        badge: "NANDA 00027",
        yearOrTag: "Domain 2 • Hydration",
        title: "Deficient Fluid Volume -> NOC & NIC Linkage",
        clinicalRule: "NANDA-I: Deficient Fluid Volume (00027) r/t active fluid loss (diarrhoea/vomiting/haemorrhage) AEB tachycardia, hypotension, poor skin turgor, dry mucous membranes, urine output < 30 mL/hr. NOC Goal: Fluid Balance (0601). NIC Interventions: Fluid Management (4120), Hypovolaemia Management (4180), Strict Intake/Output Charting.",
        examFocus: "Postural (orthostatic) hypotension and tachycardia precede supine hypotension in early hypovolaemia.",
    },
    {
        category: "NANDA Linkages",
        badge: "NANDA 00004",
        yearOrTag: "Domain 11 • IPC",
        title: "Risk for Infection -> NOC & NIC Linkage",
        clinicalRule: "NANDA-I: Risk for Infection (00004) r/t invasive lines, surgical incision, or immunosuppression. NOC Goal: Risk Control: Infectious Process (1924) — patient remains afebrile (< 37.5°C) with clean wound edges. NIC Interventions: Infection Control (6540), Wound Care (3660), WHO 5 Moments of Hand Hygiene.",
        examFocus: "Risk diagnoses have NO 'as evidenced by' (AEB) defining characteristics—only 'related to' risk factors.",
    },

    // Antidotes
    {
        category: "Antidotes",
        badge: "Emergency Antidotes",
        yearOrTag: "Toxicology & Ward Safety",
        title: "High-Yield Drug Antidotes for N&MC Exams",
        clinicalRule: "Magnesium Sulfate -> 10% Calcium Gluconate (10 mL IV slowly). Opioids (Morphine/Pethidine) -> Naloxone (0.4–2 mg IV). Warfarin -> Vitamin K1 (Phytomenadione) & Fresh Frozen Plasma. Unfractionated Heparin -> Protamine Sulfate. Paracetamol Overdose -> N-Acetylcysteine (NAC). Organophosphate Poisoning -> Atropine + Pralidoxime. Benzodiazepines -> Flumazenil.",
        examFocus: "Memorize Calcium Gluconate (MgSO4), Naloxone (Opioids), Protamine Sulfate (Heparin), and Atropine (Organophosphates).",
    },

    // Ghana Acts
    {
        category: "Ghana Acts",
        badge: "Act 857 (2013)",
        yearOrTag: "N&MC Regulation",
        title: "Health Professions Regulatory Bodies Act, 2013",
        clinicalRule: "Establishes the Nursing and Midwifery Council (N&MC) of Ghana under Part Three to prescribe training standards, index students, conduct licensing examinations, maintain the professional register, and enforce disciplinary ethics.",
        examFocus: "Practicing nursing or midwifery without valid N&MC registration/PIN is a statutory offence; always verify PIN renewal and scope of practice.",
    },
    {
        category: "Ghana Acts",
        badge: "Act 846 (2012)",
        yearOrTag: "Psychiatric Law",
        title: "Mental Health Act, 2012",
        clinicalRule: "Establishes the Mental Health Authority, Regional Visiting Committees, community-based care priority, voluntary admission preference, and strict time-limited safeguards for involuntary admission, seclusion, or mechanical restraint.",
        examFocus: "Protects patient dignity and human rights; mechanical restraint or seclusion is strictly last-resort, time-bound, documented, and closely monitored.",
    },
    {
        category: "Ghana Acts",
        badge: "Act 851 (2012)",
        yearOrTag: "Public Health & FDA",
        title: "Public Health Act, 2012",
        clinicalRule: "Consolidates statutory laws on communicable disease surveillance, outbreak/epidemic response, quarantine/isolation, environmental sanitation, tobacco control, immunization, and Food and Drugs Authority (FDA) medicine/vaccine safety.",
        examFocus: "Legal authority for mandatory notifiable disease reporting, quarantine enforcement, and FDA pharmacovigilance.",
    },
    {
        category: "Ghana Acts",
        badge: "Act 852 (2012)",
        yearOrTag: "Health Financing",
        title: "National Health Insurance Act, 2012",
        clinicalRule: "Establishes the National Health Insurance Authority (NHIA) and National Health Insurance Scheme (NHIS) to provide equitable financial access to basic healthcare, maternal free-care package, and essential medicines.",
        examFocus: "Supports Universal Health Coverage (UHC) and free maternal/antenatal/delivery services under NHIS credentialed facilities.",
    },
    {
        category: "Ghana Acts",
        badge: "Act 560 (1998)",
        yearOrTag: "Child Protection",
        title: "Children's Act, 1998",
        clinicalRule: "Defines a child as a person below 18 years, mandates the Best Interest of the Child principle, guarantees right to immunization, nutrition, healthcare, and protection from harmful cultural practices.",
        examFocus: "Nurses have a mandatory duty to report suspected child abuse/neglect to DOVVSU or Department of Social Welfare.",
    },

    // EPI & Child
    {
        category: "EPI & Child",
        badge: "Ghana EPI Cold Chain",
        yearOrTag: "+2°C to +8°C",
        title: "Vaccine Cold-Chain, Shake Test & VVM Rules",
        clinicalRule: "Store routine EPI vaccines at +2°C to +8°C. Freeze-sensitive vaccines (Pentavalent, PCV-13, Rotavirus, Td, IPV, Hepatitis B) must NEVER be frozen. Use Vaccine Vial Monitor (VVM) Stage 1 and Stage 2 only; discard Stage 3 and Stage 4.",
        examFocus: "BCG (0.05 mL intradermal right upper arm) and OPV-0 are given at birth; Measles-Rubella 1 & Yellow Fever at 9 months.",
    },

    // Maternal & IMCI
    {
        category: "Maternal & IMCI",
        badge: "IMNCI Dehydration",
        yearOrTag: "Plans A, B & C",
        title: "WHO / Ghana IMNCI Diarrhoea Classification",
        clinicalRule: "Severe Dehydration (Plan C): >= 2 of lethargic/unconscious, sunken eyes, not able to drink, skin pinch >= 2 sec -> 100 mL/kg Ringer's Lactate IV. Some Dehydration (Plan B): >= 2 of restless/irritable, sunken eyes, drinks eagerly, slow skin pinch -> 75 mL/kg ORS over 4 hours + Zinc (10 mg < 6 mo; 20 mg >= 6 mo for 14 days). No Dehydration (Plan A): Home extra fluids + Zinc + feeding.",
        examFocus: "Always counsel caregivers on danger signs: inability to drink, worsening fever, blood in stool, or repeated vomiting.",
    },
]

export default function GhanaQuickRefDrawer({ open, onClose, initialCategory }: Props) {
    const [search, setSearch] = useState("")
    const [activeCategory, setActiveCategory] = useState<"ALL" | RefCategory>(
        (initialCategory as RefCategory) || "ALL"
    )

    useEffect(() => {
        if (open && initialCategory) {
            setActiveCategory(initialCategory as RefCategory)
            setSearch("")
        }
    }, [open, initialCategory])

    useEffect(() => {
        const onCat = (e: Event) => {
            const cat = (e as CustomEvent<{ category?: "ALL" | RefCategory }>).detail?.category
            if (cat) setActiveCategory(cat)
        }
        window.addEventListener("nursify:ward-ref-category", onCat)
        return () => window.removeEventListener("nursify:ward-ref-category", onCat)
    }, [])

    useEffect(() => {
        if (!open) return
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose()
        }
        window.addEventListener("keydown", onKey)
        return () => window.removeEventListener("keydown", onKey)
    }, [open, onClose])

    if (!open) return null

    const categories: Array<"ALL" | RefCategory> = [
        "ALL",
        "Ward Languages",
        "GHS STGs",
        "Labs & Vitals",
        "NANDA Linkages",
        "Antidotes",
        "Ghana Acts",
        "EPI & Child",
        "Maternal & IMCI",
    ]

    const q = search.trim().toLowerCase()
    const filtered = QUICK_REF_CARDS.filter((card) => {
        const catOk = activeCategory === "ALL" || card.category === activeCategory
        if (!catOk) return false
        if (!q) return true
        return (
            card.title.toLowerCase().includes(q) ||
            card.badge.toLowerCase().includes(q) ||
            card.clinicalRule.toLowerCase().includes(q) ||
            card.examFocus.toLowerCase().includes(q)
        )
    })

    return (
        <div className="fixed inset-0 z-[70] flex justify-end bg-slate-950/60 backdrop-blur-xs">
            <div className="flex-1" onClick={onClose} />
            <aside className="flex h-full w-full max-w-2xl flex-col bg-white shadow-2xl border-l border-border">
                <div className="flex items-center justify-between gap-3 border-b border-border bg-brand-900 px-5 py-4 text-white">
                    <div>
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-teal-300">
                            Offline Ward-Round &amp; Exam Pocket Reference
                        </span>
                        <h2 className="text-lg font-black tracking-tight">
                            GHS STGs, Labs, NANDA &amp; Ghana Health Acts
                        </h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl border border-white/20 bg-white/10 px-3 py-1.5 text-xs font-bold text-white hover:bg-white/20"
                    >
                        Close (Esc)
                    </button>
                </div>

                <div className="border-b border-border bg-slate-50 p-4 space-y-3">
                    {activeCategory !== "Ward Languages" && (
                        <input
                            type="text"
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            placeholder="Search STG malaria, PPH, K+, Hb, NANDA 00030, MgSO4, Act 857, IMNCI..."
                            className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-900 focus:border-brand-600 focus:outline-none"
                        />
                    )}
                    <div className="flex flex-wrap gap-1.5">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setActiveCategory(cat)}
                                className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${
                                    activeCategory === cat
                                        ? "bg-brand-700 text-white shadow-xs"
                                        : "bg-white border border-gray-300 text-gray-700 hover:bg-gray-100"
                                }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                <div className="flex-1 overflow-y-auto p-4 sm:p-5 pb-28 sm:pb-10 space-y-4">
                    {activeCategory === "Ward Languages" ? (
                        <WardLanguageBridge />
                    ) : filtered.length === 0 ? (
                        <div className="rounded-2xl border border-dashed border-gray-300 p-8 text-center text-sm text-gray-500">
                            No pocket reference cards matched "{search}". Try searching "STG", "MgSO4", "K+", "NANDA", or "Act 857".
                        </div>
                    ) : (
                        filtered.map((card) => (
                            <article key={card.title} className="rounded-2xl border border-gray-200 bg-white p-4 sm:p-5 shadow-xs space-y-2.5">
                                <div className="flex flex-wrap items-center justify-between gap-2">
                                    <div className="flex items-center gap-2">
                                        <span className="rounded-lg bg-brand-700 px-2.5 py-1 text-xs font-extrabold text-white">
                                            {card.badge}
                                        </span>
                                        <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-semibold text-slate-700">
                                            {card.yearOrTag}
                                        </span>
                                    </div>
                                    <span className="text-xs font-bold text-brand-700">
                                        {card.category}
                                    </span>
                                </div>
                                <h3 className="text-base sm:text-lg font-extrabold text-gray-900 leading-snug">
                                    {card.title}
                                </h3>
                                <p className="text-sm leading-relaxed text-gray-800">
                                    {card.clinicalRule}
                                </p>
                                <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed text-emerald-950">
                                    <span className="font-extrabold text-emerald-900">N&amp;MC / Ward Key: </span>
                                    {card.examFocus}
                                </div>
                            </article>
                        ))
                    )}
                </div>
            </aside>
        </div>
    )
}
