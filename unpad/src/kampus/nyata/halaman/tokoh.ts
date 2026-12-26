/** Kawasan penanda di luar gedung: gerbang api, kolam rektorat, Stadion Jati Padjadjaran, dan Jembatan Cincin. */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, type Cat, type V3 } from "../gedung/tukang.ts"
import { tulis } from "../huruf.ts"
import type { Tanah } from "../tanah.ts"
import { type Lahan } from "./lahan.ts"

const TAU = Math.PI * 2, cat = (w: number, k = 0.4, b: number = B.polos, r = 0.8, m = 0): Cat => ({ b, w, k, r, m })

/** Lidah api baja: batang tegak yang di atasnya meliuk dan meruncing. `r`: condongnya ke luar. */
function lidah(l: Lahan, x: number, y: number, tinggi: number, tebal: number, r: number, c: Cat) {
  const j = l.t.kulit, P: ReadonlyArray<readonly [number, number, number]> = [[0, -0.4, 1], [0, 0.5, 1], [0.35, 0.6, 1], [0.55, 0.7, 0.92], [0.42, 0.79, 0.8], [0.86, 0.89, 0.5], [1, 1, 0.06]]
  for (let i = 0; i + 1 < P.length; i++) {
    const [a, za, ta] = P[i]!, [b, zb, tb] = P[i + 1]!, A: V3 = [x + a * r, y, za * tinggi], C: V3 = [x + b * r, y, zb * tinggi], u = (tebal * ta) / 2, v = (tebal * tb) / 2, d = 0.42
    const muka = (s: number): ReadonlyArray<V3> => [[A[0] - u, y + s * d, A[2]], [A[0] + u, y + s * d, A[2]], [C[0] + v, y + s * d, C[2]], [C[0] - v, y + s * d, C[2]]]
    j.bidang(muka(-1), c); j.bidang([...muka(1)].reverse(), c)
    j.bidang([[A[0] + u, y - d, A[2]], [A[0] + u, y + d, A[2]], [C[0] + v, y + d, C[2]], [C[0] + v, y - d, C[2]]], c); j.bidang([[A[0] - u, y + d, A[2]], [A[0] - u, y - d, A[2]], [C[0] - v, y - d, C[2]], [C[0] - v, y + d, C[2]]], c)
  }
}

/** Tugu Makalangan (2024, 14 m) di gerbang utama: pulau segitiga berlidah api merah bata, tembok kelabu bertulisan jingga. */
export function gerbang(l: Lahan) {
  const x = 293, y = -650, t = l.di(x, y, 0.06), j = t.kulit, api = cat(0x6b352b, 0.4, B.panel, 0.7, 0.15), abu = cat(0x8f9698, 0.5, B.beton)
  for (const [u, h, r, w] of [[-2, 8.8, -1.3, 0.62], [-1.25, 11.2, -0.9, 0.66], [-0.45, 12.6, 0.8, 0.7], [0.4, 14, 1.3, 0.7], [1.2, 11.6, 1.1, 0.64], [2, 9.4, 1.5, 0.6]] as const) lidah(l, u, (Math.round(u * 1.25) % 2 === 0 ? -0.5 : 0.7) + Math.abs(u) * 0.2, h, w, r, api)
  for (const s of [-1, 1]) { lidah(l, s * 6.2, 0.6, 3.6, 0.9, s * 1.1, api); lidah(l, s * 5.5, 1.1, 2.7, 0.7, s * 0.7, api) }
  j.kotak(-8, -1.7, -1.5, 8, -1.2, 1.15, abu, "k"); j.kotak(-9.6, -5.6, -2.2, 9.6, -5.2, 0.55, abu, "k")
  tulis(j, "UNIVERSITAS PADJADJARAN", 0, 1.22, 0.74, cat(0xdf6420, 0.2, B.polos, 0.5), { rata: "tengah", tebal: 0.16, y: -1.35 })
  j.bidang([[3.4, -4.4, 0.1], [6.6, -4.4, 0.1], [6.6, -3.1, 1], [3.4, -3.1, 1]], cat(0x232527, 0.2, B.keramik, 0.4)); j.kotak(3.4, -3.1, -0.5, 6.6, -2.9, 1, cat(0x232527, 0.2, B.keramik, 0.4))
  const a = seeded(9)
  for (let k = 0; k < 34; k++) t.perdu(a, -8.8 + k * 0.53, -4.7 + a() * 0.3, -0.1, 0.28 + a() * 0.12, 0.4 + a() * 0.2, k % 7 < 3 ? [0x7f2f3a, 0x923a45] : [0x5a7a2c, 0x6d8c36])
  l.terang(x, y - 3, 1, 9, 1, 0xffcf9a)
}

