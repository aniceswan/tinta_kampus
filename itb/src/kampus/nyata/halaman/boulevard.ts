/**
 * Boulevard dan penyeberangan di ujung selatannya: batu kubus 10 cm yang digelar per petak 1,4 m bernat pucat, ubin
 * pemandu, saluran melintang, jalur kerikil, bangku gelap yang menahan tanggul rumput, lampu berlengan dengan spanduk,
 * dan persimpangan yang batunya melingkar. Ukurannya dibaca dari foto A2613-ITB-Boulevard 1–4 dan foto penyeberangan
 * 29 Juli 2025 yang kameranya sudah dipecahkan dan lantainya diluruskan ke bidang tanah.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { ALUN, BANGKU, KERIKIL, petaAlun, rumputAlun, setempatAlun, TANGGUL, tepiBoulevard } from "../alun.ts"
import { B, type Cat, type V3 } from "../gedung/tukang.ts"
import { HIJAU } from "../lapis.ts"
import type { LapisTanah } from "../tanah.ts"
import type { Lahan } from "./lahan.ts"

const TAU = Math.PI * 2, C = Math.cos(ALUN.arah), S = Math.sin(ALUN.arah)
const cat = (w: number, k = 0.3, b: number = B.polos, r = 1, m = 0, e = 0): Cat => ({ b, w, k, r, m, e })

/** Bingkai sejajar poros kampus: (u ke timur, v ke utara) ke meter peta, dan sebaliknya. */
export interface Bingkai { readonly p: (u: number, v: number) => Xy; readonly i: (x: number, y: number) => Xy }
export const BINGKAI_ALUN: Bingkai = { p: petaAlun, i: setempatAlun }
/** Dari penyeberangan ke Jalan Ganesha: v = y peta di sumbunya; `geser` memindahkan sumbunya ke timur. */
export const bingkaiPoros = (geser = 0): Bingkai => ({
  p: (u, y) => [-2.1 - 0.029 * y + (u + geser) * C, y + (u + geser) * S],
  i: (x, y) => { const u = (x + 2.1 + 0.029 * y) / (C + 0.029 * S); return [u - geser, y - u * S] }
})

/** Biru batu tulis pada lampu dan tonggak. */
export const TULIS = 0x46494f, BIRU = 0x2450a4
const nat = cat(0xaaa69b, 0.45), gelap = cat(0x17181a, 0.2)

// ---------------------------------------------------------------- paving
export interface Gelar {
  readonly w: number
  readonly k?: number
  readonly lapis: LapisTanah
  /** Panjang petak di sepanjang v; bawaannya 1,38 m. */
  readonly L?: number
  /** Batas kiri dan kanan yang boleh melengkung menurut v. */
  readonly kiri?: (v: number) => number
  readonly kanan?: (v: number) => number
  readonly lebarNat?: number
  readonly warnaNat?: Cat
}
/**
 * Batu kubus 10 cm dalam petak-petak: kolom batu di antara garis `us` sejajar v, nat pucat di antara petak, dan nat
 * melintang yang bergeser setengah petak dari kolom ke kolom.
 */
export function petakKubus(l: Lahan, F: Bingkai, us: ReadonlyArray<number>, v0: number, v1: number, benih: number, o: Gelar) {
  const a = seeded(benih), L = o.L ?? 1.38, kiri = o.kiri ?? (() => -Infinity), kanan = o.kanan ?? (() => Infinity), t = (o.lebarNat ?? 0.022) / 2, c = o.warnaNat ?? nat
  const nada = (f: number, h: number) => { const q = (s: number, g: number) => Math.max(0, Math.min(255, Math.round(((o.w >> s) & 255) * f * g))); return (q(16, 1 + h) << 16) | (q(8, 1) << 8) | q(0, 1 - h) }
  const bidang = (u0: number, u1: number, a0: number, a1: number, isi: (p: Array<Xy>) => void) => {
    // cut to the border, in short steps where that curves
    const beda = Math.max(...[kiri, kanan].map((f) => { const d = Math.abs(f(a0) - f(a1)); return Number.isFinite(d) ? d : 0 })), n = beda > 0.03 ? Math.ceil((a1 - a0) / 0.35) : 1
    for (let i = 0; i < n; i++) {
      const p = a0 + ((a1 - a0) * i) / n, q = a0 + ((a1 - a0) * (i + 1)) / n, k0 = Math.max(u0, kiri(p)), k1 = Math.max(u0, kiri(q)), r0 = Math.max(k0, Math.min(u1, kanan(p))), r1 = Math.max(k1, Math.min(u1, kanan(q)))
      if (r0 - k0 < 0.004 && r1 - k1 < 0.004) continue
      isi([F.p(k0, p), F.p(r0, p), F.p(r1, q), F.p(k1, q)])
    }
  }
  for (let i = 0; i + 1 < us.length; i++) {
    const u0 = us[i]!, u1 = us[i + 1]!, n = Math.max(1, Math.round((u1 - u0) / 0.1)), fase = (i % 2 ? 0.5 : 0) * L
    for (let b = v0 - fase; b < v1; b += L) {
      const p = Math.max(v0, b), q = Math.min(v1, b + L)
      if (q - p < 0.02) continue
      const s = Math.floor(a() * 16) * 0.16, g = a() * 2.56, m: Cat = cat(nada(0.94 + a() * 0.12, (a() - 0.5) * 0.05), o.k ?? 0.4, B.kubus, 0.95)
      bidang(u0, u1, p, q, (r) => l.hampar(r, m, { lapis: o.lapis, dz: 0.004, uv: (x, y) => { const [u, v] = F.i(x, y); return [((u - u0) / (u1 - u0)) * n * 0.16 + s, v * 1.6 + g] } }))
      if (b > v0) bidang(u0, u1, b - t, b + t, (r) => l.hampar(r, c, { lapis: o.lapis, dz: 0.007 }))
      if (i > 0) bidang(u0 - t, u0 + t, p, q, (r) => l.hampar(r, c, { lapis: o.lapis, dz: 0.0075 }))
    }
  }
}

