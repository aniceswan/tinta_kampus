/**
 * Atap-atap khas Universitas Brawijaya: limas joglo yang landai di teritis lalu menukik ke bubungan (foto udara Teknik
 * Pengairan), limas di atas gedung bersegi banyak, atap keliling halaman dalam, dan atap lengkung logam.
 */
import type { Xy } from "../../types.ts"
import { lereng } from "./gunungan.ts"
import { B, type Cat, type Tukang, type V3 } from "./tukang.ts"

export interface GayaAtap {
  readonly cat: Cat
  readonly lis: Cat
  /** Lebar teritis (m) dan pengali kemiringannya. */
  readonly w?: number
  readonly curam?: number
  /** Atap limas biasa dengan satu kemiringan. */
  readonly rata?: boolean
}
const PLAFON: Cat = { b: B.plester, w: 0xd6d2c6, k: 0.35 }
const petak = (x0: number, y0: number, x1: number, y1: number): ReadonlyArray<Xy> => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
const bubungan = (t: Tukang, a: V3, b: V3, cat: Cat, l = 0.28) => t.kulit.balok([a[0], a[1], a[2] + 0.05], [b[0], b[1], b[2] + 0.05], l, 0.13, { ...cat, b: B.polos, k: 0.35 }, false)
const lisplang = (t: Tukang, r: ReadonlyArray<V3>, lis: Cat) => { for (let i = 0; i < r.length; i++) { const a = r[i]!, b = r[(i + 1) % r.length]!; t.kulit.balok([a[0], a[1], a[2] - 0.09], [b[0], b[1], b[2] - 0.09], 0.12, 0.26, lis, true) } }

/** Susun cincin-cincin persegi menjadi empat bidang miring dengan jurainya; cincin terakhir boleh menciut menjadi garis. */
function tumpuk(t: Tukang, r: ReadonlyArray<ReadonlyArray<V3>>, cat: Cat) {
  const sama = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.02
  for (let k = 0; k + 1 < r.length; k++) for (let i = 0; i < 4; i++) {
    const a = r[k]![i]!, b = r[k]![(i + 1) % 4]!, c = r[k + 1]![(i + 1) % 4]!, d = r[k + 1]![i]!
    lereng(t, sama(c, d) ? [a, b, c] : [a, b, c, d], cat)
    bubungan(t, a, d, cat)
  }
}

/** Limas joglo di atas persegi. Mengembalikan tinggi bubungannya. */
export function joglo(t: Tukang, x0: number, y0: number, x1: number, y1: number, z: number, g: GayaAtap): number {
  const w = g.w ?? 1.4, s = Math.min(x1 - x0, y1 - y0) / 2, q = (g.curam ?? 1) * Math.min(1, 1.15 - s * 0.022)
  const P: Array<[number, number]> = g.rata ? [[-w, -0.45 * w * q], [s, s * 0.5 * q]] : [[-w, -0.36 * w * q], [s * 0.42, s * 0.42 * 0.4 * q], [s, s * (0.168 + 0.58 * 0.86) * q]]
  const cincin = P.map(([e, h]) => petak(x0 + e, y0 + e, x1 - e, y1 - e).map(([x, y]): V3 => [x, y, z + h]))
  tumpuk(t, cincin, g.cat)
  const luar = cincin[0]!, atas = cincin.at(-1)!
  bubungan(t, atas[0]!, atas[2]!, g.cat, 0.34)
  t.kulit.bidang([luar[3]!, luar[2]!, luar[1]!, luar[0]!].map(([x, y, h]): V3 => [x, y, h - 0.17]), PLAFON)
  lisplang(t, luar, g.lis)
  return atas[0]![2]
}

/** Limas di atas segi banyak cembung (Widyaloka, Gedung B Fakultas Hukum): dua kemiringan menuju satu puncak. */
export function kerucut(t: Tukang, ring: ReadonlyArray<Xy>, z: number, naik: number, g: GayaAtap, lengkung = 0.5) {
  const n = ring.length, cx = ring.reduce((s, p) => s + p[0], 0) / n, cy = ring.reduce((s, p) => s + p[1], 0) / n, R = ring.reduce((s, p) => s + Math.hypot(p[0] - cx, p[1] - cy), 0) / n, w = g.w ?? 1.6
  const di = (f: number, h: number): Array<V3> => ring.map(([x, y]) => [cx + (x - cx) * f, cy + (y - cy) * f, z + h])
  const luar = di(1 + w / R, -0.4 * w), tengah = di(lengkung, naik * (1 - lengkung) * 0.72), p: V3 = [cx, cy, z + naik]
  for (let i = 0; i < n; i++) {
    const k = (i + 1) % n
    lereng(t, [luar[i]!, luar[k]!, tengah[k]!, tengah[i]!], g.cat); lereng(t, [tengah[i]!, tengah[k]!, p], g.cat)
    bubungan(t, luar[i]!, tengah[i]!, g.cat, 0.34); bubungan(t, tengah[i]!, p, g.cat, 0.34)
  }
  t.kulit.bidang([...luar].reverse().map(([x, y, h]): V3 => [x, y, h - 0.17]), PLAFON)
  lisplang(t, luar, g.lis)
}

