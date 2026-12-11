"""toon.widgets: các lớp vẽ trên sân khấu (điện thoại chat, bong bóng thoại, thẻ, danh sách, chữ, trái tim bay...).
Thời gian trong spec dùng ký hiệu `dòng.phần` (vd 2.35 = dòng 2, được 35%). ctx.tm(x) đổi ra giây."""
import math
from .core import *

BLUE, GREY, PINK, INK = (70, 130, 255), (232, 234, 240), (255, 105, 140), OUT
PX0, PY0, PX1, PY1 = 120, 150, 600, 790


def col_(v, d): return hexc(v, d)


def avatar(c, x, y, r, kind='person', col=(255, 200, 120)):
    c.ell(x, y, r, r, col, ow=3)
    SK = (255, 218, 180)
    if kind == 'thay':
        c.ell(x, y - r * 0.35, r * 0.9, r * 0.55, (200, 200, 205), ow=0); c.ell(x, y + r * 0.1, r * 0.8, r * 0.7, SK, ow=0)
        for sg in (-1, 1): c.ell(x + sg * r * 0.33, y + r * 0.05, r * 0.28, r * 0.24, (255, 255, 255), ow=2)
        c.line((x - r * 0.1, y + r * 0.05), (x + r * 0.1, y + r * 0.05), 2)
    elif kind == 'group':
        for dx in (-0.4, 0.4): c.ell(x + dx * r, y + r * 0.1, r * 0.4, r * 0.4, SK, ow=0)
        c.ell(x, y + r * 0.25, r * 0.45, r * 0.45, (250, 190, 150), ow=0)
    else:
        c.ell(x, y + r * 0.1, r * 0.78, r * 0.72, SK, ow=0); c.ell(x, y - r * 0.3, r * 0.82, r * 0.42, (60, 45, 60), ow=0)
        for sg in (-1, 1): c.ell(x + sg * r * 0.3, y + r * 0.1, r * 0.1, r * 0.12, OUT, ow=0)
        if kind == 'crush': heart(c, x + r * 0.7, y + r * 0.7, 0.55)


def appear(x_ctx, at, dur=0.22): return back(seg(x_ctx.t, x_ctx.tm(at), x_ctx.tm(at) + dur))


# ------------------------------------------------------------------ widgets
def w_text(c, x, p):
    """text: {text,x,y,size,color,stroke,anchor,at,anim}"""
    k = appear(x, p.get('at', 0)) if p.get('anim', 'pop') == 'pop' else 1.0
    if k < 0.02: return
    size = p.get('size', 40) * (k if p.get('anim', 'pop') == 'pop' else 1)
    txt(c, p['text'], p.get('x', 360), p.get('y', 640), size, col_(p.get('color'), (255, 255, 255)), p.get('anchor', 'c'), p.get('stroke', 0))


def w_stamp(c, x, p):
    """stamp: chữ to có viền, nảy vào (hiệu ứng nhấn)."""
    p = dict(p); p.setdefault('size', 60); p.setdefault('stroke', 7); p.setdefault('color', (255, 60, 70)); w_text(c, x, p)


def w_card(c, x, p):
    """card: {box:[x0,y0,x1,y1], fill, ow, rad, lines:[{text,size,color}], at, anim}"""
    k = appear(x, p.get('at', 0)); 
    if k < 0.02: return
    x0, y0, x1, y1 = p['box']; cx, cy = (x0 + x1) / 2, (y0 + y1) / 2
    c.push(cx, cy, k, k, 0)
    c.rrect(-(x1 - x0) / 2, -(y1 - y0) / 2, (x1 - x0) / 2, (y1 - y0) / 2, col_(p.get('fill'), (255, 255, 255)), p.get('ow', 3), p.get('rad', 22), outline=col_(p.get('outline'), OUT))
    c.pop()
    if k > 0.9:
        lines = p.get('lines', []); n = len(lines); gap = p.get('gap', 50)
        for i, ln in enumerate(lines):
            txt(c, ln['text'], cx, cy - (n - 1) * gap / 2 + i * gap - ln.get('size', 28) * 0.62, ln.get('size', 28), col_(ln.get('color'), INK), 'c')


