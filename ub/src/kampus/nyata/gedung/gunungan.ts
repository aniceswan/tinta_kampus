/**
 * Atap-atap khas kampus: gunungan bertanduk (lereng yang makin tegak ke bubungan, limas di ujungnya, dan bubungan yang
 * menjorok melewati lubang anginnya), teritis yang mengelilingi dinding, serta penyangga kayunya.
 * Bingkainya bingkai Tukang yang sedang berlaku: u sepanjang bubungan (x), v melintang (y).
 */
import { insetRing } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import type { V3 } from "../jaring.ts"
import { B, type Cat, type Tukang } from "./tukang.ts"

export const sirap = (w: number, k = 0.4): Cat => ({ b: B.sirap, w, k, r: 1 })
export const kayuMerah: Cat = { b: B.polos, w: 0x8c4030, k: 0.2, r: 1.1 }
export const bawahAtap: Cat = { b: B.papan, w: 0x4d3a2f, k: 0.15 }
const gelap: Cat = { b: B.polos, w: 0x15110f, r: 1.4 }
const kayuTuaGelap: Cat = { b: B.papan, w: 0x30241d, k: 0.2 }

export interface Gunungan {
  /** Setengah panjang dan lebar di tepi teritis, dan tingginya. */
  readonly A: number
  readonly B: number
  readonly z: number
  /** Tekukan lereng: seberapa jauh masuk dari tepi (ujung, sisi) dan tingginya. */
  readonly tekuk: readonly [number, number, number]
  /** Tinggi bubungan. */
  readonly puncak: number
  /** Alas lubang angin: setengah panjang dan tingginya. */
  readonly angin: readonly [number, number]
  /** Ujung tanduk: setengah panjang dan kenaikannya dari bubungan. */
  readonly tanduk: readonly [number, number]
  readonly atap: Cat
  readonly lis: Cat
  readonly bawah?: Cat
  /** Langit-langit di bawah tanduk, dengan bilah gelap di antara lembarannya; bawaannya sewarna `bawah`. */
  readonly plafon?: Cat
  readonly bubung?: Cat
  /** Penutup pinggul: warna dan lebarnya; bawaannya sewarna lisnya. */
  readonly pinggul?: readonly [Cat, number]
  /** Bagian tengah yang terangkat: setengah panjang di bubungan dan di bawah, kenaikan, dan sejauh mana ia turun (0…1). */
  readonly tengah?: readonly [number, number, number, number]
  /** Jarak kasau yang tampak dari bawah (0: tak ada), dan seberapa jauh ia masuk. */
  readonly kasau?: number
  readonly teritis?: number
  /** Ujung yang tak perlu digambar (terkubur di atap lain): -1, 1 atau 0. */
  readonly satu?: -1 | 0 | 1
  /** Lubang di lereng bawah sisi `s`: u0..u1 sepanjang bubungan, v0..v1 dari bubungan ke teritis. */
  readonly lubang?: { readonly s: -1 | 1; readonly u0: number; readonly u1: number; readonly v0: number; readonly v1: number }
}

/** Bidang dari titik-titik yang dijamin menghadap ke atas (atau ke bawah). */
export function lereng(t: Tukang, p: ReadonlyArray<V3>, cat: Cat, bawah = false, rinci = false) {
  const [a, b, c] = p as [V3, V3, V3], nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])
  ;(rinci ? t.rinci : t.kulit).bidang(nz > 0 !== bawah ? p : [...p].reverse(), cat)
}

