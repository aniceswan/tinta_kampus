/**
 * Bentuk mobil yang lazim di jalan Bandung. Badannya satu kulit yang direntang dari garis samping, garis pinggang dan
 * denahnya, dengan bukaan sungguhan untuk kaca; lampu, celah pintu dan lis ditempel pada kulit yang sama, jadi selalu
 * mengikuti lengkungnya. Tiap mobil punya bentuk ringkas untuk jauh dan bentuk lengkap (kabin, kaca tembus, pelek
 * berpalang) untuk dekat. Sumbu x ke depan, y ke kiri, z ke atas; titik nol di tanah di tengah mobil.
 */
import { Jaring, type Cat, type V3 } from "../jaring.ts"
import { B } from "../lapis.ts"

type P2 = readonly [number, number]
const TAU = Math.PI * 2
/** Magenta: bagian yang mengambil warna tiap kendaraan (lihat Jaring.salin). */
export const catMobil: Cat = { b: B.polos, w: 0xff00ff, k: 0.1, r: 0.22 }
const hitam: Cat = { b: B.polos, w: 0x17181a, k: 0.25, r: 0.85 }, hitamKilap: Cat = { b: B.polos, w: 0x0e0f11, k: 0.1, r: 0.25 }, kolong: Cat = { b: B.polos, w: 0x0c0c0d, k: 0.3, r: 1.4 }, karet: Cat = { b: B.polos, w: 0x1b1b1d, k: 0.5, r: 1.2 }, tulisanBan: Cat = { b: B.polos, w: 0x2c2c2e, k: 0.5, r: 1.1 }, bingkai: Cat = { b: B.polos, w: 0x0d0e10, k: 0.05, r: 0.4 }
const kaca: Cat = { b: B.polos, w: 0x161c20, k: 0.04, r: 0.08 }, krom: Cat = { b: B.polos, w: 0xc3c7ca, k: 0.12, r: 0.3, m: 0.9 }, velg: Cat = { b: B.polos, w: 0xa9adb0, k: 0.25, r: 0.5, m: 0.55 }, cekung: Cat = { b: B.polos, w: 0x2c2e31, k: 0.35, r: 0.9 }, cakram: Cat = { b: B.polos, w: 0x7d8083, k: 0.3, r: 0.5, m: 0.7 }, pelekJauh: Cat = { b: B.polos, w: 0x85898c, k: 0.3, r: 0.6, m: 0.4 }
/** Kaca tembus: warna kaca film dan tebal lapisannya. */
const kacaFilm: Cat = { b: 0, w: 0x0b0e10, k: 0.82 }, kacaDepan: Cat = { b: 0, w: 0x12181a, k: 0.5 }, mika: Cat = { b: 0, w: 0xc8d2d6, k: 0.1 }, mikaLampu: Cat = { b: 0, w: 0x7a1016, k: 0.22 }
const lapisan: Cat = { b: B.polos, w: 0x26272a, k: 0.2, r: 1.3 }, plafon: Cat = { b: B.polos, w: 0x8f8c84, k: 0.1, r: 1.4 }, dasbor: Cat = { b: B.polos, w: 0x1e1f22, k: 0.2, r: 1.1 }, kain: Cat = { b: B.polos, w: 0x34353a, k: 0.25, r: 1.4 }
const ruangLampu: Cat = { b: B.polos, w: 0x4a5055, r: 0.35, m: 0.35 }, lampuJauh: Cat = { b: B.polos, w: 0x8f999f, r: 0.12, m: 0.2 }, siangHari: Cat = { b: B.polos, w: 0xe9eef0, r: 0.2 }, lensa: Cat = { b: B.polos, w: 0xe4eaee, r: 0.1, m: 0.15 }, sein: Cat = { b: B.polos, w: 0xb96a24, r: 0.2 }, cerminnya: Cat = { b: B.polos, w: 0x9fb0bb, r: 0.06, m: 0.95 }
const mikaMerah: Cat = { b: B.polos, w: 0x8f1116, r: 0.14 }, merahTua: Cat = { b: B.polos, w: 0x4a0c10, r: 0.2 }, putihLampu: Cat = { b: B.polos, w: 0x8d8486, r: 0.2 }, seinRedup: Cat = { b: B.polos, w: 0x7d3a22, r: 0.2 }, celah: Cat = { b: B.polos, w: 0x101113, k: 0.2, r: 1.2 }, cekungBadan: Cat = { b: B.polos, w: 0x3b3d40, k: 0.2, r: 0.5 }

export interface Bentuk {
  readonly W: number
  readonly roda: number
  readonly sumbu: P2
  readonly tanah: number
  /** Garis atas dari samping: moncong, kap, kaca depan, atap, ekor (x turun). */
  readonly atas: ReadonlyArray<P2>
  /** Garis pinggang: tepi bawah kaca samping. */
  readonly sabuk: ReadonlyArray<P2>
  /** Setengah lebar di pinggang (bagian dari W/2) dan setengah lebar tepi atap (m). */
  readonly denah: ReadonlyArray<P2>
  readonly rumah: ReadonlyArray<P2>
  /** Kaca samping: x tepi depan dan belakang di pinggang, lalu di tepi atap. */
  readonly jendela: ReadonlyArray<readonly [number, number, number, number]>
  /** Kaca depan: x kaki dan puncaknya; kaca belakang: z puncak dan kakinya. */
  readonly depan: P2
  readonly belakang: P2
  /** Celah pintu: x di pinggang, x di ambang. */
  readonly pintu: ReadonlyArray<P2>
  /** Ragam muka: 0 gril berlis krom, 1 gril lebar berbingkai krom, 2 gril ramping hitam. */
  readonly rupa?: 0 | 1 | 2
  /** Ragam palang pelek (lihat roda), atau pelek kaleng. */
  readonly velg?: number
  readonly baja?: boolean
  /** Banyak baris jok. */
  readonly baris?: number
  readonly relAtap?: boolean
  /** Lis plastik hitam di ambang dan spatbor (SUV). */
  readonly lis?: boolean
  /** Lampu belakang tegak di pilar (van, MPV) atau melebar. */
  readonly tegak?: boolean
  /** Bermuka tegak tanpa moncong (van). */
  readonly kotak?: boolean
  /** Bibir atap di atas kaca belakang; bawaannya ada, kecuali pada van. */
  readonly sayap?: boolean
  /** Pita warna di sisi badan (angkot): dari tinggi z0 ke z1. */
  readonly pita?: ReadonlyArray<readonly [number, number, number]>
  readonly plat: P2
}

