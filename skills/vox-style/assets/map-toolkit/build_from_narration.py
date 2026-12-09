"""Build compositions/*.html, index.html, assets/narration.mp3 and ../vi/subtitles.srt. Deterministic.
Usage (from film/):  python -X utf8 -I tools/build.py
Inputs: ../vi/narration.json (scene tag per sentence), ../vi/audio/lines.json (+ narration.wav) from synth_lines.py
Scene templates: tools/<id>.src.html with placeholders {{DUR}} {{LS}} {{LIB}} {{SYMBOLS}} {{VNM}} ... {{TIDE}}"""
import json, pathlib, subprocess, textwrap, re
root = pathlib.Path(__file__).resolve().parent.parent
vi = root.parent / 'vi'
ORDER = ['s0', 's1', 'q', 's2', 'st', 's3', 's4', 'u', 'e']
TAIL = 3.5

geo = json.load(open(root / 'assets/maps/tonkin.json', encoding='utf-8'))
tide = (root / 'assets/tide_1288_series.json').read_text(encoding='utf-8')
sym = (root / 'tools/symbols.frag.svg').read_text(encoding='utf-8')
lib = (root / 'tools/lib.js').read_text(encoding='utf-8')
css = (root / 'tools/common.css').read_text(encoding='utf-8')
narr = json.load(open(vi / 'narration.json', encoding='utf-8'))
lines = json.load(open(vi / 'audio/lines.json', encoding='utf-8'))
assert len(narr) == len(lines), (len(narr), len(lines))
for n, l in zip(narr, lines): l['s'] = n['s']; l['show'] = n['show']

total = round(lines[-1]['end'] + TAIL, 2)
scenes = {}
for sid in ORDER:
    ls = [l for l in lines if l['s'] == sid]
    assert ls, f'no lines for scene {sid}'
    scenes[sid] = {'lines': ls, 'first': ls[0]['start'], 'last_end': ls[-1]['end']}
prev_end = 0.0
for i, sid in enumerate(ORDER):
    sc = scenes[sid]
    sc['start'] = 0.0 if i == 0 else round(max(prev_end + 0.05, sc['first'] - 0.4), 3)
    prev_end = sc['last_end']
for i, sid in enumerate(ORDER):
    scenes[sid]['end'] = scenes[ORDER[i + 1]]['start'] if i + 1 < len(ORDER) else total
    scenes[sid]['dur'] = round(scenes[sid]['end'] - scenes[sid]['start'], 3)
    scenes[sid]['ls'] = [round(l['start'] - scenes[sid]['start'], 3) for l in scenes[sid]['lines']]

rep = {
  '{{SYMBOLS}}': sym, '{{LIB}}': lib, '{{CSS}}': css, '{{TIDE}}': tide,
  '{{VNM}}': geo['VNM'], '{{CHN}}': geo['CHN'], '{{LAO}}': geo['LAO'],
  '{{HONG}}': ''.join(geo['rivers'].get('Hong', [])), '{{DA}}': ''.join(geo['rivers'].get('Da', [])),
  '{{META}}': json.dumps(geo['meta']), '{{PLACES}}': json.dumps(geo['places']),
}
for sid in ORDER:
    src = root / 'tools' / f'{sid}.src.html'
    s = src.read_text(encoding='utf-8')
    sc = scenes[sid]
    for k, v in rep.items(): s = s.replace(k, v)
    s = s.replace('{{DUR}}', str(sc['dur'])).replace('{{LS}}', json.dumps(sc['ls']))
    (root / 'compositions' / f'{sid}.html').write_text(s, encoding='utf-8')
    print(f'{sid}: start {sc["start"]:.2f} dur {sc["dur"]:.2f} lines {len(sc["lines"])}')

# index.html
rows = []
for k, sid in enumerate(ORDER):
    sc = scenes[sid]
    rows.append(f'<div id="scene-{sid}" class="clip" data-composition-id="{sid}" data-composition-src="compositions/{sid}.html" '
                f'data-start="{sc["start"]}" data-duration="{sc["dur"]}" data-track-index="{k % 2}" data-track-kind="graphics"></div>')
idx = ('<!doctype html><html lang="vi"><head><meta charset="utf-8"><script src="assets/gsap.min.js"></script><style>body{margin:0}'
       '#root{position:relative;width:1280px;height:720px;overflow:hidden}.clip{position:absolute;inset:0}</style></head><body>'
       f'<div id="root" data-composition-id="bach-dang-1288" data-start="0" data-duration="{total}" data-width="1280" data-height="720" data-fps="30">\n'
       + '\n'.join(rows) +
       f'\n<audio id="narration" src="assets/narration.mp3" data-start="0" data-duration="{total}" data-track-index="5" data-volume="1"></audio>\n'
       '</div><script>window.__timelines=window.__timelines||{};window.__timelines["bach-dang-1288"]=gsap.timeline({paused:true});</script></body></html>')
(root / 'index.html').write_text(idx, encoding='utf-8')

# audio -> mp3
wav, mp3 = vi / 'audio/narration.wav', root / 'assets/narration.mp3'
if wav.exists():
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(wav), '-codec:a', 'libmp3lame', '-b:a', '192k', str(mp3)], check=True)

# SRT from display text, exact per-sentence timing, chunks split by punctuation
def tc(t):
    ms = int(round(t * 1000)); h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
    return f'{h:02d}:{m:02d}:{s:02d},{ms:03d}'
def chunks(text, limit=84):
    parts = [p.strip() for p in re.split(r'(?<=[.?!:;])\s+', text) if p.strip()]
    out = []
    for p in parts:
        if len(p) <= limit: out.append(p); continue
        cur = ''
        for w in re.split(r'(?<=,)\s+', p):
            if cur and len(cur) + len(w) + 1 > limit: out.append(cur); cur = w
            else: cur = (cur + ' ' + w).strip()
        if cur: out.append(cur)
    return out
srt, n = [], 1
for l in lines:
    cs = chunks(l['show']); tot = sum(len(c) for c in cs); t = l['start']
    for c in cs:
        d = (l['end'] - l['start']) * len(c) / tot
        wrapped = '\n'.join(textwrap.wrap(c, 46)[:3])
        srt.append(f'{n}\n{tc(t)} --> {tc(t + d)}\n{wrapped}\n'); n += 1; t += d
(vi / 'subtitles.srt').write_text('\n'.join(srt), encoding='utf-8')
print('total', total, 'cues', n - 1)
json.dump({k: {'start': v['start'], 'dur': v['dur']} for k, v in scenes.items()}, open(vi / 'scene-timing.json', 'w'), indent=1)
