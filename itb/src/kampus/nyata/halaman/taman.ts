/**
 * Taman Ganesha di seberang gerbang: trotoar berkansteen krem di teluk Jl. Ganesha dan tempat parkirnya, balkon setengah lingkaran
 * berpergola dengan monumen tiga kubus baja, lereng bertulisan tanaman, undakan lebar di antara petak-petak berundak, rumput
 * bundar berpagar tiga hati, pelataran putih, kolam, dan undakan ke panggung kecil di selatan.
 *
 * Denahnya dari ortofoto ITB 2016 (bentuk tanahnya di alat-itb/tapak.py), digeser 0,6 m ke timur supaya bertemu dengan foto gerbang;
 * semuanya setangkup terhadap poros kampus. Monumen, pergola, dan lantai balkonnya dari dua foto malam 2013. Beda tinggi antara
 * jalan dan taman tidak pernah diukur: diperkirakan dari bayangan tembok petaknya, dan tulisan di lereng hanya terbaca samar.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, betonAbu, type Cat, type Tukang, type V3 } from "../gedung/tukang.ts"
import { tulis } from "../huruf.ts"
import { HIJAU } from "../lapis.ts"
import { geser } from "./garis.ts"
import type { Lahan } from "./lahan.ts"
import { baja, kolam, rambu } from "./poros.ts"

const TAU = Math.PI * 2, PI = Math.PI, krem: Cat = { b: B.beton, w: 0xcfc4ac, k: 0.45 }, granit: Cat = { b: B.keramik, w: 0x1d1b1a, k: 0.25, r: 0.42 }, putih: Cat = { b: B.beton, w: 0xd8d0bf, k: 0.5 }, krom: Cat = { b: B.polos, w: 0x9a9da1, k: 0.12, r: 0.34, m: 0.95 }
/** Condong poros kampus terhadap utara, dan titik di bingkai taman: u meter ke timur dari poros, y ordinat peta. */
const MIRING = 0.029
const P = (u: number, y: number): Xy => [-2.1 - MIRING * y + u, y]
/** Balkon: ordinat pusat busurnya, jari-jari, tinggi lantai. */
const BY = -240.6, BR = 9.1, BZ = -0.8
/** Tinggi rumput bundar. */
const RZ = -3.3
/** Undakan barat: anak lebar 1 m. */
const UB = { u0: -21.5, u1: -16.9, y0: -246, n: 18, z0: -0.955, h: 2.425 / 18 }
/** Undakan selatan di kedua sisi saluran terakota. */
const US = { y0: -345.6, n: 12, l: 1.48, z0: -5.005, h: 1.655 / 12, sisi: [[-4.1, -1.75], [1.2, 3.7]] } as const
/** Panggung selatan: pusat, jari-jari dan tinggi tiap anaknya dari luar ke dalam, dan kedua ujung busurnya. */
const PS = { u: -0.45, y: -370.5, r: [8, 6.35, 5.7, 5.05, 3.3], z: [-6.67, -6.9, -7.13, -7.36], a0: -0.98, a1: 4.12 } as const

export function lantaiTaman(x: number, y: number): number | null {
  if (y > -237.6 || y < -379 || x < -20 || x > 20) return null
  const u = x + 2.1 + MIRING * y
  if (y > -250 && (y < BY ? Math.hypot(u, y - BY) < BR || (y > -241.6 && Math.abs(u) < 10.9) : Math.abs(u) < 10.9)) return BZ
  if (u > UB.u0 && u < UB.u1 && y < UB.y0 && y > UB.y0 - UB.n) return UB.z0 - UB.h * (Math.floor(UB.y0 - y) + 1)
  if (y < US.y0 && y > US.y0 - US.n * US.l && US.sisi.some(([a, b]) => u > a && u < b)) return US.z0 - US.h * (Math.floor((US.y0 - y) / US.l) + 1)
  if (Math.hypot(u - 0.3, y + 263) < 9.42 && Math.hypot(u, y - BY) > 15.75) return RZ
  const r = Math.hypot(u - PS.u, y - PS.y), g = Math.atan2(y - PS.y, u - PS.u)
  if (r < PS.r[0] && r > PS.r[4] && (g > PS.a0 || g < PS.a1 - TAU)) { const i = PS.r.findIndex((q) => q < r); return u > -1.85 && u < 1.2 && y > -365.75 ? -6.6 : PS.z[Math.min(3, i - 1)]! }
  return null
}
/** Jalur trotoar teluk; sama dengan TG di tapak.py. */
const TG: ReadonlyArray<Xy> = [[-22.4, -238.3], [-14.9, -230.3], [-10.8, -230.3], [-0.9, -236], [11.6, -236], [20.4, -232]]

/** Yang ditata ulang: pohon tebakan citra di sepanjang poros taman diganti yang dibaca dari ortofoto. */
export const TATA_ULANG_TAMAN: ReadonlyArray<readonly [number, number, number, number]> = [[-17, -262, 19, -236.5], [-14, -343.6, 19.5, -262], [-13, -363.5, 16.5, -343.6], [0, -379, 18, -363.5]]
export const POHON_TAMAN: ReadonlyArray<readonly [number, number, number, number, string, number?]> = [
  [-7.5, -272.5, 4.8, 12, "rindang"], [-12.8, -278, 5.4, 14, "rindang"], [-6, -283, 5, 13, "rindang"], [-10.6, -290.4, 6, 16, "rindang"], [-8, -307.5, 6.4, 15, "rindang"], [-15.6, -311, 6.2, 16, "rindang"],
  [-6.4, -317, 5.8, 15, "rindang"], [-13.4, -322, 6.6, 17, "rindang"], [-5.6, -326, 4, 11, "kecil"], [-8.4, -340, 5.6, 14, "rindang"], [-4.6, -345.6, 5, 13, "rindang"], [-12, -351, 6.4, 17, "rindang"], [-8.6, -361, 6.4, 17, "rindang"],
  [0.8, -353, 2.4, 4.6, "kecil"], [2.4, -361.6, 1.8, 4.2, "kecil"], [15.8, -372.8, 6.2, 17, "rindang"], [15.4, -381.6, 6.4, 18, "rindang"], [5.6, -378.4, 5, 12.5, "rindang"], [17.6, -254.6, 6.4, 18, "rindang"], [19.2, -272.4, 6.2, 18, "rindang"], [16.6, -283.6, 5.2, 15, "rindang"], [18.4, -293, 4.4, 13, "rindang"],
  [18.2, -309.4, 5.6, 15, "rindang"], [15.4, -321.6, 4.8, 13, "rindang"], [19.4, -347.6, 7.6, 20, "rindang"], [13.6, -358.4, 5.2, 13, "rindang"], [10.6, -274.4, 1.9, 4.4, "kecil"],
  [1.9, -284.4, 2.2, 6.4, "palem"], [1.7, -288.4, 2.2, 6.8, "palem"], [2.3, -312.4, 2.2, 6.2, "palem"], [2.4, -316.8, 2.2, 6.6, "palem"], [10.9, -311.4, 2.2, 6.4, "palem"]
]

/** Satu kubus monumen: rangka pipa yang berdiri di sudutnya, dengan kubus kecil tergantung di tengahnya. */
function kubus(t: Tukang, x: number, y: number, z: number, s: number, putar: number) {
  const e = [0, 1, 2].map((k): V3 => [Math.sqrt(2 / 3) * Math.cos(putar + (k * TAU) / 3), Math.sqrt(2 / 3) * Math.sin(putar + (k * TAU) / 3), 1 / Math.sqrt(3)]), C: V3 = [x, y, z + (s * Math.sqrt(3)) / 2]
  const S = (m: number, q: number): V3 => [0, 1, 2].reduce((p, k): V3 => { const f = (((m >> k) & 1) - 0.5) * q; return [p[0] + e[k]![0] * f, p[1] + e[k]![1] * f, p[2] + e[k]![2] * f] }, C)
  for (let m = 0; m < 8; m++) {
    for (let k = 0; k < 3; k++) if (!((m >> k) & 1)) { t.kulit.pipa([S(m, s), S(m | (1 << k), s)], 0.05, 10, krom, true); t.kulit.pipa([S(m, s * 0.4), S(m | (1 << k), s * 0.4)], 0.028, 8, krom, true) }
    t.rinci.pipa([S(m, s * 0.4), S(m, s)], 0.02, 6, krom, false)
  }
}

