#!/usr/bin/env python3
"""Rumpun daun peta realistis: public/nyata/daun.avif (warna) dan daun-n.avif (normal xy + alfa), kisi 4 × 8 petak 512 px.

    python3 alat-unpad/daun.py FOLDER_ZIP [pratinjau.jpg [nama,nama…]]

Dengan daftar nama hanya petak itu yang dibuat, untuk pratinjau; berkas di public/ tidak disentuh.

Tiap petak satu rumpun yang disusun dari pindaian daun asli ambientCG (CC0): LeafSet002, 014, 019, 022, 023, 024 dan
Foliage001, 006, 008. Daun ditempatkan di sepanjang ranting dari yang terdalam ke yang terluar, dimiringkan, dan
diredupkan menurut kedalamannya. Urutan petaknya sama dengan DAUN di src/kampus/nyata/tumbuh.ts.
"""
import io, math, random, sys, zipfile
from pathlib import Path
import cv2, numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parent.parent
Z = Path(sys.argv[1])
P, KOL, BAR = 512, 4, 8      # cell size, columns, rows
SS = 2                       # drawn at twice the size
N = P * SS
PETAK = ["lebar", "lonjong", "majemuk", "majemuk2", "perak", "hati", "araukaria", "pinus", "palem", "bugenvil", "bungur", "flamboyan", "kuning", "pagar", "semak", "rumput", "bambu", "pisang", "pakis", "kering", "tirai", "untai", "kongea", "pucuk", "jerami", "cemara", "roset", "kipas", "gantung", "serat", "udang", "kacang"]
linear = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)


def muat(nama, putar, minimal=0.002, ukuran=360):
    """Daun-daun satu lembar pindaian: tegak, pangkal di bawah. Kembalikan daftar (warna linear, normal, alfa)."""
    q = zipfile.ZipFile(Z / f"{nama}.zip")
    f = lambda s, m: np.asarray(Image.open(io.BytesIO(q.read([k for k in q.namelist() if s in k][0]))).convert(m)).astype(np.float32) / 255
    c, n, a = linear(f("Color", "RGB")), f("NormalGL", "RGB") * 2 - 1, f("Opacity", "L")
    lab, k = nd.label(nd.binary_closing(a > 0.4, iterations=2))
    out = []
    for i, s in enumerate(nd.find_objects(lab)):
        m = lab[s] == i + 1
        if m.sum() < minimal * a.size: continue
        cc, nn, aa = c[s].copy(), n[s].copy(), a[s] * m
        if putar:  # quarter turns that bring the stem to the bottom
            cc, nn, aa = np.rot90(cc, putar).copy(), np.rot90(nn, putar).copy(), np.rot90(aa, putar).copy()
            for _ in range(putar % 4): nn[..., 0], nn[..., 1] = -nn[..., 1].copy(), nn[..., 0].copy()
        h, w = aa.shape; f_ = ukuran / h
        r = lambda z: cv2.resize(z, (max(8, int(w * f_)), ukuran), interpolation=cv2.INTER_AREA)
        out.append((r(cc), r(nn), r(aa)))
    return out


class Kanvas:
    def __init__(s, w=N, h=N):
        s.w, s.h = w, h
        s.c, s.n, s.a = np.zeros((h, w, 3), np.float32), np.zeros((h, w, 3), np.float32), np.zeros((h, w), np.float32)
        s.n[..., 2] = 1

    def tempel(s, daun, x, y, panjang, arah, guling=0.0, angguk=0.0, terang=1.0, warna=None, lebar=1.0):
        """Tempel daun dengan pangkal di (x, y), panjang piksel, arah (0 = ke atas), guling dan angguk (radian)."""
        c, n, a = daun
        h, w = a.shape
        sy = panjang * max(0.25, math.cos(angguk)) / h
        sx = panjang * lebar * max(0.22, math.cos(guling)) / h
        ca, sa = math.cos(arah), math.sin(arah)
        # leaf (u right, v down from the tip) -> canvas
        M = np.array([[ca * sx, -sa * sy, 0], [sa * sx, ca * sy, 0]], np.float32)
        M[0, 2] = x - (M[0, 0] * w / 2 + M[0, 1] * h); M[1, 2] = y - (M[1, 0] * w / 2 + M[1, 1] * h)
        P_ = np.array([[0, 0], [w, 0], [w, h], [0, h]], np.float32) @ M[:, :2].T + M[:, 2]
        x0, y0 = np.floor(P_.min(0)).astype(int) - 1; x1, y1 = np.ceil(P_.max(0)).astype(int) + 1
        x0, y0, x1, y1 = max(0, x0), max(0, y0), min(s.w, x1), min(s.h, y1)
        if x1 - x0 < 2 or y1 - y0 < 2: return
        M2 = M.copy(); M2[0, 2] -= x0; M2[1, 2] -= y0
        g = 1 / max(sx, sy)
        if g > 1.6:  # shrink first: no speckle
            f = 1 / g * 1.3; k = lambda z: cv2.resize(z, (max(4, int(w * f)), max(4, int(h * f))), interpolation=cv2.INTER_AREA)
            c, n, a = k(c), k(n), k(a); M2[:, 0] *= w / a.shape[1]; M2[:, 1] *= h / a.shape[0]
        W = lambda z: cv2.warpAffine(z, M2, (x1 - x0, y1 - y0), flags=cv2.INTER_LINEAR)
        cc, nn, aa = W(c), W(n), np.clip(W(a), 0, 1)[..., None]
        if warna is not None:
            l = cc.mean(-1, keepdims=True); l = l / max(1e-3, float((l * aa).sum() / max(1e-3, aa.sum())))
            cc = l ** 0.7 * np.array(warna, np.float32)
        nx = nn[..., 0] * ca - (-nn[..., 1]) * sa; ny = nn[..., 0] * sa + (-nn[..., 1]) * ca   # image axes, y down
        t = np.dstack([nx + math.sin(guling) * ca - math.sin(angguk) * sa, ny + math.sin(guling) * sa + math.sin(angguk) * ca, np.abs(nn[..., 2]) * math.cos(guling) * math.cos(angguk) + 0.25])
        t /= np.linalg.norm(t, axis=-1, keepdims=True) + 1e-6
        S = (slice(y0, y1), slice(x0, x1))
        s.c[S] = s.c[S] * (1 - aa) + cc * terang * aa
        s.n[S] = s.n[S] * (1 - aa) + t * aa
        s.a[S] = s.a[S] * (1 - aa[..., 0]) + aa[..., 0]

    def ranting(s, titik, tebal, warna=(0.09, 0.065, 0.045), terang=1.0):
        for (x0, y0, r0), (x1, y1, r1) in zip(titik, titik[1:]):
            w = max(1, int(round((r0 + r1) * 0.5 * tebal))); e = w // 2 + 3
            X0, Y0, X1, Y1 = max(0, int(min(x0, x1)) - e), max(0, int(min(y0, y1)) - e), min(s.w, int(max(x0, x1)) + e + 1), min(s.h, int(max(y0, y1)) + e + 1)
            if X1 <= X0 or Y1 <= Y0: continue
            m = np.zeros((Y1 - Y0, X1 - X0), np.uint8)
            cv2.line(m, (int((x0 - X0) * 8), int((y0 - Y0) * 8)), (int((x1 - X0) * 8), int((y1 - Y0) * 8)), 255, w, cv2.LINE_AA, 3)
            S = (slice(Y0, Y1), slice(X0, X1)); a = m.astype(np.float32)[..., None] / 255
            s.c[S] = s.c[S] * (1 - a) + np.array(warna, np.float32) * terang * a; s.a[S] = np.maximum(s.a[S], a[..., 0])
            s.n[S] = s.n[S] * (1 - a) + np.array([0, 0, 1], np.float32) * a


