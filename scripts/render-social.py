"""Regenerate the committed Open Graph card with the existing fonts and images.

Requires Pillow only when regenerating; normal site builds use the PNG as-is.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SCALE = 2


def font(size):
    return ImageFont.truetype(str(ROOT / 'assets/fonts/dm-sans-regular.ttf'), size * SCALE)


card = Image.new('RGB', (1200 * SCALE, 630 * SCALE), '#03030D')
draw = ImageDraw.Draw(card)
wordmark = Image.open(ROOT / 'assets/logos/eda-akturk-wordmark-ivory.png').convert('RGBA')
wordmark.thumbnail((520 * SCALE, 110 * SCALE), Image.Resampling.LANCZOS)
card.paste(wordmark, (72 * SCALE, 72 * SCALE), wordmark)
for y, line in zip((231, 302, 373), ('Technical content.', 'Developer education.', 'Growth.')):
    draw.text((72 * SCALE, y * SCALE), line, font=font(48), fill='#DCDEE2', anchor='lt')

# Keep the original portrait's aspect ratio, without replacing its background.
portrait = Image.open(ROOT / 'eda-akturk.jpeg').convert('RGB')
portrait.thumbnail((340 * SCALE, 440 * SCALE), Image.Resampling.LANCZOS)
mask = Image.new('L', portrait.size)
ImageDraw.Draw(mask).rounded_rectangle((0, 0, portrait.width, portrait.height), radius=12 * SCALE, fill=255)
card.paste(portrait, (788 * SCALE, 80 * SCALE), mask)
draw.line((72 * SCALE, 518 * SCALE, 1128 * SCALE, 518 * SCALE), fill='#29293D', width=SCALE)
draw.line((72 * SCALE, 518 * SCALE, 144 * SCALE, 518 * SCALE), fill='#173DED', width=3 * SCALE)
draw.text((72 * SCALE, 550 * SCALE), 'For technical founders and teams.', font=font(26), fill='#A2A6BD', anchor='lt')

target = ROOT / 'assets/social/eda-akturk.png'
target.parent.mkdir(exist_ok=True)
card.resize((1200, 630), Image.Resampling.LANCZOS).save(target, optimize=True)
print(target.relative_to(ROOT))
