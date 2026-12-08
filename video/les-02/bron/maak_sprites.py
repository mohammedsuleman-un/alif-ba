# Maakt transparante PNG-sprites van echte Arabische tekst (Amiri, zoals in het boek) met headless Edge.
# Edge doet de vormgeving (verbinden, klinkertekens); er wordt geen Arabisch getekend of gegenereerd door AI.
import os, subprocess, sys, pathlib
HERE = pathlib.Path(__file__).resolve().parent
FONT = (HERE / "../../../assets/fonts/amiri-arabic-700.woff2").resolve()
EDGE = r"C:\Program Files (x86)\Microsoft\Edge\Application\msedge.exe"
GOLD, INK = "#C99618", "#1c1810"
T = "\u0640"  # tatweel: laat de beginvorm zien
def g(s): return f'<span class="g">{s}</span>'
SPR = {
  "iso_ba":   g("ب"),  "iso_ta": g("ت"),  "iso_ayn": g("ع"),
  "ini_ba":   g("ب"+T), "ini_ta": g("ت"+T), "ini_ayn": g("ع"+T),
  "w_ba": "W:بِذُنُوبِ:2", "w_ta": "W:تَابَ:2", "w_ayn": "W:عَالِمُ:2", "w_waw": "W:وَيَقُولُ:2",
  "gold_alif": g("ا"), "gold_dal": g("د"), "gold_ra": g("ر"), "gold_waw": g("و"),
  "ink_alif": "ا", "ink_dal": "د", "ink_ra": "ر", "ink_waw": "و",
}
SIZE = 430
for name, body in SPR.items():
    word = body.startswith("W:")
    if word:
        _, txt, n = body.split(":"); body = f'<span id="w">{txt}</span>'
    html = f'''<!doctype html><meta charset="utf-8"><style>
@font-face{{font-family:A;src:url("file:///{FONT.as_posix()}");font-weight:700}}
html,body{{margin:0;background:transparent}}
div{{width:1500px;height:900px;display:flex;align-items:center;justify-content:center;font:700 {SIZE}px/1 A;color:{INK};direction:rtl}}
.g{{color:{GOLD}}}#w{{display:inline-block;color:{INK};padding:170px 40px;line-height:1}}</style><div>{body}</div>'''+(f'''<script>document.fonts.ready.then(()=>{{const w=document.getElementById('w'),t=w.firstChild,r=document.createRange();r.setStart(t,0);r.setEnd(t,{n});const b=w.getBoundingClientRect(),c=r.getBoundingClientRect();const x=(c.left-b.left);w.style.color='transparent';w.style.backgroundImage='linear-gradient(to right,{INK} '+x+'px,{GOLD} '+x+'px)';w.style.webkitBackgroundClip='text';w.style.backgroundClip='text';}});</script>''' if word else '')
    h = HERE / "sprites" / f"{name}.html"; h.write_text(html, encoding="utf-8")
    out = HERE / "sprites" / f"{name}.png"
    subprocess.run([EDGE, "--headless=new", "--disable-gpu", "--hide-scrollbars", "--default-background-color=00000000", "--force-device-scale-factor=1",
                    "--window-size=1500,900", f"--screenshot={out}", h.as_uri()], check=True, capture_output=True, timeout=60)
    print(name, out.exists())
