/**
 * Sisi utara kampus: gerbang pejalan kaki (2018) dengan pagar bilah melengkung, tugu berelief Ganesha, dua pergola dan
 * undakannya; plaza kipas di dekat jalur ke Saraga; dan menara air di antaranya. Ukurannya dari ortofoto 2017 dan citra
 * satelit, bentuknya dari foto peresmian gerbang (itb.ac.id, Januari 2018). Angka lubangnya sama dengan alat-itb/tapak.py.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { lebarTulisan, tulis } from "../huruf.ts"
import type { Cat, Jaring, V3 } from "../jaring.ts"
import { B } from "../lapis.ts"
import type { Lahan } from "./lahan.ts"
import { pandu } from "./poros.ts"

const TAU = Math.PI * 2
/** Sumbu gerbang, muka jalan kampus, lantai plaza, trotoar. */
const GX = -4.45, JALAN = 14.22, PLAZA = 13.45, TROTOAR = 12.55, Y0 = 368.1, YP = 380.95, ANAK = 4, INJAK = 0.45
const garisPagar = (d: number) => 381 + Math.sqrt(34.5 ** 2 - d * d) - 33.5

/** Lantai plaza, undakan dari jalan kampus, dan dua tangga ke trotoar. */
export function lantaiGerbangUtara(x: number, y: number): number | null {
  const d = Math.abs(x - GX)
  if (d > 14.75 || y < Y0 || y > 382.4) return null
  if (y < Y0 + INJAK * (ANAK - 1)) return JALAN - ((JALAN - PLAZA) / ANAK) * (1 + Math.floor((y - Y0) / INJAK))
  if (y <= YP) return PLAZA
  if (d < 8.3) return y < garisPagar(d) ? PLAZA : null
  if (d < 8.95) return null
  return Math.min(PLAZA, TROTOAR + 0.15 * (1 + Math.floor((d - 8.95) / 0.32)))
}

const hitam: Cat = { b: B.polos, w: 0x232527, k: 0.35, r: 0.75, m: 0.25 }, merah: Cat = { b: B.polos, w: 0x641a1e, k: 0.4, r: 0.8 }, putih: Cat = { b: B.plester, w: 0xe6e5e0, k: 0.45 }
const andesit: Cat = { b: B.andesit, w: 0x76756f, k: 0.35 }, batuTua: Cat = { b: B.andesit, w: 0x4b4b49, k: 0.45 }, abu: Cat = { b: B.plester, w: 0x8d8c89, k: 0.6 }, bata: Cat = { b: B.paving, w: 0x9a553f, k: 0.35 }
const HIJAU = [0x4f6f33, 0x5f7f3d, 0x43612c] as const

