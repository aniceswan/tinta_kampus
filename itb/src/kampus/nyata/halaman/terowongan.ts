/**
 * Terowongan dari Sunken Court ke Saraga (dibangun 1997, melintas di bawah Jalan Tamansari), jalan arak-arakan wisuda.
 * Panjang dan arahnya dari OpenStreetMap (72,5 m lurus di poros, lalu berbelok ke barat laut), rupanya dari foto sesudah
 * dipugar: penampang segi enam yang melebar setinggi pinggang lalu menyempit, rusuk hitam tebal berlampu hangat tiap 3 m dengan
 * rusuk tipis di antaranya, langit-langit datar berpetak cekung lima lajur, lantai batu gelap, tiang lebar di ujungnya, dan
 * gerbang besi bermotif segi enam di mulutnya. Di dalamnya hanya jalan: tidak ada meja, papan atau kios.
 * Yang ditaksir: lebar aula bawah, tinggi lantainya, dan landainya selasar sampai ke halaman Saraga.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, type Cat, type V3 } from "../gedung/tukang.ts"
import type { Lahan } from "./lahan.ts"
import { SUNKEN } from "./sunken.ts"

const CX = (SUNKEN.x0 + SUNKEN.x1) / 2, T = SUNKEN.T
/** Awal badan terowongan, undakan merah, lantai aula bawah, dan mulut utaranya. */
const Y0 = 365.4, UNDAK = { y: 419, n: 9, naik: 0.17, injak: 0.36 } as const, BAWAH = T - UNDAK.n * UNDAK.naik, YU = UNDAK.y + UNDAK.n * UNDAK.injak
const MULUT = { x: -13.3, y: 438.2 } as const
/** Garis tengahnya sesudah undakan. */
const BELOK: ReadonlyArray<Xy> = [[CX, YU], [CX, 427.5], [MULUT.x, 434.3], [MULUT.x, MULUT.y]]
/** Penampang: setengah lebar lantai, lutut dan tingginya, setengah lebar langit-langit datar; tinggi langit-langit atas dan di mulut utara. */
const W = 4.45, K = 5.1, TEGAK = 1.45, R = 1.3, PUNCAK = T + 4.2, PUNCAK_U = BAWAH + 5
/** Garis hitam mendatar tempat rusuk berakhir, dan setengah lebar portal beton di depannya. */
const GARIS = 2.9, TM = 4.58, miring = (d: number) => T + TEGAK + ((PUNCAK - T - TEGAK) * (K - d)) / (K - R)
/** Rusuk tebal pertama dan jaraknya; dipakai juga oleh cahayanya di bahan.ts. */
const RUSUK = { y: Y0 + 1.6, tiap: 3, n: 18 } as const
/** Tiang lebar di ujung poros. */
const TIANG = { y0: 431.4, y1: 435 } as const
/** Selasar: tepi barat, tepi timur, akhir yang landai, dan undakan ke halaman Saraga. */
const SEL = { x0: -16.6, x1: -10.5, y1: 452, n: 13, injak: 0.32, z1: 2.6, z2: 0.52 } as const, YS = SEL.y1 + SEL.n * SEL.injak
const landai = (y: number) => BAWAH + ((SEL.z1 - BAWAH) * Math.max(0, y - MULUT.y)) / (SEL.y1 - MULUT.y)

/** Lantai terowongan dan selasarnya, atau null di luarnya; `dari`: tinggi kaki, karena di atas terowongan ada jalan. */
export function lantaiTerowongan(x: number, y: number, dari = 1e9): number | null {
  if (y < SUNKEN.y1 || y > YS || x < -19 || x > CX + W) return null
  if (y > MULUT.y) {
    if (y < 441.2 ? x < -18.2 || x > -8.4 : x < SEL.x0 || x > SEL.x1) return null
    return y < SEL.y1 ? landai(y) : SEL.z1 - ((SEL.z1 - SEL.z2) * Math.ceil((y - SEL.y1) / SEL.injak)) / SEL.n
  }
  if (dari > 8) return null
  if (y > TIANG.y0 && Math.abs(x - CX) < R) return null
  if (y < YU) return Math.abs(x - CX) > W ? null : T - UNDAK.naik * Math.max(0, Math.ceil((y - UNDAK.y) / UNDAK.injak))
  for (let i = 1; i < BELOK.length; i++) {
    const [ax, ay] = BELOK[i - 1]!, [bx, by] = BELOK[i]!, ux = bx - ax, uy = by - ay, f = Math.max(0, Math.min(1, ((x - ax) * ux + (y - ay) * uy) / (ux * ux + uy * uy)))
    if (Math.hypot(x - ax - ux * f, y - ay - uy * f) < W + 0.5) return BAWAH
  }
  return null
}

