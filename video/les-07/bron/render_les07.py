# Alif Ba Korani - instructievideo Les 7 (bladzijde 11: de kasrah). Pillow -> FFmpeg, stijl van les 1-4 (crème/goud, Arial Nova).
# Arabisch komt uitsluitend uit glyphs/*.png (echte Unicode-tekst door Edge met Amiri, zie maak_glyphs.py) en uit pagina-11.jpg.
# Gebruik: python render_les07.py [--stil T [T..]]   (zonder opties: volledige video)
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
HERE = os.path.dirname(os.path.abspath(__file__)); UIT = os.path.join(HERE, "..", "uit"); os.makedirs(UIT, exist_ok=True)
FB, FR = "C:/Windows/Fonts/ArialNova-Bold.ttf", "C:/Windows/Fonts/ArialNova.ttf"
W, H, FPS = 1920, 1080, 30
BG = (255, 251, 240); GOLD = (201, 150, 24); GOLD_D = (158, 112, 10); GOLD_L = (244, 214, 120); INK = (43, 38, 30); RED = (214, 32, 74)
AUDIO = os.path.join(UIT, "voiceover.mp3"); TL = json.load(open(os.path.join(HERE, "timeline.json"))); TOTAAL = TL["_totaal"]
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def seg(t, a, b): return ease((t - a) / (b - a)) if b > a else (1.0 if t >= a else 0.0)
def lerp(a, b, k): return a + (b - a) * k
def pulse(t, a, b, f=0.25): return clamp(min((t - a) / f, (b - t) / f)) if b > a else 0.0
_fc = {}
def font(sz, bold=True):
    k = (sz, bold)
    if k not in _fc: _fc[k] = ImageFont.truetype(FB if bold else FR, sz)
    return _fc[k]
def text_c(d, xy, txt, f, fill):
    if fill[3] > 0: d.text(xy, txt, font=f, fill=fill, anchor="mm")
_gc = {}
def gl(n):
    if n not in _gc: _gc[n] = Image.open(os.path.join(HERE, "glyphs", n + ".png")).convert("RGBA")
    return _gc[n]
def put(base, im, cx, cy, s=1.0, a=1.0, dx=0, dy=0):
    if im is None or a <= 0: return
    if s != 1.0: im = im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)
    if a < 1.0: im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * a)))
    base.alpha_composite(im, (int(cx + dx - im.width / 2), int(cy + dy - im.height / 2)))
def glow(base, im, cx, cy, s, a, col=GOLD, rad=26):
    if a <= 0: return
    al = im.getchannel("A"); big = al.resize((int(al.width * s), int(al.height * s)), Image.LANCZOS).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(rad))
    g = Image.new("RGBA", big.size, (*col, 0)); g.putalpha(big.point(lambda v: int(min(255, v * 1.6) * a)))
    base.alpha_composite(g, (int(cx - g.width / 2), int(cy - g.height / 2)))
def mark_dy(k):
    bf, bk = gl(f"{k}_F").getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox(), gl(f"{k}_K").getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
    return (bk[1] + bk[3]) / 2 - (bf[1] + bf[3]) / 2
def chip(d, cx, cy, txt, on, a, w=420, f=46, red=False):
    c = RED if red else GOLD
    d.rounded_rectangle([cx - w / 2, cy - 42, cx + w / 2, cy + 42], radius=42, outline=(*c, int(255 * a)), width=5, fill=(*c, int(255 * a * (0.10 + 0.90 * on))))
    tc = tuple(int(lerp(c1, c2, on)) for c1, c2 in zip(GOLD_D if not red else RED, (255, 255, 255)))
    text_c(d, (cx, cy), txt, font(f), (*tc, int(255 * a)))
def label(d, cx, cy, txt, a=1.0, f=44, col=INK, bold=False): text_c(d, (cx, cy), txt, font(f, bold), (*col, int(255 * a)))

