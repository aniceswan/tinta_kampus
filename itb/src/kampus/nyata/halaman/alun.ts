/**
 * Alun-alun selatan, di antara kedua Campus Center: pelataran bawah dari batu kubus, dua tangga besar yang memeluk Information
 * Center di balik tembok lengkung putih, tanjakan berbentuk U di sampingnya, undakan lebar ke dek, undakan miring ke teras
 * rumput, bak batu alam dengan pohon-pohon besar, halaman cekung di muka basemen, dan pelataran atas.
 *
 * Ukurannya di alun.ts, dari foto A2613-ITB-CC_timur dan CC_barat yang kameranya sudah dipecahkan dan dari ortofoto; semuanya
 * setangkup terhadap poros, jadi ditulis sekali untuk sisi timur (lihat Cermin). Yang tak terlihat di foto mana pun: lajur dalam
 * tanjakan, ujung sumur cahaya, lantai halaman cekung, dan undakan dari dek ke jalan setapak selatan.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { ALUN, BAK, BIBIR_BAK, garisUndak, KAKI_LENGKUNG, petaAlun, PUNCAK, SUMUR, TANGGA, TANJAKAN, TINGGI, TRIBUN, UNDAK, UNDAK2, UNDAK_DEK, YARD } from "../alun.ts"
import { Cermin, PIPA } from "../gedung/cermin.ts"
import { PAVILIUN } from "../gedung/pusat-informasi.ts"
import { B, type Cat, type Tukang, type V3 } from "../gedung/tukang.ts"
import { HIJAU } from "../lapis.ts"
import { tulisKartu } from "../tumbuh.ts"
import { BINGKAI_ALUN, daunGugur, lampuPoros, pemandu, petakKubus, saluran } from "./boulevard.ts"
import type { Lahan } from "./lahan.ts"
import { hidran } from "./pernik.ts"
import { alun as bingkai, lelehan } from "./tribun.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const TAU = Math.PI * 2, ATAS = TINGGI.plaza
const putih = cat(0xe6e4dc, 0.45), putihBibir = cat(0xd9d6cb, 0.6), pipa = cat(0xc3c6c5, 0.2, B.polos, 0.5, 0.55)
/** Tangga besar: muka tegak cokelat tua, injakan pucat yang di ujung luarnya kelabu. */
const tegak = cat(0x3f3a35, 0.45, B.andesit), injakan = cat(0x9a9282, 0.5, B.andesit), injakanLuar = cat(0xa8a497, 0.55, B.beton)
/** Undakan teras: batu gelap dengan bibir pucat. */
const tegakTeras = cat(0x46423d, 0.5, B.andesit), injakTeras = cat(0x5b5750, 0.55, B.andesit), bibirTeras = cat(0xaaa496, 0.5, B.beton)
const beton = cat(0xa39d90, 0.6, B.beton)

const diBusur = (g: number, r: number): Xy => [Math.cos(g) * r, Math.sin(g) * r]
const antara = (x: number, x0: number, x1: number, y0: number, y1: number) => y0 + ((y1 - y0) * (x - x0)) / (x1 - x0)

export function alunAlun(l: Lahan) {
  const a = seeded(1920), t = bingkai(l)
  for (const s of [1, -1] as const) {
    const c = new Cermin(t, s)
    tanggaBesar(c); sumur(c, l, a); tanjakan(c); undakanDek(c); undakanTeras(c); teras(c, l, a); halamanCekung(c, l); bakPohon(c, a)
  }
  // north of the wells a wall holds the earth back; the rail follows the edge of the roof above it
  const g = SUMUR.ujung
  t.kulit.busur(0, 0, PAVILIUN.alas + 0.07, -0.1, PAVILIUN.plafon, 24, putih, g, Math.PI - g, true)
  pagarJeruji(t, Array.from({ length: 9 }, (_, i): V3 => [...diBusur(g + ((Math.PI - 2 * g) * i) / 8, PAVILIUN.bibir + 0.1), ATAS]))
  lantai(l, a)
  const [x, y] = petaAlun(0, -5.7); l.terang(x, y, ALUN.alas + 2.9, 8, 0.9, 0xfff0d6)
}

// ---------------------------------------------------------------- rails
/** Pagar jeruji tegak di tepi sumur: pegangan, pipa kedua tepat di bawahnya, jeruji rapat, tiang tiap dua meter. */
function pagarJeruji(t: Tukang, p: ReadonlyArray<V3>, H = 1.13) {
  const naik = (q: V3, z: number): V3 => [q[0], q[1], q[2] + z]
  let jarak = 0, sisa = 0
  for (let i = 0; i + 1 < p.length; i++) {
    const A = p[i]!, C = p[i + 1]!, L = Math.hypot(C[0] - A[0], C[1] - A[1])
    for (const [z, d] of [[H, 0.05], [H - 0.11, 0.032], [0.09, 0.032]] as const) t.kulit.balok(naik(A, z), naik(C, z), d, d, pipa, true)
    for (let s = sisa; s < L; s += 0.125) { const f = s / L, q: V3 = [A[0] + (C[0] - A[0]) * f, A[1] + (C[1] - A[1]) * f, A[2] + (C[2] - A[2]) * f]; t.rinci.balok(naik(q, 0.09), naik(q, H - 0.11), 0.016, 0.016, pipa, false) }
    sisa = (sisa - L) % 0.125; if (sisa < 0) sisa += 0.125
    if (i === 0 || jarak > 1.5) { t.kulit.balok(naik(A, -0.03), naik(A, H), 0.045, 0.045, pipa, false); jarak = 0 }
    jarak += L
  }
  const z = p[p.length - 1]!; t.kulit.balok(naik(z, -0.03), naik(z, H), 0.045, 0.045, pipa, false)
}

