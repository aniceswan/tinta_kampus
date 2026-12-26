/**
 * Halaman Teknik Sipil: halaman aspal dan kolam di antara kedua sayap utaranya, petak pot di utara sayap selatan, tempat
 * parkir kecil dengan para-para putih di barat, dan rumput dengan rumah kecilnya di selatan. Letaknya dari ortofoto 2016/17
 * dan citra 2024; jenis tanaman dan perabotnya dikarang.
 */
import { seeded } from "../../geo.ts"
import { B, type Cat } from "../gedung/tukang.ts"
import type { Lahan } from "./lahan.ts"

const putih: Cat = { b: B.polos, w: 0xe6e6e1, k: 0.35, r: 0.7 }, beton: Cat = { b: B.beton, w: 0xb3ac9e, k: 0.6 }, air: Cat = { b: B.polos, w: 0x24332f, k: 0.1, r: 0.12 }, tanah: Cat = { b: B.tanah, w: 0x4a3a2c, k: 0.4 }
const SEMAK = [[0x3f6829, 0x4d7a32, 0x5e8c3d], [0x7a2f35, 0x8f4038, 0x6a2a30], [0x6b9440, 0x7ba44a, 0xa4c95f]] as const

export const TATA_ULANG_SIPIL: ReadonlyArray<readonly [number, number, number, number]> = [[-187, -127, -79, -50]]
export const POHON_SIPIL: ReadonlyArray<readonly [number, number, number, number, string, number?]> = [
  [-183.4, -74.2, 5, 14, "rindang", 0], [-160, -73.4, 2.2, 6, "kecil", 1], [-123.6, -73.8, 6.6, 15, "rindang", 1], [-101, -72, 7.4, 17, "rindang", 2], [-91.6, -72.6, 6, 15, "rindang", 4], [-86, -66.8, 5, 13, "rindang", 0],
  [-159.4, -97.8, 7.4, 16, "rindang", 3], [-143.6, -98, 3.4, 9, "kecil", 2], [-126, -96.8, 7.6, 16.5, "rindang", 1], [-177.6, -51.6, 3.4, 9, "kecil", 0], [-151, -123, 7.4, 16, "rindang", 2], [-134.6, -124.6, 3.4, 9, "kecil", 3], [-181.6, -122.4, 3, 8, "kecil", 1]
]

