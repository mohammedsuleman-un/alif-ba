# Alif Ba Korani - uitlegvideo Les 3 (bladzijde 7: letters in het MIDDEN van een woord)
# Zelfde opzet en huisstijl als les 1 (Pillow -> FFmpeg). Arabische tekst is echte tekst (Amiri, RTL, met klinkertekens),
# vooraf gerenderd door maak_arabisch.py (Edge) naar PNG-lagen in arabisch/png/. De bladzijde komt uit pagina-07.jpg.
# Tijden komen uit uit/tijden.json (gemaakt door maak_voiceover.py).
#
# Gebruik:  python render_les03.py [--stil T [T..]]   (alleen stilstaande beelden op tijd T in seconden naar uit/stills/)
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
UIT = os.path.join(HERE, "..", "uit")
PNG = os.path.join(HERE, "arabisch", "png")
FONT_B = "C:/Windows/Fonts/ArialNova-Bold.ttf"
FONT_R = "C:/Windows/Fonts/ArialNova.ttf"
W, H, FPS = 1920, 1080, 30
AUDIO = os.path.join(UIT, "voiceover.mp3")
PAGE = os.path.join(HERE, "pagina-07.jpg")
STAART = 1.2
BG = (255, 251, 240); GOLD = (201, 150, 24); GOLD_D = (158, 112, 10); GOLD_L = (244, 214, 120); INK = (43, 38, 30)
VX, VY, VW, VH = 760, 40, 1120, 1000
PW, PH = 874, 1241
TM = json.load(open(os.path.join(UIT, "tijden.json"), encoding="utf-8"))
CUE = json.load(open(os.path.join(UIT, "cues.json"), encoding="utf-8")) if os.path.exists(os.path.join(UIT, "cues.json")) else {}
WORDS = json.load(open(os.path.join(HERE, "woorden.json"), encoding="utf-8"))

def tile(x, y, w, h): return (x * PW, y * PH, w * PW, h * PH)
TILES = {"ba": tile(.5815, .2729, .1286, .0906), "ta": tile(.4305, .2729, .1321, .0906),
         "ayn": tile(.4305, .6196, .1321, .0930), "ha": tile(.5815, .8539, .1286, .0906)}
# alle 29 tegels (book-data.js, bladzijde 7) voor de afsluiting
ALLT = [(.7307, .2729, .1321, .0906), (.5815, .2729, .1286, .0906), (.4305, .2729, .1321, .0906), (.2813, .2729, .1286, .0906), (.1321, .2729, .1304, .0906),
        (.7307, .3901, .1321, .0906), (.5815, .3901, .1286, .0906), (.4305, .3901, .1321, .0906), (.2813, .3901, .1304, .0906), (.1321, .3901, .1304, .0906),
        (.7307, .5036, .1321, .0918), (.5815, .5036, .1286, .0918), (.4305, .5036, .1321, .0918), (.2813, .5036, .1304, .0918), (.1321, .5036, .1304, .0918),
        (.7307, .6196, .1321, .0930), (.5815, .6196, .1286, .0930), (.4305, .6196, .1321, .0930), (.2830, .6196, .1286, .0930), (.1321, .6196, .1304, .0930),
        (.7307, .7367, .1321, .0906), (.5815, .7367, .1286, .0906), (.4305, .7367, .1304, .0906), (.2830, .7367, .1286, .0906), (.1321, .7367, .1304, .0906),
        (.7307, .8539, .1321, .0906), (.5815, .8539, .1286, .0906), (.4305, .8539, .1321, .0906), (.2813, .8539, .1286, .0906)]
ALLT = [tile(*a) for a in ALLT]

# ------------------------------------------------------------------ hulp
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def seg(t, a, b): return ease((t - a) / (b - a)) if b > a else (1.0 if t >= a else 0.0)
def lerp(a, b, k): return a + (b - a) * k
def win(t, a, b, f=0.35): return clamp(min((t - a) / f, (b - t) / f))
_F = {}
def font(sz, bold=True):
    k = (sz, bold)
    if k not in _F: _F[k] = ImageFont.truetype(FONT_B if bold else FONT_R, sz)
    return _F[k]