def w_bubble(c, x, p):
    """bubble: bong bóng thoại {text,x,y,w,h,tail:[tx,ty],size,at,fill}. (x,y) là tâm."""
    k = appear(x, p.get('at', 0), 0.28)
    if k < 0.02: return
    cx, cy, w, h = p.get('x', 360), p.get('y', 300), p.get('w', 380), p.get('h', 110)
    tx, ty = p.get('tail', [cx + w * 0.2, cy + h / 2 + 90])
    c.push(cx, cy, k, k, 0)
    c.rrect(-w / 2, -h / 2, w / 2, h / 2, col_(p.get('fill'), (255, 255, 255)), 5, 32)
    bx = max(-w / 2 + 40, min(w / 2 - 80, tx - cx))
    c.poly([(bx - 26, h / 2 - 2), (bx + 26, h / 2 - 2), (tx - cx, ty - cy)], col_(p.get('fill'), (255, 255, 255)), 5)
    c.rrect(bx - 28, h / 2 - 8, bx + 28, h / 2 + 2, col_(p.get('fill'), (255, 255, 255)), 0, 2)
    c.pop()
    if k > 0.92:
        f = font(p.get('size', 34) * S); lines = wrap(p['text'], f, (w - 50) * S, c.d); lh = p.get('size', 34) * 1.2
        for i, ln in enumerate(lines): txt(c, ln, cx, cy - len(lines) * lh / 2 + i * lh - 2, p.get('size', 34), col_(p.get('color'), INK), 'c')


def w_ring(c, x, p):
    """ring: viền nhấp nháy khoanh một chỗ {box:[x0,y0,x1,y1] | x,y,rx,ry, color, rad, at}"""
    if x.t < x.tm(p.get('at', 0)): return
    pulse = 0.5 + 0.5 * math.sin(x.t * 14); col = col_(p.get('color'), (255, 50, 60))
    if 'box' in p:
        x0, y0, x1, y1 = p['box']; g = 4 * pulse
        c.rrect(x0 - g, y0 - g, x1 + g, y1 + g, None, 5, p.get('rad', 24), outline=col)
    else:
        c.ell(p['x'], p['y'], p.get('rx', 100) + 6 * pulse, p.get('ry', 40) + 4 * pulse, None, ow=6, outline=col)


def w_hearts(c, x, p):
    """hearts: trái tim bay lên {n, base_y, at, color, spread}"""
    t0 = x.tm(p.get('at', 0)); n = p.get('n', 10)
    if x.t < t0: return
    for i in range(n):
        a = ((x.t - t0) * 0.55 + i / n) % 1.0
        xx = p.get('x0', 150) + (i * 97) % p.get('spread', 440) + 18 * math.sin(x.t * 3 + i)
        heart(c, xx, p.get('base_y', 760) - a * 520, 0.5 + 0.4 * ((i * 7) % 5) / 5, col_(p.get('color'), PINK))


def w_counter(c, x, p):
    """counter: số đếm tăng {x,y,from,to,at,until(line.frac),size,color,prefix,suffix,icon}"""
    a, b = x.tm(p.get('at', 0)), x.tm(p.get('until', p.get('at', 0) + 1))
    v = int(lerp(p.get('from', 0), p['to'], ease(seg(x.t, a, b))))
    s = f"{p.get('prefix', '')}{v}{p.get('suffix', '')}"
    if p.get('icon') == 'heart': heart(c, p['x'] - 36, p['y'] + 17, 0.6)
    txt(c, s, p['x'], p['y'], p.get('size', 28), col_(p.get('color'), INK), p.get('anchor', 'c'), p.get('stroke', 0))


