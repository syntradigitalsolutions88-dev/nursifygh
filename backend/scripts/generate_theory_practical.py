"""
Curriculum-aligned Theory & Practical (OSCE / Lab / Records) generator for NursifyGH.
Mines real courses & existing approved MCQ topics from Supabase so every generated
Theory essay + marking scheme and Practical station matches what Ghanaian students
study in class and clinical rotations.

Outputs TypeScript directly to frontend/src/data/generatedTheoryPracticalBank.ts
(0 MB Supabase storage footprint) with full resume support.
"""

from __future__ import annotations

import argparse
import json
import os
import random
import re
import sys
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
ROOT_DIR = BASE_DIR.parent
sys.path.insert(0, str(BASE_DIR))

env_path = BASE_DIR / ".env"
if env_path.exists():
    for raw in env_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

manage_txt = (BASE_DIR / "manage.py").read_text(encoding="utf-8")
m_set = re.search(r'DJANGO_SETTINGS_MODULE["\'],\s*["\']([^"\']+)["\']', manage_txt)
os.environ.setdefault("DJANGO_SETTINGS_MODULE", m_set.group(1) if m_set else "nursify_backend.settings")

import django
django.setup()

from django.db import close_old_connections
from academics.models import Course, Question

OUT_TS = ROOT_DIR / "frontend" / "src" / "data" / "generatedTheoryPracticalBank.ts"
CACHE_JSON = BASE_DIR / "question_imports" / "generated_tp_cache.json"
CACHE_JSON.parent.mkdir(parents=True, exist_ok=True)

ALIAS = {
    "GENERAL": "RGN",
    "MIDWIFERY": "RM",
    "PSYCHIATRIC": "RPN",
    "COMMUNITY": "CHN",
    "HEP": "HP",
    "MLT": "MLS",
}

ALLIED_PROGS = ["HIM", "HP", "DCE", "NUT", "MLS", "CMH", "PA"]
NMC_PROGS = ["RGN", "RM", "RPN", "CHN", "NAC", "NAP"]
ALL_PROGS = ALLIED_PROGS + NMC_PROGS

_EP_LOCK = threading.Lock()
_SAVE_LOCK = threading.Lock()
_EP_IDX = 0


def build_endpoints() -> list[dict]:
    endpoints = []
    seen_keys: set[str] = set()
    groq_models = [
        "openai/gpt-oss-120b",
        "openai/gpt-oss-20b",
        "openai/gpt-oss-safeguard-20b",
        "qwen/qwen3.8-27b",
    ]
    groq_sources: list[tuple[str, str]] = []
    llm_key = os.environ.get("LLM_API_KEY", "").strip()
    llm_url = os.environ.get("LLM_API_URL", "").strip() or "https://api.groq.com/openai/v1/chat/completions"
    if llm_key and llm_key not in seen_keys:
        seen_keys.add(llm_key)
        groq_sources.append(("LLM_API_KEY", llm_key))

    for kname in ["GROQ_API_KEY", "GROQ_API_KEY_2", "GROQ_API_KEY_3"]:
        val = os.environ.get(kname, "").strip()
        if val and val not in seen_keys:
            seen_keys.add(val)
            groq_sources.append((kname, val))

    for kname, kval in groq_sources:
        for mod in groq_models:
            endpoints.append({
                "name": f"{kname}:{mod}",
                "type": "groq",
                "url": llm_url if "groq.com" in llm_url else "https://api.groq.com/openai/v1/chat/completions",
                "key": kval,
                "model": mod,
                "cooldown_until": 0.0,
            })

    gemini_models = ["gemini-2.5-flash", "gemini-2.5-flash-lite", "gemini-2.0-flash"]
    for kname in ["GEMINI_API_KEY", "GEMINI_API_KEY_2", "GEMINI_API_KEY_3", "GOOGLE_API_KEY"]:
        val = os.environ.get(kname, "").strip()
        if val and val not in seen_keys:
            seen_keys.add(val)
            ep_type = "vertex_express" if val.startswith("AQ.") else "gemini"
            for gmod in gemini_models:
                endpoints.append({
                    "name": f"{kname}:{gmod}",
                    "type": ep_type,
                    "key": val,
                    "model": gmod,
                    "cooldown_until": 0.0,
                })
    return endpoints


def pick_endpoint(endpoints: list[dict]) -> dict:
    global _EP_IDX
    while True:
        now = time.time()
        with _EP_LOCK:
            ready = [ep for ep in endpoints if ep["cooldown_until"] <= now]
            if ready:
                ep = ready[_EP_IDX % len(ready)]
                _EP_IDX += 1
                return ep
            soonest = min(ep["cooldown_until"] for ep in endpoints)
        time.sleep(min(max(0.5, soonest - now), 10.0))


