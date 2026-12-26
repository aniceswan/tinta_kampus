/**
 * Labtek X (Teknik Kimia) dan Labtek XI (SITH): dua gedung biru kelabu yang saling membelakangi. Denah, garis petak dan letak
 * balkon cawannya dibaca dari citra satelit; tinggi, sirip dan relung inti tangganya dari foto jalan yang diluruskan memakai
 * letak kamera hasil hitungan balik: sepuluh petak persis 7,2 m, inti tangganya petak keenam dari timur, empat lantai setinggi
 * 4,8 m. Tembok atapnya 4,5 m di sisi luar (utara untuk X, selatan untuk XI) dengan dua lubang persegi tiap petak, menjorok
 * 1,45 m dari dinding, lalu menurun di kedua ujung ke sisi yang rendah.
 */
import type { Building } from "../../campus.ts"
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import type { Jaring, V3 } from "../jaring.ts"
import { lebarTulisan, tulis } from "../huruf.ts"
import { lereng } from "./gunungan.ts"
import { B, type Cat, type Kaca, type Lubang, type Tukang } from "./tukang.ts"
import { aluminium, atapPelana, bingkai, dakBeton, isiAtap, kacaGelap, kotakRing, kusenPutih, tiapMuka } from "./unsur.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const biru = cat(0x8c9db4, 0.45), tua = cat(0x748ba9, 0.35), sirip = cat(0xadc4d9, 0.35, B.polos, 0.9), parit = cat(0x5f6d80, 0.2, B.polos), terang = cat(0x94a5bd, 0.45)
const LOGAM = [0xb6b5b9, 0xa9a8ac, 0xbfbec1, 0x9b9a9e, 0xb0afb3]
const logam = cat(0xb7b6ba, 0.7, B.polos, 0.6, 0.35), jahitan = cat(0xdcdcd8, 0.3, B.polos, 0.8), merah = cat(0x96292d, 0.45, B.polos, 0.78, 0.05)
const PETAK = 7.2, H = 4.8, LANTAI = 4, TEPI = 0.32, INTI0 = TEPI + 5 * PETAK, INTI1 = INTI0 + PETAK, MENJOROK = 1.45, TEBAL = 0.32, SOFIT = 0.35, LIS = 0.73, PARAPET = 3.75, RELUNG = 1.1
/** Tujuh sirip per petak: empat bidang 1,2 m di tengah, dua bidang sempit di tepi. */
const SIRIP = [0.3, 1.2, 2.4, 3.6, 4.8, 6, 6.9] as const
/** Balkon cawan `[lantai, jarak pusat dari ujung timur, setengah panjang]` tiap sisi panjang, dibaca dari citra. */
const CAWAN: Record<"xn" | "xs" | "xin" | "xis", ReadonlyArray<readonly [number, number, number]>> = {
  xn: [[3, 12.7, 4.95], [3, 31.3, 4.95], [3, 48.9, 4.95], [3, 66.4, 4.95], [2, 7.5, 3.4], [2, 30.4, 5], [2, 47.1, 3.3], [2, 57.4, 3.5], [2, 68.1, 3.2], [1, 48.9, 4.95]],
  xin: [[3, 13.7, 6.6], [3, 31.6, 3.2], [3, 57.2, 3.2], [3, 67.8, 3.1], [2, 6.6, 3.45], [2, 26.4, 5.1], [2, 53, 3.2], [2, 63.9, 3.3], [1, 67.2, 3.2], [1, 19.4, 3.3]],
  xis: [[3, 22.4, 3.45], [3, 8, 3.45], [2, 29.6, 3.45], [2, 15.2, 3.45], [1, 11.6, 3.2], [3, 46.9, 3.2], [3, 61.3, 3.2], [2, 54.1, 3.2], [2, 64.9, 3.45], [1, 50.5, 3.45]],
  xs: [[3, 13.6, 4.95], [3, 30.6, 3.3], [3, 57.2, 4.95], [2, 6.8, 3.4], [2, 25.6, 4.95], [2, 48.3, 3.3], [2, 65, 3.4], [1, 15.2, 3.3], [1, 61.2, 3.3]],
}

/** Cawan duduk pas di petak: selebar satu, satu setengah, atau dua petak, bergeser tiap setengah petak. */
const pasDiPetak = (d: number, p: number): readonly [number, number] => { const [o, q] = p > 6 ? [7.52, 6.95] as const : p > 4 ? [5.72, 5.3] as const : [3.92, 3.42] as const; return [o + Math.round((d - o) / 3.6) * 3.6, q] }

