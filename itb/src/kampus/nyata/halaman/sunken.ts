/**
 * Sunken Court di utara poros: pelataran satu lantai di bawah tanah dengan kios-kios di bawah tepinya, jembatan berujung
 * lancip, tangga lebar yang turun lagi ke mulut terowongan menuju Sabuga, dan jalan yang mendaki memutari segi delapan
 * sampai ke balkon di atas mulut terowongan itu. Tata letaknya dari citra udara; ukuran tegaknya dihitung dari perspektif
 * foto "A2613-ITB-Tunnel" (dipotret dari ujung jembatan) dan "A2613-ITB-Sunken" (dari balkon).
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, betonAbu, type Cat, type Lubang, type V3 } from "../gedung/tukang.ts"
import { kacaBiasa, kacaGelap, kusenHitam } from "../gedung/unsur.ts"
import type { Lahan } from "./lahan.ts"

/** Tepi barat dan timur, lantai pelataran, lantai terowongan (m dari DATUM). */
export const SUNKEN = { x0: -9.6, x1: 1.7, y0: 282.6, y1: 362.9, F: 10.85, T: 5.25 } as const
const { x0, x1, F, T } = SUNKEN, CX = (x0 + x1) / 2
/** Tinggi plaza di sekelilingnya. */
const ATAS = 14.22
/** Tangga tengah ke terowongan: tiap bagian y awal, y akhir, banyak anak tangga (0 = bordes). */
const TURUN: ReadonlyArray<readonly [number, number, number]> = [[344.3, 347.6, 11], [347.6, 349.4, 0], [349.4, 352.7, 11], [352.7, 354.6, 0], [354.6, 359.1, 15]]
const ANAK = TURUN.reduce((s, [, , n]) => s + n, 0)
/** Setengah lebar tangga di antara kedua sandarannya, tebal sandaran, dan setengah lebar mulut terowongan. */
const TS = 3.62, TB = 0.36, TM = 4.58, YP = 360.4, PUNCAK = 15.25
const JEMBATAN = { y0: 314.5, y1: 321.6, ujung: 327.6 } as const
const LERENG = { y0: 344.6, y1: 352.8, z1: 11.38 } as const
/** Jalan memutar: jarak dari sumbu dan y tepi luarnya, lalu tepi dalamnya, dan tinggi lantainya. */
const PUTAR: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [5.65, 350.9, 3.98, 353.1, 11.38], [7.6, 351.8, 5.9, 353.65, 11.86], [12.25, 354, 10.45, 354.95, 12.48], [12.25, 359.2, 10.45, 358.4, 12.95], [9.3, 361.15, 8.0, 359.4, 13.44], [6.65, 362.9, 5.54, 360.4, 14.27], [0, 362.9, 0, 360.4, 14.27]
]
const potongSetengah = (y: number) => (y < 354 ? 5.65 + ((y - 350.9) / 3.1) * 6.6 : y < 359.2 ? 12.25 : 12.25 - ((y - 359.2) / 3.7) * 5.6)
/** Jarak tepi dalam jalan memutar dari sumbu pada y ini. */
const potongDalam = (y: number) => (y < 353.1 ? 3.98 : y < 354.95 ? 3.98 + ((y - 353.1) / 1.85) * 6.47 : y < 358.4 ? 10.45 : 10.45 - ((y - 358.4) / 2) * 4.91)
const lereng = (y: number) => F + Math.max(0, Math.min(1, (y - LERENG.y0) / (LERENG.y1 - LERENG.y0))) * (LERENG.z1 - F)

/** Tinggi lantai di dalam lubang, atau null di luarnya. `dari`: tinggi kaki sekarang, untuk memilih atas atau bawah jembatan. */
export function lantaiSunken(x: number, y: number, dari = 1e9): number | null {
  if (y < SUNKEN.y0 || y > SUNKEN.y1) return null
  const d = Math.abs(x - CX)
  if (d > (y < 350.9 ? 5.65 : potongSetengah(y))) return null
  if (dari > F + 2.2 && y > JEMBATAN.y0) {
    if (y < JEMBATAN.y1) return ATAS + 0.06
    if (y < JEMBATAN.ujung && d < 3.7 * (1 - (y - JEMBATAN.y1) / (JEMBATAN.ujung - JEMBATAN.y1))) return ATAS + 0.06
  }
  if (y < 286.3) return F + Math.min(1, (286.3 - y) / 3.5) * (12.5 - F)
  if (y < 344.3) return F
  if (d < TS || (y > 353.1 && d < TM)) {
    if (y > YP && dari > F + 2) return PUTAR[6]![4]
    let z: number = F
    for (const [a, b, n] of TURUN) if (y > a) z -= (Math.min(1, (y - a) / (b - a)) * n * (F - T)) / ANAK
    return z
  }
  if (y < 353.1) {
    if (d < TS + TB) return y < 345.4 ? F : PUNCAK // the balustrade
    if (d < 5.65) return lereng(y)
  }
  if (y > 360.4 && d < 6.65) return PUTAR[6]![4]
  if (d < potongDalam(y)) return PUNCAK // inside the ring: stepped white terraces nobody walks on
  // the ring: nearest point on its middle line
  let best = 1e9, z = F
  for (let i = 0; i + 1 < PUTAR.length; i++) {
    const [a, b, c, e, p] = PUTAR[i]!, [a2, b2, c2, e2, q] = PUTAR[i + 1]!, ux = (a + c) / 2, uy = (b + e) / 2, vx = (a2 + c2) / 2, vy = (b2 + e2) / 2, wx = vx - ux, wy = vy - uy
    const f = Math.max(0, Math.min(1, ((d - ux) * wx + (y - uy) * wy) / (wx * wx + wy * wy))), k = Math.hypot(d - ux - wx * f, y - uy - wy * f)
    if (k < best) { best = k; z = p + (q - p) * f }
  }
  return z
}