// everything down here is lit by its own lamps, day and night: `e` is how much of their light a surface gets
const lantai = (e: number): Cat => ({ b: B.polos, w: 0x565554, k: 0.4, r: 0.75, e }), dinding = (e: number): Cat => ({ b: B.plester, w: 0xdcddda, k: 0.2, e })
const hitam: Cat = { b: B.polos, w: 0x2b2b2e, k: 0.1, r: 0.6, e: 0.17 }, acian: Cat = { b: B.beton, w: 0xd6d2c9, k: 0.35, e: 0.17 }, nat: Cat = { b: B.polos, w: 0x4b4947, k: 0.3, r: 0.8, e: 0.17 }, tepi: Cat = { b: B.polos, w: 0x504e4c, k: 0.3, r: 0.7, e: 0.17 }
const besi: Cat = { b: B.polos, w: 0x55524c, k: 0.3, r: 0.7, m: 0.4 }, baja: Cat = { b: B.polos, w: 0x434750, k: 0.25, r: 0.6, m: 0.35 }, hangat: Cat = { b: B.polos, w: 0xffb95e, e: 1 }
const tabung: Cat = { b: B.polos, w: 0xf4f7ff, e: 1 }, putih: Cat = { b: B.plester, w: 0xe9e8e3, k: 0.7 }, beton: Cat = { b: B.beton, w: 0x9a968c, k: 0.8 }

