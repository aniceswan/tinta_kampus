/**
 * Kampus Seni Rupa dan Desain: gedung beratap logam, tiga gedung berlimas di sekeliling halaman berlantai terakota, gedung
 * seperempat lingkaran yang atapnya teras, dan serambi Galeri Soemardja.
 *
 * Denah dan tinggi atapnya dari ortofoto 2016/17 dan foto drone peta resmi (kameranya dipecahkan), keadaan halaman dalamnya dari
 * citra 2024. Muka yang tak tampak dari atas, yaitu hampir semua dinding selain sisi halaman dalam, karangan yang mengikuti
 * bagian yang terlihat: plester krem, kusen hitam, kaki batu kali. Tinggi mutlak di atas DATUM.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { tulis } from "../huruf.ts"
import type { V3 } from "../jaring.ts"
import { lereng, sirap } from "./gunungan.ts"
import { naunganCincin, persegi } from "./naungan-cincin.ts"
import { atapTanduk, emper, hadap } from "./tanduk.ts"
import { B, type Cat, type Kaca, type Lubang, type Tukang } from "./tukang.ts"
import { bercak } from "./unsur.ts"

const PI = Math.PI
const krem: Cat = { b: B.plester, w: 0xe2dbc8, k: 0.45 }, putih: Cat = { b: B.plester, w: 0xe9e7e0, k: 0.42 }, atapPutih: Cat = { b: B.dak, w: 0xe6e8e9, k: 0.35 }, langit: Cat = { b: B.plester, w: 0xd3cabd, k: 0.35 }, batu: Cat = { b: B.batukali, w: 0x79736a, k: 0.5 }
const merah: Cat = { b: B.plester, w: 0x80504f, k: 0.5 }, kusen: Cat = { b: B.polos, w: 0x232426, k: 0.1, r: 0.7, m: 0.2 }, hijauKusen: Cat = { b: B.polos, w: 0x55665c, k: 0.2, r: 0.7 }, gelap: Cat = { b: B.polos, w: 0x141312, r: 1.4 }, beton: Cat = { b: B.beton, w: 0xb3aa98, k: 0.6 }
const lis: Cat = { b: B.polos, w: 0x4b4341, k: 0.35, r: 1.1 }, bubung: Cat = { b: B.polos, w: 0x3b3634, k: 0.3, r: 1 }, juraiPutih: Cat = { b: B.polos, w: 0xd3d5d3, k: 0.45, r: 0.8 }, pipaPutih: Cat = { b: B.polos, w: 0xe1e0da, k: 0.25, r: 0.6 }, pipa: Cat = { b: B.polos, w: 0xd6d1c2, k: 0.4, r: 0.8 }
const logam: Cat = { b: B.seng, w: 0xaab6c2, k: 0.5, r: 0.8, m: 0.1 }, sirapTua = sirap(0x716c6a, 0.45), lantaiAbu: Cat = { b: B.keramik, w: 0x9a9184, k: 0.45 }, pintu: Cat = { b: B.papan, w: 0x4a3830, k: 0.2 }
const kaca: Kaca = { w: 0x8d9896, tirai: 0.45, nyala: 0.35, lantai: 3.45 }

interface Limas {
  readonly c: Xy
  readonly putar: number
  /** Setengah panjang dan setengah lebar tepi atapnya, tingginya. */
  readonly U: number
  readonly V: number
  readonly ze: number
  /** Ujung bubungan dan tingginya; kaki lubang angin; patahan lereng. */
  readonly R: readonly [number, number]
  readonly zr: number
  readonly K: readonly [number, number]
  readonly zk: number
  readonly P: readonly [number, number]
  readonly zp: number
  readonly atap: Cat
}
/** Tegakkan bingkai gedungnya (tinggi mutlak), gambar atap limas bertanduknya, lalu isi. */
function limas(t: Tukang, g: Limas, isi: () => void) {
  t.di(g.c[0], g.c[1], g.putar, -t.alas)
  atapTanduk(t, {
    tanduk: [g.R[0], g.R[1], g.zr, 0.55], kaki: [g.K[0], g.K[1], g.zk], ekor: [0.9, (g.zp + g.zk) / 2], patah: [-g.P[0], g.P[0], -g.P[1], g.P[1], g.zp],
    tepi: [-g.U + 0.75, g.U - 0.75, -g.V + 0.75, g.V - 0.75, g.ze + 0.5], susun: [-g.U, g.U, -g.V, g.V, g.ze], atap: g.atap, jurai: juraiPutih, lebarJurai: 0.62, bubung, lis, langit, masuk: 1.5, plafon: { b: B.papan, w: 0x5a5148, k: 0.3 }
  })
  isi()
}

