#!/usr/bin/env python3
"""Kemas data peta realistis untuk diunduh: dijalankan terakhir, sesudah bahan.py, daun.py, tapak.py, medan.py dan kota.py.

    python3 alat-unpad/kemas.py

- public/nyata/kecil/: tekstur bahan dan daun setengah sisi serta gambar tanah kota separuhnya, yang tampil lebih dulu
  (kualitas penuh menyusul di latar);
- tapak.bin, medan.bin, kota.bin dimampatkan dengan gzip (perambannya yang membuka, lihat unduh.ts). Berkas yang sudah
  termampatkan dilewati.
"""
import gzip
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
from PIL import Image

N = Path(__file__).resolve().parent.parent / "public/nyata"
K = N / "kecil"

def kecilkan(a):
    asal, tuju, mutu, sub = a
    i = Image.open(asal)
    i.resize((i.width // 2, i.height // 2), Image.LANCZOS).save(tuju, quality=mutu, subsampling=sub, speed=4)
    return tuju.name, asal.stat().st_size, tuju.stat().st_size

if __name__ == "__main__":
    K.mkdir(exist_ok=True)
    kerja = [(f, K / f.name, 58 if not f.stem.endswith("-n") else 60, "4:4:4" if f.stem.endswith("-n") else "4:2:0") for f in [*sorted((N / "bahan").glob("*.avif")), N / "daun.avif", N / "daun-n.avif"]]
    kerja.append((N / "kota-tanah.avif", K / "kota-tanah.avif", 44, "4:2:0"))
    with ProcessPoolExecutor(8) as p:
        h = list(p.map(kecilkan, kerja))
    print("kecil", sum(x[2] for x in h) // 1024, "KiB dari", sum(x[1] for x in h) // 1024, "KiB")
    for f in ("tapak.bin", "medan.bin", "kota.bin"):
        d = (N / f).read_bytes()
        if d[:2] == b"\x1f\x8b": continue
        z = gzip.compress(d, 9, mtime=0); (N / f).write_bytes(z); print(f, len(d) // 1024, "→", len(z) // 1024, "KiB")
