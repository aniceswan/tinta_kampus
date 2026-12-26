/**
 * Gerbang utara di ujung jalur masuk: pilar batu kali dua tingkat dengan jepitan balok gelap, pergola yang tertimbun bunga,
 * atap rendah berlis hijau di atas trotoar, kanopi di kedua lajur, dan pulau batu dengan lengkung baja serta jamnya.
 *
 * Bingkainya poros kampus: u ke timur, v = y peta di sumbunya, tinggi dari muka jalan di bawah lengkung. Letak dan
 * ukurannya dipecahkan dari dua foto 29 Juli 2025 (lihat jalur-masuk.ts); selisih keduanya beberapa sentimeter. Baris
 * pilar kedua dan ketiga, yang tertutup bunga, mengikuti jarak baris pertamanya.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { ALUN } from "../alun.ts"
import { Cermin } from "../gedung/cermin.ts"
import { B, type Cat, type Tukang, type V3 } from "../gedung/tukang.ts"
import { tulis } from "../huruf.ts"
import { tulisKartu, type NamaDaun } from "../tumbuh.ts"
import { bola, POROS, sisih } from "./jalur-masuk.ts"
import type { Lahan } from "./lahan.ts"

const TAU = Math.PI * 2, V0 = -137
const cat = (w: number, k = 0.3, b: number = B.polos, r = 1, m = 0, e = 0): Cat => ({ b, w, k, r, m, e })
/** v peta menjadi ordinat setempat bingkai gerbang. */
const n = (v: number) => v - V0

export const BALOK = cat(0x2b2826, 0.3, B.papan, 0.9), BALOK_TUA = cat(0x1e1c1b, 0.3, B.papan, 0.9)
const BAJA = cat(0x2e3237, 0.35, B.polos, 0.75, 0.25), LIS = cat(0x2f5f4c, 0.45, B.polos, 0.8, 0.1), SENG = cat(0x5f7d6e, 0.7, B.polos, 0.8, 0.15), RUSUK = cat(0x6d8d7d, 0.6, B.polos, 0.8, 0.15)
const GELAP = [0x34481f, 0x405626, 0x2b3c1b, 0x47602a] as const
/** Warna daun gagang bunga kongea: ungu lembayung, lebih jambu di tempat terang. */
const UNGU = [0x8c6a7a, 0x7b5c6b, 0x9a7486, 0x9c6f7d, 0x6e5262] as const
export const BATU = 0x7c776d, KAYU = cat(0x685a4a, 0.5, B.kulitkasar), PUTIH = cat(0xe6e6e1, 0.25, B.polos, 0.65), HITAM = cat(0x1a1b1d, 0.2, B.polos, 0.7)

// ==================================================================================== beams, clamps and piers

/** Jepitan: balok pipih bersilang dua arah dalam beberapa lapis, ujungnya menonjol melewati pilar. */
export function jepitan(t: Tukang, x: number, y: number, z: number, r: number, lapis: number, lebih: number, mulai: 0 | 1 = 0) {
  const j = t.kulit, L = r + lebih
  for (let i = 0; i < lapis; i++) {
    const h = z + i * 0.15 + 0.06, d = r + 0.03
    for (const s of [-1, 1]) {
      if ((i + mulai) % 2) j.balok([x + s * d, y - L, h], [x + s * d, y + L, h], 0.075, 0.115, BALOK); else j.balok([x - L, y + s * d, h], [x + L, y + s * d, h], 0.075, 0.115, BALOK)
      // small tie plates close the ends of each pair
      if (i === 1) for (const e of [-1, 1]) if ((i + mulai) % 2) t.rinci.kotak(x + s * d - 0.05, y + e * L - 0.03, h - 0.1, x + s * d + 0.05, y + e * L + 0.03, h + 0.1, BALOK_TUA, ""); else t.rinci.kotak(x + e * L - 0.03, y + s * d - 0.05, h - 0.1, x + e * L + 0.03, y + s * d + 0.05, h + 0.1, BALOK_TUA, "")
    }
  }
}

/**
 * Pilar besar: batu kali sampai 3,7 m, jepitan tiga lapis, lalu tiang batu ramping di antara tonggak gelap dengan penyangga
 * miring yang memikul balok pergola. `g`: geseran tiang atasnya dari sumbu pilar.
 */
export function pilarBesar(t: Tukang, x: number, y: number, o: { readonly zb?: number; readonly g?: Xy; readonly atas?: number; readonly dasar?: number } = {}) {
  const zb = o.zb ?? 3.62, [gx, gy] = o.g ?? [0, 0], za = o.atas ?? 5.0, z0 = o.dasar ?? -0.6, j = t.kulit, X = x + gx, Y = y + gy
  t.kolomBatu(x, y, z0, zb + 0.06, 0.52, 0.455, BATU, 1.75)
  jepitan(t, x, y, zb - 0.02, 0.46, 3, 0.5)
  t.kolomBatu(X, Y, zb, za, 0.2, 0.185, BATU, 2)
  for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) j.kotak(X + a * 0.27 - 0.045, Y + b * 0.27 - 0.045, zb + 0.35, X + a * 0.27 + 0.045, Y + b * 0.27 + 0.045, za + 0.1, BALOK, "k")
  for (const s of [-1, 1]) { j.balok([X + s * 0.3, Y - 0.24, zb + 0.55], [X + s * 0.95, Y - 0.24, za], 0.07, 0.11, BALOK, false); j.balok([X + s * 0.3, Y + 0.24, zb + 0.55], [X + s * 0.95, Y + 0.24, za], 0.07, 0.11, BALOK, false); j.balok([X + 0.24, Y + s * 0.3, zb + 0.55], [X + 0.24, Y + s * 0.95, za], 0.07, 0.11, BALOK, false); j.balok([X - 0.24, Y + s * 0.3, zb + 0.55], [X - 0.24, Y + s * 0.95, za], 0.07, 0.11, BALOK, false) }
}

/** Atap seng berdiri di atas kasau gelap: lis hijau di tepi, ujung rusuk dan kasau menonjol. Tinggi muka atas menurut letak. */
export function atapSeng(t: Tukang, x0: number, y0: number, x1: number, y1: number, z: (x: number, y: number) => number, o: { readonly rusuk: "x" | "y"; readonly jarak?: number; readonly kasau?: number; readonly w?: Cat; readonly lis?: string }) {
  const j = t.kulit, s = o.w ?? SENG, P = (x: number, y: number, d = 0): V3 => [x, y, z(x, y) + d], jarak = o.jarak ?? 0.78, lis = o.lis ?? "sbnt"
  j.bidang([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], s); j.bidang([P(x0, y1, -0.03), P(x1, y1, -0.03), P(x1, y0, -0.03), P(x0, y0, -0.03)], BALOK_TUA)
  const sisi: Record<string, readonly [Xy, Xy]> = { s: [[x0, y0], [x1, y0]], t: [[x1, y0], [x1, y1]], n: [[x1, y1], [x0, y1]], b: [[x0, y1], [x0, y0]] }
  for (const k of "stnb") { const [p, q] = sisi[k]!; j.bidang([P(p[0], p[1], -0.075), P(q[0], q[1], -0.075), P(q[0], q[1], 0.012), P(p[0], p[1], 0.012)], lis.includes(k) ? LIS : BALOK) }
  const [a, b] = o.rusuk === "y" ? [x0, x1] : [y0, y1], m = Math.max(1, Math.round((b - a) / jarak))
  for (let i = 0; i <= m; i++) { const u = a + 0.03 + ((b - a - 0.06) * i) / m; if (o.rusuk === "y") j.balok(P(u, y0 - 0.05, 0.035), P(u, y1 + 0.05, 0.035), 0.035, 0.07, RUSUK); else j.balok(P(x0 - 0.05, u, 0.035), P(x1 + 0.05, u, 0.035), 0.035, 0.07, RUSUK) }
  if (o.kasau) { const c = Math.max(1, Math.round((b - a) / o.kasau)); for (let i = 0; i <= c; i++) { const u = a + 0.08 + ((b - a - 0.16) * i) / c; if (o.rusuk === "y") t.rinci.balok(P(u, y0 + 0.02, -0.12), P(u, y1 - 0.02, -0.12), 0.055, 0.1, cat(0x4a4845, 0.3, B.papan)); else t.rinci.balok(P(x0 + 0.02, u, -0.12), P(x1 - 0.02, u, -0.12), 0.055, 0.1, cat(0x4a4845, 0.3, B.papan)) } }
}

