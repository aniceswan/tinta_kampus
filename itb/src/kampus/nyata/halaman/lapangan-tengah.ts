/**
 * Halaman di antara kedua Campus Center dan kedua Aula: lapangan basket dan dua lapangan voli dengan panggung batunya, parkir
 * berpaving di barat daya, lapangan berpaving di timur Boulevard, dan halaman rumput di tengah balai komersial.
 *
 * Garis lapangan, ring, panggung, tembok, tiang, tong dan bak sampah diukur dari foto A2613-ITB-Lapangan_basket yang kameranya
 * sudah dipecahkan; petak parkir, bangku, payung dan peranjaunya dari ortofoto 2016/17 dan citra 2024. Tulisan di spanduk karangan.
 */
import { insetRing, seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { ALUN, rumputAlun, setempatAlun, TRIBUN } from "../alun.ts"
import { B, betonAbu, type Cat, type Tukang, type V3 } from "../gedung/tukang.ts"
import { atapLimas } from "../gedung/unsur.ts"
import { tulis } from "../huruf.ts"
import { HIJAU } from "../lapis.ts"
import { daunGugur } from "./boulevard.ts"
import { catPutih, type Lahan } from "./lahan.ts"
import { tongSampah } from "./pernik.ts"
import { pagarHidup } from "./poros.ts"
import { lampuBola } from "./taman.ts"
import { payung } from "./tepi-ganesha.ts"
import { alun, lelehan, putihTua } from "./tribun.ts"

const PI = Math.PI, TAU = PI * 2, L = "lapangan" as const
const cat = (w: number, k = 0.3, b: number = B.polos, r = 1, m = 0): Cat => ({ b, w, k, r, m })
/** Biru di dalam garis; merah bata di luarnya (juga lantai panggung) memakai warna yang sama dengan tanahnya. */
const BIRU = cat(0x5f8ba6, 0.3, B.lintasan), MERAH = cat(0x9c5650, 0.35, B.lintasan), GARIS: Cat = { b: B.polos, w: 0xe6e5df, k: 0.4, r: 0.9 }
const BESI = cat(0xe0e1dd, 0.4, B.polos, 0.7), ABU = cat(0xa3a7a6, 0.35, B.polos, 0.55, 0.35), HITAM = cat(0x1d1f20, 0.3), MARUN = cat(0x4a211b, 0.35, B.papan)
/** Tinggi muka lapangan (mutlak), dan kedua halaman yang menyatu dengannya. */
const Z = 2.3

interface Bidang { readonly P: (u: number, v: number) => Xy; readonly putar: number }
const bidang = (x: number, y: number, putar: number): Bidang => { const c = Math.cos(putar), s = Math.sin(putar); return { putar, P: (u, v) => [x + u * c - v * s, y + u * s + v * c] } }
const BASKET = bidang(-37.7, -52.34, 0.034), VOLI = [bidang(-22.55, -47.95, 0.037), bidang(-21.85, -69.9, 0.038)] as const

// ---------------------------------------------------------------- lines and fields
function garisLapangan(l: Lahan) {
  const o = { lapis: L, dz: 0.012 }
  const garis = (q: Bidang, p: ReadonlyArray<Xy>, w = 0.05) => l.garis(p.map(([u, v]) => q.P(u, v)), w, GARIS, null, o)
  const busur = (q: Bidang, u: number, v: number, r: number, a0: number, a1: number) => { const [x, y] = q.P(u, v); l.busur(x, y, r, 0.05, GARIS, a0 + q.putar, a1 + q.putar, o) }
  const isi = (q: Bidang, U: number, V: number) => { l.hampar([q.P(-U, -V), q.P(U, -V), q.P(U, V), q.P(-U, V)], BIRU, { lapis: L, dz: 0.006, ke: l.muka }); garis(q, [[-U, -V], [U, -V], [U, V], [-U, V], [-U, -V]]) }
  const U = 7.555, V = 12.72, R = 6.75, e = U - 0.9, h = Math.sqrt(R * R - e * e), g = Math.acos(e / R)
  isi(BASKET, U, V); garis(BASKET, [[-U, 0], [U, 0]]); busur(BASKET, 0, 0, 1.8, 0, TAU)
  for (const s of [-1, 1]) {
    const w = (d: number) => s * (V - d), a = s < 0 ? 0 : PI
    garis(BASKET, [[-2.45, w(0)], [-2.45, w(5.8)], [2.45, w(5.8)], [2.45, w(0)]]); busur(BASKET, 0, w(5.8), 1.8, a, a + PI); busur(BASKET, 0, w(1.575), 1.25, a, a + PI)
    for (const q of [-1, 1]) { garis(BASKET, [[q * e, w(0)], [q * e, w(1.575 + h)]]); for (const d of [1.75, 3, 4.2, 5.05]) garis(BASKET, [[q * 2.45, w(d)], [q * 2.56, w(d)]]) }
    busur(BASKET, 0, w(1.575), R, a + g, a + PI - g)
  }
  for (const q of VOLI) { isi(q, 4.5, 9); for (const v of [-3, 0, 3]) garis(q, [[-4.5, v], [4.5, v]]) }
}

// ---------------------------------------------------------------- hoops, net, posts, the umpire's chair
/** Ring di kolom kisi baja putih dengan lengan kisi 2,1 m; +y ke arah lapangan. */
function ringBasket(l: Lahan, x: number, y: number, arah: number) {
  const t = l.di(x, y, arah), j = t.kulit, r = t.rinci, W = 0.2, H = 3.45, D = 0.45, A = 2.1, c = BESI
  j.kotak(-0.34, -0.34, -0.06, 0.34, 0.34, 0.025, cat(0x8a3f3a, 0.5, B.lintasan)); for (const u of [-W, W]) for (const v of [-W, W]) j.kotak(u - 0.028, v - 0.028, 0, u + 0.028, v + 0.028, H, c, "k")
  for (let g = 0; g < 4; g++) t.dalam(0, 0, (g * PI) / 2, 0, () => {
    for (let i = 0; i < 7; i++) { const z = 0.12 + i * 0.46; j.balok([-W, -W, z], [W, -W, z + 0.42], 0.024, 0.024, c, false); r.balok([W, -W, z], [-W, -W, z + 0.42], 0.022, 0.022, c, false); r.balok([-W, -W, z + 0.44], [W, -W, z + 0.44], 0.026, 0.026, c, false) }
  })
  for (const u of [-W, W]) {
    for (const z of [H - 0.03, H - D]) j.balok([u, -W, z], [u, A, z], 0.045, 0.045, c)
    for (let i = 0; i < 5; i++) { const p = W + i * 0.38, q = p + 0.38; j.balok([u, p, i % 2 ? H - 0.03 : H - D], [u, q, i % 2 ? H - D : H - 0.03], 0.024, 0.024, c, false); r.balok([u, q, H - D], [u, q, H - 0.03], 0.024, 0.024, c, false) }
  }
  for (let i = 0; i < 6; i++) { const v = W + i * 0.38; r.balok([-W, v, H - 0.03], [W, v, H - 0.03], 0.024, 0.024, c, false); r.balok([-W, v, H - D], [W, v, H - D], 0.024, 0.024, c, false) }
  // the clouded board in its white frame, the ring and its net
  const B0 = 2.85, B1 = 3.9, n = 16, R = 0.225, yr = A + 0.42, zr = 3.05, rangka = (p: number, q: number, u: number, v: number, b: number) => { j.kotak(p, A + 0.02, u, q, A + 0.05, u + b, c, ""); j.kotak(p, A + 0.02, v - b, q, A + 0.05, v, c, ""); j.kotak(p, A + 0.02, u, p + b, A + 0.05, v, c, ""); j.kotak(q - b, A + 0.02, u, q, A + 0.05, v, c, "") }
  rangka(-0.9, 0.9, B0, B1, 0.05); t.bening.bidang([[0.86, A + 0.035, B0 + 0.04], [-0.86, A + 0.035, B0 + 0.04], [-0.86, A + 0.035, B1 - 0.04], [0.86, A + 0.035, B1 - 0.04]], { b: 0, w: 0xbfc6c8, k: 0.62 })
  for (const [p, q, u, v] of [[-0.295, 0.295, 3.05, 3.1], [-0.295, 0.295, 3.45, 3.5], [-0.295, -0.245, 3.05, 3.5], [0.245, 0.295, 3.05, 3.5]] as const) r.kotak(p, A + 0.036, u, q, A + 0.045, v, catPutih, "")
  const merah = cat(0xc4452c, 0.3, B.polos, 0.6); j.kotak(-0.08, A + 0.04, zr - 0.06, 0.08, A + 0.2, zr + 0.01, merah, ""); j.pipa(Array.from({ length: n + 1 }, (_, i): V3 => [Math.cos((i / n) * TAU) * R, yr + Math.sin((i / n) * TAU) * R, zr]), 0.011, 6, merah, false)
  for (let i = 0; i < 12; i++) for (const s of [-1, 1]) { const p = (k: number): V3 => { const g = ((i + s * k * 0.5) / 12) * TAU, q = R - 0.02 - 0.09 * Math.sqrt(k / 3) + (k === 3 ? 0.02 : 0); return [Math.cos(g) * q, yr + Math.sin(g) * q, zr - k * 0.14] }; for (let k = 0; k < 3; k++) r.balok(p(k), p(k + 1), 0.009, 0.009, catPutih, false) }
}

function voli(l: Lahan) {
  const tiang = (x: number, y: number, h = 2.4) => { const t = l.di(x, y); t.kulit.silinder(0, 0, 0, h, 0.05, 0.05, 12, BESI); t.kulit.cakram(0, 0, h, 0.05, 12, BESI); t.kulit.kotak(-0.24, -0.16, -0.05, 0.24, 0.16, 0.012, cat(0x7d3833, 0.55, B.lintasan), "k"); t.rinci.kotak(-0.02, -0.09, 1.9, 0.02, -0.05, 2.05, ABU, "") }
  tiang(-28.15, -48.8); tiang(-28.04, -70.93); tiang(-16.63, -69.71)
  // at the eastern end the net hangs on the lamp post: a thick tube, a thinner one above it, a small white lantern on a short arm
  const u = l.di(-17.14, -48.64, PI), j = u.kulit; j.kotak(-0.2, -0.2, -0.05, 0.2, 0.2, 0.04, betonAbu); j.silinder(0, 0, 0, 2.35, 0.05, 0.05, 12, ABU); j.silinder(0, 0, 2.35, 3.55, 0.031, 0.031, 10, ABU); j.balok([0, 0, 3.32], [0.24, 0, 3.4], 0.03, 0.03, ABU); j.kotak(0.12, -0.11, 3.22, 0.36, 0.11, 3.36, cat(0xe9e8e0, 0.3, B.polos, 0.6), ""); j.bidang([[0.14, 0.09, 3.215], [0.34, 0.09, 3.215], [0.34, -0.09, 3.215], [0.14, -0.09, 3.215]], { ...cat(0xf6f3e4, 0.1, B.polos, 0.4), e: 1 })
  l.terang(-17.4, -48.64, 3.2, 11, 0.9, 0xfff0d2)
  // the net sags a little between its posts
  const x0 = -28.15, y0 = -48.8, M = Math.hypot(11.01, 0.16), t = l.di(x0, y0, Math.atan2(0.16, 11.01)), a = (x: number) => 2.34 - 0.07 * Math.sin((x / M) * PI), b = (x: number) => 1.42 - 0.1 * Math.sin((x / M) * PI), tali = cat(0x26292a, 0.2), N = 8
  for (let i = 0; i < N; i++) {
    const p = (i / N) * M, q = ((i + 1) / N) * M; t.kulit.bidang([[p, -0.004, a(p) - 0.055], [q, -0.004, a(q) - 0.055], [q, -0.004, a(q)], [p, -0.004, a(p)]], catPutih); t.kulit.bidang([[q, 0.004, a(q) - 0.055], [p, 0.004, a(p) - 0.055], [p, 0.004, a(p)], [q, 0.004, a(q)]], catPutih); t.kulit.balok([p, 0, b(p)], [q, 0, b(q)], 0.014, 0.014, tali, false)
    for (let k = 1; k < 9; k++) { const z = (x: number) => a(x) + ((b(x) - a(x)) * k) / 9; t.rinci.balok([p, 0, z(p)], [q, 0, z(q)], 0.005, 0.005, tali, false) }
  }
  for (let x = 0.1; x < M; x += 0.1) t.rinci.balok([x, 0, b(x)], [x, 0, a(x) - 0.05], 0.005, 0.005, tali, false)
}

/** Kursi wasit dari kayu merah tua, menghadap ke barat (ke arah net). */
function kursiWasit(l: Lahan) {
  const t = l.di(-16.62, -48.3, -PI / 2), j = t.kulit, r = t.rinci, W = 0.33
  for (const u of [-W, W]) { j.balok([u, 0.3, 0], [u, 0.26, 1.18], 0.05, 0.05, MARUN); j.balok([u, -0.26, 0], [u, -0.24, 0.72], 0.05, 0.05, MARUN); j.balok([u, -0.26, 0.7], [u, 0.28, 0.72], 0.05, 0.04, MARUN); r.balok([u, -0.28, 0.32], [u, 0.3, 0.32], 0.04, 0.03, MARUN); r.balok([u, -0.5, 0], [u, -0.42, 0.3], 0.045, 0.045, MARUN) }
  for (let i = 0; i < 5; i++) j.kotak(-W, -0.27 + i * 0.105, 0.72, W, -0.19 + i * 0.105, 0.745, MARUN, ""); for (let i = 0; i < 3; i++) j.kotak(-W, 0.235, 0.82 + i * 0.12, W, 0.26, 0.91 + i * 0.12, MARUN, "")
  j.kotak(-W - 0.02, -0.55, 0.3, W + 0.02, -0.3, 0.325, MARUN, ""); for (let i = 0; i < 6; i++) { const u = -W + 0.07 + i * 0.104; r.kotak(u, -0.25, 0.1, u + 0.05, -0.235, 0.7, MARUN, "") }
}

// ---------------------------------------------------------------- the stage of worn stone at the southern end
const BATU = [0x8d8270, 0x958a77, 0x857a69, 0x9b907d, 0x7e7464, 0x8a806f, 0xa09583, 0x6d6456] as const
const PANGGUNG: ReadonlyArray<Xy> = [[-44.9, -75.9], [-30.3, -75.9], [-30.3, -72.6], [-33.6, -70.6], [-41.4, -71], [-44.9, -73.9]]
function panggung(l: Lahan) {
  const a = seeded(441), t = l.di(0, 0, 0, 0), j = t.kulit, N = 4, H = 0.18, D = 0.3, T = Z + N * H, celah = cat(0x2f2a24, 0.8, B.batubelah, 1.3), batu = (): Cat => cat(BATU[Math.floor(a() * BATU.length)]!, 0.72 + a() * 0.22, B.beton, 1.1)
  // every step is the same outline drawn in by a tread; only its back stays where the white walls stand
  const cincin = (d: number) => insetRing(PANGGUNG, d).map(([x, y], i): Xy => (i < 2 ? [x, -75.9] : [x, y]))
  const siku = PANGGUNG.map((p, i) => { const q = PANGGUNG[(i + 5) % 6]!, r = PANGGUNG[(i + 1) % 6]!, e = Math.atan2(r[1] - p[1], r[0] - p[0]) - Math.atan2(p[1] - q[1], p[0] - q[0]); return Math.tan(Math.atan2(Math.sin(e), Math.cos(e)) / 2) })
  for (let i = 0; i < N; i++) {
    const p = cincin(i * D), z0 = Z + i * H, z1 = z0 + H, lebar = i === N - 1 ? 0.36 : D + 0.03
    t.pelat(p, z0 - (i ? 0 : 0.25), z1 - 0.014, celah, celah, null)
    for (let s = 1; s < 6; s++) {
      const A = p[s]!, C = p[(s + 1) % 6]!, M = Math.hypot(C[0] - A[0], C[1] - A[1])
      t.dalam(A[0], A[1], Math.atan2(C[1] - A[1], C[0] - A[0]), 0, () => {
        for (let x = 0; x < M - 0.02;) {
          let e = x + 0.5 + a() * 0.65; if (e > M - 0.35) e = M
          const m = -0.006 - a() * 0.02, h = z1 + (a() - 0.5) * 0.008, x0 = x + 0.005, x1 = e - 0.005, k = batu(), b0 = x === 0 && s > 1 ? lebar * siku[s]! : 0, b1 = e === M && s < 5 ? lebar * siku[s + 1]! : 0
          j.bidang([[x0, m, z0], [x1, m, z0], [x1, m, h], [x0, m, h]], k); j.bidang([[x0, m, h], [x1, m, h], [x1 - b1, lebar, h], [x0 + b0, lebar, h]], { ...k, w: BATU[Math.floor(a() * 5)]! })
          x = e
        }
      })
    }
  }
  // the painted floor, deeper in the middle, and the three white walls that close it
  j.kotak(-40.3, -78, Z - 0.2, -33.2, -75.88, T - 0.002, cat(0x857a69, 0.8, B.beton), "kan"); j.poligon(cincin(N * D + 0.04), T + 0.004, MERAH); j.poligon([[-40.3, -78], [-33.2, -78], [-33.2, -75.89], [-40.3, -75.89]], T + 0.004, MERAH)
  for (const [x0, x1, y] of [[-45.2, -39.9, -75.9], [-34.4, -29.6, -75.5], [-40.9, -32.9, -78.1]] as const) {
    j.kotak(x0, y - 0.25, Z - 0.25, x1, y + 0.25, 3.48, putihTua, "ka"); j.kotak(x0 - 0.02, y - 0.27, 3.48, x1 + 0.02, y + 0.27, 3.52, cat(0xb9b4a7, 0.9, B.beton), "")
    for (const [x, q, g] of [[x1, y + 0.25, PI], [x0, y - 0.25, 0]] as const) t.dalam(x, q, g, 0, () => lelehan(t, a, 0, x1 - x0, 0, 3.48, 1.8))
  }
  // a dark-red post with a small notice, in the gap between the walls
  j.kotak(-39.52, -76.6, T, -39.36, -76.44, T + 1.25, cat(0x7a2622, 0.35), "k"); j.kotak(-39.62, -76.43, T + 0.82, -39.26, -76.4, T + 1.32, cat(0xe2c65a, 0.3), "")
  t.panggung([...cincin(0.9)].map(([x, y]): Xy => [x, y]), T, 0x9c5650)
}

// ---------------------------------------------------------------- behind the stage: banners, poles, bins, a low wall
/** Kain terentang di antara dua tiang, sedikit menggelembung; muka bertulisannya ke −y. */
function kain(t: Tukang, x0: number, x1: number, z0: number, z1: number, w: number, isi: string | null, tinta: number, tinggi: number) {
  const c = cat(w, 0.35, B.polos, 1.1), N = 8, y = (x: number) => 0.07 * Math.sin(((x - x0) / (x1 - x0)) * PI) + 0.02 * Math.sin(x * 3)
  for (let i = 0; i < N; i++) { const p = x0 + ((x1 - x0) * i) / N, q = x0 + ((x1 - x0) * (i + 1)) / N, a: V3 = [p, y(p), z0], b: V3 = [q, y(q), z0], d: V3 = [q, y(q), z1], e: V3 = [p, y(p), z1]; t.kulit.bidang([a, b, d, e], c); t.kulit.bidang([b, a, e, d], { ...c, k: 0.5 }) }
  if (isi) tulis(t.kulit, isi, (x0 + x1) / 2, (z0 + z1) / 2 - tinggi * 0.36, tinggi, cat(tinta, 0.15), { rata: "tengah", tebal: 0.002, y: -0.012, lebar: 0.9 })
}
/** Bendera tegak yang sempit, tulisannya bersusun ke bawah. */
function panji(l: Lahan, x: number, y: number, arah: number, h: number) {
  const t = l.di(x, y, arah), putih = cat(0xe8e9e6, 0.3, B.polos, 1.1), biru = cat(0x2f6ea8, 0.3, B.polos, 1.1); t.kulit.pipa([[0, 0, -0.1], [0, 0, h - 0.05], [0.05, 0, h]], 0.014, 7, ABU); t.kulit.balok([0, 0, h - 0.06], [0.46, 0, h - 0.06], 0.014, 0.014, ABU)
  for (const [z0, z1, c] of [[h - 2.1, h - 1.82, biru], [h - 1.82, h - 0.34, putih], [h - 0.34, h - 0.06, biru]] as const) for (const s of [-1, 1]) { const p: Array<V3> = [[0.02, s * 0.004, z0], [0.45, s * 0.004, z0], [0.45, s * 0.004, z1], [0.02, s * 0.004, z1]]; t.kulit.bidang(s < 0 ? p : p.reverse(), c) }
  for (const g of [0, PI]) t.dalam(0.235, 0, g, 0, () => [..."OLAHRAGA"].forEach((s, i) => tulis(t.rinci, s, 0, h - 0.53 - i * 0.175, 0.13, cat(0x23405f, 0.1), { rata: "tengah", tebal: 0, y: -0.006 })))
}
function latar(l: Lahan) {
  const t = l.t
  // the frame of white poles with its three banners, seen from the courts
  {
    const T = l.di(-30.7, -81.4, PI + 0.0175), M = 5.7, s = 0.12
    for (const x of [0, M]) { T.kulit.silinder(x, 0, -0.1, 4.12, 0.028, 0.028, 9, BESI); T.rinci.balok([x, 0, 1.4], [x, 0.8, 0], 0.03, 0.03, BESI, false) } T.kulit.balok([0, 0, 4.1], [M, 0, 4.1], 0.04, 0.04, BESI)
    kain(T, s, M - s, 3.1, 4.05, 0xdfe9ee, "FESTIVAL OLAHRAGA MAHASISWA", 0x23405f, 0.34); kain(T, s, M - s, 1.5, 2.3, 0xe9e8e2, "ANTARHIMPUNAN", 0x9b2b25, 0.36); kain(T, s, M - s, 0.7, 1.4, 0xd2542f, "BASKET  VOLI  FUTSAL", 0xf4efe2, 0.28)
  }
  // a floodlight on a white pole, and a thin pole on the terrace
  { const T = l.di(-47.5, -75.8, 0.9), j = T.kulit; j.kotak(-0.2, -0.2, -0.2, 0.2, 0.2, 0.1, betonAbu); j.silinder(0, 0, 0, 6.6, 0.06, 0.045, 10, BESI); j.balok([0, 0, 6.5], [0, 0.35, 6.55], 0.04, 0.04, BESI); j.kotak(-0.24, 0.26, 6.4, 0.24, 0.5, 6.74, cat(0x5f6568, 0.3), ""); j.bidang([[0.21, 0.505, 6.43], [-0.21, 0.505, 6.43], [-0.21, 0.505, 6.71], [0.21, 0.505, 6.71]], { ...cat(0xf2f0e6, 0.1, B.polos, 0.3), e: 1 }); l.terang(-41, -68, 6, 20, 1, 0xfff2dc) }
  l.di(-49.2, -70.5).kulit.silinder(0, 0, -0.1, 4.5, 0.03, 0.026, 9, BESI)
  // a low wall with a white coping runs along the road
  t.di(0, 0, 0, 0)
  for (let x = -48; x < -24.5; x += 1.55) { const q = Math.min(-24.4, x + 1.55), y = -82.22, z = Math.min(l.z(x, y + 0.4), l.z(q, y + 0.4)); t.kulit.kotak(x, y - 0.13, z - 0.5, q, y + 0.13, z + 0.34, cat(0x7b7364, 0.6, B.batubelah), "k"); t.kulit.kotak(x, y - 0.17, z + 0.34, q, y + 0.17, z + 0.43, cat(0xdedbd0, 0.6, B.plester), "") }
  // the turquoise container on its small wheels, with a drum and sacks beside it
  {
    const T = l.di(-50.3, -79, 0.72), j = T.kulit, c = cat(0x2b9696, 0.55, B.polos, 0.8), W = 0.85, D = 0.5, H = 1.02
    j.kotak(-W, -D, 0.14, W, D, H, c, "a"); j.kotak(-W + 0.04, -D + 0.04, H - 0.2, W - 0.04, D - 0.04, H - 0.19, cat(0x2a2c2a, 0.6), "nskbt"); for (const [x0, y0, x1, y1] of [[-W - 0.03, -D - 0.03, W + 0.03, -D + 0.04], [-W - 0.03, D - 0.04, W + 0.03, D + 0.03], [-W - 0.03, -D, -W + 0.04, D], [W - 0.04, -D, W + 0.03, D]] as const) j.kotak(x0, y0, H - 0.05, x1, y1, H + 0.02, c, "")
    for (const x of [-0.6, -0.2, 0.2, 0.6]) for (const s of [-1, 1]) T.rinci.kotak(x - 0.03, s > 0 ? D : -D - 0.03, 0.16, x + 0.03, s > 0 ? D + 0.03 : -D, H - 0.05, c, ""); for (const x of [-0.7, 0.7]) for (const y of [-0.36, 0.36]) j.pipa([[x - 0.03, y, 0.07], [x + 0.03, y, 0.07]], 0.075, 10, HITAM)
    for (const [x, z, s] of [[-0.45, 1.0, 0.3], [0.1, 1.05, 0.34], [0.5, 0.98, 0.26]] as const) T.rinci.silinder(x, 0.05, z - 0.25, z + 0.12, s, s * 0.45, 9, cat([0x24282b, 0xdadbd6, 0x2f3438][x < 0 ? 0 : x < 0.3 ? 1 : 2]!, 0.4)); j.silinder(1.32, 0.1, 0, 0.88, 0.28, 0.28, 16, cat(0x2f66b0, 0.45, B.polos, 0.7)); for (const [x, y, r, c2] of [[1.7, -0.35, 0.24, 0xe4e4de], [1.98, -0.05, 0.27, 0xd4d5cf], [1.62, 0.62, 0.26, 0x3c78c0]] as const) j.silinder(x, y, 0, 0.42, r, r * 0.55, 9, cat(c2, 0.4))
  }
  tongSampah(l, -13.9, -81.45, PI, [[0x7d8a2e, 0xd9b428], [0x5b564b, 0x6d6a60], [0x155f66, 0x23a0a6]])
  panji(l, -16.5, -82.1, 0.35, 3); panji(l, -19.7, -81.2, 0.1, 3.2)
  { const T = l.di(-14.1, -80.2), j = T.kulit; j.kotak(-0.16, -0.16, -0.1, 0.16, 0.16, 0.05, betonAbu); j.silinder(0, 0, 0, 0.32, 0.07, 0.06, 10, HITAM); j.silinder(0, 0, 0.32, 2.7, 0.035, 0.03, 9, ABU); j.balok([0, 0, 2.68], [0, 0.34, 2.72], 0.03, 0.03, ABU); j.kotak(-0.08, 0.18, 2.6, 0.08, 0.5, 2.68, cat(0xdedfd8, 0.3), "") }
  // short dark stakes with a cord along the foot of the bank, and a white bench at its end
  {
    const p = [-42.9, -53.4, -63.9, -74.4].map((y): V3 => { const x = -11.05 - (y + 53) * 0.004, [u, v] = setempatAlun(x, y); return [x, y, Math.max(l.z(x, y), ALUN.alas + (rumputAlun(-u, v, true) ?? 0))] }), j = l.di(0, 0, 0, 0).kulit
    for (const [x, y, z] of p) { j.silinder(x, y, z - 0.1, z + 0.6, 0.018, 0.016, 7, HITAM); j.balok([x - 0.09, y, z + 0.55], [x + 0.09, y, z + 0.55], 0.022, 0.022, HITAM) }
    for (let i = 0; i + 1 < p.length; i++) { const A = p[i]!, C = p[i + 1]!; t.rinci.pipa(Array.from({ length: 9 }, (_, k): V3 => { const f = k / 8; return [A[0] + (C[0] - A[0]) * f, A[1] + (C[1] - A[1]) * f, A[2] + (C[2] - A[2]) * f + 0.52 - 0.18 * Math.sin(f * PI)] }), 0.007, 5, cat(0x4a4438, 0.4), false) }
  }
  { const T = l.di(-11.04, -80.35, 0.05), j = T.kulit; j.kotak(-0.75, -0.2, 0.36, 0.75, 0.2, 0.44, catPutih, ""); for (const x of [-0.55, 0.55]) j.kotak(x - 0.07, -0.16, -0.05, x + 0.07, 0.16, 0.36, catPutih, "ak") }
  // what the trees drop on the courts and round them
  daunGugur(l, 1500, (r) => { const f = r(); return f < 0.45 ? [-15.6 - r() * r() * 9, -38 - r() * 42] : f < 0.75 ? [-46.4 + r() * r() * 7, -40 - r() * 34] : [-46 + r() * 31, -79 - r() * 2.6] }, 4413)
  daunGugur(l, 260, (r) => [-44 + r() * 13, -72.6 - r() * 3], 4414, () => T0)
}
const T0 = Z + 0.724

// ---------------------------------------------------------------- the terrace in front of the arts societies' house
function terasUkm(l: Lahan) {
  const a = seeded(676), t = alun(l), j = t.kulit, W0 = TRIBUN.uBarat, ATAS = TRIBUN.naik * TRIBUN.n, dinding = (v0: number, v1: number, h: number) => { j.kotak(-W0 - 4.82, v0, ATAS - 0.25, -W0 - 4.64, v1, ATAS + h - 0.03, putihTua, "ka"); j.kotak(-W0 - 4.85, v0 - 0.02, ATAS + h - 0.03, -W0 - 4.61, v1 + 0.02, ATAS + h, cat(0xc9c5b8, 0.8, B.beton), "k"); t.dalam(-W0 - 4.64, v0, PI / 2, 0, () => lelehan(t, a, 0, v1 - v0, 0, ATAS + h - 0.03, 1.4)) }
  dinding(-58.9, -54.4, 0.9); dinding(-54.4, -50.2, 0.3); dinding(-46.25, -26.5, 0.3)
  // the drop to the alley along the house
  j.kotak(-53.76, TRIBUN.ujung, 1.4, -53.56, TRIBUN.vBarat, ATAS + 0.06, cat(0xa7a294, 0.8, B.beton), "k"); j.kotak(-53.76, TRIBUN.ujung - 0.15, 1.2, -52.7, TRIBUN.ujung, ATAS + 0.04, cat(0xa7a294, 0.8, B.beton), "k")
  // hydrant between two white posts, the hose box on the wall behind
  {
    const T = l.di(-55, -55.5, PI / 2), h = T.kulit, c = cat(0xc2332c, 0.35, B.polos, 0.6), k = cat(0xd8d9d4, 0.3, B.polos, 0.6)
    h.silinder(0, 0, -0.1, 0.05, 0.16, 0.16, 12, c); h.silinder(0, 0, 0.05, 0.6, 0.09, 0.085, 14, c); h.silinder(0, 0, 0.58, 0.62, 0.13, 0.13, 14, c); h.silinder(0, 0, 0.62, 0.74, 0.1, 0.04, 14, c); h.silinder(0, 0, 0.74, 0.79, 0.03, 0.03, 6, c); for (const s of [-1, 1]) { h.pipa([[s * 0.07, 0, 0.47], [s * 0.19, 0, 0.47]], 0.05, 10, c); h.pipa([[s * 0.19, 0, 0.47], [s * 0.23, 0, 0.47]], 0.06, 10, k) }
    for (const u of [-0.55, 0.55]) h.silinder(u, 0.05, -0.1, 0.55, 0.055, 0.055, 10, k)
    const K = l.di(-55.76, -54.6, PI / 2 + 0.026, 0), merah = cat(0xc4242a, 0.25, B.polos, 0.55); K.kulit.kotak(0, -0.2, 4.66, 0.9, 0, 5.3, merah, "n"); K.rinci.kotak(0.04, -0.206, 4.7, 0.86, -0.2, 5.26, { ...merah, w: 0xb01f25 }, "n"); K.dalam(0.45, -0.208, 0, 0, () => tulis(K.rinci, "HYDRANT", 0, 4.93, 0.11, catPutih, { rata: "tengah", tebal: 0.002 })); K.rinci.kotak(0.78, -0.225, 4.94, 0.81, -0.2, 5.04, ABU, "n")
  }
  daunGugur(l, 700, (r) => [-54.4 - r() * 1.3, -26 - r() * 44], 6761); l.di(0, 0, 0, 0)
}

// ---------------------------------------------------------------- the block-paved car park and the strip west of the road
function parkirBarat(l: Lahan) {
  const a = seeded(1905), t = l.t, putih = cat(0xd3cfc4, 0.75, B.polos, 0.95), o = { lapis: L, dz: 0.012 }
  for (let i = 0; i <= 7; i++) { const x = -73.4 + i * 2.5; l.garis([[x, -89.7], [x, -94]], 0.1, putih, null, o) } for (let i = 0; i <= 10; i++) { const x = -73.4 + i * 2.5; l.garis([[x, -100.4], [x, -105]], 0.1, putih, null, o) }
  l.garis([[-73.4, -89.7], [-55.9, -89.7]], 0.1, putih, null, o); l.garis([[-73.4, -105], [-48.4, -105]], 0.1, putih, null, o)
  const kuningHijau = [0x7f9a35, 0x8fae3e, 0x6d8a30]; pagarHidup(l, [[-75, -88.9], [-75, -92.5]], 0.95, 1.05, a, kuningHijau); pagarHidup(l, [[-75, -98], [-75, -105.5]], 0.95, 1.05, a, kuningHijau)
  t.di(0, 0, 0, 0); t.terali([-75, -88.35, l.z(-75, -88.35)], [-69.4, -88.75, l.z(-69.4, -88.75)], 0.85, cat(0x2a2623, 0.5, B.polos, 0.9), 3, 1.4, 0.03, false)
  // round beds of flowers by the bend
  for (const [x, y] of [[-79.4, -78.9], [-79.2, -83.3], [-78.9, -87]] as const) {
    const T = l.di(x, y), z = l.z(x, y); T.kulit.silinder(0, 0, -0.2, 0.36, 0.78, 0.76, 22, cat(0xc2bcae, 0.65, B.plester), false); T.kulit.cincin(0, 0, 0.36, 0.62, 0.77, 22, cat(0xcfcabd, 0.6, B.beton)); T.kulit.cakram(0, 0, 0.28, 0.66, 20, cat(0x5a4634, 0.4, B.tanah)); t.di(0, 0, 0, 0)
    t.perdu(a, x, y, z + 0.24, 0.52, 0.62, [0x4d7434, 0x5d8a3c, 0x3f622c], { jenis: "lebar", pucuk: [0x86a94a], bunga: { lapis: "untai", w: [0xd8483c, 0xe8c23a, 0xd86a9a], kadar: 0.3 } })
  }
  // transformer house, pump house and a cabinet between the road and the campus wall
  const kotak = (x0: number, y0: number, x1: number, y1: number, h: number, atap: number, dinding: number) => {
    const xm = (x0 + x1) / 2, ym = (y0 + y1) / 2, T = l.di(xm, ym), w = (x1 - x0) / 2 - 0.25, d = (y1 - y0) / 2 - 0.25, j = T.kulit
    j.kotak(-w, -d, -0.4, w, d, h, cat(dinding, 0.65, B.plester), "k"); j.kotak(-w - 0.25, -d - 0.25, h, w + 0.25, d + 0.25, h + 0.16, cat(atap, 0.85, B.dak), "")
    // steel doors with louvres face the road
    T.dalam(w, -d, PI / 2, 0, () => { const M = 2 * d, n = M > 2.6 ? 2 : 1, q = Math.min(1.7, M - 0.5), p = (M - q) / 2, abu = cat(0x6f8085, 0.45, B.polos, 0.8); for (let i = 0; i < n; i++) { const u = p + (i * q) / n, v = p + ((i + 1) * q) / n; j.kotak(u + 0.01, -0.03, 0.05, v - 0.01, 0, Math.min(2, h - 0.2), abu, "n"); for (let z = 0.35; z < Math.min(1.7, h - 0.5); z += 0.09) T.rinci.kotak(u + 0.1, -0.045, z, v - 0.1, -0.028, z + 0.05, { ...abu, w: 0x5b6b70 }, "n") } if (h > 2) { T.rinci.kotak(p + 0.1, -0.052, 1.5, p + 0.42, -0.046, 1.82, cat(0xe3c22c, 0.2), "n"); T.rinci.bidang([[p + 0.16, -0.054, 1.56], [p + 0.36, -0.054, 1.56], [p + 0.26, -0.054, 1.76]], HITAM) } })
  }
  kotak(-80.3, -28.2, -77.9, -24.9, 2.5, 0xb9b3a5, 0xd8d3c4); kotak(-80.4, -32.6, -77.1, -28.4, 2.75, 0x77756e, 0xc9c4b5); kotak(-80.2, -35.4, -78.8, -32.7, 1.5, 0xc4c0b2, 0x9aa49b)
}

export function lapanganBarat(l: Lahan) {
  // the grass under the old trees south of the crossing road is bleached and thin
  for (const [x, y, u, v, w, p] of [[-34, -91.6, 8.6, 4.6, 0x8a7a42, 1], [-28.5, -90, 5.5, 3, 0x7c7038, 4], [-38.5, -93.5, 4.5, 2.6, 0x8f7d47, 2], [-31.5, -94.6, 6, 2.4, 0x77693a, 6], [-12.6, -58, 1.5, 9, 0x5f5f27, 3]] as const) l.rona(x, y, u, v, HIJAU, w, { pola: p })
  garisLapangan(l); ringBasket(l, -37.1, -65.9, 0.034); ringBasket(l, -38.4, -38.3, PI + 0.034); voli(l); kursiWasit(l); panggung(l); latar(l); terasUkm(l); parkirBarat(l)
}

// ---------------------------------------------------------------- east of the Boulevard
export function lapanganTimur(l: Lahan) {
  const a = seeded(297), t = l.t, putih = cat(0xd3cfc4, 0.65, B.polos, 0.95)
  // the mossy band along the northern edge, the pale strip and the drain on the eastern side, a worn corner
  l.hampar([[18.6, -38.8], [43, -38.8], [43.1, -35], [18.5, -35.6]], cat(0x66685a, 0.75, B.paving), { lapis: L, dz: 0.01, ke: l.muka }); l.hampar([[41.45, -62.3], [42.95, -62.3], [43, -38.8], [41.45, -38.8]], cat(0xb4ad9d, 0.65, B.beton), { lapis: L, dz: 0.01, ke: l.muka }); l.hampar([[17.2, -39.55], [20.6, -39.5], [20.6, -41.5]], cat(0xb8b1a0, 0.65, B.beton), { lapis: L, dz: 0.01, ke: l.muka })
  l.garis([[41.3, -62.3], [41.3, -38.8]], 0.24, cat(0x34332f, 0.6, B.beton), null, { lapis: L, dz: 0.014, ke: l.muka }); for (let y = -62.2; y < -39; y += 0.42) l.t.rinci.di(0, 0, 0).kotak(41.19, y, Z - 0.04, 41.41, y + 0.03, Z + 0.0, cat(0x6d6f6d, 0.6, B.polos, 0.7, 0.4), "k")
  // concrete rings with a globe lamp in each, along the lawn
  for (const [x, y] of [[18.9, -43], [18.4, -52.7], [18.2, -61.3]] as const) { const T = l.di(x, y), j = T.kulit; j.silinder(0, 0, -0.1, 0.46, 0.46, 0.45, 20, betonAbu, false); j.cincin(0, 0, 0.46, 0.35, 0.45, 20, cat(0xb3ada0, 0.7, B.beton)); j.busur(0, 0, 0.35, 0.2, 0.46, 20, cat(0x8d877a, 0.8, B.beton), 0, TAU, true); j.cakram(0, 0, 0.36, 0.36, 18, cat(0x54402f, 0.4, B.tanah)); lampuBola(l, x, y, 2.5) }
  // small white bollards along the southern edge
  for (let i = 0; i < 11; i++) { const x = 22 + i * 1.1, y = -62.55 - i * 0.02, j = l.di(x, y).kulit; j.silinder(0, 0, -0.05, 0.4, 0.08, 0.075, 12, catPutih, false); j.silinder(0, 0, 0.4, 0.46, 0.075, 0.035, 12, catPutih) }
  // slabs to sit on, under the Boulevard's trees and at the corner
  const bangku = (x: number, y0: number, y1: number) => { const n = Math.max(1, Math.round((y1 - y0) / 1.6)), h = (y1 - y0) / n; for (let i = 0; i < n; i++) { const j = l.di(x, y0 + (i + 0.5) * h, PI / 2).kulit; j.kotak(-h / 2 + 0.03, -0.22, 0.34, h / 2 - 0.03, 0.22, 0.43, cat(0xd6d2c4, 0.65, B.beton), ""); for (const u of [-h / 2 + 0.3, h / 2 - 0.3]) j.kotak(u - 0.08, -0.17, -0.06, u + 0.08, 0.17, 0.34, betonAbu, "ak") } }
  bangku(16, -49.8, -46.5); bangku(16, -58.6, -55.5); bangku(16, -66.5, -64.3)
  { const j = l.di(18.05, -68.1).kulit; for (const u of [-0.9, 0.9]) { j.kotak(u - 0.86, -0.22, 0.34, u + 0.86, 0.22, 0.43, cat(0xd6d2c4, 0.65, B.beton), ""); for (const v of [-0.55, 0.55]) j.kotak(u + v - 0.08, -0.17, -0.06, u + v + 0.08, 0.17, 0.34, betonAbu, "ak") } }
  // a hut with a turquoise roof beside the light well
  {
    const T = l.di(59, -21.55, ALUN.arah), j = T.kulit, w = 1.05; j.kotak(-w - 0.2, -w - 0.2, -0.3, w + 0.2, w + 0.2, 0.1, betonAbu, "k"); T.dalam(0, 0, 0, 0.1, () => {
      T.tiapSisi([[-w, -w], [w, -w], [w, w], [-w, w]], (M, i) => T.dinding(0, M, 0, 2.25, cat(0xdedacd, 0.6, B.plester), i === 0 ? [{ a: 0.25, b: 1.05, z0: 0.02, z1: 2, d: 0.08, pintu: cat(0x4d6d70, 0.4), kusen: { cat: ABU, l: 0.05 } }] : i === 1 || i === 3 ? [{ a: 0.5, b: 1.6, z0: 1, z1: 1.85, d: 0.08, kaca: { w: 0x5d6b6e, tirai: 0.3, nyala: 0.4, lantai: 2.4 }, kusen: { cat: ABU, l: 0.05, b: 0.025, kolom: 2 } }] : []))
      atapLimas(T, -w, -w, w, w, 2.25, 2.95, 0.35, cat(0x3f8d85, 0.55, B.spandek, 0.85), cat(0xd8d6cc, 0.5))
    })
  }
  // bays on both sides of the eastern road
  t.di(0, 0, 0, 0)
  for (const y of [-31.3, -33.8, -36.3, -38.4, -41.2, -43.6, -46]) l.garis([[72.8, y], [77.1, y]], 0.1, putih, null, { lapis: "aspal" }); for (const y of [-38.3, -41.3, -44, -46.4]) l.garis([[63.9, y], [67.6, y]], 0.1, putih, null, { lapis: "aspal" })
  // the lawns are worn where people cut across them
  for (const [x, y, u, v, w, p] of [[18.9, -48, 1.5, 4.5, 0x6d6728, 1], [18.8, -58, 1.3, 3.4, 0x6a6428, 3], [47, -52, 2.6, 7, 0x5f6123, 2], [27.5, -66.6, 6.2, 3.6, 0x7a6b3a, 5], [22.4, -74.8, 5, 2.8, 0x76683a, 2]] as const) l.rona(x, y, u, v, HIJAU, w, { pola: p })
  daunGugur(l, 900, (r) => { const f = r(); return f < 0.5 ? [36 + r() * 7, -36 - r() * 26] : f < 0.8 ? [20.6 + r() * r() * 9, -40 - r() * 22] : [20 + r() * 22, -57 - r() * 6] }, 2971); halamanBalai(l, a)
}

/** Halaman rumput di tengah balai komersial: bangku beton, payung dan meja bundar, peranjau kayu di petak berpaving. */
function halamanBalai(l: Lahan, a: () => number) {
  const t = l.t, pucat = cat(0xcfcabc, 0.65, B.beton), bangku = (x: number, y: number, p: number, arah: number) => { const j = l.di(x, y, arah).kulit, n = Math.max(1, Math.round(p / 1.8)), h = p / n; for (let i = 0; i < n; i++) { const u = -p / 2 + (i + 0.5) * h; j.kotak(u - h / 2 + 0.03, -0.21, 0.36, u + h / 2 - 0.03, 0.21, 0.44, pucat, ""); for (const v of [-h / 2 + 0.28, h / 2 - 0.28]) j.kotak(u + v - 0.07, -0.16, -0.06, u + v + 0.07, 0.16, 0.36, betonAbu, "ak") } }
  bangku(28.95, -108.25, 3.5, PI / 2); bangku(28.95, -113.5, 3, PI / 2); bangku(36.5, -104.1, 6, 0); bangku(41.75, -104.1, 3.5, 0); bangku(47.5, -104.1, 4, 0)
  // white parasols over round tables with stools
  for (const [x, y] of [[29.9, -116.1], [29.9, -119], [30, -122.1], [30.1, -125], [32.9, -124.6], [35.9, -124.2]] as const) {
    payung(l, x, y, 0.92, 0xe4e2d9, 0xe4e2d9, 2.1); const T = l.di(x, y, a() * 3); T.kulit.silinder(0, 0, 0.7, 0.74, 0.42, 0.42, 20, cat(0xd9d6cb, 0.35, B.polos, 0.6)); for (let i = 0; i < 4; i++) { const g = (i * PI) / 2 + 0.5; T.rinci.silinder(Math.cos(g) * 0.72, Math.sin(g) * 0.72, 0, 0.44, 0.13, 0.15, 10, cat([0x9b3b30, 0x2f5f8f, 0x3c7a4a, 0xc7a23a][Math.floor(a() * 4)]!, 0.3, B.polos, 0.7)) }
  }
  // the brown trellis over its paved corner, climbers on two of the posts
  {
    const T = l.di(43.1, -108.7, 0.012, l.z(43.1, -108.7)), j = T.kulit, r = T.rinci, c = cat(0x5f4330, 0.45, B.kayu), W = 1.95, D = 1.95, H = 2.55
    for (const u of [-W, W]) for (const v of [-D, D]) { j.kotak(u - 0.06, v - 0.06, -0.3, u + 0.06, v + 0.06, H, c, "k"); j.kotak(u - 0.13, v - 0.13, -0.3, u + 0.13, v + 0.13, 0.12, betonAbu) } for (const v of [-D, D]) j.balok([-W - 0.3, v, H + 0.07], [W + 0.3, v, H + 0.07], 0.07, 0.14, c); for (let i = 0; i <= 10; i++) { const u = -W - 0.15 + (i * (2 * W + 0.3)) / 10; j.balok([u, -D - 0.3, H + 0.19], [u, D + 0.3, H + 0.19], 0.045, 0.1, c) }
    for (const v of [-D, D]) for (let i = 0; i < 9; i++) { const u = -W + 0.1 + i * 0.46; if (v > 0) r.balok([u, v, 0.1], [u, v, H], 0.025, 0.025, c, false) } for (let i = 0; i < 6; i++) r.balok([-W, D, 0.35 + i * 0.4], [W, D, 0.35 + i * 0.4], 0.025, 0.025, c, false)
    for (const [u, v] of [[-1.2, 1.4], [0.2, 1.1], [1.3, 1.5], [0.9, -0.4], [-0.6, 0.1]] as const) T.juntai(a, u, v, H + 0.25, 0.85, 0.32, 0.5, 90, [0x4d7434, 0x6b9242, 0x3f622c], 0.03, "hati"); for (const u of [-W, W]) T.juntai(a, u, D, 1.5, 0.34, 1.1, 1.3, 70, [0x4d7434, 0x5c8439], 0, "hati")
    for (const s of [-1, 1]) { j.kotak(s * 1.2 - 0.2, -1.3, 0.38, s * 1.2 + 0.2, 1.3, 0.44, c, ""); for (const v of [-1, 1]) j.kotak(s * 1.2 - 0.16, v - 0.05, 0, s * 1.2 + 0.16, v + 0.05, 0.38, c, "ak") }
  }
  // the cover of a manhole in the lawn, worn grass round the tables
  { const j = l.di(34.8, -113.2).kulit; j.kotak(-0.6, -0.6, -0.1, 0.6, 0.6, 0.1, cat(0xaaa495, 0.75, B.beton), "k") }
  l.rona(30.6, -121, 1.9, 5.6, HIJAU, 0x6d5f35, { pola: 2 }); l.rona(38, -113, 5.5, 4, HIJAU, 0x5b5f22, { pola: 4 }); l.rona(33.8, -124.8, 3.6, 1.6, HIJAU, 0x6d5f35, { pola: 6 }); t.di(0, 0, 0, 0)
  daunGugur(l, 700, (r) => [29 + r() * 21, -105 - r() * 20], 2972)
}

// ---------------------------------------------------------------- trees
/** Kawasan yang pohonnya ditata di bawah ini (x0, y0, x1, y1): halaman barat, halaman timur, dan halaman balai komersial. */
export const TATA_ULANG_TENGAH: ReadonlyArray<readonly [number, number, number, number]> = [[-82, -112, -14, -24], [14, -112, 92, -20], [28.3, -128, 60, -103]]
/** Pohon di kedua halaman (peta): x, y, jari-jari tajuk, tinggi, jenis, ragam. Letak tajuk dari ortofoto dan citra 2024, batang di sekitar lapangan dari foto. */
export const POHON_TENGAH: ReadonlyArray<readonly [number, number, number, number, string, number]> = [
  // between the western road and the societies' house
  [-70.5, -27, 8, 20, "trembesi", 1], [-69.5, -46, 11, 22, "trembesi", 0], [-69.2, -62, 7.5, 19, "rindang", 0], [-71, -73, 2.5, 5.2, "kecil", 1],
  // on the terrace above the tribune
  [-54.4, -31, 7, 15, "rindang", 3], [-54.5, -39, 3.5, 7, "kecil", 1], [-49.5, -38.5, 2.5, 5.4, "kecil", 1], [-52.5, -52, 7.2, 12.8, "lebardaun", 0], [-51.5, -61, 7, 15, "lebardaun", 1],
  // the leaning pair at the tribune's end, and the broad dark tree behind them
  [-50.2, -68.8, 7.4, 21.5, "gersang", 3], [-50, -66.6, 7.4, 22, "raksasa", 1], [-57, -75, 9.5, 18, "rindang", 3], [-55, -81, 3.5, 7, "kecil", 1], [-49.5, -76.5, 2.5, 5.5, "kecil", 1],
  // the green island of the car park, the old trees south of the crossing road, the edge towards the Aula
  [-52.5, -90.5, 2.3, 19, "cemara", 0], [-49.9, -94.4, 3, 13, "kecil", 3], [-40.4, -96.6, 8.5, 23.5, "kenari", 0], [-32.4, -95, 7, 21, "kenari", 2], [-24.3, -90.4, 7.5, 21, "kenari", 1], [-65.5, -106.8, 6.5, 16, "rindang", 0], [-57.5, -109, 7, 17, "rindang", 1], [-73, -109, 5, 14, "rindang", 4],
  // east of the Boulevard: round the paved field
  [44.6, -31.5, 10.5, 22, "trembesi", 0], [45.2, -48.5, 4.8, 11, "perak", 1], [54, -40, 5.5, 13, "rindang", 0], [61, -38.5, 5, 12, "rindang", 4], [55, -50, 6.5, 15, "rindang", 5], [62.5, -57.5, 8, 18, "rindang", 5], [27.5, -69, 6.5, 15, "trembesi", 1],
  // along the eastern road
  [76.6, -50.9, 4.8, 11.5, "rindang", 5], [78.3, -65.2, 8.2, 16, "rindang", 5], [62.6, -73.6, 9, 19, "rindang", 1], [83.2, -73.6, 7.5, 17, "rindang", 0], [83.6, -86.6, 4, 9, "kecil", 3], [87, -97, 7.5, 17, "rindang", 3], [61.5, -27.5, 5, 12, "rindang", 0], [84, -24, 7, 20, "tusam", 1], [74.4, -27.5, 3.5, 10, "kecil", 2], [74.6, -20.4, 4, 12, "rindang", 4],
  // over the canteen's northern eaves, on the lawns south of the crossing road, in the hall's yard
  [31, -86, 8.5, 22, "kenari", 1], [46.5, -116, 7.5, 23, "tusam", 0], [30.9, -112, 7.4, 21, "kenari", 2]
]
