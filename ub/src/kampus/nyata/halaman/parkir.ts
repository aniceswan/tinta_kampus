/** Petak-petak parkir menurut peta: baris-barisnya dihitung dari bentuk petaknya, isinya menurut citra udara. */
import { OSM_CAMPUS } from "../../data/osm.ts"
import { inside, rectOf } from "../../geo.ts"

/** Baris parkir: titik awal dan akhir garis tengahnya, arah hadap (radian), jarak antarkendaraan, peluang terisi. */
export interface Baris {
  readonly p: readonly [number, number, number, number]
  readonly h: number
  readonly jarak: number
  readonly isi: number
  readonly garis: boolean
}
/** Petak yang di citra dan foto berisi motor, menurut titik tengahnya. */
const BERMOTOR: ReadonlyArray<readonly [number, number]> = [[73, 497], [-162, 482], [-1, 92], [-440, -46], [-136, 377], [-159, 37], [-129, -23], [-186, 54], [-186, -201], [-256, 656]]
export function barisParkir(): { mobil: Array<Baris>; motor: Array<Baris> } {
  const mobil: Array<Baris> = [], motor: Array<Baris> = []
  for (const a of OSM_CAMPUS.areas) {
    if (a.k !== "parkir") continue
    const r = rectOf(a.p), roda = BERMOTOR.some(([x, y]) => Math.hypot(x - r.cx, y - r.cy) < 14), c = Math.cos(r.angle), s = Math.sin(r.angle)
    if (Math.abs(r.cx) > 520 || Math.abs(r.cy) > 580) continue
    const L = r.length, W = r.width, P = (u: number, v: number): readonly [number, number] => [r.cx + c * u - s * v, r.cy + s * u + c * v]
    // one row of bays on each long side when an aisle fits between them, otherwise a single row
    const dalam = roda ? 1.9 : 4.9, lorong = roda ? 1.7 : 5.4, baris: Array<readonly [number, number]> = []
    if (W < dalam * 1.7 + lorong) baris.push([0, 1])
    else for (let v = -W / 2 + dalam / 2 + 0.2, k = 1; v < W / 2 - dalam / 2; v += k > 0 ? dalam + lorong : dalam + 0.25, k = -k) baris.push([v, k])
    for (const [v, k] of baris) {
      const A = P(-L / 2 + 0.8, v), C = P(L / 2 - 0.8, v)
      if (!inside((A[0] + C[0]) / 2, (A[1] + C[1]) / 2, a.p)) continue
      ;(roda ? motor : mobil).push({ p: [A[0], A[1], C[0], C[1]], h: r.angle + (k > 0 ? -Math.PI / 2 : Math.PI / 2), jarak: roda ? 0.72 : 2.55, isi: roda ? 0.8 : 0.72, garis: true })
    }
  }
  return { mobil, motor }
}