// ---------------------------------------------------------------- the main stairs and the light wells
const mulai = (k: number) => (k < TANGGA.n ? TANGGA.v0 + k * TANGGA.injak : TANGGA.v1 + (k - TANGGA.n) * TANGGA.injak)
/** |u| lingkaran r di v; anak tangga pertama ujungnya dipotong tegak lurus, sejajar ujung anak tangga kedua. */
const dalamDi = (r: number, v: number) => Math.sqrt(Math.max(0, r * r - Math.max(v, TANGGA.v0 + TANGGA.injak) ** 2))
/** Anak tangga (dari bawah, mulai 0) yang ujung luarnya ditambal semen kelabu: hampir semua di barat, beberapa di timur. */
const TAMBAL = { barat: [1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 14], timur: [2, 5, 9, 12, 15] } as const

function tanggaBesar(c: Cermin) {
  const { naik, n, luar } = TANGGA, { t } = c, j = t.kulit, R1 = SUMUR.r1, R2 = R1 + 0.13, tambal: ReadonlyArray<number> = c.s > 0 ? TAMBAL.timur : TAMBAL.barat, tegakSemen = cat(0x8b877b, 0.6, B.beton)
  for (let k = 0; k < 2 * n; k++) {
    const p = mulai(k), z0 = k * naik, z1 = z0 + naik, q = k + 1 < 2 * n ? mulai(k + 1) : p, W = luar - (tambal.includes(k) ? 1.05 + 0.2 * Math.sin(k * 5) : 0)
    // the white stepped strip on the curved wall, then the dark risers; the last one meets the upper plaza
    c.bidang(j, [[dalamDi(R1, p), p, k ? z0 : -0.1], [dalamDi(R2, p), p, k ? z0 : -0.1], [dalamDi(R2, p), p, z1 + 0.02], [dalamDi(R1, p), p, z1 + 0.02]], putih)
    c.bidang(j, [[dalamDi(R2, p), p, z0 - 0.02], [W, p, z0 - 0.02], [W, p, z1], [dalamDi(R2, p), p, z1]], tegak)
    if (W < luar) c.bidang(j, [[W, p, z0 - 0.02], [luar, p, z0 - 0.02], [luar, p, z1], [W, p, z1]], tegakSemen)
    if (q <= p) continue
    const m = Math.max(1, Math.ceil((q - p) / 0.3)), tepi = (r: number) => Array.from({ length: m + 1 }, (_, i): Xy => { const v = q + ((p - q) * i) / m; return [dalamDi(r, v), v] })
    c.poligon(j, [[W, p], [W, q], ...tepi(R2)], z1, injakan); if (W < luar) c.poligon(j, [[W, p], [luar, p], [luar, q], [W, q]], z1, injakanLuar)
    c.poligon(j, [...[...tepi(R2)].reverse(), ...tepi(R1)], z1 + 0.02, putihBibir)
    c.bidang(j, [[dalamDi(R2, p), p, z1], [dalamDi(R2, q), q, z1], [dalamDi(R2, q), q, z1 + 0.02], [dalamDi(R2, p), p, z1 + 0.02]], putihBibir)
    if (k === 0) { const U = dalamDi(R1, p); c.bidang(j, [[U, q, -0.1], [U, p, -0.1], [U, p, z1 + 0.02], [U, q, z1 + 0.02]], putih); continue }
    const [a0, a1] = c.sudut(Math.asin(p / R1), Math.asin(q / R1)); j.busur(0, 0, R1, -0.12, z1 + 0.02, m, putih, a0, a1, true)
  }

  // the inner rail: three pipes on the white strip, level over the landing, its posts a little over a metre apart
  const R = R1 + 0.065, tinggi = naik * n, h = (v: number) => (v < TANGGA.v1 ? Math.min(tinggi, naik * ((v - TANGGA.v0) / TANGGA.injak + 0.55)) : tinggi + Math.min(tinggi, Math.max(0, naik * ((v - TANGGA.v1) / TANGGA.injak + 0.55))))
  const v0 = -7.12, v1 = PUNCAK - 0.1, titik = (v: number, z: number): V3 => c.p3(Math.sqrt(R * R - v * v), v, h(v) + z), N = 34
  for (const [z, r] of [[0.8, 0.024], [0.565, 0.015], [0.33, 0.015]] as const) j.pipa(Array.from({ length: N + 1 }, (_, i) => titik(v0 + ((v1 - v0) * i) / N, z)), r, 7, pipa)
  for (const v of [v0, -6.46, -5.58, -4.74, -4, -3.2, -2.35, -1.5, v1]) j.balok([...c.p(Math.sqrt(R * R - v * v), v), h(v) - 0.05], titik(v, 0.8), 0.042, 0.042, pipa, false)
  // from its head a thicker handrail rises to the first post of the rail round the well
  j.pipa([titik(v1, 0.8), c.p3(8.09, -0.22, 4.31), c.p3(8.1, -0.05, 4.44)], 0.028, 8, pipa); j.balok(c.p3(8.1, 0, ATAS - 0.03), c.p3(8.1, 0, ATAS + 1.22), 0.055, 0.055, pipa, false)

  // the outer wall, white and stained by rain, falls beside the steps and ends in a box round the ramp's landing
  const X0 = luar, X1 = TANJAKAN.luar[0], S = TANJAKAN.ujung, garis: ReadonlyArray<Xy> = [[S, 2.24], [-8.15, 2.25], [-3.89, 3.08], [-2.78, 3.31], [-1.85, 3.49], [PUNCAK, 3.5]], M = TANJAKAN.kaki
  c.bidang(j, [[X0, PUNCAK, -0.15], [X0, S, -0.15], ...garis.map(([v, z]): V3 => [X0, v, z])], putih); c.bidang(j, [[X1, PUNCAK, 3.2], [X0, PUNCAK, 3.2], [X0, PUNCAK, 3.5], [X1, PUNCAK, 3.5]], putih)
  c.bidang(j, [[X1, S + 0.15, 0.8], [X1, PUNCAK, 0.8], ...[...garis].reverse().map(([v, z]): V3 => [X1, Math.max(v, S + 0.15), z])], putih)
  for (let i = 0; i + 1 < garis.length; i++) { const [va, ha] = garis[i]!, [vb, hb] = garis[i + 1]!; c.bidang(j, [[X0, va, ha], [X1, va, ha], [X1, vb, hb], [X0, vb, hb]], putihBibir) }
  c.kotak(j, X0, S, -0.15, M, S + 0.15, 2.23, putih, "kbt"); c.kotak(j, X0 - 0.01, S - 0.01, 2.22, M, S + 0.16, 2.247, putihBibir, "kt")
  const b = seeded(c.s > 0 ? 311 : 312)
  c.sisi([X0, PUNCAK], [X0, S], (L) => { for (let i = 0; i < 26; i++) { const x = b() * (L - 0.2), d = c.s > 0 ? x : L - x, v = PUNCAK - d, z = garisDi(garis, v), H = 0.15 + b() * b() * 1.1, w = 0.03 + b() * 0.1; t.rinci.bidang([[x + w * 0.35, -0.003, z - H], [x + w * 0.65, -0.003, z - H], [x + w, -0.003, z - 0.04], [x, -0.003, z - 0.04]], cat(0xbdb9ad, 0.8, B.beton)) } })
  c.sisi([X0, S], [M, S], (L) => lelehan(t, b, 0, L, 0, 2.21, 2.4, 0xb4b0a4))
}
const garisDi = (g: ReadonlyArray<Xy>, v: number) => { for (let i = 0; i + 1 < g.length; i++) if (v <= g[i + 1]![0]) return antara(v, g[i]![0], g[i + 1]![0], g[i]![1], g[i + 1]![1]); return g[g.length - 1]![1] }

