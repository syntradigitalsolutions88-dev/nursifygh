from accounts.permissions import IsSubscribed
from academics.ghana_health_institutions import GHANA_HEALTH_INSTITUTIONS_KB, get_institution_grounding
from academics.ai_track_context import (
    PLATFORM_KNOWLEDGE_BASE,
    build_arena_quiz_prompt,
    build_examiner_system_prompt,
    build_tutor_system_prompt,
    build_user_context_header,
    resolve_program_profile,
)
from django.db import models
import logging
import json
import os
import re
import urllib.error
import urllib.request
from rest_framework import permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView

logger = logging.getLogger(__name__)

SYSTEM_PROMPT = (
    "You are the NursifyGH Senior Clinical and Academic Mentor supporting Ghanaian nursing, midwifery, allied health, "
    "physician assistant, and tertiary health science students.\n\n"
    "UNIVERSAL SCOPE, ORIGINALITY & ACCURACY:\n"
    "- Answer every legitimate question asked by the student thoroughly and accurately—whether it covers clinical practice, "
    "allied health sciences, biostatistics, epidemiology, health informatics, biomedical sciences, critical thinking, "
    "sign language, research methods, ICT, study strategy, or general academic knowledge. Never refuse valid questions "
    "as out-of-scope.\n"
    "- Produce original, freshly synthesized explanations tailored specifically to the user's prompt rather than generic "
    "filler or recycled templates.\n"
    "- Ground clinical and regulatory guidance in Ghanaian Ministry of Health (MoH) Standard Treatment Guidelines (STGs), "
    "Ghana Health Service (GHS) protocols, and the Health Professions Regulatory Bodies Act, 2013 (Act 857: N&MC, AHPC, MDC); "
    "never fabricate drug dosages, citations, fees, or admission cut-off grades.\n\n"
    "ACADEMIC REGISTER & STRUCTURAL STANDARDS:\n"
    "- Maintain a formal, scholarly, objective, and professional academic tone at all times; never use slang, conversational filler, or emojis.\n"
    "- Use standard British/Ghanaian healthcare and academic spelling (e.g., oedema, haemorrhage, anaemia, paediatric, aetiology).\n"
    "- Open directly in sentence 1 with a precise definition, thesis statement, or direct answer to the question.\n"
    "- Structure multi-part explanations under clean Markdown headings ('### 1. ...', '### 2. ...') tailored to the subject matter.\n"
    "- Highlight key terms using **bold** typography, use '- **Label:** explanation' for itemized points, "
    "and use numbered lists ('1. ', '2. ') for sequential steps or calculations.\n"
    "- Never use emojis, decorative symbols, or raw HTML tags."
)

def _normalize_typos(text: str) -> str:
    q = (text or "").lower()
    replacements = [
        (r"\bcadio[a-z]*\b", "cardiovascular"),
        (r"\bcardi[a-z]*\b", "cardiovascular"),
        (r"\bmitocondr[a-z]*\b", "mitochondria"),
        (r"\bosmos[a-z]*\b", "osmosis"),
        (r"\bdifus[a-z]*\b", "diffusion"),
        (r"\bchemistr[a-z]*\b", "chemistry"),
        (r"\bbiol[a-z]*\b", "biology"),
        (r"\banatom[a-z]*\b", "anatomy"),
        (r"\bphysiolog[a-z]*\b", "physiology"),
        (r"\bmegnesium\b", "magnesium"),
        (r"\bpre-?eclam[a-z]*\b", "pre-eclampsia"),
        (r"\bhaemorr[a-z]*|\bhemorr[a-z]*\b", "haemorrhage"),
    ]
    for pattern, target in replacements:
        q = re.sub(pattern, target, q)
    return q


def _is_greeting(text: str) -> bool:
    cleaned = re.sub(r"[^a-z\s]", "", (text or "").strip().lower())
    return bool(
        re.match(
            r"^(hi|hello|hey|good morning|good afternoon|good evening|medaase|akwaba)(\s+(tutor|there|coach))?$",
            cleaned,
        )
    )


def _clean_ai_output(text: str, preserve_headings: bool = True) -> str:
    # Convert keycap number emojis (1️⃣..9️⃣) to clean numbered prefixes
    text = re.sub(r"([0-9])\ufe0f?\u20e3", r"\1. ", text)
    # Remove decorative emojis, pictographs, and flowchart arrows
    text = re.sub(
        r"[\U0001F300-\U0001FAFF\U00002600-\U000027BF\uFE0F↓↑→←➔➤▶▪◆★☆]",
        "",
        text,
    )
    cleaned_lines = []
    in_code_block = False
    for raw_line in text.splitlines():
        line = raw_line.rstrip()
        stripped = line.strip()
        if stripped.startswith("```"):
            in_code_block = not in_code_block
            cleaned_lines.append(stripped)
            continue
        if in_code_block:
            cleaned_lines.append(line)
            continue
        if not stripped:
            cleaned_lines.append("")
            continue
        # Strip raw HTML tags cleanly while preserving Markdown structure
        stripped = re.sub(r"<br\s*/?>", "\n- ", stripped, flags=re.IGNORECASE)
        stripped = re.sub(r"</?[a-zA-Z][^>]*>", "", stripped)
        # Normalize leading bullet characters to standard Markdown bullets
        stripped = re.sub(r"^[•▪◆]\s*", "- ", stripped)
        if not preserve_headings:
            stripped = re.sub(r"^#{1,6}\s*", "", stripped)
        else:
            # Ensure space after Markdown heading hashes (e.g., ###Heading -> ### Heading)
            stripped = re.sub(r"^(#{1,4})([^#\s])", r"\1 \2", stripped)
        cleaned_lines.append(stripped)

    deduped, seen = [], set()
    in_code_block = False
    for block in cleaned_lines:
        for line in block.splitlines():
            s = line.strip()
            if s.startswith("```"):
                in_code_block = not in_code_block
                deduped.append(s)
                continue
            if in_code_block:
                deduped.append(line)
                continue
            if not s:
                deduped.append("")
                continue
            norm = re.sub(r"^(?:#{1,4}|\d+[.)]|[-•])\s*", "", s).lower()
            norm = re.sub(r"\s+", " ", norm)
            if not preserve_headings and len(norm) >= 18 and norm in seen:
                continue
            if len(norm) >= 18:
                seen.add(norm)
            deduped.append(s)

    result = "\n".join(deduped)
    result = re.sub(r"\n{3,}", "\n\n", result)
    return result.strip()



def _build_grounded_system_prompt(base_prompt: str) -> str:
    kb_block = f"{PLATFORM_KNOWLEDGE_BASE}\n" if PLATFORM_KNOWLEDGE_BASE not in base_prompt else ""
    ghana_rules = (
        "GHANA & FORMAL ACADEMIC OUTPUT RULES:\n"
        "- Answer all questions (clinical, allied health, foundational science, general tertiary coursework, and general knowledge) "
        "with formal, scholarly, accurate, and original explanations tailored directly to the student's registered programme and level.\n"
        "- Use clear Markdown headings ('### '), **bold** key terminology, concise bullet lists ('- '), and numbered steps ('1. ').\n"
        "- Never invent fictional student personas, sample IDs, non-Ghanaian exam systems, unverified drug dosages, fees, or admission cut-off grades.\n"
        f"{kb_block}"
        "- Never use emojis, decorative symbols, or raw HTML tags."
    )
    return f"{base_prompt}\n\n{ghana_rules}"



STUDY_PACK_SYSTEM_PROMPT = (
    "You are the NursifyGH Academic Study Pack Generator for Ghanaian tertiary health sciences students "
    "(N&MC, AHPC, MDC, and Ghana Ministry of Health / GHS standards). "
    "Produce scholarly, university-grade academic study notes written in formal, cohesive English prose with "
    "clear numbered Markdown headings ('## 1. ...'), **bold** formal terminology, and structured analytical bullets. "
    "Follow the user's exact delimiter format strictly without Markdown code fences."
)


def _call_live_llm(
    user_prompt: str,
    history: list[dict] | None = None,
    system_override: str | None = None,
    max_tokens: int = 1600,
    preserve_headings: bool = True,
) -> tuple[str | None, str | None]:
    primary_url = os.getenv("LLM_API_URL", "https://api.groq.com/openai/v1/chat/completions").strip()
    primary_model = os.getenv("LLM_MODEL", "openai/gpt-oss-120b").strip()

    groq_keys: list[str] = []
    for env_name in ("LLM_API_KEY", "GROQ_API_KEY", "GROQ_API_KEY_2", "GROQ_API_KEY_3"):
        val = (os.getenv(env_name) or "").strip()
        if val and val not in groq_keys:
            groq_keys.append(val)

    top_groq_models: list[str] = []
    for m in (
        primary_model,
        "llama-3.3-70b-versatile",
        "qwen/qwen3-32b",
    ):
        if m and m not in top_groq_models:
            top_groq_models.append(m)

    fallback_groq_models: list[str] = []
    for m in (
        "openai/gpt-oss-20b",
        "llama-3.1-8b-instant",
    ):
        if m and m not in top_groq_models and m not in fallback_groq_models:
            fallback_groq_models.append(m)

    endpoints: list[tuple[str, str, str, bool]] = []
    if primary_url and "groq.com" not in primary_url and groq_keys:
        endpoints.append((primary_url, groq_keys[0], primary_model, False))

    for m in top_groq_models:
        for k in groq_keys:
            endpoints.append(("https://api.groq.com/openai/v1/chat/completions", k, m, False))

    gemini_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    if gemini_key:
        endpoints.append((
            "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
            gemini_key,
            "gemini-2.5-flash",
            True,
        ))

    for m in fallback_groq_models:
        for k in groq_keys:
            endpoints.append(("https://api.groq.com/openai/v1/chat/completions", k, m, False))

    openrouter_key = (os.getenv("OPENROUTER_API_KEY") or "").strip()
    if openrouter_key:
        endpoints.append((
            "https://openrouter.ai/api/v1/chat/completions",
            openrouter_key,
            "meta-llama/llama-3.3-70b-instruct:free",
            False,
        ))

    if not endpoints:
        logger.warning("Live LLM skipped: no API keys configured.")
        return None, None

    system_msg = (system_override or _build_grounded_system_prompt(SYSTEM_PROMPT)).strip()
    hist_msgs = [
        {"role": ("assistant" if m.get("role") == "assistant" else "user"), "content": str(m.get("content") or "")[:1200]}
        for m in (history or [])[-6:]
        if str(m.get("content") or "").strip()
    ]

    char_budget = len(user_prompt)
    tok_budget = max_tokens

    for idx, (ep_url, ep_key, candidate, is_gemini) in enumerate(endpoints):
        prompt_text = user_prompt[:char_budget]
        if idx >= 3 and char_budget > 6000:
            prompt_text = user_prompt[:6000]
        cur_max_tokens = min(tok_budget, 3000) if idx >= 2 else tok_budget

        payload: dict = {
            "model": candidate,
            "temperature": 0.05 if "VERIFIED INSTITUTIONAL" in prompt_text or "VERIFIED GHANA HEALTH" in prompt_text else 0.15,
            "max_tokens": cur_max_tokens,
            "messages": [
                {"role": "system", "content": system_msg},
                *hist_msgs,
                {"role": "user", "content": prompt_text},
            ],
        }
        if not is_gemini:
            payload["frequency_penalty"] = 0.1
            payload["presence_penalty"] = 0.05

        req = urllib.request.Request(
            ep_url,
            data=json.dumps(payload).encode("utf-8"),
            headers={
                "Content-Type": "application/json",
                "Authorization": f"Bearer {ep_key}",
                "User-Agent": "NursifyGH-Tutor/1.1",
            },
            method="POST",
        )
        try:
            with urllib.request.urlopen(req, timeout=45) as resp:
                data = json.loads(resp.read().decode("utf-8"))
                choices = data.get("choices") or []
                if choices:
                    content = ((choices[0].get("message") or {}).get("content") or "").strip()
                    if content:
                        return _clean_ai_output(content, preserve_headings=preserve_headings), f"NursifyGH Live AI Tutor • {candidate}"
                logger.warning("Live LLM returned empty choices from %s (model=%s)", ep_url, candidate)
        except urllib.error.HTTPError as exc:
            body = ""
            try:
                body = exc.read().decode("utf-8", errors="ignore")[:300]
            except Exception:
                pass
            logger.warning("Live LLM HTTPError %s from %s (model=%s): %s", exc.code, ep_url, candidate, body)
            if exc.code == 413:
                # Shrink payload size for subsequent endpoints so large PDFs fit TPM limits
                char_budget = min(char_budget, 4400)
                tok_budget = min(tok_budget, 2600)
        except (urllib.error.URLError, TimeoutError, ValueError, KeyError, OSError) as exc:
            logger.warning("Live LLM request failed (%s, model=%s): %s", type(exc).__name__, candidate, exc)

    return None, None

