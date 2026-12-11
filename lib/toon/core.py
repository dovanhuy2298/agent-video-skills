"""toon.core: canvas 2D cut-out (PIL, supersample x2), nhân vật thú (mèo/chó/chuột), helper dùng chung."""
import math, os
from PIL import Image, ImageDraw, ImageFont

W, H, S, FPS = 720, 1280, 2, 30
HERE = os.path.dirname(os.path.abspath(__file__))
FONT = os.path.join(HERE, '..', 'pixel', 'fonts', 'BeVietnamPro-ExtraBold.ttf')
OUT = (62, 40, 40)
ORANGE, ORANGE_D, CREAM_C = (255, 160, 60), (225, 120, 30), (255, 247, 220)


def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def lerp(a, b, k): return a + (b - a) * k
def ease(k): k = clamp(k); return k * k * (3 - 2 * k)
def back(k):
    k = clamp(k); c = 1.9
    return 1 + (c + 1) * (k - 1) ** 3 + c * (k - 1) ** 2
def seg(t, a, b): return clamp((t - a) / (b - a)) if b > a else 1.0
def mixc(a, b, k): return tuple(int(lerp(x, y, clamp(k))) for x, y in zip(a, b))
def dk(col, k=0.72): return tuple(int(v * k) for v in col)
def hexc(h, default=(128, 128, 128)):
    if isinstance(h, (list, tuple)): return tuple(h)
    if not h: return default
    h = h.lstrip('#'); return tuple(int(h[i:i + 2], 16) for i in (0, 2, 4))


# ---------- canvas ----------
class Cv:
    def __init__(self, cam):
        self.img = Image.new('RGB', (W * S, H * S), (255, 233, 184))
        self.d = ImageDraw.Draw(self.img)
        self.cx, self.cy, self.z = cam
        self.tf = (0, 0, 1, 1, 0)
        self.stack = []

    def px(self, x, y): return ((x - self.cx) * self.z + W / 2) * S, ((y - self.cy) * self.z + H / 2) * S
    def wpt(self, u, v):
        ox, oy, sx, sy, r = self.tf
        a, b = u * sx, v * sy
        return ox + a * math.cos(r) - b * math.sin(r), oy + a * math.sin(r) + b * math.cos(r)
    def push(self, ox, oy, sx, sy, rot=0.0):
        self.stack.append(self.tf); self.tf = (ox, oy, sx, sy, rot)
    def sub(self, u, v, rot):
        self.stack.append(self.tf)
        x, y = self.wpt(u, v)
        self.tf = (x, y, self.tf[2], self.tf[3], self.tf[4] + rot)
    def pop(self): self.tf = self.stack.pop()

    def poly(self, pts, fill, ow=4, outline=OUT):
        P = [self.px(*self.wpt(u, v)) for u, v in pts]
        if fill is not None: self.d.polygon(P, fill=fill)
        if ow and outline:
            w = max(1, int(ow * self.z * abs(self.tf[2]) * S))
            self.d.line(P + [P[0]], fill=outline, width=w, joint='curve')
    def ell(self, u, v, rx, ry, fill, rot=0.0, ow=4, outline=OUT):
        pts = []
        for k in range(40):
            a = k / 40 * 2 * math.pi
            x, y = rx * math.cos(a), ry * math.sin(a)
            pts.append((u + x * math.cos(rot) - y * math.sin(rot), v + x * math.sin(rot) + y * math.cos(rot)))
        self.poly(pts, fill, ow, outline)
    def rrect(self, u0, v0, u1, v1, fill, ow=4, rad=10, outline=OUT):
        pts = []
        for cx_, cy_, a0 in ((u1 - rad, v0 + rad, -90), (u1 - rad, v1 - rad, 0), (u0 + rad, v1 - rad, 90), (u0 + rad, v0 + rad, 180)):
            for k in range(7):
                a = math.radians(a0 + k * 15)
                pts.append((cx_ + rad * math.cos(a), cy_ + rad * math.sin(a)))
        self.poly(pts, fill, ow, outline)
    def line(self, p, q, w, fill=OUT):
        a = self.px(*self.wpt(*p)); b = self.px(*self.wpt(*q))
        self.d.line([a, b], fill=fill, width=max(1, int(w * self.z * abs(self.tf[2]) * S)))
    def thick(self, pts, r, fill, ow=4):
        for u, v in pts: self.ell(u, v, r + ow * 0.6, r + ow * 0.6, OUT, ow=0)
        for u, v in pts: self.ell(u, v, r, r, fill, ow=0)
    def rect(self, x0, y0, x1, y1, fill, ow=0, rad=0):
        a = self.px(x0, y0); b = self.px(x1, y1)
        if rad: self.d.rounded_rectangle([a, b], radius=rad * self.z * S, fill=fill, outline=OUT if ow else None, width=int(ow * self.z * S))
        else: self.d.rectangle([a, b], fill=fill, outline=OUT if ow else None, width=int(ow * self.z * S))


