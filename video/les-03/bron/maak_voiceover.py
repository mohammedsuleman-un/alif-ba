# Monteert de voice-over: Nederlandse zinnen (ElevenLabs George, bron/nl/) + ORIGINELE Arabische boekopnames
# (letternamen uit Page5, voorbeeldwoorden volgens woorden.json). Er is geen Arabisch gegenereerd.
# Schrijft uit/voiceover.mp3, uit/tijden.json en uit/cues.json.
import json, os, subprocess, re
HERE = os.path.dirname(os.path.abspath(__file__)); ROOT = os.path.abspath(os.path.join(HERE, "..", "..", ".."))
UIT = os.path.join(HERE, "..", "uit"); TMP = os.path.join(UIT, "_onderdelen"); os.makedirs(TMP, exist_ok=True)
WOORDEN = json.load(open(os.path.join(HERE, "woorden.json"), encoding="utf-8"))
LETTERAUDIO = {"ba": "audio/Page5-02.mp3", "ta": "audio/Page5-03.mp3", "ayn": "audio/Page5-18.mp3", "ha": "audio/Page5-27.mp3"}
TEKST = {"s1a": "In de vorige les hebben we geleerd hoe letters eruitzien aan het begin van een woord.",
 "s1b": "Vandaag leren we hoe letters eruitzien in het midden van een woord. Veel letters worden hier aan beide kanten verbonden.",
 "s2a": "Kijk eens naar deze letter.", "s2b": "Wanneer deze letter aan beide kanten wordt verbonden, verandert de vorm. Het puntje onder de letter blijft op dezelfde plaats.",
 "s3a": "Ook bij deze letter verandert de vorm wanneer deze aan beide kanten wordt verbonden.", "s3b": "De twee puntjes boven de letter blijven hetzelfde.",
 "s4a": "Bij sommige letters verandert de vorm nog meer. Kijk goed naar deze letter.", "s4b": "In het midden van een woord ziet deze er heel anders uit, maar het blijft dezelfde letter.",
 "s5a": "Ook deze letter krijgt een bijzondere vorm wanneer hij aan beide kanten wordt verbonden.", "s5b": "Kijk goed naar het verschil.",
 "s6": "Onthoud goed: een letter kan er in het midden van een woord anders uitzien, maar het blijft dezelfde letter. Let goed op de vorm en de puntjes. Probeer nu alle letters op deze bladzijde te herkennen."}
def run(*a): subprocess.run(a, check=True, capture_output=True)
def dur(f): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).decode())
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse"
def prep(src, out, ss=None, to=None, gain_target=-21.0):
    pre = []
    if ss is not None: pre += ["-ss", f"{ss:.3f}"]
    if to is not None: pre += ["-to", f"{to:.3f}"]
    tmp = out + ".tmp.wav"
    run("ffmpeg", "-y", "-hide_banner", "-loglevel", "error", *pre, "-i", src, "-ac", "1", "-ar", "44100", "-af", TRIM, tmp)
    o = subprocess.run(["ffmpeg", "-hide_banner", "-i", tmp, "-af", "volumedetect", "-f", "null", "-"], capture_output=True, text=True).stderr
    mean = float(re.search(r"mean_volume: (-?[0-9.]+) dB", o).group(1))
    d0 = dur(tmp)
    run("ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-i", tmp, "-af", f"volume={gain_target - mean:.2f}dB,alimiter=limit=0.95:level=false,afade=t=in:d=0.02,afade=t=out:st={d0 - 0.05:.3f}:d=0.05", out)
    os.remove(tmp)
SEQ = []   # (sleutel, bronbestand, ss, to, pauze_na)
def nl(k, pause): SEQ.append((k, os.path.join(HERE, "nl", k + ".mp3"), None, None, pause))
def ar(k, src, pause, ss=None, to=None): SEQ.append((k, src if os.path.isabs(src) else os.path.join(ROOT, src), ss, to, pause))
HOLD = 2.7
nl("s1a", 0.45); nl("s1b", 0.9)
for i, (n, s_a, s_b) in enumerate((("ba", "s2a", "s2b"), ("ta", "s3a", "s3b"), ("ayn", "s4a", "s4b"), ("ha", "s5a", "s5b"))):
    nl(s_a, 0.3); ar("ar_" + n, LETTERAUDIO[n], 0.5); nl(s_b, 0.55)
    w = WOORDEN[n]
    if w.get("audio"): ar("w_" + n, w["audio"], HOLD, w.get("start"), w.get("end"))
    else: SEQ.append(("w_" + n, None, None, None, HOLD))     # geen originele opname: woord blijft stil in beeld (1,4 s)
nl("s6", 0.0)
t = 0.25; TM = {}; parts = []
for k, src, ss, to, pause in SEQ:
    if src is None: TM[k] = [round(t, 3), round(t + 1.4, 3)]; t += 1.4 + pause; continue
    out = os.path.join(TMP, k + ".wav"); prep(src, out, ss, to)
    d = dur(out); TM[k] = [round(t, 3), round(t + d, 3)]; parts.append((out, t)); t += d + pause
TM["hold"] = HOLD; TM["titel_uit"] = 3.0; TM["pagina_in"] = 0.2
TM["eind_tekst"] = round(TM["s6"][1] - 2.3, 3)
total = t
# monteren: stilte-bestand + overlays
cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "lavfi", "-t", f"{total + 1:.2f}", "-i", "anullsrc=r=44100:cl=mono"]
for p, _ in parts: cmd += ["-i", p]
flt = ";".join(f"[{i+1}]adelay={int(s*1000)}:all=1[a{i}]" for i, (_, s) in enumerate(parts))
flt += ";[0]" + "".join(f"[a{i}]" for i in range(len(parts))) + f"amix=inputs={len(parts)+1}:normalize=0:duration=first[m]"
cmd += ["-filter_complex", flt, "-map", "[m]", "-ac", "1", "-c:a", "libmp3lame", "-b:a", "192k", os.path.join(UIT, "voiceover.mp3")]
run(*cmd)
# cues: tijd van een sleutelwoord binnen een Nederlandse zin (evenredig met de tekstpositie)
def at(k, kw):
    a, b = TM[k]; txt = TEKST[k]; i = txt.lower().find(kw.lower()); return round(a + (b - a) * i / len(txt), 2)
CUE = {"scene2": {"begin": TM["ar_ba"][1] + 0.25, "mid": at("s2b", "verandert"), "dots": at("s2b", "Het puntje")},
       "scene3": {"begin": at("s3a", "verandert"), "mid": at("s3a", "beide"), "dots": at("s3b", "twee")},
       "scene4": {"begin": TM["ar_ayn"][1] + 0.25, "mid": at("s4b", "In het midden"), "pop": at("s4b", "heel anders")},
       "scene5": {"begin": at("s5a", "krijgt"), "mid": at("s5a", "beide"), "verschil": at("s5b", "Kijk")}}
json.dump(TM, open(os.path.join(UIT, "tijden.json"), "w"), indent=1); json.dump(CUE, open(os.path.join(UIT, "cues.json"), "w"), indent=1)
print("totaal", round(total, 2), "s"); print(json.dumps(TM))
