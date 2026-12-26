#!/usr/bin/env python3
"""Tekstur material peta realistis (src/kampus/nyata), dari pindaian CC0 Poly Haven dan ambientCG.

    python3 alat-unpad/bahan.py FOLDER_UNDUHAN [nama ...]

Tiap material menjadi dua gambar AVIF persegi di public/nyata/bahan:
  <nama>.avif    warna nisbi: tekstur linear dibagi rata-ratanya × 0,5 (sRGB), jadi warna rata-ratanya ditentukan
                 oleh warna tiap permukaan di peta (dinding kampus putih, batu gelap, …);
  <nama>-n.avif  R, G: normal (OpenGL) x, y; B: kekasaran.
dan satu baris di bahan.json: ukuran petaknya dalam meter dan warna rata-rata aslinya.
Sumbernya CC0 (https://polyhaven.com/license, https://docs.ambientcg.com/license/).
"""
import io, json, sys, urllib.request, zipfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public/nyata/bahan"
SIZE = 1024
UA = {"User-Agent": "map-check/1.0"}

# nama: (sumber, id, sisi petak dalam meter, kuat normal, pengaruh AO, kontras warna, kekasaran minimum)
BAHAN = {
    # dinding dan atap
    "plester":   ("ph", "plastered_wall", 2.0, 0.7, 0.4, 0.6, 0.75),
    "beton":     ("ph", "concrete_wall_008", 3.0, 0.8, 0.5, 1.0, 0.6),
    "batukali":  ("ph", "coral_stone_wall", 2.2, 1.2, 0.8, 0.85, 0.6),
    "batubelah": ("ph", "rustic_stone_wall_02", 2.4, 1.0, 0.8, 0.8, 0.6),
    "sirap":     ("ph", "roof_slates_02", 2.4, 1.0, 0.7, 1.0, 0.7),
    "genteng":   ("acg", "RoofingTiles014B", 2.4, 1.0, 0.7, 1.0, 0.6),
    "seng":      ("ph", "corrugated_iron", 2.0, 1.0, 0.5, 0.8, 0.35),
    "spandek":   ("ph", "box_profile_metal_sheet", 2.0, 1.0, 0.5, 0.7, 0.35),
    "dak":       ("ph", "concrete_floor_worn_001", 4.0, 0.7, 0.5, 1.1, 0.7),
    "papan":     ("ph", "weathered_brown_planks", 2.0, 1.0, 0.7, 0.9, 0.6),
    "kayu":      ("ph", "dark_wood", 1.6, 0.6, 0.4, 0.8, 0.45),
    "bata":      ("ph", "red_brick_03", 1.8, 1.0, 0.7, 0.9, 0.6),
    "keramik":   ("ph", "granite_tile_04", 2.4, 0.6, 0.5, 0.8, 0.4),
    # tanah
    "aspal":     ("acg", "Asphalt027A", 3.0, 0.8, 0.6, 1.0, 0.75),
    "andesit":   ("ph", "floor_pavement", 2.6, 0.9, 0.7, 0.9, 0.6),
    "conblock":  ("ph", "concrete_pavers", 2.0, 0.9, 0.8, 0.9, 0.7),
    "trotoar":   ("ph", "concrete_pavement_02", 3.0, 0.8, 0.6, 1.0, 0.65),
    "paving":    ("ph", "square_pavers", 2.2, 0.9, 0.7, 0.9, 0.65),
    "rumput":    ("acg", "Grass007", 1.6, 1.0, 0.8, 1.0, 0.7),
    "rumputtipis": ("acg", "Ground037", 2.6, 1.0, 0.7, 1.0, 0.8),
    "serasah":   ("ph", "leaves_forest_ground", 2.4, 1.0, 0.8, 0.9, 0.7),
    "tanah":     ("ph", "forest_ground_05", 3.0, 0.9, 0.6, 1.0, 0.8),
    "kerikil":   ("acg", "Gravel043", 2.0, 1.0, 0.8, 1.0, 0.7),
    "lintasan":  ("ph", "asphalt_track", 2.4, 0.8, 0.5, 0.9, 0.8),
    # kulit pohon
    "kulitkasar": ("ph", "bark_brown_02", 1.6, 1.2, 0.8, 0.9, 0.8),
    "kulithalus": ("ph", "japanese_camphor_bark", 1.6, 1.0, 0.7, 0.9, 0.8),
    "kulitpalem": ("ph", "palm_tree_bark", 1.4, 1.0, 0.7, 0.9, 0.8),
    # dihitung, bukan pindaian: batu alam poligon bersiar krem, khas kaki tembok dan kolom ITB
    "batualam":  ("buatan", "Voronoi", 2.4, 1.0, 0.0, 1.0, 0.6),
    # sirap serat semen berujung lancip di atap Labtek V, VI, VII dan VIII
    "sisik":     ("buatan", "sisik", 2.4, 1.0, 0.0, 1.0, 0.8),
    # balok andesit kecil di Boulevard dan alun-alun: lajur-lajur searah jalan, siarnya berselang
    "kubus":     ("buatan", "kubus", 2.56, 1.0, 0.0, 1.0, 0.7),
    # kulit pohon tua di bak alun-alun: kelabu-cokelat, terkelupas jingga di sana-sini
    "kulitkelupas": ("ph", "japanese_zelkova_bark", 1.8, 1.0, 0.7, 0.9, 0.8),
}
ASLI = {}