/** Lorong di bawah pelataran atas, di antara paviliun dan tembok lengkungnya; di utara tangga ia beratap kaca. */
function sumur(c: Cermin, l: Lahan, a: () => number) {
  const { t } = c, j = t.kulit, R = SUMUR.r1, g0 = Math.asin(PUNCAK / R), g1 = SUMUR.ujung, busur = (r0: number, z0: number, z1: number, w: Cat, dalam: boolean, p = g0) => { const [m, n] = c.sudut(p, g1); j.busur(0, 0, r0, z0, z1, 26, w, m, n, dalam) }
  busur(R, -0.12, ATAS + 0.09, putih, true); busur(R + 0.19, ATAS - 0.12, ATAS + 0.09, putihBibir, false)
  { const [m, n] = c.sudut(g0, g1); j.cincin(0, 0, ATAS + 0.09, R, R + 0.19, 26, putihBibir, m, n) }
  // the end wall, square to the curve
  const p = diBusur(g1, PAVILIUN.alas), q = diBusur(g1, R + 0.19); c.bidang(j, [[...p, -0.1], [...q, -0.1], [...q, ATAS + 0.09], [...p, ATAS + 0.09]], putih)
  { const u = diBusur(g1 + 0.018, PAVILIUN.bibir), v = diBusur(g1 + 0.018, R + 0.19); c.bidang(j, [[...diBusur(g1, PAVILIUN.bibir), ATAS + 0.09], [...q, ATAS + 0.09], [...v, ATAS + 0.09], [...u, ATAS + 0.09]], putihBibir); c.bidang(j, [[...v, ATAS - 0.1], [...u, ATAS - 0.1], [...u, ATAS + 0.09], [...v, ATAS + 0.09]], putihBibir) }

  // the passage floor: smooth grey cement, a hand higher at the pavilion than at the wall, where a ladder-like grating drains it
  const kaki = Math.asin((TANGGA.v0 + 0.03) / R), semen = cat(0x7f7972, 0.5, B.beton, 0.9)
  { const [m, n2] = c.sudut(kaki, g1), K = 40, baris = ([r, z]: Xy) => Array.from({ length: K + 1 }, (_, i): V3 => [...diBusur(m + ((n2 - m) * i) / K, r), z]); j.kisi(([[R, 0.02], [R - 0.4, 0.03], [PAVILIUN.alas, PAVILIUN.kaki]] as ReadonlyArray<Xy>).map(baris), semen) }
  const [s0, s1] = c.sudut(kaki + 0.06, 0.2); j.cincin(0, 0, 0.006, R - 0.36, R - 0.06, 30, cat(0x2a2825, 0.5, B.polos), s0, s1)
  for (let g = kaki + 0.06; g < 0.2; g += 0.0155) t.dalam(...c.p(...diBusur(g, R - 0.21)), c.s > 0 ? g : Math.PI - g, 0, () => t.rinci.kotak(-0.15, -0.022, 0.004, 0.15, 0.022, 0.016, beton, "k"))

  // tall succulents in dark troughs against the wall
  const lidah = [0x5f7a2c, 0x708838, 0x8c9a3f, 0x4d6426]
  for (const [g, banyak] of [[-0.17, 3], [-0.37, 1]] as const) t.dalam(...c.p(...diBusur(g, R - 0.3)), (c.s > 0 ? g : Math.PI - g) + Math.PI / 2, 0, () => {
    j.kotak(-0.17 * banyak, -0.15, 0, 0.17 * banyak, 0.15, 0.27, cat(0x2b2a29, 0.35, B.polos, 0.9), "k"); j.kotak(-0.17 * banyak + 0.03, -0.12, 0.2, 0.17 * banyak - 0.03, 0.12, 0.25, cat(0x3f3327, 0.3, B.tanah), "k")
    for (let k = 0; k < banyak; k++) {
      const x = (k - (banyak - 1) / 2) * 0.3, H = 1.15 + a() * 0.5, m = 3 + Math.floor(a() * 2)
      for (let e = 0; e < m; e++) { const h = (e / m) * TAU + a(), r = 0.05 + a() * 0.05, y0 = H * (0.55 + a() * 0.45); j.pipa([[x, 0, 0.22], [x + Math.cos(h) * r * 1.6, Math.sin(h) * r * 1.6, 0.4 + y0 * 0.3], [x + Math.cos(h) * r * 1.9, Math.sin(h) * r * 1.9, 0.25 + y0]], (i) => [0.03, 0.036, 0.026][i]!, 5, cat(lidah[Math.floor(a() * 4)]!, 0.15, B.polos, 0.8)) }
      t.roset(a, x, 0, 0.22 + H * 0.75, { n: 9, l: 0.3, lebar: 0.05, tegak: [1.2, 0.4], lengkung: 0.4, w: lidah })
    }
  })

  // the western well is roofed with pale sheets on white bars, all but its southern end; the eastern one stays open (satellite, 2024)
  if (c.s < 0) {
    const Z = SUMUR.kaca, r0 = PAVILIUN.bibir - 0.02, r1 = R + 0.02, m = 8, dari = 0.16, sampai = g1 - 0.01, rangka = cat(0xdcdcd6, 0.45, B.polos, 0.8), lembar = cat(0xc4beb4, 0.55, B.polos, 0.7), lengkung = (r: number, z: number) => { const [k0, k1] = c.sudut(dari, sampai); return Array.from({ length: 21 }, (_, i): V3 => [...diBusur(k0 + ((k1 - k0) * i) / 20, r), z]) }
    j.kisi([lengkung(r1, Z + 0.05), lengkung(r0, Z + 0.02)], lembar); j.kisi([lengkung(r0, Z + 0.012), lengkung(r1, Z + 0.042)], lembar)
    for (let i = 0; i <= m; i++) { const g = dari + ((sampai - dari) * i) / m; c.balok(j, [...diBusur(g, r0), Z + 0.03], [...diBusur(g, r1), Z + 0.06], 0.045, 0.05, rangka) }
    for (const r of [r0 + 0.04, 7.52, r1 - 0.04]) for (let i = 0; i < 16; i++) { const g = dari + ((sampai - dari) * i) / 16, h = dari + ((sampai - dari) * (i + 1)) / 16; c.balok(j, [...diBusur(g, r), Z], [...diBusur(h, r), Z], 0.045, 0.06, rangka) }
  }

  // the rail round the well: from the head of the stairs along the curve, then in to the roof's edge
  const naikan = (g: number, r: number): V3 => c.p3(...diBusur(g, r), ATAS + 0.09), jalur = Array.from({ length: 13 }, (_, i) => naikan((g1 * i) / 12, 8.12))
  pagarJeruji(t, jalur); pagarJeruji(t, [naikan(g1, 8.12), naikan(g1, PAVILIUN.bibir + 0.1)])
  const [x, y] = petaAlun(...c.p(...diBusur(0.4, 7.5))); l.terang(x, y, ALUN.alas + 3, 6, 0.45, 0xfff0d6)
}

