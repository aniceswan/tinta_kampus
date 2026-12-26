/**
 * Tepi Jl. Ganesha di muka kampus dan halaman kedua paviliun gerbang. Di sisi kampus: tembok putih ganda berisi pagar tanaman,
 * trotoar, lalu jalur hijau dengan bangku lengkung sampai kerb. Di seberangnya: trotoar baru, tenda pedagang, dan pulau segitiga
 * di mulut Jl. Skanda.
 *
 * Letaknya dari ortofoto ITB 2016 (bentuk tanahnya di alat-itb/tapak.py); ukuran tenda dan warnanya juga dari sana. Tinggi tembok
 * dan pagar besinya diperkirakan, sebab tidak ada foto jalan yang memperlihatkannya.
 */
import { OSM_CAMPUS } from "../../data/osm.ts"
import { seeded, toSegment } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { ALUN } from "../alun.ts"
import { B, betonAbu, type Cat, type Tukang, type V3 } from "../gedung/tukang.ts"
import { HIJAU } from "../lapis.ts"
import { geser, saring, sepanjang } from "./garis.ts"
import type { Petak } from "./jalan.ts"
import { catPutih, type Lahan } from "./lahan.ts"
import { lampuBola } from "./taman.ts"

const TAU = Math.PI * 2, PI = Math.PI
/** Tembok dalam di barat dan timur gerbang, dari barat ke timur; sama dengan TEMBOK_B dan TEMBOK_T di tapak.py. */
const TEMBOK_B: ReadonlyArray<Xy> = [[-175.4, -256], [-165.4, -252.6], [-159.4, -249.4], [-151.4, -246.2], [-140.4, -241], [-129.4, -236.2], [-120.9, -233.9], [-111.4, -231], [-89.4, -224], [-80.4, -221.4], [-75.4, -219.9], [-66.9, -218], [-54.9, -215.9], [-45.4, -214.4], [-35.4, -212.8], [-26.4, -212.1], [-15.8, -211.6]]
const TEMBOK_T: ReadonlyArray<Xy> = [[24.1, -211], [35.6, -211], [44.6, -211], [50.6, -211.7], [60.6, -213.3], [71.1, -215.4], [78.6, -217], [85.1, -219.1], [93.6, -222.2], [100.6, -225.2], [107.1, -228], [112.9, -230.5], [129.8, -237.1], [144.8, -243.4], [150.6, -245.8], [158.6, -249]]
/** Celah untuk jalan servis kecil di x ≈ −49. */
const CELAH: readonly [number, number] = [-50.9, -47.1]

const batu: Cat = { b: B.batukali, w: 0x7d766b, k: 0.6 }, kapur: Cat = { b: B.plester, w: 0xd6d0c0, k: 0.6 }, besi: Cat = { b: B.polos, w: 0x24292a, k: 0.4, r: 0.8, m: 0.2 }, krem: Cat = { b: B.beton, w: 0xcfc4ac, k: 0.45 }, putih: Cat = { b: B.beton, w: 0xd8d2c4, k: 0.55 }
const TUA = [0x35491f, 0x3f5525, 0x2d3f1a], MUDA = [0x556f2f, 0x4a632a]

/** Pohon di jalur hijau dan pulau segitiga: x, y, jari-jari tajuk, tinggi, jenis. */
export const POHON_GANESHA: ReadonlyArray<readonly [number, number, number, number, string, number?]> = [
  [-73.6, -224.4, 3.6, 9, "kecil"], [-57.4, -220.4, 4, 10, "rindang", 5], [-62.6, -221.4, 3, 8, "kecil"], [47, -218, 2.6, 6.4, "kecil"], [61.4, -218.2, 2.4, 6, "kecil"], [107.4, -232.4, 4.8, 11, "rindang", 5], [-104, -233.6, 3, 8, "kecil"], [-118.6, -238.4, 2.5, 6.4, "kecil"],
  [-42.4, -236.6, 2.4, 6.4, "palem"], [-41.4, -239, 2.2, 5.6, "palem"]
]

export function tepiGanesha(ambil: Petak) {
  marka(ambil); tembokGanda(ambil); jalurHijau(ambil); pulauSkanda(ambil(-40, -235)); pedagang(ambil); trotoarSelatan(ambil)
  halamanBarat(ambil(-30, -195)); halamanTimur(ambil(34, -195))
}

/** Garis tengah putus-putus dan garis tepi selatan di sepanjang apron, seperti yang tampak pudar di ortofoto. */
function marka(ambil: Petak) {
  const c = { ...catPutih, k: 0.72 }, jalan = OSM_CAMPUS.roads.find((r) => r.id === 4936382)
  if (jalan) sepanjang(geser(jalan.p, 0.6), 7.8, (x, y, g) => { const e = 1.5, d: Xy = [Math.cos(g) * e, Math.sin(g) * e], l = ambil(x, y); if (!(x > -14 && x < 19)) l.garis([[x - d[0], y - d[1]], [x + d[0], y + d[1]]], 0.12, c, null, { lapis: "aspal" }) })
  for (const [A, C] of ruas([[20.6, -227], [43.6, -227], [53.6, -227.5], [63.6, -229.3], [73.6, -231.6], [83.6, -234.7], [95.6, -238.6], [106, -242]], 8)) ambil(A[0], A[1]).garis([A, C], 0.12, c, null, { lapis: "aspal" })
}

