"""Generate public/og-image.png (1200x630).

Backdrop: static frame of the site aurora (public/aurora/aurora-static.webp,
the same asset the homepage renders) zoomed cover-cropped to 1200x630, with
the glow's bright core right-anchored near the card's right edge and the text
sitting on the soft left tail of the glow.
Text: real Ubuntu (public/fonts/*.woff2, the files next/font/local loads in
src/app/fonts.ts), converted to TTF via fontTools (brotli for WOFF2 decode).

Palette, from src/constants/theme-tokens.json (mirrors the CSS custom
properties in src/styles/themes/paper-blue.css):
  background        #f6f2ea  (--lsd-background, aurora base)
  primary           #0077b3  (--lsd-primary, --aurora-glow)
  text-neutral      #131312  (--lsd-text-neutral)
  text-secondary    #36332b  (--lsd-text-secondary)

Usage:
  python3 scripts/make-og-image.py            generate public/og-image.png
  python3 scripts/make-og-image.py --check    verify inputs and fonts, write nothing
Requires: Pillow + fontTools + brotli (see scripts/requirements.txt).
"""

import io
import json
import os
import sys

from fontTools.ttLib import TTFont
from PIL import Image, ImageDraw, ImageFont

REPO = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

with open(os.path.join(REPO, "src", "constants", "theme-tokens.json")) as tokens_file:
    THEME_TOKENS = json.load(tokens_file)

WIDTH, HEIGHT = 1200, 630
# Aurora framing: enlarge the backdrop well beyond the plain cover scale and
# right-anchor the glow's bright core near the right edge (85-90% of card
# width), bleeding off the top and right edges; the text sits on the soft
# left tail of the glow, which still washes over the whole text region.
# Note: in the source frame the bright core sits at ~68% of image width
# (~340 source px right of the image center), so CENTER_SHIFT moves the
# IMAGE center, not the core; the value below places the CORE at ~87.5%.
ZOOM = 1.8  # multiplier over the cover scale
CENTER_SHIFT = 68  # px the aurora image center moves right of card center


def hex_to_rgb(value: str) -> tuple[int, ...]:
    return tuple(int(value[i : i + 2], 16) for i in (1, 3, 5))


TEXT_NEUTRAL = hex_to_rgb(THEME_TOKENS["text-neutral"])
TEXT_SECONDARY = hex_to_rgb(THEME_TOKENS["text-secondary"])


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
    """Zoomed cover-crop of the site's aurora frame, core right-anchored.

    The crop window is enlarged by ZOOM over the plain cover scale, then slid
    CENTER_SHIFT px left of the scaled image's center so the glow's bright
    core lands near the right edge of the card (85-90% of card width), while
    the soft left tail of the glow still covers the text region on the left.
    """
    src = Image.open(os.path.join(REPO, "public", "aurora", "aurora-static.webp")).convert("RGB")
    scale = max(WIDTH / src.width, HEIGHT / src.height) * ZOOM
    scaled = src.resize((round(src.width * scale), round(src.height * scale)), Image.LANCZOS)
    left = (scaled.width - WIDTH) // 2 - CENTER_SHIFT
    top = (scaled.height - HEIGHT) // 2
    # Full-coverage guard: the crop window must sit entirely inside the
    # scaled image, otherwise a flat background edge would show on the card.
    if left < 0 or top < 0 or left + WIDTH > scaled.width or top + HEIGHT > scaled.height:
        raise RuntimeError(
            f"aurora crop window ({left}, {top}, {left + WIDTH}, {top + HEIGHT}) "
            f"exceeds scaled backdrop {scaled.size}; aurora would not cover the card"
        )
    return scaled.crop((left, top, left + WIDTH, top + HEIGHT))


def main() -> None:
    check_only = "--check" in sys.argv
    image = aurora_backdrop()
    if check_only:
        load_ubuntu_ttf("Bold", 88)
        load_ubuntu_ttf("Regular", 40)
        print("check ok: aurora backdrop and Ubuntu WOFF2 fonts load")
        return
    draw = ImageDraw.Draw(image)

    name_font = load_ubuntu_ttf("Bold", 88)
    role_font = load_ubuntu_ttf("Regular", 40)

    name = "Xavier Saliniere"  # no accent on the e, by owner decision
    role = "Senior Full-Stack Developer, AI Applications"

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
    if "--help" in sys.argv or "-h" in sys.argv:
        print(__doc__, end="")
    else:
        main()
