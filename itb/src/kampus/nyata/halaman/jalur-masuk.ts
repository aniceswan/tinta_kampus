/**
 * Jalur masuk: dari lingkaran batu di penyeberangan sampai gerbang utara. Kansten beton membulat, garis tepi putih yang
 * mengikutinya, dua trotoar batu kubus dengan ubin pemandu, barisan tonggak, lampu, bangku balok biru-abu, tempat sampah
 * bertutup lipat dan keran minum, lalu simpang Jalan I di balik gerbang.
 *
 * Bingkainya poros kampus (boulevard.ts): u ke timur, v = y peta di sumbunya. Denah kanstennya sama dengan alat-itb/tapak.py;
 * letak bendanya dihitung dari dua foto 29 Juli 2025 (ITB Ganesha Campus IMG_20250729_170222 dan A2613-ITB-Gerbang_depan_3)
 * yang kameranya sudah dipecahkan. Sisi barat simpang dicerminkan dari sisi timurnya.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { ALUN } from "../alun.ts"
import { tulis } from "../huruf.ts"
import { B, type Cat, type V3 } from "../gedung/tukang.ts"
import { BIRU, bingkaiPoros, daunGugur, kerikilLepas, lampuPoros, pemandu, petakKubus, tonggak, TULIS } from "./boulevard.ts"
import type { Lahan } from "./lahan.ts"

const TAU = Math.PI * 2
/** Ubin pemandu di sini sudah kusam, hampir sewarna batunya. */
const UBIN = 0x6e5d4b, UBIN_MUDA = 0x84705a
const cat = (w: number, k = 0.3, b: number = B.polos, r = 1, m = 0, e = 0): Cat => ({ b, w, k, r, m, e })
export const POROS = bingkaiPoros()

/** Melengkungkan garis lewat titik-titiknya (Catmull-Rom); sama dengan `lengkung` di tapak.py. */
export function lengkung(p: ReadonlyArray<Xy>, n = 6): Array<Xy> {
  const q = [p[0]!, ...p, p[p.length - 1]!], o: Array<Xy> = []
  for (let i = 1; i < q.length - 2; i++) {
    const [a, b, c, d] = [q[i - 1]!, q[i]!, q[i + 1]!, q[i + 2]!], f = (k: 0 | 1, t: number) => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3)
    for (let k = 0; k < n; k++) o.push([f(0, k / n), f(1, k / n)])
  }
  return [...o, p[p.length - 1]!]
}

/** Tepi aspal jalur masuk (jarak dari sumbu, v) di barat dan timur: TB dan TT di tapak.py. */
const BARAT: ReadonlyArray<Xy> = [...lengkung([[3.42, -92], [3.42, -116.6], [3.62, -119.2], [4.32, -121.1], [4.9, -122.5], [5.5, -124], [5.9, -125.4]]), [5.9, -139.4], [5.2, -142.4], [4.8, -145.4]]
const TIMUR: ReadonlyArray<Xy> = [...lengkung([[3.42, -92], [3.42, -116.6], [3.62, -119.2], [4.32, -121.1], [4.9, -122.6], [5.3, -124], [5.5, -125.4]]), [5.5, -138.6], [5.0, -141.6], [4.75, -145.4]]
/** Jarak tepi aspal dari sumbu di garis v; s: −1 barat, 1 timur. */
export function tepiMasuk(s: 1 | -1, v: number): number {
  const g = s < 0 ? BARAT : TIMUR
  if (v >= g[0]![1]) return g[0]![0]
  for (let i = 0; i + 1 < g.length; i++) { const [u0, v0] = g[i]!, [u1, v1] = g[i + 1]!; if (v <= v0 && v >= v1) return u0 + ((u1 - u0) * (v0 - v)) / Math.max(1e-6, v0 - v1) }
  return g[g.length - 1]![0]
}

/** Potong garis jadi ruas yang panjangnya kira-kira `L`: titik-titik baru beserta jarak tempuhnya. */
function ruas(p: ReadonlyArray<Xy>, L: number): Array<Xy> {
  const o: Array<Xy> = [p[0]!]
  for (let i = 0; i + 1 < p.length; i++) { const a = p[i]!, b = p[i + 1]!, n = Math.max(1, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / L)); for (let k = 1; k <= n; k++) o.push([a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]) }
  return o
}
/** Geser garis peta ke kiri arah jalannya sejauh `d`. */
export function sisih(p: ReadonlyArray<Xy>, d: number): Array<Xy> {
  return p.map((q, i): Xy => { const a = p[Math.max(0, i - 1)]!, b = p[Math.min(p.length - 1, i + 1)]!, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [q[0] - ((b[1] - a[1]) / L) * d, q[1] + ((b[0] - a[0]) / L) * d] })
}