export function labtekBiru(t: Tukang, b: Building, sepuluh: boolean) {
  bingkai(t, b)
  const ex = 5 * PETAK + TEPI, a = seeded(b.id), top = LANTAI * H, y0 = sepuluh ? -22.2 : -6, y1 = sepuluh ? 5.6 : 21.8, E = MENJOROK
  // distance of each bay from the east end; the stair core stands between the fifth and the sixth
  const dari = [0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => (i < 5 ? TEPI + i * PETAK : INTI1 + (i - 5) * PETAK)), inti = (INTI0 + INTI1) / 2
  const siripnya = sepuluh ? cat(0xc7cbcb, 0.6, B.polos, 0.9) : sirip, luar = kotakRing(-ex, y0, ex, y1), ring = kotakRing(-ex, y0 + E, ex, y1 - E), kaca: Kaca = { ...kacaGelap, tirai: 0.35, lantai: H }
  // ------------------------------------------------ the two long sides: a wall set back 1.4 m between end walls that reach out to the parapet
  tiapMuka(t, ring, (L, s) => {
    if (s === "t" || s === "b") return
    const j = t.kulit, r = t.rinci, x = (d: number, w = 0) => (s === "n" ? d : L - d - w), petak = dari.map((d) => x(d, PETAK)), c0 = x(INTI0, INTI1 - INTI0), c1 = c0 + INTI1 - INTI0, atas = top - SOFIT
    const l: Array<Lubang> = petak.flatMap((u) => Array.from({ length: LANTAI }, (_, f): Lubang => ({ a: u + 0.3, b: u + PETAK - 0.3, z0: f * H + 1.18, z1: f * H + 3.36, d: 0.16, kaca, kusen: { cat: kusenPutih, l: 0.06, kolom: 6, baris: [0.52] }, lt: f * H })))
    t.dinding(0, c0, 0, top, biru, l.filter((q) => q.b < c0)); t.dinding(c1, L, 0, top, biru, l.filter((q) => q.a > c1))
    for (const [p, q, lewati] of [[0, TEBAL, "nba"], [L - TEBAL, L, "nta"]] as const) j.kotak(p, -E + 0.02, 0, q, 0, atas, terang, lewati)
    j.bidang([[0, 0, atas], [L, 0, atas], [L, -E, atas], [0, -E, atas]], biru)
    // columns show as dark strips between the last fin of one bay and the first of the next, a rain pipe runs past them, a pale beam end carries the parapet
    const tiang = new Set(petak.flatMap((u) => [u, u + PETAK]).map((u) => Math.round(u * 100) / 100))
    for (const u of tiang) {
      if (u < 0.5 || u > L - 0.3 || (u > c0 - 0.1 && u < c1 + 0.1)) continue
      for (let f = 0; f < LANTAI; f++) j.kotak(u - 0.21, -0.2, f * H + 0.16, u + 0.21, 0, f * H + 3.62, tua, "nk")
      j.silinder(u + 0.03, -0.27, 0, top - SOFIT, 0.05, 0.05, 8, tua, false); j.kotak(u - 0.17, -E + 0.3, top - LIS + 0.05, u + 0.17, 0, atas, cat(0xb9b6aa, 0.5), "na")
    }
    petak.forEach((u) => {
      for (let f = 0; f < LANTAI; f++) {
        const z = f * H, za = z + 3.36, zb = z + 3.74
        // seven fins to a bay, tapering above the upper of two shelves and running down past the sill
        for (const o of SIRIP) {
          const q = u + o, g = 0.045
          j.kotak(q - g, -0.48, z + 0.2, q + g, 0, za, siripnya, "na")
          j.bidang([[q - g, -0.48, za], [q + g, -0.48, za], [q + g, -0.05, zb], [q - g, -0.05, zb]], siripnya); j.bidang([[q + g, -0.48, za], [q + g, 0, za], [q + g, -0.05, zb]], siripnya); j.bidang([[q - g, 0, za], [q - g, -0.48, za], [q - g, -0.05, zb]], siripnya)
        }
        for (const h of [2.32, 3.36]) j.kotak(u + 0.26, -0.46, z + h - 0.05, u + PETAK - 0.26, -0.02, z + h + 0.05, siripnya, "n")
        // the slab edge below every storey, weep slots under the sills, a vent beside a column
        if (f > 0) j.kotak(u + 0.12, -0.1, z - 0.07, u + PETAK - 0.12, 0, z + 0.02, biru, "nbt")
        for (const o of [1.5, 2.7, 3.9, 5.1]) r.kotak(u + o, -0.008, z + 0.44, u + o + 0.27, 0, z + 0.5, parit, "nk")
        if (a() < 0.7) { const q = u + (a() < 0.5 ? 0.85 : PETAK - 0.85); r.kotak(q - 0.17, -0.02, z + 3.95, q + 0.17, 0, z + 4.29, a() < 0.4 ? kusenPutih : biru, "n"); r.kotak(q - 0.11, -0.026, z + 4.01, q + 0.11, 0, z + 4.23, cat(0x1d2226, 0.2, B.polos), "nk") }
        // air conditioners stand on the upper shelf or hang under the sill
        if (a() < 0.16) t.ac(u + 1.8 + Math.floor(a() * 4) * 1.2, za + 0.06, -0.06, false); if (a() < 0.06) t.ac(u + 1.8 + Math.floor(a() * 4) * 1.2, z + 0.3, -0.05)
      }
    })
    for (const [f, d, p] of CAWAN[`${sepuluh ? "x" : "xi"}${s}`]) { const [c, q] = pasDiPetak(d, p); mangkuk(t, x(c), f * H - 0.02, q, q > 4 ? 1.5 : 1.25, a) }
    // ------------------------------------------------ the stair core: a deep niche between two walls, with glass blocks, slots and small squares
    const plafon = top - 0.02
    for (const [p, q] of [[c0, c0 + 0.32], [c1 - 0.32, c1]] as const) j.kotak(p, -E + 0.02, 0, q, RELUNG, plafon, terang, "na")
    j.bidang([[c0, RELUNG, 0], [c1, RELUNG, 0], [c1, RELUNG, plafon], [c0, RELUNG, plafon]], biru); j.bidang([[c0, RELUNG, plafon], [c1, RELUNG, plafon], [c1, -E + 0.05, plafon], [c0, -E + 0.05, plafon]], biru)
    const muka = RELUNG, m0 = c0 + 0.32, blok = cat(sepuluh ? 0x6b717c : 0xb5a98a, 0.5, B.polos, 0.45, 0.1), gelap = cat(0x1d2226, 0.2, B.polos, 0.4), v = 2.62
    for (let f = 1; f < LANTAI; f++) {
      const z = f * H
      for (const [o, w] of [[0.2, 1.27], [4.95, 1.08]] as const) {
        const q0 = m0 + o, q1 = q0 + w, z0 = z + 0.48; j.kotak(q0, muka - 0.03, z0, q1, muka, z0 + v, blok, "nk")
        for (let e = 0; e < 7; e++) r.kotak(q0 + (w * e) / 6 - 0.012, muka - 0.04, z0, q0 + (w * e) / 6 + 0.012, muka - 0.03, z0 + v, jahitan, "nk"); for (let e = 0; e < 15; e++) r.kotak(q0, muka - 0.04, z0 + (v * e) / 14 - 0.012, q1, muka - 0.03, z0 + (v * e) / 14 + 0.012, jahitan, "nk")
      }
      for (const o of [1.96, 3.52]) { j.kotak(m0 + o, muka - 0.06, z + 2.5, m0 + o + 1.04, muka, z + 3.06, jahitan, "n"); j.kotak(m0 + o + 0.06, muka - 0.066, z + 2.56, m0 + o + 0.98, muka, z + 3, gelap, "nk") }
      for (const o of [3.5, 4.25]) j.kotak(m0 + o, muka - 0.02, z + 4.14, m0 + o + 0.3, muka, z + 4.46, gelap, "nk")
      r.kotak(m0, muka - 0.006, z + 0.32, c1 - 0.32, muka, z + 0.36, parit, "nkbt")
    }
    j.kotak(m0 + 2.1, muka - 0.05, 0, m0 + 3.9, muka, 2.3, cat(0x59636e, 0.4, B.polos, 0.6, 0.2), "nk")
  })
  // ------------------------------------------------ the ends: flat walls whose top slopes from the high parapet to the low one
  const tinggiSisi = sepuluh ? "n" : "s", rendah = sepuluh ? 1.3 : 1.5
  tiapMuka(t, luar, (L, s) => {
    const z1 = top + PARAPET, z0 = top - LIS
    if (s === "t" || s === "b") {
      const l: Array<Lubang> = []; for (let f = 1; f < LANTAI; f++) l.push({ a: L * 0.42, b: L * 0.58, z0: f * H + 0.7, z1: f * H + 4, d: 0.3, kaca, kusen: { cat: kusenPutih, kolom: 3, baris: [0.5] }, lt: f * H })
      if (s === "t" && !sepuluh) l.push({ a: L * 0.5 - 1.5, b: L * 0.5 + 1.5, z0: 0, z1: 2.7, d: 0.3, kaca, kusen: { cat: kusenPutih, kolom: 4, baris: [0.78] }, lt: 0 })
      t.dinding(0, L, 0, top, terang, l); for (let f = 1; f <= LANTAI; f++) t.rinci.kotak(0, -0.005, f * H - 0.02, L, 0, f * H + 0.02, parit, "nkbta")
      for (let i = 0; i < 3; i++) { t.talang(3 + i * (L / 2 - 3), 0, top, 0, tua); if (a() < 0.7) t.ac(L * (0.2 + a() * 0.15) + (i % 2) * L * 0.45, Math.floor(a() * 4) * H + 0.3) }
      const keTinggi = (s === "t") === (tinggiSisi === "n"), h0 = keTinggi ? rendah : PARAPET, h1 = keTinggi ? PARAPET : rendah, m: Array<V3> = [[0, 0, top], [L, 0, top], [L, 0, top + h1], [0, 0, top + h0]]
      t.kulit.bidang(m, terang); t.kulit.bidang([...m].reverse().map(([x, , z]): V3 => [x, TEBAL, z]), biru); t.kulit.balok([0, TEBAL / 2, top + h0 + 0.04], [L, TEBAL / 2, top + h1 + 0.04], TEBAL + 0.1, 0.1, tua, true)
    } else if (s === tinggiSisi) {
      // the high parapet, two square holes to a bay between two scored lines, lightning rods on top
      const lub = Array.from({ length: 20 }, (_, i): Lubang => { const d = TEPI + PETAK / 4 + (i * PETAK) / 2, c = s === "n" ? d : L - d; return { a: c - 0.58, b: c + 0.58, z0: top + 1.6, z1: top + 2.6, d: TEBAL, kaca: null } })
      t.dinding(0, L, z0, z1, terang, lub); t.dalam(L, TEBAL, Math.PI, 0, () => t.dinding(0, L, z0, z1, biru, lub.map((q) => ({ ...q, a: L - q.b, b: L - q.a, d: 0.01 })))); t.kulit.kotak(0, 0, z0, L, TEBAL, z0 + 0.01, biru, "nbtsa")
      t.kulit.kotak(-0.05, -0.05, z1, L + 0.05, TEBAL + 0.03, z1 + 0.1, tua, "")
      for (const z of [1.28, 2.62]) t.rinci.kotak(0, -0.005, top + z - 0.014, L, 0, top + z + 0.014, parit, "nkbta"); for (const q of lub) t.rinci.kotak(q.a - 0.66, -0.005, top + 1.6, q.a - 0.632, 0, top + 2.62, parit, "nkbta")
      for (let i = 1; i < 13; i++) t.rinci.balok([(i * L) / 13, 0.16, z1 + 0.1], [(i * L) / 13, 0.16, z1 + 0.55], 0.022, 0.022, aluminium)
    } else { t.kulit.kotak(0, 0, z0, L, TEBAL, top + rendah, terang, ""); t.kulit.kotak(-0.05, -0.05, top + rendah, L + 0.05, TEBAL + 0.03, top + rendah + 0.1, tua, ""); t.rinci.kotak(0, -0.005, top + 0.02, L, 0, top + 0.05, parit, "nkbta") }
  })
  sayapBarat(t, a, ex, sepuluh)
  // ------------------------------------------------ roof sheets behind it, and the plant rooms over the stairs
  t.kulit.poligon(ring, top, dakBeton)
  const c = ex - inti, x0 = -ex + 2.1, x1 = ex - 2.1, v0 = sepuluh ? -20.4 : -3.8, v1 = sepuluh ? 3 : 18.8, z = top + 0.7, naik = 1.1
  const barat = cat(sepuluh ? 0x8c8d83 : 0xccc9bb, 0.55, B.spandek, 0.92, 0.12), timur = cat(sepuluh ? 0xbab7a9 : 0xd0cdbf, 0.55, B.spandek, 0.92, 0.12)
  atapPelana(t, x0, v0, c - 3.4, v1, z, z + naik, 0.2, "x", barat, biru, biru); atapPelana(t, c + 3.4, v0, x1, v1, z, z + naik, 0.2, "x", timur, biru, biru)
  const m = (v0 + v1) / 2, tinggi = (y: number) => z + naik * (1 - Math.abs(y - m) / ((v1 - v0) / 2)) + 0.03
  const lembar = (p: number, q: number, u: number, v: number, w: Cat) => lereng(t, [[p, u, tinggi(u)], [q, u, tinggi(u)], [q, v, tinggi(v)], [p, v, tinggi(v)]], w)
  if (sepuluh) {
    // newer sheets patched in: pale strips in the west, a grey one beside the stairs
    for (const [p, q] of [[c - 27.2, c - 25.2], [c - 20, c - 18.2]] as const) lembar(p, q, v0 + 0.2, m - 0.2, { ...timur, w: 0xc4c1b4 })
    lembar(c + 3.7, c + 8.4, v0 + 0.2, m - 0.2, { ...barat, w: 0x9b9a8e }); lembar(c + 3.7, c + 8.4, m + 0.2, v1 - 0.2, { ...barat, w: 0x97978b })
    t.kulit.kotak(c - 3.7, v0 - 0.4, top, c + 3.7, v0 + 10.6, top + 6.1, cat(0x7f8a9b, 0.5)); t.kulit.kotak(c - 3.85, v0 - 0.55, top + 6.1, c + 3.85, v0 + 10.75, top + 6.25, cat(0xc9cac6, 0.5, B.spandek, 0.9, 0.15), "")
    t.kulit.kotak(c - 3.7, v0 + 10.6, top, c + 3.7, v1, top + 1.25, cat(0xc4c2b8, 0.6, B.spandek, 0.9, 0.1)); isiAtap(t, c - 2.8, v0 + 1, c + 2.8, v0 + 9.4, top + 6.25, a, { toren: 1, ac: 1, antena: 1 })
  } else {
    for (const [p, u, q, v, h, w] of [[c - 3.5, 0.6, c + 3.5, 13.2, 5.6, 0xd8d6cb], [c - 10.2, 3.6, c - 3.5, 12.4, 3, 0xb9b9b0], [c + 3.5, 6, c + 9.9, 18.6, 3.4, 0xd5d3c8]] as const) { t.kulit.kotak(p, u, top, q, v, top + h, biru); t.kulit.kotak(p - 0.2, u - 0.2, top + h, q + 0.2, v + 0.2, top + h + 0.14, cat(w, 0.55, B.spandek, 0.92, 0.1), "") }
    t.kulit.kotak(c - 10.2, 12.4, top + 0.2, c - 3.5, v1, top + 1.1, cat(0x55585a, 0.7, B.dak)); isiAtap(t, c - 9.6, 12.8, c - 4.2, v1 - 0.4, top + 1.1, a, { toren: 1, ac: 3, antena: 1 }); isiAtap(t, c - 3, 1.2, c + 3, 12.6, top + 5.74, a, { toren: 0, ac: 1, antena: 1, pipa: false })
  }
  if (sepuluh) teknikKimia(t, a)
  else {
    atriumKaca(t, -10.75, -23.5, y0 + E + RELUNG)
    // the east door: a mesh canopy in a pale blue frame on four posts
    const y = (y0 + y1) / 2, p = ex, rangka = cat(0x8fa9c9, 0.35, B.polos, 0.8)
    t.kulit.kotak(p, y - 5, 3.05, p + 3.4, y + 5, 3.12, cat(0x6d716c, 0.6, B.polos, 0.9)); for (const v of [y - 5, y + 5]) t.kulit.kotak(p, v - 0.14, 2.98, p + 3.55, v + 0.14, 3.24, rangka, ""); t.kulit.kotak(p + 3.3, y - 5, 2.98, p + 3.58, y + 5, 3.24, rangka, "")
    for (const v of [y - 4.8, y + 4.8]) t.kulit.silinder(p + 3.35, v, -0.5, 3, 0.09, 0.09, 12, rangka, false); for (let v = y - 3.3; v < y + 5; v += 1.65) t.rinci.kotak(p, v - 0.04, 3.0, p + 3.4, v + 0.04, 3.16, rangka, "")
  }
}