// ==================================================================================== the overgrown pergolas

export interface Timbunan {
  /** Kotak denahnya di bingkai yang sedang dipakai: x0, y0, x1, y1. */
  readonly k: readonly [number, number, number, number]
  /** Tinggi balok tempatnya bertumpu, tebal timbunannya, dan panjang juntaian di tepinya. */
  readonly alas: (x: number, y: number) => number
  readonly tebal: (x: number, y: number) => number
  readonly jatuh: (x: number, y: number) => number
  /** Kadar bunga ungu berkabut (kongea) dan bugenvil merah jambu; `t`: 0 di ujung juntaian, 1 di puncak. */
  readonly ungu: (x: number, y: number, t: number) => number
  readonly jambu: (x: number, y: number, t: number) => number
  readonly hijau?: ReadonlyArray<number>
  /** Warna daun di puncaknya yang kena matahari, dan jenis daunnya. */
  readonly atas?: ReadonlyArray<number>
  readonly daun?: ReadonlyArray<NamaDaun>
  /** Warna kabut bunganya, bila bukan lembayung. */
  readonly bunga?: ReadonlyArray<number>
  /** Jari-jari pundaknya. */
  readonly L?: number
  /** Bagian tepinya yang dibiarkan tanpa juntaian. */
  readonly tanpa?: string
  readonly rapat?: number
  /** Gugus bugenvil yang menyala di muka selatannya: pasangan (x, tinggi). */
  readonly gugus?: ReadonlyArray<Xy>
  /** 0: bunganya berkelompok-kelompok, 1: merata. */
  readonly rata?: number
}

/**
 * Timbunan tanaman rambat di atas pergola: badan gelap yang tak tembus pandang, kulit daun, kabut bunga di luarnya, tirai
 * juntaian di tepinya, dan pucuk panjang yang melengkung ke udara. Bingkai `l.t` dipakai apa adanya.
 */
export function timbunan(l: Lahan, a: () => number, o: Timbunan) {
  const t = l.t, [x0, y0, x1, y1] = o.k, L = Math.min(o.L ?? 2.2, (x1 - x0) / 2.2, (y1 - y0) / 2.2), b0 = a() * 90, hijau = o.hijau ?? [0x3a4f26, 0x47602c, 0x314420, 0x506a2f, 0x415827], ranting = cat(0x5d5140, 0.3, B.kulithalus), rapat = o.rapat ?? 1, rata = o.rata ?? 0.1, kabut = o.bunga ?? UNGU
  const ombak = (x: number, y: number) => Math.sin(x * 0.83 + b0) * Math.sin(y * 0.71 + b0 * 1.7) * 0.52 + Math.sin(x * 1.7 + y * 1.1 + b0 * 2.3) * 0.28 + Math.sin(x * 0.6 - y * 2.1 + b0) * 0.2
  const bercak = (x: number, y: number, z: number) => Math.max(0, Math.min(1, 0.5 + 0.9 * (Math.sin(x * 1.15 + b0 * 3.1) * Math.sin(y * 0.93 + z * 0.8 + b0) + 0.55 * Math.sin(x * 0.45 - y * 0.6 + z * 1.3 + b0 * 2))))
  // how far a point lies inside the wavy outline
  const dalam = (x: number, y: number) => { const p = Math.min(x - x0, x1 - x), q = Math.min(y - y0, y1 - y), d = p < L && q < L ? L - Math.hypot(L - p, L - q) : Math.min(p, q); return d + 0.32 * ombak(x * 1.6, y * 1.6) - 0.12 }
  const muka = (x: number, y: number) => { const d = Math.max(0, Math.min(1, dalam(x, y) / L)); return o.alas(x, y) + o.tebal(x, y) * (0.94 + 0.22 * ombak(x, y)) * Math.sqrt(Math.max(0, 1 - (1 - d) ** 2)) }
  // ------------------------------------------------ the dark body
  const e = 0.75, mx = Math.max(2, Math.ceil((x1 - x0) / e)), my = Math.max(2, Math.ceil((y1 - y0) / e)), gelap = cat(0x1a2012, 0.8, B.tanah, 1.5), g = (i: number, m: number, p: number, q: number) => p + ((q - p) * i) / m
  // it stays inside the wavy outline, so no straight edge shows between the leaves
  const badan = Array.from({ length: my + 1 }, (_, i) => Array.from({ length: mx + 1 }, (_, k): Xy => { let x = g(k, mx, x0 + 0.35, x1 - 0.35), y = g(i, my, y0 + 0.35, y1 - 0.35); const c = Math.max(x0 + L, Math.min(x1 - L, x)), d = Math.max(y0 + L, Math.min(y1 - L, y)); for (let q = 0; q < 12 && dalam(x, y) < 0.32; q++) { x += (c - x) * 0.16; y += (d - y) * 0.16 } return [x, y] }))
  t.kulit.kisi(badan.map((b) => b.map(([x, y]): V3 => [x, y, o.alas(x, y) + Math.max(0, muka(x, y) - o.alas(x, y) - 0.3) * 0.94])), gelap)
  t.kulit.kisi(badan.map((b) => b.map(([x, y]): V3 => [x, y, o.alas(x, y) - 0.02])), gelap, true)
  // ------------------------------------------------ cards
  const kartu = (x: number, y: number, z: number, h: V3, s: number, gelapnya: number, lapis: NamaDaun, w: number, putar = a() * TAU) => {
    const r = Math.hypot(...h) || 1
    tulisKartu(t.daun, { c: [x, y, z], hadap: [h[0] / r + (a() - 0.5) * 0.9, h[1] / r + (a() - 0.5) * 0.9, h[2] / r + (a() - 0.5) * 0.7], pusat: [x - (h[0] / r) * 1.1, y - (h[1] / r) * 1.1, z - (h[2] / r) * 1.1 - 0.35], s, putar, lapis, w, dalam: gelapnya, lentur: 0.7, pola: 0.19 }, 1, false, a())
  }
  const jenis = o.daun ?? ["majemuk", "majemuk", "lebar"], daun = (): NamaDaun => jenis[Math.floor(a() * jenis.length)]!, warna = (tt = 0) => { const w = o.atas && a() < tt * tt * 0.95 ? o.atas : hijau; return w[Math.floor(a() * w.length)]! }
  const lembar = (x: number, y: number, z: number, h: V3, s: number, d: number, tt: number) => {
    kartu(x, y, z, h, s, d, daun(), warna(tt))
    const f = rata + (1 - rata) * bercak(x, y, z), r = Math.hypot(...h) || 1, u = Math.min(1, o.ungu(x, y, tt) * f * 0.86), m = o.jambu(x, y, tt) * f
    // blossom stands a hand's breadth outside the leaves: feathery sprays of small bracts, thickest where it catches the light
    for (let i = 0; i < 4; i++) if (a() < u * (1 - 0.15 * i)) { const p = 0.06 + 0.26 * a(); kartu(x + (h[0] / r) * p + (a() - 0.5) * 0.26, y + (h[1] / r) * p + (a() - 0.5) * 0.26, z + (h[2] / r) * p + (a() - 0.5) * 0.18, h, 0.11 + 0.11 * a(), d * 0.4, "kongea", kabut[Math.floor(a() * kabut.length)]!) }
    if (a() < m) kartu(x + (h[0] / r) * 0.1, y + (h[1] / r) * 0.1, z + (h[2] / r) * 0.1, h, 0.14 + 0.09 * a(), d * 0.4, "bugenvil", 0xffffff)
  }
  // small sprays where the eye meets it from the side; its broad back, seen from above only, makes do with larger ones
  const s = 0.23 / Math.sqrt(rapat)
  for (let x = x0 + s / 2; x < x1; x += s) for (let y = y0 + s / 2; y < y1; y += s) {
    const X = x + (a() - 0.5) * s, Y = y + (a() - 0.5) * s, d = dalam(X, Y)
    if (d < 0.05) continue
    const jauh = d > L * 1.15
    if (jauh && a() < 0.62) continue
    const z = muka(X, Y), q = 0.3, h: V3 = [(muka(X - q, Y) - muka(X + q, Y)) / (2 * q), (muka(X, Y - q) - muka(X, Y + q)) / (2 * q), 1], curam = Math.min(6, Math.hypot(h[0], h[1])), r = Math.hypot(...h), T = Math.min(1, 0.55 + 0.45 * (d / L))
    // a steep flank shows more leaf than its footprint: stack the cards down the slope
    const susun = Math.max(1, Math.round(Math.min(5, curam * 1.1)))
    for (let k = 0; k < susun; k++) { const f = (k + a()) / susun - 0.5; lembar(X + (h[0] / r) * 0.1 * f, Y + (h[1] / r) * 0.1 * f, z + f * s * curam + (a() - 0.5) * 0.14, h, jauh ? 0.23 + 0.13 * a() : 0.13 + 0.12 * a(), 0.05 + 0.24 * a(), T) }
    if (d > 0.4 && a() < 0.028) {
      // a spray arches up out of the mass
      const c = a() * TAU, P = 0.7 + a() * 1.3, p = Array.from({ length: 5 }, (_, i): V3 => { const f = i / 4; return [X + Math.cos(c) * P * f * f * 0.8, Y + Math.sin(c) * P * f * f * 0.8, z - 0.1 + P * (f - 0.36 * f * f)] })
      t.rinci.pipa(p, 0.006, 4, ranting, false)
      const u = o.ungu(X, Y, 1) * 1.2
      for (const c of p.slice(1)) for (let i = 0; i < 2; i++) kartu(c[0] + (a() - 0.5) * 0.12, c[1] + (a() - 0.5) * 0.12, c[2], [a() - 0.5, a() - 0.5, 0.6], 0.07 + a() * 0.05, 0, ...(a() < u ? ["kongea", kabut[i]!] as const : [daun(), warna()] as const))
    }
  }
  for (const [gx, gz] of o.gugus ?? []) {
    let y = y0; while (y < y1 - 0.2 && muka(gx, y) < gz) y += 0.06
    const m = 9 + Math.floor(a() * 12), lebar = 0.16 + 0.2 * a()
    for (let i = 0; i < m; i++) { const p = (a() + a() - 1) * lebar * 1.7, q = (a() + a() - 1) * lebar; kartu(gx + p, y - 0.14 - 0.12 * a() + Math.abs(p) * 0.2, gz + q, [p * 0.6, -0.8, 0.5], 0.1 + 0.07 * a(), 0, "bugenvil", 0xffffff) }
  }
  // ------------------------------------------------ the curtain that hangs from its rim
  const tepi: ReadonlyArray<readonly [string, number, number, number, number]> = [["s", x0, y0, x1, y0], ["t", x1, y0, x1, y1], ["n", x1, y1, x0, y1], ["b", x0, y1, x0, y0]]
  for (const [nama, ax, ay, bx, by] of tepi) {
    if (o.tanpa?.includes(nama)) continue
    const P = Math.hypot(bx - ax, by - ay), tx = (bx - ax) / P, ty = (by - ay) / P
    for (let q = 0.35; q < P - 0.35; q += 0.125 / rapat) {
      // the curtain follows the wavy outline, a little inside it
      let u = 0; { const cx = ax + tx * q, cy = ay + ty * q; while (u < L && dalam(cx - ty * u, cy + tx * u) < 0.1) u += 0.12 }
      u += a() * 0.55
      const sx = ax + tx * q - ty * u, sy = ay + ty * q + tx * u, J = o.jatuh(sx, sy), p = J * (0.4 + 0.6 * a()) * (0.72 + 0.4 * Math.sin(q * 1.4 + b0) * Math.sin(q * 0.47 + b0)), g0 = o.alas(sx, sy) + 0.5
      if (J < 0.05) continue
      for (let z = 0; z < p + 0.4; z += 0.2) lembar(sx + (a() - 0.5) * 0.24, sy + (a() - 0.5) * 0.24, g0 - z, [ty, -tx, 0.3], (0.16 + a() * 0.11) * (1 - (0.35 * z) / (p + 0.4)), 0.14 + 0.3 * a(), 0.5 * (1 - z / (p + 0.4)))
    }
  }
}