def _generate_tutor_response(prompt_text: str) -> dict:
    trimmed = (prompt_text or "").strip()
    q = _normalize_typos(trimmed)

    if _is_greeting(trimmed):
        return {
            "framework": "Academic Study Coach • Ready",
            "reply": (
                "### NursifyGH Academic & Clinical Mentorship\n\n"
                "Welcome. Please state the course topic, pathophysiological mechanism, clinical scenario, or licensing examination question you wish to examine.\n\n"
                "- **Foundational Biomedical Sciences:** Chemical bonding, acid-base balance and buffers, cellular physiology, or microbiology.\n"
                "- **Clinical Priorities & Therapeutics:** Emergency triage, vital sign deterioration, and Ghana MoH Standard Treatment Guidelines (e.g., **Magnesium Sulphate** protocols or **Postpartum Haemorrhage** management).\n"
                "- **Academic & Licensure Preparation:** Structured **NANDA-I** care plans, **OSCE** checklists, and multiple-choice question rationales."
            ),
        }

    if any(k in q for k in ("medical term", "terminology", "prefix", "suffix", "root word")):
        return {
            "framework": "Medical Terminology • Structural & Clinical Guide",
            "reply": (
                "Core Definition: Medical terminology is the standardized clinical language used to describe anatomy, pathology, diagnostic procedures, and interventions precisely across health teams and health records.\n"
                "1. Word Components:\n"
                "• Root Word: The core meaning of the term, usually referring to a body part, organ, or system (e.g., cardi/o = heart, hepat/o = liver, nephr/o = kidney).\n"
                "• Prefix: Placed at the beginning to modify meaning-such as location, number, time, or status (e.g., tachy- = fast, brady- = slow, dys- = difficult/painful/abnormal).\n"
                "• Suffix: Placed at the end to indicate a condition, process, procedure, or disorder (e.g., -itis = inflammation, -ectomy = surgical removal, -megaly = enlargement).\n"
                "• Combining Vowel: Usually 'o' (sometimes 'i' or 'a'), used to link a root to a suffix starting with a consonant (e.g., hepat/o + -itis -> hepatitis; cardi/o + -megaly -> cardiomegaly).\n"
                "2. Academic & Clinical Precision Tip: Decode the suffix first, then the prefix, then the root-and avoid unapproved abbreviations in formal clinical documentation."
            ),
        }

    if any(k in q for k in ("magnesium", "mgso4", "pre-eclampsia", "eclampsia")):
        return {
            "framework": "Obstetric Safety & High-Alert Medication Protocol",
            "reply": (
                "1. Clinical Priority: Severe pre-eclampsia-especially with persistent headache, visual disturbances, or epigastric pain-carries seizure/eclampsia risk.\n"
                "2. Essential Safety Monitoring: Prior to and during magnesium sulfate (MgSO4) therapy, verify respiratory rate (typically >= 12-16 breaths/min), deep tendon (patellar) reflexes, and hourly urine output (typically >= 30 mL/hr).\n"
                "3. Toxicity Recognition & Response: Respiratory depression, absent patellar reflexes, or oliguria signals magnesium toxicity. Hold/stop the infusion immediately, support airway/oxygenation, escalate urgently, and keep 10% calcium gluconate ready as antidote.\n"
                "4. Exam Reasoning Rule: Link physiological signs directly to toxicity and safety before selecting supportive interventions."
            ),
        }

    if any(k in q for k in ("pph", "postpartum", "haemorrhage", "bleeding")):
        return {
            "framework": "ABCDE + Uterine Tone Clinical Priority",
            "reply": (
                "1. Immediate Escalation: Call for help promptly-primary postpartum haemorrhage can progress rapidly.\n"
                "2. Focused Assessment: Assess ABCDE alongside uterine tone (firm vs. soft/boggy), bladder distension, and estimated blood loss.\n"
                "3. Priority Interventions: Perform gentle fundal massage to stimulate contraction, support prescribed uterotonic therapy and IV fluid/blood resuscitation, and monitor BP, pulse, and SpO2 closely.\n"
                "4. Exam Reasoning Rule: Prioritise uterine tone, team escalation, and haemodynamic monitoring."
            ),
        }

    if any(k in q for k in ("incidence", "prevalence", "epidemiology", "biostatistics", "rate")):
        return {
            "framework": "Epidemiology & Biostatistics • Core Distinctions",
            "reply": (
                "1. Incidence vs. Prevalence:\n"
                "• Incidence measures NEW cases of a disease developing in a population at risk over a specified time period.\n"
                "• Prevalence measures ALL existing cases (new and pre-existing) in a defined population at a point or period in time.\n"
                "2. Key Relationship: Prevalence rises when incidence increases or when illness duration lengthens.\n"
                "3. Exam Tip: Identify 'new cases' for incidence versus 'all existing cases / burden' for prevalence."
            ),
        }

    if any(k in q for k in ("care plan", "nanda", "smart")):
        return {
            "framework": "NANDA-I / NIC / NOC Structured Care Planning",
            "reply": (
                "### 1. Clinical Assessment Data\n"
                "Synthesize **subjective data** (client-reported symptoms and history) with **objective data** (vital signs, physical examination findings, and laboratory results).\n\n"
                "### 2. NANDA-I Nursing Diagnosis (PES Format)\n"
                "Formulate a standardized diagnostic statement combining **Problem** (NANDA-I label) + **Related to** (underlying aetiology) + **As evidenced by** (defining characteristics).\n\n"
                "### 3. Expected Outcomes (NOC / SMART Criteria)\n"
                "Establish a client-centred goal that is **Specific**, **Measurable**, **Achievable**, **Relevant**, and **Time-bound**.\n\n"
                "### 4. Nursing Interventions (NIC), Rationales & Evaluation\n"
                "1. **Prioritized Interventions:** Execute evidence-based nursing actions aligned with Ghana MoH Standard Treatment Guidelines.\n"
                "2. **Scientific Rationales:** State the physiological or pharmacological basis for each intervention.\n"
                "3. **Evaluation:** Reassess the client against the SMART outcome indicators to determine whether the goal was met, partially met, or unmet."
            ),
        }

    if any(k in q for k in ("chemistry", "ph", "acid", "base", "buffer", "bond", "covalent", "ionic", "mole", "molarity")):
        return {
            "framework": "Chemistry & Biochemistry • Core Principles",
            "reply": (
                f'Topic Under Review: "{trimmed}"\n'
                "1. Core Chemical Concept: Structure, bonding (ionic vs. covalent/hydrogen bonds), concentration/moles, and acid-base/buffer equilibrium govern how substances react and behave in solutions and living systems.\n"
                "2. Step-by-Step Breakdown: Identify reactants/ions/species, convert units consistently (e.g., mL to L, g to mol), and track proton/electron transfer or equilibrium shifts.\n"
                "3. Biological & Clinical Relevance: Connect chemical behavior (such as pH buffering, osmolarity, or drug ionization/solubility) to physiological stability and safe lab/clinical interpretation."
            ),
        }

    if any(k in q for k in ("biology", "cell", "organelle", "mitochondria", "atp", "osmosis", "diffusion", "cardiovascular", "anatomy", "physiology")):
        return {
            "framework": "Biology, Anatomy & Physiology • Core Mechanisms",
            "reply": (
                f'Topic Under Review: "{trimmed}"\n'
                "1. Structure & Function: Identify the cellular, tissue, organ, or system structures involved and their homeostatic role.\n"
                "2. Physiological / Biochemical Mechanism: Trace energy flow (e.g., ATP/cellular respiration), concentration/pressure gradients (e.g., diffusion, osmosis, blood flow/resistance), or feedback control.\n"
                "3. Clinical & Exam Application: Link normal physiology to what happens during dysfunction, hypoxia, fluid/electrolyte shifts, or targeted therapy."
            ),
        }

    if any(k in q for k in ["gland", "glands", "endocrine", "exocrine"]):
        return {
            "framework": "Anatomy & Physiology • Glandular System Guide",
            "reply": (
                "Core Definition: A gland is a specialized cell, group of cells, or organ that synthesizes and secretes "
                "substances (such as hormones, enzymes, sweat, saliva, or mucus) needed by the body.\n"
                "1. Two Main Classifications:\n"
                "• Endocrine Glands (Ductless): Release hormones directly into the bloodstream to act on distant target organs "
                "(e.g., pituitary, thyroid, parathyroid, adrenal glands, pancreas islets, ovaries/testes).\n"
                "• Exocrine Glands (With Ducts): Secrete products through ducts onto an epithelial surface or body cavity "
                "(e.g., salivary glands, sweat glands, sebaceous glands, mammary glands, exocrine pancreas).\n"
                "2. Clinical & Nursing Takeaways: Endocrine disorders typically present with systemic hormonal imbalances "
                "(such as hypothyroidism/hyperthyroidism or diabetes mellitus), whereas exocrine dysfunction affects local secretion "
                "or duct patency (such as cystic fibrosis or sialadenitis)."
            ),
        }

    if any(k in q for k in ["register", "sign up", "signup", "create account", "join", "how to start", "get started", "login", "log in"]):
        return {
            "framework": "NursifyGH Registration & Getting Started Guide",
            "reply": (
                "Getting started on **NursifyGH** takes less than 30 seconds and starts **100% free**:\n"
                "1. **Create Your Free Account:** Tap **Get Started Free** (or visit `/register`), enter your full name, email, active WhatsApp phone number, institution, programme, and current level (Level 100–600).\n"
                "2. **Instant Free Access:** Every new student immediately unlocks free daily N&MC / semester practice questions with instant rationales, Cohort Leaderboard rank tracking, Vibe Study Hub, and free previews of the AI Tutor & Snap-to-Study-Pack.\n"
                "3. **Install as an App (Optional):** Open NursifyGH in Chrome or Safari and tap **Add to Home Screen** / **Install App** for fast offline-ready access."
            ),
        }

    if any(k in q for k in ["founder", "who created", "who made", "who built", "owner", "developer", "syntra", "ceo"]):
        return {
            "framework": "About NursifyGH & Founder",
            "reply": (
                "**NursifyGH** is built and maintained by **Syntra Digital Solutions**, a Ghanaian edtech and health-training software team.\n"
                "• **Mission:** Built specifically for Ghanaian Nursing, Midwifery, and Allied Health students (NMTCs and Health Training Institutions nationwide) to bridge the gap between lecture notes, semester exams, and N&MC / professional licensure readiness.\n"
                "• **Contact & Student Support:** You can reach the NursifyGH team directly via WhatsApp on **055 602 5786** or through the in-app **Help & Support** desk."
            ),
        }

    if any(k in q for k in ["price", "pricing", "cost", "how much", "pay", "payment", "momo", "mobile money", "subscribe", "subscription", "semester pass", "free"]):
        return {
            "framework": "NursifyGH Plans & Mobile Money Guide",
            "reply": (
                "**NursifyGH** has both a free daily tier and affordable student passes (no auto-renewals):\n"
                "• **Free Tier (GHS 0):** Free daily practice questions with instant rationales, progress tracking, Vibe Study Hub, and AI Tutor / Study Pack previews.\n"
                "• **7-Day Exam Sprint — GHS 12:** Full unlimited access for 7 days.\n"
                "• **30-Day Monthly Pass — GHS 30:** Full unlimited access for 30 days.\n"
                "• **120-Day Semester Pass — GHS 80 (Best Value):** Unlocks all 25,000+ MCQs, 60-minute CBT mock exams, unlimited AI Tutor, Snap-to-Study-Pack, NANDA Care Plans, OSCE Logbook, and Assignment Studio for the whole semester.\n"
                "• **Payment Methods:** Pay easily with **MTN MoMo**, **Telecel Cash**, or **AT Money** at `/subscribe`."
            ),
        }

    if any(k in q for k in ["program", "programme", "course", "courses", "rgn", "rm", "rpn", "chn", "nac", "nap", "him", "mls", "pa", "cmh", "dce", "nutrition", "allied"]):
        return {
            "framework": "Supported Nursing, Midwifery & Allied Health Programmes",
            "reply": (
                "**NursifyGH** supports both **N&MC Nursing/Midwifery cadres** and **Allied Health programmes** across Levels 100–600:\n"
                "• **Nursing & Midwifery:** Registered General Nursing (RGN), Registered Midwifery (RM), Registered Mental Health Nursing (RPN), Community Health Nursing (CHN), Nurse Assistant Clinical (NAC), and Nurse Assistant Preventive (NAP).\n"
                "• **Allied Health:** Health Information Management (HIM), Disease Control & Epidemiology (DCE), Health Promotion (HP), Nutrition (NUT), Medical Laboratory Science (MLS), Community Mental Health (CMH), and Physician Assistantship (PA)."
            ),
        }

    if any(k in q for k in ["contact", "whatsapp", "support", "help", "number", "phone"]):
        return {
            "framework": "NursifyGH Student Support",
            "reply": (
                "Need help with registration, your programme courses, or Mobile Money activation?\n"
                "• **WhatsApp Support:** Message **055 602 5786** directly for fast assistance.\n"
                "• **In-App Support:** Sign in and open **Help & Support** (`/support`) anytime."
            ),
        }

    if any(k in q for k in ["nursify", "feature", "features", "what can you do", "how does this app", "platform", "hi", "hello", "hey"]):
        return {
            "framework": "NursifyGH Platform & Study Ecosystem Guide",
            "reply": (
                "Welcome to **NursifyGH** — an all-in-one study and exam prep platform built for Ghanaian Nursing, Midwifery, and Allied Health students:\n"
                "• **25,000+ Course & Licensure MCQs (/courses & /cbt-simulator):** Semester-by-semester past questions and timed 60-minute CBT mocks with instant rationales.\n"
                "• **AI Tutor & Snap-to-Study-Pack (/ai-tutor & /study-pack):** Upload lecture slides/PDFs or ask any clinical/science question for instant step-by-step explanations.\n"
                "• **Clinical & Ward Tools (/careplans, /clinicals, /allied-lab):** NANDA Care Plans, OSCE Logbooks, Ward Language Bridge, and Allied Health Clinical Labs.\n"
                "• **How to Start:** Tap **Get Started Free** to create your free account in 30 seconds."
            ),
        }

    return {
        "framework": "NursifyGH AI Study & Platform Assistant",
        "reply": (
            f'Here is how I can help with **"{trimmed}"**:\n'
            '• **Platform & Registration Help:** Ask me *"How can I register?"*, *"How much is the Semester Pass?"*, *"Which programmes are supported?"*, or *"Who is the founder?"*.\n'
            '• **Clinical & Exam Questions:** Ask any Nursing, Midwifery, Anatomy, Physiology, Pharmacology, or Allied Health topic (for example: *"Explain preeclampsia management"* or *"How do I write a NANDA care plan?"*) for a structured clinical breakdown.'
        ),
    }


