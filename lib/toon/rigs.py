"""toon.rigs: nhân vật dáng búp bê con thoi (peg) cấu hình bằng `look`, cộng nhân vật thú (mèo/chó/chuột).
Toạ độ gốc ở CHÂN nhân vật, y âm hướng lên. Mood: happy shock panic jaw deadpan neutral sad angry."""
import math
from .core import *

SKIN_TONES = {'light': ((250, 214, 182), (222, 170, 138)), 'tan': ((236, 190, 150), (206, 150, 112)), 'dark': ((176, 124, 92), (146, 98, 70))}
MOODS = ('happy', 'shock', 'panic', 'jaw', 'deadpan', 'neutral', 'sad', 'angry')
MOOD_ALIAS = {'dreamy': 'happy', 'dead': 'deadpan', 'smile': 'happy', 'scared': 'panic', 'surprised': 'shock', 'mad': 'angry'}

PRESETS = {
    'ti':     dict(outfit='hoodie', color=(130, 110, 210), hair='spiky', hair_color=(40, 34, 54)),
    'thay':   dict(outfit='blazer', color=(62, 74, 110), hair='short', hair_color=(176, 178, 190), glasses=True),
    'crush':  dict(outfit='dress', color=(250, 250, 255), accent=(70, 110, 190), hair='long', hair_color=(84, 54, 50)),
    'me':     dict(outfit='dress', color=(236, 150, 160), accent=(120, 90, 140), hair='bun', hair_color=(60, 40, 40)),
    'boss':   dict(outfit='blazer', color=(60, 60, 70), hair='short', hair_color=(30, 30, 36), tie=(200, 60, 70)),
    'kid':    dict(outfit='shirt', color=(250, 190, 70), hair='cap', hair_color=(60, 120, 200)),
    'friend': dict(outfit='shirt', color=(110, 190, 150), hair='short', hair_color=(90, 60, 40)),
}


def quad(p0, p1, p2, n=12):
    return [((1 - k) ** 2 * p0[0] + 2 * (1 - k) * k * p1[0] + k * k * p2[0],
             (1 - k) ** 2 * p0[1] + 2 * (1 - k) * k * p1[1] + k * k * p2[1]) for k in [i / n for i in range(n + 1)]]


def brow(c, x0, y0, x1, y1, bend, th, col=(40, 30, 40)):
    mid = ((x0 + x1) / 2, (y0 + y1) / 2 + bend)
    pts = quad((x0, y0), mid, (x1, y1), 10); top, bot = [], []
    for i, (px_, py_) in enumerate(pts):
        k = i / (len(pts) - 1); w = th * (0.45 + 0.55 * math.sin(math.pi * (0.15 + 0.85 * k)))
        top.append((px_, py_ - w / 2)); bot.append((px_, py_ + w / 2))
    c.poly(top + bot[::-1], col, 0)


def teardrop(c, x, y, s=1.0):
    c.push(x, y, s, s, 0)
    c.poly([(0, -22), (9, -4), (10, 6), (0, 14), (-10, 6), (-9, -4)], (150, 215, 255), 2.5)
    c.ell(-3, 3, 3, 5, (255, 255, 255), ow=0)
    c.pop()


def sil(wb=150, wc=128, wn=84, h=215):
    r = quad((wb / 2, -2), (wc / 2 + 10, -h * 0.30), (wc / 2, -h * 0.60), 8) + quad((wc / 2, -h * 0.60), (wc / 2 - 6, -h * 0.80), (wn / 2, -h), 6)
    return [(-x, y) for x, y in r[::-1]] + r


def paint(c, pts, base, k=0.7, ow=3, sh=(-6, -5)):
    c.poly(pts, dk(base, k), ow, dk(base, 0.5))
    c.poly([(x * 0.9 + sh[0], y + sh[1]) for x, y in pts], base, 0)
    return pts


def head(c, y, r, skin, skins):
    c.ell(0, y, r, r * 0.97, skins, ow=3, outline=dk(skins, 0.55))
    c.ell(-6, y - 5, r * 0.9, r * 0.9, skin, ow=0)
    for sg in (-1, 1): c.ell(sg * r * 0.62, y + r * 0.28, r * 0.17, r * 0.1, (250, 150, 150), ow=0)