/** Pucuk rambat panjang yang melambai dari p ke arah q lalu merunduk, berdaun kecil-kecil di sepanjang ujungnya seperti untaian manik. */
export function pucuk(l: Lahan, a: () => number, p: V3, q: V3, lengkung = 0.5, bunga = 0.3, hijau: ReadonlyArray<number> = [0x47602c, 0x5c7734]) {
  const m = Math.max(9, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2]) / 0.085)), P = Array.from({ length: m + 1 }, (_, i): V3 => { const f = i / m, g = lengkung * Math.sin(f * Math.PI) + 0.07 * Math.sin(f * 11 + p[0]); return [p[0] + (q[0] - p[0]) * f + 0.06 * Math.sin(f * 9), p[1] + (q[1] - p[1]) * f + 0.06 * Math.cos(f * 7), p[2] + (q[2] - p[2]) * f + g] })
  l.t.rinci.pipa(P, (i) => 0.0065 - (0.004 * i) / m, 4, cat(0x5d5140, 0.3, B.kulithalus), false)
  for (let i = Math.ceil(m * 0.18); i <= m; i++) for (let k = 0; k < 2; k++) { const c = P[i]!; tulisKartu(l.t.daun, { c: [c[0] + (a() - 0.5) * 0.07, c[1] + (a() - 0.5) * 0.07, c[2] + (a() - 0.5) * 0.06], hadap: [a() - 0.5, a() - 0.5, 0.7], pusat: [c[0], c[1], c[2] - 0.5], s: 0.04 + 0.04 * a(), putar: a() * TAU, ...(a() < bunga ? { lapis: "kongea" as const, w: UNGU[i % 5]! } : { lapis: "lonjong" as const, w: hijau[i % hijau.length]! }), dalam: 0, lentur: 0.9, pola: 0.19 }, 1, false, a()) }
}

/** Batang rambat tua yang meliuk mendatar di antara pilar: jalan acak dari p sejauh `L` ke arah `g`. */
export function dahanTua(l: Lahan, a: () => number, p: V3, g: number, naik: number, L: number, r: number, cabang = 2) {
  const m = 12, P: Array<V3> = [p]
  let [x, y, z] = p, h = g, e = naik
  for (let i = 0; i < m; i++) { h += (a() - 0.5) * 0.9; e += (a() - 0.55) * 0.55; const d = L / m; x += Math.cos(h) * Math.cos(e) * d; y += Math.sin(h) * Math.cos(e) * d; z = Math.max(0.12, z + Math.sin(e) * d); P.push([x, y, z]) }
  l.t.kulit.pipa(P, (i) => r * (1 - (0.6 * i) / m), 6, KAYU, false)
  if (cabang > 0) for (const i of [4, 8]) dahanTua(l, a, P[i]!, h + (a() - 0.5) * 2, 0.3 + a() * 0.5, L * 0.55, r * 0.5, cabang - 1)
}

// ==================================================================================== the northern gate

export const lembut = (v: number, p: number, q: number) => { const u = Math.max(0, Math.min(1, (v - p) / (q - p))); return u * u * (3 - 2 * u) }

export function gerbangUtama(l: Lahan) {
  const a = seeded(411), t = l.t, [gx, gy] = POROS.p(0, V0), z0 = l.z(gx, gy), rangka = () => t.di(gx, gy, ALUN.arah, z0)
  rangka()
  for (const s of [1, -1] as const) sayap(l, new Cermin(t, s), a)
  rangka(); pulau(l, a)
  rangka(); paviliun(t)
  rangka(); samping(t)
  t.di(0, 0, 0, 0)
}

