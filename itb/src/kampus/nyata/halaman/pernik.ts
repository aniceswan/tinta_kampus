/**
 * Pernik kampus: tiang lampu jalan, tempat sampah pilah, hidran, rambu, bangku, pot, kotak panel, tutup got, kisi air,
 * tambalan dan retakan aspal, polisi tidur, sepeda, umbul-umbul. Letaknya dihitung dari jalan dan gedung di peta;
 * tempat yang sudah ditempati pohon, bangunan atau selasar dilewati.
 */
import { OSM_CAMPUS } from "../../data/osm.ts"
import { inside, seeded, toSegment } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, type Cat, type V3 } from "../gedung/tukang.ts"
import type { DaftarPohon } from "../hutan.ts"
import { geser, panjang, sepanjang } from "./garis.ts"
import type { Petak } from "./jalan.ts"
import { catPutih, type Lahan } from "./lahan.ts"
import { papanArah, rambu } from "./poros.ts"
import { dibawahAtap, zebra } from "./selasar.ts"
import { bangku } from "./taman.ts"

const TAU = Math.PI * 2
const cat = (w: number, k = 0.4, b: number = B.polos, r = 1, m = 0, e = 0): Cat => ({ b, w, k, r, m, e })
const galvanis = cat(0x9da3a4, 0.45, B.polos, 0.65, 0.35), besi = cat(0x2b2f31, 0.4, B.polos, 0.8, 0.2)

/** Tiang lampu jalan: pipa galvanis bersegi delapan dengan lengan dan kepala LED. Lengannya ke arah +x. */
export function lampuJalan(l: Lahan, x: number, y: number, arah: number, H = 6.8) {
  const t = l.di(x, y, arah), j = t.kulit
  j.kotak(-0.19, -0.19, -0.3, 0.19, 0.19, 0.12, cat(0x9a958a, 0.7, B.beton)); j.silinder(0, 0, 0.1, H, 0.085, 0.045, 8, galvanis, false)
  j.pipa([[0, 0, H - 0.05], [0.25, 0, H + 0.22], [0.8, 0, H + 0.42], [1.45, 0, H + 0.48]], 0.032, 6, galvanis, false)
  j.kotak(1.35, -0.13, H + 0.42, 2.0, 0.13, H + 0.52, cat(0x5d6366, 0.3, B.polos, 0.7, 0.2), ""); t.kulit.bidang([[1.45, 0.1, H + 0.415], [1.95, 0.1, H + 0.415], [1.95, -0.1, H + 0.415], [1.45, -0.1, H + 0.415]], cat(0xf4f6f2, 0.1, B.polos, 0.4, 0, 1))
  t.rinci.kotak(-0.05, -0.1, 0.6, 0.05, -0.075, 1.0, cat(0x858b8c, 0.5, B.polos, 0.7, 0.3)); t.rinci.silinder(0, 0, 1.7, 1.74, 0.09, 0.09, 8, besi)
  const p = j.peta(1.7, 0); l.terang(p[0], p[1], H + 0.4, 12, 1.05, 0xfff1da)
}

