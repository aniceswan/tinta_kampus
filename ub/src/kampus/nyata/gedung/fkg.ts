/**
 * Fakultas Kedokteran Gigi: Gedung Kuliah tujuh lantai berbingkai terakota (foto 2023–2025, mokalmakiljaya.com dan
 * SurabayaPost) dan Rumah Sakit Gigi dan Mulut yang putih (Kanal24, 2025). Letak bagian atapnya dari citra udara.
 */
import type { Building } from "../../campus.ts"
import { insetRing, seeded } from "../../geo.ts"
import { tulis } from "../huruf.ts"
import { joglo } from "./atap.ts"
import { batuGelap, plester } from "./muka.ts"
import { gayaAtap } from "./ragam.ts"
import { B, type Cat, type Kaca, type Lubang, type Tukang, type V3 } from "./tukang.ts"
import { atapDatar, bingkai, dakBeton, isiAtap, kotakRing, kusenHitam, kusenPutih, tiraiKaca } from "./unsur.ts"

const terakota = plester(0x99644f, 0.4), terang = plester(0xa8775f, 0.4), kelabu = plester(0xcfccc3, 0.45), pucat = plester(0xe6e3da, 0.4), kaca: Kaca = { w: 0x6f8ba6, tirai: 0.3, nyala: 0.45, lantai: 3.9 }, biru: Kaca = { w: 0x3f6a9e, tirai: 0.05, nyala: 0.6, lantai: 4 }
const logam: Cat = { b: B.polos, w: 0xd9dcde, r: 0.45, m: 0.5 }, H = 4, N = 7
const jendela = (a: number, b: number, z0: number, z1: number, kolom: number, lt: number): Lubang => ({ a, b, z0, z1, d: 0.16, kaca, kusen: { cat: kusenPutih, l: 0.09, b: 0.05, kolom, baris: [0.66], dekat: true }, lt })

/** Satu sayap di sisi panjangnya: panel kelabu berbingkai terakota, pilaster pucat di lantai atas, mahkota berjendela kecil. */
function sayap(t: Tukang, u0: number, u1: number, a: () => number) {
  const j = t.kulit, n = Math.round((u1 - u0 - 3.2) / 3.1), s = (u1 - u0 - 3.2) / n, x = (k: number) => u0 + 1.6 + k * s, top = N * H
  for (let i = 0; i < N; i++) {
    const z = i * H, atas = i === N - 1
    t.dinding(u0, u1, z, z + H, atas ? terakota : kelabu, Array.from({ length: n }, (_, k) => k).flatMap((k) => atas
      ? [0.3, 0.7].map((f) => jendela(x(k + f) - 0.36, x(k + f) + 0.36, z + 1.5, z + 2.6, 1, z))
      : [jendela(x(k + 0.5) - 0.9, x(k + 0.5) + 0.9, z + 0.95, z + 2.8, 3, z)]))
    for (let k = 0; k < n; k++) if (!atas && a() < 0.45) t.ac(x(k + 0.5) + 0.55, z + 0.3)
    if (i > 0 && i < 4) j.kotak(u0, -0.42, z - 0.38, u1, 0, z + 0.32, terakota, "n")
    else if (i > 3 && !atas) j.kotak(u0 + 1.5, -0.12, z - 0.12, u1 - 1.5, 0, z + 0.12, pucat, "n")
  }
  // the frame, its crown standing proud of the wall, and the ledge over the windows below it
  for (const [p, q] of [[u0, u0 + 1.6], [u1 - 1.6, u1]] as const) j.kotak(p, -0.5, -0.02, q, 0, top + 1, terakota, "nka")
  j.kotak(u0, -0.56, top - H - 0.55, u1, 0, top - H + 0.1, terakota, "n"); j.kotak(u0 - 0.1, -0.72, top + 0.7, u1 + 0.1, 0, top + 1.15, terang, "n")
  for (let k = 1; k < n; k++) j.kotak(x(k) - 0.2, -0.34, 3 * H + 0.3, x(k) + 0.2, 0, top - H - 0.5, pucat, "nka")
  for (const k of [Math.round(n / 3), Math.round((2 * n) / 3)]) j.kotak(x(k) - 0.55, -0.45, -0.02, x(k) + 0.55, 0, 3 * H + 0.3, terakota, "nka")
}