/** Relief Ganesha di medali tembaga: muka tinggi dari gabungan elipsoida, satu jala. u ke kanan, v ke atas, jari-jari r. */
function medali(j: Jaring, r: number) {
  const tembaga: Cat = { b: B.polos, w: 0x86583f, k: 0.3, r: 0.6, m: 0.35 }, dasar: Cat = { b: B.polos, w: 0x6e4636, k: 0.6, r: 0.7, m: 0.35 }, tepi = 0.13
  // u, v, half axes, lift of the crown of each part, turn
  const bagian: ReadonlyArray<readonly [number, number, number, number, number, number]> = [
    [0, -0.24, 0.36, 0.34, 0.2, 0], [0, 0.02, 0.33, 0.2, 0.15, 0], [0, 0.27, 0.19, 0.2, 0.2, 0], [0, 0.47, 0.12, 0.2, 0.15, 0], [0, 0.4, 0.2, 0.05, 0.16, 0], [-0.29, 0.22, 0.16, 0.19, 0.08, 0.3], [0.31, 0.22, 0.16, 0.19, 0.08, -0.3],
    [0.01, 0.1, 0.075, 0.16, 0.24, 0], [0.05, -0.05, 0.07, 0.12, 0.25, -0.5], [0.17, -0.14, 0.13, 0.055, 0.24, -0.1], [0.28, -0.11, 0.05, 0.05, 0.22, 0], [-0.33, 0.34, 0.06, 0.18, 0.09, 0.2], [0.35, 0.34, 0.06, 0.18, 0.09, -0.3],
    [-0.36, 0.49, 0.09, 0.07, 0.12, 0], [0.41, 0.48, 0.09, 0.07, 0.12, 0], [0.37, 0.6, 0.03, 0.2, 0.08, 0.5], [0.4, 0.71, 0.13, 0.07, 0.07, 0.4], [-0.34, -0.1, 0.075, 0.2, 0.13, 0.15], [-0.32, -0.28, 0.08, 0.09, 0.18, 0], [0.34, -0.14, 0.075, 0.18, 0.13, -0.2],
    [-0.3, -0.5, 0.3, 0.12, 0.17, 0.1], [0.31, -0.5, 0.3, 0.12, 0.17, -0.1], [-0.06, -0.5, 0.07, 0.11, 0.2, 0], [0.08, -0.5, 0.07, 0.11, 0.2, 0], [0, -0.67, 0.5, 0.05, 0.07, 0]
  ]
  const tasbih = Array.from({ length: 11 }, (_, i) => { const g = (i / 11) * TAU; return [-0.45 + Math.cos(g) * 0.11, 0.6 + Math.sin(g) * 0.13] as const })
  const tinggi = (u: number, v: number) => {
    let h = 0.012 * Math.sin(u * 61 + v * 13) * Math.sin(v * 57 - u * 19)
    for (const [a, b, p, q, t, g] of bagian) { const c = Math.cos(g), s = Math.sin(g), x = ((u - a) * c + (v - b) * s) / p, y = ((v - b) * c - (u - a) * s) / q, d = x * x + y * y; if (d < 1) h = Math.max(h, t * Math.min(1, Math.sqrt(1 - d) * 1.15)) }
    for (const [a, b] of tasbih) { const d = ((u - a) ** 2 + (v - b) ** 2) / 0.0014; if (d < 1) h = Math.max(h, 0.09 * Math.sqrt(1 - d)) }
    return h
  }
  // normals from the height field; the hollows keep a dark patina while the crowns are worn bright
  const N = 40, P = 84, e = 0.012, awal = j.titik, campur = (p: number, q: number, f: number) => Math.round(p + (q - p) * f)
  for (let i = 0; i <= N; i++) for (let k = 0; k <= P; k++) {
    const q = (Math.max(i, 0.02) / N) * 0.93, g = (k / P) * TAU, u = Math.cos(g) * q, v = Math.sin(g) * q, h = tinggi(u, v), hu = (tinggi(u + e, v) - tinggi(u - e, v)) / (2 * e), hv = (tinggi(u, v + e) - tinggi(u, v - e)) / (2 * e)
    const L = Math.hypot(hu, hv, 1), sekitar = (tinggi(u + 0.05, v) + tinggi(u - 0.05, v) + tinggi(u, v + 0.05) + tinggi(u, v - 0.05)) / 4, f = Math.max(0, Math.min(1, 0.5 + (h - sekitar) * 9 + h * 0.9 - 0.18))
    j.v(u * r, -tepi - h * r, v * r, -hu / L, -1 / L, -hv / L, u, v, { ...tembaga, w: (campur(0x3a, 0xb0, f) << 16) | (campur(0x2a, 0x74, f) << 8) | campur(0x22, 0x55, f) })
  }
  for (let i = 0; i < N; i++) for (let k = 0; k < P; k++) { const q = awal + i * (P + 1) + k, o = q + P + 1; j.i3(q, o, o + 1); j.i3(q, o + 1, q + 1) }
  // raised rim, then the edge of the disc
  const cincin = (q: number, d: number) => Array.from({ length: P + 1 }, (_, k): V3 => { const g = (k / P) * TAU; return [Math.cos(g) * q * r, d, Math.sin(g) * q * r] })
  j.kisi([cincin(1, 0.02), cincin(1, -tepi - 0.02), cincin(0.985, -tepi - 0.045), cincin(0.95, -tepi - 0.045), cincin(0.925, -tepi)], dasar)
}

