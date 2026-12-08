# Alif Ba Korani - instructievideo Les 2 (bladzijde 6: Letters aan het begin van een woord)
# Zelfde pipeline als les 1 (Pillow -> FFmpeg). Arabische tekst: echte tekst (Amiri, lettertype van het boek), vooraf als
# transparante PNG-sprites gemaakt met maak_sprites.py (Edge doet de vormgeving: verbinden + klinkertekens). Geen AI-beelden.
# De bladzijde zelf komt uit pagina-06.jpg. Tijden komen uit tijdlijn.json (maak_audio.py) en woordtijden.json (whisper).
#
# Gebruik:  python render_les02.py [--stil T]   (--stil T schrijft alleen een stilstaand beeld op tijd T)
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont
from scipy import ndimage

HERE = os.path.dirname(os.path.abspath(__file__))
UIT = os.path.join(HERE, "..", "uit")
SPR = os.path.join(HERE, "sprites")
FONT_B = "C:/Windows/Fonts/ArialNova-Bold.ttf"
FONT_R = "C:/Windows/Fonts/ArialNova.ttf"

# ---------------------------------------------------------------- CONFIG
W, H, FPS = 1920, 1080, 30
AUDIO = os.path.join(UIT, "voiceover.mp3")
PAGE = os.path.join(HERE, "pagina-06.jpg")
STAART = 1.0
BG = (255, 251, 240); GOLD = (201, 150, 24); GOLD_D = (158, 112, 10); GOLD_L = (244, 214, 120); INK = (43, 38, 30)
VX, VY, VW, VH = 760, 40, 1120, 1000
PW, PH = 874, 1241

TL = json.load(open(os.path.join(HERE, "tijdlijn.json"), encoding="utf-8"))
WT = json.load(open(os.path.join(HERE, "woordtijden.json"), encoding="utf-8"))
def S(n):
    d = [x for x in TL["stukken"] if x["naam"] == n][0]; return d["start"], d["eind"]
def word_t(piece, prefix, nth=0):             # absolute tijd waarop een woord in een Nederlands stuk begint
    hits = [a for a, b, w in WT[piece] if w.lower().strip(".,:").startswith(prefix)]
    return S(piece)[0] + hits[nth]

TILES = {r[0]: tuple(r[1:]) for r in json.load(open(os.path.join(HERE, "tegels.json")))}   # id -> (x,y,w,h) fracties
def tile_px(i):
    x, y, w, h = TILES[f"p06_{i:02d}"]; return (x * PW, y * PH, w * PW, h * PH)

# ---------------------------------------------------------------- hulpfuncties
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def seg(t, a, b): return ease((t - a) / (b - a)) if b > a else (1.0 if t >= a else 0.0)
def lerp(a, b, k): return a + (b - a) * k
def win(t, a, b, f=0.35): return clamp(min((t - a) / f, (b - t) / f))
def font(sz, bold=True): return ImageFont.truetype(FONT_B if bold else FONT_R, sz)
def text_c(d, xy, txt, f, fill, anchor="mm"):
    if len(fill) == 4 and fill[3] <= 1: return
    d.text(xy, txt, font=f, fill=fill, anchor=anchor)

PAGE_IMG = Image.open(PAGE).convert("RGB")
PAD = 1100
PADDED = Image.new("RGB", (PW + 2 * PAD, PH + 2 * PAD), BG); PADDED.paste(PAGE_IMG, (PAD, PAD))
FULL = (PW / 2, PH / 2, VH / PH)
_r = [tile_px(i) for i in (1, 2, 3, 4, 5)]
CAM_ROW = ((min(r[0] for r in _r) + max(r[0] + r[2] for r in _r)) / 2, _r[0][1] + _r[0][3] / 2, 1.45)

