/**
 * Tribun batu di sekeliling lapangan di selatan kedua Campus Center: lima tingkat balok batu yang sudah berlumut, tembok putih
 * di belakangnya, pipi miring di ujungnya, dua gapura putih di sisi barat, dan teras rumput dengan tembok batu yang membelok.
 *
 * Ukurannya dari foto A2613-ITB-Lapangan_basket, CC_barat dan Boulevard yang kameranya sudah dipecahkan. Bingkainya alun-alun
 * (alun.ts): x = u ke timur, y = v ke utara, z tinggi di atas lapangan.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { ALUN, KAKI_TRIBUN, rumputAlun, rumputBarat, TANGGA_TRIBUN, TRIBUN } from "../alun.ts"
import { B, type Cat, type Tukang, type V3 } from "../gedung/tukang.ts"
import type { Jaring } from "../jaring.ts"
import { HIJAU } from "../lapis.ts"
import type { Lahan } from "./lahan.ts"

const { dalam: D, naik: H, n: N } = TRIBUN
/** Tinggi muka teras atas, dan puncak tembok putih di belakang tribun. */
const ATAS = H * N, PUNCAK = 2.95
export const putihTua: Cat = { b: B.plester, w: 0xdcdad1, k: 0.62 }
const abuKasar: Cat = { b: B.plester, w: 0xa9a598, k: 0.8, r: 1.05 }, celah: Cat = { b: B.batubelah, w: 0x2c2822, k: 0.8, r: 1.3 }, lumut: Cat = { b: B.tanah, w: 0x3c3d26, k: 0.6, r: 1.3 }
const BATU = [0x8d8270, 0x958a77, 0x857a69, 0x9b907d, 0x7e7464, 0x8a806f, 0x746b5d, 0xa09583] as const, NODA = [0x5e574c, 0x686054, 0x575146] as const
const pilih = <T>(a: () => number, w: ReadonlyArray<T>): T => w[Math.floor(a() * w.length)]!
/** Bingkai alun-alun, tingginya dihitung dari muka lapangan. */
export const alun = (l: Lahan): Tukang => l.t.di(ALUN.x, ALUN.y, ALUN.arah, ALUN.alas)

type Ruas = ReadonlyArray<readonly [number, number]>
/**
 * Undakan batu di bingkai setempat: x sepanjang tribun, kaki tingkat terbawah di y = 0, naik ke +y. `ruas(i, c)`: bagian-bagian
 * yang dibangun di tingkat i untuk lapis balok bawah (c = 0), lapis atas (1) dan papan duduknya (2).
 */
