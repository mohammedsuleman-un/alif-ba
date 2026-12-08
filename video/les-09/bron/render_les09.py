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


# ---------------------------------------------------------------- bladzijde 13 (coördinaten uit book-data.js, p13_xx)
COLX = (0.7358, 0.5866, 0.4357, 0.2864, 0.1355)
ROWY = ((.2609, .1014), (.3877, .0918), (.5036, .0918), (.6208, .0918), (.7355, .0918), (.8539, .0906))
TILES = [(COLX[c], ROWY[r][0], 0.1321, ROWY[r][1]) for r in range(6) for c in range(5)]
TILE = {"tahta": TILES[4], "inda": TILES[1], "maryama": TILES[5], "yalamu": TILES[22], "minkum": TILES[10]}
EXPL = (0.03, 0.02, 0.94, 0.185)
CAM_TOP = (PW / 2, PH * 0.15, 1.30)
SUKRED = (214, 32, 74)
P = lambda k, n: f"{n}"
# ---------------------------------------------------------------- woordlagen
_bb = {}
def bbox(name):
    if name not in _bb: _bb[name] = GL(name).getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
    return _bb[name]
def wcenter(k): b = bbox(f"w_{k}"); return ((b[0] + b[2]) / 2, (b[1] + b[3]) / 2)
def put(ov, name, k, cx, cy, s, alpha=1.0, dx=0, dy=0):
    """leg laag 'name' (zelfde canvas als w_k) zodat het midden van het woord op (cx,cy) staat"""
    wx, wy = wcenter(k); im = GL(name, s)
    paste_c(ov, im, cx - (wx - 850) * s, cy - (wy - 380) * s, alpha, dx, dy)
def put_glow(ov, name, k, cx, cy, s, alpha, col=None):
    wx, wy = wcenter(k); g = glow_of(name, s)
    if col:
        a = np.array(g); a[..., 0], a[..., 1], a[..., 2] = col; g = Image.fromarray(a)
    paste_c(ov, g, cx - (wx - 850) * s, cy - (wy - 380) * s, alpha)
def word_state(ov, k, cx, cy, s, act, a=1.0, whole=0.0, nparts=2):
    """act = index van het lichtende leesgedeelte (goud), of None; whole = alles goud (0..1)"""
    if whole > 0:
        put_glow(ov, f"w_{k}_gold", k, cx, cy, s, whole * a * 0.8); put(ov, f"w_{k}_gold", k, cx, cy, s, whole * a); return
    if act is None: put(ov, f"w_{k}", k, cx, cy, s, a); return
    put(ov, f"p_{k}_{act}_r", k, cx, cy, s, a)
    put_glow(ov, f"p_{k}_{act}_g", k, cx, cy, s, a * 0.9); put(ov, f"p_{k}_{act}_g", k, cx, cy, s, a)
def part_x(k, j, cx, s):
    b = bbox(f"p_{k}_{j}_g"); wx, _ = wcenter(k); return cx + ((b[0] + b[2]) / 2 - wx) * s, (b[0] - wx) * s + cx, (b[2] - wx) * s + cx
def brackets(d, k, nparts, cx, cy, s, a, active=None):
    """streepje onder elk leesgedeelte + scheidingslijn tussen de gedeelten"""
    _, y0 = wcenter(k); b = bbox(f"w_{k}"); yb = cy + (b[3] - wcenter(k)[1]) * s + 30
    for j in range(nparts):
        mx, x0, x1 = part_x(k, j, cx, s); on = 1.0 if active == j else 0.0
        col = GOLD_D if on else GOLD_L
        d.rounded_rectangle([x0 + 8, yb, x1 - 8, yb + 12], radius=6, fill=(*col, int(255 * a)))
    for j in range(nparts - 1):
        _, x0, x1 = part_x(k, j, cx, s); _, y0b, y1b = part_x(k, j + 1, cx, s)
        xm = (x0 + y1b) / 2
        d.line([(xm, cy - 250 * s), (xm, yb + 12)], fill=(*GOLD, int(70 * a)), width=2)
def suk_glow(ov, k, cx, cy, s, a, t):
    put_glow(ov, f"w_{k}_suk", k, cx, cy, s, a * (0.55 + 0.35 * math.sin(t * 6)), SUKRED)
    put(ov, f"w_{k}_suk", k, cx, cy, s, a)

