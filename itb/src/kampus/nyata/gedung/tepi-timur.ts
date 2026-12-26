/**
 * Gedung-gedung di tepi timur kampus. Bentuknya dibaca dari ortofoto drone dan foto udara miring di peta resmi ITB
 * (2016), foto peresmian Labtek XVII (2024), dan citra satelit terbaru: Labtek XVII, Laboratorium Doping, Basic Science
 * Center B dengan serambi lengkungnya, serta kompleks FTTM dengan menara Gedung Riset dan Museum Energi dan Mineral.
 */
import type { Building } from "../../campus.ts"
import { insetRing, seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import type { V3 } from "../jaring.ts"
import { lebarTulisan, tulis } from "../huruf.ts"
import { lereng, teritis } from "./gunungan.ts"
import { B, kayuTua, type Cat, type Kaca, type Lubang, type Tukang } from "./tukang.ts"
import {
  aluminium, antena, atapDatar, atapLimas, atapPelana, atapPelat, bingkai, dakBeton, isiAtap, jendela, kacaGelap, kisiDatar, kotakRing, kusenHitam, tiapMuka
} from "./unsur.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const hitamHuruf = cat(0x33373a, 0, B.polos), hurufLogam = cat(0x6f7376, 0.1, B.polos, 0.55, 0.6), besiHitam = cat(0x26292c, 0.1, B.polos)

/** Sisi kiri (−x), kanan (+x), bawah dan atas sebuah kotak jendela yang menonjol ke y dari dinding di y = 0. */
function pipi(t: Tukang, x0: number, x1: number, z0: number, z1: number, y: number, c: Cat) {
  const j = t.kulit
  j.bidang([[x0, 0, z0], [x0, y, z0], [x0, y, z1], [x0, 0, z1]], c); j.bidang([[x1, y, z0], [x1, 0, z0], [x1, 0, z1], [x1, y, z1]], c)
  j.bidang([[x0, 0, z0], [x1, 0, z0], [x1, y, z0], [x0, y, z0]], c); j.bidang([[x0, y, z1], [x1, y, z1], [x1, 0, z1], [x0, 0, z1]], c)
}
/** Sisi tegak sebuah ceruk dari y = 0 ke dalam sejauh d. */
function ceruk(t: Tukang, x0: number, x1: number, z0: number, z1: number, d: number, c: Cat) {
  t.kulit.bidang([[x0, 0, z0], [x0, d, z0], [x0, d, z1], [x0, 0, z1]], c); t.kulit.bidang([[x1, d, z0], [x1, 0, z0], [x1, 0, z1], [x1, d, z1]], c); t.kulit.bidang([[x0, d, z1], [x1, d, z1], [x1, 0, z1], [x0, 0, z1]], c)
}

/** Labtek XVII "Dato' Dr. Low Tuck Kwong" (2024): putih berlantai empat di atas kolong, kolom bulat di sudutnya, kotak jendela menonjol di barat, atap pelana cokelat tua dua susun. */
export function labtek17(t: Tukang, b: Building) {
  const { ring, ex, ny } = bingkai(t, b), a = seeded(b.id), d = cat(0xeeeeeb, 0.35), langit = cat(0xe4e3de, 0.25), ubin = cat(0x83868a, 0.4, B.keramik), lis = cat(0x5d483f, 0.3, B.polos), cokelat = cat(0x5a4036, 0.2, B.polos, 0.8), atap = cat(0x40372f, 0.45, B.genteng, 1.05)
  const z0 = 1.25, H = 3.65, n = 4, top = z0 + n * H, xs = ex - 3.5, yk = -ny + 19.6, xm = (xs - ex) / 2
  const sempit = (x: number, f: number, l = 0.95): Lubang => ({ a: x, b: x + l, z0: z0 + f * H + 0.45, z1: z0 + f * H + 2.95, d: 0.16, kaca: kacaGelap, kusen: { cat: kusenHitam, l: 0.06, kolom: 1, baris: [0.36] }, lt: z0 + f * H })
  const pita = (x0: number, x1: number) => { for (let f = 1; f <= n; f++) { const z = z0 + f * H; t.kulit.kotak(x0, -0.12, z - 0.66, x1, 0, z - 0.46, d, "n"); if (f < n) t.kulit.kotak(x0, -0.12, z - 0.02, x1, 0, z + 0.16, d, "n") } }
  const kolom = (x: number, y: number, r: number, z1: number) => t.kulit.silinder(x, y, -1.4, z1, r, r, 20, d, false)
  tiapMuka(t, ring, (L, _s, i) => {
    if (i === 0) {
      // the front: a round column at the corner, the bay with the name over a deep porch, then one bay of slim windows
      const l: Array<Lubang> = [{ a: 1.1, b: 8.5, z0: z0 + 1.05, z1: z0 + 2.95, d: 1.9, kaca: { ...kacaGelap, nyala: 0.9 }, kusen: { cat: kusenHitam, kolom: 5, baris: [0.76] }, lt: z0 }, sempit(7.35, 3, 0.9), { a: L - 4.8, b: L - 0.9, z0: -1, z1: 0.7, d: 0.9, kaca: { ...kacaGelap, nyala: 0 }, lt: -1.2 }]
      for (let f = 0; f < n; f++) l.push(sempit(10.35, f, 1.15))
      t.dinding(0, L, -1.4, top + 0.75, d, l); pita(0.5, L); t.kulit.kotak(1.1, -0.1, z0 + 1.0, 8.5, 0.12, z0 + 1.1, d, "")
      kolom(0.12, 0.12, 0.55, top + 0.75); kolom(9.45, 0.1, 0.42, top + 0.75); t.talang(1.02, -1.3, top, 0.02); t.talang(L - 0.6, -1.3, top, 0)
      const nama = "DATO' DR. LOW TUCK KWONG", hn = (0.4 * 6.7) / lebarTulisan(nama, 0.4, { font: "serif" }); tulis(t.kulit, "GEDUNG LABTEK XVII", 4.85, z0 + H + 2.0, hn * 0.72, hurufLogam, { rata: "tengah", font: "serif", tebal: 0.05 }); tulis(t.kulit, nama, 4.85, z0 + H + 1.45, hn, hurufLogam, { rata: "tengah", font: "serif", tebal: 0.06 })
      t.kulit.dalam(4.85, -0.05, z0 + H + 0.82, 0.32, 22, cat(0x27488f, 0.1, B.polos, 0.6)); t.kulit.dalam(4.85, -0.056, z0 + H + 0.82, 0.29, 22, cat(0xd7dbe4, 0.1, B.polos), 0.25); t.kulit.dalam(4.85, -0.058, z0 + H + 0.82, 0.12, 14, cat(0xd7dbe4, 0.1, B.polos))
      t.kulit.kotak(9.9, -0.35, -1.4, L, 0, -0.75, cat(0x9b9a94, 0.6, B.beton), "nk")
    } else if (i === 1) { t.dinding(0, L, -1.4, top + 0.75, d, [0, 1, 2, 3].map((f) => sempit(L / 2 - 0.5, f))); pita(0, L) } else if (i === 2) {
      const l: Array<Lubang> = []; for (let f = 0; f < n; f++) l.push(...jendela(t, 0.6, L - 0.6, z0 + f * H, 2.6, 0.95, 0.45, 2.95, kusenHitam, { kolom: 1, d: 0.16, baris: [0.36], kaca: kacaGelap, lewati: (k) => k % 3 === 2 }))
      t.dinding(0, L, -1.4, top + 0.75, d, l); pita(0, L); kolom(0, 0.1, 0.3, top); kolom(L / 2, 0.1, 0.34, top); t.kulit.kotak(1, -2.3, 2.35, 11.5, 0, 2.52, d, "n"); for (const x of [1.3, 6.2, 11.2]) t.kulit.kotak(x - 0.05, -2.2, -1.4, x + 0.05, -2.1, 2.35, aluminium, "ak")
    } else if (i === 3) { t.dinding(0, L, -1.4, top + 1.35, d, [0, 1, 2, 3].map((f) => sempit(L / 2 - 0.4, f, 0.8))) } else if (i === 4) {
      // the service block: five even rows of slim windows
      const l: Array<Lubang> = []; for (let f = -1; f < n; f++) l.push(...jendela(t, 0.7, L - 0.7, z0 + f * H, 2.32, 0.92, f < 0 ? 1.6 : 0.55, 2.75, kusenHitam, { kolom: 1, d: 0.16, baris: [0.4], kaca: kacaGelap, lewati: (k) => f < 0 && k % 3 === 1 }))
      t.dinding(0, L, -1.9, top + 1.35, d, l); for (let f = 0; f <= n; f++) t.kulit.kotak(0, -0.08, z0 + f * H - 0.3, L, 0, z0 + f * H - 0.12, d, "n"); for (let k = 0; k < 7; k++) t.ac(2 + a() * (L - 4), z0 + Math.floor(a() * n) * H - 0.05); t.talang(6.9, -1.2, top + 1, 0); t.talang(20.8, -1.2, top + 1, 0)
    } else if (i === 5) {
      const l: Array<Lubang> = []; for (let f = 0; f < n; f++) l.push(...jendela(t, 0.8, L - 0.8, z0 + f * H, 3.2, 0.95, 0.45, 2.95, kusenHitam, { kolom: 1, d: 0.16, baris: [0.36], kaca: kacaGelap })); t.dinding(0, L, -1.4, top + 0.75, d, l); pita(0, L)
    } else {
      // west: the ground floor steps back behind round columns, boxes of windows jut out on the third floor
      const kotak = [[L - 15.6, L - 0.9], [L - 33.4, L - 19.2], [1.2, L - 37]] as const, sela = [[L - 19.2, L - 15.6], [L - 37, L - 33.4]] as const
      t.dinding(0, L, z0, z0 + H, d, jendela(t, 1, L - 1.4, z0, 3.05, 1.05, 0.08, 2.75, kusenHitam, { kolom: 1, d: 0.12, baris: [0.8], kaca: { ...kacaGelap, nyala: 0.8 }, lewati: (k) => k % 4 === 3 }), 2.2)
      t.kulit.bidang([[0, 2.2, z0 + H - 0.5], [L, 2.2, z0 + H - 0.5], [L, 0, z0 + H - 0.5], [0, 0, z0 + H - 0.5]], langit); t.kulit.kotak(0, -1.95, -1.6, L - 3.75, 2.2, z0, ubin, "k"); t.kulit.kotak(L - 3.75, -0.2, -1.6, L, 2.2, z0, ubin, "k")
      const l: Array<Lubang> = []; for (const f of [1, 3]) l.push(...jendela(t, 0.8, L - 0.8, z0 + f * H, 2.45, 0.95, 0.45, 2.95, kusenHitam, { kolom: 1, d: 0.16, baris: [0.36], kaca: kacaGelap, lewati: (k) => k % 3 === 0 || sela.some(([p, q]) => { const c = 0.8 + (k + 0.5) * ((L - 1.6) / Math.floor((L - 1.6 + 0.01) / 2.45)); return c > p - 0.6 && c < q + 0.6 }) }))
      t.dinding(0, L, z0 + H - 0.5, top + 0.75, d, l)
      for (const [x0, x1] of kotak) {
        const za = z0 + 2 * H - 0.62, zb = z0 + 3 * H - 0.4, y = -1.15
        t.dinding(x0, x1, za, zb, d, jendela(t, x0 + 0.4, x1 - 0.4, z0 + 2 * H, 2.2, 0.98, 0.3, 2.75, kusenHitam, { kolom: 2, d: 0.14, baris: [0.3], kaca: kacaGelap }), y); pipi(t, x0, x1, za, zb, y, d); t.kulit.kotak(x0, y - 0.1, zb - 0.18, x1, y, zb, d, "n")
      }
      for (const [p, q] of sela) { t.kulit.kotak(p + 0.3, -0.03, z0 + H, q - 0.3, 0, top - 0.5, cat(0x5d6365, 0.3, B.polos), "nk"); kisiDatar(t, p + 0.3, q - 0.3, z0 + H, top - 0.5, 0.26, 0.16, cat(0x9da3a4, 0.35, B.polos, 0.8, 0.2), -0.02) }
      for (let k = 0, m = 9; k < m; k++) t.kulit.silinder(0.6 + (k * (L - 6)) / (m - 1), 0.32, z0, z0 + H - 0.5, 0.36, 0.36, 18, d, false); t.kulit.kotak(0, -0.12, z0 + H - 0.5, L, 0, z0 + H - 0.28, d, "n")
      // steps down to the road at the corner, brown handrails along the ramp
      for (let k = 0; k < 8; k++) t.kulit.kotak(L - 3.75 + k * 0.33, -1.95, -1.6, L - 3.75 + (k + 1) * 0.33, -0.2, z0 - (k + 1) * 0.17, ubin, "k"); for (const y of [-1.9, -0.28]) t.terali([L - 3.75, y, z0], [L - 1.1, y, z0 - 1.36], 0.95, cokelat, 4, 0.9, 0.03, false); t.terali([0.2, -1.9, z0], [L - 3.75, -1.9, z0], 1, cokelat, 5, 1.7, 0.03, false)
    }
  })
  // the skirt of eaves, a white band, then two gables laid over one another so that the corners of the roof step in
  const inti = kotakRing(-ex, -ny, xs, ny), lebar = (xs + ex) / 2 - 0.5 + 2.3, bub = top + 6.3, s = (bub - top - 1.85) / lebar, m2 = 2.7
  teritis(t, inti, 1.55, top + 0.8, top + 0.08, atap, lis, { bawah: langit }); t.tembok(insetRing(inti, 0.5), top + 0.4, top + 2.7, langit)
  atapLimas(t, -ex + 0.5, -ny + 0.5 + m2, xs - 0.5, ny - 0.5 - m2, top + 1.85, bub, 2.3, atap, lis, langit, 0.66); atapLimas(t, -ex + 0.5 + m2, -ny + 0.5, xs - 0.5 - m2, ny - 0.5, top + 1.85 + m2 * s, bub, 2.3, atap, lis, langit, 0.66)
  t.kulit.kotak(xm - 0.15, -ny + 5, bub - 0.1, xm + 0.75, ny - 5, bub + 0.38, atap, "k")
  // a raised strip on the west slope and two small vents near the front
  const zl = (x: number) => bub - Math.abs(x - xm) * s, p0 = xm - 7, p1 = xm - 2.9, q0 = -9, q1 = 5.2, up = 0.5
  lereng(t, [[p0, q0, zl(p0) + up], [p1, q0, zl(p1) + up], [p1, q1, zl(p1) + up], [p0, q1, zl(p0) + up]], atap); t.kulit.bidang([[p0, q1, zl(p0)], [p0, q0, zl(p0)], [p0, q0, zl(p0) + up], [p0, q1, zl(p0) + up]], besiHitam)
  for (const [y, k] of [[q0, 1], [q1, -1]] as const) { const p: Array<V3> = [[p0, y, zl(p0)], [p1, y, zl(p1)], [p1, y, zl(p1) + up], [p0, y, zl(p0) + up]]; t.kulit.bidang(k > 0 ? p : p.reverse(), atap) }
  for (const y of [-ny + 6.5, -ny + 11.5]) { const u: V3 = [xm, y, bub + 1.15], v: V3 = [xm, y + 3.4, bub + 0.2]; for (const k of [-1, 1]) lereng(t, [u, v, [xm + k * 1.7, y, bub - 1.7 * s + 0.05]], atap); t.kulit.bidang([[xm - 1.7, y, bub - 1.7 * s], [xm + 1.7, y, bub - 1.7 * s], u], besiHitam) }
  // the service terrace: blue chillers and a pergola of white beams
  const zt = top + 0.35, teras = kotakRing(xs, yk, ex, ny); t.kulit.poligon(teras, zt, dakBeton); t.tembok(insetRing(teras, 0.18), zt, top + 1.35, d, true); t.kulit.poligon(teras, top + 1.35, d, false, insetRing(teras, 0.18))
  for (const y of [yk + 0.7, yk + 3.6]) { t.kulit.kotak(xs + 0.45, y, zt + 0.35, ex - 0.45, y + 2.5, zt + 2.2, cat(0x2e8fb4, 0.25, B.polos, 0.6)); for (const x of [xs + 1.1, ex - 1.1]) t.kulit.cakram(x, y + 1.25, zt + 2.215, 0.5, 16, cat(0x23282b, 0.1, B.polos)) }
  for (let y = yk + 8; y < ny - 0.3; y += 1.5) t.kulit.kotak(xs, y - 0.11, top + 1.35, ex, y + 0.11, top + 1.72, d, ""); for (const x of [xs + 0.6, ex - 0.6]) t.kulit.kotak(x - 0.1, yk + 7.6, top + 1.7, x + 0.1, ny, top + 1.95, d, "")
}

/** Laboratorium Doping: kotak putih di bawah selembar atap lebar; muka selatannya berkisi datar kelabu, kaca toska di lantai puncak yang mundur. */
export function labDoping(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), d = cat(0xeaebe8, 0.45), toska: Kaca = { w: 0x2f8389, tirai: 0.12, nyala: 0.4, lantai: 3.5 }, abu = cat(0x8c9393, 0.35, B.polos, 0.8, 0.2), H = 3.5, n = 4, top = n * H, xm = ex - 6, atas = top + H + 0.15, badan = kotakRing(-ex, -ny, xm, ny)
  tiapMuka(t, badan, (L, s) => {
    if (s === "s") {
      const x0 = 6.2, x1 = L - 7.2, w = (x1 - x0) / 4
      t.dinding(0, x0, -0.6, top + 0.95, d); t.dinding(x1, L, -0.6, top + 0.95, d); t.dinding(x0, x1, top + 0.1, top + 0.95, d); ceruk(t, x0, x1, -0.6, top + 0.1, 0.75, d)
      for (let f = 0; f < n; f++) {
        const z = f * H; t.dinding(x0, x1, f === 0 ? -0.6 : z, z + H, d, t.jajar(x0, x1, w, w - 0.3, (p, q) => ({ a: p, b: q, z0: z + 1.1, z1: z + 2.95, d: 0.2, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 5, baris: [0.58] }, lt: z })), 0.75)
        if (f > 0) kisiDatar(t, x0, x1, z - 0.4, z + 1, 0.2, 0.3, abu, 0.42)
      }
      for (let k = 1; k < 4; k++) t.kulit.kotak(x0 + k * w - 0.13, 0.12, -0.6, x0 + k * w + 0.13, 0.75, top + 0.1, d, "nka"); t.kulit.kotak(x0 - 0.5, -0.95, top + 0.02, x1 + 0.5, 0.1, top + 0.2, d, "")
    } else if (s === "t") t.dinding(0, L, -0.6, top + 0.95, d, [{ a: 3.4, b: 6.6, z0: 3 * H + 0.9, z1: 3 * H + 2.8, d: 0.25, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 3 }, lt: 3 * H }])
    else {
      const l: Array<Lubang> = []; for (let f = 0; f < n; f++) l.push(...jendela(t, 0.6, L - 0.6, f * H, 3.5, 2.7, 0.95, 2.8, kusenHitam, { kolom: 3, d: 0.2, baris: [0.62], lewati: (k) => s === "n" && f === 0 && k > 6 }))
      t.dinding(0, L, -0.6, top + 0.95, d, l); for (let f = 1; f <= n; f++) t.kulit.kotak(0, -0.5, f * H - 0.35, L, 0, f * H - 0.2, d, "n"); for (let k = 0; k < L / 5; k++) t.ac(1 + a() * (L - 2), Math.floor(1 + a() * (n - 1)) * H + 0.02)
    }
  })
  // the storey under the roof stands back behind the parapet
  const dalam = insetRing(badan, 0.2); t.kulit.poligon(dalam, top + 0.05, dakBeton); t.tembok(dalam, top + 0.05, top + 0.95, d, true); t.kulit.poligon(badan, top + 0.95, d, false, dalam)
  tiapMuka(t, kotakRing(-ex + 1.7, -ny + 1.7, xm - 0.4, ny - 1.5), (L, s) => {
    const k = (p: number, q: number, m: number): Lubang => ({ a: p, b: q, z0: top + 0.35, z1: top + 2.9, d: 0.12, kaca: toska, kusen: { cat: aluminium, kolom: m, baris: [0.3] }, lt: top })
    t.dinding(0, L, top, atas + 0.2, d, s === "s" ? [k(2.4, 10, 4), k(L - 4.6, L - 0.12, 3)] : s === "t" ? [k(0.12, 3.4, 2), { ...k(8.4, 11, 2), kaca: kacaGelap }] : jendela(t, 0.8, L - 0.8, top, 4.2, 2.6, 0.9, 2.8, aluminium, { kolom: 2 }))
  })
  const genting = cat(0x9d9b91, 0.6, B.spandek, 1), bibir = cat(0xdcdbd5, 0.45); atapPelat(t, -ex - 0.3, -ny - 1.4, xm + 1.3, ny + 1.4, atas + 0.2, atas + 0.42, 0.2, bibir, genting)
  // the lower annex on the east with its terrace, the stair bay on the west, the canopy on the north, a mast
  const z3 = 3 * H; tiapMuka(t, kotakRing(xm, -ny + 0.7, ex, ny + 0.4), (L, s) => {
    if (s === "b") return
    if (s === "s") { t.dinding(0, L, -0.6, z3 + 1, d, [0, 1, 2].map((f): Lubang => ({ a: 0.7, b: L - 0.5, z0: f * H + 0.5, z1: f * H + 3, d: 0.5, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 4, baris: [0.5] }, lt: f * H }))); kisiDatar(t, 0.7, L - 0.5, 0.6, z3 - 0.3, 0.32, 0.2, abu, 0.3) } else t.dinding(0, L, -0.6, z3 + 1, d, s === "t" ? [0, 1, 2].flatMap((f) => jendela(t, 1, L - 1, f * H, 4, 1.6, 1, 2.7, kusenHitam, { kolom: 2, lewati: (k) => k % 2 === 1 })) : [])
  })
  const teras = kotakRing(xm, -ny + 0.7, ex, ny + 0.4); atapDatar(t, teras, z3 + 0.1, 0.9, dakBeton, d); antena(t, ex - 1.6, ny - 1.4, z3 + 0.1, 11); antena(t, ex - 3.4, ny - 0.9, z3 + 0.1, 8.5); isiAtap(t, xm + 0.6, -ny + 2, ex - 0.6, ny - 3, z3 + 0.1, a, { toren: 0, ac: 4, pipa: false })
  tiapMuka(t, kotakRing(-ex - 2.8, -0.6, -ex, 7.4), (L, s) => { if (s !== "t") t.dinding(0, L, -0.6, top - 0.6, d, s === "b" ? [0, 1, 2, 3].map((f): Lubang => ({ a: L / 2 - 0.5, b: L / 2 + 0.5, z0: f * H + 0.9, z1: f * H + 2.6, d: 0.2, kaca: kacaGelap, kusen: { cat: kusenHitam }, lt: f * H })) : []) }); t.kulit.poligon(kotakRing(-ex - 2.8, -0.6, -ex, 7.4), top - 0.6, dakBeton)
  atapPelat(t, xm - 1.8, ny - 0.2, xm + 4.4, ny + 7.6, 3.05, 3.05, 0.16, d); for (const x of [xm - 1.4, xm + 4]) for (const y of [ny + 3.6, ny + 7.2]) t.kulit.kotak(x - 0.09, y - 0.09, -0.6, x + 0.09, y + 0.09, 3.05, d, "ak")
}

