/**
 * Rumpun Fisika di antara Jalan III dan Teknik Sipil: kepala utara berpapan "FISIKA" dengan sayap barat dan utaranya, sayap
 * timur, sayap selatan, paviliun limas di halaman dalam, dan gedung sudut barat laut berserambi batu kali.
 *
 * Denah atapnya dari ortofoto 2016/17 dan citra 2024; tinggi, jendela, panel, dan warna muka utara dan timurnya dari tiga
 * foto (kameranya dihitung balik). Dinding halaman dalam, muka selatan, dan sisi blok selatan tidak tampak di gambar mana
 * pun: isinya mengikuti muka yang tampak. Bingkai: u ke timur, v ke utara dari titik (-120, -15); tinggi mutlak di atas DATUM.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { tulis } from "../huruf.ts"
import type { V3 } from "../jaring.ts"
import { lereng, sirap } from "./gunungan.ts"
import { naunganCincin, persegi } from "./naungan-cincin.ts"
import { atapTanduk, bubungan, emper, hadap, jurai } from "./tanduk.ts"
import { B, type Cat, type Kaca, type Kusen, type Lubang, type Tukang } from "./tukang.ts"

const PI = Math.PI, BINGKAI = { x: -120, y: -15, arah: 0.028 } as const
const krem: Cat = { b: B.plester, w: 0xddd5bd, k: 0.42 }, kremPanel: Cat = { b: B.plester, w: 0xd9d1b9, k: 0.35 }, hijauMuda: Cat = { b: B.plester, w: 0xc3d6c4, k: 0.4 }, oker: Cat = { b: B.plester, w: 0xb39a66, k: 0.5 }
const hitam: Cat = { b: B.papan, w: 0x1f1c1b, k: 0.18, r: 0.8 }, lis: Cat = { b: B.papan, w: 0x262120, k: 0.2 }, langit: Cat = { b: B.papan, w: 0xb7ad96, k: 0.3 }, langitGelap: Cat = { b: B.papan, w: 0x46403b, k: 0.3 }, pintu: Cat = { b: B.papan, w: 0x2a2523, k: 0.2 }
const merah: Cat = { b: B.polos, w: 0x9a4644, k: 0.35, r: 0.85 }, merahBata: Cat = { b: B.polos, w: 0x96544a, k: 0.35, r: 0.7 }
const atapTua = sirap(0x6b5f56, 0.5), atapBatu = sirap(0x67696c, 0.3)
const batu: Cat = { b: B.batukali, w: 0x6d675f, k: 0.5 }, dado: Cat = { b: B.batubelah, w: 0x55524e, k: 0.45 }, lantai: Cat = { b: B.keramik, w: 0x8b857b, k: 0.45 }, beton: Cat = { b: B.beton, w: 0x9f988b, k: 0.6 }, dak: Cat = { b: B.dak, w: 0x8d8b86, k: 0.6 }
const sengHijau: Cat = { b: B.spandek, w: 0x8fa792, k: 0.5, r: 0.8 }, sengTua: Cat = { b: B.spandek, w: 0x4d6350, k: 0.5, r: 0.85 }, sengKrem: Cat = { b: B.spandek, w: 0xcfc6ac, k: 0.5, r: 0.85 }, baja: Cat = { b: B.polos, w: 0xb9b8b0, k: 0.4, r: 0.6 }, pipa: Cat = { b: B.polos, w: 0xd4cfc0, k: 0.45, r: 0.8 }
const kaca: Kaca = { w: 0x8f9a9a, tirai: 0.35, nyala: 0.35, lantai: 3.6 }
/** Lantai dalam semua gedungnya, dan tinggi lantai atas gedung sudut. */
const F = 5.95, F2 = 10.3
const kotakan = (u0: number, u1: number, v0: number, v1: number): Array<Xy> => [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]
const di = (t: Tukang) => t.di(BINGKAI.x, BINGKAI.y, BINGKAI.arah, -t.alas)
const naungan = (t: Tukang, c: ReadonlyArray<{ ring: ReadonlyArray<Xy>; z: number; naik: number }>) => t.naungi(naunganCincin(BINGKAI.x, BINGKAI.y, BINGKAI.arah, t.alas, c))

/** Penyangga siku hitam dari dinding (bidang y = 0, keluar ke -y) ke tepi atap. */
function siku(t: Tukang, x: number, z: number, l: number, turun = 1.15) {
  t.kulit.balok([x, -0.05, z - turun - 0.35], [x, -0.05, z + 0.05], 0.13, 0.1, hitam, true); t.kulit.balok([x, -0.04, z - turun], [x, -l, z], 0.12, 0.15, hitam, true)
}
/** Jendela kayu hitam berkisi; `palang` papan kepala yang lebih lebar dari jendelanya. */
function jendela(a: number, b: number, z0: number, z1: number, kolom: number, baris: ReadonlyArray<number>, lt = F, d = 0.12): Lubang {
  const k: Kusen = { cat: hitam, l: 0.12, b: 0.06, kolom, baris: [...baris] }
  return { a, b, z0, z1, d, kaca, kusen: k, lt }
}
const palang = (t: Tukang, l: Lubang) => { t.kulit.kotak(l.a - 0.16, -0.12, l.z1 - 0.02, l.b + 0.16, 0, l.z1 + 0.14, hitam, "n"); t.kulit.kotak(l.a - 0.08, -0.1, l.z0 - 0.09, l.b + 0.08, 0, l.z0 + 0.02, hitam, "n") }

/** Panel cetakan setinggi dinding bawah: bingkai, anak panel, dan hiasan bujur sangkar di puncaknya. */
function panel(t: Tukang, a: number, b: number, z0: number, z1: number, anak: ReadonlyArray<readonly [number, number]>) {
  const j = t.kulit, bingkai = (x0: number, x1: number, y0: number, y1: number, d: number, l: number) => { j.kotak(x0, -d, y0, x0 + l, 0, y1, kremPanel, "nk"); j.kotak(x1 - l, -d, y0, x1, 0, y1, kremPanel, "nk"); j.kotak(x0 + l, -d, y1 - l, x1 - l, 0, y1, kremPanel, "nbt") }
  bingkai(a, b, z0, z1, 0.06, 0.09)
  for (const [y0, y1] of anak) { bingkai(a + 0.17, b - 0.17, y0, y1, 0.035, 0.05); j.kotak(a + 0.22, -0.035, y0, b - 0.22, 0, y0 + 0.05, kremPanel, "nbt") }
  const x = (a + b) / 2, z = z1 - 0.3; t.rinci.kotak(x - 0.13, -0.04, z - 0.13, x + 0.13, 0, z + 0.13, { b: B.polos, w: 0x8b7f66, k: 0.4 }, "n"); t.rinci.dalam(x, -0.05, z, 0.1, 12, kremPanel, 0.045); for (const s of [-1, 1]) t.rinci.balok([x - 0.09, -0.05, z - s * 0.09], [x + 0.09, -0.05, z + s * 0.09], 0.02, 0.03, kremPanel, true)
}

