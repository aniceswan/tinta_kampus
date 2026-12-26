/**
 * Gedung-gedung beton di utara-barat: Teknik Industri, Matematika, gedung utama FTMD, bengkel Laboratorium Mesin, aula
 * Laboratorium Fluida, dan gedung selatan FTMD. Ukurannya dari foto udara miring di peta resmi ITB (2017, kameranya
 * dihitung ulang), dari citra satelit, dan dari foto jalan. Tinggi di berkas ini mutlak (meter di atas DATUM), kecuali
 * di muka bengkel yang memakai bingkainya sendiri.
 */
import type { Building } from "../../campus.ts"
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { tulis } from "../huruf.ts"
import type { V3 } from "../jaring.ts"
import { lereng } from "./gunungan.ts"
import { B, type Cat, type Kaca, type Lubang, type Tukang } from "./tukang.ts"
import { antena, atapDatar, isiAtap, jendela, kacaBiasa, kacaGelap, kotakRing, kusenHitam, kusenPutih, tiapMuka, tiraiKaca } from "./unsur.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const krem = cat(0xe3e0d4, 0.75), putihT = cat(0xe9e7df, 0.7), putihAtap = cat(0xecece8, 0.45, B.polos, 0.9), bataT = cat(0x86402f, 0.45, B.bata), kusenMerah = cat(0x4b2a25, 0.2, B.polos, 0.7), tulisan = cat(0x33363a, 0.1, B.polos, 0.8)
const lembar = cat(0xb7b0a1, 0.5, B.spandek, 0.9, 0.06), lembarTua = cat(0x8f8878, 0.7, B.spandek, 0.95, 0.04), dakT = cat(0x8d897d, 0.85, B.dak), hitamAtap = cat(0x2f2a27, 0.55, B.dak, 0.95)
const kacaTua: Kaca = { w: 0x55616a, tirai: 0.22, nyala: 0.4, lantai: 3.7 }
/** Sudut hadap garis p→q, untuk bingkai yang mengikuti tapaknya. */
const arahnya = (p: Xy, q: Xy) => Math.atan2(q[1] - p[1], q[0] - p[0])
const jarak = (p: Xy, q: Xy) => Math.hypot(q[0] - p[0], q[1] - p[1])

// ------------------------------------------------------------------------------------------------ gedung berpanel bata

/** Tritisan beton khas gedung-gedung ini: pelat menjorok `d`, perutnya miring ke dinding, kedua ujungnya segitiga. */
function tritis(t: Tukang, x0: number, x1: number, z: number, d: number, c: Cat) {
  const j = t.kulit, a = z - 0.3, b = z - 0.86, u = (x: number): Array<V3> => [[x, 0, b], [x, -d, a], [x, -d, z - 0.02], [x, 0, z + 0.06]]
  j.bidang([[x0, -d, z - 0.02], [x1, -d, z - 0.02], [x1, 0, z + 0.06], [x0, 0, z + 0.06]], { ...c, k: (c.k ?? 0.4) + 0.2 })
  j.bidang([[x0, -d, a], [x1, -d, a], [x1, -d, z - 0.02], [x0, -d, z - 0.02]], c)
  j.bidang([[x0, 0, b], [x1, 0, b], [x1, -d, a], [x0, -d, a]], c)
  j.bidang(u(x0), c); j.bidang(u(x1).reverse(), c)
  for (let x = x0 + 1.5; x < x1 - 0.5; x += 1.5) t.rinci.bidang([[x - 0.05, 0, b - 0.02], [x + 0.05, 0, b - 0.02], [x + 0.05, -d, a - 0.02], [x - 0.05, -d, a - 0.02]], { ...c, w: 0xc9c6bc })
}
interface Muka {
  /** Tinggi lantai-lantainya; angka terakhir adalah teritis. */
  readonly lantai: ReadonlyArray<number>
  /** Lebar satu petak, dan tinggi kaki dinding. */
  readonly m: number
  readonly dasar: number
  /** Lantai dasar mundur menjadi selasar bertiang dengan kanopi tipis. */
  readonly selasar?: boolean
  readonly d?: number
  /** Bingkai beton berlubang di teritis. */
  readonly rangka?: boolean
  readonly bata?: Cat
}
/** Muka panjang: kolom putih, panel bata di bawah jendela berkusen merah tua, tritisan di tiap lantai. */
function mukaPanel(t: Tukang, L: number, o: Muka, a: () => number) {
  const j = t.kulit, F = o.lantai.length - 1, n = Math.max(1, Math.round(L / o.m)), p = L / n, top = o.lantai[F]!, d = o.d ?? 0.95, l: Array<Lubang> = [], z1 = o.lantai[1]!, bt = o.bata ?? bataT
  for (let f = o.selasar ? 1 : 0; f < F; f++) for (let k = 0; k < n; k++) {
    const z = o.lantai[f]!, x0 = k * p + 0.2, x1 = (k + 1) * p - 0.2, kol = Math.max(2, Math.round((x1 - x0) / 1.15))
    l.push({ a: x0, b: x1, z0: z + 1.04, z1: o.lantai[f + 1]! - 0.86, d: 0.2, kaca: kacaTua, kusen: { cat: kusenMerah, l: 0.08, b: 0.06, kolom: kol, baris: [0.74] }, lt: z, ambang: putihT })
    j.kotak(x0, -0.05, z + 0.12, x1, 0, z + 1.02, bt, "n")
  }
  t.dinding(0, L, o.selasar ? z1 - 0.86 : o.dasar, top, krem, l)
  if (o.selasar) {
    // the ground floor lies back behind white posts and a thin canopy
    const q: Array<Lubang> = []
    for (let k = 0; k < n; k++) { const x = k * p; q.push(k % 3 === 1 ? { a: x + p / 2 - 0.95, b: x + p / 2 + 0.95, z0: o.lantai[0]!, z1: o.lantai[0]! + 2.3, d: 0.12, pintu: cat(0x4a2f24, 0.3, B.papan) } : { a: x + 0.7, b: x + p - 0.7, z0: o.lantai[0]! + 0.95, z1: o.lantai[0]! + 2.4, d: 0.12, kaca: kacaTua, kusen: { cat: kusenMerah, l: 0.07, kolom: 4 }, lt: o.lantai[0]! }) }
    t.dinding(0, L, o.dasar, z1 - 0.86, krem, q, 2.4)
    j.bidang([[0, 2.4, z1 - 0.86], [L, 2.4, z1 - 0.86], [L, 0, z1 - 0.86], [0, 0, z1 - 0.86]], cat(0xd8d5ca, 0.5)); j.bidang([[0, -0.1, o.lantai[0]! + 0.02], [L, -0.1, o.lantai[0]! + 0.02], [L, 2.4, o.lantai[0]! + 0.02], [0, 2.4, o.lantai[0]! + 0.02]], cat(0x9b8f80, 0.5, B.keramik))
    j.kotak(0, -0.12, o.dasar, L, 0, o.lantai[0]! + 0.02, cat(0x8f8c84, 0.7, B.beton), "nk")
    j.kotak(-0.2, -1.9, z1 - 1.12, L + 0.2, 0.1, z1 - 1, putihT, "")
    for (let k = 0; k <= 2 * n; k++) { const x = Math.min(L - 0.09, Math.max(0.09, (k * p) / 2)); j.kotak(x - 0.09, -1.6, o.dasar, x + 0.09, -1.42, z1 - 1.12, putihT, "ka") }
  }
  for (let k = 0; k <= n; k++) j.kotak(Math.max(0, k * p - 0.19), -0.32, o.selasar ? z1 - 0.86 : o.dasar, Math.min(L, k * p + 0.19), 0, top - 0.4, putihT, "n")
  for (let f = 1; f < F; f++) tritis(t, -0.3, L + 0.3, o.lantai[f]!, d, putihT)
  if (o.rangka !== false) {
    // at the eaves the ledge is an open frame: an outer beam on short cross beams
    j.kotak(-0.35, -1.2, top - 0.3, L + 0.35, -0.95, top + 0.02, putihT, ""); for (let k = 0; k <= n; k++) j.kotak(k * p - 0.12, -0.96, top - 0.3, k * p + 0.12, 0, top, putihT, "")
    j.kotak(0, -0.28, top - 0.55, L, 0, top + 0.28, putihT, "n")
  } else tritis(t, -0.3, L + 0.3, top, d + 0.15, putihT)
  for (let f = o.selasar ? 1 : 0; f < F; f++) for (let k = 0; k < L / 9; k++) if (a() < 0.7) t.ac(1.2 + a() * (L - 2.4), o.lantai[f]! + (f ? 0.08 : 0.4), f ? -0.06 : -0.02)
}
/** Dinding ujung: bidang krem dengan pita di tiap lantai, lajur putih di sudutnya, puncak pelana rendah. */
function mukaUjung(t: Tukang, W: number, o: Muka, naik: number, lubang: Array<Lubang> = []) {
  const j = t.kulit, F = o.lantai.length - 1, top = o.lantai[F]!
  t.dinding(0, W, o.dasar, top, krem, lubang); j.bidang([[0, 0, top], [W, 0, top], [W, 0, top + 0.3], [W / 2, 0, top + naik + 0.3], [0, 0, top + 0.3]], krem)
  for (let f = 1; f < F; f++) j.kotak(0, -0.14, o.lantai[f]! - 0.42, W, 0, o.lantai[f]! + 0.06, putihT, "n")
  j.kotak(-0.3, -0.2, top - 0.5, W + 0.3, 0, top - 0.02, putihT, "n")
  for (const [x0, x1] of [[0, 0.55], [W - 0.55, W]] as const) j.kotak(x0, -0.1, o.dasar, x1, 0, top - 0.5, putihT, "nka")
  for (const k of [0, 1]) j.balok([k ? W + 0.1 : -0.1, 0.05, top + 0.32], [W / 2, 0.05, top + naik + 0.32], 0.34, 0.24, putihAtap, true)
  for (const x of [0.75, W - 0.75]) t.talang(x, o.dasar, top - 0.5, 0, cat(0xd2cfc4, 0.6, B.polos))
}
/** Atap pelana rendah dari lembaran, bubungan dan tepi ujungnya berlis putih. Bingkai: sudut barat daya. */
function atapLembar(t: Tukang, L: number, W: number, z: number, naik: number, sambungan: ReadonlyArray<number> = [], c: Cat = lembar) {
  const P = z + naik + 0.18, m = W / 2, j = t.kulit
  lereng(t, [[0.1, 0.1, z + 0.2], [L - 0.1, 0.1, z + 0.2], [L - 0.1, m, P], [0.1, m, P]], c); lereng(t, [[L - 0.1, W - 0.1, z + 0.2], [0.1, W - 0.1, z + 0.2], [0.1, m, P], [L - 0.1, m, P]], c)
  j.balok([0, m, P + 0.05], [L, m, P + 0.05], 0.66, 0.1, putihAtap, true)
  for (const x of sambungan) for (const y of [0.1, W - 0.1]) j.balok([x, y, z + 0.32], [x, m, P + 0.16], 0.5, 0.26, putihAtap, true)
}
/** Gedung berpanel utuh: dua muka panjang, dua ujung, atap. Bingkai: sudut barat daya, x ke timur. */
function gedungPanel(t: Tukang, L: number, W: number, o: Muka & { selatan?: boolean; ujung?: (sisi: "t" | "b", W: number) => ReadonlyArray<Lubang>; naik: number; sambungan?: ReadonlyArray<number> }, a: () => number) {
  tiapMuka(t, kotakRing(0, 0, L, W), (S, s) => {
    if (s === "t" || s === "b") { mukaUjung(t, W, o, o.naik, [...(o.ujung?.(s, W) ?? [])]); return }
    mukaPanel(t, S, { ...o, selasar: o.selasar === true && s === "s" }, a)
  })
  atapLembar(t, L, W, o.lantai[o.lantai.length - 1]!, o.naik, o.sambungan)
}