# ------------------------------------------------------------- bladzijde (camera)
PAGE = Image.open(os.path.join(HERE, "pagina-11.jpg")).convert("RGB"); PW, PH = PAGE.size
PAD = 1100; PADDED = Image.new("RGB", (PW + 2 * PAD, PH + 2 * PAD), BG); PADDED.paste(PAGE, (PAD, PAD))
VX, VY, VW, VH = 760, 40, 1120, 1000
COLS = (.7307, .5849, .4391, .2950, .1475); ROWS = (.2585, .3829, .4928, .6075, .7186, .8333); TWH = ((.1286, .0966), (.1252, .0870), (.1252, .0882), (.1252, .0882), (.1252, .0894), (.1286, .0870))
def tile(i):  # 1-based, leesvolgorde (rechts->links, boven->onder)
    r, c = divmod(i - 1, 5); return (COLS[c], ROWS[r], .1286, TWH[r][1])
FULL = (PW / 2, PH / 2, VH / PH); CAM_TOP = (PW / 2, PH * 0.29, 1.45); CAM_GRID = (PW / 2, PH * 0.60, 1.30)
def cam(t, keys):
    for (t0, c0), (t1, c1) in zip(keys, keys[1:]):
        if t0 <= t <= t1: e = ease((t - t0) / (t1 - t0)); return tuple(lerp(a, b, e) for a, b in zip(c0, c1))
    return keys[-1][1] if t > keys[-1][0] else keys[0][1]