// ---------------------------------------------------------------- the ramp behind the white wall, the wide steps to the deck
function tanjakan(c: Cermin) {
  const { t } = c, j = t.kulit, [a0, a1] = TANJAKAN.luar, [b0, b1] = TANJAKAN.dalam, S = TANJAKAN.bordes, V = -2.8, U1 = TANJAKAN.kaki, E = TANJAKAN.ujung + 0.15, D = UNDAK_DEK.v0, lantaiCat = cat(0x9a958a, 0.6, B.beton), H = 2.2, R = 0.95
  const lajur = (U: number, W: number, v0: number, z0: number, v1: number, z1: number) => c.bidang(j, [[U, v0, z0], [W, v0, z0], [W, v1, z1], [U, v1, z1]], lantaiCat)
  lajur(a0, a1, S, H, V, ATAS); lajur(a0, b1, E, H, S, H); lajur(b0, b1, S, H, -1.5, R); c.kotak(j, a0, V, 3, b0, PUNCAK, ATAS, lantaiCat, "kb")
  // the white kerb between the lanes follows the upper one down
  const kepala = (v: number) => antara(v, S, V, H, ATAS)
  c.bidang(j, [[b0, S, 0.6], [b0, V, 0.6], [b0, V, kepala(V) + 0.07], [b0, S, H + 0.07]], putih); c.bidang(j, [[a1, V, kepala(V) - 0.02], [a1, S, H - 0.02], [a1, S, H + 0.07], [a1, V, kepala(V) + 0.07]], putih); c.bidang(j, [[a1, S, H + 0.07], [b0, S, H + 0.07], [b0, V, ATAS + 0.07], [a1, V, ATAS + 0.07]], putihBibir); c.kotak(j, a1, S - 0.02, H - 0.05, b0, S, H + 0.07, putih, "kna")
  // its inner side is the clad wall of the deck, lined white up to the parapet
  c.kotak(j, b1, E, -0.1, U1, -0.6, 2.24, putih, "kst")
  // where the lower lane goes under the wide steps: a dark opening with a door
  c.kotak(j, b0 - 0.12, -1.5, 0.3, U1, -1.42, 3.2, putih, "kan"); c.kotak(j, b0 + 0.08, -1.53, R, b1 - 0.06, -1.49, 3, cat(0x2d2b2a, 0.3, B.polos, 0.8), "kn"); c.poligon(j, [[b0 - 0.12, D], [UNDAK_DEK.u1, D], [UNDAK_DEK.u1, -1.42], [b0 - 0.12, -1.42]], 3.2, cat(0xc9c4b8, 0.5), true)
  c.bidang(j, [[b0, V, 0.6], [b0, -1.5, 0.6], [b0, -1.5, 3.2], [b0, V, 3.2]], putih)
  // chairs are stacked in the corner of box and stone wall on the west side
  if (c.s < 0) for (let k = 0; k < 6; k++) t.dalam(...c.p(14.08, TANJAKAN.ujung - 0.3), 0.1, 0.42 + k * 0.085, () => { const w = cat(0x2a2624, 0.3, B.polos, 0.8); t.rinci.kotak(-0.21, -0.2, 0, 0.21, 0.2, 0.03, w, ""); t.rinci.kotak(-0.2, 0.18, 0.04, 0.2, 0.21, 0.42, w, ""); if (k === 0) for (const p of [-0.19, 0.19]) for (const q of [-0.18, 0.18]) t.rinci.kotak(p - 0.013, q - 0.013, -0.42, p + 0.013, q + 0.013, 0, w, "ak") })

  // rails: one on the outer wall and round the landing, one between the lanes
  const o = TANGGA.luar + 0.07, e = TANJAKAN.ujung + 0.07
  c.terali([[o, PUNCAK - 0.06, 3.47], [o, -1.86, 3.44], [o, -2.8, 3.27], [o, -3.68, 3.11], [o, -8.05, 2.21], [o, e, 2.17], [U1 - 0.06, e, 2.17]], pipa, PIPA, 1.6)
  c.terali([[13.2, V + 0.05, 3.27], [13.2, -4.2, 2.93], [13.2, S, 2.2], [13.2, -8.4, 2.15]], pipa, [0.8, 0.56, 0.32], 1.6)
}

