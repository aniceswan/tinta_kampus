/**
 * Halaman barat laut: teras, tangga dan ramp di muka Labtek XI (SITH), stasiun cuaca berpagar kawat, rumah kasa, dinding
 * tanaman rambat di utara Labtek X, dan pelataran CADL. Letaknya dari ortofoto kampus; bentuknya dari foto SITH dan Kimia.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { tulis } from "../huruf.ts"
import type { Cat, Jaring, V3 } from "../jaring.ts"
import { B } from "../lapis.ts"
import { catPutih, type Lahan } from "./lahan.ts"
import { pagarKawat } from "./lapangan.ts"
import { rambatan, rambu } from "./poros.ts"

const cat = (w: number, k = 0.4, b: number = B.polos, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const TAU = Math.PI * 2, HIJAU = [0x4f6f33, 0x5f7f3d, 0x43612c]
const pucuk = cat(0xc3d9cf, 0.5, B.plester), penutup = cat(0x4c5150, 0.6, B.beton), batuLantai = cat(0x55595a, 0.55, B.andesit), baja = cat(0xa8adb0, 0.3, B.polos, 0.45, 0.6), besiTua = cat(0x3a3f42, 0.4, B.polos, 0.7, 0.3)
/** Lantai teras atrium (m dari DATUM), sama dengan lantai Labtek XI. */
export const TERAS_SITH = 10.22

/** Dinding penahan setebal 0,18 m sepanjang titik-titik, dengan penutup gelap. */
function penahan(l: Lahan, p: ReadonlyArray<Xy>, z: (i: number) => number, c: Cat, tutup: Cat, dalam = 0.5) {
  const t = l.t; t.di(0, 0, 0, 0)
  for (let i = 0; i + 1 < p.length; i++) {
    const [a, b] = [p[i]!, p[i + 1]!], L = Math.hypot(b[0] - a[0], b[1] - a[1]), dx = ((b[1] - a[1]) / L) * 0.09, dy = (-(b[0] - a[0]) / L) * 0.09, za = l.z(a[0], a[1]) - dalam, zb = l.z(b[0], b[1]) - dalam, ha = z(i), hb = z(i + 1), q = (s: number, u: Xy, h: number): V3 => [u[0] + dx * s, u[1] + dy * s, h]
    t.kulit.bidang([q(1, a, za), q(1, b, zb), q(1, b, hb), q(1, a, ha)], c); t.kulit.bidang([q(-1, b, zb), q(-1, a, za), q(-1, a, ha), q(-1, b, hb)], c)
    t.kulit.balok([a[0], a[1], ha + 0.03], [b[0], b[1], hb + 0.03], 0.26, 0.07, tutup, true)
  }
}
const HIJAU_RAMBAT = [0x3d5b27, 0x476a2c, 0x355126, 0x557533, 0x41622d]
/** Pot beton atau plastik dengan tanaman hias. */
function pot(l: Lahan, a: () => number, x: number, y: number, z: number, r: number, tinggi: number, jenis: "lebar" | "hati" | "pakis" | "pagar" | "pinus", w: ReadonlyArray<number> = HIJAU) {
  const t = l.t; t.di(0, 0, 0, 0); t.kulit.silinder(x, y, z, z + r * 1.5, r * 0.75, r, 14, cat(a() < 0.5 ? 0x8f8a80 : 0x2f3032, 0.5, B.beton)); t.juntai(a, x, y, z + r * 1.5 + tinggi * 0.45, r * 1.5, tinggi * 0.55, tinggi * 0.4, 34, w, 0.02, jenis)
}

