/**
 * Sepeda motor yang lazim di parkiran kampus: matik kecil, matik besar, dan bebek. Badannya direntang dari penampang-
 * penampang mulus; kemudinya terkunci ke kiri dan seluruhnya rebah sedikit di atas standar samping.
 * Sumbu x ke depan, y ke kiri, z ke atas; titik nol di tanah di antara kedua roda.
 */
import { Jaring, type Cat, type V3 } from "../jaring.ts"
import { B } from "../lapis.ts"
import { catMobil } from "./mobil.ts"

const TAU = Math.PI * 2
const p = (w: number, k: number, r: number, m = 0): Cat => ({ b: B.polos, w, k, r, m })
const dof = p(0x26272a, 0.35, 1.05), jok = p(0x1b1b1c, 0.2, 0.75), karet = p(0x1e1e20, 0.5, 1.2), mesin = p(0x5a5d60, 0.45, 0.7, 0.45), perak = p(0xa9adb1, 0.3, 0.5, 0.65), krom = p(0xc6cacd, 0.12, 0.3, 0.9)
const mika = p(0xa01218, 0.05, 0.15), sein = p(0xb8651c, 0.05, 0.12), lampu = p(0xdfe6ea, 0.03, 0.1, 0.25), cermin = p(0x9fb2bf, 0, 0.06, 0.8), pudar = p(0xd8dadb, 0.15, 0.4)

export interface Motor {
  readonly badan: Jaring
  readonly rinci: Jaring
}
/** Tengah pelat nomor belakang: x, geseran karena rebah, z. */
export const PELAT_MOTOR = [-1.018, 0.042, 0.497] as const

type Penampang = ReadonlyArray<V3>
const sg = (x: number, e: number) => Math.sign(x) * Math.pow(Math.abs(x), e)

/** Penampang tegak di x: dari z0 ke z1, setengah lebar w; `atas` lebar sisi atasnya, `yc` geseran ke samping. */
const irisan = (x: number, z0: number, z1: number, w: number, atas = 0.8, yc = 0, e = 0.7, n = 12): Penampang =>
  Array.from({ length: n + 1 }, (_, i): V3 => { const g = -Math.PI / 2 + (i / n) * TAU, s = Math.sin(g), v = sg(s, e); return [x, yc + w * sg(Math.cos(g), e) * (1 - (1 - atas) * Math.max(0, v)), (z0 + z1) / 2 + ((z1 - z0) / 2) * v] })

/** Alat gambar dalam bingkai motor: `f` memindahkan tiap titik (belokan kemudi, lalu rebahnya badan). */
function pena(j: Jaring, f: (q: V3) => V3) {
  const baris = (r: ReadonlyArray<Penampang>) => r.map((b) => b.map(f))
  return {
    /** Kulit lewat penampang-penampang dari belakang ke depan, ujungnya tertutup. */
    rentang: (s: ReadonlyArray<Penampang>, cat: Cat) => {
      const pusat = (b: Penampang): Penampang => { const m = b.length - 1, rata = (k: 0 | 1 | 2) => b.slice(0, m).reduce((u, v) => u + v[k], 0) / m, c: V3 = [rata(0), rata(1), rata(2)]; return b.map((q): V3 => [c[0] + (q[0] - c[0]) * 0.02, c[1] + (q[1] - c[1]) * 0.02, c[2] + (q[2] - c[2]) * 0.02]) }
      j.kisi(baris([pusat(s[0]!), ...s, pusat(s[s.length - 1]!)]), cat)
    },
    helai: (r: ReadonlyArray<Penampang>, cat: Cat, balik = false) => j.kisi(baris(r), cat, balik),
    pipa: (q: ReadonlyArray<V3>, r: number, cat: Cat, n = 6) => j.pipa(q.map(f), r, n, cat, true),
    bidang: (q: ReadonlyArray<V3>, cat: Cat) => j.bidang(q.map(f), cat)
  }
}
type Pena = ReturnType<typeof pena>