/**
 * Sayap sempit setinggi gedung di ujung barat, 17 × 3,4 m: di foto drone dan citra satelit atapnya hampir setinggi atap utama.
 * Muka baratnya belum ada fotonya; jalusi, jendela kecil dan pipa di sana dugaan menurut fungsinya (saluran udara, kamar mandi).
 */
function sayapBarat(t: Tukang, a: () => number, ex: number, sepuluh: boolean) {
  const p0 = -ex - 3.4, q0 = sepuluh ? -17 : -0.1, q1 = q0 + 17.1, h = LANTAI * H - 0.75, aluminiumKusam = cat(0xa9b1b6, 0.6, B.polos, 0.7, 0.35), pipa = cat(0xb9bfc4, 0.6, B.polos, 0.7, 0.2)
  const kaca: Kaca = { ...kacaGelap, tirai: 0.35, lantai: H }
  tiapMuka(t, kotakRing(p0, q0, -ex, q1), (L, s) => {
    if (s === "t") return
    const l: Array<Lubang> = [], j = t.kulit, r = t.rinci
    for (let f = 0; f < LANTAI; f++) {
      const z = f * H
      if (s === "b") { for (const u of [0.1, 0.9]) l.push({ a: L * u - 0.5, b: L * u + 0.5, z0: z + 1.5, z1: z + 2.7, d: 0.14, kaca, kusen: { cat: kusenPutih, kolom: 2, baris: [0.65] }, lt: z }) }
      else if (f === 0) l.push({ a: L / 2 - 0.5, b: L / 2 + 0.5, z0: 0, z1: 2.15, d: 0.12, pintu: cat(0x5c6b7a, 0.4, B.polos, 0.7) })
      else l.push({ a: L / 2 - 0.45, b: L / 2 + 0.45, z0: z + 1.4, z1: z + 2.6, d: 0.14, kaca, kusen: { cat: kusenPutih, kolom: 2, baris: [0.65] }, lt: z })
    }
    t.dinding(0, L, -0.6, h, biru, l)
    for (let f = 1; f < LANTAI; f++) r.kotak(0, -0.005, f * H - 0.02, L, 0, f * H + 0.02, parit, "nkbta")
    if (s !== "b") return
    // aluminium louvres of the air shafts, two pairs to a storey, with pale streaks below them
    for (let f = 0; f < LANTAI; f++) for (const u of [0.22, 0.4, 0.6, 0.78]) {
      const x = L * u, z = f * H + 2.05; j.kotak(x - 1.1, -0.05, z, x + 1.1, 0, z + 1.35, cat(0x3a4148, 0.4, B.polos, 0.8), "nk"); for (let i = 0; i < 11; i++) r.balok([x - 1.08, -0.085, z + 0.06 + i * 0.122], [x + 1.08, -0.085, z + 0.06 + i * 0.122], 0.07, 0.018, aluminiumKusam, false)
      for (const q of [x - 1.12, x + 1.08]) j.kotak(q, -0.11, z - 0.04, q + 0.05, 0, z + 1.4, aluminiumKusam, "n"); j.kotak(x - 1.12, -0.11, z + 1.35, x + 1.13, 0, z + 1.41, aluminiumKusam, "n")
      for (let i = 0; i < 3; i++) { const q = x + (a() - 0.5) * 2; r.kotak(q - 0.03, -0.004, z - 0.5 - a() * 1.3, q + 0.04, 0, z, cat(0xa9b7c6, 1, B.plester), "nkbta") }
    }
    for (const u of [0.31, 0.5, 0.69]) { t.talang(L * u, 0, h, 0, u === 0.5 ? pipa : tua); if (a() < 0.8) t.ac(L * u + 0.75, Math.floor(1 + a() * 3) * H + 0.5) }
  })
  // the slab reaches past the walls all round; its edge is the pale blue line seen from above
  t.pelat(kotakRing(p0 - 0.35, q0 - 0.35, -ex, q1 + 0.35), h, h + 0.34, cat(sepuluh ? 0x8b877d : 0x5f6470, 0.85, B.dak), cat(0x8fb0d2, 0.5), cat(0xb9c2cd, 0.5))
  // a floodlight on a white arm
  const y = sepuluh ? -9.6 : 10.2, putihLampu = cat(0xdedfdc, 0.4, B.polos, 0.7); t.kulit.balok([p0 - 0.2, y, h + 0.4], [p0 - 1.5, y, h + 0.62], 0.07, 0.07, putihLampu); t.kulit.kotak(p0 - 1.85, y - 0.24, h + 0.5, p0 - 1.45, y + 0.24, h + 0.68, putihLampu, "")
}