const putih: Cat = { b: B.plester, w: 0xe9e8e3, k: 0.7 }, polosPutih: Cat = { b: B.plester, w: 0xdddcd6, k: 0.5 }, kelabu: Cat = { b: B.plester, w: 0x9da19f, k: 0.45 }, hitam: Cat = { b: B.polos, w: 0x24262a, k: 0.2, r: 0.8 }, relung: Cat = { b: B.plester, w: 0xb4b3ad, k: 0.7 }
const lantaiGelap: Cat = { b: B.aspal, w: 0x4c4a47, k: 0.5 }, ubin: Cat = { b: B.trotoar, w: 0x9a968b, k: 0.45 }, ubinGelap: Cat = { b: B.keramik, w: 0x3d3c3a, k: 0.4 }, hidung: Cat = { b: B.beton, w: 0xc9c4b7, k: 0.5 }, baja: Cat = { b: B.polos, w: 0xb7bcc0, k: 0.15, r: 0.55, m: 0.75 }
const tanahPot: Cat = { b: B.tanah, w: 0x37322d, k: 0.2 }, andesit: Cat = { b: B.andesit, w: 0x6d6b67, k: 0.4 }

export function sunken(l: Lahan) {
  const t = l.t, a = seeded(77), hijau = [0x4d6d30, 0x5f7f3a, 0x3f5c2a]
  t.di(0, 0, 0, 0)
  const tepi = (x: number, y: number) => l.tanah.medan.tinggi(x, y) + 0.1
  /** Bingkai dinding barat (s = −1) atau timur (s = 1) antara y = p…q: x sepanjang dinding, −y ke arah pelataran. */
  const sisi = (s: -1 | 1, p: number, q: number, isi: (L: number, Y: (x: number) => number, atas: (x: number) => number) => void) => {
    const x = s < 0 ? x0 : x1, Y = (v: number) => (s < 0 ? p + v : q - v)
    t.di(x, s < 0 ? p : q, s < 0 ? Math.PI / 2 : -Math.PI / 2, 0)
    isi(q - p, Y, (v) => tepi(x + s * 0.6, Y(v)))
    t.di(0, 0, 0, 0)
  }
  /** Dinding yang puncaknya mengikuti muka tanah. */
  const dindingTepi = (L: number, z0: number, lebih: number, atas: (x: number) => number, cat: Cat, y = 0) => {
    for (let v = 0, n = Math.max(1, Math.round(L / 3)); v < n; v++) { const p = (v * L) / n, q = ((v + 1) * L) / n; t.kulit.bidang([[p, y, z0], [q, y, z0], [q, y, atas(q) + lebih], [p, y, atas(p) + lebih]], cat) }
  }
  /** Parapet di tepi atas: tebal 0,34 m ke arah luar lubang, pipa di atasnya. */
  const parapet = (L: number, atas: (x: number) => number, h: number, cat: Cat, pipa = false) => {
    const n = Math.max(1, Math.round(L / 3))
    for (let v = 0; v < n; v++) {
      const p = (v * L) / n, q = ((v + 1) * L) / n, zp = atas(p), zq = atas(q)
      t.kulit.bidang([[p, 0, zp + h], [q, 0, zq + h], [q, 0.34, zq + h], [p, 0.34, zp + h]], cat); t.kulit.bidang([[q, 0.34, zq - 0.3], [p, 0.34, zp - 0.3], [p, 0.34, zp + h], [q, 0.34, zq + h]], cat)
    }
    if (pipa) { t.kulit.pipa(Array.from({ length: n + 1 }, (_, i): V3 => [(i * L) / n, 0.14, atas((i * L) / n) + h + 0.13]), 0.034, 7, baja); for (let x = 0.4; x < L; x += 1.6) t.rinci.silinder(x, 0.14, atas(x) + h - 0.02, atas(x) + h + 0.12, 0.016, 0.016, 6, baja, false) }
  }
  /** Terali lengkung baja di antara tiang-tiang putih. */
  const teraliLengkung = (L: number, atas: (x: number) => number, h: number) => {
    const m = Math.max(1, Math.round(L / 3.7))
    for (let i = 0; i <= m; i++) { const x = Math.min(L - 0.22, Math.max(0.22, (i * L) / m)), z = atas(x) + h; t.kulit.kotak(x - 0.2, -0.02, z - 0.3, x + 0.2, 0.38, z + 1.2, putih) }
    for (let x = 0.62; x < L - 0.4; x += 0.27) {
      const k = x % (L / m)
      if (k < 0.45 || k > L / m - 0.45) continue
      const z = atas(x) + h; t.rinci.pipa(Array.from({ length: 9 }, (_, i): V3 => { const g = -1.75 + (i / 8) * 3.6; return [x, 0.3 - Math.cos(g) * 0.4, z + 0.5 + Math.sin(g) * 0.5] }), 0.021, 6, baja, false)
    }
    for (const [y, z] of [[0.36, 1.0], [0.34, 0.03]] as const) t.kulit.balok([0, y, atas(0) + h + z], [L, y, atas(L) + h + z], 0.05, 0.05, baja)
  }
  /** Dinding bercelah tegak; `dasar` tinggi lantai di kakinya (boleh mendaki), dan pinggang yang menonjol di bawah celah. */
  const dindingCelah = (s: -1 | 1, p: number, q: number, dasar: (y: number) => number, z0: number) => sisi(s, p, q, (L, Y, atas) => {
    const puncak = Math.min(atas(0), atas(L)) - 0.2, m = Math.round((L - 0.9) / 0.66)
    const celah: Array<Lubang> = Array.from({ length: m }, (_, i) => { const x = 0.55 + ((i + 0.5) * (L - 0.9)) / m, z = dasar(Y(x)) + 0.92; return { a: x - 0.15, b: x + 0.15, z0: z, z1: Math.min(z + 1.82, puncak - 0.4), d: 0.34, kaca: null, pintu: relung } })
    t.dinding(0, L, z0, puncak, putih, celah); dindingTepi(L, puncak, 1.0, atas, putih); parapet(L, atas, 1.0, putih, true)
    // the plinth stands proud of the wall and climbs with the floor
    const n = Math.max(1, Math.round(L / 2.5)), P = (x: number) => dasar(Y(x)) + 0.86
    for (let i = 0; i < n; i++) { const u = (i * L) / n, v = ((i + 1) * L) / n; t.kulit.bidang([[u, -0.13, z0], [v, -0.13, z0], [v, -0.13, P(v)], [u, -0.13, P(u)]], putih); t.kulit.bidang([[u, -0.13, P(u)], [v, -0.13, P(v)], [v, 0, P(v) + 0.05], [u, 0, P(u) + 0.05]], putih) }
    for (const x of [0, L]) t.kulit.bidang(x === 0 ? [[0, 0, z0], [0, -0.13, z0], [0, -0.13, P(0)], [0, 0, P(0)]] : [[L, -0.13, z0], [L, 0, z0], [L, 0, P(L)], [L, -0.13, P(L)]], putih)
    // small framed vents under the parapet's edge
    for (let x = 0.75; x < L - 0.3; x += 1.08) { const v = Math.min(atas(x), atas(x + 0.3)) + 0.42; t.rinci.kotak(x - 0.02, -0.012, v - 0.02, x + 0.32, 0, v + 0.34, { b: B.polos, w: 0xc9cac5, k: 0.4 }, "n"); t.rinci.kotak(x + 0.02, -0.018, v + 0.02, x + 0.28, 0, v + 0.3, { b: B.polos, w: 0x9a9c98, k: 0.4 }, "n") }
  })

  // ------------------------------------------------------------ south pit: steps, garden, solid walls with slots
  for (const s of [-1, 1] as const) dindingCelah(s, 283.4, JEMBATAN.y0, () => F, F)
  {
    // wide steps down from the plaza between two splayed white walls
    const z0 = tepi(CX, 282.4), n = Math.round((z0 - F) / 0.16), h = (z0 - F) / n, d = 3.6 / n
    for (let i = 0; i < n; i++) { const y = 282.7 + i * d, z = z0 - (i + 1) * h; t.kulit.poligon([[x0, y], [x1, y], [x1, y + d], [x0, y + d]], z, lantaiGelap); t.kulit.bidang([[x1, y, z], [x0, y, z], [x0, y, z + h], [x1, y, z + h]], lantaiGelap); t.kulit.kotak(x0, y - 0.05, z + h - 0.045, x1, y + 0.005, z + h + 0.004, hidung, "kn") }
    t.kulit.kotak(x0, 281.9, z0 - 0.6, x1, 282.72, z0, lantaiGelap, "ks")
    for (const s of [-1, 1]) { const p: Xy = [CX + s * 5.95, 285.2], q: Xy = [CX + s * 3.05, 282.3], r = s < 0 ? [p, q] : [q, p]; t.dalam(r[0]![0], r[0]![1], Math.atan2(r[1]![1] - r[0]![1], r[1]![0] - r[0]![0]), 0, () => { const L = Math.hypot(p[0] - q[0], p[1] - q[1]); t.kulit.kotak(0, -0.28, F, L, 0.28, z0 + 0.95, putih); t.kulit.pipa([[0, 0, z0 + 1.07], [L, 0, z0 + 1.07]], 0.034, 7, baja) }) }
    t.terali([CX, 282.7, z0], [CX, 286.3, F + 0.1], 0.95, baja, 2, 1.2, 0.026, false)
  }
  t.kulit.poligon([[x0 - 3.4, 286.2], [x1 + 3.4, 286.2], [x1 + 3.4, 344.4], [x0 - 3.4, 344.4]], F, lantaiGelap)
  // planting beds left and right of a path of slabs
  for (const [p, q, u, v] of [[x0 + 0.2, x0 + 3.4, 291, 311], [x1 - 4.4, x1 - 0.2, 291, 311]] as const) {
    t.kulit.kotak(p, u, F, q, v, F + 0.42, betonAbu, "k"); t.kulit.poligon([[p + 0.16, u + 0.16], [q - 0.16, u + 0.16], [q - 0.16, v - 0.16], [p + 0.16, v - 0.16]], F + 0.43, { b: B.tanah, w: 0x5a4a3a, k: 0.2 })
    for (let i = 0; i < 40; i++) t.juntai(a, p + 0.5 + a() * (q - p - 1), u + 0.5 + a() * (v - u - 1), F + 0.62, 0.45 + a() * 0.3, 0.55, 0.25, 26, hijau, 0.04, a() < 0.5 ? "hati" : "lebar")
  }
  for (let y = 287; y < 312; y += 1.3) t.kulit.kotak(CX - 1.6, y, F - 0.05, CX + 0.9, y + 1.16, F + 0.03, ubin, "k")
  // white-edged planters step down in nested wedges under the bridge's south side
  for (let i = 0; i < 3; i++) { const e = 1.6 + i * 1.15, h = F + 2.3 - i * 0.75, cx = CX - 0.3; t.pelat([[cx - e, 314.4], [cx, 314.4 - e * 1.15], [cx + e, 314.4]], F, h, { b: B.tanah, w: 0x5a4a3a, k: 0.2 }, putih, null); for (let k = 0; k < 9; k++) { const f = a(); t.juntai(a, cx - e + 0.5 + f * (2 * e - 1), 314.1 - e * 1.15 * (1 - Math.abs(2 * f - 1)) + 0.35, h + 0.15, 0.35, 0.4, 0.45, 18, [0x55773a, 0x6b8a44], 0.05, "hati") } }

  // ------------------------------------------------------------ the bridge with its pointed prow
  const jemb: Array<Xy> = [[x0 - 0.3, JEMBATAN.y0], [x1 + 0.3, JEMBATAN.y0], [x1 + 0.3, JEMBATAN.y1], [CX + 3.7, JEMBATAN.y1], [CX, JEMBATAN.ujung], [CX - 3.7, JEMBATAN.y1], [x0 - 0.3, JEMBATAN.y1]], bawahJ = ATAS - 1.15
  t.pelat(jemb, bawahJ, ATAS + 0.06, andesit, putih, polosPutih)
  for (const [p, q] of [[jemb[1]!, jemb[0]!], [jemb[2]!, jemb[3]!], [jemb[3]!, jemb[4]!], [jemb[4]!, jemb[5]!], [jemb[5]!, jemb[6]!]] as const) {
    t.kulit.balok([p[0], p[1], ATAS + 0.52], [q[0], q[1], ATAS + 0.52], 0.3, 0.95, putih); t.kulit.balok([p[0], p[1], ATAS + 1.01], [q[0], q[1], ATAS + 1.01], 0.38, 0.06, putih)
    // a cable sags along the white face
    const n = Math.max(2, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.8)), nx = (q[1] - p[1]) / Math.hypot(q[0] - p[0], q[1] - p[1]), ny = -(q[0] - p[0]) / Math.hypot(q[0] - p[0], q[1] - p[1])
    if (p[1] > 318) t.rinci.pipa(Array.from({ length: n + 1 }, (_, i): V3 => { const f = i / n; return [p[0] + (q[0] - p[0]) * f + nx * 0.17, p[1] + (q[1] - p[1]) * f + ny * 0.17, ATAS + 0.12 - 0.16 * Math.sin(f * Math.PI * Math.max(1, Math.round(n / 4))) ** 2] }), 0.014, 5, hitam, false)
  }
  t.kulit.kotak(CX - 0.4, JEMBATAN.ujung - 0.95, F, CX + 0.4, JEMBATAN.ujung - 0.15, bawahJ, putih, "ak"); t.kulit.kotak(CX - 0.46, JEMBATAN.ujung - 1.01, F, CX + 0.46, JEMBATAN.ujung - 0.09, F + 1.1, { b: B.keramik, w: 0x35322f, k: 0.3 })
  for (const y of [315.6, 320.6]) for (const x of [-4.4, -1.5, 1.5, 4.4]) t.kulit.silinder(CX + x, y, F, bawahJ, 0.36, 0.36, 18, kelabu, false)
  t.kulit.kotak(x0, 317.6, F, x1, 317.8, bawahJ, { b: B.polos, w: 0x2a2726, k: 0.2 }, "ak"); t.kulit.kotak(CX - 2.6, 321, F, CX + 2.6, 321.9, F + 0.14, { b: B.keramik, w: 0x6b3b36, k: 0.3 })
  for (let i = 0; i < 4; i++) t.kulit.balok([CX - 1.8 + i * 1.7, 320.2 - (i % 2) * 0.2, ATAS + 0.075], [CX - 0.4 + i * 1.7, 318.6 - (i % 2) * 0.4, ATAS + 0.075], 0.17, 0.04, hidung)

  // ------------------------------------------------------------ kiosks under the plaza, round columns, curved rails
  const Y0 = JEMBATAN.y1, Y1 = 343.4, dalamKios = 3.2, langit = ATAS - 1.05
  for (const s of [-1, 1] as const) sisi(s, Y0, Y1, (L, _Y, atas) => {
    const m = Math.round(L / 3.7)
    t.dinding(0, L, F, langit, kelabu, t.jajar(0.2, L - 0.2, L / m, 3.1, (p, q, i) => ({ a: p, b: q, z0: F + (i % 3 === 1 ? 0.95 : 0.05), z1: F + 2.15, d: 0.15, kaca: i % 3 === 1 ? { ...kacaGelap, nyala: 0.9 } : { ...kacaBiasa, nyala: 0.9 }, kusen: { cat: kusenHitam, kolom: 4, baris: [0.8] }, lt: F })), dalamKios)
    t.kulit.bidang([[0, dalamKios, langit], [L, dalamKios, langit], [L, 0, langit], [0, 0, langit]], polosPutih)
    for (const x of [0, L]) t.kulit.bidang(x === 0 ? [[0, 0, F], [0, dalamKios, F], [0, dalamKios, langit], [0, 0, langit]] : [[L, dalamKios, F], [L, 0, F], [L, 0, langit], [L, dalamKios, langit]], kelabu)
    t.kulit.kotak(0, -0.36, langit - 0.05, L, 0, ATAS + 0.12, putih, "n"); t.kulit.kotak(0, -0.44, ATAS - 0.06, L, 0, ATAS + 0.12, putih, "n"); parapet(L, atas, 0.06, putih); teraliLengkung(L, atas, 0.06)
    for (let i = 0; i <= m; i++) { const x = Math.min(L - 0.5, Math.max(0.5, (i * L) / m)); t.kulit.silinder(x, 0.36, F, langit, 0.38, 0.38, 22, kelabu, false); t.rinci.pipa([[x + 0.42, 0.02, langit], [x + 0.42, 0.02, F + 0.4], [x + 0.54, -0.26, F + 0.12]], 0.05, 7, { b: B.polos, w: 0xb9bbb7, k: 0.3 }) }
    // steel grates over the drain along the edge, tables of the kiosks
    t.kulit.kotak(0, -0.84, F - 0.1, L, -0.4, F + 0.012, { b: B.polos, w: 0x55585a, k: 0.4, m: 0.4 }, "k"); for (let x = 0.03; x < L; x += 0.06) t.rinci.kotak(x, -0.82, F + 0.012, x + 0.03, -0.42, F + 0.02, { b: B.polos, w: 0x2c2e30, k: 0.3 }, "nskbt")
    for (let i = 0; i < 4; i++) { const x = 2 + i * (L / 4.4); t.rinci.kotak(x, 1.2, F + 0.72, x + 1.3, 1.85, F + 0.76, { b: B.kayu, w: 0x9a7444, k: 0.2 }, ""); for (const e of [0.06, 1.18]) t.rinci.kotak(x + e, 1.45, F, x + e + 0.06, 1.55, F + 0.72, hitam, "ak"); for (const y of [0.75, 2.05]) t.rinci.kotak(x, y, F + 0.42, x + 1.3, y + 0.26, F + 0.46, { b: B.kayu, w: 0x9a7444, k: 0.2 }, "") }
    l.terang(s < 0 ? x0 - 1.2 : x1 + 1.2, (Y0 + Y1) / 2 - 5, -1, 8, 0.7); l.terang(s < 0 ? x0 - 1.2 : x1 + 1.2, (Y0 + Y1) / 2 + 5, -1, 8, 0.7)
  })
  // pale slabs with dark strips of random length, and a row of framed drain covers before the stair
  t.kulit.poligon([[x0 + 0.95, Y0 + 6.2], [x1 - 0.95, Y0 + 6.2], [x1 - 0.95, 342.6], [x0 + 0.95, 342.6]], F + 0.008, ubin)
  for (let i = 0, y = Y0 + 6.6; y < 342; i++, y += 0.95 + a() * 0.5) { const w = 2.6 + a() * 4.4, x = x0 + 0.95 + a() * (x1 - x0 - 1.9 - w), h = a() < 0.7 ? 0.36 : 0.2; t.kulit.kotak(x, y, F, x + w, y + h, F + 0.013, ubinGelap, "ksnbt"); if (i % 3 === 0) t.kulit.kotak(x0 + 0.95, y + 0.6, F, x0 + 0.95 + 1.4 + a() * 2, y + 0.76, F + 0.013, ubinGelap, "ksnbt") }
  for (let i = 0; i < 8; i++) { const x = CX - TS + (i * 2 * TS) / 8; t.kulit.kotak(x, 342.85, F, x + (2 * TS) / 8, 343.5, F + 0.014, hidung, "ksnbt"); t.kulit.kotak(x + 0.06, 342.91, F, x + (2 * TS) / 8 - 0.06, 343.44, F + 0.02, { b: B.polos, w: 0x7f8886, k: 0.4, m: 0.3 }, "ksnbt") }
  for (const x of [CX - 2.95, CX + 3.05]) {
    const y = 332
    t.kulit.kotak(x - 0.7, y - 0.7, F, x + 0.7, y + 0.7, F + 0.62, hitam); t.kulit.poligon([[x - 0.62, y - 0.62], [x + 0.62, y - 0.62], [x + 0.62, y + 0.62], [x - 0.62, y + 0.62]], F + 0.63, { b: B.tanah, w: 0x4f4032 })
    for (let i = 0; i < 6; i++) t.juntai(a, x + (a() - 0.5) * 0.7, y + (a() - 0.5) * 0.7, F + 0.75 + (i > 3 ? 0.9 : 0), 0.36, 0.5, 0.35, 26, i > 3 ? [0x5f7f34, 0x86953a] : [0xa7a53a, 0x8c9a3a], 0, "lebar"); t.rinci.silinder(x, y, F + 0.6, F + 2.1, 0.05, 0.03, 7, { b: B.kulithalus, w: 0x6b5a45 }, false)
    // benches bent like ribbons, half white and half black
    for (const s of [-1, 1]) { t.kulit.kotak(x + s * 1.7 - 0.85, y - 0.95, F + 0.36, x + s * 1.7 + 0.85, y - 0.4, F + 0.46, putih, ""); t.kulit.kotak(x + s * 2.45 - 0.06, y - 0.95, F, x + s * 2.45 + 0.06, y - 0.4, F + 0.4, s > 0 ? putih : hitam, "ak"); t.kulit.kotak(x + s * 1.05 - 0.2, y - 0.95, F, x + s * 1.05 + 0.2, y - 0.4, F + 0.36, hitam, "ak") }
  }

  // ------------------------------------------------------------ the stair to the tunnel
  const h = (F - T) / ANAK, turunDi = (y: number) => { let v: number = F; for (const [p, q, n] of TURUN) if (y > p) v -= Math.min(1, (y - p) / (q - p)) * n * h; return v }
  let z: number = F
  for (const [p, q, n] of TURUN) {
    const lebar = p > 353 ? TM : TS + 0.02
    if (n === 0) { t.kulit.poligon([[CX - TM, p], [CX + TM, p], [CX + TM, q], [CX - TM, q]], z, lantaiGelap); continue }
    const d = (q - p) / n
    for (let i = 0; i < n; i++) {
      const y = p + i * d, zb = z - h
      t.kulit.poligon([[CX - lebar, y], [CX + lebar, y], [CX + lebar, y + d], [CX - lebar, y + d]], zb, lantaiGelap); t.kulit.bidang([[CX + lebar, y, zb], [CX - lebar, y, zb], [CX - lebar, y, z], [CX + lebar, y, z]], lantaiGelap)
      t.kulit.kotak(CX - lebar, y - 0.07, z - 0.055, CX + lebar, y + 0.006, z + 0.004, hidung, "kn"); z = zb
    }
  }
  t.kulit.poligon([[CX - TM, 359.1], [CX + TM, 359.1], [CX + TM, 365.4], [CX - TM, 365.4]], T, lantaiGelap)

  // ------------------------------------------------------------ balustrades, planters under them, side ramps, the ring
  for (const s of [-1, 1] as const) {
    dindingCelah(s, Y1, 350.9, lereng, F - 0.2)
    // work with the distance from the axis: X(d) mirrors the east side
    const X = (d: number) => CX + s * d
    /** Bidang dari titik (d, y, z) yang ditulis untuk sisi timur; sisi barat dibalik urutannya. */
    const B4 = (p: ReadonlyArray<V3>, cat: Cat, balik = false) => { const q = p.map(([d, y, v]): V3 => [X(d), y, v]); t.kulit.bidang(s > 0 === balik ? q.reverse() : q, cat) }
    // the ramp of asphalt beside the stair, its slab seen from below
    for (let i = 0; i < 3; i++) { const u = LERENG.y0 + (i * (353.1 - LERENG.y0)) / 3, v = LERENG.y0 + ((i + 1) * (353.1 - LERENG.y0)) / 3; B4([[TS, u, lereng(u)], [5.65, u, lereng(u)], [5.65, v, lereng(v)], [TS, v, lereng(v)]], lantaiGelap) }
    B4([[TS, 344.3, F], [5.65, 344.3, F], [5.65, LERENG.y0, F], [TS, LERENG.y0, F]], lantaiGelap)
    B4([[5.7, 344.3, F - 0.3], [TS, 344.3, F - 0.3], [TS, 353.4, F - 0.3], [5.7, 353.4, F - 0.3]], relung); B4([[TS, 353.4, F - 0.3], [TM, 353.4, F - 0.3], [TM, 353.4, LERENG.z1 + 0.4], [TS, 353.4, LERENG.z1 + 0.4]], putih, true)
    // the balustrade: a white wall whose top climbs with the ramp, rounded at the low end
    const ys = [345.4, 347.3, 349.2, 351.1, 353.1], atas = (y: number) => lereng(y) + (y < 345.5 ? 0.93 : 0.97), a0 = TS, a1 = TS + TB
    for (let i = 0; i + 1 < ys.length; i++) {
      const u = ys[i]!, v = ys[i + 1]!, zu = atas(u), zv = atas(v)
      B4([[a0, v, F - 0.3], [a0, u, F - 0.3], [a0, u, zu], [a0, v, zv]], putih, true); B4([[a1, v, F - 0.05], [a1, u, F - 0.05], [a1, u, zu], [a1, v, zv]], putih); B4([[a0, u, zu], [a1, u, zu], [a1, v, zv], [a0, v, zv]], putih)
    }
    B4([[a1, 345.4, F - 0.3], [a0, 345.4, F - 0.3], [a0, 345.4, atas(345.4)], [a1, 345.4, atas(345.4)]], putih, true)
    t.kulit.pipa([[X(TS + 0.18), 345.28, F + 0.45], [X(TS + 0.18), 345.26, F + 0.86], [X(TS + 0.18), 345.42, F + 1.05], ...ys.slice(1).map((y): V3 => [X(TS + 0.18), y, atas(y) + 0.12])], 0.036, 8, baja); for (const y of ys.slice(1)) t.rinci.silinder(X(TS + 0.18), y - 0.3, atas(y - 0.3) - 0.02, atas(y - 0.3) + 0.12, 0.018, 0.018, 6, baja, false)
    // stepped boxes of black soil in the recess below
    B4([[TM, 344.3, T], [TM, 360.4, T], [TM, 360.4, F - 0.3], [TM, 344.3, F - 0.3]], relung, true)
    for (let i = 0; i < 5; i++) { const y = 346.1 + i * 1.72, v = Math.min(F - 0.75, turunDi(y) + 0.5), p = X(TS - 0.28), q = X(TM), u0 = Math.min(p, q), u1 = Math.max(p, q); t.kulit.kotak(u0, y, v - 1.6, u1, y + 1.72, v, putih, s > 0 ? "kat" : "kab"); t.kulit.poligon([[u0 + 0.07, y + 0.07], [u1 - 0.07, y + 0.07], [u1 - 0.07, y + 1.65], [u0 + 0.07, y + 1.65]], v - 0.06, tanahPot); t.kulit.kotak(u0, y, v - 0.06, u1, y + 0.07, v, putih, "k"); t.kulit.kotak(u0, y + 1.65, v - 0.06, u1, y + 1.72, v, putih, "k"); t.kulit.kotak(s > 0 ? u0 : u1 - 0.07, y, v - 0.06, s > 0 ? u0 + 0.07 : u1, y + 1.72, v, putih, "k") }
    // the ring walk: treads between its outer and inner edge
    for (let i = 0; i + 1 < PUTAR.length; i++) {
      const [oa, ob, ia, ib, za] = PUTAR[i]!, [oc, od, ic, id, zb] = PUTAR[i + 1]!, n = Math.max(1, Math.round((zb - za) / 0.16))
      for (let k = 0; k < n; k++) {
        const f = k / n, g = (k + 1) / n, v = zb - za < 0.01 ? za : za + ((k + 1) * (zb - za)) / n, w = v - (zb - za) / n, L = (p: number, q: number, r: number) => p + (q - p) * r
        const O0: Xy = [L(oa, oc, f), L(ob, od, f)], O1: Xy = [L(oa, oc, g), L(ob, od, g)], I0: Xy = [L(ia, ic, f), L(ib, id, f)], I1: Xy = [L(ia, ic, g), L(ib, id, g)]
        B4([[I0[0], I0[1], v], [O0[0], O0[1], v], [O1[0], O1[1], v], [I1[0], I1[1], v]], lantaiGelap)
        if (zb - za > 0.01) { B4([[O0[0], O0[1], w], [I0[0], I0[1], w], [I0[0], I0[1], v], [O0[0], O0[1], v]], lantaiGelap, true); const e = 0.06 / Math.max(0.2, Math.hypot(O1[0] - O0[0], O1[1] - O0[1])); B4([[I0[0], I0[1], v + 0.004], [O0[0], O0[1], v + 0.004], [L(O0[0], O1[0], e), L(O0[1], O1[1], e), v + 0.004], [L(I0[0], I1[0], e), L(I0[1], I1[1], e), v + 0.004]], hidung) }
      }
      // outer wall: its face towards the walk, the parapet above the plaza
      if (i < 5) {
        B4([[oa, ob, F - 0.2], [oc, od, F - 0.2], [oc, od, PUNCAK], [oa, ob, PUNCAK]], putih, true)
        t.kulit.balok([X(oa) + s * 0.12, ob - (i < 2 ? 0.12 : 0), PUNCAK - 0.6], [X(oc) + s * 0.12, od + (i > 2 ? 0.12 : 0), PUNCAK - 0.6], 0.36, 1.2, putih); t.kulit.pipa([[X(oa) + s * 0.1, ob, PUNCAK + 0.13], [X(oc) + s * 0.1, od, PUNCAK + 0.13]], 0.034, 7, baja)
      }
      // inner wall: low, climbing with the walk
      const pa = Math.max(za, i === 0 ? LERENG.z1 : za) + 0.97, pb = zb + 0.97
      B4([[ic, id, zb - 0.4], [ia, ib, za - 0.4], [ia, ib, pa], [ic, id, pb]], putih, true)
      const dx = ic - ia, dy = id - ib, D = Math.hypot(dx, dy) || 1, nx = (-dy / D) * 0.3, ny = (dx / D) * 0.3
      if (i < 5) { B4([[ia + nx, ib + ny, T + 3], [ic + nx, id + ny, T + 3], [ic + nx, id + ny, pb], [ia + nx, ib + ny, pa]], putih, true); B4([[ia, ib, pa], [ic, id, pb], [ic + nx, id + ny, pb], [ia + nx, ib + ny, pa]], putih) }
      t.kulit.pipa([[X(ia + nx / 2), ib + ny / 2, pa + 0.12], [X(ic + nx / 2), id + ny / 2, pb + 0.12]], 0.034, 7, baja)
    }
    // white terraces curve round inside the ring, stained along their edges
    const cd = TM, cy = YP, tepiDalam: ReadonlyArray<Xy> = [[TM, 353.4], [5.9, 353.95], [10.15, 355.25], [10.15, 358.2], [5.54, YP]]
    const jauh = (g: number) => { let r = 9; const ux = Math.cos(g), uy = Math.sin(g); for (let i = 0; i + 1 < tepiDalam.length; i++) { const [px, py] = tepiDalam[i]!, [qx, qy] = tepiDalam[i + 1]!, ex = qx - px, ey = qy - py, D = ux * ey - uy * ex; if (Math.abs(D) < 1e-6) continue; const u = ((px - cd) * ey - (py - cy) * ex) / D, v = ((px - cd) * uy - (py - cy) * ux) / D; if (u > 0.05 && v >= -0.01 && v <= 1.01) r = Math.min(r, u) } return r }
    const noda: Cat = { b: B.beton, w: 0xb9a176, k: 0.7 }
    for (let k = 0; k < 4; k++) {
      const r0 = k === 0 ? 0 : 1.3 + k * 1.25, r1 = k === 3 ? 99 : 1.3 + (k + 1) * 1.25, v = F - 0.55 + k * 0.42, m = 14
      for (let i = 0; i < m; i++) {
        const g0 = -Math.PI / 2 + (i / m) * (Math.PI / 2), g1 = -Math.PI / 2 + ((i + 1) / m) * (Math.PI / 2), R0 = jauh(g0), R1 = jauh(g1), p = (g: number, r: number): Xy => [cd + Math.cos(g) * r, cy + Math.sin(g) * r]
        if (r0 >= Math.min(R0, R1)) continue
        const A = p(g0, r0), Bq = p(g0, Math.min(r1, R0)), C = p(g1, Math.min(r1, R1)), D = p(g1, r0)
        B4([[A[0], A[1], v], [Bq[0], Bq[1], v], [C[0], C[1], v], [D[0], D[1], v]], putih)
        if (k > 0) { B4([[A[0], A[1], v - 0.42], [D[0], D[1], v - 0.42], [D[0], D[1], v], [A[0], A[1], v]], putih, true); const E = p(g0, r0 + 0.16), G = p(g1, r0 + 0.16); B4([[A[0], A[1], v + 0.005], [E[0], E[1], v + 0.005], [G[0], G[1], v + 0.005], [D[0], D[1], v + 0.005]], noda) }
      }
    }
  }

  // ------------------------------------------------------------ the portal: a slanted arch, six recesses above it
  {
    const rusukBawah = (d: number) => (d < 1.55 ? 11.75 : 11.75 - ((d - 1.55) * 2.03) / 3.03), rusukAtas = (d: number) => (d < 1.75 ? 12.37 : 12.37 - ((d - 1.75) * 1.92) / 2.83), W = 5.6
    const ceruk: ReadonlyArray<readonly [number, number]> = [[0.12, 1.28], [1.56, 3.07], [3.32, 4.4]], atasCeruk = 13.95, y = YP
    for (const s of [-1, 1]) {
      const q = (p: ReadonlyArray<readonly [number, number, number]>, cat: Cat) => { const r = p.map(([d, dy, v]): V3 => [CX + s * d, y + dy, v]); t.kulit.bidang(s > 0 ? r : r.reverse(), cat) }
      const tegak = (a0: number, b0: number, bawah: (d: number) => number, atas: number, dy: number, cat: Cat) => { for (const [p, r] of a0 < 1.75 && b0 > 1.75 ? [[a0, 1.75], [1.75, b0]] as const : [[a0, b0]] as const) q([[p, dy, bawah(p)], [r, dy, bawah(r)], [r, dy, atas], [p, dy, atas]], cat) }
      let d = 0
      for (const [p, r] of ceruk) {
        tegak(d, p, rusukAtas, atasCeruk, 0, putih); tegak(p, r, rusukAtas, atasCeruk, 0.5, relung)
        q([[p, 0, rusukAtas(p)], [p, 0.5, rusukAtas(p)], [p, 0.5, atasCeruk], [p, 0, atasCeruk]], putih); q([[r, 0.5, rusukAtas(r)], [r, 0, rusukAtas(r)], [r, 0, atasCeruk], [r, 0.5, atasCeruk]], putih); q([[p, 0.5, atasCeruk], [r, 0.5, atasCeruk], [r, 0, atasCeruk], [p, 0, atasCeruk]], polosPutih)
        for (const [u, v] of p < 1.75 && r > 1.75 ? [[p, 1.75], [1.75, r]] as const : [[p, r]] as const) q([[u, 0, rusukAtas(u)], [v, 0, rusukAtas(v)], [v, 0.5, rusukAtas(v)], [u, 0.5, rusukAtas(u)]], putih)
        d = r
      }
      tegak(d, TM, rusukAtas, atasCeruk, 0, putih); q([[TM, 0, T + 3], [W, 0, T + 3], [W, 0, atasCeruk], [TM, 0, atasCeruk]], putih); q([[0, 0, atasCeruk], [W, 0, atasCeruk], [W, 0, PUNCAK], [0, 0, PUNCAK]], putih)
      // the rib follows the opening and stands proud of the wall
      for (const [u, v] of [[0, 1.55], [1.55, 1.75], [1.75, TM]] as const) {
        q([[u, -0.4, rusukBawah(u)], [v, -0.4, rusukBawah(v)], [v, -0.4, rusukAtas(v)], [u, -0.4, rusukAtas(u)]], putih); q([[u, -0.4, rusukAtas(u)], [v, -0.4, rusukAtas(v)], [v, 0, rusukAtas(v)], [u, 0, rusukAtas(u)]], putih); q([[v, -0.4, rusukBawah(v)], [u, -0.4, rusukBawah(u)], [u, 0.5, rusukBawah(u)], [v, 0.5, rusukBawah(v)]], polosPutih)
      }
      // the tunnel: walls, sloping ceiling, a second white frame; the steel gate behind it belongs to terowongan.ts
      const beton: Cat = { b: B.beton, w: 0x6f6c66, k: 0.6 }, y1 = 5
      q([[TM, y1, T], [TM, 0, T], [TM, 0, rusukBawah(TM)], [TM, y1, rusukBawah(TM)]], beton); q([[TM, y1, rusukBawah(TM)], [TM, 0.5, rusukBawah(TM)], [1.55, 0.5, 11.75], [1.55, y1, 11.75]], beton); q([[1.55, y1, 11.75], [1.55, 0.5, 11.75], [0, 0.5, 11.75], [0, y1, 11.75]], beton)
      const bing: ReadonlyArray<readonly [Xy, Xy]> = [[[0, 11.45], [1.4, 11.45]], [[1.4, 11.45], [4.2, 9.5]], [[4.2, 9.5], [4.2, 7.4]], [[4.2, 7.4], [3.7, T]]]
      for (const [p, r] of bing) t.kulit.balok([CX + s * p[0], y + 3, p[1]], [CX + s * r[0], y + 3, r[1]], 0.4, 0.34, putih)
    }
    // the parapet of the balcony, posts along its open north side
    t.kulit.kotak(CX - W, y, PUNCAK - 1.1, CX + W, y + 0.34, PUNCAK, putih, "sk"); t.kulit.pipa([[CX - W, y + 0.16, PUNCAK + 0.12], [CX + W, y + 0.16, PUNCAK + 0.12]], 0.034, 8, baja)
    // the step up from the street closes the edge of the walk
    t.kulit.kotak(CX - 6.7, 362.78, PUTAR[6]![4] - 0.9, CX + 6.7, 362.93, PUTAR[6]![4] + 0.004, { b: B.beton, w: 0xb4b0a5, k: 0.5 }, "k")
    for (let i = 0; i < 7; i++) t.kulit.kotak(CX - 5.7 + i * 1.9 - 0.32, 362.55, ATAS - 0.3, CX - 5.7 + i * 1.9 + 0.32, 362.9, ATAS + 0.95, putih)
    l.terang(CX, 356, -6, 9, 0.6); l.terang(CX, 366, -7, 9, 0.9)
  }
  // round planters on the west plaza
  for (const y of [337.2, 331.3, 299.2, 293.6]) { const zg = l.z(-16.8, y) - 0.02; t.kulit.silinder(-16.8, y, zg - 0.2, zg + 0.46, 1.4, 1.4, 28, putih, false); t.kulit.cincin(-16.8, y, zg + 0.46, 1.12, 1.4, 28, putih); t.kulit.busur(-16.8, y, 1.12, zg + 0.3, zg + 0.46, 28, putih, 0, Math.PI * 2, true); t.kulit.cakram(-16.8, y, zg + 0.34, 1.12, 24, { b: B.rumputtipis, w: 0x5a6b3a }); for (let i = 0; i < 7; i++) t.juntai(a, -16.8 + (a() - 0.5) * 1.3, y + (a() - 0.5) * 1.3, zg + 0.5, 0.35, 0.42, 0.2, 20, [0x5a7a36, 0x7d8f3a], 0.06, "hati") }
}