export function halamanSith(l: Lahan) {
  const t = l.t, j = t.kulit, r = t.rinci, a = seeded(1948), T = TERAS_SITH, garis = { lapis: "aspal" } as const
  // ------------------------------------------------ the terrace round the glass atrium, its retaining walls
  t.di(0, 0, 0, 0)
  for (const [x0, y0, x1, y1] of [[-116.9, 150.9, -102.2, 172.1], [-102.2, 154.3, -96.1, 159.6], [-102.2, 159.6, -94.9, 168.9]] as const) j.bidang([[x0, y0, T], [x1, y0, T], [x1, y1, T], [x0, y1, T]], x1 < -100 ? { b: B.keramik, w: 0x8f897e, k: 0.5 } : cat(0xb4b1a6, 0.65, B.beton))
  for (let x = -100.7; x < -95; x += 1.5) r.kotak(x - 0.01, 154.4, T, x + 0.01, x < -96.2 ? 168.8 : 168.8, T + 0.002, cat(0x8a877c, 0.5), "nskbt"); for (let y = 155.8; y < 168.9; y += 1.5) r.kotak(-102.1, y - 0.01, T, y < 159.6 ? -96.2 : -95, y + 0.01, T + 0.002, cat(0x8a877c, 0.5), "nskbt")
  const datar = () => T + 0.04
  penahan(l, [[-116.9, 171.8], [-116.9, 150.9], [-108.95, 150.9]], datar, pucuk, penutup); penahan(l, [[-103.55, 150.9], [-102.5, 150.9]], datar, pucuk, penutup); penahan(l, [[-96.1, 154.35], [-96.1, 159.6], [-94.9, 159.6], [-94.9, 168.9], [-102.2, 168.9]], datar, pucuk, penutup)
  // ------------------------------------------------ the dark steps under the canopy, and the pillar of the school beside them
  const zb = l.z(-106.2, 149), n = 6, h = (T - zb) / n; t.di(0, 0, 0, 0)
  for (let i = 0; i < n; i++) { const y = 150.9 - 0.32 * (n - 1 - i); j.kotak(-108.9, y - 0.32, zb - 0.3, -103.6, 150.95, zb + h * (i + 1) - (i === n - 1 ? 0.002 : 0), batuLantai, "kn"); r.kotak(-108.9, y - 0.32, zb + h * (i + 1), -103.6, y - 0.27, zb + h * (i + 1) + 0.004, cat(0x8b8f8d, 0.4), "nk") }
  for (const x of [-108.95, -103.55]) { j.kotak(x - 0.12, 148.9, zb - 0.3, x + 0.12, 150.95, T + 0.04, pucuk, "k"); j.kotak(x - 0.15, 148.86, T + 0.04, x + 0.15, 150.95, T + 0.1, penutup, "") }
  t.di(-103, 148.95, -0.06, l.z(-103, 148.95)); const teal = cat(0x1f8da0, 0.2, B.polos, 0.6), tulisan = cat(0xf1f4f3, 0, B.polos, 0.8)
  j.kotak(-0.44, -0.44, -0.1, 0.44, 0.44, 3.75, teal); r.kotak(-0.46, -0.46, -0.05, 0.46, 0.46, 0.08, cat(0x176e7e, 0.4), "")
  for (let f = 0; f < 4; f++) t.dalam(0, 0, (f * Math.PI) / 2, 0, () => {
    // waves of rose and violet at the foot, the name reading upwards, the founding year on top
    const ombak = [0xb9708a, 0x9a6d9c, 0x6f78ad, 0x4a86b3]
    ombak.forEach((w, i) => { const p = Array.from({ length: 12 }, (_, k): V3 => [-0.44 + (k / 11) * 0.88, -0.443 - i * 0.0004, 0.95 - i * 0.2 + Math.sin(k * 0.55 + f + i * 0.7) * 0.07]); for (let k = 0; k < 11; k++) r.bidang([[p[k]![0], p[k]![1], 0.09], [p[k + 1]![0], p[k + 1]![1], 0.09], p[k + 1]!, p[k]!], cat(w, 0.2, B.polos, 0.6)) })
    tulis(r, "1948", -0.36, 3.42, 0.2, tulisan, { tebal: 0.006, y: -0.442 }); tulis(r, "Sekolah Ilmu", -0.36, 3.3, 0.062, tulisan, { tebal: 0.004, y: -0.442 }); tulis(r, "dan Teknologi", -0.36, 3.21, 0.062, tulisan, { tebal: 0.004, y: -0.442 }); tulis(r, "Hayati", -0.36, 3.12, 0.062, tulisan, { tebal: 0.004, y: -0.442 })
    r.dalam(0.27, -0.443, 3.42, 0.1, 20, tulisan, 0.075); r.dalam(0.27, -0.443, 3.42, 0.045, 14, tulisan, 0)
    // four letters, one above the other
    ;[..."SITH"].reverse().forEach((c, i) => tulis(r, c, -0.2, 1.42 + i * 0.36, 0.3, tulisan, { rata: "tengah", tebal: 0.008, y: -0.443 }))
  })
  // yellow no-stopping box at the foot of the steps
  { const kuning = cat(0xc99a3a, 0.7), k: ReadonlyArray<Xy> = [[-108.7, 145.7], [-103.6, 145.7], [-103.6, 148.5], [-108.7, 148.5]]; for (let i = 0; i < 4; i++) l.garis([k[i]!, k[(i + 1) % 4]!], 0.12, kuning, null, garis); l.garis([k[0]!, k[2]!], 0.12, kuning, null, garis); l.garis([k[1]!, k[3]!], 0.12, kuning, null, garis) }
  // ------------------------------------------------ the space frame in front of the atrium
  { const x0 = -114.6, x1 = -103.4, y0 = 148.5, y1 = 155.4, z0 = T + 2.75, z1 = T + 3.65, nx = 8, ny = 5, X = (i: number) => x0 + ((x1 - x0) * i) / nx, Y = (k: number) => y0 + ((y1 - y0) * k) / ny, pipa = (p: V3, q: V3, w = 0.05) => r.balok(p, q, w, w, baja, false); t.di(0, 0, 0, 0)
    for (let i = 0; i <= nx; i++) { j.balok([X(i), y0, z1], [X(i), y1, z1], 0.07, 0.07, baja, true); if (i < nx) j.balok([X(i + 0.5), Y(0.5), z0], [X(i + 0.5), Y(ny - 0.5), z0], 0.06, 0.06, baja, true) }
    for (let k = 0; k <= ny; k++) { j.balok([x0, Y(k), z1], [x1, Y(k), z1], 0.07, 0.07, baja, true); if (k < ny) j.balok([X(0.5), Y(k + 0.5), z0], [X(nx - 0.5), Y(k + 0.5), z0], 0.06, 0.06, baja, true) }
    for (let i = 0; i < nx; i++) for (let k = 0; k < ny; k++) for (const [p, q] of [[0, 0], [1, 0], [1, 1], [0, 1]] as const) pipa([X(i + 0.5), Y(k + 0.5), z0], [X(i + p), Y(k + q), z1])
    j.kotak(x0 - 0.15, y0 - 0.15, z1 + 0.05, x1 + 0.15, y1, z1 + 0.13, cat(0x75777c, 0.7, B.spandek, 0.8, 0.15), "")
    for (const [x, y, w] of [[-104.5, 149.6, 0xd9dcd8], [-113.5, 151.4, 0x8d9a97], [-108.9, 153.9, 0x9db8b0]] as const) { const d = l.z(x, y); t.di(0, 0, 0, 0); j.silinder(x, y, d - 0.3, z0 - 0.35, 0.2, 0.2, 18, cat(w, 0.4, B.plester), false); for (const [p, q] of [[-0.7, -0.7], [0.7, -0.7], [0.7, 0.7], [-0.7, 0.7]] as const) j.balok([x, y, z0 - 0.4], [x + p, y + q, z0], 0.07, 0.07, baja, false) } }
  // ------------------------------------------------ the ramp that turns back on itself, with silver rails
  { const xw = -103.3, xe = -95, yc = 152, R0 = 0.3, R1 = 2.3, z0 = l.z(-103.2, 150.4) + 0.03, titik: Array<readonly [number, number, number, number]> = [], n = 14; t.di(0, 0, 0, 0)
    // inner and outer edge of the lane, from the road end round to the terrace
    for (let i = 0; i <= 6; i++) { const x = xw + ((xe - xw) * i) / 6; titik.push([x, yc - R0, x, yc - R1]) }
    for (let i = 1; i < n; i++) { const g = -Math.PI / 2 + (i / n) * Math.PI; titik.push([xe + Math.cos(g) * R0, yc + Math.sin(g) * R0, xe + Math.cos(g) * R1, yc + Math.sin(g) * R1]) }
    for (let i = 0; i <= 6; i++) { const x = xe - ((xe + 102.2) * i) / 6; titik.push([x, yc + R0, x, yc + R1]) }
    let s = 0; const S = titik.map((p, i) => { if (i) { const q = titik[i - 1]!; s += Math.hypot((p[0] + p[2] - q[0] - q[2]) / 2, (p[1] + p[3] - q[1] - q[3]) / 2) } return s }), Z = S.map((v) => z0 + (T - z0) * (v / s)), lantai = cat(0x8f8c83, 0.7, B.beton)
    for (let i = 0; i + 1 < titik.length; i++) { const p = titik[i]!, q = titik[i + 1]!; j.bidang([[p[0], p[1], Z[i]!], [p[2], p[3], Z[i]!], [q[2], q[3], Z[i + 1]!], [q[0], q[1], Z[i + 1]!]], lantai); if (i % 2) r.balok([p[0], p[1], Z[i]! + 0.003], [p[2], p[3], Z[i]! + 0.003], 0.02, 0.004, cat(0x6d6a62), false) }
    const luar = titik.map((p): Xy => [p[2], p[3]]), dalam = titik.map((p): Xy => [p[0], p[1]])
    penahan(l, luar, (i) => Z[i]! + 0.22, pucuk, cat(0xdfe5e0, 0.5, B.plester)); penahan(l, dalam, (i) => Z[i]! + 0.1, pucuk, cat(0xb9b6ab, 0.6, B.beton)); t.di(0, 0, 0, 0)
    for (const [garisnya, naik] of [[luar, 0.24], [dalam, 0.12]] as const) for (const u of [0.45, 0.82]) (u > 0.6 ? j : r).pipa(garisnya.map((p, i): V3 => [p[0], p[1], Z[i]! + naik + u]), u > 0.6 ? 0.024 : 0.018, 7, baja)
    luar.forEach((p, i) => { if (i % 2 === 0 || (i > 6 && i < 20 && i % 3 === 0)) { r.balok([p[0], p[1], Z[i]! + 0.2], [p[0], p[1], Z[i]! + 1.06], 0.035, 0.035, baja, false); const q = dalam[i]!; r.balok([q[0], q[1], Z[i]! + 0.1], [q[0], q[1], Z[i]! + 0.94], 0.035, 0.035, baja, false) } })
    // the space between the two legs holds a long concrete planter
    j.kotak(-101.2, yc - 0.24, l.z(-98, 152) - 0.2, -95.4, yc + 0.24, T + 0.12, cat(0xc4c1b6, 0.6, B.beton)); for (let i = 0; i < 9; i++) t.juntai(a, -100.8 + i * 0.62, yc, T + 0.18, 0.3, 0.28, 0.12, 14, HIJAU, 0.06, i % 2 ? "hati" : "lebar") }
  // potted plants along the south-west edge, stone tables on the terrace
  for (let i = 0; i < 9; i++) pot(l, a, -116.3 + i * 0.82 + a() * 0.2, 151.35 + a() * 0.15, T, 0.2 + a() * 0.06, 0.7 + a() * 0.7, (["lebar", "pakis", "hati", "pagar"] as const)[i % 4]!, i % 5 === 2 ? [0x7d3a3a, 0x8f4a3f] : HIJAU)
  for (let i = 0; i < 6; i++) pot(l, a, -116.4, 154 + i * 2.6 + a(), T, 0.22, 0.8 + a() * 0.6, (["pakis", "lebar"] as const)[i % 2]!)
  for (const [x, y] of [[-99.8, 157], [-98.3, 163.2], [-100.6, 166.4]] as const) { t.di(x, y, a() * 3, T); const m = cat(0x9d988c, 0.6, B.beton); j.silinder(0, 0, 0, 0.68, 0.16, 0.2, 14, m); j.silinder(0, 0, 0.68, 0.76, 0.52, 0.52, 22, m); for (let i = 0; i < 4; i++) { const g = (i / 4) * TAU + 0.4; j.silinder(Math.cos(g) * 0.95, Math.sin(g) * 0.95, 0, 0.42, 0.17, 0.2, 14, m) } }
  // the painted wall under the box: a line of teal trees, seen between the columns
  t.di(-116.2, 170.9, 0, T); j.kotak(0.4, -0.02, 0, 13.2, 0.1, 3.4, cat(0xd5dcd8, 0.5, B.plester)); for (let i = 0; i < 9; i++) { const x = 1.2 + i * 1.4, H = 1.6 + (i % 3) * 0.45; for (const [w, z0, z1] of [[0.42, 0.3, 0.75], [0.33, 0.7, 1.15], [0.24, 1.1, 1.5], [0.15, 1.45, 1.8]] as const) j.bidang([[x - w, -0.025, z0 * H * 0.62], [x + w, -0.025, z0 * H * 0.62], [x, -0.025, z1 * H * 0.72]], cat(0x3f9ea1, 0.2, B.polos)); j.kotak(x - 0.04, -0.03, 0, x + 0.04, -0.02, H * 0.25, cat(0x2f7d80), "nk") }
  // ------------------------------------------------ the board of the school, the green assembly sign
  t.di(-122.05, 150.8, 0.02, l.z(-122.05, 150.8)); const papan = cat(0xeceded, 0.2, B.polos, 0.7), tinta = cat(0x26282c, 0, B.polos, 0.8)
  for (const x of [-1.29, 1.29]) j.kotak(x - 0.035, -0.035, -0.2, x + 0.035, 0.035, 2.94, catPutih); for (const z of [1.47, 2.91]) j.balok([-1.29, 0, z], [1.29, 0, z], 0.07, 0.07, catPutih, true)
  j.kotak(-1.2, -0.02, 1.58, 1.2, 0.02, 2.79, papan); for (const x of [-0.8, 0, 0.8]) for (const z of [1.51, 2.79]) r.kotak(x - 0.015, -0.012, z, x + 0.015, 0.012, z + 0.09, cat(0x8a5a3a, 0.7), ""); const biru = cat(0x24489f, 0.2, B.polos, 0.7)
  lambang(r, -0.96, 2.4, 0.43, biru, papan)
  tulis(r, "SEKOLAH ILMU DAN TEKNOLOGI HAYATI", -0.7, 2.56, 0.085, tinta, { font: "serif", tebal: 0.004, y: -0.022, lebar: 1.12 }); tulis(r, "(School of Life Sciences and Technology)", -0.7, 2.41, 0.078, tinta, { font: "serif", tebal: 0.004, y: -0.022, lebar: 1.18 }); tulis(r, "INSTITUT TEKNOLOGI BANDUNG", -0.7, 2.22, 0.062, tinta, { font: "serif", tebal: 0.003, y: -0.022 }); tulis(r, "LABTEK XI, Jl. Ganesha 10 Bandung 40132", -0.7, 2.0, 0.058, tinta, { font: "serif", tebal: 0.003, y: -0.022 }); tulis(r, "www.sith.itb.ac.id", -0.7, 1.84, 0.052, tinta, { font: "serif", tebal: 0.003, y: -0.022 })
  titikKumpul(l, -117.55, 151, -0.12, 0.12)
  // ------------------------------------------------ the cream utility building: panels of 1.27 m, louvres over and under, a stained slab with a raised rim
  { const x0 = -137.1, y0 = 149, x1 = -126.5, y1 = 155.6, z = 9.2, krem = cat(0xd8c08e, 0.55, B.plester), nat = cat(0x8d7a52, 0.4), slab = cat(0xaea493, 1, B.beton), kisi = cat(0x55595a, 0.5, B.polos, 0.7, 0.3), bilah = cat(0xa9adad, 0.35, B.polos, 0.5, 0.45), W = x1 - x0, D = y1 - y0, H = 3.33
    t.di(x0, y0, 0, z); j.kotak(-0.9, -0.9, H, W + 0.9, D + 0.9, H + 0.17, slab, "a"); j.kotak(-0.9, -0.9, H + 0.17, W + 0.9, D + 0.9, H + 0.18, { b: B.dak, w: 0x8b8071, k: 1 }, "nsbtk")
    for (const [p, q, u, v] of [[-0.02, -0.02, W + 0.02, 0.16], [-0.02, D - 0.16, W + 0.02, D + 0.02], [-0.02, 0.16, 0.16, D - 0.16], [W - 0.16, 0.16, W + 0.02, D - 0.16]] as const) j.kotak(p, q, H + 0.17, u, v, H + 0.31, slab, "k")
    // black algae runs down the edge of the slab and its rim
    for (let i = 0; i < 150; i++) { const x = -0.9 + a() * (W + 1.8), w = 0.02 + a() * a() * 0.3, h = 0.04 + a() * 0.12, n = cat([0x4b443b, 0x3a342e, 0x6d6354][i % 3]!, 1, B.polos, 1.3); if (i % 3) r.kotak(x, -0.904, H + 0.17 - h, Math.min(W + 0.9, x + w), -0.9, H + 0.17, n, "nk"); else if (x > 0 && x + w < W) r.kotak(x, -0.024, H + 0.31 - h, x + w, -0.02, H + 0.31, n, "nk") }
    for (let i = 0; i < 60; i++) { const y = -0.9 + a() * (D + 1.8), w = 0.02 + a() * a() * 0.3, h = 0.04 + a() * 0.12; r.kotak(W + 0.9, y, H + 0.17 - h, W + 0.904, Math.min(D + 0.9, y + w), H + 0.17, cat([0x4b443b, 0x3a342e, 0x6d6354][i % 3]!, 1, B.polos, 1.3), "bk") }
    t.tiapSisi([[0, 0], [W, 0], [W, D], [0, D]], (L, i) => {
      const n = Math.floor((L - 0.35) / 1.27), awal = L - 0.35 - n * 1.27
      t.dinding(0, L, -0.6, H, krem); for (let k = 0; k <= n; k++) { const x = awal + k * 1.27; r.kotak(x - 0.009, -0.004, -0.4, x + 0.009, 0, H, nat, "nk") } for (const h of [0.91, 2.13]) r.kotak(0, -0.004, h - 0.009, L, 0, h + 0.009, nat, "nk")
      for (let k = i === 0 ? n - 2 : 1; k >= 0 && k < n; k += i === 0 ? -4 : 4) { const x = awal + k * 1.27; for (const h of [0.35, H - 0.6]) { j.kotak(x + 0.02, -0.03, h, x + 1.25, 0, h + 0.59, kisi, "nk"); for (let e = 0; e < 7; e++) r.balok([x + 0.07, -0.045, h + 0.06 + e * 0.079], [x + 1.2, -0.045, h + 0.06 + e * 0.079], 0.05, 0.018, bilah, false) } }
      if (i === 1) { j.kotak(L * 0.5 - 0.9, -0.03, -0.2, L * 0.5 + 0.9, 0, 2.05, cat(0x5d6f78, 0.5, B.polos, 0.7, 0.2), "nk"); r.kotak(L * 0.5 - 0.01, -0.036, -0.2, L * 0.5 + 0.01, -0.03, 2.05, besiTua, "nk") }
    }) }
  // the little guard booth behind it: mint panels, wired glass above, a bent awning over its south side, a shrub against the cream wall
  { const z = l.z(-124.4, 155), mint = cat(0x7fc3ae, 0.45, B.polos, 0.7); t.di(-124.4, 155, 0, z); j.kotak(-1, -1, -0.2, 1, 1, 1.2, mint); for (const p of [-1, 0.93]) for (const q of [-1, 0.93]) j.kotak(p, q, 1.2, p + 0.07, q + 0.07, 2.42, mint); t.kaca.kotak(-0.95, -0.95, 1.2, 0.95, 0.95, 2.38, { b: 0, w: 0x7d8f88, k: 0.35, m: 0.35, r: 0.6 }, "ak"); for (const p of [-0.98, 0.02]) r.kotak(p + 0.44, -0.985, 1.2, p + 0.48, -0.955, 2.4, mint, ""); j.kotak(-1.12, -1.12, 2.4, 1.12, 1.12, 2.5, cat(0xcfd2cc, 0.6))
    const p = Array.from({ length: 8 }, (_, i): [number, number] => { const g = (i / 7) * (Math.PI / 2); return [-0.75 - Math.sin(g) * 0.85, 3.05 - (1 - Math.cos(g)) * 0.5] }), tenda = cat(0xb7a49a, 0.55, B.polos, 0.6); j.kisi(p.map(([y, h]): Array<V3> => [[-1.05, y, h], [1.05, y, h]]), tenda); j.kisi(p.map(([y, h]): Array<V3> => [[-1.05, y, h - 0.02], [1.05, y, h - 0.02]]), cat(0x9a8c7e, 0.4), true); j.kotak(-1.05, -0.76, 2.5, 1.05, -0.7, 3.05, tenda, "")
    for (const y of [-0.98, 0, 0.98]) r.pipa(p.map(([q, h]): V3 => [y, q, h + 0.01]), 0.014, 5, catPutih)
    t.di(0, 0, 0, 0); for (let i = 0; i < 9; i++) { const x = -125.9 + a() * 0.7, y = 151 + a() * 2.6; t.juntai(a, x, y, l.z(x, y) + 0.5 + a() * 1.5, 0.5, 0.8, 0.4, 34, HIJAU, 0.03, i % 3 ? "majemuk" : "lebar") } }
  rumahKasa(l); stasiunCuaca(l, a)
  // ------------------------------------------------ satellite dish, the stone that names the study programmes
  { const x = -88.9, y = 150.6, z = l.z(x, y), c = cat(0xe7e6e0, 0.7, B.polos, 0.7), m = 28, R = 1.08; t.di(x, y, 0.5, z); j.silinder(0, 0, -0.2, 0.55, 0.11, 0.11, 14, cat(0x8f9492, 0.6, B.polos, 0.6, 0.4)); j.kotak(-0.5, -0.5, -0.1, 0.5, 0.5, 0.06, cat(0xa09b8f, 0.7, B.beton), "k")
    const miring = 0.16, P = (g: number, q: number): V3 => { const X = Math.cos(g) * R * q, Y = Math.sin(g) * R * q, H = 0.4 * q * q; return [X, Y * Math.cos(miring) - H * Math.sin(miring), 0.62 + H * Math.cos(miring) + Y * Math.sin(miring)] }, putar = (q: number) => Array.from({ length: m + 1 }, (_, i) => P((i / m) * TAU, q))
    j.kisi([1, 0.8, 0.55, 0.3, 0.04].map(putar), c); j.kisi([0.04, 0.3, 0.55, 0.8, 1].map((q) => putar(q).map(([p, s, h]): V3 => [p, s, h - 0.025])), cat(0xb9bab4, 0.6, B.polos, 0.7)); r.pipa(putar(1), 0.022, 6, c)
    for (let i = 0; i < 3; i++) r.balok(P((i / 3) * TAU + 0.3, 0.96), [0, -0.12, 1.55], 0.022, 0.022, baja, false); r.silinder(0, -0.12, 1.42, 1.62, 0.07, 0.05, 12, besiTua) }
  { const x = -82.3, y = 151.4, z = l.z(x, y), batu = cat(0xc5bbab, 0.75, B.beton), ukir = cat(0x3d3833, 0.2); t.di(x, y, 0.03, z)
    const D = 0.26, b0 = 1.13, b1 = 1.0, H = 1.78, muka = (s: number): Array<V3> => [[-b0, s * D, -0.15], [b0, s * D, -0.15], [b1, s * (D - 0.1), H], [-b1, s * (D - 0.1), H]]
    j.bidang(muka(-1), batu); j.bidang([...muka(1)].reverse(), batu); const [p, q] = [muka(-1), muka(1)] as [Array<V3>, Array<V3>]; j.bidang([p[1]!, q[1]!, q[2]!, p[2]!], batu); j.bidang([q[0]!, p[0]!, p[3]!, q[3]!], batu); j.bidang([p[3]!, p[2]!, q[2]!, q[3]!], batu); r.kotak(-b0 - 0.005, -D - 0.006, 0.4, b0 + 0.005, -D + 0.01, 0.415, cat(0x9d9485, 0.5), "nk")
    const baris: ReadonlyArray<readonly [string, number, number, number]> = [["PROGRAM MAGISTER", -0.93, 1.52, 0.1], ["· OSEANOGRAFI & SAINS ATMOSFER", -0.9, 1.36, 0.095], ["PROGRAM SARJANA", -0.93, 1.18, 0.1], ["· GEOFISIKA", -0.62, 1.03, 0.095], ["· METEOROLOGI", -0.62, 0.88, 0.095], ["· OSEANOGRAFI", -0.62, 0.73, 0.095], ["FEBRUARI 2001", 0.12, 0.5, 0.075]]
    for (const [s, u, h, g] of baris) tulis(r, s, u, h, g, ukir, { tebal: 0.004, y: -D + 0.1 * (h / H) * 0.98 - 0.012 }) }
  for (const [x, y] of [[-79.6, 153.5], [-79.6, 152.9]] as const) { t.di(x, y, 0.4, l.z(x, y)); j.kotak(-0.3, -0.14, 0, 0.3, 0.14, 0.38, cat(0xd6d3c8, 0.6, B.beton)) }
  // ------------------------------------------------ parking lane along Jalan IV, bay by bay; motorbike bays past the covered walk
  const p = catPutih; l.garis([[-137, 144], [-114.2, 144]], 0.11, p, null, garis); l.garis([[-101.6, 144], [-66, 144]], 0.11, p, null, garis); for (let x = -137; x < -113; x += 5) l.garis([[x, 144], [x, 146.7]], 0.1, p, null, garis); for (let x = -101.6; x < -65; x += 5) l.garis([[x, 144], [x, 146.7]], 0.1, p, null, garis)
  for (let x = -58.2; x < -52; x += 0.8) l.garis([[x, 145], [x, 146.7]], 0.07, p, null, garis); for (let x = -43; x < -27.6; x += 1) l.garis([[x, 144.9], [x, 146.7]], 0.08, p, null, garis); l.garis([[-73, 142.8], [-49, 142.8]], 0.1, p, null, garis); l.garis([[-109, 142.6], [-98, 142.4]], 0.1, p, null, garis)
  // kerb wall between the parking lane and the lawn
  for (const [x0, x1] of [[-126, -114.4], [-103.2, -66]] as const) { const m = Math.round((x1 - x0) / 4); for (let i = 0; i < m; i++) { const u = x0 + ((x1 - x0) * i) / m, v = x0 + ((x1 - x0) * (i + 1)) / m; t.di(0, 0, 0, 0); j.balok([u, 147.05, l.z(u, 147.05) + 0.02], [v, 147.05, l.z(v, 147.05) + 0.02], 0.16, 0.22, cat(0xa39d91, 0.85, B.beton), i === 0 || i === m - 1) } }
  // ------------------------------------------------ south of the road: two ramps in a V beside the covered walk
  for (const [q, z] of [[[[-61, 138.2], [-50.2, 136.6]], 0], [[[-61, 132.5], [-50.2, 135.4]], 0], [[[-49.6, 137.3], [-49.6, 134.7]], 0]] as ReadonlyArray<readonly [ReadonlyArray<Xy>, number]>) {
    void z; const [b, c] = [q[0]!, q[1]!], L = Math.hypot(c[0] - b[0], c[1] - b[1]), g = Math.atan2(c[1] - b[1], c[0] - b[0]), nx = -Math.sin(g), ny = Math.cos(g), m = Math.max(1, Math.round(L / 2)); t.di(0, 0, 0, 0)
    for (const s of L < 4 ? [-1] : [-1, 1]) for (let i = 0; i < m; i++) { const P = (f: number): V3 => { const x = b[0] + (c[0] - b[0]) * f + nx * s * 0.72, y = b[1] + (c[1] - b[1]) * f + ny * s * 0.72; return [x, y, l.z(x, y) + 0.09] }; j.balok(P(i / m), P((i + 1) / m), 0.14, 0.3, cat(0xc6c2b5, 0.6, B.beton), true) }
  }
}

