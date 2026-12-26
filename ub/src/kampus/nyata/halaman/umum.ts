/** Unsur halaman yang dipakai di banyak tempat: ubin pemandu, rambu, zebra, bangku, pagar, tembok, tiang kabel. */
import type { Xy } from "../../types.ts"
import { B, type Cat, type V3 } from "../gedung/tukang.ts"
import { tulis } from "../huruf.ts"
import type { Jaring } from "../jaring.ts"
import { panjang, sepanjang, type Jalur } from "./garis.ts"
import { catPutih, type Lahan } from "./lahan.ts"

/** Memberi lahan petak 120 m tempat titik itu berada. */
export type Petak = (x: number, y: number) => Lahan
const TAU = Math.PI * 2
export const baja: Cat = { b: B.polos, w: 0xc3c7ca, k: 0.1, r: 0.5, m: 0.8 }, hitam: Cat = { b: B.polos, w: 0x1f2124, k: 0.2, r: 0.8 }

/** Ubin pemandu kuning: empat garis menonjol di sepanjang jalur. */
export function pandu(l: Lahan, p: ReadonlyArray<Xy>, w = 0xb8823c) {
  const c: Cat = { b: B.keramik, w, k: 0.45, r: 1 }, g: Cat = { b: B.polos, w: 0x8a5f2a, k: 0.3 }
  l.garis(p, 0.4, c, null, { dz: 0.008 })
  for (const e of [-0.14, -0.047, 0.047, 0.14]) l.garis(p.map(([x, y], i): Xy => { const q = p[Math.min(p.length - 1, i + 1)]!, r = p[Math.max(0, i - 1)]!, L = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1; return [x - ((q[1] - r[1]) / L) * e, y + ((q[0] - r[0]) / L) * e] }), 0.028, g, null, { dz: 0.01 })
}

/** Rambu bulat atau kotak di tiang pipa. */
export function rambu(l: Lahan, x: number, y: number, arah: number, jenis: "larang" | "kiri" | "parkir" | "stop" | "larangparkir" | "20", z?: number) {
  const t = z === undefined ? l.di(x, y, arah) : l.di(x, y, arah, z), j = t.kulit, putih: Cat = { b: B.polos, w: 0xecebe6, k: 0.2, r: 0.6 }, merah: Cat = { ...putih, w: 0xc02a26 }, biru: Cat = { ...putih, w: 0x1c4fa0 }, Z = 2.15
  j.silinder(0, 0.04, -0.2, Z + 0.3, 0.03, 0.03, 8, baja, false)
  if (jenis === "parkir") { j.kotak(-0.28, -0.012, Z - 0.28, 0.28, 0, Z + 0.28, biru, ""); tulis(j, "P", 0, Z - 0.17, 0.34, putih, { rata: "tengah", tebal: 0.004, y: -0.012 }); return }
  const dasar = jenis === "larang" || jenis === "stop" ? merah : jenis === "kiri" ? biru : putih
  j.dalam(0, -0.004, Z, 0.3, jenis === "stop" ? 8 : 24, dasar, 0); t.dalam(0, 0, Math.PI, 0, () => j.dalam(0, -0.002, Z, 0.3, 24, { ...putih, w: 0x8d8f90 }, 0))
  if (jenis === "larang") j.kotak(-0.21, -0.01, Z - 0.05, 0.21, -0.004, Z + 0.05, putih, "n")
  else if (jenis === "kiri") { j.balok([0.13, -0.009, Z + 0.13], [-0.1, -0.009, Z - 0.1], 0.01, 0.07, putih); j.bidang([[-0.18, -0.011, Z - 0.18], [0.03, -0.011, Z - 0.13], [-0.13, -0.011, Z + 0.03]], putih) }
  else if (jenis === "stop") tulis(j, "STOP", 0, Z - 0.06, 0.13, putih, { rata: "tengah", tebal: 0.004, y: -0.006 })
  else { j.dalam(0, -0.008, Z, 0.3, 24, merah, 0.24); if (jenis === "20") tulis(j, "20", 0, Z - 0.1, 0.2, hitam, { rata: "tengah", tebal: 0.004, y: -0.006 }); else { tulis(j, "P", 0, Z - 0.13, 0.26, hitam, { rata: "tengah", tebal: 0.004, y: -0.006 }); j.balok([-0.18, -0.012, Z + 0.18], [0.18, -0.012, Z - 0.18], 0.006, 0.05, merah) } }
}