def page_view(t, keys, extra):
    cx, cy, s = cam(t, keys); l, tp = cx - VW / (2 * s) + PAD, cy - VH / (2 * s) + PAD
    view = PADDED.resize((VW, VH), Image.LANCZOS, box=(l, tp, l + VW / s, tp + VH / s)).convert("RGBA")
    ov = Image.new("RGBA", (VW, VH), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    def box(rect, a, fillc=GOLD_L, wd=6):
        x, y, w, h = rect; P = lambda px, py: (VW / 2 + (px - cx) * s, VH / 2 + (py - cy) * s)
        x0, y0 = P(x * PW - 5, y * PH - 5); x1, y1 = P((x + w) * PW + 5, (y + h) * PH + 5)
        d.rounded_rectangle([x0, y0, x1, y1], radius=16, outline=(*GOLD, int(255 * a)), width=wd, fill=(*fillc, int(95 * a)))
    extra(t, box); view.alpha_composite(ov); return view

# ------------------------------------------------------------- tijden
S = {k: v for k, v in TL.items()}
B = [0, S["s2"][0], S["s3a"][0], S["s4"][0], S["s5"][0], S["s6"][0], S["s7"][0], TOTAAL + 1]
FADE = 0.4
def scene_alpha(i, t): return clamp((t - (B[i] - FADE)) / FADE) * clamp((B[i + 1] + 0.05 - t) / FADE) if i > 0 else clamp((B[1] + 0.05 - t) / FADE)
COL3 = ((1400, "ba", "bi"), (960, "ta", "ti"), (520, "dja", "dji"))   # rechts -> links
LY = 470

# ------------------------------------------------------------- scene 1
def sc1(L, t):
    t0, t1 = S["s1"]
    def extra(t, box):
        w = pulse(t, t0 + 4.8, t0 + 8.4, .5)
        box((.245, .048, .115, .042), w); box((.60, .095, .095, .035), w * .0)
    keys = [(0, FULL), (2.8, FULL), (5.2, CAM_TOP), (t1 + 1, CAM_TOP)]
    L.paste(page_view(t, keys, extra), (VX, VY))
    d = ImageDraw.Draw(L, "RGBA")
    a = seg(t, 0.3, 1.0); CX = 380
    text_c(d, (CX, 220), "LES 7", font(96), (*GOLD_D, int(255 * a)))
    d.rounded_rectangle([CX - 100, 290, CX + 100, 297], radius=4, fill=(*GOLD, int(255 * a)))
    text_c(d, (CX, 380), "De kasrah", font(76), (*INK, int(255 * a)))
    hv = seg(t, t0 + 4.2, t0 + 5.2)
    put(L, gl("ba_ink"), CX, 660, .62, hv); put(L, gl("ba_K"), CX, 660, .62, hv)
    text_c(d, (CX, 880), "Nieuw klinkerteken", font(40, False), (*INK, int(230 * hv)))

# ------------------------------------------------------------- scene 2 / 3 (drie letters)
def kasra_in(L, k, cx, t, a0, a1):       # rood streepje verschijnt onder de letter
    p = seg(t, a0, a1)
    if p > 0: put(L, gl(f"{k}_K"), cx, LY, .8, p, dy=-22 * (1 - p))
def sc2(L, t):
    d = ImageDraw.Draw(L, "RGBA"); t2 = S["s2"]
    a_in = seg(t, t2[0] - .2, t2[0] + .5)
    kk = {"ba": S["k_ba"], "ta": S["k_ta"], "dja": S["k_dja"]}
    label(d, 960, 120, "De kasrah geeft een korte ie-klank", a_in, 56, INK, True)
    for cx, k, rd in COL3:
        c0, c1 = kk[k]; on = pulse(t, c0, c1 + .35, .12)
        # kolomkaart
        d.rounded_rectangle([cx - 205, 215, cx + 205, 840], radius=40, fill=(255, 255, 255, int(255 * a_in)), outline=(*GOLD_L, int(255 * a_in)), width=4)
        # letter in inkt of goud (tijdens de opname); streepje apart
        glow(L, gl(f"{k}_ink"), cx, LY, .8, on * .8)
        put(L, gl(f"{k}_ink"), cx, LY, .8, a_in * (1 - on)); put(L, gl(f"{k}_gold"), cx, LY, .8, on)
        # streepje: ba tijdens de uitleg, ta/dja vlak voor hun opname
        if k == "ba": kasra_in(L, k, cx, t, t2[0] + 2.0, t2[0] + 3.0)
        else: kasra_in(L, k, cx, t, c0 - 0.9, c0 - .35)
        kd = pulse(t, c0 - .1, c1 + .35, .12)
        label(d, cx, 805, rd, seg(t, c0 - .7, c0 - .3), 62, GOLD_D, True)
        if kd > 0: pass
    # wijzer "kasrah" naar het streepje van ba
    wa = pulse(t, t2[0] + 2.4, t2[0] + 5.2, .4)
    if wa > 0:
        chip(d, 1400, 910, "kasrah", 1.0, wa, 300, 50, True)
def sc3(L, t):
    d = ImageDraw.Draw(L, "RGBA"); ta, tb = S["s3a"], S["s3b"]
    a_in = seg(t, ta[0] - .2, ta[0] + .5)
    mv = seg(t, tb[0] + .3, tb[0] + 2.2)        # streepje glijdt van boven naar onder
    fk = {"ba": (S["f_ba"], S["k3_ba"]), "ta": (S["f_ta"], S["k3_ta"]), "dja": (S["f_dja"], S["k3_dja"])}
    title = "Boven: korte a" if mv < .5 else "Onder: korte ie"
    label(d, 960, 120, "Boven of onder?", a_in, 60, INK, True)
    for cx, k, rd in COL3:
        (f0, f1), (k0, k1) = fk[k]
        d.rounded_rectangle([cx - 205, 215, cx + 205, 840], radius=40, fill=(255, 255, 255, int(255 * a_in)), outline=(*GOLD_L, int(255 * a_in)), width=4)
        on = max(pulse(t, f0, f1 + .3, .12), pulse(t, k0, k1 + .3, .12))
        glow(L, gl(f"{k}_ink"), cx, LY, .8, on * .8)
        put(L, gl(f"{k}_ink"), cx, LY, .8, a_in * (1 - on)); put(L, gl(f"{k}_gold"), cx, LY, .8, on)
        dy = mark_dy(k) * .8
        appear = seg(t, ta[0] + 2.0, ta[0] + 3.0)
        if mv <= 0:
            put(L, gl(f"{k}_F"), cx, LY, .8, appear)
        else:
            put(L, gl(f"{k}_F"), cx, LY, .8, 1 - mv, dy=dy * mv); put(L, gl(f"{k}_K"), cx, LY, .8, mv, dy=-dy * (1 - mv))
        a_lab = pulse(t, f0 - .6, f1 + .5, .2); k_lab = pulse(t, k0 - .6, k1 + .5, .2)
        label(d, cx, 805, {"ba": "ba", "ta": "ta", "dja": "dja"}[k], a_lab, 62, GOLD_D, True)
        label(d, cx, 805, rd, k_lab, 62, GOLD_D, True)
    # uitleg onderaan
    pa = pulse(t, ta[0] + 3.4, ta[1] + 3.5, .3); pb = seg(t, tb[0] + 1.4, tb[0] + 2.2)
    chip(d, 960, 900, "streepje boven  =  a", pa if mv < .5 else 0, 1.0, 640, 44, True)
    chip(d, 960, 900, "streepje onder  =  ie", pb, 1.0, 640, 44, True)

# ------------------------------------------------------------- scene 4: kort en lang
def finger(d, cx, cy, p):
    """Eén vinger gaat open: p 0 (gekruld) .. 1 (gestrekt). Eenvoudige tekening."""
    d.rounded_rectangle([cx - 70, cy, cx + 70, cy + 110], radius=40, fill=(*GOLD_L, 255), outline=(*GOLD_D, 255), width=5)       # vuist
    ang = lerp(105, -5, p) * math.pi / 180; L = 150; wd = 44
    x0, y0 = cx, cy + 10; x1, y1 = x0 + math.sin(ang) * L, y0 - math.cos(ang) * L
    d.line([(x0, y0), (x1, y1)], fill=(*GOLD_D, 255), width=wd + 8); d.line([(x0, y0), (x1, y1)], fill=(*GOLD_L, 255), width=wd)
    for (x, y) in ((x0, y0), (x1, y1)): d.ellipse([x - wd / 2, y - wd / 2, x + wd / 2, y + wd / 2], fill=(*GOLD_L, 255), outline=(*GOLD_D, 255), width=5)
def sc4(L, t):
    d = ImageDraw.Draw(L, "RGBA"); t4 = S["s4"]; k4 = S["k4"]; ke = S["k4_lang_einde"]
    a_in = seg(t, t4[0] - .2, t4[0] + .5)
    label(d, 960, 100, "Kort en lang", a_in, 60, INK, True)
    # twee kaarten: rechts bi (kasrah), links bii (lange yaa)  (RTL: eerste rechts)
    RX, LX = 1330, 590
    on1 = pulse(t, k4[0], k4[1] + .3, .1); on2 = pulse(t, k4[1] + .4, ke, .15)
    for cx, nm, on in ((RX, "bi", on1), (LX, "bii", on2)):
        d.rounded_rectangle([cx - 340, 170, cx + 340, 560], radius=40, fill=(255, 255, 255, int(255 * a_in)), outline=(*GOLD_L, int(255 * a_in)), width=4)
        base = gl(f"{nm}_ink"); sc = .6
        glow(L, base, cx, 365, sc, on * .8)
        put(L, base, cx, 365, sc, a_in * (1 - on))
        gold = Image.new("RGBA", base.size, (*GOLD, 0)); gold.putalpha(base.getchannel("A")); put(L, gold, cx, 365, sc, on)
        put(L, gl(f"{nm}_mark"), cx, 365, sc, a_in)
    label(d, RX, 600, "kasrah", a_in, 46, RED, True); label(d, LX, 600, "lange yaa", a_in, 46, INK, True)
    # tijdsbalken (1 tel = 280 px)
    TEL = 280; by = 700
    for cx, tels, nm, t0, t1 in ((RX, 1, "1 tel", k4[0], k4[1]), (LX, 2, "2 tellen", k4[1] + .3, ke)):
        left = cx + TEL * tels / 2 - 0   # RTL: balk vult van rechts naar links
        x_r = cx + TEL * tels / 2; x_l = x_r - TEL * tels
        d.rounded_rectangle([x_l, by - 28, x_r, by + 28], radius=28, fill=(*GOLD_L, int(110 * a_in)), outline=(*GOLD, int(255 * a_in)), width=4)
        p = seg(t, t0, t1) if nm == "1 tel" else seg(t, t0, t1)
        if p > 0: d.rounded_rectangle([x_r - TEL * tels * p, by - 28, x_r, by + 28], radius=28, fill=(*GOLD, 255))
        for i in range(1, tels): d.line([(x_r - TEL * i, by - 28), (x_r - TEL * i, by + 28)], fill=(*GOLD_D, int(255 * a_in)), width=5)
        label(d, (x_l + x_r) / 2, by + 75, nm, a_in, 44, GOLD_D, True)
    # kasrah = geluid, lange yaa = (stil: geen originele opname beschikbaar)
    # vinger: tijdens de zin over de vinger
    fa = pulse(t, t4[0] + t4[1] - t4[0] - 4.6 - .3 + .35, k4[0] - .2, .4)
    fs = t4[1] - 4.3
    if fa > 0:
        p = seg(t, fs + .4, fs + 1.6)
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dd = ImageDraw.Draw(lay); finger(dd, 960, 840, p)
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * fa))); L.alpha_composite(lay)
        label(d, 1130, 880, "één vinger open = 1 tel", fa, 40, INK)