/** Tempat sampah beroda 120 L; tutupnya melandai ke depan (−y). */
function tong(l: Lahan, x: number, y: number, w: number, w2 = w) {
  const t = l.t, j = t.kulit, c = cat(w, 0.4, B.polos, 0.75), e = cat(w2, 0.4, B.polos, 0.75), a: ReadonlyArray<Xy> = [[-0.2, -0.22], [0.2, -0.22], [0.2, 0.2], [-0.2, 0.2]], b: ReadonlyArray<Xy> = [[-0.24, -0.27], [0.24, -0.27], [0.24, 0.25], [-0.24, 0.25]]
  for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; j.bidang([[x + a[i]![0], y + a[i]![1], 0.09], [x + a[k]![0], y + a[k]![1], 0.09], [x + b[k]![0], y + b[k]![1], 0.88], [x + b[i]![0], y + b[i]![1], 0.88]], c) }
  j.bidang([[x - 0.26, y - 0.3, 0.88], [x + 0.26, y - 0.3, 0.88], [x + 0.26, y + 0.1, 0.97], [x - 0.26, y + 0.1, 0.97]], e); j.bidang([[x - 0.26, y + 0.1, 0.97], [x + 0.26, y + 0.1, 0.97], [x + 0.26, y + 0.29, 0.93], [x - 0.26, y + 0.29, 0.93]], e)
  j.kotak(x - 0.26, y - 0.3, 0.84, x + 0.26, y + 0.29, 0.885, e, "ka"); t.rinci.balok([x - 0.2, y + 0.33, 0.9], [x + 0.2, y + 0.33, 0.9], 0.03, 0.03, c)
  for (const s of [-1, 1]) { t.kulit.pipa([[x + s * 0.2, y + 0.24, 0.1], [x + s * 0.26, y + 0.24, 0.1]], 0.1, 12, cat(0x1b1c1d, 0.3)) }
  t.rinci.kotak(x - 0.11, y - 0.262, 0.52, x + 0.11, y - 0.245, 0.72, cat(0xe9ebe6, 0.4, B.polos, 0.8), "n")
}
/** Tong berjajar; warna tiap tong, atau warna badan dan tutupnya. */
export function tongSampah(l: Lahan, x: number, y: number, arah: number, warna: ReadonlyArray<number | readonly [number, number]>) {
  l.di(x, y, arah)
  warna.forEach((w, i) => { const [a, b] = typeof w === "number" ? [w, w] : w; tong(l, (i - (warna.length - 1) / 2) * 0.62, 0, a, b) })
}

/** Hidran merah: badan, dua lubang samping bertutup, topi. */
export function hidran(l: Lahan, x: number, y: number, arah: number) {
  const t = l.di(x, y, arah), j = t.kulit, c = cat(0xb3221e, 0.4, B.polos, 0.6), k = cat(0x9a8f3c, 0.4, B.polos, 0.6, 0.3)
  j.silinder(0, 0, -0.1, 0.06, 0.19, 0.19, 12, c); j.silinder(0, 0, 0.06, 0.72, 0.105, 0.1, 14, c); j.silinder(0, 0, 0.7, 0.75, 0.15, 0.15, 14, c); j.silinder(0, 0, 0.75, 0.88, 0.12, 0.04, 14, c); j.silinder(0, 0, 0.88, 0.94, 0.03, 0.03, 6, k)
  for (const s of [-1, 1]) { j.pipa([[s * 0.08, 0, 0.55], [s * 0.21, 0, 0.55]], 0.055, 10, c); j.pipa([[s * 0.21, 0, 0.55], [s * 0.26, 0, 0.55]], 0.066, 10, k) }
  j.pipa([[0, -0.08, 0.42], [0, -0.2, 0.42]], 0.075, 10, c); j.pipa([[0, -0.2, 0.42], [0, -0.25, 0.42]], 0.085, 10, k)
}

/** Kotak panel listrik di umpak beton. */
function panel(l: Lahan, x: number, y: number, arah: number, w: number) {
  const t = l.di(x, y, arah), c = cat(w, 0.55, B.polos, 0.7, 0.1)
  t.kulit.kotak(-0.55, -0.28, -0.3, 0.55, 0.28, 0.16, cat(0x9a958a, 0.7, B.beton)); t.kulit.kotak(-0.48, -0.22, 0.16, 0.48, 0.22, 1.34, c, ""); t.kulit.kotak(-0.53, -0.28, 1.34, 0.53, 0.26, 1.39, c, "")
  t.rinci.kotak(-0.006, -0.226, 0.2, 0.006, -0.22, 1.3, besi, "n"); for (const s of [-0.24, 0.24]) for (let i = 0; i < 4; i++) t.rinci.kotak(s - 0.12, -0.228, 0.28 + i * 0.045, s + 0.12, -0.22, 0.3 + i * 0.045, besi, "n")
  t.rinci.bidang([[0.16, -0.224, 0.92], [0.34, -0.224, 0.92], [0.25, -0.224, 1.08]], cat(0xe2b322, 0.2)); t.rinci.kotak(-0.06, -0.24, 0.74, -0.03, -0.22, 0.88, galvanis, "")
}

