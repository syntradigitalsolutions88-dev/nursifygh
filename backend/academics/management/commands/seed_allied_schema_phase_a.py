"""Phase A seed & backfill: 7 institutions, User tiers/refs, CoHY HIM Wave 1 canonical maps, licensure blueprints."""

from __future__ import annotations

import re

from django.core.management.base import BaseCommand
from django.db import transaction

from accounts.models import CredentialTier, RegulatoryCouncil, User
from academics.models import (
    CanonicalTopic,
    Course,
    Institution,
    InstitutionCourseMap,
    LicensureExamBlueprint,
    TopicQuestion,
)

INSTITUTIONS = [
    ("cohy", "College of Health, Yamfo", "CoHY", "GPA", ["DEGREE"]),
    ("cohk", "College of Health and Well-Being, Kintampo", "CoHK", "CWA", ["CERT", "DIPLOMA", "DEGREE"]),
    ("ucc", "University of Cape Coast", "UCC", "GPA", ["DEGREE"]),
    ("uhas", "University of Health and Allied Sciences", "UHAS", "GPA", ["DEGREE", "DOCTORATE"]),
    ("knust", "Kwame Nkrumah University of Science and Technology", "KNUST", "CWA", ["DEGREE"]),
    ("ug", "University of Ghana (SBAHS)", "UG-SBAHS", "FGPA", ["DEGREE"]),
    ("uds", "University for Development Studies", "UDS", "GPA", ["DEGREE", "DOCTORATE"]),
]

# Word-boundary regexes avoid false matches (e.g. Korle-Bu NMTC or UCC-affiliated nursing colleges)
INSTITUTION_MATCHERS = [
    ("cohy", re.compile(r"\b(cohy|yamfo)\b", re.IGNORECASE)),
    ("cohk", re.compile(r"\b(cohk|kintampo)\b", re.IGNORECASE)),
    ("ucc", re.compile(r"(^\s*ucc\s*$|\bucc\s+main\b|\buniversity\s+of\s+cape\s+coast\b)", re.IGNORECASE)),
    ("uhas", re.compile(r"\b(uhas|university\s+of\s+health\s+and\s+allied\s+sciences)\b", re.IGNORECASE)),
    ("knust", re.compile(r"\b(knust|kwame\s+nkrumah\s+university)\b", re.IGNORECASE)),
    ("ug", re.compile(r"\b(university\s+of\s+ghana|sbahs|school\s+of\s+biomedical)\b", re.IGNORECASE)),
    ("uds", re.compile(r"\b(uds|university\s+for\s+development\s+studies)\b", re.IGNORECASE)),
]

COHY_HIM_WAVE1 = [
    {
        "course_code": "BCOH 203",
        "topic_slug": "gsl-basic",
        "topic_title": "Basic Sign Language (GSL)",
        "credits": 2,
        "is_shared_foundation": True,
        "council_scope": "ALL",
        "min_tier": CredentialTier.CERT,
    },
    {
        "course_code": "BCOH 211",
        "topic_slug": "epidemiology-basic",
        "topic_title": "Basic Epidemiology",
        "credits": 2,
        "is_shared_foundation": True,
        "council_scope": "ALL",
        "min_tier": CredentialTier.CERT,
    },
    {
        "course_code": "BHIM 205",
        "topic_slug": "critical-thinking",
        "topic_title": "Critical Thinking and Practical Reasoning",
        "credits": 2,
        "is_shared_foundation": True,
        "council_scope": "ALL",
        "min_tier": CredentialTier.DIPLOMA,
    },
    {
        "course_code": "BHIM 207",
        "topic_slug": "biostatistics-basic",
        "topic_title": "Basic Biostatistics",
        "credits": 3,
        "is_shared_foundation": True,
        "council_scope": "ALL",
        "min_tier": CredentialTier.DIPLOMA,
    },
    {
        "course_code": "BHIM 209",
        "topic_slug": "health-it-systems",
        "topic_title": "Health Information Technology",
        "credits": 3,
        "is_shared_foundation": False,
        "council_scope": "AHPC",
        "min_tier": CredentialTier.DIPLOMA,
    },
    {
        "course_code": "BHIM 211",
        "topic_slug": "medical-terminology",
        "topic_title": "Medical Terminology",
        "credits": 3,
        "is_shared_foundation": True,
        "council_scope": "ALL",
        "min_tier": CredentialTier.CERT,
    },
    {
        "course_code": "BHIM 213",
        "topic_slug": "family-health",
        "topic_title": "Family Health",
        "credits": 2,
        "is_shared_foundation": True,
        "council_scope": "ALL",
        "min_tier": CredentialTier.CERT,
    },
    {
        "course_code": "BHIM 215",
        "topic_slug": "him-records-practicum",
        "topic_title": "Health Records Operations & Practicum",
        "credits": 3,
        "is_shared_foundation": False,
        "council_scope": "AHPC",
        "min_tier": CredentialTier.DIPLOMA,
    },
]

