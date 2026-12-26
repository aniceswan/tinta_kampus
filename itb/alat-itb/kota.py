#!/usr/bin/env python3
"""Kota Bandung di sekeliling kampus (jari-jari 2 km) untuk peta realistis.

    python3 alat-itb/kota.py KOTA.geojson CITRA.png [pratinjau.png]

KOTA.geojson  bangunan, jalan, air dan tanaman dari OpenGeoWorld (OpenStreetMap, ODbL)
CITRA.png     citra udara persegi berpusat di titik nol peta, setengah sisinya 2130 m; hanya dipakai untuk mengukur warna
              atap, letak tajuk pohon dan bagian yang hijau. Citranya sendiri tak pernah ikut disimpan.

Hasilnya public/nyata/kota.bin (kepala JSON, lalu larik-larik yang dijelaskan di src/kampus/nyata/kota.ts) dan
public/nyata/kota-tanah.avif (gambar tanah di sela rumah: jalan, kebun, sungai, teduh; ±2400 m, 4096 piksel).
"""
import json, math, re, sys, time
from pathlib import Path
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as nd
from shapely import STRtree, prepare
from shapely.geometry import LineString, Polygon, box
from shapely.ops import unary_union
from skimage.feature import peak_local_max

Image.MAX_IMAGE_PIXELS = None
t0 = time.time()
lap = lambda *a: print(*a, f"({time.time() - t0:.0f} s)", flush=True)
ROOT = Path(__file__).resolve().parent.parent
LAT0, LON0, R = -6.8912, 107.6104, 2130
KX, KY = 111320 * math.cos(math.radians(LAT0)), 110540
XY = lambda c: ((c[0] - LON0) * KX, (c[1] - LAT0) * KY)
D = json.loads(json.loads('"' + re.search(r'JSON\.parse\("(.*)"\)', (ROOT / "src/kampus/data/osm.ts").read_text(), re.S).group(1) + '"'))
F = json.load(open(sys.argv[1]))["features"]
KISI = box(-450, -510, 450, 750)          # the detailed ground of the campus map
KHUSUS = {int(n) for n in re.findall(r"^\s+(\d{6,}):", (ROOT / "src/kampus/nyata/gedung/index.ts").read_text(), re.M)}
sendiri = unary_union([Polygon(b["p"]).buffer(1.5) for b in D["buildings"] if b["id"] in KHUSUS] + [Polygon(D["campus"]).buffer(-1), box(-215, 370, 40, 660), box(170, -153.5, 178.6, -117), box(-45, -395, 60, -232), Polygon([(-176, -290), (-118, -258), (-52, -258), (-52, -396), (-150, -396), (-176, -340)]), Polygon([(48, -245), (135, -250), (152, -300), (135, -378), (48, -374)])])
prepare(sendiri)

# ------------------------------------------------------------------ buildings
# small outlines the satellite image does not show: trees and cars read as houses before Sabuga's western entrance and between the waterworks' basins
HANTU = [box(-318, 440, -170, 750), box(-95, -625, 120, -428)]
gedung, sifat = [], []
for f in F:
    p = f["properties"]
    if p.get("layer") != "building": continue
    g = Polygon([XY(c) for c in f["geometry"]["coordinates"][0]]).buffer(0)
    if g.geom_type != "Polygon": g = max(g.geoms, key=lambda q: q.area) if not g.is_empty else g
    if g.is_empty or g.area < 9: continue
    c = g.centroid
    if math.hypot(c.x, c.y) > 2060 or sendiri.intersects(c) or (KISI.intersects(g) and g.intersection(sendiri).area > 0.25 * g.area): continue
    if g.area < 260 and any(h.contains(c) for h in HANTU): continue
    g = g.simplify(0.35)
    if g.geom_type != "Polygon" or len(g.exterior.coords) < 4: continue
    gedung.append(Polygon(g.exterior).normalize() if g.exterior.is_ccw else Polygon(list(g.exterior.coords)[::-1])); sifat.append(p)