/** Papan penunjuk arah bertingkat di tiang baja. */
export function papanArah(l: Lahan, x: number, y: number, arah: number, teks: ReadonlyArray<string>, w = 0x1d4f8f) {
  const t = l.di(x, y, arah), biru: Cat = { b: B.polos, w, k: 0.2, r: 0.6 }, putih: Cat = { b: B.polos, w: 0xf2f1ec, r: 0.7 }
  t.kulit.silinder(0, 0.06, -0.2, 2.95, 0.045, 0.045, 10, baja); teks.forEach((s, i) => { const z = 2.6 - i * 0.34, k = i % 2 ? -1 : 1; t.kulit.kotak(k > 0 ? -0.18 : -1.15, -0.02, z, k > 0 ? 1.15 : 0.18, 0.02, z + 0.27, biru, ""); for (const f of [0, Math.PI]) t.dalam(0, 0, f, 0, () => tulis(t.rinci, s, (f ? -1 : 1) * k * 0.48, z + 0.075, 0.12, putih, { rata: "tengah", tebal: 0.004, y: -0.021 })) })
}

/** Zebra cross: garis-garis sejajar arah lalu lintas `arah`, berderet selebar `lebar` jalan. */
export function zebra(l: Lahan, x: number, y: number, arah: number, lebar: number, panjang = 3) {
  const c = Math.cos(arah), d = Math.sin(arah), n = Math.floor(lebar / 0.9)
  for (let i = 0; i < n; i++) {
    const v = (i - (n - 1) / 2) * 0.9, P = (s: number, u: number): Xy => [x + c * s - d * u, y + d * s + c * u], h = panjang / 2
    l.hampar([P(-h, v - 0.23), P(h, v - 0.23), P(h, v + 0.23), P(-h, v + 0.23)], catPutih, { lapis: "aspal", arah })
  }
}

/** Bangku taman: dudukan dan sandaran bilah kayu di kaki besi cor; bingkainya sudah dipasang, muka duduk menghadap −y. */
export function bangku(l: Lahan, p = 1.5) {
  const t = l.t, kayu: Cat = { b: B.kayu, w: 0x7a5636, k: 0.4 }, besi: Cat = { b: B.polos, w: 0x23282a, k: 0.3, r: 0.8, m: 0.2 }
  for (let i = 0; i < 4; i++) t.kulit.kotak(-p / 2, -0.24 + i * 0.125, 0.41, p / 2, -0.14 + i * 0.125, 0.45, kayu, "")
  for (let i = 0; i < 3; i++) { const z = 0.55 + i * 0.13, y = 0.27 + i * 0.03; t.kulit.kotak(-p / 2, y, z, p / 2, y + 0.03, z + 0.1, kayu, "") }
  for (const x of [-p / 2 + 0.16, p / 2 - 0.16]) { t.kulit.balok([x, -0.24, 0], [x, -0.2, 0.41], 0.045, 0.05, besi); t.kulit.balok([x, 0.3, 0], [x, 0.22, 0.45], 0.045, 0.05, besi); t.kulit.balok([x, 0.24, 0.4], [x, 0.37, 0.96], 0.045, 0.03, besi); t.kulit.balok([x, -0.25, 0.4], [x, 0.26, 0.4], 0.045, 0.03, besi) }
}

/** Pagar kawat pada tiang pipa: anyamannya hanya dari dekat. `pintu`: ada celah selebar satu ruas untuk lewat. */
export function pagarKawat(l: Lahan, p: Xy, q: Xy, h: number, pintu = false) {
  const D = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(D / 3)), arah = Math.atan2(q[1] - p[1], q[0] - p[0]), c: Cat = { b: B.polos, w: 0x8b9294, k: 0.4, r: 0.8, m: 0.4 }
  for (let i = 0; i < n; i++) {
    const x0 = p[0] + ((q[0] - p[0]) * i) / n, y0 = p[1] + ((q[1] - p[1]) * i) / n, x1 = p[0] + ((q[0] - p[0]) * (i + 1)) / n, y1 = p[1] + ((q[1] - p[1]) * (i + 1)) / n, z0 = l.z(x0, y0), z1 = l.z(x1, y1), T = l.di(x0, y0, arah, 0), d = D / n
    T.kulit.silinder(0, 0, z0 - 0.1, z0 + h, 0.035, 0.035, 7, c, false)
    if (pintu && i === Math.floor(n / 3)) { T.kulit.balok([0, 0, z0 + 2.3], [d, 0, z1 + 2.3], 0.035, 0.035, c, false); continue }
    T.kulit.balok([0, 0, z0 + h - 0.02], [d, 0, z1 + h - 0.02], 0.035, 0.035, c, false)
    for (let u = -h; u < d; u += 0.42) { const a0 = Math.max(0, u), a1 = Math.min(d, u + h); if (a1 <= a0) continue; T.rinci.balok([a0, 0, z0 + (a0 - u)], [a1, 0, z0 + (a1 - u)], 0.008, 0.008, c, false); T.rinci.balok([a0, 0.004, z0 + h - (a0 - u)], [a1, 0.004, z0 + h - (a1 - u)], 0.008, 0.008, c, false) }
  }
}