/** Satu sisi gerbang: pilar, balok pergola, atap rendah, kanopi lajur, dan timbunan bunganya. */
function sayap(l: Lahan, c: Cermin, a: () => number) {
  const t = l.t, j = t.kulit, timur = c.s > 0, S = (U: number, v: number): Xy => [c.s * U, n(v)]
  // ------------------------------------------------ river-stone piers along the lane, and two more rows under the leaves
  const besar: ReadonlyArray<Xy> = timur ? [[6.75, -124], [6.8, -130.3], [7.2, -136.8], [7.2, -143.4]] : [[6.72, -126.3], [6.62, -130.4], [6.72, -135.2], [6.9, -143.4]]
  const kecil: ReadonlyArray<readonly [number, number, number]> = timur ? [[6.8, -127.2, 0.2], [6.86, -133.9, 0.2]] : [[6.5, -127.35, 0.24], [6.66, -132.8, 0.2]]
  for (const [U, v] of besar) { const [x, y] = S(U, v); pilarBesar(t, x, y, { g: [-c.s * 0.44, 0] }) }
  for (const U of [11.6, 15.2]) for (const v of [-124.2, -130.4, -137, -143.4]) if (timur || U > 15 || v < -136.5) { const [x, y] = S(U, v); pilarBesar(t, x, y) }
  for (const [U, v, r] of kecil) { const [x, y] = S(U, v); t.kolomBatu(x, y, -0.5, 2.02, r + 0.04, r, BATU, 2); jepitan(t, x, y, 1.86, r, 3, 0.28) }
  for (const [U, v] of timur ? [[6.42, -137.6], [6.3, -140.9]] as const : [[6.12, -136.65], [6.24, -140.3]] as const) { const [x, y] = S(U, v); t.kolomBatu(x, y, -0.5, 3.5, 0.31, 0.27, BATU, 1.9); jepitan(t, x, y, 3.08, 0.28, 2, 0.3) }
  // dark posts stand among the stone ones
  for (const [U, v] of timur ? [[7.35, -141.3], [8.6, -139.2], [9.3, -133.4]] as const : [[6.14, -126.75], [7.3, -138.6], [7.5, -133.6]] as const) { const [x, y] = S(U, v); j.silinder(x, y, -0.4, 5, 0.07, 0.07, 10, BALOK_TUA, false) }

  // ------------------------------------------------ the beams that carry the flowers
  const lebar = (v: number) => (timur || v < -136.5 ? 16.2 : 7.6)
  for (const v of timur ? [-124.1, -130.35, -136.9, -143.4] : [-126.2, -130.35, -136.9, -143.4]) for (const e of [-0.27, 0.27]) c.balok(j, [5.3, n(v) + e, 5.08], [lebar(v), n(v) + e, 5.08], 0.1, 0.24, BALOK)
  for (const U of [6.35, 11.6, 15.2]) for (const e of [-0.27, 0.27]) c.balok(j, [U + e, n(-145.2), 5.3], [U + e, n(timur ? -122.9 : U < 7 ? -125 : -136.6), 5.3], 0.1, 0.22, BALOK)
  for (let U = 5.7; U < 16; U += 0.86) c.balok(t.rinci, [U, n(-145.4), 5.45], [U, n(timur ? -122.9 : U < 7.6 ? -125 : -136.6), 5.45], 0.06, 0.09, BALOK_TUA, false)
  // white globes hang under them
  for (const [U, v] of [[7.9, -133.6], [8.2, -127.2], [9.4, -139.6]] as const) { const [x, y] = S(U, v); t.rinci.silinder(x, y, 3.72, 4.95, 0.008, 0.008, 4, HITAM, false); bola(l, x, y, 3.44, 0.14, 0.9) }

  // ------------------------------------------------ the low roof over the pavement, turning the corner along the front
  if (timur) {
    const z = (_: number, y: number) => 2.36 + ((n(-123.5) - y) / 14.1) * 0.13, naik = (x: number, y: number) => z(x, y) + (x - 6.15) * 0.06
    atapSeng(t, 6.15, n(-137.6), 8.75, n(-123.4), naik, { rusuk: "x", jarak: 1.05, kasau: 0.77 })
    for (const U of [6.42, 8.5]) j.balok([U, n(-137.4), naik(U, n(-137.4)) - 0.23], [U, n(-123.6), naik(U, n(-123.6)) - 0.23], 0.09, 0.15, BALOK_TUA)
    atapSeng(t, 8.75, n(-125.4), 14.2, n(-123), () => 2.42, { rusuk: "y", jarak: 1.05, kasau: 0.77 }); for (const v of [-123.3, -125.1]) j.balok([8.75, n(v), 2.2], [14.1, n(v), 2.2], 0.09, 0.15, BALOK_TUA)
    for (const v of [-124, -130.3, -136.8]) jepitan(t, besar.find((p) => p[1] === v)![0], n(v), 1.78, 0.5, 2, 0.34, 1)
  }

  // ------------------------------------------------ the canopy over the lane: seamed sheets on crossed beams
  {
    const u0 = timur ? 1.1 : 1.04, u1 = 7.1, zt = timur ? 4.0 : 3.92
    const [p, q] = timur ? [u0, u1] : [-u1, -u0]
    atapSeng(t, p, n(-142.35), q, n(-136.95), () => zt, { rusuk: "y", jarak: 0.79 })
    for (const v of [-137.12, -137.5, -139.6, -141.75, -142.15]) c.balok(j, [u0 + 0.05, n(v), zt - 0.2], [u1 - 0.05, n(v), zt - 0.2], 0.085, 0.25, BALOK)
    for (const U of [1.5, 3.2, 4.9, 6.42]) for (const e of [-0.12, 0.12]) c.balok(j, [U + e, n(-142.3), zt - 0.43], [U + e, n(-137.0), zt - 0.43], 0.07, 0.2, BALOK_TUA)
    // braces spring from the island's columns to the beams
    for (const v of [-137.75, -141.5]) for (const e of [-0.13, 0.13]) { c.balok(j, [1.72, n(v) + e, 2.62], [2.65, n(v) + e, zt - 0.5], 0.05, 0.08, BALOK, false); c.balok(j, [1.7, n(v) + e, 2.95], [2.2, n(v) + e, zt - 0.5], 0.045, 0.07, BALOK, false) }
    // a slack white cable runs from the pergola to the canopy
    if (timur) t.rinci.pipa(Array.from({ length: 9 }, (_, i): V3 => { const f = i / 8; return [6.35 - 1.75 * f, n(-136.7) + 0.1 * f, 4.95 - 0.88 * f - 0.18 * Math.sin(f * Math.PI)] }), 0.012, 5, PUTIH, false)
  }
  if (timur) {
    t.dalam(3.69, n(-137.02) + 0.02, Math.PI, 3.67, () => {
      t.kulit.kotak(-0.25, -0.03, -0.128, 0.25, 0, 0.128, PUTIH, "n")
      t.kulit.dalam(-0.15, -0.033, 0, 0.083, 22, cat(0xc02a26, 0.2, B.polos, 0.6), 0.062); t.rinci.kotak(-0.195, -0.036, -0.018, -0.105, -0.032, 0.018, HITAM, "n")
      tulis(t.rinci, "MAKSIMUM", 0.085, 0.05, 0.042, HITAM, { rata: "tengah", tebal: 0, y: -0.034 }); tulis(t.rinci, "KETINGGIAN", 0.085, -0.02, 0.038, HITAM, { rata: "tengah", tebal: 0, y: -0.034 }); tulis(t.rinci, "2,8 M", 0.085, -0.09, 0.042, HITAM, { rata: "tengah", tebal: 0, y: -0.034 })
    })
    // two bent black pipes guard the foot of the jamb
    for (const v of [-138.9, -141.2]) t.kulit.pipa([[5.55, n(v), -0.1], [5.55, n(v), 0.22], [5.5, n(v), 0.31], [5.38, n(v) + 0.02, 0.34], [4.75, n(v) + 0.12, 0.34], [4.66, n(v) + 0.13, 0.3], [4.63, n(v) + 0.13, 0.16]], 0.045, 8, HITAM)
  }
  // the drain in the kerb's lee: dark slabs with pale joints
  for (let v = -125.4; v > -137.2; v -= 0.62) t.kulit.poligon(c.ring([[5.95, n(v - 0.6)], [6.3, n(v - 0.6)], [6.3, n(v)], [5.95, n(v)]]), Math.max(0.03, 0.17 - (n(v) < 6 ? 0.0 : (n(v) - 6) * -0.012)), cat(0x2b2c2d, 0.4, B.beton))

  // ------------------------------------------------ the mass of leaves and blossom itself
  const alas = () => 5.02, T = (k: readonly [number, number, number, number], o: Omit<Timbunan, "k">) => timbunan(l, a, { ...o, k: timur ? [k[0], n(k[1]), k[2], n(k[3])] : [-k[2], n(k[1]), -k[0], n(k[3])] })
  if (timur) {
    // mauve in front, where it bulges over the lane; green sprinkled with bougainvillea behind the canopy
    T([4.75, -141, 17, -122.6], { alas, L: 2.5, rapat: 1.35, rata: 0.55, tebal: (x) => 1.95 + 1.4 * lembut(x, 5, 9.5), jatuh: (x, y) => (y > n(-124.4) ? 1.8 : x < 7 ? 0.62 + 0.75 * lembut(y, n(-137), n(-131)) : 0.9), ungu: (x, y, q) => (0.35 + 0.65 * lembut(y, n(-140), n(-135))) * (1 - 0.7 * lembut(x, 9, 14)) * (0.55 + 0.6 * q), jambu: (x, _y, q) => 0.08 + 0.2 * q * lembut(x, 6, 10) })
    T([2.3, -148.6, 17, -140.6], { alas: (x) => 4.3 + 0.7 * lembut(x, 3, 7), L: 2.6, rapat: 1.2, tebal: (x) => 2.4 + 1.1 * lembut(x, 3, 6.5), jatuh: (_x, y) => (y < n(-146) ? 1.6 : 0.35), ungu: () => 0.12, jambu: (_x, _y, q) => 0.75 * q, hijau: [0x4a6430, 0x567334, 0x3f5729, 0x638038] })
  } else {
    // a dark curtain hangs far down before the first piers and along the lane
    T([4.15, -127.8, 10.4, -123.9], { alas: (x) => 3.75 + 0.6 * lembut(-x, 4.5, 7) - 0.55 * lembut(-x, 8.6, 10.2), L: 1.9, rapat: 1.35, tebal: () => 1.45, jatuh: (x) => 2.4 + 0.9 * lembut(-x, 6.6, 8) - 1.7 * lembut(-x, 8.9, 10.4), ungu: (x, y, q) => 0.12 + 0.2 * lembut(q, 0.3, 0.9) * lembut(x, -9.5, -5.5) + 0.12 * Math.sin(x * 2 + y), jambu: (_x, _y, q) => 0.04 + 0.1 * q, hijau: GELAP })
    T([4.25, -139, 7.75, -126.4], { alas: () => 4.75, L: 1.7, rapat: 1.35, rata: 0.35, tebal: () => 2.2, jatuh: (x) => (x > -6 ? 2.55 : 1), ungu: (_x, y, q) => 0.16 + 0.42 * lembut(q, 0.35, 0.8) * (0.6 + 0.4 * lembut(y, n(-138), n(-130))), jambu: (_x, _y, q) => 0.02 + 0.16 * q * q, hijau: GELAP })
    T([4.4, -147.6, 17, -137.4], { alas, L: 2.4, rapat: 1.2, rata: 0.6, tebal: (x) => 2.2 + 1.2 * lembut(-x, 6.5, 9.5), jatuh: (x, y) => (x > -6.6 ? 1.9 : y < n(-146) ? 1.8 : 0.8), ungu: (_x, _y, q) => 0.2 + 0.6 * q, jambu: (_x, _y, q) => 0.05 + 0.3 * q * q })
    // the row behind the arch carries the blossom right across the exit lane
    T([1.2, -148, 6.6, -142.9], { alas: () => 3.95, L: 1.5, rapat: 1.3, rata: 0.75, tebal: (x) => 1.2 + 0.5 * lembut(-x, 3, 6), jatuh: () => 0.45, ungu: (_x, _y, q) => 0.5 + 0.5 * q, jambu: () => 0.06, hijau: GELAP })
    for (const v of [-143.6, -147.2]) for (const e of [-0.12, 0.12]) j.balok([-6.4, n(v) + e, 3.82], [6.4, n(v) + e, 3.82], 0.09, 0.24, BALOK)
  }
  // old stems wind round the outer piers and wander between them; long shoots reach out over the lane
  for (const [U, v] of besar.slice(0, 3)) { const [x, y] = S(U, v); t.lilitan(a, x, y, -0.1, 4.9, 0.5, 0.05, KAYU, 0.2) }
  for (let i = 0; i < (timur ? 9 : 3); i++) { const [x, y] = S(7.4 + a() * 3.8, timur ? -122.7 - a() * 1.3 : -125.4 - a() * 1.2); dahanTua(l, a, [x, y, -0.05], (i % 2 ? 0.1 : Math.PI - 0.1) + (a() - 0.5) * 0.9, 0.55 + a() * 0.6, 3.6 + a() * 2.4, 0.06 + a() * 0.045) }
  for (const [p, q, h] of (timur
    ? [[[7.6, -124, 7], [6.4, -122.6, 8.6], 0.4], [[6.2, -133, 6.4], [4.4, -132.2, 7.3], 0.3], [[10, -126, 7.8], [9.4, -124.6, 9.6], 0.3]]
    : [[[4.8, -126.8, 5.4], [2.6, -126, 5.5], 0.9], [[5, -128, 5.9], [3.4, -127.4, 7], 0.6], [[6.6, -127.5, 6.8], [6.1, -126.8, 9], 0.3], [[7.6, -129, 7.2], [7.2, -128.6, 9.2], 0.3], [[5.4, -131, 6.2], [4, -130, 7.8], 0.5]]) as ReadonlyArray<readonly [V3, V3, number]>) pucuk(l, a, [c.s * p[0], n(p[1]), p[2]], [c.s * q[0], n(q[1]), q[2]], h)
}

