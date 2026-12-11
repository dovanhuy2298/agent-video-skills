#!/usr/bin/env python3
"""toon-video: video ngắn dọc 9:16 hoạt hình 2D cut-out từ spec JSON.
  check  <dir>                      kiểm spec (không cần TTS)
  sheet  <dir> [--fake]             ảnh tổng hợp: 1 khung giữa mỗi dòng  -> out/sheet.png
  still  <dir> t1 t2 ... [--fake]   khung tại các giây   -> out/still_<t>.png
  tts    <dir>                      Docker TTS + chỉnh giọng (lNN.wav -> pNN.wav, pdurs.json)
  audio  <dir>                      trộn giọng + nhạc + SFX -> out/audio.wav
  render <dir> [--from S --to S] [--fake]   video (+ghép tiếng, trừ --fake) -> out/short.mp4 hoặc out/preview.mp4
  all    <dir>                      tts + audio + render đầy đủ
<dir> = thư mục dự án có spec.json (xem shorts/). --fake: ước lượng độ dài lời đọc, KHÔNG cần TTS/Docker."""
import os, subprocess, sys
from multiprocessing import Pool
ROOT = os.path.abspath(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
sys.path.insert(0, os.path.join(ROOT, 'lib'))
from PIL import Image
from toon import engine, audio
from toon.core import W, H, FPS

_G = {}
if hasattr(sys.stdout, "reconfigure"): sys.stdout.reconfigure(encoding="utf-8")


def _load(proj, fake):
    spec = engine.load_spec(os.path.join(proj, 'spec.json'))
    if not fake and not os.path.exists(os.path.join(proj, 'out', 'pdurs.json')):
        sys.exit('Chưa có out/pdurs.json: chạy `tts` trước, hoặc thêm --fake để xem thử.')
    return spec, engine.Timeline(spec, proj, fake)


def _init(proj, fake): _G['spec'], _G['tl'] = _load(proj, fake)
def _frame(n): return engine.frame_bytes(_G['spec'], _G['tl'], n)


def opt(args, name, default=None):
    if name in args:
        i = args.index(name); v = args[i + 1]; del args[i:i + 2]; return v
    return default


def main():
    a = sys.argv[1:]
    if len(a) < 2: print(__doc__); return 1
    cmd, proj = a[0], os.path.abspath(a[1]); rest = a[2:]
    fake = '--fake' in rest; rest = [x for x in rest if x != '--fake']
    os.makedirs(os.path.join(proj, 'out'), exist_ok=True)
    if cmd == 'check':
        spec = engine.load_spec(os.path.join(proj, 'spec.json')); err = engine.check(spec)
        for e in err: print('LỖI', e)
        n = len(spec['lines']); words = sum(len(l['text'].split()) for l in spec['lines'])
        est = words / (4.1 * spec['speed']) + 0.25 * n + 0.22 * n + 1.5
        print(f'{n} dòng, {words} từ, ước ~{est:.0f}s ({"OK 15-35s" if 15 <= est <= 35 else "NGOÀI khoảng 15-35s, cân nhắc"})')
        return 1 if err else 0
    if cmd == 'tts':
        spec = engine.load_spec(os.path.join(proj, 'spec.json')); audio.synth(spec, proj); d = audio.prep(spec, proj); print([round(x, 2) for x in d], round(sum(d), 1)); return 0
    spec, tl = _load(proj, fake)
    err = engine.check(spec)
    if err: print('\n'.join('LỖI ' + e for e in err)); return 1
    out = os.path.join(proj, 'out')
    if cmd == 'sheet':
        _init(proj, fake); n = len(tl.D); cols = min(n, 3); rows = (n + cols - 1) // cols; tw, th = 360, 640
        sh = Image.new('RGB', (cols * tw, rows * th), (30, 30, 30))
        for i in range(n):
            t = tl.ST[i] + tl.D[i] * 0.55; im = Image.frombytes('RGB', (W, H), engine.frame_bytes(spec, tl, int(t * FPS))).resize((tw, th), Image.LANCZOS)
            sh.paste(im, ((i % cols) * tw, (i // cols) * th))
        sh.save(os.path.join(out, 'sheet.png')); print(os.path.join(out, 'sheet.png'), f'total {tl.TOTAL:.1f}s'); return 0
    if cmd == 'still':
        for ts in rest:
            p = os.path.join(out, f'still_{ts}.png'); Image.frombytes('RGB', (W, H), engine.frame_bytes(spec, tl, int(float(ts) * FPS))).save(p); print(p)
        print('tổng', round(tl.TOTAL, 1), 's; bắt đầu từng dòng', [round(x, 2) for x in tl.ST]); return 0
    if cmd == 'audio':
        print('audio', round(audio.mix(spec, proj, tl), 1), 's'); return 0
    if cmd in ('render', 'all'):
        if cmd == 'all':
            audio.synth(spec, proj); audio.prep(spec, proj); spec, tl = _load(proj, False); fake = False
        t_from, t_to = float(opt(rest, '--from', 0)), float(opt(rest, '--to', tl.TOTAL))
        partial = (t_from > 0 or t_to < tl.TOTAL) or fake
        if not fake: audio.mix(spec, proj, tl)
        n0, n1 = int(t_from * FPS), min(int(tl.TOTAL * FPS), int(t_to * FPS))
        silent = os.path.join(out, 'video_silent.mp4')
        ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', f'{W}x{H}', '-r', str(FPS), '-i', '-', '-c:v', 'libx264', '-pix_fmt', 'yuv420p', '-crf', '17', silent], stdin=subprocess.PIPE)
        with Pool(8, initializer=_init, initargs=(proj, fake)) as pool:
            for b in pool.imap(_frame, range(n0, n1), chunksize=6): ff.stdin.write(b)
        ff.stdin.close(); ff.wait()
        dest = os.path.join(out, 'preview.mp4' if partial else 'short.mp4')
        cmdl = ['ffmpeg', '-y', '-loglevel', 'error', '-i', silent]
        if not fake: cmdl += ['-ss', str(t_from), '-t', str(n1 / FPS - t_from), '-i', os.path.join(out, 'audio.wav'), '-c:a', 'aac', '-b:a', '160k', '-shortest']
        cmdl += ['-vf', 'scale=1080:1920:flags=lanczos', '-c:v', 'libx264', '-crf', '18', '-pix_fmt', 'yuv420p', dest]
        subprocess.run(cmdl, check=True); print(dest, f'{(n1 - n0) / FPS:.1f}s'); return 0
    print(__doc__); return 1


if __name__ == '__main__': sys.exit(main())
