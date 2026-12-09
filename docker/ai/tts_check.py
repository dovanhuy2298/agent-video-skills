"""Ticket 02 check: TTS returns audio for one EN and one VI sentence.
Run: docker compose run --rm ai python /verify/tts_check.py
Writes samples/tts-en.mp3 and samples/tts-vi.mp3. Test audio only; not for publishing."""
import os, sys
from elevenlabs.client import ElevenLabs

client = ElevenLabs(api_key=os.environ["ELEVENLABS_API_KEY"])
voices = client.voices.get_all().voices
if not voices:
    sys.exit("no voices available on this account")
voice = voices[0]
print("voice:", voice.name, voice.voice_id)

SENTENCES = {
    "en": "This tool finished the same job in half the time.",
    "vi": "Công cụ này hoàn thành cùng một việc trong nửa thời gian.",
}
for lang, text in SENTENCES.items():
    audio = client.text_to_speech.convert(
        voice_id=voice.voice_id, text=text, model_id="eleven_flash_v2_5",
        output_format="mp3_44100_128", language_code=lang)
    path = f"/work/samples/tts-{lang}.mp3"
    with open(path, "wb") as f:
        for chunk in audio:
            f.write(chunk)
    print(lang, "->", path, os.path.getsize(path), "bytes")
