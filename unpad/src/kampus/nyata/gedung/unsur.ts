/**
 * Unsur-unsur gedung modern yang dipakai berulang: bingkai kompas, lantai demi lantai, kaca tirai, kisi surya, balkon,
 * atap datar dan isinya, atap limas dan pelana. Semuanya bekerja di bingkai Tukang yang sedang berlaku.
 */
import type { Building } from "../../campus.ts"
import { insetRing } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import type { Jaring, V3 } from "../jaring.ts"
import { lereng } from "./gunungan.ts"
import { B, betonAbu, type Cat, type Kaca, type Lubang, type Tukang } from "./tukang.ts"

export type Kompas = "s" | "t" | "n" | "b"
export interface Bingkai {
  /** Tapak gedung dalam bingkai setempat, dan setengah ukurannya ke timur dan ke utara. */
  readonly ring: ReadonlyArray<Xy>
  readonly ex: number
  readonly ny: number
}

/** Bingkai gedung yang sumbu x-nya paling dekat ke timur, sehingga sisi-sisinya bisa disebut menurut mata angin. */
export function bingkai(t: Tukang, b: Building): Bingkai {
  const r = b.rect, k = Math.round(r.angle / (Math.PI / 2)), a = r.angle - (k * Math.PI) / 2, c = Math.cos(a), s = Math.sin(a), ganjil = Math.abs(k) % 2 === 1
  t.di(r.cx, r.cy, a)
  return {
    ring: b.footprint.map(([x, y]): Xy => [(x - r.cx) * c + (y - r.cy) * s, -(x - r.cx) * s + (y - r.cy) * c]),
    ex: (ganjil ? r.width : r.length) / 2, ny: (ganjil ? r.length : r.width) / 2
  }
}
export const kotakRing = (x0: number, y0: number, x1: number, y1: number): Array<Xy> => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]
export const kompas = (a: Xy, b: Xy): Kompas => {
  const nx = b[1] - a[1], ny = a[0] - b[0]
  return Math.abs(nx) > Math.abs(ny) ? (nx > 0 ? "t" : "b") : ny > 0 ? "n" : "s"
}
/** Jalankan `isi` di tiap sisi, dengan nama mata anginnya. */
export const tiapMuka = (t: Tukang, ring: ReadonlyArray<Xy>, isi: (L: number, sisi: Kompas, i: number) => void) =>
  t.tiapSisi(ring, (L, i) => isi(L, kompas(ring[i]!, ring[(i + 1) % ring.length]!), i))

export const aluminium: Cat = { b: B.polos, w: 0x8f979b, r: 0.6, m: 0.5 }
export const kusenHitam: Cat = { b: B.polos, w: 0x2a2d30, r: 0.7, m: 0.2 }
export const kusenPutih: Cat = { b: B.polos, w: 0xe2e2dd, r: 0.7 }
export const putih: Cat = { b: B.plester, w: 0xe7e6e1, k: 0.5 }
export const dakBeton: Cat = { b: B.dak, w: 0x86847e, k: 0.7 }
export const dakLumut: Cat = { b: B.dak, w: 0x5f6350, k: 0.8 }
export const kacaBiasa: Kaca = { w: 0xaab6b8, tirai: 0.35, nyala: 0.4, lantai: 3.8 }
export const kacaGelap: Kaca = { w: 0x5d6a72, tirai: 0.15, nyala: 0.4, lantai: 3.8 }
export const kacaBiru: Kaca = { w: 0x2f5f9e, tirai: 0.1, nyala: 0.4, lantai: 3.8 }

