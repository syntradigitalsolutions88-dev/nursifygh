"""Idempotently import all backend/question_imports/allied_batch*.json MCQ packs."""

from __future__ import annotations

import json
from pathlib import Path

from django.conf import settings
from django.core.management.base import BaseCommand
from django.db import transaction

from academics.models import Choice, Course, Question


class Command(BaseCommand):
    help = "Import all question_imports/allied_batch*.json files idempotently (safe on Render)."

    def handle(self, *args, **opts):
        import_dir = Path(settings.BASE_DIR) / "question_imports"
        files = sorted(import_dir.glob("allied_batch*.json"))
        if not files:
            self.stdout.write(self.style.WARNING(f"No allied_batch*.json files found in {import_dir}"))
            return

        total_added = 0
        for path in files:
            data = json.loads(path.read_text(encoding="utf-8"))
            self.stdout.write(f"Processing {path.name}...")
            for code, items in data.items():
                course = Course.objects.filter(code=code, is_published=True).first()
                if not course:
                    self.stdout.write(self.style.WARNING(f"  SKIP {code}: course not found (run seed_allied_curriculum first)"))
                    continue

                existing = {
                    txt.strip().lower()
                    for txt in Question.objects.filter(course=course).values_list("text", flat=True)
                }
                added = 0
                skipped_invalid = 0
                for item in items:
                    qt = item["text"].strip()
                    choices = item.get("choices", [])
                    if qt.lower() in existing:
                        continue
                    if not choices or not any(bool(c.get("is_correct")) for c in choices):
                        skipped_invalid += 1
                        continue
                    with transaction.atomic():
                        q_obj = Question.objects.create(
                            course=course,
                            text=qt,
                            rationale=item.get("rationale", "").strip(),
                            is_published=True,
                            review_status="APPROVED",
                        )
                        Choice.objects.bulk_create([
                            Choice(
                                question=q_obj,
                                text=c["text"].strip(),
                                is_correct=bool(c["is_correct"]),
                                position=i,
                            )
                            for i, c in enumerate(choices, start=1)
                        ])
                    existing.add(qt.lower())
                    added += 1

                total_added += added
                approved = course.questions.filter(is_published=True, review_status="APPROVED").count()
                extra = f", invalid={skipped_invalid}" if skipped_invalid else ""
                self.stdout.write(f"  {code}: +{added} new{extra} (approved={approved})")

        self.stdout.write(self.style.SUCCESS(f"import_allied_batches done: +{total_added} total new MCQs."))
