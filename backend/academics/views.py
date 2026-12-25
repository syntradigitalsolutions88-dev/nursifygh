"""API views for the academics app."""

from __future__ import annotations

import base64
import json
import logging
import random

import requests
from django.conf import settings
from django.db.models import Count, Prefetch, Q, Avg
from django.utils import timezone
from django.contrib.auth import get_user_model
from rest_framework import generics, permissions, status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from accounts.permissions import IsSubscribed
from .models import Choice, Course, Question, QuizAnswer, QuizAttempt, StudentCourseEnrollment, StudentHiddenCourse, CourseEnrollmentRequest, MissingCourseRequest
from .serializers import (
    CourseDetailSerializer,
    CourseListSerializer,
    QuestionPublicSerializer,
    QuizAttemptResultSerializer,
    QuizSubmissionSerializer,
)
from .services import QuizGradingError, grade_and_persist_attempt

logger = logging.getLogger(__name__)


# ─── Course listing / detail ──────────────────────────────────────────────────

def _allied_course_maps_for_user(user):
    """Return published InstitutionCourseMap rows for an Allied Health user's program + level,
    preferring institution-specific rows ahead of national fallback (institution=None)."""
    from .models import InstitutionCourseMap
    inst_id = getattr(user, "institution_ref_id", None)
    q = Q(institution__isnull=True)
    if inst_id:
        q = q | Q(institution_id=inst_id)
    maps = list(
        InstitutionCourseMap.objects.filter(
            q,
            program=user.program,
            level=user.level,
            is_published=True,
        )
        .prefetch_related("topics__backing_course")
        .order_by("semester", "local_code")
    )
    maps.sort(key=lambda m: (0 if (inst_id and m.institution_id == inst_id) else 1, m.semester, m.local_code))
    return maps


def _allied_mapped_course_ids(user):
    """Return set of backing Course UUIDs mapped into an Allied Health user's program + level."""
    ids = set()
    for icm in _allied_course_maps_for_user(user):
        for topic in icm.topics.all():
            bc = topic.backing_course
            if bc and bc.is_published and bc.category != "N&MC Focus":
                ids.add(bc.id)
    return ids


def _allied_course_payloads(user, category=None, semester=None, include_hidden=False):
    """Build CourseListSerializer-compatible payloads combining direct track courses,
    shared courses mapped via InstitutionCourseMap, and student-added extra courses,
    while respecting courses hidden by the student."""
    hidden_ids = set() if include_hidden else _hidden_course_ids(user)
    enrolled_ids = _enrolled_course_ids(user)

    direct_qs = (
        Course.objects.filter(
            level=user.level,
            program=user.program,
            is_published=True,
        )
        .exclude(category="N&MC Focus")
        .annotate(
            _question_count=Count(
                "questions",
                filter=Q(questions__review_status="APPROVED", questions__is_published=True),
                distinct=True,
            )
        )
        .order_by("semester", "code")
    )
    seen_course_ids = set()
    seen_codes = set()
    visible_direct = []
    for c in direct_qs:
        seen_course_ids.add(c.id)
        seen_codes.add((c.semester, c.code.upper()))
        if c.id in hidden_ids:
            continue
        if category and c.category != category:
            continue
        if semester and c.semester != semester:
            continue
        visible_direct.append(c)

    items = list(CourseListSerializer(visible_direct, many=True).data)
    for item in items:
        cid = item["id"]
        item["is_default"] = True
        item["is_extra"] = False
        item["is_hidden"] = any(str(h) == str(cid) for h in hidden_ids)
        item["is_same_program"] = True

    maps = _allied_course_maps_for_user(user)
    candidate_maps = []
    bc_ids = set()
    for icm in maps:
        if semester and icm.semester != semester:
            continue
        code_key = (icm.semester, icm.local_code.upper())
        if code_key in seen_codes:
            continue
        bc = None
        for topic in icm.topics.all():
            tbc = topic.backing_course
            if tbc and tbc.is_published and tbc.category != "N&MC Focus":
                bc = tbc
                break
        if bc is None or bc.id in seen_course_ids:
            continue
        if bc.id in hidden_ids:
            seen_course_ids.add(bc.id)
            continue
        if category and bc.category != category:
            continue
        seen_course_ids.add(bc.id)
        seen_codes.add(code_key)
        bc_ids.add(bc.id)
        candidate_maps.append((icm, bc))

    # Extra courses explicitly added/enrolled by this Allied Health student
    extra_ids = [cid for cid in enrolled_ids if cid not in seen_course_ids]
    extra_courses = []
    if extra_ids:
        extra_qs = (
            Course.objects.filter(id__in=extra_ids, is_published=True)
            .exclude(category="N&MC Focus")
            .annotate(
                _question_count=Count(
                    "questions",
                    filter=Q(questions__review_status="APPROVED", questions__is_published=True),
                    distinct=True,
                )
            )
            .order_by("level", "semester", "code")
        )
        if category:
            extra_qs = extra_qs.filter(category=category)
        if semester:
            extra_qs = extra_qs.filter(semester=semester)
        extra_courses = list(extra_qs)

    q_counts = {}
    if bc_ids:
        q_counts = dict(
            Course.objects.filter(id__in=bc_ids)
            .annotate(
                _q=Count(
                    "questions",
                    filter=Q(questions__review_status="APPROVED", questions__is_published=True),
                    distinct=True,
                )
            )
            .values_list("id", "_q")
        )

    prog_display = user.get_program_display()
    for icm, bc in candidate_maps:
        items.append({
            "id": str(bc.id),
            "code": icm.local_code,
            "title": icm.local_title,
            "category": bc.category,
            "category_display": bc.get_category_display(),
            "level": icm.level,
            "level_display": f"Level {icm.level}",
            "program": user.program,
            "program_display": prog_display,
            "semester": icm.semester,
            "semester_display": "First Semester" if icm.semester == "S1" else "Second Semester",
            "question_count": q_counts.get(bc.id, 0),
            "is_default": True,
            "is_extra": False,
            "is_hidden": False,
            "is_same_program": True,
        })

    if extra_courses:
        extra_data = list(CourseListSerializer(extra_courses, many=True).data)
        for item in extra_data:
            item["is_default"] = False
            item["is_extra"] = True
            item["is_hidden"] = False
            item["is_same_program"] = (item.get("program") == user.program)
            items.append(item)

    items.sort(key=lambda x: (x["semester"], 1 if x.get("is_extra") else 0, x["code"]))
    return items


