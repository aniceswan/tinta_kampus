/**
 * Jalan-jalan yang mengelilingi kampus: Jl. Taman Sari di barat (trotoar berbola beton, tembok bermural kebun binatang),
 * Jl. Ir. H. Djuanda "Dago" di timur (dua jalur, median, lampu ukir, bangku), dan pagar keliling kampus.
 * Jalurnya dari OpenStreetMap; perabotnya mengikuti foto jalan tahun 2020.
 */
import { OSM_CAMPUS } from "../../data/osm.ts"
import { inside, seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, betonAbu, type Cat, type V3 } from "../gedung/tukang.ts"
import { tulis } from "../huruf.ts"
import type { Jaring } from "../jaring.ts"
import { geser, panjang, saring, sepanjang, type Jalur } from "./garis.ts"
import { catPutih, type Lahan } from "./lahan.ts"
import { pagarKawat } from "./lapangan.ts"
import { pandu, rambu } from "./poros.ts"
import { bangku } from "./taman.ts"

const TAU = Math.PI * 2
export type Petak = (x: number, y: number) => Lahan
const jalan = (n: string) => OSM_CAMPUS.roads.filter((r) => r.n === n)
/** Jl. Taman Sari dari Jl. Ganesha ke utara, lalu ke timur di sisi utara kampus. */
export const TAMANSARI: Jalur = jalan("Jalan Tamansari").reduce<Jalur>((a, r) => (r.p.length > a.length ? r.p : a), [])
/** Dua jalur Dago; masing-masing searah, sisi luarnya di kiri. */
export const DAGO: ReadonlyArray<Jalur> = jalan("Jalan Ir. H. Djuanda").filter((r) => r.w < 10).map((r) => r.p)
export const LEBAR_TS = 8.6, LEBAR_DAGO = 6.3

/** Potong jalur menjadi ruas-ruas paling panjang `maks` meter. */
function ruas(p: Jalur, maks: number): Array<Array<Xy>> {
  const out: Array<Array<Xy>> = [], L = panjang(p), n = Math.max(1, Math.ceil(L / maks)), titik: Array<{ s: number; q: Xy }> = []
  let s = 0
  p.forEach((q, i) => { if (i) s += Math.hypot(q[0] - p[i - 1]![0], q[1] - p[i - 1]![1]); titik.push({ s, q }) })
  const di = (t: number): Xy => { let i = 1; while (i < titik.length - 1 && titik[i]!.s < t) i++; const a = titik[i - 1]!, b = titik[i]!, f = b.s > a.s ? (t - a.s) / (b.s - a.s) : 0; return [a.q[0] + (b.q[0] - a.q[0]) * f, a.q[1] + (b.q[1] - a.q[1]) * f] }
  for (let k = 0; k < n; k++) { const a = (L * k) / n, b = (L * (k + 1)) / n; out.push([di(a), ...titik.filter((t) => t.s > a + 0.01 && t.s < b - 0.01).map((t) => t.q), di(b)]) }
  return out
}
const tengah = (p: Jalur): Xy => p[Math.floor(p.length / 2)]!

export function bola(j: Jaring, x: number, y: number, z: number, r: number, cat: Cat) {
  // the pole rows keep a hair of radius: rows of zero length have no normal and shine white
  j.kisi(Array.from({ length: 11 }, (_, i) => { const g = -1.54 + (i / 10) * 3.08; return Array.from({ length: 19 }, (_, k): V3 => [x + Math.cos(g) * Math.cos((k / 18) * TAU) * r, y + Math.cos(g) * Math.sin((k / 18) * TAU) * r, z + Math.sin(g) * r]) }), cat)
}

/** Tembok dari a ke b mengikuti muka tanah, dengan kepala tembok. */
function tembok(l: Lahan, a: Xy, b: Xy, H: number, e: number, cat: Cat, kepala: Cat, tiang = false) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), za = l.z(a[0], a[1]), zb = l.z(b[0], b[1]), z0 = Math.min(za, zb) - 0.6, z1 = Math.max(za, zb) + H
  l.di(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), 0)
  l.t.kulit.kotak(0, -e / 2, z0, L, e / 2, z1, cat, "ka"); l.t.kulit.kotak(-0.02, -e / 2 - 0.04, z1, L + 0.02, e / 2 + 0.04, z1 + 0.07, kepala, "")
  if (tiang) { l.t.kulit.kotak(-0.2, -e / 2 - 0.09, z0, 0.2, e / 2 + 0.09, z1 + 0.12, cat); l.t.kulit.kotak(-0.25, -e / 2 - 0.14, z1 + 0.12, 0.25, e / 2 + 0.14, z1 + 0.2, kepala, "") }
}