interface Muka {
  /** Tinggi lantai-lantainya dan batas atas dindingnya; kaki batu sampai `kaki`, menerus ke bawah sampai `dasar`. */
  readonly lantai: ReadonlyArray<number>
  readonly atas: number
  readonly dasar: number
  readonly kaki?: number
  readonly modul?: number
  readonly dinding?: Cat
  readonly pintu?: ReadonlyArray<number>
  readonly peneduh?: boolean
}
/** Satu muka dinding di bingkai sisi: jendela berkusen hitam di antara tiang-tiang yang menonjol, ambang peneduh beton di atasnya. */
function muka(t: Tukang, L: number, g: Muka) {
  const n = Math.max(1, Math.round((L - 0.8) / (g.modul ?? 3.5))), m = (L - 0.8) / n, d = g.dinding ?? krem
  g.lantai.forEach((z, k) => {
    const z1 = g.lantai[k + 1] ?? g.atas, l: Array<Lubang> = []
    for (let i = 0; i < n; i++) {
      const c = 0.4 + (i + 0.5) * m, w = Math.min(1.25, m * 0.36)
      if (k === 0 && g.pintu?.includes(i)) l.push({ a: c - 0.95, b: c + 0.95, z0: z, z1: z + 2.5, d: 0.25, pintu, kusen: { cat: kusen, kolom: 2, baris: [0.82] } })
      else l.push({ a: c - w, b: c + w, z0: z + 0.95, z1: Math.min(z1 - 0.45, z + 2.6), d: 0.2, kaca, kusen: { cat: kusen, kolom: 3, baris: [0.68] }, lt: z, ambang: putih })
    }
    t.dinding(0, L, k ? z : g.dasar, z1, d, l)
    if (k) t.kulit.kotak(0, -0.05, z - 0.3, L, 0, z, putih, "n")
    if (g.peneduh !== false) for (let i = 0; i < n; i++) if (z + 2.7 < z1 - 0.1 && !(k === 0 && g.pintu?.includes(i))) { const c = 0.4 + (i + 0.5) * m; t.kulit.kotak(c - m / 2 + 0.2, -0.55, z + 2.68, c + m / 2 - 0.2, 0, z + 2.78, putih, "n") }
  })
  for (let i = 0; i <= n; i++) { const x = 0.4 + i * m; t.kulit.kotak(x - 0.17, -0.18, g.dasar, x + 0.17, 0, g.atas, d, "nk") }
  if (g.kaki !== undefined) t.kulit.kotak(-0.05, -0.08, g.dasar, L + 0.05, 0, g.kaki, batu, "nk")
  for (const x of [0.12, L - 0.12]) t.talang(x, g.dasar + 0.3, g.atas - 0.1, -0.1, pipa)
}
/** Rok atap keliling persegi U×V dari dinding (setinggi z1) ke tepinya (z0). */
function rok(t: Tukang, U: number, V: number, z1: number, a: number, b: number, z0: number, cat: Cat) {
  emper(t, [[-U, -V], [U, -V], [U, V], [-U, V], [-U, -V]], [[-U - a, -V - b], [U + a, -V - b], [U + a, V + b], [-U - a, V + b], [-U - a, -V - b]], z1, z0, { atap: cat, jurai: juraiPutih, lis, langit, lebarJurai: 0.3, kasau: 1.2 })
}
const kotakRing = (U: number, V: number): Array<Xy> => [[-U, -V], [U, -V], [U, V], [-U, V]]
/** Pita jendela di bawah tepi atap atas. */
const klerestori = (t: Tukang, U: number, V: number, z0: number, z1: number) => t.tiapSisi(kotakRing(U, V), (L) => {
  const n = Math.round(L / 1.75), m = L / n; t.dinding(0, L, z0, z1, krem, Array.from({ length: n }, (_, i): Lubang => ({ a: i * m + 0.18, b: (i + 1) * m - 0.18, z0: z0 + 0.45, z1: z1 - 0.75, d: 0.12, kaca, kusen: { cat: kusen, kolom: 2 }, lt: z0 - 1.6 })))
})

/** Gedung beratap logam di selatan pelataran SAPPK: tiga lantai di bawah rok atap, satu lagi di antara kedua susun atapnya. */
export function gedungLogam(t: Tukang) {
  t.di(0, 0, 0, -t.alas)
  t.naungi(naunganCincin(113.08, -78.78, 0.0292, t.alas, [{ ring: persegi(-24.3, 24.3, -10, 10), z: 14.3, naik: 0.6 }, { ring: persegi(-24, 24, -9.65, 9.65), z: 18.8, naik: 0.2 }]))
  limas(t, { c: [113.08, -78.78], putar: 0.0292, U: 24, V: 9.65, ze: 18.75, R: [-17.9, 17.8], zr: 25.1, K: [-16.05, 16.15], zk: 22.9, P: [18.1, 3.65], zp: 20.3, atap: logam }, () => {
    rok(t, 22.3, 7.95, 15.9, 2.1, 2.05, 14.3, logam); klerestori(t, 22.3, 7.95, 15.8, 19.3)
    t.tiapSisi(kotakRing(22.3, 7.95), (L, i) => muka(t, L, { lantai: [3.75, 7.2, 10.65], atas: 14.9, dasar: 0.8, kaki: i === 2 ? 4.3 : 3.7, pintu: i === 2 ? [3, 8] : i === 0 ? [5] : [] }))
    // the way in from the court: a slab on two stone posts, the name on the band above
    t.dalam(0, 7.95, PI, 0, () => {
      for (const c of [-22.3 + 0.4 + 3.5 * 3.625, -22.3 + 0.4 + 8.5 * 3.625]) { t.kulit.kotak(c - 1.9, -2.3, 6.55, c + 1.9, 0, 6.75, putih, "n"); for (const x of [c - 1.6, c + 1.6]) { t.kolomBatu(x, -2, 3.3, 5.2, 0.3, 0.27, 0x77726a, 1.7); t.kulit.kotak(x - 0.13, -2.13, 5.2, x + 0.13, -1.87, 6.55, putih, "ak") } t.kulit.kotak(c - 1.7, -2.4, 3.4, c + 1.7, 0, 3.74, lantaiAbu, "nk") }
      tulis(t.kulit, "SENI RUPA DAN DESAIN", 0, 10.2, 0.42, { b: B.polos, w: 0x4a4038, k: 0.2 }, { font: "serif", rata: "tengah", tebal: 0.05, y: -0.06, renggang: 0.06 })
      const a = seeded(71); for (let i = 0; i < 5; i++) t.ac(-17 + i * 7.6 + a(), i % 2 ? 11.1 : 7.7, -0.05, true)
    })
  })
  t.naungi(null)
}

/** Balkon berpagar tembok putih di sepanjang sisi: x0…x1, menjorok `w` dari dinding, dengan tiang-tiang di tepinya. */
function serambi(t: Tukang, x0: number, x1: number, w: number, z: number, tiang: number, bawah: number) {
  t.kulit.kotak(x0, -w, z - 0.35, x1, 0, z, lantaiAbu, "nk"); t.kulit.kotak(x0, -w + 0.01, z - 0.36, x1, 0, z - 0.35, langit, "a"); t.kulit.kotak(x0, -w - 0.02, z - 0.42, x1, -w + 0.12, z + 0.88, putih, ""); t.kulit.kotak(x0, -w - 0.06, z + 0.84, x1, -w + 0.16, z + 0.92, putih, "")
  for (let x = x0 + 0.2; x < x1; x += tiang) t.kulit.kotak(x - 0.16, -w - 0.03, bawah, x + 0.16, -w + 0.27, z - 0.35, putih, "ak")
}

