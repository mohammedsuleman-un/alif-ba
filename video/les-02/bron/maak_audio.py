# Zet de voice-over van les 2 in elkaar: Nederlandse zinnen (ElevenLabs, stem George) + ORIGINELE Arabische opnames uit het boek.
# Schrijft ../uit/voiceover.mp3 en tijdlijn.json (begin/eind van elk stuk, gebruikt door render_les02.py).
import json, os, subprocess
HERE = os.path.dirname(os.path.abspath(__file__)); UIT = os.path.join(HERE, "..", "uit"); TMP = os.path.join(HERE, "_tmp")
os.makedirs(TMP, exist_ok=True)
NL = lambda n: os.path.join(HERE, "nl", n + ".mp3")
BK = lambda n: os.path.join(HERE, "boek-audio", n + ".mp3")
# (naam, bestand, soort, stilte ervoor, stilte erna)    soort: nl | letter | woord | stil
SEQ = [
  ("n1", NL("n1"), "nl", 0.5, 0.7),
  # baa
  ("b1", NL("b1"), "nl", 0, 0.25), ("ar_ba", BK("Page2-02"), "letter", 0, 0.35), ("b2", NL("b2"), "nl", 0, 3.0), ("w_ba", BK("Page13-20"), "woord", 0, 1.0),
  # taa
  ("c1", NL("c1"), "nl", 0, 0.25), ("ar_ta", BK("Page2-03"), "letter", 0, 0.35), ("c2", NL("c2"), "nl", 0, 3.0), ("w_ta", BK("Page10-04"), "woord", 0, 1.0),
  # 'ayn
  ("d1", NL("d1"), "nl", 0, 0.25), ("ar_ayn", BK("Page2-18"), "letter", 0, 0.35), ("d2", NL("d2"), "nl", 0, 3.0), ("w_ayn", BK("Page10-12"), "woord", 0, 1.0),
  # letters die niet doorverbinden
  ("e1", NL("e1"), "nl", 0, 0.5),
  ("ar_alif", BK("Page2-01"), "letter", 0, 0.7), ("ar_dal", BK("Page2-08"), "letter", 0, 0.7), ("ar_ra", BK("Page2-10"), "letter", 0, 0.7), ("ar_waw", BK("Page2-26"), "letter", 0, 0.6),
  ("e2", NL("e2"), "nl", 0, 3.0), ("w_waw", BK("Page13-01"), "woord", 0, 1.2),
  # afsluiting
  ("f", NL("f"), "nl", 0, 1.2),
]
def run(*a): subprocess.run(a, check=True, capture_output=True)
def dur(f): return float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).decode().strip())
TRIM = "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.04,areverse,"
def sil(sec, name):
    f = os.path.join(TMP, name + ".wav"); run("ffmpeg", "-y", "-f", "lavfi", "-i", "anullsrc=r=44100:cl=mono", "-t", f"{sec:.3f}", f); return f
files, tl, t = [], [], 0.0
for i, (name, src, kind, pre, post) in enumerate(SEQ):
    w = os.path.join(TMP, name + ".wav")
    run("ffmpeg", "-y", "-i", src, "-af", TRIM + "loudnorm=I=-18:TP=-2:LRA=7", "-ar", "44100", "-ac", "1", w)
    if pre: files.append(sil(pre, f"pre{i}")); t += pre
    d = dur(w); files.append(w); tl.append({"naam": name, "soort": kind, "start": round(t, 3), "eind": round(t + d, 3)}); t += d
    if post: files.append(sil(post, f"post{i}")); t += post
lst = os.path.join(TMP, "lijst.txt")
open(lst, "w").write("".join(f"file '{os.path.basename(f)}'\n" for f in files))
run("ffmpeg", "-y", "-f", "concat", "-safe", "0", "-i", lst, "-c:a", "libmp3lame", "-b:a", "192k", os.path.join(UIT, "voiceover.mp3"))
json.dump({"duur": round(t, 3), "stukken": tl}, open(os.path.join(HERE, "tijdlijn.json"), "w", encoding="utf-8"), indent=1, ensure_ascii=False)
print(round(t, 2)); [print(x["naam"], x["start"], x["eind"]) for x in tl]
