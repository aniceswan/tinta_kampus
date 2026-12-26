/**
 * Benturan pejalan kaki dengan bentuk yang sebenarnya, bukan sekadar tapak gedung: dinding, kolom, bangku, mobil dan
 * batang pohon menahan badan; tangga, teras, jembatan dan lantai bisa diinjak. Segitiga sebuah benda baru dibaca saat
 * pejalan kaki mendekatinya.
 */
import type { Blok } from "./rakit.ts"
import type { Tanah } from "./tanah.ts"
import { inside } from "../geo.ts"
import type { Xy } from "../types.ts"

/** Sisi satu sel (m). */
const S = 2
/** Yang lebih rendah dari ini dilangkahi; badan diperiksa di beberapa ketinggian di atasnya. */
export const LANGKAH = 0.46
const BADAN = [0.52, 0.95, 1.5] as const
/** Rentang tinggi badan: pipa terali atau palang yang tipis di antaranya tetap menahan, walau tak kena ketiga ketinggian itu. */
const BAWAH = 0.48, ATAS = 1.62
/** Benda yang lebih jauh dari ini belum dibaca. */
const DEKAT = 26

interface Sel {
  readonly dinding: Array<number>
  readonly lantai: Array<number>
}
/** Titik-titik, indeks bentuk lengkap, dan nomor titik pertama sebuah blok. */
export type BacaBlok = (b: Blok) => readonly [ArrayLike<number>, ArrayLike<number>, number]
interface Benda {
  readonly b: Blok
  readonly baca: BacaBlok
  readonly x: number
  readonly y: number
  readonly r: number
  sudah: boolean
}

export class Tabrak {
  private readonly tanah: Tanah
  private readonly sel = new Map<number, Sel>()
  private readonly benda: Array<Benda> = []
  /** Sembilan angka tiap segitiga: x, y (peta) dan tinggi ketiga sudutnya. */
  private tri = new Float32Array(9 * 4096)
  private n = 0
  private readonly pohon = new Map<number, Array<readonly [number, number, number]>>()

  constructor(tanah: Tanah) {
    this.tanah = tanah
  }

  private kunci(i: number, j: number) {
    return (j + 4096) * 8192 + (i + 4096)
  }

  /** Daftarkan sebuah jaring benda (koordinat dunia three.js). */
  tambah(b: Blok, baca: BacaBlok) {
    this.benda.push({ b, baca, x: b.bola[0], y: -b.bola[2], r: b.bola[3], sudah: false })
  }
  /** Batang pohon: lingkaran di tanah. */
  tambahPohon(x: number, y: number, r: number) {
    for (let j = Math.floor((y - r) / S); j <= Math.floor((y + r) / S); j++)
      for (let i = Math.floor((x - r) / S); i <= Math.floor((x + r) / S); i++) {
        const k = this.kunci(i, j), l = this.pohon.get(k)
        if (l) l.push([x, y, r])
        else this.pohon.set(k, [[x, y, r]])
      }
  }

  /** Baca benda-benda di sekitar titik ini bila belum; mengembalikan berapa yang baru dibaca. */
  dekati(x: number, y: number, jari = DEKAT): number {
    let baru = 0
    for (const b of this.benda) {
      if (b.sudah || Math.hypot(b.x - x, b.y - y) - b.r > jari) continue
      b.sudah = true
      baru++
      this.baca(...b.baca(b.b))
    }
    return baru
  }