/** Ketiga gedung berlimas, penghubung beratap putih, halaman dalam berlantai terakota, dan gedung seperempat lingkaran. */
export function kampusSeni(t: Tukang) {
  gedungBarat(t); gedungTengah(t); gedungTimur(t); penghubung(t); halamanDalam(t); seperempat(t)
  t.di(0, 0); t.naungi(null)
}

function gedungBarat(t: Tukang) {
  const c: Xy = [109.9, -100.55], h = 0.029
  t.naungi(naunganCincin(c[0], c[1], h, t.alas, [{ ring: persegi(-14, 14.2, -10.6, 9.9), z: 11.4, naik: 0.6 }, { ring: persegi(-13.3, 13.3, -9.85, 9.85), z: 14.7, naik: 0.2 }]))
  limas(t, { c, putar: h, U: 13.3, V: 9.85, ze: 14.65, R: [-6.9, 6.9], zr: 21.6, K: [-5.4, 5.55], zk: 19.5, P: [7.12, 3.55], zp: 17.7, atap: sirapTua }, () => {
    rok(t, 11.9, 8.45, 12.95, 2.3, 1.45, 11.4, sirapTua); klerestori(t, 11.9, 8.45, 12.85, 15.2)
    t.tiapSisi(kotakRing(11.9, 8.45), (L, i) => {
      if (i !== 1) { muka(t, L, { lantai: [1.75, 5.2, 8.65], atas: 12.2, dasar: 0.4, kaki: 1.7, pintu: i === 3 ? [2] : [] }); return }
      // the side to the courtyard: two galleries before dark red walls, their white parapets running from end to end
      const n = 4, m = (L - 0.6) / n
      for (const [k, z] of [1.75, 5.2, 8.65].entries()) {
        t.dinding(0, L, z, k === 2 ? 12.2 : z + 3.45, merah, Array.from({ length: n }, (_, q): ReadonlyArray<Lubang> => { const x = 0.3 + q * m; return [{ a: x + 0.35, b: x + 1.35, z0: z, z1: z + 2.35, d: 0.15, pintu, kusen: { cat: hijauKusen, baris: [0.8] } }, { a: x + 1.7, b: x + m - 0.4, z0: z + 0.9, z1: z + 2.35, d: 0.15, kaca, kusen: { cat: hijauKusen, kolom: 3, baris: [0.66] }, lt: z }] }).flat())
      }
      t.kulit.kotak(0, -3.7, 1.5, L, 0, 1.75, lantaiAbu, "nk")
      serambi(t, 0, L, 3.65, 5.2, m, 1.2); serambi(t, 0, L, 1.95, 8.65, m, 5.2)
      for (let q = 0; q <= n; q++) t.kulit.kotak(0.3 + q * m - 0.15, -1.95, 9.5, 0.3 + q * m + 0.15, -1.68, 12, putih, "ak")
      const a = seeded(72); for (let q = 0; q < 7; q++) { const x = 1 + a() * (L - 2); t.kulit.silinder(x, -3.3, 5.2, 5.55, 0.16, 0.2, 12, { b: B.polos, w: [0xb0563c, 0xd8d4c8, 0x4d4a46][q % 3]!, k: 0.3 }); t.perdu(a, x, -3.3, 5.5, 0.3, 0.5 + a() * 0.4, [0x4c7332, 0x5c863c, 0x3c5e2a], { jenis: "lebar" }) }
      for (const x of [2.6, 11.4]) t.rinci.kotak(x, -3.4, 5.2, x + 1.3, -2.8, 5.95, { b: B.kayu, w: 0x7a4e34, k: 0.3 }, "k")
    })
  })
  // the stair head between this roof and the next: white cheeks, a corrugated milky lid in a rusty frame
  t.di(117.45, -111.25, h, -t.alas); const susu: Cat = { b: B.spandek, w: 0xcfcab4, k: 0.5, r: 0.8 }, karat: Cat = { b: B.polos, w: 0x9a5a34, k: 0.5, r: 1 }
  t.tembok([[-3.9, -2.05], [3.9, -2.05], [3.9, 2.05], [-3.9, 2.05]], 9.5, 13.85, putih); t.kulit.kotak(-4, -2.15, 13.85, 4, 2.15, 13.95, susu, "k"); for (const y of [-2.12, 2.12]) t.kulit.kotak(-4.05, y - 0.06, 13.8, 4.05, y + 0.06, 14.02, karat, ""); for (const x of [-4, 4]) t.kulit.kotak(x - 0.06, -2.15, 13.8, x + 0.06, 2.15, 14.02, karat, "")
  // low roofs west and south-west of the hall, and the curved garden wall
  t.di(0, 0, 0, -t.alas)
  for (const [x0, y0, x1, y1, z] of [[91.7, -94, 96.4, -89.3, 5.4], [101, -118.7, 109.3, -114, 5.3], [108.9, -122.9, 111.4, -117.3, 5]] as const) { t.kulit.kotak(x0, y0, z - 0.25, x1, y1, z, atapPutih, "k"); t.kulit.kotak(x0 + 0.1, y0 + 0.1, z - 0.3, x1 - 0.1, y1 - 0.1, z - 0.24, langit, "a"); t.tembok([[x0 + 0.35, y0 + 0.35], [x1 - 0.35, y0 + 0.35], [x1 - 0.35, y1 - 0.35], [x0 + 0.35, y1 - 0.35]], 0.6, z - 0.28, krem) }
  const w: Array<Xy> = Array.from({ length: 9 }, (_, i) => { const g = 1.15 - (2.35 * i) / 8; return [93.6 + Math.cos(g) * 2.8, -100.85 + Math.sin(g) * 2.75] }); for (let i = 0; i + 1 < w.length; i++) t.kulit.balok([w[i]![0], w[i]![1], 2.3], [w[i + 1]![0], w[i + 1]![1], 2.3], 0.18, 1.8, putih, true)
}

