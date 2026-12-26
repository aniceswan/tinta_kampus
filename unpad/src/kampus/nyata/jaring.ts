/**
 * Penulis geometri untuk peta realistis. Semua masukan dalam meter peta (x timur, y utara, z naik) di bingkai
 * setempat yang diatur dengan `di()`; keluarannya koordinat three.js (x timur, y naik, z selatan).
 * Tiap titik membawa lapis bahan (lihat bahan.ts), warna cat, kadar kotoran, logam dan kekasaran, sehingga satu
 * gedung lengkap cukup satu kali gambar.
 */
import { BufferAttribute, BufferGeometry, ShapeUtils, Sphere, Vector2, Vector3 } from "three"

export type V3 = readonly [number, number, number]

/** Cat dan bahan sebuah permukaan. */
export interface Cat {
  /** Lapis bahan (B di bahan.ts). */
  readonly b: number
  /** Warna rata-rata permukaan, 0xrrggbb. */
  readonly w: number
  /** Kotoran dan noda air hujan, 0…1. */
  readonly k?: number
  /** Logam, 0…1. */
  readonly m?: number
  /** Pengali kekasaran, 0…2 (1 = seperti pindaiannya). */
  readonly r?: number
  /** Menyala di malam hari, 0…1. */
  readonly e?: number
}

/** Pengali warna (sRGB) di sebuah titik peta (x, y, tinggi mutlak) dengan normalnya; null: warnanya tetap. */
export type Naung = (x: number, y: number, z: number, nx: number, ny: number, nz: number) => readonly [number, number, number] | null

const GROW = 1.6

export class Jaring {
  private pos = new Float32Array(3 * 1024)
  private nrm = new Int8Array(4 * 1024)
  private uvs = new Float32Array(2 * 1024)
  private wrn = new Uint8Array(4 * 1024)
  private bhn = new Uint8Array(4 * 1024)
  private idx = new Uint32Array(6 * 1024)
  titik = 0
  indeks = 0
  /** Naungan yang diterapkan pada titik-titik berikutnya. */
  naung: Naung | null = null
  // the local frame
  private cx = 0
  private cy = 0
  private cz = 0
  private c = 1
  private s = 0

  /** Bingkai setempat: pusat (x, y) di peta, arah sumbu u (radian), dan tinggi alasnya. */
  di(x: number, y: number, arah = 0, z = 0): this {
    this.cx = x; this.cy = y; this.cz = z
    this.c = Math.cos(arah); this.s = Math.sin(arah)
    return this
  }
  /** Titik setempat ke meter peta. */
  peta(u: number, v: number): [number, number] {
    return [this.cx + u * this.c - v * this.s, this.cy + u * this.s + v * this.c]
  }

  private ruang(v: number, i: number) {
    if ((this.titik + v) * 3 > this.pos.length) {
      const n = Math.ceil(Math.max(this.titik + v, (this.pos.length / 3) * GROW))
      const p = new Float32Array(n * 3); p.set(this.pos.subarray(0, this.titik * 3)); this.pos = p
      const m = new Int8Array(n * 4); m.set(this.nrm.subarray(0, this.titik * 4)); this.nrm = m
      const u = new Float32Array(n * 2); u.set(this.uvs.subarray(0, this.titik * 2)); this.uvs = u
      const w = new Uint8Array(n * 4); w.set(this.wrn.subarray(0, this.titik * 4)); this.wrn = w
      const b = new Uint8Array(n * 4); b.set(this.bhn.subarray(0, this.titik * 4)); this.bhn = b
    }
    if (this.indeks + i > this.idx.length) {
      const x = new Uint32Array(Math.ceil(Math.max(this.indeks + i, this.idx.length * GROW)))
      x.set(this.idx.subarray(0, this.indeks)); this.idx = x
    }
  }

