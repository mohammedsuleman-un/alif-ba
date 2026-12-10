# Arabische tekst -> transparante PNG's, gerenderd door Edge (echte Arabische shaping + Amiri = lettertype van de app).
# Alle lagen hebben een IDENTIEKE layout (niet-getoonde delen zijn transparant), zodat letters verbonden blijven bij markeren
# en het klinkerteken los te animeren is. Geen Arabisch getypt in Pillow en niets door een AI-afbeeldingsgenerator.
import os, subprocess, html, concurrent.futures as cf
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "glyphs", "_raw"); os.makedirs(OUT, exist_ok=True); FIN = os.path.join(HERE, "glyphs")
FONT = "file:///C:/Windows/Fonts/tradbdo.ttf"   # Traditional Arabic Bold: vlakke naskh zoals in het boek, tekens liggen strak op de letter (Amiri laat ze in woorden zweven)
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
INK, GOLD, RED, TR = "#2b261e", "#c99618", "#d6204a", "rgba(0,0,0,0)"
FA, KA, DA = "َ", "ِ", "ُ"
def page(spans, size, w, h):
    body = "".join(f'<span style="color:{c};font-size:{size}px;line-height:1.6">{html.escape(t)}</span>' for t, c in spans)
    return f"""<!doctype html><html><head><meta charset=utf-8><style>@font-face{{font-family:A;src:url({FONT})}}
html,body{{margin:0;background:transparent}}#c{{width:{w}px;height:{h}px;display:flex;align-items:center;justify-content:center;font-family:A;direction:rtl;white-space:nowrap;font-variant-ligatures:none;font-feature-settings:'liga' 0,'clig' 0,'rlig' 0,'dlig' 0,'calt' 0}}</style></head>
<body><div id=c><div>{body}</div></div></body></html>"""
def shot(name, spans, size, w, h):
    f = os.path.join(OUT, name + ".html"); png = os.path.join(OUT, name + ".png")
    open(f, "w", encoding="utf8").write(page(spans, size, w, h))
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", f"--user-data-dir={os.path.join(OUT,'_prof_'+name)}", f"--screenshot={png}", f"--window-size={w},{h}", "--default-background-color=00000000",
                    "--hide-scrollbars", "--force-device-scale-factor=1", "--virtual-time-budget=2000", "file:///" + f.replace("\\", "/")], check=True, capture_output=True)
    subprocess.run(["cmd","/c","rmdir","/s","/q",os.path.join(OUT,'_prof_'+name)], capture_output=True)

# Chrome kleurt een klinkerteken altijd met de kleur van zijn letter. Daarom: per letter (cluster) twee ruwe renders in inkt -
# 'met' (letter + teken) en 'basis' (alleen letter); alle andere clusters zijn transparant (identieke layout). Het teken = met - basis.
from PIL import Image
import numpy as np
JOBS = []
def job(*a): JOBS.append(a)
def tint(alpha, col):
    r = Image.new("RGBA", alpha.size, col); r.putalpha(alpha); return r
def A(n): return Image.open(os.path.join(OUT, n + ".png")).convert("RGBA").getchannel("A")
def hexrgb(h): return tuple(int(h[i:i+2], 16) for i in (1, 3, 5))
def split(name, w_name, b_name):   # -> (basis-alpha, teken-alpha); restjes door verschoven letterranden worden verwijderd
    from scipy import ndimage as ndi
    a_w, a_b = np.array(A(w_name), np.float32), np.array(A(b_name), np.float32)
    diff = np.clip(a_w - a_b, 0, 255)
    near = ndi.binary_dilation(a_b > 60, iterations=14)
    lab, n = ndi.label(diff > 90)
    keep = np.zeros_like(diff, bool)
    for i in range(1, n + 1):
        comp = lab == i
        if comp.sum() >= 250 and (comp & ~near).sum() > 0.6 * comp.sum(): keep |= ndi.binary_dilation(comp, iterations=2)
    return Image.fromarray(a_b.astype(np.uint8)), Image.fromarray((diff * keep).astype(np.uint8))
def clusters(L, vis, with_mark):    # L=[(letter, teken)], vis = index van zichtbaar cluster (of None = alle)
    out = []
    for j, (c, m) in enumerate(L):
        col = INK if (vis is None or vis == j) else TR
        out.append((c, col))
        if m and (with_mark or vis is not None and vis != j): out.append((m, col))
    return out