# ---------------------------------------------------------------- sprites (echte Arabische tekst, zie maak_sprites.py)
CAN_W, CAN_H = 1500, 900
Y0 = 500                                       # schermhoogte waar het midden van het sprite-canvas komt
class Sp:
    def __init__(self, name):
        im = Image.open(os.path.join(SPR, name + ".png")).convert("RGBA")
        a = np.array(im); al = a[..., 3] > 128
        ys, xs = np.where(al)
        self.x0, self.y0, self.x1, self.y1 = xs.min(), ys.min(), xs.max() + 1, ys.max() + 1
        m = 6
        self.ox, self.oy = max(self.x0 - m, 0), max(self.y0 - m, 0)
        self.img = im.crop((self.ox, self.oy, min(self.x1 + m, CAN_W), min(self.y1 + m, CAN_H)))
        r, g, b = a[..., 0].astype(int), a[..., 1].astype(int), a[..., 2].astype(int)
        gold = al & (r > 150) & (g > 100) & (g < 190) & (b < 90)
        ink = al & (r < 90) & (g < 90) & (b < 90)
        gx = np.where(gold.any(axis=0))[0]
        self.gl, self.gr = (gx.min(), gx.max() + 1) if len(gx) else (self.x0, self.x1)
        ix = np.where(ink.any(axis=0))[0]
        self.ir = ix.max() + 1 if len(ix) else None            # rechterrand van het zwarte deel
        # y-zwaartepunt per kolom (voor de 'pen' bij het schrijven)
        w = np.array(self.img)[..., 3].astype(float); rows = np.arange(w.shape[0])[:, None]
        mass = w.sum(axis=0); self.ycol = np.where(mass > 0, (w * rows).sum(axis=0) / np.maximum(mass, 1), np.nan)
        # puntjes: kleine losse delen van de letter
        lab, n = ndimage.label(al)
        comps = []
        for i in range(1, n + 1):
            yy, xx = np.where(lab == i); comps.append((len(yy), xx.mean(), yy.mean(), np.sqrt(len(yy) / np.pi)))
        comps.sort(reverse=True)
        self.dots = [(cx, cy, rad) for ar, cx, cy, rad in comps[1:] if ar < 0.2 * comps[0][0]] if name in ("iso_ba", "iso_ta", "ini_ba", "ini_ta") else []
        self._cache = {}
    def scaled(self, k):
        key = round(k, 3)
        if key not in self._cache:
            if len(self._cache) > 40: self._cache.clear()
            w, h = self.img.size
            self._cache[key] = self.img if abs(k - 1) < 1e-3 else self.img.resize((max(1, int(w * k)), max(1, int(h * k))), Image.LANCZOS)
        return self._cache[key]
SP = {n[:-4]: Sp(n[:-4]) for n in os.listdir(SPR) if n.endswith(".png")}

def draw_sprite(layer, sp, xr, k=1.0, alpha=1.0, reveal=1.0, soft=40, ref="gold", dy=0, ycx=None):
    """Tekent een sprite zodat de rechterrand van het gouden deel op scherm-x `xr` ligt. reveal = fractie die van rechts naar links
    zichtbaar is (schrijf-animatie). Geeft (x_front, y_front) van de 'pen' terug."""
    if alpha <= 0.004 or reveal <= 0: return None
    im = sp.scaled(k)
    gr = sp.gr if ref == "gold" else sp.x1
    x = xr + (sp.ox - gr) * k; y = Y0 + (sp.oy - CAN_H / 2) * k + dy
    arr = np.array(im).astype(np.float32)
    w = arr.shape[1]
    pen = None
    if reveal < 1:
        right_in = (gr - sp.ox) * k                       # kolom (in de crop) waar het gouden deel eindigt
        front = lerp(w, 0, reveal) if True else 0
        front = min(w, max(0.0, w - reveal * w))
        xs = np.arange(w)[None, :]
        m = np.clip((xs - front) / max(soft, 1) + 0.0, 0, 1)
        m = np.clip((xs - (front - soft * 0.0)) / soft, 0, 1)
        arr[..., 3] *= m
        col = int(min(w - 1, max(0, front + soft * 0.5)))
        yc = sp.ycol[min(len(sp.ycol) - 1, int(col / k))]
        if not np.isnan(yc): pen = (x + col, y + yc * k)
    arr[..., 3] *= alpha
    layer.alpha_composite(Image.fromarray(arr.astype(np.uint8)), (int(round(x)), int(round(y))))
    return pen