const PENAMPANG: ReadonlyArray<Xy> = [[-0.02, -0.08], [0, 0.06], [0.02, 0.118], [0.07, 0.152], [0.15, 0.17], [0.245, 0.168], [0.27, 0.14]]
/**
 * Kansten beton yang pundaknya membulat, dicor per batu 1 m di tepi aspal; trotoarnya di kiri arah garis bila `s` = 1.
 * Sebagian batunya masih menyimpan sisa cat putih.
 */
export function kansten(l: Lahan, p: ReadonlyArray<Xy>, s: 1 | -1, benih: number, o: { readonly w?: number; readonly pudar?: number } = {}) {
  const a = seeded(benih), q = ruas(p, 0.5), j = l.t.kulit, w = o.w ?? 0x7d776c
  l.t.di(0, 0, 0, 0)
  const titik = PENAMPANG.map(([d]) => sisih(q, s * d)), tinggi = q.map(([x, y]) => l.tanah.medan.tinggi(x, y))
  for (let i = 0; i + 1 < q.length; i += 2) {
    const n = Math.min(3, q.length - i), f = 0.86 + a() * 0.24, putih = a() < (o.pudar ?? 0.16), c = cat(((Math.min(255, Math.round(((w >> 16) & 255) * f)) << 16) | (Math.min(255, Math.round(((w >> 8) & 255) * f)) << 8) | Math.min(255, Math.round((w & 255) * f))), 0.75, B.beton, 1)
    j.kisi(PENAMPANG.map(([, h], k) => Array.from({ length: n }, (_, m): V3 => { const [x, y] = titik[k]![i + m]!; return [x, y, tinggi[i + m]! + h] })), (_, k) => (putih && k > 0 && k < 4 ? cat(0xb7b2a5, 0.85, B.beton) : c), s < 0)
    // the joint between two stones
    if (i > 0) { const [x0, y0] = titik[1]![i]!, [x1, y1] = titik[5]![i]!, z = tinggi[i]!; l.t.rinci.balok([x0, y0, z + 0.08], [x1, y1, z + 0.166], 0.012, 0.012, cat(0x3c3a35, 0.4), false, false) }
  }
}

/** Bak tanam berisi tanaman berdaun pita di ujung trotoar, di samping lidah landainya. */
function bakTanam(l: Lahan, s: 1 | -1) {
  const a = seeded(390 + s), F = POROS, u0 = s < 0 ? 6.62 : 6.42, tepi = cat(0x8f8a7e, 0.7, B.beton), t = l.t, p = [F.p(s * u0, -125.05), F.p(s * u0, -123.52), F.p(s * 11.6, -123.47)]
  t.di(0, 0, 0, 0)
  for (let i = 0; i + 1 < p.length; i++) { const [x0, y0] = p[i]!, [x1, y1] = p[i + 1]!, z = l.tanah.medan.tinggi(x0, y0); t.kulit.balok([x0, y0, z + 0.1], [x1, y1, l.tanah.medan.tinggi(x1, y1) + 0.1], 0.1, 0.18, tepi) }
  for (let i = 0; i < 11; i++) { const [x, y] = F.p(s * (u0 + 0.35 + i * 0.42 + a() * 0.2), -124 - a() * 0.75); t.roset(a, x, y, l.tanah.medan.tinggi(x, y) + 0.06, { n: 24 + Math.floor(a() * 10), l: 0.55 + a() * 0.35, lebar: 0.032, tegak: [1.4, 0.4], lengkung: 1.0, w: [0x5f7a50, 0x7c9468, 0x4e6844] }) }
}

/** Tepi rata: pelat beton gelap selebar 14 cm, sejajar lantai di belakangnya. */
function tepiRata(l: Lahan, p: ReadonlyArray<Xy>, s: 1 | -1) {
  const q = ruas(p, 1), T: ReadonlyArray<Xy> = [[-0.01, -0.05], [0, 0.012], [0.02, 0.026], [0.15, 0.028]], garis = T.map(([d]) => sisih(q, s * d))
  l.t.di(0, 0, 0, 0); l.t.kulit.kisi(T.map(([, h], k) => garis[k]!.map(([x, y]): V3 => [x, y, l.tanah.medan.tinggi(x, y) + h])), cat(0x55524c, 0.6, B.beton), s < 0)
}

