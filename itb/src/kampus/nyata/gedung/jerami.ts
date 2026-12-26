/**
 * Tirai sulur kering di tepi dek penghubung gedung-gedung kembar (foto Labtek VI dan VII): satu tirai yang menyambung,
 * menggunung sampai menyentuh pelat di atas tiap kolom, melandai di antaranya, lalu menjuntai dan habis tak rata; daun
 * hijau muda tumbuh berkelompok di lembahnya dan di ujung bawahnya.
 */
import { D, tulisKartu, type NamaDaun } from "../tumbuh.ts"
import { B, type Tukang, type V3 } from "./tukang.ts"

export interface Jumbai {
  /** Titik pada jarak `s` sepanjang tepi, `v` ke luar dari tepi pelat, dan `dz` dari lantai dek. */
  readonly di: (s: number, v: number, dz: number) => V3
  /** Awal dan akhir tirai (boleh melewati sudut dek), dan letak gunungannya. */
  readonly dari: number
  readonly sampai: number
  readonly puncak: ReadonlyArray<number>
  /** Panjang juntaian dari puncak gunungan. */
  readonly turun: number
  readonly kering: ReadonlyArray<number>
  readonly inti: number
  readonly hijau: ReadonlyArray<number>
  /** Banyaknya daun hijau (0…1). */
  readonly tunas: number
}

/** Sulur di gambar jeraminya condong; putaran ini menegakkannya. */
const TEGAK = -0.34
/** Tepi atas tirai di bawah lantai dek: tepat di bawah pelatnya. */
const ATAS = -0.4

