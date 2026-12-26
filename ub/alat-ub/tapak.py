#!/usr/bin/env python3
"""Permukaan tanah kampus untuk peta realistis: aspal, paving, rumput, lapangan, beton, tanah, serasah, serta kerb.

    python3 alat-ub/tapak.py KERAS.json [pratinjau.png] [--ulang]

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
X0, Y0, X1, Y1, S = -540, -600, 540, 600, 3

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
rektorat = unary_union([poly(a["p"]) for a in D["areas"] if a["k"] == "lapangan" and "Rektorat" in a.get("n", "")])
bola = unary_union([poly(a["p"]) for a in D["areas"] if a["k"] == "lapangan" and "Bola" in a.get("n", "")])
lapangan = unary_union([poly(a["p"]) for a in D["areas"] if a["k"] == "lapangan" and not re.search("Rektorat|Bola", a.get("n", "")) and poly(a["p"]).area < 2500])
BUNDARAN = Point(-6, -77)
PULAU = BUNDARAN.buffer(17.6, resolution=32)
keras, coklat, teduh = ukur("keras").buffer(0.6).buffer(-0.6), ukur("coklat").buffer(0.6).buffer(-0.6), ukur("teduh")
apron = gedungKampus.buffer(1.6, join_style=2).difference(gedungKampus)
halamanFkg = poly([(-37, -360), (-1, -364), (-8.6, -399), (-37, -397)])
tepiRaya = unary_union(raya).buffer(2.3, resolution=6).difference(unary_union(raya))
sungai = unary_union([jalur(r["p"], 11, 2) for r in D["rivers"]]) if D["rivers"] else Polygon()
G = dict.fromkeys(LAPIS, Polygon())
G["air"] = sungai.difference(KAMPUS)
G["lapangan"] = lapangan
G["aspal"] = aspal.difference(PULAU)
G["paving"] = unary_union([unary_union(kaki), keras.difference(taman)]).union(PULAU)
G["conblock"] = unary_union(petakParkir + [halamanFkg]).union(coklat.intersection(KAMPUS).difference(rektorat))
G["trotoar"] = tepiRaya
G["beton"] = apron.union(gedungKampus.buffer(-0.6))
G["rumput"] = unary_union([rektorat, bola])
G["serasah"] = unary_union([g for g in shapely.get_parts(teduh.simplify(1.2)) if KAMPUS.intersects(g) or g.area > 700] + [hutan]).difference(unary_union([rektorat, bola]))
G["tanah"] = Polygon()
hijauLuar = taman.difference(KAMPUS)
sisaKampus = KAMPUS.union(hijauLuar)
hasil, terpakai = {}, Polygon()
URUT = ["air", "lapangan", "aspal", "beton", "paving", "conblock", "trotoar", "rumput", "serasah"]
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
asli = ROOT / "alat-ub/.medan-mentah.npy"
if asli.exists() and "--ulang" not in sys.argv: H0 = np.load(asli)
else: H0 = mentah[:nx * ny].reshape(ny, nx).astype(np.float64) / 50; np.save(asli, H0)
gx, gy = np.meshgrid(np.arange(nx) * float(S) + X0, np.arange(ny) * float(S) + Y0)
pts = shapely.points(gx.ravel(), gy.ravel())
# The open elevation data (30 m) still carries roofs and tree tops: over the built-up plateau it is smoothed much harder than
# in the valley of the Brantas, whose sides are real.
halus = nd.gaussian_filter(H0, 60 / S, mode="nearest")
dataran = shapely.contains(shapely.prepare(KAMPUS.buffer(20)) or KAMPUS.buffer(20), pts).reshape(H0.shape).astype(float)
w = np.clip(nd.gaussian_filter(dataran, 22 / S) * 1.15, 0, 1); tepi = np.minimum.reduce([gx - X0, X1 - gx, gy - Y0, Y1 - gy]); w *= np.clip(tepi / 60, 0, 1)
H0 = H0 * (1 - w) + halus * w
H, tetap = H0.copy(), np.zeros(H0.shape, bool)
kelompok = unary_union([g.buffer(2.2, join_style=2) for b, g in gedung if g.area > 60])
for g in (kelompok.geoms if kelompok.geom_type == "MultiPolygon" else [kelompok]):
    m = shapely.contains(g, pts).reshape(H.shape)
    # long groups of buildings on a slope keep most of it: their plinths take up the rest
    if m.any(): H[m] = np.mean(H0[m]) if g.area < 2600 else 0.55 * H0[m] + 0.45 * np.mean(H0[m]); tetap |= m
for b, g in gedung:   # and each campus building stands level, even in a group
    if b["c"] and g.area > 60:
        m = shapely.contains(g.buffer(1.5, join_style=2), pts).reshape(H.shape)
        if m.any(): H[m] = np.mean(H0[m]); tetap |= m
def paksa(nama_, g, f):
    """Heights set by hand: f(x, y), or None for the mean of the ground there."""
    global H, tetap
    m = shapely.contains(g, pts).reshape(H.shape)
    H[m] = np.mean(H0[m]) if f is None else f(gx[m], gy[m]); tetap |= m
    print(f"  {nama_}: {H[m].min():.2f}…{H[m].max():.2f} m, asli {H0[m].mean():.2f} m, {int(m.sum())} titik")
paksa("Bundaran Tugu", BUNDARAN.buffer(25), None)
paksa("Lapangan Rektorat", rektorat.buffer(1.5).difference(BUNDARAN.buffer(26)), lambda x, y: np.polyval(np.polyfit(gx[m0], H0[m0], 1), x)) if (m0 := shapely.contains(rektorat, pts).reshape(H.shape)).any() else None
paksa("halaman FKG", halamanFkg.buffer(1), None)
bebas = ~tetap
for k in range(420):  # relax the ground between the pads towards a smooth surface that still follows the relief
    L = (np.roll(H, 1, 0) + np.roll(H, -1, 0) + np.roll(H, 1, 1) + np.roll(H, -1, 1)) / 4
    T = 0.93 * L + 0.07 * H0
    T[0], T[-1], T[:, 0], T[:, -1] = H0[0], H0[-1], H0[:, 0], H0[:, -1]
    H = np.where(bebas, T, H)
print("kemiringan maks", np.abs(np.gradient(H, S)).max().round(2), "beda dari asli", np.abs(H - H0).max().round(2))
baru = mentah.copy(); baru[:nx * ny] = np.round(H * 50).astype("<i2").ravel(); baru.tofile(ROOT / "public/nyata/medan.bin")

# ------------------------------------------------------------------ cut along the grid
PETAK = 20  # cells per coarse tile: each layer is first cut into tiles, so that every test meets a small shape
titik, indeks, awal = {}, [], []
def v(x, y):
    k = (round(x * 50), round(y * 50))
    if k not in titik: titik[k] = len(titik)
    return titik[k]
jenis = np.full((ny - 1, nx - 1), 255, np.uint8)
ubin = [(i, j, box(X0 + i * S, Y0 + j * S, X0 + min(i + PETAK, nx - 1) * S, Y0 + min(j + PETAK, ny - 1) * S)) for i in range(0, nx - 1, PETAK) for j in range(0, ny - 1, PETAK)]
for n, nama_ in enumerate(LAPIS):
    g = hasil[nama_]; m0 = len(indeks)
    if nama_ in ("lubang", "air") or g.is_empty: awal.append([nama_, m0, 0]); continue
    potongan = shapely.intersection(g, np.array([u for _, _, u in ubin], object))
    for (i, j, u), q in zip(ubin, potongan):
        if q.is_empty: continue
        ii, jj = np.meshgrid(np.arange(i, min(i + PETAK, nx - 1)), np.arange(j, min(j + PETAK, ny - 1)))
        ii, jj = ii.ravel(), jj.ravel()
        if abs(q.area - u.area) < 1e-6: jenis[jj, ii] = n; continue
        c = shapely.box(X0 + ii * S, Y0 + jj * S, X0 + (ii + 1) * S, Y0 + (jj + 1) * S)
        ptg = shapely.intersection(c, q); ar = shapely.area(ptg)
        penuh = ar > S * S - 1e-6
        jenis[jj[penuh], ii[penuh]] = n
        bagian = shapely.get_parts(ptg[(ar > 1e-3) & ~penuh]); bagian = bagian[shapely.get_type_id(bagian) == 3]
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

kepala = json.dumps({"lapis": awal, "titik": len(titik), "indeks": len(indeks), "kisi": [X0, Y0, S, nx, ny], "kerb": kerb, "kerbKota": kerbKota, "tepiRumput": tepiRumput}, separators=(",", ":")).encode()
kepala += b" " * (-len(kepala) % 4)
with open(ROOT / "public/nyata/tapak.bin", "wb") as f:
    f.write(np.array([len(kepala)], "<u4").tobytes()); f.write(kepala)
    f.write((np.array(sorted(titik, key=titik.get), np.int32)).astype("<i2").tobytes()); f.write(np.array(indeks, "<u4").tobytes()); f.write(jenis.tobytes())
print("tapak.bin", (ROOT / "public/nyata/tapak.bin").stat().st_size // 1024, "KiB")

if len(sys.argv) > 1 and sys.argv[1].endswith(".png"):
    from PIL import Image, ImageDraw
    W = dict(lubang="#000", air="#39c", lapangan="#c4f", trek="#f60", andesit="#889", granit="#557", aspal="#333", paving="#a65", conblock="#ca8", trotoar="#dc9", beton="#ccc", rumput="#5b4", tanah="#a86", serasah="#363", kota="#987")
    k = 3; im = Image.new("RGB", (int((X1 - X0) * k), int((Y1 - Y0) * k))); d = ImageDraw.Draw(im)
    P = lambda p: [((x - X0) * k, (Y1 - y) * k) for x, y in p]
    for j, i in np.argwhere(jenis != 255):
        x, y = P([(X0 + i * S, Y0 + (j + 1) * S)])[0]; d.rectangle((x, y, x + S * k, y + S * k), fill=W[LAPIS[jenis[j, i]]])
    T = list(titik)
    for n, m0, m in awal:
        for q in range(m0, m0 + m, 3): d.polygon(P([(T[indeks[q + z]][0] / 50, T[indeks[q + z]][1] / 50) for z in range(3)]), fill=W[n])
    for g in shapely.get_parts(hasil["air"]): d.polygon(P(g.exterior.coords), fill=W["air"])
    for g in shapely.get_parts(gedungSemua): d.line(P(g.exterior.coords), fill="#fff", width=1)
    for l in kerb: d.line(P(l), fill="#ff0", width=1)
    im.save(sys.argv[1]); print(sys.argv[1], im.size)