/** Papan hijau titik kumpul pada tiangnya. */
/** Lambang Ganesha yang disederhanakan untuk papan nama: gada, telinga, badan bersila, buku dan pita. Tinggi total `s`. */
function lambang(j: Jaring, x: number, z: number, s: number, w: Cat, latar: Cat) {
  const y = -0.024, k = s / 1.5, bid = (p: ReadonlyArray<readonly [number, number]>, c = w, d = 0) => j.bidang(p.map(([u, v]): V3 => [x + u * k, y - d, z + v * k]), c), bulat = (u: number, v: number, r: number, c = w, d = 0) => j.dalam(x + u * k, y - d, z + v * k, r * k, 16, c, 0)
  bulat(0, 0.42, 0.2); bulat(-0.22, 0.45, 0.15); bulat(0.22, 0.45, 0.15); bid([[-0.13, 0.55], [0.13, 0.55], [0.05, 0.78], [-0.05, 0.78]]); bulat(0, 0.03, 0.27); bid([[-0.42, 0.28], [-0.3, 0.3], [-0.2, 0.05], [-0.32, 0]]); bid([[0.3, 0.3], [0.42, 0.28], [0.32, 0], [0.2, 0.05]]); bulat(-0.4, 0.33, 0.09); bulat(0.4, 0.33, 0.09)
  bid([[-0.46, -0.32], [0.46, -0.32], [0.36, -0.12], [-0.36, -0.12]]); bid([[-0.05, 0.4], [0.03, 0.4], [0.13, -0.02], [0.05, -0.04]], latar, 0.002); bid([[-0.4, -0.26], [0.4, -0.26], [0.39, -0.23], [-0.39, -0.23]], latar, 0.002)
  bid([[-0.52, -0.62], [0.52, -0.62], [0.52, -0.36], [-0.52, -0.36]]); bid([[-0.46, -0.54], [0.46, -0.54], [0.46, -0.45], [-0.46, -0.45]], latar, 0.002)
}
export function titikKumpul(l: Lahan, x: number, y: number, arah: number, naik = 0) {
  const t = l.di(x, y, arah, l.z(x, y) + naik), tiang = cat(0x9aa0a3, 0.4, B.polos, 0.6, 0.4), hijau = cat(0x14804a, 0.2, B.polos, 0.6), putih = cat(0xf3f4f0, 0, B.polos, 0.7)
  t.kulit.silinder(0, 0.03, -0.3, 2.75, 0.03, 0.03, 8, tiang); t.kulit.kotak(-0.33, -0.02, 1.98, 0.33, 0.01, 2.72, hijau, ""); t.kulit.kotak(-0.33, -0.02, 1.76, 0.33, 0.01, 1.95, cat(0xd69a2a, 0.2, B.polos, 0.7), ""); tulis(t.rinci, "TITIK KUMPUL", 0, 2.02, 0.068, putih, { rata: "tengah", tebal: 0.004, y: -0.022 }); tulis(t.rinci, "ASSEMBLY POINT", 0, 1.83, 0.055, cat(0x26282c), { rata: "tengah", tebal: 0.004, y: -0.022 })
  for (const p of [-1, 1]) for (const q of [-1, 1]) { t.rinci.balok([p * 0.27, -0.024, 2.42 + q * 0.2], [p * 0.13, -0.024, 2.42 + q * 0.08], 0.035, 0.004, putih); t.rinci.dalam(p * 0.06, -0.024, 2.42 + q * 0.05, 0.03, 10, putih, 0) }
}

