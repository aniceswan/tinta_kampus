/**
 * Teknik Lingkungan dan Kriya Tekstil, di antara Jalan III dan Jalan VI.
 *
 * Garis atapnya dari ortofoto 2016/17; tinggi bubungan, patahan, tepi, dan atap susun di sayap timur dari foto drone peta
 * resmi. Kanopi putih di timur Kriya Tekstil dari citra 2024. Dindingnya tertutup atap dan pohon di semua gambar: serambi
 * berkolom batu kali, jendela, dan isinya karangan yang mengikuti gedung-gedung tetangganya. Tinggi mutlak di atas DATUM.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { tulis } from "../huruf.ts"
import type { V3 } from "../jaring.ts"
import { lereng, sirap } from "./gunungan.ts"
import { naunganCincin, persegi } from "./naungan-cincin.ts"
import { atapTanduk, bubungan, emper, hadap } from "./tanduk.ts"
import { B, type Cat, type Kaca, type Lubang, type Tukang } from "./tukang.ts"

const PI = Math.PI
const krem: Cat = { b: B.plester, w: 0xe3dcc8, k: 0.45 }, putih: Cat = { b: B.plester, w: 0xe9e7df, k: 0.42 }, atapPutih: Cat = { b: B.dak, w: 0xe4e6e6, k: 0.4 }, beton: Cat = { b: B.beton, w: 0xaaa393, k: 0.55 }, lantai: Cat = { b: B.keramik, w: 0x9b8f7f, k: 0.45 }, batu: Cat = { b: B.batukali, w: 0x79736a, k: 0.5 }
const kusen: Cat = { b: B.polos, w: 0x2a2624, k: 0.15, r: 0.7 }, kayu: Cat = { b: B.papan, w: 0x5b4334, k: 0.25 }, papanGelap: Cat = { b: B.papan, w: 0x37302c, k: 0.3 }, langit: Cat = { b: B.papan, w: 0x7a634c, k: 0.3 }, langitKrem: Cat = { b: B.plester, w: 0xd2c8b8, k: 0.4 }
const lis: Cat = { b: B.polos, w: 0x4a413d, k: 0.35, r: 1.1 }, bubungJingga: Cat = { b: B.polos, w: 0xc59b77, k: 0.4, r: 1 }, bubungMerah: Cat = { b: B.polos, w: 0xa9684f, k: 0.45, r: 1 }, tepiPucat: Cat = { b: B.polos, w: 0xcbc6b9, k: 0.5, r: 0.9 }, baja: Cat = { b: B.polos, w: 0xd9d9d3, k: 0.35, r: 0.6 }, pipa: Cat = { b: B.polos, w: 0xd4cfc0, k: 0.45, r: 0.8 }
const atapTua = sirap(0x6c6764, 0.45), atapAbu = sirap(0x7b7775, 0.45), sengKelabu: Cat = { b: B.spandek, w: 0x92969a, k: 0.55, r: 0.75, m: 0.1 }
const kaca: Kaca = { w: 0x8b9693, tirai: 0.4, nyala: 0.35, lantai: 3.5 }

interface Haluan {
  /** Ujung bubungan, patahan lereng dan tepi atapnya; setengah lebar dan tinggi masing-masing. */
  readonly r: readonly [number, number]
  readonly p?: readonly [number, number]
  readonly e: readonly [number, number]
  readonly vp?: number
  readonly ve: number
  readonly zr: number
  readonly zp?: number
  readonly ze: number
  readonly naik?: number
  /** Dari tepi atap sampai dinding. */
  readonly masuk?: number
  readonly atap: Cat
  readonly bubung: Cat
  readonly rusuk?: Cat
  readonly bawah?: Cat
}
/** Atap pelana yang bubungannya menjorok melewati tepinya seperti haluan perahu; lerengnya boleh patah di tengah. */
function haluan(t: Tukang, g: Haluan) {
  const lk = Math.min(2.6, (g.r[1] - g.r[0]) * 0.3), bagi = ([a, b]: readonly [number, number]) => [a, a + lk, b - lk, b] as const, R = bagi(g.r), E = bagi(g.e), P = g.p ? bagi(g.p) : null, naik = g.naik ?? 0, zr = (i: number) => g.zr + (i % 3 ? 0 : naik), w = g.masuk ?? 1.1, bawah = g.bawah ?? langit, zp = g.zp ?? 0
  for (const s of [-1, 1]) {
    const ve = s * g.ve, vp = s * (g.vp ?? 0)
    for (let i = 0; i < 3; i++) {
      const a: V3 = [R[i]!, 0, zr(i)], b: V3 = [R[i + 1]!, 0, zr(i + 1)], e0: V3 = [E[i]!, ve, g.ze], e1: V3 = [E[i + 1]!, ve, g.ze], bidang: ReadonlyArray<ReadonlyArray<V3>> = P ? [[[P[i]!, vp, zp], [P[i + 1]!, vp, zp], b, a], [e0, e1, [P[i + 1]!, vp, zp], [P[i]!, vp, zp]]] : [[e0, e1, b, a]]
      for (const q of bidang) { lereng(t, q, g.atap); if (i % 2 === 0) lereng(t, q.map(([x, y, z]): V3 => [x, y, z - 0.17]), bawah, true) }
    }
    // eave board, boarded soffit up to the wall
    hadap(t.kulit, [[E[0], ve, g.ze + 0.02], [E[3], ve, g.ze + 0.02], [E[3], ve, g.ze - 0.2], [E[0], ve, g.ze - 0.2]], lis, 0, s, 0)
    lereng(t, [[E[0], ve, g.ze - 0.19], [E[3], ve, g.ze - 0.19], [E[3], ve - s * w, g.ze - 0.19 + w * 0.42], [E[0], ve - s * w, g.ze - 0.19 + w * 0.42]], bawah, true)
    // barge boards at both ends, pale on the lower slope
    for (const [k, i] of [[0, 0], [1, 3]] as const) {
      const jalur: Array<V3> = [[R[i], 0, zr(i)], ...(P ? [[P[i], vp, zp] as V3] : []), [E[i], ve, g.ze]], e = k ? 1 : -1
      for (let q = 0; q + 1 < jalur.length; q++) { const a = jalur[q]!, b = jalur[q + 1]!, c = q === jalur.length - 2 ? (g.rusuk ?? lis) : lis; t.kulit.balok([a[0] + e * 0.03, a[1], a[2] - 0.08], [b[0] + e * 0.03, b[1], b[2] - 0.08], 0.09, 0.3, lis, true); t.kulit.balok([a[0] - e * 0.05, a[1], a[2] + 0.05], [b[0] - e * 0.05, b[1], b[2] + 0.05], 0.26, 0.07, c, true) }
    }
  }
  bubungan(t, R.map((u, i): V3 => [u, 0, zr(i)]), g.bubung, g.bubung)
}
/** Dinding segi di ujung pelana, di bidang u tetap; `z` adalah tinggi sisi bawah atap menurut v. */
const tutup = (t: Tukang, u: number, V: number, z0: number, z: (v: number) => number, patah: number, cat: Cat, arah: number) => hadap(t.kulit, [[u, -V, z0], [u, V, z0], [u, V, z(V)], ...(patah ? [[u, patah, z(patah)] as V3] : []), [u, 0, z(0)], ...(patah ? [[u, -patah, z(patah)] as V3] : []), [u, -V, z(V)]], cat, arah, 0, 0)

