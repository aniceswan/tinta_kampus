/**
 * Gerbang selatan di Jalan Ganesha: tugu tembaga bertiang bendera di pulau batu, portal balok gelap dengan pilon berbilah di
 * antara kedua lajur, timbunan bugenvil di atas pergola batu kali, dan perabot di kedua trotoarnya.
 *
 * Bingkainya poros kampus: u ke timur, v = y peta di sumbunya, tinggi mutlak dari datum. Letak dan ukurannya dipecahkan
 * bersama dari dua foto jalan (2021 dan 2025) dan satu foto dari jalur masuk; skalanya dikunci citra udara. Susur tangan,
 * ubin pemandu, dan tonggak barat dibaca dari citra 2024. Yang tertutup bunga (baris kolom kedua dan seterusnya, ruang di
 * bawahnya) mengikuti jarak baris depannya.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { ALUN } from "../alun.ts"
import { B, type Cat, type Tukang, type V3 } from "../gedung/tukang.ts"
import { lebarTulisan, tulis } from "../huruf.ts"
import { BIRU, pemandu, petakKubus, tonggak, TULIS } from "./boulevard.ts"
import { BALOK, BALOK_TUA, BATU, dahanTua, HITAM, KAYU, lembut, pucuk, PUTIH, timbunan, type Timbunan } from "./gerbang.ts"
import { tulisKartu } from "../tumbuh.ts"
import { bola, kansten, POROS, ubinTitik } from "./jalur-masuk.ts"
import type { Lahan } from "./lahan.ts"

const TAU = Math.PI * 2, V0 = -187
const cat = (w: number, k = 0.3, b: number = B.polos, r = 1, m = 0, e = 0): Cat => ({ b, w, k, r, m, e })
/** v peta menjadi ordinat setempat bingkai gerbang. */
const n = (v: number) => v - V0
/** Tinggi muka tanah di titik (u, v). */
const dasar = (l: Lahan, u: number, v: number) => { const [x, y] = POROS.p(u, v); return l.z(x, y) }
const GALVANIS = cat(0x9aa1a6, 0.35, B.polos, 0.55, 0.55), PUCAT = cat(0xb4ab99, 0.6, B.beton)
/** Bunga di penyeberangan: jambu pucat, lebih merah daripada di gerbang utara. */
const SALMON = [0xb8736c, 0xa5646a, 0xc48a7a, 0x9a5f69, 0xae7b70] as const

export function gerbangSelatan(l: Lahan) {
  const a = seeded(421), t = l.t, [gx, gy] = POROS.p(0, V0), rangka = () => t.di(gx, gy, ALUN.arah, 0)
  tugu(l, a)
  rangka(); portal(l)
  rangka(); sayapTimur(l, a)
  rangka(); sayapBarat(l, a)
  rangka(); timbunanBunga(l, a)
  trotoar(l, a)
  t.di(0, 0, 0, 0)
}

// ==================================================================================== the copper drum on its island

/** Setengah lebar pulau (sampai tepi luar garis putihnya) menurut v. */
const LEBAR: ReadonlyArray<Xy> = [[-184, 0.8], [-193, 1.2], [-203.5, 1.65], [-207.5, 1.8]]
const setengah = (v: number) => { for (let i = 0; i + 1 < LEBAR.length; i++) { const [p, a] = LEBAR[i]!, [q, b] = LEBAR[i + 1]!; if (v >= q) return a + ((b - a) * (p - v)) / (p - q) } return 1.8 }