/** Muka putih polos dengan serambi-serambi yang membusung di tengahnya: tembok lengkung di bawah, pelengkung pipih di atas. */
function mukaBusung(t: Tukang, L: number, top: number, H: number, lantai: ReadonlyArray<number>, d: Cat, a: () => number, tulisan: number | null) {
  const c = L / 2, w = 5.4, r = w / 2, m = 12, f0 = lantai[0]!, f1 = lantai.at(-1)!, p = (i: number, e: number): [number, number] => { const g = Math.PI + (i / m) * Math.PI; return [c + Math.cos(g) * r, Math.sin(g) * e] }
  t.dinding(0, c - r, 0, top + 1, d); t.dinding(c + r, L, 0, top + 1, d); t.dinding(c - r, c + r, (f1 + 1) * H - 0.32, top + 1, d); t.dinding(c - r, c + r, 0, f0 * H - 0.34, d)
  for (let z = H; z <= top; z += H) for (const [x0, x1] of [[0, c - r], [c + r, L]] as const) { t.rinci.kotak(x0, -0.015, z, x1, 0, z + 0.045, cat(0xb7b5ae, 0.7), "n"); t.rinci.kotak(x0, -0.015, z - 0.4, x1, 0, z - 0.36, cat(0xb7b5ae, 0.7), "n") }
  for (const f of lantai) {
    const z = f * H, luar = Array.from({ length: m + 1 }, (_, i): Xy => p(i, 1.5))
    t.kulit.kisi([z - 0.35, z + 1.05].map((q) => luar.map(([x, y]): V3 => [x, y, q])), d); t.kulit.poligon(luar, z - 0.35, d, true); t.kulit.poligon(luar, z + 0.05, d); t.kulit.kisi([z, z + 1.05].map((q) => Array.from({ length: m + 1 }, (_, i): V3 => [p(i, 1.36)[0] * 0.97 + c * 0.03, p(i, 1.36)[1], q])), d, true)
    for (let i = 0; i < m; i++) { const x0 = c - r + (i / m) * w, x1 = x0 + w / m, h = (x: number) => z + H - 0.95 + 0.6 * (1 - ((x - c) / r) ** 2); t.kulit.bidang([[x0, 0, h(x0)], [x1, 0, h(x1)], [x1, 0, z + H - 0.3], [x0, 0, z + H - 0.3]], d); t.kulit.bidang([[x0, 1.8, h(x0)], [x1, 1.8, h(x1)], [x1, 0, h(x1)], [x0, 0, h(x0)]], d) }
    t.dinding(c - r, c + r, z, z + H, cat(0xcfcdc5, 0.5), [{ a: c - 1.8, b: c + 1.8, z0: z + 0.05, z1: z + 2.5, d: 0.1, kaca: kacaGelap, kusen: { cat: besiHitam, kolom: 4, baris: [0.75] }, lt: z }], 1.8); ceruk(t, c - r, c + r, z, z + H, 1.8, d)
    for (let i = 0; i < 5; i++) t.juntai(a, c - 2 + i, -1, z + 1, 0.4, 0.5, 0.4, 18, [0x4c6b2f, 0x6d8a3f], f === f1 ? 0.02 : 0.15)
    if (f === tulisan) for (let i = 0; i < 15; i++) { const g = Math.PI * (1.5 + (i - 7) * 0.058), h = "TEKNIK GEOFISIKA"[i + (i > 5 ? 1 : 0)] ?? " "; t.dalam(c + Math.cos(g) * r * 1.01, Math.sin(g) * 1.53, Math.atan2(-Math.cos(g) * 1.5, -Math.sin(g) * r) * -1, 0, () => tulis(t.kulit, h, 0, z + 0.25, 0.3, hitamHuruf, { font: "serif", rata: "tengah", tebal: 0.03 })) }
  }
}

