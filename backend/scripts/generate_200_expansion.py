"""
Resumable, zero-DB-timeout multi-provider MCQ generator (Groq keys + Gemini + OpenRouter)
to bring every course across all 13 NursifyGH programmes up to >= 200 approved questions.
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


def build_endpoints() -> list[dict]:
    endpoints = []

    # 1. Custom OpenAI-compatible endpoint from .env (LLM_API_KEY / LLM_API_URL / LLM_MODEL)
    llm_key = os.environ.get("LLM_API_KEY", "").strip()
    llm_url = os.environ.get("LLM_API_URL", "").strip()
    llm_mod = os.environ.get("LLM_MODEL", "").strip()
    if llm_key and llm_url and llm_mod:
        endpoints.append({
            "name": f"LLM_API_KEY:{llm_mod}",
            "type": "groq",
            "url": llm_url,
            "key": llm_key,
            "model": llm_mod,
            "cooldown_until": 0.0,
        })

    # 2. Gemini & Gemma models (each model has an independent RPD/RPM quota bucket)
    gemini_models = [
        "gemini-flash-latest",
        "gemini-flash-lite-latest",
        "gemini-3.5-flash-lite",
        "gemini-3.1-flash-lite-preview",
        "gemma-4-31b-it",
        "gemma-4-26b-a4b-it",
    ]
    for kname in ["GEMINI_API_KEY", "GEMINI_API_KEY_2", "GEMINI_API_KEY_3", "GOOGLE_API_KEY"]:
        val = os.environ.get(kname, "").strip()
        if val:
            for gmod in gemini_models:
                endpoints.append({
                    "name": f"{kname}:{gmod}",
                    "type": "gemini",
                    "key": val,
                    "model": gmod,
                    "cooldown_until": 0.0,
                })

    # 3. Groq models (each model has its own independent daily token quota)
    groq_models = [
        "openai/gpt-oss-120b",
        "openai/gpt-oss-20b",
    ]
    for kname in ["GROQ_API_KEY", "GROQ_API_KEY_2"]:
        val = os.environ.get(kname, "").strip()
        if val:
            for mod in groq_models:
                endpoints.append({
                    "name": f"{kname}:{mod}",
                    "type": "groq",
                    "url": "https://api.groq.com/openai/v1/chat/completions",
                    "key": val,
                    "model": mod,
                    "cooldown_until": 0.0,
                })
    return endpoints


ENDPOINTS = build_endpoints()
_EP_IDX = 0


def norm_prog(raw: str) -> str:
    up = str(raw or "").strip().upper()
    return ALIAS.get(up, up)


def snapshot_catalog_and_close_db() -> dict[str, list[dict]]:
    cache_fp = PACK_DIR / "_catalog_cache.json"
    if cache_fp.exists():
        connection.close()
        raw_cache = json.loads(cache_fp.read_text(encoding="utf-8"))
        for p_list in raw_cache.values():
            for item in p_list:
                item["db_stems"] = set(item.get("db_stems", []))
        return raw_cache

    from django.db.models import Count, Q
    courses = list(
        Course.objects.filter(is_published=True)
        .annotate(db_q=Count("questions", filter=Q(questions__is_published=True, questions__review_status="APPROVED")))
        .order_by("level", "semester", "code")
    )
    by_prog: dict[str, list[dict]] = {p: [] for p in ALL_PROGS}
    serializable: dict[str, list[dict]] = {p: [] for p in ALL_PROGS}
    for c in courses:
        p = norm_prog(c.program)
        if p in by_prog:
            # Subtract any already-imported mega_200_expansion items so base DB count stays exact
            base_cnt = int(c.db_q or 0)
            entry = {
                "id": str(c.id),
                "code": c.code.strip().upper(),
                "title": c.title.strip(),
                "level": c.level,
                "semester": c.semester,
                "description": (c.description or c.title)[:350],
                "base_db_count": base_cnt,
                "db_stems": set(),
            }
            by_prog[p].append(entry)
            serializable[p].append({**entry, "db_stems": []})
    connection.close()
    cache_fp.write_text(json.dumps(serializable, ensure_ascii=False), encoding="utf-8")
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
    txt = re.sub(r"<think>[\s\S]*?</think>", "", raw_text).strip()
    if txt.startswith("```"):
        txt = re.sub(r"^```(?:json)?\s*|\s*```$", "", txt).strip()

    try:
        m_obj = re.search(r"\{[\s\S]*\}", txt)
        parsed = json.loads(m_obj.group(0) if m_obj else txt)
        if isinstance(parsed, dict) and isinstance(parsed.get("questions"), list):
            return parsed["questions"]
        if isinstance(parsed, list):
            return parsed
    except Exception:
        pass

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


def call_llm_batch(course_info: dict, prog_code: str, count: int, avoid_samples: list[str]) -> list[dict]:
    global _EP_IDX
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

    for attempt in range(1, len(ENDPOINTS) * 2 + 2):
        now = time.time()
        ready = [ep for ep in ENDPOINTS if ep["cooldown_until"] <= now]
        if not ready:
            soonest = min(ep["cooldown_until"] for ep in ENDPOINTS)
            wait_s = max(5.0, min(60.0, soonest - now))
            if wait_s >= 55.0:
                print("    All configured API keys hit daily/minute quota. Add GEMINI_API_KEY or GROQ_API_KEY_2 to backend/.env or re-run later.")
                raise SystemExit(2)
            print(f"    All endpoints cooling down; sleeping {int(wait_s)}s...")
            time.sleep(wait_s)
            now = time.time()
            ready = [ep for ep in ENDPOINTS if ep["cooldown_until"] <= now] or ENDPOINTS

        ep = ready[_EP_IDX % len(ready)]
        _EP_IDX += 1

        try:
            if ep["type"] == "gemini":
                url = f"https://generativelanguage.googleapis.com/v1beta/models/{ep['model']}:generateContent"
                payload = {
                    "contents": [{"parts": [{"text": system_msg + "\n\n" + user_msg}]}],
                    "generationConfig": ({"temperature": 0.7} if "gemma" in ep["model"] else {"temperature": 0.7, "responseMimeType": "application/json"}),
                }
                req = urllib.request.Request(
                    url,
                    data=json.dumps(payload).encode("utf-8"),
                    headers={
                        "Content-Type": "application/json",
                        "x-goog-api-key": ep["key"],
                    },
                    method="POST",
                )
                with urllib.request.urlopen(req, timeout=110) as resp:
                    body = json.loads(resp.read().decode("utf-8"))
                content = body["candidates"][0]["content"]["parts"][0]["text"]
            else:
                payload = {
                    "model": ep["model"],
                    "temperature": 0.7,
                    "max_tokens": 2400,
                    "messages": [
                        {"role": "system", "content": system_msg},
                        {"role": "user", "content": user_msg},
                    ],
                }
                if ep["type"] == "groq":
                    payload["reasoning_effort"] = "low"
                req = urllib.request.Request(
                    ep["url"],
                    data=json.dumps(payload).encode("utf-8"),
                    headers={
                        "Authorization": f"Bearer {ep['key']}",
                        "Content-Type": "application/json",
                        "User-Agent": "NursifyGH-ExpansionBuilder/3.0",
                    },
                    method="POST",
                )
                with urllib.request.urlopen(req, timeout=110) as resp:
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
            ep["cooldown_until"] = time.time() + 5
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="ignore")
            ep["429_streak"] = ep.get("429_streak", 0) + (1 if e.code == 429 else 0)
            is_tpd = (e.code == 404 or "tokens per day" in err_body.lower() or "tpd" in err_body.lower() or ep["429_streak"] >= 2)
            cd = 3600 if is_tpd else (25 if e.code == 429 else 15)
            ep["cooldown_until"] = time.time() + cd
            short_err = err_body[:120].replace("\n", " ")
            print(f"    [{ep['name']}] HTTP {e.code} ({short_err}) -> {'parked 1h' if is_tpd else f'cooldown {cd}s'}")
        except Exception as e:
            ep["cooldown_until"] = time.time() + 10
            print(f"    [{ep['name']}] Error ({e}); cooldown 10s")
    return []


def run_for_program(prog: str, prog_courses: list[dict], target_per_course: int = 200, batch_size: int = 10) -> None:
    pack_data = load_existing_pack(prog)
    print(f"\n==================== {prog} ({len(prog_courses)} courses | target >= {target_per_course}) ====================")

    for idx, c_info in enumerate(prog_courses, start=1):
        code = c_info["code"]
        pack_items = pack_data.get(code, [])
        seen_stems = set(c_info["db_stems"])
        for p_item in pack_items:
            seen_stems.add(p_item["text"].strip().lower())

        # If pack_items already exist, they were generated on top of the initial 10-69 base DB count
        base_offset = max(0, int(c_info.get("base_db_count", 0)) - len(pack_items)) if pack_items else int(c_info.get("base_db_count", 0))
        current_total = base_offset + len(seen_stems)
        if current_total >= target_per_course:
            print(f"[{idx}/{len(prog_courses)}] {code}: OK ({current_total}/{target_per_course})")
            continue

        print(f"[{idx}/{len(prog_courses)}] {code} ({c_info['title'][:40]}): {current_total}/{target_per_course} -> need +{target_per_course - current_total}")
        stagnant_rounds = 0
        while (base_offset + len(seen_stems)) < target_per_course and stagnant_rounds < 5:
            need = min(batch_size, target_per_course - (base_offset + len(seen_stems)))
            ask = min(batch_size + 2, need + 2)
            sample_stems = [x["text"] for x in pack_items[-10:]]
            new_batch = call_llm_batch(c_info, prog, ask, sample_stems)

            accepted = []
            for rec in new_batch:
                key = rec["text"].strip().lower()
                if key not in seen_stems:
                    seen_stems.add(key)
                    pack_items.append(rec)
                    accepted.append(rec)
                    if (base_offset + len(seen_stems)) >= target_per_course:
                        break

            if accepted:
                append_to_pack(prog, accepted)
                stagnant_rounds = 0
                print(f"    +{len(accepted)} saved -> {base_offset + len(seen_stems)}/{target_per_course}")
            else:
                stagnant_rounds += 1
                print(f"    0 unique returned (stagnant {stagnant_rounds}/5)")

            time.sleep(0.8)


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

    print(f"Loaded {len(ENDPOINTS)} active LLM endpoint(s): {[e['name'] for e in ENDPOINTS]}")
    print("Snapshotting catalog from DB and closing DB connection...")
    catalog = snapshot_catalog_and_close_db()

    for p in targets:
        run_for_program(p, catalog.get(p, []), target_per_course=args.target)


if __name__ == "__main__":
    main()
