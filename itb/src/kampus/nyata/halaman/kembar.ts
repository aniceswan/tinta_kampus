/**
 * Taman di sekitar empat gedung kembar: kamboja di rumput sepanjang sumbu, taman semak dengan jalan setapak berkelok di
 * antara Labtek VII dan VIII, dan padang rumput beragave di antara Labtek V dan VI. Letaknya dari ortofoto dan citra
 * satelit, bentuknya dari foto-foto Labtek V sampai VIII.
 */
import { seeded, toSegment } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, type Cat } from "../gedung/tukang.ts"
import { tulisKartu } from "../tumbuh.ts"
import { blokJingga } from "./barat.ts"
import type { Petak } from "./jalan.ts"
import { catPutih, type Lahan } from "./lahan.ts"
import { hidran } from "./pernik.ts"
import { pagarHidup, tuguArah } from "./poros.ts"

const TAU = Math.PI * 2

/** Di dalam kotak-kotak ini pohon ditata ulang (x0, y0, x1, y1). */
export const TATA_ULANG_KEMBAR: ReadonlyArray<readonly [number, number, number, number]> = [[-27, 41, -15.5, 48], [-15.8, 41, 9, 103], [-24, 96, -9, 126], [5.5, 86, 20, 126.5], [-131, 78, -16, 104.5], [19, 80, 64.6, 105], [104, 80, 118, 105], [-30, 141, 31, 166], [12, 131, 31, 141], [-19, 166, -12, 175], [-118, 19.4, -12, 55], [8, 19.4, 122, 54.5]]
/** x, y, jari-jari tajuk, tinggi, jenis, dan (bila ditentukan) nomor purwarupanya. */
export const POHON_KEMBAR: ReadonlyArray<readonly [number, number, number, number, string, number?]> = [
  // frangipanis on the strips of lawn beside the water channel: young ones by the southern pair, old spreading ones by the pond
  [-11, 43.2, 1.6, 3.2, "kamboja"], [-11.6, 56.4, 2, 4.2, "kamboja"], [-10, 66, 1.2, 2.6, "kamboja"], [-11.6, 75.2, 1.6, 3.2, "kamboja"], [-10.8, 78.6, 1.75, 3.4, "kamboja"], [-12.4, 81.3, 1.3, 2.7, "kamboja"],
  [-18.6, 111, 2.8, 3.5, "kambojatua"], [-13.3, 106.2, 2.7, 3.7, "kambojatua"], [-14.6, 101.8, 1.5, 3, "kamboja"], [4.55, 73.8, 1.2, 2.9, "kamboja"], [4, 66.6, 1.2, 2.9, "kamboja"], [4, 54.5, 1.25, 3.1, "kamboja"], [3.6, 79.6, 1.6, 3.2, "kamboja"],
  [7.6, 113.2, 4.8, 4.4, "kambojatua"], [7.4, 105.6, 4.4, 4.8, "kambojatua"],
  // the tall dense conifers that stand by the northern corners of Labtek VI and VII
  [-16.2, 127.6, 3.9, 31.8, "cook", 0], [9.7, 129.4, 5.1, 38, "cook", 1],
  // north of Labtek VI: a tall pine, an araucaria, a brown crown behind and a broad olive one in front of them
  [-19.9, 164, 5.6, 29.4, "tusam", 0], [-13.8, 165, 5.4, 24.4, "tusam", 1], [-8.6, 165.2, 3.8, 26, "cemara"], [-15.4, 157.2, 7.2, 16.4, "gersang", 1], [-14.9, 149.6, 4.1, 11.9, "zaitun"], [-9.7, 151.2, 5, 9.8, "zaitun"], [-15.8, 172.2, 3.6, 30.6, "rindang", 2], [-25, 149, 5.2, 14, "rindang"], [-25.4, 158.6, 5, 16, "rindang"], [-28.6, 164.4, 4.6, 15, "rindang"],
  // north of Labtek VII: two trees that have shed their leaves, dark crowns along the road
  [9, 157, 9, 20.5, "gersang", 2], [13.8, 150.5, 6.4, 17, "gersang", 1], [21, 143.6, 6.6, 17, "rindang", 0], [24, 137, 4.8, 20.5, "rindang", 4], [20.4, 134.6, 2.3, 12.5, "bungur"], [14.4, 136, 2.8, 7, "kecil"], [28, 157, 6, 17, "rindang", 1],
  // nearly bare in the photograph of Labtek V
  [-24.3, 43.4, 5.7, 14.6, "gersang", 0],
  // round the car park south of Labtek V, as the orthophoto shows them
  [-31.2, 45.4, 4.8, 12.5, "gersang", 0], [-37.5, 39, 4.8, 11.5, "ketapang", 1], [-41.6, 34, 2.6, 6.8, "kecil", 1], [-30.5, 37, 5.6, 14, "rindang", 3], [-24, 36, 4.2, 12.5, "rindang", 0], [-33, 28.6, 4.6, 13, "rindang", 1], [-27, 28.6, 4.1, 12, "rindang", 4], [-13.2, 28.7, 3.4, 5.6, "kecil", 0],
  [-98.4, 27.6, 4.6, 12, "rindang", 0], [-72.5, 27.4, 4.4, 12, "rindang", 0], [-61.5, 27, 4.8, 13, "rindang", 3], [-50.6, 28, 5.8, 14.5, "rindang", 1],
  [-87, 30, 2.5, 3.4, "kecil", 0], [-68.3, 51, 1.8, 2.8, "kecil", 0],
  // round the two car parks south of Labtek VIII: one huge pale crown over the western one
  [18.2, 46.8, 4.8, 12, "rindang", 1], [21.5, 37, 5.6, 14.5, "kenari", 0], [13.8, 35.5, 4.2, 12, "rindang", 4], [57.5, 41.6, 10.8, 19, "trembesi", 1], [45, 41.2, 6, 15.5, "kenari", 2], [74, 42, 7.2, 17, "rindang", 3], [20, 30.6, 4, 12, "rindang", 4],
  [54.6, 26, 4.4, 12.5, "rindang", 4], [61.6, 26, 4, 12, "rindang", 1],
  [107, 32.6, 3, 9, "rindang", 0], [116.8, 32.6, 4.4, 11.5, "trembesi", 0], [112.6, 45, 3.8, 10.5, "rindang", 3],
  [34.4, 51.4, 2.3, 3.4, "kecil", 0], [27.4, 52, 1.5, 2.4, "kecil", 0], [8.6, 36.4, 2.3, 5.6, "kecil", 2],
  // golden palms behind the hedge south of it, a green one further along
  [-38.5, 49.9, 1.7, 2.7, "pinang", 0], [-32.8, 50.3, 1.6, 2.8, "pinang", 0], [-59.3, 50.4, 2.3, 3.2, "pinang", 1],
  // the two old trees on the western lawn
  [-93, 87.8, 7.3, 13, "rindang"], [-70.6, 86, 7.4, 13.6, "rindang"], [-55.7, 84.4, 2.3, 5, "kecil"],
  // the small trees of the eastern garden, a darker clump at its far end
  [23.5, 90, 2.2, 5.4, "kecil"], [29.9, 90.4, 2.4, 5, "kecil"], [36.1, 89.6, 2.9, 6.4, "kecil"], [32.5, 85.5, 2, 4.6, "kecil"], [38.3, 98, 1.8, 4.2, "kecil"], [46.7, 88.8, 3.4, 11.5, "rindang"], [54.9, 85.4, 4.6, 14, "rindang"], [48, 98.4, 2.9, 18, "cook", 2], [52.4, 99.4, 2, 5.6, "kecil"]
]
/** Taman timur diukur di ortofoto; inilah gesernya ke koordinat peta. */
const GX = 1.5, GY = -1.35
const SETAPAK: ReadonlyArray<ReadonlyArray<Xy>> = ([[[18.2, 96.7], [21.5, 96.9], [24, 96.7], [26.2, 95.2], [27.9, 93.9], [29.9, 93.8], [31.4, 94.9], [32.8, 96.7], [34.2, 97.1], [35.8, 96.9], [38.3, 95.5], [57, 95.3]], [[32.8, 96.7], [32.7, 99], [31.4, 101.2], [30.6, 106]], [[39, 95.4], [39, 83]]] as ReadonlyArray<ReadonlyArray<Xy>>).map((p) => p.map(([x, y]): Xy => [x + GX, y + GY]))
const jarakSetapak = (x: number, y: number) => Math.min(...SETAPAK.flatMap((p) => p.slice(1).map((q, i) => toSegment(x, y, p[i]!, q).distance)))

