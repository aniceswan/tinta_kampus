/** Gedung-gedung penanda kampus Unpad yang dibangun satu per satu, bentuknya dari foto dan citra udara. */
import type { Building } from "../../campus.ts"
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { tulis } from "../huruf.ts"
import { atapLengkung } from "./atap.ts"
import { lereng } from "./gunungan.ts"
import { batuGelap, plester, rias, tingkat } from "./muka.ts"
import { sirap, sunda } from "./sunda.ts"
import { B, type Cat, type Kaca, type Tukang, type V3 } from "./tukang.ts"
import { bingkai, dakBeton, isiAtap, kotakRing, kusenHitam, kusenPutih, panelSurya, tiraiKaca } from "./unsur.ts"

const TAU = Math.PI * 2, cat = (w: number, k = 0.4, b: number = B.polos, r = 0.8, m = 0): Cat => ({ b, w, k, r, m })
const kacaTua: Kaca = { w: 0x39454d, tirai: 0.08, nyala: 0.7, lantai: 4.2 }, tegel = cat(0xb7a48c, 0.35, B.keramik), putih = cat(0xe9e8e2, 0.4, B.plester)
const kelilingi = (r: number, n: number, balik = false): Array<Xy> => { const p = Array.from({ length: n }, (_, i): Xy => { const g = ((i + 0.5) / n) * TAU; return [Math.cos(g) * r, Math.sin(g) * r] }); return balik ? p.reverse() : p }

/**
 * Rektorat ("Lembur Awi"): cincin empat lantai yang melebar ke atas, terbungkus anyaman krawangan emas dan krem; di
 * muka barat dayanya krawang itu tersingkap menjadi segitiga kaca. Di tengah halaman dalamnya berdiri ruang bundar.
 */
