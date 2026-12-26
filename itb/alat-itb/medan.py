#!/usr/bin/env python3
"""Ketinggian tanah untuk peta realistis (src/kampus/nyata), dari ubin terbuka "terrarium" (AWS Terrain Tiles).

    python3 alat-itb/medan.py FOLDER_UNDUHAN

Menulis public/nyata/medan.bin (Int16 little-endian, satuan 2 cm terhadap DATUM m dpl), tiga jala berturut-turut:
  dekat  301 × 421 titik tiap 3 m      x −450…450, y −510…750   (kampus dan sekitarnya)
  kota   161 × 161 titik tiap 30 m     x, y −2400…2400
  jauh   56 cincin × 256 arah, jari-jari 2,2 km … 75 km (berbanding tetap), satuan 0,5 m
Permukaan aslinya (SRTM) ikut mengukur atap dan tajuk pohon, jadi tanahnya ditaksir dari persentil bawah di
sekitar tiap titik lalu dihaluskan. Tapak gedung, lapangan dan kolam diratakan di `medan.ts` saat dimuat.
Sumber: Terrain Tiles (Mapzen/AWS Open Data): SRTM, NASA/USGS, domain publik.
"""
import io, math, sys, urllib.request, concurrent.futures as cf
from pathlib import Path
import numpy as np
from PIL import Image
from scipy import ndimage as nd

ROOT = Path(__file__).resolve().parent.parent
LAT0, LON0, DATUM = -6.8912, 107.6104, 768.0
KX, KY = 111320 * math.cos(math.radians(LAT0)), 110540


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


def main(cache: Path):
    cache.mkdir(parents=True, exist_ok=True)
    H14, ox, oy = unduh(14, 6000, cache)
    H10, px, py = unduh(10, 80000, cache)
    m = 156543.03 * math.cos(math.radians(LAT0)) / 2 ** 14
    # the ground under roofs and crowns: a low percentile of the surroundings, smoothed
    dasar = nd.percentile_filter(H14, 30, size=int(round(75 / m)) | 1)
    tanah = nd.gaussian_filter(dasar, 26 / m)
    kota = nd.gaussian_filter(nd.percentile_filter(H14, 35, size=9), 34 / m)
    gx, gy = np.arange(-450, 451, 3.0), np.arange(-510, 751, 3.0)
    X, Y = np.meshgrid(gx, gy)
    dekat = contoh(tanah, ox, oy, 14, X, Y)
    kx = np.arange(-2400, 2401, 30.0)
    KXg, KYg = np.meshgrid(kx, kx)
    luar = contoh(kota, ox, oy, 14, KXg, KYg)
    # the near grid meets the town's grid at its rim: blend over the last 60 m
    tepi = np.minimum.reduce([X + 450, 450 - X, Y + 510, 750 - Y])
    t = np.clip(tepi / 60, 0, 1); t = t * t * (3 - 2 * t)
    fi, fj = (Y + 2400) / 30, (X + 2400) / 30
    dekat = dekat * t + nd.map_coordinates(luar, [fi, fj], order=1) * (1 - t)
    # the far rings: the hills north of Dago, Tangkuban Parahu and the rim of the Bandung basin
    r = 2200 * (75000 / 2200) ** (np.arange(56) / 55)
    a = np.arange(256) / 256 * 2 * math.pi
    R, A = np.meshgrid(r, a, indexing="ij")
    jauh = contoh(nd.gaussian_filter(H10, 0.6), px, py, 10, R * np.sin(A), R * np.cos(A))
    out = ROOT / "public/nyata/medan.bin"
    out.parent.mkdir(parents=True, exist_ok=True)
    with open(out, "wb") as f:
        for g, k in ((dekat, 50), (luar, 50), (jauh, 2)):
            f.write(np.clip(np.round((g - DATUM) * k), -32767, 32767).astype("<i2").tobytes())
    print(out, out.stat().st_size // 1024, "KiB")
    s = lambda x, y: dekat[int((y + 510) / 3), int((x + 450) / 3)] - DATUM
    print("      " + " ".join(f"{x:6d}" for x in range(-400, 401, 100)))
    for y in range(720, -500, -80): print(f"{y:5d} " + " ".join(f"{s(x, y):6.1f}" for x in range(-400, 401, 100)))
    i = np.unravel_index(np.argmax(jauh[:44, list(range(236, 256)) + list(range(0, 20))]), (44, 40))
    print("puncak utara", jauh[i[0], (i[1] + 236) % 256], "m dpl, jarak", r[i[0]] / 1000, "km, arah", ((i[1] + 236) % 256) / 256 * 360)


main(Path(sys.argv[1]))