def ambil(url: str, ke: Path) -> bytes:
    if not ke.exists():
        ke.parent.mkdir(parents=True, exist_ok=True)
        data = urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60).read()
        ke.write_bytes(data)
    return ke.read_bytes()


def gambar(b: bytes, mode="RGB"):
    im = Image.open(io.BytesIO(b))
    if im.mode.startswith("I"):
        a = np.asarray(im).astype(np.float32); im = Image.fromarray((a / max(1, a.max()) * 255).astype(np.uint8))
    im = im.convert(mode)
    return np.asarray(im.resize((SIZE, SIZE), Image.LANCZOS)).astype(np.float32) / 255


def batuAlam(n=128, siar=0.0095):
    """Batu alam tak beraturan (sel Voronoi yang dilonggarkan) dengan siar adukan krem; bersambung di keempat tepinya."""
    from scipy.spatial import cKDTree
    rng = np.random.default_rng(7); p = rng.random((n, 2)); tetangga = np.array([(i, j) for i in (-1, 0, 1) for j in (-1, 0, 1)], float)
    ulang = lambda q: (q[None] + tetangga[:, None]).reshape(-1, 2)
    contoh = np.stack(np.meshgrid(*[(np.arange(160) + 0.5) / 160] * 2), -1).reshape(-1, 2)
    for _ in range(4):  # Lloyd: cells of about one size, not a lattice
        i = cKDTree(ulang(p)).query(contoh)[1]; k = i % n; q = contoh - ulang(p)[i]
        p = (p + np.stack([np.bincount(k, q[:, d], n) / np.maximum(1, np.bincount(k, minlength=n)) for d in (0, 1)], 1) * 0.55) % 1
    derau = lambda s, a: a * (lambda g: g / g.std())(gaussian_filter(rng.standard_normal((SIZE, SIZE)), s, mode="wrap"))
    y, x = (np.mgrid[0:SIZE, 0:SIZE] + 0.5) / SIZE; P = np.stack([x + derau(16, 0.0045) + derau(4, 0.0009), y + derau(16, 0.0045) + derau(4, 0.0009)], -1)
    U = ulang(p); d, i = cKDTree(U).query(P.reshape(-1, 2) % 1, k=2)
    tepi = ((d[:, 1] ** 2 - d[:, 0] ** 2) / (2 * np.linalg.norm(U[i[:, 1]] - U[i[:, 0]], axis=1))).reshape(SIZE, SIZE); sel = (i[:, 0] % n).reshape(SIZE, SIZE)
    halus = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    batu = halus(tepi, siar * 0.75, siar * 1.35); terang = np.exp(rng.normal(0, 0.26, n))[sel] * (1 + derau(1.2, 0.10) + derau(7, 0.10))
    nada = (np.array([[1.0, 0.98, 0.86], [1.05, 0.96, 0.80], [0.93, 0.98, 0.95], [1.0, 0.93, 0.78]])[rng.integers(0, 4, n)])[sel]
    w = 0.115 * terang[..., None] * nada; a = np.array([0.30, 0.272, 0.215]) * (1 + derau(2, 0.06) + derau(28, 0.13))[..., None]
    tinggi = 0.030 * batu * (np.clip(tepi / 0.045, 0, 1) ** 0.5) + derau(2.5, 0.0009) + derau(9, 0.0012) * batu
    gx, gy = (np.roll(tinggi, -1, 1) - np.roll(tinggi, 1, 1)) * SIZE / 2, (np.roll(tinggi, -1, 0) - np.roll(tinggi, 1, 0)) * SIZE / 2
    nrm = np.dstack([-gx, gy, np.ones_like(gx)]); nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True)
    return srgb(np.clip(a + (w - a) * batu[..., None], 0, 1)), (nrm * 0.5 + 0.5).astype(np.float32), (0.95 - 0.2 * batu).astype(np.float32), np.ones((SIZE, SIZE), np.float32)