function tugu(l: Lahan, a: () => number) {
  const F = POROS, t = l.t, V = -207.4, as = { lapis: "aspal" as const }, nat = cat(0x6f726c, 0.5)
  // outline, `e` inside the white line: down the west side, round the front, up the east side
  const sisi = [-184, -188.5, -193, -198, -203.5, -207.5], tepi = (e: number): Array<Xy> => [...sisi.map((v): Xy => [e - setengah(v), v]), ...Array.from({ length: 19 }, (_, i): Xy => { const g = Math.PI + (Math.PI * (i + 1)) / 20; return [Math.cos(g) * (1.8 - e), -207.5 + Math.sin(g) * (1.37 - e)] }), ...[...sisi].reverse().map((v): Xy => [setengah(v) - e, v])].map(([u, v]) => F.p(u!, v!))
  l.garis(tepi(0.06), 0.12, cat(0xd6d3c8, 0.55, B.polos, 0.95), null, { ...as, dz: 0.012 })
  l.hampar(tepi(0.32), cat(0x17181a, 0.3), { ...as, dz: 0.013, ke: t.kulit }); l.hampar(tepi(0.36), cat(0x9ea59c, 0.55, B.keramik, 0.8), { ...as, dz: 0.03, ke: t.kulit, arah: ALUN.arah })
  // joints: radial round the drum, square across the tail
  for (let i = 0; i < 13; i++) { const g = Math.PI * (0.94 + (i * 1.12) / 12), c = Math.cos(g), s = Math.sin(g), R = 1 / Math.hypot(c / 1.42, s / 1.0); l.garis([F.p(c * 0.95, V + s * 0.95), F.p(c * R, V + s * R)], 0.012, nat, null, { ...as, dz: 0.034 }) }
  for (let v = -205.6; v < -185; v += 0.95) for (const s of [-1, 1]) l.garis([F.p(s * (dinding(v) + 0.14), v), F.p(s * (setengah(v) - 0.37), v)], 0.012, nat, null, { ...as, dz: 0.034 })

  const [x, y] = F.p(0, V), z0 = l.z(x, y) + 0.02, j = l.di(x, y, ALUN.arah, z0).kulit, r = t.rinci
  const gelap = cat(0x26211d, 0.35, B.polos, 0.85), SABAK = [0x6d6456, 0x5d564d, 0x776c5d, 0x655c50, 0x575049, 0x7b6b56, 0x605850] as const
  // ------------------------------------------------ the foot: upright slabs of brown slate with open joints
  { const m = 38, R = 0.85; 
    // fine-grained slabs, each a tone of its own, streaked where the water runs down and dark along the ground
    for (let i = 0; i < m; i++) {
      const q = R + (a() - 0.5) * 0.01, g0 = ((i + 0.16 * Math.sin(i * 2.3)) / m) * TAU + 0.004, g1 = ((i + 1 + 0.16 * Math.sin((i + 1) * 2.3)) / m) * TAU - 0.004, w = SABAK[(i * 5) % 7]!, geser = a() * 9
      j.kisi(Array.from({ length: 6 }, (_, k) => Array.from({ length: 6 }, (_, h): V3 => { const g = g0 + ((g1 - g0) * h) / 5; return [Math.cos(g) * q, Math.sin(g) * q, -0.25 + (0.83 * k) / 5] })), (k, h) => {
        const f = (0.86 + 0.3 * Math.abs(Math.sin(h * 1.7 + geser)) - 0.22 * Math.max(0, Math.sin(h * 2.9 + geser * 3))) * (k < 2 ? 0.66 : 0.9 + 0.12 * Math.sin(k * 1.9 + geser * 2)), c = [16, 8, 0].map((b) => Math.min(255, Math.round(((w >> b) & 255) * f))) as [number, number, number]
        return cat((c[0] << 16) | (c[1] << 8) | c[2], 0.8, B.plester, 1.05)
      })
    }
    j.busur(0, 0, R - 0.03, -0.25, 0.58, 40, gelap); j.cincin(0, 0, 0.578, 0.6, R, 40, gelap, 0, TAU); r.cincin(0, 0, 0.018, R, R + 0.07, 40, gelap, 0, TAU) }
  for (const [R, za, zb] of [[0.885, 0.58, 0.635], [0.93, 0.635, 0.69], [0.975, 0.69, 0.75]] as const) { j.busur(0, 0, R, za, zb, 44, gelap); j.cincin(0, 0, za, R - 0.08, R, 44, gelap, 0, TAU, true) }
  // ------------------------------------------------ ten plates of verdigris copper, three low steps, and the block that holds the pole
  {
    const R = 1.04, HIJAU = [0x6d9286, 0x789d90, 0x618779, 0x80a497, 0x6f9589] as const, tembaga = (w: number) => cat(w, 0.7, B.plester, 0.85), lis = cat(0x5f7a6e, 0.7, B.polos, 0.85), celah = cat(0x3d352c, 0.5)
    j.cincin(0, 0, 0.75, 0.9, R, 44, gelap, 0, TAU, true)
    // verdigris is never even: rain draws brown streaks down from every edge, and pale and dark patches lie between them
    const riak = (x: number) => Math.sin(x * 9.1 + 1.3) * 0.5 + Math.sin(x * 23.7 + 4) * 0.3 + Math.sin(x * 51.3 + 2) * 0.28
    const patina = (dasar: number, g: number, turun: number, tepi: number, z: number): Cat => {
      const s = riak(g * 2.1), noda = Math.max(0, Math.min(0.62, (0.34 + 0.5 * riak(g * 3.7 + 9)) * Math.exp(-turun / (0.16 + 0.22 * (1 + riak(g * 5.3)))) + 0.42 * Math.exp(-tepi / 0.018) + 0.16 * Math.max(0, riak(g * 1.7 + z * 2.3)))), f = 1 + 0.13 * s + 0.1 * Math.sin(g * 5 + z * 7.3) * Math.sin(z * 11 - g * 3)
      const c = [16, 8, 0].map((b, i) => { const v = ((dasar >> b) & 255) * f; return Math.max(0, Math.min(255, Math.round(v + ([92, 86, 70][i]! - v) * noda))) }) as [number, number, number]
      return tembaga((c[0] << 16) | (c[1] << 8) | c[2])
    }
    const kulitTembaga = (q: number, za: number, zb: number, g0: number, g1: number, w: number, m: number) => { const nu = 14, G = (k: number) => g0 + ((g1 - g0) * k) / nu, Z = (i: number) => za + ((zb - za) * i) / m; j.kisi(Array.from({ length: m + 1 }, (_, i) => Array.from({ length: nu + 1 }, (_, k): V3 => [Math.cos(G(k)) * q, Math.sin(G(k)) * q, Z(i)])), (i, k) => patina(w, G(k), zb - Z(i), Math.min(k, nu - k) * ((g1 - g0) / nu) * q, Z(i))) }
    const undak = [[0.98, 1.55], [0.91, 1.613], [0.84, 1.676]] as const
    for (let i = 0; i < 10; i++) {
      const g0 = -Math.PI / 2 - Math.PI / 10 + (i * TAU) / 10, g1 = g0 + TAU / 10, w = tembaga(HIJAU[(i * 3 + 1) % 5]!), P = (g: number, q: number, z: number): V3 => [Math.cos(g) * q, Math.sin(g) * q, z]
      kulitTembaga(R, 0.75, 1.55, g0 + 0.004, g1 - 0.004, HIJAU[(i * 3 + 1) % 5]!, 16); j.cincin(0, 0, 1.55, 0.98, R, 6, w, g0, g1)
      j.balok(P(g0, R + 0.003, 0.752), P(g0, R + 0.003, 1.55), 0.005, 0.011, lis, true); r.balok(P(g0 + 0.005, R - 0.002, 0.755), P(g0 + 0.005, R - 0.002, 1.548), 0.004, 0.008, celah, false)
      for (const [k, [q, z]] of undak.entries()) { const c = tembaga(HIJAU[(i * 2 + k) % 5]!); kulitTembaga(q, z, z + 0.063, g0 + 0.003, g1 - 0.003, HIJAU[(i * 2 + k) % 5]!, 3); j.cincin(0, 0, z + 0.063, undak[k + 1]?.[0] ?? 0, q, 6, c, g0, g1); r.balok(P(g0, q + 0.001, z), P(g0, q + 0.001, z + 0.063), 0.005, 0.007, celah, false) }
    }
    j.kotak(-0.17, -0.19, 1.73, 0.17, 0.17, 2.12, tembaga(0x72988b), "k"); j.kotak(-0.215, -0.15, 1.73, -0.192, 0.16, 2.1, tembaga(0x7ea295), "k"); j.kotak(0.176, -0.17, 1.73, 0.2, 0.16, 2.11, tembaga(0x85a99c), "k"); j.kotak(-0.192, -0.14, 1.73, -0.17, 0.15, 2.05, gelap, "k")
    // bronze: the seal in its frame, and the letters round the front
    const perunggu = cat(0x4a3d33, 0.35, B.polos, 0.65, 0.45), muda = cat(0x5d4d40, 0.3, B.polos, 0.6, 0.45), kilap = cat(0x75624f, 0.25, B.polos, 0.5, 0.5)
    j.kotak(-0.11, -R - 0.03, 1.19, 0.11, -R + 0.04, 1.5, perunggu, ""); for (const [p, q, u, v] of [[-0.11, 1.19, 0.11, 1.207], [-0.11, 1.483, 0.11, 1.5], [-0.11, 1.19, -0.094, 1.5], [0.094, 1.19, 0.11, 1.5]] as const) r.kotak(p, -R - 0.043, q, u, -R - 0.03, v, muda, "n")
    r.kotak(-0.075, -R - 0.036, 1.225, 0.075, -R - 0.03, 1.462, cat(0x362d27, 0.3, B.polos, 0.7, 0.4), "n"); r.kotak(-0.066, -R - 0.04, 1.232, 0.066, -R - 0.036, 1.268, perunggu, "n")
    // the seated figure in low relief
    for (const [u, z, q, c] of [[0, 1.424, 0.017, kilap], [-0.024, 1.413, 0.012, muda], [0.024, 1.413, 0.012, muda], [0, 1.375, 0.027, muda], [-0.036, 1.317, 0.021, muda], [0.036, 1.317, 0.021, muda], [0, 1.31, 0.019, kilap]] as const) r.dalam(u, -R - 0.041, z, q, 12, c, 0)
    for (const [p, q] of [[[0, 1.41], [0.012, 1.36]], [[-0.022, 1.392], [-0.054, 1.372]], [[-0.054, 1.372], [-0.046, 1.43]], [[0.022, 1.392], [0.054, 1.372]], [[0.054, 1.372], [0.046, 1.43]], [[-0.06, 1.29], [0.06, 1.29]]] as const) r.balok([p[0], -R - 0.043, p[1]], [q[0], -R - 0.043, q[1]], 0.007, 0.009, kilap)
    const teks = "INSTITUT TEKNOLOGI BANDUNG", h = 0.1, o = { font: "serif" as const }, L = lebarTulisan(teks, h, o)
    if (L > 0) for (let i = 0; i < teks.length; i++) {
      if (teks[i] === " ") continue
      const k = (R * TAU * (121 / 360)) / L, u = lebarTulisan(teks.slice(0, i), h, o) + lebarTulisan(teks[i]!, h, o) / 2 - L / 2, g = -Math.PI / 2 + (u * k) / R
      t.dalam(Math.cos(g) * R, Math.sin(g) * R, g + Math.PI / 2, 0, () => tulis(t.kulit, teks[i]!, 0, 0.93, h, perunggu, { font: "serif", rata: "tengah", tebal: 0.024, y: -0.004, lebar: Math.min(1.16, k) }))
    }
  }
  // ------------------------------------------------ the pole in two lengths, its collar, and the flag hanging limp
  {
    const tiang = cat(0xc6cacf, 0.3, B.polos, 0.5, 0.3), zt = 11.73
    j.silinder(0, 0, 2.1, 4.26, 0.075, 0.074, 16, tiang, false); for (const z of [4.19, 4.255]) j.silinder(0, 0, z, z + 0.045, 0.093, 0.093, 16, tiang); j.silinder(0, 0, 4.29, zt, 0.052, 0.042, 12, tiang, false); j.silinder(0, 0, zt, zt + 0.07, 0.06, 0.03, 10, tiang)
    r.balok([0.075, -0.02, 2.4], [0.058, -0.02, zt - 0.1], 0.007, 0.007, cat(0xe2e0d8), false)
    for (const z of [zt - 3.42, zt - 3.355]) j.silinder(0, 0, z, z + 0.04, 0.066, 0.066, 14, tiang)
    // limp folds as the photograph of a still morning shows them: x across, y depth, z from the top of the pole
    const merah = cat(0xa01d1d, 0.1, B.polos, 1.3), tua = cat(0x7a171c, 0.1, B.polos, 1.35), putih = cat(0xe4dfd8, 0.12, B.polos, 1.3), kelabu = cat(0xc4bebb, 0.12, B.polos, 1.35)
    const lipat: ReadonlyArray<readonly [ReadonlyArray<V3>, Cat]> = [
      [[[-0.036, 0, -0.41], [-0.255, -0.16, -2.83], [-0.055, -0.03, -2.9], [-0.036, -0.02, -1.17]], tua], [[[-0.036, -0.06, -1.25], [-0.105, -0.1, -1.7], [-0.085, -0.09, -2.07], [-0.036, -0.06, -2.07]], kelabu],
      [[[-0.135, -0.09, -2.86], [-0.135, -0.05, -3.42], [-0.045, 0, -3.48], [-0.045, -0.02, -2.88]], putih], [[[0.038, 0, -0.88], [0.09, 0.06, -1.21], [0.038, 0.01, -1.21]], merah],
      [[[0.038, 0.01, -1.21], [0.09, 0.06, -1.21], [0.158, 0.13, -1.57], [0.038, 0.02, -1.6]], kelabu], [[[0.038, 0.02, -1.6], [0.158, 0.13, -1.57], [0.23, 0.2, -2.17], [0.21, 0.16, -2.09], [0.045, 0.02, -2.07]], kelabu], [[[0.21, 0.16, -2.09], [0.23, 0.2, -2.17], [0.18, 0.1, -2.33], [0.15, 0.09, -2.12]], putih],
      [[[0.045, 0.02, -2.07], [0.15, 0.09, -2.08], [0.178, 0.1, -2.33], [0.158, 0.07, -2.72], [0.13, 0.05, -2.96], [0.045, 0.01, -2.95]], merah], [[[0.178, 0.1, -2.33], [0.24, 0.17, -2.97], [0.195, 0.12, -3.02], [0.158, 0.07, -2.72]], putih], [[[0.045, 0.01, -2.95], [0.13, 0.05, -2.96], [0.195, 0.12, -3.02], [0.045, 0, -3.37]], putih]
    ]
    // each fold is drawn on both sides; those behind show the pole-side of the cloth when seen from the north
    for (const [p, c] of lipat) { const q = p.map(([x, y, z]): V3 => [x, y, zt + z]); j.bidang(q, c, true); j.bidang(q.map(([x, y, z]): V3 => [x * 0.94, y + 0.035, z + 0.01]).reverse(), c, true) }
  }
  // ------------------------------------------------ two low walls trail away behind the drum with pebbles between them
  {
    const tembok = cat(0x9d988b, 0.65, B.beton), z = (v: number) => dasar(l, 0, v) - z0, m = 9, v0 = V + 0.6, v1 = -191.5
    for (const s of [-1, 1]) for (let i = 0; i < m; i++) {
      const p = v0 + ((v1 - v0) * i) / m, q = v0 + ((v1 - v0) * (i + (s > 0 ? 0.982 : 1))) / m, h = (f: number) => (s > 0 ? 0.64 - 0.024 * i : 0.62 - 0.16 * f), h0 = h(i / m), h1 = h((i + 1) / m), H = (h0 + h1) / 2 + 0.25
      j.balok([s * dinding(p), p - V, z(p) + h0 - H / 2], [s * dinding(q), q - V, z(q) + h1 - H / 2], 0.25, H, tembok, true)
    }
    j.kisi(Array.from({ length: 11 }, (_, i) => { const v = v0 + ((v1 - v0) * i) / 10; return [-1, 0, 1].map((s): V3 => [s * (dinding(v) - 0.1), v - V, z(v) + 0.34]) }), cat(0x837c70, 0.5, B.kerikil))
  }
}
/** Jarak kedua tembok rendah di belakang tugu dari sumbunya. */
const dinding = (v: number) => 0.79 - (0.42 * Math.max(0, Math.min(1, (v + 206.9) / 15.4)))

