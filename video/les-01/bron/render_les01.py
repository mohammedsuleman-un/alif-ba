# Alif Ba Korani - instructievideo Les 1 (bladzijde 5: Het Arabische alfabet)
# Programmatisch gerenderd met Pillow + FFmpeg. De Arabische letters komen UITSLUITEND uit de originele bladzijde
# (pagina-05.jpg); er worden geen letters getypt of gegenereerd. Voor een volgende bladzijde: kopieer dit bestand,
# vervang PAGE/TILES/DOTS/tijden (zie de blokken CONFIG en TIJDLIJN) en draai het opnieuw.
#
# Gebruik:  python render_les01.py [--stil T]   (--stil T schrijft alleen een stilstaand beeld op tijd T in seconden)
import json, math, os, subprocess, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFilter, ImageFont

HERE = os.path.dirname(os.path.abspath(__file__))
UIT = os.path.join(HERE, "..", "uit")
FONT_B = "C:/Windows/Fonts/ArialNova-Bold.ttf"
FONT_R = "C:/Windows/Fonts/ArialNova.ttf"

# ---------------------------------------------------------------- CONFIG
W, H, FPS = 1920, 1080, 30
AUDIO = os.path.join(UIT, "voiceover.mp3")
PAGE = os.path.join(HERE, "pagina-05.jpg")
STAART = 1.0                                   # stilte na de voice-over (s)
BG = (255, 251, 240)                           # crème
GOLD = (201, 150, 24)
GOLD_D = (158, 112, 10)
GOLD_L = (244, 214, 120)
INK = (43, 38, 30)
VX, VY, VW, VH = 760, 40, 1120, 1000          # kijkvenster voor de bladzijde
PW, PH = 874, 1241                             # bladzijde in pixels

# tegels (x, y, b, h in px van de bladzijde) - uit book-data.js (p05_01..)
def tile(x, y, w, h): return (x * PW, y * PH, w * PW, h * PH)
T = {
    "alif": tile(.7616, .2681, .1132, .0882), "ba": tile(.6003, .2681, .1269, .0882), "ta": tile(.4374, .2681, .1269, .0882),
    "tha": tile(.2864, .2681, .1132, .0882), "jim": tile(.1338, .2681, .1132, .0882),
}
ROW1 = ["alif", "ba", "ta", "tha", "jim"]
# puntjes per letter: middelpunt in px van de bladzijde (gemeten uit de afbeelding, zie meet-puntjes in README)
DOTS = {
    "ba": [(582.0, 407.5)],
    "ta": [(432.0, 377.5), (439.0, 377.5)],
    "tha": [(291.0, 370.0), (289.0, 377.0), (296.0, 377.0)],
}
DOT_R = 5.2

# ---------------------------------------------------------------- hulpfuncties
def clamp(x, a=0.0, b=1.0): return max(a, min(b, x))
def ease(x): x = clamp(x); return x * x * (3 - 2 * x)
def seg(t, a, b): return ease((t - a) / (b - a)) if b > a else (1.0 if t >= a else 0.0)
def lerp(a, b, k): return a + (b - a) * k
def win(t, a, b, f=0.35):                      # fade-in op a, fade-out op b
    return clamp(min((t - a) / f, (b - t) / f))
def font(sz, bold=True): return ImageFont.truetype(FONT_B if bold else FONT_R, sz)

PAGE_IMG = Image.open(PAGE).convert("RGB")
PAD = 1100
PADDED = Image.new("RGB", (PW + 2 * PAD, PH + 2 * PAD), BG)
PADDED.paste(PAGE_IMG, (PAD, PAD))

