/**
 * Gedung-gedung di barat dan di tengah: CIBE, Basic Science A, GKU Barat, laboratorium-laboratorium teknik elektro,
 * Campus Center kembar, Information Centre; juga Seni Rupa, Sabuga, balai olahraga dan Masjid Salman.
 */
import type { Building } from "../../campus.ts"
import { insetRing, seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import type { V3 } from "../jaring.ts"
import { lebarTulisan, tulis } from "../huruf.ts"
import { lereng, sirap } from "./gunungan.ts"
import { B, betonAbu, kayuTua, type Cat, type Lubang, type Tukang } from "./tukang.ts"
import {
  aluminium, atapDatar, atapLimas, atapPelana, bingkai, dakBeton, dakLumut, isiAtap, jendela, kacaBiasa, kacaBiru, kacaGelap, kotakRing, kusenHitam, kusenPutih, tiapMuka, tiraiKaca
} from "./unsur.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const hitamHuruf = cat(0x33373a, 0, B.polos), lisPudar = cat(0x93766b, 0.35, B.polos)

/** CIBE: dua badan delapan lantai berlapis panel kelabu, dihubungkan inti; sudut kaca biru, teritis putih bersudut. */
export function cibe(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), H = 3.9, n = 7, top = n * H, abu = cat(0x8d9294, 0.45, B.beton, 0.9), putih = cat(0xe6e6e1, 0.55)
  for (const [y0, y1, s0] of [[-ny, -3.6, 1], [3.6, ny, -1]] as const) {
    tiapMuka(t, kotakRing(-ex, y0, ex - 1, y1), (L, s) => {
      if (s === "t") {
        // blank panels with the name on one half, a slot of blue glass on the other
        const g0 = s0 > 0 ? 0 : L - 4.4, p0 = s0 > 0 ? 4.4 : 0
        t.dinding(p0, p0 + L - 4.4, H, top, abu); for (let z = H; z < top; z += 2.6) t.rinci.kotak(p0, -0.02, z, p0 + L - 4.4, 0, z + 0.04, cat(0x5f6466, 0.4, B.polos), "n"); for (let x = p0 + 3; x < p0 + L - 5; x += 3) t.rinci.kotak(x, -0.02, H, x + 0.04, 0, top, cat(0x5f6466, 0.4, B.polos), "nk")
        tiraiKaca(t, g0, g0 + 4.4, H, top, H, 1.1, 1.3, kacaBiru, kusenPutih, 0.02)
        if (s0 < 0) { const c = p0 + (L - 4.4) / 2; tulis(t.kulit, "CIBE", c, top - 7.2, 1.0, cat(0xededea, 0.1, B.polos), { rata: "tengah", tebal: 0.14 }); tulis(t.kulit, "CENTER FOR INFRASTRUCTURE", c, top - 8.5, 0.6, cat(0xededea, 0.1, B.polos), { rata: "tengah", tebal: 0.1 }); tulis(t.kulit, "AND BUILT ENVIRONMENT", c, top - 9.4, 0.6, cat(0xededea, 0.1, B.polos), { rata: "tengah", tebal: 0.1 }) }
      } else {
        const l: Array<Lubang> = []; for (let f = 1; f < n; f++) l.push(...jendela(t, 0.6, L - (s === "b" ? 0.6 : 6), f * H, 3.9, 2.9, 0.95, 2.95, kusenHitam, { kolom: 3, d: 0.2, baris: [0.65] }))
        t.dinding(0, L, H, top, abu, l); if (s !== "b") tiraiKaca(t, L - 5.6, L - 0.2, H, top, H, 1.1, 1.3, kacaBiru, kusenPutih, -0.06); for (let i = 0; i < 12; i++) t.ac(1 + a() * (L - 7), Math.floor(1 + a() * 5) * H + 0.15)
      }
      t.dinding(2, L - 2, 0, H, cat(0xcfcfc9, 0.5), jendela(t, 2.4, L - 2.4, 0, 4, 3, 0.2, 2.9, kusenHitam, { kolom: 4 }), 2.2); t.kulit.bidang([[0, 2.2, H], [L, 2.2, H], [L, 0, H], [0, 0, H]], putih)
      for (let i = 0, m = Math.max(2, Math.round(L / 6)); i <= m; i++) { const x = Math.min(L - 0.5, Math.max(0.5, (i * L) / m)); t.kulit.silinder(x, 0.6, -0.6, 1.3, 0.46, 0.46, 14, cat(0x5a5f62, 0.4), false); t.kulit.silinder(x, 0.6, 1.3, H, 0.44, 0.44, 14, putih, false) }
    })
    // the top storey is set back under a white slab that points toward the road
    const r = kotakRing(-ex + 1.5, y0 + 1.5, ex - 4, y1 - 1.5); t.kulit.poligon(kotakRing(-ex, y0, ex - 1, y1), top, dakBeton)
    tiapMuka(t, r, (L) => { t.dinding(0, L, top, top + H, putih, jendela(t, 0.4, L - 0.4, top, 3.2, 2.7, 0.8, 3.1, kusenHitam, { kolom: 2, d: 0.2, kaca: kacaGelap })) }); t.tiapSisi(kotakRing(-ex + 0.1, y0 + 0.1, ex - 1.1, y1 - 0.1), (L) => t.terali([0, 0, top], [L, 0, top], 1.1, cat(0xdfe0dd, 0.3, B.polos), 4, 1.8, 0.025, false))
    const z = top + H, p: Array<Xy> = [[-ex - 1, y0 - 1.2], [ex - 1, y0 - 1.2], [ex + 2.4, (y0 + y1) / 2], [ex - 1, y1 + 1.2], [-ex - 1, y1 + 1.2]]
    t.pelat(p, z, z + 0.75, dakLumut, putih, putih); t.kulit.poligon(insetRing(p, 0.35), z + 0.78, dakBeton); isiAtap(t, -ex + 3, y0 + 2, ex - 8, y1 - 2, z + 0.78, a, { toren: 2, ac: 7, antena: s0 > 0 ? 3 : 1 }); for (const y of [y0 + 1, y1 - 1]) t.kulit.kotak(ex - 2.4, y - 0.4, top, ex - 1.6, y + 0.4, z, putih, "ak")
  }
  // the link between them and its deep entrance porch
  t.kulit.kotak(-ex + 5, -3.8, H, ex - 11, 3.8, top - 2, putih); t.dalam(ex - 11, -3.6, Math.PI / 2, 0, () => tiraiKaca(t, 0, 7.2, H, top - 2.4, H, 1.2, 1.3, kacaBiru, kusenPutih, -0.03))
  t.kulit.kotak(ex - 12, -4.4, H + 0.5, ex + 7, 4.4, H + 1.25, putih, ""); for (const x of [ex - 5, ex + 0.5, ex + 5.8]) for (const y of [-3.6, 3.6]) { t.kulit.silinder(x, y, -0.6, 1.2, 0.44, 0.44, 14, cat(0x5a5f62, 0.4), false); t.kulit.silinder(x, y, 1.2, H + 0.5, 0.42, 0.42, 14, putih, false) }
  isiAtap(t, -ex + 6, -3, ex - 12, 3, top - 2, a, { toren: 2, ac: 4 })
}

