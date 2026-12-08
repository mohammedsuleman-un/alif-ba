# Alif Ba Korani - instructievideo Les 4 (bladzijde 8: letters aan het EINDE van een woord)
# Zelfde stijl als les 1 (Pillow -> FFmpeg, crème/goud, ArialNova voor Nederlandse tekst). Arabische tekst komt uit
# glyphs/*.png (echte Unicode-tekst, door Edge gerenderd met Amiri = het lettertype van de app; zie maak_glyphs.py)
# en uit de originele bladzijde (pagina-08.jpg). Er wordt geen Arabisch getypt in Pillow of door AI gegenereerd.
#
# Gebruik:  python render_les04.py [--stil T [T..]] [--van A --tot B]      (zonder opties: volledige video)
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
UIT = os.path.join(HERE, "..", "uit"); os.makedirs(UIT, exist_ok=True)
FB, FR = "C:/Windows/Fonts/ArialNova-Bold.ttf", "C:/Windows/Fonts/ArialNova.ttf"
W, H, FPS = 1920, 1080, 30
BG = (255, 251, 240); GOLD = (201, 150, 24); GOLD_D = (158, 112, 10); GOLD_L = (244, 214, 120); INK = (43, 38, 30)
AUDIO = os.path.join(UIT, "voiceover.mp3")
TL = json.load(open(os.path.join(HERE, "timeline.json")))
TOTAAL = TL["_totaal"]

def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def seg(t, a, b): return ease((t - a) / (b - a)) if b > a else (1.0 if t >= a else 0.0)
def lerp(a, b, k): return a + (b - a) * k
def win(t, a, b, f=0.35): return clamp(min((t - a) / f, (b - t) / f))
_fc = {}
def font(sz, bold=True):
    k = (sz, bold)
    if k not in _fc: _fc[k] = ImageFont.truetype(FB if bold else FR, sz)
    return _fc[k]
def text_c(d, xy, txt, f, fill, anchor="mm"):
    if fill[3] > 0: d.text(xy, txt, font=f, fill=fill, anchor=anchor)

# ---------------------------------------------------------------- assets
def gl(name): return Image.open(os.path.join(HERE, "glyphs", name + ".png")).convert("RGBA")
LET = {}
for k in ("ba", "miem", "ayn", "haa"):
    LET[k] = {f: gl(f"{k}_{f}") for f in ("los", "begin", "mid", "eind", "eind_goud")}
    LET[k]["wall"], LET[k]["wpre"], LET[k]["wlast"] = gl(f"w_{k}_all"), gl(f"w_{k}_pre"), gl(f"w_{k}_last")
def bbox_a(im): return im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
def junction(k):
    """Verbindingspunt = rechterrand van de laatste letter (daar sluit hij aan op de vorige), op de hoogte van de schrijflijn."""
    a = np.array(LET[k]["wlast"].getchannel("A")) > 40
    l, n = nd.label(a)                                       # alleen het lettergedeelte (zonder klinkertekens/puntjes)
    sizes = nd.sum(a, l, range(1, n + 1)); body = l == (1 + int(np.argmax(sizes)))
    ys, xs = np.nonzero(body); xr = xs.max()
    sel = ys[xs >= xr - 3]
    return float(xr - 6), float(sel.mean())
def dots(k, form):
    a = np.array(LET[k][form].getchannel("A")) > 40
    l, n = nd.label(a)
    comps = nd.find_objects(l)
    big = max(comps, key=lambda s: (s[0].stop - s[0].start) * (s[1].stop - s[1].start))
    out = []
    for s in comps:
        if s is big: continue
        out.append(((s[1].start + s[1].stop) / 2, (s[0].start + s[0].stop) / 2, max(s[1].stop - s[1].start, s[0].stop - s[0].start)))
    return out

PAGE = Image.open(os.path.join(HERE, "pagina-08.jpg")).convert("RGB")
PW, PH = PAGE.size
TILES = {2: (.5780, .2729, .1286, .0906), 18: (.4271, .6220, .1304, .0906), 24: (.2796, .7367, .1286, .0906), 27: (.5780, .8539, .1286, .0906)}
ALLTILES = []
for r, y in enumerate((.2729, .3901, .5048, .6220, .7367, .8539)):
    for c, x in enumerate((.7273, .5780, .4271, .2796, .1286)):
        if r * 5 + c < 29: ALLTILES.append((x, y, .1304, .0906))