BLUEPRINTS = [
    ("AHPC-HIM-OFFICER", RegulatoryCouncil.AHPC, "HIM", CredentialTier.DEGREE,
     "AHPC Health Information Officer Licensure", 100, 120, 60, False,
     ["epidemiology-basic", "biostatistics-basic", "health-it-systems", "medical-terminology", "family-health", "him-records-practicum"]),
    ("AHPC-HIM-TECH", RegulatoryCouncil.AHPC, "HIM", CredentialTier.DIPLOMA,
     "AHPC Technical Officer (Health Information) Licensure", 100, 120, 60, False,
     ["epidemiology-basic", "biostatistics-basic", "health-it-systems", "medical-terminology", "family-health", "him-records-practicum"]),
    ("AHPC-HIM-ASST", RegulatoryCouncil.AHPC, "HIM", CredentialTier.CERT,
     "AHPC Health Records Assistant Licensure", 100, 120, 60, False,
     ["epidemiology-basic", "medical-terminology", "family-health"]),
    ("AHPC-DCE-OFFICER", RegulatoryCouncil.AHPC, "DCE", CredentialTier.DEGREE,
     "AHPC Disease Control Officer Licensure", 100, 120, 60, False,
     ["epidemiology-basic", "biostatistics-basic", "family-health"]),
    ("AHPC-HP-OFFICER", RegulatoryCouncil.AHPC, "HP", CredentialTier.DEGREE,
     "AHPC Health Promotion Officer Licensure", 100, 120, 60, False,
     ["epidemiology-basic", "family-health", "gsl-basic"]),
    ("AHPC-NUT-OFFICER", RegulatoryCouncil.AHPC, "NUT", CredentialTier.DEGREE,
     "AHPC Nutrition Officer Licensure", 100, 120, 60, False,
     ["family-health", "biostatistics-basic", "epidemiology-basic"]),
    ("AHPC-MLS-OFFICER", RegulatoryCouncil.AHPC, "MLS", CredentialTier.DEGREE,
     "AHPC Medical Laboratory Scientist Licensure", 100, 120, 60, False,
     ["biostatistics-basic", "medical-terminology"]),
    ("AHPC-CMH-OFFICER", RegulatoryCouncil.AHPC, "CMH", CredentialTier.DEGREE,
     "AHPC Community Mental Health Officer Licensure", 100, 120, 60, False,
     ["family-health", "epidemiology-basic"]),
    ("MDC-PA-LIC", RegulatoryCouncil.MDC, "PA", CredentialTier.DEGREE,
     "MDC Physician Assistant Licentiate (Starter Blueprint)", 100, 120, 50, False,
     ["medical-terminology", "epidemiology-basic"]),
]


