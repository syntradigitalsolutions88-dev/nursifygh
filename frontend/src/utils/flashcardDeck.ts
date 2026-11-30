export type RecallRating = "AGAIN" | "HARD" | "GOOD" | "EASY"

export interface SmartFlashcard {
    id: string
    program: string
    topic: string
    front: string
    back: string
    rationale: string
    dueAt: number
    intervalHours: number
    reps: number
    isFromMistake?: boolean
}

const DECK_STORAGE_KEY = "nursify_smart_flashcards_v1"

const SEED_NMC_CARDS: SmartFlashcard[] = [
    {
        id: "seed-mgso4",
        program: "RM / RGN",
        topic: "Obstetric Emergencies",
        front: "Before administering a repeat dose of Magnesium Sulfate in severe pre-eclampsia, which 3 bedside toxicity checks must pass?",
        back: "1. Respiratory rate ≥ 16 breaths/min\n2. Urine output ≥ 30 mL/hr (or ≥ 100 mL over 4 hrs)\n3. Patellar (deep tendon) reflexes present",
        rationale: "Loss of patellar reflex is the earliest clinical sign of magnesium toxicity, followed by respiratory depression; keep 10% Calcium Gluconate (10 mL IV) at the bedside.",
        dueAt: 0,
        intervalHours: 0,
        reps: 0,
    },
    {
        id: "seed-nms",
        program: "RPN",
        topic: "Psychopharmacology Emergency",
        front: "A patient on haloperidol develops fever 39.8°C, 'lead-pipe' muscle rigidity, diaphoresis, and fluctuating BP. What is the diagnosis and immediate action?",
        back: "Neuroleptic Malignant Syndrome (NMS) — Stop the antipsychotic immediately, initiate aggressive cooling & IV hydration, and notify the psychiatrist/physician.",
        rationale: "Unlike acute dystonia (treated with benztropine), NMS is a life-threatening idiosyncratic reaction requiring immediate drug cessation and supportive critical care.",
        dueAt: 0,
        intervalHours: 0,
        reps: 0,
    },
    {
        id: "seed-imnci-planb",
        program: "CHN / NAC / RGN",
        topic: "IMNCI Child Health",
        front: "A 16-month-old child with diarrhoea has sunken eyes, drinks eagerly/thirsty, and skin pinch goes back slowly (< 2 seconds). Which IMNCI plan applies and how much ORS is given?",
        back: "IMNCI Plan B (Some Dehydration) — Give 75 mL/kg of ORS in the clinic over 4 hours and reassess.",
        rationale: "Two or more signs of Some Dehydration require supervised 4-hour ORS rehydration before deciding whether to transition to Plan A or escalate to Plan C.",
        dueAt: 0,
        intervalHours: 0,
        reps: 0,
    },
    {
        id: "seed-artesunate",
        program: "RGN / RM / CHN",
        topic: "Ghana STG Malaria Protocol",
        front: "What is the IV/IM Artesunate dose for a child weighing 15 kg (< 20 kg) versus an adult weighing 60 kg (≥ 20 kg)?",
        back: "• Child < 20 kg: 3.0 mg/kg per dose\n• Adult / Child ≥ 20 kg: 2.4 mg/kg per dose\nSchedule: 0 hr, 12 hr, and 24 hr (minimum 3 parenteral doses).",
        rationale: "Higher pharmacokinetic clearance in children under 20 kg requires 3.0 mg/kg to achieve equivalent therapeutic exposure.",
        dueAt: 0,
        intervalHours: 0,
        reps: 0,
    },
    {
        id: "seed-coldchain",
        program: "CHN / NAP",
        topic: "EPI Immunization Cold Chain",
        front: "At what temperature range must routine EPI vaccines be stored at the health facility fridge, and which VVM stages are safe to use?",
        back: "Storage: +2°C to +8°C.\nVVM: Stages 1 and 2 ONLY (inner square lighter than outer circle). Discard Stages 3 and 4.",
        rationale: "Freeze-sensitive vaccines (Pentavalent, PCV, Rotavirus, TT/Td, IPV) must never freeze; VVM indicates cumulative heat exposure.",
        dueAt: 0,
        intervalHours: 0,
        reps: 0,
    },
    {
        id: "seed-mental-health-act",
        program: "RPN / RGN",
        topic: "Ghana Mental Health Act, 2012 (Act 846)",
        front: "Under Ghana's Mental Health Act, 2012 (Act 846), what is the maximum initial duration for involuntary emergency admission before tribunal/specialist review?",
        back: "Up to 72 hours for emergency/temporary assessment, followed by formal review and Mental Health Tribunal oversight for prolonged involuntary care.",
        rationale: "Act 846 protects the dignity, least-restrictive treatment, and informed consent rights of persons with mental disorders in Ghana.",
        dueAt: 0,
        intervalHours: 0,
        reps: 0,
    },
]

export function loadFlashcardDeck(): SmartFlashcard[] {
    try {
        const raw = localStorage.getItem(DECK_STORAGE_KEY)
        if (!raw) {
            saveFlashcardDeck(SEED_NMC_CARDS)
            return SEED_NMC_CARDS
        }
        const parsed = JSON.parse(raw)
        return Array.isArray(parsed) && parsed.length > 0 ? parsed : SEED_NMC_CARDS
    } catch {
        return SEED_NMC_CARDS
    }
}

export function saveFlashcardDeck(cards: SmartFlashcard[]): void {
    try {
        localStorage.setItem(DECK_STORAGE_KEY, JSON.stringify(cards))
    } catch {
        // Ignore storage quota errors
    }
}

export function addMistakeFlashcard(params: {
    id: string
    program?: string
    topic?: string
    front: string
    back: string
    rationale?: string
}): void {
    if (!params.front.trim()) return
    const deck = loadFlashcardDeck()
    if (deck.some((c) => c.id === params.id)) return
    const card: SmartFlashcard = {
        id: params.id,
        program: params.program || "NMC Rescue",
        topic: params.topic || "Weak-Topic Rescue",
        front: params.front.trim(),
        back: params.back.trim() || "Review the priority nursing intervention and rationale in your course bank.",
        rationale: params.rationale || "Captured from your recent quiz session for spaced-repetition mastery.",
        dueAt: 0,
        intervalHours: 0,
        reps: 0,
        isFromMistake: true,
    }
    saveFlashcardDeck([card, ...deck])
}

export function reviewFlashcard(cardId: string, rating: RecallRating): SmartFlashcard[] {
    const now = Date.now()
    const nextHoursMap: Record<RecallRating, number> = {
        AGAIN: 0,
        HARD: 12,
        GOOD: 48,
        EASY: 120,
    }
    const hrs = nextHoursMap[rating]
    const updated = loadFlashcardDeck().map((c) =>
        c.id === cardId
            ? {
                  ...c,
                  intervalHours: hrs,
                  dueAt: hrs === 0 ? 0 : now + hrs * 60 * 60 * 1000,
                  reps: rating === "AGAIN" ? 0 : c.reps + 1,
              }
            : c
    )
    saveFlashcardDeck(updated)
    return updated
}
