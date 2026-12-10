# Monteert voice-over les 9: Nederlandse zinnen (George, ElevenLabs, nl/*.mp3) + ORIGINELE Arabische boekopnames (boek-audio/Page9-NN.mp3,
# uitgeknipt op de leesgedeelten die in de tegelopname zelf zitten: eerst de leesgedeelten, dan het hele woord). Niets Arabisch door AI.
# Schrijft ../uit/voiceover.mp3 en timeline.json.
import json, os, subprocess, numpy as np
HERE = os.path.dirname(os.path.abspath(__file__)); SR = 44100; NL_TEMPO = 1.12
def load(p, af=None):
    cmd = ["ffmpeg", "-v", "error", "-i", p] + (["-af", af] if af else []) + ["-f", "f32le", "-ac", "1", "-ar", str(SR), "-"]
    return np.frombuffer(subprocess.check_output(cmd), np.float32).copy()
def rms(x):
    a = x[np.abs(x) > 0.01]; return float(np.sqrt((a ** 2).mean())) if len(a) else 1e-6
# Arabische woorden (fathah, kasrah, dammah, soekoen, koran) in de Nederlandse zinnen = Arabisch ingesproken George-opnames (nl/ar_woord/).
# (begin, eind, opname) in seconden van de onbewerkte zin, afgelezen uit de golfvorm (chk_knip.png).
F, K, D, S_, Q = "1-fathah", "2-kasrah", "3-dammah", "4-sukoon", "koran"
VERVANG = {
 "intro": [(1.765, 2.34, F), (2.675, 3.22, K), (3.57, 4.30, D), (6.915, 7.60, S_)],
 "s2a": [(0.150, 0.725, S_), (2.42, 2.865, Q)], "s2b": [(0.600, 1.165, S_)], "s3": [(1.040, 1.575, S_)],
 "s5": [(0.640, 1.255, S_), (2.905, 3.52, S_)], "s6": [(1.740, 2.40, S_)], "s7": [(1.405, 1.845, S_)], "s8": [(0.940, 1.430, S_)],
}
def trim(x, thr=0.012, pad=0.015):
    i = np.nonzero(np.abs(x) > thr)[0]; return x[max(0, i[0] - int(pad * SR)): i[-1] + int(pad * SR)]
def fade(x, ms=8):
    n = int(SR * ms / 1000); x = x.copy(); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x