const HIJAU = [0x4f6f2c, 0x5c7c34, 0x466328], KUNING = [0x8fa83a, 0xa2b445, 0x7d9836], TUA = [0x35502a, 0x3f5c30, 0x2f4726], UNGU = [0x5c2f3a, 0x6c3440, 0x4d2a36], PUDAR = [0x8a9a6a, 0x9aa878, 0x7b8d5c], MERAH = [0xa8442c, 0xbc5a30, 0x8c3a2a]

/** Tinggi permukaan jalur masuk di sudut barat daya Labtek VIII, dan tepi saluran di kaki strip lilinya. */
const NAIK: ReadonlyArray<Xy> = [[20.6, 5.95], [29, 6], [36, 6.39], [45, 6.97], [51.5, 7.4], [54.2, 7.5], [57, 7.5]]
const jalurZ = (y: number) => { for (let i = 1; i < NAIK.length; i++) { const [p, u] = NAIK[i - 1]!, [q, v] = NAIK[i]!; if (y <= q) return u + ((v - u) * Math.max(0, y - p)) / (q - p) } return 7.5 }
const saluranZ = (y: number) => 7.08 - 0.057 * (54.4 - y)
/**
 * Sudut barat daya Labtek VIII: landai aspal di atas tembok batu alam, strip lili paris di kakinya, saluran beton terbuka di
 * antara dua halaman rumput, dan tugu papan arah. Letak dan tingginya dari foto Labtek VIII 2 dan ortofoto 2016.
 */
