"""Idempotently import backend/question_imports/allied_batch*.json MCQ packs."""
from __future__ import annotations
import json, re, time
from pathlib import Path
from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import OperationalError, close_old_connections, transaction
from academics.models import Choice, Course, Question

def _batch_num(p: Path) -> int:
    m = re.search(r"allied_batch(\d+)", p.name)
    return int(m.group(1)) if m else 0

class Command(BaseCommand):
    help = "Import question_imports/allied_batch*.json files idempotently."

    def add_arguments(self, parser):
        parser.add_argument("--from", dest="from_batch", type=int, default=1)
        parser.add_argument("--file", dest="file_filter", type=str, default="")

    def handle(self, *args, **opts):
        import_dir = Path(settings.BASE_DIR) / "question_imports"
        files = sorted(import_dir.glob("allied_batch*.json"), key=_batch_num)
        files = [f for f in files if _batch_num(f) >= opts["from_batch"]]
        if opts["file_filter"]:
            files = [f for f in files if opts["file_filter"] in f.name]
        total_added = 0
        for path in files:
            data = json.loads(path.read_text(encoding="utf-8"))
            self.stdout.write(f"Processing {path.name}...")
            for code, items in data.items():
                for attempt in range(3):
                    try:
                        close_old_connections()
                        course = Course.objects.filter(code=code, is_published=True).first()
                        if not course:
                            self.stdout.write(self.style.WARNING(f"  SKIP {code}: not found"))
                            break
                        existing = {t.strip().lower() for t in Question.objects.filter(course=course).values_list("text", flat=True)}
                        valid = []
                        for it in items:
                            qt = it["text"].strip()
                            ch = it.get("choices", [])
                            if qt.lower() not in existing and ch and any(bool(c.get("is_correct")) for c in ch):
                                existing.add(qt.lower())
                                valid.append((qt, it.get("rationale", "").strip(), ch))
                        if valid:
                            with transaction.atomic():
                                q_objs = Question.objects.bulk_create([
                                    Question(course=course, text=qt, rationale=rat, is_published=True, review_status="APPROVED")
                                    for qt, rat, _ in valid
                                ])
                                c_objs = [
                                    Choice(question=q_obj, text=c["text"].strip(), is_correct=bool(c["is_correct"]), position=i)
                                    for q_obj, (_, _, ch) in zip(q_objs, valid)
                                    for i, c in enumerate(ch, start=1)
                                ]
                                Choice.objects.bulk_create(c_objs)
                        total_added += len(valid)
                        self.stdout.write(f"  {code}: +{len(valid)} new")
                        break
                    except OperationalError:
                        if attempt == 2: raise
                        time.sleep(2)
        self.stdout.write(self.style.SUCCESS(f"Done: +{total_added} total new MCQs."))
