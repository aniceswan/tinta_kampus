/**
 * Halaman rumah-rumah dan gedung ITB di selatan Jl. Ganesha: pelataran krem menara Innovation Park dengan ramp berdinding
 * putih, halaman parkir MBA dan kanopinya, bangunan servis di belakangnya, dan serambi kebun Masjid Salman. Letaknya dari
 * ortofoto peta resmi ITB (2016) dan citra satelit; bentuk pelataran dan petak tanamannya dari foto udara ITB (2022).
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, type Cat, type Tukang, type V3 } from "../gedung/tukang.ts"
import { aluminium, atapLimas, atapPelana, atapPelat, dakBeton, jendela, kotakRing, kusenHitam, tiapMuka } from "../gedung/unsur.ts"
import type { Lahan } from "./lahan.ts"

type Petak = (x: number, y: number) => Lahan
const putih: Cat = { b: B.plester, w: 0xe9e8e3, k: 0.35 }, krem: Cat = { b: B.keramik, w: 0xd6ccba, k: 0.4 }, seng: Cat = { b: B.spandek, w: 0xe4e4e0, k: 0.45, r: 0.9 }, asbes: Cat = { b: B.spandek, w: 0xa9a89f, k: 0.7, r: 1 }

/** Pohon-pohon yang ditambahkan di blok ini: x, y, jari-jari tajuk, tinggi, jenis. */
export const POHON_SELATAN: ReadonlyArray<readonly [number, number, number, number, string]> = [
  [-134, -312.5, 8.2, 14, "rindang"], [-150.4, -291.4, 2.6, 11, "cemara"], [-146.6, -297.2, 3.6, 8, "palem"], [-123.6, -329, 5, 9.5, "rindang"], [-108, -313.8, 3.4, 7, "kecil"], [-117.5, -272, 7.5, 13, "rindang"], [-109.5, -280, 7, 13, "trembesi"]
]
/** Petak yang harus bersih dari pohon tebakan citra: pusat dan jari-jari. */
export const BERSIH_SELATAN: ReadonlyArray<readonly [number, number, number]> = [[-164, -297, 8.5], [-156, -291.5, 5], [-143, -321, 13], [-116.5, -351, 9.5], [-125, -306, 5], [119, -285, 9], [109.5, -345.5, 6]]

/** Tembok putih lurus dari a ke b dengan tinggi berbeda di ujungnya, alasnya mengikuti tanah. */
function tembok(l: Lahan, a: Xy, b: Xy, ha: number, hb: number, tebal: number, c: Cat) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), t = l.di(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), 0), za = l.z(a[0], a[1]), zb = l.z(b[0], b[1]), h = tebal / 2, j = t.kulit
  const p = (x: number, y: number, z: number): V3 => [x, y, z], A = za + ha, C = zb + hb, m = Math.min(za, zb) - 0.8
  j.bidang([p(0, -h, m), p(L, -h, m), p(L, -h, C), p(0, -h, A)], c); j.bidang([p(L, h, m), p(0, h, m), p(0, h, A), p(L, h, C)], c); j.bidang([p(0, -h, A), p(L, -h, C), p(L, h, C), p(0, h, A)], c); j.bidang([p(L, -h, m), p(L, h, m), p(L, h, C), p(L, -h, C)], c); j.bidang([p(0, h, m), p(0, -h, m), p(0, -h, A), p(0, h, A)], c)
}
/** Kanopi ringan: selembar atap miring di atas tiang-tiang ramping. */
function kanopi(t: Tukang, x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, c: Cat, tiang = 4.5) {
  atapPelat(t, x0, y0, x1, y1, z0, z1, 0.06, c)
  for (const y of [y0 + 0.25, y1 - 0.25]) for (let x = x0 + 0.3, n = Math.max(1, Math.round((x1 - x0 - 0.6) / tiang)), i = 0; i <= n; i++) { const q = x + (i / n) * (x1 - x0 - 0.6); t.kulit.kotak(q - 0.05, y - 0.05, -0.4, q + 0.05, y + 0.05, y === y0 + 0.25 ? z0 : z1, aluminium, "ak") }
}

export function selatan(ambil: Petak) {
  pelataranStp(ambil(-160, -296)); servisStp(ambil(-150, -360)); halamanMba(ambil(-95, -360)); kebunSalman(ambil(90, -300))
}