export function rektorat(t: Tukang, b: Building) {
  // the front looks along the pool, to the south-west
  t.di(b.centre[0], b.centre[1], (-132.5 * Math.PI) / 180)
  const j = t.kulit, a = seeded(135693391), Z0 = 4.6, Z1 = 18.4, G = (27 * Math.PI) / 180, RA = 48.4, dalam = 37, N = 168, R = (z: number) => RA + 0.5 + ((z - Z0) / (Z1 - Z0)) * 2.4
  const emas = [0xb8a972, 0xad9d66], gading = [0xdfd8bf, 0xd5cdb0], di = (g: number, r: number, z: number): V3 => [Math.cos(g) * r, Math.sin(g) * r, z]
  const pustaka: Cat = { b: B.keramik, w: 0x6f675c, k: 0.4 }
  j.silinder(0, 0, -4, 0.02, RA + 1.6, RA + 1.2, 72, batuGelap, false); j.cincin(0, 0, 0.02, dalam - 0.4, RA + 1.2, 72, pustaka)
  t.panggung(kelilingi(RA + 1.2, 48), 0, 0x9a9184)
  // the woven screen: broad stripes of gold and cream, their openings, and the triangle cut out of the front
  const garis = (g: number) => { const s = Math.floor(((g + Math.PI) / TAU) * N); return [1, 1, 0, 1, 0, 0, 1, 0, 1, 1, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 1][s % 21]! > 0 }
  for (let i = 0; i < N; i++) {
    const g0 = -Math.PI + (i / N) * TAU, g1 = g0 + TAU / N, bawah = (g: number) => Math.abs(g) < G ? Z0 + (1 - Math.abs(g) / G) * (Z1 - Z0 - 0.9) : Z0, z0 = bawah(g0), z1 = bawah(g1)
    const w = garis((g0 + g1) / 2) ? emas[i % 2]! : gading[i % 2]!
    j.bidang([di(g0, R(z0), z0), di(g1, R(z1), z1), di(g1, R(Z1), Z1), di(g0, R(Z1), Z1)], cat(w, 0.35, B.panel, 0.75, 0.15))
    j.bidang([di(g1, R(z1) - 0.12, z1), di(g0, R(z0) - 0.12, z0), di(g0, R(Z1) - 0.12, Z1), di(g1, R(Z1) - 0.12, Z1)], cat(0x6b6045))
    const gelap = cat(garis((g0 + g1) / 2) ? 0x7a6d3d : 0xa39a78, 0.3)
    for (let q = 0; q < 2; q++) for (let z = Math.max(z0, z1) + 0.5 + (q % 2) * 0.32; z < Z1 - 0.4; z += 0.64) {
      const g = g0 + ((q + 0.5) / 2) * (TAU / N), e = 0.0046, r = R(z) + 0.03, h = 0.17
      t.rinci.bidang([di(g, r, z - h), di(g + e, r, z), di(g, r, z + h), di(g - e, r, z)], gelap)
    }
  }
  // ground floor and the glass behind the triangle
  t.tiapSisi(kelilingi(RA, 72), (L, i) => {
    const g = (((i + 1) / 72) * 360 + 180) % 360 - 180
    if (Math.abs(g) < 29) { tiraiKaca(t, 0, L, 0.02, Z1 - 0.3, 4.6, 1.42, 2.3, kacaTua, kusenHitam, 0); return }
    t.dinding(0, L, -0.02, Z0 + 0.5, cat(0xe6dcc0, 0.4, B.plester), t.jajar(0.3, L - 0.3, L - 0.6, L - 1.1, (p, q) => ({ a: p, b: q, z0: 0.95, z1: 3.3, d: 0.2, kaca: { ...kacaTua, tirai: 0.3 }, kusen: { cat: kusenHitam, kolom: 3, baris: [0.62], dekat: true }, lt: 0 })))
    j.kotak(-0.24, -0.34, -0.02, 0.24, 0.02, Z0 + 0.3, cat(0xd9cda9, 0.4, B.plester), "nka")
  })
  // the steel edges of the triangle, meeting under the rim
  for (const s of [-1, 1]) for (let k = 0; k < 8; k++) {
    const p = (e: number) => { const z = Z0 - 0.4 + e * (Z1 - Z0 - 0.5); return di(s * G * (1 - e) * 1.01, R(z) + 0.12, z) }
    j.balok(p(k / 8), p((k + 1) / 8), 0.5, 0.55, cat(0x3c3f41, 0.3, B.polos, 0.6, 0.35))
  }
  // the white triangle with the seal, high in the glass
  t.dalam(R(12) - 1.6, 0, Math.PI / 2, 0, () => {
    const w = cat(0xe8e7e0, 0.3), P: ReadonlyArray<V3> = [[-7.2, 0, 10.2], [7.2, 0, 10.2], [0, 0, 15.6]]
    for (let k = 0; k < 3; k++) j.balok(P[k]!, P[(k + 1) % 3]!, 0.3, 0.42, w)
    j.dalam(0, -0.2, 12, 1.35, 28, cat(0xd99a2b, 0.2, B.polos, 0.45, 0.35), 0.95); j.dalam(0, -0.2, 12, 0.95, 28, cat(0x23365e, 0.2)); j.dalam(0, -0.22, 12, 0.5, 5, cat(0xe6b53c, 0.2, B.polos, 0.4, 0.4))
  })
  // entrance canopy on slender columns, and its steps
  t.dalam(RA + 0.6, 0, Math.PI / 2, 0, () => {
    j.kotak(-17, -9.5, 4.3, 17, 0, 4.72, cat(0xe4e3dd, 0.35, B.panel), ""); j.kotak(-17.1, -9.6, 4.5, 17.1, -9.5, 4.8, cat(0xbfc1bf, 0.3))
    for (const x of [-15, -9, -3.4, 3.4, 9, 15]) for (const y of [-8.4, -3]) j.silinder(x, y, -1.2, 4.35, 0.26, 0.26, 14, cat(0xcfcfca, 0.35, B.beton))
    j.kotak(-18, -10.4, -3, 18, 0.6, 0, tegel, "nk"); for (const [e, h] of [[0.4, -0.16], [0.8, -0.32], [1.2, -0.48]] as const) j.kotak(-18, -10.4 - e, -3, 18, -10.4, h, tegel, "nk")
  })
  // the ring's roof: dark rim, flat deck, machines
  j.silinder(0, 0, Z1 - 0.05, Z1 + 0.75, R(Z1) + 0.25, R(Z1) + 0.25, 96, cat(0x4a4436, 0.4, B.panel), false); j.cincin(0, 0, Z1 + 0.75, R(Z1) - 0.6, R(Z1) + 0.25, 96, cat(0x4a4436, 0.5)); j.busur(0, 0, R(Z1) - 0.6, Z1 - 0.3, Z1 + 0.75, 96, cat(0x8a867a, 0.6, B.beton), 0, TAU, true)
  j.cincin(0, 0, Z1 - 0.3, dalam, R(Z1) - 0.6, 96, dakBeton); j.busur(0, 0, dalam + 0.3, Z1 - 0.3, Z1 + 0.6, 72, cat(0x9a968a, 0.6, B.beton)); j.busur(0, 0, dalam, Z1 - 0.9, Z1 + 0.6, 72, cat(0xcfc7ae, 0.5, B.plester), 0, TAU, true); j.cincin(0, 0, Z1 + 0.6, dalam, dalam + 0.3, 72, cat(0x9a968a, 0.6))
  for (let k = 0; k < 34; k++) { const g = a() * TAU, r = 40 + a() * 7, p = di(g, r, 0); t.dalam(p[0], p[1], g, 0, () => { j.kotak(-0.6, -0.5, Z1 - 0.2, 0.6, 0.5, Z1 + 0.95, cat(0xc4c5c0, 0.5)); t.rinci.cakram(0, 0, Z1 + 0.96, 0.36, 12, cat(0x33383a)) }) }
  for (const g of [0.95, 2.75, 3.6, 5.2]) { const p = di(g, 43.6, 0); t.dalam(p[0], p[1], g, 0, () => j.kotak(-3.4, -3, Z1 - 0.3, 3.4, 3, Z1 + 2.7, cat(0xb9b4a4, 0.6, B.plester))) }
  // facade of the inner court: galleries on four floors
  t.tiapSisi(kelilingi(dalam, 56, true), (L, i) => {
    for (let q = 0; q < 4; q++) {
      const z = q * 4.5
      t.dinding(0, L, z, z + 4.5, putih, t.jajar(0.2, L - 0.2, L - 0.4, L - 0.7, (p, r) => ({ a: p, b: r, z0: z + (q ? 0.9 : 0.05), z1: z + 3.4, d: 0.15, kaca: { ...kacaTua, tirai: 0.25 }, kusen: { cat: kusenHitam, kolom: 3, baris: [0.7], dekat: true }, lt: z })), 0)
      if (q) j.kotak(0, -1.1, z - 0.2, L, 0, z + 0.02, putih, "n")
      if (q) t.terali([0, -1.02, z], [L, -1.02, z], 1, cat(0x55595b, 0.3, B.polos, 0.5, 0.4), 4, L / 2, 0.03, true)
    }
    if (i % 2 === 0) j.kotak(-0.2, -1.1, 0, 0.2, -0.7, Z1 - 0.5, cat(0xd8cda8, 0.4, B.plester), "k")
  })
  // the court: lawns between the four walks, and the round hall in the middle
  j.cincin(0, 0, 0.03, 19, dalam - 0.4, 72, cat(0x9d9384, 0.5, B.keramik))
  const lahanHijau = cat(0x55661f, 0.6, B.rumput)
  for (let q = 0; q < 4; q++) {
    const g0 = (q / 4) * TAU + Math.PI / 4 + 0.12, g1 = g0 + TAU / 4 - 0.24
    j.cincin(0, 0, 0.1, 22.5, 33.6, 14, lahanHijau, g0, g1); j.busur(0, 0, 33.6, 0, 0.16, 14, dakBeton, g0, g1); j.busur(0, 0, 22.5, 0, 0.16, 14, dakBeton, g0, g1, true)
    for (let k = 0; k < 9; k++) { const p = di(g0 + a() * (g1 - g0), 23.6 + a() * 9, 0); t.perdu(a, p[0], p[1], 0.05, 0.5 + a() * 0.7, 0.8 + a() * 0.9, [0x40682a, 0x577f33, 0x33591f]) }
    const g = (q / 4) * TAU + Math.PI / 4, c = Math.cos(g), s = Math.sin(g)
    j.balok([c * 18, s * 18, 4.6], [c * 37.2, s * 37.2, 4.6], 2.6, 0.3, cat(0xcfcac0, 0.4, B.beton)); for (const e of [-1, 1]) t.terali([c * 19 - s * e * 1.25, s * 19 + c * e * 1.25, 4.75], [c * 36.6 - s * e * 1.25, s * 36.6 + c * e * 1.25, 4.75], 1, cat(0x55595b, 0.3, B.polos, 0.5, 0.4), 3, 1.6)
  }
  t.tiapSisi(kelilingi(17.6, 36), (L) => { t.dinding(0, L, 0, 8.6, cat(0xe9dcb0, 0.4, B.plester), [{ a: 0.35, b: L - 0.35, z0: 0.1, z1: 3.6, d: 0.2, kaca: kacaTua, kusen: { cat: kusenHitam, kolom: 2, baris: [0.7], dekat: true }, lt: 0 }, { a: 0.35, b: L - 0.35, z0: 5.2, z1: 7.6, d: 0.2, kaca: kacaTua, kusen: { cat: kusenHitam, kolom: 2, dekat: true }, lt: 4.6 }]) })
  j.silinder(0, 0, 8.5, 9.7, 19.6, 19.8, 64, cat(0xdcc98f, 0.45, B.plester), false); j.cincin(0, 0, 8.5, 17.4, 19.6, 64, putih, 0, TAU, true); j.cincin(0, 0, 9.7, 18.9, 19.8, 64, cat(0xd5c48e, 0.5)); j.busur(0, 0, 18.9, 9, 9.7, 64, cat(0xcdbd8a, 0.6, B.plester), 0, TAU, true); j.cakram(0, 0, 9, 18.9, 64, cat(0xcfc6a8, 0.7, B.dak))
  j.silinder(0, 0, 9, 10.6, 11.6, 11.6, 48, putih, false)
  for (let k = 0; k < 12; k++) { const g0 = (k / 12) * TAU, g1 = ((k + 1) / 12) * TAU; j.kisi([[12.1, 10.5], [8, 11.7], [4, 12.4], [0.02, 12.7]].map(([r, z]) => Array.from({ length: 5 }, (_, q): V3 => di(g0 + ((g1 - g0) * q) / 4, r!, z!))), cat(k % 2 ? 0xd9d9d4 : 0xe3e3de, 0.45, B.spandek)); j.balok(di(g0, 12.1, 10.56), di(g0, 0.1, 12.76), 0.12, 0.08, cat(0xb5b6b1, 0.4), false) }
}