class CourseListView(generics.ListAPIView):
    serializer_class = CourseListSerializer
    permission_classes = (permissions.IsAuthenticated,)
    pagination_class = None

    def get_queryset(self):
        user = self.request.user
        scope_all = self.request.query_params.get("scope") == "all" and (user.is_staff or user.is_superuser)
        if scope_all:
            qs = Course.objects.filter(is_published=True)
        elif getattr(user, "is_allied_health", False):
            hidden_ids = _hidden_course_ids(user)
            mapped_ids = _allied_mapped_course_ids(user)
            enrolled_ids = _enrolled_course_ids(user)
            qs = (
                Course.objects.filter(
                    Q(level=user.level, program=user.program) | Q(id__in=enrolled_ids) | Q(id__in=mapped_ids),
                    is_published=True,
                )
                .exclude(category="N&MC Focus")
                .exclude(id__in=hidden_ids)
            )
        else:
            hidden_ids = _hidden_course_ids(user)
            enrolled_ids = _enrolled_course_ids(user)
            qs = Course.objects.filter(
                Q(level=user.level, program=user.program)
                | Q(id__in=enrolled_ids)
                | Q(category="N&MC Focus"),
                is_published=True,
            ).exclude(id__in=hidden_ids)
            
        qs = (
            qs.annotate(
                _question_count=Count(
                    "questions",
                    filter=Q(questions__review_status="APPROVED", questions__is_published=True),
                    distinct=True,
                )
            )
            .order_by("program", "level", "semester", "code")
        )
        
        category = self.request.query_params.get("category")
        semester = self.request.query_params.get("semester")
        if category:
            qs = qs.filter(category=category)
        if semester:
            qs = qs.filter(semester=semester)
        return qs

    def list(self, request, *args, **kwargs):
        user = request.user
        include_hidden = request.query_params.get("include_hidden") == "1"
        scope_all = request.query_params.get("scope") == "all" and (user.is_staff or user.is_superuser)
        if not scope_all and getattr(user, "is_allied_health", False):
            category = request.query_params.get("category")
            semester = request.query_params.get("semester")
            return Response(
                _allied_course_payloads(
                    user,
                    category=category,
                    semester=semester,
                    include_hidden=include_hidden,
                )
            )
        response = super().list(request, *args, **kwargs)
        if isinstance(response.data, list):
            enrolled_ids = {str(cid) for cid in _enrolled_course_ids(user)}
            for item in response.data:
                cid = str(item.get("id"))
                is_default = (
                    item.get("program") == user.program
                    and int(item.get("level") or 0) == int(user.level or 0)
                ) or item.get("category") == "N&MC Focus"
                item["is_default"] = is_default
                item["is_extra"] = (cid in enrolled_ids) and not is_default
                item["is_hidden"] = False
                item["is_same_program"] = (item.get("program") == user.program)
        return response


class CourseDetailView(generics.RetrieveAPIView):
    serializer_class = CourseDetailSerializer
    permission_classes = (permissions.IsAuthenticated,)
    lookup_field = "id"

    def get_queryset(self):
        user = self.request.user
        if user.is_superuser:
            qs = Course.objects.filter(is_published=True)
        elif getattr(user, "is_allied_health", False):
            mapped_ids = _allied_mapped_course_ids(user) | _enrolled_course_ids(user)
            qs = Course.objects.filter(
                Q(level=user.level, program=user.program) | Q(id__in=_enrolled_course_ids(user)) | Q(id__in=mapped_ids),
                is_published=True,
            ).exclude(category="N&MC Focus")
        else:
            qs = Course.objects.filter(
                Q(level=user.level, program=user.program) | Q(id__in=_enrolled_course_ids(user))
                | Q(category="N&MC Focus"),
                is_published=True,
            )
            
        return qs.prefetch_related(
            Prefetch(
                "questions",
                queryset=Question.objects.filter(
                    is_published=True, review_status="APPROVED"
                ).prefetch_related("choices"),
            )
        )


class CourseQuestionsSmartView(APIView):
    """
    Return ALL approved questions for a course.
    - Default mode: unseen questions first, then seen (shuffled).
    - Review mode (?mode=review & optional ?focus_question=<uuid>):
      focused missed question first, then other unmastered missed questions
      ranked by miss frequency, followed by unseen and seen questions.
    """
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request, course_id):
        from collections import Counter

        try:
            course = Course.objects.get(id=course_id, is_published=True)
        except Course.DoesNotExist:
            return Response({"error": "Course not found"}, status=404)

        request.user.deactivate_expired_subscription()
        is_pro = bool(request.user.has_active_subscription or request.user.is_staff or request.user.is_superuser)
        if course.category == "N&MC Focus" and not is_pro:
            return Response(
                {
                    "detail": "N&MC Focus Licensure Drills require an active pass (GHS 80 Semester Pass for 120 days, or from GHS 12).",
                    "code": "nmc_focus_pro_required",
                    "course_code": course.code,
                    "course_title": course.title,
                },
                status=status.HTTP_403_FORBIDDEN,
            )

        questions = list(
            Question.objects.filter(
                course=course,
                is_published=True,
                review_status="APPROVED",
            ).prefetch_related("choices")
        )

        if not questions:
            return Response({
                "questions": [],
                "total": 0,
                "unseen_count": 0,
                "seen_count": 0,
                "missed_count": 0,
            })

        mode = (request.query_params.get("mode") or "").strip().lower()
        focus_question_id = (request.query_params.get("focus_question") or "").strip()

        answered_ids = set(
            QuizAnswer.objects.filter(
                attempt__student=request.user,
                question__course=course,
            ).values_list("question_id", flat=True)
        )

        mastered_ids = set(
            QuizAnswer.objects.filter(
                attempt__student=request.user,
                question__course=course,
                is_correct=True,
            ).values_list("question_id", flat=True)
        )

        wrong_answers = (
            QuizAnswer.objects.filter(
                attempt__student=request.user,
                question__course=course,
                is_correct=False,
            )
            .exclude(question_id__in=mastered_ids)
            .values_list("question_id", flat=True)
        )
        miss_counts = Counter(wrong_answers)
        missed_ids = set(miss_counts.keys())

        if mode == "review" or focus_question_id:
            focused = [q for q in questions if focus_question_id and str(q.id) == focus_question_id]
            focused_ids = {q.id for q in focused}

            other_missed = [q for q in questions if q.id in missed_ids and q.id not in focused_ids]
            random.shuffle(other_missed)
            other_missed.sort(key=lambda q: miss_counts[q.id], reverse=True)

            unseen = [q for q in questions if q.id not in answered_ids and q.id not in focused_ids]
            seen_rest = [
                q for q in questions
                if q.id in answered_ids and q.id not in missed_ids and q.id not in focused_ids
            ]

            random.shuffle(unseen)
            random.shuffle(seen_rest)
            prioritized = focused + other_missed + unseen + seen_rest
        else:
            unseen = [q for q in questions if q.id not in answered_ids]
            seen = [q for q in questions if q.id in answered_ids]

            random.shuffle(unseen)
            random.shuffle(seen)
            prioritized = unseen + seen

        serializer = QuestionPublicSerializer(prioritized, many=True)
        return Response({
            "questions": serializer.data,
            "total": len(prioritized),
            "unseen_count": len(unseen),
            "seen_count": sum(1 for q in questions if q.id in answered_ids),
            "missed_count": len(missed_ids),
            "is_free_tier": not is_pro,
            "daily_mcq_limit": 15,
            "daily_mcq_remaining": None if is_pro else max(0, 15 - __import__("accounts.models", fromlist=["DailyUsageQuota"]).DailyUsageQuota.for_today(request.user).mcqs_used),
        })


# ─── Quiz submit / history ────────────────────────────────────────────────────

class QuizSubmitView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def post(self, request, *args, **kwargs):
        serializer = QuizSubmissionSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)

        from accounts.models import DailyUsageQuota
        course = serializer.validated_data["course_id"]
        answers = serializer.validated_data["answers"]
        request.user.deactivate_expired_subscription()
        is_pro = bool(request.user.has_active_subscription or request.user.is_staff or request.user.is_superuser)
        if course.category == "N&MC Focus" and not is_pro:
            return Response(
                {
                    "detail": "N&MC Focus Licensure Drills require an active pass (GHS 80 Semester Pass for 120 days, or from GHS 12).",
                    "code": "nmc_focus_pro_required",
                },
                status=status.HTTP_403_FORBIDDEN,
            )
        quota = None if is_pro else DailyUsageQuota.for_today(request.user)
        if quota is not None and len(answers) > max(0, 15 - quota.mcqs_used):
            return Response({"detail": f"You have {max(0, 15 - quota.mcqs_used)} free practice MCQs remaining today. Upgrade to Pro for unlimited drills."}, status=403)

        try:
            attempt = grade_and_persist_attempt(
                student=request.user, course=course, submitted_answers=answers
            )
        except QuizGradingError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        # Return ONLY the ID so the frontend redirects instantly. 
        # The Results Page will fetch the detailed rationales on its own.
        if quota is not None:
            quota.mcqs_used = min(15, quota.mcqs_used + len(answers))
            quota.save(update_fields=["mcqs_used"])
        return Response({"id": str(attempt.id)}, status=status.HTTP_201_CREATED)


