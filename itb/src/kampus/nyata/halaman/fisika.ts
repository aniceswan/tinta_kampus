/**
 * Halaman Fisika: aspal Jalan III yang sampai ke kaki gedung, parkir motor berlumut di muka pintu serong, petak pagar di
 * depan serambi utara, hanjuang di kaki papan nama, dan kebun di halaman dalamnya.
 *
 * Letaknya dari ortofoto 2016/17 dan tiga foto berkamera terhitung; susunan tanaman di halaman dalam dikarang.
 * Bingkai (u, v) sama dengan gedung/fisika.ts.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, type Cat } from "../gedung/tukang.ts"
import type { Lahan } from "./lahan.ts"
import { rambu } from "./poros.ts"
import { zebra } from "./selasar.ts"

const C = Math.cos(0.028), S = Math.sin(0.028), P = (u: number, v: number): Xy => [-120 + u * C - v * S, -15 + u * S + v * C]
const putih: Cat = { b: B.beton, w: 0xd6d3c8, k: 0.5 }, garis: Cat = { b: B.polos, w: 0xd6d3c9, k: 0.6, r: 0.95 }
const PAGAR = [0x3f6829, 0x4d7a32, 0x5e8c3d], HANJUANG = [0x7a2f35, 0x8f4038, 0x6a2a30, 0x94573f]

/** Pohon lama di petak ini diganti: baris berdaun lebar di utara Jalan III, satu pohon tua di sudut, kebun halaman dalam. */
export const TATA_ULANG_FISIKA: ReadonlyArray<readonly [number, number, number, number]> = [[-187.5, -50, -80.5, 10], [-187.5, 10, -128.5, 30]]
export const POHON_FISIKA: ReadonlyArray<readonly [number, number, number, number, string, number?]> = [
  [-180.4, 23.4, 10.4, 21, "rindang", 0], [-177.4, 18.1, 1.7, 9, "jamuju", 1], [-172, 19.2, 3.1, 20, "jamuju", 0], [-164.2, 18.9, 3, 19, "jamuju", 2], [-158.2, 19.4, 3, 21, "jamuju", 3], [-151.8, 18.9, 3.2, 22, "jamuju", 1], [-146.2, 19.2, 2.9, 20, "jamuju", 4], [-138.8, 19.4, 3.3, 23, "jamuju", 0], [-132.3, 19.4, 3, 22, "jamuju", 5],
  [-120.6, -18.6, 2.8, 8, "kecil", 1], [-119, -24, 3.5, 9.5, "rindang", 4], [-107.5, -18.5, 2.6, 6.5, "kecil", 2], [-101, -24, 3.8, 10, "rindang", 1], [-139, -23.3, 2, 6, "kecil", 0],
  [-143, -47.6, 2, 6, "kecil", 3], [-108, -48.4, 4.3, 11, "rindang", 2], [-87, -46.4, 3, 8, "kecil", 1]
]

