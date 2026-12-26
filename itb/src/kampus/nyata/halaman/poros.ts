/**
 * Poros utama kampus dari selatan ke utara: gerbang Jl. Ganesha dengan monumen tembaga dan pergola bugenvil, Boulevard,
 * pelataran Information Centre, Tugu Soekarno, kolam Plaza Widya, taman segi delapan di antara Oktagon dan TVST.
 * Letaknya dari citra udara; bentuk dan warnanya dari foto (seri "A2613-ITB-…", 2025).
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, betonAbu, kayuTua, type Cat, type V3 } from "../gedung/tukang.ts"
import { tulis } from "../huruf.ts"
import { tulisKartu } from "../tumbuh.ts"
import { intel, monumenTeman } from "./intel.ts"
import { catPutih, type Lahan } from "./lahan.ts"

const baja: Cat = { b: B.polos, w: 0xc3c7ca, k: 0.1, r: 0.5, m: 0.8 }
export const biruTua: Cat = { b: B.polos, w: 0x2a323d, k: 0.2, r: 0.75, m: 0.15 }
const batuKali = 0x6f6a61
const pucat: Cat = { b: B.beton, w: 0xb9b5aa, k: 0.45 }, hitam: Cat = { b: B.polos, w: 0x1f2124, k: 0.2, r: 0.8 }
const TAU = Math.PI * 2

/** Ubin pemandu kuning: empat garis menonjol di sepanjang jalur. */
export function pandu(l: Lahan, p: ReadonlyArray<Xy>, w = 0xb8823c) {
  const c: Cat = { b: B.keramik, w, k: 0.45, r: 1 }, g: Cat = { b: B.polos, w: 0x8a5f2a, k: 0.3 }
  l.garis(p, 0.4, c, null, { dz: 0.008 })
  for (const e of [-0.14, -0.047, 0.047, 0.14]) l.garis(p.map(([x, y], i): Xy => { const q = p[Math.min(p.length - 1, i + 1)]!, r = p[Math.max(0, i - 1)]!, L = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1; return [x - ((q[1] - r[1]) / L) * e, y + ((q[0] - r[0]) / L) * e] }), 0.028, g, null, { dz: 0.01 })
}

/** Rambu bulat atau kotak di tiang pipa. */
export function rambu(l: Lahan, x: number, y: number, arah: number, jenis: "larang" | "kiri" | "parkir" | "stop" | "larangparkir" | "20", z?: number) {
  const t = z === undefined ? l.di(x, y, arah) : l.di(x, y, arah, z), j = t.kulit, putih: Cat = { b: B.polos, w: 0xecebe6, k: 0.2, r: 0.6 }, merah: Cat = { ...putih, w: 0xc02a26 }, biru: Cat = { ...putih, w: 0x1c4fa0 }, Z = 2.15
  j.silinder(0, 0.04, -0.2, Z + 0.3, 0.03, 0.03, 8, baja, false)
  if (jenis === "parkir") { j.kotak(-0.28, -0.012, Z - 0.28, 0.28, 0, Z + 0.28, biru, ""); tulis(j, "P", 0, Z - 0.17, 0.34, putih, { rata: "tengah", tebal: 0.004, y: -0.012 }); return }
  const dasar = jenis === "larang" || jenis === "stop" ? merah : jenis === "kiri" ? biru : putih
  j.dalam(0, -0.004, Z, 0.3, jenis === "stop" ? 8 : 24, dasar, 0); t.dalam(0, 0, Math.PI, 0, () => j.dalam(0, -0.002, Z, 0.3, 24, { ...putih, w: 0x8d8f90 }, 0))
  if (jenis === "larang") j.kotak(-0.21, -0.01, Z - 0.05, 0.21, -0.004, Z + 0.05, putih, "n")
  else if (jenis === "kiri") { j.balok([0.13, -0.009, Z + 0.13], [-0.1, -0.009, Z - 0.1], 0.01, 0.07, putih); j.bidang([[-0.18, -0.011, Z - 0.18], [0.03, -0.011, Z - 0.13], [-0.13, -0.011, Z + 0.03]], putih) }
  else if (jenis === "stop") tulis(j, "STOP", 0, Z - 0.06, 0.13, putih, { rata: "tengah", tebal: 0.004, y: -0.006 })
  else { j.dalam(0, -0.008, Z, 0.3, 24, merah, 0.24); if (jenis === "20") tulis(j, "20", 0, Z - 0.1, 0.2, hitam, { rata: "tengah", tebal: 0.004, y: -0.006 }); else { tulis(j, "P", 0, Z - 0.13, 0.26, hitam, { rata: "tengah", tebal: 0.004, y: -0.006 }); j.balok([-0.18, -0.012, Z + 0.18], [0.18, -0.012, Z - 0.18], 0.006, 0.05, merah) } }
}

