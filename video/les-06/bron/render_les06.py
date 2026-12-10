# Alif Ba Korani - uitlegvideo Les 6 (bladzijde 10: de fathah). Pillow -> FFmpeg, crème/goud-huisstijl zoals les 1-4.
# Arabische tekst komt uitsluitend uit glyphs/*.png (echte Unicode, door Edge gerenderd met Amiri; zie maak_glyphs.py) en uit de originele
# bladzijde (pagina-10.jpg). Er wordt geen Arabisch in Pillow getypt of door AI gegenereerd. Geluid: uit/voiceover.mp3 (zie build_audio.py).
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
PAGE = Image.open(os.path.join(HERE, "pagina-10.jpg")).convert("RGB"); PW, PH = PAGE.size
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
    text_c(d, (170, 62), "LES 6", font(40), (*GOLD_D, A(.9)), "lm")
    text_c(d, (W - 170, 62), "De fathah", font(32, False), (*INK, A(.75)), "rm")
    if titel: text_c(d, (W / 2, 78), titel, font(66), (*GOLD_D, A(1)))

# ---------------------------------------------------------------- scène 1 (intro) en scène 6 (afsluiting): de bladzijde
B1 = S("s2") - 0.2
def scene_intro(t):
    ov, d = new_ov()
    keys = [(0, FULL), (0.9, FULL), (2.4, CAM_TOP), (B1 + 1, CAM_TOP)]
    def extra(t, box):
        w = seg(t, 2.2, 2.8)
        if w > 0: box(EXPL, w * (0.7 + 0.3 * math.sin(t * 5)))
    view = page_view(t, keys, extra); ov.paste(view, (VX, VY))
    CX = 380
    text_c(d, (CX, 200), "LES 6", font(84), (*GOLD_D, 255))
    d.rounded_rectangle([CX - 90, 262, CX + 90, 268], radius=3, fill=(*GOLD, 255))
    text_c(d, (CX, 360), "De fathah", font(72), (*INK, 255))
    k = seg(t, 1.4, 2.2)
    text_c(d, (CX, 470), "ons eerste", font(46, False), (*INK, int(255 * k))); text_c(d, (CX, 530), "klinkerteken", font(46, False), (*INK, int(255 * k)))
    z = seg(t, 2.6, 3.4)
    text_c(d, (CX, 700), "Nu kunnen we", font(44, False), (*GOLD_D, int(255 * z))); text_c(d, (CX, 756), "woorden lezen", font(44), (*GOLD_D, int(255 * z)))
    return ov

B5 = E("akal-w") + 0.7
def scene_slot(t):
    ov, d = new_ov()
    t0 = S("s6")
    keys = [(B5, CAM_TOP), (B5 + 0.9, FULL), (TOTAAL, FULL)]
    wave0, wave1 = t0 + 3.9, t0 + 6.3
    def extra(t, box):
        if wave0 <= t <= wave1 + 0.8:                         # golf van tegels, rechts -> links, boven -> onder
            for i, r in enumerate(TILES):
                ti = wave0 + i * (wave1 - wave0) / len(TILES); g = clamp(1 - abs(t - ti) / 0.45)
                if g > 0: box(r, g, 5)
        e = seg(t, t0 + 0.2, t0 + 0.8) * (1 - seg(t, t0 + 2.2, t0 + 2.8))
        if e > 0: box(EXPL, e)
    view = page_view(t, keys, extra); ov.paste(view, (VX, VY))
    CX = 380
    text_c(d, (CX, 200), "LES 6", font(84), (*GOLD_D, 255))
    d.rounded_rectangle([CX - 90, 262, CX + 90, 268], radius=3, fill=(*GOLD, 255))
    text_c(d, (CX, 350), "Onthoud", font(64), (*INK, 255))
    items = (("De fathah staat", "boven de letter", t0 + 0.3), ("Korte a-klank", "niet te lang", t0 + 2.5), ("Lees van rechts", "naar links", t0 + 3.7))
    fin = seg(t, t0 + 6.45, t0 + 7.0)
    for i, (a, b, ta) in enumerate(items):
        k = seg(t, ta, ta + 0.5) * (1 - fin); y = 470 + i * 150
        if k > 0:
            text_c(d, (CX, y), a, font(44), (*GOLD_D, int(255 * k))); text_c(d, (CX, y + 54), b, font(40, False), (*INK, int(255 * k)))
    if fin > 0:
        yo = (1 - fin) * 18
        for i, s in enumerate(("Luister,", "lees en", "herhaal!")): text_c(d, (CX, 520 + i * 120 + yo), s, font(92), (*GOLD_D, int(255 * fin)))
    text_c(d, (CX, 1030), "Alif Ba Korani", font(30, False), (*GOLD_D, 190))
    return ov