/** Basic Science Center B, yang juga pintu depan FTTM: enam lantai putih, serambi busung "Teknik Geofisika" di barat dan timur, rangka putih di muka jendela utara dan selatan, atap logam putih di tengah. */
export function bscB(t: Tukang, b: Building) {
  const { ring, ex, ny } = bingkai(t, b), a = seeded(b.id), H = 3.8, n = 6, top = n * H, d = cat(0xe8e7e2, 0.7), xm = ex - 7
  tiapMuka(t, kotakRing(-ex, -ny, xm, ny), (L, s) => {
    if (s === "b" || s === "t") {
      mukaBusung(t, L, top, H, s === "b" ? [1, 2, 3] : [2, 3, 4], d, a, s === "b" ? 2 : null)
      if (s === "t") { for (const x of [L / 2 - 6.4, L / 2 - 4.6, L / 2 - 1, L / 2 + 0.8]) { t.kulit.kotak(x - 0.5, -0.03, 5 * H + 1.3, x + 0.5, 0, 5 * H + 2.4, besiHitam, "n"); t.lembarKaca(x - 0.42, x + 0.42, 5 * H + 1.38, 5 * H + 2.32, kacaGelap, -0.035, 5 * H) } return }
      // the porch: a deep canopy over glass doors, steps, a ramp with black rails, the faculty's name on the wall
      const c = L / 2, u = Math.min(c - 0.2, 11.6); t.kulit.kotak(c - u, -4.6, H - 0.25, c + u, 0, H + 0.55, d, "n"); for (const x of [c - u + 0.6, c - 4.4, c + 4.4, c + u - 0.6]) t.kulit.kotak(x - 0.3, -3.4, -0.4, x + 0.3, -2.8, H - 0.25, d, "ak")
      t.kulit.kotak(c - 5, -0.05, 0, c + 5, 0, 2.95, cat(0xc9c5ba, 0.5), "nk"); for (const x of [c - 2.4, c + 1.6]) { t.lembarKaca(x - 1.3, x + 1.3, 0.05, 2.75, { ...kacaGelap, nyala: 0.9 }, -0.06, 0); t.kusen(x - 1.3, x + 1.3, 0.02, 2.8, { cat: besiHitam, kolom: 4, baris: [0.74] }, -0.06) }
      t.kulit.kotak(c - u, -4.4, -1.6, c + u, 0, 0, cat(0x9f9a8e, 0.5, B.beton), "k"); for (let i = 0; i < 9; i++) t.kulit.kotak(c - 1.5, -4.4 - (i + 1) * 0.32, -1.6, c + 5.5, -4.4 - i * 0.32, -0.17 * (i + 1), cat(0x7b6d62, 0.5, B.beton), "k")
      for (const x of [c - 1.5, c + 5.5]) t.terali([x, -4.4, 0], [x, -7.3, -1.55], 0.95, besiHitam, 4, 1.1, 0.028, false); t.terali([c - u, -4.3, 0], [c - 1.5, -4.3, 0], 1, besiHitam, 4, 1.8, 0.028, false); t.terali([c + 5.5, -4.3, 0], [c + u, -4.3, 0], 1, besiHitam, 4, 1.8, 0.028, false)
      for (const [k, h] of ["FAKULTAS", "TEKNIK PERTAMBANGAN", "DAN PERMINYAKAN"].entries()) tulis(t.kulit, h, c - u + 0.5, 2.6 - k * 0.4, 0.24, hitamHuruf, { y: -0.01, font: "serif" })
    } else {
      const m = Math.round(L / 3.8), p = L / m, l: Array<Lubang> = []
      for (let f = 0; f < n; f++) l.push(...jendela(t, 0.2, L - 0.2, f * H, p, 3, 0.95, 2.95, kusenHitam, { kolom: 3, d: 0.25, baris: [0.62] })); t.dinding(0, L, -0.6, top + 1, d, l)
      for (let f = 1; f <= n; f++) t.kulit.kotak(0, -0.95, f * H - 0.42, L, 0, f * H - 0.2, d, "n"); for (let i = 0; i <= m; i++) t.kulit.kotak(i * p - 0.1, -0.95, H - 0.42, i * p + 0.1, 0, top - 0.2, d, "nk"); for (let i = 0; i < 12; i++) t.ac(1 + a() * (L - 2), Math.floor(1 + a() * (n - 1)) * H + 0.02)
    }
  })
  atapDatar(t, kotakRing(-ex, -ny, xm, ny), top, 1, cat(0x6b6a63, 0.75, B.dak), d); const logam = cat(0xe7e8e5, 0.4, B.spandek, 0.8); atapPelana(t, -ex + 5.4, -ny - 0.1, xm - 5.2, ny + 0.1, top + 1.05, top + 2.3, 0.45, "x", logam, d, d)
  for (const x of [-ex + 2.7, xm - 2.6]) { t.kulit.kotak(x - 0.85, -1.4, top, x + 0.85, 0.4, top + 0.55, cat(0xa9cbd6, 0.3, B.polos, 0.4)); isiAtap(t, x - 1.8, 2, x + 1.8, ny - 1.2, top, a, { toren: 1, ac: 2, pipa: false }) }
  // the low wing on the east: a flat roof full of ducts
  const sayap = [ring[3]!, ring[4]!, ring[5]!, ring[6]!]; t.tembok(sayap, -0.6, 4.2, d); atapDatar(t, sayap, 4.2, 0.5, cat(0x8b8a83, 0.75, B.dak), d); t.dalam(ex - 3.4, sayap[0]![1] + 5.5, 0, 0, () => { for (const y of [-3, 0, 3]) t.kulit.kotak(-2.4, y - 0.35, 4.4, 2.2, y + 0.35, 5.1, cat(0x9aa0a2, 0.5, B.polos, 0.7, 0.5)) })
}

