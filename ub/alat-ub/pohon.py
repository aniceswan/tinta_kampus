#!/usr/bin/env python3
"""Daftar pohon peta realistis: public/nyata/pohon.json, baris [x, y, jari-jari tajuk, tinggi, jenis].

    python3 alat-ub/pohon.py tajuk.json keras.json

`tajuk.json` adalah hasil pengamatan tajuk dari citra udara (Esri World Imagery, tidak ikut disimpan di sini): titik
tengah tajuk (m), jari-jari, dan warna rata-ratanya. Batangnya dijauhkan dari gedung, aspal, sungai dan lapangan.
Jenisnya ditebak dari warna dan letaknya: sawit berderet di tepi hampir semua jalan kampus.
"""
import json, math, random, sys
from pathlib import Path
import numpy as np, shapely
from shapely.geometry import Point, Polygon, box
from shapely.ops import nearest_points, unary_union

ROOT = Path(__file__).resolve().parent.parent
arg = sys.argv[1]; sys.argv = [sys.argv[0], sys.argv[2]]      # tapak.py reads the ground cover
src = (ROOT / "alat-ub/tapak.py").read_text()
G = {"__name__": "tapak", "__file__": str(ROOT / "alat-ub/tapak.py")}
exec(compile(src[: src.index("# ------------------------------------------------------------------ terrain with flat pads")], "tapak", "exec"), G)
hasil, gedungSemua, KAMPUS, hutan, DUNIA = G["hasil"], G["gedungSemua"], G["KAMPUS"], G["hutan"], G["DUNIA"]
JENIS = ["rindang", "kecil", "perak", "cemara", "sawit", "palem", "flamboyan", "kuning", "bungur", "trembesi", "pisang", "bambu", "perdu", "raksasa", "palemraja", "glodokan", "ketapang"]
J = {n: i for i, n in enumerate(JENIS)}
acak = random.Random(11)

KAWASAN = G["KAMPUS"].buffer(6)
JALAN_KAMPUS = hasil["aspal"].intersection(G["KAMPUS"].buffer(2))
VETERAN = unary_union(G["raya"])
# open ground of the landmarks: the clock's round plaza, the lawn's two monuments, the Veteran gate, the statue, FKG's forecourt
TERBUKA = unary_union([Point(-6, -77).buffer(18.6), Point(-93, -62).buffer(3), box(-109, -77, -101, -63), Point(-103, -51).buffer(5), box(-150, -472, -106, -430), Point(-123, -490).buffer(6),
                       box(-37, -400, -4, -344), Point(-234, 559).buffer(5), Point(-94, 139).buffer(8), G["rektorat"].buffer(-9)])
larang = unary_union([gedungSemua.buffer(1.1), hasil["aspal"].buffer(0.55), hasil["air"].buffer(0.8), hasil["lapangan"].buffer(1.2), TERBUKA])
shapely.prepare(larang)
boleh = DUNIA.difference(larang)
out, titik = [], []


def dekat(x, y, d): return any(abs(a - x) < d and abs(b - y) < d and math.hypot(a - x, b - y) < d for a, b in titik)


def pasang(j, x, y, r, t):
    out.append([round(x, 1), round(y, 1), round(r, 1), round(t, 1), J[j]]); titik.append((x, y))


buang = 0
tajuk = sorted(json.loads(Path(arg).read_text()), key=lambda q: -q[2])
for x, y, r, cr, cg, cb, kasar in tajuk:
    P = Point(x, y)
    if not DUNIA.buffer(-3).contains(P): continue
    r = min(r, 11)
    lum = (cr + cg + cb) / 3
    jenuh = (2 * cg - cr - cb) / (cr + cg + cb + 1)
    kampus = KAWASAN.contains(P); dJalan = JALAN_KAMPUS.distance(P); dRaya = VETERAN.distance(P)
    if r < (1.9 if kampus else 2.4): buang += 1; continue
    # small green spots over a roof are reflections, not trees
    if gedungSemua.contains(P) and gedungSemua.boundary.distance(P) > (3.4 if r > 4 else 2): buang += 1; continue
    diHutan = not kampus and hasil["serasah"].contains(P)
    t = min(26, max(4.5, (5.4 + 1.75 * r) * (1.16 if diHutan else 1) * acak.uniform(0.9, 1.12)))
    j = "rindang" if r >= 3.6 else "kecil"
    if kampus:
        # oil palms stand in rows along nearly every road of the campus; seen from above they are bluer and darker than other trees
        if 2.3 < r < 6.4 and dJalan < 11 and acak.random() < (0.72 if jenuh < 0.22 else 0.4): j, r, t = "sawit", acak.uniform(3.9, 4.8), acak.uniform(9, 12.5)
        elif 2.0 < r < 3.4 and dJalan < 10 and acak.random() < 0.18: j, r, t = "palemraja", acak.uniform(2.7, 3.3), acak.uniform(11, 15)
        elif r > 7.2: j = acak.choice(["trembesi", "trembesi", "rindang"]); t = min(t, 19)
        elif lum > 74 and jenuh > 0.24 and r > 3: j = acak.choice(["trembesi", "ketapang", "rindang"])
        elif 3.6 <= r < 6 and acak.random() < 0.12: j = "ketapang"
        elif r < 3.6 and acak.random() < 0.22: j = "palem"
    elif dRaya < 7 and r < 5: j, r, t = "glodokan", acak.uniform(1.5, 2.0), acak.uniform(11, 16)
    elif not diHutan and r < 4.2: j = acak.choice(["kecil", "kecil", "kecil", "palem", "pisang", "perdu"])
    elif diHutan and acak.random() < 0.16: j, r = "bambu", max(r, 3)
    elif r > 7.4 and acak.random() < 0.5: j = "trembesi"
    if j == "palem": t, r = acak.uniform(6, 10), 2.4
    if j == "pisang": t, r = acak.uniform(3, 4.5), 1.8
    if j == "perdu": t, r = acak.uniform(1.6, 3), min(r, 1.8)
    p, ny = P, y
    if larang.contains(p):
        q = nearest_points(p, boleh)[1]
        if p.distance(q) > (6 if r > 3.6 else 3): buang += 1; continue
        d = max(p.distance(q), 1e-6); x, ny = q.x + (q.x - p.x) / d * 0.3, q.y + (q.y - p.y) / d * 0.3
    if dekat(x, ny, 1.8 if r < 4 else 3.2): buang += 1; continue
    pasang(j, x, ny, r, t)
n0 = len(out)
(ROOT / "public/nyata/pohon.json").write_text(json.dumps({"jenis": JENIS, "pohon": out}, separators=(",", ":")))
from collections import Counter
print(len(out), "pohon,", len(out) - n0, "di luar citra, dibuang", buang, Counter(JENIS[q[4]] for q in out))
d = [q for q in out if KAMPUS.contains(Point(q[0], q[1]))]
print("di kampus", len(d), Counter(JENIS[q[4]] for q in d))