# ---------------------------------------------------------------- scène 2: letter, fathah, klank (tabel zoals in het boek)
B2 = S("s3") - 0.4
COLS = (500, 960, 1420)
ROWS = (420, 640, 860)
LETS = (("ba", "Ba", "f-ba"), ("ta", "Ta", "f-ta"), ("dja", "Dja", "f-dja"))
ROWT = (S("s2") + 0.3, S("f-ba") - 1.0, S("f-ta") + 0.0 - 0.45)      # rij 2 en 3 verschijnen vlak voor hun klank
ROWT = (S("s2") + 0.3, S("f-ta") - 0.5, S("f-dja") - 0.5)
SC2 = 0.6
def scene_letters(t):
    ov, d = new_ov()
    kop(d, "De letter krijgt een fathah")
    h = seg(t, S("s2") - 0.3, S("s2") + 0.3)
    for x, s in zip(COLS, ("Zonder fathah", "Met fathah", "Klank")): text_c(d, (x, 190), s, font(42, False), (*INK, int(210 * h)))
    d.line([(150, 250), (W - 150, 250)], fill=(*GOLD, int(255 * h)), width=3)
    for i, (k, lab, ck) in enumerate(LETS):
        y = ROWS[i]; a = seg(t, ROWT[i], ROWT[i] + 0.45)
        if a <= 0: continue
        if i > 0: d.line([(150, y - 110), (W - 150, y - 110)], fill=(*GOLD_L, int(255 * a)), width=2)
        zon = GL(f"{k}_zonder", SC2); met = GL(f"{k}_met", SC2); mk = GL(f"{k}_mark", SC2); gd = GL(f"{k}_goud", SC2)
        nm_on = pulse(t, S("name-ba"), E("name-ba")) if i == 0 else 0
        kl_on = pulse(t, S(ck), E(ck))
        # kolom 1: letter zonder fathah (goud als de NAAM van de letter klinkt)
        if nm_on > 0: paste_c(ov, glow_of(f"{k}_zonder", SC2), COLS[0], y, nm_on); paste_c(ov, GL(f"{k}_zonder", SC2 * (1 + .05 * nm_on)), COLS[0], y, 1)
        paste_c(ov, zon, COLS[0], y, a * (1 - nm_on)) if nm_on < 1 else None
        if nm_on > 0:
            g = np.array(zon); g[..., 0], g[..., 1], g[..., 2] = GOLD; paste_c(ov, Image.fromarray(g), COLS[0], y, nm_on)
        # kolom 2: met fathah (het rode streepje valt neer, alleen de eerste rij langzaam)
        slow = (i == 0)
        p = seg(t, ROWT[i] + (1.5 if slow else 0.2), ROWT[i] + (2.3 if slow else 0.6)) if slow else seg(t, ROWT[i] + 0.15, ROWT[i] + 0.6)
        paste_c(ov, zon, COLS[1], y, a)
        if p > 0:
            paste_c(ov, mk, COLS[1], y, p, 0, -(1 - p) * 70)
            if slow and 0 < p < 1: pass
        if kl_on > 0: paste_c(ov, glow_of(f"{k}_goud", SC2), COLS[1], y, kl_on); paste_c(ov, gd, COLS[1], y, kl_on)
        # kolom 3: klank (verschijnt als de opname klinkt)
        ka = seg(t, S(ck) - 0.05, S(ck) + 0.25)
        col = tuple(int(lerp(c1, c2, kl_on)) for c1, c2 in zip(INK, GOLD_D))
        text_c(d, (COLS[2], y), lab, font(74), (*col, int(255 * ka)))
        if kl_on > 0: ring(d, COLS[1], y, 130 * SC2 / 0.6 * 0.95, kl_on * 0.9, 5)
    # naam <-> klank
    c1 = pulse(t, S("naam") - 0.1, E("name-ba") + 0.3, 0.25); c2 = pulse(t, S("klank") - 0.1, E("f-ba") + 0.4, 0.25)
    def chip(txt, sub, a):
        if a <= 0: return
        d.rounded_rectangle([W / 2 - 520, 935, W / 2 + 520, 1035], radius=50, fill=(*GOLD, int(255 * a)))
        text_c(d, (W / 2, 985), txt, font(50), (255, 255, 255, int(255 * a)))
    chip("Naam van de letter: baa", "", c1)
    chip("Klank met fathah: ba", "", c2)
    return ov

