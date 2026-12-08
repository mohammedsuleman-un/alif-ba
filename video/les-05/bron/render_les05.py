# Alif Ba Korani - instructievideo Les 5 (bladzijde 9: letters aan het einde van een woord na letters die NIET doorverbinden)
# Zelfde stijl/componenten als les 4 (Pillow -> FFmpeg, crème/goud, ArialNova voor Nederlandse tekst). Arabische tekst komt uit
# glyphs/*.png (echte Unicode-tekst, door Edge gerenderd met Amiri = het lettertype van de app; zie maak_glyphs.py)
# en uit de originele bladzijde (pagina-09.jpg). Er wordt geen Arabisch getypt in Pillow of door AI gegenereerd.
#
# Gebruik:  python render_les05.py [--stil T [T..]]      (zonder opties: volledige video)
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont
from scipy import ndimage as nd

HERE = os.path.dirname(os.path.abspath(__file__))
UIT = os.path.join(HERE, "..", "uit"); os.makedirs(UIT, exist_ok=True)
FB, FR = "C:/Windows/Fonts/ArialNova-Bold.ttf", "C:/Windows/Fonts/ArialNova.ttf"
W, H, FPS = 1920, 1080, 30
BG = (255, 251, 240); GOLD = (201, 150, 24); GOLD_D = (158, 112, 10); GOLD_L = (244, 214, 120); INK = (43, 38, 30)
RED = (200, 50, 60); RED_L = (246, 205, 207)
AUDIO = os.path.join(UIT, "voiceover.mp3")
TL = json.load(open(os.path.join(HERE, "timeline.json")))
CFG = json.load(open(os.path.join(HERE, "woorden.json")))      # welke woorden in scène 3/4/5 (zie build_audio.py)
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
_gc = {}
def gl(name):
    if name not in _gc: _gc[name] = Image.open(os.path.join(HERE, "glyphs", name + ".png")).convert("RGBA")
    return _gc[name]
def bbox_a(im): return im.getchannel("A").point(lambda v: 255 if v > 40 else 0).getbbox()
def body_info(im):
    """Grootste samenhangende deel (letterlichaam zonder puntjes/klinkertekens): (x0, x1, baseline-y aan de rechterrand)."""
    a = np.array(im.getchannel("A")) > 40
    l, n = nd.label(a)
    sizes = nd.sum(a, l, range(1, n + 1)); body = l == (1 + int(np.argmax(sizes)))
    ys, xs = np.nonzero(body); xr, xl = xs.max(), xs.min()
    sel = ys[xs >= xr - 3]
    return float(xl), float(xr), float(sel.mean())
_wi = {}
def winfo(k):
    """aansluitpunten van een woord: rechterrand van de laatste letter, linkerrand van de letter ervoor"""
    if k not in _wi:
        l1, r1, y1 = body_info(gl(f"w_{k}_1_goud")); l2, r2, y2 = body_info(gl(f"w_{k}_2_goud"))
        _wi[k] = dict(prev_l=l1, last_r=r2, last_l=l2, y=y2, all=bbox_a(gl(f"w_{k}_all")))
    return _wi[k]

PAGE = Image.open(os.path.join(HERE, "pagina-09.jpg")).convert("RGB")
PW, PH = PAGE.size
RODE = (.462, .098, .150, .056)                                   # de rode letters bovenaan de bladzijde (x, y, w, h als fractie)
SIXT = {"alif": (.7324, .2669), "daal": (.4340, .3925), "dhaal": (.2847, .3925), "raa": (.1355, .3925), "zay": (.7324, .5048), "waaw": (.7324, .8539)}
TW_, TH_ = .1321, .0906
PAD = 1100
PADDED = Image.new("RGB", (PW + 2 * PAD, PH + 2 * PAD), BG); PADDED.paste(PAGE, (PAD, PAD))
VX, VY, VW, VH = 760, 40, 1120, 1000

# ---------------------------------------------------------------- hulpjes
def reveal(im, p, soft=60, ax=None):
    """Schrijf-animatie: de vorm verschijnt van rechts naar links (Arabische schrijfrichting). Geeft (beeld, voorkant-x)."""
    if p <= 0: return None, None
    a = np.array(im.getchannel("A"), dtype=np.float32)
    h, w = a.shape
    x0, x1 = ax if ax else (0, w)
    front = x1 + soft - p * (x1 - x0 + 2 * soft)
    xs = np.arange(w, dtype=np.float32)[None, :]
    m = np.clip((xs - front) / soft, 0, 1)
    out = im.copy(); out.putalpha(Image.fromarray((a * m).astype(np.uint8)))
    return out, front