def w_rows(c, x, p):
    """rows: bảng danh sách {box, title, items:[{name,avatar,col,tag:{text,color},icon,at,hot}], row_h}"""
    x0, y0, x1, y1 = p.get('box', [PX0 + 14, PY0 + 150, PX1 - 14, PY1 - 14])
    if x.t < x.tm(p.get('at', 0)): return
    c.rrect(x0, y0, x1, y1, (255, 255, 255), 3, 30)
    cx = (x0 + x1) / 2
    if p.get('title'): txt(c, p['title'], cx, y0 + 16, 28, INK, 'c')
    rh = p.get('row_h', 64)
    for i, it in enumerate(p['items']):
        k = back(seg(x.t, x.tm(it.get('at', 0)), x.tm(it.get('at', 0)) + 0.2))
        if x.t < x.tm(it.get('at', 0)): continue
        yy = y0 + 78 + i * rh; hot = it.get('hot')
        c.push(cx, yy, k, k, 0)
        c.rrect(-210, -28, 210, 28, col_(it.get('fill'), (255, 240, 245) if hot else (246, 247, 251)), 3 if hot else 0, 20)
        c.pop()
        kind = it.get('avatar', 'person'); avatar(c, cx - 170, yy, 24, kind, col_(it.get('col'), (255, 200, 120)))
        txt(c, it['name'], cx - 130, yy - 17, 28, INK, 'l')
        heart(c, cx + 160, yy, 0.8)
        tg = it.get('tag')
        if tg: txt(c, tg['text'], cx + tg.get('dx', 80), yy - 12 + tg.get('dy', 0), 20, col_(tg.get('color'), (255, 90, 120)), 'r')
        if it.get('ring') and x.t >= x.tm(it['ring']):
            g = 0.5 + 0.5 * math.sin(x.t * 16)
            c.push(cx, yy, 1, 1, 0); c.rrect(-216 - 4 * g, -38 - 4 * g, 216 + 4 * g, 38 + 4 * g, None, 5, 24, outline=(255, 60, 70)); c.pop()