def eye(c, u, v, look, blink, dizzy, t, r=24):
    ry = r * 1.15 * (1 - 0.92 * blink)
    c.ell(u, v, r, ry, (255, 255, 255), ow=3)
    if blink > 0.6: return
    if dizzy:
        for k in range(24):
            a = k / 24 * 5 * math.pi + t * 12
            rr = k / 24 * r * 0.8
            c.ell(u + rr * math.cos(a), v + rr * math.sin(a), 2.5, 2.5, OUT, ow=0)
    else:
        c.ell(u + look[0] * 8, v + look[1] * 8, r * 0.5, r * 0.62, (40, 30, 30), ow=0)
        c.ell(u + look[0] * 8 + 4, v + look[1] * 8 - 6, 4.5, 4.5, (255, 255, 255), ow=0)


def mouth(c, u, v, m, w=16):
    if m < 0.08:
        c.line((u - w, v), (u, v + 5), 3); c.line((u, v + 5), (u + w, v), 3)
    else:
        c.ell(u, v + 4 * m, w * (0.7 + 0.4 * m), 4 + 15 * m, (110, 30, 40), ow=3)
        if m > 0.3: c.ell(u, v + 4 + 12 * m, w * 0.5, 4 + 5 * m, (240, 110, 120), ow=0)


