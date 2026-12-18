"""Generate 34 unique, branded NursifyGH HD promo PNG cards for every Outreach preset."""

from __future__ import annotations

import math
import os
import re
import subprocess
import sys
from pathlib import Path

try:
    from PIL import Image, ImageDraw, ImageFont
except ImportError:
    subprocess.check_call([sys.executable, "-m", "pip", "install", "-q", "pillow"])
    from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[2]
PANEL_PATH = ROOT / "frontend" / "src" / "components" / "AdminOutreachPanel.tsx"
OUT_DIR = ROOT / "frontend" / "public" / "outreach-cards"
PHOTOS_DIR = ROOT / "frontend" / "public" / "outreach-photos"

W, H = 1200, 675

THEMES = [
    # (bg_top, bg_bottom, accent, accent_soft, badge_text, visual_kind)
    ((6, 78, 59), (4, 47, 46), (16, 185, 129), (167, 243, 208), "MONDAY KICKOFF", "streak"),
    ((15, 23, 42), (30, 58, 138), (56, 189, 248), (186, 230, 253), "PHARMACOLOGY & IV CALC", "calc"),
    ((17, 24, 39), (6, 95, 70), (52, 211, 153), (209, 250, 229), "MIDWEEK MOMENTUM", "readiness"),
    ((30, 27, 75), (49, 46, 129), (129, 140, 248), (224, 231, 255), "OSCE & CARE PLANS", "osce"),
    ((69, 10, 10), (127, 29, 29), (251, 146, 60), (254, 215, 170), "FRIDAY CLINICAL BLITZ", "trophy"),
    ((12, 74, 110), (15, 23, 42), (34, 211, 238), (207, 250, 254), "SATURDAY CBT MOCK", "cbt"),
    ((46, 16, 101), (30, 27, 75), (192, 132, 252), (243, 232, 255), "SUNDAY SLIDE-TO-QUIZ", "studypack"),
    ((120, 53, 15), (6, 78, 59), (251, 191, 36), (254, 243, 199), "6 AM PRE-WARD BRIEF", "vitals"),
    ((3, 105, 161), (13, 148, 136), (103, 232, 249), (207, 250, 254), "3-MIN BREAK DRILL", "cbt"),
    ((88, 28, 135), (15, 23, 42), (244, 114, 182), (252, 231, 243), "EVENING STREAK SAVER", "streak"),
    ((4, 120, 87), (15, 23, 42), (45, 212, 191), (204, 251, 241), "NURSING & ALLIED HEALTH", "programs"),
    ((15, 118, 110), (17, 24, 39), (52, 211, 153), (167, 243, 208), "INSTALL APP · 1 TAP", "phone"),
    ((29, 78, 216), (15, 23, 42), (96, 165, 250), (219, 234, 254), "READINESS SCORE", "readiness"),
    ((136, 19, 55), (76, 5, 25), (251, 113, 133), (255, 228, 230), "LABOUR WARD & PPH", "vitals"),
    ((153, 27, 27), (15, 23, 42), (248, 113, 113), (254, 202, 202), "MED-SURG EMERGENCIES", "vitals"),
    ((49, 46, 129), (15, 23, 42), (167, 139, 250), (237, 233, 254), "24/7 AI NURSING TUTOR", "voice"),
    ((146, 64, 14), (17, 24, 39), (251, 191, 36), (254, 240, 138), "FREE DAILY ACCESS", "phone"),
    ((6, 95, 70), (29, 78, 216), (52, 211, 153), (186, 230, 253), "1V1 QUIZ BATTLE", "trophy"),
    ((4, 120, 87), (6, 78, 59), (110, 231, 183), (236, 253, 245), "OFFICIAL WELCOME", "phone"),
    ((13, 148, 136), (15, 23, 42), (45, 212, 191), (204, 251, 241), "DAY-1 QUICK START", "readiness"),
    ((6, 78, 59), (17, 24, 39), (16, 185, 129), (209, 250, 229), "ALL SUPER FEATURES", "programs"),
    ((161, 98, 7), (6, 78, 59), (250, 204, 21), (254, 249, 195), "NOW FREE TO USE", "phone"),
    ((15, 118, 110), (30, 41, 59), (94, 234, 212), (204, 251, 241), "WARD ROUND SURVIVAL", "osce"),
    ((67, 56, 202), (15, 23, 42), (129, 140, 248), (224, 231, 255), "VOICE AI ORAL VIVA", "voice"),
    ((180, 83, 9), (6, 95, 70), (253, 186, 116), (255, 237, 213), "TWI · GA · EWE · HAUSA", "languages"),
    ((30, 64, 175), (49, 46, 129), (96, 165, 250), (219, 234, 254), "SNAP HANDOUTS → MCQS", "studypack"),
    ((17, 24, 39), (49, 46, 129), (167, 139, 250), (224, 231, 255), "10-MIN NIGHT SPRINT", "streak"),
    ((127, 29, 29), (69, 10, 10), (252, 165, 165), (254, 226, 226), "UNFOLDING WARD CASES", "vitals"),
    ((146, 64, 14), (127, 29, 29), (251, 191, 36), (254, 243, 199), "GHANA LEADERBOARD", "trophy"),
    ((19, 78, 74), (30, 58, 138), (45, 212, 191), (204, 251, 241), "VIBE STUDY HUB", "programs"),
    ((6, 95, 70), (15, 23, 42), (52, 211, 153), (209, 250, 229), "N&MC PASS BLUEPRINT", "cbt"),
    ((131, 24, 67), (30, 27, 75), (244, 114, 182), (252, 231, 243), "VIP COMEBACK", "readiness"),
    ((113, 63, 18), (15, 23, 42), (250, 204, 21), (254, 240, 138), "COURSE REP DROP", "trophy"),
    ((6, 78, 59), (3, 105, 161), (56, 189, 248), (224, 242, 254), "10-SECOND UPDATE", "phone"),
]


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
    # Keep clean ASCII/Latin + standard punctuation for crisp typography rendering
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


