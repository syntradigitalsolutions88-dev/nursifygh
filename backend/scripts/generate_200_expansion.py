"""
Resumable Groq-powered MCQ generator to bring every course across all 13
NursifyGH programmes up to >= 200 approved questions.

Usage:
  backend/venv/Scripts/python.exe backend/scripts/generate_200_expansion.py --programs HIM PA
  backend/venv/Scripts/python.exe backend/scripts/generate_200_expansion.py --all
"""

from __future__ import annotations

import argparse
import gzip
import json
import os
import random
import re
import sys
import time
import urllib.error
import urllib.request
from pathlib import Path

BASE_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BASE_DIR))

# Load backend/.env
env_path = BASE_DIR / ".env"
if env_path.exists():
    for raw in env_path.read_text(encoding="utf-8").splitlines():
        line = raw.strip()
        if not line or line.startswith("#") or "=" not in line:
            continue
        k, v = line.split("=", 1)
        os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "nursify_backend.settings")

# Auto-detect settings module from manage.py if needed
manage_txt = (BASE_DIR / "manage.py").read_text(encoding="utf-8")
m_set = re.search(r'DJANGO_SETTINGS_MODULE["\'],\s*["\']([^"\']+)["\']', manage_txt)
if m_set:
    os.environ["DJANGO_SETTINGS_MODULE"] = m_set.group(1)

import django
django.setup()

from django.db.models import Count, Q
from academics.models import Course, Question

GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "").strip()
if not GROQ_API_KEY:
    raise SystemExit("ERROR: GROQ_API_KEY not found in backend/.env")

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
MODEL = "llama-3.3-70b-versatile"
PACK_DIR = BASE_DIR / "question_imports" / "mega_200_expansion"
PACK_DIR.mkdir(parents=True, exist_ok=True)

ALIAS = {
    "GENERAL": "RGN",
    "MIDWIFERY": "RM",
    "PSYCHIATRIC": "RPN",
    "COMMUNITY": "CHN",
    "HEP": "HP",
    "MLT": "MLS",
}

ALLIED_PROGS = ["HIM", "PA", "NUT", "MLS", "DCE", "CMH", "HP"]
NMC_PROGS = ["RGN", "RM", "RPN", "CHN", "NAC", "NAP"]
ALL_PROGS = ALLIED_PROGS + NMC_PROGS


def norm_prog(raw: str) -> str:
    up = str(raw or "").strip().upper()
    return ALIAS.get(up, up)


def load_existing_pack(prog: str) -> dict[str, list[dict]]:
    fp = PACK_DIR / f"{prog}.jsonl.gz"
    by_code: dict[str, list[dict]] = {}
    if not fp.exists():
        return by_code
    with gzip.open(fp, "rt", encoding="utf-8") as fh:
        for line in fh:
            line = line.strip()
            if not line:
                continue
            try:
                rec = json.loads(line)
                code = str(rec.get("course_code", "")).strip().upper()
                if code:
                    by_code.setdefault(code, []).append(rec)
            except Exception:
                continue
    return by_code


def append_to_pack(prog: str, records: list[dict]) -> None:
    if not records:
        return
    fp = PACK_DIR / f"{prog}.jsonl.gz"
    with gzip.open(fp, "at", encoding="utf-8") as fh:
        for rec in records:
            fh.write(json.dumps(rec, ensure_ascii=False) + "\n")


