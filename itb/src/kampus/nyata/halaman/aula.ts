/**
 * Halaman kedua aula: selasar beratap undak dari pergola gerbang ke tangga aula, tembok batu kali yang melengkung di mulutnya,
 * lampu tenaga surya, umbul-umbul di muka tempat parkir, padang rumput di utara Aula Barat, dan bedeng di belakangnya.
 *
 * Letak dan tingginya dari foto A2613-ITB-Aula_barat (1 sampai 5) dan -Aula_timur yang kameranya dipecahkan, ortofoto 2016/17,
 * dan citra 2024. Dikarang: tulisan umbul-umbul, selasar timur selain letak atapnya, tanaman di halaman dalamnya, isi bedeng.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, type Cat, type Tukang, type V3 } from "../gedung/tukang.ts"
import { tulis } from "../huruf.ts"
import type { Jaring } from "../jaring.ts"
import { HIJAU } from "../lapis.ts"
import { daunGugur, kerucut } from "./boulevard.ts"
import { BALOK, BALOK_TUA, BATU, jepitan } from "./gerbang.ts"
import { bola } from "./jalan.ts"
import type { Lahan } from "./lahan.ts"
import { lampuBola } from "./taman.ts"

const cat = (w: number, k = 0.3, b: number = B.polos, r = 1, m = 0, e = 0): Cat => ({ b, w, k, r, m, e })
const beton = cat(0xa39c8e, 0.6, B.beton), putih = cat(0xe9e7e1, 0.25, B.polos, 0.65), galvanis = cat(0xa9aeb0, 0.3, B.polos, 0.55, 0.45), hitam = cat(0x1f2022, 0.25, B.polos, 0.8), batang = cat(0x8b7d66, 0.35, B.kulitkasar), batuKali = cat(0x96866c, 0.45, B.batukali)
/** Lis atap undak yang hijau pucat, dan pipa krem di sepanjang bibirnya. */
const PUCAT = cat(0xc3cdb6, 0.35, B.polos, 0.8), PIPA = cat(0xd3ccb6, 0.45, B.polos, 0.7), SENG = cat(0x8d948d, 0.65, B.spandek, 0.9, 0.1), LANGIT = cat(0x3a3531, 0.35, B.papan)

/** Bingkai kedua aula: pusat ruang tengahnya dan arahnya. */
const BARAT = [-65.85, -136.35, 0.028] as const, TIMUR = [69.16, -133.1, 0.028] as const
const bingkai = (l: Lahan, b: readonly [number, number, number]) => l.di(b[0], b[1], b[2], 0)

/** Kotak-kotak tempat pohon dari citra diganti dengan yang di bawah ini. */
export const TATA_ULANG_AULA: ReadonlyArray<readonly [number, number, number, number]> = [[-116, -160.4, -20, -113.4], [-124, -159, -121, -156], [40, -150, 48, -140]]
export const POHON_AULA: ReadonlyArray<readonly [number, number, number, number, string, number?]> = [
  // the lawn north of the western hall: the tall one is measured limb by limb, the next has several stems
  [-32.3, -122.9, 8.4, 18.4, "halamanaula", 0], [-37.6, -109, 6.3, 17, "rumpun", 0], [-48.5, -107, 6.5, 16, "rindang", 0], [-38.4, -111, 2.4, 6.4, "kecil", 1],
  // behind the hall, and one whose crown reaches over Jalan I from the south
  [-103.4, -128, 3.4, 8, "kecil", 1], [-93.6, -168.4, 7.4, 21, "trembesi"], [-118, -156, 8.5, 12, "flamboyan"],
  // the court between the covered walks of the eastern hall
  [31.8, -134.1, 2.3, 7.2, "pinang", 2], [34.4, -134.1, 2.3, 7, "pinang", 2], [32.7, -132.3, 2.2, 6.6, "pinang", 2]
]

/** Kulit tembok sepanjang garis: penampangnya (geseran ke kiri, tinggi dari alas) dari kanan bawah ke kiri bawah, ujungnya tertutup. */
function tembokGaris(j: Jaring, p: ReadonlyArray<V3>, penampang: ReadonlyArray<Xy>, c: Cat, goyang: (i: number, k: number) => number = () => 0) {
  const n = p.length, titik = p.map((q, i) => {
    const a = p[Math.max(0, i - 1)]!, b = p[Math.min(n - 1, i + 1)]!, L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / L, ny = (b[0] - a[0]) / L
    return penampang.map(([d, h], k): V3 => [q[0] + nx * d, q[1] + ny * d, q[2] + h + (k > 0 && k < penampang.length - 1 ? goyang(i, k) : 0)])
  })
  j.kisi(penampang.map((_, k) => titik.map((s) => s[k]!)), c)
  j.bidang([...titik[0]!], c); j.bidang([...titik[n - 1]!].reverse(), c)
}

/** Tiang batu kali setinggi badan dengan balok susun yang melebar ke atas; `za`: sisi bawah balok yang dipikulnya. */
function tiangSusun(t: Tukang, u: number, v: number, z0: number, zb: number, za: number, r = 0.24) {
  t.kolomBatu(u, v, z0 - 0.3, zb, r * 1.1, r, BATU, 1.9)
  const n = Math.max(1, Math.round((za - zb) / 0.15))
  for (let i = 0; i < n; i++) jepitan(t, u, v, zb - 0.01 + ((za - zb) * i) / n, r * 0.55, 1, 0.1 + (0.42 * (i + 1)) / n, (i % 2) as 0 | 1)
  t.kulit.kotak(u - 0.1, v - 0.1, zb - 0.02, u + 0.1, v + 0.1, za + 0.02, BALOK_TUA, "ak")
}