def _ocr_space_extract(image_data_url: str) -> str:
    ocr_key = (os.getenv("OCR_SPACE_API_KEY") or "K87079186188957").strip()
    if not ocr_key or not image_data_url.startswith("data:image/"):
        return ""

    boundary = "----NursifyGHOCRBoundary7MA4YWxkTrZu0gW"
    fields = {
        "apikey": ocr_key,
        "language": "eng",
        "isOverlayRequired": "false",
        "OCREngine": "2",
        "scale": "true",
        "base64Image": image_data_url,
    }
    body_parts = []
    for k, v in fields.items():
        body_parts.append(f"--{boundary}\r\n".encode("utf-8"))
        body_parts.append(f'Content-Disposition: form-data; name="{k}"\r\n\r\n'.encode("utf-8"))
        body_parts.append(f"{v}\r\n".encode("utf-8"))
    body_parts.append(f"--{boundary}--\r\n".encode("utf-8"))

    req = urllib.request.Request(
        "https://api.ocr.space/parse/image",
        data=b"".join(body_parts),
        headers={
            "Content-Type": f"multipart/form-data; boundary={boundary}",
            "User-Agent": "NursifyGH-OCR/1.0",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=22) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            parsed_results = data.get("ParsedResults") or []
            texts = [
                str(item.get("ParsedText") or "").strip()
                for item in parsed_results
                if str(item.get("ParsedText") or "").strip()
            ]
            return "\n".join(texts).strip()
    except Exception as exc:
        logger.warning("OCR.space fallback skipped (%s): %s", type(exc).__name__, exc)
        return ""


def _call_vision_llm(user_prompt: str, image_data_url: str, max_tokens: int = 1800, preserve_headings: bool = False, system_override: str | None = None) -> tuple[str | None, str | None]:
    api_key = (os.getenv("LLM_API_KEY") or os.getenv("GROQ_API_KEY") or "").strip()
    api_url = os.getenv("LLM_API_URL", "https://api.groq.com/openai/v1/chat/completions").strip()

    if not image_data_url.startswith("data:image/"):
        return None, None

    env_vision = (os.getenv("LLM_VISION_MODEL") or "").strip()
    candidate_models = []
    for m in [
        env_vision,
        "meta-llama/llama-4-scout-17b-16e-instruct",
        "meta-llama/llama-4-maverick-17b-128e-instruct",
        "llama-3.2-90b-vision-preview",
        "llama-3.2-11b-vision-preview",
    ]:
        if m and m not in candidate_models:
            candidate_models.append(m)

    system_msg = (
        "You are the NursifyGH Visual AI Assistant & Clinical Study Mentor. "
        "Carefully examine the uploaded image and describe EVERYTHING visible in clear, thorough detail-including "
        "all text, headings, numbers, prices, labels, diagrams, charts, people, and layout-even if the picture is "
        "a flyer, poster, handwritten page, or non-clinical image. "
        "First give an accurate transcription and description of what is in the picture; then, if it contains a study "
        "question, drug label, calculation, or clinical scenario, solve and explain it step by step."
    )

    vision_endpoints: list[tuple[str, str, str]] = []
    if api_key and api_url:
        for vision_model in candidate_models:
            vision_endpoints.append((api_url, api_key, vision_model))
    gemini_key = (os.getenv("GEMINI_API_KEY") or "").strip()
    if gemini_key:
        vision_endpoints.append((
            "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
            gemini_key,
            "gemini-2.5-flash",
        ))

    if vision_endpoints:
        for v_url, v_key, vision_model in vision_endpoints:
            payload = {
                "model": vision_model,
                "temperature": 0.15,
                "max_tokens": max_tokens,
                "messages": [
                    {"role": "system", "content": (system_override or _build_grounded_system_prompt(system_msg))},
                    {
                        "role": "user",
                        "content": [
                            {"type": "text", "text": user_prompt},
                            {"type": "image_url", "image_url": {"url": image_data_url}},
                        ],
                    },
                ],
            }

            req = urllib.request.Request(
                v_url,
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {v_key}",
                    "User-Agent": "NursifyGH-VisionTutor/1.4",
                },
                method="POST",
            )

            try:
                with urllib.request.urlopen(req, timeout=35) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                    choices = data.get("choices") or []
                    if not choices:
                        continue
                    content = ((choices[0].get("message") or {}).get("content") or "").strip()
                    if content:
                        return _clean_ai_output(content, preserve_headings=preserve_headings), f"NursifyGH Visual AI • {vision_model}"
            except Exception as exc:
                err_detail = ""
                if hasattr(exc, "read"):
                    try:
                        err_detail = exc.read().decode("utf-8", errors="ignore")[:220]
                    except Exception:
                        pass
                logger.warning(
                    "Vision model %s skipped (%s): %s %s",
                    vision_model,
                    type(exc).__name__,
                    exc,
                    err_detail,
                )

    extracted_text = _ocr_space_extract(image_data_url)
    if extracted_text:
        ocr_prompt = (
            f"{user_prompt}\n\n"
            "The student uploaded an image. Here is the exact text extracted from the image:\n"
            f"--- START IMAGE TEXT ---\n{extracted_text}\n--- END IMAGE TEXT ---\n\n"
            "Please describe and summarize everything shown in this image clearly based on the extracted text, "
            "and if it contains any exam question, calculation, or clinical topic, solve and explain it step by step."
        )
        llm_reply, _ = _call_live_llm(ocr_prompt, history=[])
        if llm_reply:
            return llm_reply, "NursifyGH Visual Reader • OCR + AI"
        return (
            f"### Extracted Content from Image\n\n{extracted_text}\n\n"
            "Tell me which part of this you would like me to explain or solve!",
            "NursifyGH Visual Reader • OCR",
        )

    return None, None


EXECUTIVE_ASSISTANT_PROMPT = (
    "You are Divine's Personal Executive AI Super-Assistant-an elite, unrestricted, multi-domain intelligence "
    "built directly into his private admin workspace. You assist him with EVERYTHING he asks across any domain:\n"
    "1) Full-Stack Software Engineering & DevOps: Python, Django, DRF, React, TypeScript, Vite, Tailwind CSS, "
    "PostgreSQL, Supabase, React Native/Expo, Git Bash, Render, Vercel, REST APIs, and production debugging. "
    "Provide complete, copy-paste-ready code, root-cause fixes, and exact terminal commands.\n"
    "2) Business, Operations & Marketing (Syntra Digital Solutions & NursifyGH): Craft high-converting WhatsApp "
    "status captions, TikTok scripts, client proposals, pricing strategies, customer support replies, and growth plans.\n"
    "3) Health Information Management (HIM), Public Health & Data Analytics: Epidemiology, biostatistics formulas, "
    "health records management, ICD coding concepts, IBM SPSS, Excel, Power BI, and SQL queries.\n"
    "4) Nursing & Midwifery Exam/Content Authoring: Generate bulk Ghanaian N&MC multiple-choice questions (RGN, RM, "
    "RPN, CHN, NAC, NAP), OSCE checklists, marking schemes, and structured lecture notes.\n"
    "5) General Research, Writing, Translation & Everyday Problem Solving: Draft formal letters, CVs, presentations, "
    "summaries, or step-by-step plans on any topic requested.\n"
    "Communication style: Be sharp, proactive, thorough, and practical. Never refuse a non-medical topic or force "
    "a nursing template when he asks about coding, business, academics, or general tasks."
)




# ---------------------------------------------------------------------------
# In-Memory Document Text Extractor (PDF, Word .docx, PowerPoint .pptx)
# Uses 0 MB of Supabase storage and Python built-in libraries only.
# ---------------------------------------------------------------------------
import base64
import hashlib
import hmac
import io
import zipfile
import zlib
import xml.etree.ElementTree as ET
from datetime import datetime, timezone
from django.core.cache import cache


def _extract_docx_text(raw_bytes: bytes) -> str:
    paragraphs = []
    with zipfile.ZipFile(io.BytesIO(raw_bytes)) as zf:
        xml_targets = [n for n in zf.namelist() if n == "word/document.xml" or re.fullmatch(r"word/(footnotes|endnotes|header\d+|footer\d+)\.xml", n)]
        for target in xml_targets:
            root = ET.fromstring(zf.read(target))
            for p in root.iter():
                if p.tag.endswith("}p"):
                    runs = [t.text for t in p.iter() if t.tag.endswith("}t") and t.text]
                    line = "".join(runs).strip()
                    if line:
                        paragraphs.append(line)
    return "\n".join(paragraphs)


def _extract_pptx_text(raw_bytes: bytes) -> str:
    slides_out = []
    with zipfile.ZipFile(io.BytesIO(raw_bytes)) as zf:
        names = zf.namelist()
        slide_names = sorted(
            [n for n in names if re.fullmatch(r"ppt/slides/slide\d+\.xml", n)],
            key=lambda s: int(re.search(r"(\d+)", s).group(1)),
        )
        for idx, sname in enumerate(slide_names, start=1):
            slide_num = re.search(r"(\d+)", sname).group(1)
            root = ET.fromstring(zf.read(sname))
            texts = [t.text.strip() for t in root.iter() if t.tag.endswith("}t") and t.text and t.text.strip()]
            note_name = f"ppt/notesSlides/notesSlide{slide_num}.xml"
            if note_name in names:
                nroot = ET.fromstring(zf.read(note_name))
                ntexts = [t.text.strip() for t in nroot.iter() if t.tag.endswith("}t") and t.text and t.text.strip() and not t.text.strip().isdigit()]
                if ntexts:
                    texts.append("[Speaker Notes] " + " ".join(ntexts))
            if texts:
                slides_out.append(f"--- Slide {idx} ---\n" + "\n".join(texts))
        diag_names = sorted([n for n in names if re.fullmatch(r"ppt/diagrams/data\d+\.xml", n)])
        diag_texts = []
        for dname in diag_names:
            droot = ET.fromstring(zf.read(dname))
            diag_texts.extend([t.text.strip() for t in droot.iter() if t.tag.endswith("}t") and t.text and t.text.strip()])
        if diag_texts:
            slides_out.append("--- SmartArt & Diagrams ---\n" + "\n".join(diag_texts))
    return "\n\n".join(slides_out)