/** Tempat sampah kembar 95 cm: badan berpinggang, separuh bawahnya dua pintu biru, tutupnya terlipat membentuk V. Muka −y. */
export function tempatSampah(l: Lahan, x: number, y: number, arah: number) {
  const t = l.di(x, y, arah), j = t.kulit, tua = cat(TULIS, 0.25, B.polos, 0.7, 0.15), pucat = cat(0x8f979e, 0.3, B.polos, 0.75, 0.1), biru = cat(BIRU, 0.18, B.polos, 0.5), hitam = cat(0x14161b, 0.2)
  // half length and half width of the body at the foot, the waist and the rim
  const K = [[0.45, 0.17, 0.03], [0.4, 0.145, 0.56], [0.47, 0.175, 0.95]] as const, LIPAT = 0.105
  j.kotak(-0.4, -0.13, -0.05, 0.4, 0.13, 0.04, hitam, "k")
  for (let i = 0; i < 2; i++) {
    const [a0, b0, z0] = K[i]!, [a1, b1, z1] = K[i + 1]!, atas = i === 1
    for (const f of [0, 1]) t.dalam(0, 0, f * Math.PI, 0, () => {
      // each long face is two doors with a dark gap between them; the upper pair ends in the folded lid
      const zt = (u: number) => (atas ? z1 - LIPAT * (1 - Math.abs(u) / a1) : z1)
      for (const s of [-1, 1]) { const P = (u: number, a: number, b: number, z: number): V3 => [s * u * a, -b, z], q: Array<V3> = [P(0.035, a0, b0, z0), P(1, a0, b0, z0), P(1, a1, b1, zt(a1)), P(0.035, a1, b1, zt(0.035 * a1))]; j.bidang(s > 0 ? q : q.reverse(), atas ? tua : biru) }
      j.bidang([[-0.035 * a0, -b0 + 0.008, z0], [0.035 * a0, -b0 + 0.008, z0], [0.035 * a1, -b1 + 0.008, zt(0)], [-0.035 * a1, -b1 + 0.008, zt(0)]], hitam)
      if (!atas) for (const [s, w] of [[-1, 0x4fae62], [1, 0xc8553d]] as const) { t.rinci.dalam(s * 0.2, -0.166, 0.34, 0.05, 14, cat(0xdfe3e6, 0.2, B.polos, 0.7), 0); t.rinci.dalam(s * 0.2, -0.169, 0.34, 0.036, 12, cat(w, 0.2, B.polos, 0.7), 0) }
    })
    for (const f of [-1, 1]) t.dalam(0, 0, (f * Math.PI) / 2, 0, () => j.bidang([[-b0, -a0, z0], [b0, -a0, z0], [b1, -a1, z1], [-b1, -a1, z1]], atas ? tua : pucat))
  }
  // the lid: two leaves falling to the middle, their rims painted white
  const [a, b, z] = K[2], putih = cat(0xd9dad6, 0.35, B.polos, 0.7)
  for (const s of [-1, 1]) { const q: Array<V3> = [[0, -b, z - LIPAT], [s * a, -b, z], [s * a, b, z], [0, b, z - LIPAT]]; j.bidang(s > 0 ? q : q.reverse(), putih); t.rinci.kotak(s * a - 0.012, -b, z, s * a + 0.012, b, z + 0.016, putih, "") }
}

/** Bangku tiga balok yang sambungannya miring: abu, biru lebih tinggi, abu. Panjangnya 2,3 m, muka −y. */
export function bangkuBalok(l: Lahan, x: number, y: number, arah: number) {
  const t = l.di(x, y, arah), j = t.kulit, abu = cat(0x92948f, 0.35, B.plester, 0.9), biru = cat(BIRU, 0.2, B.polos, 0.55), putih = cat(0xdcdcd6, 0.3, B.polos, 0.75)
  // front outline: left and right at the foot, left and right at the seat, height, front and back
  for (const [p0, p1, q0, q1, h, m, n, c] of [[-1.12, -0.34, -1.15, -0.46, 0.45, -0.24, 0.22, abu], [-0.4, 0.25, -0.44, 0.56, 0.54, -0.18, 0.26, biru], [0.16, 0.96, 0.56, 1.16, 0.47, -0.22, 0.22, abu]] as const) {
    const z0 = 0.05
    j.bidang([[p0, m, z0], [p1, m, z0], [q1, m, h], [q0, m, h]], c); j.bidang([[p1, n, z0], [p0, n, z0], [q0, n, h], [q1, n, h]], c)
    j.bidang([[p0, n, z0], [p0, m, z0], [q0, m, h], [q0, n, h]], c); j.bidang([[p1, m, z0], [p1, n, z0], [q1, n, h], [q1, m, h]], c); j.bidang([[q0, m, h], [q1, m, h], [q1, n, h], [q0, n, h]], { ...c, w: c === biru ? 0x2f5cb0 : 0xa7a9a3 })
    t.rinci.kotak(q0, m - 0.004, h - 0.035, q1, m + 0.03, h + 0.006, putih, "nk"); t.rinci.kotak(p0 + 0.08, m + 0.06, -0.04, p1 - 0.08, n - 0.06, z0, cat(0x1b1c1f, 0.2), "ka")
  }
}