function sudutDelapan(l: Lahan, a: () => number) {
  const t = l.di(0, 0, 0, 0), j = t.kulit, kerb: Cat = { b: B.beton, w: 0xa79f8c, k: 0.7 }, aspal: Cat = { b: B.aspal, w: 0x66635d, k: 0.45, r: 0.95 }, batu: Cat = { b: B.batualam, w: 0x726c5c, k: 0.45 }, X = (y: number) => 10.25 + Math.max(0, 34 - y) * 0.14
  for (let y = 22; y < 56.4; y += 1.5) {
    const y1 = Math.min(56.4, y + 1.5), z0 = jalurZ(y) + 0.012, z1 = jalurZ(y1) + 0.012, b0 = Math.min(z0, l.tanah.medan.tinggi(X(y) - 0.6, y)) - 0.35, b1 = Math.min(z1, l.tanah.medan.tinggi(X(y1) - 0.6, y1)) - 0.35
    j.bidang([[X(y), y, z0], [13.7, y, z0], [13.7, y1, z1], [X(y1), y1, z1]], aspal)
    j.bidang([[X(y1), y1, b1], [X(y), y, b0], [X(y), y, z0], [X(y1), y1, z1]], batu)
    j.balok([X(y) + 0.07, y, z0 + 0.04], [X(y1) + 0.07, y1, z1 + 0.04], 0.16, 0.14, kerb, true); j.balok([13.75, y, z0 + 0.02], [13.75, y1, z1 + 0.02], 0.14, 0.14, kerb, true)
  }
  // the drive to Labtek V on the other side of the axis, between two clipped hedges
  l.persegi(-19.1, 20.4, -16.1, 56.3, { ...aspal, w: 0x6b675f }, { lapis: "beton", dz: 0.006 })
  // the open drain: two cream edges either side of a dark slot, turning in to the foot of the corner column
  for (let y = 37.8; y < 54.3; y += 1.66) {
    const y1 = Math.min(54.4, y + 1.66), p = saluranZ(y), q = saluranZ(y1)
    for (const [x, w] of [[6.71, 0.2], [7.13, 0.16]] as const) j.balok([x, y, p - 0.16], [x, y1, q - 0.16], w, 0.36, kerb, true)
    j.bidang([[6.8, y, p - 0.3], [7.06, y, p - 0.3], [7.06, y1, q - 0.3], [6.8, y1, q - 0.3]], { b: B.tanah, w: 0x2b2822, k: 0.6 })
  }
  j.balok([6.62, 54.42, 6.92], [7.7, 55.2, 6.98], 0.2, 0.36, kerb, true)
  // spider lilies along the wall: dark straps, a white star here and there
  for (let y = 38.4; y < 55; y += 0.3) for (const [x, r] of [[9.98, 0.5], [9.62, 0.42]] as const) {
    const X0 = x + (a() - 0.5) * 0.14, Y0 = y + (a() - 0.5) * 0.12, z = saluranZ(Y0) - 0.02
    t.roset(a, X0, Y0, z, { n: 15, l: r * (0.95 + a() * 0.35), lebar: 0.04, tegak: [1.4, 0.45], lengkung: 1.15, w: [0x3a5528, 0x446130, 0x2f4822] })
    if (a() < 0.1) { const h = 0.5 + a() * 0.14; t.rinci.balok([X0, Y0, z], [X0 + 0.03, Y0 - 0.02, z + h], 0.009, 0.009, { b: B.polos, w: 0x6a7f4a }, false); for (let k = 0; k < 14; k++) { const g = k * 2.4, q = 0.05 + a() * 0.045, u = z + h - 0.02 + a() * 0.05; t.rinci.balok([X0 + 0.03, Y0 - 0.02, u], [X0 + 0.03 + Math.cos(g) * q, Y0 - 0.02 + Math.sin(g) * q, u + 0.03 - a() * 0.08], 0.006, 0.003, { b: B.polos, w: 0xeeefe6 }, false) } }
  }
  tuguArah(l, 2.42, 56.35, -Math.PI / 4, [["LABTEK V", "LABTEK VII"], ["LABTEK VI", "ZONA KONSERVASI"]])
  // the white stake beside the young frangipani
  const z = l.z(4.14, 54.38); l.di(0, 0, 0, 0).rinci.silinder(4.14, 54.38, z - 0.1, z + 1.65, 0.017, 0.017, 6, { b: B.polos, w: 0xdedcd3, k: 0.4 })
}

