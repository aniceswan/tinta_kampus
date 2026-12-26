#!/usr/bin/env python3
"""Ketinggian tanah untuk peta realistis (src/kampus/nyata), dari dua sumber terbuka.

    python3 alat-unpad/medan.py FOLDER_UNDUHAN KANOPI.npy

FOLDER_UNDUHAN menampung ubin "terrarium" (AWS Terrain Tiles: SRTM) dan cop30.npy, petak Copernicus DEM GLO-30 yang memuat
Jatinangor. KANOPI.npy: tutupan tajuk dari citra udara di atas x −600…660, y 840…−840.

Menulis public/nyata/medan.bin (Int16 little-endian, satuan 2 cm terhadap DATUM m dpl), tiga jala berturut-turut:
  dekat  421 × 561 titik tiap 3 m      x −600…660, y −840…840   (kampus dan sekitarnya)
  kota   161 × 161 titik tiap 30 m     x, y −2400…2400
  jauh   56 cincin × 256 arah, jari-jari 2,2 km … 75 km (berbanding tetap), satuan 0,5 m
Kedua sumber mengukur atap dan tajuk, bukan tanah: di bawah hutan lebat tingginya dikurangi, dan di tempat lain tanahnya
ditaksir dari persentil bawah di sekitar tiap titik. Jalan, tapak gedung dan lapangan diratakan di tapak.py.
Sumber: Terrain Tiles (Mapzen/AWS Open Data; SRTM, NASA/USGS) dan Copernicus DEM GLO-30 ((c) DLR e.V. 2010-2014, (c) Airbus
Defence and Space GmbH 2014-2018, disediakan dalam program COPERNICUS oleh Uni Eropa dan ESA).
"""
import io, math, sys, urllib.request, concurrent.futures as cf
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parent.parent
LAT0, LON0, DATUM = -6.9255, 107.7735, 750.0
KX, KY = 111320 * math.cos(math.radians(LAT0)), 110540
XB, XT, YM = -600, 660, 840


def piksel(lat, lon, z):
    n = 2 ** z * 256
    return (lon + 180) / 360 * n, (1 - np.log(np.tan(np.radians(lat)) + 1 / np.cos(np.radians(lat))) / math.pi) / 2 * n


def unduh(z, radius, cache: Path):
    f = cache / f"dem-{z}-{int(radius)}.npz"
    if f.exists():
        d = np.load(f); return d["h"], int(d["x"]), int(d["y"])
    (x0, y0), (x1, y1) = piksel(LAT0 + radius / KY, LON0 - radius / KX, z), piksel(LAT0 - radius / KY, LON0 + radius / KX, z)
    a, b, c, d = int(x0 // 256), int(y0 // 256), int(x1 // 256), int(y1 // 256)
    H = np.zeros(((d - b + 1) * 256, (c - a + 1) * 256), np.float32)
    def ubin(t):
        u = f"https://s3.amazonaws.com/elevation-tiles-prod/terrarium/{z}/{t[0]}/{t[1]}.png"
        im = np.asarray(Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(u, headers={"User-Agent": "map-check/1.0"}), timeout=30).read())).convert("RGB")).astype(np.float32)
        return t, im[..., 0] * 256 + im[..., 1] + im[..., 2] / 256 - 32768
    with cf.ThreadPoolExecutor(8) as ex:
        for (x, y), h in ex.map(ubin, [(x, y) for x in range(a, c + 1) for y in range(b, d + 1)]):
            H[(y - b) * 256:(y - b + 1) * 256, (x - a) * 256:(x - a + 1) * 256] = h
    np.savez_compressed(f, h=H, x=a * 256, y=b * 256)
    return H, a * 256, b * 256


def contoh(H, ox, oy, z, x, y):
    u, v = piksel(LAT0 + np.asarray(y) / KY, LON0 + np.asarray(x) / KX, z)
    return nd.map_coordinates(H, [v - oy - 0.5, u - ox - 0.5], order=1, mode="nearest")