PAD = 1100
PADDED = Image.new("RGB", (PW + 2 * PAD, PH + 2 * PAD), BG); PADDED.paste(PAGE, (PAD, PAD))
VX, VY, VW, VH = 760, 40, 1120, 1000

# ---------------------------------------------------------------- hulpjes
def reveal(im, p, soft=60, rtl=True, ax=None):
    """Schrijf-animatie: de vorm verschijnt van rechts naar links (Arabische schrijfrichting). Geeft (beeld, voorkant-x)."""
    if p <= 0: return None, None
    a = np.array(im.getchannel("A"), dtype=np.float32)
    h, w = a.shape
    x0, x1 = ax if ax else (0, w)
    front = x1 + soft - p * (x1 - x0 + 2 * soft)             # rtl: voorkant beweegt van x1 naar x0
    xs = np.arange(w, dtype=np.float32)[None, :]
    m = np.clip((xs - front) / soft, 0, 1) if rtl else np.clip((front - xs) / soft, 0, 1)
    out = im.copy(); out.putalpha(Image.fromarray((a * m).astype(np.uint8)))
    return out, front
def paste_c(base, im, cx, cy, s=1.0, alpha=1.0):
    if im is None: return
    if s != 1.0: im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)
    if alpha < 1.0:
        im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * alpha)))
    base.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))
def pen(d, x, y, a, r=13):
    if a <= 0: return
    for rr, al in ((r * 2.4, 50), (r * 1.6, 100)): d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(*GOLD, int(al * a)))
    d.ellipse([x - r, y - r, x + r, y + r], fill=(*GOLD_D, int(255 * a)))
def ring(d, x, y, r, a, w=6, col=GOLD):
    if a <= 0: return
    d.ellipse([x - r * 1.5, y - r * 1.5, x + r * 1.5, y + r * 1.5], fill=(*GOLD_L, int(70 * a)))
    d.ellipse([x - r, y - r, x + r, y + r], outline=(*col, int(255 * a)), width=w)
def arrow_left(d, x1, x0, y, col, w=8, hd=26):
    d.line([(x1, y), (x0 + hd, y)], fill=col, width=w)
    d.polygon([(x0, y), (x0 + hd * 1.5, y - hd * 0.8), (x0 + hd * 1.5, y + hd * 0.8)], fill=col)

# ---------------------------------------------------------------- kaders
def balken(img):
    d = ImageDraw.Draw(img)
    for i in range(14):
        col = tuple(int(lerp(a, b, i / 13)) for a, b in zip(GOLD, GOLD_L))
        d.line([(0, i), (W, i)], fill=col); d.line([(0, H - 1 - i), (W, H - 1 - i)], fill=col)

# ---------------------------------------------------------------- bladzijde-scenes (intro + slot)
def cam_xy(t, keys):
    for (t0, c0), (t1, c1) in zip(keys, keys[1:]):
        if t0 <= t <= t1:
            e = ease((t - t0) / (t1 - t0)) if c0 != c1 else 0
            return tuple(lerp(a, b, e) for a, b in zip(c0, c1))
    return keys[-1][1] if t > keys[-1][0] else keys[0][1]
FULL = (PW / 2, PH / 2, VH / PH)
CAM_TOP = (PW / 2, PH * 0.52, 1.28)
CAM_GRID = (PW / 2, PH * 0.60, 1.62)
CAM_INTRO = [(0, FULL), (3.5, FULL), (10.5, CAM_TOP), (13.0, CAM_TOP)]
S_SLOT = TL["slot"][0]
CAM_SLOT = [(S_SLOT - 1.0, CAM_TOP), (S_SLOT + 0.3, FULL), (S_SLOT + 10.0, FULL), (S_SLOT + 11.2, CAM_GRID), (S_SLOT + 13.2, CAM_GRID), (S_SLOT + 14.6, FULL)]

