/**
 * Halaman Bioskop Kampus (LFM): jalan kecil di mukanya, tanjakan paving berlumut ke arah lapangan di antara bedeng tanaman
 * teduh, petak lili dan hanjuang kuning di muka serambi kantin, dan rumput di antara balai ini dengan Aula Timur.
 *
 * Letak dan tingginya dari foto A2613-ITB-Gedung_LFM yang kameranya dipecahkan; halaman selatannya dari ortofoto dan citra
 * 2024. Dikarang: lanjutan setapak ke lapangan, petak tanaman di barat x 43, semak di bawah pohon-pohon timur laut.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, type Cat, type V3 } from "../gedung/tukang.ts"
import { HIJAU } from "../lapis.ts"
import { daunGugur } from "./boulevard.ts"
import { BATU } from "./gerbang.ts"
import { bola } from "./jalan.ts"
import type { Lahan } from "./lahan.ts"
import { rambu } from "./poros.ts"

const cat = (w: number, k = 0.3, b: number = B.polos, r = 1, m = 0, e = 0): Cat => ({ b, w, k, r, m, e })
const beton = cat(0xa9a294, 0.65, B.beton), betonLumut = cat(0x77755f, 0.7, B.beton), bataGelap = cat(0x4a4038, 0.6, B.bata), pucat = cat(0xc9c5b8, 0.55, B.polos, 0.95), hitam = cat(0x1f2022, 0.25, B.polos, 0.8), galvanis = cat(0xa9aeb0, 0.3, B.polos, 0.55, 0.45)
const TUA = [0x2f4f22, 0x3a5c29, 0x456a30], LILI = [0x467a2c, 0x568c34, 0x68a03e, 0x3a6628], LILI_PUCUK = [0x86b84a, 0x9ccc5c]

/** Pohon yang diganti menurut foto: yang di muka serambi kantin berdiri di petaknya, dua di utara jalan, dua di rumput selatan. */
export const POHON_LFM: ReadonlyArray<readonly [number, number, number, number, string, number]> = [
  [41.2, -85.4, 9, 21, "kenari", 2], [46.6, -68.2, 11, 21, "trembesi", 1], [57, -73.6, 5.5, 15, "rindang", 5], [63.9, -106.8, 3.1, 6.2, "kecil", 1], [74.4, -109, 4.1, 7.6, "kecil", 3],
  [70.6, -80.6, 2.8, 7.4, "kecil", 2], [76.4, -77.2, 3.4, 9, "kecil", 3], [66.4, -71, 3, 8, "kecil", 1], [79, -83.6, 3, 8.4, "kecil", 0]
]

/** Bidang tanjakan: dari tepi jalan (y −77,3) naik ke utara. */
const zTanjak = (y: number) => 2.33 + 0.078 * (y + 77.3)

/** Tepi barat dan timur tanjakan pada ordinat y. */
const kiri = (y: number) => (y < -72.7 ? 43.5 + ((-72.7 - y) / 4.65) * 0.74 : 43.5 - ((y + 72.7) / 4.5) * 0.7), kanan = (y: number) => (y < -72.6 ? 47.25 + ((-72.6 - y) / 4.7) * 1.65 : y < -70.6 ? 47.25 - ((y + 72.6) / 2) * 1.2 : 46.05 - ((y + 70.6) / 2.4) * 0.28)

