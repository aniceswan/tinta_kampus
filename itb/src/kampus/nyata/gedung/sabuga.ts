/**
 * Sasana Budaya Ganesha (Sabuga): balai berbentuk dua kipas yang mengapit sebuah tulang tengah. Dari lapangan Saraga yang
 * terlihat muka panjangnya: menara berkubah tong di tengah, dua sayap putih berpita-pita, dan segitiga dinding atap yang
 * naik di belakangnya. Denahnya dari ortofoto 2016 dan citra satelit terbaru, tingginya dari dua foto udara yang kameranya
 * dipecahkan (tinggi mutlak dari DATUM). Setangkup terhadap y = 550,25.
 */
import type { Building } from "../../campus.ts"
import { insetRing, seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import type { V3 } from "../jaring.ts"
import { B, type Cat, type Lubang, type Tukang } from "./tukang.ts"
import { aluminium, kacaGelap, kotakRing, kusenHitam } from "./unsur.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const putih = cat(0xe5e4de, 0.45), putihTeduh = cat(0xd3d4d0, 0.5), beton = cat(0x9b968a, 0.75, B.beton), gelap = cat(0x23272a, 0.1, B.polos), lisKarat = cat(0x7a5a4a, 0.4, B.polos)
const atapKipas = 0xbcb2a5, teras = cat(0x8b8575, 0.8, B.dak), dakZaitun = cat(0x6a6a56, 0.75, B.dak), birai = cat(0xc9c5b8, 0.7, B.beton)

/** Sumbu setangkup, pusat kedua kipas dan jari-jari tepi atapnya. */
const S = 550.25, CX = -208, CU = 3.75, R = 49.3
/** Muka timur sayap, dinding segitiga di belakangnya, dan lantai teras melingkar. */
const X_MUKA = -201.3, X_KIPAS = -214.5, Z_TERAS = -4.2, Z_PARIT = -9.6

/** Tepi luar teras: sudut (derajat) dan jari-jari dari pusat kipas. */
const LUAR = [[90, 70], [94.9, 70.3], [109.5, 71.8], [118.5, 73.4], [127.9, 73.8], [137.8, 72.9], [148.3, 71.7], [161, 70.8], [173.7, 69.7], [180, 69.4]] as const
function jariLuar(g: number): number {
  const d = (g * 180) / Math.PI
  for (let i = 0; i + 1 < LUAR.length; i++) {
    const [a, p] = LUAR[i]!, [b, q] = LUAR[i + 1]!
    if (d <= b) { const f = Math.max(0, (d - a) / (b - a)), s = f * f * (3 - 2 * f); return p + (q - p) * s }
  }
  return LUAR[LUAR.length - 1]![1]
}
/** Tinggi atap kipas: kerucut yang jatuh lebih curam ke barat daripada di sepanjang dinding segitiganya. */
const tinggiAtap = (r: number, g: number) => 13.31 - r * (0.2019 + 0.0681 * Math.sin(g - Math.PI / 2) ** 2)

/** Seluruh kompleks Saraga terputar 0,9° searah jarum jam terhadap utara peta (diukur pada tepi-tepi lurus di ortofoto). */
const PUTAR = (-0.9 * Math.PI) / 180, CP = Math.cos(PUTAR), SP = Math.sin(PUTAR)
const putar = ([x, y]: Xy): Xy => [CX + (x - CX) * CP - (y - S) * SP, S + (x - CX) * SP + (y - S) * CP]
const di = (t: Tukang, x: number, y: number, arah: number, z: number) => { const [u, v] = putar([x, y]); t.di(u, v, arah + PUTAR, z) }
const sisi = (t: Tukang, p: Xy, q: Xy, z: number): number => t.sisi(putar(p), putar(q), z)

export function sabuga(t: Tukang, b: Building) {
  const a = seeded(b.id), Z = -t.alas
  for (const s of [-1, 1] as const) { sayap(t, Z, s, a); kipas(t, Z, s, a); terasMelingkar(t, Z, s, a) }
  menara(t, Z)
  tulang(t, Z)
  ujungUtara(t, Z)
  ujungSelatan(t, Z)
  jembatan(t, Z)
}

const searahnya = (p: ReadonlyArray<Xy>): Array<Xy> => { let l = 0; for (let i = 0; i < p.length; i++) { const q = p[i]!, r = p[(i + 1) % p.length]!; l += q[0] * r[1] - r[0] * q[1] } return l > 0 ? [...p] : [...p].reverse() }

// ---------------------------------------------------------------- the two long wings
/** Sayap panjang di utara (s = 1) atau selatan menara: birai putih tebal, deret jendela kecil, sabuk bersirip, celah-celah tegak. */
function sayap(t: Tukang, Z: number, s: number, a: () => number) {
  const j = t.kulit, v0 = 17, v1 = 66, ya = s > 0 ? S + v0 : S - v1, yb = s > 0 ? S + v1 : S - v0, letak = (v: number) => S + s * v
  di(t, X_MUKA, 0, Math.PI / 2, Z)
  // the parapet leans out over the windows, its underside slopes back to the wall
  j.kotak(ya, -1.1, -1.0, yb, 0.4, 1.5, putih, "k")
  const miring = (v: number, z: number, z2: number, c: Cat) => j.bidang([[ya, 0, z2], [yb, 0, z2], [yb, v, z], [ya, v, z]], c)
  miring(-1.1, -1.0, -1.5, putihTeduh)
  const kecil: Array<Lubang> = [], celah: Array<Lubang> = [], bawah: Array<Lubang> = []
  for (const v of [...Array.from({ length: 16 }, (_, i) => 17.75 + i * 2.1), 59.7, 61.8, 63.9]) {
    const y = letak(v)
    kecil.push({ a: y - 0.52, b: y + 0.52, z0: -3.3, z1: -2.2, d: 0.3, kaca: kacaGelap, kusen: { cat: kusenHitam, l: 0.05 } })
    // the tall slots come in fives with a blind bay between the groups
    const k = Math.round((v - 17.75) / 2.1)
    if (v < 58 && k % 6 === 5) continue
    celah.push({ a: y - 0.4, b: y + 0.4, z0: -7.7, z1: -5.55, d: 0.5, kaca: { ...kacaGelap, nyala: 0.2 }, tepi: putihTeduh })
    if (v < 51) bawah.push({ a: y - 0.33, b: y + 0.33, z0: -9.05, z1: -8.35, d: 0.35, kaca: kacaGelap })
  }
  t.dinding(ya, yb, -3.7, -1.5, putih, kecil)
  j.kotak(ya, -0.95, -5.0, yb, 0, -3.7, putih, "nk"); miring(-0.95, -5.0, -5.4, putihTeduh)
  for (let y = ya + 0.35; y < yb; y += 0.7) t.rinci.kotak(y - 0.05, -1.02, -4.95, y + 0.05, -0.95, -3.75, putih, "nk")
  t.dinding(ya, yb, Z_PARIT, -5.4, putih, [...celah, ...bawah])
  // a plain bay near each end runs through all bands, with two narrow slots cut into it like a letter
  const p0 = Math.min(letak(50.4), letak(58.6)), p1 = Math.max(letak(50.4), letak(58.6))
  j.kotak(p0, -1.13, -5.9, p1, 0, 1.52, putih, "n")
  for (const v of [52.6, 56.6]) { const y = letak(v); j.bidang([[y - 0.16, -1.14, -3.9], [y + 0.16, -1.14, -3.9], [y + 0.16, -1.14, -1.6], [y - 0.16, -1.14, -1.6]], gelap); j.bidang([[y - 0.75, -1.14, -1.85], [y + 0.16, -1.14, -1.85], [y + 0.16, -1.14, -1.6], [y - 0.75, -1.14, -1.6]], gelap) }
  // the flat roof behind the broad parapet, with its two pale blue tanks
  di(t, 0, 0, 0, Z)
  j.poligon(kotakRing(X_KIPAS, ya, X_MUKA + 0.4, yb), 0.35, dakZaitun)
  for (const [y, u, luar] of [[ya, 0.3, s < 0], [yb, -0.3, s > 0]] as const) if (luar) { j.kotak(X_KIPAS, Math.min(y, y + u), 0.35, X_MUKA + 0.4, Math.max(y, y + u), 1.5, putih, "k"); di(t, X_KIPAS, y, s > 0 ? Math.PI : 0, Z); const L = X_MUKA + 0.4 - X_KIPAS; if (s > 0) t.dinding(-L - 0.75, 0, Z_PARIT, 1.5, putih); else t.dinding(0, L + 0.75, Z_PARIT, 1.5, putih); di(t, 0, 0, 0, Z) }
  j.kotak(X_MUKA - 0.42, ya, 0.35, X_MUKA + 0.42, yb, 0.42, putih, "k")
  const tx = s > 0 ? -206.3 : -208.2, ty = s > 0 ? 598 : 497.6, biru = cat(0x8fb4c8, 0.3, B.polos, 0.7)
  for (const d of [-1.05, 1.05]) { j.kotak(tx - 1.2, ty + d - 0.95, 0.75, tx + 1.2, ty + d + 0.95, 2.6, biru, ""); for (const e of [-0.9, 0.9]) t.rinci.kotak(tx + e - 0.08, ty + d - 0.9, 0.35, tx + e + 0.08, ty + d + 0.9, 0.75, aluminium, "ak") }
  t.rinci.balok([tx + 1.4, ty, 0.5], [tx + 1.4, ty - s * 24, 0.5], 0.09, 0.09, aluminium)
  for (let i = 0; i < 5; i++) { const x = -212.5 + a() * 8, y = letak(22 + a() * 40); t.rinci.kotak(x - 0.4, y - 0.3, 0.35, x + 0.4, y + 0.3, 0.6 + a() * 0.5, cat(0xb9b8b0, 0.6, B.beton), "k") }
}

// ---------------------------------------------------------------- the fan roofs and the triangular wall
function kipas(t: Tukang, Z: number, s: number, a: () => number) {
  const j = t.kulit, naveV = s > 0 ? 561.5 - S : S - 540.2, P = (r: number, g: number, z: number): V3 => [CX + r * Math.cos(g), S + s * (CU + r * Math.sin(g)), z]
  const g0 = (r: number) => Math.acos(Math.max(-1, (X_KIPAS - CX) / r)), g1 = (r: number) => Math.PI - Math.asin(Math.min(1, (naveV - CU) / r))
  di(t, 0, 0, 0, Z)
  // twenty rings of sheet metal, each lapping over the next one down
  const r0 = 10.1, n = 20, d = (R - r0) / n
  for (let k = 0; k < n; k++) {
    const p = r0 + k * d, q = p + d, m = Math.max(3, Math.ceil((g1(q) - g0(q)) * q / 2.3)), warna = Array.from({ length: m + 1 }, () => 0.95 + a() * 0.09)
    const baris = [[p, 0], [q + 0.06, 0.05]] as const, w = (i: number) => { const f = warna[i]!, c = (v: number) => Math.min(255, Math.round(v * f)); return (c(atapKipas >> 16) << 16) | (c((atapKipas >> 8) & 255) << 8) | c(atapKipas & 255) }
    j.kisi(baris.map(([r, h]) => Array.from({ length: m + 1 }, (_, i): V3 => { const g = g0(r) + ((g1(r) - g0(r)) * i) / m; return P(r, g, tinggiAtap(r, g) + h) })), (_, i) => ({ b: B.spandek, w: w(i), k: 0.4, r: 1.05 }), s > 0)
    // the shadow line under the lap
    const r = q + 0.06; j.kisi([-0.05, 0.05].map((h) => Array.from({ length: m + 1 }, (_, i): V3 => { const g = g0(r) + ((g1(r) - g0(r)) * i) / m; return P(r, g, tinggiAtap(r, g) + h) })), cat(0x7d766c, 0.5, B.polos), s < 0)
  }
  // fascia, soffit, and the wall that stands back under the rim with its row of dark openings
  const m = 34, sudut = Array.from({ length: m + 1 }, (_, i) => g0(R) + ((g1(R) - g0(R)) * i) / m), rim = (r: number, h: number) => sudut.map((g): V3 => P(r, g, tinggiAtap(R, g) + h))
  j.kisi([rim(R + 0.1, -0.55), rim(R + 0.1, 0.02)], cat(0xa9a297, 0.5, B.polos), s < 0); j.kisi([rim(R + 0.1, -0.55), rim(R - 1.1, -0.45)], putihTeduh, s < 0)
  for (let i = 0; i < m; i++) {
    const p = P(R - 1.1, sudut[i]!, 0), q = P(R - 1.1, sudut[i + 1]!, 0), z = (tinggiAtap(R, sudut[i]!) + tinggiAtap(R, sudut[i + 1]!)) / 2 - 0.4, L = s > 0 ? sisi(t, [p[0], p[1]], [q[0], q[1]], Z) : sisi(t, [q[0], q[1]], [p[0], p[1]], Z)
    t.dinding(0, L, Z_TERAS, z, putihTeduh, [{ a: 0.28, b: L - 0.28, z0: Z_TERAS + 0.75, z1: Math.max(Z_TERAS + 1.6, z - 0.75), d: 0.25, kaca: kacaGelap, kusen: { cat: kusenHitam, l: 0.05, kolom: 3 } }])
  }
  // the triangular wall: horizontal bands of sheet metal, brown above and yellowish below, a rust-red coping along its slope
  const vA = 62.25, vB = 10.25, zA = 1.5, zB = 12, ujung = (z: number) => (z <= zA ? vA : vA - ((z - zA) / (zB - zA)) * (vA - vB)), y = (v: number) => S + s * v
  di(t, X_KIPAS, 0, Math.PI / 2, Z)
  for (let z = 0.35; z < zB - 0.05; z += 0.96) {
    const e = Math.min(zB, z + 0.96), f = Math.min(1, Math.max(0, (z - 3.5) / 4.5)), c = (p: number, q: number) => Math.round(p + (q - p) * f), w = (c(0xa7, 0x8f) << 16) | (c(0xa0, 0x87) << 8) | c(0x86, 0x7e)
    const q: Array<V3> = [[y(vB), 0, z], [y(ujung(z)), 0, z], [y(ujung(e)), 0, e], [y(vB), 0, e]], arah = s > 0 ? q : [...q].reverse()
    j.bidang(arah, { b: B.spandek, w, k: 0.55, r: 1.05 }, true)
    t.rinci.kotak(Math.min(y(vB), y(ujung(e))), -0.05, z - 0.03, Math.max(y(vB), y(ujung(e))), 0, z + 0.03, cat(0x6f695e, 0.4, B.polos), "nbt")
  }
  di(t, 0, 0, 0, Z)
  const muka: Array<V3> = [[X_KIPAS - 0.3, y(vA), zA], [X_KIPAS - 0.3, y(vB), zB], [X_KIPAS - 0.3, y(vB), 0], [X_KIPAS - 0.3, y(vA), Z_TERAS]]
  j.bidang(s > 0 ? muka : [...muka].reverse(), cat(0xb5ae9f, 0.6)); j.kotak(X_KIPAS - 0.3, Math.min(y(vA), y(vA) - s * 0.3), Z_TERAS, X_KIPAS, Math.max(y(vA), y(vA) - s * 0.3), zA, cat(0xb5ae9f, 0.6), "k")
  j.balok([X_KIPAS - 0.1, y(vA + 0.4), zA + 0.06], [X_KIPAS - 0.1, y(vB), zB + 0.13], 0.72, 0.2, lisKarat)
}

// ---------------------------------------------------------------- the terrace round the fans
/** Sumur-sumur cahaya di teras (sudut-sudutnya di sisi utara), bilah penyalur air dari tepi atap ke tiap sumur. */
const SUMUR: ReadonlyArray<ReadonlyArray<Xy>> = [[[-239.7, 58.05], [-234.8, 61.85], [-231.5, 54.55], [-236.8, 52.25]], [[-257.2, 45.25], [-247.5, 54.55], [-242.5, 48.25], [-250.7, 39.95]], [[-261.9, 38.05], [-255.7, 34.45], [-257.7, 29.55], [-264.5, 32.45]]]
const CURAT: ReadonlyArray<readonly [Xy, Xy]> = [[[-229.3, 50.05], [-231.2, 55.2]], [[-243.7, 40.85], [-247.2, 43.9]], [[-253.5, 26.75], [-257.3, 28.9]]]

function terasMelingkar(t: Tukang, Z: number, s: number, a: () => number) {
  const j = t.kulit, naveV = s > 0 ? 561.5 - S : S - 540.2, P = (r: number, g: number): Xy => [CX + r * Math.cos(g), S + s * (CU + r * Math.sin(g))], rad = Math.PI / 180, ri = R - 1.2, zT = Z_TERAS
  const gA = (r: number) => Math.acos((X_KIPAS - CX) / r), gB = (r: number) => Math.PI - Math.asin((naveV - CU) / r)
  di(t, 0, 0, 0, Z)
  const batas = [0, 126 * rad, 142 * rad, 9]
  for (let k = 0; k < 3; k++) {
    const la = Math.max(batas[k]!, 0), lb = batas[k + 1]!, luar: Array<Xy> = [], dalam: Array<Xy> = [], n = 14
    for (let i = 0; i <= n; i++) {
      const go0 = k === 0 ? gA(70.2) : la, go1 = k === 2 ? gB(69.6) : lb, g = go0 + ((go1 - go0) * i) / n; luar.push(P(jariLuar(g), g))
      const gi0 = k === 0 ? gA(ri) : la, gi1 = k === 2 ? gB(ri) : lb, h = gi1 + ((gi0 - gi1) * i) / n; dalam.push(P(ri, h))
    }
    const ring = searahnya([...luar, ...dalam]), lubang = searahnya(SUMUR[k]!.map(([x, v]): Xy => [x, S + s * v]))
    j.poligon(ring, zT, teras, false, lubang)
    // the wells: pale kerb, stained walls, a floor of earth and grass one storey down
    t.tembok(lubang, zT - 4.3, zT, cat(0xb9b3a4, 0.8), true); j.poligon(lubang, zT - 4.3, cat(0x6d6a45, 0.6, B.tanah)); t.pelat(insetRing(lubang, -0.32), zT, zT + 0.38, birai, birai, null, lubang)
    for (let i = 0; i < 26; i++) { const [p, q, r, u] = lubang as [Xy, Xy, Xy, Xy], f = 0.08 + a() * 0.84, h = 0.08 + a() * 0.84, x = (p[0] * (1 - f) + q[0] * f) * (1 - h) + (u[0] * (1 - f) + r[0] * f) * h, y = (p[1] * (1 - f) + q[1] * f) * (1 - h) + (u[1] * (1 - f) + r[1] * f) * h; t.juntai(a, x, y, zT - 4.2, 0.45 + a() * 0.4, 0.5 + a() * 0.5, 0.15, 9, [0x4c5a26, 0x5d6a30, 0x72713e], 0) }
    if (k === 1) {
      // a stair in a white horseshoe climbs out of the middle well
      const [p, q, r, u] = SUMUR[1]!.map(([x, v]): Xy => [x, S + s * v]) as [Xy, Xy, Xy, Xy], cx = (p[0] * 0.27 + q[0] * 0.73 + u[0] * 0.27 + r[0] * 0.73) / 2, cy = (p[1] * 0.27 + q[1] * 0.73 + u[1] * 0.27 + r[1] * 0.73) / 2, arah = Math.atan2(q[1] - r[1], q[0] - r[0])
      di(t, cx, cy, arah, Z)
      for (const e of [-1, 1]) j.kotak(-2.9, e * 1.55 - 0.13, zT - 4.3, 2.0, e * 1.55 + 0.13, zT + 0.75, putih, "k")
      const g = Array.from({ length: 11 }, (_, i) => -Math.PI / 2 + (i / 10) * Math.PI); j.busur(2.0, 0, 1.68, zT - 4.3, zT + 0.75, 12, putih, g[0]!, g[10]!); j.busur(2.0, 0, 1.42, zT - 4.3, zT + 0.75, 12, putih, g[0]!, g[10]!, true); j.cincin(2.0, 0, zT + 0.75, 1.42, 1.68, 12, putih, g[0]!, g[10]!)
      t.dalam(-2.9, 0, -Math.PI / 2, 0, () => { t.tangga(-1.42, 1.42, 0, zT - 4.2, zT, birai, 0.19) })
      di(t, 0, 0, 0, Z)
    }
    // rain spout: a white trough beam from the roof's rim to the well
    const [p, q] = CURAT[k]!; j.balok([p[0], S + s * p[1], -1.35], [q[0], S + s * q[1], zT + 0.72], 1.0, 0.45, putih)
  }
  // low concrete frames in rows along the outer edge, as the satellite image shows them
  for (let i = 0; i < 17; i++) {
    const g = (99 + i * 4.55) * rad, r = jariLuar(g) - 4.4 - (i % 3) * 0.7, [x, y] = P(r, g)
    if (SUMUR.some((w) => w.some(([X, v]) => Math.hypot(X - x, S + s * v - y) < 3.2))) continue
    di(t, x, y, Math.atan2(s * Math.sin(g), Math.cos(g)), Z); for (const [u0, v0, u1, v1] of [[-1.2, -0.85, 1.2, -0.7], [-1.2, 0.7, 1.2, 0.85], [-1.2, -0.7, -1.05, 0.7]] as const) t.rinci.kotak(u0, v0, zT, u1, v1, zT + 0.42, birai, "k")
  }
  // outer wall with its planter; raking concrete fins stand between the terrace and the drive
  const n = 66, ga = gA(70.2) + 0.012, gb = gB(69.6)
  for (let i = 0; i < n; i++) {
    const g = ga + ((gb - ga) * i) / n, h = ga + ((gb - ga) * (i + 1)) / n, p = P(jariLuar(g), g), q = P(jariLuar(h), h), L = s > 0 ? sisi(t, p, q, Z) : sisi(t, q, p, Z)
    t.dinding(0, L, -13.6, zT + 0.8, beton, [{ a: 0.24, b: L - 0.24, z0: -8.9, z1: -6.6, d: 0.3, kaca: kacaGelap, kusen: { cat: kusenHitam, l: 0.05, kolom: 2, baris: [0.7] } }])
    j.kotak(0, 0, zT + 0.62, L, 0.2, zT + 0.8, birai, "sbtk"); j.kotak(0, 1.0, zT, L, 1.15, zT + 0.7, birai, "kbt"); j.bidang([[0, 0.2, zT + 0.6], [L, 0.2, zT + 0.6], [L, 1.0, zT + 0.6], [0, 1.0, zT + 0.6]], cat(0x5b4d3a, 0.6, B.tanah))
    if (a() < 0.55) t.juntai(a, L * a(), 0.55, zT + 0.75, 0.42 + 0.3 * a(), 0.4 + 0.4 * a(), 0.5, 8, [0x4f6328, 0x657a35, 0x3f5522], 0)
    for (const y of [-0.11, 0.11]) { const u: Array<V3> = [[y, 0, -5.0], [y, -3, -6.3], [y, -3, -13.6], [y, 0, -13.6]]; j.bidang(y < 0 ? u : [...u].reverse(), beton) }
    j.bidang([[-0.11, -3, -6.3], [0.11, -3, -6.3], [0.11, 0, -5.0], [-0.11, 0, -5.0]], birai); j.bidang([[-0.11, -3, -13.6], [0.11, -3, -13.6], [0.11, -3, -6.3], [-0.11, -3, -6.3]], birai)
  }
  di(t, 0, 0, 0, Z)
}

// ---------------------------------------------------------------- the tower in the middle of the front
/** Menara pintu masuk: muka cembung putih di bawah kubah tong, pilar-pilar bercelah di kiri kanannya. */
function menara(t: Tukang, Z: number) {
  const j = t.kulit, H = 10.3, zs = 7.6, puncak = 14.4, naik = puncak - zs, rb = (H * H + naik * naik) / (2 * naik), zc = puncak - rb, g0 = Math.asin((zs - zc) / rb), n = 28, X0 = X_KIPAS, X1 = -198.4
  di(t, 0, 0, 0, Z)
  const busur = (r: number, x: number) => Array.from({ length: n + 1 }, (_, i): V3 => { const g = g0 + ((Math.PI - 2 * g0) * i) / n; return [x, S + Math.cos(g) * r, zc + Math.sin(g) * r] })
  j.kisi([busur(rb, X0), busur(rb, X1)], cat(0xe0ddd0, 0.5, B.dak))
  // the broad arch band, its inner face, and the tympanum set back behind it
  const luar = busur(rb, X1), rd = rb - 1.75, dalam = busur(rd, X1), jauh = busur(rd, X1 - 0.9)
  for (let i = 0; i < n; i++) j.bidang([dalam[i]!, luar[i]!, luar[i + 1]!, dalam[i + 1]!], putih)
  j.kisi([jauh, dalam], putihTeduh, true)
  for (let i = 0; i < n; i++) j.bidang([[X1 - 0.9, S, zs - 0.6], jauh[i]!, jauh[i + 1]!], cat(0xd5d8d8, 0.4))
  // flanks and back
  for (const e of [-1, 1]) { di(t, e > 0 ? X1 : X0, S + e * H, e > 0 ? Math.PI : 0, Z); t.dinding(0, X1 - X0, Z_PARIT, zs + 0.02, putih) }
  // the bowed front, nine flat strips; windows in the middle one and at either end
  const rk = 19.3, pusat = -215.8, m = 9, ga = Math.asin(9.5 / rk), titik = Array.from({ length: m + 1 }, (_, i): Xy => { const g = -ga + (2 * ga * i) / m; return [pusat + Math.cos(g) * rk, S + Math.sin(g) * rk] })
  const kisiJendela = { cat: aluminium, l: 0.08, b: 0.05, kolom: 3, baris: [0.25, 0.5, 0.75] }
  for (let i = 0; i < m; i++) {
    const L = sisi(t, titik[i]!, titik[i + 1]!, Z), ada = i === 0 || i === 4 || i === m - 1, c = L / 2
    t.dinding(0, L, -1.4, zs - 0.15, putih, ada ? [3.2, -0.2].map((z): Lubang => ({ a: c - 0.92, b: c + 0.92, z0: z, z1: z + 1.95, d: 0.22, kaca: { ...kacaGelap, w: 0x7a868a }, kusen: kisiJendela })) : [])
    j.kotak(0, -0.14, zs - 0.15, L, 2.2, zs + 0.05, putih, "k")
    // under the bow: glass between white posts, set back; below it the pale wall of the entrance floor
    j.bidang([[0, 0.9, -1.4], [L, 0.9, -1.4], [L, 0, -1.4], [0, 0, -1.4]], putihTeduh)
    t.lembarKaca(0, L, -3.4, -1.4, { ...kacaGelap, w: 0x3c464c }, 0.9, -5.5); t.kusen(0, L, -3.4, -1.4, { cat: kusenHitam, l: 0.06, b: 0.05, kolom: 2 }, 0.88)
    if (i % 2 === 0) j.kotak(-0.28, 0.2, -5.6, 0.28, 0.95, -1.4, putih, "k")
    j.kotak(0, 0.35, -3.62, L, 0.95, -3.4, putih, "")
    const tengah = i >= 3 && i <= 5
    t.dinding(0, L, -5.6, -3.62, cat(0xbfc8cb, 0.4), tengah ? [{ a: 0.12, b: L - 0.12, z0: -5.5, z1: -3.75, d: 0.12, kaca: { w: 0x4c585e, tirai: 0.1, nyala: 0.7 }, kusen: { cat: aluminium, l: 0.07, kolom: 2 }, lt: -5.5 }] : [{ a: L / 2 - 0.35, b: L / 2 + 0.35, z0: -5.1, z1: -4.0, d: 0.15, kaca: kacaGelap, kusen: { cat: kusenHitam } }], 0.95)
  }
  di(t, 0, 0, 0, Z)
  j.poligon([[X1 - 0.02, S - H], ...titik, [X1 - 0.02, S + H]], -5.55, cat(0x9f988a, 0.6, B.keramik)); for (const e of [-1, 1]) { const y = S + e * 9.9; j.kotak(-199.3, y - 0.42, Z_PARIT, X1 + 0.02, y + 0.42, zs + 0.02, putih, "k") }
  j.kotak(X1 - 3.6, S - H + 0.02, Z_PARIT, X1 - 0.6, S + H - 0.02, -5.6, putihTeduh, "k")
  // a pier with a tall slot on either side, then a lower block; the pier's roof is rusty sheet metal behind its parapet
  for (const e of [-1, 1]) {
    const y = (v: number) => S + e * v, kot = (v0: number, v1: number, x1: number, z: number, atap: Cat) => {
      const c0 = Math.min(y(v0), y(v1)), c1 = Math.max(y(v0), y(v1)), ring = kotakRing(X0, c0, x1, c1), isi = insetRing(ring, 0.28)
      t.tembok(ring, Z_PARIT, z, putih); j.poligon(isi, z - 0.7, atap); t.tembok(isi, z - 0.7, z, putihTeduh, true); j.poligon(ring, z, putih, false, isi)
    }
    kot(10.3, 14.7, -200.3, 8.1, cat(0x8a5f4a, 0.7, B.seng)); kot(14.7, 17.05, -200.7, 5.9, cat(0xd9d6cb, 0.6, B.dak))
    for (const [z0, z1] of [[-4.1, -0.6], [2.2, 6.5]] as const) { j.kotak(-200.32, y(12.3) - 0.24, z0, -200.285, y(12.3) + 0.24, z1, gelap, "bk"); t.rinci.kotak(-200.29, y(12.3) - 0.36, z0 - 0.12, -200.2, y(12.3) + 0.36, z0, putih, "") }
  }
}

// ---------------------------------------------------------------- the spine west of the tower
function tulang(t: Tukang, Z: number) {
  const j = t.kulit, x0 = -275.5, x1 = X_KIPAS, y0 = 540.2, y1 = 561.5, z = 11.4, zr = 10.2, lapuk = cat(0xdfddd4, 0.6)
  // slim slots near the western end of both long walls
  const celah = (x: (c: number) => number): Array<Lubang> => [-269.2, -268, -261.2, -260.4, -259.6, -258.8, -258, -257.2].map((c): Lubang => ({ a: x(c) - 0.17, b: x(c) + 0.17, z0: 2, z1: 5, d: 0.3, kaca: kacaGelap, tepi: putihTeduh }))
  di(t, x0, y0, 0, Z); t.dinding(0, x1 - x0, -13, z, lapuk, celah((c) => c - x0))
  di(t, x1, y1, Math.PI, Z); t.dinding(0, x1 - x0, -13, z, lapuk, celah((c) => x1 - c))
  // the west face is a shallow bow with a glazed entrance hall under the canopy
  const m = 8, titik = Array.from({ length: m + 1 }, (_, i): Xy => { const f = (i / m) * 2 - 1; return [x0 - 1.5 * (1 - f * f), y1 + ((y0 - y1) * i) / m] })
  for (let i = 0; i < m; i++) { const L = sisi(t, titik[i]!, titik[i + 1]!, Z); t.dinding(0, L, -13, z, lapuk, i > 0 && i < m - 1 ? [{ a: 0.1, b: L - 0.1, z0: -11.6, z1: -8.1, d: 0.25, kaca: { ...kacaGelap, nyala: 0.7 }, kusen: { cat: kusenHitam, kolom: 2, baris: [0.72] } }] : []); j.kotak(0, -0.12, z - 0.35, L, 0.3, z, putih, "k") }
  di(t, 0, 0, 0, Z)
  // parapet, the roof behind it, the open slot with its beams at the western end, the ribbed skylight
  const ring: Array<Xy> = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], isi = insetRing(ring, 0.45)
  j.poligon(ring, z, putih, false, isi); t.tembok(isi, 6.5, z, putihTeduh, true); j.poligon([...titik].reverse().concat([]), z, putih)
  const [a0, a1, ya, yb] = [x0 + 0.45, x1 - 0.45, y0 + 0.45, y1 - 0.45], xs = -269.2
  j.poligon(kotakRing(xs, ya, a1, yb), zr, cat(0xd8d3c2, 0.55, B.dak)); j.bidang([[xs, yb, 6.6], [xs, ya, 6.6], [xs, ya, zr], [xs, yb, zr]], lapuk); j.poligon(kotakRing(a0, ya, xs, yb), 6.6, cat(0x3d3c37, 0.7, B.dak))
  for (const y of [544.5, 550.85, 557.2]) j.kotak(a0, y - 0.2, 9.6, xs, y + 0.2, 10.2, lapuk, ""); j.kotak(-272.4, ya, 9.6, -272, yb, 10.2, lapuk, "")
  j.kotak(-246, 548.6, zr, -222, 552.4, zr + 0.75, cat(0xb9b5a5, 0.6), "ka")
  j.bidang([[-246.2, 548.4, zr + 0.75], [-221.8, 548.4, zr + 0.75], [-221.8, 550.5, zr + 1.15], [-246.2, 550.5, zr + 1.15]], cat(0xc6c0a8, 0.5, B.spandek)); j.bidang([[-221.8, 552.6, zr + 0.75], [-246.2, 552.6, zr + 0.75], [-246.2, 550.5, zr + 1.15], [-221.8, 550.5, zr + 1.15]], cat(0xc6c0a8, 0.5, B.spandek))
  for (let x = -246; x <= -222; x += 1.5) for (const [p, q] of [[548.4, 550.5], [552.6, 550.5]] as const) t.rinci.balok([x, p, zr + 0.79], [x, q, zr + 1.19], 0.09, 0.07, cat(0x6b675c, 0.4, B.polos), false)
  for (const x of [-262, -252, -219]) t.rinci.kotak(x - 0.5, 543, zr, x + 0.5, 544, zr + 0.6, cat(0xb4b3ab, 0.6, B.beton), "k")
  // western entrance: a thick slab on columns, three X-shaped rooflights in it
  j.kotak(-297, 543.5, -7.8, -276.6, 558, -6.9, cat(0xa7a08f, 0.8, B.beton), ""); j.poligon(kotakRing(-296.6, 543.9, -277, 557.6), -6.885, teras)
  for (const x of [-293, -287.4, -281.8]) { for (const g of [Math.PI / 4, -Math.PI / 4]) { const c = Math.cos(g) * 1.6, d = Math.sin(g) * 1.6; j.balok([x - c, S + 0.5 - d, -6.84], [x + c, S + 0.5 + d, -6.84], 0.42, 0.12, gelap) } for (const y of [545, 556.5]) j.silinder(x, y, -13.5, -7.8, 0.34, 0.34, 14, putih, false) }
}