def tc(d, xy, txt, f, fill, anchor="mm"):
    if fill[3] <= 0: return
    d.text(xy, txt, font=f, fill=fill, anchor=anchor)

_L = {}
def layer(name):
    if name not in _L: _L[name] = Image.open(os.path.join(PNG, name + ".png")).convert("RGBA")
    return _L[name]
def reveal(im, p, soft=60):
    """Onthul van rechts naar links (Arabische schrijfrichting). p 0..1."""
    if p >= 1: return im
    w = im.width
    front = w - p * (w + soft)          # x-positie van de voorrand
    xs = np.arange(w, dtype=np.float32)
    m = np.clip((xs - front) / soft, 0, 1)[None, :]
    a = np.asarray(im.getchannel("A"), dtype=np.float32) * m
    out = im.copy(); out.putalpha(Image.fromarray(a.astype(np.uint8)))
    return out
def with_alpha(im, k):
    if k >= 0.999: return im
    a = np.asarray(im.getchannel("A"), dtype=np.float32) * k
    out = im.copy(); out.putalpha(Image.fromarray(a.astype(np.uint8))); return out
def paste_c(img, im, cx, cy, scale=1.0, alpha=1.0):
    if alpha <= 0.01: return
    if scale != 1.0: im = im.resize((max(1, int(im.width * scale)), max(1, int(im.height * scale))), Image.LANCZOS)
    im = with_alpha(im, alpha)
    img.alpha_composite(im, (int(cx - im.width / 2), int(cy - im.height / 2)))
def rrect(d, box, r, fill=None, outline=None, width=1): d.rounded_rectangle(box, radius=r, fill=fill, outline=outline, width=width)
def glow(img, x, y, r, col, a):
    if a <= 0.01: return
    g = Image.new("RGBA", (int(r * 6), int(r * 6)), (0, 0, 0, 0)); d = ImageDraw.Draw(g)
    c = r * 3
    for rr, al in ((r * 2.6, 40), (r * 1.9, 80), (r * 1.3, 150)):
        d.ellipse([c - rr, c - rr, c + rr, c + rr], fill=(*col, int(al * a)))
    d.ellipse([c - r, c - r, c + r, c + r], fill=(*col, int(255 * a)))
    img.alpha_composite(g, (int(x - c), int(y - c)))

def clip(k): return TM[k]            # [start, end]

# ------------------------------------------------------------------ bladzijde (scene 1 en 6)
PAGE_IMG = Image.open(PAGE).convert("RGB")
PAD = 1100
PADDED = Image.new("RGB", (PW + 2 * PAD, PH + 2 * PAD), BG); PADDED.paste(PAGE_IMG, (PAD, PAD))
FULL = (PW / 2, PH / 2, VH / PH)
ROW1 = (PW * .5, PH * .3175, 1.25)
def lerp_cam(a, b, e): return tuple(lerp(x, y, e) for x, y in zip(a, b))
S1_A, S1_B = clip("s1a"), clip("s1b")
S6 = clip("s6")
def cam(t):
    k = [(0, FULL), (S1_A[1] - 0.3, FULL), (S1_B[0] + 0.5, ROW1), (S1_B[1] - 2.2, ROW1), (S1_B[1] - 0.6, FULL)]
    k += [(S6[0], FULL), (S6[1], (PW / 2, PH / 2 + 10, VH / PH * 1.05))]
    for (t0, c0), (t1, c1) in zip(k, k[1:]):
        if t0 <= t <= t1 and t1 > t0: return lerp_cam(c0, c1, ease((t - t0) / (t1 - t0)))
    return k[0][1] if t < k[0][0] else k[-1][1]