/** Lampu Boulevard: tiang pipih biru tua, lengan melandai ke tengah jalan, umpak beton bersegi. */
export function lampuBoulevard(l: Lahan, x: number, y: number, s: 1 | -1, spanduk: number | null) {
  // s: +1 when the arm reaches towards +x
  const t = l.di(x, y, s > 0 ? 0 : Math.PI), j = t.kulit, b = pucat
  for (const g of [0, 1, 2, 3]) t.dalam(0, 0, (g * Math.PI) / 2, 0, () => { j.bidang([[-0.46, -0.46, -0.1], [0.46, -0.46, -0.1], [0.46, -0.46, 0.05], [-0.46, -0.46, 0.05]], b); j.bidang([[-0.46, -0.46, 0.05], [0.46, -0.46, 0.05], [0.26, -0.26, 0.34], [-0.26, -0.26, 0.34]], b) })
  j.poligon([[-0.26, -0.26], [0.26, -0.26], [0.26, 0.26], [-0.26, 0.26]], 0.34, b)
  const T: ReadonlyArray<readonly [number, number]> = [[0.34, 0.165], [3.6, 0.13], [3.98, 0.12]], d = 0.085
  for (let i = 0; i + 1 < T.length; i++) { const [z0, w0] = T[i]!, [z1, w1] = T[i + 1]!; j.bidang([[-w0, -d, z0], [w0, -d, z0], [w1, -d, z1], [-w1, -d, z1]], biruTua); j.bidang([[w0, d, z0], [-w0, d, z0], [-w1, d, z1], [w1, d, z1]], biruTua); j.bidang([[-w0, d, z0], [-w0, -d, z0], [-w1, -d, z1], [-w1, d, z1]], biruTua); j.bidang([[w0, -d, z0], [w0, d, z0], [w1, d, z1], [w1, -d, z1]], biruTua) }
  // the arm: a flat blade that thins out towards its tip
  const A = [[-0.62, 4.0, 4.12], [-0.13, 3.86, 4.16], [0.6, 4.0, 4.3], [2.05, 4.42, 4.52]] as const, e = 0.14
  for (let i = 0; i + 1 < A.length; i++) { const [u0, p0, q0] = A[i]!, [u1, p1, q1] = A[i + 1]!; j.bidang([[u0, -e, p0], [u1, -e, p1], [u1, -e, q1], [u0, -e, q0]], biruTua); j.bidang([[u1, e, p1], [u0, e, p0], [u0, e, q0], [u1, e, q1]], biruTua); j.bidang([[u0, -e, q0], [u1, -e, q1], [u1, e, q1], [u0, e, q0]], biruTua); j.bidang([[u0, e, p0], [u1, e, p1], [u1, -e, p1], [u0, -e, p0]], biruTua) }
  j.bidang([[2.05, -e, 4.42], [2.05, e, 4.42], [2.05, e, 4.52], [2.05, -e, 4.52]], biruTua); j.bidang([[-0.62, e, 4.0], [-0.62, -e, 4.0], [-0.62, -e, 4.12], [-0.62, e, 4.12]], biruTua)
  j.bidang([[0.7, 0.07, 4.012], [1.95, 0.07, 4.372], [1.95, -0.07, 4.372], [0.7, -0.07, 4.012]], { b: B.polos, w: 0xfff2d8, r: 0.5, e: 1 })
  if (spanduk !== null) {
    // an upright banner hangs from the post, on the garden side
    const w = spanduk, c: Cat = { b: B.polos, w, k: 0.1, r: 1.3 }
    for (const z of [1.15, 3.45]) t.rinci.balok([-0.1, 0, z], [-0.98, 0, z], 0.03, 0.03, baja)
    for (const f of [-1, 1]) j.bidang(f < 0 ? [[-0.95, -0.005, 1.18], [-0.2, -0.005, 1.18], [-0.2, -0.005, 3.42], [-0.95, -0.005, 3.42]] : [[-0.2, 0.005, 1.18], [-0.95, 0.005, 1.18], [-0.95, 0.005, 3.42], [-0.2, 0.005, 3.42]], c)
    const terang = w > 0x909090, h: Cat = { ...c, w: terang ? 0x4a3a72 : 0xe9e3ee }
    for (const f of [0, 1]) t.dalam(f ? -1.15 : 0, 0, f ? Math.PI : 0, 0, () => { t.rinci.kotak(-0.88, -0.009, 3.05, -0.27, -0.006, 3.28, h, "nk"); for (let i = 0; i < 5; i++) t.rinci.kotak(-0.88, -0.009, 2.75 - i * 0.24, -0.88 + 0.35 + ((i * 7) % 5) * 0.06, -0.006, 2.82 - i * 0.24, h, "nk"); t.rinci.kotak(-0.88, -0.009, 1.25, -0.27, -0.006, 1.6, { ...h, w: 0xe0a72e }, "nk") })
  }
  const g = s > 0 ? x + 1.3 : x - 1.3
  l.terang(g, y, 4.2, 9.5, 1)
}