def rumpun(rng, daun, banyak, panjang, jari=0.43, isi=0.62, warna=None, campur=None, ranting=9, lebar=1.0, kulit=(0.10, 0.075, 0.05), gantung=0.0, aspek=1.0):
    """Rumpun bulat: ranting memancar dari tengah bawah, daun di ujungnya, yang dalam lebih gelap."""
    k = Kanvas(); cx, cy = N / 2, N / 2; R = N * jari
    ujung = []
    for i in range(ranting):
        a = rng.uniform(0, 2 * math.pi); r = R * math.sqrt(rng.uniform(0.15, 1))
        x, y = cx + math.sin(a) * r, cy - math.cos(a) * r * aspek
        p = [(cx + (x - cx) * t + rng.uniform(-10, 10) * SS * (0 < t < 1), cy + R * 0.25 * (1 - t) + (y - cy) * t + rng.uniform(-8, 8) * SS * (0 < t < 1), 1.2 - t) for t in (0, 0.35, 0.7, 1)]
        k.ranting(p, 7 * SS, kulit, 0.55); ujung.append((x, y))
    items = []
    for i in range(banyak):
        z = (i + rng.random()) / banyak                      # 0 deep … 1 front
        a = rng.uniform(0, 2 * math.pi); q = rng.random() ** isi
        # lobes make the edge irregular
        lob = 0.80 + 0.20 * math.sin(a * 3 + 1.3) * math.sin(a * 5 + 0.4) + 0.10 * math.sin(a * 9)
        r = R * q * lob * (1.0 - 0.18 * z)
        x, y = cx + math.sin(a) * r, cy - math.cos(a) * r * aspek
        arah = a + rng.gauss(0, 0.75); arah = arah * (1 - gantung) + math.pi * gantung + (rng.gauss(0, 0.35) if gantung else 0)
        items.append((z, x, y, arah))
    items.sort()
    for z, x, y, arah in items:
        L = panjang * SS * rng.uniform(0.75, 1.2)
        d = rng.choice(daun); w = warna
        if campur and rng.random() < campur[1] * (0.35 + 0.9 * z): d, w, L = rng.choice(campur[0]), campur[2] if not isinstance(campur[2], list) else rng.choice(campur[2]), L * campur[3]
        k.tempel(d, x, y, L, arah, rng.gauss(0, 0.55), rng.gauss(0, 0.55), (0.34 + 0.72 * z ** 0.8) * rng.uniform(0.84, 1.14), w, lebar)
    return k


def dahan(rng, daun, panjang, ranting=26, perRanting=24, jari=0.53, warna=None, campur=None, lebar=1.0, kulit=(0.10, 0.075, 0.05), sebar=0.85, jatuh=0.0, buka=0.95):
    """Rumpun seperti pada pohon sungguhan: ranting-ranting tersebar, daun berselang-seling di sepanjang ujungnya;
    celah di antara ranting tetap terbuka. `jatuh` membuat ujung ranting merunduk."""
    k = Kanvas(); cx, cy = N / 2, N / 2; R = N * jari; semua = []
    for i in range(ranting):
        z = (i + rng.random()) / ranting                     # 0 deep … 1 front
        # twigs start anywhere in the clump and only lean outwards: one common centre would read as a giant maple leaf
        a = 2 * math.pi * ((i * 0.618) % 1) + rng.gauss(0, 0.3); q = R * 0.78 * rng.uniform(0.0, 1.0) ** 0.72 * (0.80 + 0.20 * math.sin(a * 3 + 1.1) * math.sin(a * 2 + 0.3))
        px, py = cx + math.sin(a) * q, cy - math.cos(a) * q
        h = a + rng.gauss(0, 1.0); L = N * rng.uniform(0.13, 0.27)
        ex, ey = px + math.sin(h) * L, py - math.cos(h) * L + jatuh * L * 0.6
        ex, ey = min(max(ex, N * 0.05), N * 0.95), min(max(ey, N * 0.05), N * 0.95)
        px, py = px - (ex - px) * 0.15, py - (ey - py) * 0.15
        L = math.hypot(ex - px, ey - py) + 1; nx, ny = -(ey - py) / L, (ex - px) / L; b = rng.gauss(0, 0.16) * L
        jalan = []
        for j in range(9):
            t = j / 8; m = math.sin(math.pi * t) * b
            jalan.append((px + (ex - px) * t + nx * m, py + (ey - py) * t + ny * m + jatuh * 60 * SS * t * t * 0.3, 1.1 - 0.8 * t))
        semua.append((z, jalan))
    semua.sort(key=lambda q: q[0])
    for z, jalan in semua:
        k.ranting(jalan, 3.0 * SS, kulit, 0.35 + 0.5 * z)
        n = max(5, int(perRanting * rng.uniform(0.75, 1.25))); it = []
        for i in range(n):
            t = min(1.0, 0.03 + 0.99 * (i + rng.random()) / n); j = min(7, int(t * 8)); f = t * 8 - j; (x0, y0, _), (x1, y1, _) = jalan[j], jalan[j + 1]
            x, y = x0 + (x1 - x0) * f, y0 + (y1 - y0) * f; arah = math.atan2(x1 - x0, -(y1 - y0)); sisi = 1 if i % 2 else -1
            it.append((t, x + rng.gauss(0, 5) * SS, y + rng.gauss(0, 5) * SS, arah + sisi * buka * rng.uniform(0.35, 1.15) * (1.15 - 0.75 * t) + rng.gauss(0, 0.22 * sebar)))
        rng.shuffle(it)
        for t, x, y, arah in it:
            L = panjang * SS * rng.uniform(0.72, 1.18) * (1.05 - 0.3 * t); d = rng.choice(daun); w = warna
            if jatuh: arah = arah * (1 - jatuh * 0.6) + math.pi * jatuh * 0.6
            if campur and rng.random() < campur[1] * (0.25 + 1.0 * t): d, w, L = rng.choice(campur[0]), rng.choice(campur[2]) if isinstance(campur[2], list) else campur[2], L * campur[3]
            k.tempel(d, x, y, L, arah, rng.gauss(0, 0.6), rng.gauss(0, 0.55), (0.40 + 0.66 * z ** 0.8) * rng.uniform(0.82, 1.16), w, lebar)
    return k