/** Ubin pemandu 30 cm dengan empat gelang memanjang yang menonjol, di sepanjang garis (u tetap, v berjalan atau sebaliknya). */
export function pemandu(l: Lahan, F: Bingkai, p: Xy, q: Xy, lapis: LapisTanah, w = 0xa06f3a, wm = 0xb98a52) {
  const L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / 0.3)), tx = (q[0] - p[0]) / L, ty = (q[1] - p[1]) / L, a = seeded(Math.round(p[0] * 90 + p[1] * 31 + 700)), P = (s: number, e: number): Xy => F.p(p[0] + tx * s - ty * e, p[1] + ty * s + tx * e), j = l.t.rinci
  const muda = cat(wm, 0.55, B.beton, 1)
  l.t.di(0, 0, 0, 0)
  for (let i = 0; i < n; i++) {
    const s0 = (i / n) * L, s1 = ((i + 1) / n) * L, f = 0.92 + a() * 0.16, c = cat((Math.round(((w >> 16) & 255) * f) << 16) | (Math.round(((w >> 8) & 255) * f) << 8) | Math.round((w & 255) * f), 0.6, B.beton, 1)
    l.hampar([P(s0 + 0.002, -0.142), P(s1 - 0.002, -0.142), P(s1 - 0.002, 0.142), P(s0 + 0.002, 0.142)], c, { lapis, dz: 0.012, arah: a() * 6 })
    for (let k = 0; k < 4; k++) {
      // a bar with rounded ends: a raised octagon with soft shoulders
      const e = (k - 1.5) * 0.071, m = (s0 + s1) / 2, h = (s1 - s0) / 2 - 0.014, z = l.z(...P(m, e)) + 0.012
      const bentuk = (b: number, d: number): ReadonlyArray<Xy> => [[-h + d, -b * 0.55], [-h + b + d, -b], [h - b - d, -b], [h - d, -b * 0.55], [h - d, b * 0.55], [h - b - d, b], [-h + b + d, b], [-h + d, b * 0.55]]
      const K = [bentuk(0.021, 0).map(([s, d]) => { const [x, y] = P(m + s, e + d), f1 = Math.abs(s) > h - 0.03 ? Math.sign(s) * 0.6 : 0, f2 = Math.sign(d) * 0.6; return j.v(x, y, z, tx * f1 - ty * f2, ty * f1 + tx * f2, 0.75, x, y, c) }), bentuk(0.014, 0.007).map(([s, d]) => { const [x, y] = P(m + s, e + d); return j.v(x, y, z + 0.006, 0, 0, 1, x, y, muda) })] as const
      for (let q0 = 0; q0 < 8; q0++) { const q1 = (q0 + 1) % 8; j.i3(K[0][q0]!, K[0][q1]!, K[1][q1]!); j.i3(K[0][q0]!, K[1][q1]!, K[1][q0]!) }
      for (let q0 = 1; q0 < 7; q0++) j.i3(K[1][0]!, K[1][q0]!, K[1][q0 + 1]!)
    }
  }
}

