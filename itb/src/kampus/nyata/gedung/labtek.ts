/**
 * Labtek V, VI, VII dan VIII: empat gedung kembar di kiri-kanan sumbu kampus, 17 × 4 bentang enam meter. Ukurannya dari
 * ortofoto dan dari foto-foto yang kameranya dipecahkan balik: lantai dasar terbuka di atas kolom batu kali yang berdiri di
 * luar baturnya, selasar lantai dua, lantai tiga berpita putih, teritis sirap berjurai yang disangga lengan pipa merah,
 * lantai atas berdenah salib, dan dua atap gunungan bertanduk yang bersusun teleskop.
 *
 * Bingkainya: u sepanjang gedung (positif ke timur), v melintang (positif ke utara), z dari lantai dasar.
 */
import type { Building } from "../../campus.ts"
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { tulis } from "../huruf.ts"
import type { V3 } from "../jaring.ts"
import { bawahAtap, gunungan, lereng } from "./gunungan.ts"
import { naunganTeritis } from "./naungan.ts"
import { B, besi, type Cat, type Kaca, type Lubang, type Rimbun, type Tukang } from "./tukang.ts"
import { kotakRing } from "./unsur.ts"

/** Modul, sumbu kolom terluar, muka luar dinding lantai tiga, dan tepi teritis bawahnya. */
const M = 6, GX = 51, GY = 12, D = 0.17, PX = GX + D, PY = GY + D, U = 53.3, V = 14.33
/** Dinding lantai atas: tubuhnya (setengah panjang dan lebar), lalu sayap yang menjorok di kedua ujung. */
const BX = 44.97, BY = 10.73, SX = 49.7, SY = 6.17
/** Bawah dan atas pelat lantai dua, bawah pita lantai tiga, lantainya, ambang dan ujung atas jendelanya, tepi teritisnya. */
const Z2 = 3.38, L2 = 4.1, Z3 = 8.07, L3 = 8.72, A3 = 9.66, P3 = 12.16, E3 = 11.76, NAIK = 0.5437, A4 = 14.05, P4 = 15.62
const TUBUH = { A: 47.35, B: 13.05, z: 15.92, tekuk: [7.72, 8.05, 20.03], puncak: 27.38, angin: [36.72, 24.6], tanduk: [38.5, 0.19] } as const
const SAYAP = { A: 52.15, B: 8.42, z: 15.54, tekuk: [4.3, 4.18, 17.85], puncak: 24.01, angin: [45.38, 21.36], tanduk: [47.43, 0.25] } as const
/** Lantai dasar: setengah meter di bawah titik nol ukuran-ukuran di atas (4,6 m dari pelataran ke lantai dua). */
const F = -0.5
/** Bentang tangga di sisi luar, dihitung dari ujung barat (0…16). */
const TANGGA: ReadonlySet<number> = new Set([1, 6, 15])

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const putih = cat(0xe7e2d4, 0.5), krem = cat(0xe1dac8, 0.5), dalamPutih = cat(0x8d8878, 0.5), plafon = cat(0xb9b4a6, 0.55), teduh = cat(0xd0cbbd, 0.5), hitam = cat(0x2b2725, 0.25, B.papan, 0.85), dado = cat(0x2f2e2e, 0.25, B.keramik), lantaiAbu = cat(0x8b867d, 0.45, B.keramik), bataCokelat = cat(0x8a5140, 0.35, B.bata)
const merah = cat(0x743a32, 0.35, B.polos, 0.95), merahTua = cat(0x5c2d28, 0.35, B.polos, 0.95), talangMerah = cat(0x965f54, 0.45, B.polos, 0.95), lis = cat(0x81342f, 0.4, B.polos, 0.95), lisTua = cat(0x552724, 0.45, B.polos, 0.95)
/** Penutup pinggul atapnya sudah pudar kemerahan. */
const lisPudar = cat(0x94524f, 0.45, B.polos, 0.95)
const atap = cat(0x73605a, 0.42, B.sisik), reng = cat(0x705a49, 0.2, B.papan), plafonTanduk = cat(0xa89a82, 0.4, B.papan), roster = cat(0xd9d6cc, 0.6), lubangGelap = cat(0x171513, 0.2, B.polos, 1.3)
const kaca: Kaca = { w: 0xa2adaf, tirai: 0.14, nyala: 0.4, lantai: 3.4 }, kacaDaun = cat(0x9fabb0, 0.2, B.polos, 0.14, 0.55)

const zTeritis = (e: number) => E3 + NAIK * e
/** Tinggi lereng atap tubuh pada jarak `v` dari bubungan. */
const lerengTubuh = (v: number) => {
  const [, kv, zk] = TUBUH.tekuk, t = TUBUH.B - kv
  return v > t ? zk - ((v - t) / kv) * (zk - TUBUH.z) : zk + ((t - v) / t) * (TUBUH.puncak - zk)
}

/** Arah sumbu panjang gedung, dinormalkan supaya v positif ke utara (atau ke timur untuk gedung yang membujur). */
export function poros(b: Building): { cx: number; cy: number; arah: number; L: number; W: number } {
  const r = b.rect
  let a = r.angle
  while (a > Math.PI / 2 - 0.2) a -= Math.PI
  while (a <= -Math.PI / 2 - 0.2) a += Math.PI
  return { cx: r.cx, cy: r.cy, arah: a, L: r.length, W: r.width }
}

// ---------------------------------------------------------------- windows
/** Batang tegak: letak (0…1), dari dan sampai ketinggian; batang mendatar: ketinggian dan tebalnya. */
interface Pola { readonly tegak: ReadonlyArray<readonly [number, number, number]>; readonly datar: ReadonlyArray<readonly [number, number]> }
const TINGGI: Pola = { tegak: [[0.5, 0, 1], [0.2, 0, 0.49], [0.8, 0, 0.49]], datar: [[0.49, 0.07], [0.135, 0.04], [0.245, 0.04], [0.37, 0.04], [0.845, 0.045]] }
const RENDAH: Pola = { tegak: [[0.5, 0, 1], [0.2, 0, 1], [0.8, 0, 1]], datar: [[0.25, 0.04], [0.5, 0.045], [0.76, 0.045]] }
const LEBAR: Pola = { tegak: [[0.14, 0, 1], [0.325, 0, 1], [0.515, 0, 1], [0.7, 0, 1], [0.9, 0, 1]], datar: [[0.74, 0.06]] }

/** Kusen kayu gelap di muka kaca (bidang y); satu dua daun jungkitnya terbuka. */
function rangka(t: Tukang, x0: number, x1: number, z0: number, z1: number, y: number, p: Pola, a: () => number, buka = 0) {
  const W = x1 - x0, H = z1 - z0, l = 0.075, m = y - 0.06, n = y - 0.004
  const batang = (dekat: boolean, a0: number, b0: number, a1: number, b1: number, s: string) => (dekat ? t.rinci : t.kulit).kotak(a0, m, b0, a1, n, b1, hitam, s)
  batang(false, x0, z0, x0 + l, z1, "nka"); batang(false, x1 - l, z0, x1, z1, "nka"); batang(false, x0, z0, x1, z0 + l, "nbt"); batang(false, x0, z1 - l, x1, z1, "nbt")
  for (const [f, a0, a1] of p.tegak) batang(a1 < 1, x0 + W * f - 0.025, z0 + H * a0, x0 + W * f + 0.025, z0 + H * a1, "nka")
  for (const [f, w] of p.datar) batang(w < 0.06, x0, z0 + H * f - w / 2, x1, z0 + H * f + w / 2, "nbt")
  if (buka <= 0) return
  // top-hung sashes in the band of small panes, some of them pushed open
  for (const [c0, c1] of [[0.2, 0.5], [0.5, 0.8]] as const) if (a() < buka) {
    const s = 0.25 + a() * 0.45, h = H * 0.235, q0 = x0 + W * c0 + 0.03, q1 = x0 + W * c1 - 0.03, zh = z0 + H * (a() < 0.5 ? 0.37 : 0.245), P = (x: number, f: number, k = 0): V3 => [x, m - Math.sin(s) * h * f - k, zh - Math.cos(s) * h * f], g: Array<V3> = [P(q0, 1), P(q1, 1), P(q1, 0), P(q0, 0)]
    t.rinci.bidang(g, kacaDaun); t.rinci.bidang([...g].reverse(), kacaDaun)
    for (const [p0, p1] of [[P(q0, 1), P(q1, 1)], [P(q0, 0), P(q0, 1)], [P(q1, 0), P(q1, 1)], [P(q0, 0.5), P(q1, 0.5)]] as const) t.rinci.balok(p0, p1, 0.045, 0.04, hitam, true)
  }
}
/** Panel roster beton: kisi lubang persegi di muka ruang gelap. */
function panelRoster(t: Tukang, x0: number, x1: number, z0: number, z1: number, jarak = 0.24) {
  const n = Math.round((x1 - x0) / jarak), m = Math.round((z1 - z0) / jarak)
  t.kulit.bidang([[x0, -0.004, z0], [x1, -0.004, z0], [x1, -0.004, z1], [x0, -0.004, z1]], lubangGelap)
  for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n; t.kulit.kotak(x - 0.035, -0.07, z0 - 0.035, x + 0.035, -0.005, z1 + 0.035, roster, "nk") }
  for (let i = 0; i <= m; i++) { const z = z0 + ((z1 - z0) * i) / m; t.kulit.kotak(x0, -0.066, z - 0.035, x1, -0.005, z + 0.035, roster, "nbt") }
}

