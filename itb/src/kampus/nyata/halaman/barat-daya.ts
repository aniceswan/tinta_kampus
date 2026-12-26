/**
 * Sudut barat daya kampus: parkir motor di bawah pohon, jalur berkanopi di sebelahnya, plaza kecil berlantai papan catur di
 * barat, dan pohon-pohon tamannya. Letaknya dari ortofoto 2016/17 dan citra 2024; bentuk kanopi dan plazanya ditaksir.
 */
import { B, type Cat } from "../gedung/tukang.ts"
import type { Xy } from "../../types.ts"
import type { Lahan } from "./lahan.ts"
import { zebra } from "./selasar.ts"

/** Pohon data yang diganti (titiknya), dan penggantinya menurut citra 2024. */
export const BUANG_BARAT_DAYA: ReadonlyArray<Xy> = [[-121.1, -131.2], [-134.9, -131.2], [-117.9, -155.9], [-144.6, -204.8], [-128.3, -198.7], [-110.7, -195.4], [-96.6, -189.5]]
export const POHON_BARAT_DAYA: ReadonlyArray<readonly [number, number, number, number, string, number?]> = [
  [-121.6, -156.6, 10.4, 12.5, "flamboyan", 0], [-136, -133.4, 4.4, 11, "rindang", 4], [-149, -209.6, 4.6, 11, "rindang", 0], [-139.6, -208.4, 4.8, 12, "rindang", 5], [-130, -202.6, 5.2, 13, "rindang", 1], [-114.4, -194.6, 6.2, 15, "rindang", 2], [-99, -191.6, 6.4, 15, "rindang", 4], [-119.4, -211, 5.6, 13, "rindang", 0]
]
const putih: Cat = { b: B.polos, w: 0xe2e2dc, k: 0.4, r: 0.7 }, seng: Cat = { b: B.spandek, w: 0xd9dad6, k: 0.5, r: 0.8 }, plester: Cat = { b: B.plester, w: 0xe2dfd4, k: 0.5 }, garis: Cat = { b: B.polos, w: 0xd6d3c9, k: 0.7, r: 0.95 }

export function sudutBaratDaya(l: Lahan) {
  const t = l.di(0, 0, 0, 0), j = t.kulit, Z = (x: number, y: number) => l.z(x, y)
  // the long white canopy over the parked motorcycles; the roof follows the slope of the lane in steps
  for (let i = 0; i < 7; i++) {
    const y1 = -180 - i * 6, y0 = y1 - 5.9, z = Math.max(Z(-179.4, y0), Z(-179.4, y1)) + 2.35
    j.bidang([[-181.1, y0, z + 0.24], [-177.9, y0, z], [-177.9, y1, z], [-181.1, y1, z + 0.24]], seng); j.bidang([[-181.1, y1, z + 0.18], [-177.9, y1, z - 0.06], [-177.9, y0, z - 0.06], [-181.1, y0, z + 0.18]], seng)
    for (const y of [y0 + 0.2, y1 - 0.2]) { j.silinder(-180.8, y, Z(-180.8, y) - 0.2, z + 0.2, 0.05, 0.05, 10, putih, false); j.balok([-180.8, y, z + 0.14], [-177.95, y, z - 0.07], 0.06, 0.1, putih, true); t.rinci.balok([-180.8, y, z - 0.55], [-179.9, y, z + 0.08], 0.05, 0.05, putih, true) }
  }
  for (let y = -181; y > -221; y -= 0.95) l.garis([[-180.6, y], [-178.2, y]], 0.05, garis, null, { lapis: "beton" })
  // the small booth at the head of the lane
  { const z = Z(-179.8, -170); l.di(-179.8, -170.2, 0, z); t.pelat([[-1.2, -1.2], [1.2, -1.2], [1.2, 1.2], [-1.2, 1.2]], 2.45, 2.6, { b: B.dak, w: 0xc9c7bf, k: 0.5 }, putih, plester); t.tiapSisi([[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]], (L, i) => t.dinding(0, L, -0.3, 2.45, plester, i === 3 ? [{ a: 0.5, b: 1.3, z0: 0, z1: 2.05, d: 0.08, pintu: { b: B.papan, w: 0x5b6a70, k: 0.3 } }] : [{ a: 0.3, b: L - 0.3, z0: 1, z1: 2, d: 0.08, kaca: { w: 0x94a09c }, kusen: { cat: putih, l: 0.06, kolom: 2 } }])); l.di(0, 0, 0, 0) }
  zebra(l, -181.4, -163.4, 0, 5.4, 4)
  // the little chequered plaza with its white bench wall, open to the north
  const cx = -208.6, cy = -119.6, z = Z(cx, cy + 4) + 0.12
  for (let i = -5; i < 5; i++) for (let k = -5; k < 6; k++) { const x = cx + i * 0.8, y = cy + k * 0.8; if (Math.hypot(Math.max(0, Math.abs(x + 0.4 - cx) - 0), Math.min(0, y + 0.4 - cy)) > 3.9) continue; j.kotak(x, y, z - 0.4, x + 0.8, y + 0.8, z + 0.05, { b: B.andesit, w: (i + k) % 2 ? 0x55534f : 0xb9b5aa, k: 0.5 }, "k") }
  const lengkung = (r: number, n = 20): Array<Xy> => [[cx - r, cy + 4.9], ...Array.from({ length: n + 1 }, (_, i): Xy => { const g = Math.PI + (Math.PI * i) / n; return [cx + r * Math.cos(g), cy + r * Math.sin(g)] }), [cx + r, cy + 4.9]]
  for (const [r0, r1, h] of [[4.1, 4.7, 0.48], [4.7, 5.05, 1.05]] as const) { const p = lengkung(r0), q = lengkung(r1); for (let i = 0; i + 1 < p.length; i++) { const a = p[i]!, b = p[i + 1]!, c = q[i + 1]!, d = q[i]!; j.bidang([[d[0], d[1], z + h], [c[0], c[1], z + h], [b[0], b[1], z + h], [a[0], a[1], z + h]], plester); j.bidang([[b[0], b[1], z - 0.4], [a[0], a[1], z - 0.4], [a[0], a[1], z + h], [b[0], b[1], z + h]], plester); j.bidang([[d[0], d[1], z - 0.4], [c[0], c[1], z - 0.4], [c[0], c[1], z + h], [d[0], d[1], z + h]], plester) }; for (const s of [0, p.length - 1]) { const a = p[s]!, d = q[s]!; j.kotak(Math.min(a[0], d[0]), a[1] - 0.01, z - 0.4, Math.max(a[0], d[0]), a[1] + 0.03, z + h, plester, "k") } }
  for (const s of [-1, 1]) { j.kotak(cx + s * 5.6 - 0.35, cy + 4.6, z - 0.4, cx + s * 5.6 + 0.35, cy + 5.3, z + 1.5, plester, "k"); j.silinder(cx + s * 5.6, cy + 4.95, z + 1.5, z + 1.75, 0.18, 0.28, 16, { b: B.polos, w: 0xf2efe2, k: 0.1, e: 0.8 }) }
}
