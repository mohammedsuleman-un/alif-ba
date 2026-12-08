# Alif Ba Korani - instructievideo Les 8 (bladzijde 12: de dammah). Pillow -> FFmpeg, stijl van les 1-4 (crème/goud, Arial Nova).
# Arabisch komt uitsluitend uit glyphs/*.png (echte Unicode-tekst door Edge met Amiri, zie maak_glyphs.py) en uit pagina-12.jpg.
# Gebruik: python render_les08.py [--stil T [T..]]   (zonder opties: volledige video)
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
    if a <= 0.01: return
    c = RED if red else GOLD
    d.rounded_rectangle([cx - w / 2, cy - 42, cx + w / 2, cy + 42], radius=42, outline=(*c, int(255 * a)), width=5, fill=(*c, int(255 * a * (0.10 + 0.90 * on))))
    tc = tuple(int(lerp(c1, c2, on)) for c1, c2 in zip(GOLD_D if not red else RED, (255, 255, 255)))
    text_c(d, (cx, cy), txt, font(f), (*tc, int(255 * a)))
def label(d, cx, cy, txt, a=1.0, f=44, col=INK, bold=False): text_c(d, (cx, cy), txt, font(f, bold), (*col, int(255 * a)))

# ------------------------------------------------------------- bladzijde (camera)
PAGE = Image.open(os.path.join(HERE, "pagina-12.jpg")).convert("RGB"); PW, PH = PAGE.size
PAD = 1100; PADDED = Image.new("RGB", (PW + 2 * PAD, PH + 2 * PAD), BG); PADDED.paste(PAGE, (PAD, PAD))
VX, VY, VW, VH = 760, 40, 1120, 1000
COLS = (.7324, .5832, .4340, .2847, .1355); ROWS = (.2669, .3925, .5060, .6232, .7379, .8539); HS = (.099, .0906, .0906, .0906, .0906, .0906)
def tile(i):  # 1-based, leesvolgorde (rechts->links, boven->onder)
    r, c = divmod(i - 1, 5); return (COLS[c], ROWS[r], .1286, HS[r])
FULL = (PW / 2, PH / 2, VH / PH); CAM_TOP = (PW / 2, PH * 0.17, 1.5); CAM_GRID = (PW / 2, PH * 0.60, 1.30)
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
B = [0, S["s2"][0], S["s3"][0], S["s4"][0], S["s5"][0], S["s6a"][0], S["s7"][0], TOTAAL + 1]
FADE = 0.4
def scene_alpha(i, t): return clamp((t - (B[i] - FADE)) / FADE) * clamp((B[i + 1] + 0.05 - t) / FADE) if i > 0 else clamp((B[1] + 0.05 - t) / FADE)
COL3 = ((1400, "ba", "ba"), (960, "ta", "ta"), (520, "dja", "dja"))   # rechts -> links
LY = 440
_mi = {}
def markimg(n):      # los klinkerteken (uitgesneden uit de glyph van ba)
    if n not in _mi:
        im = gl("ba_" + n); bb = im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox(); _mi[n] = im.crop(bb)
    return _mi[n]
def mouth(L, cx, cy, r, a, k=0.0):
    """Eenvoudig gezichtje met ronde lippen (alleen vectorvormen); k = 0..1: lippen extra rond tijdens de klank."""
    if a <= 0: return
    S2 = int(r * 3.2); lay = Image.new("RGBA", (S2, S2), (0, 0, 0, 0)); d = ImageDraw.Draw(lay); c = S2 / 2
    d.ellipse([c - r, c - r, c + r, c + r], fill=(255, 226, 190, 255), outline=(*GOLD_D, 255), width=6)          # gezicht
    for sx in (-1, 1):                                                                                           # ogen
        d.ellipse([c + sx * r * .36 - r * .09, c - r * .34 - r * .11, c + sx * r * .36 + r * .09, c - r * .34 + r * .11], fill=(*INK, 255))
    d.arc([c - r * .08, c - r * .22, c + r * .08, c + r * .02], 20, 160, fill=(190, 140, 110, 255), width=4)      # neus
    rx, ry = r * .30 * (1 - .10 * k), r * .30 * (1 + .12 * k)
    my = c + r * .38
    d.ellipse([my - my + c - rx - 10, my - ry - 10, c + rx + 10, my + ry + 10], fill=(214, 60, 90, 255))        # lippen (rond)
    d.ellipse([c - rx * .55, my - ry * .55, c + rx * .55, my + ry * .55], fill=(110, 28, 44, 255))              # opening
    lay.putalpha(lay.getchannel("A").point(lambda v: int(v * a))); L.alpha_composite(lay, (int(cx - lay.width / 2), int(cy - lay.height / 2)))