export function tamanGanesha(l: Lahan) {
  tepiJalan(l); balkon(l); monumen(l); lereng(l); undakanBarat(l); rumputBundar(l); porosTaman(l); kolamGanesha(l); undakanSelatan(l)
}

function tepiJalan(l: Lahan) {
  const a = seeded(61), t = l.t, j = t.kulit
  // ------------------------------------------------ the kerbed walk and the parking bays behind it
  for (const p of [TG, geser(TG, -1.7)]) l.garis(geser(p, p === TG ? -0.12 : 0.12), 0.24, krem, null, { lapis: "trotoar", dz: 0.01 })
  const garis: Cat = { b: B.polos, w: 0xd6d3c9, k: 0.7, r: 0.95 }
  for (const [x, y0, y1] of [[-19.4, -240.4, -236.6], [-8.3, -240.3, -236.4], [-5.2, -240.3, -236.4], [16.1, -240.2, -235.8], [19.3, -240.2, -234.7], [22.5, -240.2, -234.2], [25.7, -240.2, -234]] as const) l.garis([[x, y0], [x, y1]], 0.1, garis, null, { lapis: "aspal" })
  // the octagonal bed
  const okta: ReadonlyArray<Xy> = [[-17.3, -236], [-15.4, -238.6], [-10.8, -238.6], [-8.9, -236], [-10.8, -233.4], [-15.4, -233.4], [-17.3, -236]]
  for (let i = 0; i < 34; i++) { const g = a() * TAU, r = Math.sqrt(a()), x = -13.1 + Math.cos(g) * r * 3.1, y = -236 + Math.sin(g) * r * 1.7; l.di(0, 0, 0, 0); t.juntai(a, x, y, l.z(x, y) + 0.28, 0.42, 0.3, 0.26, 16, i % 3 ? [0x54783a, 0x4a6b31] : [0x7c9a3f, 0x8fae4a], 0.02, i % 4 ? "hati" : "lebar") }
  for (let i = 0; i + 1 < okta.length; i++) { const p = okta[i]!, q = okta[i + 1]!; j.balok([p[0], p[1], l.z(-13, -236) + 0.05], [q[0], q[1], l.z(-13, -236) + 0.05], 0.18, 0.2, krem) }

  rambu(l, -21.2, -232.6, -2.2, "parkir")
  // the street's name on a green plate
  l.di(-27.6, -231.4, -0.5); j.silinder(0, 0.05, -0.2, 2.9, 0.035, 0.035, 10, baja); j.kotak(-0.62, -0.012, 2.52, 0.62, 0.012, 2.8, { b: B.polos, w: 0x14603f, k: 0.25, r: 0.6 }, "")
  for (const f of [0, PI]) t.dalam(0, 0, f, 0, () => tulis(t.rinci, "JL. SKANDA", 0, 2.6, 0.13, { b: B.polos, w: 0xeef0ea, r: 0.7 }, { rata: "tengah", tebal: 0.004, y: -0.013 }))
}

/** Balkon di atas taman: lantai berkipas dua warna, bibir beton, dan pergola tapal kuda yang tertutup rambatan tebal. */
function balkon(l: Lahan) {
  const a = seeded(62), t = l.t, j = t.kulit, [cx, cy] = P(0, BY)
  l.di(cx, cy, MIRING, BZ)
  // ------------------------------------------------ the floor: squares beside the planter, then a fan in two rings that swap dark asphalt and washed gravel
  const gelap: Cat = { b: B.aspal, w: 0x5a544d, k: 0.45 }, sikat: Cat = { b: B.kerikil, w: 0xb0a184, k: 0.4 }, nat: Cat = { b: B.polos, w: 0x37322d, k: 0.3 }, FY = 0.56
  const luar = (g: number) => { const d = FY * Math.sin(g); return -d + Math.sqrt(d * d - FY * FY + BR * BR) }, titik = (r: number, g: number): V3 => [Math.cos(g) * r, FY + Math.sin(g) * r, 0], C = [0.02, 5.1, 7.45, 99]
  const batas = [180, 215, 232.5, 259.5, 280.5, 307.5, 325, 360].map((q) => (q * PI) / 180)
  for (let i = 0; i + 1 < batas.length; i++) {
    const G = Array.from({ length: 7 }, (_, k) => batas[i]! + ((batas[i + 1]! - batas[i]!) * k) / 6)
    for (let c = 0; c < 3; c++) j.kisi([G.map((g) => titik(Math.min(C[c + 1]!, luar(g)), g)), G.map((g) => titik(C[c]!, g))], c === 2 ? { ...gelap, w: 0x4a4540, k: 0.6 } : (i + c) % 2 ? sikat : gelap)
    t.rinci.balok(titik(1.6, batas[i]!), titik(7.45, batas[i]!), 0.03, 0.006, nat, false)
  }
  for (const r of [5.1, 7.45]) j.cincin(0, FY, 0.004, r - 0.02, r + 0.02, 48, nat, PI, TAU)
  for (const s of [-1, 1]) for (const [y0, y1, w] of [[FY, 2.1, 0], [2.1, 2.94, 1]] as const) for (const [k, [p, q]] of ([[0, 4.5], [4.5, 6.7], [6.7, 9.1]] as const).entries()) { const [x0, x1] = s < 0 ? [-q, -p] : [p, q]; j.poligon([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], 0, (k + w) % 2 ? gelap : sikat) }
  for (const s of [-1, 1]) { const [x0, x1] = s < 0 ? [-10.9, -9.1] : [9.1, 10.9]; j.poligon([[x0, -1], [x1, -1], [x1, 2.94], [x0, 2.94]], 0, sikat); const [y0, y1] = s < 0 ? [-9.1, -8.9] : [8.9, 9.1]; j.poligon([[y0, -1], [y1, -1], [y1, FY], [y0, FY]], 0, sikat) }
  j.kotak(-10.9, 2.86, -0.1, 10.9, 3, 0.03, { b: B.beton, w: 0xb3a994, k: 0.55 }, "k")
  // the lip and the wall under it
  const n = 44, tepi: Array<Xy> = [[-10.9, 2.94], [-10.9, -1], [-9.05, -1], ...Array.from({ length: n + 1 }, (_, i): Xy => { const g = PI + 0.11 + ((PI - 0.22) * i) / n; return [Math.cos(g) * BR, Math.sin(g) * BR] }), [9.05, -1], [10.9, -1], [10.9, 2.94]]
  const dalam = tepi.map(([x, y]): Xy => { const r = Math.hypot(x, y); return y > -1.05 ? [x - Math.sign(x) * 0.28, y < 0 ? y + 0.28 : y] : [x * (1 - 0.3 / r), y * (1 - 0.3 / r)] })
  for (let i = 0; i + 1 < tepi.length; i++) {
    const p = tepi[i]!, q = tepi[i + 1]!, b = dalam[i]!, c = dalam[i + 1]!
    j.bidang([[p[0], p[1], -3], [q[0], q[1], -3], [q[0], q[1], 0], [p[0], p[1], 0]], { b: B.batukali, w: 0x7d776c, k: 0.6 }); j.bidang([[p[0], p[1], 0], [q[0], q[1], 0], [q[0], q[1], 0.13], [p[0], p[1], 0.13]], putih)
    j.bidang([[p[0], p[1], 0.13], [q[0], q[1], 0.13], [c[0], c[1], 0.13], [b[0], b[1], 0.13]], putih); j.bidang([[c[0], c[1], 0], [b[0], b[1], 0], [b[0], b[1], 0.13], [c[0], c[1], 0.13]], putih)
  }
  // ------------------------------------------------ the pergola: river-stone columns, dark rafters, a clipped mass of creeper on top
  const K = 9, R = 8.3, pegang: Cat = { b: B.polos, w: 0x9a9d9b, k: 0.4, r: 0.7, m: 0.4 }, kayu: Cat = { b: B.papan, w: 0x2c2723, k: 0.4 }, gelapDaun: Cat = { b: B.tanah, w: 0x1b2110, k: 0.8, r: 1.5 }
  const T = (i: number, r = R): Xy => { const g = PI + 0.1 + ((PI - 0.2) * i) / (K - 1); return [Math.cos(g) * r, Math.sin(g) * r] }
  for (let i = 0; i < K; i++) { const [x, y] = T(i); t.kolomBatu(x, y, -0.1, 2.3, 0.25, 0.23, 0x9a907f, 1.6) }
  for (const s of [-1, 1]) for (const x of [7.45, 10.35]) t.kolomBatu(s * x, 1.75, -0.1, 2.3, 0.25, 0.23, 0x9a907f, 1.6)
  for (let i = 0; i + 1 < K; i++) {
    for (const r of [R - 0.45, R + 0.4]) { const p = T(i, r), q = T(i + 1, r); j.balok([p[0], p[1], 2.2], [q[0], q[1], 2.2], 0.1, 0.18, kayu) }
    for (let k = 0; k < 6; k++) { const p = T(i + k / 6, R - 0.95), q = T(i + k / 6, R + 0.85); t.rinci.balok([p[0], p[1], 2.34], [q[0], q[1], 2.34], 0.06, 0.1, kayu) }
    const p = T(i + 0.09), q = T(i + 0.91); t.terali([p[0], p[1], 0], [q[0], q[1], 0], 0.68, pegang, 1, 1.4, 0.03)
  }
  for (const s of [-1, 1]) { for (const y of [-0.7, 1.75]) j.balok([s * 7.2, y, 2.2], [s * 10.7, y, 2.2], 0.1, 0.18, kayu); for (let y = -0.9; y < 2.2; y += 0.5) t.rinci.balok([s * 7.05, y, 2.34], [s * 10.85, y, 2.34], 0.06, 0.1, kayu); t.terali([s * 10.6, -0.7, 0], [s * 10.6, 1.4, 0], 0.68, pegang, 1, 1.05, 0.03) }
  const rambat = [0x4f6a2a, 0x5a7830, 0x455d24, 0x668438], pucuk = [0x7f9a44, 0x93ab50, 0x6f8b3a], busur = Array.from({ length: 25 }, (_, i): V3 => { const g = PI + 0.02 + ((PI - 0.04) * i) / 24; return [Math.cos(g) * (R - 0.05), Math.sin(g) * (R - 0.05), 2.28 + 0.07 * Math.sin(i * 1.3)] })
  t.pagar(a, busur, 1.9, 1.32, rambat, { pucuk, s: 0.13 }); j.cincin(0, 0, 2.3, R - 0.98, R + 0.88, 36, gelapDaun, PI, TAU, true)
  for (const s of [-1, 1]) { for (const x of [7.95, 9.9]) t.pagar(a, [[s * x, 2.15, 2.3], [s * x, 0.8, 2.26], [s * x, -0.75, 2.3]], 2, 1.28, rambat, { pucuk, s: 0.13 }); const [x0, x1] = s < 0 ? [-10.9, -6.95] : [6.95, 10.9]; j.poligon([[x0, -0.9], [x1, -0.9], [x1, 2.2], [x0, 2.2]], 2.3, gelapDaun, true) }
  // loose shoots hang from its lower edge, more of them round the columns
  for (let i = 0; i < 120; i++) { const g = PI + 0.04 + ((PI - 0.08) * (i + a())) / 120, dekat = 0.5 + 0.5 * Math.cos(((g - PI - 0.1) / (PI - 0.2)) * (K - 1) * TAU), r = R + (i % 2 ? 0.86 : -0.94) + (a() - 0.5) * 0.1; t.juntai(a, Math.cos(g) * r, Math.sin(g) * r, 2.42, 0.3, 0.2, 0.22 + 0.5 * dekat * dekat * a() + 0.18 * a(), 9, rambat, 0.05, "pagar") }
}