# camera: (midden x, midden y, schaal) in bladzijde-pixels
FULL = (PW / 2, PH / 2, VH / PH)
CAM_BA = (T["ba"][0] + T["ba"][2] / 2, T["ba"][1] + T["ba"][3] / 2, 2.1)
CAM_TRIO = ((T["tha"][0] + T["ba"][0] + T["ba"][2]) / 2, T["ba"][1] + T["ba"][3] / 2, 2.5)
def cam(t):
    k = [(0, FULL), (14.6, FULL), (15.6, CAM_BA), (18.3, CAM_BA), (19.3, CAM_TRIO), (28.5, CAM_TRIO), (29.7, FULL)]
    for (t0, c0), (t1, c1) in zip(k, k[1:]):
        if t0 <= t <= t1:
            e = ease((t - t0) / (t1 - t0)) if c0 != c1 else 0
            return tuple(lerp(a, b, e) for a, b in zip(c0, c1))
    return k[-1][1]

def to_screen(c, px, py):
    cx, cy, s = c
    return (VW / 2 + (px - cx) * s, VH / 2 + (py - cy) * s)

# ---------------------------------------------------------------- tijdlijn (seconden in de voice-over, zie bron/woordtijden.json)
T_TITEL_IN, T_TITEL_UIT = 0.25, 3.8
T_PAGINA = (3.8, 4.8)                                    # bladzijde verschijnt bij "Vandaag leren we het Arabische alfabet"
T_28 = (8.7, 9.7)                                        # "achtentwintig letters"
T_PIJL = (13.0, 14.5)                                   # "van rechts naar links"
T_RUST = (10.6, 14.6)
T_NAAM, T_VORM, T_UITSPRAAK = (16.1, 16.95), (17.0, 17.45), (17.45, 18.2)   # "naam, vorm en uitspraak"
T_BAA, T_TAA, T_THAA = (19.6, 20.65), (20.85, 21.7), (21.9, 22.85)     # "de baa, de taa en de thaa"
T_BAA2, T_TAA2, T_THAA2 = T_BAA, T_TAA, T_THAA      # de letternamen in het Arabisch
T_PUNT = (23.1, 28.5)                                  # "puntjes"
T_DOT_BA, T_DOT_TA, T_DOT_THA = (25.75, 26.75), (26.75, 27.55), (27.55, 28.5)
T_SLOT = 29.6                                            # "Luister, herhaal en oefen!"

