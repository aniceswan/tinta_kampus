/**
 * Lahan: tempat menaruh benda-benda di halaman kampus. Selain perkakas `Tukang`, ada lapis marka (cat dan hamparan tipis
 * yang mengikuti muka tanah), air, dan daftar lampu untuk malam hari.
 */
import type { Mobil } from "./mobil.ts"
import type { Xy } from "../../types.ts"
import { Tukang } from "../gedung/tukang.ts"
import { Jaring, type Cat } from "../jaring.ts"
import { B } from "../lapis.ts"
import { KISI } from "../medan.ts"
import type { LapisTanah, Tanah } from "../tanah.ts"
import { Vector3 } from "three"

/** Sumber cahaya malam: x, y, tinggi dari tanah, jari-jari jangkauan, kuat, warna. */
export interface Lampu {
  readonly x: number
  readonly y: number
  readonly t: number
  readonly r: number
  readonly kuat: number
  readonly w: number
}

export const catPutih: Cat = { b: B.polos, w: 0xe2e0d8, k: 0.55, r: 0.9 }
export const catKuning: Cat = { b: B.polos, w: 0xd9a83a, k: 0.5, r: 0.9 }

/** Satu mobil di tempatnya: bentuk, warna, letak (z mutlak) dan arah hadapnya. */
export interface Terparkir { readonly m: Mobil; readonly w: number; readonly x: number; readonly y: number; readonly z: number; readonly h: number }

export class Lahan {
  /** Bangunan kecil dan perabot; alasnya 0 (tinggi mutlak dari DATUM). */
  readonly t = new Tukang(0)
  readonly marka = new Jaring()
  /** Muka tanah buatan (tanggul rumput, gundukan): berbahan sama dengan tanah kampus. */
  readonly muka = new Jaring()
  readonly air = new Jaring()
  readonly lampu: Array<Lampu> = []
  /** Mobil yang diam di kawasan ini; mesin yang memilih bentuk jauh atau dekatnya. */
  readonly mobil: Array<Terparkir> = []
  readonly tanah: Tanah
  private readonly n = new Vector3()

  constructor(tanah: Tanah) {
    this.tanah = tanah
  }

  /** Kisi terputar untuk satu kawasan (pusat dan sudutnya); null: utara peta. */
  private kisi: { readonly x: number; readonly y: number; readonly g: number; readonly c: number; readonly s: number } | null = null
  /** Kerjakan `isi` pada kisi yang diputar `g` radian mengelilingi (x, y): semua letak di dalamnya memakai kisi itu. */
  terputar(x: number, y: number, g: number, isi: () => void) {
    this.kisi = { x, y, g, c: Math.cos(g), s: Math.sin(g) }
    isi()
    this.kisi = null
  }
  /** Letak pada kisi kawasan → letak di peta. */
  petakan([x, y]: Xy): Xy {
    const k = this.kisi
    return k ? [k.x + (x - k.x) * k.c - (y - k.y) * k.s, k.y + (x - k.x) * k.s + (y - k.y) * k.c] : [x, y]
  }
  /** Tinggi permukaan yang diinjak. */
  z(x: number, y: number) {
    return this.tanah.tinggi(...this.petakan([x, y]))
  }
  /** Tinggi medan tanpa tebal lapisnya. */
  medan(x: number, y: number) {
    return this.tanah.medan.tinggi(...this.petakan([x, y]))
  }
  /** Bingkai setempat di titik peta, alasnya muka tanah (atau `z` mutlak). */
  di(x: number, y: number, arah = 0, z = this.z(x, y)): Tukang {
    const [u, v] = this.petakan([x, y])
    return this.t.di(u, v, arah + (this.kisi?.g ?? 0), z)
  }

