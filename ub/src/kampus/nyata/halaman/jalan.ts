/**
 * Jalan-jalan kampus UB dan jalan kota di sekelilingnya. Jalan kampus: paving kelabu bergaris tepi kuning pudar, tiang
 * batu berlampu bola di sepanjang trotoar (foto jalan Juni 2020). Jl. Veteran, Soekarno-Hatta, M.T. Haryono, Panjaitan
 * dan Sumbersari: aspal, garis putih, tiang listrik beton. Di sekeliling kampus pagar besi di atas tembok batu.
 */
import { OSM_CAMPUS } from "../../data/osm.ts"
import { inside } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, betonAbu, type Cat, type V3 } from "../gedung/tukang.ts"
import type { LapisTanah } from "../tanah.ts"
import { geser, panjang, saring, sepanjang, type Jalur } from "./garis.ts"
import { catPutih, type Lahan } from "./lahan.ts"
import { bola, pandu, rambu, ruas, tembok, tiangKabel, type Petak } from "./umum.ts"

const TAU = Math.PI * 2, BATAS = OSM_CAMPUS.campus
/** Poros kampus: dari gerbang Veteran ke Bundaran, Rektorat, dan gerbang Soekarno-Hatta. */
export const UTAMA = OSM_CAMPUS.roads.filter((r) => /^(Jalan Kampus Universitas Brawijaya|Jalan Depan Rektorat|Jalan Utara Gedung Rektorat|Jalan Pro Justicia|Jalan Samantha Krida UB)$/.test(r.n ?? ""))
const KOTA = OSM_CAMPUS.roads.filter((r) => ["primary", "secondary", "primary_link"].includes(r.k))
const kuningPudar: Cat = { b: B.polos, w: 0xb99a45, k: 0.85, r: 0.95 }, batu: Cat = { b: B.andesit, w: 0x55575a, k: 0.45 }, emas: Cat = { b: B.polos, w: 0xc99a35, r: 0.45, m: 0.6 }
export const lampuBola: Cat = { b: B.polos, w: 0xfbf4e2, r: 0.35, e: 1 }

/** Bahan permukaan menurut letaknya: jalan dan parkiran di dalam kampus dari paving, bukan aspal. */
export function warnaTanah(l: LapisTanah, x: number, y: number): Cat | null {
  if (l !== "aspal" || !inside(x, y, BATAS)) return null
  return { b: B.conblock, w: 0x77726b, k: 0.55, r: 1 }
}

/** Tiang batu berlampu bola di tepi jalan kampus, dengan sangkar kuningan. */
export function tiangBola(l: Lahan, x: number, y: number, arah: number, H = 1.35) {
  const t = l.di(x, y, arah), j = t.kulit
  j.kotak(-0.34, -0.34, -0.3, 0.34, 0.34, 0.22, batu, "k"); j.kotak(-0.25, -0.25, 0.22, 0.25, 0.25, H, batu, "ka"); j.kotak(-0.33, -0.33, H, 0.33, 0.33, H + 0.12, betonAbu, ""); j.kotak(-0.22, -0.22, H + 0.12, 0.22, 0.22, H + 0.2, betonAbu, "k")
  bola(j, 0, 0, H + 0.42, 0.21, lampuBola)
  for (let i = 0; i < 4; i++) { const g = (i / 4) * TAU + 0.785, c = Math.cos(g), s = Math.sin(g); t.rinci.pipa([[c * 0.18, s * 0.18, H + 0.2], [c * 0.29, s * 0.29, H + 0.4], [c * 0.2, s * 0.2, H + 0.62], [0, 0, H + 0.74]], 0.014, 5, emas, false) }
  t.rinci.silinder(0, 0, H + 0.72, H + 0.9, 0.03, 0.004, 8, emas)
  l.terang(x, y, H + 0.45, 7.5, 0.85, 0xffdfae)
}

/** Apakah jalan di titik ini sungguh bertepi? Di persimpangan aspalnya terus ke samping, dan di sana tak ada garis cat. */
function tepiJalan(lapis: (x: number, y: number) => LapisTanah, p: Jalur, x: number, y: number, w: number): boolean {
  let bd = Infinity, q: readonly [number, number, number, number] = [0, 0, 1, 0]
  for (let i = 0; i + 1 < p.length; i++) {
    const [ax, ay] = p[i]!, [bx, by] = p[i + 1]!, L = Math.hypot(bx - ax, by - ay) || 1, tx = (bx - ax) / L, ty = (by - ay) / L, s = Math.min(L, Math.max(0, (x - ax) * tx + (y - ay) * ty)), X = ax + tx * s, Y = ay + ty * s, d = Math.hypot(x - X, y - Y)
    if (d < bd) { bd = d; q = [X, Y, tx, ty] }
  }
  const [X, Y, tx, ty] = q
  for (const s of [-1, 1]) for (const e of [-3, 0, 3]) if (lapis(X - ty * s * (w + 1.9) + tx * e, Y + tx * s * (w + 1.9) + ty * e) === "aspal") return false
  return true
}