/** Basic Science A: krem, tiap lantai berteritis putih lebar, kolom batu kali setinggi dua lantai, atap limas sirap. */
export function bscA(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), H = 3.9, n = 4, d = cat(0xddd0b0, 0.45), putih = cat(0xe4e0d4, 0.5), batu: Cat = { b: B.batukali, w: 0x6a645b, k: 0.4 }, top = n * H, W = 2.4
  const r = kotakRing(-ex + W, -ny + W, ex - W, ny - W)
  tiapMuka(t, r, (L, s) => {
    const m = Math.max(3, Math.round(L / 6.4)), p = L / m, l: Array<Lubang> = []
    for (let f = 0; f < n; f++) for (let i = 0; i < m; i++) { const u = i * p, z = f * H; if ((i + f) % 3 === 1) l.push({ a: u + 1, b: u + 2.6, z0: z + 1, z1: z + 2.7, d: 0.12, kaca: { ...kacaBiasa, buram: true, w: 0xb7bdb0 }, kusen: { cat: putih, kolom: 6, baris: [0.17, 0.33, 0.5, 0.67, 0.83], b: 0.04 }, lt: z }); else l.push({ a: u + 0.9, b: u + 1.35, z0: z + 1.1, z1: z + 2.9, d: 0.2, kaca: kacaGelap, kusen: { cat: kusenHitam }, lt: z }); l.push({ a: u + p - 2.6, b: u + p - 0.9, z0: z + 0.95, z1: z + 2.85, d: 0.2, kaca: kacaBiasa, kusen: { cat: kusenHitam, kolom: 2, baris: [0.65] }, lt: z }) }
    t.dinding(0, L, 0, top, d, l); t.kulit.kotak(0, -0.06, -0.6, L, 0, 1.0, batu, "nk"); t.kulit.kotak(0, -0.12, 1.0, L, 0, 1.35, putih, "nk")
    for (let i = 0; i <= m; i++) { const x = Math.min(L - 0.4, Math.max(0.4, i * p)); t.kolomBatu(x, -0.7, -0.6, 2 * H - 0.4, 0.56, 0.5, 0x6e675d); t.kulit.kotak(x - 0.36, -1.05, 2 * H - 0.4, x + 0.36, -0.1, top, d, "k") }
    for (let i = 0; i < 9; i++) t.ac(1 + a() * (L - 2), Math.floor(a() * n) * H + 0.2); void s
  })
  for (const f of [2, 3, 4]) {
    // broad shelves of eaves: white soffit panels, a stepped fascia, a strip of dark shingles on top
    const z = f * H - 0.3, w = f === 4 ? 2.9 : 2.3, luar = insetRing(r, -w)
    t.pelat(luar, z, z + 0.42, putih, putih, putih, f === 4 ? null : r); t.tembok(insetRing(r, -w - 0.12), z + 0.42, z + 0.66, putih); t.tiapSisi(luar, (L) => { for (let x = 0; x < L; x += 1.2) t.rinci.kotak(x, 0, z - 0.012, x + 0.025, w, z, cat(0xb9b4a5, 0.4), "ank") })
    if (f < 4) for (let i = 0; i < 4; i++) { const p0 = luar[i]!, p1 = luar[(i + 1) % 4]!, q0 = r[i]!, q1 = r[(i + 1) % 4]!; lereng(t, [[p0[0], p0[1], z + 0.62], [p1[0], p1[1], z + 0.62], [q1[0], q1[1], z + 1.3], [q0[0], q0[1], z + 1.3]], sirap(0x4b433c, 0.4)) }
  }
  atapLimas(t, -ex + W, -ny + W, ex - W, ny - W, top + 0.35, top + 7, 2.95, sirap(0x5b4c43, 0.45), lisPudar, putih); t.kulit.kotak(-ex + 5, 1.4, top + 2.2, -ex + 11, 8, top + 5, putih); t.kulit.kotak(-ex + 6, 2.2, top + 5, -ex + 10, 7, top + 5.1, cat(0x5a5f62, 0.4), "")
  // porch on stone columns at the corner of the road
  t.pelat([[ex - W - 1, -ny - 3], [ex + 1.6, -ny - 3], [ex + 1.6, 3], [ex - W - 1, 3]], 3.5, 3.95, putih, putih, putih); for (const y of [-ny - 2.2, -ny + 2.6, 2.2]) t.kolomBatu(ex + 0.8, y, -0.6, 3.5, 0.5, 0.45, 0x6e675d)
  tulis(t.kulit, "", 0, 0, 0.1, putih)
}

/**
 * GKU Barat: segi delapan bertiga lantai kuliah (4,73 m). Keempat muka utama dan belokannya bertirai kisi hitam dalam tiga
 * sabuk, di baliknya selasar dan tangga berpagar putih; di tengah muka serong bertumpuk balkon kotak merah muda. Tingginya
 * dari foto jalan yang kameranya dihitung, denahnya dari ortofoto.
 */