/** Tujuh anak tangga sepanjang muka dek; ujung selatan dan utaranya ditutup tembok miring. */
function undakanDek(c: Cermin) {
  const { t } = c, j = t.kulit, { u0, u1, v0, v1, injak, naik, n } = UNDAK_DEK, pucat = cat(0xd3cfc3, 0.5)
  for (let k = 0; k < n; k++) {
    const U = u0 + k * injak, z = ATAS + k * naik, W = Math.min(u1, U + injak)
    c.bidang(j, [[U, v1, z - (k ? 0 : 0.05)], [U, v0, z - (k ? 0 : 0.05)], [U, v0, z + naik], [U, v1, z + naik]], tegakTeras)
    c.poligon(j, [[U, v0], [U + 0.05, v0], [U + 0.05, v1], [U, v1]], z + naik, bibirTeras); if (W > U + 0.06) c.poligon(j, [[U + 0.05, v0], [W, v0], [W, v1], [U + 0.05, v1]], z + naik, injakTeras)
  }
  for (const [p, q] of [[v0 - 0.16, v0], [v1, v1 + 0.16]] as const) {
    const muka: ReadonlyArray<Xy> = [[u0 - 0.1, 3.3], [u1, 3.3], [u1, TINGGI.dek + 0.12], [u0 + 0.12, ATAS + 0.16], [u0 - 0.1, ATAS + 0.16]]
    c.bidang(j, muka.map(([U, z]): V3 => [U, p, z]), pucat); c.bidang(j, [...muka].reverse().map(([U, z]): V3 => [U, q, z]), pucat)
    c.bidang(j, [[u0 + 0.12, p, ATAS + 0.16], [u1, p, TINGGI.dek + 0.12], [u1, q, TINGGI.dek + 0.12], [u0 + 0.12, q, ATAS + 0.16]], putihBibir); c.kotak(j, u0 - 0.1, p, 3.3, u0 + 0.12, q, ATAS + 0.16, pucat, "ksnt")
    c.terali([[u0 - 0.05, (p + q) / 2, ATAS + 0.14], [u0 + 0.12, (p + q) / 2, ATAS + 0.18], [u1 + 0.05, (p + q) / 2, TINGGI.dek + 0.12]], pipa, [0.86, 0.6, 0.34], 1.3)
  }
}

// ---------------------------------------------------------------- slanting steps, terrace, second flight
/** Muka tegak mengikuti garis; luarnya di kanan arah jalannya (sisi timur). */
const pita = (c: Cermin, g: ReadonlyArray<Xy>, z0: number, z1: number, w: Cat) => { for (let i = 0; i + 1 < g.length; i++) { const p = g[i]!, q = g[i + 1]!; c.bidang(c.t.kulit, [[...p, z0], [...q, z0], [...q, z1], [...p, z1]], w) } }
const jalur = (c: Cermin, luar: ReadonlyArray<Xy>, dalam: ReadonlyArray<Xy>, z: number, w: Cat) => { for (let i = 0; i + 1 < luar.length; i++) { const p = luar[i]!, q = luar[i + 1]!, r = dalam[i + 1]!, s = dalam[i]!; c.bidang(c.t.kulit, [[...p, z], [...q, z], [...r, z], [...s, z]], w) } }

function undakanTeras(c: Cermin) {
  const { injak, naik, n, ujung } = UNDAK, j = c.t.kulit
  for (let k = 0; k < n; k++) {
    const d = k * injak, z = (k + 1) * naik, A = garisUndak(d), M = garisUndak(d + 0.055), D = garisUndak(d + (k === n - 1 ? 0.22 : injak + 0.01)), U = A[A.length - 1]![0]
    pita(c, A, k === 0 ? -0.1 : z - naik - 0.02, z, tegakTeras); jalur(c, A, M, z, bibirTeras); jalur(c, M, D, z, injakTeras)
    // the open southern end
    c.bidang(j, [[U, ujung, -0.1], [Math.max(U + injak, 6.5), ujung, -0.1], [Math.max(U + injak, 6.5), ujung, z], [U, ujung, z]], tegakTeras)
  }
  // seven more, straight, up to the level of the gardens; a paved strip along their head
  const { u, injak: e, naik: h, n: m, v1 } = UNDAK2, v0 = (c.s > 0 ? TRIBUN.vTimur : TRIBUN.vBarat) - 0.02
  for (let k = 0; k < m; k++) {
    const U = u + k * e, z = TINGGI.teras + k * h
    c.bidang(j, [[U, v1, z - 0.08], [U, v0, z - 0.08], [U, v0, z + h], [U, v1, z + h]], tegakTeras)
    c.poligon(j, [[U, v0], [U + 0.055, v0], [U + 0.055, v1], [U, v1]], z + h, bibirTeras); c.poligon(j, [[U + 0.055, v0], [U + e, v0], [U + e, v1], [U + 0.055, v1]], z + h, injakTeras)
  }
  c.kotak(j, u + m * e, v0, 1.2, 26.7, v1, TINGGI.atas, cat(0x8f897c, 0.6, B.beton), "kb")
}