function gedungTengah(t: Tukang) {
  const c: Xy = [124.9, -121.8], h = 0.03
  t.naungi(naunganCincin(c[0], c[1], h, t.alas, [{ ring: persegi(-14.1, 14.1, -10.4, 10.4), z: 10.05, naik: 0.25 }]))
  limas(t, { c, putar: h, U: 14.1, V: 10.4, ze: 10.05, R: [-6.9, 6.7], zr: 18.6, K: [-5.5, 5.6], zk: 16.9, P: [7.4, 3.75], zp: 15.3, atap: sirapTua }, () => {
    t.tiapSisi(kotakRing(12.2, 8.5), (L, i) => {
      if (i !== 0) { muka(t, L, { lantai: [1.75, 5.2], atas: 10.6, dasar: 0.4, kaki: 1.7, pintu: i === 2 ? [2, 5] : [], dinding: i === 2 ? putih : krem }); return }
      // to the sculpture court: the gallery's tall white wall, a row of high lights, glass doors under the porch
      t.dinding(0, L, 0.4, 5.2, putih, [{ a: 17.7, b: 21.9, z0: 1.75, z1: 4.4, d: 0.3, kaca: { ...kaca, tirai: 0.05, nyala: 0.8 }, kusen: { cat: kusen, kolom: 4, baris: [0.8] }, lt: 1.75 }, ...[1.2, 4.6, 8, 11.4].map((x): Lubang => ({ a: x, b: x + 2.4, z0: 3.9, z1: 4.7, d: 0.2, kaca, kusen: { cat: kusen, kolom: 3 }, lt: 1.75 }))])
      t.dinding(0, L, 5.2, 10.6, krem, Array.from({ length: 7 }, (_, q): Lubang => ({ a: 0.75 + q * 3.42, b: 3.15 + q * 3.42, z0: 6.15, z1: 7.8, d: 0.2, kaca, kusen: { cat: kusen, kolom: 3, baris: [0.68] }, lt: 5.2, ambang: putih })))
      t.kulit.kotak(0, -0.6, 4.95, L, 0, 5.2, putih, "n"); for (let q = 0; q <= 7; q++) t.kulit.kotak(0.23 + q * 3.42, -0.18, 5.2, 0.55 + q * 3.42, 0, 10.5, krem, "nk"); t.kulit.kotak(-0.05, -0.08, 0.4, L + 0.05, 0, 1.6, batu, "nk")
    })
  })
}

function gedungTimur(t: Tukang) {
  const c: Xy = [153.45, -106.5], h = 0.02
  t.naungi(naunganCincin(c[0], c[1], h, t.alas, [{ ring: persegi(-12.85, 12.85, -9.5, 9.5), z: 11.05, naik: 0.25 }]))
  limas(t, { c, putar: h, U: 12.85, V: 9.5, ze: 11.05, R: [-7.2, 7.1], zr: 19, K: [-5.6, 5.6], zk: 17.3, P: [7.13, 3.5], zp: 15.85, atap: sirapTua }, () => {
    t.tiapSisi(kotakRing(11, 7.7), (L, i) => {
      t.dinding(0, L, -2, 1.75, i === 1 || i === 2 ? krem : batu, i === 1 || i === 2 ? Array.from({ length: Math.round(L / 3.6) }, (_, q): Lubang => ({ a: 0.7 + q * 3.55, b: 2.9 + q * 3.55, z0: -0.1, z1: 1.2, d: 0.2, kaca, kusen: { cat: kusen, kolom: 3 }, lt: -1 })) : [])
      muka(t, L, { lantai: [1.75, 5.2, 8.65], atas: 11.6, dasar: 1.75, peneduh: i !== 3 })
    })
  })
}