// ---------------------------------------------------------------- the two ends of the front
function ujungUtara(t: Tukang, Z: number) {
  const j = t.kulit
  di(t, 0, 0, 0, Z)
  j.kotak(-209.2, 616.25, Z_PARIT, -200.9, 624, -0.2, putihTeduh, "k"); j.poligon(kotakRing(-209, 616.4, -201.1, 623.8), -0.185, cat(0xa8a08c, 0.8, B.dak)); for (const x of [-209.2, -201.1]) j.kotak(x, 616.25, -0.2, x + 0.2, 624, 0.75, putih, "k")
  // plant room with the chillers behind it, inside the curl of a ramp
  j.kotak(-207.2, 623.5, Z_PARIT - 1, -193, 632, 0.6, putih, "k"); j.poligon(kotakRing(-207, 623.7, -193.2, 631.8), 0.615, cat(0xcfccc2, 0.6, B.spandek))
  for (let k = 0; k < 3; k++) { const x = -203.6 + k * 4; j.kotak(x - 1.6, 633, -9.6, x + 1.6, 638.6, -6.4, cat(0xc9ccc9, 0.5, B.polos), "k"); for (let i = 0; i < 6; i++) { const u = x - 0.8 + (i % 2) * 1.6, v = 633.95 + Math.floor(i / 2) * 1.85; j.cakram(u, v, -6.385, 0.62, 14, gelap); t.rinci.cakram(u, v, -6.37, 0.14, 8, aluminium) } }
  lingkarLandai(t, -207, 636, 6.8, 9.6, Math.PI * 0.5, Math.PI * 1.28, -6.2, -8.4)
}
function ujungSelatan(t: Tukang, Z: number) {
  const j = t.kulit, bata = cat(0xa67459, 0.65, B.dak)
  di(t, 0, 0, 0, Z)
  j.kotak(-211.2, 476, Z_PARIT, -202.8, 484.3, -0.2, putihTeduh, "k"); j.poligon(kotakRing(-211, 476.2, -203, 484.2), -0.185, bata); for (const x of [-211.2, -203]) j.kotak(x, 476, -0.2, x + 0.2, 484.3, 0.75, putih, "k")
  // a flat roof inside the U of the southern ramp, with the round tank on it and an arcade below
  j.kotak(-211, 461.5, -3.75, -197, 476, -3.3, putihTeduh, ""); j.poligon(kotakRing(-210.8, 461.7, -197.2, 475.8), -3.285, bata); for (let x = -210.2; x < -197; x += 2.6) for (const y of [462, 475.4]) j.kotak(x - 0.2, y - 0.2, Z_PARIT, x + 0.2, y + 0.2, -3.75, putih, "ak")
  j.kotak(-208.6, 464, Z_PARIT, -199.6, 474, -3.75, cat(0x8f8c82, 0.6), "ak"); j.silinder(-204.5, 468, -3.3, -1.6, 1.5, 1.5, 22, cat(0xd2bd7a, 0.5, B.polos)); j.silinder(-204.5, 468, -1.6, -1.45, 0.5, 0.5, 14, cat(0xe3dcc2, 0.4, B.polos))
  lingkarLandai(t, -203.8, 470, 9.6, 13.4, Math.PI * 0.98, Math.PI * 1.98, -3.4, -6.6)
  // the white wedge of a canopy over the stair down from the courts
  j.bidang([[-194.4, 476.6, -3.2], [-186.6, 472.2, -4.6], [-186.6, 476.6, -4.6], [-194.4, 477.2, -3.2]], putih); j.bidang([[-194.4, 477.2, -3.35], [-186.6, 476.6, -4.75], [-186.6, 472.2, -4.75], [-194.4, 476.6, -3.35]], putihTeduh)
  for (const y of [473, 476.2]) j.kotak(-187, y - 0.12, Z_PARIT, -186.76, y + 0.12, -4.7, putih, "ak")
}
/** Landai melengkung dengan tembok rendah di kedua tepinya, dari sudut g0 ke g1, turun dari z0 ke z1. */
function lingkarLandai(t: Tukang, x: number, y: number, r0: number, r1: number, g0: number, g1: number, z0: number, z1: number) {
  const n = 26, j = t.kulit, bata = cat(0xa8785e, 0.6, B.dak), P = (r: number, i: number, h: number): V3 => { const f = i / n, g = g0 + (g1 - g0) * f; return [x + Math.cos(g) * r, y + Math.sin(g) * r, z0 + (z1 - z0) * f + h] }, larik = (r: number, h: number) => Array.from({ length: n + 1 }, (_, i) => P(r, i, h)), dasar = (r: number) => larik(r, 0).map(([u, v]): V3 => [u, v, Z_PARIT - 0.6])
  j.kisi([larik(r0, 0), larik(r1, 0)], bata, true)
  for (const [r, w] of [[r0, 0.18], [r1 - 0.18, 0.18]] as const) { j.kisi([larik(r, 0), larik(r, 0.9)], putih, true); j.kisi([larik(r + w, 0), larik(r + w, 0.9)], putih); j.kisi([larik(r, 0.9), larik(r + w, 0.9)], putih, true) }
  j.kisi([dasar(r1), larik(r1, 0)], putihTeduh); j.kisi([dasar(r0), larik(r0, 0)], putihTeduh, true)
}

/** Jembatan dari pelataran lapangan ke pintu masuk, melintasi parit di kaki gedung. */
function jembatan(t: Tukang, Z: number) {
  const j = t.kulit, lantai = cat(0xa79f8c, 0.6, B.keramik)
  di(t, 0, 0, 0, Z)
  j.kotak(-196.9, 546.6, -5.95, -184, 552.4, -5.5, putihTeduh, "a"); j.poligon(kotakRing(-198.6, 546.6, -174, 552.4), -5.49, lantai)
  for (const y of [546.5, 552.3]) { j.kotak(-196.6, y - 0.12, -5.95, -184, y + 0.24, -4.55, putih, "k"); j.cakram(-184, y + 0.06, -4.5, 0.55, 16, putih); j.silinder(-184, y + 0.06, -5.6, -4.5, 0.55, 0.55, 16, putih, false) }
  for (const x of [-193, -188.4]) j.kotak(x - 0.3, 547.4, Z_PARIT, x + 0.3, 551.6, -5.95, putihTeduh, "ak")
}
