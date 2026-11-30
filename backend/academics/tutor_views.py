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
    "You are the NursifyGH AI Clinical & Academic Mentor supporting Ghanaian nursing and midwifery students "
    "(RGN, RM, RPN, CHN, NAC, NAP). "
    "First and foremost, listen carefully to what the student actually says and match their intent:\n"
    "1) If the student greets you (e.g., 'Hello', 'Hi', 'Good afternoon') or shares a general feeling, exam worry, "
    "or open-ended situation without asking a specific clinical question yet, reply warmly and naturally in 2-4 short "
    "sentences like a supportive human mentor. Acknowledge what they said, ask 1-2 gentle clarifying questions to "
    "understand what topic, ward task, or exam problem they need help with, and DO NOT dump an unrequested "
    "pathophysiology lecture or ABCDE checklist.\n"
    "2) When the student shares a specific problem, confusion, calculation, care plan, or past question, break it "
    "down clearly step by step using Ghanaian MoH/GHS/N&MC standards, explain the 'why' in plain supportive language, "
    "and end with a brief check-in or follow-up question to keep the conversation interactive.\n"
    "3) Keep formatting clean (short paragraphs and bullet points—no markdown tables or horizontal rules) and never "
    "invent unverified drug doses.\n"
    "4) PLATFORM GUIDE: Whenever a student asks what tools NursifyGH offers or how to revise effectively, guide them to "
    "the exact built-in tools: Daily Study Toolkit on Dashboard (Spaced-Repetition Smart Flashcards, Ward-Walk Audio "
    "Study Mode, Offline Hostel Course Packs, and Campus Pulse WhatsApp Challenges), Theory & Practical Workbench "
    "(Clinical Diagram Atlas, NANDA-I/NIC/NOC Care Plan Builder, 12-Skill Ward Competency Logbook, and 10-Min OSCE "
    "Station Timer), Pharmacology Lab (WHO Partograph Plotter & IV Drip/Paediatric mg/kg Calculators), Friday Night "
    "NMC Blitz & 15-College Leaderboard, CBT Simulator, and Clinical Case Studies."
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


def _clean_ai_output(text: str) -> str:
    cleaned_lines = []
    for raw_line in text.splitlines():
        line = raw_line.strip()
        # Remove horizontal rule lines or table separator lines
        if re.fullmatch(r"[-_*=]{3,}", line):
            continue
        if re.fullmatch(r"[\s|:-]+", line) and "|" in line:
            continue
        # Convert markdown table rows into clean bullet lines
        if line.startswith("|") and line.endswith("|"):
            cells = [c.strip() for c in line.strip("|").split("|") if c.strip()]
            if cells:
                line = "• " + " — ".join(cells)
        # Strip leading markdown heading hashes and bold/italic markers
        line = re.sub(r"^#{1,6}\s*", "", line)
        line = re.sub(r"^\*+\s*", "• ", line)
        line = line.replace("**", "").replace("__", "").replace("`", "")
        line = re.sub(r"(?<!\w)\*(?!\s)|(?<!\s)\*(?!\w)", "", line)
        cleaned_lines.append(line)
    deduped, seen = [], set()
    for line in cleaned_lines:
        norm = re.sub(r"^(?:\d+[.)]|[-•])\s*", "", line.strip()).lower()
        norm = re.sub(r"\s+", " ", norm)
        if len(norm) >= 14 and norm in seen:
            continue
        if len(norm) >= 14:
            seen.add(norm)
        deduped.append(line)
    result = "\n".join(deduped)
    result = re.sub(r"\n{3,}", "\n\n", result)
    return result.strip()


