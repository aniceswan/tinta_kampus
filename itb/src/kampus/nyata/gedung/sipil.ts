/**
 * Rumpun Teknik Sipil di selatan Fisika: sayap tengah, sayap panjang yang bersambung dengan himpunannya (HMS), sayap
 * selatan beratap kembar, gudang Pengembangan SDA, dan bangunan putih di timurnya.
 *
 * Denah atapnya dari ortofoto 2016/17 dan citra 2024; tingginya ditaksir dari condong citra satelit (±1 m). Tidak ada foto
 * dari dekat: dinding, jendela, dan serambinya karangan yang mengikuti Fisika. Tinggi dihitung dari lantainya masing-masing.
 */
import { seeded } from "../../geo.ts"
import { tulis } from "../huruf.ts"
import { lereng, sirap } from "./gunungan.ts"
import { naunganCincin, persegi } from "./naungan-cincin.ts"
import { atapTanduk, bubungan } from "./tanduk.ts"
import { B, type Cat, type Kaca, type Lubang, type Tukang } from "./tukang.ts"

const A = 0.028
const krem: Cat = { b: B.plester, w: 0xded7c2, k: 0.45 }, putih: Cat = { b: B.plester, w: 0xe6e3d9, k: 0.42 }, hitam: Cat = { b: B.papan, w: 0x221e1c, k: 0.2, r: 0.85 }, lis: Cat = { b: B.papan, w: 0x2b2522, k: 0.25 }, langit: Cat = { b: B.papan, w: 0xa79c86, k: 0.35 }, langitGelap: Cat = { b: B.papan, w: 0x46403b, k: 0.3 }, pintu: Cat = { b: B.papan, w: 0x3a2c25, k: 0.25 }
const batu: Cat = { b: B.batukali, w: 0x746e65, k: 0.5 }, lantai: Cat = { b: B.keramik, w: 0x8f887c, k: 0.5 }, bubung: Cat = { b: B.polos, w: 0xa56c5c, k: 0.4, r: 1 }, pipa: Cat = { b: B.polos, w: 0xd4cfc0, k: 0.45, r: 0.8 }, baja: Cat = { b: B.polos, w: 0xd2d2cc, k: 0.35, r: 0.6 }
const atap = sirap(0x554b46, 0.5), sengHijau: Cat = { b: B.spandek, w: 0x86a08c, k: 0.5, r: 0.85 }, sengPutih: Cat = { b: B.spandek, w: 0xe3e5e4, k: 0.4, r: 0.75 }, sengAbu: Cat = { b: B.spandek, w: 0x9a9a96, k: 0.55, r: 0.85 }
const kaca: Kaca = { w: 0x93a09c, tirai: 0.4, nyala: 0.35, lantai: 3.4 }

interface Atap {
  /** Ujung bubungan (barat, timur) dan ordinatnya. */
  readonly r: readonly [number, number, number]
  /** Garis patah dan tepi atap: barat, timur, selatan, utara. */
  readonly p: readonly [number, number, number, number]
  readonly e: readonly [number, number, number, number]
  /** Tinggi bubungan, patahan, dan tepinya di atas lantai. */
  readonly z: readonly [number, number, number]
  readonly tanpa?: string
}
interface Badan { readonly c: readonly [number, number]; readonly atap: ReadonlyArray<Atap>; /** Dinding: barat, timur, selatan, utara. */ readonly d: readonly [number, number, number, number]; readonly serambi: ReadonlyArray<"s" | "n">; readonly benih: number }

