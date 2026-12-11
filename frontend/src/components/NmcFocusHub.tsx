import { useEffect, useMemo, useRef, useState } from "react"
import { Link, useLocation } from "react-router-dom"
import { useAuth } from "../contexts/AuthContext"
import { buildAiTutorUrl } from "../utils/tutorPrompt"
import type { Course } from "../types/api"

interface HighYieldTopic {
  id: string
  condition: string
  tag: "Must-Know N&MC Core" | "High-Frequency CBT" | "OSCE + Theory"
  focusNote: string
  preferredCategories: string[]
  keywords: string[]
}

const CADRE_LABELS: Record<string, string> = {
  GENERAL: "RGN (General Nursing)",
  MIDWIFERY: "RM (Midwifery)",
  PSYCHIATRIC: "RPN (Mental Health)",
  COMMUNITY: "CHN (Community Health)",
  NAC: "NAC (Nurse Assistant Clinical)",
  NAP: "NAP (Nurse Assistant Preventive)",
}

const HIGH_YIELD_BY_CADRE: Record<string, HighYieldTopic[]> = {
  GENERAL: [
    {
      id: "rgn-eclampsia",
      condition: "Severe Pre-Eclampsia & Eclampsia (Pritchard MgSO4)",
      tag: "Must-Know N&MC Core",
      focusNote: "4g IV + 10g IM loading, hold if RR <16, urine <30mL/hr or absent knee jerk; antidote 10% Calcium Gluconate.",
      preferredCategories: ["MATERNAL", "MIDWIFERY", "MED_SURG"],
      keywords: ["maternal", "obstetric", "reproductive", "medical"],
    },
    {
      id: "rgn-pph",
      condition: "Primary Postpartum Haemorrhage (AMTSL & 4 Ts)",
      tag: "Must-Know N&MC Core",
      focusNote: "Oxytocin 10 IU IM within 1 min, uterine massage, bimanual compression, Tone-Trauma-Tissue-Thrombin.",
      preferredCategories: ["MATERNAL", "MIDWIFERY"],
      keywords: ["maternal", "obstetric", "midwifery"],
    },
    {
      id: "rgn-malaria",
      condition: "Severe Malaria & Ghana STG Artesunate Dosing",
      tag: "High-Frequency CBT",
      focusNote: "IV Artesunate 2.4 mg/kg (3.0 mg/kg if <20 kg) at 0, 12, 24 hrs; monitor hypoglycaemia & blackwater fever.",
      preferredCategories: ["MED_SURG", "PHARMACOLOGY"],
      keywords: ["medical", "pharmacology", "tropical"],
    },
    {
      id: "rgn-dka",
      condition: "Diabetic Ketoacidosis (DKA) Fluid-K+-Insulin Sequence",
      tag: "Must-Know N&MC Core",
      focusNote: "1L 0.9% NS in Hour 1 first; check serum K+ before insulin; add 5% Dextrose once RBS <=14 mmol/L.",
      preferredCategories: ["MED_SURG", "PHARMACOLOGY"],
      keywords: ["medical", "surgical", "pharmacology"],
    },
    {
      id: "rgn-asthma",
      condition: "Acute Severe Asthma & COPD Oxygen Titration",
      tag: "High-Frequency CBT",
      focusNote: "High-flow O2 + nebulized Salbutamol/Ipratropium + IV Hydrocortisone; target 88–92% SpO2 in COPD.",
      preferredCategories: ["MED_SURG", "FUNDAMENTALS"],
      keywords: ["medical", "nursing", "pharmacology"],
    },
    {
      id: "rgn-sepsis",
      condition: "Sepsis Hour-1 Bundle & Hypovolaemic Shock",
      tag: "OSCE + Theory",
      focusNote: "Lactate, 2 blood cultures before IV broad-spectrum antibiotics, 30 mL/kg crystalloid bolus, urine >=0.5 mL/kg/hr.",
      preferredCategories: ["MED_SURG", "FUNDAMENTALS"],
      keywords: ["medical", "surgical", "emergency"],
    },
    {
      id: "rgn-paeds-ors",
      condition: "Paediatric Dehydration (Plans A, B, C) & EPI Cold Chain",
      tag: "High-Frequency CBT",
      focusNote: "Plan B: 75 mL/kg low-osmolarity ORS over 4 hrs + Zinc; EPI vaccines stored at +2°C to +8°C (never freeze Penta).",
      preferredCategories: ["MATERNAL", "COMMUNITY"],
      keywords: ["paediatric", "child", "community"],
    },
    {
      id: "rgn-law",
      condition: "N&MC Act 857, Patient's Charter & Medico-Legal Accountability",
      tag: "Must-Know N&MC Core",
      focusNote: "PIN renewal, informed consent vs implied emergency consent, single-line charting correction, negligence elements.",
      preferredCategories: ["ETHICS", "FUNDAMENTALS"],
      keywords: ["ethics", "law", "adjustment", "management"],
    },
  ],
  MIDWIFERY: [
    {
      id: "rm-pph",
      condition: "Primary & Secondary PPH + Shock Index Management",
      tag: "Must-Know N&MC Core",
      focusNote: "AMTSL, uterine massage, Tranexamic acid 1g IV within 3 hrs, NASG anti-shock garment & crossmatch.",
      preferredCategories: ["MIDWIFERY", "MATERNAL"],
      keywords: ["midwifery", "obstetric", "maternal"],
    },
    {
      id: "rm-eclampsia",
      condition: "Severe Pre-Eclampsia, Eclampsia & HELLP Syndrome",
      tag: "Must-Know N&MC Core",
      focusNote: "Pritchard MgSO4 protocol, IV Hydralazine/Labetalol for BP >=160/110, 24h postpartum seizure prophylaxis.",
      preferredCategories: ["MIDWIFERY", "MATERNAL"],
      keywords: ["midwifery", "obstetric"],
    },
    {
      id: "rm-partograph",
      condition: "WHO Labour Care Guide / Partograph Alert & Action Lines",
      tag: "OSCE + Theory",
      focusNote: "FHR 110–160 bpm, active phase >=1 cm/hr, crossing Action Line triggers immediate obstetric review/CS.",
      preferredCategories: ["MIDWIFERY"],
      keywords: ["midwifery", "labour"],
    },
    {
      id: "rm-aph",
      condition: "Antepartum Haemorrhage: Placenta Praevia vs Abruptio Placentae",
      tag: "Must-Know N&MC Core",
      focusNote: "Painless bright-red bleeding (Praevia — NO digital VE!) vs painful woody tender uterus + concealed bleed (Abruptio).",
      preferredCategories: ["MIDWIFERY", "MATERNAL"],
      keywords: ["midwifery", "obstetric"],
    },
    {
      id: "rm-neonatal",
      condition: "Helping Babies Breathe (Neonatal Resuscitation Golden Minute)",
      tag: "OSCE + Theory",
      focusNote: "Dry, stimulate, clear airway if needed, bag-valve-mask ventilation at 40–60 breaths/min within 60 seconds.",
      preferredCategories: ["MIDWIFERY", "MATERNAL"],
      keywords: ["neonatal", "midwifery", "child"],
    },
    {
      id: "rm-sepsis",
      condition: "Puerperal Sepsis & Chorioamnionitis",
      tag: "High-Frequency CBT",
      focusNote: "Fever >=38°C, foul-smelling lochia, subinvolution; IV Ampicillin + Gentamicin + Metronidazole.",
      preferredCategories: ["MIDWIFERY", "PHARMACOLOGY"],
      keywords: ["midwifery", "pharmacology"],
    },
  ],
  PSYCHIATRIC: [
    {
      id: "rpn-suicide",
      condition: "Acute Suicidal Crisis & Deliberate Self-Harm Precautions",
      tag: "Must-Know N&MC Core",
      focusNote: "1:1 continuous observation, remove ligatures/sharps, non-judgmental safety contract & risk stratification.",
      preferredCategories: ["MENTAL"],
      keywords: ["mental", "psychiatric"],
    },
    {
      id: "rpn-schiz",
      condition: "Schizophrenia, EPS & Neuroleptic Malignant Syndrome (NMS)",
      tag: "Must-Know N&MC Core",
      focusNote: "Haloperidol/Chlorpromazine side effects; NMS triad (lead-pipe rigidity, hyperthermia, autonomic instability) -> stop drug.",
      preferredCategories: ["MENTAL", "PHARMACOLOGY"],
      keywords: ["mental", "psychiatric", "pharmacology"],
    },
    {
      id: "rpn-lithium",
      condition: "Bipolar Disorder & Lithium Toxicity Monitoring",
      tag: "High-Frequency CBT",
      focusNote: "Therapeutic window 0.6–1.2 mEq/L; >1.5 causes coarse tremor, ataxia, vomiting; maintain hydration & sodium.",
      preferredCategories: ["MENTAL", "PHARMACOLOGY"],
      keywords: ["mental", "pharmacology"],
    },
    {
      id: "rpn-withdrawal",
      condition: "Alcohol Withdrawal, Delirium Tremens & Wernicke Encephalopathy",
      tag: "Must-Know N&MC Core",
      focusNote: "Give IV Thiamine (Vit B1) BEFORE IV dextrose; Diazepam tapering for autonomic hyperactivity & seizures.",
      preferredCategories: ["MENTAL", "MED_SURG"],
      keywords: ["mental", "substance", "psychiatric"],
    },
    {
      id: "rpn-act846",
      condition: "Ghana Mental Health Act 2012 (Act 846) & Involuntary Care",
      tag: "High-Frequency CBT",
      focusNote: "Least restrictive environment, Tribunal review rights, informed consent & humane restraint standards.",
      preferredCategories: ["MENTAL", "ETHICS"],
      keywords: ["mental", "ethics", "law"],
    },
    {
      id: "rpn-mse",
      condition: "Mental Status Examination (MSE) & Therapeutic Communication",
      tag: "OSCE + Theory",
      focusNote: "Appearance, Behavior, Speech, Mood/Affect, Thought process/content, Perception, Cognition, Insight.",
      preferredCategories: ["MENTAL", "FUNDAMENTALS"],
      keywords: ["mental", "communication"],
    },
  ],
  COMMUNITY: [
    {
      id: "chn-epi",
      condition: "Ghana EPI Schedule, Cold Chain (+2°C to +8°C) & VVM Stages",
      tag: "Must-Know N&MC Core",
      focusNote: "BCG/OPV0 at birth; Penta/PCV/Rota/IPV at 6, 10, 14 wks; Measles-Rubella at 9 & 18 mos; never freeze Penta/TT.",
      preferredCategories: ["COMMUNITY", "MATERNAL"],
      keywords: ["community", "epi", "immunization"],
    },
    {
      id: "chn-chps",
      condition: "CHPS Concept, Home Visiting & Community Mobilization",
      tag: "Must-Know N&MC Core",
      focusNote: "CHO duties, Community Health Committee (CHC), home-visit bag technique & defaulter tracing.",
      preferredCategories: ["COMMUNITY"],
      keywords: ["community", "primary"],
    },
    {
      id: "chn-sam",
      condition: "Severe Acute Malnutrition (SAM): Kwashiorkor vs Marasmus & MUAC",
      tag: "High-Frequency CBT",
      focusNote: "MUAC <11.5 cm (red) or bilateral pitting oedema -> F-75 stabilization first, then F-100 / RUTF rehabilitation.",
      preferredCategories: ["COMMUNITY", "MATERNAL"],
      keywords: ["nutrition", "community", "child"],
    },
    {
      id: "chn-idsp",
      condition: "IDSR Notifiable Diseases & Outbreak Investigation (Cholera/Meningitis)",
      tag: "High-Frequency CBT",
      focusNote: "Immediate 24-hr reporting for Cholera, Yellow Fever, Measles, AFP, Meningitis; case definition & contact tracing.",
      preferredCategories: ["COMMUNITY"],
      keywords: ["community", "epidemiology", "disease"],
    },
    {
      id: "chn-fp",
      condition: "Family Planning Methods, MEC Wheel & Postpartum Contraception",
      tag: "OSCE + Theory",
      focusNote: "LAM criteria (exclusive breastfeeding, amenorrhoea, <6 mos), Jadelle/Implanon, DMPA, IUCD counselling.",
      preferredCategories: ["COMMUNITY", "MATERNAL"],
      keywords: ["community", "family", "reproductive"],
    },
    {
      id: "chn-wash",
      condition: "Water Purification, Sanitation & Waste Segregation",
      tag: "High-Frequency CBT",
      focusNote: "Yellow bin (infectious), Red (anatomical/sharps box), Black (general); chlorination & slow-sand filtration.",
      preferredCategories: ["COMMUNITY", "FUNDAMENTALS"],
      keywords: ["community", "sanitation", "infection"],
    },
  ],
  NAC: [
    {
      id: "nac-vitals",
      condition: "Vital Signs Interpretation, Early Warning & Bedside Escalation",
      tag: "Must-Know N&MC Core",
      focusNote: "Normal adult BP, HR, RR, Temp, SpO2; immediate reporting of hypotension, tachypnoea, or fever spikes.",
      preferredCategories: ["FUNDAMENTALS"],
      keywords: ["nursing", "bedside", "vital"],
    },
    {
      id: "nac-ipc",
      condition: "WHO 5 Moments for Hand Hygiene & Sharp Safety",
      tag: "Must-Know N&MC Core",
      focusNote: "Never recap needles; seal sharps safety box at 3/4 full; 0.5% chlorine decontamination protocol.",
      preferredCategories: ["FUNDAMENTALS"],
      keywords: ["infection", "nursing"],
    },
    {
      id: "nac-ulcers",
      condition: "Pressure Ulcer Staging & 2-Hourly Turning Schedule",
      tag: "OSCE + Theory",
      focusNote: "Non-blanchable erythema (Stage 1), dry wrinkle-free linen, nutrition & sacral/heel offloading.",
      preferredCategories: ["FUNDAMENTALS"],
      keywords: ["nursing", "bedside"],
    },
    {
      id: "nac-firstaid",
      condition: "Basic Life Support (CPR 30:2), Choking & Haemorrhage Control",
      tag: "High-Frequency CBT",
      focusNote: "DRSABCD, 100–120 compressions/min, direct firm pressure for bleeding, recovery position.",
      preferredCategories: ["FUNDAMENTALS", "MED_SURG"],
      keywords: ["first aid", "emergency"],
    },
  ],
  NAP: [
    {
      id: "nap-epi",
      condition: "Cold Chain Temperature (+2°C to +8°C) & Shake Test",
      tag: "Must-Know N&MC Core",
      focusNote: "Twice-daily fridge temperature logging, VVM check, and Shake Test for suspected freeze-damaged vaccines.",
      preferredCategories: ["COMMUNITY"],
      keywords: ["epi", "cold chain", "community"],
    },
    {
      id: "nap-cwc",
      condition: "Child Welfare Clinic (CWC) Growth Chart & MUAC Screening",
      tag: "Must-Know N&MC Core",
      focusNote: "Plotting weight-for-age curve, spotting growth faltering early, Vitamin A & Albendazole supplementation.",
      preferredCategories: ["COMMUNITY", "MATERNAL"],
      keywords: ["nutrition", "community", "cwc"],
    },
    {
      id: "nap-chps",
      condition: "Home Visiting Bag Technique & Antenatal Danger Signs",
      tag: "OSCE + Theory",
      focusNote: "Handwashing before opening bag, clean newspaper barrier, urgent referral for vaginal bleeding/severe headache.",
      preferredCategories: ["COMMUNITY"],
      keywords: ["community", "chps"],
    },
    {
      id: "nap-sanitation",
      condition: "Community Sanitation, Food Hygiene & Malaria Vector Control",
      tag: "High-Frequency CBT",
      focusNote: "LLIN mosquito net use, IPTp-SP from 16 weeks gestation, safe water storage & refuse disposal.",
      preferredCategories: ["COMMUNITY"],
      keywords: ["sanitation", "community"],
    },
  ],
}