/** Papan pengumuman berbingkai kayu jingga: tengahnya di x, bidang belakangnya y, setengah lebar w, tinggi h. */
function papanKayu(t: Tukang, x: number, y: number, z: number, w: number, h: number) {
  const kayu = cat(0x8a4f2c, 0.35, B.kayu, 0.8)
  t.kulit.kotak(x - w, y - 0.09, z, x + w, y, z + h, kayu, "n"); t.rinci.kotak(x - w + 0.07, y - 0.094, z + 0.08, x + w - 0.07, y - 0.09, z + h - 0.08, cat(0xb7ab92, 0.3, B.polos, 0.5), "nkatb")
  for (const [q, p] of [[0.12, 0.42], [0.55, 0.36]] as const) t.rinci.kotak(x - w + 0.13, y - 0.097, z + h * q, x + w - 0.13, y - 0.094, z + h * (q + p) - 0.05, cat(0xdedcd2, 0.25, B.polos), "nkatb")
}

// ---------------------------------------------------------------- struts, eaves
interface Sokong { readonly zn: number; readonly ze: number; readonly keluar: number; readonly zs: number; readonly turun: number | null; readonly rentang?: number }
/** Simpul di kolom (muka dindingnya y = 0): dua lengan pipa ke gording teritis, tiang, dan talang yang menekuk dari corongnya. */
function sokong(t: Tukang, x: number, o: Sokong) {
  const j = t.kulit, w = o.rentang ?? 1.6, ya = -(o.keluar - 0.3), za = o.ze - 0.15
  j.kotak(x - 0.055, -0.14, o.zn - 0.4, x + 0.055, 0, o.zs, merahTua, "nka"); j.kotak(x - 0.1, -0.2, o.zn - 0.13, x + 0.1, 0, o.zn + 0.1, merah, "n")
  for (const e of [-1, 1]) { j.pipa([[x + e * 0.04, -0.17, o.zn], [x + e * w, ya, za]], 0.052, 7, merah, false); j.kotak(x + e * w - 0.3, ya - 0.06, za - 0.02, x + e * w + 0.3, ya + 0.06, za + 0.1, merahTua, "") }
  if (o.turun === null) return
  const q = x + 0.24, e = -o.keluar
  j.kotak(q - 0.11, e - 0.11, o.ze - 0.2, q + 0.11, e + 0.1, o.ze + 0.03, lisTua, "")
  j.pipa([[q, e - 0.02, o.ze - 0.18], [q, e, o.ze - 0.46], [q - 0.03, e * 0.45, o.ze - 0.8], [q - 0.05, -0.09, o.zn + 0.16], [q - 0.05, -0.09, o.turun]], 0.052, 7, talangMerah, false)
  for (let z = o.turun + 0.5; z < o.zn - 0.3; z += 1.1) t.rinci.kotak(q - 0.13, -0.16, z, q + 0.03, 0, z + 0.035, merahTua, "n")
}
/** Di bawah teritis sebuah atap berdenah persegi: kasau sampai ke dinding, reng, gording merah, dan sambungan talangnya. */
function bawahTeritis(t: Tukang, A: number, Bv: number, ze: number, naik: readonly [number, number], lebar: number, bagian: (i: number, L: number) => ReadonlyArray<readonly [number, number]>) {
  t.tiapSisi(kotakRing(-A, -Bv, A, Bv), (L, i) => {
    const n = naik[i % 2]!, j = t.rinci, sudut = (x: number) => Math.min(lebar, x, L - x)
    for (const [p, q] of bagian(i, L)) {
      const m = Math.max(1, Math.round((q - p) / 0.62))
      for (let k = 0; k <= m; k++) { const x = p + ((q - p) * k) / m, l = sudut(x); if (l > 0.35) j.balok([x, 0.12, ze - 0.2 + 0.12 * n], [x, l, ze - 0.2 + l * n], 0.06, 0.1, bawahAtap, true) }
      for (const e of [0.75, 1.2, 1.65, 2.05]) if (e < lebar) j.balok([Math.max(p, e), e, ze - 0.27 + e * n], [Math.min(q, L - e), e, ze - 0.27 + e * n], 0.05, 0.035, reng, false)
      t.kulit.balok([Math.max(p, 0.3), 0.3, ze - 0.12], [Math.min(q, L - 0.3), 0.3, ze - 0.12], 0.09, 0.13, merahTua, true)
      for (let x = p + 0.7; x < q - 0.3; x += 1.12) j.kotak(x - 0.02, -0.095, ze - 0.175, x + 0.02, 0.02, ze + 0.06, lisTua, "n")
    }
  })
}