class QuizHistoryView(generics.ListAPIView):
    serializer_class = QuizAttemptResultSerializer
    permission_classes = (permissions.IsAuthenticated,)

    def get_queryset(self):
        return (
            QuizAttempt.objects.filter(student=self.request.user)
            .select_related("course")
            .prefetch_related("answers__question__choices", "answers__selected_choice")
            .order_by("-started_at")
        )


class QuizAttemptDetailView(generics.RetrieveAPIView):
    serializer_class = QuizAttemptResultSerializer
    permission_classes = (permissions.IsAuthenticated,)
    lookup_field = "id"
    lookup_url_kwarg = "attempt_id"

    def get_queryset(self):
        return (
            QuizAttempt.objects.filter(student=self.request.user)
            .select_related("course")
            .prefetch_related("answers__question__choices", "answers__selected_choice")
        )


# ─── Mock exam ────────────────────────────────────────────────────────────────

class MockExamView(APIView):
    permission_classes = (permissions.IsAuthenticated, IsSubscribed)

    def get(self, request):
        user = request.user
        if user.is_superuser:
            courses = Course.objects.filter(is_published=True)
        elif getattr(user, "is_allied_health", False):
            mapped_ids = _allied_mapped_course_ids(user)
            courses = Course.objects.filter(
                (Q(level=user.level, program=user.program) | Q(id__in=mapped_ids)),
                is_published=True,
            ).exclude(category="N&MC Focus")
        else:
            courses = Course.objects.filter(is_published=True, level=user.level, program=user.program)
            
        all_questions = list(
            Question.objects.filter(
                course__in=courses, is_published=True, review_status="APPROVED"
            )
        )
        random.shuffle(all_questions)
        selected_questions = all_questions[:50]

        serializer = QuestionPublicSerializer(selected_questions, many=True)
        return Response({
            "title": f"Level {user.level} Mock Exam",
            "total_questions": len(selected_questions),
            "duration_minutes": 60,
            "questions": serializer.data,
        })


class MockExamSubmitView(APIView):
    permission_classes = (permissions.IsAuthenticated, IsSubscribed)

    def post(self, request):
        answers = request.data.get("answers", {})
        if not answers:
            return Response({"detail": "No answers provided"}, status=400)

        question_ids = list(answers.keys())

        if request.user.is_superuser:
            questions = Question.objects.filter(
                id__in=question_ids, is_published=True, review_status="APPROVED"
            )
        elif getattr(request.user, "is_allied_health", False):
            mapped_ids = _allied_mapped_course_ids(request.user)
            questions = Question.objects.filter(
                Q(course__level=request.user.level, course__program=request.user.program)
                | Q(course__id__in=mapped_ids),
                id__in=question_ids,
                course__is_published=True,
                is_published=True,
                review_status="APPROVED",
            ).exclude(course__category="N&MC Focus")
        else:
            questions = Question.objects.filter(
                Q(course__level=request.user.level, course__program=request.user.program)
                | Q(course__category="N&MC Focus"),
                id__in=question_ids,
                course__is_published=True,
                is_published=True,
                review_status="APPROVED",
            )
            
        if not questions.exists():
            return Response({"detail": "No valid questions submitted"}, status=400)

        first_course = questions.first().course
        correct_count = 0
        total = questions.count()

        choice_ids = [cid for cid in answers.values() if cid]
        choices_by_id = {
            str(c.id): c
            for c in Choice.objects.filter(id__in=choice_ids, question__in=questions)
        }

        attempt = QuizAttempt.objects.create(
            student=request.user,
            course=first_course,
            total_questions=total,
            correct_answers=0,
            score_percentage=0,
            completed_at=timezone.now(),
        )

        answer_rows = []
        for q in questions:
            chosen_choice_id = answers.get(str(q.id))
            selected = choices_by_id.get(str(chosen_choice_id)) if chosen_choice_id else None
            is_correct = bool(selected and selected.is_correct)
            if is_correct:
                correct_count += 1
            answer_rows.append(
                QuizAnswer(
                    attempt=attempt,
                    question=q,
                    selected_choice=selected,
                    is_correct=is_correct,
                )
            )

        if answer_rows:
            QuizAnswer.objects.bulk_create(answer_rows)

        score = round((correct_count / total) * 100, 2) if total > 0 else 0
        attempt.correct_answers = correct_count
        attempt.score_percentage = score
        attempt.save(update_fields=["correct_answers", "score_percentage"])

        from accounts.subscription_views import try_qualify_squad_referral
        try_qualify_squad_referral(request.user)
        return Response({
            "id": str(attempt.id),
            "attempt_id": str(attempt.id),
            "score_percentage": score,
            "correct_answers": correct_count,
            "total_questions": total,
        })


# ─── Past Paper OCR ───────────────────────────────────────────────────────────

PAST_PAPER_PROMPT = (
    "You are an OCR and nursing exam extraction assistant for Ghanaian N&MC past papers. "
    "The image is a photo of a nursing exam question page. Extract EVERY question you can see.\n\n"
    "Return ONLY a valid JSON object with this exact shape (no markdown, no explanation):\n"
    "{\n"
    '  "questions": [\n'
    "    {\n"
    '      "question_text": "Full question text",\n'
    '      "options": ["A. option text", "B. option text", "C. option text", "D. option text"],\n'
    '      "correct_answer": "A",\n'
    '      "rationale": ""\n'
    "    }\n"
    "  ]\n"
    "}\n\n"
    "RULES:\n"
    "1. Extract the question text EXACTLY as written — do not paraphrase.\n"
    "2. If the correct answer is marked, set 'correct_answer' to the letter (A, B, C, or D).\n"
    "3. If the correct answer is NOT visible, set 'correct_answer' to null.\n"
    "4. Keep 'rationale' as an empty string.\n"
    "5. If a question has fewer than 4 options, include only visible options.\n"
    "6. If no questions are visible, return {\"questions\": []}."
)


class PastPaperExtractView(APIView):
    permission_classes = (permissions.IsAuthenticated, IsSubscribed)
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request):
        image_file = request.FILES.get("image")
        if not image_file:
            return Response({"error": "No image uploaded."}, status=400)

        if image_file.size > 20 * 1024 * 1024:
            return Response({"error": "Image is too large. Max 20MB."}, status=400)

        api_key = getattr(settings, "GROQ_API_KEY", None)
        if not api_key:
            return Response({"error": "AI is not configured."}, status=500)

        image_bytes = image_file.read()
        image_b64 = base64.b64encode(image_bytes).decode("utf-8")
        mime = image_file.content_type or "image/jpeg"

        try:
            r = requests.post(
                "https://api.groq.com/openai/v1/chat/completions",
                json={
                    "model": "meta-llama/llama-4-scout-17b-16e-instruct",
                    "messages": [{
                        "role": "user",
                        "content": [
                            {"type": "text", "text": PAST_PAPER_PROMPT},
                            {"type": "image_url", "image_url": {"url": f"data:{mime};base64,{image_b64}"}},
                        ],
                    }],
                    "temperature": 0.1,
                    "max_tokens": 4000,
                    "response_format": {"type": "json_object"},
                },
                headers={"Authorization": f"Bearer {api_key}", "Content-Type": "application/json"},
                timeout=90,
            )

            if r.status_code != 200:
                logger.error("Groq vision error: %s - %s", r.status_code, r.text[:500])
                return Response({"error": "AI could not read this image."}, status=500)

            content = r.json()["choices"][0]["message"]["content"]
            data = json.loads(content)
            return Response(data)
        except json.JSONDecodeError:
            return Response({"error": "AI returned invalid data. Please try again."}, status=500)
        except Exception:
            logger.exception("Past paper extraction failed")
            return Response({"error": "AI is currently unavailable."}, status=500)


