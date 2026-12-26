/**
 * Campus Center Barat dan Timur, sepasang balai putih yang setangkup terhadap poros kampus: dua lembar atap datar di atas
 * kolom bulat berkaki kelabu, kaca tinggi di kedua sisi panjangnya, lorong terbuka yang menembus badannya, dan dek di atas
 * basemen. Lalu Information Center yang bundar di antara keduanya, beratap rumput, setengah lantai di bawah pelataran atas.
 *
 * Ukurannya dalam bingkai alun-alun (alun.ts): U jarak dari poros, v ke utara, h di atas pelataran bawah. Dihitung dari foto
 * A2613-ITB-CC_timur dan CC_barat yang kameranya sudah dipecahkan, ortofoto dan citra satelit (atap), serta denah dan
 * tampak pada jurnal ARTEKS 6(1), 2021 (dinding, lorong, basemen).
 */
import { ALUN, TINGGI } from "../alun.ts"
import type { Building } from "../../campus.ts"
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { tulis } from "../huruf.ts"
import type { V3 } from "../jaring.ts"
import { Cermin } from "./cermin.ts"
import { lereng } from "./gunungan.ts"
import { B, type Cat, type Kaca, type Lubang, type Tukang } from "./tukang.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const putih = cat(0xe8e6df, 0.3), lis = cat(0xecebe6, 0.5), plafon = cat(0xe5e2d9, 0.12), kaki = cat(0x565450, 0.3), huruf = cat(0x3a3936, 0.1, B.polos)
const rangka = cat(0x6c7476, 0.2, B.polos, 0.6, 0.3), pipa = cat(0xbfc2c1, 0.2, B.polos, 0.5, 0.55), hitam = cat(0x23262a, 0.15, B.polos, 0.7)
/** Batu alam bersegi tak beraturan pada tembok-tembok alun-alun. */
export const batuAlun: Cat = { b: B.batualam, w: 0x70665a, k: 0.35 }
const krem = cat(0xcbc3b1, 0.6, B.dak), noda = cat(0x4d4b42, 0.85, B.dak), seng = cat(0xa09b8e, 0.4, B.spandek, 0.95, 0.12)

const DEK = TINGGI.dek
/** Tinggi plafon, bibir atap, kepala kaca, dan teritis serta bubungan atap seng di atas ruang-ruangnya. */
const PLAFON = 11.41, BIBIR = 11.78, KACA = 11.17, TERITIS = 12.43, BUBUNGAN = 13.2
/** Garis kolom ke-i dari kolom terdepan. */
const kolom = (i: number) => 17.6 + 6.01 * i
const kacaRuang: Kaca = { w: 0xa3b3ae, tirai: 0.12, nyala: 0.55, lantai: 3 }, kacaPintu: Kaca = { w: 0x5e6a6c, tirai: 0, nyala: 0.7, lantai: 3 }

export function campusCenter(t: Tukang, b: Building, barat: boolean) {
  t.di(ALUN.x, ALUN.y, ALUN.arah, ALUN.alas - t.alas)
  const c = new Cermin(t, barat ? -1 : 1), a = seeded(b.id)
  dek(c); badan(c, barat); atap(c, barat, a); perabot(c, barat, a)
}