export function fkgKuliah(t: Tukang, b: Building) {
  const f = bingkai(t, b), { ex, ny } = f, a = seeded(716), j = t.kulit, top = N * H, ring = kotakRing(-ex, -ny, ex, ny)
  t.tiapSisi(ring, (L, i) => {
    j.kotak(-0.05, -0.55, -3, L + 0.05, 0.02, -0.02, batuGelap, "nk")
    if (i === 1 || i === 3) {
      const c = L / 2, w = 5.2
      sayap(t, 0, c - w, a); sayap(t, c + w, L, a)
      if (i === 1) {
        // the east side's middle bay: plain, with rows of small windows
        for (let k = 0; k < N; k++) t.dinding(c - w, c + w, k * H, k * H + H, kelabu, t.jajar(c - w + 0.6, c + w - 0.6, 2.2, 0.8, (p, q) => jendela(p, q, k * H + 1.6, k * H + 2.5, 1, k * H)))
        return
      }
      // the west side is the front: blue glass between slim walls, a canopy along the whole ground floor
      for (const [p, q] of [[c - w, c - 3], [c + 3, c + w]] as const) for (let k = 0; k < N; k++) t.dinding(p, q, k * H, k * H + H, kelabu, [jendela((p + q) / 2 - 0.45, (p + q) / 2 + 0.45, k * H + 1.1, k * H + 2.5, 1, k * H)])
      tiraiKaca(t, c - 3, c + 3, H, top - 0.7, H, 1.5, 2, biru, { b: B.polos, w: 0x2a3b52, r: 0.6, m: 0.3 }, -0.05)
      t.dinding(c - 3, c + 3, 0, H, pucat, [{ a: c - 2.4, b: c + 2.4, z0: 0.02, z1: 3.1, d: 0.3, kaca: { ...kaca, w: 0x7c8a92, tirai: 0, nyala: 1 }, kusen: { cat: kusenHitam, kolom: 6, baris: [0.74] }, lt: 0 }])
      j.kotak(c - w, -0.2, top - 0.7, c + w, 0, top + 0.6, kelabu, "n")
      const z = 3.55, d = 3.6
      j.kotak(4.5, -d, z, L - 4.5, 0, z + 0.42, terakota, "n"); j.bidang([[4.3, -d - 0.2, z + 0.42], [L - 4.3, -d - 0.2, z + 0.42], [L - 4.3, 0, z + 1.1], [4.3, 0, z + 1.1]], { b: B.genteng, w: 0x8d5c4a, k: 0.4 })
      for (let x = 5; x <= L - 4.9; x += (L - 10) / 9) j.kotak(x - 0.24, -d + 0.2, -0.02, x + 0.24, -d + 0.68, z, terakota, "ak")
      j.kotak(4.2, -d - 0.4, -3, L - 4.2, 0, -0.02, { b: B.keramik, w: 0xa9a296, k: 0.35 }, "nk"); t.tangga(c - 4, c + 4, -d - 1.35, -0.5, -0.02, { b: B.keramik, w: 0x9a9388, k: 0.4 })
      return
    }
    if (i === 2) {
      for (let k = 0; k < N; k++) t.dinding(0, L, k * H, k * H + H, k === N - 1 ? terakota : kelabu, t.jajar(1.4, L - 1.4, 3.6, 1.7, (p, q) => jendela(p, q, k * H + 1, k * H + 2.7, 2, k * H)))
      for (const x of [0.7, L - 0.7]) j.kotak(x - 0.7, -0.4, -0.02, x + 0.7, 0, top + 0.9, terakota, "nka")
      return
    }
    // the south face to Jl. Veteran: three floors of terracotta piers, then glass between lattice screens
    const n = 6, s = (L - 1.2) / n, up = 3 * H, g0 = L * 0.29, g1 = L * 0.71
    for (let k = 0; k < 3; k++) {
      t.dinding(0, L, k * H, k * H + H, kelabu, Array.from({ length: n }, (_, q) => 0.6 + (q + 0.5) * s).flatMap((x) => [-1.15, 1.15].map((e) => jendela(x + e - 0.8, x + e + 0.8, k * H + 0.95, k * H + 2.8, 2, k * H))))
      j.kotak(0, -0.35, k * H + H - 0.4, L, 0, k * H + H + 0.3, terang, "n")
    }
    for (let q = 0; q <= n; q++) { const x = Math.min(L - 0.6, Math.max(0.6, 0.6 + q * s)); j.kotak(x - 0.6, -0.5, -0.02, x + 0.6, 0, up, terakota, "nka") }
    t.dinding(0, L, up, top + 0.9, terakota, [{ a: g0, b: g1, z0: up + 0.3, z1: top - 1.6, d: 0.2 }])
    tiraiKaca(t, g0, g1, up + 0.3, top - 1.6, H, 1.6, 1.6, biru, { b: B.polos, w: 0x2a3b52, r: 0.6, m: 0.3 }, 0.18)
    for (const [p, q] of [[1.4, g0 - 0.7], [g1 + 0.7, L - 1.4]] as const) {
      const m = Math.round((q - p) / 1.35), w = (q - p) / m, z0 = up + 0.5, h = Math.round((top - 2 - z0) / 1.35), v = (top - 2 - z0) / h
      j.kotak(p - 0.15, -0.2, z0 - 0.15, q + 0.15, 0, z0, terang, "n"); j.kotak(p - 0.15, -0.2, top - 2, q + 0.15, 0, top - 1.85, terang, "n")
      j.bidang([[p, -0.02, z0], [q, -0.02, z0], [q, -0.02, top - 2], [p, -0.02, top - 2]], plester(0x7a4a38, 0.4))
      for (let c = 0; c < m; c++) for (let r = 0; r < h; r++) {
        const x = p + (c + 0.5) * w, z = z0 + (r + 0.5) * v, k: ReadonlyArray<V3> = [[x, -0.12, z - v / 2], [x + w / 2, -0.12, z], [x, -0.12, z + v / 2], [x - w / 2, -0.12, z]]
        for (let e = 0; e < 4; e++) j.balok(k[e]!, k[(e + 1) % 4]!, 0.13, 0.16, terang, false)
      }
    }
    tulis(j, "FAKULTAS KEDOKTERAN GIGI", L / 2, top - 0.95, 1, logam, { rata: "tengah", tebal: 0.12, y: 0, lebar: 0.92 })
  })
  // roofs: concrete at both ends, the brown pyramid a little south of the middle
  t.pelat(insetRing(ring, -0.3), top - 0.1, top + 0.04, terakota, terakota, null); atapDatar(t, ring, top + 0.1, 0.9, dakBeton, terakota)
  isiAtap(t, -ex + 1, ny * 0.45, ex - 1, ny - 1, top + 0.12, a, { toren: 2, ac: 3, kepala: true }); isiAtap(t, -2, -ny + 1, ex - 1, -ny * 0.72, top + 0.12, a, { toren: 0, ac: 6, pipa: false })
  const k = [-ex * 0.86, -ny * 0.62, ex * 0.92, ny * 0.38] as const
  t.tiapSisi(kotakRing(...k), (L) => t.dinding(0, L, top, top + 2.2, kelabu)); joglo(t, k[0], k[1], k[2], k[3], top + 2.2, gayaAtap(0x453a35, { w: 1 }))
}

