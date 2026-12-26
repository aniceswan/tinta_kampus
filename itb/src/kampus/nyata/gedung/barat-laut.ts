/**
 * Blok barat laut yang diukur dari foto udara miring peta resmi kampus (kameranya dihitung balik) dan dari foto jalan:
 * CRIMSE, SBM dengan balairung limasnya, menara putih kembar SBM, dan gedung Sekolah Pascasarjana.
 * Semua tinggi di berkas ini mutlak (m dari DATUM), seperti tertulis di hasil pengukurannya.
 */
import type { Building } from "../../campus.ts"
import { insetRing, seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import type { V3 } from "../jaring.ts"
import { tulis } from "../huruf.ts"
import { lereng } from "./gunungan.ts"
import { B, betonAbu, type Cat, type Kaca, type Lubang, type Tukang } from "./tukang.ts"
import { aluminium, antena, atapDatar, dakBeton, isiAtap, jendela, kacaGelap, kotakRing, kusenHitam, kusenPutih, tiapMuka } from "./unsur.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const gelap = cat(0x24272a, 0.1, B.polos, 0.9)

// ------------------------------------------------------------------------------------------------ CRIMSE
/** Lantai CRIMSE (m dari DATUM), jarak antarlantai 4,15 m; jendelanya 1,25…3,15 m di atas lantai. */
const LANTAI = [14.2, 18.35, 22.5, 26.65, 30.8, 34.95, 39.1, 43.25] as const
const AMB = 1.25, KEP = 3.15
const putihC = cat(0xdfdfda, 0.62), putihBawah = cat(0xb9b9b4, 0.5), bata = cat(0x5d3230, 0.35, B.polos, 0.95), dakC = cat(0x4d4b44, 0.9, B.dak)

/**
 * Muka berpita: ambang putih menonjol, pita jendela terbenam `D` di belakangnya, dan panel cokelat bata bertiang putih tipis
 * berselang-seling. Bingkai dinding: x sepanjang dinding, −y ke luar; muka luar pita di y = 0. `panel`: awal tiap panel.
 */
function mukaPita(t: Tukang, x0: number, x1: number, lantai: ReadonlyArray<number>, atas: number, D: number, panel: ReadonlyArray<number>, lp: number, a: () => number) {
  const j = t.kulit, kaca: Kaca = { w: 0x5a666b, tirai: 0.45, nyala: 0.35, lantai: 4.15 }
  for (let f = 0; f < lantai.length; f++) {
    const z = lantai[f]!, z0 = z + AMB, z1 = z + KEP, lanjut = lantai[f + 1], tepi = lanjut === undefined ? atas : lanjut + AMB
    if (f === 0) { j.bidang([[x0, 0, z - 0.4], [x1, 0, z - 0.4], [x1, 0, z0], [x0, 0, z0]], putihC) }
    j.bidang([[x0, 0, z0], [x1, 0, z0], [x1, D, z0], [x0, D, z0]], putihC)
    j.bidang([[x0, 0, z1], [x1, 0, z1], [x1, 0, tepi], [x0, 0, tepi]], putihC)
    j.bidang([[x0, D, z1 + 0.3], [x1, D, z1 + 0.3], [x1, 0, z1], [x0, 0, z1]], putihBawah)
    let u = x0
    const isi = (p: number, q: number) => {
      if (q - p < 0.25) return
      t.pita(p, q, z0, z1 + 0.3, kaca, kusenHitam, 1.18, D, z, [0.68])
      j.bidang([[p, 0, z0], [p, D, z0], [p, D, z1 + 0.3], [p, 0, z1]], putihBawah); j.bidang([[q, D, z0], [q, 0, z0], [q, 0, z1], [q, D, z1 + 0.3]], putihBawah)
      if (a() < 0.3) t.ac(p + 0.6 + a() * Math.max(0.1, q - p - 1.2), z0 + 0.02, D - 0.05, false)
    }
    for (const p of panel) {
      if (p < x0 || p + lp > x1) continue
      isi(u, p - 0.14)
      j.bidang([[p, 0.14, z0], [p + lp, 0.14, z0], [p + lp, 0.14, z1], [p, 0.14, z1]], bata)
      for (const q of [p - 0.14, p + lp]) j.kotak(q, 0.0, z0, q + 0.14, 0.32, z1, putihC, "nka")
      u = p + lp + 0.14
    }
    isi(u, x1)
  }
}

/**
 * Muka timur CRIMSE: kisi panel putih, tiap lantai satu panel pendek di atas satu panel tinggi. Baris ganjil bergerigi
 * (sisi utara tiap panel mencuat, celahnya gelap), baris genap rata. `jendela(i)`: lajur yang panel tingginya berupa kaca.
 */
function anyaman(t: Tukang, n: number, p: number, baris: ReadonlyArray<number>, tinggi: number, kaca: (i: number) => boolean, a: () => number) {
  const j = t.kulit, ubin = [cat(0xe4e4df, 0.5), cat(0xdcdcd6, 0.62), cat(0xe9e9e5, 0.4)], sisi = cat(0x3a3a38, 0.2, B.polos), jend: Kaca = { w: 0x6d7674, tirai: 0.75, nyala: 0.3, lantai: 4.15 }
  for (const [r, z1] of baris.entries()) {
    const e = r % 2 === 0 ? 0.42 : 0.06, zb = z1 - tinggi, zs = z1 - 1.38
    for (let i = 0; i < n; i++) {
      const c = ubin[Math.floor(a() * 3)]!, xa = i * p + 0.035, xb = (i + 1) * p - 0.035
      const muka = (za: number, zc: number, k: Cat | null) => {
        if (k) j.bidang([[xa, -0.05, za], [xb, -e, za], [xb, -e, zc], [xa, -0.05, zc]], k)
        else {
          // the glazed panels follow the same fold: glass in the slanted plane with two thin posts
          t.dalam(xa, -0.05, -Math.atan2(e - 0.05, xb - xa), 0, () => { const L = Math.hypot(xb - xa, e - 0.05); t.lembarKaca(0, L, za, zc, jend, 0.02, za - 0.9); for (const q of [0, 1, 2, 3]) t.kulit.kotak(q * L / 3 - 0.025, -0.03, za, q * L / 3 + 0.025, 0.02, zc, aluminium, "nka") })
        }
        j.bidang([[xb, -e, za], [xb, 0.02, za], [xb, 0.02, zc], [xb, -e, zc]], k ? sisi : gelap)
        j.bidang([[xa, -0.05, zc], [xb, -e, zc], [xb, 0.02, zc], [xa, 0.02, zc]], putihC); j.bidang([[xa, 0.02, za], [xb, 0.02, za], [xb, -e, za], [xa, -0.05, za]], sisi)
      }
      muka(zs + 0.025, z1 - 0.03, c)
      muka(zb + 0.03, zs - 0.025, kaca(i) ? null : c)
    }
  }
  // the dark joint behind the panels
  j.bidang([[0, 0.02, baris[baris.length - 1]! - tinggi], [n * p, 0.02, baris[baris.length - 1]! - tinggi], [n * p, 0.02, baris[0]!], [0, 0.02, baris[0]!]], sisi)
}

/** Dinding polos bertekstur papan bekisting: garis cor mendatar tiap `s` meter. */
const garisCor = (t: Tukang, x0: number, x1: number, z0: number, z1: number, s: number, w = 0xb4b4ae) => { for (let z = z0 + s; z < z1 - 0.2; z += s) t.rinci.kotak(x0, -0.012, z, x1, 0, z + 0.03, cat(w, 0.7), "n") }

/**
 * CRiMSE: tiga blok berlantai enam dan delapan dengan dua sumur cahaya di antaranya, podium tiga lantai berjendela besar
 * dan berdinding ubin putih berlubang ke arah Sunken Court, serta tiga menara tangga darurat yang ditambahkan belakangan.
 */
export function crimse(t: Tukang, b: Building) {
  t.di(0, 0, 0, -t.alas)
  const j = t.kulit, a = seeded(b.id), UT = 41.65, TG = 49.95, POD = 30.1, TERAS = 28.1
  const utara: Array<Xy> = [[-67.2, 358.4], [-65.6, 358.4], [-65.6, 347.3], [-59, 347.3], [-59, 341.6], [-26.6, 341.6], [-26.6, 365.5], [-67.2, 365.5]]
  const tinggi: Array<Xy> = [[-58.1, 298.5], [-26.6, 298.5], [-26.6, 341.6], [-58.3, 341.6], [-58.3, 324.3], [-59.1, 324.3], [-59.1, 315.3], [-58.1, 315.3]]
  const sumur1 = kotakRing(-50.6, 342, -34, 346.8), sumur2 = kotakRing(-50.3, 317, -34.1, 322.7)
  const berpanel = (L: number, dari: number): Array<number> => { const p: Array<number> = []; for (let x = dari; x < L - 2; x += 6.85) p.push(x); return p }

  // ---- north block, six storeys; its long north front is one of the two best seen from the road
  tiapMuka(t, utara, (L, s, i) => {
    if (i === 5) return // the woven east front is drawn below
    if (i === 6) { mukaPita(t, 0, L, LANTAI.slice(0, 6), UT, 0.95, berpanel(L, 3.7), 2.3, a); t.rinci.kotak(0, -0.012, 40.05, L, 0, 40.13, cat(0x6f706c, 0.6), "n"); return }
    if (i === 4) return // the light well and the taller block stand against this side
    t.dinding(0, L, 13.6, UT, putihC, s === "b" && L > 6 ? LANTAI.slice(0, 6).flatMap((z) => jendela(t, 0.8, L - 0.8, z, 3.4, 2.4, 1.1, 3.1, kusenHitam, { kolom: 3, d: 0.3 })) : [])
  })
  j.poligon(insetRing(utara, 0.24), 39.55, dakC, false, sumur1); t.tembok(insetRing(utara, 0.24), 39.55, UT, putihBawah, true); j.poligon(utara, UT, putihC, false, insetRing(utara, 0.24))
  // stepped white blades down the north-west corner
  for (const [k, z] of [38.2, 36.9, 35.5].entries()) j.kotak(-67.9 - k * 0.75, 358.6, 13.6, -67.72 - k * 0.75, 365.4, z, putihC)
  for (const z of LANTAI.slice(1, 6)) j.kotak(-69.3, 358.6, z - 0.25, -67.2, 365.4, z, putihC, "t")

  // ---- middle and south blocks, eight storeys above the podium
  tiapMuka(t, tinggi, (L, s, i) => {
    if (i === 1) return
    if (i === 2) { mukaPita(t, 0, L, LANTAI.slice(6), TG, 0.95, berpanel(L, 8.2), 2.3, a); t.terali([0.3, 0.06, 43.25 + AMB], [7.2, 0.06, 43.25 + AMB], 0.75, kusenPutih, 3, 1.2); return }
    if (i === 0) { mukaPita(t, 0, L, LANTAI.slice(4), TG, 0.95, berpanel(L, 3.6), 2.3, a); t.dinding(0, L, TERAS, 30.4, putihC); return }
    const l: Array<Lubang> = []
    if (L > 14) for (const z of LANTAI) l.push(...jendela(t, L * 0.62, L - 1, z, 3.1, 2.2, 1.1, 3.1, kusenHitam, { kolom: 2, d: 0.35 }))
    t.dinding(0, L, 13.6, TG, cat(0xcfcfc9, 0.66), l); garisCor(t, 0, L, 13.6, TG, 4.15)
    if (L > 14) for (const z of LANTAI.slice(1)) j.kotak(L * 0.6, -0.8, z - 0.2, L, 0, z + 0.75, putihC, "n")
  })
  j.poligon(insetRing(tinggi, 0.24), 47.7, dakC, false, sumur2); t.tembok(insetRing(tinggi, 0.24), 47.7, TG, putihBawah, true); j.poligon(tinggi, TG, putihC, false, insetRing(tinggi, 0.24))
  for (const y of [314.5, 324.7]) j.kotak(-58, y - 0.12, 47.7, -34, y + 0.12, 48.5, putihC)

  // ---- light wells: window bands down into the dark
  for (const [r, atas, n] of [[sumur1, UT, 6], [sumur2, TG, 8]] as const) {
    const cw = [...r].reverse(), dasar = LANTAI[2]
    t.tiapSisi(cw, (L) => {
      const l = LANTAI.slice(2, n).flatMap((z) => L > 8 ? jendela(t, 0.3, L - 0.3, z, 2.35, 2.0, AMB, KEP, kusenHitam, { kolom: 2, d: 0.3 }) : [])
      t.dinding(0, L, dasar, atas - 1.4, putihC, l); j.bidang([[0, 0, atas - 1.4], [L, 0, atas - 1.4], [L, 0, atas - 0.9], [0, 0, atas - 0.9]], putihC)
      j.bidang([[L, 0.22, atas - 2.1], [0, 0.22, atas - 2.1], [0, 0.22, atas - 0.9], [L, 0.22, atas - 0.9]], putihC); j.bidang([[0, 0, atas - 0.9], [L, 0, atas - 0.9], [L, 0.22, atas - 0.9], [0, 0.22, atas - 0.9]], putihC)
    })
    j.poligon(r, dasar, dakBeton)
  }

  // ---- the woven east front, above the podium
  t.dalam(-26.6, 298.5, Math.PI / 2, 0, () => anyaman(t, 16, 43.1 / 16, [50, 45.8, 41.63, 37.45, 33.28], 4.17, (i) => i < 2 || (i > 5 && i < 10), a))
  t.dalam(-26.6, 341.62, Math.PI / 2, 0, () => anyaman(t, 7, 2.3, [41.63, 37.45, 33.28], 4.17, (i) => i < 4, a))
  j.kotak(-26.62, 357.7, 13.6, -26.55, 365.5, UT, putihC, "nb")

  // ---- podium: parapet, a band of big curtained windows, a screen of perforated white tile, a recessed ground floor
  const podium: Array<Xy> = [[-60.3, 288.7], [-19.3, 288.7], [-19.3, 357], [-26.6, 357], [-26.6, 298.5], [-60.3, 298.5]], ubin = cat(0xe6e6e3, 0.35, B.polos, 0.8)
  tiapMuka(t, podium, (L, s, i) => {
    if (i === 3 || i === 4) return
    const kelam = (): Kaca => { const q = a(); return { w: q < 0.3 ? 0x7a5236 : q < 0.6 ? 0x6e5f50 : 0x68726f, tirai: 0.9, nyala: 0.25, lantai: 4.1 } }
    t.dinding(0, L, 27.35, POD, putihC); for (let x = 1.2; x < L; x += 1.1 + a() * 2.6) t.rinci.kotak(x, -0.012, POD - 0.25 - a() * a() * 1.3, x + 0.05 + a() * 0.16, 0, POD - 0.02, cat(0xa3a29b, 0.9), "n")
    if (i === 0 || i === 1 || i === 5) {
      const jend: Array<Lubang> = [], m = i === 1 ? 13 : i === 0 ? 8 : 2, x0 = i === 1 ? 2.35 : 1.4, p = (L - 2 * x0) / m
      for (let k = 0; k < m; k++) { const c = kelam(); jend.push({ a: x0 + k * p + 0.33, b: x0 + (k + 1) * p - 0.33, z0: 23.9, z1: 27.35, d: 0.32, kaca: c, kusen: { cat: aluminium, l: 0.07, b: 0.05, kolom: 4 }, lt: 22.5 }) }
      if (i === 1) for (const x of [0.6, L - 1.78]) jend.push({ a: x, b: x + 1.17, z0: 23.9, z1: 27.35, d: 0.32, kaca: kacaGelap, kusen: { cat: aluminium, kolom: 2 }, lt: 22.5 })
      t.dinding(0, L, 23.9, 27.35, putihC, jend)
      const bawah = (x: number) => i !== 1 ? 14.6 : x < 31 || x > 61.2 ? 15.85 : 18.2
      const ruas = i === 1 ? [0, 31, 61.2, L] : [0, L]
      for (let k = 0; k + 1 < ruas.length; k++) {
        const p0 = ruas[k]!, p1 = ruas[k + 1]!, zb = bawah((p0 + p1) / 2)
        j.kotak(p0, -0.16, zb, p1, 0, 23.86, ubin, "")
        for (let z = zb + 1.14; z < 23.8; z += 1.14) t.rinci.kotak(p0, -0.168, z, p1, -0.16, z + 0.02, cat(0xa9a9a5, 0.5, B.polos), "n")
        for (let x = p0 + 0.2, q = 0; x < p1 - 0.1; x += 0.21, q++) for (let z = zb + 0.2 + (q % 2) * 0.21; z < 23.75; z += 0.42) t.rinci.bidang([[x, -0.164, z], [x + 0.075, -0.164, z], [x + 0.075, -0.164, z + 0.075], [x, -0.164, z + 0.075]], cat(0x55585a, 0.1, B.polos))
      }
      for (let k = 0; k <= m; k++) { const x = x0 + k * p; for (const q of i === 1 && k === 6 ? [-0.32, 0.32] : [0]) if (x + q > 0.6 && x + q < L - 0.6) j.kotak(x + q - 0.24, -0.172, 20.1, x + q + 0.24, -0.16, 23.7, gelap, "n") }
    } else t.dinding(0, L, 13.6, 27.35, putihC)
    if (i === 0 || i === 5) t.dinding(0, L, 13.6, 14.7, betonAbu)
    if (i !== 1) return
    // ground floor under the overhang: splayed entrance, black-framed glass between white piers
    j.bidang([[0, 0, 23.86], [L, 0, 23.86], [L, 0.32, 23.9], [0, 0.32, 23.9]], putihC)
    j.bidang([[31, 2.6, 18.2], [61.2, 2.6, 18.2], [61.2, -0.16, 18.2], [31, -0.16, 18.2]], putihBawah)
    for (const [p0, p1] of [[0, 31], [61.2, L]] as const) {
      j.bidang([[p0, 2.6, 15.85], [p1, 2.6, 15.85], [p1, -0.16, 15.85], [p0, -0.16, 15.85]], putihBawah)
      t.dinding(p0, p1, 13.6, 15.85, putihC, t.jajar(p0 + 0.6, p1 - 0.6, 3.6, 3.1, (x, y) => ({ a: x, b: y, z0: 14.75, z1: 15.7, d: 0.1, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 3 }, lt: 14.2 })), 2.2)
    }
    for (const x of [31, 61.2]) j.kotak(x - 0.1, 0, 15.85, x + 0.1, 2.6, 18.2, putihC, "ka")
    t.dinding(31, 55.4, 13.6, 18.2, putihC, t.jajar(31.4, 55.2, 3.3, 2.9, (x, y) => ({ a: x, b: y, z0: 14.3, z1: 17.75, d: 0.1, kaca: kacaGelap, kusen: { cat: kusenHitam, l: 0.12, b: 0.08, kolom: 3, baris: [0.24] }, lt: 14.2 })), 2.2)
    j.bidang([[55.4, 2.2, 13.6], [57.4, 4.4, 13.6], [57.4, 4.4, 18.2], [55.4, 2.2, 18.2]], putihC); j.bidang([[60.2, 4.4, 13.6], [61.2, 0, 13.6], [61.2, 0, 18.2], [60.2, 4.4, 18.2]], putihC)
    t.dinding(57.4, 60.2, 13.6, 18.2, putihC, [{ a: 57.6, b: 60, z0: 14.3, z1: 17.4, d: 0.1, kaca: kacaGelap, kusen: { cat: kusenHitam, l: 0.12, b: 0.09, kolom: 3, baris: [0.72] }, lt: 14.2 }], 4.4)
    for (let x = 34.7; x < 55; x += 6.6) j.kotak(x - 0.28, 0.1, 13.6, x + 0.28, 0.66, 18.2, putihC, "ka")
    j.kotak(26.3, -1.35, 17.5, 36.3, -0.16, 17.72, putihC, "n") // thin canopy over the old main door
  })
  j.poligon(insetRing(podium, 0.3), TERAS, cat(0x7d7768, 0.95, B.dak)); t.tembok(insetRing(podium, 0.3), TERAS, POD, putihBawah, true); j.poligon(podium, POD, putihC, false, insetRing(podium, 0.3))
  // terrace: a gutter kerb, pergola beams at its south end, two dishes, and clutter
  j.kotak(-21.6, 298, TERAS, -21.4, 356.6, TERAS + 0.45, putihBawah)
  for (let y = 289.6; y < 305.5; y += 1.55) t.rinci.kotak(-26.4, y, TERAS + 2.35, -20.2, y + 0.12, TERAS + 2.55, putihC, "")
  for (const y of [289.6, 297, 305]) for (const x of [-26, -20.6]) j.kotak(x - 0.09, y, TERAS, x + 0.09, y + 0.18, TERAS + 2.4, putihC, "ak")
  for (const [x, y, r] of [[-24, 334.5, 1.75], [-28.4, 296.3, 1.5]] as const) {
    j.silinder(x, y, TERAS, TERAS + 2.35, 0.09, 0.07, 8, aluminium)
    t.dalam(x, y, 0.7, TERAS + 2.7, () => { const p: Array<Array<V3>> = []; for (let i = 0; i <= 5; i++) { const q = (i / 5) * r; p.push(Array.from({ length: 25 }, (_, k): V3 => { const g = (k / 24) * Math.PI * 2, u = Math.cos(g) * q, v = Math.sin(g) * q; return [u, v * 0.62 + (q * q) * 0.10, v * 0.79 + (q * q) * 0.13] })) } j.kisi(p, cat(0xc4c5c0, 0.6, B.polos, 0.8, 0.2)); j.kisi([...p].reverse(), cat(0xa9aaa5, 0.6, B.polos, 0.8, 0.2)); t.rinci.balok([0, 0, 0], [0, 0.55, 0.7], 0.04, 0.04, aluminium) })
  }
  t.dalam(0, 0, 0, 0, () => { isiAtap(t, -58, 290, -30, 297.5, TERAS, a, { toren: 0, ac: 7, antena: 1 }) })

  // ---- emergency stair towers added later: blank white slabs taller than the roofs
  const menara = (x0: number, y0: number, x1: number, y1: number, atas: number, pintu: (s: string, L: number) => ReadonlyArray<Lubang> = () => []) => {
    const r = kotakRing(x0, y0, x1, y1), d = cat(0xe2e2dd, 0.7)
    tiapMuka(t, r, (L, s) => { t.dinding(0, L, 13.6, atas, d, [...pintu(s, L)]); garisCor(t, 0, L, 13.6, atas, 4.15); if (L > 5) for (const x of [L * 0.27, L * 0.76]) t.rinci.kotak(x - 0.05, -0.05, 17, x + 0.05, 0, atas - 3.4, cat(0xc9c9c4, 0.9), "n") })
    t.tembok(insetRing(r, 0.25), atas - 2.2, atas, putihBawah, true); j.poligon(r, atas, d, false, insetRing(r, 0.25)); j.poligon(insetRing(r, 0.25), atas - 2.2, cat(0x35383a, 0.5, B.dak))
  }
  const slot = (s: string, L: number): Array<Lubang> => s === "b" || s === "s" ? LANTAI.slice(1, 6).map((z) => ({ a: L / 2 - 0.45, b: L / 2 + 0.45, z0: z + 1.4, z1: z + 2.9, d: 0.2, kaca: kacaGelap, kusen: { cat: kusenHitam } })) : []
  menara(-26.1, 357.35, -22.5, 364.55, 43.9, (s, L) => s === "t" ? [{ a: 0.35, b: 1.4, z0: 15.15, z1: 17.4, d: 0.08, pintu: cat(0xa02c22, 0.2, B.polos, 0.7) }] : slot(s, L))
  menara(-28.8, 291.5, -25.8, 298.45, 51); menara(-64.7, 338, -61.1, 346.4, 46.2, slot)
  // ramp with a rail to the red door
  const rel = cat(0xd4d5d1, 0.3, B.polos, 0.7, 0.3), dasar = 14.25
  j.kisi([[-22.48, 0], [-19.9, 0]].map(([x]) => [364.7, 358.9, 357.2].map((y, i): V3 => [x!, y, i === 0 ? dasar : 15.12])), betonAbu)
  j.bidang([[-19.9, 357.2, 13.6], [-19.9, 364.7, 13.6], [-19.9, 364.7, dasar + 0.02], [-19.9, 358.9, 15.12]], putihC); j.bidang([[-19.9, 357.2, 13.6], [-19.9, 358.9, 15.12], [-19.9, 357.2, 15.12]], putihC)
  t.terali([-19.98, 364.5, dasar], [-19.98, 358.9, 15.12], 0.95, rel, 3, 1.4, 0.03, false); t.terali([-19.98, 358.9, 15.12], [-19.98, 357.3, 15.12], 0.95, rel, 3, 1.4, 0.03, false)

  // ---- roofs: two barrel vaults, plant boxes, tanks, vents, antennas
  for (const [x, y0, y1, r, c, rusuk] of [[-54.15, 352.8, 363.2, 4.25, cat(0xcac5b1, 0.55, B.polos, 0.8), false], [-39.85, 352.8, 362.3, 4.55, cat(0x51504b, 0.7, B.polos, 0.7), true]] as const) {
    const g = Array.from({ length: 15 }, (_, i) => (i / 14) * Math.PI), p = (y: number, e = 0) => g.map((q): V3 => [x + Math.cos(q) * (r + e), y, 40.35 + Math.sin(q) * (2.9 + e)])
    j.kisi([p(y0), p(y1)], c, true); t.tembok(kotakRing(x - r, y0, x + r, y1), 39.5, 40.35, putihBawah)
    for (const [y, blk] of [[y0, false], [y1, true]] as const) { const q = p(y); for (let i = 0; i + 1 < q.length; i++) { const f: Array<V3> = [[x, y, 40.35], q[i]!, q[i + 1]!]; j.bidang(blk ? f.reverse() : f, putihBawah) } }
    for (let y = y0; y <= y1 + 0.01; y += (y1 - y0) / 4) j.pipa(p(y, 0.05), rusuk ? 0.09 : 0.04, 5, rusuk ? cat(0xa7a59c, 0.6, B.polos) : c, false)
  }
  j.kotak(-64.6, 352.6, 39.55, -59.6, 360.8, 44.3, cat(0xbdbab0, 0.9)); atapDatar(t, kotakRing(-64.6, 352.6, -59.6, 360.8), 44.3, 0.3, dakBeton, putihC)
  for (const [y, z, xs] of [[364, 39.55, [-58, -50.7, -43.5, -36]], [348, 39.55, [-50.3, -43.4, -36.2]], [340.1, 47.7, [-50.6, -43.4, -36.3]], [323.8, 47.7, [-43.4, -36.3]], [316, 47.7, [-43.2, -36.2]], [300, 47.7, [-50.5, -43.4, -36.2]]] as const) for (const x of xs) j.kotak(x - 1.25, y - 0.5, z, x + 1.25, y + 0.5, z + 0.85, cat(0xc3c1b2, 0.8))
  const kepala = (x0: number, y0: number, x1: number, y1: number, atas: number, w: number) => {
    tiapMuka(t, kotakRing(x0, y0, x1, y1), (L) => t.dinding(0, L, 47.7, atas, putihC, jendela(t, 0.5, L - 0.5, 48.2, 2.2, 1.6, 0.9, 2.3, kusenHitam, { kolom: 2, d: 0.15 })))
    t.pelat(kotakRing(x0 - w, y0 - w, x1 + w, y1 + w), atas, atas + 0.55, cat(0x4b4d48, 0.8, B.dak), putihC, putihBawah)
  }
  kepala(-56.8, 315.1, -49.4, 320, 50.9, 0.25); kepala(-33.6, 315.1, -27.6, 325, 52.5, 1.1)
  j.kotak(-57.7, 320.9, 47.7, -51, 324.1, 49.2, cat(0x8d7a66, 0.8))
  for (const x of [-56, -52.5]) { const c = cat(0xb4d3e2, 0.3, B.polos, 0.6); j.silinder(x, 322.4, 49.2, 51.1, 1.2, 1.2, 20, c, false); j.silinder(x, 322.4, 51.1, 51.45, 1.2, 0.35, 20, c); for (let k = 0; k < 4; k++) t.rinci.silinder(x, 322.4, 49.45 + k * 0.42, 49.52 + k * 0.42, 1.23, 1.23, 20, c, false) }
  j.kotak(-38.5, 302.3, 49.9, -28.5, 303.6, 49.98, cat(0x5f7884, 0.5, B.spandek), ""); for (const x of [-38.3, -33.5, -28.7]) j.kotak(x - 0.05, 302.9, 47.7, x + 0.05, 303, 49.9, aluminium, "ak")
  j.kotak(-45.8, 311.6, 47.9, -42.5, 314.2, 49.6, cat(0xe4e4e0, 0.4, B.polos))
  isiAtap(t, -57, 326, -28, 339, 47.7, a, { toren: 0, ac: 9, antena: 2 }); isiAtap(t, -57, 301.5, -28, 313, 47.7, a, { toren: 0, ac: 8, antena: 1 }); isiAtap(t, -58, 349, -29, 352, 39.55, a, { toren: 0, ac: 5 }); isiAtap(t, -33, 343, -27.5, 363, 39.55, a, { toren: 0, ac: 4 })
  for (const [x, y, z, h] of [[-27.4, 340.8, TG, 5], [-29.5, 336.5, 47.7, 9], [-27.2, 330.2, TG, 4], [-31, 322, 53.05, 3], [-27.3, 310, TG, 3.4], [-27.2, 299.4, TG, 4.5], [-27.1, 350, UT, 2.6], [-27.1, 344.5, UT, 2.2]] as const) antena(t, x, y, z, h, h === 4.5)
}