/** Dek setinggi lantai ruang, basemen di bawahnya, dan alas batunya di sisi alun-alun. */
function dek(c: Cermin) {
  const { t } = c, j = t.kulit, lantai = cat(0xb8afa0, 0.4, B.keramik), gelap = cat(0x4a4844, 0.4)
  c.poligon(j, [[14.4, -10.3], [67.4, -10.3], [67.4, 10.3], [14.4, 10.3]], DEK, lantai); t.panggung(c.ring([[14.4, -10.3], [67.4, -10.3], [67.4, 10.3], [14.4, 10.3]]), DEK, lantai.w)
  // the stone-clad end towards the plaza; north of the small flight the wide steps lean against it
  c.dinding([14.4, -2.5], [14.4, -10.3], -0.4, DEK - 0.05, batuAlun); c.dinding([14.4, -10.3], [22.4, -10.3], -0.4, DEK - 0.05, batuAlun)
  c.dinding([22.4, -10.3], [22.4, -7.55], 0.7, 4.3, batuAlun); c.dinding([22.4, 10.2], [14.4, 10.2], 2.4, DEK - 0.05, batuAlun); c.dinding([14.4, 10.3], [14.4, -2.5], 3, DEK - 0.05, batuAlun)
  c.kotak(j, 14.36, -10.34, DEK - 0.05, 22.4, -10.1, DEK, lis, "at"); c.kotak(j, 14.36, -10.1, DEK - 0.05, 14.6, 10.3, DEK, lis, "a")
  // the white edge beam, and the beams that carry the overhang on every column line
  c.kotak(j, 22.4, -10.3, 4.1, 67.4, -10.05, DEK, lis, "a"); c.kotak(j, 67.15, -10.05, 4.1, 67.4, 10.05, DEK, lis, "a"); c.kotak(j, 14.4, 10.05, 4.1, 67.4, 10.3, DEK, lis, "a")
  c.dinding([67.33, 10.2], [22.4, 10.2], 2.2, 4.1, putih); c.dinding([67.33, -10.05], [67.33, 10.2], 0.8, 4.1, putih)
  c.poligon(j, [[22.4, -10.05], [67.15, -10.05], [67.15, -7.55], [22.4, -7.55]], 4.3, plafon, true)
  for (const U of [26.6, ...Array.from({ length: 8 }, (_, i) => kolom(i + 1))]) c.kotak(j, U - 0.11, -9.95, 3.88, U + 0.11, -7.55, 4.3, lis, "an")
  // the basement: a dark glazed front behind free-standing columns, plain walls at both ends and behind the southern stairs
  const muka = (U0: number, U1: number): Lubang => ({ a: U0 - 22.4, b: U1 - 22.4, z0: 1.15, z1: 3.95, d: 0.14, kaca: { ...kacaPintu, nyala: 0.5 }, kusen: { cat: hitam, l: 0.06, b: 0.045, kolom: Math.round((U1 - U0) / 0.8586), baris: [0.72] }, lt: 0.9 })
  c.dinding([22.4, -7.55], [67.15, -7.55], 0.6, 4.3, putih, [muka(26.7, 44.6), muka(50.8, 56.6)])
  for (let i = 1; i <= 8; i++) j.silinder(c.s * kolom(i), -8.8, 0.7, 4.3, 0.25, 0.25, 16, kaki, false)
  c.kotak(j, 44.65, -9.9, 0.7, 50.65, -8.95, 4.1, gelap, "ak")
  // rails along every open edge
  const g = 10.2, u0 = 14.5, u1 = 67.28
  c.terali([[u0, -2.68, DEK], [u0, -g, DEK], [44.6, -g, DEK]], pipa); c.terali([[50.75, -g, DEK], [u1, -g, DEK], [u1, g, DEK], [50.75, g, DEK]], pipa); c.terali([[44.55, g, DEK], [u0, g, DEK]], pipa)
}

