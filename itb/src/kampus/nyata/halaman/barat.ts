/**
 * Halaman barat: rumput amfiteater dengan deretan pucuk merah, tiga kubus batu dan palem dalam bak batu, selasar rendah
 * bertiang putih di timurnya, pelataran berpagar tanaman di ujung Labtek V, dan parkiran di belakangnya. Letaknya dari
 * ortofoto dan citra terbaru; bendanya dari foto "A2613-ITB-Amphitheater".
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, betonAbu, type Cat, type Tukang, type V3 } from "../gedung/tukang.ts"
import { dakBeton } from "../gedung/unsur.ts"
import { tulisHelai, tulisKartu } from "../tumbuh.ts"
import { catKuning, catPutih, type Lahan } from "./lahan.ts"
import { pagarHidup } from "./poros.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const batuHitam: Cat = { b: B.batukali, w: 0x4b4843, k: 0.45 }, sandaran = cat(0x9b8a70, 0.6, B.beton), kerikilTua: Cat = { b: B.kerikil, w: 0x5b5751, k: 0.5 }, pasir = cat(0x9a8468, 0.6, B.trotoar)

/** Pohon yang ditanam tangan: palem raja di bak batu, pohon berdaun halus di atas halaman kubus. */
export const POHON_BARAT: ReadonlyArray<readonly [number, number, number, number, string]> = [[-137.6, 88.1, 2.3, 5.6, "palem"]]
export const BERSIH_BARAT: ReadonlyArray<readonly [number, number, number]> = [[-137.6, 88.1, 2.4], [-125.6, 90.1, 4], [-123.6, 71.3, 3]]

/** Pucuk merah yang dipangkas seperti tetes air: batang tipis, daun tua hijau di dalam, pucuk jingga dan merah di luar. */
export function pucukMerah(t: Tukang, a: () => number, x: number, y: number, z: number, H = 2.15, R = 0.42) {
  t.di(0, 0, 0, 0)
  const batang = cat(0x54432f, 0.5, B.kayu), n = 1 + Math.floor(a() * 2.4), z0 = z + H * 0.36
  for (let i = 0; i < n; i++) { const g = a() * 6.28, d = 0.03 + a() * 0.05; t.kulit.pipa([[x + Math.cos(g) * d, y + Math.sin(g) * d, z - 0.1], [x + Math.cos(g) * d * 2.2, y + Math.sin(g) * d * 2.2, z + H * 0.22], [x + Math.cos(g) * d * 0.7, y + Math.sin(g) * d * 0.7, z + H * 0.5]], (k) => 0.032 - k * 0.008, 6, batang, false) }
  const profil = (u: number) => R * (u < 0.32 ? 0.62 + 0.38 * Math.sin((u / 0.32) * 1.57) : Math.pow(Math.cos(((u - 0.32) / 0.68) * 1.5), 0.85)), tua = [0x3d5a26, 0x4a6b2c, 0x587530], muda = [0x9c4a26, 0xa85e2a, 0x8f3a25, 0x94762f, 0x7c5a28, 0xb0692f]
  for (let i = 0; i < 300; i++) {
    const u = Math.pow(a(), 0.9), g = a() * 6.28, k = 0.55 + 0.45 * Math.sqrt(a()), r = profil(u) * k, cx = Math.cos(g), cy = Math.sin(g), luar = k > 0.82, merah = a() < (luar ? 0.3 + 0.38 * u : 0.05)
    tulisKartu(t.daun, {
      c: [x + cx * r, y + cy * r, z0 + u * (H - H * 0.36) - 0.05], hadap: [cx * 0.8 + (a() - 0.5) * 0.7, cy * 0.8 + (a() - 0.5) * 0.7, 0.35 + a() * 0.5], pusat: [x, y, z0 + H * 0.2], s: 0.065 + 0.045 * a(), putar: a() * 6.28,
      lapis: "pagar", w: merah ? muda[Math.floor(a() * muda.length)]! : tua[Math.floor(a() * tua.length)]!, dalam: luar ? 0.02 : 0.45, lentur: 0.4, pola: 0.13
    }, 1, false, a())
  }
}

