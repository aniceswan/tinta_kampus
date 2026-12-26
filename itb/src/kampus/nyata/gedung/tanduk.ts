/**
 * Atap bertanduk gedung-gedung pusaka di selatan kampus, digambar dari ukuran yang terbaca: lereng curam yang patah
 * menjadi landai, tepi bersusun dua dengan celah gelap di antaranya, bubungan yang melengkung naik menjadi tanduk di atas
 * lubang angin berambang lengkung, papan lis yang ekornya menindih lereng, bagian tengah yang terangkat, dan penutup
 * pinggul seng bergaris tiga. Bingkainya bingkai Tukang yang sedang berlaku: u (x) sepanjang bubungan, v (y) melintang.
 */
import type { Xy } from "../../types.ts"
import type { Jaring, V3 } from "../jaring.ts"
import { lereng } from "./gunungan.ts"
import { B, type Cat, type Tukang } from "./tukang.ts"

/** Persegi mendatar: u barat, u timur, v selatan, v utara, dan tingginya. */
export type Tepi = readonly [number, number, number, number, number]

/** Bidang yang dijamin menghadap ke arah (nx, ny, nz). */
export function hadap(j: Jaring, p: ReadonlyArray<V3>, cat: Cat, nx: number, ny: number, nz: number, putar = false) {
  let x = 0, y = 0, z = 0
  for (let i = 0; i < p.length; i++) { const a = p[i]!, b = p[(i + 1) % p.length]!; x += (a[1] - b[1]) * (a[2] + b[2]); y += (a[2] - b[2]) * (a[0] + b[0]); z += (a[0] - b[0]) * (a[1] + b[1]) }
  j.bidang(x * nx + y * ny + z * nz >= 0 ? p : [...p].reverse(), cat, putar)
}

const tambah = (a: V3, b: V3, k: number): V3 => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]
const kurang = (a: V3, b: V3): V3 => [a[0] - b[0], a[1] - b[1], a[2] - b[2]]
const silang = (a: V3, b: V3): V3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]
const satuan = (a: V3): V3 => { const l = Math.hypot(...a) || 1; return [a[0] / l, a[1] / l, a[2] / l] }
export const antara = (a: V3, b: V3, f: number): V3 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]

/** Penampang setengah penutup pinggul: bagian dari setengah lebarnya, dan tingginya dari lereng (m). */
const BILAH = [[0, 0.105], [0.17, 0.1], [0.24, 0.045], [0.62, 0.04], [0.68, 0.085], [1, 0.08], [1, -0.01]] as const

/**
 * Penutup pinggul bergaris tiga di sepanjang titik-titik `p` (dari atas ke tepi). `sisi[i]`: satu titik di lereng kiri dan satu
 * di lereng kanan ruas ke-i, supaya tiap belahnya rebah di lerengnya sendiri.
 */