/** Masjid Raya Bale Aweuhan: dua bidang sirap gelap condong ke dalam yang ujungnya meruncing jadi tanduk, dinding putih bercelah tegak, dan kanopi putih bertiang V. */
export function baleAweuhan(t: Tukang, b: Building) {
  const r = b.rect; // the façade looks east-south-east, over the great stairs
  let g = r.angle; while (Math.cos(g + Math.PI / 2 - (-21 * Math.PI) / 180) < 0.7) g += Math.PI / 2
  const j = t.kulit, W = 15.2, D = 15.2, miring = 0.31, gelap = cat(0x3d302b, 0.5, B.sirap), kapur = cat(0xf0efea, 0.3, B.plester), hijau = cat(0x3f9a3c, 0.2, B.polos, 0.5)
  t.di(r.cx, r.cy, g + Math.PI)
  j.kotak(-W - 6, -D - 14, -6, W + 6, D + 0.6, 0, tegel, "k"); t.panggung(kotakRing(-W - 6, -D - 14, W + 6, D + 0.6), 0, 0xb7a48c)
  // the wide black stairs down to the forecourt
  for (let k = 1; k <= 22; k++) j.kotak(-W - 6, -D - 14 - k * 0.42, -7, W - 1, -D - 14, -k * 0.165, cat(0x2f3132, 0.45, B.andesit), "nk")
  for (const x of [-W - 6, W - 1]) t.terali([x, -D - 14, 0], [x, -D - 23, -3.6], 1, cat(0xe5e5e0, 0.3, B.polos, 0.5, 0.2), 4, 1.5, 0.03, false)
  const X = (z: number) => W - miring * z, atap = (x: number, y: number) => 10.9 + 1.5 * (x / 11.4) ** 2 + 0.35 * (y / D) ** 2, puncak = (y: number) => { const e = Math.min(1, (D - Math.abs(y)) / 7.5); return 15.8 - 3.6 * Math.pow(e, 0.8) }
  const Y = [-D - 0.7, -D + 2, -D + 4.5, -D + 7.5, 0, D - 7.5, D - 4.5, D - 2, D + 0.7]
  for (const s of [-1, 1]) {
    for (let i = 0; i + 1 < Y.length; i++) {
      const y0 = Y[i]!, y1 = Y[i + 1]!, z0 = puncak(Math.max(-D, Math.min(D, y0))), z1 = puncak(Math.max(-D, Math.min(D, y1))), luar: ReadonlyArray<V3> = [[s * (W + 0.3), y0, -0.1], [s * (W + 0.3), y1, -0.1], [s * (X(z1) + 0.3), y1, z1], [s * (X(z0) + 0.3), y0, z0]], dlm = luar.map(([x, y, z]): V3 => [x - s * 0.7, y, z])
      j.bidang(s > 0 ? luar : [...luar].reverse(), gelap); j.bidang(s > 0 ? [...dlm].reverse() : dlm, gelap); j.balok([s * (X(z0) - 0.05), y0, z0], [s * (X(z1) - 0.05), y1, z1], 0.72, 0.16, gelap, false)
    }
    for (const y of [Y[0]!, Y.at(-1)!]) { const z = puncak(D), q: ReadonlyArray<V3> = [[s * (W - 0.4), y, -0.1], [s * (W + 0.3), y, -0.1], [s * (X(z) + 0.3), y, z], [s * (X(z) - 0.4), y, z]]; j.bidang((s > 0) === (y < 0) ? q : [...q].reverse(), gelap) }
  }
  // the horns: the end of each side rises as a dark gable that falls back into the roof
  for (const s of [-1, 1]) for (const e of [-1, 1]) {
    const y = e * (D + 0.72), A: V3 = [s * X(9.6), y, 9.6], P: V3 = [s * (X(15.8) + 0.2), y, 15.8], C: V3 = [s * (X(11) - 4.6), y, 11.4], M: V3 = [s * (X(12) - 0.4), y - e * 7.6, 12.3], muka: ReadonlyArray<V3> = [A, P, C]
    j.bidang(s * e < 0 ? muka : [...muka].reverse(), gelap); lereng(t, [P, C, M], gelap)
  }
  // the hanging roof between them
  const kisi = Array.from({ length: 9 }, (_, i) => Array.from({ length: 13 }, (_, k): V3 => { const y = -D + 0.4 + (i / 8) * (2 * D - 0.8), z = atap((k / 12 - 0.5) * 22.8, y), x = (k / 12 - 0.5) * 2 * X(z); return [x, y, z] }))
  j.kisi(kisi, cat(0x9b9c98, 0.55, B.spandek)); j.kisi(kisi.map((q) => q.map(([x, y, z]): V3 => [x, y, z - 0.25])), cat(0x777774), true)
  // façade: white panels with three staggered rows of slits, louvres above them, and the name
  for (const s of [-1, 1]) t.dalam(0, 0, s > 0 ? Math.PI : 0, 0, () => {
    const y = -D + 0.2, Z = [3.4, 6, 8.6], z2 = 10.1
    j.bidang([[-X(0), y, 0], [X(0), y, 0], [X(z2), y, z2], [-X(z2), y, z2]], kapur)
    t.lembarKaca(-X(3.2) + 0.8, X(3.2) - 0.8, 0.1, 2.9, kacaTua, y - 0.03, 0)
    for (let x = -13; x <= 13; x += 2.6) j.kotak(x - 0.14, y - 0.2, 0, x + 0.14, y, 3.2, kapur, "n")
    Z.forEach((z, q) => { for (let x = -13.4 + (q % 2) * 0.55; x < 13.5; x += 1.1) { const h = 1.5 + ((Math.round(x * 7) + q * 3) % 3) * 0.3; if (Math.abs(x) < X(z + h) - 0.7) j.kotak(x - 0.07, y - 0.035, z, x + 0.07, y, z + Math.min(h, z2 - z - 0.15), cat(0x4b5f5a, 0.3), "n") } ; j.kotak(-X(z) + 0.4, y - 0.06, z - 0.12, X(z) - 0.4, y, z - 0.06, cat(0xd5d5cf, 0.3), "n") })
    const n = 26
    for (let i = 0; i < n; i++) { const p = -1 + (2 * i) / n, q = -1 + (2 * (i + 1)) / n, za = atap(p * 11.4, y) - 0.05, zb = atap(q * 11.4, y) - 0.05; j.bidang([[p * X(z2), y - 0.15, z2], [q * X(z2), y - 0.15, z2], [q * X(zb), y - 0.15, zb], [p * X(za), y - 0.15, za]], cat(i % 2 ? 0x8c9090 : 0x7b8080, 0.35, B.panel)) }
    if (s < 0) return
  })
  tulis(j, "BALE AWEUHAN", 0, 7.55, 0.95, hijau, { rata: "tengah", tebal: 0.12, y: -D - 0.05 }); tulis(j, "MASJID RAYA UNIVERSITAS PADJADJARAN", 0, 6.35, 0.66, hijau, { rata: "tengah", tebal: 0.1, y: -D - 0.05 })
  // the white canopy in front, on V-shaped columns
  j.kotak(-W - 5.5, -D - 11, 3.3, W + 5.5, -D - 0.2, 3.62, cat(0xefefeb, 0.3, B.panel), "")
  for (let x = -W - 3; x <= W + 3.1; x += (2 * W + 6) / 7) for (const y of [-D - 9.4, -D - 3.4]) for (const s of [-1, 1]) j.balok([x + s * 0.1, y, 0], [x + s * 0.75, y, 3.32], 0.2, 0.2, cat(0xf1f1ed, 0.3), true)
  // minaret
  const mx = -W - 5.2, my = D - 5
  j.kotak(mx - 1.9, my - 1.9, -5, mx + 1.9, my + 1.9, 12.6, kapur, "k"); j.kotak(mx - 1.1, my - 1.1, 12.6, mx + 1.1, my + 1.1, 16.6, kapur, "k")
  for (let k = 0; k < 4; k++) t.dalam(mx, my, (k * Math.PI) / 2, 0, () => { for (const x of [-1, 0, 1]) for (let z = 1.5; z < 12; z += 2.2) j.kotak(x - 0.13, -1.93, z, x + 0.13, -1.89, z + 1.3, cat(0x35403e, 0.3), "n"); for (const x of [-0.45, 0.45]) j.kotak(x - 0.18, -1.13, 13.2, x + 0.18, -1.09, 15.7, cat(0x35403e, 0.3), "n") })
}