def bulu(rng, daun, rusuk, panjang, lengkung=0.0, selisih=1.0, buka=1.05, ujung=0.35, kulit=(0.12, 0.14, 0.05), lebar=1.0, terang=1.0, tebal=9):
    """Pelepah atau ranting berbulu: tulang tegak dari bawah ke atas petak, anak daun di kedua sisinya."""
    k = Kanvas(); T = []
    for i in range(41):
        t = i / 40; T.append((N / 2 + math.sin(t * 2.2) * lengkung * N, N * (0.985 - 0.95 * t), 1.15 - 0.95 * t))
    for i in range(rusuk):
        t = 0.03 + 0.95 * i / (rusuk - 1); j = t * 40; q = T[min(39, int(j))]; f = j - int(j); w = T[min(40, int(j) + 1)]
        x, y = q[0] + (w[0] - q[0]) * f, q[1] + (w[1] - q[1]) * f
        L = panjang * SS * (math.sin(math.pi * min(1, 0.16 + t * 0.92)) ** 0.7 * (1 - ujung * t) + 0.05)
        for s in (-1, 1):
            if rng.random() < selisih:
                k.tempel(rng.choice(daun), x, y, L * rng.uniform(0.9, 1.08), s * (buka - 0.62 * t + rng.gauss(0, 0.05)), rng.gauss(0, 0.35) + s * 0.25, rng.gauss(0, 0.2), terang * rng.uniform(0.75, 1.1), None, lebar)
    k.ranting(T, tebal * SS, kulit)
    return k


def bentuk(aspek=0.5, tulang=True):
    """Daun buatan (kelopak, helai): bentuk oval polos berwarna netral."""
    h, w = 200, int(200 * aspek)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); u = (xx / (w - 1) - 0.5) * 2; v = yy / (h - 1)
    lebar = np.clip(np.sin(np.pi * np.clip(v, 0, 1) ** 0.85), 0, 1) ** 0.75
    a = np.clip((lebar - np.abs(u)) * 14, 0, 1)
    c = np.ones((h, w, 3), np.float32) * (0.5 * (0.85 + 0.25 * (1 - np.abs(u)))[..., None])
    if tulang: c *= (1 - 0.35 * np.exp(-(u * 16) ** 2))[..., None]
    n = np.dstack([u * 0.5, np.zeros_like(u), np.ones_like(u)]); n /= np.linalg.norm(n, axis=-1, keepdims=True)
    return (c, n.astype(np.float32), a.astype(np.float32))


def jarum(rng):
    """Seberkas jarum pinus: garis-garis halus memancar dari ujung ranting."""
    k = Kanvas(); cx, cy = N / 2, N * 0.56
    for tuft in range(9):
        a0 = rng.uniform(0, 2 * math.pi); r0 = N * 0.19 * math.sqrt(rng.random()); x0, y0 = cx + math.sin(a0) * r0, cy - math.cos(a0) * r0
        k.ranting([(cx, cy + N * 0.2, 1), (x0, y0, 0.6)], 6 * SS, (0.16, 0.10, 0.06), 0.7)
        m = np.zeros((N, N), np.uint8); t = np.zeros((N, N), np.float32)
        for i in range(120):
            a = rng.gauss(a0 * 0.35, 1.25); L = N * rng.uniform(0.15, 0.25); b = rng.gauss(0, 0.16)
            p = np.array([[x0 + math.sin(a + b * s) * L * s, y0 - math.cos(a + b * s) * L * s + 0.03 * N * s * s] for s in np.linspace(0, 1, 6)])
            cv2.polylines(m, [(p * 8).astype(np.int32)], False, rng.randint(120, 255), SS, cv2.LINE_AA, 3)
        a = np.clip(m.astype(np.float32) / 150, 0, 1)[..., None]
        col = np.array([0.10, 0.17, 0.055], np.float32) * (0.45 + 0.75 * tuft / 9) * (0.6 + m[..., None] / 400)
        k.c = k.c * (1 - a) + col * a; k.a = np.maximum(k.a, a[..., 0])
    return k


