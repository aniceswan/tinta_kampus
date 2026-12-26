/**
 * Permukaan tanah kampus dari public/nyata/tapak.bin (alat-itb/tapak.py): tiap daerah punya bahan dan tinggi sendiri,
 * menempel pada medan. Kerb memisahkan aspal dari yang lebih tinggi; tepi beton memisahkan rumput dari paving.
 */
import { DataTexture, LinearFilter, Vector3 } from "three"
import type { Xy } from "../types.ts"
import { Jaring, type Cat } from "./jaring.ts"
import { B, HIJAU } from "./lapis.ts"
import { KISI, type Medan } from "./medan.ts"

export type LapisTanah =
  | "lubang" | "air" | "lapangan" | "trek" | "andesit" | "granit" | "aspal" | "paving" | "conblock" | "trotoar" | "beton" | "rumput" | "tanah" | "serasah" | "kota"

interface Kepala {
  readonly lapis: ReadonlyArray<readonly [LapisTanah, number, number]>
  readonly titik: number
  readonly indeks: number
  readonly kerb: ReadonlyArray<ReadonlyArray<Xy>>
  readonly kerbKota: ReadonlyArray<ReadonlyArray<Xy>>
  readonly tepiRumput: ReadonlyArray<ReadonlyArray<Xy>>
}

/** Bahan dan tinggi (m di atas aspal) tiap lapis tanah. */
const rupa: Record<LapisTanah, { readonly cat: Cat; readonly t: number }> = {
  lubang: { cat: { b: B.beton, w: 0x777777 }, t: 0 },
  air: { cat: { b: B.beton, w: 0x777777 }, t: 0 },
  lapangan: { cat: { b: B.lintasan, w: 0x6b5a50, k: 0.35 }, t: 0.03 },
  trek: { cat: { b: B.lintasan, w: 0xa8482f, k: 0.3 }, t: 0.03 },
  andesit: { cat: { b: B.andesit, w: 0x6d6b67, k: 0.35, r: 0.85 }, t: 0.1 },
  granit: { cat: { b: B.aspal, w: 0x7d7b78, k: 0.35, r: 0.8 }, t: 0.1 },
  aspal: { cat: { b: B.aspal, w: 0x5b5650, k: 0.3 }, t: 0 },
  paving: { cat: { b: B.paving, w: 0x6f6258, k: 0.4 }, t: 0.11 },
  conblock: { cat: { b: B.conblock, w: 0x8b847a, k: 0.35 }, t: 0.12 },
  trotoar: { cat: { b: B.trotoar, w: 0x8d8478, k: 0.45 }, t: 0.15 },
  beton: { cat: { b: B.beton, w: 0x9a958b, k: 0.45 }, t: 0.11 },
  rumput: { cat: { b: B.rumput, w: HIJAU }, t: 0.1 },
  tanah: { cat: { b: B.tanah, w: 0x75604a, k: 0.3 }, t: 0.05 },
  serasah: { cat: { b: B.serasah, w: 0x5f4d35 }, t: 0.06 },
  kota: { cat: { b: B.beton, w: 0x817a6e, k: 0.6 }, t: 0 }
}

/** Tempat andesit dan aspal bertemu rata tanpa kerb: penyeberangan Boulevard, ujung pelataran. x0, y0, x1, y1. */
/** Kerb beton yang tidak dicat hitam-putih: SITH, halaman SBM, Teknik Industri, GKU Barat, Jalan E, sekitar CADL. */
const TANPA_CAT: ReadonlyArray<readonly [number, number, number, number]> = [[-140, 143, -60, 158], [-215, 344, -150, 366], [-236, 270, -150, 300], [-205, 60, -145, 122], [-140, 262, -61, 304], [-172, 141, -140, 300], [-116, 22.6, -16, 52], [22, 22.6, 117.6, 52],
  // the side roads of the southern gardens, but not the outer curve in the west, which is painted; the car park
  [-80, -73, -70, 12], [-73.3, -83.6, -14, -73], [-58, -90, -14, -85.5], [-76, -107, -39, -88.8], [60, -84.5, 78, 13], [14, -84.5, 60, -77], [-187, -120, -80, 17.6],
  // before the Aula Timur, and the lane up to the covered walk of the Aula Barat
  [24, -158.8, 46.8, -141], [-24.6, -156, -19.6, -143]]
