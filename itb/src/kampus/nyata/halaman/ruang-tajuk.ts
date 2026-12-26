/**
 * Ruang tajuk di samping gedung. Letak pohon diukur dari tengah tajuknya di citra udara, jadi yang tumbuh rapat ke dinding
 * semula menembusnya: di sini batangnya digeser menjauh sedapatnya, lalu tajuknya dikecilkan sampai muat di samping dinding.
 */
import type { Building } from "../../campus.ts"
import { GridIndex, inside, nearestOnRing } from "../../geo.ts"
import type { DaftarPohon } from "../hutan.ts"

type Pohon = DaftarPohon["pohon"][number]
/** Sela antara ujung daun dan dinding, dan paling jauh batang digeser (m). */
const SELA = 0.3, GESER = 3.5
/** Tajuk palem hanya di pucuknya; pohon lain mulai rimbun dari sekitar sepertiga tingginya. */
const PALEM: ReadonlySet<string> = new Set(["sawit", "palem", "palemraja", "kelapa"])
/** Tajuk terbesar yang masih dihitung (m). */
const JAUH = 14

export function beriRuang(d: DaftarPohon, gedung: ReadonlyArray<Building>, boleh: (x: number, y: number) => boolean): DaftarPohon {
  const petak = new GridIndex<Building>(40)
  for (const b of gedung) {
    const x = b.footprint.map((q) => q[0]), y = b.footprint.map((q) => q[1])
    petak.add(b, Math.min(...x) - JAUH, Math.min(...y) - JAUH, Math.max(...x) + JAUH, Math.max(...y) + JAUH)
  }
  /** Jarak ke dinding terdekat yang setinggi tajuk (negatif di dalam gedung), dan arah menjauhinya. */
  const ruang = (x: number, y: number, bawah: number): { m: number; ax: number; ay: number } => {
    let m = Infinity, ax = 0, ay = 0
    for (const b of petak.near(x, y)) {
      if (b.top < bawah) continue
      const { at, distance } = nearestOnRing(x, y, b.footprint), dalam = inside(x, y, b.footprint), s = dalam ? -distance : distance
      if (s < m) { m = s; const l = (dalam ? -1 : 1) / (distance || 1); ax = (x - at[0]) * l; ay = (y - at[1]) * l }
    }
    return { m, ax, ay }
  }
  const pohon: Array<Pohon> = []
  for (const p of d.pohon) {
    const [x, y, R, H, j, purwa] = p, palem = PALEM.has(d.jenis[j]!), bawah = palem ? H - R * 0.6 : H * 0.3
    let r = ruang(x, y, bawah)
    // a tree that was measured by itself, on photographs, stays as it is
    if (purwa !== undefined || r.m >= R + SELA) { pohon.push(p); continue }
    let X = x, Y = y
    for (let i = 0; i < 12 && r.m < R + SELA; i++) {
      const u = X + r.ax * 0.5, v = Y + r.ay * 0.5
      if (Math.hypot(u - x, v - y) > GESER || !boleh(u, v)) break
      const baru = ruang(u, v, bawah)
      if (baru.m <= r.m + 0.05) break
      X = u; Y = v; r = baru
    }
    const muat = Math.min(R, r.m - SELA), bagian = muat / R
    // no room for a tree of its kind: what is left would be a pole against the wall
    if (muat < 1 || bagian < (palem ? 0.6 : 0.3)) continue
    pohon.push([X, Y, muat, H * Math.max(0.6, Math.sqrt(bagian)), j])
  }
  return { jenis: d.jenis, pohon }
}
