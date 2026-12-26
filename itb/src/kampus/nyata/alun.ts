/**
 * Ukuran alun-alun selatan: Information Center yang bundar di antara dua Campus Center, pelataran bawah, dan Boulevard.
 * Bingkainya berpusat di Information Center: u ke timur, v ke utara, h tinggi di atas pelataran bawah. Poros kampus di
 * sini miring 1,66° terhadap utara, dan semua yang ada di alun-alun ikut miring dan setangkup terhadapnya.
 *
 * Angka-angkanya dihitung dari empat foto (A2613-ITB-CC_timur, CC_barat, Boulevard, Lapangan_basket) yang letak dan arah
 * kameranya sudah dipecahkan; dipakai bersama oleh gedung, halaman, dan pijakan kaki saat berjalan.
 */
import type { Xy } from "../types.ts"

export const ALUN = { x: -1.9, y: -7.1, arah: 0.029, alas: 2.3 } as const
const C = Math.cos(ALUN.arah), S = Math.sin(ALUN.arah)
/** (u, v) ke meter peta. */
export const petaAlun = (u: number, v: number): Xy => [ALUN.x + u * C - v * S, ALUN.y + u * S + v * C]
/** Meter peta ke (u, v). */
export const setempatAlun = (x: number, y: number): Xy => { const p = x - ALUN.x, q = y - ALUN.y; return [p * C + q * S, q * C - p * S] }

/** Tinggi tiap lantai di atas pelataran bawah (m). */
export const TINGGI = { bordes: 1.63, plaza: 3.26, dek: 4.44, teras: 1.05, atas: 2.15, halaman: 0.9 } as const
/** Tangga utama: dua kali sepuluh anak tangga dengan bordes; antara tembok lengkung dan tembok putih. */
export const TANGGA = { v0: -7.47, v1: -3.12, injak: 0.294, naik: 0.163, n: 10, dalam: 8.02, luar: 11.74 } as const
/** Muka anak tangga teratas: di utaranya sudah pelataran atas. */
export const PUNCAK = TANGGA.v1 + (TANGGA.n - 1) * TANGGA.injak
/** Sumur cahaya: cincin terbuka di antara bibir atap paviliun dan tembok lengkung, sampai sudut `ujung` dari sumbu u; di atas pelataran ditutup kaca. */
export const SUMUR = { r0: 7, r1: 8.02, luar: 8.28, ujung: 1.1432, kaca: 3.32 } as const
/** Undakan lebar dari pelataran atas ke dek, sepanjang muka kedua Campus Center. */
export const UNDAK_DEK = { u0: 12.1, u1: 14.4, v0: -2.6, v1: 10.2, injak: 0.3286, naik: (TINGGI.dek - TINGGI.plaza) / 7, n: 7 } as const
/** Tanjakan berbentuk U di balik tembok putih: dua lajur, lantainya di (v, h). */
export const TANJAKAN = { luar: [11.89, 13.14], dalam: [13.26, 14.26], bordes: -7.7, ujung: -9.02, kaki: 14.4 } as const
/** Undakan miring ke teras bawah dan undakan kedua ke teras atas. */
export const UNDAK = { injak: 0.36, naik: 0.15, n: 7, ujung: -24.5 } as const
export const UNDAK2 = { u: 22.4, injak: 0.36, naik: (TINGGI.atas - TINGGI.teras) / 7, n: 7, v0: -23.7, v1: -14.8 } as const
/** Halaman bawah di muka basemen: dari tepi dek sampai tembok putih. */
export const YARD = { u0: 22.4, u1: 67.4, v0: -14.8, v1: -10.3, muka: -7.6 } as const
/**
 * Tribun yang menghadap lapangan: lima tingkat, masing-masing dua lapis balok batu; di baratnya tembok belakang berdiri tepat
 * di balik tingkat teratas, di timur masih ada lantai selebar semeter. `ujung`: ujung selatan tribun barat, yang menghadap ke timur.
 */
export const TRIBUN = { u0: 16.4, uTimur: 39.8, uBarat: 46.8, vTimur: -23.9, vBarat: -24.9, tebal: 0.25, landas: -25.4, dalam: 0.88, naik: 0.43, n: 5, ujung: -67 } as const
/** Tangga putih yang memotong tribun utara di sisi barat (|u|), dari lapangan ke jalan setapak di teras atas. */
export const TANGGA_TRIBUN = { u0: 35.75, u1: 38.55, v0: -28.95, injak: 0.3, naik: 2.15 / 13, n: 13 } as const

const undak = (d: number, injak: number, naik: number, n: number) => naik * Math.min(n, Math.floor(d / injak + 1e-6) + 1)
/** Tinggi tangga utama di v. */
export function tanggaUtama(v: number): number {
  const { v0, v1, injak, naik, n } = TANGGA
  return v < v0 ? 0 : v < v1 ? undak(v - v0, injak, naik, n) : n * naik + undak(v - v1, injak, naik, n)
}

