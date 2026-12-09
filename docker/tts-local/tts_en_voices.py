"""Generate Kokoro EN voice samples for comparison. Run:
docker compose run --rm tts-local python /verify/tts_en_voices.py am_michael am_fenrir ...
Writes samples/en-<voice>.wav"""
import sys, numpy as np, soundfile as sf
from kokoro import KPipeline

TEXT = ("This tool finished the same job in half the time. "
        "We ran it on three different machines, and the result was the same every time.")
voices = sys.argv[1:] or ["am_michael", "am_fenrir", "am_adam", "am_puck", "am_onyx", "am_eric"]
pipe = KPipeline(lang_code="a")
for v in voices:
    chunks = [np.asarray(a) for _, _, a in pipe(TEXT, voice=v)]
    sf.write(f"/work/samples/en-{v}.wav", np.concatenate(chunks), 24000)
    print("ok", v)