def fade(im, a):
    if a >= 0.999: return im
    im = im.copy(); im.putalpha(im.getchannel("A").point(lambda v: int(v * a))); return im
def scaled(im, s):
    return im if abs(s - 1) < 1e-3 else im.resize((max(1, int(im.width * s)), max(1, int(im.height * s))), Image.LANCZOS)
def pen(d, x, y, a, r=13):
    if a <= 0: return
    for rr, al in ((r * 2.4, 50), (r * 1.6, 100)): d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(*GOLD, int(al * a)))
    d.ellipse([x - r, y - r, x + r, y + r], fill=(*GOLD_D, int(255 * a)))
def ring(d, x, y, r, a, w=4, col=GOLD, glow=None):
    if a <= 0: return
    d.ellipse([x - r, y - r, x + r, y + r], outline=(*col, int(255 * a)), width=w)
def cross(d, x, y, r, a, w=6, col=RED):
    if a <= 0: return
    d.line([(x - r, y - r), (x + r, y + r)], fill=(*col, int(255 * a)), width=w)
    d.line([(x - r, y + r), (x + r, y - r)], fill=(*col, int(255 * a)), width=w)
def arrow_left(d, x1, x0, y, col, w=8, hd=26):
    d.line([(x1, y), (x0 + hd, y)], fill=col, width=w)
    d.polygon([(x0, y), (x0 + hd * 1.5, y - hd * 0.8), (x0 + hd * 1.5, y + hd * 0.8)], fill=col)
def balken(img):
    d = ImageDraw.Draw(img)
    for i in range(14):
        col = tuple(int(lerp(a, b, i / 13)) for a, b in zip(GOLD, GOLD_L))
        d.line([(0, i), (W, i)], fill=col); d.line([(0, H - 1 - i), (W, H - 1 - i)], fill=col)
def kop(d, t, a_sc, extra=""):
    text_c(d, (170, 62), "LES 5", font(40), (*GOLD_D, int(230 * a_sc)), "lm")
    text_c(d, (W - 170, 62), "Letters die niet doorverbinden", font(32, False), (*INK, int(190 * a_sc)), "rm")

def tw(key, pad=0.0):
    a, b = TL[key]; return a, b

# ---------------------------------------------------------------- bladzijde (scène 1 + slot)
def cam_xy(t, keys):
    for (t0, c0), (t1, c1) in zip(keys, keys[1:]):
        if t0 <= t <= t1:
            e = ease((t - t0) / (t1 - t0)) if c0 != c1 else 0
            return tuple(lerp(a, b, e) for a, b in zip(c0, c1))
    return keys[-1][1] if t > keys[-1][0] else keys[0][1]
FULL = (PW / 2, PH / 2, VH / PH)
CAM_TOP = (PW * 0.545, PH * 0.125, 2.45)
CAM_GRID = (PW / 2, PH * 0.52, 1.5)