const LANTAI_TI = [14.85, 18.5, 22.2, 25.85, 29.5] as const, LANTAI_MAT = [14.5, 18.25, 22, 25.7, 29.4] as const

/** Matematika: 72 meter, empat lantai, muka selatannya berselasar ke taman. */
export function matematika(t: Tukang, b: Building) {
  t.di(0, 0, 0, -t.alas)
  const a = seeded(b.id), p: Xy = [-222.6, 289.1], q: Xy = [-150.4, 286.8]
  t.dalam(p[0], p[1], arahnya(p, q), 0, () => gedungPanel(t, jarak(p, q), 16.5, { lantai: LANTAI_MAT, m: 6, dasar: 13.4, selasar: true, naik: 1.15, ujung: (s) => s === "t" ? [{ a: 12.6, b: 13.8, z0: 19, z1: 28.2, d: 0.25, kaca: kacaTua, kusen: { cat: kusenMerah, kolom: 1, baris: [0.12, 0.25, 0.37, 0.5, 0.62, 0.75, 0.87] } }] : [] }, a))
  // the white canopy with a scalloped edge between it and the terrace of Labtek XIV
  const kanopi = cat(0xf0efea, 0.35, B.polos, 0.8), j = t.kulit
  for (let i = 0; i < 3; i++) for (let k = 0; k < 10; k++) {
    const u = (n: number): V3 => { const f = n / 10; return [-166.4 + (i + f) * 5.2, 303.9 + 0.75 * Math.sin(f * Math.PI), 18.45 + 0.55 * Math.sin(f * Math.PI)] }, g = u(k), h = u(k + 1)
    j.bidang([g, h, [h[0], 307.2, h[2] + 0.3], [g[0], 307.2, g[2] + 0.3]], kanopi); j.bidang([[g[0], 307.2, g[2] + 0.24], [h[0], 307.2, h[2] + 0.24], [h[0], h[1], h[2] - 0.06], [g[0], g[1], g[2] - 0.06]], cat(0xd4d2cb, 0.4, B.polos))
    j.bidang([[g[0], g[1], g[2] - 0.3], [h[0], h[1], h[2] - 0.3], h, g], kanopi)
  }
  for (let i = 0; i <= 3; i++) j.kotak(-166.46 + i * 5.2, 304.1, 14.2, -166.34 + i * 5.2, 304.22, 18.4, kusenPutih, "ka")
}

