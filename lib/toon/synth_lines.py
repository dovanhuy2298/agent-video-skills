"""Chạy TRONG container tts-local: python /toon/synth_lines.py /proj  (đọc /proj/lines.txt -> /proj/out/lNN.wav)."""
import sys, json, os
import numpy as np, soundfile as sf
from vieneu import Vieneu
base = sys.argv[1]
lines = [l.strip() for l in open(f'{base}/lines.txt', encoding='utf-8') if l.strip()]
os.makedirs(f'{base}/out', exist_ok=True)
tts = Vieneu(); out = []
for i, l in enumerate(lines):
    a = np.asarray(tts.infer(text=l)).astype(np.float32).reshape(-1)
    sf.write(f'{base}/out/l{i:02d}.wav', a, 48000); out.append(len(a) / 48000); print(i, out[-1], flush=True)
json.dump(out, open(f'{base}/out/durs.json', 'w'))
