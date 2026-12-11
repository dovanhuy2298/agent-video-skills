"""Make a 1280x720 YouTube thumbnail from a frame of the finished video.
Usage (from anywhere):
  python -X utf8 make_thumbnail.py --video film/renders/x-final.mp4 --at 221 --crop 830x490+36+110 \
     --kicker "LỊCH SỬ ĐỌC BẰNG SỐ LIỆU" --line1 "BẠCH ĐẰNG" --line2 "1288" --hook "NƯỚC XUỐNG|LÚC MẤY GIỜ?" \
     --assets film/assets --hf film/node_modules/.bin/hyperframes --workdir thumbnail/proj-a --out thumbnail/thumbnail-a.jpg
Needs: ffmpeg on PATH, a HyperFrames binary (--hf), and an assets dir holding gsap.min.js, paper.png, fonts/ (Playfair, Oswald with Vietnamese glyphs).
--hook: '|' separates lines. --crop WxH+X+Y crops the video frame (in 1280x720 coordinates) before it is placed on the right.
Output is JPG <= 2 MB. Text must not contain death-related words (channel rule)."""
import argparse, pathlib, re, shutil, subprocess, sys

p = argparse.ArgumentParser()
p.add_argument('--video', required=True); p.add_argument('--at', type=float, required=True)
p.add_argument('--crop', default=''); p.add_argument('--kicker', required=True)
p.add_argument('--line1', required=True); p.add_argument('--line2', default='')
p.add_argument('--hook', required=True); p.add_argument('--assets', required=True)
p.add_argument('--hf', required=True); p.add_argument('--workdir', required=True); p.add_argument('--out', required=True)
p.add_argument('--bg-right', type=int, default=-90); p.add_argument('--bg-top', type=int, default=120); p.add_argument('--bg-w', type=int, default=900)
a = p.parse_args()

FORBIDDEN = re.compile(r'chết|tử vong|thi thể|giết|vong hồn|\bxác\b', re.I)
for t in (a.kicker, a.line1, a.line2, a.hook):
    if FORBIDDEN.search(t): sys.exit(f'forbidden word in thumbnail text: {t!r}')

here = pathlib.Path(__file__).resolve().parent
wd = pathlib.Path(a.workdir); (wd / 'assets').mkdir(parents=True, exist_ok=True)
src = pathlib.Path(a.assets)
for f in ('gsap.min.js', 'paper.png'): shutil.copy(src / f, wd / 'assets' / f)
shutil.copytree(src / 'fonts', wd / 'assets' / 'fonts', dirs_exist_ok=True)

vf = 'scale=1060:-1'
if a.crop:
    m = re.fullmatch(r'(\d+)x(\d+)\+(\d+)\+(\d+)', a.crop)
    if not m: sys.exit('--crop must look like 830x490+36+110')
    w, h, x, y = m.groups(); vf = f'crop={w}:{h}:{x}:{y},scale=1060:-1'
subprocess.run(['ffmpeg', '-v', 'error', '-y', '-ss', str(a.at), '-i', a.video, '-frames:v', '1', '-vf', vf, str(wd / 'assets/bg.png')], check=True)

hook = ''.join(f'<span>{l}</span>' + ('<br>' if i < len(a.hook.split('|')) - 1 else '') for i, l in enumerate(a.hook.split('|')))
html = (here / 'template.html').read_text(encoding='utf-8')
for k, v in {'{{KICKER}}': a.kicker, '{{LINE1}}': a.line1, '{{LINE2}}': a.line2, '{{HOOK}}': hook,
             '{{BG_RIGHT}}': str(a.bg_right), '{{BG_TOP}}': str(a.bg_top), '{{BG_W}}': str(a.bg_w)}.items():
    html = html.replace(k, v)
(wd / 'index.html').write_text(html, encoding='utf-8')

hf = pathlib.Path(a.hf).resolve()
if sys.platform == 'win32' and hf.with_suffix('.cmd').exists(): hf = hf.with_suffix('.cmd')
subprocess.run([str(hf), 'snapshot', '.', '--at', '0.3'], cwd=wd, check=True, capture_output=True)
snaps = sorted((wd / '.hyperframes/artifacts/snapshots').glob('*/frame-00-at-0.3s.png'), key=lambda f: f.stat().st_mtime)
if not snaps: sys.exit('snapshot not produced')
out = pathlib.Path(a.out); out.parent.mkdir(parents=True, exist_ok=True)
for q in (3, 5, 8):
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', str(snaps[-1]), '-q:v', str(q), str(out)], check=True)
    if out.stat().st_size <= 2_000_000: break
print(f'{out} {out.stat().st_size // 1024} KB')