function tanjakan(l: Lahan) {
  const a = seeded(1195), t = l.di(0, 0, 0, 0), j = t.kulit, r = t.rinci, z = (x: number, y: number) => l.tanah.medan.tinggi(x, y)
  // square setts, olive brown with moss in the joints and thicker towards the shaded edges; the ramp climbs on to a landing at 3.03
  const y0 = -77.35, y1 = -68.2, N = 38, M = 18, titik = (i: number, k: number): V3 => { const y = y0 + ((y1 - y0) * i) / N; return [kiri(y) + ((kanan(y) - kiri(y)) * k) / M, y, zTanjak(y)] }
  const lumut = Array.from({ length: (N + 1) * (M + 1) }, () => a())
  const warna = (i: number, k: number): Cat => { const e = Math.min(k, M - k) / M, g = Math.min(1, 0.2 + 0.9 * Math.max(0, 0.32 - e) * 3 + 0.4 * lumut[i * (M + 1) + k]!), w = [0x7d745d, 0x545d2c]; return cat([16, 8, 0].reduce((s, b) => s | (Math.round(((w[0]! >> b) & 255) * (1 - g) + ((w[1]! >> b) & 255) * g) << b), 0), 0.6, B.beton) }
  j.kisi(Array.from({ length: N + 1 }, (_, i) => Array.from({ length: M + 1 }, (_, k) => titik(i, k))), warna)
  const alur = cat(0x353c20, 0.8, B.polos, 1.3), G = 0.245, V = (x: number, y: number): V3 => [x, y, zTanjak(y) + 0.004]
  for (let i = 0, n = Math.round((y1 - y0) / G); i <= n; i++) { const y = Math.min(y1, y0 + i * G); r.balok(V(kiri(y), y), V(kanan(y), y), 0.022, 0.004, alur, false) }
  // the joints that run uphill keep their distance, so they end at the edge where the ramp narrows
  for (let k = 1; k < 24; k++) { const x = (y: number) => kiri(y) + k * 0.245, n = 24; for (let i = 0; i < n; i++) { const p = y0 + ((y1 - y0) * i) / n, q = y0 + ((y1 - y0) * (i + 1)) / n; if (x(q) < kanan(q) - 0.02 && x(p) < kanan(p)) r.balok(V(x(p), p), V(x(q), q), 0.022, 0.004, alur, false) } }
  // its flanks go down to the ground
  for (let i = 0; i < 12; i++) { const p = y0 + ((y1 - y0) * i) / 12, q = y0 + ((y1 - y0) * (i + 1)) / 12, P = (x: number, y: number, d: number): V3 => [x, y, d ? 2 : zTanjak(y)]; j.bidang([P(kiri(q), q, 1), P(kiri(p), p, 1), P(kiri(p), p, 0), P(kiri(q), q, 0)], betonLumut); j.bidang([P(kanan(p), p, 1), P(kanan(q), q, 1), P(kanan(q), q, 0), P(kanan(p), p, 0)], betonLumut) }
  j.bidang([[kiri(y0), y0, 2.1], [kanan(y0), y0, 2.1], [kanan(y0), y0, zTanjak(y0)], [kiri(y0), y0, zTanjak(y0)]], betonLumut)
  // the landing at its head; four steps lead down from it to the corner of the brown court
  const zk = zTanjak(y1), K: ReadonlyArray<Xy> = [[kiri(y1), y1], [kanan(y1), y1], [45.9, -65.8], [43.44, -65.8], [43.44, -67.9], [kiri(y1), -67.9]]; j.poligon(K, zk, cat(0x7a7259, 0.6, B.beton)); for (let i = 1; i < K.length; i++) { const p = K[i]!, q = K[(i + 1) % K.length]!; j.bidang([[p[0], p[1], 2], [q[0], q[1], 2], [q[0], q[1], zk], [p[0], p[1], zk]], betonLumut) }
  t.dalam(41.84, -65.9, -Math.PI / 2, 0, () => { t.tangga(-0.1, 1.98, 0, 2.32, zk, betonLumut, 0.4) })
  t.dalam(45.75, -71.05, 2.05, 0, () => { j.kotak(-0.62, -0.24, 2.55, 0.62, 0.24, 2.84, betonLumut, "k") })

  // ------------------------------------------------ the parapet beside it, its broken end, and the gravelled way below
  const P0: Xy = [44.12, -77.28], P1: Xy = [43.38, -72.7], arah = Math.atan2(P1[1] - P0[1], P1[0] - P0[0]), L = Math.hypot(P1[0] - P0[0], P1[1] - P0[1])
  t.dalam(P0[0], P0[1], arah, 0, () => {
    const n = 8, S = (x: number, k: number): V3 => { const h = 2.73 + (0.33 * x) / L; return [x, [-0.13, -0.13, -0.1, 0.1, 0.13, 0.13][k]!, k === 0 || k === 5 ? 2 : k === 1 || k === 4 ? h - 0.02 : h] }
    j.kisi(Array.from({ length: 6 }, (_, k) => Array.from({ length: n + 1 }, (_, i) => S((L * i) / n, k))), (_, i) => cat([0xb7b2a6, 0xa49f92, 0xaeaa9c][i % 3]!, 0.6, B.beton)); j.bidang([5, 4, 3, 2, 1, 0].map((k) => S(0, k)), beton); j.bidang([0, 1, 2, 3, 4, 5].map((k) => S(L, k)), beton)
    j.kotak(-0.5, -0.16, 2, 0.02, 0.15, 2.52, beton, "kt"); for (let i = 0; i < 7; i++) bola(r, -0.62 - a() * 0.35, (a() - 0.5) * 0.5, 2.36 + a() * 0.06, 0.05 + a() * 0.07, cat(0x9f998b, 0.6, B.batualam))
  })
  j.balok([43.38, -72.75, 2.6], [42.72, -68.4, 2.95], 0.26, 0.96, beton, true)
  const rendah = (p: Xy, q: Xy, h: number, w = 0.22) => j.balok([p[0], p[1], h / 2 + 1], [q[0], q[1], h / 2 + 1], w, h - 2, beton, true)
  rendah([41.95, -76.84], [41.8, -72.3], 2.7); rendah([41.7, -72.3], [43.5, -72.3], 2.74)
  for (let i = 0; i < 90; i++) { const y = -77 + a() * 4.4; bola(r, 42.15 + a() * 1.2, y, 2.3, 0.025 + a() * 0.035, cat([0x8f897c, 0x77726a, 0xa39c8e][i % 3]!, 0.5, B.batualam)) }
  // iron grating and a slab over the drain at the lane's edge
  r.kotak(43.16, -77.5, 2.24, 43.74, -77.02, 2.3, cat(0x2a2623, 0.6), "k"); for (let x = 43.2; x < 43.72; x += 0.055) r.kotak(x, -77.48, 2.3, x + 0.022, -77.04, 2.325, cat(0x5b5650, 0.6, B.polos, 0.7, 0.5), "k"); j.kotak(41.84, -77.52, 2.2, 43.1, -77.0, 2.33, beton, "k")

  // ------------------------------------------------ planter walls: dark brick beside the ramp, a low edge round the head of it
  const bata = (p: ReadonlyArray<Xy>, naik: (x: number, y: number) => number, H = 0.31) => { for (let i = 0; i + 1 < p.length; i++) { const [A, C] = [p[i]!, p[i + 1]!], n = Math.max(1, Math.ceil(Math.hypot(C[0] - A[0], C[1] - A[1]) / 0.9)); for (let k = 0; k < n; k++) { const Q = (f: number): V3 => { const x = A[0] + (C[0] - A[0]) * f, y = A[1] + (C[1] - A[1]) * f; return [x, y, naik(x, y) + H - 0.35] }; j.balok(Q(k / n), Q((k + 1) / n), 0.2, 0.7, bataGelap, true) } } }
  bata([[48.62, -76.3], [47.4, -72.65]], (_, y) => zTanjak(y), 0.31); bata([[47.4, -72.65], [46.2, -70.6]], (_, y) => zTanjak(y), 0.27); bata([[46.2, -70.6], [45.94, -68.2], [46.05, -65.6]], (x, y) => Math.max(zTanjak(Math.min(y, -68.2)), z(x, y)), 0.24)
}

