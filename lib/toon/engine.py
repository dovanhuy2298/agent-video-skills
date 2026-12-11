"""toon.engine: đọc spec JSON, dựng timeline từ độ dài giọng đọc, vẽ từng khung hình."""
import json, math, os, re, wave
import numpy as np
from PIL import Image, ImageDraw
from .core import *
from .core import font, wrap, txt
from . import rigs, scenes, widgets

T0, GAP, TAIL = 0.35, 0.22, 1.2
CAP_COLORS = {0: (255, 255, 255), 1: (255, 226, 160), 2: (210, 235, 255), 3: (190, 255, 200)}


# ------------------------------------------------------------------ spec
def load_spec(path):
    spec = json.load(open(path, encoding='utf-8'))
    spec.setdefault('voices', {'narrator': {'pitch': 1.0}})
    spec.setdefault('speed', 1.08)
    spec.setdefault('actors', []); spec.setdefault('layers', []); spec.setdefault('sfx', [])
    defs = spec.get('defs', {})
    for L in spec['layers']:                      # `ref` kế thừa từ defs rồi đè
        if 'ref' in L:
            base = dict(defs[L['ref']]); base.update({k: v for k, v in L.items() if k != 'ref'}); L.clear(); L.update(base)
    return spec


def check(spec):
    """Trả danh sách lỗi (chuỗi). Rỗng = ổn."""
    err = []; n = len(spec.get('lines', []))
    if not n: err.append('lines trống')
    voices = spec['voices']
    for i, ln in enumerate(spec.get('lines', [])):
        if not ln.get('text'): err.append(f'lines[{i}] thiếu text')
        if ln.get('voice', 'narrator') not in voices: err.append(f"lines[{i}] voice '{ln.get('voice')}' không có trong voices")
    def chk_t(x, where):
        if not isinstance(x, (int, float)) or x < 0 or x > n: err.append(f'{where}: thời điểm {x!r} ngoài 0..{n}')
    bgs = spec.get('bg')
    for b in (bgs if isinstance(bgs, list) else [bgs] if bgs else []):
        if b.get('type') not in scenes.BGS: err.append(f"bg type '{b.get('type')}' không có (có: {', '.join(scenes.BGS)})")
        chk_t(b.get('at', 0), 'bg.at')
    for i, a in enumerate(spec['actors']):
        if a.get('rig', 'peg') not in ('peg', 'cat', 'dog', 'mouse'): err.append(f"actors[{i}] rig '{a.get('rig')}' không có")
        if a.get('rig', 'peg') == 'peg':
            lk = a.get('look', 'ti')
            if isinstance(lk, str) and lk not in rigs.PRESETS: err.append(f"actors[{i}] look '{lk}' không có (có: {', '.join(rigs.PRESETS)})")
        for k in a.get('track', []):
            chk_t(k.get('at', 0), f'actors[{i}].track.at')
            md = rigs.MOOD_ALIAS.get(k.get('mood', 'neutral'), k.get('mood', 'neutral'))
            if md not in rigs.MOODS: err.append(f"actors[{i}] mood '{k.get('mood')}' không có (có: {', '.join(rigs.MOODS)})")
        if a.get('voice') and a['voice'] not in voices: err.append(f"actors[{i}] voice '{a['voice']}' không có trong voices")
    for i, L in enumerate(spec['layers']):
        if L.get('type') not in widgets.WIDGETS: err.append(f"layers[{i}] type '{L.get('type')}' không có (có: {', '.join(widgets.WIDGETS)})")
        chk_t(L.get('from', 0), f'layers[{i}].from')
    from . import audio
    for i, s in enumerate(spec['sfx']):
        if s.get('kind') not in audio.SFX: err.append(f"sfx[{i}] kind '{s.get('kind')}' không có (có: {', '.join(audio.SFX)})")
        chk_t(s.get('at', 0), f'sfx[{i}].at')
    cap = spec.get('caption', {})
    lim = cap.get('max_words', 16)
    for i, ln in enumerate(spec.get('lines', [])):
        w = len(ln.get('text', '').split())
        if w > lim: err.append(f'lines[{i}] {w} từ > {lim}: câu quá dài cho một nhịp short, tách ra')
    return err


