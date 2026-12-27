from .admin_alerts import send_admin_phone_alert
from django.apps import apps
from django.contrib.auth import get_user_model

User = get_user_model()
from django.db.models import Count, Max, Q
from django.utils import timezone
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView


FEATURE_LABELS = {
    "DASHBOARD": "Student Dashboard",
    "COURSES": "Courses & Past Questions",
    "QUIZ_PRACTICE": "Practice Quiz & Questions",
    "QUIZ_RESULTS": "Quiz Results & Review",
    "ALLIED_CLINICAL_LAB": "Allied Health Clinical Lab",
    "REFERENCE_ATLAS": "Clinical Reference & Diagram Atlas",
    "MY_SUBMISSIONS": "My Question Submissions",
    "MOMO_CHECKOUT": "MoMo Payment Verification",
    "SHARED_PLAN": "Shared Study/Care Plan",
    "CBT_SIMULATOR": "CBT Examination Simulator",
    "MOCK_EXAM": "60-Min Mock Exam",
    "AI_TUTOR": "AI Nursing Tutor",
    "SNAP_STUDY_PACK": "Snap-to-Study-Pack Generator",
    "VOICE_ORAL_VIVA": "Voice AI Oral Viva",
    "WARD_LANGUAGE_BRIDGE": "Ward Language Bridge (Twi/Ga/Ewe/Hausa)",
    "UNFOLDING_WARD_CASES": "Unfolding Ward Simulations",
    "VIBE_STUDY_HUB": "Vibe Study Hub",
    "ASSIGNMENT_STUDIO": "Assignment & Academic Studio",
    "CARE_PLANS": "NANDA Care Plans",
    "CLINICAL_LOGBOOK": "Clinical & OSCE Logbook",
    "PHARMACOLOGY": "Pharmacology & Drug Calc",
    "CLINICAL_CASES": "Clinical Case Studies",
    "SMART_REVISION": "Smart Revision & Flashcards",
    "STUDY_PLANNER": "Smart Study Planner",
    "ANALYTICS": "Performance Analytics",
    "LEADERBOARD": "Cohort Leaderboard",
    "COMMUNITY_LIBRARY": "Community NCP Library",
    "THEORY_PRACTICAL": "Theory & Practical Hub",
    "AMBASSADOR_HUB": "Ambassador Dashboard",
    "SUBSCRIBE_PAGE": "Subscription & Pass Page",
    "PROFILE": "Student Profile",
    "SUPPORT": "Help & Support",
}


def _model(app_label, name):
    try:
        return apps.get_model(app_label, name)
    except LookupError:
        return None


def _program_variants(raw_prog: str):
    key = (raw_prog or "").strip().upper()
    mapping = {
        "GENERAL": ["GENERAL", "RGN", "General Nursing", "General"],
        "RGN": ["GENERAL", "RGN", "General Nursing", "General"],
        "MIDWIFERY": ["MIDWIFERY", "RM", "Midwifery"],
        "RM": ["MIDWIFERY", "RM", "Midwifery"],
        "PSYCHIATRIC": ["PSYCHIATRIC", "RPN", "Psychiatric Nursing", "Psychiatric"],
        "RPN": ["PSYCHIATRIC", "RPN", "Psychiatric Nursing", "Psychiatric"],
        "COMMUNITY": ["COMMUNITY", "CHN", "Community Health Nursing", "Community"],
        "CHN": ["COMMUNITY", "CHN", "Community Health Nursing", "Community"],
        "NAC": ["NAC", "Nurse Assistant Clinical"],
        "NAP": ["NAP", "Nurse Assistant Preventive"],
    }
    return mapping.get(key, [raw_prog.strip()]) if key else []


def _has_field(Model, field_name):
    if not Model:
        return False
    return any(getattr(f, "name", None) == field_name for f in Model._meta.get_fields())