/** Dinding satu sisi sayap satu lantai yang tinggi: jendela dan pintu di bawah, jendela kecil hitam di bawah teritis. */
function dindingSayap(t: Tukang, L: number, z1: number, a: () => number, atas: Cat = krem, bawah: Cat = krem) {
  const n = Math.max(1, Math.round(L / 3.3)), m = L / n, lubang: Array<Lubang> = [], kecil: Array<Lubang> = []
  for (let k = 0; k < n; k++) {
    const x = k * m, tengah = x + m / 2
    if (n > 2 && k % 5 === 2) lubang.push({ a: tengah - 0.85, b: tengah + 0.85, z0: F, z1: F + 2.35, d: 0.18, pintu, kusen: { cat: hitam, l: 0.12, kolom: 2, baris: [0.82] } }); else lubang.push(jendela(tengah - 1.05, tengah + 1.05, F + 0.85, F + 2.35, 3, [0.68]))
    if (k % 2 === 0 || n < 3) kecil.push(jendela(tengah - 0.9, tengah + 0.9, 8.78, 9.86, 3, [], 8))
  }
  t.dinding(0, L, 4.3, 8.62, bawah, lubang); t.dinding(0, L, 8.62, z1, atas, kecil); for (const q of [...lubang, ...kecil]) if (!q.pintu) palang(t, q)
  t.kulit.kotak(-0.05, -0.08, 4.3, L + 0.05, 0, F - 0.02, batu, "nk"); t.kulit.kotak(-0.03, -0.05, 8.52, L + 0.03, 0, 8.64, hitam, "nk")
  for (let k = 0; k < L / 9; k++) if (a() < 0.7) t.ac(1.2 + a() * Math.max(0.1, L - 2.4), F + 0.12, -0.04, true)
  if (L > 8) for (const x of [0.35, L - 0.35]) t.talang(x, 5, z1 - 0.2, -0.14, pipa)
}

/** Kepala utara: dinding krem berpanel cetakan, tiga jendela tinggi, papan nama, dan serambi kecil di sudut tenggaranya. */
function kepala(t: Tukang) {
  t.dalam(0, 22.05, 0, 0, () => atapTanduk(t, { tanduk: [-33.2, -26.1, 17.9, 0.5], kaki: [-32, -27.3, 16.66], ekor: [0.75, 16.1], patah: [-34.3, -25.2, -2.85, 2.6, 14], tepi: [-39.25, -20.1, -7.95, 8, 11.82], atap: atapTua, jurai: merah, lebarJurai: 0.5, bubung: merah, lis, langit, masuk: 1.9, plafon: langitGelap }))
  // the curved timber tusks above the hood
  for (const [u, e] of [[-26.1, 1], [-33.2, -1]] as const) t.kulit.pipa(Array.from({ length: 6 }, (_, i): V3 => { const f = i / 5; return [u + e * (0.05 + 0.22 * Math.sin(f * 2.2)) - e * 0.12 * f * f, 22.05, 18.3 + 0.62 * f] }), (i) => 0.13 - i * 0.021, 8, lis)
  const x = (v: number) => v - 15.8
  t.dalam(-22.19, 15.8, PI / 2, 0, () => {
    const L = 12.36, atas = [[16.48, 18.25, 2], [19.49, 21.3, 2], [22.52, 24.29, 2]].map(([a, b, k]) => jendela(x(a!), x(b!), 9.3, 11.36, k!, [0.25, 0.5, 0.75], 8.8)), sudut = jendela(x(25.56), x(27.3), 10.7, 11.92, 2, [0.5], 8.8), kecil = jendela(x(26.87), x(27.45), 7.86, 8.77, 1, [], 7)
    t.dinding(0, L, 4.6, 12.7, krem, [...atas, sudut, kecil, { a: 1.2, b: 2.95, z0: F, z1: F + 2.05, d: 0.35, pintu, kusen: { cat: hitam, l: 0.12, kolom: 2 } }, jendela(3.6, 5.5, F + 0.75, F + 2.02, 3, [])])
    for (const q of [...atas, sudut]) palang(t, q)
    t.kulit.kotak(x(18.3), -0.08, 10.98, x(19.45), 0, 11.22, hitam, "n"); t.kulit.kotak(x(21.35), -0.08, 9.2, x(22.47), 0, 9.42, hitam, "n"); t.kulit.kotak(x(21.35), -0.04, 11.05, x(22.47), 0, 11.14, kremPanel, "n")
    // the slightly raised corner bay with the name board
    t.kulit.kotak(x(25.1), -0.05, 10.5, L + 0.04, 0, 10.6, kremPanel, "n"); t.kulit.kotak(x(25.1), -0.05, F + 0.3, x(25.17), 0, 10.5, kremPanel, "nk")
    t.kulit.kotak(x(25.73), -0.09, 9.75, x(27.02), 0, 10.1, { b: B.polos, w: 0x26302b, k: 0.15, r: 0.7 }, "n"); tulis(t.kulit, "FISIKA", x(26.375), 9.83, 0.2, { b: B.polos, w: 0xc9c6b4, k: 0.15 }, { font: "serif", rata: "tengah", tebal: 0.025, y: -0.09, renggang: 0.13 })
    panel(t, x(25.22), x(26.05), 6.2, 9.37, [[7.57, 8.86], [6.3, 7.45]]); panel(t, x(26.7), x(27.53), 6.2, 9.37, [[6.3, 7.6]]); panel(t, x(22.3), x(23.07), 6.2, 8.4, [[6.3, 7.8]]); panel(t, x(23.71), x(24.5), 6.2, 8.4, [[7.6, 8.02 - 0.12], [6.3, 7.5]])
    t.rinci.balok([x(27.85), -0.05, 8.1], [x(27.85), -0.05, 9.3], 0.05, 0.05, hitam, true); t.talang(x(21.95), 5.4, 9.1, -0.12, pipa); t.ac(x(20.9), 8.32, -0.04, true)
    t.kulit.kotak(-0.05, -0.12, 4.6, L + 0.1, 0, 6.15, batu, "nk"); t.kulit.kotak(-0.05, -0.14, 6.13, L + 0.12, 0, 6.2, kremPanel, "nk")
    for (const s of [0.3, 6.1, 11.9]) siku(t, s, 11.72, 1.7, 0.95)
    // low green sheet roof over the side door, on river-stone posts
    lereng(t, [[-2.6, -2.9, 8.02], [x(22), -2.9, 8.02], [x(22), 0, 8.62], [-2.6, 0, 8.62]], sengHijau); lereng(t, [[-2.6, -2.9, 7.95], [x(22), -2.9, 7.95], [x(22), 0, 8.55], [-2.6, 0, 8.55]], langitGelap, true); hadap(t.kulit, [[-2.6, -2.92, 7.8], [x(22), -2.92, 7.8], [x(22), -2.92, 8.05], [-2.6, -2.92, 8.05]], { b: B.papan, w: 0x5d3a2c, k: 0.3 }, 0, -1, 0); t.kulit.balok([x(22), -2.92, 7.93], [x(22), 0, 8.53], 0.06, 0.24, { b: B.papan, w: 0x5d3a2c, k: 0.3 }, true)
    for (const s of [0.4, 3.1, 5.8]) t.kolomBatu(s, -2.55, 5, 7.86, 0.27, 0.25, 0x77726a, 1.7); t.kulit.kotak(-2.6, -2.95, 4.8, x(22), 0, F - 0.1, lantai, "bk")
  })
  t.dalam(-22.19, 28.16, PI, 0, () => {
    const L = 15.11, p = (a: number, b: number): Lubang => ({ a, b, z0: F - 0.05, z1: 8.7, d: 0.2, pintu, kusen: { cat: hitam, l: 0.13, kolom: 2, baris: [0.75] } })
    t.dinding(0, L, 4.6, 12.7, krem, [p(3.1, 4.8), p(10.2, 11.9)]); for (const q of [3.95, 11.05]) { t.kulit.kotak(q - 1, -0.1, 8.68, q + 1, 0, 8.84, hitam, "n"); t.kulit.kotak(q - 1.1, -0.95, 5, q + 1.1, 0, F - 0.07, beton, "nk"); t.kulit.kotak(q - 1.1, -1.25, 5, q + 1.1, -0.95, F - 0.22, beton, "nk") }
    for (const [a, b] of [[0.6, 1.4], [1.75, 2.55], [5.4, 6.2], [6.6, 7.4], [7.8, 8.6], [9, 9.8], [12.5, 13.3], [13.7, 14.5]] as const) panel(t, a, b, 6.2, a < 2 ? 9.37 : 8.4, [[6.3, 7.8]])
    for (const s of [2.2, 6.8, 9.6, 13.4]) t.kulit.kotak(s - 0.55, -0.09, 9.85, s + 0.55, 0, 10.05, hitam, "n"); t.kulit.kotak(-0.1, -0.05, 10.5, L, 0, 10.6, kremPanel, "n")
    t.kulit.kotak(-0.1, -0.12, 4.6, L + 0.05, 0, 6.15, batu, "nk"); for (const s of [0.3, 5, 10, 14.7]) siku(t, s, 11.72, 1.7, 0.95)
  })
  t.dalam(-37.3, 28.16, -PI / 2, 0, () => t.dinding(0, 12.36, 4.6, 12.7, krem, [jendela(1.2, 3, 9.4, 11.3, 2, [0.5], 8.8)])); t.dalam(-37.3, 15.8, 0, 0, () => t.dinding(0, 15.11, 4.6, 12.7, krem))
}