def face(c, y, mood, t, m=0.0, gap=24, glasses=False, skins=(222, 170, 138)):
    blink = (t * 0.9) % 3.4 < 0.09
    INK = (50, 36, 44)
    if mood in ('shock', 'panic', 'jaw'):
        for sg in (-1, 1):
            c.ell(sg * gap, y, 13, 14, (255, 255, 255), ow=2.5, outline=dk(skins, 0.5))
            c.ell(sg * gap, y + 1, 4.5, 4.5, (30, 22, 30), ow=0)
        bw = (-26, -22) if mood == 'shock' else (-24, -16)
    elif mood == 'happy':
        for sg in (-1, 1):
            pts = quad((sg * gap - 11, y + 3), (sg * gap, y - 12), (sg * gap + 11, y + 3), 8)
            for a, b in zip(pts, pts[1:]): c.line(a, b, 4, INK)
        bw = (-17, -19)
    else:
        for sg in (-1, 1):
            if blink: c.line((sg * gap - 8, y), (sg * gap + 8, y), 4, INK)
            else:
                c.ell(sg * gap, y, 6.5, 7.5, (36, 26, 34), ow=0); c.ell(sg * gap + 2, y - 2, 2, 2, (255, 255, 255), ow=0)
        bw = (-17, -17) if mood not in ('deadpan',) else (-14, -14)
        if mood == 'sad': bw = (-22, -14)
        if mood == 'angry': bw = (-12, -22)
    if glasses:
        for sg in (-1, 1): c.ell(sg * gap, y, 19, 19, None, ow=3, outline=(70, 70, 84))
        c.line((-gap + 19, y), (gap - 19, y), 3, (70, 70, 84))
    for sg in (-1, 1):
        inner, outer = (bw[0], bw[1]) if mood != 'panic' else (-30, -16)
        brow(c, sg * (gap - 14), y + inner, sg * (gap + 16), y + outer, 0, 5, (60, 44, 50))
    my = y + 32
    MC, ML = (110, 28, 46), (80, 40, 50)
    if mood == 'shock': c.ell(0, my, 8, 11, MC, ow=2.5)
    elif mood == 'jaw': c.ell(0, my + 3, 13, 17, MC, ow=2.5)
    elif mood == 'panic':
        pts = [(-16 + k * 8, my + (5 if k % 2 else -3)) for k in range(5)]
        for a, b in zip(pts, pts[1:]): c.line(a, b, 3.5, ML)
    elif mood == 'happy' or m > 0.15: c.ell(0, my, 11, 6 + 9 * m, MC, ow=2.5)
    elif mood == 'deadpan': c.line((-10, my), (10, my), 3.5, ML)
    elif mood in ('sad', 'angry'):
        pts = quad((-11, my + 4), (0, my - 5), (11, my + 4), 8)
        for a, b in zip(pts, pts[1:]): c.line(a, b, 3.5, ML)
    else:
        pts = quad((-11, my - 3), (0, my + 7), (11, my - 3), 8)
        for a, b in zip(pts, pts[1:]): c.line(a, b, 3.5, ML)
    if mood in ('panic', 'jaw', 'sad'): teardrop(c, 62, y - 30 + 10 * math.sin(t * 6), 0.8)


def _hair(c, kind, col, t):
    ol = dk(col, 0.5); hl = mixc(col, (255, 255, 255), 0.25)
    if kind == 'bald': return
    if kind == 'long':
        c.poly([(-70, -258), (-72, -304), (-44, -334), (0, -342), (44, -332), (72, -302), (70, -258), (58, -288), (30, -298), (0, -276), (-30, -298), (-58, -288)], col, 3.5, ol)
        c.poly(quad((-54, -318), (-6, -336), (46, -320), 8) + quad((42, -314), (-8, -324), (-50, -306), 8), hl, 0)
    elif kind == 'spiky':
        c.poly([(-72, -262), (-74, -306), (-46, -336), (0, -344), (46, -334), (74, -304), (72, -262), (60, -296), (40, -278), (30, -304), (10, -282), (-6, -306), (-24, -280), (-40, -304), (-56, -284)], col, 3.5, ol)
        c.poly(quad((-52, -318), (-6, -338), (44, -320), 8) + quad((40, -314), (-8, -326), (-48, -308), 8), hl, 0)
        tuft = 6 * math.sin(t * 2.7)
        c.poly([(-8, -340), (-18 + tuft, -372), (4 + tuft, -356), (12 + tuft, -380), (22, -340)], col, 3, ol)
    elif kind == 'bun':
        c.ell(0, -352, 26, 24, col, ow=3, outline=ol)
        c.poly([(-72, -256), (-76, -304), (-44, -336), (4, -344), (50, -332), (76, -300), (72, -256), (62, -290), (30, -306), (-20, -300), (-56, -280)], col, 3.5, ol)
    elif kind == 'cap':
        c.poly(quad((-76, -290), (0, -370), (76, -290), 12) + [(76, -290), (-76, -290)], col, 3.5, ol)
        c.poly([(40, -292), (110, -280), (104, -270), (40, -274)], dk(col, 0.8), 3, ol)
    else:  # short
        c.poly([(-72, -256), (-76, -304), (-44, -336), (4, -344), (50, -332), (76, -300), (72, -256), (62, -290), (30, -306), (-20, -300), (-56, -280)], col, 3.5, ol)
        c.poly(quad((-58, -318), (-6, -338), (46, -322), 8) + quad((42, -316), (-8, -326), (-54, -306), 8), hl, 0)