def sprite_xy(sp, xr, k, cx_, cy_):           # canvas-coordinaat -> scherm (voor puntjes)
    return xr + (cx_ + sp.ox - sp.gr) * k, Y0 + (cy_ + sp.oy - CAN_H / 2) * k

# ---------------------------------------------------------------- tijdlijn
T_TITEL = (0.2, 3.6)
T_PAGINA = (3.4, 4.5)
T_HDR = 4.4
SCENES = {}
for L, (p1, ar, p2, wd) in {"ba": ("b1", "ar_ba", "b2", "w_ba"), "ta": ("c1", "ar_ta", "c2", "w_ta"), "ayn": ("d1", "ar_ayn", "d2", "w_ayn")}.items():
    SCENES[L] = dict(p1=S(p1), ar=S(ar), p2=S(p2), wd=S(wd))
# schrijf- en woordmomenten per letter
SCENES["ba"].update(morph=word_t("b2", "verandert") - 0.5, dots=word_t("b2", "puntje") - 0.1, word=S("b2")[1] + 0.35)
_m = word_t("c2", "hetzelfde") - 0.3
SCENES["ta"].update(morph=_m, dots=word_t("c2", "puntjes") - 0.1, word=max(word_t("c2", "verbonden") - 0.3, _m + 1.7 + 0.15))
SCENES["ayn"].update(morph=word_t("d2", "anders") - 0.7, dots=None, word=S("d2")[1] + 0.35)
MORPH_D, WORD_D = 1.7, 1.9
SC5 = dict(e1=S("e1"), e2=S("e2"), wd=S("w_waw"), letters=[S("ar_alif"), S("ar_dal"), S("ar_ra"), S("ar_waw")])
SC6 = S("f")
T_CARD = (S("b1")[0] - 0.4, SC5["wd"][1] + 0.9)
T_SLOT = word_t("f", "probeer") + 0.2
ROW_T0 = 6.2

XR_BASE = 1320

def scene_of(t):
    for L in ("ba", "ta", "ayn"):
        sc = SCENES[L]
        if sc["p1"][0] - 0.4 <= t < sc["wd"][1] + 0.9: return L
    return None

# ---------------------------------------------------------------- camera + pagina-overlay (scene 1 en 6)
def cam(t):
    k = [(0, FULL), (5.2, FULL), (6.5, CAM_ROW), (11.0, CAM_ROW), (12.1, FULL)]
    for (t0, c0), (t1, c1) in zip(k, k[1:]):
        if t0 <= t <= t1:
            e = ease((t - t0) / (t1 - t0)) if c0 != c1 else 0
            return tuple(lerp(a, b, e) for a, b in zip(c0, c1))
    return k[-1][1]
def to_screen(c, px, py):
    cx, cy, s = c; return (VW / 2 + (px - cx) * s, VH / 2 + (py - cy) * s)

def page_overlay(t, c):
    SS = 2
    ov = Image.new("RGBA", (VW * SS, VH * SS), (0, 0, 0, 0)); d = ImageDraw.Draw(ov)
    s = c[2] * SS
    def P(px, py): x, y = to_screen(c, px, py); return (x * SS, y * SS)
    def glow(i, a, strong=True):
        if a <= 0.01: return
        x, y, w, h = tile_px(i); x0, y0 = P(x - 2, y - 2); x1, y1 = P(x + w + 2, y + h + 2)
        d.rounded_rectangle([x0, y0, x1, y1], radius=int(10 * SS), fill=(*GOLD_L, int(110 * a)), outline=(*GOLD, int(255 * a)), width=int(5 * SS))
    # scene 1: eerste rij oplichten, van rechts naar links (leesrichting)
    if ROW_T0 - 0.3 < t < 12.2:
        for j, i in enumerate((1, 2, 3, 4, 5)):
            t0 = ROW_T0 + 1.0 + j * 0.95
            glow(i, win(t, t0, t0 + 1.05, 0.25) * win(t, ROW_T0, 11.6, 0.4))
    # scene 6: golf over alle tegels (rij voor rij) bij "alle letters herkennen"
    if t >= SC6[0]:
        t0 = word_t("f", "probeer") - 0.1
        rows = [range(1, 6), range(6, 11), range(11, 16), range(16, 21), range(21, 26), range(26, 30)]
        for r, rg in enumerate(rows):
            for j, i in enumerate(rg):
                tt = t0 + r * 0.55 + j * 0.07
                glow(i, win(t, tt, tt + 0.7, 0.2) * 0.8)
    return ov.resize((VW, VH), Image.LANCZOS)

