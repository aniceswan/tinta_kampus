/**
 * Titik-titik jaring diam yang dikemas untuk kartu grafis: 24 byte tiap titik, bukan 32, tanpa beda yang tampak.
 * Letaknya kisi 21 bit pada sisi terpanjang jaringnya (di bawah 1 mm di kampus): 16 bit atasnya di `position`, sisanya
 * di `halus`. Koordinat permukaannya 16 bit dengan langkah menurut besarnya, yang juga ditandai di `halus`; jaring yang
 * koordinatnya terlalu besar menyimpannya utuh. Skala dan geser letaknya masuk matriks jaringnya.
 */
import type { Mentah } from "./jaring.ts"
import type { Siap } from "./rakit.ts"

/** Sudut terkecil jaring (x, y, z) dan besar satu langkah `position` (m). */
export type Letak = readonly [number, number, number, number]
export interface Kemasan extends Omit<Siap, "pos" | "uvs"> {
  /** Empat angka tiap titik: x, y, z dan bit-bit `halus`. */
  readonly titik: Uint16Array
  readonly uvs: Int16Array | Float32Array
  readonly letak: Letak
}

/** Langkah koordinat permukaan per meter, menurut tandanya di `halus`; tanda 0: tidak dikemas. */
const LANGKAH = [1, 4096, 1024, 256] as const

export function kemas({ pos, uvs, ...sisa }: Siap): Kemasan {
  const T = pos.length / 3, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity], titik = new Uint16Array(T * 4)
  for (let i = 0; i < pos.length; i++) { const e = i % 3, v = pos[i]!; if (v < lo[e]!) lo[e] = v; if (v > hi[e]!) hi[e] = v }
  const s = Math.max(1e-6, hi[0]! - lo[0]!, hi[1]! - lo[1]!, hi[2]! - lo[2]!) / 65535
  let besar = 0
  for (const v of uvs) besar = Math.max(besar, Math.abs(v))
  const kecil = besar < 127.9 ? new Int16Array(uvs.length) : null
  for (let i = 0; i < T; i++) {
    const x = Math.round((pos[i * 3]! - lo[0]!) / s * 32), y = Math.round((pos[i * 3 + 1]! - lo[1]!) / s * 16), z = Math.round((pos[i * 3 + 2]! - lo[2]!) / s * 32)
    let k = 0
    if (kecil) {
      const u = uvs[i * 2]!, v = uvs[i * 2 + 1]!, a = Math.max(Math.abs(u), Math.abs(v))
      k = a < 7.99 ? 1 : a < 31.9 ? 2 : 3
      kecil[i * 2] = Math.round(u * LANGKAH[k]!); kecil[i * 2 + 1] = Math.round(v * LANGKAH[k]!)
    }
    titik[i * 4] = x >> 5; titik[i * 4 + 1] = y >> 4; titik[i * 4 + 2] = z >> 5
    titik[i * 4 + 3] = (x & 31) | ((y & 15) << 5) | ((z & 31) << 9) | (k << 14)
  }
  return { ...sisa, titik, uvs: kecil ?? uvs, letak: [lo[0]!, lo[1]!, lo[2]!, s] }
}

/** Letak semula (m) titik-titik ini. */
export function buka(t: Uint16Array, [x0, y0, z0, s]: Letak): Mentah["pos"] {
  const o = new Float32Array((t.length / 4) * 3)
  for (let i = 0, q = 0; i < t.length; i += 4, q += 3) {
    const h = t[i + 3]!
    o[q] = x0 + (t[i]! + (h & 31) / 32) * s; o[q + 1] = y0 + (t[i + 1]! + ((h >> 5) & 15) / 16) * s; o[q + 2] = z0 + (t[i + 2]! + ((h >> 9) & 31) / 32) * s
  }
  return o
}

/** Pembuka kemasan di kartu grafis. Jaring yang tak dikemas tak punya `halus`: nilainya 0, dan semuanya tetap apa adanya. */
export const BUKA = /* glsl */ `
#define TITIK_KEMASAN
attribute float halus;
vec3 bukaTitik( vec3 p ) {
	return p + vec3( mod( halus, 32.0 ) / 32.0, mod( floor( halus / 32.0 ), 16.0 ) / 16.0, mod( floor( halus / 512.0 ), 32.0 ) / 32.0 );
}
vec2 bukaMeter( vec2 m ) {
	float k = floor( halus / 16384.0 );
	return k < 0.5 ? m : m * ( k < 1.5 ? 1.0 / 4096.0 : k < 2.5 ? 1.0 / 1024.0 : 1.0 / 256.0 );
}
`