/** Gedung Pertambangan: sayap rendah dua lantai beratap logam jingga yang landai. */
export function pertambangan(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), H = 4.2, n = 2, top = n * H, d = cat(0xe5e0d3, 0.55)
  tiapMuka(t, kotakRing(-ex + 0.8, -ny + 0.8, ex - 0.8, ny - 0.8), (L, s) => {
    const l: Array<Lubang> = []; for (let f = 0; f < n; f++) l.push(...jendela(t, 0.4, L - 0.4, f * H, 3.6, 2.7, 0.95, 2.95, kusenHitam, { kolom: 4, d: 0.18, baris: [0.62], lewati: (i) => f === 0 && i % 4 === 1 })); l.push(...t.jajar(0.4, L - 0.4, 3.6, 1.6, (p, q, i) => i % 4 === 1 ? { a: p, b: q, z0: 0, z1: 2.4, d: 0.15, pintu: kayuTua, kusen: { cat: kusenHitam, kolom: 2, baris: [0.82] } } : null))
    t.dinding(0, L, -0.5, top, d, l); t.kulit.kotak(0, -0.8, H - 0.35, L, 0, H - 0.18, d, "n"); t.kulit.kotak(0, -0.05, -0.5, L, 0, 0.75, { b: B.batukali, w: 0x7f776b, k: 0.4 }, "nk"); for (let i = 0; i < L / 5; i++) t.ac(1 + a() * (L - 2), (a() < 0.5 ? 0 : H) + 0.2); if (s === "b") tulis(t.kulit, "TEKNIK PERTAMBANGAN", L / 2, H + 0.05, 0.36, hitamHuruf, { rata: "tengah", font: "serif", y: -0.8 })
  })
  atapLimas(t, -ex + 0.8, -ny + 0.8, ex - 0.8, ny - 0.8, top, top + 2.1, 0.95, cat(0xb37f59, 0.45, B.spandek, 1), cat(0x9a7455, 0.4, B.polos), d)
}

