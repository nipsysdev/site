"""Generate public/og-image.png (1200x630).

Backdrop: static frame of the site aurora (public/aurora/aurora-static.webp,
the same asset the homepage renders) cover-cropped to 1200x630.
Text: real Ubuntu (public/fonts/*.woff2, the files next/font/local loads in
src/app/fonts.ts), converted to TTF via fontTools (brotli for WOFF2 decode).

Palette, from src/styles/themes/paper-blue.css:
  --lsd-background    #f6f2ea  (aurora base)
  --aurora-glow       #0077b3  (lsd-primary)
  --lsd-text-neutral  #131312
  --lsd-text-secondary #36332b

Usage: python3 scripts/make-og-image.py
Requires: fontTools + brotli + Pillow.
"""

import io
import os

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

WIDTH, HEIGHT = 1200, 630
TEXT_NEUTRAL = (0x13, 0x13, 0x12)
TEXT_SECONDARY = (0x36, 0x33, 0x2B)


def load_ubuntu_ttf(weight: str, size: int) -> ImageFont.FreeTypeFont:
    """Decode a Ubuntu WOFF2 straight from public/fonts into a PIL font."""
    woff2_path = os.path.join(REPO, "public", "fonts", f"Ubuntu-{weight}.woff2")
    font = TTFont(woff2_path)
    family = font["name"].getDebugName(1)
    if not family.startswith("Ubuntu"):
        raise RuntimeError(f"unexpected font family in {woff2_path}: {family!r}")
    font.flavor = None  # decompress WOFF2 (brotli) -> bare TTF
    buf = io.BytesIO()
    font.save(buf)
    buf.seek(0)
    return ImageFont.truetype(buf, size)


def aurora_backdrop() -> Image.Image:
    """Cover-crop the site's own pre-rendered aurora frame to 1200x630."""
    src = Image.open(os.path.join(REPO, "public", "aurora", "aurora-static.webp")).convert("RGB")
    scale = max(WIDTH / src.width, HEIGHT / src.height)
    scaled = src.resize((round(src.width * scale), round(src.height * scale)), Image.LANCZOS)
    left = (scaled.width - WIDTH) // 2
    top = (scaled.height - HEIGHT) // 2
    return scaled.crop((left, top, left + WIDTH, top + HEIGHT))


def main() -> None:
    image = aurora_backdrop()
    draw = ImageDraw.Draw(image)

    name_font = load_ubuntu_ttf("Bold", 88)
    role_font = load_ubuntu_ttf("Regular", 40)

    name = "Xavier Saliniere"  # no accent on the e, by owner decision
    role = "Senior front-end developer, Applied AI"

    margin_x = 110
    name_bbox = draw.textbbox((0, 0), name, font=name_font)
    role_bbox = draw.textbbox((0, 0), role, font=role_font)
    name_height = name_bbox[3] - name_bbox[1]
    role_height = role_bbox[3] - role_bbox[1]
    gap = 36
    y = (HEIGHT - name_height - gap - role_height) // 2 - name_bbox[1]

    draw.text((margin_x, y), name, font=name_font, fill=TEXT_NEUTRAL)
    draw.text(
        (margin_x, y + name_height + gap - role_bbox[1]),
        role,
        font=role_font,
        fill=TEXT_SECONDARY,
    )

    output = os.path.join(REPO, "public", "og-image.png")
    image.save(output, "PNG", optimize=True)
    print(output, os.path.getsize(output), "bytes")


if __name__ == "__main__":
    main()
