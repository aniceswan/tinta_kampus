/**
 * Mobil dan motor yang parkir. Barisnya mengikuti yang tampak di citra udara; jenis dan warnanya acak dengan sebaran
 * yang lazim di kampus (banyak putih, perak dan hitam). Tiap jenis dibuat sekali sebagai potongan, lalu disalin.
 */
import { seeded } from "../../geo.ts"
import { lebarTulisan, tulis } from "../huruf.ts"
import { Jaring, type Cat } from "../jaring.ts"
import { B } from "../lapis.ts"
import { OSM_CAMPUS } from "../../data/osm.ts"
import type { Xy } from "../../types.ts"
import { geser, sepanjang } from "./garis.ts"
import { DAGO, TAMANSARI } from "./jalan.ts"
import type { Lahan } from "./lahan.ts"
import { bentukMotor, motorBalok, motorJauh, PELAT_MOTOR } from "./motor.ts"
import { ANGKOT, BENTUK, bentukMobil, MINIBUS, trukBoks, type Mobil } from "./mobil.ts"

const merah: Cat = { b: B.polos, w: 0x8e1418, r: 0.2 }

/** Baris parkir: titik awal dan akhir garis tengahnya, arah hadap (radian), jarak antarkendaraan, peluang terisi. */
interface Baris {
  readonly p: readonly [number, number, number, number]
  readonly h: number
  readonly jarak?: number
  readonly isi: number
  readonly garis?: boolean
}
const U = Math.PI / 2, S = -Math.PI / 2
const PARKIR: ReadonlyArray<Baris> = [
  // the brick stalls south of Lab Doping
  { p: [147.4, 26.7, 172, 26.7], h: U, jarak: 2.55, isi: 0.6, garis: true },
  // the bays on the lawn side of Jalan I
  { p: [-162.8, -168.7, -152.4, -168.7], h: U, jarak: 2.6, isi: 0.75, garis: true },
  // around the four Labtek twins and Tugu Soekarno
  { p: [-111.8, 29.3, -102.5, 29.3], h: U, jarak: 2.33, isi: 0.75 }, { p: [-96.2, 28.7, -89.2, 28.7], h: U, jarak: 2.33, isi: 0.8 }, { p: [-79, 43.8, -41.2, 44.1], h: S, isi: 0.72, garis: true }, { p: [-78.4, 33.4, -43.8, 33.4], h: U, isi: 0.7, garis: true },
  { p: [28.1, 42.1, 45.6, 42.1], h: S, isi: 0.7, garis: true }, { p: [35.7, 30.7, 78.3, 30.7], h: U, isi: 0.6, garis: true }, { p: [86.2, 42.2, 105.3, 42.2], h: S, isi: 0.75, garis: true }, { p: [85, 31.2, 100.7, 31.2], h: U, isi: 0.65, garis: true },
  // behind Labtek V, under its hedge and against the lawn
  { p: [-111.2, 43.4, -101.2, 44.8], h: S, jarak: 2.5, isi: 0.5 }, { p: [-98.7, 45.2, -88.7, 43.4], h: S, jarak: 2.5, isi: 0.55 },
  // by the PLN building
  { p: [49.4, 149.5, 49.4, 170], h: 0, isi: 0.8, garis: true }, { p: [54.6, 149.5, 54.6, 170], h: Math.PI, isi: 0.75, garis: true }, { p: [64.6, 157, 64.6, 171], h: Math.PI, isi: 0.8, garis: true }, { p: [39.4, 162, 39.4, 171], h: 0, isi: 0.7, garis: true },
  // north: along Jalan V and behind the northern laboratories
  { p: [-117.5, 396.4, -86.5, 396.4], h: U, isi: 0.95, garis: true }, { p: [-204, 363.2, -178, 363.2], h: U, isi: 0.75, garis: true }, { p: [-137.5, 256.5, -113.6, 256.5], h: S, jarak: 2.39, isi: 0.55 }, { p: [-130.1, 265.8, -123.2, 265.8], h: U, jarak: 2.3, isi: 0.5 }, { p: [-106.4, 282.4, -80.8, 282.4], h: U, jarak: 2.56, isi: 0.45 }, { p: [-66.9, 286.2, -66.9, 312.3], h: 0, jarak: 2.61, isi: 0.6 }, { p: [-124.9, 283.2, -124.9, 295.6], h: 0, jarak: 2.5, isi: 0.7 }, { p: [-134.8, 284.2, -134.8, 295.4], h: 0, jarak: 2.6, isi: 0.75 },
  // Jalan E: the parking lane beside the lawns, the angled bays by Labtek XI
  { p: [-151.2, 180.2, -151.2, 164], h: U, jarak: 5.4, isi: 0.7 }, { p: [-151.2, 200.2, -151.2, 193.2], h: U, jarak: 5.4, isi: 0.8 }, { p: [-147.9, 184.4, -147.9, 191.4], h: 0.52, jarak: 2.45, isi: 0.8 }, { p: [-100, 352, -88, 352], h: U, jarak: 2.4, isi: 0.5 }, { p: [144.5, 327.4, 162.5, 327.4], h: S, isi: 0.85, garis: true },
  // across Jalan Ganesha, square to the street, between the vendors' tents and the turning to Jalan Gelap Nyawang
  { p: [45.4, -230, 53.4, -230.4], h: U - 0.05, jarak: 2.6, isi: 0.62, garis: true }, { p: [54.6, -230.6, 62.6, -231.9], h: U - 0.16, jarak: 2.6, isi: 0.55, garis: true }, { p: [66.6, -232.7, 74.6, -234.3], h: U - 0.2, jarak: 2.6, isi: 0.6, garis: true }, { p: [75.6, -234.5, 83.6, -236.7], h: U - 0.27, jarak: 2.6, isi: 0.7, garis: true }, { p: [84.6, -237, 105, -243.6], h: U - 0.32, jarak: 2.6, isi: 0.38, garis: true },
  // on both sides of the western arm of Jalan Skanda
  { p: [-49.4, -236, -42.9, -243], h: -0.82, jarak: 4.7, isi: 0.95 }, { p: [-53.6, -239.6, -47.4, -246.9], h: -0.86, jarak: 4.7, isi: 0.9 },
  // Parkir Seni Rupa, nose to the lawn; the bays east of Labtek IX; the neighbour's car park beyond the wall
  { p: [135.1, -211, 135.1, -161], h: Math.PI, jarak: 2.5, isi: 0.74 }, { p: [203.75, -68.2, 203.75, -49.4], h: 0, jarak: 2.37, isi: 0.8 }, { p: [203.4, -49.4, 203.4, -34.5], h: 0, jarak: 2.48, isi: 0.65 },
  { p: [222, -65.2, 243, -65], h: U, jarak: 2.8, isi: 0.75 }, { p: [243, -88, 243, -67], h: 0, jarak: 2.7, isi: 0.75 }, { p: [214.6, -72.4, 223, -72.4], h: U, jarak: 2.7, isi: 0.9 },
  // singles along the campus roads
  { p: [121.8, 296, 121.8, 324], h: U, jarak: 9, isi: 0.7 }, { p: [-101.6, 145.35, -66.6, 145.35], h: 0, jarak: 5, isi: 0.72 }, { p: [-236.2, 157, -236.2, 176], h: U, jarak: 6, isi: 0.75 }, { p: [-137, 145.35, -117, 145.35], h: 0, jarak: 5.4, isi: 0.8 }, { p: [-186.2, 111.9, -173.2, 111.9], h: S, jarak: 2.6, isi: 0.9 }, { p: [54, 500, 54, 480], h: 0, jarak: 2.6, isi: 0.8 }, { p: [43, 512, 43, 488], h: Math.PI, jarak: 2.6, isi: 0.7 }
]
const MOTOR: ReadonlyArray<Baris> = [
  { p: [-58, 145.7, -52.6, 145.7], h: U, jarak: 0.8, isi: 0.75 }, { p: [-43, 145.7, -28, 145.7], h: U, jarak: 0.75, isi: 0.45 }, { p: [-68.2, 260, -68.2, 271.2], h: 0, jarak: 0.7, isi: 0.55 },
  { p: [-208, 354.3, -162, 352.8], h: S, jarak: 0.62, isi: 0.93 }, { p: [151, 288.2, 163, 288.2], h: U, jarak: 0.62, isi: 0.9 }, { p: [151, 284.6, 163, 284.6], h: S, jarak: 0.62, isi: 0.85 }, { p: [-190.5, 100.5, -190.5, 108.5], h: 0, jarak: 0.64, isi: 0.8 },
  { p: [71.4, 188, 71.4, 214], h: 0, jarak: 0.64, isi: 0.86 }, { p: [-148.4, 56, -148.4, 70], h: 0, jarak: 0.64, isi: 0.8 },
  { p: [-41.2, -303, -41.3, -325.4], h: 0, jarak: 0.72, isi: 0.82 }, { p: [24.4, -228.9, 31, -229.3], h: S, jarak: 0.72, isi: 0.85 }, { p: [-14.6, -239.4, -7.4, -239.2], h: U, jarak: 0.72, isi: 0.6 },
  { p: [-60, 412, -52, 408], h: U, jarak: 0.64, isi: 0.8 },
  // Jalan VI, the pavement by Labtek IX C, the motorcycles' own park behind Parkir Seni Rupa
  { p: [148.6, -24.1, 156.2, -24.1], h: U, jarak: 0.74, isi: 0.75 }, { p: [168.2, -24.1, 191.6, -24.1], h: U, jarak: 0.74, isi: 0.7 }, { p: [193.6, -45.5, 193.6, -30.4], h: 0, jarak: 0.74, isi: 0.62 }, { p: [161.7, -203, 161.7, -186], h: 0, jarak: 0.64, isi: 0.82 }, { p: [166.5, -203, 166.5, -186], h: Math.PI, jarak: 0.64, isi: 0.78 }, { p: [176.1, -147.2, 176.1, -119.6], h: Math.PI, jarak: 0.68, isi: 0.8 },
  // the motorcycle park in the south-western corner and the covered lane beside it
  { p: [-209, -172.5, -204.4, -226], h: 0, jarak: 0.78, isi: 0.5 }, { p: [-201.2, -172.5, -200.4, -228], h: 0, jarak: 0.78, isi: 0.5 }, { p: [-198.7, -172.5, -197.9, -228], h: Math.PI, jarak: 0.78, isi: 0.45 }, { p: [-191, -172.5, -190.4, -228], h: Math.PI, jarak: 0.78, isi: 0.6 }, { p: [-179.4, -180.6, -179.4, -221], h: 0, jarak: 0.76, isi: 0.8 },
  // on the mossy apron before the chamfered door of Fisika
  { p: [-177.1, 9.9, -183.2, 4.6], h: 2.3, jarak: 0.72, isi: 0.95 },
  // on the bars painted along Jalan III
  { p: [12, 11.75, 23.5, 12], h: S, jarak: 0.9, isi: 0.62 }, { p: [-93.9, 9.7, -89.6, 9.75], h: S, jarak: 0.82, isi: 0.7 }, { p: [-68.4, 9.7, -56.6, 9.9], h: S, jarak: 0.82, isi: 0.55 }
]
/** Kendaraan yang letaknya terbaca satu per satu di foto dan citra: x, y, arah, ragam di BENTUK (−1: minibus), warna. */
const SATUAN: ReadonlyArray<readonly [number, number, number, number, number]> = [
  // the block-paved car park south-west of the courts, the white minibus on the dry grass beside it
  [-69.7, -92.1, U, 0, 0x2a2d31], [-67.2, -91.9, S, 2, 0x17181a], [-62.1, -92.2, U, 4, 0xe9e9e6], [-69.6, -102.6, S, 0, 0xe9e9e6], [-64.6, -102.5, S, 5, 0x34373c], [-57.2, -102.6, U, 3, 0x17181a], [-54.7, -102.5, S, 0, 0xe9e9e6], [-52.1, -102.4, S, 1, 0x9b1f24], [-49.7, -102.3, S, 4, 0xb4b8ba], [-37.1, -91.5, 2.61, -1, 0xe9e9e4],
  // the bays and the kerb of the eastern road
  [75, -32.5, 0, 1, 0xa3231f], [75, -35.05, Math.PI, 2, 0x1b1c1e], [74.9, -39.9, 0, 6, 0xe9e9e6], [74.8, -42.55, Math.PI, 5, 0xb9bcba], [74.75, -45, Math.PI, 2, 0x7b7f82], [65.6, -39.8, 0, 0, 0xa4a8ab], [65.6, -45.2, Math.PI, 2, 0x22365a],
  // the little car park west of Teknik Sipil (satellite image of 2024)
  [-175, -103.6, 0, 5, 0x17181a], [-175, -106.2, Math.PI, 0, 0x34373c], [-175, -108.8, 0, 3, 0xa4a8ab], [-175.1, -111.3, Math.PI, 1, 0xe9e9e6],
  // before the gallery of Fisika, as photographed
  [-128.1, 9.4, U, 0, 0xc3c7ca], [-132.7, 8.9, S, 3, 0x7c7f86],
  // slanted bays on Jalan III
  [-30.5, 11.1, 2.014, 1, 0xa4a8ab], [-25.2, 11.1, 2.014, 4, 0xe9e9e6], [-19.9, 11, 2.014, 3, 0x22365a], [-17.7, 11.8, -1.128, 0, 0x2f3b45], [-120.4, 10, 0.965, 1, 0xe9e9e6], [-108.4, 10, 0.965, 0, 0xa4a8ab], [32.4, 13.1, 1.95, 0, 0x17181a], [37.8, 13.2, 1.95, 2, 0xe9e9e6],
  // the crossing before GKU Timur, the slanted bays beside it, the bend south of Labtek IX, a yard by the southern lawn
  [178.6, 19.35, 0, 0, 0xe9e9e6], [184, 19.4, Math.PI, 3, 0x34373c], [200.6, 7.7, -0.65, 1, 0xe9e9e6], [200.5, 1.9, -0.65, 0, 0xa4a8ab], [200.9, -6.4, 2.49, 2, 0x17181a], [180.6, -101.2, 0.62, 0, 0xe9e9e6], [186.6, -100.2, 0.6, 3, 0x34373c], [146.6, -173.2, U, 4, 0xe9e9e6],
  // before both halls, as they stood on the day of the photographs
  [-30.5, -154.1, S, 0, 0x2b2d32], [-34.35, -154.6, S, 0, 0xb4b7b8], [-37.2, -154.4, S, 1, 0xe9e9e6], [32.7, -145, S, 2, 0xeeeeec], [27.3, -146.2, U, 2, 0xe9e9e6], [39.6, -146.7, U, 4, 0xeeeeec], [39.2, -158, 0.03, 3, 0xe9e9e6], [34, -158, 0.03, 1, 0xdcdcd8]
]
const WARNA_MOBIL: ReadonlyArray<readonly [number, number]> = [[0xe9e9e6, 0.34], [0xa4a8ab, 0.2], [0x17181a, 0.17], [0x34373c, 0.11], [0x8f1f22, 0.07], [0x22365a, 0.04], [0x6b5a48, 0.04], [0xc8b89a, 0.03]]
/** Papan trayek di puncak kaca depan van: letak kaki papan dan condongnya. */
const ANGKOT_KACA = { x: 1.17, z: 1.6, miring: 0.84 }
const WARNA_MOTOR = [0x1a1b1d, 0x1a1b1d, 0xb3222a, 0xdedfdd, 0x1f4fa0, 0x5a5e63, 0x8a8f94, 0x7a2230, 0x2d6b5e]

