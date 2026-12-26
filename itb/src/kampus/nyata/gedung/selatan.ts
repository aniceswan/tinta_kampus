/**
 * Bangunan di selatan Jl. Ganesha: rumah-rumah tua yang kini kantor ITB, menara ITB Innovation Park, sekolah bisnis MBA,
 * Villa Merah, dan kompleks di belakang Masjid Salman. Denahnya dari ortofoto peta resmi ITB (2016), warna atap dan
 * bangunan barunya dari citra satelit terbaru.
 */
import type { Building } from "../../campus.ts"
import { insetRing, seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import type { V3 } from "../jaring.ts"
import { tulis } from "../huruf.ts"
import { sirap } from "./gunungan.ts"
import { B, kayuTua, type Cat, type Kaca, type Lubang, type Tukang } from "./tukang.ts"
import {
  aluminium, atapDatar, atapLimas, atapPelana, atapPelat, bingkai, dakBeton, isiAtap, jendela, kacaGelap, kotakRing, kusenHitam, kusenPutih, panelSurya, tiapMuka
} from "./unsur.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const hitamHuruf = cat(0x33373a, 0, B.polos), langit = cat(0xd9d5ca, 0.35)

/** Satu massa bangunan di koordinat peta: pusat, arah sumbu u, ukuran, tinggi tepi atap, dan kenaikan atapnya. */
interface Massa {
  readonly c: Xy
  readonly arah: number
  readonly u: number
  readonly v: number
  readonly h: number
  readonly naik: number
  readonly bentuk: "limas" | "pelana" | "datar"
  readonly n?: number
  readonly w?: number
  readonly atap?: Cat
}
interface Rupa { readonly dinding: Cat; readonly atap: Cat; readonly lis: Cat; readonly kusen: Cat; readonly bubung?: Cat; readonly batu?: Cat }

/** Rumah dari beberapa massa yang atapnya saling menembus, seperti rumah-rumah tua di Bandung. */
function rumah(t: Tukang, daftar: ReadonlyArray<Massa>, r: Rupa, a: () => number) {
  for (const m of daftar) {
    t.di(m.c[0], m.c[1], m.arah)
    const U = m.u / 2, V = m.v / 2, n = m.n ?? 1, H = m.h / n
    tiapMuka(t, kotakRing(-U, -V, U, V), (L, _s, i) => {
      const l: Array<Lubang> = []
      if (L > 2.6) for (let f = 0; f < n; f++) { l.push(...jendela(t, 0.4, L - 0.4, f * H, 2.9, 1.7, 0.85, Math.min(H - 0.55, 2.5), r.kusen, { kolom: 3, d: 0.14, baris: [0.7], ambang: r.kusen, lewati: (k) => f === 0 && (k + i) % 4 === 1 })); if (f === 0) l.push(...t.jajar(0.4, L - 0.4, 2.9, 1.1, (p, q, k) => (k + i) % 4 === 1 ? { a: p, b: q, z0: 0, z1: 2.25, d: 0.14, pintu: kayuTua, kusen: { cat: r.kusen, kolom: 1, baris: [0.8] } } : null)) }
      t.dinding(0, L, -0.6, m.h, r.dinding, l); t.kulit.kotak(0, -0.06, -0.6, L, 0, 0.6, r.batu ?? { b: B.batukali, w: 0x7b7468, k: 0.4 }, "nk"); if (n > 1) t.kulit.kotak(0, -0.12, H - 0.25, L, 0, H - 0.1, r.dinding, "n"); if (a() < 0.5 && L > 5) t.ac(1.4 + a() * (L - 3), (n - 1) * H + 0.3)
    })
    const w = m.w ?? 0.9, atap = m.atap ?? r.atap
    if (m.bentuk === "limas") atapLimas(t, -U, -V, U, V, m.h, m.h + m.naik, w, atap, r.lis, langit)
    else if (m.bentuk === "pelana") { atapPelana(t, -U, -V, U, V, m.h, m.h + m.naik, w, "x", atap, r.lis, r.dinding); if (r.bubung) t.kulit.balok([-U - w * 0.7, 0, m.h + m.naik + 0.09], [U + w * 0.7, 0, m.h + m.naik + 0.09], 0.36, 0.14, r.bubung) }
    else { t.kulit.poligon(kotakRing(-U - 0.3, -V - 0.3, U + 0.3, V + 0.3), m.h + 0.16, atap); t.kulit.poligon(kotakRing(-U - 0.3, -V - 0.3, U + 0.3, V + 0.3), m.h, langit, true); t.tembok(kotakRing(-U - 0.3, -V - 0.3, U + 0.3, V + 0.3), m.h, m.h + 0.16, r.lis) }
  }
}
const krem: Rupa = { dinding: cat(0xe9e5d9, 0.5), atap: { b: B.genteng, w: 0x54423a, k: 0.45, r: 1 }, lis: cat(0x4b3a32, 0.3, B.polos), kusen: kusenPutih }
const merahGenteng = (w: number, k = 0.45): Cat => ({ b: B.genteng, w, k, r: 1 })

/** Rumah tua di barat halaman (Science Techno Park). */
export function rumahTeknoPark(t: Tukang, b: Building) {
  const a = seeded(b.id)
  rumah(t, [
    { c: [-138.9, -292.2], arah: -1.18, u: 16.6, v: 11, h: 4.1, naik: 3.5, bentuk: "limas" }, { c: [-145.4, -297.2], arah: 0.39, u: 7, v: 7.6, h: 3.5, naik: 2.2, bentuk: "limas" },
    { c: [-134.2, -300.4], arah: 0.36, u: 8, v: 4.6, h: 3.1, naik: 1.2, bentuk: "limas" }
  ], krem, a)
}
/** Rumah tua di timur halaman (LPIK): sayap utara, sayap timur yang panjang, dan bangunan putih rendah di sela dan di sisinya. */
export function rumahLpik(t: Tukang, b: Building) {
  const a = seeded(b.id)
  rumah(t, [
    { c: [-127.6, -283.6], arah: 0.35, u: 23, v: 10.4, h: 4.1, naik: 3.4, bentuk: "limas" }, { c: [-117.6, -286.4], arah: -1.25, u: 13.5, v: 11, h: 4.1, naik: 3.6, bentuk: "limas" },
    { c: [-112.9, -304], arah: -1.3, u: 25, v: 9, h: 3.8, naik: 3, bentuk: "pelana" }, { c: [-127, -294.6], arah: 0.38, u: 9.4, v: 9.6, h: 3.2, naik: 0, bentuk: "datar", atap: cat(0xd8d6cd, 0.6, B.dak) },
    { c: [-101.4, -307.4], arah: -1.36, u: 16.5, v: 7.6, h: 3.4, naik: 0.9, bentuk: "pelana", atap: cat(0xe3e2db, 0.5, B.spandek, 0.9) }
  ], krem, a)
}

/** Bingkai kotak berwarna yang menonjol dari dinding (muka di y = −d), tebal rangkanya e. */
function bingkaiWarna(t: Tukang, x0: number, x1: number, z0: number, z1: number, d: number, e: number, c: Cat) {
  const j = t.kulit
  j.kotak(x0, -d, z0, x0 + e, 0, z1, c, "n"); j.kotak(x1 - e, -d, z0, x1, 0, z1, c, "n"); j.kotak(x0 + e, -d, z1 - e, x1 - e, 0, z1, c, "nka"); j.kotak(x0 + e, -d, z0, x1 - e, 0, z0 + e, c, "nka")
}
/**
 * ITB Innovation Park (Science Techno Park Ganesha): kotak putih berusuk tegak di atas semi-basemen, bingkai biru, jingga
 * dan kuning di muka timurnya, dinding merah bata penuh di muka utara, taman di puncaknya, dan selembar atap lebar
 * berlubang-lubang bersudut bulat. Bentuknya dari foto udara ITB (2022), letak lubang atapnya dari citra satelit.
 */
export function innovationPark(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), d = cat(0xe7e8ea, 0.35, B.polos, 0.95), rusuk = cat(0xbcc1c5, 0.35, B.polos, 0.85), abu = cat(0xd3cfc5, 0.45), krem = cat(0xd8cfbe, 0.4), lantai = cat(0xd3cabb, 0.45, B.keramik), bata = cat(0x5c2b2a, 0.35, B.plester, 0.9)
  const toska: Kaca = { w: 0x2f7f74, tirai: 0.12, nyala: 0.5, lantai: 4 }, hijau = cat(0x9ccf7c, 0.25, B.polos, 0.7), besi = cat(0x2b2e31, 0.1, B.polos), kelabu = cat(0x97a2a8, 0.35, B.polos, 0.8, 0.1), z1 = 2.55, zc = 6.4, zb = 18.6, za = 23.3, ts = 0.95
  const kacaT = (p: number, q: number, u: number, v: number, kolom: number, baris: ReadonlyArray<number> = [0.5]): Lubang => ({ a: p, b: q, z0: u, z1: v, d: 0.12, kaca: toska, kusen: { cat: kusenPutih, l: 0.06, b: 0.05, kolom, baris }, lt: u - 1 })
  const ceruk = (p: number, q: number, u: number, v: number, s = 0.5): Lubang => ({ a: p, b: q, z0: u, z1: v, d: s, pintu: krem })
  // the half-sunk ground floor stands back behind round columns, glazed in teal toward the forecourt
  const bawah = kotakRing(-ex, -ny, ex - 1.1, ny - 3.4); tiapMuka(t, bawah, (L, s) => t.dinding(0, L, -2.4, z1 - 0.3, abu, s === "n" ? [kacaT(0.3, L - 5, -0.6, z1 - 0.4, 6, [0.8])] : s === "t" ? [kacaT(L - 9.4, L - 0.2, -0.6, z1 - 0.4, 7, [0.8]), { a: 6, b: 15, z0: -2, z1: 0.6, d: 0.6, kaca: { ...kacaGelap, nyala: 0.2 }, lt: -2 }] : []))
  for (const [x, y] of [[ex - 0.7, ny - 0.7], [ex - 0.7, ny - 8], [0.4, ny - 0.7], [-ex + 0.6, ny - 0.7]] as const) t.kulit.silinder(x, y, -2.4, z1 - 0.3, 0.3, 0.3, 18, d, false)
  t.pelat(kotakRing(-ex - 0.2, -ny - 0.1, ex + 1.35, ny + 1.35), z1 - 0.3, z1, lantai, d, d)
  for (const [p, q] of [[[ex + 1.28, ny - 11.7], [ex + 1.28, ny + 1.28]], [[ex + 1.28, ny + 1.28], [0.4, ny + 1.28]]] as const) t.dalam(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0]), 0, () => { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); t.lembarKaca(0, L, z1 + 0.06, z1 + 1.02, { w: 0xb9c9c6, tirai: 0, nyala: 0, lantai: 4 }, 0, z1); t.kulit.kotak(0, -0.03, z1 + 1.02, L, 0.03, z1 + 1.08, aluminium, ""); for (let x = 0; x <= L; x += 1.4) t.rinci.kotak(x - 0.02, -0.02, z1, x + 0.02, 0.02, z1 + 1.02, aluminium, "ak") })
  tiapMuka(t, kotakRing(-ex + 0.35, -ny + 0.35, ex - 0.35, ny - 0.35), (L, s) => {
    const l: Array<Lubang> = s === "t" ? [kacaT(L - 8, L - 0.12, 4.9, 6.1, 9, [0.5]), kacaT(L - 13, L - 9, 4.2, 5.5, 4, [0.5]), kacaT(L - 22.4, L - 15.4, 3.5, 4.8, 7, [0.5])] : s === "n" ? [kacaT(0.12, 4.8, 4.9, 6.1, 5, [0.5]), { a: 6.4, b: 10, z0: z1, z1: z1 + 2.6, d: 0.3, kaca: { ...toska, nyala: 1 }, kusen: { cat: aluminium, kolom: 4, baris: [0.82] }, lt: z1 }] : s === "b" ? jendela(t, 1, L - 1, z1, 3.4, 2.4, 1, 2.6, kusenHitam, { kolom: 3 }) : []
    t.dinding(0, L, z1, zc + 0.1, abu, l)
    if (s === "t") for (const [x, w, h] of [[13.4, 3, 2.7], [24, 1.9, 4.4]] as const) t.kulit.kotak(x - w / 2, -0.75, z1, x + w / 2, 0, z1 + h, hijau, "nk")
  })
  tiapMuka(t, kotakRing(-ex, -ny, ex, ny), (L, s) => {
    const l: Array<Lubang> = []
    if (s === "t") l.push(ceruk(8, 21, 12.4, 15, 1.5), ceruk(5.2, 6.9, 6.7, 9, 0.35), kacaT(32, 35.8, 15.2, 17.4, 6, [0.33, 0.67]), ceruk(31.7, 36.2, 13.3, 15.1, 0.25), kacaT(32.4, 33.6, 9.6, 12.6, 2, [0.33, 0.67]), ceruk(33.6, 34.8, 9.6, 12.6, 0.3), ceruk(26.6, 31, 9.1, 10.5, 0.4))
    else if (s === "b") for (let f = 0; f < 3; f++) l.push(...jendela(t, 1.2, L - 1.2, zc + 0.3 + f * 4.05, 4.4, 2.9, 0.9, 2.6, kusenHitam, { kolom: 4, d: 0.12, baris: [0.6] }))
    else if (s === "s") for (let f = 0; f < 3; f++) l.push({ a: L / 2 - 0.6, b: L / 2 + 0.6, z0: zc + 1.2 + f * 4.05, z1: zc + 2.8 + f * 4.05, d: 0.12, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 2 }, lt: zc + f * 4.05 })
    t.dinding(0, L, zc, zb, d, l); t.kulit.bidang([[0, 0.35, zc], [L, 0.35, zc], [L, 0, zc], [0, 0, zc]], d)
    const rusukAman = (x: number) => !l.some((q) => x > q.a - 0.05 && x < q.b + 0.05)
    for (let x = 0.6; x < L - 0.2; x += 1.2) if (rusukAman(x)) t.kulit.kotak(x - 0.03, -0.05, zc, x + 0.03, 0, zb, rusuk, "nk"); else for (const [u, v] of sela(l.filter((q) => x > q.a - 0.05 && x < q.b + 0.05).map((q): [number, number] => [q.z0, q.z1]), zc, zb)) t.kulit.kotak(x - 0.03, -0.05, u, x + 0.03, 0, v, rusuk, "nk")
    if (s === "t") {
      // the coloured frames: a blue one round a white letter I, a wide orange one over a row of slits, a yellow one on a white box
      const biru = cat(0x1f4fa8, 0.2, B.polos, 0.6), jingga = cat(0xf0641e, 0.2, B.polos, 0.6), kuning = cat(0xf3c22c, 0.2, B.polos, 0.6)
      bingkaiWarna(t, 0.5, 7.2, 7.7, 16.6, 1.2, 0.75, biru); t.kulit.kotak(1.25, -0.25, 8.45, 6.45, 0, 15.85, cat(0x27416f, 0.2, B.polos), "n"); t.kulit.kotak(2.75, -0.55, 8.5, 4.95, 0, 15.8, d, "n"); for (const z of [8.5, 14.6]) t.kulit.kotak(1.7, -0.55, z, 6, 0, z + 1.2, d, "n")
      t.dinding(8.3, 20.5, 4.9, 10.9, d, [...t.jajar(11.6, 19.8, 1.15, 0.5, (p, q) => ({ a: p, b: q, z0: 8.1, z1: 9.6, d: 0.12, kaca: kacaGelap, kusen: { cat: besi } })), ceruk(9.6, 14.6, 5.9, 7.2, 0.25)], -0.85); bingkaiWarna(t, 8.3, 20.5, 4.9, 10.9, 1.45, 0.62, jingga); t.kulit.kotak(8.3, -0.85, 10.6, 20.5, 0, 10.9, d, "n"); t.kulit.kotak(8.3, -0.85, 4.9, 20.5, 0, 5.1, d, "n")
      t.kulit.kotak(23, -1.3, 10.8, 30.3, 0, 17.1, d, "n"); bingkaiWarna(t, 23, 29, 10.8, 17, 1.75, 0.62, kuning); t.kulit.kotak(24.5, -1.36, 12, 27.4, -1.3, 15.4, krem, "n"); t.kulit.kotak(26.2, -1.4, 13.5, 27.2, -1.3, 14.9, besi, "n")
      // the open gallery behind the long recess, with its dark steel edge
      t.kulit.kotak(13, 0.02, 14.5, 21, 0.1, 14.7, besi, ""); t.kulit.kotak(15.3, 0.02, 12.4, 15.6, 0.1, 14.6, besi, ""); t.lembarKaca(8.4, 14.4, 12.9, 14.3, { ...kacaGelap, nyala: 0.8 }, 1.46, 12.4); t.terali([8, 0.08, 12.4], [21, 0.08, 12.4], 0.9, aluminium, 4, 1.5, 0.022, false)
    }
    if (s === "b") for (let k = 0; k < 9; k++) t.ac(2 + a() * (L - 4), zc + 0.4 + Math.floor(a() * 3) * 4.05)
    if (s === "n") {
      // the brick-red wall: free of the ground, up to the roof, with the round emblem and the park's name
      const u = L - 9.1; t.kulit.kotak(u, -0.62, z1 - 0.1, L + 0.2, 0.3, za, bata, ""); for (let k = 1; k < 6; k++) t.rinci.kotak(u + k * 1.52 - 0.012, -0.632, z1, u + k * 1.52 + 0.012, -0.62, za, cat(0x3f1c1c, 0.2, B.polos), "n"); for (let z = z1 + 2.4; z < za; z += 2.4) t.rinci.kotak(u, -0.632, z - 0.012, L + 0.2, -0.62, z + 0.012, cat(0x3f1c1c, 0.2, B.polos), "n")
      const cx = L - 1.35, cz = za - 2.2, putih = cat(0xeceef0, 0.1, B.polos, 0.7); t.kulit.dalam(cx, -0.64, cz, 0.9, 30, putih); t.kulit.dalam(cx, -0.646, cz, 0.76, 30, cat(0x1f4fa8, 0.1, B.polos, 0.6)); t.kulit.dalam(cx, -0.652, cz, 0.42, 24, putih, 0.3); t.kulit.dalam(cx, -0.652, cz, 0.16, 16, putih)
      tulis(t.kulit, "SCIENCE", u + 0.9, za - 5.2, 0.62, putih, { tebal: 0.08, y: -0.62 }); tulis(t.kulit, "TECHNO PARK", u + 0.9, za - 6.15, 0.62, putih, { tebal: 0.08, y: -0.62 }); tulis(t.kulit, "ITB GANESHA", u + 0.9, za - 6.9, 0.36, cat(0x7fb0e6, 0.1, B.polos), { tebal: 0.06, y: -0.62 })
      for (const x of [u + 2.3, u + 5, u + 7.6]) t.kulit.kotak(x - 0.12, -0.95, za - 0.35, x + 0.12, -0.62, za - 0.18, { ...cat(0xf6c65a, 0, B.polos), e: 1 }, "n")
    }
  })
  // the garden on the roof: a parapet of ribbed panels, two cores, columns, planters, tables under the slab
  const taman = kotakRing(-ex, -ny, ex, ny); t.kulit.poligon(taman, zb, lantai); const pagar = kotakRing(-ex + 0.5, -ny + 0.3, ex - 1.1, ny - 0.6); t.tembok(pagar, zb, zb + 1.15, d); const dalam = insetRing(pagar, 0.14); t.tembok(dalam, zb, zb + 1.15, d, true); t.kulit.poligon(pagar, zb + 1.15, d, false, dalam)
  for (const [x0, y0, x1, y1] of [[-ex + 0.7, -ny + 0.4, ex - 1.2, -ny + 5.2], [-ex + 0.6, ny - 4.6, 0.6, ny - 0.7]] as const) { t.kulit.kotak(x0, y0, zb, x1, y1, za, d, "ka"); t.kulit.kotak(x0 + 1, y0 < 0 ? y1 : y0 - 0.02, zb, x0 + 2.1, y0 < 0 ? y1 + 0.02 : y0, zb + 2.2, cat(0x6d4a35, 0.2, B.kayu), "k") }
  for (let y = -ny + 9; y < ny - 4; y += 7) for (const x of [-ex + 1.5, ex - 2]) t.kulit.silinder(x, y, zb, za, 0.26, 0.26, 18, d, false)
  for (const [x, y, p, q] of [[-3.6, -8, 1.8, 6], [2.6, 2, 1.6, 5], [-3.4, 8, 1.8, 5]] as const) { t.kulit.kotak(x - p / 2, y - q / 2, zb, x + p / 2, y + q / 2, zb + 0.5, abu, "k"); for (let k = 0; k < 9; k++) t.juntai(a, x + (a() - 0.5) * p * 0.8, y + (a() - 0.5) * q * 0.85, zb + 0.75, 0.42, 0.55, 0.3, 20, k % 3 ? [0x4c7034, 0x628a40] : [0x8a9c46, 0x6f8f3c], 0.05, k % 2 ? "lebar" : "majemuk") }
  for (const [x, y] of [[1, -10.5], [-0.6, -4], [2.4, -5.8], [0.2, 9]] as const) { t.kulit.silinder(x, y, zb + 0.7, zb + 0.75, 0.55, 0.55, 18, d); t.kulit.silinder(x, y, zb, zb + 0.7, 0.06, 0.06, 8, besi, false); for (let k = 0; k < 4; k++) t.rinci.silinder(x + Math.cos(k * 1.57 + 0.6) * 0.95, y + Math.sin(k * 1.57 + 0.6) * 0.95, zb, zb + 0.45, 0.2, 0.2, 12, [cat(0xe07a2c, 0.2, B.polos), cat(0x3c78b4, 0.2, B.polos)][k % 2]!) }
  // the roof: a slab with four rounded openings, two solar squares at its south end
  const X = ex + 1.05, yu = ny + 0.95, ys = -ny - 1.2, tepi = [yu, yu - 9.3, yu - 17.2, yu - 25.4, yu - 31, ys], lubang = [[8.4, 5.5, 5.9], [7.4, 6.4, 13.2], [7.4, 6.6, 21.5], [7.2, 4, 28.2]] as const, zt = za + ts, atas = cat(0xdedbd3, 0.5, B.dak)
  for (let i = 0; i < 5; i++) {
    const seg = kotakRing(-X, tepi[i + 1]!, X, tepi[i]!), h = lubang[i]; if (!h) { t.kulit.poligon(seg, zt, atas); t.kulit.poligon(seg, za, d, true); continue }
    const [w, v, c] = h, r = 1.6, cy = yu - c, bulat: Array<Xy> = ([[1, -1], [1, 1], [-1, 1], [-1, -1]] as const).flatMap(([p, q], k) => Array.from({ length: 6 }, (_, m): Xy => { const g = (k - 1) * (Math.PI / 2) + (m / 5) * (Math.PI / 2); return [p * (w / 2 - r) + Math.cos(g) * r, cy + q * (v / 2 - r) + Math.sin(g) * r] }))
    t.kulit.poligon(seg, zt, atas, false, bulat); t.kulit.poligon(seg, za, d, true, bulat); t.tembok(bulat, za, zt, kelabu, true); const bibir = insetRing(bulat, -0.28); t.kulit.poligon(bibir, zt + 0.02, kelabu, false, bulat)
  }
  t.tembok(kotakRing(-X, ys, X, yu), za, zt, kelabu); t.kulit.kotak(-X, ys, zt, X, ys + 0.16, zt + 0.22, atas, "k"); for (const x of [-X + 0.16, X - 0.16]) t.kulit.kotak(x - 0.16, ys + 0.16, zt, x + 0.16, yu, zt + 0.14, atas, "k"); for (const x of [-X + 0.9, 0.35]) panelSurya(t, x, ys + 0.7, x + X - 1.25, ys + 6.9, zt, 0.12, 1.75)
  // the terrace along the east front and the broad white steps down to the yard, a sloping wall on their south side
  const s0 = -ny + 9, s1 = ny - 11.6, xa = ex + 4.4, m = 8, tr = 1.25, garis = cat(0x8f8576, 0.5, B.beton), rn = (z1 + 0.3) / (m + 1); t.kulit.kotak(ex, s0, -2.6, xa, s1, z1, lantai, "k")
  for (let k = 0; k < m; k++) { const z = z1 - (k + 1) * rn, x = xa + k * tr; t.kulit.kotak(x, s0, -2.6, x + tr, s1, z, lantai, "k"); t.kulit.kotak(x - 0.02, s0, z - 0.01, x + 0.13, s1, z + 0.012, garis, "k") }
  const xe = xa + m * tr; for (const [y, q] of [[s0 - 0.3, false], [s0, true]] as const) { const p: Array<V3> = [[ex, y, -2.6], [xe, y, -2.6], [xe, y, 0.55], [xa, y, z1 + 1.05], [ex, y, z1 + 1.05]]; t.kulit.bidang(q ? [...p].reverse() : p, d) } t.kulit.bidang([[ex, s0 - 0.3, z1 + 1.05], [xa, s0 - 0.3, z1 + 1.05], [xa, s0, z1 + 1.05], [ex, s0, z1 + 1.05]], d); t.kulit.bidang([[xa, s0 - 0.3, z1 + 1.05], [xe, s0 - 0.3, 0.55], [xe, s0, 0.55], [xa, s0, z1 + 1.05]], d); t.kulit.bidang([[xe, s0 - 0.3, -2.6], [xe, s0, -2.6], [xe, s0, 0.55], [xe, s0 - 0.3, 0.55]], d)
  t.dalam(xa, s1, Math.PI, 0, () => { const L = xa - ex; t.lembarKaca(0, L, z1 + 0.06, z1 + 1.02, { w: 0xb9c9c6, tirai: 0, nyala: 0, lantai: 4 }, 0, z1); t.kulit.kotak(0, -0.03, z1 + 1.02, L, 0.03, z1 + 1.08, aluminium, "") })
}
/** Selang-selang z di antara lubang-lubang (untuk rusuk yang melewatinya). */
function sela(l: ReadonlyArray<[number, number]>, z0: number, z1: number): Array<[number, number]> {
  const out: Array<[number, number]> = []; let z = z0
  for (const [a, b] of [...l].sort((p, q) => p[0] - q[0])) { if (a - z > 0.05) out.push([z, a]); z = Math.max(z, b) }
  if (z1 - z > 0.05) out.push([z, z1])
  return out
}

