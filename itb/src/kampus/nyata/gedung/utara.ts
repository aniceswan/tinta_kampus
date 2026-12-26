/** Labtek Biru (double helix), CADL, rumah pompa, dan kanopi lipat di sisi utara. */
import type { Building } from "../../campus.ts"
import { insetRing, seeded } from "../../geo.ts"
import type { V3 } from "../jaring.ts"
import { tulis } from "../huruf.ts"
import { B, type Cat, type Kaca, type Lubang, type Tukang } from "./tukang.ts"
import {
  aluminium, atapDatar, atapPelana, bingkai, dakBeton, isiAtap, jendela, kacaBiru, kacaGelap, kotakRing, kusenHitam, kusenPutih, putih, tiapMuka
} from "./unsur.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const gelapCadl = cat(0x2c3134, 0.1, B.polos, 0.6)

/** Labtek Biru: lorong terbuka di bawah balok kaca biru yang mukanya condong keluar, dengan kubah hitam di atapnya. */
export function heliks(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(9), H = 4.4, top = 14.2, p = cat(0xe3e1da, 0.45), k: Kaca = { w: 0x1a86b4, tirai: 0, nyala: 0.7, lantai: 3.2 }
  // ground floor: shops and stone-clad rooms on either side of a passage 7 m wide
  for (const s of [-1, 1]) {
    const y0 = s < 0 ? -ny + 0.6 : 3.6, y1 = s < 0 ? -3.6 : ny - 0.6
    tiapMuka(t, kotakRing(-ex + 2, y0, ex - 3.2, y1), (L, m) => {
      const l = m === "n" || m === "s" ? jendela(t, 0.6, L - 0.6, 0, 4.4, 2.6, 2.1, 3.2, kusenPutih, { kolom: 3 }) : [{ a: L * 0.2, b: L * 0.8, z0: 2.2, z1: 3.1, d: 0.1, kaca: kacaGelap, kusen: { cat: kusenPutih, kolom: 2 }, lt: 0 }]
      t.dinding(0, L, 0, H, p, l); t.kulit.kotak(0, -0.08, -0.2, L, 0, 1.95, { b: B.batubelah, w: 0x8a8d84, k: 0.4 }, "nk")
    })
  }
  t.pelat(kotakRing(-ex, -ny, ex, ny), H, H + 0.7, p, p, cat(0xcac9c3, 0.4))
  for (let i = 0; i < 7; i++) for (const y of [-3.2, 3.2]) t.kulit.silinder(-ex + 1.6 + (i * (2 * ex - 3.2)) / 6, y, 0, H, 0.42, 0.42, 16, cat(0xdedcd4, 0.4), false)
  for (const y of [-ny + 1.1, ny - 1.1]) for (const x of [-ex + 1.3, ex - 1.3]) t.kulit.silinder(x, y, 0, H, 0.5, 0.5, 16, cat(0xdedcd4, 0.4), false)
  for (let i = 0; i < 12; i++) t.rinci.kotak(-ex + 1 + i * 4.3, -ny + 0.4, H - 0.35, -ex + 1.3 + i * 4.3, ny - 0.4, H, p, "ank")
  tiapMuka(t, kotakRing(-ex + 0.4, -ny, ex - 0.4, ny), (L, s) => {
    if (s === "t" || s === "b") {
      // the end faces lean out: a grid of blue panes in white frames
      const m = 9, r = 5, l0 = H + 0.75, h = top - l0, c = 2.0
      const P = (u: number, v: number): V3 => [u * L, -(v * c), l0 + v * h]
      const [q0, q1, q2, q3] = [P(0, 0), P(1, 0), P(1, 1), P(0, 1)], cc: Cat = { b: 0, w: k.w, k: 0, m: 0.7, r: 0.5 }
      t.kaca.bidang([q0, q1, q2, q3], cc)
      for (let i = 0; i <= m; i++) t.kulit.balok([P(i / m, 0)[0], P(i / m, 0)[1] - 0.05, P(i / m, 0)[2]], [P(i / m, 1)[0], P(i / m, 1)[1] - 0.05, P(i / m, 1)[2]], 0.07, 0.09, kusenPutih, false)
      for (let i = 0; i <= r; i++) t.kulit.balok([0, P(0, i / r)[1] - 0.05, P(0, i / r)[2]], [L, P(0, i / r)[1] - 0.05, P(0, i / r)[2]], 0.09, 0.09, kusenPutih, true)
      for (const x of [0, L]) { const tri: Array<V3> = [[x, 0, l0], [x, -c, top], [x, 0, top]]; t.kulit.bidang(x ? tri.reverse() : tri, { b: B.polos, w: 0x2b7fa6, r: 0.4 }) }
      t.kulit.kotak(-0.15, -c - 0.25, top, L + 0.15, 0, top + 0.35, p, "n")
    } else t.dinding(0, L, H + 0.7, top + 0.35, p, [0, 1].flatMap((f) => jendela(t, 0.5, L - 0.5, H + 0.7 + f * 4.5, 3.6, 2.9, 0.9, 3.3, kusenPutih, { kolom: 3, baris: [0.6], d: 0.3, kaca: kacaBiru })))
  })
  atapDatar(t, kotakRing(-ex + 0.4, -ny, ex - 0.4, ny), top, 0.7, cat(0xb4b2ab, 0.5, B.spandek, 0.9, 0.2), p)
  // the dark dome over the double stair that gives the link its name
  const kubah: Array<Array<V3>> = []
  for (let i = 0; i <= 8; i++) { const g = (i / 8) * (Math.PI / 2); kubah.push(Array.from({ length: 25 }, (_, q): V3 => [-5.4 + Math.cos((q / 24) * 6.2832) * 3.7 * Math.cos(g), Math.sin((q / 24) * 6.2832) * 3.7 * Math.cos(g), top + 0.8 + Math.sin(g) * 2.1])) }
  t.kulit.kisi(kubah, { b: B.polos, w: 0x20262c, r: 0.3, m: 0.3 }); t.kulit.silinder(-5.4, 0, top, top + 0.85, 4.1, 4.1, 28, p)
  for (let q = 0; q < 12; q++) t.rinci.pipa(kubah.map((r) => { const v = r[q * 2]!; return [v[0], v[1], v[2] + 0.03] as V3 }), 0.05, 5, aluminium, false)
  isiAtap(t, 2, -5, ex - 3, 5, top, a, { toren: 1, ac: 5 })
}

