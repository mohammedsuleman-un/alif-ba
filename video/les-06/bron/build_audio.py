# Monteert de voice-over van les 6: Nederlandse zinnen (George, ElevenLabs) + ORIGINELE boekopnames (boek-audio/, uit de app-map audio/).
# Schrijft ../uit/voiceover.mp3 en timeline.json (start/eind van elk onderdeel, voor de renderer). Geen Arabisch door ElevenLabs.
import json, os, subprocess, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 44100
def load(p):
    raw = subprocess.check_output(["ffmpeg", "-v", "error", "-i", p, "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]); return np.frombuffer(raw, np.float32).copy()
def rms(x):
    a = x[np.abs(x) > 0.01]; return float(np.sqrt((a ** 2).mean())) if len(a) else 1e-6
def trim(x, thr=0.01, pad=0.03):
    idx = np.nonzero(np.abs(x) > thr)[0]; return x[max(0, idx[0] - int(pad * SR)): idx[-1] + int(pad * SR)]
def fade(x, ms=12):
    n = int(SR * ms / 1000); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x
nl = lambda n: load(f"{HERE}/nl/{n}.mp3")
def ar(f, a=None, b=None):
    x = load(f"{HERE}/boek-audio/{f}.mp3")
    if a is not None: x = x[int((a - 0.04) * SR): int((b + 0.06) * SR)]
    return fade(x)
TARGET = rms(nl("intro")); fit = lambda x: x * (TARGET / rms(x))
# Het woord "fathah" in de Nederlandse zinnen wordt vervangen door de goedgekeurde Arabisch ingesproken opname (nl/fathah_ar.mp3, George).
# Begin en eind (s) van het woord in elke zin, afgelezen uit de golfvorm (99 = tot het einde van de zin).
FATHAH = {"intro": (2.75, 99), "klank": (0.595, 99), "s3": (0.163, 0.652), "s5": (1.600, 99), "s6": (0.958, 1.378)}
def zin(n):
    x = nl(n)
    if n not in FATHAH: return fit(x)
    ws, we = FATHAH[n]
    i = int(ws * SR); j = min(len(x), int(we * SR))
    x = fit(x); w = trim(load(f"{HERE}/nl/fathah_ar.mp3"), 0.012, 0.02); w = fade(w * (rms(x) / rms(w)), 8)
    gap = np.zeros(int(0.045 * SR), np.float32)
    delen = [fade(x[:i], 8), gap, w] + ([gap, fade(x[j:], 8)] if j < len(x) else [])
    return np.concatenate(delen)
# originele opnames: Page6-xx = bladzijde 10 (letter, letter, letter, hele woord); H2-fatha-NN = letter met fathah (alfabetvolgorde)
CL = {
 "name-ba": fit(trim(ar("Page4-02"))),
 "f-ba": fit(trim(ar("H2-fatha-02"))), "f-ta": fit(trim(ar("H2-fatha-03"))), "f-dja": fit(trim(ar("H2-fatha-05"))),
 "katab-1": fit(ar("Page6-05", .50, .88)), "katab-2": fit(ar("Page6-05", 1.60, 2.00)), "katab-3": fit(ar("Page6-05", 2.455, 3.17)), "katab-w": fit(ar("Page6-05", 3.98, 5.28)),
 "dhahab-1": fit(ar("Page6-06", 1.078, 1.887)), "dhahab-2": fit(ar("Page6-06", 2.47, 3.06)), "dhahab-3": fit(ar("Page6-06", 3.54, 4.177)), "dhahab-w": fit(ar("Page6-06", 5.03, 6.64)),
 "dakhal-1": fit(ar("Page6-09", .754, 1.60)), "dakhal-2": fit(ar("Page6-09", 1.93, 2.84)), "dakhal-3": fit(ar("Page6-09", 3.18, 3.94)), "dakhal-w": fit(ar("Page6-09", 4.52, 6.06)),
 "akal-1": fit(ar("Page6-08", .23, .70)), "akal-2": fit(ar("Page6-08", 1.41, 1.81)), "akal-3": fit(ar("Page6-08", 2.24, 2.96)), "akal-w": fit(ar("Page6-08", 3.59, 4.86)),
}
SEQ = [("intro", zin("intro"), 0.3),
 ("s2", zin("s2"), 0.3),
 ("naam", zin("naam"), 0.35), ("name-ba", CL["name-ba"], 0.1),
 ("klank", zin("klank"), 0.3), ("f-ba", CL["f-ba"], 0.1),
 ("f-ta", CL["f-ta"], 0.4), ("f-dja", CL["f-dja"], 0.4),
 ("s3", zin("s3"), 0.5), ("kort", CL["f-ba"], 0.45), ("lang", CL["name-ba"], 0.5),
 ("s4", zin("s4"), 0.5), ("katab-1", CL["katab-1"], 0.5), ("katab-2", CL["katab-2"], 0.4), ("katab-3", CL["katab-3"], 0.4), ("katab-w", CL["katab-w"], 0.5),
 ("s5", zin("s5"), 0.5)]
for w in ("dhahab", "dakhal", "akal"):
    for i in (1, 2, 3): SEQ.append((f"{w}-{i}", CL[f"{w}-{i}"], (0.5 if w == "dhahab" else 1.3) if i == 1 else 0.35))
    SEQ.append((f"{w}-w", CL[f"{w}-w"], 0.4))
SEQ += [("s6", zin("s6"), 0.7)]
out = []; t = 0.0; tl = {}
for k, x, gap in SEQ:
    t += gap; out.append(np.zeros(int(gap * SR), np.float32)); tl[k] = [round(t, 3), round(t + len(x) / SR, 3)]
    out.append(x); t += len(x) / SR
tail = 1.9; out.append(np.zeros(int(tail * SR), np.float32)); t += tail
y = np.clip(np.concatenate(out), -1, 1); tl["_totaal"] = round(t, 3)
json.dump(tl, open(f"{HERE}/timeline.json", "w"), indent=1)
os.makedirs(f"{HERE}/../uit", exist_ok=True)
raw = f"{HERE}/_tmp.raw"; y.astype("<f4").tofile(raw)
subprocess.check_call(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", raw, "-b:a", "192k", f"{HERE}/../uit/voiceover.mp3"])
os.remove(raw); print("totaal", tl["_totaal"], "s")
