"""
Overnight-resilient, parallel multi-provider MCQ generator (Groq multi-model + Vertex/Gemini)
to bring every course across all 13 NursifyGH programmes up to >= 200 approved questions.
"""

from __future__ import annotations

import argparse
import gzip
import json
import os
import random
import re
import socket
import subprocess
import sys
import threading
import time
import urllib.error
import urllib.request
from concurrent.futures import ThreadPoolExecutor, as_completed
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

from django.db import close_old_connections, connection
from django.db.models import Count, Q
from academics.models import Course

PACK_DIR = BASE_DIR / "question_imports" / "mega_200_expansion"
PACK_DIR.mkdir(parents=True, exist_ok=True)
COUNTS_CACHE_FP = PACK_DIR / "_db_counts_cache.json"

ALIAS = {
    "GENERAL": "RGN",
    "MIDWIFERY": "RM",
    "PSYCHIATRIC": "RPN",
    "COMMUNITY": "CHN",
    "HEP": "HP",
    "MLT": "MLS",
}

ALLIED_PROGS = ["DCE", "HP", "CMH", "NUT", "HIM", "PA", "MLS"]
NMC_PROGS = ["RPN", "CHN", "RM", "RGN", "NAC", "NAP"]
ALL_PROGS = ALLIED_PROGS + NMC_PROGS

_EP_LOCK = threading.Lock()
_FILE_LOCK = threading.Lock()
_IMPORT_LOCK = threading.Lock()
_EP_IDX = 0
_UNSYNCED_COUNTS: dict[str, int] = {}


def build_endpoints() -> list[dict]:
    endpoints = []
    seen_keys: set[str] = set()

    groq_models = [
        "openai/gpt-oss-120b",
        "openai/gpt-oss-20b",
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
                "in_flight": 0,
                "fail_streak": 0,
            })

    gemini_models = [
        "gemini-2.5-flash",
        "gemini-2.5-flash-lite",
        "gemini-2.0-flash",
    ]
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
                    "in_flight": 0,
                    "fail_streak": 0,
                })

    return endpoints


ENDPOINTS = build_endpoints()


def norm_prog(raw: str) -> str:
    up = str(raw or "").strip().upper()
    return ALIAS.get(up, up)


def wait_for_internet(host: str = "api.groq.com") -> None:
    while True:
        try:
            socket.gethostbyname(host)
            return
        except Exception:
            print(f"    Waiting for internet/DNS ({host})...", flush=True)
            time.sleep(8)


def run_import_with_retry(prog: str) -> None:
    pack_fp = PACK_DIR / f"{prog}.jsonl.gz"
    if not pack_fp.exists():
        return
    with _IMPORT_LOCK:
        for attempt in range(1, 12):
            wait_for_internet("aws-0-eu-west-1.pooler.supabase.com")
            print(f"--> Syncing {prog}.jsonl.gz to Supabase (attempt {attempt}/11)...", flush=True)
            res = subprocess.run(
                [sys.executable, str(BASE_DIR / "manage.py"), "import_200_expansion", "--program", prog],
                check=False,
            )
            if res.returncode == 0:
                _UNSYNCED_COUNTS[prog] = 0
                return
            time.sleep(6)
        print(f"WARNING: Sync for {prog} deferred; local .jsonl.gz is safely saved.", flush=True)