// ---------------------------------------------------------------- roofs
/** Lubang angin panjang di lereng atap tubuh: atap yang terangkat, kisi kayu, dan pipi sirap yang mengembang ke bawah. */
function lubangAngin(t: Tukang, s: -1 | 1, u: number) {
  t.dalam(u, 0, s > 0 ? Math.PI : 0, 0, () => {
    // seen from the eaves: x along the roof, y towards the ridge
    const h = 6.05, v0 = 3.52, v1 = 7.36, vk = 7.1, z0 = lerengTubuh(v0) + 0.02, z1 = 20.2, m = (z0 - z1) / (v1 - v0), zt = z1 + (v1 - vk) * m - 0.1, zb = lerengTubuh(vk), t5 = TUBUH.B - TUBUH.tekuk[1]
    lereng(t, [[-h, -v1, z1], [h, -v1, z1], [h, -v0, z0], [-h, -v0, z0]], atap); lereng(t, [[-h, -v1, z1 - 0.1], [h, -v1, z1 - 0.1], [h, -vk, zt], [-h, -vk, zt]], bawahAtap, true)
    t.kulit.balok([-h - 0.05, -v1, z1 - 0.03], [h + 0.05, -v1, z1 - 0.03], 0.09, 0.15, lisTua, true)
    t.kulit.bidang([[-h - 1, -vk, zb - 0.05], [h + 1, -vk, zb - 0.05], [h, -vk, zt], [-h, -vk, zt]], lubangGelap)
    for (let k = 0; k < 5; k++) { const z = zb + 0.12 + k * 0.24, l = h + 1 - (z - zb) / (zt - zb); if (z < zt - 0.05) t.kulit.balok([-l, -vk - 0.07, z], [l, -vk - 0.07, z], 0.15, 0.035, hitam, false) }
    for (let x = -h + 1.5; x < h; x += 1.51) t.rinci.kotak(x - 0.04, -vk - 0.05, zb, x + 0.04, -vk, zt, hitam, "nka")
    for (const e of [-1, 1]) {
      const P: V3 = [e * h, -v0, z0], K: V3 = [e * (h + 0.42), -t5, lerengTubuh(t5)], R: V3 = [e * (h + 1), -vk - 0.05, lerengTubuh(vk + 0.05)], Q: V3 = [e * h, -vk - 0.05, zt + 0.1]
      lereng(t, [P, K, Q], atap); lereng(t, [K, R, Q], atap)
      t.kulit.balok([P[0], P[1], P[2] + 0.05], [e * h, -v1, z1 + 0.05], 0.17, 0.12, lis, true)
    }
  })
}
/** Ceruk mesin di lereng atap: bingkai putih, lantai beton, dan unit pendingin berkipas enam atau tangki air. */
function ceruk(t: Tukang, s: -1 | 1, u: number, isi: "kipas" | "tangki") {
  const l = 6.1, v0 = 7.2, v1 = 11.9, z = lerengTubuh(v1) - 0.1, tepi = cat(0xd9d6cc, 0.6, B.beton), dalam = cat(0xb9b4a8, 0.9), baja = cat(0xb4b8b8, 0.5, B.polos, 0.7, 0.3), gelapKipas = cat(0x26282a, 0.3, B.polos)
  t.dalam(u, 0, s > 0 ? Math.PI : 0, 0, () => {
    const j = t.kulit
    j.bidang([[-l, -v1, z], [l, -v1, z], [l, -v0, z], [-l, -v0, z]], isi === "tangki" ? cat(0x65747a, 0.8, B.dak) : cat(0x8a867b, 0.9, B.dak))
    j.bidang([[-l, -v0, z], [l, -v0, z], [l, -v0, lerengTubuh(v0)], [-l, -v0, lerengTubuh(v0)]], dalam)
    for (const e of [-1, 1]) { const p: Array<V3> = [[e * l, -v0, z], [e * l, -v1, z], [e * l, -v1, lerengTubuh(v1)], [e * l, -v0, lerengTubuh(v0)]]; j.bidang(e > 0 ? p.reverse() : p, dalam); j.balok([e * l, -v1, lerengTubuh(v1) + 0.12], [e * l, -v0, lerengTubuh(v0) + 0.12], 0.26, 0.34, tepi, true) }
    j.kotak(-l - 0.13, -v1 - 0.15, z - 0.02, l + 0.13, -v1 + 0.1, z + 0.52, tepi)
    if (isi === "kipas") {
      for (const x of [-2.35, 2.35]) {
        j.kotak(x - 1.6, -10.9, z, x + 1.6, -8.3, z + 1.25, baja, "b"); t.rinci.kotak(x - 1.5, -10.92, z + 0.15, x + 1.5, -10.9, z + 1, gelapKipas, "n")
        for (let i = 0; i < 6; i++) { const px = x - 1.02 + (i % 3) * 1.02, py = -10.25 + Math.floor(i / 3) * 1.25; j.silinder(px, py, z + 1.25, z + 1.34, 0.46, 0.44, 16, { ...baja, w: 0x55595b }, false); j.cakram(px, py, z + 1.31, 0.44, 16, gelapKipas); t.rinci.balok([px - 0.42, py, z + 1.33], [px + 0.42, py, z + 1.33], 0.05, 0.015, baja, false); t.rinci.balok([px, py - 0.42, z + 1.33], [px, py + 0.42, z + 1.33], 0.05, 0.015, baja, false) }
      }
      j.pipa([[-0.4, -8.4, z + 0.3], [0.4, -8.4, z + 0.3], [0.4, -7.6, z + 0.3]], 0.07, 8, baja); j.silinder(-5.3, -10.9, z, z + 0.9, 0.34, 0.34, 14, cat(0xe6e4dc, 0.4, B.polos)); j.kotak(4.6, -8.4, z, 5.5, -7.7, z + 1.1, cat(0xa4a8a4, 0.5, B.polos), "b")
    } else {
      for (const x of [-2, 1.6]) { j.silinder(x, -9.4, z, z + 1.55, 1.02, 1.02, 24, cat(0xdfe3e2, 0.5, B.polos, 0.7)); j.silinder(x, -9.4, z + 1.55, z + 1.72, 1.02, 0.3, 24, cat(0xd2d6d5, 0.6, B.polos, 0.7)); j.silinder(x + 0.2, -9.4, z + 1.7, z + 1.85, 0.24, 0.24, 12, baja) }
      j.pipa([[-0.9, -8, z + 0.25], [-0.2, -8, z + 0.25], [-0.2, -11, z + 0.25], [0.6, -11, z + 0.25]], 0.06, 8, baja); j.pipa([[-3.2, -10.8, z + 0.2], [-3.2, -7.6, z + 0.2], [3.2, -7.6, z + 0.2]], 0.05, 8, baja)
      j.kotak(4.4, -10.6, z, 5.4, -9.2, z + 0.8, cat(0x5f8fb0, 0.4, B.polos), "b")
    }
  })
}

// ---------------------------------------------------------------- the four buildings
/** `atas`: ketinggian puncaknya; bawaannya sedikit di atas pita lantai tiga. */
type Tanam = Omit<Rimbun, "tolak"> & { readonly atas?: number }
export interface Kembar {
  readonly nama: string
  readonly nomor: string
  /** Warna huruf logam namanya. */
  readonly huruf: number
  /** Tulisan kecil di tepi pelat lantai dua. */
  readonly plang?: string
  /** Ujung yang menghadap sumbu kampus: 1 timur, −1 barat. */
  readonly muka: -1 | 1
  /** Arah naiknya tangga putih di ujung itu, dan bentang tempat undakan masuknya (v). */
  readonly naik: -1 | 1
  readonly masuk: readonly [number, number]
  /** Batu kolomnya: "siar" bersiar pucat di antara batu gelap (foto Labtek VII), "gelap" batu bulat yang siarnya sewarna dan teduh (foto Labtek VIII); di dua gedung barat siarnya sudah menghitam. */
  readonly batu?: "siar" | "gelap"
  /** Undakan masuk bersusun dua dengan bordes di antaranya. */
  readonly bordes?: boolean
  /** Sisi luarnya (bukan sisi taman): di sana ruang-ruang tangganya. */
  readonly luar: -1 | 1
  /** Dek yang menempel pada lantai dua di sisi taman: rentang u. */
  readonly dek: ReadonlyArray<readonly [number, number]>
  /** Kedalaman tanah di bawah lantai dasar, di ujung muka. */
  readonly kaki: number
  /** Ujung timurnya berdiri di atas halaman bawah: batur berhenti di u ini, di sisi selatan dan utara (halaman/timur.ts meneruskannya). */
  readonly gantung?: readonly [number, number]
  readonly mesin?: "kipas" | "tangki"
  /** Letak kotak AC yang terlihat di foto: di bawah jendela lantai tiga ujung muka (dari sudut kiri dilihat dari luar), dan di sayap lantai atas (dari tengahnya). */
  readonly ac?: { readonly muka: ReadonlyArray<number>; readonly sayapMuka: ReadonlyArray<number>; readonly sayapBelakang?: ReadonlyArray<number> }
  /** Lantai atas ujung belakangnya serambi terbuka tanpa kaca. */
  readonly serambi?: boolean
  /** Tanaman di kepala kolom: menurut letaknya (ujung muka dari sudut selatan ke utara, lalu sisi luar, sisi taman, ujung belakang). */
  readonly tanam: (di: "muka" | "luar" | "taman" | "belakang", ke: number, a: () => number) => Tanam | null
}