def page_view(t, alpha):
    c = cam(t); cx, cy, s = c
    l, tp = cx - VW / (2 * s) + PAD, cy - VH / (2 * s) + PAD
    view = PADDED.resize((VW, VH), Image.LANCZOS, box=(l, tp, l + VW / s, tp + VH / s)).convert("RGBA")
    view.alpha_composite(page_overlay(t, c))
    if alpha < 1: view = Image.blend(Image.new("RGBA", view.size, BG + (255,)), view, alpha)
    return view.convert("RGB")

# ---------------------------------------------------------------- kaart met de grote Arabische letters (scene 2-5)
def draw_pen(d, pen, a):
    if pen is None or a <= 0: return
    x, y = pen
    for rr, al in ((26, 40), (18, 90), (11, 200)):
        d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(255, 190, 40, int(al * a)))
    d.ellipse([x - 8, y - 8, x + 8, y + 8], fill=(*GOLD_D, int(255 * a)))

def dot_rings(d, sp, xr, k, a, t):
    pulse = 0.75 + 0.25 * math.sin(t * 9)
    for cx_, cy_, rad in sp.dots:
        x, y = sprite_xy(sp, xr, k, cx_, cy_); r = max(rad * k, 12) * 1.55
        for rr, al in ((r * 2.4, 40), (r * 1.8, 80)):
            d.ellipse([x - rr, y - rr, x + rr, y + rr], fill=(255, 150, 20, int(al * a * pulse)))
        d.ellipse([x - r, y - r, x + r, y + r], outline=(*GOLD_D, int(255 * a)), width=5)

def speaker(d, cx, cy, a, t):
    if a <= 0.01: return
    d.polygon([(cx - 26, cy - 11), (cx - 12, cy - 11), (cx + 6, cy - 26), (cx + 6, cy + 26), (cx - 12, cy + 11), (cx - 26, cy + 11)], fill=(*GOLD_D, int(255 * a)))
    for i, r in enumerate((20, 36, 52)):
        k = clamp(0.5 + 0.5 * math.sin(t * 8 - i * 1.3))
        d.arc([cx + 8 - r, cy - r, cx + 8 + r, cy + r], -48, 48, fill=(*GOLD, int(255 * a * k)), width=6)