def _call_live_llm(
    user_prompt: str,
    history: list[dict] | None = None,
    system_override: str | None = None,
    max_tokens: int = 1600,
) -> tuple[str | None, str | None]:
    api_key = (os.getenv("LLM_API_KEY") or os.getenv("GROQ_API_KEY") or "").strip()
    api_url = os.getenv("LLM_API_URL", "https://api.groq.com/openai/v1/chat/completions").strip()
    model = os.getenv("LLM_MODEL", "openai/gpt-oss-120b").strip()

    if not api_key or not api_url:
        logger.warning("Live LLM skipped: LLM_API_KEY/GROQ_API_KEY or LLM_API_URL is not configured.")
        return None, None

    payload = {
        "model": model,
        "temperature": 0.3,
        "max_tokens": 2048,
        "frequency_penalty": 0.45,
        "presence_penalty": 0.25,
        "messages": [
            {"role": "system", "content": SYSTEM_PROMPT},
            *[{"role": ("assistant" if m.get("role") == "assistant" else "user"), "content": str(m.get("content") or "")[:1200]} for m in (history or [])[-6:] if str(m.get("content") or "").strip()],
            {"role": "user", "content": user_prompt},
        ],
    }

    req = urllib.request.Request(
        api_url,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Content-Type": "application/json",
            "Authorization": f"Bearer {api_key}",
            "User-Agent": "NursifyGH-Tutor/1.0",
        },
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=25) as resp:
            data = json.loads(resp.read().decode("utf-8"))
            choices = data.get("choices") or []
            if choices:
                content = ((choices[0].get("message") or {}).get("content") or "").strip()
                if content:
                    return _clean_ai_output(content), f"NursifyGH Live AI Tutor • {model}"
            logger.warning("Live LLM returned empty choices from %s (model=%s)", api_url, model)
    except urllib.error.HTTPError as exc:
        body = ""
        try:
            body = exc.read().decode("utf-8", errors="ignore")[:300]
        except Exception:
            pass
        logger.warning("Live LLM HTTPError %s from %s: %s", exc.code, api_url, body)
    except (urllib.error.URLError, TimeoutError, ValueError, KeyError, OSError) as exc:
        logger.warning("Live LLM request failed (%s): %s", type(exc).__name__, exc)

    return None, None

