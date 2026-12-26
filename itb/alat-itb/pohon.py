#!/usr/bin/env python3
"""Daftar pohon peta realistis: public/nyata/pohon.json, baris [x, y, jari-jari tajuk, tinggi, jenis].

    python3 alat-itb/pohon.py tajuk.json

`tajuk.json` adalah hasil pengamatan tajuk dari citra udara (Esri World Imagery, tidak ikut disimpan di sini): titik
tengah tajuk (m), jari-jari, dan warna rata-ratanya. Di citra itu benda tinggi rebah ke selatan sekitar 0,42 kali
tingginya, jadi batangnya digeser balik ke utara, lalu dijauhkan dari gedung, aspal, kolam dan lapangan. Jenisnya
ditebak dari warna dan letaknya; pohon yang dikenal dari foto ditulis tangan di KHUSUS.
"""
import json, math, random, sys
from pathlib import Path
import numpy as np, shapely
from shapely.geometry import Point, Polygon, box
from shapely.ops import nearest_points, unary_union

ROOT = Path(__file__).resolve().parent.parent
sys.argv, arg = [sys.argv[0]], sys.argv[1]
src = (ROOT / "alat-itb/tapak.py").read_text()
G = {"__name__": "tapak", "__file__": str(ROOT / "alat-itb/tapak.py")}
exec(compile(src[: src.index("# ------------------------------------------------------------------ terrain with flat pads")], "tapak", "exec"), G)
hasil, gedungSemua, KAMPUS, hutan, DUNIA = G["hasil"], G["gedungSemua"], G["KAMPUS"], G["hutan"], G["DUNIA"]
JENIS = ["rindang", "kecil", "perak", "cemara", "pinus", "palem", "flamboyan", "kuning", "bungur", "trembesi", "pisang", "bambu", "perdu", "raksasa"]
J = {n: i for i, n in enumerate(JENIS)}
acak = random.Random(11)

# trees known from photographs and seen one by one in the image: (jenis, x, y, tajuk, tinggi)
KHUSUS = [
    ("cemara", -14.6, 38.5, 3.3, 27), ("cemara", 9.4, 37.5, 2.9, 23), ("cemara", -18.6, 135.5, 2.9, 22), ("cemara", 10.8, 130.5, 3.0, 25),
    ("cemara", -20.0, 99.5, 2.5, 18), ("cemara", 13.8, 97.0, 2.4, 17),
    ("flamboyan", -122.5, -157.5, 11.0, 13), ("kuning", -229.5, -108.0, 8.2, 12),
    ("bungur", -61.5, 282.6, 4.6, 11), ("bungur", -51.0, 282.8, 4.2, 10), ("bungur", -39.0, 282.6, 4.8, 11.5), ("bungur", -29.0, 282.8, 3.8, 9.5),
    ("palem", 14.2, 284.0, 2.5, 9), ("palem", 15.0, 289.5, 2.5, 10), ("palem", 14.4, 295.0, 2.4, 8.5), ("palem", 20.5, 281.5, 2.5, 9.5), ("palem", 27.0, 281.0, 2.4, 8), ("palem", 33.5, 281.2, 2.5, 9),
    ("palem", -119.5, 300.5, 2.3, 8), ("palem", -119.8, 311.0, 2.4, 9), ("palem", -16.8, 344.0, 2.5, 7), ("palem", 10.8, 343.0, 2.5, 7.5), ("palem", 62.5, 146.8, 2.3, 8), ("palem", 24.0, 166.8, 2.2, 7),
    ("palem", -152.0, 251.5, 2.2, 7), ("palem", -151.0, 160.0, 2.4, 8), ("palem", -31.5, -143.5, 2.4, 8), ("palem", 37.0, -143.0, 2.3, 7.5), ("palem", 140.0, -101.5, 2.4, 8),
    # the Boulevard: two rows of old trees in the raised beds on either side
    *[("raksasa", x + dx, y + dy, r, t) for y, r, t in [(-131, 8.4, 23), (-119, 8.0, 24), (-107, 8.6, 25), (-95, 7.8, 23), (-70, 8.2, 24), (-58.5, 8.4, 25), (-47.5, 7.8, 23), (-38, 6.8, 20)] for x, dx, dy in [(-9.4, 0, 0), (14.8, 0, 1.6)]],
    *[("raksasa", x, y, r, t) for x, y, r, t in [(-17.5, -125, 7.6, 21), (-17.8, -112, 7.4, 22), (-17.0, -100, 7.2, 21), (22.5, -116, 7.2, 21), (22.8, -104, 7.0, 20)]],
]
khususBox = [box(-21, -138, -5, -31), box(9.5, -138, 24, -33)]  # beds planted above: skip what the image found there