/** Sepetak atap undak: lembar tipis di atas kasau, lis hijau pucat di tepi yang menghadap ke bawah, pipa di kedua bibir panjangnya. */
function atapUndak(t: Tukang, u0: number, u1: number, v0: number, v1: number, z0: number, z1: number, lis: number, muka: "t" | "b") {
  const j = t.kulit, z = (v: number) => z0 + ((v - v0) / (v1 - v0)) * (z1 - z0), P = (u: number, v: number, d = 0): V3 => [u, v, z(v) + d], ut = muka === "t" ? u1 : u0, s = muka === "t" ? 1 : -1
  j.bidang([P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1)], SENG); j.bidang([P(u0, v1, -0.03), P(u1, v1, -0.03), P(u1, v0, -0.03), P(u0, v0, -0.03)], LANGIT)
  for (const v of [v0, v1]) { j.pipa([P(u0, v, 0.02), P(u1, v, 0.02)], 0.032, 7, PIPA); for (let u = u0 + 0.9; u < u1; u += 1.5) t.rinci.pipa([P(u - 0.05, v, 0.02), P(u + 0.05, v, 0.02)], 0.042, 7, PIPA) }
  if (lis > 0) { j.balok(P(ut + s * 0.012, v0, 0.03 - lis / 2), P(ut + s * 0.012, v1, 0.03 - lis / 2), 0.035, lis, PUCAT, true); j.balok(P(ut - s * 0.04, v0 + 0.02, -lis / 2), P(ut - s * 0.04, v1 - 0.02, -lis / 2), 0.05, lis - 0.03, BALOK, true) }
  for (let u = u0 + 0.25; u < u1 - 0.1; u += 0.62) t.rinci.balok(P(u, v0 + 0.03, -0.09), P(u, v1 - 0.03, -0.09), 0.06, 0.11, BALOK, true)
  for (const v of [v0 + 0.42, v1 - 0.42]) j.balok(P(u0 + 0.03, v, -0.21), P(u1 - 0.03, v, -0.21), 0.1, 0.16, BALOK, true)
}

/** Lampu neon telanjang di bawah kasau. */
const neon = (t: Tukang, u: number, v: number, z: number, L: number) => { t.rinci.balok([u, v, z + 0.05], [u + L, v, z + 0.05], 0.07, 0.05, putih); t.rinci.pipa([[u + 0.04, v, z], [u + L - 0.04, v, z]], 0.017, 7, cat(0xf2efdc, 0.1, B.polos, 0.5, 0, 0.9)) }

/** Batang rambat berkayu yang meliuk dari tanah ke atap. */
function sulurKayu(t: Tukang, a: () => number, p: ReadonlyArray<V3>, r: number) {
  const q: Array<V3> = []
  for (let i = 0; i + 1 < p.length; i++) { const b = p[i]!, c = p[i + 1]!; for (let k = 0; k < 4; k++) { const f = k / 4, g = i + k > 0 ? 0.05 : 0; q.push([b[0] + (c[0] - b[0]) * f + (a() - 0.5) * g, b[1] + (c[1] - b[1]) * f + (a() - 0.5) * g, b[2] + (c[2] - b[2]) * f]) } }
  q.push(p[p.length - 1]!)
  t.kulit.pipa(q, (i) => r * (1.15 - 0.5 * (i / q.length)) * (0.88 + 0.24 * Math.abs(Math.sin(i * 1.9))), 7, batang)
}

const HIJAU_RAMBAT = { daun: [0x4c7a26, 0x5b8a2c, 0x436c22], pucuk: [0x86b03a, 0x76a236] }, KUNING_RAMBAT = { daun: [0x647f2e, 0x738f35, 0x557029], pucuk: [0x9cae40, 0x8da23a] }, KERING_RAMBAT = { daun: [0x7a6846, 0x8c7750, 0x655539], kering: [0x8f7a55, 0x6f5d40, 0xa08a62] }
const JINGGA = { bunga: { lapis: "bugenvil" as const, w: [0xe5662a, 0xd9541f, 0xee7d3a], kadar: 0.12, s: 0.55 } }
const kubah = (t: Tukang, a: () => number, u: number, v: number, z: number, r: number, naik: number, turun: number, o: { readonly daun: ReadonlyArray<number>; readonly pucuk?: ReadonlyArray<number>; readonly kering?: ReadonlyArray<number>; readonly bunga?: (typeof JINGGA)["bunga"]; readonly pipih?: readonly [number, number] }) => t.rimbun(a, u, v, z, { r, naik, turun, jenis: "untai", campur: "majemuk", kadarCampur: 0.7, leher: 0.74, s: 0.8, rapat: 1.15, liar: 0.7, ...o })

// ==================================================================================== the western hall's covered walks