/**
 * CADL: tujuh lantai putih. Lantai dasarnya terbuka di antara kolom dua warna, lima lantai atasnya terbungkus kisi mendatar
 * dalam rangka biru abu, sudut-sudutnya berbalkon, muka selatannya berceruk dalam dengan balok-balok putih. Semua tinggi
 * mutlak; ukurannya dari foto jalan (2025) dan foto udara miring peta ITB.
 */
export function cadl(t: Tukang, b: Building) {
  t.di(0, 0, 0, -t.alas)
  const j = t.kulit, a = seeded(b.id), Z = [14.75, 18.75, 22.95, 27.05, 31.15, 35.25, 39.35, 43.6] as const, X0 = -110.2, X1 = -78.5, Y0 = 288.6, Y1 = 347.2, e = 1.6, dasar = 13.4
  const d = cat(0xe9e8e3, 0.6), abu = cat(0x9aa2ad, 0.45, B.polos, 0.9, 0.1), kaki = cat(0x7b838d, 0.45), mint = cat(0xcfdcd5, 0.4), bilah = cat(0xb9b5aa, 0.7, B.polos, 0.9), terali = cat(0x4a433e, 0.35, B.polos, 0.8), kayu = cat(0x6d5a48, 0.3, B.kayu), F = 7
  const kacaD: Kaca = { w: 0x59636a, tirai: 0.3, nyala: 0.4, lantai: 4.1 }
  /** A small corner or side balcony: deep white edge, bellied dark bars. */
  const balkonKecil = (x0: number, x1: number, y0: number, y1: number, z: number, muka: string) => {
    j.kotak(x0, y0, z - 0.32, x1, y1, z + 0.3, d, "")
    const pagar = (p: V3, q: V3) => { t.jeruji(p, q, 0.95, terali, 0.13, 0.024) }
    if (muka.includes("s")) pagar([x0 + 0.05, y0 + 0.05, z + 0.3], [x1 - 0.05, y0 + 0.05, z + 0.3]); if (muka.includes("b")) pagar([x0 + 0.05, y0 + 0.05, z + 0.3], [x0 + 0.05, y1, z + 0.3]); if (muka.includes("t")) pagar([x1 - 0.05, y0 + 0.05, z + 0.3], [x1 - 0.05, y1, z + 0.3])
  }
  tiapMuka(t, kotakRing(X0 + e, Y0 + e, X1 - e, Y1 - e), (L, s) => {
    const m = s === "s" || s === "n" ? 6 : 12, p = L / m, ceruk = (i: number, f: number) => s === "s" && (i === 2 || i === 3) && f < F - 1, l: Array<Lubang> = []
    // open ground floor, two-tone columns, mint walls well inside
    if (s !== "n") t.dinding(3, L - 3, dasar, Z[1] - 0.3, mint, [...jendela(t, 3.4, L - 3.4, Z[0], p, p * 0.62, 0.3, 3, kusenPutih, { kolom: 5, baris: [0.25, 0.5, 0.75], d: 0.1, lewati: (i) => i % 3 === 0 })], 5.5)
    for (let i = 0; i <= m; i++) { const x = Math.min(L - 0.55, Math.max(0.55, i * p)); j.kotak(x - 0.55, 0, dasar, x + 0.55, 0.85, 17.7, kaki, "ak"); j.kotak(x - 0.55, 0, 17.7, x + 0.55, 0.85, Z[1], d, "ak") }
    j.bidang([[0, 6, Z[1] - 0.3], [L, 6, Z[1] - 0.3], [L, 0, Z[1] - 0.3], [0, 0, Z[1] - 0.3]], cat(0xc9c8c2, 0.4)); for (let i = 0; i <= m; i++) t.rinci.kotak(Math.min(L - 0.2, i * p), 0.85, Z[1] - 0.75, Math.min(L, i * p + 0.3), 5.5, Z[1] - 0.3, d, "a")
    for (const y of [2.2, 4]) t.rinci.balok([0.5, y, Z[1] - 0.62], [L - 0.5, y, Z[1] - 0.62], 0.07, 0.07, cat(0x8e4238, 0.3, B.polos), false)
    // second storey: a plain wall with windows, deep-set
    t.dinding(0, L, Z[1] - 0.3, Z[2], d, jendela(t, 0, L, Z[1], p, 1.7, 0.95, 3.05, kusenHitam, { kolom: 2, d: 0.35, kaca: kacaD, lewati: (i) => s === "s" && i >= m - 2 }).concat(s === "s" ? [{ a: L - 2 * p + 0.3, b: L - 2 * p + 1.6, z0: Z[1] + 0.9, z1: Z[2] - 0.75, d: 0.5, kaca: kacaD, kusen: { cat: kusenHitam, kolom: 1 }, lt: Z[1] }] : []))
    if (s === "s") { const c = cat(0x55606c, 0.2, B.polos, 0.6, 0.3); tulis(j, "CADL", L - 4.7, 21.15, 0.46, c, { font: "serif", rata: "tengah", tebal: 0.08, renggang: 0.14 }); tulis(j, "CENTER FOR ARTS", L - 4.7, 20.62, 0.27, c, { font: "serif", rata: "tengah", tebal: 0.05 }); tulis(j, "DESIGN AND LANGUAGE", L - 4.7, 20.2, 0.27, c, { font: "serif", rata: "tengah", tebal: 0.05 }) }
    for (let i = 0; i < m; i++) { t.talang(i * p + 0.85, dasar, Z[2] - 0.3, -0.02); if (a() < 0.4) t.ac(i * p + p * 0.75, Z[1] + 0.35, -0.02) }
    if (s === "n") return
    // ---- five storeys behind the louvres: a white wall with brown doors and windows, the gallery floor, the frame
    for (let f = 2; f < F; f++) for (let i = 0; i < m; i++) if (!ceruk(i, f)) { const x = i * p; l.push({ a: x + p * 0.22, b: x + p * 0.5, z0: Z[f]! + 0.95, z1: Z[f]! + 2.75, d: 0.12, kaca: kacaD, kusen: { cat: kayu, kolom: 2 }, lt: Z[f]! }, { a: x + p * 0.6, b: x + p * 0.79, z0: Z[f]! + 0.02, z1: Z[f]! + 2.35, d: 0.12, pintu: cat(0x7a5a3e, 0.3, B.papan) }) }
    const c0 = 2 * p, c1 = 4 * p
    if (s === "s") { t.dinding(0, c0, Z[2], Z[F], d, l.filter((q) => q.b < c0)); t.dinding(c1, L, Z[2], Z[F], d, l.filter((q) => q.a > c1)); t.dinding(c0, c1, Z[F - 1]!, Z[F], d, l.filter((q) => q.a > c0 && q.b < c1 && q.z0 > Z[F - 1]!)) } else t.dinding(0, L, Z[2], Z[F], d, l)
    for (let f = 2; f < F; f++) {
      const z = Z[f]!, buka = f < F - 1 && s === "s", ruas: ReadonlyArray<readonly [number, number]> = buka ? [[0, c0], [c1, L]] : [[0, L]]
      for (const [u, v] of ruas) { j.kotak(u, -e + 0.12, z - 0.3, v, 0, z, d, "n"); j.kotak(u, -e - 0.06, z - 0.36, v, -e + 0.2, z + 0.26, abu, "") }
      if (f === 2) for (let i = 0; i <= m; i++) j.balok([Math.min(L - 0.2, Math.max(0.2, i * p)), -e + 0.1, z - 0.42], [Math.min(L - 0.2, Math.max(0.2, i * p)), 0.1, z - 0.85], 0.34, 0.34, d)
      for (let i = 0; i < m; i++) {
        if (ceruk(i, f)) continue
        const x0 = i * p, x1 = x0 + p, zb = z + 0.3, za = f === F - 1 ? Z[F] - 0.05 : Z[f + 1]! - 0.4, kosong = s === "t" && i === 2 && f === F - 1
        if (kosong) { t.jeruji([x0 + 0.2, -e + 0.08, z + 0.26], [x1 - 0.2, -e + 0.08, z + 0.26], 0.95, terali, 0.13, 0.024); j.kotak(x0 + 0.3, -e, z + 0.45, x1 - 0.8, -e + 0.05, z + 0.95, cat(0xe9e9e6, 0.3, B.polos), ""); continue }
        for (let k = 0, n = Math.round((za - zb) / 0.185); k <= n; k++) { const zz = zb + ((za - zb) * k) / n; j.balok([x0 + 0.14, -e + 0.07, zz], [x1 - 0.14, -e + 0.07, zz], 0.055, 0.03, bilah, false) }
        t.rinci.kotak((x0 + x1) / 2 - 0.025, -e + 0.1, zb, (x0 + x1) / 2 + 0.025, -e + 0.15, za, abu, "ka")
      }
    }
    for (let i = 0; i <= m; i++) { const x = i * p; if (s === "s" && i === 3) j.kotak(x - 0.15, -e - 0.03, Z[F - 1]!, x + 0.15, -e + 0.17, Z[F], abu, "ka"); else j.kotak(x - 0.15, -e - 0.03, Z[2] - 0.36, x + 0.15, -e + 0.17, Z[F], abu, "a") }
    if (s !== "s") return
    // ---- the deep recess in the middle of the south face: thick white beams across an open gallery
    const D = 4.4
    for (const x of [c0, c1 - 1]) j.kotak(x, -0.12, Z[2] - 0.4, x + 1, 0.9, Z[F - 1]!, d, "ka")
    j.bidang([[c0, D, Z[F - 1]! - 0.3], [c1, D, Z[F - 1]! - 0.3], [c1, -e + 0.1, Z[F - 1]! - 0.3], [c0, -e + 0.1, Z[F - 1]! - 0.3]], cat(0xd9d8d2, 0.4)); for (const x of [c0 + 0.1, (c0 + c1) / 2 - 0.2, c1 - 0.5]) j.kotak(x, -e + 0.2, Z[F - 1]! - 0.72, x + 0.4, D, Z[F - 1]! - 0.3, d, "a")
    t.dalam(c0, 0, Math.PI / 2, 0, () => t.dinding(0, D, Z[1], Z[F - 1]!, mint)); t.dalam(c1, D, -Math.PI / 2, 0, () => t.dinding(0, D, Z[1], Z[F - 1]!, d))
    t.dinding(c0, c1, Z[1], Z[F - 1]!, d, [1, 2, 3, 4, 5].flatMap((f): Array<Lubang> => [{ a: c0 + 0.5, b: c0 + 3.4, z0: Z[f]! + 0.05, z1: Z[f]! + 3.1, d: 1.6, kaca: { ...kacaD, w: 0x3c4a4c }, kusen: { cat: kusenHitam, kolom: 3, baris: [0.72] }, lt: Z[f]!, tepi: mint }, { a: c1 - 2.5, b: c1 - 1.4, z0: Z[f]! + 1.2, z1: Z[f]! + 2.4, d: 0.15, kaca: kacaD, kusen: { cat: kusenHitam, kolom: 2 }, lt: Z[f]! }]), D)
    for (let f = 2; f < F - 1; f++) {
      const z = Z[f]!; j.kotak(c0 + 0.95, -0.06, z - 0.55, c1 - 0.95, 0.5, z + 0.45, d, ""); j.kotak(c0, 0.5, z - 0.25, c1, D, z, d, ""); t.rinci.kotak(c0 + 3.9, D - 0.05, z + 0.4, c1 - 2.9, D, z + 0.48, cat(0xd2d1cb, 0.5), "n"); t.rinci.kotak(c0 + 3.9, D - 0.05, z + 2.9, c1 - 2.9, D, z + 2.98, cat(0xd2d1cb, 0.5), "n")
      balkonKecil(c0 + 0.02, c0 + 1.35, -e + 0.02, 0, z, "st"); balkonKecil(c1 - 1.35, c1 - 0.02, -e + 0.02, 0, z, "sb"); t.ac(c0 + 1.9, z + 0.5, D - 0.02)
    }
    j.kotak(c0 + 0.95, -0.06, Z[2] - 0.7, c1 - 0.95, 0.5, Z[2] - 0.5, d, "")
  })
  // ---- corners: a white column behind a square balcony on every floor
  for (const [x, y, sx, sy] of [[X1, Y0, 1, -1], [X0, Y0, -1, -1], [X1, Y1, 1, 1], [X0, Y1, -1, 1]] as const) {
    const u0 = Math.min(x, x - sx * e), u1 = Math.max(x, x - sx * e), v0 = Math.min(y, y - sy * e), v1 = Math.max(y, y - sy * e)
    for (let f = 2; f < F; f++) {
      const z = Z[f]!; j.kotak(u0, v0, z - 0.36, u1, v1, z + 0.3, d, "")
      const px = x - sx * 0.05, py = y - sy * 0.05; t.jeruji([u0 + 0.05, py, z + 0.3], [u1 - 0.05, py, z + 0.3], 0.95, terali, 0.13, 0.024); t.jeruji([px, v0 + 0.05, z + 0.3], [px, v1 - 0.05, z + 0.3], 0.95, terali, 0.13, 0.024)
      t.rinci.silinder((u0 + u1) / 2, (v0 + v1) / 2, z - 0.5, z - 0.36, 0.11, 0.11, 10, cat(0x8f9090, 0.2, B.polos)); if (f === 2) j.balok([x - sx * 0.2, y - sy * 0.2, z - 0.4], [x - sx * 1.7, y - sy * 1.7, z - 0.95], 0.4, 0.36, d)
    }
  }
  // ---- north side: a blank wall of white ledges, the stair shaft in the middle, slots in the set-back top floor
  const N = Y1 - e, tx0 = -97.6, tx1 = -90
  t.dalam(X1 - e, N, Math.PI, 0, () => {
    const L = X1 - X0 - 2 * e, u = (x: number) => X1 - e - x, l: Array<Lubang> = []
    for (let f = 2; f < F - 1; f++) for (const [x0, x1] of [[0.6, u(tx1) - 1.6], [u(tx0) + 1.6, L - 0.6]] as const) { l.push({ a: x0, b: x1, z0: Z[f]! + 1.5, z1: Z[f]! + 3.1, d: 0.25, kaca: kacaD, kusen: { cat: kusenHitam, kolom: 6, baris: [0.5] }, lt: Z[f]! }); j.kotak(x0 - 0.6, -e + 0.1, Z[f]! - 0.35, x1 + 0.3, 0, Z[f]! + 1.25, d, "nk"); j.bidang([[x0 - 0.6, 0, Z[f]! - 0.35], [x1 + 0.3, 0, Z[f]! - 0.35], [x1 + 0.3, -e + 0.1, Z[f]! - 0.35], [x0 - 0.6, -e + 0.1, Z[f]! - 0.35]], cat(0xc9c8c2, 0.5)) }
    for (let f = 2; f < F - 1; f++) for (const x of [u(tx1) - 1.3, u(tx0) + 0.2]) l.push({ a: x, b: x + 1.1, z0: Z[f]! + 0.1, z1: Z[f]! + 2.3, d: 0.8, kaca: { ...kacaD, w: 0x2d3336 }, kusen: { cat: kusenHitam, kolom: 1 }, lt: Z[f]! })
    t.dinding(0, L, Z[2], Z[F - 1]!, d, l)
    j.kotak(u(tx1), -3.2, dasar, u(tx0), 0, Z[F - 1]! - 0.9, d, "nk"); for (let f = 1; f < F - 1; f++) j.kotak(u(tx1) + 2.3, -3.22, Z[f]! + 1.9, u(tx0) - 2, -3.19, Z[f]! + 2.15, gelapCadl, "")
    // top floor: ten slots on either side of a sheltered terrace, a wide ledge in front
    const y = 0, sl: Array<Lubang> = []
    for (const x of [u(-82.3), u(-99.8)]) for (let i = 0; i < 10; i++) sl.push({ a: x + i * 0.645, b: x + i * 0.645 + 0.36, z0: Z[F - 1]! + 0.4, z1: Z[F] - 0.4, d: 0.5, kaca: { ...kacaD, w: 0x2b3134 }, kusen: { cat: kusenHitam, kolom: 1 }, lt: Z[F - 1]! })
    sl.push({ a: u(tx1) + 0.3, b: u(tx0) - 0.3, z0: Z[F - 1]! + 1.2, z1: Z[F] - 0.5, d: 2.2, kaca: { ...kacaD, w: 0x4b5557 }, kusen: { cat: kusenPutih, kolom: 5 }, lt: Z[F - 1]!, tepi: d })
    t.dinding(1.4, L - 1.4, Z[F - 1]!, Z[F], d, sl, y); for (const x of [1.4, L - 1.4]) j.kotak(x - 0.06, y, Z[F - 1]!, x + 0.06, y + 6, Z[F], d, "ka")
    j.bidang([[-e, -e - 0.1, Z[F - 1]! + 0.06], [L + e, -e - 0.1, Z[F - 1]! + 0.06], [L + e, 0, Z[F - 1]! + 0.06], [-e, 0, Z[F - 1]! + 0.06]], cat(0x8d8c86, 0.9, B.dak)); j.kotak(-e, -e - 0.12, Z[F - 1]! - 0.45, L + e, 0, Z[F - 1]! + 0.05, d, "a")
  })
  // ---- roof: a deep white rim, dark deck, the raised pale strip with its skylight
  const r = kotakRing(X0 - 0.25, Y0 - 0.25, X1 + 0.25, Y1 + 0.25), gravel = cat(0xb7ac97, 0.95, B.dak)
  t.pelat(r, Z[F] - 0.05, 44.2, d, d, d, null); t.kulit.poligon(insetRing(r, 0.75), 44.24, cat(0x55554c, 0.95, B.dak)); t.tembok(insetRing(r, 0.7), 44.2, 45.2, d, true); t.tembok(r, 44.2, 45.2, d); t.kulit.poligon(r, 45.2, cat(0xf1f0ec, 0.45), false, insetRing(r, 0.7))
  j.kotak(-100.8, 293.6, 44.2, -88.4, 341.8, 45.75, d, "k"); j.poligon(kotakRing(-100.8, 293.6, -88.4, 341.8), 45.76, gravel); j.kotak(-98.6, 290.6, 44.2, -90.2, 293.6, 45.4, d, "k"); j.poligon(kotakRing(-98.6, 290.6, -90.2, 293.6), 45.41, gravel)
  for (const [x0, y0, x1, y1] of [[-99.8, 295, -99.6, 340.8], [-89.6, 295, -89.4, 340.8], [-99.8, 340.6, -89.4, 340.8], [-99.8, 295, -89.4, 295.2]] as const) t.rinci.kotak(x0, y0, 45.76, x1, y1, 45.8, cat(0x9b9180, 0.8, B.dak), "k")
  j.kotak(-97, 317.4, 45.75, -91.6, 323.6, 46.1, cat(0xdedfdc, 0.5), "k"); for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) j.kotak(-96.8 + k * 2.65, 317.65 + i * 1.47, 46.1, -94.45 + k * 2.65, 318.95 + i * 1.47, 46.16, cat(0x7e8c92, 0.4, B.polos, 0.35), "k"); j.kotak(-94.4, 317.2, 46.1, -94.1, 323.8, 46.3, putih, "k")
  j.poligon(kotakRing(-99.4, 326.4, -94.4, 337), 45.79, cat(0x77756d, 0.9, B.dak)); const tb = cat(0x3f97cf, 0.35, B.polos, 0.6); j.kotak(-88, 297.2, 44.24, -84.4, 303, 44.7, cat(0x9a9d9c, 0.6, B.beton), "k"); for (const [x, y] of [[-87.1, 298.4], [-85.3, 298.4], [-87.1, 300.2], [-85.3, 300.2], [-87.1, 302]] as const) { j.silinder(x, y, 44.7, 46.2, 0.8, 0.8, 16, tb, false); j.silinder(x, y, 46.2, 46.45, 0.8, 0.24, 16, tb); for (let k = 0; k < 4; k++) t.rinci.silinder(x, y, 44.95 + k * 0.32, 45.02 + k * 0.32, 0.83, 0.83, 16, tb, false) }
  isiAtap(t, -108, 292, -102, 344, 44.24, a, { toren: 0, ac: 5 }); isiAtap(t, -87, 306, -80, 344, 44.24, a, { toren: 0, ac: 4 })
  for (let i = 0; i < 9; i++) { t.rinci.silinder(X1 + 0.05, Y0 + 4 + i * 6.6, 45.2, 46.5, 0.018, 0.01, 5, aluminium); t.rinci.silinder(X0 - 0.05, Y0 + 4 + i * 6.6, 45.2, 46.5, 0.018, 0.01, 5, aluminium) }
}
/** Rumah pompa di samping menara air: atap asbes landai; gubuk abu-abu dan atap biru di timurnya. */
export function rumahPompa(t: Tukang) {
  const dinding = cat(0xd9d6cb, 0.8), asbes = cat(0xb4ada0, 0.75, B.seng, 1.1), tua = cat(0x72777a, 0.7, B.seng), biru = cat(0x86a9b8, 0.6, B.spandek), isi = (L: number) => jendela(t, 0.5, L - 0.5, 0, 2.6, 1.2, 0.9, 2.1, kusenPutih, { kolom: 2 })
  for (const [x0, y0, x1, y1, h, p, w, atap] of [[43.8, 377.5, 57.2, 383.7, 3, 4.2, 0.4, asbes], [73.6, 375.2, 78.2, 379.4, 2.7, 3.7, 0.35, tua], [74, 371.4, 77.2, 374.4, 2.3, 2.7, 0.2, biru]] as const) {
    t.di(0, 0, 0, 0); tiapMuka(t, kotakRing(x0, y0, x1, y1), (L) => t.dinding(0, L, -0.4, h, dinding, isi(L))); t.di(0, 0, 0, 0); atapPelana(t, x0, y0, x1, y1, h, p, w, "x", atap, putih, dinding)
  }
}