/** MBA ITB: huruf U beratap limas sirap kelabu mengelilingi halaman berpayung hijau, serambi berpelana di selatan. */
export function mba(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), h = 7.8, d = cat(0xece9df, 0.45), atap = sirap(0x5a554d, 0.45), lis = cat(0x47413a, 0.3, B.polos), W = 13, Ds = 14.5
  const dinding = (r: ReadonlyArray<Xy>, lewat: ReadonlyArray<number> = []) => tiapMuka(t, r, (L, s, i) => {
    if (lewat.includes(i)) return
    const l: Array<Lubang> = []; for (let f = 0; f < 2; f++) l.push(...jendela(t, 0.4, L - 0.4, f * 3.9, 3.1, 1.9, 0.9, 2.8, kusenPutih, { kolom: 3, d: 0.18, baris: [0.68], lewati: (k) => f === 0 && k % 5 === 2 })); l.push(...t.jajar(0.4, L - 0.4, 3.1, 1.5, (p, q, k) => k % 5 === 2 ? { a: p, b: q, z0: 0, z1: 2.4, d: 0.16, pintu: kayuTua, kusen: { cat: kusenPutih, kolom: 2, baris: [0.8] } } : null))
    t.dinding(0, L, -0.6, h, d, l); t.kulit.kotak(0, -0.6, 3.55, L, 0, 3.75, d, "n"); t.kulit.kotak(0, -0.06, -0.6, L, 0, 0.7, { b: B.batubelah, w: 0x55514a, k: 0.35 }, "nk"); for (let k = 0; k < L / 7; k++) t.ac(1 + a() * (L - 2), 4); void s
  })
  dinding([[-ex, -ny], [ex, -ny], [ex, ny], [ex - W, ny], [ex - W, -ny + Ds], [-ex + W, -ny + Ds], [-ex + W, ny], [-ex, ny]])
  atapLimas(t, -ex, -ny, -ex + W, ny, h, h + 4.4, 1.1, atap, lis, langit); atapLimas(t, ex - W, -ny, ex, ny, h, h + 4.4, 1.1, atap, lis, langit); atapLimas(t, -ex, -ny, ex, -ny + Ds, h, h + 4.9, 1.1, atap, lis, langit); atapPelana(t, -4.2, -ny + 5, 4.2, -ny + Ds + 1.8, h, h + 2.8, 0.9, "y", atap, lis, d)
  // the porch
  dinding(kotakRing(-7.8, -ny - 3.4, 3.8, -ny + 1), [2]); atapLimas(t, -7.8, -ny - 3.4, 3.8, -ny + 5, h - 1, h + 2.6, 1, atap, lis, langit); atapPelat(t, 4.4, -ny - 7, 10.4, -ny - 0.2, 3.3, 3.3, 0.2, d); for (const x of [4.8, 10]) t.kulit.kotak(x - 0.14, -ny - 6.8, -0.6, x + 0.14, -ny - 6.5, 3.3, d, "ak")
  tulis(t.kulit, "MBA ITB", 7.4, 3.42, 0.5, hitamHuruf, { rata: "tengah", y: -ny - 7.01 })
  // the courtyard: a round of brown paving between pale pads, a white gazebo and four small canopies
  const y0 = -ny + Ds + 0.3, y1 = ny - 0.4, x0 = -ex + W + 0.3, x1 = ex - W - 0.3, c: Cat = { b: B.polos, w: 0xe6e5df, k: 0.35, r: 0.8 }; t.kulit.poligon(kotakRing(x0, y0, x1, y1), 0.02, { b: B.beton, w: 0x8d8b84, k: 0.6 }); t.kulit.cakram(0.9, 5, 0.05, 5.3, 40, { b: B.keramik, w: 0x9a7458, k: 0.45 })
  for (const r of [2, 5.3]) t.kulit.cincin(0.9, 5, 0.055, r - 0.12, r, 40, { b: B.keramik, w: 0xcfc6b6, k: 0.4 })
  for (const [x, y, g] of [[-6.3, 3.6, 0.35], [-6, 7.2, -0.2], [6.2, 8, 0.5], [7, 4.6, 0.1]] as const) t.dalam(x, y, g, 0, () => { t.kulit.kotak(-1.4, -1.4, 0, 1.4, 1.4, 0.36, { b: B.keramik, w: 0xb9b6ab, k: 0.45 }, "k"); t.kulit.kotak(-0.5, -0.5, 0.36, 0.5, 0.5, 0.74, { b: B.papan, w: 0x7a5a3f, k: 0.2 }, "k") })
  t.dalam(-6.2, 11.4, 0, 0, () => { atapLimas(t, -1.6, -2.2, 1.6, 2.2, 2.5, 3.2, 0.25, c, c); for (const [x, y] of [[-1.5, -2.1], [1.5, -2.1], [1.5, 2.1], [-1.5, 2.1]] as const) t.kulit.kotak(x - 0.05, y - 0.05, 0, x + 0.05, y + 0.05, 2.5, c, "ak") })
  for (let i = 0; i < 4; i++) t.dalam(-2.1 + i * 2, 1.9, 0.12, 0, () => { atapPelat(t, -0.75, -1.1, 0.75, 1.1, 2.3, 2.55, 0.05, c); t.kulit.silinder(0, 0.9, 0, 2.45, 0.035, 0.035, 8, aluminium, false); t.rinci.silinder(0, -0.1, 0.68, 0.73, 0.42, 0.42, 14, c); t.rinci.silinder(0, -0.1, 0, 0.68, 0.05, 0.05, 8, aluminium, false) })
  for (const [x, y] of [[-7.6, 1.4], [8, 1.6], [7.6, 11.6], [-2.2, 11.8], [3, 12]] as const) for (let k = 0; k < 4; k++) t.juntai(a, x + (a() - 0.5) * 1.2, y + (a() - 0.5) * 1.2, 0.5, 0.55, 0.7, 0.35, 24, [0x3f6430, 0x5a8040, 0x7a9446], 0.04, k % 2 ? "lebar" : "majemuk")
}
/** Gedung empat lantai di utara halaman MBA: teras-teras putih di selatan, atap limas kelabu dengan pelana kecil. */
export function mbaUtara(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), H = 3.7, n = 4, top = n * H, d = cat(0xe9e7e0, 0.5), ys = -ny + 3.6, atap = sirap(0x5c5d5d, 0.45), lis = cat(0x4a4a49, 0.3, B.polos)
  tiapMuka(t, kotakRing(-ex + 1.2, ys, ex - 1.2, ny), (L) => {
    const l: Array<Lubang> = []; for (let f = 0; f < n; f++) l.push(...jendela(t, 0.4, L - 0.4, f * H, 3.6, 2.5, 0.9, 2.9, kusenHitam, { kolom: 3, d: 0.2, baris: [0.64] })); t.dinding(0, L, -0.6, top, d, l); for (let f = 1; f <= n; f++) t.kulit.kotak(0, -0.45, f * H - 0.3, L, 0, f * H - 0.15, d, "n"); for (let k = 0; k < L / 5; k++) t.ac(1 + a() * (L - 2), Math.floor(a() * n) * H + 0.2)
  })
  for (let f = 1; f < n; f++) { const m = f * 0.7, r = kotakRing(-ex + m, -ny + m * 0.6, ex - m, ys); t.pelat(r, f * H - 0.3, f * H, dakBeton, d, d); t.kulit.kotak(-ex + m, -ny + m * 0.6, f * H, ex - m, -ny + m * 0.6 + 0.16, f * H + 0.95, d, "k") }
  for (let x = -ex + 2; x < ex; x += 6.4) t.kulit.kotak(x - 0.18, -ny + 0.5, -0.6, x + 0.18, -ny + 0.86, H * 3 - 0.3, d, "ak"); atapDatar(t, kotakRing(-ex + 0.8, ys - 0.4, ex - 0.8, ny + 0.4), top, 0.7, dakBeton, d); atapLimas(t, -ex + 2.4, ys + 0.6, ex - 2.4, ny - 0.8, top + 0.5, top + 4.4, 0.4, atap, lis, langit); atapPelana(t, -4.5, ys + 0.2, 4.5, ys + 7, top + 0.5, top + 3.6, 0.5, "y", atap, lis, d)
}