export default function NmcFocusHub({ courses }: { courses: Course[] }) {
  const { user } = useAuth()
  const location = useLocation()
  const boxRef = useRef<HTMLDivElement | null>(null)
  const [spotlight, setSpotlight] = useState(false)
  const [selectedCadre, setSelectedCadre] = useState<string>(() =>
    user?.program && HIGH_YIELD_BY_CADRE[user.program] ? user.program : "GENERAL"
  )

  useEffect(() => {
    if (user?.program && HIGH_YIELD_BY_CADRE[user.program]) {
      setSelectedCadre(user.program)
    }
  }, [user?.program])

  useEffect(() => {
    if (location.hash === "#nmc-focus") {
      setSpotlight(true)
      const t1 = window.setTimeout(() => {
        boxRef.current?.scrollIntoView({ behavior: "smooth", block: "start" })
      }, 120)
      const t2 = window.setTimeout(() => setSpotlight(false), 2400)
      return () => {
        window.clearTimeout(t1)
        window.clearTimeout(t2)
      }
    }
  }, [location.hash])

  const topics = HIGH_YIELD_BY_CADRE[selectedCadre] || HIGH_YIELD_BY_CADRE.GENERAL
  const readyCourses = useMemo(() => courses.filter((c) => c.question_count > 0), [courses])

  const focusCodeByCadre: Record<string, string> = {
    GENERAL: "NMC-300",
    MIDWIFERY: "NMC-300-M",
    PSYCHIATRIC: "NMC-300-P",
    COMMUNITY: "NMC-300-C",
    NAC: "NMC-300-NAC",
    NAP: "NMC-300-NAP",
  }

  const focusDrillCourse =
    readyCourses.find((c) => c.code === focusCodeByCadre[selectedCadre]) ||
    readyCourses.find((c) => c.category === "N&MC Focus" && c.program === selectedCadre) ||
    readyCourses.find((c) => c.category === "N&MC Focus")

  const isOwnCadre = !user?.program || selectedCadre === user.program

  function findCourseForTopic(topic: HighYieldTopic): Course | undefined {
    if (readyCourses.length === 0) return undefined
    if (!isOwnCadre && focusDrillCourse) return focusDrillCourse

    const ownCurriculum = readyCourses.filter((c) => c.category !== "N&MC Focus")
    const byKeyword = ownCurriculum.find((c) => {
      const hay = `${c.title} ${c.code}`.toLowerCase()
      return topic.keywords.some((kw) => hay.includes(kw))
    })
    if (byKeyword) return byKeyword

    const byCat = ownCurriculum.find((c) => topic.preferredCategories.includes(c.category))
    if (byCat) return byCat

    return focusDrillCourse || readyCourses[0]
  }

  const rapidMcqCourse = focusDrillCourse || readyCourses[0]
  const isLevel300 = user?.level === 300

  return (
    <section
      id="nmc-focus"
      ref={boxRef}
      className={`scroll-mt-20 rounded-2xl border transition-all duration-500 bg-gradient-to-br from-slate-950 via-teal-950 to-emerald-950 text-white p-4 sm:p-6 shadow-md space-y-4 ${
        spotlight ? "border-amber-400 ring-4 ring-amber-400/50" : "border-teal-700/60"
      }`}
    >
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-400/20 border border-amber-300/40 px-2.5 py-0.5 text-[11px] font-extrabold uppercase tracking-wider text-amber-200">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400 animate-pulse" />
              {isLevel300 ? "Level 300 Licensure Priority" : "N&MC Exam Focus Guide"}
            </span>
            <span className="rounded-full bg-emerald-500/20 border border-emerald-400/35 px-2.5 py-0.5 text-[11px] font-bold text-emerald-200">
              MCQ-Only Rapid Revision
            </span>
            {!isOwnCadre && (
              <span className="rounded-full bg-sky-400/20 border border-sky-300/35 px-2.5 py-0.5 text-[11px] font-bold text-sky-200">
                Cross-Cadre Preview · {CADRE_LABELS[selectedCadre]}
              </span>
            )}
          </div>
          <h2 className="text-lg sm:text-xl font-black tracking-tight text-white">
            Recommended High-Yield N&amp;MC Conditions &amp; Rapid MCQ Drill
          </h2>
          <p className="text-xs sm:text-sm text-teal-100/90 max-w-3xl">
            Focus straight on the conditions and protocols most frequently tested in N&amp;MC licensure exams—tap any topic below to drill pure MCQs immediately without wading through long notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          {rapidMcqCourse ? (
            <Link
              to={`/quizzes/${rapidMcqCourse.id}`}
              className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-2.5 text-xs sm:text-sm font-extrabold shadow-xs transition-colors"
            >
              {rapidMcqCourse.category === "N&MC Focus"
                ? `⚡ Drill ${rapidMcqCourse.code} (${rapidMcqCourse.question_count} MCQs) →`
                : "⚡ Rapid MCQ-Only Drill →"}
            </Link>
          ) : (
            <Link
              to="/cbt-simulator"
              className="rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 px-4 py-2.5 text-xs sm:text-sm font-extrabold shadow-xs transition-colors"
            >
              ⚡ Start 60-Q CBT Mock →
            </Link>
          )}
          <Link
            to="/cbt-simulator"
            className="rounded-xl border border-teal-400/40 bg-white/10 hover:bg-white/15 text-white px-3.5 py-2.5 text-xs font-bold transition-colors"
          >
            Full N&amp;MC Mock
          </Link>
        </div>
      </div>

      {/* Cadre Selector Pills */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
        {Object.entries(CADRE_LABELS).map(([code, label]) => (
          <button
            key={code}
            type="button"
            onClick={() => setSelectedCadre(code)}
            className={`rounded-full px-3 py-1 text-xs font-extrabold whitespace-nowrap border transition-colors cursor-pointer ${
              selectedCadre === code
                ? "bg-emerald-400 text-slate-950 border-emerald-300"
                : "bg-white/10 text-teal-100 border-white/15 hover:bg-white/20"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* High-Yield Conditions Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {topics.map((item) => {
          const matchedCourse = findCourseForTopic(item)
          const drillTo = matchedCourse ? `/quizzes/${matchedCourse.id}` : "/cbt-simulator"
          const tutorUrl = buildAiTutorUrl(
            `Give me a concise N&MC exam high-yield revision summary (key signs, Ghana STG drug doses, priority nursing actions, and 3 quick practice MCQs) on: ${item.condition}`
          )

          return (
            <div
              key={item.id}
              className="rounded-xl border border-white/15 bg-white/8 backdrop-blur-xs p-3.5 flex flex-col justify-between gap-2.5 hover:border-emerald-400/50 transition-colors"
            >
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-md bg-teal-400/20 border border-teal-300/30 px-2 py-0.5 text-[10px] font-extrabold uppercase tracking-wider text-teal-200">
                    {item.tag}
                  </span>
                  {matchedCourse && (
                    <span className="text-[11px] font-bold text-emerald-300">
                      {matchedCourse.code}
                    </span>
                  )}
                </div>
                <h3 className="text-sm font-extrabold text-white leading-snug">
                  {item.condition}
                </h3>
                <p className="text-xs text-slate-200/90 leading-relaxed">
                  {item.focusNote}
                </p>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1 border-t border-white/10">
                <Link
                  to={tutorUrl}
                  className="text-[11px] font-bold text-teal-200 hover:text-white underline underline-offset-2"
                >
                  AI Exam Pearl
                </Link>
                <Link
                  to={drillTo}
                  className="inline-flex items-center gap-1 rounded-lg bg-emerald-400 hover:bg-emerald-300 text-slate-950 px-3 py-1.5 text-xs font-extrabold transition-colors"
                >
                  MCQ Drill →
                </Link>
              </div>
            </div>
          )
        })}
      </div>
    </section>
  )
}