/** Balkon cawan: panel logam berlubang melengkung di atas pelat yang naik ke tepinya. `p`: setengah panjang, `l`: jorokan. */
function mangkuk(t: Tukang, x: number, z: number, p: number, l: number, a: () => number) {
  const n = 20, di = (i: number, r: number, h: number): V3 => { const u = -1 + (2 * i) / n; return [x + u * p, -r * l * (1 - u * u) ** 0.8 - 0.02, z + h] }, baris = (r: number, h: number, i0 = 0, i1 = n) => Array.from({ length: i1 - i0 + 1 }, (_, i) => di(i0 + i, r, h)), alas = cat(0xb3b7bd, 0.6)
  // every perforated sheet has weathered its own way
  for (let i = 0; i < n; i += 2) t.kulit.kisi([baris(1, 0.24, i, i + 2), baris(1, 1.34, i, i + 2)], { ...logam, w: LOGAM[Math.floor(a() * LOGAM.length)]! })
  t.kulit.kisi([baris(0.95, 0.24), baris(0.95, 1.34)], { ...logam, w: 0xa7a8ab }, true)
  t.kulit.kisi([baris(0, -0.1), baris(0.45, -0.05), baris(0.85, 0.06), baris(1, 0.2)], alas); t.kulit.kisi([baris(1, 0.2), baris(1.03, 0.21), baris(1.03, 0.27), baris(1, 0.28)], alas)
  t.kulit.poligon(baris(0.98, 0).map(([u, v]): Xy => [u, v]), z + 0.22, cat(0x9a9a98, 0.5, B.dak))
  t.rinci.pipa(baris(1, 1.36), 0.022, 6, aluminium)
  for (let i = 2; i < n; i += 2) { const q = di(i, 1.012, 0.25); t.rinci.balok(q, [q[0], q[1], z + 1.33], 0.028, 0.02, jahitan, false) }
}

/** Pelat baja setebal 1,6 cm menghadap `n`: dua muka dan tepinya, ke arah mana pun titik-titiknya berputar. */
function pelatBaja(j: Jaring, p: ReadonlyArray<V3>, n: V3, c: Cat) {
  const [a, b, d] = [p[0]!, p[1]!, p[2]!], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const, v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]] as const
  const searah = (u[1] * v[2] - u[2] * v[1]) * n[0] + (u[2] * v[0] - u[0] * v[2]) * n[1] + (u[0] * v[1] - u[1] * v[0]) * n[2] > 0, q = searah ? p : [...p].reverse()
  const [A, C] = [0.008, -0.008].map((e) => q.map((w): V3 => [w[0] + n[0] * e, w[1] + n[1] * e, w[2] + n[2] * e])) as [Array<V3>, Array<V3>]
  j.bidang(A, c); j.bidang([...C].reverse(), c)
  q.forEach((_, i) => { const k = (i + 1) % q.length; j.bidang([C[i]!, C[k]!, A[k]!, A[i]!], c) })
}