/** Roda berporos di (x, r): ban bulat, pelek, cakram; jari-jarinya di rincian. */
function roda(j: Pena, q: Pena, x: number, r: number, tebal: number, jari: "palang" | "kawat", cakram: number) {
  const N = 16, c = (s: number, y: number): Penampang => Array.from({ length: N + 1 }, (_, i): V3 => [x + Math.cos((i / N) * TAU) * s, y, r + Math.sin((i / N) * TAU) * s])
  j.helai([c(r * 0.79, -tebal * 0.8), c(r * 0.92, -tebal), c(r, -tebal * 0.45), c(r, tebal * 0.45), c(r * 0.92, tebal), c(r * 0.79, tebal * 0.8)], karet, true)
  j.helai([c(r * 0.79, tebal * 0.8), c(r * 0.72, tebal * 0.55), c(r * 0.72, -tebal * 0.55), c(r * 0.79, -tebal * 0.8)], jari === "kawat" ? krom : mesin, true)
  for (const s of [-1, 1]) q.helai([c(0.004, s * tebal * 1.1), c(r * 0.2, s * tebal * 1.0), c(r * 0.24, s * tebal * 0.5)], jari === "kawat" ? perak : mesin, s > 0)
  if (jari === "palang") for (let i = 0; i < 5; i++) {
    const g = (i / 5) * TAU + 0.3, di = (s: number, a: number, y: number): V3 => [x + Math.cos(g + a) * s, y, r + Math.sin(g + a) * s]
    for (const e of [-1, 1]) for (const s of [-1, 1]) { const w = tebal * 0.42 * s, b = [di(r * 0.18, e * 0.5, w), di(r * 0.18, e * 0.02, w), di(r * 0.745, e * 0.1, w), di(r * 0.745, e * 0.22, w)] as const; q.bidang((s > 0) === (e > 0) ? [b[0], b[3], b[2], b[1]].reverse() as Array<V3> : [b[0], b[3], b[2], b[1]] as Array<V3>, mesin) }
  } else for (let i = 0; i < 18; i++) { const g = (i / 18) * TAU, s = i % 2 ? 1 : -1; q.pipa([[x + Math.cos(g + 0.5 * s) * r * 0.18, s * tebal * 0.7, r + Math.sin(g + 0.5 * s) * r * 0.18], [x + Math.cos(g) * r * 0.74, 0, r + Math.sin(g) * r * 0.74]], 0.0022, krom, 3) }
  if (cakram) { const y = tebal + 0.012; for (const s of [-1, 1]) q.helai([c(r * 0.24, y + s * 0.0015), c(cakram, y + s * 0.0015)], perak, s > 0) }
}

/** Spatbor melengkung di atas roda, dari sudut a0 (depan) ke a1. */
const spatbor = (j: Pena, x: number, r: number, R: number, w: number, a0: number, a1: number, cat: Cat) => {
  const m = 9, r1 = Array.from({ length: m + 1 }, (_, i): Penampang => { const f = i / m, g = a0 + (a1 - a0) * f, k = Math.min(1, 0.45 + Math.min(f, 1 - f) * 5), c = Math.cos(g), s = Math.sin(g); return ([[-w, -0.05], [-w * 0.92, -0.012], [-w * 0.45, 0.008], [w * 0.45, 0.008], [w * 0.92, -0.012], [w, -0.05]] as const).map(([y, d]): V3 => [x + c * (R + d), y * k, r + s * (R + d)]) })
  j.helai(r1, cat); j.helai(r1.map((b) => b.map((q): V3 => [x + (q[0] - x) * 0.985, q[1] * 0.97, r + (q[2] - r) * 0.985])), dof, true)
}

/** Lembar melengkung menghadap depan: tiap baris [z, setengah lebar, x tepi, x tengah − x tepi]. */
const tameng = (b: ReadonlyArray<readonly [number, number, number, number]>, s0 = -1, s1 = 1, naik = 0, n = 8): Array<Penampang> =>
  b.map(([z, w, x, lengkung]) => Array.from({ length: n + 1 }, (_, i): V3 => { const s = s0 + ((s1 - s0) * i) / n; return [x + naik + lengkung * (1 - Math.pow(Math.abs(s), 2.2)), w * s, z] }))