def peg(c, x, y, s=1.0, look='ti', mood='neutral', t=0.0, m=0.0, shake=0.0, tilt=0.0, nod=0.0, flip=1):
    """Một nhân vật búp bê. `look` là tên preset hoặc dict (xem PRESETS)."""
    L = dict(PRESETS['ti'])
    if isinstance(look, str): L.update(PRESETS.get(look, {}))
    else:
        if look.get('preset'): L.update(PRESETS.get(look['preset'], {}))
        L.update({k: v for k, v in look.items() if k != 'preset'})
    mood = MOOD_ALIAS.get(mood, mood)
    skin, skins = SKIN_TONES.get(L.get('skin', 'light'), SKIN_TONES['light'])
    col = hexc(L['color']); hair = hexc(L['hair_color']); outfit = L['outfit']
    c.push(x + shake * math.sin(t * 60) * 5, y, s * flip, s * (1 + 0.012 * math.sin(t * 2.4)), tilt)
    c.ell(0, 6, 86, 13, (210, 190, 200), ow=0)
    if outfit == 'dress' and L.get('hair') == 'long': c.ell(0, -250, 84, 100, hair, ow=3, outline=dk(hair, 0.5))
    wb = 156 if outfit == 'blazer' else 150
    body = sil(wb, 126, 82, 212); paint(c, body, col, 0.76)
    if outfit == 'hoodie':
        HS, HL = dk(col, 0.82), mixc(col, (255, 255, 255), 0.25)
        c.poly(quad((-44, -150), (0, -138), (44, -150), 8) + quad((44, -150), (50, -100), (0, -96), 6) + quad((0, -96), (-50, -100), (-44, -150), 6), HS, 3, dk(HS, 0.6))
        c.ell(0, -214, 72, 26, HS, ow=3, outline=dk(HS, 0.6))
        c.poly(quad((-60, -212), (0, -184), (60, -212), 10) + [(40, -222), (-40, -222)], HL, 3, dk(HL, 0.55))
        for sg in (-1, 1): c.line((sg * 20, -194), (sg * 24, -150), 4, (240, 240, 250)); c.ell(sg * 24, -146, 5, 5, (240, 240, 250), ow=2)
    elif outfit == 'blazer':
        c.poly([(-30, -212), (30, -212), (0, -90)], (246, 248, 252), 3, (150, 160, 180))
        c.poly([(-30, -212), (-62, -176), (-20, -76), (-6, -130)], mixc(col, (255, 255, 255), 0.2), 3, dk(col, 0.5)); c.poly([(30, -212), (62, -176), (20, -76), (6, -130)], dk(col, 0.85), 3, dk(col, 0.5))
        tie = hexc(L.get('tie', (200, 56, 70)))
        c.poly([(-9, -206), (9, -206), (14, -100), (0, -86), (-14, -100)], tie, 3, dk(tie, 0.6))
        for k in range(2): c.ell(28, -90 + k * 26, 4, 4, (240, 220, 120), ow=0)
    elif outfit == 'dress':
        acc = hexc(L.get('accent', (70, 110, 190)))
        lower = [p for p in body if p[1] > -78]
        c.poly(lower + [(lower[-1][0], -78), (lower[0][0], -78)], acc, 3, dk(acc, 0.55))
        for k in range(-3, 4): c.line((k * 18, -78), (k * 24, -4), 3, dk(acc, 0.8))
        c.poly([(-24, -212), (24, -212), (0, -176)], (210, 70, 90), 3, (140, 40, 60))
    else:  # shirt
        c.line((-26, -210), (0, -190), 3, dk(col, 0.55)); c.line((26, -210), (0, -190), 3, dk(col, 0.55))
        c.ell(0, -140, 12, 12, mixc(col, (255, 255, 255), 0.5), ow=0)
    for sg in (-1, 1):
        c.ell(sg * 76, -118, 17, 27, col, rot=sg * 0.12, ow=3, outline=dk(col, 0.5))
        c.ell(sg * 78, -92, 12, 12, skin, ow=3, outline=dk(skins, 0.55))
    c.sub(0, 0, nod)
    head(c, -268, 70, skin, skins)
    _hair(c, L.get('hair', 'short'), hair, t)
    face(c, -262, mood, t, m, glasses=bool(L.get('glasses')), skins=skins)
    c.pop(); c.pop()


# ---- thú (dùng lại từ core): cat/dog/mouse -> hàm thống nhất
def animal(c, kind, x, y, s=1.0, mood='neutral', t=0.0, m=0.0, shake=0.0, flip=1, tilt=0.0):
    dizzy = mood in ('panic', 'shock')
    if kind == 'cat': cat(c, x + shake * math.sin(t * 60) * 5, y, s, m=m, t=t, flip=flip, dizzy=False, tilt=tilt, look=(0, 0), blink=0.0)
    elif kind == 'dog': dog(c, x + shake * math.sin(t * 60) * 5, y, s, m=m, t=t, sweat=dizzy)
    elif kind == 'mouse': mouse(c, x + shake * math.sin(t * 60) * 5, y, s, m=m, t=t)