// ==================================================================================== the portal between both lanes

function portal(l: Lahan) {
  const t = l.t, j = t.kulit, r = t.rinci, hitam = cat(0x1c1b1b, 0.3, B.papan, 0.95), zd = dasar(l, 0, -183) - 0.3
  for (const v of [-181.1, -183, -184.9]) { for (const s of [-1, 1]) j.balok([s * 0.42, n(v), 4.275], [s * 5.95, n(v), 4.275], 0.2, 0.25, BALOK); r.balok([-5.95, n(v) - 0.104, 4.33], [5.95, n(v) - 0.104, 4.33], 0.012, 0.03, cat(0x55575a, 0.3, B.polos, 0.7, 0.2), false) }
  for (const v of [-182.05, -183.95]) j.balok([-5.95, n(v), 4.4], [5.95, n(v), 4.4], 0.1, 0.12, BALOK_TUA)
  for (let u = -5.6; u < 5.7; u += 0.56) if (Math.abs(u) > 0.85) r.balok([u, n(-185.6), 4.47], [u, n(-180.4), 4.47], 0.06, 0.09, BALOK_TUA, false)
  // ------------------------------------------------ the pylon: five upright boards with slits between them, under a flat dome
  for (let i = -2; i <= 2; i++) j.kotak(i * 0.215 - 0.076, n(-183) - 0.3 + Math.abs(i) * 0.03, zd, i * 0.215 + 0.076, n(-183) + 0.3 - Math.abs(i) * 0.03, 4.62, hitam, "k")
  for (const z of [0.55, 1.75, 2.95, 4.0]) j.kotak(-0.5, n(-183) - 0.12, z, 0.5, n(-183) + 0.12, z + 0.14, hitam, "")
  {
    const m = 26, P: ReadonlyArray<Xy> = [[0.77, 4.66], [0.755, 4.73], [0.68, 4.82], [0.52, 4.92], [0.3, 5.0], [0.05, 5.035]], y = n(-183), topi = cat(0x26262a, 0.4, B.polos, 0.7, 0.2)
    j.kisi(P.map(([q, z]) => Array.from({ length: m + 1 }, (_, k): V3 => [Math.cos((k / m) * TAU) * q, y + Math.sin((k / m) * TAU) * q, z])), topi); j.cakram(0, y, 5.036, 0.05, m, topi); j.busur(0, y, 0.77, 4.6, 4.66, m, topi); j.cincin(0, y, 4.6, 0.02, 0.77, m, topi, 0, TAU, true)
    for (const s of [-1, 1]) for (const e of [-0.24, 0.24]) j.balok([s * 0.46, y + e, 3.3], [s * 1.28, y + e, 4.16], 0.07, 0.11, hitam, false)
    r.pipa([[0.15, y - 0.3, 4.5], [0.15, y - 0.52, 4.53], [0.15, y - 0.6, 4.6]], 0.014, 6, HITAM); bola(l, 0.15, y - 0.6, 4.6, 0.1, 0.9)
  }
  // ------------------------------------------------ height limit on the front beam, tube lamps under it
  t.dalam(-3.1, n(-184.9) - 0.115, 0, 4.24, () => {
    j.kotak(-0.275, -0.03, -0.14, 0.275, 0, 0.14, PUTIH, "n"); j.dalam(-0.165, -0.033, 0, 0.088, 22, cat(0xc02a26, 0.2, B.polos, 0.6), 0.064); r.kotak(-0.21, -0.036, -0.018, -0.12, -0.032, 0.018, HITAM, "n")
    for (const [s, z, h] of [["MAKSIMUM", 0.05, 0.044], ["KETINGGIAN", -0.022, 0.04], ["2,8 M", -0.098, 0.05]] as const) tulis(r, s, 0.1, z, h, HITAM, { rata: "tengah", tebal: 0, y: -0.034 })
  })
  for (const [u0, u1] of [[-3.95, -2.75], [2.2, 3.35]] as const) {
    const y = n(-184.5), z = 4.07
    r.kotak(u0 - 0.04, y - 0.03, z + 0.02, u1 + 0.04, y + 0.03, z + 0.07, PUTIH, ""); j.pipa([[u0, y, z], [u1, y, z]], 0.016, 8, cat(0xf1f2ee, 0.05, B.polos, 0.4, 0, 1))
    const p = j.peta((u0 + u1) / 2, y); l.terang(p[0], p[1], z - 0.05, 9, 0.9, 0xf2f4ff)
  }
  // ------------------------------------------------ the entry lane's ticket machine under its own small roof, and the barrier with its boom up
  {
    const g = dasar(l, -1, -181.5), y0 = n(-182.0), y1 = n(-180.95), abu = cat(0x8b9094, 0.35, B.polos, 0.6, 0.35), badan = cat(0x3a3f45, 0.35, B.polos, 0.7, 0.2)
    j.kotak(-1.34, n(-182.35), g - 0.1, -0.52, n(-180.55), g + 0.14, PUCAT, "k"); j.kotak(-1.14, y0, g + 0.14, -0.78, y1, 2.28, badan, "k")
    j.kotak(-1.156, y0 + 0.12, 0.25, -1.14, y1 - 0.12, 1.95, abu, "t"); j.kotak(-1.08, y1, 0.25, -0.84, y1 + 0.015, 2.05, abu, "s"); j.kotak(-1.08, y0 - 0.015, 0.25, -0.84, y0, 2.05, abu, "n")
    r.kotak(-1.166, y0 + 0.3, 1.24, -1.156, y1 - 0.3, 1.5, cat(0x182a3a, 0.1, B.polos, 0.25, 0.2, 0.5), "t"); r.kotak(-1.166, y0 + 0.42, 0.98, -1.156, y1 - 0.42, 1.03, HITAM, "t"); r.kotak(-1.17, y0 + 0.36, 0.8, -1.156, y1 - 0.36, 0.9, cat(BIRU, 0.2, B.polos, 0.5), "t")
    j.kotak(-1.78, n(-182.35), 2.3, -0.58, n(-180.55), 2.43, BALOK_TUA, ""); r.kotak(-1.8, n(-182.37), 2.4, -0.56, n(-180.53), 2.445, cat(0x4b4e51, 0.4, B.polos, 0.7, 0.2), "k")
    const X = -0.47, Y = n(-180.2), hijau = cat(0x2fb59d, 0.15, B.polos, 0.5, 0, 0.5), biru = cat(0x2b55bb, 0.15, B.polos, 0.5, 0, 0.3)
    j.kotak(X - 0.17, Y - 0.15, g - 0.1, X + 0.17, Y + 0.15, g + 0.98, PUTIH, "k"); r.kotak(X - 0.175, Y - 0.155, g + 0.98, X + 0.175, Y + 0.155, g + 1.02, badan, "k"); r.kotak(X - 0.12, Y + 0.15, g + 0.2, X + 0.12, Y + 0.154, g + 0.85, cat(0xb9bdc0, 0.3), "s")
    j.kotak(X - 0.045, Y - 0.02, g + 0.9, X + 0.045, Y + 0.02, 4.08, PUTIH, "")
    for (let i = 0; i < 9; i++) { const z = 1.15 + i * 0.33; for (const e of [-1, 1]) r.kotak(X - 0.03, Y + e * 0.022 - 0.002, z, X + 0.03, Y + e * 0.022 + 0.002, z + 0.24, i % 2 ? biru : hijau, "") }
  }
}