export function gunungan(t: Tukang, g: Gunungan) {
  const { A, B: Bv, z, atap, lis } = g, [ku, kv, zk] = g.tekuk, Ak = A - ku, Bk = Bv - kv, [Ug, z1] = g.angin, [Ut, naik] = g.tanduk, z2 = g.puncak
  const bawah = g.bawah ?? bawahAtap, Vg = (Bk * (z2 - z1)) / (z2 - zk), ujung = g.satu ? [g.satu] : [-1, 1]
  const bub = (u: number) => z2 + naik * Math.pow(Math.max(0, (Math.abs(u) / Ut - 0.55) / 0.45), 2.2)
  const R = (u: number, v: number, h: number): V3 => [u, v, h]
  const n = 16
  for (const s of [-1, 1]) {
    // apron, steep slope, and the slope that sweeps out under the horns
    const h = g.lubang?.s === s ? g.lubang : null
    if (!h) lereng(t, [R(-A, s * Bv, z), R(A, s * Bv, z), R(Ak, s * Bk, zk), R(-Ak, s * Bk, zk)], atap)
    else {
      const T = (u: number, v: number) => { const f = (v - Bk) / kv; return R(Number.isFinite(u) ? u : Math.sign(u) * (Ak + ku * f), s * v, zk + (z - zk) * f) }, I = Infinity
      for (const [u0, u1, v0, v1] of [[-I, I, h.v1, Bv], [-I, I, Bk, h.v0], [-I, h.u0, h.v0, h.v1], [h.u1, I, h.v0, h.v1]] as const) lereng(t, [T(u0, v1), T(u1, v1), T(u1, v0), T(u0, v0)], atap)
    }
    lereng(t, [R(-Ak, s * Bk, zk), R(Ak, s * Bk, zk), R(Ug, s * Vg, z1), R(-Ug, s * Vg, z1)], atap)
    lereng(t, [R(-A, s * Bv, z - 0.14), R(A, s * Bv, z - 0.14), R(Ak, s * Bk, zk - 0.14), R(-Ak, s * Bk, zk - 0.14)], bawah, true)
    for (let i = 0; i < n; i++) {
      const f0 = (i / n) * 2 - 1, f1 = ((i + 1) / n) * 2 - 1, u0 = f0 * Ut, u1 = f1 * Ut
      const p0 = R(f0 * Ug, s * Vg, z1), p1 = R(f1 * Ug, s * Vg, z1), q0 = R(u0, 0, bub(u0)), q1 = R(u1, 0, bub(u1))
      lereng(t, [p0, p1, q1], atap); lereng(t, [p0, q1, q0], atap)
      if (Math.max(Math.abs(u0), Math.abs(u1)) > Ug * 0.93) { const c = g.plafon ?? bawah; lereng(t, [p0, p1, q1].map(([a, b, c]): V3 => [a, b * 0.97, c - 0.09]), c, true); lereng(t, [p0, q1, q0].map(([a, b, c]): V3 => [a, b * 0.97, c - 0.09]), c, true) }
    }
  }
  for (const e of ujung) {
    lereng(t, [R(e * A, -Bv, z), R(e * A, Bv, z), R(e * Ak, Bk, zk), R(e * Ak, -Bk, zk)], atap)
    lereng(t, [R(e * Ak, -Bk, zk), R(e * Ak, Bk, zk), R(e * Ug, Vg, z1), R(e * Ug, -Vg, z1)], atap)
    lereng(t, [R(e * A, -Bv, z - 0.14), R(e * A, Bv, z - 0.14), R(e * Ak, Bk, zk - 0.14), R(e * Ak, -Bk, zk - 0.14)], bawah, true)
    // the vent under the horn: a dark gable with a fan of slats
    const x = e * (Ug - 0.3), zt = bub(Ug - 0.3) - 0.1, w = Vg * 1.02, tri: Array<V3> = [[x, -w * e, z1 - 0.05], [x, w * e, z1 - 0.05], [x, 0, zt]]
    t.kulit.bidang(tri, gelap)
    for (const k of [-0.6, -0.3, 0, 0.3, 0.6]) t.rinci.balok([x + e * 0.05, 0, z1], [x + e * 0.05, k * w * 1.3, z1 + (zt - z1) * (1 - Math.abs(k * 1.3)) * 0.96], 0.05, 0.05, bawah, false)
    t.rinci.balok([x + e * 0.06, -w * 0.5, z1 + (zt - z1) * 0.45], [x + e * 0.06, w * 0.5, z1 + (zt - z1) * 0.45], 0.05, 0.06, bawah, false)
    // a deep red board closes the foot of the vent
    if (g.plafon) t.kulit.balok([x + e * 0.16, -w * 0.97, z1 + 0.13], [x + e * 0.16, w * 0.97, z1 + 0.13], 0.12, 0.34, lis, true)
    if (g.plafon) for (const s of [-1, 1]) {
      // the horn's ceiling: dark battens between the sheets, fanning from the foot of the vent, and two purlins
      const kaki = (f: number): V3 => [e * Ug * (0.955 + 0.045 * f), s * Vg * 0.95 * (1 - 0.02 * f), z1 - 0.06], ujungnya = (f: number): V3 => { const u = Ug * 0.955 + (Ut - Ug * 0.955) * f; return [e * u, s * 0.03, bub(u) - 0.17] }
      for (const f of [0, 0.25, 0.5, 0.75, 0.97]) t.kulit.balok(kaki(f), ujungnya(f), 0.07, 0.06, kayuTuaGelap, false)
      for (const m of [0.38, 0.72]) { const a = kaki(0), b = kaki(1), c = ujungnya(0), d = ujungnya(1), L = (p: V3, q: V3): V3 => [p[0] + (q[0] - p[0]) * m, p[1] + (q[1] - p[1]) * m, p[2] + (q[2] - p[2]) * m]; t.kulit.balok(L(a, c), L(b, d), 0.07, 0.06, kayuTuaGelap, false) }
    }
    for (const s of [-1, 1]) {
      // boards along the hips and up the horn
      const d = 0.05, [pw, pl] = g.pinggul ?? [lis, 0.22]
      t.kulit.balok([e * A, s * Bv, z + d], [e * Ak, s * Bk, zk + d], pl, 0.12, pw, false)
      t.kulit.balok([e * Ak, s * Bk, zk + d], [e * Ug, s * Vg, z1 + d], pl, 0.12, pw, false)
      t.kulit.balok([e * Ug, s * Vg, z1 + d], [e * Ut, s * 0.03, bub(Ut) + d * 0.5], 0.16, 0.22, lis, true)
    }
  }
  // gutters and fascia at the eaves
  for (const s of [-1, 1]) t.kulit.balok([-A, s * Bv, z - 0.06], [A, s * Bv, z - 0.06], 0.13, 0.2, lis, true)
  for (const e of ujung) t.kulit.balok([e * A, -Bv, z - 0.06], [e * A, Bv, z - 0.06], 0.13, 0.2, lis, true)
  // the ridge cap follows the sweep
  const bb = g.bubung ?? { ...atap, b: B.polos, k: 0.3 }
  for (let i = 0; i < n; i++) { const u0 = ((i / n) * 2 - 1) * Ut * 0.985, u1 = (((i + 1) / n) * 2 - 1) * Ut * 0.985; t.kulit.balok([u0, 0, bub(u0) + 0.03], [u1, 0, bub(u1) + 0.03], 0.24, 0.12, bb, false) }
  if (g.tengah) {
    const [m1, m2, up, turun] = g.tengah, v = Bk * turun * ((z2 - z1) / (z2 - zk)) + 0, zt = z2 - (z2 - zk) * (v / Bk)
    for (const s of [-1, 1]) {
      const k = 6, P = (f: number): V3 => [f * m2, s * v, zt + 0.07], Q = (f: number): V3 => [f * m1, 0, z2 + up + 0.28 * up * f * f]
      for (let i = 0; i < k; i++) {
        const a = (i / k) * 2 - 1, b = ((i + 1) / k) * 2 - 1
        lereng(t, [P(a), P(b), Q(b)], atap); lereng(t, [P(a), Q(b), Q(a)], atap)
      }
      for (const e of [-1, 1]) {
        const a = P(e), b = Q(e), c: V3 = [e * m1, 0, z2 - 0.02], tri = [a, b, c] as Array<V3>
        t.kulit.bidang(e * s > 0 ? tri.reverse() : tri, gelap)
        t.kulit.balok([a[0], a[1], a[2] + 0.02], [b[0], b[1] + s * 0.05, b[2] + 0.02], 0.2, 0.14, lis, false)
      }
    }
    t.kulit.balok([-m1, 0, z2 + up * 1.28], [0, 0, z2 + up], 0.24, 0.14, bb, true); t.kulit.balok([0, 0, z2 + up], [m1, 0, z2 + up * 1.28], 0.24, 0.14, bb, true)
  }
  if (g.kasau) {
    const w = g.teritis ?? 2.4, dv = Math.min(kv, w), fz = (zk - z) / kv, du = Math.min(ku, w), gz = (zk - z) / ku
    for (let u = -A + 0.5; u < A - 0.4; u += g.kasau) for (const s of [-1, 1]) {
      const l = Math.min(g.lubang?.s === s && u > g.lubang.u0 && u < g.lubang.u1 ? Bv - g.lubang.v1 : dv, ((A - Math.abs(u)) * kv) / ku)
      if (l > 0.3) t.rinci.balok([u, s * (Bv - 0.08), z - 0.2], [u, s * (Bv - l), z - 0.2 + l * fz], 0.07, 0.11, bawah, true)
    }
    for (let v = -Bv + 0.5; v < Bv - 0.4; v += g.kasau) for (const e of ujung) {
      const l = Math.min(du, ((Bv - Math.abs(v)) * ku) / kv)
      if (l > 0.3) t.rinci.balok([e * (A - 0.08), v, z - 0.2], [e * (A - l), v, z - 0.2 + l * gz], 0.07, 0.11, bawah, true)
    }
  }
}