export function labtekKembar(t: Tukang, b: Building, o: Kembar) {
  const p = poros(b), a = seeded(b.id), taman = o.luar === 1 ? -1 : 1
  t.di(p.cx, p.cy, p.arah, -F)
  t.naungi(naunganTeritis(p.cx, p.cy, p.arah, t.alas - F, [
    { z: Z2, naik: 0, a: GX + 0.06, b: GY + 0.06, sisa: 0.6 }, { z: Z3, naik: 0, a: PX, b: PY, sisa: 0.55 }, { z: E3 - 0.14, naik: NAIK, a: U, b: V },
    { z: SAYAP.z - 0.14, naik: 0.55, a: SAYAP.A, b: SAYAP.B }, { z: TUBUH.z - 0.14, naik: 0.51, a: TUBUH.A, b: TUBUH.B }
  ]))
  const ring3 = kotakRing(-PX, -PY, PX, PY), j = t.kulit

  // ------------------------------------------------------------ ground floor: a plinth faced with split stone, a set-back core, an open bay at each end
  // slabs of slate a forearm wide between thin pale joints
  const batuKaki = cat(0x686a67, 0.45, B.batualam), ringKaki = kotakRing(-GX, -GY, GX, GY)
  j.poligon(ringKaki, F, lantaiAbu)
  ringKaki.forEach((q0, i) => { if (o.gantung && i === 1) return; const q1 = ringKaki[(i + 1) % 4]!, p0: Xy = o.gantung && i === 2 ? [o.gantung[1], q0[1]] : q0, p1: Xy = o.gantung && i === 0 ? [o.gantung[0], q1[1]] : q1, n = Math.round(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 6); j.kisi([F - 1.5, F].map((z) => Array.from({ length: n + 1 }, (_, k): V3 => [p0[0] + ((p1[0] - p0[0]) * k) / n, p0[1] + ((p1[1] - p0[1]) * k) / n, z])), batuKaki, false, 0.6) })
  // the columns stand in a strip of bare earth behind a low concrete edge; the lawn begins beyond it
  const semen = cat(0xa89d85, 0.75, B.beton), z0 = F - o.kaki
  t.tiapSisi(kotakRing(-52.3, -13.3, 52.3, 13.3), (L, i) => { if (!o.gantung) t.kulit.kotak(0, 0, z0 - 0.35, L, 0.14, z0 + 0.13, semen, "nk"); else if (i !== 1) t.kulit.kotak(i === 2 ? 52.3 - o.gantung[1] : 0, 0, z0 - 0.35, i === 0 ? 52.3 + o.gantung[0] : L, 0.14, z0 + 0.13, semen, "nk") })
  t.tiapSisi(kotakRing(-GX - 0.05, -GY - 0.05, GX + 0.05, GY + 0.05), (L) => j.kotak(0, 0, F - 0.09, L, 0.42, F + 0.012, cat(0xa8a092, 0.6, B.beton), "nk"))
  const IX = 45.15, IY = 8.9
  t.tiapSisi(kotakRing(-IX, -IY, IX, IY), (L, i) => {
    const panjang = i % 2 === 0, n = panjang ? 15 : 3, s = L / n, l: Array<Lubang> = []
    for (let k = 0; k < n; k++) {
      const x = k * s, u = a()
      if (u < 0.2) l.push({ a: x + 1.7, b: x + s - 1.7, z0: F, z1: F + 2.62, d: 0.12, kaca: { ...kaca, tirai: 0.05 }, kusen: { cat: hitam, l: 0.1, kolom: 2, baris: [0.4, 0.82] }, lt: F })
      else if (u < 0.88) l.push({ a: x + 0.9, b: x + s - 0.9, z0: F + 0.95, z1: F + 2.95, d: 0.12, kaca, kusen: { cat: hitam, l: 0.08, b: 0.05, kolom: 5, baris: [0.3, 0.66] }, lt: F })
    }
    t.dinding(0, L, F, Z2, teduh, l)
    // dark tiles up to the sills, white pilasters with the same dark foot
    let x0 = 0
    for (const q of [...l.filter((q) => q.z0 < F + 0.1), null]) { const x1 = q ? q.a : L; if (x1 - x0 > 0.1) j.kotak(x0, -0.025, F, x1, 0, F + 0.9, dado, "nk"); x0 = q ? q.b : L }
    for (let k = 0; k <= n; k++) {
      const x = Math.min(L - 0.33, Math.max(0.33, k * s)); j.kotak(x - 0.33, -0.36, F + 0.9, x + 0.33, 0, Z2, teduh, "nka"); j.kotak(x - 0.345, -0.375, F, x + 0.345, 0, F + 0.9, dado, "nk")
      if (k % 3 === 1 || !panjang) papanKayu(t, x, -0.36, F + 1.0, 0.33, 1.35)
    }
    // small notices pinned in a row under the windows
    for (const q of l) if (q.z0 > F + 0.5 && a() < 0.35) for (let k = 0; k < 7; k++) t.rinci.kotak(q.a + 0.25 + k * 0.52, -0.032, F + 0.5, q.a + 0.47 + k * 0.52, -0.025, F + 0.66, cat(0xd6d5cd, 0.3, B.polos), "nkatb")
  })
  // the slab of the second floor, open where the white stair comes up; beams under it, the wall set back behind the walkway
  const tg = o.muka > 0 ? o.naik : -o.naik, xa = tg * 3.4, xb = tg * 10.6, y0 = 3.9, y1 = 5.35, lubangTangga = ((): Array<Xy> => { const p = o.muka * (PX - y1 + 0.02), q = o.muka * (PX - y0 - 0.02), v0 = o.naik * 6.4, v1 = o.naik * 10.75; return kotakRing(Math.min(p, q), Math.min(v0, v1), Math.max(p, q), Math.max(v0, v1)) as Array<Xy> })()
  t.pelat(kotakRing(-GX, -GY, GX, GY), Z2, L2, lantaiAbu, putih, plafon, lubangTangga)
  t.tembok(lubangTangga, L2, L2 + 2.7, dalamPutih, true); j.poligon(lubangTangga, L2 + 2.7, plafon, true)
  t.tiapSisi(kotakRing(-GX - 0.06, -GY - 0.06, GX + 0.06, GY + 0.06), (L) => { j.kotak(0, 0, L2 - 0.12, L, 0.3, L2 + 0.05, putih, "nk"); for (let x = 1.5; x < L; x += 3) t.rinci.kotak(x - 0.05, -0.012, L2 - 0.02, x + 0.05, 0.06, L2 + 0.045, lubangGelap, "nk") })
  for (let k = 0; k <= 17; k++) { const u = -GX + k * M; for (const s of [-1, 1]) j.kotak(Math.min(GX - 0.15, Math.max(-GX + 0.15, u)) - 0.15, s > 0 ? IY : -GY + 0.1, Z2 - 0.34, Math.min(GX - 0.15, Math.max(-GX + 0.15, u)) + 0.15, s > 0 ? GY - 0.1 : -IY, Z2, plafon, "a") }
  for (const e of [-1, 1]) for (const v of [-6, 0, 6]) j.kotak(e > 0 ? IX : -GX + 0.1, v - 0.15, Z2 - 0.34, e > 0 ? GX - 0.1 : -IX, v + 0.15, Z2, plafon, "a")
  const QX = 47.7, QY = 9.3
  t.tiapSisi(kotakRing(-QX, -QY, QX, QY), (L, i) => {
    const panjang = i % 2 === 0, n = panjang ? 16 : 3, s = L / n, l: Array<Lubang> = [], bata: Array<[number, number]> = []
    for (let k = 0; k < n; k++) {
      const x = k * s, u = a()
      if (panjang) { l.push({ a: x + 0.8, b: x + 3.75, z0: L2 + 1.05, z1: L2 + 3.05, d: 0.12, kaca: { ...kaca, tirai: 0.35 }, kusen: { cat: hitam, l: 0.07, b: 0.045, kolom: 4, baris: [0.34, 0.68] }, lt: L2 }); if (u < 0.45) l.push({ a: x + 4.3, b: x + 5.25, z0: L2, z1: L2 + 2.2, d: 0.1, pintu: cat(0x55402f, 0.3, B.papan), kusen: { cat: hitam, l: 0.08 } }) }
      else { l.push({ a: x + 0.35, b: x + 2.75, z0: L2 + 1.0, z1: L2 + 3.1, d: 0.12, kaca, kusen: { cat: hitam, l: 0.08, b: 0.05, kolom: 3, baris: [0.6] }, lt: L2 }, { a: x + 3.0, b: x + 3.95, z0: L2, z1: L2 + 2.3, d: 0.1, pintu: cat(0x4b382b, 0.3, B.papan), kusen: { cat: hitam, l: 0.08 } }); bata.push([x + 4.1, x + s - 0.15]) }
    }
    t.dinding(0, L, L2, Z3, teduh, l)
    for (const [x0, x1] of bata) j.kotak(x0, -0.05, L2, x1, 0, Z3 - 0.5, bataCokelat, "nka")
    if (panjang) for (let k = 0; k < n; k++) if (a() < 0.34) t.ac((k + 0.8) * s, L2 + 0.12, -0.12, false)
  })
  // railing along the walkway, open where the decks over the garden join it
  t.tiapSisi(kotakRing(-GX + 0.12, -GY + 0.12, GX - 0.12, GY - 0.12), (L, i) => {
    const celah = i === (taman < 0 ? 0 : 2) ? o.dek.map(([p0, p1]): [number, number] => i === 0 ? [p0 + L / 2, p1 + L / 2] : [L / 2 - p1, L / 2 - p0]).sort((p0, p1) => p0[0] - p1[0]) : []
    let x0 = 0
    for (const [c0, c1] of [...celah, [L, L] as [number, number]]) { if (c0 - x0 > 0.6) t.terali([x0, 0, L2 + 0.04], [c0, 0, L2 + 0.04], 1.02, cat(0x55473f, 0.35, B.polos, 0.8, 0.1), 3, 1.95, 0.034, false); x0 = c1 }
  })

  // ------------------------------------------------------------ river-stone columns outside the plinth, plants on their heads
  const daunDinding = (x: number, y: number, z: number) => z > Z3 - 0.12 && Math.abs(x) < PX + 0.04 && Math.abs(y) < PY + 0.04 ? 1 : Math.abs(x) < PX - 1.3 && Math.abs(y) < PY - 1.3 ? 1 : Math.abs(x) < PX - 0.3 && Math.abs(y) < PY - 0.3 ? 0.5 : 0
  const kayuRambat = [cat(0x857b6b, 0.4, B.kulitkasar), cat(0x6f6658, 0.4, B.kulitkasar), cat(0x938977, 0.4, B.kulitkasar)], kayuBugenvil = [cat(0x73573f, 0.4, B.kulitkasar), cat(0x7d5c40, 0.4, B.kulitkasar)]
  const kolom = (u: number, v: number, sudut: boolean, di: "muka" | "luar" | "taman" | "belakang", ke: number) => {
    const r = sudut ? 0.71 : 0.63, w = [0x635d54, 0x6b655a, 0x5b564e][Math.floor(a() * 3)]!
    if (o.batu === "siar") t.kolomBatu(u, v, F - 1.5, Z3 - 0.02, r, r - 0.12, [0x7d7974, 0x86827c, 0x736f6a][Math.floor(a() * 3)]!, 1.9, B.batualam)
    else t.kolomBatu(u, v, F - 1.5, Z3 - 0.02, r, r - 0.12, o.batu ? [0x5f574a, 0x685f50, 0x564f43][Math.floor(a() * 3)]! : w, o.batu ? 1.6 : 1.9)
    // its twin stands a good metre further in, on the plinth, and carries the walkway; short rods for the climbers tie the two
    const lu = Math.abs(u) > GX - 0.5 ? Math.sign(u) : 0, lv = Math.abs(v) > GY - 0.5 ? Math.sign(v) : 0, m = lu && lv ? 0.75 : 0.62
    t.kolomBatu(u - lu * 1.15, v - lv * 1.15, F - 0.02, Z2, 0.4, 0.37, 0x57534c, 1.9)
    for (const z of [2.58, 2.9]) for (const e of [-1, 1]) for (const [c, d] of lu && lv ? [[lu, 0], [0, lv]] as const : [[lu, lv]] as const) { const px = u - c * 0.45 + d * e * (r + 0.02), py = v - d * 0.45 + c * e * (r + 0.02); t.rinci.balok([px - c * 1.05, py - d * 1.05, z + e * 0.03], [px + c * 1.05, py + d * 1.05, z + e * 0.03], 0.05, 0.05, cat(0x4b3f36, 0.4, B.polos), true) }
    const g = o.tanam(di, ke, a)
    if (!g) return
    t.rimbun(a, u + lu * m, v + lv * m, (g.atas ?? Z3 + 0.15) - g.naik, { ...g, tolak: daunDinding })
    // grey stems no thicker than two fingers, looping away from the stone near the ground
    for (let k = 0; k < (sudut ? 4 : 2 + Math.floor(a() * 2)); k++) t.lilitan(a, u, v, F - 0.65, Z3 - 1.6, r - 0.02, 0.014 + a() * (sudut ? 0.03 : 0.018), kayuRambat[k % 3]!, 0.1 + a() * 0.22)
    // where bougainvillea stands, stems as thick as an arm climb the stone
    if (di === "muka" && g.bunga && "larik" in g.bunga) for (let k = 0; k < 2; k++) t.lilitan(a, u, v, F - 0.65, Z3 - 1.2, r + 0.02, 0.06 + a() * 0.045, kayuBugenvil[k]!, 0.05)
  }
  const bagian = (u: number, v: number): "muka" | "luar" | "taman" | "belakang" => Math.abs(u) > GX - 0.5 ? (Math.sign(u) === o.muka ? "muka" : "belakang") : Math.sign(v) === o.luar ? "luar" : "taman"
  for (const s of [-1, 1]) {
    for (let k = 1; k < 17; k++) kolom(-GX + k * M, s * 12.38, false, bagian(0, s), k)
    for (let k = 0; k <= 4; k++) kolom(s * (k % 4 ? 51.36 : 51), k % 4 ? -GY + k * M : (k ? 12 : -12), k % 4 === 0, bagian(s * GX, 0), k)
  }
  // two rods from column to column with old stems wound round them
  const palang = (p0: Xy, p1: Xy) => { const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), n = Math.round(L / 0.5), x = (p1[0] - p0[0]) / L, y = (p1[1] - p0[1]) / L; for (const [d, z] of [[-0.42, 2.38], [0.3, 2.3]] as const) { const T = (s: number, r = 0, f = 0): V3 => [p0[0] + x * s - y * (d + r * Math.cos(f)), p0[1] + y * s + x * (d + r * Math.cos(f)), z + r * Math.sin(f)]; t.kulit.balok(T(0), T(L), 0.035, 0.035, cat(0x4b3f36, 0.4, B.polos), false); if (a() < 0.75) t.rinci.pipa(Array.from({ length: n + 1 }, (_, i) => T((i * L) / n, 0.05, i * 0.9)), 0.022, 5, kayuRambat[1]!, false) } }
  for (const s of [-1, 1]) { for (let k = 0; k < 17; k++) { const u = -GX + k * M; palang(s > 0 ? [u + M, 12.38] : [u, -12.38], s > 0 ? [u, 12.38] : [u + M, -12.38]) } for (let k = 0; k < 4; k++) { const v = -GY + k * M; palang(s > 0 ? [51.36, v] : [-51.36, v + M], s > 0 ? [51.36, v + M] : [-51.36, v]) } }

  // ------------------------------------------------------------ third floor: white band, two dark windows to a bay, stairs behind open bays
  t.pelat(ring3, Z3, Z3 + 0.01, plafon, putih, plafon)
  t.tiapSisi(ring3, (L, i) => {
    const panjang = i % 2 === 0, diMuka = i === (o.muka > 0 ? 1 : 3), n = panjang ? 17 : 4, luar = i === (o.luar < 0 ? 0 : 2), tangga = (k: number) => luar && TANGGA.has(i === 0 ? k : 16 - k), lubang: Array<Lubang> = [], jendela: Array<number> = []
    for (let k = 0; k < n; k++) {
      const x = D + k * M
      if (tangga(k)) lubang.push({ a: x + 0.32, b: x + M - 0.32, z0: L3 + 0.03, z1: 12.32, d: 0.02 })
      else for (const q of [0.29, 3.13]) { lubang.push({ a: x + q, b: x + q + 2.58, z0: A3, z1: P3, d: 0.17, kaca: { ...kaca, tirai: a() < 0.22 ? 0.5 : 0.1 }, lt: L3 }); jendela.push(x + q) }
    }
    t.dinding(0, L, Z3, 13.05, putih, lubang)
    for (const x of jendela) rangka(t, x, x + 2.58, A3, P3, 0.17, TINGGI, a, 0.26)
    if (diMuka) for (const x of o.ac?.muka ?? []) t.ac(x, 8.98)
    t.rinci.kotak(0, -0.004, L3 - 0.035, L, 0, L3, cat(0x9b978c, 0.8), "nkbt")
    for (let k = 0; k < n; k++) {
      const x = D + k * M
      if (tangga(k)) {
        const x0 = x + 0.32, x1 = x + M - 0.32, zl = L3 + 0.03, y = 2.7
        j.bidang([[x0, 0.02, zl], [x1, 0.02, zl], [x1, y, zl], [x0, y, zl]], lantaiAbu); j.bidang([[x0, y, zl], [x1, y, zl], [x1, y, 12.32], [x0, y, 12.32]], dalamPutih); j.bidang([[x0, y, 12.32], [x1, y, 12.32], [x1, 0.02, 12.32], [x0, 0.02, 12.32]], plafon)
        j.bidang([[x0, 0.02, zl], [x0, y, zl], [x0, y, 12.32], [x0, 0.02, 12.32]], dalamPutih); j.bidang([[x1, y, zl], [x1, 0.02, zl], [x1, 0.02, 12.32], [x1, y, 12.32]], dalamPutih)
        j.kotak(x0 + 0.7, y - 0.06, zl, x0 + 1.75, y, zl + 2.15, hitam, "nk"); t.terali([x0, 0.1, zl], [x1, 0.1, zl], 1.02, besi, 4, 1.3, 0.03, false)
        // the flight up to the top floor
        j.balok([x0 + 2.2, y - 0.75, zl], [x1, y - 0.75, zl + 2.9], 1.3, 0.24, dalamPutih, true)
      } else {
        // weep holes along the long sides only
        if (panjang) for (let q = 0.75; q < M - 0.5; q += 0.62) t.rinci.kotak(x + q - 0.04, -0.006, 8.87, x + q + 0.04, 0, 8.93, lubangGelap, "n")
        if (a() < (luar ? 0.42 : 0.28) && !(o.ac && diMuka)) { const q = x + (a() < 0.5 ? 0.95 : 4.7); t.ac(q, 8.98); if (a() < 0.45) t.ac(q + (q < x + 3 ? 0.95 : -0.95), 8.98) }
      }
    }
    for (let k = 0; k <= n; k++) { const x = D + k * M; sokong(t, k === 0 ? 0.42 : k === n ? L - 0.42 : x, { zn: 10.05, ze: E3, keluar: 2.14, zs: 12.95, turun: k === 0 && !panjang ? null : 7.9 }) }
  })

  // the lower roof: hipped planes that end against the cross-shaped top floor
  const zs = (e: number) => zTeritis(e), eh = V - SY
  for (const s of [-1, 1]) {
    lereng(t, [[-BX, s * V, E3], [BX, s * V, E3], [BX, s * BY, zs(V - BY)], [-BX, s * BY, zs(V - BY)]], atap)
    lereng(t, [[s * U, -SY, E3], [s * U, SY, E3], [s * SX, SY, zs(U - SX)], [s * SX, -SY, zs(U - SX)]], atap)
    for (const e of [-1, 1]) {
      lereng(t, [[e * BX, s * V, E3], [e * U, s * V, E3], [e * (U - eh), s * SY, zs(eh)], [e * BX, s * SY, zs(eh)]], atap)
      lereng(t, [[e * U, s * SY, E3], [e * U, s * V, E3], [e * (U - eh), s * SY, zs(eh)]], atap)
      j.balok([e * U, s * V, E3 + 0.05], [e * (U - eh * 0.86), s * (V - eh * 0.86), zs(eh * 0.86) + 0.05], 0.27, 0.1, lisPudar, false)
    }
  }
  t.tiapSisi(kotakRing(-U, -V, U, V), (L) => {
    const w = 2.2
    j.bidang([[w, w, zs(w) - 0.14], [L - w, w, zs(w) - 0.14], [L, 0, E3 - 0.14], [0, 0, E3 - 0.14]], bawahAtap)
    j.balok([0, 0, E3 - 0.06], [L, 0, E3 - 0.06], 0.15, 0.21, lis, true)
  })
  bawahTeritis(t, U, V, E3, [NAIK, NAIK], 2.14, (_, L) => [[0.2, L - 0.2]])

  // ------------------------------------------------------------ top floor: a cross in plan
  const T4 = { zn: 14.7, ze: TUBUH.z, keluar: 2.34, zs: 17.0, turun: 13.72, rentang: 1.6 }, S4 = { zn: 14.42, ze: SAYAP.z, keluar: 2.4, zs: 16.75, turun: 13.72, rentang: 1.5 }
  t.tiapSisi(kotakRing(-BX, -BY, BX, BY), (L, i) => {
    if (i % 2) {
      const w = BY - SY
      for (const [x0, x1, sx] of [[0, w, 0.32], [L - w, L, L - 0.32]] as const) { t.dinding(x0, x1, 13.3, 17.25, krem); sokong(t, sx, { ...T4, turun: null }) }
      return
    }
    const luar = i === (o.luar < 0 ? 0 : 2), lubang: Array<Lubang> = [], jendela: Array<number> = []
    for (let k = 0; k < 15; k++) {
      if (luar && TANGGA.has(i === 0 ? k + 1 : 15 - k)) continue
      for (const q of [0.31, 3.11]) { lubang.push({ a: k * M + q, b: k * M + q + 2.55, z0: A4, z1: P4, d: 0.15, kaca: { ...kaca, tirai: a() < 0.22 ? 0.5 : 0.1 }, lt: 13.1 }); jendela.push(k * M + q) }
    }
    t.dinding(0, L, 13.3, 17.25, krem, lubang)
    for (const x of jendela) rangka(t, x, x + 2.55, A4, P4, 0.15, RENDAH, a)
    for (let k = 0; k < 15; k++) {
      if (luar && TANGGA.has(i === 0 ? k + 1 : 15 - k)) panelRoster(t, k * M + 1.3, k * M + 4.7, 14.25, 15.55)
      else if (a() < 0.4) { const x = k * M + (a() < 0.5 ? 1 : 5); t.ac(x, A4 - 0.12); if (a() < 0.4) t.ac(x < k * M + 3 ? x + 1.1 : x - 1.1, A4 - 0.12) }
    }
    for (let k = 0; k <= 15; k++) sokong(t, Math.min(L - 0.35, Math.max(0.35, k * M - 0.03)), T4)
  })
  for (const e of [-1, 1] as const) t.dalam(e * SX, 0, e > 0 ? Math.PI / 2 : -Math.PI / 2, 0, () => {
    // seen from outside the end: x across the building
    const buka = o.serambi === true && e !== o.muka, l: Array<Lubang> = [-6, 0].map((x) => buka ? { a: x + 0.36, b: x + 5.64, z0: 13.75, z1: 16.05, d: 0.3 } : { a: x + 0.42, b: x + 5.58, z0: A4, z1: P4, d: 0.16, kaca, lt: 13.1 })
    t.dinding(-SY, SY, 13.3, 16.95, krem, l)
    if (buka) {
      const y = SX - BX
      j.bidang([[-SY + 0.2, y, 13.4], [SY - 0.2, y, 13.4], [SY - 0.2, y, 16.3], [-SY + 0.2, y, 16.3]], dalamPutih); j.bidang([[-SY + 0.2, y, 16.2], [SY - 0.2, y, 16.2], [SY - 0.2, 0.1, 16.2], [-SY + 0.2, 0.1, 16.2]], putih); j.bidang([[-SY + 0.2, 0.1, 13.45], [SY - 0.2, 0.1, 13.45], [SY - 0.2, y, 13.45], [-SY + 0.2, y, 13.45]], lantaiAbu)
      for (const s of [-1, 1]) { const q: Array<V3> = [[s * (SY - 0.2), y, 13.4], [s * (SY - 0.2), 0.1, 13.4], [s * (SY - 0.2), 0.1, 16.2], [s * (SY - 0.2), y, 16.2]]; j.bidang(s > 0 ? q : q.reverse(), dalamPutih) }
      for (const x of [-3, 0, 3]) j.kotak(x - 0.14, 0.3, 15.9, x + 0.14, y, 16.2, putih, "nsa")
      for (const x of [-4.4, 1.6]) j.kotak(x, y - 0.06, 13.45, x + 1.1, y, 15.6, hitam, "nk")
      for (const x of [-6, 0]) t.terali([x + 0.36, 0.12, 13.75], [x + 5.64, 0.12, 13.75], 0.72, cat(0x2f2c2a, 0.3, B.polos), 3, 1.3, 0.03, false)
    } else for (const q of l) rangka(t, q.a, q.b, q.z0, q.z1, 0.16, LEBAR, a)
    for (const x of [-SY + 0.35, 0, SY - 0.35]) { j.kotak(x - 0.35, -0.035, 13.4, x + 0.35, 0, 16.9, krem, "nk"); sokong(t, x, S4) }
    const pasti = o.ac ? (e === o.muka ? o.ac.sayapMuka : o.ac.sayapBelakang) : undefined
    if (pasti) for (const x of pasti) t.ac(x, A4 - 0.1)
    else if (!buka) for (const x of [-4.8, -1.6, 4.4]) if (a() < 0.6) t.ac(x, A4 - 0.1)
    // the flanks of the wing, one window and the unit on its bracket
    for (const s of [-1, 1]) t.dalam(s * SY, s > 0 ? 0 : SX - BX, s > 0 ? Math.PI / 2 : -Math.PI / 2, 0, () => {
      const L = SX - BX, x = s > 0 ? 0.45 : L - 3.05
      t.dinding(0, L, 13.3, 16.95, krem, [{ a: x, b: x + 2.6, z0: A4 + 0.1, z1: P4, d: 0.14, kaca, lt: 13.1 }]); rangka(t, x, x + 2.6, A4 + 0.1, P4, 0.14, RENDAH, a)
      if (a() < 0.7) t.ac(s > 0 ? 3.6 : 1.1, 14.9); sokong(t, s > 0 ? 0.32 : L - 0.32, { ...S4, keluar: 2.2, turun: null })
    })
  })

  // the roofs: a higher one over the body, a lower one that reaches out past it at both ends
  gunungan(t, { ...TUBUH, atap, lis, pinggul: [lisPudar, 0.27], plafon: plafonTanduk, ...(o.mesin ? { lubang: { s: taman, u0: 15 - 6.1, u1: 15 + 6.1, v0: 7.2, v1: 11.9 } } : {}) })
  gunungan(t, { ...SAYAP, atap, lis, pinggul: [lisPudar, 0.27], plafon: plafonTanduk })
  const nk = (g: { readonly z: number; readonly tekuk: readonly [number, number, number] }): readonly [number, number] => [(g.tekuk[2] - g.z) / g.tekuk[1], (g.tekuk[2] - g.z) / g.tekuk[0]]
  bawahTeritis(t, TUBUH.A, TUBUH.B, TUBUH.z, nk(TUBUH), 2.32, (i, L) => i % 2 ? [[0.2, TUBUH.B - SAYAP.B + 0.6], [L - (TUBUH.B - SAYAP.B) - 0.6, L - 0.2]] : [[0.2, L - 0.2]])
  bawahTeritis(t, SAYAP.A, SAYAP.B, SAYAP.z, nk(SAYAP), 2.25, (i, L) => i % 2 ? [[0.2, L - 0.2]] : [[0.2, SAYAP.A - TUBUH.A + 1.6], [L - (SAYAP.A - TUBUH.A) - 1.6, L - 0.2]])
  if (o.mesin) ceruk(t, taman, 15, o.mesin)
  for (const s of [-1, 1] as const) for (const u of [-15, 15]) lubangAngin(t, s, u)
  // lightning rods along the ridges, a few turbine vents beside them
  for (let u = -36; u <= 36; u += 3) t.rinci.silinder(u, 0, TUBUH.puncak, TUBUH.puncak + 0.42, 0.014, 0.006, 5, cat(0x7d7f80, 0.3, B.polos, 0.5, 0.6), false)
  for (const u of [-34.5, -23.5, 1.2]) { const z = lerengTubuh(0.55), baja = cat(0xb9bdbd, 0.4, B.polos, 0.45, 0.6); j.silinder(u, -0.55, z - 0.2, z + 0.34, 0.17, 0.17, 12, baja, false); j.silinder(u, -0.55, z + 0.34, z + 0.5, 0.2, 0.3, 14, baja, false); j.silinder(u, -0.55, z + 0.5, z + 0.74, 0.3, 0.12, 14, baja) }

  // ------------------------------------------------------------ the end that faces the axis: names, steps and the white stair
  t.dalam(o.muka * PX, 0, o.muka > 0 ? Math.PI / 2 : -Math.PI / 2, 0, () => {
    const x = o.muka > 0 ? -3 : 3, h = cat(o.huruf, 0.2, B.polos, 0.55, 0.45)
    tulis(j, "GEDUNG", x, 8.95, 0.34, h, { font: "serif", rata: "tengah", tebal: 0.05 }); tulis(j, o.nama, x, 8.31, 0.36, h, { font: "serif", rata: "tengah", tebal: 0.05 })
    if (o.plang) tulis(j, o.plang, o.muka > 0 ? 3 : -3, Z2 + 0.16, 0.34, cat(0x2b2a29, 0.2, B.polos, 0.8), { font: "serif", rata: "tengah", tebal: 0.03, y: 0.1 })
    // steps up to the plinth; at Labtek VIII two flights with a landing between them
    const [v0, v1] = o.masuk, x0 = o.muka > 0 ? v0 : -v1, x1 = o.muka > 0 ? v1 : -v0, anak = cat(o.bordes ? 0x5d584e : 0x7f7a70, 0.55, B.beton), batu = batuKaki
    const undak = (p0: number, p1: number, y: number, z: number, n: number, naik: number) => { for (let k = 0; k < n; k++) j.kotak(p0, y - (k + 1) * 0.35, z - (k + 1) * naik - 0.45, p1, y - k * 0.35 + 0.02, z - (k + 1) * naik, anak, "nk") }
    if (o.bordes) {
      undak(x0, x1, 0.17, F, 2, 0.125); j.kotak(x0 - 0.1, -2.78, F - 1.2, x1 + 0.1, -0.5, F - 0.375, anak, "nk")
      const m = 5, h = (o.kaki - 0.375) / m; undak(x0 + 0.15, x1 - 0.75, -2.76, F - 0.375, m - 1, h)
    } else {
      const n = Math.max(2, Math.round(o.kaki / 0.14)); undak(x0, x1, 0.17, F, n - 1, o.kaki / n)
      for (const q of [x0 - 0.34, x1 + 0.02]) j.kotak(q, 0.17 - (n - 0.4) * 0.35, F - o.kaki - 0.5, q + 0.32, 0.2, F - o.kaki * 0.35, batu, "nk")
    }
    // the white stair to the second floor behind the open bay: solid parapets, a pierced triangle and a short wall under it
    const s = tg, naik = (L2 - F) / Math.abs(xb - xa), Z = (q: number) => F + Math.abs(q - xa) * naik, m = 27, mukaPutih = cat(0xbdb9ae, 0.45)
    const prisma = (p: ReadonlyArray<readonly [number, number]>, ya: number, yb: number, c: Cat) => {
      const r = s > 0 ? p : [...p].reverse()
      j.bidang(r.map(([x, z]): V3 => [x, ya, z]), c); j.bidang([...r].reverse().map(([x, z]): V3 => [x, yb, z]), c)
      for (let i = 0; i < r.length; i++) { const [px, pz] = r[i]!, [qx, qz] = r[(i + 1) % r.length]!; j.bidang([[px, yb, pz], [qx, yb, qz], [qx, ya, qz], [px, ya, pz]], c) }
    }
    for (const y of [y0, y1 - 0.12]) prisma([[xa, F], [xa + s * 0.43, F], [xb, Z(xb) - 0.28], [xb, Z(xb) + 0.95], [xa, F + 0.95]], y, y + 0.12, mukaPutih)
    j.balok([xa + s * 0.3, (y0 + y1) / 2, Z(xa + s * 0.3) - 0.16], [xb, (y0 + y1) / 2, Z(xb) - 0.16], y1 - y0 - 0.24, 0.22, mukaPutih, true)
    for (let k = 0; k < m; k++) { const q = xa + ((xb - xa) * (k + 0.5)) / m; t.kulit.kotak(q - 0.135, y0 + 0.12, Z(q) - 0.12, q + 0.135, y1 - 0.12, Z(q) + 0.085, lantaiAbu, "nk") }
    const bawahTangga = (q: number) => Z(q) - 0.33, r0 = xa + s * 0.62, r1 = xa + s * 2.15
    t.dalam(0, y0 + 0.08, 0, 0, () => {
      const n = 8, k = (z: number) => r0 + (r1 - r0) * Math.min(1, (z - F) / (bawahTangga(r1) - F))
      j.bidang((s > 0 ? [[r0, 0.05, F], [r1, 0.05, F], [r1, 0.05, bawahTangga(r1)]] : [[r1, 0.05, F], [r0, 0.05, F], [r1, 0.05, bawahTangga(r1)]]) as Array<V3>, lubangGelap)
      for (let i = 1; i <= n; i++) { const q = r0 + ((r1 - r0) * i) / n; t.kulit.kotak(q - 0.03, -0.02, F, q + 0.03, 0.045, bawahTangga(q) + 0.05, roster, "nka") }
      for (let z = F + 0.03; z < bawahTangga(r1); z += 0.19) t.kulit.kotak(Math.min(k(z), r1), -0.016, z - 0.03, Math.max(k(z), r1), 0.045, z + 0.03, roster, "nbt")
    })
    const w1 = xa + s * 3.5; prisma([[r1, F], [w1, F], [w1, bawahTangga(w1)], [r1, bawahTangga(r1)]], y0 + 0.05, y0 + 0.2, mukaPutih)
    for (const [q, z, w] of [[0.2, 1.42, 0x1f5fa8], [0.72, 1.42, 0x1b4f96], [0.72, 0.9, 0xd9dad4]] as const) { const c = r1 + s * (q + 0.24); t.rinci.kotak(c - 0.22, y0 + 0.035, F + z, c + 0.22, y0 + 0.05, F + z + 0.46, cat(w, 0.25, B.polos, 0.6), "nk") }
    // boards on the wall behind, a red hydrant box between them
    for (const q of [-s * 1.2, -s * 5.2]) papanKayu(t, q, 6.02, F + 1.0, 0.46, 1.3)
    j.kotak(-s * 3.1 - 0.32, 5.76, F + 0.35, -s * 3.1 + 0.32, 6.02, F + 1.2, cat(0x9b2622, 0.35, B.polos, 0.7), "n"); tulis(t.rinci, "HYDRANT", -s * 3.1, F + 0.98, 0.075, cat(0xe8e6de, 0.2, B.polos), { rata: "tengah", tebal: 0, y: 5.757 })
  })
}