lap("gedung", len(gedung))

# the same house is sometimes mapped twice: keep the larger outline
pohonG = STRtree(gedung); luas = np.array([g.area for g in gedung]); buang = set()
a, b = pohonG.query(gedung, predicate="intersects")
for i, j in zip(a, b):
    if i < j and i not in buang and j not in buang and gedung[i].intersection(gedung[j]).area > 0.45 * min(luas[i], luas[j]): buang.add(int(i if luas[i] < luas[j] else j))
idx = [i for i in range(len(gedung)) if i not in buang]
gedung = [gedung[i] for i in idx]; sifat = [sifat[i] for i in idx]; luas = luas[idx]
lap("tanpa rangkap", len(gedung))

# ------------------------------------------------------------------ roof colours from the aerial image
im = cv2.cvtColor(cv2.imread(sys.argv[2]), cv2.COLOR_BGR2RGB); H, W = im.shape[:2]; k = W / (2 * R)
PX = lambda q: np.stack([(np.asarray(q)[:, 0] + R) * k, (R - np.asarray(q)[:, 1]) * k], 1)
label = np.zeros((H, W), np.int32)
for i, g in enumerate(gedung):
    e = g.buffer(-0.8)
    if e.is_empty: e = g
    for q in (e.geoms if e.geom_type == "MultiPolygon" else [e]): cv2.fillPoly(label, [np.round(PX(q.exterior.coords)).astype(np.int32)], i + 1)
kecil = im.astype(np.float32); lum = kecil.mean(-1); jml = kecil.sum(-1) + 1
exg = (2 * kecil[..., 1] - kecil[..., 0] - kecil[..., 2]) / jml
# leaves over a roof tint its edge: keep a pixel's distance from anything green, unless nothing would be left
daun_ = cv2.dilate((exg > 0.045).astype(np.uint8), np.ones((3, 3), np.uint8)) > 0
m = (label > 0) & (exg < 0.06); L = label[m]; n = len(gedung) + 1
bersih = np.bincount(label[m & ~daun_], minlength=n) >= np.maximum(5, 0.12 * np.bincount(label.ravel(), minlength=n))
m &= ~(daun_ & bersih[label])
# a roof is either of red tile or of something grey: average only the kind that covers more of it
merah_ = kecil[..., 0] > kecil[..., 2] * 1.24
nm, na = np.bincount(label[m & merah_], minlength=n), np.bincount(label[m & ~merah_], minlength=n)
m &= merah_ == (nm >= na)[label]; L = label[m]
hit = np.bincount(L, minlength=n) + 1e-6; rata = np.bincount(L, lum[m], minlength=n) / hit
m2 = m & (lum >= rata[label] * 0.97); L2 = label[m2]; h2 = np.bincount(L2, minlength=n) + 1e-6   # the sunlit half: shadows of the neighbours left out
warna = np.stack([np.bincount(L2, kecil[..., c][m2], minlength=n) / h2 for c in range(3)], 1)[1:]
semua = np.bincount(label.ravel(), minlength=n)[1:]
tertutup = hit[1:] < np.maximum(4, 0.2 * semua)                                                    # under a tree: borrow a neighbour's
pusat = np.array([[g.centroid.x, g.centroid.y] for g in gedung])
ada = np.flatnonzero(~tertutup); from scipy.spatial import cKDTree
_, dekat = cKDTree(pusat[ada]).query(pusat[tertutup]); warna[tertutup] = warna[ada[dekat]]
lap("warna atap", "tertutup tajuk", int(tertutup.sum()))

# ------------------------------------------------------------------ the dense quarters: roofs the map does not know yet
# where the image shows roofs and OSM shows nothing, small houses fill the gaps, turned like their mapped neighbours
JALAN = np.zeros((H, W), np.uint8)
for f in F:
    pr = f["properties"]
    if pr.get("layer") == "road" and pr["kind"] == "road":
        cv2.polylines(JALAN, [np.round(PX([XY(c) for c in f["geometry"]["coordinates"]])).astype(np.int32)], False, 1, max(2, int((pr["width_m"] + 0.6) * k)))
    elif pr.get("layer") == "water": cv2.fillPoly(JALAN, [np.round(PX([XY(c) for c in f["geometry"]["coordinates"][0]])).astype(np.int32)], 1)
