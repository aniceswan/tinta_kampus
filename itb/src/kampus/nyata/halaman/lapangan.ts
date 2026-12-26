/** Kompleks olahraga Saraga: lari, bola, tenis, basket, futsal, renang. Lapangan di selatan Campus Center Barat ada di lapangan-tengah.ts. */
import type { Xy } from "../../types.ts"
import { balaiLengkung } from "../gedung/barat.ts"
import { B, betonAbu, type Cat, type Lubang, type V3 } from "../gedung/tukang.ts"
import { kacaGelap } from "../gedung/unsur.ts"
import { kolam } from "./poros.ts"
import { catPutih, type Lahan } from "./lahan.ts"
import type { LapisTanah } from "../tanah.ts"

const cat = (w: number, k = 0.35, r = 1): Cat => ({ b: B.lintasan, w, k, r })
const biruL = cat(0x3b5079), biruTenis = cat(0x44598c), biruFutsal = cat(0x33485e), merahL = cat(0x8c4244), hijauL = cat(0x35684a), batas: Cat = { b: B.polos, w: 0xe6e5df, k: 0.35, r: 0.9 }
/** Merah bata di sekeliling lapangan basket dan voli di selatan Campus Center Barat. */
export const merahTengah = cat(0x9c5650)
const baja: Cat = { b: B.polos, w: 0xc9ccce, k: 0.3, r: 0.6, m: 0.5 }, biruBesi: Cat = { b: B.polos, w: 0x24508c, k: 0.3, r: 0.7 }, betonTua: Cat = { b: B.beton, w: 0xa7a196, k: 0.7 }

/** Koral sikat abu tua: kerikil halus yang permukaannya disikat sampai terlihat. */
const KORAL: Cat = { b: B.aspal, w: 0x67645d, k: 0.45, r: 0.95 }

/** Warna permukaan menurut lapis dan letaknya (dipanggil saat tanah dibangun): lapangan, lintasan, dek kolam, tanah gawang. */
export function warnaLapangan(l: LapisTanah, x: number, y: number): Cat | null {
  if (l === "trek") return { b: B.tanah, w: 0xb9824f, k: 0.12 }
  if (l === "tanah") return x > -122 && x < -22 && y > 455 && y < 640 ? { b: B.tanah, w: 0x9c7650, k: 0.2 } : null
  if (l === "trotoar") return x < -120 && y > 460 ? { b: B.beton, w: 0xa39d90, k: 0.6 } : null
  // the axis from the Soekarno monument to Plaza Widya is washed gravel, not cut stone (photo of Labtek VIII)
  if (l === "andesit") return y > 18 && y < 126 && Math.abs(x) < 30 ? KORAL : null
  // the floor under the gate's pergolas is dark with moss and dripping water
  if (l === "paving") return x > -20 && x < 16 && y > -147 && y < -123 ? { b: B.beton, w: 0x4b4843, k: 0.6 } : null
  // Taman Ganesha: brownish blocks on its walks, an old, sun-bleached lawn inside the round hedge
  if (y < -240 && y > -385 && x > -30 && x < 42) {
    if (l === "conblock") return { b: B.conblock, w: 0x8c7a6d, k: 0.45 }
  }
  // walks behind the tribunes and in the yard of the commercial hall: brown brick down to the white stair, pale slabs elsewhere
  if (l === "conblock" && y < -20 && y > -128) {
    if (y > -32 && x > -39.76 && x < -36.44) return { b: B.conblock, w: 0x64483d, k: 0.5 }
    if ((y > -32 && ((x > -57 && x < -36) || (x > 20 && x < 38.5) || (x > 56 && x < 64.2))) || (y < -100 && x > 41 && x < 57)) return { b: B.beton, w: 0xb0a794, k: 0.6 }
  }
  if (l !== "lapangan") return null
  if (y < -20) return x < -39 && y < -86 ? { b: B.conblock, w: 0x64554c, k: 0.5 } : x < 0 ? merahTengah : { b: B.paving, w: 0x6d6462, k: 0.5 }
  // on the complex's own grid, turned 0.9 degrees
  if (x < -120) { const v = y + (x + 72.35) * 0.0157; return v > 585.7 || v < 508.65 ? hijauL : merahL }
  if (x < 14 && y > 514) return biruFutsal
  return null
}

/** Seluruh kompleks tergambar pada satu kisi yang terputar 0,9° searah jarum jam (angkanya sama dengan sg() di alat-itb/tapak.py). */
const PUSAT: Xy = [-72.35, 547.85], PUTAR = (-0.9 * Math.PI) / 180
/** Lantai dek kolam: satu lantai di atas jalan dan parkir di timurnya. */
const DEK = 0.5, TANAH_TIMUR = -2.4