# ---------- characters ----------
def cat(c, x, y, s=1.15, sx=1.0, sy=1.0, rot=0.0, arm=0.0, look=(0, 0), m=0.0, blink=0.0, cream=0.0,
        dizzy=False, t=0.0, flip=1, hat=True, glass=True, tilt=0.0, arm_l=0.0, body=True):
    c.push(x, y, s * sx * flip, s * sy, rot)
    sw = math.sin(t * 4)
    if body:  # tail/legs/body/left arm
        c.thick([(55 + k * 14, -50 - k * 14 - 8 * math.sin(t * 5 + k * 0.7)) for k in range(7)], 12, ORANGE_D)
        # legs
        for u in (-34, 34): c.ell(u, -12, 26, 17, ORANGE)
        # body
        c.ell(0, -92, 68, 88, ORANGE)
        c.ell(0, -82, 42, 62, (255, 224, 170), ow=0)
        for k in range(3): c.line((-62 + k * 3, -130 + k * 22), (-44 + k * 3, -126 + k * 22), 5, ORANGE_D)
        # left arm (viewer's left)
        c.sub(-62, -130, arm_l)
        c.ell(-8, 28, 16, 38, ORANGE, rot=0.15); c.sub(-8, 62, 0); c.ell(0, 0, 16, 14, (255, 224, 170)); c.pop()
        c.pop()
    # head
    c.sub(0, -212, tilt + 0.04 * math.sin(t * 3))
    for sgn in (-1, 1):
        c.poly([(sgn * 82, -30), (sgn * 70, -92), (sgn * 28, -64)], ORANGE)
        c.poly([(sgn * 68, -40), (sgn * 62, -76), (sgn * 38, -58)], (255, 170, 170), ow=0)
    c.ell(0, 0, 96, 80, ORANGE)
    for k in (-1, 0, 1): c.line((k * 16, -78), (k * 12, -56), 5, ORANGE_D)
    eye(c, -36, -6, look, blink, dizzy, t); eye(c, 36, -6, look, blink, dizzy, t)
    c.ell(0, 30, 40, 27, (255, 240, 220), ow=0)
    c.poly([(-9, 14), (9, 14), (0, 25)], (240, 110, 130), ow=3)
    mouth(c, 0, 36, m)
    for sgn in (-1, 1):
        for k in (-8, 6): c.line((sgn * 48, 30 + k), (sgn * 100, 24 + k * 2), 3)
        c.ell(sgn * 62, 22, 14, 9, (255, 150, 150), ow=0)
    # cream: tiny dot (foreshadow) -> full mess
    dot = 0.18 + 0.82 * cream
    c.ell(-58, 40, 11 * dot ** 0.5 + 3, 8 * dot ** 0.5 + 2, CREAM_C, ow=2)
    if cream > 0.05:
        for (u, v, r) in [(-24, 52, 15), (30, 54, 18), (0, 62, 12), (58, 34, 13), (-70, 20, 10)]:
            c.ell(u, v, r * cream, r * cream * 0.8, CREAM_C, ow=2)
        c.ell(22, 44, 9 * cream, 9 * cream, (230, 40, 70), ow=2)  # cherry
    if hat:
        c.ell(0, -62, 74, 30, (150, 105, 60))
        c.ell(0, -42, 92, 12, (120, 80, 45))
        c.poly([(-26, -84), (-6, -96), (6, -96), (26, -84), (14, -70), (-14, -70)], (150, 105, 60), ow=3)
        c.ell(0, -92, 10, 8, (120, 80, 45), ow=3)
    c.pop()
    if body:  # right arm
        c.sub(62, -130, arm)
        c.ell(8, 32, 16, 40, ORANGE, rot=-0.15)
        c.sub(10, 70, 0)
        if glass:
            c.line((0, 0), (22, -34), 7, (120, 80, 45))
            c.ell(30, -62, 30, 30, (200, 240, 255), ow=6, outline=(160, 110, 50))
            c.line((18, -72), (28, -84), 3, (255, 255, 255))
        c.ell(0, 0, 16, 14, ORANGE)
        c.pop(); c.pop()
    c.pop()

def dog(c, x, y, s=1.15, sx=1.0, sy=1.0, rot=0.0, m=0.0, blink=0.0, t=0.0, sweat=True):
    c.push(x, y, s * sx, s * sy, rot)
    c.thick([(60 + k * 12, -60 - k * 10 + 14 * math.sin(t * 14 + k)) for k in range(5)], 11, (215, 160, 100))
    for u in (-32, 32): c.ell(u, -12, 27, 17, (215, 160, 100))
    c.ell(0, -88, 66, 86, (225, 175, 110))
    c.ell(0, -78, 40, 60, (250, 230, 195), ow=0)
    for sgn in (-1, 1):
        c.ell(sgn * 66, -120, 14, 40, (225, 175, 110), rot=sgn * 0.1)
        c.ell(sgn * 64, -62, 14, 14, (250, 230, 195))
    c.sub(0, -204, 0.05 * math.sin(t * 3) + (0.12 * math.sin(t * 18) if m > 0.2 else 0))
    c.ell(-84, 6, 26, 56, (140, 85, 50), rot=0.25); c.ell(84, 6, 26, 56, (140, 85, 50), rot=-0.25)
    c.ell(0, 0, 88, 74, (225, 175, 110))
    c.ell(-44, -20, 26, 22, (140, 85, 50), ow=0)  # patch
    eye(c, -34, -12, (0, 0.3), blink, False, t, 22); eye(c, 34, -12, (0, 0.3), blink, False, t, 22)
    c.ell(0, 28, 50, 36, (250, 230, 195))
    c.ell(0, 12, 17, 12, (40, 30, 30), ow=0)
    mouth(c, 0, 42, m, 22)
    # foam / toothpaste
    for (u, v, r) in [(-34, 52, 14), (-14, 64, 17), (14, 62, 15), (36, 54, 13), (0, 72, 12), (-48, 40, 10), (48, 42, 10)]:
        c.ell(u, v + 2 * math.sin(t * 6 + u), r, r, (255, 255, 255), ow=2)
    c.ell(0, 52, 9, 11, (255, 255, 255), ow=0)
    c.pop()
    if sweat:
        c.ell(70, -250, 9, 14, (150, 215, 255), ow=2)
    c.pop()


