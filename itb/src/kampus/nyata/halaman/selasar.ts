/**
 * Selasar beratap di seluruh kampus: selasar toska di antara Labtek XI, Oktagon dan TVST (foto Labtek XI, 2025), selasar
 * seng bertiang beton di muka GKU Timur (foto Labtek VIII), penghubung berkolom batu kali dengan sulur kering di antara
 * gedung-gedung kembar (foto Labtek VI dan VII), dan atap kaca di antara Labtek VII dan VIII (citra udara).
 */
import { seeded, toSegment } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { lereng } from "../gedung/gunungan.ts"
import { tiraiJerami } from "../gedung/jerami.ts"
import { B, type Cat, type V3 } from "../gedung/tukang.ts"
import { type Petak } from "./jalan.ts"
import { catPutih, type Lahan } from "./lahan.ts"

interface Gaya {
  readonly lebar: number
  /** Tinggi tepi atap; naiknya sampai puncak. */
  readonly t: number
  readonly naik: number
  readonly jarak: number
  readonly bentuk: "pelana" | "lengkung" | "datar"
  readonly atap: Cat
  readonly bawah: Cat
  readonly tiang: Cat
  readonly r: number
  /** Satu baris tiang di tengah dengan lengan cabang. */
  readonly cabang?: boolean
  /** Satu baris tiang di sisi kiri (1) atau kanan (−1). */
  readonly sisi?: 1 | -1
  readonly balok: Cat
}
const cat = (w: number, k = 0.4, b: number = B.polos, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const TOSKA: Gaya = { lebar: 4.6, t: 3.35, naik: 0.55, jarak: 6.2, bentuk: "pelana", atap: cat(0x8199a4, 0.5, B.spandek, 0.85, 0.2), bawah: cat(0x4c5a60, 0.4, B.spandek, 0.9), tiang: cat(0x86bccb, 0.35, B.polos, 0.75), r: 0.2, cabang: true, balok: cat(0x86bccb, 0.35, B.polos, 0.75) }
const SENG: Gaya = { lebar: 3.4, t: 2.85, naik: 0.5, jarak: 4.2, bentuk: "pelana", atap: cat(0x8c9496, 0.6, B.spandek, 0.85, 0.2), bawah: cat(0x777d7d, 0.45, B.spandek, 0.9), tiang: cat(0x8b979b, 0.4, B.polos, 0.8, 0.1), r: 0.065, balok: cat(0x7a868a, 0.4, B.polos, 0.8, 0.1) }
const BETON: Gaya = { lebar: 4.1, t: 3.3, naik: 0.3, jarak: 4.1, bentuk: "lengkung", atap: cat(0xa7acad, 0.55, B.spandek, 0.8, 0.3), bawah: cat(0x8f9494, 0.4, B.spandek, 0.85, 0.1), tiang: cat(0xc9c4b7, 0.6, B.beton), r: 0.27, sisi: 1, balok: cat(0x9aa0a1, 0.4, B.polos, 0.8, 0.2) }
const PUTIH: Gaya = { lebar: 2.6, t: 2.75, naik: 0, jarak: 3.6, bentuk: "datar", atap: cat(0xd9d8d2, 0.6, B.dak), bawah: cat(0xdddbd4, 0.4, B.plester), tiang: cat(0xdedcd5, 0.4, B.plester), r: 0.09, balok: cat(0xe4e2dc, 0.4, B.plester) }

/** Satu ruas lurus dari a ke b. Atapnya melewati ujung sejauh `u0` dan `u1` supaya bertemu di tikungan. */
function ruas(l: Lahan, a: Xy, b: Xy, g: Gaya, u0: number, u1: number) {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1])
  if (L < 0.8) return
  const za = l.z(a[0], a[1]), zb = l.z(b[0], b[1]), t = l.di(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), 0), Z = (s: number) => za + ((zb - za) * s) / L
  const w = g.lebar / 2, j = t.kulit, naik = (v: number) => g.bentuk === "pelana" ? g.naik * (1 - Math.abs(v) / w) : g.bentuk === "lengkung" ? g.naik * (1 - (v / w) ** 2) : 0
  const s0 = -u0, s1 = L + u1, v = g.bentuk === "lengkung" ? [-1, -0.66, -0.33, 0, 0.33, 0.66, 1] : g.bentuk === "pelana" ? [-1, 0, 1] : [-1, 1], tebal = g.bentuk === "datar" ? 0.16 : 0.035
  for (let i = 0; i + 1 < v.length; i++) {
    const p = v[i]! * w, q = v[i + 1]! * w, muka = (d: number): Array<V3> => [[s0, p, Z(s0) + g.t + naik(p) + d], [s1, p, Z(s1) + g.t + naik(p) + d], [s1, q, Z(s1) + g.t + naik(q) + d], [s0, q, Z(s0) + g.t + naik(q) + d]]
    lereng(t, muka(tebal), g.atap); lereng(t, muka(0), g.bawah, true)
  }
  // eave gutters, end trims, the long beams, the posts with their cross-beams
  for (const e of [-1, 1]) j.balok([s0, e * w, Z(s0) + g.t - 0.03], [s1, e * w, Z(s1) + g.t - 0.03], 0.09, g.bentuk === "datar" ? 0.24 : 0.13, g.balok)
  if (g.bentuk !== "datar") for (const s of [s0, s1]) for (let i = 0; i + 1 < v.length; i++) t.rinci.balok([s, v[i]! * w, Z(s) + g.t + naik(v[i]! * w) - 0.02], [s, v[i + 1]! * w, Z(s) + g.t + naik(v[i + 1]! * w) - 0.02], 0.05, 0.1, g.balok)
  const n = Math.max(1, Math.round(L / g.jarak)), baris = g.cabang ? [0] : g.sisi ? [g.sisi * (w - 1.25)] : [-(w - 0.3), w - 0.3]
  if (g.cabang) j.pipa([[s0, 0, Z(s0) + g.t - 0.12], [s1, 0, Z(s1) + g.t - 0.12]], 0.11, 10, g.tiang)
  for (let i = 0; i <= n; i++) {
    const s = Math.min(L - 0.3, Math.max(0.3, (i * L) / n)), z = Z(s)
    for (const y of baris) {
      const [px, py] = j.peta(s, y)
      if (l.tanah.lapisDi(px, py) === "aspal") continue
      const atas = z + g.t - (g.cabang ? 0.2 : g.sisi ? -naik(y) : 0.1)
      if (g.r > 0.15) j.silinder(s, y, z - 0.5, atas, g.r, g.r, 18, g.tiang, false)
      else j.kotak(s - g.r, y - g.r, z - 0.5, s + g.r, y + g.r, atas, g.tiang, "ka")
      if (g.cabang) {
        for (const h of [2.0, 2.16]) t.kulit.silinder(s, y, z + h, z + h + 0.075, g.r + 0.07, g.r + 0.07, 18, g.tiang)
        for (const e of [-1, 1]) { j.balok([s, y, z + 2.55], [s, e * (w - 0.45), z + g.t - 0.02], 0.09, 0.09, g.tiang, false); t.rinci.balok([s, y, z + 2.45], [s + e * 1.1, y, z + g.t - 0.18], 0.07, 0.07, g.tiang, false) }
      } else if (g.r > 0.15) t.kulit.silinder(s, y, z - 0.1, z + 0.14, g.r + 0.05, g.r + 0.05, 18, g.tiang)
    }
    if (g.bentuk !== "datar") t.rinci.balok([s, -w + 0.05, z + g.t - 0.07], [s, w - 0.05, z + g.t - 0.07], 0.07, 0.1, g.balok, false)
  }
  // purlins under the sheets, and a lamp in every other bay
  if (g.bentuk !== "datar") for (const y of [-w * 0.5, w * 0.5]) t.rinci.balok([s0, y, Z(s0) + g.t + naik(y) - 0.05], [s1, y, Z(s1) + g.t + naik(y) - 0.05], 0.05, 0.07, g.balok, false)
  for (let s = 3; s < L - 1; s += 8.4) {
    const y = g.cabang ? w * 0.45 : 0, z = Z(s) + g.t + naik(y) - 0.13, [px, py] = j.peta(s, y)
    t.rinci.kotak(s - 0.6, y - 0.05, z, s + 0.6, y + 0.05, z + 0.05, { b: B.polos, w: 0xf6f7f2, r: 0.4, e: 1 }, ""); l.terang(px, py, g.t - 0.2, 6.5, 0.8, 0xeaf0ff)
  }
}
function selasar(ambil: Petak, p: ReadonlyArray<Xy>, g: Gaya) {
  for (let i = 0; i + 1 < p.length; i++) { const a = p[i]!, b = p[i + 1]!; ruas(ambil((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), a, b, g, i ? g.lebar / 2 : 0.35, i + 2 < p.length ? g.lebar / 2 : 0.35) }
}

/** Jerami sulur mati, cokelat keemasan sampai kelabu, dan tunas hijau muda di sela-selanya. */
const JERAMI = [0x83683f, 0x8f7548, 0x6e5836, 0x7d6643, 0x5f4d33], JERAMI_ABU = [0x746d5c, 0x817966, 0x625c4e, 0x6e6756, 0x544f43], TUNAS = [0x7d8a2e, 0x64742a, 0x8f9436, 0x4f6228]
/** Dek berbentuk S di antara dua gedung kembar: petak tengah, lengan ke gedung selatan dan ke gedung utara. */
interface Dek {
  readonly x0: number; readonly y0: number; readonly x1: number; readonly y1: number
  /** Lengan selatan dan utara: x awal, x akhir, y ujungnya (tepi pelat lantai dua gedung itu) dan tinggi lantainya. */
  readonly s: readonly [number, number, number, number]
  readonly n: readonly [number, number, number, number]
  readonly lantai: number
  /** Tinggi petak tengahnya yang datar. */
  readonly z: number
  /** Panjang tirai sulur keringnya; yang sudah lama mati kelabu, yang masih hidup banyak bertunas. */
  readonly turun: number
  readonly abu?: true
  readonly tunas: number
  /** Sisi yang menghadap sumbu kampus: hanya di sana kolomnya beralas umpak beton. */
  readonly umpak?: "x0" | "x1"
  /** Di bawahnya lantai beton halus, terusan lajur di tepi sumbu (foto Labtek VII). */
  readonly beton?: true
}
/** Dek beton di atas kolom batu kali: pagar bertiang beton dengan tiga pipa cokelat, sulur kering menggantung di tepinya. */
function dekPenghubung(l: Lahan, d: Dek, a: () => number) {
  const t = l.di(0, 0, 0, 0), j = t.kulit, zm = d.z, beton = cat(0xd3cbb8, 0.95, B.plester), bawah = cat(0x7f7a6b, 0.85, B.plester), pipa = cat(0x6b463c, 0.5, B.polos, 0.9), lantai = cat(d.lantai, 0.75, B.dak)
  const Z = (y: number) => y < d.y0 ? zm + ((d.s[3] - zm) * (d.y0 - y)) / (d.y0 - d.s[2]) : y > d.y1 ? zm + ((d.n[3] - zm) * (y - d.y1)) / (d.n[2] - d.y1) : zm
  const petak = [[d.x0, d.y0, d.x1, d.y1], [d.s[0], d.s[2], d.s[1], d.y0], [d.n[0], d.y1, d.n[1], d.n[2]]] as const
  for (const [x0, y0, x1, y1] of petak) {
    const P = (dz: number): Array<V3> => [[x0, y0, Z(y0) + dz], [x1, y0, Z(y0) + dz], [x1, y1, Z(y1) + dz], [x0, y1, Z(y1) + dz]]
    lereng(t, P(0), lantai); lereng(t, P(-0.32), bawah, true)
    // joints in the paving, crossing beams under the slab, stone columns on dark square footings
    for (let x = x0 + 3.3; x < x1 - 0.6; x += 3.3) t.rinci.balok([x, y0, Z(y0) + 0.004], [x, y1, Z(y1) + 0.004], 0.05, 0.006, cat(0x6f6b62, 0.8, B.dak), false)
    for (let y = y0 + 3.3; y < y1 - 0.6; y += 3.3) t.rinci.balok([x0, y, Z(y) + 0.004], [x1, y, Z(y) + 0.004], 0.05, 0.006, cat(0x6f6b62, 0.8, B.dak), false)
    const nx = Math.max(1, Math.round((x1 - x0 - 0.7) / 3)), ny = Math.max(1, Math.round((y1 - y0 - 0.7) / 3)), px = (i: number) => x0 + 0.35 + ((x1 - x0 - 0.7) * i) / nx, py = (k: number) => y0 + 0.35 + ((y1 - y0 - 0.7) * k) / ny
    for (let i = 0; i <= nx; i++) j.balok([px(i), y0 + 0.05, Z(y0) - 0.52], [px(i), y1 - 0.05, Z(y1) - 0.52], 0.3, 0.42, bawah, false)
    for (let k = 0; k <= ny; k++) j.balok([x0 + 0.2, py(k), Z(py(k)) - 0.5], [x1 - 0.2, py(k), Z(py(k)) - 0.5], 0.3, 0.38, bawah, false)
  }
  // the outline: edge beam, posts and rails, hanging growth; open where it meets the two buildings
  const [sx0, sx1, ys] = d.s, [nx0, nx1, yn] = d.n, tepi: ReadonlyArray<readonly [Xy, Xy]> = [[[sx1, ys], [sx1, d.y0]], [[sx1, d.y0], [d.x1, d.y0]], [[d.x1, d.y0], [d.x1, d.y1]], [[d.x1, d.y1], [nx1, d.y1]], [[nx1, d.y1], [nx1, yn]], [[nx0, yn], [nx0, d.y1]], [[nx0, d.y1], [d.x0, d.y1]], [[d.x0, d.y1], [d.x0, d.y0]], [[d.x0, d.y0], [sx0, d.y0]], [[sx0, d.y0], [sx0, ys]]]
  // stone columns along the outline only, close behind the edge; the floor between them is open (photo of Labtek VII)
  const tiang: Array<Xy> = []
  const kolom = (x: number, y: number) => {
    if (tiang.some(([u, v]) => Math.hypot(u - x, v - y) < 1.2)) return
    tiang.push([x, y])
    const g = l.tanah.medan.tinggi(x, y), umpak = d.umpak && Math.abs(x - d[d.umpak]) < 0.6 && y > d.y0 - 0.1 && y < d.y1 + 0.1, w = [0x716b61, 0x7b7468, 0x69645b][Math.floor(a() * 3)]!
    if (umpak) j.kotak(x - 0.36, y - 0.36, g - 0.3, x + 0.36, y + 0.36, g + 0.42, cat(0x6b6964, 0.45, B.beton), "")
    const dasar = g + (umpak ? 0.4 : -0.2)
    if (d.abu) t.kolomBatu(x, y, dasar, Z(y) - 0.7, 0.36, 0.31, [0x615e5a, 0x6a6762, 0x585552][Math.floor(a() * 3)]!, 2, B.batualam); else t.kolomBatu(x, y, dasar, Z(y) - 0.7, 0.38, 0.32, w, 2)
    for (let i = 0; i < 1 + a() * 2; i++) if (a() < 0.6) t.lilitan(a, x, y, g + 0.05, Z(y) - 0.6, 0.35, 0.012 + a() * 0.016, cat(0x857b6b, 0.4, B.kulitkasar), 0.1 + a() * 0.25)
  }
  if (d.beton) {
    const lantaiBawah = cat(0x858789, 0.6, B.beton), siar = cat(0x5f5c55, 0.7, B.beton)
    for (const [x0, y0, x1, y1] of petak) l.persegi(x0 - 0.5, y0 - (y0 === d.s[2] ? 0 : 0.5), x1 + 0.5, y1 + (y1 === d.n[2] ? 0 : 0.5), lantaiBawah, { lapis: "andesit", dz: 0.012 })
    for (let y = d.y0 - 0.5; y <= d.y1 + 0.6; y += (d.y1 - d.y0 + 1) / 3) l.garis([[d.x0 - 0.5, y], [d.x1 + 0.5, y]], 0.03, siar, null, { lapis: "andesit", dz: 0.016 })
  }
  for (const [i0, [p, q]] of tepi.entries()) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1])
    if (L < 0.35) continue
    const ux = (q[0] - p[0]) / L, uy = (q[1] - p[1]) / L, P = (s: number, v: number, dz: number): V3 => { const y = p[1] + uy * s; return [p[0] + ux * s - uy * v, y + ux * v, Z(y) + dz] }
    j.balok(P(-0.02, 0.1, -0.17), P(L + 0.02, 0.1, -0.17), 0.24, 0.36, beton, true)
    // posts with dark rounded caps, three brown pipes; the slab's edge weathers: rust and flaking along its top, black runs below the spouts
    const n = Math.max(1, Math.round(L / 2.95)), noda = cat(0x25221d, 0.6, B.polos, 1.1), karat = cat(0xa08a72, 0.95, B.plester), lumut = cat(0x57593a, 0.8, B.batukali)
    for (let i = 0; i <= n; i++) {
      const s = Math.min(L - 0.3, Math.max(0.3, (i * L) / n)); j.balok(P(s, 0.3, -0.05), P(s, 0.3, 1.15), 0.135, 0.15, beton, true); t.rinci.balok(P(s, 0.3, 1.15), P(s, 0.3, 1.175), 0.11, 0.12, karat, true)
      if (i === n) continue
      const c = s + L / n / 2; t.rinci.balok(P(c - 0.075, -0.024, -0.075), P(c + 0.075, -0.024, -0.075), 0.01, 0.15, noda, true); t.rinci.balok(P(c - 0.12, -0.05, -0.2), P(c + 0.12, -0.05, -0.2), 0.08, 0.11, lumut, true); t.rinci.balok(P(c - 0.07, -0.024, -0.3), P(c + 0.05, -0.024, -0.3), 0.006, 0.1, cat(0x8c8470, 0.95, B.plester), true)
      for (let k = 0; k < 5; k++) { const q = c + (a() - 0.5) * (L / n) * 0.92, w = 0.03 + a() * a() * 0.24, h = 0.012 + a() * 0.03; t.rinci.balok(P(q - w, -0.021, -h / 2 + 0.008), P(q + w, -0.021, -h / 2 + 0.008), 0.004, h, a() < 0.4 ? cat(0x857059, 0.95, B.plester) : karat, true) }
    }
    for (const h of [0.36, 0.7, 1.04]) j.pipa([P(0.3, 0.3, h), P(L - 0.3, 0.3, h)], 0.026, 7, pipa, false)
    if (L < 1.6) continue
    // the curtain of dead stems: one mound to a column, running on a little round the outer corners of the deck
    const m = Math.max(1, Math.round((L - 0.7) / 3)), keluar = (k: number) => { const [u, v] = tepi[(k + tepi.length) % tepi.length]!, [w, x] = tepi[(k + 1 + tepi.length) % tepi.length]!; return Math.hypot(v[0] - w[0], v[1] - w[1]) > 0.01 ? 0 : (v[0] - u[0]) * (x[1] - w[1]) - (v[1] - u[1]) * (x[0] - w[0]) > 0 ? 0.62 : -0.25 }
    for (let i = 0; i <= m; i++) { const c = P(0.35 + (i / m) * (L - 0.7), 0.35, 0); kolom(c[0], c[1]) }
    tiraiJerami(t, a, { di: (s, v, dz) => P(s, -v, dz), dari: -keluar(i0 - 1), sampai: L + keluar(i0), puncak: Array.from({ length: m + 1 }, (_, i) => 0.35 + (i / m) * (L - 0.7)), turun: d.turun, kering: d.abu ? JERAMI_ABU : JERAMI, inti: d.abu ? 0x3a352c : 0x46392a, hijau: TUNAS, tunas: d.tunas })
  }
}