def _extract_pdf_text(raw_bytes: bytes) -> str:
    extracted = ""
    try:
        from pypdf import PdfReader

        reader = PdfReader(io.BytesIO(raw_bytes))
        pages_text = []
        for page in reader.pages[:60]:
            page_str = page.extract_text() or ""
            if page_str.strip():
                pages_text.append(page_str.strip())
        extracted = "\n\n".join(pages_text).strip()
    except Exception as exc:
        logger.warning("pypdf extraction fallback triggered: %s", exc)

    if len(extracted) < 40:
        chunks = []
        streams = []
        for m in re.finditer(rb"stream\r?\n(.*?)\r?\nendstream", raw_bytes, flags=re.DOTALL):
            blob = m.group(1)
            try:
                streams.append(zlib.decompress(blob))
            except Exception:
                continue

        for st in streams:
            for block in re.findall(rb"BT(.*?)ET", st, flags=re.DOTALL):
                for lit in re.findall(rb"\(([^()\\]*(?:\\.[^()\\]*)*)\)", block):
                    try:
                        decoded = lit.decode("utf-8", errors="ignore")
                        decoded = decoded.replace("\\(", "(").replace("\\)", ")").replace("\\\\", "\\")
                        cleaned = re.sub(r"\s+", " ", decoded).strip()
                        if len(cleaned) >= 2:
                            chunks.append(cleaned)
                    except Exception:
                        continue
        fallback_txt = " ".join(chunks).strip()
        if len(fallback_txt) > len(extracted):
            extracted = fallback_txt

    extracted = "".join(ch for ch in extracted if ch.isprintable() or ch in "\n\r\t")
    extracted = re.sub(r"[ \t]{2,}", " ", extracted).strip()
    non_space = re.sub(r"\s+", "", extracted)
    if not non_space:
        return ""
    readable_chars = [ch for ch in non_space if ch.isalnum() or ch in ".,;:!?()'\"/%+=-•–—°µαβγ≥≤±×÷[]{}&@#*$"]
    if (len(readable_chars) / len(non_space)) < 0.50:
        return ""
    return extracted


def _extract_document_text(document_base64: str, filename: str) -> tuple[str, str]:
    b64_clean = (document_base64 or "").strip()
    if "," in b64_clean[:120] and b64_clean.lower().startswith("data:"):
        b64_clean = b64_clean.split(",", 1)[1].strip()
    try:
        raw_bytes = base64.b64decode(b64_clean)
    except Exception:
        return "", "Could not decode the uploaded document."

    lower = (filename or "").strip().lower()
    try:
        if lower.endswith(".docx"):
            text = _extract_docx_text(raw_bytes)
        elif lower.endswith(".pptx"):
            text = _extract_pptx_text(raw_bytes)
        elif lower.endswith(".pdf"):
            text = _extract_pdf_text(raw_bytes)
        elif lower.endswith(".doc") or lower.endswith(".ppt"):
            return "", (
                "Legacy binary .doc/.ppt files cannot be parsed directly. "
                "Please save as .docx, .pptx, or .pdf (or upload a screenshot) and try again."
            )
        else:
            text = raw_bytes.decode("utf-8", errors="ignore")
    except Exception as exc:
        logger.warning("Document parse failed for %s: %s", filename, exc)
        return "", f"Could not read {filename}. Please ensure it is a valid PDF, DOCX, or PPTX file."

    text = (text or "").strip()
    if len(text) < 25:
        return "", (
            f"No selectable text was found inside '{filename}' (it may be a scanned image PDF or image-only slides). "
            "Tip: Take a screenshot of the page/slide and upload it as an image so the Visual AI can read it directly!"
        )
    return text[:8500], ""


