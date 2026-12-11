from importlib import import_module
from django.core.management.base import BaseCommand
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


class Command(BaseCommand):
    help = "Seed modular high-yield Level 300 N&MC Focus Licensure Drill question banks across all 6 cadres."

    def handle(self, *args, **options):
        total_new = 0
        total_existing = 0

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
                if existing_choices.filter(text__startswith="Wait—").exists():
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

            self.stdout.write(f"  {code}: {len(questions)} bank items ({created_here} newly added)")

        self.stdout.write(
            self.style.SUCCESS(
                f"N&MC Focus Bank sync done: {total_new} new MCQs created, {total_existing} already present."
            )
        )
