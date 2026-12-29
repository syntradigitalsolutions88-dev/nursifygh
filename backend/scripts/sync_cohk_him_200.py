import os
import re
import sys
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
os.environ.setdefault("DJANGO_SETTINGS_MODULE", m_set.group(1) if m_set else "nursify_backend.settings")

import django
django.setup()

from django.db import models
from django.db.models import Count, Q
from django.utils.text import slugify
from academics.models import Course

COHK_HIM_200 = [
    ("Basic Medicine I", "Foundational clinical medicine, common systemic diseases, pathophysiology, clinical presentation, and diagnostic workflows relevant to health records coding in Ghana."),
    ("Health Sociology", "Social determinants of health, illness behaviour, cultural beliefs in Ghanaian communities, patient-provider interactions, and healthcare utilization."),
    ("Medical Terminology I", "Medical word roots, prefixes, suffixes, combining forms, anatomical planes, and clinical abbreviations used across hospital departments."),
    ("Biostatistics I", "Descriptive statistics, measures of central tendency and dispersion, probability distributions, hospital morbidity/mortality rates, and health data presentation."),
    ("Pharmacology", "Drug classifications, pharmacokinetics, pharmacodynamics, essential medicines list (Ghana STG), prescription abbreviations, and adverse drug reaction reporting."),
    ("Basic Sign Language", "Ghanaian Sign Language (GSL) alphabet, numbers, hospital reception vocabulary, history-taking signs, and inclusive communication with deaf patients."),
    ("Principles of Disease Control", "Chain of infection, epidemiological surveillance, IDSR priority diseases in Ghana, outbreak investigation, immunization, and IPC protocols."),
    ("Computer Application in Healthcare Delivery I", "Computer hardware/software fundamentals, health information systems, LHIMS, DHIMS2 data entry, spreadsheets, and health data security."),
    ("Health Record Management I", "Patient registration, master patient index (MPI), filing systems (terminal digit), medical record retention, confidentiality, and legal aspects of health records."),
]

existing_him = list(
    Course.objects.filter(program__iexact="HIM")
    .annotate(db_q=Count("questions", filter=Q(questions__is_published=True)))
    .order_by("level", "semester", "code")
)

print(f"\n=== EXISTING HIM COURSES IN SUPABASE ({len(existing_him)} total) ===")
for c in existing_him:
    print(f"  {c.code:<10} | L{c.level} | Sem={c.semester} | Qs={c.db_q:<3} | {c.title}")

# Match exact program string and semester format used by existing HIM Level 200 rows
sample = next((c for c in existing_him if int(c.level) == 200), existing_him[0] if existing_him else None)
prog_val = sample.program if sample else "HIM"
sem_field = Course._meta.get_field("semester")
if sample:
    sem_val = sample.semester
elif isinstance(sem_field, models.IntegerField):
    sem_val = 1
else:
    sem_val = "Semester 1"

field_names = {f.name for f in Course._meta.fields}
used_codes = {c.code.strip().upper() for c in Course.objects.all()}
existing_titles = {c.title.strip().lower(): c for c in existing_him}

def next_him_code() -> str:
    for num in list(range(211, 220)) + list(range(231, 260)):
        cand = f"HIM-{num}"
        if cand not in used_codes:
            used_codes.add(cand)
            return cand
    raise RuntimeError("No free HIM-2xx code available.")

print("\n=== CHECKING & ADDING COHK HIM LEVEL 200 COURSES ===")
added = 0
for title, desc in COHK_HIM_200:
    low = title.lower()
    if low in existing_titles:
        c = existing_titles[low]
        print(f"  [EXISTS] {c.code:<10} -> {c.title} (Qs={c.db_q})")
        continue

    base_root = re.sub(r"\s+(i|ii|1|2)$", "", low).strip()
    similar = [c for t, c in existing_titles.items() if base_root in t]
    note = f" (similar existing: {similar[0].code} '{similar[0].title}')" if similar else ""

    code = next_him_code()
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
    print(f"  [ADDED]  {obj.code:<10} -> {obj.title} (L200, Sem={sem_val}){note}")

print(f"\nDone: {added} new COHK HIM Level 200 course(s) added and published to Supabase.")