# ------------------------------------------------------------- woorden (scene 5 en 6)
WRD = {"w_alima": ("alima", ["'a", "li", "ma"], 1), "w_sami3a": ("sami3a", ["sa", "mi", "'a"], 1), "w_shariba": ("shariba", ["sja", "ri", "ba"], 1), "w_amila": ("amila", ["'a", "mi", "la"], 1)}
def word_block(L, t, key, a, t_vis, extra_pulse=None):
    """Woord groot + drie lettergrepen; lichten op in leesvolgorde (rechts->links) op de tijden uit de originele opname."""
    d = ImageDraw.Draw(L, "RGBA"); k, syl, _ = WRD[key]; dl = S[key + "_delen"]
    # woord
    WCY = 330; ws = .72
    glow_whole = pulse(t, dl[3][0], dl[3][1] + .3, .12)
    on = [pulse(t, dl[i][0], dl[i][1] + .12, .1) for i in range(3)]
    for i in range(3):
        o = max(on[i], glow_whole)
        if o > 0: glow(L, gl(f"w_{k}_L{i}ink"), 960, WCY, ws, o * .7 * a)
    for i in range(3):
        o = max(on[i], glow_whole)
        put(L, gl(f"w_{k}_L{i}ink"), 960, WCY, ws, a * (1 - o)); put(L, gl(f"w_{k}_L{i}gold"), 960, WCY, ws, a * o)
    # tekens: rood, het middelste extra (kasrah) groot oplichten
    mid = pulse(t, dl[1][0] - .05, dl[1][1] + .2, .1) if True else 0
    marks = gl(f"w_{k}_marks"); put(L, marks, 960, WCY, ws, a)
    if mid > 0: glow(L, gl(f"s_{k}_1mark"), 0, 0, 0.01, 0)
    # lettergrepen (rechts -> links)
    SX = (1240, 960, 680); SY = 735
    ap = seg(t, t_vis, t_vis + .6) * a
    for i in range(3):
        cx = SX[i]; o = on[i]
        d.rounded_rectangle([cx - 120, SY - 140, cx + 120, SY + 120], radius=34, fill=(255, 255, 255, int(255 * ap)), outline=(*(GOLD if o > .1 else GOLD_L), int(255 * ap)), width=5 if o < .1 else 8)
        if o > 0: glow(L, gl(f"s_{k}_{i}ink"), cx, SY - 15, .4, o * .8 * a, rad=18)
        put(L, gl(f"s_{k}_{i}ink"), cx, SY - 15, .4, ap * (1 - o)); put(L, gl(f"s_{k}_{i}gold"), cx, SY - 15, .4, ap * o)
        put(L, gl(f"s_{k}_{i}mark"), cx, SY - 15, .4, ap)
        label(d, cx, SY + 150, syl[i], ap, 46, GOLD_D, True)
        if i < 2: label(d, (SX[i] + SX[i + 1]) / 2, SY - 15, "–", ap, 70, INK)
    return glow_whole