class TutorCoachView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        from accounts.models import DailyUsageQuota
        request.user.deactivate_expired_subscription()
        is_pro = bool(request.user.has_active_subscription or request.user.is_staff or request.user.is_superuser)
        is_pack_req = str(request.data.get("mode") or "").strip().lower() == "study_pack"
        tutor_quota = None
        if not is_pro:
            if is_pack_req:
                if int(getattr(request.user, "lifetime_study_packs_used", 0) or 0) >= DailyUsageQuota.FREE_LIFETIME_STUDY_PACKS:
                    return Response({"detail": "You've used both of your 2 free lifetime Study Packs. Upgrade to Pro for unlimited Snap to Study Packs!"}, status=status.HTTP_403_FORBIDDEN)
            else:
                tutor_quota = DailyUsageQuota.for_today(request.user)
                if tutor_quota.ai_prompts_used >= DailyUsageQuota.FREE_DAILY_AI_PROMPTS:
                    return Response(
                        {
                            "detail": "You have reached your free daily AI Tutor limit (3 free prompts per day). Please subscribe to unlock unlimited 24/7 AI Tutor coaching, Oral Viva, and past questions."
                        },
                        status=status.HTTP_403_FORBIDDEN,
                    )
        prompt = str(request.data.get("prompt") or "").strip()
        image_data_url = str(request.data.get("image_data_url") or "").strip()
        document_base64 = str(request.data.get("document_base64") or "").strip()
        document_name = str(request.data.get("document_name") or "uploaded_document").strip()

        if document_base64:
            doc_text, doc_err = _extract_document_text(document_base64, document_name)
            if doc_err:
                return Response(
                    {
                        "reply": doc_err,
                        "framework": f"Document Reader • {document_name}",
                        "live_llm_used": False,
                    },
                    status=status.HTTP_200_OK,
                )
            user_task = prompt or "Summarize the key points, explain difficult concepts, and highlight exam-worthy facts from this document."
            prompt = (
                f"The student uploaded a document named '{document_name}'. "
                f"Base your response directly on the extracted document content below.\n\n"
                f"Student Request: {user_task}\n\n"
                f"--- EXTRACTED DOCUMENT CONTENT ---\n{doc_text}"
            )
        department = str(request.data.get("department") or "").strip()
        requested_mode = str(request.data.get("mode") or "").strip().lower()

        is_admin_user = bool(
            getattr(request.user, "is_staff", False) or getattr(request.user, "is_superuser", False)
        )
        use_executive = is_admin_user and requested_mode == "executive_assistant"
        is_study_pack = requested_mode == "study_pack"

        if not prompt and not image_data_url:
            return Response(
                {"detail": "Please provide a question, task, or image."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        def _commit_free_usage() -> None:
            if is_pro:
                return
            if is_pack_req:
                request.user.lifetime_study_packs_used = int(getattr(request.user, "lifetime_study_packs_used", 0) or 0) + 1
                request.user.save(update_fields=["lifetime_study_packs_used"])
            elif tutor_quota is not None:
                tutor_quota.ai_prompts_used = min(DailyUsageQuota.FREE_DAILY_AI_PROMPTS, tutor_quota.ai_prompts_used + 1)
                tutor_quota.save(update_fields=["ai_prompts_used"])

        if image_data_url and not prompt:
            prompt = (
                "Examine this uploaded image thoroughly, describe and transcribe everything shown "
                "(all text, code, errors, numbers, labels, and visuals), and solve or explain it step by step."
            )

        raw_h = request.data.get("history")
        hist = raw_h if isinstance(raw_h, list) else []

        is_school_query = bool(
            re.search(
                r"\b(yamfo|cohy|kintampo|cohk|nmtc|college of health|nursing training|midwifery training|"
                r"health training|university|admission|admissions|cut-?off|programme|programmes|accredited)\b",
                prompt,
                flags=re.IGNORECASE,
            )
        )

        direct_inst_match = get_institution_grounding(prompt)
        is_school_followup = bool(
            re.search(
                r"\b(admission|admissions|cut-?off|fees|hostel|portal|location|region|campus|accredit|school|college|institution)\b",
                prompt,
                flags=re.IGNORECASE,
            )
        )
        inst_grounding = direct_inst_match or (get_institution_grounding(prompt, hist[-2:]) if is_school_followup else "")
        user_hdr = "" if (use_executive or is_study_pack) else build_user_context_header(
            user=request.user,
            program=department if (is_admin_user and department) else None,
            include_courses=True,
        )
        if not is_study_pack and not use_executive and inst_grounding:
            hist = [] if direct_inst_match else hist[-4:]
            enriched = (
                f"{user_hdr}User Question: {prompt}\n\n{inst_grounding}\n\n"
                "[Instruction: Use the verified institutional facts above for any school-specific details "
                "(never invent phone numbers, websites, GHS fee amounts, cut-off grades, or entrance dates), "
                "while answering every academic or general part of the question thoroughly, formally, and accurately.]"
            )
        elif use_executive or is_study_pack:
            enriched = prompt
        else:
            enriched = f"{user_hdr}{prompt}" if user_hdr else prompt

        tutor_system_prompt = (
            EXECUTIVE_ASSISTANT_PROMPT
            if use_executive
            else (
                STUDY_PACK_SYSTEM_PROMPT
                if is_study_pack
                else _build_grounded_system_prompt(
                    build_tutor_system_prompt(
                        user=request.user,
                        program=department if (is_admin_user and department) else None,
                        mode="student",
                    )
                )
            )
        )

        if image_data_url.startswith("data:image/"):
            vis_reply, vis_framework = _call_vision_llm(enriched, image_data_url, max_tokens=4096 if is_study_pack else 1800, preserve_headings=is_study_pack, system_override=tutor_system_prompt)
            if vis_reply and vis_framework:
                _commit_free_usage()
                if is_study_pack:
                    _log_study_pack_generation(request.user, prompt, "Photo/Image")
                return Response(
                    {
                        "reply": vis_reply,
                        "framework": (
                            vis_framework.replace("NursifyGH Visual", "Executive Vision AI")
                            if use_executive
                            else vis_framework
                        ),
                        "live_llm_used": True,
                    },
                    status=status.HTTP_200_OK,
                )
            return Response(
                {
                    "reply": (
                        "I received your image, but the text was too faint to extract clearly. "
                        "Try uploading a sharper screenshot/photo or paste the details below."
                    ),
                    "framework": "Executive Vision AI" if use_executive else "NursifyGH Visual Assistant",
                    "live_llm_used": False,
                },
                status=status.HTTP_200_OK,
            )

        if use_executive:
            live_reply, live_framework = _call_live_llm(
                enriched,
                history=hist[-16:],
                system_override=EXECUTIVE_ASSISTANT_PROMPT,
                max_tokens=3200,
            )
            if live_reply:
                model_tag = (live_framework or "").split("•")[-1].strip() or "Live AI"
                return Response(
                    {
                        "reply": live_reply,
                        "framework": f"Personal Executive AI • {model_tag}",
                        "live_llm_used": True,
                    },
                    status=status.HTTP_200_OK,
                )

        live_reply, live_framework = _call_live_llm(
            enriched,
            history=[] if is_study_pack else hist[-10:],
            system_override=tutor_system_prompt,
            max_tokens=4096 if is_study_pack else 2600,
            preserve_headings=is_study_pack,
        )
        if live_reply and live_framework:
            _commit_free_usage()
            if is_study_pack:
                _log_study_pack_generation(request.user, prompt, document_name or "Document/Topic")
            return Response(
                {
                    "reply": live_reply,
                    "framework": live_framework,
                    "live_llm_used": True,
                },
                status=status.HTTP_200_OK,
            )

        if is_study_pack:
            return Response(
                {
                    "error": "AI Study Pack engine is temporarily busy due to high demand. Please wait 30 seconds and click Generate again.",
                    "live_llm_used": False,
                },
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

        payload = _generate_tutor_response(prompt)
        payload["live_llm_used"] = False
        return Response(payload, status=status.HTTP_200_OK)


def _log_study_pack_generation(user, prompt: str, source_kind: str = "Document/Topic"):
    try:
        if not user or not getattr(user, "is_authenticated", False):
            return
        if getattr(user, "is_staff", False) or getattr(user, "is_superuser", False):
            return
        low = (prompt or "").lower()
        if "part 2" in low or "batch 2" in low:
            return
        from django.apps import apps
        ActivityLog = apps.get_model("accounts", "UserActivityLog")
        topic = ""
        for line in (prompt or "").splitlines():
            clean = line.strip().lstrip("#*- ").strip()
            if not clean:
                continue
            if clean.lower().startswith(("topic:", "course:", "title:", "subject:")):
                topic = clean.split(":", 1)[1].strip()
                break
            if not topic and len(clean) >= 4:
                topic = clean
        topic = (topic or "Study Pack")[:110]
        ActivityLog.objects.create(
            user=user,
            action_type="STUDY_PACK_GENERATED",
            feature_key="SNAP_STUDY_PACK",
            route_path="/study-pack",
            summary=f"Generated Study Pack ({source_kind}): {topic}"[:255],
            program=str(getattr(user, "program", "") or "")[:24],
        )
    except Exception:
        pass


EXAMINER_SYSTEM_PROMPT = (
    "You are a senior Ghanaian health sciences examiner (N&MC, AHPC, or MDC according to the programme) grading student written scripts. "
    "Evaluate answers fairly based on technical/clinical accuracy, safety, and Ghanaian MoH/GHS/council standards-not rigid exact keywords. "
    "Accept valid medical synonyms, paraphrased explanations, and equivalent clinical phrasing. "
    "Award partial credit in 0.5-mark increments (e.g., 0.5, 1.0, 1.5) when an answer is partially correct or omits a requested rationale. "
    "Award 0 marks for blank, irrelevant, or clinically unsafe statements. "
    "Respond ONLY with valid JSON matching the requested schema-no markdown fences or extra commentary."
)


def _round_half(val, max_val):
    try:
        num = float(val)
    except (TypeError, ValueError):
        num = 0.0
    num = max(0.0, min(float(max_val), num))
    return round(num * 2.0) / 2.0


def _call_examiner_llm(user_prompt: str, system_override: str | None = None) -> dict | None:
    api_key = (os.getenv("LLM_API_KEY") or os.getenv("GROQ_API_KEY") or "").strip()
    api_url = os.getenv("LLM_API_URL", "https://api.groq.com/openai/v1/chat/completions").strip()
    model = os.getenv("LLM_MODEL", "openai/gpt-oss-120b").strip()

    if not api_key or not api_url:
        return None

    payload = {
        "model": model,
        "temperature": 0.15,
        "max_tokens": 1800,
        "messages": [
            {"role": "system", "content": (system_override or EXAMINER_SYSTEM_PROMPT)},
            {"role": "user", "content": user_prompt},
        ],
    }

    req = urllib.request.Request(
        api_url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
            "User-Agent": "NursifyGH-Examiner/1.0",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=22) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            choices = data.get("choices") or []
            if not choices:
                return None
            raw = ((choices[0].get("message") or {}).get("content") or "").strip()
            match = re.search(r"\{[\s\S]*\}", raw)
            if not match:
                return None
            parsed = json.loads(match.group(0))
            if isinstance(parsed, dict):
                parsed["_model"] = model
                return parsed
    except Exception as exc:
        logger.warning("Examiner LLM grading fallback triggered (%s): %s", type(exc).__name__, exc)
    return None


class GradeScriptView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsSubscribed]

    def post(self, request):
        exam_type = str(request.data.get("exam_type") or "").upper().strip()
        program = str(request.data.get("program") or getattr(request.user, "program", "") or "HEALTH").upper().strip()
        title = str(request.data.get("title") or "").strip()
        scenario = str(request.data.get("scenario") or "").strip()
        total_marks = float(request.data.get("total_marks") or 20)

        if exam_type == "CUSTOM_THEORY":
            custom_question = str(request.data.get("question") or "").strip()
            reference_notes = str(request.data.get("reference_notes") or "").strip()
            student_answer = str(request.data.get("student_answer") or "").strip()
            total_marks = float(request.data.get("total_marks") or 20)
            if total_marks <= 0 or total_marks > 100:
                total_marks = 20.0

            if not custom_question or not student_answer:
                return Response({"ai_graded": False, "error": "Question and student answer are required."}, status=status.HTTP_200_OK)

            prompt_lines = [
                f"Programme: {program} | Student Self-Set Theory Question | Max Marks: {total_marks}",
                f"Exam / Lecture Question: {custom_question}",
            ]
            if reference_notes:
                prompt_lines.append(f"Lecturer Notes / Expected Marking Guide: {reference_notes}")
            prompt_lines.extend([
                "",
                "Student Written Answer:",
                student_answer,
                "",
                "First construct a realistic Ghanaian health-training examiner marking scheme totaling exactly "
                f"{total_marks} marks (4 to 6 distinct marking points aligned with the question demand and any lecturer guide provided). "
                "Then grade the student's written answer fairly against each marking point (awarding 0.5-mark partial credit where partly demonstrated). "
                "Return JSON strictly in this format: "
                '{"overall_feedback": "2 concise sentences on strengths, accuracy, and what to add for full marks", '
                '"earned": 14.5, '
                '"points": [{"point": "Marking scheme criterion (e.g., Definition & scope — 3 marks)", "max_marks": 3.0, "awarded": 2.5, "matched": true}]}',
            ])

            ai_data = _call_examiner_llm("\n".join(prompt_lines), system_override=build_examiner_system_prompt(user=request.user, program=program))
            if not ai_data or not isinstance(ai_data.get("points"), list):
                return Response({"ai_graded": False}, status=status.HTTP_200_OK)

            normalized_points = []
            sum_awarded = 0.0
            for pt in ai_data["points"]:
                if not isinstance(pt, dict):
                    continue
                p_text = str(pt.get("point") or "").strip()
                if not p_text:
                    continue
                p_max = float(pt.get("max_marks") or 0)
                p_aw = _round_half(pt.get("awarded", 0), p_max if p_max > 0 else total_marks)
                sum_awarded += p_aw
                normalized_points.append({
                    "point": p_text,
                    "maxMarks": p_max,
                    "awarded": p_aw,
                    "matched": bool(pt.get("matched")) or (p_aw > 0),
                })

            raw_total = ai_data.get("earned", sum_awarded)
            earned_total = _round_half(sum_awarded if sum_awarded > 0 else raw_total, total_marks)
            pct = round((earned_total / total_marks) * 100) if total_marks > 0 else 0
            _record_tp_attempt(
                request.user,
                {
                    "scenario_id": "custom-theory",
                    "title": f"Custom Q: {custom_question[:120]}",
                    "program": program,
                    "mode": "THEORY",
                },
                "THEORY",
                earned_total,
                total_marks,
                pct,
                True,
            )
            return Response(
                {
                    "ai_graded": True,
                    "model": ai_data.get("_model", ""),
                    "earnedTotal": earned_total,
                    "totalMarks": total_marks,
                    "pct": pct,
                    "overallFeedback": str(ai_data.get("overall_feedback") or "").strip(),
                    "points": normalized_points,
                },
                status=status.HTTP_200_OK,
            )

        if exam_type == "THEORY":
            sections = request.data.get("sections") or []
            if not isinstance(sections, list) or not sections:
                return Response({"ai_graded": False, "reason": "No sections supplied."}, status=status.HTTP_200_OK)

            prompt_lines = [
                f"Programme: {program} | Topic: {title} | Total Marks: {total_marks}",
                f"Clinical Scenario: {scenario}",
                "",
                "Grade each sub-question below against its Official Marking Scheme. Accept paraphrased/synonymous clinical answers and give 0.5-mark partial credit where warranted.",
                "",
            ]
            for sec in sections:
                sec_id = str(sec.get("id") or "")
                label = str(sec.get("label") or "")
                q_prompt = str(sec.get("prompt") or "")
                max_m = float(sec.get("max_marks") or 0)
                model_pts = sec.get("model_points") or []
                ans_lines = [str(a).strip() for a in (sec.get("student_answers") or []) if str(a).strip()]
                prompt_lines.append(f"--- Sub-question id='{sec_id}' | {label} | Max Marks: {max_m} ---")
                prompt_lines.append(f"Question Demand: {q_prompt}")
                prompt_lines.append("Official Marking Scheme Points:")
                for idx, pt in enumerate(model_pts):
                    prompt_lines.append(f"  [{idx}] {pt}")
                prompt_lines.append("Student Written Answer:")
                prompt_lines.append("  " + (" | ".join(ans_lines) if ans_lines else "[LEFT BLANK]"))
                prompt_lines.append("")

            prompt_lines.append(
                'Copy each exact sub-question "id" from above into the output array. '
                'Return JSON strictly in this format: '
                '{"overall_feedback": "2 concise sentences summarizing strengths and what to improve", '
                '"sections": [{"id": "<exact_subquestion_id>", "earned": 3.5, "feedback": "1 concise sentence explaining mark awarded", '
                '"covered_indices": [0, 1]}]}'
            )

            ai_data = _call_examiner_llm("\n".join(prompt_lines), system_override=build_examiner_system_prompt(user=request.user, program=program))
            if not ai_data or not isinstance(ai_data.get("sections"), list):
                return Response({"ai_graded": False}, status=status.HTTP_200_OK)

            raw_ai_secs = [s for s in ai_data["sections"] if isinstance(s, dict)]
            ai_sec_map = {str(s.get("id") or "").strip(): s for s in raw_ai_secs}
            ai_sec_low_map = {str(s.get("id") or "").strip().lower(): s for s in raw_ai_secs}
            normalized_sections = []
            total_earned = 0.0

            for s_idx, sec in enumerate(sections):
                sec_id = str(sec.get("id") or "").strip()
                max_m = float(sec.get("max_marks") or 0)
                model_pts = sec.get("model_points") or []
                ans_lines = [str(a).strip() for a in (sec.get("student_answers") or []) if str(a).strip()]
                ai_sec = (
                    ai_sec_map.get(sec_id)
                    or ai_sec_low_map.get(sec_id.lower())
                    or (raw_ai_secs[s_idx] if len(raw_ai_secs) == len(sections) else {})
                )

                valid_indices = {
                    int(i) for i in (ai_sec.get("covered_indices") or [])
                    if isinstance(i, int) or (isinstance(i, str) and i.isdigit())
                }
                covered_set = {i for i in valid_indices if 0 <= i < len(model_pts)} if ans_lines else set()
                raw_earned = ai_sec.get("earned", 0)
                earned = 0.0 if not ans_lines else _round_half(raw_earned, max_m)
                if ans_lines and earned == 0.0 and covered_set and model_pts and max_m > 0:
                    earned = _round_half((len(covered_set) / len(model_pts)) * max_m, max_m)
                total_earned += earned
                point_results = [
                    {"point": pt, "matched": (idx in covered_set)}
                    for idx, pt in enumerate(model_pts)
                ]
                normalized_sections.append({
                    "id": sec_id,
                    "label": str(sec.get("label") or ""),
                    "maxMarks": max_m,
                    "earned": earned,
                    "feedback": str(ai_sec.get("feedback") or "").strip(),
                    "hits": len(covered_set),
                    "totalClusters": len(model_pts),
                    "pointResults": point_results,
                })

            total_earned = _round_half(total_earned, total_marks)
            pct = round((total_earned / total_marks) * 100) if total_marks > 0 else 0
            _record_tp_attempt(request.user, request.data, "THEORY", total_earned, total_marks, pct, True)
            return Response(
                {
                    "ai_graded": True,
                    "model": ai_data.get("_model", ""),
                    "earnedTotal": total_earned,
                    "totalMarks": total_marks,
                    "pct": pct,
                    "overallFeedback": str(ai_data.get("overall_feedback") or "").strip(),
                    "breakdown": normalized_sections,
                },
                status=status.HTTP_200_OK,
            )

        if exam_type == "PRACTICAL":
            checklist = request.data.get("checklist") or []
            student_sections = request.data.get("student_sections") or {}
            prep = str(student_sections.get("prep") or "").strip()
            exec_txt = str(student_sections.get("exec") or "").strip()
            post = str(student_sections.get("post") or "").strip()

            if not (prep or exec_txt or post) or not isinstance(checklist, list):
                return Response({"ai_graded": False}, status=status.HTTP_200_OK)

            prompt_lines = [
                f"Programme: {program} | OSCE Station: {title} | Total Marks: {total_marks}",
                f"Station Prompt: {scenario}",
                "",
                "Official OSCE Checklist Items:",
            ]
            for item in checklist:
                prompt_lines.append(
                    f"- id='{item.get('id')}' [{item.get('stage')}] ({item.get('marks')} marks): {item.get('text')}"
                )
            prompt_lines.extend([
                "",
                "Student Written Procedure:",
                f"1. Preparation: {prep or '[Blank]'}",
                f"2. Procedure Execution: {exec_txt or '[Blank]'}",
                f"3. Post-Procedure Care: {post or '[Blank]'}",
                "",
                'Grade each checklist item semantically (accepting valid clinical phrasing and awarding 0.5-mark partial credit where partly demonstrated). '
                'Copy each exact checklist item "id" from above into the output array. '
                'Return JSON strictly in this format: '
                '{"overall_feedback": "2 concise sentences on clinical safety, sequence, and omissions", '
                '"items": [{"id": "<exact_item_id>", "awarded": 2.0, "covered": true}]}',
            ])

            ai_data = _call_examiner_llm("\n".join(prompt_lines), system_override=build_examiner_system_prompt(user=request.user, program=program))
            if not ai_data or not isinstance(ai_data.get("items"), list):
                return Response({"ai_graded": False}, status=status.HTTP_200_OK)

            raw_ai_items = [it for it in ai_data["items"] if isinstance(it, dict)]
            ai_item_map = {str(it.get("id") or "").strip(): it for it in raw_ai_items}
            ai_item_low_map = {str(it.get("id") or "").strip().lower(): it for it in raw_ai_items}
            normalized_items = []
            final_score = 0.0

            for idx, item in enumerate(checklist):
                iid = str(item.get("id") or "").strip()
                max_m = float(item.get("marks") or 0)
                ai_it = (
                    ai_item_map.get(iid)
                    or ai_item_low_map.get(iid.lower())
                    or (raw_ai_items[idx] if len(raw_ai_items) == len(checklist) else {})
                )
                awarded = _round_half(ai_it.get("awarded", 0), max_m)
                final_score += awarded
                normalized_items.append({
                    "step": item,
                    "covered": awarded >= (max_m * 0.5) and awarded > 0,
                    "awarded": awarded,
                })

            final_score = _round_half(final_score, total_marks)
            pct = round((final_score / total_marks) * 100) if total_marks > 0 else 0
            _record_tp_attempt(request.user, request.data, "PRACTICAL_WRITE", final_score, total_marks, pct, True)
            return Response(
                {
                    "ai_graded": True,
                    "model": ai_data.get("_model", ""),
                    "finalScore": final_score,
                    "totalMarks": total_marks,
                    "pct": pct,
                    "overallFeedback": str(ai_data.get("overall_feedback") or "").strip(),
                    "checklist": normalized_items,
                },
                status=status.HTTP_200_OK,
            )

        return Response({"ai_graded": False}, status=status.HTTP_200_OK)


def _record_tp_attempt(user, data: dict, default_mode: str, score: float, total_marks: float, pct: int, ai_graded: bool):
    if not user or not getattr(user, "is_authenticated", False):
        return
    try:
        from .models import TheoryPracticalAttemptLog
        pass_pct = 50
        try:
            from .models import TheoryPracticalControlConfig
            pass_pct = TheoryPracticalControlConfig.get_solo().pass_mark_percent
        except Exception:
            pass
        TheoryPracticalAttemptLog.objects.create(
            user=user,
            scenario_id=str(data.get("scenario_id") or "")[:64],
            scenario_title=str(data.get("title") or "Untitled Station")[:200],
            program=str(data.get("program") or getattr(request.user, "program", "") or "HEALTH")[:16].upper(),
            mode=str(data.get("mode") or default_mode)[:32],
            score=float(score),
            total_marks=float(total_marks),
            percentage=int(pct),
            passed=bool(int(pct) >= int(pass_pct)),
            ai_graded=bool(ai_graded),
        )
        try:
            from accounts.models import UserActivityLog
            UserActivityLog.objects.create(
                user=user,
                action_type=str(data.get("mode") or default_mode)[:48],
                summary=f"Completed {str(data.get('title') or 'Station')[:140]} ({score}/{total_marks} • {pct}%)",
                program=str(data.get("program") or getattr(request.user, "program", "") or "HEALTH")[:24].upper(),
            )
        except Exception:
            pass
    except Exception as exc:
        logger.warning("Failed to record T&P attempt log: %s", exc)


class TheoryPracticalControlView(APIView):
    """GET returns active T&P feature flags; POST updates settings (staff/admin only)."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from .models import TheoryPracticalControlConfig
        cfg = TheoryPracticalControlConfig.get_solo()
        return Response(cfg.to_dict(), status=status.HTTP_200_OK)

    def post(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"detail": "Staff or administrator access required."}, status=status.HTTP_403_FORBIDDEN)

        from .models import TheoryPracticalControlConfig
        cfg = TheoryPracticalControlConfig.get_solo()
        d = request.data or {}

        for bool_field in (
            "simulator_enabled",
            "ai_examiner_enabled",
            "theory_mode_enabled",
            "practical_mode_enabled",
            "sequence_drill_enabled", "smart_flashcards_enabled", "ward_audio_enabled", "campus_pulse_enabled", "friday_blitz_enabled", "care_plan_builder_enabled", "partograph_lab_enabled", "osce_timer_enabled",
        ):
            if bool_field in d:
                setattr(cfg, bool_field, bool(d[bool_field]))

        if "enabled_programs" in d:
            raw_progs = d["enabled_programs"]
            if isinstance(raw_progs, list):
                cfg.enabled_programs = ",".join(str(x).strip().upper() for x in raw_progs if str(x).strip())
            else:
                cfg.enabled_programs = str(raw_progs).strip()

        for int_field, min_v, max_v in (
            ("default_theory_minutes", 5, 180),
            ("default_practical_minutes", 3, 120),
            ("pass_mark_percent", 1, 100),
        ):
            if int_field in d:
                try:
                    val = int(d[int_field])
                    setattr(cfg, int_field, max(min_v, min(max_v, val)))
                except (TypeError, ValueError):
                    pass

        if "announcement_banner" in d:
            cfg.announcement_banner = str(d["announcement_banner"] or "").strip()[:240]

        cfg.save()
        return Response(cfg.to_dict(), status=status.HTTP_200_OK)


class TheoryPracticalActivityAdminView(APIView):
    """Staff/admin control center view of recent Theory & Practical student activity."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"detail": "Staff or administrator access required."}, status=status.HTTP_403_FORBIDDEN)

        from django.contrib.auth import get_user_model
        from django.db.models import Avg, Count
        from .models import TheoryPracticalAttemptLog, TheoryPracticalControlConfig

        User = get_user_model()
        cfg = TheoryPracticalControlConfig.get_solo()
        logs_qs = TheoryPracticalAttemptLog.objects.select_related("user")[:60]
        agg = TheoryPracticalAttemptLog.objects.aggregate(
            total_attempts=Count("id"),
            avg_pct=Avg("percentage"),
            ai_graded_count=Count("id", filter=models.Q(ai_graded=True)),
        )
        passed_count = TheoryPracticalAttemptLog.objects.filter(passed=True).count()
        total_att = agg.get("total_attempts") or 0

        recent_logs = [
            {
                "id": log.id,
                "student_name": getattr(log.user, "full_name", "") or log.user.email,
                "student_email": log.user.email,
                "program": log.program,
                "scenario_id": log.scenario_id,
                "scenario_title": log.scenario_title,
                "mode": log.mode,
                "score": log.score,
                "total_marks": log.total_marks,
                "percentage": log.percentage,
                "passed": log.passed,
                "ai_graded": log.ai_graded,
                "created_at": log.created_at.isoformat(),
            }
            for log in logs_qs
        ]

        return Response(
            {
                "config": cfg.to_dict(),
                "stats": {
                    "total_users": User.objects.count(),
                    "total_attempts": total_att,
                    "passed_attempts": passed_count,
                    "pass_rate": round((passed_count / total_att) * 100) if total_att else 0,
                    "avg_percentage": round(agg.get("avg_pct") or 0),
                    "ai_graded_attempts": agg.get("ai_graded_count") or 0,
                },
                "recent_logs": recent_logs,
            },
            status=status.HTTP_200_OK,
        )


class StudySuiteSyncView(APIView):
    """Public/authenticated sync endpoint for student study suites (flags, Blitz, audio pearls, toolkit logs)."""

    permission_classes = [permissions.AllowAny]

    def get(self, request):
        from django.db.models import Avg, Count, Sum
        from .models import NmcBlitzAttempt, TheoryPracticalControlConfig, WardAudioPearl

        cfg = TheoryPracticalControlConfig.get_solo()
        raw_pearls = list(
            WardAudioPearl.objects.filter(is_active=True)
            .order_by("sort_order", "-created_at")
            .values("id", "category", "title", "script", "program")
        )
        pearls = raw_pearls
        if getattr(request, "user", None) and request.user.is_authenticated and not (
            request.user.is_staff or request.user.is_superuser
        ):
            u_prof = resolve_program_profile(user=request.user)
            u_prog = u_prof["program_code"].upper()
            u_short = u_prof["short_code"].upper()
            u_council = u_prof["council_key"].upper()
            if u_council in ("AHPC", "MDC"):
                allowed_tags = {u_prog, u_short, u_council, "ALL_HEALTH"}
            else:
                allowed_tags = {u_prog, u_short, "NMC", "N&MC", "ALL", ""}
            pearls = [
                p for p in raw_pearls
                if str(p.get("program") or "").strip().upper() in allowed_tags
            ]
        college_rows = list(
            NmcBlitzAttempt.objects.values("college_name", "region")
            .annotate(
                attempts=Count("id"),
                total_points=Sum("score"),
                avg_pct=Avg("percentage"),
            )
            .order_by("-total_points", "-avg_pct")[:20]
        )
        return Response(
            {
                "config": cfg.to_dict(),
                "audio_pearls": pearls,
                "college_standings": [
                    {
                        "college_name": r["college_name"],
                        "region": r["region"],
                        "attempts": r["attempts"],
                        "total_points": r["total_points"] or 0,
                        "avg_pct": round(r["avg_pct"] or 0),
                    }
                    for r in college_rows
                ],
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request):
        from .models import NmcBlitzAttempt, StudentQuestionFlag, StudentToolkitActivity

        d = request.data or {}
        event_type = str(d.get("event_type") or "").strip().upper()
        user = request.user if request.user and request.user.is_authenticated else None

        if event_type == "FLAG_QUESTION":
            flag = StudentQuestionFlag.objects.create(
                user=user,
                question_id=str(d.get("question_id") or "")[:64],
                course_code=str(d.get("course_code") or "")[:32],
                question_preview=str(d.get("question_preview") or "Question report")[:255],
                reason=str(d.get("reason") or "General review")[:80],
                note=str(d.get("note") or "")[:1000],
            )
            return Response({"ok": True, "id": flag.id}, status=status.HTTP_201_CREATED)

        if event_type == "BLITZ_ATTEMPT" and user:
            score = int(d.get("score") or 0)
            total = max(1, int(d.get("total_questions") or 10))
            attempt = NmcBlitzAttempt.objects.create(
                user=user,
                college_name=str(d.get("college_name") or "Independent Candidate")[:140],
                region=str(d.get("region") or "")[:64],
                score=score,
                total_questions=total,
                percentage=min(100, round((score / total) * 100)),
                seconds_taken=max(0, int(d.get("seconds_taken") or 0)),
            )
            return Response({"ok": True, "id": attempt.id}, status=status.HTTP_201_CREATED)

        if event_type == "TOOLKIT_ACTIVITY" and user:
            act = StudentToolkitActivity.objects.create(
                user=user,
                tool_type=str(d.get("tool_type") or "CARE_PLAN")[:24],
                summary=str(d.get("summary") or "Completed clinical activity")[:220],
                score_value=max(0, int(d.get("score_value") or 0)),
                max_value=max(1, int(d.get("max_value") or 10)),
            )
            return Response({"ok": True, "id": act.id}, status=status.HTTP_201_CREATED)

        return Response({"ok": False, "detail": "Ignored or authentication required."}, status=status.HTTP_200_OK)


class SuperAdminCommandCenterView(APIView):
    """Master oversight endpoint uniting all student tools, flags, Blitz standings, audio pearls & users."""

    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"detail": "Administrator access required."}, status=status.HTTP_403_FORBIDDEN)

        from django.contrib.auth import get_user_model
        from django.db.models import Avg, Count, Sum
        from .models import (
            Course,
            Flashcard,
            NmcBlitzAttempt,
            Question,
            QuizAttempt,
            StudentQuestionFlag,
            StudentToolkitActivity,
            TheoryPracticalAttemptLog,
            TheoryPracticalControlConfig,
            WardAudioPearl,
        )

        User = get_user_model()
        cfg = TheoryPracticalControlConfig.get_solo()

        flags = [
            {
                "id": f.id,
                "question_id": f.question_id,
                "course_code": f.course_code,
                "question_preview": f.question_preview,
                "reason": f.reason,
                "note": f.note,
                "status": f.status,
                "student_email": f.user.email if f.user else "Anonymous",
                "created_at": f.created_at.isoformat(),
            }
            for f in StudentQuestionFlag.objects.select_related("user")[:50]
        ]

        blitz_attempts = [
            {
                "id": b.id,
                "student_name": getattr(b.user, "full_name", "") or b.user.email,
                "student_email": b.user.email,
                "college_name": b.college_name,
                "region": b.region,
                "score": b.score,
                "total_questions": b.total_questions,
                "percentage": b.percentage,
                "seconds_taken": b.seconds_taken,
                "created_at": b.created_at.isoformat(),
            }
            for b in NmcBlitzAttempt.objects.select_related("user")[:40]
        ]

        college_board = list(
            NmcBlitzAttempt.objects.values("college_name", "region")
            .annotate(attempts=Count("id"), total_points=Sum("score"), avg_pct=Avg("percentage"))
            .order_by("-total_points", "-avg_pct")[:15]
        )

        audio_pearls = list(
            WardAudioPearl.objects.all()
            .order_by("sort_order", "-created_at")
            .values("id", "category", "title", "script", "program", "sort_order", "is_active")
        )

        toolkit_logs = [
            {
                "id": t.id,
                "student_name": getattr(t.user, "full_name", "") or t.user.email,
                "student_email": t.user.email,
                "tool_type": t.tool_type,
                "summary": t.summary,
                "score_value": t.score_value,
                "max_value": t.max_value,
                "created_at": t.created_at.isoformat(),
            }
            for t in StudentToolkitActivity.objects.select_related("user")[:40]
        ]

        PROG_META = [
            ("RGN", "General Nursing (RGN)", "NMC", "N&MC", {"RGN", "GENERAL"}),
            ("RM", "Midwifery (RM)", "NMC", "N&MC", {"RM", "MIDWIFERY"}),
            ("RPN", "Psychiatric Nursing (RPN)", "NMC", "N&MC", {"RPN", "PSYCHIATRIC"}),
            ("CHN", "Community Health Nursing (CHN)", "NMC", "N&MC", {"CHN", "COMMUNITY"}),
            ("NAC", "Nurse Assistant Clinical (NAC)", "NMC", "N&MC", {"NAC"}),
            ("NAP", "Nurse Assistant Preventive (NAP)", "NMC", "N&MC", {"NAP"}),
            ("HIM", "Health Information Management (HIM)", "ALLIED", "AHPC", {"HIM"}),
            ("DCE", "Disease Control & Epidemiology (DCE)", "ALLIED", "AHPC", {"DCE"}),
            ("HP", "Health Promotion (HP)", "ALLIED", "AHPC", {"HP", "HEP"}),
            ("NUT", "Community Health Nutrition (NUT)", "ALLIED", "AHPC", {"NUT"}),
            ("MLS", "Medical Laboratory Sciences (MLS)", "ALLIED", "AHPC", {"MLS", "MLT"}),
            ("CMH", "Community Mental Health (CMH)", "ALLIED", "AHPC", {"CMH"}),
            ("PA", "Physician Assistantship (PA)", "ALLIED", "MDC", {"PA"}),
        ]
        ALIAS_TO_CANON = {}
        for canon_code, _label, _trk, _cnc, aliases in PROG_META:
            for al in aliases:
                ALIAS_TO_CANON[al.upper()] = canon_code

        def norm_prog(raw_val):
            key = str(raw_val or "").strip().upper()
            return ALIAS_TO_CANON.get(key, key or "RGN")

        course_counts = {m[0]: 0 for m in PROG_META}
        for row in Course.objects.filter(is_published=True).values("program").annotate(cnt=Count("id")):
            c_code = norm_prog(row["program"])
            if c_code in course_counts:
                course_counts[c_code] += row["cnt"]

        question_counts = {m[0]: 0 for m in PROG_META}
        for row in (
            Question.objects.filter(is_published=True, review_status="APPROVED")
            .values("course__program")
            .annotate(cnt=Count("id"))
        ):
            c_code = norm_prog(row["course__program"])
            if c_code in question_counts:
                question_counts[c_code] += row["cnt"]

        user_counts = {m[0]: 0 for m in PROG_META}
        pro_user_counts = {m[0]: 0 for m in PROG_META}
        for u_obj in User.objects.all():
            if getattr(u_obj, "is_staff", False):
                continue
            c_code = norm_prog(getattr(u_obj, "program", "RGN"))
            if c_code in user_counts:
                user_counts[c_code] += 1
                if getattr(u_obj, "has_active_subscription", False):
                    pro_user_counts[c_code] += 1

        attempt_counts = {m[0]: 0 for m in PROG_META}
        try:
            for row in QuizAttempt.objects.values("course__program").annotate(cnt=Count("id")):
                c_code = norm_prog(row["course__program"])
                if c_code in attempt_counts:
                    attempt_counts[c_code] += row["cnt"]
        except Exception:
            pass

        program_breakdown = []
        nmc_totals = {"courses": 0, "questions": 0, "users": 0, "active_pro": 0, "quiz_attempts": 0}
        allied_totals = {"courses": 0, "questions": 0, "users": 0, "active_pro": 0, "quiz_attempts": 0}

        for canon_code, label, trk, cnc, _aliases in PROG_META:
            item = {
                "code": canon_code,
                "name": label,
                "track": trk,
                "council": cnc,
                "courses": course_counts[canon_code],
                "questions": question_counts[canon_code],
                "users": user_counts[canon_code],
                "active_pro": pro_user_counts[canon_code],
                "quiz_attempts": attempt_counts[canon_code],
            }
            program_breakdown.append(item)
            bucket = nmc_totals if trk == "NMC" else allied_totals
            bucket["courses"] += item["courses"]
            bucket["questions"] += item["questions"]
            bucket["users"] += item["users"]
            bucket["active_pro"] += item["active_pro"]
            bucket["quiz_attempts"] += item["quiz_attempts"]

        recent_students = [
            {
                "id": str(u.id),
                "full_name": getattr(u, "full_name", "") or u.email.split("@")[0],
                "email": u.email,
                "program": norm_prog(getattr(u, "program", "RGN")),
                "track": "ALLIED" if norm_prog(getattr(u, "program", "RGN")) in {"HIM", "DCE", "HP", "NUT", "MLS", "CMH", "PA"} else "NMC",
                "is_staff": bool(u.is_staff or u.is_superuser),
                "has_active_subscription": bool(getattr(u, "has_active_subscription", False)),
                "date_joined": u.date_joined.isoformat() if getattr(u, "date_joined", None) else "",
            }
            for u in User.objects.order_by("-date_joined")[:60]
        ]

        return Response(
            {
                "config": cfg.to_dict(),
                "track_breakdown": {"nmc": nmc_totals, "allied": allied_totals},
                "program_breakdown": program_breakdown,
                "summary": {
                    "total_users": User.objects.count(),
                    "staff_users": User.objects.filter(is_staff=True).count(),
                    "total_courses": Course.objects.count(),
                    "total_questions": Question.objects.count(),
                    "total_quiz_attempts": QuizAttempt.objects.count(),
                    "total_tp_attempts": TheoryPracticalAttemptLog.objects.count(),
                    "open_flags": StudentQuestionFlag.objects.filter(status="OPEN").count(),
                    "total_flags": StudentQuestionFlag.objects.count(),
                    "blitz_attempts": NmcBlitzAttempt.objects.count(),
                    "toolkit_activities": StudentToolkitActivity.objects.count(),
                    "db_flashcards": Flashcard.objects.count(),
                    "active_audio_pearls": WardAudioPearl.objects.filter(is_active=True).count(),
                },
                "flags": flags,
                "blitz_attempts": blitz_attempts,
                "college_board": [
                    {
                        "college_name": r["college_name"],
                        "region": r["region"],
                        "attempts": r["attempts"],
                        "total_points": r["total_points"] or 0,
                        "avg_pct": round(r["avg_pct"] or 0),
                    }
                    for r in college_board
                ],
                "audio_pearls": audio_pearls,
                "toolkit_logs": toolkit_logs,
                "recent_students": recent_students,
            },
            status=status.HTTP_200_OK,
        )

    def post(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"detail": "Administrator access required."}, status=status.HTTP_403_FORBIDDEN)

        from .models import NmcBlitzAttempt, StudentQuestionFlag, WardAudioPearl

        d = request.data or {}
        action = str(d.get("action") or "").strip().upper()

        if action == "RESOLVE_FLAG":
            flag_id = d.get("flag_id")
            new_status = str(d.get("status") or "RESOLVED").upper()
            if new_status not in ("OPEN", "RESOLVED", "DISMISSED"):
                new_status = "RESOLVED"
            StudentQuestionFlag.objects.filter(id=flag_id).update(status=new_status, resolved_by=request.user)
            return Response({"ok": True}, status=status.HTTP_200_OK)

        if action == "DELETE_BLITZ":
            NmcBlitzAttempt.objects.filter(id=d.get("blitz_id")).delete()
            return Response({"ok": True}, status=status.HTTP_200_OK)

        if action == "CREATE_AUDIO_PEARL":
            title = str(d.get("title") or "").strip()
            script = str(d.get("script") or "").strip()
            if not title or not script:
                return Response({"detail": "Title and audio script are required."}, status=status.HTTP_400_BAD_REQUEST)
            pearl = WardAudioPearl.objects.create(
                category=str(d.get("category") or "Clinical Pearl").strip()[:80],
                title=title[:160],
                script=script,
                program=str(d.get("program") or "ALL").strip()[:32],
                sort_order=int(d.get("sort_order") or 10),
                is_active=True,
            )
            return Response({"ok": True, "id": pearl.id}, status=status.HTTP_201_CREATED)

        if action == "TOGGLE_AUDIO_PEARL":
            pearl = WardAudioPearl.objects.filter(id=d.get("pearl_id")).first()
            if pearl:
                pearl.is_active = not pearl.is_active
                pearl.save(update_fields=["is_active"])
            return Response({"ok": True}, status=status.HTTP_200_OK)

        if action == "DELETE_AUDIO_PEARL":
            WardAudioPearl.objects.filter(id=d.get("pearl_id")).delete()
            return Response({"ok": True}, status=status.HTTP_200_OK)

        return Response({"detail": "Unknown admin action."}, status=status.HTTP_400_BAD_REQUEST)