/** Monumen: bak lonjong batu kali memanjang utara-selatan, bidang granit hitam yang condong, tiga kubus pipa baja di bibir atasnya. */
function monumen(l: Lahan) {
  const a = seeded(63), t = l.t, j = t.kulit, [cx, cy] = P(0, -239.3)
  l.di(cx, cy, MIRING, BZ)
  const lonjong = (r: number): Array<Xy> => [...Array.from({ length: 13 }, (_, i): Xy => { const g = (i / 12) * PI; return [Math.cos(g) * r, 1.05 + Math.sin(g) * r] }), ...Array.from({ length: 13 }, (_, i): Xy => { const g = PI + (i / 12) * PI; return [Math.cos(g) * r, -1.05 + Math.sin(g) * r] })]
  const batu: Cat = { b: B.batukali, w: 0x8a806f, k: 0.5 }, tutup: Cat = { b: B.beton, w: 0xa89e8c, k: 0.6 }
  t.pelat(lonjong(1.75), -0.3, 0.34, batu, batu, null, lonjong(1.48)); t.pelat(lonjong(1.8), 0.34, 0.41, tutup, tutup, null, lonjong(1.46)); l.muka.di(cx, cy, MIRING, BZ); l.muka.poligon(lonjong(1.47), 0.33, { b: B.rumput, w: HIJAU, k: 0.1 })
  // the slab: a parallelogram that leans to the north, 0.6 m thick, clad in three strips
  const S: ReadonlyArray<Xy> = [[-2.42, 0.3], [0.3, 0.3], [1.82, 2.02], [-0.92, 2.02]], x0 = -0.3, x1 = 0.3
  j.bidang([...S].reverse().map(([y, z]): V3 => [x0, y, z]), granit, true); j.bidang(S.map(([y, z]): V3 => [x1, y, z]), granit, true)
  for (let i = 0; i < 4; i++) { const p = S[i]!, q = S[(i + 1) % 4]!; j.bidang([[x0, q[0], q[1]], [x1, q[0], q[1]], [x1, p[0], p[1]], [x0, p[0], p[1]]], granit) }
  for (const f of [0.345, 0.675]) for (const x of [x0 - 0.002, x1 + 0.002]) t.rinci.balok([x, S[0]![0] + 2.72 * f, 0.3], [x, S[3]![0] + 2.74 * f, 2.02], 0.012, 0.006, { ...granit, w: 0x6d6862 })
  for (let i = 0; i < 3; i++) kubus(t, 0, 1.4 - i * 1.03, 2.03, 1, PI / 2)
  // the black plinth with its plate, let into the western wall
  j.bidang([[-1.86, 0.2, 0], [-1.86, 0.2, 0.36], [-1.86, 1.2, 0.36], [-1.86, 1.2, 0]], granit); j.bidang([[-1.86, 0.2, 0.36], [-1.02, 0.2, 0.62], [-1.02, 1.2, 0.62], [-1.86, 1.2, 0.36]], granit)
  for (const [y, b] of [[0.2, false], [1.2, true]] as const) { const p: Array<V3> = [[-1.86, y, 0], [-1.02, y, 0], [-1.02, y, 0.62], [-1.86, y, 0.36]]; j.bidang(b ? p.reverse() : p, granit) }
  t.rinci.bidang([[-1.72, 0.32, 0.409], [-1.16, 0.32, 0.582], [-1.16, 1.08, 0.582], [-1.72, 1.08, 0.409]], { b: B.polos, w: 0x7a6844, k: 0.4, r: 0.6, m: 0.6 })
  // planting: a yellow-green dracaena before the slab, sword-leaved clumps at both ends, one of them in a clay bowl, long grass between
  t.perdu(a, -0.86, -0.5, 0.3, 0.52, 1.1, [0x8f9a34, 0x7c8b2e, 0xa3a83e], { jenis: "bambu", s: 0.2, rapat: 1.3 }); t.perdu(a, 0.9, 0.2, 0.3, 0.46, 0.9, [0x7d8c30, 0x93992f], { jenis: "bambu", s: 0.18 })
  for (const [x, y, q] of [[-0.75, -1.95, 1.05], [0.55, -2.15, 0.8], [0.6, 1.8, 0.8], [-0.9, 1.55, 0.72]] as const) for (let i = 0; i < 3; i++) t.roset(a, x + (a() - 0.5) * 0.3, y + (a() - 0.5) * 0.25, q === 0.72 ? 0.62 : 0.32, { n: 15, l: q, lebar: 0.034, tegak: [1.45, 0.95], lengkung: 0.7, w: [0x5d7434, 0x6b8340, 0x4e642b] })
  j.silinder(-0.9, 1.55, 0.3, 0.6, 0.22, 0.36, 16, { b: B.bata, w: 0x6a4a38, k: 0.6 }, false); j.cakram(-0.9, 1.55, 0.57, 0.35, 16, { b: B.tanah, w: 0x3b3026, k: 0.4 })
  for (let i = 0; i < 40; i++) { const g = a() * TAU, r = Math.sqrt(a()) * 1.35, x = Math.cos(g) * r, y = Math.sin(g) * r * 1.75; if (Math.abs(x) < 0.42) continue; t.juntai(a, x, y, 0.42, 0.24, 0.24 + a() * 0.2, 0.1, 9, [0x6f7f35, 0x7f8a3c, 0x5c6f2e], 0, "rumput") }
}