/** Palem waregu: rumpun batang ramping, tiap ujungnya kipas daun bercelah. */
function waregu(l: Lahan, a: () => number, x: number, y: number, r: number, h: number, w: ReadonlyArray<number>) {
  const t = l.di(0, 0, 0, 0), z = l.z(x, y) - 0.05, n = Math.round(9 + r * 9)
  for (let i = 0; i < n; i++) {
    const g = i * 2.39996 + a(), q = r * 0.62 * Math.sqrt(i / n), s = h * (0.5 - 0.16 * (i / n)) * (0.86 + 0.24 * a()), miring = 0.1 + 0.5 * (i / n)
    tulisKartu(t.daun, { c: [x + Math.cos(g) * q, y + Math.sin(g) * q, z + s * 0.96], hadap: [Math.cos(g), Math.sin(g), miring], pusat: [x, y, z + h * 0.25], s, putar: (a() - 0.5) * 0.3, lapis: "kipas", w: w[Math.floor(a() * w.length)]!, dalam: 0.32 * (1 - i / n), lentur: 0.4 }, 1, false, a())
  }
}
/** Sirih-sirihan yang memanjat sebuah kolom dari tanah sampai pelat lantai dua. */
function sirih(l: Lahan, a: () => number, x: number, y: number, z0: number, z1: number, r: number, w: ReadonlyArray<number>) {
  const t = l.di(0, 0, 0, 0), n = Math.round(((z1 - z0) * TAU * r) / 0.052)
  for (let i = 0; i < n; i++) {
    const g = a() * TAU, f = a(), z = z0 + (z1 - z0) * f, q = r + 0.05 + 0.2 * a() * (1 - 0.5 * f), s = 0.13 + 0.12 * a()
    tulisKartu(t.daun, { c: [x + Math.cos(g) * q, y + Math.sin(g) * q, z], hadap: [Math.cos(g) + (a() - 0.5) * 0.5, Math.sin(g) + (a() - 0.5) * 0.5, 0.35 + 0.4 * a()], pusat: [x, y, z - 0.3], s, putar: a() * TAU, lapis: "hati", w: w[Math.floor(a() * w.length)]!, dalam: Math.max(0, 0.45 - (q - r) * 2), lentur: 0.3, pola: 0.24 }, 1, false, a())
  }
}

