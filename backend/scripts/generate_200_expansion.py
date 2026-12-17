"""
Resumable, zero-DB-timeout Groq MCQ generator to bring every course across all 13
NursifyGH programmes up to >= 200 approved questions.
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

from django.db import connection
from academics.models import Course, Question

GROQ_API_KEY = os.environ.get("GROQ_API_KEY", "").strip()
if not GROQ_API_KEY:
    raise SystemExit("ERROR: GROQ_API_KEY not found in backend/.env")

GROQ_URL = "https://api.groq.com/openai/v1/chat/completions"
TEXT_MODELS = [
    "openai/gpt-oss-20b",
    "openai/gpt-oss-120b",
]
_MODEL_IDX = 0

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


def snapshot_catalog_and_close_db() -> dict[str, list[dict]]:
    """Fetch all published courses and existing stems once, then close DB connection."""
    courses = list(Course.objects.filter(is_published=True).order_by("level", "semester", "code"))
    stems_by_course_id: dict[int, set[str]] = {}
    for cid, txt in Question.objects.values_list("course_id", "text"):
        if txt:
            stems_by_course_id.setdefault(cid, set()).add(txt.strip().lower())

    by_prog: dict[str, list[dict]] = {p: [] for p in ALL_PROGS}
    for c in courses:
        p = norm_prog(c.program)
        if p in by_prog:
            by_prog[p].append({
                "id": c.id,
                "code": c.code.strip().upper(),
                "title": c.title.strip(),
                "level": c.level,
                "semester": c.semester,
                "description": (c.description or c.title)[:350],
                "db_stems": stems_by_course_id.get(c.id, set()),
            })

    # Close PostgreSQL connection immediately so long runs never hit idle socket timeouts
    connection.close()
    return by_prog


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


def extract_mcq_objects(raw_text: str) -> list[dict]:
    """Parse JSON cleanly and salvage complete MCQ objects even if output truncates."""
    txt = re.sub(r"<think>[\s\S]*?</think>", "", raw_text).strip()
    if txt.startswith("```"):
        txt = re.sub(r"^```(?:json)?\s*|\s*```$", "", txt).strip()

    # Fast path: valid full JSON
    try:
        m_obj = re.search(r"\{[\s\S]*\}", txt)
        parsed = json.loads(m_obj.group(0) if m_obj else txt)
        if isinstance(parsed, dict) and isinstance(parsed.get("questions"), list):
            return parsed["questions"]
        if isinstance(parsed, list):
            return parsed
    except Exception:
        pass

    # Salvage path: scan for complete {...} MCQ dictionaries containing "choices"
    decoder = json.JSONDecoder()
    salvaged = []
    idx = 0
    n = len(txt)
    while idx < n:
        brace = txt.find("{", idx)
        if brace == -1:
            break
        try:
            obj, end_idx = decoder.raw_decode(txt, brace)
            if isinstance(obj, dict) and "text" in obj and "choices" in obj:
                salvaged.append(obj)
                idx = end_idx
                continue
        except Exception:
            pass
        idx = brace + 1
    return salvaged


def call_groq_batch(course_info: dict, prog_code: str, count: int, avoid_samples: list[str]) -> list[dict]:
    global _MODEL_IDX
    avoid_block = ""
    if avoid_samples:
        trimmed = [s[:95].replace('"', "'") for s in avoid_samples[-10:]]
        avoid_block = "\nDo NOT repeat these stems:\n- " + "\n- ".join(trimmed)

    system_msg = (
        "You are a Ghanaian health licensing examiner (N&MC Ghana, AHPC Act 857, MDC, Ghana STG). "
        "Return ONLY valid JSON: {\"questions\": [{\"text\": \"...\", \"rationale\": \"...\", "
        "\"choices\": [{\"text\": \"...\", \"is_correct\": true}, {\"text\": \"...\", \"is_correct\": false}, "
        "{\"text\": \"...\", \"is_correct\": false}, {\"text\": \"...\", \"is_correct\": false}]}]}. "
        "Keep stems, choices, and 1-sentence rationales concise, clinically accurate for Ghana, and avoid double quotes inside text values."
    )

    user_msg = (
        f"Write {count} distinct 4-option MCQs for {prog_code} Level {course_info['level']} {course_info['semester']} "
        f"({course_info['code']}: {course_info['title']}). "
        f"Topics: {course_info['description']}.{avoid_block}"
    )

    for attempt in range(1, 6):
        chosen_model = TEXT_MODELS[_MODEL_IDX % len(TEXT_MODELS)]
        _MODEL_IDX += 1

        payload = {
            "model": chosen_model,
            "temperature": 0.7,
            "max_tokens": 2400,
            "reasoning_effort": "low",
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
                "User-Agent": "NursifyGH-ExpansionBuilder/2.0",
            },
            method="POST",
        )

        try:
            with urllib.request.urlopen(req, timeout=60) as resp:
                body = json.loads(resp.read().decode("utf-8"))
            content = body["choices"][0]["message"]["content"] or ""
            raw_list = extract_mcq_objects(content)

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
                        "course_code": course_info["code"],
                        "text": qt,
                        "rationale": rat,
                        "choices": clean_choices,
                    })
            if valid:
                return valid
            print(f"    0 valid parsed from {chosen_model} (attempt {attempt}); retrying...")
            time.sleep(2.5)
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="ignore")[:140]
            wait = 15 if e.code == 429 else 4 * attempt
            print(f"    HTTP {e.code} on {chosen_model} ({err_body}); sleeping {wait}s...")
            time.sleep(wait)
        except Exception as e:
            print(f"    Error ({e}) on attempt {attempt}; sleeping 3s...")
            time.sleep(3)
    return []


def run_for_program(prog: str, prog_courses: list[dict], target_per_course: int = 200, batch_size: int = 8) -> None:
    pack_data = load_existing_pack(prog)
    print(f"\n==================== {prog} ({len(prog_courses)} courses | target >= {target_per_course}) ====================")

    for idx, c_info in enumerate(prog_courses, start=1):
        code = c_info["code"]
        pack_items = pack_data.get(code, [])
        seen_stems = set(c_info["db_stems"])
        for p_item in pack_items:
            seen_stems.add(p_item["text"].strip().lower())

        current_total = len(seen_stems)
        if current_total >= target_per_course:
            print(f"[{idx}/{len(prog_courses)}] {code}: OK ({current_total}/{target_per_course})")
            continue

        print(f"[{idx}/{len(prog_courses)}] {code} ({c_info['title'][:40]}): {current_total}/{target_per_course} -> need +{target_per_course - current_total}")
        stagnant_rounds = 0
        while len(seen_stems) < target_per_course and stagnant_rounds < 5:
            need = min(batch_size, target_per_course - len(seen_stems))
            ask = min(batch_size + 2, need + 2)
            sample_stems = [x["text"] for x in pack_items[-10:]]
            new_batch = call_groq_batch(c_info, prog, ask, sample_stems)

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
                print(f"    0 unique returned (stagnant {stagnant_rounds}/5)")

            time.sleep(3.5)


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

    print("Snapshotting catalog from DB and closing DB connection...")
    catalog = snapshot_catalog_and_close_db()

    for p in targets:
        run_for_program(p, catalog.get(p, []), target_per_course=args.target)


if __name__ == "__main__":
    main()