function pelataranStp(l: Lahan) {
  const a = seeded(1717), t = l.t, tanam = (x: number, y: number, r: number, naik: number, n: number, merah: number) => { l.di(0, 0, 0, 0); t.juntai(a, x, y, l.z(x, y) + 0.5, r, naik, 0.3, n, merah > 0.3 ? [0x8c2f2a, 0x6d8a3c, 0xa33a30] : [0x4d7434, 0x6b9242, 0x86a24c], 0.03, "lebar") }
  // cream slabs in two convex pieces, the joints of the broad steps at the street end
  l.hampar([[-162.4, -287.7], [-159.6, -297.8], [-171.9, -298.6], [-167.4, -291.9]], krem, { lapis: "beton", dz: 0.012, arah: 0.23 }); l.hampar([[-159.6, -297.8], [-158.9, -300.3], [-156.3, -305.3], [-170.2, -307.5], [-171.9, -298.6]], krem, { lapis: "beton", dz: 0.012, arah: 0.23 })
  for (let i = 0; i < 4; i++) l.garis([[-166.4 + i * 0.35, -293.4 - i * 0.75], [-162.6 + i * 0.35, -292.4 - i * 0.75]], 0.12, { b: B.beton, w: 0x8d8576, k: 0.5 }, null, { lapis: "beton", dz: 0.02 })
  l.hampar([[-162.4, -287.7], [-155.8, -285.3], [-151.3, -295.8], [-156.3, -298]], { b: B.conblock, w: 0xa8916b, k: 0.45 }, { lapis: "conblock", dz: 0.012, arah: 1.2 })
  // the white walls of the ramp, a low kerb wall by the yard
  tembok(l, [-162.4, -287.7], [-156.3, -298], 0.5, 1.7, 0.28, putih); tembok(l, [-155.8, -285.3], [-153.5, -289.2], 0.7, 1, 0.22, putih); tembok(l, [-153.5, -289.2], [-151.3, -295.8], 1, 1.3, 0.22, putih); tembok(l, [-156.3, -298], [-151.9, -296.3], 1.7, 1.2, 0.24, putih)
  // beds: a long triangle beside the ramp, a row of white pots across the forecourt, a raised box of red plants
  for (let i = 0; i < 9; i++) { const u = i / 8, x = -162.9 + u * 6.3, y = -289.6 - u * 9.6; tanam(x - 0.55 - u * 0.5, y - 0.1, 0.42 + 0.12 * u, 0.45, 22, i % 3 === 1 ? 1 : 0) }
  tembok(l, [-163.6, -289.4], [-158.6, -299.8], 0.32, 0.32, 0.14, putih); tembok(l, [-158.6, -299.8], [-157, -299.3], 0.32, 0.32, 0.14, putih)
  for (let i = 0; i < 11; i++) { const x = -169.6 + i * 1.12, y = -303.2 + i * 0.26, z = l.z(x, y); l.di(x, y, 0.23, 0); t.kulit.silinder(0, 0, z, z + 0.46, 0.24, 0.31, 14, putih); tanam(x, y, 0.32, 0.6, 16, i % 4 === 2 ? 1 : 0) }
  { const x = -168.9, y = -299.9, z = l.z(x, y); l.di(x, y, 0.23, z); t.kulit.kotak(-2.4, -0.95, -0.3, 2.4, 0.95, 0.42, putih, "ka"); t.kulit.poligon(kotakRing(-2.4, -0.95, 2.4, 0.95), 0.42, { b: B.tanah, w: 0x5b4636, k: 0.4 }); for (let i = 0; i < 10; i++) tanam(x + (a() - 0.5) * 4, y + (a() - 0.5) * 1.2 - 0.05, 0.4, 0.42, 22, i < 6 ? 1 : 0) }
  // the pump box, the grey fence toward the neighbour, two lamps
  { const z = l.z(-170.6, -304.6); l.di(-170.6, -304.6, 0.23, z); t.kulit.kotak(-1.2, -1, -0.3, 1.2, 1, 1.5, { b: B.plester, w: 0xd9d7d0, k: 0.5 }, "k"); t.kulit.kotak(-1.35, -1.15, 1.5, 1.35, 1.15, 1.62, dakBeton, "") }
  const beton: Cat = { b: B.beton, w: 0xa3a198, k: 0.6 }; tembok(l, [-163.6, -286.2], [-168.4, -291.2], 1.9, 1.9, 0.18, beton); tembok(l, [-168.4, -291.2], [-173.2, -298.4], 1.9, 1.9, 0.18, beton); tembok(l, [-173.2, -298.4], [-171.4, -307.8], 1.9, 1.9, 0.18, beton)
  for (const [x, y] of [[-160.9, -300.6], [-166.6, -293.8]] as const) l.terang(x, y, 3.4, 10, 1.1, 0xffe2b8)
}