def letter_scene(layer, d, t, L):
    sc = SCENES[L]
    iso, ini, wd = SP["iso_" + L], SP["ini_" + L], SP["w_" + L]
    K = 0.85                                                   # schaal van de grote letters
    xr_w = XR_BASE + ((wd.x1 - wd.x0) / 2 - (wd.x1 - wd.gr)) * K    # woord gecentreerd
    xr_c = XR_BASE + (iso.gr - iso.gl) / 2 * K                      # losse letter gecentreerd
    xr = lerp(xr_c, xr_w, seg(t, sc["word"] - 0.2, sc["word"] + 0.8))  # na het schrijven schuift alles mee naar het woord
    p1, ar = sc["p1"], sc["ar"]
    a_in = seg(t, p1[0] + 0.1, p1[0] + 0.8)
    pop = 1 + 0.06 * win(t, ar[0] - 0.05, ar[1] + 0.1, 0.15)
    m_e = seg(t, sc["morph"], sc["morph"] + MORPH_D)                    # 0 -> 1 : losse letter -> beginvorm
    w_e = seg(t, sc["word"], sc["word"] + WORD_D)                       # 0 -> 1 : beginvorm -> woord
    k_in = lerp(0.9, 1.0, a_in)
    pen = None
    # losse letter
    a_iso = a_in * (1 - seg(m_e, 0.15, 0.7))
    draw_sprite(layer, iso, xr, K * k_in * pop, a_iso)
    # beginvorm
    a_ini = (seg(m_e, 0.0, 0.2)) * (1 - seg(w_e, 0.0, 0.35))
    pen = draw_sprite(layer, ini, xr, K, a_ini, reveal=max(m_e, 1e-4) if m_e < 1 else 1.0) if a_ini > 0 else None
    # woord
    pen2 = draw_sprite(layer, wd, xr, K * (1 + 0.025 * win(t, sc["wd"][0], sc["wd"][1], 0.2)), seg(w_e, 0.0, 0.1), reveal=max(w_e, 1e-4) if w_e < 1 else 1.0)
    if m_e < 1 and m_e > 0: draw_pen(d, pen, 1)
    if w_e < 1 and w_e > 0: draw_pen(d, pen2, 1)
    # puntjes laten zien (blijven op dezelfde plaats)
    if sc["dots"] is not None:
        a = win(t, sc["dots"], sc["word"] + 0.7, 0.3)
        if a > 0:
            dot_rings(d, ini if m_e >= 0.75 else iso, xr, K, a, t)
        a2 = win(t, sc["dots"] - 2.2, sc["dots"] - 0.1, 0.3) * (1 - seg(m_e, 0.0, 0.3)) if False else 0
    speaker(d, VX + VW - 90, VY + 100, max(win(t, ar[0] - 0.05, ar[1] + 0.1, 0.15), win(t, sc["wd"][0], sc["wd"][1], 0.15)), t)

def letters_scene(layer, d, t):
    e1, e2, wd = SC5["e1"], SC5["e2"], SC5["wd"]
    names = ["alif", "dal", "ra", "waw"]
    k = 0.72
    cx_pos = [XR_BASE + 345, XR_BASE + 115, XR_BASE - 115, XR_BASE - 345]
    a_row = seg(t, e1[0] + 1.2, e1[0] + 2.0) * (1 - seg(t, e2[1] + 0.3, e2[1] + 1.0))
    for i, n in enumerate(names):
        t0, t1 = SC5["letters"][i]
        on = win(t, t0 - 0.05, t1 + 0.15, 0.15)
        spk = SP["gold_" + n] if on > 0.02 else SP["ink_" + n]
        sp = SP["ink_" + n]; spg = SP["gold_" + n]
        xr = cx_pos[i] + (sp.x1 - sp.x0) / 2 * k              # rechterrand zodat de letter in het midden van zijn vakje staat
        kk = k * (1 + 0.12 * on)
        xr_i = cx_pos[i] + ((sp.x1 - sp.x0) / 2) * kk
        draw_sprite(layer, sp, xr_i, kk, a_row * (1 - on), ref="all")
        draw_sprite(layer, spg, cx_pos[i] + ((spg.x1 - spg.x0) / 2) * kk, kk, a_row * on, ref="all")
    # woord met losse eerste letter
    wd_sp = SP["w_waw"]
    K = 0.85
    xr = XR_BASE + ((wd_sp.x1 - wd_sp.x0) / 2 - (wd_sp.x1 - wd_sp.gr)) * K
    w0 = e2[1] + 0.35
    w_e = seg(t, w0, w0 + WORD_D)
    pen = draw_sprite(layer, wd_sp, xr, K * (1 + 0.025 * win(t, wd[0], wd[1], 0.2)), seg(w_e, 0, 0.1), reveal=max(w_e, 1e-4) if w_e < 1 else 1.0)
    if 0 < w_e < 1: draw_pen(d, pen, 1)
    # markering van de plek waar niet verbonden wordt
    a = seg(t, w0 + WORD_D, w0 + WORD_D + 0.6)
    if a > 0 and wd_sp.ir is not None:
        gx = (wd_sp.gl + wd_sp.ir) / 2
        x, _ = sprite_xy(wd_sp, xr, K, gx - wd_sp.ox, 0)
        ytop, ybot = Y0 - 60, Y0 + 230
        for yy in range(int(ytop), int(ybot), 26):
            d.line([(x, yy), (x, yy + 14)], fill=(*GOLD_D, int(255 * a)), width=6)
        text_c(d, (x, ybot + 50), "geen verbinding", font(44), (*GOLD_D, int(255 * a)))
    speaker(d, VX + VW - 90, VY + 100, max(win(t, wd[0], wd[1], 0.15), max(win(t, a_[0] - 0.05, a_[1] + 0.1, 0.15) for a_ in SC5["letters"])), t)