const KERAS: ReadonlySet<string> = new Set(["aspal", "lubang", "air", "lapangan"])
export function jalanKampus(ambil: Petak) {
  for (const r of UTAMA) for (const p of ruas(r.p, 80)) {
    const c = p[p.length >> 1]!, l = ambil(c[0], c[1]), lapis = (x: number, y: number) => l.tanah.lapisDi(x, y), w = r.w / 2
    for (const s of [-1, 1]) {
      // the painted edge follows the real kerb, which the map only knows roughly
      for (const q of saring(geser(p, s * (w - 0.32)), (x, y) => lapis(x, y) === "aspal" && tepiJalan(lapis, r.p, x, y, w))) l.garis(q, 0.1, kuningPudar, [2.6, 0.5], { lapis: "aspal" })
      for (const q of saring(geser(p, s * (w + 1.15)), (x, y) => lapis(x, y) === "trotoar" || lapis(x, y) === "conblock")) if (panjang(q) > 4) pandu(l, q)
      sepanjang(geser(p, s * (w + 0.62)), 13, (x, y, g) => { if (!KERAS.has(lapis(x, y)) && lapis(x, y) !== "kota") tiangBola(ambil(x, y), x, y, g) }, s > 0 ? 6 : 11)
    }
  }
}

export function jalanKota(ambil: Petak) {
  for (const r of KOTA) for (const p of ruas(r.p, 90)) {
    const c = p[p.length >> 1]!
    if (Math.abs(c[0]) > 540 || Math.abs(c[1]) > 600) continue
    const l = ambil(c[0], c[1]), w = r.w / 2, aspal = { lapis: "aspal" as const }, di = (x: number, y: number) => l.tanah.lapisDi(x, y) === "aspal"
    const simpang = (x: number, y: number) => di(x, y) && tepiJalan((u, v) => l.tanah.lapisDi(u, v), r.p, x, y, w)
    for (const q of saring(p, simpang)) l.garis(q, 0.12, catPutih, [3, 5], aspal)
    for (const s of [-1, 1]) for (const q of saring(geser(p, s * (w - 0.35)), simpang)) l.garis(q, 0.12, catPutih, null, aspal)
    sepanjang(geser(p, w + 0.7), 76, (x, y, g) => { if (l.tanah.lapisDi(x, y) === "trotoar") rambu(ambil(x, y), x, y, g, "larangparkir") }, 30)
  }
  for (const r of KOTA) if (r.k !== "primary_link" && panjang(r.p) > 40) tiangKabel(ambil, geser(r.p, r.w / 2 + 1.1), 36, 9, (x, y) => Math.abs(x) < 540 && Math.abs(y) < 600 && !["aspal", "air", "lubang"].includes(ambil(x, y).tanah.lapisDi(x, y)))
}

/** Pagar keliling kampus: jeruji besi di atas tembok batu di Jl. Veteran, tembok plester di sisi lainnya; terbuka di gerbang dan jalan. */
export function pagarKampus(ambil: Petak) {
  const p: Array<Xy> = [...BATAS.map(([x, y]): Xy => [x, y])]
  p.push(p[0]!)
  const l0 = ambil(0, 0), LEMBUT = new Set(["rumput", "tanah", "serasah", "kota"]), dinding = OSM_CAMPUS.buildings.map((b) => ({ p: b.p, x0: Math.min(...b.p.map((q) => q[0])) - 1, x1: Math.max(...b.p.map((q) => q[0])) + 1, y0: Math.min(...b.p.map((q) => q[1])) - 1, y1: Math.max(...b.p.map((q) => q[1])) + 1 }))
  const bebas = (x: number, y: number) => LEMBUT.has(l0.tanah.lapisDi(x, y)) && !dinding.some((d) => x > d.x0 && x < d.x1 && y > d.y0 && y < d.y1 && inside(x, y, d.p)) && !OSM_CAMPUS.gates.some((g) => Math.hypot(g.x - x, g.y - y) < 5)
  const kaki: Cat = { b: B.batukali, w: 0x7d766b, k: 0.6 }, besi: Cat = { b: B.polos, w: 0x24292a, k: 0.4, r: 0.8, m: 0.2 }, krem: Cat = { b: B.plester, w: 0xc3bba8, k: 0.85 }, kepala: Cat = { b: B.beton, w: 0x77736a, k: 0.7 }
  for (const q of saring(p, bebas)) for (const r of ruas(q, 4.4)) {
    const A = r[0]!, C = r[r.length - 1]!, l = ambil(A[0], A[1])
    if (panjang(r) < 0.8) continue
    if (A[1] < -330 || A[0] > 90) {
      tembok(l, A, C, 0.6, 0.3, kaki, betonAbu)
      const z = Math.max(l.z(A[0], A[1]), l.z(C[0], C[1])) + 0.68
      l.di(0, 0, 0, 0); l.t.jeruji([A[0], A[1], z], [C[0], C[1], z], 1.2, besi, 0.16, 0.02); l.t.kulit.balok([A[0], A[1], z - 0.75], [A[0], A[1], z + 1.35], 0.3, 0.3, kaki)
    } else tembok(l, A, C, 2, 0.2, krem, kepala, true)
  }
}
export type { Jalur, V3 }