def call_llm_json(endpoints: list[dict], prompt: str) -> dict | None:
    for _ in range(len(endpoints) * 2):
        ep = pick_endpoint(endpoints)
        try:
            if ep["type"] == "groq":
                body = json.dumps({
                    "model": ep["model"],
                    "messages": [
                        {
                            "role": "system",
                            "content": (
                                "You are a senior Ghanaian Health Training Institution & N&MC/AHPC Chief Examiner. "
                                "Output strictly valid JSON matching the requested schema. No markdown fences."
                            ),
                        },
                        {"role": "user", "content": prompt},
                    ],
                    "temperature": 0.45,
                    "max_tokens": 2400,
                }).encode("utf-8")
                req = urllib.request.Request(
                    ep["url"],
                    data=body,
                    headers={
                        "Content-Type": "application/json",
                        "Authorization": f"Bearer {ep['key']}",
                        "User-Agent": "NursifyGH-TP-Generator/1.0",
                    },
                )
            else:
                base = (
                    f"https://aiplatform.googleapis.com/v1/publishers/google/models/{ep['model']}:generateContent?key={ep['key']}"
                    if ep["type"] == "vertex_express"
                    else f"https://generativelanguage.googleapis.com/v1beta/models/{ep['model']}:generateContent?key={ep['key']}"
                )
                body = json.dumps({
                    "contents": [{"parts": [{"text": prompt}]}],
                    "generationConfig": {"temperature": 0.45, "maxOutputTokens": 2400},
                }).encode("utf-8")
                req = urllib.request.Request(base, data=body, headers={"Content-Type": "application/json"})

            with urllib.request.urlopen(req, timeout=55) as resp:
                raw = json.loads(resp.read().decode("utf-8"))

            if ep["type"] == "groq":
                txt = raw["choices"][0]["message"]["content"]
            else:
                txt = raw["candidates"][0]["content"]["parts"][0]["text"]

            txt = re.sub(r"^```(?:json)?\s*|\s*```$", "", txt.strip(), flags=re.I)
            m = re.search(r"\{.*\}", txt, flags=re.S)
            if not m:
                continue
            return json.loads(m.group(0))
        except urllib.error.HTTPError as e:
            cd = 30.0 if e.code in (429, 413, 503) else 10.0
            with _EP_LOCK:
                ep["cooldown_until"] = time.time() + cd
        except Exception:
            with _EP_LOCK:
                ep["cooldown_until"] = time.time() + 8.0
    return None


def sample_course_topics(course: Course) -> list[str]:
    qs = list(
        Question.objects.filter(course=course, is_approved=True)
        .values_list("stem", flat=True)[:60]
    )
    random.shuffle(qs)
    snippets = []
    for s in qs[:12]:
        clean = re.sub(r"\s+", " ", str(s or "")).strip()
        if clean:
            snippets.append(clean[:140])
    return snippets


def validate_theory(obj: dict, prog: str, course_code: str, course_title: str) -> dict | None:
    if not isinstance(obj, dict):
        return None
    title = str(obj.get("title") or "").strip()
    scenario = str(obj.get("scenarioText") or "").strip()
    subs = obj.get("subQuestions")
    if len(title) < 8 or len(scenario) < 40 or not isinstance(subs, list) or len(subs) < 2:
        return None
    clean_subs = []
    total_m = 0
    for idx, sq in enumerate(subs[:3]):
        if not isinstance(sq, dict):
            continue
        lbl = str(sq.get("label") or f"({chr(97+idx)}) Part {idx+1}").strip()
        pr = str(sq.get("prompt") or "").strip()
        pts = [str(p).strip() for p in (sq.get("modelPoints") or []) if str(p).strip()]
        clusters = sq.get("conceptClusters") or []
        if not pr or len(pts) < 2:
            continue
        if not isinstance(clusters, list) or len(clusters) != len(pts):
            clusters = [[w.lower() for w in re.findall(r"[a-zA-Z]{4,}", p)[:5]] or ["correct"] for p in pts]
        m = int(sq.get("marks") or (len(pts) * 2))
        total_m += m
        clean_subs.append({
            "id": chr(97 + idx),
            "label": lbl,
            "prompt": pr,
            "marks": m,
            "expectedCount": len(pts),
            "placeholder": f"Write {len(pts)} clear, exam-standard points...",
            "conceptClusters": clusters,
            "modelPoints": pts,
        })
    if len(clean_subs) < 2 or total_m <= 0:
        return None
    return {
        "id": f"gen-{prog.lower()}-th-{course_code.lower()}",
        "examType": "THEORY",
        "program": prog,
        "courseTag": f"{course_code} · {course_title}",
        "title": title,
        "timeMinutes": 25,
        "totalMarks": total_m,
        "examinerPearl": str(obj.get("examinerPearl") or "State clear Ghanaian clinical/institutional protocols and rationale for full marks.").strip(),
        "scenarioText": scenario,
        "subQuestions": clean_subs,
    }