// ---------------------------------------------------------------- what grows on each of them
const ZAITUN = [0x3b4021, 0x434729, 0x353a20, 0x4b4929, 0x393d23], HIJAU = [0x394b20, 0x445828, 0x32441e, 0x4e5d2a], HIJAU_TUA = [0x343f27, 0x3c482c, 0x2e3722, 0x454c30], HIJAU_MUDA = [0x6b8531, 0x7a8f38, 0x546c2e, 0x607932], CAMPUR = [0x4b552c, 0x574f33, 0x414b2b, 0x594d37, 0x48512b], KERING = [0x5f5538, 0x665a3c, 0x504a33, 0x4d5031], PUCUK = [0x5f6b25, 0x6d772c, 0x525f22, 0x7a7c33]
/** Bugenvil magenta: bunganya kecil, berderet di sepanjang untaian. */
const MAGENTA = { lapis: "kongea", w: [0xb8247f, 0x9c1c69, 0xc93690, 0x83194f], kadar: 0.4, larik: true, s: 0.1 } as const, UNGU = { lapis: "kongea", w: [0xa27489, 0x93677b, 0xb38994, 0x845d6e, 0x9c737d], kadar: 2.1, s: 0.62, rata: true } as const, MERAH_MUDA = { lapis: "kongea", w: [0xc79299, 0xb97f88, 0xa86d77, 0xcfa3a1], kadar: 1.25 } as const, API = { lapis: "flamboyan", w: [0xffffff], kadar: 0.012, larik: true } as const
const topi = (a: () => number, r: number, daun: ReadonlyArray<number>, x: Partial<Tanam> = {}): Tanam => ({ r: r * (0.92 + a() * 0.16), naik: 1.45 + a() * 0.25, turun: 3.6 + a() * 0.8, leher: 0.52, daun, ...x })
/** Topi tirai rambat di sisi-sisi panjang: hijau serambut yang bagian bawahnya kering; di sisi luar berbunga api jingga. */
const sisi = (a: () => number, api: boolean): Tanam | null => a() < 0.06 ? null : topi(a, 2.0, a() < 0.4 ? CAMPUR : HIJAU_TUA, { kering: KERING, jenis: "tirai", ...(api && a() < 0.7 ? { bunga: API } : {}) })