/**
 * Atap halaman bawah di antara dua gedung timur (foto Labtek VIII): lembar putih dan biru berselang-seling yang naik dari
 * tembok rendah di tepinya ke lentera di tengah, yang bersisi kaca biru dan beratap lembaran bergelombang biru muda.
 */
function atapKaca(l: Lahan, x0: number, y0: number, x1: number, y1: number, z: number, lentera: readonly [number, number], a: () => number) {
  const t = l.di(0, 0, 0, 0), j = t.kulit, putih = cat(0xe3e5e2, 0.5, B.plester), m = 16, h = (y1 - y0) / m, [p, q] = lentera, z1 = z + 1, z2 = z1 + 0.6, kaca = (c: number): Cat => cat(c, 0.4, B.polos, 0.4, 0.05), xm = (p + q) / 2
  t.tiapSisi([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], (L) => { t.kulit.kotak(0, 0.1, z - 2.2, L, 0.35, z - 0.2, putih, "nk"); t.kulit.kotak(-0.05, -0.05, z - 0.28, L + 0.05, 0.3, z + 0.08, putih, "") })
  for (let k = 0; k < m; k++) {
    const y = y0 + k * h, w = k % 2 ? 0x6f86b4 : 0xe6e9ec, r = (u: number, v: number, zu: number, zv: number) => lereng(t, [[u, y + 0.02, zu], [v, y + 0.02, zv], [v, y + h - 0.02, zv], [u, y + h - 0.02, zu]], kaca(a() < 0.1 ? 0xc3cbd6 : w))
    r(x0 + 0.1, p, z + 0.05, z1); r(q, x1 - 0.1, z1, z + 0.05)
    // the upright panes of the lantern: blue glass between white ones
    const c = kaca(k % 2 ? 0x24458c : a() < 0.5 ? 0xdfe5ea : 0x7fa6cf); j.bidang([[q, y + 0.03, z1], [q, y + h - 0.03, z1], [q, y + h - 0.03, z2], [q, y + 0.03, z2]], c); j.bidang([[p, y + h - 0.03, z1], [p, y + 0.03, z1], [p, y + 0.03, z2], [p, y + h - 0.03, z2]], c)
  }
  const biru = cat(0x74b4cd, 0.55, B.spandek, 0.7)
  lereng(t, [[p - 0.45, y0 - 0.1, z2 - 0.03], [xm, y0 - 0.1, z2 + 0.4], [xm, y1 + 0.1, z2 + 0.4], [p - 0.45, y1 + 0.1, z2 - 0.03]], biru); lereng(t, [[xm, y0 - 0.1, z2 + 0.4], [q + 0.45, y0 - 0.1, z2 - 0.03], [q + 0.45, y1 + 0.1, z2 - 0.03], [xm, y1 + 0.1, z2 + 0.4]], biru)
  // gable ends of the slopes and the lantern
  for (const [y, s] of [[y0 + 0.02, 1], [y1 - 0.02, -1]] as const) { const r: ReadonlyArray<V3> = [[x0 + 0.1, y, z], [x1 - 0.1, y, z], [q, y, z1], [q, y, z2], [xm, y, z2 + 0.36], [p, y, z2], [p, y, z1]]; j.bidang(s > 0 ? r : [...r].reverse(), putih) }
}