def card_layer(t):
    layer = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    a_card = win(t, T_CARD[0], T_CARD[1], 0.45)
    if a_card <= 0: return layer, 0
    d = ImageDraw.Draw(layer, "RGBA")
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(shadow).rounded_rectangle([VX + 6, VY + 14, VX + VW - 6, VY + VH + 8], radius=40, fill=(120, 90, 20, 70))
    layer.alpha_composite(shadow.filter(ImageFilter.GaussianBlur(14)))
    d.rounded_rectangle([VX + 6, VY + 6, VX + VW - 6, VY + VH - 6], radius=40, fill=(255, 255, 255, 255), outline=(*GOLD, 255), width=8)
    d.rounded_rectangle([VX + 26, VY + 26, VX + VW - 26, VY + VH - 26], radius=30, outline=(*GOLD_L, 255), width=3)
    content = Image.new("RGBA", (W, H), (0, 0, 0, 0)); dc = ImageDraw.Draw(content, "RGBA")
    L = scene_of(t)
    if L: letter_scene(content, dc, t, L)
    elif t >= SC5["e1"][0] - 0.4 and t < T_CARD[1]: letters_scene(content, dc, t)
    layer.alpha_composite(content)
    if a_card < 1:
        arr = np.array(layer).astype(np.float32); arr[..., 3] *= a_card; layer = Image.fromarray(arr.astype(np.uint8))
    return layer, a_card

# ---------------------------------------------------------------- linkerpaneel
def panel(img, t):
    d = ImageDraw.Draw(img, "RGBA"); CX = 410
    h = seg(t, T_HDR, T_HDR + 0.9)
    if h > 0:
        a = int(255 * h); yoff = (1 - h) * 24
        text_c(d, (CX, 160 + yoff), "LES 2", font(78), (*GOLD_D, a))
        d.rounded_rectangle([CX - 90, 214 + yoff, CX + 90, 220 + yoff], radius=3, fill=(*GOLD, a))
        for i, ln in enumerate(("Letters aan het", "begin van een", "woord")):
            text_c(d, (CX, 280 + 64 * i + yoff), ln, font(54), (*INK, a))
    # stappen bij scene 2-4
    L = scene_of(t)
    if L:
        sc = SCENES[L]
        al = win(t, sc["p1"][0] - 0.3, sc["wd"][1] + 0.9, 0.4)
        steps = [("1", "Losse letter", sc["p1"][0]), ("2", "Beginvorm", sc["morph"]), ("3", "In een woord", sc["word"])]
        stp = 0
        for i, (nr, nm, t0) in enumerate(steps):
            if t >= t0 - 0.05: stp = i
        for i, (nr, nm, t0) in enumerate(steps):
            on = seg(t, t0 - 0.05, t0 + 0.25) if t >= t0 - 0.05 else 0
            cy = 560 + i * 125
            fillc = (*GOLD, int(255 * al * (0.1 + 0.9 * on)))
            d.rounded_rectangle([CX - 250, cy - 50, CX + 250, cy + 50], radius=50, outline=(*GOLD, int(255 * al)), width=5, fill=fillc)
            tc = tuple(int(lerp(c1, c2, on)) for c1, c2 in zip(GOLD_D, (255, 255, 255)))
            text_c(d, (CX - 190, cy), nr, font(54), (*tc, int(255 * al)))
            text_c(d, (CX + 30, cy), nm, font(48), (*tc, int(255 * al)))
        if sc["dots"] is not None:
            pass
    # scene 5
    if SC5["e1"][0] - 0.4 <= t < T_CARD[1]:
        al = win(t, SC5["e1"][0] - 0.3, T_CARD[1], 0.4)
        a = int(255 * al)
        text_c(d, (CX, 570), "Deze letters", font(52, False), (*INK, a))
        text_c(d, (CX, 640), "verbinden niet", font(62), (*GOLD_D, a))
        text_c(d, (CX, 710), "met de volgende", font(52, False), (*INK, a))
        text_c(d, (CX, 775), "letter", font(52, False), (*INK, a))
        for i, nm in enumerate(("alif", "daal", "raa", "waaw")):
            t0, t1 = SC5["letters"][i]
            on = win(t, t0 - 0.05, t1 + 0.15, 0.15)
            cx = 175 + i * 120
            tc = tuple(int(lerp(c1, c2, on)) for c1, c2 in zip(GOLD_D, (255, 255, 255)))
            d.rounded_rectangle([cx - 52, 850, cx + 52, 910], radius=30, outline=(*GOLD, a), width=4, fill=(*GOLD, int(a * (0.08 + 0.92 * on))))
            text_c(d, (cx, 880), nm, font(34), (*tc, a))
    # afsluiting
    f = seg(t, T_SLOT, T_SLOT + 0.7)
    if f > 0:
        a = int(255 * f); yoff = (1 - f) * 18
        text_c(d, (CX, 600 + yoff), "Kijk,", font(84), (*GOLD_D, a))
        text_c(d, (CX, 704 + yoff), "herken", font(84), (*GOLD_D, a))
        text_c(d, (CX, 808 + yoff), "en oefen!", font(84), (*GOLD_D, a))
    if t > T_HDR:
        text_c(d, (CX, 1000), "Alif Ba Korani", font(34, False), (*GOLD_D, int(200 * seg(t, T_HDR, T_HDR + 1.0))))