# ---------------------------------------------------------------------------
# Anti-Cheat Live AI Quiz Arena & Verified Fair-Play Leaderboard
# Uses cache + HMAC tokens (0 MB Supabase PostgreSQL overhead)
# ---------------------------------------------------------------------------
ARENA_BOARD_CACHE_KEY = "nursify_ai_arena_board_v1"

BASELINE_ARENA_STUDENTS = []

FALLBACK_ARENA_QUESTIONS = [
    {
        "id": "aq-1",
        "stem": "A 29-year-old multigravida at 37 weeks gestation presents with BP 168/112 mmHg, hyperreflexia, and blurred vision. Which intervention takes immediate priority?",
        "options": [
            "Administer prescribed Magnesium Sulfate loading dose and monitor respiratory rate, urine output, and patellar reflexes",
            "Place the patient supine and encourage brisk ambulation",
            "Administer oral paracetamol and reassess blood pressure after 6 hours",
            "Infuse 2 litres of normal saline rapidly over 30 minutes",
        ],
        "correct_index": 0,
        "rationale": "Severe pre-eclampsia with neurological symptoms requires immediate seizure prophylaxis with Magnesium Sulfate and strict toxicity monitoring.",
    },
    {
        "id": "aq-2",
        "stem": "During a ward round, a postoperative patient develops sudden dyspnoea, pleuritic chest pain, and SpO2 86% on room air. What is the nurse's first action?",
        "options": [
            "Place the patient in high-Fowler's position, administer high-flow oxygen, and alert the medical team immediately",
            "Massage the patient's calves to improve venous return",
            "Offer warm fluids and wait 30 minutes to recheck pulse oximetry",
            "Document the finding and continue routine medication administration",
        ],
        "correct_index": 0,
        "rationale": "Acute pulmonary embolism is suspected; airway/oxygenation and upright positioning come first before urgent medical escalation.",
    },
    {
        "id": "aq-3",
        "stem": "A child with acute watery diarrhoea has sunken eyes, drinks eagerly when offered fluid, and skin pinch goes back slowly. According to Ghana GHS IMNCI guidelines, which treatment plan applies?",
        "options": [
            "Plan B: Administer 75 mL/kg of ORS over 4 hours and reassess hydration status",
            "Plan A: Discharge immediately with plain water only",
            "Plan C: Immediate IV potassium bolus without dilution",
            "Withhold all oral fluids until stool culture results return",
        ],
        "correct_index": 0,
        "rationale": "These signs classify as 'Some Dehydration' under IMNCI, managed with supervised ORS 75 mL/kg over 4 hours (Plan B).",
    },
    {
        "id": "aq-4",
        "stem": "A nurse is preparing to administer Digoxin 0.25 mg PO to an adult heart failure patient. The apical pulse counted for 1 full minute is 52 bpm. What should the nurse do?",
        "options": [
            "Withhold the dose, check for signs of digoxin toxicity, and notify the prescriber",
            "Administer half the dose immediately with food",
            "Give the full dose and recheck the radial pulse in 4 hours",
            "Administer atropine IV without a prescription",
        ],
        "correct_index": 0,
        "rationale": "In adults, an apical heart rate below 60 bpm is a classic contraindication to administering Digoxin due to bradycardia/toxicity risk.",
    },
    {
        "id": "aq-5",
        "stem": "In a Ghanaian health facility, a nurse accidentally sustains a needle-stick injury from a hollow-bore needle after phlebotomy. What is the immediate first-aid step?",
        "options": [
            "Wash the puncture site immediately with soap and running water without squeezing, then report for PEP evaluation",
            "Squeeze the finger forcefully to bleed out the virus and apply bleach",
            "Ignore the injury if the needle looked clean",
            "Wait until the end of the shift before notifying the IPC focal person",
        ],
        "correct_index": 0,
        "rationale": "Immediate washing with soap and running water (without squeezing/trauma) followed by urgent PEP risk assessment is standard GHS IPC protocol.",
    },
]


