/**
 * Halaman di timur Labtek VII dan VIII: teras berpelat putih di atas pilar batu, halaman satu lantai di bawahnya, tanjakan
 * berpagar ke jalan, tembok putih rendah, dan pelataran di muka GKU Timur. Ukurannya dari foto A2613-ITB-Labtek_VIII_3 dan
 * _4 yang kameranya dipecahkan balik, dan denahnya dari ortofoto 2016. Halaman bawah Labtek VII ditiru dari kembarannya.
 */
import { seeded } from "../../geo.ts"
import { B, type Cat, type V3 } from "../gedung/tukang.ts"
import { kacaGelap, kusenHitam } from "../gedung/unsur.ts"
import type { Xy } from "../../types.ts"
import type { Lahan } from "./lahan.ts"

/** Lantai halaman bawah, teras Labtek VIII dan VII, dan dek di antara keduanya (m dari DATUM). */
const BAWAH = 2.9, BAWAH7 = 3.3, T8 = 7.52, T7 = 7.87, DEK = 7.8
/** Garis tembok putih di tepi trotoar; di antara titik ke-3 dan ke-4 tanjakan masuk. */
const TEMBOK: ReadonlyArray<Xy> = [[121.2, 41.2], [120.3, 50], [119.25, 61], [119.2, 69.4], [119.35, 73.5], [119.6, 76], [119.95, 87.7], [120.3, 98]]
const TANJAK = { y0: 69.4, y1: 73.5, x0: 112.6, x1: 120.6 } as const
const antara = (v: number, x: ReadonlyArray<number>, y: ReadonlyArray<number>) => { if (v <= x[0]!) return y[0]!; for (let i = 1; i < x.length; i++) if (v <= x[i]!) return y[i - 1]! + ((y[i]! - y[i - 1]!) * (v - x[i - 1]!)) / (x[i]! - x[i - 1]!); return y[y.length - 1]! }
const xTembok = (y: number) => antara(y, TEMBOK.map((p) => p[1]), TEMBOK.map((p) => p[0]))
/** Jalur kendaraan yang menukik dari Jalan III, dan kedua tangga di lereng rumput. */
const lajur = (y: number) => antara(y, [41.2, 44, 57, 60], [5.62, 5.3, 3.1, BAWAH]), undak = (y: number) => antara(y, [45, 53.2], [5.88, BAWAH])

/** Tinggi lantai halaman bawah, atau null di luarnya. */
export function lantaiTimur(x: number, y: number): number | null {
  if (x < 84 || x > 121.7 || y < 41.2 || y > 130.2) return null
  if (x > 112.6 && y > 103.6) return x < 121.2 && (y < 118 || y > 121.7) ? BAWAH7 : null
  if (y > 87.7) return null
  if (x > antara(y, [41.2, 50, 53.2], [116.6, 115.75, 109.85])) return x < xTembok(y) ? lajur(y) : null
  if (y > 53.2 && y < 59.6) return BAWAH
  if (y >= 59.6 && y < 82.9 && x > 105.2) return BAWAH
  return y >= 44.9 && y <= 53.2 && ((x > 106.4 && x < 109.6) || x < 87) ? undak(y) : null
}

/** Pohon dari kedua foto dan citra 2024; kotak tempat pohon data dibuang. */
export const TATA_ULANG_TIMUR: ReadonlyArray<readonly [number, number, number, number]> = [[110.5, 41, 131.5, 101], [130, 60, 150, 100]]
export const POHON_TIMUR: ReadonlyArray<readonly [number, number, number, number, string, number?]> = [
  [122.3, 75.2, 6.1, 12.4, "rindang", 3], [123.9, 67.5, 3.7, 12.2, "senja"], [122.2, 58.6, 4.6, 7.6, "rindang", 5], [121.9, 50.4, 4.4, 8, "rindang", 4], [120.9, 88.3, 4.3, 10.6, "rindang", 5], [121, 96.6, 4.3, 27.5, "tusam", 0], [124, 99.2, 2.2, 5.8, "gersang", 2], [150.4, 66.6, 7, 14, "rindang", 4], [140.6, 66.9, 3.2, 7.5, "kecil", 1]
]