/** Masjid Ibnu Sina: atap tajug sirap bersusun dua, lubang angin berlengkung di antaranya. */
export function ibnuSina(t: Tukang, b: Building) {
  const f = bingkai(t, b), j = t.kulit, S = f.ny, cx = -f.ex + S, gelap = sirap(0x4d4a4b), krem = cat(0xe4dcc6, 0.45, B.plester), rr = rias(0xe4dcc6, 0x7a3b30, { tiang: 0xe4dcc6 })
  j.kotak(-f.ex - 0.5, -f.ny - 0.5, -4, f.ex, f.ny + 0.5, 0, cat(0x8f4a3b, 0.4, B.keramik), "k"); t.panggung(kotakRing(-f.ex, -f.ny, f.ex, f.ny), 0, 0x8f4a3b)
  t.dalam(cx, 0, 0, 0, () => {
    const M = S - 2.6
    t.tiapSisi(kotakRing(-M, -M, M, M), (L) => t.dinding(0, L, 0, 3.7, krem, t.jajar(0.6, L - 0.6, 3.2, 2.5, (p, q, i) => ({ a: p, b: q, z0: i % 2 ? 0.05 : 0.7, z1: 2.75, d: 0.18, kaca: rr.kaca, kusen: { cat: kusenHitam, kolom: 4, baris: [0.72] }, lt: 0 }))))
    const tajug = (R: ReadonlyArray<readonly [number, number]>) => { for (let k = 0; k + 1 < R.length; k++) for (let q = 0; q < 4; q++) { const C = (e: number, z: number, i: number): V3 => [[-1, 1, 1, -1][i % 4]! * e, [-1, -1, 1, 1][i % 4]! * e, z], [e0, z0] = R[k]!, [e1, z1] = R[k + 1]!; lereng(t, e1 < 0.05 ? [C(e0, z0, q), C(e0, z0, q + 1), [0, 0, z1]] : [C(e0, z0, q), C(e0, z0, q + 1), C(e1, z1, q + 1), C(e1, z1, q)], gelap); j.balok(C(e0, z0 + 0.05, q), C(Math.max(0.02, e1), z1 + 0.05, q), 0.26, 0.12, { ...gelap, b: B.polos }, false) } const [e, z] = R[0]!; j.bidang([[-e, e, z - 0.2], [e, e, z - 0.2], [e, -e, z - 0.2], [-e, -e, z - 0.2]], cat(0xd8d2c2, 0.35, B.plester)); for (let q = 0; q < 4; q++) { const c = [[-e, -e], [e, -e], [e, e], [-e, e]] as const, p = c[q]!, s = c[(q + 1) % 4]!; j.balok([p[0], p[1], z - 0.15], [s[0], s[1], z - 0.15], 0.14, 0.5, cat(0x3b3634), true) } }
    tajug([[S + 1.4, 3.1], [S * 0.72, 4.5], [4.4, 7.4]])
    t.tiapSisi(kotakRing(-4.2, -4.2, 4.2, 4.2), (L) => t.dinding(0, L, 7, 9, krem, t.jajar(0.4, L - 0.4, 1.1, 0.72, (p, q) => ({ a: p, b: q, z0: 7.6, z1: 8.7, d: 0.2, kaca: kacaTua }))))
    tajug([[5.5, 8.7], [2.6, 10.6], [0, 13.6]])
    j.silinder(0, 0, 13.4, 14.4, 0.12, 0.02, 8, cat(0xc9a13d, 0.2, B.polos, 0.4, 0.7))
    for (let q = 0; q < 4; q++) t.dalam(0, 0, (q * Math.PI) / 2, 0, () => { for (let x = -S + 0.6; x <= S - 0.5; x += (2 * S - 1.2) / 5) for (const e of [-0.16, 0.16]) j.silinder(x + e, -S - 0.2, 0, 3.1, 0.06, 0.06, 8, cat(0xe8e6df, 0.3), false) })
  })
}