/** Andong merah (Cordyline fruticosa): beberapa batang kurus, tiap ujungnya seroset daun lanset; pucuknya merah jambu, daun tuanya hijau keunguan. */
export function andong(t: Tukang, a: () => number, x: number, y: number, z: number, H: number) {
  t.di(0, 0, 0, 0); const batang = cat(0x6b5a45, 0.6, B.kayu), MUDA = [0xb52a55, 0xc63a62, 0xa8244a, 0xcf5272], TUA = [0x3f4f2a, 0x54402f, 0x4a5a2e, 0x5d3037, 0x6f6a35], n = 1 + Math.floor(a() * 2.6)
  for (let i = 0; i < n; i++) {
    const g = a() * 6.28, d = i ? 0.12 + a() * 0.18 : 0.04, h = H * (i ? 0.45 + a() * 0.45 : 0.82), kaki: V3 = [x, y, z - 0.05], ujung: V3 = [x + Math.cos(g) * d, y + Math.sin(g) * d, z + h], p: V3 = [x + Math.cos(g) * d * 0.7, y + Math.sin(g) * d * 0.7, z + h * 0.5]
    t.kulit.pipa([kaki, p, ujung], 0.014, 6, batang)
    const m = 24 + Math.floor(a() * 7), segar = a() < 0.85
    for (let k = 0; k < m; k++) {
      // the youngest leaves stand up in the middle, the older ones lean out and droop
      const u = k / (m - 1), arah = k * 2.4 + a() * 0.5, miring = 0.12 + u * 1.35 + a() * 0.15, L = (0.3 + 0.16 * Math.sin(u * 2.6 + 0.4)) * (0.85 + a() * 0.3), c = Math.cos(arah), s = Math.sin(arah), z0 = ujung[2] - u * u * h * 0.42
      const jalur = [0, 0.3, 0.62, 1].map((e): V3 => { const b = miring + e * (0.35 + u * 0.55), r = L * e * Math.sin((miring + b) / 2), v = L * e * Math.cos((miring + b) / 2); return [ujung[0] + c * r, ujung[1] + s * r, z0 + v] })
      const w = segar && u < 0.55 ? MUDA[Math.floor(a() * 4)]! : u < 0.75 && a() < 0.5 ? 0x7d2f40 : TUA[Math.floor(a() * 5)]!
      tulisHelai(t.daun, jalur, [-s, c, 0], 0.13 + a() * 0.05, 0.3, "pisang", w, u * 0.25, 0.7, null)
    }
  }
}

/** Tembok rendah batu kali: batu bulat tak beraturan dalam adukan, puncaknya bergelombang. */
function batuKali(l: Lahan, a: () => number, p: ReadonlyArray<Xy>, tinggi: number, tebal: number) {
  const t = l.t, adukan = cat(0x8d877b, 0.8, B.beton); t.di(0, 0, 0, 0)
  for (let i = 0; i + 1 < p.length; i++) {
    const [u, v] = [p[i]!, p[i + 1]!], L = Math.hypot(v[0] - u[0], v[1] - u[1]), n = Math.max(1, Math.round(L / 0.24)), nx = (v[1] - u[1]) / L, ny = -(v[0] - u[0]) / L, za = l.z(u[0], u[1]), zb = l.z(v[0], v[1])
    t.kulit.balok([u[0], u[1], za + tinggi * 0.5 - 0.1], [v[0], v[1], zb + tinggi * 0.5 - 0.1], tebal * 0.8, tinggi, adukan, true)
    for (let k = 0; k < n; k++) for (let b = 0; b < Math.max(1, Math.round(tinggi / 0.17)); b++) for (const s of [1, -1]) {
      const f = (k + 0.5 + (b % 2 ? 0.5 : 0) + (a() - 0.5) * 0.3) / n; if (f > 1) continue
      const z = za + (zb - za) * f + 0.07 + b * 0.16 + (a() - 0.5) * 0.04, r = 0.085 + a() * 0.05, w = [0x7b7568, 0x8d8678, 0x6a655b, 0x9a9282][Math.floor(a() * 4)]!, x = u[0] + (v[0] - u[0]) * f + nx * tebal * 0.36 * s, y = u[1] + (v[1] - u[1]) * f + ny * tebal * 0.36 * s
      // each stone is a squashed octahedron
      const X = ((v[0] - u[0]) / L) * r * 1.25, Y = ((v[1] - u[1]) / L) * r * 1.25, O = [nx * s * r * 0.75, ny * s * r * 0.75] as const, h = r * 0.85, T: V3 = [x + O[0], y + O[1], z], q: ReadonlyArray<V3> = [[x - X, y - Y, z - h * 0.3], [x - X * 0.2, y - Y * 0.2, z - h], [x + X * 0.9, y + Y * 0.9, z - h * 0.4], [x + X, y + Y, z + h * 0.45], [x + X * 0.1, y + Y * 0.1, z + h], [x - X * 0.85, y - Y * 0.85, z + h * 0.6]]
      for (let e = 0; e < 6; e++) { const A = q[e]!, Bq = q[(e + 1) % 6]!; t.kulit.bidang(s > 0 ? [A, Bq, T] : [Bq, A, T], { b: B.batukali, w, k: 0.55 }) }
    }
  }
}