def _run_autonomous_supervisor_engine(force: bool = False):
    """Runs 24/7 self-operating student rescue, checkout recovery, expiry alerts & ambassador recruitment."""
    ActivityLog = _model("accounts", "UserActivityLog")
    UserNotification = _model("accounts", "UserNotification")
    Feedback = _model("accounts", "Feedback")
    Payment = _model("accounts", "Payment") or _model("subscriptions", "Payment")
    now_dt = timezone.now()
    day_td = timezone.timedelta(days=1)

    if not force and ActivityLog:
        try:
            recent_run = ActivityLog.objects.filter(
                action_type="AUTO_SUPERVISOR_RUN",
                created_at__gte=now_dt - timezone.timedelta(hours=2),
            ).exists()
            if recent_run:
                return {"skipped": True, "reason": "Ran within last 2 hours"}
        except Exception:
            pass

    def _create_auto_notif(target_user, tag_key, title, message, action_url="/subscribe", action_label="Open Now", ntype="INFO"):
        if not UserNotification:
            return False
        if ActivityLog and ActivityLog.objects.filter(
            user=target_user,
            action_type="AUTO_SUPERVISOR",
            feature_key=tag_key,
            created_at__gte=now_dt - timezone.timedelta(days=5),
        ).exists():
            return False
        kwargs = {
            "user": target_user,
            "title": title[:200],
            "message": message,
        }
        if _has_field(UserNotification, "notification_type"):
            kwargs["notification_type"] = ntype
        if _has_field(UserNotification, "action_url"):
            kwargs["action_url"] = action_url
        if _has_field(UserNotification, "action_label"):
            kwargs["action_label"] = action_label[:60]
        UserNotification.objects.create(**kwargs)
        # Auto-email disabled: deliver in-app bell alerts only to prevent Gmail bounce clutter.
        if ActivityLog:
            ActivityLog.objects.create(
                user=target_user,
                action_type="AUTO_SUPERVISOR",
                feature_key=tag_key,
                route_path=action_url,
                summary=f"Auto-Supervisor: {title}"[:255],
                program=str(getattr(target_user, "program", "") or "")[:24],
            )
            if tag_key in ("NEWBIE_RESCUE", "EXPIRY_24H_AUTO", "EXPIRED_WINBACK_AUTO", "ABANDONED_MOMO_AUTO"):
                if not ActivityLog.objects.filter(user=target_user, action_type="OUTREACH_SENT").exists():
                    ActivityLog.objects.create(
                        user=target_user,
                        action_type="OUTREACH_SENT",
                        feature_key="ADMIN_OUTREACH",
                        route_path=action_url,
                        summary=f"Auto-Supervisor Bell Alert ({tag_key})"[:255],
                        program=str(getattr(target_user, "program", "") or "")[:24],
                    )
        return True

    students_base = User.objects.filter(is_staff=False, is_superuser=False, is_active=True)
    newbies_rescued = 0
    checkout_recovered = 0
    expiry_alerts_sent = 0
    winbacks_sent = 0
    install_nudges_sent = 0
    ambassadors_invited = 0

    # 1. Rescue 0-visit newbies (20h - 96h old with 0 visits)
    for st in students_base.filter(
        date_joined__lte=now_dt - timezone.timedelta(hours=20),
        date_joined__gte=now_dt - timezone.timedelta(hours=96),
    )[:60]:
        has_visits = ActivityLog.objects.filter(user=st).exclude(feature_key="APP_INSTALL").exists() if ActivityLog else False
        if not has_visits:
            first = (getattr(st, "full_name", "") or "Nurse").strip().split()[0]
            prog = getattr(st, "program", "") or "Nursing"
            if _create_auto_notif(
                st,
                "NEWBIE_RESCUE",
                f"Welcome {first}! Your {prog} Starter Quiz is Ready",
                f"Hi {first}, your free NursifyGH access is active! Try a quick 10-question N&MC practice quiz or snap any lecture slide with Snap-to-Study-Pack today.",
                action_url="/courses",
                action_label="Start Quick Quiz",
            ):
                newbies_rescued += 1

    # 2. Abandoned MoMo Checkout / Subscribe Intent Recovery (45m - 36h ago, unpaid)
    if ActivityLog:
        sub_visitors = (
            ActivityLog.objects.filter(
                feature_key="SUBSCRIBE_PAGE",
                created_at__lte=now_dt - timezone.timedelta(minutes=45),
                created_at__gte=now_dt - timezone.timedelta(hours=36),
                user__is_staff=False,
                user__is_superuser=False,
            )
            .values_list("user_id", flat=True)
            .distinct()[:50]
        )
        for st in students_base.filter(id__in=sub_visitors):
            if getattr(st, "has_paid", False):
                continue
            first = (getattr(st, "full_name", "") or "Nurse").strip().split()[0]
            if _create_auto_notif(
                st,
                "ABANDONED_MOMO_AUTO",
                "Need Help Activating Your GHS 30 Semester Pass?",
                f"Hi {first}, we noticed you checked out the 120-day NursifyGH Semester Pass. If MoMo network delayed or you need instant activation help, tap below or send your MoMo screenshot on WhatsApp.",
                action_url="/subscribe",
                action_label="Complete Pass",
            ):
                checkout_recovered += 1

    # 3. Pre-expiry 24h alerts & 4. Just-expired win-back (0 - 5 days)
    if _has_field(User, "subscription_expires_at"):
        for st in students_base.filter(
            subscription_expires_at__gt=now_dt,
            subscription_expires_at__lte=now_dt + day_td,
        )[:60]:
            first = (getattr(st, "full_name", "") or "Nurse").strip().split()[0]
            if _create_auto_notif(
                st,
                "EXPIRY_24H_AUTO",
                "Heads Up: Your Free Access Ends in Under 24 Hours",
                f"Hi {first}, your NursifyGH free trial ends within 24 hours. Activate your 120-day Semester Pass (GHS 80, or from GHS 12) now so your past questions, CBT mocks, and AI Tutor never lock.",
                action_url="/subscribe",
                action_label="Keep Access (GHS 30)",
                ntype="WARNING",
            ):
                expiry_alerts_sent += 1

        for st in students_base.filter(
            subscription_expires_at__lte=now_dt,
            subscription_expires_at__gte=now_dt - timezone.timedelta(days=5),
        )[:60]:
            if getattr(st, "has_paid", False):
                continue
            first = (getattr(st, "full_name", "") or "Nurse").strip().split()[0]
            if _create_auto_notif(
                st,
                "EXPIRED_WINBACK_AUTO",
                "Your Study Progress is Saved — Unlock Full Access",
                f"Hi {first}, your 3-day free trial has ended, but your quiz scores are safely saved. Unlock all past questions, study guides & AI Tutor with a 120-day Semester Pass (GHS 80, or from GHS 12).",
                action_url="/subscribe",
                action_label="Activate Pass",
            ):
                winbacks_sent += 1

    # 5. Phone home-screen install nudge
    if _has_field(User, "app_installed"):
        for st in students_base.filter(
            app_installed=False,
            date_joined__lte=now_dt - timezone.timedelta(hours=12),
        )[:50]:
            first = (getattr(st, "full_name", "") or "Nurse").strip().split()[0]
            if _create_auto_notif(
                st,
                "INSTALL_NUDGE_AUTO",
                "Install NursifyGH on Your Phone Home Screen",
                f"Hi {first}, add NursifyGH to your phone home screen for 1-tap instant launch and lower mobile data usage (Chrome: Menu -> Install App | iPhone Safari: Share -> Add to Home Screen).",
                action_url="/dashboard",
                action_label="Got It",
            ):
                install_nudges_sent += 1

    # 6. Auto-recruit active learners (>=30 study logs) as Ambassadors
    if ActivityLog and _has_field(User, "is_ambassador"):
        top_active_ids = (
            ActivityLog.objects.filter(user__is_staff=False, user__is_superuser=False, user__is_ambassador=False)
            .values("user_id")
            .annotate(cnt=Count("id"))
            .filter(cnt__gte=30)
            .values_list("user_id", flat=True)[:25]
        )
        for st in students_base.filter(id__in=top_active_ids):
            first = (getattr(st, "full_name", "") or "Nurse").strip().split()[0]
            if _create_auto_notif(
                st,
                "AMBASSADOR_INVITE_AUTO",
                "Earn Up to GHS 16 Per Classmate — You're Invited as a Campus Ambassador!",
                f"Hi {first}, you're one of NursifyGH's top learners! Activate your free Ambassador link in 1 tap and earn up to GHS 16 MoMo commission (GHS 2.50 Sprint, GHS 6 Monthly, GHS 16 Semester Pass) for every classmate who subscribes.",
                action_url="/ambassador",
                action_label="Activate Link",
            ):
                ambassadors_invited += 1

    pending_payments = 0
    if Payment and _has_field(Payment, "status"):
        try:
            pending_payments = Payment.objects.filter(status__iexact="PENDING").count()
        except Exception:
            pass

    open_feedback = 0
    if Feedback and _has_field(Feedback, "status"):
        try:
            open_feedback = Feedback.objects.filter(status="OPEN").count()
        except Exception:
            pass

    total_automated = (
        newbies_rescued
        + checkout_recovered
        + expiry_alerts_sent
        + winbacks_sent
        + install_nudges_sent
        + ambassadors_invited
    )

    if ActivityLog:
        actor = User.objects.filter(is_superuser=True).first() or User.objects.filter(is_staff=True).first()
        if actor:
            try:
                ActivityLog.objects.create(
                    user=actor,
                    action_type="AUTO_SUPERVISOR_RUN",
                    feature_key="SLEEP_PROOF_ENGINE",
                    route_path="/admin-activity",
                    summary=(
                        f"Auto-Sweep: {total_automated} actions "
                        f"({newbies_rescued} newbies, {checkout_recovered} checkouts, "
                        f"{expiry_alerts_sent} 24h-expiry, {winbacks_sent} win-backs, "
                        f"{install_nudges_sent} installs, {ambassadors_invited} ambassadors)"
                    )[:255],
                )
            except Exception:
                pass

    all_contacted = (
        list(ActivityLog.objects.filter(action_type="OUTREACH_SENT").values_list("user_id", flat=True).distinct())
        if ActivityLog
        else []
    )
    return {
        "ok": True,
        "newbies_rescued": newbies_rescued,
        "checkout_recovered": checkout_recovered,
        "expiry_alerts_sent": expiry_alerts_sent,
        "winbacks_sent": winbacks_sent,
        "install_nudges_sent": install_nudges_sent,
        "ambassadors_invited": ambassadors_invited,
        "total_automated": total_automated,
        "pending_payments": pending_payments,
        "open_feedback": open_feedback,
        "health_status": "HEALTHY",
        "contacted_student_ids": all_contacted,
    }