export function lapangan(l: Lahan) {
  l.terputar(...PUSAT, PUTAR, () => saraga(l))
}
function saraga(l: Lahan) {
  const t = l.t, L = "lapangan" as const
  const garis = (p: ReadonlyArray<Xy>, w = 0.05) => l.garis(p, w, batas, null, { lapis: L, dz: 0.012 })
  const kotak = (x0: number, y0: number, x1: number, y1: number, w = 0.05) => garis([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], w)
  const lengkung = (x: number, y: number, r: number, a0: number, a1: number) => l.busur(x, y, r, 0.05, batas, a0, a1, { lapis: L, dz: 0.012 })
  const isi = (x0: number, y0: number, x1: number, y1: number, c: Cat) => l.persegi(x0, y0, x1, y1, c, { lapis: L, dz: 0.006 })
  /** Lapangan basket memanjang utara-selatan dengan dua ring. */
  const basket = (x: number, y: number, w = 14.6, h = 25.6, c: Cat = biruL) => {
    const X0 = x - w / 2, X1 = x + w / 2, Y0 = y - h / 2, Y1 = y + h / 2
    isi(X0, Y0, X1, Y1, c); kotak(X0, Y0, X1, Y1); garis([[X0, y], [X1, y]]); lengkung(x, y, 1.8, 0, Math.PI * 2)
    for (const s of [-1, 1]) {
      const e = s < 0 ? Y0 : Y1, d = (v: number) => e - s * v
      garis([[x - 2.45, e], [x - 2.45, d(5.8)], [x + 2.45, d(5.8)], [x + 2.45, e]]); lengkung(x, d(5.8), 1.8, 0, Math.PI * 2); const R = Math.min(6.75, w / 2 - 0.6); lengkung(x, d(1.575), R, s < 0 ? 0 : Math.PI, s < 0 ? Math.PI : Math.PI * 2); lengkung(x, d(1.575), 1.25, s < 0 ? 0 : Math.PI, s < 0 ? Math.PI : Math.PI * 2)
      // the hoop: a trussed white post outside the line, its arm, board and ring
      const T = l.di(x, e, s < 0 ? 0 : Math.PI), j = T.kulit, z = 3.05
      for (const u of [-0.22, 0.22]) { j.balok([u, -1.5, -0.1], [u, -1.25, 3.0], 0.09, 0.09, catPutih, false); j.balok([u, -1.25, 3.0], [u, 0.95, z + 0.35], 0.07, 0.07, catPutih, false); j.balok([u, -1.4, 1.9], [u, 0.95, z + 0.15], 0.05, 0.05, catPutih, false) }
      for (let i = 0; i < 6; i++) T.rinci.balok([-0.22, -1.5 + i * 0.05, 0.2 + i * 0.5], [0.22, -1.48 + i * 0.05, 0.6 + i * 0.5], 0.03, 0.03, catPutih, false)
      j.kotak(-0.9, 1.0, z - 0.15, 0.9, 1.04, z + 0.9, { b: B.polos, w: 0xe7e9ea, k: 0.25, r: 0.5 }, ""); T.rinci.kotak(-0.3, 1.04, z + 0.02, 0.3, 1.05, z + 0.07, { b: B.polos, w: 0xb5302a }, "s"); T.rinci.kotak(-0.3, 1.04, z + 0.45, 0.3, 1.05, z + 0.5, { b: B.polos, w: 0xb5302a }, "s")
      T.kulit.pipa(Array.from({ length: 17 }, (_, i): V3 => [Math.cos((i / 16) * 6.283) * 0.23, 1.33 + Math.sin((i / 16) * 6.283) * 0.23, z]), 0.012, 5, { b: B.polos, w: 0xc8442a, r: 0.6 }, false)
      for (let i = 0; i < 10; i++) { const g = (i / 10) * 6.283; T.rinci.balok([Math.cos(g) * 0.23, 1.33 + Math.sin(g) * 0.23, z], [Math.cos(g + 0.5) * 0.14, 1.33 + Math.sin(g + 0.5) * 0.14, z - 0.4], 0.008, 0.008, catPutih, false) }
    }
  }
  const jaringNet = (x0: number, y0: number, x1: number, y1: number, h: number, tinggi: number) => {
    const T = l.di((x0 + x1) / 2, (y0 + y1) / 2, Math.atan2(y1 - y0, x1 - x0)), D = Math.hypot(x1 - x0, y1 - y0) / 2
    for (const s of [-1, 1]) T.kulit.silinder(s * (D + 0.45), 0, -0.1, h + 0.05, 0.045, 0.045, 10, catPutih); T.kulit.kotak(-D - 0.45, -0.012, h - 0.06, D + 0.45, 0.012, h, catPutih, "")
    for (let z = h - tinggi; z < h; z += 0.1) T.rinci.kotak(-D - 0.45, -0.003, z, D + 0.45, 0.003, z + 0.008, { b: B.polos, w: 0x2a2c2c }, "kbt"); for (let x = -D - 0.4; x < D + 0.45; x += 0.1) T.rinci.kotak(x, -0.003, h - tinggi, x + 0.008, 0.003, h, { b: B.polos, w: 0x2a2c2c }, "ka")
  }
  const tenis = (x: number, y: number) => { isi(x - 5.5, y - 11.9, x + 5.5, y + 11.9, biruTenis); kotak(x - 5.485, y - 11.885, x + 5.485, y + 11.885); for (const s of [-4.115, 4.115]) garis([[x + s, y - 11.885], [x + s, y + 11.885]]); for (const s of [-6.4, 6.4]) garis([[x - 4.115, y + s], [x + 4.115, y + s]]); garis([[x, y - 6.4], [x, y + 6.4]]); jaringNet(x - 5.485, y, x + 5.485, y, 1.05, 0.95) }
  const tiangLampu = (x: number, y: number, h: number, arah: number, n: number) => { const T = l.di(x, y, arah), j = T.kulit; j.silinder(0, 0, -0.2, h, 0.13, 0.075, 12, baja, false); j.kotak(-0.24, -0.24, -0.1, 0.24, 0.24, 0.25, betonAbu); j.balok([-n * 0.32, 0, h], [n * 0.32, 0, h], 0.08, 0.08, baja); for (let i = 0; i < n; i++) { const u = (i - (n - 1) / 2) * 0.62; j.bidang([[u - 0.25, -0.06, h - 0.12], [u + 0.25, -0.06, h - 0.12], [u + 0.25, -0.24, h + 0.22], [u - 0.25, -0.24, h + 0.22]], { b: B.polos, w: 0xf2f0e6, r: 0.3, e: 1 }); j.kotak(u - 0.26, -0.06, h - 0.12, u + 0.26, 0.04, h + 0.2, { b: B.polos, w: 0x4b4f52, k: 0.2 }, "s") } }

  // ------------------------------------------------ Saraga: courts west of the track, all measured in the aerial image
  tenis(-154.8, 606.2); tenis(-139.3, 606.4); tenis(-153.4, 491.1); tenis(-138.2, 491.3)
  basket(-157.6, 568.2, 14.7, 28.8); basket(-139.3, 568.2, 14.7, 28.8); basket(-157, 526.4, 14.7, 28.8); basket(-138.8, 526.4, 14.7, 28.8)
  for (const [x0, y0, x1, y1] of [[-167.7, 586.2, -129.7, 625.1], [-167.1, 550.3, -129.4, 585.2], [-167.2, 508.9, -129.4, 542], [-167.2, 469.9, -129.4, 508.4]] as const)
    for (const [p, q] of [[[x0, y0], [x0, y1]], [[x1, y0], [x1, y1]], [[x0, y1], [x1, y1]], [[x0, y0], [x1, y0]]] as const) pagarKawat(l, p, q, 3.4, p[1] === q[1])
  for (const [x, y] of [[-148, 625.7], [-148, 585.7], [-148, 546], [-148, 508.65], [-148, 469.3]] as const) { tiangLampu(x, y, 11, 0, 4); tiangLampu(x, y, 11, Math.PI, 4); l.terang(x, y, 11, 26, 0.9, 0xfff2dc) }
  {
    // the walk between the courts and the track stands on a retaining wall, a rail along its edge
    const zb = l.medan(-140, 540), za = l.medan(-124.5, 540) + 0.12
    l.di(0, 0, 0, 0); t.kulit.kotak(-129.2, 466.8, zb - 0.4, -124.9, 627.2, za, betonTua); t.kulit.kotak(-129.2, 466.8, za, -128.95, 627.2, za + 0.42, betonTua)
    t.terali([-129.08, 467, za + 0.42], [-129.08, 627, za + 0.42], 0.7, biruBesi, 2, 2.6, 0.03)
    // two flights go down to the strip between the basketball courts
    for (const s of [-1, 1]) t.dalam(-129.2, 546.85 + s * 1.9, Math.PI / 2, 0, () => t.tangga(-1, 1, 0, zb + 0.1, za, betonTua, 0.3))
    for (const y of [484, 505, 526, 566, 590, 611]) { const T = l.di(-125.5, y, Math.PI / 2, za); T.kulit.kotak(-1, -0.22, 0.38, 1, 0.22, 0.46, betonTua, ""); for (const e of [-0.8, 0.8]) T.kulit.kotak(e - 0.09, -0.18, 0, e + 0.09, 0.18, 0.38, betonTua, "ak") }
  }
  // ------------------------------------------------ futsal courts with badminton painted on them
  const bulu = (x: number, y: number, dasar: Cat | null, pita: Cat | null, y0: number, y1: number) => {
    if (dasar) isi(x - 3.05, y - 6.7, x + 3.05, y + 6.7, dasar)
    if (pita) l.persegi(x - 3.05, y + y0, x + 3.05, y + y1, pita, { lapis: L, dz: 0.009 })
    kotak(x - 3.05, y - 6.7, x + 3.05, y + 6.7, 0.04); for (const v of [-2.59, 2.59]) garis([[x + v, y - 6.7], [x + v, y + 6.7]], 0.04); for (const v of [-5.94, -1.98, 1.98, 5.94]) garis([[x - 3.05, y + v], [x + 3.05, y + v]], 0.04)
    for (const s of [-1, 1]) garis([[x, y + s * 1.98], [x, y + s * 6.7]], 0.04)
  }
  const lila = cat(0xa39db4), merahB = cat(0x9a3f42)
  for (const [x, y, w, h] of [[1.6, 581.6, 18.8, 38.8], [1.6, 538.2, 18.8, 37.6]] as const) {
    kotak(x - w / 2, y - h / 2, x + w / 2, y + h / 2, 0.08); garis([[x - w / 2, y], [x + w / 2, y]], 0.08); lengkung(x, y, 3, 0, Math.PI * 2)
    for (const s of [-1, 1]) {
      const e = y + (s * h) / 2; l.busur(x, e, 6, 0.08, batas, s < 0 ? 0 : Math.PI, s < 0 ? Math.PI : Math.PI * 2, { lapis: L, dz: 0.012 })
      // small steel goals with nets
      const T = l.di(x, e, s < 0 ? Math.PI : 0), j = T.kulit, p: Cat = { b: B.polos, w: s < 0 ? 0xd8d9d6 : 0xe2e2de, k: 0.3, r: 0.7 }
      for (const u of [-1.54, 1.54]) { j.kotak(u - 0.04, -0.04, 0, u + 0.04, 0.04, 2.04, p, "k"); j.balok([u, 0, 2], [u, 0.5, 1.95], 0.05, 0.05, p, false); j.balok([u, 0.5, 1.95], [u, 1, 0.03], 0.05, 0.05, p, false) }
      j.kotak(-1.58, -0.04, 1.96, 1.58, 0.04, 2.04, p, ""); j.balok([-1.54, 1, 0.04], [1.54, 1, 0.04], 0.05, 0.05, p)
      for (let u = -1.5; u <= 1.5; u += 0.15) { T.rinci.balok([u, 0.5, 1.95], [u, 1, 0.04], 0.006, 0.006, p, false); T.rinci.balok([u, 0, 2], [u, 0.5, 1.95], 0.006, 0.006, p, false) } for (let i = 1; i < 12; i++) { const f = i / 12; T.rinci.balok([-1.54, 0.5 + 0.5 * f, 1.95 * (1 - f)], [1.54, 0.5 + 0.5 * f, 1.95 * (1 - f)], 0.006, 0.006, p, false) }
    }
  }
  for (const x of [-3.7, 6.7]) { bulu(x, 592.2, lila, merahB, -2, 2.2); bulu(x, 571, lila, merahB, -2, 2) }
  for (const x of [-3.7, 6.7]) { bulu(x, 548.6, null, lila, -2.25, 2.35); bulu(x, 527.8, null, lila, -2.3, 2.7) }
  for (const [p, q] of [[[-9.8, 517.4], [-9.8, 602]], [[13.2, 517.4], [13.2, 602]], [[-9.8, 602], [13.2, 602]], [[-9.8, 559.6], [13.2, 559.6]]] as const) pagarKawat(l, p, q, 4.2, p[1] === q[1])
  for (const y of [519, 538, 559.6, 580, 601]) for (const [x, h] of [[-10.6, -Math.PI / 2], [13, Math.PI / 2]] as const) { tiangLampu(x, y, 9.5, h, 2); if (y > 530 && y < 590) l.terang(1.3, y, 9, 20, 0.7, 0xf4f4ff) }
  {
    // roofed stand between the courts and the pools: seven tiers take up the three metres of slope
    const zb = l.medan(3, 560), za = DEK, m = 7, h = (za - zb) / m, y0 = 518.2, y1 = 596.2, atap: Cat = { b: B.spandek, w: 0xa7a59a, k: 0.55 }
    l.di(0, 0, 0, 0); for (let i = 0; i < m; i++) t.kulit.kotak(13.6 + i * 0.66, y0, zb - 0.3, 18.7, y1, zb + (i + 1) * h, betonTua)
    for (let y = y0 + 0.6; y <= y1 - 0.5; y += 5.55) { t.kulit.kotak(18.3, y - 0.09, za, 18.48, y + 0.09, za + 2.7, baja, "ak"); t.kulit.kotak(14.7, y - 0.09, zb + 2 * h, 14.88, y + 0.09, za + 3.15, baja, "ak"); t.kulit.balok([13.9, y, za + 3.12], [18.9, y, za + 2.7], 0.12, 0.22, baja); for (const f of [0.25, 0.5, 0.75]) t.rinci.balok([14.8 + f * 3.5, y, za + 3.02 - f * 0.3], [14.8 + (f - 0.12) * 3.5, y, za + 2.6 - f * 0.3], 0.04, 0.04, baja, false) }
    t.kulit.bidang([[13.7, y0, za + 3.3], [18.95, y0, za + 2.86], [18.95, y1, za + 2.86], [13.7, y1, za + 3.3]], atap, true); t.kulit.bidang([[18.95, y0, za + 2.82], [13.7, y0, za + 3.26], [13.7, y1, za + 3.26], [18.95, y1, za + 2.82]], { ...atap, w: 0x8a8d88 }, true)
    t.kulit.balok([13.7, y0, za + 3.26], [13.7, y1, za + 3.26], 0.05, 0.18, { b: B.polos, w: 0x39527a, k: 0.4 }); t.terali([18.6, y0, za], [18.6, y1, za], 1, baja, 3, 2.8, 0.03)
    for (const y of [528, 545, 562, 579, 591]) for (let i = 0; i < m * 2; i++) t.rinci.kotak(13.3 + i * 0.33, y - 0.6, zb, 13.63 + i * 0.33, y + 0.6, zb + ((i + 1) * h) / 2, { b: B.beton, w: 0xc3bcab, k: 0.6 }, "k")
  }
  // ------------------------------------------------ the football field inside the clay track, goals as they stand in the image
  {
    const cx = -72.7, f = (p: ReadonlyArray<Xy>, w = 0.1) => l.garis(p, w, { ...batas, w: 0xb9bfa8, k: 0.9 }, null, { lapis: "rumput", dz: 0.02 }), X = 34, Y0 = 494.7, Y1 = 600.2, yc = (Y0 + Y1) / 2, k = (x0: number, a0: number, x1: number, a1: number) => f([[x0, a0], [x1, a0], [x1, a1], [x0, a1], [x0, a0]])
    k(cx - X, Y0, cx + X, Y1); f([[cx - X, yc], [cx + X, yc]]); l.busur(cx, yc, 9.15, 0.1, { ...batas, w: 0xb9bfa8, k: 0.9 }, 0, 6.2832, { lapis: "rumput", dz: 0.02 }); for (const s of [-1, 1]) { const e = s < 0 ? Y0 : Y1; k(cx - 20.15, s < 0 ? e : e - 16.5, cx + 20.15, s < 0 ? e + 16.5 : e); k(cx - 9.16, s < 0 ? e : e - 5.5, cx + 9.16, s < 0 ? e + 5.5 : e) }
    gawang(l, -72.7, 600.3, 0); gawang(l, -72.7, 494.5, Math.PI)
    for (const [x, y, h] of [[-63, 606.4, 0], [-52, 606.5, 0.03], [-44, 606.7, -0.04], [-97, 484.5, 3.1], [-67, 485.3, 3.14], [-52, 485.5, 3.2]] as const) gawang(l, x, y, h, 0.8)
    // the clay's inner edge is held by a low kerb
    const tepi: Array<Xy> = []; for (let i = 0; i <= 40; i++) { const g = (i / 40) * Math.PI; tepi.push([-72.35 + Math.cos(g) * 38.05, 588.4 + Math.sin(g) * 38.05]) } for (let i = 0; i <= 40; i++) { const g = Math.PI + (i / 40) * Math.PI; tepi.push([-72.35 + Math.cos(g) * 38.05, 507.3 + Math.sin(g) * 38.05]) } tepi.push(tepi[0]!)
    l.di(0, 0, 0, 0); for (let i = 0; i + 1 < tepi.length; i++) { const p = tepi[i]!, q = tepi[i + 1]!; t.kulit.balok([p[0], p[1], l.medan(p[0], p[1]) + 0.05], [q[0], q[1], l.medan(q[0], q[1]) + 0.05], 0.12, 0.2, betonTua, false) }
    // four tall masts with wide banks of floodlights
    for (const [x, y] of [[-20.7, 615.7], [-120.5, 617], [-20, 481], [-121, 481]] as const) {
      const T = l.di(x, y, Math.atan2(yc - y, cx - x) + Math.PI / 2), j = T.kulit, H = 33
      j.kotak(-0.9, -0.9, -0.3, 0.9, 0.9, 0.5, betonTua); j.silinder(0, 0, 0.4, 12, 0.42, 0.34, 16, baja, false); j.silinder(0, 0, 12, 23, 0.34, 0.26, 16, baja, false); j.silinder(0, 0, 23, H + 2.4, 0.26, 0.16, 16, baja, false); for (const z of [12, 23]) j.silinder(0, 0, z - 0.12, z + 0.12, 0.42, 0.42, 16, baja)
      for (let r = 0; r < 5; r++) { const z = H - 2.2 + r * 1.05; j.balok([-2.5, -0.35, z], [2.5, -0.35, z], 0.09, 0.09, baja); for (let c = 0; c < 6; c++) { const u = -2.1 + c * 0.84; j.bidang([[u - 0.3, -0.62, z + 0.02], [u + 0.3, -0.62, z + 0.02], [u + 0.3, -0.84, z + 0.55], [u - 0.3, -0.84, z + 0.55]], { b: B.polos, w: 0xf2f0e6, r: 0.3, e: 1 }); j.kotak(u - 0.3, -0.62, z + 0.02, u + 0.3, -0.42, z + 0.5, { b: B.polos, w: 0x4b4f52, k: 0.2 }, "s") } }
      for (const u of [-2.4, 0, 2.4]) j.balok([u, -0.35, H - 2.3], [u, -0.35, H + 2.2], 0.09, 0.09, baja, false); j.kotak(-2.6, -1.3, H - 2.6, 2.6, -0.2, H - 2.52, baja, ""); T.terali([-2.6, -1.3, H - 2.52], [2.6, -1.3, H - 2.52], 1, baja, 2, 1.3, 0.03)
      for (let z = 1.2; z < H - 2.6; z += 0.35) T.rinci.kotak(-0.2, 0.4, z, 0.2, 0.43, z + 0.03, baja, ""); for (const u of [-0.2, 0.2]) j.balok([u, 0.42, 1], [u, 0.3, H - 2.6], 0.04, 0.04, baja, false)
      l.terang(x + (cx - x) * 0.45, y + (yc - y) * 0.45, 16, 55, 0.85, 0xf6f4ff)
    }
  }
  // pools: tiled basins with lane lines, starting blocks, a paved deck
  const renang = (x0: number, y0: number, x1: number, y1: number, dalam: number, w: number, jalur: number, keruh = 0.68) => {
    const z = DEK, r: Array<Xy> = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], u: Array<Xy> = [[x0 - 0.7, y0 - 0.7], [x1 + 0.7, y0 - 0.7], [x1 + 0.7, y1 + 0.7], [x0 - 0.7, y1 + 0.7]], ubin: Cat = { b: B.keramik, w: 0xa9dfe6, k: 0.05, r: 0.4 }, bibir: Cat = { b: B.keramik, w: 0xdcdedb, k: 0.3 }
    l.di(0, 0, 0, 0); t.pelat(u, z - 0.3, z + 0.1, bibir, bibir, null, r); t.tembok(r, z - dalam, z + 0.08, ubin, true); t.kulit.poligon(r, z - dalam, ubin)
    for (let i = 0; i < jalur; i++) { const x = x0 + ((i + 0.5) * (x1 - x0)) / jalur; t.kulit.kotak(x - 0.13, y0 + 2, z - dalam, x + 0.13, y1 - 2, z - dalam + 0.01, { ...ubin, w: 0x1f4a86 }, "nskbt"); if (i > 0) { const v = x0 + (i * (x1 - x0)) / jalur; t.rinci.pipa([[v, y0, z - 0.1], [v, y1, z - 0.1]], 0.045, 5, { b: B.polos, w: i % 2 ? 0xc83a32 : 0xe6e6e2 }, false) } for (const e of [y0 - 0.5, y1 + 0.5]) t.kulit.kotak(x - 0.28, e - 0.28, z, x + 0.28, e + 0.28, z + 0.55, { b: B.polos, w: 0x2c6aa8, k: 0.2 }) }
    kolam(l, r, z - 0.12, w, keruh)
  }
  renang(23, 521.7, 48.2, 571.7, 1.9, 0x1c9db0, 8); renang(20.4, 577.4, 35.7, 592.7, 1.1, 0x4fbdb8, 0, 0.55); renang(19.9, 501.2, 35.2, 515.2, 2.8, 0x07585f, 0, 0.9)
  dekKolam(l)
  {
    const zd = DEK, dinding: Cat = { b: B.plester, w: 0xd9d8d0, k: 0.6 }
    // starting blocks belong to the big pool; sun loungers and a lifeguard's chair stand on the deck
    for (const [x, y] of [[21, 545], [50.4, 540]] as const) { const T = l.di(x, y, x < 30 ? -Math.PI / 2 : Math.PI / 2, zd); for (const u of [-0.32, 0.32]) for (const v of [-0.3, 0.3]) T.rinci.balok([u, v, 0], [u * 0.8, v * 0.8, 1.6], 0.05, 0.05, catPutih, false); T.rinci.kotak(-0.32, -0.3, 1.6, 0.32, 0.3, 1.66, catPutih, ""); T.rinci.kotak(-0.32, 0.26, 1.66, 0.32, 0.3, 2.3, catPutih, ""); for (let i = 1; i < 5; i++) T.rinci.balok([-0.3, -0.29, i * 0.32], [0.3, -0.29, i * 0.32], 0.035, 0.035, catPutih, false) }
    // diving boards of 1, 3 and 5 m on the deep pool's south side
    for (const [x, h] of [[22.6, 1], [26.6, 3], [31.4, 5]] as const) { const T = l.di(x, 500.6, Math.PI, zd), c = h === 5 ? 1.1 : 0.32; T.kulit.kotak(-c, -2.6, h - 0.14, c, 3.2, h, { b: B.beton, w: h === 5 ? 0xcfccc0 : 0x4f8ab0, k: 0.4 }, ""); for (const v of [0.4, 2.8]) T.kulit.kotak(-0.16, v - 0.16, -0.2, 0.16, v + 0.16, h - 0.14, dinding, "ak"); for (const e of [-c, c]) T.terali([e, -0.4, h], [e, 3.2, h], 0.95, baja, 2, 1.2, 0.028); for (let z = 0.3; z < h; z += 0.3) T.rinci.kotak(-0.25, 3.3, z, 0.25, 3.33, z + 0.03, baja, ""); if (h > 1) for (const e of [-0.27, 0.27]) T.rinci.kotak(e - 0.02, 3.3, 0, e + 0.02, 3.34, h + 1, baja, "a") }
  }
  // the vaulted hall south of the courts
  l.di(0, 0, 0, l.medan(0, 490)); balaiLengkung(t, -16.2, 470.6, 14.7, 516, 5.4, 3.8)
  // the jam Saraga: four faces on a slim post
  { const T = l.di(-12.4, 610.4), j = T.kulit; j.kotak(-0.22, -0.22, -0.1, 0.22, 0.22, 3.6, biruBesi); j.kotak(-0.55, -0.55, 3.6, 0.55, 0.55, 4.7, { b: B.polos, w: 0xe2e2dc, k: 0.2 }, ""); for (let i = 0; i < 4; i++) T.dalam(0, 0, (i * Math.PI) / 2, 0, () => { j.dalam(0, -0.555, 4.15, 0.45, 24, { b: B.polos, w: 0xf4f3ec, e: 0.5 }, 0); T.rinci.balok([0, -0.56, 4.15], [0.12, -0.56, 4.38], 0.01, 0.04, { b: B.polos, w: 0x202224 }); T.rinci.balok([0, -0.56, 4.15], [-0.22, -0.56, 4.02], 0.01, 0.05, { b: B.polos, w: 0x202224 }) }) }
  tepiLapangan(l)
}