def kopje(d, a=1.0, sub="De sukoon"):
    A = lambda v: int(255 * v * a)
    text_c(d, (170, 62), "LES 9", font(40), (*GOLD_D, A(.9)), "lm")
    text_c(d, (W - 170, 62), sub, font(32, False), (*INK, A(.75)), "rm")
def titel(d, txt, a=1.0): text_c(d, (W / 2, 120), txt, font(62), (*GOLD_D, int(255 * a)))
def side(d, a, txt1, txt2=None, col=INK):
    pass

# ---------------------------------------------------------------- A: intro (bladzijde, inzoomen op uitleg)
BA = S("s2a") - 0.25
def scene_intro(t):
    ov, d = new_ov()
    keys = [(0, FULL), (0.9, FULL), (2.6, CAM_TOP), (BA + 1, CAM_TOP)]
    def extra(t, box):
        w = seg(t, 2.4, 3.0)
        if w > 0: box(EXPL, w * (0.7 + 0.3 * math.sin(t * 5)))
    view = page_view(t, keys, extra); ov.paste(view, (VX, VY))
    CX = 380
    text_c(d, (CX, 200), "LES 9", font(84), (*GOLD_D, 255)); d.rounded_rectangle([CX - 90, 262, CX + 90, 268], radius=3, fill=(*GOLD, 255))
    text_c(d, (CX, 360), "De sukoon", font(72), (*INK, 255))
    k = seg(t, 1.4, 2.2)
    text_c(d, (CX, 470), "een nieuw teken", font(46, False), (*INK, int(255 * k)))
    z = seg(t, 5.2, 6.0)
    text_c(d, (CX, 660), "Een letter", font(48), (*SUKRED, int(255 * z))); text_c(d, (CX, 725), "zonder klinker", font(48), (*SUKRED, int(255 * z)))
    return ov


