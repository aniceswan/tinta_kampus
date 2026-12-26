/**
 * Deretan pohon yang disusun orang: kelapa sawit tua di kedua tepi jalan utama kampus dan trotoar Jl. Veteran, palem raja
 * mengelilingi Bundaran, glodokan tiang di median Jl. Veteran (foto jalan Juni 2020, citra udara). Pohon hasil baca
 * citra yang terlalu dekat dengan deretan itu dibuang, begitu juga yang tumbuh di tempat gerbang dan tugu.
 */
import type { Xy } from "../../types.ts"
import type { DaftarPohon } from "../hutan.ts"
import type { LapisTanah, Tanah } from "../tanah.ts"
import { geser, sepanjang, type Jalur } from "./garis.ts"
import { UTAMA } from "./jalan.ts"

type Pohon = DaftarPohon["pohon"][number]
/** Tempat yang harus lapang: x, y, jari-jari. */
const LAPANG: ReadonlyArray<readonly [number, number, number]> = [[-5.2, -78.3, 19.5], [-105, -70, 5], [-103, -51, 4], [-93, -62, 6], [-122.6, -490, 6.5], [-141, -466, 7], [-115, -465, 6.5], [-128, -451, 11], [-128, -440, 7], [21, -443, 7], [14.5, -412, 4], [-108, -345.6, 3.5], [-118, -326, 4.5], [-234, 559, 7], [-122, -529, 4], [-135, -501, 3]]
/** Halaman FKG yang terbuka, dan kedua lajur gerbang Veteran. */
const HALAMAN = (x: number, y: number) => x > -36 && x < 0 && y > -403 && y < -364 || x > -137.5 && x < -118.5 && y > -463 && y < -431
const TANAM: ReadonlySet<LapisTanah> = new Set(["rumput", "tanah", "serasah", "trotoar", "conblock", "paving"])

export function deretan(tanah: Tanah, d: DaftarPohon): DaftarPohon {
  const jenis = [...d.jenis], nomor = (n: string) => { const i = jenis.indexOf(n); return i < 0 ? jenis.push(n) - 1 : i }
  const lapang = (x: number, y: number) => HALAMAN(x, y) || LAPANG.some(([u, v, r]) => Math.hypot(u - x, v - y) < r), baru: Array<Pohon> = []
  const boleh = (x: number, y: number) => TANAM.has(tanah.lapisDi(x, y)) && !lapang(x, y) && !baru.some((p) => Math.hypot(p[0] - x, p[1] - y) < 5.5)
  const jajar = (p: Jalur, jarak: number, awal: number, buat: (i: number) => readonly [number, number, string]) => sepanjang(p, jarak, (x, y, g, _s, i) => {
    // step sideways off the road where the map's width and the real kerb differ
    for (const e of [0, 0.8, 1.6, -0.8, 2.4]) { const X = x - Math.sin(g) * e, Y = y + Math.cos(g) * e; if (!boleh(X, Y)) continue; const [R, H, n] = buat(i); baru.push([X, Y, R, H, nomor(n)]); return }
  }, awal)
  const sawit = (i: number) => { const f = Math.abs(Math.sin(i * 12.9898) * 43758.5453) % 1; return [4 + f * 0.8, 9 + f * 3.2, "sawit"] as const }
  for (const r of UTAMA) for (const s of [-1, 1]) jajar(geser(r.p, s * (r.w / 2 + 2)), 9.5, s > 0 ? 3 : 7.5, sawit)
  // the way east to FKG and the pavement of Jalan Veteran
  for (const s of [-1, 1]) jajar(geser([[-104, -353.2], [-49.5, -359.4]], s * 5), 11, s > 0 ? 4 : 9, sawit)
  jajar([[-106, -462.4], [12, -441.6]], 12, 5, sawit); jajar([[32, -438.6], [94, -428]], 12, 5, sawit)
  for (let i = 0; i < 14; i++) { const g = (i / 14) * Math.PI * 2 + 0.2, x = -5.2 + Math.cos(g) * 28.5, y = -78.3 + Math.sin(g) * 28.5; if (boleh(x, y)) baru.push([x, y, 3, 12 + (i % 3), nomor("palemraja")]) }
  const median: Jalur = [[-114, -488.6], [-5.5, -466.4], [15, -462.6]]
  jajar(median, 5.2, 3, (i) => [1.7, 11.5 + (i % 4) * 0.9, "glodokan"]); jajar([[44, -454], [100, -449.6]], 5.2, 3, (i) => [1.7, 11.5 + (i % 4) * 0.9, "glodokan"])
  const kisi = new Map<string, Array<Xy>>(), k = (x: number, y: number) => `${Math.floor(x / 8)},${Math.floor(y / 8)}`
  for (const [x, y] of baru) { const q = k(x, y); (kisi.get(q) ?? kisi.set(q, []).get(q)!).push([x, y]) }
  const bebas = ([x, y, R]: Pohon) => { if (lapang(x, y)) return false; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) for (const [u, v] of kisi.get(k(x + a * 8, y + b * 8)) ?? []) if (Math.hypot(u - x, v - y) < 2.6 + R * 0.55) return false; return true }
  return { jenis, pohon: [...d.pohon.filter(bebas), ...baru] }
}