const CAT_MURAL = [0x2a8fa8, 0xd9a520, 0xc23b3b, 0x3c7d3f, 0x5b3f8c, 0xe07b28, 0x1d2a44, 0xd8d4c6, 0x7fb8c9, 0xe8c9a0, 0x9c2f5b]
const KATA = ["BANDUNG", "LESTARI", "JUARA", "SATWA", "HIJAU", "DAMAI", "RIMBA", "CERIA"]
/** Mural di satu petak tembok selebar L: bidang warna, lengkung, sinar, dan huruf gemuk. Bingkainya muka tembok. */
function mural(l: Lahan, a: () => number, L: number, H: number, y: number) {
  const j = l.t.kulit, w = () => CAT_MURAL[Math.floor(a() * CAT_MURAL.length)]!, cat = (c: number): Cat => ({ b: B.plester, w: c, k: 0.75 }), gaya = Math.floor(a() * 5)
  const dasar = w()
  j.kotak(0, y - 0.002, 0, L, y, H, cat(dasar), "ntbk")
  const jepit = (p: ReadonlyArray<readonly [number, number]>, k: number, c: number) => { const q = p.map(([x, z]): V3 => [Math.max(0, Math.min(L, x)), y - k, Math.max(0, Math.min(H, z))]); j.bidang(q, cat(c)) }
  if (gaya === 0) {
    // a sun with rays over hills
    const cx = L * (0.3 + a() * 0.4), c = w()
    for (let i = 0; i < 9; i++) { const g = (i / 9) * Math.PI, d = 0.12; jepit([[cx, 0.3], [cx + Math.cos(g - d) * 6, 0.3 + Math.sin(g - d) * 6], [cx + Math.cos(g + d) * 6, 0.3 + Math.sin(g + d) * 6]], 0.006, c) }
  }
  if (gaya <= 2) for (let i = 0; i < 3; i++) {
    // rolling hills in two or three colours
    const c = w(), h = H * (0.62 - i * 0.18), f = a() * 6, n = Math.max(6, Math.round(L * 2.2))
    for (let k = 0; k < n; k++) { const x0 = (k / n) * L, x1 = ((k + 1) / n) * L, z = (x: number) => h * (0.75 + 0.25 * Math.sin(x * (1.1 + i * 0.4) + f)); jepit([[x0, 0], [x1, 0], [x1, z(x1)], [x0, z(x0)]], 0.009 + i * 0.003, c) }
  }
  for (let i = 0; i < 5; i++) { const r = 0.14 + a() * 0.4, x = r + 0.1 + a() * Math.max(0.1, L - 2 * r - 0.2), z = r + 0.1 + a() * Math.max(0.05, H - 2 * r - 0.2); j.dalam(x, y - 0.02 - i * 0.002, z, r, 18, cat(w()), a() < 0.4 ? r * 0.6 : 0) }
  if (gaya >= 2) {
    const s = KATA[Math.floor(a() * KATA.length)]!, t = Math.min(H * 0.62, (L / s.length) * 1.25), c = w(), z = H * 0.2
    tulis(j, s, L / 2 + 0.05, z - 0.04, t, cat(0x15161a), { rata: "tengah", tebal: 0.003, y: y - 0.034 }); tulis(j, s, L / 2, z, t, cat(c === dasar ? 0xf0ede2 : c), { rata: "tengah", tebal: 0.003, y: y - 0.038 })
  }
}

