import { useCallback, useEffect, useMemo, useState } from "react"
import api from "../api/client"

interface OutreachRecipient {
    id: string
    full_name: string
    first_name: string
    email: string
    phone_number: string
    wa_phone: string
    program: string
    level: string | number
    institution?: string
    status: string
}

interface CachedAudiencePayload {
    total: number
    email_count: number
    whatsapp_count: number
    recipients: OutreachRecipient[]
    cachedAt: number
}

type PresetCategory = "Daily Drops" | "Welcome & Onboarding" | "All-in-One" | "Clinical & Ward" | "Study Hacks" | "Exam & Blitz" | "Win-Back & VIP"

interface FeatureDraftPreset {
    id: string
    category: PresetCategory
    pill: string
    aiDirective: string
    subject: string
    body: string
    groupPost: string
}

const FEATURE_PRESETS: FeatureDraftPreset[] = [
    {
        id: "daily_monday_fresh_start",
        category: "Daily Drops",
        pill: "📅 Monday Fresh Week Kickoff",
        aiDirective: "Energetic Monday morning motivation encouraging nursing and allied health students to set a 7-day study streak on NursifyGH",
        subject: "Happy Monday {{first_name}}! Start Your 7-Day Study Streak Today 📅🩺",
        body: `Happy Monday {{first_name}} 👋! New week, fresh clinical goals, and another chance to get closer to passing your licensure exam on the first sitting. 💪🩺

Kick off your week in 5 minutes on NursifyGH (Free access live!):
✅ Solve today's 10-question practice drill
✅ Check your Exam Readiness Score
✅ Keep your Day-1 Monday streak alive!

Start your Monday drill now: https://nursifygh.vercel.app/dashboard`,
        groupPost: `📅🔥 *MONDAY MOTIVATION FOR EVERY NURSING & ALLIED HEALTH STUDENT!* 🇬🇭🩺

New week, fresh energy! Don't wait until exam timetable drops before you start revising:
1️⃣ Open *NursifyGH* (Free daily access active!)
2️⃣ Knock out *10 Practice Questions* today to lock in your *Monday Streak*
3️⃣ Read every clinical rationale so the concept sticks for good!

Start your week strong right now: 👉 https://nursifygh.vercel.app/dashboard`,
    },
    {
        id: "daily_tuesday_pharma_calc",
        category: "Daily Drops",
        pill: "💊 Tuesday Drug & IV Calc Drill",
        aiDirective: "Tuesday clinical focus on mastering Ghana STG pharmacology, IV drip rates, and paediatric dosage calculations without stress",
        subject: "Tuesday Clinical Drill: Master Drug Doses & IV Drip Rates 💊🧮",
        body: `Hi {{first_name}} 👋, happy Tuesday! Drug calculations and Ghana STG pharmacology are two of the easiest ways to boost your exam and ward confidence once you practice them daily.

Jump on NursifyGH today to test:
💊 Instant IV Drip Rate & Paediatric Dosage Calculators
🩺 Pharmacology & Therapeutics MCQs with clear rationales
🗣️ Bedside medication instructions in Twi, Ga, Ewe & Hausa

Practice free right now: https://nursifygh.vercel.app`,
        groupPost: `💊🧮 *TUESDAY CLINICAL FOCUS: NEVER MISS A DRUG CALCULATION AGAIN!*

Whether you're on the ward or preparing for CBT, *NursifyGH* has your back every Tuesday:
✅ *IV Drip Rate & Paediatric Dosage Calculators* (mg, mL, drops/min)
✅ *Ghana STG Pharmacology Drills* with step-by-step rationales
✅ *Ward Language Bridge* to explain medication timing in *Twi, Ga, Ewe & Hausa*!

Test yourself free today: 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "daily_wednesday_midweek_boost",
        category: "Daily Drops",
        pill: "⚡ Wednesday Midweek Momentum",
        aiDirective: "Midweek Wednesday check-in encouraging students not to lose momentum halfway through the week",
        subject: "Midweek Check-In {{first_name}}: Keep Your Study Momentum Alive ⚡🩺",
        body: `Hey {{first_name}} 👋, we're halfway through the week already! Even if lectures or ward rounds kept you busy since Monday, 10 focused minutes today keeps your brain sharp.

Hop onto NursifyGH for a quick midweek drill, test 1 Voice AI Oral Viva question, or review your weak topics (Free access active!): https://nursifygh.vercel.app/dashboard`,
        groupPost: `⚡🩺 *WEDNESDAY MIDWEEK CHECK-IN: DON'T BREAK YOUR CHAIN!*

Halfway through the week! Even if lectures or ward shifts drained your energy today, invest just *10 minutes* tonight:
✅ Complete *1 Quick 10-Question Drill* on *NursifyGH*
✅ Test *Voice AI Oral Viva* out loud
✅ Watch your *Exam Readiness Score* climb!

Jump in free right now: 👉 https://nursifygh.vercel.app/dashboard`,
    },
    {
        id: "daily_thursday_osce_careplan",
        category: "Daily Drops",
        pill: "📋 Thursday OSCE & Care Plan Prep",
        aiDirective: "Thursday practical preparation focusing on 10-minute OSCE checklists, NANDA-I care plans, and Voice AI Oral Viva",
        subject: "Thursday Practical Prep: OSCE Checklists & Care Plans Made Easy 📋🩺",
        body: `Hi {{first_name}} 👋, getting ready for clinical sign-offs, practicals, or ward assessments?

Open NursifyGH today for:
📋 Step-by-step 10-Minute OSCE Procedure Checklists
📝 NANDA-I Nursing Care Plans & Priority Interventions
🎙️ Voice AI Oral Viva to practice answering examiners out loud!

Review before your next clinical session: https://nursifygh.vercel.app`,
        groupPost: `📋🩺 *THURSDAY PRACTICAL & OSCE PREP ON NURSIFYGH!*

Preparing for ward sign-offs, practical exams, or clinical viva? Review faster with:
✅ *10-Minute OSCE Checklists* (critical steps highlighted!)
✅ *NANDA-I Care Plans* & priority nursing interventions
✅ *Voice AI Oral Viva* to practice speaking under examiner pressure!

Open your practical toolkit free: 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "daily_friday_blitz_showdown",
        category: "Daily Drops",
        pill: "🔥 Friday N&MC Blitz Showdown",
        aiDirective: "High-energy Friday clinical blitz showdown inviting students to compete on the Ghana Cohort Leaderboard",
        subject: "It's Friday {{first_name}}! Join Today's N&MC Clinical Blitz 🔥🏆",
        body: `Yo {{first_name}} 👋, it's Friday! Before you unwind for the weekend, jump into the NursifyGH Friday Blitz Arena and put points on the board for your college!

Knock out a fast 15-question clinical sprint, climb the national leaderboard, and see where your school ranks today: https://nursifygh.vercel.app/leaderboard`,
        groupPost: `🔥🏆 *TGIF — IT'S FRIDAY CLINICAL BLITZ DAY ON NURSIFYGH!* 🇬🇭🩺

Before your weekend starts, represent your college in the *Friday Blitz Arena*:
⚡ Smash a fast *15-Question Clinical Sprint*
⚔️ Challenge your classmates in a *Live 1v1 Quiz Battle*
🏫 Push your school up the *Ghana Cohort Leaderboard*!

Enter the Blitz Arena free now: 👉 https://nursifygh.vercel.app/leaderboard`,
    },
    {
        id: "daily_saturday_cbt_mock",
        category: "Daily Drops",
        pill: "🖥️ Saturday 60-Min CBT Mock Day",
        aiDirective: "Weekend Saturday timed 60-minute CBT mock exam push so students build real exam endurance",
        subject: "Saturday Exam Simulation: Take 1 Timed CBT Mock Today 🖥️🎓",
        body: `Happy Saturday {{first_name}} 👋! Weekends are the best time to test yourself under real exam conditions without lecture rush.

Take one timed 60-minute CBT Mock Exam on NursifyGH today, spot the exact topics costing you marks, and review the rationales while your mind is fresh: https://nursifygh.vercel.app`,
        groupPost: `🖥️🎓 *SATURDAY CBT MOCK CHALLENGE: TRAIN LIKE EXAM DAY IS TOMORROW!*

No morning lectures today — use 1 hour this Saturday to test your real exam readiness on *NursifyGH*:
1️⃣ Take a timed *60-Minute CBT Mock Exam*
2️⃣ Check your *Weak-Topic Breakdown* immediately after submitting
3️⃣ Ask the *24/7 AI Tutor* to explain any tricky question!

Start your Saturday mock free: 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "daily_sunday_week_reset",
        category: "Daily Drops",
        pill: "🙏 Sunday Reset & Slide-to-Quiz Prep",
        aiDirective: "Calm, encouraging Sunday evening reset encouraging students to convert Monday's lecture slides into notes and MCQs using Snap-to-Study-Pack",
        subject: "Sunday Study Reset {{first_name}}: Prep Tomorrow's Slides in Seconds 📸✨",
        body: `Happy Sunday {{first_name}} 👋! Getting ready for Monday lectures?

Upload tomorrow's lecture PDF or handout photo into Snap-to-Study-Pack on NursifyGH — in seconds you'll get clean summary notes, revision slides, and custom practice MCQs so you walk into class already ahead: https://nursifygh.vercel.app/study-pack`,
        groupPost: `🙏✨ *SUNDAY NIGHT STUDY RESET: WALK INTO MONDAY LECTURES ALREADY PREPARED!*

Have bulky PDFs or handouts waiting for this week's classes?
1️⃣ Upload any *PDF, DOCX, PPTX, or Handout Photo* into *Snap-to-Study-Pack* on *NursifyGH*
2️⃣ Get instant *High-Yield Revision Notes + Custom MCQs*
3️⃣ Sleep tonight knowing you're already ahead for Monday!

Try Snap-to-Study-Pack now: 👉 https://nursifygh.vercel.app/study-pack`,
    },
    {
        id: "daily_morning_ward_brief",
        category: "Daily Drops",
        pill: "🌅 6 AM Pre-Ward Quick Pocket Check",
        aiDirective: "Early morning message for students heading to clinical ward shifts with quick access to drug calculators, ward languages, and emergency protocols",
        subject: "Heading to the Ward This Morning, {{first_name}}? Quick Pocket Check 🌅🩺",
        body: `Good morning {{first_name}} 🌅! Heading to the ward or OPD today? Keep NursifyGH open in your pocket for instant backup:

🩺 Unfolding Emergency Protocols (Eclampsia, PPH, DKA & Severe Malaria)
💊 Instant IV Drip & Paediatric Drug Calculators
🗣️ Bedside Twi, Ga, Ewe & Hausa Phrases with audio

Have a smooth, confident shift today: https://nursifygh.vercel.app`,
        groupPost: `🌅🩺 *GOOD MORNING TO EVERYONE ON WARD SHIFT TODAY!*

Keep *NursifyGH* ready in your pocket during rounds & OPD:
✅ *IV Drip & Paediatric Drug Calculators* (zero math panic!)
✅ *Bedside Twi, Ga, Ewe & Hausa* phrases + audio pronunciation
✅ *Emergency Ward Protocols & OSCE Checklists*

Have a great clinical shift: 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "daily_afternoon_break_5min",
        category: "Daily Drops",
        pill: "☀️ 3-Min Afternoon Break Drill",
        aiDirective: "Short midday message encouraging students waiting between lectures or lunch break to solve 5 quick MCQs",
        subject: "Got 3 Minutes Between Classes, {{first_name}}? Quick 5-Q Drill ☀️⚡",
        body: `Hey {{first_name}} 👋, waiting for your next lecture or taking a quick afternoon break?

Turn 3 spare minutes into 5 solved N&MC questions on NursifyGH right now — small daily reps beat last-minute cramming every single time: https://nursifygh.vercel.app/dashboard`,
        groupPost: `☀️⚡ *WAITING FOR A LECTURER OR TAKING AN AFTERNOON BREAK?*

Turn 3 spare minutes into progress right now:
👉 Open *NursifyGH* → Knock out *5 Quick Practice Questions* → Read the rationales!

Small daily drills build first-sitting passes: 👉 https://nursifygh.vercel.app/dashboard`,
    },
    {
        id: "daily_streak_saver_ping",
        category: "Daily Drops",
        pill: "🔥 Evening Streak Saver (Before Midnight)",
        aiDirective: "Urgent yet friendly evening nudge reminding students to complete 1 quick drill before midnight to protect their study streak",
        subject: "Don't Lose Your Study Streak Tonight, {{first_name}}! 🔥⏰",
        body: `Quick reminder {{first_name}} ⏰! Before today ends at midnight, jump on NursifyGH and solve just 5–10 quick questions to protect your daily study streak and boost your Exam Readiness Score.

Takes less than 3 minutes: https://nursifygh.vercel.app/dashboard`,
        groupPost: `🔥⏰ *EVENING STREAK SAVER — 3 MINUTES BEFORE MIDNIGHT!*

Don't let today end without touching at least *5 Practice Questions*!
Open *NursifyGH* (Free version live!), complete one quick drill, and keep your daily study streak alive: 👉 https://nursifygh.vercel.app/dashboard`,
    },
    {
        id: "allied_health_expansion",
        category: "All-in-One",
        pill: "🏥 Nursing + Allied Health Full Coverage",
        aiDirective: "Announcement highlighting that NursifyGH covers Nursing & Midwifery (RGN, RM, RPN, CHN, NAC/NAP) plus Allied Health programs (Medical Lab, Physician Assistant, HIM, HEP, CMH)",
        subject: "NursifyGH Now Covers Nursing, Midwifery & Allied Health Programs! 🏥🇬🇭",
        body: `Hi {{first_name}} 👋, whether you're studying Nursing, Midwifery, or Allied Health in Ghana, NursifyGH is built for your daily revision!

Practice free daily MCQs, Readiness Analytics, Snap-to-Study-Pack & AI Tutor across:
🩺 Nursing & Midwifery: RGN, RM, RPN, CHN & NAC/NAP
🔬 Allied Health: Medical Laboratory (MLS), Physician Assistant (PA), Health Information Management (HIM), HEP & CMH

Log in free today: https://nursifygh.vercel.app`,
        groupPost: `🏥🇬🇭 *NURSING, MIDWIFERY & ALLIED HEALTH STUDENTS — ALL ON ONE PLATFORM!*

*NursifyGH* now supports daily free revision, AI Tutor, Snap-to-Study-Pack & Readiness Analytics across:
✅ *Nursing & Midwifery:* RGN, RM, RPN, CHN, NAC & NAP
✅ *Allied Health:* Medical Laboratory (MLS), Physician Assistant (PA), Health Information Management (HIM), HEP & CMH

Share with your classmates & log in free: 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "install_pwa_homescreen",
        category: "Welcome & Onboarding",
        pill: "📲 Install NursifyGH on Your Phone Screen",
        aiDirective: "Simple 3-step guide showing students how to add NursifyGH to their phone home screen so it opens like an app",
        subject: "Put NursifyGH on Your Phone Home Screen in 10 Seconds 📲⚡",
        body: `Hi {{first_name}} 👋, want NursifyGH to open in 1 tap right from your phone's home screen (just like WhatsApp)?

Do this quick 10-second setup:
1️⃣ Open https://nursifygh.vercel.app in Chrome (Android) or Safari (iPhone)
2️⃣ Tap the browser menu (⋮ on Android or Share □↑ on iPhone)
3️⃣ Tap "Add to Home Screen" / "Install App"

Now your practice drills, drug calculators & ward languages are always 1 tap away!`,
        groupPost: `📲⚡ *PUT NURSIFYGH ON YOUR PHONE HOME SCREEN IN 10 SECONDS!*

Stop typing the website link every time you want to study:
1️⃣ Open 👉 https://nursifygh.vercel.app in *Chrome* (Android) or *Safari* (iPhone)
2️⃣ Tap *⋮ (Menu)* on Android or *Share (□↑)* on iPhone
3️⃣ Tap *"Add to Home Screen"* / *"Install App"*

Now *NursifyGH* sits right on your phone screen for 1-tap revision! 🩺📱`,
    },
    {
        id: "welcome_zero_quiz_nudge",
        category: "Welcome & Onboarding",
        pill: "🎯 Unlock Your First Readiness Score",
        aiDirective: "Encouraging nudge for registered students who haven't completed their first practice drill yet",
        subject: "{{first_name}}, Unlock Your Exam Readiness Score in 3 Minutes 🎯🩺",
        body: `Hey {{first_name}} 👋, we noticed your NursifyGH account is ready, but you haven't unlocked your Exam Readiness Score yet!

Take one quick 10-question starter drill today (100% free) — NursifyGH will immediately show your baseline score and highlight which topics to focus on first: https://nursifygh.vercel.app/dashboard`,
        groupPost: `🎯🩺 *CREATED YOUR NURSIFYGH ACCOUNT BUT HAVEN'T TAKEN YOUR FIRST DRILL YET?*

Take just *1 Free 10-Question Starter Drill* today to unlock your personal *Exam Readiness Score* and see where you stand right now: 👉 https://nursifygh.vercel.app/dashboard`,
    },
    {
        id: "clinical_maternity_labour",
        category: "Clinical & Ward",
        pill: "🤰 Labour Ward, PPH & Eclampsia Mastery",
        aiDirective: "Clinical focus on Midwifery and Obstetric emergencies including PPH active management, MgSO4 Eclampsia protocol, and Partograph monitoring",
        subject: "Labour Ward Must-Knows: PPH, Eclampsia (MgSO4) & Partograph 🤰🩺",
        body: `Hi {{first_name}} 👋, Obstetric & Midwifery emergencies are high-yield in both N&MC exams and labour ward rotations!

Review these critical protocols on NursifyGH today:
🚨 Severe Pre-Eclampsia & Eclampsia (Magnesium Sulphate loading & toxicity signs)
🚨 Primary Postpartum Haemorrhage (AMTSL & emergency response)
📊 Partograph alert & action lines + newborn APGAR care

Practice Obstetric & Midwifery cases free: https://nursifygh.vercel.app/cases`,
        groupPost: `🤰🩺 *LABOUR WARD & MIDWIFERY HIGH-YIELD REVISION ON NURSIFYGH!*

Master the obstetric emergencies every examiner and ward matron tests:
⚡ *Eclampsia & MgSO4 Protocol* (dosing + reflexes/respiratory monitoring)
⚡ *Primary Postpartum Haemorrhage (PPH)* step-by-step stabilization
⚡ *Partograph Interpretation & Newborn Resuscitation*

Practice live cases & MCQs free: 👉 https://nursifygh.vercel.app/cases`,
    },
    {
        id: "clinical_medsurg_emergencies",
        category: "Clinical & Ward",
        pill: "🚑 Med-Surg Emergencies (DKA, Malaria & Shock)",
        aiDirective: "Clinical Med-Surg focus on Diabetic Ketoacidosis, Severe Malaria artesunate protocol, and shock management",
        subject: "Med-Surg Ward Challenge: Can You Stabilize DKA & Severe Malaria? 🚑🩺",
        body: `Hi {{first_name}} 👋, when a patient arrives in the emergency unit with Diabetic Ketoacidosis (DKA), Severe Malaria, or Hypovolaemic Shock, priority nursing order saves lives (and scores full exam marks!).

Test your bedside decision-making on NursifyGH's Unfolding Ward Cases & Med-Surg drills today: https://nursifygh.vercel.app/cases`,
        groupPost: `🚑🩺 *MED-SURG & EMERGENCY UNIT DRILL ON NURSIFYGH!*

Test your clinical priorities on Ghana's most tested acute conditions:
✅ *Diabetic Ketoacidosis (DKA)* fluid & insulin sequence
✅ *Severe Malaria* IV Artesunate dosing & hypoglycaemia checks
✅ *Shock, Airway & Fluid Balance* bedside scenarios

Play an Unfolding Ward Case free: 👉 https://nursifygh.vercel.app/cases`,
    },
    {
        id: "study_ai_tutor_explain",
        category: "Study Hacks",
        pill: "🤖 Ask 24/7 AI Tutor Any Tough Topic",
        aiDirective: "Showing students how to use NursifyGH's 24/7 AI Nursing Tutor to simplify difficult pathophysiology, pharmacology, and past questions",
        subject: "Stuck on a Tough Topic, {{first_name}}? Ask Your 24/7 AI Tutor 🤖💡",
        body: `Hi {{first_name}} 👋, whenever a textbook explanation feels too complicated or you want a past question broken down in simple Ghanaian clinical terms, ask your 24/7 AI Tutor on NursifyGH!

Paste any tough concept or question and get a clear, step-by-step explanation in seconds: https://nursifygh.vercel.app/ai-tutor`,
        groupPost: `🤖💡 *STUCK ON A CONFUSING TOPIC AT MIDNIGHT? ASK YOUR 24/7 AI TUTOR!*

Don't waste hours staring at complicated notes — open *AI Tutor* on *NursifyGH*:
✅ Get plain-English breakdowns of tough *Pharmacology & Pathophysiology*
✅ Ask for *Memory Mnemonics & Exam Tips*
✅ Practice *Voice AI Oral Viva* right inside the same workspace!

Try it free now: 👉 https://nursifygh.vercel.app/ai-tutor`,
    },
    {
        id: "winback_weekend_free_pass",
        category: "Win-Back & VIP",
        pill: "🎁 Reminder: Free Daily Access Is Open!",
        aiDirective: "Friendly win-back message reminding students that NursifyGH has permanent free daily practice so nobody is locked out",
        subject: "No Pass Needed to Study Today, {{first_name}} — Free Access Is Live! 🎁🩺",
        body: `Hey {{first_name}} 👋, just a quick reminder that you don't need an active paid pass to use NursifyGH every day!

Log in free anytime for daily N&MC practice questions, your Readiness Meter, Voice AI Oral Viva, and Ward Language Bridge (Twi/Ga/Ewe/Hausa): https://nursifygh.vercel.app`,
        groupPost: `🎁🩺 *QUICK REMINDER: YOU DON'T NEED TO PAY FIRST TO STUDY ON NURSIFYGH!*

*Free Daily Access* is open to every student:
✅ Solve daily *Practice Questions* with clinical rationales
✅ Track your *Exam Readiness Score & Streak*
✅ Explore *Voice Oral Viva, Ward Languages & Unfolding Ward Cases*

Log in free right now: 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "viral_invite_study_partner",
        category: "Exam & Blitz",
        pill: "🤝 Challenge Your Study Partner (1v1)",
        aiDirective: "Fun peer-to-peer message encouraging students to challenge a roommate or classmate to a live 1v1 quiz battle",
        subject: "Think You Can Beat Your Study Partner in a 1v1 Clinical Battle? 🤝⚔️",
        body: `Yo {{first_name}} 👋, studying with a roommate or classmate is 10x more fun when there's a score on the line!

Open NursifyGH's Live Quiz Battle Arena, create a 1v1 room, and challenge your study partner to see who tops today's clinical questions: https://nursifygh.vercel.app/leaderboard`,
        groupPost: `🤝⚔️ *CHALLENGE YOUR HOSTEL ROOMMATE OR STUDY PARTNER TO A 1v1 QUIZ BATTLE!*

Who actually knows more clinical questions in your group? Put it to the test on *NursifyGH*:
1️⃣ Open 👉 https://nursifygh.vercel.app/leaderboard
2️⃣ Tap *Create Live Battle Room*
3️⃣ Drop the room link here and settle it in 3 minutes! 🔥🩺`,
    },
    {
        id: "welcome_new_student",
        category: "Welcome & Onboarding",
        pill: "👋 Official New Student Welcome",
        aiDirective: "Warm, encouraging welcome message for a newly registered Ghanaian nursing or midwifery student on NursifyGH",
        subject: "Welcome to NursifyGH, {{first_name}}! Your Study Companion Is Ready 🩺🇬🇭",
        body: `Hi {{first_name}} 👋, welcome to NursifyGH! We're excited to have you on board. 🩺🇬🇭

Your free student account is active right now. Here is how to get the most out of it today:
1️⃣ Take a quick 10-question N&MC practice drill in your program
2️⃣ Check your Exam Readiness Score & read every clinical rationale
3️⃣ Explore Voice AI Oral Viva, Ward Language Bridge (Twi/Ga/Ewe/Hausa) & Unfolding Ward Cases

Log in anytime here: https://nursifygh.vercel.app/dashboard

Reply anytime if you need help setting up your courses!`,
        groupPost: `👋🩺 *WELCOME TO ALL NEW NURSING & MIDWIFERY STUDENTS ON NURSIFYGH!* 🇬🇭

If you just created your *NursifyGH* account, welcome to the family! Here is your quick Day-1 start guide:
1️⃣ Log in & open your *Programme Practice Drills* (all 13 N&MC, AHPC & MDC programmes)
2️⃣ Test *Voice AI Oral Viva* & *Ward Language Bridge (Twi, Ga, Ewe & Hausa)*
3️⃣ Build your daily *Exam Readiness Streak* for free!

Open your dashboard now: 👉 https://nursifygh.vercel.app/dashboard`,
    },
    {
        id: "welcome_day1_tour",
        category: "Welcome & Onboarding",
        pill: "🩺 Day-1 Quick Start (3 Taps)",
        aiDirective: "Short, friendly Day-1 onboarding check-in helping a new student complete their first quiz and save NursifyGH to their home screen",
        subject: "Quick 2-Minute Setup for Your NursifyGH Account, {{first_name}} 🚀",
        body: `Hey {{first_name}} 👋, welcome again to NursifyGH! Just checking in to help you get started smoothly:

✅ Tap 1: Open https://nursifygh.vercel.app/dashboard
✅ Tap 2: Start a 10-question drill to unlock your Readiness Score
✅ Tap 3: Tap "Add to Home Screen" in your browser so NursifyGH opens like a native app before ward rounds or hostel study!

Need any help? Just reply to this message.`,
        groupPost: `🚀📱 *NEW TO NURSIFYGH? DO THIS 2-MINUTE SETUP TODAY!*

1️⃣ Open 👉 https://nursifygh.vercel.app/dashboard
2️⃣ Complete your first *10-Question N&MC Drill* to see your Readiness Score
3️⃣ Tap *Add to Home Screen* in Chrome/Safari so NursifyGH sits right on your phone for ward rounds & night study!`,
    },
    {
        id: "all_super_features",
        category: "All-in-One",
        pill: "🚀 Viral All-Features Launch",
        aiDirective: "High-energy showcase of NursifyGH's FREE version plus Voice AI Oral Viva, Ward Language Bridge (Twi/Ga/Ewe/Hausa), Unfolding Ward Cases, Snap-to-Study-Pack, Cohort Leaderboard & Vibe Study Hub",
        subject: "NursifyGH Is Now FREE + Voice Oral Viva, Ward Languages & Study Packs 🔥🩺",
        body: `Hi {{first_name}} 👋, stop scrolling for 10 seconds — NursifyGH just leveled up massively (and yes, there is now a FREE version)! 🔥

Whether you are surviving ward rounds or preparing for N&MC exams, look at what is waiting for you inside right now:
✅ Free Daily Practice: RGN, RM, RPN, CHN & NAC/NAP MCQs + Readiness Score
🎙️ Voice AI Oral Viva: Hear real panel questions out loud & speak your answers
🗣️ Ward Language Bridge: Speak hospital Twi, Ga, Ewe & Hausa with audio guides
🩺 Unfolding Ward Cases: Manage Eclampsia, DKA, PPH & Severe Malaria live
📸 Snap-to-Study-Pack: Turn any handout or PDF into notes, slides & MCQs
🔥 Cohort Blitz & Vibe Hub: Battle other nursing colleges & study together

Log in free right now and test it: https://nursifygh.vercel.app`,
        groupPost: `🚨🔥 *NURSIFYGH MASSIVE UPGRADE — NOW FREE TO USE + NEW CLINICAL & AI TOOLS!* 🇬🇭🩺

Nursing & Midwifery colleagues, if you haven't opened *NursifyGH* lately, you are missing out BIG time! You can now log in for *FREE* and use:

✅ *Free Daily Practice:* RGN, RM, RPN, CHN & NAC/NAP MCQs + Readiness Meter
🎙️ *Voice AI Oral Viva:* Audio examiner questions + spoken answer grading
🗣️ *Ward Language Bridge:* Bedside *Twi, Ga, Ewe & Hausa* + pronunciation audio
🩺 *Unfolding Ward Cases:* *Eclampsia, DKA, PPH & Severe Malaria* live simulations
📸 *Snap-to-Study-Pack:* Upload lecture slides/PDFs → Notes, PPTX Slides & MCQs
🔥 *Cohort Leaderboard & Vibe Hub:* Inter-college quiz battles & study lounge

Open now & refresh your app: 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "free_forever_shock",
        category: "Win-Back & VIP",
        pill: "🆓 Wait — It's FREE Now?!",
        aiDirective: "Exciting announcement that NursifyGH now has a FREE version so every nursing student can log in daily without paying first",
        subject: "Good News {{first_name}}: NursifyGH Now Has a FREE Version! 🆓🩺",
        body: `Hey {{first_name}} 👋, quick good news you shouldn't miss!

NursifyGH now has a FREE version — meaning you don't have to wait or pay before practicing N&MC questions, checking your exam readiness, or testing our clinical tools.

Log in right now for free daily MCQs, Voice Oral Viva, Ward Languages (Twi/Ga/Ewe/Hausa) & Unfolding Ward Cases: https://nursifygh.vercel.app`,
        groupPost: `🆓🎉 *GOOD NEWS FOR EVERY NURSING & MIDWIFERY STUDENT IN GHANA!*

You don't need to sit on the sidelines anymore — *NursifyGH now has a FREE version!* 🇬🇭🩺

Log in anytime at zero cost to:
✅ Solve daily *N&MC RGN, RM, RPN, CHN & NAC/NAP* questions
✅ Track your *Exam Readiness & Study Streak*
✅ Explore *Voice Oral Viva, Ward Languages & Unfolding Ward Cases*

Jump in right now: 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "ward_matron_survival",
        category: "Clinical & Ward",
        pill: "😅 Survive Matron & Ward Rounds",
        aiDirective: "Entertaining, relatable message about surviving strict ward matrons and clinical preceptors using NursifyGH's OSCE checklists, Drug Calculators, Ward Languages & Unfolding Cases",
        subject: "Never Freeze When Matron Asks You a Question on the Ward 😅🩺",
        body: `Hi {{first_name}} 👋, we all know that heart-stopping moment on the ward when Matron or Preceptor looks straight at you and asks: "Student nurse, what is your immediate priority here?!" 😅

Walk onto the ward untouchable with NursifyGH (Free access live!):
🩺 Unfolding Ward Cases (Eclampsia MgSO4, PPH, DKA & Severe Malaria)
📋 10-Min OSCE Checklists & NANDA-I Care Plans
💊 Ghana STG Pharmacology & IV Drip / Paediatric Dosage Calculators
🗣️ Ward Language Bridge (Twi, Ga, Ewe & Hausa)

Prepare before your next shift: https://nursifygh.vercel.app`,
        groupPost: `😅🩺 *HOW TO SURVIVE WARD ROUNDS WITHOUT FREEZING WHEN MATRON POINTS AT YOU!*

We all know that silent prayer on the ward when Preceptor asks: _"Student nurse, calculate the drip rate and state your priority intervention!"_ 😂

Walk onto every shift 10 steps ahead with *NursifyGH*:
🚨 *Unfolding Ward Cases:* Eclampsia, PPH, DKA & Severe Malaria step-by-step
💊 *Drug & IV Calculators:* Instant mg, mL, drops/min & paediatric dosing
📋 *10-Min OSCE Checklists & NANDA Care Plans*
🗣️ *Ward Language Bridge:* Speak *Twi, Ga, Ewe & Hausa* confidently to patients

Open your pocket ward companion (Free access live): 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "oral_viva_fearless",
        category: "Clinical & Ward",
        pill: "🎙️ Voice AI Oral Viva",
        aiDirective: "Voice AI Oral Viva examiner where students listen to panel questions and speak their answers out loud for instant feedback",
        subject: "Practice Oral Viva by Voice Before Your Practical Exam 🎙️🩺",
        body: `Hi {{first_name}} 👋, why wait until practical exam day to hear your own voice shaking in front of examiners? 😅

Try the new Voice AI Oral Viva on NursifyGH! It speaks real clinical panel questions out loud, listens to your spoken answer, and grades your clinical reasoning on the spot.

Test 1 viva round free right now: https://nursifygh.vercel.app/ai-tutor`,
        groupPost: `🎙️🔥 *STOP PRACTICING ORAL VIVA SILENTLY IN YOUR HEAD!*

On practical exam day, examiners grade what comes out of your mouth under pressure.
Meet *Voice AI Oral Viva* on *NursifyGH*:
🗣️ The AI Examiner asks real clinical questions *out loud*
🎤 You tap the mic and *speak your answer* just like the real panel
✅ Instant score + missing critical points revealed immediately!

Test your voice today: 👉 https://nursifygh.vercel.app/ai-tutor`,
    },
    {
        id: "ward_language_magic",
        category: "Clinical & Ward",
        pill: "🗣️ Ward Twi, Ga, Ewe & Hausa",
        aiDirective: "Ward Language Bridge helping student nurses communicate with patients in Twi, Ga, Ewe, and Hausa with audio pronunciation",
        subject: "Speak Hospital Twi, Ga, Ewe & Hausa Like a Pro on the Ward 🗣️🇬🇭",
        body: `Hi {{first_name}} 👋, ever tried asking a patient about pain, pregnancy history, or medication timing on the ward and got stuck on the local language?

Open Ward Language Bridge on NursifyGH! It gives you essential bedside & OPD phrases in Twi, Ga, Ewe & Hausa with clear phonetics AND tap-to-listen audio pronunciation.

Try it free before your next clinical shift: https://nursifygh.vercel.app`,
        groupPost: `🗣️🇬🇭 *POSTED TO A NEW WARD WHERE YOU DON'T SPEAK THE LOCAL LANGUAGE? WE GOT YOU!*

Introducing *Ward Language Bridge* on *NursifyGH*!
Communicate smoothly during history taking, labour ward, OPD, and discharge in:
✅ *Twi*
✅ *Ga*
✅ *Ewe*
✅ *Hausa*
🔊 Complete with *phonetic spelling + tap-to-listen audio pronunciation!*

Try it free now: 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "snap_handout_hack",
        category: "Study Hacks",
        pill: "📸 Snap Handouts → Slides & MCQs",
        aiDirective: "Snap-to-Study-Pack turning bulky lecture PDFs, slides, and handout photos into exam notes, PowerPoint decks, and N&MC MCQs",
        subject: "Turn 50-Page Lecture Handouts into Notes, Slides & MCQs in Seconds 📸⚡",
        body: `Hi {{first_name}} 👋, tired of staring at 60-page lecture PDFs and thick handouts at midnight? 😩

Use Snap-to-Study-Pack on NursifyGH — snap a photo of your notes or upload any PDF/DOCX/PPTX and AI turns it into:
1. Clean, high-yield revision summary notes
2. Downloadable 16:9 PowerPoint slides (.pptx) for group presentations
3. 15 to 40 custom N&MC-style MCQs with rationales!

Try it now: https://nursifygh.vercel.app/study-pack`,
        groupPost: `📸⚡ *THE ULTIMATE STUDY HACK FOR BUSY NURSING & MIDWIFERY STUDENTS!*

Staring at a 70-page lecture PDF or messy whiteboard photo? Let *Snap-to-Study-Pack* on *NursifyGH* do the heavy lifting in seconds:

📄 Upload any *PDF, DOCX, PPTX, or Handout Photo*
✨ Get instant *Exam-Ready Summary Notes*
📊 Export *16:9 PowerPoint Slides (.pptx)* for class presentations
🎯 Practice *15–40 N&MC MCQs* generated straight from YOUR notes!

Try it right now: 👉 https://nursifygh.vercel.app/study-pack`,
    },
    {
        id: "night_hostel_sprint",
        category: "Study Hacks",
        pill: "🌙 10-Min Hostel Night Study",
        aiDirective: "Entertaining late-night hostel study routine encouraging a quick 10-minute N&MC quiz sprint before sleeping",
        subject: "Before You Scroll TikTok Tonight — Do This 10-Min Study Sprint 🌙🔥",
        body: `Hey {{first_name}} 👋, before you fall asleep or scroll TikTok tonight, give yourself just 10 focused minutes on NursifyGH!

Take 1 quick 10-question N&MC drill, read the clinical rationales on any question you miss, and watch your exam readiness climb day by day (Free access active!).

Start your 10-min sprint: https://nursifygh.vercel.app`,
        groupPost: `🌙📱 *HOSTEL NIGHT CHECK-IN: 10 MINUTES BEFORE YOU SLEEP!*

Instead of scrolling endlessly before bed tonight, invest just *10 minutes* in your license:
1️⃣ Open *NursifyGH* (Free version active!)
2️⃣ Smash one *10-Question N&MC Drill*
3️⃣ Read the *Clinical Rationales* on any missed question

Small daily streaks build first-attempt licensure passes. Jump in now: 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "unfolding_emergencies",
        category: "Clinical & Ward",
        pill: "🚨 Eclampsia, PPH & DKA Live Cases",
        aiDirective: "Unfolding Ward Cases simulating deteriorating patients with Eclampsia, PPH, DKA, and Severe Malaria with live vitals and SBAR handover",
        subject: "Can You Save a Deteriorating Eclampsia or PPH Patient? 🚨🩺",
        body: `Hi {{first_name}} 👋, textbooks tell you what Eclampsia, PPH, DKA, and Severe Malaria look like — Unfolding Ward Cases puts you right at the bedside as the vitals change!

Make stage-by-stage nursing decisions, stabilize the patient, and master SBAR handover before your next clinical rotation.

Play a live ward case free: https://nursifygh.vercel.app/cases`,
        groupPost: `🚨🩺 *BEDSIDE EMERGENCY CHALLENGE: CAN YOU STABILIZE THE PATIENT IN TIME?*

Test your clinical judgment on *Unfolding Ward Cases* inside *NursifyGH*:
⚡ *Severe Pre-Eclampsia & Eclampsia (MgSO4 Protocol)*
⚡ *Primary Postpartum Haemorrhage (PPH)*
⚡ *Diabetic Ketoacidosis (DKA) & Severe Malaria*

Watch live vitals shift, pick priority interventions, and master *SBAR Handover*!
Start a case now: 👉 https://nursifygh.vercel.app/cases`,
    },
    {
        id: "interschool_bragging",
        category: "Exam & Blitz",
        pill: "🏆 Which Nursing College Runs Ghana?",
        aiDirective: "Competitive, fun inter-school challenge pushing students to represent their college on the Cohort Leaderboard and Blitz Arena",
        subject: "Where Does Your Nursing College Rank on the Ghana Leaderboard? 🏆🔥",
        body: `Yo {{first_name}} 👋, nursing colleges across Ghana are battling it out daily on the NursifyGH Cohort Leaderboard & Blitz Arena!

Jump in, knock out a fast 15-question clinical sprint, and put points on the board for your school today. Don't let rival colleges take the #1 spot!

Check the live rankings: https://nursifygh.vercel.app/leaderboard`,
        groupPost: `🏆🔥 *WHICH NURSING & MIDWIFERY COLLEGE RUNS GHANA THIS WEEK?!*

Students from colleges across the country are climbing the *NursifyGH Cohort Leaderboard & Blitz Arena*!
⚡ Play a *15-Question Clinical Blitz Sprint*
⚔️ Challenge your classmates in a *1v1 Live Quiz Battle*
🏫 Push your school to the *Top 3 National Standings*!

Represent your college right now: 👉 https://nursifygh.vercel.app/leaderboard`,
    },
    {
        id: "vibe_hub_lounge",
        category: "Exam & Blitz",
        pill: "💬 Vibe Study Hub (Never Study Alone)",
        aiDirective: "Vibe Study Hub connecting nursing and midwifery students across Ghana for clinical discussions, motivation, and peer support",
        subject: "Join Fellow Nursing Students Inside the Vibe Study Hub 💬🔥",
        body: `Hi {{first_name}} 👋, studying nursing or midwifery alone in your room can get exhausting fast.

Hop into the Vibe Study Hub on NursifyGH — share clinical experiences, drop tough exam questions, see what other students are revising, and stay motivated with your cohort!

Join the conversation: https://nursifygh.vercel.app/vibe-hub`,
        groupPost: `💬🔥 *DON'T STUDY NURSING ALONE — JOIN THE VIBE STUDY HUB!*

Connect with fellow *RGN, RM, RPN, CHN, NAC & NAP* students across Ghana inside *NursifyGH's Vibe Study Hub*:
💡 Share tough N&MC questions & clinical pearls
🩺 Discuss ward rotation experiences
🔥 Keep your daily study energy high with peers on the exact same journey!

Check out the Vibe Hub now: 👉 https://nursifygh.vercel.app/vibe-hub`,
    },
    {
        id: "nmc_exam_countdown",
        category: "Exam & Blitz",
        pill: "🎓 N&MC Licensure Pass Blueprint",
        aiDirective: "High-conviction N&MC licensure exam preparation push combining 60-min CBT mock exams, AI Tutor, and weakness analytics",
        subject: "Pass Your N&MC Licensure Exam on the First Sitting 🎓🩺",
        body: `Hi {{first_name}} 👋, passing N&MC on your first attempt comes down to practicing under real CBT timing and understanding the rationale behind every answer.

On NursifyGH, you get:
🖥️ Timed 60-Minute CBT Mock Exams
🤖 24/7 AI Nursing Tutor for instant step-by-step explanations
📊 Topic Readiness Analytics showing your exact weak areas

Start practicing smart today: https://nursifygh.vercel.app`,
        groupPost: `🎓🩺 *YOUR N&MC FIRST-SITTING PASS BLUEPRINT ON NURSIFYGH!*

Stop guessing where you stand before exam day:
1️⃣ Take a timed *60-Minute N&MC CBT Mock Exam*
2️⃣ Spot your weak topics with *Readiness Analytics*
3️⃣ Ask the *24/7 AI Nursing Tutor* to break down every tough rationale in simple terms

Train like exam day is tomorrow: 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "inactive_winback_vip",
        category: "Win-Back & VIP",
        pill: "💛 VIP Comeback (We Saved Your Spot)",
        aiDirective: "Warm, personal founder check-in inviting inactive or expired students back with FREE access and new AI/ward tools",
        subject: "{{first_name}}, We Saved Your Spot on NursifyGH (Now Free to Use!) 💛",
        body: `Hi {{first_name}} 👋, just checking in on you! We noticed you haven't logged into NursifyGH recently, and we wanted to make sure you know:

Even if your previous pass expired, you can now log in for FREE anytime — plus we just added Voice AI Oral Viva, Ward Language Bridge (Twi/Ga/Ewe/Hausa), and Unfolding Ward Cases.

Welcome back anytime: https://nursifygh.vercel.app`,
        groupPost: `💛🩺 *HAVEN'T LOGGED INTO NURSIFYGH IN A WHILE? YOUR ACCOUNT IS READY & FREE ACCESS IS LIVE!*

Whether your old pass expired or life got busy on the ward, you can jump right back into *NursifyGH* for *FREE* today — complete with our new *Voice AI Oral Viva, Ward Language Bridge & Unfolding Ward Cases*!

Log back in here: 👉 https://nursifygh.vercel.app`,
    },
    {
        id: "course_rep_leader",
        category: "Win-Back & VIP",
        pill: "👑 Course Rep & Class Leader Drop",
        aiDirective: "Message tailored for class leaders and course reps to organize 15-minute live class quiz battles and share study packs",
        subject: "Host a 15-Min Live Class Quiz Battle for Your Cohort Tonight 👑🔥",
        body: `Hi {{first_name}} 👋, want to make tonight's class revision unforgettable?

Use NursifyGH's Live Quiz Battle Arena or Snap-to-Study-Pack to turn today's lecture slides into instant MCQs and run a 15-minute class challenge on WhatsApp!

Launch your class room here: https://nursifygh.vercel.app/leaderboard`,
        groupPost: `👑🔥 *CALLING ALL COURSE REPS & STUDY GROUP LEADERS!*

Turn tonight's class revision into an electric *15-Minute Live N&MC Quiz Battle*:
⚡ Create a *2–4 Player Battle Room* or jump into the *Blitz Arena*
📸 Convert today's lecture PDF into instant *Slides & MCQs* with *Snap-to-Study-Pack*
🏆 Watch your class compete and learn together!

Set it up here: 👉 https://nursifygh.vercel.app/leaderboard`,
    },
    {
        id: "ultra_short_banger",
        category: "Win-Back & VIP",
        pill: "⚡ 3-Line Hot WhatsApp Ping",
        aiDirective: "Ultra-short, punchy 3-line WhatsApp message that gets immediate clicks",
        subject: "Quick 10-Second Study Upgrade for You, {{first_name}} 🔥",
        body: `Yo {{first_name}} 👋! NursifyGH now has a FREE version + Voice AI Oral Viva, Twi/Ga/Ewe/Hausa Ward Phrases & Snap-to-Study-Pack. Open & test it in 10 seconds: https://nursifygh.vercel.app 🔥🩺`,
        groupPost: `🔥🩺 *10-SECOND UPDATE:* NursifyGH is now *FREE to use* with *Voice AI Oral Viva, Ward Languages (Twi/Ga/Ewe/Hausa), Unfolding Ward Cases & Snap-to-Study-Pack*! Tap to open: 👉 https://nursifygh.vercel.app`,
    },
]