function selasarBarat(l: Lahan) {
  const a = seeded(1307), t = bingkai(l, BARAT), j = t.kulit
  // ------------------------------------------------ the northern walk: three roofs that step up towards the hall
  for (const v of [7.13, 3.7]) for (const u of [38.02, 40.17, 42.15]) tiangSusun(t, u, v, 2.2, 4.08, 4.28)
  for (const [v, zb] of [[7.13, 4.12], [3.7, 4.1]] as const) tiangSusun(t, 35.27, v, 2.2, zb, 5.2, 0.29)
  // the stone caps between two roofs
  for (const [u, z] of [[38.2, 4.55], [35.3, 5.12]] as const) for (const v of [7.13, 3.7]) j.kotak(u - 0.16, v - 0.16, z, u + 0.16, v + 0.16, z + 0.24, cat(0x9b958a, 0.5, B.beton), "k")
  atapUndak(t, 37.62, 42.6, 3.2, 7.35, 4.5, 4.56, 0.18, "t"); atapUndak(t, 34.9, 38.12, 3.1, 7.32, 5.03, 5.01, 0.26, "t"); atapUndak(t, 32.2, 35.3, 3.07, 7.32, 5.6, 5.6, 0.25, "t")
  neon(t, 39.2, 5.25, 4.2, 1.2); neon(t, 36.1, 5.25, 4.7, 1.2)
  // six risers up to the floor of the hall, between two flanks of split stone
  const anak = (u0: number, v0: number, v1: number, z0: number, z1: number, n: number, injak: number) => { for (let i = 0; i < n; i++) j.kotak(u0 - (i + 1) * injak - (i === n - 1 ? 0.06 : 0), v0, z0 - 0.3, u0 - i * injak, v1, z0 + ((z1 - z0) * (i + 1)) / n, cat(0x8e877b, 0.6, B.beton), "kb") }
  anak(33.95, 3.9, 7.0, 2.2, 3.25, 6, 0.3)
  const belah = cat(0x857d70, 0.5, B.batubelah)
  j.kotak(33.42, 7.0, 1.95, 35.0, 7.36, 3.44, belah, "k"); j.kotak(32.1, 7.0, 1.95, 33.42, 7.36, 3.88, belah, "k"); j.kotak(32.1, 3.52, 1.95, 34.75, 3.88, 3.5, belah, "k")
  // a trough of concrete on the lower part of the northern flank
  j.kotak(33.44, 6.98, 3.44, 35.0, 7.4, 3.9, cat(0x8f8f8d, 0.45, B.beton), "k"); j.kotak(33.5, 7.04, 3.86, 34.94, 7.34, 3.905, cat(0x4c3f30, 0.7, B.tanah, 1.3), "k")
  // climbers: a green dome on the outer pillar, dry ones by the inner row, a woody stem that winds up the second
  kubah(t, a, 40.17, 7.2, 4.0, 0.98, 0.42, 0.5, HIJAU_RAMBAT); kubah(t, a, 37.7, 3.75, 4.55, 0.7, 0.35, 0.95, KERING_RAMBAT); kubah(t, a, 42.2, 3.6, 4.25, 0.8, 0.35, 0.6, KUNING_RAMBAT)
  for (let i = 0; i < 9; i++) { const u = 37.2 + a() * 1.1, v = 3.6 + a() * 0.5, z = 4.6 + a() * 0.3; t.rinci.pipa([[u, v, z], [u + (a() - 0.5) * 0.7, v + (a() - 0.5) * 0.5, z - 0.3 - a() * 0.2], [u + (a() - 0.5) * 0.9, v + (a() - 0.5) * 0.6, z - 0.8 - a() * 0.7]], 0.012 + a() * 0.012, 5, batang, false) }
  sulurKayu(t, a, [[38.62, 7.36, 2.1], [38.82, 7.34, 2.75], [38.55, 7.4, 3.25], [38.72, 7.38, 3.75], [38.4, 7.3, 4.4]], 0.055); sulurKayu(t, a, [[34.1, 7.7, 2.35], [33.6, 7.62, 2.9], [33.9, 7.55, 3.5], [34.2, 7.4, 4.0]], 0.035)
  // black cables sag from roof to roof up to the eaves of the hall
  for (const d of [0, 0.09, 0.2]) t.kulit.pipa([[42.5, 6.6 + d, 4.62], [40.6, 6.8 + d, 4.66], [39.1, 6.5 + d, 5.06 + d], [37.6, 6.1 + d, 5.2], [36.2, 6.3 + d, 5.12], [35.1, 6.2 + d, 5.74], [33.6, 6.0 + d, 5.86 + d], [32.3, 6.3 + d, 5.95]], 0.019, 5, cat(0x17181a, 0.2, B.polos, 0.7), false)

  // ------------------------------------------------ the southern walk: a lower dark roof and a higher one with a pale board
  for (const [u, zb] of [[36.6, 4.42], [38.9, 4.42], [41.2, 4.42]] as const) tiangSusun(t, u, -3.9, 2.42, zb, 4.86, 0.26)
  for (const u of [38.3, 41.2]) tiangSusun(t, u, -7.4, 2.42, 4.42, 4.86, 0.26)
  tiangSusun(t, 34.75, -3.9, 2.42, 4.6, 5.38, 0.24); tiangSusun(t, 35.0, -7.45, 2.4, 4.3, 5.38, 0.25)
  atapUndak(t, 35.6, 42.05, -7.95, -3.4, 5.3, 5.3, 0.18, "t"); atapUndak(t, 32.1, 35.36, -7.8, -3.5, 5.79, 5.92, 0.27, "t")
  for (const v of [-7.88, -3.47]) j.balok([35.7, v, 5.1], [42.0, v, 5.1], 0.09, 0.3, BALOK_TUA, true)
  neon(t, 35.9, -5.2, 4.78, 1.2); neon(t, 38.6, -5.2, 4.78, 1.2)
  // the floor climbs to the hall as a ramp with cross grooves
  const R0 = 35.0, R1 = 32.1, zr = (u: number) => 2.42 + ((R0 - u) / (R0 - 32.2)) * 0.83, lantai = cat(0x8b8578, 0.65, B.beton)
  for (let i = 0; i < 12; i++) { const p = R1 + ((R0 - R1) * i) / 12, q = R1 + ((R0 - R1) * (i + 1)) / 12, zp = Math.min(3.25, zr(p)), zq = Math.min(3.25, zr(q)); j.bidang([[p, -7.3, zp], [q - 0.03, -7.3, zq + 0.008], [q - 0.03, -4.05, zq + 0.008], [p, -4.05, zp]], lantai); t.rinci.bidang([[q - 0.03, -7.3, zq - 0.004], [q, -7.3, zq - 0.004], [q, -4.05, zq - 0.004], [q - 0.03, -4.05, zq - 0.004]], cat(0x4a463f, 0.8, B.beton)) }
  j.kotak(32.1, -4.08, 2.1, 34.6, -3.72, 3.72, belah, "k"); j.kotak(32.1, -7.62, 2.1, 34.9, -7.26, 3.7, cat(BATU, 0.45, B.batukali), "k")
  // the dome of orange-flowered climber over the end pillar, others on the inner row
  kubah(t, a, 34.62, -7.45, 5.02, 1.05, 0.78, 0.7, { ...HIJAU_RAMBAT, ...JINGGA }); kubah(t, a, 35.75, -3.85, 4.6, 0.42, 0.2, 1.3, HIJAU_RAMBAT); kubah(t, a, 41.2, -7.5, 4.85, 0.95, 0.4, 0.7, HIJAU_RAMBAT)
  sulurKayu(t, a, [[35.35, -3.45, 2.38], [35.55, -3.5, 2.9], [35.1, -3.62, 3.6], [34.95, -3.62, 4.6]], 0.045); sulurKayu(t, a, [[35.7, -3.4, 2.38], [35.62, -3.48, 3.2], [35.3, -3.6, 4.0], [35.75, -3.7, 4.9]], 0.032); sulurKayu(t, a, [[36.1, -3.5, 2.36], [35.8, -3.55, 3.1], [35.1, -3.6, 4.2]], 0.02)
  // a downpipe at the mouth
  j.pipa([[35.3, -7.66, 2.36], [35.31, -7.66, 3.6], [35.12, -7.72, 5.35]], 0.03, 7, cat(0x5f5d57, 0.4, B.polos, 0.8))

  // ------------------------------------------------ a narrow roof along the court joins the two walks
  atapUndak(t, 40.9, 42.0, -3.3, 3.1, 4.95, 4.72, 0, "t"); for (const v of [-1.3, 1.2]) for (const u of [41.05, 41.85]) j.kotak(u - 0.05, v - 0.05, 2.0, u + 0.05, v + 0.05, 4.75, BALOK_TUA, "k")
}

