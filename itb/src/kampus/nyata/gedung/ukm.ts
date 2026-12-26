/**
 * Sekretariat UKM Kesenian: gedung satu lantai yang memanjang di teras atas sebelah barat lapangan basket. Dindingnya plester
 * putih dengan celah-celah angin tegak yang berkelompok tiga tepat di bawah atap; atapnya pelat beton datar yang berlumut,
 * tertimbun daun gugur, dan digenangi air di dua tempat.
 *
 * Muka timurnya diukur dari foto A2613-ITB-Lapangan_basket yang kameranya sudah dipecahkan, atapnya dari ortofoto 2016/17.
 * Muka barat dan utaranya tidak tampak di foto mana pun: pintu, jendela dan papan namanya perkiraan.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { tulis } from "../huruf.ts"
import type { V3 } from "../jaring.ts"
import { B, type Cat, type Lubang, type Tukang } from "./tukang.ts"
import { bercak } from "./unsur.ts"

const cat = (w: number, k = 0.3, b: number = B.polos, r = 1, m = 0): Cat => ({ b, w, k, r, m })
/** Pusat, putaran dan setengah ukuran dindingnya; sudutnya sama dengan `TAPAK` di alat-itb/kampus.py. */
const X = -61.51, Y = -47.35, PUTAR = 0.026, U = 5.577, V = 23.5
/** Muka bawah dan atas pelat atap di atas lantai, dan jorokannya. */
const Z0 = 2.35, Z1 = 2.75, JOROK = 0.45
const PUTIH = cat(0xe3e0d6, 0.62, B.plester), KAKI = cat(0xb5b0a2, 0.85, B.plester), PELAT = cat(0xc4c0b3, 0.7, B.plester), GELAP = cat(0x1d2022, 0.2), PUTIHBESI = cat(0xdfe0db, 0.35, B.polos, 0.7)
/** Kelompok celah angin di muka timur (y peta tiap celah); kelompok lainnya berulang tiap 2,3 m. */
const CELAH = [-69.2, -68.59, -67.92, -66.9, -66.34, -65.71, -60.96, -59.81, -58.6, -57.5, -56.88, -56.28, -55.13, -54.57, -53.97]