export const KOLAM: ReadonlyArray<Xy> = [[-262, 465], [-254.5, 458], [-220.7, 483.3], [-237, 501.6]]
/** Kolam panjang di muka rektorat, tiang bendera di ujungnya. */
export function kolamRektorat(l: Lahan) {
  const P = KOLAM, z = Math.max(...P.flatMap(([x, y], i) => { const b = P[(i + 1) % 4]!; return [0, 0.25, 0.5, 0.75].map((f) => l.z(x + (b[0] - x) * f, y + (b[1] - y) * f)) })) + 0.12, j = l.di(0, 0, 0, 0).kulit, abu = cat(0x7d8080, 0.5, B.andesit), rumput = cat(0x57681f, 0.6, B.rumput)
  l.air.di(0, 0); l.air.bidang(P.map(([x, y]): V3 => [x, y, z - 0.2]), cat(0x55633f, 0.6))
  P.forEach((a, i) => { const b = P[(i + 1) % 4]!; j.balok([a[0], a[1], z - 1.1], [b[0], b[1], z - 1.1], 0.55, 2.5, abu) })
  // islands of low planting in the water, as the photographs show
  for (const [x, y, r] of [[-232, 489, 2.4], [-243.5, 477.5, 2.2], [-254, 466, 1.8]] as const) { j.silinder(x, y, z - 1, z + 0.16, r, r, 28, abu, false); j.cakram(x, y, z + 0.16, r, 28, rumput); j.silinder(x, y, z + 0.1, z + 0.7, 0.9, 0.7, 16, abu); l.air.cakram(x, y, z + 0.71, 0.62, 16, cat(0x55633f, 0.6)) }
  const t = l.di(-217.8, 503.6), putih = cat(0xe9e9e4, 0.2, B.polos, 0.5, 0.2)
  for (let k = 0; k < 4; k++) t.kulit.silinder(0, 0, -1, 0.18 + k * 0.17, 3.4 - k * 0.65, 3.4 - k * 0.65, 36, k % 2 ? abu : cat(0x9c5b49, 0.4, B.keramik))
  t.kulit.silinder(0, 0, 0.6, 17, 0.1, 0.05, 10, putih); t.kulit.silinder(0, 0, 17, 17.15, 0.12, 0.12, 10, cat(0xd6a52e, 0.2, B.polos, 0.4, 0.7))
  for (const [z0, w] of [[15.8, 0xc4232b], [14.8, 0xf0efec]] as const) { const G = Array.from({ length: 9 }, (_, i): Xy => [0.06 + i * 0.36, Math.sin(i * 0.9) * 0.16 * (i / 8)]); t.kulit.kisi([G.map(([x, y]): V3 => [x, y, z0]), G.map(([x, y]): V3 => [x, y, z0 + 1])], cat(w, 0.15)); t.kulit.kisi([G.map(([x, y]): V3 => [x, y, z0]), G.map(([x, y]): V3 => [x, y, z0 + 1])], cat(w, 0.15), true) }
}

