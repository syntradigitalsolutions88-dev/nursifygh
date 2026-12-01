import { useEffect, useState } from "react"

interface QuickRefCard {
    category: "Ghana Acts" | "EPI & Child" | "Maternal & IMCI" | "Antidotes"
    badge: string
    yearOrTag: string
    title: string
    clinicalRule: string
    examFocus: string
}

const QUICK_REF_CARDS: QuickRefCard[] = [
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
        clinicalRule: "Defines a child as a person below 18 years, upholds the 'best interests of the child' principle, mandates protection from abuse, neglect, child labour, and harmful cultural practices, and requires reporting of suspected child maltreatment.",
        examFocus: "Nurses must safeguard minors, ensure parental/guardian informed consent (except life-saving emergencies), and escalate suspected abuse to DOVVSU/Social Welfare.",
    },
    {
        category: "Ghana Acts",
        badge: "Act 715 (2006)",
        yearOrTag: "Disability Rights",
        title: "Persons with Disability Act, 2006",
        clinicalRule: "Prohibits discrimination against persons with disabilities, mandates accessible public and health facilities, supports inclusive education/employment, and establishes the National Council on Persons with Disability (NCPD).",
        examFocus: "Guarantees barrier-free clinic access, sign-language/communication support, and dignified non-discriminatory care.",
    },
    {
        category: "Ghana Acts",
        badge: "Act 575 (2000)",
        yearOrTag: "Herbal Practice",
        title: "Traditional Medicine Practice Act, 2000",
        clinicalRule: "Establishes the Traditional Medicine Practice Council (TMPC) to register and license traditional/herbal practitioners and regulate practice standards alongside Centre for Plant Medicine Research (CPMR) testing.",
        examFocus: "Promotes safe collaboration and timely hospital referral for obstetric, paediatric, or acute surgical emergencies.",
    },
    {
        category: "Ghana Acts",
        badge: "GHS Charter",
        yearOrTag: "Patient Rights",
        title: "Ghana Health Service Patients' Rights Charter",
        clinicalRule: "Guarantees every patient the right to quality care, full information about diagnosis/treatment in a language they understand, informed consent or refusal, privacy, confidentiality, and redress.",
        examFocus: "Informed consent requires mental capacity, voluntary choice, and clear explanation of risks, benefits, and alternatives before invasive procedures.",
    },
    {
        category: "EPI & Child",
        badge: "Ghana EPI Schedule",
        yearOrTag: "Immunization",
        title: "Key Childhood Immunization Milestones",
        clinicalRule: "Birth: BCG (left upper arm ID) + OPV0 | 6, 10, 14 wks: Pentavalent, Rotavirus, PCV, OPV/IPV per schedule | 9 mos: Measles-Rubella 1 + Yellow Fever | 18 mos: Measles-Rubella 2 + Men A.",
        examFocus: "Never restart an interrupted vaccine series from dose 1—administer overdue doses at the current visit.",
    },
    {
        category: "EPI & Child",
        badge: "+2°C to +8°C",
        yearOrTag: "Cold Chain",
        title: "Cold Chain & BCG Administration",
        clinicalRule: "Store routine EPI vaccines at +2°C to +8°C (never freeze freeze-sensitive vaccines like Penta/PCV/TT). Inject BCG 0.05 mL strictly intradermally to raise a pale wheal; never massage the site.",
        examFocus: "Record fridge temperature twice daily and check Vaccine Vial Monitor (VVM) before every session.",
    },
    {
        category: "Maternal & IMCI",
        badge: "IMCI Tachypnea",
        yearOrTag: "Paediatric Triage",
        title: "Age-Specific Fast Breathing Cutoffs",
        clinicalRule: "Count full 60 seconds when calm: <2 months: ≥60 breaths/min | 2–11 months: ≥50 breaths/min | 12 months–5 years: ≥40 breaths/min.",
        examFocus: "Fast breathing or lower chest wall indrawing indicates possible pneumonia requiring immediate IMCI antibiotic/referral protocol.",
    },
    {
        category: "Maternal & IMCI",
        badge: "AMTSL & MgSO4",
        yearOrTag: "Obstetric Safety",
        title: "PPH Prevention & Eclampsia Monitoring",
        clinicalRule: "AMTSL: Oxytocin 10 IU IM within 1 min of birth, controlled cord traction with uterine counter-traction, and uterine massage. MgSO4 toxicity checks: RR ≥16/min, present patellar reflexes, urine output ≥30 mL/hr.",
        examFocus: "Keep 10% Calcium Gluconate (1 g IV) ready at the bedside whenever a pre-eclamptic/eclamptic mother receives MgSO4.",
    },
    {
        category: "Antidotes",
        badge: "Emergency Reversal",
        yearOrTag: "Pharmacology",
        title: "High-Alert Drug Antidotes",
        clinicalRule: "Magnesium Sulfate → 10% Calcium Gluconate | Opioids (Morphine/Pethidine) → Naloxone | Warfarin → Vitamin K (Phytomenadione) | Heparin → Protamine Sulfate | Paracetamol → N-acetylcysteine.",
        examFocus: "Pair every high-alert medication question with its early toxicity sign and specific reversal agent.",
    },
]