export function jurai(t: Tukang, p: ReadonlyArray<V3>, sisi: ReadonlyArray<readonly [V3, V3]>, lebar: number, cat: Cat, ujung: Cat | null = null) {
  // on either side of the hip: the direction down its own slope, and that slope's normal
  const n = p.length - 1, belah = (q: V3, a: V3, h: V3): readonly [V3, V3] => {
    const r = kurang(q, a), d = satuan(tambah(r, h, -(r[0] * h[0] + r[1] * h[1] + r[2] * h[2]))), m = satuan(silang(h, d))
    return [d, m[2] < 0 ? [-m[0], -m[1], -m[2]] : m]
  }
  const bingkai = sisi.map(([q, r], i) => { const h = satuan(kurang(p[i + 1]!, p[i]!)); return [belah(q, p[i]!, h), belah(r, p[i]!, h)] as const })
  const simpul = (i: number, b: 0 | 1) => {
    const a = bingkai[Math.max(0, i - 1)]![b], c = bingkai[Math.min(n - 1, i)]![b], d = satuan(tambah(a[0], c[0], 1)), m = satuan(tambah(a[1], c[1], 1)), punggung = satuan(tambah(tambah(bingkai[Math.max(0, i - 1)]![0][1], bingkai[Math.min(n - 1, i)]![0][1], 1), tambah(bingkai[Math.max(0, i - 1)]![1][1], bingkai[Math.min(n - 1, i)]![1][1], 1), 1))
    return BILAH.map(([f, y], k) => tambah(tambah(p[i]!, d, (f * lebar) / 2), k < 2 ? punggung : m, y))
  }
  for (const b of [0, 1] as const) for (let i = 0; i < n; i++) {
    const A = simpul(i, b), C = simpul(i + 1, b), [d, m] = bingkai[i]![b]
    for (let k = 0; k + 1 < BILAH.length; k++) {
      const [f0, y0] = BILAH[k]!, [f1, y1] = BILAH[k + 1]!, N = tambah([d[0] * (y0 - y1), d[1] * (y0 - y1), d[2] * (y0 - y1)], m, ((f1 - f0) * lebar) / 2)
      hadap(t.kulit, [A[k]!, C[k]!, C[k + 1]!, A[k + 1]!], cat, ...N)
    }
  }
  if (!ujung) return
  // the dark folded end over the corner of the eaves
  const q = p[n]!, h = satuan(kurang(q, p[n - 1]!)); t.kulit.balok(tambah(tambah(q, h, -0.05), [0, 0, 1], 0.03), tambah(tambah(q, h, 0.09), [0, 0, 1], 0.045), lebar * 0.92, 0.15, ujung, true)
}

/** Penutup bubungan: badan pipih dengan lis di punggungnya, mengikuti lengkungnya. */
export function bubungan(t: Tukang, p: ReadonlyArray<V3>, badan: Cat, lis: Cat, lebar = 0.24) {
  for (let i = 0; i + 1 < p.length; i++) { t.kulit.balok(tambah(p[i]!, [0, 0, 1], 0.03), tambah(p[i + 1]!, [0, 0, 1], 0.03), lebar, 0.16, badan, i === 0 || i + 2 === p.length); t.kulit.balok(tambah(p[i]!, [0, 0, 1], 0.125), tambah(p[i + 1]!, [0, 0, 1], 0.125), lebar * 0.5, 0.05, lis, false) }
}

export interface AtapTanduk {
  /** Ujung tanduk barat dan timur, tinggi bubungannya, dan kenaikan tanduk di atasnya. */
  readonly tanduk: readonly [number, number, number, number]
  /** Kaki lubang angin: u barat, u timur, tingginya. */
  readonly kaki: readonly [number, number, number]
  /** Ekor papan lis: mundurnya dari ujung tanduk, dan tingginya di lereng. */
  readonly ekor: readonly [number, number]
  /** Garis patah lereng, tepi atas, dan (bila ada) tepi bawah yang bersusun di bawahnya. */
  readonly patah: Tepi
  readonly tepi: Tepi
  readonly susun?: Tepi
  /** Kemiringan susun bawah itu (naik per m); bawaannya mengikuti lereng di atasnya. */
  readonly landai?: number
  /** Bagian tengah yang terangkat: pusat u, setengah panjang di bubungan dan di kakinya, jarak kakinya dari bubungan, kenaikan di tengah dan di ujungnya. */
  readonly tengah?: readonly [number, number, number, number, number, number]
  readonly atap: Cat
  /** Lereng curam di kedua ujungnya; bawaannya sama dengan atapnya. */
  readonly curam?: Cat
  readonly jurai: Cat
  readonly lebarJurai?: number
  readonly bubung: Cat
  readonly lis: Cat
  /** Sisi bawah tepi atap, dan seberapa jauh ia masuk sampai dinding. */
  readonly langit: Cat
  readonly masuk?: number
  /** Sisi bawah tanduk, tampak dari depan sebagai ambang lengkung kelabu. */
  readonly plafon?: Cat
  /** Sisi tanpa tepi bawah dan tanpa langit-langit, dari huruf "s n b t" (menempel pada bangunan lain). */
  readonly tanpa?: string
  /** Ujung ("b" atau "t") yang lereng dan pinggul bawahnya digambar pemanggilnya sendiri: hanya sampai garis patahnya. */
  readonly lepas?: "b" | "t"
  /** Ujung ("b", "t", atau "bt") yang terpotong tegak karena masuk ke atap lain: tanpa tanduk, lubang angin, dan pinggul. Kaki, patah, dan tepinya di sana sama dengan ujung bubungannya. */
  readonly sambung?: string
  /** Garis tipis di patahan lereng. */
  readonly garis?: Cat
}
const gelapSekali: Cat = { b: B.polos, w: 0x0e0c0b, r: 1.5 }, lubangAngin: Cat = { b: B.papan, w: 0x4b4641, k: 0.2, r: 1.1 }

