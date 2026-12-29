"""
Eliminates longest-answer bias across existing published MCQs by expanding overly short
distractors to match the clinical detail and character length of the correct answer,
while preserving Choice IDs, positions, and student attempt history.
"""
from __future__ import annotations

import argparse
import json
import os
import re
import sys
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
        if line and not line.startswith("#") and "=" in line:
            k, v = line.split("=", 1)
            os.environ.setdefault(k.strip(), v.strip().strip('"').strip("'"))

os.environ.setdefault("DJANGO_SETTINGS_MODULE", "nursify_core.settings")
import django
django.setup()

from django.db import close_old_connections, connection
from academics.models import Choice, Course, Question
from scripts.generate_200_expansion import ENDPOINTS, acquire_endpoint, parse_retry_seconds, release_endpoint


def fetch_biased_questions(prog: str, min_gap: int, limit: int) -> list[dict]:
    close_old_connections()
    c_tbl, q_tbl, ch_tbl = Course._meta.db_table, Question._meta.db_table, Choice._meta.db_table
    sql = f"""
        SELECT q.id, c.code, q.text
        FROM {q_tbl} q
        JOIN {c_tbl} c ON q.course_id = c.id
        JOIN {ch_tbl} ch ON ch.question_id = q.id
        WHERE q.is_published = TRUE
          AND c.is_published = TRUE
          AND UPPER(TRIM(c.program)) = %s
        GROUP BY q.id, c.code, q.text
        HAVING COUNT(ch.id) = 4
           AND SUM(CASE WHEN ch.is_correct THEN 1 ELSE 0 END) = 1
           AND MAX(CASE WHEN ch.is_correct THEN LENGTH(TRIM(ch.text)) ELSE 0 END)
               > MAX(CASE WHEN NOT ch.is_correct THEN LENGTH(TRIM(ch.text)) ELSE 0 END) + %s
        ORDER BY c.code, q.id
        LIMIT %s;
    """
    with connection.cursor() as cur:
        cur.execute(sql, [prog.upper(), min_gap, limit])
        rows = cur.fetchall()

    qids = [r[0] for r in rows]
    choices_by_q: dict = {}
    for i in range(0, len(qids), 500):
        for ch in Choice.objects.filter(question_id__in=qids[i:i+500]).order_by("position", "id"):
            choices_by_q.setdefault(ch.question_id, []).append(ch)

    items = []
    for qid, code, qtext in rows:
        chs = choices_by_q.get(qid, [])
        if len(chs) == 4:
            corr = next((c for c in chs if c.is_correct), None)
            wrongs = [c for c in chs if not c.is_correct]
            if corr and len(wrongs) == 3:
                items.append({"qid": qid, "code": code, "text": qtext, "corr": corr, "wrongs": wrongs})
    return items