class PastPaperSaveView(APIView):
    """Save extracted questions to a specific course, pending review."""
    permission_classes = (permissions.IsAuthenticated, IsSubscribed)

    def post(self, request):
        course_id = request.data.get("course_id")
        questions = request.data.get("questions", [])

        if not course_id or not questions:
            return Response({"error": "course_id and questions are required."}, status=400)

        try:
            if request.user.is_superuser:
                course = Course.objects.get(id=course_id)
            elif getattr(request.user, "is_allied_health", False):
                mapped_ids = _allied_mapped_course_ids(request.user)
                course = Course.objects.filter(
                    Q(level=request.user.level, program=request.user.program)
                    | Q(id__in=mapped_ids),
                    id=course_id,
                ).exclude(category="N&MC Focus").get()
            else:
                course = Course.objects.get(id=course_id, level=request.user.level, program=request.user.program)
        except Course.DoesNotExist:
            return Response({"error": "Course not found."}, status=404)

        import re

        created = 0
        for q in questions:
            text = q.get("question_text", "").strip()
            text = re.sub(r"^\d+[\.\)]\s*", "", text)
            choices = q.get("choices", [])
            if not text or len(choices) < 2:
                continue

            question = Question.objects.create(
                course=course,
                text=text,
                rationale=q.get("rationale", ""),
                is_published=False,
                review_status="PENDING",
                uploaded_by=request.user,
            )
            for pos, choice in enumerate(choices):
                Choice.objects.create(
                    question=question,
                    text=choice.get("text", "").strip(),
                    is_correct=bool(choice.get("is_correct")),
                    position=pos,
                )
            created += 1

        return Response({
            "created": created,
            "message": f"{created} question(s) submitted for review. They'll appear in the quiz once approved.",
        })


class MySubmissionsView(APIView):
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        questions = (
            Question.objects.filter(uploaded_by=request.user)
            .select_related("course")
            .order_by("-created_at")
        )
        return Response([
            {
                "id": str(q.id),
                "text": q.text,
                "course_code": q.course.code,
                "course_title": q.course.title,
                "review_status": q.review_status,
                "review_note": q.review_note,
                "created_at": q.created_at.isoformat(),
            }
            for q in questions
        ])


# ─── Weak Areas ──────────────────────────────────────────────────────────────

class WeakAreasView(APIView):
    """Return the student's weakest courses based on quiz accuracy."""
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        from collections import defaultdict

        answers = (
            QuizAnswer.objects.filter(
                attempt__student=request.user,
                attempt__completed_at__isnull=False,
            )
            .select_related("question__course")
        )

        stats = defaultdict(lambda: {"total": 0, "correct": 0, "course": None})

        for ans in answers:
            course = ans.question.course
            key = course.id
            stats[key]["course"] = course
            stats[key]["total"] += 1
            if ans.is_correct:
                stats[key]["correct"] += 1

        result = []
        for data in stats.values():
            if data["total"] < 3:
                continue
            accuracy = round((data["correct"] / data["total"]) * 100)
            if accuracy < 60:
                course = data["course"]
                result.append({
                    "course_id": str(course.id),
                    "course_code": course.code,
                    "course_title": course.title,
                    "accuracy": accuracy,
                    "correct": data["correct"],
                    "total": data["total"],
                })

        result.sort(key=lambda x: x["accuracy"])
        return Response(result[:5])


# ─── Leaderboard ─────────────────────────────────────────────────────────────

def _mask_leaderboard_name(full_name: str) -> str:
    parts = [p for p in (full_name or "").strip().split() if p]
    if not parts:
        return "Student"
    if len(parts) == 1:
        return parts[0]
    return f"{parts[0]} {parts[-1][0].upper()}."


class LeaderboardView(APIView):
    """Return top 20 students in cohort ranked by question-weighted Bayesian mastery."""
    permission_classes = (permissions.IsAuthenticated,)

    def get(self, request):
        from django.db.models import Sum
        from django.db.models.functions import Coalesce

        User = get_user_model()
        is_admin = bool(getattr(request.user, "is_staff", False) or getattr(request.user, "is_superuser", False))

        if is_admin:
            target_program = str(request.query_params.get("program") or "ALL").strip().upper()
            raw_level = str(request.query_params.get("level") or "ALL").strip().upper()
            if raw_level == "ALL":
                target_level = "ALL"
            else:
                try:
                    target_level = int(raw_level)
                except ValueError:
                    target_level = "ALL"
        else:
            target_program = str(getattr(request.user, "program", "GENERAL")).strip().upper()
            target_level = int(getattr(request.user, "level", 100) or 100)

        exclude_kwargs = {}
        if any(f.name == "role" for f in User._meta.fields):
            exclude_kwargs["role__iexact"] = "ADMIN"

        filter_kwargs = {
            "is_staff": False,
            "is_superuser": False,
            "quiz_attempts__completed_at__isnull": False,
        }
        if target_program != "ALL":
            filter_kwargs["program__iexact"] = target_program
        if target_level != "ALL":
            filter_kwargs["level"] = target_level

        base_qs = (
            User.objects.filter(**filter_kwargs)
            .exclude(**exclude_kwargs)
            .annotate(
                total_quizzes=Count("quiz_attempts"),
                total_questions_answered=Coalesce(Sum("quiz_attempts__total_questions"), 0),
                total_correct_answers=Coalesce(Sum("quiz_attempts__correct_answers"), 0),
                raw_avg=Avg("quiz_attempts__score_percentage"),
            )
            .filter(total_quizzes__gte=1)
        )

        # Bayesian rating: 60% prior across 30 questions so 5-Q micro-quizzes cannot hijack #1
        scored = []
        for u in base_qs:
            if is_admin and u.id == request.user.id:
                continue
            q_cnt = int(u.total_questions_answered or 0)
            c_cnt = int(u.total_correct_answers or 0)
            raw_pct = float(u.raw_avg or 0.0)
            if q_cnt <= 0:
                q_cnt = int(u.total_quizzes) * 10
                c_cnt = round((raw_pct / 100.0) * q_cnt, 2)
            w_score = ((c_cnt + 18.0) / (q_cnt + 30.0)) * 100.0
            scored.append((u, round(w_score, 1), round(raw_pct, 1), q_cnt))

        scored.sort(key=lambda x: (-x[1], -x[3], -x[0].total_quizzes))

        user_rank, user_score = None, 0.0
        for idx, (u, w_score, _r, _q) in enumerate(scored, start=1):
            if u.id == request.user.id:
                user_rank, user_score = idx, w_score
                break

        data = [
            {
                "rank": idx + 1,
                "name": _mask_leaderboard_name(u.full_name),
                "average_score": w_score,
                "raw_average_score": raw_pct,
                "total_quizzes": u.total_quizzes,
                "total_questions": q_cnt,
                "program": getattr(u, "program", ""),
                "level": getattr(u, "level", None),
                "is_current_user": u.id == request.user.id,
            }
            for idx, (u, w_score, raw_pct, q_cnt) in enumerate(scored[:20])
        ]

        return Response({
            "leaderboard": data,
            "my_rank": user_rank,
            "my_score": user_score,
            "program": target_program,
            "level": target_level,
            "is_admin": is_admin,
        })


