/** Kali Brantas di sisi timur laut kampus: tebing batu yang curam, air cokelat kehijauan, dan batu-batu di alirannya. */
import { OSM_CAMPUS } from "../../data/osm.ts"
import { seeded } from "../../geo.ts"
import { B, type Cat, type V3 } from "../gedung/tukang.ts"
import { geser, sepanjang } from "./garis.ts"
import type { Petak } from "./umum.ts"

export function sungai(ambil: Petak) {
  const tebing: Cat = { b: B.batukali, w: 0x6c6658, k: 0.8 }, tanah: Cat = { b: B.tanah, w: 0x5b4c39, k: 0.7 }, batu: Cat = { b: B.batualam, w: 0x6f6b60, k: 0.7 }, a = seeded(77), J = 5
  for (const r of OSM_CAMPUS.rivers) {
    const w = 5.4, p: Array<readonly [number, number, number]> = [], kiri = geser(r.p, 0)
    sepanjang(kiri, J, (x, y, g) => { p.push([x, y, g]) }, 0)
    let muka = Infinity
    // the water only ever goes down, and stays below both banks
    const irisan = p.map(([x, y, g]) => {
      const l = ambil(x, y), c = -Math.sin(g), d = Math.cos(g), tepi = [-1, 1].map((s) => l.medan(x + c * s * (w + 0.4), y + d * s * (w + 0.4))) as [number, number]
      muka = Math.min(muka, Math.min(...tepi) - 1.5)
      return { x, y, c, d, tepi, muka }
    })
    for (let i = 0; i + 1 < irisan.length; i++) {
      const A = irisan[i]!, C = irisan[i + 1]!
      if (Math.abs(A.x) > 548 || Math.abs(A.y) > 608) continue
      const l = ambil(A.x, A.y), j = l.t.kulit, P = (q: typeof A, e: number, z: number): V3 => [q.x + q.c * e, q.y + q.d * e, z]
      l.di(0, 0, 0, 0); l.air.di(0, 0)
      for (const s of [-1, 1] as const) {
        const k = s < 0 ? 0 : 1, atas = (q: typeof A) => q.tepi[k] + 0.12, e = w + 0.9, m = w - 1.1, b = w - 2.4, sisi = (p0: V3, p1: V3, p2: V3, p3: V3, c: Cat) => j.bidang(s > 0 ? [p1, p0, p3, p2] : [p0, p1, p2, p3], c)
        sisi(P(C, s * m, C.muka + 0.35), P(A, s * m, A.muka + 0.35), P(A, s * e, atas(A)), P(C, s * e, atas(C)), tebing)
        sisi(P(C, s * b, C.muka - 0.5), P(A, s * b, A.muka - 0.5), P(A, s * m, A.muka + 0.35), P(C, s * m, C.muka + 0.35), tanah)
      }
      j.bidang([P(A, w, A.muka - 0.6), P(A, -w, A.muka - 0.6), P(C, -w, C.muka - 0.6), P(C, w, C.muka - 0.6)], { ...tanah, w: 0x4b4231 })
      l.air.bidang([P(A, w - 0.8, A.muka), P(A, -w + 0.8, A.muka), P(C, -w + 0.8, C.muka), P(C, w - 0.8, C.muka)], { b: B.polos, w: 0x5c5a3c, k: 0.75 })
      for (let n = 0; n < 2; n++) if (a() < 0.6) {
        const e = (a() < 0.5 ? -1 : 1) * (w - 1.2 - a() * a() * w), u = 0.35 + a() * 0.75, f = a() * 6, Q = P(A, e, A.muka - 0.3)
        j.kisi([0, 0.35, 0.7, 1].map((h) => Array.from({ length: 10 }, (_, q): V3 => { const g = f + (q / 9) * Math.PI * 2, rr = u * Math.sqrt(Math.max(0.001, 1 - h * h)) * (0.86 + 0.14 * Math.sin((q % 9) * 2.3 + f)); return [Q[0] + Math.cos(g) * rr * 1.25, Q[1] + Math.sin(g) * rr, Q[2] + h * u * 0.8] })), batu)
      }
    }
  }
}