/** Gedung Perminyakan: tiga lantai beratap dak yang sudah menghitam, lis merah bata di tembok tepinya. */
export function perminyakan(t: Tukang, b: Building) {
  const { ring, ex, ny } = bingkai(t, b), a = seeded(b.id), H = 3.8, n = 3, top = n * H, d = cat(0xe2dfd6, 0.75), bata = cat(0x9a5a4c, 0.5), dak = cat(0x6a675c, 0.95, B.dak)
  tiapMuka(t, kotakRing(-ex + 6, -ny, ex, ny), (L, s) => {
    const l: Array<Lubang> = []; for (let f = 0; f < n; f++) l.push(...jendela(t, 0.5, L - 0.5, f * H, 3.7, 2.9, 1, 2.9, kusenHitam, { kolom: 4, d: 0.22, baris: [0.62], lewati: (i) => s === "t" && f === 2 && i === 3 }))
    if (s === "t") l.push({ a: L * 0.62, b: L * 0.62 + 1.5, z0: 2 * H + 0.4, z1: top + 0.5, d: 0.6, kaca: kacaGelap, kusen: { cat: bata }, lt: 2 * H })
    t.dinding(0, L, -0.6, top + 0.9, d, l); t.kulit.kotak(0, -0.14, top + 0.15, L, 0, top + 0.62, bata, "n"); for (let f = 1; f < n; f++) t.kulit.kotak(0, -0.75, f * H - 0.38, L, 0, f * H - 0.18, d, "n"); for (let i = 0; i < L / 4; i++) t.ac(1 + a() * (L - 2), Math.floor(a() * n) * H + 0.02); if (s === "s") tulis(t.kulit, "TEKNIK PERMINYAKAN", L / 2, H + 0.02, 0.36, hitamHuruf, { rata: "tengah", font: "serif", y: -0.75 })
  })
  atapDatar(t, kotakRing(-ex + 6, -ny, ex, ny), top, 0.9, dak, d); isiAtap(t, -ex + 9, -ny + 3, ex - 3, ny - 3, top, a, { toren: 0, ac: 2 }); for (let k = 0; k < 6; k++) { const x = -ex + 9 + k * ((2 * ex - 12) / 5); t.kulit.kotak(x - 0.15, 0.4, top, x + 0.15, ny - 0.6, top + 0.16, cat(0xbdb9ab, 0.7, B.dak), "k") }
  // the lower service wing on the west with the blue water tank
  const sayap = kotakRing(-ex, -ny + 9.4, -ex + 6, ny); t.tembok(sayap, -0.6, 7.4, d); atapDatar(t, sayap, 7.4, 0.7, dak, d); isiAtap(t, -ex + 0.6, -ny + 11, -ex + 5.4, ny - 0.8, 7.4, a, { toren: 2, ac: 5, pipa: false }); void ring
}

