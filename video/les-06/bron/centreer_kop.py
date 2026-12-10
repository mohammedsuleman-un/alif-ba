# Centreert de vier tekstregels in de kop van bladzijde 10 (alleen verplaatsen, niets opnieuw getypt).
# pagina-10-origineel.jpg -> pagina-10.jpg. Het Nederlandse watermerk gaat naar linksboven (anders botst het met regel 4).
import numpy as np, os
from scipy import ndimage as nd
from PIL import Image
HERE = os.path.dirname(os.path.abspath(__file__))
src = np.array(Image.open(os.path.join(HERE, "pagina-10-origineel.jpg")).convert("RGB")).astype(int)
out = src.copy(); W = src.shape[1]
def inkt(a):
    r, g, b = a[..., 0], a[..., 1], a[..., 2]; sat = a.max(-1) - a.min(-1)
    grijs = (sat < 40) & (a.min(-1) < 248)                       # zwarte tekst en grijs watermerk
    rood = (r > 150) & (r - g > 40) & (abs(g - b) < 45)          # rode fathah (oranje rand heeft g >> b)
    kern = (grijs & (a.min(-1) < 165)) | (rood & (g < 150))
    return (grijs | rood) & nd.binary_dilation(kern, iterations=2)
def merk_inkt(a):
    return ((a.max(-1) - a.min(-1)) < 25) & (a.min(-1) < 242)
def knip(x0, y0, x1, y1, licht=False):
    a = src[y0:y1, x0:x1]; m = merk_inkt(a) if licht else inkt(a)
    ys, xs = np.nonzero(m); return (x0 + xs, y0 + ys, a[ys, xs]), (x0 + xs.min(), y0 + ys.min(), x0 + xs.max(), y0 + ys.max())
regels = [(212, 55, 505, 104), (540, 104, 827, 150), (370, 156, 792, 194), (487, 196, 772, 229)]
merk = (98, 209, 456, 229)
delen = [knip(*r) for r in regels]; wm = knip(*merk, licht=True)
weg = np.zeros(src.shape[:2], bool)
for (xs, ys, _), _ in delen + [wm]: weg[ys, xs] = True
sat = src.max(-1) - src.min(-1)
weg = nd.binary_dilation(weg, iterations=2) & (sat < 60) | weg   # ook de lichte randjes, de oranje rand blijft
out[weg] = 255
out[50:207, 100:772] = 255                                        # binnenvlak van het kader is wit
out[209:229, 98:772] = 255
rest = np.zeros_like(weg); rest[100:196, 772:828] = True
r_, g_, b_ = src[..., 0], src[..., 1], src[..., 2]
out[rest & ((sat < 60) | ((r_ - g_ > 40) & (abs(g_ - b_) < 45)))] = 255
def plak(deel, dx, dy=0):
    (xs, ys, col), _ = deel; out[ys + dy, xs + dx] = col
for d in delen:
    bb = d[1]; plak(d, int(round(W / 2 - (bb[0] + bb[2]) / 2)))
bb = wm[1]; plak(wm, 110 - bb[0], 30 - bb[1])
Image.fromarray(out.astype(np.uint8)).save(os.path.join(HERE, "pagina-10.jpg"), quality=95)
print("ok", [d[1] for d in delen])