function penghubung(t: Tukang) {
  t.di(0, 0, 0, -t.alas); t.naungi(null)
  const datar = (ring: ReadonlyArray<Xy>, z: number, tebal = 0.32, cat: Cat = atapPutih) => t.pelat(ring, z - tebal, z, cat, putih, langit)
  // the white roof between the halls: closed below, an open floor with white posts under its eastern end
  datar([[121.8, -93.1], [133.8, -93.1], [133.8, -98.9], [143.4, -98.9], [143.4, -88.3], [121.8, -88.3]], 10.7)
  t.tiapSisi([[122.6, -92.6], [134.4, -92.6], [134.4, -98.4], [142.6, -98.4], [142.6, -88.9], [122.6, -88.9]], (L, i) => {
    const timur = i === 3
    muka(t, L, { lantai: [1.75, 5.2], atas: timur ? 7.1 : 10.38, dasar: -0.5, kaki: 1.7, modul: 3.2, pintu: i === 0 ? [1] : [], peneduh: false, dinding: putih })
    if (timur) { t.dinding(0, L, 7.1, 10.38, gelap, [], 2.4); t.kulit.kotak(0, -0.1, 6.95, L, 2.4, 7.1, lantaiAbu, ""); for (let q = 0; q <= 3; q++) t.kulit.kotak(0.1 + (q * (L - 0.4)) / 3, -0.05, 7.1, 0.35 + (q * (L - 0.4)) / 3, 0.2, 10.38, putih, "ak"); t.terali([0, 0, 7.1], [L, 0, 7.1], 0.95, pipaPutih, 3, 1.5, 0.025) }
  })
  // stained concrete deck between the courtyard and the eastern hall
  t.pelat([[133.7, -111.6], [140.4, -111.6], [140.4, -99], [133.7, -99]], 9.85, 10.25, beton, putih, langit); t.kulit.kotak(133.6, -111.7, 10.1, 133.85, -98.9, 10.62, putih, ""); t.kulit.kotak(133.6, -111.75, 10.1, 140.4, -111.55, 10.5, putih, "")
  for (const [x, y, rx, ry, w] of [[136.4, -102.6, 2.2, 2.6, 0x8a7f66], [138.2, -107.4, 1.9, 2.8, 0x7d745f], [135.4, -108.8, 1.3, 1.9, 0x968a6d]] as const) bercak(t.kulit, (X, Y): V3 => [X, Y, 10.262], x, y, rx, ry, w, 0xb3aa98, B.beton, 0.6, x)
  t.tiapSisi([[134, -111.2], [140.1, -111.2], [140.1, -99], [134, -99]], (L, i) => { if (i === 3) muka(t, L, { lantai: [1.75, 5.2], atas: 9.85, dasar: 0.4, modul: 3, pintu: [1], dinding: putih, peneduh: false }); else if (i === 0) muka(t, L, { lantai: [1.75, 5.2], atas: 9.85, dasar: 0.4, modul: 3, dinding: krem, peneduh: false }) })
  // white strip between the southern hall and the terrace building
  datar([[138.5, -129.7], [142.5, -129.7], [142.5, -114.2], [138.5, -114.2]], 10.2); t.tiapSisi([[138.6, -129.3], [142.5, -129.3], [142.5, -114.4], [138.6, -114.4]], (L, i) => { if (i === 0 || i === 2) muka(t, L, { lantai: [1.75, 5.2], atas: 9.9, dasar: 0.4, modul: 3, pintu: i === 0 ? [0] : [], dinding: putih, peneduh: false }) })
  // narrow roofs over the gap below the metal eaves: milky sheets, then white ones with the air handling plant on them
  for (let x = 96.4; x < 111.6; x += 2.6) t.kulit.kotak(x, -90.6, 13.3, Math.min(x + 2.5, 112), -88.6, 13.36, { b: B.spandek, w: 0xb9beb9, k: 0.5, r: 0.7 }, "")
  t.kulit.kotak(112.4, -91, 12.5, 121.7, -88.4, 12.75, atapPutih, ""); t.tembok([[112.6, -90.8], [121.5, -90.8], [121.5, -88.6], [112.6, -88.6]], 0.6, 12.5, krem)
  for (const [x0, y0, x1, y1, h] of [[113, -90.7, 115.2, -88.7, 1.1], [116, -90.8, 119.4, -88.6, 1.5]] as const) { t.kulit.kotak(x0, y0, 12.75, x1, y1, 12.75 + h, putih, "k"); t.kulit.silinder((x0 + x1) / 2, (y0 + y1) / 2, 12.75 + h, 12.95 + h, 0.42, 0.42, 16, gelap) }
}

function halamanDalam(t: Tukang) {
  t.di(0, 0, 0, -t.alas); const a = seeded(73), Z = 1.62, terakota: Cat = { b: B.keramik, w: 0xb1603f, k: 0.4 }
  t.kulit.poligon([[125.4, -111], [133.9, -111], [133.9, -93], [123.8, -93]], Z - 0.02, { b: B.trotoar, w: 0x9c958a, k: 0.5 })
  // the terracotta floor with one bowed side, edged by a white bench wall
  const n = 16, tepi: Array<Xy> = Array.from({ length: n + 1 }, (_, i) => { const v = -1 + (2 * i) / n; return [126.6 - 1.25 * (1 - v * v), -102.9 + v * 6.1] }), ring: Array<Xy> = [[130.6, -109], [130.6, -96.8], ...[...tepi].reverse()]
  t.kulit.poligon(ring, Z + 0.06, terakota); for (let i = 0; i < n; i++) { const p = tepi[i]!, q = tepi[i + 1]!; t.kulit.balok([p[0], p[1], Z + 0.2], [q[0], q[1], Z + 0.2], 0.34, 0.44, putih, true) }
  t.kulit.balok([130.6, -109, Z + 0.03], [130.6, -96.8, Z + 0.03], 0.12, 0.08, putih, true)
  // northern gallery on two levels, the covered walk along the eastern side with its rows of slots
  t.dalam(133.8, -92.95, PI, 0, () => { serambi(t, 0, 10, 3.35, 5.2, 3.2, 1.2); serambi(t, 0, 10, 3.35, 8.65, 3.2, 5.2); t.dinding(0, 10, 5.2, 10.4, merah, [{ a: 1, b: 2, z0: 5.2, z1: 7.5, d: 0.1, pintu }, { a: 3, b: 6, z0: 6.1, z1: 7.6, d: 0.1, kaca, kusen: { cat: hijauKusen, kolom: 3 }, lt: 5.2 }]) })
  t.pelat([[130.75, -111.1], [133.95, -111.1], [133.95, -96.3], [130.75, -96.3]], 4.85, 5.2, beton, putih, langit); for (const y of [-110.8, -107.2, -103.6, -100]) t.kulit.kotak(130.85, y - 0.16, 1.2, 131.17, y + 0.16, 4.85, putih, "ak")
  for (const y of [-109.4, -102.2]) for (let k = 0; k < 4; k++) t.kulit.kotak(131.5 + k * 0.5, y - 0.6, 5.2, 131.7 + k * 0.5, y + 0.6, 5.212, gelap, "k")
  // plants at both ends, tables where the students sit
  for (const [x, y, r, h] of [[126.8, -110.2, 0.8, 1.6], [128.4, -110.3, 1, 2.2], [130, -110.1, 0.8, 1.7], [125.6, -110.4, 0.6, 1.1], [131, -95.4, 0.9, 1.9], [132.6, -95, 1, 2.4], [129.4, -95.7, 0.7, 1.3]] as const) t.perdu(a, x, y, Z - 0.05, r, h, a() < 0.5 ? [0x3f6a2a, 0x4e7d34, 0x335723] : [0x5c8a34, 0x6d9b40, 0x4c742b], { jenis: a() < 0.5 ? "lebar" : "lonjong" })
  for (const [x, y] of [[128.6, -99.4], [128.9, -103.2], [128.3, -106.6]] as const) { t.kulit.silinder(x, y, Z, Z + 0.72, 0.09, 0.09, 10, kusen); t.kulit.silinder(x, y, Z + 0.72, Z + 0.77, 0.55, 0.55, 24, { b: B.kayu, w: 0x8d6a4a, k: 0.25 }); for (let q = 0; q < 4; q++) { const g = 0.4 + (q * PI) / 2; t.kulit.silinder(x + Math.cos(g) * 0.95, y + Math.sin(g) * 0.95, Z, Z + 0.45, 0.17, 0.17, 12, { b: B.polos, w: 0xd8d2c4, k: 0.35 }) } }
}