export const LABTEK_V: Kembar = {
  nama: "BENNY SUBIANTO", nomor: "V", huruf: 0x6e6258, plang: "LABTEK V", muka: 1, naik: -1, masuk: [-10.6, -6.9], luar: -1, dek: [[45.3, 49.6], [-20.8, -16.5]], kaki: 0.68, serambi: true,
  tanam: (di, ke, a) => di === "muka" ? topi(a, [3.5, 2.75, 2.9, 3.1, 3][ke]!, ZAITUN, { atas: [10.7, 10.2, 10.3, 10.2, 10.4][ke]!, naik: ke ? 1.75 : 2.05, turun: [7, 5.7, 6.4, 6.8, 6.9][ke]!, leher: 0.62, campur: "lonjong", kadarCampur: 0.5, pucuk: PUCUK, liar: 2.6, bunga: { ...MAGENTA, kadar: ke ? 0.7 : 0.45 } }) : di === "luar" ? topi(a, 1.95, a() < 0.35 ? CAMPUR : HIJAU_TUA, { atas: 7.75 + a() * 0.5, naik: 1.25, turun: 1.5 + a() * 1.9, leher: 0.3, liar: 1.8 }) : sisi(a, false)
}
export const LABTEK_VI: Kembar = {
  nama: "T.P. RACHMAT", nomor: "VI", huruf: 0x4f4139, plang: "TEKNIK KELAUTAN", muka: 1, naik: 1, masuk: [0.9, 5.1], luar: 1, dek: [[46.6, 50.7], [-19.7, -15.5]], kaki: 0.42, ac: { muka: [11.2, 12.55, 17.3], sayapMuka: [3.4] },
  tanam: (di, ke, a) => di === "muka" ? (ke === 0 ? topi(a, 3.5, [...ZAITUN, 0x50472a], { atas: 8.95, naik: 1.9, turun: 7, campur: "lonjong", kadarCampur: 0.5, pucuk: PUCUK, liar: 2.4, bunga: { ...MAGENTA, kadar: 0.6 }, leher: 0.74 }) : ke === 1 ? topi(a, 1.75, [0x52682a, 0x5f7630, 0x455a26], { atas: 8.4, naik: 1.3, turun: 4.5, campur: "lonjong" }) : ke === 2 ? topi(a, 2.5, [0x5a6a2c, 0x6b6a30, 0x7d5733, 0x6b4a30, 0x4b5a28], { naik: 1.35, turun: 2.6, campur: "lonjong", bunga: { ...MERAH_MUDA, kadar: 0.14 } }) : ke === 3 ? topi(a, 2.3, HIJAU_TUA, { naik: 1.25, turun: 1.4 }) : topi(a, 2.4, HIJAU_TUA)) : sisi(a, di === "luar")
}
export const LABTEK_VII: Kembar = {
  nama: "YUSUF PANIGORO", nomor: "VII", huruf: 0x5b4c46, plang: "LABTEK VII", muka: -1, naik: 1, masuk: [0.9, 5.1], luar: 1, dek: [[-49.8, -46.1], [15.9, 20]], gantung: [46.65, 46.65], kaki: 0.68, batu: "siar", mesin: "kipas", ac: { muka: [], sayapMuka: [-5.7] },
  tanam: (di, ke, a) => di === "muka" ? (ke === 0 ? topi(a, 3.3, HIJAU_TUA, { atas: 8.6, naik: 1.75, turun: 3.6, bunga: MERAH_MUDA, leher: 0.72 }) : topi(a, 2.25, HIJAU_TUA, { atas: 8.2 + a() * 0.3, naik: 1.45, turun: 3.4 })) : sisi(a, di === "luar")
}
export const LABTEK_VIII: Kembar = {
  nama: "ACHMAD BAKRIE", nomor: "VIII", huruf: 0x9b9a96, plang: "LABTEK VIII", muka: -1, naik: -1, masuk: [-11, -6.9], bordes: true, luar: -1, dek: [[-49.9, -46.2], [16.3, 20.3]], gantung: [24.05, 45.15], kaki: 0.96, batu: "gelap", mesin: "tangki", ac: { muka: [8.4, 9.4], sayapMuka: [], sayapBelakang: [-4.7, -2.4, -1.45, 4.5] },
  tanam: (di, ke, a) => di === "muka" ? (ke === 0 ? topi(a, 3.45, HIJAU_TUA, { turun: 5.4, bunga: UNGU, leher: 0.42 }) : ke === 1 ? topi(a, 2.7, HIJAU_TUA, { turun: 4.6, leher: 0.4, bunga: { ...UNGU, kadar: 1.6 } }) : ke === 2 ? topi(a, 2.5, HIJAU_TUA, { turun: 4.6, bunga: { ...UNGU, kadar: 0.45 } }) : ke === 3 ? topi(a, 2.6, HIJAU_MUDA, { turun: 4.6, kering: KERING }) : topi(a, 2.9, HIJAU, { turun: 5, bunga: { ...MERAH_MUDA, kadar: 1.2 } })) : sisi(a, di === "luar")
}