def mouse(c, x, y, s=1.15, sx=1.0, sy=1.0, rot=0.0, m=0.0, blink=0.0, t=0.0):
    c.push(x, y, s * sx, s * sy, rot)
    c.thick([(-50 - k * 7, -30 + 10 * math.sin(t * 3 + k * 0.4) - k * 2) for k in range(14)], 5, (240, 160, 170), 3)
    for u in (-26, 26): c.ell(u, -10, 22, 14, (170, 170, 185))
    c.ell(0, -72, 50, 66, (170, 170, 185))
    bel = 1 + 0.04 * math.sin(t * 9)
    c.ell(0, -55, 56 * bel, 56 * bel, (255, 200, 205))  # bụng phình
    for (u, v) in [(-14, -76), (16, -48), (-6, -30)]: c.ell(u, v, 4, 4, (235, 150, 160), ow=0)
    c.sub(0, -168, 0.04 * math.sin(t * 3))
    for sgn in (-1, 1):
        c.ell(sgn * 50, -44, 36, 36, (170, 170, 185)); c.ell(sgn * 50, -44, 23, 23, (255, 190, 200), ow=0)
    c.ell(0, 0, 62, 54, (170, 170, 185))
    eye(c, -24, -8, (0, 0.2), blink, False, t, 17); eye(c, 24, -8, (0, 0.2), blink, False, t, 17)
    c.ell(0, 18, 26, 18, (205, 205, 215), ow=0)
    c.ell(0, 10, 8, 6, (240, 130, 150), ow=2)
    mouth(c, 0, 28, m, 12)
    c.poly([(-8, 28), (-3, 44), (3, 44), (8, 28)], (255, 255, 255), ow=0) if m < 0.08 else None
    for sgn in (-1, 1):
        for k in (-6, 6): c.line((sgn * 24, 18 + k), (sgn * 82, 10 + k * 2), 2.5)
    for (u, v) in [(-30, 30), (22, 36), (34, 26)]: c.ell(u, v, 6, 5, (255, 215, 80), ow=1.5)  # vụn phô mai
    c.pop()
    c.pop()


def stars(c, x, y, t, n=5, r=70):
    for k in range(n):
        a = t * 5 + k / n * 2 * math.pi
        u, v = x + r * math.cos(a), y + r * 0.35 * math.sin(a)
        c.push(u, v, 1, 1, t * 3)
        c.poly([(0, -14), (4, -4), (14, -4), (6, 3), (9, 14), (0, 8), (-9, 14), (-6, 3), (-14, -4), (-4, -4)], (255, 220, 60), ow=2)
        c.pop()




FONTS = {}
def font(sz):
    sz = int(sz)
    if sz not in FONTS: FONTS[sz] = ImageFont.truetype(FONT, sz)
    return FONTS[sz]


def wrap(text, f, maxw, d):
    words, lines, cur = text.split(), [], ''
    for w in words:
        trial = (cur + ' ' + w).strip()
        if d.textlength(trial, font=f) <= maxw: cur = trial
        else: lines.append(cur); cur = w
    lines.append(cur)
    return lines


def txt(c, s, x, y, size, col, anchor='c', stroke=0):
    """Vẽ chữ tại toạ độ thế giới (đã qua camera), size theo đơn vị logic 720 rộng."""
    f = font(size * c.z * S); px, py = c.px(x, y); w = c.d.textlength(s, font=f)
    if anchor == 'c': px -= w / 2
    elif anchor == 'r': px -= w
    c.d.text((px, py), s, font=f, fill=col, stroke_width=int(stroke * S), stroke_fill=OUT)
    return w / S / c.z


def heart(c, x, y, s=1.0, col=(255, 105, 140), rot=0.0):
    c.push(x, y, s, s, rot)
    c.ell(-9, -6, 10, 10, col, ow=0); c.ell(9, -6, 10, 10, col, ow=0)
    c.poly([(-18, -2), (18, -2), (0, 22)], col, ow=0)
    c.pop()