/** Gedung seperempat lingkaran: tiga lantai berpita jendela di sisi jalan, atapnya teras beton bertembok putih. */
function seperempat(t: Tukang) {
  t.di(0, 0, 0, -t.alas); const C: Xy = [142.7, -122], R = 23.8, N = 18, Z = 10, a = seeded(74), P = (i: number, r = R): Xy => { const g = -PI / 2 + ((PI / 2) * i) / N; return [C[0] + Math.cos(g) * r, C[1] + Math.sin(g) * r] }
  const busur = Array.from({ length: N + 1 }, (_, i) => P(i)), ring: Array<Xy> = [[142.65, -129.4], ...busur, [166.2, -120.3], [163, -120.3], [163, -115.9], [142.65, -115.9]]
  t.pelat(ring, Z - 0.4, Z, { b: B.dak, w: 0x958d80, k: 0.55 }, putih, null); t.panggung(ring, Z, 0x958d80)
  for (const [x, y, rx, ry, w] of [[150, -134, 4.5, 4, 0x7b7468], [146.4, -139.5, 2.6, 4, 0x837b6e], [157, -127, 5, 3.2, 0x7e7a72], [147.4, -124.4, 3.6, 2.4, 0xbcb3a2], [149.6, -127.4, 2.6, 1.7, 0xb3aa99], [153.6, -121, 4, 2.2, 0x716b60], [160.8, -132, 2.6, 2.2, 0x76777a], [145, -118.6, 2, 2, 0x6e685c]] as const) bercak(t.kulit, (X, Y): V3 => [X, Y, Z + 0.012], x, y, rx, ry, w, 0x958d80, B.dak, 0.6, x + y)
  // expansion joints of the deck
  for (const [p, q] of [[[142.9, -122.3], [163, -122.3]], [[143.4, -123], [158.6, -138.6]], [[143.2, -122.6], [150.4, -143.6]], [[143.6, -122.6], [164.6, -129.4]]] as const) t.kulit.balok([p[0]!, p[1]!, Z + 0.012], [q[0]!, q[1]!, Z + 0.012], 0.06, 0.012, { b: B.polos, w: 0x6c665a, k: 0.4, r: 1 }, false)
  // the road side: stone foot, two white bands with ribbon windows between round posts
  t.naungi(naunganCincin(C[0], C[1], 0, t.alas, [{ ring: persegi(-0.2, R + 0.2, -R - 0.2, 0), z: 9.6, naik: 0 }]))
  for (let i = 0; i < N; i++) {
    t.sisi(busur[i]!, busur[i + 1]!, -t.alas); const L = Math.hypot(busur[i + 1]![0] - busur[i]![0], busur[i + 1]![1] - busur[i]![1]), pita = (z0: number, z1: number, y: number) => t.kulit.kotak(-0.02, -y, z0, L + 0.02, 0, z1, putih, "n")
    t.dinding(0, L, -2.4, 2.6, i % 6 === 4 ? krem : batu, i % 6 === 4 ? [{ a: 0.35, b: L - 0.35, z0: -0.5, z1: 1.8, d: 0.25, pintu, kusen: { cat: kusen, kolom: 2 } }] : i % 2 ? [{ a: 0.5, b: L - 0.5, z0: 1.2, z1: 2.1, d: 0.2, kaca, kusen: { cat: kusen, kolom: 2 }, lt: -0.5 }] : [])
    for (const z of [3, 6.5]) t.dinding(0, L, z - 0.4, z + 3.1, krem, [{ a: 0.03, b: L - 0.03, z0: z + 0.95, z1: z + 2.75, d: 0.35, kaca, kusen: { cat: kusen, kolom: 2, baris: [0.7] }, lt: z, tepi: putih }])
    pita(2.5, 3.85, 0.28); pita(6, 7.35, 0.28); pita(9.5, 10.75, 0.12)
    if (i % 3 === 0) t.kulit.silinder(0, 0.1, -2.4, 9.6, 0.24, 0.24, 14, putih, false)
    if (i % 2) t.talang(0.1, -1, 9.4, -0.3, pipa)
  }
  t.di(0, 0, 0, -t.alas)
  // straight sides
  t.tiapSisi([[142.65, -115.9], [142.65, -129.4], [142.65, -145.8]], (L, i) => { if (i !== 1) return; muka(t, L, { lantai: [1.75, 5.2], atas: 9.6, dasar: 0.2, kaki: 1.7, pintu: [1], peneduh: false }) })
  t.tiapSisi([[166.5, -122], [166.2, -120.3], [163, -120.3], [163, -115.9]], (L, i) => { if (i < 3) t.dinding(0, L, -2.4, Z, i === 1 ? krem : putih, i === 2 ? [...[3, 6.5].flatMap((z) => [0.5, 2.5].map((x): Lubang => ({ a: x, b: x + 1.4, z0: z + 0.95, z1: z + 2.6, d: 0.2, kaca, kusen: { cat: kusen, kolom: 2, baris: [0.7] }, lt: z, ambang: putih }))), { a: 1.2, b: 3.2, z0: -0.45, z1: 2.05, d: 0.2, pintu, kusen: { cat: kusen, kolom: 2, baris: [0.82] } }] : i === 1 ? [{ a: 0.9, b: 2.1, z0: 6.2, z1: 8.4, d: 0.2, kaca, kusen: { cat: kusen, kolom: 2 }, lt: 5.2 }] : []) })
  // parapets: along the western side and round the stairwell; white capping on the bow
  t.kulit.kotak(142.5, -145.8, 9.6, 142.78, -115.9, 10.78, putih, "k"); for (const [x0, y0, x1, y1] of [[162.85, -120.45, 163.1, -115.9], [162.85, -120.45, 166.4, -120.2]] as const) t.kulit.kotak(x0, y0, 9.6, x1, y1, 10.78, putih, "k")
  for (let i = 0; i < N; i++) { const p = P(i, R - 0.08), q = P(i + 1, R - 0.08); t.kulit.balok([p[0], p[1], 10.79], [q[0], q[1], 10.79], 0.3, 0.09, putih, true); const u = P(i, R - 0.2), v = P(i + 1, R - 0.2); hadap(t.kulit, [[u[0], u[1], Z], [v[0], v[1], Z], [v[0], v[1], 10.76], [u[0], u[1], 10.76]], putih, C[0] - u[0], C[1] - u[1], 0) }
  // the white-roofed way in at the north-eastern corner
  t.kulit.kotak(163, -120.3, 2.75, 167.1, -115.6, 2.95, atapPutih, ""); t.kulit.kotak(163, -120.35, 2.5, 167.15, -115.55, 2.76, putih, "a"); for (const y of [-119.8, -116.1]) t.kulit.silinder(166.7, y, -1.4, 2.5, 0.13, 0.13, 14, putih, false); t.kulit.kotak(163, -120.2, -1.4, 166.9, -115.7, -0.45, lantaiAbu, "k")
  // the round orange sculpture in its pale green frame, odds and ends along the parapet
  const jingga: Cat = { b: B.polos, w: 0xd8502c, k: 0.35, r: 0.6 }, hijau: Cat = { b: B.polos, w: 0x9db8a6, k: 0.4, r: 0.7 }, [bx, by, bz, r] = [150.9, -118.2, Z + 1.35, 1.2]
  t.di(bx, by, 0.3, -t.alas); for (let i = 0; i < 12; i++) for (let q = 0; q < 6; q++) { const p = (k: number, m: number): V3 => { const g = (k / 12) * PI * 2, e = -PI / 2 + (m / 6) * PI, s = r * (1 + 0.03 * Math.cos(m * 2)); return [Math.cos(g) * Math.cos(e) * s, Math.sin(g) * Math.cos(e) * s, bz + Math.sin(e) * s] }, m = p(i + 0.5, q + 0.5), muka = [p(i, q), p(i + 1, q), p(i + 1, q + 1), p(i, q + 1)].filter((v, k, l) => k === 0 || Math.hypot(v[0] - l[k - 1]![0], v[1] - l[k - 1]![1], v[2] - l[k - 1]![2]) > 1e-4); hadap(t.kulit, muka, (i + q) % 4 === 0 ? { b: B.polos, w: 0xe6e2da, k: 0.35, r: 0.7 } : jingga, m[0], m[1], m[2] - bz) }
  for (const x of [-1.9, 1.9]) for (const y of [-1.5, 1.5]) t.kulit.kotak(x - 0.05, y - 0.05, Z, x + 0.05, y + 0.05, Z + 1.05, hijau, "k"); for (const y of [-1.5, 1.5]) t.kulit.kotak(-1.95, y - 0.05, Z + 1, 1.95, y + 0.05, Z + 1.1, hijau, ""); for (const x of [-1.9, 1.9]) t.kulit.kotak(x - 0.05, -1.5, Z + 1, x + 0.05, 1.5, Z + 1.1, hijau, "")
  t.di(0, 0, 0, -t.alas); for (let i = 0; i < 9; i++) { const g = -1.2 + a() * 1, q = R - 0.8 - a() * 0.9, x = C[0] + Math.cos(g) * q, y = C[1] + Math.sin(g) * q; if (i % 3) t.kulit.kotak(x - 0.35, y - 0.25, Z, x + 0.35, y + 0.25, Z + 0.5 + a() * 0.4, { b: B.polos, w: [0xd9d8d2, 0x7f9fb0, 0x8a7f6a][i % 3]!, k: 0.4 }, "k"); else t.kulit.silinder(x, y, Z, Z + 0.9, 0.3, 0.3, 14, { b: B.polos, w: 0x9aa7ad, k: 0.4 }) }
  t.naungi(null)
}