def cardrect(d, cx, y0, y1, a, hw=205): d.rounded_rectangle([cx - hw, y0, cx + hw, y1], radius=40, fill=(255, 255, 255, int(255 * a)), outline=(*GOLD_L, int(255 * a)), width=4)

# ------------------------------------------------------------- scene 1
def sc1(L, t):
    t0, t1 = S["s1"]
    def extra(t, box):
        box((.31, .026, .31, .058), pulse(t, t0 + 3.2, t0 + 5.8, .4))
        box((.645, .072, .30, .046), pulse(t, t0 + 4.2, t0 + 6.4, .4))
    keys = [(0, FULL), (2.4, FULL), (4.4, CAM_TOP), (t1 + 1.5, CAM_TOP)]
    L.paste(page_view(t, keys, extra), (VX, VY))
    d = ImageDraw.Draw(L, "RGBA")
    a = seg(t, 0.3, 1.0); CX = 380
    text_c(d, (CX, 220), "LES 8", font(96), (*GOLD_D, int(255 * a)))
    d.rounded_rectangle([CX - 100, 290, CX + 100, 297], radius=4, fill=(*GOLD, int(255 * a)))
    text_c(d, (CX, 380), "De dammah", font(76), (*INK, int(255 * a)))
    hv = seg(t, t0 + 3.2, t0 + 4.2)
    put(L, gl("ba_ink"), CX, 660, .62, hv); put(L, gl("ba_D"), CX, 660, .62, hv)
    text_c(d, (CX, 880), "Derde klinkerteken", font(40, False), (*INK, int(230 * hv)))

# ------------------------------------------------------------- scene 2: dammah + mond
def sc2(L, t):
    d = ImageDraw.Draw(L, "RGBA"); t2 = S["s2"]
    a_in = seg(t, t2[0] - .2, t2[0] + .5)
    kk = {"ba": S["d_ba"], "ta": S["d_ta"], "dja": S["d_dja"]}
    label(d, 960, 90, "De dammah geeft een korte oe-klank", a_in, 56, INK, True)
    for cx, k, rd in COL3:
        c0, c1 = kk[k]; on = pulse(t, c0, c1 + .35, .12)
        cardrect(d, cx, 175, 715, a_in)
        glow(L, gl(f"{k}_ink"), cx, LY, .66, on * .8)
        put(L, gl(f"{k}_ink"), cx, LY, .66, a_in * (1 - on)); put(L, gl(f"{k}_gold"), cx, LY, .66, on)
        p = seg(t, t2[0] + 0.9, t2[0] + 1.9) if k == "ba" else seg(t, c0 - 0.9, c0 - .35)
        if p > 0: put(L, gl(f"{k}_D"), cx, LY, .66, p, dy=-22 * (1 - p))
    # uitleg onderaan: naam, waaw-vergelijking, mond
    wa = pulse(t, t2[0] + 1.0, t2[0] + 3.0, .4)
    chip(d, 1400, 880, "dammah", 1.0, wa, 300, 50, True)
    wv = pulse(t, t2[0] + 2.3, t2[0] + 4.4, .4)
    if wv > 0:
        put(L, gl("waw_ink"), 700, 870, .33, wv); label(d, 960, 870, "lijkt op een kleine waaw", wv, 40, INK)
    mv = seg(t, t2[0] + 4.9, t2[0] + 5.6) * (1 - seg(t, B[2] - .2, B[2] + .1))
    ks = max(pulse(t, kk[k][0], kk[k][1] + .3, .1) for k in kk)
    mouth(L, 960, 880, 82, mv, ks)
    label(d, 960, 1005, "lippen rond: oe", mv, 38, INK)

