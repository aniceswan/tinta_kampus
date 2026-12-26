/**
 * Amfiteater di barat Labtek V: selaput putih yang ditarik di antara tiga lengkung pipa rendah (utara, barat, selatan)
 * dan satu lengkung tinggi di sisi timur, menaungi panggung bundar yang lebih rendah dari halamannya. Denahnya dari
 * ortofoto; tinggi lengkungnya dihitung dari foto "A2613-ITB-Amphitheater", yang posisi kameranya dicari kembali.
 */
import type { Xy } from "../../types.ts"
import { B, betonAbu, type Cat, type Tukang, type V3 } from "./tukang.ts"
import { dakBeton } from "./unsur.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
/** Muka tanah di bawah alas bangunan. */
const G = -0.45
const pipaKrem = cat(0xd3c9ae, 0.45, B.polos, 0.7, 0.15), kain = cat(0xecebe4, 0.42, B.polos, 1), kainBawah = cat(0xd8d3c2, 0.35, B.polos, 1), hitam: Cat = { b: B.aspal, w: 0x47433d, k: 0.4 }, teraso: Cat = { b: B.keramik, w: 0xa8977c, k: 0.5 }

/** Panggung bundar yang turun ke tanah: pusat dan jari-jari luarnya (sama dengan lubang di alat-itb/tapak.py). */
export const PANGGUNG = { x: -139.1, y: 76.5, r: 4.55 } as const

interface Lengkung { readonly a: Xy; readonly b: Xy; readonly naik: number; readonly keluar: number }
const A: Xy = [-135.1, 85.9], NW: Xy = [-143.9, 81.5], SW: Xy = [-143.6, 73.6], D: Xy = [-135, 69.6]
const RENDAH: ReadonlyArray<Lengkung> = [{ a: A, b: NW, naik: 2.6, keluar: 1.7 }, { a: NW, b: SW, naik: 2.4, keluar: 0.15 }, { a: SW, b: D, naik: 2.55, keluar: 1.6 }]
const TINGGI: Lengkung = { a: A, b: D, naik: 4.15, keluar: -0.95 }
const KAKI = 0.12

/** Titik pada lengkung: lebih penuh daripada parabola di kakinya, condong ke luar. */
function pada(l: Lengkung, u: number): V3 {
  const dx = l.b[0] - l.a[0], dy = l.b[1] - l.a[1], p = Math.hypot(dx, dy), q = 4 * u * (1 - u), f = Math.pow(q, 0.62)
  // outward is to the right of the walk from north round by west to south
  return [l.a[0] + dx * u + (dy / p) * l.keluar * q, l.a[1] + dy * u - (dx / p) * l.keluar * q, G + KAKI + l.naik * f]
}
const baratDi = (s: number): V3 => { const w = [0.4, 0.21, 0.39] as const; let t = s; for (let i = 0; i < 3; i++) { if (t <= w[i]! || i === 2) return pada(RENDAH[i]!, Math.min(1, t / w[i]!)); t -= w[i]! } return pada(RENDAH[2]!, 1) }

