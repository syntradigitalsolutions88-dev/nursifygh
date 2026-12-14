import re
from importlib import import_module
from django.core.management.base import BaseCommand
from django.db import transaction
from academics.models import Choice, Course, Question


FOCUS_COURSES = [
    ("GENERAL", "NMC-300", "RGN High-Yield N&MC Licensure Drill", "rgn_bank",
     "Top-tested N&MC RGN scenario, prioritization, pharmacology, and Ghana STG licensure MCQs."),
    ("MIDWIFERY", "NMC-300-M", "RM High-Yield N&MC Licensure Drill", "rm_bank",
     "Top-tested N&MC Midwifery emergency obstetric, partograph, neonatal, and Ghana STG MCQs."),
    ("PSYCHIATRIC", "NMC-300-P", "RPN High-Yield N&MC Licensure Drill", "rpn_bank",
     "Top-tested N&MC Mental Health, psychopharmacology, crisis, and Act 846 licensure MCQs."),
    ("COMMUNITY", "NMC-300-C", "CHN High-Yield N&MC Licensure Drill", "chn_bank",
     "Top-tested N&MC Community Health, EPI, IMCI, IDSR, nutrition, and CHPS licensure MCQs."),
    ("NAC", "NMC-300-NAC", "NAC High-Yield N&MC Licensure Drill", "nac_bank",
     "Top-tested N&MC NAC bedside fundamentals, IPC, vital signs, medication safety, and first-aid MCQs."),
    ("NAP", "NMC-300-NAP", "NAP High-Yield N&MC Licensure Drill", "nap_bank",
     "Top-tested N&MC NAP preventive care, cold chain, WASH, home visiting, and outreach MCQs."),
]


def _norm_choice(text):
    return re.sub(r"\s+", " ", (text or "").replace("\u2011", "-").replace("\u2010", "-").strip())


class Command(BaseCommand):
    help = "Seed modular high-yield Level 300 N&MC Focus Licensure Drill question banks across all 6 cadres."

    def add_arguments(self, parser):
        parser.add_argument(
            "--sync-choices",
            action="store_true",
            help="Update existing Choice text, rationale, and position in place (preserves Choice IDs and QuizAnswer history).",
        )

    def _sync_question_choices(self, question, choices, q_rat):
        existing = list(Choice.objects.filter(question=question).order_by("position", "id"))
        if len(existing) != 4 or sum(1 for c in existing if c.is_correct) != 1:
            return 0, True

        target = [(c_text, bool(is_corr), pos) for pos, (c_text, is_corr) in enumerate(choices, start=1)]

        # Pair correct -> correct first so historical QuizAnswer.selected_choice keeps is_correct=True
        old_corr = next(c for c in existing if c.is_correct)
        new_corr = next(t for t in target if t[1])
        pairs = [(old_corr, new_corr)]

        # Pair exact normalized wrong-text matches next (preserves reorder-only history)
        old_wrongs = [c for c in existing if not c.is_correct]
        new_wrongs = [t for t in target if not t[1]]
        used_old, used_new = set(), set()
        for i, ow in enumerate(old_wrongs):
            for j, nw in enumerate(new_wrongs):
                if j not in used_new and _norm_choice(ow.text) == _norm_choice(nw[0]):
                    pairs.append((ow, nw))
                    used_old.add(i)
                    used_new.add(j)
                    break
        rem_old = [ow for i, ow in enumerate(old_wrongs) if i not in used_old]
        rem_new = [nw for j, nw in enumerate(new_wrongs) if j not in used_new]
        pairs.extend(zip(rem_old, rem_new))

        changed = 0
        pos_changes = False
        for ch, (t_text, t_corr, t_pos) in pairs:
            t_rat = q_rat if t_corr else ""
            if ch.position != t_pos:
                pos_changes = True
            if ch.text != t_text or ch.is_correct != t_corr or ch.position != t_pos or ch.rationale != t_rat:
                changed += 1

        if changed == 0:
            return 0, False

        with transaction.atomic():
            if pos_changes:
                for idx, (ch, *_) in enumerate(pairs, start=1):
                    ch.position = 1000 + idx
                Choice.objects.bulk_update([ch for ch, *_ in pairs], ["position"])
            for ch, (t_text, t_corr, t_pos) in pairs:
                ch.text = t_text
                ch.is_correct = t_corr
                ch.position = t_pos
                ch.rationale = q_rat if t_corr else ""
            Choice.objects.bulk_update([ch for ch, *_ in pairs], ["text", "is_correct", "position", "rationale"])
        return changed, False

    def handle(self, *args, **options):
        sync_choices = options.get("sync_choices", False)
        total_new = 0
        total_existing = 0
        total_choices_updated = 0
        total_skipped = 0

        for program, code, title, module_name, desc in FOCUS_COURSES:
            try:
                mod = import_module(f"academics.management.commands.nmc_focus_banks.{module_name}")
                questions = getattr(mod, "QUESTIONS", [])
            except ModuleNotFoundError:
                self.stdout.write(f"Skipping {code}: {module_name}.py not added yet.")
                continue

            course, _ = Course.objects.update_or_create(
                code=code,
                level=300,
                defaults={
                    "title": title,
                    "description": f"[N&MC Focus Hub • Level 300] {desc}",
                    "category": "N&MC Focus",
                    "program": program,
                    "semester": "S2",
                    "is_published": True,
                },
            )

            created_here = 0
            updated_here = 0
            for q_text, q_rat, choices in questions:
                assert len(choices) == 4, f"Need 4 choices: {q_text}"
                assert sum(1 for _, ok in choices if ok) == 1, f"Need 1 correct choice: {q_text}"

                question, q_created = Question.objects.get_or_create(
                    course=course,
                    text=q_text,
                    defaults={
                        "rationale": q_rat,
                        "is_published": True,
                        "review_status": "APPROVED",
                    },
                )
                if q_created:
                    created_here += 1
                    total_new += 1
                else:
                    total_existing += 1
                    if not question.is_published or question.review_status != "APPROVED":
                        question.is_published = True
                        question.review_status = "APPROVED"
                        question.save(update_fields=["is_published", "review_status"])

                existing_choices = Choice.objects.filter(question=question)
                if not sync_choices and existing_choices.filter(text__startswith="Wait—").exists():
                    existing_choices.delete()
                if not Choice.objects.filter(question=question).exists():
                    for pos, (c_text, is_corr) in enumerate(choices, start=1):
                        Choice.objects.create(
                            question=question,
                            text=c_text,
                            is_correct=is_corr,
                            rationale=q_rat if is_corr else "",
                            position=pos,
                        )
                elif sync_choices:
                    n_upd, skipped = self._sync_question_choices(question, choices, q_rat)
                    updated_here += n_upd
                    total_choices_updated += n_upd
                    if skipped:
                        total_skipped += 1
                        self.stdout.write(self.style.WARNING(f"  Skipped choices for {code} q={question.id} (unexpected choice count/key)"))

            self.stdout.write(
                f"  {code}: {len(questions)} bank items ({created_here} new, {updated_here} choices updated)"
            )

        self.stdout.write(
            self.style.SUCCESS(
                f"N&MC Focus Bank sync done: {total_new} new MCQs created, {total_existing} already present, "
                f"{total_choices_updated} choices updated, {total_skipped} skipped."
            )
        )