/** Bedeng teduh di timur tanjakan: pakis haji, pakis sarang burung, filodendron, dan rumput bergaris. */
function bedengTeduh(l: Lahan) {
  const a = seeded(1201), t = l.di(0, 0, 0, 0), z = (x: number, y: number) => l.z(x, y)
  // the sago palm on the corner with its two boulders
  { const x = 50, y = -74.9, h = z(x, y); t.kulit.pipa([[x, y, h - 0.1], [x + 0.02, y, h + 0.2], [x, y + 0.02, h + 0.42]], (i) => [0.19, 0.17, 0.13][i]!, 10, cat(0x4b4034, 0.5, B.kulitkasar)); t.roset(a, x, y, h + 0.38, { n: 58, l: 1.42, lebar: 0.15, tegak: [1.35, -0.05], lengkung: 0.62, w: [0x33582c, 0x3f6a36, 0x2a4a24] }); t.roset(a, x, y, h + 0.36, { n: 12, l: 1.1, lebar: 0.06, tegak: [0.1, -0.5], lengkung: 0.5, w: [0x4a5a2c, 0x5a5230] })
    bola(t.kulit, 50.1, -75.38, h + 0.06, 0.19, cat(0x8b8674, 0.5, B.batualam)); bola(t.kulit, 49.72, -74.45, h + 0.05, 0.15, cat(0x9a7f58, 0.5, B.batualam)); bola(t.kulit, 50.35, -75.1, h + 0.03, 0.12, cat(0x84806f, 0.5, B.batualam)) }
  // pale striped tufts: a big one that hangs over the wall's end, small ones by the lane
  const garis = (x: number, y: number, h: number, q: number, n: number) => t.roset(a, x, y, h, { n, l: q, lebar: 0.013, tegak: [1.45, 0.5], lengkung: 1.5, w: [0x9fae8c, 0xb9c4a4, 0x83976c, 0xc6cdb4] })
  for (const [dx, dy] of [[0, 0], [0.16, 0.12], [-0.12, 0.15], [0.05, -0.16]] as const) garis(47.05 + dx, -71.75 + dy, 2.96, 0.82, 34)
  for (const [x, y, q] of [[48.35, -76.95, 0.5], [48.75, -77.0, 0.42], [49.3, -76.85, 0.38], [51.2, -76.9, 0.36], [53.4, -76.85, 0.4]] as const) garis(x, y, z(x, y) - 0.02, q, 36)
  // bird's-nest ferns with broad bright straps
  for (const [x, y, q, n] of [[49.9, -69.1, 1.25, 22], [47.3, -69.3, 1.05, 18], [48.6, -70.4, 0.9, 16], [51.4, -70, 1.15, 20], [46.9, -66.9, 1, 18]] as const) t.roset(a, x, y, z(x, y) + 0.05, { n, l: q, lebar: 0.16, tegak: [1.4, 0.45], lengkung: 0.7, w: [0x4f8a2a, 0x62993a, 0x3f7424, 0x7bb046] })
  // philodendron: loose heaps of big lobed leaves over a dark core
  for (const [x, y, r, h] of [[52.6, -72.9, 1.1, 1.25], [51.3, -72.2, 0.95, 1.1], [53.9, -72.2, 1.05, 1.15], [50.2, -71.9, 0.8, 0.95], [54.6, -73.6, 0.8, 0.85], [52.4, -71.2, 1, 1.2]] as const) { t.perdu(a, x, y, z(x, y) - 0.05, r * 0.82, h * 0.84, [0x24401c, 0x2c4c22], { jenis: "hati", s: 0.22, rapat: 0.7 }); t.juntai(a, x, y, z(x, y) + h * 0.62, r * 1.02, h * 0.42, h * 0.5, Math.round(95 * r * r + 30), [0x35642a, 0x437a32, 0x2c5422, 0x5a9438], 0, "kipas"); t.juntai(a, x, y, z(x, y) + h * 0.6, r * 1.05, h * 0.46, h * 0.5, Math.round(40 * r), [0x6aa03c, 0x4d8434], 0, "hati") }
  // yellow shrubs, and the low dark cover between them
  for (const [x, y, r, h] of [[50.6, -68.2, 0.5, 1.15], [56.9, -71.4, 0.55, 0.9], [58.4, -74.3, 0.5, 0.8]] as const) t.perdu(a, x, y, z(x, y) - 0.05, r, h, [0x9ba03a, 0xb7b23f], { jenis: "lebar", pucuk: [0xe0cf45, 0xd2c23c] })
  const kosong = (x: number, y: number) => y < -76.4 || (x < 47.9 + (-72.6 - y) * 0.36 && y < -72.6) || Math.hypot(x - 50, y + 74.9) < 0.75 || Math.hypot(x - 46.6, y + 68.2) < 1.1 || Math.hypot(x - 57, y + 73.6) < 0.7 || (y < -73.7 && x > 48.2 && x < 55.2) || (x > 55 && y < -75.2)
  for (let i = 0; i < 120; i++) { const x = 46.6 + a() * 13.4, y = -76.4 + a() * 10; if (kosong(x, y)) continue; t.perdu(a, x, y, z(x, y) - 0.04, 0.24 + a() * 0.3, 0.16 + a() * 0.3, a() < 0.75 ? TUA : [0x5b7a34, 0x6b8a3c], { jenis: a() < 0.4 ? "hati" : a() < 0.6 ? "pakis" : "lebar", s: 0.14 }) }

  // ------------------------------------------------ the stone planter with the golden tree
  const X0 = 55.2, X1 = 58.7, Y0 = -77.45, Y1 = -75.4, h0 = 2.2, H = 2.98, batu = cat(BATU, 0.5, B.batukali), j = t.kulit
  for (const [p, q] of [[[X0, Y0], [X1, Y0]], [[X1, Y0], [X1, Y1]], [[X1, Y1], [X0, Y1]], [[X0, Y1], [X0, Y0]]] as const) { j.balok([p[0], p[1], (h0 + H) / 2], [q[0], q[1], (h0 + H) / 2], 0.26, H - h0, batu, true); j.balok([p[0], p[1], H + 0.03], [q[0], q[1], H + 0.03], 0.32, 0.06, cat(0x8c867a, 0.6, B.beton), true) }
  j.kotak(X0 + 0.1, Y0 + 0.1, H - 0.2, X1 - 0.1, Y1 - 0.1, H - 0.04, cat(0x43372a, 0.6, B.tanah), "k")
  { const x = 56.9, y = -76.6, daun = [0x7f8a34, 0x959638, 0x68782c]; for (const [dx, dy, r] of [[0, 0, 0.05], [0.16, 0.1, 0.035], [-0.13, 0.12, 0.03]] as const) j.pipa([[x + dx * 0.5, y + dy * 0.5, H - 0.1], [x + dx * 0.8, y + dy, 3.9], [x + dx * 2, y + dy * 2, 4.9]], (i) => r * (1.2 - i * 0.25), 7, cat(0x6d6048, 0.4, B.kulithalus)); for (const [dx, dy, q, r, h] of [[0, 0, 4.35, 0.62, 1.95], [0.22, 0.12, 4.55, 0.55, 1.3], [-0.2, -0.1, 4.75, 0.52, 1.35]] as const) t.perdu(a, x + dx, y + dy, q, r, h, daun, { jenis: "pucuk", pucuk: [0xb9b04a, 0xa7a03c], s: 0.12, rapat: 1.15 }) }
  for (let i = 0; i < 12; i++) { const x = X0 + 0.4 + a() * (X1 - X0 - 0.8), y = Y0 + 0.35 + a() * (Y1 - Y0 - 0.7); t.perdu(a, x, y, H - 0.06, 0.2 + a() * 0.12, 0.2 + a() * 0.2, [0x4d7434, 0x5d8a3c], { jenis: "lebar", s: 0.1, bunga: { lapis: "untai", w: [0xc8402e, 0xe6e0d2, 0xd96a4a], kadar: 0.3 } }) }

  // ------------------------------------------------ a garden lamp: a bell of milk glass under a dark hood
  { const T = l.di(55, -70.7), c = cat(0x26282a, 0.3, B.polos, 0.6, 0.3); T.kulit.silinder(0, 0, -0.1, 0.35, 0.09, 0.07, 12, c); T.kulit.silinder(0, 0, 0.35, 3.45, 0.042, 0.034, 10, c); T.kulit.silinder(0, 0, 3.45, 3.52, 0.07, 0.1, 12, c)
    T.kulit.silinder(0, 0, 3.52, 3.78, 0.1, 0.3, 16, { ...cat(0xe9e8df, 0.15, B.polos, 0.45), e: 1 }, false); T.kulit.silinder(0, 0, 3.78, 3.96, 0.33, 0.12, 16, cat(0xb9bdbb, 0.3, B.polos, 0.5, 0.2)); T.kulit.silinder(0, 0, 3.96, 4.06, 0.05, 0.02, 8, c); l.terang(55, -70.7, 3.7, 12, 1.1, 0xfff0d8) }
  daunGugur(l, 260, (q) => [46.5 + q() * 13, -76.8 + q() * 9], 1203)
}