/**
 * Sisi timur laut GKU Barat menurut fotonya: trotoar conblock, tepi batu kali dengan rumput di dalamnya, deretan andong
 * merah di atas tembok kedua, tiang kotak kelabu di ujung jalan masuk, dan rambu dilarang masuk yang bisa dipindah.
 */
export function halamanGkuBarat(l: Lahan) {
  const a = seeded(119419737), t = l.t, L1: ReadonlyArray<Xy> = [[-151.4, 114.1], [-155, 114.45], [-158.6, 114.3], [-162, 113.75], [-165, 112.85], [-167.7, 111.75]], L2: ReadonlyArray<Xy> = [[-156.4, 113.3], [-159.4, 113.15], [-162, 112.55], [-165.2, 111.4], [-166.3, 110.4]]
  l.hampar([[-165.4, 115.5], [-167.9, 111.9], [-162, 113.9], [-158.6, 114.5], [-151, 114.3], [-151, 115.9]], { b: B.conblock, w: 0x8f7a68, k: 0.6 }, { dz: 0.02 })
  l.hampar([[-151.4, 114.1], [-158.6, 114.3], [-162, 113.75], [-167.7, 111.75], [-166.3, 109.9], [-160.2, 109.6], [-151.4, 109.4]], { b: B.rumput, w: 0x6f8240, k: 0.7 }, { dz: 0.05 }); l.hampar([[-156.4, 113.2], [-162, 112.4], [-166.3, 110.2], [-161, 109.6], [-156.4, 111]], { b: B.tanah, w: 0x6b5644, k: 0.6 }, { dz: 0.09 })
  batuKali(l, a, L1, 0.2, 0.26); batuKali(l, a, L2, 0.46, 0.28)
  for (let i = 0; i < 15; i++) { const f = i / 14, x = -157 - f * 8.3 + (a() - 0.5) * 0.4, y = 112.75 - Math.pow(f, 1.6) * 2.1 + (a() - 0.5) * 0.5; andong(t, a, x, y, l.z(x, y) + 0.12, 1.15 + a() * 0.75) }
  for (let i = 0; i < 26; i++) { const x = -156.5 - a() * 9.5, y = 111 + a() * 2 - (x < -163 ? 1 : 0); t.di(0, 0, 0, 0); t.juntai(a, x, y, l.z(x, y) + 0.2, 0.22, 0.2, 0.12, 12, [0x5f7a34, 0x4c6a2d, 0x7a8a3c], 0.02, "pakis") }
  // a slim young tree at the end of the bed, a square grey pillar on its plinth
  { const x = -164.7, y = 112.3, z = l.z(x, y); t.di(0, 0, 0, 0); t.kulit.pipa([[x, y, z - 0.1], [x + 0.05, y, z + 1.2], [x - 0.06, y + 0.05, z + 2.4], [x + 0.03, y + 0.1, z + 3.2]], 0.022, 6, cat(0x7a6a52, 0.5, B.kayu)); for (let i = 0; i < 12; i++) { const h = 0.8 + i * 0.21, g = i * 2.4, d = 0.18 + 0.3 * Math.sin((i / 11) * 2.6); t.juntai(a, x + Math.cos(g) * d, y + Math.sin(g) * d, z + h, 0.17, 0.12, 0.12, 4, [0x7c9a4a, 0x6b8a3e, 0x90a95a], 0, "lonjong") } }
  t.di(-166.75, 110.75, 0.4, l.z(-166.75, 110.75)); t.kulit.kotak(-0.36, -0.36, -0.2, 0.36, 0.36, 0.24, cat(0x7d8288, 0.6, B.beton), "k"); t.kulit.kotak(-0.23, -0.23, 0.24, 0.23, 0.23, 1.42, cat(0x596069, 0.5, B.beton), "k")
  // the movable no-entry sign on its crossed feet, and the shade of dead leaves round the bed
  { const j = t.kulit, putih = cat(0xecebe6, 0.2, B.polos, 0.6), merah = cat(0xc8231f, 0.15, B.polos, 0.55), pipa = cat(0xb9bdbf, 0.4, B.polos, 0.5, 0.5), arah = 2.25; t.di(-161.2, 114.75, arah, l.z(-161.2, 114.75) + 0.02)
    j.silinder(0, 0.03, 0, 1.36, 0.022, 0.022, 10, pipa, true); for (const s of [1, -1]) j.balok([-0.3, -0.3 * s, 0.03], [0.3, 0.3 * s, 0.03], 0.045, 0.045, pipa, true); j.dalam(0, 0, 1.06, 0.31, 32, merah, 0); j.kotak(-0.24, -0.008, 1.0, 0.24, 0, 1.12, putih, "n"); t.dalam(0, 0.004, Math.PI, 0, () => j.dalam(0, 0, 1.06, 0.31, 32, cat(0x8d8f90, 0.3, B.polos), 0)) }
}