/** Lampu median Dago: tiang besi cor kelabu dengan dua lengan melengkung, ukiran sulur, dan lampu gantung. */
function lampuDago(l: Lahan, x: number, y: number, arah: number) {
  const t = l.di(x, y, arah), j = t.kulit, c: Cat = { b: B.polos, w: 0x76858c, k: 0.35, r: 0.75, m: 0.15 }
  j.silinder(0, 0, -0.2, 0.16, 0.3, 0.3, 8, c); j.silinder(0, 0, 0.16, 0.95, 0.2, 0.15, 8, c); j.silinder(0, 0, 0.95, 1.05, 0.19, 0.19, 12, c); j.silinder(0, 0, 1.05, 8.1, 0.085, 0.055, 10, c, false); j.silinder(0, 0, 8.1, 8.35, 0.07, 0.01, 8, c)
  for (const z of [3.2, 5.1]) j.silinder(0, 0, z, z + 0.1, 0.12, 0.12, 10, c)
  const lingkar = (cx: number, cz: number, r: number, g0: number, g1: number, tebal: number, n = 14) => t.kulit.pipa(Array.from({ length: n + 1 }, (_, i): V3 => { const g = g0 + ((g1 - g0) * i) / n; return [0, cx + Math.cos(g) * r, cz + Math.sin(g) * r] }), tebal, 5, c, false)
  for (const s of [-1, 1]) {
    lingkar(s * 1.12, 6.75, 1.02, s > 0 ? Math.PI : 0, s > 0 ? 0 : Math.PI, 0.032, 18)
    // scrolls between the post and the arm
    lingkar(s * 0.42, 6.35, 0.3, 0, TAU, 0.016); lingkar(s * 0.36, 5.8, 0.21, 0, TAU, 0.014); lingkar(s * 0.36, 7.5, 0.26, 0, TAU, 0.014); lingkar(s * 1.05, 7.15, 0.24, 0, TAU, 0.014); lingkar(s * 0.3, 5.4, 0.14, 0, TAU, 0.012)
    j.balok([0, s * 0.06, 5.2], [0, s * 0.62, 6.75], 0.02, 0.02, c, false); j.balok([0, s * 0.68, 5.9], [0, s * 0.68, 7.9], 0.018, 0.018, c, false)
    const L = s * 2.14
    j.silinder(0, L, 6.52, 6.76, 0.03, 0.03, 6, c, false); j.silinder(0, L, 6.36, 6.54, 0.24, 0.05, 12, c); j.silinder(0, L, 6.12, 6.36, 0.09, 0.19, 12, { b: B.polos, w: 0xfff0d2, r: 0.4, e: 1 })
    const p = t.kulit.peta(0, L); l.terang(p[0], p[1], 6.2, 13, 1.1)
  }
}

/** Lampu trotoar Dago: tiang besi cor hijau tua dengan tiga lentera. */
function lampuLentera(l: Lahan, x: number, y: number, arah: number) {
  const t = l.di(x, y, arah), j = t.kulit, c: Cat = { b: B.polos, w: 0x27483f, k: 0.35, r: 0.7, m: 0.1 }, kaca: Cat = { b: B.polos, w: 0xf4e6c4, r: 0.35, e: 0.9 }
  j.kotak(-0.21, -0.21, -0.2, 0.21, 0.21, 0.22, c); j.silinder(0, 0, 0.22, 0.8, 0.16, 0.12, 8, c); j.silinder(0, 0, 0.8, 0.9, 0.16, 0.16, 12, c); j.silinder(0, 0, 0.9, 3.7, 0.07, 0.05, 10, c, false)
  const lentera = (u: number, z: number) => {
    j.silinder(u, 0, z, z + 0.05, 0.07, 0.09, 6, c); j.silinder(u, 0, z + 0.05, z + 0.4, 0.085, 0.15, 6, kaca, false); j.silinder(u, 0, z + 0.4, z + 0.55, 0.19, 0.05, 6, c); j.silinder(u, 0, z + 0.55, z + 0.66, 0.025, 0.01, 6, c)
    for (let i = 0; i < 6; i++) { const g = (i / 6) * TAU + 0.52; t.rinci.balok([u + Math.cos(g) * 0.085, Math.sin(g) * 0.085, z + 0.05], [u + Math.cos(g) * 0.155, Math.sin(g) * 0.155, z + 0.4], 0.013, 0.013, c, false) }
  }
  lentera(0, 3.9); j.silinder(0, 0, 3.7, 3.9, 0.05, 0.04, 8, c)
  for (const s of [-1, 1]) { t.kulit.pipa([[0, 0, 3.05], [s * 0.3, 0, 3.0], [s * 0.5, 0, 3.18], [s * 0.5, 0, 3.36]], 0.022, 6, c, false); t.rinci.pipa(Array.from({ length: 11 }, (_, i): V3 => { const g = (i / 10) * TAU; return [s * 0.24 + Math.cos(g) * 0.12, 0, 3.24 + Math.sin(g) * 0.12] }), 0.011, 5, c, false); lentera(s * 0.5, 3.36) }
  l.terang(x, y, 3.8, 9, 0.9, 0xffcf94)
}