/** Teras bawah: rumput dengan lempeng-lempeng beton panjang yang disusun seperti batu bata sejajar undakannya. */
function teras(c: Cermin, l: Lahan, a: () => number) {
  const Z = TINGGI.teras, d0 = (UNDAK.n - 1) * UNDAK.injak + 0.2, tepi = garisUndak(d0), S = c.s > 0 ? TRIBUN.vTimur : TRIBUN.vBarat, U = UNDAK2.u
  l.muka.di(ALUN.x, ALUN.y, ALUN.arah, ALUN.alas)
  c.poligon(l.muka, [...tepi, [TRIBUN.u0 + 0.1, UNDAK.ujung], [TRIBUN.u0 + 0.1, S], [U + 0.05, S], [U + 0.05, -10.3]], Z, { b: B.rumput, w: HIJAU })
  const { a: A, e: E, n: N } = KAKI_LENGKUNG, j = c.t.kulit, titik = (s: number, d: number): Xy => [A[0] + E[0] * s + N[0] * d, A[1] + E[1] * s + N[1] * d], w = [0xbab4a4, 0xb0aa9a, 0xc3bdae, 0xa7a091]
  const bebas = ([p, q]: Xy) => q < -10.45 && q > S + 0.3 && p < U - 0.15 && Math.hypot(p - 7.6, q + 18.9) > 3.1
  for (let r = 0; r < 12; r++) for (let s = -9 + (r % 2 ? 0.95 : 0); s < 15; s += 1.9) {
    const d = d0 + 0.32 + r * 0.62, L = 1.62 + a() * 0.08, p = [titik(s, d), titik(s + L, d), titik(s + L, d + 0.42), titik(s, d + 0.42)]
    if (!p.every(bebas) || a() < 0.03 + r * 0.02) continue
    const z = Z + 0.025 + a() * 0.02, W = cat(w[Math.floor(a() * 4)]!, 0.6, B.beton)
    c.poligon(j, p, z, W); for (let i = 0; i < 4; i++) { const m = p[i]!, n = p[(i + 1) % 4]!; c.bidang(j, [[...m, Z - 0.05], [...n, Z - 0.05], [...n, z], [...m, z]], W) }
  }
}

/** Halaman cekung di muka basemen, tembok putih di sekelilingnya, dan undakan lebar yang menyeberanginya dari dek. */
function halamanCekung(c: Cermin, l: Lahan) {
  const { t } = c, j = t.kulit, { u0, u1, v0, v1 } = YARD, F = TINGGI.halaman, timur = c.s > 0, P = 3.0, b = seeded(timur ? 77 : 78), W0 = 44.65, W1 = 50.65
  c.poligon(j, [[u0 + 0.2, v0 + 0.15], [u1 - 0.15, v0 + 0.15], [u1 - 0.15, -7.55], [u0 + 0.2, -7.55]], F, cat(0x8b867c, 0.7, B.beton))
  // the wall towards the plaza: one height in the east, stepped down beside the building in the west
  if (timur) { c.kotak(j, u0, v0, 0.8, u0 + 0.25, v1, 3.05, putih, "ka"); c.kotak(j, u0 - 0.01, v0 - 0.01, 3.04, u0 + 0.26, v1, 3.07, putihBibir, "k"); c.kotak(t.rinci, u0 - 0.003, v0, 2.24, u0, v1, 2.262, cat(0x8c887d, 0.7), "tsnak") }
  else { c.kotak(j, u0, -12.5, 0.8, u0 + 0.25, v1, 2.24, putih, "k"); c.kotak(j, u0, v0, 0.8, u0 + 0.25, -12.5, 2.97, putih, "k") }
  c.sisi([u0, v1], [u0, v0], (L) => lelehan(t, b, 0, L, 0, timur ? 3.03 : 2.2, 1.6, 0xbbb7aa))
  for (const [p, q] of [[u0 + 0.25, W0], [W1, u1]] as const) { c.kotak(j, p, v0, 0.7, q, v0 + 0.2, P, putih, "ka"); c.kotak(j, p, v0 - 0.012, P - 0.01, q, v0 + 0.212, P + 0.02, putihBibir, "k") }
  c.kotak(j, u1 - 0.2, v0, 0.7, u1, v1, P, putih, "k"); c.sisi([u0 + 0.25, v0], [W0, v0], (L) => lelehan(t, b, 0, L, 0, P - 0.02, 0.9, 0xbbb7aa))
  // fifteen steps from the deck to the path behind the gardens
  const n = 15, h = (TINGGI.dek - TINGGI.atas) / n, e = 0.3
  for (let k = 0; k < n; k++) { const v = v1 - k * e, z = TINGGI.dek - (k + 1) * h; c.kotak(j, W0 + 0.15, v - e - (k === n - 1 ? 0.15 : 0), z - 0.22, W1 - 0.15, v, z, tegakTeras, "abt"); c.poligon(j, [[W0 + 0.15, v - e - (k === n - 1 ? 0.15 : 0)], [W1 - 0.15, v - e - (k === n - 1 ? 0.15 : 0)], [W1 - 0.15, v], [W0 + 0.15, v]], z, cat(0x8f897b, 0.55, B.andesit)) }
  for (const U of [W0 + 0.09, W1 - 0.09]) { c.balok(j, [U, v1 + 0.05, TINGGI.dek - 0.06], [U, v0 - 0.02, TINGGI.atas + 0.04], 0.18, 0.62, putih); c.terali([[U, v1, TINGGI.dek + 0.22], [U, v0 + 0.05, TINGGI.atas + 0.36]], pipa, PIPA, 1.5) }
  if (timur) return
  // two flat white canopies over the path, a hydrant by the head of the steps
  for (const [x0, y0, x1, y1] of [[-58.3, -23.2, -53.6, -18.8], [-40.8, -22.2, -35.7, -18.3]] as const) {
    const m = l.t.di((x0 + x1) / 2, (y0 + y1) / 2, ALUN.arah, ALUN.alas), X = (x1 - x0) / 2, Y = (y1 - y0) / 2, z = TINGGI.atas + 2.75
    m.kulit.kotak(-X, -Y, z, X, Y, z + 0.18, putihBibir, ""); m.kulit.kotak(-X, -Y, z + 0.18, X, Y, z + 0.26, putih, "ak"); for (const p of [-1, 1]) for (const q of [-1, 1]) m.kulit.silinder(p * (X - 0.4), q * (Y - 0.4), 0.8, z, 0.09, 0.09, 12, putih, false)
  }
  const [x, y] = petaAlun(-29.4, -15.35); hidran(l, x, y, 0.5)
  bingkai(l)
}