/** Huruf dari garis lurus di kotak 1 × 1, untuk tulisan dari tanaman. */
const GORES: Readonly<Record<string, ReadonlyArray<ReadonlyArray<Xy>>>> = {
  T: [[[0, 1], [1, 1]], [[0.5, 1], [0.5, 0]]], A: [[[0, 0], [0.5, 1], [1, 0]], [[0.22, 0.36], [0.78, 0.36]]], M: [[[0, 0], [0, 1], [0.5, 0.3], [1, 1], [1, 0]]], N: [[[0, 0], [0, 1], [1, 0], [1, 1]]],
  G: [[[1, 0.84], [0.72, 1], [0.28, 1], [0, 0.72], [0, 0.28], [0.28, 0], [0.76, 0], [1, 0.22], [1, 0.46], [0.6, 0.46]]], E: [[[1, 1], [0, 1], [0, 0], [1, 0]], [[0, 0.5], [0.8, 0.5]]],
  S: [[[1, 0.84], [0.74, 1], [0.26, 1], [0, 0.78], [0.2, 0.55], [0.8, 0.45], [1, 0.22], [0.74, 0], [0.26, 0], [0, 0.16]]], H: [[[0, 0], [0, 1]], [[1, 0], [1, 1]], [[0, 0.5], [1, 0.5]]]
}

/** Lereng di bawah balkon: tulisan dari pangkasan tanaman, pagar di kakinya, dan tangga sempit di sisi barat. */
function lereng(l: Lahan) {
  const a = seeded(64), t = l.t, H = (r: number, g: number): V3 => { const [x, y] = P(Math.cos(g) * r, BY + Math.sin(g) * r); return [x, y, l.z(x, y)] }, rad = (q: number) => (q * PI) / 180
  l.di(0, 0, 0, 0)
  const teks = "TAMAN GANESHA", lebar = 0.8, sela = 0.31, L = [...teks].reduce((s, c) => s + (c === " " ? 0.75 : lebar + sela), -sela)
  let q = -L / 2
  for (const c of teks) {
    if (c === " ") { q += 0.75; continue }
    for (const g of GORES[c]!) t.pagar(a, g.map(([x, y]) => { const r = 11.72 - y * 1.24, p = H(r, rad(276) + (q + x * lebar) / 11.1); return [p[0], p[1], p[2] - 0.02] as V3 }), 0.19, 0.22, [0x34501f, 0x3d5c26, 0x2b431a], { s: 0.08, pucuk: [0x4f6e30, 0x456428] })
    q += lebar + sela
  }
  { const [x, y, z] = H(11.2, rad(229)); t.perdu(a, x, y, z - 0.05, 0.62, 0.7, [0x4a1f22, 0x5a262a, 0x3b2a1e], { jenis: "lebar", s: 0.13 }) }
  t.pagar(a, Array.from({ length: 19 }, (_, i) => { const p = H(15.75, rad(237.5 + i * 3.95)); return [p[0], p[1], p[2] - 0.04] as V3 }), 0.42, 0.4, [0x35491f, 0x3f5525, 0x2d3f1a], { pucuk: [0x556f2f, 0x4a632a] })
  // two pale strings with narrow treads between them
  const G: ReadonlyArray<Xy> = [[-11, -245.2], [-10.35, -246.6], [-9.8, -248.4], [-9.5, -250.4], [-9.2, -252.2], [-8.75, -254.2]], jalan = (f: number): V3 => { const i = Math.min(G.length - 2, Math.floor(f)), k = f - i, p = G[i]!, r = G[i + 1]!, [x, y] = P(p[0] + (r[0] - p[0]) * k, p[1] + (r[1] - p[1]) * k); return [x, y, l.z(x, y)] }
  l.di(0, 0, 0, 0)
  for (let i = 0; i < 30; i++) {
    const p = jalan((i / 30) * (G.length - 1.001)), r = jalan(((i + 1) / 30) * (G.length - 1.001)), dx = r[0] - p[0], dy = r[1] - p[1], d = Math.hypot(dx, dy), nx = -dy / d, ny = dx / d
    for (const e of [-0.33, 0.33]) t.kulit.balok([p[0] + nx * e, p[1] + ny * e, p[2] + 0.02], [r[0] + nx * e, r[1] + ny * e, r[2] + 0.02], 0.12, 0.2, putih)
    if (i % 2 === 0) { const z = p[2] + 0.02; t.kulit.kisi([[-0.27, 0.27].map((e): V3 => [p[0] + nx * e, p[1] + ny * e, z]), [-0.27, 0.27].map((e): V3 => [p[0] + dx * 2 + nx * e, p[1] + dy * 2 + ny * e, z])], betonAbu, false); t.kulit.bidang([[p[0] - nx * 0.27 + dx * 2, p[1] - ny * 0.27 + dy * 2, z], [p[0] + nx * 0.27 + dx * 2, p[1] + ny * 0.27 + dy * 2, z], [p[0] + nx * 0.27 + dx * 2, p[1] + ny * 0.27 + dy * 2, z - 0.25], [p[0] - nx * 0.27 + dx * 2, p[1] - ny * 0.27 + dy * 2, z - 0.25]], betonAbu) }
  }
}