/** Piringan satelit di atas tiang pendek, menengadah ke `arah`. */
function piringan(t: Tukang, x: number, y: number, z: number, r: number, arah: number) {
  const c = cat(0xb9bbb8, 0.45, B.polos, 0.8, 0.3), m = 16, titik = (e: number, g: number, tebal: number): V3 => { const u = Math.cos(g) * r * e, v = Math.sin(g) * r * e, w = 0.34 * r * e * e + tebal, k = 0.82; return [x + Math.cos(arah) * (w * k - v * (1 - k) * 1.4) - Math.sin(arah) * u, y + Math.sin(arah) * (w * k - v * (1 - k) * 1.4) + Math.cos(arah) * u, z + 1.1 * r + v * 0.9 + w * 0.45] }
  const p = [0.02, 0.35, 0.7, 1].map((e) => Array.from({ length: m + 1 }, (_, i) => titik(e, (i / m) * Math.PI * 2, 0))); t.kulit.kisi(p, c); t.kulit.kisi(p.map((q) => q.map(([u, v, w]): V3 => [u - Math.cos(arah) * 0.03, v - Math.sin(arah) * 0.03, w - 0.02])), c, true)
  t.kulit.silinder(x, y, z, z + 1.1 * r, 0.09, 0.07, 10, aluminium); for (const g of [0.4, 2.5, 4.7]) { const q = titik(0.9, g, 0); t.rinci.balok(q, [x + Math.cos(arah) * r * 0.85, y + Math.sin(arah) * r * 0.85, z + 1.1 * r + r * 0.42], 0.03, 0.03, aluminium, false) }
}

