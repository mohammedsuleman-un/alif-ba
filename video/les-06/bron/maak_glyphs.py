# Arabische tekst -> transparante PNG's, gerenderd door Edge (echte Arabische shaping + Amiri, het lettertype van de app/het boek).
# Niets wordt getypt in Pillow of door AI gegenereerd. Fathah = rood (zoals in het boek), letter = inkt of goud.
# Chromium kleurt een klinkerteken met de kleur van de letter eronder. Daarom: render ook dezelfde tekst ZONDER fathah ("_nm");
# wat extra is (losse samenhangende vlekken die niet overlappen met de letters) = de fathah-maskers -> die worden rood gemaakt.
# Per woord: "r_i" (alle letters inkt, letter i onzichtbaar) + "g_i" (alleen letter i in goud) -> letters blijven verbonden.
import os, subprocess, html
import numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "glyphs"); RAW = os.path.join(OUT, "raw"); os.makedirs(RAW, exist_ok=True)
FONT = "file:///" + os.path.join(HERE, "amiri-arabic-700.woff2").replace("\\", "/")
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
INK, GOLD, TR = "#2b261e", "#c99618", "rgba(0,0,0,0)"; REDRGB = (214, 32, 74)
FA = "\u064E"; ALIF = "ا"

def page(body, w, h):
    return f"""<!doctype html><html><head><meta charset=utf-8><style>
@font-face{{font-family:A;src:url({FONT})}}
html,body{{margin:0;background:transparent}}
#c{{width:{w}px;height:{h}px;display:flex;align-items:center;justify-content:center;font-family:A;direction:rtl;white-space:nowrap}}
</style></head><body><div id=c><div>{body}</div></div></body></html>"""

def shot(name, body, w, h):
    f = os.path.join(RAW, name + ".html"); png = os.path.join(RAW, name + ".png")
    open(f, "w", encoding="utf8").write(page(body, w, h))
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", f"--screenshot={png}", f"--window-size={w},{h}", "--default-background-color=00000000",
                    "--hide-scrollbars", "--force-device-scale-factor=1", "--virtual-time-budget=2000", "file:///" + f.replace("\\", "/")],
                   check=True, capture_output=True)

def sp(txt, col, size): return f'<span style="color:{col};font-size:{size}px;line-height:1.6">{html.escape(txt)}</span>'
def word(letters, size, cols, with_fa=True): return "".join(sp(l + (FA if with_fa else ""), c, size) for l, c in zip(letters, cols))

def raw(n): return Image.open(os.path.join(RAW, n + ".png")).convert("RGBA")
def mark_mask(with_n, nm_n):
    """fathah-masker: samenhangende vlekken in de tekst-mét-fathah die niet overlappen met de tekst-zonder-fathah"""
    A = np.array(raw(with_n).getchannel("A")) > 40; B = np.array(raw(nm_n).getchannel("A")) > 40
    lab, n = nd.label(A, structure=np.ones((3, 3)))
    keep = np.zeros_like(A)
    for i in range(1, n + 1):
        comp = lab == i
        if not (comp & nd.binary_dilation(B, iterations=1)).any(): keep |= comp
    return nd.binary_dilation(keep, iterations=2), int(lab.max()), n
def shifts_for(M, nm_n, size):
    """per fathah: hoeveel pixels omlaag zodat er nog maar een kleine ruimte boven de letter is"""
    B = np.array(raw(nm_n).getchannel("A")) > 40
    lab, n = nd.label(M, structure=np.ones((3, 3))); out = []
    for i in range(1, n + 1):
        ys, xs = np.nonzero(lab == i); x0, x1, top, bot = xs.min(), xs.max(), ys.min(), ys.max()
        below = np.nonzero(B[top:, x0:x1 + 1].any(axis=1))[0]
        gap = (top + below[0] - bot) if len(below) else 0
        out.append((lab == i, max(0, int(gap - size * GAP))))
    return out