/** Dinding, kaca, lorong, pintu masuk, dan kolom-kolom. */
function badan(c: Cermin, barat: boolean) {
  const { t, s } = c, j = t.kulit
  // the tall glazing: two storeys behind one continuous screen, uprights seven to a bay
  const layar = (p: Xy, q: Xy) => c.sisi(p, q, (L) => {
    const z0 = DEK + 0.06, f = (h: number) => (h - z0) / (KACA - z0), y = 0.12
    t.dinding(0, L, DEK, PLAFON, putih, [{ a: 0.02, b: L - 0.02, z0, z1: KACA, d: y, tepi: rangka }])
    t.lembarKaca(0, L, z0, 7.57, kacaRuang, y, DEK); t.lembarKaca(0, L, 7.57, KACA, { ...kacaRuang, lantai: 3.6 }, y, 7.6)
    t.kusen(0.02, L - 0.02, z0, KACA, { cat: rangka, l: 0.07, b: 0.05, kolom: Math.round(L / 0.8586), baris: [5.49, 5.86, 7.57, 8.5, 8.87].map(f) }, y)
  })
  layar([23.8, -7.55], [44.3, -7.55]); layar([50.9, -7.55], [59.8, -7.55]); layar([44.3, 7.55], [23.8, 7.55]); layar([65.55, 7.55], [50.9, 7.55])
  // the closed bay at the far end, with two slits on each floor
  const celah = (U: number, z0: number, z1: number): Lubang => ({ a: U - 59.8, b: U - 59.2, z0, z1, d: 0.16, kaca: { ...kacaRuang, w: 0x7c8a8a }, kusen: { cat: rangka, l: 0.05, b: 0.04, baris: [0.5] }, lt: z0 < 7 ? DEK : 7.6 })
  c.dinding([59.8, -7.55], [65.55, -7.55], DEK, PLAFON, putih, [celah(60.5, 4.86, 6.6), celah(64.7, 4.86, 6.6), celah(60.5, 8, 9.9), celah(64.7, 8, 9.9)])
  // blank end walls that stand out as fins past the glass: towards the plaza, on both sides of the passage, at the far end
  const U0 = 23.35, UL = 24.95
  c.kotak(j, U0, -8.2, DEK, 23.8, -1.2, PLAFON, putih, "akn"); c.kotak(j, U0, 1.3, DEK, 23.8, 8.2, PLAFON, putih, "aks")
  for (const [p, q] of [[44.3, 44.65], [50.55, 50.9]] as const) for (const [v0, v1] of [[-7.95, -1.75], [1.75, 7.95]] as const) c.kotak(j, p, v0, DEK, q, v1, PLAFON, putih, "ak")
  c.kotak(j, 65.55, -7.95, DEK, 65.9, 7.95, PLAFON, putih, "ak")
  // hairline joints of the wall panels
  for (const [v0, v1] of [[-8.2, -1.2], [1.3, 8.2]] as const) { for (const h of [7.1, 9.28]) c.kotak(t.rinci, U0 - 0.003, v0, h - 0.006, U0, v1, h + 0.006, cat(0xb9b5aa, 0.3, B.polos), "tsn"); c.kotak(t.rinci, U0 - 0.003, (v0 + v1) / 2 - 0.006, DEK, U0, (v0 + v1) / 2 + 0.006, PLAFON, cat(0xb9b5aa, 0.3, B.polos), "tak") }

  // the recessed entrance: a slit in its northern cheek, glass doors, a window above, and a white beam across the front
  const slit = (z0: number, z1: number): Lubang => ({ a: 0.33, b: 0.89, z0, z1, d: 0.1, kaca: kacaPintu, kusen: { cat: hitam, l: 0.045 }, lt: z0 < 7 ? DEK : 7.6 })
  c.dinding([U0, 1.3], [UL, 1.3], DEK, 10.35, putih, [slit(DEK + 0.05, 7), slit(7.65, 9.85)]); c.dinding([UL, -1.2], [U0, -1.2], DEK, 10.35, putih)
  c.dinding([UL, 1.3], [UL, -1.2], DEK, 10.35, putih, [
    { a: 0.12, b: 2.38, z0: DEK, z1: 7, d: 0.12, kaca: kacaPintu, kusen: { cat: rangka, l: 0.06, b: 0.05, kolom: 4, baris: [0.88] }, lt: DEK },
    { a: 0.04, b: 2.46, z0: 7.75, z1: 10, d: 0.12, kaca: { ...kacaPintu, lantai: 3.4 }, kusen: { cat: rangka, l: 0.06, b: 0.05, kolom: 4, baris: [0.34, 0.6] }, lt: 7.6 }])
  for (const d of [-0.62, 0.72]) c.kotak(t.rinci, UL - 0.1, d - 0.012, DEK + 0.85, UL - 0.07, d + 0.012, DEK + 1.45, pipa, "")
  c.kotak(j, 23.4, -1.2, 9.95, 23.75, 1.3, 10.7, lis, "sn"); c.poligon(j, [[23.75, -1.2], [UL, -1.2], [UL, 1.3], [23.75, 1.3]], 10.2, plafon, true)

  // the corridor's own roof runs in the gap between the two slabs
  c.poligon(j, [[23.75, -1.75], [65.9, -1.75], [65.9, 1.75], [23.75, 1.75]], 10.35, krem); c.poligon(j, [[44.65, -1.75], [50.55, -1.75], [50.55, 1.75], [44.65, 1.75]], 10.2, plafon, true)
  c.dinding([65.9, -1.75], [23.75, -1.75], 10.35, PLAFON, putih); c.dinding([23.75, 1.75], [65.9, 1.75], 10.35, PLAFON, putih)
  for (const v of [-1.75, 1.75]) c.sisi(v < 0 ? [44.65, v] : [50.55, v], v < 0 ? [50.55, v] : [44.65, v], (L) => t.dinding(0, L, 10.05, 10.4, putih))

  // the open passage: the upper corridor crosses it as a bridge, small dark windows close its head
  c.kotak(j, 44.65, -1.75, 7.2, 50.55, 1.75, 7.6, putih, "bt")
  for (const v of [-1.68, 1.68]) c.terali([[44.7, v, 7.6], [50.5, v, 7.6]], pipa, [1, 0.75, 0.5, 0.25], 1.45)
  for (const k of [0, 1]) {
    const Ua = k ? 51.9 : 43.3, Ub = k ? 50.55 : 44.65, pintu = (z: number): Lubang => ({ a: 0.5, b: 3, z0: z, z1: z + 2.35, d: 0.1, kaca: kacaPintu, kusen: { cat: rangka, l: 0.06, b: 0.05, kolom: 4, baris: [0.88] }, lt: z })
    // doors stand a step back inside the corridor's mouth
    c.dinding(k ? [Ua, 1.75] : [Ua, -1.75], k ? [Ua, -1.75] : [Ua, 1.75], DEK, 10.2, putih, [pintu(DEK), pintu(7.6)])
    for (const v of [-1.75, 1.75]) c.dinding(v < 0 === (k === 0) ? [Ub, v] : [Ua, v], v < 0 === (k === 0) ? [Ua, v] : [Ub, v], DEK, 10.2, putih)
    c.kotak(j, Math.min(Ua, Ub), -1.75, 7.2, Math.max(Ua, Ub), 1.75, 7.6, putih, "btsn")
  }
  for (const [p, q] of [[[44.65, -7.7], [50.55, -7.7]], [[50.55, 7.7], [44.65, 7.7]]] as const) c.sisi(p, q, (L) => {
    j.kotak(0, 0, 10.5, L, 0.28, 10.72, putih, "bta"); t.lembarKaca(0, L, 10.72, KACA, { ...kacaRuang, w: 0x6f7c7e }, 0.12, 7.6)
    t.kusen(0, L, 10.72, KACA, { cat: hitam, l: 0.06, b: 0.12, kolom: 2 }, 0.12); j.kotak(0, 0, KACA, L, 0.28, PLAFON, putih, "bta")
  })

  // round columns, white on dark grey feet
  const tiang = (U: number, v: number, r = 0.25) => { j.silinder(s * U, v, DEK, 6.55, r, r, 20, kaki, false); j.silinder(s * U, v, 6.55, PLAFON, r - 0.006, r - 0.006, 20, putih, false) }
  for (const v of [-7, -3.1, 3.1, 7]) tiang(kolom(0), v)
  for (let i = 1; i <= 8; i++) for (const v of [-8.8, 8.8]) tiang(kolom(i), v)
  for (const v of [-1.8, 1.8]) tiang(kolom(5), v, 0.22)

  if (!barat) c.sisi([U0, 8.2], [U0, 1.3], () => {
    tulis(j, "GEDUNG CAMPUS CENTER TIMUR", 8.2 - 6.76, 8.27, 0.22, huruf, { font: "serif", tebal: 0.035, lebar: 0.86 })
    tulis(j, "BENNY SUBIANTO II", 8.2 - 6.7, 7.84, 0.31, huruf, { font: "serif", tebal: 0.035, lebar: 0.9 })
  })
}