// the foot of the slanting steps: a straight line from the stone corner, an arc of five metres, then parallel to the axis
/** Kaki undakan miring: ujungnya di sudut tembok batu, garis lurus sampai `p` (arah e, ke dalam n), lalu busur berpusat `pusat`. */
export const KAKI_LENGKUNG = { a: [14.6, -10.3], p: [5.93, -17.78], e: [-0.7571, -0.6532], n: [0.6532, -0.7571], pusat: [9.196, -21.566], r: 5, a0: 2.2826 } as const
/** Jarak ke dalam (ke arah teras) dari kaki undakan miring; negatif di pelataran. `U` = |u|. */
export function jarakUndak(U: number, v: number): number {
  const { a, n, pusat, r, e, p } = KAKI_LENGKUNG
  if (v < pusat[1]) return U - pusat[0] + r
  const x = U - pusat[0], y = v - pusat[1], garis = (U - a[0]) * n[0] + (v - a[1]) * n[1]
  // the wedge of the arc lies beyond the tangent point, west of its centre
  return (U - p[0]) * e[0] + (v - p[1]) * e[1] > 0 && x < 0 ? r - Math.hypot(x, y) : garis
}
/** Garis bibir undakan miring yang berjarak d dari kakinya, dari tembok batu ke ujung selatannya. */
export function garisUndak(d: number, ujung: number = UNDAK.ujung): Array<Xy> {
  const { a, e, n, p, pusat, r, a0 } = KAKI_LENGKUNG, t = (-n[1] * d) / e[1], m = 10
  return [[a[0] + n[0] * d + e[0] * t, a[1]], ...Array.from({ length: m + 1 }, (_, i): Xy => { const g = a0 + ((Math.PI - a0) * i) / m; return i === 0 ? [p[0] + n[0] * d, p[1] + n[1] * d] : [pusat[0] + Math.cos(g) * (r - d), pusat[1] + Math.sin(g) * (r - d)] }), [pusat[0] - r + d, ujung]]
}

const antara = (x: number, xs: ReadonlyArray<number>, ys: ReadonlyArray<number>) => {
  if (x <= xs[0]!) return ys[0]!
  for (let i = 1; i < xs.length; i++) if (x <= xs[i]!) return ys[i - 1]! + ((ys[i]! - ys[i - 1]!) * (x - xs[i - 1]!)) / (xs[i]! - xs[i - 1]!)
  return ys[ys.length - 1]!
}
const halus = (t: number) => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k) }
/** Setengah lebar perkerasan Boulevard di v; di luarnya jalur kerikil, lalu bangku. */
export const tepiBoulevard = (v: number) => antara(v, [-65, -61, -45, -24], [5.2, 5.0, 4.5, 4.4])
export const KERIKIL = 0.95, BANGKU = 0.5
/** Ujung selatan tanggul rumput, sebelum penyeberangan. */
export const TANGGUL = { v0: -63.2, v1: UNDAK.ujung } as const

/** Bak tanaman berpohon besar di pertemuan undakan (sisi timur; barat cerminnya), berlawanan arah jarum jam. */
export const BAK: ReadonlyArray<Xy> = [[6.12, -18.2], [6.02, -18.52], [6.22, -18.98], [6.62, -19.47], [7.25, -19.86], [7.9, -20.1], [8.6, -20.17], [9.25, -20.02], [9.68, -19.73], [9.95, -19.3], [9.97, -18.9], [9.88, -18.4], [9.68, -17.88], [9.3, -17.56], [8.8, -17.42], [7.6, -17.45], [6.55, -17.62]]
export const BIBIR_BAK = 1.35
const didalam = (x: number, y: number, r: ReadonlyArray<Xy>) => {
  let c = false
  for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const a = r[i]!, b = r[j]!; if (a[1] > y !== b[1] > y && x < ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]) + a[0]) c = !c }
  return c
}

/**
 * Tinggi muka rumput di kedua sisi Boulevard: teras di ujung utara, lalu tanggul yang melandai ke luar. Null di luarnya.
 * Sisi baratnya lebih curam, supaya tepi lapangan terlihat dari teras (diukur dari patok-patok di foto lapangan basket).
 */
export function rumputAlun(U: number, v: number, barat = false): number | null {
  if (v > TANGGUL.v1 || v < TANGGUL.v0) return null
  const u = U - tepiBoulevard(v) - KERIKIL - BANGKU
  if (u < 0 || u > 8.2) return null
  const lebar = barat ? antara(-v, [30, 36, 46, 57], [5.2, 3.5, 2.65, 1.8]) : 5.2, naik = u < 1.9 ? 0.4 + 0.24 * u : u < 3 ? 0.856 : 0.856 * Math.max(0, 1 - (u - 3) / lebar), s = Math.min(1, (v - TANGGUL.v0) / 2.6), punggung = Math.max(0, naik * s * (2 - s))
  // the mound grows out of the terrace over four metres
  const w = halus((TANGGUL.v1 - v) / 4), teras = u < 0.9 ? 0.4 + 0.65 * (u / 0.9) : TINGGI.teras
  return teras + (punggung - teras) * w
}
/** Teras bawah di sisi barat melandai ke selatan, lewat di bawah tembok batu yang membelok, sampai ke tepi lapangan. */
export function rumputBarat(U: number, v: number): number | null {
  if (v > UNDAK.ujung || v < -34 || U < 8.6 || U > 16.4) return null
  return antara(-v, [24.5, 25.2, 26, 27, 28, 29, 30, 31.5, 33, 34], [TINGGI.teras, 0.98, 0.88, 0.76, 0.63, 0.48, 0.36, 0.22, 0.1, 0])
}