def arrow_rl(d, y, a):
    if a <= 0: return
    d.line([(1560, y), (380, y)], fill=(*GOLD, int(255 * a)), width=6); d.polygon([(340, y), (400, y - 24), (400, y + 24)], fill=(*GOLD, int(255 * a)))
def sc5(L, t):
    d = ImageDraw.Draw(L, "RGBA"); t5 = S["s5"]; k = "alima"; dl = S["w_alima_delen"]
    a = seg(t, t5[0] - .2, t5[0] + .6)
    word_block(L, t, "w_alima", a, t5[0] + 3.8)
    label(d, 960, 90, "Fathah en kasrah samen", a, 56, INK, True)
    # tijdens de uitleg: streepjes oplichten; de kasrah (rood) extra
    hint = pulse(t, t5[0] + 1.8, t5[0] + 4.0, .4)
    if hint > 0:
        mk = gl(f"w_{k}_marks"); glow(L, mk, 960, 330, .72, hint * .9, RED, 22)
    km = pulse(t, dl[1][0] - .1, dl[1][1] + .35, .12)
    if km > 0: glow(L, gl(f"s_{k}_1mark"), 960, 735 - 15, .4, km, RED, 14)
    whole = pulse(t, dl[3][0], dl[3][1] + .3, .15)
    chip(d, 960, 985, "'alima  =  hij wist", whole, a * seg(t, dl[3][0] - .3, dl[3][0]), 560, 40)