/** Pulau batu di tengah: tembok, perdu, dua pasang kolom, kanopi kecil berambat, lengkung baja dan jamnya. */
function pulau(l: Lahan, a: () => number) {
  const t = l.t, j = t.kulit, batu = cat(0x5d5851, 0.45, B.batubelah), tepi = cat(0x77716a, 0.5, B.batubelah)
  // the wall: a low rounded front and higher blocks where the columns stand
  const luar: Array<Xy> = [[-1.5, n(-137.1)], [-1.87, n(-137.1)], [-1.87, n(-142.3)], [-1.35, n(-144.4)], [0, n(-145.3)], [1.35, n(-144.4)], [1.87, n(-142.3)], [1.87, n(-137.1)], [1.5, n(-137.1)], [1.5, n(-135.3)], [0.95, n(-134.8)], [0, n(-134.6)], [-0.95, n(-134.8)], [-1.5, n(-135.3)]]
  const isi = sisih([...luar, luar[0]!], 0.24).slice(0, -1)
  t.tembok(luar, -0.5, 0.38, batu); t.tembok(isi, 0.2, 0.38, batu, true); j.poligon(luar, 0.38, tepi, false, isi); j.poligon(isi, 0.27, cat(0x4a3d31, 0.3, B.tanah))
  for (const s of [-1, 1]) for (const [v0, v1] of [[-138.55, -136.75], [-142.45, -140.75]] as const) j.kotak(s < 0 ? -1.9 : 0.93, n(v0), -0.5, s < 0 ? -0.93 : 1.9, n(v1), 0.66, batu)
  {
    const peta = (p: ReadonlyArray<Xy>) => p.map(([u, w]): Xy => POROS.p(u, w + V0)), aspal = { lapis: "aspal" as const }, bata = cat(0xa59f94, 0.5, B.conblock)
    l.garis(peta(sisih([...luar.slice(-6), ...luar.slice(0, -6), ...luar.slice(-6, -5)], -0.34)), 0.1, cat(0xcac7bc, 0.65, B.polos, 0.95), null, { ...aspal, dz: 0.012 })
    l.hampar([[1.9, -141.2], [4.95, -141.2], [5.38, -139.2], [5.45, -136.8], [1.9, -136.8]].map(([u, v]) => POROS.p(u!, v!)), bata, { ...aspal, arah: ALUN.arah }); l.hampar([[-5.35, -141.2], [-1.9, -141.2], [-1.9, -136.8], [-5.85, -136.8], [-5.85, -139.4]].map(([u, v]) => POROS.p(u!, v!)), bata, { ...aspal, arah: ALUN.arah })
    const [gx, gy] = POROS.p(0, V0); l.di(gx, gy, ALUN.arah, l.z(gx, gy))
  }
  // shrubs with small pale leaves
  for (const [u, v, r, h] of [[-0.82, -135.75, 0.52, 0.78], [-0.2, -135.35, 0.55, 0.72], [0.5, -135.45, 0.55, 0.76], [1.0, -135.95, 0.45, 0.7], [-0.45, -136.3, 0.6, 0.86], [0.35, -136.4, 0.6, 0.88], [-0.3, -143.2, 0.7, 0.8], [0.45, -143.6, 0.6, 0.75], [0, -141.6, 0.7, 0.6]] as const) t.perdu(a, u, n(v), 0.25, r, h, [0x3f5a2b, 0x4b6a33, 0x547539], { pucuk: [0x7d9a4c, 0x92a963], s: 0.09, jenis: "pagar", rapat: 1.2 })
  j.kotak(-0.85, n(-140.4), 0.25, 0.8, n(-138.9), 1.5, cat(0x33383c, 0.35, B.polos, 0.8, 0.2))
  for (const s of [-1, 1]) for (const v of [-137.7, -141.55]) { t.kolomBatu(s * 1.47, n(v), 0.6, 3.5, 0.3, 0.27, BATU, 1.9); jepitan(t, s * 1.47, n(v), 2.48, 0.27, 2, 0.34) }

  // ------------------------------------------------ the little canopy, buried under a climber
  atapSeng(t, -2.12, n(-142), 1.9, n(-137), () => 2.94, { rusuk: "y", jarak: 0.8 })
  for (const v of [-137.15, -139.4, -141.8]) j.balok([-2.05, n(v), 2.76], [1.85, n(v), 2.76], 0.08, 0.2, BALOK_TUA)
  {
    const hijau = [0x3f5a2a, 0x4c6a32, 0x5a7a3a, 0x365023], P = (u: number, v: number, z: number, h: V3, s: number, d: number) => tulisKartu(t.daun, { c: [u, n(v), z], hadap: [h[0] + (a() - 0.5) * 0.8, h[1] + (a() - 0.5) * 0.8, h[2] + (a() - 0.5) * 0.6], pusat: [u - h[0], n(v) - h[1], z - h[2] - 0.3], s, putar: a() * TAU, lapis: a() < 0.75 ? "majemuk" : "semak", w: hijau[Math.floor(a() * 4)]!, dalam: d, lentur: 0.6, pola: 0.17 }, 1, false, a())
    for (let i = 0; i < 1500; i++) { const u = -1.45 + 2.6 * a(), z = 2.98 - (0.85 - 0.3 * Math.sin(u * 5) * Math.sin(u * 2.3)) * Math.pow(a(), 0.9); P(u, -136.95 + 0.28 * a() * (z > 2.7 ? 1 : 0.6), z, [0, 1, 0.4], 0.09 + 0.07 * a(), 0.12 + 0.4 * a()) }
    for (let i = 0; i < 700; i++) { const u = -1.9 + 3.6 * a(), v = -137.1 - 4.6 * a(); P(u, v, 2.98 + 0.22 * a() * (1 + 0.6 * Math.sin(u * 3 + v)), [0, 0.1, 1], 0.12 + 0.08 * a(), 0.1 + 0.2 * a()) }
    for (let i = 0; i < 160; i++) { const s = a() < 0.5 ? -1 : 1; P(s < 0 ? -2.12 - 0.1 * a() : 1.92 + 0.1 * a(), -137.2 - 4.4 * a(), 2.95 - 0.5 * a() * a(), [s, 0, 0.3], 0.15 + 0.09 * a(), 0.15 + 0.2 * a()) }
    for (let i = 0; i < 7; i++) t.rinci.pipa(Array.from({ length: 7 }, (_, k): V3 => [-1.2 + 0.36 * i + 0.1 * Math.sin(k * 1.7 + i), n(-137.25) + 0.12 * Math.sin(k + i * 2), 2.75 - 0.26 * k * (0.6 + 0.4 * ((i * 7) % 3) / 2)]), 0.013, 4, KAYU, false)
  }

  // ------------------------------------------------ the vault: dark steel, ribbed inside
  {
    const R = 1.5, r = 1.33, zc = 3.95, y0 = n(-141.3), y1 = n(-137.63), m = 26, P = (g: number, q: number, y: number): V3 => [Math.cos(g) * q, y, zc + Math.sin(g) * q], sudut = Array.from({ length: m + 1 }, (_, i) => (i / m) * Math.PI)
    // outside, inside, and the two rims
    j.kisi([sudut.map((g) => P(g, R, y1)), sudut.map((g) => P(g, R, y0))], BAJA, true); j.kisi([sudut.map((g) => P(g, r, y1)), sudut.map((g) => P(g, r, y0))], { ...BAJA, w: 0x3a3f43 })
    j.kisi([sudut.map((g) => P(g, r, y1)), sudut.map((g) => P(g, R, y1))], BAJA, true); j.kisi([sudut.map((g) => P(g, r, y0)), sudut.map((g) => P(g, R, y0))], BAJA)
    for (const q of [0.15, 0.95, 1.8, 2.65, 3.5]) j.kisi([sudut.map((g) => P(g, r - 0.05, y1 - q + 0.03)), sudut.map((g) => P(g, r - 0.05, y1 - q - 0.03))], { ...BAJA, w: 0x24282c })
    for (const g of [0.35, 0.8, 1.25, 1.89, 2.34, 2.79]) t.rinci.balok(P(g, r - 0.02, y1 - 0.05), P(g, r - 0.02, y0 + 0.05), 0.03, 0.03, { ...BAJA, w: 0x24282c }, false)
    // it rests on two beams along the canopies' edges
    for (const s of [-1, 1]) j.kotak(s * 1.415 - 0.11, y0 - 0.1, 3.72, s * 1.415 + 0.11, y1 + 0.06, zc + 0.03, BALOK_TUA)
  }
  // ------------------------------------------------ the clock: a grey dial in a square of tube, on a galvanised pyramid
  {
    const y = n(-139.24), kaki = 3.35, puncak = 4.18, sg = cat(0x7f9092, 0.75, B.polos, 0.6, 0.45), karat = cat(0x7d7263, 0.7, B.polos, 0.8, 0.3)
    for (const v of [-138.75, -139.75]) j.balok([-1.6, n(v), 3.24], [1.6, n(v), 3.24], 0.08, 0.2, BALOK_TUA); for (const u of [-0.42, 0.42]) j.balok([u, n(-141.4), 3.1], [u, n(-137.6), 3.1], 0.07, 0.13, BALOK_TUA)
    for (let g = 0; g < 4; g++) t.dalam(-0.02, y, (g * Math.PI) / 2, 0, () => {
      j.bidang([[-0.47, -0.47, kaki], [0.47, -0.47, kaki], [0.22, -0.22, puncak], [-0.22, -0.22, puncak]], sg)
      for (const [u, w, z] of [[-0.3, 0.03, 0.34], [0.21, 0.022, 0.24]] as const) { const q = (z1: number) => -0.47 + (0.25 * (z1 - kaki)) / (puncak - kaki) - 0.003; t.rinci.bidang([[u, q(kaki), kaki], [u + w, q(kaki), kaki], [u * 0.7 + w * 0.5, q(kaki + z), kaki + z], [u * 0.7, q(kaki + z), kaki + z]], karat) }
    })
    j.kotak(-0.24, y - 0.22, puncak, 0.2, y + 0.22, puncak + 0.03, sg)
    t.dalam(-0.02, y, 0, 4.6, () => {
      // the tube frame with its rounded corners
      const q = 0.375, k = 0.07, p: Array<V3> = []
      for (const [cx, cz, g0] of [[q - k, q - k, 0], [-q + k, q - k, 1], [-q + k, -q + k, 2], [q - k, -q + k, 3]] as const) for (let i = 0; i <= 4; i++) { const g = ((g0 + i / 4) * Math.PI) / 2; p.push([cx + Math.cos(g) * k, 0, cz + Math.sin(g) * k]) }
      j.pipa([...p, p[0]!], 0.022, 7, HITAM, false); j.balok([0, 0, -q], [0, 0, -0.42], 0.05, 0.05, HITAM); for (const s of [-1, 1]) j.balok([s * 0.31, 0, 0], [s * q, 0, 0], 0.025, 0.025, HITAM, false)
      j.silinder(0, 0, 0, 0, 0.01, 0.01, 3, HITAM)
      for (const f of [0, Math.PI]) t.dalam(0, 0, f, 0, () => {
        j.dalam(0, -0.045, 0, 0.325, 36, cat(0x5d6163, 0.2, B.polos, 0.8, 0, 0.12), 0); j.dalam(0, -0.048, 0, 0.335, 36, HITAM, 0.308)
        for (let i = 1; i <= 12; i++) { const g = Math.PI / 2 - (i / 12) * TAU; tulis(j, String(i), Math.cos(g) * 0.243, Math.sin(g) * 0.243 - 0.033, 0.068, HITAM, { rata: "tengah", tebal: 0, y: -0.0495, renggang: 0.7 }); t.rinci.balok([Math.cos(g) * 0.29, -0.0495, Math.sin(g) * 0.29], [Math.cos(g) * 0.305, -0.0495, Math.sin(g) * 0.305], 0.003, 0.012, HITAM, false) }
        // it stopped at two minutes to five, as in the photographs
        const jarum = (g: number, L: number, w: number) => { const s = Math.sin(g), c = Math.cos(g); j.bidang([[-s * 0.05 - c * w, -0.054, -c * 0.05 + s * w], [-s * 0.05 + c * w, -0.054, -c * 0.05 - s * w], [s * L + c * w * 0.6, -0.054, c * L - s * w * 0.6], [s * L - c * w * 0.6, -0.054, c * L + s * w * 0.6]], HITAM) }
        jarum(((4 + 58 / 60) / 12) * TAU, 0.17, 0.016); jarum((58 / 60) * TAU, 0.25, 0.011); j.dalam(0, -0.056, 0, 0.022, 12, HITAM, 0)
      })
      // the drum between both dials
      const D = 20; j.kisi([0.045, -0.045].map((y) => Array.from({ length: D + 1 }, (_, i): V3 => [Math.cos((i / D) * TAU) * 0.33, y, Math.sin((i / D) * TAU) * 0.33])), HITAM); j.kisi([0.045, -0.045].map((y) => Array.from({ length: D + 1 }, (_, i): V3 => [Math.cos((i / D) * TAU) * 0.33, y, Math.sin((i / D) * TAU) * 0.33])), HITAM, true)
    })
  }
  // ------------------------------------------------ the pair of discs on one slim post before the wall
  {
    const y = n(-134.42), pipa = cat(0xb9bec1, 0.2, B.polos, 0.5, 0.6), X = 0.04
    j.silinder(X, y, -0.1, 1.34, 0.022, 0.022, 10, pipa)
    t.dalam(X, y, Math.PI, 1.04, () => {
      // seen from the campus the blue one hangs on the left
      for (const [u, w] of [[-0.3, 0x24288f], [0.31, 0xc02a26]] as const) { j.dalam(u, -0.03, 0, 0.3, 30, cat(w, 0.15, B.polos, 0.55), 0); t.dalam(u, -0.024, Math.PI, 0, () => j.dalam(0, 0, 0, 0.3, 30, cat(0x9a9d9e, 0.2, B.polos, 0.5, 0.5), 0)) }
      j.kotak(0.12, -0.036, -0.045, 0.5, -0.031, 0.045, PUTIH, "n")
      const G = Math.SQRT1_2 * 1.28, A = (p: number, q: number): V3 => [-0.3 + (p - q) * G, -0.034, (p + q) * G]
      j.bidang([A(-0.02, -0.055), A(0.22, -0.055), A(0.22, 0.055), A(-0.02, 0.055)], PUTIH); j.bidang([A(-0.23, 0), A(0, -0.17), A(0, 0.17)], PUTIH)
    })
  }
  // a small antenna panel looks over the vault from the east
  j.silinder(1.72, n(-140.4), 3.9, 6.05, 0.018, 0.015, 8, cat(0x9da2a4, 0.2, B.polos, 0.5, 0.6)); j.kotak(1.5, n(-140.46), 5.55, 1.94, n(-140.34), 5.86, PUTIH, ""); t.rinci.silinder(1.72, n(-140.4), 6.05, 6.4, 0.008, 0.006, 5, HITAM)
}