# ---------------------------------------------------------------- scène 3: kort en lang
B3 = S("s4") - 0.35
def finger(d, cx, cy, openp, a):
    """eenvoudige hand met één vinger die opent (omhoog) / sluit; openp 0 = dicht, 1 = open"""
    A = lambda v: int(v * a)
    skin, edge = (255, 218, 178), GOLD_D
    d.rounded_rectangle([cx - 110, cy + 20, cx + 110, cy + 190], radius=60, fill=(*skin, A(255)), outline=(*edge, A(255)), width=5)   # handpalm
    for j in range(3):                                                                                                                 # dichte vingers
        x = cx - 60 - j * 0 + j * 55 - 55
        d.rounded_rectangle([x - 28, cy - 10, x + 28, cy + 50], radius=28, fill=(*skin, A(255)), outline=(*edge, A(255)), width=4)
    # wijsvinger: draait om de knokkel (rechts); dicht = naar voren geklapt, open = rechtop
    kx, ky = cx + 82, cy + 30
    ang = math.radians(lerp(105, 0, openp))                                  # 0 = rechtop
    L = 150
    ex, ey = kx - math.sin(ang) * L, ky - math.cos(ang) * L
    d.line([(kx, ky), (ex, ey)], fill=(*edge, A(255)), width=64); d.line([(kx, ky), (ex, ey)], fill=(*skin, A(255)), width=54)
    d.ellipse([ex - 27, ey - 27, ex + 27, ey + 27], fill=(*skin, A(255)), outline=(*edge, A(255)), width=4)
    d.ellipse([kx - 27, ky - 27, kx + 27, ky + 27], fill=(*skin, A(255)))
_hand = {}
def handjes():
    """twee handjes (dicht -> open), elk precies in het midden van zijn cirkel (op de getekende pixels, niet op de letterbreedte)"""
    if "im" not in _hand:
        im = Image.new("RGBA", (W, 580), (0, 0, 0, 0)); d = ImageDraw.Draw(im)
        emo = ImageFont.truetype("C:/Windows/Fonts/seguiemj.ttf", 150)
        d.text((W / 2, 195), "Zo lang als één vinger openen", font=font(52, False), fill=(*INK, 255), anchor="mm")
        for x, ch, onder in ((700, "✊", "dicht"), (1220, "☝", "open")):
            d.ellipse([x - 120, 250, x + 120, 490], fill=(255, 240, 205, 255), outline=(*GOLD, 255), width=5)
            h = Image.new("RGBA", (500, 500), (0, 0, 0, 0))
            ImageDraw.Draw(h).text((250, 250), ch, font=emo, anchor="mm", embedded_color=True)
            h = h.crop(h.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox())
            im.alpha_composite(h, (round(x - h.width / 2), round(370 - h.height / 2)))
            d.text((x, 528), onder, font=font(38), fill=(*GOLD_D, 255), anchor="mm")
        d.line([(870, 370), (1030, 370)], fill=(*GOLD, 255), width=10)
        d.polygon([(1050, 370), (1016, 348), (1016, 392)], fill=(*GOLD, 255))
        _hand["im"] = im
    return _hand["im"]
