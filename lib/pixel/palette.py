"""Palettes + time-of-day timeline. Every colour role is a hex string; roles are shared by scenes/actors/sprites."""
import numpy as np
from .core import hx, lerp, sstep

_SKY = lambda l: np.array([hx(s) for s in l])
_RAW = {
    "day": dict(ground="5f9a4a", ground_hi="86bd5e", trunk="5a3a2a", leaf_far="6fa88a", leaf_mid="3f8a5a", leaf_near="27604a", bld_far="9fb4c8", bld_near="7890ac", bld_front="5a6a8a", window="ffe9a0", asphalt="4a5060", lamp="ffe9a0", lit=0.08, sky=["4a89cc", "7fb4de", "a9d4e8", "cfeadf", "e8f5e8"], sea_top="2f86ae", sea_bot="1a4d80", hi="e2f6f2",
                light="fff0c0", halo="cdeee6", far="90b2ca", near="5f86ae", cloud="f3efdc", cloud_sh="b9d6e6",
                sail="f0e8d0", sail_sh="c4bca4", creature="2f6a56", creature_skin="8fae6a", lum=1.0, dark=0.0),
    "sunset": dict(ground="6a6a52", ground_hi="8a8460", trunk="3e2a30", leaf_far="8a6a8a", leaf_mid="4a4a6a", leaf_near="2e3258", bld_far="a07090", bld_near="7a5880", bld_front="4e3e68", window="ffc880", asphalt="3a3450", lamp="ffc880", lit=0.45, sky=["3a2a6a", "7a3f86", "c4566e", "f08a5a", "ffc27a"], sea_top="7a4a8e", sea_bot="2a2058", hi="ffc78a",
                   light="ffe3a0", halo="f4a066", far="8a5a8e", near="5a3c7c", cloud="f5a08a", cloud_sh="b85a7e",
                   sail="f6cfae", sail_sh="c99a98", creature="3d3a62", creature_skin="7d9468", lum=0.85, dark=0.0),
    "night": dict(ground="1f3a3a", ground_hi="2c5a4a", trunk="140f1c", leaf_far="1a2c4a", leaf_mid="12203e", leaf_near="0a1430", bld_far="1a2250", bld_near="121a42", bld_front="0c1232", window="ffd27a", asphalt="0e1228", lamp="ffd27a", lit=0.62, sky=["080b24", "111742", "1c2858", "2b3b72", "42578e"], sea_top="1a2652", sea_bot="090d28", hi="7f9fe0",
                  light="f4efd0", halo="27315f", far="1d2650", near="141b40", cloud="3a4478", cloud_sh="262d5c",
                  sail="a2a8d0", sail_sh="737aa8", creature="1d2c52", creature_skin="4d635c", lum=0.55, dark=1.0),
    "dawn": dict(ground="4a6a5a", ground_hi="6a8a6a", trunk="3a2a3a", leaf_far="6a6a9a", leaf_mid="3a4a78", leaf_near="262c5a", bld_far="8a7aa4", bld_near="62588c", bld_front="40386a", window="ffd9a0", asphalt="34345a", lamp="ffd9a0", lit=0.3, sky=["2a2a5e", "5b4a8e", "b0689a", "f0a090", "ffd8a8"], sea_top="5a6a9e", sea_bot="232a5e", hi="ffd9b0",
                 light="fff0c8", halo="f4b8a0", far="7a6a9a", near="4a4478", cloud="f2b8b0", cloud_sh="a8708c",
                 sail="f4dcc4", sail_sh="c4a4a4", creature="35456a", creature_skin="7a8f78", lum=0.8, dark=0.15),
}
_RAW["space"] = {**_RAW["night"], "sky": ["02020c", "050514", "0a0a24", "14103a", "201a52"], "lum": 0.75, "lit": 1.0,
                 "hi": "9fb0ff", "light": "fff6d8", "halo": "1a1650"}
PALETTES = {}
for _n, _p in _RAW.items():
    PALETTES[_n] = {k: (_SKY(v) if k == "sky" else hx(v) if isinstance(v, str) else float(v)) for k, v in _p.items()}

# Roles added later are derived from a day colour: pulled toward the palette's sky and dimmed. (tint amount, brightness)
_GRADE = {"day": (0.0, 1.0), "sunset": (0.35, 0.85), "dawn": (0.3, 0.8), "night": (0.6, 0.55), "space": (0.5, 0.7)}
DERIVED = {"sand": "e0c48a", "sand_hi": "f2dca4", "sand_sh": "b8945a", "rock": "8a6a58", "cactus": "4a8a4a",
           "wall": "c9a98a", "floor": "8a5a3a", "furn": "6a4a3a", "accent": "d95a4a",
           "nebula_a": "5a2a8a", "nebula_b": "2a5aaa", "planet": "d98a5a"}
for _n, _P in PALETTES.items():
    k, m = _GRADE[_n]
    for _r, _hex in DERIVED.items():
        _P.setdefault(_r, lerp(hx(_hex), _P["sky"][2], k) * m)


def _mix(a, b, w):
    return {k: lerp(a[k], b[k], w) for k in a}


def at(timeline, t):
    """timeline: [{"t":0,"pal":"day"},{"t":12,"pal":"sunset"},...] -> (palette dict, dark 0..1).
    Between two stops the palettes crossfade with a smoothstep over the whole gap; equal consecutive stops = hold."""
    st = sorted(timeline, key=lambda s: s["t"])
    if t <= st[0]["t"]:
        p = PALETTES[st[0]["pal"]]
    elif t >= st[-1]["t"]:
        p = PALETTES[st[-1]["pal"]]
    else:
        for a, b in zip(st, st[1:]):
            if a["t"] <= t <= b["t"]:
                p = _mix(PALETTES[a["pal"]], PALETTES[b["pal"]], sstep((t - a["t"]) / max(b["t"] - a["t"], 1e-9)))
                break
    return p, float(p["dark"])


def name_at(timeline, t):
    """Name of the dominant palette at time t (for outline checks)."""
    st = sorted(timeline, key=lambda s: s["t"])
    if t <= st[0]["t"]: return st[0]["pal"]
    if t >= st[-1]["t"]: return st[-1]["pal"]
    for a, b in zip(st, st[1:]):
        if a["t"] <= t <= b["t"]:
            return b["pal"] if sstep((t - a["t"]) / max(b["t"] - a["t"], 1e-9)) >= .5 else a["pal"]
