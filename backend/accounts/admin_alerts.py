from typing import List, Optional
import json
import os
import threading
import urllib.request
from django.core.cache import cache
from django.utils import timezone


def send_admin_phone_alert(title: str, lines: List[str], dedupe_key: Optional[str] = None, cooldown_seconds: int = 0) -> None:
    """Send an instant push notification to the admin's phone via Telegram without blocking the request."""
    token = (os.environ.get("ADMIN_TELEGRAM_BOT_TOKEN") or "").strip()
    chat_id = (os.environ.get("ADMIN_TELEGRAM_CHAT_ID") or "").strip()
    if not token or not chat_id:
        return

    if dedupe_key and cooldown_seconds > 0:
        cache_key = f"admin_alert_dedupe:{dedupe_key}"
        if cache.get(cache_key):
            return
        cache.set(cache_key, 1, timeout=cooldown_seconds)

    now_str = timezone.localtime(timezone.now()).strftime("%d %b %Y • %I:%M %p")
    body = "\n".join([f"*{title}*", *lines, f"_{now_str}_"])

    def _dispatch():
        try:
            url = f"https://api.telegram.org/bot{token}/sendMessage"
            payload = json.dumps({
                "chat_id": chat_id,
                "text": body,
                "parse_mode": "Markdown",
                "disable_web_page_preview": True,
            }).encode("utf-8")
            req = urllib.request.Request(url, data=payload, headers={"Content-Type": "application/json"})
            with urllib.request.urlopen(req, timeout=6):
                pass
        except Exception:
            pass

    threading.Thread(target=_dispatch, daemon=True).start()