// ------------------------------------------------------------------------------------------------ SBM
/** Warna kotak muka utara SBM menurut (lajur − baris): jingga, kuning, hijau, toska, biru, ungu, merah tua, lalu merah lumpur. */
const PELANGI = [0xc4523a, 0xcb5b3d, 0xd3683c, 0xdc8f24, 0xdb9a20, 0xd6a826, 0xc9ae2c, 0xb0a92c, 0x6cab2c, 0x339c5a, 0x118a7a, 0x166fb4, 0x1b4dba, 0x4a3a84, 0x831d38, 0x6d4a50] as const
const warnaPelangi = (k: number) => PELANGI[Math.max(0, Math.min(PELANGI.length - 1, k + 3))]!
/** Mosaik segitiga di muka utara blok timur, disalin dari fotonya: arah diagonal, warna segitiga atas, warna segitiga bawah. */
const MOSAIK = [
  "/cs \\hc /sc /sc \\ln /st \\al /nl \\tl", "/nc /ac \\cg /sc \\ls \\lg /tl \\lg /sl", "\\gn \\nc \\np /sn \\ng \\nc \\gn /sn /pa",
  "\\nn \\nb /an /cn /sn \\np \\hn \\gn /sn", "\\gn /pn \\nb \\ap \\ha \\la \\an \\ap \\gn", "/ba \\ah /pa /yy /yy /yy /yy /yy \\ag"
].map((r) => r.split(" "))
const CAT_MOSAIK: Record<string, number> = { n: 0x33465f, b: 0x1d70a6, c: 0x4c9cba, p: 0x86b6c9, s: 0x3c6d93, g: 0x52a07c, l: 0xa3b092, t: 0xcdb189, a: 0x898c95, h: 0x48615f, y: 0xcb9d28 }

