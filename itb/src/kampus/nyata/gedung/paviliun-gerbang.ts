/**
 * Dua paviliun pusaka yang mengapit gerbang selatan, FTSL di barat dan FSRD di timur, saling cermin terhadap poros kampus.
 * Atap utamanya bertanduk: lereng curam yang patah menjadi landai, pelana berkisi pucat di ujungnya; ke arah jalan menjorok
 * pelana kedua yang runcing di atas teluk jendela. Dindingnya kolom batu kali, kayu gelap, dan kusen krem di atas tembok
 * batu rendah. Di sisi dalamnya menempel ruang tambahan beratap datar.
 *
 * Ukurannya dibaca dari dua foto jalan yang kameranya sudah dipecahkan; bingkainya U = jarak dari poros, y dari bubungan
 * (y peta −176,5), tinggi mutlak. Sisi utara dan separuh luarnya tidak tampak di foto mana pun.
 */
import type { Xy } from "../../types.ts"
import { ALUN } from "../alun.ts"
import type { V3 } from "../jaring.ts"
import { atapTanduk, bubungan, hadap } from "./tanduk.ts"
import { B, type Cat, type Lubang, type Tukang } from "./tukang.ts"

const cat = (w: number, k = 0.3, b: number = B.polos, r = 1, m = 0): Cat => ({ b, w, k, r, m })
/** Ordinat peta bubungannya; sama dengan `paviliun` di alat-itb/kampus.py. */
const V = -176.5
/** Pusat pelana ke jalan. */
const C = 25.6
const KREM = cat(0xcfc7ae, 0.45, B.polos, 0.85), GELAP = cat(0x332a24, 0.4, B.papan), HITAM = cat(0x16120f, 0.3, B.polos, 1.4), LANGIT = cat(0x2d2520, 0.3, B.papan), BATU = 0x958b7b, TALANG = cat(0xc9c9c2, 0.4, B.polos, 0.7)