cv2.fillPoly(JALAN, [np.round(PX(np.array(q.exterior.coords))).astype(np.int32) for q in (sendiri.geoms if hasattr(sendiri, "geoms") else [sendiri])], 1)
tapakG = np.zeros((H, W), np.uint8)
cv2.fillPoly(tapakG, [np.round(PX(g.exterior.coords)).astype(np.int32) for g in gedung], 1)
kosong = (cv2.dilate(tapakG, np.ones((3, 3), np.uint8)) == 0) & (JALAN == 0) & (cv2.blur(exg.astype(np.float32), (5, 5)) < 0.05) & (cv2.blur(lum.astype(np.float32), (5, 5)) > 46)
merahL = ((kecil[..., 0] > kecil[..., 2] * 1.28) & (kecil[..., 0] > 60) & (exg < 0.05)).astype(np.float32)
rapat = cv2.blur(merahL, (int(44 * k), int(44 * k)))                          # share of tiled roofs within 22 m
kosong &= rapat > 0.2
for x0, y0, x1, y1 in [(838, -700, 965, -110), (830, -1080, 960, -860), (760, -530, 842, -440), *[h.bounds for h in HANTU]]: kosong[int((R - y1) * k):int((R - y0) * k), int((x0 + R) * k):int((x1 + R) * k)] = False  # the monument's axis, Gasibu, a school yard; the woods by Sabuga and the waterworks
sudutG = np.array([(lambda c: math.atan2(c[1][1] - c[0][1], c[1][0] - c[0][0]))(list(g.minimum_rotated_rectangle.exterior.coords)) for g in gedung])
acak = np.random.default_rng(11); PETAK = 54.0; pilih = luas < 400; pohonK = cKDTree(pusat[pilih]); sudutK = sudutG[pilih]; baru = []
for cy in np.arange(-1700, 1700, PETAK):
    for cx in np.arange(-1700, 1700, PETAK):
        i0, j0 = int((R - cy - PETAK) * k), int((cx + R) * k); n_ = int(PETAK * k)
        if kosong[i0:i0 + n_, j0:j0 + n_].mean() < 0.06: continue
        q = pohonK.query([cx + PETAK / 2, cy + PETAK / 2], k=7)[1]; z = np.exp(4j * sudutK[q]).mean(); t = np.angle(z) / 4
        lb, dl = 6.2 + 1.6 * acak.random(), 7.4 + 1.8 * acak.random(); c, s_ = math.cos(t), math.sin(t)
        u, v = np.meshgrid(np.arange(-42, 42, lb), np.arange(-42, 42, dl)); u = u.ravel() + lb / 2 + (acak.random(u.size) - 0.5) * 0.7; v = v.ravel() + dl / 2 + (acak.random(v.size) - 0.5) * 0.9
        x_, y_ = cx + PETAK / 2 + u * c - v * s_, cy + PETAK / 2 + u * s_ + v * c
        dl_ = (x_ >= cx) & (x_ < cx + PETAK) & (y_ >= cy) & (y_ < cy + PETAK); x_, y_ = x_[dl_], y_[dl_]
        a_, b_ = lb / 2 * (0.9 + 0.09 * acak.random(len(x_))), dl / 2 * (0.88 + 0.11 * acak.random(len(x_)))
        G1, G2 = np.meshgrid(np.linspace(-0.82, 0.82, 5), np.linspace(-0.82, 0.82, 5)); G1, G2 = G1.ravel(), G2.ravel()
        sx = x_[:, None] + G1 * a_[:, None] * c - G2 * b_[:, None] * s_; sy = y_[:, None] + G1 * a_[:, None] * s_ + G2 * b_[:, None] * c
        I, J = np.clip(((R - sy) * k).astype(int), 0, H - 1), np.clip(((sx + R) * k).astype(int), 0, W - 1); isi_ = kosong[I, J]; baik = isi_.mean(1) >= 0.66
        for m_ in np.flatnonzero(baik):
            w_ = kecil[I[m_], J[m_]][isi_[m_]]; l_ = w_.mean(-1); A_, B_ = a_[m_], b_[m_]
            baru.append((Polygon([(x_[m_] + p_ * c - q_ * s_, y_[m_] + p_ * s_ + q_ * c) for p_, q_ in [(-A_, -B_), (A_, -B_), (A_, B_), (-A_, B_)]]), w_[l_ >= np.median(l_)].mean(0)))