/** Pot beton bulat dengan perdu kecil. */
function pot(l: Lahan, x: number, y: number, a: () => number, r = 0.27, w = 0xa39e92) {
  const m = l, z = m.z(x, y); m.di(0, 0, 0, 0)
  m.t.kulit.silinder(x, y, z - 0.02, z + r * 1.5, r * 0.72, r, 16, cat(w, 0.6, B.beton)); m.t.kulit.silinder(x, y, z + r * 1.35, z + r * 1.52, r * 1.12, r * 1.12, 16, cat(w, 0.6, B.beton)); m.t.kulit.cakram(x, y, z + r * 1.53, r * 0.98, 14, cat(0x4a3a2a, 0.3, B.tanah))
  const u = a(), jenis = u < 0.35 ? "lebar" : u < 0.6 ? "hati" : u < 0.8 ? "pakis" : "pagar", hijau = u > 0.86 ? [0x8b3a3f, 0x7a4a35] : [0x4c6e2f, 0x5b7f3a, 0x3f5c28]
  m.t.juntai(a, x, y, z + r * 1.5 + 0.26, r * 1.35, 0.42 + a() * 0.25, 0.2, 26, hijau, 0.05, jenis)
}

/** Tutup got bulat dan kisi saluran di aspal atau paving. */
function tutupGot(l: Lahan, x: number, y: number) {
  const p = (r: number, n: number): Array<Xy> => Array.from({ length: n }, (_, i): Xy => [x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r])
  l.hampar(p(0.38, 18), cat(0x6f6a61, 0.7, B.beton), { dz: 0.004 }); l.hampar(p(0.31, 18), cat(0x423d38, 0.7, B.polos, 0.9), { dz: 0.007 }); l.hampar(p(0.19, 14), cat(0x4d4741, 0.7, B.polos, 0.85), { dz: 0.009 }); l.hampar(p(0.16, 14), cat(0x3a3631, 0.7, B.polos, 0.9), { dz: 0.011 })
}
function kisiAir(l: Lahan, x: number, y: number, g: number) {
  const c = Math.cos(g), s = Math.sin(g), P = (u: number, v: number): Xy => [x + c * u - s * v, y + s * u + c * v], o = { lapis: "aspal" as const, arah: g }
  l.hampar([P(-0.34, -0.2), P(0.34, -0.2), P(0.34, 0.2), P(-0.34, 0.2)], cat(0x5a5955, 0.6, B.polos, 0.7, 0.3), { ...o, dz: 0.006 })
  for (let i = 0; i < 7; i++) { const u = -0.27 + i * 0.09; l.hampar([P(u - 0.022, -0.16), P(u + 0.022, -0.16), P(u + 0.022, 0.16), P(u - 0.022, 0.16)], cat(0x0c0c0d, 0.1), { ...o, dz: 0.009 }) }
}

/** Polisi tidur: gundukan karet bergaris kuning-hitam melintang jalan. */
function polisiTidur(l: Lahan, x: number, y: number, g: number, lebar: number) {
  const z = l.tanah.medan.tinggi(x, y), t = l.di(x, y, g, z), n = Math.round(lebar / 0.5), w = lebar / n, h: ReadonlyArray<Xy> = [[-0.2, 0.004], [-0.13, 0.045], [0, 0.062], [0.13, 0.045], [0.2, 0.004]]
  for (let i = 0; i < n; i++) {
    const v0 = -lebar / 2 + i * w, v1 = v0 + w, c = i % 2 ? cat(0xd2a128, 0.7, B.polos, 0.9) : cat(0x222222, 0.5, B.polos, 1), dz = (u: number, v: number) => { const [px, py] = t.kulit.peta(u, v); return l.tanah.medan.tinggi(px, py) - z }
    for (let k = 0; k + 1 < h.length; k++) { const [u0, p] = h[k]!, [u1, q] = h[k + 1]!; t.kulit.bidang([[u0, v0, p + dz(u0, v0)], [u1, v0, q + dz(u1, v0)], [u1, v1, q + dz(u1, v1)], [u0, v1, p + dz(u0, v1)]], c) }
  }
}