/** Stang, sarung tangan, tuas dan kaca spion; `x`, `z` pangkal stang. */
function stang(j: Pena, q: Pena, x: number, z: number, lebar: number) {
  for (const s of [-1, 1]) {
    j.pipa([[x, s * 0.1, z - 0.01], [x - 0.03, s * lebar * 0.55, z + 0.01], [x - 0.075, s * lebar, z + 0.005]], 0.012, dof, 5); j.pipa([[x - 0.04, s * lebar * 0.62, z + 0.009], [x - 0.078, s * (lebar + 0.012), z + 0.005]], 0.0175, karet, 7)
    q.pipa([[x + 0.03, s * lebar * 0.5, z + 0.005], [x + 0.045, s * lebar * 0.7, z], [x - 0.005, s * lebar * 1.0, z - 0.01]], 0.006, perak, 4); q.rentang([irisan(x - 0.035, z - 0.012, z + 0.03, 0.024, 0.9, s * lebar * 0.52), irisan(x + 0.03, z - 0.008, z + 0.024, 0.02, 0.9, s * lebar * 0.52)], dof)
    q.pipa([[x - 0.01, s * lebar * 0.5, z + 0.02], [x - 0.005, s * lebar * 0.62, z + 0.1], [x - 0.03, s * lebar * 0.78, z + 0.165]], 0.0055, dof, 4)
    const c: V3 = [x - 0.03, s * lebar * 0.8, z + 0.19], oval = (k: number, dx: number): Penampang => Array.from({ length: 13 }, (_, i): V3 => { const g = (i / 12) * TAU; return [c[0] + dx, c[1] + s * 0.0 + Math.cos(g) * 0.068 * k * (1 + 0.12 * s * Math.sin(g)), c[2] + Math.sin(g) * 0.043 * k] })
    j.helai([oval(0.05, 0.032), oval(0.75, 0.026), oval(1, 0.004), oval(1, -0.004)], dof); j.helai([oval(0.03, -0.006), oval(0.93, -0.005)], cermin, true)
  }
}

const putar = (A: V3, d: V3, g: number) => (q: V3): V3 => {
  const v = [q[0] - A[0], q[1] - A[1], q[2] - A[2]] as const, c = Math.cos(g), s = Math.sin(g), k = (d[0] * v[0] + d[1] * v[1] + d[2] * v[2]) * (1 - c)
  return [A[0] + v[0] * c + (d[1] * v[2] - d[2] * v[1]) * s + d[0] * k, A[1] + v[1] * c + (d[2] * v[0] - d[0] * v[2]) * s + d[1] * k, A[2] + v[2] * c + (d[0] * v[1] - d[1] * v[0]) * s + d[2] * k]
}
const rebah = (g: number) => (q: V3): V3 => [q[0], q[1] * Math.cos(g) + q[2] * Math.sin(g), q[2] * Math.cos(g) - q[1] * Math.sin(g)]
const sumbuKemudi: V3 = [-Math.sin(0.46), 0, Math.cos(0.46)]

/** Lampu belakang, sein, dan dudukan pelat nomor (pelatnya sendiri ditaruh `kendaraan`). */
function ekor(j: Pena, q: Pena, x: number, z: number) {
  j.rentang([irisan(x - 0.03, z + 0.006, z + 0.048, 0.034), irisan(x + 0.035, z - 0.006, z + 0.056, 0.062)], mika)
  for (const s of [-1, 1]) q.rentang([irisan(x - 0.012, z - 0.045, z - 0.012, 0.028, 0.9, s * 0.095), irisan(x + 0.045, z - 0.05, z - 0.006, 0.034, 0.9, s * 0.09)], sein)
  q.rentang([irisan(x - 0.055, z - 0.29, z - 0.27, 0.05, 1, 0, 0.4, 8), irisan(x + 0.03, z - 0.08, z - 0.03, 0.06, 1, 0, 0.4, 8)], dof)
}