/** Gedung Riset dan Museum Energi dan Mineral: menara delapan lantai yang puncaknya mundur, inti lift putih di timur dengan tepian yang melipat di sudut tiap lantai. */
export function menaraMuseum(t: Tukang, b: Building) {
  const { ring, ex, ny } = bingkai(t, b), a = seeded(b.id), H = 4.15, n = 8, top = n * H, d = cat(0xe6e5df, 0.65), putih = cat(0xececea, 0.45), abu = cat(0x9b9e99, 0.6, B.spandek, 0.95), krem = cat(0xc6baa4, 0.95), hijau: Kaca = { w: 0x7f9793, tirai: 0.4, nyala: 0.4, lantai: H }
  const xm = (ring[1]![0] + ring[6]![0]) / 2, y0 = ring[2]![1], y1 = ring[4]![1], badan = kotakRing(-ex, -ny, xm, ny)
  tiapMuka(t, badan, (L, s) => {
    const dinding = s === "n" ? krem : s === "t" ? abu : d, l: Array<Lubang> = [], m = Math.round(L / 4.1), p = L / m
    for (let f = 0; f < n; f++) l.push(...jendela(t, 0.15, L - 0.15, f * H, p, p - 0.22, f === 0 ? 0.1 : 1, 3.15, aluminium, { kolom: 4, d: 0.18, baris: [0.62], kaca: hijau, lewati: (i) => s === "t" && i > 0 && i < m - 1 }))
    t.dinding(0, L, -0.6, top + 0.55, dinding, l)
    for (let f = 1; f <= n; f++) {
      // a shelf at every floor and, on the sunny sides, a screen of slats below it
      const z = f * H; t.kulit.kotak(0, -0.95, z - 0.2, L, 0, z, s === "n" ? krem : d, "n"); t.kulit.kotak(0, -0.95, z, L, -0.86, z + 0.12, d, "k"); if (s !== "t") kisiDatar(t, 0, L, z - 0.92, z - 0.26, 0.17, 0.12, abu, -0.78)
    }
    if (s !== "t") for (let i = 0; i <= m; i++) t.kulit.kotak(i * p - 0.12, -0.9, H - 0.2, i * p + 0.12, 0, top, dinding, "nk"); for (let i = 0; i < 16; i++) t.ac(1 + a() * (L - 2), Math.floor(1 + a() * (n - 1)) * H + 0.02)
  })
  // the top storey stands back; its terrace carries the air conditioners
  const puncak = kotakRing(-ex + 0.5, -ny + 2.4, xm - 0.7, ny - 2.1), zp = top + 4.5; t.kulit.poligon(badan, top + 0.05, dakBeton); t.tembok(insetRing(badan, 0.2), top + 0.05, top + 0.55, d, true); t.kulit.poligon(badan, top + 0.55, d, false, insetRing(badan, 0.2))
  tiapMuka(t, puncak, (L) => t.dinding(0, L, top, zp, putih, jendela(t, 1, L - 1, top, 4.6, 1.2, 1.1, 2.6, kusenHitam, { kolom: 2, d: 0.14, lewati: (i) => i % 3 === 1 }))); atapPelana(t, ...kotak4(puncak), zp, zp + 1.5, 0.4, "x", cat(0xc6c8c3, 0.5, B.spandek, 0.9), putih, putih)
  for (let i = 0; i < 9; i++) { const x = -ex + 2 + i * 2.35; t.kulit.kotak(x - 0.8, ny - 1.5, top + 0.2, x + 0.8, ny - 0.5, top + 1.5, cat(0xb9c6cc, 0.4, B.polos, 0.7)); t.rinci.dalam(x, ny - 1.51, top + 0.85, 0.42, 14, cat(0x2f3437, 0.1, B.polos)) }
  // the lift tower: small windows, ledges that wrap its south-east corner, grey cladding on the northern part
  const zi = top + 3.6; tiapMuka(t, kotakRing(xm, y0, ex, y1), (L, s) => {
    if (s === "b") return
    const l: Array<Lubang> = []
    for (let f = 0; f < 9; f++) if (s === "s") l.push({ a: 1, b: 1.8, z0: f * H + 1.1, z1: f * H + 2.2, d: 0.14, kaca: kacaGelap, kusen: { cat: kusenHitam }, lt: f * H }); else if (s === "t" && f > 0) for (const x of [L * 0.3, L * 0.46]) l.push({ a: x, b: x + 0.95, z0: f * H - 0.72, z1: f * H - 0.36, d: 0.1, kaca: kacaGelap, lt: f * H - 2 })
    t.dinding(0, L, -0.6, zi + 1, putih, l)
    for (let f = 1; f <= 8; f++) { const z = f * H; if (s === "s") t.kulit.kotak(L * 0.42, -0.85, z - 0.22, L + 0.85, 0, z, putih, "n"); if (s === "t") t.kulit.kotak(-0.85, -0.85, z - 0.22, L * 0.62, 0, z, putih, "n") }
    if (s === "t") for (let f = 1; f < 8; f++) t.kulit.kotak(L * 0.62, -0.08, f * H + 0.1, L, 0, (f + 1) * H - 0.1, abu, "n")
  })
  const teras = kotakRing(xm, y0, ex, y1); atapDatar(t, teras, zi, 1, cat(0xa9a598, 0.8, B.dak), putih); atapPelat(t, xm - 0.4, y0 + 0.4, xm + 3, y1 - 0.4, zi + 2.7, zi + 2.7, 0.14, putih); t.kulit.kotak(xm, y0 + 0.8, zi, xm + 2.6, y1 - 0.8, zi + 2.7, putih, "ka"); t.kulit.kotak(ex - 2.6, y1 - 2.8, zi, ex - 0.5, y1 - 0.6, zi + 2, putih, "k"); t.kulit.kotak(ex - 2.8, y1 - 3, zi + 2, ex - 0.3, y1 - 0.4, zi + 2.12, cat(0x9a4a40, 0.4), "")
  piringan(t, ex - 3.4, y0 + 3.6, zi, 1.5, -2.2); piringan(t, ex - 2, y0 + 1.8, zi, 0.8, -2.2); antena(t, xm - 2.5, (y0 + y1) / 2, zp + 1, 6, false)
  // the terrace of the canteen at its foot: a white pergola, umbrellas and tables
  const px = -ex + 8.5; for (let x = px; x <= px + 13.2; x += 1.1) t.kulit.kotak(x - 0.05, -ny - 6.4, 2.9, x + 0.05, -ny - 0.95, 3.08, putih, ""); for (const y of [-ny - 6.2, -ny - 1.2]) { t.kulit.kotak(px - 0.2, y - 0.08, 2.72, px + 13.4, y + 0.08, 2.9, putih, ""); for (const x of [px, px + 6.6, px + 13.2]) t.kulit.kotak(x - 0.08, y - 0.08, -0.6, x + 0.08, y + 0.08, 2.72, putih, "ak") }
  for (const [x, y] of [[xm + 1.5, -ny + 1.2], [xm + 5.4, -ny + 0.6], [xm + 2.2, -ny - 2.8], [xm + 6, -ny - 3.2]] as const) payung(t, x, y, 0, 0x5f8f96)
}
const kotak4 = (r: ReadonlyArray<Xy>): [number, number, number, number] => [r[0]![0], r[0]![1], r[2]![0], r[2]![1]]