export function atapTanduk(t: Tukang, g: AtapTanduk) {
  const j = t.kulit, [T0, T1, zr, naik] = g.tanduk, [K0, K1, zk] = g.kaki, [mundur, ze] = g.ekor, P = g.patah, E = g.tepi, zp = P[4], curam = g.curam ?? g.atap, L = g.lebarJurai ?? 0.55, tanpa = g.tanpa ?? ""
  const kem = [(zr - zp) / -P[2], (zr - zp) / P[3]] as const, sudut = [[T0, K0, P[0], E[0]], [T1, K1, P[1], E[1]]] as const, lk = Math.min(3.1, (T1 - T0) * 0.4), sambung = [g.sambung?.includes("b") ?? false, g.sambung?.includes("t") ?? false] as const, dalam0 = sambung[0] ? T0 : T0 + lk, dalam1 = sambung[1] ? T1 : T1 - lk
  const lebih = (u: number, n = 2.2) => { const c = u < dalam0 ? (dalam0 - u) / lk : u > dalam1 ? (u - dalam1) / lk : 0; return naik * Math.pow(Math.min(1, c), n) }
  for (const [i, s] of [[0, -1], [1, 1]] as const) {
    const m = kem[i], vp = P[2 + i]!, ve = (s * (zr - ze)) / m, vk = (s * (zr - zk)) / m, f = (ze - zp) / (zk - zp), h0 = P[0] + (K0 - P[0]) * f, h1 = P[1] + (K1 - P[1]) * f
    lereng(t, [[E[0], E[2 + i]!, E[4]], [E[1], E[2 + i]!, E[4]], [P[1], vp, zp], [P[0], vp, zp]], g.atap)
    lereng(t, [[P[0], vp, zp], [P[1], vp, zp], [h1, ve, ze], [h0, ve, ze]], g.atap)
    lereng(t, [[h0, ve, ze], [h1, ve, ze], [K1, vk, zk], [K0, vk, zk]], g.atap)
    lereng(t, [[dalam0, vk, zk], [dalam1, vk, zk], [dalam1, 0, zr], [dalam0, 0, zr]], g.atap)
    if (g.garis) j.balok([P[0], vp + s * 0.01, zp + 0.012], [P[1], vp + s * 0.01, zp + 0.012], 0.07, 0.03, g.garis, false)
    // the two ends sweep up into the horns; their edge runs from the tip down over the slope to the tail of the barge board
    for (const [k, e] of [[0, -1], [1, 1]] as const) {
      if (sambung[k]) continue
      const [T, K] = sudut[k], di = k ? dalam1 : dalam0, R = 7, C = 6, U = (q: number) => T - e * mundur * Math.pow(q, 0.92), H = (q: number) => naik * Math.pow(1 - q, 1.7) + 0.09
      const muka: Array<Array<V3>> = []
      for (let r = 0; r <= R; r++) { const q = r / R, dv = Math.abs(ve) * q; muka.push(Array.from({ length: C + 1 }, (_, c): V3 => { const a = c / C, u = di + (U(q) - di) * a; return [u, s * dv, zr - m * dv + 0.015 + H(q) * Math.pow(a, 2.2)] })) }
      j.kisi(muka, g.atap, e * s < 0)
      // edge of the barge board, its broad grey underside, and the black hollow behind it
      const Q = 8, ub = K - e * 1.5, tepi = (q: number): V3 => { const dv = Math.abs(ve) * q; return [U(q), s * dv, zr - m * dv + H(q) + 0.015] }
      const garis = (q: number): readonly [V3, V3, V3, V3] => { const a = tepi(q); return [a, [a[0], a[1], a[2] - 0.17 + 0.05 * q], [a[0] - e * 0.6 * (1 - 0.7 * q), a[1] * 0.84, a[2] - 0.42 + 0.16 * q], [ub, a[1], zr - Math.abs(a[1]) * m - 0.22]] }
      for (let r = 0; r < Q; r++) {
        const [a, a1, a2, a3] = garis(r / Q), [b, b1, b2, b3] = garis((r + 1) / Q)
        hadap(j, [a, b, b1, a1], g.lis, e, s * 0.6, 0); hadap(j, [a1, b1, b2, a2], g.plafon ?? lubangAngin, e * 0.5, 0, -1); hadap(j, [a2, b2, b3, a3], gelapSekali, e * 0.3, 0, -1)
        // a rib along the edge of the board, seen as its rim
        t.rinci.balok([a[0] + e * 0.012, a[1] + s * 0.02, a[2] + 0.02], [b[0] + e * 0.012, b[1] + s * 0.02, b[2] + 0.02], 0.07, 0.05, g.lis, true)
      }
      // the tail: a pointed board lying on the slope
      const x = tepi(1), arah = kurang(tepi(1), tepi(0.8)); j.balok(tambah(x, arah, -1), tambah(x, arah, 0.42), 0.16, 0.12, g.lis, true)
    }
  }
  for (const [k, e] of [[0, -1], [1, 1]] as const) {
    if (sambung[k]) { hadap(j, [[sudut[k][0], P[2], zp], [sudut[k][0], P[3], zp], [sudut[k][0], 0, zr]], g.lis, e, 0, 0); continue }
    const [, K, p, u] = sudut[k], vS = -(zr - zk) / kem[0], vN = (zr - zk) / kem[1]
    const lepas = g.lepas === (k ? "t" : "b")
    if (!lepas) lereng(t, [[u, E[2], E[4]], [u, E[3], E[4]], [p, P[3], zp], [p, P[2], zp]], g.atap)
    lereng(t, [[p, P[2], zp], [p, P[3], zp], [K, vN, zk], [K, vS, zk]], curam)
    if (g.garis) j.balok([p + e * 0.01, P[2], zp + 0.012], [p + e * 0.01, P[3], zp + 0.012], 0.07, 0.03, g.garis, false)
    // the vent: a black back wall, the ledge on top of the steep face, the collar beam between the boards
    const ub = K - e * 1.5, zc = zr - 0.42 * kem[0] - 0.06
    // it stays just inside both slopes, or it would show through the shingles
    hadap(j, [[ub, -(zr - zk + 0.5) / kem[0] + 0.06, zk - 0.5], [ub, (zr - zk + 0.5) / kem[1] - 0.06, zk - 0.5], [ub, 0, zr - 0.05 * Math.max(...kem)]], gelapSekali, e, 0, 0)
    j.kotak(Math.min(ub, K + e * 0.05), vS, zk - 0.2, Math.max(ub, K + e * 0.05), vN, zk + 0.015, g.lis, "k")
    j.balok([K + e * 0.3, -0.5, zc], [K + e * 0.3, 0.5, zc], 0.14, 0.14, g.lis, true)
    for (const [i, s] of [[0, -1], [1, 1]] as const) {
      const v = s < 0 ? vS : vN, a: V3 = [K, v, zk], b: V3 = [p, P[2 + i]!, zp], c: V3 = [u, E[2 + i]!, E[4]]
      const atas = [[(P[0] + P[1]) / 2, P[2 + i]!, zp], [p, 0, zp]] as const
      if (lepas) jurai(t, [a, b], [atas], L, g.jurai)
      else jurai(t, [a, b, c], [atas, [[(E[0] + E[1]) / 2, E[2 + i]!, E[4]], [u, 0, E[4]]]], L, g.jurai, g.lis)
    }
  }
  tepiSusun(t, g, tanpa, L)
  const n = 22, pb: Array<V3> = []
  for (let i = 0; i <= n; i++) { const u = T0 + ((T1 - T0) * i) / n; if (!g.tengah || Math.abs(u - g.tengah[0]) > g.tengah[1] - 0.15) pb.push([u, 0, zr + lebih(u)]); else if (pb.length) { bubungan(t, pb, g.bubung, g.jurai); pb.length = 0 } }
  if (pb.length) bubungan(t, pb, g.bubung, g.jurai)
  if (g.tengah) tengahTerangkat(t, g, kem)
}