def pisang(rng):
    h, w = N, N; yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); v = 1 - yy / h; u = (xx / w - 0.5) * 2
    leb = 0.40 * np.sin(np.pi * np.clip(v * 0.96 + 0.03, 0, 1) ** 0.72) ** 0.55
    a = np.clip((leb - np.abs(u)) * 60, 0, 1)
    for i in range(26):  # wind-torn slits
        s = rng.choice((-1, 1)); v0 = rng.uniform(0.12, 0.93); t = v - v0 - np.abs(u) * 0.35
        a *= 1 - np.clip(1 - np.abs(t) * h / (rng.uniform(2, 9) * SS), 0, 1) * (np.sign(u) == s) * np.clip((np.abs(u) - rng.uniform(0.03, 0.18)) * 40, 0, 1)
    urat = 0.5 + 0.5 * np.sin((v - np.abs(u) * 0.35) * 420)
    c = np.dstack([0.12 + 0.03 * urat, 0.27 + 0.05 * urat, 0.045 + 0.01 * urat]) * (0.85 + 0.3 * (1 - np.abs(u) * 2))[..., None]
    tl = np.exp(-(u * 55) ** 2)[..., None]; c = c * (1 - tl) + np.array([0.33, 0.40, 0.16]) * tl
    k = Kanvas(); k.c, k.a = c.astype(np.float32), np.maximum(a, np.clip(1 - np.abs(u) * 60, 0, 1) * (v > 0.0)).astype(np.float32)
    n = np.dstack([np.sign(u) * 0.35 * np.cos((v - np.abs(u) * 0.35) * 420) * 0.3 + u * 0.8, np.zeros_like(u), np.ones_like(u)]); k.n = (n / np.linalg.norm(n, axis=-1, keepdims=True)).astype(np.float32)
    return k


def tegak(rng, daun, banyak, tinggi, sebar, lebar, dasar=0.985, warna=None, rebah=0.5, bunga=None):
    """Tumpukan helai dari satu dasar (rumput, lili paris, hanjuang)."""
    k = Kanvas(); it = []
    for i in range(banyak):
        u = rng.gauss(0, 0.33); it.append((rng.random(), u))
    for z, u in sorted(it):
        L = tinggi * N * rng.uniform(0.55, 1.05); a = u * rebah + rng.gauss(0, 0.16)
        w = warna if not isinstance(warna, list) else rng.choice(warna)
        k.tempel(rng.choice(daun), N / 2 + u * sebar * N, N * dasar, L, a, rng.gauss(0, 0.4), 0.0, (0.4 + 0.65 * z) * rng.uniform(0.85, 1.12), w, lebar)
    return k


def alur(rng, x, y, arah, L, jatuh=0.0, goyang=0.10, n=12):
    """Jalur ranting dari (x, y): panjang L piksel, ujungnya makin merunduk sebesar `jatuh` radian."""
    p, b, f = [(x, y, 1.0)], rng.gauss(0, goyang), rng.uniform(0, 6)
    for i in range(1, n + 1):
        t = i / n; a = arah + (math.pi * (1 if math.sin(arah) >= 0 else -1) - arah) * min(1, jatuh * t) + b * math.sin(t * 5 + f)
        x, y = x + math.sin(a) * L / n, y - math.cos(a) * L / n; p.append((x, y, 1.0 - 0.75 * t))
    return p


def tirai(rng, daun):
    """Tirai rambat (Tarlmounia): batang sehalus rambut yang jatuh rapat, berdaun kecil sempit; ujung bawahnya berjurai."""
    k = Kanvas(); it = sorted((rng.random(), rng.uniform(-0.02, 1.02)) for _ in range(330))
    for z, u in it:
        y0 = N * (rng.uniform(-0.1, 0.62) if z < 0.75 else rng.uniform(-0.05, 0.35)); L = N * rng.uniform(0.28, 0.62) * (1.05 - 0.3 * abs(u - 0.5))
        p = alur(rng, u * N, y0, math.pi + rng.gauss(0, 0.16), L, 0.3, 0.12); t = (0.36 + 0.74 * z) * rng.uniform(0.8, 1.2)
        k.ranting(p, 1.5 * SS, (0.34, 0.33, 0.145), t)
        if rng.random() < 0.55: continue
        for i in range(rng.randint(3, 9)):
            q = p[rng.randint(1, len(p) - 1)]
            k.tempel(rng.choice(daun), q[0], q[1], rng.uniform(17, 34) * SS, math.pi + rng.choice((-1, 1)) * rng.uniform(0.1, 0.8), rng.gauss(0, 0.6), rng.gauss(0, 0.4), t * rng.uniform(0.85, 1.25), None, 0.75)
    return k


def untai(rng, daun):
    """Untaian daun kecil yang menggantung (bugenvil, tanaman rambat berdaun bulat): celah gelap di antara untaiannya."""
    k = Kanvas(); it = sorted((rng.random(), rng.uniform(0.04, 0.96)) for _ in range(44))
    for z, u in it:
        L = N * rng.uniform(0.35, 0.85); y0 = N * rng.uniform(0.0, 0.5) * (1.1 - 0.5 * z); L = min(L, N * 0.98 - y0)
        p = alur(rng, u * N, y0, math.pi + rng.gauss(0, 0.13), L, 0.5, 0.2, 16); t = (0.36 + 0.72 * z) * rng.uniform(0.86, 1.14)
        k.ranting(p, 2.4 * SS, (0.13, 0.10, 0.06), t)
        for i in range(int(L / (13 * SS))):
            f = i / (L / (13 * SS)) * 16; q, w = p[int(f)], p[min(16, int(f) + 1)]; g = f - int(f); s = 1 if i % 2 else -1
            k.tempel(rng.choice(daun), q[0] + (w[0] - q[0]) * g + rng.gauss(0, 5) * SS, q[1] + (w[1] - q[1]) * g, rng.uniform(20, 36) * SS * (1.05 - 0.3 * f / 16), math.pi + s * rng.uniform(0.3, 1.5), rng.gauss(0, 0.6), rng.gauss(0, 0.5), t * rng.uniform(0.82, 1.2))
    return k