/** Paviliun beratap limas biru baja di balik timbunan barat. */
function paviliun(t: Tukang) {
  const j = t.kulit, x0 = -13.05, x1 = -8.2, y0 = n(-136.3), y1 = n(-127.1), ze = 5.52, zp = 6.66, c = cat(0x5b8a9a, 0.4, B.polos, 0.55, 0.25), rusuk = cat(0x93b5bf, 0.35, B.polos, 0.6, 0.3), xm = (x0 + x1) / 2, r = (x1 - x0) / 2 - 0.65
  const P: V3 = [xm, y1 - r - 0.6, zp], Q: V3 = [xm, y0 + r + 0.6, zp], A: V3 = [x0, y0, ze], C: V3 = [x1, y0, ze], D: V3 = [x1, y1, ze], E: V3 = [x0, y1, ze]
  j.bidang([A, C, Q], c); j.bidang([C, D, P, Q], c); j.bidang([D, E, P], c); j.bidang([E, A, Q, P], c)
  // standing seams run down every slope
  const garis = (p: V3, q: V3) => j.balok([p[0], p[1], p[2] + 0.02], [q[0], q[1], q[2] + 0.02], 0.035, 0.05, rusuk, false)
  for (const [p, q] of [[A, Q], [C, Q], [D, P], [E, P], [P, Q]] as const) garis(p, q)
  for (let i = 1; i < 7; i++) { const x = x0 + ((x1 - x0) * i) / 7, f = 1 - Math.abs(x - xm) / ((x1 - x0) / 2); garis([x, y1, ze], [x, y1 + (P[1] - y1) * f, ze + (zp - ze) * f]); garis([x, y0, ze], [x, y0 + (Q[1] - y0) * f, ze + (zp - ze) * f]) }
  for (let i = 1; i < 12; i++) { const y = y0 + ((y1 - y0) * i) / 12, f = Math.min(1, (y - y0) / (Q[1] - y0), (y1 - y) / (y1 - P[1])); for (const [x, s] of [[x0, 1], [x1, -1]] as const) garis([x, y, ze], [x + s * ((x1 - x0) / 2) * f, y, ze + (zp - ze) * f]) }
  t.pelat([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], ze - 0.17, ze, BALOK_TUA, BALOK_TUA, cat(0x2a2826, 0.3, B.papan))
  // piers, a low beam and a glazed screen between them
  for (const x of [x0 + 0.5, x1 - 0.45]) for (const y of [y0 + 0.5, (y0 + y1) / 2, y1 - 0.5]) { t.kolomBatu(x, y, -0.5, ze - 0.45, 0.33, 0.27, BATU, 1.9); jepitan(t, x, y, ze - 0.62, 0.28, 2, 0.35) }
  for (const y of [y0 + 0.5, y1 - 0.5]) j.balok([x0 + 0.1, y, 2.55], [x1 - 0.1, y, 2.55], 0.12, 0.26, BALOK)
  j.kotak(x0 + 0.5, y0 + 2.2, -0.4, x1 - 0.5, y1 - 3.6, 4.9, cat(0x3b3733, 0.45, B.papan), "k")
  t.dalam(-10.95, y1 - 0.62, Math.PI, 0, () => { t.pita(0, 1.3, 0.05, 2.42, { w: 0x1d2327, nyala: 0.4 }, PUTIH, 0.65, 0.02, 0, [2.05]) })
  j.kotak(x0 + 1.05, y1 - 0.75, 3.1, x0 + 1.85, y1 - 0.62, 3.42, cat(0xe9e9e2, 0.2, B.polos, 0.5, 0, 0.5), "")
}