/** Tepi atas, celah gelap di bawahnya, tepi bawah yang menjorok lebih jauh, dan langit-langitnya. */
function tepiSusun(t: Tukang, g: AtapTanduk, tanpa: string, L: number) {
  const j = t.kulit, E = g.tepi, S = g.susun, h = "stnb", ring = (q: Tepi, d: number, z: number): Array<V3> => [[q[0] + d, q[2] + d, z], [q[1] - d, q[2] + d, z], [q[1] - d, q[3] - d, z], [q[0] + d, q[3] - d, z]]
  const N = [[0, -1], [1, 0], [0, 1], [-1, 0]] as const, luar = ring(E, 0, E[4])
  for (let i = 0; i < 4; i++) {
    const a = luar[i]!, b = luar[(i + 1) % 4]!, [nx, ny] = N[i]!, buang = tanpa.includes(h[i]!)
    if (g.lepas === h[i] || g.sambung?.includes(h[i]!)) continue
    // fascia of the upper eave
    hadap(j, [[a[0], a[1], a[2] + 0.02], [b[0], b[1], b[2] + 0.02], [b[0], b[1], b[2] - 0.15], [a[0], a[1], a[2] - 0.15]], g.lis, nx, ny, 0)
    if (!S) {
      if (!buang) langit(t, a, b, [nx, ny], g)
      continue
    }
    const k = 0.32, dalam = ring(E, k, 0), jarak = Math.abs(i % 2 ? (nx > 0 ? S[1] - E[1] : E[0] - S[0]) : ny > 0 ? S[3] - E[3] : E[2] - S[2]), m = g.landai ?? Math.min(0.72, (g.patah[4] - E[4]) / Math.max(0.5, Math.abs(i % 2 ? (nx > 0 ? E[1] - g.patah[1] : g.patah[0] - E[0]) : ny > 0 ? E[3] - g.patah[3] : g.patah[2] - E[2])))
    if (buang) continue
    const bawah = ring(S, 0, S[4]), c = bawah[i]!, d = bawah[(i + 1) % 4]!, zi = S[4] + (jarak + k) * m, p = dalam[i]!, q = dalam[(i + 1) % 4]!, kosong = (n: number) => tanpa.includes(h[(i + n) % 4]!)
    // where the neighbouring side has no lower eave the strip stops square at the upper edge
    const c1: V3 = kosong(3) ? (i % 2 ? [c[0], a[1], c[2]] : [a[0], c[1], c[2]]) : c, d1: V3 = kosong(1) ? (i % 2 ? [d[0], b[1], d[2]] : [b[0], d[1], d[2]]) : d
    lereng(t, [c1, d1, [q[0], q[1], zi], [p[0], p[1], zi]], g.atap)
    hadap(j, [[p[0], p[1], zi - 0.05], [q[0], q[1], zi - 0.05], [q[0], q[1], E[4]], [p[0], p[1], E[4]]], gelapSekali, nx, ny, 0)
    lereng(t, [[a[0], a[1], a[2] - 0.15], [b[0], b[1], b[2] - 0.15], [q[0], q[1], E[4] - 0.02], [p[0], p[1], E[4] - 0.02]], g.lis, true)
    hadap(j, [[c1[0], c1[1], c1[2] + 0.02], [d1[0], d1[1], d1[2] + 0.02], [d1[0], d1[1], d1[2] - 0.12], [c1[0], c1[1], c1[2] - 0.12]], g.lis, nx, ny, 0)
    langit(t, c1, d1, [nx, ny], g)
    if (!kosong(1)) {
      const atas: V3 = [q[0], q[1], zi]
      jurai(t, [atas, d], [[[(c[0] + d[0]) / 2, (c[1] + d[1]) / 2, S[4]], [d[0] - nx * 3, d[1] - ny * 3, S[4]]]], L, g.jurai, g.lis)
    }
  }
}
/** Langit-langit papan di bawah tepi atap, naik sedikit ke dinding, dengan kasau dan usuk pinggulnya. */
function langit(t: Tukang, a: V3, b: V3, [nx, ny]: readonly [number, number], g: AtapTanduk) {
  const w = g.masuk ?? 1.4, z = a[2] - 0.12, naik = w * 0.42, L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L
  const p: V3 = [a[0] + tx * w - nx * w, a[1] + ty * w - ny * w, z + naik], q: V3 = [b[0] - tx * w - nx * w, b[1] - ty * w - ny * w, z + naik]
  lereng(t, [[a[0], a[1], z], [b[0], b[1], z], q, p], g.langit, true)
  const kasau: Cat = { b: B.papan, w: 0x2a221d, k: 0.2 }
  for (let s = 0.7; s < L - 0.6; s += 1.05) { const l = Math.min(w, s, L - s), x = a[0] + tx * s, y = a[1] + ty * s; t.rinci.balok([x, y, z - 0.03], [x - nx * l, y - ny * l, z - 0.03 + (naik * l) / w], 0.06, 0.07, kasau, true) }
}

