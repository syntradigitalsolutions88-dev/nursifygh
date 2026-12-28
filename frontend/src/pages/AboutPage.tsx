import { Link } from "react-router-dom"

import Footer from "../components/layout/Footer"
import PublicHeader from "../components/layout/PublicHeader"
import Button from "../components/ui/Button"

export default function AboutPage() {
    return (
        <div className="min-h-screen bg-surface">
            <PublicHeader />
            <main className="container-page py-12 lg:py-16 max-w-4xl">
                <span className="inline-block rounded-full bg-brand-50 border border-brand-200 px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-brand-800">
                    For Nursing, Midwifery, Allied Health &amp; PA Students in Ghana
                </span>
                <h1 className="mt-3 text-h1">About NursifyGH</h1>
                <p className="mt-3 text-body text-on-surface-muted leading-relaxed">
                    NursifyGH is an AI-powered study, clinical readiness, and licensing exam preparation platform built specifically for Ghanaian nursing, midwifery, and allied health students across all <strong>13 N&amp;MC, AHPC &amp; MDC</strong> programmes (Levels 100–600).
                </p>

                <section className="mt-10">
                    <h2 className="text-h2">Why we built this</h2>
                    <p className="mt-3 text-body-sm text-on-surface-muted leading-relaxed">
                        Students in Ghana&apos;s Nursing and Midwifery Training Colleges (NMTCs) often rely on scattered WhatsApp PDFs, blurry past papers, and unverified answers. NursifyGH brings <strong>123,500+ N&amp;MC-aligned questions with rationales</strong>, timed CBT mock exams, spoken Oral Viva practice, local ward languages, and clinical simulators into one structured workspace.
                    </p>
                </section>

                <section className="mt-10">
                    <h2 className="text-h2">All New &amp; Core Platform Features</h2>
                    <div className="mt-4 grid gap-4 sm:grid-cols-2">
                        {[
                            {
                                title: "Free Daily Version + Flexible Paid Passes (From GHS 12)",
                                desc: "Register for free and practice daily N&MC questions, check your Cohort Leaderboard rank, and join Vibe Study Hub at GHS 0 — or upgrade to a 120-day Semester Pass for unlimited full access.",
                            },
                            {
                                title: "Voice AI Oral Viva Examiner",
                                desc: "Listen to clinical panel questions spoken aloud, answer using your microphone, and receive instant grading on critical nursing steps and missed actions.",
                            },
                            {
                                title: "Ward Language Bridge (Twi, Ga, Ewe & Hausa)",
                                desc: "Communicate confidently on the ward with essential hospital history-taking, OPD, labour ward, and medication phrases with phonetics and tap-to-listen audio.",
                            },
                            {
                                title: "Unfolding Ward Cases (Live Vitals)",
                                desc: "Manage deteriorating patients step-by-step in Eclampsia (MgSO4), Postpartum Haemorrhage, DKA, and Severe Malaria with SBAR handover feedback.",
                            },
                            {
                                title: "Snap-to-Study-Pack (Vision & Doc AI)",
                                desc: "Snap a photo of any lecture handout or upload a PDF/Word file to generate structured notes, 16:9 PowerPoint slides, and 15–40 practice MCQs.",
                            },
                            {
                                title: "Assignment & NANDA-I Care Plan Studio",
                                desc: "Format school-compliant cover pages, NANDA-I/NIC/NOC care plans, seminar slides, and term papers in DOCX, PPTX, and PDF.",
                            },
                            {
                                title: "24/7 AI Nursing Tutor (Photo Solver & Voice)",
                                desc: "Snap any tough exam question or drug calculation for step-by-step explanations grounded in Ghana GHS/N&MC standards.",
                            },
                            {
                                title: "Cohort Leaderboard, Friday Blitz & Vibe Hub",
                                desc: "Track your live rank in your programme and level anytime, compete in timed NMC Blitz sprints, and collaborate in the Vibe Study Hub.",
                            },
                        ].map((item) => (
                            <div key={item.title} className="rounded-2xl border border-border bg-white p-5 shadow-2xs">
                                <h3 className="text-base font-bold text-on-surface">{item.title}</h3>
                                <p className="mt-1.5 text-sm text-on-surface-muted leading-relaxed">{item.desc}</p>
                            </div>
                        ))}
                    </div>
                </section>

                <section className="mt-10">
                    <h2 className="text-h2">Transparent Student Pricing</h2>
                    <p className="mt-3 text-body-sm text-on-surface-muted leading-relaxed">
                        Start on the <strong>Free Version (GHS 0)</strong> with daily practice questions, readiness tracking, and Cohort Leaderboard access. Unlock unlimited mock exams, Voice AI Oral Viva, Snap-to-Study-Pack, and full clinical tools anytime with a <strong>120-day Semester Pass for GHS 80</strong> (or 7-Day Sprint for GHS 12 / 30-Day Pass for GHS 30) via MTN MoMo, Telecel Cash, or AT Money.
                    </p>
                </section>

                <section className="mt-10 rounded-2xl border border-border bg-white p-6">
                    <h2 className="text-h2">Get in touch</h2>
                    <div className="mt-3 space-y-1.5 text-body-sm">
                        <p className="text-on-surface-muted">
                            <strong className="text-on-surface">Email:</strong>{" "}
                            <a href="mailto:syntradigitalsolutions88@gmail.com" className="text-brand-700 hover:underline">
                                syntradigitalsolutions88@gmail.com
                            </a>
                        </p>
                        <p className="text-on-surface-muted">
                            <strong className="text-on-surface">Phone / WhatsApp:</strong>{" "}
                            <a href="tel:+233556025786" className="text-brand-700 hover:underline">
                                0556 025 786
                            </a>
                        </p>
                    </div>
                    <div className="mt-5 flex flex-wrap gap-3">
                        <Link to="/contact"><Button>Contact support</Button></Link>
                        <Link to="/help"><Button variant="secondary">Browse Help Center →</Button></Link>
                    </div>
                </section>
            </main>
            <Footer />
        </div>
    )
}