def to_screen(c, px, py): return (VW / 2 + (px - c[0]) * c[2], VH / 2 + (py - c[1]) * c[2])
SS = 2
def page_overlay(t, c):
    ov = Image.new("RGBA", (VW * SS, VH * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    def P(px, py): x, y = to_screen(c, px, py); return (x * SS, y * SS)
    def ring(rect, a, pad=5):
        if a <= 0.01: return
        x0, y0 = P(rect[0] - pad, rect[1] - pad); x1, y1 = P(rect[0] + rect[2] + pad, rect[1] + rect[3] + pad)
        pulse = 0.8 + 0.2 * math.sin(t * 8)
        d.rounded_rectangle([x0, y0, x1, y1], radius=14 * SS, outline=(*GOLD, int(255 * a * pulse)), width=int(6 * SS), fill=(*GOLD_L, int(80 * a)))
    # scene 1: de vier letters die we vandaag bespreken lichten op bij "verbonden"
    a, b = S1_B
    for i, n in enumerate(("ba", "ta", "ayn", "ha")):
        t0 = lerp(a + 3.2, b - 0.4, i / 4); t1 = t0 + 1.0
        ring(TILES[n], win(t, t0, t1 + 0.3, 0.25))
    # scene 6: golf over alle tegels, daarna alle even licht
    s0, s1 = S6
    for i, r in enumerate(ALLT):
        row = i // 5 if i < 25 else 5
        t0 = s0 + 5.2 + row * 0.55; t1 = t0 + 1.0
        ring(r, 0.8 * win(t, t0, t1, 0.3) if t < s1 - 2.6 else 0)
    return ov.resize((VW, VH), Image.LANCZOS)

def page_view(img, t, alpha=1.0):
    c = cam(t); cx, cy, s = c
    l, tp = cx - VW / (2 * s) + PAD, cy - VH / (2 * s) + PAD
    view = PADDED.resize((VW, VH), Image.LANCZOS, box=(l, tp, l + VW / s, tp + VH / s)).convert("RGBA")
    view.alpha_composite(page_overlay(t, c))
    if alpha < 1: view = Image.blend(Image.new("RGBA", view.size, BG + (255,)), view, alpha)
    img.paste(view.convert("RGB"), (VX, VY))

def panel_page(img, t):
    d = ImageDraw.Draw(img, "RGBA"); CX = 410
    h = seg(t, 0.2, 1.1)
    if h > 0:
        a = int(255 * h); yo = (1 - h) * 24
        tc(d, (CX, 168 + yo), "LES 3", font(78), (*GOLD_D, a))
        d.rounded_rectangle([CX - 90, 224 + yo, CX + 90, 230 + yo], radius=3, fill=(*GOLD, a))
        tc(d, (CX, 290 + yo), "Letters in het", font(58), (*INK, a)); tc(d, (CX, 358 + yo), "midden van", font(58), (*INK, a)); tc(d, (CX, 426 + yo), "een woord", font(58), (*INK, a))
    # scene 1: begin- en middenvorm als twee blokjes
    a_ = win(t, S1_A[0] + 0.3, S1_B[0] + 0.1, 0.5)
    if a_ > 0:
        al = int(255 * a_)
        tc(d, (CX, 560), "Vorige les", font(40, False), (*INK, al)); tc(d, (CX, 620), "aan het begin", font(52), (*GOLD_D, al))
    b_ = win(t, S1_B[0] + 0.2, S1_B[1] + 0.2, 0.5)
    if b_ > 0:
        al = int(255 * b_)
        tc(d, (CX, 560), "Vandaag", font(40, False), (*INK, al)); tc(d, (CX, 620), "in het midden", font(52), (*GOLD_D, al))
        k = seg(t, S1_B[0] + 3.0, S1_B[0] + 4.2)
        tc(d, (CX, 740), "aan beide kanten", font(46), (*INK, int(al * k))); tc(d, (CX, 800), "verbonden", font(58), (*GOLD_D, int(al * k)))
    # scene 6
    f6 = win(t, S6[0] + 0.0, S6[1] + 2, 0.6) if t > S1_B[1] else 0
    if f6 > 0 and t > S6[0] - 0.2:
        al = int(255 * f6)
        tc(d, (CX, 560), "Vorm", font(60), (*GOLD_D, al)); tc(d, (CX, 650), "en puntjes", font(60), (*GOLD_D, al))
    fin = seg(t, TM["eind_tekst"], TM["eind_tekst"] + 0.8)
    if fin > 0:
        al = int(255 * fin); yo = (1 - fin) * 18
        rrect(d, [60, 520, 760, 940], 40, fill=(*BG, 255))
        tc(d, (CX, 600 + yo), "Kijk,", font(92), (*GOLD_D, al)); tc(d, (CX, 716 + yo), "herken", font(92), (*GOLD_D, al)); tc(d, (CX, 832 + yo), "en oefen!", font(92), (*GOLD_D, al))
    if t > 1: tc(d, (CX, 1000), "Alif Ba Korani", font(34, False), (*GOLD_D, int(200 * seg(t, 0.5, 1.5))))

# ------------------------------------------------------------------ lettersscenes (2 t/m 5)
LET = [("ba", "baa", "s2a", "ar_ba", "s2b", "w_ba"), ("ta", "taa", "s3a", "ar_ta", "s3b", "w_ta"),
       ("ayn", "ayn", "s4a", "ar_ayn", "s4b", "w_ayn"), ("ha", "haa", "s5a", "ar_ha", "s5b", "w_ha")]
HOLD_END = TM["hold"]
def scene_span(i):
    a = clip(LET[i][2])[0]
    b = clip(LET[i + 1][2])[0] if i < 3 else clip("s6")[0]
    return a, b
def scene_of(t):
    for i in range(4):
        a, b = scene_span(i)
        if a - 0.0 <= t < b: return i
    return None

def dots_of(name):
    """middelpunten van losse puntjes (kleine blobs) in een letterlaag, voor de puntjes-markering"""
    im = layer(name); a = np.asarray(im.getchannel("A")) > 60
    lab, n = ndimage.label(a); out = []
    for i in range(1, n + 1):
        ys, xs = np.where(lab == i)
        if len(ys) < 60 or len(ys) > 4000: continue
        if (xs.max() - xs.min()) < 60 and (ys.max() - ys.min()) < 60: out.append((xs.mean(), ys.mean(), len(ys)))
    return out
_DOTS = {}
def dots(name):
    if name not in _DOTS: _DOTS[name] = dots_of(name)
    return _DOTS[name]

def junction(wkey):
    """verbindingspunten van de gouden letter: (x rechts, y rechts, x links, y links) in laagpixels"""
    g = layer(wkey + "_goud"); a = np.asarray(g.getchannel("A")) > 100
    ys, xs = np.where(a)
    x0, x1 = xs.min(), xs.max()
    # lichaam van de letter = de grootste samenhangende blob (puntjes/klinkerteken weglaten)
    lab, n = ndimage.label(a); sizes = ndimage.sum(a, lab, range(1, n + 1)); body = lab == (1 + int(np.argmax(sizes)))
    by, bx = np.where(body); bx0, bx1 = bx.min(), bx.max()
    def edge_y(x, side):
        col = np.where(body[:, max(0, min(body.shape[1] - 1, x + side * 4))])[0]
        return float(np.median(col)) if len(col) else float(by.mean())
    return bx1, edge_y(bx1, -1), bx0, edge_y(bx0, 1)
_J = {}
def jn(k):
    if k not in _J: _J[k] = junction(k)
    return _J[k]

def scene_letter(img, t, i):
    d = ImageDraw.Draw(img, "RGBA")
    name, nl, ka, kar, kb, kw = LET[i]
    A, AR, B, WA = clip(ka), clip(kar), clip(kb), clip(kw)
    sa, sb = scene_span(i)
    # --- kop
    h = seg(t, sa + 0.1, sa + 0.8)
    tc(d, (80, 85), f"LES 3  ·  Letters in het midden van een woord", font(36, False), (*GOLD_D, int(230 * h)), "lm")
    for j in range(4):
        on = 1.0 if j == i else 0.0
        x = 1700 + j * 48
        d.ellipse([x - 13, 72, x + 13, 98], fill=(*GOLD, int(255 * (0.25 + 0.75 * on) * h)))
    # --- drie kaarten
    xs = [480, 960, 1440]; cy, cw, ch = 385, 400, 300
    cues = CUE.get(f"scene{i+2}", {})
    t_los = sa + 0.35
    t_begin = cues.get("begin", AR[1] + 0.25)
    t_mid = cues.get("mid", B[0] + 0.5)
    forms = [("los", "Losse vorm", t_los), ("begin", "Beginvorm", t_begin), ("mid", "Middenvorm", t_mid)]
    ims = {f: layer(f"l_{name}_{f}_vol") for f, _, _ in forms}
    sc = min(280 / max(im.width for im in ims.values()), 190 / max(im.height for im in ims.values()), 1.0)
    sc = min(sc, 1.0)
    # kaart-focus (ayn): middenkaart vergroot tijdens het uitleggedeelte
    for (f, lab, t0), x in zip(forms, xs):
        a = seg(t, t0, t0 + 0.6)
        if a <= 0: continue
        pop = 1.0
        if f == "mid":
            pop = 1 + 0.07 * (math.sin(min(1, (t - t0) / 1.4) * math.pi)) if t > t0 else 1
            if name == "ayn" and t > cues.get("pop", 1e9):
                pop = lerp(1.0, 1.0 + 0.16 * math.sin(clamp((t - cues["pop"]) / 2.2) * math.pi * 0.999) + 0.1, 0) if False else 1 + 0.18 * ease(clamp((t - cues["pop"]) / 0.8)) * (1 - seg(t, WA[0] - 0.6, WA[0]))
        w_, h_ = cw * pop, ch * pop
        yo = (1 - a) * 22
        x0, y0, x1, y1 = x - w_ / 2, cy - h_ / 2 + yo, x + w_ / 2, cy + h_ / 2 + yo
        gold_card = f == "mid"
        # kaartschaduw
        sh = Image.new("RGBA", img.size, (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
        sd.rounded_rectangle([x0 + 4, y0 + 14, x1 + 4, y1 + 14], radius=36, fill=(120, 90, 20, int(70 * a)))
        sh = sh.filter(ImageFilter.GaussianBlur(14)); img.alpha_composite(sh)
        d = ImageDraw.Draw(img, "RGBA")
        fillc = (255, 255, 255, int(255 * a)) if not gold_card else (255, 246, 214, int(255 * a))
        rrect(d, [x0, y0, x1, y1], 36, fill=fillc, outline=(*GOLD, int(255 * a)), width=6 if gold_card else 4)
        tc(d, (x, y0 - 36), lab, font(40), (*(GOLD_D if gold_card else INK), int(255 * a)))
        im = ims[f]
        p = seg(t, t0 + 0.1, t0 + 1.0)
        glyph = recolor(reveal(im, p, soft=int(40 * max(1, im.width / 120))), GOLD if gold_card else INK)
        paste_c(img, glyph, x, cy + yo + (0 if f != "los" else 0), sc * pop, 1.0)
        d = ImageDraw.Draw(img, "RGBA")
    # puntjes-markering
    td = cues.get("dots")
    if td is not None and dots(f"l_{name}_los_vol"):
        a = win(t, td, td + 3.4, 0.4)
        for (f, lab, t0), x in zip(forms, xs):
            for (dx, dy, n) in dots(f"l_{name}_{f}_vol"):
                im = ims[f]
                px = x + (dx - im.width / 2) * sc; py = cy + (dy - im.height / 2) * sc
                pulse = 0.75 + 0.25 * math.sin(t * 9)
                d = ImageDraw.Draw(img, "RGBA")
                pass
        txt = {"ba": "het puntje blijft onder", "ta": "de twee puntjes blijven boven"}.get(name)
        if txt: tc(d, (960, 575), txt, font(44), (*GOLD_D, int(255 * a)))
    # verschil-pijl (haa): losse vorm en middenvorm vergelijken
    tv = cues.get("verschil")
    if tv is not None:
        a = win(t, tv, WA[0] - 0.4, 0.4)
        if a > 0:
            for x in (xs[0], xs[2]):
                rrect(d, [x - cw / 2 - 8, cy - ch / 2 - 8, x + cw / 2 + 8, cy + ch / 2 + 8], 40, outline=(*GOLD, int(255 * a * (0.7 + 0.3 * math.sin(t * 8)))), width=7)
            tc(d, (960, 575), "kijk goed naar het verschil", font(44), (*GOLD_D, int(255 * a)))
    # --- voorbeeldwoord
    word_panel(img, t, i, kw, WA, B)
    # naam van de letter
    nm = seg(t, sa + 0.3, sa + 0.9)
    tc(ImageDraw.Draw(img, "RGBA"), (960, 138), f"de letter {nl}", font(56), (*INK, int(255 * nm)))

def recolor(im, col):
    a = im.getchannel("A"); out = Image.new("RGBA", im.size, (*col, 0)); out.putalpha(a); return out

def word_panel(img0, t, i, kw, WA, B):
    wk = WORDS[LET[i][0]]["key"]
    vol, goud = layer(wk + "_vol"), layer(wk + "_goud")
    s0 = min(255 / vol.height, 880 / vol.width)
    t_in = WA[0] - 2.1                     # schrijven begint voor het woord klinkt
    pw = seg(t, t_in, t_in + 1.8)
    if pw <= 0: return
    PX0, PY0, PX1, PY1 = 260, 610, 1660, 1030
    cv = Image.new("RGBA", (PX1 - PX0, PY1 - PY0), (0, 0, 0, 0))
    a_panel = seg(t, t_in - 0.3, t_in + 0.5)
    d = ImageDraw.Draw(cv, "RGBA")
    rrect(d, [2, 2, cv.width - 3, cv.height - 3], 50, fill=(255, 255, 255, int(255 * a_panel)))
    tc(d, (cv.width // 2, 30), "Voorbeeldwoord", font(36), (*GOLD_D, int(255 * a_panel)))
    pcx, pcy = cv.width / 2, 232
    zt0 = WA[1] + 0.25; zt1 = zt0 + 0.9
    z = seg(t, zt0, zt1)
    jr_x, jr_y, jl_x, jl_y = jn(wk)
    gcx = (jr_x + jl_x) / 2; gcy = (jr_y + jl_y) / 2
    zs = lerp(1.0, 1.18, z)
    fx = lerp(vol.width / 2, gcx, z); fy = lerp(vol.height / 2, gcy, z)
    scale = s0 * zs
    ox = pcx - (fx - vol.width / 2) * scale; oy = pcy - (fy - vol.height / 2) * scale
    top = oy - vol.height / 2 * scale; bot = oy + vol.height / 2 * scale
    if top < 58: oy += 58 - top
    elif bot > cv.height - 50: oy -= min(bot - (cv.height - 50), top - 58)
    def at(px, py): return (ox + (px - vol.width / 2) * scale, oy + (py - vol.height / 2) * scale)
    paste_c(cv, reveal(vol, pw), ox, oy, scale, 1.0)
    if z > 0:
        ov = Image.new("RGBA", cv.size, (255, 255, 255, int(255 * z * 0.68)))
        m = Image.new("L", cv.size, 0); ImageDraw.Draw(m).rounded_rectangle([2, 2, cv.width - 3, cv.height - 3], radius=50, fill=255)
        cv.paste(ov, (0, 0), Image.composite(ov.getchannel("A"), Image.new("L", cv.size, 0), m))
        pg = seg(t, zt1, zt1 + 1.6)
        paste_c(cv, reveal(goud, pg, soft=80), ox, oy, scale, 1.0)
        xr, yr = at(jr_x, jr_y); xl, yl = at(jl_x, jl_y)
        for (x, y, t0, txt, side) in ((xr, yr, zt1 + 0.05, "verbonden met de letter ervoor", 1), (xl, yl, zt1 + 1.2, "verbonden met de letter erna", -1)):
            a = seg(t, t0, t0 + 0.4)
            if a <= 0: continue
            pul = 0.7 + 0.3 * math.sin(t * 8)
            d = ImageDraw.Draw(cv, "RGBA")
            l1, l2 = txt.split(" met ")
            cx_ = cv.width - 250 if side == 1 else 250
            tc(d, (cx_, 150), l1 + " met", font(34), (*GOLD_D, int(255 * a))); tc(d, (cx_, 192), l2, font(34), (*GOLD_D, int(255 * a)))

    # buiten het paneel afknippen (afgeronde rand)
    m = Image.new("L", cv.size, 0); ImageDraw.Draw(m).rounded_rectangle([2, 2, cv.width - 3, cv.height - 3], radius=50, fill=255)
    cv.putalpha(Image.fromarray(np.minimum(np.asarray(cv.getchannel("A")), np.asarray(m))))
    d = ImageDraw.Draw(cv, "RGBA"); rrect(d, [2, 2, cv.width - 3, cv.height - 3], 50, outline=(*GOLD, int(255 * a_panel)), width=4)
    img0.alpha_composite(cv, (PX0, PY0))

# ------------------------------------------------------------------ gemeenschappelijk
def balken(img):
    d = ImageDraw.Draw(img)
    for i in range(14):
        k = i / 13; col = tuple(int(lerp(a, b, k)) for a, b in zip(GOLD, GOLD_L))
        d.line([(0, i), (W, i)], fill=col); d.line([(0, H - 1 - i), (W, H - 1 - i)], fill=col)

def titel(img, t):
    a = win(t, 0.15, TM["titel_uit"], 0.7)
    if a <= 0: return
    d = ImageDraw.Draw(img, "RGBA")
    tc(d, (W // 2, 470), "Les 3 – Letters in het midden van een woord", font(80), (*GOLD_D, int(255 * a)))
    d.rounded_rectangle([W // 2 - 140, 545, W // 2 + 140, 553], radius=4, fill=(*GOLD, int(255 * a * seg(t, 0.5, 1.2))))
    tc(d, (W // 2, 640), "Alif Ba Korani", font(46, False), (*INK, int(190 * a * seg(t, 0.8, 1.5))))

def frame(t):
    img = Image.new("RGBA", (W, H), BG + (255,))
    i = scene_of(t)
    if i is None:
        # scene 1 of 6: bladzijde
        t_page = TM["pagina_in"]
        page_view(img, t, seg(t, t_page, t_page + 0.9))
        img = img.convert("RGBA")
        panel_page(img, t)
    else:
        sa, sb = scene_span(i)
        scene_letter(img, t, i)
        # zachte overgang tussen scenes
        f = min(seg(t, sa, sa + 0.5), 1 - seg(t, sb - 0.4, sb))
        if f < 1:
            ov = Image.new("RGBA", (W, H), BG + (int(255 * (1 - f)),)); img.alpha_composite(ov)
    titel(img, t)
    out = img.convert("RGB"); balken(out)
    return out

def main():
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", AUDIO]).decode().strip())
    total = dur + STAART
    if "--stil" in sys.argv:
        os.makedirs(os.path.join(UIT, "stills"), exist_ok=True)
        for a in sys.argv[sys.argv.index("--stil") + 1:]:
            t = float(a); frame(t).save(os.path.join(UIT, "stills", f"stil_{t:06.2f}.png"))
        return
    n = int(round(total * FPS)); out = os.path.join(UIT, "les-03-letters-in-het-midden.mp4")
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", AUDIO, "-af", f"apad=pad_dur={STAART + 0.5}", "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p",
           "-profile:v", "high", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.3f}", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for k in range(n):
        p.stdin.write(frame(k / FPS).tobytes())
        if k % 120 == 0: print(f"{k}/{n}", flush=True)
    p.stdin.close(); p.wait(); print("klaar", out, f"{total:.2f}s")

if __name__ == "__main__":
    main()