/** Dua rumah kasa beratap lengkung gelap dan rumah kaca berangka biru di baratnya. */
function rumahKasa(l: Lahan) {
  const t = l.t, z = l.z(-127, 161), x0 = -131.5, x1 = -123, rusuk = cat(0xc9cdc9, 0.4, B.polos, 0.7), kasa = cat(0x3f4342, 0.4, B.polos, 0.75), hijau = cat(0x9fcdb4, 0.5), biru = cat(0x9fd0de, 0.35, B.polos, 0.7); t.di(0, 0, 0, z)
  for (const [y0, y1] of [[156.9, 161.4], [161.5, 166.2]] as const) {
    const c = (y0 + y1) / 2, R = (y1 - y0) / 2, n = 12, busur = (x: number, s: number): Array<V3> => Array.from({ length: n + 1 }, (_, i): V3 => { const g = (i / n) * Math.PI; return [x, c + Math.cos(g) * R * s, 2.35 + Math.sin(g) * 1.35 * s] })
    t.kulit.kisi([busur(x0, 1), busur(x1, 1)], kasa); t.kulit.kisi([busur(x0, 0.985), busur(x1, 0.985)], cat(0x55595a, 0.3), true); for (let x = x0; x <= x1 + 0.01; x += 0.94) t.rinci.pipa(busur(x, 1.012), 0.028, 5, rusuk)
    for (const x of [x0, x1]) { const s = busur(x, 1), q = x === x1 ? 1 : -1; for (let i = 0; i < n; i++) t.kulit.bidang(q > 0 ? [[x, c, 2.35], s[i]!, s[i + 1]!].reverse() as Array<V3> : [[x, c, 2.35], s[i]!, s[i + 1]!] as Array<V3>, kasa) }
  }
  // low mint walls, net above them on slender posts, a door in the south
  for (const [a, b, u, v] of [[x0, 156.85, x1, 156.95], [x0, 166.15, x1, 166.25], [x1 - 0.05, 156.9, x1 + 0.05, 166.2], [x0 - 0.05, 156.9, x0 + 0.05, 166.2]] as const) { t.kulit.kotak(a, b, -0.4, u, v, 0.8, hijau, "k"); t.kulit.kotak(a, b, 0.8, u, v, 2.35, cat(0x4a5150, 0.4, B.polos, 0.8), "k") }
  for (let x = x0; x <= x1 + 0.01; x += 1.42) for (const y of [156.8, 166.3]) t.kulit.kotak(x - 0.04, y - 0.04, -0.3, x + 0.04, y + 0.04, 2.4, rusuk, "k"); t.kulit.kotak(-127.8, 156.78, 0, -126.8, 156.86, 2.1, cat(0xb7c4bf, 0.4), "k")
  // the glasshouse: pale blue bars, a shallow ridge
  const u0 = -137.7, u1 = x0 - 0.1, v0 = 157, v1 = 165.6, m = (v0 + v1) / 2, zt = 2.7, zr = 3.35, kaca: Cat = { b: 0, w: 0xb9d6d6, k: 0.05, m: 0.4, r: 0.4 }
  t.kulit.kotak(u0, v0, -0.4, u1, v1, 0.5, cat(0xb9b4a6, 0.7, B.plester), "ka"); t.kaca.kotak(u0, v0, 0.5, u1, v1, zt, kaca, "ka"); for (const s of [-1, 1]) t.kaca.bidang(s < 0 ? [[u0, v0, zt], [u1, v0, zt], [u1, m, zr], [u0, m, zr]] : [[u1, v1, zt], [u0, v1, zt], [u0, m, zr], [u1, m, zr]], kaca)
  for (let i = 0; i <= 5; i++) { const x = u0 + ((u1 - u0) * i) / 5; for (const [p, q] of [[v0, m], [m, v1]] as const) t.kulit.balok([x, p, p === m ? zr : zt], [x, q, q === m ? zr : zt], 0.09, 0.07, biru, false); for (const y of [v0, v1]) t.kulit.balok([x, y, 0.5], [x, y, zt], 0.07, 0.07, biru, false) }
  for (let k = 0; k <= 6; k++) { const y = v0 + ((v1 - v0) * k) / 6, h = zr - (Math.abs(y - m) / (m - v0)) * (zr - zt); t.kulit.balok([u0, y, h], [u1, y, h], 0.09, 0.07, biru, false); t.kulit.balok([u0, y, 0.5], [u0, y, h], 0.06, 0.06, biru, false) }
  const a = seeded(77); for (let i = 0; i < 16; i++) t.juntai(a, u0 + 0.8 + a() * 4.4, v0 + 0.8 + a() * 7, 0.95, 0.4, 0.7, 0.3, 22, HIJAU, 0.05, (["lebar", "pakis", "hati"] as const)[i % 3]!)
}