# ------------------------------------------------------------------ timeline
class Timeline:
    def __init__(self, spec, proj, fake=False):
        self.spec, self.proj, self.fake = spec, proj, fake
        self.lines = spec['lines']; n = len(self.lines)
        self.voice = [ln.get('voice', 'narrator') for ln in self.lines]
        out = os.path.join(proj, 'out')
        if fake:
            sp = spec['speed']; self.D = [max(1.0, len(l['text'].split()) / (4.1 * sp) + 0.25) for l in self.lines]
            self.ENV = [None] * n
        else:
            self.D = json.load(open(os.path.join(out, 'pdurs.json')))
            self.ENV = []
            for i in range(n):
                w = wave.open(os.path.join(out, f'p{i:02d}.wav'))
                a = np.frombuffer(w.readframes(w.getnframes()), dtype=np.int16).astype(np.float32) / 32768
                hop = 44100 // FPS; k = len(a) // hop
                r = np.array([np.sqrt(np.mean(a[j * hop:(j + 1) * hop] ** 2)) for j in range(k)])
                r = r / (np.percentile(r, 92) + 1e-6); self.ENV.append(np.clip(r, 0, 1) ** 0.7)
        self.ST = []; t = T0
        for d in self.D: self.ST.append(t); t += d + GAP
        self.TOTAL = self.ST[-1] + self.D[-1] + TAIL

    def tm(self, x):
        """ký hiệu dòng.phần -> giây"""
        n = len(self.D)
        if x >= n: return self.TOTAL
        i = int(x); return self.ST[i] + (x - i) * self.D[i]

    def speaking(self, t):
        for i in range(len(self.D)):
            if self.ST[i] <= t < self.ST[i] + self.D[i]: return i
        return -1

    def mouth(self, t):
        i = self.speaking(t)
        if i < 0: return -1, 0.0
        if self.fake: return i, 0.5 + 0.5 * math.sin((t - self.ST[i]) * 17)
        e = self.ENV[i]; k = (t - self.ST[i]) * FPS
        if k < 0 or k >= len(e) - 1: return i, 0.0
        j = int(k); return i, lerp(e[j], e[j + 1], k - j)


class Ctx:
    def __init__(self, tl, t): self.tl, self.t = tl, t
    def tm(self, x): return self.tl.tm(x)


# ------------------------------------------------------------------ vẽ
def _track(keys, tl, t, base):
    """giá trị hiện tại của các thuộc tính từ keyframe (step, hoặc nội suy khi có `move` giây)."""
    cur = dict(base)
    for key in sorted(keys, key=lambda k: k.get('at', 0)):
        a = tl.tm(key.get('at', 0))
        if t < a: break
        mv = key.get('move', 0.0)
        for p, v in key.items():
            if p in ('at', 'move'): continue
            if isinstance(v, (int, float)) and not isinstance(v, bool) and mv > 0 and isinstance(cur.get(p), (int, float)):
                cur[p] = lerp(cur[p], v, ease(seg(t, a, a + mv)))
            else: cur[p] = v
    return cur


def _cam(spec, tl, t):
    cur = _track(spec.get('camera', []), tl, t, {'cx': 360, 'cy': 640, 'z': 1.0})
    sx = 0.0
    for s in spec.get('shakes', []):
        a = tl.tm(s['at'])
        if a <= t < a + s.get('dur', 0.4): sx += s.get('amp', 5) * (1 - (t - a) / s.get('dur', 0.4)) * math.sin(t * 70)
    return cur['cx'] + sx, cur['cy'], cur['z']


def _bg(spec, tl, t):
    b = spec.get('bg') or {'type': 'color'}
    if isinstance(b, dict): return b
    cur = b[0]
    for k in sorted(b, key=lambda k: k.get('at', 0)):
        if tl.tm(k.get('at', 0)) <= t: cur = k
    return cur