export function terowongan(l: Lahan) {
  const t = l.t, j = t.kulit, a = seeded(97)
  t.di(0, 0, 0, 0)
  /** Penampang di satu titik: pusat, arah ke kanan (sudah dipanjangkan di belokan), kaki dinding, tinggi dinding, bubungan. */
  interface Irisan { x: number; y: number; nx: number; ny: number; kaki: number; tegak: number; puncak: number; lutut?: number }
  const iris: Array<Irisan> = []
  for (let i = 0, n = 36; i <= n; i++) iris.push({ x: CX, y: Y0 + ((UNDAK.y - Y0) * i) / n, nx: 1, ny: 0, kaki: i < n ? T : BAWAH, tegak: T + TEGAK, puncak: PUNCAK })
  iris.push({ x: CX, y: YU, nx: 1, ny: 0, kaki: BAWAH, tegak: BAWAH + TEGAK, puncak: PUNCAK })
  const kanan = (i: number): Xy => { const [p, q] = [BELOK[i]!, BELOK[i + 1]!], L = Math.hypot(q[0] - p[0], q[1] - p[1]); return [(q[1] - p[1]) / L, -(q[0] - p[0]) / L] }
  for (let i = 1; i < BELOK.length; i++) {
    const [p, q] = [BELOK[i - 1]!, BELOK[i]!], r = kanan(i - 1), s = i + 1 < BELOK.length ? kanan(i) : r, k = 1 + r[0] * s[0] + r[1] * s[1], z0 = i === 1 ? PUNCAK : PUNCAK_U
    if (i === 2) { const [mx, my] = [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2]; iris.push({ x: mx, y: my, nx: r[0], ny: r[1], kaki: BAWAH, tegak: BAWAH + TEGAK, puncak: (PUNCAK + PUNCAK_U) / 2 }) }
    iris.push({ x: q[0], y: q[1], nx: (r[0] + s[0]) / k, ny: (r[1] + s[1]) / k, kaki: BAWAH, tegak: BAWAH + TEGAK, puncak: z0, ...(i === BELOK.length - 1 ? { lutut: W } : {}) })
  }
  const di = (q: Irisan, d: number, z: number): V3 => [q.x + q.nx * d, q.y + q.ny * d, z]
  iris.forEach((p, i) => {
    const q = iris[i + 1]
    if (!q) return
    const undak = p.y >= UNDAK.y - 0.01 && p.y < YU - 0.01
    for (const s of [-1, 1]) {
      const muka = (d0: (o: Irisan) => number, z0: (o: Irisan) => number, d1: (o: Irisan) => number, z1: (o: Irisan) => number, c: Cat) => { const v = [di(q, s * d0(q), z0(q)), di(p, s * d0(p), z0(p)), di(p, s * d1(p), z1(p)), di(q, s * d1(q), z1(q))]; j.bidang(s > 0 ? v : v.reverse(), c) }
      const lutut = (o: Irisan) => o.lutut ?? K, lurus = p.y < UNDAK.y - 0.01
      muka(() => W, () => p.kaki, lutut, (o) => o.tegak, acian)
      // strips, so that the light on the slope has points enough to follow; the first two end at the black line
      const g = (K - GARIS) / (K - R), f = [0, g / 2, g, (1 + g) / 2, 1]
      for (let k = 0; k < 4; k++) { const n = (a: number) => [(o: Irisan) => lutut(o) + (R - lutut(o)) * a, (o: Irisan) => o.tegak + (o.puncak - o.tegak) * a] as const, [d0, z0] = n(f[k]!), [d1, z1] = n(f[k + 1]!); muka(d0, z0, d1, z1, dinding(0.17)) }
      if (!lurus) muka(() => R, (o) => o.puncak, () => 0, (o) => o.puncak, dinding(0.17))
      // the shell under the earth: it only keeps the sun out
      const luar = (d0: number, z0: (o: Irisan) => number, d1: number, z1: (o: Irisan) => number) => { const v = [di(p, s * d0, z0(p)), di(q, s * d0, z0(q)), di(q, s * d1, z1(q)), di(p, s * d1, z1(p))]; j.bidang(s > 0 ? v : v.reverse(), beton) }
      luar(K + 0.12, () => p.kaki, K + 0.12, (o) => o.tegak); luar(K + 0.12, (o) => o.tegak, R, (o) => o.puncak + 0.34); luar(R, (o) => o.puncak + 0.34, 0, (o) => o.puncak + 0.34)
      if (!undak) { const v = [di(p, 0, p.kaki), di(p, s * W, p.kaki), di(q, s * W, p.kaki), di(q, 0, p.kaki)]; j.bidang(s > 0 ? v : v.reverse(), lantai(0.17)) }
    }
  })
  // where the high portal of bare concrete narrows to the tunnel itself
  for (const s of [-1, 1]) {
    const q = (p: ReadonlyArray<Xy>) => { const v = p.map(([d, z]): V3 => [CX + s * d, Y0, z]); j.bidang(s > 0 ? v : v.reverse(), dinding(0.05)) }
    q([[R, PUNCAK], [TM, miring(TM)], [TM, 9.72], [1.55, 11.75]]); q([[0, PUNCAK], [R, PUNCAK], [1.55, 11.75], [0, 11.75]])
    { const v = ([[TM, T + ((TM - W) / (K - W)) * TEGAK], [K, T + TEGAK], [TM, miring(TM)]] as const).map(([d, z]): V3 => [CX + s * d, Y0, z]); j.bidang(s > 0 ? v.reverse() : v, beton) }
  }
  // ------------------------------------------------------------ the floor: dark slabs in staggered rows, a border along each wall
  const garis = (x0: number, y0: number, x1: number, y1: number, z: number, c: Cat, m = j) => m.poligon([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z + 0.006, c)
  for (const s of [-1, 1]) { const p = CX + s * W, q = CX + s * (W - 0.42); garis(Math.min(p, q), Y0, Math.max(p, q), UNDAK.y, T, tepi); garis(q - 0.012, Y0, q + 0.012, UNDAK.y, T + 0.002, hitam) }
  for (let y = Y0 + 0.6, i = 0; y < UNDAK.y - 0.1; y += 0.6, i++) {
    garis(CX - W + 0.42, y - 0.004, CX + W - 0.42, y + 0.004, T, nat, t.rinci)
    for (let x = -W + 0.42 + (i % 2 ? 0.6 : 1.2); x < W - 0.45; x += 1.2) garis(CX + x - 0.004, y - 0.6, CX + x + 0.004, y, T, nat, t.rinci)
  }
  // ------------------------------------------------------------ the ribs: stout ones with a warm lamp behind them, slender ones between
  for (const s of [-1, 1]) {
    const rusuk = (y: number, w: number, d: number) => {
      const luar: ReadonlyArray<Xy> = [[W, T], [K, T + TEGAK], [GARIS, miring(GARIS)]], dalam: ReadonlyArray<Xy> = [[W - d, T], [K - d * 1.25, T + TEGAK], [GARIS - d * 0.586, miring(GARIS) - d * 0.81]]
      for (let k = 0; k < 2; k++) {
        const [a0, a1, b0, b1] = [luar[k]!, luar[k + 1]!, dalam[k]!, dalam[k + 1]!], sisi = (v: Array<V3>) => j.bidang(s > 0 ? v : v.reverse(), hitam), p = ([u, z]: Xy, yy: number): V3 => [CX + s * u, yy, z]
        sisi([p(b0, y + w / 2), p(b0, y - w / 2), p(b1, y - w / 2), p(b1, y + w / 2)]); sisi([p(b0, y - w / 2), p(a0, y - w / 2), p(a1, y - w / 2), p(b1, y - w / 2)]); sisi([p(a0, y + w / 2), p(b0, y + w / 2), p(b1, y + w / 2), p(a1, y + w / 2)])
      }
    }
    for (let i = 0; i < RUSUK.n; i++) {
      const y = RUSUK.y + i * RUSUK.tiap
      if (y > UNDAK.y - 0.2) break
      rusuk(y, 0.15, 0.1)
      if (y + 1.4 < UNDAK.y - 0.2) rusuk(y + 1.4, 0.05, 0.035)
      const d0 = K - 0.12, d1 = GARIS + 0.12, v: Array<V3> = [[CX + s * (d0 - 0.02), y - 0.075, miring(d0) - 0.03], [CX + s * (d0 - 0.02), y - 0.12, miring(d0) - 0.03], [CX + s * (d1 - 0.02), y - 0.12, miring(d1) - 0.03], [CX + s * (d1 - 0.02), y - 0.075, miring(d1) - 0.03]]
      j.bidang(s > 0 ? v : v.reverse(), hangat)
    }
    { const z = miring(GARIS), a: V3 = [CX + s * (GARIS + 0.03), 0, z - 0.03], b: V3 = [CX + s * (GARIS - 0.035), 0, z + 0.015], v: Array<V3> = [[a[0], UNDAK.y, a[2]], [a[0], Y0, a[2]], [b[0], Y0, b[2]], [b[0], UNDAK.y, b[2]]]; j.bidang(s > 0 ? v : v.reverse(), hitam) }
  }
  // ------------------------------------------------------------ the flat ceiling: five rows of sunken squares, every sixth one in the middle a lamp
  {
    const P = (2 * R) / 5, r = 0.085, D = 0.2, m = 0.05, n = Math.floor((UNDAK.y - Y0) / P), c = dinding(0.17), z = PUNCAK
    const bawah = (x0: number, y0: number, x1: number, y1: number, h: number, k: Cat) => j.bidang([[x0, y1, h], [x1, y1, h], [x1, y0, h], [x0, y0, h]], k)
    for (let k = 0; k <= 5; k++) bawah(CX - R + Math.max(0, k * P - r), Y0, CX - R + Math.min(2 * R, k * P + r), UNDAK.y, z, c)
    for (let i = 0; i < 5; i++) {
      const x0 = CX - R + i * P + r, x1 = x0 + P - 2 * r
      for (let k = 0; k <= n; k++) {
        const y0 = Y0 + k * P + r, y1 = y0 + P - 2 * r
        bawah(x0, k ? y0 - 2 * r : Y0, x1, k < n ? y0 : UNDAK.y, z, c)
        if (k === n) continue
        const a = x0 + m, b = x1 - m, u = y0 + m, v = y1 - m, h = z + D, lampu = i === 2 && k % 6 === 3
        if (lampu) { bawah(x0, y0, x1, y1, z + 0.02, tabung); continue }
        bawah(a, u, b, v, h, c)
        j.bidang([[x1, y1, z], [b, v, h], [a, v, h], [x0, y1, z]], c); j.bidang([[x0, y0, z], [a, u, h], [b, u, h], [x1, y0, z]], c)
        j.bidang([[x0, y1, z], [a, v, h], [a, u, h], [x0, y0, z]], c); j.bidang([[x1, y0, z], [b, u, h], [b, v, h], [x1, y1, z]], c)
      }
    }
  }
  for (let i = 0; i < 3; i++) { const f = 0.2 + i * 0.3, x = CX + (MULUT.x - CX) * f, y = 427.5 + 6.8 * f, z = PUNCAK + (PUNCAK_U - PUNCAK) * f - 0.14; j.balok([x + 0.5, y - 0.36, z + 0.1], [x - 0.5, y + 0.36, z], 0.12, 0.08, tabung) }
  // ------------------------------------------------------------ the broad pier that closes the view along the axis
  j.kotak(CX - R, TIANG.y0, BAWAH, CX + R, TIANG.y1, PUNCAK, dinding(0.17), "")
  // ------------------------------------------------------------ the steel gate in the portal: tall honeycomb panels, a cut-off arch, two leaves folded back
  {
    const y = Y0 - 0.55, B0 = 2.6, H = 2.65, H1 = 3.35, B1 = 1.85, atas = (d: number) => (d < 1.55 ? 11.7 : 11.7 - ((d - 1.55) * 2.03) / 3.03)
    const bukaan = (d: number) => (d >= B0 ? 0 : d <= B1 ? H1 : H + ((H1 - H) * (B0 - d)) / (B0 - B1))
    const motif = (yy: number, x: (d: number) => number, d0: number, d1: number, n: number, z0: (d: number) => number, z1: (d: number) => number, w: number) => {
      const e = (d1 - d0) / n
      for (let i = 0; i <= n; i++) { const d = d0 + i * e; t.kulit.balok([x(d), yy, z0(d)], [x(d), yy, z1(d)], i % n ? w : w * 1.7, w, baja) }
      for (let i = 0; i < n; i++) for (let z = T + 0.35 + (i % 2) * 0.42; z < z1(d0 + (i + 1) * e) - 0.2; z += 0.84) {
        const a = d0 + i * e, c = a + e / 2, b = a + e
        if (z > z0(a) && z > z0(b)) { t.rinci.balok([x(a), yy, z], [x(c), yy, z + 0.17], w, w, baja); t.rinci.balok([x(c), yy, z + 0.17], [x(b), yy, z], w, w, baja) }
      }
    }
    for (const s of [-1, 1]) {
      const x = (d: number) => CX + s * d
      motif(y, x, B0, TM - 0.05, 6, () => T, atas, 0.04); motif(y, x, 0, B0, 8, (d) => T + bukaan(d), atas, 0.04)
      // the leaf, folded back behind its panel
      motif(y + 0.14, x, B0 + 0.05, TM - 0.12, 6, () => T + 0.06, () => T + H - 0.05, 0.035)
      for (const [a, b, w] of [[[B0, T], [B0, atas(B0)], 0.1], [[B0, T + H], [B1, T + H1], 0.09], [[B1, T + H1], [0, T + H1], 0.09], [[B0, T + H], [TM, T + H], 0.08], [[TM, atas(TM)], [1.55, atas(1.55)], 0.1], [[1.55, atas(1.55)], [0, atas(0)], 0.1], [[B0, T + 0.05], [TM, T + 0.05], 0.07]] as ReadonlyArray<readonly [Xy, Xy, number]>) j.balok([x(a[0]), y, a[1]], [x(b[0]), y, b[1]], w, w, baja)
    }
  }
  // ------------------------------------------------------------ the steps down to the lower hall, broad enough to sit on
  for (let i = 0; i < UNDAK.n; i++) {
    const y = UNDAK.y + i * UNDAK.injak, z = T - i * UNDAK.naik, b = z - UNDAK.naik
    j.bidang([[CX + W, y, b], [CX - W, y, b], [CX - W, y, z], [CX + W, y, z]], { ...tepi, w: 0x5c5a57 }); j.poligon([[CX - W, y], [CX + W, y], [CX + W, y + UNDAK.injak], [CX - W, y + UNDAK.injak]], b, lantai(0.17))
  }
  // ------------------------------------------------------------ the north portal: a white face against the bank, a grille, a gate that stands open
  {
    const y = MULUT.y, x = MULUT.x, z = BAWAH, H = 9.5
    for (const s of [-1, 1]) {
      const q = (p: ReadonlyArray<Xy>, c: Cat, dy = 0) => { const v = p.map(([d, h]): V3 => [x + s * d, y + dy, h]); j.bidang(s < 0 ? v : v.reverse(), c) }
      const L = s < 0 ? 7.8 : 6.9
      q([[W, z - 0.4], [L, z - 0.4], [L, H], [W, H]], putih); q([[R, PUNCAK_U], [W, z + TEGAK], [W, H], [R, H]], putih); q([[0, PUNCAK_U], [R, PUNCAK_U], [R, H], [0, H]], putih)
      j.kotak(x + Math.min(0, s * L), y - 0.32, H, x + Math.max(0, s * L), y + 0.12, H + 0.16, putih, "")
      // the grille follows the opening; only the gate in its middle is free
      const atas = (d: number) => (d < R ? PUNCAK_U : PUNCAK_U + ((z + TEGAK - PUNCAK_U) * (d - R)) / (W - R)), g = y - 0.12
      for (const d of [1.55, 3.05, 4.5]) j.kotak(x + s * d - 0.04, g - 0.04, z, x + s * d + 0.04, g + 0.04, atas(d), besi, "ak")
      for (const h of [z + 0.12, z + 1.2, z + 2.7]) { const m = h < z + TEGAK ? W : R + ((W - R) * (PUNCAK_U - h)) / (PUNCAK_U - z - TEGAK); j.kotak(x + (s < 0 ? -m : h > z + 2 ? 0 : 1.55), g - 0.03, h - 0.03, x + (s < 0 ? (h > z + 2 ? 0 : -1.55) : m), g + 0.03, h + 0.03, besi, "") }
      for (let d = 0.12; d < W; d += 0.14) t.rinci.kotak(x + s * d - 0.009, g - 0.009, d < 1.55 ? z + 2.7 : z + 0.1, x + s * d + 0.009, g + 0.009, atas(d), besi, "ak")
      // the leaf, swung outwards
      j.kotak(x + s * 1.55 - 0.03, g, z + 0.08, x + s * 1.55 + 0.03, g + 1.45, z + 0.14, besi, ""); j.kotak(x + s * 1.55 - 0.03, g, z + 2.5, x + s * 1.55 + 0.03, g + 1.45, z + 2.56, besi, ""); j.kotak(x + s * 1.55 - 0.03, g + 1.39, z + 0.08, x + s * 1.55 + 0.03, g + 1.45, z + 2.56, besi, "")
      for (let v = 0.14; v < 1.4; v += 0.14) t.rinci.kotak(x + s * 1.55 - 0.009, g + v - 0.009, z + 0.1, x + s * 1.55 + 0.009, g + v + 0.009, z + 2.5, besi, "ak")
    }
    garis(x - W, y - 0.75, x + W, y, z, tepi)
  }
  // ------------------------------------------------------------ the walkway on its columns of river stone
  {
    const lt: Cat = { b: B.conblock, w: 0x96897b, k: 0.5 }, muka = (x0: number, x1: number, y0: number, y1: number) => { const n = Math.max(1, Math.round((y1 - y0) / 2)); for (let i = 0; i < n; i++) { const p = y0 + ((y1 - y0) * i) / n, q = y0 + ((y1 - y0) * (i + 1)) / n; j.bidang([[x0, p, landai(p)], [x1, p, landai(p)], [x1, q, landai(q)], [x0, q, landai(q)]], lt) } }
    muka(-18.2, -8.4, MULUT.y, 441.2); muka(SEL.x0, SEL.x1, 441.2, SEL.y1)
    const h = (SEL.z1 - SEL.z2) / SEL.n
    for (let i = 0; i < SEL.n; i++) { const y = SEL.y1 + i * SEL.injak, z = SEL.z1 - i * h; j.bidang([[SEL.x1, y, z - h], [SEL.x0, y, z - h], [SEL.x0, y, z], [SEL.x1, y, z]], beton); j.poligon([[SEL.x0, y], [SEL.x1, y], [SEL.x1, y + SEL.injak], [SEL.x0, y + SEL.injak]], z - h, beton) }
    /** Dinding penahan tanah dari p ke q; mukanya di sebelah kanan arah itu, puncaknya mengikuti tanah di baliknya. */
    const tahan = (p: Xy, q: Xy, lebih = 0.32) => {
      const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L)), ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L
      const di2 = (i: number, e: number): Xy => [p[0] + ux * ((L * i) / n) - uy * e, p[1] + uy * ((L * i) / n) + ux * e], kaki = (i: number) => (lantaiTerowongan(...di2(i, -0.15)) ?? landai(di2(i, 0)[1])) - 0.5, atas = (i: number) => Math.max(kaki(i) + 0.6, l.medan(...di2(i, 0.2)) + lebih)
      for (let i = 0; i < n; i++) {
        const A = di2(i, 0), C = di2(i + 1, 0), D = di2(i, 0.22), E = di2(i + 1, 0.22), z0 = Math.min(kaki(i), kaki(i + 1)), u = atas(i), v = atas(i + 1)
        j.bidang([[A[0], A[1], z0], [C[0], C[1], z0], [C[0], C[1], v], [A[0], A[1], u]], putih); j.bidang([[A[0], A[1], u], [C[0], C[1], v], [E[0], E[1], v], [D[0], D[1], u]], putih); j.bidang([[E[0], E[1], v - 0.8], [D[0], D[1], u - 0.8], [D[0], D[1], u], [E[0], E[1], v]], putih)
      }
    }
    tahan([-8.4, 441.2], [-8.4, MULUT.y]); tahan([SEL.x1, 441.2], [-8.4, 441.2]); tahan([SEL.x1, YS], [SEL.x1, 441.2]); tahan([-18.2, MULUT.y], [-18.2, 441.2]); tahan([-18.2, 441.2], [SEL.x0, 441.2], 0.05); tahan([SEL.x0, 441.2], [SEL.x0, YS], 0.05)
    const kx = [-15.35, -11.25] as const, atap = 2.95, n = 7, hijau = [0x3f5f28, 0x4f7431, 0x35521f]
    const tinggi = (y: number) => landai(Math.min(y, SEL.y1)) + atap
    for (let i = 0; i < n; i++) {
      const y = 440.1 + i * 2.55, z = y < SEL.y1 ? landai(y) : lantaiTerowongan(-13.3, y)!
      for (const x of kx) {
        t.kolomBatu(x, y, z - 0.1, tinggi(y) - 0.16, 0.36, 0.33, 0x8a8074); j.silinder(x, y, z - 0.1, z + 0.24, 0.47, 0.44, 14, beton)
        if (a() < 0.55) t.juntai(a, x, y, tinggi(y) - 0.1, 0.62, 0.35, 0.9 + a() * 0.9, 46, hijau, 0, "hati")
      }
      j.balok([kx[0] - 0.55, y, tinggi(y) - 0.08], [kx[1] + 0.55, y, tinggi(y) - 0.08], 0.12, 0.16, besi)
    }
    const y0 = 439.3, y1 = 456.4
    for (const x of kx) for (const e of [-0.2, 0.2]) { j.balok([x + e, y0, tinggi(y0) + 0.06], [x + e, SEL.y1, tinggi(SEL.y1) + 0.06], 0.07, 0.14, besi); j.balok([x + e, SEL.y1, tinggi(SEL.y1) + 0.06], [x + e, y1, tinggi(y1) + 0.06], 0.07, 0.14, besi) }
    for (let y = y0 + 0.4; y < y1; y += 0.85) t.rinci.balok([kx[0] - 0.7, y, tinggi(y) + 0.16], [kx[1] + 0.7, y, tinggi(y) + 0.16], 0.05, 0.08, besi)
    // corrugated sheets, patched and rusted
    for (let y = y0; y < y1 - 0.1; y += 1.9) { const q = Math.min(y1, y + 1.95), w = [0x9c9388, 0xb3aca0, 0x8d6a58, 0xa89f93, 0x94796a][Math.floor(a() * 5)]!, x0 = kx[0] - 0.75, x1 = kx[1] + 0.75, z0 = tinggi(y) + 0.22, z1 = tinggi(q) + 0.22, c: Cat = { b: B.spandek, w, k: 0.8, r: 0.9 }; j.bidang([[x0, y, z0], [x1, y, z0], [x1, q, z1], [x0, q, z1]], c); j.bidang([[x1, y, z0 - 0.015], [x0, y, z0 - 0.015], [x0, q, z1 - 0.015], [x1, q, z1 - 0.015]], c) }
    for (let y = 442; y < 452; y += 0.7) t.perdu(a, SEL.x1 - 0.32, y, landai(y), 0.34, 0.5, hijau)
  }
  // lamps for the night outside; the tunnel's own never go out
  for (const y of [441, 447, 453]) l.terang(MULUT.x, y, 2.4, 6, 0.8)
}