/** Tiga dek kolam di atas kolom: plat berbirai kelabu, dinding ruang bilas dan loket yang mundur di bawahnya, tangga dari tempat parkir. */
function dekKolam(l: Lahan) {
  const t = l.t, j = t.kulit, Z = DEK, bawah = TANAH_TIMUR, gelap: Cat = { b: B.keramik, w: 0x4f5a55, k: 0.45, r: 0.9 }, krem: Cat = { b: B.keramik, w: 0xb7b0a0, k: 0.5 }, lis: Cat = { b: B.beton, w: 0xa9aba6, k: 0.6 }, putihD: Cat = { b: B.plester, w: 0xd9d8d0, k: 0.55 }, kusen: Cat = { b: B.polos, w: 0x2f3436, k: 0.2, r: 0.6 }, langit: Cat = { b: B.beton, w: 0x9c9b94, k: 0.6 }
  l.di(0, 0, 0, 0)
  // each deck: slab with a hole for its basin; which of its sides are open to the road
  const bagian = [
    { r: [18.3, 518, 51.6, 575.4], k: [22.3, 521, 48.9, 572.4], c: gelap, luar: [[[51.6, 518.1], [51.6, 575.4]], [[51.6, 575.4], [38.3, 575.4]], [[39.2, 518], [51.6, 518]]] },
    { r: [18.3, 575.4, 38.2, 596.2], k: [19.7, 576.7, 36.4, 593.4], c: gelap, luar: [[[38.2, 575.5], [38.2, 596.2]], [[38.2, 596.2], [13.6, 596.2]]] },
    { r: [16, 493.9, 39.1, 518], k: [19.2, 500.5, 35.9, 515.9], c: krem, luar: [[[16, 493.9], [39.1, 493.9]], [[39.1, 493.9], [39.1, 517.9]]] },
  ] as const
  for (const { r: [x0, y0, x1, y1], k: [a0, b0, a1, b1], c, luar } of bagian) {
    t.pelat([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], Z - 0.5, Z, c, lis, langit, [[a0, b0], [a1, b0], [a1, b1], [a0, b1]])
    t.panggung([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], Z, c.w)
    // the basin's concrete shell shows from below
    j.kotak(a0 + 0.3, b0 + 0.3, bawah - 0.2, a1 - 0.3, b1 - 0.3, Z - 0.5, langit, "ak")
    for (const [p, q] of luar) {
      const D = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(2, Math.round(D / 5.6)), d = D / n, masuk = 2.4
      t.dalam(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0]), 0, () => {
        // fascia and parapet with a rail on top
        j.kotak(0, -0.08, Z - 0.85, D, 0.16, Z + 0.62, lis, ""); j.kotak(-0.05, -0.16, Z + 0.62, D + 0.05, 0.24, Z + 0.72, putihD, ""); t.terali([0, 0.04, Z + 0.72], [D, 0.04, Z + 0.72], 0.4, baja, 1, 2.2, 0.025)
        for (let i = 0; i <= n; i++) j.kotak(Math.min(D - 0.42, Math.max(0.02, i * d - 0.2)), 0.2, bawah - 0.3, Math.min(D - 0.02, Math.max(0.42, i * d + 0.2)), 0.6, Z - 0.5, putihD, "ak")
        // rooms under the deck, set back behind the columns
        const lubang = Array.from({ length: n }, (_, i): Lubang => i % 3 === 1 ? { a: (i + 0.5) * d - 0.9, b: (i + 0.5) * d + 0.9, z0: bawah + 0.02, z1: bawah + 2.1, d: 0.14, kaca: { ...kacaGelap, w: 0x31424a }, kusen: { cat: kusen, kolom: 2 }, lt: bawah } : { a: i * d + 0.8, b: (i + 1) * d - 0.8, z0: bawah + 1, z1: bawah + 2.05, d: 0.14, kaca: kacaGelap, kusen: { cat: kusen, kolom: 4 } }).filter((h) => h.a > 0.3 && h.b < D - 0.3)
        t.dinding(0, D, bawah - 0.3, Z - 0.5, putihD, lubang, masuk)
      })
    }
  }
  // the white block of changing rooms along the diving pool's eastern edge
  j.kotak(36.6, 494.2, Z, 38.9, 517.6, Z + 2.7, putihD, "k"); t.pelat([[36.3, 493.9], [39.3, 493.9], [39.3, 517.9], [36.3, 517.9]], Z + 2.7, Z + 2.92, { b: B.dak, w: 0xd6d4ca, k: 0.5 }, putihD, putihD)
  t.dalam(36.6, 517.4, -Math.PI / 2, Z, () => { for (let i = 0; i < 5; i++) { const x = 1.4 + i * 4.3; j.kotak(x, -0.03, 0, x + 0.95, 0, 2.1, { b: B.polos, w: 0x2f6a8e, k: 0.3 }, "n"); t.rinci.kotak(x + 1.6, -0.03, 1.6, x + 3.3, 0, 2.2, { b: B.polos, w: 0x2a3034, r: 0.4 }, "n") } })
  // stairs up from the car park at the southern end and from the road in the north
  t.dalam(27.4, 493.9, 0, 0, () => { t.tangga(-1.6, 1.6, -5.6, bawah, Z, { b: B.beton, w: 0xa7a196, k: 0.7 }, 0.31) })
  // tall lamps with a double bank stand on the ground just outside the big deck, one by the children's pool
  for (const [x, y] of [[52.6, 531], [52.6, 562], [39.2, 586]] as const) {
    const T = l.di(x, y, Math.PI / 2, bawah), J = T.kulit; J.silinder(0, 0, -0.2, 15.5, 0.17, 0.09, 12, baja, false); J.kotak(-0.35, -0.35, -0.2, 0.35, 0.35, 0.4, { b: B.beton, w: 0xa7a196, k: 0.7 }, "k")
    for (const z of [14.2, 15.4]) { J.balok([-1.1, 0, z], [1.1, 0, z], 0.08, 0.08, baja); for (const u of [-0.85, -0.3, 0.3, 0.85]) J.kotak(u - 0.22, 0.05, z - 0.2, u + 0.22, 0.3, z + 0.2, { b: B.polos, w: 0x2c3032, k: 0.3 }, "") }
    l.terang(x - 8, y, 9, 26, 0.7, 0xf4f4ff)
  }
  l.di(0, 0, 0, 0)
}