const CATEGORIES: Array<"All" | PresetCategory> = [
    "All",
    "Daily Drops",
    "Welcome & Onboarding",
    "All-in-One",
    "Clinical & Ward",
    "Study Hacks",
    "Exam & Blitz",
    "Win-Back & VIP",
]

function readCachedAudience(aud: string): CachedAudiencePayload | null {
    try {
        const raw = localStorage.getItem(`nursify_outreach_cache_v2_${aud}`)
        if (!raw) return null
        return JSON.parse(raw) as CachedAudiencePayload
    } catch {
        return null
    }
}

export default function AdminOutreachPanel() {
    const [audience, setAudience] = useState<"expired" | "trial_unpaid" | "all">("all")
    const initialCache = readCachedAudience("all")

    const [recipients, setRecipients] = useState<OutreachRecipient[]>(initialCache?.recipients || [])
    const [counts, setCounts] = useState({
        total: initialCache?.total ?? 0,
        email: initialCache?.email_count ?? 0,
        whatsapp: initialCache?.whatsapp_count ?? 0,
    })
    const [loading, setLoading] = useState(!initialCache)
    const [refreshing, setRefreshing] = useState(false)
    const [search, setSearch] = useState("")
    const [unmessagedOnly, setUnmessagedOnly] = useState(false)
    const [selectedCategory, setSelectedCategory] = useState<"All" | PresetCategory>("All")

    const [selectedPresetId, setSelectedPresetId] = useState(FEATURE_PRESETS[0].id)
    const [groupMsg, setGroupMsg] = useState(FEATURE_PRESETS[0].groupPost)
    const [copiedGroup, setCopiedGroup] = useState(false)
    const [imageActionMsg, setImageActionMsg] = useState("")

    const [sharedMessage, setSharedMessage] = useState(FEATURE_PRESETS[0].body)
    const [emailSubject, setEmailSubject] = useState(FEATURE_PRESETS[0].subject)
    const [aiTopic, setAiTopic] = useState("")
    const [aiChannel, setAiChannel] = useState<"whatsapp" | "group" | "email">("whatsapp")
    const [aiTone, setAiTone] = useState<"hype" | "humor" | "clinical" | "urgent" | "warm">("hype")
    const [generatingAi, setGeneratingAi] = useState(false)
    const [appliedBanner, setAppliedBanner] = useState("")

    const [messagedIds, setMessagedIds] = useState<Record<string, boolean>>(() => {
        try {
            return JSON.parse(localStorage.getItem("nursify_wa_messaged_ids") || "{}")
        } catch {
            return {}
        }
    })

    const [testEmail, setTestEmail] = useState("")
    const [sendingDirectId, setSendingDirectId] = useState<string | null>(null)
    const [emailedIds, setEmailedIds] = useState<Record<string, boolean>>({})
    const [selectedIds, setSelectedIds] = useState<Record<string, boolean>>({})
    const [sendingEmail, setSendingEmail] = useState(false)
    const [testPhone, setTestPhone] = useState("")
    const [sendingSms, setSendingSms] = useState(false)
    const [feedbackMsg, setFeedbackMsg] = useState("")
    const [errorMsg, setErrorMsg] = useState("")

    const visiblePresets = useMemo(() => {
        if (selectedCategory === "All") return FEATURE_PRESETS
        return FEATURE_PRESETS.filter((p) => p.category === selectedCategory)
    }, [selectedCategory])

    const fetchRecipients = useCallback(async (aud: "expired" | "trial_unpaid" | "all", forceRefresh = false) => {
        const cached = !forceRefresh ? readCachedAudience(aud) : null
        if (cached && cached.recipients.length > 0) {
            setRecipients(cached.recipients)
            setCounts({
                total: cached.total,
                email: cached.email_count,
                whatsapp: cached.whatsapp_count,
            })
            setLoading(false)
            setRefreshing(true)
        } else if (forceRefresh) {
            setRefreshing(true)
        } else {
            setLoading(true)
        }
        setErrorMsg("")

        try {
            const res = await api.get("/accounts/admin/outreach/recipients/", {
                params: { audience: aud, ...(forceRefresh ? { refresh: "1" } : {}) },
            })
            const list: OutreachRecipient[] = res.data?.recipients || []
            const nextCounts = {
                total: res.data?.total ?? list.length,
                email: res.data?.email_count ?? list.filter((x) => x.email).length,
                whatsapp: res.data?.whatsapp_count ?? list.filter((x) => x.wa_phone).length,
            }
            setRecipients(list)
            setCounts(nextCounts)
            try {
                localStorage.setItem(
                    `nursify_outreach_cache_v2_${aud}`,
                    JSON.stringify({
                        total: nextCounts.total,
                        email_count: nextCounts.email,
                        whatsapp_count: nextCounts.whatsapp,
                        recipients: list,
                        cachedAt: Date.now(),
                    })
                )
            } catch {}
        } catch {
            if (!cached) {
                setErrorMsg("Could not load recipients list. Tap Refresh ↻ to retry.")
            }
        } finally {
            setLoading(false)
            setRefreshing(false)
        }
    }, [])

    useEffect(() => {
        try {
            const handoff = localStorage.getItem("nursify_outreach_ai_handoff")
            if (handoff && handoff.trim()) {
                setSharedMessage(handoff.trim())
                localStorage.removeItem("nursify_outreach_ai_handoff")
                setAppliedBanner("Loaded AI reply into Outreach composer!")
            }
        } catch {}
    }, [])

    useEffect(() => {
        fetchRecipients(audience, false)
    }, [audience, fetchRecipients])

    const filteredRecipients = useMemo(() => {
        const q = search.trim().toLowerCase()
        return recipients.filter((r) => {
            if (unmessagedOnly && messagedIds[r.id]) return false
            if (!q) return true
                return (
                r.full_name.toLowerCase().includes(q) ||
                r.email.toLowerCase().includes(q) ||
                r.phone_number.toLowerCase().includes(q) ||
                r.program.toLowerCase().includes(q) ||
                (r.institution || "").toLowerCase().includes(q) ||
                String(r.level).toLowerCase().includes(q)
            )
        })
    }, [recipients, search, unmessagedOnly, messagedIds])

    const nextUnmessagedWhatsApp = useMemo(() => {
        return filteredRecipients.find((r) => Boolean(r.wa_phone) && !messagedIds[r.id]) || null
    }, [filteredRecipients, messagedIds])

    const messagedCount = useMemo(() => {
        return recipients.filter((r) => Boolean(messagedIds[r.id])).length
    }, [recipients, messagedIds])

    const smsCount = useMemo(() => {
        return recipients.filter((r) => Boolean((r.phone_number || "").trim())).length
    }, [recipients])

    const previewStudent = nextUnmessagedWhatsApp || filteredRecipients[0] || null
    const livePreviewText = useMemo(() => {
        const fname = previewStudent?.first_name || "Abena"
        return sharedMessage
            .replace(/\{\{first_name\}\}/g, fname)
            .replace(/\[First Name\]/g, fname)
    }, [sharedMessage, previewStudent])

    const applyMessageToAllMembers = () => {
        const trimmed = sharedMessage.trim()
        if (!trimmed) return
        setAppliedBanner(
            `Ready for all ${recipients.length} members (${counts.whatsapp} WhatsApp • ${counts.email} Email).`
        )
        setTimeout(() => setAppliedBanner(""), 4500)
    }

    const generateAiMessage = async (opts?: {
        customDirective?: string
        overrideTone?: "hype" | "humor" | "clinical" | "urgent" | "warm"
        remixExisting?: boolean
    }) => {
        if (generatingAi) return
        setGeneratingAi(true)
        setErrorMsg("")
        const customNote = (opts?.customDirective ?? aiTopic).trim()
        const activeTone = opts?.overrideTone ?? aiTone
        try {
            const res = await api.post("/accounts/admin/generate-broadcast/", {
                mode: "outreach",
                channel: aiChannel,
                tone: activeTone,
                topic: customNote || FEATURE_PRESETS[0].aiDirective,
                ...(opts?.remixExisting ? { current_message: sharedMessage } : {}),
            })
            const draft =
                res.data?.message ||
                res.data?.body ||
                res.data?.text ||
                res.data?.content ||
                ""
            const subj = res.data?.subject || res.data?.title || ""
            const grp = res.data?.group_post || ""

            if (draft && typeof draft === "string" && draft.trim().length > 15) {
                setSharedMessage(draft.trim())
                if (subj && typeof subj === "string" && subj.trim().length > 4) {
                    setEmailSubject(subj.trim())
                }
                if (grp && typeof grp === "string" && grp.trim().length > 15) {
                    setGroupMsg(grp.trim())
                }
                setAppliedBanner("🔥 Super AI drafted fresh 1-on-1 & Group messages!")
            } else {
                const randomPreset = FEATURE_PRESETS[Math.floor(Math.random() * FEATURE_PRESETS.length)]
                setSelectedPresetId(randomPreset.id)
                setSelectedPresetId(randomPreset.id)
                setSharedMessage(randomPreset.body)
                setEmailSubject(randomPreset.subject)
                setGroupMsg(randomPreset.groupPost)
                setAppliedBanner(`Loaded "${randomPreset.pill}" into 1-on-1 & Group composers!`)
            }
        } catch {
            const randomPreset = FEATURE_PRESETS[Math.floor(Math.random() * FEATURE_PRESETS.length)]
            if (customNote) {
                setSharedMessage(
                    `Yo {{first_name}} 👋, quick heads-up on ${customNote}!

NursifyGH now has a FREE version plus Voice AI Oral Viva, Ward Language Bridge (Twi/Ga/Ewe/Hausa), Unfolding Ward Cases, Snap-to-Study-Pack & Cohort Blitz.

Jump in free right now: https://nursifygh.vercel.app 🔥🩺`
                )
                setEmailSubject(`NursifyGH Update: ${customNote.slice(0, 58)} 🔥🩺`)
                setGroupMsg(
                    `🔥🩺 *NURSIFYGH UPDATE: ${customNote.toUpperCase()}!*

Log in for *FREE* and explore *Voice AI Oral Viva, Ward Languages (Twi/Ga/Ewe/Hausa), Unfolding Ward Cases & Snap-to-Study-Pack*: 👉 https://nursifygh.vercel.app`
                )
                setAppliedBanner("Loaded custom 1-on-1 & Group messages!")
            } else {
                setSharedMessage(randomPreset.body)
                setEmailSubject(randomPreset.subject)
                setGroupMsg(randomPreset.groupPost)
                setAppliedBanner(`Loaded "${randomPreset.pill}" into 1-on-1 & Group composers!`)
            }
        } finally {
            setGeneratingAi(false)
            setTimeout(() => setAppliedBanner(""), 4200)
        }
    }

    const activeCardUrl = `/outreach-cards/${selectedPresetId}.png`

    const fetchCardBlob = async (): Promise<Blob> => {
        const resp = await fetch(activeCardUrl, { cache: "no-store" })
        if (!resp.ok) throw new Error("Card image not found")
        return await resp.blob()
    }

    const copyCardImage = async () => {
        try {
            const blob = await fetchCardBlob()
            if (navigator.clipboard && "ClipboardItem" in window) {
                await navigator.clipboard.write([new ClipboardItem({ [blob.type || "image/png"]: blob })])
                setImageActionMsg("✓ Image copied! Paste (Ctrl+V) directly into WhatsApp or Email.")
            } else {
                const a = document.createElement("a")
                a.href = activeCardUrl
                a.download = `nursifygh-${selectedPresetId}.png`
                a.click()
                setImageActionMsg("✓ Image downloaded! Attach it in WhatsApp or Email.")
            }
        } catch {
            setImageActionMsg("Could not copy image on this browser — tap Save Image instead.")
        }
        setTimeout(() => setImageActionMsg(""), 4000)
    }

    const shareImageWithText = async (textToShare: string, titleToShare = emailSubject) => {
        try {
            const blob = await fetchCardBlob()
            const file = new File([blob], `nursifygh-${selectedPresetId}.png`, { type: "image/png" })
            if (navigator.canShare && navigator.canShare({ files: [file] })) {
                await navigator.share({
                    files: [file],
                    title: titleToShare,
                    text: textToShare,
                })
                return
            }
        } catch (err) {
            if ((err as { name?: string })?.name === "AbortError") return
        }
        await copyCardImage()
    }

    const copyGroupMessage = () => {
        navigator.clipboard?.writeText(groupMsg).catch(() => {})
        setCopiedGroup(true)
        setTimeout(() => setCopiedGroup(false), 2000)
    }

    const personalizeForStudent = (template: string, r: OutreachRecipient) =>
        template
            .replace(/\{\{first_name\}\}/g, r.first_name)
            .replace(/\{first_name\}/g, r.first_name)
            .replace(/\[First Name\]/g, r.first_name)

    const markStudentMessaged = (studentId: string) => {
        const next = { ...messagedIds, [studentId]: true }
        setMessagedIds(next)
        try {
            localStorage.setItem("nursify_wa_messaged_ids", JSON.stringify(next))
        } catch {}
    }

    const openPersonalWhatsApp = (r: OutreachRecipient) => {
        if (!r.wa_phone) return
        const text = personalizeForStudent(sharedMessage, r)
        const url = `https://wa.me/${r.wa_phone}?text=${encodeURIComponent(text)}`
        window.open(url, "_blank", "noopener,noreferrer")
        markStudentMessaged(r.id)
    }

    const buildStudentMailto = (r: OutreachRecipient) => {
        const subj = personalizeForStudent(emailSubject, r)
        const body = personalizeForStudent(sharedMessage, r)
        return `mailto:${encodeURIComponent(r.email)}?subject=${encodeURIComponent(subj)}&body=${encodeURIComponent(body)}`
    }

    const selectedEmailRecipients = filteredRecipients.filter((r) => selectedIds[r.id] && r.email)

    const toggleSelectRecipient = (id: string) => {
        setSelectedIds((prev) => ({ ...prev, [id]: !prev[id] }))
    }

    const selectAllFilteredWithEmail = () => {
        const next: Record<string, boolean> = {}
        filteredRecipients.forEach((r) => {
            if (r.email) next[r.id] = true
        })
        setSelectedIds(next)
    }

    const clearSelectedRecipients = () => {
        setSelectedIds({})
    }

    const filteredWithEmail = filteredRecipients.filter((r) => Boolean(r.email && r.email.includes("@")))
    const manualBulkTargets = selectedEmailRecipients.length > 0 ? selectedEmailRecipients : filteredWithEmail
    const formatBulkText = (s: string) =>
        s.replace("{{first_name}}", "Student").replace("{first_name}", "Student").replace("[First Name]", "Student")

    const openBulkGmailApp = () => {
        if (!manualBulkTargets.length) {
            setErrorMsg("No student emails available in this list.")
            return
        }
        const bcc = Array.from(new Set(manualBulkTargets.map((r) => r.email.trim()).filter(Boolean)))
        manualBulkTargets.forEach((r) => markStudentMessaged(r.id))
        const url = `mailto:?bcc=${encodeURIComponent(bcc.join(","))}&subject=${encodeURIComponent(formatBulkText(emailSubject))}&body=${encodeURIComponent(formatBulkText(sharedMessage))}`
        window.location.href = url
        setFeedbackMsg(`Opened Gmail app with ${bcc.length} student(s) in BCC! (If Gmail did not open on a large list, tap Copy Emails and paste into Gmail BCC.)`)
    }

    const copyBulkEmails = async () => {
        if (!manualBulkTargets.length) return
        const bcc = Array.from(new Set(manualBulkTargets.map((r) => r.email.trim()).filter(Boolean)))
        try {
            await navigator.clipboard.writeText(bcc.join(", "))
            setFeedbackMsg(`Copied ${bcc.length} email(s) to clipboard! Open Gmail, tap Bcc, and paste.`)
        } catch {
            setErrorMsg("Clipboard blocked. Tap Open in Gmail App instead.")
        }
    }

    const sendDirectStudentEmail = async (r: OutreachRecipient) => {
        if (!r.email || sendingDirectId) return
        if (!emailSubject.trim() || !sharedMessage.trim()) {
            setErrorMsg("Enter both an Email Subject and Message before sending.")
            return
        }
        setSendingDirectId(r.id)
        setFeedbackMsg("")
        setErrorMsg("")
        try {
            const res = await api.post("/accounts/admin/outreach/direct/", {
                channel: "email",
                user_ids: [r.id],
                subject: emailSubject,
                message: sharedMessage,
                image_url: activeCardUrl,
            })
            setEmailedIds((prev) => ({ ...prev, [r.id]: true }))
            markStudentMessaged(r.id)
            setFeedbackMsg(res.data?.message || `Email sent to ${r.full_name} (${r.email})!`)
        } catch (err: unknown) {
            const msg =
                (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
                "Failed to send email to student."
            setErrorMsg(msg)
        } finally {
            setSendingDirectId(null)
        }
    }

    const sendSelectedStudentsEmail = async () => {
        if (sendingEmail || selectedEmailRecipients.length === 0) return
        if (!emailSubject.trim() || !sharedMessage.trim()) {
            setErrorMsg("Enter both an Email Subject and Message before sending.")
            return
        }
        setSendingEmail(true)
        setFeedbackMsg("")
        setErrorMsg("")
        try {
            const ids = selectedEmailRecipients.map((r) => r.id)
            const res = await api.post("/accounts/admin/outreach/direct/", {
                channel: "email",
                user_ids: ids,
                subject: emailSubject,
                message: sharedMessage,
                image_url: activeCardUrl,
            })
            setEmailedIds((prev) => {
                const updated = { ...prev }
                ids.forEach((id) => {
                    updated[id] = true
                })
                return updated
            })
            ids.forEach((id) => markStudentMessaged(id))
            setSelectedIds({})
            setFeedbackMsg(res.data?.message || `Email sent to ${ids.length} selected students!`)
        } catch (err: unknown) {
            const msg =
                (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
                "Failed to send email to selected students."
            setErrorMsg(msg)
        } finally {
            setSendingEmail(false)
        }
    }

    const buildStudentSmsHref = (r: OutreachRecipient) => {
        const cleanPhone = (r.phone_number || "").replace(/[^\d+]/g, "")
        const body = personalizeForStudent(sharedMessage, r)
        return `sms:${cleanPhone}?body=${encodeURIComponent(body)}`
    }

    const sendBulkEmail = async (isTest: boolean) => {
        if (sendingEmail) return
        setSendingEmail(true)
        setFeedbackMsg("")
        setErrorMsg("")
        try {
            const payload: Record<string, string> = {
                audience,
                subject: emailSubject,
                message: sharedMessage,
                image_url: activeCardUrl,
            }
            if (isTest && testEmail.trim()) {
                payload.test_email = testEmail.trim()
            }
            const res = await api.post("/accounts/admin/outreach/bulk-email/", payload)
            setFeedbackMsg(res.data?.message || "Emails queued successfully!")
        } catch (err: unknown) {
            const msg =
                (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
                "Failed to send bulk email."
            setErrorMsg(msg)
        } finally {
            setSendingEmail(false)
        }
    }

    const sendBulkSms = async (isTest: boolean) => {
        if (sendingSms) return
        setSendingSms(true)
        setFeedbackMsg("")
        setErrorMsg("")
        try {
            const payload: Record<string, string> = {
                audience,
                message: sharedMessage,
            }
            if (isTest && testPhone.trim()) {
                payload.test_phone = testPhone.trim()
            }
            const res = await api.post("/accounts/admin/outreach/bulk-sms/", payload)
            setFeedbackMsg(res.data?.message || "SMS queued successfully!")
        } catch (err: unknown) {
            const msg =
                (err as { response?: { data?: { error?: string } } })?.response?.data?.error ||
                "Failed to send bulk SMS."
            setErrorMsg(msg)
        } finally {
            setSendingSms(false)
        }
    }

    return (
        <div className="space-y-4">
            {/* Audience & Fast Refresh Header */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="min-w-0">
                        <h2 className="text-sm sm:text-base font-extrabold text-slate-900 leading-snug">
                            All-Member Outreach (Super AI Writer, Bulk Email &amp; 1-on-1 WhatsApp)
                        </h2>
                        <p className="text-xs text-slate-600 mt-0.5">
                            <strong>{counts.total}</strong> students • <strong>{counts.email}</strong> Emails •{" "}
                            <strong>{counts.whatsapp}</strong> WhatsApp •{" "}
                            <strong className="text-emerald-700">{messagedCount}</strong> messaged
                        </p>
                    </div>
                    <button
                        type="button"
                        disabled={refreshing || loading}
                        onClick={() => fetchRecipients(audience, true)}
                        className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 px-3 py-1.5 text-xs font-bold text-slate-700 cursor-pointer shrink-0"
                    >
                        {refreshing ? "Syncing..." : "Refresh ↻"}
                    </button>
                </div>

                <div className="grid grid-cols-3 gap-1.5">
                    {[
                        { id: "all", label: "All Students" },
                        { id: "expired", label: "Expired / Free" },
                        { id: "trial_unpaid", label: "Unpaid Only" },
                    ].map((opt) => (
                        <button
                            key={opt.id}
                            type="button"
                            onClick={() => setAudience(opt.id as "expired" | "trial_unpaid" | "all")}
                            className={`rounded-xl px-2.5 py-2 text-xs font-bold text-center cursor-pointer transition-colors ${
                                audience === opt.id
                                    ? "bg-teal-700 text-white shadow-xs"
                                    : "bg-slate-100 text-slate-700 hover:bg-slate-200"
                            }`}
                        >
                            {opt.label}
                        </button>
                    ))}
                </div>
            </div>

            {feedbackMsg && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-xs font-semibold text-emerald-900">
                    {feedbackMsg}
                </div>
            )}
            {errorMsg && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs font-semibold text-rose-900">
                    {errorMsg}
                </div>
            )}
            {appliedBanner && (
                <div className="rounded-xl border border-teal-200 bg-teal-50 px-3.5 py-2.5 text-xs font-semibold text-teal-900">
                    {appliedBanner}
                </div>
            )}

            {/* 1. Unified Super AI + Viral Message Vault */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-900">
                            1. Super AI + Viral Message Vault ({FEATURE_PRESETS.length} Ready-to-Send Drops)
                        </h3>
                        <p className="text-[11px] text-slate-500 mt-0.5">
                            Tap any template below to load BOTH the 1-on-1 personal message and the WhatsApp Group post automatically.
                        </p>
                    </div>
                </div>

                {/* Category Filter Tabs */}
                <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map((cat) => (
                        <button
                            key={cat}
                            type="button"
                            onClick={() => setSelectedCategory(cat)}
                            className={`rounded-lg px-2.5 py-1 text-[10px] font-extrabold cursor-pointer transition-colors ${
                                selectedCategory === cat
                                    ? "bg-slate-900 text-white"
                                    : "bg-slate-100 text-slate-600 hover:bg-slate-200"
                            }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>

                {/* One-Tap Feature & Hook Pills */}
                <div className="flex flex-wrap gap-1.5 max-h-44 overflow-y-auto pr-1">
                    {visiblePresets.map((d) => (
                        <button
                            key={d.id}
                            type="button"
                            onClick={() => {
                                setSelectedPresetId(d.id)
                                setSharedMessage(d.body)
                                setEmailSubject(d.subject)
                                setGroupMsg(d.groupPost)
                                setAppliedBanner(`Loaded "${d.pill}" into 1-on-1 & Group composers!`)
                                setTimeout(() => setAppliedBanner(""), 3200)
                            }}
                            className="rounded-xl border border-slate-200 bg-slate-50 hover:bg-teal-50 hover:border-teal-300 px-2.5 py-1.5 text-[11px] font-bold text-slate-800 cursor-pointer transition-colors text-left"
                        >
                            {d.pill}
                        </button>
                    ))}
                </div>

                {/* Super AI Prompt, Vibe/Tone & Channel Controls */}
                <div className="rounded-xl border border-teal-200/80 bg-gradient-to-br from-slate-50 to-teal-50/40 p-2.5 space-y-2.5">
                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                            Channel:
                        </span>
                        {(
                            [
                                { id: "whatsapp", label: "💬 WhatsApp DM" },
                                { id: "group", label: "📢 Group Blast" },
                                { id: "email", label: "✉️ Email" },
                            ] as const
                        ).map((ch) => (
                            <button
                                key={ch.id}
                                type="button"
                                onClick={() => setAiChannel(ch.id)}
                                className={`rounded-lg px-2 py-1 text-[10px] font-bold cursor-pointer ${
                                    aiChannel === ch.id
                                        ? "bg-teal-700 text-white"
                                        : "bg-white border border-slate-200 text-slate-700"
                                }`}
                            >
                                {ch.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                            Vibe:
                        </span>
                        {(
                            [
                                { id: "hype", label: "🔥 Hot & Hype" },
                                { id: "humor", label: "😂 Student Humor" },
                                { id: "clinical", label: "🩺 Ward & Clinical" },
                                { id: "urgent", label: "🎓 Exam Urgency" },
                                { id: "warm", label: "💛 Warm VIP" },
                            ] as const
                        ).map((tn) => (
                            <button
                                key={tn.id}
                                type="button"
                                onClick={() => setAiTone(tn.id)}
                                className={`rounded-lg px-2 py-1 text-[10px] font-bold cursor-pointer ${
                                    aiTone === tn.id
                                        ? "bg-slate-900 text-white"
                                        : "bg-white border border-slate-200 text-slate-700"
                                }`}
                            >
                                {tn.label}
                            </button>
                        ))}
                    </div>

                    <div className="flex flex-col sm:flex-row gap-2">
                        <input
                            type="text"
                            value={aiTopic}
                            onChange={(e) => setAiTopic(e.target.value)}
                            placeholder="Tell AI any topic, school, ward rotation, or feature to hype..."
                            className="flex-1 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                        />
                        <button
                            type="button"
                            disabled={generatingAi}
                            onClick={() => generateAiMessage()}
                            className="w-full sm:w-auto rounded-xl bg-slate-900 hover:bg-slate-800 disabled:opacity-50 px-4 py-2 text-xs font-extrabold text-white cursor-pointer shrink-0"
                        >
                            {generatingAi ? "AI Cooking..." : "✨ Write with AI"}
                        </button>
                    </div>

                    {/* 1-Tap AI Remix & Power Buttons */}
                    <div className="flex flex-wrap gap-1.5">
                        <button
                            type="button"
                            disabled={generatingAi}
                            onClick={() =>
                                generateAiMessage({
                                    remixExisting: true,
                                    overrideTone: "hype",
                                    customDirective: "Make this message even hotter, more scroll-stopping, and irresistible",
                                })
                            }
                            className="rounded-lg bg-white border border-teal-200 hover:bg-teal-50 px-2.5 py-1 text-[10px] font-extrabold text-teal-900 cursor-pointer"
                        >
                            🔥 Remix &amp; Make Hotter
                        </button>
                        <button
                            type="button"
                            disabled={generatingAi}
                            onClick={() =>
                                generateAiMessage({
                                    remixExisting: true,
                                    overrideTone: "humor",
                                    customDirective: "Add relatable, funny Ghanaian nursing student humor about ward rounds, matrons, or night study",
                                })
                            }
                            className="rounded-lg bg-white border border-slate-200 hover:bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700 cursor-pointer"
                        >
                            😂 Add Student Humor
                        </button>
                        <button
                            type="button"
                            disabled={generatingAi}
                            onClick={() =>
                                generateAiMessage({
                                    remixExisting: true,
                                    customDirective: "Condense into an ultra-punchy 3-line WhatsApp banger that gets instant clicks",
                                })
                            }
                            className="rounded-lg bg-white border border-slate-200 hover:bg-slate-100 px-2.5 py-1 text-[10px] font-bold text-slate-700 cursor-pointer"
                        >
                            ⚡ Make Ultra-Short
                        </button>
                    </div>
                </div>

                <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    placeholder="Email Subject Line..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-900 focus:border-teal-600 focus:outline-none"
                />

                <textarea
                    rows={6}
                    value={sharedMessage}
                    onChange={(e) => setSharedMessage(e.target.value)}
                    placeholder="Type your message manually here or tap any template / AI button above..."
                    className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 leading-relaxed focus:border-teal-600 focus:outline-none"
                />

                {/* Unique NursifyGH Visual Card for Selected Message */}
                <div className="rounded-2xl border border-slate-200 bg-slate-900 p-2.5 space-y-2">
                    <div className="flex items-center justify-between gap-2 px-1">
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-300">
                            🖼️ Unique Promo Image for This Message
                        </span>
                        <span className="text-[10px] font-semibold text-slate-400">
                            {selectedPresetId}.png
                        </span>
                    </div>
                    <img
                        src={activeCardUrl}
                        alt={emailSubject}
                        className="w-full rounded-xl border border-slate-700 object-cover aspect-video bg-slate-800"
                    />
                    <div className="grid grid-cols-3 gap-1.5">
                        <button
                            type="button"
                            onClick={() => shareImageWithText(livePreviewText, emailSubject)}
                            className="rounded-xl bg-emerald-600 hover:bg-emerald-500 px-2.5 py-2 text-[11px] font-extrabold text-white cursor-pointer text-center"
                        >
                            📤 Share Image + Text
                        </button>
                        <button
                            type="button"
                            onClick={copyCardImage}
                            className="rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 px-2.5 py-2 text-[11px] font-bold text-white cursor-pointer text-center"
                        >
                            🖼️ Copy Image
                        </button>
                        <a
                            href={activeCardUrl}
                            download={`nursifygh-${selectedPresetId}.png`}
                            className="rounded-xl bg-slate-800 hover:bg-slate-700 border border-slate-600 px-2.5 py-2 text-[11px] font-bold text-white cursor-pointer text-center"
                        >
                            ⬇️ Save Image
                        </a>
                    </div>
                    {imageActionMsg && (
                        <div className="text-[11px] font-bold text-emerald-300 px-1">
                            {imageActionMsg}
                        </div>
                    )}
                </div>

                {/* Live Student First-Name Preview */}
                <div className="rounded-xl border border-emerald-200/80 bg-emerald-50/50 p-2.5">
                    <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800 mb-1">
                        Live 1-on-1 Preview ({previewStudent ? previewStudent.full_name : "Sample Student"})
                    </div>
                    <p className="text-[11px] text-slate-700 whitespace-pre-line leading-relaxed">
                        {livePreviewText}
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 pt-1">
                    <button
                        type="button"
                        onClick={applyMessageToAllMembers}
                        className="w-full rounded-xl bg-emerald-700 hover:bg-emerald-800 px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                    >
                        ✓ Apply to All {recipients.length}
                    </button>

                    <button
                        type="button"
                        disabled={sendingEmail || counts.email === 0}
                        onClick={() => sendBulkEmail(false)}
                        className="w-full rounded-xl bg-teal-700 hover:bg-teal-800 disabled:opacity-50 px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                    >
                        {sendingEmail ? "Queueing Emails..." : `Send Bulk Email (${counts.email})`}
                    </button>
                    <button type="button" disabled={!manualBulkTargets.length} onClick={openBulkGmailApp} className="rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 px-3.5 py-2.5 text-xs font-extrabold text-white cursor-pointer">
                        📧 Open in Gmail App ({manualBulkTargets.length} BCC)
                    </button>
                    <button type="button" disabled={!manualBulkTargets.length} onClick={copyBulkEmails} className="rounded-xl border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 px-3 py-2.5 text-xs font-bold text-slate-700 cursor-pointer">
                        📋 Copy Emails
                    </button>

                    <button
                        type="button"
                        disabled={sendingSms || smsCount === 0}
                        onClick={() => sendBulkSms(false)}
                        className="w-full rounded-xl bg-sky-700 hover:bg-sky-800 disabled:opacity-50 px-4 py-2.5 text-xs font-extrabold text-white cursor-pointer"
                    >
                        {sendingSms ? "Queueing SMS..." : `Send Bulk SMS (${smsCount})`}
                    </button>
                </div>

                {/* Test Email Row */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-slate-100">
                    <input
                        type="email"
                        value={testEmail}
                        onChange={(e) => setTestEmail(e.target.value)}
                        placeholder="Your email for quick test..."
                        className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                    />
                    <button
                        type="button"
                        disabled={sendingEmail || !testEmail.trim()}
                        onClick={() => sendBulkEmail(true)}
                        className="w-full sm:w-auto rounded-xl border border-slate-300 bg-slate-50 hover:bg-slate-100 disabled:opacity-50 px-3.5 py-2 text-xs font-bold text-slate-800 cursor-pointer shrink-0"
                    >
                        Send Test Email
                    </button>
                </div>

                {/* Test SMS Row */}
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 pt-2 border-t border-slate-100">
                    <input
                        type="tel"
                        value={testPhone}
                        onChange={(e) => setTestPhone(e.target.value)}
                        placeholder="Your phone for quick SMS test (e.g. 055...)..."
                        className="flex-1 rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900"
                    />
                    <button
                        type="button"
                        disabled={sendingSms || !testPhone.trim()}
                        onClick={() => sendBulkSms(true)}
                        className="w-full sm:w-auto rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 disabled:opacity-50 px-3.5 py-2 text-xs font-bold text-sky-900 cursor-pointer shrink-0"
                    >
                        {sendingSms ? "Sending SMS..." : "Send Test SMS"}
                    </button>
                </div>
            </div>

            {/* 2. WhatsApp Group Broadcast Box */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-900">
                            2. WhatsApp Group Broadcast (Auto-Updated with Your Selected Template / AI)
                        </h3>
                        <p className="text-[11px] text-slate-500">
                            Formatted with WhatsApp *bold* highlights &amp; emojis ready to paste into any class or nursing group.
                        </p>
                    </div>
                    <div className="flex flex-wrap gap-1.5 shrink-0">
                        <button
                            type="button"
                            onClick={() => shareImageWithText(groupMsg, emailSubject)}
                            className="rounded-xl bg-teal-700 hover:bg-teal-800 px-3 py-2 text-xs font-extrabold text-white cursor-pointer"
                        >
                            📤 Share Image + Post
                        </button>
                        <button
                            type="button"
                            onClick={copyGroupMessage}
                            className="rounded-xl bg-emerald-700 hover:bg-emerald-800 px-3 py-2 text-xs font-extrabold text-white cursor-pointer"
                        >
                            {copiedGroup ? "✓ Copied!" : "📋 Copy Post"}
                        </button>
                    </div>
                </div>
                <textarea
                    rows={6}
                    value={groupMsg}
                    onChange={(e) => setGroupMsg(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 p-3 text-xs text-slate-800 leading-relaxed focus:border-teal-600 focus:outline-none"
                />
            </div>

            {/* 3. Mobile-Friendly Personal 1-on-1 WhatsApp Queue */}
            <div className="bg-white rounded-2xl border border-slate-200 p-3.5 sm:p-4 space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                    <div>
                        <h3 className="text-sm font-extrabold text-slate-900">
                <input
                    type="search"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search student by name, email, or phone..."
                    className="w-full rounded-lg border px-3 py-2 text-sm mb-3"
                />
                            3. Personal 1-on-1 WhatsApp ({filteredRecipients.length} Shown)
                        </h3>
                        <p className="text-[11px] text-slate-500">
                            Tap any student to open WhatsApp with their personalized message pre-filled.
                        </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button
                            type="button"
                            onClick={() => setUnmessagedOnly((v) => !v)}
                            className={`rounded-lg border px-2.5 py-1 text-[11px] font-bold cursor-pointer ${
                                unmessagedOnly
                                    ? "bg-teal-700 text-white border-teal-700"
                                    : "border-slate-200 text-slate-700 hover:bg-slate-50"
                            }`}
                        >
                            {unmessagedOnly ? "Unmessaged Only ✓" : "Hide Messaged"}
                        </button>
                        {messagedCount > 0 && (
                            <button
                                type="button"
                                onClick={() => {
                                    setMessagedIds({})
                                    localStorage.removeItem("nursify_wa_messaged_ids")
                                }}
                                className="rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-semibold text-slate-600 hover:bg-slate-50 cursor-pointer"
                            >
                                Reset ({messagedCount})
                            </button>
                        )}
                    </div>
                </div>

                {/* Fast 1-Tap Next Unmessaged WhatsApp Bar */}
                {nextUnmessagedWhatsApp && (
                    <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-2.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div className="min-w-0">
                            <div className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-800">
                                Up Next in Queue
                            </div>
                            <div className="text-xs font-bold text-slate-900 truncate">
                                {nextUnmessagedWhatsApp.full_name} ({nextUnmessagedWhatsApp.program}{" "}
                                {nextUnmessagedWhatsApp.level ? `L${nextUnmessagedWhatsApp.level}` : ""})
                            </div>
                        </div>
                        <button
                            type="button"
                            onClick={() => openPersonalWhatsApp(nextUnmessagedWhatsApp)}
                            className="w-full sm:w-auto rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-xs font-extrabold text-white cursor-pointer shrink-0"
                        >
                            ⚡ WhatsApp {nextUnmessagedWhatsApp.first_name} Next →
                        </button>
                    </div>
                )}

                <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search student name, phone, email, school, program, or level..."
                    className="w-full rounded-xl border border-slate-200 px-3 py-2 text-xs text-slate-900 focus:border-teal-600 focus:outline-none"
                />

                {/* Manual Selection Bar for Gmail App (BCC) & Batch Email */}
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-teal-200 bg-teal-50/60 px-3 py-2.5">
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-700">
                        <span className="font-extrabold text-teal-950">Selected: {selectedEmailRecipients.length}</span>
                        <button type="button" onClick={selectAllFilteredWithEmail} className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-2 py-1 font-semibold text-slate-700 cursor-pointer">
                            Select All ({filteredWithEmail.length})
                        </button>
                        {selectedEmailRecipients.length > 0 && (
                            <button type="button" onClick={clearSelectedRecipients} className="rounded-lg border border-slate-300 bg-white hover:bg-slate-100 px-2 py-1 font-semibold text-slate-600 cursor-pointer">
                                Clear
                            </button>
                        )}
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                        <button type="button" disabled={!manualBulkTargets.length} onClick={openBulkGmailApp} className="rounded-xl bg-emerald-700 hover:bg-emerald-800 disabled:opacity-40 px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer">
                            📧 Open in Gmail App ({manualBulkTargets.length} BCC)
                        </button>
                        <button type="button" disabled={!manualBulkTargets.length} onClick={copyBulkEmails} className="rounded-xl border border-slate-300 bg-white hover:bg-slate-100 disabled:opacity-40 px-2.5 py-1.5 text-xs font-bold text-slate-700 cursor-pointer">
                            📋 Copy Emails
                        </button>
                        {selectedEmailRecipients.length > 0 && (
                            <button type="button" disabled={sendingEmail} onClick={sendSelectedStudentsEmail} className="rounded-xl bg-teal-800 hover:bg-teal-900 disabled:opacity-40 px-3 py-1.5 text-xs font-extrabold text-white cursor-pointer">
                                {sendingEmail ? "Sending..." : `⚡ Send Selected (${selectedEmailRecipients.length})`}
                            </button>
                        )}
                    </div>
                </div>

                {loading && recipients.length === 0 ? (
                    <div className="space-y-2 py-2">
                        {[1, 2, 3].map((n) => (
                            <div key={n} className="h-16 rounded-xl bg-slate-100 animate-pulse" />
                        ))}
                    </div>
                ) : (
                    <div className="divide-y divide-slate-100 max-h-[480px] overflow-y-auto border border-slate-200/80 rounded-xl">
                        {filteredRecipients.map((r) => {
                            const done = !!messagedIds[r.id]
                            const emailed = !!emailedIds[r.id]
                            const isSendingThis = sendingDirectId === r.id
                            return (
                                <div
                                    key={r.id}
                                    className={`p-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 hover:bg-slate-50 ${
                                        selectedIds[r.id] ? "bg-teal-50/40" : ""
                                    }`}
                                >
                                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                                        <input
                                            type="checkbox"
                                            checked={!!selectedIds[r.id]}
                                            disabled={!r.email}
                                            onChange={() => toggleSelectRecipient(r.id)}
                                            title={r.email ? "Select student for manual email batch" : "Student has no email"}
                                            className="mt-1 h-4 w-4 rounded border-slate-300 text-teal-700 focus:ring-teal-600 cursor-pointer disabled:opacity-30"
                                        />
                                        <div className="min-w-0 flex-1 space-y-1">
                                        <div className="flex flex-wrap items-center gap-1.5">
                                            <span className="text-xs font-extrabold text-slate-900">
                                                {r.full_name}
                                            </span>
                                            <span className="rounded-md bg-slate-100 px-1.5 py-0.5 text-[10px] font-bold text-slate-700">
                                                {r.program} {r.level ? `L${r.level}` : ""}
                                            </span>
                                            <span
                                                className={`rounded-md px-1.5 py-0.5 text-[10px] font-bold ${
                                                    r.status === "Active"
                                                        ? "bg-emerald-100 text-emerald-800"
                                                        : "bg-amber-100 text-amber-800"
                                                }`}
                                            >
                                                {r.status}
                                            </span>
                                        </div>
                                        <div className="text-[11px] text-slate-600 flex flex-wrap items-center gap-x-2 gap-y-0.5">
                                            <span className="font-semibold text-slate-800">
                                                {r.phone_number || "No phone"}
                                            </span>
                                            {r.email && <span className="break-all text-slate-500">• {r.email}</span>}
                                        </div>
                                        </div>
                                    </div>
                                        <div className="flex flex-wrap sm:flex-nowrap items-center gap-1.5 shrink-0">
                                            <button
                                                type="button"
                                                onClick={() => {
                                                    markStudentMessaged(r.id)
                                                    shareImageWithText(personalizeForStudent(sharedMessage, r), personalizeForStudent(emailSubject, r))
                                                }}
                                                className="flex-1 sm:flex-initial rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 px-2.5 py-2 text-xs font-extrabold text-emerald-900 cursor-pointer text-center"
                                                title="Attach this message's unique NursifyGH image + personalized text via Share Sheet"
                                            >
                                                🖼️+Text
                                            </button>
                                            {r.wa_phone ? (
                                                <button
                                                    type="button"
                                                    onClick={() => openPersonalWhatsApp(r)}
                                                    className={`flex-1 sm:flex-initial rounded-xl px-3 py-2 text-xs font-extrabold cursor-pointer text-center ${
                                                        done ? "bg-slate-200 text-slate-700" : "bg-emerald-600 hover:bg-emerald-700 text-white"
                                                    }`}
                                                >
                                                    {done ? "✓ WhatsApp" : `💬 WhatsApp ${r.first_name}`}
                                                </button>
                                            ) : (
                                                <span className="text-[11px] font-medium text-slate-400 px-1">No WA</span>
                                            )}
                                            {r.email && (
                                                <>
                                                    <button
                                                        type="button"
                                                        disabled={isSendingThis || !!sendingDirectId}
                                                        onClick={() => sendDirectStudentEmail(r)}
                                                        className={`flex-1 sm:flex-initial rounded-xl px-3 py-2 text-xs font-extrabold cursor-pointer text-center disabled:opacity-50 ${
                                                            emailed
                                                                ? "border border-emerald-300 bg-emerald-100 text-emerald-900"
                                                                : "border border-teal-600 bg-teal-700 hover:bg-teal-800 text-white"
                                                        }`}
                                                        title={`Send personalized email + card directly to ${r.email}`}
                                                    >
                                                        {isSendingThis
                                                            ? "Sending..."
                                                            : emailed
                                                            ? "✓ Emailed"
                                                            : "✉️ Email"}
                                                    </button>
                                                    <a
                                                        href={buildStudentMailto(r)}
                                                        onClick={() => markStudentMessaged(r.id)}
                                                        className="rounded-xl border border-slate-200 bg-white hover:bg-slate-100 px-2 py-2 text-[11px] font-bold text-slate-600 text-center"
                                                        title="Open in phone/computer mail app"
                                                    >
                                                        📧 Gmail App
                                                    </a>
                                                </>
                                            )}
                                            {r.phone_number && (
                                                <a
                                                    href={buildStudentSmsHref(r)}
                                                    onClick={() => markStudentMessaged(r.id)}
                                                    className="flex-1 sm:flex-initial rounded-xl border border-sky-300 bg-sky-50 hover:bg-sky-100 px-3 py-2 text-xs font-extrabold text-sky-900 cursor-pointer text-center"
                                                >
                                                    📲 SMS
                                                </a>
                                            )}
                                        </div>
                                    </div>
                                )
                            })}
                        {filteredRecipients.length === 0 && (
                            <p className="text-xs text-slate-500 py-6 text-center">No matching students found.</p>
                        )}
                    </div>
                )}
            </div>
            <div className="mt-3 flex justify-end">
                <button
                    type="button"
                    onClick={() => {
                        if (typeof copyCardImage === "function") { void copyCardImage() }
                        window.open("https://wa.me/", "_blank", "noopener,noreferrer")
                    }}
                    className="rounded-lg bg-emerald-600 px-3 py-2 text-xs font-semibold text-white"
                >
                    WhatsApp + Image
                </button>
            </div>
        </div>
    

    )
}
