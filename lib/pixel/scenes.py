"""Scenes = backgrounds. Register with @scene("name"); a scene class has back(ctx) (sky..horizon) and water(ctx)."""
import math
import numpy as np
from .core import hx, lerp, val, sstep, glow

SCENES = {}


def scene(name):
    def deco(cls):
        SCENES[name] = cls
        return cls
    return deco


DEFAULT_CLOUDS = [{"x": 30, "y": 16, "w": 26, "speed": 1.6}, {"x": 150, "y": 30, "w": 34, "speed": 1.1}, {"x": 210, "y": 9, "w": 22, "speed": 1.9}]



class _Sky:
    """Shared sky: arched flat bands, sun/moon bodies, stars (when palette dark), drifting clouds."""
    walk_y = None
    has_ground = True

    def water(self, ctx):  # scenes without a water layer need nothing here
        pass

    def _init_sky(self, cfg, rng, W, H):
        self.hor = int(cfg.get("horizon", 60))
        self.bands = cfg.get("bands", [14, 28, 40, 50])
        self.bodies = cfg.get("bodies", [])
        self.clouds = cfg.get("clouds", DEFAULT_CLOUDS)
        n = int(cfg.get("stars", 90))
        self.stars = [(int(rng.integers(2, W - 2)), int(rng.integers(2, 46)), rng.random(), rng.random() * 6) for _ in range(n)]
        self.xs = np.arange(W)
        self.u = (self.xs - W / 2) / (W / 2)
        self._scroll = cfg.get("scroll", 0)
        wz = cfg.get("weather") or ({"type": "rain", **cfg["rain"]} if cfg.get("rain") else None)
        self.weather = wz or {}
        n = int(self.weather.get("density", 0))
        self.wx, self.wy, self.wp = rng.random(n) * W, rng.random(n) * H, rng.random(n)

    def scroll(self, t):
        return val(self._scroll, t)

    def draw_weather(self, ctx):
        """cfg weather: {"type": "rain"|"snow", "density", "speed", "slant", "color"}."""
        n = len(self.wx)
        if not n: return
        cv, P, H, W, t = ctx.cv, ctx.pal, self.H, self.W, ctx.t
        w = self.weather; kind = w.get("type", "rain")
        sp = w.get("speed", 100 if kind == "rain" else 14); sl = w.get("slant", .3 if kind == "rain" else 0)
        y = (self.wy + t * sp) % H
        if kind == "snow":
            x = (self.wx + 6 * np.sin(t * .8 + self.wp * 6.3) - y * sl) % W
            col = lerp(P["sky"][4], hx(w.get("color", "ffffff")), .85)
            for dx, dy in ((0, 0), (1, 0), (0, 1), (1, 1)):  # big flakes are 2x2
                m = (self.wp > .7) if (dx or dy) else np.ones(n, bool)
                xx = ((x[m] + dx) % W).astype(int); yy = ((y[m] + dy) % H).astype(int)
                cv.img[yy, xx] = lerp(cv.img[yy, xx], col, .9)
        else:
            x = (self.wx - y * sl) % W
            col = lerp(P["sky"][3], hx(w.get("color", "ffffff")), .35)
            for k in range(3):
                yy = ((y - k) % H).astype(int); xx = ((x + k * sl) % W).astype(int)
                cv.img[yy, xx] = lerp(cv.img[yy, xx], col, .5 - k * .12)

    def overlay(self, ctx):
        self.draw_weather(ctx)

    def _pos(self, t):
        return [(b, val(b["x"], t), val(b["y"], t)) for b in self.bodies]

    def draw_bodies(self, ctx):
        cv, t, P, HOR = ctx.cv, ctx.t, ctx.pal, self.hor
        for b, bx, by in self._pos(t):
            if by >= HOR + 14:
                continue
            r = b.get("radius", 8)
            if b["kind"] == "sun":
                cv.disc(bx, by, r + 6, P["halo"], .55); cv.disc(bx, by, r + 2, P["halo"], .8); cv.disc(bx, by, r, P["light"])
            elif b["kind"] == "planet":
                col = P["planet"]
                for y in range(int(by - r), int(by + r) + 1):
                    for x in range(int(bx - r), int(bx + r) + 1):
                        if (x + .5 - bx) ** 2 + (y + .5 - by) ** 2 <= r * r:
                            lit = (x + .5 - (bx - r * .35)) ** 2 + (y + .5 - (by - r * .3)) ** 2 <= (r * 1.15) ** 2
                            cv.px(x, y, col if lit else col * .55)
                if b.get("ring"):
                    for k in range(0, 360, 4):
                        a = math.radians(k); x, y = bx + math.cos(a) * r * 1.8, by + math.sin(a) * r * .5
                        if not (math.sin(a) < 0 and abs(x - bx) < r * .95):
                            cv.px(int(x), int(y), lerp(col, P["light"], .45))
            else:
                cv.disc(bx, by, r + 4, P["halo"], .7); cv.disc(bx, by, r, P["light"])
                for dx, dy in ((-3, -2), (2, 1), (-1, 3), (3, -3)):
                    cv.disc(bx + dx, by + dy, 1.2, P["light"] * .82)

    def draw_sky(self, ctx):
        cv, t, P, HOR, W = ctx.cv, ctx.t, ctx.pal, self.hor, self.W
        yy = np.arange(self.H)[:, None]
        idx = sum((yy >= (b + 6 * self.u ** 2)[None, :]).astype(int) for b in self.bands)
        cv.img[:] = P["sky"][idx]
        self.draw_bodies(ctx)
        for (x, y, th, ph) in self.stars:
            if th < ctx.dark * 1.1 and y < HOR - 6:
                b = .55 + .45 * math.sin(t * 2 + ph)
                cv.img[y, x] = lerp(cv.img[y, x], hx("e6ecff"), b * min(1, ctx.dark * 1.5))
        for c in self.clouds:
            w, cy = c["w"], c["y"]
            cx = int((c["x"] + t * c.get("speed", 1.5)) % (W + 60) - 30)
            cv.rect(cx - w // 4, cy - 1, cx + w // 4, cy, P["cloud"])
            cv.rect(cx - w // 2, cy, cx + w // 2, cy + 2, P["cloud"])
            cv.rect(cx - w // 3, cy + 2, cx + w // 3, cy + 3, P["cloud_sh"])

@scene("ocean")
class Ocean(_Sky):
    has_ground = False
    """Open sea: sky, sun/moon with glints on the water, mountains, shimmering water."""
    def __init__(self, cfg, W, H, seed):
        self.W, self.H, self.cfg = W, H, cfg
        self.mountains = cfg.get("mountains", True)
        rng = np.random.default_rng(seed)
        self.R = rng.random((4, H, 220))
        self._init_sky(cfg, rng, W, H)

    def back(self, ctx):
        self.draw_sky(ctx)
        cv, P, HOR = ctx.cv, ctx.pal, self.hor
        if self.mountains:
            yy = np.arange(self.H)[:, None]; xs = self.xs
            fh = np.maximum(0, (4 + 3 * np.sin(xs / 21 + .5) + 2.5 * np.sin(xs / 9 + 2)) * np.clip(np.sin(xs / 55 + 1.2) * 1.6, 0, 1))
            nh = np.maximum(0, (3 + 2 * np.sin(xs / 14 + 3) + 1.5 * np.sin(xs / 6)) * np.clip(np.sin(xs / 40 - .5) * 1.8, 0, 1))
            cv.img[(yy >= HOR - fh[None, :]) & (yy < HOR)] = P["far"]
            cv.img[(yy >= HOR - nh[None, :]) & (yy < HOR)] = P["near"]

    def water(self, ctx):
        cv, t, P, HOR, W, H = ctx.cv, ctx.t, ctx.pal, self.hor, self.W, self.H
        d = (np.arange(HOR, H) - HOR) / (H - HOR)
        base = np.array([lerp(P["sea_top"], P["sea_bot"], math.floor(dv * 6) / 6) for dv in d])
        base[:3] = lerp(base[:3], P["sky"][4], np.array([.55, .35, .18])[:, None])
        layer = int(t * 2.6) % 4
        lights = [(bx, min(1, (HOR + 4 - by) / 18)) for b, bx, by in self._pos(t) if by < HOR + 2]
        for j in range(H - HOR):
            y = HOR + j; dv = d[j]
            L = 2 + int(dv * 14); shift = int(t * (2 + dv * 7) * (1 if j % 2 else -1))
            r = self.R[layer, y, ((self.xs + shift + 400) // L) % 220]
            thr = np.full(W, .89); gl = np.zeros(W)
            for lx, vis in lights:
                g = np.exp(-((self.xs - lx) / (7 + 12 * dv)) ** 2) * vis
                thr -= .45 * g; gl = np.maximum(gl, g)
            row = np.tile(base[j], (W, 1))
            row[r > thr - .13] = lerp(base[j], P["hi"], .4)
            hi = r > thr
            row[hi] = P["hi"]
            row[hi & (gl > .3)] = P["light"]
            cv.img[y] = row


def _rr(rng, lohi):
    return lohi[0] + (lohi[1] - lohi[0]) * rng.random()


def _hash(*a):
    h = 2166136261
    for v in a:
        h = ((h ^ (int(v) & 0xFFFFFFFF)) * 16777619) & 0xFFFFFFFF
    return (h % 10007) / 10007.0


def _pine(cv, cx, base, h, hw, col, shade, trunk=None):
    tiers, th = 4, (6 if trunk is not None else 0)
    top = base - th - h
    for r in range(h):
        tier = min(r * tiers // h, tiers - 1); fi = r * tiers / h - tier
        w = int(hw * (.35 + .65 * (tier + fi) / tiers) * (.7 + .3 * fi))
        cv.rect(cx - w, top + r, cx, top + r + 1, col); cv.rect(cx, top + r, cx + w + 1, top + r + 1, shade)
    if trunk is not None:
        cv.rect(cx - 1, base - th, cx + 1, base, trunk)


@scene("forest")
class Forest(_Sky):
    """Pine forest with 3 parallax tree layers, mist, grass ground + path. `scroll` (keyframes, px) pans the world."""
    LAYERS = [dict(par=.15, role="leaf_far", base=94, h=[22, 34], gap=[9, 16], hw=[6, 9]),
              dict(par=.4, role="leaf_mid", base=102, h=[34, 50], gap=[14, 24], hw=[9, 13]),
              dict(par=.8, role="leaf_near", base=111, h=[52, 78], gap=[28, 46], hw=[13, 18], trunk=True)]

    def __init__(self, cfg, W, H, seed):
        self.W, self.H, self.cfg = W, H, cfg
        cfg = {"horizon": 80, "bands": [14, 30, 46, 62], **cfg}
        rng = np.random.default_rng(seed + 1)
        self._init_sky(cfg, rng, W, H)
        self.walk_y = int(cfg.get("walk_y", 118)); self.gy = int(cfg.get("ground_y", 100))
        self.period = W * 3
        self.layers = []
        for L in cfg.get("layers", self.LAYERS):
            trees, x = [], 0.0
            while x < self.period:
                trees.append((x, int(_rr(rng, L["h"])), int(_rr(rng, L["hw"])))); x += _rr(rng, L["gap"])
            self.layers.append((L, trees))
        self.tufts = [(int(rng.integers(0, W)), int(rng.integers(self.gy + 2, H)), int(rng.integers(2, 4)), rng.random()) for _ in range(300)]
        self.fore = cfg.get("foreground", [])
        self.path = cfg.get("path", True)

    def back(self, ctx):
        cv, P, W, H, t = ctx.cv, ctx.pal, self.W, self.H, ctx.t
        sc = self.scroll(t)
        self.draw_sky(ctx)
        # distant ridge
        yy = np.arange(H)[:, None]
        ridge = 6 + 4 * np.sin((self.xs + sc * .05) / 30) + 3 * np.sin((self.xs + sc * .05) / 11 + 1)
        cv.img[(yy >= self.gy - 12 - ridge[None, :]) & (yy < self.gy)] = P["far"]
        for k, (L, trees) in enumerate(self.layers):
            col = P[L["role"]]; shade = col * .82
            off = sc * L["par"]
            for (x, h, hw) in trees:
                sx = int((x - off) % self.period) - 40
                if -hw <= sx < W + hw:
                    _pine(cv, sx, L["base"], h, hw, col, shade, P["trunk"] if L.get("trunk") else None)
            if k == 1:  # mist between mid and near layers
                for y in range(92, 106):
                    cv.img[y] = lerp(cv.img[y], P["sky"][4], .22 * (1 - abs(y - 99) / 8))
        # ground
        for y in range(self.gy, H):
            d = (y - self.gy) / (H - self.gy)
            cv.rect(0, y, W, y + 1, lerp(P["ground_hi"], P["ground"], math.floor(d ** .7 * 5) / 5))
        if self.path:
            for y in range(self.walk_y - 2, self.walk_y + 8):
                cv.rect(0, y, W, y + 1, lerp(P["ground"], P["trunk"], .32 + .02 * (y - self.walk_y)))
        for (x, y, w, r) in self.tufts:
            sx = int((x - sc) % W)
            cv.rect(sx, y, sx + w, y + 1, P["ground_hi"] if r > .5 else P["ground"] * .8)

    def overlay(self, ctx):
        cv, P, W, H = ctx.cv, ctx.pal, self.W, self.H
        sc = self.scroll(ctx.t)
        for f in self.fore:
            per = f.get("period", W * 2)
            sx = int((f["x"] - sc * f.get("par", 1.3)) % per) - 40
            w = f.get("w", 12)
            if -w <= sx < W:
                tr = P["trunk"] * .9
                cv.rect(sx, 0, sx + w, H, tr); cv.rect(sx, 0, sx + 2, H, tr * 1.35); cv.rect(sx + w - 3, 0, sx + w, H, tr * .65)
                for y in range(4, H, 9):
                    cv.rect(sx + 3 + (y * 7) % (w - 6), y, sx + 4 + (y * 7) % (w - 6), y + 4, tr * .7)
        self.draw_weather(ctx)


@scene("city_night")
class CityNight(_Sky):
    """Street + 3 parallax skyline layers with windows that light up with the palette's `lit`; optional rain overlay."""
    LAYERS = [dict(par=.1, role="bld_far", base=100, w=[14, 24], h=[38, 66], win=(1, 1, 4, 5)),
              dict(par=.3, role="bld_near", base=106, w=[22, 34], h=[52, 88], win=(2, 2, 6, 7)),
              dict(par=.6, role="bld_front", base=111, w=[30, 46], h=[42, 74], win=(3, 3, 8, 9))]

    def __init__(self, cfg, W, H, seed):
        self.W, self.H, self.cfg = W, H, cfg
        cfg = {"horizon": 70, "bands": [14, 28, 42, 56], "stars": 60, **cfg}
        rng = np.random.default_rng(seed + 2)
        self._init_sky(cfg, rng, W, H)
        self.gy = int(cfg.get("ground_y", 111)); self.walk_y = int(cfg.get("walk_y", 116))
        self.period = W * 3
        self.layers = []
        for li, L in enumerate(cfg.get("layers", self.LAYERS)):
            blds, x, i = [], 0.0, 0
            while x < self.period:
                w = int(_rr(rng, L["w"])); blds.append((x, w, int(_rr(rng, L["h"])), li * 1000 + i)); x += w + int(_rr(rng, [0, 3])); i += 1
            self.layers.append((L, blds))

    def back(self, ctx):
        cv, P, W, H, t = ctx.cv, ctx.pal, self.W, self.H, ctx.t
        sc = self.scroll(t); lit = float(P["lit"])
        self.draw_sky(ctx)
        for (L, blds) in self.layers:
            col, base = P[L["role"]], L["base"]; off = sc * L["par"]; ww, wh, sx_, sy_ = L["win"]
            for (x, w, h, bid) in blds:
                sx = int((x - off) % self.period) - 40
                if not (-w <= sx < W + 4): continue
                top = base - h
                cv.rect(sx, top, sx + w, base, col); cv.rect(sx + w - 2, top, sx + w, base, col * .85)
                r = _hash(bid, 5)
                if r < .3: cv.rect(sx + w // 2, top - 6, sx + w // 2 + 1, top, col * .8)
                elif r < .5: cv.rect(sx + 3, top - 3, sx + 3 + 6, top, col * .88)
                for gy_ in range(top + 4, base - 4, sy_):
                    for gx_ in range(sx + 3, sx + w - 4, sx_):
                        hs = _hash(bid, gx_ - sx, gy_ - top)
                        on = hs < lit
                        if hs > .94: on = on and (int(t / 2.5 + hs * 9) % 3 != 0)  # a few windows blink
                        cv.rect(gx_, gy_, gx_ + ww, gy_ + wh, P["window"] if on else col * .78)
        # sidewalk + street
        side = lerp(P["asphalt"], P["bld_far"], .32)
        cv.rect(0, self.gy, W, self.gy + 5, side); cv.rect(0, self.gy + 5, W, self.gy + 6, side * .7)
        cv.rect(0, self.gy + 6, W, H, P["asphalt"])
        dash = lerp(P["asphalt"], P["hi"], .4)
        for k in range(-1, 12):
            x = int((k * 28 - sc) % (W + 28)) - 14
            cv.rect(x, 126, x + 14, 127, dash)


def _col_h(xs, off, amp, l1, l2, ph):
    xw = xs + off
    return amp * (.55 + .3 * np.sin(xw / l1 + ph) + .15 * np.sin(xw / l2 + ph * 2))


@scene("desert")
class Desert(_Sky):
    """Dunes (2 parallax layers), distant mesas, cacti + rocks fixed in the world, rippled sand. `scroll` pans."""
    def __init__(self, cfg, W, H, seed):
        self.W, self.H, self.cfg = W, H, cfg
        cfg = {"horizon": 84, "bands": [16, 32, 48, 64], "stars": 50, "clouds": [], **cfg}
        rng = np.random.default_rng(seed + 3)
        self._init_sky(cfg, rng, W, H)
        self.gy = int(cfg.get("ground_y", 106)); self.walk_y = int(cfg.get("walk_y", 120)); self.period = W * 3
        self.props, x = [], 20.0
        while x < self.period:
            self.props.append((x, "cactus" if rng.random() < .6 else "rock", int(_rr(rng, [12, 26])), int(rng.integers(0, 3)))); x += _rr(rng, [40, 110])
        self.rip = [(int(rng.integers(0, W)), int(rng.integers(self.gy + 3, H)), int(rng.integers(3, 8))) for _ in range(160)]

    def _cactus(self, cv, x, base, h, arms, col):
        sh = col * .78
        cv.rect(x, base - h, x + 4, base, col); cv.rect(x + 3, base - h, x + 4, base, sh)
        if arms != 1:
            cv.rect(x - 5, base - h * .6, x, base - h * .6 + 2, col); cv.rect(x - 5, base - h * .6 - 6, x - 3, base - h * .6 + 2, col)
        if arms != 0:
            cv.rect(x + 4, base - h * .45, x + 9, base - h * .45 + 2, col); cv.rect(x + 7, base - h * .45 - 7, x + 9, base - h * .45 + 2, sh)

    def back(self, ctx):
        cv, P, W, H, t = ctx.cv, ctx.pal, self.W, self.H, ctx.t
        sc = self.scroll(t); xs = self.xs
        self.draw_sky(ctx)
        yy = np.arange(H)[:, None]
        mesa = np.where(np.sin((xs + sc * .05) / 50 + 1) > .35, 14 + 6 * np.sin((xs + sc * .05) / 13), 0)
        cv.img[(yy >= self.gy - 4 - mesa[None, :]) & (yy < self.gy) & (mesa[None, :] > 0)] = P["rock"] * .85
        for (amp, base, l1, l2, par, role) in ((16, self.gy - 2, 38, 13, .25, "sand_sh"), (14, self.gy + 4, 29, 9, .55, "sand")):
            h = _col_h(xs, sc * par, amp, l1, l2, 1.3 + par * 7); top = (base - h).astype(int)
            slope = np.gradient(h)
            col = np.where((slope > .18)[:, None], P["sand_sh"], P[role] if role != "sand_sh" else P["sand_sh"])
            for x in range(W):
                cv.img[top[x]:base + 1, x] = col[x]
                cv.img[top[x]:top[x] + 2, x] = P["sand_hi"] if slope[x] < -.12 else col[x]
        for y in range(self.gy + 5, H):
            cv.rect(0, y, W, y + 1, lerp(P["sand"], P["sand_sh"], math.floor((y - self.gy - 5) / (H - self.gy - 5) * 4) / 8))
        for (x, y, w) in self.rip:
            sx = int((x - sc) % W); cv.rect(sx, y, sx + w, y + 1, P["sand_hi"])
        for (x, kind, h, arms) in self.props:
            sx = int((x - sc) % self.period) - 40
            if -12 <= sx < W + 8:
                if kind == "cactus": self._cactus(cv, sx, self.walk_y - 2, h, arms, P["cactus"])
                else:
                    cv.rect(sx, self.walk_y - 5, sx + h // 2 + 4, self.walk_y - 1, P["rock"]); cv.rect(sx + 2, self.walk_y - 7, sx + h // 3 + 3, self.walk_y - 5, P["rock"] * 1.12)


@scene("space")
class Space(_Sky):
    """Deep space: banded dark sky, dithered nebulae, 3 parallax star layers, planets (bodies kind "planet", optional ring), shooting stars."""
    has_ground = False

    def __init__(self, cfg, W, H, seed):
        self.W, self.H, self.cfg = W, H, cfg
        cfg = {"horizon": 200, "stars": 0, "clouds": [], **cfg}
        rng = np.random.default_rng(seed + 4)
        self._init_sky(cfg, rng, W, H)
        self.layers = [(par, [(rng.random() * W * 2, int(rng.integers(0, H)), rng.random(), rng.random() * 6) for _ in range(n)])
                       for par, n in ((.05, 70), (.15, 45), (.4, 25))]
        self.neb = [(rng.random() * W, rng.random() * H * .8, 30 + rng.random() * 40, 14 + rng.random() * 22, i % 2) for i in range(cfg.get("nebulae", 4))]

    def back(self, ctx):
        cv, P, W, H, t = ctx.cv, ctx.pal, self.W, self.H, ctx.t
        sc = self.scroll(t); yy = np.arange(H)[:, None]
        idx = sum((yy >= np.full((1, W), b)).astype(int) for b in (22, 48, 78, 104))
        cv.img[:] = P["sky"][idx]
        for (cx, cy, rx, ry, k) in self.neb:
            col = P["nebula_a"] if k == 0 else P["nebula_b"]; cx = (cx - sc * .08) % (W + 2 * rx) - rx
            for y in range(int(cy - ry), int(cy + ry) + 1):
                for x in range(int(cx - rx), int(cx + rx) + 1):
                    d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2
                    if d < 1 and 0 <= x < W and 0 <= y < H and (d < .45 or (x + y) % 2 == 0):
                        cv.img[y, x] = lerp(cv.img[y, x], col, .42 * (1 - d))
        for par, st in self.layers:
            for (x, y, th, ph) in st:
                sx = int((x - sc * par) % (W * 2)) - W // 2
                if 0 <= sx < W:
                    b = .5 + .5 * math.sin(t * (1 + th * 2) + ph); c = lerp(P["hi"], hx("ffffff"), b)
                    cv.px(sx, y, c)
                    if par > .3 and th > .6: cv.px(sx + 1, y, c * .6); cv.px(sx - 1, y, c * .6); cv.px(sx, y - 1, c * .6); cv.px(sx, y + 1, c * .6)
        u = (t % 7.3) / .6
        if u < 1:
            for k in range(10):
                cv.px(int(W * .85 - (u * 90) + k * 1.2), int(10 + u * 40 - k * .6), lerp(hx("ffffff"), P["sky"][2], k / 10))
        self.draw_bodies(ctx)


def _items():
    def rug(cv, P, c, fy, ctx):
        x, w = c["x"], c.get("w", 70)
        for r in range(7):
            cv.rect(x + r, fy + 6 + r, x + w - r, fy + 7 + r, P["accent"] * (.8 if r % 2 else .95))
    def bed(cv, P, c, fy, ctx):
        x, w = c["x"], c.get("w", 52)
        cv.rect(x, fy - 12, x + w, fy + 3, P["furn"]); cv.rect(x, fy - 22, x + 4, fy + 3, P["furn"] * .85)
        cv.rect(x + 4, fy - 14, x + w - 2, fy - 4, P["accent"]); cv.rect(x + 4, fy - 14, x + 14, fy - 10, hx("f4ecd8") * float(P["lum"]))
        cv.rect(x + 18, fy - 12, x + w - 2, fy - 10, P["accent"] * 1.15)
    def desk(cv, P, c, fy, ctx):
        x, w = c["x"], c.get("w", 46)
        cv.rect(x, fy - 14, x + w, fy - 11, P["furn"] * 1.1); cv.rect(x + 2, fy - 11, x + 5, fy + 4, P["furn"]); cv.rect(x + w - 5, fy - 11, x + w - 2, fy + 4, P["furn"])
        cv.rect(x + 8, fy - 28, x + 26, fy - 14, hx("1a1a24")); sc_ = lerp(hx("3a4a6a"), hx("9ad0ff"), float(P["lit"]))
        cv.rect(x + 10, fy - 26, x + 24, fy - 16, sc_); cv.rect(x + 15, fy - 14, x + 19, fy - 11, hx("1a1a24"))
        if P["lit"] > .3: glow(cv, x + 17, fy - 21, 15, hx("9ad0ff"), .22 * float(P["lit"]))
    def shelf(cv, P, c, fy, ctx):
        x, w, y = c["x"], c.get("w", 40), c.get("y", 50)
        cv.rect(x, y, x + w, y + 2, P["furn"])
        for i in range(w // 4):
            cv.rect(x + 2 + i * 4, y - 6 - (i * 5) % 4, x + 4 + i * 4, y, [P["accent"], P["cactus"], P["nebula_b"], P["sand"]][i % 4])
    def plant(cv, P, c, fy, ctx):
        x = c["x"]; cv.rect(x, fy - 6, x + 8, fy + 3, P["accent"] * .9)
        for k, (dx, h) in enumerate(((0, 14), (3, 20), (6, 12), (-2, 9), (8, 9))): cv.rect(x + dx, fy - 6 - h, x + dx + 3, fy - 6, P["cactus"] * (.85 + .1 * k % 3))
    def lamp(cv, P, c, fy, ctx):
        x = c["x"]; I = float(P["lit"]); cv.rect(x, fy - 30, x + 2, fy + 3, P["furn"] * .8); cv.rect(x - 4, fy - 36, x + 6, fy - 30, lerp(P["furn"], hx("ffe0a0"), I))
        if I > .2: glow(cv, x + 1, fy - 28, 22, hx("ffd890"), .5 * I)
    def frame(cv, P, c, fy, ctx):
        x, y, w, h = c["x"], c.get("y", 30), c.get("w", 24), c.get("h", 18)
        cv.rect(x - 2, y - 2, x + w + 2, y + h + 2, P["furn"]); cv.rect(x, y, x + w, y + h, P["sky"][2]); cv.rect(x, y + h - 5, x + w, y + h, P["cactus"] * .8)
    return dict(rug=rug, bed=bed, desk=desk, shelf=shelf, plant=plant, lamp=lamp, frame=frame)


@scene("room")
class Room(_Sky):
    """Interior: striped wall, planked floor, a window onto the palette's sky (sun/moon/stars/clouds), furniture items. Lamps and
    screens glow with the palette's `lit`."""
    def __init__(self, cfg, W, H, seed):
        self.W, self.H, self.cfg = W, H, cfg
        cfg = {"horizon": 200, "bands": [14, 28, 44, 60], "stars": 60, **cfg}
        rng = np.random.default_rng(seed + 5)
        self._init_sky(cfg, rng, W, H)
        self.fy = int(cfg.get("floor_y", 100)); self.walk_y = self.fy + 14
        self.win = cfg.get("window", {"x": 150, "y": 20, "w": 62, "h": 54})
        self.items = cfg.get("items", [])
        self.ITEMS = _items()

    def back(self, ctx):
        cv, P, W, H = ctx.cv, ctx.pal, self.W, self.H
        self.draw_sky(ctx)
        w = self.win; x0, y0, x1, y1 = w["x"], w["y"], w["x"] + w["w"], w["y"] + w["h"]
        view = cv.img[y0:y1, x0:x1].copy()
        wall = P["wall"]
        for x in range(0, W, 12):
            cv.rect(x, 0, x + 6, self.fy, wall); cv.rect(x + 6, 0, x + 12, self.fy, wall * .94)
        cv.rect(0, self.fy - 4, W, self.fy, P["furn"] * 1.15)
        for y in range(self.fy, H):
            cv.rect(0, y, W, y + 1, P["floor"] * (1 - .12 * ((y - self.fy) // 7 % 2)))
        for x in range(0, W, 26): cv.rect(x, self.fy, x + 1, H, P["floor"] * .7)
        cv.img[y0:y1, x0:x1] = view
        cv.rect(x0 - 3, y0 - 3, x1 + 3, y0, P["furn"]); cv.rect(x0 - 3, y1, x1 + 3, y1 + 3, P["furn"])
        cv.rect(x0 - 3, y0, x0, y1, P["furn"]); cv.rect(x1, y0, x1 + 3, y1, P["furn"])
        cv.rect((x0 + x1) // 2 - 1, y0, (x0 + x1) // 2 + 1, y1, P["furn"]); cv.rect(x0, (y0 + y1) // 2 - 1, x1, (y0 + y1) // 2 + 1, P["furn"])
        for it in self.items:
            self.ITEMS[it["type"]](cv, P, it, self.fy if it["type"] not in ("shelf", "frame") else self.fy, ctx)

    def overlay(self, ctx):  # weather stays outside the window
        pass