def main(cache: Path, kanopi: Path):
    cache.mkdir(parents=True, exist_ok=True)
    H14, ox, oy = unduh(14, 6000, cache)
    H10, px, py = unduh(10, 80000, cache)
    C = np.load(cache / "cop30.npy")   # row 0 at 6.85333 S, column 0 at 107.56889 E, one arc second
    cop = lambda x, y, o=3: nd.map_coordinates(C, [(-6 - (LAT0 + y / KY)) * 3600 - 3072, ((LON0 + x / KX) - 107) * 3600 - 2048], order=o, mode="nearest")
    # both surfaces on one 10 m grid over the town
    s = 10.0; g = np.arange(-2700, 2701, s); GX, GY = np.meshgrid(g, g)
    A, B = cop(GX, GY), contoh(nd.gaussian_filter(H14, 1.2), ox, oy, 14, GX, GY)
    B += np.median(A - B)
    # the share of crown cover, on the same grid; under a closed forest radar sees most of the way up the trees
    kn = np.load(kanopi); h, w = kn.shape
    tutup = np.zeros(GX.shape, np.float32); di = (GX > XB) & (GX < XT) & (abs(GY) < YM)
    halus = nd.uniform_filter(kn.astype(np.float32), int(28 * w / (XT - XB)))
    tutup[di] = halus[np.clip(((YM - GY[di]) * h / (2 * YM)).astype(int), 0, h - 1), np.clip(((GX[di] - XB) * w / (XT - XB)).astype(int), 0, w - 1)]
    lebat = nd.gaussian_filter(np.clip((tutup - 0.72) / 0.25, 0, 1), 1.6)
    A -= 11.0 * lebat; B -= 9.0 * lebat
    M = 0.65 * A + 0.35 * B
    # roofs, walls and single trees: a low percentile, brought back to the mean of the slope it was taken from
    lebar = 7
    P = nd.percentile_filter(M, 28, size=lebar)
    lereng = nd.gaussian_filter(M, 5)
    P += lereng - nd.percentile_filter(lereng, 28, size=lebar)
    tanah = nd.gaussian_filter(np.minimum(P, M + 1.0), 2.4)
    di_ = lambda x, y: nd.map_coordinates(tanah, [(y + 2700) / s, (x + 2700) / s], order=3)
    X, Y = np.meshgrid(np.arange(XB, XT + 1, 3.0), np.arange(-YM, YM + 1, 3.0))
    dekat = di_(X, Y)
    kx = np.arange(-2400, 2401, 30.0)
    KXg, KYg = np.meshgrid(kx, kx)
    luar = di_(KXg, KYg)
    # the near grid meets the town's grid at its rim: blend over the last 45 m
    t = np.clip(np.minimum.reduce([X - XB, XT - X, Y + YM, YM - Y]) / 45, 0, 1); t = t * t * (3 - 2 * t)
    dekat = dekat * t + nd.map_coordinates(luar, [(Y + 2400) / 30, (X + 2400) / 30], order=1) * (1 - t)
    # the far rings: Manglayang close by in the north-west, Geulis in the east, Tampomas, and the rim of the Bandung basin
    r = 2200 * (75000 / 2200) ** (np.arange(56) / 55)
    a = np.arange(256) / 256 * 2 * math.pi
    R, W = np.meshgrid(r, a, indexing="ij")
    jauh = contoh(nd.gaussian_filter(H10, 0.6), px, py, 10, R * np.sin(W), R * np.cos(W))
    dalam = R < 5600
    jauh[dalam] = contoh(nd.gaussian_filter(H14, 2), ox, oy, 14, (R * np.sin(W))[dalam], (R * np.cos(W))[dalam])
    out = ROOT / "public/nyata/medan.bin"
    out.parent.mkdir(parents=True, exist_ok=True)
    with open(out, "wb") as f:
        for q, k in ((dekat, 50), (luar, 50), (jauh, 2)):
            z = np.round((q - DATUM) * k); assert abs(z).max() < 32767, abs(z).max()
            f.write(z.astype("<i2").tobytes())
    print(out, out.stat().st_size // 1024, "KiB")
    print("       " + " ".join(f"{x:5d}" for x in range(-600, 601, 100)))
    for y in range(840, -841, -120): print(f"{y:5d}  " + " ".join(f"{dekat[int((y + YM) / 3), int((x - XB) / 3)]:5.0f}" for x in range(-600, 601, 100)))
    dy, dx = np.gradient(dekat, 3.0); m = np.hypot(dx, dy); print("kemiringan: median %.0f%%, 90%% di bawah %.0f%%, terbesar %.0f%%" % tuple(100 * np.percentile(m, [50, 90, 100])))
    i = np.unravel_index(np.argmax(jauh[:30]), (30, 256)); print("puncak terdekat", jauh[i], "m dpl, jarak", round(r[i[0]] / 1000, 1), "km, arah", i[1] / 256 * 360)


main(Path(sys.argv[1]), Path(sys.argv[2]))