def sc6(L, t):
    d = ImageDraw.Draw(L, "RGBA"); t6 = S["s6"]
    order = ["w_sami3a", "w_shariba", "w_amila"]
    t_first = S[order[0]][0]
    # uitleg: bladzijde met de drie woorden gemarkeerd
    a_page = seg(t, t6[0] - .2, t6[0] + .5) * (1 - seg(t, t_first - .6, t_first - .1))
    if a_page > 0:
        tiles = {7: S["s6"][0] + 3.6, 13: S["s6"][0] + 4.6, 4: S["s6"][0] + 5.6}
        def extra(t, box):
            for i, t0 in tiles.items(): box(tile(i), seg(t, t0, t0 + .4))
        keys = [(0, (PW / 2, PH * 0.50, 1.25)), (1e6, (PW / 2, PH * 0.50, 1.25))]
        v = page_view(t, keys, extra); v.putalpha(v.getchannel("A").point(lambda x: int(x * a_page))); L.alpha_composite(v, (VX, VY))
        label(d, 380, 330, "Welke letter", a_page, 56, INK, True); label(d, 380, 400, "heeft welk teken?", a_page, 56, INK, True)
        chip(d, 380, 560, "fathah: boven", 0, a_page, 520, 44, False); chip(d, 380, 680, "kasrah: onder", 0, a_page, 520, 44, True)
        put(L, gl("ba_F"), 380, 830, .38, a_page * seg(t, t6[0] + 1.5, t6[0] + 2.2)); put(L, gl("ba_K"), 520, 830, .38, a_page * seg(t, t6[0] + 2.0, t6[0] + 2.7))
        put(L, gl("ba_ink"), 380, 830, .38, a_page * seg(t, t6[0] + 1.5, t6[0] + 2.2)); put(L, gl("ba_ink"), 520, 830, .38, a_page * seg(t, t6[0] + 2.0, t6[0] + 2.7))
    for i, key in enumerate(order):
        c0, c1 = S[key]; start = c0 - .5; end = (S[order[i + 1]][0] - .5) if i < 2 else (S["s7"][0] - .3)
        a = clamp((t - start) / .3) * clamp((end + .3 - t) / .3) if True else 0
        if a <= 0: continue
        word_block(L, t, key, a, start + .1)
        label(d, 960, 90, f"Woord {i + 1} van 3", a, 52, INK, True)
        rep = seg(t, c1 + .05, c1 + .3) * a
        chip(d, 960, 985, "Nu jij: herhaal!", 1.0, rep, 520, 44, True)
        km = pulse(t, S[key + "_delen"][1][0] - .1, S[key + "_delen"][1][1] + .35, .12)
        if km > 0: glow(L, gl(f"s_{WRD[key][0]}_1mark"), 960, 735 - 15, .4, km * a, RED, 14)