/** Lereng datar bertepi, dilihat dari atas dan dari bawah, dengan papan di kedua ujung rendah dan tingginya. */
function emperan(t: Tukang, u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, c: Cat) {
  lereng(t, [[u0, v0, z0], [u1, v0, z0], [u1, v1, z1], [u0, v1, z1]], c); lereng(t, [[u0, v0, z0 - 0.06], [u1, v0, z0 - 0.06], [u1, v1, z1 - 0.06], [u0, v1, z1 - 0.06]], langitGelap, true)
  for (const [v, z] of [[v0, z0], [v1, z1]] as const) t.kulit.balok([u0, v, z - 0.08], [u1, v, z - 0.08], 0.07, 0.19, lis, true); for (const u of [u0, u1]) t.kulit.balok([u, v0, z0 - 0.08], [u, v1, z1 - 0.08], 0.07, 0.19, lis, true)
}
/** Dinding satu lantai: kaki batu, jendela kayu gelap berkepala papan, pintu ganda, lubang angin di bawah teritis. */
function dinding(t: Tukang, L: number, h: number, a: () => number, cat: Cat) {
  const n = Math.max(1, Math.round(L / 3.4)), m = L / n, l: Array<Lubang> = [], kecil: Array<Lubang> = []
  for (let k = 0; k < n; k++) {
    const c = (k + 0.5) * m
    if (n > 2 && k % 5 === 2) l.push({ a: c - 0.85, b: c + 0.85, z0: 0, z1: 2.35, d: 0.18, pintu, kusen: { cat: hitam, l: 0.11, kolom: 2, baris: [0.82] } }); else l.push({ a: c - 1.15, b: c + 1.15, z0: 0.85, z1: 2.35, d: 0.14, kaca, kusen: { cat: hitam, l: 0.1, b: 0.05, kolom: 4, baris: [0.7] }, lt: 0 })
    kecil.push({ a: c - 1.1, b: c + 1.1, z0: 2.78, z1: 3.12, d: 0.06, kaca, kusen: { cat: hitam, l: 0.06, kolom: 5 }, lt: 0 })
  }
  t.dinding(0, L, -1, 2.6, cat, l); t.dinding(0, L, 2.6, h, cat, kecil)
  for (const q of l) { t.kulit.kotak(q.a - 0.14, -0.1, q.z1, q.b + 0.14, 0, q.z1 + 0.14, hitam, "n"); if (!q.pintu) t.kulit.kotak(q.a - 0.06, -0.09, q.z0 - 0.09, q.b + 0.06, 0, q.z0, hitam, "n") }
  t.kulit.kotak(-0.05, -0.08, -1, L + 0.05, 0, 0.55, batu, "nk"); for (const q of l) if (q.pintu) t.kulit.kotak(q.a - 0.05, -0.1, -0.02, q.b + 0.05, -0.07, 0.56, pintu, "n")
  for (let k = 0; k <= n; k++) t.kulit.kotak(k * m - 0.07, -0.06, 0.55, k * m + 0.07, 0, h, hitam, "nk")
  for (let k = 0; k < L / 9; k++) if (a() < 0.7) t.ac(1.2 + a() * Math.max(0.1, L - 2.4), 0.1, -0.04, true)
}
function badan(t: Tukang, b: Badan, isi?: () => void) {
  const a = seeded(b.benih), [d0, d1, s, n] = b.d, luar = b.atap.reduce((q, x) => [Math.min(q[0]!, x.e[0]), Math.max(q[1]!, x.e[1]), Math.min(q[2]!, x.e[2]), Math.max(q[3]!, x.e[3])], [99, -99, 99, -99]), zt = Math.min(...b.atap.map((x) => x.z[2]))
  t.di(b.c[0], b.c[1], A, 0); t.naungi(naunganCincin(b.c[0], b.c[1], A, t.alas, [{ ring: persegi(luar[0]!, luar[1]!, luar[2]!, luar[3]!), z: zt + t.alas, naik: 0.4 }]))
  for (const g of b.atap) {
    const [r0, r1, v] = g.r, [zr, zp, ze] = g.z, zk = zr - 0.75
    t.dalam(0, v, 0, 0, () => atapTanduk(t, { tanduk: [r0, r1, zr, 0.4], kaki: [Math.max(r0 + 0.55, g.p[0] + 0.25), Math.min(r1 - 0.55, g.p[1] - 0.25), zk], ekor: [0.45, zk - 0.25], patah: [g.p[0], g.p[1], g.p[2] - v, g.p[3] - v, zp], tepi: [g.e[0], g.e[1], g.e[2] - v, g.e[3] - v, ze], atap, jurai: bubung, lebarJurai: 0.45, bubung, lis, langit, masuk: 3, plafon: langitGelap, ...(g.tanpa ? { tanpa: g.tanpa } : {}) }))
  }
  t.tiapSisi([[d0, s], [d1, s], [d1, n], [d0, n]], (L, i) => dinding(t, L, zt - 0.07 + 0.42 * Math.min(3, Math.max(0.3, [s - luar[2]!, luar[1]! - d1, luar[3]! - n, d0 - luar[0]!][i]!)), a, b.benih % 2 ? krem : putih))
  for (const q of b.serambi) {
    const y = q === "s" ? s : n, tepi = q === "s" ? luar[2]! + 0.45 : luar[3]! - 0.45, y0 = Math.min(y, tepi - 0.15), y1 = Math.max(y, tepi + 0.15), m = Math.round((d1 - d0) / 3.4)
    t.kulit.kotak(d0, y0, -1, d1, y1, -0.03, lantai, "k"); for (let k = 0; k <= m; k++) { const x = d0 + 0.3 + ((d1 - d0 - 0.6) * k) / m; t.kolomBatu(x, tepi, -0.6, zt - 0.32, 0.27, 0.24, 0x77726a, 1.7); t.kulit.kotak(x - 0.09, tepi - 0.09, zt - 0.34, x + 0.09, tepi + 0.09, zt + 0.02, hitam, "ak") }
    t.kulit.balok([d0, tepi, zt - 0.1], [d1, tepi, zt - 0.1], 0.11, 0.15, hitam, true)
    for (let k = 0; k < m / 4; k++) { const x = d0 + 2.6 + a() * (d1 - d0 - 5.2), z = y + (q === "s" ? -0.42 : 0.42); t.rinci.kotak(x, z - 0.18, 0.4, x + 1.5, z + 0.18, 0.45, { b: B.kayu, w: 0x86603f, k: 0.3 }, ""); for (const e of [0.1, 1.33]) t.rinci.kotak(x + e, z - 0.15, -0.03, x + e + 0.07, z + 0.15, 0.4, hitam, "ak") }
  }
  isi?.(); t.naungi(null); t.di(0, 0)
}
/** Papan nama kayu gelap berhuruf krem, menghadap -y bingkainya. */
const papan = (t: Tukang, x: number, y: number, putar: number, z: number, teks: string, tinggi: number, w: number) => t.dalam(x, y, putar, 0, () => { t.kulit.kotak(-w, -0.06, z - 0.1, w, 0, z + tinggi + 0.12, { b: B.papan, w: 0x33291f, k: 0.25 }, ""); tulis(t.kulit, teks, 0, z, tinggi, { b: B.polos, w: 0xe2dac2, k: 0.2 }, { font: "serif", rata: "tengah", tebal: 0.025, y: -0.07, renggang: 0.05 }) })