def rewrite_batch(batch: list[dict]) -> int:
    payload_items = []
    for idx, item in enumerate(batch):
        corr_txt = item["corr"].text.strip()
        payload_items.append({
            "idx": idx,
            "stem": item["text"].strip(),
            "correct_answer": corr_txt,
            "target_chars": len(corr_txt),
            "distractors": [w.text.strip() for w in item["wrongs"]],
        })

    sys_prompt = (
        "You are a Ghanaian health sciences psychometrician (N&MC Ghana, AHPC, MDC). "
        "For each MCQ item, rewrite ONLY the 3 distractors so each distractor is a plausible clinical misconception "
        "with roughly the SAME character length and level of detail as `correct_answer` (within +/- 15 characters), "
        "while remaining 100% clinically incorrect and distinct from `correct_answer` and from each other. "
        "Return ONLY valid JSON: {\"items\": [{\"idx\": 0, \"distractors\": [\"...\", \"...\", \"...\"]}]}."
    )
    user_prompt = json.dumps({"items": payload_items}, ensure_ascii=False)

    for _ in range(len(ENDPOINTS) * 2 + 4):
        ep = acquire_endpoint()
        try:
            if ep["type"] in ("gemini", "vertex_express"):
                url = (
                    f"https://aiplatform.googleapis.com/v1/publishers/google/models/{ep['model']}:generateContent?key={ep['key']}"
                    if ep["type"] == "vertex_express"
                    else f"https://generativelanguage.googleapis.com/v1beta/models/{ep['model']}:generateContent"
                )
                headers = {"Content-Type": "application/json"}
                if ep["type"] != "vertex_express":
                    headers["x-goog-api-key"] = ep["key"]
                gen_cfg = {"temperature": 0.4, "responseMimeType": "application/json"}
                if "2.5-flash" in ep["model"] and "lite" not in ep["model"]:
                    gen_cfg["thinkingConfig"] = {"thinkingBudget": 0}
                body_bytes = json.dumps({
                    "contents": [{"role": "user", "parts": [{"text": sys_prompt + "\n\n" + user_prompt}]}],
                    "generationConfig": gen_cfg,
                }).encode("utf-8")
            else:
                url = ep["url"]
                headers = {"Authorization": f"Bearer {ep['key']}", "Content-Type": "application/json", "User-Agent": "NursifyGH-Debias/1.0"}
                body_bytes = json.dumps({
                    "model": ep["model"],
                    "temperature": 0.4,
                    "max_tokens": 2200,
                    "messages": [{"role": "system", "content": sys_prompt}, {"role": "user", "content": user_prompt}],
                }).encode("utf-8")

            req = urllib.request.Request(url, data=body_bytes, headers=headers, method="POST")
            with urllib.request.urlopen(req, timeout=35) as resp:
                raw = json.loads(resp.read().decode("utf-8"))
            txt = (
                raw["candidates"][0]["content"]["parts"][0]["text"]
                if ep["type"] in ("gemini", "vertex_express")
                else raw["choices"][0]["message"]["content"]
            )
            txt = re.sub(r"^```(?:json)?\s*|\s*```$", "", txt.strip())
            parsed = json.loads(txt)
            out_items = parsed.get("items", [])

            to_update = []
            for entry in out_items:
                i = entry.get("idx")
                new_d = entry.get("distractors")
                if not isinstance(i, int) or not (0 <= i < len(batch)) or not isinstance(new_d, list) or len(new_d) != 3:
                    continue
                clean_d = [str(x).strip() for x in new_d if str(x).strip()]
                corr_low = batch[i]["corr"].text.strip().lower()
                if len(clean_d) == 3 and len({x.lower() for x in clean_d}) == 3 and corr_low not in {x.lower() for x in clean_d}:
                    for w_obj, new_txt in zip(batch[i]["wrongs"], clean_d):
                        w_obj.text = new_txt
                        to_update.append(w_obj)

            if to_update:
                close_old_connections()
                Choice.objects.bulk_update(to_update, ["text"])
                ep["fail_streak"] = 0
                release_endpoint(ep, 5.0 if ep["type"] in ("gemini", "vertex_express") else 2.0)
                return len(to_update) // 3

            ep["fail_streak"] = ep.get("fail_streak", 0) + 1
            release_endpoint(ep, 10.0)
        except urllib.error.HTTPError as e:
            err_body = e.read().decode("utf-8", errors="ignore")
            low_err = err_body.lower()
            ep["fail_streak"] = ep.get("fail_streak", 0) + 1
            if e.code in (400, 401, 403, 404):
                cd = 86400
            elif "tokens per day" in low_err or "tpd" in low_err or "per day" in low_err:
                cd = 1800
            else:
                cd = parse_retry_seconds(err_body, 20)
            release_endpoint(ep, cd)
        except Exception:
            ep["fail_streak"] = ep.get("fail_streak", 0) + 1
            release_endpoint(ep, 10.0)
    return 0


def main():
    parser = argparse.ArgumentParser()
    parser.add_argument("--programs", nargs="+", required=True, help="e.g. CMH MIDWIFERY COMMUNITY GENERAL")
    parser.add_argument("--min-gap", type=int, default=18, help="Min char gap (correct - longest distractor)")
    parser.add_argument("--limit", type=int, default=600, help="Max biased questions per programme to equalize")
    parser.add_argument("--batch-size", type=int, default=6)
    parser.add_argument("--workers", type=int, default=2)
    args = parser.parse_args()

    for prog in args.programs:
        items = fetch_biased_questions(prog, args.min_gap, args.limit)
        print(f"[{prog}] Found {len(items)} questions with longest-answer bias (gap > {args.min_gap} chars).", flush=True)
        if not items:
            continue
        batches = [items[i:i+args.batch_size] for i in range(0, len(items), args.batch_size)]
        fixed = 0
        with ThreadPoolExecutor(max_workers=args.workers) as pool:
            futs = [pool.submit(rewrite_batch, b) for b in batches]
            for fut in as_completed(futs):
                fixed += fut.result()
                print(f"  [{prog}] Equalized {fixed}/{len(items)} questions...", flush=True)


if __name__ == "__main__":
    main()