/** Teknik Industri, sayap timur: dinding ujungnya memuat nama program studi dan plakat angkatan di panel bata. */
export function industriTimur(t: Tukang, b: Building) {
  t.di(0, 0, 0, -t.alas)
  const a = seeded(b.id), p: Xy = [-205.5, 258.7], q: Xy = [-163.3, 257.3], [z0, z1] = LANTAI_TI
  t.dalam(p[0], p[1], arahnya(p, q), 0, () => {
    const L = jarak(p, q)
    gedungPanel(t, L, 17.8, {
      lantai: LANTAI_TI, m: 6, dasar: 10.6, naik: 1.2, sambungan: [12.2],
      ujung: (s, W) => {
        if (s !== "t") return []
        const j = t.kulit, x0 = W - 7.3, x1 = W - 0.95, huruf = tulisan
        j.kotak(x0, -0.08, z0! - 0.4, x1, 0, z0! + 2.95, cat(0x9c5138, 0.35, B.bata), "n")
        for (let r = 0; r < 2; r++) for (let i = 0; i < 9; i++) {
          const x = x0 + 0.42 + i * 0.63, z = z0! + 1.12 + r * 0.56, emas = r === 1 || i < 3
          t.rinci.kotak(x, -0.12, z, x + 0.56, -0.08, z + (a() < 0.5 ? 0.42 : 0.36), cat(emas ? 0xc9a24a : 0x9d9c98, 0.15, B.polos, 0.5, 0.6), "n"); for (let g = 0; g < 3; g++) t.rinci.kotak(x + 0.06, -0.124, z + 0.09 + g * 0.09, x + 0.5, -0.12, z + 0.115 + g * 0.09, cat(emas ? 0x6d5320 : 0x5b5b59, 0, B.polos), "n")
        }
        tulis(j, "TEKNIK INDUSTRI", W - 4.6, z1! - 0.33, 0.27, huruf, { rata: "tengah", font: "serif", tebal: 0.05, y: -0.15, renggang: 0.12 })
        for (const [i, s2] of ["PROGRAM STUDI SARJANA TEKNIK INDUSTRI", "PROGRAM STUDI SARJANA MANAJEMEN REKAYASA", "PROGRAM MAGISTER & DOKTOR TEKNIK DAN MANAJEMEN INDUSTRI", "FAKULTAS TEKNOLOGI INDUSTRI"].entries()) tulis(t.rinci, s2, W - 4.9, z1! + 1.95 - i * 0.34, 0.2, huruf, { rata: "tengah", font: "serif", tebal: 0.03, y: -0.01, ...(i === 2 ? { lebar: 6.6 } : {}) })
        return [{ a: x0 - 2.2, b: x0 - 1, z0: z0! + 1.1, z1: z0! + 2.5, d: 0.14, kaca: kacaTua, kusen: { cat: kusenMerah, l: 0.08, kolom: 2 }, lt: z0! }]
      }
    }, a)
  })
  sambunganIndustri(t, a)
}
/** Dua gedung penghubung antara Teknik Industri dan Matematika, dan halaman dalam di antaranya. */
function sambunganIndustri(t: Tukang, a: () => number) {
  const j = t.kulit, terali = cat(0x54504a, 0.4, B.polos, 0.8), z = LANTAI_TI
  // the west link: closed walls and its own gabled roof
  tiapMuka(t, kotakRing(-204.4, 276, -197.4, 289.4), (L, s) => { if (s === "t" || s === "b") t.dinding(0, L, 13.6, 28.9, krem, [1, 2, 3].flatMap((f) => jendela(t, 0.5, L - 0.5, z[f]!, 3.1, 2.4, 1, 2.6, kusenMerah, { kolom: 3, kaca: kacaTua }))); if (s === "t") for (let f = 1; f < 4; f++) tritis(t, 0, L, z[f]!, 0.8, putihT) })
  lereng(t, [[-204.6, 289.6, 29], [-204.6, 275.8, 29], [-200.9, 275.8, 29.75], [-200.9, 289.6, 29.75]], lembar); lereng(t, [[-197.2, 275.8, 29], [-197.2, 289.6, 29], [-200.9, 289.6, 29.75], [-200.9, 275.8, 29.75]], lembar)
  j.balok([-200.9, 275.8, 29.82], [-200.9, 289.6, 29.82], 0.34, 0.08, lembar, false); for (const x of [-204.6, -197.2]) j.balok([x, 275.8, 28.92], [x, 289.6, 28.92], 0.2, 0.26, putihAtap)
  // the east link: open galleries on both sides over a passage at ground level, tanks on its flat half
  const e = kotakRing(-181.5, 276, -173.3, 288.4)
  for (let f = 1; f < 4; f++) { t.pelat(e, z[f]! - 0.42, z[f]!, cat(0xa39a8a, 0.6, B.keramik), putihT, cat(0xd6d3c8, 0.4), null); for (const x of [-181.42, -173.38]) t.jeruji([x, 276.1, z[f]!], [x, 288.3, z[f]!], 1.02, terali, 0.15, 0.022) }
  for (const x of [-181.3, -173.5]) for (const y of [276.3, 280.3, 284.3, 288.1]) j.kotak(x - 0.17, y - 0.17, 13.6, x + 0.17, y + 0.17, y < 282 ? 29.3 : 25.6, putihT, "ka")
  for (let f = 1; f < 3; f++) tiapMuka(t, kotakRing(-179.4, 277.4, -175.4, 287), (L) => t.dinding(0, L, z[f]!, z[f + 1]! - 0.42, krem, L > 5 ? [{ a: 1, b: 1.95, z0: z[f]!, z1: z[f]! + 2.15, d: 0.1, pintu: cat(0x4a2f24, 0.3, B.papan) }, ...jendela(t, 2.6, L - 0.5, z[f]!, 2.2, 1.7, 1, 2.3, kusenMerah, { kaca: kacaTua })] : []))
  tiapMuka(t, kotakRing(-180.6, 276.2, -174.2, 282), (L) => t.dinding(0, L, z[3]!, 29.3, krem, L > 5.9 ? jendela(t, 0.4, L - 0.4, z[3]!, 2.7, 1.9, 1, 2.5, kusenMerah, { kolom: 3, kaca: kacaTua }) : []))
  t.pelat(kotakRing(-181.6, 275.7, -173.2, 282.3), 29.3, 29.55, lembarTua, putihAtap, putihT, null); j.kotak(-181.6, 275.8, 29.55, -177, 278.8, 29.85, cat(0x3a3836, 0.4, B.dak), "k")
  j.kotak(-179.3, 283.2, z[3]!, -175, 286.8, z[3]! + 0.35, dakT, "k"); const biru = cat(0x4d9fcf, 0.35, B.polos, 0.65); for (let i = 0; i < 2; i++) for (let k = 0; k < 2; k++) { const x = -178.2 + i * 2.1, y = 284.1 + k * 1.75; j.silinder(x, y, z[3]! + 0.35, z[3]! + 1.75, 0.82, 0.82, 16, biru, false); j.silinder(x, y, z[3]! + 1.75, z[3]! + 2, 0.82, 0.25, 16, biru); for (let r = 0; r < 3; r++) t.rinci.silinder(x, y, z[3]! + 0.6 + r * 0.4, z[3]! + 0.67 + r * 0.4, 0.85, 0.85, 16, biru, false) }
  t.jeruji([-181.3, 288.3, z[3]!], [-173.5, 288.3, z[3]!], 1, terali, 0.2, 0.022)
  // the board under the passage
  j.kotak(-173.1, 279.4, 14.4, -172.98, 283.2, 16.3, cat(0x4d5152, 0.4, B.andesit), "k")
  // two paved squares with slatted pergolas in the court between the links
  for (const [x, y, w, h] of [[-189.6, 283.4, 5.4, 4], [-189.2, 278.6, 4.2, 3.6]] as const) {
    for (const u of [0.1, w - 0.1]) for (const v of [0.1, h - 0.1]) j.kotak(x + u - 0.07, y + v - 0.07, 14, x + u + 0.07, y + v + 0.07, 17, cat(0x8a7a68, 0.5, B.kayu), "ka")
    for (const v of [0.1, h - 0.1]) j.balok([x - 0.3, y + v, 17.05], [x + w + 0.3, y + v, 17.05], 0.1, 0.16, cat(0x8a7a68, 0.5, B.kayu), true); for (let u = 0; u <= w; u += 0.42) t.rinci.balok([x + u, y - 0.3, 17.18], [x + u, y + h + 0.3, 17.18], 0.07, 0.1, cat(0x94836f, 0.5, B.kayu), true)
  }
  void a
}
/** Teknik Industri, sayap barat. */
export function industriBarat(t: Tukang, b: Building) {
  t.di(0, 0, 0, -t.alas)
  const a = seeded(b.id), p: Xy = [-229.7, 265.3], q: Xy = [-206, 264.5]
  t.dalam(p[0], p[1], arahnya(p, q), 0, () => gedungPanel(t, jarak(p, q), 18.2, { lantai: LANTAI_TI, m: 6, dasar: 12.6, naik: 1.2 }, a))
}

