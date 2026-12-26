#!/usr/bin/env python3
"""Permukaan tanah kampus untuk peta realistis: aspal, paving, rumput, lapangan, beton, tanah, serasah, serta kerb.

    python3 alat-unpad/tapak.py KERAS.json [pratinjau.png] [--ulang]

Bentuknya dari OpenStreetMap (src/kampus/data/osm.ts, dibuat kampus.py) ditambah halaman berperkerasan, tanah gundul dan
tempat teduh yang diukur dari citra udara (KERAS.json, tidak ikut disimpan di sini). Hasilnya public/nyata/tapak.bin:
bidang yang sudah dipotong mengikuti kisi tanah 3 m (medan.py) sehingga menempel rata di atasnya, dan medan.bin yang
tapak gedung dan lapangannya sudah diratakan. Tiap daerah punya satu lapis bahan; urutannya di LAPIS.
"""
import gzip
import json, math, re, sys
from pathlib import Path
import numpy as np, shapely
from scipy import ndimage as nd
from shapely.geometry import LineString, MultiPolygon, Point, Polygon, box
from shapely.ops import unary_union

ROOT = Path(__file__).resolve().parent.parent
D = json.loads(json.loads('"' + re.search(r'JSON\.parse\("(.*)"\)', (ROOT / "src/kampus/data/osm.ts").read_text(), re.S).group(1) + '"'))
X0, Y0, X1, Y1, S = -600, -840, 660, 840, 3

DUNIA = box(X0, Y0, X1, Y1)
KAMPUS = Polygon(D["campus"]).buffer(0)
# priority from top to bottom: the first layer that covers a spot wins
LAPIS = ["lubang", "air", "lapangan", "trek", "andesit", "granit", "aspal", "paving", "conblock", "trotoar", "beton", "rumput", "tanah", "serasah", "kota"]


