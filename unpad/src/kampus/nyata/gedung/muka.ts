/**
 * Muka gedung lantai demi lantai, menurut jenis yang berulang di foto-foto kampus Unpad: serambi berkolom di gedung-gedung
 * lama Teknik, pita jendela di antara tiang, jendela satuan, bingkai bata, pilaster rapat, dan kaca tirai.
 */
import { tulis } from "../huruf.ts"
import { joglo, type GayaAtap } from "./atap.ts"
import { B, type Cat, type Kaca, type Lubang, type Tukang, type V3 } from "./tukang.ts"
import { kacaBiru, kacaGelap, kusenHitam, kusenPutih, tiraiKaca } from "./unsur.ts"

export type Muka = "serambi" | "pita" | "jendela" | "bingkai" | "rapat" | "tirai" | "ujung" | "polos" | "sirip" | "kosong"
export interface Rias {
  readonly dinding: Cat
  /** Warna tiang, lis lantai atau bingkainya. */
  readonly aksen: Cat
  readonly tiang: Cat
  readonly kaki: Cat
  readonly kusen: Cat
  readonly kaca: Kaca
}
export const plester = (w: number, k = 0.5): Cat => ({ b: B.plester, w, k })
export const batuGelap: Cat = { b: B.andesit, w: 0x5a5c5c, k: 0.4 }
export const rias = (dinding: number, aksen: number, o: { bata?: boolean; kaki?: Cat; tiang?: number; kusen?: Cat; kaca?: Kaca } = {}): Rias => ({
  dinding: o.bata ? { b: B.bata, w: dinding, k: 0.35 } : plester(dinding), aksen: plester(aksen, 0.4), tiang: plester(o.tiang ?? aksen, 0.45), kaki: o.kaki ?? batuGelap, kusen: o.kusen ?? kusenHitam, kaca: o.kaca ?? kacaGelap
})

export interface Tingkat {
  /** Tinggi lantainya, tinggi satu tingkat, nomor tingkat dan banyaknya. */
  readonly z: number
  readonly H: number
  readonly i: number
  readonly n: number
  readonly a: () => number
  /** Letak pintu masuk di sepanjang muka ini (hanya lantai dasar). */
  readonly pintu?: number | null
}
/** Dalamnya serambi (m). */
export const SERAMBI = 2.3

const pintuKaca = (x: number, r: Rias): Lubang => ({ a: x - 1.7, b: x + 1.7, z0: 0.02, z1: 2.75, d: 0.2, kaca: { ...r.kaca, tirai: 0.05, nyala: 0.9 }, kusen: { cat: r.kusen, kolom: 4, baris: [0.78] }, lt: 0 })

