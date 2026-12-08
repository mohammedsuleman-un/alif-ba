# Monteert de voice-over: Nederlandse zinnen (George, ElevenLabs) + originele Arabische boekopnames (ar/*.wav, geknipt uit boek-audio/).
# Schrijft ../uit/voiceover.mp3 en timeline.json (starttijd van elk onderdeel, voor de renderer).
import json, os, subprocess, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 44100
def load(p):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]); return np.frombuffer(raw, np.float32).copy()
def rms(x): 
    a = x[np.abs(x) > 0.01]; return float(np.sqrt((a ** 2).mean())) if len(a) else 1e-6
nl = lambda n: load(f"{HERE}/nl/{n}.mp3"); ar = lambda n: load(f"{HERE}/ar/{n}.wav")
# volume gelijktrekken: alle clips naar dezelfde spraak-RMS als de intro van George
TARGET = rms(nl("intro")); fit = lambda x: x * (TARGET / rms(x))
# (id, clip, pauze ervoor in s)
SEQ = [("intro", fit(nl("intro")), 0.9),
 ("baa1", fit(nl("baa1")), 0.8), ("let-ba", fit(ar("let-ba")), 0.2), ("baa2", fit(nl("baa2")), 0.5), ("w-ba", fit(ar("w-ba")), 0.4),
 ("miem0", fit(ar("let-miem")), 1.5), ("miem", fit(nl("miem")), 0.4), ("w-miem", fit(ar("w-miem")), 0.4),
 ("ayn1", fit(nl("ayn1")), 1.5), ("let-ayn", fit(ar("let-ayn")), 0.2), ("ayn2", fit(nl("ayn2")), 0.5), ("w-ayn", fit(ar("w-ayn")), 0.4),
 ("haa0", fit(ar("let-haa")), 1.5), ("haa", fit(nl("haa")), 0.4), ("w-haa", fit(ar("w-haa")), 0.4),
 ("slot", fit(nl("slot")), 1.4)]
out = []; t = 0.0; tl = {}
for k, x, gap in SEQ:
    t += gap; out.append(np.zeros(int(gap * SR), np.float32)); tl[k] = [round(t, 3), round(t + len(x) / SR, 3)]
    out.append(x); t += len(x) / SR
tail = 2.4; out.append(np.zeros(int(tail * SR), np.float32)); t += tail
y = np.concatenate(out); y = np.clip(y, -1, 1)
tl["_totaal"] = round(t, 3)
json.dump(tl, open(f"{HERE}/timeline.json", "w"), indent=1)
os.makedirs(f"{HERE}/../uit", exist_ok=True)
wav = f"{HERE}/_tmp.raw"; y.astype("<f4").tofile(wav)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", wav, "-af", "loudnorm=I=-18:TP=-2:LRA=7", "-ar", "44100", "-b:a", "192k", f"{HERE}/../uit/voiceover.mp3"], check=True)
os.remove(wav); print(json.dumps(tl)); 
