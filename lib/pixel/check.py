"""Spec lint + contact sheet."""
import os
from . import palette, scenes, actors, sprites, music


def lint(spec):
    err, warn = [], []
    for k in ("duration", "timeline", "scene"):
        if k not in spec: err.append(f"missing '{k}'")
    if err: return err, warn
    if spec["scene"].get("type") not in scenes.SCENES: err.append(f"unknown scene type {spec['scene'].get('type')!r}; have {sorted(scenes.SCENES)}")
    tl = spec["timeline"]
    if [s["t"] for s in tl] != sorted(s["t"] for s in tl): err.append("timeline stops must be in time order")
    for s in tl:
        if s["pal"] not in palette.PALETTES: err.append(f"unknown palette {s['pal']!r}; have {sorted(palette.PALETTES)}")
    for a in spec.get("actors", []):
        if a.get("type") not in actors.ACTORS: err.append(f"unknown actor type {a.get('type')!r}; have {sorted(actors.ACTORS)}"); continue
        sc_cls = scenes.SCENES.get(spec["scene"].get("type"))
        if a.get("type") in ("sprite", "campfire", "lamppost") and "y" not in a and sc_cls is not None and not sc_cls.has_ground:
            err.append(f"actor {a['type']} needs an explicit 'y' on a '{spec['scene']['type']}' scene (no ground line)")
        if a.get("sprite") or (a.get("rider") or {}).get("sprite"):
            nm = a.get("sprite") or a["rider"]["sprite"]
            if nm in sprites.available():
                sp = sprites.load(nm)
                if sp.get("imported") and not sp.get("license"): err.append(f"imported sprite {nm!r} has no license recorded")
                elif sp.get("imported"): warn.append(f"sprite {nm!r} is imported ({sp['license']}; {sp.get('source', '?')}): record it in the video's assets/ evidence")
        r = a.get("rider") or ({"sprite": a["sprite"], "actions": a.get("actions", [])} if "sprite" in a else None)
        if r:
            if r["sprite"] not in sprites.available(): err.append(f"unknown sprite {r['sprite']!r}; have {sprites.available()}"); continue
            anims = sprites.load(r["sprite"]).get("animations", {})
            for act in r.get("actions", []):
                if act["do"] not in anims: err.append(f"sprite {r['sprite']} has no animation {act['do']!r}; have {sorted(anims)}")
                if act["to"] <= act["from"] or act["to"] > spec["duration"]: warn.append(f"action {act} has a bad time range")
    ids = {a.get("id") for a in spec.get("actors", [])}
    cam = spec.get("camera")
    if cam and cam.get("follow") and cam["follow"] not in ids: err.append(f"camera follows unknown actor id {cam['follow']!r}")
    for c in spec.get("captions", []):
        if c["to"] <= c["from"] or c["to"] > spec["duration"] + .01: warn.append(f"caption {c['text'][:20]!r} has a bad time range")
    m = spec.get("music")
    if m:
        for c in m["progression"]:
            try: music.chord(c)
            except Exception: err.append(f"unknown chord {c!r}")
        diff = music.bars_seconds(m) - spec["duration"]
        if abs(diff) > 1: warn.append(f"music is {music.bars_seconds(m):.1f}s but duration is {spec['duration']}s: add/remove bars")
    else:
        warn.append("no music block: video will be silent")
    return err, warn


def sheet(engine, out, n=12, cols=4):
    from PIL import Image
    ts = [engine.dur * (i + .5) / n for i in range(n)]
    ims = [engine.frame_full(t).resize((480, 270), Image.NEAREST) for t in ts]
    rows = -(-n // cols)
    S = Image.new("RGB", (480 * cols, 270 * rows))
    for i, im in enumerate(ims): S.paste(im, ((i % cols) * 480, (i // cols) * 270))
    os.makedirs(os.path.dirname(os.path.abspath(out)), exist_ok=True)
    S.save(out)
    return out, ts
