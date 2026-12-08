# Woordtijden/transcriptie meten met faster-whisper (ffmpeg decodeert, want de av-versie hier is incompatibel)
import sys, json, subprocess, numpy as np
from faster_whisper import WhisperModel
lang = sys.argv[1]; model = sys.argv[2]
m = WhisperModel(model, device="cpu", compute_type="int8")
out = {}
for f in sys.argv[4:]:
    raw = subprocess.check_output(["ffmpeg","-v","error","-i",f,"-f","f32le","-ac","1","-ar","16000","-"])
    a = np.frombuffer(raw, np.float32)
    segs, _ = m.transcribe(a, language=lang, word_timestamps=True, vad_filter=False)
    out[f] = [(w.word, round(w.start,2), round(w.end,2)) for s in segs for w in s.words]
    print(f, out[f], flush=True)
json.dump(out, open(sys.argv[3], "w", encoding="utf8"), ensure_ascii=False, indent=1)