class TelemetryEventView(APIView):
    """Records student feature/page visits and PWA home-screen install status."""
    permission_classes = [IsAuthenticated]

    def post(self, request):
        user = request.user
        now = timezone.now()
        data = request.data or {}

        event_type = str(data.get("event_type") or "PAGE_VISIT").strip().upper()[:48]
        feature_key = str(data.get("feature_key") or "").strip().upper()[:64]
        feature_label = str(data.get("feature_label") or "").strip()[:140]
        route_path = str(data.get("route_path") or "").strip()[:200]
        platform = str(data.get("platform") or "").strip()[:40]
        is_standalone = bool(data.get("is_standalone"))

        update_fields = []
        if _has_field(type(user), "last_seen_at"):
            user.last_seen_at = now
            update_fields.append("last_seen_at")

        newly_installed = False
        if (is_standalone or event_type == "PWA_INSTALLED") and _has_field(type(user), "app_installed"):
            if not getattr(user, "app_installed", False):
                user.app_installed = True
                update_fields.append("app_installed")
                newly_installed = True
                if _has_field(type(user), "app_installed_at") and not getattr(user, "app_installed_at", None):
                    user.app_installed_at = now
                    update_fields.append("app_installed_at")
            if platform and _has_field(type(user), "app_install_platform") and getattr(user, "app_install_platform", "") != platform:
                user.app_install_platform = platform
                update_fields.append("app_install_platform")
        elif event_type == "PWA_UNINSTALLED" and not is_standalone and _has_field(type(user), "app_installed"):
            if getattr(user, "app_installed", False):
                user.app_installed = False
                update_fields.append("app_installed")
                if _has_field(type(user), "app_installed_at"):
                    user.app_installed_at = None
                    update_fields.append("app_installed_at")
                if _has_field(type(user), "app_install_platform"):
                    user.app_install_platform = ""
                    update_fields.append("app_install_platform")

        if update_fields:
            user.save(update_fields=list(dict.fromkeys(update_fields)))

        # Only log student activity so admin browsing never skews student analytics
        ActivityLog = _model("accounts", "UserActivityLog")
        if ActivityLog and not (user.is_staff or user.is_superuser):
            prog = getattr(user, "program", "") or ""
            if newly_installed:
                ActivityLog.objects.create(
                    user=user,
                    action_type="PWA_INSTALLED",
                    feature_key="APP_INSTALL",
                    route_path=route_path or "/dashboard",
                    summary=f"Installed NursifyGH app on home screen ({platform or 'Mobile/Desktop'})",
                    program=prog,
                )

            if event_type == "PAGE_VISIT" and feature_key:
                label = feature_label or FEATURE_LABELS.get(feature_key) or feature_key.replace("_", " ").title()
                summary = f"Visited {label}" + (f" ({route_path})" if route_path else "")
                ActivityLog.objects.create(
                    user=user,
                    action_type="PAGE_VISIT",
                    feature_key=feature_key,
                    route_path=route_path,
                    summary=summary[:255],
                    program=prog,
                )
                sname = getattr(user, "full_name", "") or user.email
                lvl = getattr(user, "level", "") or ""
                phone = getattr(user, "phone_number", "") or "No phone"
                if feature_key == "SUBSCRIBE_PAGE":
                    send_admin_phone_alert(
                        "💳 MoMo Checkout / Subscribe Page Opened",
                        [
                            f"Student: {sname} ({prog} L{lvl})",
                            f"Phone: {phone} | Email: {user.email}",
                            "Action: Check MoMo / Admin Activity if payment delays.",
                        ],
                        dedupe_key=f"sub_visit:{user.pk}",
                        cooldown_seconds=1800,
                    )
                else:
                    send_admin_phone_alert(
                        "🟢 Student Active on NursifyGH",
                        [
                            f"Student: {sname} ({prog} L{lvl})",
                            f"Opened: {label}",
                            f"Phone: {phone}",
                        ],
                        dedupe_key=f"active_session:{user.pk}",
                        cooldown_seconds=14400,
                    )

        return Response({
            "ok": True,
            "app_installed": bool(getattr(user, "app_installed", False)),
            "app_install_platform": getattr(user, "app_install_platform", "") or "",
        })


