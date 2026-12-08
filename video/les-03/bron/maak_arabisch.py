# Rendert de Arabische tekst (echte tekst, Amiri, RTL, met klinkertekens) via Edge headless naar transparante PNG-lagen.
# Per item twee lagen: 'vol' (zwart, besproken letter goud) en 'goud' (alleen de besproken letter, rest transparant;
# nodig voor de verbindingspunten). Letters blijven verbonden omdat alleen de kleur per <span> verschilt.
import os, subprocess, json, sys
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__)); AR = os.path.join(HERE, "arabisch"); os.makedirs(os.path.join(AR, "png"), exist_ok=True)
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
ZWJ = "\u200D"
# (id, html met <b>besproken letter</b>, lettergrootte px)
ITEMS = {
 # woorden: besproken letter tussen <b>..</b> (inclusief zijn klinkerteken)
 "w_jabal": ("ج<b>بَ</b>لٌ".replace("ج", "جَ", 1), 600),
 "w_kataba": ("كَ<b>تَ</b>بَ", 600),
 "w_laiba": ("لَ<b>عِ</b>بَ", 600),
 "w_nahar": ("نَ<b>هَ</b>رٌ", 600),
}
for k, (iso, ini, mid, name) in {"ba": ("ب", "بـ", "ـبـ", ""), "ta": ("ت", "تـ", "ـتـ", ""), "ayn": ("ع", "عـ", "ـعـ", ""), "ha": ("ه", "هـ", "ـهـ", "")}.items():
    L = iso
    ITEMS[f"l_{k}_los"] = (f"<b>{L}</b>", 300)
    ITEMS[f"l_{k}_begin"] = (f"<b>{L}{ZWJ}</b>", 300)
    ITEMS[f"l_{k}_mid"] = (f"<b>{ZWJ}{L}{ZWJ}</b>", 300)
def page(body, size, gold_only):
    css = f"""@font-face{{font-family:A;src:url(amiri-arabic-700.woff2);font-weight:700}}
body{{margin:0;background:transparent;font-family:A;font-weight:700;font-size:{size}px;direction:rtl;line-height:1.6;padding:60px 120px;white-space:nowrap;color:{'rgba(0,0,0,0)' if gold_only else '#1c1a16'}}}
b{{font-weight:700;color:#c99618}}"""
    return f"<!doctype html><meta charset=utf-8><style>{css}</style><body><span>{body}</span>"
def shot(html, out):
    h = os.path.join(AR, "_t.html"); open(h, "w", encoding="utf-8").write(html)
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--allow-file-access-from-files", "--hide-scrollbars", "--default-background-color=00000000",
                    f"--screenshot={out}", "--window-size=1900,1500", "file:///" + h.replace("\\", "/")], capture_output=True)
meta = json.load(open(os.path.join(AR,'meta.json'))) if os.path.exists(os.path.join(AR,'meta.json')) else {}
ONLY = sys.argv[1:]
for key, (body, size) in ITEMS.items():
    if ONLY and not any(key.startswith(o) for o in ONLY): continue
    vol, goud = os.path.join(AR, "png", key + "_vol.png"), os.path.join(AR, "png", key + "_goud.png")
    shot(page(body, size, False), vol); shot(page(body, size, True), goud)
    a, g = Image.open(vol).convert("RGBA"), Image.open(goud).convert("RGBA")
    # gouden letter in het 'goud'-beeld moet goud zijn: b{} is goud; rest transparant
    box = a.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    gb = g.getchannel("A").point(lambda v: 255 if v > 8 else 0).getbbox()
    a.crop(box).save(vol); g.crop(box).save(goud)
    meta[key] = {"w": box[2] - box[0], "h": box[3] - box[1], "gold": [gb[0] - box[0], gb[1] - box[1], gb[2] - box[0], gb[3] - box[1]]}
    print(key, meta[key], flush=True)
json.dump(meta, open(os.path.join(AR, "meta.json"), "w"), indent=1)