/** ?pameran: satu dari tiap bentuk mobil di lapangan Saraga, dari depan dan dari belakang. */
export function pamerMobil(l: Lahan) {
  const semua = [...BENTUK, ...ANGKOT.map((x) => x.bentuk)].map(bentukMobil), w = [0xe9e9e6, 0x8f1f22, 0x34373c, 0xa4a8ab, 0x17181a, 0xe9e9e6, 0xa4a8ab, 0x2c7a48, 0x2c7a48, 0x2a5ca8]
  semua.push(trukBoks()); w.push(0x1f2f9a)
  semua.forEach((m, i) => { for (const [y, h] of [[489, -1.05], [481, 2.2]] as const) { const x = -108 + i * 5; l.mobil.push({ m, w: w[i]!, x, y, z: l.z(x, y), h }) } })
}

/** Taruh semua kendaraan. `ambil` memberi jaring untuk petak tempatnya: badan (tampak jauh) dan rincian. */
export function kendaraan(l: Lahan, ambil: (x: number, y: number, rinci: boolean) => Jaring, ringkas = false) {
  const a = seeded(2025), m = BENTUK.map(bentukMobil), angkot = ANGKOT.map((x) => ({ ...x, k: bentukMobil(x.bentuk) })), truk = trukBoks(), mt = bentukMotor().map((x, i): Mobil => {
    const j = new Jaring()
    j.salin(x.badan.potongan()); j.salin(x.rinci.potongan())
    return { jauh: ringkas ? motorBalok(i === 2) : motorJauh(i === 2), dekat: j, kaca: new Jaring(), plat: [0, 0, 0, 0], rombongan: true }
  })
  const garis: Cat = { b: B.polos, w: 0xd6d3c9, k: 0.7, r: 0.95 }
  const platPutih: Cat = { b: B.polos, w: 0xecece6, k: 0.2, r: 0.7 }, platHitam: Cat = { b: B.polos, w: 0x131314, k: 0.2, r: 0.7 }, platKuning: Cat = { b: B.polos, w: 0xd9b01f, k: 0.25, r: 0.7 }, HURUF = "ABCDEFGHJKLMNPQRSTUVWXYZ"
  const huruf = () => HURUF[Math.floor(a() * HURUF.length)]!, nomorAcak = () => `${["D", "D", "D", "D", "D", "B", "B", "F", "Z", "T"][Math.floor(a() * 10)]!} ${1000 + Math.floor(a() * 8999)} ${huruf()}${huruf()}${a() < 0.6 ? huruf() : ""}`
  /** Pelat nomor setengah lebar `w`, setengah tinggi `t`, menghadap −y bingkainya. */
  const nomor = (r: Jaring, x: number, y: number, h: number, z: number, w: number, t: number, teks: string, dasar: Cat) => {
    if (ringkas) return
    r.di(x, y, h, z); r.kotak(-w, 0, -t, w, 0.006, t, dasar, "")
    tulis(r, teks, 0, -t * 0.42, t, dasar === platHitam ? platPutih : platHitam, { rata: "tengah", tebal: 0, y: -0.002, lebar: Math.min(0.95, (w * 1.75) / lebarTulisan(teks, t)) })
  }
  const pasang = (k: Mobil, w: number, x: number, y: number, h: number, xp: number, yp: number, plat: Cat | null) => {
    const r = ambil(xp, yp, true), z = l.z(x, y) + 0.004
    l.mobil.push({ m: k, w, x, y, z, h })
    if (!plat) return
    const teks = nomorAcak()
    for (const [px, pz, balik] of [[k.plat[0], k.plat[1], 1], [k.plat[2], k.plat[3], -1]] as const) nomor(r, x + Math.cos(h) * px, y + Math.sin(h) * px, h + (balik * Math.PI) / 2, z + pz, 0.215, 0.0675, teks, plat)
  }
  /** Satu mobil dengan warna, jenis dan pelat nomornya sendiri. */
  const taruhMobil = (x: number, y: number, h: number, xp: number, yp: number, bernomor: boolean) => {
    let u = a(), w = WARNA_MOBIL[0]![0]
    for (const [c, p] of WARNA_MOBIL) { if (u < p) { w = c; break } u -= p }
    pasang(m[Math.min(m.length - 1, Math.floor(Math.pow(a(), 1.1) * m.length))]!, w, x, y, h, xp, yp, bernomor ? (a() < 0.55 ? platPutih : platHitam) : null)
  }
  /** Angkot dengan trayeknya di kaca depan; pelat angkutan umum kuning. */
  const taruhAngkot = (jenis: number, x: number, y: number, h: number) => {
    const g = ANGKOT_KACA, k = angkot[jenis]!, r = ambil(x, y, true), teks = k.trayek[Math.floor(a() * k.trayek.length)]!, z = l.z(x, y) + 0.004
    pasang(k.k, k.w, x, y, h, x, y, platKuning); r.di(x + Math.cos(h) * g.x, y + Math.sin(h) * g.x, h + Math.PI / 2, z + g.z)
    const c = Math.cos(g.miring), s = Math.sin(g.miring); r.bidang([[-0.46, 0, 0], [0.46, 0, 0], [0.46, 0.13 * s, 0.13 * c], [-0.46, 0.13 * s, 0.13 * c]], platPutih); tulis(r, teks, 0, 0.035, 0.062, merah, { rata: "tengah", tebal: 0, y: 0.018, condong: g.miring, lebar: Math.min(1, 0.84 / lebarTulisan(teks, 0.062)) })
  }
  for (const b of PARKIR) {
    const [x0, y0, x1, y1] = b.p, L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / (b.jarak ?? 2.5))), dx = (x1 - x0) / L, dy = (y1 - y0) / L, fx = Math.cos(b.h), fy = Math.sin(b.h)
    for (let i = 0; i < n; i++) {
      const s = ((i + 0.5) / n) * L, x = x0 + dx * s, y = y0 + dy * s
      if (a() > b.isi) continue
      const mundur = a() < 0.35 ? Math.PI : 0, e = (a() - 0.5) * 0.35, h = b.h + mundur + (a() - 0.5) * 0.05
      taruhMobil(x + fx * e, y + fy * e, h, x, y, true)
    }
    if (b.garis) for (let i = 0; i <= n; i++) { const s = (i / n) * L, x = x0 + dx * s, y = y0 + dy * s; l.garis([[x - fx * 2.4, y - fy * 2.4], [x + fx * 2.4, y + fy * 2.4]], 0.1, garis, null, { lapis: "aspal" }) }
  }
  // along the streets: parked at the kerb of Jl. Ganesha and Jl. Skanda, and on their way down Dago and Taman Sari
  const mobilDi = (x: number, y: number, h: number) => taruhMobil(x, y, h, x, y, Math.abs(x) < 300 && Math.abs(y + 220) < 60)
  const tepi = (p: ReadonlyArray<Xy>, d: number, jarak: number, isi: number, balik: boolean, boleh: (x: number, y: number) => boolean, umum: ReadonlyArray<number> = []) => sepanjang(geser(p, d), jarak, (x, y, g) => {
    if (a() < isi && boleh(x, y) && [-2.4, 0, 2.4].every((e) => l.tanah.lapisDi(x + Math.cos(g) * e, y + Math.sin(g) * e) === "aspal")) { const px = x + (a() - 0.5) * 0.12, py = y + (a() - 0.5) * 0.12, h = g + (balik ? Math.PI : 0) + (a() - 0.5) * 0.05; if (umum.length > 0 && a() < 0.24) taruhAngkot(umum[Math.floor(a() * umum.length)]!, px, py, h); else mobilDi(px, py, h) }
  })
  for (const r of OSM_CAMPUS.roads) {
    if (r.n === "Jalan Ganesha" && r.p.length > 5) for (const s of [-1, 1]) { const seberang = geser(r.p, s * 3.7)[0]![1] < r.p[0]![1]; tepi(r.p, s * 3.7, 5.6, 0.62, s > 0, (x) => seberang ? x < -52 || (x > 110 && x < 262) : (x < -52 || (x > -45 && x < -27)) || (x > 28 && x < 262)) }
    if (r.n === "Jalan Skanda" && r.p.length > 4) for (const s of [-1, 1]) tepi(r.p, s * 2.1, 5.7, s > 0 ? 0.8 : 0.4, false, (_x, y) => y > -379 && (s > 0 ? y < -246 && !(y < -300 && y > -328) : y < -262))
  }
  for (const p of DAGO) for (const s of [-1, 1]) tepi(p, s * 1.45, 23, 0.55, false, (x, y) => Math.abs(x) < 440 && y > -500 && y < 740, [0])
  for (const s of [-1, 1]) tepi(TAMANSARI, s * 1.9, 41, 0.5, s > 0, () => true, [1, 1, 2])
  // the blue box truck that delivers to GKU Barat in the photograph
  pasang(truk, 0x1f2f9a, -168.4, 112.9, -0.86, -168.4, 112.9, platKuning)
  // and the white one in the parking lane of Jalan E
  pasang(truk, 0xe4e5e2, -151.25, 161.2, U, -151.25, 161.2, platKuning)
  const minibus = bentukMobil(MINIBUS)
  for (const [x, y, h, i, w] of SATUAN) pasang(i < 0 ? minibus : m[i]!, w, x, y, h, x, y, a() < 0.55 ? platPutih : platHitam)
  for (const b of MOTOR) {
    const [x0, y0, x1, y1] = b.p, L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / b.jarak!), dx = (x1 - x0) / L, dy = (y1 - y0) / L
    for (let i = 0; i < n; i++) {
      if (a() > b.isi) continue
      const s = ((i + 0.5) / n) * L, x = x0 + dx * s, y = y0 + dy * s, u = a(), k = mt[u < 0.38 ? 0 : u < 0.62 ? 1 : u < 0.76 ? 2 : 3]!, px = x + (a() - 0.5) * 0.14, py = y + (a() - 0.5) * 0.14, h = b.h + (a() - 0.5) * 0.16, w = WARNA_MOTOR[Math.floor(a() * WARNA_MOTOR.length)]!
      l.mobil.push({ m: k, w, x: px, y: py, z: l.z(px, py) + 0.004, h }); nomor(ambil(x, y, true), px + Math.cos(h) * PELAT_MOTOR[0] - Math.sin(h) * PELAT_MOTOR[1], py + Math.sin(h) * PELAT_MOTOR[0] + Math.cos(h) * PELAT_MOTOR[1], h - Math.PI / 2, l.z(px, py) + PELAT_MOTOR[2], 0.128, 0.053, nomorAcak(), a() < 0.5 ? platPutih : platHitam)
    }
    l.garis([[x0, y0], [x1, y1]].map(([x, y]) => [x! - Math.cos(b.h) * 1.15, y! - Math.sin(b.h) * 1.15] as const), 0.1, garis, null, { lapis: "aspal" })
  }
}
