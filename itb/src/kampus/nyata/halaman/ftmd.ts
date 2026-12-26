/**
 * Teras FTMD: kanopi bersegi dari baja dan kaca biru di atas panggung kayu, huruf besar "FT MD" di depannya, pelataran
 * andesit yang diapit tembok rendah, dan dek kayu di bawah pohon. Bentuknya dari foto (A2613-ITB-Teras_FTMD, 2025).
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, type Cat, type V3 } from "../gedung/tukang.ts"
import { tulis } from "../huruf.ts"
import type { Lahan } from "./lahan.ts"

const baja: Cat = { b: B.polos, w: 0x59636c, k: 0.25, r: 0.75, m: 0.2 }, kaca: Cat = { b: B.polos, w: 0x081433, k: 0.05, r: 0.12, m: 0.1 }, terang: Cat = { b: B.polos, w: 0x1c4fc4, k: 0.05, r: 0.1, e: 0.2 }, langit: Cat = { b: B.polos, w: 0x39a9ea, k: 0.05, r: 0.15, e: 0.35 }
const dek: Cat = { b: B.papan, w: 0x3d322c, k: 0.5 }, bilah: Cat = { b: B.papan, w: 0x2a2422, k: 0.4 }, andesit: Cat = { b: B.andesit, w: 0x5f5c58, k: 0.45 }
/** Tinggi panggung di atas tanah. */
const D = 0.62
const PANGGUNG = { x0: -182.2, x1: -167.4, y0: 158.7, y1: 166.1 } as const, DEK2 = { x0: -166.6, x1: -158.2, y0: 167, y1: 172.6, h: 0.32 } as const
export function lantaiFtmd(tanah: { readonly medan: { tinggi(x: number, y: number): number } }) {
  return (x: number, y: number): number | null => {
    const P = PANGGUNG, E = DEK2, z = () => tanah.medan.tinggi(-170, 162)
    if (x > P.x0 && x < P.x1 && y > P.y0 && y < P.y1) return z() + D
    if (x >= P.x1 && x < P.x1 + 1.2 && y > 160.9 && y < 164.5) return z() + D - Math.ceil((x - P.x1) / 0.4) * (D / 4)
    if (x > E.x0 && x < E.x1 && y > E.y0 && y < E.y1) return z() + E.h
    return null
  }
}