/** Kandaga, gedung bundar berhalaman dalam lonjong; atap gentengnya hanya di dua busur, sisanya dak beton. */
export function kandaga(t: Tukang, b: Building) {
  t.di(b.centre[0], b.centre[1], (-14 * Math.PI) / 180)
  const j = t.kulit, R = Math.sqrt(b.area / Math.PI), n = 48, H = 4, L = 4, Z = H * L, krem = cat(0xe3d9c3, 0.5, B.plester), coklat = plester(0x8a5a44), rr = rias(0xe3d9c3, 0x8a5a44, { tiang: 0xe3d9c3, kaca: kacaTua }), a = seeded(b.id % 9973)
  const luar = kelilingi(R, n), dlm = (i: number): Xy => { const g = ((i + 0.5) / n) * TAU; return [Math.cos(g) * 13, Math.sin(g) * 7.6] }
  t.tiapSisi(luar, (l, i) => { const datar = Math.abs(Math.cos(((i + 1) / n) * TAU)) > 0.8; for (let k = 0; k < L; k++) { if (datar && k) tiraiKaca(t, 0, l, k * H, (k + 1) * H, H, 1.6, 2, kacaTua, kusenHitam, 0); else tingkat(t, l, "sirip", rr, { z: k * H, H, i: k, n: L, a, pintu: null }) } j.kotak(0, -0.35, Z - 0.5, l, 0, Z + 0.7, krem, "nk"); for (let k = 1; k < L; k++) j.kotak(0, -0.5, k * H - 0.25, l, 0, k * H + 0.1, coklat, "n") })
  j.silinder(0, 0, -4, 0.02, R + 1.6, R + 1.4, 48, batuGelap, false); j.cincin(0, 0, 0, R - 0.4, R + 1.4, 48, tegel)
  const ring = Array.from({ length: n }, (_, i) => dlm(n - 1 - i))
  t.tiapSisi(ring, (l) => { for (let k = 0; k < L; k++) t.dinding(0, l, k * H, (k + 1) * H, krem, [{ a: 0.12, b: l - 0.12, z0: k * H + 0.9, z1: k * H + 3.2, d: 0.12, kaca: kacaTua, lt: k * H }]) })
  t.kulit.poligon([...ring].reverse(), 0.03, tegel)
  for (let i = 0; i < n; i++) {
    const p = luar[i]!, q = luar[(i + 1) % n]!, u = dlm(i), v = dlm(i + 1), g = ((i + 1) / n) * TAU, genteng = Math.abs(Math.sin(g)) > 0.62
    if (genteng) { const e = (c: Xy, d: Xy, f: number): Xy => [c[0] + (d[0] - c[0]) * f, c[1] + (d[1] - c[1]) * f], P1 = e(p, u, 0.12), Q1 = e(q, v, 0.12), P2 = e(p, u, 0.94), Q2 = e(q, v, 0.94); j.bidang([[p[0], p[1], Z + 0.7], [q[0], q[1], Z + 0.7], [Q1[0], Q1[1], Z + 0.7], [P1[0], P1[1], Z + 0.7]], dakBeton); lereng(t, [[P1[0], P1[1], Z + 0.7], [Q1[0], Q1[1], Z + 0.7], [Q2[0], Q2[1], Z + 2.5], [P2[0], P2[1], Z + 2.5]], cat(0xa96a4d, 0.55, B.genteng, 1)); j.bidang([[P2[0], P2[1], Z + 2.5], [Q2[0], Q2[1], Z + 2.5], [v[0], v[1], Z], [u[0], u[1], Z]], krem) }
    else { j.bidang([[p[0], p[1], Z + 0.7], [q[0], q[1], Z + 0.7], [v[0], v[1], Z + 0.7], [u[0], u[1], Z + 0.7]], dakBeton); j.bidang([[v[0], v[1], Z + 0.7], [u[0], u[1], Z + 0.7], [u[0], u[1], Z - 0.1], [v[0], v[1], Z - 0.1]], krem) }
  }
  t.dalam(0, -R, 0, 0, () => { j.kotak(-6, -4.5, 3.6, 6, 0.4, 4.1, krem, ""); for (const x of [-5.4, 5.4]) j.kotak(x - 0.35, -4.2, -1.5, x + 0.35, -3.5, 3.6, coklat, "k"); j.kotak(-6.4, -4.8, -4, 6.4, 0, 0, tegel, "k"); tulis(j, "KANDAGA", 0, 4.25, 0.9, cat(0x2f5a8c, 0.2), { rata: "tengah", tebal: 0.12, y: -4.4 }) })
}