function undakanBatu(t: Tukang, a: () => number, ruas: (i: number, c: 0 | 1 | 2) => Ruas, akhir = 0.25) {
  const j = t.kulit, f = a() * 9, noda = (x: number, i: number) => Math.sin(x * 0.55 + f + i * 0.4) * 0.5 + Math.sin(x * 1.37 + f * 2 - i) * 0.32 + Math.sin(x * 3.1 + i * 2.2) * 0.18
  const cat = (x: number, i: number): Cat => { const n = noda(x, i) + (a() - 0.5) * 0.5; return { b: B.beton, w: n > 0.5 ? pilih(a, NODA) : pilih(a, BATU), k: 0.72 + a() * 0.22, r: 1.1 } }
  const potong = (p: number, q: number, l0: number, l1: number, isi: (x0: number, x1: number) => void) => { let x = p; while (x < q - 0.02) { let e = x + l0 + a() * (l1 - l0); if (e > q - l0 * 0.6) e = q; isi(x + 0.006, e - 0.006); x = e } }
  for (let i = 0; i < N; i++) {
    const y = i * D, z = i * H, dalamnya = i === N - 1 ? akhir : D
    for (const c of [0, 1] as const) for (const [p, q] of ruas(i, c)) {
      const z0 = z + (c ? H / 2 : -0.12), z1 = z + (c ? H - 0.05 : H / 2)
      j.bidang([[p, y + 0.03, z0], [q, y + 0.03, z0], [q, y + 0.03, z1], [p, y + 0.03, z1]], celah)
      potong(p, q, 0.5, 1.05, (x0, x1) => { const m = y + (a() - 0.4) * 0.022; j.bidang([[x0, m, z0 + 0.005], [x1, m, z0 + 0.005], [x1, m, z1 - 0.006], [x0, m, z1 - 0.006]], cat((x0 + x1) / 2, i)) })
    }
    for (const [p, q] of ruas(i, 2)) {
      const zt = z + H
      j.bidang([[p, y, zt - 0.012], [q, y, zt - 0.012], [q, y + dalamnya + 0.02, zt - 0.012], [p, y + dalamnya + 0.02, zt - 0.012]], i % 2 ? lumut : celah)
      // the seat slabs jut a little over the blocks: their edge draws the dark line under every tier
      const baris = dalamnya > 0.5 ? [[-0.028, dalamnya * 0.52], [dalamnya * 0.52, dalamnya]] : [[-0.028, dalamnya]]
      baris.forEach(([v0, v1], b) => potong(p, q, 0.55, 1.15, (x0, x1) => {
        const h = zt + (a() - 0.5) * 0.008, w = cat((x0 + x1) / 2, i + 3)
        j.bidang([[x0, y + v0! + 0.005, h], [x1, y + v0! + 0.005, h], [x1, y + v1! - 0.005, h], [x0, y + v1! - 0.005, h]], w)
        if (b === 0) { j.bidang([[x0, y + v0!, zt - 0.055], [x1, y + v0!, zt - 0.055], [x1, y + v0!, h], [x0, y + v0!, h]], w); j.bidang([[x0, y + 0.02, zt - 0.055], [x1, y + 0.02, zt - 0.055], [x1, y + v0!, zt - 0.055], [x0, y + v0!, zt - 0.055]], celah) }
      }))
    }
  }
}
/** Ujung tribun yang terbuka: lapis balok bawah tiap tingkat menjorok 0,6 m di depan lapis atasnya. `s`: arah luar ujungnya. */
function ujungBergigi(t: Tukang, a: () => number, x: number, s: 1 | -1, belakang: number, akhir = 0.25) {
  const j = t.kulit, muka = (X: number, y0: number, y1: number, z0: number, z1: number, c: Cat) => j.bidang(s < 0 ? [[X, y1, z0], [X, y0, z0], [X, y0, z1], [X, y1, z1]] : [[X, y0, z0], [X, y1, z0], [X, y1, z1], [X, y0, z1]], c)
  for (let i = 0; i < N; i++) {
    const y0 = i * D, y1 = y0 + (i === N - 1 ? akhir : D), z = i * H, c = (): Cat => ({ b: B.beton, w: pilih(a, i % 2 ? BATU : NODA), k: 0.85, r: 1.1 }), X = x + s * 0.6
    muka(X, y0, y1, -0.3, z + H / 2, c()); muka(x, y0, y1, z + H / 2, z + H, c())
    const p = Math.min(x, X), q = Math.max(x, X); j.bidang([[p, y0, z + H / 2], [q, y0, z + H / 2], [q, y1, z + H / 2], [p, y1, z + H / 2]], c())
  }
  if (belakang > 0) muka(x, (N - 1) * D + akhir, (N - 1) * D + akhir + belakang, -0.3, ATAS, { b: B.batubelah, w: 0x6f675a, k: 0.8 })
}