/** Keran minum: kepala kotak yang melebar ke atas di kaki miring, dengan leher angsa krom. Muka −y, kakinya melandai ke +x. */
export function keranMinum(l: Lahan, x: number, y: number, arah: number) {
  const t = l.di(x, y, arah), j = t.kulit, abu = cat(0x8d9090, 0.35, B.plester, 0.9), tua = cat(0x4a4f56, 0.3, B.plester, 0.9), pucat = cat(0xb4c0c8, 0.3, B.plester, 0.85), krom = cat(0xcfd3d6, 0.05, B.polos, 0.3, 0.95)
  const m = -0.17, n = 0.17, P: ReadonlyArray<Xy> = [[-0.2, -0.05], [0.42, -0.05], [0.06, 0.66], [-0.2, 0.66]]
  j.bidang(P.map(([u, z]): V3 => [u, m, z]), abu); j.bidang([...P].reverse().map(([u, z]): V3 => [u, n, z]), abu); j.bidang([[-0.2, n, -0.05], [-0.2, m, -0.05], [-0.2, m, 0.66], [-0.2, n, 0.66]], tua); j.bidang([[0.42, m, -0.05], [0.42, n, -0.05], [0.06, n, 0.66], [0.06, m, 0.66]], pucat)
  const a = [-0.22, m - 0.02, 0.12, n + 0.02] as const, b = [-0.24, m - 0.05, 0.26, n + 0.05] as const, z0 = 0.66, z1 = 0.86
  const r = (q: readonly [number, number, number, number], z: number): Array<V3> => [[q[0], q[1], z], [q[2], q[1], z], [q[2], q[3], z], [q[0], q[3], z]], A = r(a, z0), C = r(b, z1)
  for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; j.bidang([A[i]!, A[k]!, C[k]!, C[i]!], i === 3 ? tua : abu) }
  j.bidang([...A].reverse(), tua); j.bidang(C, cat(0xa9abab, 0.3, B.polos, 0.5, 0.4)); t.rinci.cakram(0.08, 0, z1 + 0.002, 0.09, 16, cat(0x55595c, 0.2, B.polos, 0.4, 0.7))
  t.rinci.pipa(Array.from({ length: 9 }, (_, i): V3 => { const g = Math.PI - (i / 8) * Math.PI * 1.12; return [-0.06 + 0.1 * Math.cos(g), 0, z1 + 0.13 + 0.1 * Math.sin(g)] }), 0.011, 8, krom); t.rinci.silinder(-0.16, 0, z1, z1 + 0.13, 0.013, 0.012, 8, krom)
}

/** Tutup lubang besi cor bertuliskan melingkar, di dalam gelang beton. */
export function tutupLubang(l: Lahan, x: number, y: number, r: number, teks: string, arah = 0) {
  const o = { lapis: "trotoar" as const }, t = l.t, besi = cat(0x33352f, 0.45, B.polos, 0.75, 0.45), garis = cat(0xc9c8c0, 0.45, B.polos, 0.9)
  const ring = (R: number, n = 28): Array<Xy> => Array.from({ length: n }, (_, i): Xy => [x + Math.cos((i / n) * TAU) * R, y + Math.sin((i / n) * TAU) * R])
  l.hampar(ring(r * 1.34), cat(0x8d887d, 0.6, B.beton), { ...o, dz: 0.012 }); l.hampar(ring(r), besi, { ...o, dz: 0.016 })
  for (const k of [0.97, 0.66]) l.busur(x, y, r * k, 0.014, cat(0x6d6e66, 0.4, B.polos, 0.7, 0.5), 0, TAU, { ...o, dz: 0.019 })
  for (let i = -3; i <= 3; i++) { const h = Math.sqrt(1 - (i / 4) ** 2) * r * 0.62; l.garis([[x + (i / 4) * r * 0.62, y - h], [x + (i / 4) * r * 0.62, y + h]], 0.012, cat(0x55574f, 0.4, B.polos, 0.7, 0.5), null, { ...o, dz: 0.0185 }) }
  // raised letters round the rim
  const z = l.z(x, y) + 0.02
  for (let i = 0; i < teks.length; i++) {
    if (teks[i] === " ") continue
    const g = arah + Math.PI / 2 - (i - (teks.length - 1) / 2) * 0.27, c = Math.cos(g), s = Math.sin(g), R = r * 0.745, w = 0.045
    // letters lie flat on the lid: four strokes stand for each
    t.di(x + c * R, y + s * R, g - Math.PI / 2, z)
    for (const [a0, b0, a1, b1] of (GORES[teks.charCodeAt(i) % GORES.length]!)) t.rinci.balok([a0 * w, b0 * w, 0], [a1 * w, b1 * w, 0], 0.011, 0.004, garis, false)
  }
  t.di(0, 0, 0, 0)
}
const GORES: ReadonlyArray<ReadonlyArray<readonly [number, number, number, number]>> = [
  [[-0.5, 0, -0.5, 1.4], [0.5, 0, 0.5, 1.4], [-0.5, 0.7, 0.5, 0.7]], [[-0.5, 0, 0, 1.4], [0, 1.4, 0.5, 0], [-0.25, 0.6, 0.25, 0.6]], [[-0.5, 0, -0.5, 1.4], [-0.5, 1.4, 0.5, 1.2], [0.5, 1.2, -0.5, 0.7], [-0.4, 0.7, 0.5, 0]],
  [[0, 0, 0, 1.4], [-0.5, 1.4, 0.5, 1.4]], [[-0.5, 0, -0.5, 1.4], [-0.5, 1.4, 0.5, 0], [0.5, 0, 0.5, 1.4]]]