# ---------------------------------------------------------------- overlay op de bladzijde (2x gesuperampled)
SS = 2
def overlay(t, c):
    ov = Image.new("RGBA", (VW * SS, VH * SS), (0, 0, 0, 0))
    d = ImageDraw.Draw(ov)
    def P(px, py):
        x, y = to_screen(c, px, py); return (x * SS, y * SS)
    s = c[2] * SS

    # --- pijl rechts -> links boven de eerste rij, tegels lichten op terwijl de pijl passeert
    if T_PIJL[0] - 0.3 <= t <= T_PIJL[1] + 1.4:
        p = seg(t, T_PIJL[0], T_PIJL[1])
        a_all = win(t, T_PIJL[0] - 0.3, T_PIJL[1] + 1.4, 0.4)
        x_start, x_end = PW * 0.90, PW * 0.10
        tip = lerp(x_start, x_end, p)
        y = PH * 0.236
        col = (*GOLD, int(255 * a_all))
        d.line([P(x_start, y), P(tip, y)], fill=(*GOLD, int(120 * a_all)), width=int(7 * SS))
        d.line([P(x_start, y), P(tip, y)], fill=col, width=int(4 * SS))
        hx = 26; hy = 17
        d.polygon([P(tip - 6, y), P(tip + hx, y - hy), P(tip + hx - 8, y), P(tip + hx, y + hy)], fill=col)
        for n in ROW1:
            tx, ty, tw, th = T[n]
            mid = tx + tw / 2
            tpass = T_PIJL[0] + (1 - (mid - x_end) / (x_start - x_end)) * (T_PIJL[1] - T_PIJL[0])
            if t >= tpass:
                g = clamp(1 - (t - tpass) / 1.1) * a_all
                x0, y0 = P(tx - 4, ty - 4); x1, y1 = P(tx + tw + 4, ty + th + 4)
                d.rounded_rectangle([x0, y0, x1, y1], radius=14 * SS, outline=(*GOLD, int(255 * g)), width=int(5 * SS), fill=(*GOLD_L, int(90 * g)))

    # --- naam / vorm / uitspraak van de baa
    bx, by, bw, bh = T["ba"]
    def ring(rect, a, label=None):
        x0, y0 = P(bx + rect[0], by + rect[1]); x1, y1 = P(bx + rect[2], by + rect[3])
        pulse = 0.75 + 0.25 * math.sin(t * 9)
        d.rounded_rectangle([x0, y0, x1, y1], radius=10 * SS, outline=(*GOLD, int(255 * a * pulse)), width=int(5 * SS), fill=(*GOLD_L, int(70 * a)))
    if T_NAAM[0] - 0.3 <= t <= T_UITSPRAAK[1] + 0.3:
        ring((6, 6, 38, 34), win(t, *T_NAAM, 0.2) if t < T_NAAM[1] + 0.4 else 0)
        ring((22, 38, 88, 86), win(t, T_VORM[0], T_VORM[1] + 0.4, 0.2) if t > T_VORM[0] - 0.2 and t < T_VORM[1] + 0.4 else 0)
        a = win(t, T_UITSPRAAK[0], T_UITSPRAAK[1] + 0.3, 0.2)
        if a > 0:   # luidsprekergolven rechts van de tegel
            cxp, cyp = P(bx + bw + 14, by + bh / 2)
            for i, r in enumerate((16, 30, 44)):
                k = clamp(0.5 + 0.5 * math.sin(t * 8 - i * 1.2))
                bb = [cxp - r * SS, cyp - r * SS, cxp + r * SS, cyp + r * SS]
                d.arc(bb, -50, 50, fill=(*GOLD, int(255 * a * k)), width=int(5 * SS))

    # --- letters oplichten/vergroten: baa, taa, thaa (daarna alle drie + puntjes)
    def pop_state(n):
        acts = {"ba": [T_BAA, T_BAA2], "ta": [T_TAA, T_TAA2], "tha": [T_THAA, T_THAA2]}[n]
        a = 0.0
        for (t0, t1) in acts: a = max(a, min(seg(t, t0 - 0.05, t0 + 0.2), 1 - seg(t, t1 - 0.1, t1 + 0.15)))
        if T_PUNT[0] <= t <= T_PUNT[1] + 0.15:
            a = max(a, seg(t, T_PUNT[0], T_PUNT[0] + 0.5) * (1 - seg(t, T_PUNT[1] - 0.1, T_PUNT[1] + 0.15)))
        return a
    if 18.5 <= t <= T_PUNT[1] + 0.3:
        trio = ["tha", "ta", "ba"]
        SMAX = lerp(1.28, 1.08, seg(t, T_PUNT[0] - 0.1, T_PUNT[0] + 0.3))
        pops = {n: pop_state(n) for n in trio}
        any_active = max(pops.values())
        # niet-actieve tegels licht dimmen
        for n in trio:
            tx, ty, tw, th = T[n]
            x0, y0 = P(tx - 3, ty - 3); x1, y1 = P(tx + tw + 3, ty + th + 3)
            dim = win(t, 19.0, T_PUNT[1] + 0.2, 0.4) * (1 - pops[n]) * (0.62 if any_active > 0.05 and t < T_PUNT[0] else 0)
            if dim > 0: d.rectangle([x0, y0, x1, y1], fill=(*BG, int(255 * dim)))
        for n in trio:
            a = pops[n]
            if a <= 0.01: continue
            tx, ty, tw, th = T[n]
            m = 6
            sc = s * lerp(1.0, SMAX, a)
            crop = PAGE_IMG.crop((int(tx - m), int(ty - m), int(tx + tw + m), int(ty + th + m)))
            wpx, hpx = int(crop.width * sc), int(crop.height * sc)
            crop = crop.resize((wpx, hpx), Image.LANCZOS).convert("RGBA")
            cx_, cy_ = P(tx + tw / 2, ty + th / 2)
            # schaduw
            sh = Image.new("RGBA", (wpx + 120, hpx + 120), (0, 0, 0, 0))
            ImageDraw.Draw(sh).rounded_rectangle([60, 70, 60 + wpx, 70 + hpx], radius=int(16 * SS), fill=(120, 90, 20, int(120 * a)))
            sh = sh.filter(ImageFilter.GaussianBlur(20))
            ov.alpha_composite(sh, (int(cx_ - wpx / 2 - 60), int(cy_ - hpx / 2 - 60)))
            ov.alpha_composite(crop, (int(cx_ - wpx / 2), int(cy_ - hpx / 2)))
            d2 = ImageDraw.Draw(ov)
            d2.rounded_rectangle([cx_ - wpx / 2, cy_ - hpx / 2, cx_ + wpx / 2, cy_ + hpx / 2], radius=int(14 * SS), outline=(*GOLD, int(255 * a)), width=int(5 * SS))
            d = d2
        # puntjes oplichten
        for n, (t0, t1) in (("ba", T_DOT_BA), ("ta", T_DOT_TA), ("tha", T_DOT_THA)):
            a = win(t, t0, t1 + (0.25 if n == "tha" else 0.0), 0.2) if T_DOT_BA[0] - 0.2 <= t else 0
            if a <= 0: continue
            tx, ty, tw, th = T[n]
            ccx, ccy = tx + tw / 2, ty + th / 2
            pop = pop_state(n)
            sc = lerp(1.0, SMAX, pop)
            for (dx, dy) in DOTS[n]:
                px = ccx + (dx - ccx) * sc; py = ccy + (dy - ccy) * sc
                x, y = P(px, py)
                pulse = 0.8 + 0.2 * math.sin(t * 10)
                r = DOT_R * s * sc
                for rr, al in ((r * 3.2, 55), (r * 2.3, 90), (r * 1.6, 170)):
                    d.ellipse([x - rr, y - rr, x + rr, y + rr], outline=None, fill=(255, 150, 20, int(al * a * pulse)))
                d.ellipse([x - r * 1.25, y - r * 1.25, x + r * 1.25, y + r * 1.25], outline=(*GOLD_D, int(255 * a)), width=int(3.5 * SS))
    return ov.resize((VW, VH), Image.LANCZOS)