/** Atap-atap rendah di samping pergola: pos jaga dan ruang tunggu, menurut citra 2024. */
function samping(t: Tukang) {
  const j = t.kulit, seng = cat(0xb7ae98, 0.55, B.spandek, 0.85, 0.1), dinding = cat(0xb9b4a8, 0.55, B.plester), kaca = { w: 0x232b30, nyala: 0.35 }
  const rumah = (x0: number, v0: number, x1: number, v1: number, h: number, buka: string) => {
    const y0 = n(v0), y1 = n(v1), R: Array<Xy> = [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
    t.pelat(R, h - 0.14, h, seng, BALOK, BALOK_TUA)
    for (let y = y0 + 0.4; y < y1; y += 0.9) t.rinci.balok([x0 + 0.05, y, h - 0.2], [x1 - 0.05, y, h - 0.2], 0.06, 0.12, BALOK, false)
    const m = 0.55; t.tiapSisi([[x0 + m, y0 + m], [x1 - m, y0 + m], [x1 - m, y1 - m], [x0 + m, y1 - m]], (L, i) => {
      if (!buka.includes("stnb"[i]!)) { t.dinding(0, L, -0.4, h - 0.14, dinding); return }
      t.dinding(0, L, -0.4, h - 0.14, dinding, t.jajar(0, L, 2.3, 1.7, (a, b, k) => (k % 3 === 1 ? { a, b: a + 0.95, z0: 0.05, z1: 2.15, pintu: cat(0x4a5560, 0.3), kusen: { cat: PUTIH } } : { a, b, z0: 0.95, z1: 2.15, kusen: { cat: PUTIH, kolom: 2 }, kaca })))
    })
  }
  rumah(-21.2, -139.6, -14.9, -130.6, 3.05, "tn"); rumah(15.9, -140.7, 25.6, -131.9, 3.05, "bn")
  atapSeng(t, -23.8, n(-142.4), -21.3, n(-133.5), () => 2.6, { rusuk: "x", w: seng }); atapSeng(t, -21.3, n(-142.4), -14.9, n(-139.7), () => 2.62, { rusuk: "y", w: seng }); atapSeng(t, 15.9, n(-131.9), 25.6, n(-130.5), () => 2.7, { rusuk: "y" }); atapSeng(t, 15.9, n(-142.1), 25.6, n(-140.7), () => 2.7, { rusuk: "y" })
  for (const [x, v] of [[-23.5, -142], [-23.5, -133.9], [-23.5, -138], [-18.2, -142.1], [-15.1, -142.1], [16.2, -130.7], [20.7, -130.7], [25.3, -130.7], [16.2, -141.9], [20.7, -141.9], [25.3, -141.9]] as const) j.kotak(x - 0.05, n(v) - 0.05, -0.4, x + 0.05, n(v) + 0.05, 2.65, BALOK_TUA, "ka")
}

/** Kotak-kotak yang pohon hasil citranya diganti: yang terbaca sebagai tajuk di sana adalah timbunan bunga dan jamuju. */
export const TATA_ULANG_GERBANG: ReadonlyArray<readonly [number, number, number, number]> = [
  [-20.5, -147, 15, -121], [-15.5, -196, 21, -158.5], [-20, -218, -11, -186], [15.5, -210, 28, -183],
  // the gardens of both pavilions, and the court of the Physics building
  [-72, -226, -20, -155.5], [20, -222, 72, -155.5], [-21, -156, -14, -148], [-41, -151, -33, -143], [20, -147, 27, -138]
]
/** Pohon pembingkai jalur masuk dan jamuju tinggi di sekitar kedua gerbang: x, y, jari-jari tajuk, tinggi, jenis, ragam. */
export const POHON_GERBANG: ReadonlyArray<readonly [number, number, number, number, string, number]> = [
  [-12.4, -124.4, 8.6, 27, "kenari", 0], [-10.6, -109, 9.4, 26, "kenari", 1], [-17.4, -96.4, 8.2, 24, "kenari", 2],
  [17.3, -127.6, 9.2, 23.5, "kenari", 1], [11.7, -112.4, 8.2, 24, "kenari", 2], [11.8, -97.2, 6.4, 21, "rindang", 1], [23.6, -104, 8.4, 23, "kenari", 0],
  // the park's trees on the axis stay low: from the drive one sees the sky through the arch
  [-9.9, -252.6, 5.2, 21, "gersang", 1], [15.2, -245.2, 8.6, 16.5, "rindang", 0],
  // conifers beside the southern gate and on the eastern lawn, each found in two or three photographs
  [22.6, -188.6, 2.5, 26, "jamuju", 4], [23.1, -204.2, 3.1, 31, "jamuju", 5], [37.2, -194.2, 3.6, 33, "jamuju", 5], [37, -200.2, 4.2, 36, "jamuju", 3], [36.6, -206.4, 3.8, 31, "jamuju", 5],
  [-15.9, -193, 3.1, 31, "jamuju", 3], [-15.4, -200, 3.3, 32, "jamuju", 3], [-14.9, -206.8, 3.5, 29, "jamuju", 4], [-31.5, -191.9, 2.7, 15, "jamuju", 4], [-30.3, -199.4, 2.8, 17, "jamuju", 3], [-29.5, -207.7, 3.7, 19, "jamuju", 4],
  // round the western pavilion, from the aerial photographs
  [-29.1, -163.6, 6.6, 23, "rindang", 5], [-17.7, -163.4, 4.8, 17, "rindang", 1], [-38, -165.5, 4.2, 14, "rindang", 3], [-46.6, -165, 5.2, 16, "rindang", 0], [-45, -173, 6.4, 19, "rindang", 1], [-54, -174.5, 5.6, 18, "rindang", 5], [-60.5, -165.2, 5.2, 15, "rindang", 3], [-15, -152.8, 3.4, 8, "kecil", 1],
  [-56, -180.5, 5.5, 18, "rindang", 1], [-45.4, -181.2, 5.8, 19, "rindang", 0], [-44.5, -190.5, 7.4, 21, "rindang", 1], [-60, -193.5, 8, 22, "kenari", 0], [-42.6, -203.8, 7.4, 22, "rindang", 2], [-63.3, -211, 6.2, 18, "kenari", 2], [-52, -211.5, 6.2, 19, "kenari", 1], [-41.5, -211.8, 6, 18, "rindang", 0], [-52.5, -200, 5.5, 17, "rindang", 3],
  [-28.3, -218, 4.8, 13.5, "rindang", 5], [-58.5, -221.6, 4.4, 12, "rindang", 4], [-66.5, -224, 3.5, 8.5, "kecil", 1],
  // and round the eastern one
  [25.9, -164.8, 2.5, 14.3, "rindang", 5], [28.6, -160.6, 5.4, 13.5, "kenari", 0], [42.6, -162.4, 4.8, 11.5, "rindang", 1], [53, -162.3, 6, 18, "rindang", 3], [52.7, -173.7, 6.4, 19, "rindang", 0], [52.9, -179.5, 5.5, 18, "rindang", 1], [57.6, -184.5, 7.5, 22, "kenari", 0], [57.6, -196.5, 8.5, 24, "kenari", 1], [66.5, -191.5, 8.5, 24, "raksasa", 0],
  [67, -207.5, 8, 22, "kenari", 2], [55.4, -205.2, 6, 19, "rindang", 2], [50.9, -193.9, 3.4, 11, "palem", 0], [46.5, -216.8, 4.6, 12.5, "rindang", 5], [62.8, -218.5, 2.5, 6.5, "kecil", 1], [42.1, -214.5, 2, 5, "kecil", 0]
]