/** Zebra cross: garis-garis sejajar arah lalu lintas `arah`, berderet selebar `lebar` jalan. */
export function zebra(l: Lahan, x: number, y: number, arah: number, lebar: number, panjang = 3) {
  const c = Math.cos(arah), d = Math.sin(arah), n = Math.floor(lebar / 0.9)
  for (let i = 0; i < n; i++) {
    const v = (i - (n - 1) / 2) * 0.9, P = (s: number, u: number): Xy => [x + c * s - d * u, y + d * s + c * u], h = panjang / 2
    l.hampar([P(-h, v - 0.23), P(h, v - 0.23), P(h, v + 0.23), P(-h, v + 0.23)], catPutih, { lapis: "aspal", arah })
  }
}

const BIRU: Gaya = { ...SENG, atap: cat(0x9db4bf, 0.5, B.spandek, 0.8, 0.25), jarak: 4.6 }
const PELAT: Gaya = { ...SENG, naik: 0.3, atap: cat(0xc9cdca, 0.7, B.spandek, 0.85, 0.12), tiang: cat(0xd5d6d1, 0.4), balok: cat(0xe0e0da, 0.4) }
/** Rangka pipa hitam di bawah seng gelap (foto Amfiteater). */
const HITAM: Gaya = { ...SENG, naik: 0.3, atap: cat(0xc9cdca, 0.7, B.spandek, 0.85, 0.12), bawah: cat(0x5c5b57, 0.6, B.spandek, 0.95), tiang: cat(0x2d3032, 0.35, B.polos, 0.7, 0.3), balok: cat(0x34373a, 0.35, B.polos, 0.7, 0.3), r: 0.075, jarak: 5.2 }
const KARAT = cat(0x64372c, 0.65, B.spandek, 1)
const SERAMBI: Gaya = { ...PUTIH, lebar: 6.6, t: 3.1, jarak: 5.4, tiang: cat(0xd8dad6, 0.4), r: 0.07 }
type Jalan = readonly [ReadonlyArray<Xy>, Gaya]
const JALUR: ReadonlyArray<Jalan> = [
  // between Labtek X, XI, Oktagon and TVST: one long walk from Jalan IV, a broad bay in the middle, short arms to every door
  [[[-60.6, 138.6], [-60.6, 202]], { ...TOSKA, lebar: 4.1 }], [[[-61, 201.9], [-61, 219.7]], { ...TOSKA, lebar: 7.2, naik: 0.75 }], [[[-62.3, 219.7], [-62.3, 257]], { ...TOSKA, lebar: 4.4 }],
  [[[-78.6, 202], [-56.6, 202]], { ...TOSKA, lebar: 4.3, naik: 0.6 }], [[[-76, 223.2], [-64.6, 223.2]], { ...TOSKA, lebar: 4.3 }], [[[-76, 256], [-60.6, 256]], { ...TOSKA, lebar: 4.6 }], [[[-76, 169], [-62.6, 169]], { ...TOSKA, lebar: 4.5 }],
  // over Jalan IV to both northern Labteks: old blue sheets at the ends, dark glass above the road by Labtek XI
  [[[-62.6, 131.2], [-62.6, 138.6]], { ...TOSKA, lebar: 2.9, naik: 0.35 }], [[[-111.2, 129.9], [-111.2, 137]], { ...TOSKA, lebar: 4.2 }], [[[-111.2, 137], [-111.2, 148.5]], { ...TOSKA, lebar: 4.7, atap: cat(0x3b444a, 0.45, B.polos, 0.4, 0.1), bawah: cat(0x6d7a7e, 0.3, B.polos, 0.5) }],
  [[[-58.8, 163.6], [-53.2, 163.6], [-47.2, 169.4]], { ...TOSKA, lebar: 3.4, naik: 0.45 }], [[[-60.2, 253.9], [-54, 253.4], [-50.4, 250.4]], { ...TOSKA, lebar: 2.6, naik: 0.35 }],
  // GKU Timur's walk to the crossing
  [[[136.6, 74.8], [152.6, 74.8]], BETON],
  // north of Labtek VII: flat roofs, a cross-gabled porch, the walk past the laboratories
  ...([[60.8, 66, 0xc6cdcd], [75.6, 82.8, 0xc9cfce], [82.8, 88.4, 0x8b8982], [88.4, 94, 0xb9c3c4]] as const).map(([p, q, c]): Jalan => [[[p + 0.05, 135.2], [q - 0.05, 135.2]], { ...SERAMBI, atap: cat(c, 0.6, B.spandek, 0.85, 0.2) }]),
  [[[66.3, 141], [75.3, 141]], { ...BIRU, lebar: 5, t: 3.5, naik: 1.25, jarak: 9 }], [[[70.6, 133.4], [70.6, 146]], { ...BIRU, lebar: 5, t: 3.5, naik: 1.25, jarak: 6 }],
  [[[69.6, 146], [69.6, 187.5]], { ...BIRU, lebar: 5, t: 3.1, naik: 0.7 }], [[[62.4, 184.6], [67.2, 184.6]], { ...BIRU, lebar: 3.8, naik: 0.45 }], [[[67, 187.5], [67, 222]], { ...PELAT, lebar: 4.9 }], [[[66.8, 222], [66.8, 262]], { ...PELAT, lebar: 4.1 }],
  // round the amphitheatre: a long pale roof beside the octagonal hall, a cross roof to the studios
  [[[-148.6, 61.4], [-148.6, 113]], { ...HITAM, lebar: 4.3, t: 2.9 }], [[[-146.4, 64.4], [-124.6, 64.4]], { ...HITAM, lebar: 5.6, t: 3, naik: 0.5, atap: cat(0xaeb0ab, 0.7, B.spandek, 0.9, 0.1) }], [[[-127.4, 67.2], [-127.4, 77]], { ...BIRU, lebar: 4.6, atap: cat(0xa9c3cb, 0.5, B.spandek, 0.8, 0.15) }],
  // the rust-red roofs that carry the walk over the car park behind Labtek V, and the high canopy across the lane by Fisika
  [[[-82.4, 23.2], [-82.4, 33.4]], { ...SENG, lebar: 5.2, naik: 0.45, atap: KARAT }], [[[-83.05, 33.6], [-83.05, 54.4]], { ...SENG, lebar: 6.1, t: 3.3, naik: 0.55, atap: KARAT }],
  // from the road across the car parks to Labtek VIII: pale sheets, then slate-blue ones, a broad porch before the building
  [[[81.8, 11.4], [81.8, 22.4]], { ...SENG, lebar: 5.1, t: 4, naik: 0.6, atap: cat(0x9aa9b4, 0.55, B.spandek, 0.85, 0.2) }], [[[81.8, 23.4], [81.8, 38.8]], { ...SENG, lebar: 4.7, atap: cat(0xc3c4bd, 0.7, B.spandek, 0.88, 0.15) }],
  [[[81.6, 39.2], [81.6, 47.2]], { ...SENG, lebar: 4.7, t: 3.1, atap: cat(0x7d8b96, 0.55, B.spandek, 0.85, 0.2) }], [[[79.6, 47.4], [79.6, 55.2]], { ...SENG, lebar: 8, t: 3.3, naik: 0.8, atap: cat(0x8797a5, 0.55, B.spandek, 0.85, 0.2) }],
  [[[-81.4, -10.8], [-72, -10.8]], { ...SENG, lebar: 7.4, t: 4, naik: 0.7, atap: cat(0xa9a89f, 0.6, B.spandek, 0.9, 0.1) }],
  // the long roof along the eastern fence; links between the art and physics buildings
  [[[173.4, -211], [173.8, -119.5]], { ...SENG, lebar: 4 }], [[[176, -164.5], [190.5, -164.5]], { ...SENG, lebar: 7.4, naik: 0.9, t: 3 }],
  [[[-144.4, -48], [-144.4, -12.5]], { ...PUTIH, lebar: 1.9 }], [[[-143.2, -23.6], [-137.2, -23.6]], { ...PUTIH, lebar: 9, t: 2.8 }],
]
/** Lantai dua gedung-gedung kembar (m dari DATUM); dek di antaranya menyambungnya. */
const L5 = 7.4 + 4.6, L6 = 7.55 + 4.6, L7 = 7.85 + 4.6, L8 = 7.5 + 4.6
const DEK_S: ReadonlyArray<Dek> = [
  { x0: -26.7, y0: 87.3, x1: -16.4, y1: 97.1, s: [-20.6, -16.4, 80.2, L5], n: [-26.7, -22.6, 104.4, L6], lantai: 0x9c9284, z: 11.44, turun: 2.5, tunas: 1, umpak: "x1", beton: true },
  { x0: -93, y0: 86, x1: -82.5, y1: 96, s: [-86.7, -82.5, 78.8, L5], n: [-93, -88.9, 102.9, L6], lantai: 0x958c7f, z: 11.5, turun: 2.1, tunas: 0.8 },
  { x0: 10.2, y0: 87.7, x1: 19.8, y1: 97.3, s: [10.2, 13.8, 80.55, L8], n: [16.2, 19.8, 104.85, L7], lantai: 0x9d9384, z: 11.92, turun: 1.75, abu: true, tunas: 0.35, umpak: "x0", beton: true },
  { x0: 76.4, y0: 87.6, x1: 85.9, y1: 97.3, s: [76.4, 80.3, 80.6, L8], n: [81.9, 85.9, 104.9, L7], lantai: 0x8b877c, z: 11, turun: 1.8, abu: true, tunas: 0.5 }
]
/** Atap kaca di antara gedung kembar timur: x0, y0, x1, y1. */
const TENDA: ReadonlyArray<readonly [number, number, number, number]> = [[64.8, 84.2, 76.2, 101], [86.1, 84.2, 105.2, 101]]
/** Yang teduh di antara gedung kembar: x0, y0, x1, y1. */
const DEK: ReadonlyArray<readonly [number, number, number, number]> = [...DEK_S.flatMap((d): ReadonlyArray<readonly [number, number, number, number]> => [[d.x0, d.y0, d.x1, d.y1], [d.s[0], d.s[2], d.s[1], d.y0], [d.n[0], d.y1, d.n[1], d.n[2]]]), ...TENDA, [105.4, 82, 115.6, 105]]
/** Apakah titik ini di bawah (atau dalam jarak `r` dari) atap selasar? */
export const dibawahAtap = (x: number, y: number, r = 0) => DEK.some(([p, q, u, v]) => x > p - r && x < u + r && y > q - r && y < v + r)
  || JALUR.some(([p, o]) => p.some((q, i) => i > 0 && toSegment(x, y, p[i - 1]!, q).distance < o.lebar / 2 + r))

