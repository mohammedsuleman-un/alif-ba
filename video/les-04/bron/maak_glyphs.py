# Arabische tekst -> transparante PNG's, gerenderd door Edge (echte Arabische shaping + Amiri, het lettertype van de app).
# Geen letters getypt in beeld: alles is echte Unicode-tekst; kleur per letterdeel zodat de verbinding behouden blijft.
import os, subprocess, sys, html
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "glyphs"); os.makedirs(OUT, exist_ok=True)
FONT = "file:///" + os.path.abspath(os.path.join(HERE, "../../../assets/fonts/amiri-arabic-700.woff2")).replace("\\", "/")
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
INK, GOLD = "#2b261e", "#c99618"
T = "\u0640"  # tatweel
# (naam, losse, begin, midden, eind)
LETTERS = {"ba": ("ب", "بـ", "ـبـ", "ـب"), "miem": ("م", "مـ", "ـمـ", "ـم"),
           "ayn": ("ع", "عـ", "ـعـ", "ـع"), "haa": ("ه", "هـ", "ـهـ", "ـه")}
# gekozen voorbeeldwoorden (originele boekopname): kutubun, al-qalamu, wastami', Allahu. (voorste deel, laatste letter + klinkertekens)  -> voorste deel zonder laatste letter, zodat het woord ongebroken verbindt
WORDS = {"ba": ("كُتُ", "بٌ"), "miem": ("ٱلْقَلَ", "مُ"),
         "ayn": ("وَٱسْتَمِ", "عْ"), "haa": ("ٱللَّٰ", "هُ")}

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

for k, forms in LETTERS.items():
    for i, nm in enumerate(("los", "begin", "mid", "eind")):
        shot(f"{k}_{nm}", span(forms[i], INK, 230), 420, 420)
    shot(f"{k}_eind_goud", span(forms[3], GOLD, 230), 420, 420)
for k, (pre, last) in WORDS.items():
    TR = "rgba(0,0,0,0)"
    # drie lagen met identieke layout: alles zwart / alleen voorste deel zichtbaar / alleen laatste letter (goud)
    shot(f"w_{k}_all", span(pre, INK, 300) + span(last, INK, 300), 1200, 760)
    shot(f"w_{k}_pre", span(pre, INK, 300) + span(last, TR, 300), 1200, 760)
    shot(f"w_{k}_last", span(pre, TR, 300) + span(last, GOLD, 300), 1200, 760)
print("ok")