/** Sepeda di standarnya: dua roda, rangka, setang, sadel. Bingkainya sudah dipasang; panjangnya sepanjang x. */
function sepeda(l: Lahan, u: number, v: number, w: number) {
  const j = l.t.rinci, c = cat(w, 0.2, B.polos, 0.5, 0.2), r = 0.33, ban = cat(0x1a1a1b, 0.2), P = (a: number, z: number, y = 0): V3 => [u + a, v + y, z]
  for (const x of [-0.52, 0.52]) {
    j.pipa(Array.from({ length: 21 }, (_, i): V3 => P(x + Math.cos((i / 20) * TAU) * r, r + 0.01 + Math.sin((i / 20) * TAU) * r)), 0.019, 5, ban, false)
    for (let i = 0; i < 5; i++) { const g = (i / 5) * Math.PI; j.balok(P(x + Math.cos(g) * r, r + 0.01 + Math.sin(g) * r), P(x - Math.cos(g) * r, r + 0.01 - Math.sin(g) * r), 0.004, 0.004, galvanis, false) }
  }
  for (const [p, q] of [[P(-0.12, 0.3), P(-0.22, 0.8)], [P(-0.12, 0.3), P(0.36, 0.76)], [P(-0.2, 0.74), P(0.34, 0.82)], [P(-0.52, 0.34), P(-0.12, 0.3)], [P(-0.52, 0.34), P(-0.2, 0.74)], [P(0.52, 0.34), P(0.34, 0.88)]] as const) j.balok(p, q, 0.03, 0.03, c, false)
  j.balok(P(0.34, 0.88), P(0.3, 1.0), 0.025, 0.025, galvanis, false); j.balok(P(0.3, 1.0, -0.27), P(0.3, 1.0, 0.27), 0.024, 0.024, besi); j.kotak(u - 0.36, v - 0.075, 0.84, u - 0.1, v + 0.075, 0.9, besi, ""); j.pipa([P(-0.12, 0.3, -0.05), P(-0.12, 0.3, 0.05)], 0.09, 12, besi)
}
export function rakSepeda(l: Lahan, x: number, y: number, arah: number, n: number, a: () => number) {
  const t = l.di(x, y, arah), W = [0xd9b324, 0x1f4fa0, 0xa8231f, 0x2a2b2c, 0x2d7d46, 0xe3e2dc]
  t.kulit.pipa([[-0.2, 0.62, 0.42], [n * 0.55, 0.62, 0.42]], 0.028, 6, galvanis); for (let i = 0; i <= n; i += 2) t.kulit.silinder(i * 0.55 - 0.1, 0.62, -0.1, 0.42, 0.025, 0.025, 6, galvanis, false)
  for (let i = 0; i < n; i++) if (a() < 0.72) t.dalam(i * 0.55 + 0.2, 0, Math.PI / 2 + (a() - 0.5) * 0.12, 0, () => sepeda(l, 0, 0, W[Math.floor(a() * W.length)]!))
}

/** Umbul-umbul kain di tiang lentur; coraknya bidang warna tanpa tulisan. */
function umbul(l: Lahan, x: number, y: number, arah: number, w: number, w2: number) {
  const t = l.di(x, y, arah), T: ReadonlyArray<readonly [number, number]> = [[0.5, 0.62], [1.1, 0.68], [1.9, 0.7], [2.6, 0.62], [3.1, 0.44], [3.4, 0.16]]
  t.kulit.kotak(-0.24, -0.24, -0.05, 0.24, 0.24, 0.05, besi, ""); t.kulit.pipa([[0, 0, 0], [0, 0, 2.6], [0.06, 0, 3.15], [0.24, 0, 3.46]], 0.014, 5, galvanis, false)
  for (let i = 0; i + 1 < T.length; i++) { const [z0, a] = T[i]!, [z1, b] = T[i + 1]!, k = i === 1 || i === 3 ? w2 : w; for (const f of [-1, 1]) { const p: Array<V3> = [[0.01, f * 0.004, z0], [a, f * 0.004, z0], [b, f * 0.004, z1], [0.01, f * 0.004, z1]]; t.kulit.bidang(f < 0 ? p : p.reverse(), cat(k, 0.15, B.polos, 1.2)) } }
}

/** Tempat yang di foto jalannya tak berperabot, dan jalan yang di ortofoto mulus tanpa polisi tidur dan tambalan. x0, y0, x1, y1. */
const BERSIH: ReadonlyArray<readonly [number, number, number, number]> = [[-129, 269, -73.5, 275.5], [-118, 46, -14, 56], [-104, -161, -20, -108], [20, -161, 112, -148], [14, -114, 86, -76], [-187, -50, -82, 16.4], [-187, -120, -80, -50], [105, 40, 126, 131], [130, 60, 153, 100]], MULUS: ReadonlyArray<readonly [number, number, number, number]> = [[-160, 140, -141, 276], [-150, 262, -58, 304]]
const didalam = (p: ReadonlyArray<readonly [number, number, number, number]>, x: number, y: number) => p.some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1)