/**
 * Jelaga dan lumut yang memudar di muka dinding (−y): paling pekat di tepi `z`, hilang setelah `h` (negatif: ke bawah),
 * lebatnya berubah-ubah di sepanjang dinding.
 */
function jelaga(j: Jaring, a: () => number, x0: number, x1: number, z: number, h: number, y: number, dasar: Cat, gelap: number, kuat: number) {
  const n = Math.max(2, Math.ceil((x1 - x0) / 0.13)), campur = (f: number): Cat => { const e = [16, 8, 0].map((b) => { const p = (dasar.w >> b) & 255, q = (gelap >> b) & 255; return Math.round(p + (q - p) * f) << b }); return { ...dasar, w: e[0]! | e[1]! | e[2]! } }
  let s = a(); const p = Array.from({ length: n + 1 }, () => { s += (a() - 0.5) * 0.7; s = Math.max(0, Math.min(1, s)); return kuat * (0.12 + 0.88 * s * s) }), t = Array.from({ length: n + 1 }, () => 0.55 + a() * 0.6)
  const id = p.map((f, i) => { const x = x0 + ((x1 - x0) * i) / n; return [[0, f], [0.22, f * 0.62], [0.55, f * 0.22], [1, 0]].map(([v, w]) => j.v(x, y, z + h * v! * t[i]!, 0, -1, 0, x, z + h * v!, campur(w!))) })
  for (let i = 0; i < n; i++) for (let k = 0; k < 3; k++) { const [e, f, b, c] = [id[i]![k]!, id[i + 1]![k]!, id[i + 1]![k + 1]!, id[i]![k + 1]!]; if (h > 0) { j.i3(e, f, b); j.i3(e, b, c) } else { j.i3(e, b, f); j.i3(e, c, b) } }
}

/** Lelehan air hujan di muka dinding (−y): lebar di hulunya, meruncing di ujungnya; `h` negatif menjalar ke atas. */
function leleh(j: Jaring, x: number, y: number, z: number, h: number, w: number, c: Cat) {
  const p: Array<V3> = [[x - w, y, z], [x - w * 0.55, y, z - h * 0.55], [x, y, z - h], [x + w * 0.55, y, z - h * 0.55], [x + w, y, z]]
  j.bidang(h > 0 ? p : p.reverse(), c)
}

/**
 * Gedung Teknik Kimia di utara Labtek X: kotak biru di atas lantai setengah terbenam, dan teras segitiga dengan lima tiang merah.
 * Semua ukurannya dari satu foto jalan yang letak kameranya dihitung balik; ujung batangnya jatuh sampai sentimeter pada garis
 * yang sama. Kisi 3,6 m tiang merahnya bersambung dengan kisi kolom di bawah kotak.
 */
