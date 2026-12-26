#!/usr/bin/env python3
"""Gambar garis kampus untuk layar muat: Arjuno di belakang, lalu FEB, Rektorat, menara jam, Masjid Raden Patah, Layanan Bersama dan deretan sawit. → index.html"""
import math, os, random, re
Y = 250; isi = []; garis = []; tipis = []
n = lambda v: f"{v:.1f}".rstrip("0").rstrip(".")
P = lambda p, tutup=True: "M" + "L".join(f"{n(x)} {n(y)}" for x, y in p) + ("Z" if tutup else "")
def badan(p, *g):
    isi.append(P(p)); garis.append(P(p)); tipis.extend(g)
def limas(x0, x1, y, h, w=6):
    m = (x1 - x0) * .3
    badan([(x0 - w, y + 3), (x0 + m * .7, y - h * .35), (x0 + m, y - h), (x1 - m, y - h), (x1 - m * .7, y - h * .35), (x1 + w, y + 3)])
def menara(x0, x1, y, lantai, kolom, d=3):
    badan([(x0, Y), (x0, y), (x1, y), (x1, Y)])
    s = (Y - y) / lantai; t = (x1 - x0) / kolom
    for i in range(1, lantai): tipis.append(P([(x0, y + i * s), (x1, y + i * s)], False))
    for k in range(kolom):
        for i in range(lantai): a = x0 + k * t + t * .28; tipis.append(P([(a, y + i * s + s * .32), (a + t * .44, y + i * s + s * .32), (a + t * .44, y + i * s + s * .74), (a, y + i * s + s * .74)]))
def sawit(x, h, r):
    garis.append(P([(x - 2, Y), (x - 1.5, Y - h), (x + 1.5, Y - h), (x + 2, Y)], False))
    for i in range(11):
        g = math.pi * (i / 10); c, s = math.cos(g), math.sin(g); X = [x + c * r * q for q in (0, .5, 1)]; Z = [Y - h - s * r * .8 * q + (q ** 2) * r * (.65 - .35 * s) for q in (0, .5, 1)]
        garis.append(f"M{n(X[0])} {n(Z[0])}Q{n(X[1])} {n(Z[1] - r * .12)} {n(X[2])} {n(Z[2])}")
# --- hills behind
gunung = "M0 206C60 196 110 176 160 150C196 130 214 112 236 104C252 98 262 108 276 112C296 100 316 78 338 74C356 71 366 86 384 98C430 128 480 160 548 172C610 182 650 168 700 158C742 150 770 160 812 170C880 186 940 194 1000 200M236 104C240 122 232 136 240 152M338 74C334 94 346 108 340 128M276 112C284 126 278 140 288 154"
# --- FTAB brick block and trees at left
menara(40, 128, 178, 6, 9); limas(56, 112, 178, 16)
menara(176, 262, 122, 11, 6); badan([(200, 122), (200, 108), (238, 108), (238, 122)]); garis.append(P([(212, 108), (219, 84), (226, 108)], False)); tipis += [P([(214, 102), (224, 102)], False), P([(216, 95), (222, 95)], False)]
# --- Rektorat: tiers and a spire
menara(318, 418, 150, 8, 8); limas(318, 418, 150, 16); badan([(346, 134), (346, 126), (390, 126), (390, 134)]); limas(346, 390, 126, 13, 4); garis.append("M368 113V88")
# --- the clock tower on its round bank
badan([(476, Y), (482, 236), (518, 236), (524, Y)]); badan([(490, 236), (492, 142), (508, 142), (510, 236)]); badan([(487, 142), (487, 122), (513, 122), (513, 142)]); badan([(485, 122), (489, 114), (489, 109), (494, 104), (497, 94), (500, 84), (503, 94), (506, 104), (511, 109), (511, 114), (515, 122)])
garis.append("M500 125a7 7 0 1 0 .01 0ZM500 128V132L503 134"); tipis += ["M495 150V230M505 150V230", "M470 250C480 240 520 240 530 250"]
# --- the mosque and its brick minaret
badan([(574, Y), (574, 212), (674, 212), (674, Y)]); badan([(566, 214), (598, 196), (624, 152), (650, 196), (682, 214)]); garis.append("M624 152V142"); tipis += [P([(594 + i * 30, 250), (594 + i * 30, 232), (600 + i * 30, 224), (606 + i * 30, 232), (606 + i * 30, 250)], False) for i in range(3)] + ["M598 196H650"]
badan([(700, Y), (702, 128), (720, 128), (722, Y)]); badan([(698, 128), (698, 118), (724, 118), (724, 128)]); badan([(704, 118), (704, 108), (718, 108), (718, 118)]); garis.append("M705 108C703 98 708 92 711 86C714 92 719 98 717 108"); tipis += [P([(701, 128 + i * 15), (721, 128 + i * 15)], False) for i in range(1, 8)]
# --- Layanan Bersama and FKG
menara(764, 840, 114, 10, 10); badan([(757, 114), (757, 106), (847, 106), (847, 114)])
menara(888, 972, 166, 7, 8); badan([(918, Y), (918, 160), (942, 160), (942, Y)]); tipis += [P([(918, 160 + i * 9), (942, 160 + i * 9)], False) for i in range(1, 10)]; limas(906, 954, 160, 13)
for x, h, r in [(18, 46, 17), (150, 52, 19), (288, 58, 20), (440, 50, 18), (550, 54, 19), (744, 44, 16), (866, 50, 18), (988, 42, 16)]: sawit(x, h, r)
svg = f'<g stroke-width="1.2" opacity="0.6"><path d="{gunung}"/></g><g stroke-width="1.6"><path class="isi" d="{"".join(isi)}"/><path d="{"".join(garis)}M-4 250H1004"/><path stroke-width="0.9" d="{"".join(tipis)}"/></g>'
h = os.path.join(os.path.dirname(__file__), "../index.html"); s = open(h).read()
s = re.sub(r'(<g id="langit-kampus">).*?(</g>\s*</defs>)', lambda m: m.group(1) + svg + m.group(2), s, flags=re.S); open(h, "w").write(s); print(len(svg))