/** Undakan lebar dari parkiran ke taman, diapit petak-petak rumput bertembok krem yang turun bersamanya. */
function undakanBarat(l: Lahan) {
  const a = seeded(65), t = l.t, j = t.kulit, batu: Cat = { b: B.trotoar, w: 0xa79f9d, k: 0.5 }, tegak: Cat = { b: B.beton, w: 0x857d78, k: 0.6 }, hidung: Cat = { b: B.beton, w: 0xc6beb2, k: 0.45 }, { u0, u1, y0, n, z0, h } = UB
  t.di(0, 0, 0, 0)
  const V = (u: number, y: number, z: number): V3 => { const [x, q] = P(u, y); return [x, q, z] }
  for (let i = 0; i < n; i++) {
    const y = y0 - i, z = z0 - h * (i + 1)
    j.bidang([V(u0, y - 1, z), V(u1, y - 1, z), V(u1, y, z), V(u0, y, z)], i === 7 ? { ...batu, w: 0x9a92a0 } : batu); j.bidang([V(u1, y, z), V(u0, y, z), V(u0, y, z + h), V(u1, y, z + h)].reverse(), tegak)
    j.bidang([V(u0, y + 0.002, z + h + 0.003), V(u1, y + 0.002, z + h + 0.003), V(u1, y + 0.09, z + h + 0.003), V(u0, y + 0.09, z + h + 0.003)], hidung)
  }
  // plain strings beside the flight, stepping down every second tread
  for (const u of [u0, u1]) for (let i = 0; i < n; i += 2) { const s = u === u0 ? -1 : 1, y = y0 - i, z = z0 - h * i + 0.06, [p, q] = s < 0 ? [u - 0.42, u] : [u, u + 0.42]; t.dalam(...P(0, y), MIRING, 0, () => j.kotak(p, -2, z - 1.2, q, 0, z, { b: B.beton, w: 0xb7a994, k: 0.6 }, "k")) }
  // ------------------------------------------------ the beds, four on either side; each frame stands on the next terrace
  const TINGKAT = [[-245.7, -249.2, -1.38], [-250.2, -253.9, -2.03], [-255.3, -258.9, -2.68], [-260, -263.9, -3.2]] as const, semen: Cat = { b: B.plester, w: 0xd9d1bf, k: 0.6 }, semenAtas: Cat = { b: B.beton, w: 0xd6cdba, k: 0.55 }
  for (const s of [-1, 1]) for (const [i, [ya, yb, z]] of TINGKAT.entries()) {
    const e = (u: number) => (s > 0 ? u : -38.4 - u), pojok = (d: number): Array<Xy> => { const p: Array<Xy> = [[e(-16.35 + d), ya - d], [e(-15.75 + d), yb + d], [e(-11.55 - d), yb + d], [e(-11.35 - d), ya - d]]; return (s > 0 ? p : p.reverse()).map(([u, y]) => P(u, y)) }
    const buka = s > 0 && i === 0, L = pojok(0), D = pojok(0.4), zt = z + 0.16
    for (let k = 0; k < 4; k++) {
      const p = L[k]!, q = L[(k + 1) % 4]!, b = D[k]!, c = D[(k + 1) % 4]!, utara = p[1] > ya - 0.3 && q[1] > ya - 0.3
      if (buka && utara) continue
      j.bidang([[p[0], p[1], z - 1.3], [q[0], q[1], z - 1.3], [q[0], q[1], zt], [p[0], p[1], zt]], semen); j.bidang([[p[0], p[1], zt], [q[0], q[1], zt], [c[0], c[1], zt], [b[0], b[1], zt]], semenAtas); j.bidang([[c[0], c[1], z - 0.2], [b[0], b[1], z - 0.2], [b[0], b[1], zt], [c[0], c[1], zt]], semen)
    }
    l.muka.di(0, 0, 0, 0); l.muka.poligon(D, z, { b: B.rumput, w: i % 2 ? 0x5c5f22 : HIJAU, k: 0.1 })
    // a square concrete box in every second bed, a dark shrub in the others; low planting on the ledge behind each wall
    const m = P(e(-13.7), (ya + yb) / 2)
    if (i % 2) t.dalam(m[0], m[1], MIRING, z, () => { t.pelat([[-0.45, -0.45], [0.45, -0.45], [0.45, 0.45], [-0.45, 0.45]], -0.1, 0.22, putih, putih, null, [[-0.24, -0.24], [0.24, -0.24], [0.24, 0.24], [-0.24, 0.24]]); j.kotak(-0.24, -0.24, 0, 0.24, 0.24, 0.1, { b: B.polos, w: 0x2a2c2c, k: 0.4 }, "k") })
    else t.perdu(a, m[0], m[1], z - 0.03, 0.42, 0.62, [0x46602c, 0x3c5426], { jenis: "lebar" })
    if (i < 3) for (let k = 0; k < 9; k++) { const u = -15.7 + k * 0.52 + (a() - 0.5) * 0.2, p = P(e(u), yb - 0.62 + (a() - 0.5) * 0.3), zk = z - 0.55; if (k === 0) { const r = [P(e(-16.2), yb), P(e(-11.4), yb), P(e(-11.4), yb - 1.25), P(e(-16.2), yb - 1.25)]; j.poligon(s > 0 ? r.reverse() : r, zk - 0.05, { b: B.tanah, w: 0x5a4838, k: 0.4 }) } t.juntai(a, p[0], p[1], zk + 0.1, 0.3, 0.3, 0.16, 11, k % 3 ? [0x49632d, 0x547035] : [0x6b3a35, 0x7a4a3a], 0.02, k % 2 ? "hati" : "lebar") }
  }
}

/** Rumput bundar: tiga hati dari pagar rendah yang bertemu di bunga merah, bunga ungu di selatannya, pagar tepi, dan pelataran lengkung. */
function rumputBundar(l: Lahan) {
  const a = seeded(66), t = l.t, X = 0.3, H = (u: number, y: number, dz = -0.03): V3 => { const [x, q] = P(X + u, y); return [x, q, l.z(x, q) + dz] }, tua = [0x33471d, 0x3d5324, 0x2b3c18], muda = [0x526b2e, 0x476026]
  t.di(0, 0, 0, 0)
  const pagar = (p: ReadonlyArray<Xy>, w = 0.3, h = 0.34, warna = tua) => t.pagar(a, p.map(([u, y]) => H(u, y)), w, h, warna, { pucuk: muda, s: 0.1 })
  {
    const [x, y] = P(X, -263), L: Array<Xy> = [], q = (g: number, r: number, v = 0): Xy => [Math.cos(g) * r, v + Math.sin(g) * r]
    for (let i = 0; i <= 56; i++) L.push(q(2.196 + (i / 56) * 5.033, 9.42)); for (let i = 1; i < 12; i++) L.push(q(-1.215 - (i / 12) * 0.712, 15.75, 22.4))
    l.muka.di(x, y, 0, 0); l.muka.poligon(L, RZ, { b: B.rumput, w: 0x68682a })
  }
  // read off the photograph: 48 pixels a metre, the figure mirrored about its own middle
  const tengah: ReadonlyArray<Xy> = [[0, -261.95], [-0.35, -262.5], [-1.35, -264.6], [-2.3, -266.7], [-2.36, -267.5], [-1.9, -268.1], [-1.1, -268.35], [-0.4, -268.15], [0, -267.75]], sisi: ReadonlyArray<Xy> = [[-1, -261.7], [-2.1, -261.65], [-3.5, -261.85], [-5, -262.3], [-6.4, -262.95], [-7.1, -263.65], [-7.2, -264.5], [-6.85, -265.2], [-6.05, -265.6], [-5.25, -265.7], [-4.95, -266.3], [-4.6, -267], [-3.75, -267.2], [-3.05, -266.8], [-2.55, -266], [-1.75, -264.2], [-0.95, -262.5], [-0.75, -262]]
  for (const s of [-1, 1]) { pagar(tengah.map(([u, y]): Xy => [s * u, y])); pagar(sisi.map(([u, y]): Xy => [s * u, y])) }
  { const [x, y, z] = H(0, -261.2); t.perdu(a, x, y, z, 0.56, 0.5, [0x8d1f22, 0xa32a26, 0x6f1a1e], { jenis: "lebar", s: 0.13 }) }
  { const [x, y, z] = H(0.05, -270.8, 0); for (let i = 0; i < 11; i++) { const g = (i / 11) * TAU; t.perdu(a, x + Math.cos(g) * 0.7, y + Math.sin(g) * 0.7, z - 0.03, 0.27, 0.3, [0x3a1a33, 0x4a2240, 0x2f1628], { jenis: "hati", s: 0.1 }) } t.kulit.kotak(x - 0.3, y - 0.3, z, x + 0.3, y + 0.3, z + 0.34, putih, "k"); for (const [p, q] of [[-0.14, -0.14], [0.14, -0.14], [-0.14, 0.14], [0.14, 0.14]] as const) t.rinci.kotak(x + p - 0.1, y + q - 0.1, z + 0.34, x + p + 0.1, y + q + 0.1, z + 0.35, { b: B.polos, w: 0xf1ede2, k: 0.3, r: 0.4, e: 0.8 }, "k"); l.terang(x, y, 0.6, 7, 0.9, 0xffe6bd) }
  // the edge of the lawn, broken where the walk meets it
  const lingkar = (g0: number, g1: number) => pagar(Array.from({ length: Math.round((g1 - g0) / 5) + 1 }, (_, i, q = Math.round((g1 - g0) / 5)): Xy => { const g = ((g0 + ((g1 - g0) * i) / q) * PI) / 180; return [Math.cos(g) * 9.4, -263 + Math.sin(g) * 9.4] }), 0.3, 0.3)
  lingkar(150, 262); lingkar(278, 390)
  for (const [u, y, r, h, w] of [[-5.4, -257.3, 1, 0.8, [0x6f9330, 0x7ea23a]], [-6.9, -259.8, 0.6, 0.6, [0x44602a, 0x3c5525]], [-8.4, -262.1, 0.7, 0.6, [0x5d6a2c, 0x6a5a2e]], [3.6, -257.4, 1.1, 0.6, [0x5c7430, 0x6b7d36]], [5.6, -256.9, 0.9, 0.6, [0x6a7a34, 0x55702d]], [8, -256.4, 0.8, 1.1, [0x2f4520, 0x384f26]]] as const) { const [x, z, q] = H(u, y); t.perdu(a, x, z, q, r, h, w, { jenis: "lebar" }) }
  // ------------------------------------------------ the curved forecourt south of it: two planted islands, a flowering hedge along its outer edge
  for (const s of [-1, 1]) {
    const M = (p: ReadonlyArray<Xy>) => p.map(([u, y]): Xy => [s * u, y])
    pagar(M([[-6.4, -273.9], [-5.4, -275.2], [-3.6, -276], [-2.1, -276.4]]), 0.42, 0.5); for (const [u, y] of [[-3.1, -275], [-2.2, -274.5], [-4.3, -274.6], [-5.1, -274]] as const) { const [x, z, q] = H(s * u, y); t.perdu(a, x, z, q, 0.42, 0.55, u < -4 ? [0x4a642c, 0x3f5726] : [0x8a9636, 0x9aa23e], { jenis: "lebar" }) }
    for (let i = 0; i < 12; i++) { const u = -7.2 + i * 0.52, [x, z, q] = H(s * u, -278.75 - 1.55 * Math.sqrt(Math.max(0, 1 - (u / 7.6) ** 2)) - 0.25 + (a() - 0.5) * 0.3); t.perdu(a, x, z, q, 0.44, 0.5, i % 3 ? [0x3f5426, 0x4c632d] : [0x5b2a2a, 0x6d3630], { jenis: "hati", bunga: { lapis: "kongea", w: [0xb8506a, 0xc96a52], kadar: 0.25 } }) }
  }
}