def sisik():
    """Lembaran serat semen: ujung lancip tiap 20 cm, baris tiap 20 cm yang bergeser setengah ujung (diukur dari foto Labtek VIII).

    Satu lembar empat ujung; tepinya terangkat di sana-sini, jadi garis bayangannya tebal-tipis.
    """
    rng = np.random.default_rng(11); sisi, p, e, amp, n = 2.4, 0.2, 0.2, 0.058, 12
    derau = lambda sy, sx, a: a * (lambda g: g / g.std())(gaussian_filter(rng.standard_normal((SIZE, SIZE)), (sy, sx), mode="wrap"))
    halus = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    y, x = (np.mgrid[0:SIZE, 0:SIZE] + 0.5) / SIZE * sisi  # y runs down the slope
    x = x + derau(5, 5, 0.0006); y = y + derau(4, 9, 0.0007)
    angkat = np.abs(rng.normal(0, 1, (n, 2 * n))) ** 1.6 * 0.5  # how far each tip has curled up
    f = lambda r: np.abs(((x - (r % 2) * p / 2) / p) % 1 - 0.5) * 2  # 0 at a tip, 1 in the notch between two
    tepi = lambda r: (r + 1) * e + amp * (0.5 - np.sqrt(f(r) ** 2 + 0.012))
    r = np.floor(y / e).astype(int); r = np.where(y <= tepi(r - 1), r - 1, np.where(y > tepi(r), r + 1, r))
    ujung = np.floor((x - (r % 2) * p / 2) / p).astype(int); geser = rng.integers(0, 4, n)[r % n]; lembar = np.floor((ujung + geser) / 4).astype(int)
    q, s = tepi(r) - y, y - tepi(r - 1)  # to its own lower edge, and from the edge that covers it
    k = angkat[r % n, ujung % n]; ka = angkat[(r - 1) % n, np.floor((x - ((r - 1) % 2) * p / 2) / p).astype(int) % n]
    nada = 1 + rng.normal(0, 0.055, (n, 3 * n))[r % n, lembar % (3 * n)] + rng.normal(0, 0.04, (n, n))[r % n, ujung % n]
    nada = nada + np.where(rng.random((n, n)) < 0.05, 0.13, 0.0)[r % n, ujung % n]
    hangat = rng.normal(0, 0.018, (n, 3 * n))[r % n, lembar % (3 * n)]
    sambung = ((x - (r % 2) * p / 2) / p + geser) / 4 % 1; sambung = np.minimum(sambung, 1 - sambung) * 4 * p  # distance to the joint between two sheets
    gelap = (1 - 0.62 * (1 - halus(s, 0.002, 0.007 + 0.011 * np.minimum(ka, 2.2)))) * (1 - 0.4 * (1 - halus(sambung, 0.0012, 0.0035))) * (1 + 0.10 * (1 - halus(q, 0.002, 0.007)))
    w = 0.3 * nada * gelap * (1 + derau(0.8, 0.8, 0.05) + derau(5, 5, 0.035) + derau(40, 7, 0.05)); c = np.dstack([w * (1.02 + hangat), w, w * (0.985 - hangat)])
    tinggi = (0.0045 + 0.0035 * np.minimum(k, 2.2) * (1 - f(r))) * np.clip(1 - q / (e + amp), 0, 1) - 0.002 * (1 - halus(sambung, 0.0012, 0.0035)) + derau(1, 1, 0.00016)
    tinggi = gaussian_filter(tinggi, 0.8, mode="wrap"); gx, gy = (np.roll(tinggi, -1, 1) - np.roll(tinggi, 1, 1)) * SIZE / 2 / sisi, (np.roll(tinggi, -1, 0) - np.roll(tinggi, 1, 0)) * SIZE / 2 / sisi
    nrm = np.dstack([-gx, gy, np.ones_like(gx)]); nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True)
    return srgb(np.clip(c, 0, 1)).astype(np.float32), (nrm * 0.5 + 0.5).astype(np.float32), np.full((SIZE, SIZE), 0.92, np.float32), np.ones((SIZE, SIZE), np.float32)