/** Saluran melintang bertutup pelat beton 52 cm; di tiap sambungannya celah pendek tempat air turun. */
export function saluran(l: Lahan, v: number, u0: number, u1: number, benih: number) {
  const a = seeded(benih), F = BINGKAI_ALUN, o = { lapis: "andesit" as const }, n = Math.round((u1 - u0) / 0.525), w = (u1 - u0) / n, kotak = (p: number, q: number, r: number, s: number, c: Cat, dz: number, b = false) => l.hampar([F.p(p, r), F.p(q, r), F.p(q, s), F.p(p, s)], c, { ...o, dz, ...(b ? { arah: a() * 6 } : {}) })
  for (let i = 0; i < n; i++) {
    const p = u0 + i * w, tengah = Math.abs(p + w / 2) < 1.05
    kotak(p + 0.004, p + w - 0.004, v - 0.168, v + 0.168, cat(tengah ? [0x7d7a68, 0x827e6c, 0x787563][i % 3]! : [0x857c70, 0x8d8478, 0x7e766b, 0x8a8073][i % 4]!, 0.7, B.beton), 0.009, true)
    if (i > 0) { kotak(p - 0.005, p + 0.005, v - 0.168, v + 0.168, gelap, 0.0105); kotak(p - 0.022, p + 0.022, v - 0.09, v + 0.09, gelap, 0.011) }
  }
  for (const s of [-1, 1]) kotak(u0, u1, v + s * 0.176 - 0.006, v + s * 0.176 + 0.006, cat(0x34332f, 0.4), 0.0105)
}

/** Kerikil sungai yang pipih: kubah kecil bersisi enam, tersebar rapat di antara dua garis. */
export function kerikilLepas(l: Lahan, F: Bingkai, v0: number, v1: number, u0: (v: number) => number, u1: (v: number) => number, rapat: number, benih: number, w: ReadonlyArray<number> = [0x4b4c4e, 0x5b5b5a, 0x3e4043, 0x6a6863, 0x55504a, 0x74716a]) {
  const a = seeded(benih), j = l.t.rinci, n = Math.round((v1 - v0) * (u1((v0 + v1) / 2) - u0((v0 + v1) / 2)) * rapat)
  l.t.di(0, 0, 0, 0)
  for (let i = 0; i < n; i++) {
    const v = v0 + a() * (v1 - v0), p = u0(v) + 0.03, q = u1(v) - 0.03, [x, y] = F.p(p + a() * (q - p), v), r = 0.018 + a() * a() * 0.026, e = r * (0.55 + a() * 0.35), g = a() * TAU, c = Math.cos(g), s = Math.sin(g), z = l.z(x, y) + 0.008, h = e * (0.45 + a() * 0.4), k = cat(w[Math.floor(a() * w.length)]!, 0.35, B.polos, 0.8), mx = (a() - 0.5) * 0.5, my = (a() - 0.5) * 0.5
    const o = j.v(x, y, z + h, mx, my, 0.9, x, y, k), f = Array.from({ length: 6 }, (_, m) => { const t = (m / 6) * TAU, X = Math.cos(t) * r, Y = Math.sin(t) * e; return j.v(x + X * c - Y * s, y + X * s + Y * c, z, Math.cos(t + g) * 0.85, Math.sin(t + g) * 0.85, 0.5, x + X, y + Y, k) })
    for (let m = 0; m < 6; m++) j.i3(o, f[m]!, f[(m + 1) % 6]!)
  }
}

/** Daun gugur: belah ketupat kecil yang sedikit melengkung, kuning sampai cokelat. */
export function daunGugur(l: Lahan, n: number, di: (a: () => number) => Xy, benih: number, tinggi?: (x: number, y: number) => number, warna?: ReadonlyArray<number>, besar = 1) {
  const a = seeded(benih), j = l.t.rinci, W = warna ?? [0xb48a2c, 0x8a6a30, 0x6d4f2c, 0xc49a35, 0x5f4a2e, 0x97803c, 0x7a5a33]
  l.t.di(0, 0, 0, 0)
  for (let i = 0; i < n; i++) {
    const [x, y] = di(a), g = a() * TAU, L = (0.05 + a() * 0.05) * besar, w = L * (0.32 + a() * 0.14), c = Math.cos(g), s = Math.sin(g), z = (tinggi ? tinggi(x, y) : l.z(x, y)) + 0.012, k = cat(W[Math.floor(a() * W.length)]!, 0.2, B.polos, 1.1), P = (p: number, q: number, h: number) => j.v(x + p * c - q * s, y + p * s + q * c, z + h, (a() - 0.5) * 0.7, (a() - 0.5) * 0.7, 0.85, p, q, k)
    const m = [P(-L, 0, 0), P(0, -w, 0.004 + a() * 0.02), P(L, 0, a() * 0.016), P(0, w, 0.004 + a() * 0.02)]
    j.i3(m[0]!, m[1]!, m[2]!); j.i3(m[0]!, m[2]!, m[3]!); j.i3(m[0]!, m[2]!, m[1]!); j.i3(m[0]!, m[3]!, m[2]!)
  }
}

// ---------------------------------------------------------------- furniture
/**
 * Lampu poros: umpak limas, tiang kanal yang terbuka ke arah jalan, dan bilah melandai dengan pita LED di perutnya.
 * Lengannya ke +x setempat. `spanduk`: corak muka selatannya (0 ungu, 1 biru malam); `selatan` menandai sisi mana itu.
 */
