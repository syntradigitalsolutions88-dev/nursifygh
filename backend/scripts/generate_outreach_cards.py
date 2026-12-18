"""Generate 34 unique NursifyGH HD promo PNG cards with the real NursifyGH logo & real clinical photos."""

from __future__ import annotations

import os
import re
import subprocess
import sys
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps
except ImportError:
    subprocess.check_call([sys.executable, "-m", "pip", "install", "-q", "pillow"])
    from PIL import Image, ImageDraw, ImageFilter, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[2]
PANEL_PATH = ROOT / "frontend" / "src" / "components" / "AdminOutreachPanel.tsx"
PUBLIC_DIR = ROOT / "frontend" / "public"
SRC_ASSETS_DIR = ROOT / "frontend" / "src" / "assets"
OUT_DIR = PUBLIC_DIR / "outreach-cards"
PHOTOS_DIR = PUBLIC_DIR / "outreach-photos"

W, H = 1200, 675

# Per-preset visual config: (bg_top, bg_bottom, accent, soft, badge, photo_bucket, highlight_1, highlight_2)
PRESET_CONFIG: dict[str, tuple[tuple[int, int, int], tuple[int, int, int], tuple[int, int, int], tuple[int, int, int], str, str, str, str]] = {
    "daily_monday_fresh_start": ((6, 78, 59), (9, 25, 38), (16, 185, 129), (167, 243, 208), "MONDAY KICKOFF", "study", "7-Day Study Streak", "Daily Free N&MC Drills"),
    "daily_tuesday_pharma_calc": ((15, 23, 42), (23, 37, 84), (56, 189, 248), (186, 230, 253), "TUESDAY PHARMA & IV CALC", "pharma", "IV Drip & Paediatric Doses", "Ghana STG Verified"),
    "daily_wednesday_midweek_boost": ((17, 24, 39), (6, 78, 59), (52, 211, 153), (209, 250, 229), "WEDNESDAY MOMENTUM", "study", "10-Min Midweek Drill", "Exam Readiness Tracker"),
    "daily_thursday_osce_careplan": ((30, 27, 75), (15, 23, 42), (129, 140, 248), (224, 231, 255), "THURSDAY OSCE & CARE PLANS", "ward", "10-Min OSCE Checklists", "NANDA-I Care Plans"),
    "daily_friday_blitz_showdown": ((69, 10, 10), (15, 23, 42), (251, 146, 60), (254, 215, 170), "FRIDAY CLINICAL BLITZ", "study", "15-Q National Sprint", "College Leaderboard"),
    "daily_saturday_cbt_mock": ((12, 74, 110), (15, 23, 42), (34, 211, 238), (207, 250, 254), "SATURDAY CBT MOCK DAY", "study", "Timed 60-Min CBT Exam", "Weak-Topic Analytics"),
    "daily_sunday_week_reset": ((46, 16, 101), (15, 23, 42), (192, 132, 252), (243, 232, 255), "SUNDAY SLIDE-TO-QUIZ", "study", "PDF / Handout -> Notes", "Auto Slides & MCQs"),
    "daily_morning_ward_brief": ((120, 53, 15), (6, 78, 59), (251, 191, 36), (254, 243, 199), "6 AM PRE-WARD POCKET CHECK", "ward", "Emergency Protocols", "Bedside Drug & Language Guide"),
    "daily_afternoon_break_5min": ((3, 105, 161), (6, 78, 59), (103, 232, 249), (207, 250, 254), "3-MIN BREAK DRILL", "study", "5 Quick Clinical MCQs", "Instant Rationales"),
    "daily_streak_saver_ping": ((88, 28, 135), (15, 23, 42), (244, 114, 182), (252, 231, 243), "EVENING STREAK SAVER", "study", "Protect Your Daily Streak", "Under 3 Minutes"),
    "allied_health_expansion": ((4, 120, 87), (15, 23, 42), (45, 212, 191), (204, 251, 241), "NURSING & ALLIED HEALTH", "lab", "RGN · RM · RPN · CHN · NAC", "MLS · PA · HIM · HEP · CMH"),
    "install_pwa_homescreen": ((15, 118, 110), (17, 24, 39), (52, 211, 153), (167, 243, 208), "INSTALL APP · 10 SECONDS", "study", "Add to Phone Home Screen", "1-Tap Ward & Study Access"),
    "welcome_zero_quiz_nudge": ((29, 78, 216), (15, 23, 42), (96, 165, 250), (219, 234, 254), "READINESS SCORE UNLOCK", "study", "10-Q Free Starter Drill", "Instant Baseline Score"),
    "clinical_maternity_labour": ((136, 19, 55), (30, 15, 28), (251, 113, 133), (255, 228, 230), "LABOUR WARD & MIDWIFERY", "ward", "PPH & Eclampsia (MgSO4)", "Partograph & APGAR Mastery"),
    "clinical_medsurg_emergencies": ((153, 27, 27), (15, 23, 42), (248, 113, 113), (254, 202, 202), "MED-SURG EMERGENCIES", "ward", "DKA & Severe Malaria", "Priority Bedside Sequence"),
    "study_ai_tutor_explain": ((49, 46, 129), (15, 23, 42), (167, 139, 250), (237, 233, 254), "24/7 AI NURSING TUTOR", "study", "Plain-English Explanations", "Mnemonics & Exam Tips"),
    "winback_weekend_free_pass": ((146, 64, 14), (17, 24, 39), (251, 191, 36), (254, 240, 138), "FREE DAILY ACCESS LIVE", "study", "No Paid Pass Required", "Daily Drills & Clinical Tools"),
    "viral_invite_study_partner": ((6, 95, 70), (29, 78, 216), (52, 211, 153), (186, 230, 253), "1V1 STUDY PARTNER BATTLE", "study", "Live Quiz Challenge Room", "Settle the Score in 3 Mins"),
    "welcome_new_student": ((4, 120, 87), (6, 78, 59), (110, 231, 183), (236, 253, 245), "OFFICIAL STUDENT WELCOME", "study", "Free Account Active Now", "Nursing, Midwifery & Allied Health"),
    "welcome_day1_tour": ((13, 148, 136), (15, 23, 42), (45, 212, 191), (204, 251, 241), "DAY-1 QUICK START", "study", "3-Tap Onboarding Guide", "Build Your First Streak"),
    "all_super_features": ((6, 78, 59), (17, 24, 39), (16, 185, 129), (209, 250, 229), "ALL SUPER FEATURES", "ward", "Voice Viva · Ward Languages", "Unfolding Cases · Study Packs"),
    "free_forever_shock": ((161, 98, 7), (6, 78, 59), (250, 204, 21), (254, 249, 195), "NOW FREE TO USE", "study", "Zero Cost Daily Practice", "Instant Readiness Meter"),
    "ward_matron_survival": ((15, 118, 110), (30, 41, 59), (94, 234, 212), (204, 251, 241), "WARD ROUND SURVIVAL", "ward", "OSCE Checklists & IV Calc", "Never Freeze on the Ward"),
    "oral_viva_fearless": ((67, 56, 202), (15, 23, 42), (129, 140, 248), (224, 231, 255), "VOICE AI ORAL VIVA", "ward", "Audio Panel Examiner", "Spoken Answer Grading"),
    "ward_language_magic": ((180, 83, 9), (6, 95, 70), (253, 186, 116), (255, 237, 213), "TWI · GA · EWE · HAUSA", "ward", "Bedside & OPD Phrases", "Tap-to-Listen Audio"),
    "snap_handout_hack": ((30, 64, 175), (49, 46, 129), (96, 165, 250), (219, 234, 254), "SNAP HANDOUTS -> MCQS", "study", "Upload PDF, DOCX or Photo", "Notes, Slides & 40 MCQs"),
    "night_hostel_sprint": ((17, 24, 39), (49, 46, 129), (167, 139, 250), (224, 231, 255), "10-MIN NIGHT SPRINT", "study", "Hostel Bedtime Check-In", "10 Questions + Rationales"),
    "unfolding_emergencies": ((127, 29, 29), (24, 16, 28), (252, 165, 165), (254, 226, 226), "UNFOLDING WARD CASES", "ward", "Live Vitals & Deterioration", "SBAR Handover Practice"),
    "interschool_bragging": ((146, 64, 14), (127, 29, 29), (251, 191, 36), (254, 243, 199), "GHANA COLLEGE RANKINGS", "lab", "Represent Your School", "Live Cohort Blitz Arena"),
    "vibe_hub_lounge": ((19, 78, 74), (30, 58, 138), (45, 212, 191), (204, 251, 241), "VIBE STUDY HUB", "study", "Never Study Alone", "Peer Clinical Discussions"),
    "nmc_exam_countdown": ((6, 95, 70), (15, 23, 42), (52, 211, 153), (209, 250, 229), "N&MC PASS BLUEPRINT", "pharma", "First-Sitting Licensure Prep", "CBT Mocks + AI Tutor"),
    "inactive_winback_vip": ((131, 24, 67), (30, 27, 75), (244, 114, 182), (252, 231, 243), "VIP COMEBACK", "study", "We Saved Your Account", "Free Access + New AI Tools"),
    "course_rep_leader": ((113, 63, 18), (15, 23, 42), (250, 204, 21), (254, 240, 138), "COURSE REP & LEADER DROP", "lab", "Host 15-Min Class Battles", "Share Instant Study Packs"),
    "ultra_short_banger": ((6, 78, 59), (3, 105, 161), (56, 189, 248), (224, 242, 254), "10-SECOND UPDATE", "pharma", "Free Version + AI Tools", "Tap & Start Studying"),
}