# ------------------------------------------------------------- scene 3: fathah - kasrah - dammah
VOW = ((1380, "f", "F", "Fathah", "korte a"), (960, "k", "K", "Kasrah", "korte ie"), (540, "d", "D", "Dammah", "korte oe"))
ROW = (("ba", 360), ("ta", 580), ("dja", 800))
def sc3(L, t):
    d = ImageDraw.Draw(L, "RGBA"); t3 = S["s3"]; a_in = seg(t, t3[0] - .2, t3[0] + .5)
    label(d, 960, 62, "Drie klinkertekens", a_in, 54, INK, True)
    hdr = {"f": t3[0] + 1.3, "k": t3[0] + 3.0, "d": t3[0] + 4.5}
    for cx, v, M, nm, snd in VOW:
        ap = seg(t, hdr[v], hdr[v] + .5) * a_in; hot = pulse(t, hdr[v] + .1, hdr[v] + 1.6, .3)
        if ap > 0:
            chip(d, cx, 135, nm, hot, ap, 330, 46, True)
            mk = markimg(M); put(L, mk, cx + 128, 135 if M != "K" else 150, .42, ap)
            label(d, cx, 205, snd, ap, 36, INK)
    for r, (k, y) in enumerate(ROW):
        for cx, v, M, nm, snd in VOW:
            cardrect(d, cx, y - 105, y + 105, a_in, 165)
            c0, c1 = S[f"g_{k}_{v}"]; on = pulse(t, c0, c1 + .3, .1)
            glow(L, gl(f"{k}_ink"), cx, y, .34, on * .8, rad=16)
            put(L, gl(f"{k}_ink"), cx, y, .34, a_in * (1 - on)); put(L, gl(f"{k}_gold"), cx, y, .34, on)
            put(L, gl(f"{k}_{M}"), cx, y, .34, seg(t, hdr[v] + .2, hdr[v] + .8) * a_in)

# ------------------------------------------------------------- scene 4: kort en lang
def finger(d, cx, cy, p):
    d.rounded_rectangle([cx - 70, cy, cx + 70, cy + 110], radius=40, fill=(*GOLD_L, 255), outline=(*GOLD_D, 255), width=5)
    ang = lerp(105, -5, p) * math.pi / 180; Ln = 150; wd = 44
    x0, y0 = cx, cy + 10; x1, y1 = x0 + math.sin(ang) * Ln, y0 - math.cos(ang) * Ln
    d.line([(x0, y0), (x1, y1)], fill=(*GOLD_D, 255), width=wd + 8); d.line([(x0, y0), (x1, y1)], fill=(*GOLD_L, 255), width=wd)
    for (x, y) in ((x0, y0), (x1, y1)): d.ellipse([x - wd / 2, y - wd / 2, x + wd / 2, y + wd / 2], fill=(*GOLD_L, 255), outline=(*GOLD_D, 255), width=5)