export function semuaSelasar(ambil: Petak) {
  const a = seeded(119), L = (x: number, y: number) => ambil(x, y)
  for (const [p, g] of JALUR) selasar(ambil, p, g)
  zebra(L(129.6, 75.4), 129.6, 75.4, Math.PI / 2, 5.4, 3); zebra(L(17, 274.2), 17, 274.2, 0, 6.4, 3); zebra(L(-63.5, 275.95), -63.5, 275.95, 0, 7.2, 2.7)
  // ------------------------------------------------ the links between the twins
  for (const d of DEK_S) dekPenghubung(L((d.x0 + d.x1) / 2, (d.y0 + d.y1) / 2), d, a)
  // glass roofs over the courts between them; a small glass pyramid lights the walk below the middle deck
  const k = L(86, 91)
  TENDA.forEach(([x0, y0, x1, y1], i) => atapKaca(k, x0, y0, x1, y1, 8.4, i ? [94.8, 101.6] : [68.4, 72.6], a))
  { const t = k.di(80.9, 92.4, 0, 11), kaca = cat(0x6f9aa6, 0.3, B.polos, 0.3, 0.1), putih = cat(0xdfe2e0, 0.3); for (let i = 0; i < 4; i++) t.dalam(0, 0, (i * Math.PI) / 2, 0, () => { t.kulit.kotak(-1.5, -1.5, 0, 1.5, -1.38, 0.3, putih, "a"); t.kulit.bidang([[-1.4, -1.4, 0.3], [1.4, -1.4, 0.3], [0, 0, 1.35]], kaca); t.kulit.balok([-1.4, -1.4, 0.32], [0, 0, 1.38], 0.07, 0.07, putih, false) }) }
  // the tiled court by Labtek Biru: terracotta squares between pale joints
  const c = L(-73, 210); c.persegi(-79, 204.8, -65.6, 218.4, cat(0x9d6a4c, 0.6, B.keramik), { dz: 0.02 })
  for (let x = -79; x < -65.4; x += 1.67) c.garis([[x, 204.8], [x, 218.4]], 0.16, cat(0xc2b7a3, 0.6, B.beton), null, { dz: 0.026 }); for (let y = 204.8; y < 218.6; y += 1.7) c.garis([[-79, y], [-65.6, y]], 0.16, cat(0xc2b7a3, 0.6, B.beton), null, { dz: 0.028 })
}