export function lampuPoros(l: Lahan, x: number, y: number, arah: number, spanduk: 0 | 1 | null = null, selatan: 1 | -1 = -1) {
  const t = l.di(x, y, arah), j = t.kulit, b = cat(TULIS, 0.18, B.polos, 0.7, 0.12), umpak = cat(0x8b949d, 0.35, B.beton, 0.9), tepi = cat(0x4b5157, 0.4, B.beton)
  for (const g of [0, 1, 2, 3]) t.dalam(0, 0, (g * Math.PI) / 2, 0, () => { j.bidang([[-0.39, -0.39, -0.12], [0.39, -0.39, -0.12], [0.39, -0.39, 0.055], [-0.39, -0.39, 0.055]], tepi); j.bidang([[-0.39, -0.39, 0.055], [0.39, -0.39, 0.055], [0.175, -0.175, 0.35], [-0.175, -0.175, 0.35]], umpak) })
  j.poligon([[-0.175, -0.175], [0.175, -0.175], [0.175, 0.175], [-0.175, 0.175]], 0.35, umpak)
  // the post: a channel, its open side to the path
  const Z = 3.08, p = 0.12, q = 0.105, d = 0.045
  j.kotak(-p, -q, 0.35, p, q, Z, b, "tak"); j.bidang([[d, -q + 0.012, 0.35], [d, q - 0.012, 0.35], [d, q - 0.012, Z], [d, -q + 0.012, Z]], { ...b, w: 0x1d2230 })
  for (const s of [-1, 1]) { const e = s * q, f = s * (q - 0.012); j.bidang(s < 0 ? [[p, e, 0.35], [p, f, 0.35], [p, f, Z], [p, e, Z]] : [[p, f, 0.35], [p, e, 0.35], [p, e, Z], [p, f, Z]], b); j.bidang(s < 0 ? [[p, f, 0.35], [d, f, 0.35], [d, f, Z], [p, f, Z]] : [[d, f, 0.35], [p, f, 0.35], [p, f, Z], [d, f, Z]], { ...b, w: 0x2a3040 }) }
  // the blade
  const atas: ReadonlyArray<Xy> = [[-0.4, 3.29], [0.12, 3.39], [0.97, 3.55]], bawah: ReadonlyArray<Xy> = [[-0.4, 3.21], [-0.12, 3.05], [0.14, 3.06], [0.97, 3.43]], e = 0.1
  const muka: Array<Xy> = [...bawah, ...[...atas].reverse()]
  for (const s of [-1, 1]) {
    const k = [[0, 1, 5, 6], [1, 2, 5], [2, 3, 4, 5]].map((r) => r.map((i): V3 => [muka[i]![0], s * e, muka[i]![1]]))
    for (const r of k) j.bidang(s < 0 ? r : r.reverse(), b)
  }
  for (let i = 0; i + 1 < atas.length; i++) j.bidang([[atas[i]![0], -e, atas[i]![1]], [atas[i + 1]![0], -e, atas[i + 1]![1]], [atas[i + 1]![0], e, atas[i + 1]![1]], [atas[i]![0], e, atas[i]![1]]], b)
  for (let i = 0; i + 1 < bawah.length; i++) j.bidang([[bawah[i]![0], e, bawah[i]![1]], [bawah[i + 1]![0], e, bawah[i + 1]![1]], [bawah[i + 1]![0], -e, bawah[i + 1]![1]], [bawah[i]![0], -e, bawah[i]![1]]], { ...b, w: 0x2c3342 })
  j.bidang([[0.97, -e, 3.43], [0.97, e, 3.43], [0.97, e, 3.55], [0.97, -e, 3.55]], b); j.bidang([[-0.4, e, 3.21], [-0.4, -e, 3.21], [-0.4, -e, 3.29], [-0.4, e, 3.29]], b)
  const h = (u: number) => 3.06 + ((u - 0.14) / 0.83) * 0.37 - 0.004
  j.bidang([[0.17, 0.062, h(0.17)], [0.94, 0.062, h(0.94)], [0.94, -0.062, h(0.94)], [0.17, -0.062, h(0.17)]], { b: B.polos, w: 0xe9e6da, r: 0.5, e: 1 })
  t.rinci.kotak(-0.045, selatan * 0.108 - 0.002, 1.62, 0.045, selatan * 0.108 + 0.002, 1.68, cat(0xdadcdc, 0.2), "")
  if (spanduk !== null) {
    const kain = (w: number): Cat => cat(w, 0.08, B.polos, 1.3), x0 = -0.9, x1 = -0.22, z0 = 0.55, z1 = 3.02
    for (const z of [z0 + 0.01, z1 - 0.01]) t.rinci.balok([-0.1, 0, z], [x0 - 0.02, 0, z], 0.022, 0.022, cat(0xb9bdc0, 0.2, B.polos, 0.5, 0.6))
    t.dalam((x0 + x1) / 2, 0, selatan < 0 ? 0 : Math.PI, 0, () => {
      const w = (x1 - x0) / 2, m = t.kulit, r = t.rinci, garis = (z: number, g: number, c: number, a0 = 0.06, a1 = 0.94) => r.bidang([[-w + a0 * 2 * w, -0.006, z], [-w + a1 * 2 * w, -0.006, z], [-w + a1 * 2 * w, -0.006, z + g], [-w + a0 * 2 * w, -0.006, z + g]], kain(c))
      const dasar = spanduk === 0 ? [0x6f4a8c, 0x4f3479, 0x7a4386, 0x93528f] : [0x6d2430, 0x232c54, 0x1f2f5e, 0x31457c]
      for (let i = 0; i < 4; i++) { const a = z0 + ((z1 - z0) * i) / 4, c = z0 + ((z1 - z0) * (i + 1)) / 4; m.bidang([[-w, -0.004, a], [w, -0.004, a], [w, -0.004, c], [-w, -0.004, c]], kain(dasar[i]!)) }
      // no words: only the bands and boxes one makes out from the path
      if (spanduk === 0) { for (let i = 0; i < 6; i++) { const z = 2.36 - i * 0.29; garis(z, 0.13, 0xddd3e2, i % 2 ? 0.08 : 0.2, i % 2 ? 0.8 : 0.92); garis(z + 0.16, 0.035, 0xb77fb4, 0.1, 0.62) } garis(2.72, 0.1, 0xc9a9d2, 0.1, 0.9); garis(2.58, 0.05, 0xd98a8a, 0.1, 0.7); garis(0.6, 0.14, 0xa77bb4, 0.06, 0.94) }
      else { garis(2.05, 0.62, 0x8fa0c8, 0.25, 0.78); garis(2.4, 0.42, 0xc7cbe0, 0.36, 0.66); garis(1.62, 0.26, 0xe6e6ee, 0.34, 0.66); garis(1.36, 0.06, 0xd8c3a4, 0.2, 0.8); garis(1.22, 0.05, 0xb9b3c4, 0.24, 0.76); garis(2.86, 0.07, 0xd9d6e2, 0.14, 0.5) }
      m.bidang([[w, 0.004, z0], [-w, 0.004, z0], [-w, 0.004, z1], [w, 0.004, z1]], kain(0xb4b2bb))
    })
  }
  const g = j.peta(0.62, 0); l.terang(g[0], g[1], 3.4, 8.5, 0.95, 0xfff0d8)
}

