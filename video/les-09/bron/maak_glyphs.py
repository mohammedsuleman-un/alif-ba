# Les 9 (sukoon): Arabische tekst -> transparante PNG's via Edge (echte shaping, Amiri = lettertype van de app/boek). Niets getypt in Pillow.
# Sukoon altijd rood (masker = verschil tussen tekst mét en zónder sukoon); letters die klinken goud; letters blijven verbonden
# (elke letter+klinkerteken is een eigen span met dezelfde font, Chromium verbindt over spans heen).
import os, subprocess, html, sys
import numpy as np
from PIL import Image
from scipy import ndimage as nd
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "glyphs"); RAW = os.path.join(OUT, "raw"); os.makedirs(RAW, exist_ok=True)
FONT = "file:///" + os.path.join(HERE, "amiri-arabic-700.woff2").replace("\\", "/")
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
INK, GOLD, TR = "#2b261e", "#c99618", "rgba(0,0,0,0)"; REDRGB = (214, 32, 74)
M = {"F": "\u064E", "K": "\u0650", "D": "\u064F", "S": "\u06E1", "": ""}   # S = gebogen Koran-sukoon (zoals de woorden in het boek)
SUK_O = "\u0652"                                                          # kleine cirkel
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
                    "--hide-scrollbars", "--force-device-scale-factor=1", "--virtual-time-budget=2000", "file:///" + f.replace("\\", "/")], check=True, capture_output=True)
def sp(txt, col, size): return f'<span style="color:{col};font-size:{size}px;line-height:1.7">{html.escape(txt)}</span>'
def raw(n): return Image.open(os.path.join(RAW, n + ".png")).convert("RGBA")
def mask(with_n, nm_n):
    A = np.array(raw(with_n).getchannel("A")) > 40; B = np.array(raw(nm_n).getchannel("A")) > 40
    lab, n = nd.label(A, structure=np.ones((3, 3))); keep = np.zeros_like(A)
    for i in range(1, n + 1):
        comp = lab == i
        if not (comp & nd.binary_dilation(B, iterations=1)).any(): keep |= comp
    return nd.binary_dilation(keep, iterations=2)
def finish(name, Mk, dest=None):
    a = np.array(raw(name)); a[Mk, 0], a[Mk, 1], a[Mk, 2] = REDRGB
    Image.fromarray(a).save(os.path.join(OUT, (dest or name) + ".png"))

# (letter, teken) per cluster; marks: F fathah, K kasrah, D dammah, S sukoon, "" geen. parts = leesgedeelten (indexen)
WORDS = {
 "tahta":  ([("ت", "F"), ("ح", "S"), ("ت", "F")], [[0, 1], [2]]),
 "inda":   ([("ع", "K"), ("ن", "S"), ("د", "F")], [[0, 1], [2]]),
 "maryama":([("م", "F"), ("ر", "S"), ("ي", "F"), ("م", "F")], [[0, 1], [2], [3]]),
 "yalamu": ([("ي", "F"), ("ع", "S"), ("ل", "F"), ("م", "D")], [[0, 1], [2], [3]]),
 "minkum": ([("م", "K"), ("ن", "S"), ("ك", "D"), ("م", "S")], [[0, 1], [2, 3]]),
 "amr":    ([("أ", "F"), ("م", "S")], [[0], [1]]),
 "in":     ([("إ", "K"), ("ن", "S")], [[0], [1]]),
 "us":     ([("أ", "D"), ("س", "S")], [[0], [1]]),
}
def cl(l, m, nosuk=False): return l + ("" if (nosuk and m == "S") else M[m])
WS = int(sys.argv[1]) if len(sys.argv) > 1 else 400; CW, CH = 1700, 760
ONLY = os.environ.get('ONLY', '')
for k, (cs, parts) in ({} if ONLY == 'tek' else WORDS).items():
    n = len(cs)
    def body(cols, nosuk=False): return "".join(sp(cl(l, m, nosuk), c, WS) for (l, m), c in zip(cs, cols))
    shot(f"w_{k}", body([INK] * n), CW, CH); shot(f"w_{k}_nm", body([INK] * n, True), CW, CH)
    Mk = mask(f"w_{k}", f"w_{k}_nm"); finish(f"w_{k}", Mk)
    shot(f"w_{k}_gold", body([GOLD] * n), CW, CH); finish(f"w_{k}_gold", Mk)
    for j, pt in enumerate(parts):
        shot(f"p_{k}_{j}_g", body([GOLD if i in pt else TR for i in range(n)]), CW, CH); finish(f"p_{k}_{j}_g", Mk)
        shot(f"p_{k}_{j}_r", body([TR if i in pt else INK for i in range(n)]), CW, CH); finish(f"p_{k}_{j}_r", Mk)
    # alleen het sukoon-masker (rood) voor extra oplichten
    a = np.array(raw(f"w_{k}")); a[..., 3] = np.where(Mk, a[..., 3], 0); a[Mk, 0], a[Mk, 1], a[Mk, 2] = REDRGB
    Image.fromarray(a).save(os.path.join(OUT, f"w_{k}_suk.png"))
    print(k, "sukoon-vlekken:", nd.label(Mk)[1])
# tekens groot en rood: gebogen (Koran) en cirkel; op een tatweel + op letters (voorbeelden mْ nْ sْ)
for nm, txt in (("tek_koran", "ـ" + M["S"]), ("tek_cirkel", "ـ" + SUK_O)):
    shot(nm, sp(txt, INK, 460), 800, 900); shot(nm + "_nm", sp("ـ", INK, 460), 800, 900)
    finish(nm, mask(nm, nm + "_nm"))
    a = np.array(raw(nm)); a[..., 3] = np.where(mask(nm, nm + "_nm"), a[..., 3], 0); a[mask(nm, nm + "_nm"), 0:3] = REDRGB
    Image.fromarray(a).save(os.path.join(OUT, nm + "_suk.png"))
for k, l in (() if ONLY == 'tek' else (("m", "م"), ("n", "ن"), ("s", "س"))):
    for sk, mk in (("k", M["S"]), ("c", SUK_O)):
        nm = f"let_{k}_{sk}"; shot(nm, sp(l + mk, INK, 380), 700, 700); shot(nm + "_nm", sp(l, INK, 380), 700, 700)
        finish(nm, mask(nm, nm + "_nm"))
print("ok")