/** Kaca tirai: lembar per lantai, batang tegak tiap `mx` dan mendatar tiap `mz`. */
export function tiraiKaca(t: Tukang, x0: number, x1: number, z0: number, z1: number, H: number, mx: number, mz: number, k: Kaca, rangka: Cat, y = 0.06) {
  for (let z = z0; z < z1 - 0.05; z += H) t.lembarKaca(x0, x1, z, Math.min(z1, z + H), { ...k, lantai: H }, y, z)
  const j = t.kulit, n = Math.max(1, Math.round((x1 - x0) / mx)), m = Math.max(1, Math.round((z1 - z0) / mz))
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; j.kotak(x - 0.03, y - 0.09, z0, x + 0.03, y, z1, rangka, "nka") }
  for (let i = 0; i <= m; i++) { const z = z0 + ((z1 - z0) * i) / m; j.kotak(x0, y - 0.07, z - 0.03, x1, y, z + 0.03, rangka, "nbt") }
}
/** Bilah mendatar (kisi surya) sepanjang x0…x1. */
export function kisiDatar(t: Tukang, x0: number, x1: number, z0: number, z1: number, jarak: number, l: number, cat: Cat, y = 0, dekat = false) {
  const j = dekat ? t.rinci : t.kulit, n = Math.max(1, Math.floor((z1 - z0) / jarak))
  for (let i = 0; i <= n; i++) { const z = z0 + ((z1 - z0) * i) / n; j.balok([x0, y - l / 2, z], [x1, y - l / 2, z], l, 0.035, cat, false) }
}
/** Bilah tegak. */
export function kisiTegak(t: Tukang, x0: number, x1: number, z0: number, z1: number, jarak: number, l: number, cat: Cat | ((i: number) => Cat), y = 0, tebal = 0.05, dekat = false) {
  const j = dekat ? t.rinci : t.kulit, n = Math.max(1, Math.round((x1 - x0) / jarak))
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; j.kotak(x - tebal / 2, y - l, z0, x + tebal / 2, y, z1, typeof cat === "function" ? cat(i) : cat, "nka") }
}
/** Kotak-kotak beton di muka jendela (brise-soleil). `dalam` memberi warna isi tiap kotak. */
export function kotakSurya(t: Tukang, x0: number, x1: number, z0: number, z1: number, kolom: number, baris: number, d: number, cat: Cat, dalam: (i: number, r: number) => Cat, kaca: Kaca, a: () => number, tebal = 0.12) {
  const w = (x1 - x0) / kolom, h = (z1 - z0) / baris, j = t.kulit
  for (let i = 0; i <= kolom; i++) j.kotak(x0 + i * w - tebal / 2, -d, z0, x0 + i * w + tebal / 2, 0.02, z1, cat, "nka")
  for (let r = 0; r <= baris; r++) j.kotak(x0, -d - 0.01, z0 + r * h - tebal / 2, x1, 0.02, z0 + r * h + tebal / 2, cat, "nbt")
  for (let i = 0; i < kolom; i++) for (let r = 0; r < baris; r++) {
    const c = dalam(i, r), xa = x0 + i * w + tebal / 2, xb = xa + w - tebal, za = z0 + r * h + tebal / 2, zb = za + h - tebal, e = d * 0.94
    // the lining of each box, a shade in front of the concrete
    j.bidang([[xa + 0.012, -e, za], [xa + 0.012, 0, za], [xa + 0.012, 0, zb], [xa + 0.012, -e, zb]], c); j.bidang([[xb - 0.012, 0, za], [xb - 0.012, -e, za], [xb - 0.012, -e, zb], [xb - 0.012, 0, zb]], c)
    j.bidang([[xa, -e, za + 0.012], [xb, -e, za + 0.012], [xb, 0, za + 0.012], [xa, 0, za + 0.012]], c); j.bidang([[xa, 0, zb - 0.012], [xb, 0, zb - 0.012], [xb, -e, zb - 0.012], [xa, -e, zb - 0.012]], c)
    const zs = za + h * 0.3
    j.bidang([[xa, 0, za], [xb, 0, za], [xb, 0, zs], [xa, 0, zs]], c)
    t.lembarKaca(xa, xb, zs, zb, kaca, 0.0, za - 0.6)
    t.rinci.kotak(xa, -0.05, zs - 0.03, xb, 0, zs + 0.03, kusenHitam, "nbt")
    t.rinci.kotak((xa + xb) / 2 - 0.025, -0.05, zs, (xa + xb) / 2 + 0.025, 0, zb, kusenHitam, "nka")
    if (a() < 0.2) t.ac((xa + xb) / 2, za + 0.02, 0.1, false)
  }
}
/** Deret jendela satu lantai: `modul` jarak antarsumbu, `l` lebar bukaan. */
export const jendela = (t: Tukang, x0: number, x1: number, z: number, modul: number, l: number, z0: number, z1: number, kusen: Cat, o: { d?: number; kolom?: number; baris?: ReadonlyArray<number>; kaca?: Kaca; ambang?: Cat; lewati?: (i: number) => boolean } = {}): Array<Lubang> =>
  t.jajar(x0, x1, modul, l, (a, b, i) => o.lewati?.(i) ? null : { a, b, z0: z + z0, z1: z + z1, d: o.d ?? 0.14, kaca: o.kaca ?? kacaBiasa, kusen: { cat: kusen, l: 0.06, b: 0.045, kolom: o.kolom ?? 2, baris: o.baris ?? [] }, lt: z, ...(o.ambang ? { ambang: o.ambang } : {}) })