/** Bingkai badan panjangnya: x sepanjang gedung ke timur, dari titik tengah (122, −1,45). */
const BADAN = { x: 122, y: -1.45, arah: 0.0272 } as const
const LT = 4.45, L2 = 8, SAYAP: Xy = [-32.4, -0.27]

export function teknikLingkungan(t: Tukang) {
  const di = () => t.di(BADAN.x, BADAN.y, BADAN.arah, -t.alas), a = seeded(811)
  const rok: ReadonlyArray<Xy> = [[30.3, 9.3], [-22.1, 9.3], [-22.1, 12], [-42.7, 12], [-42.7, -11.9], [-22.1, -11.9], [-22.1, -9.3], [30.3, -9.3]], din: ReadonlyArray<Xy> = [[30.3, 5.9], [-26.2, 5.9], [-26.2, 7.9], [-38.6, 7.9], [-38.6, -8.5], [-26.2, -8.5], [-26.2, -5.9], [30.3, -5.9]]
  t.naungi(naunganCincin(BADAN.x, BADAN.y, BADAN.arah, t.alas, [{ ring: persegi(-42.7, 30.3, -10.4, 10.4), z: 6.9, naik: 0.5 }, { ring: persegi(-39.7, 31.4, -7.2, 7.2), z: 11.8, naik: 0.3 }]))
  // the western wing across the end of the long body, with its horned ridge
  t.di(...tempat(SAYAP), BADAN.arah + PI / 2, -t.alas)
  atapTanduk(t, { tanduk: [-4.4, 4.4, 18.4, 0.5], kaki: [-2.9, 3.6, 16.6], ekor: [0.9, 15.3], patah: [-5.4, 6, -3.9, 3.9, 14.1], tepi: [-9.2, 9.2, -7.3, 7.3, 11.9], atap: atapTua, jurai: bubungJingga, lebarJurai: 0.5, bubung: bubungJingga, lis, langit, masuk: 1.3, plafon: papanGelap })
  // the long body: its eastern part stands a little higher and ends in a prow at either side
  di(); haluan(t, { r: [-32.4, 7.4], p: [-32.4, 8.6], e: [-26.6, 8.2], vp: 3.2, ve: 6.6, zr: 18.08, zp: 13.85, ze: 11.8, masuk: 0.8, atap: atapTua, bubung: bubungJingga })
  haluan(t, { r: [5.8, 32.2], p: [8, 30], e: [6.8, 31.3], vp: 3.3, ve: 7, zr: 18.4, zp: 14.15, ze: 11.85, naik: 0.32, masuk: 1.15, atap: atapTua, bubung: bubungJingga, rusuk: tepiPucat })
  for (const s of [-1, 1]) t.kulit.balok([8.1, s * 3.31, 14.2], [29.9, s * 3.31, 14.2], 0.2, 0.09, bubungMerah, true)
  tutup(t, 29.1, 5.9, 7.4, (v) => (v < 3.3 ? 18.2 - (v * 4.25) / 3.3 : 13.95 - (v - 3.3) * 0.62), 3.3, papanGelap, 1)
  for (const v of [-4.4, -2.2, 0, 2.2, 4.4]) t.kulit.kotak(29.1, v - 0.07, 9.8, 29.2, v + 0.07, 13.3 + (2.3 - Math.abs(v) * 0.5), kayu, "b")
  t.kulit.balok([29.16, -4.9, 13.3], [29.16, 4.9, 13.3], 0.14, 0.18, kayu, true)
  // skirt roof over the gallery that runs round the ground floor
  emper(t, din, rok, 8.65, 6.95, { atap: atapTua, jurai: bubungJingga, lis, langit, lebarJurai: 0.42, kasau: 1.15 })
  const tepiLantai: ReadonlyArray<Xy> = [[-22.4, -8.95], [30.3, -8.95], [30.3, 8.95], [-22.4, 8.95], [-22.4, 11.65], [-42.35, 11.65], [-42.35, -11.55], [-22.4, -11.55]]
  t.kulit.poligon(tepiLantai, LT, lantai); t.tembok(tepiLantai, 2.6, LT, batu); for (let i = 0; i < 8; i++) if (i !== 1) { const p = tepiLantai[i]!, q = tepiLantai[(i + 1) % 8]!; t.kulit.balok([p[0], p[1], LT - 0.06], [q[0], q[1], LT - 0.06], 0.16, 0.13, beton, true) }
  // walls: doors and windows below, a band of windows between timber posts above
  t.tiapSisi([[-26.2, -5.9], [30.3, -5.9], [30.3, 5.9], [-26.2, 5.9], [-26.2, 7.9], [-38.6, 7.9], [-38.6, -8.5], [-26.2, -8.5]], (L, i) => {
    if (i === 1) return
    const n = Math.max(1, Math.round(L / 3.6)), m = L / n, bawah: Array<Lubang> = [], atas: Array<Lubang> = []
    if (L > 3) for (let k = 0; k < n; k++) {
      const x = k * m
      if (k % 4 === 1) bawah.push({ a: x + 0.35, b: x + 2.05, z0: LT, z1: LT + 2.35, d: 0.14, pintu: kayu, kusen: { cat: kusen, kolom: 2, baris: [0.82] } }, { a: x + 2.35, b: x + m - 0.25, z0: LT + 0.95, z1: LT + 2.35, d: 0.14, kaca, kusen: { cat: kusen }, lt: LT })
      else bawah.push({ a: x + 0.3, b: x + m - 0.3, z0: LT + 0.95, z1: LT + 2.5, d: 0.14, kaca, kusen: { cat: kusen, kolom: 3, baris: [0.68] }, lt: LT, ambang: putih })
      atas.push({ a: x + 0.14, b: x + m - 0.14, z0: L2 + 1.35, z1: L2 + 3.1, d: 0.16, kaca, kusen: { cat: kusen, kolom: 4, baris: [0.7] }, lt: L2 })
    }
    t.dinding(0, L, LT, L2 + 0.4, krem, bawah); t.dinding(0, L, L2 + 0.4, 12.35, putih, atas)
    for (let k = 0; k <= n; k++) t.kulit.kotak(k * m - 0.08, -0.1, 8.5, k * m + 0.08, 0, 12.3, kayu, "nk")
    for (let k = 0; k < L / 9; k++) t.ac(1.2 + a() * (L - 2.4), a() < 0.5 ? LT + 2.75 : L2 + 0.75, -0.04, true)
    // notice boards and benches along the gallery
    if (L > 10) for (let k = 0; k < L / 11; k++) { const x = 2 + a() * (L - 4); t.rinci.kotak(x - 0.6, -0.5, LT + 0.42, x + 0.9, -0.14, LT + 0.47, { b: B.kayu, w: 0x86603f, k: 0.3 }, ""); for (const e of [-0.5, 0.75]) t.rinci.kotak(x + e, -0.46, LT, x + e + 0.06, -0.18, LT + 0.42, kusen, "ak") }
  })
  // river-stone posts under the edge of the skirt, planters and steps between them
  const tiang = (p: Xy, q: Xy, n: number, dari = 0, sampai = n) => { for (let i = dari; i <= sampai; i++) { const x = p[0] + ((q[0] - p[0]) * i) / n, y = p[1] + ((q[1] - p[1]) * i) / n; t.kolomBatu(x, y, 2.8, LT + 1.5, 0.34, 0.3, 0x77726a, 1.7); t.kulit.kotak(x - 0.13, y - 0.13, LT + 1.5, x + 0.13, y + 0.13, 7.05, kayu, "ak") } }
  tiang([-22.6, -8.7], [29.6, -8.7], 12); tiang([-22.6, 8.7], [29.6, 8.7], 12); tiang([-42, -11.2], [-42, 11.3], 6); tiang([-42, -11.2], [-22.8, -11.2], 5, 1); tiang([-42, 11.3], [-22.8, 11.3], 5, 1)
  const bak = (x0: number, x1: number, y: number, s: number) => { t.kulit.kotak(x0, y - 0.24, LT, x1, y + 0.24, LT + 0.46, putih, "k"); for (let x = x0 + 0.3; x < x1 - 0.2; x += 0.42) t.perdu(a, x, y + s * 0.04, LT + 0.42, 0.3, 0.42 + a() * 0.25, a() < 0.5 ? [0x4d7a32, 0x5e8c3d, 0x3f6829] : [0x6b9440, 0x7ba44a, 0x5a8436], { jenis: a() < 0.4 ? "lebar" : "lonjong" }) }
  for (const [i, s] of [[0, -1], [1, -1], [3, -1], [4, -1], [6, -1], [8, -1], [9, -1], [11, -1], [0, 1], [2, 1], [3, 1], [5, 1], [6, 1], [8, 1], [10, 1], [11, 1]] as const) bak(-22.6 + i * 4.35 + 0.55, -22.6 + (i + 1) * 4.35 - 0.55, s * 8.68, s)
  const tangga = (x: number, y: number, putar: number, z: number) => t.dalam(x, y, putar, 0, () => { const n = Math.max(2, Math.round((LT - z) / 0.16)); for (let i = 0; i < n; i++) t.kulit.kotak(-1.5, -(i + 1) * 0.31, z - 0.4, 1.5, -i * 0.31, LT - ((i + 1) * (LT - z)) / (n + 1), beton, "nk"); for (const e of [-1.66, 1.5]) t.kulit.kotak(e, -n * 0.31, z - 0.4, e + 0.16, 0, LT + 0.02, putih, "k") })
  tangga(-10.6, -8.95, 0, 3.95); tangga(8.6, -8.95, 0, 3.8); tangga(20, 8.95, PI, 3.85); tangga(-3, 8.95, PI, 4); tangga(-42.35, -1.5, -PI / 2, 4.15); tangga(-31.5, -11.55, 0, 4.15)
  // the name over the western steps
  t.dalam(-42.78, -0.05, -PI / 2, 0, () => { t.kulit.kotak(-3.1, -0.06, 7.02, 3.1, 0.02, 7.62, papanGelap, ""); tulis(t.kulit, "TEKNIK LINGKUNGAN", 0, 7.2, 0.27, { b: B.polos, w: 0xe6dfc8, k: 0.2 }, { font: "serif", rata: "tengah", tebal: 0.03, y: -0.07, renggang: 0.04 }) })
  sayapRendah(t, a); laboratorium(t, a)
  t.naungi(null); t.di(0, 0)
}
/** Titik di bingkai badan panjang, dibawa ke peta. */
function tempat([u, v]: Xy): Xy { const c = Math.cos(BADAN.arah), s = Math.sin(BADAN.arah); return [BADAN.x + u * c - v * s, BADAN.y + u * s + v * c] }