/** Stadion Jati Padjadjaran: garis lapangan, gawang, bangku cadangan, dan empat tiang lampu sorot. */
export function stadion(l: Lahan) {
  const S = -0.052, C: Xy = [365.5, -558.5], c = Math.cos(S), s = Math.sin(S), P = (u: number, v: number): Xy => [C[0] + u * c - v * s, C[1] + u * s + v * c], W = 32, H = 49, putih = cat(0xe9ebe2, 0.2), o = { dz: 0.02 } as const
  const garis = (...p: ReadonlyArray<Xy>) => l.garis(p.map(([u, v]) => P(u, v)), 0.12, putih, null, o)
  for (let k = 0; k < 10; k += 2) { const a = -H + (k * H) / 5, b = a + H / 5; l.hampar([P(-W, a), P(W, a), P(W, b), P(-W, b)], cat(0x515f1b, 0.6, B.rumput), { dz: 0.008 }) }
  garis([-W, -H], [W, -H], [W, H], [-W, H], [-W, -H]); garis([-W, 0], [W, 0]); l.busur(...P(0, 0), 9.15, 0.12, putih, 0, TAU, o); l.busur(...P(0, 0), 0.15, 0.3, putih, 0, TAU, o)
  for (const e of [-1, 1]) {
    garis([-20.15, e * H], [-20.15, e * (H - 16.5)], [20.15, e * (H - 16.5)], [20.15, e * H]); garis([-9.16, e * H], [-9.16, e * (H - 5.5)], [9.16, e * (H - 5.5)], [9.16, e * H])
    const q = P(0, e * (H - 11)), g = S - (e * Math.PI) / 2; l.busur(...q, 9.15, 0.12, putih, g - 0.92, g + 0.92, o); l.busur(...q, 0.1, 0.2, putih, 0, TAU, o)
    const p = P(0, e * H), t = l.di(p[0], p[1], S + (e < 0 ? Math.PI : 0)), w = cat(0xf0f0ec, 0.2, B.polos, 0.5)
    for (const x of [-3.72, 3.72]) { t.kulit.silinder(x, 0, 0, 2.44, 0.06, 0.06, 10, w); t.kulit.balok([x, 0, 2.44], [x, 1.9, 0.05], 0.05, 0.05, w) } t.kulit.balok([-3.72, 0, 2.44], [3.72, 0, 2.44], 0.12, 0.12, w)
    for (let x = -3.6; x < 3.7; x += 0.24) t.rinci.balok([x, 0, 2.42], [x, 1.88, 0.05], 0.012, 0.012, w, false)
  }
  for (const [x, y] of [[391.5, -479.5], [322, -497], [409.5, -628], [333, -641]] as const) {
    const g = Math.atan2(C[1] - y, C[0] - x), t = l.di(x, y, g + Math.PI / 2), baja = cat(0xa9aeb0, 0.35, B.polos, 0.55, 0.5)
    t.kulit.silinder(0, 0, -1, 0.6, 0.7, 0.7, 12, cat(0x9a958a, 0.7, B.beton)); t.kulit.silinder(0, 0, 0.4, 27, 0.36, 0.16, 12, baja)
    for (let r = 0; r < 3; r++) { t.kulit.balok([-2.9, -0.2, 25.2 + r * 1.1], [2.9, -0.2, 25.2 + r * 1.1], 0.12, 0.12, baja); for (let k = 0; k < 6; k++) { const u = -2.5 + k; t.kulit.kotak(u - 0.33, -0.55, 25 + r * 1.1, u + 0.33, -0.25, 25.6 + r * 1.1, cat(0x3d4143, 0.3), ""); t.kulit.bidang([[u - 0.28, -0.56, 25.04 + r * 1.1], [u + 0.28, -0.56, 25.04 + r * 1.1], [u + 0.28, -0.56, 25.56 + r * 1.1], [u - 0.28, -0.56, 25.56 + r * 1.1]], cat(0xe7ecec, 0.1, B.polos, 0.3)) } }
  }
  for (const v of [-9, 9]) { const p = P(W + 3.4, v), t = l.di(p[0], p[1], S - Math.PI / 2), b = cat(0x2f63ad, 0.35); t.kulit.kotak(-3, -0.4, 0, 3, 0.1, 0.45, b); t.kulit.kotak(-3.1, 0.75, 0, 3.1, 0.82, 2, cat(0xb7c4cc, 0.2, B.polos, 0.4)); t.kulit.bidang([[-3.1, -0.7, 2.2], [3.1, -0.7, 2.2], [3.1, 0.8, 2], [-3.1, 0.8, 2]], cat(0xb7c4cc, 0.2, B.polos, 0.4)) }
}