/** Bangun satu tingkat sebuah muka sepanjang L di bingkai sisinya (−y ke luar). */
export function tingkat(t: Tukang, L: number, m: Muka, r: Rias, o: Tingkat) {
  const { z, H, i, a } = o, j = t.kulit, px = i === 0 ? o.pintu ?? null : null, terakhir = i === o.n - 1
  if (m === "kosong") return
  const bebas = (l: ReadonlyArray<Lubang>) => px === null ? [...l] : [...l.filter((q) => q.b < px - 2 || q.a > px + 2), pintuKaca(px, r)]
  if (i === 0) {
    j.kotak(-0.05, -0.05, -3, L + 0.05, 0.02, -0.02, r.kaki, "nk")
    if (m !== "serambi" && m !== "tirai") for (const [p, q] of px === null ? [[0, L]] as const : [[0, px - 1.75], [px + 1.75, L]] as const) if (q - p > 0.3) j.kotak(p, -0.06, -0.02, q, 0.01, 0.55, r.kaki, "nk")
  }
  switch (m) {
    case "serambi": {
      const n = Math.max(2, Math.round(L / 3.9)), s = L / n, y = SERAMBI
      const isi = t.jajar(0.3, L - 0.3, s, s - 0.55, (p, q, k): Lubang => k % 3 === 1
        ? { a: p + 0.3, b: p + 1.35, z0: z + 0.02, z1: z + 2.2, d: 0.1, pintu: { b: B.papan, w: 0x6b4a34, k: 0.35 } }
        : { a: p, b: q, z0: z + 1, z1: z + 2.6, d: 0.12, kaca: r.kaca, kusen: { cat: r.kusen, l: 0.06, b: 0.04, kolom: 4, baris: [0.7], dekat: true }, lt: z })
      t.dinding(0, L, z, z + H, r.dinding, i === 0 ? isi.filter((l) => px === null || l.b < px - 1.8 || l.a > px + 1.8).concat(px === null ? [] : [pintuKaca(px, r)]) : isi, y)
      j.kotak(0, 0, z - 0.24, L, y, z, { b: B.keramik, w: 0xb9b2a4, k: 0.35 }, i ? "ns" : "nsk")
      if (i > 0) {
        // the parapet of the gallery with its row of square vents
        j.kotak(0, -0.05, z - 0.42, L, 0.11, z + 1, r.dinding, "k")
        j.kotak(0, -0.09, z - 0.42, L, -0.05, z + 0.12, r.aksen, "n")
        for (let x = s / 4; x < L; x += s / 2) t.rinci.kotak(x - 0.1, -0.056, z + 0.5, x + 0.1, -0.05, z + 0.7, { b: B.polos, w: 0x34383a }, "n")
      } else t.kulit.kotak(0, -0.36, -1.6, L, 0, -0.16, { b: B.keramik, w: 0x8f5a48, k: 0.4 }, "nk")
      for (let k = 0; k <= n; k++) { const x = Math.min(L - 0.18, Math.max(0.18, k * s)); j.kotak(x - 0.17, -0.02, z, x + 0.17, 0.3, z + H - 0.2, r.tiang, "ak") }
      j.kotak(0, 0, z + H - 0.62, L, 0.24, z + H - 0.2, r.dinding, "a")
      for (let k = 0; k < n; k += 1) if (a() < 0.2) t.ac(k * s + s / 2, z + 2.72, y)
      return
    }
    case "pita": {
      const n = Math.max(1, Math.round(L / 3.7)), s = L / n
      t.dinding(0, L, z, z + H, r.dinding, bebas(t.jajar(0, L, s, s - 0.5, (p, q) => ({ a: p, b: q, z0: z + 0.98, z1: z + H - 0.98, d: 0.16, kaca: r.kaca, kusen: { cat: r.kusen, l: 0.06, b: 0.045, kolom: 3, baris: [0.68], dekat: true }, lt: z }))))
      for (let k = 0; k <= n; k++) { const x = Math.min(L - 0.16, Math.max(0.16, k * s)); if (px === null || Math.abs(x - px) > 1.95) j.kotak(x - 0.19, -0.3, i ? z : -0.02, x + 0.19, 0, z + H, r.tiang, "nka") }
      j.kotak(0, -0.62, z + H - 0.9, L, 0, z + H - 0.78, r.dinding, "n")
      for (let k = 0; k < n; k++) if (a() < 0.22) t.ac(k * s + s / 2, z + 0.22)
      return
    }
    case "jendela": {
      const n = Math.max(1, Math.round(L / 3.4)), s = L / n
      t.dinding(0, L, z, z + H, r.dinding, bebas(t.jajar(0, L, s, 1.75, (p, q) => ({ a: p, b: q, z0: z + 0.95, z1: z + Math.min(2.7, H - 0.7), d: 0.17, kaca: r.kaca, kusen: { cat: r.kusen, l: 0.06, b: 0.045, kolom: 2, baris: [0.7], dekat: true }, lt: z }))))
      if (i > 0) j.kotak(-0.02, -0.09, z - 0.14, L + 0.02, 0, z + 0.1, r.aksen, "n")
      for (let k = 0; k < n; k++) {
        const x = (k + 0.5) * s
        j.kotak(x - 1.05, -0.42, z + Math.min(2.7, H - 0.7) + 0.02, x + 1.05, 0, z + Math.min(2.7, H - 0.7) + 0.12, r.dinding, "n")
        if (a() < 0.4) t.ac(x + 0.3, z + 0.28)
      }
      return
    }
    case "bingkai": {
      const n = Math.max(1, Math.round(L / 3.5)), s = L / n
      t.dinding(0, L, z, z + H, r.dinding, bebas(t.jajar(0, L, s, 1.9, (p, q) => ({ a: p, b: q, z0: z + (terakhir ? 1.3 : 0.95), z1: z + (terakhir ? 2.6 : 2.75), d: 0.2, kaca: r.kaca, kusen: { cat: r.kusen, l: 0.07, b: 0.05, kolom: 2, baris: [0.66], dekat: true }, lt: z }))))
      for (let k = 0; k <= n; k++) { const x = Math.min(L - 0.24, Math.max(0.24, k * s)); if (px === null || Math.abs(x - px) > 2) j.kotak(x - 0.26, -0.38, i ? z : -0.02, x + 0.26, 0, z + H, r.tiang, "nka") }
      if (i > 0) j.kotak(0, -0.26, z - 0.22, L, 0, z + 0.2, r.aksen, "n")
      for (let k = 0; k < n; k++) if (a() < 0.3) t.ac(k * s + s / 2 + 0.2, z + 0.28)
      return
    }
    case "rapat": case "sirip": {
      const n = Math.max(2, Math.round(L / (m === "rapat" ? 2.5 : 1.5))), s = L / n, w = m === "rapat" ? 0.98 : 0.24, d = m === "rapat" ? 0.55 : 0.42
      t.dinding(0, L, z, z + H, { ...r.aksen, w: r.aksen.w }, bebas(t.jajar(0, L, s, s - w - 0.06, (p, q) => ({ a: p, b: q, z0: z + 0.95, z1: z + H - 0.55, d: 0.12, kaca: r.kaca, kusen: { cat: r.kusen, l: 0.05, b: 0.04, kolom: 2, baris: [0.65], dekat: true }, lt: z }))))
      for (let k = 0; k <= n; k++) { const x = Math.min(L - w / 2, Math.max(w / 2, k * s)); if (px === null || Math.abs(x - px) > 1.7) j.kotak(x - w / 2, -d, i ? z : -0.02, x + w / 2, 0, z + H, r.dinding, "nka") }
      return
    }
    case "tirai": {
      tiraiKaca(t, 0.02, L - 0.02, z, z + H, H, 1.6, H / 2, r.kaca, r.kusen, 0.02)
      j.kotak(0, -0.1, z + H - 0.42, L, 0.02, z + H, r.aksen, "n")
      return
    }
    case "ujung": {
      const n = Math.max(1, Math.round(L / 6)), s = L / n
      t.dinding(0, L, z, z + H, r.dinding, bebas(t.jajar(0, L, s, 1.3, (p, q) => ({ a: p, b: q, z0: z + 1.15, z1: z + 2.45, d: 0.15, kaca: r.kaca, kusen: { cat: r.kusen, l: 0.06, b: 0.045, kolom: 2, baris: [0.6], dekat: true }, lt: z }))))
      if (i > 0) j.kotak(0, -0.05, z - 0.36, L, 0, z - 0.06, r.aksen, "n")
      if (a() < 0.5) t.ac(L * 0.3, z + 0.3)
      t.talang(0.35, z, z + H)
      return
    }
    default: t.dinding(0, L, z, z + H, r.dinding, bebas([]))
  }
}

