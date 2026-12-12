// Central configuration for the NursifyGH Student WhatsApp Community.
// Set VITE_WHATSAPP_GROUP_URL in Vercel Environment Variables (e.g. https://chat.whatsapp.com/YOUR_INVITE_CODE)
// or paste your invite URL directly into DEFAULT_WHATSAPP_COMMUNITY_URL below.

const DEFAULT_WHATSAPP_COMMUNITY_URL = "https://chat.whatsapp.com/El828W773P2B0aF5a0lfui?s=cl&p=a&iam=2"

export const WHATSAPP_COMMUNITY_URL: string = (
    import.meta.env.VITE_WHATSAPP_GROUP_URL || DEFAULT_WHATSAPP_COMMUNITY_URL
).trim()

export function getWhatsAppShareUrl(): string {
    const appUrl = "https://nursifygh.vercel.app"
    const text =
        "Chale, check out NursifyGH! It has semester & licensure practice questions, timed CBT drills, calculators, reference tools, Assignment Studio, and a 24/7 AI Tutor for Health & Allied Health students (Levels 100-400). Try the free trial here: " +
        appUrl
    return `https://wa.me/?text=${encodeURIComponent(text)}`
}