def find_real_nursify_logo() -> Image.Image | None:
    """Locate the highest-resolution real NursifyGH logo file in frontend/public or frontend/src/assets."""
    candidates: list[Path] = []
    search_dirs = [PUBLIC_DIR, SRC_ASSETS_DIR]
    priority_names = [
        "nursify-logo.png",
        "nursify_logo.png",
        "logo.png",
        "logo.webp",
        "logo.jpg",
        "pwa-512x512.png",
        "icon-512x512.png",
        "icon-512.png",
        "apple-touch-icon.png",
        "pwa-192x192.png",
        "icon-192x192.png",
        "favicon-96x96.png",
    ]
    for d in search_dirs:
        if not d.exists():
            continue
        for name in priority_names:
            p = d / name
            if p.exists() and p.is_file():
                candidates.append(p)
        for p in d.rglob("*"):
            if not p.is_file():
                continue
            if "outreach-cards" in p.parts or "outreach-photos" in p.parts:
                continue
            if p.suffix.lower() in {".png", ".webp", ".jpg", ".jpeg"}:
                low = p.name.lower()
                if any(k in low for k in ("logo", "nursify", "pwa-", "icon-", "apple-touch", "brand")):
                    if p not in candidates:
                        candidates.append(p)

    best_img: Image.Image | None = None
    best_area = 0
    best_path: Path | None = None
    for p in candidates:
        try:
            im = Image.open(p).convert("RGBA")
            w, h = im.size
            # Prefer square/near-square brand icon or logo
            if w >= 48 and h >= 48 and (w * h) > best_area:
                best_area = w * h
                best_img = im
                best_path = p
        except Exception:
            continue

    if best_path:
        print(f"Using real NursifyGH logo: {best_path.relative_to(ROOT)} ({best_img.size[0]}x{best_img.size[1]})")
    else:
        print("Warning: No logo file found in frontend/public; using fallback crest.")
    return best_img