/** Lampu di jalur masuk: v tiap pasangnya. */
const LAMPU = [-104.1, -111.6, -118] as const
const SISI = 8.15

export function jalurMasuk(l: Lahan) {
  const F = POROS, a = seeded(311), as = { lapis: "aspal" as const }, putih = cat(0xc9c5b8, 0.8, B.polos, 0.95)
  // ------------------------------------------------ lines on the asphalt, worn by the wheels
  for (const [v0, v1] of [[-94.7, -97.3], [-101.3, -104.1], [-108.5, -111.3], [-115.9, -118.5], [-123.6, -126.8]] as const) l.garis([F.p(0.02, v0), F.p(0.02, v1)], 0.12, putih, null, as)
  for (const s of [-1, 1] as const) {
    const u = (v: number) => tepiMasuk(s, v) - 0.4, p: Array<Xy> = []
    for (let v = -94.2; v > -116; v -= 2.4) p.push(F.p(s * u(v), v))
    for (let v = -116; v >= -126.2; v -= 0.6) p.push(F.p(s * u(v), v))
    p.push(...[-131, -138.4, -141.5, -145.2].map((v) => F.p(s * u(v), v)))
    l.garis(p, 0.12, putih, null, as)
    // the kerb, from the rings to the pergola's first pier; under the pergolas only a dark flush edging runs on to the junction
    const g = s < 0 ? BARAT : TIMUR, batas = g.findIndex(([, v]) => v < -125.3)
    kansten(l, [...g.filter(([, v]) => v > -124.05), [s < 0 ? 5.74 : 5.54, -124.6]].map(([d, v]) => F.p(s * d!, v!)), s < 0 ? -1 : 1, 320 + s); bakTanam(l, s); tepiRata(l, g.slice(batas).map(([d, v]) => F.p(s * d, v)), s < 0 ? -1 : 1)
  }

  // ------------------------------------------------ pavements: ten-centimetre cobbles in panels, pale joints, a guiding strip
  const batu = { w: 0x837c73, k: 0.45, lapis: "trotoar" as const, lebarNat: 0.018, warnaNat: cat(0xa39f94, 0.5) }
  petakKubus(l, F, [-9, -7.7, -6.4, -5.08, -4.76, -3.4], -124.7, -92.2, 331, { ...batu, L: 1.36, kiri: (v) => (v > -123.3 ? -9 : -9 + (-123.3 - v) * 2), kanan: (v) => -(tepiMasuk(-1, v) + 0.27) })
  petakKubus(l, F, [3.4, 4.76, 5.08, 6.4, 7.9, 9.4], -124.2, -92.2, 332, { ...batu, L: 1.36, kiri: (v) => tepiMasuk(1, v) + 0.27, kanan: (v) => (v > -122.6 ? 9.4 : 9.4 - (-122.6 - v) * 2) })
  pemandu(l, F, [-4.92, -92.6], [-4.92, -120], "trotoar", UBIN, UBIN_MUDA); ubinTitik(l, -4.92, -120.16); pemandu(l, F, [-5.03, -120.28], [-5.53, -121.45], "trotoar", UBIN, UBIN_MUDA); ubinTitik(l, -5.6, -121.6); pemandu(l, F, [-5.76, -121.62], [-8.9, -121.66], "trotoar", UBIN, UBIN_MUDA)
  pemandu(l, F, [4.92, -92.6], [4.92, -121.4], "trotoar", UBIN, UBIN_MUDA); ubinTitik(l, 4.92, -121.55); pemandu(l, F, [5.08, -121.55], [9.3, -121.55], "trotoar", UBIN, UBIN_MUDA)
  for (const [u, v, r, teks] of [[4.35, -96.6, 0.27, "HYDRANT PDAM"], [-5.9, -99.8, 0.27, "SALURAN AIR"], [-5.74, -118.2, 0.33, "SALURAN AIR"], [-6.25, -121.15, 0.3, "LISTRIK ITB"], [6.9, -108.3, 0.3, "SALURAN AIR"]] as const) { const [x, y] = F.p(u, v); tutupLubang(l, x, y, r, teks, a() * 6) }

  // ------------------------------------------------ bollards every 1.65 m along the kerb and round its flare
  for (const s of [-1, 1] as const) {
    const baris: Array<Xy> = Array.from({ length: 15 }, (_, i): Xy => [3.78, -94.92 - 1.645 * i]); baris.push([4.16, -119.3], [4.77, -121.08], [5.22, -122.21], [5.72, -123.56])
    for (const [d, v] of baris) { const [x, y] = F.p(s * Math.max(d, tepiMasuk(s, v) + 0.36), v); tonggak(l, x, y, ALUN.arah + Math.PI / 2 + (a() - 0.5) * 0.06 + (v < -119 ? s * 0.35 : 0)) }
  }

  // ------------------------------------------------ lamps, and between them benches, bins and a drinking tap
  for (const s of [-1, 1] as const) {
    const arah = ALUN.arah + (s < 0 ? Math.PI / 2 : -Math.PI / 2), di = (v: number, d = 0): Xy => F.p(s * (SISI + d), v)
    for (const v of LAMPU) { const [x, y] = di(v); lampuPoros(l, x, y, ALUN.arah + (s < 0 ? 0 : Math.PI)) }
    for (const v of [-105.7, -115.5]) { const [x, y] = di(v, 0.15); bangkuBalok(l, x, y, arah) }
    for (const v of [-109.4, -113.2]) { const [x, y] = di(v, 0.05); tempatSampah(l, x, y, arah) }
    if (s > 0) { const [x, y] = di(-107.6, 0.05); keranMinum(l, x, y, arah) }
    // the outer edge: a course of concrete, a bed of river pebbles, then lawn under the great trees
    const luar = s < 0 ? 9 : 9.4, v0 = s < 0 ? -123.2 : -122.6, v1 = -93, garis = (p: number, q: number, c: Cat, dz: number, uv?: (x: number, y: number) => Xy) => { for (let v = v0; v < v1 - 0.01; v += 2.2) { const w = Math.min(v1, v + 2.2), r: Array<Xy> = [F.p(s * p, v), F.p(s * q, v), F.p(s * q, w), F.p(s * p, w)]; l.hampar(s > 0 ? r : r.reverse(), c, { lapis: "trotoar", dz, ...(uv ? { uv } : {}) }) } }
    garis(luar - 0.1, luar + 0.03, cat(0x9c978a, 0.65, B.beton), 0.012); garis(luar, luar + 0.62, cat(0x6e6a62, 0.4, B.kerikil), -0.02, (x, y) => [x * 1.4, y * 1.4])
    const f = s > 0 ? F : { p: (u: number, v: number) => F.p(-u, v), i: F.i }
    kerikilLepas(l, f, v0, v1, () => luar + 0.02, () => luar + 0.6, 85, 340 + s, [0x8d8474, 0x6f6a61, 0xa39a86, 0x57544e, 0xb3a78c, 0x7c7468])
    daunGugur(l, 260, (r) => F.p(s * (luar + 0.8 + r() * r() * 7), v0 - 1 + r() * (v1 - v0 + 2)), 350 + s)
  }
  daunGugur(l, 110, (r) => F.p((r() - 0.5) * 17, -93.5 - r() * 31), 361)
  simpang(l)
}