/** Tiang lentera batu kali setinggi lutut dengan kaca silinder dan tutup kubah hitam. */
export function lentera(l: Lahan, x: number, y: number, z = l.z(x, y)) {
  const t = l.di(x, y, 0, z), j = t.kulit
  t.kolomBatu(0, 0, -0.1, 0.5, 0.17, 0.17, 0x7d7766, 2.3, B.batualam); j.silinder(0, 0, 0.5, 0.57, 0.2, 0.2, 14, betonAbu); j.silinder(0, 0, 0.57, 0.86, 0.115, 0.115, 12, { b: B.polos, w: 0x8d887c, r: 0.35, m: 0.25, e: 0.9 }, false)
  for (let i = 0; i < 6; i++) { const g = (i / 6) * TAU; t.rinci.balok([Math.cos(g) * 0.13, Math.sin(g) * 0.13, 0.57], [Math.cos(g) * 0.13, Math.sin(g) * 0.13, 0.87], 0.016, 0.016, hitam, false) }
  const p = [[0.21, 0.85], [0.21, 0.89], [0.17, 0.96], [0.09, 1.01], [0.01, 1.03]] as const
  j.kisi(p.map(([r, z]) => Array.from({ length: 15 }, (_, i): V3 => [Math.cos((i / 14) * TAU) * r, Math.sin((i / 14) * TAU) * r, z])), hitam); j.cakram(0, 0, 0.85, 0.21, 14, hitam, true)
  l.terang(x, y, 0.8, 4.5, 0.6, 0xffc988)
}

/** Papan arah biru dua tingkat di atas tugu batu alam; `kiri` dan `kanan` dibaca dari sisi depannya. */
export function tuguArah(l: Lahan, x: number, y: number, arah: number, baris: ReadonlyArray<readonly [string, string]>) {
  const t = l.di(x, y, arah), j = t.kulit, putih: Cat = { b: B.polos, w: 0xe9ebec, k: 0.15, r: 0.6 }, biru: Cat = { b: B.polos, w: 0x1f5fb0, k: 0.15, r: 0.55 }
  // a rough pillar of dark stones, uneven on top, with a marble tablet let into its face; the post stands at its back corner
  const batu: Cat = { b: B.batualam, w: 0x57544c, k: 0.5 }, h0 = [0.96, 1.02, 0.94, 0.99], P0 = (k: number, z: number): V3 => { const c = (Math.PI / 4) * (2 * k + 5), e = 1 + 0.05 * Math.sin(k * 2.3 + z * 7); return [0.08 + Math.cos(c) * 0.4 * e, 0.12 + Math.sin(c) * 0.36 * e, z] }
  t.kulit.kisi([-0.3, 0.3, 0.66, 1].map((f) => [0, 1, 2, 3, 0].map((k) => P0(k, f < 1 ? f : h0[k]!))), batu, false, 1.5); j.bidang([0, 1, 2, 3].map((k) => P0(k, h0[k]!)), batu)
  for (let i = 0; i < 7; i++) t.rinci.kotak(-0.22 + (i % 4) * 0.15, -0.1 + (i % 3) * 0.16, 0.9, -0.1 + (i % 4) * 0.16, 0.02 + (i % 3) * 0.15, 0.99 + (i % 3) * 0.025, { b: B.andesit, w: [0x4c4943, 0x6b5a42, 0x565349][i % 3]!, k: 0.5 }, "k")
  t.rinci.kotak(-0.08, -0.172, 0.24, 0.24, -0.12, 0.82, { b: B.keramik, w: 0x7f8a88, k: 0.45, r: 0.7 }, "nk")
  j.silinder(0, 0, 0.9, 2.66, 0.032, 0.032, 10, { b: B.polos, w: 0xa9aeb0, k: 0.3, r: 0.6, m: 0.4 })
  baris.forEach((b, i) => b.forEach((teks, k) => {
    // each board is an arrow: a pointed end away from the post, a white rim, letters on both faces
    const z = 2.46 - i * 0.35, s = k ? 1 : -1, h = 0.12, P = (d: number, y: number): Array<V3> => [[s * (0.045 + d), y, z - h + d], [s * (0.45 - d * 0.5), y, z - h + d], [s * (0.55 - d * 1.3), y, z], [s * (0.45 - d * 0.5), y, z + h - d], [s * (0.045 + d), y, z + h - d]]
    for (const f of [-1, 1]) { const urut = (p: Array<V3>) => s * f < 0 ? p : p.reverse(); j.bidang(urut(P(0, f * 0.012)), putih); j.bidang(urut(P(0.014, f * 0.014)), biru) }
    const r = P(0, 0); for (let q = 0; q < 5; q++) { const u = r[q]!, v = r[(q + 1) % 5]!; j.balok(u, v, 0.024, 0.006, putih, false) }
    for (const f of [0, 1]) t.dalam(0, 0, f ? Math.PI : 0, 0, () => tulis(t.rinci, teks, (f ? -s : s) * 0.265, z - 0.033, 0.066, putih, { rata: "tengah", tebal: 0, y: -0.0155, lebar: 0.36 }))
  }))
}