gedung += [g for g, _ in baru]; sifat += [{"height_from": "estimated", "height_m": 5}] * len(baru); luas = np.array([g.area for g in gedung])
warna = np.concatenate([warna, np.array([w for _, w in baru])]); pusat = np.array([[g.centroid.x, g.centroid.y] for g in gedung])
lap("rumah tambahan", len(baru))

# the haze between the satellite and the ground washes colours out: back to about the roof's own
lin = np.where(warna <= 10.31, warna / 3294.6, ((warna / 255 + 0.055) / 1.055) ** 2.4); L_ = lin @ [0.2126, 0.7152, 0.0722]
lin = np.clip(L_[:, None] + (lin - L_[:, None]) * 1.55, 0.004, 1) * np.where(L_ > 0.35, 0.72, 0.86)[:, None]
warna = np.where(lin <= 0.0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - 0.055) * 255

# ------------------------------------------------------------------ height and roof form
acak = np.random.default_rng(5)
tinggi = np.zeros(len(gedung)); bentuk = np.zeros(len(gedung), np.uint8)
for i, (g, p) in enumerate(zip(gedung, sifat)):
    r = g.minimum_rotated_rectangle; siku = g.area / max(r.area, 1e-6); w = warna[i]; merah = w[0] / max(w[2], 1)
    A = luas[i]; u = acak.random()
    if p.get("height_from") == "estimated" or p["height_m"] in (5, 2.5):
        lantai = (1 if u < 0.5 else 2) if A < 90 else (1 if u < 0.35 else 2 if u < 0.9 else 3) if A < 420 else (2 if u < 0.45 else 3 if u < 0.8 else 4)
        tinggi[i] = lantai * 3.15 + 0.35 + acak.random() * 0.5
    else: tinggi[i] = max(2.6, p["height_m"])
    genteng = merah > 1.22
    # 0 flat, 1 hipped, 2 gabled, 3 shallow metal gable
    if tinggi[i] > 15 or siku < 0.62 or A > 2600: bentuk[i] = 0
    elif genteng: bentuk[i] = 1 if u < 0.42 or A > 260 else 2
    else: bentuk[i] = 3 if u < 0.55 else 0 if A > 60 else 2
lap("bentuk", np.bincount(bentuk), "tinggi", np.percentile(tinggi, [5, 50, 95, 99.5]))