/** Teritis: atap sempit mengelilingi dinding `ring` (berlawanan arah jarum jam), menjorok `keluar` dari tinggi z1 di dinding ke z0 di tepinya. */
export function teritis(t: Tukang, ring: ReadonlyArray<Xy>, keluar: number, z1: number, z0: number, atap: Cat, lis: Cat, opsi: { bawah?: Cat; kasau?: number; lewati?: (i: number) => boolean; pinggul?: boolean } = {}) {
  const luar = insetRing(ring, -keluar), n = ring.length, bawah = opsi.bawah ?? bawahAtap
  for (let i = 0; i < n; i++) {
    if (opsi.lewati?.(i)) continue
    const a = ring[i]!, b = ring[(i + 1) % n]!, c = luar[(i + 1) % n]!, d = luar[i]!
    lereng(t, [[d[0], d[1], z0], [c[0], c[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], atap)
    lereng(t, [[d[0], d[1], z0 - 0.12], [c[0], c[1], z0 - 0.12], [b[0], b[1], z1 - 0.12], [a[0], a[1], z1 - 0.12]], bawah, true)
    t.kulit.balok([d[0], d[1], z0 - 0.05], [c[0], c[1], z0 - 0.05], 0.13, 0.19, lis, true)
    const p = ring[(i + n - 1) % n]!, silang = (a[0] - p[0]) * (b[1] - a[1]) - (a[1] - p[1]) * (b[0] - a[0])
    if (opsi.pinggul !== false && silang > 0 && !opsi.lewati?.((i + n - 1) % n)) t.kulit.balok([d[0], d[1], z0 + 0.05], [a[0], a[1], z1 + 0.05], 0.22, 0.12, lis, false)
    if (opsi.kasau) {
      const L = Math.hypot(c[0] - d[0], c[1] - d[1]), tx = (c[0] - d[0]) / L, ty = (c[1] - d[1]) / L
      const mula = (a[0] - d[0]) * tx + (a[1] - d[1]) * ty, akhir = L - ((c[0] - b[0]) * tx + (c[1] - b[1]) * ty)
      for (let s = 0.4; s < L - 0.3; s += opsi.kasau) {
        const f = Math.min(1, mula > 0 ? s / mula : 1, akhir < L ? (L - s) / (L - akhir) : 1)
        if (f < 0.12) continue
        const x = d[0] + tx * s, y = d[1] + ty * s
        t.rinci.balok([x - ty * 0.08, y + tx * 0.08, z0 - 0.18], [x - ty * keluar * f, y + tx * keluar * f, z0 - 0.18 + (z1 - z0) * f], 0.07, 0.11, bawah, true)
      }
    }
  }
  return luar
}

/** Penyangga kayu berbentuk kipas dari dinding (y = 0) ke tepi teritis: di x, dari tinggi zb ke za, keluar sejauh `l`. */
export function penyangga(t: Tukang, x: number, zb: number, za: number, l: number, cat: Cat = kayuMerah, kipas = 1.05) {
  const j = t.kulit
  j.kotak(x - 0.1, -0.16, zb - 0.9, x + 0.1, 0, za + 0.25, cat, "nk")
  for (const [dx, f] of [[-kipas, 1], [0, 1], [kipas, 1], [0, 0.52]] as const) j.balok([x, -0.12, zb + (f < 1 ? 0.55 : 0)], [x + dx, -l * f, za + (1 - f) * 0.12], 0.1, 0.13, cat, false)
  j.balok([x - kipas - 0.35, -l, za + 0.05], [x + kipas + 0.35, -l, za + 0.05], 0.1, 0.12, cat, true)
}