/** Sayap timur satu lantai: atap landai lebar, di atasnya atap kedua dengan celah jendela di kedua sisinya. */
function sayapRendah(t: Tukang, a: () => number) {
  const F = 3.85
  t.naungi(naunganCincin(BADAN.x, BADAN.y, BADAN.arah, t.alas, [{ ring: persegi(30, 67.4, -8.9, 9.1), z: 7.1, naik: 0.25 }])); t.di(BADAN.x, BADAN.y, BADAN.arah, -t.alas)
  haluan(t, { r: [29.2, 67.9], e: [29.2, 67.3], ve: 9, zr: 9.75, ze: 7.2, masuk: 1.2, atap: atapAbu, bubung: bubungMerah, bawah: langitKrem })
  haluan(t, { r: [30.6, 60.6], e: [30.8, 60.6], ve: 6.75, zr: 10.72, ze: 8.62, masuk: 0.95, atap: atapAbu, bubung: bubungMerah, bawah: langitKrem })
  // clerestory between the two roofs
  for (const s of [-1, 1]) t.dalam(s < 0 ? 30.8 : 60, s * 5.8, s < 0 ? 0 : PI, 0, () => { const n = 20, m = 29.2 / n; t.dinding(0, 29.2, 7.4, 8.85, papanGelap, Array.from({ length: n }, (_, i): Lubang => ({ a: i * m + 0.1, b: (i + 1) * m - 0.1, z0: 8.12, z1: 8.72, d: 0.08, kaca, kusen: { cat: baja }, lt: 5.5 }))) })
  tutup(t, 60, 5.8, 7.4, (v) => 10.55 - v * 0.311, 0, papanGelap, 1); tutup(t, 66.1, 7.8, 6.9, (v) => 9.58 - v * 0.283, 0, krem, 1)
  t.tiapSisi([[29.2, -7.7], [66.1, -7.7], [66.1, 7.8], [29.2, 7.8]], (L, i) => {
    if (i === 3) return
    const n = Math.round(L / 3.3), m = L / n
    t.dinding(0, L, 2.4, 7.45, krem, Array.from({ length: n }, (_, k): Lubang => (i === 1 ? k === 2 : k % 4 === 2) ? { a: k * m + 0.7, b: k * m + 2.5, z0: F, z1: F + 2.35, d: 0.15, pintu: kayu, kusen: { cat: kusen, kolom: 2, baris: [0.84] } } : { a: k * m + 0.35, b: (k + 1) * m - 0.35, z0: F + 0.95, z1: F + 2.45, d: 0.15, kaca, kusen: { cat: kusen, kolom: 3, baris: [0.68] }, lt: F, ambang: putih }))
    t.kulit.kotak(-0.04, -0.07, 2.4, L + 0.04, 0, F - 0.05, batu, "nk"); for (let k = 0; k <= n; k++) t.kulit.kotak(k * m - 0.13, -0.12, F - 0.05, k * m + 0.13, 0, 7.1, krem, "nk")
    for (let k = 0; k < L / 8; k++) t.ac(1.4 + a() * (L - 2.8), F + 2.62, -0.04, true)
    for (const x of [0.3, L - 0.3]) t.talang(x, 2.9, 6.9, -0.14, pipa)
  })
  // the way in at the eastern end: white flat roof on two posts, a ramp between white walls
  t.kulit.kotak(66.1, -5.3, 6.35, 69.4, 2.6, 6.62, atapPutih, "b"); for (const v of [-4.9, -1.3, 2.2]) t.kulit.silinder(69, v, 2.2, 6.36, 0.09, 0.09, 12, baja, false); t.kulit.kotak(66.1, -5.1, 2.2, 69.6, 2.6, F - 0.02, lantai, "bk"); for (const [v0, v1] of [[-5.25, -5.1], [2.5, 2.65]] as const) t.kulit.kotak(66.2, v0, 2.2, 69.7, v1, F + 0.75, putih, "k")
  t.terali([69.55, -5, F], [69.55, -2.4, F], 0.95, baja, 3, 1.3, 0.025); t.terali([69.55, -0.2, F], [69.55, 2.4, F], 0.95, baja, 3, 1.3, 0.025); for (let i = 0; i < 4; i++) t.kulit.kotak(69.6 + i * 0.32, -2.3, 2, 69.92 + i * 0.32, -0.3, F - 0.02 - (i + 1) * 0.15, beton, "k")
}