export function halamanSipil(l: Lahan) {
  const a = seeded(1231), t = l.di(0, 0, 0, 0), Z = (x: number, y: number) => l.z(x, y)
  // two small basins in the court: a square one and a six-sided one
  { const z = Z(-115.7, -68.4); for (const [p, q, r, s] of [[-1.8, -1.4, 1.8, -1.05], [-1.8, 1.05, 1.8, 1.4], [-1.8, -1.05, -1.45, 1.05], [1.45, -1.05, 1.8, 1.05]] as const) t.kulit.kotak(-115.7 + p, -68.6 + q, z - 0.3, -115.7 + r, -68.6 + s, z + 0.42, beton, "k"); t.kulit.kotak(-117.2, -69.7, z - 0.3, -114.2, -67.5, z + 0.28, air, "k") }
  { const z = Z(-110, -68.7); t.kulit.silinder(-110, -68.7, z - 0.3, z + 0.45, 1.55, 1.55, 6, beton, false); t.kulit.cincin(-110, -68.7, z + 0.45, 1.15, 1.55, 6, beton, 0, Math.PI * 2, false); t.kulit.cakram(-110, -68.7, z + 0.3, 1.2, 6, air); t.kulit.silinder(-110, -68.7, z, z + 1, 0.1, 0.07, 10, beton); t.kulit.silinder(-110, -68.7, z + 0.95, z + 1.05, 0.12, 0.42, 14, beton) }
  // potted shrubs in two rows along the lawn strip
  for (let i = 0; i < 13; i++) for (const v of [-95.4, -97.4]) { if (a() < 0.2) continue; const x = -114.6 + i * 2.2 + (v < -96 ? 1 : 0), y = v + (x + 100) * 0.028, z = Z(x, y); t.kulit.silinder(x, y, z - 0.05, z + 0.4, 0.27, 0.36, 14, { b: B.plester, w: [0x7a4636, 0xa9a294, 0x5a3b33][i % 3]!, k: 0.4 }); t.kulit.cakram(x, y, z + 0.37, 0.33, 12, tanah); t.perdu(a, x, y, z + 0.35, 0.34 + a() * 0.12, 0.5 + a() * 0.4, SEMAK[Math.floor(a() * 3)]!, { jenis: a() < 0.4 ? "lebar" : "lonjong" }) }
  // the white trellis at the head of the little car park
  { const z = Z(-176, -98) + 2.65, x0 = -180, x1 = -171.6, y0 = -99.4, y1 = -96; for (const x of [x0, (x0 + x1) / 2, x1]) for (const y of [y0, y1]) t.kulit.silinder(x, y, z - 2.9, z, 0.06, 0.06, 10, putih, false); for (const y of [y0, y1]) t.kulit.balok([x0, y, z], [x1, y, z], 0.08, 0.14, putih, true); for (let i = 0; i <= 5; i++) { const x = x0 + ((x1 - x0) * i) / 5; t.kulit.balok([x, y0, z + 0.05], [x, y1, z + 0.05], 0.06, 0.1, putih, true); if (i < 5) { const q = x + (x1 - x0) / 5; t.kulit.balok([x, i % 2 ? y0 : y1, z + 0.05], [q, i % 2 ? y1 : y0, z + 0.05], 0.05, 0.07, putih, true) } }; t.rimbun(a, x0 + 1.4, y0 + 0.4, z - 0.1, { r: 1.1, naik: 0.45, turun: 0.6, daun: [...SEMAK[0]] }) }
  // the small white-roofed house on the southern lawn and the sheds beside it
  const rumah = (x: number, y: number, w: number, d: number, h: number, atap: Cat, cat: Cat, pintu: boolean) => { const z = Z(x, y); l.di(x, y, 0.028, z); t.pelat([[-w - 0.4, -d - 0.4], [w + 0.4, -d - 0.4], [w + 0.4, d + 0.4], [-w - 0.4, d + 0.4]], h, h + 0.16, atap, { b: B.polos, w: 0xcfcdc5, k: 0.4 }, { b: B.papan, w: 0x8d857a, k: 0.3 }); t.tiapSisi([[-w, -d], [w, -d], [w, d], [-w, d]], (L, i) => t.dinding(0, L, -0.4, h, cat, L < 2.6 ? [] : i % 2 ? [{ a: L / 2 - 0.6, b: L / 2 + 0.6, z0: 1, z1: 2, d: 0.1, kaca: { w: 0x94a09c, tirai: 0.4 }, kusen: { cat: putih, l: 0.07, kolom: 2 } }] : [{ a: L * 0.18, b: L * 0.18 + 1.2, z0: 1, z1: 2, d: 0.1, kaca: { w: 0x94a09c, tirai: 0.4 }, kusen: { cat: putih, l: 0.07, kolom: 2 } }, ...(pintu ? [{ a: L * 0.6, b: L * 0.6 + 0.95, z0: 0, z1: 2.05, d: 0.12, pintu: { b: B.papan, w: 0x5b4030, k: 0.3 } }] : [])])); l.di(0, 0, 0, 0) }
  rumah(-92.3, -122.8, 4.7, 2.1, 2.7, { b: B.dak, w: 0xd9d8d0, k: 0.5 }, { b: B.plester, w: 0xdcd6c6, k: 0.5 }, true); rumah(-91.2, -127.4, 2.9, 1.4, 2.4, { b: B.spandek, w: 0xd6cf9c, k: 0.5 }, { b: B.plester, w: 0xcfc8b4, k: 0.5 }, false); rumah(-102.7, -121.4, 1.4, 1.2, 2.3, { b: B.seng, w: 0xa9acab, k: 0.55 }, { b: B.papan, w: 0x7b6a55, k: 0.4 }, true)
  // low hedge along the southern gallery
  t.pagar(a, [[-168, -119.6], [-150, -119.1], [-130, -118.5]].map(([x, y]) => [x!, y!, Z(x!, y!)] as const).map((p): [number, number, number] => [p[0], p[1], p[2]]), 0.6, 0.55, [...SEMAK[0]]); t.pagar(a, [[-118, -118.1], [-100, -117.6], [-84, -117.2]].map(([x, y]): [number, number, number] => [x!, y!, Z(x!, y!)]), 0.6, 0.55, [...SEMAK[0]])
}