/** Pergola: dua baris kolom bundar, balok baja merah yang menjorok, atap lembar berombak, teralis berambat di sisi luar. */
function pergola(l: Lahan, s: 1 | -1, a: () => number) {
  const t = l.di(GX + s * 11.3, 374.7, 0, PLAZA), H = 3.7, kol = [-4.55, -1.52, 1.52, 4.55], seng: Cat = { b: B.spandek, w: 0xb9b5ab, k: 0.55, r: 0.95, m: 0.1 }, bawah: Cat = { b: B.spandek, w: 0xa7a7a4, k: 0.35 }
  const zAtap = (x: number) => H + 0.42 - s * x * 0.035
  for (const y of kol) {
    for (const x of [-2, 2]) {
      t.kulit.silinder(x, y, -0.05, H, 0.26, 0.26, 20, putih, false); t.kulit.silinder(x, y, 0, 0.1, 0.3, 0.3, 20, abu)
      if (x * s > 0) for (const z of [0.9, 1.9, 2.9]) { t.rinci.silinder(x, y, z, z + 0.05, 0.272, 0.272, 16, hitam, false); t.rinci.balok([x, y, z + 0.02], [x + s * 0.55, y, z + 0.02], 0.03, 0.03, hitam) }
    }
    // the I-beam: two flanges and a web, thinner towards its ends
    for (const u of [-1, 1]) { t.kulit.balok([0, y, H + 0.32], [u * 3.12, y, zAtap(u * 3.12) - 0.07], 0.19, 0.03, merah); t.kulit.balok([0, y, H + 0.03], [u * 2.2, y, H + 0.03], 0.19, 0.03, merah); t.kulit.balok([u * 2.2, y, H + 0.03], [u * 3.1, y, zAtap(u * 3.12) - 0.2], 0.19, 0.03, merah) }
    t.kulit.kotak(-3.05, y - 0.012, H + 0.09, 3.05, y + 0.012, H + 0.32, merah, "nk")
    t.rinci.kotak(-2 * s - 0.05, y - 0.13, 2.62, -2 * s + 0.05, y - 0.27, 2.95, hitam, "")
  }
  for (let x = -2.9; x <= 2.95; x += 0.83) t.kulit.balok([x, -5.85, zAtap(x) - 0.03], [x, 5.85, zAtap(x) - 0.03], 0.05, 0.08, { ...merah, w: 0x4f1619 }, false)
  // the sheet itself, seen from above and below
  const S: ReadonlyArray<Xy> = [[-3.18, -5.98], [3.18, -5.98], [3.18, 5.98], [-3.18, 5.98]], muka = S.map(([x, y]): V3 => [x, y, zAtap(x) + 0.045]), alas = S.map(([x, y]): V3 => [x, y, zAtap(x) + 0.015])
  t.kulit.bidang(muka, seng); t.kulit.bidang([...alas].reverse(), bawah)
  for (let i = 0; i < 4; i++) { const p = i, q = (i + 1) % 4; t.kulit.bidang([[S[p]![0], S[p]![1], alas[p]![2] - 0.06], [S[q]![0], S[q]![1], alas[q]![2] - 0.06], muka[q]!, muka[p]!], { ...seng, w: 0xd6d5cf }) }
  // a low red beam ties the two middle columns of the inner row together
  t.kulit.kotak(-2 * s - 0.07, -1.5, 2.45, -2 * s + 0.07, 4.5, 2.7, { ...merah, w: 0x8c2222 }, "")
  // trellis with creepers, a stone bench along it
  for (let i = 0; i + 1 < kol.length; i++) {
    const y0 = kol[i]! + 0.3, y1 = kol[i + 1]! - 0.3, x = s * 2.58
    for (let z = 0.5; z < 3.3; z += 0.4) t.rinci.balok([x, y0, z], [x, y1, z], 0.02, 0.02, hitam, false)
    for (let y = y0; y <= y1 + 0.01; y += (y1 - y0) / 6) t.rinci.balok([x, y, 0.1], [x, y, 3.3], 0.02, 0.02, hitam, false)
    for (let k = 0; k < 7; k++) t.juntai(a, x + s * 0.03, y0 + 0.2 + a() * (y1 - y0 - 0.4), 0.7 + a() * 2.2, 0.3, 0.32, 0.5, 16, [...HIJAU], 0.05, "hati")
    t.kulit.kotak(s * 1.55 - 0.22, y0 + 0.15, 0, s * 1.55 + 0.22, y1 - 0.15, 0.42, batuTua)
  }
  l.terang(GX + s * 11.3, 374.7, 3.2, 8, 0.8)
}