/** Batang pohon hasil citra yang jatuh di tembok atau di tengah trotoar pindah ke halaman kampus atau ke jalur hijau. */
export function sisihTembok(x: number, y: number): Xy | null {
  if (y > -196 || y < -262 || Math.abs(x) > 180) return null
  for (const p of [TEMBOK_B, TEMBOK_T]) for (let i = 0; i + 1 < p.length; i++) {
    const a = p[i]!, b = p[i + 1]!, s = toSegment(x, y, a, b), L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L
    if (s.distance > 3 || (x - a[0]) * (b[0] - a[0]) + (y - a[1]) * (b[1] - a[1]) < 0 || (x - b[0]) * (b[0] - a[0]) + (y - b[1]) * (b[1] - a[1]) > 0) continue
    // d: metres from the inner wall towards the street
    const d = (x - a[0]) * nx + (y - a[1]) * ny, ke = d < -0.7 || d > 3.2 ? null : d < 0.4 ? -1.1 : 3.5
    if (ke !== null) return [x + nx * (ke - d), y + ny * (ke - d)]
  }
  return null
}

/** Tembok batu kali berbibir putih dari a ke b; puncaknya sejajar tanah. */
function tembok(l: Lahan, a: Xy, b: Xy, h: number, e: number, kepala = kapur): Tukang {
  const L = Math.hypot(b[0] - a[0], b[1] - a[1]), A = l.z(a[0], a[1]), C = l.z(b[0], b[1]), m = Math.min(A, C) - 0.5, t = l.di(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), 0), q = e / 2
  t.kulit.bidang([[0, -q, m], [L, -q, m], [L, -q, C + h], [0, -q, A + h]], batu); t.kulit.bidang([[L, q, m], [0, q, m], [0, q, A + h], [L, q, C + h]], batu)
  t.kulit.balok([-0.01, 0, A + h + 0.035], [L + 0.01, 0, C + h + 0.035], e + 0.07, 0.07, kepala)
  return t
}
/** Tiang tembok berkepala. */
function pilar(l: Lahan, x: number, y: number, g: number, s: number, h: number) {
  const j = l.di(x, y, g).kulit; j.kotak(-s, -s, -0.5, s, s, h, batu, "ka"); j.kotak(-s - 0.05, -s - 0.05, h, s + 0.05, s + 0.05, h + 0.09, kapur, ""); j.kotak(-s + 0.06, -s + 0.06, h + 0.09, s - 0.06, s - 0.06, h + 0.16, kapur, "k")
}
/** Bagi jalur menjadi potongan pendek supaya mengikuti tanah dan jatuh di petaknya masing-masing. */
function ruas(p: ReadonlyArray<Xy>, maks: number): Array<readonly [Xy, Xy]> {
  const o: Array<readonly [Xy, Xy]> = []
  for (let i = 0; i + 1 < p.length; i++) { const a = p[i]!, b = p[i + 1]!, n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / maks)), d = (k: number): Xy => [a[0] + ((b[0] - a[0]) * k) / n, a[1] + ((b[1] - a[1]) * k) / n]; for (let k = 0; k < n; k++) o.push([d(k), d(k + 1)]) }
  return o
}