/** Stasiun cuaca: dua petak berpagar kawat berduri, sangkar meteorologi, penakar hujan, panci penguapan, menara merah-putih. */
function stasiunCuaca(l: Lahan, a: () => number) {
  const t = l.t, tiang = cat(0x9fb4ae, 0.5, B.polos, 0.7, 0.1), kawat = cat(0x9aa3a3, 0.3, B.polos, 0.6, 0.4), putih = cat(0xe9e9e4, 0.5, B.polos, 0.7), H = 2.35
  const p: ReadonlyArray<ReadonlyArray<Xy>> = [[[-88.1, 155.3], [-79.6, 155.3], [-79.6, 167.7], [-88.1, 167.7], [-88.1, 155.3]], [[-79.6, 155.4], [-72.3, 155.4], [-72.3, 165.2], [-79.6, 165.2]]]
  for (const g of p) for (let i = 0; i + 1 < g.length; i++) {
    const u = g[i]!, v = g[i + 1]!, L = Math.hypot(v[0] - u[0], v[1] - u[1]), n = Math.round(L / 3), nx = (v[1] - u[1]) / L, ny = -(v[0] - u[0]) / L; pagarKawat(l, u, v, H); t.di(0, 0, 0, 0)
    // square posts whose tips bend outwards and carry three strands of barbed wire
    const di = (k: number, d: number, h: number): V3 => { const x = u[0] + ((v[0] - u[0]) * k) / n, y = u[1] + ((v[1] - u[1]) * k) / n; return [x + nx * d, y + ny * d, l.z(x, y) + h] }
    for (let k = 0; k <= n; k++) { t.kulit.balok(di(k, 0, -0.1), di(k, 0, H + 0.05), 0.075, 0.075, tiang, false); t.kulit.balok(di(k, 0, H + 0.03), di(k, 0.32, H + 0.42), 0.05, 0.05, tiang, true) }
    for (let k = 0; k < n; k++) for (const s of [0.3, 0.65, 1]) t.rinci.balok(di(k, 0.32 * s, H + 0.39 * s + 0.03), di(k + 1, 0.32 * s, H + 0.39 * s + 0.03), 0.012, 0.012, kawat, false)
  }
  const sangkar = (x: number, y: number) => { t.di(x, y, 0, l.z(x, y)); for (const u of [-0.36, 0.36]) for (const v of [-0.36, 0.36]) t.kulit.kotak(u - 0.03, v - 0.03, 0, u + 0.03, v + 0.03, 1.15, putih, "k"); t.kulit.kotak(-0.42, -0.42, 1.15, 0.42, 0.42, 1.9, putih, ""); for (let i = 0; i < 8; i++) t.rinci.kotak(-0.45, -0.45, 1.2 + i * 0.085, 0.45, 0.45, 1.215 + i * 0.085, putih, ""); t.kulit.kotak(-0.52, -0.52, 1.93, 0.52, 0.52, 2.0, putih, "") }
  sangkar(-81.2, 159.8); sangkar(-74.7, 157.1); sangkar(-81, 166.4)
  // rain gauges, thermometers on short stands, a pan of water on its pallet, logger boxes on posts
  for (const [x, y] of [[-84.9, 162.4], [-83.5, 162.5], [-84.6, 164.8], [-82.8, 164.6], [-84, 160.6], [-83.9, 159.2], [-83.9, 157.3], [-86.6, 158.2]] as const) { t.di(x, y, a() * 3, l.z(x, y)); const h = 0.5 + a() * 0.7; t.kulit.silinder(0, 0, 0, h, 0.03, 0.03, 8, baja); t.kulit.silinder(0, 0, h, h + 0.32, 0.1, 0.1, 14, a() < 0.5 ? putih : baja); t.rinci.kotak(-0.16, -0.16, 0, 0.16, 0.16, 0.05, cat(0xb0aa9b, 0.6, B.beton), "k") }
  t.di(-86.6, 156.8, 0, l.z(-86.6, 156.8)); for (let i = 0; i < 5; i++) t.kulit.kotak(-0.7, -0.62 + i * 0.28, 0.02, 0.7, -0.5 + i * 0.28, 0.12, cat(0x8a6a48, 0.5, B.kayu), ""); t.kulit.silinder(0, 0, 0.12, 0.38, 0.6, 0.6, 28, baja, false); t.kulit.busur(0, 0, 0.585, 0.2, 0.38, 28, baja, 0, TAU, true); t.kulit.cakram(0, 0, 0.32, 0.585, 28, { b: B.polos, w: 0x5f7f86, r: 0.15 })
  for (const [x, y, w] of [[-81.6, 157.4, 0xb9bdbb], [-85.8, 163.3, 0xd9d9d2], [-77.6, 164.4, 0xb9bdbb], [-73.6, 160.8, 0xd9d9d2]] as const) { t.di(x, y, a(), l.z(x, y)); t.kulit.silinder(0, 0, 0, 1.75, 0.035, 0.035, 8, baja); t.kulit.kotak(-0.24, -0.12, 1.05, 0.24, 0.12, 1.7, cat(w, 0.5, B.polos, 0.6)); t.rinci.balok([0, 0, 1.7], [0.5, 0, 2.05], 0.03, 0.03, baja) }
  // white instrument hut on the north side: louvred doors, flat roof
  t.di(-86.4, 166.2, 0.12, l.z(-86.4, 166.2)); t.kulit.kotak(-1.2, -0.6, 0, 1.2, 0.6, 1.9, putih); t.kulit.kotak(-1.35, -0.75, 1.9, 1.35, 0.75, 1.99, cat(0xf0f0ec, 0.5), ""); for (const x of [-0.6, 0.6]) for (let i = 0; i < 12; i++) t.rinci.kotak(x - 0.5, -0.62, 0.25 + i * 0.12, x + 0.5, -0.6, 0.29 + i * 0.12, cat(0xc9cac4), "n")
  // the lattice mast in red and white, ten metres high, with vanes; a thin black pole beside it
  { const x = -83.6, y = 164.2, z = l.z(x, y), T = 10.4, R = 0.17, k = [0, 1, 2].map((i): Xy => [Math.cos((i / 3) * TAU) * R, Math.sin((i / 3) * TAU) * R]), warna = (h: number) => (Math.floor(h / 1.3) % 2 ? putih : cat(0xb23127, 0.4, B.polos, 0.7)); t.di(x, y, 0.4, z); t.kulit.kotak(-0.4, -0.4, -0.1, 0.4, 0.4, 0.12, cat(0xa9a498, 0.7, B.beton), "k")
    for (let h = 0; h < T; h += 0.65) for (let i = 0; i < 3; i++) { const p = k[i]!, q = k[(i + 1) % 3]!, c = warna(h + 0.1), g = Math.min(T, h + 0.65); t.kulit.balok([p[0], p[1], h], [p[0], p[1], g], 0.035, 0.035, c, false); t.rinci.balok([p[0], p[1], h], [q[0], q[1], g], 0.016, 0.016, c, false); t.rinci.balok([p[0], p[1], g], [q[0], q[1], g], 0.016, 0.016, c, false) }
    t.kulit.balok([-0.9, 0, T - 0.2], [0.9, 0, T - 0.2], 0.03, 0.03, baja); for (const s of [-0.9, 0.9]) { t.rinci.silinder(s, 0, T - 0.2, T + 0.2, 0.02, 0.02, 6, baja); for (let i = 0; i < 3; i++) { const g = (i / 3) * TAU; t.rinci.balok([s, 0, T + 0.2], [s + Math.cos(g) * 0.14, Math.sin(g) * 0.14, T + 0.2], 0.012, 0.012, besiTua, false); t.rinci.silinder(s + Math.cos(g) * 0.16, Math.sin(g) * 0.16, T + 0.17, T + 0.23, 0.035, 0.035, 8, besiTua) } }
    for (let i = 0; i < 3; i++) { const g = (i / 3) * TAU + 0.5; t.rinci.balok([0, 0, T * 0.62], [Math.cos(g) * 3.2, Math.sin(g) * 3.2, 0], 0.012, 0.012, baja, false) }
    t.di(-81.9, 163.2, 0, l.z(-81.9, 163.2)); t.kulit.silinder(0, 0, 0, 9.6, 0.045, 0.03, 9, besiTua); t.rinci.kotak(-0.3, -0.02, 6.4, 0.3, 0.02, 6.5, besiTua, ""); t.rinci.kotak(-0.28, -0.12, 6.5, -0.12, 0.12, 6.9, putih, "") }
}

