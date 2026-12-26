/** Perkakas jalur: panjang, geseran sejajar, dan menyusuri jalur tiap jarak tertentu. */
import type { Xy } from "../../types.ts"

export type Jalur = ReadonlyArray<Xy>

export const panjang = (p: Jalur): number => p.reduce((s, q, i) => (i ? s + Math.hypot(q[0] - p[i - 1]![0], q[1] - p[i - 1]![1]) : 0), 0)

/** Jalur sejajar `d` meter di sebelah kiri arah jalannya (negatif: kanan). */
export function geser(p: Jalur, d: number): Array<Xy> {
  return p.map(([x, y], i): Xy => {
    const a = p[Math.max(0, i - 1)]!, b = p[Math.min(p.length - 1, i + 1)]!, q = p[i]!
    const n1 = kiri(a, q), n2 = kiri(q, b), s = i === 0 ? n2 : i === p.length - 1 ? n1 : null
    if (s) return [x + s[0] * d, y + s[1] * d]
    const mx = n1[0] + n2[0], my = n1[1] + n2[1], l = Math.hypot(mx, my) || 1, k = d / Math.max(0.4, (mx * n1[0] + my * n1[1]) / l)
    return [x + (mx / l) * k, y + (my / l) * k]
  })
}
const kiri = (a: Xy, b: Xy): Xy => { const l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] }

/** Panggil `isi` tiap `jarak` meter: letak, arah jalur (radian), jarak tempuh, dan nomornya. */
export function sepanjang(p: Jalur, jarak: number, isi: (x: number, y: number, arah: number, s: number, i: number) => void, awal = jarak / 2) {
  let sisa = awal, s = 0, n = 0
  for (let i = 0; i + 1 < p.length; i++) {
    const a = p[i]!, b = p[i + 1]!, L = Math.hypot(b[0] - a[0], b[1] - a[1])
    if (L < 1e-6) continue
    const g = Math.atan2(b[1] - a[1], b[0] - a[0])
    let t = sisa
    for (; t <= L; t += jarak) isi(a[0] + ((b[0] - a[0]) * t) / L, a[1] + ((b[1] - a[1]) * t) / L, g, s + t, n++)
    sisa = t - L; s += L
  }
}

/** Bagian jalur yang memenuhi `syarat` (diperiksa di tengah tiap potongan sepanjang ±`rapat`), sebagai jalur-jalur terpisah. */
export function saring(p: Jalur, syarat: (x: number, y: number) => boolean, rapat = 1): Array<Array<Xy>> {
  const out: Array<Array<Xy>> = []
  let kini: Array<Xy> | null = null
  for (let i = 0; i + 1 < p.length; i++) {
    const a = p[i]!, b = p[i + 1]!, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / rapat))
    for (let k = 0; k < n; k++) {
      const P: Xy = [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n], Q: Xy = [a[0] + ((b[0] - a[0]) * (k + 1)) / n, a[1] + ((b[1] - a[1]) * (k + 1)) / n]
      if (syarat((P[0] + Q[0]) / 2, (P[1] + Q[1]) / 2)) {
        if (!kini) out.push((kini = [P]))
        // straight runs stay one piece
        if (k > 0 && kini.length > 1) kini[kini.length - 1] = Q
        else kini.push(Q)
      } else kini = null
    }
  }
  return out.filter((q) => panjang(q) > rapat * 1.5)
}