/** Dua lembar atap datar dengan selokan di tepinya, atap seng rendah di atas ruang, kisi di celahnya, dan mesin-mesin. */
function atap(c: Cermin, barat: boolean, a: () => number) {
  const { t, s } = c, j = t.kulit, LANTAI = 11.56, u0 = 14.15, u1 = 67.65, w = 0.3, ur = 23.7, uz = 66.1
  for (const n of [-1, 1]) {
    // v grows outwards here: e0 is the edge at the gap, e1 the outer edge
    const e0 = n < 0 ? 0.75 : 0.82, e1 = 10.65, g0 = 1.55, g1 = 9.1, V = (e: number) => n * e
    const kotak = (U0: number, p: number, z0: number, U1: number, q: number, z1: number, x: Cat, tanpa: string) => c.kotak(j, U0, Math.min(V(p), V(q)), z0, U1, Math.max(V(p), V(q)), z1, x, tanpa)
    const petak = (U0: number, p: number, U1: number, q: number): Array<Xy> => [[U0, Math.min(V(p), V(q))], [U1, Math.min(V(p), V(q))], [U1, Math.max(V(p), V(q))], [U0, Math.max(V(p), V(q))]]
    c.poligon(j, petak(u0, e0, u1, e1), PLAFON, plafon, true); c.poligon(j, petak(u0, e0, u1, e1), LANTAI, krem)
    // the rim all round, and inside it the lines of the low walls that show white from above
    kotak(u0, e1 - w, PLAFON, u1, e1, BIBIR, lis, "k"); kotak(u0, e0, PLAFON, u1, e0 + 0.18, BIBIR, lis, "k")
    kotak(u0, e0 + 0.18, PLAFON, u0 + w, e1 - w, BIBIR, lis, "ksn"); kotak(u1 - w, e0 + 0.18, PLAFON, u1, e1 - w, BIBIR, lis, "ksn")
    for (const U of [17.6, ur - 0.55]) kotak(U - 0.14, e0 + 0.18, LANTAI, U + 0.14, e1 - w, BIBIR, lis, "ksn")
    kotak(u0 + w, g1 - 0.12, LANTAI, ur, g1 + 0.12, BIBIR, lis, "kbt"); kotak(u0 + w, g0 + 0.3, LANTAI, ur, g0 + 0.5, BIBIR, lis, "kbt")
    for (let i = 1; i <= 8; i++) { const U = i === 8 ? uz : kolom(i) + 0.3; kotak(U - 0.13, g1, LANTAI, U + 0.13, e1 - w, BIBIR - 0.03, lis, "ksn"); kotak(U - 0.13, e0 + 0.18, LANTAI, U + 0.13, g0, BIBIR - 0.03, lis, "ksn") }
    // rain has stained some of the bays and gutters black
    const kotor: ReadonlyArray<readonly [number, number, number, number]> = barat ? (n < 0 ? [[u0 + w, 2.05, 17.46, 10.3], [22.2, 2.05, 23, 9]] : [[30.1, 9.25, 35.6, 10.3], [48.2, 9.25, 53.6, 10.3]]) : n < 0 ? [[u0 + w, 2.05, 17.46, 10.3], [19.5, 2.05, 23, 4.2], [36.2, 9.25, 41.6, 10.3]] : [[u0 + w, 1.1, 17.46, 10.3], [30.1, 9.25, 35.6, 10.3], [42.2, 9.25, 47.6, 10.3]]
    for (const [p, e, q, f] of kotor) c.poligon(j, petak(p, e, q, f), LANTAI + 0.006, noda)

    // the low gabled metal roof over the rooms, standing on white walls behind the gutters
    const tengah = (g0 + g1) / 2, x0 = ur - 0.06, x1 = uz + 0.06, T: (U: number, e: number, h: number) => V3 = (U, e, h) => c.p3(U, V(e), h), tepi = 0.1
    kotak(ur, g0, LANTAI, uz, g1, TERITIS, lis, "ak")
    for (const [p, q] of [[g0 - tepi, tengah], [g1 + tepi, tengah]] as const) {
      const turun = TERITIS - 0.02
      lereng(t, [T(x0, p, turun), T(x1, p, turun), T(x1, q, BUBUNGAN), T(x0, q, BUBUNGAN)], seng); lereng(t, [T(x0, p, turun - 0.05), T(x1, p, turun - 0.05), T(x1, q, BUBUNGAN - 0.05), T(x0, q, BUBUNGAN - 0.05)], seng, true)
      j.balok(T(x0, p, turun - 0.02), T(x1, p, turun - 0.02), 0.03, 0.1, seng)
    }
    j.balok(T(x0, tengah, BUBUNGAN + 0.02), T(x1, tengah, BUBUNGAN + 0.02), 0.42, 0.05, { ...seng, b: B.polos })
    for (const U of [ur, uz]) { const q: Array<V3> = [[U, V(g0), TERITIS - 0.02], [U, V(g1), TERITIS - 0.02], [U, V(tengah), BUBUNGAN - 0.04]]; for (const balik of [false, true]) c.bidang(j, balik ? [...q].reverse() : q, lis) }

    // one bay of the roof was left open for the water tank
    if ((n < 0) !== barat) {
      const p = 56.6, q = 60.3, h = 13.28
      if (barat) {
        kotak(p, 1.35, LANTAI, q, 7.7, h - 0.25, lis, "k"); c.poligon(j, petak(p + 0.18, 4.2, q - 0.18, 7.5), h - 0.24, noda); kotak(p + 0.1, 1.45, h - 0.25, q - 0.1, 4.1, h, cat(0xd6cfbe, 0.6, B.beton), "k")
        for (const [U, w2] of [[57.5, 0x2a3440], [58.9, 0xd9d8d2]] as const) { const [x, y] = c.p(U, 4.9), z = h - 0.24; j.silinder(x, y, z, z + 1.1, 0.52, 0.52, 16, cat(w2, 0.3, B.polos, 0.6), false); j.silinder(x, y, z + 1.1, z + 1.3, 0.52, 0.16, 16, cat(w2, 0.3, B.polos, 0.6)) }
      } else { kotak(p, 1.35, LANTAI, q, 7.7, h, cat(0xd6cfbe, 0.6, B.beton), "k"); c.poligon(j, petak(p + 0.7, 1.7, q - 0.9, 2.5), h + 0.01, noda); kotak(q, 6.05, 12.6, uz, 6.17, 12.98, lis, "kbt") }
    }
  }

  // white slats close the gap over the porch
  for (let U = 15.1; U < 24; U += 0.72) c.kotak(j, U - 0.14, -0.8, 11.68, U + 0.14, 0.86, 11.73, lis, "sn")
  // the condensers of the whole building stand in a row on the corridor's roof, tanks at the far end
  const abu = cat(0xcfcfc9, 0.6, B.polos, 0.8, 0.1), kipas = cat(0x3a3d3f, 0.2, B.polos), z = 10.35
  for (let U = 25.4; U < 62; U += 1.35 + a() * 0.7) {
    const u = a()
    if (u < 0.14) continue
    const besar = u > 0.72, l = besar ? 0.5 : 0.43, h = besar ? 1.55 : 0.75, v = (a() - 0.5) * 0.35, naik = besar ? 0.1 : 0.12 + (u > 0.45 ? 0.82 : 0)
    for (const k of naik > 0.5 ? [0, 1] : [0]) {
      const z0 = z + 0.12 + k * 0.82
      c.kotak(j, U - l, v - 0.36, z0, U + l, v + 0.36, z0 + h, abu, "k")
      if (besar) { const [x, y] = c.p(U, v); t.rinci.cakram(x, y, z0 + h + 0.006, 0.31, 14, kipas); t.rinci.cincin(x, y, z0 + h + 0.012, 0.1, 0.13, 12, abu) } else t.dalam(s * U, v - 0.36, 0, 0, () => { t.rinci.dalam(-0.08, -0.006, z0 + 0.38, 0.27, 14, kipas); t.rinci.dalam(-0.08, -0.01, z0 + 0.38, 0.07, 8, abu) })
    }
  }
  for (const [U, w2] of barat ? [[62.9, 0xcf6a33], [64.6, 0xe2e1da]] as const : [[63.3, 0xcf6a33], [64.9, 0xe2e1da]] as const) { const [x, y] = c.p(U, 0.05), k = cat(w2, 0.35, B.polos, 0.6); j.silinder(x, y, z, z + 1.35, 0.6, 0.6, 18, k, false); j.silinder(x, y, z + 1.35, z + 1.6, 0.6, 0.18, 18, k); for (let i = 0; i < 3; i++) t.rinci.silinder(x, y, z + 0.3 + i * 0.4, z + 0.36 + i * 0.4, 0.62, 0.62, 18, k, false) }

  if (!barat) {
    // cellular antennas on a short mast at the gable: three pairs of tall white panels, their radios below them
    const [x, y] = c.p(24.7, -5.3), besi = cat(0x8f959a, 0.3, B.polos, 0.6, 0.6), panel = cat(0xdcdedd, 0.3, B.polos, 0.7), z0 = LANTAI + 1.5
    for (let k = 0; k < 3; k++) { const g = k * 2.094 + 0.5; j.silinder(x + Math.cos(g) * 0.28, y + Math.sin(g) * 0.28, z0, 17.4, 0.04, 0.035, 6, besi); for (const h of [13.6, 14.8, 16, 17.1]) t.rinci.balok([x + Math.cos(g) * 0.28, y + Math.sin(g) * 0.28, h], [x + Math.cos(g + 2.094) * 0.28, y + Math.sin(g + 2.094) * 0.28, h + (h < 16 ? 0.9 : 0)], 0.03, 0.03, besi) }
    for (let k = 0; k < 3; k++) {
      const g = k * 2.094 - 2.6, C = Math.cos(g), S = Math.sin(g)
      for (const e of [-0.3, 0.3]) {
        const px = x + C * 0.88 - S * e, py = y + S * 0.88 + C * e
        t.dalam(px, py, g + Math.PI / 2, 0, () => { j.kotak(-0.15, -0.1, 16.1, 0.15, 0.04, 17.95, panel, ""); j.silinder(0, 0.12, 15.6, 18.05, 0.032, 0.032, 6, besi); j.kotak(-0.16, 0.16, 15.75, 0.16, 0.3, 16.25, panel, "") })
      }
      for (const h of [16.4, 17.6]) j.balok([x, y, h], [x + C * 0.78, y + S * 0.78, h], 0.045, 0.045, besi)
    }
    t.rinci.pipa([[x + 0.3, y, 16], [x - 0.6, y - 0.7, 15], [x - 1.1, y - 1.3, 13.6], [x - 1.2, y - 1.5, BIBIR]].map(([p, q, h]): V3 => [p!, q!, h!]), 0.02, 5, hitam, false)
  }
}