/** Hall olahraga Bale Santika: dinding putih berjendela atas, atap logam biru yang melengkung landai, sebagian berpanel surya. */
export const hall = (naik: number, H: number, nama: string, surya: boolean) => (t: Tukang, b: Building) => {
  const f = bingkai(t, b), x = f.ex - 0.8, y = f.ny - 0.8, biru = cat(0x4f7fb5, 0.5, B.spandek, 0.7, 0.15), dd = cat(0xe7e8e6, 0.45, B.plester), sej = f.ex >= f.ny ? "x" as const : "y" as const, j = t.kulit
  t.tiapSisi(kotakRing(-x, -y, x, y), (L, i) => {
    const n = Math.max(3, Math.round(L / 6)), s = L / n
    t.dinding(0, L, -3, H, dd, [...t.jajar(0.4, L - 0.4, s, s - 1, (p, q) => ({ a: p, b: q, z0: H - 2.1, z1: H - 0.7, d: 0.16, kaca: { w: 0x5e7480, tirai: 0.1, nyala: 0.8, lantai: 5 }, kusen: { cat: kusenPutih, kolom: 4 }, lt: 0 })), ...(i % 2 === (f.ex >= f.ny ? 1 : 0) ? [{ a: L / 2 - 2.4, b: L / 2 + 2.4, z0: 0.02, z1: 3, d: 0.25, kaca: kacaTua, kusen: { cat: kusenHitam, kolom: 6, baris: [0.74] }, lt: 0 }] : [])])
    for (let k = 0; k <= n; k++) { const u = Math.min(L - 0.25, Math.max(0.25, k * s)); j.kotak(u - 0.25, -0.45, -3, u + 0.25, 0, H, cat(0x5a86b8, 0.4, B.plester), "nk") }
    j.kotak(0, -0.12, 0.9, L, 0, 1.4, cat(0x3f6da5, 0.35), "n")
    if (i % 2 === (f.ex >= f.ny ? 1 : 0)) { j.kotak(L / 2 - 5, -3.2, 3.3, L / 2 + 5, 0, 3.7, cat(0x3f6da5, 0.35), ""); for (const u of [-4.5, 4.5]) j.silinder(L / 2 + u, -2.8, -2, 3.3, 0.16, 0.16, 12, dd); j.kotak(L / 2 - 5.4, -3.6, -3, L / 2 + 5.4, 0, 0, tegel, "k"); tulis(j, nama, L / 2, 4.6, 0.95, cat(0x274d80, 0.2), { rata: "tengah", tebal: 0.1, y: 0 }) }
  })
  atapLengkung(t, -x, -y, x, y, H, naik, sej, biru, dd, 1)
  if (surya) { const p = sej === "x" ? y : x, l = (sej === "x" ? x : y) - 3; t.dalam(0, 0, sej === "x" ? 0 : Math.PI / 2, 0, () => { for (const e of [-0.42, 0, 0.42]) for (let k = 0; k < 5; k++) { const u = -l + (k + 0.1) * (2 * l / 5); panelSurya(t, u, e * p - 2.1, u + (2 * l) / 5 - 2, e * p + 2.1, H + naik * (1 - e * e) - 0.1, 0.08, 1.9) } }) }
}