const RATA: ReadonlyArray<readonly [number, number, number, number]> = [
  // the verge along the planter walls of Teknik Kimia runs straight into the asphalt
  [-129, 268, -73.4, 274.6],
  // the floor under the gate's pergolas is flush with the lanes
  [-21, -147.6, 18, -123],
  // before the Aula Barat the turf meets the asphalt without a kerb, and so does the floor of its covered walk
  [-39.8, -153.1, -28.4, -142.9], [-31, -143.6, -23.4, -142.9],
  // no kerbs along the lane before the film society's hall: a painted line, then the porch, the beds and the ramp
  [14, -88, 62.6, -76.6],
  // the asphalt of Jalan III runs up to the plinths of Fisika
  [-186, 2.6, -137.4, 14],
  [-9.2, -94.8, 10.1, -72.2], [-5, 13, 3, 25], [-13, 137.6, 6.2, 147.6], [-11, 268, 5.5, 282], [-19, 279, 13, 281], [-12, 362, 6, 368], [-19, 11, 12, 17]
]

const UBIN = 50 // cells per chunk (150 m)
export interface PotongTanah {
  readonly jaring: Jaring
  readonly x: number
  readonly y: number
}

export class Tanah {
  private readonly kepala: Kepala
  private readonly xy: Int16Array
  private readonly idx: Uint32Array
  private readonly sel: Uint8Array
  /** Segitiga tepi per sel. */
  private readonly per: Map<number, Array<number>> = new Map()
  private readonly nama: ReadonlyArray<LapisTanah>
  readonly medan: Medan
  /** Lantai buatan tangan (tangga, lubang, jembatan): tinggi di titik ini, atau null bila di luarnya. */
  readonly timpa: Array<(x: number, y: number, dari?: number) => number | null> = []