def kongea(rng, kelopak):
    """Tandan bunga kongea: ranting tipis yang merunduk, tiap ruasnya sepasang gugus kecil kelopak; di antara tandannya kosong."""
    k = Kanvas(); it = sorted(rng.random() for _ in range(38))
    for z in it:
        a = rng.uniform(0, 2 * math.pi); q = N * 0.40 * math.sqrt(rng.random()); x, y = N / 2 + math.sin(a) * q, N * 0.44 - math.cos(a) * q
        arah = math.pi + rng.choice((-1, 1)) * abs(rng.gauss(1.0, 0.5)); L = N * rng.uniform(0.14, 0.30); p = alur(rng, x, y, arah, L, 0.42, 0.09); t = (0.46 + 0.62 * z) * rng.uniform(0.86, 1.14)
        k.ranting(p, 1.5 * SS, (0.24, 0.20, 0.13), t); m = int(L / (6.2 * SS))
        for i in range(m):
            f = (i + 0.5) / m; j = min(11, int(f * 12)); g = f * 12 - j; x, y = p[j][0] + (p[j + 1][0] - p[j][0]) * g, p[j][1] + (p[j + 1][1] - p[j][1]) * g
            d = math.atan2(p[j + 1][0] - p[j][0], -(p[j + 1][1] - p[j][1])); l = 9.6 * SS * (1.15 - 0.72 * f) * rng.uniform(0.7, 1.3)
            for s in (-1, 1):
                if rng.random() < 0.12: continue
                for e in (-0.55, 0.45): k.tempel(rng.choice(kelopak), x, y, l, d + s * 1.05 + e, rng.gauss(0, 0.6), rng.gauss(0, 0.6), t * rng.uniform(0.75, 1.25), (0.5 + 0.06 * rng.random(), 0.42 + 0.05 * rng.random(), 0.5 + 0.05 * rng.random()))
    return k


def pucuk(rng, daun):
    """Pucuk tegak berdaun kecil lancip (pucuk merah): daun berhadapan rapat di sepanjang ranting yang naik."""
    k = Kanvas(); it = sorted((rng.random(), rng.uniform(0, 2 * math.pi), math.sqrt(rng.random())) for _ in range(64))
    for z, a, q in it:
        x, y = N / 2 + math.sin(a) * q * N * 0.36, N * 0.62 - math.cos(a) * q * N * 0.34; L = N * rng.uniform(0.13, 0.25); p = alur(rng, x, y, math.sin(a) * 0.45 + rng.gauss(0, 0.22), L, 0, 0.1); t = (0.34 + 0.74 * z) * rng.uniform(0.86, 1.14)
        k.ranting(p, 2.2 * SS, (0.14, 0.09, 0.06), t); m = max(5, int(L / (11 * SS)))
        for i in range(m):
            f = i / (m - 1); j = min(11, int(f * 12)); g = f * 12 - j; x, y = p[j][0] + (p[j + 1][0] - p[j][0]) * g, p[j][1] + (p[j + 1][1] - p[j][1]) * g; d = math.atan2(p[j + 1][0] - p[j][0], -(p[j + 1][1] - p[j][1]))
            for s in (-1, 1): k.tempel(rng.choice(daun), x, y, rng.uniform(30, 40) * SS * (1.0 - 0.32 * f), d + s * (1.05 - 0.6 * f) + rng.gauss(0, 0.12), rng.gauss(0, 0.45) + s * 0.2, rng.gauss(0, 0.35), t * rng.uniform(0.86, 1.16) * (0.85 + 0.35 * f), None, 0.72)
    return k


def jerami(rng, daun):
    """Sulur kering kusut di tepi dek: ribuan batang sehalus jerami yang jatuh saling silang; sedikit remah daun kering."""
    k = Kanvas(); it = sorted((rng.random(), rng.uniform(-0.03, 1.03)) for _ in range(3000))
    for z, u in it:
        # thinner towards the sides and the top, so that no card shows a straight edge
        if rng.random() > 0.12 + 6 * min(u, 1 - u): continue
        y0 = N * ((rng.uniform(0.0, 0.72) if z < 0.7 else rng.uniform(0.0, 0.5)) + 0.10 * rng.random() ** 2); L = N * rng.uniform(0.10, 0.34)
        # most hang, one in six runs across the others
        arah = math.pi + rng.gauss(0, 0.34) if rng.random() > 0.17 else rng.choice((-1, 1)) * (math.pi / 2 + rng.gauss(0.25, 0.4))
        t = (0.30 + 0.86 * z ** 1.4) * rng.uniform(0.72, 1.28)
        k.ranting(alur(rng, u * N, y0, arah, L, 0.3, 0.22, 7), rng.uniform(0.8, 1.45) * SS, (0.30, 0.30, 0.30), t)
        if rng.random() < 0.10: k.tempel(rng.choice(daun), u * N, y0 + L * 0.5, rng.uniform(9, 17) * SS, math.pi + rng.gauss(0, 1.1), rng.gauss(0, 0.9), rng.gauss(0, 0.6), t * 0.95, (0.30, 0.30, 0.30), 0.7)
    return k


def cemara(rng, sisik):
    """Dahan araukaria tua (cemara norfolk/Cook): ranting sekunder seperti tali bersisik, rapat, melengkung ke depan dan ke atas."""
    k = Kanvas(); T = [(N / 2, N * (0.985 - 0.93 * i / 20), 1.1 - 0.8 * i / 20) for i in range(21)]; m = 46
    k.ranting(T, 9 * SS, (0.10, 0.085, 0.06)); tali = []
    for i in range(m):
        t = 0.02 + 0.97 * i / (m - 1)
        for s in (-1, 1):
            if rng.random() < 0.07: continue
            L = N * 0.45 * (math.sin(math.pi * min(1, 0.24 + 0.72 * t)) ** 0.8 * (1 - 0.30 * t) + 0.03) * rng.uniform(0.82, 1.08); tali.append((rng.random(), t, s, L))
    for z, t, s, L in sorted(tali):
        a, x, y = s * (1.32 - 0.62 * t + rng.gauss(0, 0.07)), N / 2, N * (0.985 - 0.93 * t); b, n = (0.42 + 0.66 * z) * rng.uniform(0.9, 1.1), max(8, int(L / (5.2 * SS))); p = [(x, y, 1.0)]
        for i in range(1, n + 1):
            f = i / n; g = a * (1 - 0.62 * f ** 1.3); x, y = x + math.sin(g) * L / n, y - math.cos(g) * L / n; p.append((x, y, 1 - 0.45 * f))
        k.ranting(p, 7.5 * SS, (0.115, 0.15, 0.07), b * 0.8)
        for i in range(n):
            q, w = p[i], p[i + 1]; g = math.atan2(w[0] - q[0], -(w[1] - q[1]))
            for e in (-1, 1): k.tempel(rng.choice(sisik), q[0], q[1], (12.5 - 4 * i / n) * SS * rng.uniform(0.85, 1.2), g + e * rng.uniform(0.25, 0.62), rng.gauss(0, 0.4), rng.gauss(0, 0.3), b * rng.uniform(0.75, 1.3), (0.15, 0.20, 0.085), 0.62)
    return k