# ---------------------------------------------------------------- linkerpaneel (tekst)
def text_c(d, xy, txt, f, fill, anchor="mm"):
    if len(fill) == 4 and fill[3] <= 1: return
    d.text(xy, txt, font=f, fill=fill, anchor=anchor)

def panel(img, t):
    d = ImageDraw.Draw(img, "RGBA")
    CX = 410
    # kop (vanaf de pagina verschijnt)
    h = seg(t, 3.8, 4.7)
    if h > 0:
        a = int(255 * h)
        yoff = (1 - h) * 24
        text_c(d, (CX, 168 + yoff), "LES 1", font(78), (*GOLD_D, a))
        d.rounded_rectangle([CX - 90, 224 + yoff, CX + 90, 230 + yoff], radius=3, fill=(*GOLD, a))
        text_c(d, (CX, 290 + yoff), "Het Arabische", font(60), (*INK, a))
        text_c(d, (CX, 358 + yoff), "alfabet", font(60), (*INK, a))
    # blokken
    def block(a_, b_, fn, f=0.4):
        al = win(t, a_, b_, f)
        if al > 0: fn(al)
    # 28 letters
    def b28(al):
        n = int(round(28 * seg(t, *T_28)))
        text_c(d, (CX, 600), str(n), font(210), (*GOLD, int(255 * al)))
        text_c(d, (CX, 740), "letters", font(70), (*INK, int(255 * al)))
    block(8.6, 10.6, b28)
    # rechts naar links
    def brl(al):
        a = int(255 * al)
        text_c(d, (CX, 560), "Arabisch lezen we", font(46, False), (*INK, a))
        text_c(d, (CX, 640), "van rechts", font(66), (*GOLD_D, a))
        text_c(d, (CX, 720), "naar links", font(66), (*GOLD_D, a))
        # pijl naar links
        x1, x0, y = CX + 120, CX - 120, 810
        k = 0.5 + 0.5 * math.sin(t * 4)
        d.line([(x1, y), (x0 + 10, y)], fill=(*GOLD, a), width=8)
        d.polygon([(x0 - 14, y), (x0 + 22, y - 22), (x0 + 22, y + 22)], fill=(*GOLD, a))
    block(*T_RUST, brl)
    # naam / vorm / uitspraak
    def chips(items, active):
        y = 520
        for i, (name, (t0, t1)) in enumerate(items):
            on = clamp(seg(t, t0 - 0.05, t0 + 0.2) * (1 - seg(t, t1 + 0.1, t1 + 0.3)))
            appeared = t >= t0 - 0.05
            if not appeared: continue
            cy = y + i * 120
            hi = on
            fillc = (*GOLD, int(255 * clamp(win(t, items[0][1][0] - 0.1, active, 0.4)) * (0.15 + 0.85 * hi)))
            outc = (*GOLD, int(255 * win(t, items[0][1][0] - 0.1, active, 0.4)))
            tc = tuple(int(lerp(c1, c2, hi)) for c1, c2 in zip(GOLD_D, (255, 255, 255)))
            al = win(t, items[0][1][0] - 0.1, active, 0.4)
            d.rounded_rectangle([CX - 250, cy - 44, CX + 250, cy + 44], radius=44, outline=outc, width=5, fill=fillc if hi > 0.02 else (255, 251, 240, 0))
            text_c(d, (CX, cy), name, font(52), (*tc, int(255 * al)))
    chips([("Naam", T_NAAM), ("Vorm", T_VORM), ("Uitspraak", T_UITSPRAAK)], 18.35)
    # baa taa thaa
    def bnames(al):
        a = int(255 * al)
        text_c(d, (CX, 480), "Let goed op:", font(44, False), (*INK, a))
        for i, (nm, w1, w2) in enumerate((("baa", T_BAA, T_BAA2), ("taa", T_TAA, T_TAA2), ("thaa", T_THAA, T_THAA2))):
            on = max(seg(t, w1[0] - .05, w1[0] + .2) * (1 - seg(t, w1[1] + .05, w1[1] + .3)), seg(t, w2[0] - .05, w2[0] + .2) * (1 - seg(t, w2[1] + .05, w2[1] + .3)))
            cy = 600 + i * 120
            d.rounded_rectangle([CX - 180, cy - 44, CX + 180, cy + 44], radius=44, outline=(*GOLD, a), width=5, fill=(*GOLD, int(255 * al * (0.1 + 0.9 * on))))
            tc = tuple(int(lerp(c1, c2, on)) for c1, c2 in zip(GOLD_D, (255, 255, 255)))
            text_c(d, (CX, cy), nm, font(56), (*tc, a))
    block(18.35, 23.1, bnames, 0.45)
    # puntjes
    def bpunt(al):
        a = int(255 * al)
        text_c(d, (CX, 470), "Kijk naar de puntjes", font(46), (*INK, a))
        rows = (("baa", "1 puntje onder", T_DOT_BA), ("taa", "2 puntjes boven", T_DOT_TA), ("thaa", "3 puntjes boven", T_DOT_THA))
        for i, (nm, txt, (t0, t1)) in enumerate(rows):
            on = seg(t, t0 - .05, t0 + .2) * (1 - seg(t, t1 + .05, t1 + .3)) if t < T_PUNT[1] else 0
            cy = 600 + i * 120
            d.rounded_rectangle([CX - 300, cy - 48, CX + 300, cy + 48], radius=48, outline=(*GOLD, a), width=5, fill=(*GOLD, int(255 * al * (0.08 + 0.92 * on))))
            tc = tuple(int(lerp(c1, c2, on)) for c1, c2 in zip(GOLD_D, (255, 255, 255)))
            text_c(d, (CX - 215, cy), nm, font(44), (*tc, a), "lm")
            text_c(d, (CX + 285, cy), txt, font(38, False), (*tc, a), "rm")
    block(23.1, 29.2, bpunt, 0.5)
    # slot
    f = seg(t, T_SLOT, T_SLOT + 0.7)
    if f > 0:
        a = int(255 * f)
        yoff = (1 - f) * 18
        text_c(d, (CX, 600 + yoff), "Luister,", font(84), (*GOLD_D, a))
        text_c(d, (CX, 704 + yoff), "herhaal", font(84), (*GOLD_D, a))
        text_c(d, (CX, 808 + yoff), "en oefen!", font(84), (*GOLD_D, a))
    # merk
    if t > 3.8:
        text_c(d, (CX, 1000), "Alif Ba Korani", font(34, False), (*GOLD_D, int(200 * seg(t, 3.8, 4.8))))