function tembokGanda(ambil: Petak) {
  const a = seeded(81), JARAK = 0.74
  for (const p of [TEMBOK_B, TEMBOK_T]) for (const q of saring(p, (x) => x < CELAH[0] || x > CELAH[1], 0.25)) {
    for (const [A, C] of ruas(q, 4.6)) {
      const l = ambil(A[0], A[1]), t = tembok(l, A, C, 0.56, 0.24), z = (v: Xy) => l.z(v[0], v[1]), L = Math.hypot(C[0] - A[0], C[1] - A[1])
      t.jeruji([0, 0, z(A) + 0.6], [L, 0, z(C) + 0.6], 1.12, besi, 0.15, 0.017); t.kulit.balok([0, 0, z(A) + 0.6], [0, 0, z(A) + 1.82], 0.065, 0.065, besi)
    }
    // the outer wall is lower; a clipped hedge fills the trough between the two
    const luar = geser(q, -JARAK), tengah = geser(q, -JARAK / 2)
    for (const [A, C] of ruas(luar, 4.6)) tembok(ambil(A[0], A[1]), A, C, 0.36, 0.22)
    for (const [A, C] of ruas(tengah, 4.6)) { const l = ambil(A[0], A[1]), dekat = Math.abs(A[0]) < 95; l.di(0, 0, 0, 0); l.t.pagar(a, [A, C].map(([x, y]): V3 => [x, y, l.z(x, y) + 0.12]), 0.44, 0.58, TUA, { pucuk: MUDA, s: dekat ? 0.1 : 0.16, rapat: dekat ? 1 : 0.6 }) }
    for (const [i, s] of [[0, 1], [q.length - 1, -1]] as const) { const v = q[i]!, w = q[i + s]!, g = Math.atan2((w[1] - v[1]) * s, (w[0] - v[0]) * s), dekat = Math.abs(v[0] - (CELAH[0] + CELAH[1]) / 2) < 4; for (const u of [0, -JARAK]) pilar(ambil(v[0], v[1]), v[0] - Math.sin(g) * u, v[1] + Math.cos(g) * u, g, u ? 0.17 : 0.24, dekat && !u ? 2 : u ? 0.5 : 0.92) }
  }
  // the service lane's sliding gate stands open behind the eastern wall
  const l = ambil(-45, -214), g = 0.157; l.di(-46.7, -214.2, g); const t = l.t, W = 3.9
  for (const z of [0.12, 0.9, 1.66]) t.kulit.balok([0, 0.26, z], [W, 0.26, z], 0.05, 0.07, besi); for (const x of [0, W / 2, W]) t.kulit.balok([x, 0.26, 0.1], [x, 0.26, 1.7], 0.06, 0.06, besi, false)
  for (let x = 0.14; x < W; x += 0.14) t.rinci.balok([x, 0.26, 0.12], [x, 0.26, 1.66], 0.02, 0.02, besi, false)
  l.garis([[-50.8, -214.9], [-42.8, -213.5]], 0.06, { b: B.polos, w: 0x55585a, k: 0.5, r: 0.6, m: 0.5 }, null, { dz: 0.02 })
}

/** Jarak dari tembok ke kerb jalan, dicari di lapisan tanahnya. */
function lebarJalur(l: Lahan, x: number, y: number, g: number): number {
  for (let d = 3; d < 13; d += 0.25) if (l.tanah.lapisDi(x + Math.sin(g) * d, y - Math.cos(g) * d) === "aspal") return d
  return 0
}

/** Perdu yang tumbuh berkelompok di antara trotoar dan kerb, tepi putih trotoarnya, dan bangku-bangku lengkung. */
function jalurHijau(ambil: Petak) {
  const a = seeded(82)
  for (const p of [TEMBOK_B, TEMBOK_T]) {
    for (const [A, C] of ruas(geser(p, -2.7), 2)) { const l = ambil(A[0], A[1]); if ([A, C].every(([x, y]) => l.tanah.lapisDi(x, y) !== "aspal")) l.garis([A, C], 0.2, p === TEMBOK_T ? kapur : krem, null, { lapis: "trotoar", dz: 0.014 }) }
    sepanjang(p, 1.7, (x, y, g, s) => {
      const l = ambil(x, y), D = lebarJalur(l, x, y, g), rapat = 0.5 + 0.45 * Math.sin(s * 0.19 + (p === TEMBOK_B ? 1 : 3)) * Math.sin(s * 0.061)
      if (D < 4.4 || (x > -53 && x < -45.4)) return
      for (let k = 0; k < 2; k++) {
        if (a() > rapat) continue
        const d = 3.4 + a() * (D - 4), u = (a() - 0.5) * 1.6, X = x + Math.sin(g) * d + Math.cos(g) * u, Y = y - Math.cos(g) * d + Math.sin(g) * u
        if (l.tanah.lapisDi(X, Y) !== "rumput" || BANGKU.some(([bx, by]) => Math.hypot(bx - X, by - Y) < 2.6)) continue
        const m = a(), r = 0.35 + a() * 0.45, z = l.z(X, Y) - 0.04; l.di(0, 0, 0, 0)
        if (m < 0.42) l.t.perdu(a, X, Y, z, r, r * (1 + a() * 0.5), TUA, { jenis: "lebar", pucuk: MUDA })
        else if (m < 0.62) l.t.perdu(a, X, Y, z, r * 0.9, r * 1.1, [0x6f8a30, 0x7f9a3a, 0x8da545], { jenis: "hati" })
        else if (m < 0.76) l.t.perdu(a, X, Y, z, r * 0.8, r * 1.2, [0x6b2f2c, 0x7d3a30, 0x54302a], { jenis: "hati" })
        else if (m < 0.88) for (let i = 0; i < 3; i++) l.t.roset(a, X + (a() - 0.5) * 0.5, Y + (a() - 0.5) * 0.5, z, { n: 13, l: 0.6 + a() * 0.3, lebar: 0.045, tegak: [1.3, 0.7], lengkung: 0.8, w: [0x5d7434, 0x6b8340, 0x7d8f4a] })
        else l.t.perdu(a, X, Y, z, r, r * 1.1, TUA, { jenis: "lebar", bunga: { lapis: "kongea", w: [0xb8506a, 0xc4603e, 0xb98a3a], kadar: 0.18 } })
      }
    })
  }
  // the clipped bed west of the gate: hedges on three sides and a round bush in the middle
  { const l = ambil(-40, -219), z = (x: number, y: number): V3 => [x, y, l.z(x, y) - 0.04]; l.di(0, 0, 0, 0); l.t.pagar(a, [z(-46, -217.6), z(-44.8, -221.6)], 0.4, 0.5, TUA, { pucuk: MUDA }); l.t.pagar(a, [z(-44.4, -221.7), z(-33.4, -220.3)], 0.4, 0.45, TUA, { pucuk: MUDA }); l.t.pagar(a, [z(-34.8, -215.8), z(-33, -219.9)], 0.4, 0.5, TUA, { pucuk: MUDA }); const [x, y, w] = z(-41.7, -218.8); l.t.perdu(a, x, y, w, 1.35, 1.7, [0x33491f, 0x3d5525], { jenis: "pagar", pucuk: MUDA, s: 0.11 }) }
  for (const [x, y, g] of BANGKU) bangkuLengkung(ambil(x, y), x, y, g)
}