def sc4(L, t):
    d = ImageDraw.Draw(L, "RGBA"); t4 = S["s4"]; k4 = S["d4"]; ke = S["d4_lang_einde"]
    a_in = seg(t, t4[0] - .2, t4[0] + .5)
    label(d, 960, 100, "Kort en lang", a_in, 60, INK, True)
    RX, LX = 1330, 590
    on1 = pulse(t, k4[0], k4[1] + .3, .1)
    for cx, nm, on in ((RX, "bu", on1), (LX, "buu", 0)):
        cardrect(d, cx, 170, 560, a_in, 340)
        base = gl(f"{nm}_ink"); sc = .6
        glow(L, base, cx, 365, sc, on * .8)
        put(L, base, cx, 365, sc, a_in * (1 - on))
        gold = Image.new("RGBA", base.size, (*GOLD, 0)); gold.putalpha(base.getchannel("A")); put(L, gold, cx, 365, sc, on)
        put(L, gl(f"{nm}_mark"), cx, 365, sc, a_in)
    label(d, RX, 600, "dammah", a_in, 46, RED, True); label(d, LX, 600, "lange waaw", a_in, 46, INK, True)
    TEL = 280; by = 700
    for cx, tels, nm, t0, t1 in ((RX, 1, "1 tel", k4[0], k4[1]), (LX, 2, "2 tellen", k4[1] + .3, ke)):
        x_r = cx + TEL * tels / 2; x_l = x_r - TEL * tels
        d.rounded_rectangle([x_l, by - 28, x_r, by + 28], radius=28, fill=(*GOLD_L, int(110 * a_in)), outline=(*GOLD, int(255 * a_in)), width=4)
        p = seg(t, t0, t1)
        if p > 0: d.rounded_rectangle([x_r - TEL * tels * p, by - 28, x_r, by + 28], radius=28, fill=(*GOLD, 255))
        for i in range(1, tels): d.line([(x_r - TEL * i, by - 28), (x_r - TEL * i, by + 28)], fill=(*GOLD_D, int(255 * a_in)), width=5)
        label(d, (x_l + x_r) / 2, by + 75, nm, a_in, 44, GOLD_D, True)
    fs = t4[1] - 2.4; fa = pulse(t, fs, k4[0] - .1, .4)
    if fa > 0:
        p = seg(t, fs + .3, fs + 1.4)
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dd = ImageDraw.Draw(lay); finger(dd, 960, 840, p)
        lay.putalpha(lay.getchannel("A").point(lambda v: int(v * fa))); L.alpha_composite(lay)
        label(d, 1330, 880, "één vinger open = 1 tel", fa, 40, INK)

# ------------------------------------------------------------- woorden (scene 5 en 6)
WRD = {"kutiba": (["koe", "tie", "ba"], 0, "kutiba = het werd geschreven"), "khuliqa": (["khoe", "lie", "qa"], 0, "khuliqa = hij werd geschapen"),
       "duriba": (["doe", "rie", "ba"], 0, "duriba = hij werd geslagen"), "jumi3a": (["djoe", "mie", "'a"], 0, "djumi'a = het werd verzameld"),
       "kabura": (["ka", "boe", "ra"], 1, "kabura = hij werd groot"), "yahabu": (["ya", "ha", "boe"], 2, "yahabu = hij schenkt")}
MNAME = {0: "dammah", 1: "kasrah", 2: "fathah"}
def word_block(L, t, k, a, t_vis, names=False):
    d = ImageDraw.Draw(L, "RGBA"); syl, di, _ = WRD[k]; dl = S["w_" + k + "_delen"]
    WCY = 330; ws = .72
    gwh = pulse(t, dl[3][0], dl[3][1] + .3, .12)
    on = [pulse(t, dl[i][0], dl[i][1] + .12, .1) for i in range(3)]
    for i in range(3):
        o = max(on[i], gwh)
        if o > 0: glow(L, gl(f"w_{k}_L{i}ink"), 960, WCY, ws, o * .7 * a)
    for i in range(3):
        o = max(on[i], gwh)
        put(L, gl(f"w_{k}_L{i}ink"), 960, WCY, ws, a * (1 - o)); put(L, gl(f"w_{k}_L{i}gold"), 960, WCY, ws, a * o)
    put(L, gl(f"w_{k}_marks"), 960, WCY, ws, a)
    dm = max(on[di], gwh)      # dammah extra oplichten
    if dm > 0: glow(L, gl(f"w_{k}_M{di}"), 960, WCY, ws, dm * a, RED, 20)
    SX = (1240, 960, 680); SY = 735
    ap = seg(t, t_vis, t_vis + .6) * a
    for i in range(3):
        cx = SX[i]; o = on[i]
        d.rounded_rectangle([cx - 120, SY - 140, cx + 120, SY + 120], radius=34, fill=(255, 255, 255, int(255 * ap)), outline=(*(GOLD if o > .1 else GOLD_L), int(255 * ap)), width=5 if o < .1 else 8)
        if o > 0: glow(L, gl(f"s_{k}_{i}ink"), cx, SY - 15, .4, o * .8 * a, rad=18)
        put(L, gl(f"s_{k}_{i}ink"), cx, SY - 15, .4, ap * (1 - o)); put(L, gl(f"s_{k}_{i}gold"), cx, SY - 15, .4, ap * o)
        put(L, gl(f"s_{k}_{i}mark"), cx, SY - 15, .4, ap)
        if o > 0: glow(L, gl(f"s_{k}_{i}mark"), cx, SY - 15, .4, o * a, RED, 12)
        label(d, cx, SY + 150, syl[i], ap, 46, GOLD_D, True)
        if i < 2: label(d, (SX[i] + SX[i + 1]) / 2, SY - 15, "–", ap, 70, INK)
        if names: label(d, cx, 640, MNAME[i], a * names, 40, RED, True)
    return gwh