def roset(rng, daun):
    """Roset kamboja dilihat dari samping: daun lonjong besar memancar dari ujung cabang yang gemuk."""
    k = Kanvas(); k.ranting([(N * 0.5, N * 0.99, 1.0), (N * 0.5, N * 0.80, 0.85)], 24 * SS, (0.24, 0.23, 0.19)); n = 22
    for i, z in enumerate(sorted(rng.random() for _ in range(n))):
        a = ((i * 0.618 + rng.uniform(0, 0.1)) % 1 * 2 - 1) * 1.95; t = (0.5 + 0.6 * z) * (1.08 - 0.16 * abs(a)) * rng.uniform(0.9, 1.1)
        k.tempel(rng.choice(daun), N * 0.5 + math.sin(a) * 8 * SS, N * (0.80 - 0.02 * z), P * SS * rng.uniform(0.42, 0.60) * (1.08 - 0.12 * abs(a)), a + rng.gauss(0, 0.06), rng.gauss(0, 0.5), rng.gauss(0, 0.35), t, None, 0.33)
    return k


def kipas(rng, daun):
    """Palem kipas berumpun (palem wregu): kipas-kipas berhelai sempit di ujung tangkai kurus, tingginya berselang-seling."""
    k = Kanvas(); it = sorted((rng.random(), rng.uniform(0.12, 0.88), rng.uniform(0.16, 0.74)) for _ in range(20))
    for z, u, v in it:
        x, y, t = u * N, v * N, (0.38 + 0.7 * z) * rng.uniform(0.9, 1.1); k.ranting([(N * (0.5 + (u - 0.5) * 0.35), N * 0.99, 1.0), (N * (0.5 + (u - 0.5) * 0.8), (v * 0.55 + 0.45) * N, 0.9), (x, y, 0.7)], 5 * SS, (0.13, 0.15, 0.06), t * 0.9)
        m, c, L = rng.randint(7, 10), (u - 0.5) * 1.5 + rng.gauss(0, 0.25), N * rng.uniform(0.15, 0.215)
        for i in range(m):
            f = i / (m - 1) * 2 - 1; k.tempel(rng.choice(daun), x, y, L * (1 - 0.18 * f * f) * rng.uniform(0.9, 1.08), c + f * 1.9, rng.gauss(0, 0.4), rng.gauss(0, 0.3), t * rng.uniform(0.82, 1.18), None, 3.1)
    return k


def gantung(rng, daun):
    """Daun majemuk besar (khaya, mahoni) dilihat dari samping: tulangnya keluar mendatar lalu merunduk, anak daunnya berjajar jatuh."""
    k = Kanvas(); m = 24
    for i, z in enumerate(sorted(rng.random() for _ in range(m))):
        s = 1 if i % 2 else -1; L = N * rng.uniform(0.32, 0.54); x, y = N * rng.uniform(0.27, 0.73) - s * L * 0.45, N * (0.03 + 0.66 * ((i * 0.618) % 1))
        p = alur(rng, x, y, s * rng.uniform(1.05, 1.5), L, 0.42, 0.05, 14); t = (0.30 + 0.80 * z ** 1.2) * rng.uniform(0.88, 1.12)
        k.ranting(p, 3.0 * SS, (0.15, 0.17, 0.06), t); n = rng.randint(5, 7); it = []
        for q in range(n):
            f = 0.14 + 0.84 * q / (n - 1); j = min(13, int(f * 14)); e = f * 14 - j; X, Y = p[j][0] + (p[j + 1][0] - p[j][0]) * e, p[j][1] + (p[j + 1][1] - p[j][1]) * e
            for b in (-1, 1): it.append((b, X, Y, f))
        for b, X, Y, f in sorted(it):   # the far side of the leaf first
            g = math.pi - s * (0.12 + 0.42 * f) + b * 0.17 + rng.gauss(0, 0.13); l = P * SS * rng.uniform(0.185, 0.235) * (0.80 + 0.40 * math.sin(math.pi * min(1, 0.2 + f * 0.72)))
            k.tempel(rng.choice(daun), X, Y, l, g, rng.gauss(0, 0.55) + b * 0.25, rng.gauss(0, 0.35), t * (0.72 if b < 0 else 1.0) * rng.uniform(0.84, 1.2), None, 0.92)
    return k


def _serabut(k, garis, rng):
    """Gambar garis-garis halus (titik-titik, tebal px, warna linear, terang) dari yang terdalam ke yang terluar."""
    for lapis in garis:
        m = np.zeros((k.h, k.w), np.uint8)
        for p, tebal, c in lapis[2]: cv2.polylines(m, [(np.array(p) * 8).astype(np.int32)], False, c, tebal, cv2.LINE_AA, 3)
        a = np.clip(m.astype(np.float32) / 110, 0, 1)[..., None]; col = np.array(lapis[1], np.float32) * lapis[0] * (0.42 + m[..., None] / 330)
        k.c = k.c * (1 - a) + col * a; k.a = np.maximum(k.a, a[..., 0])