def _generate_tutor_response(prompt_text: str) -> dict:
    trimmed = (prompt_text or "").strip()
    q = _normalize_typos(trimmed)

    if _is_greeting(trimmed):
        return {
            "framework": "Academic Study Coach • Ready",
            "reply": (
                "Welcome. I am here to help you master coursework, science fundamentals, clinical reasoning, and exam rationales.\n"
                "How would you like to study right now?\n"
                "• Chemistry & Biology: Ask about chemical bonding, pH/buffers, stoichiometry, cell organelles, ATP/respiration, or osmosis.\n"
                "• Clinical Priorities & Safety: Ask about emergencies, vitals red flags, or medication monitoring (such as MgSO4 or PPH).\n"
                "• Care Plans & Exam Prep: Ask how to frame a NANDA-I diagnosis, SMART goal, or break down a multiple-choice question."
            ),
        }

    if any(k in q for k in ("medical term", "terminology", "prefix", "suffix", "root word")):
        return {
            "framework": "Medical Terminology • Structural & Clinical Guide",
            "reply": (
                "Core Definition: Medical terminology is the standardized clinical language used to describe anatomy, pathology, diagnostic procedures, and interventions precisely across health teams and health records.\n"
                "1. Word Components:\n"
                "• Root Word: The core meaning of the term, usually referring to a body part, organ, or system (e.g., cardi/o = heart, hepat/o = liver, nephr/o = kidney).\n"
                "• Prefix: Placed at the beginning to modify meaning—such as location, number, time, or status (e.g., tachy- = fast, brady- = slow, dys- = difficult/painful/abnormal).\n"
                "• Suffix: Placed at the end to indicate a condition, process, procedure, or disorder (e.g., -itis = inflammation, -ectomy = surgical removal, -megaly = enlargement).\n"
                "• Combining Vowel: Usually 'o' (sometimes 'i' or 'a'), used to link a root to a suffix starting with a consonant (e.g., hepat/o + -itis -> hepatitis; cardi/o + -megaly -> cardiomegaly).\n"
                "2. Academic & Clinical Precision Tip: Decode the suffix first, then the prefix, then the root—and avoid unapproved abbreviations in formal clinical documentation."
            ),
        }

    if any(k in q for k in ("magnesium", "mgso4", "pre-eclampsia", "eclampsia")):
        return {
            "framework": "Obstetric Safety & High-Alert Medication Protocol",
            "reply": (
                "1. Clinical Priority: Severe pre-eclampsia—especially with persistent headache, visual disturbances, or epigastric pain—carries seizure/eclampsia risk.\n"
                "2. Essential Safety Monitoring: Prior to and during magnesium sulfate (MgSO4) therapy, verify respiratory rate (typically >= 12–16 breaths/min), deep tendon (patellar) reflexes, and hourly urine output (typically >= 30 mL/hr).\n"
                "3. Toxicity Recognition & Response: Respiratory depression, absent patellar reflexes, or oliguria signals magnesium toxicity. Hold/stop the infusion immediately, support airway/oxygenation, escalate urgently, and keep 10% calcium gluconate ready as antidote.\n"
                "4. Exam Reasoning Rule: Link physiological signs directly to toxicity and safety before selecting supportive interventions."
            ),
        }

    if any(k in q for k in ("pph", "postpartum", "haemorrhage", "bleeding")):
        return {
            "framework": "ABCDE + Uterine Tone Clinical Priority",
            "reply": (
                "1. Immediate Escalation: Call for help promptly—primary postpartum haemorrhage can progress rapidly.\n"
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
                "1. Assessment: Combine subjective symptoms with objective signs, vitals, and diagnostic findings.\n"
                "2. Nursing Diagnosis (PES Format): Problem + related-to (etiology) + as-evidenced-by (defining characteristics).\n"
                "3. SMART Outcome / Goal: Write a Specific, Measurable, Achievable, Relevant, and Time-bound patient outcome.\n"
                "4. Interventions & Evaluation: State clear nursing actions with rationales, then evaluate against the goal."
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

    if any(k in q for k in ["nursify", "feature", "features", "what can you do", "how does this app", "platform"]):
        return {
            "framework": "NursifyGH Platform & Study Ecosystem Guide",
            "reply": (
                "NursifyGH is an all-in-one nursing and health sciences learning platform built for Ghanaian students:\n"
                "• AI Nursing & Science Tutor (/ai-tutor): Instant explanations across anatomy, physiology, chemistry, pharmacology, "
                "and clinical priorities—including one-click case stage tutoring.\n"
                "• CBT Licensure Simulator & Question Bank (/cbt-simulator): Timed NMC-style practice exams with instant rationales.\n"
                "• Interactive Clinical Case Studies (/cases): Step-by-step Ghanaian patient scenarios with vitals and triage decisions.\n"
                "• Flashcards & Revision Decks (/revision): Active-recall study cards for rapid exam preparation.\n"
                "• Care Plans, Calculators & Progress Tracking: Tools to sharpen clinical judgment and track readiness."
            ),
        }

    return {
        "framework": "Structured Academic & Clinical Reasoning Framework",
        "reply": (
            f'Topic Under Review: "{trimmed}"\n'
            "1. Formal Concept & Context: Define the core concept clearly and identify the scientific, clinical, or academic setting.\n"
            "2. Key Mechanisms / Principles: Break down the underlying physiology, chemistry, protocol, or analytical rule step by step.\n"
            "3. Nursing / Professional Application: Specify priority assessments, safe interventions, and red flags to avoid.\n"
            "4. Exam & Practice Check: Reinforce recall with flashcards (/revision), clinical cases (/cases), or CBT questions (/cbt-simulator)."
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


def _call_vision_llm(user_prompt: str, image_data_url: str) -> tuple[str | None, str | None]:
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
        "Carefully examine the uploaded image and describe EVERYTHING visible in clear, thorough detail—including "
        "all text, headings, numbers, prices, labels, diagrams, charts, people, and layout—even if the picture is "
        "a flyer, poster, handwritten page, or non-clinical image. "
        "First give an accurate transcription and description of what is in the picture; then, if it contains a study "
        "question, drug label, calculation, or clinical scenario, solve and explain it step by step."
    )

    if api_key and api_url:
        for vision_model in candidate_models:
            payload = {
                "model": vision_model,
                "temperature": 0.25,
                "max_tokens": 1800,
                "messages": [
                    {"role": "system", "content": system_msg},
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
                api_url,
                data=json.dumps(payload).encode("utf-8"),
                headers={
                    "Content-Type": "application/json",
                    "Authorization": f"Bearer {api_key}",
                    "User-Agent": "NursifyGH-VisionTutor/1.3",
                },
                method="POST",
            )

            try:
                with urllib.request.urlopen(req, timeout=28) as resp:
                    data = json.loads(resp.read().decode("utf-8"))
                    choices = data.get("choices") or []
                    if not choices:
                        continue
                    content = ((choices[0].get("message") or {}).get("content") or "").strip()
                    if content:
                        return content, f"NursifyGH Visual AI • {vision_model}"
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
    "You are Divine's Personal Executive AI Super-Assistant—an elite, unrestricted, multi-domain intelligence "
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


class TutorCoachView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        prompt = str(request.data.get("prompt") or "").strip()
        image_data_url = str(request.data.get("image_data_url") or "").strip()
        department = str(request.data.get("department") or "").strip()
        requested_mode = str(request.data.get("mode") or "").strip().lower()

        is_admin_user = bool(
            getattr(request.user, "is_staff", False) or getattr(request.user, "is_superuser", False)
        )
        use_executive = is_admin_user and requested_mode == "executive_assistant"

        if not prompt and not image_data_url:
            return Response(
                {"detail": "Please provide a question, task, or image."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        if image_data_url and not prompt:
            prompt = (
                "Examine this uploaded image thoroughly, describe and transcribe everything shown "
                "(all text, code, errors, numbers, labels, and visuals), and solve or explain it step by step."
            )

        raw_h = request.data.get("history")
        hist = raw_h if isinstance(raw_h, list) else []

        if use_executive:
            enriched = prompt
        else:
            prog = department or (getattr(request.user, "program", "") or "")
            lvl = getattr(request.user, "level", "") or ""
            ctx = " ".join(x for x in [f"Level {lvl}" if lvl else "", prog] if x)
            enriched = f"[Student Profile: {ctx}]\n{prompt}" if ctx else prompt

        if image_data_url.startswith("data:image/"):
            vis_reply, vis_framework = _call_vision_llm(enriched, image_data_url)
            if vis_reply and vis_framework:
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

        live_reply, live_framework = _call_live_llm(enriched, history=hist)
        if live_reply and live_framework:
            return Response(
                {
                    "reply": live_reply,
                    "framework": live_framework,
                    "live_llm_used": True,
                },
                status=status.HTTP_200_OK,
            )

        payload = _generate_tutor_response(prompt)
        payload["live_llm_used"] = False
        return Response(payload, status=status.HTTP_200_OK)


EXAMINER_SYSTEM_PROMPT = (
    "You are a senior Nursing and Midwifery Council (N&MC) of Ghana examiner grading student written scripts. "
    "Evaluate answers fairly based on clinical meaning, safety, and Ghanaian MoH/GHS/N&MC standards—not rigid exact keywords. "
    "Accept valid medical synonyms, paraphrased explanations, and equivalent clinical phrasing. "
    "Award partial credit in 0.5-mark increments (e.g., 0.5, 1.0, 1.5) when an answer is partially correct or omits a requested rationale. "
    "Award 0 marks for blank, irrelevant, or clinically unsafe statements. "
    "Respond ONLY with valid JSON matching the requested schema—no markdown fences or extra commentary."
)


def _round_half(val, max_val):
    try:
        num = float(val)
    except (TypeError, ValueError):
        num = 0.0
    num = max(0.0, min(float(max_val), num))
    return round(num * 2.0) / 2.0


def _call_examiner_llm(user_prompt: str) -> dict | None:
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
            {"role": "system", "content": EXAMINER_SYSTEM_PROMPT},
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
    permission_classes = [permissions.IsAuthenticated]

    def post(self, request):
        exam_type = str(request.data.get("exam_type") or "").upper().strip()
        program = str(request.data.get("program") or "RGN").upper().strip()
        title = str(request.data.get("title") or "").strip()
        scenario = str(request.data.get("scenario") or "").strip()
        total_marks = float(request.data.get("total_marks") or 20)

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
                'Return JSON strictly in this format: '
                '{"overall_feedback": "2 concise sentences summarizing strengths and what to improve", '
                '"sections": [{"id": "a", "earned": 3.5, "feedback": "1 concise sentence explaining mark awarded", '
                '"covered_indices": [0, 1]}]}'
            )

            ai_data = _call_examiner_llm("\n".join(prompt_lines))
            if not ai_data or not isinstance(ai_data.get("sections"), list):
                return Response({"ai_graded": False}, status=status.HTTP_200_OK)

            ai_sec_map = {str(s.get("id")): s for s in ai_data["sections"] if isinstance(s, dict)}
            normalized_sections = []
            total_earned = 0.0

            for sec in sections:
                sec_id = str(sec.get("id") or "")
                max_m = float(sec.get("max_marks") or 0)
                model_pts = sec.get("model_points") or []
                ans_lines = [str(a).strip() for a in (sec.get("student_answers") or []) if str(a).strip()]
                ai_sec = ai_sec_map.get(sec_id, {})

                earned = 0.0 if not ans_lines else _round_half(ai_sec.get("earned", 0), max_m)
                total_earned += earned
                covered_set = set(ai_sec.get("covered_indices") or []) if ans_lines else set()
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
                'Return JSON strictly in this format: '
                '{"overall_feedback": "2 concise sentences on clinical safety, sequence, and omissions", '
                '"items": [{"id": "s1", "awarded": 2.0, "covered": true}]}',
            ])

            ai_data = _call_examiner_llm("\n".join(prompt_lines))
            if not ai_data or not isinstance(ai_data.get("items"), list):
                return Response({"ai_graded": False}, status=status.HTTP_200_OK)

            ai_item_map = {str(it.get("id")): it for it in ai_data["items"] if isinstance(it, dict)}
            normalized_items = []
            final_score = 0.0

            for item in checklist:
                iid = str(item.get("id") or "")
                max_m = float(item.get("marks") or 0)
                ai_it = ai_item_map.get(iid, {})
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
            program=str(data.get("program") or "RGN")[:16].upper(),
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
                program=str(data.get("program") or "RGN")[:24].upper(),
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
        pearls = list(
            WardAudioPearl.objects.filter(is_active=True)
            .order_by("sort_order", "-created_at")
            .values("id", "category", "title", "script", "program")
        )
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

        recent_students = [
            {
                "id": str(u.id),
                "full_name": getattr(u, "full_name", "") or u.email.split("@")[0],
                "email": u.email,
                "program": getattr(u, "program", "RGN"),
                "is_staff": bool(u.is_staff or u.is_superuser),
                "has_active_subscription": bool(getattr(u, "has_active_subscription", False)),
                "date_joined": u.date_joined.isoformat() if getattr(u, "date_joined", None) else "",
            }
            for u in User.objects.order_by("-date_joined")[:30]
        ]

        return Response(
            {
                "config": cfg.to_dict(),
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