/** Ubin pemandu bertitik 30 cm: tanda belok atau berhenti. */
export function ubinTitik(l: Lahan, u: number, v: number) {
  const F = POROS, P = (s: number, e: number): Xy => F.p(u + s, v + e), c = cat(UBIN, 0.6, B.beton), b = cat(UBIN_MUDA, 0.55, B.beton)
  l.hampar([P(-0.148, -0.148), P(0.148, -0.148), P(0.148, 0.148), P(-0.148, 0.148)], c, { lapis: "trotoar", dz: 0.012 })
  l.t.di(0, 0, 0, 0)
  for (let i = 0; i < 25; i++) { const [x, y] = P(((i % 5) - 2) * 0.058, (Math.floor(i / 5) - 2) * 0.058), z = l.z(x, y) + 0.012; l.t.rinci.silinder(x, y, z, z + 0.005, 0.014, 0.01, 7, b) }
}

/** Garis kerb simpang di balik gerbang: daun trotoar barat laut, barat daya, tenggara, timur laut (daunBL … di tapak.py). */
const geserS = (p: ReadonlyArray<Xy>): Array<Xy> => p.map(([x, y]): Xy => [x - 0.65 * Math.min(1, Math.max(0, (-146 - y) / 24)), y])
export const DAUN_SIMPANG = {
  bl: lengkung(geserS([[-2.6, -146.6], [-2.6, -149], [-2.78, -150.8], [-3.35, -152.0], [-4.4, -153.05], [-5.8, -153.95], [-8, -155.1], [-10.2, -156], [-11.6, -156.5], [-12.5, -156.6]])),
  bd: lengkung(geserS([[-12.5, -160], [-11.2, -159.9], [-8.8, -160.2], [-6.3, -161.4], [-4.3, -163], [-3.05, -164.8], [-2.25, -166.8], [-1.85, -168.8]])),
  td: lengkung(geserS([[16.7, -159.2], [14.6, -159.5], [12.4, -160.8], [10.75, -162.4], [9.75, -164.3], [9.15, -166.4], [8.75, -168.8]])),
  tl: lengkung(geserS([[6.9, -146.6], [6.95, -148.2], [7.35, -149.7], [8.35, -150.9], [9.9, -151.8], [11.7, -152.6], [13.6, -153.8], [15.4, -155], [16.7, -155.8]]))
} as const