export function gerbangUtara(l: Lahan) {
  const t = l.t, j = t.kulit, a = seeded(2018), nat: Cat = { b: B.polos, w: 0x57564f, k: 0.3, r: 1 }
  // ------------------------------------------------ the red band across Jalan X, then the broad steps down
  for (const [y0, y1, d0, d1] of [[364.3, 366.2, 11.3, 12.7], [366.2, 368.06, 12.7, 14.1]] as const) l.hampar([[GX - d0, y0], [GX + d0, y0], [GX + d1, y1], [GX - d1, y1]], bata, { lapis: "paving", dz: 0.006 })
  t.di(0, 0, 0, 0)
  const W = 14.75, zr = (JALAN - PLAZA) / ANAK
  for (let i = 0; i < ANAK; i++) { const y = Y0 + i * INJAK, z = JALAN - i * zr; j.kotak(GX - W, y - 0.05, z - zr - 0.02, GX + W, y, z, andesit, "a"); if (i < ANAK - 1) j.kotak(GX - W, y, z - zr - 0.05, GX + W, y + INJAK, z - zr, andesit, "nskb"); t.rinci.kotak(GX - W, y - 0.05, z + 0.001, GX + W, y + 0.004, z + 0.006, { ...andesit, w: 0x96948c }, "ka") }
  // ------------------------------------------------ the plaza's floor: slabs, brick bands, lawns between them
  const lantai: Array<Xy> = [[GX - W, Y0 + INJAK * (ANAK - 1)], [GX + W, Y0 + INJAK * (ANAK - 1)], [GX + W, YP], [GX + 8.25, YP], ...Array.from({ length: 25 }, (_, i): Xy => { const d = 8.25 - (16.5 * i) / 24; return [GX + d, garisPagar(d)] }), [GX - 8.25, YP], [GX - W, YP]]
  j.poligon(lantai, PLAZA, andesit)
  for (let x = GX - 14.4; x < GX + 14.6; x += 0.8) t.rinci.kotak(x - 0.008, 369.5, PLAZA, x + 0.008, 380.9, PLAZA + 0.003, nat, "nskab"); for (let y = 370; y < 380.9; y += 0.8) t.rinci.kotak(GX - W, y - 0.008, PLAZA, GX + W, y + 0.008, PLAZA + 0.003, nat, "nskab")
  const datar = (x0: number, y0: number, x1: number, y1: number, c: Cat, z = 0.008) => j.bidang([[x0, y0, PLAZA + z], [x1, y0, PLAZA + z], [x1, y1, PLAZA + z], [x0, y1, PLAZA + z]], c), rumput: Cat = { b: B.rumput, w: 0x6b8443, k: 0.2 }
  for (const s of [-1, 1] as const) {
    const X = (d: number) => GX + s * d, kotak = (d0: number, y0: number, d1: number, y1: number, c: Cat) => datar(Math.min(X(d0), X(d1)), y0, Math.max(X(d0), X(d1)), y1, c)
    for (const [y0, y1, utara] of [[370.5, 373.6, false], [376.35, 379.4, true]] as const) {
      for (const [d0, d1] of [[0.95, 1.35], [2.65, 3.1], [4.7, 5.15], [6.95, 7.4]] as const) if (!(utara && d0 < 1.2)) kotak(d0, y0, d1, y1, bata)
      kotak(5.25, utara ? y0 + 0.05 : y1 - 1.1, 6.85, utara ? y0 + 1.6 : y1 - 0.05, rumput)
      // raised beds in dark stone for the trees, a bench in front of them
      const b0 = utara ? 1.75 : 1.45, b1 = 4.6, z = PLAZA + (utara ? 0.62 : 0.4), x0 = Math.min(X(b0), X(b1)), x1 = Math.max(X(b0), X(b1)), p0 = utara ? y0 + 0.1 : y0 + 0.2, p1 = utara ? y1 : y1 - 0.2
      j.kotak(x0, p0, PLAZA - 0.1, x1, p1, z, batuTua, "ab"); const e = 0.22
      for (const [u0, v0, u1, v1] of [[x0, p0, x1, p0 + e], [x0, p1 - e, x1, p1], [x0, p0 + e, x0 + e, p1 - e], [x1 - e, p0 + e, x1, p1 - e]] as const) j.kotak(u0, v0, z - 0.12, u1, v1, z + 0.005, { ...batuTua, w: 0x5a5a57 }, "")
      j.bidang([[x0 + e, p0 + e, z - 0.06], [x1 - e, p0 + e, z - 0.06], [x1 - e, p1 - e, z - 0.06], [x0 + e, p1 - e, z - 0.06]], { b: B.tanah, w: 0x4a3c2e, k: 0.2 })
      for (let i = 0; i < 26; i++) t.juntai(a, x0 + 0.4 + a() * (x1 - x0 - 0.8), p0 + 0.4 + a() * (p1 - p0 - 0.8), z + 0.02, 0.36, 0.3, 0.16, 16, i % 5 ? [...HIJAU] : [0x8a9a42, 0xa3ad4a], 0.04, i % 3 ? "hati" : "lebar")
      const yb = utara ? 375.95 : 374.05; j.kotak(x0, yb - 0.24, PLAZA, x1, yb + 0.24, PLAZA + 0.42, batuTua); j.kotak(x0 - 0.03, yb - 0.27, PLAZA + 0.42, x1 + 0.03, yb + 0.27, PLAZA + 0.48, { ...batuTua, w: 0x61615d }, "")
    }
    pergola(l, s, a); t.di(0, 0, 0, 0)
    // ---------------------------------------------- side walls, the wall by the flight, the flight itself
    const x0 = X(W - 0.02), x1 = X(W + 0.3); j.kotak(Math.min(x0, x1), Y0 - 0.1, 11.8, Math.max(x0, x1), 382.4, PLAZA + 0.95, abu); j.kotak(Math.min(x0, x1) - 0.03, Y0 - 0.13, PLAZA + 0.95, Math.max(x0, x1) + 0.03, 382.43, PLAZA + 1.02, batuTua, "")
    const dinding = (d0: number, d1: number, z1: number) => { const p = Math.min(X(d0), X(d1)), q = Math.max(X(d0), X(d1)); j.kotak(p, YP - 0.25, 11.9, q, YP, z1, abu); j.kotak(p - 0.02, YP - 0.28, z1, q + 0.02, YP + 0.03, z1 + 0.05, { ...abu, w: 0x757471 }, "") }
    dinding(8.2, 11, TROTOAR + 1.95); dinding(13.9, 14.75, TROTOAR + 1.95)
    for (let k = 0; k < 6; k++) { const d0 = 8.95 + 0.32 * k, d1 = k < 5 ? d0 + 0.32 : W, p = Math.min(X(d0), X(d1)), q = Math.max(X(d0), X(d1)), z = TROTOAR + 0.15 * (k + 1); j.kotak(p, YP, 11.9, q, 382.35, z, { ...andesit, w: 0x5f5f5b }, "s"); const h = X(d0); t.rinci.kotak(h - 0.02, YP, z, h + 0.02, 382.35, z + 0.006, { ...andesit, w: 0x8b8a84 }, "ns") }
    // black handrails on both sides of the flight, then along the landing
    for (const y of [YP + 0.09, 382.27]) {
      const p: Array<V3> = [[X(8.75), y, TROTOAR + 0.95], [X(9), y, TROTOAR + 1.05], [X(10.6), y, PLAZA + 0.95], [X(y > 382 ? W - 0.05 : 11), y, PLAZA + 0.95]]; j.pipa(p, 0.024, 8, hitam); t.rinci.pipa(p.map(([x, v, z]): V3 => [x, v, z - 0.4]), 0.016, 6, hitam)
      for (const [d, z0, z1] of [[8.95, TROTOAR, TROTOAR + 1.03], [10.6, PLAZA, PLAZA + 0.95], ...(y > 382 ? [[12, PLAZA, PLAZA + 0.95], [13.4, PLAZA, PLAZA + 0.95], [W - 0.05, PLAZA, PLAZA + 0.95]] : [])] as Array<[number, number, number]>) j.balok([X(d), y, z0], [X(d), y, z1], 0.035, 0.035, hitam)
    }
  }
  // ------------------------------------------------ the curved fence of upright blades with the institute's name on it
  const R = 34.5, yc = 381 - 33.5, sudut = (d: number) => Math.asin(d / R), tinggiPagar = 1.95
  { const n = 60, busur = (r: number, z: number) => Array.from({ length: n + 1 }, (_, i): V3 => { const g = sudut(-8.25 + (16.5 * i) / n); return [GX - Math.sin(g) * r, yc + Math.cos(g) * r, z] }); j.kisi([busur(R - 0.16, 11.9), busur(R - 0.16, PLAZA + 0.03)], batuTua); j.kisi([busur(R + 0.1, 11.9), busur(R + 0.1, TROTOAR + 0.16)], batuTua); j.kisi([busur(R + 0.1, TROTOAR + 0.16), busur(R - 0.16, TROTOAR + 0.16)], batuTua); j.kisi([busur(R - 0.32, PLAZA + 0.1), busur(R - 0.16, PLAZA + 0.1)].reverse(), batuTua); j.kisi([busur(R - 0.32, PLAZA), busur(R - 0.32, PLAZA + 0.1)], batuTua, true) }
  for (let i = 0, n = 145; i <= n; i++) { const g = sudut(-8.2 + (16.4 * i) / n); t.dalam(GX + Math.sin(g) * R, yc + Math.cos(g) * R, Math.PI - g, 0, () => j.kotak(-0.024, -0.055, TROTOAR + 0.14, 0.024, 0.055, TROTOAR + tinggiPagar + (i % 2 ? 0 : -0.04), hitam, "b")) }
  for (const z of [TROTOAR + 0.5, TROTOAR + 1.62]) for (let i = 0; i < 30; i++) { const p = sudut(-8.2 + (16.4 * i) / 30), q = sudut(-8.2 + (16.4 * (i + 1)) / 30), r = R - 0.09; j.balok([GX + Math.sin(p) * r, yc + Math.cos(p) * r, z], [GX + Math.sin(q) * r, yc + Math.cos(q) * r, z], 0.05, 0.05, hitam, false) }
  const baja: Cat = { b: B.polos, w: 0xa9aaa8, k: 0.25, r: 0.45, m: 0.75 }, kata = ["INSTITUT", "TEKNOLOGI", "BANDUNG"], h = 0.6, spasi = 0.42, lebar = kata.map((k) => lebarTulisan(k, h, { font: "serif" })), total = lebar.reduce((p, q) => p + q, 0) + spasi * 2
  let s0 = -total / 2
  kata.forEach((k, i) => { const m = s0 + lebar[i]! / 2, g = -sudut(m); s0 += lebar[i]! + spasi; t.dalam(GX + Math.sin(g) * (R + 0.07), yc + Math.cos(g) * (R + 0.07), Math.PI - g, 0, () => tulis(j, k, 0, TROTOAR + 0.86, h, baja, { rata: "tengah", font: "serif", tebal: 0.05, y: 0 })) })
  // ------------------------------------------------ the monument: a square pillar of dark tiles, a copper medallion on each face
  const M = 1.02, HM = 3.4
  t.dalam(GX, 379.35, 0, PLAZA, () => {
    j.kotak(-M, -M, -0.1, M, M, HM, batuTua, "b"); t.rinci.kotak(-M - 0.02, -M - 0.02, HM, M + 0.02, M + 0.02, HM + 0.03, { ...batuTua, w: 0x3f3f3d }, "")
    for (let f = 0; f < 4; f++) t.dalam(0, 0, (f * Math.PI) / 2, 0, () => {
      for (let z = 0.62, i = 0; z < HM; z += 0.62, i++) t.rinci.kotak(-M, -M - 0.004, z - 0.005, M, -M, z + 0.005, { b: B.polos, w: 0x2e2e2c, k: 0.2 }, "nkatb")
      for (let k = 0, z = 0; z < HM; z += 0.62, k++) for (const x of k % 2 ? [-0.51, 0, 0.51] : [-0.26, 0.26, 0.77]) t.rinci.kotak(x - 0.004, -M - 0.004, z, x + 0.004, -M, Math.min(HM, z + 0.62), { b: B.polos, w: 0x2e2e2c, k: 0.2 }, "natb")
      t.dalam(0, -M, 0, 2.3, () => medali(t.rinci, 0.69)); t.kulit.dalam(0, -M - 0.12, 2.3, 0.68, 32, { b: B.polos, w: 0x5d3f33, k: 0.6, r: 0.75, m: 0.4 }, 0)
    })
  })
  l.terang(GX, 380.8, 0.3, 5, 0.9, 0xffd7a4)
  // ------------------------------------------------ the pavement outside: guiding strip and black bollards along the kerb
  const trotoar = [[-20.4, 382.9], [-14, 383.2], [-9.2, 383.7], [-4.4, 384.3], [0.6, 385], [5.6, 385.7], [12.6, 386.6]] as const
  pandu(l, trotoar.map(([x, y]): Xy => [x, y - 0.35]), 0xc79443)
  for (let x = -19.6; x < 13; x += 3.25) { const i = trotoar.findIndex((p) => p[0] >= x), p = trotoar[Math.max(0, i - 1)]!, q = trotoar[Math.max(1, i)]!, y = p[1] + ((q[1] - p[1]) * (x - p[0])) / (q[0] - p[0]) + 0.42, z = l.z(x, y); if (l.tanah.lapisDi(x, y) === "aspal") continue; t.di(0, 0, 0, 0); j.silinder(x, y, z - 0.05, z + 1.02, 0.06, 0.06, 14, hitam); t.rinci.silinder(x, y, z + 0.88, z + 0.93, 0.062, 0.062, 14, { b: B.polos, w: 0xd9d6cc, r: 0.5 }, false) }
}

