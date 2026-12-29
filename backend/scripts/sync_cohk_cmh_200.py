import os
import re
import sys
import time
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

manage_txt = (BASE_DIR / "manage.py").read_text(encoding="utf-8")
m_set = re.search(r'DJANGO_SETTINGS_MODULE["\'],\s*["\']([^"\']+)["\']', manage_txt)
os.environ.setdefault("DJANGO_SETTINGS_MODULE", m_set.group(1) if m_set else "nursify_core.settings")

import django
django.setup()

from django.db import connection, models
from django.db.models import Count, Q
from django.utils.text import slugify
from academics.models import Course

COHK_CMH_200 = [
    ("Health Sociology and Psychology", "Social determinants of health, cultural beliefs about mental illness in Ghana, illness behaviour, family dynamics, and psychological adaptation to health and disease."),
    ("Biostatistics 1", "Descriptive statistics, measures of central tendency and dispersion, probability distributions, epidemiological rates, and data presentation in mental health and community surveys."),
    ("Stigmatization", "Forms of mental health stigma (public, self, structural), cultural misconceptions in Ghanaian communities, human rights under Mental Health Act 2012 (Act 846), and anti-stigma advocacy."),
    ("General Psychology", "Foundations of human behaviour, perception, learning theories, memory, motivation, emotion, personality development, and cognitive processes in clinical practice."),
    ("Pharmacology", "Principles of pharmacokinetics and pharmacodynamics, autonomic and systemic drug classes, Ghana Standard Treatment Guidelines (STG), prescription safety, and adverse drug reaction monitoring."),
    ("Psychiatry", "Classification of psychiatric disorders (ICD-11/DSM-5), psychopathology, clinical interviewing, mood, psychotic, anxiety, and neurocognitive disorders, and multidisciplinary management in Ghana."),
    ("Sign Language", "Ghanaian Sign Language (GSL) alphabet, numbers, psychiatric and hospital consultation signs, history-taking, and inclusive mental health communication with deaf clients."),
]

for attempt in range(5):
    try:
        existing_cmh = list(
            Course.objects.filter(program__iexact="CMH")
            .annotate(db_q=Count("questions", filter=Q(questions__is_published=True)))
            .order_by("level", "semester", "code")
        )
        break
    except Exception as exc:
        connection.close()
        if attempt == 4:
            raise
        print(f"Waiting for DB connection ({exc})...")
        time.sleep(3)

print(f"\n=== EXISTING CMH COURSES IN SUPABASE ({len(existing_cmh)} total) ===")
for c in existing_cmh:
    print(f"  {c.code:<10} | L{c.level} | Sem={c.semester} | Qs={c.db_q:<3} | {c.title}")

sample = next((c for c in existing_cmh if int(c.level) == 200), existing_cmh[0] if existing_cmh else None)
prog_val = sample.program if sample else "CMH"
sem_field = Course._meta.get_field("semester")
if sample:
    sem_val = sample.semester
elif isinstance(sem_field, models.IntegerField):
    sem_val = 1
else:
    sem_val = "S1"

field_names = {f.name for f in Course._meta.fields}
used_codes = {c.code.strip().upper() for c in Course.objects.all()}
existing_titles = {c.title.strip().lower(): c for c in existing_cmh}

def next_cmh_code() -> str:
    for num in list(range(215, 220)) + list(range(231, 260)):
        cand = f"CMH-{num}"
        if cand not in used_codes:
            used_codes.add(cand)
            return cand
    raise RuntimeError("No free CMH-2xx code available.")

print("\n=== CHECKING & ADDING COHK CMH LEVEL 200 COURSES ===")
added = 0
for title, desc in COHK_CMH_200:
    low = title.lower()
    if low in existing_titles:
        c = existing_titles[low]
        print(f"  [EXISTS] {c.code:<10} -> {c.title} (Qs={c.db_q})")
        continue

    code = next_cmh_code()
    kwargs = {
        "program": prog_val,
        "code": code,
        "title": title,
        "level": 200,
        "semester": sem_val,
        "description": desc,
        "is_published": True,
    }
    if "slug" in field_names:
        kwargs["slug"] = slugify(f"{code}-{title}")[:100]
    if "credit_hours" in field_names:
        kwargs["credit_hours"] = 2

    obj = Course.objects.create(**kwargs)
    added += 1
    print(f"  [ADDED]  {obj.code:<10} -> {obj.title} (L200, Sem={sem_val})")

print(f"\nDone: {added} new COHK CMH Level 200 course(s) added and published to Supabase.")