/** Asrama Bale Padjadjaran: empat lantai krem, menara-menara berwarna di kedua ujung dan tengahnya, atap merah. */
export const asrama = (warna: number, nomor: number) => (t: Tukang, b: Building) => {
  const f = bingkai(t, b), a = seeded(b.id % 1000003), n = 4, H = 3.4, r = rias(0xeee3c2, 0xe0d2a8, { tiang: 0xeee3c2, kaki: batuGelap }), j = t.kulit, X = f.ex >= f.ny, w = plester(warna), merah: Cat = cat(0x9c3a34, 0.5, B.genteng, 1)
  t.tiapSisi(kotakRing(-f.ex, -f.ny, f.ex, f.ny), (L, i) => {
    const panjang = (i % 2 === 0) === X
    for (let k = 0; k < n; k++) tingkat(t, L, panjang ? "jendela" : "ujung", r, { z: k * H, H, i: k, n, a, pintu: i === (X ? 0 : 1) ? L / 2 : null })
    if (!panjang) return
    for (const x of [3.4, L - 3.4]) { j.kotak(x - 1.7, -0.7, -3, x + 1.7, 0, n * H - 0.5, w, "nk"); for (let k = 0; k < n; k++) for (let q = 0; q < 3; q++) { const z = k * H + 0.75 + q * 0.75; if (z < n * H - 1.2) j.kotak(x + 0.2, -0.74, z, x + 1.2, -0.7, z + 0.45, cat(0x26313a, 0.2, B.polos, 0.3), "n") } }
    j.kotak(L / 2 - 3.4, -0.9, 3.4, L / 2 + 3.4, 0, n * H - 0.4, r.dinding, "n"); for (const u of [-1.35, 1.35]) for (const z of [4.4, 8.4]) { t.lembarKaca(L / 2 + u - 1.1, L / 2 + u + 1.1, z, z + 3.1, kacaTua, -0.93, z); t.kusen(L / 2 + u - 1.1, L / 2 + u + 1.1, z, z + 3.1, { cat: kusenHitam, kolom: 2, baris: [0.3, 0.7] }, -0.93) }
    j.kotak(L / 2 - 2.6, -2.6, 2.95, L / 2 + 2.6, 0, 3.25, merah, "")
    if (i === (X ? 0 : 1)) tulis(j, `BALE PADJADJARAN ${nomor}`, L / 2, 7.68, 0.42, cat(0x2a4b73, 0.2), { rata: "tengah", tebal: 0.06, y: -0.9 })
  })
  sunda(t, -f.ex, -f.ny, f.ex, f.ny, n * H, merah, { w: 1.3, curam: 0.46, lis: cat(0x8b3230, 0.4) })
}

/** Tribun Stadion Jati Padjadjaran: undakan kursi biru dan kuning di bawah atap pelana satu arah. */
export function tribun(t: Tukang, b: Building) {
  const r = b.rect; let g = r.angle; if (r.width > r.length) g += Math.PI / 2
  // the seats face west, to the pitch
  if (Math.sin(g) > 0) g += Math.PI
  t.di(r.cx, r.cy, g)
  const j = t.kulit, L = Math.max(r.length, r.width) / 2, D = Math.min(r.length, r.width) / 2, beton = cat(0x9d9a92, 0.6, B.beton), a = seeded(42), besi = cat(0x3e6ea8, 0.35, B.polos, 0.6, 0.3)
  for (let k = 0; k < 9; k++) {
    const y = -D + 1.4 + k * 0.86, z = 0.5 + k * 0.44
    j.kotak(-L, y, -2.5, L, y + (k === 8 ? D * 2 - 1.4 - 8 * 0.86 : 0.88), z, beton, "k")
    for (let x = -L + 0.5; x < L - 0.4; x += 0.56) { if (Math.abs(((x + L) % 13) - 6.5) < 0.7) continue; const w = [0x2f63ad, 0xe2b32c, 0x2f63ad, 0x6f8fb8, 0xe2b32c, 0x2f63ad][Math.floor((x + L) / 6.7) % 6]!; if (a() < 0.96) { t.rinci.kotak(x - 0.22, y + 0.36, z + 0.3, x + 0.22, y + 0.78, z + 0.36, cat(w, 0.4)); t.rinci.kotak(x - 0.22, y + 0.74, z + 0.34, x + 0.22, y + 0.8, z + 0.72, cat(w, 0.4), "k") } }
  }
  j.kotak(-L, -D + 0.9, -2.5, L, -D + 1.4, 1.15, cat(0x2f63ad, 0.45, B.plester), "k"); j.kotak(-L, D - 0.2, 4, L, D, 8.2, cat(0xe3e1d8, 0.5, B.plester))
  for (let x = -L + 0.4; x <= L; x += (2 * L - 0.8) / 6) { j.kotak(x - 0.14, D - 1.1, 0, x + 0.14, D - 0.8, 8.2, besi, "k"); j.balok([x, D - 0.9, 7.9], [x, -D + 0.2, 9.1], 0.16, 0.34, besi); j.balok([x, D - 0.9, 5.4], [x, -D + 5, 8.5], 0.12, 0.16, besi) }
  j.bidang([[-L - 0.6, -D - 0.3, 9.45], [L + 0.6, -D - 0.3, 9.45], [L + 0.6, D + 0.5, 8.2], [-L - 0.6, D + 0.5, 8.2]], cat(0xdfe1df, 0.5, B.spandek)); j.bidang([[-L - 0.6, D + 0.5, 8.1], [L + 0.6, D + 0.5, 8.1], [L + 0.6, -D - 0.3, 9.35], [-L - 0.6, -D - 0.3, 9.35]], cat(0xa9adad, 0.4, B.spandek)); j.balok([-L - 0.6, -D - 0.3, 9.4], [L + 0.6, -D - 0.3, 9.4], 0.12, 0.4, cat(0x2f63ad, 0.35))
}