/** Menara air beton: batang ramping, bak lebar seperti jamur di puncaknya. */
export function menaraAir(l: Lahan) {
  const x = 47.3, y = 376, t = l.di(x, y, 0.3), j = t.kulit, H = 20.6, beton: Cat = { b: B.beton, w: 0xc6c2b8, k: 0.85 }, tepi: Cat = { b: B.beton, w: 0xb7b3a8, k: 0.95 }, besi: Cat = { b: B.polos, w: 0x7d8284, k: 0.5, r: 0.7, m: 0.4 }, n = 48
  const putar = (r: number, z: number) => Array.from({ length: n + 1 }, (_, i): V3 => { const g = (i / n) * TAU; return [Math.cos(g) * r, Math.sin(g) * r, z] })
  j.kisi([[1.25, -0.4], [1.25, 0.5], [0.92, 0.7], [0.85, 6], [0.82, H - 6.4], [1.1, H - 5.5], [2.1, H - 4.5], [3.7, H - 3.1], [5.1, H - 2.05], [5.42, H - 1.75]].map(([r, z]) => putar(r!, z!)), beton)
  j.kisi([putar(5.42, H - 1.75), putar(5.5, H - 1.7), putar(5.5, H - 0.12), putar(5.62, H - 0.1), putar(5.62, H + 0.22), putar(5.42, H + 0.22), putar(5.42, H)], tepi)
  j.cakram(0, 0, H + 0.02, 5.45, n, { b: B.dak, w: 0x5b5249, k: 0.9 })
  for (let i = 0; i < 24; i++) { const g = (i / 24) * TAU; t.rinci.balok([Math.cos(g) * 5.52, Math.sin(g) * 5.52, H - 1.7], [Math.cos(g) * 5.52, Math.sin(g) * 5.52, H - 0.12], 0.12, 0.06, tepi, false) }
  // vent in the middle, hatch, ladder with its cage, the rising main
  j.silinder(0, 0, H, H + 0.55, 0.36, 0.36, 18, { b: B.polos, w: 0xe2e0d8, k: 0.4 }); j.silinder(0, 0, H + 0.6, H + 0.72, 0.55, 0.2, 18, { b: B.polos, w: 0xe2e0d8, k: 0.4 }); j.silinder(-2.9, 0.3, H, H + 0.18, 0.42, 0.42, 16, besi)
  for (const s of [-0.21, 0.21]) { t.rinci.balok([s, -1.02, 0.4], [s, -1.02, H - 5.7], 0.04, 0.04, besi); t.rinci.balok([s, -1.02, H - 5.7], [s, -5.72, H - 1.5], 0.04, 0.04, besi); t.rinci.balok([s, -5.72, H - 1.5], [s, -5.72, H + 0.95], 0.04, 0.04, besi) }
  for (let z = 0.6; z < H - 5.7; z += 0.3) t.rinci.balok([-0.21, -1.02, z], [0.21, -1.02, z], 0.025, 0.025, besi, false)
  for (let z = 2.6; z < H - 5.8; z += 1.1) t.rinci.pipa(Array.from({ length: 9 }, (_, i): V3 => { const g = Math.PI + (i / 8) * Math.PI; return [Math.cos(g) * 0.34, -1.02 + Math.sin(g) * 0.7, z] }), 0.014, 5, besi, false)
  for (const g of [0.6, 0.95]) j.silinder(Math.cos(g) * 1.02, Math.sin(g) * 1.02, -0.2, H - 5.6, 0.09, 0.09, 10, g < 0.7 ? { ...besi, w: 0x3f6b8f } : besi, false)
}