/** Atap di sekeliling halaman dalam: bubungannya persegi, turun ke luar dan ke dalam. */
export function atapCincin(t: Tukang, l: readonly [number, number, number, number], d: readonly [number, number, number, number], z: number, g: GayaAtap): number {
  const w = g.w ?? 1.6, m = Math.min(d[0] - l[0], d[1] - l[1], l[2] - d[2], l[3] - d[3]), q = g.curam ?? 1, h = m * 0.62 * 0.62 * q
  const C = (e: number, k: number): Array<V3> => petak(l[0] + e, l[1] + e, l[2] - e, l[3] - e).map(([x, y]) => [x, y, z + k]), luar = [C(-w, -0.36 * w), C(m * 0.3, m * 0.3 * 0.4 * q), C(m * 0.62, h)]
  tumpuk(t, luar, g.cat)
  const p = luar[2]!, i = petak(d[0] + w * 0.6, d[1] + w * 0.6, d[2] - w * 0.6, d[3] - w * 0.6).map(([x, y]): V3 => [x, y, z - 0.25])
  for (let k = 0; k < 4; k++) { const n = (k + 1) % 4; lereng(t, [i[n]!, i[k]!, p[k]!, p[n]!], g.cat); bubungan(t, p[k]!, p[n]!, g.cat, 0.34); bubungan(t, i[k]!, p[k]!, g.cat) }
  lisplang(t, luar[0]!, g.lis); lisplang(t, i, g.lis)
  for (let k = 0; k < 4; k++) { const n = (k + 1) % 4, a = luar[0]![k]!, b = luar[0]![n]!, c = i[n]!, e = i[k]!; t.kulit.bidang([[b[0], b[1], z - 0.7], [a[0], a[1], z - 0.7], [e[0], e[1], z - 0.42], [c[0], c[1], z - 0.42]], PLAFON) }
  return z + h
}

/** Atap logam lengkung; bubungannya sejajar sumbu y (atau x). */
export function atapLengkung(t: Tukang, x0: number, y0: number, x1: number, y1: number, z: number, naik: number, sejajar: "x" | "y", cat: Cat, dinding: Cat, w = 0.6) {
  t.dalam((x0 + x1) / 2, (y0 + y1) / 2, sejajar === "y" ? 0 : Math.PI / 2, 0, () => {
    const a = (sejajar === "y" ? x1 - x0 : y1 - y0) / 2, b = (sejajar === "y" ? y1 - y0 : x1 - x0) / 2 + w, n = 12, A = a + w
    const G = (i: number, d = 0): readonly [number, number] => { const u = -A + (2 * A * i) / n; return [u, z + naik * (1 - (u / a) ** 2) - d] }
    t.kulit.kisi([-b, b].map((y) => Array.from({ length: n + 1 }, (_, i): V3 => { const [x, h] = G(i); return [x, y, h] })), cat)
    t.kulit.kisi([-b, b].map((y) => Array.from({ length: n + 1 }, (_, i): V3 => { const [x, h] = G(i, 0.12); return [x, y, h] })), { ...cat, w: 0x8c8e8c }, true)
    for (const s of [-1, 1]) for (let i = 0; i < n; i++) {
      const p = G(i), q = G(i + 1), y = s * (b - w)
      if (Math.max(p[1], q[1]) > z) { const r: Array<V3> = [[p[0], y, z - 0.6], [q[0], y, z - 0.6], [q[0], y, q[1] - 0.05], [p[0], y, p[1] - 0.05]]; t.kulit.bidang(s < 0 ? r : r.reverse(), dinding) }
      t.kulit.balok([p[0], s * b, p[1] - 0.06], [q[0], s * b, q[1] - 0.06], 0.08, 0.2, { ...cat, b: B.polos }, false)
    }
  })
}

/**
 * Atap pelana yang mengikuti tapak melengkung: bubungannya di tengah kedua sisi panjang (kafetaria di timur
 * kampus). Ujungnya dua sisi yang diapit sudut paling tajam; `panel`: bagian lereng dalam yang ditutup lembaran terang, 0…1 sepanjang bubungannya.
 */
