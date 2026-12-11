#!/usr/bin/env python
"""pixel-art-video CLI (run from the repo root).
  check   SPEC                          lint the spec
  outline OUTLINE.md SPEC               check the outline's beat table against the spec
  sheet   SPEC OUT.png [N]              contact sheet (N frames, captions included)
  frame   SPEC OUT.png T                full 1920x1080 frame at time T
  thumb   SPEC OUT.png T "TITLE" [--sub TEXT] [--size 120]   thumbnail: frame + outlined title
  render  SPEC OUT.mp4 [--from S] [--to S]
  char    NAME [--coat hex --hair hex --skin hex --pants hex --hat hood|cap|beanie|none --scarf hex --carry lantern|bag|none]
  import  SHEET.png NAME --cell WxH [--anim idle:0 --anim walk:1-4@7] --source ... --license ... [--notint]
"""
import os, sys
sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "lib"))
from pixel import render, check


def _opts(a):
    d, mult = {}, {}
    i = 0
    while i < len(a):
        if a[i].startswith("--"):
            if i + 1 < len(a) and not a[i + 1].startswith("--"): d[a[i]] = a[i + 1]; mult.setdefault(a[i], []).append(a[i + 1]); i += 2
            else: d[a[i]] = True; i += 1
        else: i += 1
    return d, mult


def main(a):
    if len(a) < 2 or a[0] not in ("check", "sheet", "frame", "thumb", "render", "outline", "char", "import"):
        print(__doc__); return 2
    if a[0] == "char":
        from pixel import chargen
        o, _ = _opts(a[2:])
        kw = {k[2:].replace("-", "_"): v for k, v in o.items() if v is not True}
        print("wrote sprite", chargen.humanoid(a[1], **kw)); return 0
    if a[0] == "import":
        from pixel import importer
        o, m = _opts(a[3:]); cw, ch = [int(x) for x in o["--cell"].split("x")]
        print("imported %s: %d colours, %d frames" % importer.import_sheet(a[1], a[2], cw, ch, m.get("--anim", ["idle:0"]), o.get("--source", ""), o.get("--license", ""), "--notint" not in o)); return 0
    spec = render.load(a[2] if a[0] == "outline" else a[1]); err, warn = check.lint(spec)
    if a[0] == "outline":
        from pixel import outline
        e2, w2 = outline.check(open(a[1], encoding="utf-8").read(), spec); err += e2; warn += w2
    for w in warn: print("warn:", w)
    for e in err: print("ERROR:", e)
    if err: return 1
    if a[0] in ("check", "outline"): print("spec ok" if a[0] == "check" else "outline matches spec"); return 0
    eng = render.Engine(spec)
    if a[0] == "sheet":
        out, ts = check.sheet(eng, a[2], int(a[3]) if len(a) > 3 else 12)
        print("wrote", out, "frames at", [round(t, 1) for t in ts]); return 0
    if a[0] == "frame":
        eng.frame_full(float(a[3])).save(a[2]); print("wrote", a[2]); return 0
    if a[0] == "thumb":
        from pixel import text
        o, _ = _opts(a[4:])
        im = eng.frame_full(float(a[3]))
        text.thumbnail(im, a[4] if len(a) > 4 and not a[4].startswith("--") else "", o.get("--sub"), int(o.get("--size", 120)))
        im.save(a[2]); print("wrote", a[2]); return 0
    opt = {a[i]: a[i + 1] for i in range(3, len(a) - 1, 2)}
    eng.render(a[2], float(opt.get("--from", 0)), float(opt["--to"]) if "--to" in opt else None)
    print("done", a[2]); return 0


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