/** Sayap tengah, di selatan gedung sudut Fisika. */
export const sipilTengah = (t: Tukang) => badan(t, { c: [-163.2, -63.2], atap: [{ r: [-13.4, 13.4, -0.3], p: [-13, 14.2, -3.1, 2.5], e: [-18.8, 18.8, -6.6, 6.9], z: [8.4, 5, 3.15] }], d: [-17.2, 17.2, -4.1, 5.4], serambi: ["s"], benih: 851 })
/** Sayap panjang; ujung baratnya bertemu atap himpunannya di talang jurai. */
export const sipilPanjang = (t: Tukang) => badan(t, { c: [-117.3, -84.6], atap: [{ r: [-29.6, 29.3, 0], p: [-29, 28.6, -3.3, 2.9], e: [-35, 35, -7.4, 7.4], z: [9.1, 5.1, 3.2], tanpa: "b" }], d: [-35, 33.4, -4.9, 5.8], serambi: ["s"], benih: 853 }, () => {
  emperan(t, -35, 34.6, -8.7, -7.2, 2.75, 3.05, sengHijau); for (let u = -34; u < 34; u += 4.2) t.kulit.silinder(u, -8.5, -1, 2.72, 0.05, 0.05, 8, baja, false)
  papan(t, 34.95 - 1.55, 0.4, Math.PI / 2, 2.5, "TEKNIK SIPIL", 0.24, 1.5); t.kulit.balok([-35, -7.4, 3.24], [-35, 7.4, 3.24], 0.32, 0.1, pipa, true)
})
export const himpunanSipil = (t: Tukang) => badan(t, { c: [-166.3, -86.4], atap: [{ r: [-8.8, 8.8, 0.4], p: [-8.4, 8.4, -2.7, 3.4], e: [-13.9, 13.9, -7.7, 7.7], z: [8.9, 5.1, 3.2], tanpa: "t" }], d: [-12.2, 13.9, -5.2, 6.1], serambi: ["s"], benih: 854 }, () => {
  emperan(t, -16.4, 13.9, -8.9, -7.5, 2.75, 3.05, sengHijau); emperan(t, -16.4, -13.9, -7.5, 4.6, 2.95, 2.95, sengAbu); for (const v of [-8.6, -4, 0.4, 4.4]) t.kulit.silinder(-16.2, v, -1, 2.8, 0.05, 0.05, 8, baja, false)
  papan(t, -12.25, 0.2, -Math.PI / 2, 2.45, "HIMPUNAN MAHASISWA SIPIL", 0.21, 2.6)
})
/** Sayap selatan: dua atap besar yang bertemu di talang jurai putih di tengahnya. */
export const sipilSelatan = (t: Tukang) => badan(t, { c: [-125.8, -109], atap: [{ r: [-39, 0.6, 0.4], p: [-38.2, -0.6, -3.4, 2.9], e: [-45.4, 4.2, -8.4, 8.2], z: [10.4, 6.6, 3.5], tanpa: "t" }, { r: [9.2, 38.8, 0.3], p: [9.9, 38.2, -3, 3.1], e: [4.2, 45.4, -8.4, 8.2], z: [10.4, 6.6, 3.5], tanpa: "b" }], d: [-43.6, 43.6, -5.6, 6.4], serambi: ["s"], benih: 857 }, () => { t.kulit.balok([4.2, -8.4, 3.56], [4.2, 8.2, 3.56], 0.34, 0.1, { b: B.polos, w: 0xd9d8d2, k: 0.45, r: 0.8 }, true) })