export const paviliunGerbang = (s: 1 | -1) => (t: Tukang) => {
  t.di(-2.1 - 0.029 * V, V, ALUN.arah, -t.alas)
  const j = t.kulit, barat = s < 0, atap = cat(barat ? 0x82756c : 0x786a61, 0.55, B.sirap), lis = cat(barat ? 0x7b756b : 0x98694c, 0.5, B.papan), jurai = cat(barat ? 0x8f8d58 : 0xa67c5c, 0.5, B.papan), tembaga = cat(0xa36d4f, 0.4, B.polos, 0.8)
  const P = (U: number, y: number, z: number): V3 => [s * U, y, z], bentang = (a: number, b: number): readonly [number, number] => (s > 0 ? [a, b] : [-b, -a])

  // ------------------------------------------------ the main roof, and the long low slope at its back
  atapTanduk(t, { tanduk: [...bentang(20.45, 45.9), 9.2, 0.4], kaki: [...bentang(21.05, 45.3), 5.9], ekor: [0.72, 5.5], patah: [...bentang(21.0, 45.4), -2.1, 2.1, 5.41], tepi: [...bentang(19.8, 46.6), -3.5, 3.5, 4.6], atap, jurai, lebarJurai: 0.5, bubung: tembaga, lis, langit: LANGIT, masuk: 1.1, plafon: cat(0x5a5048, 0.4, B.papan), tanpa: "n" })
  hadap(j, [P(19.9, 8.5, 4.0), P(46.5, 8.5, 4.0), P(46.5, 2.0, 5.5), P(19.9, 2.0, 5.5)], cat(0x8b8076, 0.65, B.sirap), 0, 0.2, 1); hadap(j, [P(19.9, 8.5, 3.86), P(46.5, 8.5, 3.86), P(46.5, 2.0, 5.36), P(19.9, 2.0, 5.36)], LANGIT, 0, 0, -1)
  j.balok(P(19.9, 8.52, 3.93), P(46.5, 8.52, 3.93), 0.05, 0.17, lis); for (const U of [19.9, 46.5]) j.balok(P(U, 8.5, 3.95), P(U, 2.0, 5.45), 0.06, 0.18, lis)
  // five pale boards, one above the other, close each gable; they lean out like louvres
  for (const [K, e] of [[21.05, -1], [45.3, 1]] as const) for (let i = 0; i < 5; i++) { const z = 5.62 + i * 0.44, w = (9.2 - z) / 1.805 - 0.24, w1 = w - 0.19; hadap(j, [P(K + e * 0.06, -w, z), P(K + e * 0.06, w, z), P(K - e * 0.08, w1, z + 0.36), P(K - e * 0.08, -w1, z + 0.36)], cat(0xb9ab8f, 0.5, B.papan), s * e, 0, 0.5); hadap(j, [P(K + e * 0.06, -w, z), P(K + e * 0.06, w, z), P(K + e * 0.03, w, z - 0.03), P(K + e * 0.03, -w, z - 0.03)], cat(0x6a5f4f, 0.4), s * e, 0, -0.3) }

  // ------------------------------------------------ the second gable, thrust out towards the street like a prow
  {
    const A = P(C, -1.25, 6.95), M = P(C, -4.6, 6.76), T = P(C, -8.0, 7.14), ujung = P(C, -7.75, 4.6), T2 = P(C, -7.25, 6.2), Q = 5
    for (const e of [-1, 1] as const) {
      const F = P(C + e * 1.55, -5.0, 5.05), G = P(C + e * 1.75, -2.05, 5.41), E = P(C + e * 3.3, -3.5, 4.6), f = (a: V3, b: V3, k: number): V3 => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k]
      const atas = (k: number): V3 => (k < 0.5 ? f(A, M, k * 2) : f(M, T, k * 2 - 1)), muka = (k: number, h: number): V3 => { const p = f(f(G, F, k), atas(k), h); return [p[0], p[1], p[2] - 0.22 * Math.sin(h * Math.PI)] }
      for (let k = 0; k < Q; k++) for (let h = 0; h < 4; h++) hadap(j, [muka(k / Q, h / 4), muka((k + 1) / Q, h / 4), muka((k + 1) / Q, (h + 1) / 4), muka(k / Q, (h + 1) / 4)], atap, s * e, 0, 0.6)
      // its skirt runs round the bay to a point under the prow
      hadap(j, [E, G, F], atap, 0, 0, 1); hadap(j, [ujung, E, F], atap, 0, 0, 1)
      hadap(j, [E, ujung, [ujung[0], ujung[1], ujung[2] - 0.16], [E[0], E[1], E[2] - 0.16]], lis, s * e, -0.8, 0); hadap(j, [[E[0], E[1], 4.46], [ujung[0], ujung[1], 4.46], P(C, -6.3, 4.6), P(C + e * 2.2, -3.4, 4.6)], LANGIT, 0, 0, -1)
      // barge boards in two layers with the dark hollow between them
      for (let h = 0; h < 4; h++) j.balok(muka(1, h / 4), muka(1, (h + 1) / 4), 0.13, 0.19, lis, true)
      const F2 = P(C + e * 1.72, -4.85, 4.97), dalam = (h: number) => f(F2, T2, h), turun = (p: V3): V3 => [p[0], p[1], p[2] - 0.1 - 0.16 * Math.sin((p[2] - 5) * 1.5)]
      for (let h = 0; h < 4; h++) { hadap(j, [turun(muka(1, h / 4)), turun(muka(1, (h + 1) / 4)), dalam((h + 1) / 4), dalam(h / 4)], cat(0x211b17, 0.3, B.papan), 0, -0.7, -0.7); j.balok(turun(dalam(h / 4)), turun(dalam((h + 1) / 4)), 0.11, 0.17, cat(0xa8744f, 0.45, B.papan), true) }
    }
    hadap(j, [P(C - 1.55, -5.0, 5.05), P(C + 1.55, -5.0, 5.05), ujung], atap, 0, -0.1, 1)
    hadap(j, [P(C - 1.7, -4.9, 4.9), P(C + 1.7, -4.9, 4.9), P(C, -4.95, 6.7)], cat(0x2a231e, 0.35, B.papan), 0, -1, 0); hadap(j, [P(C - 1.7, -4.8, 4.9), P(C, -7.2, 6.1), P(C + 1.7, -4.8, 4.9)], HITAM, 0, -0.6, -0.8)
    for (let i = 0; i < 4; i++) { const z = 5.12 + i * 0.3, w = 1.5 * (1 - (z - 4.9) / 1.75); j.balok(P(C - w, -5.0, z), P(C + w, -5.0, z), 0.05, 0.05, cat(0x5b4c40, 0.4, B.papan), false) }
    bubungan(t, [A, P(C, -2.9, 6.8), M, P(C, -6.4, 6.86), T], tembaga, jurai, 0.2)
    j.balok(P(C, -7.94, 7.02), P(C, -8.09, 7.04), 0.2, 0.22, tembaga)
  }

  // ------------------------------------------------ walls: river-stone columns, a low stone wall with a pale sill, tall windows in cream frames
  const zb = 0.2, zs = 1.14, za = 4.06, jendela = (a: number, b: number, kisi: boolean): Lubang => ({ a, b, z0: zs, z1: za, d: 0.1, kaca: { w: kisi ? 0x4d5450 : 0x99a096, tirai: kisi ? 0.2 : 0.6, nyala: 0.4, lantai: 3.4 }, kusen: { cat: KREM, l: 0.09, b: kisi ? 0.032 : 0.055, kolom: kisi ? Math.round((b - a) / 0.19) : Math.max(1, Math.round((b - a) / 0.72)), baris: kisi ? Array.from({ length: 13 }, (_, i) => (i + 1) / 14) : [0.3, 0.74] } })
  const dinding = (L: number, kolom: ReadonlyArray<number>, o: { readonly pintu?: number; readonly polos?: boolean } = {}) => {
    const l: Array<Lubang> = [], batas = [0, ...kolom, L]
    if (!o.polos) for (let i = 0; i + 1 < batas.length; i++) { const p = batas[i]! + (i ? 0.24 : 0.12), q = batas[i + 1]! - (i + 2 < batas.length ? 0.24 : 0.12); if (q - p < 0.45) continue; if (o.pintu === i) l.push({ a: p, b: q, z0: 0.45, z1: 2.75, d: 0.12, pintu: cat(0x4a3729, 0.35, B.papan), kusen: { cat: KREM, l: 0.09, kolom: 2 } }); else l.push(jendela(p, q, i % 4 === 2)) }
    t.dinding(0, L, zb, 4.52, GELAP, l)
    j.kotak(-0.02, -0.16, zb, L + 0.02, 0, 1.03, cat(0x857b6b, 0.55, B.batukali), "kn"); j.kotak(-0.04, -0.27, 1.03, L + 0.04, 0.04, zs, cat(0xcfc6a9, 0.6, B.beton), "kn")
    for (const x of kolom) t.kolomBatu(x, -0.36, zb - 0.2, 4.4, 0.205, 0.185, BATU, 2.3)
  }
  const R: ReadonlyArray<Xy> = [[21.3, -2.35], [22.6, -2.35], [C, -6.45], [28.6, -2.35], [44.7, -2.35], [44.7, 7.4], [21.3, 7.4]], isi: ReadonlyArray<(L: number) => void> = [
    (L) => dinding(L, [L * 0.62], { polos: true }), (L) => dinding(L, [0.75, 2.0, 3.25, 4.5]), (L) => dinding(L, [0.58, 1.83, 3.08, 4.33]), (L) => dinding(L, [1.0, 2.95, 4.9, 6.85, 8.8, 10.75, 12.7, 14.65], { pintu: 5 }),
    (L) => dinding(L, [1.4, 3.4, 5.4, 7.4]), (L) => dinding(L, [1.2, 3.3, 5.4, 7.5, 9.6, 11.7, 13.8, 15.9, 18.0, 20.1, 22.2], { pintu: 4 }), (L) => dinding(L, [], { polos: true })]
  for (let i = 0; i < R.length; i++) { const p = R[i]!, q = R[(i + 1) % R.length]!, [a, b] = s > 0 ? [p, q] : [q, p]; t.dalam(s * a[0], a[1], Math.atan2(b[1] - a[1], s * (b[0] - a[0])), 0, () => isi[i]!(Math.hypot(b[0] - a[0], b[1] - a[1]))) }
  // the wall behind reaches up under the long slope
  hadap(j, [P(21.3, 7.4, 4.4), P(21.3, -2.3, 4.4), P(21.3, -2.0, 5.4), P(21.3, 2.0, 5.4), P(21.3, 7.4, 4.2)], GELAP, -s, 0, 0); hadap(j, [P(44.7, 7.4, 4.4), P(44.7, -2.3, 4.4), P(44.7, -2.0, 5.4), P(44.7, 2.0, 5.4), P(44.7, 7.4, 4.2)], GELAP, s, 0, 0)

  // ------------------------------------------------ gutters, pipes and two air conditioners on the skirt
  for (const [p, q] of [[19.9, 22.2], [29.0, 46.5]] as const) j.balok(P(p, -3.57, 4.53), P(q, -3.57, 4.53), 0.1, 0.09, TALANG)
  for (const [U, y0] of [[22.05, -2.8], [29.25, -2.72], [37.2, -2.72], [45.6, -2.72]] as const) t.rinci.pipa([P(U, -3.57, 4.48), P(U, -3.5, 4.3), P(U - 0.08, y0, 3.6), P(U - 0.08, y0, 0.3)], 0.04, 7, TALANG)
  if (barat) for (const U of [22.15, 22.95]) { const z = 4.78; t.kulit.kotak(-U - 0.36, -3.3, z, -U + 0.36, -2.98, z + 0.52, cat(0xd6d4cc, 0.45, B.polos, 0.8), "k"); t.rinci.dalam(-U - 0.08, -3.305, z + 0.26, 0.2, 14, cat(0x4b4d4e), 0); t.rinci.dalam(-U - 0.08, -3.31, z + 0.26, 0.05, 8, cat(0xc9c8c0), 0); for (const e of [-0.3, 0.3]) t.rinci.kotak(-U + e - 0.03, -3.3, z - 0.22, -U + e + 0.03, -2.98, z, cat(0x55585a), "ak") }

  // ------------------------------------------------ the flat-roofed room towards the lane: roller door, a band of glass, cream boards on top
  {
    const seng = barat ? cat(0xb8ad95, 0.55, B.seng, 0.85, 0.1) : cat(0x7d929c, 0.55, B.spandek, 0.75, 0.2), rolling = cat(0x2b2b2d, 0.35, B.spandek, 0.8, 0.2), [x0, x1] = bentang(16.6, 21.25)
    j.bidang([[x0 - 0.35, -3.85, 4.2], [x1, -3.85, 4.2], [x1, 5.6, 4.34], [x0 - 0.35, 5.6, 4.34]], seng, true); t.pelat([[x0 - 0.35, -3.85], [x1, -3.85], [x1, 5.6], [x0 - 0.35, 5.6]], 4.06, 4.18, HITAM, cat(0x37322e, 0.4, B.papan), LANGIT)
    t.dalam(x0, -3.4, 0, 0, () => {
      const L = x1 - x0
      t.dinding(0, L, 0, 4.1, GELAP, [{ a: 0.2, b: L - 0.55, z0: 0.35, z1: 2.5, pintu: rolling }, { a: 0.2, b: L - 0.55, z0: 2.56, z1: 3.55, kaca: { w: 0x5c6a62, nyala: 0.4, lantai: 3.4 }, kusen: { cat: GELAP, l: 0.07, b: 0.06, kolom: 4 } }])
      for (let i = 0; i < 4; i++) { const p = 0.2 + ((L - 0.75) * i) / 4; t.kulit.kotak(p + 0.03, -0.025, 3.62, p + (L - 0.75) / 4 - 0.03, 0, 4.06, KREM, "n") }
      t.rinci.pipa([[barat ? L - 0.45 : 0.1, -0.3, 4.1], [barat ? L - 0.42 : 0.12, -0.28, 2.4], [barat ? L - 0.36 : 0.05, -0.28, 0.2]], 0.045, 7, TALANG)
    })
    for (const x of [x0, x1]) hadap(j, [[x, -3.4, 0], [x, 5.2, 0], [x, 5.2, 4.1], [x, -3.4, 4.1]], cat(0x3b332c, 0.45, B.papan), x === x0 ? -1 : 1, 0, 0); t.dalam(x1, 5.2, Math.PI, 0, () => t.dinding(0, x1 - x0, 0, 4.1, cat(0x8f8673, 0.5, B.plester), [{ a: 1.2, b: 2.1, z0: 0.6, z1: 2.7, pintu: cat(0x4a3729, 0.35, B.papan), kusen: { cat: KREM } }]))
  }
}