def validate_practical(obj: dict, prog: str, course_code: str, course_title: str) -> dict | None:
    if not isinstance(obj, dict):
        return None
    title = str(obj.get("title") or "").strip()
    prompt = str(obj.get("stationPrompt") or "").strip()
    steps = obj.get("steps")
    if len(title) < 8 or len(prompt) < 30 or not isinstance(steps, list) or len(steps) < 6:
        return None
    clean_steps = []
    total_m = 0
    for idx, st in enumerate(steps[:10]):
        if not isinstance(st, dict):
            continue
        stage = str(st.get("stage") or "Execution").strip()
        if stage not in ("Preparation", "Execution", "Post-Procedure"):
            stage = "Execution"
        txt = str(st.get("text") or "").strip()
        if len(txt) < 10:
            continue
        is_dist = bool(st.get("isDistractor", False))
        m = 0 if is_dist else max(1, int(st.get("marks") or 3))
        total_m += m
        row = {
            "id": f"gen-{prog.lower()}-pr-{course_code.lower()}-s{idx+1}",
            "stage": stage,
            "text": txt,
            "marks": m,
        }
        if is_dist:
            row["isDistractor"] = True
            row["distractorReason"] = str(st.get("distractorReason") or "Unsafe or out-of-scope action that compromises protocol.").strip()
        clean_steps.append(row)
    if len(clean_steps) < 5 or total_m <= 0:
        return None
    return {
        "id": f"gen-{prog.lower()}-pr-{course_code.lower()}",
        "examType": "PRACTICAL",
        "program": prog,
        "courseTag": f"{course_code} · {course_title}",
        "title": title,
        "timeMinutes": 10,
        "totalMarks": total_m,
        "stationPrompt": prompt,
        "examinerPearl": str(obj.get("examinerPearl") or "Follow strict sequence: Preparation, Execution, and Post-Procedure documentation/safety.").strip(),
        "steps": clean_steps,
    }