export function terasFtmd(l: Lahan) {
  const a = seeded(71), t = l.t, j = t.kulit, z = l.tanah.medan.tinggi(-170, 162)
  l.di(0, 0, 0, z)
  // ------------------------------------------------ the canopy: a portal that widens upwards, front and back
  type Portal = { readonly A: V3; readonly E: V3; readonly C: V3; readonly F: V3; readonly P: V3; readonly Q: V3 }
  const portal = (x: number, maju: number, selatan: number, utara: number): Portal => ({ A: [x, 159.8, D], E: [x, 165.1, D], C: [x + maju, 157.2, selatan], F: [x + maju, 167.2, utara], P: [x + maju * 0.3, 160.8, D + 3.05], Q: [x + maju * 0.3, 164.3, D + 3.05] })
  const depan = portal(-167.7, 0.9, 7.1, 4.75), belakang = portal(-181.8, -0.4, 5.6, 4.3)
  const dua = (p: ReadonlyArray<V3>, c: Cat, d: Cat = c) => { j.bidang(p, c); j.bidang([...p].reverse(), d) }
  const btg = (p: V3, q: V3, s = 0.24) => j.balok(p, q, s, s, baja)
  for (const [k, p] of [depan, belakang].entries()) {
    const { A, E, C, F, P, Q } = p
    for (const [u, v] of [[A, C], [C, F], [F, E]] as const) btg(u, v, 0.27)
    for (const [u, v] of [[A, P], [P, Q], [Q, E], [C, P], [C, Q], [F, Q]] as const) btg(u, v, 0.17)
    dua([A, P, C], kaca); dua([P, Q, C], kaca); dua([Q, F, C], kaca); dua([E, F, Q], kaca)
    // sky light caught in a strip under the top edge
    if (k === 0) { const s = (u: V3, v: V3, f: number): V3 => [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f, u[2] + (v[2] - u[2]) * f], g = 0.03; const a0 = s(C, F, 0.06), b0 = s(C, F, 0.93), a1 = s(a0, Q, 0.1), b1 = s(b0, Q, 0.1); const geser = (v: V3): V3 => [v[0] + g, v[1], v[2]]; j.bidang([geser(a1), geser(b1), geser(b0), geser(a0)], terang) }
  }
  for (const k of ["A", "E", "C", "F", "P", "Q"] as const) btg(depan[k], belakang[k], k === "C" || k === "F" ? 0.24 : 0.15)
  const S = (k: keyof Portal, f: number): V3 => { const p = depan[k], q = belakang[k]; return [p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, p[2] + (q[2] - p[2]) * f] }
  for (let i = 0; i < 4; i++) {
    const f = i / 4, g = (i + 1) / 4
    // the leaning south side is glazed; the roof is dark sheet outside and pale blue glass at the far end inside
    dua([S("A", f), S("C", f), S("C", g), S("A", g)], kaca)
    j.bidang([S("C", g), S("C", f), S("F", f), S("F", g)].reverse(), { b: B.spandek, w: 0x3a3532, k: 0.5, r: 0.9 }); j.bidang([S("C", g), S("C", f), S("F", f), S("F", g)].map(([x, y, h]): V3 => [x, y, h - 0.1]), i < 2 ? kaca : langit)
    if (i > 0) { btg(S("A", f), S("C", f), 0.14); btg(S("C", f), S("F", f), 0.14); btg(S("F", f), S("E", f), 0.14); btg(S("A", f), S("P", f), 0.09); btg(S("Q", f), S("E", f), 0.09); btg(S("P", f), S("Q", f), 0.09) }
  }
  // the north side: long dark slats run down to a lower lean-to on thin posts
  for (let i = 0; i < 9; i++) { const f = (i + 0.6) / 9, p = (k: 0 | 1): V3 => { const F = k ? S("F", 0.96) : S("F", 0.03), E = k ? S("E", 0.96) : S("E", 0.03); return [F[0] + (E[0] - F[0]) * f, F[1] + (E[1] - F[1]) * f + 0.05, F[2] + (E[2] - F[2]) * f] }; j.balok(p(0), p(1), 0.22, 0.045, bilah) }
  for (let i = 0; i < 13; i++) { const f = i / 12, y = 166 + f * 6, h = 4.05 - f * 1.6; j.balok([-168.6, y, h], [-181, y, h - 0.15], 0.3, 0.05, bilah) }
  for (const x of [-169, -173, -177, -180.8]) { j.balok([x, 165.6, 4.0], [x, 172.2, 2.3], 0.1, 0.16, bilah); j.kotak(x - 0.07, 171.7, 0, x + 0.07, 171.84, 2.42, { ...baja, w: 0x4a5056 }) }

  // ------------------------------------------------ the platform, its steps, and what stands on it
  const P = PANGGUNG
  j.poligon([[P.x0, P.y0], [P.x1, P.y0], [P.x1, P.y1], [P.x0, P.y1]], D, dek); t.tembok([[P.x0, P.y0], [P.x1, P.y0], [P.x1, P.y1], [P.x0, P.y1]], -0.2, D, dek)
  for (let i = 0; i < 3; i++) j.kotak(P.x1 + i * 0.4 - 0.05, 160.9, -0.2, P.x1 + (i + 1) * 0.4, 164.5, D * (1 - (i + 1) / 4), andesit)
  for (const [y0, y1] of [[159.95, 160.45], [164.45, 164.95]] as const) for (const x of [-176.4, -172.6]) { j.kotak(x, y0, D, x + 3.2, y1, D + 0.44, { b: B.beton, w: 0xc9c6bd, k: 0.35 }); j.kotak(x - 0.04, y0 - 0.04, D + 0.44, x + 3.24, y1 + 0.04, D + 0.5, dek) }
  j.silinder(-179.6, 162.5, D, D + 0.35, 0.34, 0.4, 14, { b: B.polos, w: 0x2a2a2b, k: 0.3, r: 0.8 }); for (let i = 0; i < 5; i++) t.juntai(a, -179.6, 162.5, D + 0.62 + i * 0.32, 0.46 - i * 0.075, 0.14, 0.12, 14, [0x35552d, 0x416536], 0, "pinus")
  l.terang(-172, 162.4, 3.4, 9, 0.9, 0xfff0d8); l.terang(-178, 162.4, 3.2, 8, 0.8, 0xfff0d8)

  // ------------------------------------------------ the forecourt between two low walls
  const lantai: ReadonlyArray<Xy> = [[P.x1, 158.2], [-163.7, 158.2], [-157.2, 157.1], [-157.2, 167.6], [-163.4, 166.4], [P.x1, 166.4]]
  l.hampar(lantai, andesit, { dz: 0.07, lapis: "beton", ke: t.kulit }); l.di(0, 0, 0, z)
  const dinding: Cat = { b: B.beton, w: 0xaaa596, k: 0.75 }
  for (const [p, q] of [[[-163.9, 158], [-157, 156.9]], [[-163.6, 166.6], [-157, 167.8]]] as const) { j.balok([p[0], p[1], 0.14], [q[0], q[1], 0.14], 0.3, 0.68, dinding); j.balok([p[0], p[1], 0.5], [q[0], q[1], 0.5], 0.36, 0.05, { ...dinding, w: 0xbab5a6 }) }
  j.balok([-157.15, 157, 0.02], [-157.15, 167.7, 0.02], 0.2, 0.2, dinding)
  // four letters on dark stone blocks, facing the road
  const huruf: Cat = { b: B.polos, w: 0xe4e2da, k: 0.4, r: 0.8 }
  for (const [c, x, y] of [["F", -163.2, 158.85], ["T", -163.1, 160.55], ["M", -163.1, 164.5], ["D", -163.9, 166.75]] as const) t.dalam(x, y, Math.PI / 2, 0, () => { j.kotak(-0.38, -0.3, -0.1, 0.38, 0.3, 0.5, { b: B.andesit, w: 0x4a4745, k: 0.45 }); tulis(j, c, 0, 0.5, 1.6, huruf, { rata: "tengah", tebal: 0.34, y: -0.17 }) })
  for (const [x, y] of [[-162.2, 157.9], [-158.6, 166.9], [-161.8, 166.4]] as const) { t.rinci.kotak(x - 0.09, y - 0.07, 0.56, x + 0.09, y + 0.07, 0.72, { b: B.polos, w: 0x1c1d1f, k: 0.2 }, ""); l.terang(x, y, 0.8, 3.5, 0.5) }

  // ------------------------------------------------ the timber deck under the trees, its long benches; beds and a low rail
  const E = DEK2
  j.poligon([[E.x0, E.y0], [E.x1, E.y0], [E.x1, E.y1], [E.x0, E.y1]], E.h, dek); t.tembok([[E.x0, E.y0], [E.x1, E.y0], [E.x1, E.y1], [E.x0, E.y1]], -0.2, E.h, dek)
  for (const [x, y, p] of [[-162.4, 169.2, 3.4], [-162.4, 171.4, 3.4]] as const) { j.kotak(x - p / 2, y - 0.24, E.h + 0.42, x + p / 2, y + 0.24, E.h + 0.48, bilah, ""); for (const u of [-p / 2 + 0.25, p / 2 - 0.25]) j.kotak(x + u - 0.03, y - 0.2, E.h, x + u + 0.03, y + 0.2, E.h + 0.42, { ...baja, w: 0x2a2d30 }) }
  const rel: Cat = { b: B.polos, w: 0x202426, k: 0.3, r: 0.8, m: 0.2 }
  t.terali([-164.2, 157.4, 0.05], [-181.8, 157.4, 0.05], 0.85, rel, 4, 1.7, 0.022); t.terali([-182.6, 157.6, 0.05], [-182.6, 172.6, 0.05], 0.85, rel, 4, 1.7, 0.022)
  const hijau = [0x4d6d30, 0x5b7c38, 0x3f5c27]
  for (let i = 0; i < 40; i++) { const x = -181.5 + a() * 17, y = 154.6 + a() * 2.4; t.juntai(a, x, y, 0.42, 0.42 + a() * 0.2, 0.4 + a() * 0.4, 0.35, 20, i % 5 === 0 ? [0xa9a53a, 0x8f9a3c] : hijau, 0.02, i % 3 === 0 ? "lebar" : i % 3 === 1 ? "hati" : "semak") }
  for (let i = 0; i < 18; i++) { const x = -180.5 + a() * 12.5, y = 172.9 + a() * 1.6; t.juntai(a, x, y, 0.4, 0.42, 0.4 + a() * 0.3, 0.3, 20, hijau, 0.03, i % 2 ? "hati" : "lebar") }
  // spiky pandanus by the entrance
  for (const [x, y, s] of [[-161.2, 155.6, 0.75], [-163.2, 154.6, 1], [-159.6, 155, 0.6]] as const) for (let i = 0; i < 4; i++) t.juntai(a, x + (a() - 0.5) * 0.5, y + (a() - 0.5) * 0.5, 0.35 + i * 0.3 * s, 0.62 * s, 0.42 * s, 0.3 * s, 26, [0x4e7134, 0x5f8540, 0x6c8d45], 0, "bambu")
}