// ------------------------------------------------------------------------------------------------ gedung utama FTMD

const abuF = cat(0xaeb2ba, 0.75, B.plester), putihF = cat(0xe6e6e1, 0.8), PANEL = 7.6, JENDELA = 4.4, H = 4.3, ATAS = 33.3

/**
 * Kotak beton yang menjorok dari muka gedung: tiap lantai dua petak, masing-masing berlubang segitiga di antara batang
 * miring (Λ lalu V), seperti rangka jembatan.
 */
function kotakRangka(t: Tukang, x0: number, x1: number, zb: number, d: number) {
  const j = t.kulit, y = -d, tb = 0.32, n = Math.round((ATAS - zb) / H), gelapF = cat(0x8f939a, 0.7)
  for (const [u0, u1] of [[x0, x0 + 0.62], [(x0 + x1) / 2 - 0.66, (x0 + x1) / 2 + 0.66], [x1 - 0.62, x1]] as const) j.kotak(u0, y, zb, u1, y + tb, ATAS, abuF, "ka")
  j.kotak(x0, y + tb, zb, x0 + 0.18, 0, ATAS, abuF, "nka"); j.kotak(x1 - 0.18, y + tb, zb, x1, 0, ATAS, abuF, "nka")
  for (let k = 0; k <= n; k++) { const z = zb + k * H; j.kotak(x0, y - 0.012, Math.max(zb, z - 0.62), x1, y + tb, Math.min(ATAS, z + 0.82), abuF, ""); if (k < n) j.bidang([[x0, y + tb, z + 0.8], [x1, y + tb, z + 0.8], [x1, 0, z + 0.8], [x0, 0, z + 0.8]], gelapF); if (k > 0) j.bidang([[x0, 0, z - 0.6], [x1, 0, z - 0.6], [x1, y + tb, z - 0.6], [x0, y + tb, z - 0.6]], gelapF); t.rinci.kotak(x0, y - 0.03, z - 0.03, x1, y - 0.01, z + 0.03, cat(0x7f838a, 0.5), "n") }
  j.bidang([[x0, 0, zb], [x1, 0, zb], [x1, y, zb], [x0, y, zb]], gelapF)
  for (let k = 0; k < n; k++) for (const [i, u0, u1] of [[0, x0 + 0.62, (x0 + x1) / 2 - 0.66], [1, (x0 + x1) / 2 + 0.66, x1 - 0.62]] as const) {
    const za = zb + k * H + 0.82, zc = zb + (k + 1) * H - 0.62, m = (u0 + u1) / 2, yy = y + tb / 2 + 0.01, [p, q] = i ? [zc, za] : [za, zc]
    j.balok([u0 - 0.05, yy, p], [m + 0.14, yy, q], tb - 0.03, 0.74, abuF, false); j.balok([u1 + 0.05, yy, p], [m - 0.14, yy, q], tb - 0.03, 0.74, abuF, false)
  }
  // the crown, darker with dirt, juts out a little more
  j.kotak(x0 - 0.16, y - 0.26, ATAS, x1 + 0.16, 0, ATAS + 0.42, cat(0x9a9d9f, 0.95), "n")
}
/** Gedung utama FTMD: kotak-kotak rangka abu-abu berselang dengan dinding putih, blok kaca biru tua di timur. */
export function ftmd(t: Tukang, b: Building) {
  t.di(0, 0, 0, -t.alas)
  const j = t.kulit, a = seeded(b.id), ZB = 11.8, dasar = 9.4, P = 34.6, bd: Xy = [-232.8, 228.8], tg: Xy = [-170.9, 227.1], L = jarak(bd, tg), W = 26.2
  t.dalam(bd[0], bd[1], arahnya(bd, tg), 0, () => {
    tiapMuka(t, kotakRing(0, 0, L, W), (S, s) => {
      const l: Array<Lubang> = [], panjang = s === "n" || s === "s", kotak: Array<readonly [number, number]> = [], putihnya: Array<readonly [number, number]> = []
      // the bays are counted from the west end: a wider first box, then window bay and box in turn every twelve metres
      if (panjang) { const dari = (u0: number, u1: number) => s === "n" ? [S - u1, S - u0] as const : [u0, u1] as const; kotak.push(dari(0.1, 8.3)); for (let k = 0; k < 5; k++) { const u = 8.3 + k * 12; putihnya.push(dari(u, u + JENDELA)); if (k < 4) kotak.push(dari(u + JENDELA, u + 12)) } }
      else if (s === "b") { kotak.push([0.5, 8.1], [13.1, 20.7]); putihnya.push([8.1, 13.1], [20.7, 25.9]) } else putihnya.push([18.4, 22.4], [22.6, 26])
      for (let k = 0; k < 5; k++) {
        const z = ZB + k * H
        for (const [u, v] of putihnya) { const m = (u + v) / 2; l.push({ a: m - 1.2, b: m + 1.2, z0: z + 1.5, z1: z + 2.65, d: 0.16, kaca: kacaGelap, kusen: { cat: kusenHitam, l: 0.07, b: 0.07, kolom: 3 }, lt: z, tepi: putihF }); t.rinci.kotak(m - 1.3, -0.1, z + 1.42, m + 1.3, 0, z + 1.5, putihF, "n") }
        for (const [u, v] of kotak) l.push(...t.jajar(u + 0.3, v - 0.3, PANEL / 2 - 0.3, 1.9, (x, y) => ({ a: x, b: y, z0: z + 1, z1: z + 3, d: 0.12, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 2, baris: [0.35] }, lt: z })))
      }
      t.dinding(0, S, dasar, P, putihF, l)
      for (const [u, v] of kotak) kotakRangka(t, u, v, ZB, 1.2)
      for (const [u, v] of putihnya) { for (let k = 0; k < 5; k++) t.rinci.kotak(u, -0.035, ZB + k * H - 0.05, v, 0, ZB + k * H + 0.05, cat(0xb5b5b0, 0.8), "n"); if (a() < 0.7) t.ac((u + v) / 2 + 0.6, ZB + Math.floor(a() * 5) * H + 0.2, -0.02) }
      j.kotak(0, -0.1, ATAS + 0.42, S, 0, P + 0.02, putihF, "nk"); j.kotak(0, -0.24, P - 0.02, S, 0.1, P + 0.1, cat(0xd2d1cb, 1), "")
      j.kotak(0, -0.06, dasar, S, 0, ZB - 0.5, cat(0xa8a69e, 0.8, B.beton), "nk")
      for (const [u] of putihnya) t.talang(u + 0.25, dasar, ATAS, 0, cat(0xd9d9d4, 0.6, B.polos))
    })
    // roof: a dark membrane between pale gutters, the stair head with its wide slab, pipes and tanks
    const r = kotakRing(0, 0, L, W); atapDatar(t, r, 33.55, P - 33.55, cat(0xa19d90, 0.9, B.dak), putihF, 0.3); j.poligon(kotakRing(2.5, 2.4, L - 5.5, W - 2.6), 33.6, hitamAtap)
    j.poligon(kotakRing(L - 5.4, W - 9, L - 0.6, W - 2.4), 33.6, cat(0x9c9277, 0.9, B.dak))
    for (let x = 4; x < L - 6; x += 1.05) t.rinci.kotak(x - 0.015, 2.5, 33.6, x + 0.015, W - 2.7, 33.612, cat(0x3a3532, 0.4, B.polos), "k")
    const X0 = 12.4, X1 = 26.2, Y0 = 3.6, Y1 = 14.8, ZK = 37.1
    tiapMuka(t, kotakRing(X0, Y0, X1, Y1), (S, s) => t.dinding(0, S, 33.55, ZK, putihF, s === "n" ? [{ a: 5.4, b: 6.5, z0: 33.65, z1: 36, d: 0.12, pintu: cat(0x5e2f28, 0.4, B.papan) }, { a: 8.4, b: 9.5, z0: 33.65, z1: 36, d: 0.12, pintu: cat(0x5e2f28, 0.4, B.papan) }, { a: 10.8, b: 13.2, z0: 33.9, z1: 36.2, d: 0.1, pintu: cat(0x9ea2a6, 0.5, B.seng) }] : []))
    t.pelat(kotakRing(X0 - 1.1, Y0 - 0.9, X1 + 1.2, Y1 + 1.1), ZK, ZK + 0.2, cat(0xb58768, 0.8, B.dak), putihF, cat(0xc9c8c2, 0.5), null)
    for (const x of [X0 + 2.4, X0 + 7.4, X0 + 11.6]) t.talang(x, 33.6, ZK, Y1 + 0.02, cat(0x9a9d9f, 0.6, B.polos)); for (const x of [X0 + 1.4, X1 - 2.4]) t.rinci.kotak(x, Y1, ZK - 0.5, x + 0.5, Y1 + 0.35, ZK - 0.24, kusenHitam, "")
    for (const y of [14.9, 18.1]) j.balok([X1 + 1.5, y, 33.82], [L - 5.2, y, 33.82], 0.1, 0.1, putihAtap, true)
    j.kotak(L - 6.4, 13.4, 33.6, L - 0.9, 16.8, 34.05, cat(0xa08a5c, 0.6, B.polos), "k"); const tb = cat(0x3f97cf, 0.35, B.polos, 0.6); for (let i = 0; i < 3; i++) { const x = L - 5.5 + i * 1.85; j.silinder(x, 15.1, 34.05, 35.5, 0.85, 0.85, 16, tb, false); j.silinder(x, 15.1, 35.5, 35.78, 0.85, 0.26, 16, tb); for (let k = 0; k < 4; k++) t.rinci.silinder(x, 15.1, 34.25 + k * 0.32, 34.32 + k * 0.32, 0.88, 0.88, 16, tb, false) }
    antena(t, X0 + 9.8, Y0 + 5, ZK + 0.2, 4.6, false); isiAtap(t, 30, 4, L - 8, 11, 33.6, a, { toren: 0, ac: 5, pipa: false })
  })
  // ---- the glass block on the east: navy panes in horizontal bands, a broad white cornice
  const K0 = -168.7, K1 = -159.2, S0 = 226.9, S1 = 243.1, TK = 31.9, navy: Kaca = { w: 0x1b3d63, tirai: 0.05, nyala: 0.35, lantai: H }, rk = cat(0x35597a, 0.2, B.polos, 0.6, 0.3)
  tiapMuka(t, kotakRing(K0, S0, K1, S1), (S, s) => {
    if (s === "b") { t.dinding(0, S, 9.4, TK, putihF); return }
    j.kotak(0, -0.06, 9.4, S, 0, 10.7, cat(0x6f7276, 0.6, B.andesit), "nk"); tiraiKaca(t, 0.15, S - 0.15, 10.7, TK, H, 1.55, 1.08, navy, rk, 0.05)
    for (let z = 11.8; z < TK; z += H) j.kotak(0, -0.14, z - 0.12, S, 0, z + 0.12, cat(0x24425f, 0.2, B.polos, 0.5, 0.3), "nka")
    j.kotak(-0.05, -0.12, 10.7, 0.15, 0.05, TK, cat(0x24425f, 0.2, B.polos, 0.5, 0.3), "ka")
  })
  const at = kotakRing(K0 - 0.3, S0 - 0.4, K1 + 0.5, S1 + 0.5); t.pelat(at, TK, TK + 1.1, cat(0xdfded9, 0.6), cat(0xeeeeea, 0.4), putihF, null); atapDatar(t, at, TK + 1.1, 0.3, cat(0xb9b5a7, 0.8, B.dak), putihF, 1); isiAtap(t, K0 + 1, S0 + 2, K1 - 1, S1 - 2, TK + 1.1, a, { toren: 0, ac: 3 })
  // white finned shaft between the two, with a slot down its middle
  const m0 = -171.6, m1 = -168.7, n1 = 244.4; j.kotak(m0, 239, 9.4, m1, n1, 34.4, putihF, "k"); for (const x of [m0 + 0.1, m0 + 0.75, m1 - 0.95, m1 - 0.3]) j.kotak(x, n1, 9.4, x + 0.2, n1 + 0.5, 34.4, putihF, "k"); j.kotak(m0 + 1.05, n1, 11, m1 - 1.05, n1 + 0.03, 33.4, cat(0x3f4a57, 0.2, B.polos, 0.5), "k")
  // the low north-east terrace, and the entrance canopy on the road side
  j.kotak(-167.8, 243.6, 9.6, -159.4, 249.6, 12.6, cat(0xd8d5cb, 0.7), "k"); j.poligon(kotakRing(-167.8, 243.6, -159.4, 249.6), 12.62, cat(0x8d7a66, 0.8, B.dak)); t.jeruji([-167.7, 249.5, 12.62], [-159.5, 249.5, 12.62], 0.95, kusenHitam, 0.16, 0.022); t.jeruji([-159.5, 249.5, 12.62], [-159.5, 243.7, 12.62], 0.95, kusenHitam, 0.16, 0.022)
  t.pelat(kotakRing(-159.2, 226.6, -155.4, 231.6), 12.9, 13.15, putihF, putihF, cat(0xdcdbd6, 0.4), null); for (const y of [227, 231.2]) j.silinder(-155.8, y, 9.4, 12.9, 0.11, 0.11, 12, kusenPutih, false)
}

