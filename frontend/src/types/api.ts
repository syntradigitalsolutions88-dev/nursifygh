/**
 * TypeScript mirrors of the backend's DRF serializers.
 */

export type StudentLevel = 100 | 200 | 300 | 400
export type NursingProgram =
    | "GENERAL"
    | "MIDWIFERY"
    | "PSYCHIATRIC"
    | "COMMUNITY"
    | "NAC"
    | "NAP"
    | "HIM"
    | "DCE"
    | "HP"
    | "NUT"
    | "MLS"
    | "CMH"
    | "PA"

export const NURSING_PROGRAM_LIST = [
    "GENERAL",
    "MIDWIFERY",
    "PSYCHIATRIC",
    "COMMUNITY",
    "NAC",
    "NAP",
] as const

export const ALLIED_HEALTH_PROGRAM_LIST = [
    "HIM",
    "DCE",
    "HP",
    "NUT",
    "MLS",
    "CMH",
    "PA",
] as const

export const NURSING_PROGRAMS: ReadonlySet<string> = new Set<string>(NURSING_PROGRAM_LIST)
export const ALLIED_HEALTH_PROGRAMS: ReadonlySet<string> = new Set<string>(ALLIED_HEALTH_PROGRAM_LIST)
const CLINICAL_ALLIED_LIST = ["PA", "CMH"] as const
const CLINICAL_PRACTICE_SET: ReadonlySet<string> = new Set<string>([
    ...NURSING_PROGRAM_LIST,
    ...CLINICAL_ALLIED_LIST,
])
const DIAGNOSTICS_ATLAS_SET: ReadonlySet<string> = new Set<string>([
    ...NURSING_PROGRAM_LIST,
    ...CLINICAL_ALLIED_LIST,
    "MLS",
])
const PARTOGRAPH_SET: ReadonlySet<string> = new Set<string>([
    "GENERAL",
    "MIDWIFERY",
    "COMMUNITY",
    "NAC",
    "NAP",
])

export function isAlliedHealthProgram(program?: string | null): boolean {
    return ALLIED_HEALTH_PROGRAMS.has(String(program || "").toUpperCase())
}

export function isNursingProgram(program?: string | null): boolean {
    return NURSING_PROGRAMS.has(String(program || "").toUpperCase())
}

export function hasClinicalPractice(program?: string | null): boolean {
    return CLINICAL_PRACTICE_SET.has(String(program || "").toUpperCase())
}

export function hasDiagnosticsAtlas(program?: string | null): boolean {
    return DIAGNOSTICS_ATLAS_SET.has(String(program || "").toUpperCase())
}

export function hasPartographLab(program?: string | null): boolean {
    return PARTOGRAPH_SET.has(String(program || "").toUpperCase())
}

export function getRegulatoryCouncilCode(program?: string | null): "N&MC" | "AHPC" | "MDC" {
    const p = String(program || "").toUpperCase()
    if (p === "PA") return "MDC"
    if (ALLIED_HEALTH_PROGRAMS.has(p)) return "AHPC"
    return "N&MC"
}

export function getProgramShortCode(program?: string | null): string {
    const p = String(program || "").toUpperCase()
    if (p === "GENERAL") return "RGN"
    if (p === "PSYCHIATRIC") return "RPN"
    if (p === "MIDWIFERY") return "RM"
    if (p === "COMMUNITY") return "CHN"
    if (p === "NAC") return "NAC"
    if (p === "NAP") return "NAP"
    if (p === "HIM") return "HIM"
    if (p === "DCE") return "DCE"
    if (p === "HP") return "HP"
    if (p === "NUT") return "NUT"
    if (p === "MLS") return "MLS"
    if (p === "CMH") return "CMH"
    if (p === "PA") return "PA"
    return p || "—"
}