/** Balkon: pelat, tembok rendah atau terali di tepinya. */
export function balkon(t: Tukang, x0: number, x1: number, z: number, l: number, cat: Cat, terali?: Cat, tembok = 0) {
  t.kulit.kotak(x0, -l, z - 0.18, x1, 0, z, cat, "n")
  if (tembok > 0) { t.kulit.kotak(x0, -l, z, x1, -l + 0.12, z + tembok, cat, "k"); for (const x of [x0, x1 - 0.12]) t.kulit.kotak(x, -l + 0.12, z, x + 0.12, 0, z + tembok, cat, "ksn") }
  if (terali) { t.jeruji([x0 + 0.04, -l + 0.05, z + tembok], [x1 - 0.04, -l + 0.05, z + tembok], 1.05 - tembok, terali, 0.16, 0.02); for (const x of [x0 + 0.04, x1 - 0.04]) t.jeruji([x, -l + 0.05, z + tembok], [x, 0, z + tembok], 1.05 - tembok, terali, 0.16, 0.02) }
}

/**
 * Bercak lonjong yang warnanya memudar ke warna alasnya (lumut, timbunan daun, noda air di atap): kipas bercincin di permukaan
 * `titik`, dari warna `dalam` di pusat ke `luar` di tepinya. `b`, `k`: lapis dan kotor alasnya; `n`: arah tegaknya.
 */
