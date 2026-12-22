import api from "./client"

export interface ManualPaymentInfo {
    momo_number: string
    momo_name: string
    amount_ghs: string
    duration_days: number
    paystack_enabled?: boolean
    pending: null | {
        id: string
        reference: string
        manual_reference: string
        manual_note: string
        plan_tier?: PlanTierCode
        amount_ghs: string
        duration_days?: number
        submitted_at: string
    }
}

export interface ManualPaymentTransaction {
    id: string
    reference: string
    amount_ghs: string
    status: string
}

export async function getManualPaymentInfo(): Promise<ManualPaymentInfo> {
    const { data } = await api.get<ManualPaymentInfo>("/payments/manual/info/")
    return data
}

export async function initiateManualPayment(
    planTier: PlanTierCode = "SEMESTER_120"
): Promise<ManualPaymentTransaction> {
    const { data } = await api.post<ManualPaymentTransaction>(
        "/payments/manual/initiate/",
        { plan_tier: planTier }
    )
    return data
}

export async function submitManualPayment(payload: {
    reference: string
    manual_reference: string
    manual_note?: string
}): Promise<{ detail: string; transaction: ManualPaymentTransaction }> {
    const { data } = await api.post("/payments/manual/submit/", payload)
    return data
}

import type { SubscriptionStatusPayload } from "../types/api"

export type PlanTierCode = "SPRINT_7" | "MONTHLY_30" | "SEMESTER_120"

export interface PlanOption {
    code: PlanTierCode
    name: string
    shortName: string
    priceGhs: number
    durationDays: number
    badge?: string
    highlight?: boolean
    perks: string[]
}

export const PLAN_OPTIONS: PlanOption[] = [
    {
        code: "SPRINT_7",
        name: "7-Day Exam & Assignment Sprint",
        shortName: "7-Day Sprint",
        priceGhs: 12,
        durationDays: 7,
        badge: "Quick Exam / Paper",
        perks: [
            "Unlimited past-question MCQs, 60-Q CBT mocks & AI Tutor for 7 days",
            "Full Word (.docx), PowerPoint (.pptx) & Print PDF exports in Assignment Studio",
            "Unlimited Snap-to-Study-Pack conversions + Examiner-Trap X-Ray",
        ],
    },
    {
        code: "MONTHLY_30",
        name: "30-Day Monthly Pass",
        shortName: "30-Day Pass",
        priceGhs: 30,
        durationDays: 30,
        badge: "Most Flexible",
        perks: [
            "30 full days of unlimited Pro exam prep, practice guides & Assignment Studio",
            "Includes 2 automatic Streak Shields to protect your study streak",
            "Offline exam packs & audio revision",
        ],
    },
    {
        code: "SEMESTER_120",
        name: "Full Semester Pass (120 Days)",
        shortName: "Semester Pass",
        priceGhs: 80,
        durationDays: 120,
        badge: "Best Value • Save 33%",
        highlight: true,
        perks: [
            "4 full months (120 days) covering mid-sem, practicals & final licensure exams",
            "Includes 4 Streak Shields + 1 FREE 7-Day 'Bless-a-Friend' Gift Pass",
            "Unlimited Word (.docx), Slides (.pptx), PDF exports & AI Study Packs",
        ],
    },
]

export async function initiatePaystackCheckout(payload: {
    plan_tier: PlanTierCode
    callback_url?: string
}): Promise<{
    id: string
    reference: string
    plan_tier: PlanTierCode
    amount_ghs: string
    duration_days: number
    authorization_url: string
}> {
    const { data } = await api.post("/payments/checkout/", {
        provider: "PAYSTACK",
        plan_tier: payload.plan_tier,
        callback_url: payload.callback_url || `${window.location.origin}/checkout/callback`,
    })
    return data
}

export async function verifyPaystackPayment(reference: string): Promise<{
    verified: boolean
    message: string
}> {
    const { data } = await api.get(`/payments/verify/${encodeURIComponent(reference)}/`)
    return data
}

export async function getSubscriptionStatus(): Promise<SubscriptionStatusPayload> {
    const { data } = await api.get<SubscriptionStatusPayload>("/accounts/subscription-status/")
    return data
}

export async function consumeQuota(
    feature: "mcqs" | "ai_prompts" | "weak_rescue" | "ward_audio" | "study_packs",
    amount = 1
): Promise<{ allowed: boolean; is_pro?: boolean; quota_exceeded?: boolean; detail?: string }> {
    const { data } = await api.post("/accounts/quota/consume/", { feature, amount })
    return data
}

export async function qualifySquadReferral(): Promise<{
    qualified: boolean
    reward_granted: boolean
}> {
    const { data } = await api.post("/accounts/squad-referral/qualify/")
    return data
}

export async function redeemGiftCode(code: string): Promise<{
    detail: string
    status: SubscriptionStatusPayload
}> {
    const { data } = await api.post("/accounts/gift-code/redeem/", { code })
    return data
}