export function getProgramLabel(program?: string | null): string {
    const p = String(program || "").toUpperCase()
    if (p === "GENERAL") return "General Nursing (RGN)"
    if (p === "PSYCHIATRIC") return "Psychiatric Nursing (RPN)"
    if (p === "MIDWIFERY") return "Midwifery (RM)"
    if (p === "COMMUNITY") return "Community Health (CHN)"
    if (p === "NAC") return "Nurse Assistant Clinical (NAC)"
    if (p === "NAP") return "Nurse Assistant Preventive (NAP)"
    if (p === "HIM") return "Health Information Management (HIM)"
    if (p === "DCE") return "Disease Control & Epidemiology (DCE)"
    if (p === "HP") return "Health Promotion (HP)"
    if (p === "NUT") return "Community Health Nutrition (NUT)"
    if (p === "MLS") return "Medical Laboratory Sciences (MLS)"
    if (p === "CMH") return "Community Mental Health (CMH)"
    if (p === "PA") return "Physician Assistantship (PA)"
    return p || "Health Sciences"
}
export type PlanTier = "FREE" | "SPRINT_7" | "MONTHLY_30" | "SEMESTER_120" | "SQUAD_REWARD"

export interface User {
    is_staff?: boolean
    is_superuser?: boolean
    id: string
    email: string
    full_name: string
    phone_number: string
    level: StudentLevel
    level_display: string
    program: NursingProgram
    program_display: string
    institution: string
    exam_date: string | null
    has_seen_tour: boolean
    is_subscribed: boolean
    has_paid: boolean
    is_on_trial: boolean
    subscription_expires_at: string | null
    has_active_subscription: boolean
    active_plan_tier?: PlanTier
    streak_shields?: number
    lifetime_study_packs_used?: number
    squad_referral_code?: string | null
    date_joined: string
    is_ambassador: boolean
    referral_code: string | null
    referred_by: string | null
    momo_network?: string
    momo_number?: string
    momo_name?: string
}

export interface LoginRequest {
    email: string
    password: string
}

export interface LoginResponse {
    access: string
    refresh: string
}

export interface RegisterRequest {
    email: string
    full_name: string
    phone_number: string
    level: StudentLevel
    program: NursingProgram
    institution: string
    password: string
    password_confirm: string
    referred_by?: string
}

export interface RefreshResponse {
    access: string
}

// ---------------------------------------------------------------------------
// Academics — courses, quizzes
// ---------------------------------------------------------------------------
export interface Course {
    id: string
    code: string
    title: string
    category: string
    category_display: string
    level: StudentLevel
    level_display: string
    program: NursingProgram
    program_display: string
    semester: string
    semester_display: string
    question_count: number
}

export interface Choice {
    id: string
    text: string
    position: number
}

export interface Question {
    id: string
    text: string
    choices: Choice[]
}

export interface CourseDetail {
    id: string
    code: string
    title: string
    description: string
    category: string
    category_display: string
    level: StudentLevel
    level_display: string
    program: NursingProgram
    program_display: string
    semester: string
    semester_display: string
    questions: Question[]
}

export interface QuizAnswerInput {
    question_id: string
    choice_id: string | null
}

export interface QuizSubmitRequest {
    course_id: string
    answers: QuizAnswerInput[]
}

export interface ChoiceResult {
    id: string
    text: string
    position: number
}

export interface QuestionResult {
    id: string
    text: string
    rationale: string
    choices: ChoiceResult[]
    correct_choice_id: string | null
}

export interface QuizAnswerResult {
    question: QuestionResult
    selected_choice_id: string | null
    is_correct: boolean
}

export interface QuizAttemptResult {
    id: string
    course_id: string
    course_code: string
    course_title: string
    total_questions: number
    correct_answers: number
    score_percentage: string
    started_at: string
    completed_at: string | null
    answers: QuizAnswerResult[]
}

// ---------------------------------------------------------------------------
// Care plans
// ---------------------------------------------------------------------------
export interface NandaDiagnosis {
    id: string
    code: string
    label: string
    domain: string
    domain_display: string
    definition: string
    defining_characteristics: string
    related_factors: string
    edition_year: number
}

export interface CarePlanTemplateSummary {
    id: string
    title: string
    description: string
    primary_diagnosis: string
    primary_diagnosis_label: string
    primary_diagnosis_domain: string
    course: string | null
    is_published: boolean
}

export interface SmartGoal {
    id: string
    specific: string
    measurable: string
    achievable: string
    relevant: string
    time_bound: string
    position: number
}