  constructor(data: ArrayBuffer, medan: Medan) {
    this.medan = medan
    const n = new Uint32Array(data, 0, 1)[0]!
    this.kepala = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, n))) as Kepala
    let o = 4 + n
    this.xy = new Int16Array(data, o, this.kepala.titik * 2); o += this.kepala.titik * 4
    this.idx = new Uint32Array(data.slice(o, o + this.kepala.indeks * 4)); o += this.kepala.indeks * 4
    this.sel = new Uint8Array(data, o, (KISI.nx - 1) * (KISI.ny - 1))
    this.nama = this.kepala.lapis.map(([l]) => l)
    this.kepala.lapis.forEach(([, m0, m]) => {
      for (let q = m0; q < m0 + m; q += 3) {
        const c = this.tengah(q), k = this.kunci(c[0], c[1])
        const l = this.per.get(k)
        if (l) l.push(q)
        else this.per.set(k, [q])
      }
    })
  }
  private px(i: number) { return this.xy[i * 2]! / 50 }
  private py(i: number) { return this.xy[i * 2 + 1]! / 50 + 120 }
  private tengah(q: number): Xy {
    const a = this.idx[q]!, b = this.idx[q + 1]!, c = this.idx[q + 2]!
    return [(this.px(a) + this.px(b) + this.px(c)) / 3, (this.py(a) + this.py(b) + this.py(c)) / 3]
  }
  private kunci(x: number, y: number) {
    return Math.floor((y - KISI.y0) / KISI.s) * (KISI.nx - 1) + Math.floor((x - KISI.x0) / KISI.s)
  }

  /** Lapis tanah di titik peta. */
  lapisDi(x: number, y: number): LapisTanah {
    if (x <= KISI.x0 || x >= KISI.x1 || y <= KISI.y0 || y >= KISI.y1) return "kota"
    const k = this.kunci(x, y), j = this.sel[k]!
    if (j !== 255) return this.nama[j]!
    for (const q of this.per.get(k) ?? []) {
      const a = this.idx[q]!, b = this.idx[q + 1]!, c = this.idx[q + 2]!
      const ax = this.px(a), ay = this.py(a), bx = this.px(b), by = this.py(b), cx = this.px(c), cy = this.py(c)
      if ((bx - ax) * (y - ay) - (by - ay) * (x - ax) >= -1e-6 && (cx - bx) * (y - by) - (cy - by) * (x - bx) >= -1e-6 && (ax - cx) * (y - cy) - (ay - cy) * (x - cx) >= -1e-6)
        return this.nama[this.kepala.lapis.findIndex(([, m0, m]) => q >= m0 && q < m0 + m)]!
    }
    return "lubang"
  }
  /** Tinggi di atas aspal lapis ini di titik peta (melandai di tempat yang rata). */
  naik(l: LapisTanah, x: number, y: number): number {
    const t = rupa[l].t
    if (l !== "andesit" && l !== "granit" && l !== "paving" && l !== "beton") return t
    let k = 1
    for (const [x0, y0, x1, y1] of RATA) {
      const d = Math.max(x0 - x, x - x1, y0 - y, y - y1)
      k = Math.min(k, d <= 0 ? 0.12 : Math.min(1, 0.12 + d / 2.5))
    }
    return t * k
  }
  /** Tinggi permukaan yang diinjak (m dari DATUM); `dari`: tinggi kaki sekarang, bila lantainya bertumpuk. */
  tinggi(x: number, y: number, dari?: number): number {
    for (const f of this.timpa) { const z = f(x, y, dari); if (z !== null) return z }
    return this.medan.tinggi(x, y) + this.naik(this.lapisDi(x, y), x, y)
  }

  /** Warna pantul tanah kampus, satu texel tiap 4 m, sudah dilembutkan; yang disimpan akar terangnya. */
  petaWarna(dek: (x: number, y: number) => number | null = () => null): DataTexture {
    const S = 4, w = Math.round((KISI.x1 - KISI.x0) / S), h = Math.round((KISI.y1 - KISI.y0) / S), linier = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
    const warna = new Map<LapisTanah, readonly [number, number, number]>((Object.keys(rupa) as Array<LapisTanah>).map((l) => { const c = rupa[l].cat.w; return [l, [linier((c >> 16) / 255), linier(((c >> 8) & 255) / 255), linier((c & 255) / 255)]] }))
    warna.set("rumput", [0.052, 0.08, 0.014]); warna.set("serasah", [0.09, 0.075, 0.042]); warna.set("kota", [0.15, 0.145, 0.115])
    let d = new Float32Array(w * h * 3)
    // rows from the north edge down, as the shader reads them
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const x = KISI.x0 + (i + 0.5) * S, y = KISI.y1 - (j + 0.5) * S, w0 = dek(x, y), c = w0 === null ? warna.get(this.lapisDi(x, y))! : [linier((w0 >> 16) / 255), linier(((w0 >> 8) & 255) / 255), linier((w0 & 255) / 255)]; for (let k = 0; k < 3; k++) d[(j * w + i) * 3 + k] = c[k]! }
    for (let ulang = 0; ulang < 2; ulang++) {
      const e = new Float32Array(d.length)
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) for (let k = 0; k < 3; k++) { let n = 0, v = 0; for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) { const x = i + p, y = j + q; if (x >= 0 && y >= 0 && x < w && y < h) { n++; v += d[(y * w + x) * 3 + k]! } } e[(j * w + i) * 3 + k] = v / n }
      d = e
    }
    const b = new Uint8Array(w * h * 4)
    for (let i = 0; i < w * h; i++) { for (let k = 0; k < 3; k++) b[i * 4 + k] = Math.round(Math.sqrt(d[i * 3 + k]!) * 255); b[i * 4 + 3] = 255 }
    const t = new DataTexture(b, w, h); t.minFilter = t.magFilter = LinearFilter; t.needsUpdate = true
    return t
  }

  /** Bidang tanah, dipotong per 150 m. `warna` boleh mengganti cat menurut lapis dan letaknya. */
  jaring(warna: (l: LapisTanah, x: number, y: number) => Cat | null): Array<PotongTanah> {
    const bagian = new Map<number, Jaring>(), nx = KISI.nx - 1, ny = KISI.ny - 1
    const ambil = (x: number, y: number) => {
      const i = Math.min(Math.floor((x - KISI.x0) / (UBIN * KISI.s)), Math.floor((nx - 1) / UBIN)), j = Math.min(Math.floor((y - KISI.y0) / (UBIN * KISI.s)), Math.floor((ny - 1) / UBIN))
      const k = j * 64 + i
      let g = bagian.get(k)
      if (!g) bagian.set(k, (g = new Jaring()))
      return g
    }
    const titik = new Map<Jaring, Map<string, number>>()
    const n = new Vector3()
    const v = (g: Jaring, l: LapisTanah, cat: Cat, x: number, y: number) => {
      let m = titik.get(g)
      if (!m) titik.set(g, (m = new Map()))
      const k = `${l}|${cat.w}|${Math.round(x * 50)}|${Math.round(y * 50)}`
      const ada = m.get(k)
      if (ada !== undefined) return ada
      this.medan.normal(x, y, n)
      const i = g.v(x, y, this.medan.tinggi(x, y) + this.naik(l, x, y), n.x, -n.z, n.y, x, y, cat)
      m.set(k, i)
      return i
    }
    const catDi = (l: LapisTanah, x: number, y: number) => warna(l, x, y) ?? rupa[l].cat
    for (let j = 0; j < ny; j++)
      for (let i = 0; i < nx; i++) {
        const s = this.sel[j * nx + i]!
        if (s === 255) continue
        const l = this.nama[s]!, x = KISI.x0 + i * KISI.s, y = KISI.y0 + j * KISI.s, g = ambil(x + 1.5, y + 1.5), cat = catDi(l, x + 1.5, y + 1.5)
        const a = v(g, l, cat, x, y), b = v(g, l, cat, x + 3, y), c = v(g, l, cat, x + 3, y + 3), d = v(g, l, cat, x, y + 3)
        g.i3(a, b, c); g.i3(a, c, d)
      }
    for (const [l, m0, m] of this.kepala.lapis)
      for (let q = m0; q < m0 + m; q += 3) {
        const c = this.tengah(q), g = ambil(c[0], c[1]), cat = catDi(l, c[0], c[1])
        const p = [0, 1, 2].map((k) => v(g, l, cat, this.px(this.idx[q + k]!), this.py(this.idx[q + k]!)))
        g.i3(p[0]!, p[1]!, p[2]!)
      }
    return [...bagian].map(([k, jaring]) => ({ jaring, x: KISI.x0 + ((k % 64) + 0.5) * UBIN * KISI.s, y: KISI.y0 + (Math.floor(k / 64) + 0.5) * UBIN * KISI.s }))
  }

  /** Kerb di tepi jalan dan tepi beton rumput, ditulis ke jaring menurut letaknya. */
  kerb(ambil: (x: number, y: number) => Jaring) {
    const abu: Cat = { b: B.beton, w: 0xa39d91, k: 0.6 }, polos: Cat = { b: B.beton, w: 0xa8a295, k: 0.75 }
    // the paint wears off unevenly: every block has faded in its own way
    const PUTIH = [0xd2cec3, 0xc6c1b4, 0xd8d4ca, 0xb9b3a6, 0xcdc8bc].map((w, i): Cat => ({ b: B.beton, w, k: 0.55 + (i % 3) * 0.12 })), HITAM = [0x353432, 0x434140, 0x4f4c48, 0x3b3a38, 0x5a5650].map((w, i): Cat => ({ b: B.beton, w, k: 0.35 + (i % 3) * 0.15 }))
    const cat2 = (i: number, x: number, y: number): Cat => TANPA_CAT.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1) ? polos : (i % 2 ? PUTIH : HITAM)[Math.abs(Math.floor(Math.sin(i * 12.9 + Math.floor(x / 40) * 7.3) * 43758)) % 5]!
    const rataDi = (x: number, y: number) => RATA.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1)
    const jalur = (garis: ReadonlyArray<Xy>, blok: number, cat: (i: number, x: number, y: number) => Cat, lebar: number, atas: number, dasar: number, pilih: (l: LapisTanah) => boolean, terus = false) => {
      let sisa = 0, n = 0
      for (let s = 0; s + 1 < garis.length; s++) {
        const a = garis[s]!, b = garis[s + 1]!, L = Math.hypot(b[0] - a[0], b[1] - a[1])
        if (L < 0.02) continue
        const tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L
        // the raised side: where the ground beside the line is not the low surface
        const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, f = pilih(this.lapisDi(mx - ty * 0.25, my + tx * 0.25)) ? 1 : -1
        const nx = -ty * f, ny = tx * f
        let t = 0
        while (t < L - 1e-3) {
          const d = Math.min(blok - sisa, L - t), t1 = t + d
          const x0 = a[0] + tx * t, y0 = a[1] + ty * t, x1 = a[0] + tx * t1, y1 = a[1] + ty * t1
          if (terus || !rataDi((x0 + x1) / 2, (y0 + y1) / 2)) {
            const g = ambil(x0, y0), c = cat(n, x0, y0), h0 = this.medan.tinggi(x0, y0), h1 = this.medan.tinggi(x1, y1)
            g.di(0, 0)
            const P = (x: number, y: number, o: number, z: number): [number, number, number] => [x + nx * o, y + ny * o, z]
            const A = P(x0, y0, 0, h0 + dasar), Bq = P(x1, y1, 0, h1 + dasar), C = P(x1, y1, 0.015, h1 + atas), D = P(x0, y0, 0.015, h0 + atas), E = P(x1, y1, lebar, h1 + atas), F = P(x0, y0, lebar, h0 + atas)
            // seen from the low side
            if (f > 0) { g.bidang([A, Bq, C, D], c, true); g.bidang([D, C, E, F], c, true) } else { g.bidang([Bq, A, D, C], c, true); g.bidang([C, D, F, E], c, true) }
          }
          sisa += d; t = t1
          if (sisa > blok - 1e-3) { sisa = 0; n++ }
        }
      }
    }
    // courts and the block-paved car park lie level with the asphalt
    const bukanAspal = (l: LapisTanah) => l !== "aspal" && l !== "lubang" && l !== "lapangan"
    for (const k of this.kepala.kerb) jalur(k, 0.5, cat2, 0.16, 0.135, -0.06, bukanAspal)
    for (const k of this.kepala.kerbKota) jalur(k, 1, () => abu, 0.18, 0.165, -0.06, bukanAspal)
    for (const k of this.kepala.tepiRumput) jalur(k, 1.2, () => abu, 0.09, 0.128, -0.04, (l) => l === "rumput", true)
  }
}