/** Utara Labtek X: dinding beton rendah dengan tanaman rambat, cermin tikungan, gudang gas, lalu pelataran CADL. */
export function halamanKimia(l: Lahan) {
  const t = l.t, a = seeded(1940), beton = cat(0x8d8a82, 1), putih = cat(0xe2e1db, 0.6, B.plester)
  // two lengths of planter wall, the western one nearer the road, creepers standing on them and spilling over the road side
  for (const [x0, ya, x1, yb, tinggi] of [[-127.5, 272.45, -107.4, 273.66, 0.88], [-107.7, 271.05, -79.6, 271.05, 0.74]] as const) {
    const n = Math.round((x1 - x0) / 2.5), y = (x: number) => ya + ((yb - ya) * (x - x0)) / (x1 - x0), z = (x: number) => l.z(x, Math.max(273.5, y(x) + 0.7)); t.di(0, 0, 0, 0)
    for (let i = 0; i < n; i++) {
      const u = x0 + ((x1 - x0) * i) / n, v = x0 + ((x1 - x0) * (i + 1)) / n, q = (x: number, d: number, h: number): V3 => [x, y(x) + d, z(x) + h]
      t.kulit.bidang([q(v, 0.14, -0.9), q(u, 0.14, -0.9), q(u, 0.14, tinggi), q(v, 0.14, tinggi)], beton); t.kulit.bidang([q(u, -0.04, tinggi), q(v, -0.04, tinggi), q(v, 0.14, tinggi), q(u, 0.14, tinggi)], beton); t.kulit.bidang([q(u, -1.5, tinggi - 0.12), q(v, -1.5, tinggi - 0.12), q(v, -0.04, tinggi - 0.12), q(u, -0.04, tinggi - 0.12)], cat(0x4a3c2e, 0.3, B.tanah))
      if (i === 0) t.kulit.bidang([q(u, 0.14, -0.9), q(u, -1.5, -0.9), q(u, -1.5, tinggi), q(u, 0.14, tinggi)], beton); if (i === n - 1) t.kulit.bidang([q(v, -1.5, -0.9), q(v, 0.14, -0.9), q(v, 0.14, tinggi), q(v, -1.5, tinggi)], beton)
      if (i % 4 === 2) t.rinci.bidang([q(u + 0.006, 0.142, -0.4), q(u - 0.006, 0.142, -0.4), q(u - 0.006, 0.142, tinggi), q(u + 0.006, 0.142, tinggi)], cat(0x6a665c, 0.6))
    }
    const q = (x: number, d: number, h: number): V3 => [x, y(x) + d, z(x) + h], tempel = (x: number, w: number, za: number, zb: number, c: Cat) => t.rinci.bidang([q(x + w, 0.143, za), q(x - w, 0.143, za), q(x - w, 0.143, zb), q(x + w, 0.143, zb)], c)
    // weep pipes just above the grass; lime and soot where water has run down from the planter
    for (let x = x0 + 0.8; x < x1 - 0.3; x += 1.5) { tempel(x, 0.032, 0.09, 0.15, cat(0x1e1c18, 0.3)); tempel(x + 0.01, 0.03, -0.1, 0.09, cat(0x6d685c, 1)) }
    rambatan(l, [[x0 + 0.03, y(x0)], [x1 - 0.03, y(x1)]], (x) => z(x) + tinggi, { lebar: 1.3, naik: 0.5, turun: tinggi > 0.8 ? 0.32 : 0.2, muka: 0.14 }, a, HIJAU_RAMBAT)
  }
  // convex mirror on a leaning post, no-parking sign
  { const x = -120.1, y = 273.35, R = 0.3, H = 2.56, pipa = cat(0x8f8a80, 0.8, B.polos, 0.7, 0.3), oranye = cat(0xb5583a, 0.7, B.polos, 0.75), lingkar = (r: number, d: number): Array<V3> => Array.from({ length: 29 }, (_, k): V3 => [0.03 + Math.cos((k / 28) * TAU) * r, d, H + Math.sin((k / 28) * TAU) * r]); t.di(x, y, 2.4, l.z(x, 273.7)); t.kulit.balok([0, 0, -0.1], [0.03, 0.03, H - 0.1], 0.055, 0.055, pipa)
    t.kulit.kisi([0.04, 0.3, 0.56, 0.82, 1.05].map((g) => lingkar(Math.sin(g) * (R - 0.015) / Math.sin(1.05), -0.02 - (Math.cos(g) - Math.cos(1.05)) * 0.13)), { b: B.polos, w: 0xb9c0ba, r: 0.07, m: 1 }, true); t.kulit.kisi([lingkar(R, -0.03), lingkar(R, 0.0), lingkar(R * 0.72, 0.05), lingkar(0.02, 0.06)], oranye, true)
    // the little hood over its upper half
    const topi = (d: number, r: number): Array<V3> => Array.from({ length: 15 }, (_, k): V3 => { const g = 0.12 + (k / 14) * (Math.PI - 0.24); return [0.03 + Math.cos(g) * r, d, H + Math.sin(g) * r] }); t.kulit.kisi([topi(-0.02, R + 0.004), topi(-0.13, R + 0.012)], oranye, true); t.kulit.kisi([topi(-0.02, R), topi(-0.13, R + 0.008)], cat(0xc58a6c, 0.7, B.polos, 0.8)) }
  rambu(l, -93.8, 271.35, Math.PI, "larangparkir"); t.di(0, 0, 0, 0); t.kulit.kotak(-107.05, 270.2, 15.36, -106.77, 270.24, 15.7, putih, "")
  // gas store: two white huts on a fenced pad, motorbike bays beside them
  for (const [x0, y0, x1, y1] of [[-77.9, 264.4, -72.6, 269], [-77.9, 258.9, -72.4, 263.2]] as const) { const z = l.z((x0 + x1) / 2, (y0 + y1) / 2); t.di(0, 0, 0, z); t.kulit.kotak(x0, y0, -0.3, x1, y1, 2.9, putih); t.kulit.kotak(x0 - 0.3, y0 - 0.3, 2.9, x1 + 0.3, y1 + 0.3, 3.08, cat(0xd3d1c8, 0.8, B.dak), ""); t.kulit.kotak(x0 + 1, y0 - 0.02, 0, x0 + 2.8, y0, 2.2, cat(0x5a6b78, 0.5, B.polos, 0.7, 0.2), "nk"); for (let i = 0; i < 7; i++) t.rinci.kotak(x0 + 3.4, y0 - 0.03, 1.5 + i * 0.12, x0 + 4.8, y0, 1.56 + i * 0.12, cat(0x8c9092), "nk") }
  pagarKawat(l, [-79.4, 258.7], [-79.4, 270], 1.9)
  for (let y = 259.4; y < 272; y += 1.55) l.garis([[-71.6, y], [-66.4, y]], 0.09, catPutih, null, { lapis: "beton" })
  // yellow bay lines on the paved yards behind Labtek X and round CADL, each where the orthophoto has it
  const kuning = cat(0xc9a13f, 0.8), blok = { lapis: "conblock", dz: 0.01 } as const, lantai = { lapis: "beton", dz: 0.01 } as const, aspal = { lapis: "aspal" } as const
  for (const x of [-137.5, -135, -132.6, -130.2, -127.9, -125.6, -123.2, -120.7, -118.4, -115.9, -113.6]) l.garis([[x, 254.1], [x, 258.6]], 0.1, kuning, null, lantai); for (const x of [-130.1, -127.8, -125.4, -123.2]) l.garis([[x, 263.9], [x, 267.5]], 0.1, kuning, null, lantai)
  for (const x of [-103.9, -101.4, -98.7, -96.1, -93.4, -90.75, -88.1, -85.5, -83.2]) l.garis([[x, 279.9], [x, 284.7]], 0.11, kuning, null, blok); for (const y of [286.2, 288.8, 291.4, 294, 296.7, 299.3, 301.9, 304.5, 307.1, 309.7, 312.3]) l.garis([[-69.4, y], [-64.4, y]], 0.11, kuning, null, blok); l.garis([[-64.45, 284.9], [-64.45, 313.9]], 0.1, kuning, null, blok); for (const y of [354.4]) l.garis([[-100, y], [-88, y]], 0.1, kuning, null, blok); for (let x = -100; x < -87.6; x += 2.4) l.garis([[x, 349.6], [x, 354.4]], 0.1, kuning, null, blok)
  for (const y of [285.6, 288.1, 290.6, 293.1, 295.6]) l.garis([[-127.2, y], [-123.1, y]], 0.12, catPutih, null, aspal); for (const y of [284.2, 286.6, 289.8, 292.3, 294.8]) l.garis([[-137, y], [-132.4, y]], 0.12, catPutih, null, aspal)
  // a course of pale worn slabs behind CADL's kerb, no two alike
  { const p: ReadonlyArray<Xy> = [[-113.42, 299], [-113.42, 284.15], [-112.74, 282.55], [-111.68, 281.22], [-109.5, 279.67], [-62.9, 279.6]]; let sisa = 0
    for (let i = 0; i + 1 < p.length; i++) { const [A, C] = [p[i]!, p[i + 1]!], L = Math.hypot(C[0] - A[0], C[1] - A[1]), u: Xy = [(C[0] - A[0]) / L, (C[1] - A[1]) / L], P = (s: number, d: number): Xy => [A[0] + u[0] * s - u[1] * d, A[1] + u[1] * s + u[0] * d]
      for (let s = sisa; s < L - 0.1;) { const e = Math.min(L, s + 0.75 + a() * 0.6), m = 0.012 + a() * 0.015; l.hampar([P(s + m, -0.25), P(e - m, -0.25 + a() * 0.03), P(e - m * a() * 2, 0.26), P(s + m, 0.25 - a() * 0.04)], cat([0xc3b9a6, 0xb5ab98, 0xcdc4b3, 0xaaa08e, 0xbfb6a6][Math.floor(a() * 5)]!, 0.9, B.beton), { lapis: "beton", dz: 0.012 }); s = e } sisa = 0.02 } }
  // Jalan V: stop lines on either side of the crossing, the line between the lanes
  l.garis([[-66, 276.1], [-66, 279]], 0.32, catPutih, null, aspal); l.garis([[-74.5, 276.25], [-66.1, 275.95]], 0.18, catPutih, null, aspal); l.garis([[-61.2, 272.5], [-61.2, 275.65]], 0.32, catPutih, null, aspal); l.garis([[-61.1, 275.65], [-51.9, 275.4]], 0.13, catPutih, null, aspal)
  // the low double kerb wall between CADL's yard and the building east of it
  penahan(l, [[-62.3, 279.7], [-62.75, 287], [-63.3, 296.5]], (i) => l.z(-62.8, 279.7 + i * 8) + 0.42, beton, cat(0xd9d7cf, 0.7, B.beton))
  // ------------------------------------------------ east of CADL: the generator house and the low wing that links it
  const abu = cat(0xb3b1a7, 0.8, B.dak), kusam = cat(0xdcdad1, 0.7, B.plester)
  { const x0 = -71.7, x1 = -64.7, y0 = 317, y1 = 335.4, z = l.z(-68, 326); t.di(0, 0, 0, z); t.tembok([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], -0.5, 5.2, kusam); t.pelat([[x0 - 0.15, y0 - 0.15], [x1 + 0.15, y0 - 0.15], [x1 + 0.15, y1 + 0.15], [x0 - 0.15, y1 + 0.15]], 4.9, 5.35, abu, kusam, null); t.kulit.kotak(x0 + 1.6, y0 + 3.6, 5.35, x1 - 1.4, y0 + 9, 5.75, cat(0xc9c7bd, 0.6, B.beton)); for (let y = y0 + 1.6; y < y1 - 2; y += 4.2) { t.kulit.kotak(x0 - 0.03, y, 0.1, x0, y + 2.6, 2.9, cat(0x4b5053, 0.5, B.polos, 0.7, 0.2), "tk"); for (let i = 0; i < 9; i++) t.rinci.kotak(x0 - 0.07, y, 0.35 + i * 0.28, x0 - 0.03, y + 2.6, 0.4 + i * 0.28, cat(0x7d8386, 0.3, B.polos, 0.6, 0.3), "t") } }
  { const x0 = -78, x1 = -66.5, y0 = 336.6, y1 = 344, z = l.z(-72, 340); t.di(0, 0, 0, z); t.tembok([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], -0.5, 3.6, kusam); t.pelat([[x0 - 0.3, y0 - 0.3], [x1 + 0.3, y0 - 0.3], [x1 + 0.3, y1 + 0.3], [x0 - 0.3, y1 + 0.3]], 3.5, 3.72, cat(0xd2d0c7, 0.8, B.dak), kusam, null); for (let x = x0 + 1; x < x1 - 1.4; x += 2.6) t.kulit.kotak(x, y0 - 0.03, 1, x + 1.6, y0, 2.4, cat(0x3d464b, 0.2, B.polos, 0.3), "nk") }
}

