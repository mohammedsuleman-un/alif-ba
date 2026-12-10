# Zet fathah en dammah (de tekens BOVEN de letter) dicht op de letter, zoals in les 6. Werkt op de PNG's in glyphs/; opnieuw draaien kan geen kwaad.
import os, numpy as np
from PIL import Image
G = os.path.join(os.path.dirname(os.path.abspath(__file__)), "glyphs")
GAP = 0.045      # gewenste ruimte als deel van de lettergrootte
def lees(n): return np.array(Image.open(os.path.join(G, n + ".png")).convert("RGBA"))
def bewaar(n, a): Image.fromarray(a).save(os.path.join(G, n + ".png"))
def verlaag(mark, bases, size, marge=0.0):    # marge: kijk ook naast het teken (bv. de stip van ض)
    a = lees(mark); M = a[..., 3] > 40
    B = np.zeros_like(M)
    for b in bases: B |= lees(b)[..., 3] > 40
    ys, xs = np.nonzero(M); x0, x1, top, bot = xs.min(), xs.max(), ys.min(), ys.max()
    onder = np.nonzero(B[top:, max(0, x0 - int(marge * size)):x1 + 1 + int(marge * size)].any(axis=1))[0]
    if not len(onder): return
    dy = int(top + onder[0] - bot - size * GAP)
    if dy <= 0: return
    n = np.zeros_like(a); n[..., :3] = a[0, 0, :3]; n[dy:] = a[:-dy]; bewaar(mark, n); print(mark, "omlaag", dy)
for k in ("ba", "ta", "dja"):
    for m in "FD": verlaag(f"{k}_{m}", [f"{k}_ink"], 470)
verlaag("bu_mark", ["bu_ink"], 470); verlaag("buu_mark", ["buu_ink"], 470)
# per woord: welke lettergrepen hebben een teken boven de letter (F/D); K (kasrah) blijft staan
WOORD = {"kutiba": "DKF", "khuliqa": "DKF", "duriba": "DKF", "jumi3a": "DKF", "kabura": "FDF", "yahabu": "FFD"}
for k, v in WOORD.items():
    for i, m in enumerate(v):
        if m != "K":
            marge = 0.25 if (k, i) == ("duriba", 0) else 0.0
            verlaag(f"w_{k}_M{i}", [f"w_{k}_L{j}ink" for j in range(3)], 440, marge)
            verlaag(f"s_{k}_{i}mark", [f"s_{k}_{i}ink"], 420, marge)
    delen = [lees(f"w_{k}_M{i}") for i in range(3)]
    tot = delen[0].copy(); tot[..., 3] = np.maximum.reduce([d[..., 3] for d in delen]); bewaar(f"w_{k}_marks", tot)