export function gkuBarat(t: Tukang, b: Building) {
  const K = Math.tan(Math.PI / 8), RL = 22.75, RW = 19.6, RB = 25.5, RE = 23.1, H = 4.73, LANGIT = 13.9
  const d = cat(0xd3d9db, 0.5), plafon = cat(0xbfc5c6, 0.4), dadu = cat(0xcb9685, 0.42), hitam = cat(0x2b2e36, 0.25, B.polos, 0.75, 0.15), tiang = cat(0x474b55, 0.3, B.polos, 0.6, 0.35), lis = cat(0xc4a59d, 0.35), genteng = cat(0xc08a6a, 0.5, B.spandek, 0.95), nok = cat(0x86412f, 0.4, B.polos, 0.9), kusen = cat(0xa3a8a8, 0.3, B.polos, 0.6, 0.2)
  const j = t.kulit, r = t.rinci
  t.di(b.rect.cx, b.rect.cy, 0.035)
  const segi = (q: number): Array<Xy> => Array.from({ length: 8 }, (_, i): Xy => { const g = Math.PI / 8 + (i * Math.PI) / 4 - Math.PI / 2; return [Math.cos(g) * (q / Math.cos(Math.PI / 8)), Math.sin(g) * (q / Math.cos(Math.PI / 8))] })
  const cincinDatar = (q0: number, q1: number, z: number, c: Cat, bawah: boolean, pilih: (i: number) => boolean = () => true) => { const u = segi(q0), v = segi(q1); for (let i = 0; i < 8; i++) { const n = (i + 1) % 8; if (pilih(i)) lereng(t, [[u[i]![0], u[i]![1], z], [u[n]![0], u[n]![1], z], [v[n]![0], v[n]![1], z], [v[i]![0], v[i]![1], z]], c, bawah) } }
  // ------------------------------------------------ the inner wall: three rows of clerestory glass on the splayed faces, one window a storey on the main ones
  t.tiapSisi(segi(RW), (L, i) => {
    const l: Array<Lubang> = [], kaca = (p: number, q: number, z0: number, z1: number, kolom: number) => l.push({ a: p, b: q, z0, z1, d: 0.16, kaca: kacaGelap, kusen: { cat: kusen, l: 0.06, b: 0.045, kolom, baris: [0.42] }, lt: Math.floor(z0 / H) * H })
    if (i % 2) {
      for (const [z0, z1] of [[2.1, 3.5], [5.7, 7.05], [11.4, 12.8]] as const) kaca(5.55, 8.45, z0, z1, 3)
      for (const x of [0.96, L - 2.48]) l.push({ a: x, b: x + 1.52, z0: 0, z1: 2.08, d: 0.08, pintu: cat(0x7f8899, 0.35, B.polos, 0.7) })
    } else for (const [z0, z1] of [[2.8, 4.4], [7.56, 9.15], [12.26, 13.85]] as const) { kaca(0.45, L - 0.45, z0, z1, 13); const w = (L - 0.9) / 13; for (let k = 0; k < 13; k++) r.kotak(0.45 + (k + 0.5) * w - 0.02, 0.1, z0, 0.45 + (k + 0.5) * w + 0.02, 0.15, z0 + (z1 - z0) * 0.42, kusen, "nka") }
    t.dinding(0, L, -0.7, LANGIT, d, l)
    if (i % 2) {
      for (const [p, q] of [[4.3, 5.15], [8.5, 9.1]] as const) j.kotak(p, -0.22, -0.7, q, 0, LANGIT, d, "nka")
      for (const x of [0.96, L - 2.48]) { const beton = cat(0xa39c8f, 0.7, B.beton); j.kotak(x - 0.4, -1.1, -0.6, x + 1.92, 0, 0, beton, "nk"); j.kotak(x - 0.4, -1.45, -0.6, x + 1.92, -1.1, -0.18, beton, "nk") }
      for (const x of [0.96, L - 2.48]) { for (const s of [0.52, 0.86]) r.kotak(x + s, 0.05, 0.5, x + s + 0.14, 0.082, 1.75, cat(0x23272c, 0.1, B.polos, 0.3), "nk"); r.kotak(x + 0.75, 0.05, 0.02, x + 0.77, 0.082, 2.06, cat(0x4c535f), "nk"); j.kotak(x + 0.55, -0.07, 2.22, x + 0.97, 0, 2.4, cat(0x2f8e8a, 0.2, B.polos, 0.6), "n") }
    }
    if (i === 3) {
      const sempit = (teks: string, tinggi: number) => { const w = lebarTulisan(teks, tinggi, { font: "serif" }); return w > 0 ? 3.3 / w : 1 }
      tulis(j, "GEDUNG KULIAH UMUM BARAT", 2.45, 2.86, 0.19, hitamHuruf, { rata: "tengah", font: "serif", tebal: 0.03, lebar: sempit("GEDUNG KULIAH UMUM BARAT", 0.19) }); tulis(j, "WARDAH FOUNDATION", 2.45, 2.5, 0.27, hitamHuruf, { rata: "tengah", font: "serif", tebal: 0.03, lebar: sempit("WARDAH FOUNDATION", 0.27) })
      j.kotak(0.28, -0.04, 1.3, 0.62, 0, 1.92, cat(0x3a3430, 0.3, B.polos, 0.5), "n"); for (let k = 0; k < 7; k++) r.kotak(0.33, -0.043, 1.4 + k * 0.066, 0.57 - (k % 3) * 0.04, -0.04, 1.42 + k * 0.066, cat(0xb9b2a4), "nk")
    }
    if (i === 2) {
      // the notice board by the entrance: cork, a pale frame, sheets of paper pinned askew
      const a = seeded(b.id); j.kotak(12.6, -0.06, 0.85, 14.55, 0, 1.96, cat(0x9a5a45, 0.4, B.kayu), "n"); r.kotak(12.66, -0.066, 0.91, 14.49, -0.06, 1.9, cat(0x8a5a40, 0.6, B.papan), "n")
      for (let k = 0; k < 9; k++) { const x = 12.8 + (k % 5) * 0.34 + a() * 0.06, z = 1.02 + Math.floor(k / 5) * 0.42 + a() * 0.06; r.bidang([[x, -0.07, z], [x + 0.21, -0.07, z + (a() - 0.5) * 0.03], [x + 0.21, -0.07, z + 0.3], [x, -0.07, z + 0.3 + (a() - 0.5) * 0.03]], cat([0xe6e2d6, 0xd9d9d0, 0xc9b98c, 0xb8c4cc][k % 4]!, 0.15, B.polos)) }
    }
  })
  cincinDatar(RL, RW, LANGIT, plafon, true)
  // ------------------------------------------------ galleries half a storey up on the main faces; white parapets of the stairs on the splayed ones
  cincinDatar(22.45, RW, 8.05, cat(0x9c968a, 0.6, B.beton), false, (i) => i % 2 === 1); cincinDatar(22.45, RW, 7.55, plafon, true, (i) => i % 2 === 1)
  t.tiapSisi(segi(22.45), (L, i) => {
    if (i % 2) { j.kotak(0, 0, 7.55, L, 0.2, 8.05, d, "nk"); j.balok([0.3, 0.6, 7.5], [L - 0.3, 0.6, 7.5], 0.07, 0.07, hitam, false) }
    else for (const s of [1, -1] as const) {
      const X = (e: number) => s > 0 ? e : L - e, D = 22.45 - RW
      for (const jalur of [[[0, 9.25], [1.6, 10.1], [4.75, 11.65]], [[0, 5.25], [0.95, 5.5], [4.75, 5.5]]] as ReadonlyArray<ReadonlyArray<readonly [number, number]>>) for (let k = 0; k + 1 < jalur.length; k++) {
        const [e0, z0] = jalur[k]!, [e1, z1] = jalur[k + 1]!, [u, v] = s > 0 ? [z0, z1] : [z1, z0], P = X(e0), Q = X(e1), xp = Math.min(P, Q), xq = Math.max(P, Q), h = 1.16, w = 0.12
        j.bidang([[xp, 0, u - h], [xq, 0, v - h], [xq, 0, v], [xp, 0, u]], d); j.bidang([[xq, w, v - h], [xp, w, u - h], [xp, w, u], [xq, w, v]], d); j.bidang([[xp, 0, u], [xq, 0, v], [xq, w, v], [xp, w, u]], d); j.balok([xp, w / 2, u + 0.03], [xq, w / 2, v + 0.03], 0.07, 0.05, hitam, true)
        const dekat = (x: number) => Math.min(Math.max(x, D * K), L - D * K), lantai = (z: number, bawah: boolean) => lereng(t, [[xp, 0, u - h + z], [xq, 0, v - h + z], [dekat(xq), D, v - h + z], [dekat(xp), D, u - h + z]], bawah ? plafon : cat(0x9c968a, 0.6, B.beton), bawah); lantai(0.16, false); lantai(0, true)
        r.balok([dekat(xp), D - 0.07, u - 0.1], [dekat(xq), D - 0.07, v - 0.1], 0.04, 0.04, hitam, true)
      }
    }
  })
  // ------------------------------------------------ the black screen: three belts of slats between steel posts, a dark recess under the eaves
  const sabuk = [[2.96, 5.06], [7.63, 9.8], [12.47, 13.82]] as const, SENDI = [1.55, 4.22, 6.84, 9.03, 11.21, 13.46, 15.65, 17.3]
  t.tiapSisi(segi(RL), (L, i) => {
    j.kotak(0, 0, 13.82, L, 0.1, 14.4, hitam, "k")
    const petak: ReadonlyArray<readonly [number, number]> = i % 2 ? [[0.18, L - 0.18]] : [[0.18, 4.05], [L - 4.05, L - 0.18]]
    for (const [p, q] of petak) for (const [z0, z1] of sabuk) {
      j.kotak(p, -0.02, z0, q, 0.05, z0 + 0.17, hitam, ""); const n = Math.round((z1 - z0 - 0.2) / 0.118); for (let k = 0; k <= n; k++) { const z = z0 + 0.2 + ((z1 - z0 - 0.24) * k) / n; j.kotak(p, -0.025, z, q, 0.03, z + 0.056, hitam, "bt") }
    }
    for (const x of i % 2 ? SENDI : [2.08, L - 2.08]) j.kotak(x - (i % 2 ? 0.036 : 0.022), -0.08, 2.92, x + (i % 2 ? 0.036 : 0.022), -0.025, 13.9, tiang, "k")
    for (const x of i % 2 ? [0.17, L - 0.17] : [0.17, 4.08, L - 4.08, L - 0.17]) j.kotak(x - 0.055, -0.11, 2.92, x + 0.055, 0.03, 13.95, tiang, "k")
    // braces that hold the belts to the stairs behind
    for (const x of i % 2 ? SENDI : [2.08, L - 2.08]) for (const z of [4.55, 9.1]) r.balok([x, 0.03, z], [x + (i % 2 && x > L / 2 ? 0.9 : -0.9), 0.5, z - 0.45], 0.05, 0.05, hitam, true)
  })
  // ------------------------------------------------ four salmon boxes and a cover slab on every splayed face
  t.tiapSisi(segi(RB), (L, i) => {
    if (i % 2) return
    const c = L / 2, p = c - 4.45, q = c + 4.45, D = RB - RW, tingkat = [[-0.7, 2.61], [3.66, 5.62], [6.71, 8.67], [9.83, 11.7]] as const
    tingkat.forEach(([z0, z1], k) => {
      j.kotak(p, 0, z0, q, 0.15, z1, dadu, ""); for (const x of [p, q - 0.15]) j.kotak(x, 0.15, z0, x + 0.15, D, z1, dadu, "ns")
      j.kotak(p + 0.15, 0.15, z0 + 0.04, q - 0.15, D, z0 + 0.24, k ? plafon : cat(0x9c968a, 0.6, B.beton), "nsbt"); r.kotak(p - 0.015, -0.015, z1, q + 0.015, 0.165, z1 + 0.03, hitam, "k"); for (const x of [p - 0.015, q - 0.15]) r.kotak(x, 0.165, z1, x + 0.165, D, z1 + 0.03, hitam, "kn")
      const atas = k < 3 ? tingkat[k + 1]![0] : 12.95; for (const x of [c - 1.6, c + 1.6]) j.kotak(x - 0.07, 0.35, z1 - 0.6, x + 0.07, 0.7, atas + 0.04, dadu, "ka"); if (k === 0) t.jeruji([p + 0.1, 0.08, z1 + 0.04], [q - 0.1, 0.08, z1 + 0.04], atas - z1 - 0.06, hitam, 0.15, 0.022)
    })
    t.kulit.kotak(p - 0.06, -0.08, 12.95, q + 0.06, D - 2.3, 13.18, cat(0xa8a59b, 0.85, B.dak), "k"); j.bidang([[p - 0.06, D - 2.3, 12.95], [q + 0.06, D - 2.3, 12.95], [q + 0.06, -0.08, 12.95], [p - 0.06, -0.08, 12.95]], plafon); r.kotak(p - 0.08, -0.1, 13.12, q + 0.08, -0.08, 13.2, hitam, "n")
    if (i === 0) for (const x of [c - 2.4, c + 2.4]) { j.silinder(x, 1.35, 13.18, 15.1, 0.95, 0.98, 26, cat(0xe9e9e4, 0.4, B.polos, 0.55), false); j.silinder(x, 1.35, 15.1, 15.42, 0.98, 0.3, 26, cat(0xe9e9e4, 0.4, B.polos, 0.55), true); for (const z of [13.6, 14.1, 14.6]) r.silinder(x, 1.35, z, z + 0.04, 1, 1, 26, cat(0xcfd0ca, 0.4, B.polos), false) }
  })
  // ------------------------------------------------ fascia, two slopes up to the ring round the open well
  t.tiapSisi(segi(RE), (L) => { j.kotak(-0.02, 0, 14.38, L + 0.02, 0.07, 14.87, lis, "nk"); j.kotak(-0.05, -0.04, 14.86, L + 0.05, 0.1, 14.91, hitam, "n") }); cincinDatar(RE, RL - 0.05, 14.38, hitam, true)
  const c = [23.2, 15, 6.2].map(segi), z = [14.9, 18.3, 20.9]
  for (let i = 0; i < 8; i++) {
    const n = (i + 1) % 8, P = (q: number, u: number, dz = 0): V3 => [c[q]![u]![0], c[q]![u]![1], z[q]! + dz]
    for (const q of [0, 1]) { lereng(t, [P(q, i), P(q, n), P(q + 1, n), P(q + 1, i)], q === 1 && i === 1 ? cat(0xb25a4b, 0.4, B.spandek, 0.95) : i === 7 && q === 0 ? cat(0xb98062, 0.5, B.spandek, 0.95) : genteng); j.balok(P(q, i, 0.05), P(q + 1, i, 0.05), 0.2, 0.08, nok, false) }
    j.balok(P(1, i, 0.05), P(1, n, 0.05), 0.18, 0.08, nok, false); j.balok(P(2, i, 0.02), P(2, n, 0.02), 0.55, 0.12, cat(0x7d5646, 0.5, B.polos, 0.9), true)
    j.bidang([P(2, i), P(2, n), [c[2]![n]![0], c[2]![n]![1], LANGIT], [c[2]![i]![0], c[2]![i]![1], LANGIT]].reverse() as Array<V3>, d)
  }
  // ------------------------------------------------ the court under the well: galleries on every storey, a tiled floor
  cincinDatar(9, 6.2, LANGIT, plafon, true)
  t.tiapSisi([...segi(9)].reverse(), (L) => { t.dinding(0, L, 0, LANGIT, cat(0xd9d8d1, 0.5), jendela(t, 0.5, L - 0.5, 0, 3.4, 1.4, 0, 2.4, kusenHitam, { kolom: 2 }), 2); for (const f of [1, 2]) { j.kotak(0, -0.1, f * H - 0.3, L, 2, f * H, d, "n"); j.kotak(0, -0.1, f * H, L, 0.05, f * H + 1, dadu, "k") } })
  j.poligon(segi(9), 0.03, { b: B.keramik, w: 0x9d968a, k: 0.5 })
}

