/**
 * Naungan teritis untuk denah yang bukan persegi (bersayap, berliku, atau bersusun): tiap teritis berupa cincin tepi
 * luarnya, dan bagian langit yang terlihat dihitung dari jarak ke tepi terdekatnya. Rumusnya sama dengan naungan.ts.
 */
import type { Xy } from "../../types.ts"
import type { Naung } from "../jaring.ts"
import { redup } from "./naungan.ts"

export interface TeritisCincin {
  /** Tepi luar teritis, di bingkai gedungnya. */
  readonly ring: ReadonlyArray<Xy>
  /** Tinggi sisi bawah tepinya dan naiknya per meter ke arah dinding. */
  readonly z: number
  readonly naik: number
  /** Bagian langit yang tersisa bila di mukanya masih ada kolom atau rambatan (0…1). */
  readonly sisa?: number
}

/** Persegi sebagai cincin tepi. */
export const persegi = (u0: number, u1: number, v0: number, v1: number): Array<Xy> => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]

/** Gedung berbingkai (cx, cy, arah); `alas`: tinggi mutlak titik nol bingkai itu. Yang terendah di atas titiknya yang berlaku. */
export function naunganCincin(cx: number, cy: number, arah: number, alas: number, daftar: ReadonlyArray<TeritisCincin>): Naung {
  const c = Math.cos(arah), s = Math.sin(arah)
  const urut = [...daftar].sort((p, q) => p.z - q.z).map((e) => ({ ...e, x0: Math.min(...e.ring.map((p) => p[0])), x1: Math.max(...e.ring.map((p) => p[0])), y0: Math.min(...e.ring.map((p) => p[1])), y1: Math.max(...e.ring.map((p) => p[1])) }))
  return (x, y, z, nx, ny, nz) => {
    const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = dy * c - dx * s, t = z - alas
    for (const e of urut) {
      if (u < e.x0 || u > e.x1 || v < e.y0 || v > e.y1) continue
      let d = Infinity, ex = 0, ey = 0, dalam = false
      for (let i = 0; i < e.ring.length; i++) {
        const a = e.ring[i]!, b = e.ring[(i + 1) % e.ring.length]!, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L
        if ((a[1] > v) !== (b[1] > v) && u < ((b[0] - a[0]) * (v - a[1])) / (b[1] - a[1]) + a[0]) dalam = !dalam
        const k = Math.min(L, Math.max(0, (u - a[0]) * tx + (v - a[1]) * ty)), q = Math.hypot(u - a[0] - tx * k, v - a[1] - ty * k)
        if (q < d) { d = q; ex = ty; ey = -tx }
      }
      if (!dalam || d <= 0.02 || t > e.z + e.naik * d - 0.08) continue
      const h = Math.max(0, e.z - t), q = Math.hypot(h, d)
      if (nz < -0.6) return redup(0.34)
      let f = nz > 0.6 ? 1 - d / q : h / q
      if (nz < 0.6 && (nx * c + ny * s) * ex + (ny * c - nx * s) * ey < -0.3) f *= 0.35
      return redup(f * (e.sisa ?? 1))
    }
    return null
  }
}