# ------------------------------------------------------------- scene 7
def sc7(L, t):
    d = ImageDraw.Draw(L, "RGBA"); t7 = S["s7"]; a = seg(t, t7[0] - .2, t7[0] + .5)
    end_t = TOTAAL - 3.4
    def extra(t, box):
        t_s = t7[0] + 7.2; per = 0.22
        for i in range(1, 31):
            on = pulse(t, t_s + (i - 1) * per, t_s + (i - 1) * per + .5, .12) if t < end_t else 0
            if on > 0: box(tile(i), on * .9)
    keys = [(0, FULL), (1e6, FULL)]
    v = page_view(t, keys, extra); v.putalpha(v.getchannel("A").point(lambda x: int(x * a))); L.alpha_composite(v, (VX, VY))
    CX = 380
    text_c(d, (CX, 200), "Onthoud", font(76), (*GOLD_D, int(255 * a)))
    d.rounded_rectangle([CX - 100, 262, CX + 100, 268], radius=3, fill=(*GOLD, int(255 * a)))
    ia = seg(t, t7[0] + 1.2, t7[0] + 2.0); ib = seg(t, t7[0] + 3.6, t7[0] + 4.4)
    put(L, gl("ba_ink"), 250, 520, .36, ia); put(L, gl("ba_F"), 250, 520, .36, ia)
    label(d, 510, 480, "fathah", ia, 42, RED, True); label(d, 510, 540, "boven", ia, 40, INK)
    put(L, gl("ba_ink"), 250, 760, .36, ib); put(L, gl("ba_K"), 250, 760, .36, ib)
    label(d, 510, 720, "kasrah", ib, 42, RED, True); label(d, 510, 780, "onder = ie", ib, 40, INK)
    fa = seg(t, end_t, end_t + .8)
    if fa > 0:
        d.rectangle([0, 0, W, H], fill=(255, 251, 240, int(235 * fa)))
        text_c(d, (W // 2, 470), "Luister, lees en herhaal!", font(104), (*GOLD_D, int(255 * fa)))
        d.rounded_rectangle([W // 2 - 220, 560, W // 2 + 220, 568], radius=4, fill=(*GOLD, int(255 * fa)))
        text_c(d, (W // 2, 650), "Alif Ba Korani  ·  Les 7", font(46, False), (*INK, int(200 * fa)))

SCENES = [sc1, sc2, sc3, sc4, sc5, sc6, sc7]
def balken(img):
    d = ImageDraw.Draw(img)
    for i in range(14):
        col = tuple(int(lerp(a, b, i / 13)) for a, b in zip(GOLD, GOLD_L)); d.line([(0, i), (W, i)], fill=col); d.line([(0, H - 1 - i), (W, H - 1 - i)], fill=col)
def frame(t):
    img = Image.new("RGBA", (W, H), BG + (255,))
    for i, fn in enumerate(SCENES):
        a = scene_alpha(i, t)
        if a <= 0: continue
        L = Image.new("RGBA", (W, H), (0, 0, 0, 0)); fn(L, t)
        if a < 1: L.putalpha(L.getchannel("A").point(lambda v: int(v * a)))
        img.alpha_composite(L)
    if B[1] - .3 < t:
        d = ImageDraw.Draw(img, "RGBA"); aa = seg(t, B[1] - .3, B[1] + .4) * (1 - seg(t, B[6] + 2, B[6] + 2.5))
        text_c(d, (200, 62), "Les 7 · De kasrah", font(34), (*GOLD_D, int(220 * aa)))
    out = img.convert("RGB"); balken(out); return out
def main():
    if "--stil" in sys.argv:
        i = sys.argv.index("--stil") + 1
        while i < len(sys.argv) and not sys.argv[i].startswith("--"):
            t = float(sys.argv[i]); frame(t).save(os.path.join(UIT, f"stil_{t:06.2f}.png")); i += 1
        return
    n = int(round(TOTAAL * FPS)); out = os.path.join(UIT, "les-07-de-kasrah.mp4")
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", AUDIO,
           "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", "-t", f"{TOTAAL:.3f}", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(frame(i / FPS).tobytes())
        if i % 150 == 0: print(f"{i}/{n}", flush=True)
    p.stdin.close(); p.wait(); print("klaar", out, f"{TOTAAL:.2f}s")
if __name__ == "__main__": main()