/** Taman di sisi selatan Labtek V: pagar tanaman di tepi parkir, palem waregu, kolom yang dipanjati sirih, tiang lampu putih (foto Labtek V). */
function selatanLima(ambil: Petak, a: () => number) {
  const di = (x: number, y: number) => { const l = ambil(x, y); return { l, t: l.di(0, 0, 0, 0), z: l.z(x, y) - 0.04 } }
  // a planted hump turns the end of the hedge in towards the building
  const pagar: Array<Xy> = [[-33.9, 50], [-34.4, 49.75], [-35, 49.4], [-35.6, 49.1], [-36.3, 48.8], [-37, 48.5], [-37.7, 48.2], [-38.4, 47.9], [-39.1, 47.6]]
  for (let x = -39.8; x > -66; x -= 0.72) pagar.push([x, 47.1 + (a() - 0.5) * 0.16])
  for (const [x, y] of pagar) { const { t, z } = di(x, y); t.perdu(a, x, y, z, 0.66 + a() * 0.12, 1.7 + a() * 0.34, [0x56702a, 0x637f30, 0x496224, 0x6f8a36], { jenis: "lebar", pucuk: [0x8ba03a, 0x9cae44], s: 0.2 }) }
  for (const [x, y, r, h] of [[-31.8, 51.9, 0.95, 2.45], [-26.9, 53.3, 1.45, 3], [-29.4, 52.6, 1.1, 1.9], [-34.6, 52.6, 0.9, 1.7], [-24.6, 53.9, 0.8, 1.6]] as const) waregu(ambil(x, y), a, x, y, r, h, [0x55662e, 0x61733a, 0x495a28, 0x6c7d3e])
  for (let x = -30.2; x < -20; x += 0.62) { const y = 54.05 + (a() - 0.5) * 0.3, { t, z } = di(x, y); t.perdu(a, x, y, z, 0.36 + a() * 0.14, 0.42 + a() * 0.25, [0x2f3f1f, 0x394a26, 0x283719], { jenis: "lonjong", s: 0.14 }) }
  const k = ambil(-32.7, 55.4); sirih(k, a, -32.7, 55.4, k.z(-32.7, 54.6), 11.3, 0.62, [0x4f6a2a, 0x5d7a31, 0x415a24])
  for (const [x, y] of [[-39.1, 46.7], [-36.2, 47.8], [-37.3, 47.4]] as const) { const { t, z } = di(x, y); t.roset(a, x, y, z, { n: 22, l: 0.5, lebar: 0.075, tegak: [1.25, 0.35], lengkung: 0.8, w: [0xb5a83a, 0xc7bb4c, 0x97983a] }) }
  tiangPutih(ambil(-41, 46.55), -41, 46.55, -Math.PI / 2, 7.9)
}

