/** Ketinggian tanah: kisi 3 m di kampus, 30 m di kota sekitarnya, dan cincin bukit sampai gunung-gunung di sekeliling Jatinangor (alat-unpad/medan.py). */
import { BufferAttribute, BufferGeometry, Vector3 } from "three"

export const KISI = { x0: -600, y0: -840, x1: 660, y1: 840, s: 3, nx: 421, ny: 561 } as const
const KOTA = { a: -2400, s: 30, n: 161 } as const
const JAUH = { cincin: 56, arah: 256, r0: 2200, r1: 75000 } as const
/** Tinggi nol peta: 750 m di atas permukaan laut. */
export const DATUM = 750

export class Medan {
  readonly dekat: Float32Array
  readonly kota: Float32Array
  readonly jauh: Float32Array
  constructor(data: ArrayBuffer) {
    const i = new Int16Array(data), a = KISI.nx * KISI.ny, b = KOTA.n * KOTA.n
    this.dekat = Float32Array.from(i.subarray(0, a), (v) => v / 50)
    this.kota = Float32Array.from(i.subarray(a, a + b), (v) => v / 50)
    this.jauh = Float32Array.from(i.subarray(a + b), (v) => v / 2)
  }

  /** Tinggi tanah (m dari DATUM) di titik peta (x timur, y utara). */
  tinggi(x: number, y: number): number {
    const k = KISI
    if (x < k.x0 || x > k.x1 || y < k.y0 || y > k.y1) return this.tinggiKota(x, y)
    const fx = Math.min((x - k.x0) / k.s, k.nx - 1.001), fy = Math.min((y - k.y0) / k.s, k.ny - 1.001)
    const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, o = j * k.nx + i, h = this.dekat
    // the same two triangles as the ground mesh (diagonal from the south-west corner)
    const a = h[o]!, b = h[o + 1]!, c = h[o + k.nx + 1]!, d = h[o + k.nx]!
    return u >= v ? a + (b - a) * u + (c - b) * v : a + (c - d) * u + (d - a) * v
  }
  tinggiKota(x: number, y: number): number {
    const n = KOTA.n, fx = Math.max(0, Math.min((x - KOTA.a) / KOTA.s, n - 1.001)), fy = Math.max(0, Math.min((y - KOTA.a) / KOTA.s, n - 1.001))
    const i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j, o = j * n + i, h = this.kota
    return (h[o]! * (1 - u) + h[o + 1]! * u) * (1 - v) + (h[o + n]! * (1 - u) + h[o + n + 1]! * u) * v
  }
  /** Tinggi dataran Jatinangor dan gunung-gunungnya di luar kota (m dari DATUM, sudah turun oleh lengkung bumi); arah: radian dari utara ke timur. */
  tinggiJauh(arah: number, r: number): number {
    const { cincin: m, arah: n, r0, r1 } = JAUH, f = Math.min(Math.max((Math.log(r / r0) / Math.log(r1 / r0)) * (m - 1), 0), m - 1.001), i = Math.floor(f), u = f - i
    const g = (((arah / (Math.PI * 2)) % 1) + 1) % 1 * n, j = Math.floor(g) % n, v = g - Math.floor(g), k = (j + 1) % n, h = this.jauh
    const a = h[i * n + j]! * (1 - v) + h[i * n + k]! * v, b = h[(i + 1) * n + j]! * (1 - v) + h[(i + 1) * n + k]! * v
    return a * (1 - u) + b * u - (r * r) / (2 * 6371000 * 1.13)
  }
  /** Normal tanah dalam koordinat three.js. */
  normal(x: number, y: number, out = new Vector3()): Vector3 {
    const e = 1.5, dx = this.tinggi(x + e, y) - this.tinggi(x - e, y), dy = this.tinggi(x, y + e) - this.tinggi(x, y - e)
    return out.set(-dx / (2 * e), 1, dy / (2 * e)).normalize()
  }