/** Matik: dek rata, jok menerus, kotak CVT di kiri, knalpot di kanan. `besar`: badan gemuk, tameng penuh, kaca angin. */
function matik(besar: boolean, belok: number): Motor {
  const badan = new Jaring(), rinci = new Jaring(), L = rebah(0.085), K = putar([0.4, 0, 0.72], sumbuKemudi, belok), kemudi = (q: V3) => L(K(q))
  const j = pena(badan, L), q = pena(rinci, L), jk = pena(badan, kemudi), qk = pena(rinci, kemudi), g = besar ? 1.16 : 1, xd = besar ? 0.67 : 0.63, xb = besar ? -0.67 : -0.63, r = besar ? 0.262 : 0.25
  roda(jk, qk, xd, r, besar ? 0.052 : 0.042, "palang", 0.1); roda(j, q, xb, r, besar ? 0.06 : 0.046, "palang", 0)
  // the tail with its side panels, the seat, the grab rail
  j.rentang([irisan(-0.95, 0.725, 0.775, 0.03 * g), irisan(-0.89, 0.67, 0.79, 0.07 * g), irisan(-0.75, 0.56, 0.785, 0.108 * g), irisan(-0.55, 0.47, 0.77, 0.133 * g), irisan(-0.35, 0.4, 0.75, 0.148 * g), irisan(-0.16, 0.335, 0.72, 0.152 * g), irisan(-0.03, 0.285, 0.62, 0.142 * g), irisan(0.05, 0.27, besar ? 0.5 : 0.42, 0.125 * g)], catMobil)
  j.rentang([irisan(-0.6, 0.36, 0.5, 0.1 * g), irisan(-0.3, 0.27, 0.46, 0.156 * g), irisan(0, 0.24, 0.36, 0.15 * g)], dof)
  j.rentang([irisan(-0.83, 0.785, 0.812, 0.06), irisan(-0.74, 0.772, 0.85, 0.105 * g), irisan(-0.52, 0.757, 0.85, 0.135 * g), irisan(-0.39, 0.742, 0.825, 0.142 * g), irisan(-0.3, 0.732, 0.782, 0.142 * g), irisan(-0.12, 0.715, 0.768, 0.12 * g), irisan(0.02, 0.665, 0.73, 0.06 * g)], jok)
  for (const s of [-1, 1]) q.pipa([[-0.5, s * 0.125 * g, 0.765], [-0.74, s * 0.128 * g, 0.815], [-0.88, s * 0.085 * g, 0.835], [-0.935, 0, 0.838]], 0.011, besar ? dof : perak, 6)
  // side graphics that follow the panel
  for (const s of [-1, 1]) { const y = (x: number, u: number) => s * (0.004 + g * (x < -0.55 ? 0.133 - (-0.55 - x) * 0.13 : 0.133 + (x + 0.55) * 0.045) * (1 - 0.12 * Math.abs(u))); const b = (z0: number, dz: number) => [-0.8, -0.62, -0.44, -0.26, -0.12].map((x, i): V3 => [x, y(x, 0.3), z0 - i * dz]), a0 = b(0.7, 0.032), a1 = b(0.672, 0.045); q.helai(s > 0 ? [a1, a0] : [a0, a1], pudar, true) }
  // floor, tunnel, skirts
  j.rentang([irisan(-0.02, 0.25, 0.31, 0.15 * g, 1, 0, 0.35), irisan(0.2, 0.25, 0.312, 0.165 * g, 1, 0, 0.35), irisan(0.39, 0.265, 0.345, 0.155 * g, 1, 0, 0.35)], dof); if (besar) j.rentang([irisan(-0.02, 0.3, 0.6, 0.075), irisan(0.16, 0.3, 0.5, 0.07), irisan(0.36, 0.3, 0.58, 0.075)], dof)
  for (const s of [-1, 1]) j.pipa([[-0.02, s * 0.152 * g, 0.29], [0.2, s * 0.166 * g, 0.288], [0.4, s * 0.15 * g, 0.31]], 0.021, catMobil, 6)
  // the apron: a bowed shell, dark on the rider's side, with indicators and a dark keel
  const T = [[0.29, 0.11 * g, 0.405, 0.1], [0.42, 0.165 * g, 0.4, 0.135], [0.58, 0.188 * g, 0.37, 0.135], [0.74, 0.18 * g, 0.335, 0.115], [0.86, 0.145 * g, 0.305, 0.09], [0.935, 0.09 * g, 0.29, 0.06]] as const
  const luar = tameng(T), dalam = T.map(([z, w, x]): Penampang => Array.from({ length: 9 }, (_, i): V3 => [x - 0.022, w * 0.985 * (-1 + i / 4), z])); j.helai(luar, catMobil); j.helai(dalam, dof, true)
  for (const e of [0, 8]) j.helai([luar.map((b) => b[e]!), dalam.map((b) => b[e]!)], catMobil, e === 8); j.helai([luar[5]!, dalam[5]!], dof)
  q.helai(tameng([[0.34, 0.05, 0.505, 0.008], [0.47, 0.062, 0.532, 0.008], [0.6, 0.05, 0.505, 0.008], [0.68, 0.03, 0.47, 0.006]], -1, 1, 0.006, 4), dof)
  for (const s of [-1, 1]) { q.helai(tameng([[0.615, 0.188 * g, 0.364, 0.132], [0.675, 0.185 * g, 0.35, 0.124]], s > 0 ? 0.6 : -0.97, s > 0 ? 0.97 : -0.6, 0.004, 4), dof); q.helai(tameng([[0.627, 0.187 * g, 0.361, 0.131], [0.665, 0.185 * g, 0.352, 0.125]], s > 0 ? 0.64 : -0.94, s > 0 ? 0.94 : -0.64, 0.007, 4), sein); q.helai(tameng([[0.42, 0.166 * g, 0.4, 0.135], [0.46, 0.172 * g, 0.393, 0.135]], s > 0 ? 0.35 : -0.96, s > 0 ? 0.96 : -0.35, 0.004, 4), pudar) }
  if (besar) for (const s of [-1, 1]) j.helai(tameng([[0.72, 0.182 * g, 0.34, 0.118], [0.84, 0.152 * g, 0.31, 0.095]], s > 0 ? 0.14 : -0.8, s > 0 ? 0.8 : -0.14, 0.006, 4), lampu)
  // steered: cowl with its lamp, bars, fork, mudguard, disc brake
  jk.rentang([irisan(0.2, 0.905, 0.985, 0.08), irisan(0.265, 0.895, 1.022, 0.14), irisan(0.35, 0.9, 1.038, 0.158), irisan(0.42, 0.912, 1.018, 0.128), irisan(0.465, 0.925, 0.99, 0.075)], besar ? dof : catMobil)
  if (besar) { const kaca = (d: number) => ([[0.98, 0.1, 0.43], [1.08, 0.115, 0.385], [1.18, 0.1, 0.33], [1.25, 0.06, 0.29]] as const).map(([z, w, x]): Penampang => Array.from({ length: 7 }, (_, i): V3 => { const s = -1 + i / 3; return [x + d + 0.035 * (1 - s * s), w * s, z] })); jk.helai(kaca(0), p(0x2b3136, 0.03, 0.08)); jk.helai(kaca(-0.004), p(0x2b3136, 0.03, 0.08), true) }
  else { jk.rentang([irisan(0.41, 0.905, 0.978, 0.118), irisan(0.462, 0.912, 0.972, 0.096), irisan(0.488, 0.925, 0.962, 0.05)], lampu) }
  qk.bidang([[0.215, 0.07, 1.006], [0.215, -0.07, 1.006], [0.29, -0.09, 1.036], [0.29, 0.09, 1.036]], p(0x0f1113, 0, 0.1))
  stang(jk, qk, 0.3, 1.0, besar ? 0.345 : 0.325)
  for (const s of [-1, 1]) { jk.pipa([[xd, s * 0.068, r], [xd - 0.105, s * 0.068, r + 0.21]], 0.024, mesin, 7); jk.pipa([[xd - 0.1, s * 0.068, r + 0.2], [xd - 0.21, s * 0.066, r + 0.43]], 0.016, perak, 6) }
  spatbor(jk, xd, r, r + 0.035, 0.066, 0.25, 2.75, catMobil); qk.rentang([irisan(xd - 0.12, r + 0.035, r + 0.1, 0.018, 1, 0.075), irisan(xd - 0.06, r + 0.06, r + 0.12, 0.018, 1, 0.075)], mesin)
  spatbor(j, xb, r, r + 0.045, 0.06, 1.75, 3.35, dof); ekor(j, q, -0.94, 0.722)
  // engine: the belt case on the left, the silencer with its shield on the right, shock absorber, stands
  j.rentang([irisan(xb - 0.15, r - 0.045, r + 0.05, 0.025, 1, 0.115), irisan(xb - 0.07, r - 0.085, r + 0.095, 0.038, 1, 0.115), irisan(-0.42, 0.17, 0.335, 0.042, 1, 0.115), irisan(-0.16, 0.16, 0.35, 0.042, 1, 0.115), irisan(-0.05, 0.2, 0.32, 0.028, 1, 0.115)], mesin)
  q.rentang([irisan(-0.3, 0.19, 0.31, 0.012, 1, 0.158), irisan(-0.13, 0.19, 0.32, 0.012, 1, 0.158)], dof); j.rentang([irisan(-0.42, 0.18, 0.36, 0.085), irisan(-0.1, 0.18, 0.36, 0.09), irisan(0.04, 0.21, 0.32, 0.06)], mesin)
  q.pipa([[0.02, -0.06, 0.235], [-0.1, -0.11, 0.2], [-0.26, -0.15, 0.205], [-0.4, -0.165, 0.25]], 0.014, p(0x6a625a, 0.5, 0.6, 0.5), 6)
  j.rentang([irisan(-0.91, 0.32, 0.395, 0.034, 1, -0.178, 1), irisan(-0.87, 0.295, 0.405, 0.05, 1, -0.176, 1), irisan(-0.6, 0.235, 0.35, 0.054, 1, -0.168, 1), irisan(-0.38, 0.205, 0.29, 0.038, 1, -0.162, 1)], dof); q.rentang([irisan(-0.8, 0.3, 0.4, 0.02, 1, -0.218, 0.8), irisan(-0.58, 0.25, 0.355, 0.02, 1, -0.21, 0.8), irisan(-0.44, 0.24, 0.31, 0.014, 1, -0.198, 0.8)], besar ? perak : dof)
  j.pipa([[xb + 0.02, 0.125, r + 0.06], [xb + 0.1, 0.125, 0.6]], 0.017, mesin, 7); q.pipa([[-0.03, 0.1, 0.24], [0.04, 0.26, 0.012]], 0.009, dof, 5); q.pipa([[0.03, 0.235, 0.012], [0.05, 0.285, 0.012]], 0.013, dof, 5)
  return { badan, rinci }
}