def kubus(n=16):
    """Balok batu 16 cm bersusun dalam lajur searah y (diukur dari foto Boulevard); tiap lajur bergeser sendiri-sendiri."""
    rng = np.random.default_rng(23); sisi = 2.56; q = sisi / n
    derau = lambda sy, sx, a: a * (lambda g: g / g.std())(gaussian_filter(rng.standard_normal((SIZE, SIZE)), (sy, sx), mode="wrap"))
    halus = lambda v, a, b: (lambda t: t * t * (3 - 2 * t))(np.clip((v - a) / (b - a), 0, 1))
    y, x = (np.mgrid[0:SIZE, 0:SIZE] + 0.5) / SIZE * sisi
    x = x + derau(9, 9, 0.0011) + derau(2, 2, 0.0004); y = y + derau(9, 9, 0.0011) + derau(2, 2, 0.0004)
    lajur = np.floor(x / q).astype(int) % n
    # each column holds stones of slightly unequal length that add up to the tile
    pj = 1 + rng.normal(0, 0.075, (n, n)); pj = pj / pj.sum(1, keepdims=True) * sisi; awal = np.cumsum(pj, 1) - pj; geser = rng.random(n) * q + (np.arange(n) % 2) * q / 2
    yy = (y - geser[lajur]) % sisi; batu = np.zeros_like(lajur); ty = np.full(yy.shape, 9.0)
    for i in range(n):
        d = yy - awal[lajur, i]; isi = (d >= 0) & (d < pj[lajur, i]); batu[isi] = i; ty[isi] = np.minimum(d, pj[lajur, i] - d)[isi]
    tx = np.minimum(x % q, q - x % q); lebar = rng.uniform(0.0022, 0.0048, n)
    tepi = np.minimum(tx - lebar[lajur] * 0.5, ty - 0.0022)
    muka = halus(tepi, 0.0, 0.0045); nada = np.exp(rng.normal(0, 0.10, (n, n)))[lajur, batu]; hangat = rng.normal(0, 0.022, (n, n))[lajur, batu]
    w = 0.30 * nada * (1 + derau(0.8, 0.8, 0.075) + derau(3, 3, 0.05) + derau(22, 22, 0.05)); c = np.dstack([w * (1 + hangat), w, w * (1.01 - hangat)])
    # most joints are dark and open, a few are filled with pale grit
    pucat = halus(derau(40, 40, 1.0), 0.7, 1.5)[..., None]; siar = 0.075 * (1 - pucat) + 0.26 * pucat
    c = siar + (c - siar) * muka[..., None]
    miring = (rng.normal(0, 0.006, (n, n))[lajur, batu] * (x % q - q / 2) + rng.normal(0, 0.006, (n, n))[lajur, batu] * (ty - q / 2))
    tinggi = 0.0038 * halus(tepi, 0.0, 0.007) * (1 - 0.7 * pucat[..., 0]) + miring + rng.normal(0, 0.0005, (n, n))[lajur, batu] * muka + derau(1.1, 1.1, 0.00022) + derau(4, 4, 0.0004) * muka
    tinggi = gaussian_filter(tinggi, 0.7, mode="wrap"); gx, gy = (np.roll(tinggi, -1, 1) - np.roll(tinggi, 1, 1)) * SIZE / 2 / sisi, (np.roll(tinggi, -1, 0) - np.roll(tinggi, 1, 0)) * SIZE / 2 / sisi
    nrm = np.dstack([-gx, gy, np.ones_like(gx)]); nrm /= np.linalg.norm(nrm, axis=-1, keepdims=True)
    return srgb(np.clip(c, 0, 1)).astype(np.float32), (nrm * 0.5 + 0.5).astype(np.float32), (0.9 - 0.14 * muka).astype(np.float32), np.ones((SIZE, SIZE), np.float32)


def sumber(kind: str, id_: str, cache: Path):
    """warna (sRGB), normal GL, kekasaran, AO sebagai larik 0..1"""
    if kind == "buatan": return {"Voronoi": batuAlam, "sisik": sisik, "kubus": kubus}[id_]()
    if kind == "ph":
        f = json.loads(ambil(f"https://api.polyhaven.com/files/{id_}", cache / f"{id_}.json"))
        def peta(*names):
            for n in names:
                if n in f:
                    r = f[n].get("2k") or f[n]["1k"]
                    u = (r.get("jpg") or r.get("png"))["url"]
                    return ambil(u, cache / Path(u).name)
        warna, normal = gambar(peta("Diffuse", "diff_png", "col_01", "Color")), gambar(peta("nor_gl"))
        kasar = peta("Rough"); ao = peta("AO")
        return warna, normal, gambar(kasar, "L") if kasar else np.full((SIZE, SIZE), 0.8, np.float32), gambar(ao, "L") if ao else np.ones((SIZE, SIZE), np.float32)
    z = zipfile.ZipFile(io.BytesIO(ambil(f"https://ambientcg.com/get?file={id_}_2K-JPG.zip", cache / f"{id_}.zip")))
    def isi(akhiran):
        for n in z.namelist():
            if n.endswith(akhiran): return z.read(n)
    ao = isi("AmbientOcclusion.jpg")
    return gambar(isi("Color.jpg")), gambar(isi("NormalGL.jpg")), gambar(isi("Roughness.jpg"), "L"), gambar(ao, "L") if ao else np.ones((SIZE, SIZE), np.float32)


