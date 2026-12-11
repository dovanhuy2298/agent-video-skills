"""Turn a PNG sprite sheet into a sprite JSON (so ready-made, licensed pixel art plugs into the engine).
python tools/pixel-art-video.py import SHEET.png NAME --cell 16x24 --anim idle:0 --anim walk:1-4@7 --source "<url or author>" --license "CC0|own|<licence>" [--notint]
Cells are read left-to-right, top-to-bottom; frame 0 is the base picture; `a-b@fps` = frames a..b at that fps."""
import json, os
from PIL import Image
from .sprites import _DIR

CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789"


def import_sheet(png, name, cw, ch, anims, source, license_, tint=True):
    im = Image.open(png).convert("RGBA"); cols = im.width // cw
    cells = [im.crop((c * cw, r * ch, c * cw + cw, r * ch + ch)) for r in range(im.height // ch) for c in range(cols)]
    legend, rev = {}, {}

    def row_str(cell, y):
        s = ""
        for x in range(cw):
            r, g, b, a = cell.getpixel((x, y))
            if a < 128: s += "."; continue
            k = (r, g, b)
            if k not in rev:
                if len(rev) >= len(CHARS): raise ValueError(f"more than {len(CHARS)} colours: reduce the palette first")
                rev[k] = CHARS[len(rev)]; legend[rev[k]] = ("#" if tint else "!#") + "%02x%02x%02x" % k
            s += rev[k]
        return s
    frames = [[row_str(c, y) for y in range(ch)] for c in cells]
    base, out = frames[0], {}
    for spec in anims:
        nm, rng_ = spec.split(":"); fps = 6
        if "@" in rng_: rng_, fps = rng_.split("@"); fps = float(fps)
        a, b = (rng_.split("-") + [rng_])[:2] if "-" in rng_ else (rng_, rng_)
        fl = []
        for i in range(int(a), int(b) + 1):
            d = {str(y): r for y, r in enumerate(frames[i]) if r != base[y]}
            fl.append({"rows": d, "px": []})
        out[nm] = {"fps": fps, "frames": fl}
    if "idle" not in out: out["idle"] = {"fps": 1, "frames": [[]]}
    data = {"rows": base, "legend": legend, "anchors": {}, "animations": out, "imported": True, "source": source, "license": license_}
    with open(os.path.join(_DIR, name + ".json"), "w", encoding="utf-8") as f: json.dump(data, f, ensure_ascii=False)
    return name, len(legend), len(frames)