def arrow_rl(d, y, a):
    if a <= 0: return
    d.line([(1500, y), (440, y)], fill=(*GOLD, int(255 * a)), width=6); d.polygon([(400, y), (460, y - 24), (460, y + 24)], fill=(*GOLD, int(255 * a)))
def sc5(L, t):
    d = ImageDraw.Draw(L, "RGBA"); t5 = S["s5"]; k = "kutiba"; dl = S["w_kutiba_delen"]
    a = seg(t, t5[0] - .2, t5[0] + .6)
    nm = pulse(t, t5[0] + 1.4, t5[0] + 4.6, .4)
    word_block(L, t, k, a, t5[0] + 3.0, names=nm)
    label(d, 960, 90, "Alle drie de klinkertekens", a, 56, INK, True)
    hint = pulse(t, t5[0] + 1.4, t5[0] + 3.4, .4)
    if hint > 0: glow(L, gl(f"w_{k}_marks"), 960, 330, .72, hint * .9, RED, 22)
    arrow_rl(d, 962, pulse(t, t5[0] + 3.2, t5[0] + 6.4, .4) * a)
    whole = pulse(t, dl[3][0], dl[3][1] + .3, .15)
    chip(d, 960, 985, WRD[k][2], whole, a * seg(t, dl[3][0] - .3, dl[3][0]), 700, 40)
def sc6(L, t):
    d = ImageDraw.Draw(L, "RGBA"); t6, t6b = S["s6a"], S["s6b"]
    order = ["khuliqa", "duriba", "jumi3a", "kabura", "yahabu"]
    def pageview(a_page, tiles, l1, l2, extra_chip=None):
        if a_page <= 0: return
        def extra(t, box):
            for i, t0 in tiles.items(): box(tile(i), seg(t, t0, t0 + .4))
        keys = [(0, (PW / 2, PH * 0.50, 1.25)), (1e6, (PW / 2, PH * 0.50, 1.25))]
        v = page_view(t, keys, extra); v.putalpha(v.getchannel("A").point(lambda x: int(x * a_page))); L.alpha_composite(v, (VX, VY))
        label(d, 380, 360, l1, a_page, 54, INK, True); label(d, 380, 430, l2, a_page, 54, INK, True)
    first = S["w_khuliqa"][0]
    a1 = seg(t, t6[0] - .2, t6[0] + .5) * (1 - seg(t, first - .6, first - .1))
    pageview(a1, {1: t6[0] + .3, 4: t6[0] + .9, 10: t6[0] + 1.5}, "Drie woorden", "van de bladzijde")
    kfirst = S["w_kabura"][0]
    a2 = seg(t, t6b[0] - .2, t6b[0] + .5) * (1 - seg(t, kfirst - .6, kfirst - .1))
    pageview(a2, {3: t6b[0] + .5, 25: t6b[0] + 1.4}, "Dammah elders", "in het woord")
    for i, k in enumerate(order):
        c0, c1 = S["w_" + k]; start = c0 - .5
        end = {0: S["w_duriba"][0] - .5, 1: S["w_jumi3a"][0] - .5, 2: t6b[0] - .2, 3: S["w_yahabu"][0] - .5, 4: S["s7"][0] - .3}[i]
        a = clamp((t - start) / .3) * clamp((end + .3 - t) / .3)
        if a <= 0: continue
        word_block(L, t, k, a, start + .1)
        ttl = f"Woord {i + 1} van 3" if i < 3 else ("Dammah in het midden" if k == "kabura" else "Dammah aan het eind")
        label(d, 960, 90, ttl, a, 52, INK, True)
        whole = pulse(t, S["w_" + k + "_delen"][3][0], S["w_" + k + "_delen"][3][1] + .3, .15)
        rep = seg(t, c1 + .05, c1 + .3) * a
        chip(d, 960, 985, "Nu jij: herhaal!", 1.0, rep, 520, 44, True)