/** Petak di muka serambi kantin: lili berdaun pita, gundukan kuning, hanjuang keemasan, rambu, dan setapak ke serambinya. */
function petakKantin(l: Lahan) {
  const a = seeded(1207), t = l.di(0, 0, 0, 0), j = t.kulit, z = (x: number, y: number) => l.z(x, y)
  const petak = [[46.15, -87.95, 52.5, -82.6], [30.1, -87.9, 43.3, -82.75], [16, -87.9, 27.3, -83.05]] as const
  // a low dark edge along each bed
  for (const [x0, y0, x1, y1] of petak) for (const [p, q] of [[[x0, y1], [x1, y1]], [[x1, y1], [x1, y0]], [[x0, y0], [x0, y1]]] as const) { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 2.5); for (let i = 0; i < n; i++) { const P = (f: number): V3 => { const x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f; return [x, y, l.tanah.medan.tinggi(x, y) + 0.02] }; j.balok(P(i / n), P((i + 1) / n), 0.1, 0.16, cat(0x77705f, 0.7, B.beton), true) } }
  // strap grass in soft clumps
  const gundukan = (x: number, y: number) => Math.hypot(x - 48.9, y + 85.1) < 1.1 || Math.hypot(x - 49.4, y + 86.9) < 0.45 || Math.hypot(x - 41.2, y + 85.4) < 0.85
  for (const [i, [x0, y0, x1, y1]] of petak.entries()) {
    const d = i === 0 ? 0.42 : 0.56, warna = i === 0 ? LILI : TUA
    for (let x = x0 + 0.28; x < x1 - 0.1; x += d) for (let y = y0 + 0.25; y < y1 - 0.12; y += d) {
      const p = x + (a() - 0.5) * 0.2, q = y + (a() - 0.5) * 0.2; if (gundukan(p, q) || (i > 0 && a() < 0.2)) continue
      t.perdu(a, p, q, z(p, q) - 0.04, 0.26 + a() * 0.08, 0.36 + a() * 0.12, warna, { jenis: "rumput", pucuk: i === 0 ? LILI_PUCUK : [0x5f8c3e, 0x6f9a48], s: 0.24, rapat: 0.7 })
      if (a() < (i === 0 ? 0.95 : 0.3)) t.roset(a, p, q, z(p, q) + 0.05, { n: 17, l: 0.6 + a() * 0.2, lebar: 0.017, tegak: [1.45, 0.75], lengkung: 1.5, w: [...warna, ...LILI_PUCUK, ...LILI_PUCUK] })
    }
  }
  // the pale yellow mound, and the golden clump of dracaena behind it
  const emas = [0xc3b755, 0xd5ca6a, 0xaaa044]
  for (const [x, y, r] of [[48.9, -85.05, 0.72], [48.3, -85.5, 0.52], [49.5, -84.75, 0.5], [48.75, -84.35, 0.42]] as const) t.perdu(a, x, y, z(x, y) - 0.06, r, 0.3, emas, { jenis: "pucuk", s: 0.12, pucuk: [0xe4dc8c, 0xdad07a], rapat: 1.2 })
  for (let i = 0; i < 24; i++) {
    const g = i * 2.4, q = 0.06 + 0.4 * Math.sqrt(i / 24) * a(), x = 49.4 + Math.cos(g) * q, y = -86.9 + Math.sin(g) * q, e = 0.2 + 0.75 * a(), h = 1.95 - e * 0.95 + a() * 0.35, X = x + Math.cos(g) * e, Y = y + Math.sin(g) * e, Z = z(x, y)
    j.pipa([[x, y, Z - 0.05], [(x + X) / 2, (y + Y) / 2, Z + h * 0.55], [X, Y, Z + h]], 0.022, 6, cat(0x8a7350, 0.4, B.kulithalus)); for (let k = 0; k < 3; k++) t.roset(a, X, Y, Z + h - k * 0.2, { n: 24, l: 0.5 + a() * 0.14, lebar: 0.03, tegak: k === 0 ? [1.5, 0.7] : k === 1 ? [1.1, 0.3] : [0.8, 0], lengkung: 0.6, w: i % 5 === 0 && k === 0 ? [0x8fa83c, 0xa9b64a, 0x7c9a34] : [0xdcc06a, 0xcda94e, 0xe6cf86, 0xb8a04a] })
  }
  // no parking: a tall sign in the bed; a small one on a cross foot that stands on the lane's edge
  { const x = 50.3, y = -85, Z = z(x, y); rambu(l, x, y, -2.5, "larangparkir", Z + 0.58); l.t.di(x, y, -2.5, Z).kulit.silinder(0, 0.04, -0.2, 0.7, 0.03, 0.03, 8, cat(0x8b8f90, 0.4, B.polos, 0.6, 0.4), false) }
  { const T = l.di(44.62, -82.95, -Math.PI / 2 + 0.12), k = T.kulit; for (const g of [0.785, -0.785]) k.balok([-Math.cos(g) * 0.32, -Math.sin(g) * 0.32, 0.03], [Math.cos(g) * 0.32, Math.sin(g) * 0.32, 0.03], 0.05, 0.05, galvanis, true); k.silinder(0, 0, 0, 1.5, 0.022, 0.022, 8, galvanis, false); k.kotak(-0.27, -0.03, 0.8, 0.27, -0.01, 1.5, cat(0xe4e2da, 0.35, B.polos, 0.6), ""); T.rinci.kotak(-0.21, -0.034, 1.26, 0.21, -0.03, 1.42, cat(0xb7352c, 0.25), "n"); for (const h of [0.9, 1, 1.1]) T.rinci.kotak(-0.2, -0.034, h, 0.2, -0.03, h + 0.04, cat(0x4a4d50, 0.2), "n") }
  // tan slabs from the lane to the gallery
  for (const [x0, y0, x1, y1] of [[43.3, -87.4, 46.15, -82.72], [27.3, -87.4, 30.1, -83.02]] as const) l.hampar([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], cat(0xb39c7c, 0.6, B.conblock), { lapis: "conblock", dz: 0.012, ke: l.muka })
  daunGugur(l, 160, (q) => [17 + q() * 35, -87 + q() * 9.5], 1209)
}

