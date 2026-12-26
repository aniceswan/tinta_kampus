/**
 * Naungan teritis: peta cahaya langit berkisi satu meter tak mengenal tepi atap yang menjorok dua meter, padahal di
 * bawahnyalah dinding gedung tropis menggelap: hangat dan hampir hitam tepat di bawah plafon, terang di kakinya. Di sini
 * bagian langit yang masih terlihat dihitung dari letak tiap titik terhadap tepi teritis di atasnya, dan hasilnya
 * mengalikan warna titik itu. Yang tersisa di tempat paling teduh hanyalah pantulan tanah, jadi warnanya kekuningan.
 */
import type { Naung } from "../jaring.ts"

export interface Teritis {
  /** Tepi bawahnya (m dari lantai dasar) dan naiknya per meter ke arah dinding. */
  readonly z: number
  readonly naik: number
  /** Setengah ukuran tepi luarnya sepanjang dan melintang gedung. */
  readonly a: number
  readonly b: number
  /** Bagian langit yang tersisa bila di mukanya masih ada kolom atau rambatan (0…1). */
  readonly sisa?: number
}

const G = 1 / 2.2
/** Pantulan tanah yang selalu sampai: merah, hijau, biru. */
const DASAR = [0.092, 0.08, 0.055] as const
/** Pengali warna (sRGB) untuk bagian langit `f`. */
export const redup = (f: number): readonly [number, number, number] => [Math.pow(DASAR[0] + (1 - DASAR[0]) * f, G), Math.pow(DASAR[1] + (1 - DASAR[1]) * f, G), Math.pow(DASAR[2] + (1 - DASAR[2]) * f, G)]

/** Gedung berpusat (cx, cy) yang membujur ke `arah`; `alas`: tinggi mutlak lantai dasarnya. */
export function naunganTeritis(cx: number, cy: number, arah: number, alas: number, daftar: ReadonlyArray<Teritis>): Naung {
  const c = Math.cos(arah), s = Math.sin(arah), urut = [...daftar].sort((p, q) => p.z - q.z)
  return (x, y, z, nx, ny, nz) => {
    const dx = x - cx, dy = y - cy, u = dx * c + dy * s, v = dy * c - dx * s, t = z - alas
    for (const e of urut) {
      const du = e.a - Math.abs(u), dv = e.b - Math.abs(v), d = Math.min(du, dv)
      if (d <= 0.02 || t > e.z + e.naik * d - 0.08) continue
      const h = Math.max(0, e.z - t), q = Math.hypot(h, d)
      // a ceiling sees the ground only; a floor sees the strip of sky past the edge; a wall the sky from the edge down
      if (nz < -0.6) return redup(0.34)
      let f = nz > 0.6 ? 1 - d / q : h / q
      const nu = nx * c + ny * s, nv = ny * c - nx * s, luar = du < dv ? nu * Math.sign(u) : nv * Math.sign(v)
      if (nz < 0.6 && luar < -0.3) f *= 0.35
      return redup(f * (e.sisa ?? 1))
    }
    return null
  }
}