LET = {"ba": "ب", "ta": "ت", "dja": "ج"}
for k, ch in LET.items():
    for m, sfx in ((FA, "f"), (KA, "k"), (DA, "d")): job(f"{k}_{sfx}_w", [(ch, INK), (m, INK)], 470, 520, 820)
    job(f"{k}_b", [(ch, INK)], 470, 520, 820)
job("bu_b", [("ب", INK)], 470, 900, 820); job("bu_w", [("ب", INK), (DA, INK)], 470, 900, 820)
job("buu_b", [("ب", INK), ("و", INK)], 470, 900, 820); job("buu_w", [("ب", INK), (DA, INK), ("و", INK)], 470, 900, 820)
job("waw_b", [("و", INK)], 470, 520, 820)
Q = {"kutiba": [("ك", DA), ("ت", KA), ("ب", FA)], "khuliqa": [("خ", DA), ("ل", KA), ("ق", FA)],
     "duriba": [("ض", DA), ("ر", KA), ("ب", FA)], "jumi3a": [("ج", DA), ("م", KA), ("ع", FA)],
     "kabura": [("ك", FA), ("ب", DA), ("ر", FA)], "yahabu": [("ي", FA), ("ه", FA), ("ب", DA)]}
WORDS = Q
for k, L in WORDS.items():
    for i, (c, m) in enumerate(L):
        job(f"w_{k}_{i}w", clusters(L, i, True), 440, 1300, 700); job(f"w_{k}_{i}b", clusters(L, i, False), 440, 1300, 700)
        job(f"s_{k}_{i}w", [(c, INK), (m, INK)], 420, 460, 640); job(f"s_{k}_{i}b", [(c, INK)], 420, 460, 640)
with cf.ThreadPoolExecutor(4) as ex: list(ex.map(lambda a: shot(*a), JOBS))
def save(n, im): im.save(os.path.join(FIN, n + ".png"))
for k in LET:
    b, mf = split(k, f"{k}_f_w", f"{k}_b"); _, mk = split(k, f"{k}_k_w", f"{k}_b"); _, md = split(k, f"{k}_d_w", f"{k}_b")
    save(f"{k}_ink", tint(b, hexrgb(INK))); save(f"{k}_gold", tint(b, hexrgb(GOLD))); save(f"{k}_F", tint(mf, hexrgb(RED))); save(f"{k}_K", tint(mk, hexrgb(RED))); save(f"{k}_D", tint(md, hexrgb(RED)))
b, m = split("bu", "bu_w", "bu_b"); save("bu_ink", tint(b, hexrgb(INK))); save("bu_mark", tint(m, hexrgb(RED)))
b0 = np.array(A("buu_b"), np.float32); w0 = np.array(A("buu_w"), np.float32)
save("buu_ink", tint(Image.fromarray(b0.astype(np.uint8)), hexrgb(INK))); save("buu_mark", tint(Image.fromarray(np.clip(w0 - b0, 0, 255).astype(np.uint8)), hexrgb(RED)))
save("waw_ink", tint(A("waw_b"), hexrgb(INK)))
for k, L in WORDS.items():
    tot = None
    for i in range(3):
        b, m = split(k, f"w_{k}_{i}w", f"w_{k}_{i}b")
        save(f"w_{k}_L{i}ink", tint(b, hexrgb(INK))); save(f"w_{k}_L{i}gold", tint(b, hexrgb(GOLD)))
        tot = np.array(m, np.uint16) if tot is None else np.maximum(tot, np.array(m, np.uint16))
        save(f"w_{k}_M{i}", tint(m, hexrgb(RED)))
        b, m = split(k, f"s_{k}_{i}w", f"s_{k}_{i}b")
        save(f"s_{k}_{i}ink", tint(b, hexrgb(INK))); save(f"s_{k}_{i}gold", tint(b, hexrgb(GOLD))); save(f"s_{k}_{i}mark", tint(m, hexrgb(RED)))
    save(f"w_{k}_marks", tint(Image.fromarray(tot.astype(np.uint8)), hexrgb(RED)))
import verlaag_tekens  # fathah/dammah dicht op de letter
print("ok", len(JOBS))