/** Garis tepi jalan yang tipis dan pudar, dan rumput serta semak di sekeliling balai. */
function sekeliling(l: Lahan) {
  const a = seeded(1213), t = l.di(0, 0, 0, 0), z = (x: number, y: number) => l.z(x, y), o = { lapis: "aspal" as const, dz: 0.012 }
  l.garis([[24, -78.05], [36, -77.72], [41, -77.54], [50, -77.44], [54.8, -77.56]], 0.09, pucat, null, o); l.garis([[17, -82.95], [36, -82.72], [43.3, -82.6], [52.5, -82.45]], 0.09, pucat, null, o); l.garis([[53, -83.05], [62.4, -82.8]], 0.09, pucat, null, o)
  // shade plants between the lane's bend and the northern gallery
  for (let i = 0; i < 30; i++) { const x = 63.4 + a() * 12.8, y = -81.9 + a() * Math.max(0.4, (x - 63) * 0.16); t.perdu(a, x, y, z(x, y) - 0.04, 0.26 + a() * 0.28, 0.3 + a() * 0.5, a() < 0.7 ? TUA : a() < 0.5 ? [0x8b3a3f, 0x6f4a35] : [0x9ba03a, 0xb7b23f], { jenis: a() < 0.5 ? "lebar" : "hati", s: 0.15 }) }
  // clipped shrubs along the covered walk on the western side of the southern lawn; a worn strip under the eaves
  for (const [x, y, r, h] of [[58.2, -104.6, 0.4, 0.7], [58.3, -107, 0.45, 0.8], [58.5, -109.4, 0.5, 0.85], [58.6, -112, 0.45, 0.75], [77.6, -112.2, 0.5, 0.8]] as const) t.perdu(a, x, y, z(x, y) - 0.05, r, h, [0x3f6428, 0x4d7430], { pucuk: [0x7a9c40] })
  l.rona(68, -103.2, 9, 0.7, HIJAU, 0x6b5f38, { pola: 3 }); l.rona(63.9, -107, 2, 1.8, HIJAU, 0x5d5c26, { pola: 2 }); l.rona(74.4, -109.2, 2.4, 2, HIJAU, 0x5d5c26, { pola: 5 })
  t.di(0, 0, 0, 0); t.rinci.kotak(62.1, -112.9, 1.9, 74, -112.75, 2.02, cat(0x8d877a, 0.7, B.beton), "k"); void hitam
}

export function halamanLfm(l: Lahan) { tanjakan(l); bedengTeduh(l); petakKantin(l); sekeliling(l) }