// ---------------------------------------------------------------- the plaza below the rectorate
/** Plaza berteras di lereng bawah rektorat: dua lingkaran dan satu busur paving kuning, diapit tembok rendah putih. */
export function plazaRektorat(l: Lahan) {
  const kuning = cat(0xb08a3e, 0.35, B.paving), putih = cat(0xd6d2c6, 0.45, B.beton), abu = cat(0x8c8a84, 0.5, B.beton)
  const cakram = (x: number, y: number, r: number) => { const N = 28; for (let i = 0; i < N; i++) { const a = (i / N) * TAU, b = ((i + 1) / N) * TAU; l.hampar([[x, y], [x + Math.cos(a) * r, y + Math.sin(a) * r], [x + Math.cos(b) * r, y + Math.sin(b) * r]], kuning, { lapis: "andesit" }) } l.busur(x, y, r, 0.35, putih, 0, TAU, { lapis: "andesit", dz: 0.012 }) }
  cakram(-137.8, 486, 6.3); cakram(-117, 440.5, 4.6)
  // the band across the middle bows downhill
  const T: Xy = [-139, 458.1], E: Xy = [-119.2, 467.8], L = Math.hypot(E[0] - T[0], E[1] - T[1]), t: Xy = [(E[0] - T[0]) / L, (E[1] - T[1]) / L], N = 10, W = 3.2
  const P = (f: number, d: number): Xy => { const k = d + 2.4 * 4 * f * (1 - f); return [T[0] + t[0] * L * f - t[1] * k, T[1] + t[1] * L * f + t[0] * k] }
  for (let i = 0; i < N; i++) l.hampar([P(i / N, -W), P((i + 1) / N, -W), P((i + 1) / N, W), P(i / N, W)], kuning, { lapis: "andesit" })
  const tembok = (p: ReadonlyArray<Xy>, h: number) => { for (let i = 0; i + 1 < p.length; i++) { const a = p[i]!, b = p[i + 1]!, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 3)); for (let k = 0; k < n; k++) {
    const A: Xy = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n], C: Xy = [a[0] + ((b[0] - a[0]) * (k + 1)) / n, a[1] + ((b[1] - a[1]) * (k + 1)) / n], j = l.di(0, 0, 0, 0).kulit, za = l.medan(...A) + h, zb = l.medan(...C) + h
    j.balok([...A, za - 0.45], [...C, zb - 0.45], 0.28, 1.1, putih, true); j.balok([...A, za + 0.13], [...C, zb + 0.13], 0.4, 0.09, abu, true)
  } } }
  tembok([[-150.3, 473], [-139.5, 457], [-122.3, 431.4], [-107, 414]], 0.55); tembok([[-119.6, 488], [-112.6, 463], [-103, 424], [-101, 412]], 0.55)
  for (const e of [-W, W]) { tembok([P(0.02, e), P(0.1, e), P(0.2, e)], 0.7); tembok([P(0.8, e), P(0.9, e), P(0.98, e)], 0.7) }
}