def titel(img, t):
    a = win(t, T_TITEL[0], T_TITEL[1], 0.9)
    if a <= 0: return
    d = ImageDraw.Draw(img, "RGBA")
    text_c(d, (W // 2, 430), "Les 2", font(120), (*GOLD_D, int(255 * a)))
    text_c(d, (W // 2, 565), "Letters aan het begin van een woord", font(72), (*INK, int(255 * a)))
    d.rounded_rectangle([W // 2 - 140, 645, W // 2 + 140, 653], radius=4, fill=(*GOLD, int(255 * a * seg(t, 0.7, 1.5))))
    text_c(d, (W // 2, 735), "Alif Ba Korani", font(46, False), (*INK, int(190 * a * seg(t, 1.0, 1.8))))

def balken(img):
    d = ImageDraw.Draw(img)
    for i in range(14):
        k = i / 13; col = tuple(int(lerp(a, b, k)) for a, b in zip(GOLD, GOLD_L))
        d.line([(0, i), (W, i)], fill=col); d.line([(0, H - 1 - i), (W, H - 1 - i)], fill=col)

def frame(t):
    img = Image.new("RGB", (W, H), BG)
    # bladzijde: scene 1 en 6
    pa = seg(t, *T_PAGINA) * (1 - seg(t, T_CARD[0], T_CARD[0] + 0.5)) if t < T_CARD[0] + 1 else seg(t, T_CARD[1] - 0.3, T_CARD[1] + 0.4)
    if pa > 0: img.paste(page_view(t, pa), (VX, VY))
    layer, ac = card_layer(t)
    if ac > 0: img.paste(layer, (0, 0), layer)
    panel(img, t); titel(img, t); balken(img)
    return img

def main():
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", AUDIO]).decode().strip())
    total = dur + STAART
    if "--stil" in sys.argv:
        t = float(sys.argv[sys.argv.index("--stil") + 1]); frame(t).save(os.path.join(HERE, "stills", f"stil_{t:06.2f}.png")); return
    n = int(round(total * FPS))
    out = os.path.join(UIT, "les-02-letters-aan-het-begin.mp4")
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", AUDIO, "-af", f"apad=pad_dur={STAART + 0.5}", "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p",
           "-profile:v", "high", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.3f}", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(frame(i / FPS).tobytes())
        if i % 150 == 0: print(f"{i}/{n}", flush=True)
    p.stdin.close(); p.wait(); print("klaar", out, f"{total:.2f}s")

if __name__ == "__main__":
    main()