// ---------------------------------------------------------------- planters with the great trees
function bakPohon(c: Cermin, a: () => number) {
  const { t } = c, j = t.kulit, R = c.ring(BAK), batu: Cat = { b: B.batualam, w: c.s > 0 ? 0x8d8069 : 0x837765, k: 0.45, r: 1.05 }, semen = cat(0xa79f8c, 0.7, B.beton), n = R.length
  const px = R.reduce((p, q) => p + q[0], 0) / n, py = R.reduce((p, q) => p + q[1], 0) / n, ke = (k: number): Array<Xy> => R.map(([x, y]) => [px + (x - px) * k, py + (y - py) * k])
  t.tembok(R, -0.12, BIBIR_BAK, batu); const D = ke(0.9)
  for (let i = 0; i < n; i++) { const p = R[i]!, q = R[(i + 1) % n]!, r = D[(i + 1) % n]!, s = D[i]!; j.bidang([[...p, BIBIR_BAK], [...q, BIBIR_BAK], [...r, BIBIR_BAK + 0.01], [...s, BIBIR_BAK + 0.01]], semen) }
  // a mound of bright creeping plants, brimming over the rim
  const tinggi = (k: number) => BIBIR_BAK - 0.04 + 0.36 * (1 - k * k), baris = [0.93, 0.75, 0.5, 0.25, 0.04].map((k) => { const r = ke(k); return [...r, r[0]!].map(([x, y]): V3 => [x, y, tinggi(k)]) })
  j.kisi(baris, cat(0x23301a, 0.6, B.tanah, 1.4))
  const hijau = [0x458f0c, 0x52a412, 0x357609, 0x63b51c]
  for (let i = 0; i < 1500; i++) {
    const k = Math.sqrt(a()) * 0.985, e = a() * n, m = Math.floor(e), p = R[m]!, q = R[(m + 1) % n]!, f = e - m, X = p[0] + (q[0] - p[0]) * f, Y = p[1] + (q[1] - p[1]) * f, x = px + (X - px) * k, y = py + (Y - py) * k, g = a() * TAU, luar = k > 0.9 ? 0.5 : 0
    const ux = (x - px) / (Math.hypot(x - px, y - py) || 1), uy = (y - py) / (Math.hypot(x - px, y - py) || 1)
    tulisKartu(t.daun, { c: [x, y, tinggi(Math.min(k, 0.95)) + 0.05 + a() * 0.05], hadap: [Math.cos(g) * 0.45 + ux * luar, Math.sin(g) * 0.45 + uy * luar, 0.85], pusat: [px, py, BIBIR_BAK - 1.2], s: 0.15 + a() * 0.06, putar: a() * TAU, lapis: "kacang", w: hijau[Math.floor(a() * 4)]!, dalam: a() * 0.25, lentur: 0.25 }, 1, false, a())
  }
}

// ---------------------------------------------------------------- paving
/** Tepi pelataran bawah di v: tembok putih, tembok batu, lalu kaki undakan miring sampai garis Boulevard. */
function tepiPelataran(v: number): number {
  const { a, p, pusat, r } = KAKI_LENGKUNG
  if (v > TANJAKAN.ujung) return TANGGA.luar
  if (v > a[1]) return 14.4
  if (v > p[1]) return antara(v, a[1], p[1], a[0], p[0])
  return v > pusat[1] ? pusat[0] - Math.sqrt(r * r - (v - pusat[1]) ** 2) : pusat[0] - r
}