function simpang(l: Lahan) {
  const F = POROS, a = seeded(371), t = l.t, as = { lapis: "aspal" as const }, putih = cat(0xd2cfc4, 0.7, B.polos, 0.95)
  const { bl, bd, td, tl } = DAUN_SIMPANG
  // kerbs: every leaf lies outside its line
  kansten(l, [F.p(-4.8, -145.4), ...bl], -1, 372); kansten(l, bd, -1, 373); kansten(l, td, 1, 374); kansten(l, [F.p(4.75, -145.4), ...tl], 1, 375)
  for (const [p, s] of [[bl, 1], [bd, 1], [td, -1], [tl, -1]] as const) l.garis(sisih(p, s * 0.42), 0.12, putih, null, as)
  // the painted sliver at the tip of the north-eastern leaf: grey stones inside a white outline
  { const p: Array<Xy> = [F.p(4.35, -141.8), F.p(3.35, -144.6), F.p(4.2, -146.3), F.p(4.55, -144.6)]; l.hampar([...p].reverse(), cat(0x8b929c, 0.5, B.kubus), { ...as, dz: 0.01 }); l.garis([p[0]!, p[1]!, p[2]!], 0.1, putih, null, { ...as, dz: 0.014 }) }

  // ------------------------------------------------ a clipped hedge behind the kerb on both northern leaves, a lamp and a slim white mast
  for (const [p, s, u0] of [[tl, 1, 0], [bl, -1, 1]] as const) {
    const g = sisih(p.slice(6, -4), s * 0.95).map(([x, y]): V3 => [x, y, l.z(x, y) - 0.03])
    t.pagar(a, g, 0.55, 0.52, [0x55812a, 0x639233, 0x487323], { pucuk: [0x7fae3c, 0x93bf4a], rapat: 1.3 })
    if (u0 === 0) { const [x, y] = F.p(6.9, -147.6); lampuPoros(l, x, y, ALUN.arah + Math.PI); const [mx, my] = F.p(8.2, -151.2); l.di(mx, my); t.kulit.silinder(0, 0, -0.1, 5.4, 0.035, 0.03, 10, cat(0xe3e3df, 0.25, B.polos, 0.6)); t.di(0, 0, 0, 0) }
  }

  // ------------------------------------------------ the narrow island before the southern gate: hedge, signs, mirror and a globe lamp with a name board
  const [ix, iy] = F.p(0, -170.2), z = l.z(ix, iy - 2)
  t.pagar(a, [[-0.05, -171.6], [0.02, -174.4]].map(([u, v]): V3 => { const [x, y] = F.p(u!, v!); return [x, y, z] }), 1.5, 0.62, [0x3f6626, 0x4a7430, 0x365a20], { pucuk: [0x6f9c3a], rapat: 1.2 })
  rambuSimpang(l)
}