/** Tembok batu kali yang melengkung di mulut selasar selatan, tanggul batu rendah di tepi rumput, dan lampu tenaga surya. */
function mukaBarat(l: Lahan) {
  const a = seeded(1311), t = l.di(0, 0, 0, 0), j = t.kulit, z = (x: number, y: number) => l.tanah.medan.tinggi(x, y)
  // ------------------------------------------------ the curved wall
  const garis: ReadonlyArray<Xy> = [[-32.62, -146.32], [-32.3, -146.0], [-31.85, -145.58], [-31.35, -145.12], [-30.9, -144.62], [-30.6, -144.05], [-30.52, -143.45], [-30.6, -142.95]]
  const H = 3.7, W = 0.19, naik: Array<Xy> = [[-W, 0], [-W, 0.45], [-W, 0.9], [-W * 0.92, 1], [-W * 0.5, 1.02], [W * 0.5, 1.02], [W * 0.92, 1], [W, 0.9], [W, 0.45], [W, 0]]
  { const p = garis.map(([x, y]): V3 => [x, y, z(x, y) - 0.25]), n = p.length, titik = p.map((q, i) => { const b = p[Math.max(0, i - 1)]!, c = p[Math.min(n - 1, i + 1)]!, L = Math.hypot(c[0] - b[0], c[1] - b[1]), nx = -(c[1] - b[1]) / L, ny = (c[0] - b[0]) / L; return naik.map(([d, h]): V3 => [q[0] + nx * d, q[1] + ny * d, q[2] + (H - q[2]) * h + (h > 0.5 ? (a() - 0.5) * 0.025 : 0)]) })
    j.kisi(naik.map((_, k) => titik.map((s) => s[k]!)), batuKali); j.bidang([...titik[n - 1]!].reverse(), batuKali)
    // its free end is round
    t.kolomBatu(p[0]![0], p[0]![1], p[0]![2], H + 0.01, 0.225, 0.215, 0x96866c, 1); j.cakram(p[0]![0], p[0]![1], H + 0.012, 0.215, 12, batuKali) }
  t.perdu(a, -30.9, -144.75, 3.68, 0.14, 0.16, [0xc4ba3c, 0x8fa03a], { jenis: "rumput", s: 0.12 }); t.perdu(a, -32.1, -145.9, 3.68, 0.1, 0.12, [0x7f9a3c], { jenis: "rumput", s: 0.1 })
  // ------------------------------------------------ rubble edging of the lawn, broken here and there
  const tepi: Array<V3> = []
  for (const [p, q] of [[[-39.75, -151.55], [-30.3, -151.98]], [[-30.3, -151.98], [-29.95, -150.6]], [[-29.95, -150.6], [-30.75, -148.15]]] as ReadonlyArray<readonly [Xy, Xy]>) { const n = Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / 0.3); for (let i = tepi.length ? 1 : 0; i <= n; i++) { const x = p[0] + ((q[0] - p[0]) * i) / n, y = p[1] + ((q[1] - p[1]) * i) / n; tepi.push([x + (a() - 0.5) * 0.05, y + (a() - 0.5) * 0.05, z(x, y) - 0.12]) } }
  tembokGaris(j, tepi, [[-0.17, 0], [-0.165, 0.33], [-0.13, 0.39], [0.13, 0.39], [0.165, 0.33], [0.17, 0]], cat(0x7f725d, 0.6, B.batubelah), () => (a() - 0.5) * 0.05)
  for (let i = 0; i < 14; i++) { const p = tepi[Math.floor(a() * tepi.length)]!, r = 0.07 + a() * 0.08; bola(l.t.rinci, p[0] + (a() - 0.5) * 0.7, p[1] - 0.25 - a() * 0.2, z(p[0], p[1]) + r * 0.3, r, cat(0x9d917c, 0.45, B.batualam)) }
  // ------------------------------------------------ the solar lamp on its block
  { const x = -30.35, y = -146.2, z0 = z(x, y), s = l.di(x, y, 0.12, z0), k = s.kulit
    k.kotak(-0.34, -0.34, -0.2, 0.34, 0.34, 0.2, beton, "k"); k.silinder(0, 0, 0.2, 3.45, 0.062, 0.052, 12, galvanis); for (let i = 0; i < 4; i++) { const g = (i * Math.PI) / 2 + 0.78, c = Math.cos(g), e = Math.sin(g); k.balok([c * 0.2, e * 0.2, 0.21], [c * 0.05, e * 0.05, 0.52], 0.012, 0.05, galvanis) }
    k.kotak(-0.62, -0.18, 2.44, -0.12, 0.16, 2.94, cat(0xe4e2da, 0.35, B.polos, 0.6), ""); k.kotak(-0.65, -0.21, 2.92, -0.09, 0.19, 2.96, cat(0xd5d2c8, 0.4, B.polos, 0.6), ""); s.rinci.kotak(-0.33, -0.186, 2.63, -0.14, -0.18, 2.78, cat(0xd77a2c, 0.2), "n"); for (const h of [2.55, 2.84]) s.rinci.dalam(-0.52, -0.183, h, 0.025, 10, hitam)
    s.dalam(0, 0, 0.35, 3.48, () => { const q = s.kulit; q.balok([-0.92, 0, -0.03], [0.92, 0, 0.07], 0.94, 0.04, cat(0x1b2438, 0.35, B.polos, 0.35, 0.1)); for (const v of [-0.47, 0.47]) q.balok([-0.93, v, -0.03], [0.93, v, 0.07], 0.03, 0.05, galvanis); for (const u of [-0.45, 0.45]) q.balok([u, -0.45, -0.05], [u, 0.45, -0.05], 0.04, 0.04, galvanis) })
    k.pipa([[0.14, 0, 2.1], [0.15, 0, 3.12], [0.22, 0.01, 3.32], [0.45, 0.04, 3.46], [2.0, 0.24, 3.82]], 0.026, 8, galvanis); for (const h of [2.2, 3.0]) k.balok([0, 0, h], [0.15, 0, h], 0.05, 0.04, galvanis)
    // the head: long and flat, blue above and grey below
    const kepala = (atas: boolean) => { const n = 9, m = 7, w = atas ? cat(0x4f7fb8, 0.25, B.polos, 0.45) : cat(0xc7c8c4, 0.3, B.polos, 0.55), q = Array.from({ length: m }, (_, i) => Array.from({ length: n }, (_, c): V3 => { const f = (c / (n - 1)) * 0.96 + 0.02, g = (i / (m - 1)) * Math.PI, e = Math.sin(f * Math.PI) ** 0.55; return [1.94 + f * 0.8, 0.23 + f * 0.1 - Math.cos(g) * 0.15 * e, 3.82 + f * 0.17 + (atas ? 1 : -0.8) * Math.sin(g) * 0.075 * e] })); k.kisi(q, w, !atas) }
    kepala(true); kepala(false); l.terang(x + 2.3, y + 0.5, z0 + 3.8, 13, 1.5, 0xf4f3ff) }
  // a lid in the grass beside it, and a stake
  { const x = -30.15, y = -147.8; l.di(x, y, 0.2, z(x, y)).kulit.silinder(0, 0, -0.1, 0.085, 0.46, 0.45, 18, beton); l.di(-30.65, -146.55, 0, z(-30.65, -146.55)).kulit.silinder(0, 0, -0.1, 0.42, 0.03, 0.026, 6, batang) }
  // ------------------------------------------------ fig bushes grown into balls on a skirt of hanging roots
  for (const [x, y, r, zc] of [[-34.3, -149.6, 1.22, 5.0], [-38.5, -146.7, 1.35, 4.6]] as const) {
    const z0 = z(x, y); l.di(0, 0, 0, 0)
    for (let i = 0; i < 11; i++) { const g = a() * 6.28, e = 0.05 + a() * 0.3, q = 0.25 + a() * 0.6; t.kulit.pipa([[x + Math.cos(g) * e * 1.3, y + Math.sin(g) * e * 1.3, z0 - 0.1], [x + Math.cos(g + 0.3) * e, y + Math.sin(g + 0.3) * e, z0 + 0.9], [x + Math.cos(g) * q, y + Math.sin(g) * q, zc - 0.3]], (k) => (0.055 - k * 0.012) * (0.6 + a() * 0.8), 6, cat(0x9a9080, 0.3, B.kulithalus)) }
    t.rimbun(a, x, y, zc, { r, naik: 1.05, turun: 0.95, jenis: "untai", campur: "lebar", kadarCampur: 1, leher: 0.6, s: 0.62, rapat: 1.4, liar: 0.9, ...KUNING_RAMBAT }); t.perdu(a, x, y, z0 - 0.05, 0.75, 0.6, [0x5d7a34, 0x6f8c3c], { jenis: "lebar", s: 0.16 })
  }
  // ------------------------------------------------ the great mass of climbers at the southern wing's corner, on winding stems
  { const s = bingkai(l, BARAT)
    for (const [u, v, h, r, naik, turun] of [[22.6, -20.2, 5.3, 1.7, 1.15, 2.3], [23.9, -21.0, 4.5, 1.25, 0.8, 1.7], [21.3, -20.9, 4.8, 1.3, 0.9, 2.0], [22.9, -18.6, 5.5, 1.2, 0.85, 1.3], [21.9, -22.4, 4.3, 1.5, 0.9, 1.8], [20.4, -21.4, 4.4, 1.1, 0.7, 1.5]] as const) kubah(s, a, u, v, h, r, naik, turun, HIJAU_RAMBAT)
    for (let i = 0; i < 9; i++) { const u = 22.2 + a() * 2.4, v = -21.4 + a() * 1.8; sulurKayu(s, a, [[u, v, 1.75], [u + (a() - 0.5) * 0.9, v + (a() - 0.5) * 0.6, 2.4], [u + (a() - 0.5) * 1.2, v + (a() - 0.5) * 0.9, 3.1], [22.6 + (a() - 0.5), -20.2 + (a() - 0.5), 4.2]], 0.03 + a() * 0.03) } }
}

