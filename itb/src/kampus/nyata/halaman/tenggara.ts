/**
 * Halaman tenggara: jalan masuk di bawah jembatan SAPPK dan pelatarannya, undakan lebar ke pelataran bawah Labtek IX, jalan di
 * timurnya dengan petak parkir, persimpangan di muka GKU Timur, Jalan VI, padang rumput selatan, dan parkir Seni Rupa.
 *
 * Letaknya dari ortofoto 2016/17 dan foto drone peta resmi (kameranya dipecahkan); bedeng, hidran, rambu, dan papan di muka SAPPK
 * dari foto A2613-ITB-Labtek_IXA; halaman parkir tetangga di timur dari citra 2024. Tinggi pergola dan kanopi undakan perkiraan.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, type Cat, type Tukang, type V3 } from "../gedung/tukang.ts"
import { tulis } from "../huruf.ts"
import { daunGugur } from "./boulevard.ts"
import { sepanjang } from "./garis.ts"
import { bola } from "./jalan.ts"
import { HIJAU } from "../lapis.ts"
import type { Lahan } from "./lahan.ts"
import { hidran, lampuJalan, tongSampah } from "./pernik.ts"
import { pagarHidup, rambu } from "./poros.ts"
import { bangku, lampuBola } from "./taman.ts"

/** Undakan antara kedua pelataran: tinggi atas dan bawah, tepi anak tangga pertama, jumlah, lebar injakan, batasnya di selatan dan utara. */
const UNDAK = { atas: 3.65, bawah: 0.42, x: 135.7, n: 20, injak: 0.28, y0: -63.3, y1: -52.1 } as const

export function lantaiTenggara(x: number, y: number): number | null {
  const u = UNDAK
  if (x < 135.4 || x > 141.3 || y < u.y0 || y > u.y1) return null
  return u.atas - (Math.max(0, Math.min(u.n, Math.floor((x - u.x) / u.injak) + 1)) * (u.atas - u.bawah)) / u.n
}

/** Kotak-kotak tempat pohon dari citra diganti dengan yang di bawah ini. */
export const TATA_ULANG_TENGGARA: ReadonlyArray<readonly [number, number, number, number]> = [[77.6, -88.6, 214, 18.4], [89, -156.5, 146, -88.6], [168, -140, 182, -108]]
export const POHON_TENGGARA: ReadonlyArray<readonly [number, number, number, number, string, number?]> = [
  // between Jalan III and Teknik Lingkungan
  [94.5, 12.9, 5.2, 17, "rindang", 0], [103.4, 12.5, 5, 16, "rindang", 2], [112, 13.1, 5.4, 17, "rindang", 1], [121, 13, 4.6, 15, "rindang", 4], [129.5, 13.2, 3.8, 12, "kecil"], [139, 13, 4.6, 14, "rindang", 0], [149.5, 13.4, 6.6, 17, "rindang", 3], [160, 13.2, 4.6, 14, "rindang", 2], [169, 13.4, 6.8, 18, "rindang", 1], [179.5, 12.8, 5, 14, "rindang", 5], [186.6, 12.7, 3.4, 11, "kecil"],
  // the grove between Teknik Lingkungan and Jalan VI
  [96.8, -17.6, 5, 14, "rindang", 0], [104.5, -14.2, 6.4, 16, "rindang", 1], [113.5, -14, 6.6, 17, "rindang", 5], [122.5, -13.8, 7.4, 18, "rindang", 2], [131.5, -14.8, 7.4, 18, "rindang", 0], [140.4, -13.6, 6.2, 16, "rindang", 2], [147.4, -14.6, 4.4, 13, "rindang", 4],
  // the court east of the SAPPK bridge
  [100.6, -57.5, 1.9, 4.4, "kecil"], [104.6, -58.6, 5.2, 12, "rindang", 3], [111.6, -60.4, 4.6, 10.5, "rindang", 1], [103, -64.4, 4.6, 12, "rindang", 0], [118.4, -62.4, 5.6, 8.6, "flamboyan"], [126.4, -62.2, 2.6, 6, "kecil"],
  // the lower court
  [151.6, -55.4, 2, 5, "kecil"], [152.2, -60, 1.8, 4.4, "kamboja"], [172.6, -54.6, 1.7, 4.2, "kecil"],
  // along the eastern road
  [207.9, -35.6, 6.2, 15, "rindang", 1], [208.6, -45.2, 6.2, 15, "rindang", 5], [208.8, -54.6, 6.6, 16, "rindang", 2], [208.4, -63.6, 5.6, 14, "rindang", 5], [205.4, -78, 6.5, 14, "rindang", 3], [208.4, -87.4, 4.8, 13, "rindang", 0],
  [204.4, -24.4, 5.8, 15, "rindang", 3], [190.6, -10.6, 4.2, 12, "rindang", 0], [203.9, 6.6, 2, 8.6, "cemara"], [203.7, 1.8, 1.9, 8, "cemara"], [203.8, -3.2, 2.1, 9, "cemara"], [203.7, -9, 1.9, 8.2, "cemara"], [204, -14.6, 2, 8.8, "cemara"],
  // round the art faculty, the two feathery olive ones by the eastern road
  [174.8, -110.6, 6.4, 15.5, "cemaratua"], [179.8, -135.2, 4.4, 11.5, "cemaratua", 1],
  [119.6, -149.4, 6.1, 12, "rindang", 3], [92.4, -112.6, 2.4, 6, "kecil"], [147.6, -93.4, 2.6, 7, "kecil"], [88.4, -106.6, 6.4, 15, "rindang", 0], [86.8, -118.2, 3, 8, "kecil"],
  // beside the car park of Seni Rupa and on the southern lawn's edge
  [149.8, -190, 5.6, 13, "rindang", 5], [151.6, -149.4, 4, 9, "udang"]
]