/** Sayap barat yang bubungannya bersusun dua, menara kecil di punggungnya, dan sayap utara di belakang serambi panjangnya. */
function sayapBaratUtara(t: Tukang, a: () => number) {
  const umum = { atap: atapTua, jurai: merah, lebarJurai: 0.48, bubung: merah, lis, langit, masuk: 1.4, plafon: langitGelap } as const
  t.dalam(-31.3, 0, PI / 2, 0, () => {
    atapTanduk(t, { ...umum, tanduk: [-23.7, 6.2, 16.25, 0.7], kaki: [-22.1, 5, 14.6], ekor: [0.8, 14.9], patah: [-22.9, 6.6, -3.1, 3.1, 12], tepi: [-26.9, 6.6, -7.2, 7.1, 10.2], lepas: "t" })
    atapTanduk(t, { ...umum, tanduk: [4.4, 20.6, 15.95, 0], kaki: [4.4, 20.6, 14.6], ekor: [0.8, 14.9], patah: [4.4, 20.6, -3.1, 3.1, 11.98], tepi: [6.5, 15, -7.2, 7.1, 10.19], sambung: "bt" })
  })
  const puncak: V3 = [-31.4, -1.9, 17.75], r = 1.2, alas = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([p, q]): V3 => [-31.4 + p! * r, -1.9 + q! * r, 16.45])
  t.kulit.kotak(-32.3, -2.8, 14.6, -30.5, -1, 16.55, hitam, "k"); for (let i = 0; i < 4; i++) { const p = alas[i]!, q = alas[(i + 1) % 4]!; lereng(t, [p, q, puncak], atapTua); lereng(t, [p, q, [puncak[0], puncak[1], 16.5]].map(([x, y, z]): V3 => [x!, y!, z! - 0.05]), langitGelap, true); t.kulit.balok([p[0], p[1], p[2] + 0.04], [puncak[0], puncak[1], puncak[2] + 0.02], 0.13, 0.07, merah, true); t.kulit.balok(p, q, 0.08, 0.13, lis, true) }
  t.kulit.silinder(-31.4, -1.9, 17.6, 19.7, 0.03, 0.015, 8, hitam)
  t.dalam(0, 8.25, 0, 0, () => atapTanduk(t, { ...umum, tanduk: [-20.4, 21, 15.95, 0.4], kaki: [-19.7, 20.2, 15.45], ekor: [0.3, 15.3], patah: [-19.6, 20, -2.85, 3.15, 12], tepi: [-23.2, 23.7, -7.05, 6.95, 10.2] }))
  // little finials along the caps of the north wing
  for (let u = -18.5; u < 19.5; u += 1.05) t.rinci.silinder(u, 8.25, 16.08, 16.3, 0.02, 0.008, 6, merah)
  dalamSisi(t, [-36.7, -25.2], [-25.8, -25.2], (L) => dindingSayap(t, L, 10.75, a)); dalamSisi(t, [-25.8, -25.2], [-25.8, 2.9], (L) => dindingSayap(t, L, 10.75, a)); dalamSisi(t, [-36.7, 15.8], [-36.7, -25.2], (L) => dindingSayap(t, L, 10.75, a))
  dalamSisi(t, [-25.8, 2.9], [22.2, 2.9], (L) => dindingSayap(t, L, 10.75, a)); dalamSisi(t, [22.2, 2.9], [22.2, 13.3], (L) => t.dinding(0, L, 4.3, 10.75, krem))
  dalamSisi(t, [22.2, 13.3], [-22.19, 13.3], (L) => {
    // the street front: ochre and dark timber under the gallery, pale green above it
    const w = (u: number) => 22.2 - u, bawah: Array<Lubang> = [], atas: Array<Lubang> = []
    for (let k = 0; k < 13; k++) { const c = 1.75 + k * 3.4; if (k % 4 === 1) bawah.push({ a: c - 0.85, b: c + 0.85, z0: F, z1: F + 2.25, d: 0.2, pintu, kusen: { cat: hitam, l: 0.12, kolom: 2, baris: [0.84] } }); else bawah.push(jendela(c - 1.15, c + 1.15, F + 0.9, F + 2.25, 4, [0.7])) }
    for (const u of [-21.2, -16.35, -11.5, -6.6, -1.7, 3.2, 8.1, 13, 17.9]) atas.push(jendela(w(u) - 0.92, w(u) + 0.92, 8.85, 9.84, 3, [], 8.4))
    t.dinding(0, L, 4.6, 8.5, oker, bawah); t.dinding(0, L, 8.5, 10.75, hijauMuda, atas); for (const q of [...bawah, ...atas]) if (!q.pintu) palang(t, q)
    t.kulit.kotak(0, -0.06, 4.6, L, 0, F + 0.55, { b: B.papan, w: 0x3b322b, k: 0.3 }, "nk"); for (let x = 0.1; x < L; x += 1.7) t.kulit.kotak(x - 0.06, -0.05, F, x + 0.06, 0, 8.5, hitam, "nk")
    lereng(t, [[-0.6, -4.2, 8.34], [L - 2.7, -4.2, 8.34], [L - 2.7, 0, 8.68], [-0.6, 0, 8.68]], sengHijau); lereng(t, [[-0.6, -4.2, 8.27], [L - 2.7, -4.2, 8.27], [L - 2.7, 0, 8.61], [-0.6, 0, 8.61]], langitGelap, true); hadap(t.kulit, [[-0.6, -4.22, 8.12], [L - 2.7, -4.22, 8.12], [L - 2.7, -4.22, 8.36], [-0.6, -4.22, 8.36]], { b: B.polos, w: 0x5d6f62, k: 0.4 }, 0, -1, 0)
    t.kulit.kotak(-0.6, -4.05, 4.5, L - 2.7, 0, F - 0.12, lantai, "k"); t.kulit.kotak(-0.62, -4.12, 4.5, L - 2.7, -4.05, F - 0.1, batu, "nk")
    for (let k = 0; k <= 12; k++) { const x = Math.min(L - 3.1, -0.2 + k * 3.45); t.kolomBatu(x, -3.72, 5, 7.85, 0.3, 0.27, 0x77726a, 1.7); t.kulit.kotak(x - 0.12, -3.84, 7.85, x + 0.12, -3.6, 8.2, hitam, "ak"); t.rinci.balok([x, -3.7, 8.2], [x, 0, 8.52], 0.09, 0.14, hitam, true) }
    t.kulit.balok([-0.4, -3.72, 8.2], [L - 2.8, -3.72, 8.2], 0.12, 0.16, hitam, true); for (const k of [2, 5, 9]) { const x = k * 3.45 + 1.4; t.rinci.kotak(x, -0.6, F + 0.3, x + 1.6, -0.18, F + 0.35, { b: B.kayu, w: 0x86603f, k: 0.3 }, ""); for (const e of [0.1, 1.42]) t.rinci.kotak(x + e, -0.55, F - 0.12, x + e + 0.07, -0.22, F + 0.3, hitam, "ak") }
    for (const s of [1, 8, 15, 22, 29, 36, 43]) siku(t, s, 10.16, 1.4, 0.55)
  })
}
/** Bingkai di satu sisi: x dari `a` ke `b`, -y keluar (sisi cincin yang berlawanan arah jarum jam). */
function dalamSisi(t: Tukang, a: Xy, b: Xy, isi: (panjang: number) => void) { t.dalam(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), 0, () => isi(Math.hypot(b[0] - a[0], b[1] - a[1]))) }