// ==================================================================================== what stands under the flowers

/** Baris kolom batu kali dan dua lapis balok yang memikul timbunan. */
function pergola(l: Lahan, us: ReadonlyArray<number>, vs: ReadonlyArray<number>, lewat: (u: number, v: number) => boolean) {
  const t = l.t, j = t.kulit, u0 = Math.min(...us) - 0.7, u1 = Math.max(...us) + 0.7, v0 = Math.min(...vs) - 0.7, v1 = Math.max(...vs) + 0.7
  for (const u of us) for (const v of vs) if (!lewat(u, v)) t.kolomBatu(u, n(v), dasar(l, u, v) - 0.4, 3.4, 0.3, 0.26, BATU, 1.9)
  for (const v of vs) for (const e of [-0.2, 0.2]) j.balok([u0, n(v) + e, 3.44], [u1, n(v) + e, 3.44], 0.1, 0.24, BALOK)
  for (const u of us) for (const e of [-0.2, 0.2]) j.balok([u + e, n(v0), 3.66], [u + e, n(v1), 3.66], 0.1, 0.2, BALOK)
  for (let u = u0 + 0.3; u < u1; u += 0.7) t.rinci.balok([u, n(v0), 3.8], [u, n(v1), 3.8], 0.06, 0.09, BALOK_TUA, false)
}

/** Bak tanam bertembok batu kali: `d` = [u0, v0, u1, v1], puncaknya `h` di atas tanah. */
function bak(l: Lahan, a: () => number, d: readonly [number, number, number, number], h: number, o: { readonly bunga?: boolean; readonly pita?: number } = {}) {
  const t = l.t, [u0, v0, u1, v1] = d, y0 = n(v0), y1 = n(v1), g = Math.min(dasar(l, u0, v0), dasar(l, u1, v0)), z = Math.max(dasar(l, u0, v0), dasar(l, u1, v0)) + h, batu = cat(0x6f695f, 0.55, B.batukali), R: Array<Xy> = [[u0, y0], [u1, y0], [u1, y1], [u0, y1]], w = 0.16, I: Array<Xy> = [[u0 + w, y0 + w], [u1 - w, y0 + w], [u1 - w, y1 - w], [u0 + w, y1 - w]]
  t.tembok(R, g - 0.3, z, batu); t.kulit.poligon(R, z, cat(0x857e72, 0.6, B.batubelah), false, I); t.tembok(I, z - 0.12, z, batu, true); t.kulit.poligon(I, z - 0.07, cat(0x45382c, 0.3, B.tanah))
  const L = u1 - u0
  for (let i = 0; i < Math.round(L * (y1 - y0) * 9); i++) {
    const u = u0 + 0.25 + a() * (L - 0.5), y = y0 + 0.22 + a() * Math.max(0.05, y1 - y0 - 0.44)
    if (a() < (o.pita ?? 0.5)) t.roset(a, u, y, z - 0.08, { n: 14 + Math.floor(a() * 8), l: 0.34 + a() * 0.28, lebar: 0.03, tegak: [1.4, 0.5], lengkung: 1, w: [0x4d6b34, 0x5f7f3f, 0x3e5a2c] })
    else t.perdu(a, u, y, z - 0.08, 0.22 + a() * 0.14, 0.26 + a() * 0.2, [0x3f5e2b, 0x52763a, 0x618a41], { s: 0.08, pucuk: [0x7ba04b], ...(o.bunga ? { bunga: { lapis: "kongea" as const, w: [0xb9bdb2, 0xaab0a6], kadar: 0.22 } } : {}) })
  }
}