  /**
   * Hamparan tipis bersegi banyak cembung yang menempel pada tanah (dipotong mengikuti kisi tanah). `arah` memutar pola
   * bahannya, `uv` menghitungnya sendiri dari letak di peta (m); `lapis` menentukan tinggi dasarnya, bawaannya lapis di pusat bidang.
   */
  hampar(asal: ReadonlyArray<Xy>, cat: Cat | ((x: number, y: number) => Cat), o: { dz?: number; arah?: number; lapis?: LapisTanah; ke?: Jaring; uv?: (x: number, y: number) => Xy } = {}) {
    const p = this.kisi ? asal.map((q) => this.petakan(q)) : asal, putar = (o.arah ?? 0) + (this.kisi?.g ?? 0)
    let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity, cx = 0, cy = 0
    for (const [x, y] of p) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y); cx += x / p.length; cy += y / p.length }
    const l = o.lapis ?? this.tanah.lapisDi(cx, cy), s = KISI.s, dz = o.dz ?? 0.006, c = Math.cos(putar), d = Math.sin(putar), j = o.ke ?? this.marka
    j.di(0, 0)
    const taruh = (q: ReadonlyArray<Xy>) => {
      if (q.length < 3) return
      const k = q.map(([x, y]) => {
        this.tanah.medan.normal(x, y, this.n)
        const [u, w] = o.uv ? o.uv(x, y) : [x * c + y * d, y * c - x * d]
        return j.v(x, y, this.tanah.medan.tinggi(x, y) + this.tanah.naik(l, x, y) + dz, this.n.x, -this.n.z, this.n.y, u, w, typeof cat === "function" ? cat(x, y) : cat)
      })
      for (let i = 1; i + 1 < k.length; i++) j.i3(k[0]!, k[i]!, k[i + 1]!)
    }
    for (let b = Math.floor((y0 - KISI.y0) / s); b * s + KISI.y0 < y1; b++)
      for (let a = Math.floor((x0 - KISI.x0) / s); a * s + KISI.x0 < x1; a++) {
        const X = KISI.x0 + a * s, Y = KISI.y0 + b * s
        // the ground's own two triangles in this cell
        let q = potong(potong(potong(potong(p, 1, 0, X), -1, 0, -X - s), 0, 1, Y), 0, -1, -Y - s)
        if (q.length < 3) continue
        const k = X - Y
        taruh(potong(q, 1, -1, k)); taruh(potong(q, -1, 1, -k))
      }
  }
  /** Rona rumput yang memudar ke tepinya: bercak lonjong dari `w1` di tengah ke `w0`, warna rumput di sekelilingnya. */
  rona(x: number, y: number, rx: number, ry: number, w0: number, w1: number, o: { readonly dz?: number; readonly kuat?: number; readonly pola?: number } = {}) {
    const N = 20, R = [0, 0.28, 0.52, 0.74, 1], f = o.pola ?? 1, k = o.kuat ?? 1, campur = (t: number) => [16, 8, 0].reduce((s, b) => s | (Math.round(((w0 >> b) & 255) * (1 - t) + ((w1 >> b) & 255) * t) << b), 0)
    const tepi = (g: number) => 0.84 + 0.1 * Math.sin(g * 2 + f) + 0.06 * Math.sin(g * 5 + f * 3), P = (r: number, i: number): Xy => { const g = (i / N) * Math.PI * 2, e = r * tepi(g); return [x + Math.cos(g) * rx * e, y + Math.sin(g) * ry * e] }
    const cat = (X: number, Y: number): Cat => { const u = (X - x) / rx, v = (Y - y) / ry, r = Math.min(1, Math.hypot(u, v) / tepi(Math.atan2(v, u))), t = Math.max(0, Math.min(1, (1 - r) * 1.7 * (0.86 + 0.14 * Math.sin(X * 1.9 + f) * Math.sin(Y * 1.6 + f * 2)))); return { b: B.rumput, w: campur(k * t * t * (3 - 2 * t)) } }
    for (let q = 0; q + 1 < R.length; q++) for (let i = 0; i < N; i++) this.hampar(q === 0 ? [[x, y], P(R[1]!, i), P(R[1]!, i + 1)] : [P(R[q]!, i), P(R[q + 1]!, i), P(R[q + 1]!, i + 1), P(R[q]!, i + 1)], cat, { lapis: "rumput", dz: o.dz ?? 0.012, ke: this.muka })
  }
  persegi(x0: number, y0: number, x1: number, y1: number, cat: Cat, o: Parameters<Lahan["hampar"]>[2] = {}) {
    this.hampar([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], cat, o)
  }
  /** Garis cat selebar `l`; `putus`: panjang garis dan jedanya. */
  garis(p: ReadonlyArray<Xy>, l: number, cat: Cat, putus: readonly [number, number] | null = null, o: Parameters<Lahan["hampar"]>[2] = {}) {
    let sisa = 0
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i]!, b = p[i + 1]!, L = Math.hypot(b[0] - a[0], b[1] - a[1])
      if (L < 1e-3) continue
      const tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L, nx = (-ty * l) / 2, ny = (tx * l) / 2
      const ruas = (s: number, e: number) => {
        const A: Xy = [a[0] + tx * s, a[1] + ty * s], C: Xy = [a[0] + tx * e, a[1] + ty * e]
        this.hampar([[A[0] - nx, A[1] - ny], [C[0] - nx, C[1] - ny], [C[0] + nx, C[1] + ny], [A[0] + nx, A[1] + ny]], cat, { arah: Math.atan2(ty, tx), ...o })
      }
      if (!putus) { ruas(i === 0 ? 0 : -l / 2, L); continue }
      const [g, k] = putus, P = g + k
      for (let s = -sisa; s < L; s += P) if (s + g > 0) ruas(Math.max(0, s), Math.min(L, s + g))
      sisa = (sisa + L) % P
    }
  }
  /** Busur cat selebar `l`. */
  busur(x: number, y: number, r: number, l: number, cat: Cat, a0 = 0, a1 = Math.PI * 2, o: Parameters<Lahan["hampar"]>[2] = {}) {
    const n = Math.max(4, Math.ceil(Math.abs(a1 - a0) * Math.max(6, r / 0.7)))
    for (let i = 0; i < n; i++) {
      const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n
      this.hampar([[x + Math.cos(p) * (r - l / 2), y + Math.sin(p) * (r - l / 2)], [x + Math.cos(p) * (r + l / 2), y + Math.sin(p) * (r + l / 2)], [x + Math.cos(q) * (r + l / 2), y + Math.sin(q) * (r + l / 2)], [x + Math.cos(q) * (r - l / 2), y + Math.sin(q) * (r - l / 2)]], cat, o)
    }
  }
  terang(x: number, y: number, t: number, r: number, kuat: number, w = 0xffd9a0) {
    const [u, v] = this.petakan([x, y])
    this.lampu.push({ x: u, y: v, t, r, kuat, w })
  }
}

/** Potong segi banyak cembung dengan setengah bidang a·x + b·y ≥ c. */
export function potong(p: ReadonlyArray<Xy>, a: number, b: number, c: number): Array<Xy> {
  const out: Array<Xy> = []
  for (let i = 0; i < p.length; i++) {
    const q = p[i]!, r = p[(i + 1) % p.length]!, d = a * q[0] + b * q[1] - c, e = a * r[0] + b * r[1] - c
    if (d >= -1e-9) out.push(q)
    if ((d > 1e-9 && e < -1e-9) || (d < -1e-9 && e > 1e-9)) { const t = d / (d - e); out.push([q[0] + (r[0] - q[0]) * t, q[1] + (r[1] - q[1]) * t]) }
  }
  return out
}
