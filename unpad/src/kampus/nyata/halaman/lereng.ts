/** Tanah miring Jatinangor: anak tangga di jalan setapak yang curam, dan tembok penahan batu kali di tepi teras gedung. */
import { OSM_CAMPUS } from "../../data/osm.ts"
import type { Xy } from "../../types.ts"
import { B, type Cat, type V3 } from "../gedung/tukang.ts"
import { HIJAU } from "../lapis.ts"
import type { LapisTanah } from "../tanah.ts"
import type { Lahan } from "./lahan.ts"
import type { Petak } from "./umum.ts"

const KAKI = new Set(["footway", "path", "pedestrian", "steps"]), LUNAK: ReadonlySet<LapisTanah> = new Set(["rumput", "tanah", "serasah"])
const semen: Cat = { b: B.beton, w: 0xa39e92, k: 0.65 }, batu: Cat = { b: B.batukali, w: 0x7f786c, k: 0.55 }, kepala: Cat = { b: B.beton, w: 0x8f8a7f, k: 0.65 }, rumput: Cat = { b: B.rumput, w: HIJAU, k: 0.6 }

/** Jalan setapak yang naik lebih dari 14 cm tiap meter mendapat anak tangga semen; `KAKI` yang landai tetap jalan biasa. */
export function tanggaSetapak(ambil: Petak) {
  const tanah = ambil(0, 0).tanah
  for (const r of OSM_CAMPUS.roads) {
    if (!KAKI.has(r.k)) continue
    const w = Math.max(0.8, Math.min(r.w, 3.2) / 2)
    for (let i = 0; i + 1 < r.p.length; i++) {
      const a = r.p[i]!, b = r.p[i + 1]!, L = Math.hypot(b[0] - a[0], b[1] - a[1]), tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L
      if (L < 1) continue
      for (let s = 0; s + 0.8 < L;) {
        const x = a[0] + tx * s, y = a[1] + ty * s, X = x + tx * 0.8, Y = y + ty * 0.8, z = tanah.medan.tinggi(x, y), naik = (tanah.medan.tinggi(X, Y) - z) / 0.8, l = tanah.lapisDi(x, y)
        if (Math.abs(naik) < 0.14 || Math.abs(naik) > 1.2 || l === "aspal" || l === "lubang" || l === "air" || l === "lapangan" || l === "trek") { s += 0.8; continue }
        // the tread is as deep as the slope allows for a 16 cm riser
        const injak = Math.min(1.1, 0.16 / Math.abs(naik)), h = Math.max(z, tanah.medan.tinggi(x + tx * injak, y + ty * injak)) + 0.05, t = ambil(x, y).di(x, y, Math.atan2(ty, tx), 0)
        t.kulit.kotak(0, -w, h - 0.6, injak + 0.03, w, h, semen)
        s += injak
      }
    }
  }
}

/** Tepi teras gedung yang jatuh atau naik lebih dari semeter ditahan tembok batu kali, tanah di belakangnya diratakan. */
export function penahan(ambil: Petak) {
  const tanah = ambil(0, 0).tanah, S = 2.6, dekat = 4.3, jauh = 7.6
  for (const b of OSM_CAMPUS.buildings) {
    if (!b.c) continue
    const luas = b.p.reduce((s, p, i) => { const q = b.p[(i + 1) % b.p.length]!; return s + p[0] * q[1] - q[0] * p[1] }, 0) / 2
    if (Math.abs(luas) < 200) continue
    b.p.forEach((p0, i) => {
      const q0 = b.p[(i + 1) % b.p.length]!, [p, q] = luas > 0 ? [p0, q0] : [q0, p0], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.floor(L / S)
      if (n < 3) return
      const tx = (q[0] - p[0]) / L, ty = (q[1] - p[1]) / L, di = (s: number, d: number): Xy => [p[0] + tx * s + ty * d, p[1] + ty * s - tx * d], z = (s: number, d: number) => tanah.medan.tinggi(...di(s, d))
      const beda = Array.from({ length: n + 1 }, (_, k) => { const s = (k * L) / n; return [dekat, 5.4, 6.5, jauh].every((d) => LUNAK.has(tanah.lapisDi(...di(s, d)))) ? z(s, jauh) - z(s, dekat) : 0 })
      for (const arah of [1, -1]) for (let k = 0; k < n;) {
        let m = k
        while (m <= n && beda[m]! * arah > 0.95 && beda[m]! * arah < 4.5) m++
        if (m - k >= 3) bangun(k, m - 1, arah)
        k = Math.max(m, k + 1)
      }
      function bangun(k0: number, k1: number, arah: number) {
        const sisi = arah > 0 ? dekat : jauh, lain = arah > 0 ? jauh : dekat, T = (k: number) => z((k * L) / n, lain) + 0.06
        for (let k = k0; k < k1; k++) {
          const s0 = (k * L) / n, s1 = ((k + 1) * L) / n, [x, y] = di((s0 + s1) / 2, sisi), l: Lahan = ambil(x, y), j = l.di(0, 0, 0, 0).kulit, za = T(k), zb = T(k + 1), P = (s: number, d: number, h: number): V3 => [...di(s, d), h], bawah = Math.min(z(s0, sisi), z(s1, sisi)) - 0.5, e = arah > 0 ? -0.35 : 0.35
          // the face towards the lower ground, its cap, and the levelled soil behind
          const muka: ReadonlyArray<V3> = arah > 0 ? [P(s1, sisi, bawah), P(s0, sisi, bawah), P(s0, sisi, za), P(s1, sisi, zb)] : [P(s0, sisi, bawah), P(s1, sisi, bawah), P(s1, sisi, zb), P(s0, sisi, za)]
          j.bidang(muka, batu); j.balok(P(s0, sisi - e / 2, za), P(s1, sisi - e / 2, zb), 0.45, 0.16, kepala, true)
          l.muka.di(0, 0)
          const A = P(s0, Math.min(sisi, lain), za), C = P(s1, Math.min(sisi, lain), zb), D = P(s1, Math.max(sisi, lain), zb), E = P(s0, Math.max(sisi, lain), za)
          l.muka.bidang([E, D, C, A], rumput)
        }
        for (const k of [k0, k1]) {
          // closed ends, down into the slope
          const s = (k * L) / n, [x, y] = di(s, sisi), j = ambil(x, y).di(0, 0, 0, 0).kulit, h = T(k), P = (d: number, g: number): V3 => [...di(s, d), g], r: ReadonlyArray<V3> = [P(sisi, z(s, sisi) - 0.4), P(lain, h - 0.3), P(lain, h), P(sisi, h)]
          j.bidang(r, batu); j.bidang([...r].reverse(), batu)
        }
      }
    })
  }
}