export function fisikaBarat(t: Tukang) {
  di(t); naungan(t, [{ ring: persegi(-39.2, -20.2, 14.2, 30), z: 11.8, naik: 0.4 }, { ring: persegi(-38.4, -24.1, -26.9, 14.2), z: 10.2, naik: 0.4 }, { ring: persegi(-24.1, 23.7, 1.2, 17.4), z: 8.4, naik: 0.3 }])
  kepala(t); sayapBaratUtara(t, seeded(823)); t.naungi(null)
  // pale gutter of the western eave, a clear sheet let into the eastern slope
  t.kulit.balok([-38.5, -26.6, 10.12], [-38.5, 13.6, 10.12], 0.2, 0.14, pipa, true); lereng(t, [[-24.6, -14.6, 10.5], [-24.6, -10.3, 10.5], [-27.6, -10.3, 11.82], [-27.6, -14.6, 11.82]], { b: B.spandek, w: 0xc8d2cd, k: 0.35, r: 0.5 })
  t.di(0, 0)
}

export function fisikaTimur(t: Tukang) {
  const a = seeded(827); di(t); naungan(t, [{ ring: persegi(24.7, 35.1, -27.6, 15.4), z: 10.2, naik: 0.4 }])
  t.dalam(29.9, 0, PI / 2, 0, () => atapTanduk(t, { tanduk: [-25.6, 13.5, 15.9, 0.55], kaki: [-23.8, 11.7, 14.7], ekor: [0.8, 14.7], patah: [-24.5, 12.4, -2.1, 2, 12.4], tepi: [-27.6, 15.4, -5.2, 5.2, 10.2], atap: atapTua, jurai: merah, lebarJurai: 0.46, bubung: merah, lis, langit, masuk: 1.4, plafon: langitGelap }))
  t.tiapSisi(kotakan(26.3, 33.5, -26, 13.8), (L) => dindingSayap(t, L, 10.85, a)); t.kulit.balok([24.2, 1.3, 10.1], [24.2, 15.1, 10.1], 0.3, 0.12, pipa, true)
  // lean-to of brown sheets along the inner side
  lereng(t, [[22, -25, 7.9], [22, 1, 7.9], [26.3, 1, 8.6], [26.3, -25, 8.6]].reverse().map(([x, y, z]): V3 => [x!, y!, z!]), sengTua); t.kulit.balok([22, -25, 7.82], [22, 1, 7.82], 0.08, 0.2, lis, true); for (let v = -24.6; v < 1; v += 3.6) t.kolomBatu(22.4, v, 4.9, 7.8, 0.25, 0.23, 0x77726a, 1.7); t.kulit.kotak(22, -25, 4.4, 26.3, 1, F - 0.12, lantai, "k")
  t.naungi(null); t.di(0, 0)
}