class PracticeAttemptLogView(APIView):
    """Record completed CBT Simulator or timed practice rounds toward cohort rankings."""
    permission_classes = (permissions.IsAuthenticated, IsSubscribed)

    def post(self, request):
        if getattr(request.user, "is_staff", False) or getattr(request.user, "is_superuser", False):
            return Response({"recorded": False, "detail": "Staff attempts excluded from student cohort."}, status=200)

        try:
            total = int(request.data.get("total_questions", 0))
            correct = int(request.data.get("correct_answers", 0))
        except (TypeError, ValueError):
            return Response({"detail": "Invalid question counts."}, status=400)

        if total < 1 or total > 250 or correct < 0 or correct > total:
            return Response({"detail": "Question counts out of valid range."}, status=400)

        course = None
        course_id = str(request.data.get("course_id") or "").strip()
        if course_id:
            course = Course.objects.filter(id=course_id, is_published=True).first()
        if course is None:
            user_prog = str(getattr(request.user, "program", "GENERAL") or "GENERAL").strip().upper()
            user_lvl = int(getattr(request.user, "level", 100) or 100)
            course = (
                Course.objects.filter(program__iexact=user_prog, level=user_lvl, is_published=True).first()
                or Course.objects.filter(program__iexact=user_prog, is_published=True).first()
                or Course.objects.filter(is_published=True).first()
            )
        if course is None:
            return Response({"recorded": False, "detail": "No published course available to attach attempt."}, status=200)

        score = round((correct / total) * 100, 2)
        attempt = QuizAttempt.objects.create(
            student=request.user,
            course=course,
            total_questions=total,
            correct_answers=correct,
            score_percentage=score,
            completed_at=timezone.now(),
        )
        from accounts.subscription_views import try_qualify_squad_referral
        try_qualify_squad_referral(request.user)
        return Response({
            "recorded": True,
            "attempt_id": str(attempt.id),
            "score_percentage": score,
        }, status=201)


def _enrolled_course_ids(user):
    if not user or not getattr(user, "is_authenticated", False):
        return set()
    return set(
        StudentCourseEnrollment.objects.filter(user=user).values_list("course_id", flat=True)
    )


def _hidden_course_ids(user):
    if not user or not getattr(user, "is_authenticated", False):
        return set()
    return set(
        StudentHiddenCourse.objects.filter(user=user).values_list("course_id", flat=True)
    )


def _default_course_ids_for_user(user):
    ids = set(
        Course.objects.filter(
            program=user.program,
            level=user.level,
            is_published=True,
        ).values_list("id", flat=True)
    )
    if getattr(user, "is_allied_health", False):
        ids |= _allied_mapped_course_ids(user)
    return ids


from rest_framework.permissions import IsAuthenticated

MAX_SAME_PROGRAM_EXTRAS = 12
MAX_EXTRA_COURSES_PER_STUDENT = 5  # cross-program approval cap


def _request_status_map(user):
    if not user or not getattr(user, "is_authenticated", False):
        return {}
    return {
        str(course_id): req_status
        for course_id, req_status in CourseEnrollmentRequest.objects.filter(user=user).values_list(
            "course_id", "status"
        )
    }


def _matching_school_peers(user):
    """Find other students in the same institution + program + level."""
    User = get_user_model()
    inst_ref_id = getattr(user, "institution_ref_id", None)
    inst_name = (getattr(user, "institution", "") or "").strip()
    if not inst_ref_id and not inst_name:
        return User.objects.none(), ""

    qs = User.objects.filter(program=user.program, level=user.level).exclude(id=user.id)
    if inst_ref_id:
        qs = qs.filter(institution_ref_id=inst_ref_id)
        label = getattr(getattr(user, "institution_ref", None), "name", "") or inst_name
    else:
        qs = qs.filter(institution__iexact=inst_name)
        label = inst_name
    return qs, label


import re as _re

_SEARCH_STOPWORDS = {
    "of", "and", "the", "for", "in", "to", "a", "an", "with", "on", "at", "by", "basic",
}

_SEARCH_SPELLING_SUBS = [
    ("haem", "hem"),
    ("paed", "ped"),
    ("anaem", "anem"),
    ("orthopaed", "orthoped"),
    ("gynaec", "gynec"),
    ("diarrhoea", "diarrhea"),
    ("oedema", "edema"),
    ("leukaem", "leukem"),
    ("foetal", "fetal"),
    ("oesophag", "esophag"),
    ("tumour", "tumor"),
    ("behaviour", "behavior"),
    ("counsell", "counsel"),
    ("programme", "program"),
    ("organis", "organiz"),
    ("immunis", "immuniz"),
    ("colour", "color"),
    ("defence", "defense"),
    ("analyse", "analyze"),
    ("modell", "model"),
    ("labour", "labor"),
]

_SEARCH_ALIASES = {
    "biostats": ["biostatistics", "statistics"],
    "biostat": ["biostatistics", "statistics"],
    "stats": ["statistics", "biostatistics"],
    "epi": ["epidemiology", "immunization"],
    "pharm": ["pharmacology", "therapeutics"],
    "pharma": ["pharmacology", "therapeutics"],
    "anat": ["anatomy"],
    "physio": ["physiology"],
    "micro": ["microbiology", "bacteriology"],
    "parasit": ["parasitology"],
    "haem": ["haematology", "hematology"],
    "hem": ["hematology", "haematology"],
    "heme": ["hematology", "haematology"],
    "chem": ["chemistry", "biochemistry"],
    "biochem": ["biochemistry"],
    "histopath": ["histopathology"],
    "cyto": ["cytology"],
    "bact": ["bacteriology"],
    "viro": ["virology"],
    "immuno": ["immunology", "immunohematology"],
    "transfusion": ["immunohematology", "blood"],
    "medterm": ["medical", "terminology"],
    "obs": ["obstetric", "midwifery"],
    "psych": ["psychiatric", "psychology", "mental"],
    "nutr": ["nutrition", "dietetics"],
    "lab": ["laboratory"],
    "mgmt": ["management"],
    "intro": ["introduction", "foundations"],
    "comm": ["community"],
    "rehab": ["rehabilitation"],
    "icd": ["icd-10", "icd-11", "coding", "classification"],
    "dhims": ["dhims2"],
    "lhims": ["lhims", "health data"],
    "ehr": ["ehr", "information systems"],
    "m&e": ["monitoring", "evaluation"],
    "ncd": ["non-communicable"],
    "tb": ["tuberculosis", "tb,"],
    "hiv": ["hiv"],
    "cpr": ["emergency", "resuscitation"],
    "1": ["i"],
    "2": ["ii"],
    "3": ["iii"],
    "4": ["iv"],
    "i": ["1"],
    "ii": ["2"],
    "iii": ["3"],
    "iv": ["4"],
}


def _normalize_search_text(value: str) -> str:
    return _re.sub(r"[^a-z0-9]+", " ", (value or "").lower()).strip()


def _expand_token_variants(token: str) -> set[str]:
    variants = {token}
    for uk, us in _SEARCH_SPELLING_SUBS:
        if uk in token:
            variants.add(token.replace(uk, us))
        if us in token:
            variants.add(token.replace(us, uk))
    for alt in _SEARCH_ALIASES.get(token, []):
        variants.add(alt)
    if len(token) >= 5 and token.endswith("s"):
        variants.add(token[:-1])
    if len(token) >= 4 and not token.endswith("s"):
        variants.add(token + "s")
    return {v for v in variants if v}