/** Laboratorium konversi energi: badan putih tiga lantai, tritisan beton bertingkat, atap logam krem. */
export function lpkee(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), H = 3.8, n = 3, top = n * H, d = cat(0xe5e2d7, 0.6)
  tiapMuka(t, kotakRing(-ex + 1, -ny + 1, ex - 1, ny - 1), (L, s) => {
    const l: Array<Lubang> = []; for (let f = 0; f < n; f++) l.push(...jendela(t, 0.3, L - 0.3, f * H, 4.3, 3.9, 0.95, 3, kusenPutih, { kolom: 5, d: 0.5, baris: [0.4] })); t.dinding(0, L, 0, top, d, l)
    for (let f = 1; f <= n; f++) t.kulit.kotak(0, -1.15, f * H - 0.4, L, 0, f * H - 0.18, d, "n"); for (let i = 0, m = Math.round(L / 8.6); i <= m; i++) { const x = (i * L) / m; t.kulit.kotak(x - 0.17, -1.15, 0, x + 0.17, 0, top, d, "nk") } for (let i = 0; i < L / 4; i++) t.ac(1 + a() * (L - 2), Math.floor(a() * n) * H + 0.1, -0.1); if (s === "n") tulis(t.kulit, "SEKOLAH TEKNIK ELEKTRO DAN INFORMATIKA", L / 2, top - 0.6, 0.5, hitamHuruf, { rata: "tengah", font: "serif", y: -1.15 })
  })
  atapLimas(t, -ex + 1, -ny + 1, ex - 1, ny - 1, top + 0.2, top + 3.6, 1.3, cat(0xd9d0b4, 0.45, B.spandek, 0.9), d, d, 0.4); isiAtap(t, -4, -ny - 0.4, 4, -ny + 0.4, top, a, { toren: 0, ac: 0, pipa: false })
}