export function fisikaTengah(t: Tukang) {
  const a = seeded(829); di(t); naungan(t, [{ ring: persegi(-21, 22, -31, -12.3), z: 8.2, naik: 0.3 }])
  t.dalam(0, -19.4, 0, 0, () => atapTanduk(t, { tanduk: [-16, 16.6, 15.4, 0.5], kaki: [-14.2, 14.8, 14.3], ekor: [0.8, 14.2], patah: [-14.9, 15.5, -1.9, 1.8, 12.4], tepi: [-19, 19.4, -5.2, 5, 10.2], atap: atapTua, jurai: merah, lebarJurai: 0.46, bubung: merah, lis, langit, masuk: 1.4, plafon: langitGelap }))
  t.tiapSisi(kotakan(-17.5, 18, -23, -16), (L) => dindingSayap(t, L, 10.8, a))
  // green sheet roofs over the walks, and the wide cream canopy to the south
  const emperan = (u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, c: Cat) => { lereng(t, [[u0, v0, z0], [u1, v0, z0], [u1, v1, z1], [u0, v1, z1]], c); lereng(t, [[u0, v0, z0 - 0.06], [u1, v0, z0 - 0.06], [u1, v1, z1 - 0.06], [u0, v1, z1 - 0.06]], langitGelap, true); for (const [v, z] of [[v0, z0], [v1, z1]] as const) t.kulit.balok([u0, v, z - 0.09], [u1, v, z - 0.09], 0.07, 0.2, lis, true); for (const u of [u0, u1]) t.kulit.balok([u, v0, z0 - 0.09], [u, v1, z1 - 0.09], 0.07, 0.2, lis, true) }
  emperan(-19, 19.4, -26.8, -23, 7.95, 8.5, sengTua); emperan(-21, 22, -31, -27, 7.55, 7.9, sengKrem); emperan(-19, 19.4, -14.3, -12.3, 7.95, 7.9, sengKrem); emperan(-19, 19.4, -16, -14.3, 8.4, 7.98, sengTua)
  t.kulit.kotak(-19, -26.6, 4.4, 19.4, -23, F - 0.12, lantai, "k"); t.kulit.kotak(-19, -16, 4.4, 19.4, -12.5, F - 0.12, lantai, "k")
  for (let k = 0; k <= 10; k++) { const u = -18.5 + k * 3.74; t.kolomBatu(u, -26.3, 4.9, 7.88, 0.28, 0.25, 0x77726a, 1.7); t.kolomBatu(u, -12.8, 4.9, 7.8, 0.25, 0.22, 0x77726a, 1.7) }
  for (let k = 0; k <= 8; k++) for (const v of [-30.7, -27.3]) t.kulit.silinder(-20.6 + k * 5.28, v, 4.4, v < -30 ? 7.5 : 7.8, 0.06, 0.06, 10, baja, false)
  t.naungi(null); t.di(0, 0)
}

/** Paviliun limas di halaman dalam, dengan selasar atap datar hijau ke sayap barat. */
export function fisikaLimas(t: Tukang) {
  const a = seeded(831), o: V3 = [-9.7, -6.4, 15.3], E = kotakan(-16, -3.2, -12.7, 0.2), P = kotakan(-12.9, -6, -9.7, -2.8); di(t); naungan(t, [{ ring: persegi(-16, -3.2, -12.7, 0.2), z: 10, naik: 0.3 }])
  for (let i = 0; i < 4; i++) {
    const e: V3 = [...E[i]!, 10] as V3, f: V3 = [...E[(i + 1) % 4]!, 10] as V3, p: V3 = [...P[i]!, 12] as V3, q: V3 = [...P[(i + 1) % 4]!, 12] as V3
    lereng(t, [e, f, q, p], atapTua); lereng(t, [p, q, o], atapTua); t.kulit.balok([e[0], e[1], 9.93], [f[0], f[1], 9.93], 0.08, 0.17, lis, true)
    lereng(t, [[e[0], e[1], 9.86], [f[0], f[1], 9.86], [f[0] + (q[0] - f[0]) * 0.45, f[1] + (q[1] - f[1]) * 0.45, 10.5], [e[0] + (p[0] - e[0]) * 0.45, e[1] + (p[1] - e[1]) * 0.45, 10.5]], langit, true)
    const s = E[(i + 3) % 4]!, sisi = (z: number, w: Xy, c: Xy): V3 => [(w[0] + c[0]) / 2, (w[1] + c[1]) / 2, z]
    jurai(t, [o, p, e], [[sisi(12, P[i]!, P[(i + 1) % 4]!), sisi(12, P[i]!, P[(i + 3) % 4]!)], [sisi(10, E[i]!, E[(i + 1) % 4]!), sisi(10, E[i]!, s)]], 0.44, merah, lis)
  }
  t.kulit.silinder(o[0], o[1], 15.2, 16.1, 0.09, 0.02, 10, merah)
  t.tiapSisi(kotakan(-14.5, -4.7, -11.2, -1.3), (L) => dindingSayap(t, L, 10.6, a))
  t.pelat(kotakan(-21.4, -16, -4.6, 1.1), 7.9, 8.1, sengTua, lis, langitGelap); for (const [u, v] of [[-21, -4.2], [-21, 0.7], [-16.5, -4.2], [-16.5, 0.7]] as const) t.kolomBatu(u, v, 4.8, 7.9, 0.24, 0.22, 0x77726a, 1.7); t.kulit.kotak(-25.8, -3.9, 4.5, -14.5, 0.4, F - 0.12, lantai, "k")
  t.naungi(null); t.di(0, 0)
}