/** Bangunan kecil di tepi kompleks: tribun beratap putih dan ruang ganti di barat lapangan, pendopo beratap tenda di selatan. */
function tepiLapangan(l: Lahan) {
  const t = l.t, j = t.kulit, putihD: Cat = { b: B.plester, w: 0xd4d2c8, k: 0.65 }, atap: Cat = { b: B.spandek, w: 0xdcdcd6, k: 0.5, r: 0.9 }, semen: Cat = { b: B.beton, w: 0xa7a196, k: 0.7 }, kusen: Cat = { b: B.polos, w: 0x2f3436, k: 0.2, r: 0.6 }
  // two roofed stands look out over the basketball courts, their backs to the hall
  for (const [y0, y1] of [[559, 583], [510.2, 533.6]] as const) {
    const z = -6; l.di(0, 0, 0, 0)
    j.kotak(-177.6, y0, z - 2, -168.4, y1, z + 0.12, semen, "")
    for (let i = 0; i < 4; i++) j.kotak(-174.6 + 0, y0 + 0.2, z + 0.12 + i * 0.38, -170.2 - i * 0.95, y1 - 0.2, z + 0.5 + i * 0.38, semen, "")
    j.kotak(-177.6, y0, z, -177.4, y1, z + 3.5, putihD, ""); for (const y of [y0, y1 - 0.2]) j.kotak(-177.4, y, z, -174.6, y + 0.2, z + 3.6, putihD, ""); j.kotak(-174.8, y0 + 0.2, z, -174.6, y1 - 0.2, z + 3.3, putihD, "")
    const n = 5; for (let i = 0; i <= n; i++) { const y = y0 + 0.3 + ((y1 - y0 - 0.6) * i) / n; j.silinder(-169, y, z, z + 4.2, 0.07, 0.07, 10, baja, false); j.balok([-178, y, z + 3.52], [-168.2, y, z + 4.28], 0.1, 0.16, baja, false) }
    for (let i = 0; i <= 6; i++) { const f = i / 6; t.rinci.balok([-178 + 9.8 * f, y0 - 0.3, z + 3.62 + 0.76 * f], [-178 + 9.8 * f, y1 + 0.3, z + 3.62 + 0.76 * f], 0.05, 0.08, baja, false) }
    j.bidang([[-178.2, y0 - 0.4, z + 3.68], [-168, y0 - 0.4, z + 4.46], [-168, y1 + 0.4, z + 4.46], [-178.2, y1 + 0.4, z + 3.68]], atap, true); j.bidang([[-168, y0 - 0.4, z + 4.43], [-178.2, y0 - 0.4, z + 3.65], [-178.2, y1 + 0.4, z + 3.65], [-168, y1 + 0.4, z + 4.43]], { ...atap, w: 0xa4a7a3 }, true)
  }
  // plain rooms beside the tennis courts, flat roofs
  for (const [x0, y0, x1, y1, h] of [[-176.9, 613.5, -168.6, 624.6, 3], [-170.8, 600.4, -168, 610, 2.7], [-177.8, 470.8, -168.4, 481.2, 3]] as const) {
    const z = -6; l.di(0, 0, 0, z)
    t.tiapSisi([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], (L, i) => t.dinding(0, L, -1.8, h, putihD, i % 2 ? [{ a: L / 2 - 0.5, b: L / 2 + 0.5, z0: 0.02, z1: 2.1, d: 0.12, kaca: kacaGelap, kusen: { cat: kusen, kolom: 1 }, lt: 0 }, ...(L > 6 ? [-3.2, 1.8].map((u): Lubang => ({ a: L / 2 + u, b: L / 2 + u + 1.4, z0: 1, z1: 2, d: 0.12, kaca: kacaGelap, kusen: { cat: kusen, kolom: 2 } })) : [])] : []))
    t.pelat([[x0 - 0.4, y0 - 0.4], [x1 + 0.4, y0 - 0.4], [x1 + 0.4, y1 + 0.4], [x0 - 0.4, y1 + 0.4]], h, h + 0.22, { b: B.dak, w: 0xc3bcab, k: 0.6 }, putihD, putihD)
  }
  // the square pavilion south of the hall with its cream tent roof, and a flat shelter beside the way up to the campus
  {
    const T = l.di(-14.9, 464.4, 0), J = T.kulit, r = 5.1, h = 4.9, p: V3 = [0, 0, h + 1.9], krem: Cat = { b: B.polos, w: 0xd8d0b8, k: 0.5, r: 0.9 }, c: Array<V3> = [[-r, -r, h], [r, -r, h], [r, r, h], [-r, r, h]]
    for (let i = 0; i < 4; i++) { const a = c[i]!, b = c[(i + 1) % 4]!; J.bidang([a, b, p], krem); J.bidang([b, a, [0, 0, h + 1.86]], { ...krem, w: 0xb9b29c }); J.balok(a, b, 0.1, 0.24, putihD) }
    for (const x of [-4.5, 4.5]) for (const y of [-4.5, 4.5]) J.silinder(x, y, -1.2, h + 0.1, 0.11, 0.11, 12, putihD, false)
  }
  {
    const T = l.di(-27, 453.4, 0), J = T.kulit; J.kotak(-4.6, -4.6, 2.9, 4.6, 4.6, 3.12, { b: B.dak, w: 0xb4b1a6, k: 0.6 }, ""); for (const x of [-4, 4]) for (const y of [-4, 4]) J.kotak(x - 0.16, y - 0.16, -1.2, x + 0.16, y + 0.16, 2.9, putihD, "ak")
  }
  l.di(0, 0, 0, 0)
}