  /** `t0`: nomor titik pertama di `p`. */
  private baca(p: ArrayLike<number>, idx: ArrayLike<number>, t0: number) {
    const m = this.tanah.medan
    for (let q = 0; q + 2 < idx.length; q += 3) {
      const a = (idx[q]! - t0) * 3, b = (idx[q + 1]! - t0) * 3, c = (idx[q + 2]! - t0) * 3
      const ax = p[a]!, ah = p[a + 1]!, ay = -p[a + 2]!, bx = p[b]!, bh = p[b + 1]!, by = -p[b + 2]!, cx = p[c]!, ch = p[c + 1]!, cy = -p[c + 2]!
      const lo = Math.min(ah, bh, ch), hi = Math.max(ah, bh, ch), z = m.tinggi(ax, ay)
      // out of reach: high above the ground or buried under it
      if (lo > z + 9 || hi < z - 6) continue
      const nx = (by - ay) * (ch - ah) - (bh - ah) * (cy - ay), ny = (bh - ah) * (cx - ax) - (bx - ax) * (ch - ah), nh = (bx - ax) * (cy - ay) - (by - ay) * (cx - ax), l = Math.hypot(nx, ny, nh)
      if (l < 1e-9) continue
      const tegak = nh / l
      if (tegak < -0.55) continue // a ceiling
      const lantai = tegak > 0.55
      // thin edges of tiles, sills and the like stop nobody
      if (!lantai && hi - lo < 0.01) continue
      const o = this.n * 9
      if (o + 9 > this.tri.length) { const t = new Float32Array(this.tri.length * 2); t.set(this.tri); this.tri = t }
      this.tri.set([ax, ay, ah, bx, by, bh, cx, cy, ch], o)
      const x0 = Math.floor(Math.min(ax, bx, cx) / S), x1 = Math.floor(Math.max(ax, bx, cx) / S), y0 = Math.floor(Math.min(ay, by, cy) / S), y1 = Math.floor(Math.max(ay, by, cy) / S)
      for (let j = y0; j <= y1; j++)
        for (let i = x0; i <= x1; i++) {
          const k = this.kunci(i, j)
          let s = this.sel.get(k)
          if (!s) this.sel.set(k, (s = { dinding: [], lantai: [] }))
          ;(lantai ? s.lantai : s.dinding).push(this.n)
        }
      this.n++
    }
  }

