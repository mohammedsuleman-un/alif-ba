# Arabische tekst -> transparante PNG's, gerenderd door Edge (echte Arabische shaping + Amiri, het lettertype van de app).
# Er wordt geen Arabisch getypt in Pillow of door AI gegenereerd: alles is echte Unicode-tekst; per letterdeel een eigen kleurlaag
# met identieke layout, zodat de letters verbonden blijven als een deel gemarkeerd wordt.
import os, subprocess, html
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "glyphs"); os.makedirs(OUT, exist_ok=True)
FONT = "file:///" + os.path.abspath(os.path.join(HERE, "fonts", "amiri-arabic-700.woff2")).replace("\\", "/")
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
INK, GOLD, RED = "#2b261e", "#c99618", "#c8323c"
TR = "rgba(0,0,0,0)"
T = "\u0640"  # tatweel
F, D, K, TW = "\u064e", "\u064f", "\u0650", "\u064c"   # fatha, damma, kasra, tanwien-damma
BA, MIEM, NOEN, KAF, TA, QAF, LAM, HAA, SIEN, ALIF, DAAL, DHAAL, RAA, ZAY, WAAW = (
    "\u0628", "\u0645", "\u0646", "\u0643", "\u062a", "\u0642", "\u0644", "\u062d", "\u0633", "\u0627", "\u062f", "\u0630", "\u0631", "\u0632", "\u0648")

SIX = {"alif": ALIF, "daal": DAAL, "dhaal": DHAAL, "raa": RAA, "zay": ZAY, "waaw": WAAW}
# woorden in drie delen: (voorste deel, de letter vóór de laatste, de laatste letter)
WASLA, SUKUN = "ٱ", "ْ"
JIM, ZAAL = "ج", "ذ"
YAA, ZAI = "ي", "ز"
WORDS = {
    # (voorste deel, letter vóór de laatste, laatste letter) - woorden met ORIGINELE boekopname (tegels op bladzijden 33/36/37 van het boek)
    "dhanb":   (WASLA + LAM + ZAAL + "ّ" + F, NOEN + SUKUN, BA + K),                      # ٱلذَّنْبِ  (ـب verbonden)      audio Page33-13
    "iqtarib": (WASLA + QAF + SUKUN + TA + F, RAA + K, BA + SUKUN),                           # ٱقْتَرِبْ  (ب los na ر)        audio Page29-05
    "najm":    (WASLA + LAM + NOEN + "ّ" + F, JIM + SUKUN, MIEM + K),                   # ٱلنَّجْمِ  (ـم verbonden)      audio Page33-15
    "yawm":    (WASLA + LAM + SUKUN + YAA + F, WAAW + SUKUN, MIEM + F),                       # ٱلْيَوْمَ  (م los na و)        audio Page32-23
    "zaytun":  (WASLA + LAM + ZAI + "ّ" + F + YAA + SUKUN + TA + D, WAAW, NOEN + K),     # ٱلزَّيْتُونِ (ن los na و)    audio Page33-23
    "hasanun": (HAA + F, SIEN + F, NOEN + TW),                                                 # حَسَنٌ  (ـن verbonden, ter vergelijking; zonder audio)
}
FORMS = {"ba": (BA, T + BA), "miem": (MIEM, T + MIEM), "noen": (NOEN, T + NOEN)}

def page(body, w, h):
    return f"""<!doctype html><html><head><meta charset=utf-8><style>
@font-face{{font-family:A;src:url({FONT})}}
html,body{{margin:0;background:transparent}}
#c{{width:{w}px;height:{h}px;display:flex;align-items:center;justify-content:center;font-family:A;direction:rtl;white-space:nowrap}}
</style></head><body><div id=c><div>{body}</div></div></body></html>"""

def shot(name, body, w, h):
    f = os.path.join(OUT, name + ".html"); png = os.path.join(OUT, name + ".png")
    open(f, "w", encoding="utf8").write(page(body, w, h))
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", f"--screenshot={png}", f"--window-size={w},{h}", "--default-background-color=00000000",
                    "--hide-scrollbars", "--force-device-scale-factor=1", "--virtual-time-budget=2000", "file:///" + f.replace("\\", "/")],
                   check=True, capture_output=True)

def span(txt, col, size): return f'<span style="color:{col};font-size:{size}px;line-height:1.5">{html.escape(txt)}</span>'

if __name__ == "__main__":
    for k, ch in SIX.items():
        shot(f"six_{k}", span(ch, INK, 230), 420, 420)
        shot(f"six_{k}_goud", span(ch, GOLD, 230), 420, 420)
    for k, (a, b) in FORMS.items():
        shot(f"vorm_{k}_los", span(a, INK, 230), 420, 420)
        shot(f"vorm_{k}_eind", span(b, INK, 230), 420, 420)
        shot(f"vorm_{k}_eind_goud", span(b, GOLD, 230), 420, 420)
    for k, parts in WORDS.items():
        shot(f"w_{k}_all", "".join(span(p, INK, 300) for p in parts), 1100, 640)
        for i in range(3):
            for cn, col in (("goud", GOLD), ("rood", RED)):
                shot(f"w_{k}_{i}_{cn}", "".join(span(p, col if j == i else TR, 300) for j, p in enumerate(parts)), 1100, 640)
    # demo: ب + د verbonden, daarna ن los (de dal verbindt niet met de volgende letter)
    parts = (BA, DAAL, NOEN)
    for cn, col in (("goud", GOLD), ("rood", RED)):
        for i in range(3):
            shot(f"demo_{i}_{cn}", "".join(span(p, col if j == i else TR, 360) for j, p in enumerate(parts)), 1000, 640)
    shot("demo_all", "".join(span(p, INK, 360) for p in parts), 1000, 640)
    print("ok")