  /** Satu titik dengan normal dan uv sendiri; mengembalikan nomornya. */
  v(x: number, y: number, z: number, nx: number, ny: number, nz: number, u: number, w: number, cat: Cat): number {
    this.ruang(1, 0)
    const i = this.titik++, { c, s } = this
    this.pos[i * 3] = this.cx + x * c - y * s
    this.pos[i * 3 + 1] = this.cz + z
    this.pos[i * 3 + 2] = -(this.cy + x * s + y * c)
    this.nrm[i * 4] = Math.round((nx * c - ny * s) * 127)
    this.nrm[i * 4 + 1] = Math.round(nz * 127)
    this.nrm[i * 4 + 2] = Math.round(-(nx * s + ny * c) * 127)
    this.uvs[i * 2] = u
    this.uvs[i * 2 + 1] = w
    const g = this.naung ? this.naung(this.cx + x * c - y * s, this.cy + x * s + y * c, this.cz + z, nx * c - ny * s, nx * s + ny * c, nz) : null
    this.wrn[i * 4] = g ? (cat.w >> 16) * g[0] : cat.w >> 16
    this.wrn[i * 4 + 1] = g ? ((cat.w >> 8) & 255) * g[1] : (cat.w >> 8) & 255
    this.wrn[i * 4 + 2] = g ? (cat.w & 255) * g[2] : cat.w & 255
    this.wrn[i * 4 + 3] = Math.round((cat.e ?? 0) * 255)
    this.bhn[i * 4] = cat.b
    this.bhn[i * 4 + 1] = Math.round((cat.k ?? 0) * 255)
    this.bhn[i * 4 + 2] = Math.round((cat.m ?? 0) * 255)
    this.bhn[i * 4 + 3] = Math.min(255, Math.round((cat.r ?? 1) * 127.5))
    return i
  }
  i3(a: number, b: number, c: number) {
    this.ruang(0, 3)
    this.idx[this.indeks++] = a
    this.idx[this.indeks++] = b
    this.idx[this.indeks++] = c
  }

  /**
   * Bidang datar cembung, titiknya berlawanan arah jarum jam dilihat dari luar. uv-nya meter di sepanjang bidang:
   * u mendatar, v menaik (tinggi untuk dinding), sehingga pola bahan menyambung antarbidang.
   */
  bidang(p: ReadonlyArray<V3>, cat: Cat, putar = false) {
    const a = p[0]!, b = p[1]!
    let nx = 0, ny = 0, nz = 0
    for (let k = 1; k + 1 < p.length; k++) {
      const q = p[k]!, r = p[k + 1]!
      const ux = q[0] - a[0], uy = q[1] - a[1], uz = q[2] - a[2], vx = r[0] - a[0], vy = r[1] - a[1], vz = r[2] - a[2]
      nx += uy * vz - uz * vy; ny += uz * vx - ux * vz; nz += ux * vy - uy * vx
    }
    const l = Math.hypot(nx, ny, nz)
    if (l < 1e-9) return
    nx /= l; ny /= l; nz /= l
    // the horizontal direction in the face, and the one that climbs it
    let tx: number, ty: number
    const h = Math.hypot(nx, ny)
    if (h < 0.02) { tx = 1; ty = 0 } else { tx = -ny / h; ty = nx / h }
    const sx = -nz * ty, sy = nz * tx, sz = nx * ty - ny * tx
    this.ruang(p.length, (p.length - 2) * 3)
    const first = this.titik
    for (const q of p) {
      const u = q[0] * tx + q[1] * ty, w = h < 0.02 ? q[1] * (nz > 0 ? 1 : -1) : q[0] * sx + q[1] * sy + q[2] * sz
      if (putar) this.v(q[0], q[1], q[2], nx, ny, nz, w, u, cat)
      else this.v(q[0], q[1], q[2], nx, ny, nz, u, w, cat)
    }
    for (let k = 1; k + 1 < p.length; k++) this.i3(first, first + k, first + k + 1)
    void b
  }

  /** Balok sejajar sumbu setempat. `tanpa`: sisi yang tak digambar, dari huruf "s n b t a k" (selatan, utara, barat, timur, atas, bawah). */
  kotak(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number, cat: Cat, tanpa = "k", putar = false) {
    const A: V3 = [x0, y0, z0], B: V3 = [x1, y0, z0], C: V3 = [x1, y1, z0], D: V3 = [x0, y1, z0]
    const E: V3 = [x0, y0, z1], F: V3 = [x1, y0, z1], G: V3 = [x1, y1, z1], H: V3 = [x0, y1, z1]
    if (!tanpa.includes("s")) this.bidang([A, B, F, E], cat, putar)
    if (!tanpa.includes("t")) this.bidang([B, C, G, F], cat, putar)
    if (!tanpa.includes("n")) this.bidang([C, D, H, G], cat, putar)
    if (!tanpa.includes("b")) this.bidang([D, A, E, H], cat, putar)
    if (!tanpa.includes("a")) this.bidang([E, F, G, H], cat, putar)
    if (!tanpa.includes("k")) this.bidang([D, C, B, A], cat, putar)
  }