const skala = (p: ReadonlyArray<P2>, kx: number, kz: number): ReadonlyArray<P2> => p.map(([x, z]) => [x * kx, z * kz])
const DENAH = (h: number): ReadonlyArray<P2> => [[h, 0.7], [h - 0.02, 0.785], [h - 0.065, 0.865], [h - 0.17, 0.935], [h - 0.42, 0.98], [h - 0.9, 1], [0, 1], [-h + 0.8, 1], [-h + 0.32, 0.975], [-h + 0.11, 0.935], [-h + 0.035, 0.89], [-h, 0.8]]
const MPV: Bentuk = {
  W: 1.73, roda: 0.31, sumbu: [1.4, -1.34], tanah: 0.19,
  atas: [[2.2, 0.56], [2.19, 0.68], [2.158, 0.785], [2.04, 0.87], [1.66, 0.955], [1.3, 1.022], [1.17, 1.06], [0.86, 1.275], [0.54, 1.48], [0.32, 1.58], [0, 1.64], [-0.5, 1.68], [-1.1, 1.685], [-1.6, 1.655], [-1.85, 1.605], [-1.96, 1.53], [-2.06, 1.24], [-2.12, 1.02], [-2.16, 0.9], [-2.19, 0.74], [-2.2, 0.56]],
  sabuk: [[2.2, 0.5], [2.1, 0.725], [1.9, 0.825], [1.28, 0.965], [0, 1], [-1.5, 1.04], [-2, 1.06], [-2.2, 0.9]], denah: DENAH(2.2), rumah: [[1.2, 0.77], [0.5, 0.67], [0, 0.66], [-1.5, 0.655], [-2, 0.64], [-2.2, 0.62]],
  jendela: [[0.93, 0.09, 0.4, 0.07], [0, -0.93, -0.01, -0.9], [-1.03, -1.74, -1, -1.62]], depan: [1.16, 0.42], belakang: [1.5, 1.08], pintu: [[1, 1.02], [0.045, 0.05], [-0.98, -0.78]], relAtap: true, tegak: true, baris: 3, velg: 1, plat: [0.42, 0.78]
}
const SUV: Bentuk = {
  W: 1.79, roda: 0.345, sumbu: [1.35, -1.26], tanah: 0.24,
  atas: [[2.175, 0.6], [2.168, 0.765], [2.14, 0.885], [2.02, 0.97], [1.6, 1.043], [1.2, 1.092], [1.08, 1.12], [0.76, 1.35], [0.43, 1.535], [0.16, 1.61], [-0.3, 1.65], [-0.9, 1.65], [-1.4, 1.6], [-1.68, 1.53], [-1.82, 1.42], [-1.97, 1.15], [-2.05, 1.03], [-2.12, 0.88], [-2.165, 0.72], [-2.175, 0.6]],
  sabuk: [[2.175, 0.54], [2.08, 0.825], [1.9, 0.925], [1.1, 1.03], [0, 1.045], [-1.3, 1.1], [-1.9, 1.14], [-2.175, 0.85]], denah: DENAH(2.175), rumah: [[1.1, 0.79], [0.4, 0.68], [0, 0.67], [-1.3, 0.66], [-1.9, 0.64], [-2.175, 0.62]],
  jendela: [[0.84, 0.04, 0.3, 0.02], [-0.05, -0.96, -0.06, -0.86], [-1.06, -1.52, -0.98, -1.3]], depan: [1.07, 0.3], belakang: [1.44, 1.13], pintu: [[0.93, 0.98], [0, 0], [-1.02, -0.76]], relAtap: true, lis: true, rupa: 1, velg: 2, plat: [0.5, 0.86]
}
/** MPV keluarga, hatchback, SUV kecil, sedan, MPV besar, SUV besar, van. */
export const BENTUK: ReadonlyArray<Bentuk> = [
  MPV,
  {
    W: 1.68, roda: 0.295, sumbu: [1.24, -1.2], tanah: 0.17,
    atas: [[1.93, 0.52], [1.921, 0.64], [1.888, 0.742], [1.77, 0.83], [1.42, 0.912], [1.06, 0.972], [0.95, 1], [0.6, 1.245], [0.3, 1.4], [0.05, 1.46], [-0.4, 1.495], [-0.9, 1.48], [-1.3, 1.42], [-1.5, 1.35], [-1.61, 1.25], [-1.76, 1.01], [-1.84, 0.91], [-1.9, 0.77], [-1.93, 0.55]],
    sabuk: [[1.93, 0.46], [1.83, 0.685], [1.64, 0.782], [1, 0.915], [0, 0.945], [-1.2, 1], [-1.65, 1.02], [-1.93, 0.8]], denah: DENAH(1.93), rumah: [[1, 0.74], [0.35, 0.64], [0, 0.63], [-1.2, 0.61], [-1.7, 0.59], [-1.93, 0.56]],
    jendela: [[0.74, 0, 0.22, -0.03], [-0.1, -0.86, -0.12, -0.8], [-0.95, -1.24, -0.9, -1.12]], depan: [0.94, 0.17], belakang: [1.34, 1.03], pintu: [[0.84, 0.86], [-0.05, -0.05], [-0.9, -0.7]], rupa: 2, velg: 2, plat: [0.38, 0.72]
  },
  SUV,
  {
    W: 1.73, roda: 0.31, sumbu: [1.36, -1.2], tanah: 0.16,
    atas: [[2.21, 0.5], [2.201, 0.605], [2.17, 0.7], [2.04, 0.782], [1.62, 0.866], [1.2, 0.93], [1.08, 0.955], [0.7, 1.205], [0.36, 1.385], [0.1, 1.45], [-0.35, 1.475], [-0.75, 1.45], [-1.1, 1.355], [-1.48, 1.14], [-1.64, 1.06], [-1.8, 1.035], [-2.05, 1.005], [-2.14, 0.95], [-2.19, 0.8], [-2.21, 0.55]],
    sabuk: [[2.21, 0.45], [2.1, 0.645], [1.9, 0.735], [1.1, 0.88], [0, 0.918], [-1.2, 0.97], [-1.7, 0.98], [-2.1, 0.93], [-2.21, 0.72]], denah: DENAH(2.21), rumah: [[1.1, 0.77], [0.35, 0.645], [0, 0.635], [-0.8, 0.625], [-1.5, 0.66], [-1.8, 0.7], [-2.21, 0.6]],
    jendela: [[0.82, 0.04, 0.28, 0], [-0.05, -0.88, -0.07, -0.74], [-0.97, -1.2, -0.82, -0.94]], depan: [1.07, 0.24], belakang: [1.38, 1.1], pintu: [[0.92, 0.96], [0, 0], [-0.93, -0.7]], sayap: false, velg: 0, plat: [0.36, 0.76]
  },
  { ...MPV, W: 1.83, roda: 0.335, sumbu: [1.47, -1.36], atas: skala(MPV.atas, 1.077, 1.066), sabuk: skala(MPV.sabuk, 1.077, 1.066), denah: DENAH(2.369), rumah: skala(MPV.rumah, 1.077, 1.055), jendela: MPV.jendela.map(([a, b, c, d]) => [a * 1.077, b * 1.077, c * 1.077, d * 1.077] as const), depan: [1.25, 0.45], belakang: [1.6, 1.15], pintu: [[1.08, 1.1], [0.05, 0.05], [-1.05, -0.83]], rupa: 1, velg: 0, plat: [0.45, 0.84] },
  { ...SUV, W: 1.86, roda: 0.385, sumbu: [1.47, -1.29], tanah: 0.28, atas: skala(SUV.atas, 1.1, 1.108), sabuk: skala(SUV.sabuk, 1.1, 1.108), denah: DENAH(2.3925), rumah: skala(SUV.rumah, 1.1, 1.05), jendela: SUV.jendela.map(([a, b, c, d]) => [a * 1.1, b * 1.1, c * 1.1, d * 1.1 - (d < -1 ? 0.16 : 0)] as const), depan: [1.18, 0.33], belakang: [1.6, 1.25], pintu: [[1.02, 1.06], [0, 0], [-1.12, -0.82]], baris: 3, velg: 1, plat: [0.55, 0.95] },
  {
    W: 1.665, roda: 0.29, sumbu: [1.3, -1.32], tanah: 0.2,
    atas: [[2.085, 0.52], [2.075, 0.68], [2.03, 0.82], [1.93, 0.93], [1.76, 1.02], [1.67, 1.06], [1.32, 1.42], [1.03, 1.71], [0.8, 1.835], [0.4, 1.9], [-0.5, 1.925], [-1.5, 1.91], [-1.84, 1.87], [-1.96, 1.78], [-2.02, 1.48], [-2.05, 1.1], [-2.065, 0.95], [-2.08, 0.74], [-2.085, 0.6]],
    sabuk: [[2.085, 0.46], [1.9, 0.8], [1.6, 0.98], [0, 1.02], [-1.9, 1.03], [-2.085, 0.86]], denah: DENAH(2.085), rumah: [[1.6, 0.74], [1, 0.7], [0, 0.7], [-1.8, 0.69], [-2.085, 0.64]],
    jendela: [[1.35, 0.52, 0.9, 0.5], [0.42, -0.58, 0.42, -0.58], [-0.68, -1.82, -0.68, -1.76]], depan: [1.65, 0.93], belakang: [1.74, 1.08], pintu: [[1.44, 1.72], [0.47, 0.47], [-0.63, -0.63]], tegak: true, kotak: true, baja: true, rupa: 2, plat: [0.4, 0.62]
  }
]

/** Minibus panjang bermuka tegak; dipakai satu-satu, tidak ikut diacak. */
export const MINIBUS: Bentuk = {
  W: 2.08, roda: 0.385, sumbu: [2.35, -1.75], tanah: 0.3,
  atas: [[3.9, 0.6], [3.885, 0.85], [3.85, 1.05], [3.78, 1.22], [3.68, 1.36], [3.6, 1.42], [3.34, 1.95], [3.12, 2.36], [2.9, 2.52], [2.5, 2.6], [1, 2.64], [-1.5, 2.64], [-3.2, 2.6], [-3.6, 2.54], [-3.78, 2.4], [-3.84, 2], [-3.87, 1.4], [-3.885, 1.1], [-3.895, 0.85], [-3.9, 0.65]],
  sabuk: [[3.9, 0.54], [3.7, 1.08], [3.3, 1.28], [0, 1.32], [-3.6, 1.33], [-3.9, 1.1]], denah: DENAH(3.9), rumah: [[3.3, 0.93], [2.4, 0.9], [0, 0.9], [-3.3, 0.89], [-3.9, 0.84]],
  jendela: [[3.28, 2.3, 2.92, 2.28], [2.2, 1.15, 2.2, 1.15], [1.05, 0, 1.05, 0], [-0.1, -1.15, -0.1, -1.15], [-1.25, -2.3, -1.25, -2.3], [-2.4, -3.5, -2.4, -3.42]], depan: [3.58, 3], belakang: [2.35, 1.42], pintu: [[3.36, 3.5], [2.25, 2.25], [1.1, 1.1]], tegak: true, kotak: true, baja: true, rupa: 2, baris: 6, plat: [0.5, 0.75]
}

/** Kurva mulus tanpa lonjakan lewat titik-titik (x menaik atau menurun). */
function kurva(p: ReadonlyArray<P2>): (x: number) => number {
  const q = p[0]![0] > p[p.length - 1]![0] ? [...p].reverse() : p, n = q.length, d: Array<number> = [], m: Array<number> = []
  for (let i = 0; i + 1 < n; i++) d.push((q[i + 1]![1] - q[i]![1]) / (q[i + 1]![0] - q[i]![0]))
  for (let i = 0; i < n; i++) m.push(i === 0 ? d[0]! : i === n - 1 ? d[n - 2]! : d[i - 1]! * d[i]! <= 0 ? 0 : 2 / (1 / d[i - 1]! + 1 / d[i]!))
  return (x) => {
    if (x <= q[0]![0]) return q[0]![1]
    if (x >= q[n - 1]![0]) return q[n - 1]![1]
    let i = 0; while (x > q[i + 1]![0]) i++
    const h = q[i + 1]![0] - q[i]![0], t = (x - q[i]![0]) / h, t2 = t * t, t3 = t2 * t
    return q[i]![1] * (2 * t3 - 3 * t2 + 1) + m[i]! * h * (t3 - 2 * t2 + t) + q[i + 1]![1] * (3 * t2 - 2 * t3) + m[i + 1]! * h * (t3 - t2)
  }
}
const halus = (a: number, b: number, x: number) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t) }
const lerp = (a: number, b: number, t: number) => a + (b - a) * t
const sela = (a: number, b: number, n: number) => Array.from({ length: n + 1 }, (_, i) => lerp(a, b, i / n))
const gunduk = (x: number, c: number, a: number) => { const d = Math.abs(x - c) / a; return d >= 1 ? 0 : (1 - d * d) ** 2 }
/** Titik di sepanjang garis patah yang dihaluskan (Catmull–Rom), u 0…1. */
const lengkung = (p: ReadonlyArray<P2>) => (u: number): P2 => {
  const n = p.length - 1, i = Math.min(n - 1, Math.floor(u * n)), f = u * n - i, a = p[Math.max(0, i - 1)]!, b = p[i]!, c = p[i + 1]!, d = p[Math.min(n, i + 2)]!, f2 = f * f, f3 = f2 * f
  const g = (e: 0 | 1) => 0.5 * (2 * b[e] + (c[e] - a[e]) * f + (2 * a[e] - 5 * b[e] + 4 * c[e] - d[e]) * f2 + (3 * b[e] - a[e] - 3 * c[e] + d[e]) * f3)
  return [g(0), g(1)]
}

/** Banyak titik setengah penampang: 0 ambang, 4 bahu, 5 pinggang, 7 tepi atap, 10 sumbu tengah. */
const K = 10
/** Tepi bawah dan atas kaca samping, dan tepi samping kaca depan-belakang, dalam ukuran yang sama. */
const KB = 5.12, KA = 6.92, KW = 7.42

export interface Mobil {
  /** Bentuk ringkas untuk dilihat dari jauh, dipakai juga untuk tabrakan. */
  readonly jauh: Jaring
  /** Bentuk lengkap untuk dilihat dari dekat, dan kaca tembusnya. */
  readonly dekat: Jaring
  readonly kaca: Jaring
  /** Letak plat: x dan z di depan, lalu di belakang. */
  readonly plat: readonly [number, number, number, number]
  /** Parkir rapat dalam jumlah banyak (motor): dari dekat pun yang sebentuk dan sewarna digambar sekaligus. */
  readonly rombongan?: boolean
}

