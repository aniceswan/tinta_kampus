/**
 * Dua kawasan di luar kampus yang di citra satelit tertutup pohon tetapi di OSM kosong: lereng sungai di barat dan utara Sabuga,
 * dan halaman instalasi air di selatan Taman Ganesha dengan bak-baknya. Batasnya sama dengan `hutanTepi` di alat-itb/tapak.py.
 */
import { inside, seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, type Cat } from "../gedung/tukang.ts"
import type { Tanah } from "../tanah.ts"
import type { Lahan } from "./lahan.ts"
import { kolam } from "./poros.ts"

const LERENG: ReadonlyArray<Xy> = [[-205, 440], [-170, 632], [-150, 640], [-150, 752], [-300, 748], [-310, 700], [-312, 640], [-320, 590], [-348, 575], [-375, 545], [-400, 500], [-400, 440]]
const BADAK_SINGA: ReadonlyArray<Xy> = [[-95, -625], [120, -625], [128, -400], [-160, -400], [-150, -470], [-118, -540]]
/** Halaman bak-baknya sendiri tetap terbuka. */
const TERBUKA = { x0: -42, y0: -548, x1: 66, y1: -425 }

/** Pohon hutan pada kisi yang digoyang; hanya di atas tanah, serasah, atau rumput yang bebas dari pohon lain. */
export function pohonTepi(tanah: Tanah, ada: ReadonlyArray<ArrayLike<number | undefined>>): Array<[number, number, number, number, string]> {
  const out: Array<[number, number, number, number, string]> = [], a = seeded(57), J = 9.5
  const sel = new Map<string, Array<readonly [number, number, number]>>(), kunci = (x: number, y: number) => `${Math.floor(x / 16)},${Math.floor(y / 16)}`
  const catat = (x: number, y: number, r: number) => { const k = kunci(x, y), d = sel.get(k); if (d) d.push([x, y, r]); else sel.set(k, [[x, y, r]]) }
  for (const p of ada) catat(p[0]!, p[1]!, p[2]!)
  for (const ring of [LERENG, BADAK_SINGA]) {
    const X = ring.map((p) => p[0]), Y = ring.map((p) => p[1])
    for (let x = Math.min(...X); x < Math.max(...X); x += J) for (let y = Math.min(...Y); y < Math.max(...Y); y += J) {
      const px = x + a() * J, py = y + a() * J, R = 4.6 + a() * 3.6, n = a()
      if (!inside(px, py, ring as Array<Xy>) || (px > TERBUKA.x0 && px < TERBUKA.x1 && py > TERBUKA.y0 && py < TERBUKA.y1)) continue
      if (![[0, 0], [1.6, 0], [-1.6, 0], [0, 1.6], [0, -1.6]].every(([u, v]) => ["serasah", "rumput"].includes(tanah.lapisDi(px + u!, py + v!)))) continue
      let bebas = true
      for (const u of [-16, 0, 16]) for (const v of [-16, 0, 16]) for (const [q, w, r] of sel.get(kunci(px + u, py + v)) ?? []) if (Math.hypot(q - px, w - py) < 0.42 * (r + R)) bebas = false
      if (!bebas) continue
      out.push([px, py, R, 8.5 + R * 1.75 + a() * 2.5, n < 0.62 ? "rindang" : n < 0.76 ? "trembesi" : n < 0.84 ? "raksasa" : n < 0.92 ? "bambu" : "kenari"]); catat(px, py, R)
    }
  }
  return out
}

/** Instalasi air Badak Singa: empat bak pengendap bundar, dua deret bak saringan, diapit gedung panjang di tengahnya. */
export function instalasiAir(l: Lahan) {
  const t = l.t, beton: Cat = { b: B.beton, w: 0xa39d90, k: 0.7 }, lantai: Cat = { b: B.dak, w: 0xb98f74, k: 0.6 }, z = Math.max(l.z(11, -470), l.z(11, -520), l.z(-14, -480), l.z(36, -480)) + 0.9
  l.di(0, 0, 0, 0); const j = t.kulit
  for (const [x, y] of [[-14, -470], [-13.5, -491], [35, -470], [36, -490]] as const) {
    j.busur(x, y, 8.6, z - 4, z, 40, beton); j.cincin(x, y, z, 8.2, 8.6, 40, beton); j.busur(x, y, 8.2, z - 1.2, z, 40, beton, 0, Math.PI * 2, true)
    kolam(l, Array.from({ length: 32 }, (_, i): Xy => [x + Math.cos((i / 32) * 6.2832) * 8.2, y + Math.sin((i / 32) * 6.2832) * 8.2]), z - 0.5, 0x22322c, 0.85)
    j.silinder(x, y, z - 1.2, z + 0.35, 3.4, 3.4, 28, lantai); const s = x < 10 ? 1 : -1; j.balok([x, y, z + 0.25], [x + s * 10.5, y, z + 0.25], 1.1, 0.2, lantai); for (const e of [-0.55, 0.55]) t.terali([x + s * 3.4, y + e, z + 0.35], [x + s * 10.5, y + e, z + 0.35], 0.95, { b: B.polos, w: 0x8f9496, k: 0.4, r: 0.6, m: 0.4 }, 2, 1.8, 0.03)
  }
  for (const [x0, x1] of [[-1.5, 7], [15, 23.5]] as const) for (const [y0, y1, n] of [[-501, -462, 8], [-527, -508, 4]] as const) {
    j.kotak(x0 - 0.35, y0 - 0.35, z - 4, x1 + 0.35, y1 + 0.35, z - 0.9, beton, "a")
    for (let i = 0; i <= n; i++) { const y = y0 + ((y1 - y0) * i) / n; j.kotak(x0 - 0.35, y - 0.2, z - 0.9, x1 + 0.35, y + 0.2, z + 0.05, beton, "a") }
    for (const x of [x0 - 0.35, x1]) j.kotak(x, y0 - 0.2, z - 0.9, x + 0.35, y1 + 0.2, z + 0.05, beton, "a")
    kolam(l, [[x0, y0], [x1, y0], [x1, y1], [x0, y1]], z - 0.45, 0x1f3330, 0.85)
  }
}