/** Bangunan servis memanjang di selatan menara: atap gelap bertalang putih, di ujungnya rumah kecil beratap limas. */
function servisStp(l: Lahan) {
  const t = l.t, z = Math.max(l.z(-150, -357), l.z(-149, -352)) + 0.1, dinding: Cat = { b: B.plester, w: 0xe7e4da, k: 0.5 }, gelap: Cat = { b: B.genteng, w: 0x463d38, k: 0.4, r: 1 }
  l.di(-150.3, -357, -1.333, z); tiapMuka(t, kotakRing(-6.6, -2.5, 6.6, 2.5), (L) => { t.dinding(0, L, -2, 3.2, dinding, L > 6 ? jendela(t, 0.5, L - 0.5, 0, 3, 1.7, 0.9, 2.4, kusenHitam, { kolom: 3 }) : []) })
  atapPelana(t, -6.6, -2.5, 6.6, 2.5, 3.2, 4.1, 0.35, "x", gelap, putih, dinding); for (const y of [-2.95, 2.95]) t.kulit.kotak(-6.95, y - 0.16, 3.02, 6.95, y + 0.16, 3.24, putih, "")
  l.di(-146.9, -366.5, 0.12, l.z(-147, -366.5) + 0.15); tiapMuka(t, kotakRing(-3.6, -3.3, 3.6, 3.3), (L) => t.dinding(0, L, -1.6, 3, dinding, jendela(t, 0.6, L - 0.6, 0, 3, 1.5, 0.9, 2.3, kusenHitam, { kolom: 2 }))); atapLimas(t, -3.6, -3.3, 3.6, 3.3, 3, 5, 0.6, gelap, { b: B.polos, w: 0xcfc9bd, k: 0.4 }, putih)
}

function halamanMba(l: Lahan) {
  const t = l.t
  // the long white canopy over the cars east of the building
  l.di(-91.9, -361.8, -1.553, l.z(-92, -362)); kanopi(t, -13.8, -3.5, 13.8, 3.5, 2.9, 3.25, seng, 4.6)
  // small white roofs by the yard between MBA and LAPI, and one over the LPIK terrace
  l.di(-98.4, -296.8, 0.4, l.z(-98.4, -296.8)); kanopi(t, -3.7, -1.5, 3.7, 1.5, 2.5, 2.7, seng, 3.4); l.di(-112, -289, -1.25, l.z(-112, -289)); kanopi(t, -2, -1.9, 2, 1.9, 2.6, 2.8, seng, 3.5)
  // bays of the front car park
  const cat: Cat = { b: B.polos, w: 0xd6d3c9, k: 0.7, r: 0.95 }; for (const [x0, x1] of [[-137, -125.5], [-111.6, -96.4]] as const) for (let x = x0; x <= x1 + 0.1; x += 2.5) l.garis([[x, -382], [x, -377.4]], 0.1, cat, null, { lapis: "aspal" }); for (let x = -134; x <= -103; x += 2.55) l.garis([[x, -390.4], [x, -386]], 0.1, cat, null, { lapis: "aspal" })
}

function kebunSalman(l: Lahan) {
  const a = seeded(1964), t = l.t
  // corrugated roofs over the lane behind the Business Centre
  l.di(80.7, -355, -1.59, l.z(80.7, -355)); kanopi(t, -13.5, -3.6, 13.5, 3.6, 3.3, 3.6, asbes, 4.5)
  // beds in squares behind the mosque: slabs with a shrub in every second one
  const c = Math.cos(-0.467), s = Math.sin(-0.467), di = (u: number, v: number): Xy => [70.8 + u * c - v * s, -289.6 + u * s + v * c]
  for (let i = 0; i < 6; i++) for (let k = 0; k < 5; k++) { const [x, y] = di((i - 2.5) * 2, (k - 2) * 2); if ((i + k) % 2) { l.di(x, y, -0.467, l.z(x, y)); t.kulit.kotak(-0.86, -0.86, -0.3, 0.86, 0.86, 0.09, { b: B.keramik, w: 0xbab6aa, k: 0.5 }, "k") } else { l.di(0, 0, 0, 0); t.juntai(a, x, y, l.z(x, y) + 0.3, 0.55, 0.35, 0.25, 20, [0x4d7434, 0x6b9242, 0x7f8f3e], 0.04, "lebar") } }
  // the white pergola between the mosque and the building behind it
  l.di(83.4, -293.8, -0.467, l.z(83.4, -293.8)); const p: Cat = { b: B.plester, w: 0xe3e0d6, k: 0.5 }
  for (let x = -6; x <= 6.01; x += 1.2) t.kulit.kotak(x - 0.07, -4.6, 3.1, x + 0.07, 3.2, 3.34, p, ""); for (const y of [-4.4, -0.7, 3]) { t.kulit.kotak(-6.2, y - 0.09, 2.86, 6.2, y + 0.09, 3.1, p, ""); for (const x of [-6, 0, 6]) t.kulit.kotak(x - 0.13, y - 0.13, -1.8, x + 0.13, y + 0.13, 2.86, p, "ak") }
  // a low stone maze on the lawn, as seen from above
  const batu: Cat = { b: B.batukali, w: 0x77706a, k: 0.5 }; for (const [p0, p1] of [[[106.2, -289.6], [107.7, -293.2]], [[106.2, -289.6], [109.4, -291]], [[109.4, -291], [112.4, -292.2]], [[115.3, -290.6], [118.4, -292]], [[115.3, -290.6], [114.3, -294.2]], [[114.3, -294.2], [116.2, -295.2]]] as ReadonlyArray<readonly [Xy, Xy]>) tembok(l, p0, p1, 0.45, 0.45, 0.5, batu)
}