/** Kotak peneduh beton cetak berbingkai bulat: tepi terang, sisi dalam berwarna, sela antar-kotak gelap. */
function petiWarna(t: Tukang, x0: number, z0: number, lebar: number, tinggi: number, kolom: number, baris: number, d: number, sela: Cat, warna: (i: number, r: number) => number, ac: (i: number, r: number) => boolean, tepiPutih = false) {
  const j = t.kulit, w = lebar / kolom, h = tinggi / baris, g = 0.05, q = 0.13, tb = 0.07
  const segi = (xa: number, za: number, xb: number, zb: number, c: number): Array<[number, number]> => [[xa + c, za], [xb - c, za], [xb, za + c], [xb, zb - c], [xb - c, zb], [xa + c, zb], [xa, zb - c], [xa, za + c]]
  j.bidang([[x0, -d + 0.09, z0], [x0 + lebar, -d + 0.09, z0], [x0 + lebar, -d + 0.09, z0 + 0.001], [x0, -d + 0.09, z0 + 0.001]], sela)
  for (let i = 0; i <= kolom; i++) { const x = x0 + i * w, l = 0.12; j.kotak(x - l, -d + 0.09, z0, x + l, -d + 0.16, z0 + tinggi, sela, "nka") }
  for (let r = 0; r <= baris; r++) { const z = z0 + r * h, l = 0.12; j.kotak(x0, -d + 0.09, z - l, x0 + lebar, -d + 0.16, z + l, sela, "nbt") }
  for (let i = 0; i < kolom; i++) for (let r = 0; r < baris; r++) {
    const c = warna(i, r), isi = cat(c, 0.32, B.polos, 0.8), R = (c >> 16) & 255, G = (c >> 8) & 255, Bb = c & 255, terang = (v: number) => Math.round(v + (225 - v) * (tepiPutih ? 0.8 : 0.42))
    const tepi = cat((terang(R) << 16) | (terang(G) << 8) | terang(Bb), 0.5, B.polos, 0.85)
    const xa = x0 + i * w + g, xb = xa + w - 2 * g, za = z0 + r * h + g, zb = za + h - 2 * g, L = segi(xa, za, xb, zb, q), D = segi(xa + tb, za + tb, xb - tb, zb - tb, q * 0.7)
    for (let k = 0; k < 8; k++) {
      const m = (k + 1) % 8, [ax, az] = L[k]!, [bx, bz] = L[m]!, [cx, cz] = D[m]!, [dx, dz] = D[k]!
      j.bidang([[ax, -d, az], [bx, -d, bz], [cx, -d, cz], [dx, -d, dz]], tepi)
      j.bidang([[ax, -d + 0.1, az], [bx, -d + 0.1, bz], [bx, -d, bz], [ax, -d, az]], tepi)
      j.bidang([[dx, -d, dz], [cx, -d, cz], [cx, 0, cz], [dx, 0, dz]], isi)
    }
    // window behind each box: aluminium frames, a coloured strip of wall above, sometimes the outdoor unit of an air conditioner
    const atap = r % 2 === 0 ? zb : zb - h * 0.24
    if (atap < zb) j.bidang([[xa, 0, atap], [xb, 0, atap], [xb, 0, zb], [xa, 0, zb]], isi)
    t.lembarKaca(xa, xb, za, atap, { w: r % 2 ? 0x6f7374 : 0x5a5f62, tirai: 0.55, nyala: 0.4, lantai: 3.9 }, 0, za - 0.5)
    t.rinci.kotak(xa, -0.07, atap - 0.08, xb, 0, atap, aluminium, "nbt"); t.rinci.kotak(xa + w * 0.68, -0.07, za, xa + w * 0.74, 0, atap, aluminium, "nka")
    if (ac(i, r)) t.ac((xa + xb) / 2 - 0.05, za + tb + 0.02, 0.02, false)
  }
}