/** Di selatan sayap rendah: ruang percobaan beratap putih, kanopi seng, tiga tangki, dan tenda membran bergaris biru. */
function laboratorium(t: Tukang, a: () => number) {
  const F = 3.7
  t.di(0, 0, 0, -t.alas); t.naungi(naunganCincin(157.6, -12.6, 0.01, t.alas, [{ ring: persegi(-5.2, 5.2, -4.8, 4.8), z: 7.5, naik: 0 }]))
  t.pelat([[152.3, -17.3], [162.8, -17], [162.7, -7.6], [152.4, -7.8]], 7.45, 7.85, atapPutih, putih, langitKrem)
  t.tiapSisi([[153, -16.4], [162.2, -16.2], [162.1, -7.9], [153, -8]], (L, i) => { if (i === 2) return; const n = Math.round(L / 3), m = L / n; t.dinding(0, L, 2.6, 7.5, krem, Array.from({ length: n }, (_, k): Lubang => (i === 0 && k === 1 ? { a: k * m + 0.25, b: (k + 1) * m - 0.25, z0: F, z1: F + 2.7, d: 0.2, pintu: { b: B.seng, w: 0x8d9aa0, k: 0.4 }, kusen: { cat: baja } } : { a: k * m + 0.3, b: (k + 1) * m - 0.3, z0: F + 1, z1: F + 2.9, d: 0.18, kaca, kusen: { cat: kusen, kolom: 3, baris: [0.7] }, lt: F, ambang: putih }))); t.kulit.kotak(-0.04, -0.07, 2.6, L + 0.04, 0, F - 0.05, batu, "nk") })
  t.naungi(null)
  // lean-to of corrugated sheets along the wall, open to the south
  lereng(t, [[162.9, -12.7, 6.15], [187.6, -12.3, 6.05], [187.6, -8.6, 6.95], [162.9, -9, 7]], sengKelabu); lereng(t, [[162.9, -12.7, 6.09], [187.6, -12.3, 5.99], [187.6, -8.6, 6.89], [162.9, -9, 6.94]], { b: B.spandek, w: 0x75777a, k: 0.5 }, true); t.kulit.balok([162.9, -12.68, 6.08], [187.6, -12.28, 5.98], 0.06, 0.16, baja, true)
  for (let x = 163.4; x < 187.6; x += 4) { const y = -12.45 + (x - 163) * 0.016; t.kulit.silinder(x, y, 2.4, 6.02, 0.06, 0.06, 10, baja, false); t.kulit.balok([x, y, 6], [x, y + 3.6, 6.86], 0.07, 0.12, baja, true) }
  t.kulit.poligon([[162.9, -12.9], [187.8, -12.5], [187.8, -9], [162.9, -9.2]], F - 0.12, { b: B.beton, w: 0x9f988a, k: 0.6 }); t.tembok([[162.9, -12.9], [187.8, -12.5], [187.8, -9], [162.9, -9.2]], 2.3, F - 0.12, beton)
  // work benches, basins and columns of the test rigs beneath it
  for (let x = 165; x < 186; x += 3.4) { const y = -10.6 + a() * 0.3; t.rinci.kotak(x, y - 0.4, F + 0.7, x + 1.9, y + 0.4, F + 0.76, { b: B.polos, w: 0xb9bec0, k: 0.3, m: 0.5, r: 0.5 }, ""); for (const e of [0.08, 1.76]) t.rinci.kotak(x + e, y - 0.35, F - 0.12, x + e + 0.06, y + 0.35, F + 0.7, baja, "ak"); for (let k = 0; k < 3; k++) t.kulit.silinder(x + 0.3 + k * 0.55, y, F + 0.76, F + 1.3 + a() * 0.8, 0.09, 0.09, 12, { b: B.polos, w: [0xdfe6e6, 0x9ec3cf, 0xc9b27c][k]!, k: 0.2, r: 0.4 }) }
  for (let i = 0; i < 3; i++) { const x = 172.9 + i * 1.28, y = -14.05; t.kulit.silinder(x, y, 2.4, F + 1.55, 0.58, 0.58, 24, { b: B.polos, w: 0xe2e3df, k: 0.45, r: 0.7 }, false); t.kulit.cincin(x, y, F + 1.55, 0.44, 0.6, 24, putih, 0, PI * 2, false); t.kulit.cakram(x, y, F + 1.3, 0.46, 20, { b: B.polos, w: 0x1d2320, r: 0.35 }); t.kulit.pipa([[x, y + 0.6, F + 1.2], [x, y + 0.95, F + 1.2], [x, y + 0.95, F + 2.1]], 0.045, 8, { b: B.polos, w: 0x3b78a8, k: 0.2, r: 0.6 }) }
  t.kulit.pipa([[172.6, -13.1, F + 2.1], [176, -13.1, F + 2.1]], 0.05, 8, { b: B.polos, w: 0x3b78a8, k: 0.2, r: 0.6 }); t.kulit.kotak(171.9, -15, 2.4, 176.4, -13.2, F - 0.2, beton, "k")
  // vaulted white membrane with two dark blue strips
  const w: Cat = { b: B.polos, w: 0xeceeec, k: 0.3, r: 0.8 }, biru: Cat = { b: B.polos, w: 0x232f55, k: 0.2, r: 0.7 }, x0 = 175.4, x1 = 188.6, yt = -14, V = 2.25, zt = (s: number) => 5.55 + 1.15 * Math.cos((s * PI) / 2)
  for (const [p, q, c] of [[x0, 180.7, w], [180.7, 182, biru], [182, 184.8, w], [184.8, 186.1, biru], [186.1, x1, w]] as const) for (const naik of [0, 1]) { const baris = Array.from({ length: 13 }, (_, i) => { const s = -1 + i / 6, y = yt + s * V; return [[p, y, zt(s) - naik * 0.05], [(p + q) / 2, y, zt(s) - naik * 0.05], [q, y, zt(s) - naik * 0.05]] as Array<V3> }); t.kulit.kisi(baris, naik ? { ...c, w: c === w ? 0xd5d9d6 : 0x1c2543 } : c, naik === 1) }
  for (let x = x0 + 0.1; x <= x1; x += 4.35) { for (const s of [-1, 1]) t.kulit.silinder(x, yt + s * (V - 0.05), 2.2, 5.6, 0.07, 0.07, 12, baja, false); t.kulit.pipa(Array.from({ length: 9 }, (_, i): V3 => { const s = -1 + i / 4; return [x, yt + s * V, zt(s) - 0.09] }), 0.05, 8, baja) }
  for (const s of [-1, 1]) t.kulit.pipa([[x0, yt + s * V, 5.5], [x1, yt + s * V, 5.5]], 0.05, 8, baja); t.kulit.kotak(x0, -16.1, 2.2, x1, -11.9, F - 0.3, { b: B.conblock, w: 0x9a9288, k: 0.5 }, "k")
  for (let i = 0; i < 4; i++) { const x = 177.4 + i * 3.1; t.kulit.kotak(x - 0.9, -14.4, F + 0.42, x + 0.9, -13.7, F + 0.47, { b: B.kayu, w: 0x8a6748, k: 0.3 }, ""); t.kulit.kotak(x - 0.7, -14.3, F - 0.3, x - 0.6, -13.8, F + 0.42, kusen, "ak"); t.kulit.kotak(x + 0.6, -14.3, F - 0.3, x + 0.7, -13.8, F + 0.42, kusen, "ak"); for (const y of [-14.9, -13.2]) t.rinci.kotak(x - 0.85, y - 0.16, F + 0.1, x + 0.85, y + 0.16, F + 0.15, { b: B.kayu, w: 0x8a6748, k: 0.3 }, "") }
  // blue-grey canopy south of the western wing, an orange parasol at its corner
  for (const [i, w0] of [0x8296a4, 0x8a9daa].entries()) t.kulit.kotak(92.4 + i * 3.55, -16.6, 6.6 - i * 0.02, 95.95 + i * 3.55, -13.2, 6.66, { b: B.spandek, w: w0, k: 0.5, r: 0.75, m: 0.15 }, ""); for (const x of [92.7, 99.2]) for (const y of [-16.3, -13.5]) t.kulit.silinder(x, y, 3.4, 6.6, 0.05, 0.05, 10, baja, false)
  t.kulit.silinder(98.7, -17.3, 3.5, 6.1, 0.03, 0.03, 8, baja, false); for (let k = 0; k < 8; k++) { const g = (k * PI) / 4, h = g + PI / 4, p: V3 = [98.7 + Math.cos(g) * 1.15, -17.3 + Math.sin(g) * 1.15, 5.65], q: V3 = [98.7 + Math.cos(h) * 1.15, -17.3 + Math.sin(h) * 1.15, 5.65], o: V3 = [98.7, -17.3, 6.12]; hadap(t.kulit, [p, q, o], { b: B.polos, w: 0xe2682c, k: 0.25, r: 0.8 }, 0, 0, 1); hadap(t.kulit, [p, q, [o[0], o[1], 6.09]], { b: B.polos, w: 0xb9501f, k: 0.25, r: 0.9 }, 0, 0, -1) }
}