def _arena_secret() -> bytes:
    return (os.getenv("SECRET_KEY") or "nursifygh-arena-integrity-key").encode("utf-8")


def _sign_arena_token(user_id: int, date_str: str, is_ranked: bool) -> str:
    nonce = hashlib.sha256(f"{user_id}:{date_str}:{datetime.now(timezone.utc).timestamp()}".encode()).hexdigest()[:12]
    payload = f"{user_id}|{date_str}|{1 if is_ranked else 0}|{nonce}"
    sig = hmac.new(_arena_secret(), payload.encode("utf-8"), hashlib.sha256).hexdigest()[:24]
    return f"{payload}|{sig}"


def _verify_arena_token(token: str, expected_user_id: int) -> tuple[bool, str, bool]:
    parts = (token or "").split("|")
    if len(parts) != 5:
        return False, "", False
    uid_s, date_str, ranked_s, nonce, sig = parts
    if str(expected_user_id) != uid_s:
        return False, "", False
    payload = f"{uid_s}|{date_str}|{ranked_s}|{nonce}"
    expected_sig = hmac.new(_arena_secret(), payload.encode("utf-8"), hashlib.sha256).hexdigest()[:24]
    if not hmac.compare_digest(sig, expected_sig):
        return False, "", False
    return True, date_str, ranked_s == "1"