# ------------------------------------------------------------------ trees outside the campus map, and how green the ground is
s = 2; q = cv2.resize(im, (W // s, H // s), interpolation=cv2.INTER_AREA).astype(np.float32); ks = k / s
lq = q.mean(-1); eq = (2 * q[..., 1] - q[..., 0] - q[..., 2]) / (q.sum(-1) + 1)
e1, l1 = nd.gaussian_filter(eq, 0.9), nd.gaussian_filter(lq, 0.9)
rough = np.sqrt(np.clip(nd.gaussian_filter(lq ** 2, 1.4) - nd.gaussian_filter(lq, 1.4) ** 2, 0, None))
tajuk = (e1 > 0.075) & (l1 < 112) & (l1 > 12) & ((rough > 4.2) | (l1 < 60))
tajuk = nd.binary_opening(nd.binary_closing(tajuk, iterations=1), iterations=1)
d = nd.distance_transform_edt(tajuk)
f = nd.gaussian_filter(np.minimum(d / ks, 5.2), 1.0) + 0.02 * nd.gaussian_filter(lq, 1.2)
p = peak_local_max(np.where(tajuk, f, 0), min_distance=int(round(4.9 * ks)), threshold_abs=1.2, exclude_border=False)
x = p[:, 1] / ks - R; y = R - p[:, 0] / ks; jari = np.clip(d[p[:, 0], p[:, 1]] / ks, 1.5, 7)
di = (np.hypot(x, y) < 2090) & ~((x > -452) & (x < 452) & (y > -512) & (y < 752))
x, y, jari = x[di], y[di], jari[di]
sisa = (np.hypot(x, y) < 1250) | (np.random.default_rng(3).random(len(x)) < 0.45); di = np.flatnonzero(di)[sisa]; x, y, jari = x[sisa], y[sisa], jari[sisa]
# in closed canopy the crowns overlap: their size follows the distance to the next one
jarak = cKDTree(np.stack([x, y], 1)).query(np.stack([x, y], 1), k=4)[0][:, 1:].mean(1)
jari = np.clip(np.minimum(jari * 1.2 + 0.3, np.maximum(jarak * 0.6, 2.2)), 1.7, 7.5)
tinggiP = np.clip(jari * (2.15 + 0.7 * acak.random(len(jari))) + 1.2, 3.6, 21)
gelap = nd.gaussian_filter(lq, 2)[p[di, 0], p[di, 1]]
# the image leans: a crown is seen 0.42 of its height too far south. Then no trunk stands in a house, a road or the viaduct.
y = y + 0.42 * tinggiP * 0.6
ruas = [(LineString([XY(c) for c in f["geometry"]["coordinates"]]), f["properties"]) for f in F if f["properties"].get("layer") == "road" and f["properties"]["kind"] == "road"]
sr = STRtree([l for l, _ in ruas]); lebarR = np.array([q["width_m"] / 2 for _, q in ruas]); tinggiR = np.array([bool(q["bridge"]) and q["width_m"] >= 12 for _, q in ruas])
sg = STRtree(gedung); hidup = np.ones(len(x), bool); from shapely.geometry import Point
for i in range(len(x)):
    P = Point(x[i], y[i])
    if any(tinggiR[j] and ruas[j][0].distance(P) < 7.5 + jari[i] * 0.75 for j in sr.query(P.buffer(16))): hidup[i] = False; continue
    for _ in range(3):
        pindah = False
        for j in sr.query(P.buffer(8)):
            l = ruas[j][0]; j_ = l.distance(P); perlu = lebarR[j] + 0.7
            if j_ < perlu:
                q = l.interpolate(l.project(P)); dx, dy = P.x - q.x, P.y - q.y; n_ = math.hypot(dx, dy) or 1; P = Point(q.x + dx / n_ * perlu, q.y + dy / n_ * perlu); pindah = True
        for j in sg.query(P, predicate="intersects"):
            b_ = gedung[j].exterior; q = b_.interpolate(b_.project(P)); dx, dy = q.x - P.x, q.y - P.y; n_ = math.hypot(dx, dy)
            if n_ > 4.5: hidup[i] = False
            P = Point(q.x + dx / (n_ or 1) * 0.6, q.y + dy / (n_ or 1) * 0.6); pindah = True
        if not pindah or not hidup[i]: break
    else: hidup[i] = hidup[i] and not len(sg.query(P, predicate="intersects"))
    x[i], y[i] = P.x, P.y
x, y, jari, tinggiP, gelap = x[hidup], y[hidup], jari[hidup], tinggiP[hidup], gelap[hidup]
lap("pohon", len(x), "jari", np.percentile(jari, [10, 50, 90]))
hijau = np.clip((e1 - 0.02) / 0.12, 0, 1)

# ------------------------------------------------------------------ roads, rails, water, greens
def garis(f, tol):
    c = f["geometry"]["coordinates"]
    l = LineString([XY(q) for q in c]).simplify(tol).intersection(box(-2380, -2380, 2380, 2380))
    return [list(q.coords) for q in (l.geoms if hasattr(l, "geoms") else [l]) if q.geom_type == "LineString" and q.length > 3]
JENIS = {"road": 0, "footway": 1, "path": 1, "pedestrian": 1}
jalan, layang = [], []
for f in F:
    pr = f["properties"]
    if pr.get("layer") == "road":
        for l in garis(f, 0.4):
            (layang if pr["bridge"] and pr["kind"] == "road" and pr["width_m"] >= 12 else jalan).append((JENIS[pr["kind"]], pr["width_m"], l))
    elif pr.get("layer") == "railway" and not pr["bridge"]: jalan += [(2, 3.2, l) for l in garis(f, 0.4)]
def bidang(nama, tol):
    out = []
    for f in F:
        if f["properties"].get("layer") != nama: continue
        g = Polygon([XY(c) for c in f["geometry"]["coordinates"][0]]).buffer(0).intersection(box(-2380, -2380, 2380, 2380)).simplify(tol)
        for q in (g.geoms if hasattr(g, "geoms") else [g]):
            if q.geom_type == "Polygon" and q.area > 20: out.append((1 if f["properties"].get("kind") in ("wood",) else 0, list(q.exterior.coords)[:-1]))
    return out
air, tanaman = bidang("water", 0.5), bidang("vegetation", 0.8)
lap("jalan", len(jalan), "layang", len(layang), "air", len(air), "tanaman", len(tanaman))

# ------------------------------------------------------------------ the ground between the houses, painted once here
S_, N_ = 2400, 4096; kt = N_ / (2 * S_); acak = np.random.default_rng(21)
TX = lambda q: np.round(np.stack([(np.asarray(q)[:, 0] + S_) * kt, (S_ - np.asarray(q)[:, 1]) * kt], 1) * 16).astype(np.int32)
awan = lambda n, a, b: cv2.resize(acak.random((n, n)).astype(np.float32), (N_, N_), interpolation=cv2.INTER_CUBIC) * (b - a) + a
G_ = np.empty((N_, N_, 3), np.float32); G_[:] = (128, 120, 107)
G_ *= (awan(2048, 0.84, 1.16) * awan(330, 0.88, 1.12))[..., None]; G_ += (awan(500, -9, 9))[..., None] * np.array([1, 0.2, -0.8], np.float32)
def warnai(topeng, c, kuat=1.0):
    global G_
    t = (topeng.astype(np.float32) / 255 * kuat)[..., None]; G_ = G_ * (1 - t) + np.asarray(c, np.float32) * t
kosongan = lambda: np.zeros((N_, N_), np.uint8)
def gores(kumpulan, lebar):
    m = kosongan()
    for w, l in kumpulan: cv2.polylines(m, [TX(l)], False, 255, max(1, int(round((w + lebar) * kt))), cv2.LINE_AA, 4)
    return m
def isi(kumpulan):
    m = kosongan()
    for l in kumpulan: cv2.fillPoly(m, [TX(l)], 255, cv2.LINE_AA, 4)
    return m
n1 = int(4260 * kt); o1 = int((S_ - 2130) * kt); hj = np.full((N_, N_), 0.5, np.float32) * awan(900, 0, 2)
hj[o1:o1 + n1, o1:o1 + n1] = cv2.resize(hijau.astype(np.float32), (n1, n1), interpolation=cv2.INTER_AREA)
daunan = awan(1400, 0.72, 1.28)[..., None] * np.array([66, 80, 42], np.float32)
G_ = G_ * (1 - hj[..., None] * 0.94) + daunan * hj[..., None] * 0.94
warnai(isi([l for j, l in tanaman if j == 0]), (86, 104, 54), 0.72); warnai(isi([l for j, l in tanaman if j]), (50, 62, 33), 0.78)
warnai(gores([(0, l + l[:1]) for _, l in air], 2.4), (104, 99, 86)); warnai(isi([l for _, l in air]), (74, 72, 53))
# the gaps between houses lie in shade; under the houses it is dark
tapak_ = [list(g.exterior.coords) for g in gedung]
warnai(cv2.GaussianBlur(gores([(0, l) for l in tapak_], 3.6), (0, 0), 0.8), (52, 46, 40), 0.62); warnai(isi(tapak_), (58, 52, 45))
# past the edge of the data: invented roofs and crowns, only ever seen from afar
pinggir = kosongan(); cv2.circle(pinggir, (N_ // 2, N_ // 2), int(2075 * kt), 255, -1); luar = pinggir == 0
P_ = acak.uniform(-S_, S_, (150000, 2)); P_ = P_[np.hypot(P_[:, 0], P_[:, 1]) > 2070]; bukit = cv2.GaussianBlur(acak.random((60, 60)).astype(np.float32), (0, 0), 1.6)
bukit = (bukit - bukit.min()) / (bukit.max() - bukit.min()); I8 = np.clip(G_, 0, 255).astype(np.uint8)
for (a_, b_) in P_:
    if acak.random() < 0.35 + 0.55 * bukit[int((b_ + S_) / 80.1), int((a_ + S_) / 80.1)]:
        c_ = warna[acak.integers(len(warna))] * acak.uniform(0.7, 1.0); t_ = acak.uniform(0, 3.14); u_, v_ = acak.uniform(3.2, 6), acak.uniform(3, 4.6)
        cv2.fillPoly(I8, [TX([(a_ + p_ * math.cos(t_) - q_ * math.sin(t_), b_ + p_ * math.sin(t_) + q_ * math.cos(t_)) for p_, q_ in [(-u_, -v_), (u_, -v_), (u_, v_), (-u_, v_)]])], [int(v) for v in c_], cv2.LINE_AA, 4)
    else: cv2.circle(I8, (int((a_ + S_) * kt * 16), int((S_ - b_) * kt * 16)), int(acak.uniform(2.2, 6) * kt * 16), [int(v * acak.uniform(0.75, 1.15)) for v in (54, 68, 34)], -1, cv2.LINE_AA, 4)
G_ = I8.astype(np.float32)
J0 = [(w, l) for j, w, l in jalan if j == 0]
warnai(gores([q for q in J0 if q[0] >= 6], 2.6), (146, 139, 126)); warnai(gores(J0, 0), (88, 84, 79)); warnai(gores([(w, l) for j, w, l in jalan if j == 1], 0), (140, 131, 116), 0.9); warnai(gores([(w, l) for j, w, l in jalan if j == 2], 0), (106, 95, 84))
G_ *= awan(1100, 0.95, 1.05)[..., None]
m = kosongan()
for w, l in J0:
    if w < 10: continue
    L_ = LineString(l); q_ = np.arange(0, L_.length, 8.0)
    for a_ in q_: cv2.line(m, *[tuple(int(v) for v in TX([L_.interpolate(b_).coords[0]])[0]) for b_ in (a_, a_ + 3)], 255, 1, cv2.LINE_AA, 4)
warnai(m, (196, 193, 184), 0.55)
m = kosongan()
for a_, b_, c_ in zip(x, y, jari): cv2.circle(m, (int((a_ + S_) * kt * 16), int((S_ - b_) * kt * 16)), int(c_ * 0.95 * kt * 16), 255, -1, cv2.LINE_AA, 4)
G_ *= 1 - 0.42 * (cv2.GaussianBlur(m, (0, 0), 1.6).astype(np.float32) / 255)[..., None]
Image.fromarray(np.clip(G_, 0, 255).astype(np.uint8)).save(ROOT / "public/nyata/kota-tanah.avif", quality=44, speed=5)
lap("kota-tanah.avif", (ROOT / "public/nyata/kota-tanah.avif").stat().st_size // 1024, "KiB")

# ------------------------------------------------------------------ pack
urut = sorted(range(len(gedung)), key=lambda i: (int((pusat[i][1] + 2400) // 400), int((pusat[i][0] + 2400) // 400)))
petak = {}
for i in urut: petak.setdefault(f"{int((pusat[i][0] + 2400) // 400)},{int((pusat[i][1] + 2400) // 400)}", 0); petak[f"{int((pusat[i][0] + 2400) // 400)},{int((pusat[i][1] + 2400) // 400)}"] += 1
titik, banyak = [], []
for i in urut:
    c = list(gedung[i].exterior.coords)[:-1][:255]; banyak.append(len(c)); titik += [v for q in c for v in q]
def deret(kumpulan):
    kep, isi = [], []
    for a_, b_, l in kumpulan: kep += [a_, round(b_ * 4), len(l) & 255, len(l) >> 8]; isi += [v for q in l for v in q]
    return np.array(kep, "<u1"), np.round(np.array(isi) * 10).astype("<i2")
lk, li = deret(layang)
# street lamps, on alternate sides of every road outside the campus
lampu_ = []
for j, w, l in jalan:
    if j != 0 or w < 3.4: continue
    g = LineString(l); jrk = 27 if w >= 7 else 34; s_ = jrk * 0.4; sisi_ = 1
    while s_ < g.length:
        p_, q_ = g.interpolate(s_), g.interpolate(min(s_ + 0.5, g.length)); d_ = math.hypot(q_.x - p_.x, q_.y - p_.y) or 1
        lampu_ += [p_.x - (q_.y - p_.y) / d_ * sisi_ * (w / 2 + 0.4), p_.y + (q_.x - p_.x) / d_ * sisi_ * (w / 2 + 0.4)]; s_ += jrk; sisi_ = -sisi_
lap("lampu jalan", len(lampu_) // 2)
bagian = {
    "titik": np.round(np.array(titik) * 10).astype("<i2"), "pohon": np.round(np.stack([x, y], 1).ravel() * 10).astype("<i2"), "layang": li,
    "banyak": np.array(banyak, "<u1"), "tinggi": np.clip(np.round(tinggi[urut] * 4), 1, 255).astype("<u1"), "bentuk": bentuk[urut], "warna": np.clip(np.round(warna[urut]), 0, 255).astype("<u1").ravel(),
    "lampu": np.round(np.array(lampu_) * 10).astype("<i2"), "tajuk": np.stack([np.round(jari * 20), np.round(tinggiP * 10), np.clip(gelap, 0, 255)], 1).astype("<u1").ravel(), "layangK": lk
}
kep = {"petak": petak, "bagian": {}}; o = 0; isi = b""
for nm, ar in bagian.items():
    by = ar.tobytes(); kep["bagian"][nm] = [o, len(ar)]; by += b"\0" * (-len(by) % 4); isi += by; o += len(by)
h = json.dumps(kep, separators=(",", ":")).encode(); h += b" " * (-len(h) % 4)
(ROOT / "public/nyata/kota.bin").write_bytes(np.array([len(h)], "<u4").tobytes() + h + isi)
lap("kota.bin", (ROOT / "public/nyata/kota.bin").stat().st_size // 1024, "KiB")
if len(sys.argv) > 3:
    v = im.copy()
    for i, g in enumerate(gedung): cv2.polylines(v, [np.round(PX(g.exterior.coords)).astype(np.int32)], True, [(255, 255, 0), (0, 255, 255), (255, 0, 255), (90, 160, 255)][bentuk[i]], 1)
    for a_, b_, c_ in zip(x, y, jari): cv2.circle(v, (int((a_ + R) * k), int((R - b_) * k)), int(c_ * k), (0, 255, 0), 1)
    Image.fromarray(v[int((R + 300) * k):int((R + 700) * k), int((R + 450) * k):int((R + 1050) * k)]).save(sys.argv[3]); lap("pratinjau")