/** Gedung sudut: dua atap besar bersilang di atas pintu masuk yang terpenggal serong, blok kedua di selatannya. */
export function fisikaSerambi(t: Tukang) {
  const a = seeded(839), rupa = { atap: atapBatu, jurai: merahBata, lebarJurai: 0.36, bubung: merahBata, lis, langit: langitGelap, plafon: { b: B.papan, w: 0x3d4042, k: 0.3 } } as const
  di(t); naungan(t, [{ ring: [[-63.9, -17], [-39.8, -17], [-37.3, 15.8], [-37.3, 27.9], [-55.4, 27.9], [-55.7, 24.2], [-61.4, 18.5], [-63.9, 18.5]], z: 9.3, naik: 0.4 }])
  t.dalam(0, 9.8, 0, 0, () => atapTanduk(t, { ...rupa, tanduk: [-57.7, -44.5, 22.2, 0.25], kaki: [-57.05, -45.35, 19.73], ekor: [0.4, 19.35], patah: [-60, -42.65, -4.3, 4.55, 15.12], tepi: [-60.05, -42.6, -4.35, 4.6, 15.08], tanpa: "snbt" }))
  t.dalam(-47, 0, PI / 2, 0, () => atapTanduk(t, { ...rupa, tanduk: [9.8, 23.1, 22.2, 0.25], kaki: [9.8, 22.3, 19.73], ekor: [0.4, 19.35], patah: [9.8, 24.9, -4.42, 4.28, 15.45], tepi: [9.8, 25.2, -4.6, 4.46, 15.1], masuk: 1.15, tanpa: "s", sambung: "b" }))
  emper(t, [[-58.75, 14.35], [-60, 14.35], [-60, 5.5], [-42.5, 5.5], [-42.5, 25.2]], [[-58, 17.1], [-62.8, 17.1], [-62.8, 3], [-39.8, 3], [-39.8, 27.7]], 15.1, 13.4, { ...rupa, kasau: 0.9 })
  // sheet-metal apron in the crook of the two roofs, above the chamfered front; red flashing up the valley
  const seng: Cat = { b: B.seng, w: 0x64686b, k: 0.4, r: 0.7 }, L0: V3 = [-57.95, 15.6, 13.98], L1: V3 = [-52.9, 20.8, 13.98], lembah: V3 = [-51.5, 14.4, 15.12]
  for (const p of [[L0, lembah, [-58.75, 14.35, 15.1]], [L0, L1, lembah], [L1, [-51.46, 21.8, 15.1], lembah]] as ReadonlyArray<ReadonlyArray<V3>>) { hadap(t.kulit, p, seng, 0, 0, 1); hadap(t.kulit, p.map(([x, y, z]): V3 => [x, y, z - 0.12]), langitGelap, 0, 0, -1) }
  t.kulit.balok([L0[0], L0[1], L0[2] - 0.08], [L1[0], L1[1], L1[2] - 0.08], 0.1, 0.24, lis, true); t.kulit.balok([L1[0], L1[1], L1[2] - 0.08], [-51.46, 21.8, 15.02], 0.1, 0.24, lis, true); t.kulit.balok([-58, 17.1, 13.36], [-58.75, 14.35, 15.06], 0.1, 0.22, lis, true); t.kulit.balok([-47, 9.9, 22.2], lembah, 0.34, 0.09, merahBata, true)
  t.dalam(0, -6.8, 0, 0, () => atapTanduk(t, { ...rupa, tanduk: [-57.6, -44.7, 22.2, 0.25], kaki: [-57, -45.7, 19.73], ekor: [0.4, 19.35], patah: [-59.7, -42.9, -4.3, 4.4, 15.1], tepi: [-63.2, -39.4, -7.5, 7.7, 13.4], masuk: 2.1 }))

  // boarded ceilings close the walls to the roofs; the wall behind the apron reaches higher at both ends
  t.kulit.poligon([[-60, 5.4], [-42.5, 5.4], [-42.5, 14.4], [-60, 14.4]], 15.02, langitGelap, true); t.kulit.poligon([[-51.3, 14.4], [-42.5, 14.4], [-42.5, 24.1], [-51.3, 24.1]], 15.42, langitGelap, true); dalamSisi(t, [-50.4, 17.45], [-56.6, 11.4], (L) => { t.dinding(0, 1.9, 14.7, 15.4, krem); t.dinding(L - 2.2, L, 14.7, 15.05, krem) })
  // upper storey
  const kisi = (p: number, q: number) => jendela(p, q, 11.65, 13.9, 6, [0.17, 0.83], F2), angin = (p: number, q: number): Lubang => jendela(p, q, 14.28, 14.72, Math.max(2, Math.round((q - p) / 0.72)), [], F2, 0.06)
  const lantaiAtas = (p: Xy, q: Xy, l: ReadonlyArray<Lubang>, penyangga: ReadonlyArray<number>, z = 15.45, lebar = 1.1, zs = 14.98) => dalamSisi(t, p, q, (L) => { t.dinding(0, L, 9, z, krem, l); for (const s of penyangga) siku(t, s, zs, lebar, 0.75); t.rinci.kotak(0, -0.012, 11.42, L, 0, 11.45, kremPanel, "n") })
  const barisan = (L: number) => { const n = Math.max(1, Math.round(L / 4.2)), m = L / n; return Array.from({ length: n }, (_, k) => [kisi(k * m + m / 2 - 1.1, k * m + m / 2 + 1.1), angin(k * m + m / 2 - 1.1, k * m + m / 2 + 1.1)]).flat() }
  lantaiAtas([-41.2, 24], [-50.4, 24], [kisi(3.2, 7.7), angin(3.2, 7.9), kisi(0.45, 2.3), angin(0.45, 2.4)], [0.25, 2.75, 5.6, 9.05]); lantaiAtas([-50.4, 24], [-50.4, 17.45], [kisi(1.15, 5.4), angin(0.7, 5.6)], [0.15, 3.3, 6.2])
  lantaiAtas([-50.4, 17.45], [-56.6, 11.4], [0.18, 0.4, 0.6, 0.82].flatMap((f) => [-0.32, 0.32].map((d): Lubang => ({ a: 8.66 * f + d - 0.1, b: 8.66 * f + d + 0.1, z0: 11.6, z1: 13.2, d: 0.16, kaca, kusen: { cat: hitam, l: 0.03 }, lt: F2 }))), [2.2, 4.33, 6.5], 14.7, 0.9, 14.42)
  lantaiAtas([-56.6, 11.4], [-60.5, 11.4], [kisi(0.6, 3.3), angin(0.6, 3.3)], [0.15, 3.75], 15.05, 1, 14.9); lantaiAtas([-60.5, 11.4], [-60.5, 4.9], [kisi(0.45, 2.85), angin(0.45, 2.85), kisi(3.65, 6.05), angin(3.65, 6.05)], [0.15, 1.65, 3.25, 4.85, 6.35], 14.6, 1.95, 13.28)
  lantaiAtas([-60.5, 4.9], [-41.2, 4.9], barisan(19.3), [0.4, 5, 9.6, 14.3, 18.9], 14.5, 1.6, 13.32); lantaiAtas([-41.2, 4.9], [-41.2, 24], barisan(19.1), [0.4, 5, 10, 14, 18.6], 14.2, 1.1, 13.28)
  for (const [p, q] of [[[-61, -12.4], [-41.4, -12.4]], [[-41.4, -12.4], [-41.4, -1.2]], [[-41.4, -1.2], [-61, -1.2]], [[-61, -1.2], [-61, -12.4]]] as ReadonlyArray<readonly [Xy, Xy]>) { const L = Math.hypot(q[0] - p[0], q[1] - p[1]); lantaiAtas(p, q, barisan(L), Array.from({ length: Math.round(L / 2.2) + 1 }, (_, k) => 0.2 + (k * (L - 0.4)) / Math.round(L / 2.2)), 14.15, 1.9, 13.25) }

  // ground floor, dark stone dado, the skirt roof on river-stone posts
  const besar = (p: number, q: number) => jendela(p, q, 6.78, 9.6, Math.max(3, Math.round((q - p) / 0.75)), [0.32, 0.66]), bawah = (p: Xy, q: Xy, l: ReadonlyArray<Lubang>, isi?: (L: number) => void) => dalamSisi(t, p, q, (L) => {
    t.dinding(0, L, 5, 11.4, krem, l); let x = 0; for (const o of [...l.filter((o) => o.pintu).sort((m, n) => m.a - n.a).map((o) => [o.a - 0.15, o.b + 0.15] as const), [L, L] as const]) { if (o[0] - x > 0.5) { t.kulit.kotak(x + 0.25, -0.07, 5, o[0] - 0.1, 0, 6.6, dado, "nk"); t.kulit.kotak(x + 0.2, -0.09, 6.6, o[0] - 0.05, 0, 6.68, kremPanel, "n") } x = o[1] } isi?.(L)
  })
  bawah([-37.3, 24], [-50.4, 24], [besar(1.3, 4.6), besar(7, 11.6)]); bawah([-50.4, 24], [-50.4, 17.45], [besar(0.9, 2.9), besar(3.9, 5.9)])
  bawah([-50.4, 17.45], [-56.6, 11.4], [{ a: 3.55, b: 6.05, z0: F, z1: 8.45, d: 0.2, pintu, kusen: { cat: hitam, l: 0.12, kolom: 3, baris: [0.8] } }], () => {
    const tinta: Cat = { b: B.polos, w: 0x9b8a62, k: 0.2, r: 0.6 }; tulis(t.kulit, "PROGRAM STUDI", 4.5, 9.42, 0.24, tinta, { font: "serif", rata: "tengah", tebal: 0.03, y: -0.02, renggang: 0.06 }); for (const [i, s] of ["SARJANA FISIKA", "MAGISTER FISIKA", "DOKTOR FISIKA"].entries()) tulis(t.kulit, s, 3.35, 9.13 - i * 0.26, 0.17, tinta, { font: "serif", tebal: 0.025, y: -0.02, renggang: 0.05 })
    t.rinci.kotak(6.45, -0.09, F + 0.75, 7.55, 0, F + 2.2, { b: B.polos, w: 0xa9c9da, k: 0.1, r: 0.5 }, "n"); for (let i = 0; i < 6; i++) t.rinci.kotak(6.55 + (i % 2) * 0.5, -0.1, F + 0.88 + Math.floor(i / 2) * 0.42, 6.95 + (i % 2) * 0.5, -0.09, F + 1.2 + Math.floor(i / 2) * 0.42, { b: B.polos, w: [0xf2f1ea, 0xe6ecef, 0xf0e8cf][i % 3]!, k: 0.1 }, "n")
  })
  bawah([-56.6, 11.4], [-60.5, 11.4], [besar(0.7, 3.2)]); bawah([-60.5, 11.4], [-60.5, -13], [besar(0.9, 3.7), besar(4.9, 7.7), besar(9.4, 11.6), { a: 12.8, b: 14.5, z0: F, z1: 8.4, d: 0.2, pintu, kusen: { cat: hitam, l: 0.12, kolom: 2, baris: [0.8] } }, besar(15.8, 18.4), besar(19.8, 22.6)])
  bawah([-60.5, -13], [-41.2, -13], [besar(1, 3.6), besar(5.2, 7.8), { a: 9, b: 10.7, z0: F, z1: 8.3, d: 0.2, pintu, kusen: { cat: hitam, l: 0.12, kolom: 2, baris: [0.8] } }, besar(12, 14.6), besar(15.8, 18.4)]); bawah([-41.2, -13], [-41.2, 15.8], [2, 6.2, 14.6, 18.8, 23].map((x) => besar(x, x + 2.6))); bawah([-41.2, 15.8], [-37.3, 15.8], [])
  const serambi: ReadonlyArray<Xy> = [[-37.3, 27.9], [-55.4, 27.9], [-55.7, 24.2], [-61.4, 18.5], [-63.9, 18.5], [-63.9, -16.6], [-39.6, -16.6]]
  emper(t, [[-37.3, 24], [-50.4, 24], [-50.4, 17.45], [-56.6, 11.4], [-60.5, 11.4], [-60.5, -13], [-41.2, -13]], serambi, 11.25, 9.35, { ...rupa, kasau: 0.95 })
  for (const [p, q] of [[[-50.4, 17.45], [-55.7, 24.2]], [[-56.6, 11.4], [-61.4, 18.5]]] as ReadonlyArray<readonly [Xy, Xy]>) t.kulit.balok([p[0], p[1], 11.3], [q[0], q[1], 9.4], 0.26, 0.06, merahBata, true); t.kulit.balok([-37.42, 24, 11.32], [-37.42, 27.9, 9.42], 0.24, 0.08, merahBata, true)
  let s0: Xy = [-37.3, 24]; for (const q of [[-50.4, 24], [-50.4, 17.45], [-56.6, 11.4], [-60.5, 11.4], [-60.5, -13]] as ReadonlyArray<Xy>) { const l = Math.hypot(q[0] - s0[0], q[1] - s0[1]), nx = (q[1] - s0[1]) / l, ny = -(q[0] - s0[0]) / l; t.kulit.balok([s0[0] + nx * 0.06, s0[1] + ny * 0.06, 11.3], [q[0] + nx * 0.06, q[1] + ny * 0.06, 11.3], 0.14, 0.08, merahBata, true); s0 = q }
  const tepi: ReadonlyArray<Xy> = [[-41.2, 15.8], [-37.3, 15.8], [-37.3, 27.5], [-54.95, 27.5], [-55.25, 24.4], [-61.1, 18.55], [-63.3, 18.1], [-63.3, -16.1], [-41.2, -16.1]]
  t.kulit.poligon(tepi, F, lantai); t.tembok(tepi, 4.6, F, dado); t.kulit.poligon([[-41.2, 15.8], [-37.3, 15.8], [-37.3, 24], [-41.2, 24]], 11.35, dak); t.kulit.poligon([[-61, -1.4], [-41.2, -1.4], [-41.2, 5], [-61, 5]], 11.35, dak); dalamSisi(t, [-60.5, 5], [-60.5, -1.4], (L) => t.dinding(0, L, 11.2, 12.2, krem))
  const tiang = (p: Xy, q: Xy, n: number, dari = 0) => { for (let i = dari; i <= n; i++) { const x = p[0] + ((q[0] - p[0]) * i) / n, y = p[1] + ((q[1] - p[1]) * i) / n; t.kolomBatu(x, y, 5.1, 8.62, 0.33, 0.29, 0x6f6b65, 1.7); t.kulit.silinder(x, y, 8.6, 9.12, 0.31, 0.34, 18, krem); t.kulit.kotak(x - 0.1, y - 0.1, 9.1, x + 0.1, y + 0.1, 9.42, hitam, "ak") } }
  tiang([-54.45, 26.95], [-38.2, 26.95], 5); tiang([-54.45, 26.95], [-54.9, 24.1], 1, 1); tiang([-54.9, 24.1], [-60.75, 18], 3, 1); tiang([-62.9, 17.6], [-62.9, -15.6], 11); tiang([-62.9, -15.6], [-42, -15.6], 6, 1)
  // planters between the western posts, steps to the street and to the forecourt
  for (let i = 0; i < 11; i++) { const y0 = 17.2 - i * 3.018, y1 = y0 - 2.2; if (i === 4 || i === 8) { for (let k = 0; k < 3; k++) t.kulit.kotak(-63.3 - (k + 1) * 0.34, y1, 4.6, -63.3 - k * 0.34, y0, F - (k + 1) * 0.15, beton, "k"); continue } t.kulit.kotak(-63.35, y1, 4.6, -62.75, y0, F + 0.48, dado, "k"); for (let y = y1 + 0.25; y < y0; y += 0.42) t.perdu(a, -63.05, y, F + 0.42, 0.32, 0.4 + a() * 0.3, a() < 0.5 ? [0x4d7a32, 0x5e8c3d, 0x3f6829] : [0x6b9440, 0x7ba44a, 0x5a8436], { jenis: a() < 0.4 ? "lebar" : "lonjong" }) }
  for (const [x, y] of [[-51.4, 18.6], [-56.2, 13], [-59.6, 12.3]] as const) { t.kulit.silinder(x, y, F, F + 0.42, 0.24, 0.3, 16, { b: B.plester, w: 0x5c4a3d, k: 0.3 }); t.roset(a, x, y, F + 0.4, { n: 13, l: 1.15, lebar: 0.05, tegak: [0.15, 0.95], lengkung: 0.8, w: [0x3f6b2c, 0x54803a, 0x2f5524] }) }
  // water tanks and machines between the two blocks
  for (const [x, w] of [[-52, 0xd9752f], [-50.4, 0xe6e6e2], [-48.8, 0xd9752f]] as const) { t.kulit.silinder(x, 1.9, 11.35, 12.75, 0.6, 0.6, 24, { b: B.polos, w, k: 0.3, r: 0.6 }); t.kulit.silinder(x, 1.9, 12.75, 12.95, 0.6, 0.25, 24, { b: B.polos, w, k: 0.3, r: 0.6 }) }; for (const x of [-57, -55.2, -46]) t.kulit.kotak(x - 0.45, 1.4, 11.35, x + 0.45, 2.3, 12.15, { b: B.polos, w: 0xd5d5cf, k: 0.35, r: 0.6 }, "k")
  gudang(t); t.naungi(null); t.di(0, 0)
}

