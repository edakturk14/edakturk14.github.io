"""Regenerate the decorative portrait: python3 scripts/ascii-portrait.py.

Requires Pillow only when regenerating, not for the site build or at runtime.
The original photograph remains unchanged and is also used for the hover reveal.
"""
from html import escape
from pathlib import Path

from PIL import Image, ImageDraw, ImageEnhance

ROOT = Path(__file__).resolve().parent.parent
photo = Image.open(ROOT / "eda-akturk.jpeg").convert("RGB")
columns, rows = 110, 100
image = ImageEnhance.Contrast(photo).enhance(1.25).resize((columns, rows), Image.Resampling.LANCZOS)
# A soft silhouette quiets the projected screen behind Eda, without replacing it.
mask = Image.new("L", photo.size)
ImageDraw.Draw(mask).polygon([
    (390, 285), (465, 277), (540, 297), (590, 345), (593, 450),
    (555, 550), (555, 630), (720, 690), (805, 912), (765, 1050),
    (765, 1100), (732, 1142), (675, 1160), (685, 1364),
    (150, 1364), (145, 910), (185, 720), (295, 663), (335, 549), (347, 410),
], fill=255)
mask = mask.resize((columns, rows), Image.Resampling.LANCZOS)
ramp = " .,:;+=xX#@"
svg = ['<svg xmlns="http://www.w3.org/2000/svg" width="660" height="800" viewBox="0 0 660 800">',
       '<g font-family="monospace" font-size="8" text-anchor="middle">']
for y in range(rows):
    for x in range(columns):
        r, g, b = image.getpixel((x, y))
        brightness = (r * .2126 + g * .7152 + b * .0722) / 255
        inside = mask.getpixel((x, y)) / 255
        character = ramp[min(len(ramp) - 1, int(brightness * len(ramp)))]
        if character == ' ':
            continue
        # Amber monochrome, with the original luminance retained in each glyph.
        strength = .23 + brightness * .77
        opacity = .16 + inside * .84
        color = f'rgb({int(245 * strength)},{int(185 * strength)},{int(113 * strength)})'
        svg.append(f'<text x="{x * 6 + 3}" y="{y * 8 + 7}" fill="{color}" opacity="{opacity:.2f}">{escape(character)}</text>')
svg.append('</g></svg>')
(ROOT / "assets/eda-ascii.svg").write_text('\n'.join(svg) + '\n')