/** Potong jalur menjadi ruas-ruas paling panjang `maks` meter. */
export function ruas(p: Jalur, maks: number): Array<Array<Xy>> {
  const out: Array<Array<Xy>> = [], L = panjang(p), n = Math.max(1, Math.ceil(L / maks)), titik: Array<{ s: number; q: Xy }> = []
  let s = 0
  p.forEach((q, i) => { if (i) s += Math.hypot(q[0] - p[i - 1]![0], q[1] - p[i - 1]![1]); titik.push({ s, q }) })
  const di = (t: number): Xy => { let i = 1; while (i < titik.length - 1 && titik[i]!.s < t) i++; const a = titik[i - 1]!, b = titik[i]!, f = b.s > a.s ? (t - a.s) / (b.s - a.s) : 0; return [a.q[0] + (b.q[0] - a.q[0]) * f, a.q[1] + (b.q[1] - a.q[1]) * f] }
  for (let k = 0; k < n; k++) { const a = (L * k) / n, b = (L * (k + 1)) / n; out.push([di(a), ...titik.filter((t) => t.s > a + 0.01 && t.s < b - 0.01).map((t) => t.q), di(b)]) }
  return out
}

/** Lambang kampus: cakram biru bercincin emas dengan sosok bermahkota di dalam lingkar cahayanya; menghadap −y. */
export function lambang(j: Jaring, x: number, z: number, r: number, y = 0) {
  const biru: Cat = { b: B.polos, w: 0x1f3f95, r: 0.4 }, emas: Cat = { b: B.polos, w: 0xcf9f33, r: 0.35, m: 0.6 }, P = (u: number, v: number): V3 => [x + u * r, y - 0.02, z + v * r]
  j.dalam(x, y, z, r, 32, biru, 0); j.dalam(x, y - 0.01, z, r * 0.92, 32, emas, r * 0.8); j.dalam(x, y - 0.012, z + r * 0.18, r * 0.46, 24, emas, r * 0.4)
  j.bidang([P(-0.3, -0.62), P(0.3, -0.62), P(0.13, 0.02), P(-0.13, 0.02)], emas); j.bidang([P(-0.13, 0.02), P(0.13, 0.02), P(0.22, 0.24), P(-0.22, 0.24)], emas); j.dalam(x, y - 0.021, z + r * 0.36, r * 0.1, 14, emas, 0); j.bidang([P(-0.08, 0.44), P(0.08, 0.44), P(0, 0.66)], emas)
  for (const s of [-1, 1]) j.bidang(s > 0 ? [P(0.2, 0.24), P(0.14, 0.16), P(0.4, -0.12), P(0.44, -0.04)] : [P(-0.14, 0.16), P(-0.2, 0.24), P(-0.44, -0.04), P(-0.4, -0.12)], emas)
}

export function bola(j: Jaring, x: number, y: number, z: number, r: number, cat: Cat) {
  // the pole rows keep a hair of radius: rows of zero length have no normal and shine white
  j.kisi(Array.from({ length: 11 }, (_, i) => { const g = -1.54 + (i / 10) * 3.08; return Array.from({ length: 19 }, (_, k): V3 => [x + Math.cos(g) * Math.cos((k / 18) * TAU) * r, y + Math.cos(g) * Math.sin((k / 18) * TAU) * r, z + Math.sin(g) * r]) }), cat)
}

/** Tembok dari a ke b mengikuti muka tanah, dengan kepala tembok. */
export function tembok(l: Lahan, a: Xy, b: Xy, H: number, e: number, cat: Cat, kepala: Cat, tiang = false) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), za = l.z(a[0], a[1]), zb = l.z(b[0], b[1]), z0 = Math.min(za, zb) - 0.6, z1 = Math.max(za, zb) + H
  l.di(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), 0)
  l.t.kulit.kotak(0, -e / 2, z0, L, e / 2, z1, cat, "ka"); l.t.kulit.kotak(-0.02, -e / 2 - 0.04, z1, L + 0.02, e / 2 + 0.04, z1 + 0.07, kepala, "")
  if (tiang) { l.t.kulit.kotak(-0.2, -e / 2 - 0.09, z0, 0.2, e / 2 + 0.09, z1 + 0.12, cat); l.t.kulit.kotak(-0.25, -e / 2 - 0.14, z1 + 0.12, 0.25, e / 2 + 0.14, z1 + 0.2, kepala, "") }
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