/** Di selatan gedung sudut: gudang beratap datar hijau, sambungan bersirap, dan selasar beratap seng merah. */
function gudang(t: Tukang) {
  const z = 8.2
  t.pelat(kotakan(-57, -48, -23.6, -16.4), z, z + 0.22, { b: B.dak, w: 0x4c5f4e, k: 0.5 }, lis, langitGelap); t.tiapSisi(kotakan(-56.5, -48.5, -23.1, -16.6), (L, i) => { if (i === 2) return; t.dinding(0, L, 4.6, z, krem, [{ a: L / 2 - 1.1, b: L / 2 + 0.6, z0: F - 0.3, z1: F + 1.95, d: 0.15, pintu, kusen: { cat: hitam, kolom: 2 } }, ...(L > 7 ? [jendela(0.7, 2.1, F + 0.6, F + 1.9, 2, []), jendela(L - 2.3, L - 0.8, F + 0.6, F + 1.9, 2, [])] : [])]); t.kulit.kotak(0, -0.06, 4.6, L, 0, F - 0.3, batu, "nk") })
  lereng(t, [[-48, -21.3, 7.7], [-42, -21.3, 7.7], [-42, -18.1, 8.9], [-48, -18.1, 8.9]], atapTua); lereng(t, [[-42, -16.6, 8.3], [-48, -16.6, 8.3], [-48, -18.1, 8.9], [-42, -18.1, 8.9]], atapTua); bubungan(t, [[-48.1, -18.1, 8.92], [-41.9, -18.1, 8.92]], merah, merah); t.tiapSisi(kotakan(-47.9, -42.4, -20.8, -16.7), (L, i) => { if (i !== 2) t.dinding(0, L, 4.6, i % 2 ? 7.9 : 7.85, krem, i === 0 ? [jendela(0.8, 2.4, F + 0.5, F + 1.7, 2, []), { a: 3.2, b: 4.6, z0: F - 0.3, z1: F + 1.8, d: 0.15, pintu, kusen: { cat: hitam } }] : []) })
  lereng(t, [[-62, -31, 8], [-58, -31, 8], [-58, -16.6, 8], [-62, -16.6, 8]], { b: B.spandek, w: 0x8d3f38, k: 0.5, r: 0.8 }); lereng(t, [[-62, -31, 7.93], [-58, -31, 7.93], [-58, -16.6, 7.93], [-62, -16.6, 7.93]], langitGelap, true); for (const u of [-62, -58]) t.kulit.balok([u, -31, 7.9], [u, -16.6, 7.9], 0.07, 0.2, lis, true); for (const v of [-31, -16.6]) t.kulit.balok([-62, v, 7.9], [-58, v, 7.9], 0.07, 0.2, lis, true); for (let v = -30.6; v < -16; v += 3.4) for (const u of [-61.7, -58.3]) t.kulit.silinder(u, v, 4.4, 7.85, 0.07, 0.07, 10, baja, false)
}