/** Tiang listrik dan telekomunikasi dengan kabel ke tiang berikutnya. */
export function tiangKabel(ambil: Petak, p: Jalur, jarak: number, awal: number, boleh: (x: number, y: number) => boolean) {
  const beton: Cat = { b: B.beton, w: 0xa6a196, k: 0.6 }, besi: Cat = { b: B.polos, w: 0x50565a, k: 0.4, r: 0.8 }, hitam: Cat = { b: B.polos, w: 0x17181a, k: 0.1, r: 1.1 }
  let lalu: { x: number; y: number; z: number; g: number } | null = null
  sepanjang(p, jarak, (x, y, g) => {
    if (!boleh(x, y)) { lalu = null; return }
    const l = ambil(x, y), z = l.z(x, y), t = l.di(x, y, g, z)
    t.kulit.silinder(0, 0, -0.3, 9.2, 0.15, 0.095, 10, beton); t.kulit.balok([0, -0.85, 8.75], [0, 0.85, 8.75], 0.07, 0.09, besi); t.rinci.kotak(-0.2, -0.16, 5.6, 0.2, 0.2, 6.1, besi, "")
    for (const u of [-0.78, -0.4, 0.4, 0.78]) t.rinci.silinder(0, u, 8.8, 8.95, 0.045, 0.03, 8, { b: B.polos, w: 0x8b6a50, r: 0.5 })
    if (lalu && Math.hypot(lalu.x - x, lalu.y - y) < jarak * 1.6) {
      const m = ambil((x + lalu.x) / 2, (y + lalu.y) / 2), q = lalu
      m.di(0, 0, 0, 0)
      const kabel = (u: number, h: number, kendur: number, r: number) => {
        const A: V3 = [q.x - Math.sin(q.g) * u, q.y + Math.cos(q.g) * u, q.z + h], C: V3 = [x - Math.sin(g) * u, y + Math.cos(g) * u, z + h]
        m.t.rinci.pipa(Array.from({ length: 11 }, (_, i): V3 => { const f = i / 10; return [A[0] + (C[0] - A[0]) * f, A[1] + (C[1] - A[1]) * f, A[2] + (C[2] - A[2]) * f - kendur * 4 * f * (1 - f)] }), r, 3, hitam, false)
      }
      for (const u of [-0.78, -0.4, 0.4, 0.78]) kabel(u, 8.95, 0.55, 0.011)
      kabel(0.12, 7.4, 0.75, 0.024); kabel(-0.12, 7.05, 0.9, 0.017); kabel(0.1, 6.6, 1.05, 0.03); kabel(-0.08, 6.25, 0.8, 0.014)
    }
    lalu = { x, y, z, g }
  }, awal)
}