/** Irisan tegak setebal x0…x1 dengan profil (y, z), berlawanan arah jarum jam dilihat dari +x. */
export function irisan(j: Jaring, x0: number, x1: number, p: ReadonlyArray<readonly [number, number]>, cat: Cat, atas: Cat = cat) {
  j.bidang(p.map(([y, z]): V3 => [x1, y, z]), cat); j.bidang([...p].reverse().map(([y, z]): V3 => [x0, y, z]), cat)
  for (let i = 0; i < p.length; i++) { const a = p[i]!, b = p[(i + 1) % p.length]!; if (i === 0) continue; j.bidang([[x1, a[0], a[1]], [x0, a[0], a[1]], [x0, b[0], b[1]], [x1, b[0], b[1]]], Math.abs(b[0] - a[0]) > 0.02 ? atas : cat) }
}
/** Lelehan jamur di muka tembok putih yang menghadap −y: garis-garis kelabu dari bibir atasnya. */
export function lelehan(t: Tukang, a: () => number, x0: number, x1: number, y: number, z: number, rapat = 1.6, w = 0xaaa698) {
  for (let i = 0; i < (x1 - x0) * rapat; i++) { const x = x0 + a() * (x1 - x0 - 0.1), l = 0.03 + a() * a() * 0.16, h = 0.08 + a() * a() * 0.6; t.rinci.bidang([[x + l * 0.3, y - 0.003, z - h], [x + l * 0.7, y - 0.003, z - h], [x + l, y - 0.003, z], [x, y - 0.003, z]], { b: B.beton, w, k: 0.9, r: 1.1 }) }
}

/** Tembok putih di belakang tribun: dari teras ia hanya setinggi pinggang; bibirnya kelabu berjamur. */
function tembokBelakang(t: Tukang, a: () => number, x0: number, x1: number, v: number) {
  const j = t.kulit, y0 = v - TRIBUN.tebal
  j.kotak(x0, y0, -0.2, x1, v, PUNCAK - 0.02, putihTua, "ka"); j.kotak(x0 - 0.01, y0 - 0.012, PUNCAK - 0.03, x1 + 0.01, v + 0.012, PUNCAK, { b: B.beton, w: 0xb7b2a5, k: 0.95 }, "k")
  t.dalam(x0, y0, 0, 0, () => lelehan(t, a, 0, x1 - x0, 0, PUNCAK - 0.03, 2.2)); t.dalam(x1, v, Math.PI, 0, () => lelehan(t, a, 0, x1 - x0, 0, PUNCAK - 0.03, 1.6))
}

/** Pipi gapura: kaki tegak 0,72 m, naik miring, lalu datar sampai tembok belakang. Profilnya di bidang y–z. */
const pipi = (y0: number, y1: number): Array<readonly [number, number]> => [[y0, -0.2], [y1, -0.2], [y1, PUNCAK], [y0 + 2.72, PUNCAK], [y0, 0.72]]
const bibirPipi: Cat = { b: B.plester, w: 0xe9e8e2, k: 0.4 }