/** Umbul-umbul di tiang bambu: kain semeter kali tiga, mukanya ke −y bingkai. `z0`: tepi bawah kainnya dari tanah. */
function umbul(l: Lahan, x: number, y: number, arah: number, teks: string, z0 = 1.0, H = 3.05) {
  const a = seeded(Math.round(x * 31 + y * 7) + 5), t = l.di(x, y, arah, l.tanah.medan.tinggi(x, y)), j = t.kulit, f = a() * 6, W = 0.5, lengkung = (z: number, u: number) => 0.05 * Math.sin((z - z0) * 1.5 + f) + 0.05 * u * u * Math.sin(z * 0.9 + f * 2) + 0.05
  const kain = (h: number) => cat(h, 0.12, B.polos, 1.1), P = (u: number, z: number, d = 0): V3 => [u * W, -lengkung(z, u) - d, z], baris = (za: number, zb: number, w: number) => { const m = Math.max(1, Math.round((zb - za) / 0.4)); j.kisi(Array.from({ length: m + 1 }, (_, i) => [-1, -0.5, 0, 0.5, 1].map((u) => P(u, za + ((zb - za) * i) / m))), kain(w)) }
  for (const [p, q, w] of [[0, 0.09, 0xe9e6f0], [0.09, 0.21, 0x3f5a48], [0.21, 0.26, 0xe4e0ec], [0.26, 0.74, 0x7b5aa6], [0.74, 0.83, 0xefecf4], [0.83, 1, 0xd9cfe8]] as const) baris(z0 + H * p, z0 + H * q, w)
  // the reverse is bare cloth
  j.kisi(Array.from({ length: 6 }, (_, i) => [1, 0.5, 0, -0.5, -1].map((u) => P(u, z0 + (H * i) / 5, -0.012))), kain(0xe6e4e6))
  { const r = t.rinci, zc = z0 + H * 0.845, disk: Array<V3> = Array.from({ length: 13 }, (_, i): V3 => { const g = (i / 12) * Math.PI, u = Math.cos(g) * 0.72, z = zc + Math.sin(g) * 0.36; return P(u, z, 0.006) }); r.bidang(disk, kain(0x5b3a8c))
    // stepped roofs drawn in a darker violet
    for (const [k, w, h] of [[0.42, 0.72, 0.05], [0.47, 0.56, 0.05], [0.52, 0.4, 0.05], [0.57, 0.24, 0.06]] as const) { const z = z0 + H * k; r.bidang([P(-w, z, 0.006), P(w, z, 0.006), P(w * 0.72, z + H * h * 0.8, 0.006), P(-w * 0.72, z + H * h * 0.8, 0.006)], kain(0x523a78)) }
    for (const u of [-0.5, -0.17, 0.17, 0.5]) r.bidang([P(u - 0.05, z0 + H * 0.29, 0.006), P(u + 0.05, z0 + H * 0.29, 0.006), P(u + 0.05, z0 + H * 0.42, 0.006), P(u - 0.05, z0 + H * 0.42, 0.006)], kain(0x523a78))
    tulis(r, teks, 0, z0 + H * 0.765, 0.1, kain(0x43316a), { rata: "tengah", tebal: 0.003, y: -lengkung(z0 + H * 0.78, 0) - 0.012 }); tulis(r, "ITB GANESHA", 0, z0 + H * 0.03, 0.075, kain(0x3a4f8c), { rata: "tengah", tebal: 0.003, y: -lengkung(z0 + H * 0.04, 0) - 0.012 }) }
  const bambu = cat(0xb29a5e, 0.35, B.kulithalus, 0.8); j.pipa([[0, 0.02, -0.3], [0.01, 0.02, 1.4], [0, 0.02, z0 + H + 0.05]], 0.024, 7, bambu); for (const z of [z0 + 0.01, z0 + H - 0.01]) j.pipa([P(-1.04, z, -0.02), P(1.04, z, -0.02)], 0.011, 5, bambu)
}