# ------------------------------------------------------------- scene 7
def sc7(L, t):
    d = ImageDraw.Draw(L, "RGBA"); t7 = S["s7"]; a = seg(t, t7[0] - .2, t7[0] + .5)
    end_t = TOTAAL - 3.4
    def extra(t, box):
        t_s = t7[0] + 7.4; per = 0.19
        for i in range(1, 31):
            on = pulse(t, t_s + (i - 1) * per, t_s + (i - 1) * per + .5, .12) if t < end_t else 0
            if on > 0: box(tile(i), on * .9)
    v = page_view(t, [(0, FULL), (1e6, FULL)], extra); v.putalpha(v.getchannel("A").point(lambda x: int(x * a))); L.alpha_composite(v, (VX, VY))
    CX = 380
    text_c(d, (CX, 150), "Onthoud", font(76), (*GOLD_D, int(255 * a)))
    d.rounded_rectangle([CX - 100, 212, CX + 100, 218], radius=3, fill=(*GOLD, int(255 * a)))
    for (M, nm, snd, y, t_on) in (("F", "fathah", "boven = a", 410, 1.0), ("K", "kasrah", "onder = ie", 640, 2.5), ("D", "dammah", "boven = oe", 870, 4.0)):
        ia = seg(t, t7[0] + t_on, t7[0] + t_on + .7)
        put(L, gl("ba_ink"), 230, y, .32, ia); put(L, gl(f"ba_{M}"), 230, y, .32, ia)
        label(d, 520, y - 40, nm, ia, 42, RED, True); label(d, 520, y + 20, snd, ia, 38, INK)
    lv = pulse(t, t7[0] + 5.6, t7[0] + 7.4, .4)
    if lv > 0: mouth(L, 380, 1010, 40, lv * .0 + lv); label(d, 600, 1010, "lippen rond", lv, 36, INK)
    fa = seg(t, end_t, end_t + .8)
    if fa > 0:
        d.rectangle([0, 0, W, H], fill=(255, 251, 240, int(235 * fa)))
        text_c(d, (W // 2, 470), "Luister, lees en herhaal!", font(104), (*GOLD_D, int(255 * fa)))
        d.rounded_rectangle([W // 2 - 220, 560, W // 2 + 220, 568], radius=4, fill=(*GOLD, int(255 * fa)))
        text_c(d, (W // 2, 650), "Alif Ba Korani  ·  Les 8", font(46, False), (*INK, int(200 * fa)))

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
        text_c(d, (200, 62), "Les 8 · De dammah", font(34), (*GOLD_D, int(220 * aa)))
    out = img.convert("RGB"); balken(out); return out
def main():
    if "--stil" in sys.argv:
        i = sys.argv.index("--stil") + 1
        while i < len(sys.argv) and not sys.argv[i].startswith("--"):
            t = float(sys.argv[i]); frame(t).save(os.path.join(UIT, f"stil_{t:06.2f}.png")); i += 1
        return
    n = int(round(TOTAAL * FPS)); out = os.path.join(UIT, "les-08-de-dammah.mp4")
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-i", AUDIO,
           "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-profile:v", "high", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", "-t", f"{TOTAAL:.3f}", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(frame(i / FPS).tobytes())
        if i % 150 == 0: print(f"{i}/{n}", flush=True)
    p.stdin.close(); p.wait(); print("klaar", out, f"{TOTAAL:.2f}s")
if __name__ == "__main__": main()