/** Rumpun batang rambat tua yang berdiri dan saling membelit di titik (u, v). */
function rumpunBatang(l: Lahan, a: () => number, u: number, v: number, r: number, atas: number, banyak: number) {
  const g = dasar(l, u, v), t = l.t
  t.lilitan(a, u, n(v), g - 0.1, atas, r, 0.05, KAYU, 0.35)
  for (let i = 0; i < banyak; i++) dahanTua(l, a, [u + (a() - 0.5) * 2 * r, n(v) + (a() - 0.5) * 1.4 * r, g - 0.05], a() * TAU, 1.15 + a() * 0.35, atas - g + a() * 0.8, 0.032 + a() * 0.045, a() < 0.3 ? 1 : 0)
}

/** Atap datar gelap yang rendah: papan lis berlapis dua dan kasau di bawahnya. */
function atapRendah(t: Tukang, u0: number, v0: number, u1: number, v1: number, z0: number, z1: number) {
  const j = t.kulit, r = t.rinci
  j.kotak(u0, n(v0), z1 - 0.13, u1, n(v1), z1, BALOK, ""); j.kotak(u0 + 0.06, n(v0) + 0.06, z0, u1 - 0.06, n(v0) + 0.14, z1 - 0.13, BALOK_TUA, "a"); r.kotak(u0 - 0.012, n(v0) - 0.012, z1 - 0.03, u1 + 0.012, n(v0), z1 + 0.012, cat(0x54575a, 0.4, B.polos, 0.7, 0.2), "")
  for (let u = u0 + 0.35; u < u1; u += 0.78) r.balok([u, n(v0) + 0.1, z1 - 0.19], [u, n(v1), z1 - 0.19], 0.06, 0.12, BALOK_TUA, false)
}

function sayapTimur(l: Lahan, a: () => number) {
  const t = l.t, j = t.kulit, r = t.rinci, batuPucat = cat(0xa39c8d, 0.6, B.beton)
  pergola(l, [5.95, 9.2, 12.5, 15.9], [-190, -184.4, -178.8, -173.2, -167.6], (u, v) => v < -189 && u > 6 && u < 13)
  // river-stone columns along the front, slimmer than those behind
  for (const [u, v, q] of [[7.2, -191, 0.2], [9.0, -191, 0.17], [10.25, -191, 0.17], [11.1, -190, 0.24]] as const) t.kolomBatu(u, n(v), dasar(l, u, v) - 0.3, 2.2, q + 0.025, q, 0x8b8579, 2.3)
  // two pale steps and the floor behind them: the pavement runs on through here, under the flowers and into the campus
  { const g = dasar(l, 9, -191.4); j.kotak(6.9, n(-191.42), g - 0.4, 11.15, n(-190.9), g + 0.14, batuPucat, "kn"); j.kotak(7.0, n(-190.92), g - 0.4, 10.8, n(-190.5), g + 0.28, { ...batuPucat, w: 0x968f81 }, "kn"); t.pelat([[4.9, n(-190.5)], [12.6, n(-190.5)], [12.6, n(-186.1)], [4.9, n(-186.1)]], g - 0.5, Math.max(0.1, g + 0.4), cat(0x4e4a44, 0.5, B.keramik), batuPucat, null) }
  atapRendah(t, 5.0, -191.2, 12.4, -186.2, 2.13, 2.45)
  // planters in river stone, white flowers among the leaves
  bak(l, a, [4.55, -190.95, 6.85, -190.0], 0.5, { pita: 0.75 }); bak(l, a, [10.45, -192.1, 12.7, -191.44], 0.5, { bunga: true, pita: 0.35 }); bak(l, a, [11.25, -191.44, 12.7, -190.3], 0.5, { pita: 0.6 })
  rumpunBatang(l, a, 11.7, -190.95, 0.34, 3.3, 7); rumpunBatang(l, a, 5.3, -190.3, 0.25, 3.4, 3)
  for (let i = 0; i < 4; i++) dahanTua(l, a, [5 + a() * 7.4, n(-190.6 - a() * 0.7), 2.55 + a() * 0.5], i % 2 ? 0.15 : Math.PI - 0.15, (a() - 0.4) * 0.35, 2.4 + a() * 1.6, 0.022 + a() * 0.025, 1)
  // behind the second mound a room with a grey window over a white sill
  t.dalam(12.7, n(-186), 0, 0, () => t.dinding(0, 4.9, -0.3, 3.3, cat(0x3d3a36, 0.5, B.papan), [{ a: 2.3, b: 4.2, z0: 1.23, z1: 2.66, kusen: { cat: BALOK, kolom: 2 }, kaca: { w: 0x59615f, buram: true, nyala: 0.4 } }]))
  j.kotak(14.85, n(-186.12), 1.13, 17.05, n(-185.95), 1.23, PUCAT, "n"); j.kotak(12.7, n(-186.06), -0.4, 17.6, n(-185.98), 0.95, cat(0x716b60, 0.55, B.batukali), "k"); r.kotak(16.9, n(-186.1), 1.35, 17.05, n(-186), 1.7, PUTIH, "n")
  j.kotak(17.55, n(-186), -0.3, 17.65, n(-180), 3.3, cat(0x35322f, 0.5, B.papan), "k")
}

function sayapBarat(l: Lahan, a: () => number) {
  const t = l.t, j = t.kulit
  pergola(l, [-15.6, -12.2, -8.9, -5.75], [-189.9, -184.4, -178.8, -173.2, -167.6], (u, v) => v < -189 && u > -13 && u < -6)
  for (const [u, v, q] of [[-11.5, -190, 0.19], [-10.95, -189.8, 0.18], [-8.3, -190, 0.19], [-6.55, -190.1, 0.2]] as const) t.kolomBatu(u, n(v), dasar(l, u, v) - 0.3, 2.2, q + 0.025, q, 0x8b8579, 2.3)
  { const g = dasar(l, -9, -190.4); j.kotak(-10.9, n(-191.1), g - 0.4, -6.0, n(-190.6), g + 0.14, cat(0xa39c8d, 0.6, B.beton), "kn"); t.pelat([[-13.1, n(-190.6)], [-5.2, n(-190.6)], [-5.2, n(-186)], [-13.1, n(-186)]], g - 0.5, g + 0.28, cat(0x4e4a44, 0.5, B.keramik), cat(0x968f81, 0.6, B.beton), null) }
  atapRendah(t, -12.8, -190.95, -5.45, -186.1, 2.13, 2.45)
  bak(l, a, [-13.6, -191.15, -11.1, -190.15], 0.5, { pita: 0.7 }); bak(l, a, [-6.6, -191.0, -5.35, -190.0], 0.45, { pita: 0.6 })
  rumpunBatang(l, a, -12.5, -190.75, 0.4, 3.4, 8); rumpunBatang(l, a, -6.7, -189.6, 0.3, 3.4, 3); rumpunBatang(l, a, -5.75, -189.7, 0.25, 3.5, 2)
  for (let i = 0; i < 4; i++) dahanTua(l, a, [-13 + a() * 7.8, n(-190.5 - a() * 0.6), 2.5 + a() * 0.6], i % 2 ? 0.15 : Math.PI - 0.15, (a() - 0.4) * 0.35, 2.4 + a() * 1.8, 0.022 + a() * 0.028, 1)
}

