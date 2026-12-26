/**
 * Cermin: perkakas untuk bangunan yang setangkup terhadap poros kampus (Campus Center kembar dan alun-alun di antaranya).
 * Semua titik ditulis untuk sisi timur: U jarak dari poros, v ke utara, h tinggi. Sisi baratnya didapat dengan membalik U,
 * sambil menjaga tiap muka tetap menghadap ke luar.
 */
import type { Xy } from "../../types.ts"
import type { Cat, Jaring, V3 } from "../jaring.ts"
import type { Lubang, Tukang } from "./tukang.ts"

export class Cermin {
  readonly t: Tukang
  /** 1 di timur, −1 di barat. */
  readonly s: 1 | -1
  constructor(t: Tukang, s: 1 | -1) {
    this.t = t
    this.s = s
  }

  p(U: number, v: number): Xy { return [this.s * U, v] }
  p3(U: number, v: number, h: number): V3 { return [this.s * U, v, h] }
  /** Cincin titik; urutannya tetap berlawanan arah jarum jam di kedua sisi. */
  ring(r: ReadonlyArray<Xy>): Array<Xy> { const q = r.map(([U, v]): Xy => [this.s * U, v]); return this.s > 0 ? q : q.reverse() }
  bidang(j: Jaring, p: ReadonlyArray<V3>, cat: Cat, putar = false) {
    const q = p.map(([U, v, h]): V3 => [this.s * U, v, h])
    j.bidang(this.s > 0 ? q : q.reverse(), cat, putar)
  }
  /** Balok sejajar bingkai. `tanpa` memakai huruf sisi timur: b menghadap poros, t menjauhinya. */
  kotak(j: Jaring, U0: number, v0: number, z0: number, U1: number, v1: number, z1: number, cat: Cat, tanpa = "k", putar = false) {
    if (this.s > 0) j.kotak(U0, v0, z0, U1, v1, z1, cat, tanpa, putar)
    else j.kotak(-U1, v0, z0, -U0, v1, z1, cat, tanpa.replace(/[bt]/g, (c) => (c === "b" ? "t" : "b")), putar)
  }
  balok(j: Jaring, p: V3, q: V3, l: number, t: number, cat: Cat, ujung = true, putar = true) { j.balok(this.p3(...p), this.p3(...q), l, t, cat, ujung, putar) }
  poligon(j: Jaring, r: ReadonlyArray<Xy>, z: number, cat: Cat, bawah = false, lubang: ReadonlyArray<Xy> | null = null) { j.poligon(this.ring(r), z, cat, bawah, lubang ? this.ring(lubang) : null) }
  /** Sudut busur dari sumbu u, dicerminkan: [a0, a1] tetap menaik. */
  sudut(a0: number, a1: number): [number, number] { return this.s > 0 ? [a0, a1] : [Math.PI - a1, Math.PI - a0] }

  /**
   * Bingkai dinding dari a ke b, luarnya di kanan arah itu (seperti di sisi timur). `x` mengubah jarak dari a menjadi x
   * setempat, yang selalu berjalan ke kanan dilihat dari luar.
   */
  sisi(a: Xy, b: Xy, isi: (L: number, x: (d: number) => number) => void, z = 0) {
    const [m, n] = this.s > 0 ? [this.p(...a), this.p(...b)] : [this.p(...b), this.p(...a)], L = Math.hypot(n[0] - m[0], n[1] - m[1])
    this.t.dalam(m[0], m[1], Math.atan2(n[1] - m[1], n[0] - m[0]), z, () => isi(L, (d) => (this.s > 0 ? d : L - d)))
  }
  /** Lubang-lubang yang letaknya dihitung dari titik a, dibalik untuk sisi barat. */
  lubang(l: ReadonlyArray<Lubang>, L: number): ReadonlyArray<Lubang> { return this.s > 0 ? l : l.map((q) => ({ ...q, a: L - q.b, b: L - q.a })) }
  dinding(a: Xy, b: Xy, z0: number, z1: number, cat: Cat, lubang: ReadonlyArray<Lubang> = []) {
    this.sisi(a, b, (L) => this.t.dinding(0, L, z0, z1, cat, this.lubang(lubang, L)))
  }
  /** Terali pipa mengikuti garis p: pipa-pipa mendatar setinggi `t` dari kakinya, tiang tiap `jarak` dan di tiap belokan. */
  terali(p: ReadonlyArray<V3>, cat: Cat, t: ReadonlyArray<number> = PIPA, jarak = 2, j: Jaring = this.t.kulit) {
    const naik = ([U, v, h]: V3, z: number): V3 => this.p3(U, v, h + z), atas = t[0]!
    for (let i = 0; i + 1 < p.length; i++) {
      const a = p[i]!, b = p[i + 1]!, L = Math.hypot(b[0] - a[0], b[1] - a[1]), n = Math.max(1, Math.round(L / jarak))
      for (let k = i === 0 ? 0 : 1; k <= n; k++) {
        const f = k / n, q: V3 = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]
        j.balok(naik(q, -0.02), naik(q, atas), 0.042, 0.042, cat, false)
      }
      for (const z of t) j.balok(naik(a, z), naik(b, z), z === atas ? 0.052 : 0.03, z === atas ? 0.052 : 0.03, cat, true)
    }
  }
}
/** Tinggi pipa terali di alun-alun: tiga pipa kecil di bawah pegangannya. */
export const PIPA: ReadonlyArray<number> = [0.8, 0.56, 0.32, 0.08]
