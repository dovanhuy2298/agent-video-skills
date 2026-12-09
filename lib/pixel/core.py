import math
import numpy as np


def hx(s):
    s = s.lstrip("#")
    return np.array([int(s[i:i + 2], 16) for i in (0, 2, 4)], float)


def lerp(a, b, t):
    return a + (b - a) * t


def sstep(x):
    x = min(max(x, 0.0), 1.0)
    return x * x * (3 - 2 * x)


EASE = {"linear": lambda u: u, "smooth": sstep, "in": lambda u: u * u, "out": lambda u: 1 - (1 - u) ** 2}


def val(v, t, default=0.0):
    """A number, or a list of keyframes [{"t":..,"v":..,"ease":..}] -> value at time t (clamped outside the range).
    `ease` on a key shapes the move *towards* that key."""
    if v is None:
        return default
    if isinstance(v, (int, float)):
        return float(v)
    ks = sorted(v, key=lambda k: k["t"])
    if t <= ks[0]["t"]:
        return float(ks[0]["v"])
    for a, b in zip(ks, ks[1:]):
        if t <= b["t"]:
            u = EASE[b.get("ease", "linear")]((t - a["t"]) / max(b["t"] - a["t"], 1e-9))
            return lerp(float(a["v"]), float(b["v"]), u)
    return float(ks[-1]["v"])


class Canvas:
    def __init__(self, W, H):
        self.W, self.H = W, H
        self.img = np.zeros((H, W, 3))

    def rect(self, x0, y0, x1, y1, c):
        x0, x1, y0, y1 = max(int(x0), 0), min(int(x1), self.W), max(int(y0), 0), min(int(y1), self.H)
        if x1 > x0 and y1 > y0:
            self.img[y0:y1, x0:x1] = c

    def px(self, x, y, c):
        if 0 <= x < self.W and 0 <= y < self.H:
            self.img[y, x] = c

    def disc(self, cx, cy, r, c, a=1.0):
        for y in range(max(int(cy - r - 1), 0), min(int(cy + r + 2), self.H)):
            for x in range(max(int(cx - r - 1), 0), min(int(cx + r + 2), self.W)):
                if (x + .5 - cx) ** 2 + (y + .5 - cy) ** 2 <= r * r:
                    self.img[y, x] = lerp(self.img[y, x], c, a)


def glow(cv, cx, cy, r, color, amount):
    """Dithered radial glow (checkerboard blend) - the 8-bit way to light things."""
    for y in range(int(cy - r), int(cy + r) + 1):
        for x in range(int(cx - r), int(cx + r) + 1):
            d = math.hypot(x - cx, y - cy)
            if d < r and (x + y) % 2 == 0 and 0 <= x < cv.W and 0 <= y < cv.H:
                cv.img[y, x] = lerp(cv.img[y, x], color, amount * (1 - d / r))


class Ctx:
    """Everything a scene/actor needs to draw one frame."""
    def __init__(self, cv, t, pal, dark):
        self.cv, self.t, self.pal, self.dark = cv, t, pal, dark
        self.W, self.H = cv.W, cv.H
        self.scene, self.scroll = None, 0.0