/** Kulit bunga: dua gundukan di timur dengan lekuk di antaranya, satu yang lebar di barat, dan jembatan pendek di atas portal. */
function timbunanBunga(l: Lahan, a: () => number) {
  const T = (k: readonly [number, number, number, number], o: Omit<Timbunan, "k">) => timbunan(l, a, { ...o, k: [k[0], n(k[1]), k[2], n(k[3])] })
  // over the lanes the leaves start at the portal's beams, further out they hang below the low roofs' eaves
  const alas = (x: number) => 4.42 - 0.75 * lembut(Math.abs(x), 4.7, 6.2), jatuh = (x: number, y: number) => (y < n(-187.5) ? 0.35 + 1.15 * lembut(Math.abs(x), 4.4, 6) : 0.35 + 0.75 * lembut(Math.abs(x), 4.4, 6.5))
  /** Tebal menurut garis puncak yang terlihat di foto 2025: pasangan (u, tinggi mutlak). */
  const garis = (p: ReadonlyArray<Xy>) => (x: number) => { let i = 0; while (i < p.length - 2 && x > p[i + 1]![0]) i++; const [a0, z0] = p[i]!, [a1, z1] = p[i + 1]!, f = Math.max(0, Math.min(1, (x - a0) / (a1 - a0))); return Math.max(0.5, (z0 + (z1 - z0) * f - 0.2 - alas(x)) / 1.08) }
  const CERAH = [0x4a6430, 0x5a7638, 0x3f5729, 0x688540, 0x4f6b32] as const, TUA = [0x34481f, 0x405626, 0x2b3c1b, 0x4a622b, 0x3a4f24] as const, PUCUK = [0x7d9138, 0x8a9c42, 0x6b8231, 0x95a04e, 0x748b38] as const, PUCUK_TUA = [0x5f7a34, 0x6f8a3e, 0x4f692c, 0x7d9148] as const, daun = ["lonjong", "lonjong", "majemuk", "lebar"] as const
  T([-16.6, -190.8, -3.0, -165], { alas, L: 2.7, rapat: 1.15, rata: 0.05, hijau: CERAH, atas: PUCUK, daun, tebal: garis([[-16.9, 7], [-15.3, 7.5], [-13.8, 7.8], [-12.2, 8.2], [-9.4, 8], [-7.5, 7.5], [-5.9, 6.9], [-4.4, 6.5], [-2.8, 6]]), jatuh, ungu: (x, y, q) => 0.04 + 0.22 * lembut(x, -6.5, -4) + 0.04 * q + 0.14 * lembut(y, n(-186), n(-178)) * q, gugus: [[-11.3, 7.63], [-9.92, 7.48], [-10.28, 7.28], [-13.92, 6.55], [-13.29, 6.32], [-15.05, 6.27], [-11.98, 6.95], [-10.37, 6.27], [-7.38, 5.84], [-7.5, 6.12], [-6.5, 5.43], [-5.65, 5.75], [-5.06, 5.81], [-5.76, 4.77], [-5.2, 4.66], [-4.35, 5.02], [-3.74, 5.16], [-3.32, 5.16]], jambu: (_x, _y, q) => 0.02 + 0.3 * q * q * q, bunga: [0x9a8560, 0x8f7a5c, 0xa8686a, 0xa58f68] })
  T([2.5, -190.7, 11.7, -165.4], { alas, L: 2.5, rapat: 1.15, rata: 0.08, hijau: TUA, atas: PUCUK_TUA, daun, tebal: garis([[2.6, 6.3], [3.1, 6.7], [3.75, 7.5], [4.7, 8], [5.9, 8.3], [7.2, 8.4], [8.1, 8.5], [9.1, 8.2], [9.7, 7.6], [10.3, 6.9], [11.7, 6.7]]), jatuh, ungu: (x, y, q) => 0.1 + 0.4 * lembut(x, 9.4, 11.3) + 0.35 * (1 - lembut(x, 3.2, 4.6)) + 0.2 * lembut(y, n(-186), n(-178)) * q, gugus: [[6.31, 5.49], [6.96, 5.75], [6.59, 5.38], [6.14, 4.99], [7.06, 5.07], [7.81, 6.41], [5.96, 5.9], [4.29, 5.29], [3.6, 4.74], [3.38, 4.16], [2.82, 3.97], [3.32, 5.84], [5.54, 6.41], [4.54, 6.27], [7.53, 6.69]], jambu: (_x, _y, q) => 0.02 + 0.46 * q * q * q, bunga: SALMON })
  T([10.9, -189.6, 17.6, -164.2], { alas, L: 2.3, rapat: 1.15, rata: 0.2, hijau: TUA, atas: PUCUK_TUA, daun, tebal: garis([[10.9, 7.1], [11.3, 7.4], [12.5, 7.6], [13.1, 8.2], [14.4, 8.4], [16, 8.5], [17.2, 8.3], [18.2, 7.7]]), jatuh: () => 1.1, ungu: (x, _y, q) => 0.16 + 0.5 * (1 - lembut(x, 11.2, 13)) + 0.22 * q, gugus: [[9.32, 6.07], [9.51, 5.75], [9.88, 6.41], [10.52, 5.02], [10.93, 4.77], [11.62, 4.96], [11.35, 4.82], [12.92, 7.42], [12.57, 7.19], [14.24, 7.1], [14.94, 6.32], [10.22, 5.95], [10.24, 5.38]], jambu: (_x, _y, q) => 0.02 + 0.3 * q * q * q, bunga: [0x9c6f7d, 0x8c6a7a, 0xa8707a, 0x7b5c6b, 0xb07f86] })
  T([-4.7, -187.2, 4.5, -179.6], { alas: () => 4.42, L: 1.3, rapat: 1.35, rata: 0.7, hijau: CERAH, atas: PUCUK, daun, tebal: (x) => 0.75 + 0.4 * lembut(Math.abs(x), 1.6, 4.2), jatuh: () => 0.3, ungu: (x, _y, q) => (0.35 + 0.6 * lembut(x, -1.5, 1.5)) * (0.5 + 0.6 * q), jambu: (_x, _y, q) => 0.03 + 0.08 * q, bunga: [...SALMON, 0xb09a76] })
  // long shoots lean out over the crests against the sky: from (u, v, z) to (u, v, z), with how far they bow
  const TUNAS: ReadonlyArray<readonly [V3, V3, number]> = [
    [[4.9, -188.6, 7.6], [4.0, -189.6, 9.3], 0.2], [[5.6, -188.8, 7.9], [5.7, -189.3, 9.5], 0.1], [[6.4, -188.7, 8.1], [6.3, -189.0, 9.2], 0.08], [[7.4, -188.6, 8.2], [7.7, -189.1, 9.9], 0.12], [[7.9, -188.4, 8.2], [8.0, -188.7, 9.6], 0.08], [[8.6, -188.6, 8.2], [9.6, -189.4, 9.3], 0.25], [[9.2, -188.4, 7.8], [10.6, -189.2, 8.6], 0.3], [[9.4, -188, 7.6], [10.9, -188.8, 7.9], 0.35],
    [[13.4, -187.2, 7.9], [11.9, -188.2, 9.6], 0.3], [[13.9, -187, 8.1], [12.9, -187.9, 9.5], 0.25], [[14.9, -187, 8.3], [15.1, -187.4, 9.9], 0.08], [[15.7, -186.8, 8.3], [16.9, -187.6, 9.2], 0.25],
    [[-8.6, -188.6, 7.6], [-7.4, -189.6, 8.9], 0.3], [[-8.9, -188.4, 7.7], [-9.1, -189, 9.4], 0.12], [[-7.4, -188.8, 7.3], [-5.9, -189.7, 8.5], 0.3], [[-10.8, -188.4, 7.9], [-11.6, -189.2, 9.1], 0.2], [[-6.2, -189, 6.9], [-4.9, -189.8, 7.9], 0.3], [[-13.2, -188.2, 7.8], [-14.1, -189, 8.8], 0.2]
  ]
  for (const [p, q, h] of TUNAS) pucuk(l, a, [p[0], n(p[1]), p[2]], [q[0], n(q[1]), q[2]], h, p[0] < 0 ? 0.55 : 0.2)
  // pale young shoots trail from the outer end of the eastern mass; dry stems hang in a tangle where the western one ends at the lane
  for (let i = 0; i < 16; i++) { const u = 15.1 + a() * 1.7, v = -189.4 - a() * 0.5, z = 4.5 - a() * 0.5; pucuk(l, a, [u, n(v), z], [u + (a() - 0.5) * 0.3, n(v - 0.25), z - 0.7 - a() * 0.9], 0.1, 0, [0xa9c24e, 0x93b03f, 0xbccd62]) }
  const ranting = [cat(0x7d6c50, 0.4, B.kulithalus), cat(0x65563f, 0.4, B.kulithalus), cat(0x958260, 0.4, B.kulithalus)]
  for (let i = 0; i < 64; i++) {
    let x = -5.3 + a() * 1.5, y = n(-190.5 + a() * 1.6), z = 4.7 - a() * 0.7, g = a() * TAU
    const P: Array<V3> = [[x, y, z]]; for (let k = 0; k < 7; k++) { g += (a() - 0.5) * 2.2; const d = 0.1 + a() * 0.12; x += Math.cos(g) * d; y += Math.sin(g) * d * 0.6; z -= 0.08 + a() * 0.24; P.push([x, y, z]) }
    l.t.rinci.pipa(P, (k) => 0.011 - k * 0.001, 4, ranting[i % 3]!, false)
    if (i % 3 === 0) for (const c of P.slice(2)) tulisKartu(l.t.daun, { c, hadap: [a() - 0.5, -0.7, 0.3], pusat: [c[0], c[1] + 0.4, c[2]], s: 0.06 + 0.06 * a(), putar: a() * TAU, lapis: "lonjong", w: [0x8a7a4c, 0x6f7a38, 0xa08a5c][i % 3 + (a() < 0.5 ? 1 : 0)] ?? 0x8a7a4c, dalam: 0.1, lentur: 0.6, pola: 0.19 }, 1, false, a())
  }
}

