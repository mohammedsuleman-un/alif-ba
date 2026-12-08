# Monteert de voice-over: Nederlandse zinnen (George, ElevenLabs; stilte aan de randen weggeknipt, licht versneld) +
# ORIGINELE Arabische boekopnames (boek-audio/*.mp3, ongewijzigd behalve randstilte). Er is niets Arabisch door ElevenLabs gegenereerd.
# Schrijft ../uit/voiceover.mp3, timeline.json (starttijd van elk onderdeel) en woorden.json (welke voorbeeldwoorden + audio erbij).
import json, os, subprocess, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 44100
TEMPO = 1.15                       # George iets sneller, nog steeds rustig (de video moet richting 60 s)
def load(p, tempo=1.0, thr=-45):
    af = f"silenceremove=start_periods=1:start_threshold={thr}dB:start_silence=0.02,areverse,silenceremove=start_periods=1:start_threshold={thr}dB:start_silence=0.02,areverse"
    if tempo != 1.0: af = f"atempo={tempo}," + af
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", p, "-af", af, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]); return np.frombuffer(raw, np.float32).copy()
def rms(x):
    a = x[np.abs(x) > 0.01]; return float(np.sqrt((a ** 2).mean())) if len(a) else 1e-6
nl = lambda n: load(f"{HERE}/nl/{n}.mp3", TEMPO); ar = lambda n: load(f"{HERE}/boek-audio/{n}.mp3", 1.0, -32)
TARGET = rms(nl("intro")); fit = lambda x: x * (TARGET / rms(x))
# (id, clip, pauze ervoor in s)
SEQ = [("intro", nl("intro"), 0.35), ("zes", nl("zes"), 0.35)]
for k, f in (("alif", "01"), ("daal", "08"), ("dhaal", "09"), ("raa", "10"), ("zay", "11"), ("waaw", "26")):
    SEQ.append(("L_" + k, ar(f"Page5-{f}"), 0.3 if k == "alif" else 0.12))
SEQ += [("s3a", nl("kaba1"), 0.4), ("w3a", ar("Page33-13"), 0.3), ("s3b", nl("kaba2"), 0.35), ("w3b", ar("Page29-05"), 0.35),
        ("s4a", nl("mim1"), 0.4), ("w4a", ar("Page33-15"), 0.35), ("s4b", nl("mim2"), 0.35), ("w4b", ar("Page32-23"), 0.35),
        ("s5", nl("daal"), 0.4), ("w5", ar("Page33-23"), 0.35), ("slot", nl("slot"), 0.45)]
out = []; t = 0.0; tl = {}
for k, x, gap in SEQ:
    x = fit(x)
    t += gap; out.append(np.zeros(int(gap * SR), np.float32)); tl[k] = [round(t, 3), round(t + len(x) / SR, 3)]
    out.append(x); t += len(x) / SR
tail = 1.2; out.append(np.zeros(int(tail * SR), np.float32)); t += tail
y = np.clip(np.concatenate(out), -1, 1)
tl["_totaal"] = round(t, 3)
json.dump(tl, open(f"{HERE}/timeline.json", "w"), indent=1)
json.dump({"w3a": {"key": "dhanb", "letter": "ba"}, "w3b": {"key": "iqtarib", "letter": "ba"},
           "w4a": {"key": "najm", "letter": "miem"}, "w4b": {"key": "yawm", "letter": "miem"}, "w5": {"key": "zaytun", "letter": "noen"}},
          open(f"{HERE}/woorden.json", "w"), indent=1)
os.makedirs(f"{HERE}/../uit", exist_ok=True)
raw = f"{HERE}/_tmp.raw"; y.astype("<f4").tofile(raw)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw, "-af", "loudnorm=I=-18:TP=-2:LRA=7", "-ar", "44100", "-b:a", "192k", f"{HERE}/../uit/voiceover.mp3"], check=True)
os.remove(raw); print(json.dumps(tl))
