/**
 * Gaya gedung kampus Unpad Jatinangor: atap limas sirap gelap bergunungan kecil di kedua ujung bubungannya, teritisnya
 * dalam; dan dekanat dengan serambi tinggi di tengah muka panjangnya, bertiang dua, berpapan nama batu hitam.
 */
import type { Building } from "../../campus.ts"
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { tulis } from "../huruf.ts"
import { lereng } from "./gunungan.ts"
import { batuGelap, plester, tingkat, type Rias } from "./muka.ts"
import { B, type Cat, type Tukang, type V3 } from "./tukang.ts"
import { bingkai, kompas, kotakRing, kusenHitam, type Kompas } from "./unsur.ts"

const plafon: Cat = { b: B.plester, w: 0xd2cdbf, k: 0.35 }, kayu: Cat = { b: B.papan, w: 0x4a3a30, k: 0.35 }
export const sirap = (w: number): Cat => ({ b: B.sirap, w, k: 0.45, r: 1 })

/** Atap limas bergunungan di atas persegi. `f`: seberapa tinggi pinggulnya naik sebelum gunungan (0…1); `curam`: kemiringannya. */
export function sunda(t: Tukang, x0: number, y0: number, x1: number, y1: number, z: number, cat: Cat, o: { w?: number; curam?: number; f?: number; lis?: Cat; sejajar?: "x" } = {}): number {
  const panjangX = o.sejajar === "x" || x1 - x0 >= y1 - y0, w = o.w ?? 1.7, q = o.curam ?? 0.52, f = o.f ?? 0.7, lis = o.lis ?? kayu
  let puncak = z
  t.dalam((x0 + x1) / 2, (y0 + y1) / 2, panjangX ? 0 : Math.PI / 2, 0, () => {
    const A = (panjangX ? x1 - x0 : y1 - y0) / 2 + w, D = (panjangX ? y1 - y0 : x1 - x0) / 2 + w, zt = z - w * q * 0.6, h = D * q, z1 = zt + f * h, zp = zt + h, U = Math.max(0.6, A - f * D), v = D * (1 - f), T = U + 0.75, j = t.kulit
    puncak = zp
    for (const s of [-1, 1]) {
      lereng(t, [[-A, s * D, zt], [A, s * D, zt], [U, s * v, z1], [-U, s * v, z1]], cat)
      lereng(t, [[-U, s * v, z1], [U, s * v, z1], [T, 0, zp], [-T, 0, zp]], cat)
      lereng(t, [[s * A, -D, zt], [s * A, D, zt], [s * U, v, z1], [s * U, -v, z1]], cat)
      const g: ReadonlyArray<V3> = [[s * (U - 0.12), -s * v, z1], [s * (U - 0.12), s * v, z1], [s * (U - 0.12), 0, zp - 0.1]]
      j.bidang(g, kayu)
      for (const e of [-1, 1]) {
        j.balok([s * U, e * v, z1 - 0.02], [s * T, 0, zp - 0.02], 0.14, 0.26, lis, true)
        j.balok([s * A, e * D, zt + 0.05], [s * U, e * v, z1 + 0.05], 0.26, 0.11, { ...cat, b: B.polos, k: 0.4 }, false)
        for (let k = 1; k < 4; k++) { const y = e * v * (1 - k / 4); t.rinci.kotak(s * (U - 0.1) - 0.03, y - 0.03, z1, s * (U - 0.1) + 0.03, y + 0.03, z1 + (zp - z1) * (k / 4) - 0.12, lis, "k") }
      }
      j.balok([-A, s * D, zt - 0.1], [A, s * D, zt - 0.1], 0.13, 0.28, lis, true); j.balok([s * A, -D, zt - 0.1], [s * A, D, zt - 0.1], 0.13, 0.28, lis, true)
    }
    j.balok([-T, 0, zp + 0.04], [T, 0, zp + 0.04], 0.32, 0.15, { ...cat, b: B.polos, k: 0.4 }, true)
    j.bidang([[-A, D, zt - 0.2], [A, D, zt - 0.2], [A, -D, zt - 0.2], [-A, -D, zt - 0.2]], plafon)
  })
  return puncak
}

export interface Dekanat {
  readonly nama: ReadonlyArray<string>
  readonly r: Rias
  readonly atap: number
  readonly n?: number
  /** Sisi serambinya bila tapaknya tak punya tonjolan. */
  readonly sisi?: Kompas
  readonly lebar?: number
}

