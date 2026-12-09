"""Free local TTS check: VieNeu-TTS (VI) and Kokoro (EN). No keys or accounts.
Run: docker compose run --rm tts-local python /verify/tts_check_local.py
Writes samples/local-vi.wav and samples/local-en.wav. Test audio only: check licences before publishing."""
import numpy as np, soundfile as sf

VI = "Công cụ này hoàn thành cùng một việc trong nửa thời gian."
EN = "This tool finished the same job in half the time."

# Vietnamese: VieNeu-TTS v3 Turbo (48 kHz, GPU via PyTorch when available)
from vieneu import Vieneu
tts = Vieneu()
voices = tts.list_preset_voices()
print("vieneu preset voices:", voices[:5])
audio = tts.infer(text=VI)
tts.save(audio, "/work/samples/local-vi.wav")
print("vi -> /work/samples/local-vi.wav", len(audio))

# English: Kokoro-82M, American English voice
from kokoro import KPipeline
pipe = KPipeline(lang_code="a")
chunks = [np.asarray(a) for _, _, a in pipe(EN, voice="af_heart")]
sf.write("/work/samples/local-en.wav", np.concatenate(chunks), 24000)
print("en -> /work/samples/local-en.wav")