/** Jalur rumput berpagar di poros, pelataran putih berlingkaran gelap, jalan melintang, dan dua panggung setengah lingkaran. */
function porosTaman(l: Lahan) {
  const a = seeded(67), t = l.t, j = t.kulit, H = (u: number, y: number): V3 => { const [x, q] = P(u, y); return [x, q, l.z(x, q) - 0.03] }, tua = [0x33471d, 0x3d5324, 0x2b3c18]
  t.di(0, 0, 0, 0)
  for (const [y0, y1] of [[-280.4, -291.2], [-309.3, -327.2]] as const) {
    for (const s of [-1, 1]) t.pagar(a, Array.from({ length: Math.round((y0 - y1) / 1.8) + 1 }, (_, i, n = Math.round((y0 - y1) / 1.8)) => H(s * 0.95, y0 + ((y1 - y0) * i) / n)), 0.42, 0.42, tua, { pucuk: [0x526b2e, 0x476026] })
    // thin hedges fan out over the lawns on both sides
    for (const s of [-1, 1]) for (const [y, u, d] of [[0.28, 6.4, 1.4], [0.62, 5.2, -1.2]] as const) { const q = y0 + (y1 - y0) * y; t.pagar(a, [H(s * 1.4, q), H(s * u * 0.6, q - d * 0.5), H(s * u, q - d)], 0.22, 0.24, tua, { s: 0.09 }) }
  }
  for (const [u, y] of [[-1.55, -283.7], [1.6, -289.4], [-1.5, -312], [1.6, -323.4], [-8.7, -296.8], [0.9, -308.9], [8.4, -303.6], [-8.6, -291.8]] as const) { const [x, q] = P(u, y); lampuBola(l, x, q) }
  {
    const [x, y] = P(0, -300.25), terang: Cat = { b: B.trotoar, w: 0xd6cec0, k: 0.35 }, gelap: Cat = { b: B.andesit, w: 0x74706a, k: 0.45 }
    l.di(x, y, MIRING); const e = 0.012
    j.cincin(0, 0, e, 7.35, 8.4, 64, { ...gelap, w: 0x625c56 }); j.cincin(0, 0, e, 5.2, 7.35, 56, terang); j.cincin(0, 0, e, 4.1, 5.2, 48, gelap); j.cincin(0, 0, e, 1.7, 4.1, 40, terang); j.cakram(0, 0, e, 1.7, 32, { ...terang, w: 0xcfc4bb })
    for (let i = 0; i < 24; i++) { const g = (i / 24) * TAU; for (const [p, q] of [[1.75, 4.05], [5.25, 7.3]] as const) t.rinci.balok([Math.cos(g) * p, Math.sin(g) * p, e + 0.002], [Math.cos(g) * q, Math.sin(g) * q, e + 0.002], 0.014, 0.004, { b: B.polos, w: 0x7f766b, k: 0.4 }, false) }
  }
  // the two half-round stages at the ends of the cross walk: a low platform in wedges, stone stools round its middle, a hedge behind
  for (const [x, y, s] of [[-14.6, -300.6, -1], [27.8, -299.9, 1]] as const) {
    const z = l.z(x, y), g0 = s > 0 ? -PI / 2 : PI / 2, m = 8, R = 6.3, h = 0.34, muka: Cat = { b: B.beton, w: 0xb9b5ab, k: 0.55 }
    l.di(x, y, s > 0 ? 0.03 : -0.03, z)
    for (let i = 0; i < m; i++) { const p = g0 + (i * PI) / m, q = g0 + ((i + 1) * PI) / m; j.cincin(0, 0, h, 0, R, 5, { ...muka, w: i % 2 ? 0xb9b5ab : 0xc3bfb5 }, p, q); t.rinci.balok([Math.cos(p) * 0.8, Math.sin(p) * 0.8, h + 0.002], [Math.cos(p) * R, Math.sin(p) * R, h + 0.002], 0.03, 0.005, { b: B.polos, w: 0x716c64, k: 0.4 }, false) }
    j.busur(0, 0, R, -0.6, h, 40, muka, g0, g0 + PI); j.bidang((s > 0 ? [[0, R, -0.6], [0, -R, -0.6], [0, -R, h], [0, R, h]] : [[0, -R, -0.6], [0, R, -0.6], [0, R, h], [0, -R, h]]) as Array<V3>, { ...muka, w: 0xd6d1c5 })
    j.kotak(s > 0 ? -0.4 : 0, -1.6, -0.2, s > 0 ? 0 : 0.4, 1.6, h / 2, muka, "k")
    for (let i = 0; i < 5; i++) { const g = g0 + 0.35 + (i * (PI - 0.7)) / 4; j.silinder(Math.cos(g) * 1.05, Math.sin(g) * 1.05, h, h + 0.42, 0.17, 0.2, 10, { b: B.beton, w: 0x6a665d, k: 0.7 }) }
    t.di(0, 0, 0, 0); t.pagar(a, Array.from({ length: 13 }, (_, i): V3 => { const g = g0 + 0.12 + (i * (PI - 0.24)) / 12, X = x + Math.cos(g) * 7.2, Y = y + Math.sin(g) * 7.2; return [X, Y, l.z(X, Y) - 0.04] }), 1.1, 0.95, [0x3d5a28, 0x486a2e, 0x35501f], { pucuk: [0x5f7f3a, 0x6c8c42] })
  }
  for (const [x, y, g] of [[-10.4, -296, 1.57], [21.6, -296.4, -1.57], [21.4, -287, -1.57], [-8.6, -302.4, 0]] as const) { l.di(x, y, g); bangku(l) }
}

/** Bola lonjong, tanpa titik kutub. */
function lonjong(t: Tukang, x: number, y: number, z: number, rx: number, ry: number, rz: number, c: Cat, n = 14) {
  const b = [-0.985, -0.85, -0.55, -0.15, 0.3, 0.68, 0.92, 0.99]
  t.kulit.kisi(b.map((e) => { const q = Math.sqrt(1 - e * e); return Array.from({ length: n + 1 }, (_, i): V3 => { const g = ((i % n) / n) * TAU; return [x + Math.cos(g) * rx * q, y + Math.sin(g) * ry * q, z + e * rz] }) }), c)
}