export function tiraiJerami(t: Tukang, benih: () => number, o: Jumbai) {
  const f = [benih() * 6.28, benih() * 6.28, benih() * 6.28, benih() * 6.28] as const, L = o.sampai - o.dari, pilih = (w: ReadonlyArray<number>) => w[Math.floor(benih() * w.length)]!
  // each mound is an arch, so the dips between them are narrow: 0 above a column, 1 half-way to the next
  const lembah = (s: number) => { let d = 9; for (const p of o.puncak) d = Math.min(d, Math.abs(s - p)); return (1 - Math.sqrt(1 - Math.min(1, d / 1.62) ** 2)) / 0.622 }
  // rounded off where the curtain ends
  const ujung = (s: number) => { const u = Math.max(0, Math.min(1, Math.min(s - o.dari, o.sampai - s) / 0.75)); return Math.sqrt(1 - (1 - u) * (1 - u)) }
  /** Penampang di s: dari pangkalnya di bawah dek, melewati punggungnya, sampai ujung bawahnya. */
  const penampang = (s: number): ReadonlyArray<readonly [number, number]> => {
    const w = lembah(s), e = ujung(s), atas = ATAS - 0.74 * Math.min(1.1, w) - 0.3 * (1 - e) + 0.05 * Math.sin(s * 3.7 + f[0]), luar = (0.82 - 0.34 * Math.min(1.1, w) + 0.05 * Math.sin(s * 2.9 + f[1]) + 0.04 * Math.sin(s * 6.1 + f[2])) * (0.25 + 0.75 * e)
    const bawah = ATAS - o.turun * (0.9 - 0.12 * w + 0.1 * Math.sin(s * 1.7 + f[3]) + 0.08 * Math.sin(s * 4.9 + f[1])) * (0.7 + 0.3 * e), H = atas - bawah
    return [[-0.5, atas - 0.42], [-0.3, atas - 0.1], [luar * 0.2, atas], [luar * 0.76, atas - H * 0.08], [luar, atas - H * 0.25], [luar * 0.99, atas - H * 0.48], [luar * 0.88, atas - H * 0.74], [luar * 0.74, bawah]]
  }
  const N = 7
  /** Titik di permukaan: u dari pangkal (0) sampai ujung bawah (1); k menipiskannya ke arah sumbunya. */
  const titik = (s: number, u: number, k = 1): V3 => {
    const p = penampang(s), q = Math.min(N - 1e-6, Math.max(0, u * N)), i = Math.floor(q), g = q - i, a = p[Math.max(0, i - 1)]!, b = p[i]!, c = p[i + 1]!, d = p[Math.min(N, i + 2)]!
    const cr = (x: 0 | 1) => 0.5 * (2 * b[x] + (c[x] - a[x]) * g + (2 * a[x] - 5 * b[x] + 4 * c[x] - d[x]) * g * g + (3 * b[x] - a[x] - 3 * c[x] + d[x]) * g * g * g)
    return o.di(s, cr(0) * k, cr(1) - (1 - k) * 0.35)
  }
  const arah = (s: number, u: number): V3 => {
    const a = titik(s - 0.06, u), b = titik(s + 0.06, u), c = titik(s, Math.min(1, u + 0.03)), d = titik(s, Math.max(0, u - 0.03)), p = [b[0] - a[0], b[1] - a[1], b[2] - a[2]] as const, q = [d[0] - c[0], d[1] - c[1], d[2] - c[2]] as const
    const n = [p[1] * q[2] - p[2] * q[1], p[2] * q[0] - p[0] * q[2], p[0] * q[1] - p[1] * q[0]] as const, l = Math.hypot(n[0], n[1], n[2]) || 1
    return [n[0] / l, n[1] / l, n[2] / l]
  }
  // a dark core behind the upper half, seen from both sides
  const m = Math.max(4, Math.round(L / 0.42)), kolom = Array.from({ length: m + 1 }, (_, i) => o.dari + 0.06 + ((L - 0.12) * i) / m), teduh = { b: B.tanah, w: o.inti, k: 0.7, r: 1.5 }
  const rangka = [0.62, 0.48, 0.34, 0.22, 0.1].map((u) => kolom.map((s) => titik(s, u, 0.7)))
  t.kulit.kisi(rangka, teduh); t.kulit.kisi(rangka, teduh, true)
  // a first layer of matted stems in cells, thinning out below
  const baris = 8
  for (let i = 0; i < m; i++) for (let k = 0; k < baris; k++) {
    if (k > 5 && benih() < (k - 5) * 0.28) continue
    const u0 = (k + 0.6) / (baris + 0.6), u1 = (k + 1.6) / (baris + 0.6), q = [titik(kolom[i]!, u1, 0.9), titik(kolom[i + 1]!, u1, 0.9), titik(kolom[i + 1]!, u0, 0.9), titik(kolom[i]!, u0, 0.9)] as const, n = arah((kolom[i]! + kolom[i + 1]!) / 2, (u0 + u1) / 2)
    const cat = { b: D.jerami, w: pilih(o.kering), k: 0.22, m: 0.2, r: benih() * 2 }, p = q.map((v, e) => t.daun.v(v[0], v[1], v[2], n[0], n[1], n[2], e === 1 || e === 2 ? 1 : 0, e > 1 ? 0 : 1, cat))
    t.daun.i3(p[0]!, p[1]!, p[2]!); t.daun.i3(p[0]!, p[2]!, p[3]!)
  }
  const kartu = (s: number, u: number, k: number, lapis: NamaDaun, w: number, besar: number, dalam: number, condong: number, putar: number, pola?: number) => {
    const c = titik(s, u, k), n = arah(s, u), p = o.di(s, -0.35, ATAS - 1)
    tulisKartu(t.daun, { c, hadap: [n[0] + (benih() - 0.5) * condong, n[1] + (benih() - 0.5) * condong, n[2] + (benih() - 0.5) * condong * 0.6], pusat: [p[0], p[1], Math.min(p[2], c[2] - 0.15)], s: besar, putar, lapis, w, dalam, lentur: 0.5, ...(pola ? { pola } : {}) }, 1, false, benih())
  }
  // stems hanging over the crest and down the front; fewer towards the hem, so the garden behind shows through
  for (let i = 0, n = Math.round(L * (o.turun + 0.8) * 5.4); i < n; i++) {
    const s = o.dari + 0.1 + benih() * (L - 0.2), u = 0.1 + 0.9 * benih()
    if (benih() < 0.62 * Math.max(0, (u - 0.6) / 0.4)) continue
    const k = 0.92 + 0.16 * benih(); kartu(s, u, k, "jerami", pilih(o.kering), 0.33 + 0.2 * benih(), Math.max(0, (1.02 - k) * 1.8) + (u > 0.8 ? 0.12 : 0), 0.16, TEGAK + (benih() - 0.5) * 0.3)
  }
  // frayed ends below the hem, single runners standing off the crest
  for (let i = 0; i < L * 2.6; i++) { const s = o.dari + 0.2 + benih() * (L - 0.4), c = titik(s, 0.97, 0.85 + 0.3 * benih()), n = arah(s, 0.8); tulisKartu(t.daun, { c: [c[0], c[1], c[2] - 0.1 * benih()], hadap: [n[0] + (benih() - 0.5) * 0.8, n[1] + (benih() - 0.5) * 0.8, 0.02], pusat: [c[0] - n[0], c[1] - n[1], c[2]], s: 0.17 + 0.2 * benih(), putar: TEGAK + (benih() - 0.5) * 0.4, lapis: "jerami", w: pilih(o.kering), dalam: 0.15, lentur: 0.6 }, 1, false, benih()) }
  for (let i = 0; i < L * 1.2; i++) kartu(o.dari + 0.2 + benih() * (L - 0.4), 0.2 + 0.25 * benih(), 1.04 + 0.08 * benih(), "jerami", pilih(o.kering), 0.16 + 0.16 * benih(), 0, 1, (benih() - 0.5) * 2.4)
  // green leaves in clusters: in the dips, down one flank, most of all along the hem
  for (let i = 0; i < L * 42 * o.tunas; i++) {
    const s = o.dari + 0.1 + benih() * (L - 0.2), u = benih() < 0.6 ? 1.02 - 0.3 * benih() * benih() : 0.16 + 0.7 * benih(), w = lembah(s), g = 0.5 + 0.5 * Math.sin(s * 1.9 + f[2]) * Math.sin(s * 0.8 + f[0])
    if (benih() > (u > 0.72 ? 0.12 + 0.8 * g * g : u < 0.36 ? 0.6 * Math.min(1, w) : 0.4 * g * g * g)) continue
    kartu(s, u, 1.02 + 0.1 * benih(), "hati", pilih(o.hijau), 0.07 + 0.09 * benih(), 0.04 + 0.2 * benih(), 0.9, benih() * 6.28, 0.3)
  }
  for (let i = 0; i < L * 1.4 * o.tunas; i++) kartu(o.dari + 0.2 + benih() * (L - 0.4), 0.84 + 0.14 * benih(), 0.95 + 0.12 * benih(), "tirai", pilih(o.hijau), 0.2 + 0.16 * benih(), 0.15, 0.4, (benih() - 0.5) * 0.5)
}