/**
 * Tonggak pembatas: pita baja yang ditekuk seperti huruf U terbalik, panel biru berlambang di paruh bawahnya, umpak beton.
 * Sisi terbukanya menghadap ±y setempat.
 */
export function tonggak(l: Lahan, x: number, y: number, arah: number, w = TULIS) {
  const t = l.di(x, y, arah), j = t.kulit, pita = cat(w, 0.22, B.polos, 0.62, 0.2), dalam: Cat = { ...pita, w: 0x2c323f }, sisi: Cat = { ...pita, w: 0x5b6577 }, H = 1.0
  const kaki = cat(0xb7ad97, 0.6, B.beton)
  j.poligon([[-0.15, -0.11], [0.15, -0.11], [0.15, 0.11], [-0.15, 0.11]], 0.065, kaki)
  for (const g of [0, 1, 2, 3]) { const c = g % 2 ? 0.15 : 0.21, a = g % 2 ? 0.21 : 0.15, p = g % 2 ? 0.11 : 0.15, q = g % 2 ? 0.15 : 0.11; t.dalam(0, 0, (g * Math.PI) / 2, 0, () => j.bidang([[-c, -a, -0.08], [c, -a, -0.08], [p, -q, 0.065], [-p, -q, 0.065]].map((v): V3 => [v[0]!, v[1]!, v[2]!]), kaki)) }
  // outline of the band seen from its open side; its width narrows towards the top
  const luar: Array<Xy> = [[-0.135, 0.06], [-0.128, 0.09], [-0.062, H - 0.05], [-0.052, H - 0.018], [-0.034, H], [0.034, H], [0.052, H - 0.018], [0.062, H - 0.05], [0.128, 0.09], [0.135, 0.06]], e = (z: number) => 0.092 - 0.02 * z, T = 0.011
  const isi = luar.map(([u, z]): Xy => [u - Math.sign(u) * T, z > H - 0.03 ? z - T : z])
  for (let i = 0; i + 1 < luar.length; i++) {
    const [u0, z0] = luar[i]!, [u1, z1] = luar[i + 1]!, [a0, b0] = isi[i]!, [a1, b1] = isi[i + 1]!
    j.bidang([[u0, e(z0), z0], [u0, -e(z0), z0], [u1, -e(z1), z1], [u1, e(z1), z1]], pita); j.bidang([[a0, -e(b0), b0], [a0, e(b0), b0], [a1, e(b1), b1], [a1, -e(b1), b1]], dalam)
    j.bidang([[u0, -e(z0), z0], [a0, -e(b0), b0], [a1, -e(b1), b1], [u1, -e(z1), z1]], sisi); j.bidang([[a0, e(b0), b0], [u0, e(z0), z0], [u1, e(z1), z1], [a1, e(b1), b1]], sisi)
  }
  const biru = cat(BIRU, 0.12, B.polos, 0.5), putih = cat(0xe8e9ea, 0.15, B.polos, 0.7), g = (z: number) => 0.126 - 0.0737 * ((z - 0.09) / (H - 0.14)) + 0.0002
  for (const f of [0, Math.PI]) t.dalam(0, 0, f, 0, () => { j.bidang([[-g(0.075), -0.078, 0.075], [g(0.075), -0.078, 0.075], [g(0.55), -0.074, 0.55], [-g(0.55), -0.074, 0.55]], biru); t.rinci.dalam(0, -0.08, 0.3, 0.043, 18, putih, 0.022); t.rinci.dalam(0, -0.0795, 0.3, 0.011, 8, putih); j.bidang([[-0.052, -0.07, H - 0.13], [0.052, -0.07, H - 0.13], [0.04, -0.07, H - 0.03], [-0.04, -0.07, H - 0.03]], biru) })
  j.bidang([[-g(0.55), -0.074, 0.55], [g(0.55), -0.074, 0.55], [g(0.55), 0.074, 0.55], [-g(0.55), 0.074, 0.55]], biru)
}