_tk = {}
def tek_img(nm, only_mark=False):
    """teken (rood) boven een korte lijn, zoals bovenaan bladzijde 13; samengesteld uit de echte glyphs"""
    k = (nm, only_mark)
    if k in _tk: return _tk[k]
    im = GL(nm); a = np.array(im); al = a[..., 3] > 40
    ys = np.where(al.any(axis=1))[0]; red = (a[..., 0] > 150) & (a[..., 1] < 90) & al
    ry = np.where(red.any(axis=1))[0]; rx = np.where(red.any(axis=0))[0]
    mark = im.crop((rx.min() - 4, ry.min() - 4, rx.max() + 5, ry.max() + 5))
    inkm = al & ~red; iy = np.where(inkm.any(axis=1))[0]; ix = np.where(inkm.any(axis=0))[0]
    bar = im.crop((ix.min() - 2, iy.min() - 2, ix.max() + 3, iy.max() + 3))
    sc = 2.0; mark = mark.resize((int(mark.width * sc), int(mark.height * sc)), Image.LANCZOS); bar = bar.resize((int(bar.width * sc * 1.3), int(bar.height * sc * 0.7)), Image.LANCZOS)
    cv = Image.new("RGBA", (bar.width + 80, mark.height + bar.height + 70), (0, 0, 0, 0))
    cv.alpha_composite(mark, ((cv.width - mark.width) // 2, 0))
    if not only_mark: cv.alpha_composite(bar, ((cv.width - bar.width) // 2, mark.height + 70))
    _tk[k] = cv; return cv
def glow_of_im(im):
    a = im.getchannel("A").point(lambda v: 255 if v > 40 else 0); pad = 40
    big = Image.new("L", (a.width + 2 * pad, a.height + 2 * pad), 0); big.paste(a, (pad, pad))
    g = big.filter(ImageFilter.GaussianBlur(16)).point(lambda v: min(255, int(v * 1.6)))
    o = Image.new("RGBA", big.size, (255, 120, 140, 0)); o.putalpha(g.point(lambda v: int(v * 0.7))); return o

# ---------------------------------------------------------------- B: twee schrijfwijzen + voorbeelden
BB = S("s3") - 0.4
def scene_tekens(t):
    ov, d = new_ov(); kopje(d); titel(d, "De sukoon staat boven de letter")
    s0 = S("s2a"); s2 = S("s2b")
    for nm, x, lab, ta in (("tek_koran", 1330, "In de Koran: klein gebogen teken", s0 + 0.9), ("tek_cirkel", 590, "In andere boeken: klein rondje", s0 + 3.6)):
        a = seg(t, ta, ta + 0.5)
        if a <= 0: continue
        y = 400; pu = 0.55 + 0.35 * math.sin((t - ta) * 5)
        im = tek_img(nm)
        mk = tek_img(nm, True)
        paste_c(ov, glow_of_im(mk), x, y, a * pu)
        paste_c(ov, im, x, y, a)
        text_c(d, (x, 640), lab, font(40, False), (*INK, int(235 * a)))
    eq = seg(t, s0 + 5.6, s0 + 6.1)
    text_c(d, (960, 410), "=", font(120), (*GOLD_D, int(255 * eq)))
    # voorbeelden mْ nْ sْ  (verschijnen bij "Een letter met sukoon ...")
    for i, k in enumerate(("m", "n", "s")):
        a = seg(t, s2 - 0.6 + i * 0.7, s2 - 0.1 + i * 0.7)
        if a <= 0: continue
        x = (1330, 960, 590)[i]
        paste_c(ov, GL(f"let_{k}_k", 0.5), x, 850, a)
    ex = seg(t, s2 - 0.7, s2 - 0.2) 
    if ex > 0:
        pass
    return ov

# ---------------------------------------------------------------- C: letters samenbrengen
def merge_row(ov, d, k, y, s, t, appear, mergeA, mergeB, hot0, hot1, a_tot=1.0):
    """losse letters (eerste goud, tweede inkt+rode sukoon) -> samen; hot0..hot1 = originele klank (alles goud)"""
    a = seg(t, appear, appear + 0.5) * a_tot
    if a <= 0: return
    m = seg(t, mergeA, mergeB); dx = (1 - m) * 190
    hot = pulse(t, hot0, hot1, 0.12) if hot1 > hot0 else 0
    if hot > 0: word_state(ov, k, 960, y, s, None, a, whole=hot)
    else:
        put(ov, f"p_{k}_0_g", k, 960, y, s, a * (1 - 0.0), dx, 0)           # eerste letter, goud
        put(ov, f"p_{k}_0_r", k, 960, y, s, a, -dx, 0)                     # tweede letter, inkt + rode sukoon
    pl = seg(t, appear + 0.3, appear + 0.7) * (1 - m) * a_tot
    text_c(d, (960, y), "+", font(90), (*GOLD_D, int(255 * pl)))
    # onderschrift
    return a
def scene_samen(t):
    ov, d = new_ov(); kopje(d); titel(d, "Lees samen met de klank ervoor")
    s0 = S("s3")
    ys = (340, 610, 870); s = 0.36
    merge_row(ov, d, "amr", ys[0], s, t, s0 + 1.0, S("amr-hold") + 0.15, S("amr-hold") + 0.85, S("amr"), E("amr"))
    merge_row(ov, d, "in", ys[1], s, t, E("amr") + 0.15, S("in-hold") + 0.35, S("in-hold") + 0.95, 0, 0)
    merge_row(ov, d, "us", ys[2], s, t, S("in-hold") + 1.2, S("us-hold") + 0.35, S("us-hold") + 0.95, 0, 0)
    return ov

# ---------------------------------------------------------------- D: vinger
def finger(d, cx, cy, openp, a):
    A = lambda v: int(v * a)
    skin, edge = (255, 218, 178), GOLD_D
    d.rounded_rectangle([cx - 110, cy + 20, cx + 110, cy + 190], radius=60, fill=(*skin, A(255)), outline=(*edge, A(255)), width=5)
    for j in range(3):
        x = cx - 60 + j * 55 - 55
        d.rounded_rectangle([x - 28, cy - 10, x + 28, cy + 50], radius=28, fill=(*skin, A(255)), outline=(*edge, A(255)), width=4)
    kx, ky = cx + 82, cy + 30
    ang = math.radians(lerp(105, 0, openp)); L = 150
    ex, ey = kx - math.sin(ang) * L, ky - math.cos(ang) * L
    d.line([(kx, ky), (ex, ey)], fill=(*edge, A(255)), width=64); d.line([(kx, ky), (ex, ey)], fill=(*skin, A(255)), width=54)
    d.ellipse([ex - 27, ey - 27, ex + 27, ey + 27], fill=(*skin, A(255)), outline=(*edge, A(255)), width=4)
    d.ellipse([kx - 27, ky - 27, kx + 27, ky + 27], fill=(*skin, A(255)))
BD = S("s5") - 0.4
BC = S("s4") - 0.4
def scene_vinger(t):
    ov, d = new_ov(); kopje(d); titel(d, "Geen extra klinker, niet rekken")
    s0 = S("s4")
    xs = {"amr": 1380, "in": 960, "us": 540}
    act = {"amr": (S("f-amr") - 0.9, E("f-amr") + 0.2), "in": (S("f-in"), E("f-in")), "us": (S("f-us"), E("f-us"))}
    for k in ("amr", "in", "us"):
        a = seg(t, s0 + 0.2, s0 + 0.7)
        a0, a1 = act[k]; on = pulse(t, a0, a1, 0.15)
        if k == "amr": on = pulse(t, S("f-amr"), E("f-amr"), 0.1)
        word_state(ov, k, xs[k], 400, 0.34, None, a, whole=on)
        if on > 0: ring(d, xs[k], 410, 150, on * 0.9, 5)
    # vinger: open bij de eerste letter, dicht bij de letter met sukoon (korte beweging, niet rekken)
    fa = seg(t, s0 + 1.0, s0 + 1.5)
    tt = t - (s0 + 1.8)
    o = 0.0
    if tt > 0:
        cyc = [(0.0, 1), (0.9, 1), (1.3, 0), (2.4, 0), (2.8, 1)]
    # openen/sluiten: demo tijdens uitleg, daarna per voorbeeld mee met de opname
    ev = [(s0 + 2.2, s0 + 2.7, 1), (s0 + 3.6, s0 + 4.1, 0), (S("f-amr") - 0.9, S("f-amr") - 0.5, 1), (S("f-amr") + 0.15, S("f-amr") + 0.45, 0),
          (S("f-in") - 0.0, S("f-in") + 0.3, 1), (S("f-in") + 0.6, S("f-in") + 0.85, 0), (S("f-us") - 0.0, S("f-us") + 0.3, 1), (S("f-us") + 0.6, S("f-us") + 0.85, 0)]
    for a_, b_, v in ev:
        if t >= a_: o = lerp(o, v, seg(t, a_, b_)) if t < b_ + 100 else o
    o = clamp(o)
    finger(d, 960, 730, o, fa)
    text_c(d, (1330, 760), "open: de klank", font(40, False), (*INK, int(235 * fa)), "lm")
    text_c(d, (1330, 820), "dicht: sukoon, stop", font(40, False), (*SUKRED, int(235 * fa)), "lm")
    return ov


# ---------------------------------------------------------------- E, F, G: woordscènes
def page_card(ov, t, tiles, a, t0, cx=960, cy=640, size=(600, 730)):
    """de bladzijde met de genoemde tegels lichtgoud omlijst (inleiding terwijl George uitlegt)"""
    if a <= 0: return
    keys = [(0, (PW / 2, PH * 0.50, 1.18))]
    def extra(t, box):
        for j, r in enumerate(tiles):
            g = seg(t, t0 + 0.3 + j * 0.5, t0 + 0.7 + j * 0.5)
            if g > 0: box(r, g * (0.75 + .25 * math.sin(t * 6)), 7)
    view = page_view(t, keys, extra); view = view.resize(size, Image.LANCZOS)
    view.putalpha(view.getchannel("A").point(lambda v: int(v * a))); ov.alpha_composite(view, (int(cx - size[0] / 2), int(cy - size[1] / 2)))

def word_block(t, ov, d, k, pids, nparts, t_in, t_out, s=1.15, cy=500, note=None, idx=None, noteb=None):
    a = win(t, t_in, t_out, 0.25)
    if a <= 0: return
    cx = 960
    wi = seg(t, t_in + 0.1, t_in + 0.95)
    if idx: text_c(d, (W - 170, 160), idx, font(46), (*GOLD_D, int(255 * a)), "rm")
    act = None
    for j, pid in enumerate(pids):
        if S(pid) - 0.05 <= t <= E(pid) + 0.2: act = j
    wid = f"{k}-w"; whole = pulse(t, S(wid), E(wid) + 0.1, 0.1)
    if wi < 1:
        w_im = reveal(GL(f"w_{k}"), wi, 120)
        if w_im is not None:
            wx, wy = wcenter(k); im = w_im.resize((int(w_im.width * s), int(w_im.height * s)), Image.LANCZOS)
            paste_c(ov, im, cx - (wx - 850) * s + 0 * s, cy - (wy - 380) * s, a)
        # (alle plaatjes delen hetzelfde canvas, dus de afmetingen kloppen met put())
        return
    word_state(ov, k, cx, cy, s, act, a, whole=whole)
    br = seg(t, t_in + 1.0, t_in + 1.5) * a
    brackets(d, k, nparts, cx, cy, s, br, act)
    suk_glow(ov, k, cx, cy, s, a, t)
    if note and noteb and noteb[0] <= t <= noteb[1]:
        na = win(t, noteb[0], noteb[1], 0.3) * a
        text_c(d, (W / 2, 960), note, font(48), (*SUKRED, int(255 * na)))
    rp = seg(t, E(wid) + 0.05, E(wid) + 0.3) * a * (1 - seg(t, t_out - 0.3, t_out))
    if rp > 0 and t_out - E(wid) > 0.5: text_c(d, (W / 2, 1000), "Herhaal!", font(56), (*GOLD_D, int(255 * rp)))

BE = S("s6") - 0.4
def scene_tahta(t):
    ov, d = new_ov(); kopje(d); titel(d, "Een woord met sukoon")
    t0 = S("s5")
    page_card(ov, t, [TILE["tahta"]], win(t, t0 - 0.2, S("tahta-1") - 1.05, 0.3), t0 + 0.2)
    word_block(t, ov, d, "tahta", ["tahta-1", "tahta-2"], 2, S("tahta-1") - 1.0, E("tahta-rep") + 0.3, 0.85, 520,
               note="De letter met sukoon krijgt geen eigen klinker", noteb=(S("tahta-1") - 0.2, E("tahta-1") + 0.9))
    return ov

BF = S("s7") - 0.4
def scene_woorden(t):
    ov, d = new_ov(); kopje(d); titel(d, "Oefen de woorden")
    t0 = S("s6")
    page_card(ov, t, [TILE["inda"], TILE["maryama"], TILE["yalamu"]], win(t, t0 - 0.2, S("inda-1") - 1.05, 0.3), t0 + 0.1)
    items = (("inda", ["inda-1", "inda-2"], 2, "inda-rep", "1 / 3"), ("maryama", ["maryama-1", "maryama-2", "maryama-3"], 3, "maryama-rep", "2 / 3"),
             ("yalamu", ["yalamu-1", "yalamu-2", "yalamu-3"], 3, "yalamu-rep", "3 / 3"))
    for k, pids, n, rep, idx in items:
        word_block(t, ov, d, k, pids, n, S(pids[0]) - 1.0, E(rep), 0.8 if n == 3 else 0.85, 520, idx=idx)
    return ov

BH = S("s8") - 0.4
def scene_minkum(t):
    ov, d = new_ov(); kopje(d); titel(d, "Meer dan één sukoon")
    t0 = S("s7")
    page_card(ov, t, [TILE["minkum"]], win(t, t0 - 0.2, S("minkum-1") - 1.05, 0.3), t0 + 0.2)
    word_block(t, ov, d, "minkum", ["minkum-1", "minkum-2"], 2, S("minkum-1") - 1.0, E("minkum-rep") + 0.3, 0.8, 520,
               note="Twee sukoons: lees ze allebei", noteb=(S("minkum-1") - 0.2, E("minkum-2") + 0.9))
    return ov

def scene_slot(t):
    ov, d = new_ov()
    t0 = S("s8"); end = TOTAAL
    keys = [(BH, CAM_TOP), (BH + 0.9, FULL), (end, FULL)]
    wave0, wave1 = t0 + 5.2, t0 + 8.2
    def extra(t, box):
        if t0 + 0.3 <= t <= t0 + 3.0:
            e = seg(t, t0 + 0.3, t0 + 0.8) * (1 - seg(t, t0 + 2.6, t0 + 3.0)); box(EXPL, e * (0.7 + .3 * math.sin(t * 5)))
        if wave0 <= t <= wave1 + 0.8:
            for i, r in enumerate(TILES):
                ti = wave0 + i * (wave1 - wave0) / len(TILES); g = clamp(1 - abs(t - ti) / 0.45)
                if g > 0: box(r, g, 5)
    view = page_view(t, keys, extra); ov.paste(view, (VX, VY))
    CX = 380
    text_c(d, (CX, 200), "LES 9", font(84), (*GOLD_D, 255)); d.rounded_rectangle([CX - 90, 262, CX + 90, 268], radius=3, fill=(*GOLD, 255))
    text_c(d, (CX, 350), "Onthoud", font(64), (*INK, 255))
    items = (("De sukoon staat", "boven de letter", t0 + 0.4, INK), ("Geen klinker", "geen extra klank", t0 + 2.4, SUKRED), ("Lees samen met", "de klank ervoor", t0 + 4.0, INK))
    fin = seg(t, t0 + 8.4, t0 + 9.0)
    for i, (a_, b_, ta, col) in enumerate(items):
        k = seg(t, ta, ta + 0.5) * (1 - fin); y = 470 + i * 150
        if k > 0:
            text_c(d, (CX, y), a_, font(44), (*(GOLD_D if col == INK else col), int(255 * k))); text_c(d, (CX, y + 54), b_, font(40, False), (*INK, int(255 * k)))
    if fin > 0:
        yo = (1 - fin) * 18
        for i, s_ in enumerate(("Luister,", "lees en", "herhaal!")): text_c(d, (CX, 520 + i * 120 + yo), s_, font(92), (*GOLD_D, int(255 * fin)))
    text_c(d, (CX, 1030), "Alif Ba Korani", font(30, False), (*GOLD_D, 190))
    return ov

# ---------------------------------------------------------------- samenstellen
SCENES = [(scene_intro, -1, BA, 0.4), (scene_tekens, BA, BB, 0.4), (scene_samen, BB, BC, 0.4), (scene_vinger, BC, BD, 0.4),
          (scene_tahta, S("s5") - 0.4, BE, 0.4), (scene_woorden, BE, BF, 0.4), (scene_minkum, BF, BH, 0.4), (scene_slot, BH, TOTAAL + 1, 0.4)]
def frame(t):
    img = Image.new("RGBA", (W, H), BG + (255,)); balken(img)
    for fn, a, b, f in SCENES:
        if fn is scene_intro: al = 1.0 if t < b - f else clamp((b - t) / f)
        elif fn is scene_slot: al = seg(t, a, a + f)
        else: al = win(t, a, b, f)
        if t < a - 0.01 or t > b + 0.01 or al <= 0: continue
        ov = fn(t)
        if al < 1: ov.putalpha(ov.getchannel("A").point(lambda v: int(v * al)))
        img.alpha_composite(ov)
    return img.convert("RGB")

def main():
    a = sys.argv[1:]
    if "--stil" in a:
        for tt in [float(x) for x in a[a.index("--stil") + 1:] if not x.startswith("--")]:
            frame(tt).save(os.path.join(UIT, f"stil_{tt:06.2f}.png")); print("stil", tt)
        return
    van = float(a[a.index("--van") + 1]) if "--van" in a else 0.0
    tot = float(a[a.index("--tot") + 1]) if "--tot" in a else TOTAAL
    n0, n1 = int(van * FPS), int(tot * FPS)
    vol = van == 0 and tot == TOTAAL
    out = os.path.join(UIT, "les-09-de-sukoon.mp4" if vol else "deel.mp4")
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    if vol: cmd += ["-i", AUDIO, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-shortest"]
    cmd += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", "-preset", "medium", "-movflags", "+faststart", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for n in range(n0, n1):
        p.stdin.write(frame(n / FPS).tobytes())
        if n % 150 == 0: print("frame", n, "/", n1, flush=True)
    p.stdin.close(); p.wait(); print("klaar", out)
main()