def _search_token_groups(raw_query: str) -> list[set[str]]:
    norm = _normalize_search_text(raw_query)
    if not norm:
        return []
    parts = [t for t in norm.split() if len(t) >= 1]
    meaningful = [t for t in parts if t not in _SEARCH_STOPWORDS]
    chosen = meaningful if meaningful else parts
    # Keep at most 6 tokens so SQL OR queries stay fast and clean
    return [_expand_token_variants(t) for t in chosen[:6]]


class CourseCatalogSearchView(APIView):
    """Search-only catalog lookup tolerant to multi-word queries, UK/US medical spellings,
    common abbreviations, and Roman numerals. Returns [] unless q>=2 chars OR browse_level."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        q = (request.query_params.get("q") or "").strip()
        browse_level = (request.query_params.get("browse_level") or "").strip()

        base_qs = Course.objects.filter(is_published=True).annotate(
            _question_count=Count(
                "questions",
                filter=Q(questions__review_status="APPROVED", questions__is_published=True),
                distinct=True,
            )
        )
        if getattr(user, "is_allied_health", False):
            base_qs = base_qs.exclude(category="N&MC Focus")

        if browse_level in {"100", "200", "300", "400"}:
            matches = list(
                base_qs.filter(program=user.program, level=int(browse_level))
                .order_by("semester", "code")[:40]
            )
        elif len(q) >= 2:
            from .models import InstitutionCourseMap

            groups = _search_token_groups(q)
            all_variants = set()
            for grp in groups:
                all_variants |= grp

            match_q = Q()
            for v in all_variants:
                if len(v) == 1 and v not in {"1", "2", "3", "4", "i"}:
                    continue
                match_q |= Q(code__icontains=v) | Q(title__icontains=v) | Q(description__icontains=v)

            icm_text_by_course: dict = {}
            if all_variants:
                icm_q = Q()
                for v in all_variants:
                    if len(v) == 1 and v not in {"1", "2", "3", "4", "i"}:
                        continue
                    icm_q |= Q(local_code__icontains=v) | Q(local_title__icontains=v)
                icm_rows = (
                    InstitutionCourseMap.objects.filter(is_published=True)
                    .filter(icm_q)
                    .prefetch_related("topics")[:150]
                )
                for icm in icm_rows:
                    blob = _normalize_search_text(f"{icm.local_code} {icm.local_title}")
                    for t in icm.topics.all():
                        if t.backing_course_id:
                            icm_text_by_course.setdefault(t.backing_course_id, []).append(blob)

            icm_backing_ids = set(icm_text_by_course.keys())
            if match_q:
                raw_matches = list(base_qs.filter(match_q | Q(id__in=icm_backing_ids)))
            elif icm_backing_ids:
                raw_matches = list(base_qs.filter(id__in=icm_backing_ids))
            else:
                raw_matches = []

            norm_phrase = _normalize_search_text(q)
            user_lvl = int(getattr(user, "level", 100) or 100)
            scored = []
            for c in raw_matches:
                icm_blob = " ".join(icm_text_by_course.get(c.id, []))
                hay = _normalize_search_text(f"{c.code} {c.title} {c.description or ''} {icm_blob}")
                hay_tokens = set(hay.split())
                matched_groups = 0
                for grp in groups:
                    hit = False
                    for v in grp:
                        if v in {"1", "2", "3", "4", "i", "ii", "iii", "iv"}:
                            if v in hay_tokens:
                                hit = True
                                break
                        elif v in hay:
                            hit = True
                            break
                    if hit:
                        matched_groups += 1
                if groups and matched_groups == 0:
                    continue
                all_matched = (matched_groups == len(groups)) if groups else True
                phrase_hit = bool(norm_phrase and norm_phrase in hay)
                scored.append((
                    0 if all_matched else 1,
                    0 if phrase_hit else 1,
                    -matched_groups,
                    0 if c.program == user.program else 1,
                    abs(int(c.level or 100) - user_lvl),
                    0 if (getattr(c, "_question_count", 0) or 0) > 0 else 1,
                    int(c.level or 100),
                    c.semester,
                    c.code,
                    c,
                ))
            scored.sort(key=lambda row: row[:-1])
            matches = [row[-1] for row in scored[:30]]
        else:
            return Response({"results": [], "query": q})

        enrolled_ids = {str(cid) for cid in _enrolled_course_ids(user)}
        hidden_ids = {str(cid) for cid in _hidden_course_ids(user)}
        default_ids = {str(cid) for cid in _default_course_ids_for_user(user)}
        req_map = _request_status_map(user)

        payload = CourseListSerializer(matches, many=True).data
        for item in payload:
            cid = str(item["id"])
            is_same_program = (item.get("program") == user.program)
            is_hidden = cid in hidden_ids
            is_default = cid in default_ids
            is_added = ((cid in enrolled_ids) or is_default) and not is_hidden
            item["same_program"] = is_same_program
            item["is_default"] = is_default
            item["is_hidden"] = is_hidden
            item["is_added"] = is_added
            item["instant_add"] = (is_same_program or is_hidden or bool(user.is_staff or user.is_superuser)) and not is_added
            item["request_status"] = "APPROVED" if (cid in enrolled_ids) else req_map.get(cid)
        return Response({"results": payload, "query": q, "browse_level": browse_level or None})


class CourseEnrollmentView(APIView):
    """Two-tier course management:
    - Same-program courses (any level): instant add/unhide (cap 12 extras) so Allied Health &
      Nursing students can match their own school's exact semester schedule with zero waiting.
    - Cross-program courses: still require staff/admin approval via CourseEnrollmentRequest.
    - DELETE removes an extra course OR hides a default course from the student's shelf.
    """

    permission_classes = [IsAuthenticated]

    def post(self, request, course_id):
        try:
            course = Course.objects.get(id=course_id, is_published=True)
        except Course.DoesNotExist:
            return Response({"error": "Course not found."}, status=status.HTTP_404_NOT_FOUND)

        if getattr(request.user, "is_allied_health", False) and course.category == "N&MC Focus":
            return Response({"error": "This course is reserved for N&MC tracks."}, status=status.HTTP_403_FORBIDDEN)

        # 1. If the student simply hid this default/previously enrolled course, unhide instantly
        deleted_hidden, _ = StudentHiddenCourse.objects.filter(user=request.user, course=course).delete()
        if deleted_hidden:
            return Response(
                {
                    "course_id": str(course.id),
                    "code": course.code,
                    "title": course.title,
                    "is_added": True,
                    "is_hidden": False,
                    "instant": True,
                    "same_program": (course.program == request.user.program),
                    "request_status": CourseEnrollmentRequest.Status.APPROVED,
                    "message": f"{course.code} restored to your courses.",
                },
                status=status.HTTP_200_OK,
            )

        # 2. Already enrolled
        if StudentCourseEnrollment.objects.filter(user=request.user, course=course).exists():
            return Response(
                {
                    "course_id": str(course.id),
                    "code": course.code,
                    "title": course.title,
                    "is_added": True,
                    "instant": True,
                    "same_program": (course.program == request.user.program),
                    "request_status": CourseEnrollmentRequest.Status.APPROVED,
                },
                status=status.HTTP_200_OK,
            )

        # 3. Same-program (any level) or staff -> INSTANT self-serve add!
        same_program = (course.program == request.user.program)
        if same_program or request.user.is_staff or request.user.is_superuser:
            same_extra_count = StudentCourseEnrollment.objects.filter(
                user=request.user,
                course__program=request.user.program,
            ).count()
            if same_program and same_extra_count >= MAX_SAME_PROGRAM_EXTRAS and not (request.user.is_staff or request.user.is_superuser):
                return Response(
                    {"error": f"Shelf limit reached: remove an extra {request.user.program} course before adding more (max {MAX_SAME_PROGRAM_EXTRAS})."},
                    status=status.HTTP_400_BAD_REQUEST,
                )

            StudentCourseEnrollment.objects.get_or_create(user=request.user, course=course)
            # Clear/approve any stale request row for this same course
            CourseEnrollmentRequest.objects.filter(user=request.user, course=course).update(
                status=CourseEnrollmentRequest.Status.APPROVED,
                reviewed_at=timezone.now(),
            )
            return Response(
                {
                    "course_id": str(course.id),
                    "code": course.code,
                    "title": course.title,
                    "is_added": True,
                    "instant": True,
                    "same_program": same_program,
                    "request_status": CourseEnrollmentRequest.Status.APPROVED,
                    "message": f"{course.code} added instantly to your {request.user.program} course list.",
                },
                status=status.HTTP_200_OK,
            )

        # 4. Cross-program -> keep admin approval permission request
        existing_req = CourseEnrollmentRequest.objects.filter(user=request.user, course=course).first()
        if existing_req:
            if existing_req.status == CourseEnrollmentRequest.Status.APPROVED:
                StudentCourseEnrollment.objects.get_or_create(user=request.user, course=course)
                return Response(
                    {
                        "course_id": str(course.id),
                        "is_added": True,
                        "same_program": False,
                        "request_status": CourseEnrollmentRequest.Status.APPROVED,
                    },
                    status=status.HTTP_200_OK,
                )
            return Response(
                {
                    "course_id": str(course.id),
                    "is_added": False,
                    "same_program": False,
                    "request_status": existing_req.status,
                    "message": "Permission request already submitted for this cross-program course.",
                },
                status=status.HTTP_200_OK,
            )

        cross_active_count = (
            StudentCourseEnrollment.objects.filter(user=request.user)
            .exclude(course__program=request.user.program)
            .count()
            + CourseEnrollmentRequest.objects.filter(
                user=request.user,
                status=CourseEnrollmentRequest.Status.PENDING,
            )
            .exclude(course__program=request.user.program)
            .count()
        )
        if cross_active_count >= MAX_EXTRA_COURSES_PER_STUDENT:
            return Response(
                {
                    "error": f"Limit reached: you can have at most {MAX_EXTRA_COURSES_PER_STUDENT} cross-program course requests."
                },
                status=status.HTTP_400_BAD_REQUEST,
            )

        reason = (request.data.get("reason") or "").strip()[:240]
        req_obj = CourseEnrollmentRequest.objects.create(
            user=request.user,
            course=course,
            reason=reason,
            status=CourseEnrollmentRequest.Status.PENDING,
        )
        return Response(
            {
                "course_id": str(course.id),
                "code": course.code,
                "title": course.title,
                "is_added": False,
                "instant": False,
                "same_program": False,
                "request_status": req_obj.status,
                "message": "Cross-program course: permission requested. Await admin approval.",
            },
            status=status.HTTP_201_CREATED,
        )

    def delete(self, request, course_id):
        try:
            course = Course.objects.get(id=course_id)
        except Course.DoesNotExist:
            return Response({"error": "Course not found."}, status=status.HTTP_404_NOT_FOUND)

        removed_enr, _ = StudentCourseEnrollment.objects.filter(user=request.user, course=course).delete()
        CourseEnrollmentRequest.objects.filter(
            user=request.user,
            course=course,
            status=CourseEnrollmentRequest.Status.PENDING,
        ).delete()

        default_ids = _default_course_ids_for_user(request.user)
        is_hidden = False
        if course.id in default_ids:
            StudentHiddenCourse.objects.get_or_create(user=request.user, course=course)
            is_hidden = True
            msg = f"{course.code} hidden from your list. Restore anytime under Hidden Courses."
        elif removed_enr:
            msg = f"{course.code} removed from your list."
        else:
            msg = f"{course.code} updated."

        return Response(
            {
                "course_id": str(course.id),
                "is_added": False,
                "is_hidden": is_hidden,
                "message": msg,
            },
            status=status.HTTP_200_OK,
        )


class SchoolCoursePresetView(APIView):
    """Returns hidden courses for the current user AND crowdsourced course adjustments
    from classmates sharing the same (institution, program, level)."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        hidden_qs = (
            Course.objects.filter(id__in=_hidden_course_ids(user), is_published=True)
            .annotate(
                _question_count=Count(
                    "questions",
                    filter=Q(questions__review_status="APPROVED", questions__is_published=True),
                    distinct=True,
                )
            )
            .order_by("level", "semester", "code")
        )
        hidden_courses = list(CourseListSerializer(hidden_qs, many=True).data)

        peers_qs, inst_label = _matching_school_peers(user)
        peer_ids = list(peers_qs.values_list("id", flat=True))
        if not peer_ids:
            return Response({
                "has_institution": bool(inst_label),
                "institution_label": inst_label,
                "customizing_peer_count": 0,
                "suggested_adds": [],
                "suggested_hides": [],
                "hidden_courses": hidden_courses,
            })

        customizing_user_ids = set(
            StudentCourseEnrollment.objects.filter(user_id__in=peer_ids, course__program=user.program)
            .values_list("user_id", flat=True)
        ) | set(
            StudentHiddenCourse.objects.filter(user_id__in=peer_ids)
            .values_list("user_id", flat=True)
        )

        my_enrolled = _enrolled_course_ids(user)
        my_hidden = _hidden_course_ids(user)
        my_defaults = _default_course_ids_for_user(user)

        add_rows = (
            StudentCourseEnrollment.objects.filter(user_id__in=peer_ids, course__program=user.program, course__is_published=True)
            .values("course_id")
            .annotate(cnt=Count("user_id", distinct=True))
            .order_by("-cnt")[:10]
        )
        hide_rows = (
            StudentHiddenCourse.objects.filter(user_id__in=peer_ids, course_id__in=my_defaults, course__is_published=True)
            .values("course_id")
            .annotate(cnt=Count("user_id", distinct=True))
            .order_by("-cnt")[:10]
        )

        suggested_add_ids = [r["course_id"] for r in add_rows if r["course_id"] not in my_enrolled and r["course_id"] not in my_defaults]
        add_cnt_map = {str(r["course_id"]): r["cnt"] for r in add_rows}
        suggested_add_objs = (
            Course.objects.filter(id__in=suggested_add_ids)
            .annotate(
                _question_count=Count(
                    "questions",
                    filter=Q(questions__review_status="APPROVED", questions__is_published=True),
                    distinct=True,
                )
            )
            .order_by("level", "semester", "code")
        )
        suggested_adds = []
        for item in CourseListSerializer(suggested_add_objs, many=True).data:
            item["peer_count"] = add_cnt_map.get(str(item["id"]), 0)
            suggested_adds.append(item)

        suggested_hide_ids = [r["course_id"] for r in hide_rows if r["course_id"] not in my_hidden]
        hide_cnt_map = {str(r["course_id"]): r["cnt"] for r in hide_rows}
        suggested_hide_objs = (
            Course.objects.filter(id__in=suggested_hide_ids)
            .annotate(
                _question_count=Count(
                    "questions",
                    filter=Q(questions__review_status="APPROVED", questions__is_published=True),
                    distinct=True,
                )
            )
            .order_by("level", "semester", "code")
        )
        suggested_hides = []
        for item in CourseListSerializer(suggested_hide_objs, many=True).data:
            item["peer_count"] = hide_cnt_map.get(str(item["id"]), 0)
            suggested_hides.append(item)

        return Response({
            "has_institution": bool(inst_label),
            "institution_label": inst_label,
            "customizing_peer_count": len(customizing_user_ids),
            "suggested_adds": suggested_adds,
            "suggested_hides": suggested_hides,
            "hidden_courses": hidden_courses,
        })