/**
 * SBM ITB (Labtek VII lama): muka utara berpeti beton warna-warni di atas lantai dasar yang mundur, lisplang merah lumpur di
 * bagian barat, blok timur biru tua bermosaik segitiga, jembatan ke balairung beratap limas di utaranya.
 */
export function sbm(t: Tukang, b: Building) {
  t.di(0, 0, 0, -t.alas)
  const j = t.kulit, a = seeded(b.id), F0 = 15.95, P0 = 19.8, P1 = 28.7, AT = 29.35, d = cat(0xd6d7d3, 0.75), abuTua = cat(0x34383f, 0.35), lumpur = cat(0x6a4b46, 0.35, B.plester), biru = cat(0x2b4a68, 0.5)
  const YU = 350, YS = 335.4, XB = -207.5, XT = -152.2
  // ---- main wing, north front
  t.dalam(XT, YU, Math.PI, 0, () => {
    const L = XT - XB
    petiWarna(t, 1.5, P0, L - 1.9, P1 - P0, 32, 6, 0.72, cat(0x26292e, 0.4, B.polos), (i, r) => warnaPelangi(i + 1 - r), (i, r) => r === 0 ? a() < 0.7 : r % 2 === 0 && a() < 0.16)
    t.dinding(0, 1.5, P0 - 0.75, AT - 0.1, d, [], -0.72); j.bidang([[1.5, -0.72, P0], [1.5, 0, P0], [1.5, 0, P1], [1.5, -0.72, P1]], d); j.bidang([[0, 0, P0 - 0.75], [0, -0.72, P0 - 0.75], [0, -0.72, AT], [0, 0, AT]], d)
    j.kotak(0, -0.76, P0 - 0.75, L, 0, P0 - 0.08, d, "a"); j.kotak(1.5, -0.74, P1, L, 0, AT - 0.12, cat(0xc9c9c2, 1), ""); j.kotak(0, -0.95, AT - 0.12, L, 0, AT, cat(0x2d2c2b, 0.6, B.polos), "")
    // the mud-red fascia over the metal roof and down the west end
    j.kotak(25.3, -0.82, AT, L + 0.35, -0.62, AT + 1.75, lumpur, ""); j.kotak(L - 0.1, -0.9, 14.6, L + 0.35, 0.05, AT + 1.75, lumpur, "")
    // drain pipes every fourth box, bending back under the overhang
    for (let i = 2; i < 32; i += 4) { const x = 1.5 + (i * (L - 1.9)) / 32, c = cat(0xd3d4d0, 0.6, B.polos); t.rinci.kotak(x - 0.09, -0.86, P0 - 0.75, x + 0.09, -0.74, P0 + 0.1, c, ""); t.rinci.balok([x, -0.8, P0 - 0.7], [x, 1.5, P0 - 1.65], 0.11, 0.11, c); t.rinci.balok([x, 1.5, P0 - 1.65], [x, 1.5, 15.4], 0.11, 0.11, c) }
    // recessed ground floor: slate pillars, white casements, planter
    j.bidang([[0, 1.62, P0 - 0.75], [L, 1.62, P0 - 0.75], [L, 0, P0 - 0.75], [0, 0, P0 - 0.75]], cat(0xc8c9c4, 0.5))
    const l: Array<Lubang> = [], p = (L - 1.9) / 16
    for (let i = 0; i < 16; i++) { const x = 1.5 + i * p; l.push({ a: x + 0.42, b: x + p - 0.42, z0: 16.35, z1: 18.8, d: 0.14, kaca: { w: 0x86908f, tirai: 0.7, nyala: 0.4, lantai: 3.6 }, kusen: { cat: kusenPutih, l: 0.1, b: 0.08, kolom: 1, baris: [0.76] }, lt: F0 }) }
    t.dinding(0, L, 14.6, P0 - 0.75, cat(0xbfb49a, 0.6), l, 1.62)
    for (let i = 0; i < 16; i++) { const x = 1.5 + i * p; for (const q of [0.62, 0.72]) t.rinci.kotak(x + 0.42 + (p - 0.84) * q - 0.04, 1.66, 16.4, x + 0.42 + (p - 0.84) * q + 0.04, 1.75, 18.2, kusenPutih, "n"); j.kotak(x - 0.36, 1.0, 14.6, x + 0.36, 1.62, P0 - 0.75, abuTua, "nka") }
    j.kotak(L - 0.4, 1.0, 14.6, L, 1.62, P0 - 0.75, abuTua, "nka")
    for (let i = 1; i < 16; i += 2) t.rinci.kotak(1.5 + i * p - 0.16, 0.97, 17.7, 1.5 + i * p + 0.16, 1, 18.05, cat(0xd8d8d2, 0.3, B.polos), "n")
  })
  // ---- its south side and the two ends
  t.dalam(XB, YS, 0, 0, () => { const L = XT - XB, l: Array<Lubang> = []; for (let f = 0; f < 3; f++) l.push(...jendela(t, 0.8, L - 0.8, 17.05 + f * 3.9, 3.46, 2.8, 0.85, 2.7, kusenHitam, { kolom: 3, d: 0.18 })); t.dinding(0, L, 14.4, AT, d, l); for (let f = 0; f < 3; f++) j.kotak(0, -0.55, 16.85 + f * 3.9, L, 0, 17.05 + f * 3.9, d, "n"); for (let i = 0; i < 26; i++) t.ac(1 + a() * (L - 2), 17.07 + Math.floor(a() * 3) * 3.9, -0.02) })
  t.dalam(XB, YU, -Math.PI / 2, 0, () => {
    const L = YU - YS, langit = cat(0x4f9ccb, 0.6), l: Array<Lubang> = []
    for (const z of [26.5, 22.6, 18.65]) for (const x of [2.2, 5.6, 9, 12.3]) l.push({ a: x - 0.42, b: x + 0.42, z0: z - 0.4, z1: z + 0.4, d: 0.24, kaca: kacaGelap, kusen: { cat: kusenPutih, l: 0.08, kolom: 2 }, tepi: cat(0xdedfda, 0.6) })
    t.dinding(0, L, 17.45, AT, langit, l); t.dinding(0, L, 15.9, 17.45, cat(0x2f7db4, 0.6)); t.dinding(0, L, 13.6, 15.9, cat(0xb7ad97, 0.8), [{ a: 9.2, b: 10.2, z0: 14.45, z1: 15.88, d: 0.12, pintu: cat(0x3a3330, 0.3, B.papan) }])
    for (const q of l) for (const [u0, v0, u1, v1] of [[-0.1, -0.1, 0.94, 0], [-0.1, 0.8, 0.94, 0.9], [-0.1, 0, 0, 0.8], [0.84, 0, 0.94, 0.8]] as const) t.rinci.kotak(q.a + u0, -0.07, q.z0 + v0, q.a + u1, 0, q.z0 + v1, cat(0xd9dad5, 0.6), "n")
    t.talang(0.5, 14, AT, 0, cat(0x3f8dc0, 0.5, B.polos)); t.talang(L - 0.5, 14, AT, 0, cat(0x3f8dc0, 0.5, B.polos)); j.kotak(0, -0.14, AT - 0.1, L, 0, AT + 0.12, cat(0x8d8a7a, 0.9), "n"); t.ac(7.2, 20.4, -0.02)
    j.kotak(8.6, -1.1, 16.35, 10.8, 0, 16.45, cat(0x33383c, 0.5, B.seng), "n")
  })
  // ---- roofs of the main wing: long white sheets in the west, a concrete deck in the east
  const seng = cat(0xd4d5d2, 0.35, B.spandek, 0.85, 0.1), dak = cat(0x8c8677, 0.95, B.dak)
  j.kisi([[-207.4, 0], [-176.5, 0]].map(([x]) => [YS - 0.35, (YS + YU) / 2, YU - 0.5].map((y, i): V3 => [x!, y, i === 1 ? AT + 0.85 : AT + 0.12])).reverse(), seng)
  j.bidang([[-176.5, YS - 0.35, AT], [-176.5, YU - 0.5, AT], [-176.5, (YS + YU) / 2, AT + 0.85]], d); j.bidang([[-207.4, YU - 0.5, AT], [-207.4, YS - 0.35, AT], [-207.4, (YS + YU) / 2, AT + 0.85]], d)
  t.rinci.balok([-207.4, (YS + YU) / 2, AT + 0.89], [-176.5, (YS + YU) / 2, AT + 0.89], 0.4, 0.06, seng)
  j.poligon(kotakRing(-176.5, YS, XT, YU), AT, dak); atapDatar(t, kotakRing(-176.5, YS, XT, YU), AT, 0.32, dak, d); j.kotak(-169.5, 338.6, AT, -157.3, 346.8, AT + 0.14, cat(0x5b6052, 0.6, B.dak), "k")
  isiAtap(t, -176, YS + 0.4, -153, 338.4, AT, a, { toren: 0, ac: 4 }); j.kotak(-154.8, 339, AT, -152.8, 344, AT + 1.9, d); antena(t, -178, 348.6, AT, 2.6, false); antena(t, -181, 348.6, AT, 2, false)
  // ---- the lower link with the water tanks
  const sel = kotakRing(XT, 335.9, -144.3, 347.4)
  tiapMuka(t, sel, (L, s) => { if (s === "s" || s === "n") t.dinding(0, L, 14.4, 25.6, d, [...jendela(t, 0.5, L - 0.5, 17.05, 2.4, 1.7, 0.9, 2.6, kusenHitam), ...jendela(t, 0.5, L - 0.5, 20.95, 2.4, 1.7, 0.9, 2.6, kusenHitam)]) })
  atapDatar(t, sel, 25.6, 0.7, cat(0x77756c, 0.9, B.dak), d)
  for (const [x, y, w] of [[-150.2, 341.9, 0x2d6fa8], [-150, 339.8, 0x3f86b8], [-148.4, 340.6, 0x9fb4bd], [-148.8, 342.4, 0x2d6fa8]] as const) { const c = cat(w, 0.4, B.polos, 0.6); j.silinder(x, y, 25.9, 27.6, 0.72, 0.72, 16, c, false); j.silinder(x, y, 27.6, 27.9, 0.72, 0.2, 16, c); for (let k = 0; k < 4; k++) t.rinci.silinder(x, y, 26.15 + k * 0.38, 26.21 + k * 0.38, 0.745, 0.745, 16, c, false) }

  // ---- east block: night-blue walls, mosaic of triangles, small white-framed windows, white concrete crate to the east
  const timur = kotakRing(-144.3, 334.6, -127.2, 348.2), PT = 29.7
  tiapMuka(t, timur, (L, s) => {
    if (s === "n") {
      const l: Array<Lubang> = [], kotakK = (x: number, z: number): Lubang => ({ a: x - 0.27, b: x + 0.27, z0: z - 0.3, z1: z + 0.3, d: 0.22, kaca: kacaGelap, kusen: { cat: kusenPutih, l: 0.09 }, tepi: cat(0xe9e9e4, 0.3) })
      for (let i = 0; i < 9; i++) l.push(kotakK(2.1 + i * 1.33, 28.35))
      for (let r = 0; r < 8; r++) for (let k = 0; k < 3; k++) l.push(kotakK(13.1 + k * 1.45, 17.4 + r * 1.5))
      t.dinding(0, L, 14.4, PT, biru, l)
      for (let k = 0; k < 3; k++) for (let r = 0; r < 8; r++) for (const [u, v, p, q] of [[-0.33, -0.36, 0.33, -0.28], [-0.33, 0.28, 0.33, 0.36], [-0.33, -0.36, -0.26, 0.36], [0.26, -0.36, 0.33, 0.36]] as const) t.rinci.kotak(13.1 + k * 1.45 + u, -0.05, 17.4 + r * 1.5 + v, 13.1 + k * 1.45 + p, 0, 17.4 + r * 1.5 + q, kusenPutih, "n")
      // the mosaic stands 0.9 m proud of the wall; its sides are plain grey-blue panels
      const e = 0.9, w = 1.33, h = 1.48, z0 = 18.85, x0 = 0.05, polos = cat(0x6c8296, 0.6), garis = cat(0x20262e, 0.2, B.polos)
      for (let i = 0; i < 9; i++) { j.bidang([[x0 + i * w, -e, 16.2], [x0 + (i + 1) * w, -e, 16.2], [x0 + (i + 1) * w, -e, z0], [x0 + i * w, -e, z0]], cat(i % 3 ? 0x7c8690 : 0x858f98, 0.7)) }
      for (let r = 0; r < 6; r++) for (let i = 0; i < 9; i++) {
        const [arah, p, q] = MOSAIK[r]![i]!, xa = x0 + i * w, xb = xa + w, zb = z0 + (6 - r) * h, za = zb - h, A = cat(CAT_MOSAIK[p!]!, 0.55), C = cat(CAT_MOSAIK[q!]!, 0.55)
        if (p === "y") { j.bidang([[xa, -e, za], [xb, -e, za], [xb, -e, zb], [xa, -e, zb]], A); continue }
        if (arah === "/") { j.bidang([[xa, -e, za], [xb, -e, zb], [xa, -e, zb]], A); j.bidang([[xa, -e, za], [xb, -e, za], [xb, -e, zb]], C) }
        else { j.bidang([[xa, -e, zb], [xb, -e, za], [xb, -e, zb]], A); j.bidang([[xa, -e, za], [xb, -e, za], [xa, -e, zb]], C) }
      }
      for (let r = 1; r <= 7; r++) t.rinci.kotak(x0, -e - 0.012, z0 + (r - 1) * h - 0.025, x0 + 9 * w, -e, z0 + (r - 1) * h + 0.025, garis, "n")
      for (let i = 0; i <= 9; i++) t.rinci.kotak(x0 + i * w - 0.014, -e - 0.01, 16.2, x0 + i * w + 0.014, -e, z0 + 6 * h, cat(0xb9c3c9, 0.4, B.polos), "n")
      for (const x of [x0, x0 + 9 * w]) for (let r = 0; r < 7; r++) { const za = r ? z0 + (r - 1) * h + 0.03 : 16.2, zb = z0 + r * h - 0.03, f: Array<V3> = [[x, 0, za], [x, -e, za], [x, -e, zb], [x, 0, zb]]; j.bidang(x === x0 ? f : f.reverse(), polos) }
      j.bidang([[x0, -e, z0 + 6 * h], [x0 + 9 * w, -e, z0 + 6 * h], [x0 + 9 * w, 0, z0 + 6 * h], [x0, 0, z0 + 6 * h]], polos); j.kotak(x0, -e + 0.12, 14.6, x0 + 9 * w, 0, 16.2, cat(0x47596b, 0.6), "n")
      const huruf = { b: B.polos, w: 0xd9dcdd, r: 0.6 }
      tulisDi(t, "SCHOOL OF BUSINESS AND MANAGEMENT", x0 + 5.6 * w, 20.95, 0.34, huruf, -e - 0.06); tulisDi(t, "SEKOLAH BISNIS DAN MANAJEMEN", x0 + 5.6 * w, 20.47, 0.3, huruf, -e - 0.06)
      return
    }
    if (s === "t") {
      // crate of 7 x 7 white concrete boxes; the three upper rows are painted blue inside
      t.dinding(0, L, 14.4, PT, biru, [{ a: 0.8, b: 6, z0: 15.45, z1: 17.4, d: 0.15, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 4, baris: [0.72] }, lt: F0 }, { a: 7, b: 10.8, z0: 15.45, z1: 17.4, d: 0.15, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 3, baris: [0.72] }, lt: F0 }])
      const w = 11.9, x0 = 0.5, z0 = 17.95, h = 10.8
      petiWarna(t, x0 + 0.3, z0, w - 0.6, h, 7, 7, 1.05, d, (_, r) => r > 3 ? 0x1f3d86 : 0xc9ccca, () => false, true)
      j.kotak(x0 - 0.05, -1.1, z0 - 0.5, x0 + 0.3, 0, z0 + h + 0.45, d, "n"); j.kotak(x0 + w - 0.3, -1.1, z0 - 0.5, x0 + w + 0.9, 0, z0 + h + 0.45, d, "n"); j.kotak(x0 + 0.3, -1.1, z0 + h, x0 + w - 0.3, 0, z0 + h + 0.45, d, "n"); j.kotak(x0 + 0.3, -1.1, z0 - 0.5, x0 + w - 0.3, 0, z0, d, "n")
      // the cafe terrace under it: sloping awning on thin posts, bamboo screens with creepers on a black stone wall
      j.kisi([[0.2, 0], [12.6, 0]].map(([x]) => [[-0.02, 17.75], [-4.3, 17.3]].map(([y, z]): V3 => [x!, y!, z!])).reverse(), cat(0xb99a78, 0.6, B.spandek), true); j.kisi([[0.2, 0], [12.6, 0]].map(([x]) => [[-0.02, 17.7], [-4.3, 17.25]].map(([y, z]): V3 => [x!, y!, z!])), cat(0x9a8468, 0.6, B.spandek), true)
      for (const x of [0.6, 4.4, 8.4, 12.2]) j.silinder(x, -4.1, 15.4, 17.3, 0.05, 0.05, 8, kusenHitam, false)
      j.kotak(-0.4, -4.75, 14.2, 13.2, -4.45, 15.95, cat(0x3a3b3c, 0.6, B.batubelah)); j.kotak(-0.4, -4.45, 14.2, 13.2, 0, 15.42, cat(0x8d8a83, 0.7, B.keramik), "kn")
      for (let x = -0.3; x < 13.1; x += 0.075) t.rinci.kotak(x, -4.62 + (a() - 0.5) * 0.02, 15.95, x + 0.06, -4.58, 17.0 + (a() - 0.5) * 0.08, cat(a() < 0.5 ? 0xa57a44 : 0x8f6635, 0.4, B.polos), "nk")
      j.kotak(-0.3, -4.6, 15.95, 13.1, -4.585, 16.95, cat(0x8a6236, 0.4, B.polos), "k")
      for (let x = -0.2; x < 13; x += 0.55) t.juntai(a, x, -4.6, 17.08, 0.42, 0.22, 0.35, 16, [0x5d7a35, 0x6f8b3c, 0x4b6a2d, 0x8a9a4a], 0, "majemuk")
      return
    }
    t.dinding(0, L, 14.4, PT, s === "s" ? d : biru, s === "s" ? [17.05, 20.95, 24.85].flatMap((z) => jendela(t, 0.8, L - 0.8, z, 3.2, 2.3, 0.9, 2.7, kusenHitam, { kolom: 3 })) : [])
  })
  atapDatar(t, timur, PT - 0.75, 0.75, cat(0x978e7a, 0.95, B.dak), cat(0x35506a, 0.6)); isiAtap(t, -143, 336, -129, 341, PT - 0.75, a, { toren: 0, ac: 5 })
  // dark steel canopy on the roof corner
  for (let k = 0; k < 5; k++) { const x = -144 + k * 1.5; t.rinci.pipa([[x, 342, 30.6], [x, 345.5, 31.3], [x, 349.2, 30.8]], 0.05, 5, kusenHitam, false) }
  j.kisi([-144.2, -137.8].map((x) => [[341.8, 30.65], [345.5, 31.36], [349.4, 30.82]].map(([y, z]): V3 => [x, y!, z!])).reverse(), cat(0x2c3238, 0.4, B.spandek)); j.kisi([-144.2, -137.8].map((x) => [[341.8, 30.6], [345.5, 31.3], [349.4, 30.76]].map(([y, z]): V3 => [x, y!, z!])), cat(0x33393f, 0.4, B.spandek), true)
  for (const [x, y] of [[-143.9, 342.2], [-138.1, 342.2], [-143.9, 348], [-138.1, 348]] as const) j.silinder(x, y, PT - 0.7, 30.8, 0.06, 0.06, 6, kusenHitam, false)

  jembatanSbm(t, d); balairung(t, a)
}
/** Tulisan di muka dinding, rata tengah. */
const tulisDi = (t: Tukang, teks: string, x: number, z: number, h: number, c: Cat, y: number) => tulis(t.kulit, teks, x, z, h, c, { rata: "tengah", tebal: 0.05, y })