/** Sayap panjang sederhana beratap pelana sirap: Teknik Lingkungan, Pengembangan SDA, laboratorium di belakang. */
export function sayapPanjang(t: Tukang, b: Building, o: { h?: number; lantai?: 1 | 2; warna?: number; atap?: Cat; naik?: number; nama?: string; pita?: number }) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), h = o.h ?? 6.6, d = cat(o.warna ?? 0xe2ddcf, 0.55), n = o.lantai ?? 2, panjangX = ex > ny
  tiapMuka(t, kotakRing(-ex + 1.2, -ny + 1.2, ex - 1.2, ny - 1.2), (L, s) => {
    const l: Array<Lubang> = []; for (let f = 0; f < n; f++) { const z = (f * h) / n; l.push(...jendela(t, 0.4, L - 0.4, z, 3.3, 2.4, 0.95, 2.75, kusenHitam, { kolom: 3, d: 0.15, baris: [0.6], lewati: (i) => f === 0 && i % 4 === 1 })); if (f === 0) l.push(...t.jajar(0.4, L - 0.4, 3.3, 1.4, (p, q, i) => i % 4 === 1 ? { a: p, b: q, z0: 0, z1: 2.35, d: 0.12, pintu: kayuTua, kusen: { cat: kusenHitam, kolom: 2, baris: [0.8] } } : null)) }
    t.dinding(0, L, -0.3, h, d, l); t.kulit.kotak(0, -0.05, -0.4, L, 0, 0.8, { b: B.batukali, w: 0x857b6d, k: 0.4 }, "nk"); if (n > 1) t.kulit.kotak(0, -0.7, h / 2 - 0.3, L, 0, h / 2 - 0.12, d, "n"); for (let i = 0; i < L / 8; i++) t.ac(1 + a() * (L - 2), Math.floor(a() * n) * (h / n) + 0.3)
    if (o.nama && s === "s") tulis(t.kulit, o.nama, L / 2, h / 2 + 0.02, 0.36, hitamHuruf, { rata: "tengah", font: "serif" })
  })
  const atap = o.atap ?? sirap(0x6b625a, 0.5); atapPelana(t, -ex + 1.2, -ny + 1.2, ex - 1.2, ny - 1.2, h, h + (o.naik ?? 3.6), 1.1, panjangX ? "x" : "y", atap, cat(0x4a3b33, 0.3, B.polos), d)
  if (o.pita) t.kulit.kotak(-ex + 14, -ny + 0.3, h - 0.1, ex - 8, -ny + 0.7, h + 0.25, cat(o.pita, 0.4), "")
}

/** Paviliun terbuka: atap limas sirap di atas kolom batu atau baja. */
export function paviliunTerbuka(t: Tukang, b: Building, o: { h?: number; puncak?: number; batu?: boolean; atap?: Cat; dinding?: number } = {}) {
  const { ex, ny } = bingkai(t, b), h = o.h ?? 3.3, nx = Math.max(1, Math.round((2 * ex - 1.6) / 4.2)), my = Math.max(1, Math.round((2 * ny - 1.6) / 4.2))
  for (let i = 0; i <= nx; i++) for (let k = 0; k <= my; k++) { if (i > 0 && i < nx && k > 0 && k < my) continue; const x = -ex + 0.8 + (i * (2 * ex - 1.6)) / nx, y = -ny + 0.8 + (k * (2 * ny - 1.6)) / my; if (o.batu) t.kolomBatu(x, y, -0.3, h, 0.32, 0.28, 0x7a7064); else t.kulit.kotak(x - 0.11, y - 0.11, -0.3, x + 0.11, y + 0.11, h, cat(0xd8d4c8, 0.5), "ak") }
  t.pelat(kotakRing(-ex, -ny, ex, ny), -0.5, 0.05, { b: B.keramik, w: 0x8b857a, k: 0.5 }, betonAbu, null); atapLimas(t, -ex + 0.5, -ny + 0.5, ex - 0.5, ny - 0.5, h, o.puncak ?? h + Math.min(ex, ny) * 0.75, 0.9, o.atap ?? sirap(0x5b4c43, 0.45), cat(0x4a3b33, 0.3, B.polos), kayuTua)
  if (o.dinding) tiapMuka(t, kotakRing(-ex + 2.2, -ny + 2.2, ex - 2.2, ny - 2.2), (L) => t.dinding(0, L, 0, h, cat(o.dinding!, 0.5), jendela(t, 0.3, L - 0.3, 0, 2.8, 1.9, 0.9, 2.4, kusenHitam, { kolom: 2 })))
  for (let i = 0; i < 3; i++) { const x = -ex + 1.6 + i * Math.min(2.6, ex * 0.6); t.rinci.kotak(x, -0.35, 0.42, x + 1.5, 0.05, 0.47, cat(0x7a5a3c, 0.3, B.kayu), ""); for (const e of [0.1, 1.3]) t.rinci.kotak(x + e, -0.3, 0.05, x + e + 0.08, 0, 0.42, cat(0x4a4d50, 0.2, B.polos), "ak") }
}