/** Bangku setengah lingkaran di tepi trotoar, terbuka ke arahnya. */
const BANGKU: ReadonlyArray<readonly [number, number, number]> = [[47.3, -215.6, -0.1], [74.8, -220.4, -0.24], [-107.4, -234, 0.29]]
function bangkuLengkung(l: Lahan, x: number, y: number, g: number) {
  l.di(x, y, g); const j = l.t.kulit, c: Cat = { b: B.beton, w: 0xd9d5ca, k: 0.6 }, r0 = 1.18, r1 = 1.62, h = 0.43
  j.cincin(0, 0, h, r0, r1, 26, c, PI, TAU); j.busur(0, 0, r1, h - 0.09, h, 26, c, PI, TAU); j.busur(0, 0, r0, h - 0.09, h, 26, c, PI, TAU, true); j.cincin(0, 0, h - 0.09, r0, r1, 26, c, PI, TAU, true)
  j.busur(0, 0, r1 - 0.1, -0.2, h - 0.08, 26, { ...c, w: 0xa29d92 }, PI, TAU); j.busur(0, 0, r0 + 0.1, -0.2, h - 0.08, 26, { ...c, w: 0xa29d92 }, PI, TAU, true)
  for (const s of [-1, 1]) j.kotak(Math.min(s * r0, s * r1), 0, -0.2, Math.max(s * r0, s * r1), 0.09, h, c, "k")
  j.silinder(0, 0.1, -0.2, 0.62, 0.11, 0.09, 12, c); j.silinder(0, 0.1, 0.62, 0.69, 0.44, 0.44, 22, c)
}

/** Sudut-sudut segi banyak ditumpulkan dengan busur berjari-jari r. */
function tumpul(p: ReadonlyArray<Xy>, r: number, n = 7): Array<Xy> {
  const o: Array<Xy> = []
  for (let i = 0; i < p.length; i++) {
    const a = p[(i + p.length - 1) % p.length]!, b = p[i]!, c = p[(i + 1) % p.length]!, U = Math.hypot(a[0] - b[0], a[1] - b[1]), W = Math.hypot(c[0] - b[0], c[1] - b[1]), u: Xy = [(a[0] - b[0]) / U, (a[1] - b[1]) / U], w: Xy = [(c[0] - b[0]) / W, (c[1] - b[1]) / W]
    const h = Math.acos(u[0] * w[0] + u[1] * w[1]) / 2, d = r / Math.tan(h), m: Xy = [u[0] + w[0], u[1] + w[1]], M = Math.hypot(m[0], m[1]), O: Xy = [b[0] + (m[0] / M) * (r / Math.sin(h)), b[1] + (m[1] / M) * (r / Math.sin(h))]
    let g0 = Math.atan2(b[1] + u[1] * d - O[1], b[0] + u[0] * d - O[0]), g1 = Math.atan2(b[1] + w[1] * d - O[1], b[0] + w[0] * d - O[0]); if (g1 - g0 > PI) g1 -= TAU; if (g0 - g1 > PI) g0 -= TAU
    for (let k = 0; k <= n; k++) { const g = g0 + ((g1 - g0) * k) / n; o.push([O[0] + Math.cos(g) * r, O[1] + Math.sin(g) * r]) }
  }
  o.push(o[0]!); return o
}