/** Kerucut lalu lintas jingga bergelang putih di alas hitam. */
export function kerucut(l: Lahan, x: number, y: number, arah = 0.3) {
  const t = l.di(x, y, arah), j = t.kulit, w = cat(0xdf5a20, 0.25, B.polos, 0.8), z = (h: number) => 0.13 - 0.115 * (h / 0.7)
  j.kotak(-0.18, -0.18, 0, 0.18, 0.18, 0.03, cat(0x222223, 0.3), "k"); j.silinder(0, 0, 0.03, 0.72, z(0), z(0.7), 16, w)
  for (const [p, q] of [[0.3, 0.42], [0.5, 0.58]] as const) t.kulit.silinder(0, 0, p, q, z(p - 0.03) + 0.003, z(q - 0.03) + 0.003, 16, cat(0xe9e9e4, 0.3, B.polos, 0.6), false)
}

/** Letak lampu di sepanjang Boulevard: v dan setengah jaraknya. */
const LAMPU: ReadonlyArray<Xy> = [[-24.3, 3.0], [-30.5, 3.1], [-37, 3.3], [-43.7, 3.5], [-49.5, 3.85], [-55.3, 4.1], [-61.1, 4.4]]
const BLV0 = -66.2, BLV1 = -24.35

export function boulevard(l: Lahan) {
  const F = BINGKAI_ALUN, t = l.t, o = { lapis: "andesit" as const }, tepi = tepiBoulevard, a = seeded(77)
  petakKubus(l, F, [-5.3, -4.82, -3.44, -2.08, -0.7, 0.7, 2.08, 3.44, 4.82, 5.3], BLV0, BLV1, 5, { w: 0x737a80, k: 0.42, lapis: "andesit", kiri: (v) => -tepi(v), kanan: tepi })
  for (const s of [-1, 1]) {
    pemandu(l, F, [s * 1.11, BLV0], [s * 1.11, BLV1], "andesit")
    // pale border, pebbles, tan border along the benches; the lines follow the paving's slowly widening edge
    const jalur = (p: number, q: number, c: Cat, dz: number, uv?: (x: number, y: number) => Xy) => { for (let v = BLV0; v < BLV1 - 1e-6; v += 1.395) { const w = Math.min(BLV1, v + 1.395), r: Array<Xy> = [F.p(s * (tepi(v) + p), v), F.p(s * (tepi(v) + q), v), F.p(s * (tepi(w) + q), w), F.p(s * (tepi(w) + p), w)]; l.hampar(s > 0 ? r : r.reverse(), c, { ...o, dz, ...(uv ? { uv } : {}) }) } }
    jalur(0, 0.075, cat(0xb7b3a7, 0.5, B.beton), 0.012); jalur(0.075, KERIKIL + 0.02, cat(0x4e4f50, 0.35, B.kerikil), 0.006, (x, y) => [x * 1.4, y * 1.4]); jalur(KERIKIL + 0.02, KERIKIL + 0.12, cat(0xa8977b, 0.6, B.beton), 0.016)
    kerikilLepas(l, s > 0 ? F : { p: (u, v) => F.p(-u, v), i: F.i }, TANGGUL.v0 - 1.2, BLV1, (v) => tepi(v) + 0.08, (v) => tepi(v) + KERIKIL, 95, 90 + s)
  }
  for (const [i, [v, u]] of LAMPU.entries()) {
    // the drain crosses the whole paving just south of every pair
    const e = tepi(v - 0.65)
    saluran(l, v - 0.65, -e, e, 300 + i)
    const kain = i === 0 ? 1 : i < 3 ? 0 : null
    for (const s of [-1, 1] as const) { const [x, y] = F.p(s * u, v); lampuPoros(l, x, y, ALUN.arah + (s < 0 ? 0 : Math.PI), kain, s < 0 ? -1 : 1) }
  }

  // ------------------------------------------------ benches: long dark blocks with a rounded, lighter seat
  const badan = cat(0x3f454d, 0.4, B.plester, 0.95), duduk = cat(0x6d747d, 0.45, B.plester, 0.9), P: ReadonlyArray<Xy> = [[0.07, -0.12], [0.07, 0.24], [0.015, 0.285], [0.0, 0.33], [0.025, 0.372], [0.08, 0.385], [0.45, 0.385]]
  t.di(0, 0, 0, 0)
  for (const s of [-1, 1]) for (const [v0, v1] of [[-62.9, -54.7], [-54.5, -46.3], [-46.1, -37.9], [-37.7, -31.2], [-31, -24.5]] as const) {
    const n = Math.ceil((v1 - v0) / 1.05), titik = (v: number, [d, h]: Xy): V3 => { const [x, y] = F.p(s * (tepi(v) + KERIKIL + 0.1 + d), v); return [x, y, ALUN.alas - 0.06 + h] }
    t.kulit.kisi(P.map((p) => Array.from({ length: n + 1 }, (_, i) => titik(v0 + ((v1 - v0) * i) / n, p))), (i) => (i < 2 ? badan : duduk), s > 0)
    for (const [v, f] of [[v0, -1], [v1, 1]] as const) { const r = [...P, [0.45, -0.12] as Xy].map((p) => titik(v, p)); t.kulit.bidang((s > 0) === f < 0 ? r : r.reverse(), badan) }
    if (v0 > -60) { const q = [0.12, 0.45].map((d) => [v0 - 0.2, v0].map((v) => titik(v, [d, 0.3]))); t.kulit.bidang(s > 0 ? [q[0]![0]!, q[1]![0]!, q[1]![1]!, q[0]![1]!] : [q[0]![1]!, q[1]![1]!, q[1]![0]!, q[0]![0]!], gelap) }
  }

  // ------------------------------------------------ the lawns, climbing to the feet of the great trees
  l.muka.di(0, 0)
  for (const s of [-1, 1]) {
    const baris: Array<Array<V3>> = [], n = 17, m = 78
    for (let i = 0; i <= m; i++) {
      const v = TANGGUL.v0 + ((TANGGUL.v1 - TANGGUL.v0) * i) / m
      baris.push(Array.from({ length: n + 1 }, (_, k): V3 => { const d = 8.18 * (k / n) ** 1.15, U = tepi(v) + KERIKIL + BANGKU + d, [x, y] = F.p(s * U, v), h = rumputAlun(U + (k === 0 ? 0.001 : 0), v, s < 0) ?? 0; return [x, y, Math.max(ALUN.alas + h + (h > 0.05 ? 0.035 * Math.sin(U * 1.9 + v * 1.3) * Math.sin(v * 0.7 + U) : 0), l.tanah.medan.tinggi(x, y) + (h < 0.1 ? 0.06 : 0.1))] }))
    }
    l.muka.kisi(baris, { b: B.rumput, w: HIJAU }, s < 0)
    // bare, trodden earth and old leaves round the trunks
    daunGugur(l, 420, (r) => { const v = TANGGUL.v0 + 1 + r() * (TANGGUL.v1 - TANGGUL.v0 - 1.5); return F.p(s * (tepi(v) + 1.6 + r() * r() * 7), v) }, 610 + s)
  }
  daunGugur(l, 60, (r) => F.p((r() - 0.5) * 9.4, BLV0 + r() * (BLV1 - BLV0)), 640)
  // bollards close the path to cars; one cone stands in the gap
  for (const u of [-6.2, -3.72, -1.26, 1.26, 3.72, 6.2]) { const [x, y] = F.p(u, -65.1 + (a() - 0.5) * 0.06); tonggak(l, x, y, ALUN.arah + (a() - 0.5) * 0.05) }
  { const [x, y] = F.p(0.1, -64.6); kerucut(l, x, y) }
}