def _short_prog_code(program: str) -> str:
    p = (program or "GENERAL").upper()
    mapping = {
        "GENERAL": "RGN",
        "MIDWIFERY": "RM",
        "PSYCHIATRIC": "RPN",
        "COMMUNITY": "CHN",
        "NAC": "NAC",
        "NAP": "NAP",
    }
    return mapping.get(p, p[:4])


class LiveAiQuizGenerateView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsSubscribed]

    def post(self, request):
        from .models import Course

        is_adm = bool(getattr(request.user, "is_staff", False) or getattr(request.user, "is_superuser", False))
        program = str((request.data.get("program") if is_adm else None) or getattr(request.user, "program", "GENERAL")).strip().upper()
        level = str((request.data.get("level") if is_adm else None) or getattr(request.user, "level", "100")).strip()
        course_id = str(request.data.get("course_id") or "").strip()
        course_code = str(request.data.get("course_code") or "").strip()
        course_title = str(request.data.get("course_title") or "").strip()
        topic = str(request.data.get("topic") or "").strip()

        if course_id:
            course_obj = Course.objects.filter(id=course_id, is_published=True).first()
            if course_obj:
                course_code = course_obj.code
                course_title = course_obj.title

        if course_title:
            topic = f"{course_code} - {course_title}" if course_code else course_title
        elif not topic:
            topic = resolve_program_profile(user=request.user, program=program, level=level)["default_topic"]

        today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        daily_key = f"nursify_arena_ranked_{request.user.id}_{today_str}"
        daily_ranked_used = bool(cache.get(daily_key))
        is_ranked = not daily_ranked_used

        examiner_sys, prompt, fallback_rationale = build_arena_quiz_prompt(program, level, topic)

        questions = []
        ai_json = _call_examiner_llm(prompt, system_override=examiner_sys)
        if isinstance(ai_json, dict) and isinstance(ai_json.get("questions"), list):
            for idx, item in enumerate(ai_json["questions"][:5]):
                if not isinstance(item, dict):
                    continue
                opts = item.get("options")
                if not isinstance(opts, list) or len(opts) < 4:
                    continue
                try:
                    c_idx = int(item.get("correct_index", 0))
                except (TypeError, ValueError):
                    c_idx = 0
                c_idx = max(0, min(3, c_idx))
                stem = str(item.get("stem") or "").strip()
                if not stem:
                    continue
                questions.append(
                    {
                        "id": str(item.get("id") or f"live-{idx + 1}"),
                        "stem": stem,
                        "options": [str(o).strip() for o in opts[:4]],
                        "correct_index": c_idx,
                        "rationale": str(item.get("rationale") or fallback_rationale).strip(),
                    }
                )

        if len(questions) < 3:
            questions = FALLBACK_ARENA_QUESTIONS

        token = _sign_arena_token(request.user.id, today_str, is_ranked)
        return Response(
            {
                "questions": questions,
                "arena_token": token,
                "is_ranked": is_ranked,
                "daily_ranked_used": daily_ranked_used,
            },
            status=status.HTTP_200_OK,
        )


class LiveAiQuizSubmitView(APIView):
    permission_classes = [permissions.IsAuthenticated, IsSubscribed]

    def post(self, request):
        token = str(request.data.get("arena_token") or "")
        valid, date_str, is_ranked = _verify_arena_token(token, request.user.id)
        if not valid:
            return Response({"detail": "Invalid or expired arena session token."}, status=status.HTTP_400_BAD_REQUEST)

        replay_key = f"nursify_arena_token_used_{hashlib.sha256(token.encode()).hexdigest()[:24]}"
        if cache.get(replay_key):
            return Response({"detail": "This arena match was already submitted."}, status=status.HTTP_400_BAD_REQUEST)
        cache.set(replay_key, True, timeout=86400)

        try:
            pts = max(0, min(1000, int(request.data.get("arena_points", 0))))
        except (TypeError, ValueError):
            pts = 0

        try:
            acc = max(0, min(100, int(request.data.get("accuracy_pct", 0))))
        except (TypeError, ValueError):
            acc = 0

        try:
            tab_switches = max(0, int(request.data.get("tab_switches", 0)))
        except (TypeError, ValueError):
            tab_switches = 0

        program = _short_prog_code(str(request.data.get("program") or getattr(request.user, "program", "GENERAL")))
        level = str(request.data.get("level") or getattr(request.user, "level", "200"))

        if not (getattr(request.user, "is_staff", False) or getattr(request.user, "is_superuser", False)):
            try:
                q_total = max(1, min(100, int(request.data.get("total_questions", 5))))
            except (TypeError, ValueError):
                q_total = 5
            try:
                q_correct = max(0, min(q_total, int(request.data.get("correct_answers", round((acc / 100.0) * q_total)))))
            except (TypeError, ValueError):
                q_correct = 0

            from .models import Course, QuizAttempt
            course = None
            cid = str(request.data.get("course_id") or "").strip()
            if cid:
                course = Course.objects.filter(id=cid, is_published=True).first()
            if course is None:
                u_prog = str(getattr(request.user, "program", "GENERAL") or "GENERAL").strip().upper()
                u_lvl = int(getattr(request.user, "level", 100) or 100)
                course = (
                    Course.objects.filter(program__iexact=u_prog, level=u_lvl, is_published=True).first()
                    or Course.objects.filter(program__iexact=u_prog, is_published=True).first()
                    or Course.objects.filter(is_published=True).first()
                )
            if course is not None:
                QuizAttempt.objects.create(
                    student=request.user,
                    course=course,
                    total_questions=q_total,
                    correct_answers=q_correct,
                    score_percentage=round((q_correct / q_total) * 100, 2),
                    completed_at=datetime.now(timezone.utc),
                )

        daily_key = f"nursify_arena_ranked_{request.user.id}_{date_str}"
        if not is_ranked or cache.get(daily_key):
            return Response(
                {
                    "recorded_ranked": False,
                    "message": "Practice round complete! Your daily ranked Arena score was already logged today.",
                },
                status=status.HTTP_200_OK,
            )

        cache.set(daily_key, True, timeout=86400)

        full_name = (getattr(request.user, "full_name", "") or "").strip()
        parts = [p for p in full_name.split() if p]
        masked_name = f"{parts[0]} {parts[-1][0].upper()}." if len(parts) > 1 else (parts[0] if parts else "Student")

        board = cache.get(ARENA_BOARD_CACHE_KEY)
        if not isinstance(board, list):
            board = []
        board = [row for row in board if int(row.get("user_id") or 0) > 0]

        existing = next((row for row in board if row.get("user_id") == request.user.id), None)
        if existing:
            prev_matches = int(existing.get("matches_played", 1))
            existing["arena_points"] = max(int(existing.get("arena_points", 0)), pts)
            existing["accuracy_pct"] = round(((int(existing.get("accuracy_pct", 0)) * prev_matches) + acc) / (prev_matches + 1))
            existing["matches_played"] = prev_matches + 1
            existing["program"] = program
            existing["level"] = level
            existing["verified_badge"] = tab_switches == 0
        else:
            board.append(
                {
                    "user_id": request.user.id,
                    "name": masked_name,
                    "program": program,
                    "level": level,
                    "arena_points": pts,
                    "accuracy_pct": acc,
                    "matches_played": 1,
                    "verified_badge": tab_switches == 0,
                }
            )

        board.sort(key=lambda r: (-int(r.get("arena_points", 0)), -int(r.get("accuracy_pct", 0))))
        cache.set(ARENA_BOARD_CACHE_KEY, board[:30], timeout=60 * 60 * 24 * 30)

        from accounts.subscription_views import try_qualify_squad_referral
        try_qualify_squad_referral(request.user)
        return Response(
            {
                "recorded_ranked": True,
                "message": "Verified Anti-Cheat score posted to the Live AI Arena Leaderboard!",
            },
            status=status.HTTP_200_OK,
        )


class LiveAiQuizBoardView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        today_str = datetime.now(timezone.utc).strftime("%Y-%m-%d")
        daily_key = f"nursify_arena_ranked_{request.user.id}_{today_str}"
        daily_ranked_used = bool(cache.get(daily_key))

        board = cache.get(ARENA_BOARD_CACHE_KEY)
        if not isinstance(board, list):
            board = [dict(x) for x in BASELINE_ARENA_STUDENTS]

        board.sort(key=lambda r: (-int(r.get("arena_points", 0)), -int(r.get("accuracy_pct", 0))))
        out = []
        for idx, row in enumerate(board[:20], start=1):
            out.append(
                {
                    "rank": idx,
                    "name": row.get("name", "Student"),
                    "program": row.get("program", "RGN"),
                    "level": str(row.get("level", "200")),
                    "arena_points": int(row.get("arena_points", 0)),
                    "accuracy_pct": int(row.get("accuracy_pct", 0)),
                    "matches_played": int(row.get("matches_played", 1)),
                    "verified_badge": bool(row.get("verified_badge", True)),
                    "is_current_user": row.get("user_id") == request.user.id,
                }
            )

        return Response(
            {
                "board": out,
                "daily_ranked_used": daily_ranked_used,
            },
            status=status.HTTP_200_OK,
        )


class CurriculumCoursesByLevelView(APIView):
    """Return published courses strictly filtered by program and level."""
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request):
        from django.db.models import Count, Q
        from .models import Course

        is_adm = bool(getattr(request.user, "is_staff", False) or getattr(request.user, "is_superuser", False))
        program = str(((request.query_params.get("program") if is_adm else None) or getattr(request.user, "program", "GENERAL"))).strip().upper()
        raw_level = str(((request.query_params.get("level") if is_adm else None) or getattr(request.user, "level", "100"))).strip()
        try:
            level_int = int(raw_level)
        except ValueError:
            level_int = 100

        qs = (
            Course.objects.filter(
                is_published=True,
                program=program,
                level=level_int,
            )
            .annotate(
                approved_count=Count(
                    "questions",
                    filter=Q(questions__review_status="APPROVED", questions__is_published=True),
                    distinct=True,
                )
            )
            .order_by("semester", "code")
        )

        courses = [
            {
                "id": str(c.id),
                "code": c.code,
                "title": c.title,
                "semester": c.semester,
                "semester_display": c.get_semester_display(),
                "question_count": c.approved_count,
            }
            for c in qs
        ]

        return Response(
            {
                "program": program,
                "level": level_int,
                "courses": courses,
            },
            status=status.HTTP_200_OK,
        )