function lantai(l: Lahan, a: () => number) {
  const F = BINGKAI_ALUN, garis = Array.from({ length: 23 }, (_, i) => (i - 11) * 1.38)
  petakKubus(l, F, garis, -24.35, TANGGA.v0 + 0.1, 41, { w: 0x8f897e, k: 0.38, lapis: "andesit", kiri: (v) => -tepiPelataran(v), kanan: tepiPelataran })
  // the smooth ring before the door reaches a hand's breadth past the foot of the stairs, and rises a little to the plinth
  { const t = bingkai(l), R = 7.92, g = Math.acos(-(TANGGA.v0 + 0.12) / R), K = 26, m = -Math.PI / 2 - g, semen = cat(0x7f7972, 0.5, B.beton, 0.9); t.kulit.kisi([[R, 0.012], [PAVILIUN.alas, PAVILIUN.kaki]].map(([r, z]) => Array.from({ length: K + 1 }, (_, i): V3 => [...diBusur(m + (2 * g * i) / K, r!), z!])), semen) }
  // behind the foot of the stairs the ring, the tiles and the first riser leave a corner open: a skirting of cement closes it
  { const t = bingkai(l); for (const s of [-1, 1]) t.kulit.poligon([[s * 3.3 - 1, -7.72], [s * 3.3 + 1, -7.72], [s * 3.3 + 1, -7.1], [s * 3.3 - 1, -7.1]], -0.004, cat(0x7f7972, 0.5, B.beton, 0.9)) }
  // tactile tiles: two lines carried on from the Boulevard, one across from ramp to ramp, one to the door
  const V = -10.09
  for (const s of [-1, 1]) pemandu(l, F, [s * 1.21, -24.35], [s * 1.21, V - 0.15], "andesit")
  pemandu(l, F, [-13.6, V], [13.6, V], "andesit"); pemandu(l, F, [0, V + 0.15], [0, -7.95], "andesit"); saluran(l, -9.66, -11.6, 11.6, 520)
  // the line to the door ends in a cross strip at the foot of the plinth
  const t = bingkai(l), oker = cat(0xa06f3a, 0.5, B.beton); t.kulit.balok([0, -7.95, 0.02], [0, -7.12, 0.082], 0.3, 0.012, oker); t.kulit.balok([-0.7, -7, 0.082], [0.7, -7, 0.082], 0.3, 0.012, oker)
  for (const [u, v] of [[4.35, -18.1], [8.3, -9.05], [-6.1, -12.6]] as const) { t.kulit.cakram(u, v, 0.012, 0.31, 24, cat(0x4a4744, 0.5, B.polos, 0.9, 0.3)); t.rinci.cincin(u, v, 0.014, 0.31, 0.37, 24, cat(0x86807a, 0.6, B.beton)) }

  // upper plaza: the same small stones, browner, round the wells and up to the road
  const atas = { w: 0x7f776b, k: 0.45, lapis: "andesit" as const }, r = SUMUR.r1 + 0.19, u = SUMUR.ujung, batas = Math.sin(u) * r, dalam = PAVILIUN.bibir, U1 = 14.4
  petakKubus(l, F, garis, batas, 18.6, 43, { ...atas, kiri: () => -U1, kanan: () => U1 })
  petakKubus(l, F, garis, PUNCAK, batas, 44, { ...atas, kiri: (v) => Math.sqrt(Math.max(0, r * r - v * v)), kanan: (v) => (v < UNDAK_DEK.v1 ? UNDAK_DEK.u0 : U1) }); petakKubus(l, F, garis, PUNCAK, batas, 45, { ...atas, kiri: (v) => (v < UNDAK_DEK.v1 ? -UNDAK_DEK.u0 : -U1), kanan: (v) => -Math.sqrt(Math.max(0, r * r - v * v)) })
  const miring = Math.tan(Math.PI / 2 - u); petakKubus(l, F, garis, Math.sin(u) * dalam, batas, 46, { ...atas, kiri: (v) => (v > dalam ? -miring * v : -miring * v), kanan: (v) => (v > dalam ? miring * v : -Math.sqrt(Math.max(0, dalam * dalam - v * v))) })
  petakKubus(l, F, garis, Math.sin(u) * dalam, dalam, 47, { ...atas, kiri: (v) => Math.sqrt(Math.max(0, dalam * dalam - v * v)), kanan: (v) => miring * v })
  // the round conifers at the two northern corners stand in beds of bare earth with a low kerb
  for (const [U, v, q] of [[12.5, 12.1, 1.15], [-13.2, 12.1, 1.35]] as const) {
    const m = bingkai(l); m.kulit.silinder(U, v, ATAS - 0.1, ATAS + 0.13, q + 0.14, q + 0.14, 28, beton, false); m.kulit.cincin(U, v, ATAS + 0.13, q, q + 0.14, 28, beton); m.kulit.cakram(U, v, ATAS + 0.09, q, 28, cat(0x57462f, 0.3, B.serasah))
  }

  // the first pair of the Boulevard's lamps stands in the court
  for (const s of [-1, 1] as const) { const [x, y] = F.p(s * 2.9, -18); lampuPoros(l, x, y, ALUN.arah + (s < 0 ? 0 : Math.PI), 1, s < 0 ? -1 : 1) }
  // leaves drift into the corners
  daunGugur(l, 90, (b) => { const v = -23.5 + b() * 13, w = tepiPelataran(v) - 0.25; return F.p((b() < 0.5 ? -1 : 1) * (w - b() * b() * 6), v) }, 640)
  daunGugur(l, 60, (b) => F.p((b() < 0.5 ? -1 : 1) * (9 + b() * 3), 8 + b() * 9), 641)
  void a
}

/** Pohon di sekeliling alun-alun: x, y peta, jari-jari tajuk, tinggi, jenis. */
export const POHON_ALUN: ReadonlyArray<readonly [number, number, number, number, string, number?]> = ([
  // in the two planters
  [9.04, -19.36, 7, 19.5, "kaya", 0], [-8.76, -18.74, 6.8, 19, "kaya", 1],
  // on the terraces: a thin yellowing tree in the east, a clump of stems in the west
  [22.8, -19.1, 3.7, 8, "senja"], [-21.6, -17.6, 8.2, 13.5, "rumpun"],
  [33, -20, 5.6, 14, "rindang", 0], [-33.5, -20.8, 5.4, 13.5, "rindang", 2],
  // a round conifer and a royal palm at each corner of the upper plaza
  [14.2, 13.8, 2.7, 6.3, "udang"], [-14.9, 14, 3.4, 7.2, "udang"], [16.9, 14.6, 2.7, 14.5, "palem"], [-16.8, 16, 3, 19, "palem"]
] as ReadonlyArray<readonly [number, number, number, number, string, number?]>).map(([u, v, R, H, n, m]) => { const [x, y] = petaAlun(u, v); return m === undefined ? [x, y, R, H, n] : [x, y, R, H, n, m] })
/** Kawasan yang pohonnya ditata di atas (peta): x0, y0, x1, y1. */
export const TATA_ULANG_ALUN: readonly [number, number, number, number] = [-46, -31.5, 44, 10.8]