/** Kantin: atap logam lebar di atas rangka baja, kios di belakangnya, meja dan kursi berwarna. */
export function kantin(t: Tukang, b: Building, warna: number) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), baja = cat(0x5d676d, 0.3, B.polos, 0.8, 0.2), h = 4
  tiapMuka(t, kotakRing(-ex + 0.8, ny - 4.6, ex - 0.8, ny - 0.8), (L) => t.dinding(0, L, 0, 3.4, cat(warna, 0.5), t.jajar(0.4, L - 0.4, 3.2, 2.5, (p, q) => ({ a: p, b: q, z0: 1, z1: 2.6, d: 0.4, kaca: { ...kacaGelap, nyala: 0.9 }, kusen: { cat: aluminium }, lt: 0 }))))
  for (let x = -ex + 0.7, n = Math.max(1, Math.round((2 * ex - 1.4) / 4.6)), s = (2 * ex - 1.4) / n; x <= ex - 0.6; x += s) for (const y of [-ny + 0.7, ny - 5]) t.kulit.silinder(x, y, -0.3, h, 0.09, 0.09, 10, baja, false)
  atapPelana(t, -ex, -ny, ex, ny, h, h + ny * 0.3 + 0.5, 0.6, ex > ny ? "x" : "y", cat(0x8f9694, 0.5, B.spandek, 0.9), baja, baja); t.pelat(kotakRing(-ex, -ny, ex, ny), -0.5, 0.04, { b: B.keramik, w: 0xa19a8d, k: 0.5 }, betonAbu, null)
  const w = [0xc9432f, 0x2b63a8, 0xe0a72e, 0x3c8a4e]
  for (let i = 0; i < (ex * ny) / 9; i++) { const x = -ex + 2 + a() * (2 * ex - 4), y = -ny + 1.6 + a() * Math.max(0.5, 2 * ny - 8); mejaMakan(t, x, y, w[Math.floor(a() * 4)]!) }
}
export function mejaMakan(t: Tukang, x: number, y: number, w: number) {
  const c = cat(w, 0.2, B.polos, 0.7), p = cat(0xdcd8cd, 0.3, B.polos, 0.6), k = cat(0x4a4d50, 0.2, B.polos)
  t.rinci.kotak(x - 0.6, y - 0.38, 0.72, x + 0.6, y + 0.38, 0.76, p, ""); t.rinci.kotak(x - 0.04, y - 0.04, 0, x + 0.04, y + 0.04, 0.72, k, "ak"); for (const [dx, dy] of [[-0.35, -0.7], [0.35, -0.7], [-0.35, 0.7], [0.35, 0.7]] as const) { t.rinci.kotak(x + dx - 0.2, y + dy - 0.2, 0.43, x + dx + 0.2, y + dy + 0.2, 0.47, c, ""); t.rinci.kotak(x + dx - 0.2, y + dy + (dy < 0 ? -0.2 : 0.16), 0.47, x + dx + 0.2, y + dy + (dy < 0 ? -0.16 : 0.2), 0.85, c, ""); for (const u of [-0.17, 0.15]) for (const v of [-0.17, 0.15]) t.rinci.kotak(x + dx + u, y + dy + v, 0, x + dx + u + 0.025, y + dy + v + 0.025, 0.43, k, "ak") }
}

/** Sasana Budaya Ganesha: balai kipas beton besar; atapnya bertingkat mengipas dari panggung, muka putih panjang di timur. */
export function sabuga(t: Tukang, b: Building) {
  const a = seeded(b.id), beton = cat(0x9d968b, 0.8, B.dak), sisi = cat(0xb7b1a5, 0.75, B.beton), putih = cat(0xe5e3dc, 0.55), Cx = -214, Cy = 551, lumut = cat(0x6d7063, 0.8, B.dak)
  t.di(0, 0, 0)
  const p = (r: number, g: number): Xy => [Cx + Math.cos(g) * r, Cy + Math.sin(g) * r], a0 = Math.PI * 0.53, a1 = Math.PI * 1.47, n = 40
  // terraces of roof fall away from the stage house; the walls below lean on concrete fins
  const tingkat = [[0, 17.5], [21, 17], [34, 15.2], [47, 13], [58, 10.4], [68, 7.2]] as const
  for (let k = 0; k + 1 < tingkat.length; k++) {
    const [r0, z0] = tingkat[k]!, [r1, z1] = tingkat[k + 1]!, q = 2
    t.kulit.kisi(Array.from({ length: q + 1 }, (_, i) => Array.from({ length: n + 1 }, (_, j): V3 => { const g = a0 + ((a1 - a0) * j) / n, [x, y] = p(r0 + ((r1 - r0) * i) / q, g); return [x, y, z0 + ((z1 + 0.7 - z0) * i) / q] })), beton, true)
    t.kulit.busur(Cx, Cy, r1, z1 - 0.6, z1 + 0.7, n, sisi, a0, a1); for (let j = 0; j <= n; j += 2) { const g = a0 + ((a1 - a0) * j) / n, u = p(r0 + 0.5, g), v = p(r1, g); t.kulit.balok([u[0], u[1], z0 + 0.12], [v[0], v[1], z1 + 0.82], 0.35, 0.3, sisi, false) }
  }
  t.kulit.busur(Cx, Cy, 66, -1, 7.2, n, sisi, a0, a1); for (let j = 0; j <= n; j++) { const g = a0 + ((a1 - a0) * j) / n, [x, y] = p(66, g); t.dalam(x, y, g + Math.PI / 2, 0, () => { t.kulit.kotak(-0.35, -3.2, -1.5, 0.35, 0, 6.4, sisi, "nk"); if (j < n) { t.lembarKaca(1.1, 4.2, 0.4, 3.2, kacaGelap, -0.05, 0); t.kusen(1.1, 4.2, 0.4, 3.2, { cat: kusenHitam, kolom: 4, baris: [0.7] }, -0.06); t.kulit.kotak(0.35, -2.8, 3.6, 4.9, 0, 3.95, putih, "n") } }) }
  // the central spine runs west from the foyer
  t.kulit.kotak(Cx - 62, Cy - 9.5, -1, Cx, Cy + 9.5, 18.4, putih); t.kulit.poligon(kotakRing(Cx - 62, Cy - 9.5, Cx, Cy + 9.5), 18.45, cat(0xd8d6ce, 0.6, B.dak)); t.kulit.kotak(Cx - 46, Cy - 2, 18.4, Cx - 21, Cy + 1.6, 18.9, cat(0x8f938f, 0.4, B.spandek)); for (const y of [Cy - 9.8, Cy + 9.3]) t.kulit.kotak(Cx - 62.4, y, 17.8, Cx, y + 0.5, 19.2, putih, "k")
  // the long white front with its rounded foyer and the bridge over the moat of steps
  const x0 = -214, x1 = -200
  for (const [y0, y1] of [[487, 541], [562, 621]] as const) {
    tiapMuka(t, kotakRing(x0, y0, x1, y1), (L, s) => { t.dinding(0, L, -4, 9, putih, s === "t" ? [...jendela(t, 1, L - 1, 0, 3.4, 2.6, 0.9, 3.0, kusenHitam, { kolom: 3, d: 0.5, kaca: kacaGelap }), ...jendela(t, 1, L - 1, 4, 3.4, 2.6, 0.9, 3.4, kusenHitam, { kolom: 3, d: 0.5, kaca: kacaGelap })] : []); if (s === "t") { for (let x = 0; x <= L; x += L / Math.round(L / 6.8)) t.kulit.kotak(x - 0.3, -1.6, -4, x + 0.3, 0, 9.6, putih, "nk"); t.kulit.kotak(-0.3, -1.7, 8.2, L + 0.3, 0, 9.6, putih, "n"); t.kulit.kotak(0, -1.5, 3.5, L, 0, 3.8, putih, "n") } }); atapDatar(t, kotakRing(x0, y0, x1, y1), 9, 0.6, lumut, putih); isiAtap(t, x0 + 2, y0 + 4, x1 - 2, y1 - 4, 9, a, { toren: 2, ac: 6 })
  }
  const g = Array.from({ length: 17 }, (_, i) => -Math.PI / 2 + (i / 16) * Math.PI); t.kulit.busur(-206, 551.5, 11, -4, 11.4, 24, putih, -Math.PI / 2, Math.PI / 2); t.kulit.kotak(-216, 540.5, -4, -206, 562.5, 11.4, putih); t.kulit.kisi([0, 1].map((k) => g.map((q): V3 => [-206 + Math.cos(q) * 11.6 * (k ? 0.05 : 1), 551.5 + Math.sin(q) * 11.6 * (k ? 0.6 : 1), 11.4 + k * 1.5])), cat(0xc9c5b8, 0.6, B.dak)); for (let i = 1; i < 16; i++) { const q = g[i]!; t.dalam(-206 + Math.cos(q) * 11.02, 551.5 + Math.sin(q) * 11.02, q + Math.PI / 2, 0, () => { t.lembarKaca(-0.8, 0.8, 0.3, 8.4, kacaBiru, -0.03, 0); t.kusen(-0.8, 0.8, 0.3, 8.4, { cat: kusenPutih, kolom: 1, baris: [0.2, 0.4, 0.6, 0.8] }, -0.04) }) }
  t.pelat(kotakRing(-196, 548.6, -178, 554.2), -0.5, 0, { b: B.keramik, w: 0x9c958a, k: 0.5 }, putih, putih); for (const y of [548.7, 554.1]) t.kulit.kotak(-196, y - 0.12, 0, -178, y + 0.12, 1, putih, "k")
  t.dalam(-194.95, 551.5, Math.PI / 2, 0, () => tulis(t.kulit, "SASANA BUDAYA GANESHA", 0, 9.4, 0.8, cat(0x5a4a36, 0.1, B.polos), { font: "serif", rata: "tengah", tebal: 0.12 }))
}