/** Kriya Tekstil: rumah kerja panjang di tepi timur; atap tengahnya lebih tinggi daripada kedua atap di ujungnya. */
export function kriyaTekstil(t: Tukang) {
  const cx = 211.45, cy = -5, a = seeded(812), F = [2.55, 3.15, 3.55] as const, merah: Cat = { b: B.bata, w: 0x9a5a48, k: 0.45 }
  t.naungi(naunganCincin(cx, cy, PI / 2, t.alas, [{ ring: persegi(-15.6, 15.2, -4, 4.1), z: 5.6, naik: 0.4 }])); t.di(cx, cy, PI / 2, -t.alas)
  const pucat = { bubung: bubungMerah, rusuk: tepiPucat, atap: atapTua } as const
  haluan(t, { r: [-16.4, 3], e: [-15.6, 3], ve: 3.95, zr: 7.95, ze: 5.55, naik: 0.22, masuk: 1, ...pucat }); haluan(t, { r: [1.3, 10.2], e: [2.2, 9.1], ve: 4.2, zr: 9.05, ze: 6.45, naik: 0.28, masuk: 1.2, ...pucat }); haluan(t, { r: [9, 16], e: [9, 15.2], ve: 3.6, zr: 8.35, ze: 6.15, naik: 0.22, masuk: 0.8, ...pucat })
  tutup(t, -14.7, 2.95, 2, (v) => 7.75 - v * 0.6, 0, merah, -1); tutup(t, 2.4, 3, 5, (v) => 8.85 - v * 0.62, 0, papanGelap, -1); tutup(t, 8.9, 3, 5, (v) => 8.85 - v * 0.62, 0, papanGelap, 1); tutup(t, 14.7, 2.8, 2, (v) => 8.15 - v * 0.6, 0, krem, 1)
  for (const [k, [x0, x1, V]] of ([[-14.7, 2.4, 2.95], [2.4, 8.9, 3], [8.9, 14.7, 2.8]] as const).entries()) for (const s of [-1, 1]) t.dalam(s < 0 ? x0 : x1, s * V, s < 0 ? 0 : PI, 0, () => {
    // the eastern side opens on the paved yard, the western one has high windows above a brick wall
    const L = x1 - x0, z = F[k]!, n = Math.max(2, Math.round(L / 2.9)), m = L / n, atas = z + 2.95, timur = s < 0
    t.dinding(0, L, 1.4, z + (timur ? 0 : 1.15), merah); t.dinding(0, L, z + (timur ? 0 : 1.15), atas + (k === 1 ? 0.6 : 0.2), krem, Array.from({ length: n }, (_, i): Lubang => timur && i % 3 === 1 ? { a: i * m + 0.45, b: (i + 1) * m - 0.45, z0: z, z1: z + 2.3, d: 0.14, pintu: kayu, kusen: { cat: kusen, kolom: 2, baris: [0.82] } } : { a: i * m + 0.25, b: (i + 1) * m - 0.25, z0: z + (timur ? 0.95 : 1.35), z1: z + 2.45, d: 0.14, kaca, kusen: { cat: kusen, kolom: 3 }, lt: z }))
    for (let i = 0; i <= n; i++) t.kulit.kotak(i * m - 0.09, -0.1, z, i * m + 0.09, 0, atas, kayu, "nk")
    if (!timur) t.ac(L * 0.4, z + 0.3, -0.04, true)
  })
  // the northern end: a wide window below the name, a strip of woven pattern in glazed tiles
  t.dalam(cx + 0.02, cy + 14.76, PI, 0, () => {
    t.kulit.kotak(-1.9, -0.05, 4.5, 1.9, 0.02, 5.85, kusen, "n"); for (let i = 0; i < 4; i++) t.kulit.kotak(-1.82 + i * 0.93, -0.07, 4.58, -0.97 + i * 0.93, -0.04, 5.77, { b: B.polos, w: 0x56666a, k: 0.1, r: 0.25 }, "n"); t.kulit.kotak(-2.05, -0.16, 4.38, 2.05, 0, 4.5, putih, "n")
    tulis(t.kulit, "KRIYA TEKSTIL", 0, 6.05, 0.3, { b: B.polos, w: 0x5a3d30, k: 0.2 }, { font: "serif", rata: "tengah", tebal: 0.04, y: -0.04, renggang: 0.05 })
    const w = [0x8c3a30, 0xd2a24a, 0x2f4d5f, 0xe4dcc6]; for (let i = 0; i < 22; i++) for (let k = 0; k < 3; k++) t.rinci.kotak(-2.75 + i * 0.25, -0.02, 3.62 + k * 0.23, -2.52 + i * 0.25, 0, 3.83 + k * 0.23, { b: B.polos, w: w[(i + (k === 1 ? 2 : 0) + (i % 4 === k ? 1 : 0)) % 4]!, k: 0.25, r: 0.5 }, "n")
  })
  // white canopies along the eastern side, looms and racks of yarn below them
  t.di(0, 0, 0, -t.alas)
  for (const [y0, y1, x1, z] of [[-19.2, -8.1, 217.6, 5.05], [-7.8, 4.6, 218.1, 5.5], [4.9, 8.2, 216.5, 5.7]] as const) { t.kulit.kotak(214.5, y0, z, x1, y1, z + 0.16, atapPutih, "k"); t.kulit.kotak(214.5, y0, z - 0.02, x1, y1, z, langitKrem, "a"); for (let y = y0 + 0.3; y < y1; y += (y1 - y0 - 0.6) / Math.max(1, Math.round((y1 - y0) / 3.8)) - 0.001) t.kulit.silinder(x1 - 0.2, y, 1.4, z, 0.05, 0.05, 10, baja, false); t.kulit.balok([x1 - 0.2, y0 + 0.1, z - 0.08], [x1 - 0.2, y1 - 0.1, z - 0.08], 0.08, 0.12, baja, true) }
  const benang = [0xb23a35, 0xe0a63a, 0x2f5f8a, 0x4c7a45, 0x8a4a7c, 0xe6e0d0, 0xd0703a]
  for (const [x, y, z] of [[216.4, -15.4, 2.62], [216.4, -11, 2.75], [216.6, -4.4, 3.1], [216.6, 0.6, 3.3]] as const) {
    for (const [dx, dy] of [[-0.7, -0.9], [0.7, -0.9], [-0.7, 0.9], [0.7, 0.9]] as const) t.rinci.kotak(x + dx - 0.05, y + dy - 0.05, z, x + dx + 0.05, y + dy + 0.05, z + 1.6, { b: B.kayu, w: 0x8b6240, k: 0.3 }, "k"); for (const h of [0.75, 1.55]) for (const dy of [-0.9, 0.9]) t.rinci.kotak(x - 0.75, y + dy - 0.05, z + h, x + 0.75, y + dy + 0.05, z + h + 0.1, { b: B.kayu, w: 0x8b6240, k: 0.3 }, "")
    for (let i = 0; i < 16; i++) t.rinci.kotak(x - 0.66 + i * 0.083, y - 0.85, z + 0.86, x - 0.6 + i * 0.083, y + 0.85, z + 0.875, { b: B.polos, w: benang[Math.floor(a() * 7)]!, k: 0.1 }, "")
  }
  t.naungi(null); t.di(0, 0)
}