/** Pulau segitiga di mulut Jl. Skanda: jalur pucat berkansteen krem mengelilingi rumput kering, dengan tenda di sisi tenggaranya. */
function pulauSkanda(l: Lahan) {
  const a = seeded(83), S: ReadonlyArray<Xy> = [[-50.4, -232.5], [-40.6, -243.9], [-29.4, -229]], luar = tumpul(S, 0.9)
  // the inner kerb is a triangle of its own: moved in from each side, so that its corners stay sharp
  const dalam = S.map((b, i): Xy => { const p = S[(i + 2) % 3]!, q = S[(i + 1) % 3]!, U = Math.hypot(p[0] - b[0], p[1] - b[1]), W = Math.hypot(q[0] - b[0], q[1] - b[1]), u: Xy = [(p[0] - b[0]) / U, (p[1] - b[1]) / U], w: Xy = [(q[0] - b[0]) / W, (q[1] - b[1]) / W], k = 1.24 / Math.abs(u[0] * w[1] - u[1] * w[0]); return [b[0] + (u[0] + w[0]) * k, b[1] + (u[1] + w[1]) * k] })
  for (const p of [geser(luar, 0.13), tumpul(dalam, 0.3)]) l.garis(p, 0.24, krem, null, { lapis: "trotoar", dz: 0.012 })
  // a white line keeps a lane for people on foot along the western kerb of Jalan Skanda
  const jalan = OSM_CAMPUS.roads.find((r) => r.id === 4936385)
  if (jalan) l.garis(geser(jalan.p, -1.6).filter(([, y]) => y < -255 && y > -386), 0.1, { ...catPutih, k: 0.75 }, null, { lapis: "aspal" })
  // dry grass, tufts and low shrubs inside
  l.rona(-41, -234.4, 7.4, 4.4, HIJAU, 0x7c7236, { kuat: 1 })
  l.di(0, 0, 0, 0)
  for (let i = 0; i < 11; i++) { const x = -45 + a() * 9, y = -233.4 - a() * 5; if (l.tanah.lapisDi(x, y) === "rumput") l.t.perdu(a, x, y, l.z(x, y) - 0.04, 0.3 + a() * 0.3, 0.4 + a() * 0.4, i % 3 ? [0x4d6a2c, 0x5b7834] : [0x7a8f3a, 0x8c9c44], { jenis: i % 2 ? "bambu" : "lebar" }) }
}