/** Plaza kipas: pertemuan paving, tenda kios biru-putih di tepi timur, bangku dan titik kumpul. */
export function plazaKipas(l: Lahan) {
  const t = l.t, sambung: Cat = { b: B.polos, w: 0x77736a, k: 0.4 }, o = { lapis: "beton", dz: 0.008 } as const, C: Xy = [119.3, 364.7], tua: Cat = { b: B.beton, w: 0x807b71, k: 0.7 }
  // joints across the curved walk, darker panels between the lawns
  for (let g = 106; g < 172; g += 3.2) { const c = Math.cos((g * Math.PI) / 180), s = Math.sin((g * Math.PI) / 180); l.garis([[C[0] + c * 33.85, C[1] + s * 33.85], [C[0] + c * 35.65, C[1] + s * 35.65]], 0.03, sambung, null, o) }
  l.busur(C[0], C[1], 33.8, 0.12, tua, 1.86, 2.99, o); for (let y = 369.5; y < 400; y += 2.4) l.garis([[112.75, y], [115.45, y]], 0.03, sambung, null, o)
  for (const p of [[[95.6, 382], [98.6, 378.9], [97.2, 376.5], [97, 374.4], [92.2, 375.6], [93.6, 379.4]], [[103.3, 376], [106.2, 378.3], [109.4, 374.8], [112, 370.5], [104.4, 371.3], [101.6, 372.6], [102.2, 374.6]]] as ReadonlyArray<ReadonlyArray<Xy>>) l.hampar(p, tua, { lapis: "beton", dz: 0.006 })
  // kiosks under pale blue and white canopies along the lane
  const biru: Cat = { b: B.spandek, w: 0x8dbdce, k: 0.5, r: 0.9 }, putihK: Cat = { b: B.spandek, w: 0xd5dadb, k: 0.5, r: 0.9 }, tiang: Cat = { b: B.polos, w: 0x9aa0a3, k: 0.4, r: 0.6, m: 0.4 }
  t.di(111.55, 377.2, 0, l.z(111.55, 377.2))
  for (let i = 0; i < 5; i++) { const y = -3.4 + i * 1.42; t.kulit.bidang([[-1.1, y, 2.5], [1.1, y, 2.9], [1.1, y + 1.4, 2.9], [-1.1, y + 1.4, 2.5]], i % 2 ? putihK : biru); t.kulit.bidang([[-1.1, y + 1.4, 2.47], [1.1, y + 1.4, 2.87], [1.1, y, 2.87], [-1.1, y, 2.47]], putihK) }
  for (const x of [-1, 1]) for (let y = -3.35; y < 4; y += 1.8) t.kulit.balok([x, y, 0], [x, y, x < 0 ? 2.5 : 2.86], 0.05, 0.05, tiang)
  t.kulit.kotak(0.1, -3.2, 0, 0.9, 3.4, 0.9, { b: B.polos, w: 0xc9cdce, k: 0.5 }); t.rinci.kotak(0, -3.25, 0.9, 1, 3.45, 0.95, { b: B.polos, w: 0x6b7072, k: 0.3 }, "")
  // long benches that follow the curve
  for (const g of [118, 131, 144, 157]) { const p = (g * Math.PI) / 180; l.di(C[0] + Math.cos(p) * 33.1, C[1] + Math.sin(p) * 33.1, p - Math.PI / 2); t.kulit.kotak(-1.1, -0.21, 0.36, 1.1, 0.21, 0.45, { b: B.beton, w: 0xb5b0a4, k: 0.5 }, ""); for (const x of [-0.8, 0.8]) t.kulit.kotak(x - 0.12, -0.17, -0.05, x + 0.12, 0.17, 0.36, { b: B.beton, w: 0x9a958a, k: 0.6 }, "ab") }
  // assembly point: a green board on a post
  l.di(101.5, 372.9, 0.4); t.kulit.silinder(0, 0, 0, 2.4, 0.03, 0.03, 8, tiang); t.kulit.kotak(-0.3, -0.05, 1.75, 0.3, -0.03, 2.35, { b: B.polos, w: 0x1c7a45, k: 0.2, r: 0.6 }, ""); tulis(t.rinci, "TITIK KUMPUL", 0, 1.82, 0.055, { b: B.polos, w: 0xf2f2ee, r: 0.6 }, { rata: "tengah", tebal: 0.004, y: -0.052 })
  for (const s of [-1, 1]) for (const u of [-1, 1]) t.rinci.balok([s * 0.2, -0.056, 2.12 + u * 0.12], [s * 0.08, -0.056, 2.12 + u * 0.04], 0.02, 0.004, { b: B.polos, w: 0xf2f2ee, r: 0.6 })
}

/** Pohon di sisi utara: dua ketapang kencana di bak plaza dan peneduh plaza kipas. */
export const POHON_UTARA: ReadonlyArray<readonly [number, number, number, number, string]> = [[-7.7, 377.9, 7, 13.4, "ketapang"], [-1.2, 377.9, 5, 11, "ketapang"], [101.6, 389.4, 6, 14, "rindang"], [100.4, 383.6, 5.4, 12, "rindang"], [106.4, 391, 4.6, 11, "rindang"], [100.6, 370.2, 2.2, 5.5, "kecil"], [105.6, 370, 2.6, 6, "kecil"], [111.6, 395.6, 1.9, 6, "palem"]]
export const BERSIH_UTARA: ReadonlyArray<readonly [number, number, number]> = [[-11, 374, 8], [2, 374, 8], [-4.4, 380, 7], [98, 382, 8], [106, 380, 8], [106, 390, 8], [47.3, 376, 4.5], [92, 380, 6]]
