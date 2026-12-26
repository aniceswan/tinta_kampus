/** Air di lereng Jatinangor: kali-kali kecil yang turun di dasar lembahnya, dan danau yang mukanya rata (tapak.py). */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, type Cat, type V3 } from "../gedung/tukang.ts"
import { KISI } from "../medan.ts"
import { sepanjang } from "./garis.ts"
import type { Petak } from "./umum.ts"

const airKali: Cat = { b: B.polos, w: 0x5c5a3c, k: 0.75 }, airDanau: Cat = { b: B.polos, w: 0x47563f, k: 0.75 }, beton: Cat = { b: B.beton, w: 0x8a867c, k: 0.75 }, batu: Cat = { b: B.batualam, w: 0x6f6b60, k: 0.7 }

export function sungai(ambil: Petak) {
  const a = seeded(77), tanah = ambil(0, 0).tanah, didalam = (x: number, y: number) => x > KISI.x0 + 2 && x < KISI.x1 - 2 && y > KISI.y0 + 2 && y < KISI.y1 - 2
  for (const { w, p } of tanah.kali) {
    const irisan = p.map(([x, y, z], i) => {
      const A = p[Math.max(0, i - 1)]!, C = p[Math.min(p.length - 1, i + 1)]!, L = Math.hypot(C[0] - A[0], C[1] - A[1]) || 1
      return { x, y, z, c: -(C[1] - A[1]) / L, d: (C[0] - A[0]) / L }
    })
    for (let i = 0; i + 1 < irisan.length; i++) {
      const A = irisan[i]!, C = irisan[i + 1]!
      if (!didalam(A.x, A.y) || !didalam(C.x, C.y) || tanah.lapisDi((A.x + C.x) / 2, (A.y + C.y) / 2) !== "lubang") continue
      const l = ambil(A.x, A.y), j = l.t.kulit, P = (q: typeof A, e: number, z: number): V3 => [q.x + q.c * e, q.y + q.d * e, q.z + z], b = w / 2 + 0.9
      l.di(0, 0, 0, 0); l.air.di(0, 0)
      l.air.bidang([P(A, b, 0.12), P(A, -b, 0.12), P(C, -b, 0.12), P(C, b, 0.12)], airKali)
      for (let n = 0; n < 2; n++) if (a() < 0.45) {
        const Q = P(A, (a() - 0.5) * w, -0.2), u = 0.2 + a() * 0.45, f = a() * 6
        j.kisi([0, 0.35, 0.7, 1].map((h) => Array.from({ length: 9 }, (_, q): V3 => { const g = f + (q / 8) * Math.PI * 2, r = u * Math.sqrt(Math.max(0.001, 1 - h * h)) * (0.86 + 0.14 * Math.sin((q % 8) * 2.3 + f)); return [Q[0] + Math.cos(g) * r * 1.25, Q[1] + Math.sin(g) * r, Q[2] + h * u * 0.8] })), batu)
      }
    }
  }
  // the gutters beside the roads: an open concrete channel that follows the slope
  for (const g of tanah.selokan) sepanjang(g, 3, (x, y, h) => {
    if (!didalam(x, y) || tanah.lapisDi(x, y) !== "lubang") return
    const c = Math.cos(h) * 1.52, s = Math.sin(h) * 1.52, u = -Math.sin(h) * 0.52, v = Math.cos(h) * 0.52, z = (k: number, e: number) => tanah.medan.tinggi(x + c * k + u * e, y + s * k + v * e), l = ambil(x, y), j = l.t.kulit
    l.di(0, 0, 0, 0)
    const P = (k: number, e: number, d: number): V3 => [x + c * k + u * e, y + s * k + v * e, z(k, e) + d]
    j.bidang([P(-1, -1, -0.26), P(1, -1, -0.26), P(1, 1, -0.26), P(-1, 1, -0.26)], beton)
    j.bidang([P(1, -1, -0.27), P(-1, -1, -0.27), P(-1, -1, 0.14), P(1, -1, 0.14)], beton); j.bidang([P(-1, 1, -0.27), P(1, 1, -0.27), P(1, 1, 0.14), P(-1, 1, 0.14)], beton)
    for (const e of [-1, 1]) j.balok(P(-1, e * 1.08, 0.08), P(1, e * 1.08, 0.08), 0.12, 0.14, beton, true)
  })
  for (const { z, p } of tanah.danau) {
    // the surface reaches a little under the bank, so that the ground itself draws the shore; cut in squares for the light and the culling
    const S = 12, tepi = p.map((q, i): Xy => { const r = p[(i + p.length - 1) % p.length]!, s = p[(i + 1) % p.length]!, L = Math.hypot(s[0] - r[0], s[1] - r[1]) || 1, luas = p.reduce((t, u, k) => { const v = p[(k + 1) % p.length]!; return t + u[0] * v[1] - v[0] * u[1] }, 0), e = luas > 0 ? 1.6 : -1.6; return [q[0] + ((s[1] - r[1]) / L) * e, q[1] - ((s[0] - r[0]) / L) * e] })
    const xs = tepi.map((q) => q[0]), ys = tepi.map((q) => q[1])
    for (let x = Math.floor(Math.min(...xs) / S) * S; x < Math.max(...xs); x += S) for (let y = Math.floor(Math.min(...ys) / S) * S; y < Math.max(...ys); y += S) {
      if (!didalam(x + S / 2, y + S / 2)) continue
      const l = ambil(x + S / 2, y + S / 2)
      l.di(0, 0, 0, 0); l.air.di(0, 0)
      for (const q of irisKotak(tepi, x, y, S)) { l.air.bidang(q.map(([u, v]): V3 => [u, v, z]), airDanau) }
    }
  }
}

/** Bagian segi banyak di dalam satu kotak, sebagai pita-pita mendatar yang cembung. */
function irisKotak(p: ReadonlyArray<Xy>, x0: number, y0: number, S: number): Array<Array<Xy>> {
  const out: Array<Array<Xy>> = [], N = 8, h = S / N
  const potong = (y: number) => {
    const x: Array<number> = []
    p.forEach((a, i) => { const b = p[(i + 1) % p.length]!; if (a[1] > y !== b[1] > y) x.push(a[0] + ((y - a[1]) / (b[1] - a[1])) * (b[0] - a[0])) })
    return x.sort((a, b) => a - b)
  }
  const jepit = (x: number) => Math.min(x0 + S, Math.max(x0, x))
  for (let k = 0; k < N; k++) {
    const ya = y0 + k * h, a = potong(ya + 1e-4), b = potong(ya + h - 1e-4), m = potong(ya + h / 2)
    for (let i = 0; i + 1 < m.length; i += 2) {
      const sama = a.length === m.length && b.length === m.length, A = [jepit(sama ? a[i]! : m[i]!), jepit(sama ? a[i + 1]! : m[i + 1]!)], C = [jepit(sama ? b[i]! : m[i]!), jepit(sama ? b[i + 1]! : m[i + 1]!)]
      if (A[1]! - A[0]! + C[1]! - C[0]! > 0.05) out.push([[A[0]!, ya], [A[1]!, ya], [C[1]!, ya + h], [C[0]!, ya + h]])
    }
  }
  return out
}