linear = lambda c: np.where(c <= 0.04045, c / 12.92, ((c + 0.055) / 1.055) ** 2.4)
srgb = lambda c: np.where(c <= 0.0031308, c * 12.92, 1.055 * np.clip(c, 0, None) ** (1 / 2.4) - 0.055)


def simpan(a, path: Path, quality: int, sub: str):
    Image.fromarray((np.clip(a, 0, 1) * 255 + 0.5).astype(np.uint8)).save(path, quality=quality, subsampling=sub, speed=4)


def lambat(a):
    """Bagian yang berubah pelan di dalam petak (petaknya bersambung di tepi)."""
    return gaussian_filter(a, SIZE / 14, mode="wrap")


def ratakan(nisbi, n, kuat=0.92):
    """Buang terang-gelap dan kemiringan skala besar: dari jauh hanya itu yang tersisa, dan berulang seperti selimut perca.

    Ragam yang tidak berulang diberikan shader (lihat WARNA_F dan PADAT_F di bahan.ts).
    """
    L = lambat(nisbi.mean(-1))
    nisbi = nisbi / ((L / L.mean()) ** kuat)[..., None]
    z = np.maximum(n[..., 2], 0.05)
    x, y = n[..., 0] / z, n[..., 1] / z
    x -= lambat(x); y -= lambat(y)
    n = np.dstack([x, y, np.ones_like(x)])
    return nisbi, n / np.linalg.norm(n, axis=-1, keepdims=True)


def buat(nama: str, cache: Path):
    kind, id_, sisi, kuat, ao_k, kontras, kasar_min = BAHAN[nama]
    warna, normal, kasar, ao = sumber(kind, id_, cache)
    lin = linear(warna) * (1 - ao_k * (1 - ao[..., None]))
    rata = lin.reshape(-1, 3).mean(0)
    nisbi = lin / rata
    nisbi = np.clip(1 + (nisbi - 1) * kontras, 0, 2)
    n = normal * 2 - 1
    n[..., :2] *= kuat
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    if kind != "buatan": nisbi, n = ratakan(nisbi, n)
    nisbi /= nisbi.reshape(-1, 3).mean(0)
    simpan(srgb(nisbi * 0.5), OUT / f"{nama}.avif", 62, "4:2:0")
    simpan(np.dstack([n[..., 0] * 0.5 + 0.5, n[..., 1] * 0.5 + 0.5, np.clip(kasar, kasar_min, 1)]), OUT / f"{nama}-n.avif", 66, "4:4:4")
    r = [int(round(v)) for v in srgb(rata) * 255]
    return {"nama": nama, "sisi": sisi, "warna": "#%02x%02x%02x" % tuple(r), "sumber": f"{dict(ph='Poly Haven', acg='ambientCG', buatan='alat-unpad/bahan.py')[kind]}: {id_}"}


if __name__ == "__main__":
    if len(sys.argv) < 2 or sys.argv[1].startswith("-"): sys.exit(__doc__)
    cache = Path(sys.argv[1]); nama = sys.argv[2:] or list(BAHAN)
    OUT.mkdir(parents=True, exist_ok=True)
    with ProcessPoolExecutor(6) as p:
        for n, baris in zip(nama, p.map(buat, nama, [cache] * len(nama))):
            (cache / f"baris-{n}.json").write_text(json.dumps(baris))
            print(n, baris["warna"], (OUT / f"{n}.avif").stat().st_size // 1024, (OUT / f"{n}-n.avif").stat().st_size // 1024, "KiB", flush=True)
    semua = [json.loads((cache / f"baris-{n}.json").read_text()) for n in BAHAN if (cache / f"baris-{n}.json").exists()]
    (OUT / "bahan.json").write_text(json.dumps(semua, ensure_ascii=False, indent=1) + "\n")