/** Rumah LAPI: dua lantai, atap limas genteng cokelat bata dengan sayap ke timur. */
export function lapi(t: Tukang, b: Building) {
  const a = seeded(b.id), g: Rupa = { dinding: cat(0xeeebe1, 0.45), atap: merahGenteng(0x86492f), lis: cat(0x6a3a28, 0.3, B.polos), kusen: kusenPutih }
  rumah(t, [
    { c: [-76, -323], arah: -1.36, u: 26.5, v: 15, h: 6.8, naik: 4.6, bentuk: "limas", n: 2 }, { c: [-70.4, -319.8], arah: 0.21, u: 10, v: 9.6, h: 6.8, naik: 3.2, bentuk: "pelana", n: 2 }, { c: [-65.2, -320.6], arah: -1.36, u: 9, v: 3.6, h: 3.1, naik: 0, bentuk: "datar", atap: cat(0xe2e0d8, 0.5, B.dak) }
  ], g, a)
  t.di(-76, -323, 0.21); tulis(t.kulit, "LAPI ITB", 1, 4.4, 0.5, hitamHuruf, { rata: "tengah", y: -14 })
}

/** Villa Merah (1922): dinding bata merah tua, atap cokelat kemerahan yang bersilangan dengan bubungan pucat. */
export function villaMerah(t: Tukang, b: Building) {
  const a = seeded(b.id), g: Rupa = { dinding: cat(0x93302b, 0.4), atap: sirap(0x5b3d37, 0.45), lis: cat(0x8d4a42, 0.3, B.polos), kusen: kusenPutih, bubung: cat(0xd8bcae, 0.35, B.polos), batu: { b: B.batubelah, w: 0x5d564e, k: 0.35 } }
  rumah(t, [
    { c: [-164.9, -369.8], arah: -1.28, u: 20, v: 8, h: 5.6, naik: 4.6, bentuk: "pelana", n: 2, w: 1.1 }, { c: [-166.2, -368.4], arah: 0.3, u: 15.5, v: 7.6, h: 5.6, naik: 4.4, bentuk: "pelana", n: 2, w: 1.1 },
    { c: [-163.6, -375.4], arah: 0.36, u: 13, v: 6.6, h: 5.2, naik: 3.8, bentuk: "pelana", n: 2, w: 1 }, { c: [-169.6, -374.6], arah: -2.2, u: 8.4, v: 6, h: 4.6, naik: 3.2, bentuk: "pelana", w: 1 }, { c: [-161.4, -361.8], arah: 0.3, u: 4, v: 4.4, h: 2.9, naik: 0, bentuk: "datar", atap: cat(0xd8cd9a, 0.5, B.dak) }
  ], g, a)
}