export interface Intervention {
    id: string
    action: string
    rationale: string
    position: number
}

export interface CarePlanSummary {
    id: string
    title: string
    primary_diagnosis: string
    primary_diagnosis_label: string
    is_public: boolean
    is_submitted: boolean
    submitted_at: string | null
    goal_count: number
    intervention_count: number
    created_at: string
    updated_at: string
}

export interface CarePlanDetail {
    id: string
    title: string
    patient_scenario: string
    primary_diagnosis: NandaDiagnosis
    source_template: string | null
    is_public: boolean
    is_submitted: boolean
    submitted_at: string | null
    goals: SmartGoal[]
    interventions: Intervention[]
    created_at: string
    updated_at: string
}

export interface CreateCarePlanRequest {
    title: string
    patient_scenario: string
    primary_diagnosis: string
    is_public: boolean
}

export interface CreateSmartGoalRequest {
    specific: string
    measurable: string
    achievable: string
    relevant: string
    time_bound: string
}

export interface CreateInterventionRequest {
    action: string
    rationale: string
}

export interface CarePlanShareLink {
    id: string
    token: string
    expires_at: string
    revoked: boolean
    created_at: string
}

export interface PublicCarePlan {
    id: string
    title: string
    patient_scenario: string
    student_name: string
    student_level_display?: string
    student_program_display?: string
    student_institution?: string
    primary_diagnosis: NandaDiagnosis
    goals: SmartGoal[]
    interventions: Intervention[]
    view_count: number
    average_rating: number | null
    rating_count: number
    created_at: string
    updated_at: string
}

export interface CreateRatingRequest {
    score: number
    comment?: string
}

export interface CarePlanRating {
    id: string
    rater_email: string
    score: number
    comment: string
    created_at: string
    updated_at: string
}

// ---------------------------------------------------------------------------
// Payments
// ---------------------------------------------------------------------------
export interface PaymentTransaction {
    id: string
    provider: "PAYSTACK" | "HUBTEL"
    provider_display: string
    reference: string
    provider_reference: string
    amount_ghs: string
    status: "PENDING" | "SUCCESS" | "FAILED" | "ABANDONED"
    status_display: string
    duration_days: number
    authorization_url: string
    initiated_at: string
    completed_at: string | null
}

export interface InitiateCheckoutRequest {
    provider?: "PAYSTACK" | "HUBTEL"
    amount_ghs?: string
    duration_days?: number
    reference?: string
}

// ---------------------------------------------------------------------------
// Ambassador
// ---------------------------------------------------------------------------
export interface AmbassadorStats {
    referral_code: string
    phone_number?: string
    momo_network?: string
    momo_number?: string
    momo_name?: string
    total_earned: string
    pending_payout: string
    paid_out: string
    referral_count: number
    can_cash_out: boolean              // NEW
    cleared_amount: string             // NEW
    next_payout_date: string | null
    payout_requested_at?: string | null    // NEW
    payout_history?: Array<{
        settled_at: string
        amount_ghs: string
        referrals_count: number
        momo_network: string
        momo_number: string
        momo_name: string
    }>
    recent: {
        amount: string
        referred_email: string
        full_name?: string
        status?: string
        is_paid_out: boolean
        date: string
    }[]
  pending_referrals?: number
  confirmed_referrals?: number
  total_referrals?: number
}


export interface QuotaBucket {
    used: number
    limit: number | null
    remaining: number | null
}

export interface SubscriptionStatusPayload {
    is_pro: boolean
    is_expired: boolean
    is_on_trial: boolean
    has_paid: boolean
    active_plan_tier: PlanTier
    subscription_expires_at: string | null
    days_remaining: number
    streak_shields: number
    quotas: {
        mcqs: QuotaBucket
        ai_prompts: QuotaBucket
        weak_rescue: QuotaBucket
        ward_audio: QuotaBucket
        study_packs: QuotaBucket
    }
    squad_referral: {
        code: string
        total_qualified: number
        slots_filled: number
        slots_required: number
        unlocks_earned: number
        campus_leader: boolean
        recruits: Array<{ name: string; institution: string }>
    }
    gift_codes: Array<{
        code: string
        duration_days: number
        created_at: string
    }>
}