export function tribun(l: Lahan) {
  const a = seeded(711), W0 = TRIBUN.uBarat, K = KAKI_TRIBUN, T = TANGGA_TRIBUN, g0 = -T.u1 - 0.35, g1 = -T.u0 + 0.35, dalamBarat = TRIBUN.vBarat - TRIBUN.tebal - TRIBUN.landas, dalamTimur = TRIBUN.vTimur - TRIBUN.tebal - TRIBUN.landas
  // ------------------------------------------------ the northern tribunes, facing south
  let t = alun(l)
  t.dalam(0, K, 0, 0, () => {
    undakanBatu(t, a, (i, c) => [[-W0 - D * (c === 2 ? i + 1 : i), g0], [g1, -TRIBUN.u0 - 0.25]], dalamBarat)
    undakanBatu(t, a, (_, c) => [[TRIBUN.u0 + 0.25, TRIBUN.uTimur + (c === 0 ? 0.6 : 0)]], dalamTimur)
    ujungBergigi(t, a, TRIBUN.uTimur, 1, 0, dalamTimur)
  })
  tembokBelakang(t, a, -W0 - 0.8, g0, TRIBUN.vBarat); tembokBelakang(t, a, g1, -TRIBUN.u0, TRIBUN.vBarat); tembokBelakang(t, a, TRIBUN.u0, TRIBUN.uTimur + 0.3, TRIBUN.vTimur)
  // the sloping cheeks at the inner ends: rough grey plaster on the west, warmer white on the east
  irisan(t.kulit, -TRIBUN.u0 - 0.25, -TRIBUN.u0, [[-29.45, -0.25], [TRIBUN.vBarat, -0.25], [TRIBUN.vBarat, PUNCAK], [-26.4, PUNCAK], [-29.45, 0.99]], abuKasar, { ...abuKasar, w: 0x8d8a7e })
  irisan(t.kulit, TRIBUN.u0, TRIBUN.u0 + 0.25, [[-28.98, -0.25], [TRIBUN.vTimur, -0.25], [TRIBUN.vTimur, PUNCAK + 0.02], [-25.4, PUNCAK + 0.02], [-28.98, 0.6]], { ...putihTua, w: 0xd8d2c2 }, { ...putihTua, w: 0xb5af9f, k: 0.9 })
  // the white stair up to the brick path
  for (const [x0, x1] of [[g0, g0 + 0.35], [g1 - 0.35, g1]] as const) irisan(t.kulit, x0, x1, pipi(-29.2, TRIBUN.vBarat), putihTua, bibirPipi)
  t.dalam(0, T.v0, 0, 0, () => t.tangga(-T.u1, -T.u0, 0, 0, ATAS, { b: B.beton, w: 0x9f9a8e, k: 0.7 }, T.injak))
  t.kulit.kotak(-T.u1, -25.05, 1.9, -T.u0, TRIBUN.vBarat + 0.3, ATAS, { b: B.beton, w: 0x9f9a8e, k: 0.7 }, "k")

  // ------------------------------------------------ the western tribune, facing east; x runs along +v here
  const P0 = -50.1, P1 = -46.35
  t = alun(l)
  t.dalam(-W0, 0, Math.PI / 2, 0, () => {
    const j = t.kulit
    undakanBatu(t, a, (i, c) => [[TRIBUN.ujung - (c === 0 ? 0.6 : 0), P0], [P1, K + D * i]], D)
    ujungBergigi(t, a, TRIBUN.ujung, -1, 1.6, D)
    for (const [x0, x1] of [[P0, P0 + 0.4], [P1 - 0.4, P1]] as const) irisan(j, x0, x1, pipi(-0.05, N * D), putihTua, bibirPipi)
    // the head between the cheeks, the gate under it: upright bars above a solid panel, a dark passage behind
    j.kotak(P0 + 0.4, 3.0, 2.02, P1 - 0.4, N * D, PUNCAK, putihTua, "bt"); t.dalam(P0 + 0.4, 3.0, 0, 0, () => lelehan(t, a, 0, 2.95, 0, PUNCAK - 0.01, 1.2))
    j.kotak(P0 + 0.4, -0.38, -0.1, P1 - 0.4, 4.3, 0.1, { b: B.beton, w: 0xb9b1a0, k: 0.75 }, "k"); for (const x of [-49.15, -48.2, -47.3]) t.rinci.kotak(x - 0.006, -0.382, -0.1, x + 0.006, 3, 0.102, celah, "knbt")
    const gelap: Cat = { b: B.beton, w: 0x2b2a28, k: 0.8, r: 1.3 }; j.bidang([[P0 + 0.4, 4.3, 0.1], [P1 - 0.4, 4.3, 0.1], [P1 - 0.4, 4.3, 2.05], [P0 + 0.4, 4.3, 2.05]], gelap)
    const besiPutih: Cat = { b: B.polos, w: 0xe3e3de, k: 0.35, r: 0.7 }, x0 = P0 + 0.4, L = P1 - P0 - 0.8, yg = 3.1
    for (let k = 0; k < 2; k++) {
      const p = x0 + (k * L) / 2, q = p + L / 2
      j.kotak(p + 0.02, yg, 0.14, q - 0.02, yg + 0.035, 0.96, besiPutih, ""); for (const x of [p + 0.05, q - 0.05]) j.kotak(x - 0.03, yg - 0.01, 0.12, x + 0.03, yg + 0.045, 1.96, besiPutih, ""); for (const z of [0.99, 1.93]) j.kotak(p + 0.02, yg - 0.01, z - 0.03, q - 0.02, yg + 0.045, z + 0.03, besiPutih, "")
      for (let x = p + 0.16; x < q - 0.1; x += 0.115) j.silinder(x, yg + 0.018, 1.0, 1.92, 0.011, 0.011, 5, besiPutih, false)
      t.rinci.kotak((p + q) / 2 - 0.01, yg - 0.006, 0.16, (p + q) / 2 + 0.01, yg, 0.94, { ...besiPutih, w: 0xb9b9b2 }, "n")
    }
    t.rinci.kotak(x0 + L / 2 - 0.05, yg - 0.05, 1.02, x0 + L / 2 + 0.05, yg, 1.14, { b: B.polos, w: 0x9a8a4a, m: 0.5, r: 0.6 }, "")
    // a thin black post on the landing
    j.silinder(-55.74, 4.25, ATAS - 0.1, 3.62, 0.032, 0.032, 8, { b: B.polos, w: 0x1b1c1d, r: 0.8 })
    // behind the top tier runs a strip of poor lawn and leaf litter as far as the slotted wall
    l.muka.di(ALUN.x, ALUN.y, ALUN.arah, ALUN.alas)
    for (let v = TRIBUN.ujung; v < TRIBUN.vBarat; v += 0.8) for (let e = N * D; e < 6.78; e += 0.8) {
      const u0 = -W0 - Math.min(6.78, e + 0.8), u1 = -W0 - e, v1 = Math.min(TRIBUN.vBarat, v + 0.8), n = Math.sin(v * 0.9) + Math.sin(v * 0.37 + e * 2)
      l.muka.bidang([[u0, v, ATAS], [u1, v, ATAS], [u1, v1, ATAS], [u0, v1, ATAS]], n > 0.5 ? { b: B.rumputtipis, w: 0x5a5a2c } : n > -0.7 ? { b: B.serasah, w: 0x5f4d35 } : { b: B.tanah, w: 0x6b5842, k: 0.3 })
    }
  })
  terasRumput(l, a)
}