export function pelanaDenah(t: Tukang, ring: ReadonlyArray<Xy>, z: number, naik: number, g: GayaAtap, dinding: Cat, panel?: { readonly dari: number; readonly sampai: number; readonly cat: Cat }) {
  const n = ring.length, w = g.w ?? 0.8, M = 18
  const belok = ring.map((p, i) => { const a = ring[(i + n - 1) % n]!, b = ring[(i + 1) % n]!, q = Math.atan2(p[1] - a[1], p[0] - a[0]) - Math.atan2(b[1] - p[1], b[0] - p[0]); return Math.abs(Math.atan2(Math.sin(q), Math.cos(q))) })
  const [u0, u1] = ring.map((_, i) => [Math.min(belok[i]!, belok[(i + 1) % n]!), i] as const).sort((a, b) => b[0] - a[0]).slice(0, 2).map((x) => x[1]).sort((a, b) => a - b) as [number, number]
  const rantai = (a: number, b: number) => { const o: Array<Xy> = []; for (let i = a; ; i = (i + 1) % n) { o.push(ring[i]!); if (i === b) return o } }
  // the same share of the way along each side, so that the rafters stand across the building
  const di = (r: ReadonlyArray<Xy>, f: number): Xy => {
    const l = r.slice(1).map((p, i) => Math.hypot(p[0] - r[i]![0], p[1] - r[i]![1]))
    let s = f * l.reduce((x, y) => x + y, 0)
    for (let i = 0; i < l.length; i++) { if (s <= l[i]! || i === l.length - 1) { const k = s / l[i]!, a = r[i]!, b = r[i + 1]!; return [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k] } s -= l[i]! }
    return r[0]!
  }
  const A = rantai((u0 + 1) % n, u1), D = rantai((u1 + 1) % n, u0).reverse(), e = 0.8
  const potong = Array.from({ length: M + 1 }, (_, i) => {
    const a = di(A, i / M), d = di(D, i / M), m: Xy = [(a[0] + d[0]) / 2, (a[1] + d[1]) / 2], l = Math.hypot(a[0] - d[0], a[1] - d[1]) / 2, keluar = (p: Xy): V3 => [m[0] + (p[0] - m[0]) * (1 + w / l), m[1] + (p[1] - m[1]) * (1 + w / l), z - (naik * w) / l]
    return { a: keluar(a), d: keluar(d), m: [m[0], m[1], z + naik] as V3, ta: [a[0], a[1], z] as V3, td: [d[0], d[1], z] as V3 }
  })
  // the roof runs a little past both end walls
  const ulur = (p: V3, q: V3): V3 => { const l = Math.hypot(p[0] - q[0], p[1] - q[1]) || 1; return [p[0] + ((p[0] - q[0]) / l) * e, p[1] + ((p[1] - q[1]) / l) * e, p[2]] }
  const luar = potong.map((p, i) => { const q = i === 0 ? potong[1]! : potong[M - 1]!; return i === 0 || i === M ? { a: ulur(p.a, q.a), d: ulur(p.d, q.d), m: ulur(p.m, q.m) } : p })
  const turun = (p: V3): V3 => [p[0], p[1], p[2] - 0.17], tepi = (p: V3, q: V3) => t.kulit.balok([p[0], p[1], p[2] - 0.09], [q[0], q[1], q[2] - 0.09], 0.1, 0.24, g.lis, false)
  for (let i = 0; i < M; i++) {
    const p = luar[i]!, q = luar[i + 1]!, f = (i + 0.5) / M
    lereng(t, [p.a, q.a, q.m, p.m], g.cat); lereng(t, [q.d, p.d, p.m, q.m], g.cat)
    lereng(t, [p.m, q.m, q.a, p.a].map(turun), PLAFON, true); lereng(t, [q.m, p.m, p.d, q.d].map(turun), PLAFON, true)
    if (panel && f > panel.dari && f < panel.sampai) { const x = (v: V3, b: V3, k: number): V3 => [v[0] + (b[0] - v[0]) * k, v[1] + (b[1] - v[1]) * k, v[2] + (b[2] - v[2]) * k + 0.07]; lereng(t, [x(q.m, q.d, 0.72), x(p.m, p.d, 0.72), x(p.m, p.d, 0.06), x(q.m, q.d, 0.06)], panel.cat) }
    bubungan(t, p.m, q.m, g.cat, 0.32); tepi(p.a, q.a); tepi(q.d, p.d)
  }
  for (const [p, l] of [[potong[0]!, luar[0]!], [potong[M]!, luar[M]!]] as const) {
    const s = [p.td, p.ta, [p.m[0], p.m[1], z + naik - 0.1] as V3]
    t.kulit.bidang(s, dinding); t.kulit.bidang([...s].reverse(), dinding); tepi(l.a, l.m); tepi(l.m, l.d)
  }
}