/** Bebek: roda 17 inci berjari-jari kawat, sayap pelindung kaki, mesin tidur dan rantai tertutup. */
function bebek(belok: number): Motor {
  const badan = new Jaring(), rinci = new Jaring(), L = rebah(0.09), K = putar([0.36, 0, 0.78], sumbuKemudi, belok), kemudi = (q: V3) => L(K(q))
  const j = pena(badan, L), q = pena(rinci, L), jk = pena(badan, kemudi), qk = pena(rinci, kemudi), xd = 0.63, xb = -0.61, r = 0.285
  roda(jk, qk, xd, r, 0.036, "kawat", 0.105); roda(j, q, xb, r, 0.04, "kawat", 0)
  j.rentang([irisan(-0.93, 0.73, 0.775, 0.03), irisan(-0.84, 0.68, 0.785, 0.075), irisan(-0.65, 0.6, 0.77, 0.1), irisan(-0.42, 0.52, 0.755, 0.115), irisan(-0.2, 0.46, 0.735, 0.115), irisan(-0.06, 0.45, 0.7, 0.095), irisan(0.02, 0.47, 0.6, 0.075)], catMobil)
  j.rentang([irisan(-0.8, 0.78, 0.81, 0.07), irisan(-0.66, 0.768, 0.84, 0.115), irisan(-0.4, 0.752, 0.828, 0.128), irisan(-0.2, 0.735, 0.79, 0.122), irisan(-0.02, 0.695, 0.762, 0.085), irisan(0.03, 0.66, 0.72, 0.05)], jok)
  for (const s of [-1, 1]) q.pipa([[-0.5, s * 0.115, 0.76], [-0.76, s * 0.11, 0.815], [-0.9, s * 0.06, 0.83], [-0.92, 0, 0.83]], 0.01, krom, 6)
  j.rentang([irisan(-0.08, 0.43, 0.6, 0.07), irisan(0.12, 0.42, 0.53, 0.06), irisan(0.26, 0.5, 0.64, 0.062), irisan(0.36, 0.66, 0.84, 0.07), irisan(0.4, 0.78, 0.92, 0.06)], dof)
  // two leg shields that flare from the headstock down past the engine
  for (const s of [-1, 1]) { const b = ([[0.3, 0.13, 0.245, 0.16], [0.42, 0.205, 0.255, 0.19], [0.56, 0.22, 0.3, 0.15], [0.7, 0.19, 0.335, 0.11], [0.82, 0.13, 0.36, 0.08], [0.9, 0.08, 0.375, 0.05]] as const).map(([z, w, x, d]): Penampang => Array.from({ length: 6 }, (_, i): V3 => { const f = i / 5; return [x + d * (1 - f * f), s * (0.055 + (w - 0.055) * f), z] })); j.helai(b, catMobil, s < 0); j.helai(b.map((c) => c.map((v): V3 => [v[0] - 0.012, v[1], v[2]])), dof, s > 0); q.helai([0.62, 0.665].map((z) => b[2]!.slice(2, 5).map((v, w): V3 => { const u = b[3]![w + 2]!, f = (z - 0.56) / 0.14; return [v[0] + (u[0] - v[0]) * f + 0.008, v[1] + (u[1] - v[1]) * f, z] })), sein, s < 0); q.helai([b[1]!.map((v): V3 => [v[0] + 0.005, v[1], v[2] + 0.02]), b[1]!.map((v): V3 => [v[0] + 0.005, v[1], v[2] + 0.055])], pudar, s < 0) }
  jk.rentang([irisan(0.2, 0.925, 0.99, 0.07), irisan(0.27, 0.915, 1.025, 0.125), irisan(0.36, 0.915, 1.03, 0.135), irisan(0.44, 0.92, 1.005, 0.09)], catMobil); jk.rentang([irisan(0.41, 0.918, 1.0, 0.1), irisan(0.465, 0.928, 0.988, 0.075), irisan(0.482, 0.94, 0.975, 0.035)], lampu); qk.bidang([[0.215, 0.06, 1.008], [0.215, -0.06, 1.008], [0.285, -0.08, 1.033], [0.285, 0.08, 1.033]], p(0x0f1113, 0, 0.1)); stang(jk, qk, 0.29, 1.0, 0.32)
  for (const s of [-1, 1]) { jk.pipa([[xd, s * 0.062, r], [xd - 0.12, s * 0.062, r + 0.24]], 0.021, mesin, 7); jk.pipa([[xd - 0.11, s * 0.062, r + 0.22], [xd - 0.24, s * 0.06, r + 0.5]], 0.014, krom, 6) }
  spatbor(jk, xd, r, r + 0.032, 0.055, 0.35, 2.85, catMobil); spatbor(j, xb, r, r + 0.045, 0.055, 1.6, 3.2, dof); ekor(j, q, -0.93, 0.725)
  // engine, cylinder lying forward, chain case, long silencer, twin shocks, pegs, stand
  j.rentang([irisan(-0.26, 0.23, 0.4, 0.09), irisan(-0.02, 0.21, 0.42, 0.115), irisan(0.1, 0.24, 0.4, 0.09)], mesin); j.rentang([irisan(0.08, 0.3, 0.42, 0.06, 1), irisan(0.27, 0.33, 0.45, 0.058, 1)], mesin); for (let i = 0; i < 6; i++) q.rentang([irisan(0.11 + i * 0.024, 0.295, 0.45, 0.075, 1, 0, 0.5, 8), irisan(0.118 + i * 0.024, 0.295, 0.45, 0.075, 1, 0, 0.5, 8)], perak)
  j.rentang([irisan(xb - 0.09, r - 0.04, r + 0.045, 0.014, 1, 0.075), irisan(-0.4, 0.25, 0.36, 0.014, 1, 0.08), irisan(-0.12, 0.27, 0.39, 0.02, 1, 0.09)], mesin)
  q.pipa([[0.26, -0.03, 0.33], [0.3, -0.09, 0.25], [0.1, -0.12, 0.2], [-0.25, -0.13, 0.2], [-0.42, -0.14, 0.24]], 0.014, krom, 7); j.rentang([irisan(-0.92, 0.315, 0.385, 0.03, 1, -0.15, 1), irisan(-0.88, 0.3, 0.392, 0.044, 1, -0.15, 1), irisan(-0.58, 0.245, 0.335, 0.044, 1, -0.146, 1), irisan(-0.4, 0.22, 0.275, 0.026, 1, -0.14, 1)], perak)
  for (const s of [-1, 1]) { j.pipa([[xb + 0.02, s * 0.105, r + 0.03], [xb + 0.09, s * 0.11, 0.64]], 0.02, perak, 7); q.pipa([[-0.02, s * 0.1, 0.27], [-0.02, s * 0.235, 0.28]], 0.013, karet, 6); q.pipa([[-0.45, s * 0.1, 0.36], [-0.45, s * 0.21, 0.37]], 0.012, karet, 6) }
  q.pipa([[-0.06, 0.09, 0.25], [-0.02, 0.27, 0.012]], 0.009, dof, 5)
  return { badan, rinci }
}