function teknikKimia(t: Tukang, a: () => number) {
  const Z = 5.36, y0 = 4.2, yb = 7.82, y1 = 22.1, w0 = -1.47, w1 = 25.85, v1 = 20.68, z0 = 7.15, z1 = 10.68, j = t.kulit, r = t.rinci
  const lazuardi = cat(0x0b60b6, 0.75, B.polos, 0.86, 0.05), nat = cat(0x0c2c5e, 0.3, B.polos), nila = cat(0x1b3357, 0.5, B.polos, 0.9), pucat = cat(0xa9b0b6, 0.75), pias = cat(0xaaa496, 0.4, B.polos, 0.6, 0.3), lumut = cat(0xb1a783, 0.95, B.beton)
  const teras: Array<Xy> = [[-2, y0], [w1 + 0.5, y0], [w1 + 0.5, y1], [-19.9, y1]]
  t.pelat(teras, Z - 0.3, Z, cat(0x8f8e88, 0.8, B.dak), cat(0xc9cac6, 0.6), cat(0x3c3d3c, 0.7, B.beton))
  // the wall under the terrace stands well back, in the dark
  t.tembok([[-1.75, y0], [w1 + 0.25, y0], [w1 + 0.25, y1 - 1.5], [-18.15, y1 - 1.5]], -1.2, Z - 0.3, cat(0x2e2f2e, 0.6, B.beton, 1))
  tiapMuka(t, teras, (L, s) => {
    if (s === "s") return
    if (s === "b") { j.kotak(0, -0.02, Z - 0.7, L, 0.35, Z + 0.3, cat(0xa9aaa6, 0.8), ""); r.kotak(0, 0.08, Z + 0.3, L, 0.27, Z + 0.36, cat(0x55585a, 0.4), "k")
      // towards the yard the half-sunken floor shows: round posts, a rendered wall with high windows and roller doors between them
      const pintu = cat(0x6f7f8c, 0.7, B.spandek, 0.8, 0.25), l: Array<Lubang> = []
      for (let x = 1, i = 0; x < L; x += 3.6, i++) { j.silinder(x, 0.2, -1.2, Z - 0.7, 0.24, 0.24, 16, cat(0xaab4c0, 0.6), false); if (x + 3 < L) l.push(i % 3 === 1 ? { a: x + 0.45, b: x + 3.15, z0: -0.6, z1: 2.7, d: 0.12, pintu } : { a: x + 0.45, b: x + 3.15, z0: 1.35, z1: 3.1, d: 0.14, kaca: { ...kacaGelap, tirai: 0.3 }, kusen: { cat: kusenPutih, kolom: 3, baris: [0.6] }, lt: 0 }) }
      t.dinding(0, L, -1.2, Z - 0.7, cat(0x97a3b2, 0.75), l, 0.42)
      return }
    // the blue band: a mossy slab edge above, a pale drip line below, nothing but shadow under it
    j.kotak(-0.02, -0.12, Z - 0.56, L + 0.02, 0, Z - 0.05, lazuardi, "n"); j.kotak(-0.06, -0.17, Z - 0.05, L + 0.06, 0.25, Z + 0.03, lumut, "k"); j.kotak(-0.03, -0.14, Z - 0.605, L + 0.03, -0.02, Z - 0.56, cat(0xd2d5d2, 0.5, B.polos, 0.8), "")
    for (let x = 2.4; x < L; x += 2.4) r.kotak(x - 0.012, -0.126, Z - 0.56, x + 0.012, -0.12, Z - 0.05, nat, "nk")
    jelaga(r, a, 0, L, Z - 0.05, -0.34, -0.1235, lazuardi, 0x1c2c40, 0.55)
  })
  // ---------------------------------------------------- the floor below the box: white panels between columns, a navy lintel with twin louvres
  const louver = (x: number, y: number, p: number) => {
    j.kotak(x - p, y - 0.012, z0 - 0.57, x + p, y, z0 - 0.02, cat(0x17191b, 0.3, B.polos, 0.9), "nk")
    for (let i = 0; i < 7; i++) r.balok([x - p, y - 0.03, z0 - 0.52 + i * 0.078], [x + p, y - 0.03, z0 - 0.52 + i * 0.078], 0.05, 0.014, cat(0x9d9385, 0.7, B.polos, 0.8, 0.15), false)
    for (const q of [x - p, x, x + p]) j.kotak(q - 0.022, y - 0.06, z0 - 0.58, q + 0.022, y, z0 - 0.01, pias, "n"); for (const q of [z0 - 0.58, z0 - 0.035]) j.kotak(x - p, y - 0.06, q, x + p, y, q + 0.03, pias, "n")
  }
  tiapMuka(t, kotakRing(w0 + 1.13, yb + 0.6, w1 - 0.6, v1 - 1.13), (L, s) => {
    t.dinding(0, L, Z, z0, cat(0x5f6c7c, 0.5)); if (s === "s") return
    j.kotak(-0.55, -0.58, z0 - 0.58, L + 0.55, 0, z0, nila, "na")
    // from the corner that shows in the photograph: panels every 3.6 m, columns between them
    const x = (d: number) => (s === "n" ? L - (d - 1.13) : d - 1.13), n = Math.floor((L - 0.4) / 3.6)
    for (let i = 0; i <= n; i++) {
      const p = x(1.15 + i * 3.6), c = x(2.95 + i * 3.6); j.kotak(p - 0.18, -0.2, Z, p + 0.18, 0, z0 - 0.58, cat(0x8593a4, 0.6), "nk")
      if (s === "n") {
        // steel brace: a dark plate on the column, a rod whose paint has gone below, a red foot on the terrace
        pelatBaja(j, [[p, -0.2, 6.5], [p, -0.2, 6.06], [p, -0.46, 6.03], [p, -0.52, 6.14]], [1, 0, 0], cat(0x7a2526, 0.6, B.polos, 0.8)); r.pipa([[p, -0.46, 6.12], [p, -0.86, 5.78]], 0.02, 6, cat(0x4c2523, 0.6, B.polos, 0.85)); r.pipa([[p, -0.86, 5.78], [p, -1.28, 5.42]], 0.02, 6, cat(0xbf9d95, 0.6, B.polos, 0.85)); pelatBaja(j, [[p, -1.18, Z], [p, -1.5, Z], [p, -1.27, 5.5]], [1, 0, 0], merah)
      }
      if (c < 1.2 || c > L - 1) continue
      if (s === "b" && i > 1) { j.kotak(c - 1.3, -0.02, Z, c + 1.3, 0, z0 - 0.62, cat(0x23282c, 0.3, B.polos, 0.7), "nk"); continue }
      j.kotak(c - 1.3, -0.04, Z + 0.02, c + 1.3, 0, z0 - 0.6, pucat, "nk"); for (const q of [-0.52, 0.65]) r.kotak(c + q - 0.012, -0.046, Z + 0.02, c + q + 0.012, -0.04, z0 - 0.6, cat(0x5d5e5c, 0.5), "nk")
    }
    for (let i = 0; i < 8; i++) { const c = x((s === "b" ? 2.09 : 2.9) + i * (s === "b" ? 6.58 : 3.6)); if (c > 1 && c < L - 1) louver(c, -0.58, 1.21) }
  })
  // ---------------------------------------------------- the blue box
  const badan = kotakRing(w0, yb, w1, v1)
  j.poligon(badan, z0, cat(0x33404f, 0.5), true)
  tiapMuka(t, badan, (L, s) => {
    j.kotak(-0.05, -0.06, z1 - 0.06, L + 0.05, 0.3, z1 + 0.08, cat(0x163a73, 0.6, B.polos, 0.9), "k")
    if (s === "s") { t.dinding(0, L, z0, z1, lazuardi); return }
    const lubang = (x: number, e: number, p: number, q: number): Lubang => ({ a: x - e, b: x + e, z0: p, z1: q, d: 0.09, kaca: { ...kacaGelap, w: 0x23282b, tirai: 0 }, kusen: { cat: pias, l: 0.05, kolom: 1 }, lt: 7.1 })
    const jendela: Array<Lubang> = s === "n" ? [0, 1, 2, 3, 4, 5, 6].map((i) => lubang(L - 2.94 - i * 3.6, 0.58, 8.31, 9.49)) : s === "b" ? [lubang(3.03, 0.52, 8.36, 9.42), lubang(6.6, 0.4, 9.05, 9.45), lubang(9.95, 0.5, 8.36, 9.42)] : [0.27, 0.55, 0.78].map((u) => lubang(L * u, 0.5, 8.36, 9.42))
    t.dinding(0, L, z0, z1, lazuardi, jendela)
    for (const z of [z0 + 1.15, z0 + 2.33]) r.kotak(0, -0.006, z - 0.012, L, 0, z + 0.012, nat, "nkbt"); for (let x = 1.24; x < L; x += 1.865) r.kotak(x - 0.01, -0.006, z0, x + 0.01, 0, z1, nat, "nkat")
    // sun-bleached and sooty runs down the panels, soot creeping up from the lower edge and down from the sills
    for (let x = 0.1; x < L; x += 0.12 + a() * 0.7) { if (jendela.some((q) => x > q.a - 0.12 && x < q.b + 0.12)) continue; const atas = [z1 - 0.08, z0 + 2.31, z0 + 1.13][Math.floor(a() * 3)]!; leleh(r, x, -0.004, atas, Math.min(atas - z0 - 0.02, 0.3 + a() * 0.8), 0.01 + a() * a() * 0.05, cat([0x1c5fbb, 0x2468c0, 0x0d459a, 0x0e4190][Math.floor(a() * 4)]!, 1, B.polos, 0.9)) }
    jelaga(r, a, 0, L, z0 + 0.004, 0.34, -0.003, lazuardi, 0x081c3c, 0.72); jelaga(r, a, 0, L, z1 - 0.06, -0.5, -0.003, lazuardi, 0x0a2a5c, 0.4); for (const q of jendela) jelaga(r, a, q.a - 0.05, q.b + 0.05, q.z0 - 0.03, -0.32, -0.0035, lazuardi, 0x0a2145, 0.5)
    for (const q of jendela) for (let i = 0; i < 4; i++) leleh(r, q.a + (q.b - q.a) * (0.05 + a() * 0.9), -0.004, q.z0 - 0.03, 0.2 + a() * 0.7, 0.012 + a() * 0.025, cat(a() < 0.6 ? 0x0c3373 : 0x2a68b8, 1, B.polos, 0.9))
    if (s === "n") { const huruf = cat(0x59616b, 0.6, B.polos, 0.65, 0.25); for (const [teks, x, w] of [["TEKNIK", 10.56, 6.55], ["KIMIA", 18.37, 5.72]] as const) { tulis(j, teks, x, 9.72, 0.78, huruf, { rata: "tengah", tebal: 0.16, renggang: 0.62, lebar: (w - 0.62 * 0.78 * (teks.length - 1)) / lebarTulisan(teks, 0.78) }) } }
  })
  atapPelana(t, w0 + 0.6, yb + 0.5, w1 - 0.6, v1 - 0.6, z1 - 0.12, z1 + 0.75, 0.1, "x", cat(0xb9b9b0, 0.6, B.spandek, 0.92, 0.12), lazuardi, lazuardi)
  // ---------------------------------------------------- red masts of H section on pale blue feet that stand askew, tied by rods with turnbuckles
  const tiang = [-3.85, -7.45, -11.05, -14.65], yt = 19.48, atas = Z + 1.25, puncak = 11.37, dawai = cat(0xb0504f, 0.5, B.polos, 0.8), spaner = cat(0x5e2526, 0.5, B.polos, 0.8, 0.1), langit = cat(0xb9d2ec, 0.35)
  const tali = (p: V3, q: V3) => { const d = Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]), m = (u: number): V3 => [q[0] + ((p[0] - q[0]) * u) / d, q[1] + ((p[1] - q[1]) * u) / d, q[2] + ((p[2] - q[2]) * u) / d]; r.pipa([p, q], 0.016, 6, dawai); r.pipa([m(0.5), m(0.82)], 0.026, 6, spaner) }
  const prisma = (x: number, y: number, h0: number, h1: number, u: number, v: number, c: Cat, tutup: boolean) => {
    const segi = (h: number, z: number) => [0, 1, 2, 3].map((k): V3 => { const g = -0.28 + Math.PI / 4 + (k * Math.PI) / 2; return [x + Math.cos(g) * h * Math.SQRT2, y + Math.sin(g) * h * Math.SQRT2, z] }), p = segi(h0, u), q = segi(h1, v)
    for (let k = 0; k < 4; k++) j.bidang([p[k]!, p[(k + 1) % 4]!, q[(k + 1) % 4]!, q[k]!], c); if (tutup) j.bidang(q, c)
  }
  /** Kaki batang di lantai teras: pelat segitiga tegak, dengan ujung ke arah tiangnya. */
  const kakiBatang = (x: number, y: number, ux: number, uy: number, b = 1): V3 => { pelatBaja(j, [[x - ux * 0.16 * b, y - uy * 0.16 * b, Z], [x + ux * 0.16 * b, y + uy * 0.16 * b, Z], [x - ux * 0.17 * b, y - uy * 0.17 * b, Z + 0.3 * b]], [-uy, ux, 0], merah); return [x - ux * 0.12 * b, y - uy * 0.12 * b, Z + 0.2 * b] }
  for (const [x, y, i] of [...tiang.map((x, i) => [x, yt, i] as const), [-3.58, 8.6, 9] as const]) {
    prisma(x, y, 0.345, 0.335, Z, Z + 0.21, i === 3 ? cat(0x7fa3ab, 0.6) : cat(0x1a5ca6, 0.6), false); prisma(x, y, 0.33, 0.305, Z + 0.21, atas, langit, true)
    for (const s of [-1, 1]) j.kotak(x + s * 0.092 - 0.008, y - 0.1, atas, x + s * 0.092 + 0.008, y + 0.1, puncak, merah); j.kotak(x - 0.084, y - 0.006, atas, x + 0.084, y + 0.006, puncak, cat(0x8f2425, 0.4, B.polos, 0.8)); r.kotak(x - 0.16, y - 0.16, atas, x + 0.16, y + 0.16, atas + 0.02, merah)
    for (const s of [-1, 1]) {
      // the shoulder that takes a rod on either side
      pelatBaja(j, [[x + s * 0.1, y, 8.4], [x + s * 0.34, y, 8.17], [x + s * 0.34, y, 8.07], [x + s * 0.1, y, 8.1]], [0, 1, 0], merah); j.balok([x + s * 0.1, y, 8.406], [x + s * 0.35, y, 8.172], 0.1, 0.012, merah, true)
      const u = i < 9 ? tiang[i - s] : undefined, p: V3 = [x + s * 0.33, y, 8.11]
      if (u !== undefined) { pelatBaja(j, [[u - s * 0.31, y, 6.48], [u - s * 0.31, y, 6.17], [u - s * 0.66, y, 6.48], [u - s * 0.68, y, 6.56]], [0, 1, 0], merah); tali(p, [u - s * 0.64, y, 6.52]) }
      else if (s > 0) { const v = i === 0 ? v1 - 1.23 : y; pelatBaja(j, [[-0.5, v, 6.5], [-0.5, v, 6.15], [-0.9, v, 6.36], [-0.92, v, 6.45]], [0, 1, 0], merah); tali(p, [-0.88, v, 6.4]) }
      else tali(p, kakiBatang(x - (i === 9 ? 2.13 : 2.35), y, -1, 0))
    }
    tali([x, y + 0.12, 8.36], kakiBatang(x, i === 9 ? 12.3 : 21.2, 0, 1)); tali([x, y - 0.12, 8.36], kakiBatang(x, i === 9 ? 6.3 : 15.42, 0, -1))
    for (const s of [-1, 1]) pelatBaja(j, [[x, y + s * 0.02, 8.44], [x, y + s * 0.15, 8.38], [x, y + s * 0.15, 8.3], [x, y + s * 0.02, 8.2]], [1, 0, 0], merah)
    // the last mast has one more rod, down to a large foot beside it
    if (i === 3) tali([x + 0.31, y, 8.02], kakiBatang(-12.05, y, 1, 0, 1.35))
  }
}