/** Payung taman bersegi delapan dengan meja bundar dan empat bangku. */
export function payung(t: Tukang, x: number, y: number, z: number, w: number, r = 1.45) {
  const c = cat(w, 0.3, B.polos, 1.1), k = cat(0xd9d6cc, 0.3, B.polos, 0.7), n = 8, p = (i: number, e: number, h: number): V3 => [x + Math.cos((i / n) * Math.PI * 2) * r * e, y + Math.sin((i / n) * Math.PI * 2) * r * e, z + h]
  for (let i = 0; i < n; i++) { lereng(t, [p(i, 1, 2.15), p(i + 1, 1, 2.15), [x, y, z + 2.75]], c); lereng(t, [p(i, 1, 2.13), p(i + 1, 1, 2.13), [x, y, z + 2.73]], c, true); t.kulit.bidang([p(i, 1, 1.98), p(i + 1, 1, 1.98), p(i + 1, 1, 2.15), p(i, 1, 2.15)], c) }
  t.kulit.silinder(x, y, z, z + 2.8, 0.028, 0.028, 8, aluminium); t.rinci.silinder(x, y, z + 0.7, z + 0.74, 0.5, 0.5, 18, k); for (let i = 0; i < 4; i++) { const g = (i / 4) * Math.PI * 2 + 0.4; t.rinci.silinder(x + Math.cos(g) * 0.85, y + Math.sin(g) * 0.85, z, z + 0.44, 0.17, 0.2, 12, k) }
}
