/** Deretan pohon yang disusun orang di kampus Unpad. Pohon hasil baca citra yang terlalu dekat dengan deretan itu dibuang. */
import type { DaftarPohon } from "../hutan.ts"
import type { Tanah } from "../tanah.ts"

/** Tempat yang harus lapang: x, y, jari-jari. */
const LAPANG: ReadonlyArray<readonly [number, number, number]> = []

export function deretan(_tanah: Tanah, d: DaftarPohon): DaftarPohon {
  return { jenis: d.jenis, pohon: d.pohon.filter(([x, y]) => !LAPANG.some(([u, v, r]) => Math.hypot(u - x, v - y) < r)) }
}