  /** Tanah kota di luar kampus: kisi 30 m tanpa persegi kampus. `warna` memberi warna tiap titik (0…1). */
  petaKota(warna: (x: number, y: number, z: number) => readonly [number, number, number]): BufferGeometry {
    const n = KOTA.n, pos = new Float32Array(n * n * 3), col = new Float32Array(n * n * 3), idx: Array<number> = []
    for (let j = 0; j < n; j++)
      for (let i = 0; i < n; i++) {
        const x = KOTA.a + i * KOTA.s, y = KOTA.a + j * KOTA.s, o = j * n + i, z = this.kota[o]!
        pos.set([x, z, -y], o * 3); col.set(warna(x, y, z), o * 3)
        if (i + 1 < n && j + 1 < n && !(x >= KISI.x0 && x < KISI.x1 && y >= KISI.y0 && y < KISI.y1)) idx.push(o, o + 1, o + n + 1, o, o + n + 1, o + n)
      }
    const g = new BufferGeometry()
    g.setAttribute("position", new BufferAttribute(pos, 3)); g.setAttribute("color", new BufferAttribute(col, 3)); g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  /** Alas di bawah tanah kampus, supaya celah halus antarbidang tak pernah tembus pandang. */
  petaDasar(turun: number, lewati: (x: number, y: number) => boolean): BufferGeometry {
    const { nx, ny, s, x0, y0 } = KISI, pos: Array<number> = [], idx: Array<number> = [], M = 6, tepi = [0.1, 0.5, 0.9]
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const o = j * nx + i
        pos.push(x0 + i * s, this.dekat[o]! - turun, -y0 - j * s)
      }
    for (let j = 0; j + 1 < ny; j++)
      for (let i = 0; i + 1 < nx; i++) {
        const o = j * nx + i, x = x0 + i * s, y = y0 + j * s
        if (!tepi.some((a) => tepi.some((b) => lewati(x + a * s, y + b * s)))) { idx.push(o, o + 1, o + nx + 1, o, o + nx + 1, o + nx); continue }
        // a cell on the edge of a hole: small squares, only those that lie wholly outside
        for (let b = 0; b < M; b++)
          for (let a = 0; a < M; a++) {
            const p = x + (a * s) / M, q = y + (b * s) / M, d = s / M
            if (lewati(p + 0.02, q + 0.02) || lewati(p + d - 0.02, q + 0.02) || lewati(p + 0.02, q + d - 0.02) || lewati(p + d - 0.02, q + d - 0.02)) continue
            const n = pos.length / 3
            for (const [e, f] of [[p, q], [p + d, q], [p + d, q + d], [p, q + d]] as const) pos.push(e, this.tinggi(e, f) - turun, -f)
            idx.push(n, n + 1, n + 2, n, n + 2, n + 3)
          }
      }
    const g = new BufferGeometry()
    g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
  /** Gunung-gunung jauh di sekeliling Jatinangor. */
  petaJauh(warna: (r: number, z: number) => readonly [number, number, number]): BufferGeometry {
    const { cincin: m, arah: n, r0, r1 } = JAUH, pos = new Float32Array(m * n * 3), col = new Float32Array(m * n * 3), idx: Array<number> = []
    for (let i = 0; i < m; i++) {
      const r = r0 * Math.pow(r1 / r0, i / (m - 1))
      for (let j = 0; j < n; j++) {
        const a = (j / n) * Math.PI * 2, o = i * n + j
        // the earth curves away, and the rings duck under the town's square where they overlap
        const z = this.jauh[o]! - (r * r) / (2 * 6371000 * 1.13) - (r < 3500 ? (3500 - r) * 0.02 : 0)
        pos.set([Math.sin(a) * r, z, -Math.cos(a) * r], o * 3); col.set(warna(r, z), o * 3)
        if (i + 1 < m) { const k = (j + 1) % n; idx.push(o, i * n + k, (i + 1) * n + k, o, (i + 1) * n + k, (i + 1) * n + j) }
      }
    }
    const g = new BufferGeometry()
    g.setAttribute("position", new BufferAttribute(pos, 3)); g.setAttribute("color", new BufferAttribute(col, 3)); g.setIndex(idx)
    g.computeVertexNormals()
    return g
  }
}