/** Rambu-rambu, umbul-umbul, dan kerucut di tepi parkir Aula Barat. */
function rambuBarat(l: Lahan) {
  for (const [x, y, g] of [[-31.3, -150.65, 0.45], [-39.6, -151.5, 0.4], [-39.2, -150.75, 0.9], [-37.9, -150.6, 0.35], [-35, -150.7, Math.PI + 0.5]] as const) umbul(l, x, y, g, "AULA BARAT", x > -32 ? 0.75 : 1.5)
  const tinggi = (x: number, y: number) => l.tanah.medan.tinggi(x, y), biru = cat(0x1f57b0, 0.2, B.polos, 0.55), tulisPutih = cat(0xf2f1ec, 0.15, B.polos, 0.6)
  // parking: two blue plates one above the other
  { const t = l.di(-35.5, -151, 0.35, tinggi(-35.5, -151)), j = t.kulit; j.silinder(0, 0.03, -0.2, 2.85, 0.03, 0.03, 8, galvanis); j.kotak(-0.27, -0.012, 2.17, 0.27, 0, 2.82, biru, ""); j.kotak(-0.27, -0.012, 1.6, 0.27, 0, 2.13, biru, "")
    tulis(t.rinci, "P", 0, 2.32, 0.36, tulisPutih, { rata: "tengah", tebal: 0.004, y: -0.014 }); t.rinci.kotak(-0.17, -0.016, 1.82, 0.17, -0.012, 1.92, tulisPutih, "n"); t.rinci.bidang([[-0.11, -0.016, 1.92], [0.11, -0.016, 1.92], [0.07, -0.016, 2.02], [-0.07, -0.016, 2.02]], tulisPutih); for (const u of [-0.1, 0.1]) t.rinci.dalam(u, -0.017, 1.8, 0.035, 12, tulisPutih); tulis(t.rinci, "MOBIL", 0, 1.665, 0.07, tulisPutih, { rata: "tengah", tebal: 0.003, y: -0.014 }) }
  // one way ahead, and another sign seen from behind
  { const t = l.di(-40.7, -157.6, 0.75, tinggi(-40.7, -157.6)), j = t.kulit; j.silinder(0, 0.03, -0.2, 2.3, 0.028, 0.028, 8, galvanis); j.dalam(0, -0.004, 2.0, 0.3, 24, biru); t.dalam(0, 0, Math.PI, 0, () => t.kulit.dalam(0, -0.002, 2.0, 0.3, 24, cat(0x8d8f90, 0.4))); t.rinci.kotak(-0.045, -0.01, 1.8, 0.045, -0.006, 2.02, tulisPutih, "n"); t.rinci.bidang([[-0.15, -0.01, 2.02], [0.15, -0.01, 2.02], [0, -0.01, 2.2]], tulisPutih) }
  { const t = l.di(-41.2, -158.1, 0.75 + Math.PI, tinggi(-41.2, -158.1)), j = t.kulit; j.silinder(0, 0.03, -0.2, 2.75, 0.03, 0.03, 8, galvanis); j.dalam(0, -0.004, 2.45, 0.32, 24, cat(0xe9e8e4, 0.2)); j.dalam(0, -0.006, 2.45, 0.32, 24, cat(0xb92a2a, 0.2), 0.25); t.dalam(0, 0, Math.PI, 0, () => t.kulit.dalam(0, -0.002, 2.45, 0.32, 24, cat(0xa3a5a4, 0.4))) }
  kerucut(l, -27.6, -155.6, 0.2)
}