class ApplySchoolCoursePresetView(APIView):
    """One-click sync applying classmates' same-program course adds/hides for the student's school."""

    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        peers_qs, inst_label = _matching_school_peers(user)
        peer_ids = list(peers_qs.values_list("id", flat=True))
        if not peer_ids:
            return Response({"error": "No classmate preset available yet for your school."}, status=status.HTTP_400_BAD_REQUEST)

        my_defaults = _default_course_ids_for_user(user)
        existing_same = StudentCourseEnrollment.objects.filter(user=user, course__program=user.program).count()
        room = max(0, MAX_SAME_PROGRAM_EXTRAS - existing_same)

        added = 0
        add_candidates = (
            StudentCourseEnrollment.objects.filter(
                user_id__in=peer_ids,
                course__program=user.program,
                course__is_published=True,
            )
            .values("course_id")
            .annotate(cnt=Count("user_id", distinct=True))
            .order_by("-cnt")
        )
        for row in add_candidates:
            cid = row["course_id"]
            if cid in my_defaults:
                continue
            StudentHiddenCourse.objects.filter(user=user, course_id=cid).delete()
            if StudentCourseEnrollment.objects.filter(user=user, course_id=cid).exists():
                continue
            if room <= 0:
                break
            StudentCourseEnrollment.objects.create(user=user, course_id=cid)
            room -= 1
            added += 1

        hidden = 0
        hide_candidates = (
            StudentHiddenCourse.objects.filter(
                user_id__in=peer_ids,
                course_id__in=my_defaults,
                course__is_published=True,
            )
            .values("course_id")
            .annotate(cnt=Count("user_id", distinct=True))
            .order_by("-cnt")
        )
        for row in hide_candidates:
            _, created = StudentHiddenCourse.objects.get_or_create(user=user, course_id=row["course_id"])
            if created:
                hidden += 1

        return Response({
            "institution_label": inst_label,
            "added_count": added,
            "hidden_count": hidden,
            "message": f"Applied {inst_label} preset: +{added} course(s) added, {hidden} hidden.",
        })


