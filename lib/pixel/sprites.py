"""Sprites are JSON in lib/pixel/sprites/: rows of chars + a legend (char -> colour) + named animations (pixel overlays).
Legend values: "#rrggbb" (tinted by palette `lum`), "!#rrggbb" (never tinted, e.g. a lantern), "@role" (palette role)."""
import json, os
from .core import hx

_DIR = os.path.join(os.path.dirname(__file__), "sprites")
_CACHE = {}


def load(name):
    if name not in _CACHE:
        with open(os.path.join(_DIR, name + ".json"), encoding="utf-8") as f:
            _CACHE[name] = json.load(f)
    return _CACHE[name]


def available():
    return sorted(f[:-5] for f in os.listdir(_DIR) if f.endswith(".json"))


def _color(spec, ctx):
    if spec.startswith("@"):
        return ctx.pal[spec[1:]] * ctx.pal["lum"]
    if spec.startswith("!"):
        return hx(spec[1:])
    return hx(spec) * ctx.pal["lum"]


def size(name):
    r = load(name)["rows"]
    return len(r[0]), len(r)


def draw(ctx, name, x, y, action="idle", flip=False):
    """Frames are a list of [dx,dy,char] overlays, or {"rows":{"8":"dd...dd"},"px":[...]} to replace whole rows (legs etc)."""
    s = load(name)
    cols = {k: _color(v, ctx) for k, v in s["legend"].items()}
    rows = list(s["rows"]); w = len(rows[0]); px = []
    anim = s.get("animations", {}).get(action) or s.get("animations", {}).get("idle")
    if anim:
        fr = anim["frames"][int(ctx.t * anim.get("fps", 1)) % len(anim["frames"])]
        if isinstance(fr, dict):
            for k, v in fr.get("rows", {}).items(): rows[int(k)] = v
            px = fr.get("px", [])
        else:
            px = fr
    fx = (lambda i: w - 1 - i) if flip else (lambda i: i)
    for j, row in enumerate(rows):
        for i, ch in enumerate(row):
            if ch != ".":
                ctx.cv.px(x + fx(i), y + j, cols[ch])
    for dx, dy, ch in px:
        ctx.cv.px(x + fx(dx), y + dy, cols[ch])


def anchor(name, key):
    return load(name).get("anchors", {}).get(key)