def scene_lengte(t):
    ov, d = new_ov()
    kop(d, "Hoe lang duurt de klank?")
    s0 = S("s3")
    # handjes verschijnen als de stem over de vinger begint
    fa = seg(t, s0 + 3.2, s0 + 3.7)
    if fa > 0: paste_c(ov, handjes(), W / 2, 290, fa)
    # twee rijen met klank + tijdsbalk
    rows = (("baa_kort", "ba_met", 690, s0 + 0.4, "kort", "1 tel", 340), ("baa_lang", "baa_lang", 890, s0 + 0.9, "lang", "2 tellen", 680))
    for nm, img, y, ta, key, lab, bl in rows:
        a = seg(t, ta, ta + 0.5)
        if a <= 0: continue
        on = pulse(t, S(key), E(key), 0.1)
        gk = "ba_goud" if key == "kort" else "baa_goud"; ik = "ba_met" if key == "kort" else "baa_lang"
        sc = 0.52
        if on > 0: paste_c(ov, glow_of(gk, sc), 560, y, on); paste_c(ov, GL(gk, sc), 560, y, on)
        paste_c(ov, GL(ik, sc), 560, y, a * (1 - on))
        # balk: vult tijdens de opname (kort: 0,7 s, lang: de opname)
        x0 = 860; fill = seg(t, S(key), S(key) + (0.7 if key == "kort" else 1.0)) if True else 0
        d.rounded_rectangle([x0, y - 24, x0 + bl, y + 24], radius=24, outline=(*GOLD_L, int(255 * a)), width=4)
        if fill > 0: d.rounded_rectangle([x0, y - 24, x0 + max(48, bl * fill), y + 24], radius=24, fill=(*GOLD, 255))
        if key == "lang":
            # de lange alif-klank: aanwijzer
            pass
        lb = seg(t, E(key) - 0.1, E(key) + 0.3)
        text_c(d, (x0 + bl + 40, y), lab, font(52), (*GOLD_D, int(255 * lb)), "lm")
    # uitleg onderaan
    r = seg(t, S("lang") + 0.9, S("lang") + 1.4)
    text_c(d, (W / 2, 1010), "kort = één tel   ·   lang = twee tellen", font(40, False), (*INK, int(230 * r)))
    return ov

