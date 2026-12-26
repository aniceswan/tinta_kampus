/**
 * Bioskop Kampus (Liga Film Mahasiswa): balai bertanduk di antara Aula Timur dan Taman Planologi, menurut satu foto dari barat
 * laut (seri A2613). Kameranya dihitung dari tanduk-tanduk Aula Timur di belakangnya, sehingga tepi atap, tiang batu, panel
 * krem dan petak jendela sisi barat dan utaranya terbaca sampai ±0,1 m; denahnya cocok dengan ortofoto. Sisi selatan dan
 * timurnya tertutup di semua gambar: cerminan dari sisi yang terlihat. Dua selasar beratap sirap menuju Aula Timur dari ortofoto.
 *
 * Bingkainya u ke timur dan v ke utara dari tengah balai; semua tingginya dari DATUM.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { tulis } from "../huruf.ts"
import type { V3 } from "../jaring.ts"
import { lereng, sirap } from "./gunungan.ts"
import { naunganCincin, persegi } from "./naungan-cincin.ts"
import { atapTanduk, emper, hadap, jurai } from "./tanduk.ts"
import { B, type Cat, type Tukang } from "./tukang.ts"

const CX = 65.2, CY = -91.9, ARAH = 0.028
/** Lantai serambi; dinding atas; tepi atap serambi di sudut barat laut. */
const F = 2.38, DINDING = { u0: -9.3, u1: 10.05, v0: -7.5, v1: 7.5 } as const, TERITIS = 5.42, PUNCAK = 6.55
const cat = (w: number, k = 0.3, b: number = B.polos, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const papan = cat(0x2c2521, 0.3, B.papan, 1.05), hitam = cat(0x211c19, 0.2, B.papan), krem = cat(0xddd5bd, 0.22, B.plester), susu = cat(0xcbd6cf, 0.15, B.polos, 0.55), merah = cat(0x984646, 0.28, B.polos, 0.62)
const ATAP = sirap(0x7a6c62, 0.42), CURAM = sirap(0x857a70, 0.42), GELAP = sirap(0x57483f, 0.45), langit = cat(0xc9c2b0, 0.35, B.plester), langitGelap = cat(0x3a302a, 0.3, B.papan), tiangKrem = cat(0xcfc9b4, 0.45, B.plester)

type Petak = readonly [number, number, "putih" | "kaca"]
/** Dinding lantai atas: tiang kayu hitam di antara panel krem dan jendela berjalusi. x dari 0 sampai L di sepanjang sisinya. */
function dindingAtas(t: Tukang, L: number, isi: ReadonlyArray<Petak>, z0: number, rel: boolean) {
  const j = t.kulit, Z = 8.0
  j.bidang([[0, 0.05, 5], [L, 0.05, 5], [L, 0.05, 8.35], [0, 0.05, 8.35]], papan)
  j.kotak(0, -0.05, z0 - 0.12, L, 0.05, z0, hitam, "n"); j.kotak(0, -0.07, Z - 0.02, L, 0.05, 8.3, hitam, "n")
  let x = 0
  for (const [c, d, k] of [...isi, [L, L, "putih"] as const]) {
    if (c - x > 0.02) j.kotak(x, -0.06, z0, c, 0.05, Z, hitam, "nka")
    x = d
    if (d - c < 0.02) continue
    if (k === "putih") {
      j.bidang([[c, 0, rel ? 6.95 : z0], [d, 0, rel ? 6.95 : z0], [d, 0, Z], [c, 0, Z]], krem)
      if (rel) { j.bidang([[c, 0.01, z0], [d, 0.01, z0], [d, 0.01, 6.95], [c, 0.01, 6.95]], susu); j.kotak(c, -0.03, 6.92, d, 0.02, 6.98, hitam, "nbt") }
      continue
    }
    // above a transom two bays of glass louvres, below it tall panes with a rail half way up
    const m = (c + d) / 2, dasar = Math.max(z0 + 0.04, 5.24), zb = z0 > 6.3 ? z0 + 0.1 : 6.98
    t.lembarKaca(c, d, zb, 7.9, { w: 0x59605f, tirai: 0.1, nyala: 0.3, lantai: 3.2 }, 0.03, 4.9)
    for (const [p, q] of [[c + 0.03, m - 0.03], [m + 0.03, d - 0.03]] as const) for (let z = zb + 0.05; z < 7.84; z += 0.128) { t.rinci.bidang([[p, -0.055, z], [q, -0.055, z], [q, 0.02, z + 0.09], [p, 0.02, z + 0.09]], cat(0x8e9693, 0.35, B.polos, 0.35)); t.rinci.bidang([[p, 0.02, z + 0.09], [q, 0.02, z + 0.09], [q, -0.055, z], [p, -0.055, z]], cat(0x5b6260, 0.35, B.polos, 0.5)) }
    j.kotak(m - 0.035, -0.05, dasar, m + 0.035, 0.04, Z, hitam, "nka"); j.kotak(c, -0.05, 7.88, d, 0.04, Z, hitam, "nbt")
    if (z0 > 6.3) continue
    j.kotak(c, -0.055, 6.8, d, 0.04, 6.98, hitam, "nbt"); t.lembarKaca(c, d, dasar, 6.8, { w: 0x7f8c89, tirai: 0.5, nyala: 0.4, lantai: 3.2 }, 0.03, 4.9)
    t.kusen(c, d, dasar, 6.8, { cat: hitam, l: 0.07, b: 0.05, kolom: 2, baris: [0.5] }, 0.02)
  }
}

type Isi = readonly [number, number, "krem" | "abu" | "pintu" | "daun" | "poster"]
/** Dinding serambi bawah: papan gelap dengan panel, papan nama, dan pintu berjalusi merah. */
function dindingBawah(t: Tukang, L: number, isi: ReadonlyArray<Isi>, a: () => number) {
  const j = t.kulit
  j.bidang([[0, 0, F - 0.1], [L, 0, F - 0.1], [L, 0, 5.2], [0, 0, 5.2]], papan); j.kotak(0, -0.05, 4.86, L, 0, 5.02, hitam, "n"); j.kotak(0, -0.05, F, L, 0, F + 0.14, hitam, "nk")
  for (let i = 0, n = Math.round(L / 1.85); i <= n; i++) j.kotak((i * L) / n - 0.06, -0.045, F, (i * L) / n + 0.06, 0, 4.9, hitam, "nka")
  for (const [c, d, k] of isi) {
    if (k === "krem" || k === "abu") {
      j.kotak(c - 0.05, -0.06, 2.9, d + 0.05, 0, 4.9, hitam, "n"); j.bidang([[c, -0.066, 2.95], [d, -0.066, 2.95], [d, -0.066, 4.85], [c, -0.066, 4.85]], k === "krem" ? krem : cat(0x8f918c, 0.3, B.plester))
      if (k === "abu") { const m = (c + d) / 2; j.kotak(m - 0.3, -0.09, 3.84, m + 0.3, -0.06, 4.16, cat(0x1f2124, 0.1, B.polos, 0.5), "n"); t.dalam(m, -0.092, 0, 0, () => { tulis(t.rinci, "BIOSKOP KAMPUS", 0, 4.03, 0.055, cat(0xe9e4d4, 0.05), { rata: "tengah", tebal: 0.003 }); tulis(t.rinci, "Liga Film Mahasiswa", 0, 3.92, 0.045, cat(0xd8b25a, 0.05), { rata: "tengah", tebal: 0.003 }) }) }
      continue
    }
    if (k === "poster") {
      // framed film posters: shapes and colours only
      const w = [[0x8f2c26, 0xe6c98f], [0x1f3a56, 0xd9dde0], [0xd8a238, 0x2a2320], [0x2f5a49, 0xe9e2cf], [0x3a2b4d, 0xd97a4a]][Math.floor(a() * 5)]!
      j.kotak(c - 0.04, -0.07, 3.28, d + 0.04, 0, 4.46, hitam, "n"); j.bidang([[c, -0.076, 3.32], [d, -0.076, 3.32], [d, -0.076, 4.42], [c, -0.076, 4.42]], cat(w[0]!, 0.05)); t.dalam((c + d) / 2, -0.078, 0, 0, () => { t.rinci.dalam(0.05 * (a() - 0.5), 0, 4.0, 0.2 + 0.08 * a(), 20, cat(w[1]!, 0.05)); for (const [z, l] of [[3.56, 0.24], [3.48, 0.16], [3.41, 0.2]] as const) t.rinci.bidang([[-l, -0.001, z], [l, -0.001, z], [l, -0.001, z + 0.035], [-l, -0.001, z + 0.035]], cat(w[1]!, 0.05)) })
      continue
    }
    // a pair of leaves: louvred and red, or plain and dark
    const m = (c + d) / 2, w = k === "pintu" ? cat(0x7c3a2e, 0.35, B.papan, 0.95) : cat(0x4a342a, 0.3, B.papan)
    j.kotak(c - 0.09, -0.08, F, d + 0.09, 0, 4.86, hitam, "nk")
    for (const [p, q] of [[c, m - 0.01], [m + 0.01, d]] as const) {
      j.kotak(p, -0.11, F + 0.03, q, -0.07, 4.78, w, "nk")
      if (k === "pintu") for (let z = F + 0.2; z < 4.66; z += 0.075) t.rinci.bidang([[p + 0.09, -0.135, z], [q - 0.09, -0.135, z], [q - 0.09, -0.108, z + 0.05], [p + 0.09, -0.108, z + 0.05]], w)
      else for (const [z0, z1] of [[F + 0.2, 3.3], [3.45, 4.62]] as const) t.rinci.kotak(p + 0.12, -0.125, z0, q - 0.12, -0.11, z1, cat(0x5c4234, 0.3, B.papan), "nk")
    }
    for (const x of [m - 0.09, m + 0.09]) t.rinci.balok([x, -0.15, 3.28], [x, -0.15, 3.62], 0.022, 0.03, cat(0xa9a49a, 0.15, B.polos, 0.35, 0.8))
  }
}

/** Garis yang bergeser sejauh d ke kiri, dengan sudut-sudut yang bertemu. */
function sejajar(p: ReadonlyArray<Xy>, d: number): Array<Xy> {
  const n = p.slice(1).map((q, i): Xy => { const a = p[i]!, L = Math.hypot(q[0] - a[0], q[1] - a[1]); return [-(q[1] - a[1]) / L, (q[0] - a[0]) / L] })
  return p.map((q, i): Xy => { const a = n[Math.max(0, i - 1)]!, b = n[Math.min(n.length - 1, i)]!, k = d / (1 + a[0] * b[0] + a[1] * b[1]); return [q[0] + (a[0] + b[0]) * k, q[1] + (a[1] + b[1]) * k] })
}

/**
 * Selasar beratap pelana sirap sepanjang garis `p` (koordinat peta): tiang krem bertakik di kedua sisi, lantai beton, penutup
 * bubungan. `z0`, `z1`: tinggi tepi dan bubungannya; `lantai`: tingginya di kedua ujung; `kurang`: lantai berhenti sejauh itu
 * sebelum ujung atapnya, di serambi gedung yang dituju.
 */
function selasarSirap(t: Tukang, p: ReadonlyArray<Xy>, o: { readonly lebar: number; readonly z0: number; readonly z1: number; readonly lantai: readonly [number, number]; readonly kurang?: number; readonly bubung: Cat }) {
  t.di(0, 0, 0, -t.alas)
  const j = t.kulit, w = o.lebar / 2, T = w - 0.42, s = [0]; for (let i = 1; i < p.length; i++) s.push(s[i - 1]! + Math.hypot(p[i]![0] - p[i - 1]![0], p[i]![1] - p[i - 1]![1]))
  const L = s[s.length - 1]! - (o.kurang ?? 0), zl = (d: number) => o.lantai[0] + ((o.lantai[1] - o.lantai[0]) * Math.min(d, L)) / L, V = (q: Xy, z: number): V3 => [q[0], q[1], z]
  for (const e of [-1, 1] as const) {
    const tepi = sejajar(p, e * w), balok = sejajar(p, e * T)
    for (let i = 0; i + 1 < p.length; i++) {
      const a = tepi[i]!, b = tepi[i + 1]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (-(b[1] - a[1]) / l) * e, ny = ((b[0] - a[0]) / l) * e
      lereng(t, [V(a, o.z0), V(b, o.z0), V(p[i + 1]!, o.z1), V(p[i]!, o.z1)], GELAP); lereng(t, [V(a, o.z0 - 0.11), V(b, o.z0 - 0.11), V(p[i + 1]!, o.z1 - 0.11), V(p[i]!, o.z1 - 0.11)], langitGelap, true)
      hadap(j, [V(a, o.z0 + 0.02), V(b, o.z0 + 0.02), V(b, o.z0 - 0.15), V(a, o.z0 - 0.15)], hitam, nx, ny, 0); j.balok(V(balok[i]!, o.z0 + 0.04), V(balok[i + 1]!, o.z0 + 0.04), 0.12, 0.2, hitam)
      // rafters, then the posts: a square foot with a narrower neck
      const c = p[i]!, d = p[i + 1]!, m = s[i + 1]! - s[i]!, n = Math.max(1, Math.round(m / 2.9))
      for (let x = 0.6; x < l - 0.2; x += 0.95) { const f = x / l, q: Xy = [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f], g = Math.min(1, Math.max(0, ((q[0] - c[0]) * (d[0] - c[0]) + (q[1] - c[1]) * (d[1] - c[1])) / (m * m))); t.rinci.balok(V([q[0] - nx * 0.05, q[1] - ny * 0.05], o.z0 - 0.14), V([c[0] + (d[0] - c[0]) * g, c[1] + (d[1] - c[1]) * g], o.z1 - 0.14), 0.06, 0.09, langitGelap, true) }
      for (let k = i ? 1 : 0; k <= n; k++) {
        const f = (0.35 + ((m - 0.7) * k) / n) / m, x = balok[i]![0] + (balok[i + 1]![0] - balok[i]![0]) * f, y = balok[i]![1] + (balok[i + 1]![1] - balok[i]![1]) * f, z = zl(s[i]! + m * f)
        if (s[i]! + m * f > L + 0.1) continue
        t.dalam(x, y, Math.atan2(d[1] - c[1], d[0] - c[0]), 0, () => { j.kotak(-0.14, -0.14, z - 0.3, 0.14, 0.14, o.z0 - 0.45, tiangKrem, "k"); j.kotak(-0.1, -0.1, o.z0 - 0.45, 0.1, 0.1, o.z0 - 0.04, tiangKrem, "ak") })
      }
    }
    // hip on the outer side of a corner, valley on the inner one
    for (let i = 1; i + 1 < p.length; i++) j.balok(V(p[i]!, o.z1 + 0.03), V(tepi[i]!, o.z0 + 0.03), 0.34, 0.07, merah)
  }
  const kiri = sejajar(p, w), kanan = sejajar(p, -w), dalam = sejajar(p, w - 0.15), luar = sejajar(p, 0.15 - w)
  for (const [i, e] of [[0, -1], [p.length - 1, 1]] as const) { const q = p[i]!, b = p[i ? i - 1 : 1]!, l = Math.hypot(q[0] - b[0], q[1] - b[1]), nx = (q[0] - b[0]) / l, ny = (q[1] - b[1]) / l, X = (v: Xy, z: number): V3 => [v[0] + nx * 0.02, v[1] + ny * 0.02, z]; void e; hadap(j, [X(kanan[i]!, o.z0 - 0.12), X(kiri[i]!, o.z0 - 0.12), X(q, o.z1 + 0.02)], hitam, nx, ny, 0) }
  for (let i = 0; i + 1 < p.length; i++) {
    j.balok(V(p[i]!, o.z1 + 0.03), V(p[i + 1]!, o.z1 + 0.03), 0.46, 0.09, o.bubung)
    const m = s[i + 1]! - s[i]!, g = Math.min(1, (L - s[i]!) / m), n = Math.max(1, Math.round((m * g) / 1.4)), Q = (v: ReadonlyArray<Xy>, f: number, dz = 0): V3 => [v[i]![0] + (v[i + 1]![0] - v[i]![0]) * f, v[i]![1] + (v[i + 1]![1] - v[i]![1]) * f, zl(s[i]! + m * f) + dz]
    for (let k = 0; k < n; k++) { const f = (g * k) / n, h = (g * (k + 1)) / n; j.bidang([Q(luar, f), Q(luar, h), Q(dalam, h), Q(dalam, f)], cat(0x8a847a, 0.55, B.keramik)) }
    for (const v of [luar, dalam]) j.balok(Q(v, 0, -0.15), Q(v, g, -0.15), 0.1, 0.3, cat(0x8d887d, 0.6, B.beton))
  }
}

export function ligaFilm(t: Tukang) {
  const a = seeded(6647), j = t.kulit, r = t.rinci, awal = () => t.di(CX, CY, ARAH, -t.alas), D = DINDING, batu = [0x746a5c, 0x6c6255, 0x7a7063]
  awal()
  t.naungi(naunganCincin(CX, CY, ARAH, 0, [{ ring: persegi(-11.35, 12.25, -9.95, 9.05), z: 5.25, naik: 0.25, sisa: 0.75 }, { ring: persegi(-11.3, 12.05, -9.7, 9.5), z: 7.86, naik: 0.2 }]))

  // ------------------------------------------------ the great roof
  atapTanduk(t, {
    tanduk: [-4.53, 5.25, 15.65, 0.54], kaki: [-3.6, 4.32, 14.3], ekor: [2.13, 13.77], patah: [-8.66, 9.4, -6.95, 6.8, 9.95], tepi: [-10, 10.75, -8.35, 8.2, 8.9], susun: [-11.3, 12.05, -9.7, 9.5, 7.97], landai: 0.45,
    atap: ATAP, curam: CURAM, jurai: merah, lebarJurai: 0.6, bubung: cat(0x6f2a2c, 0.28, B.polos, 0.95), lis: cat(0x2a2320, 0.3, B.papan), langit, masuk: 0.5, plafon: cat(0x7d858b, 0.3, B.polos, 0.9), garis: cat(0x453a33, 0.3)
  })
  // level boards from the short rise under the eaves to the walls
  const luar = persegi(-10.8, 11.55, -9.2, 9), dalam = persegi(D.u0 - 0.02, D.u1 + 0.02, D.v0 - 0.02, D.v1 + 0.02)
  for (let i = 0; i < 4; i++) { const p = luar[i]!, q = luar[(i + 1) % 4]!, c = dalam[i]!, d = dalam[(i + 1) % 4]!; lereng(t, [[p[0], p[1], 8.06], [q[0], q[1], 8.06], [d[0], d[1], 8.06], [c[0], c[1], 8.06]], langit, true) }
  j.silinder(-2.6, 0, 15.6, 16.9, 0.02, 0.012, 5, cat(0x8e8c88, 0.2, B.polos, 0.6, 0.5), false)

  // ------------------------------------------------ the upper walls, bay by bay as in the photo
  const barat: ReadonlyArray<Petak> = [[0.27, 2.88, "putih"], [3.16, 5.73, "putih"], [6.01, 9.11, "putih"], [9.37, 11.98, "putih"], [12.35, 14.84, "putih"]]
  const utara: ReadonlyArray<Petak> = [[0.16, 2.28, "putih"], [2.47, 5.9, "kaca"], [6.12, 9.5, "kaca"], [9.72, 12.99, "kaca"], [13.21, 16.58, "kaca"], [16.79, 19.19, "putih"]]
  t.tiapSisi([[D.u0, D.v0], [D.u1, D.v0], [D.u1, D.v1], [D.u0, D.v1]], (L, i) => {
    if (i === 3) dindingAtas(t, L, barat, PUNCAK, true)
    else if (i === 1) dindingAtas(t, L, barat.map(([c, d, k]): Petak => [L - d, L - c, k]).reverse(), PUNCAK, true)
    else dindingAtas(t, L, i === 2 ? utara : utara.map(([c, d, k]): Petak => [L - d, L - c, k]).reverse(), i === 2 ? 5.17 : PUNCAK, false)
  }, 0)

  // ------------------------------------------------ the lower roof on three sides, its hipped return over the corner porch, and the flat roof beside it
  const lis = cat(0x2a2320, 0.3, B.papan), W0: V3 = [D.u0, D.v1, PUNCAK], P0: V3 = [-11.4, 9.1, TERITIS], P1: V3 = [-4.95, 9.1, TERITIS], P2: V3 = [-4.95, D.v1, TERITIS]
  emper(t, [[D.u0, D.v1], [D.u0, D.v0], [D.u1, D.v0], [D.u1, D.v1]], [[-11.4, 9.1], [-11.4, -10], [12.3, -10], [12.3, 9.1]], PUNCAK, TERITIS, { atap: ATAP, jurai: merah, lis, langit: langitGelap, lebarJurai: 0.6, ujung: false })
  lereng(t, [P1, P0, W0], ATAP); lereng(t, [P2, P1, W0], ATAP)
  for (const [p, q, nx, ny] of [[P1, P0, 0, 1], [P2, P1, 1, 0]] as const) { hadap(j, [[p[0], p[1], p[2] + 0.02], [q[0], q[1], q[2] + 0.02], [q[0], q[1], q[2] - 0.15], [p[0], p[1], p[2] - 0.15]], lis, nx, ny, 0); r.balok([p[0] - nx * 0.09, p[1] - ny * 0.09, p[2] - 0.2], [q[0] - nx * 0.09, q[1] - ny * 0.09, q[2] - 0.2], 0.05, 0.12, lis) }
  jurai(t, [W0, P0], [[[-8.2, 9.1, TERITIS], [-11.4, 0, TERITIS]]], 0.7, merah, lis); jurai(t, [W0, P1], [[[-8.2, 9.1, TERITIS], P2]], 0.44, merah, lis)
  hadap(j, [[D.u1, D.v1 + 0.02, 5.2], [12.3, 9.1, 5.2], [12.3, 9.1, TERITIS], [D.u1, D.v1 + 0.02, PUNCAK]], papan, -0.5, 1, 0)
  t.pelat([[-4.93, 7.4], [13.6, 7.4], [13.6, 9.2], [-4.93, 9.2]], 4.8, 5.1, cat(0x6d6860, 0.7, B.dak), cat(0x3f3d3b, 0.4, B.papan), langitGelap)
  for (const [p, q] of [[[-4.93, 9.2], [13.6, 9.2]], [[13.6, 9.2], [13.6, 7.4]]] as const) j.balok([p[0], p[1], 5.12], [q[0], q[1], 5.12], 0.16, 0.05, cat(0xb9b2a4, 0.5, B.polos, 0.8))
  // a dark boarded ceiling over the galleries, beams on the pillars
  j.poligon(persegi(-11.15, 12.05, -9.75, 8.85), 5.12, langitGelap, true, persegi(-8.6, 9.35, -6.9, 5.6))

  // ------------------------------------------------ the gallery: river-stone pillars, in pairs at both ends of the porch
  const U: ReadonlyArray<Xy> = [[-10.95, 8.72], [-10, 8.72], [-6.7, 8.72], [-5.75, 8.72], [-4.6, 8.72], [-1, 8.72], [2.75, 8.72], [6.5, 8.72], [10.25, 8.72], [11.85, 8.72]]
  const T: ReadonlyArray<Xy> = [[11.85, 5.4], [11.85, 1.7], [11.85, -2], [11.85, -5.7], [11.85, -9.55]], S: ReadonlyArray<Xy> = [[8.4, -9.55], [4.7, -9.55], [1, -9.55], [-2.7, -9.55], [-6.4, -9.55], [-10, -9.55], [-10.95, -9.55]], Bt: ReadonlyArray<Xy> = [[-10.95, -6.2], [-10.95, -2.45], [-10.95, 1.3], [-10.95, 5.05]]
  const keliling = [...U, ...T, ...S, ...Bt]
  keliling.forEach((p, i) => { const q = keliling[(i + 1) % keliling.length]!; t.kolomBatu(p[0], p[1], 2.05, 4.82, 0.27 + 0.02 * a(), 0.25, batu[Math.floor(a() * 3)]!); j.balok([p[0], p[1], 4.95], [q[0], q[1], 4.95], 0.16, 0.26, hitam); if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 1.6) r.balok([p[0], p[1], 4.62], [q[0], q[1], 4.62], 0.07, 0.07, langitGelap, false) })
  t.tiapSisi([[-8.6, -6.9], [9.35, -6.9], [9.35, 5.6], [-8.6, 5.6]], (L, i) => dindingBawah(t, L, i === 3 ? [[2.36, 3.39, "krem"], [4.53, 5.9, "abu"], [7.25, 8.3, "krem"], [9.5, 11.1, "daun"]] : i === 2 ? [[0.8, 1.6, "poster"], [3.07, 4.85, "pintu"], [7.6, 8.4, "poster"], [9.4, 10.2, "poster"], [13.5, 15.4, "daun"]] : i === 0 ? [[1.2, 2.9, "krem"], [4.8, 6.4, "daun"], [8.1, 9.8, "krem"], [11.4, 13, "daun"], [14.7, 16.4, "krem"]] : [[1.4, 2.6, "krem"], [4.6, 6.2, "pintu"], [8.4, 9.6, "krem"]], a), 0)
  // floor of dark tiles a hand above the lane, on a stone plinth towards the lawn
  const lantai = persegi(-11.35, 12.25, -9.95, 9.05)
  j.poligon(lantai, F, cat(0x6b665f, 0.5, B.keramik), false, persegi(-8.6, 9.35, -6.9, 5.6))
  for (let i = 0; i < 4; i++) { const p = lantai[i]!, q = lantai[(i + 1) % 4]!; hadap(j, [[p[0], p[1], 1.4], [q[0], q[1], 1.4], [q[0], q[1], F], [p[0], p[1], F]], cat(0x827a6d, 0.5, B.batubelah), q[1] - p[1], p[0] - q[0], 0); j.balok([p[0], p[1], F - 0.045], [q[0], q[1], F - 0.045], 0.14, 0.11, cat(0x6f6a62, 0.5, B.andesit), true, false) }
  // small signs hung across the northern gallery, tube lamps, a bench under the porch
  for (const u of [2.55, 0.72, -1.3]) { r.kotak(u - 0.015, 6.3, 4.32, u + 0.015, 6.78, 4.52, cat(0xf6f4ec, 0.02), ""); for (const v of [6.36, 6.72]) r.balok([u, v, 4.52], [u, v, 5.1], 0.012, 0.012, hitam, false) }
  for (const [u, v, s] of [[-7.6, 7.2, 0], [2.4, 7.2, 0], [-9.8, -0.6, 1], [-9.8, -6, 1], [4.5, -8.3, 0], [10.6, 0, 1]] as const) r.kotak(u - (s ? 0.05 : 0.6), v - (s ? 0.6 : 0.05), 5.0, u + (s ? 0.05 : 0.6), v + (s ? 0.6 : 0.05), 5.08, { ...cat(0xecebe3, 0.05), e: 0.9 }, "a")
  for (const [u, v, l] of [[-4.2, 6.1, 1.9], [6.7, 6.1, 1.9], [-1.5, -7.4, 1.9]] as const) { const kayu = cat(0x6d4a33, 0.4, B.papan); j.kotak(u, v - 0.18, F + 0.41, u + l, v + 0.18, F + 0.46, kayu, ""); for (const x of [u + 0.18, u + l - 0.24]) j.kotak(x, v - 0.15, F, x + 0.06, v + 0.15, F + 0.41, hitam, "k") }
  t.naungi(null)

  // ------------------------------------------------ east: a flat canopy above both eaves leads over to the walk under the trees
  t.pelat([[11, -0.5], [13.9, -0.5], [13.9, 3.1], [11, 3.1]], 6, 6.12, cat(0xa9aaa6, 0.6, B.spandek), cat(0x8f928f, 0.4), cat(0x9a9a92, 0.4, B.spandek))
  for (const v of [-0.1, 2.7]) j.kotak(13.45, v - 0.05, F - 0.3, 13.55, v + 0.05, 6, cat(0x8c8f8e, 0.4, B.polos, 0.7, 0.2), "ak")
  j.kotak(12.2, -1.5, F - 0.4, 13.7, 1.6, F - 0.005, cat(0x8a847a, 0.55, B.keramik), "k")
  selasarSirap(t, [[78.75, -91.75], [81.35, -91.75], [81.75, -114.1]], { lebar: 3.3, z0: 4.5, z1: 5.35, lantai: [F, 2.15], kurang: 0.5, bubung: cat(0x5a3f38, 0.4, B.polos, 0.95) })
  // west: the walk that carries the western gallery on to the hall; its ridge runs into the hall's roof
  selasarSirap(t, [[54.98, -101.75], [55.42, -114.9]], { lebar: 3.5, z0: 4.55, z1: 5.45, lantai: [F, 2.15], kurang: 0.5, bubung: cat(0x6a5148, 0.4, B.polos, 0.95) })
  awal()
}