/** Jembatan putih berlengkung di atas jalan, dari sayap utama SBM ke balairung. */
function jembatanSbm(t: Tukang, d: Cat) {
  const j = t.kulit, x0 = -151.4, x1 = -143.6, y0 = 347.4, y1 = 354.8, z0 = 19.05, z1 = 23.7, zl = 19.9
  tiapMuka(t, kotakRing(x0, y0, x1, y1), (L, s) => {
    if (s === "n" || s === "s") return
    t.dinding(0, L, zl, z1, d, jendela(t, 0.5, L - 0.5, 20.3, 2.1, 1.75, 0.55, 2.55, kusenHitam, { kolom: 2, d: 0.25 }))
    // the lower edge is a flat arch
    const n = 14, p = Array.from({ length: n + 1 }, (_, i): [number, number] => [(i / n) * L, z0 - 0.35 + 0.75 * Math.sin((i / n) * Math.PI)])
    for (let i = 0; i < n; i++) { const [xa, za] = p[i]!, [xb, zb] = p[i + 1]!; j.bidang([[xa, 0, za], [xb, 0, zb], [xb, 0, zl], [xa, 0, zl]], d) }
    j.kotak(0, -0.12, zl - 0.05, L, 0, zl + 0.15, d, "n"); j.kotak(0, -0.25, z1 - 0.3, L, 0, z1, d, "n")
  })
  j.bidang([[x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]], cat(0xc3c4bf, 0.6)); atapDatar(t, kotakRing(x0, y0, x1, y1), z1, 0.25, cat(0x57534a, 0.8, B.dak), d)
  for (const x of [x0 + 0.7, x1 - 0.7]) for (const y of [y0 + 1.3, y1 - 1.1]) { j.silinder(x, y, 14.4, z0, 0.27, 0.27, 18, cat(0x6d7276, 0.3, B.polos, 0.7)); t.rinci.silinder(x, y, z0 - 0.25, z0, 0.33, 0.33, 18, cat(0x54585b, 0.3, B.polos)) }
  j.silinder(-146.6, 350.6, z1, z1 + 0.8, 0.05, 0.05, 6, aluminium); t.dalam(-146.6, 350.6, 0.4, z1 + 1.1, () => { const p: Array<Array<V3>> = []; for (let i = 0; i <= 4; i++) { const q = (i / 4) * 0.95; p.push(Array.from({ length: 21 }, (_, k): V3 => { const g = (k / 20) * Math.PI * 2; return [Math.cos(g) * q, Math.sin(g) * q * 0.7, Math.sin(g) * q * 0.7 + q * q * 0.2] })) } j.kisi(p, cat(0xe0e0dc, 0.4, B.polos)); j.kisi([...p].reverse(), cat(0xc9c9c4, 0.4, B.polos)) })
}