/** Deret bank dan ATM di gerbang: dua balok merah bersilang di atas segitiga bilah, dan bingkai-bingkai pintu jingga. */
export function bank(t: Tukang, b: Building) {
  const f = bingkai(t, b), X = f.ex >= f.ny, L = (X ? f.ex : f.ny), D = (X ? f.ny : f.ex), j = t.kulit, kuning = cat(0xeadf9f, 0.4, B.plester), merah = cat(0xc4262b, 0.25, B.polos, 0.5), jingga = cat(0xe5561d, 0.25, B.polos, 0.5)
  t.dalam(0, 0, X ? 0 : -Math.PI / 2, 0, () => {
    j.kotak(-L, -D, -3, L, D, 0, tegel, "k")
    t.tiapSisi(kotakRing(-L, -D, L, D), (l, i) => i === 2 ? t.dinding(0, l, 0, 4.6, kuning) : (tiraiKaca(t, 0, l, 0, 3, 3, 1.7, 3, { w: 0x55707a, tirai: 0.1, nyala: 0.9, lantai: 3 }, kusenPutih, 0.02), j.kotak(0, -0.12, 3, l, 0, 4.6, kuning, "nk"), t.rinci.kotak(0, -0.01, 1, l, 0.01, 1.5, cat(0xd9e2e0, 0.2), "n")))
    j.poligon(kotakRing(-L, -D, L, D), 4.6, dakBeton); isiAtap(t, -L, -D, L, D, 4.6, seeded(b.id % 997), { toren: 1, ac: 3 })
    t.dalam(0, -D - 0.5, 0, 0, () => {
      for (const s of [-1, 1]) { j.balok([s * 4.9, 0, 0.1], [s * 1.35, 0, 3.4], 0.3, 0.42, merah); j.balok([s * 1.35, 0, 3.4], [-s * 0.75, 0, 9.4], 0.3, 0.42, merah) }
      for (let z = 0.3; z < 6.6; z += 0.24) { const w = z < 3.4 ? 4.9 - ((z - 0.1) / 3.3) * 3.55 : 1.35 * (1 - (z - 3.4) / 3.6); j.kotak(-w, -0.04, z, w, 0.04, z + 0.09, cat(0x4d5253, 0.3, B.polos, 0.5, 0.4), "") }
      for (const s of [-1, 1]) if (L > 8) { const x = s * 7.2; if (Math.abs(x) + 1.8 < L) { j.balok([x - 1.75, 0, 0], [x - 1.35, 0, 3.7], 0.3, 0.7, jingga); j.balok([x + 1.75, 0, 0], [x + 1.35, 0, 3.7], 0.3, 0.7, jingga); j.kotak(x - 1.75, -0.16, 3.1, x + 1.75, 0.16, 3.9, jingga, "") } }
    })
    ;[0x20356e, 0xe9eef2, 0xd9a52a, 0x1f4f97].forEach((w, i) => { const x = -L + ((i + 0.5) * 2 * L) / 4; if (Math.abs(x) > 1.2) j.kotak(x - 1.5, -D - 0.2, 3.45, x + 1.5, -D - 0.12, 4.25, cat(w, 0.2), "n") })
  })
}

/** Gedung Multimedia Faperta: segi delapan beratap genteng merah. */
export function delapan(t: Tukang, b: Building) {
  t.di(b.centre[0], b.centre[1], b.rect.angle + Math.PI / 8)
  const j = t.kulit, R = Math.sqrt(b.area / 2.83), ring = kelilingi(R - 0.6, 8), g = cat(0xb4573f, 0.5, B.genteng, 1), a = seeded(b.id % 997), r = rias(0xe9e0c8, 0xb9704f)
  t.tiapSisi(ring, (l, i) => { for (let k = 0; k < 2; k++) tingkat(t, l, "pita", r, { z: k * 3.7, H: 3.7, i: k, n: 2, a, pintu: i === 5 ? l / 2 : null }) })
  const c = kelilingi(R + 1, 8)
  c.forEach((p, i) => { const q = c[(i + 1) % 8]!; lereng(t, [[p[0], p[1], 7], [q[0], q[1], 7], [q[0] * 0.09, q[1] * 0.09, 11.6], [p[0] * 0.09, p[1] * 0.09, 11.6]], g); j.balok([p[0], p[1], 7.05], [p[0] * 0.09, p[1] * 0.09, 11.65], 0.28, 0.14, { ...g, b: B.polos }, false); j.balok([p[0], p[1], 6.9], [q[0], q[1], 6.9], 0.13, 0.3, cat(0x5b4b41, 0.35, B.papan), true) })
  j.poligon([...c].reverse(), 6.85, cat(0xd8d2c2, 0.35, B.plester), true); j.silinder(0, 0, 11.4, 12.3, 1, 0.1, 8, { ...g, b: B.polos })
}