def serat(rng):
    """Jumbai jamuju: sikat-sikat halus. Tiap ranting kecil menyangga puluhan pucuk setipis lidi, berjarum pendek, yang semuanya melengkung ke atas."""
    k = Kanvas(); L_ = []; n = 170
    for i in range(n):
        z = (i + rng.random()) / n; a = 2 * math.pi * ((i * 0.618) % 1) + rng.gauss(0, 0.2); q = N * 0.37 * math.sqrt(rng.random()); x, y = N / 2 + math.sin(a) * q, N * 0.66 - math.cos(a) * q * 0.95
        arah = math.sin(a) * 1.15 + rng.gauss(0, 0.25); L = N * rng.uniform(0.07, 0.15); m = 9; p = [(x, y)]
        for j in range(m): g = arah * (1 - 0.35 * j / m); x, y = x + math.sin(g) * L / m, y - math.cos(g) * L / m; p.append((x, y))
        s = [(p, 3 * SS // 2, 90)]
        for j in range(19):
            f = rng.random() ** 0.8; h = min(m - 1, int(f * m)); x, y = p[h + 1]; e = rng.choice((-1, 1)); c = arah * (1 - 0.35 * f) + e * rng.uniform(0.1, 1.15); l = N * rng.uniform(0.05, 0.12) * (1.1 - 0.4 * f); X, Y, r, T = x, y, [], 7
            for u in range(T + 1): r.append((X, Y, c)); c *= 0.86; X, Y = X + math.sin(c) * l / T, Y - math.cos(c) * l / T
            t0 = rng.randint(120, 235); s.append(([(u[0], u[1]) for u in r], 3 * SS // 2, t0)); b = max(6, int(l / (3.0 * SS)))
            for u in range(b):
                v = (u + 0.5) / b * T; h = min(T - 1, int(v)); w = v - h; X, Y = r[h][0] + (r[h + 1][0] - r[h][0]) * w, r[h][1] + (r[h + 1][1] - r[h][1]) * w
                for d in (-1, 1): o = r[h][2] + d * rng.uniform(0.3, 0.6); t = N * rng.uniform(0.0055, 0.0085) * (1.1 - 0.5 * u / b); s.append(([(X, Y), (X + math.sin(o) * t, Y - math.cos(o) * t)], SS, min(255, t0 + rng.randint(0, 40))))
        L_.append(((0.46 + 0.66 * z ** 1.4) * rng.uniform(0.92, 1.08), (0.125, 0.185, 0.04), s))
    _serabut(k, L_, rng); return k


def udang(rng):
    """Cemara udang: berkas ranting jarum sepanjang belasan senti, halus seperti rambut, memancar ke atas dan ujungnya merunduk."""
    k = Kanvas(); L_ = []; n = 58
    for i in range(n):
        z = (i + rng.random()) / n; a = 2 * math.pi * ((i * 0.618) % 1) + rng.gauss(0, 0.25); q = N * 0.30 * math.sqrt(rng.random()); x, y = N / 2 + math.sin(a) * q, N * 0.60 - math.cos(a) * q * 0.9; pusat = math.sin(a) * 1.2 + rng.gauss(0, 0.25); s = []
        for _ in range(46):
            g = pusat + rng.gauss(0, 0.42); L = N * rng.uniform(0.12, 0.23); b = rng.gauss(0, 0.25) + (0.35 if g > 0 else -0.35); X, Y = x + rng.gauss(0, 7) * SS, y + rng.gauss(0, 7) * SS
            s.append(([(X + math.sin(g + b * u) * L * u, Y - math.cos(g + b * u) * L * u) for u in (0, 0.25, 0.5, 0.75, 1)], SS, rng.randint(110, 255)))
        L_.append(((0.34 + 0.86 * z ** 1.2) * rng.uniform(0.86, 1.14), (0.10, 0.17, 0.045), s))
    _serabut(k, L_, rng); return k


def kacang(rng, daun):
    """Hamparan penutup tanah dilihat dari atas (kacang hias): daun kecil membulat berempat-empat, rapat, tepinya tak beraturan."""
    k = Kanvas(); it = []
    for i in range(330):
        a, q = rng.uniform(0, 2 * math.pi), math.sqrt(rng.random()); z = (i + rng.random()) / 330; lob = 0.88 + 0.12 * math.sin(a * 4 + 0.8) * math.sin(a * 7 + 2); it.append((z, N / 2 + math.sin(a) * q * lob * N * 0.44, N / 2 - math.cos(a) * q * lob * N * 0.44))
    for z, x, y in it:
        t, g, l = (0.26 + 0.84 * z ** 1.1) * rng.uniform(0.84, 1.16), rng.uniform(0, 2 * math.pi), rng.uniform(34, 48) * SS; gu, an = rng.gauss(0, 0.45), rng.gauss(0, 0.45)
        for e in (-1.9, -0.62, 0.62, 1.9): k.tempel(rng.choice(daun), x, y, l * rng.uniform(0.9, 1.08), g + e, gu + rng.gauss(0, 0.2), an + rng.gauss(0, 0.2), t * rng.uniform(0.88, 1.14), None, 1.0)
    return k


def selesai(k):
    """Kecilkan, isi warna ke luar tepi daun, dan setel terang rata-ratanya."""
    a = cv2.resize(k.a, (P, P), interpolation=cv2.INTER_AREA)
    r = lambda z: cv2.resize(z * k.a[..., None], (P, P), interpolation=cv2.INTER_AREA) / np.maximum(a, 1e-3)[..., None]
    c, n = r(k.c), r(k.n)
    keras = a > 0.35
    _, (iy, ix) = nd.distance_transform_edt(~keras, return_indices=True)
    c, n = c[iy, ix], n[iy, ix]
    b = cv2.GaussianBlur(c, (0, 0), 6); t = np.clip(nd.distance_transform_edt(~keras) / 8, 0, 1)[..., None]
    c = c * (1 - t) + b * t
    n /= np.linalg.norm(n, axis=-1, keepdims=True) + 1e-6
    return c, n, np.clip((a - 0.08) * 1.12, 0, 1), keras


def main():
    rng = random.Random(5)
    D14, D22, D23, D24, D2 = muat("LeafSet014", 0), muat("LeafSet022", 0), muat("LeafSet023", 1), muat("LeafSet024", 0), muat("LeafSet002", 0)
    D19 = muat("LeafSet019", 3)
    F1, F6, F8 = muat("Foliage001", 0, 0.0008), muat("Foliage006", 0, 0.0004), muat("Foliage008", 1, 0.0008)
    F6 = [d for d in F6 if d[2].shape[1] < d[2].shape[0] * 0.35]
    D22h = [d for d in D22 if d[0][d[2] > 0.5].mean(0)[1] > d[0][d[2] > 0.5].mean(0)[0] * 1.35] or D22   # the greener ones
    kl, kp = bentuk(0.62), bentuk(0.8, False)
    K = {
        "lebar": lambda: dahan(rng, D22h, 46, 44, 26),
        "lonjong": lambda: dahan(rng, D24, 39, 46, 28),
        "majemuk": lambda: dahan(rng, D2, 54, 44, 22, buka=1.1),
        "majemuk2": lambda: dahan(rng, D2, 42, 46, 27, buka=1.2),
        "perak": lambda: dahan(rng, D22h, 54, 42, 22, lebar=0.6, warna=(0.21, 0.235, 0.165)),
        "hati": lambda: dahan(rng, D23, 62, 40, 14),
        "araukaria": lambda: bulu(rng, D19, 30, 178, selisih=1.0, buka=1.25, ujung=0.25, kulit=(0.09, 0.07, 0.05), lebar=0.8, tebal=8),
        "pinus": lambda: jarum(rng),
        "palem": lambda: bulu(rng, F8, 74, 215, buka=1.15, ujung=0.5, kulit=(0.20, 0.24, 0.08), lebar=1.35, tebal=8),
        "bugenvil": lambda: dahan(rng, D14, 27, 46, 34, campur=([kl], 0.62, [(0.47, 0.055, 0.30), (0.53, 0.085, 0.37), (0.40, 0.04, 0.24), (0.58, 0.16, 0.42)], 0.95), jatuh=0.25),
        "bungur": lambda: dahan(rng, D22h, 42, 40, 24, campur=([kp], 0.62, [(0.46, 0.26, 0.55), (0.55, 0.34, 0.62), (0.40, 0.21, 0.50)], 0.40)),
        "flamboyan": lambda: rumpun(rng, D2, 260, 58, campur=([kp], 0.80, [(0.72, 0.13, 0.03), (0.80, 0.21, 0.04), (0.62, 0.09, 0.02)], 0.72), isi=0.6),
        "kuning": lambda: rumpun(rng, D22h, 210, 58, campur=([kp], 0.78, [(0.80, 0.55, 0.05), (0.86, 0.64, 0.10), (0.72, 0.46, 0.03)], 0.66), isi=0.6),
        "pagar": lambda: rumpun(rng, D2, 1250, 42, jari=0.74, isi=0.5, ranting=4),
        "semak": lambda: tegak(rng, F8 + F1, 64, 0.92, 0.10, 1.9, rebah=1.9),
        "rumput": lambda: tegak(rng, F1 + F6, 150, 0.62, 0.62, 1.15, rebah=0.55),
        "bambu": lambda: rumpun(rng, F6, 330, 96, gantung=0.55, lebar=1.25, ranting=20, kulit=(0.20, 0.22, 0.07)),
        "pisang": lambda: pisang(rng),
        "pakis": lambda: bulu(rng, D19, 24, 150, buka=1.2, ujung=0.6, kulit=(0.10, 0.13, 0.05), lebar=0.9, tebal=5),
        "kering": lambda: rumpun(rng, D24 + D22, 34, 58, isi=0.9, ranting=0, warna=(0.24, 0.13, 0.05), jari=0.4),
        "tirai": lambda: tirai(rng, D24),
        "untai": lambda: untai(rng, D14),
        "kongea": lambda: kongea(rng, [kl]),
        "pucuk": lambda: pucuk(rng, D24),
        "jerami": lambda: jerami(rng, D24),
        "cemara": lambda: cemara(rng, [kl]),
        "roset": lambda: roset(rng, D22h),
        "kipas": lambda: kipas(rng, F8),
        "gantung": lambda: gantung(rng, [d for d in D22h if d[2].shape[1] < d[2].shape[0] * 0.6] or D22h),
        "serat": lambda: serat(rng),
        "udang": lambda: udang(rng),
        "kacang": lambda: kacang(rng, D24),
    }
    if len(sys.argv) > 3:
        ubin = []
        for nama in sys.argv[3].split(","):
            rng.seed(nama); c, n, a, keras = selesai(K[nama]()); rata = c[keras].mean(0); print(f"{nama:10s} isi {a.mean():.2f} warna", np.round(rata, 3))
            ubin.append(np.clip(c / rata * np.array([0.10, 0.17, 0.035]), 0, 1) * a[..., None] + np.array([0.35, 0.45, 0.6]) * (1 - a[..., None]))
        Image.fromarray((np.clip(srgb(np.hstack(ubin)), 0, 1) * 255).astype(np.uint8)).save(sys.argv[2], quality=90); return
    W, Nn = np.zeros((BAR * P, KOL * P, 3), np.float32), np.zeros((BAR * P, KOL * P, 3), np.float32)
    lihat = np.zeros((BAR * P, KOL * P, 3), np.float32)
    BUNGA = {"bugenvil", "bungur", "flamboyan", "kuning", "kering"}
    for i, nama in enumerate(PETAK):
        c, n, a, keras = selesai(K[nama]())
        S = (slice((i // KOL) * P, (i // KOL + 1) * P), slice((i % KOL) * P, (i % KOL + 1) * P))
        rata = c[keras].mean(0); print(f"{nama:10s} isi {a.mean():.2f} warna", np.round(rata, 3))
        W[S] = c if nama in BUNGA else np.clip(c / rata * 0.5, 0, 1)
        Nn[S] = np.dstack([n[..., 0] * 0.5 + 0.5, -n[..., 1] * 0.5 + 0.5, a])
        lihat[S] = c * a[..., None] + np.array([0.35, 0.45, 0.6]) * (1 - a[..., None])
    simpan = lambda z, f, q, s: Image.fromarray((np.clip(z, 0, 1) * 255 + 0.5).astype(np.uint8)).save(ROOT / "public/nyata" / f, quality=q, subsampling=s, speed=5)
    simpan(srgb(W), "daun.avif", 64, "4:2:0"); simpan(Nn, "daun-n.avif", 68, "4:4:4")
    for f in ("daun.avif", "daun-n.avif"): print(f, (ROOT / "public/nyata" / f).stat().st_size // 1024, "KiB")
    if len(sys.argv) > 2: Image.fromarray((np.clip(srgb(lihat), 0, 1) * 255).astype(np.uint8)).resize((KOL * 380, BAR * 380), Image.LANCZOS).save(sys.argv[2], quality=88)


main()