const cat = (w: number, k = 0.3, b: number = B.polos, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const putih = cat(0xe6e4dc, 0.4, B.plester), krem = cat(0xddd3b0, 0.42, B.plester), beton = cat(0xa9a294, 0.55, B.beton), batu = cat(0x7a746a, 0.5, B.batukali), bajaPutih = cat(0xe4e2dc, 0.25, B.polos, 0.6), hitam = cat(0x202123, 0.3, B.polos, 0.8), kayu = cat(0x8a5a3c, 0.25, B.kayu)
const garisPutih: Cat = { b: B.polos, w: 0xdad8d0, k: 0.6, r: 0.95 }
const HIJAU_TUA = [0x2f4a22, 0x3a5729, 0x446330], HIJAU_MUDA = [0x5d8a34, 0x6f9c3e, 0x4f7a2e]

/** Kerb bercat selang-seling sepanjang garis. */
function kanstin(l: Lahan, p: ReadonlyArray<Xy>, w: readonly [number, number] = [0xd6d1c3, 0x4a4642], tinggi = 0.17) {
  let k = 0
  sepanjang(p, 0.62, (x, y, g) => { const dx = Math.cos(g) * 0.3, dy = Math.sin(g) * 0.3, z = l.tanah.medan.tinggi(x, y); l.t.di(0, 0, 0, 0).kulit.balok([x - dx, y - dy, z + tinggi / 2], [x + dx, y + dy, z + tinggi / 2], 0.15, tinggi, cat(w[k++ % 2]!, 0.55, B.beton), true) }, 0.31)
}
/** Semak berdaun lebat di atas tanah. */
const semak = (l: Lahan, a: () => number, x: number, y: number, r: number, h: number, w: ReadonlyArray<number>, o: Parameters<Tukang["perdu"]>[7] = {}) => l.t.di(0, 0, 0, 0).perdu(a, x, y, l.z(x, y) - 0.05, r, h, w, o)

// ---------------------------------------------------------------- before and below the SAPPK bridge
function mukaSappk(l: Lahan) {
  const a = seeded(911), tua: ReadonlyArray<number> = [0x3f6a2a, 0x4c7a32, 0x57873a]
  // the kerbed bed with its young tree, hydrant and hose box
  kanstin(l, [[77.3, -48.95], [73.15, -48.9], [72.75, -53.05], [76.6, -52.95], [80.3, -52.75]])
  for (let i = 0; i < 64; i++) { const x = 73.4 + a() * 5.4, y = -49.2 - a() * 3.4; if (Math.hypot(x - 76.6, y + 50.9) < 0.3 || Math.hypot(x - 78.2, y + 50.9) < 0.55) continue; semak(l, a, x, y, 0.26 + a() * 0.12, 0.2 + a() * 0.1, tua, { jenis: "lebar", s: 0.085 }) }
  hidran(l, 77.7, -51.5, Math.PI)
  const merah = cat(0xb3262a, 0.25, B.polos, 0.55), t = l.di(78.95, -51.2, -Math.PI / 2 - 0.16)
  t.kulit.kotak(-0.39, -0.14, 0.12, 0.39, 0.14, 1.22, merah, ""); t.kulit.kotak(-0.42, -0.17, 1.2, 0.42, 0.17, 1.25, merah, ""); for (const x of [-0.34, 0.28]) t.kulit.kotak(x, -0.1, -0.05, x + 0.06, 0.1, 0.12, merah, "a")
  t.rinci.kotak(-0.36, -0.147, 0.2, 0.36, -0.14, 1.14, cat(0xa82226, 0.2, B.polos, 0.5), "n"); tulis(t.rinci, "HYDRANT", 0, 0.78, 0.095, cat(0xe9e6e0, 0.1), { rata: "tengah", tebal: 0.004, y: -0.149 }); t.rinci.kotak(0.27, -0.165, 0.62, 0.31, -0.147, 0.72, hitam, "")
  // shrubs with yellow-orange spikes before the columns, a feathery one at the northern end, a sedge by the entrance
  for (let y = -49.4; y < -28; y += 0.95) { const u = a(); semak(l, a, 78.6 + a() * 0.7, y, 0.62 + a() * 0.2, u < 0.25 ? 1.5 : 1.0 + a() * 0.35, u < 0.25 ? [0x6d8466, 0x7f9575, 0x5c7458] : HIJAU_MUDA, u < 0.25 ? { jenis: "majemuk" } : { jenis: "lonjong", bunga: { lapis: "kongea", w: [0xe2a02c, 0xd97a28], kadar: 0.12 } }) }
  for (const [x, y, n, r] of [[80.7, -52.95, 46, 1.05], [81.2, -52.5, 30, 0.8], [79.6, -52.3, 26, 0.7]] as const) l.t.di(0, 0, 0, 0).roset(a, x, y, l.z(x, y), { n, l: r, lebar: 0.028, tegak: [1.45, 0.7], lengkung: 0.9, w: [0x35502a, 0x426233, 0x2d4524] })
  // small white notice on a post, the pale strip where the asphalt ends
  { const s = l.di(82.0, -52.75, -Math.PI / 2 - 0.2); s.kulit.kotak(-0.025, -0.02, 0, 0.025, 0.02, 1.15, bajaPutih, "k"); s.kulit.kotak(-0.17, -0.035, 1.1, 0.17, -0.015, 1.62, bajaPutih, ""); for (let i = 0; i < 5; i++) s.rinci.kotak(-0.12, -0.037, 1.2 + i * 0.075, 0.12 - (i % 2) * 0.05, -0.035, 1.225 + i * 0.075, cat(0x55606a), "n") }
  l.garis([[80.0, -53.1], [80.05, -60.7]], 0.13, garisPutih, null, { lapis: "aspal" })
  // the blue field for wheelchairs
  const biru: Cat = { b: B.polos, w: 0x4d7f9c, k: 0.55, r: 0.95 }, P = (u: number, v: number): Xy => [75.4 + u * 3.5 + v * 0.5, -57.5 + u * 0.35 - v * 3.3]
  l.hampar([P(0, 1), P(1, 1), P(1, 0), P(0, 0)], biru, { lapis: "aspal", dz: 0.007 })
  { const q = (u: number, v: number): Xy => P(0.5 + u * 0.3, 0.5 - v * 0.32), g = (p: ReadonlyArray<readonly [number, number]>) => l.garis(p.map(([u, v]) => q(u, v)), 0.13, garisPutih, null, { lapis: "aspal", dz: 0.013 }), c = q(-0.1, -0.35); l.busur(c[0], c[1], 0.52, 0.12, garisPutih, 1.9, 6.6, { lapis: "aspal", dz: 0.013 }); g([[-0.15, 0.65], [-0.1, 0.0], [0.45, 0.0], [0.62, -0.7], [0.85, -0.62]]); g([[-0.14, 0.3], [0.32, 0.3]]); const h = q(-0.16, 0.92); l.busur(h[0], h[1], 0.09, 0.18, garisPutih, 0, Math.PI * 2, { lapis: "aspal", dz: 0.013 }) }
  // the bed on the other side under the old tree
  kanstin(l, [[72.6, -61.1], [79, -60.95], [81.3, -62.4]])
  for (let i = 0; i < 90; i++) { const x = 73 + a() * 7.8, y = -61.5 - a() * 4.6; if (Math.hypot(x - 78.3, y + 65.2) < 0.9) continue; semak(l, a, x, y, 0.27 + a() * 0.12, 0.2 + a() * 0.12, a() < 0.3 ? HIJAU_MUDA : tua, { jenis: "lebar", s: 0.085 }) }
  rambu(l, 73.5, -64.2, -Math.PI / 2, "larangparkir")
  // below the bridge: dark display walls, and two glazed notice boards on legs
  const gelap = cat(0x2b2c38, 0.2, B.panel, 0.7), rangka = cat(0x5b4030, 0.25, B.kayu), kertas = [0xd9d5c6, 0xc9b98a, 0xb8c4c0, 0xd8a86a, 0xe4e2d8]
  for (const [x, y, h, L] of [[86.4, -52.0, -0.12, 3.4], [92.2, -52.3, 0.1, 3]] as const) { const q = l.di(x, y, h); q.kulit.kotak(-L / 2, -0.05, 0.08, L / 2, 0.05, 2.15, gelap, ""); for (const u of [-L / 2 + 0.1, L / 2 - 0.16]) q.kulit.kotak(u, -0.25, 0, u + 0.06, 0.25, 0.08, hitam, "k") }
  for (const [x, y, h] of [[92.4, -54.5, -1.4], [92.75, -56.05, -1.4]] as const) { const q = l.di(x, y, h); for (const u of [-0.68, 0.62]) q.kulit.kotak(u, -0.04, 0, u + 0.06, 0.04, 2.25, rangka, "k"); q.kulit.kotak(-0.72, -0.07, 1.02, 0.72, 0.07, 2.25, rangka, ""); q.rinci.kotak(-0.65, -0.075, 1.09, 0.65, -0.069, 2.18, cat(0x4c5b48, 0.2, B.polos, 1), "n"); for (let i = 0; i < 9; i++) { const u = -0.6 + (i % 3) * 0.41 + a() * 0.05, z = 1.14 + Math.floor(i / 3) * 0.345; if (a() < 0.85) q.rinci.kotak(u, -0.079, z, u + 0.24 + a() * 0.1, -0.075, z + 0.27, cat(kertas[Math.floor(a() * 5)]!, 0.15), "n") } }
}

/** Pot bunga besar bersisi kayu dengan bangku papan di muka baratnya, setengah lingkaran di belakang. */
function potBangku(l: Lahan) {
  const a = seeded(912), z = 3.68, t = l.t.di(0, 0, 0, 0), y0 = -59.75, y1 = -55.4, x0 = 97.0, xb = 98.6, r = (y1 - y0) / 2, cy = (y0 + y1) / 2, sisi = cat(0x6b4a34, 0.35, B.kayu), busur: Array<Xy> = Array.from({ length: 13 }, (_, i) => { const g = -Math.PI / 2 + (Math.PI * i) / 12; return [xb + Math.cos(g) * r * 1.22, cy + Math.sin(g) * r] })
  const ring: Array<Xy> = [[x0, y0], ...busur, [x0, y1]]
  t.tembok(ring, z - 0.1, 4.58, sisi); t.kulit.poligon(ring, 4.46, cat(0x43382c, 0.4, B.tanah)); for (let i = 0; i < ring.length; i++) { const p = ring[i]!, q = ring[(i + 1) % ring.length]!; t.kulit.balok([p[0], p[1], 4.6], [q[0], q[1], 4.6], 0.18, 0.07, cat(0x7d5a40, 0.3, B.kayu), true) }
  // the seat: slats on three trestles
  for (let i = 0; i < 4; i++) t.kulit.kotak(x0 - 0.52 + i * 0.13, y0 + 0.05, 4.07, x0 - 0.41 + i * 0.13, y1 - 0.05, 4.11, kayu, ""); for (const y of [y0 + 0.2, cy - 0.75, cy + 0.65, y1 - 0.3]) { t.kulit.kotak(x0 - 0.5, y, z, x0 - 0.4, y + 0.1, 4.07, kayu, "ak"); t.kulit.kotak(x0 - 0.5, y, 3.98, x0, y + 0.1, 4.07, kayu, "") }
  t.kulit.kotak(x0 - 0.5, y0 + 0.05, 3.83, x0 - 0.46, y1 - 0.05, 3.9, kayu, "")
  for (let i = 0; i < 46; i++) { const u = a(), x = x0 + 0.35 + u * 3.4, y = cy + (a() - 0.5) * 2 * (r - 0.35) * (x > xb ? Math.sqrt(Math.max(0, 1 - ((x - xb) / (r * 1.22)) ** 2)) : 1); if (Math.hypot(x - 100.6, y + 57.5) < 0.25) continue; t.perdu(a, x, y, 4.42, 0.28 + a() * 0.14, 0.3 + a() * 0.2, [0x9aac34, 0x86a030, 0xa9b945], { jenis: "lebar", s: 0.1 }) }
  // the court's lawn: low dark shrubs under the trees, litter on the paving, benches
  for (const [x, y, q, h] of [[103.4, -61.6, 0.9, 1.1], [106.8, -63.2, 1.1, 1.2], [108.6, -59.6, 0.8, 0.9], [113.6, -63.8, 1, 1.1], [115.2, -59.4, 0.7, 0.8], [121.6, -60.6, 0.9, 1], [123.4, -64.2, 1, 1.1], [100.2, -62.4, 0.9, 1.3], [109.8, -65, 0.9, 1]] as const) semak(l, a, x, y, q, h, HIJAU_TUA)
  daunGugur(l, 190, (b) => [97 + b() * 32, -52.6 - b() * 12.5], 913)
  for (const [x, y, h] of [[108, -56.2, 0], [122.4, -56.9, 0.2]] as const) { l.di(x, y, h); bangku(l, 1.6) }
}

// ---------------------------------------------------------------- the steps between the courts
function undakan(l: Lahan) {
  const a = seeded(921), t = l.t.di(0, 0, 0, 0), j = t.kulit, u = UNDAK, R = (u.atas - u.bawah) / u.n, injak = cat(0xb7ab94, 0.45, B.beton), hidung = cat(0x6e665a, 0.4, B.beton), S = 1.15
  j.kotak(135.25, u.y0, u.atas - 0.6, u.x + 0.03, u.y1, u.atas, injak, "kb")
  for (let i = 1; i <= u.n; i++) { const z = u.atas - i * R, x = u.x + (i - 1) * u.injak; j.kotak(x, u.y0 + S, z - 0.4, i === u.n ? 141.4 : x + u.injak + 0.03, u.y1 - S, z, injak, "kb"); t.rinci.kotak(x + u.injak - 0.05, u.y0 + S, z, x + u.injak - 0.01, u.y1 - S, z + 0.004, hidung, "k") }
  // stepped planters on either side, before the stone cheek walls
  for (const s of [-1, 1] as const) {
    const y0 = s < 0 ? u.y0 : u.y1 - S, y1 = y0 + S, yw = s < 0 ? u.y0 : u.y1
    j.kotak(139.5, s < 0 ? yw - 1.75 : yw, -0.2, 139.8, s < 0 ? yw : yw + 2.6, 4.4, batu, "k"); j.kotak(139.45, s < 0 ? yw - 1.75 : yw, 4.4, 139.85, s < 0 ? yw : yw + 2.6, 4.48, beton, "")
    j.kotak(135.3, yw - 0.14, -0.2, 141.5, yw + 0.14, 4.4, batu, "k"); j.kotak(135.25, yw - 0.18, 4.4, 141.55, yw + 0.18, 4.48, beton, "")
    for (let k = 0; k < 4; k++) {
      const x0 = u.x + k * 1.4, x1 = x0 + 1.42, z = u.atas - k * 5 * R + 0.12
      j.kotak(x0, y0 + (s < 0 ? 0 : 0.02), z - 1.3, x1, y1 - (s < 0 ? 0.02 : 0), z, krem, "k"); j.kotak(x0 + 0.08, y0 + 0.1, z, x1 - 0.08, y1 - 0.1, z + 0.012, cat(0x43382c, 0.4, B.tanah), "k")
      for (let i = 0; i < 4; i++) t.perdu(a, x0 + 0.25 + a() * 0.9, y0 + 0.3 + a() * 0.55, z - 0.03, 0.26 + a() * 0.12, 0.35 + a() * 0.3, k % 2 ? HIJAU_MUDA : HIJAU_TUA, { jenis: k % 2 ? "lebar" : "lonjong" })
    }
  }
  // two pairs of handrails
  const z = (x: number) => u.atas - ((x - u.x) / u.injak) * R
  for (const y of [-59.9, -55.5]) for (const h of [0.9, 0.55]) j.pipa([[u.x - 0.35, y, u.atas + h], [u.x, y, u.atas + h], [141.1, y, u.bawah + h], [141.45, y, u.bawah + h]], h > 0.8 ? 0.024 : 0.016, 8, bajaPutih)
  for (const y of [-59.9, -55.5]) for (let k = 0; k <= 4; k++) { const x = u.x - 0.1 + k * 1.36; j.silinder(x, y, z(Math.max(u.x, x)) - 0.25, z(Math.max(u.x, x)) + 0.9, 0.02, 0.02, 8, bajaPutih, false) }
  // the high canopy: slender white posts, three beams, milky sheets between them
  const Z = 12.15, susu = cat(0xe3dcc6, 0.35, B.polos, 0.7), abu = cat(0xb9b5a8, 0.45, B.polos, 0.7)
  for (const x of [135.55, 140.75]) for (const y of [-62.1, -57.5, -52.9]) { j.silinder(x, y, x < 137 ? 3.5 : 0.3, Z, 0.09, 0.09, 12, bajaPutih, false); j.balok([x, y, Z - 1.1], [x + (x < 137 ? 1 : -1), y, Z - 0.1], 0.07, 0.07, bajaPutih, false) }
  for (const x of [135.55, 138.2, 140.75]) j.kotak(x - 0.1, -62.7, Z, x + 0.1, -51.7, Z + 0.24, bajaPutih, ""); for (const y of [-62.5, -59.8, -57.2, -54.5, -51.9]) j.kotak(135.2, y - 0.05, Z + 0.02, 141.1, y + 0.05, Z + 0.16, bajaPutih, "")
  for (const [x0, x1, c] of [[135.0, 136.6, susu], [136.6, 137.5, abu], [137.5, 138.9, susu], [138.9, 139.8, abu], [139.8, 141.3, susu]] as const) j.kotak(x0, -62.8, Z + 0.25, x1, -51.6, Z + 0.29, c, "")
}

/** Penghubung Labtek IX A dan IX C di atas celahnya: dua lantai jembatan berterali putih di bawah atap sirap yang melandai ke timur. */
function penghubung(l: Lahan) {
  const t = l.t.di(0, 0, 0, 0), j = t.kulit, sirap = cat(0x4d4743, 0.5, B.sirap), y0 = -49.4, y1 = -46.6, x0 = 132.2, x1 = 139.9, langit = cat(0xd8cfc3, 0.3, B.plester)
  for (const z of [7.1, 10.45]) { t.pelat([[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z - 0.35, z, cat(0x8d867b, 0.5, B.keramik), putih, langit); t.terali([x0, y0 + 0.05, z], [x1, y0 + 0.05, z], 1, bajaPutih, 4, 1.4, 0.025); t.terali([x1, y1 - 0.05, z], [x0, y1 - 0.05, z], 1, bajaPutih, 4, 1.4, 0.025) }
  for (const x of [134.6, 137.4]) for (const y of [y0 + 0.2, y1 - 0.2]) j.kotak(x - 0.12, y - 0.12, 2.4, x + 0.12, y + 0.12, 13.2, krem, "ak")
  const A = (x: number) => 14 - ((x - x0) / (x1 - x0)) * 1.9, W = 0.9
  j.bidang([[x0 - 0.2, y0 - W, A(x0) + 0.1], [x1, y0 - W, A(x1) + 0.1], [x1, y1 + W, A(x1) + 0.1], [x0 - 0.2, y1 + W, A(x0) + 0.1]], sirap); j.bidang([[x0 - 0.2, y1 + W, A(x0) - 0.05], [x1, y1 + W, A(x1) - 0.05], [x1, y0 - W, A(x1) - 0.05], [x0 - 0.2, y0 - W, A(x0) - 0.05]], langit)
  for (const y of [y0 - W, y1 + W]) j.balok([x0 - 0.2, y, A(x0) + 0.03], [x1, y, A(x1) + 0.03], 0.14, 0.24, putih, true)
}

// ---------------------------------------------------------------- the lower court
function pelataranBawah(l: Lahan) {
  const a = seeded(931), o = { lapis: "beton" as const }, gading: Cat = { b: B.polos, w: 0xc3bdae, k: 0.45, r: 0.95 }, abu = cat(0x8b8881, 0.45, B.trotoar), t = l.t, z0 = UNDAK.bawah + 0.1
  l.persegi(148.6, -62.9, 176, -52.2, abu, o); l.persegi(141.4, -62.9, 144, -52.3, cat(0xb9a98a, 0.4, B.trotoar), o)
  const g = (p: ReadonlyArray<Xy>, w = 0.24) => l.garis(p, w, gading, null, { ...o, dz: 0.012 })
  g([[154.6, -54.9], [166, -54.9]]); g([[158.6, -57.3], [166, -57.3]]); g([[154.6, -59.7], [166, -59.7]]); g([[163.2, -52.4], [163.2, -62.8]]); g([[159.6, -52.4], [159.6, -62.8]]); for (let i = 0; i < 6; i++) l.persegi(155.75, -56.5 + i * 0.56, 156.1, -56.16 + i * 0.56, garisPutih, { ...o, dz: 0.014 })
  // the square with a diamond set in it
  { const [x, y] = [157, -57.3], w = 1.45; l.persegi(x - w, y - w, x + w, y + w, gading, { ...o, dz: 0.014 }); const q = (r: number): Array<Xy> => [[x - r, y], [x, y - r], [x + r, y], [x, y + r]]; l.hampar(q(1.25), cat(0x6d6a64, 0.4, B.trotoar), { ...o, dz: 0.02 }); l.hampar(q(0.78), gading, { ...o, dz: 0.026 }); l.hampar(q(0.34), cat(0x5a5751, 0.4, B.trotoar), { ...o, dz: 0.032 }) }
  // a long planter behind the deck, and the glazed white pergola that joins both blocks at this level
  t.di(0, 0, 0, z0); t.kulit.kotak(142.1, -58.8, -0.1, 143.6, -53.7, 0.46, cat(0x5d564c, 0.5, B.batualam), "k"); t.kulit.kotak(142.2, -58.7, 0.46, 143.5, -53.8, 0.47, cat(0x43382c, 0.4, B.tanah), "k"); for (let i = 0; i < 12; i++) t.perdu(a, 142.5 + a() * 0.7, -58.4 + i * 0.4, 0.42, 0.36, 0.55 + a() * 0.35, HIJAU_TUA, { jenis: "lonjong" })
  for (const x of [145.05, 148.05]) for (let y = -63.4; y < -52; y += 2.72) t.kulit.kotak(x - 0.07, y - 0.07, -0.1, x + 0.07, y + 0.07, 2.95, bajaPutih, "ak")
  for (const x of [145.05, 148.05]) t.kulit.kotak(x - 0.09, -64, 2.93, x + 0.09, -52.3, 3.11, bajaPutih, ""); for (let y = -63.9; y < -52; y += 0.97) t.kulit.kotak(144.8, y - 0.035, 3.02, 148.3, y + 0.035, 3.14, bajaPutih, ""); t.bening.bidang([[144.75, -64.1, 3.17], [148.35, -64.1, 3.17], [148.35, -52.2, 3.17], [144.75, -52.2, 3.17]], { b: 0, w: 0xcfd6d2, k: 0.35 })
  // beds with their shrubs, the slatted pergola, the white globe
  const bedeng = (x0: number, y0: number, x1: number, y1: number, n: number, w: ReadonlyArray<number>, h: number) => { t.di(0, 0, 0, z0); for (const [p, q, r, s] of [[x0, y0, x1, y0 + 0.14], [x0, y1 - 0.14, x1, y1], [x0, y0, x0 + 0.14, y1], [x1 - 0.14, y0, x1, y1]] as const) t.kulit.kotak(p, q, -0.1, r, s, 0.2, beton, "k"); t.kulit.kotak(x0 + 0.1, y0 + 0.1, -0.1, x1 - 0.1, y1 - 0.1, 0.13, cat(0x43382c, 0.4, B.tanah), "k"); for (let i = 0; i < n; i++) t.perdu(a, x0 + 0.5 + a() * (x1 - x0 - 1), y0 + 0.5 + a() * (y1 - y0 - 1), 0.1, 0.35 + a() * 0.3, h * (0.7 + a() * 0.6), w, { jenis: a() < 0.5 ? "lebar" : "lonjong" }) }
  bedeng(149, -57.2, 154.3, -53, 26, HIJAU_TUA, 0.75); bedeng(149, -62.3, 154.3, -58.2, 24, HIJAU_MUDA, 0.6); bedeng(161.4, -62.6, 164.9, -60.4, 10, HIJAU_TUA, 1.1); bedeng(170.6, -57.6, 175.4, -52.9, 26, HIJAU_TUA, 0.9)
  t.di(0, 0, 0, z0); for (const x of [166.6, 169.8]) for (const y of [-62.4, -57.4, -52.5]) t.kulit.kotak(x - 0.08, y - 0.08, -0.1, x + 0.08, y + 0.08, 2.75, bajaPutih, "ak"); for (const x of [166.6, 169.8]) t.kulit.kotak(x - 0.07, -62.8, 2.72, x + 0.07, -52.1, 2.92, bajaPutih, ""); for (let x = 166.3; x < 170.1; x += 0.24) t.kulit.kotak(x, -62.8, 2.92, x + 0.09, -52.1, 3.06, cat(0xd9d4c6, 0.45, B.kayu), "")
  t.kulit.silinder(171.6, -61.2, -0.1, 0.32, 0.75, 0.7, 24, beton); bola(t.kulit, 171.6, -61.2, 1.38, 1.12, cat(0xe9e8e2, 0.35, B.plester))
  for (const [x, y, h] of [[158.2, -53.1, Math.PI], [164.6, -56, -Math.PI / 2], [160.4, -62.2, 0]] as const) { l.di(x, y, h); bangku(l, 1.6) }
  tongSampah(l, 165.4, -62.3, 0, [0x3a6f3c, 0xc9a22c]); lampuBola(l, 154.9, -57.8); lampuBola(l, 165.6, -52.9)
  l.terang(146.5, -58, 2.7, 9, 0.6)
}

// ---------------------------------------------------------------- roads and bays
function jalanTimur(l: Lahan) {
  const a = seeded(941), o = { lapis: "aspal" as const }, g = (p: ReadonlyArray<Xy>, w = 0.11) => l.garis(p, w, garisPutih, null, o)
  for (const y of [-34.5, -37, -39.3, -42, -44.5, -47, -49.4, -51.7, -54.1, -56.5, -59, -61.2, -63.5, -65.8, -68.2]) g([[201.7, y], [y > -47 ? 204.4 : 205.8, y]])
  for (const [x0, y0, x1, y1] of [[198.5, 10.5, 201, 8.6], [197.5, 9, 201, 5.8], [197.7, 6, 200.4, 3.9], [198.1, 3, 201.3, 0.6], [198.3, -0.1, 201.5, -2.4], [198.6, -3, 201.6, -5.2], [198.9, -6.4, 201.7, -8.5], [199.1, -9.4, 202, -11.7]] as const) g([[x0, y0], [x1, y1]])
  g([[197.4, -17.4], [202.4, -17.4]], 0.3); g([[177, 20.4], [184, 20.4]])
  // the bays of motorcycles on Jalan VI, and its small sheds
  for (let x = 148.2; x < 192.2; x += 1.47) if (!(x > 156.6 && x < 167.4)) l.garis([[x, -22.8], [x, -25.4]], 0.09, garisPutih, null, { lapis: "beton" })
  const rak = (x0: number, x1: number, isi: (t: Tukang) => void) => { const t = l.di((x0 + x1) / 2, -23.85), w = (x1 - x0) / 2; for (const x of [-w, w]) for (const y of [-1, 1]) t.kulit.kotak(x - 0.05, y - 0.05, 0, x + 0.05, y + 0.05, 2.3, bajaPutih, "ak"); for (const y of [-1, 1]) t.kulit.kotak(-w - 0.05, y - 0.05, 2.26, w + 0.05, y + 0.05, 2.36, bajaPutih, ""); for (const x of [-w, w]) t.kulit.kotak(x - 0.05, -1, 2.26, x + 0.05, 1, 2.36, bajaPutih, ""); isi(t) }
  rak(157, 158.5, (t) => { t.kulit.kotak(-0.5, -0.5, 0, 0.5, 0.5, 0.5, cat(0x8c4a33, 0.4, B.bata), "k"); t.perdu(a, 0, 0, 0.45, 0.62, 1.4, HIJAU_MUDA) })
  rak(163.8, 167, (t) => { for (const x of [-0.8, 0.8]) { t.kulit.kotak(x - 0.7, -0.7, 0, x + 0.7, 0.7, 0.25, beton, "k"); t.kulit.silinder(x, 0, 0.25, 1.75, 0.6, 0.6, 20, cat(0xd0cfc8, 0.4, B.polos, 0.7)); t.kulit.silinder(x, 0, 1.75, 1.95, 0.6, 0.2, 20, cat(0xc4c3bc, 0.4, B.polos, 0.7)) } })
  { const t = l.di(139.1, -25); for (const [x, y] of [[-0.6, -1.3], [0.6, -1.3], [-0.6, 1.3], [0.6, 1.3]] as const) t.kulit.kotak(x - 0.04, y - 0.04, 0, x + 0.04, y + 0.04, 2.4, bajaPutih, "ak"); t.kulit.kotak(-0.8, -1.55, 2.4, 0.8, 1.55, 2.52, putih, "") }
  // wheel stops, the bank with its hedge before the neighbour's wall
  for (const y of [-52.9, -55.3, -57.75, -60.1, -62.35, -64.65, -67]) l.di(205.75, y).kulit.kotak(-0.08, -0.8, 0, 0.08, 0.8, 0.13, cat(0xc9c6bb, 0.6, B.beton), "k")
  pagarHidup(l, [[207.2, -28.6], [208.4, -33.6]], 0.6, 0.9, a); pagarHidup(l, [[212.4, -62.5], [211, -75], [209.2, -89.5]], 1.1, 1.3, a, HIJAU_TUA)
  const tembok = (p: ReadonlyArray<Xy>, h: number, c: Cat) => { for (let i = 0; i + 1 < p.length; i++) { const [x0, y0] = p[i]!, [x1, y1] = p[i + 1]!, L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / 3)); for (let k = 0; k < n; k++) { const f = (s: number): Xy => [x0 + (x1 - x0) * s, y0 + (y1 - y0) * s], [p0, q0] = f(k / n), [p1, q1] = f((k + 1) / n), z = Math.min(l.z(p0, q0), l.z(p1, q1)), t = l.t.di(0, 0, 0, 0); t.kulit.balok([p0, q0, z + h / 2 - 0.3], [p1, q1, z + h / 2 - 0.3], 0.16, h + 0.6, c, true); t.kulit.balok([p0, q0, z + h + 0.04], [p1, q1, z + h + 0.04], 0.24, 0.08, beton, true); l.di(p0, q0, Math.atan2(y1 - y0, x1 - x0), z).kulit.kotak(-0.14, -0.14, -0.4, 0.14, 0.14, h + 0.16, c, "k") } } }
  tembok([[213.9, -31.4], [214.8, -44], [214.6, -58], [213.2, -62.4], [211.8, -75], [210, -90], [208.8, -99.5], [208.3, -106.5]], 2.1, cat(0xcfcabb, 0.7, B.plester))
  // white-painted kerbs of the islands
  parkirMotor(l)
  const kerb = (p: ReadonlyArray<Xy>) => kanstin(l, p, [0xe4e2da, 0xd2cfc4], 0.19); kerb([[208.8, -20.9], [210.6, -21.6], [212.4, -21.5], [214, -20.6]]); kerb([[209.8, -31.1], [211, -30.7], [212.2, -30.9]]); kerb([[198.45, 13.6], [198.3, 14.7], [198.9, 16.5], [201, 18.3]]); kerb([[144.4, -157.4], [144.35, -155], [145.3, -153.1]])
  // rockery in the corner of the crossing, stones along the curved road
  for (let i = 0; i < 26; i++) { const x = 200.4 + a() * 4.4, y = 12.6 + a() * 5, r = 0.18 + a() * 0.34, t = l.di(x, y, a() * 6); t.kulit.kisi(Array.from({ length: 4 }, (_, q) => Array.from({ length: 9 }, (_, k): V3 => { const g = (k / 8) * Math.PI * 2, s = [1, 0.95, 0.6, 0.05][q]! * r * (1 + 0.16 * Math.sin(g * 3 + i)); return [Math.cos(g) * s, Math.sin(g) * s * 0.8, [-0.05, 0.3, 0.62, 0.7][q]! * r] })), cat(0x7f7a70, 0.5, B.batualam)) }
  for (const [x, y] of [[201.6, 13.6], [204, 14.4], [202.6, 16.6]] as const) semak(l, a, x, y, 0.55, 0.7, HIJAU_MUDA)
  for (let i = 0; i < 8; i++) semak(l, a, 203.4 + a() * 1.8, 9.5 - i * 3.6 + a(), 0.6 + a() * 0.3, 0.8 + a() * 0.4, a() < 0.5 ? HIJAU_TUA : HIJAU_MUDA)
  // the corner lawn with its lamp, plants at the eastern end of Teknik Lingkungan
  lampuJalan(l, 192.5, -24.3, 1.2); lampuJalan(l, 196.2, -47.5, 0); lampuJalan(l, 196.4, -72.8, 0); lampuJalan(l, 130.6, 16.2, Math.PI / 2)
  semak(l, a, 193.6, -24.9, 1.15, 1.7, HIJAU_TUA); for (let i = 0; i < 9; i++) semak(l, a, 189.1 + (a() - 0.5) * 0.7, 4.4 + i * 0.5, 0.36, 0.7, i % 3 ? HIJAU_MUDA : [0x8a3a3a, 0x7a3030])
  hidran(l, 194.9, -27.6, 0)
}

/** Parkir motor beratap panjang di tepi timur Jalan I (letak dan lebar atapnya dari citra 2024, tinggi dan tiangnya karangan). */
function parkirMotor(l: Lahan) {
  const z = l.z(172.8, -133), t = l.di(0, 0, 0, 0), j = t.kulit, y0 = -147.8, y1 = -118.6, n = 8, x0 = 172.35, x1 = 177.3, A = z + 3.05, R = z + 2.55, baja = cat(0x5f6a66, 0.4, B.polos, 0.7, 0.3), dak = (y: number) => cat(y < -140 ? 0x9b7b68 : 0x9aa5a0, 0.55, B.spandek, 0.75, 0.1)
  // roof of corrugated sheets falling to the wall, the southern ones rusty; purlins and posts of steel
  for (let i = 0; i < 24; i++) { const a = y0 + ((y1 - y0) * i) / 24, b = y0 + ((y1 - y0) * (i + 1)) / 24, d = i % 2 ? 0.012 : 0, w = dak(a); j.bidang([[x0, a, A + d], [x1, a, R + d], [x1, b, R + d], [x0, b, A + d]], w, true); j.bidang([[x0, b, A - 0.03], [x1, b, R - 0.03], [x1, a, R - 0.03], [x0, a, A - 0.03]], cat(0x6d6f6b, 0.5, B.spandek), true) }
  for (const [x, h] of [[x0 + 0.1, A], [(x0 + x1) / 2, (A + R) / 2], [x1 - 0.1, R]] as const) j.balok([x, y0, h - 0.09], [x, y1, h - 0.09], 0.06, 0.1, baja, true)
  for (let i = 0; i <= n; i++) { const y = y0 + 0.4 + ((y1 - y0 - 0.8) * i) / n; for (const [x, h] of [[x0 + 0.35, A], [x1 - 0.35, R]] as const) { const q = l.z(x, y); j.silinder(x, y, q - 0.2, h - 0.14, 0.05, 0.05, 10, baja, false); t.rinci.kotak(x - 0.11, y - 0.11, q - 0.1, x + 0.11, y + 0.11, q + 0.05, beton, "k") } j.balok([x0 + 0.15, y, A - 0.17], [x1 - 0.15, y, R - 0.17], 0.06, 0.1, baja, true) }
  // white wall behind the wheels, painted places, two tubes of light
  for (let i = 0; i < 10; i++) { const a = -147.4 + i * 2.85, q = Math.min(l.z(177.5, a), l.z(177.5, a + 2.85)); j.kotak(177.42, a, q - 0.4, 177.6, a + 2.85, q + 1.55, putih, "k"); j.kotak(177.36, a, q + 1.55, 177.66, a + 2.85, q + 1.63, beton, "k") }
  for (let y = -147; y < -119.4; y += 2.04) l.garis([[175.05, y], [177.2, y]], 0.08, garisPutih, null, { lapis: "beton" }); l.garis([[175.05, -147], [175.05, -119.4]], 0.08, garisPutih, null, { lapis: "beton" })
  for (const y of [-141, -133, -125]) t.rinci.kotak(174.4, y - 0.6, (A + R) / 2 - 0.2, 174.52, y + 0.6, (A + R) / 2 - 0.14, cat(0xf0eee6, 0.1), "")
}

/** Kanopi biru-kelabu yang menyeberangi Jalan III di ujung barat Teknik Lingkungan. */
function kanopiJalanTiga(l: Lahan) {
  const t = l.di(81.6, 16.5, 0, l.z(81.6, 16.5)), j = t.kulit, H = 4.3, lembar = cat(0x8496a3, 0.5, B.spandek, 0.7, 0.2)
  for (const y of [-5.2, 5.2]) for (const x of [-2, 2]) j.silinder(x, y, -0.3, H, 0.08, 0.08, 12, bajaPutih, false)
  const n = 8, W = 2.45, z = (s: number) => H + 0.75 * (1 - s * s), P = (i: number, y: number): V3 => { const s = -1 + (2 * i) / n; return [s * W, y, z(s)] }
  j.kisi([-5.6, 5.6].map((y) => Array.from({ length: n + 1 }, (_, i) => P(i, y))), lembar); j.kisi([-5.6, 5.6].map((y) => Array.from({ length: n + 1 }, (_, i): V3 => { const p = P(i, y); return [p[0], p[1], p[2] - 0.05] })), cat(0xb9c2c6, 0.35, B.spandek), true)
  for (const y of [-5.2, -1.75, 1.75, 5.2]) { j.pipa(Array.from({ length: n + 1 }, (_, i) => { const p = P(i, y); return [p[0], p[1], p[2] - 0.12] as V3 }), 0.04, 8, bajaPutih); j.balok([-W + 0.3, y, H + 0.08], [W - 0.3, y, H + 0.08], 0.05, 0.05, bajaPutih, false) }
  for (const x of [-2, 2]) j.balok([x, -5.6, H + 0.02], [x, 5.6, H + 0.02], 0.09, 0.09, bajaPutih, true)
}

// ---------------------------------------------------------------- the southern lawn and Parkir SR
function padangSelatan(l: Lahan) {
  const a = seeded(951), g = (p: ReadonlyArray<Xy>, w = 0.12) => l.garis(p, w, garisPutih, null, { lapis: "aspal" })
  g([[137.6, -160.8], [137.6, -222]]); for (let y = -161; y > -211; y -= 2.5) g([[132.9, y], [137.6, y]])
  for (const [x0, x1] of [[79.7, 84.7], [119.5, 124.5]] as const) g([[x0, -158.6], [x0, -156.6], [x1, -156.6], [x1, -158.6]])
  // rings of stones round three trees, a round bed
  const cincin = (x: number, y: number, r: number, w: number) => { const t = l.di(x, y); t.kulit.cincin(0, 0, 0.3, r - 0.16, r, 28, cat(w, 0.5, B.beton)); t.kulit.busur(0, 0, r, -0.1, 0.3, 28, cat(w, 0.55, B.beton), 0, Math.PI * 2); t.kulit.busur(0, 0, r - 0.16, 0, 0.3, 28, cat(w, 0.55, B.beton), 0, Math.PI * 2, true) }
  cincin(76.5, -180, 1, 0xa8a294); cincin(98, -176.5, 1, 0xa8a294); cincin(118.3, -189.6, 1, 0xa8a294); cincin(121, -171, 1.8, 0x9a9484); for (let i = 0; i < 16; i++) { const r = Math.sqrt(a()) * 1.4, q = a() * 7; semak(l, a, 121 + Math.cos(q) * r, -171 + Math.sin(q) * r, 0.4, 0.8 + a() * 0.4, i % 4 ? HIJAU_TUA : [0x9a4a44, 0x7f3838]) }
  cincin(74, -220.3, 1.8, 0x8f897a); for (let i = 0; i < 12; i++) { const r = Math.sqrt(a()) * 1.4, q = a() * 7; semak(l, a, 74 + Math.cos(q) * r, -220.3 + Math.sin(q) * r, 0.42, 0.7, HIJAU_MUDA) }
  // low stone benches in rows
  const batuDuduk = (x0: number, x1: number, y: number) => { for (let x = x0; x < x1; x += 2.35) { const t = l.di(x + 1, y, (a() - 0.5) * 0.04); t.kulit.kotak(-0.95, -0.24, 0.3, 0.95, 0.24, 0.42, cat(0x8d8779, 0.65, B.beton), ""); for (const u of [-0.72, 0.5]) t.kulit.kotak(u, -0.18, -0.05, u + 0.22, 0.18, 0.3, cat(0x7c766a, 0.65, B.beton), "ak") } }
  batuDuduk(68.6, 86.8, -214.8); batuDuduk(68.6, 72, -217.6); batuDuduk(76.8, 86.8, -217.6); batuDuduk(77.4, 86.8, -220.3); batuDuduk(100, 107, -225.2); batuDuduk(100, 107, -226.8)
  // bars for the motorcycles behind the car park
  for (const [x0, x1] of [[160.6, 162.7], [165.5, 167.6]] as const) for (let y = -203; y <= -186; y += 1.28) l.garis([[x0, y], [x1, y]], 0.07, garisPutih, null, { lapis: "serasah" })
  daunGugur(l, 220, (b) => [66 + b() * 66, -160 - b() * 10], 952)
}

/** Taman patung Galeri Soemardja dan halaman-halaman kecil di sekeliling kampus seni. Bentuk patung-patungnya karangan. */
function halamanSeni(l: Lahan) {
  const a = seeded(961), t = l.t, j = t.kulit, putihPatung = cat(0xe8e6de, 0.45, B.plester), perunggu = cat(0x5a5a48, 0.45, B.polos, 0.7, 0.4)
  const alas = (x: number, y: number, r: number, h: number) => { l.di(x, y).kulit.kotak(-r, -r, -0.2, r, r, h, cat(0x9b958a, 0.6, B.beton), "k") }
  const cakramPutar = (p: ReadonlyArray<readonly [number, number, number, number]>, c: Cat) => j.kisi(p.map(([z, r, x, y]) => Array.from({ length: 17 }, (_, k): V3 => { const g = (k / 16) * Math.PI * 2; return [x + Math.cos(g) * r, y + Math.sin(g) * r * 0.86, z] })), c)
  // a leaning torso, a ring, a flight of cubes, two reclining forms, a bronze stem
  alas(120.1, -133.6, 0.6, 0.35); l.di(120.1, -133.6, 0.4); cakramPutar([[0.35, 0.3, 0, 0], [0.7, 0.36, 0.05, 0], [1.15, 0.26, 0.16, 0], [1.55, 0.4, 0.2, 0], [1.95, 0.3, 0.12, 0], [2.2, 0.16, 0.05, 0], [2.45, 0.2, 0.02, 0], [2.65, 0.03, 0, 0]], putihPatung)
  alas(123.8, -134, 0.7, 0.3); l.di(123.8, -134, -0.5); j.pipa(Array.from({ length: 21 }, (_, i): V3 => { const g = -1.25 + (i / 20) * 5.65; return [Math.cos(g) * 0.62, Math.sin(g * 2) * 0.12, 1.12 + Math.sin(g) * 0.74] }), (i) => 0.13 + 0.05 * Math.sin(i * 0.6), 12, putihPatung)
  alas(119.6, -139.2, 0.75, 0.3); l.di(119.6, -139.2, 0.2); for (const [x, y, z, s] of [[-0.25, 0, 0.3, 0.72], [0.12, 0.1, 1.02, 0.6], [-0.1, -0.06, 1.62, 0.48], [0.1, 0.04, 2.1, 0.34]] as const) j.kotak(x - s / 2, y - s / 2, z, x + s / 2, y + s / 2, z + s, putihPatung, "")
  for (const [x, y, h] of [[125.6, -139.4, 0.3], [116.4, -135.6, -0.8]] as const) { alas(x, y, 0.55, 0.22); l.di(x, y, h); cakramPutar([[0.22, 0.42, 0, 0], [0.45, 0.6, 0.1, 0], [0.75, 0.5, 0.3, 0], [0.98, 0.26, 0.42, 0], [1.05, 0.04, 0.46, 0]], putihPatung) }
  alas(117.2, -138.8, 0.35, 0.4); l.di(117.2, -138.8); j.pipa([[0, 0, 0.4], [0.06, 0, 0.95], [-0.08, 0.05, 1.5], [0.12, 0, 2.1], [0.02, 0, 2.7]], (i) => 0.14 - i * 0.022, 10, perunggu); bola(j, 0.02, 0, 2.8, 0.2, perunggu)
  l.rona(126.4, -137.4, 2.4, 4, HIJAU, 0x6b5c35, { kuat: 0.7 }); l.rona(120.4, -136.6, 1.8, 1.4, HIJAU, 0x65552f, { kuat: 0.8, pola: 3 }); for (const [x, y] of [[115.6, -133.4], [117.4, -134.6], [119, -136.2], [121, -137.2], [123.2, -137.8], [125.2, -137], [127.2, -136]] as const) l.persegi(x - 0.28, y - 0.2, x + 0.28, y + 0.2, cat(0xb1a996, 0.5, B.beton), { lapis: "rumput", dz: 0.03 })
  // the long white wall with three clipped cones before it, the walk between wall and lawn
  { const z = l.z(109.5, -132); t.di(0, 0, 0, z); j.kotak(109.4, -141.8, -0.5, 109.68, -122.7, 2.05, putihPatung, "k"); j.kotak(109.34, -141.85, 2.05, 109.74, -122.65, 2.14, cat(0xc9c4b6, 0.6, B.beton), ""); for (const y of [-138.4, -133.6, -128.8]) { t.perdu(a, 108.4, y, -0.05, 0.85, 1.9, HIJAU_TUA, { jenis: "pagar", s: 0.1 }) } }
  for (let y = -141.4; y < -132.6; y += 1.15) l.di(114.55, y).kulit.kotak(-0.09, -0.52, -0.05, 0.09, 0.52, 0.14, cat(0xcfc8b8, 0.55, B.beton), "k")
  // lawn by the Aula Timur with three round bushes, flower beds at the porch
  for (const [x, y] of [[101.4, -150.2], [104.7, -150.7], [107.4, -150.5]] as const) semak(l, a, x, y, 0.95, 1.35, HIJAU_MUDA, { jenis: "pagar", s: 0.1 })
  for (let i = 0; i < 22; i++) { const x = 126.2 + a() * 3.4, y = -147.8 - a() * 4; semak(l, a, x, y, 0.4 + a() * 0.2, 0.55 + a() * 0.3, i % 2 ? [0xa9b03a, 0x96a434, 0xbdbb48] : HIJAU_MUDA, { jenis: "lebar" }) } for (let i = 0; i < 9; i++) semak(l, a, 135.8 + a() * 5.4, -147.6 - a() * 1.8, 0.4, 0.6 + a() * 0.3, HIJAU_TUA)
  for (const [x, y, h] of [[124, -147.6, 0], [112.4, -147.5, 0]] as const) { l.di(x, y, h); bangku(l, 1.6) } lampuBola(l, 130.1, -150.9); lampuBola(l, 135.3, -150.7)
  // the yard behind: stacked boards, a pile of rubble, a low wall
  { const q = l.di(95.4, -115.6, 0.06); for (let k = 0; k < 5; k++) for (let i = 0; i < 7; i++) q.kulit.kotak(-2.6 + a() * 0.3, -1.2 + i * 0.34, 0.12 + k * 0.09, 2.4 + a() * 0.5, -0.92 + i * 0.34, 0.2 + k * 0.09, cat([0xb39a78, 0xa08a6c, 0xc4b090][Math.floor(a() * 3)]!, 0.5, B.kayu), "k"); for (const x of [-2, 0, 2]) q.kulit.kotak(x - 0.06, -1.3, 0, x + 0.06, 1.3, 0.12, cat(0x6b5a45, 0.5, B.kayu), "k") }
  for (let i = 0; i < 40; i++) { const x = 98.4 + a() * 2.2, y = -112 - a() * 2, s = 0.1 + a() * 0.22, q = l.di(x, y, a() * 6); q.kulit.kotak(-s, -s * 0.7, -0.05, s, s * 0.7, s * (0.8 + a()), cat([0x9c958a, 0xb1a996, 0x8f5a44][i % 3]!, 0.6, B.beton), "k") }
  for (let i = 0; i < 12; i++) semak(l, a, 92.2 + a() * 8, -118.4 + a() * 0.6, 0.45, 0.8 + a() * 0.4, i % 3 ? HIJAU_MUDA : HIJAU_TUA)
  // the low yard between Labtek IX B and the eastern hall
  { const z = l.z(151.9, -93); t.di(0, 0, 0, z); j.kotak(151.8, -97.3, -0.5, 152.02, -88.6, 1.75, putihPatung, "k"); for (const [x, y, u, v, h] of [[145, -90.2, 1.2, 0.7, 0.9], [147.2, -95.6, 0.7, 0.7, 0.5], [149.4, -91, 1.4, 0.5, 0.45], [155.6, -94.6, 0.9, 0.6, 0.6], [157.2, -93.2, 0.5, 0.9, 0.4]] as const) { l.di(x, y, a() - 0.5); t.kulit.kotak(-u / 2, -v / 2, 0, u / 2, v / 2, h, cat([0xd8d6cf, 0x8a8478, 0xb9b2a2][Math.floor(a() * 3)]!, 0.55, B.beton), "k") } }
}

/** Halaman parkir tetangga di timur: balai beratap seng putih di tempat lapangan tenis yang lama (citra 2024). */
function balaiTetangga(l: Lahan) {
  const t = l.di(223.7, -85.2, -0.035, -1.0), j = t.kulit, W = 12, D = 9.9, H = 5.4, atap = cat(0xe9eaea, 0.35, B.seng, 0.8, 0.1), tiang = cat(0xb8bdbf, 0.35, B.polos, 0.6, 0.3), dinding = cat(0xd8d5ca, 0.5, B.plester), n = 6
  for (let i = 0; i <= n; i++) for (const s of [-1, 1]) j.kotak(-W + 0.3 + (i * (2 * W - 0.6)) / n - 0.11, s * (D - 0.4) - 0.11, -0.2, -W + 0.3 + (i * (2 * W - 0.6)) / n + 0.11, s * (D - 0.4) + 0.11, H, tiang, "ak")
  t.tembok([[-W + 0.3, -D + 0.4], [W - 0.3, -D + 0.4], [W - 0.3, D - 0.4], [-W + 0.3, D - 0.4]], -0.2, 1.15, dinding); t.tembok([[-W + 0.4, -D + 0.5], [W - 0.4, -D + 0.5], [W - 0.4, D - 0.5], [-W + 0.4, D - 0.5]], -0.2, 1.15, dinding, true); j.kotak(-W + 0.4, -D + 0.5, -0.05, W - 0.4, D - 0.5, 0.06, cat(0x9a968c, 0.4, B.beton), "k")
  for (const s of [-1, 1]) { const z = H + 1.5; j.bidang(s < 0 ? [[-W, -D, H], [W, -D, H], [W, 0, z], [-W, 0, z]] : [[W, D, H], [-W, D, H], [-W, 0, z], [W, 0, z]], atap); j.bidang(s < 0 ? [[-W, 0, z - 0.06], [W, 0, z - 0.06], [W, -D, H - 0.06], [-W, -D, H - 0.06]] : [[W, 0, z - 0.06], [-W, 0, z - 0.06], [-W, D, H - 0.06], [W, D, H - 0.06]], cat(0xcfd2d2, 0.3, B.seng)); for (const x of [-7.6, -2.2, 3.4]) j.kotak(x - 0.45, s < 0 ? -6.8 : 3.4, H + 0.62, x + 0.45, s < 0 ? -3.4 : 6.8, H + 0.66, cat(0xc4cbcb, 0.3, B.polos, 0.6), "k") }
  j.balok([-W, 0, H + 1.54], [W, 0, H + 1.54], 0.4, 0.06, atap, true); for (const s of [-1, 1]) for (const e of [-1, 1]) j.balok([e * W, s * D, H - 0.05], [e * W, 0, H + 1.45], 0.06, 0.22, tiang, true); for (const s of [-1, 1]) j.balok([-W, s * D, H - 0.05], [W, s * D, H - 0.05], 0.14, 0.16, tiang, true)
}

export function halamanTenggara(l: Lahan) {
  mukaSappk(l); potBangku(l); undakan(l); penghubung(l); pelataranBawah(l); halamanSeni(l)
}
export function jalanTenggara(l: Lahan) {
  jalanTimur(l); kanopiJalanTiga(l); balaiTetangga(l)
}
export { padangSelatan }