/** Bidang bersudut empat atau lebih yang dihadapkan ke arah `ke`. */
function hadap(j: Jaring, p: ReadonlyArray<V3>, ke: V3, cat: Cat) {
  const [a, b, c] = [p[0]!, p[1]!, p[2]!], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const, v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]] as const
  const d = (u[1] * v[2] - u[2] * v[1]) * ke[0] + (u[2] * v[0] - u[0] * v[2]) * ke[1] + (u[0] * v[1] - u[1] * v[0]) * ke[2]
  j.bidang(d > 0 ? p : [...p].reverse(), cat)
}
/** Benda berpenampang tetap: garis luarnya di bidang x–z (berlawanan jarum jam dilihat dari kanan), membentang dari y0 ke y1. */
function batang(j: Jaring, p: ReadonlyArray<P2>, y0: number, y1: number, cat: Cat) {
  j.bidang(p.map(([x, z]): V3 => [x, y0, z]), cat); j.bidang([...p].reverse().map(([x, z]): V3 => [x, y1, z]), cat)
  p.forEach(([x, z], i) => { const [u, v] = p[(i + 1) % p.length]!; j.bidang([[x, y0, z], [x, y1, z], [u, y1, v], [u, y0, v]], cat) })
}

/** Roda untuk dilihat dari jauh; `y` muka luar bannya, `s` sisi kiri (+1) atau kanan (−1). */
function rodaJauh(j: Jaring, x: number, y: number, R: number, s: 1 | -1) {
  const N = 14, c = (r: number, d: number): Array<V3> => Array.from({ length: N + 1 }, (_, i): V3 => [x + Math.cos((i / N) * TAU) * r, y - s * d, R + Math.sin((i / N) * TAU) * r])
  j.kisi([c(R * 0.68, 0.006), c(R * 0.95, 0.01), c(R, 0.05), c(R, 0.18)], karet, s < 0); j.kisi([c(0.01, 0.02), c(R * 0.4, 0.028), c(R * 0.68, 0.006)], pelekJauh, s < 0)
}

/**
 * Roda lengkap: ban berbahu bulat, tromol gelap dengan cakram rem, pelek campuran dan mur-murnya. `ragam` memilih palangnya:
 * lima pasang, sepuluh tunggal, atau lima lebar dua warna; `baja` untuk pelek kaleng berlubang.
 */
function roda(j: Jaring, x: number, y: number, R: number, s: 1 | -1, ragam: number, baja = false) {
  const N = 30, P = (r: number, g: number, d: number): V3 => [x + Math.cos(g) * r, y - s * d, R + Math.sin(g) * r], c = (r: number, d: number): Array<V3> => Array.from({ length: N + 1 }, (_, i) => P(r, (i / N) * TAU, d))
  j.kisi([c(R * 0.69, 0.012), c(R * 0.735, 0.003), c(R * 0.86, 0), c(R * 0.93, 0.005), c(R * 0.982, 0.02), c(R, 0.045), c(R, 0.175), c(R * 0.96, 0.2)], karet, s < 0)
  for (const g of [0.5, 2.6, 4.7]) hadap(j, [P(R * 0.79, g, -0.001), P(R * 0.79, g + 0.5, -0.001), P(R * 0.83, g + 0.5, -0.001), P(R * 0.83, g, -0.001)], [0, s, 0], tulisanBan)
  j.kisi([c(R * 0.63, 0.1), c(R * 0.645, 0.03), c(R * 0.66, 0.012), c(R * 0.69, 0.01), c(R * 0.7, 0.018)], (i) => (i < 1 ? cekung : velg), s < 0)
  if (baja) {
    j.kisi([c(0.004, 0.02), c(R * 0.16, 0.022), c(R * 0.24, 0.05), c(R * 0.5, 0.045), c(R * 0.64, 0.03)], velg, s < 0)
    for (let i = 0; i < 8; i++) { const g = (i / 8) * TAU, q = P(R * 0.5, g, 0.043); hadap(j, Array.from({ length: 7 }, (_, n): V3 => [q[0] + Math.cos((n / 7) * TAU) * R * 0.065, q[1], q[2] + Math.sin((n / 7) * TAU) * R * 0.065]), [0, s, 0], hitam) }
    return
  }
  j.kisi([c(0.01, 0.1), c(R * 0.63, 0.1)], cekung, s < 0); j.kisi([c(R * 0.2, 0.082), c(R * 0.5, 0.082)], cakram, s < 0); hadap(j, [P(R * 0.3, 0.2, 0.07), P(R * 0.56, 0.12, 0.07), P(R * 0.56, 0.75, 0.07), P(R * 0.3, 0.68, 0.07)], [0, s, 0], cekung)
  const tepi = ragam === 2 ? bingkai : cekung
  const palang = (g: number, a0: number, a1: number, m: number) => {
    // a tapering bar from the hub to the lip: its bright face, dished in the middle, and the two dark flanks
    const r = [R * 0.12, R * 0.36, R * 0.665], h = [0.012, 0.024, 0.014], sudut = (i: number, e: number) => g + m * (i / 2) + e * lerp(a0, a1, i / 2) / (r[i]! / R)
    for (let i = 0; i < 2; i++) {
      const a = P(r[i]!, sudut(i, -1), h[i]!), b = P(r[i]!, sudut(i, 1), h[i]!), d = P(r[i + 1]!, sudut(i + 1, 1), h[i + 1]!), e = P(r[i + 1]!, sudut(i + 1, -1), h[i + 1]!), dalam = ([u, v, w]: V3): V3 => [u, v - s * 0.032, w]
      hadap(j, [a, b, d, e], [0, s, 0], velg)
      const t = g + Math.PI / 2; hadap(j, [b, d, dalam(d), dalam(b)], [Math.cos(t), 0, Math.sin(t)], tepi); hadap(j, [a, e, dalam(e), dalam(a)], [-Math.cos(t), 0, -Math.sin(t)], tepi)
    }
  }
  const mula = x * 1.7
  if (ragam === 0) for (let i = 0; i < 5; i++) for (const e of [-1, 1]) palang((i / 5) * TAU + mula + e * 0.17, 0.028, 0.03, e * 0.06)
  else if (ragam === 1) for (let i = 0; i < 10; i++) palang((i / 10) * TAU + mula, 0.022, 0.026, 0)
  else for (let i = 0; i < 5; i++) palang((i / 5) * TAU + mula, 0.05, 0.075, 0.1)
  j.kisi([c(R * 0.075, 0.004), c(R * 0.165, 0.01), c(R * 0.18, 0.04)], velg, s < 0); j.kisi([c(0.003, 0.001), c(R * 0.07, 0.002), c(R * 0.08, 0.008)], krom, s < 0)
  for (let i = 0; i < 5; i++) { const q = P(R * 0.122, (i / 5) * TAU + mula + 0.6, 0.006); hadap(j, Array.from({ length: 6 }, (_, n): V3 => [q[0] + Math.cos((n / 6) * TAU) * 0.0095, q[1], q[2] + Math.sin((n / 6) * TAU) * 0.0095]), [0, s, 0], cekung) }
}

/**
 * Truk kecil berbak boks aluminium (Carry, T120SS): kabin pendek di atas roda depan, sasis gelap, boks putih berusuk
 * mendatar dengan bingkai dan engsel pintu belakang.
 */