// ==================================================================================== pavements and what stands on them

/** Totem ITB berbentuk jam pasir: separuh bawah biru, separuh atas biru tua berlis putih, umpak abu-abu. Muka ∓y. */
function totem(l: Lahan, u: number, v: number, arah: number) {
  const [x, y] = POROS.p(u, v), t = l.di(x, y, arah), j = t.kulit, tua = cat(TULIS, 0.2, B.polos, 0.6, 0.15), biru = cat(BIRU, 0.12, B.polos, 0.45), sisi = cat(0x2c323f, 0.25, B.polos, 0.7, 0.1)
  // half width and half depth at the foot, the waist and the top
  const K = [[0.56, 0.17, 0.3], [0.2, 0.12, 1.4], [0.64, 0.16, 2.17]] as const
  j.kotak(-0.66, -0.26, -0.1, 0.66, 0.26, 0.3, cat(0x8d9296, 0.45, B.beton), "k")
  for (let i = 0; i < 2; i++) {
    const [a0, b0, z0] = K[i]!, [a1, b1, z1] = K[i + 1]!, c = i ? tua : biru
    for (const f of [0, Math.PI]) t.dalam(0, 0, f, 0, () => { j.bidang([[-a0, -b0, z0], [a0, -b0, z0], [a1, -b1, z1], [-a1, -b1, z1]], c); for (const s of [-1, 1]) t.rinci.balok([s * a0, -b0 - 0.003, z0], [s * a1, -b1 - 0.003, z1], 0.012, 0.018, PUTIH, false) })
    j.bidang([[a0, -b0, z0], [a0, b0, z0], [a1, b1, z1], [a1, -b1, z1]], sisi); j.bidang([[-a0, b0, z0], [-a0, -b0, z0], [-a1, -b1, z1], [-a1, b1, z1]], sisi)
  }
  j.bidang([[-0.64, -0.16, 2.17], [0.64, -0.16, 2.17], [0.64, 0.16, 2.17], [-0.64, 0.16, 2.17]], tua)
  for (const f of [0, Math.PI]) t.dalam(0, 0, f, 0, () => { t.rinci.balok([-0.63, -0.165, 2.155], [0.63, -0.165, 2.155], 0.012, 0.018, PUTIH, false); tulis(t.rinci, "ITB", 0, 0.52, 0.26, PUTIH, { rata: "tengah", tebal: 0.004, y: -0.165 }); tulis(t.rinci, "GANESHA", 0, 1.92, 0.1, PUTIH, { rata: "tengah", tebal: 0.003, y: -0.158 }) })
}

/** Susur pipa galvanis dua palang setinggi 92 cm mengikuti titik-titik (u, v), dengan telapak beton di tiap tiangnya. */
function susur(l: Lahan, p: ReadonlyArray<Xy>) {
  const j = l.t.kulit, H = 0.92, titik = p.map(([u, v]): V3 => [u, n(v), dasar(l, u, v)])
  for (let i = 0; i + 1 < titik.length; i++) {
    const a = titik[i]!, b = titik[i + 1]!, L = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.round(L / 1.75)), P = (f: number, z: number): V3 => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f + z]
    for (const z of [0.44, H - 0.03]) j.pipa([P(0, z), P(1, z)], 0.028, 7, GALVANIS, true)
    for (let k = i ? 1 : 0; k <= m; k++) { const q = P(k / m, 0); j.silinder(q[0], q[1], q[2] - 0.05, q[2] + H, 0.032, 0.032, 8, GALVANIS); j.kotak(q[0] - 0.13, q[1] - 0.13, q[2] - 0.05, q[0] + 0.13, q[1] + 0.13, q[2] + 0.06, PUCAT, "k") }
  }
}