export function pernik(ambil: Petak, hutan: DaftarPohon) {
  const a = seeded(511), jalan = OSM_CAMPUS.roads.filter((r) => r.k === "service" && r.n !== undefined && / ITB$/.test(r.n)), gedung = OSM_CAMPUS.buildings.filter((b) => b.c === 1).map((b) => ({ b, p: b.p, x0: Math.min(...b.p.map((q) => q[0])), x1: Math.max(...b.p.map((q) => q[0])), y0: Math.min(...b.p.map((q) => q[1])), y1: Math.max(...b.p.map((q) => q[1])) }))
  const batang = new Map<string, Array<readonly [number, number, number]>>(), kunci = (x: number, y: number) => `${Math.floor(x / 10)},${Math.floor(y / 10)}`
  for (const [x, y, , H] of hutan.pohon) { const k = kunci(x, y), r = 0.16 + H * 0.022; (batang.get(k) ?? batang.set(k, []).get(k)!).push([x, y, r]) }
  const taruh: Array<Xy> = []
  /** Apakah lingkaran r di (x, y) bebas dari batang, dinding, atap selasar, dan pernik lain? */
  const kosong = (x: number, y: number, r: number, atap = true) => {
    for (let i = -1; i <= 1; i++) for (let k = -1; k <= 1; k++) for (const [u, v, q] of batang.get(kunci(x + i * 10, y + k * 10)) ?? []) if (Math.hypot(u - x, v - y) < q + r) return false
    if (taruh.some(([u, v]) => Math.hypot(u - x, v - y) < r + 0.7)) return false
    if (atap && dibawahAtap(x, y, r)) return false
    return !gedung.some((g) => x > g.x0 - r && x < g.x1 + r && y > g.y0 - r && y < g.y1 + r && (inside(x, y, g.p) || g.p.some((q, i) => toSegment(x, y, q, g.p[(i + 1) % g.p.length]!).distance < r)))
  }
  const l0 = ambil(0, 0), lapis = (x: number, y: number) => l0.tanah.lapisDi(x, y), boleh = (x: number, y: number) => !didalam(BERSIH, x, y) && ["rumput", "paving", "conblock", "trotoar", "beton", "tanah"].includes(lapis(x, y))
  const pasang = (x: number, y: number, r: number, isi: (l: Lahan) => void, atap = true) => { if (!boleh(x, y) || !kosong(x, y, r, atap)) return false; taruh.push([x, y]); isi(ambil(x, y)); return true }

  // ------------------------------------------------ along every named campus road
  let kiri = 1
  for (const r of jalan) {
    const p = r.p, L = panjang(p), w = r.w / 2
    if (L < 14) continue
    sepanjang(p, 27, (x, y, g) => {
      // the first spot beside the road that is not taken, on alternating sides
      kiri = -kiri
      for (const s of [kiri, -kiri]) for (const d of [w + 1.1, w + 2.1, w + 3]) { const X = x - Math.sin(g) * d * s, Y = y + Math.cos(g) * d * s; if (pasang(X, Y, 0.35, (l) => lampuJalan(l, X, Y, g - (Math.PI / 2) * s))) return }
    }, 9)
    sepanjang(p, 38, (x, y) => { if (lapis(x, y) === "aspal") tutupGot(ambil(x, y), x + (a() - 0.5) * 1.6, y + (a() - 0.5) * 1.6) }, 17)
    for (const s of [-1, 1]) sepanjang(geser(p, s * (w - 0.28)), 24, (x, y, g) => { if (lapis(x, y) === "aspal" && lapis(x - Math.sin(g) * s * 0.8, y + Math.cos(g) * s * 0.8) !== "aspal") kisiAir(ambil(x, y), x, y, g) }, 6 + (s > 0 ? 11 : 0))
    if (L > 60) sepanjang(p, 78, (x, y, g) => {
      const n = [-Math.sin(g), Math.cos(g)] as const; let e = 0; while (e < 4 && lapis(x + n[0] * (e + 0.2), y + n[1] * (e + 0.2)) === "aspal" && lapis(x - n[0] * (e + 0.2), y - n[1] * (e + 0.2)) === "aspal") e += 0.2
      if (e > 1.4 && e < 3.9 && !didalam(MULUS, x, y)) polisiTidur(ambil(x, y), x, y, g, 2 * e - 0.1)
    }, 41)
    // patches and sealed cracks; asphalt here is mended often
    sepanjang(p, 17, (x, y, g) => {
      const l = ambil(x, y), c = Math.cos(g), s = Math.sin(g), e = (a() - 0.5) * w * 0.9, P = (u: number, v: number): Xy => [x + c * u - s * (v + e), y + s * u + c * (v + e)], o = { lapis: "aspal" as const, arah: g }
      if (lapis(x, y) !== "aspal") return
      const u = 0.6 + a() * 2.4, v = 0.4 + a() * 0.7, gelap = a() < 0.7
      if (a() < 0.3 && !didalam(MULUS, x, y)) l.hampar([P(-u, -v), P(u, -v * (0.85 + a() * 0.3)), P(u * (0.9 + a() * 0.2), v), P(-u, v)], cat(gelap ? 0x4a4642 : 0x676159, 0.4, B.aspal), { ...o, dz: 0.004 })
      if (a() < 0.6) { let q: Xy = P(-3 - a() * 3, (a() - 0.5) * 2); const b: Array<Xy> = [q]; for (let i = 0; i < 9; i++) { q = [q[0] + c * (0.5 + a() * 0.6) - s * (a() - 0.5) * 0.7, q[1] + s * (0.5 + a() * 0.6) + c * (a() - 0.5) * 0.7]; if (lapis(q[0], q[1]) !== "aspal") break; b.push(q) } if (b.length > 2) l.garis(b, 0.035, cat(0x232322, 0.2, B.polos, 0.8), null, { ...o, dz: 0.005 }) }
    }, 5)
    // signs: no parking, 20 km/h, and direction boards near the crossings
    sepanjang(p, 63, (x, y, g, _s, i) => { for (const s of [1, -1]) for (const d of [w + 0.55, w + 1.4]) { const X = x - Math.sin(g) * d * s, Y = y + Math.cos(g) * d * s; if (pasang(X, Y, 0.25, (l) => rambu(l, X, Y, g + (s > 0 ? -Math.PI / 2 : Math.PI / 2), i % 3 === 2 ? "20" : "larangparkir"))) return } }, 23)
  }

  // ------------------------------------------------ around the buildings: bins, benches, hydrants, pots, cabinets, bicycles
  const SAMPAH = [0x2f7d46, 0x2b62a8, 0xdcae2c]
  gedung.forEach(({ b, p }, nomor) => {
    // the wall that looks at the nearest road
    let muka: { d: number; m: Xy; n: Xy; u: Xy; L: number } | null = null
    const luas = p.reduce((s, q, i) => { const r = p[(i + 1) % p.length]!; return s + q[0] * r[1] - r[0] * q[1] }, 0) / 2
    p.forEach((q, i) => {
      const r = p[(i + 1) % p.length]!, L = Math.hypot(r[0] - q[0], r[1] - q[1]); if (L < 7) return
      const k = luas > 0 ? 1 : -1, u: Xy = [(r[0] - q[0]) / L, (r[1] - q[1]) / L], n: Xy = [u[1] * k, -u[0] * k], m: Xy = [(q[0] + r[0]) / 2, (q[1] + r[1]) / 2]
      let d = 60; for (const j of jalan) for (let s = 0; s + 1 < j.p.length; s++) d = Math.min(d, toSegment(m[0] + n[0] * 2, m[1] + n[1] * 2, j.p[s]!, j.p[s + 1]!).distance)
      if (!muka || d - L * 0.05 < muka.d) muka = { d: d - L * 0.05, m, n, u, L }
    })
    if (!muka || Math.abs(luas) < 90) return
    const { m, n, u, L } = muka as { d: number; m: Xy; n: Xy; u: Xy; L: number }, h = Math.atan2(n[1], n[0]) + Math.PI / 2, P = (s: number, d: number): Xy => [m[0] + u[0] * s + n[0] * d, m[1] + u[1] * s + n[1] * d]
    const coba = (s: number, r: number, isi: (l: Lahan, x: number, y: number) => void, jauh: ReadonlyArray<number> = [1.9, 2.8, 3.8, 5]) => { for (const e of [0, 1.7, -1.7, 3.4, -3.4]) for (const d of jauh) { const [x, y] = P(s + e, d); if (pasang(x, y, r, (l) => isi(l, x, y))) return true } return false }
    coba(L * 0.27, 0.95, (l, x, y) => tongSampah(l, x, y, h, SAMPAH)); if (L > 40) coba(-L * 0.36, 0.95, (l, x, y) => tongSampah(l, x, y, h, SAMPAH.slice(0, 2)))
    coba(-L * 0.18, 1.0, (l, x, y) => { l.di(x, y, h); bangku(l) }, [2.4, 3.4, 4.6]); if (L > 34) coba(L * 0.1, 1.0, (l, x, y) => { l.di(x, y, h); bangku(l) }, [2.4, 3.4, 4.6])
    if (nomor % 2 === 0) coba(L * 0.46, 0.45, (l, x, y) => hidran(l, x, y, h), [2.6, 3.8, 5.4]); if (nomor % 3 === 1) coba(-L * 0.46, 0.8, (l, x, y) => panel(l, x, y, h, a() < 0.5 ? 0xb9bab4 : 0x6d7f74))
    if (nomor % 5 === 2) coba(L * 0.02, 2.4, (l, x, y) => rakSepeda(l, x - u[0] * 1.8, y - u[1] * 1.8, Math.atan2(u[1], u[0]), 7, a), [3.4, 4.8, 6.4])
    for (let i = 0; i < Math.min(6, Math.floor(L / 11)); i++) { const s = (a() - 0.5) * L * 0.9; coba(s, 0.45, (l, x, y) => pot(l, x, y, a, 0.22 + a() * 0.12, a() < 0.75 ? 0xa39e92 : 0x9a5b40), [1.75, 2.3]) }
    void b
  })

  // ------------------------------------------------ places of their own
  const Z = (x: number, y: number, g: number, L: number, q = 3) => zebra(ambil(x, y), x, y, g, L, q)
  Z(127.6, 139.4, Math.PI / 2, 5)
  for (const [x, y, g, teks] of [[-13.6, 26.4, 0.2, ["LABTEK V", "LABTEK VI", "PERPUSTAKAAN"]], [7.8, 144.2, 0.1, ["TVST", "OKTAGON", "GKU TIMUR"]], [-14.2, 144.2, -0.1, ["LABTEK XI", "FTMD", "SBM"]], [-7.6, 279.8, 0, ["SUNKEN COURT", "SARAGA"]], [125.4, 144.6, 0.3, ["CRCS", "LABTEK I", "FTTM"]], [-152.4, 116.4, 0, ["GKU BARAT", "AMFITEATER"]], [66, -86.4, 0, ["AULA TIMUR", "SIPIL"]], [-66.4, -86, 0, ["AULA BARAT", "FISIKA"]]] as const) pasang(x, y, 0.3, (l) => papanArah(l, x, y, g, teks))
  for (const [x, y, g] of [[130.2, 107.5, 0], [130.4, 101, 0.1], [-19.6, 25.4, -0.1], [14.6, 25.2, 0.1], [131.6, 126.5, 0], [-150.6, 104, 0.2]] as const) pasang(x, y, 0.4, (l) => umbul(l, x, y, g, [0x1f4c9a, 0xe6e6e2, 0x0f7f86, 0xc9792a][Math.floor(a() * 4)]!, [0xf0c23a, 0x1f4c9a, 0xe9e9e4][Math.floor(a() * 3)]!))
  for (const [x, y, g, n] of [[-60.2, 214, Math.PI / 2, 7], [12.4, 276.8, 0, 9]] as const) if (kosong(x, y, 1) && boleh(x, y)) { taruh.push([x, y]); rakSepeda(ambil(x, y), x, y, g, n, a) }
  // cones where the crossing by the gate narrows, and road studs on the lay-by
  for (const [x, y] of [[-13.8, -155.2], [-14.6, -152.6], [18.8, -162.4]] as const) { const l = ambil(x, y), t = l.di(x, y, 0); t.kulit.kotak(-0.18, -0.18, 0, 0.18, 0.18, 0.03, cat(0x1d1d1e, 0.3), ""); t.kulit.silinder(0, 0, 0.03, 0.7, 0.13, 0.03, 14, cat(0xe0561c, 0.25, B.polos, 0.8)); t.rinci.silinder(0, 0, 0.32, 0.46, 0.082, 0.062, 14, catPutih, false) }
}