export function tamanSari(ambil: Petak) {
  const a = seeded(83), w = LEBAR_TS / 2, putihK: Cat = { b: B.beton, w: 0xc9c5ba, k: 0.75 }, hitamK: Cat = { b: B.beton, w: 0x34322f, k: 0.6 }, betonB: Cat = { b: B.beton, w: 0x8f8b82, k: 0.6 }
  for (const p of ruas(TAMANSARI, 90)) {
    const [mx, my] = tengah(p), l = ambil(mx, my), aspal = { lapis: "aspal" as const }, dariAspal = (x: number, y: number) => l.tanah.lapisDi(x, y) !== "aspal"
    l.garis(p, 0.12, catPutih, [3, 5], aspal)
    for (const s of [-1, 1]) {
      l.garis(geser(p, s * (w - 0.35)), 0.12, catPutih, null, aspal)
      // worn black and white kerbstones
      sepanjang(geser(p, s * (w + 0.08)), 0.6, (x, y, g, _s, i) => { if (!dariAspal(x - Math.sin(g) * s * 0.35, y + Math.cos(g) * s * 0.35)) return; const m = ambil(x, y); m.di(x, y, g, l.tanah.medan.tinggi(x, y)); m.t.rinci.kotak(-0.29, -0.09, -0.02, 0.29, 0.09, 0.185, i % 2 ? putihK : hitamK) })
    }
    // the wide western pavement: concrete balls, the yellow guiding strip, no-parking signs
    for (const q of saring(geser(p, w + 2.1), (x, y) => l.tanah.lapisDi(x, y) === "trotoar")) pandu(l, q)
    sepanjang(geser(p, w + 0.75), 6.2, (x, y) => { if (l.tanah.lapisDi(x, y) !== "trotoar") return; const m = ambil(x, y), z = m.z(x, y); m.di(0, 0, 0, 0); m.t.kulit.silinder(x, y, z - 0.05, z + 0.08, 0.17, 0.15, 10, betonB); bola(m.t.kulit, x, y, z + 0.36, 0.3, betonB) }, 2)
    sepanjang(geser(p, w + 0.6), 74, (x, y, g) => { if (l.tanah.lapisDi(x, y) === "trotoar") rambu(ambil(x, y), x, y, g + Math.PI / 2 - 1.57, "larangparkir") }, 20)
  }
  // the zoo's wall with its murals, then a plain wall, then wire over a low plinth
  const luar = geser(TAMANSARI, w + 4.1), plester: Cat = { b: B.plester, w: 0x9a9284, k: 0.95 }, kepala: Cat = { b: B.beton, w: 0x6e6a61, k: 0.8 }, bangunan = OSM_CAMPUS.buildings.filter((b) => b.p.some(([x, y]) => x < -240 && y < 330)).map((b) => b.p)
  sepanjang(luar, 5.5, (x, y, g) => {
    if (y > 330 || y < -262) return
    const b: Xy = [x + Math.cos(g) * 5.52, y + Math.sin(g) * 5.52], l = ambil(x, y), c: Xy = [(x + b[0]) / 2, (y + b[1]) / 2]
    if (["aspal", "conblock"].includes(l.tanah.lapisDi(c[0], c[1])) || bangunan.some((p) => inside(c[0], c[1], p))) return
    if (y < 135) {
      tembok(l, [x, y], b, y < -20 ? 2.35 : 1.9, 0.2, plester, kepala, true)
      if (y < -20) { const z = Math.min(l.z(x, y), l.z(b[0], b[1])); l.di(x, y, g, z + 0.02); l.t.dalam(0.22, 0, 0, 0, () => mural(l, a, 5.05, 2.3, -0.102)) }
    } else { tembok(l, [x, y], b, 0.55, 0.18, plester, kepala); pagarKawat(l, [x, y], b, 2.1) }
  }, 0.2)
}

export function dago(ambil: Petak) {
  const a = seeded(97), w = LEBAR_DAGO / 2, hijau = [0x4d6b2f, 0x5c7b38, 0x3f5a28]
  for (const p of DAGO) for (const q of ruas(p, 80)) {
    const [mx, my] = tengah(q), l = ambil(mx, my), aspal = { lapis: "aspal" as const }, trotoar = (x: number, y: number) => l.tanah.lapisDi(x, y) === "trotoar"
    if (Math.abs(mx) > 440 || my < -500 || my > 740) continue
    l.garis(q, 0.12, catPutih, [3, 5], aspal)
    for (const s of [-1, 1]) for (const r of saring(geser(q, s * (w - 0.3)), (x, y) => l.tanah.lapisDi(x, y) === "aspal")) l.garis(r, 0.12, catPutih, null, aspal)
    for (const r of saring(geser(q, w + 2.4), trotoar)) pandu(l, r)
    // the planted strip along the kerb, with lamps, benches and concrete balls between the conifers
    sepanjang(geser(q, w + 0.85), 2.6, (x, y, g, _s, i) => {
      if (!trotoar(x, y)) return
      const m = ambil(x, y), z = m.z(x, y)
      if (i % 9 === 3) { m.di(0, 0, 0, 0); bola(m.t.kulit, x, y, z + 0.28, 0.3, { b: B.beton, w: 0x8f8b82, k: 0.6 }); return }
      if (i % 9 === 7) { lampuLentera(m, x, y, g); return }
      if (a() < 0.62) { m.di(0, 0, 0, 0); m.t.juntai(a, x, y, z + 0.3, 0.5, 0.34, 0.26, 20, i % 5 === 0 ? [0x7a3134, 0x8b3f3a] : hijau, 0.03, i % 3 ? "hati" : "lebar") }
    }, 1.3)
    sepanjang(geser(q, w + 3.7), 24, (x, y, g) => { if (trotoar(x, y)) { ambil(x, y).di(x, y, g + Math.PI); bangku(ambil(x, y)) } }, 9)
    // the median, seen from the carriageway that runs north on its western side
    if (q[q.length - 1]![1] > q[0]![1]) {
      sepanjang(geser(q, -(w + 0.62)), 30, (x, y, g) => { if (l.tanah.lapisDi(x, y) === "beton") lampuDago(ambil(x, y), x, y, g) }, 14)
      sepanjang(geser(q, -(w + 0.62)), 1.9, (x, y, _g, _s, i) => {
        if (l.tanah.lapisDi(x, y) !== "beton" || a() < 0.25) return
        const m = ambil(x, y), z = m.z(x, y); m.di(0, 0, 0, 0)
        if (i % 6 === 0) { m.t.kulit.silinder(x, y, z, z + 0.5, 0.26, 0.36, 14, { b: B.beton, w: 0x9a958a, k: 0.6 }); m.t.juntai(a, x, y, z + 0.78, 0.48, 0.45, 0.32, 30, hijau, 0.35, "bugenvil") }
        else m.t.juntai(a, x, y, z + 0.24, 0.42, 0.34, 0.2, 18, hijau, 0.04, i % 2 ? "hati" : "pagar")
      })
      tiangKabel(ambil, geser(q, w + 4.25), 34, 6, trotoar)
    }
  }
}

