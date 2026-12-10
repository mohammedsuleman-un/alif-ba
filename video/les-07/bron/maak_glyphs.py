# Arabische tekst -> transparante PNG's, gerenderd door Edge (echte Arabische shaping + Amiri = lettertype van de app).
# Alle lagen hebben een IDENTIEKE layout (niet-getoonde delen zijn transparant), zodat letters verbonden blijven bij markeren
# en het klinkerteken los te animeren is. Geen Arabisch getypt in Pillow en niets door een AI-afbeeldingsgenerator.
import os, subprocess, html, concurrent.futures as cf
HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "glyphs", "_raw"); os.makedirs(OUT, exist_ok=True); FIN = os.path.join(HERE, "glyphs")
FONT = "file:///C:/Windows/Fonts/tradbdo.ttf"   # Traditional Arabic Bold: vlakke naskh zoals in het boek, tekens liggen strak op de letter (Amiri laat ze in woorden zweven)
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
INK, GOLD, RED, TR = "#2b261e", "#c99618", "#d6204a", "rgba(0,0,0,0)"
FA, KA = "\u064E", "\u0650"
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
def split(name, w_name, b_name):   # -> (basis-alpha, teken-alpha)
    a_w, a_b = np.array(A(w_name), np.float32), np.array(A(b_name), np.float32)
    return Image.fromarray(a_b.astype(np.uint8)), Image.fromarray(np.clip(a_w - a_b, 0, 255).astype(np.uint8))
def clusters(L, vis, with_mark):    # L=[(letter, teken)], vis = index van zichtbaar cluster (of None = alle)
    out = []
    for j, (c, m) in enumerate(L):
        col = INK if (vis is None or vis == j) else TR
        out.append((c, col))
        if m and (with_mark or vis is not None and vis != j): out.append((m, col))
    return out
LET = {"ba": "ب", "ta": "ت", "dja": "ج"}
LAYOUT = {}
for k, ch in LET.items():
    job(f"{k}_f_w", [(ch, INK), (FA, INK)], 470, 520, 820); job(f"{k}_k_w", [(ch, INK), (KA, INK)], 470, 520, 820); job(f"{k}_b", [(ch, INK)], 470, 520, 820)
job("bi_w", [("ب", INK), (KA, INK)], 470, 900, 820); job("bi_b", [("ب", INK)], 470, 900, 820)
job("bii_w", [("ب", INK), (KA, INK), ("ي", INK)], 470, 900, 820); job("bii_b", [("ب", INK), ("ي", INK)], 470, 900, 820)
WORDS = {"alima": [("ع", FA), ("ل", KA), ("م", FA)], "sami3a": [("س", FA), ("م", KA), ("ع", FA)],
         "shariba": [("ش", FA), ("ر", KA), ("ب", FA)], "amila": [("ع", FA), ("م", KA), ("ل", FA)]}
for k, L in WORDS.items():
    for i, (c, m) in enumerate(L):
        job(f"w_{k}_{i}w", clusters(L, i, True), 440, 1300, 700); job(f"w_{k}_{i}b", clusters(L, i, False), 440, 1300, 700)
        job(f"s_{k}_{i}w", [(c, INK), (m, INK)], 420, 460, 640); job(f"s_{k}_{i}b", [(c, INK)], 420, 460, 640)
with cf.ThreadPoolExecutor(4) as ex: list(ex.map(lambda a: shot(*a), JOBS))
def save(n, im): im.save(os.path.join(FIN, n + ".png"))
# De fathah staat in dit lettertype ver boven de letter: elk streepje omlaag tot er nog een kleine ruimte over is (zoals les 6).
from scipy import ndimage as nd
GAP = 0.035
def lower(mark, base, size):
    m = np.array(mark); B = np.array(base) > 40
    lab, n = nd.label(m > 0, structure=np.ones((3, 3))); out = np.zeros_like(m)
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i); x0, x1, top, bot = xs.min(), xs.max(), ys.min(), ys.max()
        r = int(size * 0.17)   # ook de punten van de letter ernaast tellen mee, zodat de fathah er duidelijk BOVEN blijft
        below = np.nonzero(B[top:, max(0, x0 - r):x1 + r + 1].any(axis=1))[0]
        gap = (top + below[0] - bot) if len(below) and (ys.size > 200) else 0
        dy = max(0, int(gap - size * GAP))
        out[ys + dy, xs] = np.maximum(out[ys + dy, xs], m[ys, xs])
    return Image.fromarray(out)
for k in LET:
    b, mf = split(k, f"{k}_f_w", f"{k}_b"); _, mk = split(k, f"{k}_k_w", f"{k}_b")
    mf = lower(mf, b, 470)
    save(f"{k}_ink", tint(b, hexrgb(INK))); save(f"{k}_gold", tint(b, hexrgb(GOLD))); save(f"{k}_F", tint(mf, hexrgb(RED))); save(f"{k}_K", tint(mk, hexrgb(RED)))
b, m = split("bi", "bi_w", "bi_b"); save("bi_ink", tint(b, hexrgb(INK))); save("bi_mark", tint(m, hexrgb(RED)))
b0 = np.array(A("bii_b"), np.float32); w0 = np.array(A("bii_w"), np.float32)
save("bii_ink", tint(Image.fromarray(b0.astype(np.uint8)), hexrgb(INK))); save("bii_mark", tint(Image.fromarray(np.clip(w0 - b0, 0, 255).astype(np.uint8)), hexrgb(RED)))
for k, L in WORDS.items():
    tot = None
    heel = Image.fromarray(np.max([np.array(A(f"w_{k}_{j}b")) for j in range(3)], axis=0))
    for i in range(3):
        b, m = split(k, f"w_{k}_{i}w", f"w_{k}_{i}b")
        if L[i][1] == FA: m = lower(m, heel, 440)
        save(f"w_{k}_L{i}ink", tint(b, hexrgb(INK))); save(f"w_{k}_L{i}gold", tint(b, hexrgb(GOLD)))
        tot = np.array(m, np.uint16) if tot is None else np.maximum(tot, np.array(m, np.uint16))
        b, m = split(k, f"s_{k}_{i}w", f"s_{k}_{i}b")
        if L[i][1] == FA: m = lower(m, b, 420)
        save(f"s_{k}_{i}ink", tint(b, hexrgb(INK))); save(f"s_{k}_{i}gold", tint(b, hexrgb(GOLD))); save(f"s_{k}_{i}mark", tint(m, hexrgb(RED)))
    save(f"w_{k}_marks", tint(Image.fromarray(tot.astype(np.uint8)), hexrgb(RED)))
print("ok", len(JOBS))