# ---------------------------------------------------------------- scène 4: drie letters -> één woord
B4 = S("s5") - 0.3
SC4 = 0.8
LX = (1380, 960, 540); LY = 580
def scene_woord(t):
    ov, d = new_ov()
    kop(d, "Van losse klanken naar een woord")
    s0 = S("s4")
    names = ("kaf", "ta", "ba"); lat = ("ka", "ta", "ba")
    split = seg(t, s0 + 3.4, s0 + 3.9) * (1 - seg(t, E("katab-3") + 0.2, E("katab-3") + 0.7))
    # het woord, schrijft van rechts naar links
    wp = seg(t, s0 + 0.4, s0 + 2.6)
    wa = (1 - seg(t, s0 + 3.4, s0 + 3.9)) + seg(t, E("katab-3") + 0.2, E("katab-3") + 0.7)
    wo = pulse(t, S("katab-w"), E("katab-w"), 0.1)
    if wp > 0 and wa > 0:
        im = reveal(GL("w_katab", 0.9), wp) if wp < 1 else GL("w_katab", 0.9)
        a = clamp(wa) * (1 - wo)
        if a > 0: paste_c(ov, im, W / 2, LY - 20, a)
        if wo > 0:
            for i in range(3): paste_c(ov, glow_of(f"w_katab_g{i}", 0.9), W / 2, LY - 20, wo * 0.8)
            for i in range(3): paste_c(ov, GL(f"w_katab_g{i}", 0.9), W / 2, LY - 20, wo)
    if wp > 0 and wp < 1:
        pen(d, W / 2 + (1 - 2 * wp) * 330, LY + 170, 1)
    ar = seg(t, s0 + 2.6, s0 + 3.0) * (1 - seg(t, s0 + 3.6, s0 + 3.9))
    if ar > 0:
        arrow_left(d, W / 2 + 230, W / 2 - 230, 900, (*GOLD, int(255 * ar))); text_c(d, (W / 2, 960), "van rechts naar links", font(40, False), (*INK, int(230 * ar)))
    # losse klanken
    if split > 0:
        for i, k in enumerate(names):
            on = pulse(t, S(f"katab-{i+1}"), E(f"katab-{i+1}"), 0.1)
            x = LX[i]; sp = split
            if on > 0:
                paste_c(ov, glow_of(f"{k}_goud", SC4), x, LY, split * on); paste_c(ov, GL(f"{k}_goud", SC4 * (1 + .05 * on)), x, LY, split * on)
            paste_c(ov, GL(f"{k}_met", SC4), x, LY, split * (1 - on))
            la = seg(t, S(f"katab-{i+1}") - 0.05, S(f"katab-{i+1}") + 0.2)
            text_c(d, (x, LY + 240), lat[i], font(70), (*GOLD_D, int(255 * la * split)))
        for xm in (1170, 750): d.ellipse([xm - 12, LY + 40 - 12, xm + 12, LY + 40 + 12], fill=(*GOLD, int(255 * split)))
        # pen die van rechts naar links meegaat
        pt = [(S("katab-1"), LX[0]), (S("katab-2"), LX[1]), (S("katab-3"), LX[2])]
        px = LX[0] if t < pt[1][0] else (LX[1] if t < pt[2][0] else LX[2])
        pe = seg(t, pt[0][0] - 0.3, pt[0][0] - 0.1) * (1 - seg(t, E("katab-3") + 0.1, E("katab-3") + 0.4))
        pen(d, px, LY + 190, pe * split)
    if wo > 0:
        text_c(d, (W / 2, 880), "kataba", font(88), (*GOLD_D, int(255 * seg(t, S("katab-w"), S("katab-w") + 0.2))))
    return ov