/** Pagar keliling kampus menurut batasnya di peta; terbuka di jalan, jalan setapak dan gerbang. */
export function pagarKampus(ambil: Petak) {
  const p: Array<Xy> = [...OSM_CAMPUS.campus.map(([x, y]): Xy => [x, y])]
  p.push(p[0]!)
  const l0 = ambil(0, 0), LEMBUT = new Set(["rumput", "tanah", "serasah", "kota"]), dinding = OSM_CAMPUS.buildings.map((b) => ({ p: b.p, x0: Math.min(...b.p.map((q) => q[0])) - 1.4, x1: Math.max(...b.p.map((q) => q[0])) + 1.4, y0: Math.min(...b.p.map((q) => q[1])) - 1.4, y1: Math.max(...b.p.map((q) => q[1])) + 1.4 }))
  const bebas = (x: number, y: number) => LEMBUT.has(l0.tanah.lapisDi(x, y)) && !(x > -26 && x < 33 && y < -160) && !(x > -176 && x < 159 && y < -204) && !(y > 330 && x > -60 && x < 30) && !dinding.some((d) => x > d.x0 && x < d.x1 && y > d.y0 && y < d.y1 && inside(x, y, d.p))
  const batu: Cat = { b: B.batukali, w: 0x7d766b, k: 0.6 }, besi: Cat = { b: B.polos, w: 0x24292a, k: 0.4, r: 0.8, m: 0.2 }, tua: Cat = { b: B.plester, w: 0x7d7567, k: 1 }, krem: Cat = { b: B.plester, w: 0xb9b09c, k: 0.9 }, kepala: Cat = { b: B.beton, w: 0x67635a, k: 0.8 }
  for (const q of saring(p, bebas)) for (const r of ruas(q, 4.6)) {
    const A = r[0]!, C = r[r.length - 1]!, l = ambil(A[0], A[1])
    if (panjang(r) < 0.8) continue
    if (A[1] < -200 || (A[1] < -180 && A[0] > 0)) {
      tembok(l, A, C, 0.55, 0.32, batu, betonAbu)
      const z = Math.max(l.z(A[0], A[1]), l.z(C[0], C[1])) + 0.62
      l.di(0, 0, 0, 0); l.t.jeruji([A[0], A[1], z], [C[0], C[1], z], 1.25, besi, 0.16, 0.02); l.t.kulit.balok([A[0], A[1], z - 0.1], [A[0], A[1], z + 1.36], 0.08, 0.08, besi)
    } else tembok(l, A, C, A[0] < -200 ? 2.2 : 2, 0.2, A[0] < -200 ? tua : krem, kepala, true)
  }
}
