from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from accounts.models import UserNotification

User = get_user_model()

TITLE = "New Update: Earn Up to GHS 16.00 Per Classmate on NursifyGH!"
MESSAGE = (
    "Our upgraded Ambassador Commission System is now live! Earn GHS 2.50 (7-Day Sprint), "
    "GHS 6.00 (30-Day Monthly), or GHS 16.00 (120-Day Semester Pass) paid directly to your MoMo "
    "for every classmate who subscribes using your referral link. Tap below to copy your link!"
)


class Command(BaseCommand):
    help = "Send in-app notification to all active students about the updated Ambassador Commission tiers."

    def handle(self, *args, **options):
        students = User.objects.filter(is_active=True, is_staff=False, is_superuser=False)
        already_notified_ids = set(
            UserNotification.objects.filter(title=TITLE).values_list("user_id", flat=True)
        )
        new_notifs = [
            UserNotification(
                user=student,
                title=TITLE,
                message=MESSAGE,
                notification_type="FEATURE",
                action_url="/ambassador",
                action_label="Get My Referral Link",
            )
            for student in students
            if student.id not in already_notified_ids
        ]
        UserNotification.objects.bulk_create(new_notifs, batch_size=500)
        self.stdout.write(
            self.style.SUCCESS(
                f"Done! Sent commission update notification to {len(new_notifs)} students "
                f"(skipped {len(already_notified_ids)} already notified)."
            )
        )
