"""Parametric 14x20 humanoid sprites (variety without hand-drawing): idle, walk (4 frames), wave. Writes lib/pixel/sprites/NAME.json.
python tools/pixel-art-video.py char NAME --coat e04a3c --hair 3a2418 --skin f2c9a0 --pants 2a2a3a --hat hood|cap|beanie|none --scarf RRGGBB --carry lantern|bag|none"""
import json, os
from .sprites import _DIR


def humanoid(name, coat="e04a3c", hair="3a2418", skin="f2c9a0", pants="2a2a3a", hat="hood", hat_color=None, scarf=None, carry="lantern", shoes="2a1a14"):
    W, H = 14, 20
    g = [["."] * W for _ in range(H)]

    def put(x, y, c):
        if 0 <= x < W and 0 <= y < H: g[y][x] = c

    def rect(x0, y0, x1, y1, c):
        for y in range(y0, y1):
            for x in range(x0, x1): put(x, y, c)
    sh = lambda h_: "%02x%02x%02x" % tuple(int(int(h_[i:i + 2], 16) * .78) for i in (0, 2, 4))
    # head
    if hat == "hood":
        rect(3, 0, 11, 8, "C"); rect(3, 0, 4, 8, "c"); put(3, 0, "."); put(10, 0, "."); put(11, 0, "."); rect(7, 3, 11, 7, "S")
    else:
        rect(6, 3, 11, 7, "S"); rect(7, 7, 11, 8, "S")
        if hat == "cap": rect(4, 1, 11, 3, "K"); rect(10, 3, 14, 4, "K"); rect(4, 3, 6, 6, "H")
        elif hat == "beanie": rect(4, 1, 11, 4, "K"); rect(6, 0, 8, 1, "K"); rect(4, 4, 6, 6, "H")
        else: rect(4, 1, 11, 3, "H"); rect(4, 3, 7, 6, "H")
    put(9, 4, "E")
    if scarf: rect(5, 8, 11, 10, "F")
    # body
    rect(3, 9, 11, 16, "C"); rect(3, 9, 4, 16, "c"); rect(10, 10, 12, 15, "C")
    put(11, 15, "S")
    if scarf: rect(5, 8, 11, 10, "F")
    if carry == "bag": rect(1, 10, 4, 16, "B")
    base = ["".join(r) for r in g]

    def legs(back, front):
        rows = []
        for y in range(4):
            r = ["."] * W
            for x in range(back, back + 3): r[x] = "P" if y < 3 else "B"
            for x in range(front, front + 3): r[x] = "P" if y < 3 else "B"
            if y == 3: r[front + 3] = "B"
            rows.append("".join(r))
        return rows
    for i, r in enumerate(legs(4, 7)): base[16 + i] = r
    lant = [[12, 14, "L"], [12, 15, "L"]] if carry == "lantern" else []
    rep = lambda lg: {str(16 + i): r for i, r in enumerate(lg)}
    legend = {"C": "#" + coat, "c": "#" + sh(coat), "S": "#" + skin, "H": "#" + hair, "E": "#1a1a24", "P": "#" + pants, "B": "#" + shoes,
              "K": "#" + (hat_color or sh(coat)), "F": "#" + (scarf or "d04040"), "L": "!#ffd060"}
    wave = [[[11, 9, "C"], [12, 8, "C"], [12, 7, "C"], [12, 6, "S"]], [[11, 9, "C"], [12, 8, "C"], [13, 7, "C"], [13, 6, "S"]]]
    spec = {"rows": base, "legend": legend, "anchors": {"lantern": [12, 15]}, "generated": "chargen",
            "animations": {"idle": {"fps": 1, "frames": [lant]},
                           "walk": {"fps": 7, "frames": [{"rows": rep(legs(3, 8)), "px": lant}, {"rows": rep(legs(5, 6)), "px": lant},
                                                         {"rows": rep(legs(4, 7)), "px": lant}, {"rows": rep(legs(5, 6)), "px": lant}]},
                           "wave": {"fps": 3, "frames": [wave[0], wave[1]]}}}
    with open(os.path.join(_DIR, name + ".json"), "w", encoding="utf-8") as f: json.dump(spec, f, ensure_ascii=False)
    return name