const putih: Cat = { b: B.plester, w: 0xe9e6dc, k: 0.7 }, putihKusam: Cat = { b: B.plester, w: 0xd8d4c8, k: 0.9 }, semen: Cat = { b: B.beton, w: 0xa39d92, k: 0.75 }, langit: Cat = { b: B.plester, w: 0xaaa598, k: 0.6 }, lantaiTeras: Cat = { b: B.keramik, w: 0x8d877c, k: 0.5 }, dakTua: Cat = { b: B.dak, w: 0x6b665d, k: 0.85 }
const cokelat: Cat = { b: B.polos, w: 0x5f463c, k: 0.45, r: 0.85 }, hitam: Cat = { b: B.polos, w: 0x24262a, k: 0.3, r: 0.7 }, rel: Cat = { b: B.polos, w: 0xd4d3cc, k: 0.5, r: 0.7 }

export function halamanTimur(l: Lahan) {
  const t = l.di(0, 0, 0, 0), j = t.kulit, a = seeded(1888), Z = (x: number, y: number) => l.tanah.medan.tinggi(x, y)
  /** Dinding penahan yang menghadap ke kiri arah p→q, dari lantai `bawah` sampai `atas`. */
  const tahan = (p: Xy, q: Xy, bawah: (x: number, y: number) => number, atas: (x: number, y: number) => number, c: Cat) => {
    const n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.4)), P = (i: number): Xy => [p[0] + ((q[0] - p[0]) * i) / n, p[1] + ((q[1] - p[1]) * i) / n]
    for (let i = 0; i < n; i++) { const u = P(i), v = P(i + 1); j.bidang([[v[0], v[1], bawah(...v) - 0.1], [u[0], u[1], bawah(...u) - 0.1], [u[0], u[1], atas(...u)], [v[0], v[1], atas(...v)]], c) }
  }
  /** Dinding ruang bawah berjendela gelap; x sepanjang p→q, −y ke luar. */
  const ruang = (p: Xy, q: Xy, z0: number, z1: number, awal = 0) => t.dalam(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0]), 0, () => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1])
    t.dinding(0, L, z0 - 0.1, z1, putihKusam, t.jajar(0.4 + awal, L - 0.4, 3, 2.3, (u, v, i) => i % 4 === 2 ? { a: u + 0.5, b: v - 0.6, z0, z1: z0 + 2.2, d: 0.14, pintu: { b: B.papan, w: 0x4b4038, k: 0.3 } } : { a: u, b: v, z0: z0 + 1, z1: z0 + 2.7, d: 0.14, kaca: { ...kacaGelap, nyala: 0.6 }, kusen: { cat: kusenHitam, kolom: 3, baris: [0.7] }, lt: z0 })); t.kulit.kotak(0, -0.02, z0, L, 0, z0 + 0.35, { b: B.plester, w: 0x6b675f, k: 0.8 }, "nk")
  })
  /** Pilar batu yang melebar ke bawah, dengan bak beton berbentuk piramida terbalik di mukanya. */
  const pilar = (x: number, y: number, z0: number, zt: number, bak: "t" | "s" | null) => {
    t.kolomBatu(x, y, z0 - 0.1, zt - 1.35, 0.98, 0.64, 0x77726a, 1.7)
    if (!bak) return
    t.dalam(bak === "t" ? x + 1.1 : x, bak === "t" ? y : y - 1.1, bak === "t" ? Math.PI / 2 : 0, 0, () => {
      const w = 0.86, y0 = -1.05, y1 = 0.12, zb = zt - 0.62, u: V3 = [0, -0.35, zt - 1.3]
      t.kulit.kotak(-w, y0, zb, w, y1, zt + 0.06, putih, "a"); t.kulit.poligon([[-w + 0.1, y0 + 0.1], [w - 0.1, y0 + 0.1], [w - 0.1, y1], [-w + 0.1, y1]], zt + 0.065, { b: B.tanah, w: 0x4a3f33, k: 0.3 })
      const c: ReadonlyArray<V3> = [[-w, y0, zb], [w, y0, zb], [w, y1, zb], [-w, y1, zb]]; for (let i = 0; i < 4; i++) t.kulit.bidang([u, c[(i + 1) % 4]!, c[i]!], putihKusam)
      for (let i = 0; i < 4; i++) t.juntai(a, -0.6 + i * 0.4, -0.6, zt + 0.12, 0.34, 0.3, 0.45, 20, a() < 0.3 ? [0x5b3a4c, 0x4a3340] : [0x55703a, 0x6b7f3f], 0.04, "lebar")
    })
  }
  const pagar = (p: V3, q: V3, h = 1.18) => t.terali(p, q, h, cokelat, 3, 1.9, 0.034, false)

  // ------------------------------------------------ the yard under Labtek VIII: floor, lane, retaining walls, rooms
  const semenLantai: Cat = { b: B.beton, w: 0x8f897d, k: 0.85 }, aspalTua: Cat = { b: B.aspal, w: 0x5d5a55, k: 0.7 }
  j.poligon([[84.1, 53.2], [109.85, 53.2], [109.85, 82.9], [105.2, 82.9], [105.2, 59.6], [84.1, 59.6]], BAWAH, semenLantai); j.poligon([[109.85, 60], [119.4, 60], [119.2, 69.5], [119.95, 87.7], [109.85, 87.7]], BAWAH, aspalTua); j.poligon([[109.85, 53.2], [115.4, 53.2], [115.4, 60], [109.85, 60]], BAWAH, semenLantai)
  for (const [y0, y1] of [[41.2, 44], [44, 50.5], [50.5, 57], [57, 60]] as const) { const w = (y: number) => antara(y, [41.2, 50, 53.2, 60], [116.6, 115.75, 115.4, 115.4]); j.bidang([[w(y0), y0, lajur(y0)], [xTembok(y0), y0, lajur(y0)], [xTembok(y1), y1, lajur(y1)], [w(y1), y1, lajur(y1)]], aspalTua) }
  const dasar = (_x: number, y: number) => lajur(y), rata = () => BAWAH
  for (let i = 0; i < 6; i++) tahan(TEMBOK[i]!, TEMBOK[i + 1]!, dasar, (x, y) => Z(x + 0.6, y) + 0.1, putihKusam)
  tahan([115.4, 53.2], [115.75, 50], dasar, (x, y) => Z(x - 1, y) + 0.12, semen); tahan([115.75, 50], [116.6, 41.2], dasar, (x, y) => Z(x - 1, y) + 0.12, semen)
  tahan([109.85, 87.7], [109.85, 82.9], rata, () => DEK - 0.3, putihKusam); tahan([119.95, 87.7], [109.85, 87.7], rata, () => 7.4, putihKusam); tahan([109.85, 82.9], [105.2, 82.9], rata, () => DEK - 0.3, putihKusam)
  tahan([84.1, 59.6], [84.1, 53.2], rata, () => T8, putihKusam)
  ruang([84.1, 59.6], [105.2, 59.6], BAWAH, T8 - 0.5); ruang([105.2, 59.6], [105.2, 82.9], BAWAH, T8 - 0.5, 0.6)
  // steps down the bank from the car park between white rails, a second flight at the western end
  for (const [x0, x1] of [[106.4, 109.6], [84.1, 87]] as const) {
    const n = 18, y0 = 45, d = 8.2 / n
    for (let i = 0; i < n; i++) { const z = undak(y0 + (i + 0.5) * d); t.kulit.kotak(x0, y0 + i * d, z - 0.5, x1, y0 + (i + 1) * d, z, { b: B.beton, w: i % 2 ? 0xa39d92 : 0x99938a, k: 0.7 }, "k") }
    for (const x of [x0, x1]) { for (const h of [0.45, 0.86]) t.kulit.pipa([[x, 45, 5.95 + h], [x, 53.2, BAWAH + h + 0.05]], 0.026, 7, rel, false); for (let i = 0; i <= 5; i++) { const y = 45 + i * 1.64; t.kulit.silinder(x, y, undak(y) - 0.3, undak(y) + 0.95, 0.05, 0.05, 10, putih) } }
  }
  for (const [x0, x1] of [[87, 106.4], [109.6, 115.4]] as const) t.kulit.balok([x0, 53.24, BAWAH + 0.02], [x1, 53.24, BAWAH + 0.02], 0.16, 0.24, semen)

  // ------------------------------------------------ the terrace: a white-edged slab on battered stone piers
  t.pelat([[84.1, 55.1], [112.7, 55.1], [112.7, 81.9], [105.2, 81.9], [105.2, 59.6], [84.1, 59.6]], T8 - 0.55, T8, lantaiTeras, putih, langit)
  for (let k = 0; k <= 4; k++) pilar(111.4, 56.5 + k * 6, BAWAH, T8, "t")
  for (let x = 87.05; x < 110; x += 6) pilar(x, 56.1, BAWAH, T8, "s")
  const tepiT = 112.55
  { const y = [55.2, 57.6, 61.6, 63.6, TANJAK.y0 - 0.1]; pagar([tepiT, y[1]!, T8], [tepiT, y[2]!, T8]); pagar([tepiT, y[3]!, T8], [tepiT, 67.5, T8]); pagar([tepiT, 75.6, T8], [tepiT, 79.5, T8]) }
  for (let x = 88.2; x < 110; x += 6) pagar([x, 55.25, T8], [x + 3.7, 55.25, T8])
  // the ramp to the crossing, white cheeks and brown rails on both sides
  {
    const { y0, y1, x0, x1 } = TANJAK, zb = Z(x1 + 0.6, 71.5) + 0.02
    j.bidang([[x0, y0, T8], [x1, y0, zb], [x1, y1, zb], [x0, y1, T8]], dakTua); j.bidang([[x0, y1, T8 - 0.45], [x1, y1, zb - 0.45], [x1, y0, zb - 0.45], [x0, y0, T8 - 0.45]], langit)
    for (const y of [y0, y1]) { t.kulit.balok([x0, y, T8 - 0.15], [x1, y, zb - 0.15], 0.2, 0.7, putih, true); for (const h of [0.5, 0.82, 1.14]) t.kulit.pipa([[x0, y, T8 + h], [x1 - 0.2, y, zb + h]], 0.034, 7, cokelat); for (let i = 0; i <= 4; i++) { const x = x0 + 0.1 + i * 1.92, z = T8 + ((zb - T8) * (x - x0)) / (x1 - x0); t.kulit.kotak(x - 0.07, y - 0.07, z, x + 0.07, y + 0.07, z + 1.3, cokelat) } }
    for (const x of [115.4, 118]) t.kulit.kotak(x - 0.15, y0 + 0.4, BAWAH - 0.1, x + 0.15, y1 - 0.4, T8 - 0.7, putihKusam, "ka")
  }

  // ------------------------------------------------ the deck between the two buildings, level with their ground floors
  const dek: ReadonlyArray<Xy> = [[105.4, 81.9], [109.85, 81.9], [109.85, 87.6], [115.6, 87.6], [115.6, 104.9], [111.8, 104.9], [111.8, 102.4], [105.4, 102.4]]
  t.pelat(dek, DEK - 0.6, DEK, dakTua, putih, langit); t.kulit.kotak(105.6, 83, 7, 111.6, 102, DEK - 0.55, putihKusam, "ka"); t.kulit.kotak(111.6, 87.9, 7, 115.3, 104.6, DEK - 0.55, putihKusam, "ka")
  for (const [p, q] of [[dek[1], dek[2]], [dek[2], dek[3]], [dek[3], dek[4]], [dek[6], dek[7]], [dek[7], dek[0]]] as const) {
    const u = p!, v = q!, L = Math.hypot(v[0] - u[0], v[1] - u[1]), n = Math.max(1, Math.round(L / 2.95)), ux = (v[0] - u[0]) / L, uy = (v[1] - u[1]) / L, P = (s: number, z: number): V3 => [u[0] + ux * s - uy * 0.2, u[1] + uy * s + ux * 0.2, z]
    for (let i = 0; i <= n; i++) { const s = Math.min(L - 0.2, Math.max(0.2, (i * L) / n)); t.kulit.balok(P(s, DEK - 0.05), P(s, DEK + 1.32), 0.14, 0.16, { b: B.beton, w: 0xa89f8f, k: 0.8 }, true) }
    for (const h of [0.42, 0.8, 1.18]) t.kulit.pipa([P(0.2, DEK + h), P(L - 0.2, DEK + h)], 0.034, 7, cokelat, false)
  }
  for (let y = 84.5; y < 102; y += 3.2) t.rinci.kotak(105.6, y - 0.02, DEK, y < 87.6 ? 109.7 : 115.4, y + 0.02, DEK + 0.006, { b: B.dak, w: 0x55514a, k: 0.8 }, "ksnbt")

  // ------------------------------------------------ the same under the eastern end of Labtek VII, with a bridge to the pavement
  j.poligon([[112.6, 103.6], [121.2, 103.6], [121.6, 130.2], [112.6, 130.2]], BAWAH7, semenLantai)
  ruang([112.6, 103.6], [112.6, 130.2], BAWAH7, T7 - 0.5)
  tahan([112.6, 130.2], [121.6, 130.2], () => BAWAH7, (x, y) => Z(x, y + 0.8) + 0.12, putihKusam); tahan([121.2, 103.6], [112.6, 103.6], () => BAWAH7, (x, y) => Z(x, y - 0.8) + 0.12, putihKusam)
  t.pelat([[112.6, 103.4], [118.55, 103.4], [118.55, 130.4], [112.6, 130.4]], T7 - 0.55, T7, lantaiTeras, putih, langit)
  for (let k = 0; k <= 4; k++) pilar(117.3, 104.9 + k * 6, BAWAH7, T7, "t")
  for (const [y0, y1] of [[106, 109.8], [112, 115.8], [124, 127.8]] as const) pagar([118.45, y0, T7], [118.45, y1, T7])
  { const zb = Z(122.2, 119.8) + 0.02; j.bidang([[118.5, 118, T7], [121.6, 118, zb], [121.6, 121.7, zb], [118.5, 121.7, T7]], dakTua); j.bidang([[118.5, 121.7, T7 - 0.45], [121.6, 121.7, zb - 0.45], [121.6, 118, zb - 0.45], [118.5, 118, T7 - 0.45]], langit); for (const y of [118, 121.7]) { t.kulit.balok([118.5, y, T7 - 0.15], [121.6, y, zb - 0.15], 0.2, 0.7, putih, true); pagar([118.6, y, T7], [121.5, y, zb]) } }

  // ------------------------------------------------ the low white wall along the pavement, a thin rail on it
  const tinggiTembok = (y: number) => antara(y, [41, 65, 74, 80, 88, 98], [0.42, 0.42, 0.6, 0.65, 0.85, 0.9])
  const tembok = (p: Xy, q: Xy, h: (y: number) => number) => {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 2.6)), P = (i: number, d: number): V3 => { const x = p[0] + ((q[0] - p[0]) * i) / n, y = p[1] + ((q[1] - p[1]) * i) / n; return [x, y, Z(x + 0.7, y) + h(y) + d] }
    for (let i = 0; i < n; i++) { const u = P(i, 0), v = P(i + 1, 0); t.kulit.balok([u[0], u[1], u[2] - 0.55], [v[0], v[1], v[2] - 0.55], 0.2, 1.1, putih, true); t.kulit.pipa([P(i, 0.24), P(i + 1, 0.24)], 0.026, 7, cokelat, false); t.rinci.silinder(u[0], u[1], u[2] - 0.05, u[2] + 0.24, 0.02, 0.02, 8, cokelat, false) }
  }
  for (const i of [0, 1, 2, 4, 5, 6]) tembok(TEMBOK[i]!, TEMBOK[i + 1]!, tinggiTembok)
  tembok([121.4, 104], [121.6, 117.8], () => 0.7); tembok([121.6, 122], [121.8, 130], () => 0.7)
  // a white bench against it, bins by the ramp, the lamp in its kerbed bed
  { const z = Z(120.4, 78.5); t.kulit.kotak(120, 77.1, z + 0.4, 120.5, 79.8, z + 0.48, putih, ""); for (const y of [77.5, 79.4]) t.kulit.kotak(120.08, y - 0.08, z - 0.1, 120.42, y + 0.08, z + 0.4, putihKusam, "ka") }
  for (const [x, y, w, tutup] of [[122.9, 74, 0x3f6a4a, 0xb7b03c], [122.7, 74.8, 0x27364d, 0x1f2836]] as const) { const z = Z(x, y); t.kulit.kotak(x - 0.3, y - 0.3, z + 0.08, x + 0.3, y + 0.3, z + 0.98, { b: B.polos, w, k: 0.4, r: 0.7 }); t.kulit.kotak(x - 0.34, y - 0.33, z + 0.98, x + 0.34, y + 0.33, z + 1.06, { b: B.polos, w: tutup, k: 0.4, r: 0.7 }); for (const s of [-1, 1]) t.rinci.silinder(x - 0.2, y + s * 0.26, z, z + 0.18, 0.09, 0.09, 10, hitam) }
  { const x0 = 121.8, x1 = 123.7, y0 = 79.6, y1 = 84, z = Z(122.7, 82) + 0.2; for (const [p, q, r, s] of [[x0, y0, x1, y0 + 0.15], [x0, y1 - 0.15, x1, y1], [x0, y0, x0 + 0.15, y1], [x1 - 0.15, y0, x1, y1]] as const) t.kulit.kotak(p, q, z - 0.5, r, s, z, semen, "k") }
  { const x = 122.4, y = 81.2, z = Z(x, y); t.kulit.silinder(x, y, z, z + 2.3, 0.05, 0.04, 10, hitam); t.kulit.silinder(x, y, z + 2.3, z + 2.36, 0.12, 0.12, 14, hitam); t.kulit.silinder(x, y, z + 2.36, z + 2.6, 0.13, 0.13, 14, { b: B.polos, w: 0xf2efe2, k: 0.1, e: 0.8 }); l.terang(x, y, 2.5, 7, 0.8, 0xfff1da) }
  { const x = 120.9, y = 92.5, z = Z(x, y); t.kulit.silinder(x, y, z - 0.1, z + 10.6, 0.075, 0.05, 12, { b: B.polos, w: 0x8d8f8c, k: 0.4, r: 0.7, m: 0.2 }) }

  // ------------------------------------------------ before GKU Timur: grass pavers in a concrete grid, the verge, the assembly point
  const petak: Cat = { b: B.conblock, w: 0x646e48, k: 0.8 }, jalurB: Cat = { b: B.beton, w: 0xb9b3a4, k: 0.7 }
  l.persegi(136.1, 85.4, 152.9, 97.5, petak, { dz: 0.012, lapis: "conblock" }); for (let x = 136.3; x < 153; x += 3.3) l.garis([[x, 85.4], [x, 97.5]], 0.5, jalurB, null, { lapis: "conblock", dz: 0.022 }); for (let y = 85.6; y < 97.6; y += 2.95) l.garis([[136.1, y], [152.9, y]], 0.5, jalurB, null, { lapis: "conblock", dz: 0.026 })
  l.garis([[135.6, 80.6], [147.3, 80.6]], 0.11, { b: B.polos, w: 0xe2e0d8, k: 0.8, r: 0.95 }, [1.3, 0.7], { lapis: "aspal" })
  { const x0 = 132.9, x1 = 135, y0 = 91, y1 = 93.4, z = Z(134, 92) + 0.02; t.kulit.kotak(x0, y0, z - 0.3, x1, y1, z + 0.16, { b: B.keramik, w: 0x2d2d2e, k: 0.4 }, "k"); t.kulit.kotak(x0 + 0.2, y0 + 0.2, z, x1 - 0.2, y1 - 0.2, z + 0.24, putih, "k"); t.kulit.kotak(x0 + 0.45, y0 + 0.45, z, x1 - 0.45, y1 - 0.45, z + 0.27, { b: B.tanah, w: 0x5f4a3a, k: 0.3 }, "k") }
  { const x = 133.7, y = 89.7, z = Z(x, y); t.kulit.silinder(x, y, z - 0.1, z + 2.75, 0.035, 0.035, 10, { b: B.polos, w: 0x9a9c98, k: 0.4, r: 0.6, m: 0.3 }); t.dalam(x, y, Math.PI / 2, 0, () => { t.kulit.kotak(-0.33, -0.08, z + 2, 0.33, -0.04, z + 2.72, { b: B.polos, w: 0x1c7a5a, k: 0.2, r: 0.6 }, ""); t.kulit.kotak(-0.33, -0.08, z + 1.78, 0.33, -0.04, z + 1.96, { b: B.polos, w: 0xe0a62a, k: 0.2, r: 0.6 }, ""); for (const [u, v] of [[-0.12, 2.36], [0, 2.42], [0.12, 2.36]] as const) { t.rinci.dalam(u, -0.082, z + v, 0.035, 12, putih); t.rinci.kotak(u - 0.035, -0.084, z + v - 0.16, u + 0.035, -0.081, z + v - 0.04, putih, "") }; t.rinci.kotak(-0.24, -0.084, z + 2.08, 0.24, -0.081, z + 2.13, putih, "") }) }
  // the round bush full of red flowers at the corner of the stalls, lilies along the verge
  t.perdu(a, 134.3, 86.8, Z(134.3, 86.8), 2.55, 3.8, [0x3f5c2a, 0x4d6d30, 0x35502a], { jenis: "lebar", bunga: { lapis: "hati", w: [0xc02d25, 0xa8231f, 0xcf4032], kadar: 0.2 } })
  for (let i = 0; i < 16; i++) { const x = 133.6 + a() * 1.6, y = 94.3 + a() * 2.6; t.roset(a, x, y, Z(x, y), { n: 14, l: 0.7, lebar: 0.035, tegak: [0.55, 1.35], lengkung: 0.6, w: [0x6f8a4a, 0x86975a, 0x5b7a3c] }) }
  for (let i = 0; i < 12; i++) { const x = 134 + a() * 3.4, y = 67 + a() * 2.4; if (l.tanah.lapisDi(x, y) !== "rumput") continue; t.juntai(a, x, y, Z(x, y) + 0.3, 0.42, 0.35, 0.5, 24, a() < 0.3 ? [0xa04a3a, 0x7d3a30] : [0x4d6d30, 0x7f9a45], 0.05, "lebar") }
}