class MissingCourseRequestView(APIView):
    """Lets students report courses not yet in the catalog (tagged by school, program, level)."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        rows = MissingCourseRequest.objects.filter(user=request.user)[:20]
        return Response({
            "results": [
                {
                    "id": str(r.id),
                    "course_code": r.course_code,
                    "course_title": r.course_title,
                    "status": r.status,
                    "created_at": r.created_at.isoformat(),
                }
                for r in rows
            ]
        })

    def post(self, request):
        course_title = (request.data.get("course_title") or "").strip()[:200]
        course_code = (request.data.get("course_code") or "").strip()[:40]
        search_query = (request.data.get("search_query") or "").strip()[:200]

        if len(course_title) < 2:
            return Response(
                {"error": "Please enter the course title (at least 2 characters)."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        existing = MissingCourseRequest.objects.filter(
            user=request.user,
            course_title__iexact=course_title,
        ).first()
        if existing:
            return Response(
                {
                    "id": str(existing.id),
                    "course_title": existing.course_title,
                    "status": existing.status,
                    "message": "You already requested this course — it is on our list to add.",
                },
                status=status.HTTP_200_OK,
            )

        inst_ref = getattr(request.user, "institution_ref", None)
        inst_name = (getattr(inst_ref, "name", None) or getattr(request.user, "institution", "") or "").strip()[:200]

        req_obj = MissingCourseRequest.objects.create(
            user=request.user,
            course_code=course_code,
            course_title=course_title,
            search_query=search_query,
            program=str(getattr(request.user, "program", "") or ""),
            level=int(getattr(request.user, "level", 100) or 100),
            institution=inst_name,
        )
        return Response(
            {
                "id": str(req_obj.id),
                "course_code": req_obj.course_code,
                "course_title": req_obj.course_title,
                "status": req_obj.status,
                "message": f"Thanks! We logged '{req_obj.course_title}' ({req_obj.program} Level {req_obj.level}) so it can be added.",
            },
            status=status.HTTP_201_CREATED,
        )


class CourseEnrollmentRequestListView(APIView):
    """Staff/admin endpoint to list student course permission requests."""

    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"detail": "Administrator access required."}, status=status.HTTP_403_FORBIDDEN)

        status_filter = (request.query_params.get("status") or "PENDING").strip().upper()
        qs = CourseEnrollmentRequest.objects.select_related("user", "course", "reviewed_by")
        if status_filter and status_filter != "ALL":
            qs = qs.filter(status=status_filter)

        items = [
            {
                "id": str(req.id),
                "user_id": str(req.user_id),
                "student_email": getattr(req.user, "email", "") or str(req.user),
                "student_name": getattr(req.user, "full_name", "") or getattr(req.user, "username", "") or str(req.user),
                "course_id": str(req.course_id),
                "course_code": req.course.code,
                "course_title": req.course.title,
                "program_display": req.course.get_program_display() if hasattr(req.course, "get_program_display") else req.course.program,
                "level_display": f"Level {req.course.level}",
                "reason": req.reason,
                "status": req.status,
                "reviewed_at": req.reviewed_at.isoformat() if req.reviewed_at else None,
                "created_at": req.created_at.isoformat(),
            }
            for req in qs[:100]
        ]
        return Response({"results": items})


class CourseEnrollmentRequestReviewView(APIView):
    """Staff/admin endpoint to approve or reject a student course permission request."""

    permission_classes = [IsAuthenticated]

    def post(self, request, request_id):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"detail": "Administrator access required."}, status=status.HTTP_403_FORBIDDEN)

        action = (request.data.get("action") or "").strip().lower()
        if action not in {"approve", "reject"}:
            return Response(
                {"error": "Invalid action. Expected 'approve' or 'reject'."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        try:
            req_obj = CourseEnrollmentRequest.objects.select_related("user", "course").get(id=request_id)
        except CourseEnrollmentRequest.DoesNotExist:
            return Response({"error": "Enrollment request not found."}, status=status.HTTP_404_NOT_FOUND)

        now = timezone.now()
        if action == "approve":
            req_obj.status = CourseEnrollmentRequest.Status.APPROVED
            req_obj.reviewed_by = request.user
            req_obj.reviewed_at = now
            req_obj.save(update_fields=["status", "reviewed_by", "reviewed_at"])
            StudentCourseEnrollment.objects.get_or_create(user=req_obj.user, course=req_obj.course)
            return Response(
                {
                    "request_id": str(req_obj.id),
                    "course_id": str(req_obj.course_id),
                    "status": req_obj.status,
                    "is_added": True,
                },
                status=status.HTTP_200_OK,
            )

        req_obj.status = CourseEnrollmentRequest.Status.REJECTED
        req_obj.reviewed_by = request.user
        req_obj.reviewed_at = now
        req_obj.save(update_fields=["status", "reviewed_by", "reviewed_at"])
        StudentCourseEnrollment.objects.filter(user=req_obj.user, course=req_obj.course).delete()
        return Response(
            {
                "request_id": str(req_obj.id),
                "course_id": str(req_obj.course_id),
                "status": req_obj.status,
                "is_added": False,
            },
            status=status.HTTP_200_OK,
        )