interface Props {
    open: boolean
    onClose: () => void
}

export default function GhanaQuickRefDrawer({ open, onClose }: Props) {
    const [activeCategory, setActiveCategory] = useState<string>("All")
    const [search, setSearch] = useState("")

    useEffect(() => {
        if (!open) return
        const onKeyDown = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose()
        }
        window.addEventListener("keydown", onKeyDown)
        return () => window.removeEventListener("keydown", onKeyDown)
    }, [open, onClose])

    if (!open) return null

    const categories = ["All", "Ghana Acts", "EPI & Child", "Maternal & IMCI", "Antidotes"]
    const filtered = QUICK_REF_CARDS.filter((card) => {
        const matchesCat = activeCategory === "All" || card.category === activeCategory
        const q = search.trim().toLowerCase()
        const matchesSearch =
            !q ||
            card.title.toLowerCase().includes(q) ||
            card.badge.toLowerCase().includes(q) ||
            card.yearOrTag.toLowerCase().includes(q) ||
            card.clinicalRule.toLowerCase().includes(q) ||
            card.examFocus.toLowerCase().includes(q)
        return matchesCat && matchesSearch
    })

    return (
        <div
            className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[1px]"
            onClick={onClose}
        >
            <aside
                className="relative flex h-full w-full max-w-xl flex-col bg-white shadow-2xl border-l border-border"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b border-border bg-brand-900 px-5 py-4 text-white">
                    <div>
                        <p className="text-xs font-bold uppercase tracking-wider text-brand-200">
                            N&amp;MC Pocket Reference ({filtered.length} Guides)
                        </p>
                        <h2 className="text-xl font-extrabold !text-white">Ghana Clinical &amp; Legal Guide</h2>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        className="rounded-xl bg-white/15 px-3.5 py-2 text-xs font-bold text-white hover:bg-white/25"
                    >
                        Close ✕
                    </button>
                </div>

                <div className="border-b border-border bg-slate-50 p-4 space-y-3">
                    <input
                        type="text"
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        placeholder="Search Act 857, Act 846, Act 560, BCG, tachypnea, MgSO4..."
                        className="w-full rounded-xl border border-gray-300 bg-white px-4 py-2.5 text-sm font-medium text-gray-900 focus:border-brand-600 focus:outline-none"
                    />
                    <div className="flex flex-wrap gap-2">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                type="button"
                                onClick={() => setActiveCategory(cat)}
                                className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition-colors ${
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

                <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-4">
                    {filtered.map((card) => (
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
                                <span className="font-extrabold text-emerald-900">N&amp;MC Exam Key: </span>
                                {card.examFocus}
                            </div>
                        </article>
                    ))}
                </div>
            </aside>
        </div>
    )
}