/** Masjid Salman: rangka beton putih meruncing, kisi kayu merah tua, atap beton lengkung yang mengambang tanpa tiang di dalamnya. */
export function salman(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), putih = cat(0xe9e6de, 0.4), kisi = cat(0x5a2f33, 0.25, B.polos), batu: Cat = { b: B.batubelah, w: 0x45423e, k: 0.35 }, atap = cat(0xa09b91, 0.7, B.beton), P = 1.6, z1 = 5.0, z2 = 8.6, A = ex - 0.3, Bv = ny - 0.3, X = ex + 3.9, Y = ny + 3.9
  tiapMuka(t, kotakRing(-A + 1.5, -Bv + 1.5, A - 1.5, Bv - 1.5), (L) => { t.dinding(0, L, -1.5, P, batu) }); t.pelat(kotakRing(-A, -Bv, A, Bv), P - 0.3, P, { b: B.papan, w: 0x8a5a34, k: 0.1, r: 0.6 }, putih, putih)
  tiapMuka(t, kotakRing(-A, -Bv, A, Bv), (L, s) => {
    const m = Math.round(L / 5.4), p = L / m
    for (let i = 0; i <= m; i++) { const x = i * p; t.kulit.bidang([[x - 0.3, -0.75, -1.4], [x + 0.3, -0.75, -1.4], [x + 0.24, -0.3, z2 + 0.9], [x - 0.24, -0.3, z2 + 0.9]], putih); t.kulit.bidang([[x + 0.3, -0.75, -1.4], [x + 0.3, 0.1, -1.4], [x + 0.24, 0.1, z2 + 0.9], [x + 0.24, -0.3, z2 + 0.9]], putih); t.kulit.bidang([[x - 0.3, 0.1, -1.4], [x - 0.3, -0.75, -1.4], [x - 0.24, -0.3, z2 + 0.9], [x - 0.24, 0.1, z2 + 0.9]], putih); t.kulit.kotak(x - 0.24, -0.3, z2 + 0.88, x + 0.24, 0.1, z2 + 0.9, putih, "k") }
    for (const z of [z1, z2]) t.kulit.kotak(0, -0.25, z - 0.25, L, 0.05, z + 0.25, putih, "")
    t.kulit.kotak(0, -0.2, P, L, -0.05, P + 0.95, putih, "k"); for (let i = 0; i < m; i++) {
      const x0 = i * p + 0.32, x1 = (i + 1) * p - 0.32, c = (x0 + x1) / 2; if (i % 2 === 0) { t.jeruji([x0, -0.12, P + 0.95], [x1, -0.12, P + 0.95], 0.35, cat(0x2f2a28, 0.1, B.polos), 0.3, 0.025) }
      // the lattice: a grid with a triangle turned in every square
      t.kulit.bidang([[x0, 0.03, z1 + 0.25], [x1, 0.03, z1 + 0.25], [x1, 0.03, z2 - 0.25], [x0, 0.03, z2 - 0.25]], cat(0x2a1a1c, 0.1, B.polos)); t.kulit.kotak(c - 0.1, -0.14, z1 + 0.25, c + 0.1, 0.03, z2 - 0.25, kisi, "nka")
      const q = 0.42, nx = Math.round((x1 - x0) / q), nz = Math.round((z2 - z1 - 0.5) / q), dx = (x1 - x0) / nx, dz = (z2 - z1 - 0.5) / nz; for (let u = 0; u <= nx; u++) t.kulit.kotak(x0 + u * dx - 0.02, -0.08, z1 + 0.25, x0 + u * dx + 0.02, 0, z2 - 0.25, kisi, "nka"); for (let v = 0; v <= nz; v++) t.kulit.kotak(x0, -0.08, z1 + 0.25 + v * dz - 0.02, x1, 0, z1 + 0.25 + v * dz + 0.02, kisi, "nbt")
      for (let u = 0; u < nx; u++) for (let v = 0; v < nz; v++) { const X = x0 + u * dx, Z = z1 + 0.25 + v * dz; t.rinci.balok([X + 0.02, -0.05, Z + 0.04], [X + dx / 2, -0.05, Z + dz - 0.04], 0.03, 0.04, kisi, false); t.rinci.balok([X + dx - 0.02, -0.05, Z + 0.04], [X + dx / 2, -0.05, Z + dz - 0.04], 0.03, 0.04, kisi, false) }
    } void s
  })
  // the roof: a shallow bowl of bare concrete whose rim rises outward; ribs and beams stand on top of the rim
  t.kulit.kotak(-A + 0.6, -Bv + 0.6, z2 + 0.2, A - 0.6, Bv - 0.6, z2 + 1.2, cat(0x35322f, 0.2, B.polos), "k")
  const nx = 16, my = 16, W = 4.6, z3 = z2 + 3.62, zd = z2 + 2.72, tepi = (u: number, v: number) => z2 + 1.15 + 1.9 * Math.pow(Math.max(Math.abs(u), Math.abs(v)), 2.2), c = Array.from({ length: my + 1 }, (_, i) => Array.from({ length: nx + 1 }, (_, k): V3 => { const u = (k / nx) * 2 - 1, v = (i / my) * 2 - 1; return [u * X, v * Y, tepi(u, v)] }))
  t.kulit.kisi(c, atap, true); const r: Array<V3> = [...c[0]!, ...c.slice(1).map((q) => q[nx]!), ...[...c[my]!].reverse().slice(1), ...[...c].reverse().slice(1).map((q) => q[0]!)]; for (let i = 0; i + 1 < r.length; i++) { const p = r[i]!, q = r[i + 1]!; t.kulit.bidang([[p[0], p[1], p[2]], [q[0], q[1], q[2]], [q[0], q[1], z3], [p[0], p[1], z3]], atap) }
  const rusuk = cat(0x8b877d, 0.8, B.beton), jelaga = cat(0x34312e, 0.7, B.dak), dek = cat(0x6d675d, 0.75, B.dak), xi = X - W, yi = Y - W, luar = kotakRing(-X, -Y, X, Y), dalam = kotakRing(-xi, -yi, xi, yi)
  t.kulit.poligon(dalam, zd, dek); t.kulit.balok([-xi * 0.45, yi * 0.1, zd + 0.02], [xi * 0.5, yi * 0.02, zd + 0.02], 0.5, 0.03, cat(0x99948a, 0.7, B.dak))
  for (let i = 0; i < 4; i++) { const p = luar[i]!, q = luar[(i + 1) % 4]!, m = dalam[(i + 1) % 4]!, n = dalam[i]!, e = z2 + 3.2; t.kulit.bidang([[p[0], p[1], e], [q[0], q[1], e], [m[0], m[1], z2 + 2.5], [n[0], n[1], z2 + 2.5]], jelaga) }
  const kotak = (x0: number, y0: number, x1: number, y1: number) => t.kulit.kotak(x0, y0, z2 + 2.4, x1, y1, z3, rusuk, "k"), g = 0.17
  for (const k of [-1, 1]) {
    kotak(-X, k * (Y - g) - g, X, k * (Y - g) + g); kotak(k * (X - g) - g, -Y + 2 * g, k * (X - g) + g, Y - 2 * g); kotak(-xi - g, k * yi - g, xi + g, k * yi + g); kotak(k * xi - g, -yi + g, k * xi + g, yi - g)
    for (let i = 0; i <= 7; i++) { const u = -xi + (i * 2 * xi) / 7, v = -yi + (i * 2 * yi) / 7; t.kulit.kotak(u - 0.09, Math.min(k * yi, k * Y), z2 + 2.4, u + 0.09, Math.max(k * yi, k * Y), z3 - 0.1, rusuk, "k"); t.kulit.kotak(Math.min(k * xi, k * X), v - 0.09, z2 + 2.4, Math.max(k * xi, k * X), v + 0.09, z3 - 0.1, rusuk, "k") }
    for (const h of [-1, 1]) t.kulit.balok([k * xi, h * yi, z3 - 0.35], [k * (X - g), h * (Y - g), z3 - 0.35], 0.18, 0.5, rusuk, false)
  }
  // the terrace on the lawn side, a pale strip of paving between the columns and the grass
  t.kulit.kotak(A + 0.5, -Bv - 1, -1.2, A + 4.4, Bv + 2, 0.35, { b: B.keramik, w: 0xa9a59b, k: 0.6 }, "k")
  menaraSalman(t); void a
}
/** Menara Masjid Salman: tiang persegi putih ramping di ujung tembok panjang yang keluar dari sudut tenggara masjid. */
function menaraSalman(t: Tukang) {
  const putih = cat(0xe6e3da, 0.5), h = 27.5, w = 1.55, d = 1.25; t.di(109.6, -301.4, -0.47)
  for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, 1]] as const) t.kulit.kotak(x * w - 0.27, y * d - 0.27, -1.2, x * w + 0.27, y * d + 0.27, h, putih, "k")
  t.kulit.kotak(-w + 0.27, -d + 0.1, -1.2, w - 0.27, d - 0.1, h - 3.2, cat(0xd8d4c9, 0.6), "k"); for (let z = 3.4; z < h - 1; z += 3.9) t.kulit.kotak(-w - 0.33, -d - 0.33, z, w + 0.33, d + 0.33, z + 0.34, putih, "")
  for (const x of [-w, w]) for (let z = 1.2; z < h - 4; z += 3.9) t.rinci.kotak(x - 0.02, -d * 0.35, z, x + 0.02, d * 0.35, z + 1.5, cat(0x2f2c2a, 0.1, B.polos), "k")
  t.kulit.kotak(-w - 0.5, -d - 0.5, h, w + 0.5, d + 0.5, h + 0.42, putih, ""); for (const x of [-0.8, 0.8]) t.kulit.silinder(x, -d - 0.1, h - 1.7, h - 1.1, 0.12, 0.42, 14, cat(0x8f9493, 0.3, B.polos, 0.7, 0.5))
  t.kulit.silinder(0, 0, h + 0.42, h + 3.2, 0.06, 0.03, 8, cat(0xb9a565, 0.1, B.polos, 0.5, 0.7)); t.kulit.silinder(0, 0, h + 3.2, h + 3.7, 0.22, 0.02, 10, cat(0xb9a565, 0.1, B.polos, 0.5, 0.7))
  // the long wall with its flat canopy that ties the tower to the mosque
  t.kulit.kotak(-15.2, -0.5, -1.4, -w, -0.18, 2.5, putih, "k"); t.kulit.kotak(-15.4, -1.5, 2.5, -w, 1.1, 2.72, putih, ""); for (let x = -14.6; x < -3; x += 3.6) t.kulit.kotak(x - 0.11, 0.7, -1.4, x + 0.11, 0.92, 2.5, putih, "ak")
}
/** Balai olahraga Saraga: atap logam melengkung putih di atas dinding rendah. */
export function balaiLengkung(t: Tukang, x0: number, y0: number, x1: number, y1: number, h: number, naik: number) {
  const c = cat(0xe3e2dc, 0.5), n = 18, X = (x0 + x1) / 2, r = (x1 - x0) / 2, g = (y: number) => Array.from({ length: n + 1 }, (_, i): V3 => { const q = Math.PI - (i / n) * Math.PI; return [X + Math.cos(q) * (r + 0.7), y, h + Math.sin(q) * naik] })
  tiapMuka(t, kotakRing(x0, y0, x1, y1), (L, s) => t.dinding(0, L, -1, h, c, jendela(t, 0.8, L - 0.8, 0, 6, 3.6, h - 1.9, h - 0.5, kusenHitam, { kolom: 5, d: 0.2 }).concat(s === "n" ? [{ a: L / 2 - 2, b: L / 2 + 2, z0: 0, z1: 3, d: 0.2, pintu: cat(0x4a6474, 0.4, B.seng), kusen: { cat: kusenHitam, kolom: 2 } }] : [])))
  t.kulit.kisi([y0 - 0.9, y1 + 0.9].map(g), cat(0xe6e5de, 0.45, B.spandek, 0.85, 0.1), true); t.kulit.kisi([y0 - 0.9, y1 + 0.9].map((y) => g(y).map(([x, q, z]): V3 => [x, q, z - 0.12])), cat(0xb9bab4, 0.4, B.spandek)); for (const y of [y0, y1]) { const p = g(y); for (let i = 0; i < n; i++) t.kulit.bidang(y === y0 ? [[X, y, h], p[i + 1]!, p[i]!].map((q) => q as V3).reverse() : [[X, y, h], p[i + 1]!, p[i]!], c) }
}