/** Gawang berjaring; `s` mengecilkannya (gawang latihan). */
function gawang(l: Lahan, x: number, y: number, arah: number, skala = 1) {
  if (skala < 1) {
    // training goals: bare frames without nets
    const T = l.di(x, y, arah), j = T.kulit, W = 3.66 * skala, H = 2.44 * skala
    for (const s of [-1, 1]) { j.silinder(s * W, 0, -0.05, H, 0.05, 0.05, 8, catPutih, false); j.balok([s * W, 0, H], [s * W, 1.3, 0.04], 0.04, 0.04, catPutih, false); j.balok([s * W, 0, 0.04], [s * W, 1.3, 0.04], 0.04, 0.04, catPutih, false) }
    j.balok([-W - 0.05, 0, H], [W + 0.05, 0, H], 0.1, 0.1, catPutih); j.balok([-W, 1.3, 0.04], [W, 1.3, 0.04], 0.04, 0.04, catPutih, false)
    return
  }
  const j = l.di(x, y, arah).kulit, p = catPutih
  for (const s of [-1, 1]) { j.silinder(s * 3.66, 0, -0.1, 2.44, 0.06, 0.06, 10, p, false); j.balok([s * 3.66, 0, 2.44], [s * 3.66, 1.1, 2.3], 0.05, 0.05, p, false); j.balok([s * 3.66, 1.1, 2.3], [s * 3.66, 1.9, 0], 0.05, 0.05, p, false) }
  j.balok([-3.7, 0, 2.44], [3.7, 0, 2.44], 0.12, 0.12, p); j.balok([-3.66, 1.9, 0.04], [3.66, 1.9, 0.04], 0.05, 0.05, p)
  const r = l.t.rinci, n: Cat = { b: B.polos, w: 0xd5d5cf }; for (let u = -3.6; u <= 3.6; u += 0.24) { r.balok([u, 0.02, 2.42], [u, 1.1, 2.28], 0.007, 0.007, n, false); r.balok([u, 1.1, 2.28], [u, 1.9, 0.04], 0.007, 0.007, n, false) } for (let i = 1; i < 10; i++) { const f = i / 10; r.balok([-3.66, 1.1 + 0.8 * f, 2.28 * (1 - f)], [3.66, 1.1 + 0.8 * f, 2.28 * (1 - f)], 0.007, 0.007, n, false) }
}