def page_view(t, keys, extra):
    c = cam_xy(t, keys); cx, cy, s = c
    l, tp = cx - VW / (2 * s) + PAD, cy - VH / (2 * s) + PAD
    view = PADDED.resize((VW, VH), Image.LANCZOS, box=(l, tp, l + VW / s, tp + VH / s)).convert("RGBA")
    ov = Image.new("RGBA", (VW, VH), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    def P(px, py): return (VW / 2 + (px - cx) * s, VH / 2 + (py - cy) * s)
    def box(rect, a, fillc=GOLD_L, wd=6):
        x, y, w, h = rect; x0, y0 = P(x * PW - 5, y * PH - 5); x1, y1 = P((x + w) * PW + 5, (y + h) * PH + 5)
        d.rounded_rectangle([x0, y0, x1, y1], radius=16, outline=(*GOLD, int(255 * a)), width=wd, fill=(*fillc, int(95 * a)))
    extra(t, box)
    view.alpha_composite(ov)
    return view

def chip(d, cx, cy, txt, on, a, w=470, f=50):
    fillc = (*GOLD, int(255 * a * (0.12 + 0.88 * on)))
    d.rounded_rectangle([cx - w / 2, cy - 46, cx + w / 2, cy + 46], radius=46, outline=(*GOLD, int(255 * a)), width=5, fill=fillc)
    tc = tuple(int(lerp(c1, c2, on)) for c1, c2 in zip(GOLD_D, (255, 255, 255)))
    text_c(d, (cx, cy), txt, font(f), (*tc, int(255 * a)))

def pulse_on(t, a, b, f=0.25): return clamp(min((t - a) / f, (b - t) / f)) if b > a else 0

def scene_intro(img, t):
    t0 = TL["intro"][0]; end = TL["baa1"][0] - 0.5
    a_all = win(t, 2.4, end, 0.8)
    if a_all <= 0: return
    def extra(t, box):
        # tegels van b, ع, م, ه lichten op bij "aan het einde van een woord"
        w = seg(t, t0 + 8.2, t0 + 8.9) * (1 - seg(t, t0 + 10.6, t0 + 11.2))
        for tid, r in TILES.items():
            if w > 0: box(r, w)
    view = page_view(t, CAM_INTRO, extra)
    if a_all < 1: view = Image.blend(Image.new("RGBA", view.size, BG + (255,)), view, a_all)
    img.paste(view.convert("RGB"), (VX, VY))
    d = ImageDraw.Draw(img, "RGBA"); CX = 380; a = int(255 * a_all)
    text_c(d, (CX, 170), "LES 4", font(78), (*GOLD_D, a))
    d.rounded_rectangle([CX - 90, 226, CX + 90, 232], radius=3, fill=(*GOLD, a))
    for i, s in enumerate(("Letters aan het", "einde van een", "woord")): text_c(d, (CX, 296 + i * 66), s, font(56), (*INK, a))
    items = (("Begin", t0 + 3.5, t0 + 4.3), ("Midden", t0 + 4.55, t0 + 5.4), ("Einde", t0 + 8.2, t0 + 10.6))
    for i, (nm, a0, b0) in enumerate(items):
        on = seg(t, a0, a0 + 0.25) * (1 - seg(t, b0, b0 + 0.3))
        if nm == "Einde": on = seg(t, a0, a0 + 0.25)
        chip(d, CX, 560 + i * 112, nm, on, a_all, 400)
    v = seg(t, t0 + 10.2, t0 + 10.8)
    if v > 0:
        text_c(d, (CX, 905), "verbonden met", font(40, False), (*INK, int(255 * v * a_all)))
        text_c(d, (CX, 955), "de vorige letter", font(40, False), (*INK, int(255 * v * a_all)))
        arrow_left(d, CX + 110, CX - 110, 1010, (*GOLD, int(255 * v * a_all)), 6, 20)
    text_c(d, (CX, 1030), "", font(30, False), (*GOLD_D, 0))

def scene_slot(img, t):
    t0 = TL["slot"][0]; s0 = TL["w-haa"][1] + 0.4
    a_all = seg(t, s0, s0 + 0.9)
    if a_all <= 0: return
    def extra(t, box):
        # "Probeer nu alle letters ... te herkennen": een golf van oplichtende tegels
        w0, w1 = t0 + 10.5, t0 + 13.6
        if w0 <= t <= w1 + 1.0:
            for i, r in enumerate(ALLTILES):
                ti = w0 + i * (w1 - w0) / len(ALLTILES)
                g = clamp(1 - abs(t - ti) / 0.5)
                if g > 0: box(r, g, wd=5)
        for tid, r in TILES.items():
            w = seg(t, t0 + 6.0, t0 + 6.6) * (1 - seg(t, t0 + 9.0, t0 + 9.6))
            if w > 0: box(r, w)
    view = page_view(t, CAM_SLOT, extra)
    if a_all < 1: view = Image.blend(Image.new("RGBA", view.size, BG + (255,)), view, a_all)
    img.paste(view.convert("RGB"), (VX, VY))
    d = ImageDraw.Draw(img, "RGBA"); CX = 380; a = int(255 * a_all)
    text_c(d, (CX, 170), "LES 4", font(78), (*GOLD_D, a))
    d.rounded_rectangle([CX - 90, 226, CX + 90, 232], radius=3, fill=(*GOLD, a))
    # begin / midden / einde lichten op bij de bijbehorende woorden
    ons = (("Begin", t0 + 4.2, t0 + 4.9), ("Midden", t0 + 5.2, t0 + 5.9), ("Einde", t0 + 6.0, t0 + 7.3))
    for i, (nm, a0, b0) in enumerate(ons):
        on = seg(t, a0, a0 + 0.25) * (1 - seg(t, b0 + 1.0, b0 + 1.4)) if nm != "Einde" else seg(t, a0, a0 + 0.25) * (1 - seg(t, t0 + 9.0, t0 + 9.4))
        if nm == "Begin": on = seg(t, a0, a0 + .25) * (1 - seg(t, t0 + 8.9, t0 + 9.3))
        if nm == "Midden": on = seg(t, a0, a0 + .25) * (1 - seg(t, t0 + 8.9, t0 + 9.3))
        chip(d, CX, 330 + i * 112, nm, on, a_all, 400)
    # zelfde letter, andere vorm
    k = win(t, t0 + 8.6, t0 + 12.0, 0.4)
    if k > 0:
        for j, (lab, y) in enumerate((("De vorm kan", 640), ("veranderen,", 700))): text_c(d, (CX, y), lab, font(46), (*INK, int(255 * k)))
        text_c(d, (CX, 790), "maar het blijft", font(46), (*GOLD_D, int(255 * k)))
        text_c(d, (CX, 850), "dezelfde letter", font(46), (*GOLD_D, int(255 * k)))
    f = seg(t, t0 + 14.0, t0 + 14.9)
    if f > 0:
        yo = (1 - f) * 18; a2 = int(255 * f)
        for i, s in enumerate(("Kijk,", "herken", "en oefen!")): text_c(d, (CX, 640 + i * 110 + yo), s, font(88), (*GOLD_D, a2))
    text_c(d, (CX, 1030), "Alif Ba Korani", font(30, False), (*GOLD_D, int(190 * a_all)))

# ---------------------------------------------------------------- letter-scenes
LABELS = ("Losse vorm", "Beginvorm", "Middenvorm", "Eindvorm")
FORMS = ("los", "begin", "mid", "eind")
CARD_W, CARD_H, CARD_G = 360, 300, 50
CX0 = (W - (4 * CARD_W + 3 * CARD_G)) // 2
CARD_Y = 128
STAGE = (380, 568, 1540, 1034)                                 # paneel voor het voorbeeldwoord
WS = 0.70                                                      # schaal woordplaatje

def cfg(key, nm, ar_nm, c):
    c = dict(c); c.update(key=key, nm=nm, ar=ar_nm); return c

def card_center(i): return CX0 + i * (CARD_W + CARD_G) + CARD_W / 2, CARD_Y + CARD_H / 2

def letter_scene(img, t, c):
    k = c["key"]
    a_sc = win(t, c["t0"], c["t1"], 0.5)
    if a_sc <= 0: return
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    A = lambda v: int(255 * v)
    # kop
    text_c(d, (W / 2, 78), f"De {c['nm']}", font(70), (*GOLD_D, A(1)))
    text_c(d, (170, 62), "LES 4", font(40), (*GOLD_D, A(.9)), "lm")
    text_c(d, (W - 170, 62), "Aan het einde van een woord", font(32, False), (*INK, A(.75)), "rm")
    ins = c["in"]                                              # inkomst-tijden per vorm
    # kaarten
    eind_p = seg(t, ins[3], ins[3] + 0.9)
    dimv = eind_p * 0.0
    for i, f in enumerate(FORMS):
        cx, cy = card_center(i)
        x0, y0, x1, y1 = cx - CARD_W / 2, cy - CARD_H / 2, cx + CARD_W / 2, cy + CARD_H / 2
        is_e = (i == 3)
        pop = ease(eind_p) if is_e else 0
        # losse naam-puls
        nm_on = pulse_on(t, c["name"][0], c["name"][1], 0.2) if i == 0 else 0
        sc = 1 + 0.07 * pop + 0.03 * nm_on
        xa, ya, xb, yb = cx - CARD_W / 2 * sc, cy - CARD_H / 2 * sc, cx + CARD_W / 2 * sc, cy + CARD_H / 2 * sc
        vis = 1.0 if (t >= ins[i] - 0.3 or i == 0 and t >= ins[0] - 0.3) else 0.0
        # kaart zichtbaar vanaf scene-start (leeg kader), glyph schrijft in
        d.rounded_rectangle([xa + 6, ya + 12, xb + 6, yb + 12], radius=34, fill=(150, 110, 20, 38 if not is_e else 70))
        fillc = (*GOLD_L, A(0.55 * pop)) if is_e and pop > 0 else (255, 255, 255, 255)
        outc = (*GOLD, A(1)) if (is_e and pop > 0) or nm_on > 0.05 else (225, 205, 150, 255)
        d.rounded_rectangle([xa, ya, xb, yb], radius=34, fill=(255, 255, 255, 255), outline=outc, width=8 if (is_e and pop > 0) else 5)
        if is_e and pop > 0: d.rounded_rectangle([xa, ya, xb, yb], radius=34, fill=(*GOLD_L, A(0.45 * pop)))
        text_c(d, (cx, y1 + 38), LABELS[i], font(36), (*(GOLD_D if is_e else INK), 255))
    ov_g = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for i, f in enumerate(FORMS):
        cx, cy = card_center(i)
        im = LET[k]["eind_goud"] if (i == 3 and eind_p > 0.5) else LET[k][f]
        p = seg(t, ins[i], ins[i] + 0.95)
        if p <= 0: continue
        sc = 1.2 * (1 + 0.07 * ease(eind_p) * (i == 3))
        big = im.resize((int(im.width * sc), int(im.height * sc)), Image.LANCZOS)
        r, front = reveal(big, p, soft=50)
        if r is None: continue
        # glyph-middenpunt in de kaart: bbox-gecentreerd
        bb = bbox_a(big); gx = (bb[0] + bb[2]) / 2; gy = (bb[1] + bb[3]) / 2
        ox, oy = int(cx - gx), int(cy - gy)
        ov_g.alpha_composite(r, (ox, oy))
        if p < 0.98 and bb[0] - 4 <= front <= bb[2] + 4:
            pen(ImageDraw.Draw(ov_g), ox + front, oy + (bb[1] + bb[3]) / 2, 1.0)
    ov.alpha_composite(ov_g)
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    # puntjes (alleen als de letter puntjes heeft)
    if c.get("dots"):
        for i, f in enumerate(FORMS):
            tt = c["dots"][i]; g = win(t, tt, tt + 1.5 if i < 3 else tt + 2.6, 0.2) if i < 3 else seg(t, tt, tt + 0.3)
            if i == 3: g = seg(t, tt, tt + 0.3)
            if g <= 0: continue
            cx, cy = card_center(i)
            im = LET[k]["eind_goud"] if (i == 3 and eind_p > 0.5) else LET[k][f]
            sc = 1.2 * (1 + 0.07 * ease(eind_p) * (i == 3))
            bb = bbox_a(im); gx = (bb[0] + bb[2]) / 2; gy = (bb[1] + bb[3]) / 2
            for (dx, dy, sz) in dots(k, f):
                x = cx + (dx - gx) * sc; y = cy + (dy - gy) * sc
                pls = 0.8 + 0.2 * math.sin(t * 9)
                ring(d, x, y, 30 * pls, g, 6, GOLD_D)
    # "dezelfde letter" (boog van losse vorm naar eindvorm)
    if c.get("same"):
        g = seg(t, *c["same"])
        if g > 0:
            xa, ya = card_center(0)[0], CARD_Y + CARD_H + 56; xb = card_center(3)[0]
            n = int(40 * g)
            pts = [(lerp(xa, xb, j / 40), ya + 8 + 12 * math.sin(math.pi * j / 40)) for j in range(n + 1)]
            if len(pts) > 1: d.line(pts, fill=(*GOLD, A(g)), width=7)
            text_c(d, ((xa + xb) / 2, ya + 50), "dezelfde letter", font(36), (*GOLD_D, A(g)))
    ov.alpha_composite(lay)
    # ---- woordpaneel
    wp = seg(t, c["pre"][0] - 0.4, c["pre"][0] + 0.3)
    if wp > 0:
        sx0, sy0, sx1, sy1 = STAGE
        PWd, PHd = sx1 - sx0, sy1 - sy0
        st = Image.new("RGBA", (PWd, PHd), (0, 0, 0, 0)); sd = ImageDraw.Draw(st)
        sd.rounded_rectangle([0, 0, PWd - 1, PHd - 1], radius=40, fill=(255, 255, 255, int(255 * wp)), outline=(225, 205, 150, int(255 * wp)), width=4)
        L = LET[k]; allbb = bbox_a(L["wall"]); lbb = bbox_a(L["wlast"])
        jx, jy = junction(k)
        # zoom: breedte-schaal en kijkmiddelpunt (in woordplaatje-pixels)
        z = 0.0
        if c.get("zoom"): z = seg(t, c["zoom"][0], c["zoom"][0] + 1.0) * (1 - seg(t, c["zoom"][1], c["zoom"][1] + 0.8))
        s = lerp(WS, c.get("zoomS", 1.5), z)
        fcx, fcy = lerp((allbb[0] + allbb[2]) / 2, (lbb[0] + lbb[2]) / 2 + 40, z), lerp((allbb[1] + allbb[3]) / 2, (lbb[1] + lbb[3]) / 2, z)
        ox, oy = PWd / 2 - fcx * s, PHd / 2 - 10 - fcy * s
        def T2(px, py): return (ox + px * s, oy + py * s)
        def put(im, p, soft=70, region=None):
            r, front = reveal(im, p, soft, ax=region)
            if r is None: return None
            rs = r.resize((int(r.width * s), int(r.height * s)), Image.LANCZOS)
            st.alpha_composite(rs, (int(ox), int(oy)))
            return front
        fp = put(L["wpre"], seg(t, c["pre"][0], c["pre"][1]), region=(allbb[0] - 20, allbb[2] + 20)) if False else None
        # prefix (zwart), schrijft van rechts naar links over de volle breedte; daarna de laatste letter (goud)
        pre_r, pre_front = reveal(L["wpre"], seg(t, *c["pre"]), 70, ax=(allbb[0] - 20, allbb[2] + 20))
        if pre_r is not None:
            st.alpha_composite(pre_r.resize((int(pre_r.width * s), int(pre_r.height * s)), Image.LANCZOS), (int(ox), int(oy)))
        lp = seg(t, *c["last"])
        last_r, last_front = reveal(L["wlast"], lp, 50, ax=(lbb[0] - 10, lbb[2] + 10))
        if last_r is not None:
            st.alpha_composite(last_r.resize((int(last_r.width * s), int(last_r.height * s)), Image.LANCZOS), (int(ox), int(oy)))
        ann = Image.new("RGBA", st.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(ann)
        if 0 < seg(t, *c["pre"]) < 1 and pre_front is not None and allbb[0] - 10 <= pre_front <= allbb[2] + 10: pen(sd, *T2(pre_front, (allbb[1] + allbb[3]) / 2 + 30), 1.0, 11)
        if 0 < lp < 1 and last_front is not None and lbb[0] - 10 <= last_front <= lbb[2] + 10: pen(sd, *T2(last_front, (lbb[1] + lbb[3]) / 2 + 30), 1.0, 11)
        # verbinding: ring op het aansluitpunt + label
        jv = win(t, c["junc"][0], c["junc"][1], 0.35) * (1 - clamp(z * 4))
        if jv > 0:
            x, y = T2(jx, jy); pls = 0.85 + 0.15 * math.sin(t * 7)
            ring(sd, x, y, 34 * pls * (s / WS) ** 0.5, jv, 7, GOLD_D)
            text_c(sd, (x, 38), "verbonden met de vorige letter", font(34), (*GOLD_D, int(255 * jv)))
        # luister-balk: schuift van rechts naar links mee met het gesproken woord
        wa, wb = c["wa"]
        if wa - 0.15 <= t <= wb + 0.5 and z < 0.2:
            g = win(t, wa - 0.15, wb + 0.5, 0.2); pr = clamp((t - wa) / (wb - wa))
            by = PHd - 78; bx1, bx0 = T2(allbb[2], 0)[0], T2(allbb[0], 0)[0]
            sd.rounded_rectangle([bx0, by, bx1, by + 10], radius=5, fill=(*GOLD_L, int(255 * g)))
            sd.rounded_rectangle([lerp(bx1, bx0, pr), by, bx1, by + 10], radius=5, fill=(*GOLD, int(255 * g)))
        # schrijfrichting + 'eind'
        dv = seg(t, c["pre"][0] + 0.5, c["pre"][0] + 1.3)
        dv *= (1 - clamp(z * 4))
        if dv > 0:
            ay = PHd - 36
            arrow_left(sd, PWd - 120, PWd - 360, ay, (*GOLD, int(255 * dv)), 6, 18)
            text_c(sd, (PWd - 390, ay), "we lezen en schrijven van rechts naar links", font(28, False), (*INK, int(230 * dv)), "rm")
        ev = seg(t, c["last"][0] - 0.2, c["last"][0] + 0.5)
        if ev > 0:
            lx0, ly0 = T2(lbb[0], (lbb[1] + lbb[3]) / 2)
            zz = 1 - clamp(z * 4)
            if zz > 0:
                tx = max(110, lx0 - 190)
                text_c(sd, (tx, ly0 - 22), "laatste letter", font(32), (*GOLD_D, int(255 * ev * zz)))
                text_c(sd, (tx, ly0 + 22), "staat links", font(32), (*GOLD_D, int(255 * ev * zz)))
                arrow_left(sd, 0, 0, -50, (0, 0, 0, 0))
                ax1, ax0 = lx0 - 40, tx + 70
                if ax1 > ax0 + 30:
                    a_ = (*GOLD, int(255 * ev * zz)); sd.line([(ax0, ly0 + 70), (ax1, ly0 + 70)], fill=a_, width=6)
                    sd.polygon([(ax1 + 20, ly0 + 70), (ax1 - 6, ly0 + 56), (ax1 - 6, ly0 + 84)], fill=a_)
        st.alpha_composite(ann)
        ov.alpha_composite(st, (sx0, sy0))
        text_c(ImageDraw.Draw(ov), (sx0 + 40, sy0 + 36), "Voorbeeld", font(32), (*GOLD_D, int(255 * wp)), "lm")
    if a_sc < 1: ov.putalpha(ov.getchannel("A").point(lambda v: int(v * a_sc)))
    img.paste(ov.convert("RGB"), (0, 0), ov.getchannel("A"))

def build_scenes():
    T = TL; sc = {}
    # baa --------------------------------------------------------------- (alle tijden in seconden van de eindvideo)
    b2 = T["baa2"][0]; wb = T["w-ba"]
    sc["baa"] = cfg("ba", "baa", "ب", dict(t0=13.2, t1=25.7, name=T["let-ba"], **{"in": (T["let-ba"][0] - 0.5, b2 + 0.5, b2 + 1.8, b2 + 2.6)},
                dots=(b2 + 4.0, b2 + 4.8, b2 + 5.5, b2 + 6.0), pre=(wb[0] - 0.9, wb[0] - 0.15), last=(wb[0] + 0.2, wb[0] + 0.7), junc=(wb[0] + 0.6, wb[1] + 1.2), wa=wb))
    m0 = T["miem0"]; mm = T["miem"]; wm = T["w-miem"]
    sc["miem"] = cfg("miem", "miem", "م", dict(t0=25.7, t1=39.9, name=m0, **{"in": (m0[0] - 0.4, mm[0] + 0.6, mm[0] + 1.6, mm[0] + 2.0)},
                pre=(mm[0] + 5.9, mm[0] + 6.5), last=(mm[0] + 6.9, mm[0] + 7.9), junc=(mm[0] + 7.4, wm[1] + 0.9), wa=wm))
    a1 = T["ayn1"]; a2 = T["ayn2"]; wa_ = T["w-ayn"]; la = T["let-ayn"]
    sc["ayn"] = cfg("ayn", "'ayn", "ع", dict(t0=39.9, t1=53.7, name=la, **{"in": (a1[0] + 2.6, a2[0] + 0.1, a2[0] + 0.9, a2[0] + 1.5)},
                same=(a2[0] + 2.2, a2[0] + 3.0), pre=(a2[0] + 3.0, a2[0] + 3.7), last=(wa_[0] + 0.45, wa_[0] + 1.1), junc=(wa_[0] + 0.9, wa_[1] + 0.2), wa=wa_, zoom=(wa_[0] + 1.2, 53.6), zoomS=1.15))
    h0 = T["haa0"]; hh = T["haa"]; wh = T["w-haa"]
    sc["haa"] = cfg("haa", "haa", "ه", dict(t0=53.7, t1=65.4, name=h0, **{"in": (h0[0] - 0.4, hh[0] + 0.5, hh[0] + 1.3, hh[0] + 2.2)},
                pre=(hh[0] + 4.3, hh[0] + 4.9), last=(hh[0] + 5.4, hh[0] + 6.3), junc=(hh[0] + 5.8, wh[1] + 0.9), wa=wh))
    return sc
SC = build_scenes()

def titel(img, t):
    a = win(t, 0.15, 2.9, 0.8)
    if a <= 0: return
    d = ImageDraw.Draw(img, "RGBA")
    text_c(d, (W // 2, 440), "Les 4", font(110), (*GOLD_D, int(255 * a)))
    text_c(d, (W // 2, 580), "Letters aan het einde van een woord", font(84), (*INK, int(255 * a)))
    d.rounded_rectangle([W // 2 - 140, 650, W // 2 + 140, 658], radius=4, fill=(*GOLD, int(255 * a * seg(t, 0.6, 1.4))))
    text_c(d, (W // 2, 740), "Alif Ba Korani", font(46, False), (*INK, int(190 * a * seg(t, 1.0, 1.8))))

def frame(t):
    img = Image.new("RGB", (W, H), BG)
    scene_intro(img, t)
    for c in SC.values(): letter_scene(img, t, c)
    scene_slot(img, t)
    titel(img, t)
    out = img; balken(out)
    # rustige zoom op de hele scene alleen voor de letter-scenes (heel licht, 1.00 -> 1.04)
    return out

def main():
    if "--stil" in sys.argv:
        i = sys.argv.index("--stil") + 1
        while i < len(sys.argv) and not sys.argv[i].startswith("--"):
            t = float(sys.argv[i]); frame(t).save(os.path.join(UIT, f"stil_{t:06.2f}.png")); i += 1
        return
    n = int(round(TOTAAL * FPS))
    out = os.path.join(UIT, "les-04-letters-aan-het-einde.mp4")
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", AUDIO, "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart",
           "-c:a", "aac", "-b:a", "192k", "-t", f"{TOTAAL:.3f}", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(frame(i / FPS).tobytes())
        if i % 150 == 0: print(f"{i}/{n}", flush=True)
    p.stdin.close(); p.wait(); print("klaar", out, f"{TOTAAL:.2f}s")

if __name__ == "__main__":
    main()