  /** Balok miring dari titik p ke q (garis tengah), selebar `l` mendatar dan setinggi `t`. */
  balok(p: V3, q: V3, l: number, t: number, cat: Cat, ujung = true, putar = true) {
    const dx = q[0] - p[0], dy = q[1] - p[1], dz = q[2] - p[2], d = Math.hypot(dx, dy, dz)
    if (d < 1e-6) return
    const h = Math.hypot(dx, dy)
    // a: sideways, b: the beam's own "up"
    const ax = h > 1e-6 ? -dy / h : 1, ay = h > 1e-6 ? dx / h : 0
    const bx = (ay * dz - 0 * dy) / d, by = (0 * dx - ax * dz) / d, bz = (ax * dy - ay * dx) / d
    const f = bz < 0 || (h <= 1e-6 && by < 0) ? -1 : 1
    const L = l / 2, T = (t / 2) * f
    const P = (o: V3, i: number, j: number): V3 => [o[0] + ax * L * i + bx * T * j, o[1] + ay * L * i + by * T * j, o[2] + bz * T * j]
    const flip = f < 0 ? -1 : 1
    const Q = (pts: Array<V3>) => this.bidang(flip < 0 ? pts.reverse() : pts, cat, putar)
    Q([P(p, -1, 1), P(p, 1, 1), P(q, 1, 1), P(q, -1, 1)])
    Q([P(p, 1, -1), P(p, -1, -1), P(q, -1, -1), P(q, 1, -1)])
    Q([P(p, 1, 1), P(p, 1, -1), P(q, 1, -1), P(q, 1, 1)])
    Q([P(p, -1, -1), P(p, -1, 1), P(q, -1, 1), P(q, -1, -1)])
    if (ujung) {
      Q([P(p, 1, 1), P(p, -1, 1), P(p, -1, -1), P(p, 1, -1)])
      Q([P(q, -1, 1), P(q, 1, 1), P(q, 1, -1), P(q, -1, -1)])
    }
  }