def tempo(x):
    p = subprocess.run(["ffmpeg", "-v", "error", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", "-", "-af", f"atempo={NL_TEMPO}", "-f", "f32le", "-"], input=x.astype("<f4").tobytes(), capture_output=True, check=True)
    return np.frombuffer(p.stdout, np.float32).copy()
def nl(n):                                            # Nederlandse stukken op tempo, Arabische woorden op eigen tempo
    x = load(f"{HERE}/nl/{n}.mp3"); ref = rms(x); delen = []; vorig = 0; gap = np.zeros(int(0.045 * SR), np.float32)
    for a, b, w in VERVANG.get(n, []):
        stuk = x[vorig:int(a * SR)]
        if len(stuk) > SR // 20: delen += [fade(tempo(stuk)), gap]
        o = trim(load(f"{HERE}/nl/ar_woord/{w}.mp3")); delen += [fade(o * (ref / rms(o))), gap]; vorig = int(b * SR)
    if len(x) - vorig > SR // 20: delen.append(fade(tempo(x[vorig:])))
    return np.concatenate(delen)
def ar(file, a, b):                                   # knip uit originele opname (seconden), korte fade tegen klikjes
    x = load(f"{HERE}/boek-audio/Page9-{file:02d}.mp3"); x = x[int(a * SR):int(b * SR)].copy()
    n = int(0.012 * SR); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n); return x
TARGET = rms(nl("intro")); fit = lambda x: x * (TARGET / rms(x))
sil = lambda s: np.zeros(int(s * SR), np.float32)
# Knippen (bestand, van, tot) uit seg.json (stiltedetectie) en gecontroleerd met spraakherkenning, zie README
CUT = {
 "amr":   (4, 0.09, 0.69),   # أَمْ  (leesgedeelte van أَمْرُ)
 "tahta-1": (5, 0.13, 0.73), "tahta-2": (5, 1.17, 1.60), "tahta-w": (5, 2.19, 3.23),
 "inda-1": (2, 0.04, 0.77), "inda-2": (2, 1.03, 1.54), "inda-w": (2, 1.98, 3.10),
 "maryama-1": (6, 0.07, 0.94), "maryama-2": (6, 1.09, 1.78), "maryama-3": (6, 1.91, 2.68), "maryama-w": (6, 3.30, 4.97),
 "yalamu-1": (23, 0.14, 0.94), "yalamu-2": (23, 1.27, 1.97), "yalamu-3": (23, 2.14, 2.85), "yalamu-w": (23, 3.24, 5.08),
 "minkum-1": (11, 0.17, 1.02), "minkum-2": (11, 1.36, 2.03), "minkum-w": (11, 2.69, 4.15),
}
# (id, bron, pauze ervoor in s); bron = "nl:naam" | "ar" | "stil:duur"
SEQ = [("s1", "nl:intro", 0.6), ("s2a", "nl:s2a", 0.5), ("s2b", "nl:s2b", 0.3),
 ("s3", "nl:s3", 0.7), ("amr-hold", "stil:1.0", 0), ("amr", "ar", 0.0), ("in-hold", "stil:1.4", 0), ("us-hold", "stil:1.4", 0),
 ("s4", "nl:s4", 0.5), ("f-amr", "ar:amr", 0.9), ("f-in", "stil:0.6", 0), ("f-us", "stil:0.6", 0),
 ("s5", "nl:s5", 0.6), ("tahta-1", "ar", 1.1), ("tahta-2", "ar", 0.35), ("tahta-w", "ar", 0.6), ("tahta-rep", "stil:1.0", 0),
 ("s6", "nl:s6", 0.6),
 ("inda-1", "ar", 1.1), ("inda-2", "ar", 0.3), ("inda-w", "ar", 0.5), ("inda-rep", "stil:0.6", 0),
 ("maryama-1", "ar", 1.1), ("maryama-2", "ar", 0.3), ("maryama-3", "ar", 0.3), ("maryama-w", "ar", 0.5), ("maryama-rep", "stil:0.6", 0),
 ("yalamu-1", "ar", 1.1), ("yalamu-2", "ar", 0.3), ("yalamu-3", "ar", 0.3), ("yalamu-w", "ar", 0.5), ("yalamu-rep", "stil:0.6", 0),
 ("s7", "nl:s7", 0.6), ("minkum-1", "ar", 1.1), ("minkum-2", "ar", 0.3), ("minkum-w", "ar", 0.5), ("minkum-rep", "stil:1.2", 0),
 ("s8", "nl:s8", 0.6)]
out = []; t = 0.0; tl = {}
for k, src, gap in SEQ:
    if src.startswith("stil"): x = sil(float(src.split(":")[1]))
    elif src.startswith("nl"): x = fit(nl(src.split(":")[1]))
    else: x = fit(ar(*CUT[src.split(":")[1] if ":" in src else k]))
    out.append(sil(gap)); t += gap; tl[k] = [round(t, 3), round(t + len(x) / SR, 3)]; out.append(x); t += len(x) / SR
tail = 3.2; out.append(sil(tail)); t += tail; tl["_totaal"] = round(t, 3)
y = np.clip(np.concatenate(out), -1, 1)
json.dump(tl, open(f"{HERE}/timeline.json", "w"), indent=1)
os.makedirs(f"{HERE}/../uit", exist_ok=True)
tmp = f"{HERE}/_tmp.raw"; y.astype("<f4").tofile(tmp)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(SR), "-ac", "1", "-i", tmp, "-af", "loudnorm=I=-18:TP=-2:LRA=7", "-ar", "44100", "-b:a", "192k", f"{HERE}/../uit/voiceover.mp3"], check=True)
os.remove(tmp); print(json.dumps(tl))