/** Tiang lampu putih langsing di tepi parkiran. */
function tiangPutih(l: Lahan, x: number, y: number, arah: number, H = 7.6) {
  const t = l.di(x, y, arah), j = t.kulit, putih: Cat = { b: B.polos, w: 0xcfcdc5, k: 0.5, r: 0.8 }
  j.silinder(0, 0, -0.1, 0.35, 0.11, 0.1, 12, { b: B.beton, w: 0x9a968b, k: 0.6 }); j.silinder(0, 0, 0.3, H, 0.055, 0.038, 10, putih, false)
  j.pipa([[0, 0, H - 0.04], [0.3, 0, H + 0.16], [0.95, 0, H + 0.24]], 0.024, 6, putih, false); j.kotak(0.85, -0.11, H + 0.18, 1.42, 0.11, H + 0.28, { b: B.polos, w: 0x8c9092, k: 0.3, r: 0.7, m: 0.2 }, "")
  t.kulit.bidang([[0.93, 0.08, H + 0.176], [1.38, 0.08, H + 0.176], [1.38, -0.08, H + 0.176], [0.93, -0.08, H + 0.176]], { b: B.polos, w: 0xf4f6f2, k: 0.1, r: 0.4, e: 1 })
  const p = j.peta(1.1, 0); l.terang(p[0], p[1], H + 0.1, 11, 0.95, 0xfff1da)
}
/** Kedua parkiran di selatan Labtek VIII dan marka Jalan III di mukanya (ortofoto 2016). */
function parkirDelapan(ambil: Petak, a: () => number) {
  const HP = [0x40582a, 0x4b6431, 0x374d25]
  const pagar = (p: ReadonlyArray<Xy>, w: number, h: number) => pagarHidup(ambil(p[0]![0], p[0]![1]), p, w, h, a, HP)
  pagar([[27, 41.4], [27, 45], [40.4, 45.1]], 0.9, 1)
  pagar([[85.4, 40.6], [85.4, 46]], 0.9, 1); pagar([[105.8, 40.6], [105.8, 44.6]], 0.9, 1); pagar([[87.6, 46.6], [105.4, 46.6]], 0.8, 0.9)
  blokJingga(ambil(27.4, 28), [27.42, 27.2], [27.42, 30.4]); blokJingga(ambil(31.6, 28), [31.62, 24.2], [31.62, 30.2]); blokJingga(ambil(113, 40), [110.9, 40.55], [115.8, 40.65]); blokJingga(ambil(116, 24), [110.8, 24.7], [121.4, 24.7])
  // a low orange wall holds the lawn of the eastern lot, two white benches stand against the building
  { const l = ambil(95, 46), t = l.di(0, 0, 0, 0), z = l.z(95, 46); t.kulit.kotak(86.2, 45.75, z - 0.3, 105.2, 45.95, z + 0.42, { b: B.plester, w: 0xb2703a, k: 0.6 }) }
  for (const [x0, x1] of [[78, 82.7]] as const) for (let x = x0; x + 1.7 <= x1 + 0.1; x += 1.85) { const l = ambil(x, 53.6), t = l.di(x + 0.85, 53.6, 0), w: Cat = { b: B.beton, w: 0xcfccc2, k: 0.55 }; t.kulit.kotak(-0.82, -0.22, 0.38, 0.82, 0.22, 0.46, w, ""); for (const u of [-0.6, 0.6]) t.kulit.kotak(u - 0.07, -0.18, -0.05, u + 0.07, 0.18, 0.38, w) }
  // the drain wall along the pavement with its white rail
  { const l = ambil(97, 25), t = l.di(0, 0, 0, 0), rel: Cat = { b: B.polos, w: 0xd8d7d0, k: 0.45, r: 0.7 }
    for (let x = 85.4; x < 109.6; x += 2.2) { const x1 = Math.min(109.8, x + 2.2), z = l.z(x, 24.9), q = l.z(x1, 24.9); t.kulit.balok([x, 24.9, z + 0.1], [x1, 24.9, q + 0.1], 0.18, 0.4, { b: B.beton, w: 0xa09a8d, k: 0.7 }); t.kulit.silinder(x, 24.9, z + 0.28, z + 1.05, 0.026, 0.026, 8, rel); for (const h of [0.62, 1.02]) t.kulit.pipa([[x, 24.9, z + h], [x1, 24.9, q + h]], 0.022, 6, rel, false) }
    for (let x = 34.8; x < 53; x += 2.2) { const x1 = Math.min(53, x + 2.2); t.kulit.balok([x, 24.9, l.z(x, 24.9) + 0.06], [x1, 24.9, l.z(x1, 24.9) + 0.06], 0.18, 0.34, { b: B.beton, w: 0xa09a8d, k: 0.7 }) } }
  tiangPutih(ambil(39.8, 44.9), 39.8, 45, -Math.PI / 2); tiangPutih(ambil(93.9, 44.9), 93.9, 45, -Math.PI / 2); tiangPutih(ambil(-46.3, 46.6), -46.3, 46.5, -Math.PI / 2); tiangPutih(ambil(-69, 46.4), -69, 46.4, -Math.PI / 2)
  // markings of Jalan III: slanted bays, motorcycle bays, boxes that must stay free
  const l3 = ambil(40, 15), garis = (p: Xy, q: Xy, w = 0.11, c: Cat = catPutih) => l3.garis([p, q], w, c, null, { lapis: "aspal" }), jingga: Cat = { b: B.polos, w: 0xcf9226, k: 0.55, r: 0.9 }
  for (let i = 0; i < 6; i++) garis([24.4 + i * 2.72, 18], [26 + i * 2.72, 14.9]); for (let i = 0; i < 15; i++) garis([10.8 + i * 0.84, 15.7], [10.8 + i * 0.84, 14.1], 0.13)
  for (const [x0, x1] of [[42, 47], [-53.6, -48.7]] as const) { const K: ReadonlyArray<Xy> = [[x0, 16.6], [x1, 16.6], [x1, 14.3], [x0, 14.3]]; K.forEach((p, i) => garis(p, K[(i + 1) % 4]!, 0.13, jingga)); garis(K[0]!, K[2]!, 0.11, jingga); garis(K[1]!, K[3]!, 0.11, jingga) }
  for (let i = 0; i < 5; i++) garis([50.8 + i * 1, 16.5], [51.1 + i * 1, 14.2], 0.13)
  for (const y of [17.1, 16.4, 15.7, 15]) garis([56.6, y], [62.6 + (17.1 - y) * 0.9, y], 0.1); garis([56.6, 17.1], [56.6, 15], 0.1)
  for (let i = 0; i < 11; i++) garis([-44.6 + i * 2.7, 17.4], [-43 + i * 2.7, 14.4]); for (let i = 0; i < 20; i++) garis([-72 + i * 0.86, 15.6], [-72 + i * 0.86, 14.2], 0.13)
}