/** Tinggi tribun di v (menghadap selatan) atau di jarak dari kaki (tribun barat). */
export function tingkatTribun(d: number): number {
  const { naik, n, dalam } = TRIBUN
  return d < 0 ? 0 : naik * Math.min(n, Math.floor(d / dalam + 1e-6) + 1)
}
export const KAKI_TRIBUN = TRIBUN.landas - TRIBUN.dalam * (TRIBUN.n - 1)
/** Tinggi tribun di (u, v): kedua tribun utara, tribun barat yang menyambung di sudutnya, dan jalur tanah di belakangnya. */
export function tinggiTribun(u: number, v: number): number | null {
  const U = Math.abs(u), barat = u < 0, d = v - KAKI_TRIBUN, e = barat ? U - TRIBUN.uBarat : -1
  if (U < TRIBUN.u0 || v > (barat ? TRIBUN.vBarat : TRIBUN.vTimur) || v < TRIBUN.ujung || (d < 0 && e < 0) || e > 6.8 || (!barat && U > TRIBUN.uTimur)) return null
  if (barat && U > TANGGA_TRIBUN.u0 && U < TANGGA_TRIBUN.u1) return undak(Math.max(0, v - TANGGA_TRIBUN.v0), TANGGA_TRIBUN.injak, TANGGA_TRIBUN.naik, TANGGA_TRIBUN.n)
  return tingkatTribun(Math.max(d, e))
}

/**
 * Tinggi pijakan (m dari DATUM) di alun-alun, atau null bila tanahnya mengikuti medan. `dari`: tinggi kaki sekarang;
 * atap Information Center dan lantai di bawahnya bertumpuk.
 */
export function lantaiAlun(x: number, y: number, dari?: number): number | null {
  if (x < -72 || x > 70 || y < -75 || y > 5) return null
  const [u, v] = setempatAlun(x, y), U = Math.abs(u), r = Math.hypot(u, v), barat = u < 0, z = (h: number) => ALUN.alas + h
  // the pavilion, with its walkable roof level with the upper plaza
  if (r < SUMUR.r0) return dari !== undefined && dari < z(2.6) ? z(0.17) : z(3.42)
  const D = UNDAK_DEK, T = TANJAKAN, rendah = dari !== undefined && dari < z(2.6)
  if (r < SUMUR.luar && v > TANGGA.v0 && Math.atan2(v, U) < SUMUR.ujung) return v > PUNCAK && !rendah ? z(TINGGI.plaza) : z(0.05)
  if (U > D.u0 && U <= D.u1 && v > D.v0 && v < D.v1 && !(rendah && v < 0)) return z(TINGGI.plaza + undak(U - D.u0, D.injak, D.naik, D.n))
  if (v > TANGGA.v0 && v <= PUNCAK && U <= T.luar[0]) return z(tanggaUtama(v))
  // the U-shaped ramp behind the white wall
  if (v > T.ujung && v < PUNCAK && U > T.luar[0] - 0.15 && U < T.kaki) return z(U < 13.2 ? antara(v, [T.bordes, -2.8], [2.2, TINGGI.plaza]) : antara(v, [T.bordes, -1.5], [2.2, 0.95]))
  if (v > -10.3) return U > YARD.u0 && U < YARD.u1 && v < YARD.muka ? z(TINGGI.halaman) : null
  if (v > YARD.v0 && U > YARD.u0 && U < YARD.u1) return z(TINGGI.halaman)
  const belakang = barat ? TRIBUN.vBarat : TRIBUN.vTimur
  if (U > 24.56 && U < 26.7 && v < YARD.v0 && v > belakang) return z(TINGGI.atas)
  if (U < 24.7 && v > (U < TRIBUN.u0 ? UNDAK.ujung : belakang)) {
    const d = jarakUndak(U, v)
    if (d < 0) return null
    if (didalam(U, v, BAK)) return z(BIBIR_BAK + 0.12)
    return z(U < UNDAK2.u ? undak(d, UNDAK.injak, UNDAK.naik, UNDAK.n) : TINGGI.teras + undak(U - UNDAK2.u, UNDAK2.injak, UNDAK2.naik, UNDAK2.n))
  }
  const atas = tinggiTribun(u, v)
  if (atas !== null) return z(atas)
  const a = rumputAlun(U, v, barat), b = barat ? rumputBarat(U, v) : null
  if (a === null && b === null) return null
  const h = Math.max(a ?? 0, b ?? 0)
  return h > 0.1 ? z(h) : null
}