/** Kisi besi penutup saluran dalam bingkai beton. */
function kisiSaluran(l: Lahan, x: number, y: number) {
  const t = l.di(x, y); t.kulit.kotak(-0.42, -0.36, -0.1, 0.42, 0.36, 0.025, dakBeton, "k"); t.kulit.kotak(-0.31, -0.25, 0.025, 0.31, 0.25, 0.028, cat(0x1c1d1e, 0.2, B.polos), "k")
  for (let i = 0; i < 9; i++) t.rinci.kotak(-0.31 + i * 0.0745 + 0.006, -0.25, 0.028, -0.31 + i * 0.0745 + 0.03, 0.25, 0.034, cat(0x45484a, 0.4, B.polos, 0.7, 0.6), "k")
}

/** Kerb di antara selasar barat dan rumput amfiteater, dari utara ke selatan. */
const KERB: ReadonlyArray<Xy> = [[-144.75, 90.9], [-144.7, 87.3], [-144.2, 82], [-143.95, 74], [-143.7, 70]]

export function halamanAmfiteater(l: Lahan) {
  const a = seeded(7311), t = l.t, putih = cat(0xdcdad2, 0.6)
  // ------------------------------------------------ the walk under the long roof: pebble panels between tan bands
  l.hampar([[-150.6, 60.6], [-143.75, 60.6], [-144.1, 80], [-144.75, 91], [-144.75, 113.2], [-150.6, 113.2]], pasir, { dz: 0.008 })
  for (let y = 61.8; y < 111; y += 2.05) l.hampar([[-150.2, y], [-145.95, y], [-145.95, y + 1.75], [-150.2, y + 1.75]], kerikilTua, { dz: 0.014 })
  // pads of washed pebble with grass in the joints
  for (const [x0, x1] of [[-144.6, -143.32], [-142.88, -141.82], [-141.38, -140.37], [-139.93, -138.92], [-138.48, -136.32], [-135.88, -134.7]] as const) l.hampar([[x0, 87.45], [x1, 87.45], [x1, 90.6], [x0, 90.6]], kerikilTua, { dz: 0.012 })
  l.hampar([[-144.6, 90.7], [-124, 90.7], [-124, 93.2], [-144.6, 93.2]], kerikilTua, { dz: 0.012 })
  for (const y of [86.1, 80.7, 75.3, 70.4]) kisiSaluran(l, -145.5, y)
  // a coping of concrete over black river stone holds the lawn, higher and higher towards the south
  for (let i = 0; i + 1 < KERB.length; i++) {
    const p = KERB[i]!, q = KERB[i + 1]!, n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 1.6))
    for (let k = 0; k < n; k++) {
      const f = (u: number): Xy => [p[0] + (q[0] - p[0]) * u, p[1] + (q[1] - p[1]) * u], A = f(k / n), C = f((k + 1) / n), h = (x: number, y: number) => Math.max(l.tanah.medan.tinggi(x - 0.7, y) + 0.16, y < 86 ? 7.98 : 0), z0 = h(...A), z1 = h(...C); t.di(0, 0, 0, 0)
      t.kulit.balok([A[0], A[1], z0 - 0.5], [C[0], C[1], z1 - 0.5], 0.24, 0.86, batuHitam, true); t.kulit.balok([A[0], A[1], z0 - 0.03], [C[0], C[1], z1 - 0.03], 0.3, 0.09, sandaran, true)
    }
  }

  // ------------------------------------------------ cubes of andesite at the ends of three pads, the palm in its ring of stone
  for (const [x, y, g] of [[-139.6, 88.1, 0.04], [-140.85, 88, -0.05], [-142.3, 87.9, 0.03]] as const) { const q = l.di(x, y, g); q.kulit.kotak(-0.28, -0.28, -0.06, 0.28, 0.28, 0.56, { b: B.aspal, w: 0x4a4742, k: 0.3 }, "k") }
  { const q = l.di(-137.6, 88.1); q.kulit.silinder(0, 0, -0.2, 0.34, 0.98, 0.95, 22, { b: B.batukali, w: 0x6a645a, k: 0.45 }, false); q.kulit.cincin(0, 0, 0.34, 0.72, 0.95, 22, sandaran); q.kulit.cakram(0, 0, 0.3, 0.74, 18, { b: B.rumput, w: 0x6f8a3a, k: 0.3 }); for (let i = 0; i < 26; i++) { const g = a() * 6.28, r = Math.sqrt(a()) * 0.7; q.juntai(a, Math.cos(g) * r, Math.sin(g) * r, 0.34, 0.09, 0.09, 0.03, 4, [0x6b8f36, 0x7da041], 0, "rumput") } }
  l.di(-142.45, 85.5, 0.5).kulit.kotak(-0.17, -0.12, -0.05, 0.17, 0.12, 0.16, dakBeton, "k"); l.di(-142.45, 85.5, 0).rinci.pipa([[0, 0, 0.1], [0, 0, 0.42]], 0.012, 5, cat(0x2f3133, 0.3, B.polos))
  for (const [x, y] of [[-144.0, 86.5], [-143.95, 85.35], [-143.75, 84.6], [-143.7, 83.9], [-143.65, 83.05], [-141.8, 87], [-142.25, 86.7], [-143.55, 76.6], [-143.5, 75.2], [-143.3, 72], [-143.2, 70.9], [-134.7, 87], [-135.8, 86.8]] as const) pucukMerah(t, a, x, y, l.z(x, y), 1.95 + a() * 0.35, 0.36 + a() * 0.09)

  // ------------------------------------------------ the white wall and the low walk on round white columns east of the stage
  t.di(0, 0, 0, 0)
  const zw = 7.35
  t.kulit.kotak(-132.95, 69.8, zw - 0.6, -132.6, 86.1, 8.35, putih, "k"); t.kulit.kotak(-132.6, 85.8, zw - 0.6, -131.85, 86.1, 8.35, putih, "k"); t.kulit.kotak(-132.15, 86.1, zw - 0.6, -131.85, 89.7, 8.3, putih, "k")
  for (let i = 0; i < 4; i++) t.kulit.kotak(-134.25, 85.4 + i * 0.36, zw - 0.4, -132.95, 85.76 + i * 0.36 + (i === 3 ? 0.5 : 0), zw + 0.14 * (i + 1), dakBeton, "k")
  t.kulit.kotak(-134.25, 69.7, zw - 0.4, -132.95, 85.4, zw + 0.02, kerikilTua, "k"); const baja = cat(0x4b4e50, 0.35, B.polos, 0.8, 0.3), kolom = cat(0xe4e3dd, 0.4, B.polos)
  for (let y = 71.2; y < 85.4; y += 3.4) {
    t.kulit.silinder(-133.2, y, zw - 0.2, 9.86, 0.16, 0.16, 16, kolom, false); for (const z of [9.36, 9.5]) t.rinci.silinder(-133.2, y, z, z + 0.05, 0.19, 0.19, 16, cat(0xa9573f, 0.3, B.polos), false); t.kulit.kotak(-133.42, y - 0.22, 9.78, -132.98, y + 0.22, 9.88, kolom, "")
    t.kulit.balok([-134.35, y, 9.86], [-131.95, y, 10.2], 0.08, 0.14, baja, true)
  }
  const Z = (x: number) => 10.02 + ((x + 134.5) / 2.7) * 0.4, atap = { b: B.spandek, w: 0xa8a48f, k: 0.6, r: 0.9 }
  t.kulit.bidang([[-134.5, 69.7, Z(-134.5)], [-131.8, 69.7, Z(-131.8)], [-131.8, 85.6, Z(-131.8)], [-134.5, 85.6, Z(-134.5)]], atap); t.kulit.bidang([[-134.5, 69.7, Z(-134.5) - 0.02], [-134.5, 85.6, Z(-134.5) - 0.02], [-131.8, 85.6, Z(-131.8) - 0.02], [-131.8, 69.7, Z(-131.8) - 0.02]], cat(0x56534a, 0.5, B.spandek))
  for (const x of [-134.3, -133.2, -132]) t.kulit.balok([x, 69.7, Z(x) - 0.12], [x, 85.6, Z(x) - 0.12], 0.06, 0.09, baja, true)

  // ------------------------------------------------ the court at the west end of Labtek V: clipped hedges, a cluster of pale rocks
  pagarHidup(l, [[-128.7, 89.3], [-128.7, 81.9], [-121.4, 81.9]], 0.55, 0.75, a); pagarHidup(l, [[-126.6, 89], [-127.4, 87], [-127.6, 85], [-127.1, 83.4], [-126, 82.7]], 0.5, 0.6, a, [0x55702f, 0x64803a, 0x47622a]); pagarHidup(l, [[-121.4, 81.6], [-121.4, 70.5]], 0.5, 0.8, a)
  for (const [x, y, s] of [[-118.8, 85.6, 0.62], [-118.1, 85, 0.5], [-118.5, 86.5, 0.55], [-119.4, 85.1, 0.38], [-117.8, 86.1, 0.34]] as const) batu(l, x, y, s, a, 0xb9b4a6)
}