export function trukBoks(): Mobil {
  const j = new Jaring(), q = new Jaring(), W = 0.775
  const atas: ReadonlyArray<P2> = [[1.86, 0.74], [1.853, 0.87], [1.82, 0.99], [1.74, 1.07], [1.6, 1.24], [1.42, 1.48], [1.27, 1.67], [1.13, 1.785], [0.9, 1.835], [0.55, 1.845], [0.34, 1.83]]
  const yz = (z: number) => z < 1 ? W : W - (z - 1) * 0.135
  const penampang = ([x, T]: P2, f = 1): Array<V3> => { const s: Array<P2> = [[W - 0.05, 0.38], [W - 0.012, 0.46], [W, Math.min(0.72, T - 0.12)], [yz(T - 0.08), T - 0.08], [yz(T) - 0.035, T - 0.022], [yz(T) * 0.6, T - 0.002]], g = (y: number, z: number): V3 => [x, y * f, 0.9 + (z - 0.9) * f]; return [...s.map(([y, z]) => g(-y, z)), g(0, T + 0.008), ...[...s].reverse().map(([y, z]) => g(y, z))] }
  j.kisi([penampang([1.868, 0.7], 0.02), penampang([1.868, 0.7], 0.9), ...atas.map((p) => penampang(p)), penampang([0.335, 1.8], 0.02)], catMobil)
  // glass: windscreen between dark pillars, one tall pane in each door
  const miring = (x0: number, z0: number, x1: number, z1: number, a: number, b: number, d: number, c: Cat, ke: Jaring) => { const l = Math.hypot(x1 - x0, z1 - z0), nx = (z1 - z0) / l * d, nz = (x0 - x1) / l * d; ke.bidang([[x0 + nx, -a, z0 + nz], [x0 + nx, a, z0 + nz], [x1 + nx, b, z1 + nz], [x1 + nx, -b, z1 + nz]], c) }
  miring(1.69, 1.13, 1.255, 1.68, 0.715, 0.635, 0.016, bingkai, j); miring(1.665, 1.16, 1.285, 1.645, 0.685, 0.615, 0.021, kaca, j); miring(1.66, 1.165, 1.42, 1.47, 0.02, 0.014, 0.027, hitam, q)
  for (const s of [-1, 1] as const) {
    const sisi = (p: ReadonlyArray<P2>, d: number, c: Cat, ke: Jaring) => { const b = p.map(([x, z]): V3 => [x, s * (yz(z) + d), z]); ke.bidang(s > 0 ? b.reverse() : b, c) }
    sisi([[0.42, 1.08], [1.585, 1.08], [1.19, 1.68], [0.42, 1.7]], 0.004, bingkai, j); sisi([[0.47, 1.12], [1.5, 1.12], [1.165, 1.645], [0.47, 1.655]], 0.009, kaca, j)
    sisi([[0.4, 0.44], [0.408, 0.44], [0.408, 1.75], [0.4, 1.75]], 0.003, celah, q); sisi([[1.5, 0.62], [1.508, 0.62], [1.6, 1.1], [1.592, 1.1]], 0.003, celah, q); q.balok([0.52, s * (W + 0.014), 0.98], [0.64, s * (W + 0.014), 0.98], 0.022, 0.03, hitam, true)
    // the arch: a dark half disc behind the wheel
    const n = 14, busur: Array<P2> = Array.from({ length: n + 1 }, (_, i) => [1.2 + Math.cos((i / n) * Math.PI) * 0.335, 0.33 + Math.sin((i / n) * Math.PI) * 0.335]); sisi(busur, 0.002, kolong, j)
    roda(j, 1.2, s * (W + 0.004), 0.285, s, 0, true); roda(j, -1.02, s * (W + 0.012), 0.285, s, 0, true)
    q.pipa([[1.52, s * (W + 0.0), 1.1], [1.58, s * (W + 0.13), 1.18], [1.57, s * (W + 0.15), 1.32]], 0.012, 5, hitam, true); j.kotak(1.545, s * (W + 0.16) - 0.07, 1.2, 1.585, s * (W + 0.16) + 0.07, 1.42, hitam, "")
    j.kotak(1.8, s * 0.56 - 0.13, 0.66, 1.872, s * 0.56 + 0.13, 0.82, bingkai, ""); j.kotak(1.81, s * 0.56 - 0.11, 0.675, 1.878, s * 0.56 + 0.11, 0.805, lensa, ""); q.kotak(1.8, s * 0.72 - 0.035, 0.68, 1.874, s * 0.72 + 0.035, 0.8, sein, "")
    j.kotak(-2.1, s * 0.62 - 0.12, 0.52, -2.05, s * 0.62 + 0.12, 0.62, mikaMerah, ""); q.kotak(-2.105, s * 0.62 - 0.03, 0.53, -2.1, s * 0.62 + 0.03, 0.61, sein, "")
  }
  j.kotak(1.8, -0.4, 0.69, 1.873, 0.4, 0.8, hitam, ""); for (let i = 0; i < 3; i++) q.kotak(1.87, -0.39, 0.712 + i * 0.028, 1.878, 0.39, 0.722 + i * 0.028, krom, ""); j.kotak(1.72, -0.74, 0.36, 1.905, 0.74, 0.5, hitam, "")
  // chassis, fuel tank, spare wheel; the box with ribs and a frame
  j.kotak(-2.06, -0.44, 0.44, 1.6, 0.44, 0.7, kolong, ""); j.kotak(-0.45, 0.46, 0.36, 0.1, 0.7, 0.62, hitam, ""); j.kotak(-1.45, -W + 0.17, 0.2, 1.5, W - 0.17, 0.46, kolong, "")
  const x0 = -2.14, x1 = 0.27, z0 = 0.72, z1 = 2.22, y1 = 0.83, putih: Cat = { b: B.polos, w: 0xe2e6e8, k: 0.4, r: 0.55, m: 0.15 }, sudut: Cat = { b: B.polos, w: 0xc3c8cb, k: 0.35, r: 0.5, m: 0.5 }
  j.kotak(x0, -y1, z0, x1, y1, z1, putih, ""); for (const s of [-1, 1]) { for (const z of [z0 + 0.03, z1 - 0.03]) j.balok([x0, s * y1, z], [x1, s * y1, z], 0.05, 0.06, sudut, true); for (const x of [x0 + 0.02, x1 - 0.02]) j.balok([x, s * y1, z0], [x, s * y1, z1], 0.05, 0.05, sudut, true) }
  for (const x of [x0, x1]) for (const z of [z0 + 0.03, z1 - 0.03]) j.balok([x, -y1, z], [x, y1, z], 0.05, 0.06, sudut, true)
  for (let i = 1; i < 19; i++) for (const s of [-1, 1]) { const z = z0 + 0.03 + (i * (z1 - z0 - 0.06)) / 19; q.kotak(x0 + 0.03, s > 0 ? y1 : -y1 - 0.01, z - 0.01, x1 - 0.03, s > 0 ? y1 + 0.01 : -y1, z + 0.01, { ...putih, w: 0xc9ced1 }, "") }
  q.kotak(x0 - 0.006, -0.006, z0 + 0.03, x0, 0.006, z1 - 0.03, celah, "t"); for (const s of [-1, 1]) { q.balok([x0 - 0.03, s * 0.16, z0 + 0.06], [x0 - 0.03, s * 0.16, z1 - 0.06], 0.026, 0.026, krom, true); q.kotak(x0 - 0.05, s * 0.16 - 0.015, 1.12, x0 - 0.03, s * 0.16 + 0.2, 1.15, krom, ""); for (const z of [0.95, 1.45, 1.95]) q.kotak(x0 - 0.02, s * 0.74 - 0.08, z, x0, s * 0.74 + 0.08, z + 0.05, sudut, "t") }
  const dekat = new Jaring(); dekat.salin(j.potongan()); dekat.salin(q.potongan())
  return { jauh: j, dekat, kaca: new Jaring(), plat: [1.913, 0.43, -2.16, 0.62] }
}