def w_phone(c, x, p):
    """phone: giao diện chat {title,sub,avatar,col,messages:[{text,side,name,at,size}],
    typing:{text,at,until}, dots:{at,until}, seen:{at,until,n}, theme}"""
    theme = col_(p.get('theme'), BLUE)
    c.rrect(PX0, PY0, PX1, PY1, (35, 35, 48), 4, 46)
    c.rrect(PX0 + 14, PY0 + 14, PX1 - 14, PY1 - 14, (246, 247, 251), 0, 34)
    c.rrect(PX0 + 14, PY0 + 14, PX1 - 14, PY0 + 112, theme, 0, 34); c.rect(PX0 + 14, PY0 + 60, PX1 - 14, PY0 + 112, theme, 0)
    c.rrect(300, PY0 + 18, 420, PY0 + 34, (35, 35, 48), 0, 8)
    avatar(c, PX0 + 70, PY0 + 74, 24, p.get('avatar', 'person'), col_(p.get('col'), (255, 200, 120)))
    txt(c, p.get('title', ''), PX0 + 108, PY0 + 48, 30, (255, 255, 255), 'l'); txt(c, p.get('sub', ''), PX0 + 108, PY0 + 82, 20, (215, 230, 255), 'l')
    c.rect(PX0 + 14, PY1 - 90, PX1 - 14, PY1 - 14, (255, 255, 255), 0)
    c.rrect(PX0 + 30, PY1 - 78, PX1 - 90, PY1 - 28, (238, 240, 246), 0, 25)
    c.ell(PX1 - 52, PY1 - 53, 24, 24, theme, ow=0); c.poly([(PX1 - 62, PY1 - 63), (PX1 - 40, PY1 - 53), (PX1 - 62, PY1 - 43)], (255, 255, 255), ow=0)
    y = PY0 + 128; last_me = None
    for m in p.get('messages', []):
        mine = m.get('side', 'them') == 'me'; size = m.get('size', 26)
        w = m.get('w') or max(90, min(380, c.d.textlength(m['text'], font=font(size * S)) / S + 44))
        if m.get('name'): y += 0
        k = back(seg(x.t, x.tm(m.get('at', 0)), x.tm(m.get('at', 0)) + 0.1)) if x.t >= x.tm(m.get('at', 0)) else 0
        if k > 0.02:
            x0, x1 = (PX1 - 40 - w, PX1 - 40) if mine else (PX0 + 34, PX0 + 34 + w); cy = y + 27
            c.push((x0 + x1) / 2, cy, k, k, 0); c.rrect(-w / 2, -27, w / 2, 27, theme if mine else GREY, 0, 24); c.pop()
            if k > 0.55: txt(c, m['text'], (x0 + x1) / 2, cy - size * 0.65, size * k, (255, 255, 255) if mine else (50, 50, 60), 'c')
            if m.get('name'): txt(c, m['name'], x0 + 12, y - 24, 18, (120, 125, 140), 'l')
            if mine: last_me = (y, x1)
        y += 98
    ty = y
    ty_ = p.get('typing')
    if ty_ and x.tm(ty_['at']) <= x.t < x.tm(ty_['until']):
        n = int(len(ty_['text']) * clamp((x.t - x.tm(ty_['at'])) / max(0.01, (x.tm(ty_['until']) - x.tm(ty_['at'])) * 0.8)))
        txt(c, ty_['text'][:n] + ('|' if int(x.t * 4) % 2 == 0 else ''), PX0 + 48, PY1 - 70, 26, (50, 50, 60), 'l')
    d_ = p.get('dots')
    if d_ and x.tm(d_['at']) <= x.t < x.tm(d_.get('until', 99)):
        c.rrect(PX0 + 34, ty, PX0 + 124, ty + 44, GREY, 0, 20)
        for k in range(3): c.ell(PX0 + 60 + k * 19, ty + 22 - 5 * max(0, math.sin(x.t * 9 - k * 0.8)), 6, 6, (120, 125, 140), ow=0)
    s_ = p.get('seen')
    if s_ and last_me and x.t >= x.tm(s_['at']):
        n = int(s_['n'] * ease(seg(x.t, x.tm(s_['at']), x.tm(s_.get('until', s_['at'] + 0.8)))))
        txt(c, f"Đã xem {n}", last_me[1], last_me[0] + 62, 22, (110, 120, 140), 'r')


def w_flash(c, x, p):
    from PIL import Image, ImageDraw
    a = x.tm(p.get('at', 0)); k = 1 - seg(x.t, a, a + p.get('dur', 0.25))
    if x.t >= a and k > 0:
        c.img = Image.blend(c.img, Image.new('RGB', c.img.size, col_(p.get('color'), (255, 255, 255))), clamp(k) * p.get('strength', 0.7)); c.d = ImageDraw.Draw(c.img)


def w_shape(c, x, p):
    """shape: hình cơ bản {kind:rect|ell|poly, ...}"""
    if x.t < x.tm(p.get('at', 0)): return
    f, o = col_(p.get('fill'), (255, 255, 255)), col_(p.get('outline'), OUT)
    if p['kind'] == 'rect': c.rrect(*p['box'], f, p.get('ow', 4), p.get('rad', 0), outline=o)
    elif p['kind'] == 'ell': c.ell(p['x'], p['y'], p['rx'], p['ry'], f, ow=p.get('ow', 4), outline=o)
    elif p['kind'] == 'poly': c.poly([tuple(q) for q in p['pts']], f, p.get('ow', 4), o)
    elif p['kind'] == 'heart': heart(c, p['x'], p['y'], p.get('s', 1.0), f)


WIDGETS = {k[2:]: v for k, v in globals().items() if k.startswith('w_')}