// ------------------------------------------------------------------------------------------------ bengkel dan aula

/** Muka selatan laboratorium mesin: tembok putih bernoda dengan namanya, kanopi seng di kakinya, jendela kisi di antara sirip di atas. */
function mukaMesin(t: Tukang, L: number, tinggi: number) {
  const kusam = cat(0xd9d8d2, 1), putihTua = cat(0xcfcec7, 0.9), z = 4.9, n = Math.round(L / 1.95), w = L / n, karat = cat(0x3b332c, 0.4, B.polos, 0.9), tiang = cat(0x93a5b3, 0.4, B.polos, 0.8)
  t.dinding(0, L, -0.9, z, kusam, [{ a: 2, b: 4.4, z0: 0, z1: 2.4, d: 0.2, pintu: cat(0x5d7d8c, 0.4, B.seng, 0.9, 0.2) }, ...t.jajar(6, L - 24, 6.4, 3.2, (x, y) => ({ a: x, b: y, z0: 0.9, z1: 2.3, d: 0.2, kaca: kacaBiasa, kusen: { cat: kusenPutih, kolom: 6, baris: [0.5] }, lt: 0 }))])
  t.kulit.kotak(0, -0.55, z, L, 0, z + 0.14, putihTua, "n"); t.terali([0.2, -0.45, z + 0.14], [L - 0.2, -0.45, z + 0.14], 0.42, cat(0x8d8f8c, 0.5, B.polos), 1, 2.6, 0.025)
  t.dinding(0, L, z, tinggi, putihTua, Array.from({ length: n }, (_, i) => ({ a: i * w + 0.24, b: (i + 1) * w - 0.12, z0: z + 0.9, z1: tinggi - 1, d: 0.1, kaca: kacaGelap, kusen: { cat: kusenPutih, kolom: 2, baris: [0.17, 0.33, 0.5, 0.67, 0.83], l: 0.05 }, lt: 0 })))
  for (let i = 0; i <= n; i++) t.kulit.kotak(i * w - 0.07, -0.5, z + 0.14, i * w + 0.07, 0, tinggi - 0.3, putihTua, "nk")
  t.kulit.kotak(0, -0.62, tinggi - 0.45, L, 0, tinggi + 0.35, putihTua, "n")
  // the lean-to: grey corrugated sheet on pale blue posts
  t.kulit.bidang([[L - 23, -2.3, 2.35], [L, -2.3, 2.35], [L, 0, 2.95], [L - 23, 0, 2.95]], cat(0x9b9fa1, 0.55, B.seng, 0.9, 0.2)); t.kulit.bidang([[L, -2.3, 2.31], [L - 23, -2.3, 2.31], [L - 23, 0, 2.91], [L, 0, 2.91]], cat(0x7d8083, 0.5, B.seng)); t.kulit.kotak(L - 23, -2.34, 2.24, L, -2.28, 2.36, tiang, "")
  for (let x = L - 22.6; x < L; x += 3.7) { t.kulit.kotak(x - 0.06, -2.28, -0.3, x + 0.06, -2.16, 2.3, tiang, "ka"); t.kulit.balok([x, -2.2, 2.2], [x, 0, 2.78], 0.07, 0.1, tiang) }
  tulis(t.kulit, "LABORATORIA MESIN", L - 5.6, 3.72, 0.42, karat, { rata: "tengah", renggang: 0.16, tebal: 0.05 }); tulis(t.rinci, "Fakultas Teknik Mesin dan Dirgantara", L - 5.6, 3.3, 0.2, karat, { rata: "tengah", renggang: 0.1, tebal: 0.03 })
  t.kulit.silinder(L - 12.4, -0.14, 0, z - 0.2, 0.12, 0.12, 10, cat(0xa5644a, 0.6, B.polos)); t.kulit.silinder(L - 12.4, -0.14, z - 0.35, z - 0.1, 0.17, 0.17, 10, cat(0xa5644a, 0.6, B.polos))
}
/** Bengkel Laboratorium Mesin: atap beton berpetak, separuhnya ditutup lembaran putih, dua deret skylight lengkung, sirip miring di timur. */
export function labMesin(t: Tukang, b: Building) {
  t.di(0, 0, 0, -t.alas)
  const a = seeded(b.id), DS = 8.7, T = 9.2, bd: Xy = [-233.5, 181], tg: Xy = [-159.5, 178.5], L = jarak(bd, tg), W = 42.9, KT = 3
  t.dalam(bd[0], bd[1], arahnya(bd, tg), DS, () => {
    const j = t.kulit, d = cat(0xd8d5ca, 0.85), rusuk = cat(0x7f7868, 0.9, B.beton), petak = cat(0x5c574c, 0.95, B.dak)
    tiapMuka(t, kotakRing(0, 0, L - KT, W), (S, s) => {
      if (s === "s") { mukaMesin(t, S, T); return }
      const l: Array<Lubang> = [...t.jajar(0.4, S - 0.4, 5.2, 4.3, (x, y) => ({ a: x, b: y, z0: T - 2.7, z1: T - 1, d: 0.25, kaca: kacaGelap, kusen: { cat: kusenPutih, kolom: 5, baris: [0.5] }, lt: 4 })), ...t.jajar(0.4, S - 0.4, 5.2, 3, (x, y) => a() < 0.45 ? { a: x, b: y, z0: 1, z1: 2.7, d: 0.2, kaca: kacaBiasa, kusen: { cat: kusenPutih, kolom: 4, baris: [0.6] }, lt: 0 } : a() < 0.3 ? { a: x, b: y, z0: 0, z1: 3.4, d: 0.25, pintu: cat(0x5d7d8c, 0.4, B.seng, 0.9, 0.2) } : null)]
      t.dinding(0, S, -0.9, T, d, l); j.kotak(0, -0.35, T - 0.5, S, 0, T + 0.3, d, "n")
      for (let x = 0; x <= S + 0.01; x += S / Math.round(S / 5.2)) j.kotak(x - 0.2, -0.3, -0.4, x + 0.2, 0, T, d, "nk")
      if (s === "t") {
        // the ribs of the roof bend down over the east side to a ledge that shades the walk
        const n = Math.round(S / 2.6), p = S / n
        for (let i = 0; i <= n; i++) j.balok([Math.min(S - 0.1, Math.max(0.1, i * p)), -0.15, T + 0.1], [Math.min(S - 0.1, Math.max(0.1, i * p)), -KT + 0.3, 3.9], 0.17, 0.62, cat(0xe4e1d6, 0.7), true)
        j.kotak(0, -KT - 0.6, 3.5, S, 0, 3.8, cat(0xdad5c4, 0.85), ""); j.kotak(0, -KT - 0.62, 3.8, S, -KT - 0.42, 4.25, cat(0xdad5c4, 0.9), "k")
        for (let x = 2.6; x < S; x += 5.2) j.kotak(x - 0.16, -KT + 0.1, -0.9, x + 0.16, -KT + 0.42, 3.5, d, "ka")
        for (let x = 0.6; x < S; x += 0.75) if (a() < 0.7) t.juntai(a, x, -KT - 0.5, 4.25, 0.5 + a() * 0.35, 0.3, 0.5 + a() * 0.9, 18, [0x55702f, 0x6d8a3a, 0x47622a], 0.02, "majemuk")
      }
    })
    // the waffle: shallow tilted trays between concrete ribs
    const nx = 15, ny = 16, w = (L - KT) / nx, h = W / ny
    j.poligon(kotakRing(0, 0, L - KT, W), T + 0.02, petak)
    for (let i = 0; i <= nx; i++) j.kotak(Math.max(0, i * w - 0.16), 0, T, Math.min(L - KT, i * w + 0.16), W, T + 0.42, rusuk, "k"); for (let k = 0; k <= ny; k++) j.kotak(0, Math.max(0, k * h - 0.1), T, L - KT, Math.min(W, k * h + 0.1), T + 0.36, rusuk, "k")
    for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++) { const x = i * w + 0.17, y = k * h + 0.11, y1 = (k + 1) * h - 0.11; lereng(t, [[x, y, T + 0.3], [x + w - 0.34, y, T + 0.3], [x + w - 0.34, y1, T + 0.08], [x, y1, T + 0.08]], { ...petak, w: [0x5c574c, 0x615b4f, 0x575248][Math.floor(a() * 3)]! }) }
    // white sheets over the northern half: six by four panels with a narrow valley between them
    const sheet = cat(0xf1f1ee, 0.3, B.spandek, 0.8), U0 = 19.4, bx = [1.4, 10.6, 20.6, 30.7, 40.7, 50.7, 58]
    for (let i = 0; i < 6; i++) for (let k = 0; k < 4; k++) { if (i === 0 && k === 3) { const x0 = 3.8, x1 = bx[1]! - 0.35, y0 = U0 + k * 4.95; lereng(t, [[x0, y0 + 0.1, T + 0.75], [x1, y0 + 0.1, T + 0.75], [x1, y0 + 4.5, T + 0.95], [x0, y0 + 4.5, T + 0.95]], sheet); continue } const x0 = bx[i]!, x1 = bx[i + 1]! - 0.35, y0 = U0 + k * 4.95; lereng(t, [[x0, y0 + 0.1, T + 0.75], [x1, y0 + 0.1, T + 0.75], [x1, y0 + 4.65, T + 0.95], [x0, y0 + 4.65, T + 0.95]], sheet); j.kotak(x0, y0 + 0.1, T + 0.3, x1, y0 + 0.16, T + 0.75, sheet, "k"); j.kotak(x0, y0 + 4.59, T + 0.3, x1, y0 + 4.65, T + 0.95, sheet, "k") }
    // two rows of barrel skylights
    const kaca2 = cat(0x9a8a78, 0.5, B.polos, 0.45)
    for (const [x0, x1] of [[61.6, 65.8], [66.4, 70.7]] as const) for (let k = 0; k < 7; k++) { const y = 21.4 + k * 2.62; j.kisi([x0, x1].map((x) => Array.from({ length: 9 }, (_, i): V3 => { const g = (i / 8) * Math.PI; return [x, y + 0.85 - Math.cos(g) * 0.85, T + 0.4 + Math.sin(g) * 0.7] })), kaca2, false); for (const x of [x0, x1]) { const p = Array.from({ length: 9 }, (_, i): V3 => { const g = (i / 8) * Math.PI; return [x, y + 0.85 - Math.cos(g) * 0.85, T + 0.4 + Math.sin(g) * 0.7] }); j.bidang(x === x1 ? p : p.reverse(), rusuk) } }
    for (let i = 0; i < 7; i++) { const x = 6 + a() * 58, y = 3 + a() * 13; j.silinder(x, y, T + 0.3, T + 0.85, 0.28, 0.28, 12, cat(0xd9d9d5, 0.3, B.polos, 0.5, 0.5), false); j.silinder(x, y, T + 0.85, T + 1.2, 0.42, 0.12, 12, cat(0xd9d9d5, 0.3, B.polos, 0.5, 0.5)) }
  })
}
/** Aula laboratorium di antara bengkel dan gedung selatan: atap lembaran cokelat abu dalam tiga kolom, lubang angin berkarat di timur. */
export function aulaDirgantara(t: Tukang, b: Building) {
  t.di(0, 0, 0, -t.alas)
  const a = seeded(b.id), DS = 8.6, T = 9.4, bd: Xy = [-234.4, 142.6], tg: Xy = [-190.1, 141.4], L = jarak(bd, tg), W = 32.6, j = t.kulit, d = cat(0xd9d5c8, 0.9), karat = cat(0x9c5f38, 0.7, B.seng, 0.95, 0.1)
  t.dalam(bd[0], bd[1], arahnya(bd, tg), DS, () => {
    tiapMuka(t, kotakRing(0, 0, L, W), (S, s) => {
      const l: Array<Lubang> = s === "t" ? [{ a: 3, b: 6, z0: 0, z1: 3.6, d: 0.3, pintu: cat(0x60707a, 0.5, B.seng, 0.9, 0.2) }, ...t.jajar(8, S - 1, 4.6, 3, (x, y) => ({ a: x, b: y, z0: 1.1, z1: 2.6, d: 0.2, kaca: kacaBiasa, kusen: { cat: kusenPutih, kolom: 4, baris: [0.6] }, lt: 0 }))] : t.jajar(0.4, S - 0.4, 5.4, 4.4, (x, y) => ({ a: x, b: y, z0: T - 3, z1: T - 1.5, d: 0.25, kaca: kacaGelap, kusen: { cat: kusenPutih, kolom: 5, baris: [0.5] }, lt: 4 }))
      t.dinding(0, S, -0.9, T, d, l); j.kotak(-0.1, -0.45, T - 0.55, S + 0.1, 0, T + 0.3, d, "n")
      for (let x = 0; x <= S + 0.01; x += S / Math.round(S / 5.4)) j.kotak(x - 0.18, -0.28, -0.4, x + 0.18, 0, T - 0.5, d, "nk")
      // rusted louvre sheets under the east eaves
      if (s === "t") for (let i = 0; i < 6; i++) { const x = 1.2 + i * 5.1; t.kulit.bidang([[x, -0.75, T - 2.1], [x + 4.6, -0.75, T - 2.1], [x + 4.6, -0.02, T - 0.6], [x, -0.02, T - 0.6]], { ...karat, w: [0x9c5f38, 0xa9693c, 0x8d5534][i % 3]! }); t.kulit.bidang([[x + 4.6, -0.75, T - 2.12], [x, -0.75, T - 2.12], [x, -0.02, T - 0.62], [x + 4.6, -0.02, T - 0.62]], karat) }
    })
    // grey-brown sheets: three columns, a dark joint every five metres
    const kol = [0.3, 14.4, 29, L - 0.4], c = cat(0x7b7364, 0.85, B.spandek, 0.95, 0.04), sela = cat(0x46403a, 0.5, B.polos)
    j.poligon(kotakRing(0, 0, L, W), T + 0.05, sela)
    for (let i = 0; i < 3; i++) for (let k = 0; k < 7; k++) { const x0 = kol[i]! + 0.12, x1 = kol[i + 1]! - 0.12, y0 = 0.3 + k * 4.6, y1 = y0 + 4.42; lereng(t, [[x0, y0, T + 0.32], [x1, y0, T + 0.32], [x1, y1, T + 0.2], [x0, y1, T + 0.2]], { ...c, w: [0x7b7364, 0x817969, 0x756d5f][(i * 3 + k) % 3]! }) }
    for (const x of [0, L - 0.35]) j.kotak(x, 0, T, x + 0.35, W, T + 0.45, putihT, "k"); j.kotak(0, W - 0.3, T, L, W, T + 0.42, putihT, "k")
    // the low strip along the east side and the slab bridging over to the workshop
    j.kotak(L, 0.5, 3.4, L + 2.2, W - 0.8, 3.7, cat(0x6d6a64, 0.7, B.dak), ""); for (let y = 2; y < W - 1; y += 5) j.kotak(L + 1.85, y, -0.9, L + 2.05, y + 0.2, 3.4, d, "ka")
    j.kotak(21, W, 4.6, 26, W + 5.4, 5, cat(0xb8ae97, 0.8, B.dak), ""); for (const x of [21.2, 25.6]) j.kotak(x, W + 4.6, -0.9, x + 0.25, W + 4.85, 4.6, d, "ka")
    for (let i = 0; i < 5; i++) { const x = 4 + a() * (L - 8), y = 3 + a() * (W - 6); j.kotak(x - 0.4, y - 0.4, T + 0.2, x + 0.4, y + 0.4, T + 0.85, cat(0x9b9f9f, 0.5, B.seng, 0.8, 0.3), "k") }
  })
}