def draw_actor(c, a, tl, t, spk, m):
    from_ = tl.tm(a.get('from', 0)); to = tl.tm(a['to']) if 'to' in a else 1e9
    if t < from_ or t >= to: return
    st = _track(a.get('track', []), tl, t, {'x': a.get('x', 360), 'y': a.get('y', 1215), 's': a.get('s', 0.75), 'mood': a.get('mood', 'neutral'), 'shake': 0.0, 'tilt': 0.0, 'nod': 0.0, 'flip': a.get('flip', 1)})
    pop = back(seg(t, from_, from_ + 0.25)) if a.get('pop', from_ > 0.01) else 1.0
    mm = m if (spk >= 0 and a.get('voice') == tl.voice[spk]) else 0.0
    rig = a.get('rig', 'peg')
    if rig == 'peg':
        rigs.peg(c, st['x'], st['y'], st['s'] * pop, a.get('look', 'ti'), st['mood'], t, mm, st['shake'], st['tilt'], st['nod'], st['flip'])
    else:
        rigs.animal(c, rig, st['x'], st['y'], st['s'] * pop, st['mood'], t, mm, st['shake'], st['flip'], st['tilt'])


def caption(c, spec, tl, t):
    cap = spec.get('caption', {})
    if cap.get('on', True) is False: return
    i = tl.speaking(t)
    if i < 0:
        for j in range(len(tl.D)):
            if tl.ST[j] + tl.D[j] <= t < tl.ST[j] + tl.D[j] + GAP * 0.9: i = j
    if i < 0: return
    k = clamp((t - tl.ST[i]) / 0.16); sc = 0.75 + 0.25 * back(k) if k < 1 else 1.0
    vcol = spec['voices'].get(tl.voice[i], {}).get('color')
    col = hexc(vcol, (255, 255, 255)) if vcol else CAP_COLORS.get(list(spec['voices']).index(tl.voice[i]) % 4, (255, 255, 255))
    ycen = tl.lines[i].get('caption_y', cap.get('y', 866))
    sz = cap.get('size', 50) * S * sc; f = font(sz); d = c.d
    lines = wrap(tl.lines[i]['text'], f, (W - 80) * S, d); lh = sz * 1.18; y0 = ycen * S - lh * len(lines) / 2
    for n, ln in enumerate(lines):
        w = d.textlength(ln, font=f)
        d.text(((W * S - w) / 2, y0 + n * lh), ln, font=f, fill=col, stroke_width=int(6.5 * S * sc), stroke_fill=OUT)


def badge(c, text):
    if not text: return
    d = c.d; f = font(34 * S); w = d.textlength(text, font=f)
    d.rounded_rectangle([(W * S - w) / 2 - 26 * S, 70 * S, (W * S + w) / 2 + 26 * S, 140 * S], radius=35 * S, fill=(255, 90, 90), outline=OUT, width=5 * S)
    d.text(((W * S - w) / 2, 76 * S), text, font=f, fill=(255, 255, 255))


def draw(spec, tl, t):
    c = Cv(_cam(spec, tl, t)); ctx = Ctx(tl, t)
    b = _bg(spec, tl, t); scenes.BGS[b.get('type', 'color')](c, t, b)
    spk, m = tl.mouth(t)
    items = []
    for L in spec['layers']:
        if L.get('type') != 'flash' and tl.tm(L.get('from', 0)) <= t < (tl.tm(L['to']) if 'to' in L else 1e9): items.append((L.get('z', 0), 'L', L))
    for a in spec['actors']: items.append((a.get('z', 10), 'A', a))
    for _, kind, o in sorted(items, key=lambda it: it[0]):
        if kind == 'L': widgets.WIDGETS[o['type']](c, ctx, o)
        else: draw_actor(c, o, tl, t, spk, m)
    caption(c, spec, tl, t); badge(c, spec.get('badge', ''))
    for L in spec['layers']:
        if L.get('type') == 'flash': widgets.w_flash(c, ctx, L)
    return c


def frame_bytes(spec, tl, n):
    return draw(spec, tl, n / FPS).img.resize((W, H), Image.LANCZOS).tobytes()