/** Meja panjang putih dengan empat kursi rangka. */
export function mejaKursi(t: Tukang, x: number, y: number, z: number, arah: number, a: () => number) {
  const j = t.rinci, putihCat = cat(0xe6e6e1, 0.25, B.polos, 0.7), duduk = cat([0xe9e9e4, 0xdcdcd6, 0x2b2d30][Math.floor(a() * 2.4)]!, 0.25, B.polos, 0.7)
  t.dalam(x, y, arah, z, () => {
    j.kotak(-0.6, -0.35, 0.71, 0.6, 0.35, 0.745, putihCat, "")
    for (const p of [-0.55, 0.55]) for (const q of [-0.3, 0.3]) j.kotak(p - 0.018, q - 0.018, 0, p + 0.018, q + 0.018, 0.71, putihCat, "ak")
    for (const p of [-0.55, 0.55]) j.kotak(p - 0.014, -0.3, 0.08, p + 0.014, 0.3, 0.11, putihCat, "sn")
    for (const [p, q, g] of [[-0.3, -0.62, 0], [0.32, -0.58, 0], [-0.28, 0.6, Math.PI], [0.3, 0.66, Math.PI]] as const) t.dalam(p + (a() - 0.5) * 0.14, q + (a() - 0.5) * 0.16, g + (a() - 0.5) * 0.5, 0, () => {
      j.kotak(-0.21, -0.2, 0.43, 0.21, 0.21, 0.455, duduk, ""); j.kotak(-0.2, -0.225, 0.56, 0.2, -0.2, 0.84, duduk, "")
      for (const u of [-0.19, 0.19]) { j.kotak(u - 0.011, 0.17, 0, u + 0.011, 0.192, 0.43, putihCat, "ak"); j.kotak(u - 0.011, -0.222, 0, u + 0.011, -0.2, 0.84, putihCat, "ak") }
    })
  })
}