/** Serambi masuk Galeri Soemardja: atap limasan berjurai putih di atas tiang-tiang, dan selasar beratap ke arah Aula Timur. */
export function serambiSoemardja(t: Tukang) {
  t.di(0, 0, 0, -t.alas); const atap = sirap(0x5f5856, 0.45), Z = 1.35, tiang: Cat = { b: B.plester, w: 0xe4e0d4, k: 0.45 }, merahBata: Cat = { b: B.polos, w: 0xa0604e, k: 0.45, r: 1 }, langitKayu: Cat = { b: B.papan, w: 0x8b7258, k: 0.3 }
  const bilah = (p: V3, q: V3, w: Cat, l = 0.3) => t.kulit.balok([p[0], p[1], p[2] + 0.05], [q[0], q[1], q[2] + 0.05], l, 0.1, w, true)
  t.naungi(naunganCincin(132.45, -139.6, 0, t.alas, [{ ring: persegi(-3.45, 3.45, -7.7, 7.7), z: 4.6, naik: 0.3 }]))
  // porch: ridge north-south with hipped ends
  const x0 = 129, x1 = 135.9, y0 = -147.3, y1 = -131.9, xc = 132.45, r0 = -143.7, r1 = -134.7, ze = 4.6, zr = 6.6
  lereng(t, [[x1, y0, ze], [x1, y1, ze], [xc, r1, zr], [xc, r0, zr]], atap); lereng(t, [[x0, y0, ze], [x0, y1, ze], [xc, r1, zr], [xc, r0, zr]], atap); lereng(t, [[x0, y0, ze], [x1, y0, ze], [xc, r0, zr]], atap); lereng(t, [[x0, y1, ze], [x1, y1, ze], [xc, r1, zr]], atap)
  bilah([xc, r0, zr], [xc, r1, zr], juraiPutih, 0.42); for (const [x, y, r] of [[x0, y0, r0], [x1, y0, r0], [x0, y1, r1], [x1, y1, r1]] as const) bilah([xc, r, zr], [x, y, ze], juraiPutih, 0.42)
  for (const [p, q] of [[[x0, y0], [x1, y0]], [[x1, y0], [x1, y1]], [[x1, y1], [x0, y1]], [[x0, y1], [x0, y0]]] as const) t.kulit.balok([p[0], p[1], ze - 0.08], [q[0], q[1], ze - 0.08], 0.06, 0.24, lis, true)
  t.kulit.kotak(x0 + 0.05, y0 + 0.05, ze - 0.12, x1 - 0.05, y1 - 0.05, ze - 0.06, langitKayu, "a")
  t.kulit.kotak(x0 + 0.55, y0 + 0.9, 0.6, x1 - 0.55, y1 + 0.9, Z, lantaiAbu, "k"); for (let i = 0; i < 2; i++) t.kulit.kotak(130.7, y0 + 0.9 - (i + 1) * 0.34, 0.5, 134.6, y0 + 0.9 - i * 0.34, Z - 0.16 * (i + 1), beton, "k")
  for (const x of [x0 + 0.85, x1 - 0.85]) for (const y of [-146.1, -142.5, -138.9, -135.3]) { t.kulit.kotak(x - 0.24, y - 0.24, Z - 0.4, x + 0.24, y + 0.24, Z + 0.7, batu, "k"); t.kulit.kotak(x - 0.15, y - 0.15, Z + 0.7, x + 0.15, y + 0.15, ze - 0.3, tiang, "ak") }
  for (const x of [x0 + 0.85, x1 - 0.85]) t.kulit.kotak(x - 0.13, -146.3, ze - 0.4, x + 0.13, -132.4, ze - 0.1, tiang, ""); for (const y of [-146.1, -142.5, -138.9, -135.3]) t.kulit.kotak(x0 + 0.85, y - 0.12, ze - 0.4, x1 - 0.85, y + 0.12, ze - 0.12, tiang, "")
  t.kulit.kotak(130.2, -146.36, 3.55, 134.7, -146.28, 4.12, { b: B.polos, w: 0x2a2625, k: 0.2, r: 0.8 }, ""); t.dalam(xc, -146.36, 0, 0, () => tulis(t.kulit, "GALERI SOEMARDJA", 0, 3.72, 0.24, putih, { font: "serif", rata: "tengah", tebal: 0.03, renggang: 0.05 }))
  // panels with posters of the exhibitions along the walk
  for (const [i, y] of [-140.7, -137.1].entries()) { t.kulit.kotak(x0 + 0.8, y - 1, Z + 0.35, x0 + 0.88, y + 1, Z + 2.2, putih, ""); t.rinci.kotak(x0 + 0.88, y - 0.8, Z + 0.55, x0 + 0.89, y - 0.05, Z + 1.95, { b: B.polos, w: i ? 0xb8452f : 0x2f4d6b, k: 0.1 }, ""); t.rinci.kotak(x0 + 0.88, y + 0.1, Z + 0.7, x0 + 0.89, y + 0.8, Z + 1.8, { b: B.polos, w: i ? 0xd9b04a : 0xc9c2b2, k: 0.1 }, "") }
  // covered way to the west: low gable with a brick red ridge
  t.naungi(naunganCincin(118.5, -144.2, 0, t.alas, [{ ring: persegi(-11.3, 10.6, -2.45, 2.45), z: 4.2, naik: 0.35 }]))
  const S = -146.6, U = -141.75, w0 = 107.2, w1 = 129.1, zc = -144.3, za = 6.05, zb = 4.2
  lereng(t, [[w0, S, zb], [w1, S, zb], [w1, zc, za], [109.2, zc, za]], atap); lereng(t, [[w0, U, zb], [w1, U, zb], [w1, zc, za], [109.2, zc, za]], atap); lereng(t, [[w0, S, zb], [w0, U, zb], [109.2, zc, za]], atap); bilah([109.2, zc, za], [w1 + 1, zc, za], merahBata); for (const y of [S, U]) bilah([109.2, zc, za], [w0, y, zb], merahBata)
  for (const y of [S, U]) t.kulit.balok([w0, y, zb - 0.06], [w1, y, zb - 0.06], 0.05, 0.2, lis, true); t.kulit.balok([w0, S, zb - 0.06], [w0, U, zb - 0.06], 0.05, 0.2, lis, true); lereng(t, [[w0 + 0.05, S + 0.05, zb - 0.1], [w1, S + 0.05, zb - 0.1], [w1, U - 0.05, zb - 0.1], [w0 + 0.05, U - 0.05, zb - 0.1]], langitKayu, true)
  t.kulit.kotak(107.6, -146, 0.5, 129.4, -142.35, Z - 0.02, lantaiAbu, "k"); for (let x = 108.1; x < 129; x += 3.4) for (const y of [-145.75, -142.6]) { t.kulit.kotak(x - 0.13, y - 0.13, Z - 0.3, x + 0.13, y + 0.13, zb - 0.1, tiang, "ak"); t.kulit.kotak(x - 0.2, y - 0.2, Z - 0.3, x + 0.2, y + 0.2, Z + 0.45, batu, "k") }
  for (let x = 109.8; x < 128; x += 6.8) t.rinci.kotak(x - 0.6, -144.42, zb - 0.2, x + 0.6, -144.18, zb - 0.12, { b: B.polos, w: 0xe8e6de, r: 0.6, e: 0.6 }, "")
  // small pale roof between the porch and the terrace building
  t.naungi(null); t.kulit.kotak(136, -139.5, 3.7, 142.5, -135.2, 3.9, beton, ""); for (const x of [136.3, 139.2]) for (const y of [-139.2, -135.5]) t.kulit.kotak(x - 0.1, y - 0.1, 0.6, x + 0.1, y + 0.1, 3.7, tiang, "ak")
  t.di(0, 0)
}