  /** Tabung atau kerucut tegak dengan sisi halus. */
  silinder(x: number, y: number, z0: number, z1: number, r0: number, r1: number, n: number, cat: Cat, tutup = true) {
    const m = (r0 - r1) / Math.max(1e-6, z1 - z0), k = 1 / Math.hypot(1, m)
    const first = this.titik
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a), u = (i / n) * Math.PI * 2 * Math.max(r0, r1)
      this.v(x + c * r0, y + s * r0, z0, c * k, s * k, m * k, u, z0, cat)
      this.v(x + c * r1, y + s * r1, z1, c * k, s * k, m * k, u, z1, cat)
    }
    for (let i = 0; i < n; i++) {
      const q = first + i * 2
      this.i3(q, q + 2, q + 3); this.i3(q, q + 3, q + 1)
    }
    if (tutup && r1 > 0.004) this.cakram(x, y, z1, r1, n, cat)
  }
  /** Cakram mendatar menghadap ke atas (atau ke bawah). */
  cakram(x: number, y: number, z: number, r: number, n: number, cat: Cat, bawah = false) {
    const nz = bawah ? -1 : 1, first = this.v(x, y, z, 0, 0, nz, x, y, cat)
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2
      this.v(x + Math.cos(a) * r, y + Math.sin(a) * r, z, 0, 0, nz, x + Math.cos(a) * r, y + Math.sin(a) * r, cat)
    }
    for (let i = 1; i <= n; i++) bawah ? this.i3(first, first + i + 1, first + i) : this.i3(first, first + i, first + i + 1)
  }
  /** Bidang mendatar bersegi banyak (berlawanan arah jarum jam), boleh berlubang satu. */
  poligon(p: ReadonlyArray<readonly [number, number]>, z: number, cat: Cat, bawah = false, lubang: ReadonlyArray<readonly [number, number]> | null = null) {
    const k = p.map(([x, y]) => new Vector2(x, y)), h = lubang ? [[...lubang].reverse().map(([x, y]) => new Vector2(x, y))] : []
    const nz = bawah ? -1 : 1, semua = [...k, ...h.flat()], first = this.titik
    for (const q of semua) this.v(q.x, q.y, z, 0, 0, nz, q.x, q.y, cat)
    for (const t of ShapeUtils.triangulateShape(k, h)) {
      const [a, b, c] = t as [number, number, number], A = semua[a]!, B = semua[b]!, C = semua[c]!
      const kiri = (B.x - A.x) * (C.y - A.y) - (B.y - A.y) * (C.x - A.x) > 0
      if (kiri !== bawah) this.i3(first + a, first + b, first + c)
      else this.i3(first + a, first + c, first + b)
    }
  }
  /** Cakram tegak menghadap −y (setempat). */
  dalam(x: number, y: number, z: number, r: number, n: number, cat: Cat, r0 = 0) {
    const first = this.titik
    for (let i = 0; i <= n; i++) {
      const a = (i / n) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a)
      this.v(x + c * r0, y, z + s * r0, 0, -1, 0, x + c * r0, z + s * r0, cat)
      this.v(x + c * r, y, z + s * r, 0, -1, 0, x + c * r, z + s * r, cat)
    }
    for (let i = 0; i < n; i++) { const q = first + i * 2; this.i3(q, q + 1, q + 3); if (r0 > 0) this.i3(q, q + 3, q + 2) }
  }
  /** Cincin datar antara jari-jari r0 dan r1. */
  cincin(x: number, y: number, z: number, r0: number, r1: number, n: number, cat: Cat, a0 = 0, a1 = Math.PI * 2, bawah = false) {
    const first = this.titik, nz = bawah ? -1 : 1
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i / n) * (a1 - a0), c = Math.cos(a), s = Math.sin(a)
      this.v(x + c * r0, y + s * r0, z, 0, 0, nz, a * r1, r0, cat)
      this.v(x + c * r1, y + s * r1, z, 0, 0, nz, a * r1, r1, cat)
    }
    for (let i = 0; i < n; i++) {
      const q = first + i * 2
      if (bawah) { this.i3(q, q + 3, q + 1); this.i3(q, q + 2, q + 3) } else { this.i3(q, q + 1, q + 3); this.i3(q, q + 3, q + 2) }
    }
  }
  /** Dinding lengkung tegak pada busur berjari-jari r (menghadap keluar, atau ke dalam). */
  busur(x: number, y: number, r: number, z0: number, z1: number, n: number, cat: Cat, a0 = 0, a1 = Math.PI * 2, dalam = false) {
    const first = this.titik, f = dalam ? -1 : 1
    for (let i = 0; i <= n; i++) {
      const a = a0 + (i / n) * (a1 - a0), c = Math.cos(a), s = Math.sin(a)
      this.v(x + c * r, y + s * r, z0, c * f, s * f, 0, a * r, z0, cat)
      this.v(x + c * r, y + s * r, z1, c * f, s * f, 0, a * r, z1, cat)
    }
    for (let i = 0; i < n; i++) {
      const q = first + i * 2
      if (dalam) { this.i3(q, q + 3, q + 2); this.i3(q, q + 1, q + 3) } else { this.i3(q, q + 2, q + 3); this.i3(q, q + 3, q + 1) }
    }
  }
  /** Permukaan halus dari kisi titik (baris × kolom), normalnya rata-rata sel sekitarnya. `uv` dalam meter, kali `pola`. */
  kisi(p: ReadonlyArray<ReadonlyArray<V3>>, cat: Cat | ((i: number, j: number) => Cat), balik = false, pola = 1) {
    const m = p.length, n = p[0]!.length, first = this.titik, f = balik ? -1 : 1
    let vv = 0
    for (let i = 0; i < m; i++) {
      if (i > 0) { const a = p[i]![0]!, b = p[i - 1]![0]!; vv += Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) }
      let uu = 0
      for (let j = 0; j < n; j++) {
        const q = p[i]![j]!
        if (j > 0) { const b = p[i]![j - 1]!; uu += Math.hypot(q[0] - b[0], q[1] - b[1], q[2] - b[2]) }
        const l = p[i]![Math.max(0, j - 1)]!, r = p[i]![Math.min(n - 1, j + 1)]!, d = p[Math.max(0, i - 1)]![j]!, t = p[Math.min(m - 1, i + 1)]![j]!
        const ax = r[0] - l[0], ay = r[1] - l[1], az = r[2] - l[2], bx = t[0] - d[0], by = t[1] - d[1], bz = t[2] - d[2]
        let nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx
        const k = (Math.hypot(nx, ny, nz) || 1) * f
        nx /= k; ny /= k; nz /= k
        this.v(q[0], q[1], q[2], nx, ny, nz, uu * pola, vv * pola, typeof cat === "function" ? cat(i, j) : cat)
      }
    }
    for (let i = 0; i + 1 < m; i++)
      for (let j = 0; j + 1 < n; j++) {
        const a = first + i * n + j, b = a + 1, c = a + n + 1, d = a + n
        if (balik) { this.i3(a, c, b); this.i3(a, d, c) } else { this.i3(a, b, c); this.i3(a, c, d) }
      }
  }
  /** Pipa mengikuti jalur titik. `alun` mengalikan jari-jari menurut titik dan sudutnya (banir, alur batang); warnanya boleh berbeda tiap titik. */
  pipa(p: ReadonlyArray<V3>, r: number | ((i: number) => number), n: number, cat: Cat | ((i: number) => Cat), tutup = true, alun?: (i: number, sudut: number) => number) {
    const first = this.titik
    let nx = 0, ny = 0, nz = 1, vv = 0
    for (let i = 0; i < p.length; i++) {
      const a = p[Math.max(0, i - 1)]!, b = p[Math.min(p.length - 1, i + 1)]!, q = p[i]!
      let dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2]
      const l = Math.hypot(dx, dy, dz) || 1
      dx /= l; dy /= l; dz /= l
      // carry the frame along the path
      if (i === 0) { if (Math.abs(dz) > 0.9) { nx = 1; ny = 0; nz = 0 } else { nx = 0; ny = 0; nz = 1 } }
      const t = nx * dx + ny * dy + nz * dz
      nx -= dx * t; ny -= dy * t; nz -= dz * t
      const k = Math.hypot(nx, ny, nz) || 1
      nx /= k; ny /= k; nz /= k
      const bx = dy * nz - dz * ny, by = dz * nx - dx * nz, bz = dx * ny - dy * nx
      const R = typeof r === "function" ? r(i) : r, warna = typeof cat === "function" ? cat(i) : cat
      if (i > 0) { const o = p[i - 1]!; vv += Math.hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]) }
      for (let j = 0; j <= n; j++) {
        const g = (j / n) * Math.PI * 2, c = Math.cos(g), s = Math.sin(g)
        const ex = nx * c + bx * s, ey = ny * c + by * s, ez = nz * c + bz * s
        const K = alun ? R * alun(i, g) : R
        this.v(q[0] + ex * K, q[1] + ey * K, q[2] + ez * K, ex, ey, ez, (j / n) * Math.PI * 2 * R, vv, warna)
      }
    }
    for (let i = 0; i + 1 < p.length; i++)
      for (let j = 0; j < n; j++) {
        const a = first + i * (n + 1) + j, b = a + 1, c = b + n + 1, d = a + n + 1
        this.i3(a, b, c); this.i3(a, c, d)
      }
    if (tutup) {
      for (const e of [0, p.length - 1]) {
        const o = first + e * (n + 1)
        for (let j = 1; j + 1 < n; j++) e === 0 ? this.i3(o, o + j + 1, o + j) : this.i3(o, o + j, o + j + 1)
      }
    }
  }

  /** Salin isi jaring lain (mis. satu mobil atau satu AC) ke bingkai setempat sekarang. */
  salin(m: Potongan, warna?: number) {
    this.ruang(m.titik, m.idx.length)
    const o = this.titik, { c, s } = this, k = m.skala ?? 1
    for (let i = 0; i < m.titik; i++) {
      // the piece is stored in three.js axes: x, up, -y
      const x = m.pos[i * 3]! * k, z = m.pos[i * 3 + 1]! * k, y = -m.pos[i * 3 + 2]! * k
      const j = o + i
      this.pos[j * 3] = this.cx + x * c - y * s
      this.pos[j * 3 + 1] = this.cz + z
      this.pos[j * 3 + 2] = -(this.cy + x * s + y * c)
      const nx = m.nrm[i * 4]!, ny = -m.nrm[i * 4 + 2]!
      this.nrm[j * 4] = Math.round(nx * c - ny * s)
      this.nrm[j * 4 + 1] = m.nrm[i * 4 + 1]!
      this.nrm[j * 4 + 2] = Math.round(-(nx * s + ny * c))
      this.uvs[j * 2] = m.uvs[i * 2]!
      this.uvs[j * 2 + 1] = m.uvs[i * 2 + 1]!
    }
    this.wrn.set(m.wrn, o * 4)
    this.bhn.set(m.bhn, o * 4)
    if (warna !== undefined)
      for (let i = 0; i < m.titik; i++)
        if (m.wrn[i * 4] === 255 && m.wrn[i * 4 + 1] === 0 && m.wrn[i * 4 + 2] === 255) {
          // magenta marks the part that takes the instance's own colour
          this.wrn[(o + i) * 4] = warna >> 16
          this.wrn[(o + i) * 4 + 1] = (warna >> 8) & 255
          this.wrn[(o + i) * 4 + 2] = warna & 255
        }
    for (let i = 0; i < m.idx.length; i++) this.idx[this.indeks + i] = m.idx[i]! + o
    this.titik += m.titik
    this.indeks += m.idx.length
  }
  /** Isi jaring ini sebagai potongan yang bisa disalin berkali-kali. */
  potongan(skala = 1): Potongan {
    const n = this.titik
    return {
      titik: n, pos: this.pos.slice(0, n * 3), nrm: this.nrm.slice(0, n * 4), uvs: this.uvs.slice(0, n * 2), wrn: this.wrn.slice(0, n * 4), bhn: this.bhn.slice(0, n * 4),
      idx: this.idx.slice(0, this.indeks), skala
    }
  }

  kosong() {
    return this.indeks === 0
  }
  jadi(): BufferGeometry {
    return bentuk(this.mentah())
  }
  /** Isi jaring ini sebagai larik-larik yang bisa dikirim antarpekerja. */
  mentah(): Mentah {
    const n = this.titik
    // the bounding sphere from the box: one pass over the points
    let x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity
    for (let i = 0; i < n; i++) {
      const x = this.pos[i * 3]!, y = this.pos[i * 3 + 1]!, z = this.pos[i * 3 + 2]!
      if (x < x0) x0 = x
      if (x > x1) x1 = x
      if (y < y0) y0 = y
      if (y > y1) y1 = y
      if (z < z0) z0 = z
      if (z > z1) z1 = z
    }
    return {
      pos: this.pos.slice(0, n * 3), nrm: this.nrm.slice(0, n * 4), uvs: this.uvs.slice(0, n * 2), wrn: this.wrn.slice(0, n * 4), bhn: this.bhn.slice(0, n * 4),
      idx: n < 65536 ? new Uint16Array(this.idx.subarray(0, this.indeks)) : this.idx.slice(0, this.indeks),
      bola: [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, Math.hypot(x1 - x0, y1 - y0, z1 - z0) / 2]
    }
  }
}