export function amfiteater(t: Tukang) {
  t.di(0, 0, 0)
  // ------------------------------------------------ the membrane
  const ns = 60, nv = 14, baris: Array<Array<V3>> = []
  for (let k = 0; k <= nv; k++) {
    const v = k / nv, r: Array<V3> = []
    for (let i = 0; i <= ns; i++) {
      const s = i / ns, w = baratDi(s), e = pada(TINGGI, s), gembung = 1.15 * Math.pow(Math.sin(Math.PI * s), 0.8) * 4 * v * (1 - v)
      // near the low arches the cloth sets off almost level, then climbs
      const h = v * v * (3 - 2 * v) * 0.45 + v * 0.55
      r.push([w[0] + (e[0] - w[0]) * v, w[1] + (e[1] - w[1]) * v, w[2] + (e[2] - w[2]) * h + gembung])
    }
    baris.push(r)
  }
  t.kulit.kisi(baris, kain); t.kulit.kisi(baris.map((r) => r.map(([x, y, z]): V3 => [x, y, z - 0.025])), kainBawah, true)
  // welded seams fan from the west to the tall arch; a hem runs along every edge
  for (let i = 4; i < ns; i += 4) t.rinci.pipa(baris.map((r) => { const q = r[i]!; return [q[0], q[1], q[2] + 0.004] as V3 }), 0.018, 3, cat(0xcfcdc3, 0.5, B.polos))
  const pipa = (l: Lengkung, r: number) => {
    const p = Array.from({ length: 25 }, (_, i): V3 => { const q = pada(l, i / 24); return [q[0], q[1], q[2] - 0.13] }); t.kulit.pipa([[l.a[0], l.a[1], G - 0.05], ...p.slice(1, -1), [l.b[0], l.b[1], G - 0.05]], r, 10, pipaKrem)
    // the cloth is laced to the pipe
    for (let i = 1; i < 44; i++) { const a = pada(l, i / 44); t.rinci.balok([a[0], a[1], a[2] - 0.13], [a[0], a[1], a[2] + 0.01], 0.03, 0.03, cat(0x6f6a60, 0.4, B.polos, 0.7, 0.3), false) }
  }
  for (const l of RENDAH) pipa(l, 0.085)
  pipa(TINGGI, 0.105)
  for (const [x, y] of [A, NW, SW, D]) { t.kulit.kotak(x - 0.3, y - 0.3, G - 0.3, x + 0.3, y + 0.3, G + 0.1, dakBeton, "k"); t.rinci.kotak(x - 0.17, y - 0.17, G + 0.1, x + 0.17, y + 0.17, G + 0.125, cat(0x8c8a84, 0.4, B.polos, 0.6, 0.5), "k") }

  // ------------------------------------------------ the floor under it, with the round stage sunk into it
  const lantai: Array<Xy> = [], dalam = (l: Lengkung, u: number, m: number): Xy => { const q = pada(l, u), c = [-138.6, 77.7] as const, d = Math.hypot(q[0] - c[0], q[1] - c[1]); return [q[0] + ((c[0] - q[0]) / d) * m, q[1] + ((c[1] - q[1]) / d) * m] }
  for (const l of RENDAH) for (let i = l === RENDAH[0] ? 1 : 0; i <= 10; i++) lantai.push(dalam(l, Math.min(0.97, i / 10), 0.95))
  lantai.push([-134.25, 70.4], [-134.25, 85.1])
  const { x: px, y: py, r } = PANGGUNG, bundar = (R: number, n = 48): Array<Xy> => Array.from({ length: n }, (_, i): Xy => [px + Math.cos((i / n) * Math.PI * 2) * R, py + Math.sin((i / n) * Math.PI * 2) * R])
  const zL = G + 0.1; t.pelat(lantai, G - 0.7, zL, { b: B.keramik, w: 0x8e8272, k: 0.5 }, betonAbu, null, bundar(r))
  // dark bands from the edge of the stage to the path in the east
  for (let i = -6; i <= 6; i++) { const y = 77.7 + i * 1.2, d = r * r - (y - py) * (y - py), x = d > 0 ? px + Math.sqrt(d) + 0.12 : px + 0.4; t.rinci.kotak(x, y - 0.05, zL, -134.28, y + 0.05, zL + 0.004, cat(0x5a544b, 0.4, B.andesit), "snbtk") }
  const undak: ReadonlyArray<readonly [number, number, number]> = [[r, r - 0.4, zL + 0.12], [r - 0.4, 3.15, zL - 0.24], [3.15, 0, zL - 0.56]]
  undak.forEach(([r0, r1, z], i) => {
    const w = i === 0 ? teraso : { b: B.keramik, w: i === 1 ? 0x9c8566 : 0x8d7657, k: 0.55 }
    if (r1 > 0) t.kulit.cincin(px, py, z, r1, r0, 48, w); else t.kulit.cakram(px, py, z, r0, 48, w)
    const bawah = undak[i + 1]?.[2]; if (bawah !== undefined) t.kulit.busur(px, py, r1, bawah, z, 48, w, 0, Math.PI * 2, true)
  })
  t.kulit.busur(px, py, r, zL - 0.1, zL + 0.12, 48, teraso, 0, Math.PI * 2)
  // black stone walls stand inside the north and south arches; people sit on them
  for (const l of [RENDAH[0]!, RENDAH[2]!]) {
    const m = 11, p = (i: number, d: number) => dalam(l, l === RENDAH[0] ? 0.16 + 0.68 * (i / m) : 0.14 + 0.62 * (i / m), d)
    for (let i = 0; i < m; i++) { const e = 0.006; t.pelat([p(i + e * 4, 0.95), p(i + 1 - e * 4, 0.95), p(i + 1 - e * 4, 1.4), p(i + e * 4, 1.4)], G - 0.2, G + 0.62, cat(0x57524b, 0.45, B.andesit), hitam, null) }
  }
}