// -------------------------------------------------------------------- street vendors
const kain = (w: number): Cat => ({ b: B.polos, w, k: 0.35, r: 0.75 }), bambu: Cat = { b: B.polos, w: 0x9a8352, k: 0.4, r: 0.8 }
/** Tenda terpal: empat tiang bambu, lembar atap yang melendut, juntai di tepinya. Sisi −y menghadap pembeli. */
function tenda(l: Lahan, a: () => number, x: number, y: number, g: number, w: number, d: number, warna: number) {
  const t = l.di(x, y, g), W = w / 2, D = d / 2, c = kain(warna), H = 2.12 + a() * 0.14, n = 6
  const z = (u: number, v: number) => H + 0.22 * (v + 1) * 0.5 - 0.1 * (1 - u * u) * (1 - v * v) + 0.05 * Math.sin(u * 5 + v * 3)
  const titik = Array.from({ length: n + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, k): V3 => { const u = -1 + (2 * k) / n, v = -1 + (2 * i) / n; return [u * (W + 0.18), v * (D + 0.18), z(u, v)] }))
  t.kulit.kisi(titik, c); t.kulit.kisi(titik.map((r) => r.map(([p, q, s]): V3 => [p, q, s - 0.012])), { ...c, k: 0.5 }, true)
  // the edge hangs down in shallow scallops
  const tepi = [...titik[0]!, ...titik.slice(1).map((r) => r[n]!), ...titik[n]!.slice(0, n).reverse(), ...titik.slice(1, n).map((r) => r[0]!).reverse()]
  for (let i = 0; i < tepi.length; i++) { const p = tepi[i]!, q = tepi[(i + 1) % tepi.length]!, e = 0.16 + 0.06 * a(), f = 0.16 + 0.06 * a(); t.kulit.bidang([[p[0], p[1], p[2] - e], [q[0], q[1], q[2] - f], q, p], c); t.kulit.bidang([p, q, [q[0], q[1], q[2] - f], [p[0], p[1], p[2] - e]], c) }
  for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) t.kulit.balok([u * W, v * D, -0.05], [u * (W + 0.04), v * D, z(u, v)], 0.045, 0.045, bambu, false)
  for (const v of [-1, 1]) t.rinci.balok([-W, v * D, z(0, v) - 0.03], [W, v * D, z(0, v) - 0.03], 0.035, 0.035, bambu)
}
/** Payung bundar bertiang di atas alas beton. */
export function payung(l: Lahan, x: number, y: number, r: number, warna: number, selang = warna, h = 2.15) {
  const t = l.di(x, y), n = 8, c = kain(warna), e = kain(selang), P = (i: number, q: number, z: number): V3 => { const g = (i / n) * TAU; return [Math.cos(g) * q, Math.sin(g) * q, z] }
  for (let i = 0; i < n; i++) { const m = i % 2 ? c : e, puncak: V3 = [0, 0, h + r * 0.36]; t.kulit.bidang([P(i, r, h), P(i + 1, r, h), puncak], m); t.kulit.bidang([puncak, P(i + 1, r, h - 0.01), P(i, r, h - 0.01)], { ...m, k: 0.5 }); const A = P(i, r, h), C = P(i + 1, r, h), M: V3 = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2, h - 0.2]; t.kulit.bidang([M, C, A], m); t.kulit.bidang([A, C, M], m) }
  t.kulit.silinder(0, 0, 0, h + r * 0.36 + 0.08, 0.024, 0.02, 8, { b: B.polos, w: 0xc9c9c4, k: 0.3, r: 0.5 }); t.kulit.silinder(0, 0, -0.05, 0.1, 0.24, 0.2, 14, betonAbu)
}
/** Bangku plastik pendek. */
function kursiPlastik(t: Tukang, x: number, y: number, w: number) {
  const c: Cat = { b: B.polos, w, k: 0.25, r: 0.6 }; t.rinci.kotak(x - 0.15, y - 0.15, 0.41, x + 0.15, y + 0.15, 0.45, c, ""); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) t.rinci.balok([x + u * 0.17, y + v * 0.17, 0], [x + u * 0.13, y + v * 0.13, 0.42], 0.035, 0.035, c, false)
}
/** Gerobak: rak kaca di atas badan kayu bercat, dua roda, sepasang gagang. */
function gerobak(l: Lahan, a: () => number, x: number, y: number, g: number, warna: number) {
  const t = l.di(x, y, g), j = t.kulit, badan: Cat = { b: B.papan, w: warna, k: 0.35 }, rangka: Cat = { b: B.polos, w: 0xb9bab4, k: 0.35, r: 0.6, m: 0.3 }
  j.kotak(-0.75, -0.32, 0.42, 0.75, 0.32, 0.92, badan, ""); j.kotak(-0.78, -0.35, 0.92, 0.78, 0.35, 0.95, rangka, "k")
  for (const [u, v] of [[-0.72, -0.29], [0.72, -0.29], [0.72, 0.29], [-0.72, 0.29]] as const) j.balok([u, v, 0.95], [u, v, 1.72], 0.03, 0.03, rangka, false)
  j.kotak(-0.86, -0.44, 1.72, 0.86, 0.44, 1.76, badan, ""); j.kotak(-0.7, -0.27, 1.33, 0.7, 0.27, 1.35, rangka, "")
  for (const v of [-0.29, 0.29]) t.bening.bidang(v < 0 ? [[-0.72, v, 0.95], [0.72, v, 0.95], [0.72, v, 1.6], [-0.72, v, 1.6]] : [[0.72, v, 0.95], [-0.72, v, 0.95], [-0.72, v, 1.6], [0.72, v, 1.6]], { b: 0, w: 0xffffff, k: 0.15 })
  for (let i = 0; i < 9; i++) { const u = -0.6 + a() * 1.2, v = -0.16 + a() * 0.32, z = i < 5 ? 0.95 : 1.35; t.rinci.silinder(u, v, z, z + 0.1 + a() * 0.1, 0.05 + a() * 0.04, 0.05, 9, { b: B.polos, w: [0xb5482e, 0xd1a63c, 0xe4e0d4, 0x6b8f3a, 0x7a4a2c][i % 5]!, k: 0.2, r: 0.6 }) }
  for (const v of [-0.38, 0.38]) { t.rinci.pipa(Array.from({ length: 17 }, (_, i): V3 => [-0.2 + Math.cos((i / 16) * TAU) * 0.3, v, 0.3 + Math.sin((i / 16) * TAU) * 0.3]), 0.022, 6, { b: B.polos, w: 0x1c1c1c, k: 0.5 }, false); for (let i = 0; i < 6; i++) t.rinci.balok([-0.2, v, 0.3], [-0.2 + Math.cos((i / 6) * TAU) * 0.29, v, 0.3 + Math.sin((i / 6) * TAU) * 0.29], 0.01, 0.01, rangka, false) }
  j.balok([0.62, -0.26, 0], [0.62, -0.26, 0.42], 0.05, 0.05, badan, false); j.balok([0.62, 0.26, 0], [0.62, 0.26, 0.42], 0.05, 0.05, badan, false)
  for (const v of [-0.24, 0.24]) j.balok([0.75, v, 0.86], [1.18, v, 0.88], 0.04, 0.04, badan)
}