/** Pagar kawat pada tiang pipa: anyamannya hanya dari dekat. `pintu`: ada celah selebar satu ruas untuk lewat. */
export function pagarKawat(l: Lahan, p: Xy, q: Xy, h: number, pintu = false) {
  const D = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(D / 3)), arah = Math.atan2(q[1] - p[1], q[0] - p[0]), c: Cat = { b: B.polos, w: 0x8b9294, k: 0.4, r: 0.8, m: 0.4 }
  for (let i = 0; i < n; i++) {
    const x0 = p[0] + ((q[0] - p[0]) * i) / n, y0 = p[1] + ((q[1] - p[1]) * i) / n, x1 = p[0] + ((q[0] - p[0]) * (i + 1)) / n, y1 = p[1] + ((q[1] - p[1]) * (i + 1)) / n, z0 = l.z(x0, y0), z1 = l.z(x1, y1), T = l.di(x0, y0, arah, 0), d = D / n
    T.kulit.silinder(0, 0, z0 - 0.1, z0 + h, 0.035, 0.035, 7, c, false)
    if (pintu && i === Math.floor(n / 3)) { T.kulit.balok([0, 0, z0 + 2.3], [d, 0, z1 + 2.3], 0.035, 0.035, c, false); continue }
    T.kulit.balok([0, 0, z0 + h - 0.02], [d, 0, z1 + h - 0.02], 0.035, 0.035, c, false)
    for (let u = -h; u < d; u += 0.42) { const a0 = Math.max(0, u), a1 = Math.min(d, u + h); if (a1 <= a0) continue; T.rinci.balok([a0, 0, z0 + (a0 - u)], [a1, 0, z0 + (a1 - u)], 0.008, 0.008, c, false); T.rinci.balok([a0, 0.004, z0 + h - (a0 - u)], [a1, 0.004, z0 + h - (a1 - u)], 0.008, 0.008, c, false) }
  }
}