/** Bagian tengah yang terangkat dari kedua lereng, tebal di bubungan dan menipis ke kakinya, berpipi gelap di ujungnya. */
function tengahTerangkat(t: Tukang, g: AtapTanduk, kem: readonly [number, number]) {
  const [uc, a, b, vf, h0, h1] = g.tengah!, zr = g.tanduk[2], j = t.kulit, R = 6, C = 10
  const naik = (f: number, q: number) => (h0 + (h1 - h0) * Math.pow(Math.abs(f), 5)) * (1 - q) + 0.14 * q
  const P = (s: number, m: number, f: number, q: number): V3 => [uc + f * (a + (b - a) * q), s * vf * q, zr - m * vf * q + naik(f, q)]
  for (const [i, s] of [[0, -1], [1, 1]] as const) {
    const m = kem[i], muka = Array.from({ length: R + 1 }, (_, r) => Array.from({ length: C + 1 }, (_, c) => P(s, m, (c / C) * 2 - 1, r / R)))
    j.kisi(muka, g.atap, s < 0)
    // its foot casts a thin line on the slope
    hadap(j, [P(s, m, -1, 1), P(s, m, 1, 1), tambah(P(s, m, 1, 1), [0, 0, 1], -0.2), tambah(P(s, m, -1, 1), [0, 0, 1], -0.2)], g.lis, 0, s, 0)
    for (const e of [-1, 1]) for (let r = 0; r < R; r++) {
      const p = P(s, m, e, r / R), q = P(s, m, e, (r + 1) / R), bawah = (w: V3): V3 => [w[0] - e * 0.05, w[1], zr - m * Math.abs(w[1]) - 0.12]
      hadap(j, [p, q, bawah(q), bawah(p)], g.lis, e, 0, 0); j.balok([p[0] + e * 0.03, p[1], p[2] + 0.02], [q[0] + e * 0.03, q[1], q[2] + 0.02], 0.13, 0.1, g.lis, r === R - 1)
    }
  }
  bubungan(t, Array.from({ length: C + 1 }, (_, c) => P(1, kem[1], (c / C) * 2 - 1, 0)), g.bubung, g.jurai)
}