def titel(img, t):
    a = win(t, T_TITEL_IN, T_TITEL_UIT, 0.9)
    if a <= 0: return
    d = ImageDraw.Draw(img, "RGBA")
    y = 520 - (1 - ease(clamp((t - T_TITEL_IN) / 1.2))) * -14
    text_c(d, (W // 2, 470), "Les 1 – Het Arabische alfabet", font(96), (*GOLD_D, int(255 * a)))
    d.rounded_rectangle([W // 2 - 140, 545, W // 2 + 140, 553], radius=4, fill=(*GOLD, int(255 * a * seg(t, 0.7, 1.5))))
    text_c(d, (W // 2, 640), "Alif Ba Korani", font(46, False), (*INK, int(190 * a * seg(t, 1.0, 1.8))))

def balken(img):
    d = ImageDraw.Draw(img)
    for i in range(14):
        k = i / 13
        col = tuple(int(lerp(a, b, k)) for a, b in zip(GOLD, GOLD_L))
        d.line([(0, i), (W, i)], fill=col)
        d.line([(0, H - 1 - i), (W, H - 1 - i)], fill=col)

def frame(t):
    img = Image.new("RGB", (W, H), BG)
    pa = seg(t, *T_PAGINA)
    if pa > 0:
        c = cam(t)
        cx, cy, s = c
        l, tp = cx - VW / (2 * s) + PAD, cy - VH / (2 * s) + PAD
        view = PADDED.resize((VW, VH), Image.LANCZOS, box=(l, tp, l + VW / s, tp + VH / s)).convert("RGBA")
        view.alpha_composite(overlay(t, c))
        # zachte rand rond het kijkvenster zodat de bladzijde in beeld "zweeft"
        if pa < 1: view = Image.blend(Image.new("RGBA", view.size, BG + (255,)), view, pa)
        img.paste(view.convert("RGB"), (VX, VY))
    panel(img, t)
    titel(img, t)
    balken(img)
    return img

def main():
    dur = float(subprocess.check_output(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", AUDIO]).decode().strip())
    total = dur + STAART
    if "--stil" in sys.argv:
        t = float(sys.argv[sys.argv.index("--stil") + 1])
        frame(t).save(os.path.join(UIT, f"stil_{t:05.2f}.png")); return
    n = int(round(total * FPS))
    out = os.path.join(UIT, "les-01-het-arabische-alfabet.mp4")
    cmd = ["ffmpeg", "-y", "-hide_banner", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
           "-i", AUDIO, "-af", f"apad=pad_dur={STAART + 0.5}", "-c:v", "libx264", "-preset", "slow", "-crf", "15", "-pix_fmt", "yuv420p",
           "-profile:v", "high", "-movflags", "+faststart", "-c:a", "aac", "-b:a", "192k", "-t", f"{total:.3f}", out]
    p = subprocess.Popen(cmd, stdin=subprocess.PIPE)
    for i in range(n):
        p.stdin.write(frame(i / FPS).tobytes())
        if i % 120 == 0: print(f"{i}/{n}", flush=True)
    p.stdin.close(); p.wait()
    print("klaar", out, f"{total:.2f}s")

if __name__ == "__main__":
    main()