class AdminStudentActivityOverviewView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"detail": "Staff or administrator access required."}, status=403)

        User = get_user_model()
        program = request.query_params.get("program", "").strip()
        search = request.query_params.get("q", "").strip()
        install_status = request.query_params.get("install_status", "").strip().lower()

        base_students = User.objects.filter(is_staff=False, is_superuser=False)
        try:
            from .views import _get_trashed_user_ids
            trashed_ids = _get_trashed_user_ids()
            if trashed_ids:
                base_students = base_students.exclude(id__in=trashed_ids)
        except Exception:
            pass

        total_students_count = base_students.count()
        installed_count = base_students.filter(app_installed=True).count() if _has_field(User, "app_installed") else 0
        not_installed_count = max(total_students_count - installed_count, 0)

        newest_uninstalled = []
        if _has_field(User, "app_installed"):
            for u in base_students.filter(app_installed=False).order_by("-date_joined")[:3]:
                newest_uninstalled.append({
                    "id": u.pk,
                    "full_name": getattr(u, "full_name", "") or u.email,
                    "email": u.email,
                    "phone_number": getattr(u, "phone_number", "") if _has_field(User, "phone_number") else "",
                    "program": getattr(u, "program", "") if _has_field(User, "program") else "",
                    "level": getattr(u, "level", "") if _has_field(User, "level") else "",
                    "institution": getattr(u, "institution", "") if _has_field(User, "institution") else "",
                    "date_joined": u.date_joined,
                })

        from django.db.models import F
        students_qs = base_students.order_by(
            F("date_joined").desc(nulls_last=True),
            F("last_seen_at").desc(nulls_last=True),
        )
        level_param = request.query_params.get("level", "").strip()
        if program and _has_field(User, "program"):
            variants = _program_variants(program)
            prog_q = Q()
            for v in variants:
                prog_q |= Q(program__iexact=v)
            students_qs = students_qs.filter(prog_q)
        if level_param and _has_field(User, "level"):
            try:
                students_qs = students_qs.filter(level=int(level_param))
            except (ValueError, TypeError):
                pass
        if install_status == "installed" and _has_field(User, "app_installed"):
            students_qs = students_qs.filter(app_installed=True)
        elif install_status in ("not_installed", "uninstalled") and _has_field(User, "app_installed"):
            students_qs = students_qs.filter(app_installed=False)
        if search:
            q_filter = Q(email__icontains=search)
            for fname in ("full_name", "phone_number", "institution", "app_install_platform"):
                if _has_field(User, fname):
                    q_filter |= Q(**{f"{fname}__icontains": search})
            students_qs = students_qs.filter(q_filter)

        program_breakdown = []
        if _has_field(User, "program"):
            program_breakdown = list(
                base_students
                .values("program")
                .annotate(count=Count("id"))
                .order_by("program")
            )

        Course = _model("academics", "Course")
        nac_nap_courses = []
        if Course and _has_field(Course, "program"):
            try:
                qs = Course.objects.filter(program__in=["NAC", "NAP"])
                if any(getattr(f, "name", None) == "questions" for f in Course._meta.get_fields()):
                    qs = qs.annotate(question_count=Count("questions"))
                    nac_nap_courses = list(
                        qs.values("code", "title", "program", "level", "semester", "question_count")
                        .order_by("program", "level", "semester", "code")
                    )
                else:
                    for c in qs.order_by("code"):
                        nac_nap_courses.append({
                            "code": getattr(c, "code", ""),
                            "title": getattr(c, "title", ""),
                            "program": getattr(c, "program", ""),
                            "level": getattr(c, "level", ""),
                            "semester": getattr(c, "semester", ""),
                            "question_count": 0,
                        })
            except Exception:
                nac_nap_courses = []

        QuizAttempt = _model("academics", "QuizAttempt")
        recent_attempts = []
        if QuizAttempt:
            try:
                att_qs = QuizAttempt.objects.select_related("user").order_by("-id")
                if _has_field(QuizAttempt, "course"):
                    att_qs = att_qs.select_related("course")
                if program:
                    cond = Q(user__program=program)
                    if _has_field(QuizAttempt, "course"):
                        cond |= Q(course__program=program)
                    att_qs = att_qs.filter(cond)
                for a in att_qs[:40]:
                    u = getattr(a, "user", None)
                    c = getattr(a, "course", None) if _has_field(QuizAttempt, "course") else None
                    dt_val = None
                    for dt_field in ("submitted_at", "completed_at", "created_at"):
                        if _has_field(QuizAttempt, dt_field):
                            dt_val = getattr(a, dt_field, None)
                            if dt_val:
                                break
                    recent_attempts.append({
                        "id": a.pk,
                        "student_name": (getattr(u, "full_name", "") or getattr(u, "email", "")) if u else "-",
                        "student_email": getattr(u, "email", "") if u else "",
                        "program": getattr(u, "program", "") if u else "",
                        "level": getattr(u, "level", "") if u else "",
                        "course_code": getattr(c, "code", "") if c else "",
                        "course_title": getattr(c, "title", "") if c else "",
                        "score": getattr(a, "score_percentage", None)
                        if getattr(a, "score_percentage", None) is not None
                        else getattr(a, "score", getattr(a, "percentage", None)),
                        "created_at": dt_val,
                    })
            except Exception:
                recent_attempts = []

        LoginLog = _model("accounts", "UserLoginLog")
        login_history = []
        if LoginLog:
            try:
                l_qs = LoginLog.objects.select_related("user").order_by("-logged_in_at")[:50]
                for row in l_qs:
                    u = getattr(row, "user", None)
                    login_history.append({
                        "id": row.pk,
                        "user_name": (getattr(u, "full_name", "") or getattr(u, "email", "")) if u else "-",
                        "user_email": getattr(u, "email", "") if u else "",
                        "program": getattr(u, "program", "") if u else "",
                        "ip_address": row.ip_address,
                        "logged_in_at": row.logged_in_at,
                    })
            except Exception:
                login_history = []

        ActivityLog = _model("accounts", "UserActivityLog")
        user_actions = []
        feature_leaderboard = []
        student_visit_stats = {}

        if ActivityLog:
            try:
                act_qs = (
                    ActivityLog.objects.select_related("user")
                    .exclude(action_type__in=["OUTREACH_SENT", "AUTO_SUPERVISOR", "AUTO_SUPERVISOR_RUN"])
                    .order_by("-created_at")
                )
                if program:
                    act_qs = act_qs.filter(Q(program=program) | Q(user__program=program))
                if search:
                    act_qs = act_qs.filter(
                        Q(user__email__icontains=search)
                        | Q(user__full_name__icontains=search)
                        | Q(summary__icontains=search)
                    )

                for act in act_qs[:80]:
                    u = getattr(act, "user", None)
                    user_actions.append({
                        "id": act.pk,
                        "user_name": (getattr(u, "full_name", "") or getattr(u, "email", "")) if u else "-",
                        "user_email": getattr(u, "email", "") if u else "",
                        "program": act.program or (getattr(u, "program", "") if u else ""),
                        "action_type": act.action_type,
                        "feature_key": getattr(act, "feature_key", "") or "",
                        "route_path": getattr(act, "route_path", "") or "",
                        "summary": act.summary,
                        "created_at": act.created_at,
                    })

                if _has_field(ActivityLog, "feature_key"):
                    visit_qs = (
                        ActivityLog.objects.filter(
                            user__is_staff=False,
                            user__is_superuser=False,
                        )
                        .exclude(action_type__in=["OUTREACH_SENT", "AUTO_SUPERVISOR", "AUTO_SUPERVISOR_RUN"])
                        .exclude(feature_key="")
                        .exclude(feature_key="APP_INSTALL")
                    )
                    if program:
                        visit_qs = visit_qs.filter(Q(program=program) | Q(user__program=program))

                    agg_rows = (
                        visit_qs.values("feature_key")
                        .annotate(
                            total_visits=Count("id"),
                            unique_students=Count("user_id", distinct=True),
                            last_visited_at=Max("created_at"),
                        )
                        .order_by("-total_visits", "-unique_students")
                    )
                    for row in agg_rows:
                        fkey = row["feature_key"]
                        feature_leaderboard.append({
                            "feature_key": fkey,
                            "feature_label": FEATURE_LABELS.get(fkey) or fkey.replace("_", " ").title(),
                            "total_visits": row["total_visits"],
                            "unique_students": row["unique_students"],
                            "last_visited_at": row["last_visited_at"],
                        })

                    # Per-student visit count & most visited feature
                    per_student_rows = (
                        visit_qs.values("user_id", "feature_key")
                        .annotate(cnt=Count("id"))
                        .order_by("user_id", "-cnt")
                    )
                    for r in per_student_rows:
                        uid = r["user_id"]
                        info = student_visit_stats.setdefault(uid, {"total": 0, "top_key": None})
                        info["total"] += r["cnt"]
                        if not info["top_key"]:
                            info["top_key"] = r["feature_key"]
            except Exception:
                user_actions = []
                feature_leaderboard = []

        students_list = []
        for u in students_qs[:600]:
            vinfo = student_visit_stats.get(u.pk, {"total": 0, "top_key": None})
            top_key = vinfo["top_key"]
            students_list.append({
                "id": u.pk,
                "full_name": getattr(u, "full_name", "") or u.email,
                "email": u.email,
                "phone_number": getattr(u, "phone_number", "") if _has_field(User, "phone_number") else "",
                "program": getattr(u, "program", "") if _has_field(User, "program") else "",
                "level": getattr(u, "level", "") if _has_field(User, "level") else "",
                "institution": getattr(u, "institution", "") if _has_field(User, "institution") else "",
                "is_active": u.is_active,
                "has_paid": bool(getattr(u, "has_paid", False)),
                "has_active_subscription": bool(getattr(u, "has_active_subscription", False)),
                "subscription_expires_at": getattr(u, "subscription_expires_at", None),
                "app_installed": bool(getattr(u, "app_installed", False)),
                "app_installed_at": getattr(u, "app_installed_at", None),
                "app_install_platform": getattr(u, "app_install_platform", "") or "",
                "last_seen_at": getattr(u, "last_seen_at", None),
                "last_login": u.last_login,
                "date_joined": u.date_joined,
                "visit_count": vinfo["total"],
                "top_feature": (FEATURE_LABELS.get(top_key) or top_key.replace("_", " ").title()) if top_key else "—",
            })

        student_detail = None
        detail_id = request.query_params.get("student_id", "").strip()
        if detail_id and ActivityLog:
            try:
                target_u = User.objects.filter(pk=int(detail_id)).first()
                if target_u:
                    u_logs = ActivityLog.objects.filter(user=target_u).order_by("-created_at")[:50]
                    u_breakdown = []
                    if _has_field(ActivityLog, "feature_key"):
                        u_agg = (
                            ActivityLog.objects.filter(user=target_u)
                            .exclude(feature_key="")
                            .exclude(feature_key="APP_INSTALL")
                            .values("feature_key")
                            .annotate(visits=Count("id"), last_visited_at=Max("created_at"))
                            .order_by("-visits")
                        )
                        for r in u_agg:
                            fk = r["feature_key"]
                            u_breakdown.append({
                                "feature_key": fk,
                                "feature_label": FEATURE_LABELS.get(fk) or fk.replace("_", " ").title(),
                                "visits": r["visits"],
                                "last_visited_at": r["last_visited_at"],
                            })
                    student_detail = {
                        "id": target_u.pk,
                        "feature_breakdown": u_breakdown,
                        "recent_visits": [
                            {
                                "id": row.pk,
                                "action_type": row.action_type,
                                "feature_key": getattr(row, "feature_key", "") or "",
                                "route_path": getattr(row, "route_path", "") or "",
                                "summary": row.summary,
                                "created_at": row.created_at,
                            }
                            for row in u_logs
                        ],
                    }
            except Exception:
                student_detail = None

        now_ts = timezone.now()
        active_cutoff = now_ts - timezone.timedelta(minutes=5)
        online_q = Q(last_login__gte=active_cutoff)
        if _has_field(User, "last_seen_at"):
            online_q |= Q(last_seen_at__gte=active_cutoff)

        online_qs = base_students.filter(online_q).order_by("-last_seen_at", "-last_login")[:50]
        online_now = []
        for ou in online_qs:
            latest_feature = "Browsing Platform"
            latest_route = "/dashboard"
            if ActivityLog:
                last_act = ActivityLog.objects.filter(user=ou).order_by("-created_at").first()
                if last_act:
                    fk = getattr(last_act, "feature_key", "") or ""
                    latest_feature = FEATURE_LABELS.get(fk) or (fk.replace("_", " ").title() if fk else (last_act.summary or "Active"))
                    latest_route = getattr(last_act, "route_path", "") or "/dashboard"
            online_now.append({
                "id": ou.pk,
                "full_name": getattr(ou, "full_name", "") or ou.email,
                "email": ou.email,
                "phone_number": getattr(ou, "phone_number", "") if _has_field(User, "phone_number") else "",
                "program": getattr(ou, "program", "") if _has_field(User, "program") else "",
                "level": getattr(ou, "level", "") if _has_field(User, "level") else "",
                "last_seen_at": getattr(ou, "last_seen_at", None),
                "last_login": ou.last_login,
                "has_paid": bool(getattr(ou, "has_paid", False)),
                "has_active_subscription": bool(getattr(ou, "has_active_subscription", False)),
                "current_feature": latest_feature,
                "current_route": latest_route,
            })

        logged_in_today_count = base_students.filter(last_login__date=now_ts.date()).count()

        new_features_tracker = []
        TRACKED_FEATURE_SPECS = [
            ("QUIZ_PRACTICE", "Practice Quiz & MCQs", "N&MC & CoHK course MCQs", "✅"),
            ("CBT_SIMULATOR", "CBT Exam Simulator", "Timed licensure exam simulations", "🖥️"),
            ("MOCK_EXAM", "60-Min Mock Exam", "Full timed mock exams", "⏱️"),
            ("AI_TUTOR", "AI Nursing & Health Tutor", "24/7 clinical & exam explanations", "🤖"),
            ("SNAP_STUDY_PACK", "Snap-to-Study-Pack", "Lecture slides & PDFs to AI Study Packs", "📸"),
            ("SMART_REVISION", "Smart Revision & Flashcards", "Active recall decks & missed questions", "🃏"),
            ("ASSIGNMENT_STUDIO", "Assignment Studio", "Structured academic & clinical write-ups", "📝"),
            ("CARE_PLANS", "NANDA Care Plans", "Nursing care plan builder & library", "🩺"),
            ("CLINICAL_LOGBOOK", "OSCE & Clinical Logbook", "OSCE stations & ward procedures", "📋"),
            ("ALLIED_CLINICAL_LAB", "Allied Health Clinical Lab", "Lab, PA, HIM, Nutrition & HP drills", "🔬"),
            ("REFERENCE_ATLAS", "Clinical Reference Atlas", "Anatomy, ECG & clinical reference charts", "🗺️"),
            ("PHARMACOLOGY", "Pharmacology & Drug Calc", "Dosage calculations & drug cards", "💊"),
            ("CLINICAL_CASES", "Clinical Case Studies", "Interactive diagnostic case scenarios", "🏥"),
            ("VIBE_STUDY_HUB", "Vibe Study Hub", "Peer study lounge & live quiz battles", "💬"),
            ("VOICE_ORAL_VIVA", "Voice AI Oral Viva", "Audio panel questions & spoken answers", "🎙️"),
            ("WARD_LANGUAGE_BRIDGE", "Ward Language Bridge", "Hospital Twi, Ga, Ewe & Hausa + audio", "🗣️"),
            ("UNFOLDING_WARD_CASES", "Unfolding Ward Cases", "Eclampsia, DKA, PPH & Severe Malaria", "🚑"),
            ("STUDY_PLANNER", "Smart Study Planner", "Personalized exam timetable & reminders", "📅"),
            ("ANALYTICS", "Performance Analytics", "Weak-topic & mastery breakdown", "📊"),
            ("LEADERBOARD", "Cohort Leaderboard", "Inter-school rankings & XP", "🔥"),
            ("THEORY_PRACTICAL", "Theory & Practical Hub", "Essay & practical viva guides", "📚"),
            ("AMBASSADOR_HUB", "Ambassador Dashboard", "Student referral & commission portal", "🤝"),
        ]
        if ActivityLog and _has_field(ActivityLog, "feature_key"):
            try:
                nf_keys = [spec[0] for spec in TRACKED_FEATURE_SPECS]
                nf_qs = ActivityLog.objects.filter(
                    feature_key__in=nf_keys,
                    user__is_staff=False,
                    user__is_superuser=False,
                )
                if program:
                    nf_qs = nf_qs.filter(Q(program=program) | Q(user__program=program))

                all_agg = {
                    r["feature_key"]: r
                    for r in nf_qs.values("feature_key").annotate(
                        total_uses=Count("id"),
                        unique_students=Count("user_id", distinct=True),
                        last_used_at=Max("created_at"),
                    )
                }
                today_agg = {
                    r["feature_key"]: r["today_uses"]
                    for r in nf_qs.filter(created_at__date=now_ts.date())
                    .values("feature_key")
                    .annotate(today_uses=Count("id"))
                }
                for fkey, flabel, fdesc, ficon in TRACKED_FEATURE_SPECS:
                    row_all = all_agg.get(fkey, {})
                    new_features_tracker.append({
                        "feature_key": fkey,
                        "label": flabel,
                        "description": fdesc,
                        "icon": ficon,
                        "total_uses": row_all.get("total_uses", 0),
                        "today_uses": today_agg.get(fkey, 0),
                        "unique_students": row_all.get("unique_students", 0),
                        "last_used_at": row_all.get("last_used_at"),
                    })
            except Exception:
                new_features_tracker = []

        study_pack_tracker = {
            "total_packs": 0,
            "today_packs": 0,
            "unique_students": 0,
            "top_users": [],
            "recent_packs": [],
        }
        if ActivityLog and _has_field(ActivityLog, "feature_key"):
            try:
                sp_qs = ActivityLog.objects.filter(
                    feature_key="SNAP_STUDY_PACK",
                    user__is_staff=False,
                    user__is_superuser=False,
                )
                if program:
                    sp_qs = sp_qs.filter(Q(program=program) | Q(user__program=program))

                study_pack_tracker["total_packs"] = sp_qs.count()
                study_pack_tracker["today_packs"] = sp_qs.filter(created_at__date=now_ts.date()).count()
                study_pack_tracker["unique_students"] = sp_qs.values("user_id").distinct().count()

                top_sp_rows = (
                    sp_qs.values("user_id", "user__full_name", "user__email", "user__program", "user__level")
                    .annotate(packs_count=Count("id"), last_generated_at=Max("created_at"))
                    .order_by("-packs_count", "-last_generated_at")[:8]
                )
                study_pack_tracker["top_users"] = [
                    {
                        "user_id": r["user_id"],
                        "full_name": r["user__full_name"] or r["user__email"] or "Student",
                        "email": r["user__email"] or "",
                        "program": r["user__program"] or "",
                        "level": r["user__level"] or "",
                        "packs_count": r["packs_count"],
                        "last_generated_at": r["last_generated_at"],
                    }
                    for r in top_sp_rows
                ]

                for sp_row in sp_qs.select_related("user").order_by("-created_at")[:15]:
                    su = getattr(sp_row, "user", None)
                    study_pack_tracker["recent_packs"].append({
                        "id": sp_row.pk,
                        "user_id": su.pk if su else 0,
                        "user_name": (getattr(su, "full_name", "") or getattr(su, "email", "")) if su else "Student",
                        "user_email": getattr(su, "email", "") if su else "",
                        "program": sp_row.program or (getattr(su, "program", "") if su else ""),
                        "level": getattr(su, "level", "") if su else "",
                        "summary": sp_row.summary,
                        "created_at": sp_row.created_at,
                    })
            except Exception:
                pass

        contacted_student_ids = []
        if ActivityLog:
            try:
                contacted_student_ids = list(
                    ActivityLog.objects.filter(action_type="OUTREACH_SENT")
                    .values_list("user_id", flat=True)
                    .distinct()
                )
            except Exception:
                contacted_student_ids = []

        supervisor_shift_logs = []
        if ActivityLog:
            try:
                for sr in ActivityLog.objects.filter(action_type="AUTO_SUPERVISOR_RUN").order_by("-created_at")[:8]:
                    supervisor_shift_logs.append({
                        "id": sr.pk,
                        "summary": sr.summary,
                        "created_at": sr.created_at,
                    })
            except Exception:
                pass

        pending_payments_count = 0
        PaymentModel = _model("accounts", "Payment") or _model("subscriptions", "Payment")
        if PaymentModel and _has_field(PaymentModel, "status"):
            try:
                pending_payments_count = PaymentModel.objects.filter(status__iexact="PENDING").count()
            except Exception:
                pass

        whatsapp_autopilot_queue = []
        try:
            contacted_set = set(contacted_student_ids)
            queued_ids = set()
            day_td = timezone.timedelta(days=1)

            def _enqueue_wa(u_obj, cohort_tag, cohort_label, wa_msg):
                if not u_obj or u_obj.pk in contacted_set or u_obj.pk in queued_ids:
                    return
                phone_raw = (getattr(u_obj, "phone_number", "") or "").strip()
                if not phone_raw:
                    return
                queued_ids.add(u_obj.pk)
                whatsapp_autopilot_queue.append({
                    "id": u_obj.pk,
                    "full_name": getattr(u_obj, "full_name", "") or u_obj.email,
                    "email": u_obj.email,
                    "phone_number": phone_raw,
                    "program": getattr(u_obj, "program", "") or "RGN",
                    "level": getattr(u_obj, "level", "") or 100,
                    "cohort_tag": cohort_tag,
                    "cohort_label": cohort_label,
                    "wa_message": wa_msg,
                })

            # Priority 1: Abandoned MoMo Checkout (visited /subscribe 30m-48h ago, unpaid)
            if ActivityLog:
                sub_ids = list(
                    ActivityLog.objects.filter(
                        feature_key="SUBSCRIBE_PAGE",
                        created_at__lte=now_ts - timezone.timedelta(minutes=30),
                        created_at__gte=now_ts - timezone.timedelta(hours=48),
                        user__is_staff=False,
                        user__is_superuser=False,
                    )
                    .values_list("user_id", flat=True)
                    .distinct()[:25]
                )
                for u in base_students.filter(id__in=sub_ids):
                    if getattr(u, "has_paid", False):
                        continue
                    first = (getattr(u, "full_name", "") or "Student").strip().split()[0]
                    _enqueue_wa(
                        u,
                        "ABANDONED_MOMO",
                        "MoMo Checkout Follow-Up",
                        f"Hi {first}! I saw you checked out the NursifyGH 120-Day Semester Pass (GHS 80, or from GHS 12). Did MoMo network delay or do you need quick help activating your account? You can complete it anytime here or reply here for instant help:\n\nhttps://nursifygh.vercel.app/subscribe",
                    )

            # Priority 2: Expiring within 24 hours
            if _has_field(User, "subscription_expires_at"):
                for u in base_students.filter(
                    subscription_expires_at__gt=now_ts,
                    subscription_expires_at__lte=now_ts + day_td,
                ).order_by("subscription_expires_at")[:25]:
                    first = (getattr(u, "full_name", "") or "Student").strip().split()[0]
                    hrs_left = max(1, int(round((u.subscription_expires_at - now_ts).total_seconds() / 3600)))
                    _enqueue_wa(
                        u,
                        "EXPIRING_24H",
                        f"Expires in {hrs_left}h",
                        f"Hi {first}! Quick heads-up that your NursifyGH free access expires in about {hrs_left}h. Activate your 120-day Semester Pass (GHS 80, or from GHS 12) now so your past questions, CBT mocks & AI Tutor stay unlocked:\n\nhttps://nursifygh.vercel.app/subscribe",
                    )

                # Priority 3: Just Expired (0 - 5 days ago)
                for u in base_students.filter(
                    subscription_expires_at__lte=now_ts,
                    subscription_expires_at__gte=now_ts - timezone.timedelta(days=5),
                ).order_by("-subscription_expires_at")[:25]:
                    if getattr(u, "has_paid", False):
                        continue
                    first = (getattr(u, "full_name", "") or "Student").strip().split()[0]
                    _enqueue_wa(
                        u,
                        "JUST_EXPIRED",
                        "Trial Ended · Win-Back",
                        f"Hi {first}, your 3-day NursifyGH free trial has ended, but all your quiz progress is safely saved. Whenever you're ready to unlock all past questions, CBT mocks & AI Tutor with a 120-day Semester Pass (GHS 80, or from GHS 12), activate anytime here:\n\nhttps://nursifygh.vercel.app/subscribe",
                    )

            # Priority 4: 0-Visit Newbies (12h - 96h old)
            for u in base_students.filter(
                date_joined__lte=now_ts - timezone.timedelta(hours=12),
                date_joined__gte=now_ts - timezone.timedelta(hours=96),
            ).order_by("-date_joined")[:25]:
                has_vis = ActivityLog.objects.filter(user=u).exclude(feature_key="APP_INSTALL").exists() if ActivityLog else False
                if not has_vis:
                    first = (getattr(u, "full_name", "") or "Student").strip().split()[0]
                    prog = getattr(u, "program", "") or "Nursing"
                    _enqueue_wa(
                        u,
                        "NEWBIE_RESCUE",
                        "0-Visit Newbie Rescue",
                        f"Hi {first}! Welcome to NursifyGH. Your free {prog} trial is active—log in today to try a 10-question N&MC practice quiz or snap any lecture slide into instant study notes & MCQs:\n\nhttps://nursifygh.vercel.app/courses",
                    )

            # Priority 5: Top Active Learners (>=25 visits) Ambassador Recruitment
            if ActivityLog and _has_field(User, "is_ambassador"):
                top_ids = list(
                    ActivityLog.objects.filter(user__is_staff=False, user__is_superuser=False, user__is_ambassador=False)
                    .values("user_id")
                    .annotate(cnt=Count("id"))
                    .filter(cnt__gte=25)
                    .values_list("user_id", flat=True)[:15]
                )
                for u in base_students.filter(id__in=top_ids):
                    first = (getattr(u, "full_name", "") or "Student").strip().split()[0]
                    _enqueue_wa(
                        u,
                        "AMBASSADOR_INVITE",
                        "Top Learner · Ambassador Invite",
                        f"Hi {first}! You're one of our most active learners on NursifyGH. Want to earn up to GHS 16 MoMo commission (GHS 2.50 Sprint, GHS 6 Monthly, GHS 16 Semester Pass) for every classmate who subscribes with your referral link? Activate your free Ambassador link here:\n\nhttps://nursifygh.vercel.app/ambassador",
                    )
        except Exception:
            whatsapp_autopilot_queue = []

        return Response({
            "whatsapp_autopilot_queue": whatsapp_autopilot_queue[:40],
            "pending_payments_count": pending_payments_count,
            "supervisor_shift_logs": supervisor_shift_logs,
            "contacted_student_ids": contacted_student_ids,
            "online_now": online_now,
            "logged_in_today_count": logged_in_today_count,
            "new_features_tracker": new_features_tracker,
            "study_pack_tracker": study_pack_tracker,
            "total_students": total_students_count,
            "student_detail": student_detail,
            "installed_count": installed_count,
            "not_installed_count": not_installed_count,
            "newest_uninstalled": newest_uninstalled,
            "filtered_students_count": students_qs.count(),
            "program_breakdown": program_breakdown,
            "feature_leaderboard": feature_leaderboard,
            "nac_nap_courses": nac_nap_courses,
            "nac_nap_total_questions": sum(c["question_count"] for c in nac_nap_courses),
            "students": students_list,
            "recent_attempts": recent_attempts,
            "login_history": login_history,
            "user_actions": user_actions,
        })

    def post(self, request):
        if not (request.user.is_staff or request.user.is_superuser):
            return Response({"detail": "Staff or administrator access required."}, status=403)

        action = (request.data.get("action") or "").strip()

        if action == "reset_student_password":
            from django.contrib.auth.password_validation import validate_password
            from django.core.exceptions import ValidationError as DjangoValidationError
            student_id = str(request.data.get("student_id") or "").strip()
            new_password = str(request.data.get("new_password") or "").strip()
            if not student_id:
                return Response({"error": "student_id is required."}, status=400)
            if len(new_password) < 8:
                return Response({"error": "New password must be at least 8 characters."}, status=400)
            try:
                student = User.objects.get(id=student_id)
            except (User.DoesNotExist, ValueError, TypeError, DjangoValidationError):
                return Response({"error": "Student account not found."}, status=404)
            if student.is_superuser and not request.user.is_superuser:
                return Response({"error": "Only a superuser can reset a superuser password."}, status=403)
            try:
                validate_password(new_password, user=student)
            except DjangoValidationError as exc:
                return Response({"error": " ".join(exc.messages)}, status=400)
            student.set_password(new_password)
            update_cols = ["password"]
            if not student.is_active:
                student.is_active = True
                update_cols.append("is_active")
            student.save(update_fields=update_cols)
            student.refresh_from_db()
            if not student.check_password(new_password):
                return Response({"error": "Password verification failed after save. Please retry."}, status=500)
            return Response({
                "ok": True,
                "action": "reset_student_password",
                "email": student.email,
                "detail": f"Password reset & verified for {student.full_name or student.email} ({student.email}).",
            })
        LoginLog = _model("accounts", "UserLoginLog")
        ActivityLog = _model("accounts", "UserActivityLog")

        if action == "delete_login" and LoginLog:
            log_id = request.data.get("id")
            deleted, _ = LoginLog.objects.filter(pk=log_id).delete()
            return Response({"deleted": deleted})

        if action == "clear_staff_logins" and LoginLog:
            deleted, _ = LoginLog.objects.filter(Q(user__is_staff=True) | Q(user__is_superuser=True)).delete()
            return Response({"deleted": deleted})

        if action == "clear_all_logins" and LoginLog:
            deleted, _ = LoginLog.objects.all().delete()
            return Response({"deleted": deleted})

        if action == "delete_activity" and ActivityLog:
            act_id = request.data.get("id")
            deleted, _ = ActivityLog.objects.filter(pk=act_id).delete()
            return Response({"deleted": deleted})

        if action == "clear_staff_activity" and ActivityLog:
            deleted, _ = ActivityLog.objects.filter(Q(user__is_staff=True) | Q(user__is_superuser=True)).delete()
            return Response({"deleted": deleted})

        if action == "clear_system_activity" and ActivityLog:
            deleted, _ = ActivityLog.objects.filter(
                action_type__in=["OUTREACH_SENT", "AUTO_SUPERVISOR", "AUTO_SUPERVISOR_RUN"]
            ).delete()
            return Response({"deleted": deleted})

        if action == "clear_all_activity" and ActivityLog:
            deleted, _ = ActivityLog.objects.all().delete()
            return Response({"deleted": deleted})

        if action == "toggle_install_status":
            User = get_user_model()
            sid = request.data.get("student_id")
            target = User.objects.filter(pk=sid, is_staff=False, is_superuser=False).first()
            if not target:
                return Response({"detail": "Student not found."}, status=404)
            next_state = not bool(getattr(target, "app_installed", False))
            target.app_installed = next_state
            upd = ["app_installed"]
            if _has_field(User, "app_installed_at"):
                target.app_installed_at = timezone.now() if next_state else None
                upd.append("app_installed_at")
            if _has_field(User, "app_install_platform"):
                target.app_install_platform = (
                    (request.data.get("platform") or getattr(target, "app_install_platform", "") or "Verified by Admin")
                    if next_state
                    else ""
                )
                upd.append("app_install_platform")
            target.save(update_fields=upd)
            return Response({
                "ok": True,
                "app_installed": target.app_installed,
                "app_installed_at": target.app_installed_at,
                "app_install_platform": target.app_install_platform,
            })

        if action == "mark_contacted":
            raw_ids = request.data.get("student_ids") or []
            if not isinstance(raw_ids, list):
                raw_ids = [raw_ids]
            channel = str(request.data.get("channel") or "WhatsApp").strip()[:60]
            clean_ids = []
            for item in raw_ids:
                try:
                    clean_ids.append(int(item))
                except (ValueError, TypeError):
                    pass
            if ActivityLog and clean_ids:
                existing_ids = set(
                    ActivityLog.objects.filter(
                        action_type="OUTREACH_SENT",
                        user_id__in=clean_ids,
                    ).values_list("user_id", flat=True)
                )
                targets = User.objects.filter(id__in=[i for i in clean_ids if i not in existing_ids], is_staff=False, is_superuser=False)
                logs_to_create = [
                    ActivityLog(
                        user=u,
                        action_type="OUTREACH_SENT",
                        feature_key="ADMIN_OUTREACH",
                        route_path="/admin-activity",
                        summary=f"Contacted via {channel}"[:255],
                        program=str(getattr(u, "program", "") or "")[:24],
                    )
                    for u in targets
                ]
                if logs_to_create:
                    ActivityLog.objects.bulk_create(logs_to_create)
            all_contacted = (
                list(ActivityLog.objects.filter(action_type="OUTREACH_SENT").values_list("user_id", flat=True).distinct())
                if ActivityLog
                else clean_ids
            )
            return Response({"ok": True, "contacted_student_ids": all_contacted})

        if action == "unmark_contacted":
            sid = request.data.get("student_id")
            if ActivityLog and sid:
                ActivityLog.objects.filter(action_type="OUTREACH_SENT", user_id=sid).delete()
            all_contacted = (
                list(ActivityLog.objects.filter(action_type="OUTREACH_SENT").values_list("user_id", flat=True).distinct())
                if ActivityLog
                else []
            )
            return Response({"ok": True, "contacted_student_ids": all_contacted})

        if action == "run_autonomous_supervisor":
            result = _run_autonomous_supervisor_engine(force=True)
            return Response(result)

        return Response({"detail": "Unsupported action."}, status=400)


class AutonomousHeartbeatView(APIView):
    """24/7 Sleep-Proof Heartbeat for UptimeRobot / Cron — checks DB health & runs autonomous supervisor."""
    permission_classes = [AllowAny]

    def get(self, request):
        try:
            total_users = User.objects.count()
            result = _run_autonomous_supervisor_engine(force=False)
            if isinstance(result, dict):
                pend = result.get("pending_payments", 0)
                fb = result.get("open_feedback", 0)
                if pend > 0 or fb > 0:
                    send_admin_phone_alert(
                        "⚠️ NursifyGH Items Need Your Attention",
                        [
                            f"Pending Payments: {pend}",
                            f"Open Support/Feedback Tickets: {fb}",
                            "Open Admin Control Center to review.",
                        ],
                        dedupe_key=f"attention:{pend}:{fb}",
                        cooldown_seconds=3600,
                    )
            return Response({
                "status": "HEALTHY",
                "db": "CONNECTED",
                "total_users": total_users,
                "timestamp": timezone.now(),
                "autopilot": result,
            })
        except Exception as exc:
            return Response({"status": "DEGRADED", "error": str(exc)}, status=500)

    def post(self, request):
        return self.get(request)
