"""Check outline.md's beat table against spec.json.
Row: | 0-8 | day, calm sea | girl_red: walk, fox: sit | arp, bass |
  col1 time range (s) | col2 scene text naming palettes (day sunset night dawn space) | col3 `sprite: action` items | col4 music layers."""
import re
from . import palette

ROW = re.compile(r"^\|\s*([\d.]+)\s*-\s*([\d.]+)\s*\|(.*)$")


def _actions(spec, sprite):
    out, seen = [], False
    for a in spec.get("actors", []):
        r = a.get("rider") or ({"sprite": a.get("sprite"), "actions": a.get("actions", [])} if "sprite" in a else None)
        if r and r.get("sprite") == sprite:
            seen = True
            out += [(x["from"], x["to"], x["do"]) for x in r.get("actions", [])]
    return seen, out


def check(text, spec):
    err, warn, rows = [], [], []
    for line in text.splitlines():
        m = ROW.match(line.strip())
        if m:
            cells = [c.strip() for c in m.group(3).strip().rstrip("|").split("|")]
            rows.append((float(m.group(1)), float(m.group(2)), cells + [""] * 3))
    if not rows: return ["outline.md has no beat rows like '| 0-8 | scene | sprite: action | layers |'"], warn
    dur = spec["duration"]; prev = 0.0
    for (a, b, cells) in rows:
        tag = f"beat {a:g}-{b:g}s"
        if b <= a: err.append(f"{tag}: end must be after start"); continue
        if a < prev - 1e-6: err.append(f"{tag}: overlaps the previous beat")
        if a - prev > 1: warn.append(f"{tag}: gap of {a - prev:g}s after the previous beat")
        prev = b
        mid = (a + b) / 2; scene_txt = cells[0].lower()
        named = [p for p in palette.PALETTES if re.search(r"\b" + p + r"\b", scene_txt)]
        if named:
            real = palette.name_at(spec["timeline"], mid)
            if real not in named: err.append(f"{tag}: outline says {'/'.join(named)} but the spec timeline is '{real}' at {mid:g}s")
        for item in [x.strip() for x in cells[1].split(",") if ":" in x]:
            spr, act = [x.strip() for x in item.split(":", 1)]
            seen, ivs = _actions(spec, spr)
            if not seen: err.append(f"{tag}: sprite '{spr}' is not in the spec"); continue
            if act in ("idle", "-", ""): continue
            if not any(f < b and t > a and d == act for f, t, d in ivs): err.append(f"{tag}: '{spr}' should '{act}' but the spec has no '{act}' action in that range")
        layers = spec.get("music", {}).get("layers", {})
        bar = 4 * 60 / spec.get("music", {}).get("tempo", 88)
        for l in [x.strip() for x in cells[2].split(",") if x.strip() in ("arp", "bass", "lead", "hat")]:
            if l not in layers: err.append(f"{tag}: music layer '{l}' is not in the spec"); continue
            fb = layers[l].get("from_bar", 0) * bar
            if fb >= b: warn.append(f"{tag}: '{l}' only enters at {fb:g}s")
    if rows[-1][1] < dur - 1: warn.append(f"outline ends at {rows[-1][1]:g}s but the spec lasts {dur:g}s")
    if rows[-1][1] > dur + 1: err.append(f"outline runs to {rows[-1][1]:g}s, past the spec's {dur:g}s")
    return err, warn