function rambuSimpang(l: Lahan) {
  const F = POROS, t = l.t, pipa = cat(0xc6cacc, 0.2, B.polos, 0.5, 0.6), putih = cat(0xe9e9e4, 0.2, B.polos, 0.6), di = (u: number, v: number) => { const [x, y] = F.p(u, v); return l.di(x, y, ALUN.arah + Math.PI) }
  // seen from the campus: a green board with an arrow to the right, a blue and a red disc on one frame
  di(0.55, -170.7); { const j = t.kulit; j.silinder(0, 0.02, -0.1, 1.72, 0.022, 0.022, 8, pipa); j.kotak(-0.24, -0.012, 1.02, 0.24, 0.004, 1.62, cat(0xf0efe9, 0.15, B.polos, 0.6), ""); j.kotak(-0.215, -0.02, 1.2, 0.215, -0.012, 1.595, cat(0x168a5c, 0.15, B.polos, 0.55), "n"); j.balok([-0.13, -0.024, 1.4], [0.07, -0.024, 1.4], 0.006, 0.05, putih); j.bidang([[0.03, -0.026, 1.29], [0.15, -0.026, 1.4], [0.03, -0.026, 1.51]], putih); tulis(t.rinci, "KELUAR", 0, 1.105, 0.07, cat(0x3b3f45, 0.1), { rata: "tengah", tebal: 0, y: -0.014 }); tulis(t.rinci, "MASUK", 0, 1.035, 0.05, cat(0x3b3f45, 0.1), { rata: "tengah", tebal: 0, y: -0.014 }) }
  di(-0.15, -171); { const j = t.kulit; for (const u of [-0.36, 0.36]) j.silinder(u, 0.03, -0.1, 1.05, 0.02, 0.02, 8, pipa); for (const z of [0.55, 1.0]) j.balok([-0.4, 0.03, z], [0.4, 0.03, z], 0.03, 0.03, pipa); for (const [u, w] of [[-0.31, 0x1d3f9c], [0.31, 0xc02a26]] as const) { j.dalam(u, -0.004, 0.78, 0.3, 28, cat(w, 0.15, B.polos, 0.55), 0); t.dalam(u, 0.0, Math.PI, 0, () => j.dalam(0, -0.004, 0.78, 0.3, 28, cat(0x9a9d9e, 0.2, B.polos, 0.5, 0.5), 0)) } j.kotak(0.1, -0.012, 0.74, 0.52, -0.005, 0.82, putih, "n"); j.balok([-0.41, -0.01, 0.88], [-0.24, -0.01, 0.71], 0.005, 0.05, putih); j.bidang([[-0.2, -0.012, 0.66], [-0.17, -0.012, 0.83], [-0.36, -0.012, 0.64]].map((p): V3 => [p[0]!, p[1]!, p[2]!]), putih) }
  // the round mirror and the blue diamond turned to the street, and the globe on its post
  di(0.1, -172.2); { const j = t.kulit; j.silinder(0, 0.03, -0.1, 3.0, 0.035, 0.035, 10, pipa); j.dalam(0, -0.02, 2.05, 0.36, 28, cat(0xb9c4cc, 0.05, B.polos, 0.12, 0.9), 0); j.dalam(0, -0.024, 2.05, 0.4, 28, cat(0xdedfda, 0.2, B.polos, 0.6), 0.345); t.dalam(0, 0, Math.PI, 0, () => { j.dalam(0, 0, 2.05, 0.4, 28, cat(0x8b8f92, 0.3), 0) }); j.bidang([[-0.28, 0.12, 1.45], [-0.28, 0.12, 0.93], [-0.02, 0.12, 1.19]].map((p): V3 => [p[0]!, p[1]!, p[2]!]), cat(0x1d3f9c, 0.2, B.polos, 0.55)); }
  di(-0.25, -172.6); { const j = t.kulit; j.silinder(0, 0, -0.1, 3.0, 0.04, 0.035, 10, cat(0x2a2d33, 0.2, B.polos, 0.6, 0.3)); j.kotak(-0.62, -0.02, 2.82, 0.62, 0.02, 3.18, putih, ""); for (const f of [0, Math.PI]) t.dalam(0, 0, f, 0, () => { tulis(t.rinci, "KAMPUS ITB GANESHA", 0, 3.03, 0.075, cat(0x1f4a92, 0.1), { rata: "tengah", tebal: 0, y: -0.022, lebar: 1.1 }); t.rinci.kotak(-0.5, -0.0215, 2.97, 0.5, -0.0205, 2.985, cat(0x1f4a92, 0.1), "nk") }); bola(l, 0, 0, 3.2, 0.17, 0.9) }
  t.di(0, 0, 0, 0)
}

/** Lampu bola kaca susu di titik setempat; `e`: terangnya di malam hari. */
export function bola(l: Lahan, x: number, y: number, z: number, r: number, e = 0.8) {
  const j = l.t.kulit, n = 14, m = 8, c = cat(0xe9e9e2, 0.12, B.polos, 0.35, 0, e)
  j.kisi(Array.from({ length: m + 1 }, (_, i) => { const g = -Math.PI / 2 + 0.12 + ((Math.PI - 0.24) * i) / m; return Array.from({ length: n + 1 }, (_, k): V3 => { const h = (k / n) * TAU; return [x + Math.cos(h) * Math.cos(g) * r, y + Math.sin(h) * Math.cos(g) * r, z + r + Math.sin(g) * r] }) }), c)
  const p = j.peta(x, y); l.terang(p[0], p[1], z, 6.5, 0.6 * e, 0xfff0d8)
}