/** Batu alam: bola berbenjol. */
export function batu(l: Lahan, x: number, y: number, s: number, a: () => number, w = 0x7d776c) {
  const q = l.di(x, y, a() * 6), m = 6, n = 9, b: Array<Array<V3>> = [], f = Array.from({ length: 5 }, () => a() * 6.28)
  for (let i = 0; i <= m; i++) { const v = (i / m) * Math.PI * 0.62, r: Array<V3> = []; for (let k = 0; k <= n; k++) { const g = (k / n) * Math.PI * 2, d = s * (1 + 0.16 * Math.sin(g * 2 + f[0]!) + 0.12 * Math.sin(g * 3 + f[1]! + v * 2) + 0.08 * Math.sin(v * 5 + f[2]!)), z = Math.cos(v); r.push([Math.cos(g) * Math.sin(v) * d * 1.15, Math.sin(g) * Math.sin(v) * d * 0.9, (z - 0.15) * d * 0.85]) } b.push(r) }
  q.kulit.kisi(b.reverse(), { b: B.batukali, w, k: 0.4 })
}

/** Blok kerb jingga-putih selang-seling dari p ke q. */
export function blokJingga(l: Lahan, p: Xy, q: Xy) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), g = Math.atan2(q[1] - p[1], q[0] - p[0]), n = Math.max(1, Math.round(L / 0.95))
  for (let i = 0; i < n; i++) { const f = (i + 0.5) / n, x = p[0] + (q[0] - p[0]) * f, y = p[1] + (q[1] - p[1]) * f; l.di(x, y, g, l.z(x, y)).kulit.kotak(-0.44, -0.17, -0.1, 0.44, 0.17, 0.2, { b: B.beton, w: i % 2 ? 0xd9d6cc : 0xd98a2b, k: 0.45 }) }
}