export function plaza(l: Lahan) {
  const t = l.t, z = (x: number, y: number) => l.z(x, y)
  // ------------------------------------------------ darker bands across the washed gravel of the axis (photo of Labtek VIII)
  {
    const pita: Cat = { b: B.aspal, w: 0x42413e, k: 0.4, r: 0.95 }, g = { lapis: "andesit", dz: 0.006 } as const
    for (const x of [-4.95, -1.15]) l.persegi(x, 42, x + 0.35, 84, pita, g)
    for (const y of [57.85, 60.95]) l.persegi(-13.2, y, 4.4, y + 0.32, pita, g)
    for (const y of [42.2, 83.2, 103.2, 121]) l.persegi(-7.5, y, 1.8, y + 0.32, pita, g)
  }
  // ------------------------------------------------ Tugu Soekarno: a marble frame round an inscribed slab
  {
    const x = -3.1, y = 31.8, m: Cat = { b: B.keramik, w: 0xb9bcbc, k: 0.3, r: 0.55 }, polos: Cat = { b: B.polos, w: 0xb9bdbd, k: 0.35, r: 0.6 }
    // white circle in sectors, a pale rim
    for (let i = 0; i < 8; i++) l.busur(x, y, 3.85, 3.9, i % 2 ? { b: B.conblock, w: 0x7d8468, k: 0.6 } : { b: B.trotoar, w: 0xb6b2a6, k: 0.45 }, ((i - 0.5) / 8) * TAU, ((i + 0.5) / 8) * TAU, { dz: 0.02 })
    l.busur(x, y, 5.95, 0.34, { b: B.beton, w: 0xd6d3c8, k: 0.4 }, 0, TAU, { dz: 0.03 })
    l.di(x, y); t.kulit.silinder(0, 0, -0.2, 0.2, 2.35, 2.35, 48, { b: B.beton, w: 0x8c877c, k: 0.6 }, false); t.kulit.cincin(0, 0, 0.2, 2.3, 2.62, 48, betonAbu, 0, TAU, true); t.kulit.busur(0, 0, 2.62, 0.2, 0.38, 48, { b: B.keramik, w: 0xb1afa6, k: 0.5 }); t.kulit.cakram(0, 0, 0.38, 2.62, 48, { b: B.keramik, w: 0x9fa09b, k: 0.45 })
    const W = 1.15, D = 0.48, H = 3.95, o = 0.62, u0 = 1.0, u1 = 3.3, j = t.kulit
    for (const s of [-1, 1]) j.kotak(s < 0 ? -W : o, -D, 0.36, s < 0 ? -o : W, D, H, m); j.kotak(-o, -D, u1, o, D, H, m); j.kotak(-o, -D, 0.36, o, D, u0, m)
    // the stepped reveal inside the frame
    for (const s of [-1, 1]) j.kotak(s < 0 ? -o : o - 0.1, -D + 0.16, u0, s < 0 ? -o + 0.1 : o, D - 0.16, u1, polos); j.kotak(-o, -D + 0.16, u1 - 0.12, o, D - 0.16, u1, polos, "")
    j.kotak(-0.46, -0.2, u0, 0.46, 0.2, u0 + 0.1, polos); j.kotak(-0.37, -0.1, u0 + 0.1, 0.37, 0.1, 2.76, m); j.kotak(-0.31, -0.115, u0 + 0.2, 0.31, 0.115, 2.66, { b: B.keramik, w: 0x7d766c, k: 0.3, r: 0.7 }, "k")
    for (const f of [0, Math.PI]) t.dalam(0, 0, f, 0, () => { for (let i = 0; i < 13; i++) t.rinci.kotak(-0.26, -0.1175, 2.52 - i * 0.098, -0.26 + 0.34 + ((i * 5) % 4) * 0.055, -0.115, 2.546 - i * 0.098, { b: B.polos, w: 0x5b554c, k: 0.2 }, "nkatb") })
    l.terang(x, y - 2, 1.5, 6, 0.6, 0xfff0dd)
  }
  // ------------------------------------------------ shallow channels in dark troughs lead to the pond
  /** Garis hijau dan ubin biru dalam empat lajur: partitur Indonesia Raya untuk organ; polanya mengikuti foto, bukan not demi not. */
  const partitur = (x0: number, y0: number, x1: number, y1: number, dasar: number | null) => {
    const nada = seeded(1928 + Math.round(y0)), hijau: Cat = { b: B.polos, w: 0x1c8372, k: 0.12, r: 0.5 }, biru: Cat = { b: B.polos, w: 0x1f3a8a, k: 0.08, r: 0.5 }, nat: Cat = { b: B.polos, w: 0x9fb0ae, k: 0.3 }, xm = (x0 + x1) / 2, e = 0.045, sk = (x1 - x0) / 1.72
    // on the bottom of a channel at one height, or (null) draped over the paving
    const ubin = (a: number, b: number, c: number, q: number, h: number, w: Cat, m = t.kulit) => { if (dasar === null) l.persegi(a, b, c, q, w, { dz: 0.034 + h, ke: m }); else m.poligon([[a, b], [c, b], [c, q], [a, q]], dasar + h, w) }
    t.di(0, 0, 0, 0)
    for (const f of [-0.63, -0.36, 0.36, 0.63]) for (let v = y0 + 0.16; v < y1 - 0.4;) {
      const u = xm + f * sk + Math.round((nada() - 0.5) * 2) * e, q = Math.min(v + e * Math.round(6 + nada() * 26), y1 - 0.12)
      ubin(u - e, v, u + e, q, 0.008, hijau)
      if (nada() < 0.6) ubin(u - e, q, u + e, q + 2 * e, 0.009, biru)
      v = q + e * Math.round(2 + nada() * 9)
    }
    for (let v = y0 + 0.09; v < y1; v += 0.18) ubin(x0, v - 0.003, x1, v + 0.003, 0.011, nat, t.rinci)
    for (let u = x0 + 0.09; u < x1; u += 0.18) for (let v = y0; v < y1; v += 3) ubin(u - 0.003, v, u + 0.003, Math.min(y1, v + 3), 0.011, nat, t.rinci)
  }
  const palung = (x0: number, y0: number, x1: number, y1: number) => {
    const h = 0.34, d = 0.24, g: Cat = { b: B.keramik, w: 0x45433f, k: 0.4 }, r: Array<Xy> = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], i: Array<Xy> = [[x0 + d, y0 + d], [x1 - d, y0 + d], [x1 - d, y1 - d], [x0 + d, y1 - d]], za = Math.max(z(x0 - 0.3, y0), z(x0 - 0.3, y1)), zb = Math.min(z(x0 - 0.3, y0), z(x0 - 0.3, y1))
    t.di(0, 0, 0, 0); t.pelat(r, zb - 0.6, za + h - 0.1, g, g, null, i); t.kulit.poligon(i, zb - 0.04, { b: B.keramik, w: 0xb9cdd0, k: 0.35 })
    partitur(x0 + d, y0 + d, x1 - d, y1 - d, zb - 0.04)
    kolam(l, i, zb + 0.05, 0x9ab8b8, 0.2)
  }
  // south of the pond the score lies dry between low pale kerbs; the monument stands in its northern end
  for (const [a, b] of [[43, 58.3], [61, 83.35]] as const) {
    l.persegi(-3.95, a, -2.15, b, { b: B.beton, w: 0xd2cfc5, k: 0.4 }, { dz: 0.03, ke: t.kulit }); partitur(-3.9, a + 0.05, -2.2, Math.min(b, 81.6) - 0.05, null)
    t.di(0, 0, 0, 0)
    const tepi: Cat = { b: B.beton, w: 0xb9b6ac, k: 0.4 }, n = Math.round((b - a) / 2.5)
    for (const u of [-4.02, -2.08]) for (let i = 0; i < n; i++) { const p = a + ((b - a) * i) / n, q = a + ((b - a) * (i + 1)) / n; t.kulit.balok([u, p, z(u, p) + 0.06], [u, q, z(u, q) + 0.06], 0.14, 0.2, tepi) }
    for (const v of [a, b]) t.kulit.balok([-4.09, v, z(-3.05, v) + 0.06], [-2.01, v, z(-3.05, v) + 0.06], 0.16, v > 80 ? 0.12 : 0.2, v > 80 ? { b: B.polos, w: 0x24272b, k: 0.2, r: 0.35 } : tepi)
  }
  palung(-4.2, 103.3, -2.0, 118.0); palung(-4.2, 121.2, -2.0, 126.4)
  // ------------------------------------------------ the pond with the map of Indonesia
  {
    intel(l)
    monumenTeman(l, -3.05, 82.3)
  }
  // lamps every six metres along both lawns, at the corners of the pond's square and where the paths to the Labteks set out
  for (const x of [-7.85, 1.3]) { for (let k = 0; k < 7; k++) lentera(l, x, 42.55 + k * 6.04); for (const y of [106.1, 112.1, 118, 124]) lentera(l, x < 0 ? -7.4 : 1.35, y) }
  for (const [x, y] of [[4.65, 40], [-10.4, 40], [-13.2, 84.9], [5.4, 84.9], [-13.2, 99.9], [5.4, 99.9], [8.3, 121.9], [-15.6, 121.9]] as const) lentera(l, x, y)
}
/** Permukaan air datar bersegi banyak (berlawanan arah jarum jam). */
export function kolam(l: Lahan, p: ReadonlyArray<Xy>, z: number, w: number, keruh: number) {
  l.air.di(0, 0)
  l.air.poligon(p.map((q) => l.petakan(q)), z, { b: B.polos, w, k: keruh })
}