def load_font(size: int, bold: bool = False) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    candidates = (
        ["C:/Windows/Fonts/segoeuib.ttf", "C:/Windows/Fonts/arialbd.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"]
        if bold
        else ["C:/Windows/Fonts/segoeui.ttf", "C:/Windows/Fonts/arial.ttf", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"]
    )
    for path in candidates:
        if os.path.exists(path):
            return ImageFont.truetype(path, size=size)
    return ImageFont.load_default()


def clean_text(raw: str) -> str:
    cleaned = raw.replace("{{first_name}}", "Future Nurse").replace("{first_name}", "Future Nurse").replace("[First Name]", "Future Nurse")
    cleaned = cleaned.replace("—", "-").replace("–", "-").replace("→", "->").replace("’", "'").replace("“", '"').replace("”", '"')
    cleaned = "".join(ch if 32 <= ord(ch) <= 255 else " " for ch in cleaned)
    return re.sub(r"\s+", " ", cleaned).strip()


def wrap_text(draw: ImageDraw.ImageDraw, text: str, font, max_width: int, max_lines: int = 3) -> list[str]:
    words = text.split()
    lines: list[str] = []
    cur = ""
    for w in words:
        trial = f"{cur} {w}".strip()
        bbox = draw.textbbox((0, 0), trial, font=font)
        if bbox[2] - bbox[0] <= max_width:
            cur = trial
        else:
            if cur:
                lines.append(cur)
            cur = w
            if len(lines) >= max_lines:
                break
    if cur and len(lines) < max_lines:
        lines.append(cur)
    return lines[:max_lines]


def draw_gradient(img: Image.Image, top_rgb: tuple[int, int, int], bot_rgb: tuple[int, int, int]) -> None:
    px = img.load()
    for y in range(H):
        t = y / (H - 1)
        r = int(top_rgb[0] * (1 - t) + bot_rgb[0] * t)
        g = int(top_rgb[1] * (1 - t) + bot_rgb[1] * t)
        b = int(top_rgb[2] * (1 - t) + bot_rgb[2] * t)
        for x in range(W):
            px[x, y] = (r, g, b, 255)


def round_image(im: Image.Image, size: tuple[int, int], radius: int) -> Image.Image:
    fitted = ImageOps.fit(im.convert("RGBA"), size, method=Image.Resampling.LANCZOS)
    mask = Image.new("L", size, 0)
    mdraw = ImageDraw.Draw(mask)
    mdraw.rounded_rectangle([0, 0, size[0], size[1]], radius=radius, fill=255)
    fitted.putalpha(mask)
    return fitted


def load_bucket_photos() -> dict[str, list[Path]]:
    buckets: dict[str, list[Path]] = {"study": [], "ward": [], "pharma": [], "lab": [], "all": []}
    if not PHOTOS_DIR.exists():
        return buckets
    for p in sorted(PHOTOS_DIR.iterdir()):
        if not p.is_file() or p.suffix.lower() not in {".jpg", ".jpeg", ".png", ".webp"}:
            continue
        buckets["all"].append(p)
        low = p.name.lower()
        if any(k in low for k in ("ward", "ecg", "vital", "hospital", "drip", "nurse")):
            buckets["ward"].append(p)
        elif any(k in low for k in ("pharma", "drug", "vial", "calc", "med")):
            buckets["pharma"].append(p)
        elif any(k in low for k in ("lab", "micro", "allied", "tube")):
            buckets["lab"].append(p)
        else:
            buckets["study"].append(p)
    return buckets


def pick_photo(buckets: dict[str, list[Path]], bucket_name: str, idx: int) -> Path | None:
    pool = buckets.get(bucket_name) or buckets.get("all") or []
    if not pool:
        return None
    return pool[idx % len(pool)]


def paste_logo_badge(canvas: Image.Image, logo: Image.Image | None, x: int, y: int, box_size: int, accent: tuple[int, int, int]) -> None:
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle([x, y, x + box_size, y + box_size], radius=16, fill=(255, 255, 255, 250), outline=(*accent, 230), width=2)
    if logo is not None:
        pad = max(6, box_size // 10)
        inner = box_size - pad * 2
        resized = ImageOps.contain(logo, (inner, inner), method=Image.Resampling.LANCZOS)
        ox = x + (box_size - resized.size[0]) // 2
        oy = y + (box_size - resized.size[1]) // 2
        canvas.alpha_composite(resized, (ox, oy))
    else:
        cx, cy = x + box_size // 2, y + box_size // 2
        draw.rectangle([cx - 5, cy - 16, cx + 5, cy + 16], fill=(4, 120, 87, 255))
        draw.rectangle([cx - 16, cy - 5, cx + 16, cy + 5], fill=(4, 120, 87, 255))


def render_card(
    preset_id: str,
    subject: str,
    body: str,
    idx: int,
    logo: Image.Image | None,
    buckets: dict[str, list[Path]],
) -> Path:
    cfg = PRESET_CONFIG.get(
        preset_id,
        ((6, 78, 59), (15, 23, 42), (16, 185, 129), (167, 243, 208), "NURSIFYGH DAILY", "study", "Daily N&MC Drills", "Free Access Live"),
    )
    top_rgb, bot_rgb, accent, soft, badge, photo_bucket, h1, h2 = cfg

    img = Image.new("RGBA", (W, H), (15, 23, 42, 255))
    draw_gradient(img, top_rgb, bot_rgb)

    # Subtle ambient background texture from real photo
    photo_path = pick_photo(buckets, photo_bucket, idx)
    if photo_path:
        try:
            bg_ph = ImageOps.fit(Image.open(photo_path).convert("RGBA"), (W, H), method=Image.Resampling.LANCZOS)
            bg_ph = bg_ph.filter(ImageFilter.GaussianBlur(radius=10))
            bg_ph.putalpha(34)
            img = Image.alpha_composite(img, bg_ph)
        except Exception:
            pass

    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    # Soft accent lighting & fine clinical grid on left panel
    draw.ellipse([-100, -100, 360, 360], fill=(*accent, 32))
    for gx in range(56, 650, 58):
        draw.line([(gx, 52), (gx, 622)], fill=(255, 255, 255, 10), width=1)
    for gy in range(52, 622, 58):
        draw.line([(56, gy), (650, gy)], fill=(255, 255, 255, 10), width=1)

    f_brand = load_font(22, bold=True)
    f_subbrand = load_font(13, bold=True)
    f_badge = load_font(16, bold=True)
    f_title = load_font(39, bold=True)
    f_body = load_font(20, bold=False)
    f_pill = load_font(16, bold=True)
    f_url = load_font(19, bold=True)

    # 1. Real NursifyGH Logo Lockup (Top-Left)
    paste_logo_badge(overlay, logo, x=56, y=46, box_size=62, accent=accent)
    draw.text((132, 52), "NURSIFYGH", font=f_brand, fill=(255, 255, 255, 255))
    draw.text((132, 81), "GHANA NURSING & ALLIED HEALTH", font=f_subbrand, fill=(*soft, 230))

    # 2. Message-Specific Category Badge
    badge_w = max(210, len(badge) * 11 + 36)
    draw.rounded_rectangle([56, 128, 56 + badge_w, 164], radius=18, fill=(*accent, 52), outline=(*accent, 225), width=2)
    draw.text((74, 137), badge, font=f_badge, fill=(*soft, 255))

    # 3. Main Headline
    headline = clean_text(subject)
    title_lines = wrap_text(draw, headline, f_title, max_width=585, max_lines=3)
    ty = 186
    for line in title_lines:
        draw.text((56, ty), line, font=f_title, fill=(255, 255, 255, 255))
        ty += 49

    # 4. Supporting Message Copy
    summary = clean_text(body)
    body_lines = wrap_text(draw, summary, f_body, max_width=580, max_lines=3)
    by = max(ty + 14, 355)
    for line in body_lines:
        draw.text((56, by), line, font=f_body, fill=(226, 232, 240, 238))
        by += 30

    # 5. Two Message-Specific Feature Pills
    py = max(by + 14, 468)
    for pill_txt in (h1, h2):
        pw = min(580, max(230, len(pill_txt) * 10 + 44))
        draw.rounded_rectangle([56, py, 56 + pw, py + 36], radius=12, fill=(15, 23, 42, 185), outline=(*accent, 150), width=1)
        draw.ellipse([70, py + 13, 80, py + 23], fill=(*accent, 255))
        draw.text((90, py + 8), pill_txt, font=f_pill, fill=(248, 250, 252, 250))
        py += 44

    # 6. Bottom CTA Bar
    draw.rounded_rectangle([56, 574, 635, 624], radius=15, fill=(255, 255, 255, 248))
    draw.text((76, 588), "nursifygh.vercel.app  ·  FREE ACCESS LIVE", font=f_url, fill=(15, 23, 42, 255))

    # 7. Right-Hand Real Photo Showcase Card + Official NursifyGH Crest Stamp
    cx1, cy1, cx2, cy2 = 675, 46, 1148, 624
    cw, ch = cx2 - cx1, cy2 - cy1
    draw.rounded_rectangle([cx1 - 4, cy1 - 4, cx2 + 4, cy2 + 4], radius=30, fill=(*accent, 195))

    if photo_path:
        try:
            raw_ph = Image.open(photo_path).convert("RGBA")
            # Vary slight crop alignment per card so adjacent cards feel distinct
            align_x = [0.5, 0.25, 0.75, 0.4, 0.6][idx % 5]
            fitted_ph = ImageOps.fit(raw_ph, (cw, ch), method=Image.Resampling.LANCZOS, centering=(align_x, 0.5))
            rounded_ph = round_image(fitted_ph, (cw, ch), radius=26)
            overlay.alpha_composite(rounded_ph, (cx1, cy1))

            # Bottom gradient scrim on the photo so caption & logo pop cleanly
            scrim = Image.new("RGBA", (cw, 175), (0, 0, 0, 0))
            spx = scrim.load()
            for sy in range(175):
                alpha = int(230 * (sy / 174) ** 1.3)
                for sx in range(cw):
                    spx[sx, sy] = (10, 15, 28, alpha)
            scrim_rounded = round_image(scrim, (cw, 175), radius=24)
            overlay.alpha_composite(scrim_rounded, (cx1, cy2 - 175))
        except Exception:
            draw.rounded_rectangle([cx1, cy1, cx2, cy2], radius=26, fill=(15, 23, 42, 240))
    else:
        draw.rounded_rectangle([cx1, cy1, cx2, cy2], radius=26, fill=(15, 23, 42, 240))

    # Stamp real NursifyGH logo crest on top-right of the photo card
    paste_logo_badge(overlay, logo, x=cx2 - 82, y=cy1 + 18, box_size=64, accent=accent)

    # Bottom caption inside the photo card
    draw.text((cx1 + 24, cy2 - 86), badge, font=f_badge, fill=(*soft, 255))
    draw.text((cx1 + 24, cy2 - 56), f"{h1}  ·  {h2}", font=f_pill, fill=(255, 255, 255, 245))

    final_img = Image.alpha_composite(img, overlay).convert("RGB")
    OUT_DIR.mkdir(parents=True, exist_ok=True)
    out_file = OUT_DIR / f"{preset_id}.png"
    final_img.save(out_file, format="PNG", optimize=True)
    return out_file


def main() -> None:
    text = PANEL_PATH.read_text(encoding="utf-8")
    blocks = re.findall(
        r'id:\s*"([^"]+)"[\s\S]*?subject:\s*"([^"]+)"[\s\S]*?body:\s*`([\s\S]*?)`',
        text,
    )
    if not blocks:
        raise SystemExit("No presets found in AdminOutreachPanel.tsx")

    logo = find_real_nursify_logo()
    buckets = load_bucket_photos()
    print(f"Loaded {len(buckets['all'])} real clinical photos from {PHOTOS_DIR}")

    for idx, (pid, subj, body) in enumerate(blocks):
        render_card(pid, subj, body, idx, logo, buckets)

    print(f"Generated {len(blocks)} unique NursifyGH cards with real logo in {OUT_DIR}")


if __name__ == "__main__":
    main()
