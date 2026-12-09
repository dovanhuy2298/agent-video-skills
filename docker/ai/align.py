"""Whisper cues from narration audio (word timestamps regrouped into subtitle-sized cues).
Usage (container): python /verify/align.py LANG AUDIO OUT_JSON   -> {"cues": [{"start","end","text"}], "words": [{"word","start","end"}]} in seconds"""
import json, sys, torch, whisper

lang, audio, out = sys.argv[1:4]
m = whisper.load_model("turbo", device="cuda" if torch.cuda.is_available() else "cpu")
r = m.transcribe(audio, language=lang, word_timestamps=True)
words = [w for s in r["segments"] for w in s["words"]]
cues, cur = [], []
def flush():
    global cur
    if cur:
        cues.append({"start": round(cur[0]["start"], 3), "end": round(cur[-1]["end"], 3),
                     "text": "".join(w["word"] for w in cur).strip()})
        cur = []
for w in words:
    cur.append(w)
    text = "".join(x["word"] for x in cur)
    ends_sentence = w["word"].strip().endswith((".", "?", "!"))
    if len(text) >= 70 or (ends_sentence and len(text) >= 25) or cur[-1]["end"] - cur[0]["start"] > 6:
        flush()
flush()
json.dump({"cues": cues, "words": [{"word": w["word"], "start": w["start"], "end": w["end"]} for w in words]}, open(out, "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(f"{len(cues)} cues -> {out}")