/** Pagar tanaman bersegi: balok daun di sepanjang jalur. */
export function pagarHidup(l: Lahan, p: ReadonlyArray<Xy>, lebar: number, tinggi: number, a: () => number, w: ReadonlyArray<number> = [0x46642c, 0x527236, 0x3d5826]) {
  const t = l.t
  t.di(0, 0, 0, 0)
  const q: Array<V3> = []
  p.forEach((C, i) => {
    const A = p[i - 1] ?? C, n = Math.max(1, Math.ceil(Math.hypot(C[0] - A[0], C[1] - A[1]) / 2.4))
    for (let k = i ? 1 : n; k <= n; k++) { const x = A[0] + ((C[0] - A[0]) * k) / n, y = A[1] + ((C[1] - A[1]) * k) / n; q.push([x, y, l.z(x, y) - 0.03]) }
  })
  t.pagar(a, q, lebar, tinggi, w, { pucuk: w.map((c) => c + 0x121a06) })
}

/**
 * Tanaman rambat di atas dinding tanam: gundukan daun di sepanjang garis `p`, menjurai ke sisi kiri arah jalannya. `z`: tinggi bibir
 * dindingnya; `naik`: tinggi gundukan di atasnya; `turun`: panjang juntaian; `muka`: jarak muka dinding dari garis itu.
 */