function pedagang(ambil: Petak) {
  const a = seeded(84), KURSI = [0xb5302a, 0x2a5ca8, 0x2f7a4a, 0xd9a520]
  const lapak = (x: number, y: number, g: number, w: number, d: number, warna: number, cat: number) => {
    const l = ambil(x, y); tenda(l, a, x, y, g, w, d, warna); gerobak(l, a, x + Math.sin(g) * d * 0.22, y - Math.cos(g) * d * 0.22, g, cat)
    const t = l.di(x, y, g); t.kulit.kotak(-w * 0.36, d * 0.2, 0.7, w * 0.36, d * 0.2 + 0.5, 0.73, { b: B.papan, w: 0x8d6a42, k: 0.4 }, ""); for (const u of [-0.33, 0.33]) t.kulit.kotak(w * u - 0.03, d * 0.2 + 0.05, 0, w * u + 0.03, d * 0.2 + 0.45, 0.7, bambu, "ka")
    for (let i = 0; i < 4; i++) kursiPlastik(t, (-0.3 + i * 0.2) * w, d * 0.2 + 0.78 + (a() - 0.5) * 0.12, KURSI[Math.floor(a() * 4)]!)
  }
  // on the triangle, along its south-eastern side
  lapak(-34.5, -235.3, 0.93, 2.5, 2.2, 0x29a8d8, 0x3f7d8a); lapak(-37, -238.1, 0.93, 2.3, 2, 0x5b9fc4, 0x8a5a2e); lapak(-39.2, -240.4, 0.93, 2.3, 2, 0x5b9fc4, 0x2f6b4a)
  payung(ambil(-40, -242), -40.9, -242.6, 0.95, 0xb8322c); payung(ambil(-48, -232), -48.2, -232.9, 0.95, 0xb8322c); payung(ambil(-38, -234), -38.2, -233.7, 1.25, 0xe8e6de); payung(ambil(-38, -234), -39.9, -234.4, 1.2, 0xe8e6de)
  gerobak(ambil(-49, -233), a, -47, -232.4, 0.16, 0xd8d4c6)
  // and east of the park's entrance
  lapak(33.6, -228.9, PI, 2.2, 2.1, 0x5b9fd0, 0x2a5ca8); lapak(36.1, -229.6, PI, 2.1, 2, 0x4f97c9, 0x8a5a2e); lapak(38.9, -230.6, PI - 0.05, 3.4, 2.8, 0x6d64b4, 0x3f7d8a); lapak(42.6, -229.5, PI - 0.05, 3, 2.8, 0xe0683f, 0xb5482e)
  payung(ambil(35, -227), 34.8, -227, 0.8, 0xe6e4dc); payung(ambil(38, -228), 38.4, -227.8, 0.95, 0xe6e4dc)
}

/** Kansteen krem di kedua tepi trotoar selatan, sambungan jalur di muka Taman Ganesha. */
function trotoarSelatan(ambil: Petak) {
  const p: ReadonlyArray<Xy> = [[30.1, -231.2], [34.6, -234.6], [45, -234.9], [62.6, -236.9], [72.6, -238.3], [83.6, -241], [95.6, -245], [107, -248.4]]
  for (const d of [-0.83, 0.83]) for (const [A, C] of ruas(geser(p, d), 7)) ambil(A[0], A[1]).garis([A, C], 0.22, krem, null, { lapis: "trotoar", dz: 0.012 })
}

// -------------------------------------------------------------------- the pavilions' gardens
/** Titik di bingkai paviliun: U dari poros ke luar, y dari bubungannya. */
const V = -176.5
const P = (s: 1 | -1, U: number, y: number): Xy => { const c = Math.cos(ALUN.arah), d = Math.sin(ALUN.arah); return [-2.1 - 0.029 * V + s * U * c - y * d, V + s * U * d + y * c] }
/** Tembok kebun rendah berbibir putih. */
const tembokKebun = (l: Lahan, p: ReadonlyArray<Xy>, h: number) => { for (const [A, C] of ruas(p, 4)) tembok(l, A, C, h, 0.2) }