def fetch_program_courses(prog: str) -> list[dict]:
    for attempt in range(1, 12):
        try:
            wait_for_internet("aws-0-eu-west-1.pooler.supabase.com")
            close_old_connections()
            courses = list(
                Course.objects.filter(is_published=True)
                .annotate(db_q=Count("questions", filter=Q(questions__is_published=True)))
                .order_by("level", "semester", "code")
            )
            items = []
            for c in courses:
                if norm_prog(c.program) == prog:
                    items.append({
                        "id": str(c.id),
                        "code": c.code.strip().upper(),
                        "title": c.title.strip(),
                        "level": c.level,
                        "semester": c.semester,
                        "description": (c.description or c.title)[:350],
                        "db_q": int(c.db_q or 0),
                    })
            items.sort(key=lambda x: (x["db_q"], int(x["level"] or 0), str(x["semester"]), x["code"]))
            connection.close()
            cache = json.loads(COUNTS_CACHE_FP.read_text("utf-8")) if COUNTS_CACHE_FP.exists() else {}
            cache[prog] = items
            COUNTS_CACHE_FP.write_text(json.dumps(cache, ensure_ascii=False), encoding="utf-8")
            return items
        except Exception as exc:
            print(f"DB count query attempt {attempt}/12 failed ({exc}); retrying in 5s...", flush=True)
            time.sleep(5)
    if COUNTS_CACHE_FP.exists():
        cache = json.loads(COUNTS_CACHE_FP.read_text("utf-8"))
        if prog in cache:
            print(f"Using cached catalog counts for {prog} while DB is unreachable.", flush=True)
            return cache[prog]
    raise RuntimeError("Could not connect to Supabase to count course questions.")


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


def append_to_pack(prog: str, records: list[dict], auto_import: bool = False) -> None:
    if not records:
        return
    fp = PACK_DIR / f"{prog}.jsonl.gz"
    should_flush = False
    with _FILE_LOCK:
        with gzip.open(fp, "at", encoding="utf-8") as fh:
            for rec in records:
                fh.write(json.dumps(rec, ensure_ascii=False) + "\n")
        _UNSYNCED_COUNTS[prog] = _UNSYNCED_COUNTS.get(prog, 0) + len(records)
        if auto_import and _UNSYNCED_COUNTS[prog] >= 120:
            _UNSYNCED_COUNTS[prog] = 0
            should_flush = True
    if should_flush:
        run_import_with_retry(prog)


def extract_mcq_objects(raw_text: str) -> list[dict]:
    txt = re.sub(r"<think>[\s\S]*?</think>", "", raw_text).strip()
    if txt.startswith("```"):
        txt = re.sub(r"^```(?:json)?\s*|\s*```$", "", txt).strip()

    try:
        m_obj = re.search(r"\{[\s\S]*\}", txt)
        parsed = json.loads(m_obj.group(0) if m_obj else txt)
        if isinstance(parsed, dict):
            for k in ("questions", "mcqs", "items", "data"):
                if isinstance(parsed.get(k), list):
                    return parsed[k]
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
            if isinstance(obj, dict) and ("text" in obj or "question" in obj) and ("choices" in obj or "options" in obj):
                salvaged.append(obj)
                idx = end_idx
                continue
        except Exception:
            pass
        idx = brace + 1
    return salvaged


def normalize_mcq(item: dict, course_code: str) -> dict | None:
    if not isinstance(item, dict):
        return None
    qt = str(item.get("text") or item.get("question") or item.get("stem") or "").strip()
    rat = str(item.get("rationale") or item.get("explanation") or "").strip()
    raw_choices = item.get("choices") or item.get("options") or []
    if len(qt) < 20 or not isinstance(raw_choices, list) or len(raw_choices) != 4:
        return None

    clean_choices = []
    true_cnt = 0
    ans_key = str(item.get("answer") or item.get("correct_answer") or "").strip()

    for idx, c in enumerate(raw_choices):
        if isinstance(c, dict):
            ct = str(c.get("text") or c.get("option") or c.get("label") or "").strip()
            isc = bool(c.get("is_correct") or c.get("correct"))
        elif isinstance(c, str):
            ct = c.strip()
            letter = ["A", "B", "C", "D"][idx]
            isc = (ans_key.upper() == letter) or (ans_key.lower() == ct.lower())
        else:
            continue
        if ct:
            clean_choices.append({"text": ct, "is_correct": isc})
            if isc:
                true_cnt += 1

    if len(clean_choices) == 4 and true_cnt == 1:
        corr_len = max(len(c["text"]) for c in clean_choices if c["is_correct"])
        max_wrong_len = max(len(c["text"]) for c in clean_choices if not c["is_correct"])
        if corr_len > max_wrong_len + 25 and corr_len > max_wrong_len * 1.4:
            return None
        random.shuffle(clean_choices)
        return {
            "course_code": course_code,
            "text": qt,
            "rationale": rat,
            "choices": clean_choices,
        }
    return None