/**
 * Atap emper: bidang-bidang miring dari garis dinding `dalam` (setinggi z1) ke garis tepi `luar` (setinggi z0), titik demi
 * titik. Sudut cembung mendapat penutup pinggul, sudut cekung talang jurai. Garisnya terbuka; tutup sendiri bila perlu.
 */
export function emper(t: Tukang, dalam: ReadonlyArray<Xy>, luar: ReadonlyArray<Xy>, z1: number, z0: number, c: { readonly atap: Cat; readonly jurai: Cat; readonly lis: Cat; readonly langit: Cat; readonly lebarJurai?: number; readonly kasau?: number; readonly ujung?: boolean }) {
  const j = t.kulit, n = dalam.length
  for (let i = 0; i + 1 < n; i++) {
    const a = dalam[i]!, b = dalam[i + 1]!, p = luar[i]!, q = luar[i + 1]!, L = Math.hypot(q[0] - p[0], q[1] - p[1]), tx = (q[0] - p[0]) / L, ty = (q[1] - p[1]) / L, nx = ty, ny = -tx
    lereng(t, [[p[0], p[1], z0], [q[0], q[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], c.atap)
    lereng(t, [[p[0], p[1], z0 - 0.12], [q[0], q[1], z0 - 0.12], [b[0], b[1], z1 - 0.14], [a[0], a[1], z1 - 0.14]], c.langit, true)
    hadap(j, [[p[0], p[1], z0 + 0.02], [q[0], q[1], z0 + 0.02], [q[0], q[1], z0 - 0.13], [p[0], p[1], z0 - 0.13]], c.lis, nx, ny, 0)
    // gutter board under the edge, rafters across
    t.rinci.balok([p[0] - nx * 0.09, p[1] - ny * 0.09, z0 - 0.19], [q[0] - nx * 0.09, q[1] - ny * 0.09, z0 - 0.19], 0.05, 0.12, c.lis, true)
    const w = (a[0] - p[0]) * -nx + (a[1] - p[1]) * -ny, sa = (a[0] - p[0]) * tx + (a[1] - p[1]) * ty, sb = (b[0] - p[0]) * tx + (b[1] - p[1]) * ty
    for (let s = Math.min(0, sa) + 0.5; s < Math.max(L, sb) - 0.3; s += c.kasau ?? 0.95) {
      const l0 = Math.max(0, s < 0 ? s / Math.min(-0.01, sa) : 0, s > L ? (s - L) / Math.max(0.01, sb - L) : 0), l1 = Math.min(1, sa > 0.01 ? s / sa : 1, sb < L - 0.01 ? (L - s) / (L - sb) : 1)
      if (l1 - l0 < 0.12) continue
      const x = p[0] + tx * s, y = p[1] + ty * s, D = (f: number): V3 => [x - nx * w * f, y - ny * w * f, z0 - 0.19 + (z1 - z0) * f]; t.rinci.balok(D(l0 + 0.02), D(l1), 0.07, 0.11, c.langit, true)
    }
  }
  for (let i = 0; i < n; i++) {
    const o = dalam[i]!, u = luar[i]!, a: V3 = [o[0], o[1], z1], b: V3 = [u[0], u[1], z0]
    if (i === 0 || i === n - 1) { if (c.ujung !== false) j.balok([a[0], a[1], z1 + 0.03], [b[0], b[1], z0 + 0.03], 0.16, 0.1, c.lis, true); continue }
    const p = luar[i - 1]!, q = luar[i + 1]!, cembung = (u[0] - p[0]) * (q[1] - u[1]) - (u[1] - p[1]) * (q[0] - u[0]) > 0
    if (cembung) jurai(t, [a, b], [[[(p[0] + u[0]) / 2, (p[1] + u[1]) / 2, z0], [(q[0] + u[0]) / 2, (q[1] + u[1]) / 2, z0]]], c.lebarJurai ?? 0.55, c.jurai, c.lis)
    else j.balok([a[0], a[1], z1 + 0.015], [b[0], b[1], z0 + 0.015], 0.3, 0.03, c.lis, true)
  }
}