/** Gedung tiga lantai di belakang masjid: atap dak dengan deret panel biru dan ruang mesin. */
export function salmanBarat(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), H = 3.6, n = 3, top = n * H, d = cat(0xe5e2d8, 0.55), biru = cat(0x2f5fae, 0.25, B.polos, 0.5, 0.1)
  tiapMuka(t, kotakRing(-ex, -ny, ex, ny), (L, s) => {
    const l: Array<Lubang> = []; for (let f = 0; f < n; f++) l.push(...jendela(t, 0.4, L - 0.4, f * H, 3.3, 2.3, 0.9, 2.8, kusenHitam, { kolom: 3, d: 0.25, baris: [0.62] })); t.dinding(0, L, -1.4, top, d, l); for (let f = 1; f <= n; f++) t.kulit.kotak(0, -0.9, f * H - 0.3, L, 0, f * H - 0.12, d, "n"); for (let k = 0; k < L / 6; k++) t.ac(1 + a() * (L - 2), Math.floor(a() * n) * H + 0.2); void s
  })
  atapDatar(t, kotakRing(-ex, -ny, ex, ny), top, 0.8, cat(0xb1ada1, 0.7, B.dak), d); t.kulit.poligon(kotakRing(-ex + 5, -3.4, ex - 4, 3.6), top + 0.04, cat(0x5d5a55, 0.7, B.dak)); isiAtap(t, -ex + 6, -2.6, ex - 5, 2.8, top, a, { toren: 2, ac: 4, kepala: true })
  for (let x = -ex + 5; x < ex - 1; x += 1.05) t.kulit.kotak(x, ny - 1.3, top + 0.12, x + 0.85, ny - 0.35, top + 0.2, biru, "k"); for (let k = 0; k < 6; k++) t.kulit.silinder(-ex + 3 + (k % 2) * 1.5, -1.6 + Math.floor(k / 2) * 1.6, top + 0.1, top + 1.6, 0.6, 0.6, 14, biru)
}
/** Salman Business Centre: badan putih bertingkat mengikuti jalan, atap daknya sudah menghitam. */
export function salmanNiaga(t: Tukang, b: Building) {
  t.di(0, 0); const a = seeded(b.id), H = 3.6, d = cat(0xe7e5dd, 0.6), dak = cat(0x85826f, 0.9, B.dak)
  for (const [r, n] of [[[[64.6, -323.9], [52.8, -344.6], [69.7, -346.6], [78.9, -330.1]], 4], [[[52.8, -344.6], [51.3, -368.1], [75.2, -368.7], [75.8, -346.3]], 3]] as ReadonlyArray<[Array<Xy>, number]>) {
    tiapMuka(t, r, (L) => { const l: Array<Lubang> = []; for (let f = 0; f < n; f++) l.push(...jendela(t, 0.4, L - 0.4, f * H, 3.6, 2.7, 0.9, 2.9, kusenHitam, { kolom: 3, d: 0.25, baris: [0.64] })); t.dinding(0, L, -1.2, n * H, d, l); for (let f = 1; f <= n; f++) t.kulit.kotak(0, -0.75, f * H - 0.32, L, 0, f * H - 0.14, d, "n"); for (let k = 0; k < L / 6; k++) t.ac(1 + a() * (L - 2), Math.floor(a() * n) * H + 0.2) })
    atapDatar(t, r, n * H, 0.8, dak, d)
  }
  const z = 3 * H, zc = 4 * H, c = cat(0xe9e9e6, 0.35, B.spandek, 0.85); isiAtap(t, 53.5, -366, 74, -349, z, a, { toren: 3, ac: 6, kepala: true, antena: 1 }); isiAtap(t, 59, -341, 70, -333, zc, a, { toren: 1, ac: 4 })
  for (const [x, y, u] of [[66.6, -328.2, 7], [74.4, -332, 9]] as const) t.dalam(x, y, -0.41, 0, () => { atapPelat(t, -u / 2, -1.7, u / 2, 1.7, zc + 2.5, zc + 2.7, 0.08, c); for (const p of [-u / 2 + 0.2, u / 2 - 0.2]) for (const q of [-1.5, 1.5]) t.kulit.kotak(p - 0.04, q - 0.04, zc, p + 0.04, q + 0.04, zc + 2.55, aluminium, "ak") })
}
/** Sayap-sayap beratap genteng merah di sekeliling halaman rumput. */
export function sayapGenteng(t: Tukang, b: Building, daftar: ReadonlyArray<Massa>, warna: number) {
  rumah(t, daftar, { dinding: cat(0xeae6da, 0.5), atap: merahGenteng(warna), lis: cat(0x6d4231, 0.3, B.polos), kusen: kusenPutih }, seeded(b.id))
}
const abuBatu: Cat = { b: B.genteng, w: 0x43474d, k: 0.35, r: 0.95 }
export const asramaSalman: ReadonlyArray<Massa> = [
  { c: [93.9, -341.6], arah: -1.57, u: 28, v: 10, h: 6.6, naik: 2.9, bentuk: "pelana", n: 2 }, { c: [111, -332.2], arah: 0, u: 21, v: 9.6, h: 6.6, naik: 2.8, bentuk: "pelana", n: 2, atap: abuBatu },
  { c: [124.2, -343.4], arah: -1.57, u: 22, v: 9, h: 6.6, naik: 2.6, bentuk: "pelana", n: 2, atap: abuBatu }, { c: [110.4, -360.8], arah: 0, u: 41, v: 11, h: 6.6, naik: 3.1, bentuk: "pelana", n: 2, atap: abuBatu }
]
export const sayapSalman: ReadonlyArray<Massa> = [{ c: [108.7, -319.4], arah: -0.02, u: 43, v: 9.4, h: 3.8, naik: 2.7, bentuk: "pelana" }]
/** Rumah-rumah tua bernomor huruf milik ITB (Rumah A dan C): limas genteng yang saling menembus. */
export const rumahA: ReadonlyArray<Massa> = [{ c: [-81.5, -271.2], arah: -1.21, u: 19, v: 12, h: 4, naik: 4, bentuk: "limas" }, { c: [-77.6, -268.6], arah: 0.36, u: 13, v: 9, h: 4, naik: 3.2, bentuk: "limas" }]
export const rumahC: ReadonlyArray<Massa> = [{ c: [-66.4, -364.6], arah: -1.48, u: 24, v: 13, h: 4, naik: 4.2, bentuk: "limas" }, { c: [-61.6, -365.4], arah: 0.09, u: 11, v: 9.4, h: 4, naik: 3, bentuk: "limas" }]

/** Pergola putih di sela masjid dan gedung belakangnya. */
export function pergola(t: Tukang, x0: number, y0: number, x1: number, y1: number, z: number, m: number) {
  const c = cat(0xe3e0d6, 0.5); for (let x = x0; x <= x1 + 0.01; x += (x1 - x0) / m) t.kulit.kotak(x - 0.1, y0, z, x + 0.1, y1, z + 0.32, c, ""); const k = Math.max(1, Math.round((y1 - y0) / 3.4))
  for (let i = 0; i <= k; i++) { const y = y0 + ((y1 - y0) * i) / k; t.kulit.kotak(x0, y - 0.1, z + 0.02, x1, y + 0.1, z + 0.3, c, ""); for (const x of [x0, (x0 + x1) / 2, x1]) t.kulit.kotak(x - 0.13, y - 0.13, -1.4, x + 0.13, y + 0.13, z, c, "ak") }
}