/**
 * Atrium kaca di muka Labtek XI: kubus rangka aluminium 11 × 11 petak 1,27 m di atas kolom beton hijau pucat. Di tengah tiap
 * muka ada takik mendatar (langit-langit miring gelap di atas, kaca miring di bawahnya); di belakang kacanya rangka batang
 * ramping dan kolom baja toska. Muka selatannya terbuka di bawah lantai, kecuali petak-petak sudutnya.
 */
function atriumKaca(t: Tukang, x0: number, y0: number, dinding: number) {
  const M = 1.238, N = 11, S = M * N, x1 = x0 + S, y1 = y0 + S, z6 = 3.18, z5 = 4.41, z4 = 5.72, z3 = 6.76, z2 = 7.92, z1 = 9.04, zT = 10.31, zc = 8.36, D = 0.7, a = 2 * M, b = (N - 2) * M
  const rangka = cat(0x9a9b96, 0.6, B.polos, 0.7, 0.3), palang = cat(0xa3968c, 0.5, B.polos, 0.7, 0.25), batang = cat(0xa9aba6, 0.35, B.polos, 0.65, 0.3), toska = cat(0x3c9a89, 0.3, B.polos, 0.7), pucat = cat(0xb6c6ab, 0.5), bening: Cat = { b: 0, w: 0xaebfb8, k: 0.06 }
  const g = t.bening, j = t.kulit, r = t.rinci
  tiapMuka(t, kotakRing(x0, y0, x1, y1), (L, s) => {
    if (s === "n") return
    const depan = s === "s", zB = depan ? z4 : z6, kaca = (p: number, q: number, u: number, v: number) => g.bidang([[p, 0, u], [q, 0, u], [q, 0, v], [p, 0, v]], bening), tegak = (x: number, u: number, v: number) => j.kotak(x - 0.032, -0.03, u, x + 0.032, 0.1, v, rangka, "k"), datar = (p: number, q: number, z: number) => j.kotak(p, -0.02, z - 0.028, q, 0.07, z + 0.028, palang, "")
    kaca(0, a, zB, zT); kaca(b, L, zB, zT); kaca(a, b, z1, zT); kaca(a, b, zB, z2); g.bidang([[a, 0, z2], [b, 0, z2], [b, D, zc], [a, D, zc]], bening); for (const x of [a, b]) g.bidang([[x, 0, z2], [x, 0, z1], [x, D, zc]], bening)
    j.bidang([[a, 0, z1], [a, D, zc], [b, D, zc], [b, 0, z1]], cat(0x564a40, 0.8, B.polos, 0.7)); j.bidang([[a, 0, z1 + 0.02], [b, 0, z1 + 0.02], [b, D, zc + 0.02], [a, D, zc + 0.02]], cat(0x6b6158, 0.6, B.polos))
    if (depan) for (const p of [0, L - M]) { kaca(p, p + M, z6, z4); for (const z of [z5, z6]) datar(p, p + M, z) }
    for (let i = 0; i <= N; i++) {
      const x = i * M, bawah = depan && i > 1 && i < N - 1 ? z4 : z6
      if (i <= 2 || i >= N - 2) tegak(x, bawah, zT)
      else { tegak(x, z1, zT); tegak(x, bawah, z2); j.balok([x, D, zc], [x, 0, z2], 0.055, 0.07, rangka, false); r.balok([x, 0.02, z1 - 0.03], [x, D, zc], 0.02, 0.03, palang, false) }
      r.balok([x, 0.42, bawah], [x, 0.42, i > 2 && i < N - 2 ? z2 : zT], 0.035, 0.035, batang, false)
    }
    for (const z of [zT - 0.03, z1, z2, z3, z4]) datar(0, L, z); if (!depan) for (const z of [z5, z6]) datar(0, L, z)
    // slender trusses half a metre behind the panes
    const tingkat = [z6, z5, z4, z3, z2, z1, zT]
    for (let k = 0; k < 6; k++) {
      if (depan && k < 2) continue
      const u = tingkat[k]!, v = tingkat[k + 1]!; r.balok([0, 0.42, u], [L, 0.42, u], 0.03, 0.03, batang, false)
      for (let i = 0; i < N; i++) { if (k === 4 && i >= 2 && i < N - 2) continue; const naik = (i + k) % 2 === 0; r.balok([i * M, 0.42, naik ? u : v], [(i + 1) * M, 0.42, naik ? v : u], 0.026, 0.026, batang, false); r.balok([i * M, 0.05, u], [i * M, 0.42, u], 0.024, 0.024, batang, false) }
    }
  })
  // ------------------------------------------------ the roof: a white gutter frame, a low pyramid of brown glass, teal beams and cream panels under it
  const p0 = x0 + 0.95, p1 = x1 - 0.95, q0 = y0 + 0.95, q1 = y1 - 0.95, cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, zt = zT + 1.45, atap = cat(0x655c52, 0.75, B.polos, 0.55, 0.1), tepi = cat(0xd9dad5, 0.55), krem = cat(0x9b8f72, 0.45, B.polos, 0.95)
  for (const [u0, v0, u1, v1] of [[x0, y0, x1, q0], [x0, q1, x1, y1], [x0, q0, p0, q1], [p1, q0, x1, q1]] as const) j.kotak(u0, v0, zT - 0.02, u1, v1, zT + 0.09, tepi, "")
  for (const [p, q] of [[[p0, q0], [p1, q0]], [[p1, q0], [p1, q1]], [[p1, q1], [p0, q1]], [[p0, q1], [p0, q0]]] as const) {
    const z = zT + 0.1; j.bidang([[p[0], p[1], z], [q[0], q[1], z], [cx, cy, zt]], atap); j.bidang([[q[0], q[1], z - 0.06], [p[0], p[1], z - 0.06], [cx, cy, zt - 0.06]], krem); j.balok([p[0], p[1], z + 0.02], [cx, cy, zt + 0.03], 0.1, 0.06, tepi, false); j.balok([p[0], p[1], z - 0.16], [cx, cy, zt - 0.16], 0.14, 0.2, toska, false)
    for (let i = 1; i < 7; i++) { const f = i / 7, d = 1 - Math.abs(f - 0.5) * 2, m: V3 = [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, z + 0.03], n: V3 = [m[0] + (cx - (p[0] + q[0]) / 2) * d, m[1] + (cy - (p[1] + q[1]) / 2) * d, z + 0.03 + (zt - z) * d]; j.balok(m, n, 0.05, 0.05, tepi, false); r.balok([m[0], m[1], m[2] - 0.17], [n[0], n[1], n[2] - 0.17], 0.09, 0.14, toska, false) }
    for (let i = 1; i < 4; i++) { const f = i / 4, m = (o: readonly [number, number], dz: number): V3 => [o[0] + (cx - o[0]) * f, o[1] + (cy - o[1]) * f, z + dz + (zt - z) * f]; j.balok(m(p, 0.03), m(q, 0.03), 0.05, 0.05, tepi, false); r.balok(m(p, -0.24), m(q, -0.24), 0.08, 0.1, toska, false) }
  }
  j.kotak(cx - 0.55, cy - 0.55, zt - 0.3, cx + 0.55, cy + 0.55, zt + 0.35, tepi)
  // ------------------------------------------------ the floor in the box, its dark fascia, pale green beams with notches, round columns, teal posts on top
  t.pelat(kotakRing(x0 + 0.5, y0 + 0.5, x1 - 0.5, y1), z4 - 0.28, z4, cat(0x8f8c82, 0.5, B.keramik), cat(0xbab09f, 0.5), cat(0x6f736f, 0.4))
  j.kotak(x0 + 0.85, y0 + 0.85, z4 - 0.6, x1 - 0.85, y1, z4 - 0.28, cat(0x5e615f, 0.5), "a"); t.pelat(kotakRing(x0 + 1.05, y0 + 1.05, x1 - 1.05, y1), 3.6, z4 - 0.6, pucat, pucat, cat(0x9fae96, 0.4))
  tiapMuka(t, kotakRing(x0 + 1.05, y0 + 1.05, x1 - 1.05, y1), (L, s) => { if (s !== "n") for (let x = 1.6; x < L - 1.6; x += 1.85) j.kotak(x, -0.012, 4.15, x + 1.15, 0, 4.6, cat(0x7c8c78, 0.4), "nk") })
  for (const x of [x0 + 1.3, cx, x1 - 1.3]) for (const y of [y0 + 1.35, cy, y1 - 1.35]) { j.silinder(x, y, -0.4, 3.62, 0.4, 0.4, 22, pucat, false); if (x !== cx || y !== cy) j.silinder(x, y, z4, zT - 0.05, 0.17, 0.17, 12, toska, false) }
  // partitions and a low rail on the floor, a bridge and bare struts to the building
  j.kotak(x0 + 2.4, y1 - 3.4, z4, x1 - 5.6, y1 - 3.28, z4 + 2.3, cat(0xb39a86, 0.4)); j.kotak(x0 + 4.2, y0 + 5, z4, x0 + 7.4, y0 + 5.1, z4 + 1.9, cat(0xd6d2c6, 0.4)); t.pelat(kotakRing(cx + 0.2, y1, cx + 5.4, dinding), z4 - 0.28, z4, cat(0x8f8c82, 0.6, B.dak), pucat, cat(0x7a7e79, 0.5))
  for (const x of [x0 + 0.05, x1 - 0.05]) for (const z of [z6, z5, z4, z3, z2, z1, zT - 0.05]) { j.balok([x, y1, z], [x, dinding - 1, z], 0.05, 0.05, batang, false); if (z < zT - 1) r.balok([x, y1, z], [x, dinding - 1, z + 1.15], 0.028, 0.028, batang, false) }
}