export function halamanFisika(l: Lahan) {
  const a = seeded(1229), t = l.di(0, 0, 0, 0), z = (u: number, v: number) => l.z(...P(u, v))
  // the hedge bed before the gallery: white kerb, clipped hedge, looser shrubs behind it
  const tepi: ReadonlyArray<Xy> = [[-16.2, 17.9], [-16.2, 22.3], [32.6, 21.2], [32.6, 17.9]]
  for (let i = 0; i < 3; i++) { const p = tepi[i]!, q = tepi[i + 1]!, n = Math.max(1, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3)); for (let k = 0; k < n; k++) { const f = (s: number): Xy => [p[0] + ((q[0] - p[0]) * s) / n, p[1] + ((q[1] - p[1]) * s) / n], b = f(k), c = f(k + 1), [bx, by] = P(...b), [cx, cy] = P(...c); t.kulit.balok([bx, by, z(...b) + 0.02], [cx, cy, z(...c) + 0.02], 0.13, 0.3, putih, true) } }
  t.pagar(a, [[-15, 21.6], [0, 21.3], [16, 20.9], [31.6, 20.5]].map(([u, v]) => { const [x, y] = P(u!, v!); return [x, y, z(u!, v!)] }), 0.75, 0.62, PAGAR)
  for (let u = -15; u < 32; u += 1.15) { const v = 18.7 + a() * 1.1, [x, y] = P(u + a() * 0.6, v); t.perdu(a, x, y, z(u, v), 0.42 + a() * 0.25, 0.55 + a() * 0.5, a() < 0.6 ? PAGAR : [0x6b9440, 0x7ba44a], { jenis: a() < 0.45 ? "lebar" : "lonjong" }) }
  // the round bush at the corner of the bed
  for (const [u, v, r0, h] of [[-14.9, 20.2, 1.5, 3], [-13.7, 19.2, 1.35, 2.6], [-15.6, 18.9, 1.1, 2.1]] as const) { const [x, y] = P(u, v); t.perdu(a, x, y, z(u, v), r0, h, [0x5f8f34, 0x72a33f, 0x86b64d], { jenis: "lonjong", pucuk: [0xa4c95f] }) }
  // red-leaved ti plants along the stone plinth, a philodendron at the corner
  for (const v of [22.7, 23.2, 24.6, 25, 25.9, 26.3]) { const [x, y] = P(-21.55 + a() * 0.2, v); t.roset(a, x, y, z(-21.5, v), { n: 12, l: 0.8, lebar: 0.05, tegak: [0.1, 0.8], lengkung: 0.6, w: HANJUANG, batang: 0.45 }) }
  { const [x, y] = P(-21.4, 27.5); t.roset(a, x, y, z(-21.4, 27.5), { n: 16, l: 0.95, lebar: 0.1, tegak: [0.2, 1.15], lengkung: 0.9, w: [0x4d8530, 0x5f993a, 0x3f7027] }) }
  { const [x, y] = P(-18.7, 23); rambu(l, x, y, 0.35, "larangparkir"); l.di(0, 0, 0, 0) }
  // white line, zebra and the mossy apron for motorcycles before the chamfered door
  l.garis([[-171.2, 14.6], [-176.8, 13.9], [-179.6, 14.6]], 0.12, garis, null, { lapis: "aspal" }); zebra(l, -183, 14.3, 0, 4.2, 2.9)
  const muka: ReadonlyArray<Xy> = [[-54.9, 24.6], [-54.6, 28.1], [-58, 28.1], [-62.2, 26.2], [-64.1, 22.6], [-64.3, 18.4]]
  for (let i = 1; i + 1 < muka.length; i++) { const [bx, by] = P(...muka[i]!), [cx, cy] = P(...muka[i + 1]!); t.kulit.balok([bx, by, l.z(bx, by) - 0.04], [cx, cy, l.z(cx, cy) - 0.04], 0.16, 0.2, { b: B.beton, w: 0xa9a48f, k: 0.75 }, true) }
  l.rona(...P(-60, 23.4), 3.2, 3.2, 0x77765f, 0x4f5c2e, { kuat: 0.6 })
  // the inner garden: beds along the edges of the lawn, stepping stones, a little pond
  for (const [u, v] of [[4, -11], [7, -11.1], [10, -10.9], [13.4, -11], [21.2, -5], [21.3, -8], [20.9, -2], [5, -1.7], [9.5, -1.7], [3.6, -6]] as const) { const [x, y] = P(u, v); t.perdu(a, x, y, z(u, v), 0.6, 0.7 + a() * 0.4, a() < 0.5 ? PAGAR : [0xb7b04a, 0xc8bf55, 0x9aa23f], { jenis: a() < 0.5 ? "lebar" : "lonjong" }) }
  for (let i = 0; i < 9; i++) { const [x, y] = P(5 + i * 1.25, -6.4 + Math.sin(i * 0.8) * 0.8); t.kulit.silinder(x, y, l.z(x, y) - 0.05, l.z(x, y) + 0.035, 0.36, 0.34, 9, { b: B.batubelah, w: 0x8a857a, k: 0.5 }) }
}
