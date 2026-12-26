#!/usr/bin/env python3
"""Permukaan tanah kampus untuk peta realistis: aspal, paving, andesit, rumput, lapangan, beton, tanah, serta kerb.

    python3 alat-itb/tapak.py [pratinjau.png]

Bentuknya dari OpenStreetMap (src/kampus/data/osm.ts, dibuat kampus.py) ditambah bentuk yang tak ada di OSM (pelataran
gerbang, Boulevard, kerb, taman) yang diukur dari citra udara dan foto. Hasilnya public/nyata/tapak.bin:
bidang yang sudah dipotong mengikuti kisi tanah 3 m (medan.py) sehingga menempel rata di atasnya, dan medan.bin yang
tapak gedung, lapangan serta kolamnya sudah diratakan. Tiap daerah punya satu lapis bahan; urutannya di LAPIS.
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
X0, Y0, X1, Y1, S = -450, -510, 450, 750, 3
TENGAH_Y = 120  # vertices are stored in units of 2 cm from (0, 120), so they fit 16 bits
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


# ------------------------------------------------------------------ the southern axis
# The plaza between the Campus Centers and the Boulevard lie in a frame of their own: u east, v north, origin in the middle of the
# Information Center, turned by 0.029 rad. The numbers are those of src/kampus/nyata/alun.ts.
AC, AS = math.cos(0.029), math.sin(0.029)
def pa(u, v): return (-1.9 + u * AC - v * AS, -7.1 + u * AS + v * AC)
def uv(x, y): p, q = x + 1.9, y + 7.1; return p * AC + q * AS, q * AC - p * AS
def alun(p): return poly([pa(u, v) for u, v in p])
def duaSisi(p): return [alun(p), alun([(-u, v) for u, v in reversed(p)])]
tepiBlv = lambda v: float(np.interp(v, [-65, -61, -45, -24], [5.2, 5.0, 4.5, 4.4]))   # half width of the Boulevard's paving
def kakiUndak(d):
    """Foot of the slanting steps moved d metres under them: the stone corner, a straight line, an arc of 5 m, along the axis."""
    t = 0.7571 * d / 0.6532
    return [(14.6 + 0.6532 * d + 0.7571 * t, -10.3), (5.93 + 0.6532 * d, -17.78 - 0.7571 * d)] + [(9.196 + math.cos(g) * (5 - d), -21.566 + math.sin(g) * (5 - d)) for g in np.linspace(2.2826, math.pi, 9)] + [(4.196 + d, -24.5)]
VB = [-24.5, -30, -37, -45, -53, -61, -65]
# lower court (up to the feet of the steps), Boulevard with its pebble strips, upper plaza up to Jalan III
pelataranBawah = duaSisi([(0, -7.1), (0, -24.5), *reversed(kakiUndak(0.3)), (14.6, -8.95), (11.65, -8.95), (11.65, -7.1)])
blvPaving = alun([(tepiBlv(v) + 1.2, v) for v in reversed(VB)] + [(-tepiBlv(v) - 1.2, v) for v in VB])
pelataranAtas = alun([(-14.4, -0.47), (14.4, -0.47), (14.4, 24), (-14.4, 24)])
# built by hand in halaman/alun.ts: the two flights with their walls and ramps, the pavilion's floor, the sunken yards before the basements
lubangAlun = [alun([(-14.4, -7.47), (14.4, -7.47), (14.4, -0.47), (-14.4, -0.47)]), Point(pa(0, 0)).buffer(7.05, resolution=24), *duaSisi([(0, 0), (0, -7.47), (3.4, -7.47), *[(8.24 * math.cos(g), 8.24 * math.sin(g)) for g in np.linspace(-1.13, 1.1432, 40)]]),
              *duaSisi([(22.65, -14.6), (67.3, -14.6), (67.3, -7.6), (22.65, -7.6)])]

# ------------------------------------------------------------------ roads
nama = lambda r: r.get("n", "")
diKampus = lambda r: KAMPUS.buffer(6).contains(LineString(r["p"]).interpolate(0.5, normalized=True))
aspal, aspalKampus, kota = [], [], []
LEBAR = {"Jalan Skanda": 6.3, "Jalan Tamansari": 8.6, "Jalan Ir. H. Djuanda": 6.3, "Jalan Ganesha": 9.5, "Jalan II ITB": 6.4, "Jalan IV ITB": 6.6, "Jalan V ITB": 8.4, "Jalan G ITB": 6.4, "Jalan D ITB": 5.2, "Jalan X ITB": 5.4,
         "Jalan F ITB": 5.6, "Jalan E ITB": 5.6, "Jalan C ITB": 5.4, "Jalan I ITB": 5.6, "Jalan H ITB": 5.4, "Jalan VI ITB": 4.6, "Jalan III ITB": 4.6}
JALUR_LAIN = {"primary", "secondary", "tertiary", "unclassified", "residential", "primary_link", "living_street"}
boulevard = lambda r: r["k"] == "service" and all(0.5 < p[0] < 4.5 and -161.5 < p[1] < -20 for p in r["p"])
selatanBasket = lambda r: r["k"] == "service" and [-25.6, -82.0] in [list(p) for p in r["p"]]
# The roads round the southern gardens, edge by edge from the orthophoto: "Jalan II" of the map with its parking lanes, wider than
# OSM's line and without pavements, and the two side roads with the crossing roads that lead from them to the Boulevard.
JALAN2 = poly([(-241, 11.1), (-225, 11.2), (-215, 11.35), (-192, 11.9), (-184.5, 12.2), (-161, 12.5), (-140.1, 12.9), (-140, 8), (-120, 8.2), (-100, 8.5), (-70, 8.75), (-50, 8.95), (-42, 9.1), (-15, 9.9), (11.4, 10.7), (33, 11.1), (45, 11.55), (57.5, 11.9), (66, 12.15), (79, 12.3), (84, 12.6), (88.5, 16), (129.2, 16.4),
               (129.2, 22.9), (121.5, 23), (110, 23.6), (85.5, 23.6), (84.5, 22.3), (79, 22), (66, 21.6), (50, 21.15), (33, 20.7), (0, 19.7), (-15, 19.4), (-42, 18.9), (-70, 18.2), (-90, 17.6), (-125, 17), (-160, 16.9), (-184, 16.8), (-190, 16.7), (-206, 16.5), (-225, 16.1), (-241, 15.8)])
SISI_BARAT = poly([(-77.6, 10), (-77.5, -3), (-78.3, -10), (-78.5, -15), (-78, -20), (-76.9, -30), (-76.6, -40), (-76.5, -60), (-76.6, -70), (-77.1, -75), (-76.7, -77.5), (-75.7, -80.2), (-74.1, -82.8), (-72.2, -84.7), (-70, -86.4), (-67.2, -87.8), (-64, -88.45), (-61.5, -88.55), (-59, -88.4), (-53, -87.95), (-47, -87.7), (-40, -87.3), (-25, -87.2), (-14, -87.6),
                   (-14, -82.2), (-28, -82.6), (-50, -82.9), (-55, -83.1), (-60, -83.3), (-64.5, -83.15), (-66.9, -82.6), (-69, -81.2), (-70.6, -79.6), (-72.1, -77), (-72.65, -75), (-72.6, -70), (-72.4, -60), (-72, -50), (-71.4, -40), (-71.3, -30), (-72, -25), (-72.8, -20), (-73.5, -15), (-73.3, -10), (-72.8, -3), (-72.9, 10)])
SISI_TIMUR = poly([(66.4, 13), (66.5, 0), (66.3, -10), (66.8, -20), (67.1, -25), (67.6, -35), (68, -45), (68.1, -60), (67.9, -68), (66.4, -73), (62.5, -76.2), (57, -77.2), (50, -77.5), (35, -77.9), (14, -78.0), (14, -83.1), (35, -82.7), (50, -82.2), (57, -81.9), (62, -81.4), (67.5, -79.6), (71.2, -75), (72.8, -68), (72.8, -60), (72.5, -45), (72.3, -35), (71.2, -25), (70.3, -20), (70.1, -10), (70.4, 0), (70.4, 13)])
# car parks: the paved one south-west of the courts with its lane round a green island, the bays on either side of the eastern road
PARKIR_BARAT = poly([(-47, -87.4), (-40.2, -87.1), (-40.3, -90), (-40.8, -92.5), (-42.2, -95.2), (-43.2, -97.3), (-45.8, -100.2), (-47.8, -101), (-47.8, -105.2), (-73.9, -105.2), (-73.9, -89.4), (-55.6, -89.3), (-55.3, -93), (-54.9, -98), (-54, -100), (-51.6, -99.2), (-49.6, -97), (-48, -93.6), (-47.3, -90.6)])
TELUK_TIMUR = [box(72, -48.2, 77.2, -31), poly([(68.2, -29.4), (57.6, -30.4), (57.6, -37.4), (63.6, -38.4), (63.8, -50), (68.4, -50)])]
sisiTimur = lambda r: r["k"] == "service" and [73.5, -73.1] in [list(p) for p in r["p"]]
for r in D["roads"]:
    if boulevard(r) or r.get("c"): continue
    if nama(r) == "Jalan X ITB": continue      # blocks, not asphalt: see jalanX
    if selatanBasket(r): aspalKampus += [SISI_BARAT, jalur([(3, -83.7), (-15, -84)], 5.0, 1)]; continue
    if sisiTimur(r): aspalKampus += [SISI_TIMUR, jalur([(3, -81.4), (15, -81)], 5.0, 1), *TELUK_TIMUR]; continue
    if nama(r) == "Jalan II ITB": aspalKampus.append(JALAN2); continue
    if r["k"] == "service":
        w = 3.4 if r["id"] == 1424979070 else LEBAR.get(nama(r), 5.0 if diKampus(r) else r["w"])
        (aspalKampus if diKampus(r) else aspal).append(jalur(r["p"], w, 1))
    elif r["k"] in JALUR_LAIN:
        aspal.append(jalur(r["p"], LEBAR.get(nama(r), r["w"] + (2.0 if r["k"] in ("primary", "secondary", "tertiary") else 0)), 1))
parkir = [poly(a["p"]) for a in D["areas"] if a["k"] == "parkir" and a.get("id") not in (548325550, 548325553, 548325531, 548325537, 346500479, 548474103, 1160219742) and poly(a["p"]).is_valid and not (a["p"][0][1] < -300)]
# From the crossing to Jl. Ganesha everything follows the slanting axis (numbers shared with halaman/gerbang.ts and boulevard.ts).
# pq: u across, y of the map on the axis; ps: the same at the south gate. In both gate photographs the flag pole stands on this axis; the
# satellite image lies 0.65 m too far east there, so what was drawn from it is shifted back (geserS).
def pq(u, y): return (-2.1 - 0.029 * y + u * AC, y + u * AS)
def ps(u, y): return pq(u, y)
def geserS(p): return [(x - 0.65 * min(1, max(0, (-146 - y) / 24)), y) for x, y in p]
def lengkung(p, n=6):
    """Rounds a line through the points (Catmull-Rom), so that kerbs bend smoothly."""
    q = [p[0], *p, p[-1]]; o = []
    for i in range(1, len(q) - 2):
        a, b, c, d = (np.array(v, float) for v in q[i - 1:i + 3])
        for t in np.linspace(0, 1, n, endpoint=False): o.append(tuple(0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)))
    return o + [tuple(p[-1])]
PUSAT, RP = pq(0.05, -85.1), 9.35                                                # rings of cobbles round this point
TB, TT = [(3.42, -92), (3.42, -116.6), (3.62, -119.2), (4.32, -121.1), (4.9, -122.5), (5.5, -124), (5.9, -125.4)], [(3.42, -92), (3.42, -116.6), (3.62, -119.2), (4.32, -121.1), (4.9, -122.6), (5.3, -124), (5.5, -125.4)]
tepiB = lengkung([pq(-u, y) for u, y in TB]) + [pq(-5.9, -139.4), pq(-5.2, -142.4), pq(-4.8, -145.4)]      # kerbs of the drive, west and east
tepiT = lengkung([pq(u, y) for u, y in TT]) + [pq(5.5, -138.6), pq(5.0, -141.6), pq(4.75, -145.4)]
# the junction behind the gate: four leaf-shaped pavements leave a narrow mouth for Jalan I on either side
daunBL = lengkung(geserS([(-2.6, -146.6), (-2.6, -149), (-2.78, -150.8), (-3.35, -152.0), (-4.4, -153.05), (-5.8, -153.95), (-8, -155.1), (-10.2, -156), (-11.6, -156.5), (-12.5, -156.6)]))
daunBD = lengkung(geserS([(-12.5, -160), (-11.2, -159.9), (-8.8, -160.2), (-6.3, -161.4), (-4.3, -163), (-3.05, -164.8), (-2.25, -166.8), (-1.85, -168.8)]))
daunTD = lengkung(geserS([(16.7, -159.2), (14.6, -159.5), (12.4, -160.8), (10.75, -162.4), (9.75, -164.3), (9.15, -166.4), (8.75, -168.8)]))
daunTL = lengkung(geserS([(6.9, -146.6), (6.95, -148.2), (7.35, -149.7), (8.35, -150.9), (9.9, -151.8), (11.7, -152.6), (13.6, -153.8), (15.4, -155), (16.7, -155.8)]))
simpang = poly([*tepiB[-1:], *daunBL, *daunBD, ps(-5.15, -170), ps(5.15, -170), *daunTD[::-1], *daunTL[::-1], *tepiT[-1:]])
masuk = poly([*tepiB, *tepiT[::-1]])
gerbangLajur = poly([ps(-5.15, -169), *[ps(-10.15 + 5 * math.cos(g), -211.8 + 5 * math.sin(g)) for g in np.linspace(0, -math.pi / 2, 9)], ps(-17.4, -216.8), ps(-17.4, -222), ps(13.6, -222), ps(13.6, -216.8), *[ps(10.15 - 5 * math.cos(g), -211.8 + 5 * math.sin(g)) for g in np.linspace(-math.pi / 2, 0, 9)], ps(5.15, -169)])
JALAN1 = [[(1, -158.3), (-12.5, -158.3), (-17.5, -158.6), (-24, -159.6), (-32.4, -161.3)], [(3, -157.6), (16.7, -157.5), (21, -158), (26, -159.3), (34, -159.9)]]
jalan1 = unary_union([jalur(JALAN1[0][:3], 3.4, 2), jalur(JALAN1[1][:3], 3.4, 2), jalur(JALAN1[0][2:], 5.6, 1), jalur(JALAN1[1][2:], 5.6, 1)])
# the islands: the planted one under the arch, the narrow one before the southern pergolas
def pulau(p, r): return poly(p).buffer(-r, resolution=8).buffer(r, resolution=8)
pulauUtara = pulau([pq(u, y) for u, y in [(-1.5, -135.3), (-0.95, -134.8), (0, -134.6), (0.95, -134.8), (1.5, -135.3), (1.5, -137), (1.87, -137.2), (1.87, -142.3), (1.35, -144.4), (0, -145.3), (-1.35, -144.4), (-1.87, -142.3), (-1.87, -137.2), (-1.5, -137)]], 0.12)
pulauPergola = pulau([ps(u, y) for u, y in [(-1.2, -171.3), (-0.75, -170.5), (0, -170.2), (0.75, -170.5), (1.2, -171.3), (1.2, -174.6), (0.5, -181.6), (-0.5, -181.6), (-1.2, -174.6)]], 0.2)
# the crossing's mouths towards the roads on both sides
MB = [lengkung([(-15.4, -82.25), (-13, -82.05), (-10.8, -81.35), (-9, -80.3), (-7.7, -79)]), lengkung([(-15.4, -87.55), (-12.8, -87.95), (-10.5, -88.9), (-8.5, -90.3), (-7, -92.0)])]
MT = [lengkung([(15.4, -77.95), (12.6, -78.1), (10.2, -78.2), (8.4, -78.5), (7, -79.2)]), lengkung([(15.4, -83), (13, -83.35), (11.3, -84.2), (10.1, -85.6), (9.5, -87.4)])]
mulutB, mulutT = [poly([*m[0], (0.4, -85), *m[1][::-1]]) for m in (MB, MT)]
blokPoros = unary_union([box(-15, -93, 15, -73), box(-30, -217, 30, -93)])
teluk = poly([(-24, -222), (32, -224), (24, -229.5), (20, -231.6), (12, -236), (-2, -236), (-10.5, -229.8), (-14.6, -229.8), (-21, -230)])
pulauTeluk = LineString([(-1.4, -230.5), (13.2, -230.5)]).buffer(1.15)
# Taman Ganesha (numbers shared with halaman/taman.ts), drawn from the 2016 orthophoto, which stands 0.6 m too far west here: a kerbed walk
# along the lay-by, the car park behind it, a half-round balcony over the park, broad steps between terraced beds, the round lawn and its
# walk, a white plaza, a pond, and a flight down to a small amphitheatre; the campus axis runs through all of it
TG = [(-22.4, -238.3), (-14.9, -230.3), (-10.8, -230.3), (-0.9, -236), (11.6, -236), (20.4, -232)]
tgJalan = LineString(TG).buffer(-1.7, single_sided=True, join_style=2)
tgBak = poly([(-17.3, -236), (-15.4, -233.4), (-10.8, -233.4), (-8.9, -236), (-10.8, -238.6), (-15.4, -238.6)])
tgParkir = poly(TG + [(29, -233.6), (29, -240.4), (-16.6, -240.6), (-25.6, -243.4), (-28.6, -238)]).difference(unary_union([tgJalan, tgBak]))
def tg(u, y): return (-2.1 - 0.029 * y + u, y)
def tgp(*p): return poly([tg(*q) for q in p])
def busurTg(u, y, r0, r1): return cakram(*tg(u, y), r1, 96).difference(cakram(*tg(u, y), r0, 96))
tgBalkon = cakram(*tg(0, -240.6), 9.1, 96).intersection(box(-20, -260, 30, -238.4)).union(tgp((-10.9, -237.4), (-10.9, -241.6), (10.9, -241.6), (10.9, -237.4))).difference(tgJalan)
tgLubang = [tgp((-21.6, -246), (-21.6, -264), (-16.8, -264), (-16.8, -246)), tgp((-4.2, -345.6), (-4.2, -363.4), (3.8, -363.4), (3.8, -345.6)), cakram(*tg(-0.45, -370.5), 7.96, 96).difference(cakram(*tg(-0.45, -370.5), 3.42, 96)).difference(poly([tg(-0.45, -370.5), tg(-17.24, -395.4), tg(16.34, -395.4)])),
    cakram(*tg(0.3, -263), 9.42, 96).difference(cakram(*tg(0, -240.6), 15.75, 96))]
tgLengkung = busurTg(0.3, -263, 9.65, 12).difference(unary_union([box(-40, -264.4, 5.8, -240), box(5.8, -262.5, 40, -240)]))
tgBeton = unary_union([tgLengkung, poly([(-11.4, -264.5), (-5.9, -264.4), (-4, -266.6), (-6.2, -268.2), (-11.4, -267.2)]),
    poly([(-1.1, -278.1), (0.6, -278.9), (3.2, -279.5), (5.8, -279.65), (8.4, -279.4), (10.6, -278.6), (12, -277.7), (11.6, -275.6), (8.6, -276.6), (8.2, -272), (3.8, -272), (3.9, -276.9), (1, -276.1), (-0.7, -275.1)]),
    jalur([(-2.3, -290.6), (-2.9, -296), (-3.2, -303)], 1.2, 1), jalur([(15.7, -297), (15.9, -304), (15.2, -310.4)], 1.3, 1), box(15.6, -343, 17.3, -330.3), jalur([(17, -335.6), (22, -334.8), (24.5, -333)], 1.7, 1),
    poly([(-2.9, -334), (-1.3, -334), (-1.3, -328), (-1.9, -326.8), (-2.9, -329.5)]), tgp((-4.4, -345.3), (4.5, -345.3), (4.5, -363.5), (-4.4, -363.5)),
    jalur([tg(-9, -372), tg(-9.4, -376), tg(-3, -381.6), tg(-1.5, -382.6)], 1.5)])
tgSetapak = unary_union([tgp((-21.5, -240.6), (-21.5, -265), (-16.9, -265), (-16.9, -240.6)), jalur([tg(-19.2, -264.6), tg(-19, -272), tg(-18.3, -284), tg(-18.1, -303)], 3.7), jalur([tg(-22, -300.4), tg(-8.2, -300.2)], 2, 1),
    jalur([(22.6, -240.6), (22, -252), (20.2, -265.5), (23.2, -277), (24.1, -292), (24.1, -301.2)], 2.3), jalur([(26.5, -274.5), (26.5, -280)], 1.8), jalur([tg(8.2, -300.2), (24.1, -300.2), (28, -300)], 2, 1),
    jalur([(-19.6, -270), (-21.1, -275.5), (-23, -280), (-24.7, -287.5), (-25, -295), (-24.4, -304), (-23.2, -312), (-22.3, -319), (-21.8, -324), (-17.4, -331), (-9, -334), (-2.6, -333)], 1.7, 1),
    jalur([(27.4, -306.8), (27.5, -316)], 1.5), jalur([(37.8, -306.5), (37.9, -313), (36.2, -320.4)], 2), box(23.2, -333, 30, -327.2)])
tgPelataran = [cakram(*tg(0, -300.25), 8.45, 96), cakram(*tg(0, -336.8), 8.9, 96)]
# Jalan Ganesha's edges (numbers shared with halaman/tepi-ganesha.ts), read off the same orthophoto. Along the campus runs a double white
# wall, then a paved walk, then a planted verge down to the kerb; across the street the cars stand square to it on an apron as far as the
# park, and a triangle of dry lawn within a pale walk divides the mouth of Jalan Skanda. OSM's lines there are up to 4 m off.
TEMBOK_B = [(-175.4, -256), (-165.4, -252.6), (-159.4, -249.4), (-151.4, -246.2), (-140.4, -241), (-129.4, -236.2), (-120.9, -233.9), (-111.4, -231), (-89.4, -224), (-80.4, -221.4), (-75.4, -219.9), (-66.9, -218), (-54.9, -215.9), (-45.4, -214.4), (-35.4, -212.8), (-26.4, -212.1), (-15.8, -211.6)]
TEMBOK_T = [(24.1, -211), (35.6, -211), (44.6, -211), (50.6, -211.7), (60.6, -213.3), (71.1, -215.4), (78.6, -217), (85.1, -219.1), (93.6, -222.2), (100.6, -225.2), (107.1, -228), (112.9, -230.5), (129.8, -237.1), (144.8, -243.4), (150.6, -245.8), (158.6, -249)]
sebelahKanan = lambda p, a, b: LineString(p).buffer(-b, single_sided=True, join_style=2).difference(LineString(p).buffer(-a, single_sided=True, join_style=2)) if a else LineString(p).buffer(-b, single_sided=True, join_style=2)
kakiGanesha = [sebelahKanan(TEMBOK_B + [(-12.8, -211.6)], 0.95, 2.8), sebelahKanan([(17.2, -211)] + TEMBOK_T, 0.95, 2.8)]
jalurGanesha = unary_union([sebelahKanan(TEMBOK_B, 0, 13), sebelahKanan(TEMBOK_T, 0, 13)])
apronGanesha = poly([(20.6, -226), (44.6, -226.6), (53.6, -227), (63.6, -228.8), (73.6, -231), (83.6, -234), (95.6, -238), (106.6, -241.5), (106.6, -246.8), (95.6, -243.6), (83.6, -239.6), (72.6, -236.9), (62.6, -235.5), (52.6, -234.1), (44.6, -233.4), (31.6, -233.2), (29.4, -233.6), (29.4, -231)])
kakiSelatan = jalur([(30.1, -231.2), (34.6, -234.6), (45, -234.9), (62.6, -236.9), (72.6, -238.3), (83.6, -241), (95.6, -245), (107, -248.4)], 1.9, 1)
sisiSelatan = unary_union([apronGanesha, kakiSelatan]).buffer(2.4)
pulauSkanda = bulatkan(poly([(-50.4, -232.5), (-29.4, -229), (-40.6, -243.9)]), 0.9)
# the mouth of Jalan Skanda round its island, and the wide corners where it meets Jalan Gelap Nyawang
mulutSkanda = poly([(-57, -229), (-56.4, -235), (-54.6, -239.6), (-52.2, -243.4), (-49.2, -246.8), (-46.4, -248.9), (-43.6, -251.4), (-43, -254), (-42.9, -260), (-36.8, -260), (-36.2, -254.6), (-33.9, -248.4), (-30.4, -242.4), (-28.2, -238.4), (-24, -233), (-24, -227)])
sudutNyawang = poly([(-42, -399), (-38.4, -394.6), (-36.6, -391), (-32.4, -385.6), (-31.2, -380), (-25.2, -380), (-24.2, -386), (-22.4, -391), (-19, -393.2), (-11.4, -394), (-11.4, -398)])
# green right up to both kerbs under the old trees
tepiSkanda = unary_union([jalur(r["p"], 20, 1) for r in D["roads"] if nama(r) == "Jalan Skanda"]).intersection(box(-75, -393, 0, -238))
alasHalte = poly([(-159, -253), (-154, -251.1), (-151.5, -254.3), (-157.6, -256.3)])
# forecourts and car parks the aerial image shows and OSM does not
aspalAula = [poly([(-40.2, -159.4), (-40.2, -152.1), (-39.7, -151.7), (-30.4, -151.7), (-28.9, -152.7), (-28.9, -150), (-29.3, -145.4), (-29.8, -143.2), (-23.7, -143.2), (-23.6, -149.4), (-20.3, -154.4), (-20.3, -159.4)]),
             poly([(26.9, -141.7), (43.1, -141.5), (43.4, -152.6), (44.6, -153.7), (46.6, -154), (46.6, -157), (42.4, -157), (42.2, -159.3), (32.4, -159.6), (32.4, -159.2), (25.8, -159), (25.5, -155), (26.8, -152.2)])]
aspalFoto = [aspalAula[0], aspalAula[1], box(129.4, -224, 141, -158),
             box(142.8, 324.4, 166, 330.6), box(-206.5, 356, -175.5, 366.4),
             # the parking lane north of Jalan IV; Jalan F with the lane west of its island
             box(-137.5, 143.5, -46.2, 146.9), box(-43.6, 143.5, -27, 146.9), box(-122, 274, -114, 352), box(-134.2, 274, -114, 281), box(-134.2, 274, -128.2, 298)]
pulauF = unary_union([box(-127.2, 281.7, -120.6, 303), cakram(-123.9, 281.7, 3.3)]).difference(box(-127.4, 283.2, -123.1, 298))
# the ITB houses south of Jl. Ganesha: drives, car parks and paved yards from the 2016 orthophoto and the recent satellite image
aspalSelatan = [poly(p) for p in [
    [(-165.5, -277.5), (-155, -275.5), (-150.5, -286), (-155.8, -285.3), (-162.4, -287.7), (-163.5, -284)], [(-157.4, -298.6), (-151.3, -296.4), (-145.8, -310.8), (-152.4, -313.5)],
    [(-126, -256.5), (-119.5, -257.5), (-115.2, -281), (-119.6, -281.6)], [(-105, -302.3), (-97.5, -300.3), (-93.5, -319.5), (-87.5, -320), (-88.5, -338.5), (-99, -338), (-101.5, -321)],
    [(-139, -377), (-91.5, -376), (-91, -390.5), (-139.5, -391.5)], [(-95.2, -341.5), (-76, -344), (-75.4, -366.5), (-85, -377), (-94.6, -377)], [(-66, -303), (-61.5, -304), (-56.5, -337), (-61, -340)]]]
betonSelatan = [poly(p) for p in [
    [(-162.4, -287.7), (-158.9, -300.3), (-156.3, -305.3), (-170.2, -307.5), (-171.9, -298.6), (-167.4, -291.9)], [(-147.9, -334.6), (-133.6, -331.3), (-138, -309.5), (-152.9, -312.9)], [(-125.3, -358), (-107.6, -358), (-107.6, -343.4), (-125.3, -343.4)],
    [(78.5, -322.5), (88.5, -325), (88.5, -368), (76.2, -372), (76, -346), (79.5, -331)], [(138, -280.2), (149.7, -285.2), (145.5, -295.7), (131.3, -289.3)]]]
conblockSelatan = [poly(p) for p in [
    [(-162.4, -287.7), (-155.8, -285.3), (-151.3, -295.8), (-156.3, -298)], [(105.5, -268.5), (112.5, -272), (100.3, -296.5), (93, -292.5)], [(63.3, -281.5), (79, -289.3), (74.5, -298.5), (66, -294)]]] + [jalur([(110.5, -266.5), (134, -277.5), (125.4, -295.5), (131, -301)], 1.5)]
# north of GKU Barat the cars stand right up against the wall, under the black screen (A2613-ITB-GKU_barat)
aspalGku = poly([(-186.5, 109.4), (-166.6, 110.2), (-165.4, 115.7), (-186.5, 116)])
# Jalan E with its parking lane and the angled bays beside Labtek XI, the lane down to the yard behind Labtek X, the west end of
# Jalan V, and Jalan F with the aisle west of its island: drawn from the orthophoto instead of OSM's centre lines
blokBL = unary_union([box(-172, 147, -24, 286), box(-140, 268, -61.5, 303)])
aspalBL = [poly([(-156.5, 146), (-156.5, 168.5), (-156, 173), (-170, 173), (-170, 177.2), (-158.3, 177.2), (-156.6, 177.9), (-155.7, 179.6), (-155.6, 215), (-156.1, 222.5), (-157.1, 231), (-157.1, 246), (-156.7, 253), (-155.3, 258.8), (-152.7, 264),
                 (-148.4, 269.4), (-142.4, 274), (-137, 276.6), (-133.6, 279.8), (-132.2, 283.6), (-137, 283.6), (-137, 296), (-132.2, 296), (-132.2, 299.5), (-127.2, 299.5), (-127.2, 303), (-113.8, 303), (-113.7, 284.1), (-113, 282.4), (-111.9, 281), (-109.6, 279.4),
                 (-61.5, 279.3), (-58, 280.2), (-50, 281.2), (-26, 280.4), (-20, 278.9), (-20, 270.6), (-24, 271.1), (-40, 272.1), (-62, 272.1), (-71.9, 272.1), (-72, 273.3), (-80, 273.55), (-127, 273.75), (-134, 272.5), (-140.5, 270), (-145, 266.6), (-148.6, 262.6),
                 (-150.9, 258.5), (-152, 254), (-152, 229.4), (-149.8, 229.4), (-149.8, 256.6), (-143.4, 256.6), (-143.4, 221.8), (-150, 221.8), (-150, 193), (-145.7, 193), (-145.7, 181.2), (-150, 181.2), (-150, 150.4), (-149.2, 148.2), (-146.8, 146.9), (-146.8, 146)])]
aspalSemua = unary_union([unary_union(aspal + aspalKampus + parkir + aspalFoto + aspalSelatan + [gerbangLajur, simpang, teluk, tgParkir, aspalGku]).difference(blokBL), box(-148, 143.5, -137, 146.9), *aspalBL])
# the car parks south of Labtek V and VIII, drawn from the orthophoto and checked against the newer satellite image; the
# loops OSM draws there do not exist
blokParkir = unary_union([box(-117, 20.9, -35.5, 53.5), box(14.6, 20.9, 115.4, 55)])
parkirV = [poly([(-112.3, 27), (-102.4, 27), (-102.4, 30.6), (-100.4, 30.6), (-100.4, 19), (-96.4, 19), (-96.4, 26.2), (-89.2, 26.2), (-89.2, 34.6), (-88.2, 35.6), (-86.2, 35.6), (-86.2, 42.4), (-87.9, 42.4), (-88, 45.4), (-90.8, 46.1),
                 (-92.6, 47.2), (-96, 47.7), (-99.5, 47.7), (-102.5, 47.2), (-105, 46.4), (-108.5, 45.9), (-112.3, 45.7)]),
           poly([(-79.7, 31), (-43.4, 31), (-43.4, 35.8), (-40.2, 36.6), (-40, 42), (-36.4, 43.4), (-36.4, 46.5), (-79.7, 45.9)])]
parkirVIII = [poly([(26.2, 19.4), (33.6, 19.4), (33.4, 20.6), (32.3, 21.3), (31.9, 22.4), (31.9, 31), (32.3, 32.2), (33.4, 33.1), (35.5, 33.4), (35.5, 28), (79, 28), (79, 39.8), (46.3, 39.8), (46.3, 44.3), (27.7, 44.3), (27.6, 41), (27.1, 40), (27.1, 30.5), (27.7, 28), (27.7, 22.5), (27.2, 21)]),
              poly([(84.7, 28.8), (101, 28.8), (101, 33.6), (107.6, 33.6), (118, 33.2), (118, 40.6), (109.8, 40.2), (105.4, 40.2), (105.4, 44.4), (86.1, 44.4), (86.1, 40.2), (84.7, 40.2)])]
aspalSemua = unary_union([aspalSemua.difference(blokParkir), *parkirV, *parkirVIII])
# Dago's two carriageways stay apart: whatever closing the corners would fill between them is the median
dago = unary_union([jalur(r["p"], LEBAR[nama(r)], 1) for r in D["roads"] if nama(r) == "Jalan Ir. H. Djuanda" and r["w"] < 10])
median = sudut(dago, 2.2).difference(dago.buffer(0.02)).buffer(-0.2).buffer(0.2)
median = unary_union([q for q in getattr(median, "geoms", [median]) if q.area > 12]).difference(unary_union([jalur(r["p"], 7, 1) for r in D["roads"] if r["k"] in ("tertiary", "primary_link")]))
# ---- Saraga, the sports centre. All of it is laid out on one grid that is turned 0.9 degrees clockwise; sg() takes shapes from that
# grid (numbers shared with halaman/saraga.ts) to the map. Asphalt from the 2016 orthophoto and the satellite image of 2024.
sg = lambda g: shapely.affinity.rotate(g, -0.9, origin=(-72.35, 547.85))
sb = lambda x0, y0, x1, y1: sg(box(x0, y0, x1, y1))
blokSaraga = unary_union([box(-352, 455, -186, 664), sb(-186.5, 463, 70, 631), poly([(-12, 630), (10, 630), (75, 600), (75, 470), (15, 462), (-12, 462)])])
aspalSrgTimur = poly([(-9.5, 601), (-8, 611.5), (-6.5, 617), (-10, 623), (-14, 640), (-9.5, 640), (-6, 624), (-2, 616), (5, 610.5), (31.5, 610), (44, 604.7), (52.3, 595.4), (59, 591), (62, 580), (63, 560), (62.5, 540), (60.5, 520), (58.5, 508.4), (53.3, 503.2),
                   (52.5, 491.2), (50.9, 488.1), (44.7, 484.5), (33.2, 475.1), (21.75, 471.4), (13.9, 469.7), (17.1, 486), (17.1, 492), (41.3, 492), (41.3, 516.5), (52.5, 516.5), (52.5, 575.5), (38.8, 575), (38.8, 595), (13.5, 594.6), (12, 601)])
baratLuar = poly([(-213, 476.5), (-217, 475.5), (-232, 477.5), (-246, 482.5), (-258, 490), (-268, 499.5), (-275, 510), (-279.5, 522), (-282.5, 535), (-283, 541), (-283, 562), (-282, 575), (-279, 588), (-273, 600), (-264, 610.5), (-252, 619), (-240, 624.5), (-228, 627.5),
                  (-214, 628.5), (-214, 640), (-221, 645), (-222, 664), (-262, 664), (-262, 640), (-264, 626), (-272, 613), (-279, 605), (-286, 594), (-290, 583), (-292, 574), (-300, 571.5), (-307, 567), (-312, 559), (-314, 548), (-314, 538), (-319, 530), (-327, 524), (-352, 521),
                  (-352, 505), (-328, 511), (-318, 515), (-308, 504), (-297, 491), (-286, 478), (-279, 474), (-268, 466), (-256, 461), (-243, 458), (-222, 461.5), (-219, 470)])
pulauBarat = [poly(q) for q in [
    [(-300, 500), (-297, 506), (-290, 503), (-271, 487), (-270.5, 482), (-277, 481.5), (-290, 491)], [(-268, 479), (-262, 481), (-250, 474), (-240, 467), (-238.5, 461.5), (-247, 460.5), (-262, 465), (-270, 472)],
    [(-298, 524), (-292, 533), (-283.5, 535), (-279.5, 522), (-275, 511), (-283, 512), (-292, 516)], [(-306, 516), (-301.5, 520), (-299.5, 511), (-304, 507)], [(-325, 519), (-323, 517), (-309, 528), (-310.5, 530)],
    [(-256, 622), (-249, 623.5), (-247.5, 630), (-250, 640), (-250, 664), (-258, 664), (-258, 634)], [(-241, 628), (-231, 630), (-230, 636), (-232, 664), (-241, 664)]]] + [Point(-300.5, 551.5).buffer(1.3).union(box(-301.8, 547.5, -299.2, 555.5))]
laneBarat = jalur([(-352, 543), (-330, 521), (-318, 509.5), (-305, 496.5), (-290, 481), (-279, 467), (-264, 452), (-247, 443.8), (-225, 440.2), (-203, 438.4), (-180, 436.6), (-160, 434)], 6.6)
parit = sb(-199.8, 484, -194.3, 622)                                              # the lane at the foot of the hall
aspalSaraga = [aspalSrgTimur, sb(39, 484, 53.5, 519), sb(15.2, 484, 53.5, 494.2), sudut(baratLuar.difference(unary_union(pulauBarat)), 1.6), laneBarat, parit]
aspalSemua = unary_union([aspalSemua.difference(blokSaraga), *aspalSaraga])
aspalSemua = sudut(aspalSemua, 3.2).difference(blokPoros)
aspalSemua = unary_union([aspalSemua, mulutSkanda, sudutNyawang, masuk, simpang, gerbangLajur, mulutB, mulutT, jalan1.difference(unary_union([box(-12.5, -170, 16.7, -146)])), aspalFoto[0].intersection(blokPoros), aspalFoto[1].intersection(blokPoros)]).difference(unary_union([pulauUtara, pulauPergola, pulauTeluk, pulauF, *pulauBarat, sb(-186, 464, 14.3, 603.5), sb(14.3, 493.6, 39.3, 518), sb(14.3, 518, 51.8, 575.4), sb(14.3, 575, 38.3, 596), box(132.6, 84, 148, 98.6), tgJalan, tgBak, tgBalkon, median, pulauSkanda]))
aspalSemua = unary_union([aspalSemua, apronGanesha.difference(unary_union([tgJalan, kakiSelatan]))])
# The south-east: Jalan I down the eastern side, round the art faculty's quarter-round terrace and back along the southern lawn, Jalan VI
# with its bays, the crossing before GKU Timur, the car park of Seni Rupa. Read from the 2016 orthophoto; where trees hide the road, from
# the drone photo of the official map (asphalt and parked cars show through at (171, -127) and (183, -102)).
blokTgr = unary_union([poly([(77.6, -150), (236, -150), (236, 34), (134, 34), (134, 23.6), (129.2, 23.6), (129.2, 12), (77.6, 12)]), box(60, -224, 177, -149.9)])
aspalTgr = [poly([(129.2, 16.4), (150, 16.6), (170, 16.8), (184.5, 17), (187.4, 16.6), (189.4, 15.4), (190.4, 13), (192.4, 9), (193, 2), (193.8, -4), (195.4, -8.5), (195.8, -13), (195.4, -16.4), (194.2, -18.1), (170, -18.3), (139, -18.6), (98, -19.4), (77.6, -19.6),
                  (77.6, -24.3), (98, -24.6), (139, -23.2), (148, -22.7), (192, -22.6), (194.6, -23.6), (196, -25.8), (196.5, -31), (196.75, -45), (197, -59), (197.25, -70), (197.8, -72), (197.8, -81), (197, -84.8), (194.2, -87.8), (188.5, -91.6), (181, -96.4), (175, -101.4), (170.6, -107.5), (168.6, -115),
                  (168.1, -124), (167.5, -131), (165.3, -137), (161.5, -142.4), (155.5, -147.4), (149.6, -149.9), (146.5, -150.4), (140, -151.6), (134.6, -152.9), (127, -153.3), (110, -153.6), (94, -154.2), (60, -154.6), (60, -159.2), (94, -158.7), (132.8, -158.9), (132.8, -215), (134.6, -222), (137.6, -224), (142.5, -224), (142.5, -160.6), (143.1, -158.8), (144.3, -157.6), (144.4, -155), (145.4, -153),
                  (149, -153.4), (155, -153.6), (162, -150.2), (169.2, -144.4), (172.4, -140.6), (172.5, -132), (172.7, -119), (176.3, -113), (178.5, -107.4), (183, -106), (188.4, -105), (189.6, -99), (196.5, -93.4), (201.5, -89.6), (205.4, -87.8), (205.6, -80), (202.6, -78), (202.5, -70), (206, -69), (206, -33), (204.2, -32.6), (205, -31.5),
                  (209.6, -31.2), (213.2, -31), (217, -28), (216.6, -19.4), (208.6, -20.6), (202.6, -17.8), (202.6, -11.5), (202.2, -2), (201.8, 5), (201.2, 11), (198.4, 13.6), (198.2, 14.6), (198.8, 16.6), (201, 18.4), (206, 19.6), (209.5, 21.2), (213, 23.6), (216.5, 27), (218.4, 34), (213, 34), (212.6, 32.5), (211.6, 30), (209.5, 27.2), (206.5, 25),
                  (202, 23.8), (196, 23.7), (193, 24.6), (192.4, 26.4), (192.4, 34), (188.6, 34), (188.4, 27), (187.4, 25), (185, 24.1), (173, 23.5), (146, 23.4), (134, 23.6), (129.2, 23.4)]),
            # the way in below the SAPPK bridge, up to the court behind it
            poly([(71.8, -53.4), (76.6, -53.1), (80.4, -52.85), (96.6, -52.3), (96.6, -62.6), (81.4, -62.5), (79, -61), (72, -61.2)]),
            # the neighbour's car park where the tennis court was
            poly([(213.4, -62.6), (246.6, -62.4), (244.6, -92), (238, -97.6), (210.4, -97.6), (211, -88), (212.4, -75)]),
            # the motorbike park behind the trees of the southern lawn, reached from the car park's end
            poly([(157.2, -224), (157.2, -170), (160.4, -170), (160.4, -224)])]
aspalSemua = unary_union([aspalSemua.difference(blokTgr), *aspalTgr])
# before both Aulas the edges are sharp: a pointed lawn corner in the west, a planted strip before the gallery in the east
blokAula = unary_union([box(-43, -158.8, -20.4, -138), box(24, -156.6, 46.4, -137)])
aspalSemua = unary_union([aspalSemua.difference(blokAula), *[g.intersection(blokAula) for g in aspalAula], box(15.9, -159.3, 17, -155.75)])
# LFM, the student film society's hall (photograph A2613-ITB-Gedung_LFM, camera solved): the asphalt of the lane lies straight against the
# porch and the beds before the canteen's gallery, with no pavement between them; north of it a ramp of mossy setts climbs to the courts
# between planted beds, beside it a narrow gravelled way runs level between two low walls. Numbers shared with halaman/lfm.ts.
aspalSemua = aspalSemua.difference(box(36, -78, 59.6, -74)).union(poly([(36, -77.6), (41, -77.42), (50, -77.32), (54.9, -77.44), (58.9, -77.48), (59.6, -76.75), (59.6, -79), (36, -79)])).union(poly([(16, -83.1), (16, -80.5), (62.6, -79), (62.6, -83.0), (52.75, -83.3), (52.75, -82.55), (36, -82.85)]))
tanjakanLfm = poly([(44.24, -77.4), (48.9, -77.36), (47.25, -72.6), (46.05, -70.6), (45.9, -65.8), (43.6, -65.8), (42.8, -68.2), (43.5, -72.7)])
setapakLfm = poly([(38.6, -68), (41.86, -68), (41.86, -65.75), (40.8, -64.2), (38.6, -64.2)])
kerikilLfm = poly([(42.02, -77.45), (43.95, -77.4), (43.3, -72.3), (41.75, -72.3)])
bedengLfm = [box(16, -87.9, 27.3, -83.05), box(30.1, -87.9, 43.3, -82.75), box(46.15, -87.95, 52.5, -82.6), poly([(48.5, -77.2), (46.8, -72.6), (45.7, -70.5), (45.5, -66), (60.4, -66), (60.4, -76.2), (55, -77.15)])]
rumputLfm = [poly([(49.05, -77.15), (47.95, -74.4), (50.8, -73.6), (52.6, -74.8), (54.8, -75.4), (55.2, -77.1)])]
jalanMuka = [box(43.3, -87.9, 46.15, -82.7), box(27.3, -87.9, 30.1, -83)]
lubangLfm = poly([(44.3, -77.33), (48.8, -77.3), (47.18, -72.6), (45.98, -70.6), (45.8, -65.9), (43.55, -65.9), (42.9, -68.2), (43.55, -72.7)])  # the ramp is built by hand

# ------------------------------------------------------------------ plazas and paths
# the crossing south of the Boulevard is laid with rings of cobbles; from there cars use the drive to the gate
lingkar = cakram(*PUSAT, RP, 144)
silang = lingkar.union(poly([pq(-6.6, -71.9), pq(6.6, -71.9), pq(6.6, -79.5), pq(-6.6, -79.5)]))
BLV = unary_union([blvPaving, silang, *pelataranBawah])
# pavements of the drive (from the kerb to the lawns, their southern ends before the pergolas), floors under the pergolas,
# the leaves of the junction, the forecourt of the south gate on both sides of the lanes
# each pavement ends in a short tongue that ramps down to the gate's floor, beside a planted bed
trotoarB = poly([*tepiB[:-9], pq(-5.75, -124.62), pq(-5.95, -124.78), pq(-6.5, -124.82), pq(-6.55, -123.45), pq(-9.0, -123.4), pq(-9.0, -91.4), pq(-6, -89), pq(-3, -90)])
trotoarT = poly([*tepiT[:-9], pq(5.55, -124.62), pq(5.75, -124.78), pq(6.3, -124.82), pq(6.35, -123.45), pq(9.4, -123.4), pq(9.4, -88), pq(6, -86), pq(3, -90)][::-1])
lantaiB = poly([pq(-5.72, -124.8), pq(-5.9, -125.4), pq(-5.95, -139.4), pq(-5.2, -142.4), pq(-4.85, -145), pq(-14.9, -145), pq(-14.9, -125.1), pq(-6.55, -125.1), pq(-6.5, -124.82), pq(-5.95, -124.8)])
lantaiT = poly([pq(5.52, -124.8), pq(5.55, -125.4), pq(5.55, -138.6), pq(5.05, -141.6), pq(4.8, -145), pq(13.6, -145), pq(13.6, -124.4), pq(6.35, -124.4), pq(6.3, -124.82), pq(5.75, -124.8)][::-1])
daunSimpang = [poly([tepiB[-2], tepiB[-1], *daunBL, (-13.6, -155.4), (-10.6, -150.4), (-10.2, -143.6), pq(-5.2, -143.6)]), poly([*daunBD, (-1.85, -171), (-6, -171), (-9.4, -166.4), (-13.4, -160.6)]),
               poly([*daunTD, (8.75, -171), (12.4, -171), (15, -165.6), (17.7, -160)]), poly([tepiT[-2], tepiT[-1], *daunTL, (17.7, -154.6), (14.9, -149.6), (14.6, -143.6), pq(5.2, -143.6)])]
trotoarBarat = poly([ps(-5.15, -165), *[ps(-10.15 + 5 * math.cos(g), -211.8 + 5 * math.sin(g)) for g in np.linspace(0, -math.pi / 2, 9)], ps(-17.4, -216.8), ps(-17.4, -190), (-11, -186), (-11, -165)])
trotoarTimur = poly([ps(5.15, -165), *[ps(10.15 - 5 * math.cos(g), -211.8 + 5 * math.sin(g)) for g in np.linspace(0, -math.pi / 2, 9)], ps(13.6, -216.8), ps(13.6, -190), (18.7, -188), (18.7, -165)][::-1])
trotoarPoros = [trotoarB, trotoarT, *daunSimpang, trotoarBarat, trotoarTimur]
andesit = [BLV]
andesit += [pelataranAtas]                                                      # between the two campus centres
# Tugu Soekarno, the white channel with a path on either side, the pond, two paths and a cross path up to the fan of steps
andesit += [poly([(-7.6, 43), (1.9, 43), (1.95, 42.6), (4.3, 40.7), (6.7, 38), (8.4, 36), (10.4, 34.5), (10.4, 32), (8.4, 31.4), (6.4, 30.4), (4.8, 28), (2.2, 25.4), (0.4, 23), (0, 20), (-6, 20), (-6.3, 22.5), (-8.1, 25), (-9.8, 27.6),
                  (-11.2, 30.2), (-12.6, 31.7), (-15.9, 32), (-15.9, 34.3), (-13.4, 34.7), (-11.9, 36.2), (-12.4, 38), (-10, 40.7), (-7.65, 42.6)]), box(-7.6, 42, 1.9, 84.5), box(-13.3, 57.7, 4.5, 61.4),
            box(-21.4, 117.8, -13.8, 121.3), box(7.4, 117.8, 13.3, 121.3), cakram(-3.1, 92.4, 11.2), box(-16.5, 88.3, 10.3, 97), box(-10.9, 96, -7.5, 101), box(0.7, 96, 4.1, 101), box(-4.7, 102.7, -1.5, 118.2)]
KX = -3.4  # the fan's axis
# Plaza Widya's steps: half rings round (KX, KY) on the street side, falling to the plaza; a ramp with a landing on either wing.
# Everything inside R is built by hand in halaman/widya.ts, so the ground is cut away there.
KY, KR, KT = 136.9, 14.35, 7.45
kipas = Point(KX, KY).buffer(KR, resolution=48).intersection(box(KX - 20, KY - 20, KX + 20, KY + 0.12))
lubangKipas = kipas.difference(box(KX - KT, KY - 20, KX + KT, KY + 1)).union(Point(KX, KY).buffer(9.97, resolution=48).intersection(box(KX - 20, KY - 20, KX + 20, KY + 0.12)))
rumputKipas = [poly([(-7.35, 122), (-4.5, 122), (-4.5, 126.3), (-7.35, 127.1)])]; rumputKipas += [poly(cermin(rumputKipas[0].exterior.coords[:-1], KX))]
granit = [box(KX - KT, 121.4, KX + KT, KY).difference(unary_union(rumputKipas)), box(-14, 118.1, 7.6, 122), box(-10.9, 100, -7.5, 122), box(0.7, 100, 4.1, 122)]
# the street between the two flights is paved in rings, and a second, lower flight climbs to the garden between Oktagon and TVST
KU, LU = 148.4, [(8.2, 146.5), (7.1, 148.4), (7.3, 151), (7.1, 154), (6.3, 157), (5.1, 160), (3.6, 163), (2.2, 165.4)]
kipasUtara = poly([(KX - b, y) for b, y in LU] + [(KX + b, y) for b, y in reversed(LU)])
seberang = jalur([(KX - 4.6, 143.1), (KX + 4.6, 143.1)], 6.6, 1).union(box(KX - 8.6, 145.6, KX + 8.6, 146.6))
andesit += [box(-18.6, 137, 12.6, 139.9)]
# the formal garden between Oktagon and TVST is laid with brown interlocking blocks
TX = -2.9
taman8 = [box(-13.9, 165.2, 9.1, 168.2), box(-13.9, 165.4, -10.7, 203), box(6.1, 165.4, 9.1, 204), box(-4.6, 165.4, -0.9, 208), box(-13.9, 186.9, 9.1, 189.1), segi(TX, 213.5, 13.2, 8, math.pi / 8),
          box(-15.35, 222, -12.75, 256), box(-5.75, 219, -2.15, 256), box(5, 222, 6.9, 256), box(-15.35, 238.2, 6.9, 240.4),
          jalur([(-27, 212), (-14, 225)], 2.6), jalur([(-27, 212), (-12, 198.6)], 2.6), jalur([(23, 213), (7, 226)], 2.6), jalur([(23, 213), (7.6, 199)], 2.6), box(-17.5, 255, 8.5, 259.6)]
lempeng = poly([(-12.2, 259.5), (2.5, 259.5), (1.9, 263.7), (-9.4, 263.7)])     # pale slab below the steps up to Jalan V
andesit += [poly([(-9.4, 263.6), (1.9, 263.6), (1.9, 266.4), (5.1, 270.2), (-12.1, 270.2), (-9.4, 266.4)])]
utara = poly([(-19.2, 278.9), (12.6, 278.9), (12.6, 364.6), (-19.2, 364.6)])     # the plaza round the Sunken Court
andesit += [utara]
# the Sunken Court itself: cut out, built by hand in halaman/sunken.ts
# Jalan X is laid with blocks. North of it the pedestrian gate: steps down to a level plaza, two pergolas, a curved fence and
# flights to the street, all built by hand in halaman/utara.ts (numbers shared with it)
jalanX = [jalur(r["p"], 4.8, 1) for r in D["roads"] if nama(r) == "Jalan X ITB"] + [poly([(-28, 361.6), (-19.2, 362), (-19.2, 368.1), (-25, 368.1), (-30, 365)])]
GX = -4.45
busurPagar = [(GX + d, 381 + math.sqrt(34.5**2 - d * d) - 33.5) for d in np.linspace(8.25, -8.25, 25)]
gerbangU = poly([(GX - 14.75, 368.1), (GX + 14.75, 368.1), (GX + 14.75, 382.35), (GX + 8.95, 382.35), (GX + 8.95, 380.95), *busurPagar, (GX - 8.95, 380.95), (GX - 8.95, 382.35), (GX - 14.75, 382.35)])
andesit += [box(GX - 16.4, 380.6, GX + 17.5, 387.5)]
# the fan-shaped plaza by the lane to Saraga: a curved walk, pale rays from one corner, lawns and beds between them
kp = lambda p: poly([(x + 0.8, y - 2.3) for x, y in p])
CK, sektor = (119.3, 364.7), box(80, 368.7, 113.5, 400)
kipasJalan = Point(CK).buffer(35.7, resolution=64).difference(Point(CK).buffer(33.8, resolution=64)).intersection(sektor)
kipasT = Point(CK).buffer(33.9, resolution=64).intersection(sektor)
kipasRumput = [kp(p) for p in [[(84.8, 371), (85.4, 372.1), (90, 373.2), (96.6, 373.6), (103.5, 373.4), (108, 373.9), (111, 372.2), (112.7, 372.6), (112.7, 371)], [(90.7, 386.9), (94.5, 384.4), (92.6, 381.4), (91.2, 378), (87, 379.6), (88.5, 383.4)],
    [(98.9, 380.9), (102.4, 378.4), (101.3, 376.8), (100.7, 375), (96.2, 376.5), (97.3, 378.9)], [(105.7, 380.7), (108.5, 377.3), (109.6, 377.7), (110.7, 377.5), (109.3, 383.4), (107.4, 382.2)],
    [(98.3, 386.3), (103.7, 383.4), (106, 387.4), (106.4, 394.3), (102.3, 394.8), (97.8, 391.4)], [(109.9, 385), (112.7, 384), (112.7, 399.6), (111, 398.2)], [(110.3, 377), (112.7, 376), (112.7, 384), (110.5, 384)]]]
kipasTanah = kp([(104, 383.2), (105.7, 381.6), (107.3, 383), (107.1, 387)])
tamanL = [box(67.5, 283.6, 68.8, 323), box(68.8, 321.8, 75.6, 323), jalur([(68.6, 322.6), (71.4, 326.4), (71.4, 330)], 1.2), box(74.3, 323, 75.6, 332.4), box(75.6, 331.2, 78.6, 332.4)]
# concrete yards: west of Labtek X, its gas store and motorbike bays, the apron round CADL
halamanX = poly([(-149.8, 250), (-143, 250), (-143, 253.6), (-111.6, 253.6), (-125.9, 269), (-133.2, 269), (-139.4, 266.7), (-145.1, 262.2), (-149.8, 257.6)])
betonUtara = [halamanX, box(-79.6, 258.6, -65.7, 272.2), poly([(-113.8, 303), (-113.7, 284.1), (-113, 282.4), (-111.9, 281), (-109.6, 279.4), (-62.8, 279.3), (-62.8, 281.8), (-74.1, 281.8), (-74.1, 303)]),
              box(-140.3, 205.7, -130.3, 214.6), poly([(-150.1, 218.7), (-147.2, 215.7), (-144, 214.8), (-140.2, 214.2), (-140.2, 212), (-144.6, 212.8), (-149, 214.4), (-150.1, 216.2)]), box(-145.9, 172, -142.2, 177.6), box(-113.8, 303, -112.2, 345), poly([(-113.8, 343), (-110, 346), (-100.6, 346), (-100.6, 354), (-104, 354.6), (-109, 351.6), (-113.8, 347)]), box(-80.8, 279.4, -74, 327), box(-79, 327, -64.6, 346)]
tamanUtara = [poly([(-112.5, 286.4), (-112.4, 283.6), (-111.4, 282), (-109.8, 281), (-109.8, 286.4)]), box(-106.2, 285, -98.6, 286.1).union(cakram(-98.6, 285.55, 0.55)), box(-89.1, 285, -81.6, 286.1).union(cakram(-89.1, 285.55, 0.55))]
kipasBeton = [kipasT.difference(unary_union(kipasRumput + [kipasTanah])), kipasJalan, box(112.7, 368.6, 115.5, 400.4)]
sunken = unary_union([box(-9.6, 282.6, 1.7, 352), poly([(-9.6, 350.9), (-16.2, 354), (-16.2, 359.2), (-10.6, 362.9), (2.7, 362.9), (8.3, 359.2), (8.3, 354), (1.7, 350.9)])])
# the tunnel's way out: the walkway cut into the bank (halaman/terowongan.ts)
mulutTerowongan = unary_union([box(-18.2, 438.2, -8.4, 441.2), box(-16.6, 441.2, -10.5, 456.16)])
lubang = [sunken, mulutTerowongan, lubangKipas, kipasUtara, gerbangU, cakram(-139.1, 76.5, 4.55), *lubangAlun, *tgLubang, alun([(-51.3, -49.9), (-46.9, -49.9), (-46.9, -46.55), (-51.3, -46.55)])]
# the amphitheatre: lawn round the membrane, strips of grass between the pads north of it, the low walk east of it
rumputAmfi = [poly([(-144.7, 87.4), (-144.2, 82), (-143.95, 74), (-143.7, 69.8), (-134.3, 69.8), (-134.3, 87.4)]), *[box(x - 0.22, 87.3, x + 0.22, 90.7) for x in (-143.1, -141.6, -140.15, -138.7, -136.1)], box(-132.2, 79.2, -127.1, 90), box(-127.2, 81.6, -121.1, 82.6), box(-122, 70, -121, 82.6)]
air = [cakram(-3.1, 92.4, 8.15, 48), box(-4.1, 103.4, -2.1, 117.9), box(-4.1, 121.3, -2.1, 126.3)]

jalanKaki, paving, selasar = [], [], []
# under the canopies beside the gate, and the ring of pergola walks round the junction (inner edges, 4.4 m wide)
lantaiKanopi = unary_union([poly([(-23.6, -142.9), (-13.2, -142.9), (-13.2, -130.6), (-23.6, -130.6)]), box(22.5, -128, 28.4, -113), box(15.6, -142.4, 26.9, -128.6)])
CINCIN = [[(-10, -151), (-12.45, -155.4), (-12.45, -160.6), (-8.5, -166.2)], [(13.9, -150), (16.75, -154.8), (16.75, -160), (14, -165.4)]]
lingkarSimpang = unary_union([LineString(CINCIN[0]).buffer(-4.4, single_sided=True, join_style=2), LineString(CINCIN[1]).buffer(4.4, single_sided=True, join_style=2), poly([(-14.4, -144.8), (-9.6, -144.8), (-9.9, -151.4), (-14, -149.6)]), poly([(13.4, -144.8), (17.4, -144.8), (17.6, -147.8), (13.8, -150.2)])])
# the entrances of the Campus Centers from the road
mukaCC = [poly([(-53, 2.6), (-47.1, 2.6), (-47.1, 9.4), (-53, 9.2)]), poly([(42.8, 4.8), (48.8, 5), (48.8, 12), (42.8, 11.8)])]
# walks in the gardens behind the tribunes: pale concrete along the light wells of both Campus Centers, brown brick down to the
# white stair; the yard between the commercial hall and the Aula Timur has a paved corner and stepping stones
jalurKebun = [poly([(-56.3, -24.4), (-39.7, -24.0), (-39.7, -22.0), (-56.3, -22.3)]), poly([(-39.7, -31.6), (-36.5, -31.5), (-36.5, -20.6), (-39.7, -20.6)]), poly([(20.4, -23.6), (38.2, -23.2), (38.2, -20.6), (20.4, -20.9)]),
              box(41.9, -110.3, 45.4, -107.4), box(47.2, -109.8, 50.4, -107.3), box(45.4, -109.6, 47.2, -108.7), box(50.4, -109.4, 52.2, -108.6), box(52.1, -127, 56.2, -101.2), poly([(56.2, -24.2), (64, -24), (64, -21.4), (56.2, -21.6)])]
# paved yards seen from above: round the amphitheatre, beside the gate's pergolas, under the walkways' roofs
pelataranFoto = [box(-106.3, 279.9, -81.1, 284.9), box(-74.1, 281.8, -69.4, 314), box(-69.4, 284.8, -64.3, 314), box(-100.3, 349.3, -87.7, 364.4), box(-114.4, 146.4, -103.4, 151), jalur([(-61, 138.2), (-50, 136.6)], 1.4), jalur([(-61, 132.5), (-50, 135.4)], 1.4), box(-50.4, 134.7, -49.6, 137.3), box(-150.4, 50, -127.6, 92).difference(unary_union(rumputAmfi)), box(-131.1, 88.4, -122.3, 91.7), box(-125.6, 81, -113, 87.1),
                 lantaiKanopi, lingkarSimpang, *jalurKebun, *mukaCC, box(-66.4, 160, -58.2, 260), box(-80, 199, -58, 204.6), box(135.8, 72.6, 153.4, 77), box(60.4, 131.6, 94.4, 138.6), box(66.8, 148.8, 72.4, 193.4),
                 box(64.8, 83.4, 76.3, 101.8), box(85.8, 83.4, 106.3, 101.8), box(79.4, 20.9, 84.3, 56.6), box(75.6, 47.4, 83.6, 56.6), box(-146.4, -48.6, -136.8, -12), box(116.2, 58.4, 121.2, 85.6), box(116.8, 104.4, 121.6, 129.6), box(-62.4, 403.6, -49.6, 414.6),
                 box(-62.7, 137.4, -58.5, 202), box(-64.7, 201.9, -57.3, 219.8), jalur([(-59, 163.6), (-53.2, 163.6), (-47.2, 169.4)], 3), jalur([(-60.4, 253.9), (-54, 253.4), (-50.4, 250.4)], 2.4), box(-150.8, 60.6, -146.4, 113.4), box(-146.4, 61.6, -124.4, 67.2), box(-129.8, 67.2, -125, 77.2),
                 box(-85, 22.4, -79.8, 33.8), box(-86.1, 33.6, -80, 54.8), box(64.6, 187, 69.2, 262)]
for r in D["roads"]:
    k, w = r["k"], r["w"]
    if k not in ("footway", "steps", "path", "pedestrian", "corridor") and not r.get("c") or r["id"] in (1342782859, 1133776268, 193052875, 1482604324, 1482604325, 516113992, 1180964068, 1300659003, 548325548, 1148367038, 1148367039, 552529352, 1159597082, 1263483134, 1247652900): continue
    g = jalur(r["p"], w if w < 1.4 else max(w, 1.6), 1)
    if "Forest Walk" in nama(r): continue
    # lawn in the aerial image: beside the western car park, along the south kerb of the crossing road; the south-east is drawn by hand
    g = g.difference(unary_union([box(-82, -119, -73, -66), box(-46, -90, -14, -84), box(15.5, -86.5, 84, -81), blokTgr]))
    (selasar if r.get("c") or k == "corridor" else jalanKaki).append(g)
jalanKaki = [g.difference(blokPoros) for g in jalanKaki]      # the southern axis is drawn by hand
# the twin Labteks: OSM draws a corridor round each of them, but lawn runs right in under their eaves. Between them only the
# S-shaped decks' floors, the terrace at the western end, the lane and the winding garden path are paved.
kembar = unary_union([poly(b["p"]) for b in D["buildings"] if b["id"] in (119419735, 119419729, 119414691, 119422837)])
dekS = lambda x0, y0, x1, y1, s0, s1, ys, n0, n1, yn: unary_union([box(x0, y0, x1, y1), box(s0, ys, s1, y0 + 0.1), box(n0, y1 - 0.1, n1, yn)])
lantaiDek = unary_union([dekS(-26.7, 87.3, -16.4, 97.1, -20.6, -16.4, 79.9, -26.7, -22.6, 104.8), dekS(-93, 86, -82.5, 96, -86.7, -82.5, 78.5, -93, -88.9, 103.4), dekS(10.2, 87.7, 19.8, 97.3, 10.2, 13.8, 80.2, 16.2, 19.8, 105.2),
                         dekS(76.4, 87.6, 85.9, 97.3, 76.4, 80.3, 80.2, 81.9, 85.9, 105.2), dekS(106.3, 87.5, 116, 97.3, 106.3, 110, 80.2, 112, 116, 105.2)])
terasBarat = unary_union([box(-122.4, 86.4, -113.1, 94.7), box(-122.4, 94.6, -119.2, 103), box(-116.1, 78.4, -113, 86.5), box(-136, 88.4, -122.3, 91.5), box(-114.4, 23, -112.5, 54.6)])
geserT = lambda p: [(x + 1.5, y - 1.35) for x, y in p]
setapakTimur = unary_union([jalur(geserT([(18.2, 96.7), (21.5, 96.9), (24, 96.7), (26.2, 95.2), (27.9, 93.9), (29.9, 93.8), (31.4, 94.9), (32.8, 96.7), (34.2, 97.1), (35.8, 96.9), (38.3, 95.5), (57, 95.3)]), 1.15), jalur(geserT([(32.8, 96.7), (32.7, 99), (31.4, 101.2), (30.6, 106)]), 1.1), jalur(geserT([(39, 95.4), (39, 83)]), 1.05)])
lorongTimur = unary_union([box(58.4, 80.4, 62.8, 105), box(106.8, 40, 109.6, 56.6)])
# the two sloping drives that reach the ground floors of V and VIII from the south; paths at their feet
jalurMasuk = unary_union([box(-19.2, 20.4, -16, 56.4), poly([(10.3, 56.6), (13.8, 56.6), (13.8, 41), (13.3, 31), (15, 20.6), (12.2, 20.6), (11.6, 28.5), (10.3, 34)])])
sekitarKembar = unary_union([kembar.buffer(4.4, join_style=2), box(-131.5, 78, -15.6, 106), box(6.5, 79, 63.2, 108), box(103.5, 81, 117, 108), blokParkir, box(-20.5, 21, 14.6, 55)])
selasar = [g.difference(sekitarKembar) for g in selasar] + [lantaiDek, terasBarat, lorongTimur, box(-113.3, 129, -109.2, 137.6), box(-64.6, 129, -61.2, 138.6)]
jalanKaki = [g.difference(sekitarKembar) if g.intersects(sekitarKembar) else g for g in jalanKaki]
POROS = unary_union([box(-16.5, 34, 9, 139), box(-16.5, 163, 9.5, 282)])  # drawn by hand above, not from OSM's centre lines
kakiKampus = [g.difference(POROS) for g in jalanKaki if KAMPUS.buffer(4).contains(g.centroid)]
kakiLuar = [g.difference(unary_union([box(-29, -246, 30, -229.5), sisiSelatan, pulauSkanda.buffer(3)])) for g in jalanKaki if not KAMPUS.buffer(4).contains(g.centroid)]

# pavements beside the named campus roads, and beside the town's streets
tepiKampus = unary_union([jalur(r["p"], LEBAR.get(nama(r), 5) + 3.6, 1) for r in D["roads"] if r["k"] == "service" and re.match(r"Jalan .* ITB", nama(r)) and nama(r) not in ("Jalan X ITB", "Jalan II ITB")])
tepiKampus = tepiKampus.difference(blokPoros.union(blokTgr)).difference(unary_union([box(-126, -172, -20, -150), box(24, -164, 61, -150)])).difference(unary_union([box(-164, 147.5, -141, 303), box(-142, 262, -61.4, 303)])).union(box(-158.7, 224, -157.1, 252))
tepiKota = unary_union([jalur(r["p"], LEBAR.get(nama(r), r["w"] + 2.0) + {"Jalan Tamansari": 7.0, "Jalan Ir. H. Djuanda": 9.0}.get(nama(r), 4.0), 1) for r in D["roads"] if r["k"] in ("primary", "secondary", "tertiary")])

# ------------------------------------------------------------------ courts
# measured in the aerial image, not taken from OSM: courts with their surrounds, the pools' decks, the gravel track
LX, LY0, LY1, LR0, LR1 = -72.35, 507.3, 588.4, 38.05, 47.8
dalamTrek = sg(stadion(LX, LY0, LY1, LR0))
trek = [sg(stadion(LX, LY0, LY1, LR1)).difference(dalamTrek), sb(-34.4, 472.1, -24.55, 622.7).difference(dalamTrek)]  # the sprint straight runs on at both ends
ujung = dalamTrek.difference(sb(-200, 492.4, 60, 602.6))                          # bare clay behind the goals
lapanganBarat = [sb(-167.7, 586.2, -129.7, 625.1), sb(-167.1, 550.3, -129.4, 585.2), sb(-167.2, 508.9, -129.2, 542), sb(-167.2, 469.9, -129.2, 508.4)]
lapanganTimur = [sb(-9.9, 516.9, 13.4, 602)]
dek = [sb(14.5, 518, 51.6, 575.4), sb(14.6, 575.2, 38.2, 596.2), sb(16, 493.9, 39.1, 518)]   # three decks one storey up, built in halaman/saraga.ts
lapangan = lapanganBarat + lapanganTimur
lapangan.append(poly([(-47.8, -37.4), (-46.5, -82.35), (-13.9, -81.4), (-14.4, -58), (-15.4, -47.7), (-16.6, -36.4)]))  # basketball and volleyball by Campus Center Barat
lapangan.append(poly([(20.6, -63.1), (43.0, -62.4), (43.2, -34.8), (18.4, -35.5), (17.1, -39.3), (17.1, -39.6), (20.6, -41.7)]))   # the field of grey pavers east of the Boulevard
# the car park south-west of the courts is laid with dark brown blocks, level with the road
parkirBlok = PARKIR_BARAT.difference(SISI_BARAT)
lapangan.append(parkirBlok)
for a in D["areas"]:
    if a["k"] == "lapangan" and a.get("n") == "Lapangan Futsal": lapangan.append(poly(a["p"]))

# ------------------------------------------------------------------ everything else
gedung = [(b, poly(b["p"])) for b in D["buildings"] if b["id"] not in (185442860, 1157785486)]  # the children's pool; a lawn with a walk
gedungKampus = unary_union([g for b, g in gedung if b["c"]])
gedungSemua = unary_union([g for _, g in gedung])
# the twin Labteks stand on stone columns under deep eaves: the lawn runs in to a narrow strip round the columns' feet
# and the lawn comes up to the gate's two pavilions
paviliunGerbang = unary_union([poly(b["p"]) for b in D["buildings"] if b["id"] in (516113988, 516113989)])
# round the two Aulas the lawn runs in to the plinth of the galleries as well
kembarAula = {b["id"]: poly(b["p"]) for b in D["buildings"] if b["id"] in (119414694, 119419739)}
# the covered walks between the halls and the gate's guard rooms, in the frame of each hall
diAula = lambda x0, y0, *p: poly([(x0 + u * math.cos(0.028) - v * math.sin(0.028), y0 + u * math.sin(0.028) + v * math.cos(0.028)) for u, v in p])
persegiAula = lambda x0, y0, u0, v0, u1, v1: diAula(x0, y0, (u0, v0), (u1, v0), (u1, v1), (u0, v1))
selasarAula = [persegiAula(-65.85, -136.35, 32, -7.8, 42.4, -3.6), persegiAula(-65.85, -136.35, 32, 3.3, 42.4, 7.3), persegiAula(-65.85, -136.35, 41.1, -3.7, 42.4, 3.4),
               persegiAula(69.16, -133.1, -42.4, -7.4, -32, -3.3), persegiAula(69.16, -133.1, -42.9, 3.6, -32, 7.65), persegiAula(69.16, -133.1, -42.2, -3.4, -39.8, 3.7),
               # the narrow path from the guard room down to the car park
               jalur([(-21.9, -143.2), (-21.8, -149), (-19, -153.4)], 0.9)]
apron = gedungKampus.difference(unary_union([kembar, paviliunGerbang, *kembarAula.values(), *[poly(b["p"]) for b in D["buildings"] if b["id"] == 119524766]])).buffer(1.5, join_style=2).difference(gedungKampus).difference(unary_union(bedengLfm + jalanMuka)).union(paviliunGerbang.buffer(0.4, join_style=2).difference(gedungKampus))
taman = unary_union([poly(a["p"]) for a in D["areas"] if a["k"] == "taman"])
hutan = unary_union([poly(a["p"]) for a in D["areas"] if a["k"] == "hutan"])
halamanKota = gedungSemua.difference(gedungKampus).buffer(5).buffer(-1.5)

# bare earth in the southern gardens: the lot south of the crossing road where the bus stands, the strip behind the car park, two patches by the field
tanahSelatan = [poly([(-73.9, -105.6), (-53, -105.6), (-52.4, -107), (-54, -108.4), (-73.4, -108.9)])]
# the south-east, by hand (numbers shared with halaman/tenggara.ts): the wide steps between the two courts are cut out and built there
# Fisika: asphalt up to the plinths, the hedge bed before the gallery, the mossy apron, concrete between the wings and the inner lawn
pf = lambda *p: poly([(-120 + u * math.cos(.028) - v * math.sin(.028), -15 + u * math.sin(.028) + v * math.cos(.028)) for u, v in p])
bedengFis = pf((-16.2, 17.9), (32.6, 17.9), (32.6, 21.2), (-16.2, 22.3)); rumputFis = pf((3, -11.7), (22, -11.7), (22, -1), (3, -1))
apronFis = pf((-54.9, 24.2), (-54.6, 28.1), (-58, 28.1), (-62.2, 26.2), (-64.1, 22.6), (-64.3, 18.2), (-61, 18.2))
aspalFis = pf((-65.2, -33), (-63.2, -33), (-63.2, 18.2), (-55, 25), (-55, 27), (-37.3, 27), (-22, 27), (-22, 17.4), (32.6, 17.4), (32.6, 24), (-20, 30), (-65.2, 30)).difference(unary_union([bedengFis, apronFis]))
betonFis = pf((-63.4, -33), (35.4, -33), (35.4, 17.9), (-37, 17.9), (-37, 27.4), (-55, 27.4), (-61, 18.4), (-63.4, 18.4)).union(pf((-26.5, 13), (-22, 13), (-22, 28.2), (-26.5, 28.2))).difference(unary_union([rumputFis, bedengFis]))
tanggaTgr = box(135.4, -63.3, 141.3, -52.1)
lubang.append(tanggaTgr); lubang.append(lubangLfm)
betonTgr = [box(141.3, -63.4, 176.2, -51.9), box(147.6, -25.6, 192.6, -22.7), box(194.5, -70.5, 196.9, -26), poly([(195.6, -71.5), (197.8, -72), (197.8, -81), (195.6, -81.6)]), box(188.1, -4.6, 192.9, 9), box(187.6, 9, 190.6, 11), poly([(168.4, -210), (171.4, -210), (172.6, -150), (173.4, -134), (175.6, -134), (176.2, -150), (174.2, -224), (168.4, -224)]),
            box(130.7, -153, 134.6, -146.6), box(175.6, -18.3, 177.6, -16), box(79, 11, 84, 22), box(112.6, -142, 114.4, -132.3), box(207.6, 9.6, 214.8, 14), box(203, -19.4, 206.4, -14), box(143.4, -97.4, 151.9, -88.6), box(140, -141.8, 142.6, -129.6), box(172.3, -149, 177.6, -118.4), box(188, -49.7, 195, -26.6)]
conblockTgr = [box(80.4, -51.8, 81.3, -26.6), poly([(81.4, -66), (96.4, -66), (96.4, -60.4), (101.6, -60.4), (101.6, -57.2), (118, -56.8), (128, -58.6), (135.4, -58.8), (135.4, -52), (81.3, -52)]), poly([(124.6, -66.6), (124.6, -63.4), (135.4, -62.2), (135.4, -66.6)]), box(81.6, -18.2, 84.4, -14.6), box(108.1, -153.8, 110.3, -146), box(110.4, -142, 112.7, -132.3),
               jalur([(74.6, -169.6), (84.2, -179.3), (92.2, -188), (97.2, -192.6)], 1.25), jalur(lengkung([(108.6, -169.6), (109.8, -175), (110.4, -180.4), (110.1, -186.6), (107.4, -196.8)]), 1.25), jalur([(125.2, -170), (110.6, -187.4)], 1.25), box(133.4, -49, 139.6, -27.6)]
serasahTgr = [box(77.4, -49.2, 80.4, -26.6), poly([(73.2, -48.95), (72.8, -53), (76.5, -52.95), (80.4, -52.75), (80.4, -49), (77.4, -49)]), poly([(72.5, -61.2), (79, -61), (81.4, -62.5), (81.4, -66), (77.6, -69), (72.6, -69)]), poly([(158, -88.4), (193.6, -88.4), (187.8, -91.6), (180.4, -96.4), (174.4, -101.4), (170, -107.5), (166.6, -114), (166.6, -98)]), poly([(189.8, -99.2), (196.8, -93.6), (201.8, -89.8), (208, -88.4), (208, -104), (196, -108), (189, -105.4)]), poly([(77.6, -69), (88.4, -69), (88.4, -91), (96, -91), (96, -110), (88, -118), (77.6, -112)]),
              poly([(175.6, -107), (183, -106.2), (181, -120), (180, -134), (176, -134), (176, -122)]), poly([(145.6, -153.4), (155, -154), (162, -150.6), (168.6, -145.2), (172.6, -150), (172, -166), (145.6, -166)]), box(133.4, -49, 135.2, -27.6), box(160.4, -224, 168.4, -160)]
rumputTgr = [poly([(206, -33), (209, -33), (213.8, -58), (212.4, -75), (210, -90), (206, -90), (206, -69), (202.7, -70), (202.7, -78), (205.8, -80), (206, -69)]).buffer(0), poly([(183, -134), (206, -134), (206, -120.5), (189, -120.5)]), box(204, 14, 218, 22), box(188.2, 3.8, 190.1, 8.6), box(202.6, -19, 206.8, 11)]
# concrete at Saraga: walks round the western courts and the track, the paved square at the hall's bridge, strips beside the courts
yard = poly([(-28.9, 443.8), (-27, 436), (-28.7, 426.5), (-25, 424.6), (-20.4, 426.5), (-19.7, 431), (-21.5, 437.5), (-18, 442), (-10.4, 452.5), (-10.4, 471), (-22, 471), (-22, 459), (-33, 460), (-33, 452), (-27.8, 447.6)])
betonSaraga = unary_union([sb(-182.6, 465, -120, 470), sb(-183, 625, -121, 630), sb(-182.6, 469, -177.5, 626), sb(-178, 469, -167, 626), sb(-182, 536, -128.6, 559.5), sb(-129.8, 465, -121.9, 630), sb(-24.6, 602, 14, 607), yard, sb(-20.6, 622.5, -9, 629), sb(13, 487, 18, 602)])
G = dict.fromkeys(LAPIS)
G["lubang"] = unary_union(lubang)
G["air"] = unary_union(air)
G["lapangan"] = unary_union(lapangan)
G["trek"] = unary_union(trek)
G["andesit"] = unary_union(andesit).difference(unary_union([simpang, gerbangLajur, masuk, box(-30, -224, 30, -217.4)]).difference(silang))
# the Boulevard's paving runs on over the road that crosses it; elsewhere asphalt wins
G["granit"] = unary_union(granit)
G["andesit"] = G["andesit"].union(seberang).difference(G["granit"])
potong = aspalSemua.difference(unary_union([blvPaving, silang, seberang, kipasUtara]))
G["andesit"] = G["andesit"].difference(potong)
G["aspal"] = potong
G["paving"] = unary_union(kakiKampus + taman8 + jalanX + [lantaiB, lantaiT, tepiKampus.intersection(KAMPUS.buffer(8)).difference(POROS), sb(-17.5, 468, -10, 604)])
G["conblock"] = unary_union(selasar + pelataranFoto + conblockSelatan + conblockTgr + jalanMuka + [tanjakanLfm, setapakLfm] + [tgSetapak.difference(unary_union(tgPelataran + [tgBeton])), tgBalkon])
# the gravelled verge with its worn white kerb along the hall's side of Jalan I
G["trotoar"] = unary_union(kakiLuar + [poly([(-112.7, -158.75), (-62, -158.25), (-42.6, -157.7), (-42.6, -158.9), (-62, -159.6), (-112.7, -160.6)]), *kakiGanesha, kakiSelatan, pulauSkanda.difference(pulauSkanda.buffer(-1.35)), tepiKota.difference(unary_union([jalurGanesha, sisiSelatan, pulauSkanda])), lempeng, box(-15.5, 37, -12.5, 46.5), tgJalan, *trotoarPoros]).difference(median)
G["beton"] = unary_union([*selasarAula, alasHalte, tgBeton, *tgPelataran, setapakTimur, jalurMasuk, *betonSelatan, *betonTgr, *kipasBeton, *tamanL, *[q.difference(unary_union(tamanUtara)) for q in betonUtara], apron, gedungSemua.difference(kembar).buffer(-0.6), kembar.buffer(-2.6, join_style=2), pulauUtara, pulauPergola, pulauTeluk, median, *dek, betonSaraga])
G["rumput"] = unary_union([taman, KAMPUS.buffer(3), jalurGanesha, pulauSkanda, tepiSkanda, box(-24, -218, -12, -205), box(9, -218, 28, -205), box(-190, 440, 150, 640)]).difference(hutan.union(ujung)).union(dalamTrek.difference(ujung)).difference(unary_union([kipasTanah, *tanahSelatan])).union(unary_union(pulauBarat))
G["serasah"] = hutan.difference(unary_union([*tanahSelatan, sb(-20, 560, 14, 640)])).union(unary_union(serasahTgr + bedengLfm)).difference(unary_union(rumputLfm))
G["rumput"] = G["rumput"].difference(unary_union(serasahTgr + bedengLfm + [kerikilLfm])).union(unary_union(rumputTgr + rumputLfm))
G["tanah"] = unary_union([halamanKota, ujung, kipasTanah, *tanahSelatan, kerikilLfm])
kakiKembar = kembar.buffer(-1.05, join_style=2).difference(kembar.buffer(-2.6, join_style=2))  # bare earth between the columns' feet
G["tanah"] = G["tanah"].union(kakiKembar); G["rumput"] = G["rumput"].difference(kakiKembar)
halSipil = [("aspal", box(-179.4, -114, -171.6, -99.8)), ("aspal", poly([(-181.6, -77.6), (-129, -76.4), (-129, -69.4), (-181.6, -71.2)])), ("paving", poly([(-129, -76.4), (-96, -75.4), (-96, -66.8), (-129, -67.6)])), ("beton", poly([(-184, -115.2), (-181.4, -115.2), (-181.4, -44), (-184, -44)])), ("rumput", poly([(-116.4, -98.9), (-85, -98), (-85, -94.4), (-116.4, -95.2)])),
            ("beton", poly([(-171, -100.6), (-116.4, -99.1), (-81, -98.1), (-81, -100.4), (-171, -102.6)])), ("conblock", box(-84.6, -100.4, -80.8, -44)), ("beton", poly([(-176, -57), (-145, -56), (-145, -44), (-176, -44)]))]
# the south-western gardens: narrow concrete paths across the lawns, the motorcycle park, the covered lane beside it; OSM's car parks there do not exist
tamanBD = [poly([(-180, -120), (-170, -119.6), (-116, -118.2), (-98, -117.6), (-98, -130.5), (-98.8, -143.4), (-89.2, -144), (-88.6, -156.6), (-112.7, -156.9), (-112.7, -158.5), (-163.4, -158.5), (-173, -149), (-180.6, -133)]),
           poly([(-175.2, -166.2), (-52.5, -166.2), (-52.5, -213), (-118, -230), (-168, -234), (-169.8, -222), (-169.8, -171), (-175.2, -170.6)]), poly([(-198, -124), (-190.4, -132), (-187.4, -141), (-184, -146), (-179.4, -154), (-179.4, -158.4), (-187.6, -160.2), (-199, -157), (-202, -150), (-206, -141), (-208, -130), (-201, -127.5)]),
           poly([(-189, -168.6), (-181, -168.6), (-180.9, -234), (-188.5, -234)])]
setapakBD = [jalur(lengkung(p), 1.15) for p in ([(-101.4, -135.4), (-109, -136.2), (-124.6, -139.4), (-135.6, -143.8), (-144.6, -147.6), (-150.4, -157.6)], [(-152, -142), (-141, -145.6), (-133, -151.9), (-127.4, -158.6)], [(-101.6, -135.6), (-106, -146), (-111.6, -157.4)],
              [(-162.8, -171), (-157, -185), (-154.4, -192.4), (-154.2, -200), (-156.4, -209.4), (-159.4, -220), (-162, -225)], [(-154.3, -191.8), (-145.8, -183.8), (-135.8, -176.2), (-128, -172.4), (-117.6, -166.4)], [(-108.2, -172.2), (-99.6, -177.5), (-87, -181.9), (-77.6, -178.8), (-62, -174)],
              [(-152, -219.4), (-140.6, -213.8), (-123.2, -206.2), (-97, -195), (-78.2, -188.8), (-67, -183.8), (-53, -174)], [(-87, -181.9), (-98.2, -185), (-105.2, -190), (-108.8, -196.2), (-110, -201)])]
parkirBD = poly([(-163.4, -165.4), (-151.8, -165.4), (-151.8, -171.8), (-163.4, -171.8)]); motorBD = poly([(-212, -169), (-189, -168.6), (-188.5, -234), (-205, -234)]); jalurBD = poly([(-181, -168.6), (-175.2, -168.6), (-175.2, -170.6), (-169.8, -171), (-169.8, -222), (-181, -222)])
halBD = [("rumput", unary_union(tamanBD).difference(unary_union(setapakBD + [parkirBD]))), ("beton", unary_union(setapakBD).intersection(unary_union(tamanBD))), ("aspal", parkirBD), ("conblock", motorBD), ("beton", jalurBD)]
halSipil = halSipil + halBD
blokFis = unary_union([aspalFis, betonFis, apronFis, bedengFis, rumputFis] + [g for _, g in halSipil])
for n in LAPIS:
    if n not in ("lubang", "air") and G[n] is not None and not G[n].is_empty: G[n] = G[n].difference(blokFis)
for n, g in (("aspal", aspalFis), ("beton", betonFis), ("andesit", apronFis), ("serasah", bedengFis), ("rumput", rumputFis), *halSipil): G[n] = G[n].union(g)
# ------------------------------------------------------------------ the yard east of Labtek VII and VIII
# Everything between their terraces, GKU Timur, Lab Doping and the hydraulics laboratory, measured in two photos whose cameras were solved
# (A2613-ITB-Labtek_VIII_3 and _4) and in the 2016 orthophoto. The numbers are shared with src/kampus/nyata/halaman/timur.ts.
TIMUR = unary_union([box(118, 24, 152.95, 139), box(105.4, 41, 119, 139), box(133.4, 24, 192, 75.2), box(84.1, 45, 106, 59.6)])
# the low white wall along the pavement; west of it the ground lies a storey lower: a lane that dives from the car park, and the yard under the terraces
DINDING = [(121.2, 41.2), (120.3, 50), (119.25, 61), (119.2, 69.5), (119.35, 73.3), (119.6, 76), (119.95, 87.7)]
lubangTimur = [poly([(84.1, 53.2), (106.4, 53.2), (106.4, 44.9), (109.6, 44.9), (109.6, 53.2), (115.4, 53.2), (115.75, 50), (116.6, 41.2), *DINDING, (109.85, 87.7), (109.85, 82.9), (105.2, 82.9), (105.2, 59.6), (84.1, 59.6)]), box(84.1, 45, 87, 53.3),
               poly([(112.6, 103.6), (121.1, 103.6), (121.3, 118), (112.6, 118)]), poly([(112.6, 121.7), (121.4, 121.7), (121.6, 130.2), (112.6, 130.2)])]
# the water flume that rings the hydraulics laboratory
SALURAN = [(133.9, 138.9), (133.9, 110), (134.2, 107.6), (135.1, 105.3), (136.6, 103.4), (138.7, 102.1), (141, 101.5), (149.3, 101.3), (149.3, 103.2), (141.4, 103.3), (139.4, 103.8), (137.9, 104.9), (136.9, 106.4), (136.45, 108.2), (136.45, 138.9)]
lubangTimur.append(poly(SALURAN))
aspalTimur = [poly([(126.35, 139.1), (126.35, 43.2), (126.1, 41.9), (125.4, 40.8), (124.4, 40.2), (122.4, 40), (117.9, 40.5), (117.9, 33.4), (123, 34.3), (124.6, 34.6), (125.6, 34.3), (126.5, 33.2), (126.5, 27.4), (126, 25.6), (124.9, 24.5), (123.4, 23.9), (135.4, 23.9), (134.1, 24.8), (133.4, 26.4),
                    (133.4, 54.2), (133.9, 55.6), (135.2, 56.4), (140.6, 56.4), (140.6, 50.6), (171.4, 50.6), (171.4, 57.8), (178.6, 57.8), (178.6, 55.4), (184, 54), (185.6, 46.5), (186.8, 41.5), (188.6, 37), (188.8, 34.4), (186.8, 30), (186.3, 24), (192, 23.9), (192, 75.2), (184.6, 75.2), (183.6, 63.2), (182, 61.4), (178, 60.6), (135, 60.3), (133.6, 61),
                    (133.1, 62.4), (133.1, 69), (133.7, 70.2), (135, 70.7), (153, 70.7), (153, 74.2), (138, 74.2), (136.8, 74.6), (136.15, 75.4), (136.15, 76.2), (136.7, 77), (137.6, 77.16), (147.55, 77.16), (147.55, 85.35), (133.35, 85.35), (133.35, 100.5), (132.9, 102.5), (132.1, 104.2), (132.1, 139.1)])]
rumputTimur = unary_union([poly([(121.35, 41.6), (124.5, 42.6), (124.5, 57.6), (119.6, 57.6), (120.35, 50)]), poly([(119.75, 79.5), (123.3, 79.5), (123.2, 84), (122.7, 90), (122.9, 97), (120.3, 97), (120, 87.7)]), poly([(121.1, 98.6), (124.6, 98.6), (124.6, 116.6), (121.3, 116.6)]), box(121.7, 122.4, 124.6, 129.6)])
trotoarTimur = poly([(126.4, 139), (126.4, 43), (125.9, 41.4), (124.6, 40.2), (121.2, 40.6), *DINDING, (120.3, 97), (120.9, 103.6), (121.3, 118), (119, 118), (119, 121.7), (121.4, 121.7), (121.6, 130.2), (122.4, 130.2), (122.4, 139)]).union(poly([(124.6, 26), (126.6, 26), (126.6, 34.6), (124.6, 34.6)]))
taman3T = unary_union([box(133.4, 66.6, 139.2, 67.9), box(139, 66.3, 147.6, 70.4)])     # the brown path through the flower bed
# laid as one piece over whatever the open data put there
kakiT = kembar.buffer(-1.05, join_style=2)
halTimur = [("lubang", unary_union(lubangTimur)), ("aspal", unary_union(aspalTimur)), ("paving", unary_union([trotoarTimur.difference(rumputTimur), taman3T])),
            ("conblock", unary_union([poly([(136.1, 85.3), (147.5, 85.3), (147.5, 77.1), (152.95, 77.1), (152.95, 97.6), (136.1, 97.6)]), poly([(153.2, 74.15), (138, 74.15), (136.1, 75.4), (136.1, 76.2), (137.6, 77.2), (153.2, 77.2)]), box(104.4, 83, 106.3, 101.8)])),
            ("beton", unary_union([gedungSemua.difference(kembar).buffer(-0.6), box(149.4, 97.5, 152.2, 114), poly([(136.4, 138.9), (136.4, 108.2), (137, 106.4), (138, 105), (139.4, 103.9), (138.6, 138.9)]), poly([(178.4, 43.9), (183, 43.2), (186.4, 41.4), (188.6, 37), (188.8, 34.4), (185.8, 32.6), (183, 35), (178.4, 38.4)])])),
            ("serasah", unary_union([poly([(133.5, 25), (135.6, 25), (135.2, 55.8), (134.4, 55.8), (133.5, 54.4)]), box(132.2, 104.2, 133.9, 138.9), poly([(147.6, 60.4), (183.4, 61.4), (184.4, 75), (147.6, 70.6)])]))]
halTimur[2] = ("paving", unary_union([halTimur[2][1], box(146, 23, 173.2, 29.6)])); halTimur[4] = ("beton", unary_union([halTimur[4][1], box(141, 23.9, 146, 30), box(174.5, 24.4, 178.7, 32)]))   # brick stalls south of Lab Doping
ruangT = TIMUR.difference(kakiT).difference(box(133.4, 23, 193, 34).difference(box(140.6, 23, 179, 32.4)))                         # south of y 34 the ground of the south-east stands
isiT = unary_union([g for _, g in halTimur])
for n in LAPIS:
    if G[n] is not None and not G[n].is_empty: G[n] = G[n].difference(ruangT)
sisaT = ruangT
for n, g in halTimur + [("rumput", ruangT)]:
    g = g.intersection(sisaT); G[n] = G[n].union(g); sisaT = sisaT.difference(g)
# wooded in the satellite image, empty in OSM: the river bank west and north of Sabuga, the grounds of the waterworks south of the park
# (outlines shared with halaman/hutan-tepi.ts)
hutanTepi = unary_union([poly([(-205, 440), (-170, 632), (-150, 640), (-150, 752), (-300, 748), (-310, 700), (-312, 640), (-320, 590), (-348, 575), (-375, 545), (-400, 500), (-400, 440)]), poly([(-95, -625), (120, -625), (128, -400), (-160, -400), (-150, -470), (-118, -540)])])
atasnya = unary_union([G[k] for k in LAPIS if G.get(k) is not None and k not in ("kota", "rumput")])
bakAir = box(-42, -548, 66, -425)
G["serasah"] = G["serasah"].union(hutanTepi.difference(bakAir).difference(atasnya).difference(G["rumput"]))
G["rumput"] = G["rumput"].union(bakAir.difference(atasnya))
G["kota"] = DUNIA
sisa, hasil = DUNIA, {}
for n in LAPIS:
    g = G[n].intersection(sisa) if not G[n].is_empty else G[n]
    if n in ("paving", "trotoar", "rumput", "beton", "tanah", "conblock"): g = g.buffer(-0.12, join_style=2).buffer(0.12, join_style=2).intersection(sisa)  # no slivers
    g = g.simplify(0.02)
    if g.geom_type == "GeometryCollection": g = unary_union([q for q in g.geoms if q.area > 0])  # a stray edge has no boundary
    hasil[n] = g; sisa = sisa.difference(g)
luas = {n: round(g.area) for n, g in hasil.items()}
print("luas m²", luas)

# ------------------------------------------------------------------ terrain with flat pads
mentah = np.frombuffer((lambda d: gzip.decompress(d) if d[:2] == b"\x1f\x8b" else d)((ROOT / "public/nyata/medan.bin").read_bytes()), "<i2")
nx, ny = (X1 - X0) // S + 1, (Y1 - Y0) // S + 1
asli = ROOT / "alat-itb/.medan-mentah.npy"
if asli.exists() and "--ulang" not in sys.argv: H0 = np.load(asli)
else: H0 = mentah[:nx * ny].reshape(ny, nx).astype(np.float64) / 50; np.save(asli, H0)
gx, gy = np.meshgrid(np.arange(nx) * float(S) + X0, np.arange(ny) * float(S) + Y0)
pts = shapely.points(gx.ravel(), gy.ravel())
# The open elevation data keeps the lowest of its surroundings, so the terrace above the Cikapundung valley comes out up to
# 5 m too low. Heights measured from two drone photos (spacing of the parking lines, kerbs, storeys): x, y, m above DATUM.
UKURAN = [
    (-154.5, 214, 9.8), (-154.5, 225, 10.3), (-154.5, 235, 11.0), (-154.5, 245, 12.0), (-154.5, 255, 12.9), (-151.5, 265, 13.6), (-146, 271.5, 13.95),
    # Jalan V from the solved street photo of Labtek X (its roof and masts fix the camera)
    (-64, 276, 12.3), (-74, 277, 12.75), (-90, 277, 13.5), (-105, 277, 13.85), (-119, 277, 14.0), (-130, 277, 14.1), (-139, 276.5, 14.1), (-128, 292, 14.7),
    (-117, 300, 15.0), (-117, 320, 15.1), (-122, 345, 15.1), (-114, 364, 14.8), (-115, 378, 13.7), (-74, 290, 13.6), (-74, 310, 14.2), (-74, 330, 14.6), (-88, 357, 14.7), (-104, 357, 14.8),
    (-238, 190, 9.2), (-238, 205, 10.3), (-238, 222, 11.6), (-238, 235, 12.6), (-238, 250, 13.8), (-238, 268, 14.6), (-238, 285, 14.9), (-234, 302, 15.1), (-234, 320, 15.4), (-230, 336, 15.7),
    (-211, 330, 15.8), (-190, 331, 15.7), (-165, 332, 15.4), (-143, 332, 15.3), (-130, 325, 15.1), (-135, 312, 15.0), (-205, 356, 15.6), (-185, 357, 15.6), (-165, 361, 15.5), (-150, 362, 15.3), (-136, 354, 15.2), (-170, 372, 15.0), (-170, 381, 14.3),
    (-210, 341, 14.4), (-190, 281, 14.6), (-216, 286, 14.6), (-155, 282, 14.7), (-258, 200, 9.0), (-258, 250, 11.6), (-258, 300, 13.2), (-256, 340, 13.6), (-255, 372, 10.5)]
# and where the data was right all along
BENAR = [(x, 205) for x in range(-330, -50, 20)] + [(-52, y) for y in range(215, 390, 12)] + [(x, 396) for x in range(-330, -50, 20)] + [(-300, y) for y in range(205, 396, 20)] + [(x, 262) for x in (-140, -128, -116)] + [(x, 240) for x in (-140, -110, -80)]
if "--mentah" not in sys.argv:
    from scipy.interpolate import RBFInterpolator
    di = lambda x, y: nd.map_coordinates(H0, [[(y - Y0) / S], [(x - X0) / S]], order=1)[0]
    naikan = RBFInterpolator(np.array([(x, y) for x, y, _ in UKURAN] + BENAR, float), np.array([z - di(x, y) for x, y, z in UKURAN] + [0.0] * len(BENAR)), kernel="linear")
    kotak = (gx > -300) & (gx < -52) & (gy > 205) & (gy < 396)
    D0 = np.zeros(H0.shape); D0[kotak] = naikan(np.stack([gx[kotak], gy[kotak]], 1)); H0 = H0 + nd.gaussian_filter(D0, 0.8)
    # The middle of the south: there the open data carries roofs and tree tops, up to 2.6 m too high along the Boulevard. Levels from the
    # solved photos of both Campus Centers, the Boulevard and the basketball court; the roads at x ±73, Jalan III and the gate were right.
    # The drive runs level to the north gate; the road crests at the junction and falls 1.8 m to Jalan Ganesha. Lamp posts, the level eaves
    # beside the lanes, the rims of the copper drum and the creeper on the park's balcony fix the horizon of the two gate photographs.
    zB = lambda y: np.interp(y, [-243, -232, -222, -214, -207.4, -200, -196, -190, -184, -180, -172, -166, -160, -153, -146, -137, -125, -113, -93, -72, -24, -12], [-1.02, -1.0, -0.95, -0.86, -0.73, -0.57, -0.45, -0.25, -0.03, 0.15, 0.52, 0.85, 1.14, 1.42, 1.64, 1.84, 1.98, 2.04, 2.07, 2.12, 2.20, 2.20])
    SELATAN = [(-2.1 - 0.029 * y + d, y, float(zB(y))) for y in range(-140, -20, 8) for d in (-10, 0, 10)]
    SELATAN += [(x, y, 2.30) for x in (-46, -38, -30, -22) for y in (-38, -50, -62, -74, -82)] + [(x, y, 2.25) for x in (20, 30, 40) for y in (-40, -52, -64)]
    SELATAN += [(56, y, 4.3) for y in (-38, -50, -62)] + [(-55, y, 4.35) for y in (-36, -48, -60, -72)] + [(x, -26, 4.35) for x in (-66, -56, -46, -36, -28, 28, 38, 48, 58, 66)]
    SELATAN += [(-20, -86.3, 2.3), (-35, -86.7, 2.6), (-50, -86.9, 2.95), (-62, -86, 3.25), (20, -80.4, 2.3), (35, -79.7, 2.6), (50, -79, 2.9), (66, -78, 3.25)]
    TEPI = [(s * 74, y) for s in (-1, 1) for y in range(-146, 10, 8)] + [(x, y) for y in (-149, 9) for x in range(-70, 75, 10)]
    turunkan = RBFInterpolator(np.array([(x, y) for x, y, _ in SELATAN] + TEPI, float), np.array([z - di(x, y) for x, y, z in SELATAN] + [0.0] * len(TEPI)), kernel="linear")
    kotak = (np.abs(gx) < 74) & (gy > -149) & (gy < 9)
    D1 = np.zeros(H0.shape); D1[kotak] = turunkan(np.stack([gx[kotak], gy[kotak]], 1)); H0 = H0 + nd.gaussian_filter(D1, 0.6)
    # From the junction to the park the open data is up to 2 m too high (the trees of Jalan Ganesha). The axis from the gate photographs, the sides
    # and the street from the open spots of a second open elevation model (Copernicus GLO-30, levelled on the courts and the park).
    PINTU = [(-2.1 - 0.029 * y + d, y, float(zB(y))) for y in (-160, -166, -172, -178, -184, -190, -196, -202, -208, -214, -219) for d in (-14, 0, 14)]
    PINTU += [(x, -160, z) for x, z in ((-152, 1.7), (-121, 1.4), (-90, 1.62), (-62, 1.76), (-34, 1.7), (28, 1.5), (45, 1.76), (66, 1.58), (94, 1.2), (125, 0.72), (155, 0.0))]
    PINTU += [(x, -190, z) for x, z in ((-152, 0.35), (-121, 0.2), (-90, 0.3), (-62, 0.3), (-36, 0.2), (42, 0.3), (66, 0.35), (94, 0.4), (125, -0.1), (155, -0.6))]
    PINTU += [(x, -220, z) for x, z in ((-152, -1.2), (-121, -1.05), (-90, -0.92), (-60, -0.86), (-30, -0.8), (30, -0.8), (60, -0.77), (90, -0.77), (121, -0.85), (155, -1.05), (182, -1.4))]
    PINTU += [(x, -239, z) for x, z in ((-121, -1.35), (-90, -1.15), (-60, -1.05), (-30, -1.0), (0, -0.97), (30, -0.95), (60, -0.85), (90, -0.8), (121, -0.95), (155, -1.4))]
    TEPI2 = [(x, y) for x in range(-210, 211, 20) for y in (-146, -262)] + [(s * 210, y) for s in (-1, 1) for y in range(-256, -146, 12)]
    turunkan2 = RBFInterpolator(np.array([(x, y) for x, y, _ in PINTU] + TEPI2, float), np.array([z - di(x, y) for x, y, z in PINTU] + [0.0] * len(TEPI2)), kernel="linear")
    kotak = (np.abs(gx) < 210) & (gy > -262) & (gy < -147.5)
    D2 = np.zeros(H0.shape); D2[kotak] = turunkan2(np.stack([gx[kotak], gy[kotak]], 1)); H0 = H0 + nd.gaussian_filter(D2, 0.7)
    # East of the road at x 70 the open data lies up to 2 m too low. Levels from the drone photo of the official map (camera solved) along
    # lines whose plan the orthophoto gives: Jalan III before GKU Timur 4.0, Jalan I falling southwards from 3.9 to -1, the court before the
    # SAPPK bridge level with the western road at 3.65, the tennis court at -1.06.
    jT = lambda y: float(np.interp(y, [-100, -88, -81, -72, -63, -55, -45, -31, -20, -10, 0, 10, 21, 30], [-1.05, -1.0, -0.85, -0.35, 0.25, 0.8, 1.2, 1.8, 2.25, 2.7, 3.1, 3.5, 3.9, 4.2]))
    TENGGARA = [(x, y, jT(y)) for y in range(-88, 30, 8) for x in (195, 201, 207)] + [(214, y, jT(y) - 0.2) for y in range(-20, 12, 8)] + [(x, 19.5, 4.15 - 0.004 * (x - 129)) for x in (133, 145, 157, 169, 181)]
    TENGGARA += [(x, -21, float(np.interp(x, [78, 98, 120, 139, 155, 170, 185, 197], [4.3, 3.95, 3.5, 3.1, 2.9, 2.65, 2.45, 2.25]))) for x in range(80, 192, 12)] + [(x, y, 3.65) for x in (82, 95, 108, 121, 132) for y in (-54, -65)]
    TENGGARA += [(183, -97.5, -0.98), (173, -108, -0.92), (171.5, -120, -0.82), (170.5, -132, -0.62), (162, -146, -0.1), (150, -151.6, 0.3)] + [(x, y, -1.06) for x in (212, 220, 228) for y in (-62, -76, -92)] + [(x, y, -1.05) for x in (186, 198) for y in (-112, -126, -140)]
    TENGGARA += [(x, -100, z) for x, z in ((92, 1.9), (110, 1.6), (128, 1.45), (146, 1.2))] + [(x, -124, z) for x, z in ((112, 1.3), (128, 1.2), (146, 0.8))] + [(210, 27, 3.9), (190, 30, 4.25), (170, 30, 4.4), (150, 30, 4.5)]
    TEPI3 = [(74, y, 0.0) for y in range(-146, 18, 8)] + [(x, -148, 0.0) for x in range(82, 184, 12)] + [(236, y, 0.0) for y in range(-146, 44, 10)] + [(x, 14, 0.0) for x in (82, 92, 102, 112)] + [(x, 44, min(2.0, max(0.0, (x - 150) * 0.045))) for x in range(134, 236, 12)] + [(x, -148, 0.0) for x in (196, 210, 224)]
    turunkan3 = RBFInterpolator(np.array([(x, y) for x, y, _ in TENGGARA] + [(x, y) for x, y, _ in TEPI3], float), np.array([z - di(x, y) for x, y, z in TENGGARA] + [d for _, _, d in TEPI3]), kernel="linear")
    kotak = (gx > 74) & (gx < 236) & (gy > -148) & (gy < 44) & ~((gx < 130) & (gy > 12))
    D3 = np.zeros(H0.shape); D3[kotak] = turunkan3(np.stack([gx[kotak], gy[kotak]], 1)); H0 = H0 + nd.gaussian_filter(D3, 0.6)
    # The east: the open data lets the campus sink towards Dago from Labtek VII on, 0.4 m too low at the road beside it and 1.5 m at GKU Timur.
    # Levels of the road, the pavement and the forecourt from the two solved photos of Labtek VIII; further east they are carried on.
    BARAT_J = [(24, 4.9), (32, 5.2), (41, 5.6), (49, 5.95), (56.4, 6.3), (65.5, 6.77), (72, 7.05), (78.5, 7.28), (88.5, 7.6), (96.4, 7.78), (104, 7.9), (112, 8.0), (120, 8.08), (128, 8.15), (138, 8.2)]
    TIMUR_J = [(24, 4.95), (32, 5.3), (41, 5.75), (49, 6.15), (56.4, 6.5), (62, 6.75), (69.5, 7.07), (75.5, 7.4), (84, 7.72), (92.6, 7.95), (104, 8.02), (115, 8.1), (128, 8.2), (138, 8.25)]
    TIMURAN = [(126.3, y, z) for y, z in BARAT_J] + [(133, y, z) for y, z in TIMUR_J] + [(121.5, 42, 5.5), (121.2, 49, 5.45), (120.8, 58, 5.92), (120.5, 66, 6.35), (120, 76, 6.87), (120.3, 89, 7.15), (120.6, 94.5, 7.33), (121.4, 104, 7.55), (121.8, 117, 7.8)]
    TIMURAN += [(x, y, 7.75) for x in (138.5, 145, 151) for y in (76, 84, 97)] + [(136.5, 80, 7.7), (136, 72, 7.35), (142, 72, 7.6), (151, 72, 7.68), (140, 66, 7.15), (147, 66, 7.2), (140, 58.5, 6.55), (150, 58.5, 6.45), (165, 58, 6.1), (178, 57, 5.8)]
    TIMURAN += [(x, 42, 5.92) for x in (90, 98, 106)] + [(x, 37, 5.85) for x in (92, 104, 112)] + [(119, 38, 5.7), (96, 31, 5.7), (110, 29, 5.5), (188, 62, 5.3), (188, 46, 4.7), (188, 32, 4.0), (188, 24, 3.4), (160, 24, 4.3), (203, 21.5, 2.3), (214, 32, 2.7), (218, 46, 3.3), (220, 62, 3.9), (221, 80, 4.6), (222, 100, 4.9)]
    TEPI_T = [(84, y) for y in range(12, 154, 6)] + [(x, 153) for x in range(90, 244, 8)] + [(x, 13) for x in range(90, 244, 8)] + [(240, y) for y in range(12, 154, 8)]
    naikTimur = RBFInterpolator(np.array([(x, y) for x, y, _ in TIMURAN] + TEPI_T, float), np.array([z - di(x, y) for x, y, z in TIMURAN] + [0.0] * len(TEPI_T)), kernel="linear")
    kotak = (gx > 84) & (gx < 240) & (gy > 13) & (gy < 153)
    D4 = np.zeros(H0.shape); D4[kotak] = naikTimur(np.stack([gx[kotak], gy[kotak]], 1)); H0 = H0 + nd.gaussian_filter(D4, 0.5)
# buildings whose floor was measured, so that neighbours on a slope do not share one pad
ALAS = {119419842: 10.45, 119419843: 8.85, 632822396: 10.4, 119419847: 14.7, 203438488: 14.7, 119419852: 14.3, 548325554: 15.5, 119419851: 15.3, 231190105: 15.2, 231190106: 15.1, 297868571: 14.6, 548325558: 4.05, 297868569: 2.1, 203436860: 5.75, 119418836: 5.35, 119418838: 5.1, 119418839: 5.15, 1472520488: 5.2}
H, tetap = H0.copy(), np.zeros(H0.shape, bool)
# the twin Labteks: height of the ground at the feet of their columns, from the photographs whose cameras were solved
TAPAK_KEMBAR = {119419735: lambda x, y: 6.92 + 0.006 * (y - 67.1), 119419729: lambda x, y: 7.08 + 0.004 * (y - 115.4), 119414691: lambda x, y: 7.45 + 0.008 * (y - 116.9), 119422837: lambda x, y: 6.68 - 0.0059 * (x - 60) + 0.008 * (y - 68.5)}
ALUN_ALUN = (119423378, 119423239, 203438496)                                       # see "alun-alun" below
# the buildings of the south-east stand on sloping ground of their own: (x, y) -> height, see "tenggara" below
TAPAK_TGR = {119422838: lambda x, y: np.full_like(x, 3.65), 119524765: lambda x, y: np.full_like(x, 3.65), 648349121: lambda x, y: np.full_like(x, 0.45), 119422833: lambda x, y: np.interp(y, [-50, -44, -32, -27], [0.4, 0.8, 1.9, 2.4]) + np.interp(y, [-50, -27], [0, 1]) * (167 - x) * 0.018,
             119422841: lambda x, y: np.where(y > -72, 0.38, np.interp(x, [140, 160, 196], [0.4, 0.1, -0.85])), 119422840: lambda x, y: np.interp(y, [-88, -70], [2.2, 3.62]), 119524767: lambda x, y: np.interp(x, [98, 140, 158, 167], [1.6, 1.35, 0.3, -0.7]), 548474102: lambda x, y: np.full_like(x, 1.2),
             # the two Aulas: their galleries lie a step or two above the lawn
             119414694: lambda x, y: np.interp(y, [-152, -118], [2.7, 3.0]), 119419739: lambda x, y: np.interp(x, [36, 60, 107], [2.0, 1.95, 1.55]),
             # the film society's hall: dark tiles a hand above the lane
             119524766: lambda x, y: np.full_like(x, 2.2),
             119423134: lambda x, y: np.interp(x, [82, 98, 130, 153, 189], [4.35, 4.1, 3.8, 3.6, 3.2]), 119524760: lambda x, y: np.interp(y, [-20, 10], [2.2, 3.4])}
# GKU Timur, Lab Doping, Labtek XVII, the hydraulics laboratory: level at the front, falling with the land to the east
TAPAK_TIMUR = {119424003: lambda x, y: 7.72 - 0.045 * np.maximum(0, x - 166), 297868570: lambda x, y: 5.95 - 0.012 * (x - 138), 1157785484: lambda x, y: 4.75 - 0.05 * (x - 192) + 0.016 * (y - 52), 119424001: lambda x, y: 8.0 - 0.014 * (x - 138)}
rata = [(g.buffer(2.2, join_style=2), 1.0) for b, g in gedung if b["id"] not in TAPAK_TIMUR and g.area > 60 and b["id"] not in ALAS and b["id"] not in TAPAK_TGR and b["id"] not in TAPAK_KEMBAR and b["id"] not in ALUN_ALUN]
kelompok = unary_union([g for g, _ in rata])
for g in (kelompok.geoms if kelompok.geom_type == "MultiPolygon" else [kelompok]):
    m = shapely.contains(g, pts).reshape(H.shape)
    if m.any():
        # long buildings on a slope keep half of it: their plinths take up the rest
        H[m] = np.mean(H0[m]) if g.area < 2600 else 0.25 * H0[m] + 0.75 * np.mean(H0[m]); tetap |= m
def paksa(nama_, g, f):
    """Heights set by hand: f(x, y), or None for the mean of the ground there."""
    global H, tetap
    m = shapely.contains(g, pts).reshape(H.shape)
    H[m] = np.mean(H0[m]) if f is None else f(gx[m], gy[m]); tetap |= m
    print(f"  {nama_}: {H[m].min():.2f}…{H[m].max():.2f} m, asli {H0[m].mean():.2f} m, {int(m.sum())} titik")
paksa("lapangan barat", sb(-170.5, 467, -128.9, 627), None)
paksa("trek", sg(stadion(LX, LY0, LY1, LR1).buffer(1.6)), None)
paksa("jalan di tepi trek", sb(-127, 467, -123, 627), lambda x, y: np.full_like(x, -4.05))
paksa("lapangan timur", sb(-18, 513, 15.5, 605), lambda x, y: np.full_like(x, -2.3))
paksa("aula Saraga", sb(-18.5, 465, 16.5, 517), lambda x, y: np.full_like(x, -1.8))
# the pools stand on columns: road, car park and the rooms under the decks lie level with the courts (drone photo from the east)
paksa("jalan timur Saraga", unary_union([aspalSrgTimur, sb(16.5, 484, 53, 598)]).intersection(sb(14, 468, 80, 612)).buffer(1.6), lambda x, y: -2.4 + 0.012 * np.clip(484 - y, 0, 30))
# The southern plaza in levels, held apart by walls and steps that are built by hand: the lower court and the ground under the
# slanting steps, the upper plaza level with Jalan III, the gardens behind the tribunes level with the feet of the Campus Centers
def tanahAlun(x, y):
    u, w = uv(x, y); U = np.abs(u); utara = np.array([di(a, 9.0) for a in x])
    z = 4.35 + (utara - 4.35) * np.clip((w + 9) / 19.65, 0, 1)
    z = np.where((U <= 14.6) & (y >= -9), np.interp(y, [-9, 10], [5.46, 5.72]), z)
    return np.where((U <= 22.7) & (y <= -12), 2.20, z)
paksa("alun-alun", alun([(-68.2, -23.9), (68.2, -23.9), (68.2, 10.7), (-68.2, 10.7)]), tanahAlun)
paksa("Boulevard", alun([(-15.6, -66), (15.6, -66), (15.6, -17), (-15.6, -17)]), lambda x, y: zB(y))
paksa("tribun timur", box(14, -37.5, 40.5, -29), lambda x, y: np.where(uv(x, y)[0] <= 22.7, 2.20, np.interp(y, [-36, -33, -30], [2.25, 3.0, 4.35])))
paksa("tribun barat", box(-49.4, -40.4, -16, -31), lambda x, y: np.where(uv(x, y)[0] >= -22.7, 2.20, np.interp(y, [-39, -36, -33], [2.30, 2.45, 4.35])))
paksa("tribun barat lapangan", box(-55.4, -76, -47, -34.6), lambda x, y: np.interp(x, [-54, -51, -48], [4.05, 3.6, 2.30]))
paksa("basket kampus", box(-46.5, -83.5, -13.6, -40.4), lambda x, y: np.full_like(x, 2.30))
paksa("lapangan cokelat", box(16.6, -66.5, 42.6, -38.5), lambda x, y: np.full_like(x, 2.25))
paksa("parkir Taman Ganesha", unary_union([tgParkir, tgJalan, tgBak]).buffer(0.5).union(cakram(*tg(0, -240.6), 6.4).intersection(box(-20, -260, 30, -238))).union(tgp((-10.9, -238), (-10.9, -241.6), (10.9, -241.6), (10.9, -238))), lambda x, y: np.maximum(-0.86 + (y + 231) * 0.0115, -1.0))
# the park lies some two and a half metres below the street; its levels follow the four terraced beds beside the steps
def lerengTg(x, y): return -1.25 - 2.15 * np.clip((np.hypot(x + 2.1 + 0.029 * y, y + 240.6) - 9.3) / 6.3, 0, 1)
def petakTg(x, y): return np.select([y > -249.9, y > -254.8, y > -259.5], [-1.62, -2.27, -2.92], -3.5)
def panggungTg(x, y): r = np.hypot(x + 2.1 + 0.029 * y + 0.45, y + 370.5); return np.where((r < 5.6) | ((y < -374) & (r < 9)), -7.5, -6.95)
paksa("lereng Taman Ganesha", cakram(*tg(0, -240.6), 17).difference(cakram(*tg(0, -240.6), 10.2)).intersection(tgp((-9.2, -245), (13, -245), (13, -262), (-9.2, -262))), lerengTg)
paksa("petak barat", tgp((-27.5, -244.8), (-27.5, -264.8), (-22, -264.8), (-22, -244.8)), petakTg)
paksa("petak timur", tgp((-16.4, -244.8), (-16.4, -264.8), (-10.8, -264.8), (-10.8, -244.8)), petakTg)
paksa("undakan barat", tgp((-22, -245), (-22, -266), (-16.4, -266), (-16.4, -245)), lambda x, y: np.interp(y, [-264.4, -246], [-3.5, -1.08]))
paksa("rumput bundar", cakram(*tg(0.3, -263), 12.6).difference(cakram(*tg(0, -240.6), 15.6)).union(tgp((-5, -271), (-5.5, -280.6), (7, -280.6), (6, -271))), lambda x, y: np.full_like(x, -3.4))
paksa("poros taman utara", tgp((-7, -281), (7, -281), (7, -291.4), (-7, -291.4)), lambda x, y: np.interp(y, [-291, -281], [-3.85, -3.45]))
paksa("pelataran putih", unary_union([cakram(*tg(0, -300.25), 10), tgp((-23, -303), (24, -303), (24, -297.6), (-23, -297.6))]), lambda x, y: np.full_like(x, -3.85))
paksa("poros taman tengah", tgp((-7, -310), (7, -310), (7, -326.8), (-7, -326.8)), lambda x, y: np.interp(y, [-326.8, -310], [-5.05, -3.95]))
paksa("kolam Taman Ganesha", unary_union([cakram(*tg(0, -336.8), 10.4), box(15, -343.5, 18, -330)]), lambda x, y: np.full_like(x, -5.05))
paksa("undakan selatan", tgp((-5.4, -347), (5.4, -347), (5.4, -362.6), (-5.4, -362.6)), lambda x, y: np.interp(y, [-363, -346], [-6.75, -5.12]))
paksa("panggung selatan", cakram(*tg(-0.45, -370.5), 9), panggungTg)
paksa("amfiteater", poly([(-145.5, 88.1), (-145.5, 69), (-134.9, 69), (-134.9, 88.1)]), lambda x, y: np.full_like(x, 7.86))
paksa("selasar rendah amfiteater", box(-134.5, 69, -131.5, 86.5), lambda x, y: np.full_like(x, 7.35))
paksa("teras FTMD", box(-184, 150, -156, 173), None)
for b, g in gedung:
    if b["id"] in ALAS: paksa(b.get("n") or str(b["id"]), g.buffer(1.3, join_style=2).difference(box(-131, 268.9, -79, 276)), lambda x, y, z=ALAS[b["id"]]: np.full_like(x, z))
for b, g in gedung:
    if b["id"] in TAPAK_KEMBAR: paksa(b.get("n") or str(b["id"]), g.buffer(2.2, join_style=2).difference(unary_union([box(-13.6, 40, 7.4, 135), box(-13.6, 100, 13.6, 135)])), TAPAK_KEMBAR[b["id"]])
for b, g in gedung:
    if b["id"] in TAPAK_TGR: paksa(b.get("n") or str(b["id"]), g.buffer(1.2, join_style=2), TAPAK_TGR[b["id"]])
# Before the Aulas. The parked cars of known size give the levels: the western car park rises from 1.8 at the road to the covered walk
# at 2.5, the eastern one lies level just under the gallery. North of the western hall the lawn falls away within five metres.
paksa("halaman Aula Barat", poly([(-41, -159.4), (-19.6, -159.4), (-19.6, -152.5), (-22.8, -143.4), (-22.8, -127.4), (-34.6, -127.4), (-34.6, -143), (-32, -143.2), (-31.4, -150.4), (-41, -151)]),
      lambda x, y: np.interp(y, [-159, -155.5, -152.5, -147, -143.2, -138, -132.5, -127.6], [1.72, 1.86, 2.02, 2.3, 2.46, 2.42, 2.2, 2.17]))
paksa("taman muka Aula Barat", poly([(-43.4, -153.4), (-40.4, -153.4), (-40.4, -151), (-31.6, -150.4), (-31.6, -143.4), (-43.4, -143.4)]), lambda x, y: np.interp(y, [-153, -150, -144], [2.3, 2.42, 2.72]))
lerengB = kembarAula[119414694].buffer(5.6, join_style=2).difference(kembarAula[119414694].buffer(1.2, join_style=2)).intersection(box(-84, -127.2, -29, -108))
paksa("lereng utara Aula Barat", lerengB, lambda x, y: np.interp([kembarAula[119414694].distance(Point(a, b)) for a, b in zip(x, y)], [0.9, 2.4, 5.6], [2.95, 2.6, 2.32]) + np.interp(x, [-80, -50], [0.22, 0]))
# the lawn dips a little between the hall and the Boulevard (two photographs taken from its eastern edge)
paksa("padang utara Aula Barat", poly([(-33.5, -114.5), (-11, -114.5), (-11, -96), (-33.5, -96)]), lambda x, y: np.interp(x, [-33, -28, -21, -11], [2.24, 2.07, 1.93, 1.96]))
paksa("halaman Aula Timur", poly([(24.6, -159.6), (45.6, -159.6), (45.6, -142.6), (36.5, -142.4), (36.5, -125.4), (25.6, -125.4), (25.6, -141), (24.6, -152)]),
      lambda x, y: np.interp(x, [24, 28, 33, 40, 45], [1.72, 1.86, 1.95, 2.02, 2.03]) + np.interp(y, [-159, -154, -147, -141, -127], [-0.3, -0.13, 0, 0.02, 0.02]))
# The lane before the film society's hall is level with the porch and climbs east of it to the road beside Taman Planologi; the ground
# rises northwards from its edge, at the slope of the ramp in the photograph.
garisLfm = LineString([(34, -79.8), (53, -78.9), (67.4, -77.9), (71.2, -75.6), (73.3, -71.5), (73.4, -62), (73.2, -53)])
def tanahLfm(x, y):
    # two arms, east-west and north-south; between them the nearer one counts for more
    kaki = [(LineString(list(garisLfm.coords)[:4]), 0), (LineString(list(garisLfm.coords)[3:]), 38.1)]; zs, ws = [], []
    utara = (y > -77.4) & (x < 71.4)
    for g, s0 in kaki:
        p = [Point(a, b) for a, b in zip(x, y)]; s = s0 + np.array([g.project(q) for q in p]); d = np.maximum(0, np.array([g.distance(q) for q in p]) - 2.5)
        zc = np.interp(s, [0, 5, 19, 33.4, 38, 42.6, 52, 61], [2.34, 2.3, 2.3, 2.46, 2.66, 2.92, 3.4, 3.88])
        zs.append(np.where(utara, zc + 0.08 * d, np.maximum(2.26, zc - 0.1 * d))); ws.append(1 / (d + 0.6) ** 3)
    return (zs[0] * ws[0] + zs[1] * ws[1]) / (ws[0] + ws[1])
paksa("jalan LFM", poly([(34.5, -86.5), (51, -86.5), (51, -82), (76.6, -82), (76.6, -66), (70, -61), (46.6, -61), (46.6, -68.5), (43.6, -69.4), (43.6, -80), (34.5, -80)]), tanahLfm)
paksa("jalan kerikil LFM", box(40.5, -77, 43.6, -73.5), lambda x, y: np.full_like(x, 2.24))
paksa("kepala tanjakan LFM", box(37.5, -73, 45.6, -65.5), lambda x, y: np.select([x > 44, x > 41], [np.interp(y, [-72, -69, -66], [2.6, 2.8, 2.95]), np.interp(y, [-72, -69, -66], [2.5, 2.35, 2.24])], np.interp(y, [-72, -69, -66], [2.42, 2.3, 2.24])))
paksa("pelataran SAPPK", poly([(77, -68), (134.4, -68), (134.4, -64.4), (139.6, -64.4), (139.6, -50.6), (134.4, -50.6), (134.4, -28), (77, -28)]), lambda x, y: np.full_like(x, 3.65))
paksa("pelataran bawah Labtek IX", box(140.4, -66.4, 176, -48.4), lambda x, y: np.full_like(x, 0.42))
paksa("jalan timur Labtek IX", box(195.5, -90, 206.5, 14), lambda x, y: np.array([jT(b) for b in y]))
paksa("parkir tetangga", poly([(212, -61.5), (247.6, -61.5), (246, -93), (238.6, -99), (209.4, -99), (210.4, -88), (211.8, -75)]), lambda x, y: np.full_like(x, -1.06))
# the road, the pavement along the low wall and the forecourt keep the measured level, whatever lies beside them
paksa("jalan di timur VIII", box(119.9, 41.9, 152.6, 138.1).union(box(119.9, 23.9, 136.1, 45)), lambda x, y: np.array([di(a, b) for a, b in zip(x, y)]))
paksa("tepi selasar VIII", box(83.9, 44.9, 84.1, 60.1), lambda x, y: np.interp(y, [45, 54], [5.9, 6.42]))
for b, g in gedung:
    if b["id"] in TAPAK_TIMUR: paksa(b.get("n") or str(b["id"]), g.buffer(1.6, join_style=2).difference(box(120, 60, 152.6, 101)), TAPAK_TIMUR[b["id"]])
# south-east of Labtek VIII the lawn falls to the yard before the basement, 4.6 m below the ground floor
paksa("lereng rumput VIII", box(86.5, 44.5, 114.6, 60.5), lambda x, y: np.interp(y, [45, 48, 51, 54], [5.86, 4.74, 3.62, 2.9]))
zPoros = lambda y: np.interp(y, [20, 27, 38, 45, 62, 83], [5.92, 6.15, 6.45, 6.55, 6.61, 7.14])
paksa("poros ke kolam", box(-9.1, 26.9, 3.1, 82.8), lambda x, y: zPoros(y))
paksa("kaki tangga VIII", box(5.9, 56.9, 6.1, 63.1), lambda x, y: zPoros(y))
# the drive to VIII climbs between a stone wall on its west side and the lawn; the strip of lilies lies half a metre lower (rays through the photo)
paksa("jalur masuk VIII", box(11.9, 26.9, 15.1, 56.4), lambda x, y: np.interp(y, [27, 29, 36, 45, 51.5, 54.2], [5.98, 6.0, 6.39, 6.97, 7.4, 7.5]) - 0.12)
paksa("strip lili VIII", box(8.9, 38.9, 9.1, 54.1), lambda x, y: 7.08 - 0.057 * (54.4 - y) - 0.1)
paksa("rumput bawah VIII", box(5.9, 44.9, 6.1, 54.1), lambda x, y: np.minimum(6.72, 7.08 - 0.057 * (54.4 - y) - 0.24))
paksa("jalur masuk V", box(-21.1, 29.9, -14.9, 56.4), lambda x, y: np.interp(y, [30, 37, 42, 54.5, 56.5], [6.32, 6.6, 7.08, 7.3, 7.38]))
paksa("jalan ke VII", box(5.9, 116.9, 12.1, 123.1), lambda x, y: np.full_like(x, 7.16))
paksa("bawah dek timur", box(11.9, 83.9, 20.9, 102.1), lambda x, y: np.full_like(x, 7.38))
paksa("bawah dek barat", box(-27.1, 80.9, -14.9, 102.1), lambda x, y: np.full_like(x, 7.08))
paksa("halaman bawah Labtek X", halamanX.buffer(0.3), lambda x, y: np.full_like(x, 10.4))
paksa("lorong bawah Labtek X", box(-150.1, 221, -143, 258), lambda x, y: np.full_like(x, 10.4))
# the road climbs beside the lane; a planted wall two metres wide holds it up
zE = lambda y: np.interp(y, [205, 214, 225, 235, 245, 255, 262], [9.55, 9.85, 10.35, 11.05, 11.95, 12.85, 13.35])
paksa("Jalan E di atas dinding", poly([(-157.2, 212), (-151.9, 212), (-151.9, 255), (-150.8, 259), (-154.8, 261), (-157.2, 252)]), lambda x, y: zE(y))
paksa("Jalan V di utara Teknik Kimia", box(-128, 268.9, -79, 279.2), lambda x, y: np.interp(x, [-128, -120, -111, -102, -95, -89, -79], [14.03, 13.9, 13.87, 13.8, 13.67, 13.45, 13.05]) + 0.05 * np.minimum(0, y - 273.6))
# the pond's plaza is level; the steps climb from it to Jalan IV (numbers shared with halaman/widya.ts)
paksa("plaza kolam", box(-13.6, 82.9, 4.6, 121.4), lambda x, y: np.full_like(x, 7.14))
def tanahKipas(x, y):
    dx, dy = np.abs(x - KX), KY - y
    luar = 7.2 + 1.18 * np.clip((58 - np.degrees(np.arctan2(dy, dx))) / 58, 0, 1)
    return np.where(dy < 2.4, 8.36, np.where(dx < 9.2, 7.14, luar))
paksa("tangga Plaza Widya", Point(KX, KY).buffer(17.6).intersection(box(KX - 18, 121.4, KX + 18, 137.4)), tanahKipas)
paksa("bawah tangga Jalan V", box(-14, 254.9, 6, 264.1), lambda x, y: np.full_like(x, 10.86))
paksa("atas tangga Jalan V", box(-14, 266.9, 6, 270.1), lambda x, y: np.full_like(x, 11.76))
paksa("plaza utara", box(-19.2, 320.9, 12.6, 366.1), lambda x, y: np.full_like(x, 14.12))
# earth over the tunnel (halaman/terowongan.ts), and the bank its walkway is cut into
garisTw, jarakTw, puncakTw = shapely.LineString([(-3.95, 398), (-3.95, 427.5), (-13.3, 434.3), (-13.3, 438.1)]), [0, 29.5, 41.06, 44.86], [10.15, 10.15, 8.72, 8.72]
def tanahTw(x, y):
    p = shapely.points(x, y); d, u = shapely.distance(garisTw, p), shapely.line_locate_point(garisTw, p)
    return np.maximum(H0[shapely.contains(petakTw, pts).reshape(H.shape)], np.interp(u, jarakTw, puncakTw) + 1 - 0.5 * np.maximum(0, d - 0.9))
petakTw = garisTw.buffer(8.2).intersection(box(-30, 398, 10, 438.1))
paksa("tanah di atas terowongan", petakTw, tanahTw)
landaiTw = lambda y: np.interp(y, [438.2, 452], [3.72, 2.6])
paksa("selasar terowongan", box(-18.1, 440.9, -11.9, 453.1), lambda x, y: landaiTw(y) - np.where(x < -16.6, 0.12, 0.7))
paksa("lereng timur selasar", box(-9.1, 440.9, -8.9, 450.1), lambda x, y: np.interp(y, [441, 450], [6.0, 3.6]))
paksa("kaki undakan selasar", box(-18.1, 455.9, -8.9, 456.1), lambda x, y: np.full_like(x, 0.42))
paksa("trotoar gerbang utara", box(-22, 380.6, 13, 385.4), lambda x, y: 12.45 - 0.06 * np.maximum(0, y - 382.4))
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
batas = hasil["aspal"].union(parkirBlok.buffer(0.01)).buffer(0).boundary
# round the gate the kerbs are plain concrete, and from the crossing to the street they are laid by hand (halaman/gerbang.ts)
kerbTangan = unary_union([box(-15, -93, 15, -73), box(-14, -222, 19, -93)])
dalam = KAMPUS.buffer(3).difference(box(-30, -240, 44, -165))
batas = batas.difference(kerbTangan)
kerb = rapi(garis(batas.intersection(naik.boundary.buffer(0.02)).intersection(dalam).difference(gedungSemua.buffer(0.4)).difference(seberang.buffer(0.1))), 0.3)
kerbKota = rapi(garis(batas.intersection(naik.boundary.buffer(0.02)).difference(dalam).difference(gedungSemua.buffer(0.4))), 0.3)
tepiRumput = rapi(garis(hasil["rumput"].boundary.intersection(unary_union([hasil[n] for n in ("paving", "andesit", "granit", "conblock")]).boundary.buffer(0.02))))
print("kerb", len(kerb), "kerb kota", len(kerbKota), "tepi rumput", len(tepiRumput), "panjang", round(sum(LineString(k).length for k in kerb)))

kepala = json.dumps({"lapis": awal, "titik": len(titik), "indeks": len(indeks), "kisi": [X0, Y0, S, nx, ny], "kerb": kerb, "kerbKota": kerbKota, "tepiRumput": tepiRumput}, separators=(",", ":")).encode()
kepala += b" " * (-len(kepala) % 4)
with open(ROOT / "public/nyata/tapak.bin", "wb") as f:
    f.write(np.array([len(kepala)], "<u4").tobytes()); f.write(kepala)
    f.write((np.array(sorted(titik, key=titik.get), np.int32) - [0, TENGAH_Y * 50]).astype("<i2").tobytes()); f.write(np.array(indeks, "<u4").tobytes()); f.write(jenis.tobytes())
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