export function sekretariatUkm(t: Tukang) {
  const a = seeded(548), ring: ReadonlyArray<Xy> = [[-U, -V], [U, -V], [U, V], [-U, V]], pilih = (w: ReadonlyArray<number>) => w[Math.floor(a() * w.length)]!
  t.di(X, Y, PUTAR, 0)
  const j = t.kulit, r = t.rinci
  /** Titik peta ke bingkai gedung. */
  const s = (x: number, y: number): Xy => { const p = x - X, q = y - Y, c = Math.cos(PUTAR), d = Math.sin(PUTAR); return [p * c + q * d, q * c - p * d] }

  // ------------------------------------------------ the flat slab: white towards the south, bare and streaked with mould further north
  const T = U + JOROK, L = V + JOROK, atap = cat(0x403d36, 0.9, B.dak, 1.1), tepi = [0xdcd9ce, 0xd6d2c5, 0xb9b5a8, 0x98948a, 0x8c887d, 0x948f82, 0x858177]
  j.poligon([[-T, -L], [T, -L], [T, L], [-T, L]], Z1, atap); j.poligon([[-T, -L], [T, -L], [T, L], [-T, L]], Z0, PELAT, true)
  t.tiapSisi([[-T, -L], [T, -L], [T, L], [-T, L]], (M, i) => {
    const n = Math.max(3, Math.round(M / 2.2)), h = M / n
    for (let k = 0; k < n; k++) {
      const u = i === 1 ? k / n : i === 3 ? 1 - (k + 1) / n : i === 0 ? 0.05 : 0.95, w = tepi[Math.min(6, Math.floor(u * 5.4 + a() * 1.6))]!
      j.bidang([[k * h, 0, Z0], [(k + 1) * h, 0, Z0], [(k + 1) * h, 0, Z1], [k * h, 0, Z1]], cat(w, 0.7 + a() * 0.25, B.plester, 1.05))
      // the water runs over the edge and leaves its marks
      for (let q = 0; q < 4; q++) { const x = (k + a()) * h, l = 0.04 + a() * 0.14, d = 0.1 + a() * 0.28; if (x + l < M) r.bidang([[x + l * 0.3, -0.004, Z1 - d], [x + l * 0.7, -0.004, Z1 - d], [x + l, -0.004, Z1], [x, -0.004, Z1]], cat(pilih([0x5f5b50, 0x77736a, 0x4d4b40]), 0.9, B.beton, 1.1)) }
    }
  })
  // drifts of leaves under the crowns on both sides, moss, and the puddles that hold the sky
  const jepit = (v: number, m: number) => Math.max(-m + 0.03, Math.min(m - 0.03, v)), noda = (u: number, v: number, ru: number, rv: number, w: number, i: number) => bercak(j, (x, y) => [jepit(x, T), jepit(y, L), Z1 + 0.004 + i * 0.00025], u, v, ru, rv, w, atap.w, B.dak, 0.9, a() * 6)
  for (let i = 0; i < 22; i++) noda(-T + a() * 2 * T, -L + a() * 2 * L, 0.8 + a() * 2, 1.2 + a() * 3, pilih([0x5f5b50, 0x57544a, 0x33362a, 0x2f3126, 0x4d4a40]), i)
  for (let i = 0; i < 40; i++) { const barat = a() < 0.62; noda(barat ? -T + a() * a() * 4.5 : T - a() * a() * 3.4, -L + a() * 2 * L, 0.7 + a() * 1.1, 1 + a() * 2.4, pilih([0x6a5638, 0x5c4a30, 0x74603f, 0x4f4229]), 22 + i) }
  // single leaves over the drifts, crowded along both edges
  for (let i = 0; i < 1500; i++) { const barat = a() < 0.6, e = a() * a() * a(), u = barat ? -T + 0.05 + e * 8 : T - 0.05 - e * 7, v = -L + 0.1 + a() * (2 * L - 0.2), g = a() * 6.28, s0 = 0.045 + a() * 0.06, c = Math.cos(g) * s0, d = Math.sin(g) * s0, z = Z1 + 0.026 + a() * 0.02; r.bidang([[u - c, v - d, z], [u + d * 0.5, v - c * 0.5, z + 0.004], [u + c, v + d, z], [u - d * 0.5, v + c * 0.5, z + 0.004]], cat(pilih([0x8a6a30, 0x6d4f2c, 0x9a7a3a, 0x5f4a2e, 0x7a5a33]), 0.2, B.polos, 1.1)) }
  const air = cat(0x5d676c, 0.05, B.polos, 0.09)
  for (const g of [
    [[-64.6, -28.6], [-63, -27.8], [-62, -28.8], [-61.6, -30.5], [-61.7, -33], [-62, -35], [-61.4, -37.9], [-62.6, -37.7], [-63.6, -35.5], [-64.6, -34.4], [-66.9, -34.4], [-66.9, -31.9], [-65, -31.6], [-64, -30.6]],
    [[-65.2, -55.6], [-64, -55.2], [-63.2, -56.2], [-62.4, -56], [-61.9, -57.5], [-62.3, -59.6], [-63.5, -60.4], [-64.6, -59.4], [-65.1, -57.6]]
  ] as const) j.poligon([...g].reverse().map(([x, y]) => s(x, y)), Z1 + 0.018, air)
  for (const [x, y] of [[-59, -28.5], [-65, -25.4], [-65.5, -28], [-60.2, -52]] as const) { const [u, v] = s(x, y); j.silinder(u, v, Z1, Z1 + 0.42, 0.055, 0.055, 9, PUTIHBESI, false); j.silinder(u, v, Z1 + 0.36, Z1 + 0.5, 0.1, 0.03, 9, PUTIHBESI) }
  // the spout at the southern end
  j.balok([U - 0.3, -L + 0.1, Z1 - 0.13], [U - 0.3, -L - 0.42, Z1 - 0.17], 0.09, 0.09, PUTIHBESI)

  // ------------------------------------------------ the eastern wall: nothing but slots, a drain pipe, a kerb of rough plaster
  const kaki = 0.34, celah = (y: number): Lubang => { const x = y - Y - U * Math.sin(PUTAR) + V; return { a: x - 0.05, b: x + 0.05, z0: 1.35, z1: 1.97, d: 0.13, kaca: { w: 0x272d30, tirai: 0.1, nyala: 0.25, lantai: 2.4 }, tepi: cat(0x9b978b, 0.7, B.plester) } }
  t.tiapSisi(ring, (M, i) => {
    j.bidang([[0, -0.012, -0.35], [M, -0.012, -0.35], [M, -0.012, kaki], [0, -0.012, kaki]], KAKI); j.bidang([[0, -0.012, kaki], [M, -0.012, kaki], [M, 0, kaki], [0, 0, kaki]], KAKI)
    if (i === 1) {
      const y = [...CELAH, ...[-63.99, -52.27, -49.97, -47.67, -45.37, -43.07, -40.77, -38.47, -36.17, -33.87, -31.57].flatMap((m) => [m - 0.6, m, m + 0.63])]
      t.dinding(0, M, kaki, Z0, PUTIH, [...y.map(celah), { a: M - 2.4, b: M - 1.45, z0: kaki, z1: 2.08, d: 0.1, pintu: cat(0x6b4a35, 0.35, B.papan), kusen: { cat: cat(0x4c382c, 0.3, B.papan), l: 0.07 } }])
      for (const Q of [-56.05, -42.05, -28.9]) { const x = Q - Y + V - U * Math.sin(PUTAR); j.silinder(x, -0.09, -0.2, Z0 - 0.02, 0.075, 0.075, 9, cat(0x6f706c, 0.7, B.polos, 0.95), false); for (const z of [0.6, 1.7]) r.kotak(x - 0.1, -0.17, z, x + 0.1, 0, z + 0.04, cat(0x55585a, 0.5), "n") }
      // grey tears of mould below the slab
      for (let k = 0; k < 110; k++) { const x = a() * (M - 0.3), l = 0.05 + a() * a() * 0.25, h = 0.1 + a() * a() * 0.8; r.bidang([[x + l * 0.35, -0.003, Z0 - h], [x + l * 0.65, -0.003, Z0 - h], [x + l, -0.003, Z0], [x, -0.003, Z0]], cat(pilih([0xb3afa1, 0xa29e90, 0xc0bcae]), 0.9, B.plester)) }
      // white hood over the door at the northern end
      j.kotak(M - 3.05, -1.0, 2.14, M - 0.5, 0, 2.24, PUTIHBESI, "n"); for (const x of [M - 2.8, M - 0.75]) r.balok([x, -0.02, 1.86], [x, -0.9, 2.13], 0.035, 0.035, PUTIHBESI, false)
      return
    }
    if (i === 0) { t.dinding(0, M, kaki, Z0, PUTIH, [{ a: 2.2, b: 3.1, z0: kaki, z1: 2.08, d: 0.1, pintu: cat(0x51616a, 0.4), kusen: { cat: cat(0x3f4a50), l: 0.06 } }, ...[5.2, 7.7].map((x): Lubang => ({ a: x, b: x + 1.2, z0: 1.25, z1: 1.95, d: 0.1, kaca: { w: 0x59666a, tirai: 0.25, nyala: 0.35, lantai: 2.4 }, kusen: { cat: PUTIHBESI, l: 0.05, b: 0.025, kolom: 2, baris: [0.2, 0.4, 0.6, 0.8] } }))]); return }
    if (i === 2) { t.dinding(0, M, kaki, Z0, PUTIH, []); return }

    // ------------------------------------------------ the western side, towards the road: the societies' rooms, a door and a window with glass louvres each
    const n = 9, m = M / n, l: Array<Lubang> = [], daun = [0x5b3b2a, 0x35566a, 0x6d2f2a, 0x4b5a3a, 0x5b3b2a, 0x7a5a2e, 0x35566a, 0x5a5148, 0x5b3b2a], masuk = 2
    for (let k = 0; k < n; k++) {
      const x = k * m
      if (k === masuk) { l.push({ a: x + 1.35, b: x + 3.75, z0: 0.02, z1: 2.1, d: 0.14, kaca: { w: 0x5e6c70, tirai: 0.1, nyala: 0.6, lantai: 2.5 }, kusen: { cat: cat(0x5b3b2a, 0.35, B.papan), l: 0.09, b: 0.07, kolom: 4, baris: [0.42] }, lt: 0 }); continue }
      l.push({ a: x + 0.45, b: x + 1.33, z0: 0.02, z1: 2.06, d: 0.1, pintu: cat(daun[k]!, 0.4, B.papan), kusen: { cat: cat(0xd8d5ca, 0.4), l: 0.06 } })
      l.push({ a: x + 1.75, b: x + 4.55, z0: 0.95, z1: 2.06, d: 0.1, kaca: { w: 0x66757a, tirai: 0.35 + a() * 0.4, nyala: 0.45, lantai: 2.4 }, kusen: { cat: cat(0xd8d5ca, 0.4), l: 0.055, b: 0.022, kolom: 4, baris: Array.from({ length: 8 }, (_, q) => (q + 1) / 9) }, ambang: cat(0xb9b4a6, 0.7, B.beton), lt: 0 })
    }
    t.dinding(0, M, 0, Z0, PUTIH, l)
    for (let k = 0; k < n; k++) {
      const x = k * m
      if (k === masuk) continue
      t.jeruji([x + 1.75, -0.04, 0.95], [x + 4.55, -0.04, 0.95], 1.11, cat(0x4a4d4e, 0.4), 0.14, 0.012)
      r.kotak(x + 0.7, -0.012, 2.12, x + 1.08, 0, 2.24, cat(0xe9e6da, 0.2), "n"); t.dalam(x + 0.89, -0.014, 0, 0, () => tulis(r, `R. ${k + 1}`, 0, 2.15, 0.06, GELAP, { rata: "tengah", tebal: 0.002 }))
      if (k % 3 === 1) t.ac(x + 3.2, 0.12, 0, false)
      // a board with notices and posters beside every other door
      if (k % 2 === 0) { r.kotak(x + 1.42, -0.03, 1.05, x + 1.7, 0, 1.75, cat(0x7a5a3a, 0.3, B.papan), "n"); for (let q = 0; q < 3; q++) r.bidang([[x + 1.45, -0.034, 1.1 + q * 0.21], [x + 1.67, -0.034, 1.1 + q * 0.21], [x + 1.67, -0.034, 1.28 + q * 0.21], [x + 1.45, -0.034, 1.28 + q * 0.21]], cat(pilih([0xe8e2cf, 0xd8a23a, 0xb9402f, 0x5f8fb0, 0xf0eee6]), 0.15)) }
      r.kotak(x + 2.2, -0.52, 0.36, x + 3.9, -0.16, 0.42, cat(0x7b5b3d, 0.45, B.papan), ""); for (const q of [2.35, 3.7]) r.kotak(x + q, -0.48, -0.1, x + q + 0.06, -0.2, 0.36, cat(0x3e4144), "ak")
    }
    // the way in: a white hood, two steps, and the name above the doors
    const c = masuk * m + 2.55
    j.kotak(c - 1.75, -0.95, 2.3, c + 1.75, 0, 2.42, PUTIHBESI, "n"); for (const x of [c - 1.6, c + 1.6]) j.silinder(x, -0.86, -0.3, 2.3, 0.03, 0.03, 8, PUTIHBESI, false)
    j.kotak(c - 1.6, -1.25, -0.4, c + 1.6, 0, 0, cat(0x9f9a8d, 0.7, B.beton), "nk"); j.kotak(c - 1.6, -1.6, -0.4, c + 1.6, -1.25, -0.13, cat(0x9f9a8d, 0.7, B.beton), "nk")
    r.kotak(c - 1.72, -0.972, 2.43, c + 1.72, -0.93, 2.74, cat(0x6e2a22, 0.3), "k"); t.dalam(c, -0.974, 0, 0, () => tulis(r, "SEKRETARIAT UKM KESENIAN", 0, 2.53, 0.13, cat(0xefe6c8, 0.15), { rata: "tengah", tebal: 0.008, lebar: 0.92 }))
  })
  // electricity meter and cables where the wires come in
  const [u0, v0] = [-U, V - 1.2] as const, kabel: Array<V3> = [[u0 - 0.03, v0, 1.5], [u0 - 0.05, v0, 2.2], [u0 - 0.3, v0 + 0.4, 2.62]]
  r.kotak(u0 - 0.16, v0 - 0.2, 1.1, u0, v0 + 0.2, 1.55, cat(0x9a9d9c, 0.4), "t"); r.pipa(kabel, 0.012, 5, cat(0x1b1b1c))
}
