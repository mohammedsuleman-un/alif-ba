# Alif Ba Korani - uitlegvideo Les 6 (bladzijde 10: de fathah). Pillow -> FFmpeg, crème/goud-huisstijl zoals les 1-4.
# Arabische tekst komt uitsluitend uit glyphs/*.png (echte Unicode, door Edge gerenderd met Amiri; zie maak_glyphs.py) en uit de originele
# bladzijde (pagina-13.jpg). Er wordt geen Arabisch in Pillow getypt of door AI gegenereerd. Geluid: uit/voiceover.mp3 (zie build_audio.py).
#
# Gebruik:  python render_les06.py [--stil T [T..]] [--van A --tot B]     (zonder opties: volledige video)
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
UIT = os.path.join(HERE, "..", "uit"); os.makedirs(UIT, exist_ok=True)
FB, FR = "C:/Windows/Fonts/ArialNova-Bold.ttf", "C:/Windows/Fonts/ArialNova.ttf"
W, H, FPS = 1920, 1080, 30
BG = (255, 251, 240); GOLD = (201, 150, 24); GOLD_D = (158, 112, 10); GOLD_L = (244, 214, 120); INK = (43, 38, 30); RED = (214, 32, 74)
AUDIO = os.path.join(UIT, "voiceover.mp3")
TL = json.load(open(os.path.join(HERE, "timeline.json"))); TOTAAL = TL["_totaal"]
def S(k): return TL[k][0]
def E(k): return TL[k][1]

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def seg(t, a, b): return ease((t - a) / (b - a)) if b > a else (1.0 if t >= a else 0.0)
def lerp(a, b, k): return a + (b - a) * k
def win(t, a, b, f=0.35): return clamp(min((t - a) / f, (b - t) / f))
def pulse(t, a, b, f=0.12): return clamp(min((t - a) / f, (b - t) / f)) if b > a else 0
_fc = {}
def font(sz, bold=True):
    k = (sz, bold)
    if k not in _fc: _fc[k] = ImageFont.truetype(FB if bold else FR, sz)
    return _fc[k]
def text_c(d, xy, txt, f, fill, anchor="mm"):
    if fill[3] > 0: d.text(xy, txt, font=f, fill=fill, anchor=anchor)

# ---------------------------------------------------------------- Arabische plaatjes
_gc = {}
def GL(name, s=1.0):
    k = (name, round(s, 3))
    if k not in _gc:
        im = Image.open(os.path.join(HERE, "glyphs", name + ".png")).convert("RGBA")
        if s != 1.0: im = im.resize((int(im.width * s), int(im.height * s)), Image.LANCZOS)
        _gc[k] = im
    return _gc[k]
_glow = {}
def glow_of(name, s):
    k = (name, round(s, 3))
    if k not in _glow:
        a = GL(name, s).getchannel("A").point(lambda v: 255 if v > 40 else 0)
        pad = 40; big = Image.new("L", (a.width + 2 * pad, a.height + 2 * pad), 0); big.paste(a, (pad, pad))
        g = big.filter(ImageFilter.GaussianBlur(16)).point(lambda v: min(255, int(v * 1.6)))
        im = Image.new("RGBA", big.size, GOLD_L + (0,)); im.putalpha(g.point(lambda v: int(v * 0.85)))
        _glow[k] = im
    return _glow[k]
def paste_c(base, im, cx, cy, alpha=1.0, dx=0, dy=0):
    if im is None: return
    if alpha < 1.0:
        im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * alpha)))
    base.alpha_composite(im, (int(cx - im.width / 2 + dx), int(cy - im.height / 2 + dy)))
def reveal(im, p, soft=70):
    """schrijf-animatie van rechts naar links (Arabische schrijfrichting)"""
    if p <= 0: return None
    a = np.array(im.getchannel("A"), dtype=np.float32); h, w = a.shape
    front = w + soft - p * (w + 2 * soft)
    m = np.clip((np.arange(w, dtype=np.float32)[None, :] - front) / soft, 0, 1)
    out = im.copy(); out.putalpha(Image.fromarray((a * m).astype(np.uint8))); return out
def letter_cx(k, i):
    """middelpunt van letter i in het woordplaatje (uit het goud-laagje)"""
    key = ("cx", k, i)
    if key not in _gc:
        bb = GL(f"w_{k}_g{i}").getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox(); _gc[key] = ((bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2)
    return _gc[key]
CUR = [None]
def new_ov():
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); CUR[0] = ov; return ov, ImageDraw.Draw(ov, "RGBA")
def blend_layer(x0, y0, x1, y1, painter):
    """tekenen met echte alfa-menging (ImageDraw op RGBA overschrijft i.p.v. mengt)"""
    x0, y0, x1, y1 = int(x0), int(y0), int(x1) + 1, int(y1) + 1
    tmp = Image.new("RGBA", (x1 - x0, y1 - y0), (0, 0, 0, 0)); painter(ImageDraw.Draw(tmp), x0, y0)
    CUR[0].alpha_composite(tmp, (x0, y0))