/** Kolam bundar dengan arca Ganesha, dikelilingi pelataran batu yang lapuk. */
function kolamGanesha(l: Lahan) {
  const t = l.t, j = t.kulit, [x, y] = P(0, -336.8), z = l.z(x, y), batu: Cat = { b: B.trotoar, w: 0xcbc0b0, k: 0.8 }, bibir: Cat = { b: B.beton, w: 0xcdc6b8, k: 0.55 }
  l.di(x, y, MIRING, z)
  j.cincin(0, 0, 0.012, 6.02, 8.85, 64, batu); for (let i = 0; i < 40; i++) { const g = (i / 40) * TAU; t.rinci.balok([Math.cos(g) * 6.1, Math.sin(g) * 6.1, 0.014], [Math.cos(g) * 8.8, Math.sin(g) * 8.8, 0.014], 0.016, 0.004, { b: B.polos, w: 0x6f675b, k: 0.4 }, false) }
  j.busur(0, 0, 6.02, 0, 0.36, 60, bibir); j.cincin(0, 0, 0.36, 5.68, 6.02, 60, bibir); j.busur(0, 0, 5.68, 0.05, 0.36, 60, { ...bibir, w: 0x8d8a7c, k: 0.8 }, 0, TAU, true)
  kolam(l, Array.from({ length: 48 }, (_, i): Xy => [x + Math.cos((i / 48) * TAU) * 5.69, y + Math.sin((i / 48) * TAU) * 5.69]), z + 0.22, 0x4c5a4c, 0.55)
  l.di(x, y, MIRING, z); j.kotak(-0.45, 5.2, 0.05, 0.45, 5.95, 0.42, bibir, "k")
  // ------------------------------------------------ the statue on its lotus base, looking north towards the campus
  t.dalam(-1.2, 0.9, PI, 0, () => {
    const c: Cat = { b: B.beton, w: 0x4f4c46, k: 0.85 }, m: Cat = { b: B.beton, w: 0x5b5850, k: 0.75 }
    for (const [z0, z1, r0, r1] of [[0, 0.4, 0.95, 0.9], [0.4, 0.52, 0.98, 1], [0.52, 0.66, 0.86, 0.96], [0.66, 0.74, 0.92, 0.9]] as const) j.silinder(0, 0, z0, z1, r0, r1, 24, c)
    for (let i = 0; i < 16; i++) { const g = (i / 16) * TAU; lonjong(t, Math.cos(g) * 0.92, Math.sin(g) * 0.92, 0.58, 0.13, 0.13, 0.1, m, 8) }
    // folded legs, belly, chest, head with its ears and crown
    for (const s of [-1, 1]) { lonjong(t, s * 0.42, -0.2, 0.92, 0.36, 0.3, 0.17, m); lonjong(t, s * 0.16, -0.52, 0.86, 0.26, 0.15, 0.11, m, 10) }
    lonjong(t, 0, -0.06, 1.18, 0.42, 0.38, 0.4, m, 18); lonjong(t, 0, 0.03, 1.56, 0.36, 0.27, 0.27, m, 16); lonjong(t, 0, -0.06, 1.93, 0.25, 0.25, 0.25, m, 16)
    for (const s of [-1, 1]) t.dalam(s * 0.36, 0.02, s * 0.5, 0, () => lonjong(t, 0, 0, 1.92, 0.2, 0.045, 0.25, m, 12))
    j.silinder(0, 0.02, 2.1, 2.2, 0.24, 0.22, 14, m, true); j.silinder(0, 0.02, 2.2, 2.42, 0.19, 0.1, 12, m, true); lonjong(t, 0, 0.02, 2.46, 0.07, 0.07, 0.08, m, 8)
    j.pipa([[0, -0.26, 1.9], [0.02, -0.4, 1.72], [0.04, -0.45, 1.5], [0.1, -0.44, 1.32], [0.22, -0.44, 1.24], [0.28, -0.46, 1.31]], (i) => 0.11 - i * 0.013, 9, m, true)
    for (const s of [-1, 1]) {
      j.pipa([[s * 0.12, -0.24, 1.82], [s * 0.16, -0.38, 1.76], [s * 0.17, -0.44, 1.8]], (i) => 0.03 - i * 0.008, 6, { ...m, w: 0x77736a }, true)
      j.pipa([[s * 0.34, 0.02, 1.66], [s * 0.52, -0.04, 1.42], [s * 0.5, -0.26, 1.2], [s * 0.34, -0.42, 1.18]], (i) => 0.095 - i * 0.012, 8, m, true); j.pipa([[s * 0.32, 0.08, 1.7], [s * 0.6, 0.1, 1.62], [s * 0.64, 0.02, 1.9]], (i) => 0.085 - i * 0.012, 8, m, true); lonjong(t, s * 0.64, 0, 1.98, 0.08, 0.05, 0.12, m, 8)
    }
    // the slab behind it
    t.pelat([[-0.6, 0.34], [0.6, 0.34], [0.6, 0.5], [-0.6, 0.5]], 0.7, 2.05, c, c, null); j.silinder(0, 0.42, 2.04, 2.05, 0.6, 0.6, 20, c, false); j.busur(0, 0.42, 0.001, 2, 2.01, 3, c)
  })
}

/** Lampu taman: tiang putih ramping berkepala bola susu. */
export function lampuBola(l: Lahan, x: number, y: number, h = 2.3) {
  const t = l.di(x, y), c: Cat = { b: B.polos, w: 0xd9d6cc, k: 0.4, r: 0.6 }
  t.kulit.silinder(0, 0, -0.1, 0.14, 0.11, 0.08, 12, c); t.kulit.silinder(0, 0, 0.14, h, 0.042, 0.036, 10, c); t.kulit.silinder(0, 0, h, h + 0.05, 0.08, 0.1, 12, c)
  lonjong(t, 0, 0, h + 0.24, 0.21, 0.21, 0.21, { b: B.polos, w: 0xf0ede4, k: 0.2, r: 0.4, e: 1 }); l.terang(x, y, h + 0.24, 11, 1.1, 0xfff0d8)
}