export function rambatan(l: Lahan, p: ReadonlyArray<Xy>, z: (x: number, y: number) => number, o: { readonly lebar: number; readonly naik: number; readonly turun: number; readonly muka: number }, a: () => number, w: ReadonlyArray<number>) {
  const j = l.t.daun
  l.t.di(0, 0, 0, 0)
  for (let i = 0; i + 1 < p.length; i++) {
    const A = p[i]!, C = p[i + 1]!, L = Math.hypot(C[0] - A[0], C[1] - A[1]), ux = (C[0] - A[0]) / L, uy = (C[1] - A[1]) / L, nx = -uy, ny = ux, f0 = a() * 6, f1 = a() * 6
    const gembung = (s: number) => 0.86 + 0.16 * Math.sin(s * 1.7 + f0) + 0.1 * Math.sin(s * 4.3 + f1), jatuh = (s: number) => 0.72 + 0.3 * Math.sin(s * 2.3 + f1) + 0.22 * Math.sin(s * 6.1 + f0)
    const kartu = (s: number, d: number, h: number, ke: number, atas: number, besar: number, dalam: number, lapis: "lonjong" | "pagar") => {
      const x = A[0] + ux * s + nx * d, y = A[1] + uy * s + ny * d, dasar = z(A[0] + ux * s, A[1] + uy * s)
      tulisKartu(j, { c: [x, y, dasar + h], hadap: [nx * ke + (a() - 0.5) * 0.9, ny * ke + (a() - 0.5) * 0.9, atas + (a() - 0.5) * 0.5], pusat: [A[0] + ux * s + nx * (o.muka - o.lebar * 0.45), A[1] + uy * s + ny * (o.muka - o.lebar * 0.45), dasar - 0.15], s: besar, putar: a() * 6.28, lapis, w: w[Math.floor(a() * w.length)]!, dalam, lentur: 0.35 }, 1, false, a())
    }
    // rounded top, thickest just behind the lip
    for (let k = 0; k < L * 64; k++) { const s = a() * L, u = a(), d = o.muka + 0.1 - u * o.lebar, h = o.naik * gembung(s) * Math.sqrt(Math.max(0, 1 - Math.pow((u - 0.32) / 0.72, 2))) * (0.8 + a() * 0.26); kartu(s, d, h, 0.55 - u * 0.7, 1, 0.085 + a() * 0.075, Math.max(0, 0.34 - a() * 0.42), a() < 0.75 ? "lonjong" : "pagar") }
    // the face that hangs over the lip, darker the lower and the deeper
    for (let k = 0; k < L * 72; k++) { const s = a() * L, u = a(), t = -o.turun * jatuh(s), h = o.naik * gembung(s) * 0.82 * (1 - u) + t * u, e = a(), b = 0.06 + 0.14 * Math.sin(Math.min(1, u * 1.25) * Math.PI) + e * 0.09; kartu(s, o.muka + b, h, 1, 0.35 - u * 0.3, 0.08 + a() * 0.07, 0.06 + u * 0.3 + (1 - e) * 0.34, a() < 0.75 ? "lonjong" : "pagar") }
    for (let k = 0; k < L * 12; k++) { const s = a() * L; kartu(s, o.muka + 0.03 - a() * 0.2, o.naik * (0.05 + a() * 0.5), 0.8, 0.3, 0.2, 0.92, "pagar") }
    // loose trails below, single shoots above
    for (let s = a() * 0.3; s < L; s += 0.12 + a() * 0.5) { const t = o.turun * jatuh(s) * 0.9, n = 1 + Math.floor(a() * 4); for (let k = 0; k < n; k++) kartu(s + (a() - 0.5) * 0.06, o.muka + 0.07 + a() * 0.05, -t - k * 0.065, 1, 0, 0.055 + a() * 0.03, 0.25 + a() * 0.2, "lonjong") }
    for (let s = a() * 0.4; s < L; s += 0.2 + a() * 0.6) { const u = a() * 0.6; kartu(s, o.muka - u * o.lebar, o.naik * gembung(s) + 0.05 + a() * 0.1, 0.4, 0.4, 0.06 + a() * 0.045, 0, "lonjong") }
  }
}