/** Padang rumput di utara Aula Barat: rumputnya tipis di bawah tajuk, daun gugur, tutup bak beton, batu di gundukan tanah. */
function padangUtara(l: Lahan) {
  const a = seeded(1319)
  for (const [x, y, rx, ry, w, k] of [[-26, -107.5, 7.5, 4.6, 0x5d5230, 0.75], [-33, -113.5, 6, 3.4, 0x5b5a2c, 0.6], [-20.5, -112, 3.6, 4, 0x57502d, 0.7], [-38.5, -108.5, 3.8, 3, 0x5a4f35, 0.85], [-47.5, -108, 3.6, 3, 0x594e34, 0.8], [-32.3, -122.9, 1.5, 1.4, 0x5c5236, 0.8], [-44.5, -113.6, 3.2, 1.9, 0x4d4330, 0.9], [-27, -117.5, 6, 3, 0x66772a, 0.55], [-40, -119.6, 5, 2.2, 0x6a7d2b, 0.5]] as const) l.rona(x, y, rx, ry, HIJAU, w, { kuat: k, pola: 1 + a() * 5 })
  daunGugur(l, 700, (r) => { const u = Math.sqrt(r()), g = r() * 6.28; return [-28.5 + Math.cos(g) * u * 11.5, -110.5 + Math.sin(g) * u * 7.5] }, 1321)
  // under the great trees beside the Boulevard: big leathery leaves, bleached to cream and pink-brown
  daunGugur(l, 1500, (r) => { const u = r(), v = r(); return [-9.4 - u * u * 13, -96.5 - v * 22] }, 1322, undefined, [0xcdbda4, 0xb7a187, 0xd9ccb4, 0x9d8268, 0xc7a98e, 0x8a6a4c, 0xbf9f86], 0.72)
  // the lid of a tank: a slab on a low brown frame, with two lifting rings
  { const t = l.di(-21.3, -105.2, 0.05, l.z(-21.3, -105.2)), j = t.kulit, karat = cat(0x9a7f68, 0.6, B.beton)
    // the slab stands in a gutter under a black grating, with a brownish kerb flush with the grass
    for (const [x0, y0, x1, y1] of [[-1.42, -1.3, 1.42, -1.14], [-1.42, 1.14, 1.42, 1.3], [-1.42, -1.14, -1.26, 1.14], [1.26, -1.14, 1.42, 1.14]] as const) j.kotak(x0, y0, -0.1, x1, y1, 0.045, karat, "k")
    j.kotak(-1.26, -1.14, -0.1, 1.26, 1.14, 0.012, cat(0x1c1b1a, 0.5, B.polos, 1.2), "k"); for (let u = -1.2; u < 1.25; u += 0.075) for (const [p, q] of [[-1.14, -0.88], [0.88, 1.14]] as const) t.rinci.kotak(u, p, 0.01, u + 0.022, q, 0.035, cat(0x2c2b2a, 0.4, B.polos, 0.9, 0.2), "k"); for (let v = -0.84; v < 0.86; v += 0.075) for (const [p, q] of [[-1.26, -1.0], [1.0, 1.26]] as const) t.rinci.kotak(p, v, 0.01, q, v + 0.022, 0.035, cat(0x2c2b2a, 0.4, B.polos, 0.9, 0.2), "k")
    j.kotak(-1.0, -0.88, 0, 1.0, 0.88, 0.235, cat(0x9a968b, 0.6, B.beton), "k"); for (const u of [-0.42, 0.45]) t.rinci.pipa([[u, -0.05, 0.22], [u, -0.05, 0.3], [u, 0, 0.325], [u, 0.05, 0.3], [u, 0.05, 0.22]], 0.011, 6, cat(0x3c3a38, 0.4, B.polos, 0.7, 0.4)) }
  // garden lamps on the bank in front of the northern wing
  lampuBola(l, -62, -110.6, 2.6); lampuBola(l, -69.6, -106.7, 2.3)
  // stones on a bank of bare earth, and one brown block further on
  for (const [x, y, r] of [[-43.7, -112.8, 0.2], [-46.9, -112.8, 0.16], [-47.2, -114.6, 0.24], [-44.6, -113.4, 0.12], [-45.8, -113.6, 0.13]] as const) { const z = l.z(x, y); l.t.di(0, 0, 0, 0); bola(l.t.kulit, x, y, z + r * 0.35, r, cat(0x8c8271, 0.45, B.batualam)); bola(l.t.rinci, x + r * 1.5, y - r, z + r * 0.15, r * 0.5, cat(0x857a68, 0.45, B.batualam)) }
  l.di(-40.3, -118.5, 0.2).kulit.kotak(-0.14, -0.12, -0.05, 0.14, 0.12, 0.27, cat(0x7c4d34, 0.45, B.beton), "k")
}

/** Bedeng di sudut barat laut Aula Barat (citra 2024): atap lembaran putih, dua kanopi kuning pucat, dan gubuk kecil. */
function belakangBarat(l: Lahan) {
  const a = seeded(1327), t = l.di(0, 0, 0, 0), j = t.kulit, tinggi = (x: number, y: number) => l.tanah.medan.tinggi(x, y), tiang = cat(0x8c8f8e, 0.4, B.polos, 0.7, 0.2)
  const atap = (x0: number, y0: number, x1: number, y1: number, z0: number, z1: number, w: Cat, tx: number, ty: number) => {
    const z = (y: number) => z0 + ((y - y0) / (y1 - y0)) * (z1 - z0), P = (x: number, y: number, d = 0): V3 => [x, y, z(y) + d]
    j.bidang([P(x0, y0), P(x1, y0), P(x1, y1), P(x0, y1)], w); j.bidang([P(x0, y1, -0.03), P(x1, y1, -0.03), P(x1, y0, -0.03), P(x0, y0, -0.03)], cat(0x9b9a92, 0.4, B.spandek))
    for (const [p, q] of [[P(x0, y0), P(x1, y0)], [P(x1, y0), P(x1, y1)], [P(x1, y1), P(x0, y1)], [P(x0, y1), P(x0, y0)]] as const) j.balok([p[0], p[1], p[2] - 0.05], [q[0], q[1], q[2] - 0.05], 0.05, 0.12, tiang)
    for (let i = 0; i <= tx; i++) for (let k = 0; k <= ty; k++) { if (i > 0 && i < tx && k > 0 && k < ty) continue; const x = x0 + 0.12 + ((x1 - x0 - 0.24) * i) / tx, y = y0 + 0.12 + ((y1 - y0 - 0.24) * k) / ty; j.kotak(x - 0.035, y - 0.035, tinggi(x, y) - 0.3, x + 0.035, y + 0.035, z(y) - 0.08, tiang, "ak") }
    for (let y = y0 + 0.7; y < y1 - 0.3; y += 1.1) t.rinci.balok(P(x0, y, -0.08), P(x1, y, -0.08), 0.05, 0.08, tiang, false)
  }
  const z0 = tinggi(-92.7, -124)
  atap(-98, -126.5, -87.4, -121.3, z0 + 2.75, z0 + 3.05, cat(0xdfe1df, 0.5, B.spandek, 0.8), 4, 2); for (const x of [-95.2, -91.75]) atap(x, -129.25, x + 3.3, -126.6, z0 + 2.45, z0 + 2.6, cat(0xe0d8a6, 0.4, B.polos, 0.7), 1, 1)
  // stacked chairs and folded tables of the hall
  for (let i = 0; i < 7; i++) { const x = -96.9 + i * 0.62, z = tinggi(x, -122.2), n = 5 + Math.floor(a() * 5), w = cat([0x2f5d9b, 0xb0342c, 0x2f5d9b][i % 3]!, 0.3, B.polos, 0.6); for (let k = 0; k < n; k++) { t.rinci.kotak(x - 0.21, -122.43, z + 0.42 + k * 0.075, x + 0.21, -122.0, z + 0.45 + k * 0.075, w, ""); t.rinci.kotak(x - 0.2, -121.99, z + 0.62 + k * 0.075, x + 0.2, -121.95, z + 0.86 + k * 0.075, w, "") } for (const [u, v] of [[-0.18, -122.4], [0.18, -122.4], [-0.18, -122.02], [0.18, -122.02]] as const) t.rinci.kotak(x + u - 0.012, v - 0.012, z, x + u + 0.012, v + 0.012, z + 0.45, tiang, "ak") }
  for (let i = 0; i < 6; i++) { const x = -90.2 + i * 0.11, z = tinggi(-90, -122.4); t.rinci.balok([x, -124.1, z + 0.38], [x, -122.3, z + 0.38], 0.04, 0.72, cat(0xc9b791, 0.35, B.papan)) }
  // the white cabin
  { const x0 = -104.9, x1 = -101.7, y0 = -124, y1 = -121.3, z = tinggi(-103.3, -122.6), s = l.di(0, 0, 0, z), dinding = cat(0xe2e0d8, 0.45, B.plester); s.tiapSisi([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], (L, i) => s.dinding(0, L, -0.3, 2.5, dinding, i === 0 ? [{ a: 0.35, b: 1.2, z0: 0.05, z1: 2.05, pintu: cat(0x6b7c86, 0.3) }, { a: 1.7, b: 2.7, z0: 1.0, z1: 2.0, kusen: { cat: putih, kolom: 2 }, kaca: { w: 0x27313a, nyala: 0.3 } }] : [])); s.pelat([[x0 - 0.35, y0 - 0.5], [x1 + 0.35, y0 - 0.5], [x1 + 0.35, y1 + 0.3], [x0 - 0.35, y1 + 0.3]], 2.5, 2.62, cat(0xd9d9d4, 0.55, B.spandek), beton, beton) }
}