// ------------------------------------------------------------------------------------------------ gedung selatan

/** Gedung selatan FTMD (Teknik Mesin, Teknik Penerbangan): blok timur berujung polos dengan ceruk dalam, sayap barat yang panjang. */
export function ftmdSelatan(t: Tukang, b: Building) {
  t.di(0, 0, 0, -t.alas)
  const a = seeded(b.id), j = t.kulit, Z = [8.65, 12.85, 16.9, 20.85, 24.9] as const, dasar = 7.6
  // ---- the east block: long sides north and south, its gable to the road
  const bd: Xy = [-179.6, 123.2], tg: Xy = [-163.5, 122.5], L = jarak(bd, tg), W = 29
  t.dalam(bd[0], bd[1], arahnya(bd, tg), 0, () => {
    const G0 = 10.9, G1 = 15.2, D = 4.6
    tiapMuka(t, kotakRing(0, 0, L, W), (S, s) => {
      if (s === "n" || s === "s") { mukaPanel(t, S, { lantai: Z, m: 5.4, dasar, d: 1.5, rangka: false }, a); return }
      if (s === "b") { mukaUjung(t, S, { lantai: Z, m: 6, dasar }, 1.9, [2, 3].flatMap((f) => jendela(t, 17, 27, Z[f]!, 3.2, 2.2, 1, 2.6, kusenMerah, { kaca: kacaTua }))); return }
      // the gable: blank stained walls either side of a deep slot, a band at every floor
      for (const [x0, x1] of [[0, G0], [G1, S]] as const) {
        t.dinding(x0, x1, dasar, Z[4], krem)
        for (let f = 1; f < 4; f++) j.kotak(x0, -0.16, Z[f]! - 0.44, x1, 0, Z[f]! + 0.08, putihT, "n")
      }
      const pk = 1.9, m = S / 2, zt = (x: number) => Z[4] + 0.35 + pk * (1 - Math.abs(x - m) / m)
      j.bidang([[0, 0, Z[4]], [S, 0, Z[4]], [S, 0, zt(S)], [m, 0, zt(m)], [0, 0, zt(0)]], krem); j.kotak(-0.4, -0.24, Z[4] - 0.55, S + 0.4, 0, Z[4] + 0.02, putihT, "n")
      for (const k of [0, 1]) j.balok([k ? S + 0.1 : -0.1, 0.05, Z[4] + 0.4], [m, 0.05, Z[4] + 0.4 + pk], 0.36, 0.26, putihT, true)
      for (const x of [0.02, G0 - 0.6, G1, S - 0.62]) j.kotak(x, -0.12, dasar, x + 0.6, 0, Z[4] - 0.5, putihT, "nka")
      for (const [i, x] of [G0, G1].entries()) t.dalam(x, i ? D : 0, i ? -Math.PI / 2 : Math.PI / 2, 0, () => t.dinding(0, D, dasar, Z[4] - 0.5, krem, i ? [] : Z.slice(0, 4).map((z): Lubang => ({ a: 0.6, b: D - 0.3, z0: z + 0.9, z1: z + 3.2, d: 0.12, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 3, baris: [0.7] }, lt: z }))))
      t.dinding(G0, G1, dasar, Z[4] - 0.5, krem, Z.slice(0, 4).map((z): Lubang => ({ a: G0 + 0.5, b: G1 - 0.4, z0: z + 1.15, z1: z + 3.2, d: 0.12, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 3, baris: [0.7] }, lt: z })), D)
      for (let f = 1; f < 4; f++) { j.kotak(G0 + 0.5, D - 0.06, Z[f]! + 0.1, G1 - 0.4, D, Z[f]! + 1.1, bataT, "n"); j.kotak(G0, D - 0.5, Z[f]! - 0.3, G1, D, Z[f]!, putihT, "n") }
      j.bidang([[G0, D, Z[4] - 0.5], [G1, D, Z[4] - 0.5], [G1, 0, Z[4] - 0.5], [G0, 0, Z[4] - 0.5]], cat(0xcfccc1, 0.6))
      t.dalam(G0, 0, Math.PI / 2, 0, () => { for (let f = 1; f < 4; f++) for (const x of [1.2, 2.5]) if (a() < 0.8) t.ac(x, Z[f]! + 0.12, -0.02) })
      tulis(t.kulit, "TEKNIK PENERBANGAN", G1 + 5.6, Z[2] - 0.33, 0.26, cat(0x8f8d86, 0.3, B.polos), { rata: "tengah", font: "serif", tebal: 0.04, y: -0.17, renggang: 0.2 }); tulis(t.kulit, "TEKNIK MESIN", G1 + 5.6, Z[1] - 0.33, 0.26, cat(0x8f8d86, 0.3, B.polos), { rata: "tengah", font: "serif", tebal: 0.04, y: -0.17, renggang: 0.2 })
      // festoon cable along the edges
      for (const x of [0.75, S - 0.75]) t.rinci.pipa([[x, -0.17, dasar + 1], [x, -0.17, Z[4] + 0.2]], 0.018, 4, kusenHitam, false); t.rinci.pipa([[0.1, -0.12, Z[4] + 0.1], [m, -0.12, Z[4] + pk], [S - 0.1, -0.12, Z[4] + 0.1]], 0.018, 4, kusenHitam, false)
      for (let x = 0.6; x < S; x += 0.9) t.rinci.kotak(x - 0.03, -0.16, zt(x) - 0.42, x + 0.03, -0.1, zt(x) - 0.32, cat(0xe8e4d2, 0.1, B.polos), "")
    })
    atapLembar(t, L, W, Z[4], 1.9, [], cat(0xe3e3de, 0.55, B.spandek, 0.85)); antena(t, L - 1.4, W / 2 + 1.6, Z[4] + 1.8, 7.5, false); antena(t, 3, W / 2 - 4, Z[4] + 1.4, 5)
  })
  // ---- the stair shaft at the joint, the middle part and the west wing
  j.kotak(-187.6, 141, dasar, -181, 144.8, 25.6, putihF, "k"); for (let f = 1; f < 4; f++) j.kotak(-187.4, 144.8, Z[f]! - 0.4, -181.2, 144.84, Z[f]! + 0.1, cat(0x30343a, 0.2, B.polos), "k")
  const sy: Xy = [-234.5, 126.2], st: Xy = [-189.5, 126], LS = jarak(sy, st), WS = 16
  t.dalam(sy[0], sy[1], arahnya(sy, st), 0, () => {
    tiapMuka(t, kotakRing(0, 0, LS, WS), (S, s) => { if (s === "n" || s === "s") mukaPanel(t, S, { lantai: Z, m: 5.6, dasar, d: 1.2, rangka: false }, a); else mukaUjung(t, S, { lantai: Z, m: 6, dasar }, 1.1) })
    atapLembar(t, LS, WS, Z[4], 1.1, [], cat(0xdcdcd7, 0.6, B.spandek, 0.85))
  })
  const tengah: Array<Xy> = [[-189.5, 126.4], [-179.6, 124], [-179.4, 142.6], [-189.5, 141.6]]
  tiapMuka(t, tengah, (S, s) => { if (s === "s" || s === "n") t.dinding(0, S, dasar, 24.2, krem, Z.slice(0, 4).flatMap((z) => jendela(t, 0.5, S - 0.5, z, 3.1, 2.3, 1, 2.8, kusenMerah, { kolom: 2, kaca: kacaTua }))) })
  atapDatar(t, tengah, 24.2, 0.6, dakT, putihT); for (const [x, y, w] of [[-186.5, 129.5, 0x2d6fa8], [-184.3, 129.3, 0xd9772b], [-186.3, 131.7, 0x2d6fa8], [-184.1, 131.5, 0xd9772b], [-181.8, 130.2, 0x2d6fa8]] as const) { const c = cat(w, 0.4, B.polos, 0.6); j.silinder(x, y, 24.4, 26.1, 0.8, 0.8, 16, c, false); j.silinder(x, y, 26.1, 26.4, 0.8, 0.24, 16, c); for (let k = 0; k < 4; k++) t.rinci.silinder(x, y, 24.7 + k * 0.36, 24.77 + k * 0.36, 0.83, 0.83, 16, c, false) }
  isiAtap(t, -188.5, 134, -181, 140.5, 24.2, a, { toren: 0, ac: 4 })
  // the second stair, a plain white box on the north side of the wing
  j.kotak(-213.2, 142.2, dasar, -208.6, 145.6, 26, putihF, "k"); j.poligon(kotakRing(-213.2, 142.2, -208.6, 145.6), 26.01, dakT)
}