def ring(d, x, y, r, a, w=6, col=GOLD):
    if a <= 0: return
    def p(t, ox, oy):
        t.ellipse([x - r * 1.4 - ox, y - r * 1.4 - oy, x + r * 1.4 - ox, y + r * 1.4 - oy], fill=(*GOLD_L, int(60 * a)))
        t.ellipse([x - r - ox, y - r - oy, x + r - ox, y + r - oy], outline=(*col, int(255 * a)), width=w)
    blend_layer(x - r * 1.5, y - r * 1.5, x + r * 1.5, y + r * 1.5, p)
def pen(d, x, y, a, r=14):
    if a <= 0: return
    def p(t, ox, oy):
        for rr, al in ((r * 2.4, 50), (r * 1.6, 100)): t.ellipse([x - rr - ox, y - rr - oy, x + rr - ox, y + rr - oy], fill=(*GOLD, int(al * a)))
        t.ellipse([x - r - ox, y - r - oy, x + r - ox, y + r - oy], fill=(*GOLD_D, int(255 * a)))
    blend_layer(x - r * 2.5, y - r * 2.5, x + r * 2.5, y + r * 2.5, p)
def arrow_left(d, x1, x0, y, col, w=8, hd=26):
    d.line([(x1, y), (x0 + hd, y)], fill=col, width=w)
    d.polygon([(x0, y), (x0 + hd * 1.5, y - hd * 0.8), (x0 + hd * 1.5, y + hd * 0.8)], fill=col)

# ---------------------------------------------------------------- bladzijde
PAGE = Image.open(os.path.join(HERE, "pagina-13.jpg")).convert("RGB"); PW, PH = PAGE.size
PAD = 1100
PADDED = Image.new("RGB", (PW + 2 * PAD, PH + 2 * PAD), BG); PADDED.paste(PAGE, (PAD, PAD))
VX, VY, VW, VH = 760, 40, 1120, 1000
COLX = (0.7307, 0.5832, 0.4408, 0.2847, 0.1338)
ROWY = ((.2633, .0990), (.3889, .0906), (.5024, .0906), (.6196, .0906), (.7331, .0918), (.8514, .0906))
TILES = [(COLX[c], ROWY[r][0], 0.1321, ROWY[r][1]) for r in range(6) for c in range(5)]       # tegel 1..30 (rechts naar links, boven naar onder)
TILE = {"katab": TILES[4], "dhahab": TILES[5], "akal": TILES[7], "dakhal": TILES[8]}
EXPL = (0.04, 0.025, 0.92, 0.205)                                                                   # uitleg bovenaan
def cam_xy(t, keys):
    for (t0, c0), (t1, c1) in zip(keys, keys[1:]):
        if t0 <= t <= t1:
            e = ease((t - t0) / (t1 - t0)) if c0 != c1 else 0
            return tuple(lerp(a, b, e) for a, b in zip(c0, c1))
    return keys[-1][1] if t > keys[-1][0] else keys[0][1]
FULL = (PW / 2, PH / 2, VH / PH); CAM_TOP = (PW / 2, PH * 0.17, 1.30)
def page_view(t, keys, extra):
    cx, cy, s = cam_xy(t, keys)
    l, tp = cx - VW / (2 * s) + PAD, cy - VH / (2 * s) + PAD
    view = PADDED.resize((VW, VH), Image.LANCZOS, box=(l, tp, l + VW / s, tp + VH / s)).convert("RGBA")
    ov = Image.new("RGBA", (VW, VH), (0, 0, 0, 0)); d = ImageDraw.Draw(ov, "RGBA")
    def P(px, py): return (VW / 2 + (px - cx) * s, VH / 2 + (py - cy) * s)
    def box(rect, a, wd=6):
        x, y, w, h = rect; x0, y0 = P(x * PW - 6, y * PH - 6); x1, y1 = P((x + w) * PW + 6, (y + h) * PH + 6)
        d.rounded_rectangle([x0, y0, x1, y1], radius=16, outline=(*GOLD, int(255 * a)), width=wd, fill=(*GOLD_L, int(95 * a)))
    extra(t, box); view.alpha_composite(ov); return view

# ---------------------------------------------------------------- kader
def balken(img):
    d = ImageDraw.Draw(img)
    for i in range(14):
        col = tuple(int(lerp(a, b, i / 13)) for a, b in zip(GOLD, GOLD_L))
        d.line([(0, i), (W, i)], fill=col); d.line([(0, H - 1 - i), (W, H - 1 - i)], fill=col)
def kop(d, titel, a=1.0):
    A = lambda v: int(255 * v * a)
    text_c(d, (170, 62), "LES 9", font(40), (*GOLD_D, A(.9)), "lm")
    text_c(d, (W - 170, 62), "De sukoon", font(32, False), (*INK, A(.75)), "rm")
    if titel: text_c(d, (W / 2, 78), titel, font(66), (*GOLD_D, A(1)))