/** Pagar jeruji hitam berujung bola setinggi 1,1 m. */
function pagarBola(l: Lahan, p: ReadonlyArray<Xy>) {
  const t = l.t, hitam = cat(0x23262a, 0.3, B.polos, 0.7, 0.3), pucat = cat(0xa9acac, 0.3, B.polos, 0.6, 0.4)
  for (let i = 0; i + 1 < p.length; i++) {
    const [u0, v0] = p[i]!, [u1, v1] = p[i + 1]!, L = Math.hypot(u1 - u0, v1 - v0), m = Math.max(1, Math.round(L / 0.16)), z0 = dasar(l, u0, v0) + 0.12, z1 = dasar(l, u1, v1) + 0.12, P = (f: number, z: number): V3 => [u0 + (u1 - u0) * f, n(v0 + (v1 - v0) * f), z0 + (z1 - z0) * f + z]
    t.kulit.balok(P(0, -0.17), P(1, -0.17), 0.2, 0.3, PUCAT)
    for (const z of [0.06, 0.8]) t.kulit.balok(P(0, z), P(1, z), 0.035, 0.03, hitam)
    for (let k = 0; k <= m; k++) { const a = P(k / m, 0), tiang = k % 11 === 0; if (tiang) t.kulit.silinder(a[0], a[1], a[2] - 0.02, a[2] + 1.0, 0.03, 0.03, 8, hitam); else t.rinci.balok(a, P(k / m, 0.96), 0.014, 0.014, hitam, false); t.rinci.silinder(a[0], a[1], a[2] + (tiang ? 1.0 : 0.96), a[2] + (tiang ? 1.06 : 1.0), tiang ? 0.036 : 0.021, 0.012, 7, pucat) }
  }
}

function trotoar(l: Lahan, a: () => number) {
  const F = POROS, t = l.t, putih = cat(0xd6d3c8, 0.6, B.polos, 0.95), as = { lapis: "aspal" as const }, R = 5, sudut = (s: 1 | -1): Array<Xy> => Array.from({ length: 11 }, (_, i): Xy => { const g = ((i / 10) * Math.PI) / 2; return F.p(s * (10.15 - R * Math.cos(g)), -211.8 - R * Math.sin(g)) })
  // ------------------------------------------------ kerbs from the junction to the street, and the white line in their lee
  const lurus = [-168.6, -172, -176, -180, -184, -188, -192, -196, -200, -204, -208]
  kansten(l, [...lurus.map((v) => F.p(-5.15, v)), ...sudut(-1), F.p(-16.6, -216.8)], -1, 431, { pudar: 0.05, w: 0xa39b89 }); kansten(l, [...lurus.map((v) => F.p(5.15, v)), ...sudut(1), F.p(13.4, -216.8)], 1, 432, { pudar: 0.05, w: 0xa39b89 })
  for (const s of [-1, 1] as const) l.garis([-172, -178, -184, -190, -196, -202, -208.5].map((v) => F.p(s * 4.9, v)), 0.12, putih, null, { ...as, dz: 0.012 })
  // dark slots of the drain under the kerb
  for (const s of [-1, 1]) for (const v of [-186.5, -193.2, -199.6, -206.4]) { const [x, y] = F.p(s * 5.09, v); l.di(x, y, ALUN.arah, l.z(x, y)); t.rinci.kotak(-0.055, -0.36, 0.02, 0.055, 0.36, 0.1, cat(0x1b1b1c, 0.3), "k") }

  // ------------------------------------------------ ten-centimetre stones in pale panels, ochre guiding strips
  const batu = { w: 0x9a9385, k: 0.5, lapis: "trotoar" as const, lebarNat: 0.018, warnaNat: cat(0xb2ac9f, 0.55), L: 1.36 }, lengkung = (v: number) => (v > -211.8 ? 5.42 : 10.15 - Math.sqrt(Math.max(0, 4.73 ** 2 - (v + 211.8) ** 2)))
  petakKubus(l, F, [-17.2, -15.9, -14.6, -13.3, -11.93, -11.61, -10.3, -9, -7.7, -6.4, -5.3], -216.5, -191.2, 433, { ...batu, kanan: (v) => -lengkung(v) })
  petakKubus(l, F, [5.3, 6.6, 7.9, 9.2, 10.5, 11.8, 13.4], -216.5, -192.2, 434, { ...batu, kiri: lengkung })
  const w = 0x9b7443, wm = 0xb18b57
  pemandu(l, F, [-11.77, -194.75], [-11.77, -216.2], "trotoar", w, wm); ubinTitik(l, -11.77, -194.6); pemandu(l, F, [-11.62, -194.6], [-5.6, -194.6], "trotoar", w, wm); pemandu(l, F, [5.6, -201.8], [12.3, -201.8], "trotoar", w, wm)
  for (const [p, q] of [[[-6.5, -181], [-6.43, -175]], [[-6.43, -175], [-6.92, -171.4]], [[-6.92, -171.4], [-8.45, -168.8]], [[-8.45, -168.8], [-10.6, -166.9]]] as ReadonlyArray<readonly [Xy, Xy]>) pemandu(l, F, p, q, "trotoar", w, wm)

  // ------------------------------------------------ bollards: their blue plates look across the pavement, those by the steps look south
  const S = Math.PI / 2, baris: Array<readonly [number, number, number]> = [[5.1, -191.3, S], [5.3, -191.9, S], [5.8, -193.2, 0], [6.9, -194.2, 0.05], [7.6, -195.5, 0.55], [8.15, -196.2, 1.1], [8.2, -197.5, S], [8, -199.2, S], [8, -200.7, S]]
  for (let v = -202.2; v > -211; v -= 1.55) baris.push([7.92, v, S])
  baris.push([-9.8, -193.6, S], [-9.7, -195.3, S], [-9.35, -197.4, S]); for (let v = -199.2; v > -214; v -= 1.72) baris.push([-9.25, v, S])
  // round the two leaves of the junction they hug the kerb
  for (const [x, y, h] of [[-0.95, -178.4, 1.57], [-0.98, -176.3, 1.57], [-1.1, -174.2, 1.62], [-1.5, -172.1, 1.8], [-2.3, -170.1, 2], [-3.5, -168.3, 2.25], [-5, -166.8, 2.5], [10.4, -178.4, 1.57], [10.45, -176.3, 1.57], [10.6, -174.2, 1.5], [11, -172.1, 1.3], [11.8, -170.1, 1.1], [13, -168.3, 0.9]] as const) tonggak(l, x - 0.65, y, h, 0x59636d)
  for (const [u, v, h] of baris) { const [x, y] = F.p(u, v); tonggak(l, x, y, ALUN.arah + h + (a() - 0.5) * 0.08, 0x6a747e) }
  totem(l, -13.4, -194.5, ALUN.arah + 0.05)

  // ------------------------------------------------ rails, picket fences, and hedges before the lawns
  const [gx, gy] = F.p(0, V0), rangka = () => t.di(gx, gy, ALUN.arah, 0)
  rangka()
  susur(l, [[12.1, -193.8], [12.1, -200.6]]); susur(l, [[12.1, -201.9], [12.25, -207.4]])
  susur(l, [[-14.95, -194.7], [-14.9, -199], [-16.5, -201.2]]); susur(l, [[-15, -203.5], [-14.8, -205.6], [-16.7, -208]]); susur(l, [[-15, -208.6], [-14.9, -211], [-16.8, -213]])
  pagarBola(l, [[12.75, -192], [13.05, -195], [13.5, -198.5], [13.6, -203]]); pagarBola(l, [[-15.6, -190.3], [-12.2, -190.05]].map(([u, v]): Xy => [u! - 0.3, v! - 1.15]))
  for (const [p, h] of [[[[-18.0, -193], [-18.05, -203], [-18.1, -214]], 0.42], [[[14.1, -196.5], [14.15, -204], [14.2, -209]], 0.45]] as const) t.pagar(a, p.map(([u, v]): V3 => [u, n(v), dasar(l, u, v) - 0.03]), 0.55, h, [0x3c5c29, 0x486c31, 0x567c39], { pucuk: [0x76994a], rapat: 1.1 })
  t.di(0, 0, 0, 0)
}