def acquire_endpoint() -> dict:
    global _EP_IDX
    last_log = 0.0
    while True:
        with _EP_LOCK:
            now = time.time()
            ready = [ep for ep in ENDPOINTS if ep["in_flight"] == 0 and ep["cooldown_until"] <= now]
            if ready:
                ep = ready[_EP_IDX % len(ready)]
                _EP_IDX += 1
                ep["in_flight"] = 1
                return ep

            in_flight_cnt = sum(ep["in_flight"] for ep in ENDPOINTS)
            idle_eps = [ep for ep in ENDPOINTS if ep["in_flight"] == 0]
            if in_flight_cnt == 0 and idle_eps and all((ep["cooldown_until"] - now) > 43200 for ep in idle_eps):
                raise RuntimeError("All endpoints are disabled (401/403/404).")
            soonest = min((ep["cooldown_until"] for ep in idle_eps), default=now + 5.0)
            wait_s = max(1.0, soonest - now)

        if wait_s > 30 and (time.time() - last_log > 30):
            mins = int(wait_s // 60)
            secs = int(wait_s % 60)
            print(f"    [Overnight standby] Waiting {mins}m {secs}s for API quota/cooldown reset...", flush=True)
            last_log = time.time()
        time.sleep(min(15.0, wait_s))


def release_endpoint(ep: dict, cooldown_s: float) -> None:
    with _EP_LOCK:
        ep["in_flight"] = 0
        ep["cooldown_until"] = time.time() + cooldown_s


def parse_retry_seconds(err_body: str, default_cd: int = 22) -> int:
    m = re.search(r"(?:try again|retry)\s+in\s+(\d+(?:\.\d+)?)\s*s", err_body, re.IGNORECASE)
    if m:
        return max(5, min(85, int(float(m.group(1))) + 2))
    return default_cd


def call_llm_batch(course_info: dict, prog_code: str, count: int, avoid_samples: list[str]) -> list[dict]:
    avoid_block = ""
    if avoid_samples:
        trimmed = [s[:65].replace('"', "'") for s in avoid_samples[-6:]]
        avoid_block = "\nDo NOT repeat these stems:\n- " + "\n- ".join(trimmed)

    system_msg = (
        "You are a Ghanaian health licensing examiner (N&MC Ghana, AHPC Act 857, MDC, Ghana STG). "
        "Return ONLY valid JSON: {\"questions\": [{\"text\": \"...\", \"rationale\": \"...\", "
        "\"choices\": [{\"text\": \"...\", \"is_correct\": true}, {\"text\": \"...\", \"is_correct\": false}, "
        "{\"text\": \"...\", \"is_correct\": false}, {\"text\": \"...\", \"is_correct\": false}]}]}. "
        "Write realistic Ghanaian clinical/community scenarios (never start stems with Case 1 or Assessment 1). "
        "CRITICAL ANTI-GUESSING RULE: Make all 4 choices parallel in structure and nearly identical in character/word length—never make the correct answer longer or more detailed than the 3 distractors, and avoid all/none of the above. "
        "Include a concise 1-sentence rationale and avoid double quotes inside text values."
    )

    user_msg = (
        f"Write {count} distinct 4-option MCQs for {prog_code} Level {course_info['level']} {course_info['semester']} "
        f"({course_info['code']}: {course_info['title']}). "
        f"Topics: {course_info['description']}.{avoid_block}"
    )

    api_attempts = 0
    max_attempts = len(ENDPOINTS) * 3 + 6
    while api_attempts < max_attempts:
        ep = acquire_endpoint()
        try:
            if ep["type"] in ("gemini", "vertex_express"):
                if ep["type"] == "vertex_express":
                    url = f"[https://aiplatform.googleapis.com/v1/publishers/google/models/](https://aiplatform.googleapis.com/v1/publishers/google/models/){ep['model']}:generateContent?key={ep['key']}"
                    headers = {"Content-Type": "application/json"}
                else:
                    url = f"[https://generativelanguage.googleapis.com/v1beta/models/](https://generativelanguage.googleapis.com/v1beta/models/){ep['model']}:generateContent"
                    headers = {"Content-Type": "application/json", "x-goog-api-key": ep["key"]}

                gen_cfg: dict = {"temperature": 0.75, "responseMimeType": "application/json"}
                if "2.5-flash" in ep["model"] and "lite" not in ep["model"]:
                    gen_cfg["thinkingConfig"] = {"thinkingBudget": 0}
                payload = {
                    "contents": [{"role": "user", "parts": [{"text": system_msg + "\n\n" + user_msg}]}],
                    "generationConfig": gen_cfg,
                }
                req = urllib.request.Request(
                    url,
                    data=json.dumps(payload).encode("utf-8"),
                    headers=headers,
                    method="POST",
                )
                with urllib.request.urlopen(req, timeout=30) as resp:
                    body = json.loads(resp.read().decode("utf-8"))
                content = body["candidates"][0]["content"]["parts"][0]["text"]
            else:
                payload = {
                    "model": ep["model"],
                    "temperature": 0.75,
                    "max_tokens": 1800,
                    "messages": [
                        {"role": "system", "content": system_msg},
                        {"role": "user", "content": user_msg},
                    ],
                }
                if "gpt-oss" in ep["model"]:
                    payload["reasoning_effort"] = "low"
                req = urllib.request.Request(
                    ep["url"],
                    data=json.dumps(payload).encode("utf-8"),
                    headers={
                        "Authorization": f"Bearer {ep['key']}",
                        "Content-Type": "application/json",
                        "User-Agent": "NursifyGH-OvernightBuilder/6.0",
                    },
                    method="POST",
                )
                with urllib.request.urlopen(req, timeout=30) as resp:
                    body = json.loads(resp.read().decode("utf-8"))
                content = body["choices"][0]["message"]["content"] or ""

            api_attempts += 1
            raw_list = extract_mcq_objects(content)
            valid = [m for m in (normalize_mcq(it, course_info["code"]) for it in raw_list) if m]
            if valid:
                ep["fail_streak"] = 0
                release_endpoint(ep, 5.0 if ep["type"] in ("gemini", "vertex_express") else 2.0)
                return valid

            ep["fail_streak"] = ep.get("fail_streak", 0) + 1
            cd = 1800 if ep["fail_streak"] >= 3 else 10
            print(f"    [{ep['name']}] 0 parsed -> cd {cd}s", flush=True)
            release_endpoint(ep, cd)
        except urllib.error.HTTPError as e:
            api_attempts += 1
            err_body = e.read().decode("utf-8", errors="ignore")
            low_err = err_body.lower()
            ep["fail_streak"] = ep.get("fail_streak", 0) + 1
            if e.code in (400, 401, 403, 404):
                cd = 86400
                msg = f"disabled ({e.code})"
            elif e.code == 413:
                ep["fail_streak"] = max(0, ep.get("fail_streak", 0) - 1)
                cd = 15
                msg = "cd 15s (TPM window)"
            elif "tokens per day" in low_err or "tpd" in low_err or "per day" in low_err or "perday" in low_err:
                cd = 1800
                msg = "parked 30m (daily quota)"
            elif ep["fail_streak"] >= 8:
                cd = 1800
                msg = "parked 30m (repeated 429)"
            else:
                cd = parse_retry_seconds(err_body, 22 if e.code == 429 else 10)
                msg = f"cd {cd}s"
            print(f"    [{ep['name']}] HTTP {e.code} -> {msg}", flush=True)
            release_endpoint(ep, cd)
        except urllib.error.URLError:
            release_endpoint(ep, 5.0)
            wait_for_internet()
        except Exception as e:
            api_attempts += 1
            ep["fail_streak"] = ep.get("fail_streak", 0) + 1
            cd = 1800 if ep["fail_streak"] >= 3 else 10
            print(f"    [{ep['name']}] Timeout/Err ({str(e)[:45]}) -> cd {cd}s", flush=True)
            release_endpoint(ep, cd)
    return []


def process_course(idx: int, total_courses: int, prog: str, c_info: dict, pack_items: list[dict], target: int, batch_size: int, auto_import: bool) -> None:
    code = c_info["code"]
    db_q = c_info["db_q"]
    if db_q >= 200:
        print(f"[{idx}/{total_courses}] {code}: OK ({db_q}/200)", flush=True)
        return

    seen_stems = {p["text"].strip().lower() for p in pack_items}
    added_this_run = 0
    needed = target - db_q

    print(f"[{idx}/{total_courses}] {code} ({c_info['title'][:38]}): DB={db_q}/200 -> generating +{needed}", flush=True)
    stagnant = 0
    while added_this_run < needed and stagnant < 6:
        rem = needed - added_this_run
        ask = min(batch_size, rem + 1)
        sample_stems = [x["text"] for x in pack_items[-10:]]
        new_batch = call_llm_batch(c_info, prog, ask, sample_stems)

        accepted = []
        for rec in new_batch:
            key = rec["text"].strip().lower()
            if key not in seen_stems:
                seen_stems.add(key)
                pack_items.append(rec)
                accepted.append(rec)
                added_this_run += 1
                if added_this_run >= needed:
                    break

        if accepted:
            append_to_pack(prog, accepted, auto_import=auto_import)
            stagnant = 0
            print(f"  [{code}] +{len(accepted)} -> ~{db_q + added_this_run}/200", flush=True)
        else:
            stagnant += 1
            print(f"  [{code}] 0 unique (stagnant {stagnant}/6)", flush=True)


def run_for_program(prog: str, target_per_course: int = 205, batch_size: int = 12, workers: int = 2, auto_import: bool = False) -> None:
    if auto_import and (PACK_DIR / f"{prog}.jsonl.gz").exists():
        run_import_with_retry(prog)

    prog_courses = fetch_program_courses(prog)
    under = [c for c in prog_courses if c["db_q"] < 200]
    print(f"\n==================== {prog} ({len(prog_courses)} courses | {len(under)} under 200 | workers={workers}) ====================", flush=True)
    if not under:
        return

    pack_data = load_existing_pack(prog)
    with ThreadPoolExecutor(max_workers=workers) as pool:
        futures = [
            pool.submit(
                process_course,
                idx,
                len(prog_courses),
                prog,
                c_info,
                pack_data.setdefault(c_info["code"], []),
                target_per_course,
                batch_size,
                auto_import,
            )
            for idx, c_info in enumerate(prog_courses, start=1)
        ]
        for fut in as_completed(futures):
            fut.result()

    if auto_import:
        run_import_with_retry(prog)


def print_final_summary() -> None:
    print("\n================ FINAL SUPABASE COVERAGE SUMMARY ================", flush=True)
    close_old_connections()
    for p in ALL_PROGS:
        courses = [c for c in Course.objects.filter(is_published=True).annotate(q=Count("questions", filter=Q(questions__is_published=True))) if norm_prog(c.program) == p]
        under = [c for c in courses if c.q < 200]
        print(f"  {p:<4}: {len(courses) - len(under)}/{len(courses)} courses >= 200 MCQs (under 200: {len(under)})", flush=True)


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--programs", nargs="+", help="e.g. DCE HP CMH")
    parser.add_argument("--allied", action="store_true", help="Run all 7 Allied Health & PA programmes")
    parser.add_argument("--nmc", action="store_true", help="Run all 6 N&MC programmes")
    parser.add_argument("--all", action="store_true", help="Run all 13 programmes")
    parser.add_argument("--target", type=int, default=205, help="Target questions per course (default 205)")
    parser.add_argument("--workers", type=int, default=2, help="Concurrent worker threads (default 2)")
    parser.add_argument("--batch-size", type=int, default=12, help="Questions requested per LLM call (default 12)")
    parser.add_argument("--auto-import", action="store_true", help="Import each programme into DB right after generation")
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
        targets = ALL_PROGS

    print(f"Loaded {len(ENDPOINTS)} LLM endpoint(s) across {args.workers} parallel workers.", flush=True)
    for p in targets:
        run_for_program(
            p,
            target_per_course=args.target,
            batch_size=args.batch_size,
            workers=args.workers,
            auto_import=args.auto_import,
        )
    print_final_summary()


if __name__ == "__main__":
    main()