/** Balairung berdenah trapesium di utara SBM: dinding putih, tirai beton berlubang bulat di lantai dua, atap limas biru. */
function balairung(t: Tukang, a: () => number) {
  const j = t.kulit, ring: Array<Xy> = [[-153, 354.8], [-142, 354.8], [-137.3, 371.3], [-157.2, 371.3]], d = cat(0xdcdcd6, 0.6), batu = cat(0x3f3f3f, 0.6, B.batubelah), tirai = cat(0xc9c9c3, 0.5)
  tiapMuka(t, ring, (L, _s) => {
    const n = Math.round(L / 3.6), p = L / n
    t.dinding(0, L, 15.9, 19.5, d, jendela(t, 0.5, L - 0.5, 15.6, p, 1.7, 0.9, 2.5, kusenHitam, { kolom: 2, d: 0.2, lewati: (i) => i % 3 === 1 })); j.kotak(0, -0.09, 14, L, 0, 15.9, batu, "n")
    j.kotak(-0.5, -1.15, 19.5, L + 0.5, 0, 19.75, d, "n"); j.kotak(-0.45, -1.15, 19.75, L + 0.45, -1.02, 20.4, d, "k")
    t.dinding(0, L, 19.5, 25.2, d)
    for (let i = 0; i < n; i++) {
      const x0 = i * p + 0.22, x1 = (i + 1) * p - 0.22
      j.kotak(x0, -1.05, 20.45, x1, -0.93, 23.6, tirai, "")
      for (let r = 0, z = 20.7; z < 23.45; z += 0.37, r++) for (let x = x0 + 0.24 + (r % 2) * 0.21; x < x1 - 0.15; x += 0.42) t.rinci.dalam(x, -1.056, z, 0.155, 10, cat(0x2f3335, 0.1, B.polos), 0)
    }
    for (let i = 0; i <= n; i++) j.kotak(i * p - 0.22, -1.12, 19.75, i * p + 0.22, 0, 24.95, d, "nk")
    j.kotak(-0.4, -1.1, 23.6, L + 0.4, 0, 24.1, d, "n"); t.dinding(0.2, L - 0.2, 24.1, 24.85, cat(0x4c5256, 0.2, B.polos), [], -0.5)
  })
  // hipped roof with a north-south ridge, painted deep blue; eaves reach 1.4 m beyond the walls
  const w = 1.4, E = 25, P = 27.9, A: V3 = [-153.9, 354.8 - w * 0.9, E], C: V3 = [-141.1, 354.8 - w * 0.9, E], D: V3 = [-135.6, 371.3 + w, E], F: V3 = [-158.9, 371.3 + w, E], p: V3 = [-147.4, 360.6, P], q: V3 = [-147.3, 365.4, P], biru = cat(0x1c2f8a, 0.35, B.spandek, 0.8)
  lereng(t, [A, C, p], biru); lereng(t, [C, D, q, p], biru); lereng(t, [D, F, q], biru); lereng(t, [F, A, p, q], biru)
  j.bidang([F, D, C, A].map(([x, y, z]): V3 => [x, y, z - 0.14]), cat(0xd3d3cd, 0.4))
  for (const [u, v] of [[A, C], [C, D], [D, F], [F, A]] as const) j.balok([u[0], u[1], E - 0.12], [v[0], v[1], E - 0.12], 0.14, 0.34, d, true)
  for (const [u, v] of [[A, p], [C, p], [D, q], [F, q], [p, q]] as const) j.balok([u[0], u[1], u[2] + 0.05], [v[0], v[1], v[2] + 0.05], 0.28, 0.09, cat(0x2a3f9c, 0.3, B.polos), false)
  void a
}

// ------------------------------------------------------------------------------------------------ Labtek XIV
/** Isi satu petak kulit Labtek XIV: polos, limas cekung, limas berlubang kecil, atau jendela tegak di dasar limas terpancung. */
type Petak = "polos" | "limas" | "lubang" | "jendela"
interface Kulit {
  /** Tepi kiri dan kanan muka pada ketinggian z (boleh patah). */
  readonly kiri: (z: number) => number
  readonly kanan: (z: number) => number
  /** Batas-batas baris dari atas ke bawah, dan ketinggian tempat tepinya patah. */
  readonly baris: ReadonlyArray<number>
  readonly patah: ReadonlyArray<number>
  /** Awal lajur pertama, lebar lajur, banyaknya. */
  readonly x0: number
  readonly pw: number
  readonly n: number
  readonly petak: (r: number, k: number) => Petak
}

/**
 * Kulit putih Labtek XIV: petak 1,6…1,9 × 2,05 m yang dilipat ke dalam seperti limas. Di sebagian petak dasar limas itu
 * terpotong menjadi jendela, makin jauh dari sudut makin besar. Bingkai dinding: −y ke luar.
 */
function kulitLimas(t: Tukang, o: Kulit) {
  const j = t.kulit, d = cat(0xdfe3e1, 0.3, B.polos, 0.8), siar = cat(0x9aa09e, 0.3, B.polos), kaca: Kaca = { w: 0x55646a, tirai: 0.25, nyala: 0.4, lantai: 4.1 }
  const rata = (xa: number, xb: number, za: number, zb: number) => { if (xb - xa > 0.004) j.bidang([[xa, 0, za], [xb, 0, za], [xb, 0, zb], [xa, 0, zb]], d) }
  const tepi = (za: number, zb: number, dari: number | null, kiri: boolean) => {
    // the end piece of a row: from the last folded cell to the (possibly slanted or broken) edge of the wall
    const zs = [za, ...o.patah.filter((z) => z > za + 0.01 && z < zb - 0.01), zb].sort((p, q) => p - q)
    for (let i = 0; i + 1 < zs.length; i++) {
      const a = zs[i]! + 1e-4, b = zs[i + 1]! - 1e-4, la = kiri ? o.kiri(a) : dari ?? o.kiri(a), lb = kiri ? o.kiri(b) : dari ?? o.kiri(b), ra = kiri && dari !== null ? dari : o.kanan(a), rb = kiri && dari !== null ? dari : o.kanan(b)
      if (ra - la < 0.004 && rb - lb < 0.004) continue
      j.bidang([[la, 0, zs[i]!], [ra, 0, zs[i]!], [rb, 0, zs[i + 1]!], [lb, 0, zs[i + 1]!]], d)
    }
  }
  for (let r = 0; r + 1 < o.baris.length; r++) {
    const zb = o.baris[r]!, za = o.baris[r + 1]!, A = Math.max(o.kiri(za + 0.01), o.kiri(zb - 0.01)), Z = Math.min(o.kanan(za + 0.01), o.kanan(zb - 0.01)), isi: Array<number> = []
    for (let k = 0; k < o.n; k++) { const x = o.x0 + k * o.pw; if (x > A + 0.05 && x + o.pw < Z - 0.05 && o.petak(r, k) !== "polos") isi.push(k) }
    if (isi.length === 0) { tepi(za, zb, null, false); for (let k = 0; k <= o.n; k++) { const x = o.x0 + k * o.pw; if (x > A && x < Z) t.rinci.kotak(x - 0.012, -0.012, za, x + 0.012, 0, zb, siar, "nka") } t.rinci.kotak(A, -0.012, za - 0.014, Z, 0, za + 0.014, siar, "nbt"); continue }
    const awal = o.x0 + isi[0]! * o.pw, akhir = o.x0 + (isi[isi.length - 1]! + 1) * o.pw
    tepi(za, zb, awal, true); tepi(za, zb, akhir, false)
    for (let k = isi[0]!; k <= isi[isi.length - 1]!; k++) {
      const xa = o.x0 + k * o.pw, xb = xa + o.pw, p = o.petak(r, k)
      if (p === "polos") { rata(xa, xb, za, zb); continue }
      const [ow, oh, e] = p === "jendela" ? [0.36, 0.76, 0.42] : p === "lubang" ? [0.15, 0.17, 0.4] : [0, 0, 0.38], cx = (xa + xb) / 2, cz = (za + zb) / 2 + (p === "lubang" ? 0.12 : 0.04)
      const g = 0.022, a: V3 = [xa + g, 0, za + g], b: V3 = [xb - g, 0, za + g], c: V3 = [xb - g, 0, zb - g], f: V3 = [xa + g, 0, zb - g], P: V3 = [cx - ow, e, cz - oh], Q: V3 = [cx + ow, e, cz - oh], R: V3 = [cx + ow, e, cz + oh], S: V3 = [cx - ow, e, cz + oh]
      if (ow === 0) { j.bidang([a, b, P], d); j.bidang([b, c, P], d); j.bidang([c, f, P], d); j.bidang([f, a, P], d) }
      else { j.bidang([a, b, Q, P], d); j.bidang([b, c, R, Q], d); j.bidang([c, f, S, R], d); j.bidang([f, a, P, S], d); t.lembarKaca(cx - ow, cx + ow, cz - oh, cz + oh, kaca, e + 0.015, za); if (ow > 0.3) t.rinci.kotak(cx - ow, e - 0.03, cz - oh, cx - ow + 0.05, e + 0.01, cz + oh, kusenHitam, "nk") }
      for (const [u0, u1, v0, v1] of [[xa, xa + g, za, zb], [xb - g, xb, za, zb], [xa, xb, za, za + g], [xa, xb, zb - g, zb]] as const) j.bidang([[u0, 0.012, v0], [u1, 0.012, v0], [u1, 0.012, v1], [u0, 0.012, v1]], siar)
    }
  }
}

/**
 * Labtek XIV, Freeport Indonesia Business Research Center (SBM ITB, 2017). Dua blok putih berkulit limas dengan celah di
 * antaranya; sudut barat lautnya dipotong segitiga sehingga teras dan kolom-kolom bundarnya kelihatan.
 */