/**
 * Jalan E di antara FTMD dan kedua Labtek biru: garis jalur parkir, petak miring, jalan turun ke halaman belakang Labtek X
 * di balik dinding bertanaman, dan pelataran di barat bangunan heliks. Semua letaknya dari ortofoto.
 */
export function jalanE(l: Lahan) {
  const t = l.t, a = seeded(193052878), aspal = { lapis: "aspal" } as const, beton = cat(0x9c988c, 0.95, B.beton), kepala = cat(0xb9b5a8, 0.8, B.beton), putih = cat(0xd9d8d1, 0.6), hijau = [0x3f5f28, 0x4d7030, 0x355222, 0x5a7c36]
  const g = (p: ReadonlyArray<Xy>, w = 0.12, c: Cat = catPutih) => l.garis(p, w, c, null, aspal)
  g([[-152.4, 200.4], [-152.4, 193.1], [-150.1, 193.1]]); g([[-150.1, 180.2], [-152.4, 180.2], [-152.4, 151], [-151.95, 148.1], [-150.5, 145.5], [-148.1, 143.9], [-145.4, 143.45], [-137.2, 143.45]])
  for (const y of [174.7, 169.3, 163.9, 158.5]) g([[-152.4, y], [-150.1, y]]); for (const [p, q] of [[[-152.2, 149.6], [-150.2, 151.4]], [[-151.6, 147.3], [-149.7, 149]], [[-150.2, 145.5], [-148.2, 147.2]], [[-148, 144.1], [-145.8, 146.4]]] as const) g([p, q], 0.14)
  for (const [p, q] of [[[-149.7, 190.7], [-146.4, 192.7]], [[-149.7, 188], [-146.2, 190]], [[-149.6, 185.2], [-146.1, 187.3]], [[-149.5, 182.9], [-146.2, 184.9]]] as const) g([p, q])
  // orange hatching beside the planted wall, two arrows
  const jingga = cat(0xc4862e, 0.85, B.polos, 0.95), tepi: ReadonlyArray<Xy> = [[-151.95, 250.2], [-151.9, 254.2], [-151.2, 258.4]]
  g(tepi, 0.2, jingga); for (let i = 0; i < 9; i++) { const y = 250.4 + i, x = y < 254.2 ? -151.95 : -151.9 + ((y - 254.2) / 4.2) * 0.7; g([[x, y], [x - 0.62, y - 0.85]], 0.17, jingga) }
  const panah = (x: number, y: number, h: number) => { const c = Math.cos(h), s = Math.sin(h), P = (u: number, v: number): Xy => [x + c * u - s * v, y + s * u + c * v]; l.hampar([P(-1, -0.09), P(0.25, -0.09), P(0.25, 0.09), P(-1, 0.09)], jingga, aspal); l.hampar([P(0.25, -0.34), P(1, 0), P(0.25, 0.34)], jingga, aspal) }
  panah(-154.4, 251.7, -Math.PI / 2); panah(-152.6, 226, Math.PI * 0.72)
  // ------------------------------------------------ the planted wall that holds the road above the lane
  const naik = (y: number) => l.z(-152.9, Math.min(y, 258)), Y = Array.from({ length: 15 }, (_, i) => 231 + i * 1.86), timur = (_y: number) => -149.92, barat = (y: number) => -151.95 + Math.max(0, y - 254) * 0.16
  penahan(l, [[-150.55, 229.6], ...Y.map((y): Xy => [timur(y), y])], (i) => naik(i === 0 ? 229.6 : Y[i - 1]!) + 0.42, beton, kepala, 0.8); penahan(l, Y.map((y): Xy => [barat(y), y]), (i) => naik(Y[i]!) + 0.24, beton, kepala, 0.4); penahan(l, [[-150.55, 229.6], [-151.95, 231]], () => naik(230) + 0.3, beton, kepala, 0.4)
  t.di(0, 0, 0, 0); t.kulit.kisi([Y.map((y): V3 => [timur(y), y, naik(y) + 0.3]), Y.map((y): V3 => [barat(y), y, naik(y) + 0.16])], cat(0x4a3c2e, 0.4, B.tanah))
  for (let y = 231.4; y < 256.6; y += 0.36) { const h = naik(y) + 0.25; t.juntai(a, -151.35 + a() * 0.25, y, h, 0.5, 0.5 + a() * 0.3, 0.12, 24, hijau, 0.01, "pagar"); t.juntai(a, -150.5, y + 0.15, h, 0.46, 0.44 + a() * 0.26, 0.15, 24, hijau, 0.01, "pagar"); if (a() < 0.4) t.juntai(a, -149.95, y, h + 0.12, 0.24, 0.14, 0.2 + a() * 0.5, 14, hijau, 0, "pagar") }
  // white posts with a single rail on the wall, the pillar at its foot
  const rel: Array<V3> = []; for (let y = 231.4; y < 257; y += 2.1) { const h = naik(y) + 0.45; t.kulit.kotak(-149.98, y - 0.05, h, -149.88, y + 0.05, h + 0.75, putih, "k"); rel.push([-149.93, y, h + 0.68]) }
  t.rinci.pipa(rel, 0.022, 6, putih); { const z = l.z(-150.6, 229.4); t.kulit.kotak(-150.85, 229.25, z - 0.3, -150.35, 229.75, z + 1.15, putih); t.kulit.kotak(-150.92, 229.18, z + 1.15, -150.28, 229.82, z + 1.24, kepala, "") }
  // the bank round the yard ends in a stained low wall; a white water tank in the corner of Labtek X
  penahan(l, [[-149.9, 257.1], [-149.7, 258], [-147.4, 260.3], [-145.1, 262.5], [-142.3, 264.8], [-139.4, 266.95], [-136.3, 268.2], [-133.2, 269.25], [-126.5, 269.25]], (i) => 11.45 + (i % 2) * 0.02, beton, cat(0x8d897c, 0.95, B.beton), 0.5)
  { const z = l.z(-144.3, 229.4); t.di(-144.3, 229.4, 0, z); t.kulit.kotak(-0.75, -0.75, -0.2, 0.75, 0.75, 0.12, beton); t.kulit.silinder(0, 0, 0.12, 1.5, 0.6, 0.6, 24, cat(0xdadcda, 0.5, B.polos, 0.6)); t.kulit.silinder(0, 0, 1.5, 1.72, 0.6, 0.24, 24, cat(0xd3d5d3, 0.5, B.polos, 0.6)) }
  // ------------------------------------------------ the tiled court west of the helix building, its low wall and hedges
  const nat = cat(0xc9c4b6, 0.7, B.beton), di = { lapis: "beton", dz: 0.008 } as const; for (let x = -140.2; x < -130.2; x += 1.42) l.garis([[x, 205.8], [x, 214.5]], 0.1, nat, null, di); for (let y = 205.8; y < 214.6; y += 1.45) l.garis([[-140.2, y], [-130.4, y]], 0.1, nat, null, di)
  penahan(l, [[-140.6, 205.45], [-133, 205.4], [-126, 205.35]], (i) => l.z(-140.6 + i * 7.3, 205.4) + 0.34, kepala, cat(0xd2cfc4, 0.7, B.beton), 0.3)
  for (const y of [204.4, 203.2, 201.9]) for (let x = -140.2; x < -126.2; x += 0.62) if (a() < 0.93) { t.di(0, 0, 0, 0); t.juntai(a, x + a() * 0.2, y + (a() - 0.5) * 0.4, l.z(x, y) + 0.55, 0.52, 0.42 + a() * 0.25, 0.55, 26, [0x33502a, 0x3d5c2c, 0x2b4623], 0, "pagar") }
  for (const [x, y, r] of [[-136.2, 206.9, 0.85], [-134.9, 206.6, 0.7], [-139.5, 206.7, 0.5]] as const) { t.di(0, 0, 0, 0); for (let i = 0; i < 4; i++) t.juntai(a, x + (a() - 0.5) * r, y + (a() - 0.5) * r * 0.6, l.z(x, y) + 0.4 + a() * 0.3, r * 0.7, 0.5, 0.35, 26, hijau, 0.01, "lebar") }
  // ------------------------------------------------ the kerbed plot beside Labtek XI, a low grey shed south of it
  penahan(l, [[-142.6, 171.55], [-149.85, 171.55], [-149.85, 178.7], [-149.3, 180.2], [-147.6, 181.05], [-145.9, 181.05]], (i) => l.z(i < 2 ? -142.6 - i * 7 : -149, i < 2 ? 171.5 : 176) + 0.16, kepala, putih, 0.3)
  for (const [x, y, r, w] of [[-147.7, 173.4, 1.15, [0x6b2d2a, 0x7d3a30, 0x5a3a2a]], [-148.6, 178.6, 0.7, hijau], [-146.9, 179.4, 0.8, hijau], [-144.6, 176.6, 0.55, hijau], [-143.6, 174.6, 0.6, [0x6a8a3a, 0x7d9a44]], [-145.1, 173.2, 0.5, hijau]] as const) { t.di(0, 0, 0, 0); for (let i = 0; i < 5; i++) t.juntai(a, x + (a() - 0.5) * r, y + (a() - 0.5) * r, l.z(x, y) + 0.45 + a() * r * 0.7, r * 0.75, 0.55, 0.4, 30, w, 0.01, "lebar") }
  { const x0 = -147.3, x1 = -142.7, y0 = 162.3, y1 = 166.3, z = l.z(-145, 164.3), seng = cat(0x9a9c99, 0.75, B.spandek, 0.9, 0.15); t.di(0, 0, 0, z); t.tembok([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], -0.4, 2.35, cat(0xc9c5b8, 0.8)); t.kulit.balok([x0 - 0.35, (y0 + y1) / 2, 2.55], [x1 + 0.35, (y0 + y1) / 2, 2.36], y1 - y0 + 0.7, 0.06, seng); t.kulit.kotak(x0 - 0.03, y0 + 1, 0, x0, y0 + 1.95, 2.05, cat(0x6b7376, 0.6, B.polos, 0.8, 0.1), "tk"); t.kulit.kotak(x0 - 0.03, y0 + 2.6, 1.1, x0, y0 + 3.5, 1.9, cat(0x3d464b, 0.2, B.polos, 0.3), "tk") }
}