def page_view(t, keys, extra):
    c = cam_xy(t, keys); cx, cy, s = c
    l, tp = cx - VW / (2 * s) + PAD, cy - VH / (2 * s) + PAD
    view = PADDED.resize((VW, VH), Image.LANCZOS, box=(l, tp, l + VW / s, tp + VH / s)).convert("RGBA")
    ov = Image.new("RGBA", (VW, VH), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    def P(px, py): return (VW / 2 + (px - cx) * s, VH / 2 + (py - cy) * s)
    def box(rect, a, fillc=GOLD_L, wd=6, col=GOLD, fa=95):
        x, y, w, h = rect; x0, y0 = P(x * PW - 5, y * PH - 5); x1, y1 = P((x + w) * PW + 5, (y + h) * PH + 5)
        d.rounded_rectangle([x0, y0, x1, y1], radius=16, outline=(*col, int(255 * a)), width=wd, fill=(*fillc, int(fa * a)))
    extra(t, box)
    view.alpha_composite(ov)
    return view

def left_text(d, a_all, lines, big=None):
    CX = 380; a = int(255 * a_all)
    text_c(d, (CX, 170), "LES 5", font(78), (*GOLD_D, a))
    d.rounded_rectangle([CX - 90, 226, CX + 90, 232], radius=3, fill=(*GOLD, a))
    for i, s in enumerate(lines): text_c(d, (CX, 296 + i * 66), s, font(56), (*INK, a))

def scene_intro(img, t):
    t0, t1 = TL["intro"]; end = TL["zes"][0] - 0.3
    a_all = win(t, 0.0, end, 0.7) if t > 0.7 else clamp(t / 0.7)
    if t > end - 0.7: a_all = clamp((end - t) / 0.7)
    if a_all <= 0: return
    keys = [(0, FULL), (t0 + 3.2, FULL), (t0 + 7.8, CAM_TOP), (end + 1, CAM_TOP)]
    def extra(t, box):
        w = seg(t, t0 + 6.2, t0 + 7.0) * (1 - seg(t, end - 0.9, end - 0.3))
        if w > 0: box(RODE, w * (0.85 + 0.15 * math.sin(t * 5)), fillc=RED_L, wd=6, col=RED, fa=90)
    view = page_view(t, keys, extra)
    if a_all < 1: view = Image.blend(Image.new("RGBA", view.size, BG + (255,)), view, a_all)
    img.paste(view.convert("RGB"), (VX, VY))
    d = ImageDraw.Draw(img, "RGBA")
    left_text(d, a_all, ("Letters die niet", "doorverbinden"))
    v = seg(t, t0 + 6.5, t0 + 7.3) * a_all
    if v > 0:
        text_c(d, (380, 640), "Deze rode letters", font(46), (*RED, int(255 * v)))
        text_c(d, (380, 700), "verbinden niet met", font(46), (*RED, int(255 * v)))
        text_c(d, (380, 760), "de letter erna", font(46), (*RED, int(255 * v)))

# ---------------------------------------------------------------- scène 2: de zes letters
SIXK = ("alif", "daal", "dhaal", "raa", "zay", "waaw")
NAMEN = {"alif": "alif", "daal": "daal", "dhaal": "dhaal", "raa": "raa", "zay": "zay", "waaw": "waaw"}
CARDW, CARDH, CARDG = 230, 250, 40
def six_center(i, cy, w=CARDW, g=CARDG):
    tot = 6 * w + 5 * g; x0 = (W - tot) / 2
    return x0 + (5 - i) * (w + g) + w / 2, cy             # alif staat rechts (Arabisch leest van rechts naar links)

def six_cards(d, ov, t, cy, w, hgt, g, appear, lit, a_sc, gscale):
    """Zes kaarten met de letters. lit[k] = (t_start, t_end) waarin de letter oplicht."""
    for i, k in enumerate(SIXK):
        cx, cyy = six_center(i, cy, w, g)
        ap = seg(t, appear + 0.18 * i, appear + 0.18 * i + 0.5)
        if ap <= 0: continue
        on = 0
        if k in lit: on = clamp(min((t - lit[k][0]) / 0.18, (lit[k][1] - t) / 0.35))
        sc = 1 + 0.06 * on
        xa, ya, xb, yb = cx - w / 2 * sc, cyy - hgt / 2 * sc, cx + w / 2 * sc, cyy + hgt / 2 * sc
        d.rounded_rectangle([xa + 5, ya + 10, xb + 5, yb + 10], radius=30, fill=(150, 110, 20, int(38 * ap)))
        d.rounded_rectangle([xa, ya, xb, yb], radius=30, fill=(255, 255, 255, int(255 * ap)), outline=((*GOLD, int(255 * ap)) if on > 0.05 else (225, 205, 150, int(255 * ap))), width=7 if on > 0.05 else 4)
        if on > 0: d.rounded_rectangle([xa, ya, xb, yb], radius=30, fill=(*GOLD_L, int(110 * on)))
        im = scaled(gl(f"six_{k}_goud" if on > 0.5 else f"six_{k}"), gscale * sc)
        bb = bbox_a(im); gx, gy = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2
        ov.alpha_composite(fade(im, ap), (int(cx - gx), int(cyy - gy)))
        text_c(d, (cx, yb + 30), NAMEN[k], font(32), (*(GOLD_D if on > 0.05 else INK), int(255 * ap)))

def scene_zes(img, t):
    z0, z1 = TL["zes"]; lw = TL["L_waaw"][1]
    t0, t1 = z0 - 0.4, TL["s3a"][0] - 0.5
    a_sc = win(t, t0, t1, 0.5)
    if a_sc <= 0: return
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    kop(d, t, a_sc)
    text_c(d, (W / 2, 120), "De zes letters die niet doorverbinden", font(62), (*GOLD_D, int(255 * a_sc)))
    lit = {k: TL["L_" + k] for k in SIXK}
    six_cards(d, ov, t, 400, CARDW, CARDH, CARDG, z0 + 0.4, lit, a_sc, 0.52)
    # opmerking over de waaw
    wv = seg(t, TL["L_waaw"][0] - 0.2, TL["L_waaw"][0] + 0.4) * (1 - seg(t, t1 - 0.8, t1 - 0.2))
    if wv > 0:
        cx, cy = six_center(5, 400)
        text_c(d, (cx, 590), "extra: de waaw staat niet in het", font(26, False), (*INK, int(230 * wv)))
        text_c(d, (cx, 622), "rood bovenaan de bladzijde,", font(26, False), (*INK, int(230 * wv)))
        text_c(d, (cx, 654), "maar hoort er ook bij", font(26, False), (*INK, int(230 * wv)))
    # demo: verbonden met de letter ervoor, maar niet met de volgende
    dm0 = z0 + 3.2
    dp = seg(t, dm0, dm0 + 0.6)
    if dp > 0:
        sx0, sy0, sx1, sy1 = 380, 690, 1540, 1040
        st = Image.new("RGBA", (sx1 - sx0, sy1 - sy0), (0, 0, 0, 0)); sd = ImageDraw.Draw(st)
        sd.rounded_rectangle([0, 0, sx1 - sx0 - 1, sy1 - sy0 - 1], radius=36, fill=(255, 255, 255, int(255 * dp)), outline=(225, 205, 150, int(255 * dp)), width=4)
        S = 0.82; PWd = sx1 - sx0
        allim = scaled(gl("demo_all"), S); ab = bbox_a(gl("demo_all"))
        ox = 280 - (ab[0] + ab[2]) / 2 * S; oy = 175 - (ab[1] + ab[3]) / 2 * S
        pr = seg(t, dm0 + 0.4, dm0 + 1.6)
        r, front = reveal(allim, pr, 60)
        if r is not None: st.alpha_composite(r, (int(ox), int(oy)))
        b0 = body_info(gl("demo_1_goud")); b1 = body_info(gl("demo_2_goud"))   # daal, noen
        jx = ox + b0[1] * S; jy = oy + b0[2] * S
        gx = ox + (b0[0] + b1[1]) / 2 * S; gy = oy + b1[2] * S
        a1 = seg(t, dm0 + 1.8, dm0 + 2.4)
        if a1 > 0:
            ring(sd, jx, jy, 16 * (0.9 + 0.1 * math.sin(t * 7)), a1, 5, GOLD_D)
            text_c(sd, (580, 85), "wel verbonden met de letter ervoor", font(31), (*GOLD_D, int(255 * a1)), "lm")
            sd.line([(jx + 34, jy - 6), (560, 85)], fill=(*GOLD, int(200 * a1)), width=4)
        a2 = seg(t, dm0 + 3.0, dm0 + 3.6)
        if a2 > 0:
            st.alpha_composite(fade(scaled(gl("demo_1_rood"), S), a2), (int(ox), int(oy)))
            cross(sd, gx, gy, 13 * (0.9 + 0.1 * math.sin(t * 7)), a2)
            text_c(sd, (580, 175), "niet verbonden met de volgende letter", font(31), (*RED, int(255 * a2)), "lm")
            sd.line([(gx + 30, gy), (560, 175)], fill=(*RED, int(200 * a2)), width=4)
        a3 = seg(t, dm0 + 4.2, dm0 + 4.8)
        if a3 > 0:
            x0 = ox + ab[0] * S - 10; x1 = ox + ab[2] * S + 10; yb = oy + ab[3] * S + 6
            sd.line([(x0, yb), (x1, yb)], fill=(*GOLD, int(255 * a3)), width=7)
            text_c(sd, (580, 265), "toch hetzelfde woord", font(31), (*GOLD_D, int(255 * a3)), "lm")
            sd.line([(x1 + 10, yb), (560, 265)], fill=(*GOLD, int(200 * a3)), width=4)
        ov.alpha_composite(st, (sx0 + 0, sy0))
    if a_sc < 1: ov.putalpha(ov.getchannel("A").point(lambda v: int(v * a_sc)))
    img.paste(ov.convert("RGB"), (0, 0), ov.getchannel("A"))

# ---------------------------------------------------------------- scènes 3-5: woorden
def word_card(d, ov, t, c, a_sc):
    """Kaart met één woord. c: x,y,w,h (kaart), key, mode ('verb'|'los'), sched (tijden), label"""
    k = c["key"]; cx, cy, cw, ch = c["x"], c["y"], c["w"], c["h"]
    s = c["sched"]; ap = seg(t, s["card"], s["card"] + 0.6)
    if ap <= 0: return
    xa, ya, xb, yb = cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2
    d.rounded_rectangle([xa + 5, ya + 10, xb + 5, yb + 10], radius=36, fill=(150, 110, 20, int(38 * ap)))
    d.rounded_rectangle([xa, ya, xb, yb], radius=36, fill=(255, 255, 255, int(255 * ap)), outline=(225, 205, 150, int(255 * ap)), width=4)
    text_c(d, (xa + 34, ya + 38), c["label"], font(32), (*GOLD_D, int(255 * ap)), "lm")
    inf = winfo(k); X0, X1 = inf["all"][0], inf["all"][2]
    # rustige zoom
    zk = clamp((t - s["card"]) / max(1.0, s["end"] - s["card"]))
    S = c["scale"] * (1 + 0.05 * zk)
    ox = cx - ((X0 + X1) / 2) * S; oy = cy - 50 - ((inf["all"][1] + inf["all"][3]) / 2) * S
    st = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(st)
    wp = seg(t, s["write"][0], s["write"][1])
    r, front = reveal(gl(f"w_{k}_all"), wp, 70, ax=(X0 - 20, X1 + 20))
    if r is not None:
        rs = scaled(r, S); st.alpha_composite(fade(rs, ap), (int(ox), int(oy)))
        if wp < 0.98 and front is not None and X0 - 20 <= front <= X1 + 20: pen(sd, ox + front * S, oy + ((inf["all"][1] + inf["all"][3]) / 2 + 40) * S, 1.0, 11)
    def T2(px, py): return ox + px * S, oy + py * S
    # voorafgaande letter (rood bij 'los' = verbindt niet door / goud bij 'verb')
    pv = seg(t, *s["prev"]) if "prev" in s else 0
    last = seg(t, *s["last"])
    if c["mode"] == "los" and pv > 0:
        st.alpha_composite(scaled(fade(gl(f"w_{k}_1_rood"), pv), S), (int(ox), int(oy)))
    if last > 0:
        st.alpha_composite(scaled(fade(gl(f"w_{k}_2_goud"), last), S), (int(ox), int(oy)))
    # verbinding / geen verbinding
    jx, jy = T2(inf["last_r"], inf["y"])
    if c["mode"] == "verb":
        jv = win(t, s["junc"][0], s["junc"][1], 0.35)
        if jv > 0:
            ring(sd, jx, jy, 18 * (0.9 + 0.1 * math.sin(t * 7)), jv, 5, GOLD_D)
            text_c(sd, (jx, yb - 58), "verbonden met de vorige letter", font(34), (*GOLD_D, int(255 * jv)))
    else:
        gxx, gyy = T2((inf["prev_l"] + inf["last_r"]) / 2, inf["y"])
        jv = win(t, s["junc"][0], s["junc"][1], 0.35)
        if jv > 0:
            cross(sd, gxx, gyy, 14 * (0.9 + 0.1 * math.sin(t * 7)), jv)
            text_c(sd, (gxx, yb - 58), c.get("nolink", "geen verbinding met de laatste letter"), font(34), (*RED, int(255 * jv)))
    # luister-balk onder het woord
    wa = c.get("wa")
    if wa and wa[0] - 0.15 <= t <= wa[1] + 0.4:
        g = win(t, wa[0] - 0.15, wa[1] + 0.4, 0.2); pr = clamp((t - wa[0]) / (wa[1] - wa[0]))
        by = yb - 22; bx1, bx0 = xb - 60, xa + 60
        sd.rounded_rectangle([bx0, by, bx1, by + 9], radius=5, fill=(*GOLD_L, int(255 * g)))
        sd.rounded_rectangle([lerp(bx1, bx0, pr), by, bx1, by + 9], radius=5, fill=(*GOLD, int(255 * g)))
    ov.alpha_composite(st)

def form_chip(d, ov, t, x, y, form, label, on, ap, dim=False):
    """Eindvorm-kaartje: glyph (gouden vorm) + label"""
    if ap <= 0: return
    w, h = 340, 250
    d.rounded_rectangle([x - w / 2, y - h / 2, x + w / 2, y + h / 2], radius=30, fill=(255, 255, 255, int(255 * ap)),
                        outline=((*GOLD, int(255 * ap)) if on > 0.05 else (225, 205, 150, int(255 * ap))), width=7 if on > 0.05 else 4)
    if on > 0: d.rounded_rectangle([x - w / 2, y - h / 2, x + w / 2, y + h / 2], radius=30, fill=(*GOLD_L, int(100 * on * ap)))
    im = scaled(gl(form), 0.62)
    bb = bbox_a(im); gx, gy = (bb[0] + bb[2]) / 2, (bb[1] + bb[3]) / 2
    ov.alpha_composite(fade(im, ap), (int(x - gx), int(y - gy - 8)))
    text_c(d, (x, y + h / 2 + 30), label, font(32), (*(GOLD_D if on > 0.05 else INK), int(255 * ap)))

def scene_pair(img, t, c):
    t0, t1 = c["t0"], c["t1"]
    a_sc = win(t, t0, t1, 0.5)
    if a_sc <= 0: return
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    kop(d, t, a_sc)
    text_c(d, (W / 2, 120), c["title"], font(62), (*GOLD_D, int(255 * a_sc)))
    for card in c["cards"]: word_card(d, ov, t, card, a_sc)
    # eindvormen onderaan
    for card in c["cards"]:
        f = card["forms"]
        form_chip(d, ov, t, card["x"], 835, f["glyph"], f["label"], seg(t, *f["on"]), seg(t, f["on"][0] - 0.5, f["on"][0]))
    if a_sc < 1: ov.putalpha(ov.getchannel("A").point(lambda v: int(v * a_sc)))
    img.paste(ov.convert("RGB"), (0, 0), ov.getchannel("A"))

def build_pairs():
    A = CFG
    out = []
    # scène 3: woord 1 verbonden (links) / woord 2 los (rechts)
    def sched(card, write_s, last_s, junc, prev=None, end=None):
        s = dict(card=card, write=(write_s, write_s + 1.3), last=(last_s, last_s + 0.6), junc=junc, end=end)
        if prev: s["prev"] = prev
        return s
    for sc in ("3", "4"):
        a, b = TL[f"s{sc}a"], TL[f"s{sc}b"]; wa, wb = TL.get(f"w{sc}a"), TL.get(f"w{sc}b")
        end = TL[f"s{int(sc)+1 if sc=='3' else 5}" if sc == "3" else "s5"][0] if False else (TL["s4a"][0] if sc == "3" else TL["s5"][0]) - 0.3
        t0 = a[0] - 0.4; t1 = end
        ka, kb = A[f"w{sc}a"], A[f"w{sc}b"]
        la = (wa[0] - 0.3 if wa else a[0] + 3.2)
        cards = [
            dict(key=ka["key"], mode="verb", x=500, y=430, w=820, h=520, scale=0.60, label="Eerste woord", wa=wa,
                 sched=dict(card=a[0] - 0.2, write=(a[0] + 0.5, a[0] + 1.9), last=(a[0] + 2.6, a[0] + 3.2), junc=(a[0] + 3.0, (wa[1] + 0.6 if wa else a[0] + 5.2)), end=t1),
                 forms=dict(glyph=f"vorm_{ka['letter']}_eind_goud", label="Eindvorm: verbonden", on=(a[0] + 3.2, b[0] - 0.2 if False else b[0] - 0.3))),
            dict(key=kb["key"], mode="los", x=1420, y=430, w=820, h=520, scale=0.60, label="Tweede woord", wa=wb,
                 sched=dict(card=b[0] - 0.2, write=(b[0] + 0.1, b[0] + 1.4), prev=(b[0] + 1.6, b[0] + 2.2), last=(b[0] + 2.0, b[0] + 2.6), junc=(b[0] + 2.0, (wb[1] + 0.8 if wb else b[0] + 5.0)), end=t1),
                 forms=dict(glyph=f"vorm_{kb['letter']}_los", label="Losse vorm: niet verbonden", on=(b[0] + 3.2, t1))),
        ]
        out.append(dict(t0=t0, t1=t1, cards=cards, title=("Woord met verbonden en met losse eindletter" if sc == "3" else "Dezelfde letter, ander woord"), nm=sc))
    return out
PAIRS = build_pairs()

def scene_daal(img, t):
    t0, t1 = TL["s5"][0] - 0.4, TL["slot"][0] - 0.4
    a_sc = win(t, t0, t1, 0.5)
    if a_sc <= 0: return
    s5 = TL["s5"]; w5 = TL.get("w5"); k = CFG["w5"]["key"]
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    kop(d, t, a_sc)
    text_c(d, (W / 2, 120), "Ook na de waaw blijft de noen los", font(62), (*GOLD_D, int(255 * a_sc)))
    card = dict(key=k, mode="los", x=1060, y=420, w=1360, h=520, scale=0.74, label="Voorbeeld", wa=w5,
                nolink="de waaw verbindt niet met de noen",
                sched=dict(card=s5[0] - 0.2, write=(s5[0] + 0.4, s5[0] + 1.8), prev=(s5[0] + 2.2, s5[0] + 2.8), last=(s5[0] + 4.2, s5[0] + 4.8), junc=(s5[0] + 2.4, s5[0] + 6.8), end=t1))
    word_card(d, ov, t, card, a_sc)
    f_ap = seg(t, s5[0] + 4.3, s5[0] + 4.9)
    form_chip(d, ov, t, 1000, 835, "vorm_noen_eind", "Verbonden eindvorm", 0, f_ap)
    form_chip(d, ov, t, 1420, 835, "vorm_noen_los", "Losse vorm", seg(t, s5[0] + 5.4, s5[0] + 5.9), f_ap)
    if f_ap > 0:                                                   # de verbonden vorm hoort hier niet: doorgestreept
        cross(ImageDraw.Draw(ov), 1000 + 120, 835 - 85, 12, f_ap * 0.9)
    # ter vergelijking: een woord waar de noen wel verbonden is
    rp = seg(t, s5[0] + 4.6, s5[0] + 5.2)
    if rp > 0:
        x, y, w, h = 300, 835, 420, 250
        d.rounded_rectangle([x - w / 2, y - h / 2, x + w / 2, y + h / 2], radius=30, fill=(255, 255, 255, int(255 * rp)), outline=(225, 205, 150, int(255 * rp)), width=4)
        im = scaled(gl("w_hasanun_all"), 0.34); bb = bbox_a(im)
        ov.alpha_composite(fade(im, rp), (int(x - (bb[0] + bb[2]) / 2), int(y - (bb[1] + bb[3]) / 2 - 8)))
        text_c(d, (x, y + h / 2 + 30), "ter vergelijking: noen wel verbonden", font(28, False), (*INK, int(255 * rp)))
    if a_sc < 1: ov.putalpha(ov.getchannel("A").point(lambda v: int(v * a_sc)))
    img.paste(ov.convert("RGB"), (0, 0), ov.getchannel("A"))

# ---------------------------------------------------------------- scène 6: afsluiting
CAM_SLOT_END = None
def scene_slot(img, t):
    t0, t1 = TL["slot"]; s0 = t0 - 0.4
    a_sc = clamp((t - s0) / 0.6)
    if a_sc <= 0: return
    dur = t1 - t0
    p_sw = t0 + dur * 0.62                                      # vanaf hier: de volledige bladzijde
    ov = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    pa = seg(t, p_sw - 0.4, p_sw + 0.5)
    if pa < 1:
        kop(d, t, a_sc * (1 - pa))
        # zes letters met rode streepjes: verbinden nooit met de volgende
        lit = {}
        six_cards(d, ov, t, 330, CARDW, CARDH, CARDG, t0 + 0.2, lit, a_sc, 0.52)
        for i, k in enumerate(SIXK):
            if i == 5: continue
            cx, cy = six_center(i, 330); cx2, _ = six_center(i + 1, 330)
        x = seg(t, t0 + dur * 0.12, t0 + dur * 0.12 + 0.6)
        for i, k in enumerate(SIXK):
            cx, cy = six_center(i, 330)
            xx = cx - (CARDW / 2 + CARDG / 2)
            if i < 5 and x > 0: cross(d, xx, cy, 11, x * (1 - pa), 5)
        text_c(d, (W / 2, 120), "Deze zes letters verbinden nooit met de volgende letter", font(46), (*GOLD_D, int(255 * a_sc * (1 - pa))))
        # losse eindvorm
        e = seg(t, t0 + dur * 0.30, t0 + dur * 0.30 + 0.6) * (1 - pa)
        if e > 0:
            text_c(d, (W / 2, 590), "Staat er daarna nog één letter aan het einde van het woord?", font(40, False), (*INK, int(255 * e)))
            form_chip(d, ov, t, 1180, 780, "vorm_ba_los", "Losse vorm", e, e); form_chip(d, ov, t, 740, 780, "vorm_ba_eind", "Verbonden eindvorm", 0, e * 0.5)
            cross(d, 740 + 120, 780 - 85, 12, e * 0.9)
            text_c(d, (W / 2, 1020), "Dan behoudt die letter zijn losse vorm", font(36), (*GOLD_D, int(255 * e)))
    ov.putalpha(ov.getchannel("A").point(lambda v: int(v * a_sc * (1 - pa))))
    img.paste(ov.convert("RGB"), (0, 0), ov.getchannel("A"))
    if pa > 0:
        keys = [(p_sw - 0.4, FULL), (p_sw + 3.0, FULL), (p_sw + 4.6, CAM_GRID), (t1 - 1.2, CAM_GRID), (t1 + 0.6, FULL)]
        def extra(t, box):
            w0, w1 = p_sw + 3.0, t1 - 0.8
            allt = [(x, y) for y in (.2669, .3925, .5048, .6232, .7367, .8539) for x in (.7324, .5832, .4340, .2847, .1355)][:29]
            for i, (x, y) in enumerate(allt):
                ti = w0 + i * (w1 - w0) / len(allt); g = clamp(1 - abs(t - ti) / 0.5)
                if g > 0: box((x, y, TW_, TH_), g, wd=5)
            for kk in SIXK:
                x, y = SIXT[kk]; g = seg(t, p_sw + 0.6, p_sw + 1.1) * (1 - seg(t, p_sw + 2.6, p_sw + 3.0))
                if g > 0: box((x, y, TW_, TH_), g)
        view = page_view(t, keys, extra)
        view = Image.blend(Image.new("RGBA", view.size, BG + (255,)), view, pa) if pa < 1 else view
        img.paste(view.convert("RGB"), (VX, VY))
        d2 = ImageDraw.Draw(img, "RGBA"); CX = 380; a = int(255 * pa)
        text_c(d2, (CX, 170), "LES 5", font(78), (*GOLD_D, a))
        d2.rounded_rectangle([CX - 90, 226, CX + 90, 232], radius=3, fill=(*GOLD, a))
        f = seg(t, t1 - 3.4, t1 - 2.6)
        if f > 0:
            yo = (1 - f) * 18; a2 = int(255 * f)
            for i, s in enumerate(("Kijk,", "herken", "en oefen!")): text_c(d2, (CX, 520 + i * 120 + yo), s, font(96), (*GOLD_D, a2))
        text_c(d2, (CX, 1030), "Alif Ba Korani", font(30, False), (*GOLD_D, int(190 * pa)))

def frame(t):
    img = Image.new("RGB", (W, H), BG)
    scene_intro(img, t)
    scene_zes(img, t)
    for c in PAIRS: scene_pair(img, t, c)
    scene_daal(img, t)
    scene_slot(img, t)
    balken(img)
    return img

def main():
    if "--stil" in sys.argv:
        i = sys.argv.index("--stil") + 1
        while i < len(sys.argv) and not sys.argv[i].startswith("--"):
            t = float(sys.argv[i]); frame(t).save(os.path.join(UIT, f"stil_{t:06.2f}.png")); i += 1
        return
    if "--van" in sys.argv:                                       # alleen een deel renderen (video zonder geluid) -> uit/deel.mp4
        a = float(sys.argv[sys.argv.index("--van") + 1]); b = float(sys.argv[sys.argv.index("--tot") + 1])
        i0, i1 = int(round(a * FPS)), int(round(b * FPS))
        cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
               "-c:v", "libx264", "-preset", "slow", "-crf", "16", "-pix_fmt", "yuv420p", "-an", os.path.join(UIT, "deel.mp4")]
        p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
        for i in range(i0, i1): p.stdin.write(frame(i / FPS).tobytes())
        p.stdin.close(); p.wait(); print("klaar deel", i0, i1); return
    n = int(round(TOTAAL * FPS))
    out = os.path.join(HERE, "..", "uit", "les-05-letters-na-niet-verbindende.mp4")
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
