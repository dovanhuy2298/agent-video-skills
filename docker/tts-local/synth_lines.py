"""Per-line VI synth with timings. Usage: python /verify/synth_lines.py TEXT_FILE OUT_DIR
Writes OUT_DIR/narration.wav (lines + 0.45s gaps) and OUT_DIR/lines.json [{text,start,end}]."""
import json, sys, numpy as np, soundfile as sf
from vieneu import Vieneu
text_file, out = sys.argv[1:3]
lines = [l.strip() for l in open(text_file, encoding="utf-8").read().splitlines() if l.strip()]
tts = Vieneu(); rate = 48000; gap = int(rate * 0.45)
chunks, meta, t = [], [], 0
for l in lines:
    a = np.asarray(tts.infer(text=l)).astype(np.float32).reshape(-1)
    meta.append({"text": l, "start": round(t / rate, 3), "end": round((t + len(a)) / rate, 3)})
    chunks += [a, np.zeros(gap, dtype=np.float32)]; t += len(a) + gap
sf.write(out + "/narration.wav", np.concatenate(chunks), rate)
json.dump(meta, open(out + "/lines.json", "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print("done", t / rate)