  /** Tinggi yang diinjak di titik ini bagi orang yang kakinya sekarang di `kaki` (m dari DATUM). */
  lantai(x: number, y: number, kaki: number): number {
    let z = this.tanah.tinggi(x, y, kaki)
    const s = this.sel.get(this.kunci(Math.floor(x / S), Math.floor(y / S))), t = this.tri
    if (!s) return z
    for (const q of s.lantai) {
      const o = q * 9, ax = t[o]!, ay = t[o + 1]!, bx = t[o + 3]!, by = t[o + 4]!, cx = t[o + 6]!, cy = t[o + 7]!
      const d = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay)
      if (Math.abs(d) < 1e-9) continue
      const u = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / d, v = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / d
      if (u < -1e-4 || v < -1e-4 || u + v > 1.0001) continue
      const h = t[o + 2]! + (t[o + 5]! - t[o + 2]!) * u + (t[o + 8]! - t[o + 2]!) * v
      if (h > z && h <= kaki + LANGKAH) z = h
    }
    return z
  }

  /** Dorong lingkaran berjari-jari r keluar dari dinding dan batang di sekitarnya; `kaki`: tinggi lantai tempat berdiri. */
  dorong(x: number, y: number, kaki: number, r: number): [number, number] {
    const t = this.tri
    for (let ulang = 0; ulang < 4; ulang++) {
      let geser = false
      const i0 = Math.floor((x - r) / S), i1 = Math.floor((x + r) / S), j0 = Math.floor((y - r) / S), j1 = Math.floor((y + r) / S)
      for (let j = j0; j <= j1; j++)
        for (let i = i0; i <= i1; i++) {
          const k = this.kunci(i, j)
          for (const [px, py, pr] of this.pohon.get(k) ?? []) {
            const d = Math.hypot(x - px, y - py), R = pr + r
            if (d >= R - 1e-4) continue
            const f = d > 1e-5 ? (R - d) / d : 1
            x += (d > 1e-5 ? x - px : 1) * f; y += (y - py) * f
            geser = true
          }
          const s = this.sel.get(k)
          if (!s) continue
          for (const q of s.dinding) {
            const o = q * 9, lo = Math.min(t[o + 2]!, t[o + 5]!, t[o + 8]!) - kaki, hi = Math.max(t[o + 2]!, t[o + 5]!, t[o + 8]!) - kaki
            if (hi < BAWAH || lo > ATAS) continue
            // tall pieces are tested at three heights, a thin rail between them at its own
            const tipis = !BADAN.some((h) => h > lo && h < hi)
            for (const h of tipis ? [(Math.max(lo, BAWAH) + Math.min(hi, ATAS)) / 2] : BADAN) {
              // where the triangle crosses this height it is a stretch of wall
              const z = kaki + h, da = t[o + 2]! - z, db = t[o + 5]! - z, dc = t[o + 8]! - z
              if ((da > 0 && db > 0 && dc > 0) || (da < 0 && db < 0 && dc < 0)) continue
              let ex = 0, ey = 0, fx = 0, fy = 0, n = 0
              for (const [a, b, u, v] of [[0, 3, da, db], [3, 6, db, dc], [6, 0, dc, da]] as const) {
                if (u > 0 === v > 0 || n > 1) continue
                const w = u / (u - v), X = t[o + a]! + (t[o + b]! - t[o + a]!) * w, Y = t[o + a + 1]! + (t[o + b + 1]! - t[o + a + 1]!) * w
                if (n++ === 0) { ex = X; ey = Y } else { fx = X; fy = Y }
              }
              if (n < 2) continue
              const L = (fx - ex) ** 2 + (fy - ey) ** 2, w = L > 0 ? Math.max(0, Math.min(1, ((x - ex) * (fx - ex) + (y - ey) * (fy - ey)) / L)) : 0
              const dx = x - (ex + (fx - ex) * w), dy = y - (ey + (fy - ey) * w), d = Math.hypot(dx, dy)
              if (d >= r - 1e-4 || d < 1e-6) continue
              x += (dx / d) * (r - d); y += (dy / d) * (r - d)
              geser = true
            }
          }
        }
      if (!geser) break
    }
    return [x, y]
  }

  /** Bisakah orang yang berdiri di sini pergi sejauh ini? Titik di dalam tiang atau di antara benda yang rapat tidak bisa. `buntu` mengingat tempat yang sudah terbukti terkurung. */
  lega(x: number, y: number, kaki: number, r: number, jauh = 9, buntu = new Set<number>()): boolean {
    const L = 0.6, nomor = (p: number, q: number) => Math.round(p / L) * 65536 + Math.round(q / L), awal = nomor(x, y), sudah = new Set([awal]), antre: Array<readonly [number, number, number]> = [[x, y, kaki]]
    if (buntu.has(awal)) return false
    for (let q = 0; q < antre.length && q < 1200; q++) {
      const [ax, ay, az] = antre[q]!
      for (let a = 0; a < 8; a++) {
        const dx = Math.cos((a * Math.PI) / 4) * (L / 5), dy = Math.sin((a * Math.PI) / 4) * (L / 5)
        let px = ax, py = ay, z = az
        for (let k = 0; k < 5; k++) {
          const [X, Y] = this.dorong(px + dx, py + dy, z, r), h = this.lantai(X, Y, z)
          if (h > z + LANGKAH + 0.02) break
          px = X; py = Y; z = h
        }
        if (Math.hypot(px - x, py - y) > jauh) return true
        const k = nomor(px, py)
        if (!sudah.has(k)) { sudah.add(k); antre.push([px, py, z]) }
      }
    }
    for (const k of sudah) buntu.add(k)
    return false
  }
  /** Bisakah berjalan lurus sejauh `jauh` ke arah (kx, ky) tanpa tersangkut? */
  lurus(x: number, y: number, kaki: number, r: number, kx: number, ky: number, jauh: number): boolean {
    const l = Math.hypot(kx - x, ky - y) || 1, ux = (kx - x) / l, uy = (ky - y) / l
    let px = x, py = y, z = kaki
    for (let s = 0; s < jauh; s += 0.2) {
      const [X, Y] = this.dorong(px + ux * 0.2, py + uy * 0.2, z, r)
      if (Math.hypot(X - px - ux * 0.2, Y - py - uy * 0.2) > 0.08) return false
      px = X; py = Y; z = this.lantai(X, Y, z)
    }
    return true
  }
  /** Tanah yang bisa dijadikan tempat berdiri: bukan air, bukan lubang. */
  kering(x: number, y: number) { return !["air", "lubang"].includes(this.tanah.lapisDi(x, y)) && !this.berair(x, y) }
  /** Danau dan kolam yang tak boleh dimasuki orang. */
  readonly kolam: Array<ReadonlyArray<Xy>> = []
  berair(x: number, y: number) { return this.kolam.some((p) => inside(x, y, p)) }
  /** Permukaan teratas di sini, termasuk dek jembatan. */
  teratas(x: number, y: number) { return this.tanah.tinggi(x, y) }

  get ukuran() {
    return { segitiga: this.n, sel: this.sel.size, benda: this.benda.filter((b) => b.sudah).length }
  }
}
