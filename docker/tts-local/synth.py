"""Synthesize narration with the fixed voice per language.
Usage (container): python /verify/synth.py LANG TEXT_FILE OUT_MP3
LANG en -> Kokoro am_puck 24 kHz; vi -> VieNeu default preset 48 kHz. Text: one paragraph per line."""
import subprocess, sys
import numpy as np, soundfile as sf

lang, text_file, out = sys.argv[1:4]
lines = [l.strip() for l in open(text_file, encoding="utf-8").read().splitlines() if l.strip()]
wav = out.rsplit(".", 1)[0] + ".tmp.wav"

if lang == "en":
    from kokoro import KPipeline
    pipe = KPipeline(lang_code="a")
    rate = 24000
    parts = [np.asarray(a) for line in lines for _, _, a in pipe(line, voice="am_puck")]
elif lang == "vi":
    from vieneu import Vieneu
    tts = Vieneu()
    rate = 48000
    parts = [np.asarray(tts.infer(text=line)) for line in lines]
else:
    sys.exit(f"unsupported lang {lang}")

gap = np.zeros(int(rate * 0.35), dtype=np.float32)  # short pause between paragraphs
audio = np.concatenate([x for p in parts for x in (p.astype(np.float32).reshape(-1), gap)])
sf.write(wav, audio, rate)
subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", wav, "-codec:a", "libmp3lame", "-q:a", "3", out], check=True)
print(f"{lang} -> {out} {len(audio) / rate:.1f}s")