// ==================================================================================== the eastern hall

function halamanTimur(l: Lahan) {
  const a = seeded(1361), t = bingkai(l, TIMUR), j = t.kulit
  // ------------------------------------------------ the southern walk, a level roof in two steps under a curtain of climbers
  for (const v of [-7.05, -3.6]) for (const u of [-41.9, -39.5, -37.1, -34.6]) tiangSusun(t, u, v, 1.9, 3.72, u > -36 ? 4.3 : 4.0, 0.25)
  atapUndak(t, -42.4, -36.7, -7.45, -3.2, 4.24, 4.24, 0.16, "b"); atapUndak(t, -36.95, -32.3, -7.4, -3.2, 4.56, 4.56, 0.24, "b"); neon(t, -40.6, -5.3, 3.95, 1.2); neon(t, -35.7, -5.3, 4.25, 1.2)
  for (let u = -42.2; u < -32.4; u += 0.95 + a() * 0.4) kubah(t, a, u, -7.5 + (a() - 0.5) * 0.2, 4.3 + a() * 0.15, 0.85 + a() * 0.35, 0.35 + a() * 0.2, 0.5 + a() * a() * 0.9, { ...(a() < 0.72 ? HIJAU_RAMBAT : a() < 0.6 ? KUNING_RAMBAT : KERING_RAMBAT), pipih: [0, 0.6] })
  for (const u of [-39.5, -34.6]) sulurKayu(t, a, [[u + 0.4, -7.35, 1.8], [u + 0.25, -7.42, 2.6], [u + 0.36, -7.36, 3.3], [u + 0.1, -7.3, 4.2]], 0.045)
  // the strip along the drive and a low bench wall under it
  atapUndak(t, -42.2, -39.9, -3.1, 3.4, 4.1, 3.55, 0, "b"); for (const v of [-1.2, 1.2]) for (const u of [-42.0, -40.1]) j.kotak(u - 0.05, v - 0.05, 1.6, u + 0.05, v + 0.05, 3.7, BALOK_TUA, "k")
  // shrubs of the court between the two walks
  for (let i = 0; i < 34; i++) { const u = -38.9 + a() * 6.1, v = -2.6 + a() * 5.2, q = a(), [bx, by] = [TIMUR[0] + u * 0.9996 - v * 0.028, TIMUR[1] + u * 0.028 + v * 0.9996]; if ([[31.8, -134.1], [34.4, -134.1], [32.7, -132.3]].some(([x, y]) => Math.hypot(bx - x!, by - y!) < 0.55)) continue; t.perdu(a, u, v, l.tanah.medan.tinggi(bx, by), 0.45 + a() * 0.4, 0.6 + a() * 0.75, q < 0.6 ? [0x35542a, 0x42652f, 0x2c4823] : [0x587a35, 0x688b3e, 0x496a2e], { jenis: q < 0.6 ? "lebar" : "lonjong" }) }
  // ------------------------------------------------ thick stems of the climber at the south-western corner
  for (let i = 0; i < 7; i++) { const u = -23.4 + (a() - 0.5) * 1.3, v = -19.6 + (a() - 0.5) * 0.9; sulurKayu(t, a, [[u, v, 1.8], [u + (a() - 0.5) * 0.5, v + (a() - 0.5) * 0.4, 2.7], [u + (a() - 0.5) * 0.6, v + (a() - 0.5) * 0.4, 3.7], [-23.5 + (a() - 0.5) * 0.9, -18.8 + (a() - 0.5) * 0.7, 5.1]], 0.05 + a() * 0.05) }
  // banners along the planted strip, facing the car park
  for (const [x, y] of [[44.6, -143.7], [44.5, -146.5], [44.4, -149], [44.5, -152.4], [44.9, -154.1]] as const) umbul(l, x, y, -Math.PI / 2 - 0.12, "AULA TIMUR", 1.0, 3.15)
  // low plants in that strip, and a stump of concrete in the grass opposite
  for (let y = -156; y < -141; y += 0.55) { const x = 44.1 + a() * 1.2; if (a() < 0.3) continue; l.t.di(0, 0, 0, 0).perdu(a, x, y, l.z(x, y) - 0.04, 0.28 + a() * 0.2, 0.3 + a() * 0.35, a() < 0.7 ? [0x4d7030, 0x5c8138] : [0x8c8f62, 0x9aa070], { jenis: a() < 0.5 ? "semak" : "lonjong" }) }
  l.di(26.4, -151, 0).kulit.silinder(0, 0, -0.2, 0.2, 0.15, 0.14, 14, beton)
}

export function halamanAula(l: Lahan) {
  selasarBarat(l); mukaBarat(l); rambuBarat(l); padangUtara(l); belakangBarat(l); halamanTimur(l)
}