def write_ts_file(items_by_id: dict[str, dict]):
    ordered = list(items_by_id.values())
    ts_body = (
        'import type { TheoryPracticalItem } from "./theoryPracticalBank"\n\n'
        "export const GENERATED_THEORY_PRACTICAL_BANK: TheoryPracticalItem[] = "
        + json.dumps(ordered, indent=4, ensure_ascii=False)
        + "\n"
    )
    OUT_TS.write_text(ts_body, encoding="utf-8")
    CACHE_JSON.write_text(json.dumps(items_by_id, indent=2, ensure_ascii=False), encoding="utf-8")


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--programs", nargs="+", default=ALLIED_PROGS)
    parser.add_argument("--workers", type=int, default=2)
    args = parser.parse_args()

    endpoints = build_endpoints()
    if not endpoints:
        print("No LLM API keys found in environment.")
        return
    print(f"Loaded {len(endpoints)} LLM endpoint(s) across {args.workers} worker(s).")

    items_by_id: dict[str, dict] = {}
    if CACHE_JSON.exists():
        try:
            items_by_id = json.loads(CACHE_JSON.read_text(encoding="utf-8"))
        except Exception:
            items_by_id = {}

    target_progs = [ALIAS.get(p.upper(), p.upper()) for p in args.programs]
    courses = list(Course.objects.all().order_by("level", "semester", "code"))

    tasks = []
    for c in courses:
        raw_p = ALIAS.get(str(c.category or "").strip().upper(), str(c.category or "").strip().upper())
        if raw_p not in target_progs:
            continue
        th_id = f"gen-{raw_p.lower()}-th-{c.code.lower()}"
        pr_id = f"gen-{raw_p.lower()}-pr-{c.code.lower()}"
        if th_id not in items_by_id or pr_id not in items_by_id:
            tasks.append((raw_p, c))

    print(f"Courses queued for Theory & Practical generation: {len(tasks)}")

    def process_course(prog: str, course: Course):
        close_old_connections()
        topics = sample_course_topics(course)
        topic_block = "\n".join(f"- {t}" for t in topics) if topics else f"- {course.title}"
        th_id = f"gen-{prog.lower()}-th-{course.code.lower()}"
        pr_id = f"gen-{prog.lower()}-pr-{course.code.lower()}"

        if th_id not in items_by_id:
            th_prompt = f"""Create ONE authentic Ghanaian Health Training Institution / College of Health Theory Essay Scenario for:
Programme: {prog} | Level: {course.level} | Semester: {course.semester}
Course Code: {course.code} | Course Title: {course.title}

Actual Syllabus & Exam Topics Covered in This Course:
{topic_block}

Return JSON strictly with keys:
{{
  "title": "Concise exam scenario title",
  "scenarioText": "Realistic Ghanaian hospital/clinic/community/lab case scenario (3-4 sentences)",
  "examinerPearl": "1-sentence Ghanaian examiner tip",
  "subQuestions": [
    {{
      "label": "(a) Sub-question heading (6 Marks)",
      "prompt": "Clear exam demand asking for 3 distinct points",
      "marks": 6,
      "modelPoints": ["Point 1 (2 marks)", "Point 2 (2 marks)", "Point 3 (2 marks)"],
      "conceptClusters": [["kw1", "kw2"], ["kw3", "kw4"], ["kw5", "kw6"]]
    }},
    {{
      "label": "(b) Sub-question heading (8 Marks)",
      "prompt": "Clear exam demand asking for 4 distinct points",
      "marks": 8,
      "modelPoints": ["Point 1 (2 marks)", "Point 2 (2 marks)", "Point 3 (2 marks)", "Point 4 (2 marks)"],
      "conceptClusters": [["kw1", "kw2"], ["kw3", "kw4"], ["kw5", "kw6"], ["kw7", "kw8"]]
    }},
    {{
      "label": "(c) Sub-question heading (6 Marks)",
      "prompt": "Clear exam demand asking for 3 distinct points",
      "marks": 6,
      "modelPoints": ["Point 1 (2 marks)", "Point 2 (2 marks)", "Point 3 (2 marks)"],
      "conceptClusters": [["kw1", "kw2"], ["kw3", "kw4"], ["kw5", "kw6"]]
    }}
  ]
}}"""
            raw_th = call_llm_json(endpoints, th_prompt)
            valid_th = validate_theory(raw_th, prog, course.code, course.title)
            if valid_th:
                with _SAVE_LOCK:
                    items_by_id[th_id] = valid_th
                    write_ts_file(items_by_id)
                print(f"  [THEORY] {prog} {course.code}: {valid_th['title']}")

        if pr_id not in items_by_id:
            pr_prompt = f"""Create ONE authentic Ghanaian Practical / OSCE / Lab / Records Station for:
Programme: {prog} | Level: {course.level} | Semester: {course.semester}
Course Code: {course.code} | Course Title: {course.title}

Actual Syllabus & Practical Topics in This Course:
{topic_block}

Return JSON strictly with keys:
{{
  "title": "Concise practical station title",
  "stationPrompt": "Clear practical station instruction in a Ghanaian hospital/lab/records/community setting",
  "examinerPearl": "1-sentence practical safety/SOP tip",
  "steps": [
    {{"stage": "Preparation", "text": "Step 1 description", "marks": 3}},
    {{"stage": "Preparation", "text": "Step 2 description", "marks": 3}},
    {{"stage": "Preparation", "text": "Unsafe/wrong distractor action", "marks": 0, "isDistractor": true, "distractorReason": "Why this is wrong"}},
    {{"stage": "Execution", "text": "Step 3 description", "marks": 4}},
    {{"stage": "Execution", "text": "Step 4 description", "marks": 4}},
    {{"stage": "Execution", "text": "Unsafe/wrong distractor action", "marks": 0, "isDistractor": true, "distractorReason": "Why this is wrong"}},
    {{"stage": "Post-Procedure", "text": "Step 5 description", "marks": 3}},
    {{"stage": "Post-Procedure", "text": "Step 6 description", "marks": 3}}
  ]
}}"""
            raw_pr = call_llm_json(endpoints, pr_prompt)
            valid_pr = validate_practical(raw_pr, prog, course.code, course.title)
            if valid_pr:
                with _SAVE_LOCK:
                    items_by_id[pr_id] = valid_pr
                    write_ts_file(items_by_id)
                print(f"  [PRACTICAL] {prog} {course.code}: {valid_pr['title']}")

    with ThreadPoolExecutor(max_workers=args.workers) as pool:
        futs = [pool.submit(process_course, p, c) for p, c in tasks]
        for f in as_completed(futs):
            try:
                f.result()
            except Exception as exc:
                print(f"Worker error: {exc}")

    print(f"Done! Total generated Theory & Practical stations saved: {len(items_by_id)}")


if __name__ == "__main__":
    main()