class Command(BaseCommand):
    help = "Phase A: seed 7 institutions, backfill User tiers/refs, map CoHY HIM Wave 1 canonical topics, seed licensure blueprints."

    def add_arguments(self, parser):
        parser.add_argument("--dry-run", action="store_true", help="Execute inside a rolled-back transaction.")

    def handle(self, *args, **options):
        dry_run = options["dry_run"]
        if dry_run:
            self.stdout.write(self.style.WARNING("DRY RUN — all changes will roll back."))

        with transaction.atomic():
            # 1. Seed institutions
            inst_by_slug = {}
            inst_created = 0
            for slug, name, short_name, grading, tiers in INSTITUTIONS:
                obj, created = Institution.objects.update_or_create(
                    slug=slug,
                    defaults={
                        "name": name,
                        "short_name": short_name,
                        "grading_system": grading,
                        "supported_tiers": tiers,
                        "is_active": True,
                    },
                )
                inst_by_slug[slug] = obj
                inst_created += int(created)
            self.stdout.write(f"Institutions: total={len(inst_by_slug)}, created=+{inst_created}")

            # 2. Backfill User credential_tier (never overwrites Allied Health manual tiers)
            n_cert = (
                User.objects.filter(program__in=["NAC", "NAP"])
                .exclude(credential_tier=CredentialTier.CERT)
                .update(credential_tier=CredentialTier.CERT)
            )
            n_dip = (
                User.objects.filter(program__in=["GENERAL", "MIDWIFERY", "PSYCHIATRIC", "COMMUNITY"])
                .exclude(credential_tier=CredentialTier.DIPLOMA)
                .update(credential_tier=CredentialTier.DIPLOMA)
            )

            # 3. Backfill User institution_ref where null
            n_inst_matched = 0
            for user in User.objects.filter(institution_ref__isnull=True).only("id", "institution"):
                raw = (user.institution or "").strip()
                if not raw:
                    continue
                for slug, rx in INSTITUTION_MATCHERS:
                    if rx.search(raw):
                        user.institution_ref = inst_by_slug[slug]
                        user.save(update_fields=["institution_ref"])
                        n_inst_matched += 1
                        break
            self.stdout.write(
                f"Users backfilled: cert_tier=+{n_cert}, diploma_tier=+{n_dip}, institution_ref=+{n_inst_matched}"
            )

            # 4. CanonicalTopics + TopicQuestion links + CoHY & National Fallback CourseMaps
            cohy = inst_by_slug["cohy"]
            topic_by_slug = {}
            topics_created = 0
            links_created = 0
            maps_created = 0

            for spec in COHY_HIM_WAVE1:
                course = Course.objects.get(code=spec["course_code"], level=200)
                topic, t_created = CanonicalTopic.objects.update_or_create(
                    slug=spec["topic_slug"],
                    defaults={
                        "title": spec["topic_title"],
                        "category": course.category,
                        "is_shared_foundation": spec["is_shared_foundation"],
                        "backing_course": course,
                        "description": course.description,
                    },
                )
                topic_by_slug[spec["topic_slug"]] = topic
                topics_created += int(t_created)

                q_ids = list(
                    course.questions.filter(is_published=True, review_status="APPROVED")
                    .values_list("id", flat=True)
                )
                before_cnt = TopicQuestion.objects.filter(topic=topic).count()
                TopicQuestion.objects.bulk_create(
                    [
                        TopicQuestion(
                            topic=topic,
                            question_id=qid,
                            min_tier=spec["min_tier"],
                            max_tier=CredentialTier.DOCTORATE,
                            council_scope=spec["council_scope"],
                            weight=1,
                        )
                        for qid in q_ids
                    ],
                    ignore_conflicts=True,
                )
                after_cnt = TopicQuestion.objects.filter(topic=topic).count()
                links_created += (after_cnt - before_cnt)

                for inst_target in (cohy, None):
                    icm, m_created = InstitutionCourseMap.objects.update_or_create(
                        institution=inst_target,
                        program="HIM",
                        credential_tier=CredentialTier.DEGREE,
                        level=200,
                        semester="S1",
                        local_code=course.code,
                        defaults={
                            "local_title": course.title,
                            "credits": spec["credits"],
                            "is_published": True,
                        },
                    )
                    icm.topics.add(topic)
                    maps_created += int(m_created)

            self.stdout.write(
                f"CoHY Wave 1 maps: topics_created=+{topics_created}, "
                f"topic_q_links=+{links_created}, course_maps=+{maps_created}"
            )

            # 5. Licensure Exam Blueprints
            bp_created = 0
            bp_links_added = 0
            for code, council, prog, tier, title, mcq_cnt, dur_min, pass_pct, osce, t_slugs in BLUEPRINTS:
                bp, created = LicensureExamBlueprint.objects.update_or_create(
                    code=code,
                    defaults={
                        "council": council,
                        "program": prog,
                        "credential_tier": tier,
                        "title": title,
                        "mcq_count": mcq_cnt,
                        "duration_minutes": dur_min,
                        "pass_mark_pct": pass_pct,
                        "has_practical_osce": osce,
                        "is_pro_only": True,
                    },
                )
                bp_created += int(created)
                targets = [topic_by_slug[s] for s in t_slugs if s in topic_by_slug]
                existing_ids = set(bp.topics.values_list("id", flat=True))
                missing = [t for t in targets if t.id not in existing_ids]
                if missing:
                    bp.topics.add(*missing)
                    bp_links_added += len(missing)

            self.stdout.write(f"Blueprints: created=+{bp_created}, topic_links=+{bp_links_added}")

            if dry_run:
                transaction.set_rollback(True)

        self.stdout.write(
            self.style.SUCCESS(f"Phase A {'DRY RUN' if dry_run else 'COMMITTED'} completed cleanly.")
        )