export type GayaPintu = "datar" | "limas" | "gunungan"
/** Serambi masuk di muka gedung: kolom batu, pelat atau atap kecil, undakan, dan nama gedungnya. */
export function pintuMasuk(t: Tukang, x: number, r: Rias, g: { lebar?: number; dalam?: number; gaya?: GayaPintu; nama?: string; atap: GayaAtap; tinggi?: number; huruf?: number }) {
  const w = (g.lebar ?? 6.4) / 2, d = g.dalam ?? 3.4, h = g.tinggi ?? 3.05, j = t.kulit, batu = r.kaki, lis = r.dinding
  j.kotak(x - w - 0.3, -d - 0.3, -3, x + w + 0.3, 0, 0, { b: B.keramik, w: 0x9c958a, k: 0.35 }, "nk")
  for (const [e, z] of [[0.36, -0.16], [0.72, -0.32]] as const) j.kotak(x - w - 0.3, -d - 0.3 - e, -3, x + w + 0.3, -d - 0.3, z, { b: B.keramik, w: 0x8f887d, k: 0.4 }, "nk")
  for (const u of w > 4 ? [-w + 0.3, -w / 3, w / 3, w - 0.3] : [-w + 0.3, w - 0.3]) for (const y of d > 3 ? [-d + 0.25, -0.35] : [-d + 0.25]) { j.kotak(x + u - 0.27, y - 0.27, 0, x + u + 0.27, y + 0.27, h, batu, "ak"); j.kotak(x + u - 0.36, y - 0.36, 0, x + u + 0.36, y + 0.36, 0.3, batu, "k") }
  j.kotak(x - w - 0.35, -d - 0.35, h, x + w + 0.35, 0, h + 0.75, lis, "n")
  j.kotak(x - w - 0.5, -d - 0.5, h + 0.62, x + w + 0.5, 0, h + 0.78, r.aksen, "n")
  if (g.gaya === "limas") joglo(t, x - w - 0.1, -d - 0.1, x + w + 0.1, 0.4, h + 0.95, { ...g.atap, w: 0.7 })
  if (g.gaya === "gunungan") {
    const z = h + 0.78, p = z + w * 0.42, e = -d - 0.45
    j.bidang([[x - w - 0.2, e, z], [x + w + 0.2, e, z], [x, e, p]], r.aksen)
    for (const s of [-1, 1]) {
      const A: V3 = [x + s * (w + 0.55), e - 0.12, z - 0.02], P: V3 = [x, e - 0.12, p + 0.12], Q: V3 = [x, 0, p + 0.12], D: V3 = [A[0], 0, A[2]]
      j.bidang(s < 0 ? [A, P, Q, D] : [P, A, D, Q], g.atap.cat); j.balok([A[0], e, A[2] - 0.05], [P[0], e, P[2] - 0.05], 0.14, 0.3, lis, true)
    }
  }
  if (g.nama) {
    const tinggi = g.huruf ?? Math.min(0.42, (w * 1.85) / (g.nama.length * 0.62))
    tulis(j, g.nama, x, h + 0.35 - tinggi / 2, tinggi, { b: B.polos, w: 0x33383c, r: 0.6, m: 0.3 }, { rata: "tengah", tebal: 0.05, y: -d - 0.35 })
  }
}
export { kacaBiru, kacaGelap, kusenHitam, kusenPutih }