def draw_visual_widget(draw: ImageDraw.ImageDraw, kind: str, accent: tuple[int, int, int], soft: tuple[int, int, int], idx: int) -> None:
    # Right-hand studio UI showcase card (x=720..1145, y=95..580)
    cx1, cy1, cx2, cy2 = 720, 95, 1145, 580
    draw.rounded_rectangle([cx1, cy1, cx2, cy2], radius=28, fill=(15, 23, 42, 225), outline=(*accent, 190), width=3)

    f_tag = load_font(17, bold=True)
    f_big = load_font(38, bold=True)
    f_med = load_font(22, bold=True)
    f_sm = load_font(18, bold=False)

    # Top bar inside card
    draw.ellipse([cx1 + 24, cy1 + 24, cx1 + 36, cy1 + 36], fill=(248, 113, 113, 255))
    draw.ellipse([cx1 + 44, cy1 + 24, cx1 + 56, cy1 + 36], fill=(250, 204, 21, 255))
    draw.ellipse([cx1 + 64, cy1 + 24, cx1 + 76, cy1 + 36], fill=(52, 211, 153, 255))
    draw.text((cx1 + 94, cy1 + 19), "NURSIFYGH LIVE STUDIO", font=f_tag, fill=(*soft, 230))

    if kind == "voice":
        # Concentric voice wave rings + oral viva score
        mx, my = (cx1 + cx2) // 2, cy1 + 215
        for rad, alpha in [(115, 45), (85, 85), (58, 145)]:
            draw.ellipse([mx - rad, my - rad, mx + rad, my + rad], fill=(*accent, alpha), outline=(*accent, 220), width=2)
        draw.text((mx - 36, my - 15), "VIVA AI", font=f_med, fill=(255, 255, 255, 255))
        draw.rounded_rectangle([cx1 + 32, cy1 + 355, cx2 - 32, cy2 - 30], radius=18, fill=(30, 41, 59, 240))
        draw.text((cx1 + 50, cy1 + 372), "Panel Examiner: Active", font=f_med, fill=(*soft, 255))
        draw.text((cx1 + 50, cy1 + 408), "Spoken Clinical Grading: 94%", font=f_sm, fill=(226, 232, 240, 240))

    elif kind == "languages":
        langs = [("TWI", "Wo ho te sen? / Pain scale"), ("GA", "Te ojogbann? / Ward check"), ("EWE", "Efoa? / Medication guide"), ("HAUSA", "Lafiya lau? / OPD intake")]
        y = cy1 + 72
        for code, phrase in langs:
            draw.rounded_rectangle([cx1 + 28, y, cx2 - 28, y + 84], radius=16, fill=(30, 41, 59, 240), outline=(*accent, 140), width=2)
            draw.rounded_rectangle([cx1 + 42, y + 18, cx1 + 122, y + 64], radius=10, fill=(*accent, 255))
            draw.text((cx1 + 54, y + 29), code, font=f_tag, fill=(15, 23, 42, 255))
            draw.text((cx1 + 138, y + 28), phrase, font=f_sm, fill=(248, 250, 252, 255))
            y += 98

    elif kind == "vitals":
        # Live ECG line + vital boxes
        pts = []
        for x in range(cx1 + 30, cx2 - 30, 8):
            phase = ((x + idx * 17) % 80)
            dy = 0
            if 24 <= phase < 32:
                dy = -55
            elif 32 <= phase < 40:
                dy = 38
            elif 48 <= phase < 58:
                dy = -18
            pts.append((x, cy1 + 150 + dy))
        draw.line(pts, fill=(*accent, 255), width=4)
        stats = [("BP", "160/105 mmHg"), ("SpO2", "98% Room Air"), ("Protocol", "MgSO4 / AMTSL"), ("Status", "STABILIZED")]
        for i, (k, v) in enumerate(stats):
            bx = cx1 + 28 + (i % 2) * 190
            by = cy1 + 235 + (i // 2) * 112
            draw.rounded_rectangle([bx, by, bx + 178, by + 94], radius=16, fill=(30, 41, 59, 245))
            draw.text((bx + 16, by + 14), k, font=f_tag, fill=(*soft, 220))
            draw.text((bx + 16, by + 44), v, font=f_sm, fill=(255, 255, 255, 255))

    elif kind == "calc":
        draw.rounded_rectangle([cx1 + 28, cy1 + 78, cx2 - 28, cy1 + 225], radius=20, fill=(30, 41, 59, 250), outline=(*accent, 180), width=2)
        draw.text((cx1 + 48, cy1 + 98), "IV DRIP RATE CALCULATOR", font=f_tag, fill=(*soft, 240))
        draw.text((cx1 + 48, cy1 + 135), "42 drops / min", font=f_big, fill=(255, 255, 255, 255))
        draw.text((cx1 + 48, cy1 + 186), "1000 mL Normal Saline · 8 hrs · 20 gtt/mL", font=f_sm, fill=(203, 213, 225, 240))
        for j, item in enumerate(["Ghana STG Verified Dosing", "Paediatric mg/kg Safety Check", "Zero Exam Math Panic"]):
            yy = cy1 + 252 + j * 68
            draw.rounded_rectangle([cx1 + 28, yy, cx2 - 28, yy + 54], radius=14, fill=(*accent, 45))
            draw.text((cx1 + 48, yy + 15), f"+  {item}", font=f_sm, fill=(248, 250, 252, 255))

    elif kind == "studypack":
        steps = [
            ("1. INPUT", "Lecture PDF / DOCX / Handout Photo"),
            ("2. NOTES", "High-Yield Exam Revision Summary"),
            ("3. SLIDES", "16:9 PowerPoint Deck (.pptx)"),
            ("4. DRILLS", "30 Custom N&MC MCQs + Rationales"),
        ]
        y = cy1 + 74
        for badge, desc in steps:
            draw.rounded_rectangle([cx1 + 28, y, cx2 - 28, y + 84], radius=16, fill=(30, 41, 59, 245))
            draw.text((cx1 + 46, y + 14), badge, font=f_tag, fill=(*accent, 255))
            draw.text((cx1 + 46, y + 42), desc, font=f_sm, fill=(248, 250, 252, 255))
            y += 98

    elif kind == "trophy":
        ranks = [("#1", "Nursing & Midwifery Champions", "2,480 PTS"), ("#2", "Allied Health Blitz Squad", "2,310 PTS"), ("#3", "Night Hostel Study Crew", "2,190 PTS")]
        y = cy1 + 85
        for rk, title, pts in ranks:
            is_top = rk == "#1"
            draw.rounded_rectangle(
                [cx1 + 28, y, cx2 - 28, y + 108],
                radius=18,
                fill=(*accent, 75) if is_top else (30, 41, 59, 240),
                outline=(*accent, 230) if is_top else (71, 85, 105, 180),
                width=2,
            )
            draw.text((cx1 + 46, y + 20), f"{rk}  {title}", font=f_med, fill=(255, 255, 255, 255))
            draw.text((cx1 + 46, y + 60), f"Live Cohort Blitz Score: {pts}", font=f_sm, fill=(*soft, 240))
            y += 126

    elif kind in ("readiness", "streak"):
        mx, my = (cx1 + cx2) // 2, cy1 + 205
        draw.ellipse([mx - 108, my - 108, mx + 108, my + 108], outline=(51, 65, 85, 255), width=18)
        draw.arc([mx - 108, my - 108, mx + 108, my + 108], start=-90, end=215, fill=(*accent, 255), width=18)
        label = "7-DAY" if kind == "streak" else "89%"
        sub = "STUDY STREAK" if kind == "streak" else "EXAM READY"
        draw.text((mx - 54, my - 28), label, font=f_big, fill=(255, 255, 255, 255))
        draw.text((mx - 58, my + 22), sub, font=f_tag, fill=(*soft, 255))
        draw.rounded_rectangle([cx1 + 32, cy1 + 345, cx2 - 32, cy2 - 30], radius=18, fill=(30, 41, 59, 245))
        draw.text((cx1 + 50, cy1 + 365), "Daily 10-Q Drills + Rationales", font=f_med, fill=(255, 255, 255, 255))
        draw.text((cx1 + 50, cy1 + 402), "Free Access Live · Zero Lockout", font=f_sm, fill=(*soft, 240))

    else:
        # Programs / CBT / OSCE / Phone showcase
        items = [
            "RGN · RM · RPN · CHN · NAC / NAP",
            "MLS · PA · HIM · HEP · CMH Allied Health",
            "Timed 60-Min CBT Mock Exams",
            "Free Daily Access + 24/7 AI Tutor",
        ]
        y = cy1 + 78
        for it in items:
            draw.rounded_rectangle([cx1 + 28, y, cx2 - 28, y + 82], radius=16, fill=(30, 41, 59, 245), outline=(*accent, 140), width=2)
            draw.ellipse([cx1 + 46, y + 32, cx1 + 62, y + 48], fill=(*accent, 255))
            draw.text((cx1 + 78, y + 28), it, font=f_sm, fill=(248, 250, 252, 255))
            y += 98


def render_card(preset_id: str, subject: str, body: str, idx: int, photos: list[Path]) -> Path:
    top_rgb, bot_rgb, accent, soft, badge, kind = THEMES[idx % len(THEMES)]
    img = Image.new("RGBA", (W, H), (15, 23, 42, 255))
    draw_gradient(img, top_rgb, bot_rgb)

    # Optional real photo blend if user drops photos into frontend/public/outreach-photos/
    if photos:
        photo_path = photos[idx % len(photos)]
        try:
            ph = Image.open(photo_path).convert("RGBA").resize((W, H))
            ph.putalpha(62)
            img = Image.alpha_composite(img, ph)
        except Exception:
            pass

    overlay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    draw = ImageDraw.Draw(overlay)

    # Decorative geometric medical grid & soft glows
    draw.ellipse([-90, -90, 340, 340], fill=(*accent, 34))
    draw.ellipse([540, 410, 960, 790], fill=(*accent, 28))
    for gx in range(60, 680, 60):
        draw.line([(gx, 70), (gx, 610)], fill=(255, 255, 255, 11), width=1)
    for gy in range(70, 610, 60):
        draw.line([(60, gy), (680, gy)], fill=(255, 255, 255, 11), width=1)

    f_brand = load_font(20, bold=True)
    f_badge = load_font(17, bold=True)
    f_title = load_font(42, bold=True)
    f_body = load_font(22, bold=False)
    f_url = load_font(20, bold=True)

    # Brand mark (Medical Cross + NursifyGH)
    draw.rounded_rectangle([58, 54, 102, 98], radius=12, fill=(*accent, 255))
    draw.rectangle([76, 63, 84, 89], fill=(15, 23, 42, 255))
    draw.rectangle([67, 72, 93, 80], fill=(15, 23, 42, 255))
    draw.text((116, 63), "NURSIFYGH", font=f_brand, fill=(255, 255, 255, 255))

    # Theme Pill
    badge_w = max(210, len(badge) * 12 + 36)
    draw.rounded_rectangle([58, 122, 58 + badge_w, 160], radius=19, fill=(*accent, 55), outline=(*accent, 220), width=2)
    draw.text((76, 131), badge, font=f_badge, fill=(*soft, 255))

    # Main Headline
    headline = clean_text(subject)
    title_lines = wrap_text(draw, headline, f_title, max_width=620, max_lines=3)
    ty = 185
    for line in title_lines:
        draw.text((58, ty), line, font=f_title, fill=(255, 255, 255, 255))
        ty += 54

    # Supporting Summary Copy
    summary = clean_text(body)
    body_lines = wrap_text(draw, summary, f_body, max_width=615, max_lines=4)
    by = max(ty + 18, 375)
    for line in body_lines:
        draw.text((58, by), line, font=f_body, fill=(226, 232, 240, 240))
        by += 33

    # Bottom CTA Pill
    draw.rounded_rectangle([58, 565, 655, 620], radius=16, fill=(255, 255, 255, 245))
    draw.text((78, 580), "nursifygh.vercel.app  ·  FREE ACCESS LIVE", font=f_url, fill=(15, 23, 42, 255))

    # Right-side studio visual card
    draw_visual_widget(draw, kind, accent, soft, idx)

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

    photos = sorted(PHOTOS_DIR.glob("*.*")) if PHOTOS_DIR.exists() else []
    for idx, (pid, subj, body) in enumerate(blocks):
        render_card(pid, subj, body, idx, photos)

    print(f"Generated {len(blocks)} unique NursifyGH outreach PNG cards in {OUT_DIR}")


if __name__ == "__main__":
    main()