def call_groq_batch(course: Course, prog_code: str, count: int, avoid_samples: list[str]) -> list[dict]:
    avoid_block = ""
    if avoid_samples:
        trimmed = [s[:110] for s in avoid_samples[-15:]]
        avoid_block = "\nAvoid repeating or paraphrasing these existing stems:\n- " + "\n- ".join(trimmed)

    system_msg = (
        "You are a senior Ghanaian health professions licensing & university examiner "
        "(N&MC Ghana, AHPC Act 857, MDC Ghana, Ghana STG). "
        "Output ONLY valid JSON with key 'questions' containing an array of MCQ objects. "
        "Each object must have: "
        "'text' (realistic Ghanaian hospital/CHPS/lab/community clinical or applied scenario stem), "
        "'rationale' (concise 1-2 sentence clinical/regulatory explanation citing Ghana STG/Act 857/IDSR/N&MC where relevant), "
        "and 'choices' (array of 4 objects, each with 'text' and boolean 'is_correct', with EXACTLY ONE true)."
    )

    user_msg = (
        f"Generate {count} distinct, high-yield, exam-grade 4-option MCQs for:\n"
        f"- Programme: {prog_code}\n"
        f"- Level: {course.level} | Semester: {course.semester}\n"
        f"- Course Code: {course.code}\n"
        f"- Course Title: {course.title}\n"
        f"- Syllabus Context: {(course.description or course.title)[:450]}\n"
        f"Vary the correct option index across 0, 1, 2, and 3 evenly.{avoid_block}"
    )

    payload = {
        "model": MODEL,
        "temperature": 0.72,
        "max_tokens": 6500,
        "response_format": {"type": "json_object"},
        "messages": [
            {"role": "system", "content": system_msg},
            {"role": "user", "content": user_msg},
        ],
    }

    req = urllib.request.Request(
        GROQ_URL,
        data=json.dumps(payload).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {GROQ_API_KEY}",
            "Content-Type": "application/json",
            "User-Agent": "NursifyGH-ExpansionBuilder/1.0",
        },
        method="POST",
    )

    for attempt in range(1, 6):
        try:
            with urllib.request.urlopen(req, timeout=90) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            content = body["choices"][0]["message"]["content"]
            parsed = json.loads(content)
            raw_list = parsed.get("questions") if isinstance(parsed, dict) else parsed
            if not isinstance(raw_list, list):
                return []

            valid = []
            for item in raw_list:
                if not isinstance(item, dict):
                    continue
                qt = str(item.get("text", "")).strip()
                rat = str(item.get("rationale", "")).strip()
                choices = item.get("choices") or []
                if len(qt) < 20 or not isinstance(choices, list) or len(choices) != 4:
                    continue
                clean_choices = []
                true_cnt = 0
                for c in choices:
                    if not isinstance(c, dict):
                        continue
                    ct = str(c.get("text", "")).strip()
                    isc = bool(c.get("is_correct"))
                    if ct:
                        clean_choices.append({"text": ct, "is_correct": isc})
                        if isc:
                            true_cnt += 1
                if len(clean_choices) == 4 and true_cnt == 1:
                    random.shuffle(clean_choices)
                    valid.append({
                        "course_code": course.code.strip().upper(),
                        "text": qt,
                        "rationale": rat,
                        "choices": clean_choices,
                    })
            return valid
        except urllib.error.HTTPError as e:
            wait = 12 * attempt if e.code == 429 else 4 * attempt
            print(f"    HTTP {e.code} on attempt {attempt}; sleeping {wait}s...")
            time.sleep(wait)
        except Exception as e:
            print(f"    Error ({e}) on attempt {attempt}; sleeping {3 * attempt}s...")
            time.sleep(3 * attempt)
    return []


def run_for_program(prog: str, target_per_course: int = 200, batch_size: int = 20) -> None:
    courses = (
        Course.objects.filter(is_published=True)
        .annotate(db_q=Count("questions", filter=Q(questions__is_published=True, questions__review_status="APPROVED")))
        .order_by("level", "semester", "code")
    )
    prog_courses = [c for c in courses if norm_prog(c.program) == prog]
    pack_data = load_existing_pack(prog)

    print(f"\n==================== {prog} ({len(prog_courses)} courses | target >= {target_per_course}) ====================")
    for idx, course in enumerate(prog_courses, start=1):
        code = course.code.strip().upper()
        db_stems = {
            t.strip().lower()
            for t in Question.objects.filter(course=course).values_list("text", flat=True)
        }
        pack_items = pack_data.get(code, [])
        seen_stems = set(db_stems)
        for p_item in pack_items:
            seen_stems.add(p_item["text"].strip().lower())

        current_total = len(seen_stems)
        if current_total >= target_per_course:
            print(f"[{idx}/{len(prog_courses)}] {code}: OK ({current_total}/{target_per_course})")
            continue

        print(f"[{idx}/{len(prog_courses)}] {code} ({course.title[:42]}): {current_total}/{target_per_course} -> generating +{target_per_course - current_total}")
        stagnant_rounds = 0
        while len(seen_stems) < target_per_course and stagnant_rounds < 4:
            need = min(batch_size, target_per_course - len(seen_stems))
            ask = min(batch_size + 4, need + 4)
            sample_stems = [x["text"] for x in pack_items[-12:]]
            new_batch = call_groq_batch(course, prog, ask, sample_stems)

            accepted = []
            for rec in new_batch:
                key = rec["text"].strip().lower()
                if key not in seen_stems:
                    seen_stems.add(key)
                    pack_items.append(rec)
                    accepted.append(rec)
                    if len(seen_stems) >= target_per_course:
                        break

            if accepted:
                append_to_pack(prog, accepted)
                stagnant_rounds = 0
                print(f"    +{len(accepted)} saved -> {len(seen_stems)}/{target_per_course}")
            else:
                stagnant_rounds += 1
                print(f"    0 unique returned (stagnant {stagnant_rounds}/4)")

            time.sleep(1.5)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--programs", nargs="+", help="e.g. HIM PA MLS DCE NUT HP CMH")
    parser.add_argument("--allied", action="store_true", help="Run all 7 Allied Health & PA programmes")
    parser.add_argument("--nmc", action="store_true", help="Run all 6 N&MC programmes")
    parser.add_argument("--all", action="store_true", help="Run all 13 programmes")
    parser.add_argument("--target", type=int, default=200, help="Minimum questions per course (default 200)")
    args = parser.parse_args()

    if args.all:
        targets = ALL_PROGS
    elif args.allied:
        targets = ALLIED_PROGS
    elif args.nmc:
        targets = NMC_PROGS
    elif args.programs:
        targets = [norm_prog(p) for p in args.programs]
    else:
        targets = ALLIED_PROGS

    for p in targets:
        run_for_program(p, target_per_course=args.target)


if __name__ == "__main__":
    main()