/** Dari kolam turun ke selatan: saluran terakota di tengah, undakan di kedua sisinya, batu hitam di ujungnya, dan panggung kecil berundak melingkar. */
function undakanSelatan(l: Lahan) {
  const a = seeded(68), t = l.t, j = t.kulit, V = (u: number, y: number, z: number): V3 => { const [x, q] = P(u, y); return [x, q, z] }, batu: Cat = { b: B.andesit, w: 0x7a7579, k: 0.5 }, tegak: Cat = { b: B.beton, w: 0x6b6668, k: 0.6 }, hidung: Cat = { b: B.beton, w: 0xb9b3a8, k: 0.5 }, { y0, n, l: P0, z0, h, sisi } = US
  const zy = (y: number) => z0 - (h * (y0 - y)) / P0
  t.di(0, 0, 0, 0)
  for (const [u0, u1] of sisi) {
    const s = u0 < 0 ? -1 : 1, um = s < 0 ? -2.88 : 2.2
    for (let i = 0; i < n; i++) {
      const y = y0 - i * P0, z = z0 - h * (i + 1)
      j.bidang([V(u0, y - P0, z), V(u1, y - P0, z), V(u1, y, z), V(u0, y, z)], batu); j.bidang([V(u0, y, z), V(u1, y, z), V(u1, y, z + h), V(u0, y, z + h)], tegak); j.bidang([V(u0, y, z + h + 0.003), V(u1, y, z + h + 0.003), V(u1, y + 0.08, z + h + 0.003), V(u0, y + 0.08, z + h + 0.003)], hidung)
      // the outer lane on the east has gone back to earth and leaves
      if (s > 0) j.bidang([V(um, y - P0, z + 0.05), V(u1, y - P0, z + 0.05), V(u1, y, z + h + 0.04), V(um, y, z + h + 0.04)], { b: B.serasah, w: 0x6d5140, k: 0.4 })
    }
    for (const [u, w] of [[s < 0 ? u0 : u1, 0.22], [um, 0.16]] as const) j.balok(V(u, y0, z0 + 0.03), V(u, y0 - n * P0, z0 - n * h + 0.03), w, 0.36, putih)
  }
  // ------------------------------------------------ the channel: terracotta tiles between low sides, a dark bowl with a nozzle every two metres
  const bata: Cat = { b: B.paving, w: 0xb87650, k: 0.4 }, K0 = -1.7, K1 = 1.15, Y1 = -362.5, dalam = 0.1, tepi: Cat = { b: B.beton, w: 0x6e4f3f, k: 0.6 }
  j.kisi([0, 1, 2, 3, 4, 5, 6].map((i) => { const y = Y1 + ((y0 + 0.02 - Y1) * i) / 6; return [V(K0, y, zy(y) - dalam), V(K1, y, zy(y) - dalam)] }), bata)
  for (const u of [K0, K1]) j.balok(V(u, y0, zy(y0) + 0.02), V(u, Y1, zy(Y1) + 0.02), 0.13, 0.32, tepi)
  t.dalam(...P(-0.28, y0 + 0.05), MIRING, 0, () => j.kotak(-1.5, -0.1, z0 - 0.5, 1.5, 0.08, z0 + 0.05, putih, "k"))
  for (const y of [-346.5, -348.9, -350.4, -352.3, -354.1, -356.3, -358.4, -360.4]) { const [x, q, z] = V(-0.28, y, zy(y) - dalam); j.silinder(x, q, z - 0.05, z + 0.07, 0.25, 0.21, 16, { b: B.beton, w: 0x3c3c35, k: 0.9 }); j.silinder(x, q, z + 0.07, z + 0.17, 0.028, 0.02, 8, { b: B.polos, w: 0x7d6a42, k: 0.5, r: 0.5, m: 0.7 }) }
  // the black stone at its end stands on the round steps
  t.dalam(...P(-0.35, -365.7), MIRING, 0, () => { j.kotak(-1.5, 0, -7.6, 1.5, 3.1, -6.6, granit, "k"); j.kotak(-1.3, 0.2, -6.6, 1.3, 2.9, -6.58, { ...granit, w: 0x262a2b, r: 0.2 }, "k") })
  // ------------------------------------------------ the round steps: pale kerbs, grass and dark gravel behind them, open to the south
  const [px, py] = P(PS.u, PS.y), { a0, a1, r: R, z: Z } = PS, tepiPutih: Cat = { b: B.beton, w: 0xd2cabb, k: 0.55 }, isiGelap: Cat = { b: B.kerikil, w: 0x57534a, k: 0.7 }
  l.di(px, py, MIRING, 0)
  j.cincin(0, 0, Z[0], 7.58, R[0], 60, { b: B.beton, w: 0x9d978a, k: 0.7 }, a0, a1); j.busur(0, 0, R[0], Z[0] - 1.2, Z[0], 60, { b: B.batukali, w: 0x77705f, k: 0.6 }, a0, a1)
  l.muka.di(px, py, MIRING, 0); l.muka.cincin(0, 0, Z[0] - 0.02, 6.64, 7.6, 60, { b: B.rumput, w: HIJAU, k: 0.1 }, a0, a1)
  for (let i = 0; i < 3; i++) {
    const r1 = R[i + 1]!, z = Z[i]!
    j.cincin(0, 0, z, r1, r1 + 0.3, 56, tepiPutih, a0, a1); j.busur(0, 0, r1, Z[i + 1]! - 0.02, z, 56, tepiPutih, a0, a1, true)
    if (i) j.cincin(0, 0, z - 0.02, r1 + 0.29, R[i]!, 56, isiGelap, a0, a1)
  }
  j.cincin(0, 0, Z[3], R[4], R[3], 56, { b: B.andesit, w: 0x605d60, k: 0.55 }, a0, a1); j.cincin(0, 0, Z[3] + 0.004, 4.72, 4.86, 56, { b: B.beton, w: 0x8b8890, k: 0.4 }, a0, a1)
  for (const g of [a0, a1]) t.dalam(0, 0, g, 0, () => { for (let i = 0; i < 3; i++) j.kotak(R[i + 1]!, g === a0 ? -0.14 : 0, Z[3] - 0.4, R[i]!, g === a0 ? 0 : 0.14, Z[i]! + 0.012, tepiPutih, "k") })
  // ------------------------------------------------ broad pale slabs, laid loosely, lead down on both sides
  t.di(0, 0, 0, 0)
  const PAPAK: ReadonlyArray<Xy> = [[2.5, -346.8], [1.2, -347.5], [-0.2, -347.9], [-0.9, -349.3], [-1, -350.2], [-2.2, -351], [-2.2, -352], [-2.2, -353.3], [-2.2, -354.4], [-2.1, -355.4], [-1.5, -357.1], [-2.1, -358.3], [-0.6, -358.4], [1, -358.2], [2.4, -358.1], [2.3, -352.8], [2.3, -354.3], [2.2, -355.6], [2.3, -357], [-1.9, -359.6], [-0.1, -359.6], [-1.5, -360.8], [0.7, -360.7], [-1.8, -362.1], [-0.4, -362.2], [-1.7, -363.7], [-0.3, -363.5], [-1.8, -365.1], [-0.3, -364.9], [-1.2, -366.2], [-1.6, -367.4], [-1.6, -368.7], [-1.7, -369.9], [-1.7, -371.1], [-1.8, -372.2],
    [13.9, -343.4], [12.6, -344.6], [12.3, -345.7], [11.8, -347.2], [11.7, -348.4], [11.7, -349.6], [12.3, -351.1], [12.4, -352.7], [13, -353.9], [15.2, -364], [15.4, -365.2], [15.8, -366.4], [15.9, -367.6], [16, -368.8], [15.8, -370]]
  l.di(0, 0, 0, 0)
  for (const [xo, y] of PAPAK) {
    const x = xo + 0.6, w = 0.64 + a() * 0.1, d = 0.39 + a() * 0.06, g = MIRING + (a() - 0.5) * 0.09, c = Math.cos(g), e = Math.sin(g), naik = 0.012 + a() * 0.022
    if (lantaiTaman(x - 0.4, y) !== null || lantaiTaman(x + 0.4, y) !== null) continue
    // each slab lies on the slope: its corners follow the lawn
    const S = ([[-w, -d], [w, -d], [w, d], [-w, d]] as const).map(([u, v]): V3 => { const X = x + u * c - v * e, Y = y + u * e + v * c; return [X, Y, l.z(X, Y) + naik] }), kat: Cat = { b: B.beton, w: a() < 0.25 ? 0x8f8674 : a() < 0.5 ? 0xb3aa98 : 0xa39a88, k: 0.75 }
    j.bidang([S[0]!, S[1]!, S[2]!, S[3]!], kat); for (let k = 0; k < 4; k++) { const p = S[k]!, q = S[(k + 1) % 4]!; j.bidang([[p[0], p[1], p[2] - 0.2], [q[0], q[1], q[2] - 0.2], q, p], kat) }
  }
  // ------------------------------------------------ the little service house among the trees at the street end, known only from its grey roof
  l.di(4.6, -384.9, 0.05); const dinding: Cat = { b: B.plester, w: 0xcfc6b2, k: 0.7 }, atap: Cat = { b: B.spandek, w: 0x7f868a, k: 0.6, r: 0.8 }
  j.kotak(-3.5, -1.3, -0.4, 3.5, 1.3, 2.5, dinding, "ka"); j.balok([-3.95, 0, 2.72], [3.95, 0, 2.72], 3.5, 0.06, atap); j.kotak(-3.5, -1.3, 2.4, 3.5, 1.3, 2.7, dinding, "ka")
  for (const x of [-2.2, 0.4]) { t.rinci.kotak(x - 0.42, 1.28, 0, x + 0.42, 1.33, 2.05, { b: B.papan, w: 0x5b6b62, k: 0.5 }, "sk"); t.rinci.kotak(x + 0.7, 1.28, 1.75, x + 1.5, 1.32, 2.1, { b: B.polos, w: 0x2b3032, k: 0.4 }, "sk") }
}

/** Bangku taman: dudukan dan sandaran bilah kayu di kaki besi cor; bingkainya sudah dipasang, muka duduk menghadap −y. */
export function bangku(l: Lahan, p = 1.5) {
  const t = l.t, kayu: Cat = { b: B.kayu, w: 0x7a5636, k: 0.4 }, besi: Cat = { b: B.polos, w: 0x23282a, k: 0.3, r: 0.8, m: 0.2 }
  for (let i = 0; i < 4; i++) t.kulit.kotak(-p / 2, -0.24 + i * 0.125, 0.41, p / 2, -0.14 + i * 0.125, 0.45, kayu, "")
  for (let i = 0; i < 3; i++) { const z = 0.55 + i * 0.13, y = 0.27 + i * 0.03; t.kulit.kotak(-p / 2, y, z, p / 2, y + 0.03, z + 0.1, kayu, "") }
  for (const x of [-p / 2 + 0.16, p / 2 - 0.16]) { t.kulit.balok([x, -0.24, 0], [x, -0.2, 0.41], 0.045, 0.05, besi); t.kulit.balok([x, 0.3, 0], [x, 0.22, 0.45], 0.045, 0.05, besi); t.kulit.balok([x, 0.24, 0.4], [x, 0.37, 0.96], 0.045, 0.03, besi); t.kulit.balok([x, -0.25, 0.4], [x, 0.26, 0.4], 0.045, 0.03, besi) }
}