/** Lampu sorot kecil di plafon, meja kursi, papan nama, dan barang-barang yang tampak di foto. */
function perabot(c: Cermin, barat: boolean, a: () => number) {
  const { t, s } = c, r = t.rinci
  for (const U of [18.4, 20.9]) for (const v of [-6.1, -3.1, 3.1, 6.1]) { const [x, y] = c.p(U, v); r.silinder(x, y, 11.32, PLAFON, 0.02, 0.02, 5, rangka, false); r.silinder(x, y, 11.06, 11.32, 0.075, 0.065, 9, rangka); r.cakram(x, y, 11.062, 0.062, 9, { ...cat(0xf4efe0, 0, B.polos), e: 0.8 }, true) }
  const set: ReadonlyArray<readonly [number, number, number]> = barat
    ? [[15.7, -9, 0.1], [15.9, -7.4, 1.5], [15.6, -5.3, 1.62], [19.6, -8.7, 0], [20.3, -5.4, 0.05], [19.4, -2, 1.57], [15.7, 0.6, 1.6], [19.5, 1.2, 0.1], [20.6, 4.6, 0], [19.8, 7.6, 0.08], [15.8, 5.2, 1.55]]
    : [[15.6, -4.4, 1.6], [16, -6.1, 1.5], [19.6, -8.4, 0.05], [20.2, -4.6, 0], [19.8, 5, 0.1], [20.5, 7.4, 0]]
  for (const [U, v, g] of set) mejaKursi(t, s * U, v, DEK, g * s, a)
  if (barat) {
    // the yellow roll-up banner with a round emblem, and two notices, all tied to the front columns
    const p = kolom(0) - 0.27, emas = cat(0xe8b81f, 0.15, B.polos, 0.8), pelat = cat(0xd6d0c4, 0.4, B.polos, 0.8), lisCoklat = cat(0x4c4038, 0.2, B.polos)
    c.sisi([p, 3.49], [p, 2.71], (L) => { r.kotak(0, -0.02, 4.7, L, 0, 6.24, emas, ""); r.dalam(L / 2, -0.026, 5.52, 0.19, 20, cat(0x3f3a34, 0.1, B.polos)); r.dalam(L / 2, -0.03, 5.52, 0.15, 20, cat(0xddd6c6, 0.1, B.polos)); r.dalam(L / 2, -0.034, 5.52, 0.09, 12, cat(0x9b6d4a, 0.1, B.polos)) })
    c.sisi([p, 7.36], [p, 6.64], (L) => { for (const [z0, z1] of [[5.92, 6.5], [5.32, 5.86]] as const) { r.kotak(0, -0.03, z0, L, 0, z1, lisCoklat, ""); r.kotak(0.03, -0.035, z0 + 0.03, L - 0.03, -0.03, z1 - 0.03, pelat, "n"); for (let i = 0; i < 4; i++) r.kotak(0.1, -0.037, z1 - 0.14 - i * 0.1, L - 0.12 - (i % 3) * 0.13, -0.035, z1 - 0.115 - i * 0.1, lisCoklat, "n") } })
    // a cable runs along the panel joint to a small box; rust drips from the rim above
    c.sisi([23.35, -1.2], [23.35, -8.2], (_, x) => { const p0 = x(3.4), p1 = x(0.1); r.kotak(Math.min(p0, p1), -0.025, 9.27, Math.max(p0, p1), 0, 9.292, rangka, "n"); r.kotak(p0 - 0.09, -0.07, 9.2, p0 + 0.09, 0, 9.36, cat(0x8d8c86, 0.3, B.polos), "n") })
    c.sisi([14.15, -4.62], [14.15, -4.9], (L) => { r.bidang([[L * 0.2, -0.004, 11.42], [L * 0.75, -0.004, 11.42], [L * 0.6, -0.004, 11.68], [L * 0.35, -0.004, 11.68]], cat(0x8a4a2c, 0.5, B.polos)) })
  } else {
    // a drinks machine at the corner, a row of low trestle signs, and stacked chairs by the wide steps
    c.kotak(r, 22.35, -7.72, DEK, 23.1, -6.5, 6.5, hitam, "k")
    c.sisi([22.35, -6.5], [22.35, -7.72], (L) => { const merah = cat(0xb8232f, 0.1, B.polos, 0.6), terang = cat(0xe7e3dc, 0.1, B.polos, 0.6); for (const [x, z, q, w2, d] of [[0.42, 5.95, 0.33, merah, 0.004], [0.5, 5.86, 0.23, terang, 0.007], [0.56, 5.8, 0.17, hitam, 0.01], [0.78, 5.2, 0.26, merah, 0.004], [0.74, 5.28, 0.15, hitam, 0.007]] as const) r.dalam(x, -d, z, q, 18, w2); r.kotak(L - 0.2, -0.012, 5.2, L - 0.08, 0, 5.75, cat(0x8d9396, 0.1, B.polos), "n") })
    for (const [i, v] of [6.45, 5.85, 5.3, 4.75, 4.2, 3.6].entries()) c.sisi([22.95, v + 0.24], [22.95, v - 0.24], (L) => { const w2 = [0xe0b21e, 0xe9c62f, 0xdedcd4, 0xd8d6ce, 0xdcae22, 0xd3d1c8][i]!; r.kotak(0, -0.02, DEK + 0.12, L, 0, DEK + 0.62, cat(w2, 0.25, B.polos, 0.8), ""); for (const x of [0.03, L - 0.03]) r.balok([x, -0.02, DEK + 0.64], [x, 0.22, DEK], 0.02, 0.02, rangka) })
    for (const [U, v, w2] of [[15.05, 2.9, 0xe4e4df], [15.4, 2.1, 0x26282b]] as const) t.dalam(s * U, v, 1.3, DEK, () => { for (let k = 0; k < 4; k++) { const e = cat(w2, 0.25, B.polos, 0.7), z = 0.42 + k * 0.09; r.kotak(-0.22, -0.2, z, 0.22, 0.22, z + 0.03, e, ""); r.kotak(-0.21, -0.235, z + 0.05, 0.21, -0.205, z + 0.44, e, "") } for (const p of [-0.2, 0.2]) for (const q of [-0.19, 0.19]) r.kotak(p - 0.015, q - 0.015, 0, p + 0.015, q + 0.015, 0.45, cat(w2, 0.25, B.polos, 0.7), "ak") })
  }
}