/** Taman simetris di antara Oktagon dan TVST: bak segi delapan, pagar tanaman, tepi beton. */
export function tamanSegi(l: Lahan) {
  const a = seeded(41), t = l.t, x = -2.9, y = 213.5, z = l.z(x, y), R = 6.87, n = 8, P = (r: number): Array<Xy> => Array.from({ length: n }, (_, i): Xy => { const g = Math.PI / 8 + (i / n) * TAU; return [Math.cos(g) * r, Math.sin(g) * r] }), krem: Cat = { b: B.beton, w: 0xb9b2a0, k: 0.55 }
  l.di(x, y, 0, z); t.pelat(P(R), -0.3, 0.2, krem, krem, null, P(R - 0.7)); t.pelat(P(R - 0.7), -0.3, 0.42, krem, krem, null, P(R - 1.4)); t.kulit.poligon(P(R - 1.4), 0.36, { b: B.rumput, w: 0x4f6636 })
  for (let i = 0; i < 26; i++) { const g = a() * TAU, r = Math.sqrt(a()) * 3.8; t.juntai(a, Math.cos(g) * r, Math.sin(g) * r, 0.6, 0.5, 0.6, 0.3, 26, i % 4 === 0 ? [0xb9a52e, 0xc9b53a] : i % 4 === 1 ? [0x7a3134, 0x8b3f3a] : [0x4d6d30, 0x5f7f3a], 0.03, i % 3 ? "hati" : "lebar") }
  papanArah(l, x + 0.6, y - 0.4, 0.2, ["GKU BARAT", "GKU TIMUR", "PERPUSTAKAAN"])
  // clipped hedges along the lawns, with a pale kerb already in the ground mesh
  const pg = (p: ReadonlyArray<Xy>, h = 0.75) => pagarHidup(l, p, 0.8, h, a)
  for (const [x0, x1, y0, y1] of [[-10.4, -5.1, 168.8, 186.2], [-0.4, 5.6, 168.8, 186.2]] as const) { pg([[x0, y0], [x1, y0]]); pg([[x0, y0 + 0.6], [x0, y1]]); pg([[x1, y0 + 0.6], [x1, y0 + 6]]) }
  for (const [x0, x1] of [[-12.1, -6.3], [-1.6, 4.5]] as const) { pg([[x0, 254], [x1, 254]]); pg([[x0, 241.4], [x0, 253.4]]); pg([[x1, 247], [x1, 253.4]]) }
  // clipped blocks of shrubs on the bank beside the steps
  for (const [x0, x1] of [[-21, -13.2], [6, 14]] as const) for (let y = 261; y < 269.5; y += 1.25) pg([[x0, y], [x1 + (x1 < 0 ? (264 - y) * 0.2 : 0), y]], 1.05)
  // six broad steps between two rails, white kerbs on the landing above
  {
    const z0 = l.tanah.medan.tinggi(-3.7, 262) + 0.1, z1 = l.tanah.medan.tinggi(-3.7, 268.5) + 0.1, m = 6, h = (z1 - z0) / m, anak: Cat = { b: B.andesit, w: 0x6a5a50, k: 0.45 }, putih: Cat = { b: B.beton, w: 0xd8d4c8, k: 0.45 }
    t.di(0, 0, 0, 0)
    for (let i = 0; i < m; i++) { const y = 263.9 + i * 0.5, v = z0 + (i + 1) * h; t.kulit.poligon([[-9.4, y], [1.9, y], [1.9, y + 0.52], [-9.4, y + 0.52]], v, anak); t.kulit.bidang([[-9.4, y, v - h], [1.9, y, v - h], [1.9, y, v], [-9.4, y, v]], anak); t.kulit.kotak(-9.4, y - 0.006, v - 0.04, 1.9, y + 0.05, v + 0.004, putih, "kn") }
    for (const x of [-9.55, 1.75]) t.kulit.kotak(x, 263.4, z0 - 0.3, x + 0.3, 267.2, z1 + 0.35, putih)
    for (const x of [-6.2, -1.3]) t.terali([x, 263.7, z0], [x, 267, z1], 0.95, baja, 2, 1.1, 0.026, false)
    const g = (p: ReadonlyArray<Xy>) => { for (let i = 0; i + 1 < p.length; i++) t.kulit.balok([p[i]![0], p[i]![1], z1 + 0.05], [p[i + 1]![0], p[i + 1]![1], z1 + 0.05], 0.22, 0.14, putih) }
    g([[-9.4, 266.9], [-12.2, 270]]); g([[1.9, 266.9], [5.1, 270]]); g([[-12.2, 270], [5.1, 270]]); g([[-6.25, 267], [-6.25, 269.9]]); g([[-1.25, 267], [-1.25, 269.9]])
  }
  // yellow box and lane dashes on Jalan V
  const kn: Cat = { b: B.polos, w: 0xd0a040, k: 0.6, r: 0.9 }; l.garis([[-8.7, 276.6], [1.6, 276.6], [1.6, 278.3], [-8.7, 278.3], [-8.7, 276.6]], 0.14, kn, null, { lapis: "aspal" }); l.garis([[-8.6, 278.2], [1.5, 276.7]], 0.12, kn, null, { lapis: "aspal" }); l.garis([[-8.6, 276.7], [1.5, 278.2]], 0.12, kn, null, { lapis: "aspal" })
  for (const [x0, y0, x1, y1] of [[-49, 275.4, -24, 274.9], [-21, 274.6, -12, 274.4], [5, 274.2, 118, 274.2]] as const) l.garis([[x0, y0], [x1, y1]], 0.1, catPutih, [5, 4], { lapis: "aspal" })
}

/** Papan penunjuk arah bertingkat di tiang baja. */
export function papanArah(l: Lahan, x: number, y: number, arah: number, teks: ReadonlyArray<string>, w = 0x1d4f8f) {
  const t = l.di(x, y, arah), biru: Cat = { b: B.polos, w, k: 0.2, r: 0.6 }, putih: Cat = { b: B.polos, w: 0xf2f1ec, r: 0.7 }
  t.kulit.silinder(0, 0.06, -0.2, 2.95, 0.045, 0.045, 10, baja); teks.forEach((s, i) => { const z = 2.6 - i * 0.34, k = i % 2 ? -1 : 1; t.kulit.kotak(k > 0 ? -0.18 : -1.15, -0.02, z, k > 0 ? 1.15 : 0.18, 0.02, z + 0.27, biru, ""); for (const f of [0, Math.PI]) t.dalam(0, 0, f, 0, () => tulis(t.rinci, s, (f ? -1 : 1) * k * 0.48, z + 0.075, 0.12, putih, { rata: "tengah", tebal: 0.004, y: -0.021 })) })
}
export { baja, pucat, hitam, kayuTua, batuKali }