larang = unary_union([gedungSemua.buffer(1.0), hasil["aspal"].buffer(0.45), hasil["air"].buffer(0.8), hasil["lapangan"].buffer(1.2), hasil["trek"].buffer(1.0), hasil["lubang"].buffer(0.6),
                      box(-3.9, -146, 9.3, -24), box(-12.9, -217.3, -0.2, -163), box(9.8, -213, 17.9, -163), G["poly"]([(-110, 493), (-39, 493), (-39, 602.5), (-110, 602.5)]).buffer(-1),
                      box(-10.0, 38, 3.4, 128), box(-14.5, 168.2, -13.2, 254), box(7.0, 168, 10.2, 254), box(-10.4, 281, 3, 364)])
shapely.prepare(larang)
boleh = DUNIA.difference(larang)
out, titik = [], []


def dekat(x, y, d): return any(abs(a - x) < d and abs(b - y) < d and math.hypot(a - x, b - y) < d for a, b in titik)


def pasang(j, x, y, r, t):
    out.append([round(x, 1), round(y, 1), round(r, 1), round(t, 1), J[j]]); titik.append((x, y))


for j, x, y, r, t in KHUSUS: pasang(j, x, y, r, t)
buang = 0
tajuk = sorted(json.loads(Path(arg).read_text()), key=lambda q: -q[2])
for x, y, r, cr, cg, cb, kasar in tajuk:
    if r > 11: r = 11
    lum = (cr + cg + cb) / 3
    jenuh = (2 * cg - cr - cb) / (cr + cg + cb + 1)
    diHutan = hutan.contains(Point(x, y))
    kampus = KAMPUS.contains(Point(x, y))
    if r < (2.0 if kampus else 2.4): buang += 1; continue
    # height grows with the crown; forest trees stand taller for their width
    t = min(25, max(4.5, (5.2 + 1.75 * r) * (1.22 if diHutan else 1) * acak.uniform(0.9, 1.12)))
    j = "rindang" if r >= 3.4 else "kecil"
    if -28 < x < 22 and 160 < y < 262: j, t = "perak", min(t, 9.5); r = min(r, 4.6)
    elif jenuh < 0.105 and lum > 62 and r > 2.2 and kampus: j, t = "perak", min(t, 10)
    # the rows of conifers along Jalan II
    elif kampus and -6 < y < 14 and (-186 < x < -40 or 32 < x < 190) and r < 8.5: j, t, r = "cemara", acak.uniform(15, 21), min(r, 3.4)
    elif lum > 78 and jenuh > 0.2 and r > 5: j = "trembesi"
    elif r > 7.4 and acak.random() < 0.4: j = "trembesi"
    if not kampus and not diHutan and r < 4.2: j = acak.choice(["kecil", "kecil", "kecil", "palem", "pisang", "perdu"])
    if diHutan and acak.random() < 0.06: j, r = "bambu", max(r, 3)
    if j == "palem": t, r = acak.uniform(6, 11), 2.4
    if j == "pisang": t, r = acak.uniform(3, 4.5), 1.8
    if j == "perdu": t, r = acak.uniform(1.6, 3), min(r, 1.8)
    ny = y + 0.42 * 0.66 * t if j != "perdu" else y + 0.4
    p = Point(x, ny)
    if any(b.contains(p) for b in khususBox): continue
    if larang.contains(p):
        q = nearest_points(p, boleh)[1]
        if p.distance(q) > (5.5 if r > 4 else 2.6): buang += 1; continue
        d = max(p.distance(q), 1e-6); x, ny = q.x + (q.x - p.x) / d * 0.25, q.y + (q.y - p.y) / d * 0.25
    if dekat(x, ny, 1.7 if r < 4 else 2.6): buang += 1; continue
    pasang(j, x, ny, r, t)
# beyond the image: the forest and the town go on
n0 = len(out)
kota = hasil["kota"].union(hasil["tanah"])
for g, jarak, js in [(hutan.difference(box(-360, -400, 360, 640)), 8.5, ["rindang", "rindang", "trembesi", "kecil", "bambu"]), (kota.difference(box(-360, -400, 360, 640)), 21, ["kecil", "rindang", "palem", "pisang", "kecil"])]:
    x0, y0, x1, y1 = g.bounds; shapely.prepare(g)
    for i in range(int((x1 - x0) / jarak) + 1):
        for k in range(int((y1 - y0) / jarak) + 1):
            x, y = x0 + (i + acak.random()) * jarak, y0 + (k + acak.random()) * jarak
            if not g.contains(Point(x, y)) or larang.contains(Point(x, y)) or not DUNIA.buffer(-3).contains(Point(x, y)): continue
            j = acak.choice(js); r = acak.uniform(3.5, 7) if j in ("rindang", "trembesi") else acak.uniform(1.8, 3.2)
            t = 6 + 1.9 * r if j in ("rindang", "trembesi") else acak.uniform(4, 9)
            pasang(j, x, y, r, t)
(ROOT / "public/nyata/pohon.json").write_text(json.dumps({"jenis": JENIS, "pohon": out}, separators=(",", ":")))
from collections import Counter
print(len(out), "pohon,", len(out) - n0, "di luar citra, dibuang", buang, Counter(JENIS[q[4]] for q in out))
d = [q for q in out if KAMPUS.contains(Point(q[0], q[1]))]
print("di kampus", len(d), Counter(JENIS[q[4]] for q in d))