// ---------------------------------------------------------------- the viaduct
/** Sumbu Jembatan Cincin (viaduk Cikuda) dari ujung timur laut ke barat daya. */
const CINCIN: ReadonlyArray<Xy> = [[619.6, 34.6], [610.1, 22.9], [598.8, 8.6], [589.1, -4.3], [578.6, -20.6], [572.8, -30.8], [566.6, -44.9], [560.2, -61], [554.6, -76.1], [550.4, -90]]
const RUAS = CINCIN.slice(1).map((b, i) => ({ a: CINCIN[i]!, b, L: Math.hypot(b[0] - CINCIN[i]![0], b[1] - CINCIN[i]![1]) })), PANJANG = RUAS.reduce((s, r) => s + r.L, 0), LEBAR = 3.6
function titik(s: number): { x: number; y: number; h: number } {
  let q = s
  for (const [i, r] of RUAS.entries()) { if (q <= r.L || i === RUAS.length - 1) { const f = q / r.L; return { x: r.a[0] + (r.b[0] - r.a[0]) * f, y: r.a[1] + (r.b[1] - r.a[1]) * f, h: Math.atan2(r.b[1] - r.a[1], r.b[0] - r.a[0]) } } q -= r.L }
  return { x: 0, y: 0, h: 0 }
}
/** Tinggi lantai jembatan di jarak `s` dari ujung timur laut, dari tanah di kedua ujungnya. */
const dek = (tanah: Tanah, s: number) => { const A = titik(0), C = titik(PANJANG); return tanah.medan.tinggi(A.x, A.y) * (1 - s / PANJANG) + tanah.medan.tinggi(C.x, C.y) * (s / PANJANG) + 0.12 }
export function lantaiCincin(tanah: Tanah) {
  return (x: number, y: number, dari?: number): number | null => {
    if (x < 545 || x > 625 || y < -95 || y > 40) return null
    let s = 0
    for (const r of RUAS) {
      const tx = (r.b[0] - r.a[0]) / r.L, ty = (r.b[1] - r.a[1]) / r.L, u = (x - r.a[0]) * tx + (y - r.a[1]) * ty, v = (y - r.a[1]) * tx - (x - r.a[0]) * ty
      if (u >= -0.3 && u <= r.L + 0.3 && Math.abs(v) < LEBAR / 2) { const z = dek(tanah, s + u); return dari === undefined || dari > z - 1.6 ? z : null }
      s += r.L
    }
    return null
  }
}
/** Viaduk bata dan batu tahun 1918: sepuluh lengkung setengah lingkaran di atas tiang-tiang yang melebar ke bawah. */
export function jembatanCincin(l: Lahan) {
  const N = 10, bentang = (PANJANG - 14) / N, s0 = 7, j = l.di(0, 0, 0, 0).kulit, batu = cat(0x9d8c70, 0.7, B.batubelah, 1), bata = cat(0x9a7a5c, 0.65, B.bata, 1), tua = cat(0x85765f, 0.75, B.beton, 1)
  const di = (s: number, v: number, z: number): V3 => { const p = titik(s); return [p.x - Math.sin(p.h) * v, p.y + Math.cos(p.h) * v, z] }, w = LEBAR / 2 + 0.15
  const mulus = (s: number) => dek(l.tanah, s)
  for (let k = 0; k < N; k++) {
    const a = s0 + k * bentang, tp = 1.15, r = bentang / 2 - tp / 2, m = a + bentang / 2, zt = mulus(m) - 1.05 - r, n = 18
    for (let i = 0; i < n; i++) {
      const g0 = Math.PI - (i / n) * Math.PI, g1 = Math.PI - ((i + 1) / n) * Math.PI, S0 = m + Math.cos(g0) * r, S1 = m + Math.cos(g1) * r, h0 = zt + Math.sin(g0) * r, h1 = zt + Math.sin(g1) * r
      for (const e of [-1, 1]) {
        const muka: ReadonlyArray<V3> = [di(S0, e * w, h0), di(S1, e * w, h1), di(S1, e * w, mulus(S1)), di(S0, e * w, mulus(S0))], cincin: ReadonlyArray<V3> = [di(S0, e * (w + 0.08), h0), di(S1, e * (w + 0.08), h1), di(m + Math.cos(g1) * (r + 0.55), e * (w + 0.08), zt + Math.sin(g1) * (r + 0.55)), di(m + Math.cos(g0) * (r + 0.55), e * (w + 0.08), zt + Math.sin(g0) * (r + 0.55))]
        j.bidang(e < 0 ? muka : [...muka].reverse(), batu); j.bidang(e < 0 ? cincin : [...cincin].reverse(), tua)
      }
      j.bidang([di(S0, w, h0), di(S1, w, h1), di(S1, -w, h1), di(S0, -w, h0)], bata)
    }
  }
  for (let k = 0; k <= N; k++) {
    const s = s0 + k * bentang, p = titik(s), z = mulus(s), zt = z - 1.05 - (bentang / 2 - 0.575), t = l.t.di(p.x, p.y, p.h, 0), kaki = Math.min(l.medan(p.x, p.y), ...[-2.4, 2.4].map((e) => { const [x, y] = di(s, e, 0); return l.medan(x, y) })) - 0.8, q = t.kulit
    if (k === 0 || k === N) { q.kotak(-3.2 + (k ? 3 : 0), -w, kaki - 2, 3.2 - (k ? 0 : 3), w, z, batu, "k"); continue }
    q.kotak(-0.58, -w - 0.28, zt, 0.58, w + 0.28, z, batu, "k"); q.kotak(-0.82, -w - 0.42, zt - 0.32, 0.82, w + 0.42, zt, tua, "")
    // the pier widens towards its foot
    const h = Math.max(0.5, zt - 0.32 - kaki), b = Math.min(0.75, h * 0.07), A = (e: number, zz: number): ReadonlyArray<V3> => [[-0.62 - e, -w - 0.2 - e * 1.4, zz], [0.62 + e, -w - 0.2 - e * 1.4, zz], [0.62 + e, w + 0.2 + e * 1.4, zz], [-0.62 - e, w + 0.2 + e * 1.4, zz]], u = A(b, kaki), v = A(0, zt - 0.3)
    for (let i = 0; i < 4; i++) q.bidang([u[i]!, u[(i + 1) % 4]!, v[(i + 1) % 4]!, v[i]!], batu)
  }
  const n = 60, trap = (v0: number, v1: number, z0: number, z1: number, c: Cat) => {
    for (let i = 0; i < n; i++) { const a = (i / n) * PANJANG, b = ((i + 1) / n) * PANJANG, za = mulus(a), zb = mulus(b); j.bidang([di(a, v0, za + z1), di(b, v0, zb + z1), di(b, v1, zb + z1), di(a, v1, za + z1)], c); j.bidang([di(a, v0, za + z0), di(b, v0, zb + z0), di(b, v0, zb + z1), di(a, v0, za + z1)], c); j.bidang([di(b, v1, zb + z0), di(a, v1, za + z0), di(a, v1, za + z1), di(b, v1, zb + z1)], c) }
  }
  trap(-w - 0.25, w + 0.25, -0.35, 0, cat(0x8d887d, 0.65, B.beton)); for (const e of [-1, 1]) trap(e * w - 0.17, e * w + 0.17, 0, 0.85, tua)
  for (let s = s0 + bentang; s < PANJANG - 8; s += bentang * 2) { const p = di(s, w + 0.05, mulus(s)), t = l.t.di(p[0], p[1], titik(s).h - Math.PI / 2, p[2]), c = cat(0x8e9496, 0.4, B.polos, 0.6, 0.4); t.kulit.silinder(0, 0, 0.8, 5.6, 0.05, 0.035, 8, c); t.kulit.balok([0, 0, 5.55], [1.1, 0, 5.8], 0.05, 0.05, c); t.kulit.kotak(0.9, -0.1, 5.76, 1.5, 0.1, 5.86, c, ""); const q = t.kulit.peta(1.2, 0); l.terang(q[0], q[1], 5.6, 9, 0.8, 0xfff1da) }
}