export function tamanKembar(ambil: Petak) {
  const a = seeded(785), pilih = <T>(d: ReadonlyArray<T>) => d[Math.floor(a() * d.length)]!
  const di = (x: number, y: number) => { const l = ambil(x, y); return { t: l.di(0, 0, 0, 0), z: l.z(x, y) - 0.03, l } }
  const agave = (x: number, y: number, r: number) => { const { t, z } = di(x, y); t.roset(a, x, y, z, { n: 30, l: r, lebar: 0.115, tegak: [1.35, 0.22], lengkung: 0.35, w: [0xb4b98c, 0xc3c59a, 0x9dab78] }) }
  const perdu = (x: number, y: number, r: number, h: number, w: ReadonlyArray<number>, o: Parameters<ReturnType<typeof di>["t"]["perdu"]>[7] = {}) => { const { t, z } = di(x, y); t.perdu(a, x, y, z, r, h, w, o) }
  const helai = (x: number, y: number, l: number, w: ReadonlyArray<number>, batang = 0) => { const { t, z } = di(x, y); t.roset(a, x, y, z, { n: 16, l, lebar: 0.07 + l * 0.05, tegak: [1.45, 0.6], lengkung: 0.9, w, ...(batang ? { batang } : {}) }) }

  // lamp posts at the inner corners of the two decks by the pond, their heads turned to the axis (photos of Labtek VI and VII)
  tiangPutih(ambil(-16.7, 97.6), -16.7, 97.6, -0.3, 8.2); tiangPutih(ambil(11.3, 98.2), 11.3, 98.2, Math.PI + 0.35, 8.2)
  sudutDelapan(ambil(8, 48), seeded(88)); selatanLima(ambil, seeded(55)); parkirDelapan(ambil, seeded(83))
  for (const [x, y, h] of [[-12.5, 70.8, 0], [-13.6, 109.5, 0], [13, 102.4, Math.PI]] as const) hidran(ambil(x, y), x, y, h)

  // ------------------------------------------------ the eastern garden: beds of shrubs either side of the winding path
  const tanam: Array<readonly [number, number, number]> = []
  for (let i = 0; i < 900 && tanam.length < 150; i++) {
    const x = 18.9 + GX + a() * 34.6, y = 85 + GY + a() * 18.2, jauh = jarakSetapak(x, y), gerombol = Math.sin(x * 0.55 + 1.2) * Math.sin(y * 0.62 + 0.4) + 0.45 * Math.sin(x * 1.1 - y * 0.8), r = 0.32 + 0.75 * a() * a() + (jauh > 2.6 ? 0.22 : 0)
    if (jauh < r + 0.68 || gerombol < -0.12 + 0.5 * (a() - 0.5) || tanam.some(([p, q, s]) => Math.hypot(p - x, q - y) < (s + r) * 0.82)) continue
    tanam.push([x, y, r])
    const u = a(), h = r * (1 + a() * 0.7)
    if (u < 0.34) perdu(x, y, r, h, HIJAU)
    else if (u < 0.5) perdu(x, y, r, h * 0.85, KUNING, { jenis: "hati" })
    else if (u < 0.6) perdu(x, y, r, h, TUA, { jenis: "lonjong" })
    else if (u < 0.7) perdu(x, y, r * 0.9, h, UNGU, { jenis: "lebar" })
    else if (u < 0.77) perdu(x, y, r * 0.9, h, [...KUNING, ...MERAH], { jenis: "lonjong", pucuk: MERAH })
    else if (u < 0.83) perdu(x, y, r, h, HIJAU, { bunga: { lapis: a() < 0.5 ? "flamboyan" : "bugenvil", w: [0xffffff], kadar: 0.28 } })
    else if (u < 0.93) for (let k = 0; k < 2 + a() * 3; k++) helai(x + (a() - 0.5) * r * 1.4, y + (a() - 0.5) * r * 1.4, 0.55 + a() * 0.4, pilih([UNGU, HIJAU, KUNING, PUDAR]), a() < 0.4 ? 0.3 + a() * 0.6 : 0)
    else perdu(x, y, r * 0.8, h * 0.7, PUDAR, { jenis: "hati" })
  }
  // low edging plants along the path, a clipped hedge before the lane
  for (const p of SETAPAK) for (let i = 1; i < p.length; i++) { const [x0, y0] = p[i - 1]!, [x1, y1] = p[i]!, L = Math.hypot(x1 - x0, y1 - y0); for (let s = 0.3; s < L; s += 0.62) for (const e of [-1, 1]) if (a() < 0.5) { const x = x0 + ((x1 - x0) * s) / L - ((y1 - y0) / L) * e * 0.86, y = y0 + ((y1 - y0) * s) / L + ((x1 - x0) / L) * e * 0.86; if (jarakSetapak(x, y) > 0.72 && x < 54.4) helai(x, y, 0.26 + a() * 0.12, a() < 0.6 ? PUDAR : HIJAU) } }
  for (let y = 83.4; y < 102.8; y += 0.62) if (Math.abs(y - 93.95) > 0.8) perdu(55.4 + (a() - 0.5) * 0.1, y, 0.48, 1.05 + a() * 0.12, TUA, { s: 0.15 })
  for (let y = 84.2; y < 102.4; y += 2.3) if (a() < 0.7 && Math.abs(y - 93.95) > 1.1) perdu(57.1 + (a() - 0.5) * 0.7, y, 0.4 + a() * 0.3, 0.7 + a() * 0.4, pilih([HIJAU, KUNING, UNGU]))

  // ------------------------------------------------ the western lawn: pale agaves in a row, a few round bushes, a thicket under the old tree
  for (const [x, y, r] of [[-104.6, 91.7, 1.35], [-78.2, 92.2, 1.1], [-63.6, 92.5, 1.3], [-47.1, 91.8, 1.25], [-33.3, 91.5, 1.2], [-124.4, 95.4, 1.1]] as const) agave(x, y, r)
  for (const [x, y, r, h, w] of [[-52.1, 88.3, 1.4, 1.5, TUA], [-36.1, 87.1, 1.15, 1.2, HIJAU], [-42.6, 90.4, 0.7, 0.9, PUDAR], [-42, 87.8, 0.6, 0.7, HIJAU], [-110.5, 98.2, 0.9, 1.1, HIJAU]] as const) perdu(x, y, r, h, w, { jenis: "lonjong" })
  for (const [x, y, r, h] of [[-105.6, 82.8, 1.7, 2], [-103.4, 84.2, 1.5, 1.8], [-101.4, 82.8, 1.6, 1.9], [-99, 83.2, 1.4, 1.5], [-96.8, 82.6, 1.3, 1.4]] as const) perdu(x, y, r, h, pilih([HIJAU, KUNING]), { jenis: "lebar" })
  // south of Labtek V: agaves on the lawn between the hedge and the building
  for (const [x, y, r] of [[-41.8, 50.6, 1.2], [-52.8, 50.4, 1.1], [-89.5, 49.9, 0.9], [-108.6, 49.6, 0.9]] as const) agave(x, y, r)
}