/** Larik-larik sebuah jaring, dan bola yang memuatnya (pusat x, y, z dunia, jari-jari). */
export interface Mentah {
  readonly pos: Float32Array
  readonly nrm: Int8Array
  readonly uvs: Float32Array
  readonly wrn: Uint8Array
  readonly bhn: Uint8Array
  readonly idx: Uint16Array | Uint32Array
  readonly bola: readonly [number, number, number, number]
}
export function bentuk(m: Mentah): BufferGeometry {
  const g = new BufferGeometry()
  g.setAttribute("position", new BufferAttribute(m.pos, 3))
  g.setAttribute("normal", new BufferAttribute(m.nrm, 4, true))
  g.setAttribute("uv", new BufferAttribute(m.uvs, 2))
  g.setAttribute("warna", new BufferAttribute(m.wrn, 4, true))
  g.setAttribute("bahan", new BufferAttribute(m.bhn, 4, false))
  g.setIndex(new BufferAttribute(m.idx, 1))
  g.boundingSphere = new Sphere(new Vector3(m.bola[0], m.bola[1], m.bola[2]), m.bola[3])
  return g
}

export interface Potongan {
  readonly titik: number
  readonly pos: Float32Array
  readonly nrm: Int8Array
  readonly uvs: Float32Array
  readonly wrn: Uint8Array
  readonly bhn: Uint8Array
  readonly idx: Uint32Array
  readonly skala?: number
}