/** Badan panjang dan tonjolan serambi dari tapak berbentuk T; satuannya bingkai gedung. */
function badanUtama(ring: ReadonlyArray<Xy>, ex: number, ny: number) {
  const mendatar = ex >= ny, L = mendatar ? ex : ny, T = mendatar ? ny : ex, P = ring.map(([x, y]): Xy => mendatar ? [x, y] : [y, -x])
  const lebar = (v: number): readonly [number, number, number] => {
    const x: Array<number> = []
    P.forEach((a, i) => { const b = P[(i + 1) % P.length]!; if (a[1] > v !== b[1] > v) x.push(a[0] + ((v - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) })
    x.sort((a, b) => a - b)
    return x.length < 2 ? [0, 0, 0] : [x[x.length - 1]! - x[0]!, x[0]!, x[x.length - 1]!]
  }
  let a = T, b = -T
  for (let v = -T + 0.1; v < T; v += 0.2) if (lebar(v)[0] > L * 1.4) { a = Math.min(a, v); b = Math.max(b, v) }
  a -= 0.1; b += 0.1
  const bawah = a + T, atas = T - b, s = bawah > 1.5 ? -1 : atas > 1.5 ? 1 : 0, q = s ? lebar(s < 0 ? (-T + a) / 2 : (T + b) / 2) : null
  return { mendatar, L, a, b, s, d: s < 0 ? bawah : atas, u0: q?.[1] ?? 0, u1: q?.[2] ?? 0 }
}

/** Gedung dekanat: dua sayap panjang berjendela pita, dan serambi masuk yang lebih tinggi di tengahnya. */
export function dekanat(t: Tukang, b: Building, o: Dekanat) {
  const f = bingkai(t, b), m = badanUtama(f.ring, f.ex, f.ny), a = seeded(b.id % 1000003), H = 3.9, n = o.n ?? 2, r = o.r, cat = sirap(o.atap)
  const minta = o.sisi ? (m.mendatar ? { s: -1, n: 1, b: 0, t: 0 } : { t: -1, b: 1, s: 0, n: 0 })[o.sisi] : 0, s = m.s || minta || -1
  // in the frame of the long side: the entrance always at −y
  t.dalam(0, 0, (m.mendatar ? 0 : Math.PI / 2) + (s > 0 ? Math.PI : 0), 0, () => {
    const L = m.L, y0 = s > 0 ? -m.b : m.a, y1 = s > 0 ? -m.a : m.b, w = Math.max(5.6, m.s ? (m.u1 - m.u0) / 2 : (o.lebar ?? 13) / 2), d = m.s ? Math.max(4.5, m.d) : 5.2
    const x = m.s ? (-s * (m.u0 + m.u1)) / 2 : 0, ring = kotakRing(-L, y0, L, y1)
    t.tiapSisi(ring, (l, i) => {
      for (let k = 0; k < n; k++) {
        const z = k * H, depan = i === 0, ujung = i % 2 === 1
        if (depan) {
          // the wings left and right of the entrance block
          for (const [p, q] of [[0, L + x - w], [L + x + w, 2 * L]] as const) if (q - p > 1.5) t.dalam(p, 0, 0, 0, () => tingkat(t, q - p, "pita", r, { z, H, i: k, n, a }))
        } else tingkat(t, l, ujung ? "ujung" : "pita", r, { z, H, i: k, n, a })
      }
    })
    const z = n * H
    sunda(t, -L, y0, L, y1, z, cat)
    serambi(t, x, y0, w, d, z, Math.min(y1 - y0, 9), r, cat, o.nama, a)
  })
}

/** Serambi masuk dekanat: ruang di atas dua tiang, papan nama hitam, sederet jendela, dan atap sendiri yang gunungannya menghadap ke depan. */
export function serambi(t: Tukang, x: number, y: number, w: number, d: number, z: number, masuk: number, r: Rias, atap: Cat, nama: ReadonlyArray<string>, a: () => number) {
  const j = t.kulit, z1 = 3.35, zt = z + 1.5, yd = y - d, hitam: Cat = { b: B.keramik, w: 0x1d2022, k: 0.15, r: 0.35 }
  // the drive under it, its steps and the glass doors
  j.kotak(x - w, yd, -3, x + w, y, 0, { b: B.keramik, w: 0x9a8f82, k: 0.35 }, "nk")
  for (const [e, h] of [[0.36, -0.16], [0.72, -0.32], [1.08, -0.48]] as const) j.kotak(x - w + 0.4, yd - e, -3, x + w - 0.4, yd, h, { b: B.keramik, w: 0x7d4a3c, k: 0.4 }, "nk")
  t.dalam(x - w, y, 0, 0, () => t.dinding(0, w * 2, -0.02, z1, r.dinding, [{ a: w - 2.6, b: w + 2.6, z0: 0.02, z1: 2.8, d: 0.2, kaca: { ...r.kaca, tirai: 0.05, nyala: 0.95 }, kusen: { cat: kusenHitam, kolom: 6, baris: [0.78] }, lt: 0 }, { a: 0.8, b: w - 3.4, z0: 0.9, z1: 2.6, d: 0.15, kaca: r.kaca, kusen: { cat: r.kusen, kolom: 3, baris: [0.7] }, lt: 0 }, { a: w + 3.4, b: w * 2 - 0.8, z0: 0.9, z1: 2.6, d: 0.15, kaca: r.kaca, kusen: { cat: r.kusen, kolom: 3, baris: [0.7] }, lt: 0 }]))
  for (const s of [-1, 1]) j.kotak(x + s * (w - 0.55) - 0.42, yd + 0.1, -0.02, x + s * (w - 0.55) + 0.42, yd + 0.94, z1 + 0.02, r.dinding, "ak")
  // the coffered dark ceiling
  j.bidang([[x - w, y, z1], [x + w, y, z1], [x + w, yd, z1], [x - w, yd, z1]], { b: B.papan, w: 0x3a2f28, k: 0.25 })
  for (let k = -2; k <= 2; k++) t.rinci.kotak(x + (k * w) / 2.6 - 0.09, yd + 0.2, z1 - 0.14, x + (k * w) / 2.6 + 0.09, y, z1, { b: B.papan, w: 0x4d3c30, k: 0.25 }, "a")
  const kotak = kotakRing(x - w, yd, x + w, y + masuk)
  t.tiapSisi(kotak, (l, i) => {
    if (i === 2) { t.dinding(0, l, z - 0.5, zt, r.dinding); return }
    if (i === 0) {
      const n = Math.max(4, Math.round(l / 1.5)), h = zt - 1.75
      t.dinding(0, l, z1, zt, r.dinding, [...t.jajar(0.7, l - 0.7, (l - 1.4) / n, (l - 1.4) / n - 0.16, (p, q) => ({ a: p, b: q, z0: h, z1: h + 1.25, d: 0.14, kaca: r.kaca, kusen: { cat: r.kusen, l: 0.06, dekat: true }, lt: z1 }))])
      const lp = Math.min(l - 2.4, 8.6), zp = z1 + 0.5, hp = Math.min(2.3, h - zp - 0.35)
      j.kotak(l / 2 - lp / 2, -0.07, zp, l / 2 + lp / 2, 0, zp + hp, hitam, "n")
      const putih: Cat = { b: B.polos, w: 0xe4e2da, r: 0.45, m: 0.35 }, b = nama.length, s = Math.min(0.52, hp / (b + 1.6))
      nama.forEach((q, k) => { const T = k === 0 ? s : s * 0.72; tulis(j, q, l / 2, zp + hp * 0.42 - k * s * 1.45, Math.min(T, (lp - 0.7) / (q.length * 0.68)), putih, { rata: "tengah", tebal: 0.04, y: -0.07 }) })
      j.dalam(l / 2, -0.09, zp + hp - 0.42, 0.3, 20, { b: B.polos, w: 0xc7a24a, r: 0.45, m: 0.5 }, 0.2); j.dalam(l / 2, -0.09, zp + hp - 0.42, 0.13, 5, { b: B.polos, w: 0xd8d5ca, r: 0.5, m: 0.3 })
      j.kotak(0, -0.16, z1 - 0.02, l, 0, z1 + 0.3, r.dinding, "n")
      return
    }
    t.dinding(0, l, i === 1 ? z1 : z1, zt, r.dinding, t.jajar(0.6, Math.min(l, d) - 0.3, 2.2, 1.3, (p, q) => ({ a: i === 1 ? p : l - q, b: i === 1 ? q : l - p, z0: z1 + 1.2, z1: z1 + 2.7, d: 0.14, kaca: r.kaca, kusen: { cat: r.kusen, l: 0.06, kolom: 2, dekat: true }, lt: z1 })))
  })
  // its ridge runs into the building, so the gable faces the visitor
  t.dalam(x, (yd + y + masuk) / 2, Math.PI / 2, 0, () => sunda(t, -(d + masuk) / 2, -w, (d + masuk) / 2, w, zt, atap, { curam: 0.56, f: 0.66, w: 1.8, sejajar: "x" }))
  if (a() < 0.7) for (const s of [-1, 1]) t.perdu(a, x + s * (w + 1.2), yd - 0.6, -0.6, 0.7, 1.1, [0x3f6a2c, 0x527d31])
}
/** Sisi muka gedung dalam mata angin dari tapaknya (untuk papan nama di halaman). */
export const mukaTerpanjang = (ring: ReadonlyArray<Xy>) => ring.map((p, i) => ({ k: kompas(p, ring[(i + 1) % ring.length]!), L: Math.hypot(ring[(i + 1) % ring.length]![0] - p[0], ring[(i + 1) % ring.length]![1] - p[1]) })).sort((p, q) => q.L - p.L)[0]!.k
export const krem = plester(0xeee6d0), putihKapur = plester(0xeeece4), kakiBatu = batuGelap
