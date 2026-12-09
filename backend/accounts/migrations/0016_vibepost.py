from django.conf import settings
from django.db import migrations, models
import django.db.models.deletion


class Migration(migrations.Migration):

    dependencies = [
        ("accounts", "0015_broadcastnotification_target_uninstalled_only"),
        migrations.swappable_dependency(settings.AUTH_USER_MODEL),
    ]

    operations = [
        migrations.CreateModel(
            name="VibePost",
            fields=[
                ("id", models.BigAutoField(auto_created=True, primary_key=True, serialize=False, verbose_name="ID")),
                ("category", models.CharField(choices=[("WARD_GIST", "Ward Gist"), ("CONFESSION", "Confession"), ("MOTIVATION", "Motivation"), ("HOSTEL_LIFE", "Hostel & Campus")], db_index=True, default="WARD_GIST", max_length=24)),
                ("body", models.CharField(max_length=320)),
                ("is_anonymous", models.BooleanField(default=True)),
                ("program", models.CharField(blank=True, default="", max_length=24)),
                ("level", models.PositiveSmallIntegerField(default=100)),
                ("laugh_count", models.PositiveIntegerField(default=0)),
                ("heart_count", models.PositiveIntegerField(default=0)),
                ("pray_count", models.PositiveIntegerField(default=0)),
                ("fire_count", models.PositiveIntegerField(default=0)),
                ("report_count", models.PositiveIntegerField(default=0)),
                ("is_hidden", models.BooleanField(db_index=True, default=False)),
                ("created_at", models.DateTimeField(auto_now_add=True, db_index=True)),
                ("user", models.ForeignKey(on_delete=django.db.models.deletion.CASCADE, related_name="vibe_posts", to=settings.AUTH_USER_MODEL)),
            ],
            options={
                "verbose_name": "Campus Vibe Post",
                "verbose_name_plural": "Campus Vibe Posts",
                "ordering": ["-created_at"],
            },
        ),
    ]