def lower(a, SH):
    src = a.copy(); a = a.copy()
    for comp, dy in SH: a[comp & (src[..., 3] > 0), 3] = 0
    for comp, dy in SH:
        ys, xs = np.nonzero(comp & (src[..., 3] > 0))
        a[ys + dy, xs] = src[ys, xs]
    return a
GAP = 0.035
def finish(name, M, SH, only_marks=False):
    im = raw(name); a = np.array(im)
    m = M
    if only_marks: a[..., 3] = np.where(m, a[..., 3], 0)
    a[m, 0], a[m, 1], a[m, 2] = REDRGB
    Image.fromarray(lower(a, SH)).save(os.path.join(OUT, name + ".png"))

S = 300
LET = {"ba": "ب", "ta": "ت", "dja": "ج", "kaf": "ك"}
for k, c in LET.items():
    shot(f"{k}_zonder", sp(c, INK, S), 520, 520)
    shot(f"{k}_met", sp(c + FA, INK, S), 520, 520)
    shot(f"{k}_goud", sp(c + FA, GOLD, S), 520, 520)
    M, _, _ = mark_mask(f"{k}_met", f"{k}_zonder")
    Image.fromarray(np.array(raw(f"{k}_zonder"))).save(os.path.join(OUT, f"{k}_zonder.png"))
    SH = shifts_for(M, f"{k}_zonder", S); print(k, "omlaag:", [d for _, d in SH])
    finish(f"{k}_met", M, SH); finish(f"{k}_goud", M, SH)
    mk = np.array(raw(f"{k}_met")); mk[..., 3] = np.where(M, mk[..., 3], 0); mk[M, 0], mk[M, 1], mk[M, 2] = REDRGB
    Image.fromarray(lower(mk, SH)).save(os.path.join(OUT, f"{k}_mark.png"))
# ba + alif (lange klank): de alif krijgt geen teken
shot("baa_nm", sp("ب" + ALIF, INK, S), 700, 520); shot("baa_lang", sp("ب" + FA + ALIF, INK, S), 700, 520); shot("baa_goud", sp("ب" + FA + ALIF, GOLD, S), 700, 520)
M, _, _ = mark_mask("baa_lang", "baa_nm"); SH = shifts_for(M, "baa_nm", S); finish("baa_lang", M, SH); finish("baa_goud", M, SH)
mk = np.array(raw("baa_lang")); mk[..., 3] = np.where(M, mk[..., 3], 0); mk[M, 0], mk[M, 1], mk[M, 2] = REDRGB
Image.fromarray(lower(mk, SH)).save(os.path.join(OUT, "baa_mark.png"))

WORDS = {"katab": ["ك", "ت", "ب"], "dhahab": ["ذ", "ه", "ب"], "dakhal": ["د", "خ", "ل"], "akal": ["أ", "ك", "ل"]}
WS = 420; CW, CH = 1400, 900
for k, ls in WORDS.items():
    n = len(ls)
    shot(f"w_{k}", word(ls, WS, [INK] * n), CW, CH); shot(f"w_{k}_nm", word(ls, WS, [INK] * n, False), CW, CH)
    M, _, nc = mark_mask(f"w_{k}", f"w_{k}_nm"); print(k, "fathah-vlekken:", len(np.unique(nd.label(M)[0])) - 1)
    SH = shifts_for(M, f"w_{k}_nm", WS); print(k, "omlaag:", [d for _, d in SH])
    finish(f"w_{k}", M, SH)
    for i in range(n):
        shot(f"w_{k}_g{i}", word(ls, WS, [GOLD if j == i else TR for j in range(n)]), CW, CH); finish(f"w_{k}_g{i}", M, SH)
        shot(f"w_{k}_r{i}", word(ls, WS, [TR if j == i else INK for j in range(n)]), CW, CH); finish(f"w_{k}_r{i}", M, SH)
print("ok")