/** Pohon di kawasan ini: juniper di kiri tangga SITH, tabebuya perak di tikungan ramp, pohon muda di belakang batu nama; tajuk di
 * sepanjang Jalan E menurut ortofoto (di citra satelit tajuk setinggi ini tergeser lima meter ke selatan). */
export const POHON_BARAT_LAUT: ReadonlyArray<readonly [number, number, number, number, string]> = [[-115.6, 148.1, 2.65, 11.3, "juniper"], [-100.1, 148.6, 3.2, 6.2, "kecil"], [-86.3, 153.6, 3.4, 11, "rindang"], [-99.4, 170.4, 2.6, 8.5, "kecil"], [-133.4, 146.8, 6.4, 14.5, "rindang"], [-68.4, 149.9, 8.2, 17, "trembesi"], [-69.8, 158.4, 5.4, 15, "rindang"],
  [-149.4, 207.2, 8.6, 17, "rindang"], [-137.6, 217.6, 6.2, 13, "rindang"], [-147.6, 219.7, 2.5, 4.6, "kecil"], [-145.6, 197.4, 4.4, 11, "rindang"], [-148.9, 155.4, 4.3, 8.4, "kuning"], [-142.2, 160.4, 5.8, 13, "rindang"], [-146.3, 149.9, 3.9, 9, "kecil"], [-159.6, 146.4, 4.4, 10.5, "palem"],
  [-148.2, 264.6, 5.4, 13, "rindang"], [-141.3, 269.2, 5.6, 14, "rindang"], [-131.8, 271.4, 4.4, 10.5, "rindang"], [-146.6, 260.2, 2.3, 6, "kecil"], [-159.4, 261.4, 6.4, 15, "rindang"], [-155.6, 270.8, 6.2, 16, "rindang"], [-163.4, 270.4, 5.8, 15, "rindang"], [-145.4, 281.2, 6.4, 15, "rindang"], [-153.4, 281.6, 6.6, 16, "rindang"], [-161.4, 283.2, 5.6, 14, "rindang"],
  [-140.4, 290.2, 5.8, 14.5, "rindang"], [-148.2, 292.6, 7, 17, "rindang"], [-139.6, 299.4, 5.8, 14, "rindang"], [-122.9, 271.4, 1.9, 4.3, "kecil"], [-123.4, 281.6, 2.4, 5, "kecil"], [-121.8, 290.6, 4.8, 10.5, "ketapang"], [-121.9, 300, 4.4, 10, "rindang"]]
/** Petak yang pohonnya ditata ulang di atas; pohon dari citra di dalamnya tidak dipakai. x0, y0, x1, y1. */
export const TATA_ULANG_BARAT_LAUT: ReadonlyArray<readonly [number, number, number, number]> = [[-166, 175.5, -126, 304], [-156.5, 147, -141, 176]]
export const BERSIH_BARAT_LAUT: ReadonlyArray<readonly [number, number, number]> = [[-84.9, 158.5, 3], [-100.1, 149.4, 2], [-115.1, 148.2, 2], [-124.5, 158.5, 3], [-121.7, 150.4, 2], [-98.5, 161.2, 2], [-131.2, 160.4, 2], [-118.9, 160.9, 2], [-137.2, 145.4, 2], [-66.6, 160.8, 2], [-64, 145.1, 2], [-74.3, 145.2, 2], [-121.7, 258.1, 2], [-116.6, 257.8, 2], [-74.8, 269.9, 3]]