// ---------------------------------------------------------------- the crossing
/** Pusat lingkaran batu di persimpangan, dan jari-jari terluarnya. */
export const PUSAT_SILANG = { x: 0.418, y: -85.1, r: 9.35 } as const
/**
 * Batu-batu di penyeberangan mengikuti busur: barisnya 10 cm, bergeser separuh dari baris ke baris, dengan busur nat
 * putih tiap 1,45 m dan pita beton rata di tepi aspalnya.
 */
export function penyeberangan(l: Lahan) {
  const { x: X, y: Y, } = PUSAT_SILANG, F = BINGKAI_ALUN, a = seeded(83), o = { lapis: "andesit" as const }
  // between the bollards and the rings: paler stones, no carpet
  petakKubus(l, F, [-6.6, -5.5, -4.13, -2.75, -1.38, 0, 1.38, 2.75, 4.13, 5.5, 6.6], -72.6, BLV0, 9, { w: 0x85837c, k: 0.5, lapis: "andesit", warnaNat: cat(0x9b978b, 0.5), lebarNat: 0.016 })
  const LEBAR = 0.3626
  // every ring is four courses of stones; the pattern runs along the arc
  for (let i = 0; i < 25; i++) {
    const r0 = Math.max(0.05, 0.41 + (i - 1) * LEBAR), r1 = 0.41 + i * LEBAR
    if (r0 > 9.1 - 0.02) break
    const r2 = Math.min(r1, 9.1), rm = (r0 + r2) / 2, n = Math.max(10, Math.ceil((TAU * r2) / 0.75)), keliling = Math.max(1, Math.round((TAU * rm) / 1.84)) * 2.56, g0 = a() * 2.56, s0 = i * 0.64
    for (let k = 0; k < n; k++) {
      const p = (k / n) * TAU, q = ((k + 1) / n) * TAU, T = (g: number, r: number): Xy => [X + Math.cos(g) * r, Y + Math.sin(g) * r], tengah = (p + q) / 2
      // where the wheels run the stones are worn paler; the rest has darkened
      const lintas = Math.exp(-(((Math.abs(Math.cos(tengah) * rm) - 1.1) / 0.8) ** 2)), f = 0.9 + 0.1 * lintas + 0.05 * Math.sin(tengah * 3 + i) + (a() - 0.5) * 0.05, w = [0x79, 0x70, 0x65].map((c) => Math.min(255, Math.round(c * f)))
      l.hampar([T(p, r0), T(p, r2), T(q, r2), T(q, r0)], cat((w[0]! << 16) | (w[1]! << 8) | w[2]!, 0.5, B.kubus, 0.95), { ...o, dz: 0.009, uv: (x, y) => { const g = Math.atan2(y - Y, x - X), d = Math.atan2(Math.sin(g - tengah), Math.cos(g - tengah)) + tengah, r = Math.hypot(x - X, y - Y); return [((r - r0) / LEBAR) * 0.64 + s0, (d / TAU) * keliling + g0] } })
    }
  }
  for (const r of [0.41, 1.86, 3.31, 4.75, 6.22, 7.66]) {
    // the white mortar has crumbled here and there
    const n = Math.ceil(r * 5)
    for (let k = 0; k < n; k++) if (a() > 0.1) l.busur(X, Y, r, 0.014 + a() * 0.012, cat([0xb9b4a6, 0xa9a497, 0xc4bfb1][k % 3]!, 0.5), (k / n) * TAU, ((k + 0.99) / n) * TAU, { ...o, dz: 0.0115 })
  }
  l.busur(X, Y, 9.225, 0.25, cat(0x9c978b, 0.7, B.beton), 0, TAU, { ...o, dz: 0.0105 })
  l.busur(X, Y, 9.1, 0.012, cat(0x4a4740, 0.4), 0, TAU, { ...o, dz: 0.0125 })
}

/**
 * Pohon-pohon besar di kedua sisi Boulevard: batangnya tepat di belakang bangku, tajuknya condong ke luar dan bertemu di
 * atas jalan. x, y, jari-jari tajuk, tinggi, jenis, purwarupa.
 */
export const POHON_BOULEVARD: ReadonlyArray<readonly [number, number, number, number, string, number]> = ([
  [7.3, -58, 7.4, 20.5, 0], [7.5, -50, 7.6, 19, 1], [7.4, -42, 7.2, 21, 2], [7.7, -34, 7.4, 19.5, 0], [8.3, -27.4, 6.4, 18, 1],
  [-7.4, -59, 7.6, 20, 1], [-7.3, -51.6, 7.2, 21, 2], [-7.6, -45, 7.4, 19, 0], [-7.4, -38, 7.6, 20.5, 1], [-8.83, -29.66, 6.8, 18.5, 3]
] as const).map(([u, v, R, H, n]) => { const [x, y] = petaAlun(u, v); return [x, y, R, H, "kenari", n] as const })