/** Parkiran di antara Labtek V dan laboratorium teknik elektro: petak mengipas di bawah pagar tanaman, kotak kuning di pintu selasar. */
export function parkirLima(l: Lahan) {
  const a = seeded(7312), tepi: ReadonlyArray<Xy> = [[-112.4, 45.7], [-108.5, 45.9], [-105, 46.4], [-102.5, 47.2], [-99.5, 47.7], [-96, 47.7], [-92.6, 47.2], [-90.8, 46.1], [-88, 45.4]]
  const batas = (x: number) => { for (let i = 1; i < tepi.length; i++) if (x <= tepi[i]![0]) { const [p, q] = tepi[i - 1]!, [u, v] = tepi[i]!; return q + ((v - q) * (x - p)) / (u - p) } return 45.4 }
  for (let i = 0; i < 10; i++) { const x = -111.2 + i * 2.5; l.garis([[x, batas(x) - 0.25], [x, batas(x) - 4.4]], 0.1, catPutih) }
  for (let i = 0; i < 5; i++) l.garis([[-111.8 + i * 2.33, 27.2], [-111.8 + i * 2.33, 31.5]], 0.1, catPutih)
  for (let i = 0; i < 4; i++) l.garis([[-96.2 + i * 2.33, 26.4], [-96.2 + i * 2.33, 30.9]], 0.1, catPutih)
  l.garis([[-114.9, 34.6], [-112.35, 34.6], [-112.35, 38.4], [-114.9, 38.4], [-114.9, 34.6]], 0.14, catKuning); l.garis([[-114.9, 34.6], [-112.35, 38.4]], 0.12, catKuning); l.garis([[-112.35, 34.6], [-114.9, 38.4]], 0.12, catKuning)
  pagarHidup(l, [[-112.2, 46.6], [-106.5, 47.2], [-103.5, 48.2], [-100.9, 48.7]], 0.75, 0.9, a); pagarHidup(l, [[-97.9, 48.8], [-92.5, 48.4], [-91.2, 47.3], [-88.3, 46.7], [-87.3, 45], [-87.3, 42.6]], 0.75, 0.9, a)
  // the longer lot east of the covered walk: hedge along the lawn, a hatched bay at its far end
  pagarHidup(l, [[-79.3, 46.9], [-58, 47.4], [-36, 47.9]], 0.75, 0.95, a); pagarHidup(l, [[-79.4, 46.4], [-79.4, 43.4]], 0.6, 0.8, a)
  for (let i = 0; i < 9; i++) l.garis([[-40.7 + i * 0.5, 44.2], [-40.5 + i * 0.5, 46.2]], 0.16, catPutih)
  // orange and white kerb blocks by the drive
  blokJingga(l, [-100.8, 20.4], [-100.8, 28])
  void betonAbu
}