/** Gudang pelana kelabu "Pengembangan Sumber Daya Air", kanopi putih panjang di selatannya, atap datar di utara sayap tengah. */
export function gudangAir(t: Tukang) {
  const a = seeded(859), U = 25.6, R = 6.9, E = 3.5, n = 7.1, s = -7.1
  t.di(-118.8, -57.4, A, 0); t.naungi(naunganCincin(-118.8, -57.4, A, t.alas, [{ ring: persegi(-U, U, s, n), z: E + t.alas, naik: 0.3 }]))
  const abu = sirap(0x62605c, 0.5); lereng(t, [[-U, s, E], [U, s, E], [U, 0, R], [-U, 0, R]], abu); lereng(t, [[U, n, E], [-U, n, E], [-U, 0, R], [U, 0, R]], abu); lereng(t, [[-U, s, E - 0.14], [U, s, E - 0.14], [U, 0, R - 0.14], [-U, 0, R - 0.14]], langitGelap, true); lereng(t, [[U, n, E - 0.14], [-U, n, E - 0.14], [-U, 0, R - 0.14], [U, 0, R - 0.14]], langitGelap, true)
  bubungan(t, [[-U - 0.1, 0, R], [U + 0.1, 0, R]], bubung, bubung); for (const e of [-U, U]) for (const v of [s, n]) t.kulit.balok([e, v, E - 0.06], [e, 0, R - 0.06], 0.08, 0.24, lis, true); for (const v of [s, n]) t.kulit.balok([-U, v, E - 0.08], [U, v, E - 0.08], 0.08, 0.2, lis, true)
  t.tiapSisi([[-24.6, -6.1], [24.6, -6.1], [24.6, 6.1], [-24.6, 6.1]], (L, i) => { dinding(t, L, 3.85, a, i % 2 ? krem : putih); if (i % 2) t.kulit.bidang([[0, 0, 3.8], [L, 0, 3.8], [L / 2, 0, R - 0.2]], krem) })
  emperan(t, -11.8, 11.6, -10.4, -6.6, 2.75, 3.1, sengPutih); emperan(t, -24.6, -11.8, -10.5, -6.6, 2.7, 3.1, sirap(0x5b524c, 0.5)); for (let u = -24.2; u < 12; u += 3.95) t.kulit.silinder(u, -10.2, -1, 2.72, 0.055, 0.055, 10, baja, false); t.kulit.kotak(-24.6, -10.4, -1, 11.6, -6.1, -0.03, lantai, "k")
  papan(t, 24.68, 0, Math.PI / 2, 2.6, "PENGEMBANGAN SUMBER DAYA AIR", 0.2, 2.6)
  // north of the middle wing: a flat grey sheet roof and its yellowed clear sheets
  emperan(t, -56.6, -31.4, 3.6, 13.2, 3.2, 3.5, sengAbu); emperan(t, -31.2, -26.2, 3.8, 12, 3, 3.25, { b: B.spandek, w: 0xd8cf8a, k: 0.45, r: 0.6 }); t.tiapSisi([[-56, 4.1], [-31.8, 4.1], [-31.8, 12.7], [-56, 12.7]], (L) => dinding(t, L, 3.2, a, putih)); for (const u of [-30.9, -26.5]) for (const v of [4.2, 11.7]) t.kulit.silinder(u, v, -1, 3, 0.055, 0.055, 10, baja, false)
  t.naungi(null); t.di(0, 0)
}
/** Bangunan putih beratap datar di ujung timur, dan selasar kelabu di sisi jalannya. */
export function rumahPutih(t: Tukang) {
  const a = seeded(863); t.di(-88.6, -56.6, A, 0); t.naungi(naunganCincin(-88.6, -56.6, A, t.alas, [{ ring: persegi(-4, 3.8, -6.5, 9.4), z: 3.3 + t.alas, naik: 0 }]))
  t.pelat([[-4, -6.2], [3.8, -6.2], [3.8, 3.6], [-4, 3.6]], 3.25, 3.5, { b: B.dak, w: 0xe6e8e7, k: 0.4 }, putih, langit); t.pelat([[-1.4, 3.8], [3.8, 3.8], [3.8, 7], [-1.4, 7]], 2.9, 3.1, { b: B.dak, w: 0xdfe2e1, k: 0.4 }, putih, langit)
  t.tiapSisi([[-3.6, -5.8], [3.4, -5.8], [3.4, 3.2], [-3.6, 3.2]], (L) => dinding(t, L, 3.25, a, putih)); t.tiapSisi([[-1, 3.2], [3.4, 3.2], [3.4, 6.6], [-1, 6.6]], (L, i) => { if (i) dinding(t, L, 2.9, a, krem) })
  t.kulit.silinder(1.8, -3.4, 3.5, 4.9, 0.55, 0.55, 20, { b: B.polos, w: 0xd9752f, k: 0.3, r: 0.6 }); t.kulit.silinder(1.8, -3.4, 4.9, 5.05, 0.55, 0.2, 20, { b: B.polos, w: 0xd9752f, k: 0.3, r: 0.6 })
  emperan(t, 4, 6.7, -8, 12, 2.75, 2.85, sengAbu); for (let v = -7.6; v < 12; v += 3.8) for (const u of [4.25, 6.45]) t.kulit.silinder(u, v, -1, 2.72, 0.055, 0.055, 10, baja, false); t.kulit.kotak(4, -8, -1, 6.7, 12, -0.12, lantai, "k")
  t.naungi(null); t.di(0, 0)
}