/** Matik kecil, matik kecil berkemudi lurus, matik besar, bebek. */
export const bentukMotor = (): ReadonlyArray<Motor> => [matik(false, 0.55), matik(false, 0.12), matik(true, 0.5), bebek(0.6)]

/** Motor yang dilihat dari jauh: raut dan warnanya sama, bentuknya hanya ratusan segitiga, sebab parkiran memuat ribuan motor. */
export function motorJauh(besar: boolean): Jaring {
  const j = new Jaring(), q = pena(j, rebah(0.085)), g = besar ? 1.16 : 1, r = 0.26, i = (x: number, z0: number, z1: number, w: number, n = 6) => irisan(x, z0, z1, w, 0.8, 0, 0.6, n)
  for (const x of [0.64, -0.65]) {
    const c = (s: number, y: number): Penampang => Array.from({ length: 9 }, (_, k): V3 => [x + Math.cos((k / 8) * TAU) * s, y, r + Math.sin((k / 8) * TAU) * s])
    q.helai([c(0.004, -0.04), c(r, -0.045), c(r, 0.045), c(0.004, 0.04)], karet, true)
  }
  q.rentang([i(-0.93, 0.69, 0.78, 0.05 * g), i(-0.55, 0.46, 0.77, 0.133 * g), i(-0.08, 0.32, 0.7, 0.13 * g)], catMobil)
  q.rentang([i(-0.82, 0.78, 0.82, 0.07), i(-0.5, 0.755, 0.85, 0.135 * g), i(-0.1, 0.71, 0.755, 0.1)], jok)
  q.rentang([i(-0.8, 0.2, 0.4, 0.12, 4), i(0.42, 0.24, 0.34, 0.15 * g, 4)], dof)
  q.rentang([i(0.34, 0.86, 0.95, 0.1 * g, 4), i(0.47, 0.3, 0.88, 0.17 * g, 4)], catMobil)
  q.rentang([i(0.2, 0.9, 1.0, 0.09, 4), i(0.45, 0.91, 1.02, 0.12, 4)], besar ? dof : catMobil)
  q.rentang([i(0.21, 0.985, 1.02, 0.34, 4), i(0.26, 0.985, 1.02, 0.34, 4)], dof)
  q.rentang([i(0.5, 0.53, 0.57, 0.06, 4), i(0.8, 0.5, 0.54, 0.06, 4)], catMobil)
  return j
}

/** Motor jauh untuk perangkat yang memorinya sedikit: beberapa balok saja. */
export function motorBalok(besar: boolean): Jaring {
  const j = new Jaring(), g = besar ? 1.16 : 1
  for (const x of [0.64, -0.65]) j.kotak(x - 0.23, -0.045, 0.02, x + 0.23, 0.045, 0.5, karet)
  j.kotak(-0.93, -0.12 * g, 0.42, -0.08, 0.12 * g, 0.77, catMobil, ""); j.kotak(-0.82, -0.12 * g, 0.77, -0.1, 0.12 * g, 0.85, jok)
  j.kotak(-0.5, -0.13 * g, 0.24, 0.42, 0.13 * g, 0.36, dof, ""); j.kotak(0.34, -0.16 * g, 0.32, 0.48, 0.16 * g, 1.0, catMobil, ""); j.kotak(0.2, -0.33, 0.985, 0.26, 0.33, 1.02, dof, "")
  return j
}
