"""Bulk-import compressed .jsonl.gz MCQ expansion packs idempotently (fast on Render)."""

from __future__ import annotations

import gzip
import json
from collections import defaultdict
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction

from academics.models import Choice, Course, Question


class Command(BaseCommand):
    help = "Bulk-import question_imports/mega_200_expansion/*.jsonl.gz idempotently."

    def handle(self, *args, **opts):
        pack_dir = Path(settings.BASE_DIR) / "question_imports" / "mega_200_expansion"
        if not pack_dir.exists():
            self.stdout.write("No mega_200_expansion directory yet; skipping.")
            return

        files = sorted(pack_dir.glob("*.jsonl.gz"))
        if not files:
            self.stdout.write("No .jsonl.gz packs found in mega_200_expansion; skipping.")
            return

        courses_by_code = {
            c.code.strip().upper(): c
            for c in Course.objects.filter(is_published=True)
        }

        total_added = 0
        for fp in files:
            self.stdout.write(f"Bulk-importing {fp.name}...")
            by_code = defaultdict(list)
            with gzip.open(fp, "rt", encoding="utf-8") as fh:
                for line in fh:
                    line = line.strip()
                    if not line:
                        continue
                    rec = json.loads(line)
                    code = str(rec.get("course_code", "")).strip().upper()
                    if code:
                        by_code[code].append(rec)

            for code, items in by_code.items():
                course = courses_by_code.get(code)
                if not course:
                    self.stdout.write(self.style.WARNING(f"  SKIP {code}: course not seeded"))
                    continue

                existing = {
                    t.strip().lower()
                    for t in Question.objects.filter(course=course).values_list("text", flat=True)
                }

                to_create_q = []
                pending_choices = []
                for item in items:
                    qt = str(item.get("text", "")).strip()
                    choices = item.get("choices") or []
                    if not qt or qt.lower() in existing:
                        continue
                    if len(choices) < 2 or not any(bool(c.get("is_correct")) for c in choices):
                        continue
                    existing.add(qt.lower())
                    q_obj = Question(
                        course=course,
                        text=qt,
                        rationale=str(item.get("rationale", "")).strip(),
                        is_published=True,
                        review_status="APPROVED",
                    )
                    to_create_q.append(q_obj)
                    pending_choices.append(choices)

                if not to_create_q:
                    continue

                with transaction.atomic():
                    created_qs = Question.objects.bulk_create(to_create_q, batch_size=500)
                    choice_objs = []
                    for q_obj, choices in zip(created_qs, pending_choices):
                        for pos, c in enumerate(choices, start=1):
                            choice_objs.append(
                                Choice(
                                    question=q_obj,
                                    text=str(c.get("text", "")).strip(),
                                    is_correct=bool(c.get("is_correct")),
                                    position=pos,
                                )
                            )
                    Choice.objects.bulk_create(choice_objs, batch_size=2000)

                total_added += len(created_qs)
                self.stdout.write(f"  {code}: +{len(created_qs)} MCQs")

        self.stdout.write(self.style.SUCCESS(f"import_200_expansion done: +{total_added} new MCQs."))