def poly(p): return Polygon(p).buffer(0)
def jalur(p, w, cap=2): return LineString(p).buffer(w / 2, cap_style=cap, join_style=1, resolution=6)
def bulatkan(g, r): return g.buffer(r, resolution=6).buffer(-2 * r, resolution=6).buffer(r, resolution=6)
def sudut(g, r): return g.buffer(r, resolution=6, join_style=1).buffer(-r, resolution=6, join_style=1)  # fillet inner corners
def cakram(x, y, r, n=32): return Point(x, y).buffer(r, resolution=n // 4)
def stadion(x, y0, y1, r): return LineString([(x, y0), (x, y1)]).buffer(r, resolution=24)
def cermin(p, x): return [(2 * x - a, b) for a, b in reversed(p)]
def segi(x, y, r, n, putar=0.0): return Polygon([(x + r * math.cos(putar + 2 * math.pi * i / n), y + r * math.sin(putar + 2 * math.pi * i / n)) for i in range(n)])


sys.argv, arg = [sys.argv[0]] + [a for a in sys.argv[1:] if not a.endswith(".json")], next((a for a in sys.argv[1:] if a.endswith(".json")), None)
KERAS = json.loads(Path(arg).read_text()) if arg else {}
def ukur(n): return unary_union([Polygon(p, [l for l in q if len(l) > 3]).buffer(0) for p, q in KERAS.get(n, []) if len(p) > 3])

# ------------------------------------------------------------------ roads
nama = lambda r: r.get("n", "")
diKampus = lambda r: KAMPUS.buffer(4).contains(LineString(r["p"]).interpolate(0.5, normalized=True))
JALAN = {"primary", "secondary", "tertiary", "unclassified", "residential", "primary_link", "living_street", "service"}
KAKI = {"footway", "path", "pedestrian", "steps", "cycleway"}
aspalKampus, aspalLuar, raya, kaki = [], [], [], []
for r in D["roads"]:
    if r.get("c") or r.get("b"): continue
    if r["k"] in KAKI:
        if diKampus(r): kaki.append(jalur(r["p"], 2.4 if r["k"] != "path" else 1.8, 2))
        continue
    if r["k"] not in JALAN: continue
    if diKampus(r) and r["k"] in ("service", "living_street", "residential"): aspalKampus.append(jalur(r["p"], 5.8 if nama(r) else 5.0, 1))
    else:
        g = jalur(r["p"], r["w"] if r["k"] != "primary" else 9.6, 1); aspalLuar.append(g)
        if r["k"] in ("primary", "secondary", "primary_link", "tertiary"): raya.append(g)
gedung = [(b, poly(b["p"])) for b in D["buildings"]]
gedungKampus = unary_union([g for b, g in gedung if b["c"]])
gedungSemua = unary_union([g for _, g in gedung])
# car parks: the long narrow ones are bays beside a road, the others are laid with blocks
parkir = [poly(a["p"]) for a in D["areas"] if a["k"] == "parkir"]
teluk = [g for g in parkir if g.buffer(-2.2).is_empty]
petakParkir = [g for g in parkir if not g.buffer(-2.2).is_empty]
mentahK = unary_union(aspalKampus + teluk)
aspalK = sudut(mentahK, 3.2)
# the fillets close the planted strip between the two lanes of the main road: open it again
median = [g for g in shapely.get_parts(aspalK.difference(mentahK.buffer(0.02))) if g.area > 24 and g.length > 26 and g.buffer(-0.35).area > 8]
aspalK = aspalK.difference(unary_union(median).buffer(-0.1)).difference(gedungSemua.buffer(0.6))
aspalL = sudut(unary_union(aspalLuar), 2.4).difference(gedungSemua.buffer(0.3))
aspal = aspalK.union(aspalL)

# ------------------------------------------------------------------ everything else
taman = unary_union([poly(a["p"]) for a in D["areas"] if a["k"] == "taman"])
hutan = unary_union([poly(a["p"]) for a in D["areas"] if a["k"] == "hutan"])
PLAZA = 1275557824   # mapped as a sports ground, but it is the paved plaza that steps down the slope below the rectorate
olahraga = [(a.get("n", ""), poly(a["p"])) for a in D["areas"] if a["k"] == "lapangan" and a["id"] != PLAZA]
plaza = next(poly(a["p"]) for a in D["areas"] if a.get("id") == PLAZA).union(Point(-137.8, 486).buffer(6.6)).intersection(
    Polygon([(-160, 500), (-158, 480), (-150.5, 472.8), (-139.7, 456.8), (-122.5, 431.2), (-107, 411), (-100.8, 411), (-102.8, 424), (-112.4, 463), (-119.4, 488), (-121, 500)]))
# a football field inside its running track: the ring between the two outlines
trek, bola = [], []
for n_, g in olahraga:
    dalam_ = [h for _, h in olahraga if h.area < g.area - 100 and h.area > 5000 and h.within(g.buffer(4))]
    besar = max(dalam_, key=lambda h: h.area) if dalam_ else None
    if g.area > 9000 and besar and (g.area - besar.area) / g.length < 12: trek.append(g.difference(besar))
    elif g.area > 9000 and besar: continue   # the outline of the whole stadium ground, not of its track
    elif 14000 < g.area < 16000: trek.append(g.difference(g.buffer(-9.6))); bola.append(g.buffer(-9.6))   # an oval of eight lanes
    elif g.area > 5000 and "Merah" not in n_: bola.append(g)
merah = unary_union([g for n_, g in olahraga if "Merah" in n_])
trek, bola = unary_union(trek), unary_union(bola)
# the outlines nested round one court are the steps of its stand
bangku_ = [g for n_, g in olahraga if g.area < 1200 and any(h.area < g.area - 40 and h.within(g.buffer(1)) for _, h in olahraga)]
lapangan = unary_union([g for n_, g in olahraga if g.area < 2600 and not any(g.equals(h) for h in bangku_)])
undak = unary_union(bangku_).difference(lapangan)
danau = [(a.get("n") or f"kolam {a['id']}", poly(a["p"])) for a in D["areas"] if a["k"] == "air" and poly(a["p"]).area > 300]   # each its own name: the levels are kept by name
keras, coklat, teduh = ukur("keras").buffer(0.6).buffer(-0.6), ukur("coklat").buffer(0.6).buffer(-0.6), ukur("teduh")
apron = gedungKampus.buffer(1.6, join_style=2).difference(gedungKampus)
tepiRaya = unary_union(raya).buffer(2.3, resolution=6).difference(unary_union(raya))
KALI, SELOKAN = [], []
for r in D["rivers"]:
    # a watercourse that keeps to the side of a road is its gutter: shallow, and it follows the road uphill and down
    (SELOKAN if LineString(r["p"]).intersection(aspal.buffer(9)).length > 0.6 * LineString(r["p"]).length else KALI).append((max(1.6, min(r["w"], 3.4)), [tuple(q) for q in r["p"]]))
print("sungai", len(KALI), "selokan", len(SELOKAN))
sungai = unary_union([jalur(p, w, 2) for w, p in KALI] + [jalur(p, 1.0, 2) for _, p in SELOKAN])
G = dict.fromkeys(LAPIS, Polygon())
G["air"] = unary_union([g for _, g in danau]).union(sungai.difference(aspal.buffer(1.5)).difference(gedungSemua.buffer(1)))
G["lapangan"] = lapangan
G["andesit"] = plaza
G["trek"] = trek
G["aspal"] = aspal
keras, coklat = keras.difference(bola.buffer(-0.5)), coklat.difference(bola.buffer(-0.5))   # worn grass is not paving
# a speck of pale ground that touches neither road nor building is bare soil under a tree, not a terrace
dekatJalan = unary_union([aspal, gedungKampus]).buffer(2.5)
keras = unary_union([g for g in shapely.get_parts(keras) if g.area > 160 or g.intersects(dekatJalan)]).simplify(0.5).buffer(1.2).buffer(-1.2)
coklat = unary_union([g for g in shapely.get_parts(coklat) if g.area > 160 or g.intersects(dekatJalan)]).simplify(0.5).buffer(1.2).buffer(-1.2)
lembah = Polygon([(538, 40), (600, 62), (660, 20), (660, -70), (600, -112), (560, -112), (538, -60)]).difference(unary_union([gedungSemua.buffer(3), aspal]))   # the green valley under the old viaduct
kolam = Polygon([(-262, 465), (-254.5, 458), (-220.7, 483.3), (-237, 501.6)])               # the long pool before the rectorate, with its walk
G["paving"] = unary_union([unary_union(kaki), keras.difference(taman).difference(kolam.buffer(9)), kolam.buffer(2.6, join_style=2)])
G["conblock"] = unary_union(petakParkir).union(coklat.intersection(KAMPUS).difference(hutan))
G["trotoar"] = tepiRaya
G["beton"] = unary_union([apron, gedungKampus.buffer(-0.6), undak])
G["rumput"] = unary_union([bola, lembah])
G["tanah"] = merah
G["serasah"] = unary_union([g for g in shapely.get_parts(teduh.simplify(1.2)) if KAMPUS.intersects(g) or g.area > 700] + [hutan]).difference(unary_union([bola, trek, merah]))
hijauLuar = taman.difference(KAMPUS)
sisaKampus = KAMPUS.union(hijauLuar)
hasil, terpakai = {}, Polygon()
URUT = ["air", "lapangan", "trek", "aspal", "andesit", "beton", "tanah", "paving", "conblock", "trotoar", "rumput", "serasah"]
for n in URUT:
    g = G[n].intersection(DUNIA).difference(terpakai).buffer(0)
    if n in ("paving", "conblock", "serasah"): g = g.buffer(-0.25).buffer(0.25)
    hasil[n] = g; terpakai = terpakai.union(g)
hasil["rumput"] = hasil["rumput"].union(sisaKampus.intersection(DUNIA).difference(terpakai)); terpakai = terpakai.union(hasil["rumput"])
hasil["kota"] = DUNIA.difference(terpakai)
for n in LAPIS: hasil.setdefault(n, Polygon())
def bidangSaja(g):
    if g.geom_type in ("Polygon", "MultiPolygon"): return g
    return unary_union([q for q in getattr(g, "geoms", []) if q.geom_type in ("Polygon", "MultiPolygon")])
hasil = {n: bidangSaja(g.buffer(0)) for n, g in hasil.items()}
# neighbours keep their common edge while both lose the points nobody would miss
isi = [n for n in LAPIS if not hasil[n].is_empty]
for n, g in zip(isi, shapely.coverage_simplify(np.array([shapely.set_precision(hasil[n], 0.01) for n in isi], object), 0.55)): hasil[n] = bidangSaja(g.buffer(0))
for n in LAPIS: print(f"{n:9s} {hasil[n].area:9.0f} m²")

# ------------------------------------------------------------------ terrain with flat pads
mentah = np.frombuffer((lambda d: gzip.decompress(d) if d[:2] == b"\x1f\x8b" else d)((ROOT / "public/nyata/medan.bin").read_bytes()), "<i2")
nx, ny = (X1 - X0) // S + 1, (Y1 - Y0) // S + 1
asli = ROOT / "alat-unpad/.medan-mentah.npy"
if asli.exists() and "--ulang" not in sys.argv: H0 = np.load(asli)
else: H0 = mentah[:nx * ny].reshape(ny, nx).astype(np.float64) / 50; np.save(asli, H0)
gx, gy = np.meshgrid(np.arange(nx) * float(S) + X0, np.arange(ny) * float(S) + Y0)
pts = shapely.points(gx.ravel(), gy.ravel())
# ---- water runs downhill: along every stream the bed only ever falls, and a lake lies level at the lowest of its rim
H, tetap = H0.copy(), np.zeros(H0.shape, bool)
def tinggiDi(A, q): q = np.asarray(q, float); return nd.map_coordinates(A, [(q[:, 1] - Y0) / S, (q[:, 0] - X0) / S], order=1, mode="nearest")
def titikDi(g):
    out = np.zeros(H0.shape, bool)
    if g.is_empty: return out
    a, b, c, d = g.bounds; i0, i1, j0, j1 = max(0, int((a - X0) / S)), min(nx, int((c - X0) / S) + 2), max(0, int((b - Y0) / S)), min(ny, int((d - Y0) / S) + 2)
    if i0 < i1 and j0 < j1: out[j0:j1, i0:i1] = shapely.contains_xy(g, gx[j0:j1, i0:i1], gy[j0:j1, i0:i1])
    return out
def rapat(p, d=3.0): l = LineString(p); return np.array([l.interpolate(t).coords[0] for t in np.arange(0, l.length + d, d)])
def turun(z):
    """The never rising line nearest to z: small bumps in the measured bed are levelled between their neighbours."""
    B = []
    for v in z:
        B.append([v, 1])
        while len(B) > 1 and B[-2][0] < B[-1][0]: a, n = B.pop(); b, m = B.pop(); B.append([(a * n + b * m) / (n + m), n + m])
    return np.concatenate([np.full(n, v) for v, n in B])
muka, tanpaKali = {}, H0.copy()
for n_, g in danau:
    m = tinggiDi(H0, rapat(g.exterior.coords)); muka[n_] = z = float(np.percentile(m, 6)) + 0.1; print(f"  danau {n_ or '-'}: muka air {z:.2f} m, tepinya {m.min():.1f}…{m.max():.1f} m, luas {g.area:.0f} m²")
dasarKali, urutKali = [], sorted(KALI, key=lambda r: -tinggiDi(H0, [r[1][0]])[0])
halusKali = nd.gaussian_filter(H0, 5)
for w, p in urutKali:
    q = rapat(p); z = tinggiDi(halusKali, q) - 1.3
    if z[-1] > z[0]: q, z = q[::-1], z[::-1]
    for n_, g in danau:   # what flows into or out of a lake meets its surface
        m = shapely.contains(g.buffer(4), shapely.points(q)); z[m] = np.minimum(z[m], muka[n_] - 0.4)
    z0 = z; z = nd.gaussian_filter1d(turun(z0), 3, mode="nearest"); beda = float(np.abs(z - z0).max())
    # a channel led along a slope is mapped across rises that the measured ground shows: it follows the ground, never a dam or a gorge
    if beda > 1.5: print(f"  aliran di {q[len(q) // 2].round()} menyimpang {beda:.1f} m: mengikuti tanah")
    z = np.clip(z, z0 - 1.2, z0 + 0.3); dasarKali.append((w, q, z))
dekatKali, zKali = np.full(H0.shape, 1e9), np.zeros(H0.shape)
for w, q, z in dasarKali:
    for (x, y), t in zip(q, z):
        i0, j0 = int((x - X0) / S), int((y - Y0) / S)
        for j in range(max(0, j0 - 6), min(ny, j0 + 8)):
            for i in range(max(0, i0 - 6), min(nx, i0 + 8)):
                d = max(0.0, math.hypot(gx[j, i] - x, gy[j, i] - y) - w / 2)
                if d < dekatKali[j, i]: dekatKali[j, i] = d; zKali[j, i] = t
# banks of one in two, down to the bed
H = np.where(dekatKali < 15, np.minimum(H, zKali + dekatKali * 0.5), H); H = np.where(dekatKali < 9, np.maximum(H, zKali + 0.1 * dekatKali), H); tetap |= dekatKali < 2.2
for n_, g in danau:
    d = np.asarray(shapely.distance(pts, g)).reshape(H0.shape); H = np.where(d < 24, np.minimum(H, muka[n_] + 0.35 + d * 0.45), H)
    m = titikDi(g.buffer(4)); H[m] = np.maximum(H[m], muka[n_] + 0.35); m = titikDi(g.buffer(-0.5)); H[m] = muka[n_] - 1.4; tetap |= titikDi(g.buffer(1.5))
H0 = H.copy()
airDanau = titikDi(unary_union([g.buffer(1) for _, g in danau]))

# ---- roads: level from kerb to kerb, and even along their length, however steep the hill they climb
# (over a stream they run on, on a culvert: their profile is that of the ground without its bed)
halus = nd.gaussian_filter(np.maximum(H0, tanpaKali - 0.8), 24 / S, mode="nearest")
jarakJalan, zJalan = np.full(H0.shape, 1e9), np.zeros(H0.shape)
for r in D["roads"]:
    if r["k"] not in JALAN or r.get("b") and LineString(r["p"]).length > 40: continue
    w = r["w"] if not diKampus(r) else 5.4
    q = rapat(r["p"], 1.5); z = tinggiDi(halus, q)
    for (x, y), t in zip(q, z):
        i0, j0, R = int((x - X0) / S), int((y - Y0) / S), int(w / 2 / S) + 2
        for j in range(max(0, j0 - R), min(ny, j0 + R + 2)):
            for i in range(max(0, i0 - R), min(nx, i0 + R + 2)):
                d = math.hypot(gx[j, i] - x, gy[j, i] - y)
                if d < w / 2 + 1.6 and d < jarakJalan[j, i]: jarakJalan[j, i] = d; zJalan[j, i] = t
m = (jarakJalan < 1e8) & ~airDanau; H[m] = zJalan[m]; jalanM = m.copy(); tetap |= m
print("titik jalan", int(m.sum()))
H0s = nd.gaussian_filter(H0, 9 / S)
# ---- every building stands on its own level terrace; where a road passes its door the terrace takes the road's height
# the terrace is wide enough for the walk along the walls to lie level on this grid, except hard by a road
dekatAspal, serambi = nd.binary_dilation(jalanM, iterations=1), []
for b, g in sorted(gedung, key=lambda q: q[1].area):
    if g.area < (40 if b["c"] else 60): continue
    m = titikDi(g.buffer(2.0 if b["c"] else 1.2, join_style=2))
    if not m.any(): continue
    z = float(np.mean(H0s[m])); lekat = titikDi(g.buffer(7)) & jalanM
    if lekat.sum() > 3: z = 0.6 * z + 0.4 * float(np.mean(H[lekat]))
    if not b["c"] and g.area > 1500: H[m & ~jalanM] = (0.5 * H0s + 0.5 * z)[m & ~jalanM]
    else: H[m & ~jalanM] = z
    tetap |= m
    if b["c"]:
        serambi.append((titikDi(g.buffer(5.2, join_style=2)) & ~dekatAspal & ~airDanau & ~titikDi(plaza), z))
# between two buildings on different levels the ground is left free, to fall from the one to the other
lo, hi, inti = np.full(H.shape, 1e9), np.full(H.shape, -1e9), tetap.copy()
for k, z in serambi: lo[k] = np.minimum(lo[k], z); hi[k] = np.maximum(hi[k], z)
k = (hi > -1e8) & (hi - lo < 0.8) & ~inti
# nor may it stand as a wall right against a pad of another level
tepiLain = np.zeros(H.shape)
for dj, di in ((0, 1), (0, -1), (1, 0), (-1, 0), (1, 1), (1, -1), (-1, 1), (-1, -1)):
    a_, b_ = np.roll(H, (dj, di), (0, 1)), np.roll(inti, (dj, di), (0, 1)); tepiLain = np.maximum(tepiLain, np.where(b_, np.abs(a_ - (lo + hi) / 2), 0))
k &= tepiLain < 1.2; H[k] = ((lo + hi) / 2)[k]; tetap |= k
# close to the walls the walk is level even so, unless two buildings share it
kali_, zs = np.zeros(H.shape), np.zeros(H.shape)
for b, g in gedung:
    if b["c"] and g.area >= 40:
        c_ = g.representative_point(); z = H[int(round((c_.y - Y0) / S)), int(round((c_.x - X0) / S))]
        k = titikDi(g.buffer(3.6, join_style=2)) & ~jalanM & ~airDanau & ~titikDi(plaza); kali_ += k; zs[k] = z
k = (kali_ == 1) & ~inti; H[k] = zs[k]; tetap |= k
def paksa(nama_, g, f):
    """Heights set by hand: f(x, y), or None for the mean of the ground there."""
    global H, tetap
    m = shapely.contains(g, pts).reshape(H.shape)
    m &= ~jalanM
    if not m.any(): return
    H[m] = np.mean(H0[m]) if f is None else f(gx[m], gy[m]); tetap |= m
    print(f"  {nama_}: {H[m].min():.2f}…{H[m].max():.2f} m, asli {H0[m].mean():.2f} m, {int(m.sum())} titik")
for n_, g in olahraga:
    # a field and the track round it, a court and its stand: one level
    if g.area > 380 and not any(h.area > g.area + 1 and g.within(h.buffer(4)) for _, h in olahraga): paksa(n_ or "lapangan", g.buffer(1.5), None)
paksa("kolam rektorat", kolam.buffer(0.6), None)
m = titikDi(plaza); A = np.stack([np.ones(m.sum()), gx[m], gy[m]], 1); q = np.linalg.lstsq(A, H0s[m], rcond=None)[0]
paksa("plaza rektorat", plaza.buffer(1.5), lambda x, y: q[0] + q[1] * x + q[2] * y)
bebas = ~tetap
for k in range(420):  # relax the ground between the pads towards a smooth surface that still follows the relief
    L = (np.roll(H, 1, 0) + np.roll(H, -1, 0) + np.roll(H, 1, 1) + np.roll(H, -1, 1)) / 4
    T = 0.94 * L + 0.06 * H0
    T[0], T[-1], T[:, 0], T[:, -1] = H0[0], H0[-1], H0[:, 0], H0[:, -1]
    H = np.where(bebas, T, H)
lereng = np.hypot(*np.gradient(H, S)); print("lereng: median %.0f%%, 99%% di bawah %.0f%%" % tuple(100 * np.percentile(lereng, [50, 99])), "di jalan: median %.0f%%, 99%% %.0f%%" % tuple(100 * np.percentile(lereng[jalanM], [50, 99])))
for j, i in np.argwhere((lereng > 0.9))[::60]: print("  curam", int(gx[j, i]), int(gy[j, i]), round(float(lereng[j, i]), 1), end=";")
print("kemiringan maks", np.abs(np.gradient(H, S)).max().round(2), "beda dari asli", np.abs(H - H0).max().round(2))
baru = mentah.copy(); baru[:nx * ny] = np.round(H * 50).astype("<i2").ravel(); baru.tofile(ROOT / "public/nyata/medan.bin")

# ------------------------------------------------------------------ cut along the grid
PETAK = 20  # cells per coarse tile: each layer is first cut into tiles, so that every test meets a small shape
titik, indeks, awal = {}, [], []
def v(x, y):
    k = (round(x * 32), round(y * 32))
    if k not in titik: titik[k] = len(titik)
    return titik[k]
jenis = np.full((ny - 1, nx - 1), 255, np.uint8)
ubin = [(i, j, box(X0 + i * S, Y0 + j * S, X0 + min(i + PETAK, nx - 1) * S, Y0 + min(j + PETAK, ny - 1) * S)) for i in range(0, nx - 1, PETAK) for j in range(0, ny - 1, PETAK)]
def belah(g):
    """The layer cut into the tiles, halving again and again: each cut then meets an ever smaller shape."""
    out = [Polygon()] * len(ubin)
    def bagi(g, idx):
        if g.is_empty: return
        if len(idx) == 1: out[idx[0]] = shapely.intersection(g, ubin[idx[0]][2]); return
        a = np.array([ubin[k][:2] for k in idx]); s = int(np.argmax(np.ptp(a, axis=0))); t = np.median(a[:, s]); kiri = a[:, s] < t if (a[:, s] < t).any() else a[:, s] <= t
        for m in (kiri, ~kiri):
            sub = [k for k, q in zip(idx, m) if q]; b = unary_union([ubin[k][2] for k in sub]).bounds
            bagi(shapely.intersection(g, box(*b)), sub)
    bagi(g, list(range(len(ubin)))); return out
for n, nama_ in enumerate(LAPIS):
    g = hasil[nama_]; m0 = len(indeks)
    if nama_ in ("lubang", "air") or g.is_empty: awal.append([nama_, m0, 0]); continue
    potongan = belah(g)
    for (i, j, u), q in zip(ubin, potongan):
        if q.is_empty: continue
        ii, jj = np.meshgrid(np.arange(i, min(i + PETAK, nx - 1)), np.arange(j, min(j + PETAK, ny - 1)))
        ii, jj = ii.ravel(), jj.ravel()
        if abs(q.area - u.area) < 1e-6: jenis[jj, ii] = n; continue
        c = shapely.box(X0 + ii * S, Y0 + jj * S, X0 + (ii + 1) * S, Y0 + (jj + 1) * S)
        shapely.prepare(q); ar = np.where(shapely.contains(q, c), S * S, 0.0); ptg = np.full(len(c), Polygon(), object)
        tepi_ = (ar == 0) & shapely.intersects(q, c); ptg[tepi_] = shapely.intersection(c[tepi_], q); ar[tepi_] = shapely.area(ptg[tepi_])
        penuh = ar > S * S - 1e-6
        jenis[jj[penuh], ii[penuh]] = n
        # where the four corners of a square do not lie in one plane, its pieces are also cut along the fold of the ground
        sisa = (ar > 1e-3) & ~penuh; x_, y_ = X0 + ii * S, Y0 + jj * S
        lipat = sisa & (np.abs(H[jj, ii] + H[jj + 1, ii + 1] - H[jj, ii + 1] - H[jj + 1, ii]) > 0.06)
        dua = [shapely.intersection(ptg[lipat], shapely.polygons(np.stack([np.stack([x_[lipat] + a * S, y_[lipat] + b * S], -1) for a, b in sudut], 1))) for sudut in (((0, 0), (1, 0), (1, 1)), ((0, 0), (1, 1), (0, 1)))] if lipat.any() else []
        bagian = shapely.get_parts(np.concatenate([ptg[sisa & ~lipat], *dua])); bagian = bagian[shapely.get_type_id(bagian) == 3]
        if not len(bagian): continue
        t = shapely.get_parts(shapely.constrained_delaunay_triangles(bagian))
        w = shapely.get_coordinates(t).reshape(-1, 4, 2)[:, :3]
        a2 = (w[:, 1, 0] - w[:, 0, 0]) * (w[:, 2, 1] - w[:, 0, 1]) - (w[:, 2, 0] - w[:, 0, 0]) * (w[:, 1, 1] - w[:, 0, 1])
        for q3, s3 in zip(w, a2):
            if abs(s3) < 4e-4: continue
            k3 = [v(*p) for p in (q3 if s3 > 0 else q3[::-1])]
            if len(set(k3)) == 3: indeks += k3
    awal.append([nama_, m0, len(indeks) - m0])
print("titik", len(titik), "segitiga tepi", len(indeks) // 3, "sel penuh", int((jenis != 255).sum()))

# ------------------------------------------------------------------ kerbs: where a raised surface meets the asphalt
naik = unary_union([hasil[n] for n in ("andesit", "granit", "paving", "conblock", "trotoar", "beton", "rumput", "tanah", "serasah")])
def garis(g):
    if g.is_empty: return []
    if g.geom_type == "LineString": return [g]
    if g.geom_type in ("MultiLineString", "GeometryCollection"): return [q for h in g.geoms for q in garis(h)]
    return []
def rapi(gs, minimum=1.2):
    m = shapely.line_merge(unary_union(gs)) if gs else LineString()
    return [[(round(x, 2), round(y, 2)) for x, y in l.simplify(0.04).coords] for l in garis(m) if l.length > minimum]
batas = hasil["aspal"].boundary
dalam = KAMPUS.buffer(3)
kerb = rapi(garis(batas.intersection(naik.boundary.buffer(0.02)).intersection(dalam).difference(gedungSemua.buffer(0.4))), 0.3)
kerbKota = rapi(garis(batas.intersection(naik.boundary.buffer(0.02)).difference(dalam).difference(gedungSemua.buffer(0.4))), 0.3)
tepiRumput = rapi(garis(hasil["rumput"].boundary.intersection(unary_union([hasil[n] for n in ("paving", "andesit", "granit", "conblock")]).boundary.buffer(0.02))))
print("kerb", len(kerb), "kerb kota", len(kerbKota), "tepi rumput", len(tepiRumput), "panjang", round(sum(LineString(k).length for k in kerb)))

kepala = json.dumps({"lapis": awal, "titik": len(titik), "indeks": len(indeks), "kisi": [X0, Y0, S, nx, ny], "kerb": kerb, "kerbKota": kerbKota, "tepiRumput": tepiRumput,
                     "danau": [{"z": round(muka[n_], 2), "p": [[round(x, 1), round(y, 1)] for x, y in g.simplify(0.3).exterior.coords[:-1]]} for n_, g in danau],
                     "kali": [{"w": w, "p": [[round(x, 1), round(y, 1), round(float(t), 2)] for (x, y), t in zip(q, z)]} for w, q, z in dasarKali],
                     "selokan": [[[round(x, 1), round(y, 1)] for x, y in p] for _, p in SELOKAN]}, separators=(",", ":")).encode()
kepala += b" " * (-len(kepala) % 4)
with open(ROOT / "public/nyata/tapak.bin", "wb") as f:
    f.write(np.array([len(kepala)], "<u4").tobytes()); f.write(kepala)
    f.write((np.array(sorted(titik, key=titik.get), np.int32)).astype("<i2").tobytes()); f.write(np.array(indeks, "<u4").tobytes()); f.write(jenis.tobytes())
print("tapak.bin", (ROOT / "public/nyata/tapak.bin").stat().st_size // 1024, "KiB")

if len(sys.argv) > 1 and sys.argv[1].endswith(".png"):
    from PIL import Image, ImageDraw
    W = dict(lubang="#000", air="#39c", lapangan="#c4f", trek="#f60", andesit="#889", granit="#557", aspal="#333", paving="#a65", conblock="#ca8", trotoar="#dc9", beton="#ccc", rumput="#5b4", tanah="#a86", serasah="#363", kota="#987")
    k = 2; im = Image.new("RGB", (int((X1 - X0) * k), int((Y1 - Y0) * k))); d = ImageDraw.Draw(im)
    P = lambda p: [((x - X0) * k, (Y1 - y) * k) for x, y in p]
    for j, i in np.argwhere(jenis != 255):
        x, y = P([(X0 + i * S, Y0 + (j + 1) * S)])[0]; d.rectangle((x, y, x + S * k, y + S * k), fill=W[LAPIS[jenis[j, i]]])
    T = list(titik)
    for n, m0, m in awal:
        for q in range(m0, m0 + m, 3): d.polygon(P([(T[indeks[q + z]][0] / 32, T[indeks[q + z]][1] / 32) for z in range(3)]), fill=W[n])
    for g in shapely.get_parts(hasil["air"]): d.polygon(P(g.exterior.coords), fill=W["air"])
    for g in shapely.get_parts(gedungSemua): d.line(P(g.exterior.coords), fill="#fff", width=1)
    for l in kerb: d.line(P(l), fill="#ff0", width=1)
    im.save(sys.argv[1]); print(sys.argv[1], im.size)