export function labtek14(t: Tukang, b: Building) {
  t.di(0, 0, 0, -t.alas)
  const j = t.kulit, a = seeded(b.id), d = cat(0xdfe3e1, 0.3, B.polos, 0.8), sisi = cat(0xc3c9c7, 0.35, B.polos, 0.85), cap = cat(0xecece6, 0.5), dak = cat(0x9d9686, 0.9, B.dak), dalamG = cat(0x5a6265, 0.3)
  const T = 40.5, H = 4.1, W0 = 16.35
  const E: Array<Xy> = [[-191.6, 314], [-163.6, 314], [-163.6, 326.8], [-165, 328.3], [-191.6, 328.3]], W: Array<Xy> = [[-227.7, 314.6], [-212.5, 316.3], [-212.3, 329.37], [-228.6, 332.2]]
  const deret = (z0: number, n: number): Array<number> => Array.from({ length: n + 1 }, (_, i) => z0 - i * 2.05)

  // ---- east block: a blank strip at its corner, then rows of tall windows and rows of small square holes
  tiapMuka(t, E, (L, s, i) => {
    if (i === 3) return
    const l = i === 0 ? [0, 1, 2, 3, 4, 5].flatMap((f) => jendela(t, 1, L - 1, 14.3 + f * H, 3.3, 2.5, f ? 1 : 1.9, 2.7 + (f ? 0 : 0.5), kusenHitam, { kolom: 3, d: 0.2 })) : []
    t.dinding(0, L, 14.2, T, d, l); if (i !== 0) for (let z = 39.55; z > 15.4; z -= 2.05) t.rinci.kotak(0, -0.012, z - 0.014, L, 0, z + 0.014, cat(0x9aa09e, 0.3, B.polos), "n"); void s
  })
  const ujungE = (z: number) => z > 30.2 ? 26.7 + 0.82 * (T - z) : 35.2
  t.dalam(-165, 328.3, Math.PI, 0, () => {
    kulitLimas(t, { kiri: () => 0, kanan: ujungE, baris: [T, 39.55, ...deret(37.5, 10)], patah: [30.2], x0: 2.6, pw: 1.87, n: 18, petak: (r, k) => r < 2 ? "polos" : r > 10 ? "limas" : k < 2 ? "limas" : r % 2 === 0 ? "jendela" : "lubang" })
    // the slanted end of the skin is a white plate two metres deep
    for (const [za, zb] of [[18.4, 30.2], [30.2, T]] as const) { const u = ujungE(za + 0.001), v = ujungE(zb); j.bidang([[u, 0, za], [u, 2, za], [v, 2, zb], [v, 0, zb]], sisi) }
    j.bidang([[0, 0.9, 18.4], [35.2, 0.9, 18.4], [35.2, 0, 18.4], [0, 0, 18.4]], sisi)
    t.dinding(0, 26.6, 14.2, 18.4, cat(0x8b9190, 0.5), t.jajar(0.6, 26, 3.6, 3, (x, y) => ({ a: x, b: y, z0: 15.55, z1: 18.1, d: 0.12, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 3 }, lt: 15.5 })), 0.9)
  })

  // ---- west block: north skin with its big triangular cut, west skin with the sign
  const NW: Xy = [-228.6, 332.2], A: Xy = [-203.3, 327.8], LN = Math.hypot(A[0] - NW[0], A[1] - NW[1]), arahN = Math.atan2(NW[1] - A[1], NW[0] - A[0])
  const lipat = (z: number) => z < 23.24 ? 8.2 + ((z - 15.9) / 7.34) * 5.8 : z < 30.38 ? 14 + ((z - 23.24) / 7.14) * 8.3 : LN
  t.dalam(A[0], A[1], arahN, 0, () => {
    const jend = [[], [0, 1, 2, 3, 5, 6, 7, 9, 10], [], [0, 1, 2, 3, 5, 6, 7], [], [0, 1, 2, 3, 5, 6, 7, 9], [], [4, 5, 6, 7]], kecil = [[], [], [0, 1, 2], [], [0, 1, 2, 3, 5, 6, 7, 9, 10], [], [0, 1, 5, 6, 7], []], batas = [12, 12, 11, 11, 10, 9, 8, 7]
    kulitLimas(t, { kiri: (z) => z > 22.4 ? 0 : ((22.4 - z) / 6.5) * 8.2, kanan: lipat, baris: [T, ...deret(39.55, 11)], patah: [22.4, 23.24, 30.38], x0: 1.2, pw: 1.8, n: 13, petak: (r, k) => r === 0 || r > 8 || k > batas[r - 1]! ? "polos" : jend[r - 1]!.includes(k) ? "jendela" : kecil[r - 1]!.includes(k) ? "lubang" : "limas" })
    j.bidang([[0, 1.6, 22.4], [0, 0, 22.4], [0, 0, T], [0, 1.6, T]], sisi); j.bidang([[0, 1.6, 22.4], [8.2, 1.6, 15.9], [8.2, 0, 15.9], [0, 0, 22.4]], sisi)
    // thickness of the cut edge, and the recessed panel ("beak") that hangs over the corner
    j.bidang([[8.2, 0, 15.9], [8.2, 0.6, 15.9], [14, 0.6, 23.24], [14, 0, 23.24]], sisi); j.bidang([[14, 0, 23.24], [14, 0.6, 23.24], [22.3, 0.6, 30.38], [22.3, 0, 30.38]], sisi); j.bidang([[22.3, 0.6, 30.38], [LN, 0.6, 30.38], [LN, 0, 30.38], [22.3, 0, 30.38]], sisi)
    j.bidang([[17.7, 0.38, 26.45], [LN - 0.38, 0.38, 26.45], [LN - 0.38, 0.38, 30.38], [22.3, 0.38, 30.38]], d); j.bidang([[17.7, 0.95, 26.45], [LN - 0.95, 0.95, 26.45], [LN - 0.38, 0.38, 26.45], [17.7, 0.38, 26.45]], sisi)
    for (const x of [19.4, 21.2, 23]) t.rinci.kotak(x - 0.012, 0.365, 26.45, x + 0.012, 0.38, Math.min(30.38, 26.45 + (x - 17.7) * 0.85), cat(0x9aa09e, 0.3, B.polos), "n")
  })
  const SW: Xy = [-227.7, 314.6], LW = Math.hypot(SW[0] - NW[0], SW[1] - NW[1]), mulaiW = [0, 1, 2, 4, 5, 5, 6, 7, 7, 7], potong = (z: number) => z > 30.5 ? 0 : 7.84 + ((30.5 - z) / 9.6) * 4.83
  t.dalam(NW[0], NW[1], Math.atan2(SW[1] - NW[1], SW[0] - NW[0]), 0, () => {
    kulitLimas(t, { kiri: potong, kanan: () => LW, baris: [T, ...deret(39.55, 13)], patah: [30.5], x0: 1.4, pw: 1.62, n: 10, petak: (r, k) => r === 0 || r > 10 || k < mulaiW[r - 1]! ? "polos" : "limas" })
    j.bidang([[potong(13), 0.6, 13], [potong(13), 0, 13], [7.84, 0, 30.5], [7.84, 0.6, 30.5]], sisi); j.bidang([[0, 0.6, 30.5], [7.84, 0.6, 30.5], [7.84, 0, 30.5], [0, 0, 30.5]], sisi)
    j.bidang([[0.38, 0.38, 26.6], [9.7, 0.38, 26.6], [7.84, 0.38, 30.5], [0.38, 0.38, 30.5]], d); j.bidang([[0.95, 0.95, 26.6], [9.7, 0.95, 26.6], [9.7, 0.38, 26.6], [0.38, 0.38, 26.6]], sisi)
    for (const x of [2.1, 3.9, 5.7, 7.5]) t.rinci.kotak(x - 0.012, 0.365, 26.6, x + 0.012, 0.38, 30.5, cat(0x9aa09e, 0.3, B.polos), "n")
    // sign: a black square with blue letters, the name in two lines of black letters
    const hitam = cat(0x1b1c1e, 0.2, B.polos, 0.7), biru = cat(0x2f86c8, 0.2, B.polos, 0.6)
    j.kotak(0.12, -0.1, 30.55, 2.2, 0, 32.25, hitam, "n"); tulis(j, "FM", 1.15, 30.72, 0.78, biru, { rata: "tengah", tebal: 0.12, y: -0.1 })
    tulis(j, "FREEPORT INDONESIA", 2.4, 31.62, 0.5, hitam, { tebal: 0.1, y: -0.02 }); tulis(j, "BUSINESS RESEARCH CENTER", 2.4, 30.95, 0.5, hitam, { tebal: 0.1, y: -0.02 })
  })
  tiapMuka(t, W, (L, s, i) => { if (i === 0 || i === 1) t.dinding(0, L, i === 0 ? 14.2 : 20, T, d, i === 0 ? [1, 2, 3, 4, 5].flatMap((f) => jendela(t, 1, L - 1, W0 + (f - 1) * H, 3.3, 2.5, 1, 2.7, kusenHitam, { kolom: 3, d: 0.2 })) : []); void s })
  // the leg: a leaning triangular plate from the foot of the skin to a point near the corner
  const p1: V3 = [-211.7, 329.35, 15.9], p2: V3 = [-217.1, 330.15, 23.24], p3: V3 = [-226.4, 329.35, 15.9], k1 = 0.95, mundur = ([x, y, z]: V3): V3 => [x, y - k1, z]
  j.bidang([p1, p2, p3], sisi); j.bidang([mundur(p3), mundur(p2), mundur(p1)], sisi); j.bidang([p2, mundur(p2), mundur(p3), p3], d); j.bidang([mundur(p2), p2, p1, mundur(p1)], sisi)

  // ---- behind the cut: floors, round columns, green glass, railings, cafe furniture
  const kolom: ReadonlyArray<Xy> = [[-224.9, 329], [-227.2, 327], [-226.9, 320.8], [-218.6, 328.5]], hijau: Kaca = { w: 0x7fa39a, tirai: 0.12, nyala: 0.7, lantai: 4.1 }, rel = cat(0x6f7678, 0.3, B.polos, 0.6, 0.5)
  for (const [x, y] of kolom) j.silinder(x, y, 14.6, 27, 0.5, 0.5, 26, cap, false)
  j.silinder(-229.2, 322.4, 14.6, 20, 0.33, 0.33, 20, cap, false)
  const teras: Array<Xy> = [[-230.2, 319.7], [-227.9, 319.7], [-227.9, 317], [-214, 317], [-214, 328.7], [-228.5, 328.9], [-228.5, 329.7], [-230.2, 329.7]], ubin = cat(0xb9ad97, 0.45, B.keramik)
  t.pelat(teras, 19.95, 21.05, ubin, cap, sisi); t.pelat([[-228, 317], [-214, 317], [-214, 328.6], [-228, 328.6]], 24.05, 25.1, ubin, cap, sisi)
  t.tembok([[-223.6, 318], [-214.5, 318], [-214.5, 326.6], [-223.6, 326.6]], 21.05, 24.05, dalamG)
  t.sisi([-214.5, 326.7], [-223.7, 326.7], -t.alas); { t.lembarKaca(0, 9.2, 21.1, 24, hijau, 0, 21.05); for (let x = 0; x <= 9.21; x += 2.3) j.kotak(x - 0.04, -0.06, 21.05, x + 0.04, 0, 24.05, aluminium, "ka") }
  t.sisi([-223.7, 326.7], [-223.7, 318], -t.alas); { t.lembarKaca(0, 8.7, 21.1, 24, hijau, 0, 21.05); for (let x = 0; x <= 8.71; x += 2.17) j.kotak(x - 0.04, -0.06, 21.05, x + 0.04, 0, 24.05, aluminium, "ka") }
  t.di(0, 0, 0, -t.alas)
  t.tembok([[-226.4, 318], [-214.5, 318], [-214.5, 327.4], [-226.4, 327.4]], 25.1, 30.6, cat(0x7a8283, 0.4)); t.tembok([[-223, 317.6], [-213, 317.6], [-213, 326], [-223, 326]], 14.4, 19.95, cat(0x3b4043, 0.3))
  const sandar = (p: Xy, q: Xy, z: number) => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(L / 0.95)); for (let i = 0; i <= m; i++) { const x = p[0] + ((q[0] - p[0]) * i) / m, y = p[1] + ((q[1] - p[1]) * i) / m; j.balok([x, y, z], [x, y, z + 1.05], 0.09, 0.035, rel, false) } for (let i = 0; i < 6; i++) t.rinci.balok([p[0], p[1], z + 0.18 + i * 0.165], [q[0], q[1], z + 0.18 + i * 0.165], 0.022, 0.022, rel, false) }
  sandar([-230.1, 329.6], [-230.1, 319.8], 21.05); sandar([-230.1, 319.8], [-228, 319.8], 21.05); sandar([-228.6, 329.6], [-230.1, 329.6], 21.05); sandar([-220.6, 328.6], [-224.3, 328.6], 21.05); sandar([-225.5, 328.6], [-226.8, 328.1], 21.05); sandar([-227.9, 326.4], [-227.9, 321.4], 25.1)
  for (const [x, y] of [[-228.9, 327.9], [-228.8, 325.2], [-228.9, 322.6], [-225.6, 324.4], [-225.5, 321.8], [-226, 326.4]] as const) {
    t.rinci.silinder(x, y, 21.05, 21.78, 0.035, 0.035, 8, rel, false); t.rinci.kotak(x - 0.38, y - 0.38, 21.78, x + 0.38, y + 0.38, 21.82, cat(0x3b3f41, 0.2, B.polos, 0.6), "")
    for (const g of [0, 1, 2, 3]) { const q = g * 1.571 + a() * 0.5, u = x + Math.cos(q) * 0.72, v = y + Math.sin(q) * 0.72, putihK = cat(0xe9ebea, 0.1, B.polos, 0.5); t.rinci.kotak(u - 0.21, v - 0.21, 21.46, u + 0.21, v + 0.21, 21.5, putihK, ""); t.rinci.balok([u + Math.cos(q) * 0.21, v + Math.sin(q) * 0.21, 21.5], [u + Math.cos(q) * 0.27, v + Math.sin(q) * 0.27, 21.93], 0.38, 0.03, putihK); for (const [e, f] of [[-0.17, -0.17], [0.17, -0.17], [0.17, 0.17], [-0.17, 0.17]] as const) t.rinci.silinder(u + e, v + f, 21.05, 21.46, 0.014, 0.014, 5, rel, false) }
  }

  // the ground floor behind the columns, wide steps down to the car park, a ribbed ramp beside them
  const lt0 = W0 + 0.02, trap = cat(0xb9aa8c, 0.55, B.keramik), hidung = cat(0x4a4540, 0.4, B.polos)
  t.pelat([[-228.4, 314.6], [-214, 316.2], [-214, 328.4], [-224.9, 329.2], [-228.4, 325.4]], 14.4, lt0, trap, sisi, null)
  for (let i = 0; i < 7; i++) { const z = lt0 - (i + 1) * 0.15, x = -228.4 - i * 0.36; j.kotak(x - 0.36, 314.8, 14.6, x, 321.2, z, trap, "kt"); t.rinci.kotak(x - 0.36, 314.8, z, x - 0.3, 321.2, z + 0.006, hidung, "k") }
  j.bidang([[-233, 321.3, 15.25], [-228.4, 321.3, lt0], [-228.4, 323.4, lt0], [-233, 323.4, 15.25]].map(([x, y, z]): V3 => [x!, y!, z!]), cat(0xa89a80, 0.6, B.keramik)); for (let i = 0; i < 22; i++) t.rinci.balok([-232.9 + i * 0.205, 321.32, 15.27 + i * 0.0505], [-232.9 + i * 0.205, 323.38, 15.27 + i * 0.0505], 0.05, 0.02, hidung, false)
  for (const y of [314.75, 321.25, 323.45]) { j.bidang([[-233, y, 14.6], [-228.4, y, 14.6], [-228.4, y, lt0 + 0.12], [-233, y, 15.37]].map(([x, v, z]): V3 => [x!, v!, z!]), sisi); j.bidang([[-233, y, 15.37], [-228.4, y, lt0 + 0.12], [-228.4, y, 14.6], [-233, y, 14.6]].map(([x, v, z]): V3 => [x!, v!, z!]), sisi) }

  // ---- the lower core between the blocks, seen through the gap
  const I: Array<Xy> = [[-212.5, 314.8], [-191.6, 314.2], [-191.6, 325.6], [-212.5, 326.2]], zi = 36.7
  tiapMuka(t, I, (L, s) => {
    if (s !== "n") { t.dinding(0, L, 14.2, zi, d, s === "s" ? [1, 2, 3, 4].flatMap((f) => jendela(t, 1, L - 1, 14.3 + f * H, 4.2, 3.2, 0.9, 2.8, kusenHitam, { kolom: 3, d: 0.2 })) : []); return }
    t.dinding(0, L, 14.2, zi, sisi, [[4.6, 32.9, 11.6, 35.2], [6.2, 28.8, 11.4, 31.2], [6.4, 24.7, 11.2, 27.4], [4, 15.6, 12, 18.4]].map(([x0, z0, x1, z1]) => ({ a: x0!, b: x1!, z0: z0!, z1: z1!, d: 0.35, kaca: { ...kacaGelap, w: 0x4a5a50 }, kusen: { cat: kusenHitam, l: 0.08, kolom: 4 } })))
  })
  // glass over the top floor of the gap
  t.sisi([-191.8, 326.2], [-203.2, 326.4], -t.alas); { t.lembarKaca(0, 11.4, 36.95, 39.3, { ...kacaGelap, w: 0x4a5a50 }, 0, 36); for (let x = 0; x < 11.5; x += 1.42) j.kotak(x - 0.03, -0.05, 36.95, x + 0.03, 0, 39.3, kusenHitam, "ka"); j.kotak(-0.2, -0.3, 39.3, 11.6, 0.3, T, d, ""); j.kotak(-0.2, -0.3, 36.4, 11.6, 0.3, 36.95, d, "") }
  t.di(0, 0, 0, -t.alas)

  // ---- link bridge to the old wing, one storey above the road
  { const x0 = -203.6, x1 = -200.3, y0 = 326.4, y1 = 335.4, z0 = 19.9, z1 = 24.6
    tiapMuka(t, kotakRing(x0, y0, x1, y1), (L, s) => { if (s === "n" || s === "s") return; t.dinding(0, L, z0, z1, d, [0, 1, 2].flatMap((i) => [0, 1].map((k) => ({ a: 1.6 + i * 2.6 + k * 1.05, b: 2.5 + i * 2.6 + k * 1.05, z0: 21.9, z1: 22.95, d: 0.08, kaca: kacaGelap, kusen: { cat: kusenHitam, l: 0.05 }, lt: 20.7 })))); for (const z of [21.2, 23.6]) t.rinci.kotak(0, -0.012, z, L, 0, z + 0.025, cat(0x9aa09e, 0.3, B.polos), "n") })
    j.bidang([[x0, y1, z0], [x1, y1, z0], [x1, y0, z0], [x0, y0, z0]], sisi); j.poligon(kotakRing(x0, y0, x1, y1), z1 - 0.5, cat(0xa8a498, 0.6, B.spandek)); atapDatar(t, kotakRing(x0, y0, x1, y1), z1 - 0.5, 0.5, cat(0xa8a498, 0.6, B.spandek), d, 0.18)
    for (const [x, y] of [[-203, 329.2], [-200.9, 329], [-206.5, 328.6], [-209, 328.4]] as const) j.silinder(x, y, 14.6, 21, 0.36, 0.36, 20, cap, false) }

  // ---- roofs: a white cap set back from the skin, solar arrays, plant rooms, blue tanks
  for (const [r, z] of [[E, T], [W, T]] as const) { j.poligon(insetRing(r, 0.9), z - 2.1, dak); t.tembok(insetRing(r, 0.9), z - 2.1, z + 0.85, sisi, true); j.poligon(insetRing(r, 0.45), z + 0.85, cap, false, insetRing(r, 0.9)); t.tembok(insetRing(r, 0.45), z, z + 0.85, cap); j.poligon(r, z, d, false, insetRing(r, 0.45)) }
  atapDatar(t, I, zi, 0.9, cat(0xa59d8c, 0.95, B.dak), d, 0.3)
  const surya = (x0: number, y0: number, x1: number, y1: number, z: number) => {
    const k = cat(0x2a3142, 0.2, B.polos, 0.45, 0.2), g = cat(0x8b8fa0, 0.3, B.polos, 0.7, 0.4)
    j.kisi([[x0, 0], [x1, 0]].map(([x]) => [[y0, z + 0.35], [y1, z + 0.75]].map(([y, q]): V3 => [x!, y!, q!])).reverse(), k)
    for (let y = y0; y <= y1 + 0.01; y += (y1 - y0) / 6) j.balok([x0, y, z + 0.36 + (0.4 * (y - y0)) / (y1 - y0)], [x1, y, z + 0.36 + (0.4 * (y - y0)) / (y1 - y0)], 0.09, 0.02, g, false)
    for (let x = x0; x <= x1 + 0.01; x += 1.13) t.rinci.balok([x, y0, z + 0.36], [x, y1, z + 0.76], 0.035, 0.02, g, false)
    for (let x = x0 + 0.5; x < x1; x += 3.4) for (const [y, h] of [[y0 + 0.3, 0.33], [y1 - 0.3, 0.72]] as const) t.rinci.kotak(x - 0.03, y - 0.03, z, x + 0.03, y + 0.03, z + h, g, "ak")
  }
  surya(-189.4, 315.2, -167.6, 325.4, T - 1.6); surya(-226, 317.8, -216.8, 327.8, T - 1.6)
  j.kotak(-207.5, 315, zi, -200.6, 320.4, zi + 3.1, d); t.pelat(kotakRing(-207.8, 314.7, -200.3, 320.7), zi + 3.1, zi + 3.3, dakBeton, d, d); j.kotak(-199.2, 315, zi, -193.4, 318.6, zi + 2.5, cat(0xc9c5b8, 0.8)); j.kotak(-206, 322, zi, -203.6, 324.6, zi + 2.2, cat(0xe9e9e4, 0.4, B.polos))
  for (const [x, y] of [[-214.6, 319.6], [-214.2, 322.2], [-214.6, 324.8]] as const) { const c = cat(0x2f7fc0, 0.3, B.polos, 0.6); j.silinder(x, y, T - 2.1, T - 0.3, 0.95, 0.95, 18, c, false); j.silinder(x, y, T - 0.3, T + 0.05, 0.95, 0.25, 18, c) }
  isiAtap(t, -209, 316, -193, 324.5, zi, a, { toren: 0, ac: 9, antena: 1 })
  // cream terrace roof at its south-east foot
  j.kotak(-163.4, 305.2, 14, -150.6, 313, 18.6, cat(0xd9cdb8, 0.6)); j.poligon(kotakRing(-163.4, 305.2, -150.6, 313), 18.62, cat(0xdccdb2, 0.5, B.dak)); atapDatar(t, kotakRing(-163.4, 305.2, -150.6, 313), 18.62, 0.4, cat(0xdccdb2, 0.5, B.dak), cat(0xe4e0d4, 0.5))
}