/** Lereng rumput di selatan teras bawah barat, tembok batu yang membelok, lempeng-lempeng beton, tiang lampu dan batu besar. */
function terasRumput(l: Lahan, a: () => number) {
  const m = l.muka, S = 0.4, tinggi = (u: number, v: number) => (rumputBarat(-u, v) ?? 0) + 0.012 * Math.sin(u * 2.3 + v * 1.1) * Math.sin(v * 1.9 - u)
  m.di(ALUN.x, ALUN.y, ALUN.arah, ALUN.alas)
  const titik = (u: number, v: number, cat: Cat) => { const e = 0.2, nx = tinggi(u - e, v) - tinggi(u + e, v), ny = tinggi(u, Math.min(-24.5, v - e)) - tinggi(u, Math.min(-24.5, v + e)), nz = 2 * e, d = Math.hypot(nx, ny, nz); return m.v(u, v, tinggi(u, v), nx / d, ny / d, nz / d, u, v, cat) }
  for (let v = -34; v < -24.5 - 1e-6; v += S) for (let u = -16.4; u < -8.6 - 1e-6; u += S) {
    const v1 = Math.min(-24.5, v + S), u1 = Math.min(-8.6, u + S), U = -(u + u1) / 2, V = (v + v1) / 2
    if (Math.max(...[[u, v], [u1, v], [u1, v1], [u, v1]].map(([p, q]) => tinggi(p!, q!) - (rumputAlun(-p!, q!, true) ?? 0))) < -0.04 || tinggi(u, v1) < 0.03) continue
    const n = Math.sin(U * 1.7 + V * 0.6) + Math.sin(V * 1.3 - U * 0.8), cat: Cat = V > -26 && U > 12.6 ? KERIKIL : n > 1.1 ? { b: B.tanah, w: 0x6b5539, k: 0.3 } : n > 0.35 ? { b: B.rumputtipis, w: 0x59612a } : { b: B.rumput, w: HIJAU }
    const p = titik(u, v, cat), q = titik(u1, v, cat), r = titik(u1, v1, cat), s = titik(u, v1, cat); m.i3(p, q, r); m.i3(p, r, s)
  }
  const t = alun(l), g = (u: number, v: number) => Math.max(rumputBarat(-u, v) ?? 0, rumputAlun(-u, v, true) ?? 0)
  // the knee-high wall of brown field stone, bent like a hook; dark flat stones lie along its top
  const J: ReadonlyArray<Xy> = [[-11.02, -29.2], [-11.9, -29.03], [-12.9, -28.88], [-14.0, -28.85], [-14.9, -28.82], [-15.45, -28.68], [-15.68, -28.25], [-15.55, -27.7], [-15.15, -27.15], [-14.85, -26.86]], w = 0.225
  const sisi = (i: number, s: number): Xy => { const p = J[Math.max(0, i - 1)]!, q = J[Math.min(J.length - 1, i + 1)]!, d = Math.hypot(q[0] - p[0], q[1] - p[1]); return [J[i]![0] - ((q[1] - p[1]) / d) * w * s, J[i]![1] + ((q[0] - p[0]) / d) * w * s] }
  const batu: Cat = { b: B.batualam, w: 0x6a5741, k: 0.5, r: 1.05 }, datar: Cat = { b: B.batubelah, w: 0x4d4a42, k: 0.6, r: 1.1 }, puncak = J.map((_, i) => 1.0 + 0.03 * Math.sin(i * 2.4) + (i > 7 ? -0.05 : 0)), n = J.length
  for (const s of [-1, 1] as const) {
    const bawah: Array<V3> = [], tengah: Array<V3> = [], atas: Array<V3> = []
    for (let i = 0; i < n; i++) { const [x, y] = sisi(i, s), k = 0.02 * Math.sin(i * 3.7 + s); bawah.push([x, y, g(x, y) - 0.2]); tengah.push([x + k, y + k, (g(x, y) + puncak[i]!) / 2]); atas.push([x, y, puncak[i]! - 0.05]) }
    t.kulit.kisi([bawah, tengah, atas], batu, s > 0)
  }
  for (const i of [0, n - 1]) { const p = sisi(i, -1), q = sisi(i, 1), z0 = g(p[0], p[1]) - 0.2, z1 = puncak[i]! - 0.05, k = i ? [p, q] : [q, p]; t.kulit.bidang([[k[0]![0], k[0]![1], z0], [k[1]![0], k[1]![1], z0], [k[1]![0], k[1]![1], z1], [k[0]![0], k[0]![1], z1]], batu) }
  for (let i = 0; i + 1 < n; i++) {
    const L = Math.hypot(J[i + 1]![0] - J[i]![0], J[i + 1]![1] - J[i]![1]), h = Math.atan2(J[i + 1]![1] - J[i]![1], J[i + 1]![0] - J[i]![0]), m0 = Math.max(1, Math.round(L / 0.42))
    for (let k = 0; k < m0; k++) t.dalam(J[i]![0], J[i]![1], h + (a() - 0.5) * 0.16, 0, () => { const x0 = (k * L) / m0 - 0.02, x1 = ((k + 1) * L) / m0 + 0.02, z = puncak[i]! - 0.055 + a() * 0.02, e = 0.24 + a() * 0.03; t.kulit.kotak(x0, -e, z, x1, e, z + 0.045 + a() * 0.03, { ...datar, w: pilih(a, [0x4d4a42, 0x59554b, 0x44413a, 0x635e52]) }, "k") })
  }
  // concrete slabs laid in the grass, worn through at their edges
  const lempeng = (p: ReadonlyArray<Xy>, z: number, dz = 0.09) => { const c: Cat = { b: B.dak, w: 0xb7ae9b, k: 0.7 }; t.pelat(p, z - 0.25, z, c, { ...c, w: 0x8d8472, k: 0.9 }, null); void dz }
  lempeng([[-12.32, -28.42], [-11.05, -28.55], [-10.95, -27.92], [-12.24, -27.86]], 0.67); lempeng([[-13.68, -27.76], [-12.36, -27.88], [-12.1, -26.12], [-12.98, -25.98]], 0.88)
  lempeng([[-15.12, -28.44], [-14.08, -28.52], [-13.7, -27.66], [-14.78, -27.6]], 0.7); lempeng([[-16.3, -26.75], [-15.35, -26.72], [-14.55, -26.3], [-15.3, -25.98], [-16.3, -25.95]], 0.9); lempeng([[-11.5, -27.75], [-10.4, -27.78], [-10.5, -27.2], [-11.5, -27.15]], 0.79)
  t.kulit.balok([-9.35, -28.05, 0.88], [-10.72, -28.62, 0.7], 0.14, 0.16, { b: B.beton, w: 0x9b8d74, k: 0.85 })
  // a square lamp post on a concrete footing, its cable in a white pipe up one side
  const besi: Cat = { b: B.polos, w: 0x86847a, k: 0.6, r: 0.9, m: 0.1 }, pralon: Cat = { b: B.polos, w: 0xd3d0c6, k: 0.5 }
  t.dalam(-13.85, -26.88, 0.1, 0, () => {
    t.kulit.kotak(-0.19, -0.19, 0.5, 0.19, 0.19, 0.98, { b: B.beton, w: 0x8a7354, k: 0.9 }); t.kulit.kotak(-0.052, -0.052, 0.95, 0.052, 0.052, 6.3, besi, "k"); for (const z of [2.15, 3.35, 4.55]) t.rinci.kotak(-0.056, -0.056, z, 0.056, 0.056, z + 0.02, { ...besi, w: 0x5f5d55 }, ""); t.kulit.balok([0, 0, 6.26], [0, 0.95, 6.42], 0.08, 0.07, besi); t.kulit.kotak(-0.11, 0.6, 6.33, 0.11, 1.15, 6.43, { ...besi, w: 0x3a3a37 }, ""); t.kulit.kotak(-0.09, 0.64, 6.322, 0.09, 1.1, 6.332, { b: B.polos, w: 0xf0ead8, r: 0.3, e: 1 }, "a")
    t.rinci.pipa([[0.067, -0.03, 2.35], [0.067, -0.03, 1.1], [0.09, -0.06, 1.02], [0.2, -0.12, 0.98], [0.24, -0.16, 0.76]], 0.013, 6, pralon, false); t.rinci.kotak(0.052, -0.05, 2.3, 0.112, 0.03, 2.46, pralon, "")
  })
  const [lx, ly] = t.kulit.peta(-13.85, -26); l.terang(lx, ly, 6.3, 11, 0.8, 0xffe9c8)
  // boulders: one upright slab of dark stone by the terrace, small ones and a stump in the lawn
  batuTegak(t, a, -16.0, -23.35, 1.0, 0.62, 0.34, 2.25, 0x3a362f)
  batuTegak(t, a, -9.2, -28.35, 0.72, 0.22, 0.17, 0.36, 0x9c917c); batuTegak(t, a, -8.55, -28.35, 0.75, 0.3, 0.24, 0.62, 0x6f604a)
  t.kulit.silinder(-10.84, -39.1, 0.1, 0.62, 0.15, 0.14, 10, { b: B.kulitkasar, w: 0x3d342a, k: 0.5 })
}
const KERIKIL: Cat = { b: B.aspal, w: 0x55504c, k: 0.35, r: 1 }

/** Batu besar berdiri: penampang lonjong tak rata yang mengecil ke puncaknya. */
export function batuTegak(t: Tukang, a: () => number, x: number, y: number, z: number, rx: number, ry: number, h: number, w: number) {
  const n = 12, m = 7, f = [a() * 6, a() * 6, a() * 6] as const
  t.kulit.kisi(Array.from({ length: m + 1 }, (_, i) => {
    const s = i / m, k = (s < 0.75 ? 1 - 0.12 * s : 0.91 * Math.sqrt(Math.max(0, 1 - ((s - 0.75) / 0.25) ** 2) * 0.97 + 0.03)) * (1 + 0.05 * Math.sin(s * 9 + f[2]))
    return Array.from({ length: n + 1 }, (_, j): V3 => { const g = ((j % n) / n) * Math.PI * 2, e = k * (1 + 0.1 * Math.sin(g * 2 + f[0]) + 0.07 * Math.sin(g * 3 + f[1] + s * 3)); return [x + Math.cos(g) * rx * e, y + Math.sin(g) * ry * e, z - 0.15 + (h + 0.15) * s] })
  }), { b: B.batubelah, w, k: 0.7, r: 1.1 }, false)
}
