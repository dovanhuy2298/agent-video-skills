"""Final-resolution text (captions, title cards, thumbnails) in Be Vietnam Pro (OFL, lib/pixel/fonts). Drawn after upscaling so
Vietnamese diacritics stay readable; the pixel grid applies to the picture, not to the lettering."""
import os
from PIL import Image, ImageDraw, ImageFont

_FONTS = os.path.join(os.path.dirname(__file__), "fonts")
_cache = {}


def font(size, weight="Bold"):
    k = (size, weight)
    if k not in _cache:
        _cache[k] = ImageFont.truetype(os.path.join(_FONTS, f"BeVietnamPro-{weight}.ttf"), size)
    return _cache[k]


def wrap(draw, text, fnt, max_w):
    lines = []
    for para in text.split("\n"):
        cur = ""
        for w in para.split():
            t = (cur + " " + w).strip()
            if draw.textlength(t, font=fnt) <= max_w or not cur: cur = t
            else: lines.append(cur); cur = w
        lines.append(cur)
    return lines


def caption(im, text, pos="bottom", size=44, color="#ffffff", box=True, weight="Bold"):
    """Draw centred text on a PIL RGB image in place."""
    W, H = im.size
    ov = Image.new("RGBA", im.size, (0, 0, 0, 0)); d = ImageDraw.Draw(ov); f = font(size, weight)
    lines = wrap(d, text, f, W * .84); lh = int(size * 1.3); th = lh * len(lines)
    y0 = {"bottom": H - th - int(H * .07), "top": int(H * .07), "center": (H - th) // 2}[pos]
    if box:
        w = max(d.textlength(l, font=f) for l in lines) + size
        d.rounded_rectangle(((W - w) / 2, y0 - size * .35, (W + w) / 2, y0 + th + size * .1), radius=int(size * .3), fill=(8, 8, 20, 170))
    for i, l in enumerate(lines):
        d.text((W / 2, y0 + i * lh), l, font=f, fill=color, anchor="ma", stroke_width=max(2, size // 16), stroke_fill=(10, 10, 24, 255))
    im.paste(Image.alpha_composite(im.convert("RGBA"), ov).convert("RGB"))


def thumbnail(im, title, sub=None, size=120):
    """Title (and optional subtitle) bottom-left over a darkened gradient: big, outlined, readable at small sizes."""
    W, H = im.size
    g = Image.new("RGBA", im.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(g)
    for y in range(int(H * .45), H):
        gd.line(((0, y), (W, y)), fill=(6, 6, 18, int(200 * (y - H * .45) / (H * .55))))
    im.paste(Image.alpha_composite(im.convert("RGBA"), g).convert("RGB"))
    d = ImageDraw.Draw(im); f = font(size, "ExtraBold")
    lines = wrap(d, title, f, W * .8); lh = int(size * 1.12); y = H - int(H * .06) - lh * len(lines) - (int(size * .55) if sub else 0)
    for l in lines:
        d.text((int(W * .05), y), l, font=f, fill="#ffffff", stroke_width=max(4, size // 14), stroke_fill=(10, 10, 24))
        y += lh
    if sub:
        d.text((int(W * .05), y), sub, font=font(int(size * .42), "Bold"), fill="#ffd060", stroke_width=3, stroke_fill=(10, 10, 24))