/** Kanopi lipat di taman utara: dua bidang putih yang bertemu di bubungan miring, di atas tiang baja. */
export function kanopiLipat(t: Tukang) {
  const seng2 = cat(0xe4dccd, 0.5, B.spandek), alas = cat(0xc9c6bd, 0.3, B.spandek), P: ReadonlyArray<V3> = [[43, 388.6, 3], [46.4, 384.7, 2.9], [58.4, 384.9, 3.7], [55.6, 394.2, 3], [46.3, 391, 4.9]], tiang = cat(0x9aa0a3, 0.4, B.polos, 0.6, 0.4)
  t.di(0, 0, 0, 0)
  for (const q of [[P[0]!, P[1]!, P[2]!, P[4]!], [P[4]!, P[2]!, P[3]!]]) { t.kulit.bidang(q, seng2); t.kulit.bidang([...q].reverse().map(([x, y, z]): V3 => [x, y, z - 0.03]), alas) }
  t.kulit.balok([P[4]![0], P[4]![1], P[4]![2] + 0.04], [P[2]![0], P[2]![1], P[2]![2] + 0.04], 0.3, 0.05, putih)
  for (const [x, y, z] of P) t.kulit.silinder(x + (50 - x) * 0.05, y + (389 - y) * 0.05, -0.4, z - 0.02, 0.06, 0.06, 10, tiang)
  t.pelat([[43.6, 388.4], [46.6, 385.1], [57.8, 385.3], [55.3, 393.6], [46.6, 390.6]], -0.5, 0.04, { b: B.keramik, w: 0x9b958a, k: 0.5 }, dakBeton, null)
}