/** Rumah Sakit Gigi dan Mulut: kotak putih, jendela berpasangan, lajur kaca biru, kisi hitam di lantai bawah. */
export function rsgm(t: Tukang, b: Building) {
  const f = bingkai(t, b), { ex, ny } = f, a = seeded(957), j = t.kulit, h = 3.9, n = 8, top = n * h, ring = kotakRing(-ex, -ny, ex, ny), putih = plester(0xefefec, 0.35), hitam: Cat = { b: B.polos, w: 0x1d1f22, k: 0.2, r: 0.7 }, biruTua: Cat = { b: B.polos, w: 0x1f3f95, r: 0.5 }
  const gelap: Kaca = { w: 0x46535f, tirai: 0.25, nyala: 0.5, lantai: 3.8 }, bukaan = (p: number, q: number, z: number): Lubang => ({ a: p, b: q, z0: z + 1, z1: z + 2.75, d: 0.14, kaca: gelap, kusen: { cat: kusenHitam, l: 0.06, kolom: 2, baris: [0.66], dekat: true }, lt: z })
  t.tiapSisi(ring, (L, i) => {
    j.kotak(-0.05, -0.06, -3, L + 0.05, 0.02, 0.5, batuGelap, "nk")
    for (let k = 0; k < n; k++) {
      const z = k * h
      if (i !== 0) {
        const l: Array<Lubang> = []
        for (let u = 4; u < L - 6; u += 6.8) l.push(bukaan(u, u + 2.1, z), bukaan(u + 2.6, u + 4.7, z))
        if (i === 3) l.splice(0, l.length, ...l.filter((q) => q.b < L - 5.4), { a: L - 4.4, b: L - 3, z0: z + (k ? 0 : 1), z1: z + h, d: 0.12, kaca: gelap, lt: z })
        t.dinding(0, L, z, z + h, putih, l)
        for (const q of l) if (a() < 0.12) t.ac((q.a + q.b) / 2, z + 0.3)
        continue
      }
      t.dinding(0, L, z, z + h, putih, k === 0 ? [{ a: L - 10, b: L - 4, z0: 0.02, z1: 2.9, d: 0.4, kaca: { ...gelap, w: 0x8d9aa3, nyala: 1, tirai: 0 }, kusen: { cat: kusenHitam, kolom: 5, baris: [0.78] }, lt: 0 }, bukaan(3, 5.4, z)] : [...(k === n - 1 ? [L * 0.52] : [L * 0.3, L * 0.52]).flatMap((u) => [bukaan(u - 2.4, u - 0.2, z), bukaan(u + 0.2, u + 2.4, z)]), { a: L - 8.6, b: L - 3.4, z0: z, z1: z + (k === n - 1 ? h - 0.6 : h), d: 0.05, lt: z }])
      if (k > 0) tiraiKaca(t, L - 8.6, L - 3.4, z, z + (k === n - 1 ? h - 0.6 : h), h, 1.3, h / 2, { ...biru, w: 0x4c80c4 }, hitam, 0.04)
    }
    if (i !== 0) return
    // the screen of black louvres before the lower floors, the emergency sign, the hospital's emblem and name
    for (let x = L * 0.42; x < L - 0.3; x += 0.42) j.kotak(x - 0.05, -1.1, 3.2, x + 0.05, -0.85, 8.6, hitam, "")
    for (const z of [3.2, 5.9, 8.5]) j.kotak(L * 0.42 - 0.1, -1.05, z, L - 0.25, -0.9, z + 0.14, hitam, "")
    j.kotak(L * 0.42, -4.4, 2.95, L, 0, 3.2, putih, "n"); for (const x of [L * 0.44, L * 0.7, L - 0.5]) j.kotak(x - 0.2, -4.1, -0.3, x + 0.2, -3.7, 2.95, hitam, "ak")
    j.kotak(L * 0.42, -4.6, -3, L, 0, -0.02, { b: B.keramik, w: 0xa9a296, k: 0.35 }, "nk")
    j.kotak(L - 6.6, -4.5, 3.2, L - 2.8, -4.38, 4.3, { b: B.polos, w: 0xc8312e, r: 0.6, e: 0.35 }, ""); tulis(j, "IGD", L - 4.7, 3.44, 0.66, { b: B.polos, w: 0xffffff, e: 0.6 }, { rata: "tengah", tebal: 0.03, y: -4.5 })
    j.dalam(3.4, -0.06, top - 2.6, 1, 24, biruTua, 0); j.dalam(3.4, -0.08, top - 2.6, 0.78, 24, { b: B.polos, w: 0xd2a943, r: 0.4, m: 0.4 }, 0.62)
    tulis(j, "RSGM", 5.2, top - 3.35, 1.55, biruTua, { tebal: 0.14, y: 0 })
  })
  atapDatar(t, ring, top, 1.1, dakBeton, putih)
  isiAtap(t, -ex + 1, ny * 0.62, ex - 1, ny - 1, top + 0.02, a, { toren: 2, ac: 6 }); isiAtap(t, -ex + 1, -ny + 1, ex - 1, -ny * 0.42, top + 0.02, a, { toren: 1, ac: 8, kepala: true })
  // the brown hip in the middle, cut flat at its top round a light well
  const k = [-ex * 0.82, -ny * 0.24, ex * 0.95, ny * 0.5] as const
  t.tiapSisi(kotakRing(...k), (L) => t.dinding(0, L, top, top + 1.5, putih)); const z = joglo(t, ...k, top + 1.5, gayaAtap(0x574339, { w: 0.9 }))
  const cx = (k[0] + k[2]) / 2, cy = (k[1] + k[3]) / 2; j.kotak(cx - 2, cy - 2.6, z - 2, cx + 2, cy + 2.6, z + 0.5, plester(0xd8d0bd), "k")
}