# ---------------------------------------------------------------- scène 5: oefenwoorden
SC5 = 0.82
WORDS5 = (("dhahab", "dhahaba", ("dha", "ha", "ba")), ("dakhal", "dakhala", ("da", "kha", "la")), ("akal", "akala", ("a", "ka", "la")))
WY = 500
def scene_oefen(t):
    ov, d = new_ov()
    kop(d, "Oefen de woorden")
    # intro: de bladzijde met de drie woorden
    t0 = S("s5")
    ai = win(t, t0 - 0.2, S("dhahab-1") - 0.35, 0.3)
    if ai > 0:
        keys = [(0, (PW / 2, PH * 0.45, 1.35))]
        def extra(t, box):
            for j, k in enumerate(("dhahab", "dakhal", "akal")):
                g = seg(t, t0 + 0.2 + j * 0.45, t0 + 0.6 + j * 0.45)
                if g > 0: box(TILE[k], g * (0.75 + .25 * math.sin(t * 6)), 7)
        view = page_view(t, keys, extra); view.putalpha(view.getchannel("A").point(lambda v: int(v * ai)))
        ov.alpha_composite(view, (400, 150)) if False else ov.alpha_composite(view.resize((900, 800), Image.LANCZOS), (510, 200))
    for n, (k, lat_w, lat) in enumerate(WORDS5):
        t_in = S(f"{k}-1") - 0.5; t_out = E(f"{k}-w") + 1.15
        a = win(t, t_in, t_out, 0.3)
        if a <= 0: continue
        text_c(d, (W - 170, 160), f"{n + 1} / 3", font(46), (*GOLD_D, int(255 * a)), "rm")
        cx0 = W / 2; cy0 = WY
        wo = pulse(t, S(f"{k}-w"), E(f"{k}-w"), 0.1)
        act = None
        for i in range(3):
            if S(f"{k}-{i+1}") - 0.02 <= t <= E(f"{k}-{i+1}") + 0.12: act = i
        if wo > 0:
            for i in range(3): paste_c(ov, glow_of(f"w_{k}_g{i}", SC5), cx0, cy0, wo * a * 0.8)
            for i in range(3): paste_c(ov, GL(f"w_{k}_g{i}", SC5), cx0, cy0, wo * a)
            paste_c(ov, GL(f"w_{k}", SC5), cx0, cy0, a * (1 - wo) * 0 + 0)
        else:
            if act is None: paste_c(ov, GL(f"w_{k}", SC5), cx0, cy0, a)
            else:
                paste_c(ov, GL(f"w_{k}_r{act}", SC5), cx0, cy0, a)
                paste_c(ov, glow_of(f"w_{k}_g{act}", SC5), cx0, cy0, a * 0.9); paste_c(ov, GL(f"w_{k}_g{act}", SC5), cx0, cy0, a)
        # klank onder de actieve letter
        for i in range(3):
            lx = (letter_cx(k, i)[0] - 700) * SC5 + cx0
            la = seg(t, S(f"{k}-{i+1}") - 0.05, S(f"{k}-{i+1}") + 0.2)
            on = pulse(t, S(f"{k}-{i+1}"), E(f"{k}-{i+1}") + 0.1, 0.1)
            col = tuple(int(lerp(c1, c2, on)) for c1, c2 in zip(INK, GOLD_D))
            text_c(d, (lx, 790), lat[i], font(68), (*col, int(255 * la * a)))
        if act is not None:
            pen(d, (letter_cx(k, act)[0] - 700) * SC5 + cx0, 860, a)
        if wo > 0 or t > E(f"{k}-w"):
            wa = seg(t, S(f"{k}-w"), S(f"{k}-w") + 0.25) * a
            text_c(d, (cx0, 930), lat_w, font(78), (*GOLD_D, int(255 * wa)))
        # herhalen
        rp = seg(t, E(f"{k}-w") + 0.05, E(f"{k}-w") + 0.3) * a * (1 - seg(t, t_out - 0.4, t_out))
        if rp > 0:
            r = 14 + 6 * math.sin((t - E(f"{k}-w")) * 8)
            text_c(d, (W / 2, 1008), "Herhaal!", font(60), (*GOLD_D, int(255 * rp)))
            d.rounded_rectangle([W / 2 - 360, 120 + 150, W / 2 + 360, 270 + 6], radius=3, fill=(*GOLD, int(255 * rp))) if False else None
    return ov

# ---------------------------------------------------------------- samenstellen
SCENES = [(scene_intro, -1, B1, 0.4), (scene_letters, B1, B2, 0.4), (scene_lengte, B2, B3, 0.4), (scene_woord, B3, B4, 0.4), (scene_oefen, B4, B5, 0.4), (scene_slot, B5, TOTAAL + 1, 0.4)]
def frame(t):
    img = Image.new("RGBA", (W, H), BG + (255,)); balken(img)
    for fn, a, b, f in SCENES:
        if fn in (scene_intro,): al = 1.0 if t < b - f else clamp((b - t) / f)
        elif fn is scene_slot: al = seg(t, a, a + f)
        else: al = win(t, a - f * 0.0, b, f)
        if t < a - 0.01 or t > b + 0.01: continue
        if al <= 0: continue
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
    out = os.path.join(UIT, "les-06-de-fathah.mp4" if (van == 0 and tot == TOTAAL) else "deel.mp4")
    cmd = ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-"]
    if van == 0 and tot == TOTAAL: cmd += ["-i", AUDIO, "-map", "0:v", "-map", "1:a", "-c:a", "aac", "-b:a", "192k", "-shortest"]
    cmd += ["-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "17", "-preset", "medium", "-movflags", "+faststart", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for n in range(n0, n1):
        p.stdin.write(frame(n / FPS).tobytes())
        if n % 150 == 0: print("frame", n, "/", n1, flush=True)
    p.stdin.close(); p.wait(); print("klaar", out)
main()