// ------------------------------------------------------------------------------------------------ Sekolah Pascasarjana
/** Gedung dua setengah lantai beratap pelana landai warna krem, terselip di antara SBM dan Teknik Industri. */
export function pascasarjana(t: Tukang, b: Building) {
  t.di(0, 0, 0, -t.alas)
  const a = seeded(b.id), d = cat(0xd9d2c0, 0.6), x0 = -160.6, x1 = -134.6, y0 = 316.9, y1 = 330.6, E = 21.9, P = 23.3, atap = cat(0xb3ab98, 0.5, B.spandek, 0.9, 0.05), j = t.kulit
  tiapMuka(t, kotakRing(x0, y0, x1, y1), (L) => { t.dinding(0, L, 14.2, E, d, [15.4, 18.6].flatMap((z) => jendela(t, 0.7, L - 0.7, z, 3.2, 2.3, 0.95, 2.75, kusenPutih, { kolom: 3, ambang: d }))); j.kotak(0, -0.35, 18.4, L, 0, 18.6, d, "n"); for (let i = 0; i < 4; i++) t.ac(1 + a() * (L - 2), 18.65, -0.02); t.talang(0.4, 14.6, E) })
  const w = 0.7, my = (y0 + y1) / 2
  for (const k of [-1, 1]) lereng(t, k < 0 ? [[x0 - w, y0 - w, E], [x1 + w, y0 - w, E], [x1 + w, my, P], [x0 - w, my, P]] : [[x1 + w, y1 + w, E], [x0 - w, y1 + w, E], [x0 - w, my, P], [x1 + w, my, P]], atap)
  j.bidang([[x0 - w, y1 + w, E - 0.12], [x1 + w, y1 + w, E - 0.12], [x1 + w, y0 - w, E - 0.12], [x0 - w, y0 - w, E - 0.12]], cat(0xcfc9ba, 0.4))
  for (const k of [0, 1]) { const x = k ? x1 + w : x0 - w, f: Array<V3> = [[x, y0 - w, E - 0.1], [x, y1 + w, E - 0.1], [x, my, P]]; j.bidang(k ? f : f.reverse(), d) }
  for (const y of [y0 - w, y1 + w]) j.balok([x0 - w, y, E - 0.05], [x1 + w, y, E - 0.05], 0.16, 0.2, cat(0xe4e2d9, 0.5), true)
  j.balok([x0 - w, my, P + 0.04], [x1 + w, my, P + 0.04], 0.36, 0.08, atap)
  j.kotak(-133.8, 312.6, 14.2, -128.8, 326.8, 17.9, cat(0xcabda4, 0.7)); j.poligon(kotakRing(-133.8, 312.6, -128.8, 326.8), 17.92, cat(0xb9a987, 0.9, B.seng))
}