export function bentukMobil(m: Bentuk): Mobil {
  const jauh = new Jaring(), j = new Jaring(), kc = new Jaring(), n = m.atas.length - 1, w = m.W / 2, Ra = m.roda + 0.045, rupa = m.rupa ?? 0
  const xt = kurva(m.atas.map(([x], i) => [i, x])), zt = kurva(m.atas.map(([, z], i) => [i, z])), sabuk = kurva(m.sabuk), denah = kurva(m.denah), rumah = kurva(m.rumah)
  const balik = (f: (t: number) => number, v: number, a: number, b: number) => { let lo = a, hi = b; for (let i = 0; i < 26; i++) { const c = (lo + hi) / 2; if (f(c) > v) lo = c; else hi = c } return (lo + hi) / 2 }
  const tx = (x: number) => balik(xt, x, 0, n), puncak = m.atas.reduce((a, p, i) => (p[1] > m.atas[a]![1] ? i : a), 0), tzBelakang = (z: number) => balik(zt, z, puncak, n)
  const x0 = xt(0), x1 = xt(n), za = m.tanah, [r0, r1] = m.sumbu, simpan = new Map<number, ReadonlyArray<P2>>()
  const penampang = (t: number): ReadonlyArray<P2> => {
    const ada = simpan.get(t); if (ada) return ada
    const x = xt(t), z = zt(t), y = denah(x) * w, zb = Math.min(sabuk(x), z - 0.05), h = z - zb, k = halus(0.1, 0.42, h), R = lerp(y * 0.9, Math.min(rumah(x), y * 0.93), k), zr = Math.max(zb + 0.02, z - lerp(0.028, 0.085, k))
    let z0 = za
    for (const s of m.sumbu) { const d = Math.abs(x - s); if (d < Ra) z0 = Math.max(z0, m.roda + Math.sqrt(Ra * Ra - d * d)) }
    z0 = Math.min(z0, zb - 0.1)
    const zs = z0 + Math.min(0.06, (zb - z0) * 0.2)
    const p: ReadonlyArray<P2> = [[y * 0.94, z0], [y * 0.98, zs], [y, lerp(zs, zb, 0.38)], [y * 0.998, lerp(zs, zb, 0.72)], [y * 0.985, zb - 0.025], [y * 0.955, zb], [lerp(y * 0.955, R, 0.46) + 0.016 * k, lerp(zb, zr, 0.5)], [R, zr], [R * 0.87, lerp(zr, z, 0.62)], [R * 0.52, lerp(zr, z, 0.93)], [0, z]]
    simpan.set(t, p); return p
  }
  /** Geseran memanjang: muka dan ekor melengkung dilihat dari atas, kaki bempernya menjorok ke dalam, bemper belakang menonjol setebal pijakan. */
  const tarik = (t: number, y: number, z: number) => { const d = Math.max(0, 1 - (z - za) / 0.16) ** 2, b = 1 - Math.min(1, Math.abs(y) / w) ** 2.2; return 0.075 * b * halus(4.6, 0.6, t) - 0.055 * b * halus(puncak + 2, n - 2, t) - 0.07 * d * halus(2.4, 0.3, t) + 0.05 * d * halus(n - 2.4, n - 0.3, t) - 0.034 * halus(n - 0.46, n - 0.36, t) }
  /** Titik kulit di stasiun t dan ketinggian penampang k (boleh pecahan), pada sisi kiri (+1) atau kanan (−1). */
  const kulit = (t: number, k: number, s: number): V3 => {
    const p = penampang(t), i = Math.min(K - 1, Math.floor(k)), f = k - i, a = p[i]!, b = p[i + 1]!, c = p[Math.max(0, i - 1)]!, d = p[Math.min(K, i + 2)]!
    // a gentle Catmull-Rom through the section, so that panels bulge instead of folding
    const g = (u: number, v: number, r: number, e: number) => { const m0 = (v - e) * 0.5 * (i === 0 ? 0 : 1), m1 = (r - u) * 0.5 * (i + 2 > K ? 0 : 1), f2 = f * f, f3 = f2 * f; return u * (2 * f3 - 3 * f2 + 1) + m0 * (f3 - 2 * f2 + f) + v * (3 * f2 - 2 * f3) + m1 * (f3 - f2) }
    const x = xt(t), z = g(a[1], b[1], d[1], c[1])
    let y = g(a[0], b[0], d[0], c[0])
    if (k < 5.2) {
      // a sharp crease under the windows, a hollow along the doors, and lips over the wheels that stand flush with the widest part
      const sisi = halus(r0 + 0.45, r0 - 0.5, x) * halus(x1 + 0.02, x1 + 0.5, x)
      y += sisi * (0.014 * Math.max(0, k < 3.6 ? 1 - (3.6 - k) / 1.3 : 1 - (k - 3.6) / 0.75) - 0.02 * gunduk(k, 1.75, 1.45))
      for (const r of m.sumbu) { const e = Math.hypot(x - r, z - m.roda) - Ra; if (e < 0.13) y = lerp(y, denah(x) * w + 0.005, (1 - halus(0.012, 0.13, e)) * (1 - halus(3.6, 4.8, k))) }
    } else if (k > 7 && t < 8) {
      // the bonnet: a raised middle between two soft folds
      const kap = halus(2.2, 3.6, t) * halus(tx(m.depan[0]) + 0.1, tx(m.depan[0]) - 1.2, t); return [x + tarik(t, y, z), s * y, z + 0.011 * kap * halus(7.9, 8.35, k)]
    }
    return [x + tarik(t, y, z), s * y, z]
  }
  /** Titik kulit dan arah tegak lurusnya. */
  const titik = (t: number, k: number, s: number): readonly [V3, V3] => {
    const e = 0.03, p = kulit(t, k, 1), a = kulit(Math.max(0, t - e), k, 1), b = kulit(Math.min(n, t + e), k, 1), c = kulit(t, Math.max(0, k - e), 1), f = kulit(t, Math.min(K, k + e), 1)
    const u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const, v = [f[0] - c[0], f[1] - c[1], f[2] - c[2]] as const
    let nx = u[1] * v[2] - u[2] * v[1], ny = u[2] * v[0] - u[0] * v[2], nz = u[0] * v[1] - u[1] * v[0]
    if (k > K - 0.001) ny = 0
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l
    return [[p[0], p[1] * s, p[2]], [nx, ny * s, nz]]
  }
  const angkat = (t: number, k: number, s: number, d: number): V3 => { const [p, q] = titik(t, k, s); return [p[0] + q[0] * d, p[1] + q[1] * d, p[2] + q[2] * d] }
  /** Lembaran titik (t, k) di sisi s, terangkat d. Normalnya dari kulitnya sendiri, jadi sambungan antarlembar tak tampak. */
  const lembar = (ke: Jaring, s: number, g: ReadonlyArray<ReadonlyArray<P2>>, cat: Cat, d = 0, dalam = false) => {
    const N = g[0]!.length, id: Array<number> = [], P: Array<V3> = [], Q: Array<V3> = [], a = dalam ? -1 : 1
    for (const r of g) for (const [t, k] of r) { const [p, q] = titik(t, k, s), e: V3 = [p[0] + q[0] * d, p[1] + q[1] * d, p[2] + q[2] * d]; P.push(e); Q.push(q); id.push(ke.v(e[0], e[1], e[2], q[0] * a, q[1] * a, q[2] * a, e[0], e[2] + Math.abs(e[1]), cat)) }
    for (let i = 0; i + 1 < g.length; i++) for (let k = 0; k + 1 < N; k++) {
      const o = i * N + k, [A, B, C, D] = [P[o]!, P[o + 1]!, P[o + N + 1]!, P[o + N]!], q = Q[o]!
      const u = [C[0] - A[0], C[1] - A[1], C[2] - A[2]] as const, v = [D[0] - B[0], D[1] - B[1], D[2] - B[2]] as const
      const h = ((u[1] * v[2] - u[2] * v[1]) * q[0] + (u[2] * v[0] - u[0] * v[2]) * q[1] + (u[0] * v[1] - u[1] * v[0]) * q[2]) * a
      if (Math.abs(h) < 1e-9) continue
      const [e, f, b, c] = [id[o]!, id[o + 1]!, id[o + N + 1]!, id[o + N]!]
      if (h > 0) { ke.i3(e, f, b); ke.i3(e, b, c) } else { ke.i3(e, b, f); ke.i3(e, c, b) }
    }
  }
  const kotakTK = (ts: ReadonlyArray<number>, ks: ReadonlyArray<number>) => ks.map((k) => ts.map((t): P2 => [t, k]))
  /** Lembaran di antara dua tepi miring t0(k) dan t1(k). */
  const antara = (t0: (k: number) => number, t1: (k: number) => number, f: ReadonlyArray<number>, ks: ReadonlyArray<number>) => ks.map((k) => f.map((e): P2 => [lerp(t0(k), t1(k), e), k]))
  /** Tampalan bebas: u dari tepi dalam ke tepi luar, v dari garis bawah ke garis atas. */
  const tampal = (ke: Jaring, s: number, bawah: ReadonlyArray<P2>, atas: ReadonlyArray<P2>, nu: number, nv: number, cat: Cat, d: number, u0 = 0, u1 = 1, v0 = 0, v1 = 1) => { const a = lengkung(bawah), b = lengkung(atas); lembar(ke, s, sela(v0, v1, nv).map((v) => sela(u0, u1, nu).map((u): P2 => { const p = a(u), q = b(u); return [lerp(p[0], q[0], v), lerp(p[1], q[1], v)] })), cat, d) }
  /** Celah atau lis tipis mengikuti kulit. */
  const garis = (ke: Jaring, s: number, p: ReadonlyArray<P2>, lebar: number, cat: Cat, d = 0.0025) => {
    const kiri: Array<V3> = [], kanan: Array<V3> = [], arah: Array<V3> = []
    p.forEach(([t, k], i) => {
      const a = p[Math.max(0, i - 1)]!, b = p[Math.min(p.length - 1, i + 1)]!, pa = kulit(a[0], a[1], s), pb = kulit(b[0], b[1], s), [c, q] = titik(t, k, s), h: V3 = [pb[0] - pa[0], pb[1] - pa[1], pb[2] - pa[2]]
      let lx = q[1] * h[2] - q[2] * h[1], ly = q[2] * h[0] - q[0] * h[2], lz = q[0] * h[1] - q[1] * h[0]; const l = (Math.hypot(lx, ly, lz) || 1) / (lebar / 2); lx /= l; ly /= l; lz /= l
      const o: V3 = [c[0] + q[0] * d, c[1] + q[1] * d, c[2] + q[2] * d]; kiri.push([o[0] + lx, o[1] + ly, o[2] + lz]); kanan.push([o[0] - lx, o[1] - ly, o[2] - lz]); arah.push(q)
    })
    for (let i = 0; i + 1 < p.length; i++) hadap(ke, [kiri[i]!, kanan[i]!, kanan[i + 1]!, kiri[i + 1]!], arah[i]!, cat)
  }
  /** Cakram kecil yang menempel di kulit, sedikit dihadapkan ke depan (atau belakang). */
  const bundar = (ke: Jaring, t: number, k: number, s: number, r: number, cat: Cat, d: number, ax = 0) => {
    const [p, q] = titik(t, k, s), nx = q[0] + ax, l = Math.hypot(nx, q[1], q[2]), N: V3 = [nx / l, q[1] / l, q[2] / l], h = Math.hypot(N[0], N[1]) || 1, e1: V3 = [-N[1] / h, N[0] / h, 0], e2: V3 = [-N[2] * e1[1], N[2] * e1[0], N[0] * e1[1] - N[1] * e1[0]]
    hadap(ke, Array.from({ length: 12 }, (_, i): V3 => { const a = Math.cos((i / 12) * TAU) * r, b = Math.sin((i / 12) * TAU) * r; return [p[0] + q[0] * d + e1[0] * a + e2[0] * b, p[1] + q[1] * d + e1[1] * a + e2[1] * b, p[2] + q[2] * d + e2[2] * b] }), N, cat)
  }

  // the two end faces below the bonnet edge and the tailgate: bowed in plan, tucked in at the foot
  const ujung = (a: 1 | -1) => {
    const t = a > 0 ? 0 : n, zu = zt(t), zc = (za + zu) / 2, X = (y: number, z: number) => xt(t) + tarik(t, y, z)
    const N = (y: number, z: number): V3 => { const e = 0.01, dy = (X(y + e, z) - X(y - e, z)) / (2 * e), dz = (X(y, z + e) - X(y, z - e)) / (2 * e), l = Math.hypot(1, dy, dz) * a; return [1 / l, -dy / l, -dz / l] }
    const petak = (ke: Jaring, g: ReadonlyArray<ReadonlyArray<P2>>, cat: Cat, d: number, tepian?: ReadonlyArray<V3>) => {
      const M = g[0]!.length, id: Array<number> = [], P: Array<V3> = []
      for (const r of g) for (const [i, [y, z]] of r.entries()) { const q = (r === g[0] ? tepian?.[i] : undefined) ?? N(y, z), p: V3 = [X(y, z) + q[0] * d, y + q[1] * d, z + q[2] * d]; P.push(p); id.push(ke.v(p[0], p[1], p[2], q[0], q[1], q[2], p[1], p[2], cat)) }
      for (let i = 0; i + 1 < g.length; i++) for (let k = 0; k + 1 < M; k++) {
        const o = i * M + k, [A, B, C, D] = [P[o]!, P[o + 1]!, P[o + M + 1]!, P[o + M]!], h = ((C[1] - A[1]) * (D[2] - B[2]) - (C[2] - A[2]) * (D[1] - B[1])) * a
        if (Math.abs(h) < 1e-9) continue
        if (h > 0) { ke.i3(id[o]!, id[o + 1]!, id[o + M + 1]!); ke.i3(id[o]!, id[o + M + 1]!, id[o + M]!) } else { ke.i3(id[o]!, id[o + M + 1]!, id[o + 1]!); ke.i3(id[o]!, id[o + M]!, id[o + M + 1]!) }
      }
    }
    const tutup = (ke: Jaring, ks: ReadonlyArray<number>, f: ReadonlyArray<number>) => { const o = [...ks.map((k) => titik(t, k, -1)), ...[...ks].reverse().slice(1).map((k) => titik(t, k, 1))]; petak(ke, f.map((e) => [...o, o[0]!].map(([[, y, z]]): P2 => [y * e, zc + (z - zc) * e])), catMobil, 0, [...o, o[0]!].map(([, q]) => q)) }
    /** Trapesium di muka ujung: setengah lebar bawah dan atas, dari z0 ke z1. */
    const trapesium = (ke: Jaring, z0: number, z1: number, l0: number, l1: number, cat: Cat, d: number, ny = 8) => petak(ke, [0, 0.5, 1].map((v) => sela(-1, 1, ny).map((u): P2 => [u * lerp(l0, l1, v), lerp(z0, z1, v)])), cat, d)
    return { X, N, petak, tutup, trapesium, zu }
  }
  const D = ujung(1), E = ujung(-1)

  // ---------------------------------------------------------------- where the openings are
  const J0 = m.jendela[0]!, JN = m.jendela[m.jendela.length - 1]!, [d0, d1] = m.depan, [b0, b1] = m.belakang, fk = (k: number) => (k - KB) / (KA - KB), tengah = (k: number) => (K - k) / (K - KW)
  const tepiJ: ReadonlyArray<readonly [(k: number) => number, (k: number) => number]> = m.jendela.map(([a, b, c, d], i) => { const maju = i === 0 ? 1 : 0; return [(k) => tx(lerp(a + 0.05 * maju, c + 0.09 * maju, fk(k))), (k) => tx(lerp(b, d, fk(k)))] as const })
  const depan0 = (k: number) => tx(d0 - 0.1 * tengah(k) ** 2), depan1 = (_k: number) => tx(d1), belakang0 = (_k: number) => tzBelakang(b0), belakang1 = (k: number) => tzBelakang(b1 + 0.03 * tengah(k) ** 2)
  const st = (rapat: number) => {
    const a: Array<number> = []; for (let i = 0; i < n; i++) for (let e = 0; e < rapat; e++) a.push(i + e / rapat)
    a.push(n, n - 0.46, n - 0.34)
    for (const s of m.sumbu) for (const f of rapat > 1 ? [-1.45, -1.2, -1.001, -0.97, -0.86, -0.66, -0.36, 0, 0.36, 0.66, 0.86, 0.97, 1.001, 1.2, 1.45] : [-1.001, -0.97, -0.75, -0.4, 0, 0.4, 0.75, 0.97, 1.001]) a.push(tx(s + f * Ra))
    a.sort((x, y) => x - y); return a.filter((t, i) => i === 0 || t - a[i - 1]! > 0.012)
  }
  const wd = w * 0.95 - 0.24
  /** Kolong, dinding spatbor dan alas gelapnya. */
  const kolongnya = (ke: Jaring, ts: ReadonlyArray<number>, halusnya: number) => {
    ke.kotak(x1 + 0.14, -wd, za + 0.01, x0 - 0.16, wd, m.roda * 1.6, kolong, "")
    for (const s of [-1, 1]) {
      for (const x of m.sumbu) {
        const r = sela(-1, 1, halusnya).map((f) => kulit(tx(x + f * Ra), 0, s))
        for (let i = 0; i + 1 < r.length; i++) { const [a, b] = [r[i]!, r[i + 1]!], f = -1 + ((i + 0.5) * 2) / halusnya; hadap(ke, [a, b, [b[0], s * wd, b[2]], [a[0], s * wd, a[2]]], [-f, 0, -Math.sqrt(1 - f * f) - 0.05], kolong) }
      }
      const ambang = ts.filter((t) => m.sumbu.every((x) => Math.abs(xt(t) - x) > Ra)).map((t) => kulit(t, 0, s))
      for (const [a, b] of [[r0 - Ra, r1 + Ra], [x0 + 1, r0 + Ra], [r1 - Ra, x1 - 1]] as const) { const p = ambang.filter((e) => e[0] <= a + 1e-3 && e[0] >= b - 1e-3); for (let i = 0; i + 1 < p.length; i++) hadap(ke, [p[i]!, p[i + 1]!, [p[i + 1]![0], s * wd, p[i + 1]![2]], [p[i]![0], s * wd, p[i]![2]]], [0, 0, -1], kolong) }
    }
  }

  // ================================================================ the plain shape for a distance
  {
    const ts = st(1), ks = [0, 1, 2.4, 3.6, 4.4, 5, 6, 7, 8.2, 10]
    kolongnya(jauh, ts, 6); D.tutup(jauh, ks, [1, 0.6, 0.02]); E.tutup(jauh, ks, [1, 0.6, 0.02])
    for (const s of [-1, 1]) {
      lembar(jauh, s, kotakTK(ts, ks), catMobil)
      lembar(jauh, s, antara((k) => depan0(k), (k) => depan1(k), sela(0, 1, 4), [KW, 8.6, K]), kaca, 0.007); lembar(jauh, s, antara((k) => belakang0(k), (k) => belakang1(k), sela(0, 1, 2), [KW + 0.2, 8.6, K]), kaca, 0.007)
      lembar(jauh, s, antara(tepiJ[0]![0], tepiJ[tepiJ.length - 1]![1], sela(0, 1, 8), [KB, 6, KA]), kaca, 0.006)
      for (const x of m.sumbu) rodaJauh(jauh, x, s * (denah(x) * w - 0.012), m.roda, s as 1 | -1)
    }
    D.trapesium(jauh, za + 0.05, za + 0.18, 0.42, 0.4, hitam, 0.004, 2); E.trapesium(jauh, za + 0.03, za + 0.15, 0.4, 0.43, hitam, 0.004, 2)
  }

  // ================================================================ the full shape: skin with real openings
  const ts = st(2), kis = [0, 0.4, 0.75, 1.1, 1.5, 1.95, 2.4, 2.85, 3.25, 3.52, 3.6, 3.68, 3.95, 4.3, 4.65, 4.9, KB]
  kolongnya(j, ts, 14); D.tutup(j, [0, 1, 2.4, 3.7, 4.6, 5, 6, 7, 8, 9, 10], [1, 0.94, 0.82, 0.6, 0.3, 0.02]); E.tutup(j, [0, 1, 2.4, 3.7, 4.6, 5, 6, 7, 8, 9, 10], [1, 0.94, 0.82, 0.6, 0.3, 0.02])
  const pecahan = (T: number) => { const a = ts.filter((t) => t < T - 0.05).map((t) => t / T); a.push(1); return a }
  const kPita = [KB, 5.5, 6, 6.5, KA], kAtas = [KW, 7.7, 7.95, 8.15, 8.4, 8.9, 9.45, K], ekor = (t0: (k: number) => number) => (ks: ReadonlyArray<number>) => { const dasar = t0(ks[0]!), f = ts.filter((t) => t > dasar + 0.06).map((t) => (t - dasar) / (n - dasar)); return antara(t0, () => n, [0, ...f], ks) }
  for (const s of [-1, 1]) {
    lembar(j, s, kotakTK(ts, kis), catMobil); lembar(j, s, kotakTK(ts, [KA, 7.1, 7.28, KW]), catMobil)
    lembar(j, s, antara(() => 0, tepiJ[0]![0], pecahan(tepiJ[0]![0](KB)), kPita), catMobil); lembar(j, s, ekor(tepiJ[tepiJ.length - 1]![1])(kPita), catMobil)
    tepiJ.forEach(([a, b], i) => {
      const lanjut = tepiJ[i + 1]
      if (lanjut) { lembar(j, s, antara(b, lanjut[0], [0, 0.5, 1], kPita), bingkai); lembar(j, s, antara(b, lanjut[0], [0, 1], kPita), lapisan, -0.03, true) }
      lembar(kc, s, antara(a, b, sela(0, 1, 5), kPita), kacaFilm, -0.004)
      // rubber round every pane
      const kel = [...kPita.map((k): P2 => [a(k), k]), ...sela(0.2, 1, 4).map((f): P2 => [lerp(a(KA), b(KA), f), KA]), ...[...kPita].reverse().slice(1).map((k): P2 => [b(k), k]), ...sela(0.8, 0, 4).map((f): P2 => [lerp(a(KB), b(KB), f), KB])]
      garis(j, s, kel, 0.026, bingkai, 0.002)
    })
    lembar(j, s, antara(() => 0, depan0, pecahan(depan0(KW)), kAtas), catMobil); lembar(j, s, antara(depan1, belakang0, sela(0, 1, 16), kAtas), catMobil); lembar(j, s, ekor(belakang1)(kAtas), catMobil)
    lembar(kc, s, antara(depan0, depan1, sela(0, 1, 7), kAtas), kacaDepan, -0.003); lembar(kc, s, antara(belakang0, belakang1, sela(0, 1, 4), kAtas), kacaFilm, -0.003)
    // the dark ceramic band round the windscreen and the rear glass
    for (const [a, b] of [[depan0, depan1], [belakang0, belakang1]] as const) { garis(j, s, [...[...kAtas].reverse().map((k): P2 => [a(k), k]), ...sela(0, 1, 6).map((f): P2 => [lerp(a(KW), b(KW), f), KW]), ...kAtas.map((k): P2 => [b(k), k])], 0.05, bingkai, 0.0015) }
    // inside: door panels, the lining of the roof
    lembar(j, s, kotakTK(sela(tx(d0 - 0.05), belakang1(KW), 10), [0.8, 2.6, 4.2, KB]), lapisan, -0.05, true); lembar(j, s, antara(depan1, belakang0, sela(0, 1, 6), [KA, KW, 8.4, K]), plafon, -0.03, true)
    lembar(j, s, antara((k) => tx(d0 - 0.1 * tengah(Math.max(k, KW)) ** 2 - 0.02), (k) => tepiJ[0]![0](Math.min(k, KA)), [0, 1], [KA, KW]), lapisan, -0.03, true)
  }

  // ---------------------------------------------------------------- the cabin
  {
    const zb = sabuk(0.4), xd = d0 - 0.3, wi = denah(0.3) * w - 0.07, lantai = za + 0.1, jokZ = za + 0.42 + (m.roda - 0.3) * 0.6
    const papan: ReadonlyArray<P2> = [[d0 + 0.12, sabuk(d0) + 0.0], [xd + 0.02, zb + 0.035], [xd - 0.14, zb + 0.015], [xd - 0.18, zb - 0.1], [xd - 0.08, zb - 0.34], [xd - 0.02, lantai]]
    for (let i = 0; i + 1 < papan.length; i++) { const [a, b] = [papan[i]!, papan[i + 1]!]; hadap(j, [[a[0], wi, a[1]], [b[0], wi, b[1]], [b[0], -wi, b[1]], [a[0], -wi, a[1]]], [-1, 0, 0.6], dasbor) }
    hadap(j, [[x1 + 0.25, wi, lantai], [xd, wi, lantai], [xd, -wi, lantai], [x1 + 0.25, -wi, lantai]], [0, 0, 1], lapisan)
    const setir = 0.37, g0: V3 = [xd - 0.26, -setir, zb + 0.02]; j.pipa(Array.from({ length: 15 }, (_, i): V3 => { const g = (i / 14) * TAU, u = Math.cos(g) * 0.18, v = Math.sin(g) * 0.18; return [g0[0] - v * 0.42 + 0.0, g0[1] + u, g0[2] + v * 0.9] }), 0.014, 5, hitam, false); hadap(j, [[g0[0] + 0.03, g0[1] - 0.17, g0[2] - 0.03], [g0[0] + 0.03, g0[1] + 0.17, g0[2] - 0.03], [g0[0] + 0.02, g0[1] + 0.05, g0[2] - 0.12], [g0[0] + 0.02, g0[1] - 0.05, g0[2] - 0.12]], [-1, 0, 0.4], hitam)
    const jok = (x: number, y: number, l: number, kepala: ReadonlyArray<number>) => {
      batang(j, [[x - 0.26, jokZ - 0.14], [x + 0.24, jokZ - 0.12], [x + 0.27, jokZ - 0.02], [x + 0.2, jokZ + 0.03], [x - 0.24, jokZ - 0.02]], y - l, y + l, kain)
      batang(j, [[x - 0.32, jokZ - 0.1], [x - 0.2, jokZ - 0.06], [x - 0.3, jokZ + 0.34], [x - 0.375, jokZ + 0.56], [x - 0.43, jokZ + 0.55], [x - 0.42, jokZ + 0.3]], y - l * 0.96, y + l * 0.96, kain)
      for (const e of kepala) batang(j, [[x - 0.45, jokZ + 0.61], [x - 0.375, jokZ + 0.6], [x - 0.385, jokZ + 0.76], [x - 0.44, jokZ + 0.78]], y + e - 0.13, y + e + 0.13, kain)
    }
    const xj = xd - 0.62; for (const e of [-1, 1]) jok(xj, e * 0.37, 0.245, [0])
    const jarak = 0.86, baris = m.baris ?? 2; for (let i = 1; i < baris; i++) jok(xj - jarak * i, 0, wi - 0.1, [-0.36, 0.36])
    // the mirror behind the windscreen, a parcel shelf behind the last seats
    const tc = tx(d1 + 0.13), pc = angkat(tc, K, 1, -0.05); j.kotak(pc[0] - 0.02, -0.12, pc[2] - 0.055, pc[0], 0.12, pc[2] + 0.005, hitam, "")
    const xr = xj - jarak * (baris - 1) - 0.45; if (xr > x1 + 0.45) j.kotak(x1 + 0.35, -wi + 0.03, zb - 0.02, xr, wi - 0.03, zb, lapisan, "")
  }

  // ---------------------------------------------------------------- the face: lamps, grille, bumper
  const alis = rupa === 1 ? 0.25 : 0
  const lb: ReadonlyArray<P2> = [[0.92, 8.15], [0.98, 7.1], [1.3, 5.9], [2.3, 4.45], [3.35 + alis, 4.4]], la: ReadonlyArray<P2> = [[1.95, 7.95], [2.1, 7.25], [2.5, 6.6], [3.15, 6.0], [3.95 + alis, 5.2]]
  const kotakM = m.kotak ?? false
  const lbK: ReadonlyArray<P2> = [[0.35, 7.6], [0.4, 6.4], [0.5, 5.2], [0.8, 4.5]], laK: ReadonlyArray<P2> = [[1.55, 7.5], [1.6, 6.6], [1.68, 5.7], [1.8, 5.0]], bawah = kotakM ? lbK : lb, atas = kotakM ? laK : la
  for (const s of [-1, 1]) {
    tampal(jauh, s, bawah, atas, 4, 2, lampuJauh, 0.006)
    tampal(j, s, bawah, atas, 12, 4, ruangLampu, 0.003); tampal(j, s, bawah, atas, 12, 1, krom, 0.007, 0.02, 0.86, 0.9, 0.99); tampal(j, s, bawah, atas, 12, 1, siangHari, 0.007, 0.03, 0.8, 0.07, 0.2)
    const pusat = (u: number, v: number): P2 => { const a = lengkung(bawah)(u), b = lengkung(atas)(u); return [lerp(a[0], b[0], v), lerp(a[1], b[1], v)] }
    for (const [u, r] of kotakM ? [[0.36, 0.062]] as const : [[0.2, 0.046], [0.43, 0.043]] as const) { const [t, k] = pusat(u, 0.54); bundar(j, t, k, s, r, krom, 0.008, 0.9); bundar(j, t, k, s, r * 0.84, cekung, 0.0115, 0.9); bundar(j, t, k, s, r * 0.66, lensa, 0.015, 0.9) }
    tampal(j, s, bawah, atas, 3, 2, sein, 0.008, kotakM ? 0.72 : 0.7, kotakM ? 0.95 : 0.88, 0.26, 0.72); tampal(kc, s, bawah, atas, 12, 4, mika, 0.021)
    // fog lamps in their dark pockets, the seam between wing and bumper
if (!kotakM) {
      const y0 = denah(x0) * w, kabut = (r: number, cat: Cat, d: number) => { const y = s * (y0 - 0.105), z = za + 0.135, x = D.X(y, z) + d; hadap(j, Array.from({ length: 14 }, (_, i): V3 => [x, y + Math.cos((i / 14) * TAU) * r, z + Math.sin((i / 14) * TAU) * r]), [1, 0, 0], cat) }
      D.petak(j, [0, 0.5, 1].map((v) => [0, 0.5, 1].map((u): P2 => [s * lerp(y0 - lerp(0.2, 0.15, v), y0 - 0.02, u), za + lerp(0.07, 0.21, v)])), hitam, 0.003); kabut(0.042, krom, 0.006); kabut(0.034, lensa, 0.009)
    }
    garis(j, s, kotakM ? [[0.3, 2.9], [0.5, 3], [1.2, 3], [1.7, 2.9]] : [[tx(r0 + Ra * 1.3), 4.25], [tx(r0 + Ra * 1.17), 3.1], [tx(r0 + Ra * 1.06), 1.9], [tx(r0 + Ra * 0.985), 0.8]], 0.006, celah)
  }
  const gt = kotakM ? [0.42, 1.5] as const : [0.5, 1.75] as const
  for (const s of [-1, 1]) {
    const g = (t0: number, t1: number, k: number, cat: Cat, d: number, ke = j, nt = 4) => lembar(ke, s, kotakTK(sela(t0, t1, nt), sela(k, K, 5)), cat, d)
    g(gt[0], gt[1], 8.25, hitam, 0.003); g(gt[0], gt[1], 8.25, hitam, 0.004, jauh, 1)
    const L = rupa === 0 ? 4 : rupa === 1 ? 6 : 3; for (let i = 0; i < L; i++) { const t = lerp(gt[0] + 0.12, gt[1] - 0.1, i / (L - 1)); g(t - 0.035, t + 0.035, 8.32, rupa === 0 ? krom : hitamKilap, 0.011, j, 1) }
    if (rupa !== 2) garis(j, s, [...sela(K, 8.25, 5).map((k): P2 => [gt[1], k]), [lerp(gt[0], gt[1], 0.5), 8.18], ...sela(8.25, K, 5).map((k): P2 => [gt[0], k])], 0.016, krom, 0.009)
  }
  { // the badge
    const p = angkat(0.95, K, 1, 0.017); for (const [r, c, d] of [[0.052, krom, 0], [0.04, hitamKilap, 0.002]] as const) hadap(j, Array.from({ length: 16 }, (_, i): V3 => [p[0] + d + Math.sin((i / 16) * TAU) * r * -0.12, Math.cos((i / 16) * TAU) * r, p[2] + Math.sin((i / 16) * TAU) * r * 0.78]), [1, 0, 0.1], c)
  }
  const zp = m.plat[0]
  D.trapesium(j, za + 0.045, Math.min(zp - 0.0, za + 0.24), 0.43, 0.38, hitam, 0.003); for (let i = 0; i < 4; i++) { const z = za + 0.075 + i * 0.038; D.trapesium(j, z, z + 0.012, 0.41 - i * 0.011, 0.407 - i * 0.011, hitamKilap, 0.012) }
  D.trapesium(j, za + 0.004, za + 0.032, 0.47, 0.47, m.lis ? velg : hitam, 0.008); D.trapesium(j, zp - 0.078, zp + 0.078, 0.23, 0.23, hitam, 0.006, 4)
  if (m.lis) for (const s of [-1, 1]) lembar(j, s, kotakTK([0, 0.5, 1, 1.5, 2, tx(r0 + Ra + 0.01)], [0, 0.5, 1.05]), hitam, 0.005)

  // ---------------------------------------------------------------- the back: lamps, tailgate, bumper
  for (const s of [-1, 1]) {
    const T = (z: number, k: number): P2 => [tzBelakang(z), k]
    const [bb, ba]: readonly [ReadonlyArray<P2>, ReadonlyArray<P2>] = m.tegak
      ? [[T(b1 - 0.2, 7.55), T(b1 - 0.2, 6.6), T(b1 - 0.17, 5.4), [tzBelakang(b1 - 0.12) - 0.35, 4.75]], [T(b0 - 0.2, 7.3), T(b0 - 0.19, 7.0), T(b0 - 0.17, 6.6), [tzBelakang(b0 - 0.15) - 0.3, 6.1]]]
      : [[T(b1 - 0.24, 8.2), T(b1 - 0.23, 6.8), T(b1 - 0.19, 5.2), [tzBelakang(b1 - 0.12) - 0.75, 4.55]], [T(b1 - 0.05, 8.3), T(b1 - 0.04, 7.2), T(b1 - 0.02, 6.1), [tzBelakang(b1 - 0.02) - 0.55, 5.05]]]
    tampal(jauh, s, bb, ba, 3, 2, mikaMerah, 0.006); tampal(j, s, bb, ba, 8, 6, merahTua, 0.003)
    tampal(j, s, bb, ba, 6, 2, mikaMerah, 0.008, 0.1, 0.9, 0.52, 0.92); tampal(j, s, bb, ba, 6, 1, putihLampu, 0.0085, 0.14, 0.7, 0.3, 0.42); tampal(j, s, bb, ba, 6, 1, seinRedup, 0.0085, 0.14, 0.7, 0.12, 0.26); tampal(kc, s, bb, ba, 8, 6, mikaLampu, 0.019)
    // reflectors low in the bumper, the shut line of the tailgate, the fuel flap
    E.petak(j, [0, 1].map((v) => sela(0.36, 0.5, 2).map((y): P2 => [s * y, za + 0.2 + v * 0.035])), mikaMerah, 0.006)
    garis(j, s, [...sela(tzBelakang(b0 + 0.03), tzBelakang(b1 - 0.02), 4).map((t): P2 => [t, 7.36]), ...sela(tzBelakang(b1 - 0.06), n - 0.5, 4).map((t): P2 => [t, m.tegak ? 7.6 : 8.25])], 0.007, celah)
    garis(j, s, [[n - 0.36, 3], [n - 0.36, 4.5], [n - 0.36, 6], [n - 0.36, 8], [n - 0.36, K]], 0.008, celah, 0.004)
  }
  { const r = 0.075, p = tx(r1 - Ra - 0.02), N = 14, pt = (i: number): P2 => { const g = (i / N) * TAU; return [tx(xt(p) + 0.02 - Math.cos(g) * r + (m.tegak ? 0.0 : 0.1)), 4.1 + Math.sin(g) * 0.75] }; garis(j, 1, Array.from({ length: N + 1 }, (_, i) => pt(i)), 0.005, celah) }
  E.trapesium(j, za + 0.02, za + 0.15, 0.42, 0.45, hitam, 0.004); if (m.lis) E.trapesium(j, za + 0.03, za + 0.075, 0.26, 0.26, velg, 0.012)
  j.pipa([[x1 + 0.2, -0.46, za + 0.06], [x1 - 0.035, -0.46, za + 0.045]], 0.026, 10, velg, false); hadap(j, Array.from({ length: 10 }, (_, i): V3 => [x1 - 0.02, -0.46 + Math.cos((i / 10) * TAU) * 0.025, za + 0.046 + Math.sin((i / 10) * TAU) * 0.025]), [-1, 0, 0], kolong)
  const zq = m.plat[1], tq = tzBelakang(zq), pq = kulit(tq, K, 1), ekorX = Math.min(pq[0], kulit(tzBelakang(zq - 0.07), K, 1)[0]) - 0.012
  j.kotak(ekorX - 0.002, -0.27, zq - 0.095, ekorX + 0.05, 0.27, zq + 0.1, hitam, "t"); j.kotak(ekorX - 0.02, -0.3, zq + 0.1, ekorX + 0.05, 0.3, zq + 0.135, rupa === 2 ? catMobil : krom, "t")
  for (const s of [-1, 1]) j.kotak(ekorX - 0.004, s * 0.13 - 0.03, zq + 0.088, ekorX, s * 0.13 + 0.03, zq + 0.1, lensa, "t")
  { const tl = tzBelakang(Math.min(b1 - 0.03, zq + 0.21)), pl = angkat(tl, K, 1, 0.01); if (zq + 0.2 < b1) hadap(j, Array.from({ length: 14 }, (_, i): V3 => [pl[0] - 0.004, Math.cos((i / 14) * TAU) * 0.05, pl[2] + Math.sin((i / 14) * TAU) * 0.036]), [-1, 0, 0], krom) }
  if (m.sayap ?? !kotakM) {
    // a lip that carries the roof out over the rear glass, with the high brake light under it
    const y = [-0.92, -0.6, -0.3, 0, 0.3, 0.6, 0.92], ta = tzBelakang(b0 + 0.035), g = (dx: number, dz: number, tarikan: number): Array<V3> => y.map((e): V3 => { const p = kulit(ta, K - Math.abs(e) * 2.6, e < 0 ? -1 : 1); return [p[0] + dx * (1 - tarikan * e * e), p[1], p[2] + dz] })
    const [A, C, F, G] = [g(0.13, 0.034, 0), g(-0.13, 0.012, 0.35), g(-0.13, -0.014, 0.35), g(0.02, -0.012, 0)]
    for (let i = 0; i + 1 < y.length; i++) { hadap(j, [A[i]!, A[i + 1]!, C[i + 1]!, C[i]!], [0, 0, 1], catMobil); hadap(j, [C[i]!, C[i + 1]!, F[i + 1]!, F[i]!], [-1, 0, 0], catMobil); hadap(j, [F[i]!, F[i + 1]!, G[i + 1]!, G[i]!], [0, 0, -1], bingkai) }
    for (const i of [0, y.length - 1]) hadap(j, [A[i]!, C[i]!, F[i]!, G[i]!], [0, i ? 1 : -1, 0], catMobil)
    j.kotak(C[3]![0] - 0.003, -0.13, C[3]![2] - 0.02, C[3]![0] + 0.01, 0.13, C[3]![2] - 0.006, mikaMerah, "t")
  }

  // ---------------------------------------------------------------- wheels
  for (const s of [-1, 1] as const) for (const x of m.sumbu) {
    roda(j, x, s * (denah(x) * w - 0.012), m.roda, s, m.velg ?? rupa, m.baja)
    if (m.lis) { const t = sela(-1.0, 1.0, 14).map((f): readonly [V3, V3] => { const [p] = titik(tx(x + f * Ra), 0, s), a = f * 1.4, l = Math.hypot(p[0] - x, p[2] - m.roda) || 1; void a; const nx = (p[0] - x) / l, nz = (p[2] - m.roda) / l; return [[p[0], p[1] + s * 0.007, p[2]], [p[0] + nx * 0.055, p[1] + s * 0.004, p[2] + nz * 0.055]] }); for (let i = 0; i + 1 < t.length; i++) hadap(j, [t[i]![0], t[i + 1]![0], t[i + 1]![1], t[i]![1]], [0, s, 0], hitam) }
    // the turned-in edge of the arch
    const b = sela(-1, 1, 14).map((f) => kulit(tx(x + f * Ra), 0, s)); for (let i = 0; i + 1 < b.length; i++) { const f = -1 + (i + 0.5) / 7; hadap(j, [b[i]!, b[i + 1]!, [b[i + 1]![0], b[i + 1]![1] - s * 0.022, b[i + 1]![2]], [b[i]![0], b[i]![1] - s * 0.022, b[i]![2]]], [-f, 0, -Math.sqrt(1 - f * f) - 0.05], m.lis ? hitam : catMobil) }
    if (x < 0 && !kotakM && !m.lis) continue
    const xl = x - Ra - 0.015; j.kotak(xl - 0.004, s > 0 ? w * 0.72 : -w * 0.97, za - 0.07, xl, s > 0 ? w * 0.97 : -w * 0.72, za + 0.12, karet, "")
  }
  for (const s of [-1, 1]) { const a = tx(r0 - Ra - 0.01), b = tx(r1 + Ra + 0.01); lembar(j, s, kotakTK(sela(a, b, 10), m.lis ? [0, 0.6, 1.15] : [0, 0.45]), hitam, 0.005) }

  // ---------------------------------------------------------------- seams, handles, mirrors, wipers, rails
  for (const s of [-1, 1]) {
    for (const [i, [a, b]] of m.pintu.entries()) {
      const ks = [0.55, 1.1, 1.75, 2.4, 3.05, 3.6, 4.2, KB]
      garis(j, s, ks.map((k): P2 => [tx(lerp(b, a, Math.pow((k - 0.55) / 4.57, i === 2 ? 0.6 : 1))), k]), 0.0065, celah)
      if (i > 0) {
        // a grip that stands off the door over a shallow cup
        const x = a + 0.13, kh = 3.42, [p, q] = titik(tx(x), kh, s), y = p[1] + s * 0.024
        hadap(j, Array.from({ length: 12 }, (_, e): V3 => { const g = (e / 12) * TAU, u = Math.cos(g) * 0.052, v = Math.sin(g) * 0.026, f = titik(tx(x + u), kh, s)[0]; return [f[0], f[1] + s * 0.002 + q[1] * 0, f[2] + v] }), [0, s, 0], cekungBadan)
        j.pipa([[x + 0.1, p[1], p[2]], [x + 0.085, y, p[2] + 0.002], [x, y + s * 0.003, p[2] + 0.003], [x - 0.085, y, p[2] + 0.002], [x - 0.1, p[1], p[2]]], 0.0115, 6, rupa === 0 ? krom : { ...catMobil, r: 0.3 }, true)
      }
    }
    const [pa] = m.pintu, pz = m.pintu[m.pintu.length - 1]!
    garis(j, s, sela(pa![1], pz[1], 10).map((x): P2 => [tx(x), 0.55]), 0.0065, celah)
    garis(j, s, [...sela(kotakM ? 1.9 : 2.2, tx(d0 - 0.02), 9).map((t): P2 => [t, kotakM ? 6.9 : lerp(6.4, 6.05, halus(2, 5, t))])], 0.0065, celah)
    if (!kotakM) garis(j, s, sela(6.45, K, 6).map((k): P2 => [lerp(2.2, 1.95, halus(6.4, 8.4, k)), k]), 0.0065, celah)
    if (rupa === 0) garis(j, s, sela(0, 1, 12).map((f): P2 => [lerp(tepiJ[0]![0](KB), tepiJ[tepiJ.length - 1]![1](KB), f), KB - 0.14]), 0.012, krom, 0.004)
    // the wing mirror: a rounded shell on a short arm, with its glass and a side lamp
    const xm = J0[0] + 0.03, pm = kulit(tx(xm), 5.1, s), my = pm[1] + s * 0.125, mz = pm[2] + 0.078
    const oval = (d: number, f: number): Array<V3> => Array.from({ length: 17 }, (_, i): V3 => { const g = (i / 16) * TAU, u = Math.cos(g), v = Math.sin(g), e = Math.pow(Math.abs(u) ** 3 + Math.abs(v) ** 3, -1 / 3); return [xm + d - u * s * 0.02, my + u * e * 0.112 * f, mz + v * e * 0.072 * f] })
    j.kisi([oval(0.085, 0.02), oval(0.08, 0.45), oval(0.06, 0.78), oval(0.02, 0.96), oval(-0.04, 1)], catMobil, true); j.kisi([oval(-0.04, 1), oval(-0.041, 0.9)], bingkai, true); j.kisi([oval(-0.036, 0.9), oval(-0.036, 0.02)], cerminnya, true)
    j.balok([xm + 0.01, pm[1] - s * 0.012, pm[2] - 0.005], [xm + 0.01, my - s * 0.03, mz - 0.05], 0.06, 0.03, hitam, true); j.kotak(xm + 0.055, my + s * 0.03 - 0.035, mz - 0.012, xm + 0.072, my + s * 0.03 + 0.035, mz + 0.002, sein, "")
    lembar(jauh, s, [[[tx(xm), 5.1], [tx(xm), 5.3]], [[tx(xm - 0.05), 5.1], [tx(xm - 0.05), 5.3]]], hitam, 0.12)
    if (m.relAtap) { const a = tx(d1 - 0.25), b = tx(JN[3] + 0.05), p = Array.from({ length: 9 }, (_, i): V3 => angkat(lerp(a, b, i / 8), 7.62, s, i === 0 || i === 8 ? 0.004 : 0.042)); j.pipa(p, 0.013, 6, m.lis ? hitam : velg, true); for (const i of [0.5, 4, 7.5]) { const q = angkat(lerp(a, b, i / 8), 7.62, s, 0), r = angkat(lerp(a, b, i / 8), 7.62, s, 0.04); j.balok(q, r, 0.06, 0.018, hitam, false) } }
  }
  const usap = (t0: number, k0: number, s0: number, t1: number, k1: number, s1: number) => { const a = angkat(t0, k0, s0, 0.012), b = angkat(t1, k1, s1, 0.014), c: V3 = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2 + 0.012]; j.balok(a, c, 0.018, 0.012, hitam, true); j.balok(c, b, 0.012, 0.012, hitam, true) }
  const td = tx(d0 - 0.03); usap(td, 9.75, 1, td + 0.16, 7.9, 1); usap(td, 8.6, -1, td + 0.16, 9.7, 1); if (!kotakM || m.tegak) usap(belakang1(K) - 0.02, 9.95, 1, lerp(belakang0(K), belakang1(K), 0.62), 8.9, 1)
  // the shark's fin on the roof
  const ta = tx(Math.max(JN[3] + 0.28, b0 > 0 ? x1 + 0.9 : 0)), pa = kulit(ta, K, 1); for (const s of [-1, 1]) hadap(j, [[pa[0] + 0.09, 0, pa[2]], [pa[0] - 0.08, s * 0.022, pa[2] - 0.004], [pa[0] - 0.08, 0, pa[2] + 0.055]], [0.1, s, 0.3], hitamKilap)

  for (const [z0, z1, c] of m.pita ?? []) for (const s of [-1, 1]) for (const ke of [jauh, j]) {
    const pada = (t: number, z: number) => { let lo = 0, hi = 5; for (let i = 0; i < 18; i++) { const e = (lo + hi) / 2; if (kulit(t, e, s)[2] < z) lo = e; else hi = e } return (lo + hi) / 2 }
    lembar(ke, s, [0, 0.5, 1].map((f) => sela(1.6, n - 1.2, ke === j ? 40 : 16).map((t): P2 => [t, pada(t, lerp(z0, z1, f))])), { ...catMobil, w: c }, 0.0035)
  }
  return { jauh, dekat: j, kaca: kc, plat: [D.X(0, zp) + 0.012, zp, ekorX - 0.01, zq] }
}

const van = BENTUK[BENTUK.length - 1]!
/** Angkot Bandung: mobil van yang sama, hijau berpita jingga (jurusan Dago), berpita hitam (Ledeng), atau biru (Caringin). */
export const ANGKOT: ReadonlyArray<{ readonly bentuk: Bentuk; readonly w: number; readonly trayek: ReadonlyArray<string> }> = [
  { bentuk: { ...van, pita: [[0.66, 0.86, 0xd9701c]] }, w: 0x2c7a48, trayek: ["KALAPA - DAGO", "ST. HALL - DAGO"] },
  { bentuk: { ...van, pita: [[0.66, 0.86, 0x17181a]] }, w: 0x2c7a48, trayek: ["CICAHEUM - LEDENG"] },
  { bentuk: { ...van, pita: [[0.66, 0.86, 0xd8dadb]] }, w: 0x2a5ca8, trayek: ["SD. SERANG - CARINGIN"] }
]