export function bercak(j: Jaring, titik: (x: number, y: number) => V3, x: number, y: number, rx: number, ry: number, dalam: number, luar: number, b: number, k: number, pola: number, n: V3 = [0, 0, 1]) {
  const N = 14, R = [0.4, 0.72, 1], tepi = (g: number) => 0.8 + 0.12 * Math.sin(g * 2 + pola) + 0.08 * Math.sin(g * 5 + pola * 3), campur = (t: number) => [16, 8, 0].reduce((s, e) => s | (Math.round(((luar >> e) & 255) * (1 - t) + ((dalam >> e) & 255) * t) << e), 0)
  const v = (X: number, Y: number, t: number) => { const p = titik(X, Y); return j.v(p[0], p[1], p[2], n[0], n[1], n[2], p[0], p[1], { b, w: campur(t), k }) }, pusat = v(x, y, 1)
  const c = R.map((r, q) => Array.from({ length: N }, (_, i) => { const g = (i / N) * Math.PI * 2, e = r * tepi(g); return v(x + Math.cos(g) * rx * e, y + Math.sin(g) * ry * e, q === 2 ? 0 : q === 1 ? 0.42 : 0.85) }))
  for (let i = 0; i < N; i++) { const m = (i + 1) % N; j.i3(pusat, c[0]![i]!, c[0]![m]!); for (let q = 0; q < 2; q++) { j.i3(c[q]![i]!, c[q + 1]![i]!, c[q + 1]![m]!); j.i3(c[q]![i]!, c[q + 1]![m]!, c[q]![m]!) } }
}
// ---------------------------------------------------------------- roofs
/** Atap datar bertembok tepi. `ring`: muka luar dinding; tembok tepinya setinggi `par`. */
export function atapDatar(t: Tukang, ring: ReadonlyArray<Xy>, z: number, par: number, lantai: Cat = dakBeton, tepi: Cat = betonAbu, tebal = 0.22) {
  const dalam = insetRing(ring, tebal)
  t.kulit.poligon(dalam, z, lantai)
  if (par > 0) { t.tembok(dalam, z, z + par, tepi, true); t.kulit.poligon(ring, z + par, tepi, false, dalam); t.tembok(ring, z, z + par, tepi) }
}
/** Isi atap: toren air, mesin AC, kepala tangga, pipa, antena. */
export function isiAtap(t: Tukang, x0: number, y0: number, x1: number, y1: number, z: number, a: () => number, o: { toren?: number; ac?: number; kepala?: boolean; antena?: number; pipa?: boolean } = {}) {
  const j = t.rinci, di = (m: number): [number, number] => [x0 + m + a() * Math.max(0.1, x1 - x0 - 2 * m), y0 + m + a() * Math.max(0.1, y1 - y0 - 2 * m)]
  for (let i = 0; i < (o.toren ?? 1); i++) {
    const [x, y] = di(1.6), w = [0x2d62a3, 0xd9772b, 0xb9bec2, 0x2d62a3][Math.floor(a() * 4)]!, c: Cat = { b: B.polos, w, r: 0.6, m: w === 0xb9bec2 ? 0.8 : 0 }
    for (const [dx, dy] of [[-0.6, -0.6], [0.6, -0.6], [0.6, 0.6], [-0.6, 0.6]] as const) t.kulit.kotak(x + dx - 0.05, y + dy - 0.05, z, x + dx + 0.05, y + dy + 0.05, z + 1, { b: B.polos, w: 0x555b5f }, "ak")
    t.kulit.kotak(x - 0.8, y - 0.8, z + 1, x + 0.8, y + 0.8, z + 1.08, { b: B.polos, w: 0x555b5f }, "")
    t.kulit.silinder(x, y, z + 1.08, z + 2.55, 0.68, 0.68, 14, c, false); t.kulit.silinder(x, y, z + 2.55, z + 2.85, 0.68, 0.22, 14, c)
    for (let k = 0; k < 4; k++) j.silinder(x, y, z + 1.3 + k * 0.34, z + 1.36 + k * 0.34, 0.7, 0.7, 14, c, false)
  }
  for (let i = 0; i < (o.ac ?? 3); i++) {
    const [x, y] = di(1.2), g: Cat = { b: B.polos, w: 0xc9cac6, k: 0.5, r: 0.8 }
    t.kulit.kotak(x - 0.55, y - 0.4, z + 0.12, x + 0.55, y + 0.4, z + 1.25, g)
    j.cakram(x, y, z + 1.262, 0.34, 12, { b: B.polos, w: 0x3b3e40 })
    for (let k = 0; k < 7; k++) j.kotak(x - 0.5, y - 0.41, z + 0.28 + k * 0.13, x + 0.5, y + 0.41, z + 0.31 + k * 0.13, { b: B.polos, w: 0x7d807e }, "ak")
  }
  if (o.kepala) {
    const [x, y] = di(3), k: Cat = { b: B.plester, w: 0xcfcdc6, k: 0.7 }
    t.kulit.kotak(x - 2, y - 1.6, z, x + 2, y + 1.6, z + 2.7, k); t.kulit.kotak(x - 2.3, y - 1.9, z + 2.7, x + 2.3, y + 1.9, z + 2.86, betonAbu, "")
    j.bidang([[x - 0.45, y - 1.61, z], [x + 0.45, y - 1.61, z], [x + 0.45, y - 1.61, z + 2.1], [x - 0.45, y - 1.61, z + 2.1]], { b: B.papan, w: 0x5a5148 })
  }
  for (let i = 0; i < (o.antena ?? 0); i++) antena(t, ...di(1), z, 5 + a() * 4)
  if (o.pipa !== false) for (let i = 0; i < 3; i++) { const [x, y] = di(0.8), l = 2 + a() * 6, d = a() < 0.5; j.balok([x, y, z + 0.16], [Math.min(x1 - 0.5, x + (d ? l : 0)), Math.min(y1 - 0.5, y + (d ? 0 : l)), z + 0.16], 0.09, 0.09, { b: B.polos, w: 0xb9b9b3, r: 0.7 }) }
}
/** Tiang antena seluler dengan panel-panel putihnya. */
export function antena(t: Tukang, x: number, y: number, z: number, h: number, panel = true) {
  const c: Cat = { b: B.polos, w: 0x9da2a4, m: 0.6, r: 0.7 }
  t.kulit.silinder(x, y, z, z + h, 0.05, 0.035, 6, c)
  if (panel) for (let k = 0; k < 3; k++) {
    const g = (k * Math.PI * 2) / 3 + x, dx = Math.cos(g) * 0.34, dy = Math.sin(g) * 0.34
    t.kulit.kotak(x + dx - 0.09, y + dy - 0.09, z + h - 1.9, x + dx + 0.09, y + dy + 0.09, z + h - 0.3, { b: B.polos, w: 0xe3e3df }, "")
    t.rinci.balok([x, y, z + h - 1.1], [x + dx, y + dy, z + h - 1.1], 0.04, 0.04, c)
  }
}
/** Deret panel surya miring di atap: petak x0…x1 × y0…y1, miring ke utara atau selatan. */
export function panelSurya(t: Tukang, x0: number, y0: number, x1: number, y1: number, z: number, naik = 0.35, barisPanjang = 2.1) {
  const n = Math.max(1, Math.floor((y1 - y0) / (barisPanjang + 0.35))), s = (y1 - y0) / n, k: Cat = { b: B.polos, w: 0x16223c, r: 0.32, m: 0.35 }, g: Cat = { b: B.polos, w: 0x9aa2aa, m: 0.6, r: 0.7 }
  for (let i = 0; i < n; i++) {
    const a = y0 + i * s, b = a + barisPanjang, za = z + 0.25, zb = za + naik
    t.kulit.bidang([[x0, a, za], [x1, a, za], [x1, b, zb], [x0, b, zb]], k)
    for (let x = x0; x <= x1 + 0.01; x += 1.05) t.rinci.balok([x, a, za + 0.012], [x, b, zb + 0.012], 0.035, 0.02, g, false)
    for (const f of [0, 0.5, 1]) t.rinci.balok([x0, a + (b - a) * f, za + (zb - za) * f + 0.012], [x1, a + (b - a) * f, za + (zb - za) * f + 0.012], 0.03, 0.02, g, false)
    for (let x = x0 + 0.6; x < x1; x += 3) t.rinci.kotak(x - 0.03, b - 0.2, z, x + 0.03, b - 0.14, zb - 0.04, g, "ak")
  }
}
/** Atap limas di atas persegi (bubungan sejajar sisi panjangnya); teritis `w` di luar dinding. */
export function atapLimas(t: Tukang, x0: number, y0: number, x1: number, y1: number, z: number, puncak: number, w: number, atap: Cat, lis: Cat, bawah: Cat = { b: B.plester, w: 0xd8d5cc, k: 0.3 }, pelana = 0) {
  const a = x0 - w, b = x1 + w, c = y0 - w, d = y1 + w, lebar = b - a, dalam = d - c, datar = lebar >= dalam
  const h = (Math.min(lebar, dalam) / 2) * (1 - pelana), my = (c + d) / 2, mx = (a + b) / 2
  const p: V3 = datar ? [a + h, my, puncak] : [mx, c + h, puncak], q: V3 = datar ? [b - h, my, puncak] : [mx, d - h, puncak]
  const A: V3 = [a, c, z], Bb: V3 = [b, c, z], C: V3 = [b, d, z], D: V3 = [a, d, z]
  if (datar) { lereng(t, [A, Bb, q, p], atap); lereng(t, [C, D, p, q], atap); lereng(t, [Bb, C, q], atap); lereng(t, [D, A, p], atap) }
  else { lereng(t, [A, Bb, p], atap); lereng(t, [Bb, C, q, p], atap); lereng(t, [C, D, q], atap); lereng(t, [D, A, p, q], atap) }
  t.kulit.bidang([D, C, Bb, A].map(([x, y]): V3 => [x, y, z - 0.16]), bawah)
  for (const [u, v] of [[A, Bb], [Bb, C], [C, D], [D, A]] as const) t.kulit.balok([u[0], u[1], z - 0.08], [v[0], v[1], z - 0.08], 0.12, 0.24, lis, true)
  for (const [u, v] of datar ? [[A, p], [D, p], [Bb, q], [C, q]] as const : [[A, p], [Bb, p], [C, q], [D, q]] as const) t.kulit.balok([u[0], u[1], u[2] + 0.05], [v[0], v[1], v[2] + 0.05], 0.26, 0.1, { ...atap, b: B.polos, k: 0.3 }, false)
  t.kulit.balok([p[0], p[1], p[2] + 0.05], [q[0], q[1], q[2] + 0.05], 0.3, 0.14, { ...atap, b: B.polos, k: 0.3 })
}
/** Atap pelana dengan dinding segitiganya; bubungan sejajar x (atau y). */
export function atapPelana(t: Tukang, x0: number, y0: number, x1: number, y1: number, z: number, puncak: number, w: number, sejajar: "x" | "y", atap: Cat, lis: Cat, dinding: Cat) {
  const isi = (ex: number, ey: number) => {
    const s = (puncak - z) / ey, B2 = ey + w, zt = z - w * s, A = ex + w * 0.7
    for (const k of [-1, 1]) {
      lereng(t, [[-A, k * B2, zt], [A, k * B2, zt], [A, 0, puncak], [-A, 0, puncak]], atap)
      lereng(t, [[-A, k * B2, zt - 0.1], [A, k * B2, zt - 0.1], [A, 0, puncak - 0.1], [-A, 0, puncak - 0.1]], { ...atap, w: 0x8b8b87 }, true)
      t.kulit.balok([-A, k * B2, zt - 0.06], [A, k * B2, zt - 0.06], 0.14, 0.18, lis, true)
      t.kulit.bidang([[k * ex, -k * ey, z], [k * ex, k * ey, z], [k * ex, 0, puncak - 0.05]], dinding)
      for (const e of [-1, 1]) t.kulit.balok([k * A, e * B2, zt - 0.05], [k * A, 0, puncak - 0.05], 0.1, 0.22, lis, true)
    }
    t.kulit.balok([-A, 0, puncak + 0.03], [A, 0, puncak + 0.03], 0.34, 0.1, atap, true)
  }
  t.dalam((x0 + x1) / 2, (y0 + y1) / 2, sejajar === "x" ? 0 : Math.PI / 2, 0, () => sejajar === "x" ? isi((x1 - x0) / 2, (y1 - y0) / 2) : isi((y1 - y0) / 2, (x1 - x0) / 2))
}
/** Pelat atap tipis, boleh miring (z di tepi selatan dan utara). */
export function atapPelat(t: Tukang, x0: number, y0: number, x1: number, y1: number, zs: number, zn: number, tebal: number, cat: Cat, atas: Cat = cat) {
  const p: Array<V3> = [[x0, y0, zs], [x1, y0, zs], [x1, y1, zn], [x0, y1, zn]], q = p.map(([x, y, z]): V3 => [x, y, z + tebal])
  t.kulit.bidang(q, atas); t.kulit.bidang([...p].reverse(), cat)
  for (let i = 0; i < 4; i++) { const k = (i + 1) % 4; t.kulit.bidang([p[i]!, p[k]!, q[k]!, q[i]!], cat) }
}
