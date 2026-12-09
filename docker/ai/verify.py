"""Minimal verification for ticket 02: GPU visible, Whisper makes an SRT, TTS key present.
Usage (inside container): python /verify/verify.py /work/sample.mp3"""
import os, sys, torch
print("cuda available:", torch.cuda.is_available(), torch.cuda.get_device_name(0) if torch.cuda.is_available() else "")
if len(sys.argv) > 1:
    import whisper
    from whisper.utils import get_writer
    m = whisper.load_model("turbo", device="cuda" if torch.cuda.is_available() else "cpu")
    r = m.transcribe(sys.argv[1])
    out = os.path.dirname(os.path.abspath(sys.argv[1]))
    get_writer("srt", out)(r, sys.argv[1])
    print("srt written next to", sys.argv[1])
print("ELEVENLABS_API_KEY set:", bool(os.environ.get("ELEVENLABS_API_KEY")))