/** Halaman FTSL: teras ubin merah tua berpayung di muka paviliun, tembok kebun, dan rumput yang mengering. */
function halamanBarat(l: Lahan) {
  const a = seeded(85), t = l.t, ubin: Cat = { b: B.keramik, w: 0x6a4238, k: 0.45, r: 0.8 }, q = (U: number, y: number) => P(-1, U, y)
  { const [x, y] = q(35.8, -7.5), z = l.z(x, y) + 0.05; l.di(x, y, ALUN.arah, z); const j = t.kulit; j.kotak(-4.9, -3, -0.5, 4.9, 3, 0.02, ubin, "k"); for (const [x0, y0, x1, y1] of [[-5, -3.1, 5, -2.96], [-5, 2.96, 5, 3.1], [-5, -3, -4.86, 3], [4.86, -3, 5, 3]] as const) j.kotak(x0, y0, -0.5, x1, y1, 0.05, betonAbu, "k")
    // three parasols over round tables, as the satellite image of 2024 shows them
    for (const x0 of [-3.4, 0, 3.4]) { const [px, py] = q(35.8 - x0, -7.4); payung(l, px, py, 1.25, 0xe9e7df, 0xe9e7df, 2.2); const m = l.di(px, py, ALUN.arah, z + 0.02); m.kulit.silinder(0, 0, 0.68, 0.72, 0.46, 0.46, 22, { b: B.papan, w: 0x6f4c30, k: 0.3 }); for (let i = 0; i < 4; i++) { const g = 0.6 + (i * PI) / 2 + (a() - 0.5) * 0.3, cx = Math.cos(g) * 0.82, cy = Math.sin(g) * 0.82; m.dalam(cx, cy, g + PI / 2, 0, () => kursiBesi(m)) } }
  }
  // the lean-to beside the prow
  { const [x, y] = q(30.4, -5.1); l.di(x, y, ALUN.arah); const j = t.kulit, c: Cat = { b: B.spandek, w: 0xcfc6a4, k: 0.55, r: 0.85 }; j.balok([0, 1.05, 2.92], [0, -1.05, 2.62], 2.5, 0.05, c); for (const u of [-1.15, 1.15]) j.balok([u, -0.98, -0.1], [u, -0.98, 2.62], 0.06, 0.06, besi, false) }
  tembokKebun(l, [q(38.4, -10.6), q(27.2, -10.6)], 0.62); l.di(0, 0, 0, 0)
  for (let i = 0; i < 15; i++) { const [x, y] = q(38 - i * 0.78, -11.2 - (a() - 0.5) * 0.3), m = i > 7 && i < 11; t.perdu(a, x, y, l.z(x, y) - 0.04, 0.42 + a() * 0.2 + (m ? 0.3 : 0), 0.7 + a() * 0.4 + (m ? 0.5 : 0), i % 4 === 1 ? [0x6b2f2c, 0x7d3a30] : TUA, { jenis: i % 4 === 1 ? "hati" : "lebar", pucuk: MUDA }) }
  // the lawn has dried in patches
  l.rona(-21.6, -199, 7, 13.4, HIJAU, 0x6d6728, { dz: 0.012 }); l.rona(-23, -193.6, 4.4, 5.6, 0x6d6728, 0x82763a, { dz: 0.022, kuat: 0.8, pola: 2 }); l.rona(-20.8, -204.6, 3.8, 4, 0x6d6728, 0x82763a, { dz: 0.022, kuat: 0.8, pola: 4 })
}
/** Kursi besi tempa ramping, menghadap −y. */
function kursiBesi(t: Tukang) {
  const j = t.rinci, c: Cat = { b: B.polos, w: 0x24272a, k: 0.35, r: 0.6, m: 0.3 }
  j.silinder(0, 0, 0.44, 0.47, 0.19, 0.19, 14, c); for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) j.balok([u * 0.17, v * 0.17, 0], [u * 0.12, v * 0.12, 0.45], 0.018, 0.018, c, false)
  j.pipa(Array.from({ length: 9 }, (_, i): V3 => { const g = (i / 8) * PI; return [Math.cos(g) * 0.17, 0.17, 0.46 + Math.sin(g) * 0.42] }), 0.011, 6, c, false); for (const u of [-0.07, 0, 0.07]) j.balok([u, 0.17, 0.47], [u, 0.17, 0.84], 0.01, 0.01, c, false)
}

/** Halaman FSRD: rumput lebat di antara tembok kebun putih, lampu bola, dan tembok panjang di sisi timurnya. */
function halamanTimur(l: Lahan) {
  const a = seeded(86), t = l.t
  tembokKebun(l, [[29.6, -186.1], [44, -185.7]], 0.62); tembokKebun(l, [[44.9, -186.2], [44.9, -204.6]], 0.75); tembokKebun(l, [[44.9, -207.6], [44.9, -210.5]], 0.75)
  // the long wall ends in a curl
  tembokKebun(l, Array.from({ length: 7 }, (_, i): Xy => { const g = (i / 6) * (PI / 2); return [43.9 + Math.cos(g) * 1, -204.6 - Math.sin(g) * 1] }), 0.75)
  l.di(0, 0, 0, 0)
  for (let i = 0; i < 19; i++) { const x = 29.4 + i * 0.78, y = -185.2 + (a() - 0.5) * 0.4, b = i > 3 && i < 13; t.perdu(a, x, y, l.z(x, y) - 0.04, (b ? 0.6 : 0.4) + a() * 0.2, (b ? 0.95 : 0.6) + a() * 0.4, i % 5 === 2 ? [0x6f8a30, 0x86a040] : TUA, { jenis: i % 5 === 2 ? "hati" : "lebar", pucuk: MUDA }) }
  for (let i = 0; i < 12; i++) { const y = -187.6 - i * 1.45, x = 44.2 + (a() - 0.5) * 0.2; t.perdu(a, x, y, l.z(x, y) - 0.04, 0.3 + a() * 0.12, 0.42 + a() * 0.2, i % 3 ? TUA : [0x6b2f2c, 0x7d3a30], { jenis: "hati" }) }
  for (const [x, y] of [[35.5, -183.6], [35.8, -181.6], [42.9, -181.7]] as const) lampuBola(l, x, y, 1.5)
  { const [x, y] = [33.4, -180.7] as const; l.di(x, y, ALUN.arah); t.kulit.kotak(-0.8, -1.2, -0.3, 0.8, 1.2, 0.14, putih, "k"); t.kulit.kotak(-0.8, -1.55, -0.3, 0.8, -1.2, 0.02, putih, "k") }
}
