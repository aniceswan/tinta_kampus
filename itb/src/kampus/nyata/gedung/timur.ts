/**
 * Gedung-gedung di sisi timur kampus: LFD, PLN, Labtek I, Lab Struktur, Perpustakaan Pusat, CAS, CRCS, Labtek IV,
 * FTTM, Basic Science B, Kimia, RMMF (Labtek XV), Hidrolika, GKU Timur, Lab Doping.
 */
import type { Building } from "../../campus.ts"
import { insetRing, seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import type { V3 } from "../jaring.ts"
import { tulis } from "../huruf.ts"
import { gunungan, lereng, sirap } from "./gunungan.ts"
import { B, betonAbu, kayuTua, type Cat, type Lubang, type Tukang } from "./tukang.ts"
import {
  aluminium, antena, atapDatar, atapLimas, atapPelana, atapPelat, balkon, bingkai, dakBeton, dakLumut, isiAtap, jendela, kacaBiasa, kacaBiru, kacaGelap, kisiDatar, kisiTegak, kotakRing, kusenHitam, kusenPutih,
  panelSurya, tiapMuka, tiraiKaca
} from "./unsur.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const seng = cat(0x9b9d99, 0.5, B.spandek, 0.9, 0.25), hitamHuruf = cat(0x33373a, 0, B.polos)

/** LFD dan PLN: ujung barat bersegi, lis miring merah marun, sayap ruang kuliah yang menggantung di sampingnya. */
export function labFisika(t: Tukang, b: Building, lfd: boolean) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), d = cat(0xebe9e3, 0.45), marun = cat(0x8b5159, 0.5, B.plester, 1.1), lis = cat(0x824c53, 0.5, B.spandek, 1.2), atap = cat(0xcaae8a, 0.5, B.spandek, 0.95), H = 4.2, top = 8.8, c = 12
  // the open white front looks along the diagonal toward the axis
  const f = lfd ? -1 : 1, ring: Array<Xy> = lfd ? [[-ex + c, -ny], [ex - 4, -ny], [ex, -ny + 5], [ex, ny - 1], [ex - 3, ny], [-ex + 5, ny], [-ex, ny - 5], [-ex, -ny + c]] : [[-ex + 5, -ny], [ex - 5, -ny], [ex, -ny + 5], [ex, ny - 5], [ex - 5, ny], [-ex + c, ny], [-ex, ny - c], [-ex, -ny + 5]]
  const dalam = insetRing(ring, 1.7), n = ring.length, depan = lfd ? n - 1 : 5
  t.tiapSisi(dalam, (L, i) => {
    if (i === depan) {
      t.dinding(0, L, H - 0.1, top, d, [{ a: L / 2 - 3.6, b: L / 2 + 3.6, z0: H + 1.7, z1: H + 4.0, d: 0.3, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 6, baris: [0.42] }, lt: H }])
      kisiDatar(t, L / 2 - 3.6, L / 2 + 3.6, H + 2.8, H + 4.0, 0.24, 0.16, cat(0x8a9aa6, 0.3, B.polos), -0.25)
      t.kulit.bidang([[0, 5, H - 0.1], [L, 5, H - 0.1], [L, 0, H - 0.1], [0, 0, H - 0.1]], d)
      t.dinding(0, L, 0, H, cat(0xdcd8cd, 0.4), [{ a: L / 2 - 1.7, b: L / 2 + 1.7, z0: 0, z1: 3, d: 0.2, kaca: { ...kacaBiasa, tirai: 0 }, kusen: { cat: kusenHitam, kolom: 4, baris: [0.72] }, lt: 0 }], 4.6)
      for (const x of [L / 2 - 5, L / 2 + 5]) { t.kulit.kotak(x - 0.32, -0.1, -0.4, x + 0.32, 0.5, H, d, "ak"); t.rinci.kotak(x + (x < L / 2 ? 0.9 : -2.7), 4.5, 1, x + (x < L / 2 ? 2.7 : -0.9), 4.6, 2.1, cat(0x7a4a34, 0.1, B.kayu), "n") }
      tulis(t.kulit, lfd ? "LAB. FISIKA TERPADU" : "GEDUNG KERJASAMA", L / 2, H + (lfd ? 0.55 : 0.95), lfd ? 0.55 : 0.3, cat(0x6d6e6c, 0.1, B.polos, 0.6, 0.4), { font: "serif", rata: "tengah", tebal: 0.06 })
      if (!lfd) tulis(t.kulit, "PLN - ITB", L / 2, H + 0.35, 0.46, cat(0x9b8a5b, 0.1, B.polos, 0.7, 0.4), { font: "serif", rata: "tengah", tebal: 0.06 })
      for (let k = 0; k < 4; k++) t.kulit.kotak(L / 2 - 4, -0.4 - 0.34 * (4 - k), -0.6, L / 2 + 4, -0.1, -0.55 + 0.14 * (k + 1), cat(0x8d8a82, 0.5, B.beton), "k")
      return
    }
    const sayap = i === (depan + 1) % n || i === (depan + n - 1) % n
    if (sayap) {
      // the lecture rooms hang out on either side of the front, ribbed and red
      const e = 1.5, l = Math.min(L, 15), x0 = i === (depan + 1) % n ? 0 : L - l
      t.kulit.bidang([[x0, -e, 3.2], [x0 + l, -e, 3.2], [x0 + l, -e, top], [x0, -e, top]], marun); t.kulit.bidang([[x0, 2.4, 0.8], [x0 + l, 2.4, 0.8], [x0 + l, -e, 3.2], [x0, -e, 3.2]], marun)
      for (const x of [x0, x0 + l]) { const q: Array<V3> = [[x, 0, 1.9], [x, -e, 3.2], [x, -e, top], [x, 0, top]]; t.kulit.bidang(x === x0 ? [...q].reverse() : q, marun) }
      for (let x = x0 + 0.8; x < x0 + l; x += 0.8) t.rinci.kotak(x, -e - 0.05, 3.2, x + 0.09, -e, top, cat(0x774149, 0.4), "nk")
      for (let k = 0; k < 2; k++) t.kulit.kotak(x0 + 2 + k * (l - 5), -e - 0.35, 5 + k * 0.6, x0 + 3.2 + k * (l - 5), -e, 6.4 + k * 0.6, cat(0x94585f, 0.4), "n")
      t.dinding(0, L, 0, top, d, jendela(t, l < L && x0 === 0 ? l + 0.6 : 0.6, x0 > 0 ? x0 - 0.6 : L - 0.6, H, 3.4, 2.4, 1.3, 3.2, kusenHitam, { kolom: 3, d: 0.25 }))
    } else {
      const l: Array<Lubang> = L > 4 ? [...jendela(t, 0.5, L - 0.5, 0, 3.6, 2.4, 1.1, 2.9, kusenHitam, { kolom: 3, d: 0.25 }), ...jendela(t, 0.5, L - 0.5, H, 3.6, 2.9, 1.2, 3.4, kusenHitam, { kolom: 4, d: 0.25, baris: [0.4] })] : []
      t.dinding(0, L, 0, top, lfd ? d : cat(0xb0655a, 0.4), l); t.kulit.kotak(0, -0.5, H - 0.2, L, 0, H + 0.1, d, "n")
      for (let k = 0; k < L / 10; k++) t.ac(1 + a() * (L - 2), 0.7 + (a() < 0.5 ? H : 0))
    }
  })
  const q = insetRing(ring, 1.4)
  for (let i = 0; i < n; i++) {
    const p0 = ring[i]!, p1 = ring[(i + 1) % n]!, q0 = q[i]!, q1 = q[(i + 1) % n]!, r0 = dalam[i]!, r1 = dalam[(i + 1) % n]!
    lereng(t, [[p0[0], p0[1], top], [p1[0], p1[1], top], [q1[0], q1[1], top + 2.1], [q0[0], q0[1], top + 2.1]], lis); lereng(t, [[p0[0], p0[1], top - 0.02], [p1[0], p1[1], top - 0.02], [r1[0], r1[1], top - 0.02], [r0[0], r0[1], top - 0.02]], d, true)
    const L = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]); for (let k = 1; k < L / 1.1; k++) { const g = (k * 1.1) / L; t.rinci.balok([p0[0] + (p1[0] - p0[0]) * g, p0[1] + (p1[1] - p0[1]) * g, top], [q0[0] + (q1[0] - q0[0]) * g, q0[1] + (q1[1] - q0[1]) * g, top + 2.1], 0.05, 0.08, lis, false) }
    // the tan ribbed roof rises to a ridge along the building
    const ridge = (p: Xy): V3 => [Math.max(-ex + 13, Math.min(ex - 13, p[0])), f * 0, top + 4.2]
    const s0 = ridge(q0), s1 = ridge(q1)
    if (Math.hypot(s0[0] - s1[0], s0[1] - s1[1]) < 0.01) lereng(t, [[q0[0], q0[1], top + 2.1], [q1[0], q1[1], top + 2.1], s1], atap); else { lereng(t, [[q0[0], q0[1], top + 2.1], [q1[0], q1[1], top + 2.1], s1, s0], atap) }
    t.kulit.balok([q0[0], q0[1], top + 2.14], [s0[0], s0[1], s0[2] + 0.04], 0.24, 0.1, atap, false)
  }
  t.kulit.balok([-ex + 13, 0, top + 4.24], [ex - 13, 0, top + 4.24], 0.3, 0.12, atap)
  for (let k = 0; k < 6; k++) { t.kulit.silinder(-ex + 16 + k * 3.6, 1.2, top + 3.8, top + 4.7, 0.3, 0.3, 10, cat(0xb7b3a8, 0.4, B.polos, 0.7, 0.4)); t.kulit.silinder(-ex + 16 + k * 3.6, 1.2, top + 4.7, top + 5, 0.44, 0.1, 10, cat(0xb7b3a8, 0.4, B.polos, 0.7, 0.4)) }
}

/** Labtek I: tiga lantai berpita jendela di antara sirip beton, lis atap kelabu miring, tangga bulat, lorong terbuka. */
export function labtekSatu(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), H = 3.9, n = 3, top = n * H, d = cat(0xe5e4de, 0.6), lis = cat(0x90959a, 0.4, B.spandek, 0.9, 0.2)
  tiapMuka(t, kotakRing(-ex + 1.6, -ny + 1.6, ex - 1.6, ny - 1.6), (L, s) => {
    const l: Array<Lubang> = [], p = 6.05, m = Math.round(L / p), w = L / m, panjang = s === "t" || s === "b", lorong = panjang ? Math.floor(m * (s === "t" ? 0.36 : 0.64)) : -1
    for (let f = 0; f < n; f++) for (let i = 0; i < m; i++) if (i !== lorong || f > 1) l.push({ a: i * w + 0.35, b: (i + 1) * w - 0.35, z0: f * H + 1.15, z1: f * H + 3.05, d: 0.45, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 7, b: 0.05 }, lt: f * H })
    if (lorong >= 0) l.push({ a: lorong * w + 0.3, b: (lorong + 1) * w - 0.3, z0: 0, z1: H * 1.7, d: 3.5, kaca: null })
    t.dinding(0, L, 0, top, d, l)
    if (lorong >= 0) { t.kulit.bidang([[lorong * w, 3.5, 0], [(lorong + 1) * w, 3.5, 0], [(lorong + 1) * w, 3.5, H * 1.7], [lorong * w, 3.5, H * 1.7]], cat(0x4c4a45, 0.4)); t.kulit.kotak(lorong * w + 0.3, 0.4, H - 0.3, (lorong + 1) * w - 0.3, 2.4, H, d, ""); t.jeruji([lorong * w + 0.3, 0.45, H], [(lorong + 1) * w - 0.3, 0.45, H], 1, cat(0x3c4146, 0.2, B.polos), 0.16, 0.02) }
    for (let i = 0; i <= m; i++) t.kulit.kotak(i * w - 0.17, -0.75, 0, i * w + 0.17, 0, top, d, "nk")
    for (let f = 1; f < n; f++) t.kulit.kotak(0, -0.28, f * H - 0.2, L, 0, f * H + 0.15, d, "n")
    for (let i = 0; i < m; i++) if (a() < 0.34) t.ac((i + 0.3 + a() * 0.4) * w, Math.floor(1 + a() * 2) * H + 0.25, -0.1)
    if (panjang) {
      // the stair drum
      const x = (lorong + (s === "t" ? 1.55 : -0.55)) * w
      t.kulit.busur(x, 0.3, 2.3, 0, top + 0.4, 20, d, Math.PI, Math.PI * 2); for (const e of [-0.55, 0.85]) t.kulit.kotak(x + e, -2.36, H, x + e + 0.22, -1.5, top - 0.7, cat(0x2f3437, 0.1, B.polos), "n")
      t.kulit.poligon(Array.from({ length: 21 }, (_, i): Xy => [x + Math.cos(Math.PI + (i / 20) * Math.PI) * 2.3, 0.3 + Math.sin(Math.PI + (i / 20) * Math.PI) * 2.3]), top + 0.4, d)
    }
  })
  const ring = kotakRing(-ex, -ny, ex, ny), q = insetRing(ring, 1.0)
  for (let i = 0; i < 4; i++) { const p0 = ring[i]!, p1 = ring[(i + 1) % 4]!, q0 = q[i]!, q1 = q[(i + 1) % 4]!; lereng(t, [[p0[0], p0[1], top - 0.1], [p1[0], p1[1], top - 0.1], [q1[0], q1[1], top + 1.7], [q0[0], q0[1], top + 1.7]], lis) }
  t.kulit.poligon(ring, top - 0.1, d, true)
  atapLimas(t, q[0]![0], q[0]![1], q[2]![0], q[2]![1], top + 1.7, top + 4.6, 0.05, cat(0xb9ad98, 0.45, B.spandek, 0.95), lis)
}
/** Lab Struktur dan Bahan: balai putih berangka baja biru kelabu, pintu geser besar, atap merah di atas kasau tampak. */
export function labStruktur(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), h = 8.4, d = cat(0xeceae4, 0.45), rangka = cat(0x5d7386, 0.35, B.polos, 0.8, 0.2), atap = cat(0x74322f, 0.5, B.spandek, 1.3)
  tiapMuka(t, kotakRing(-ex, -ny, ex, ny), (L, s) => {
    const c = L / 2, l: Array<Lubang> = []
    if (s === "s") {
      l.push({ a: c - 3, b: c + 3, z0: 5.6, z1: 7.9, d: 0.35, kaca: kacaGelap, kusen: { cat: cat(0xb9b7ae, 0.4), l: 0.16, b: 0.16, kolom: 5 }, lt: 5 }, ...[[3.3, 6.2], [5.4, 6.2], [2.9, 2.9], [L - 2.8, 5.6], [L - 2, 5.6]].map(([x, z]): Lubang => ({ a: x! - 0.35, b: x! + 0.35, z0: z!, z1: z! + 0.7, d: 0.2, kaca: kacaGelap, kusen: { cat: kusenHitam }, lt: 0 })))
      t.kulit.kotak(c - 3.6, -0.18, 0, c + 3.6, 0, 4.9, cat(0xb7ab97, 0.7, B.seng), "nk"); t.kulit.kotak(c - 0.02, -0.2, 0, c + 0.03, -0.17, 4.9, cat(0x6b6459, 0.4), "nk"); t.kulit.kotak(c + 0.5, -0.2, 0.1, c + 1.2, -0.17, 2.1, cat(0x6d4434, 0.2, B.polos), "n")
      t.kulit.balok([c - 7.5, -0.25, 5.05], [c + 4.4, -0.25, 5.05], 0.18, 0.2, rangka); t.kulit.kotak(c - 4.2, -1.3, 5.3, c + 4.2, 0, 5.4, rangka, ""); tulis(t.kulit, "LAB. STRUKTUR DAN BAHAN", L - 3.2, 7.1, 0.2, hitamHuruf, { rata: "tengah" })
    } else l.push(...jendela(t, 0.6, L - 0.6, 0, 5.4, 3.4, h - 2.2, h - 0.9, kusenHitam, { kolom: 5, d: 0.2 }), ...jendela(t, 0.6, L - 0.6, 0, 5.4, 1.8, 1.1, 2.7, kusenHitam, { kolom: 2, d: 0.2, lewati: () => a() < 0.4 }))
    t.dinding(0, L, -0.4, h, d, l); t.kulit.kotak(0, -0.05, -0.4, L, 0, 0.8, cat(0x4a4d4f, 0.4), "nk")
    for (const x of s === "s" ? [0.5, 1.6, c - 3.9, c + 3.9, c + 4.7, L - 0.4] : [0, L / 3, (2 * L) / 3, L]) { t.kulit.kotak(x - 0.13, -0.3, 0, x + 0.13, 0, h + 0.2, rangka, "nk") }
    for (const z of [1.6, 3.9, 6.2]) t.rinci.balok([0.5, -0.2, z], [1.6, -0.2, z + 0.02], 0.1, 0.1, rangka)
  })
  atapPelana(t, -ex, -ny, ex, ny, h, h + 2.3, 1.9, "y", atap, rangka, d)
  for (let y = -ny - 1.2; y <= ny + 1.3; y += 2.6) for (const s of [-1, 1]) t.rinci.balok([s * (ex + 1.8), y, h - 0.6], [0, y, h + 2.05], 0.1, 0.18, rangka)
}

/** Perpustakaan Pusat: teras-teras panel aluminium bertepi bulat yang mundur di tiap lantai, alas batu gelap, menara di sudut. */
export function perpustakaan(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), H = 4.1, al = cat(0xa9aeb2, 0.4, B.panel, 0.85, 0.35), bulat = cat(0xb4b9bd, 0.35, B.polos, 0.6, 0.45), batu: Cat = { b: B.batubelah, w: 0x5b554e, k: 0.4 }
  const belah = (x0: number, y0: number, x1: number, y1: number, n: number, mundur: ReadonlyArray<number>, balik: 1 | -1) => {
    // `mundur`: metres each storey steps back on its terraced long side
    let geser = 0
    for (let f = 0; f < n; f++) {
      const z = 4.2 + f * H, r = balik > 0 ? kotakRing(x0, y0, x1 - geser, y1) : kotakRing(x0 + geser, y0, x1, y1)
      tiapMuka(t, r, (L, s) => {
        const teras = s === (balik > 0 ? "t" : "b"), l: Array<Lubang> = []
        if (teras) l.push(...t.jajar(1, L - 1, 9.2, 1.5, (p, q, i) => i % 2 ? { a: p, b: q, z0: z + 0.2, z1: z + H - 1.3, d: 1.2, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 1, baris: [0.5] }, lt: z } : null))
        else l.push(...t.jajar(2, L - 2, 7, 3.4, (p, q, i) => i % 2 === 0 ? { a: p, b: q, z0: z + 0.9, z1: z + 3, d: 0.9, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 4 }, lt: z } : null))
        t.dinding(0, L, z, z + H - 0.85, al, l)
        // the rolled top edge
        const g = Array.from({ length: 7 }, (_, i) => (i / 6) * (Math.PI / 2))
        t.kulit.kisi(g.map((q) => [0, L].map((x): V3 => [x, 0.85 - Math.cos(q) * 0.85, z + H - 0.85 + Math.sin(q) * 0.85])), bulat)
        for (let x = 1.2; x < L; x += 1.2) t.rinci.pipa(g.map((q): V3 => [x, 0.85 - Math.cos(q) * 0.86, z + H - 0.85 + Math.sin(q) * 0.86]), 0.018, 4, cat(0x5d6165, 0.3, B.polos), false)
      })
      t.kulit.poligon(insetRing(r, 0.84), z + H - 0.01, dakBeton)
      geser += mundur[f] ?? 0
    }
    return geser
  }
  // dark stone base, set back under the first terrace
  tiapMuka(t, kotakRing(-ex + 2, -ny + 1.5, ex - 2, ny - 1.5), (L, s) => t.dinding(0, L, -1.2, 4.3, batu, jendela(t, 1, L - 1, 0, 6.6, 4.2, 1.2, 3.4, kusenHitam, { kolom: 5, d: 0.5, kaca: kacaGelap, lewati: (i) => (i + (s === "t" ? 1 : 0)) % 3 === 0 })))
  t.kulit.poligon(kotakRing(-ex, -ny, ex, ny), 4.2, betonAbu, true)
  belah(-ex + 3, 3, ex - 6, ny, 4, [3.6, 3.4, 3.2], 1); belah(-ex + 6, -ny, ex - 1, 6, 4, [3.4, 3.4, 3.2], 1)
  belah(-ex, -8, -2, 9, 3, [3.2, 3.2], -1); belah(-ex + 1, 8, 0, ny - 2, 4, [3, 3], -1)
  for (const [x, y, w, h, z] of [[-ex + 5, ny - 9, 6.4, 7.5, 23.5], [ex - 12, -ny - 0.4, 7, 6, 22.4], [-4, ny - 7, 8, 7.4, 22.2], [-ex + 9, -ny + 3, 5, 6.5, 21.6]] as const) {
    tiapMuka(t, kotakRing(x, y, x + w, y + h), (L) => { t.dinding(0, L, 4.2, z, al, L > 7 ? [{ a: L / 2 - 0.5, b: L / 2 + 0.5, z0: 6, z1: z - 2, d: 0.5, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 1, baris: [0.2, 0.4, 0.6, 0.8] } }] : []) }); atapDatar(t, kotakRing(x, y, x + w, y + h), z, 0.4, dakBeton, al)
  }
  const z = 4.2 + 4 * H
  for (const [x0, y0, x1, y1] of [[-ex + 8, 6, 6, ny - 9], [-ex + 13, -ny + 8, 9, 2]] as const) atapPelana(t, x0, y0, x1, y1, z + 0.9, z + 2.1, 0.3, "x", cat(0xd8ceb0, 0.45, B.spandek, 0.9), al, al)
  isiAtap(t, -ex + 9, 2, 5, 6, z, a, { toren: 1, ac: 5 })
  t.dalam(-ex + 1.9, 2, -Math.PI / 2, 0, () => { tulis(t.kulit, "GEDUNG", 0, 2.35, 0.28, cat(0xc9b78a, 0, B.polos, 0.6, 0.6), { font: "serif", rata: "tengah" }); tulis(t.kulit, "PERPUSTAKAAN PUSAT", 0, 1.85, 0.34, cat(0xc9b78a, 0, B.polos, 0.6, 0.6), { font: "serif", rata: "tengah" }) })
}

/** CAS: delapan lantai putih, layar logam berlubang di atas, sudut kaca gelap, atap miring berpanel surya. */
export function cas(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), H = 3.8, n = 8, top = n * H, d = cat(0xe9e8e3, 0.5), layar = cat(0x565a5e, 0.35, B.panel, 0.9, 0.2), x1 = ex - 1.2
  tiapMuka(t, kotakRing(-ex + 1.2, -ny + 1.2, x1, ny - 1.2), (L, s) => {
    const l: Array<Lubang> = [], panjang = s === "t" || s === "b", gelap = panjang ? 12 : 0
    for (let f = 0; f < n; f++) l.push(...jendela(t, s === "t" ? gelap + 0.4 : 0.6, s === "b" ? L - gelap - 0.4 : L - 0.6, f * H, panjang ? 3.7 : 4.4, panjang ? 2.5 : 2.2, 0.95, 2.85, f === 0 ? kusenPutih : kusenHitam, { kolom: 3, d: 0.25, baris: [0.62] }))
    t.dinding(0, L, 0, top, d, l)
    if (panjang) {
      // the dark glazed corner and stair, balconies, the perforated screens under the eaves
      const x0 = s === "t" ? 0 : L - gelap
      tiraiKaca(t, x0 + 0.4, x0 + gelap - 4, 4.2, top - 2, H, 1.5, 1.27, kacaGelap, kusenHitam, -0.08); t.kulit.kotak(x0 + gelap - 3.6, -0.5, 0, x0 + gelap - 0.2, 0, top, cat(0x4c5257, 0.35, B.panel), "nk")
      for (let f = 1; f < n; f++) { balkon(t, x0 + gelap + 0.4, x0 + gelap + (L - gelap) * 0.99 - (s === "t" ? 0 : L - gelap) * 0 - 0.4 > L ? L - 0.4 : L - 0.4, f * H, 0.9, d, undefined, 0.35) }
      for (let k = 0; k < 3; k++) { const u = gelap + 3 + k * 17, w = 13.5, p = s === "t" ? u : L - u - w; t.kulit.kotak(p, -1.35, top - 7.4 + (k % 2) * 1.6, p + w, -1.2, top - 0.5, layar, "k"); for (let q = 0; q < 7; q++) t.kulit.balok([p + 0.3 + q * 2.15, -1.2, top - 5], [p + 0.3 + q * 2.15, -0.02, top - 5], 0.08, 0.08, aluminium) }
      for (let k = 0; k < 30; k++) t.ac(gelap + 1.5 + a() * (L - gelap - 3), Math.floor(1 + a() * 7) * H + 0.02, -0.1)
      for (let x = gelap + 5; x < L; x += 11) t.talang(x, 0, top, 0)
    } else { t.kulit.kotak(0, -0.9, H - 0.3, L, 0, H, d, "n"); if (s === "s") { tulis(t.kulit, "CENTER FOR ADVANCED SCIENCES", L / 2, H + 0.12, 0.62, cat(0x44494d, 0, B.polos), { font: "serif", rata: "tengah", tebal: 0.08 }); for (const x of [L / 2 - 6, L / 2 - 2, L / 2 + 2, L / 2 + 6]) t.kulit.kotak(x - 0.3, -3.4, -0.5, x + 0.3, -2.8, 3.4, d, "k"); t.kulit.kotak(L / 2 - 8, -4, 3.4, L / 2 + 8, 0, 3.9, d, "n") } }
  })
  // one great plane of metal slopes over it all, its rafters showing at the edge
  atapPelat(t, -ex - 1.5, -ny + 3, ex + 2.5, ny - 5, top + 2.6, top + 2.6, 0.02, seng); t.kulit.poligon(kotakRing(-ex + 1.2, -ny + 1.2, x1, ny - 1.2), top, dakLumut)
  const p: Array<V3> = [[-ex - 1.5, -ny + 3, top + 0.6], [ex + 2.6, -ny + 3, top + 4.2], [ex + 2.6, ny - 5, top + 4.2], [-ex - 1.5, ny - 5, top + 0.6]]
  t.kulit.bidang(p, cat(0x9b9e9b, 0.45, B.spandek, 0.9, 0.25)); t.kulit.bidang([...p].reverse().map(([x, y, z]): V3 => [x, y, z - 0.2]), cat(0x7b7f80, 0.4, B.spandek)); for (let i = 0; i < 4; i++) t.kulit.balok([p[i]![0], p[i]![1], p[i]![2] - 0.1], [p[(i + 1) % 4]![0], p[(i + 1) % 4]![1], p[(i + 1) % 4]![2] - 0.1], 0.14, 0.3, cat(0x6d7275, 0.3, B.polos))
  for (let y = -ny + 4; y < ny - 5; y += 3.1) { t.kulit.balok([x1 - 1, y, top], [ex + 2.4, y, top + 3.95], 0.12, 0.14, aluminium); t.rinci.balok([-ex - 1.4, y, top + 0.4], [ex + 2.5, y, top + 3.95], 0.1, 0.2, aluminium) }
  t.dalam(0, 0, 0, 0, () => { const nz = 3.6 / (2 * ex + 4.1), zz = (x: number) => top + 0.72 + (x + ex + 1.5) * nz, s: Cat = { b: B.polos, w: 0x16223c, r: 0.3, m: 0.35 }; for (const [x0, w, y0, y1] of [[4.6, 3.3, -ny + 6, ny - 9], [8.8, 3.3, -ny + 6, ny - 9], [-6, 5, -ny + 10, -ny + 23]] as const) { t.kulit.bidang([[x0, y0, zz(x0)], [x0 + w, y0, zz(x0 + w)], [x0 + w, y1, zz(x0 + w)], [x0, y1, zz(x0)]], s); for (let y = y0; y <= y1; y += 1.05) t.rinci.balok([x0, y, zz(x0) + 0.015], [x0 + w, y, zz(x0 + w) + 0.015], 0.035, 0.02, aluminium, false) } })
  isiAtap(t, -ex + 2, -ny + 1.6, 0, -ny + 3, top, a, { toren: 1, ac: 1, pipa: false }); antena(t, ex - 3, -ny + 2.4, top, 5)
}

/** CRCS: dua menara berdampingan; layar bilah tegak berkarat, jalur kaca biru di tengah, pita panel berlubang. */
export function crcs(t: Tukang, b: Building, utara: boolean) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), H = 3.9, n = 7, top = n * H, d = cat(0xdfded8, 0.6), panel = cat(0x9ea3a5, 0.45, B.panel, 0.9, 0.15), W = 1.5
  const karat = (i: number, L: number) => { const u = i / Math.max(1, L); const k = Math.max(0, Math.sin(u * 5.1 + (utara ? 0.4 : 2)) * 0.8 + (((i * 7919) % 13) / 13 - 0.5) * 0.7); const m = (p: number, q: number) => Math.round(p + (q - p) * Math.min(1, k)); return cat((m(0x9f, 0x9a) << 16) | (m(0xa2, 0x74) << 8) | m(0xa0, 0x46), 0.45, B.polos, 0.95, 0.1) }
  tiapMuka(t, kotakRing(-ex + W, -ny + W, ex - W, ny - W), (L, s) => {
    const muka = s === "b" || s === "t", c0 = L * 0.5 - 2.7, c1 = L * 0.5 + 2.7, l: Array<Lubang> = []
    for (let f = 0; f < 2; f++) l.push(...jendela(t, 0.5, L - 0.5, f * (H + 0.5), 5.2, f ? 3.6 : 4.2, f ? 1.0 : 0.6, 3.2, kusenPutih, { kolom: 5, d: 0.35, baris: [0.3, 0.7] }))
    for (let f = 2; f < n; f++) if (!muka) l.push(...jendela(t, 0.5, L - 0.5, f * H, 4.2, 2.4, 0.9, 2.7, kusenHitam, { kolom: 3, d: 0.2 })); else l.push(...jendela(t, 0.5, c0 - 0.4, f * H, 4.2, 2.4, 0.9, 2.7, kusenHitam, { kolom: 3, d: 0.2 }), ...jendela(t, c1 + 0.4, L - 0.5, f * H, 4.2, 2.4, 0.9, 2.7, kusenHitam, { kolom: 3, d: 0.2 }))
    t.dinding(0, L, 0, top, d, l)
    t.kulit.kotak(-W * 0.9, -W * 0.9, 2 * H + 0.1, L + W * 0.9, 0, 2 * H + 0.6, cat(0x9b9d9a, 0.6, B.beton), "n")
    for (const x of [0.4, L * 0.25, L * 0.75, L - 0.4]) t.kulit.kotak(x - 0.4, -0.35, 0, x + 0.4, 0, 2 * H + 0.1, d, "nk")
    const bagian = muka ? [[-W + 0.6, c0 - 0.6], [c1 + 0.6, L + W - 0.6]] as const : [[2.8, L - 2.8]] as const
    for (const [x0, x1] of bagian) {
      // a belt of perforated panels, then vertical slats up to the roof, bent open near the corners
      const z0 = 3 * H - 1.6, z1 = z0 + 2.6
      t.kulit.kotak(x0, -W - 0.05, z0, x1, -W + 0.1, z1, panel, "k"); for (let x = x0 + 0.6; x < x1 - 0.3; x += 0.6) for (let z = z0 + 0.35; z < z1; z += 0.5) t.rinci.kotak(x - 0.1, -W - 0.06, z - 0.1, x + 0.1, -W - 0.04, z + 0.1, cat(0x2c3033, 0, B.polos), "nkbta")
      const m = Math.round((x1 - x0) / 0.27); kisiTegak(t, x0, x1, z1 + 0.1, top + 0.3, 0.27, 0.13, (i) => karat(i, m), -W + 0.05, 0.075)
      for (let f = 4; f <= n; f++) t.kulit.balok([x0, -W + 0.1, f * H - 0.4], [x1, -W + 0.1, f * H - 0.4], 0.12, 0.14, aluminium); for (let f = 3; f < n; f++) t.kulit.kotak(x0, -W + 0.2, f * H - 0.2, x1, 0, f * H, d, "n")
    }
    if (muka) tiraiKaca(t, c0, c1, 2 * H + 1.2, top - 0.6, H, 0.9, 1.3, kacaBiru, kusenPutih, -0.35)
    if (!muka) for (let f = 3; f < n; f++) for (const x of [0.2, L - 2.4]) { t.kulit.kotak(x, -W, f * H - 0.18, x + 2.2, 0, f * H, d, "n"); t.terali([x, -W + 0.06, f * H], [x + 2.2, -W + 0.06, f * H], 1, cat(0xd9dada, 0.2, B.polos), 4, 1.1, 0.02) }
    for (let i = 0; i < 6; i++) t.ac(1 + a() * (L - 2), Math.floor(a() * 2) * (H + 0.5) + 0.2)
  })
  // thin metal roof on struts, wide of the walls
  t.kulit.poligon(kotakRing(-ex + W, -ny + W, ex - W, ny - W), top, dakBeton)
  const p: Array<V3> = [[-ex - 1.2, -ny - 0.6, top + 1], [ex + 0.6, -ny - 0.6, top + 2.3], [ex + 0.6, ny + 0.6, top + 2.3], [-ex - 1.2, ny + 0.6, top + 1]]
  t.kulit.bidang(p, cat(0xa3a6a2, 0.45, B.spandek, 0.9, 0.25)); t.kulit.bidang([...p].reverse().map(([x, y, z]): V3 => [x, y, z - 0.25]), cat(0x8b8f8f, 0.4, B.spandek)); for (let i = 0; i < 4; i++) t.kulit.balok([p[i]![0], p[i]![1], p[i]![2] - 0.12], [p[(i + 1) % 4]![0], p[(i + 1) % 4]![1], p[(i + 1) % 4]![2] - 0.12], 0.14, 0.34, cat(0x5d6265, 0.3, B.polos))
  for (let y = -ny + 1.6; y < ny - 1; y += 4) for (const x of [-ex + W + 0.2, ex - W - 0.2]) t.kulit.kotak(x - 0.1, y - 0.1, top, x + 0.1, y + 0.1, top + 1.9, aluminium, "ak")
  if (utara) {
    // the glazed canopy over the gap between the towers
    const y0 = -ny - 2.6, y1 = -ny + W, z = 2 * H + 1.4
    for (let x = -ex + 2; x < ex - 2; x += 4) { t.kulit.balok([x, y0 - 0.8, z], [x, y1, z + 0.8], 0.14, 0.24, cat(0x7b6a55, 0.4, B.polos)); t.kulit.balok([x + 2, y0 - 0.8, z], [x + 2, y1, z + 0.8], 0.08, 0.12, cat(0x7b6a55, 0.4, B.polos)) }
    lereng(t, [[-ex + 1.5, y0 - 1, z + 0.12], [ex - 1.5, y0 - 1, z + 0.12], [ex - 1.5, y1, z + 0.95], [-ex + 1.5, y1, z + 0.95]], { b: B.polos, w: 0xb9b19c, r: 0.5 }); t.kulit.kotak(-ex + 3, y0, H + 0.2, ex - 3, y1, H + 0.5, d, "")
  }
}

/** Labtek IV: tiga badan memanjang berdinding petak kelabu; di ujung baratnya balkon lengkung jingga "TEKNIK GEOLOGI". */
export function labtekEmpat(t: Tukang, b: Building) {
  const { ex } = bingkai(t, b), a = seeded(b.id), H = 3.7, n = 4, top = n * H, abu = cat(0x7e8791, 0.45), kisi = cat(0xd8d5c6, 0.5), jingga = cat(0xc75a34, 0.35)
  const badan = [[-ex, -5.4, -ex + 34, 15.4], [-ex + 40.5, -5.2, ex - 36, 15.2], [ex - 31, -6.4, ex, 14.2]] as const
  badan.forEach(([x0, y0, x1, y1], k) => {
    tiapMuka(t, kotakRing(x0, y0, x1, y1), (L, s) => {
      if (s === "n" || s === "s") {
        const l: Array<Lubang> = []
        for (let f = 0; f < n; f++) { l.push(...jendela(t, 0.3, L - 0.3, f * H, 3.4, 2.8, 0.95, 2.95, kusenHitam, { kolom: 4, d: 0.35, baris: [0.66] })); t.kulit.kotak(0, -0.9, (f + 1) * H - 0.28, L, 0, (f + 1) * H - 0.1, kisi, "n") }
        t.dinding(0, L, 0, top, cat(0xd3d1c7, 0.55), l); for (let i = 0, m = Math.round(L / 6.8); i <= m; i++) t.kulit.kotak((i * L) / m - 0.22, -0.9, 0, (i * L) / m + 0.22, 0, top, kisi, "nk"); for (let i = 0; i < 12; i++) t.ac(1 + a() * (L - 2), Math.floor(a() * n) * H + 0.1)
      } else {
        // slate-grey panels in a pale grid
        t.dinding(0, L, 0, top + 0.1, abu); for (let i = 0, m = Math.round(L / 1.75); i <= m; i++) t.kulit.kotak((i * L) / m - 0.09, -0.05, 0, (i * L) / m + 0.09, 0, top + (1 - Math.abs((2 * i) / m - 1)) * 1.9, kisi, "nk"); for (let z = 0; z <= top; z += 1.85) t.kulit.kotak(0, -0.06, z - 0.08, L, 0, z + 0.08, kisi, "n")
        if (k === 0 && s === "b") {
          const x = L * 0.28, w = 5.6, dl = 3.3
          t.kulit.kotak(x - 0.2, -dl, -0.3, x + 1.2, 0, top + 0.4, jingga, "nk"); t.kulit.kotak(x - 0.55, -dl - 0.1, -0.3, x - 0.2, 0.2, top + 0.6, cat(0xe3e1da, 0.6), "nk")
          for (let f = 1; f < n; f++) {
            const z = f * H, tepi: Array<Xy> = [[x, 0], [x, -dl], ...Array.from({ length: 11 }, (_, i): Xy => { const g = -Math.PI / 2 + (i / 10) * (Math.PI / 2); return [x + 1.5 + Math.cos(g) * (w - 1.5), Math.sin(g) * dl] })]
            t.pelat(tepi, z - 0.25, z, cat(0x9f9a8e, 0.5), cat(0xe3e1da, 0.7), cat(0xd9d7ce, 0.5))
            for (let i = 1; i + 1 < tepi.length; i++) t.jeruji([tepi[i]![0], tepi[i]![1] + 0.05, z], [tepi[i + 1]![0], tepi[i + 1]![1] + 0.05, z], 0.95, cat(0x23262a, 0.1, B.polos), 0.3, 0.035)
            // orange arches frame each landing
            const m = 10, r = 1.9, xc = x + 3.1, zb = z + H - 0.35; for (let i = 0; i < m; i++) { const g0 = Math.PI - (i / m) * (Math.PI / 2), g1 = Math.PI - ((i + 1) / m) * (Math.PI / 2); t.kulit.bidang([[xc + Math.cos(g0) * r, -0.35, z + 1.2 + Math.sin(g0) * r], [xc + Math.cos(g1) * r, -0.35, z + 1.2 + Math.sin(g1) * r], [xc + Math.cos(g1) * r, -0.35, zb], [x + 1.2, -0.35, zb]], jingga) }
            t.kulit.kotak(x + 1.2, -0.05, z, x + w, 0, zb, cat(0xb9a35a, 0.35), "nk"); t.kulit.kotak(x + 1.7, -0.08, z, x + 3.9, -0.02, z + 2.4, cat(0x33383c, 0.2, B.polos), "nk"); t.kulit.balok([x + 1.2, -0.4, zb], [x + w, -0.4, zb], 0.5, 0.3, jingga)
            for (let i = 0; i < 4; i++) t.juntai(a, x + 1.6 + a() * 3.4, -dl * 0.72 * a() - 0.6, z + 0.55, 0.42, 0.5, 0.7, 20, [0x55702f, 0x3f5f2b], f === 3 ? 0.2 : 0.02)
          }
          t.kulit.balok([x + 0.6, -dl / 2, H * 2 + 0.75], [x + 0.62, -dl / 2, H * 2 + 0.75], 0.01, 0.01, jingga); t.dalam(0, 0, 0, 0, () => { tulis(t.kulit, "TEKNIK", x + 1.35, H * 2 + 0.42, 0.24, cat(0xd8602f, 0, B.polos), { tebal: 0.07, y: -dl + 0.02 }); tulis(t.kulit, "GEOLOGI", x + 2.5, H * 2 + 0.36, 0.42, cat(0xd8602f, 0, B.polos), { tebal: 0.07, y: -dl + 0.02 }) })
        }
      }
    })
    atapPelana(t, x0, y0, x1, y1, top + 0.1, top + 2.1, 0.8, "x", cat(k === 1 ? 0x605f5a : 0x4a4846, 0.6, B.dak), kisi, abu); if (k === 2) panelSurya(t, x0 + 4, y0 + 2, x1 - 3, y0 + 7, top + 0.9)
  })
  for (const x of [-ex + 37.2, ex - 33.5]) { t.kulit.kotak(x - 3.4, 0, 0, x + 3.4, 11, top - 0.8, cat(0xd9d7ce, 0.55)); t.kulit.kotak(x - 3, -0.05, 1, x + 3, 0.02, top - 1.6, cat(0x3a4147, 0.2, B.polos), "nk"); isiAtap(t, x - 3, 1, x + 3, 10, top - 0.8, a, { toren: 2, ac: 1, pipa: false }) }
}

/** FTTM: putih lima lantai; di muka tangganya balkon-balkon lengkung bersusun dan serambi lebar dengan tangga. */
export function fttm(t: Tukang, b: Building, muka: "b" | "s" | "t", nama: string, atap: number) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), H = 3.8, n = 5, top = n * H, d = cat(0xe4e3de, 0.75), hitam = cat(0x26292c, 0.1, B.polos)
  tiapMuka(t, kotakRing(-ex, -ny, ex, ny), (L, s) => {
    if (s === muka) {
      const c = L / 2, w = 5.4
      t.dinding(0, c - w / 2, H, top + 1, d); t.dinding(c + w / 2, L, H, top + 1, d); t.dinding(c - w / 2, c + w / 2, top - 0.35, top + 1, d)
      for (let f = 1; f < n; f++) for (const [p, q] of [[0, c - w / 2], [c + w / 2, L]] as const) t.rinci.kotak(p, -0.02, f * H, q, 0, f * H + 0.05, cat(0xb7b5ae, 0.7), "n")
      for (let f = 1; f < n; f++) {
        // a bowed parapet below, a segmental arch above
        const z = f * H, m = 12, r = w / 2, p = (i: number, e: number): [number, number] => { const g = Math.PI + (i / m) * Math.PI; return [c + Math.cos(g) * r, Math.sin(g) * e] }
        t.kulit.kisi([z - 0.35, z + 1.05].map((q) => Array.from({ length: m + 1 }, (_, i): V3 => [p(i, 1.5)[0], p(i, 1.5)[1], q])), d); t.kulit.poligon(Array.from({ length: m + 1 }, (_, i): Xy => p(i, 1.5)), z - 0.35, d, true); t.kulit.poligon(Array.from({ length: m + 1 }, (_, i): Xy => p(i, 1.5)), z + 0.05, d); t.kulit.kisi([z, z + 1.05].map((q) => Array.from({ length: m + 1 }, (_, i): V3 => [p(i, 1.36)[0] * 0.97 + c * 0.03, p(i, 1.36)[1], q])), d, true)
        for (let i = 0; i < m; i++) { const x0 = c - r + (i / m) * w, x1 = x0 + w / m, h = (x: number) => z + H - 0.95 + 0.6 * (1 - ((x - c) / r) ** 2); t.kulit.bidang([[x0, 0, h(x0)], [x1, 0, h(x1)], [x1, 0, z + H - 0.3], [x0, 0, z + H - 0.3]], d); t.kulit.bidang([[x0, 1.8, h(x0)], [x1, 1.8, h(x1)], [x1, 0, h(x1)], [x0, 0, h(x0)]], d) }
        t.dinding(c - r, c + r, z, z + H, cat(0xcfcdc5, 0.5), [{ a: c - 1.8, b: c + 1.8, z0: z + 0.05, z1: z + 2.5, d: 0.1, kaca: kacaGelap, kusen: { cat: hitam, kolom: 4, baris: [0.75] }, lt: z }], 1.8); for (const x of [c - r, c + r]) t.kulit.bidang(x < c ? [[x, 0, z], [x, 1.8, z], [x, 1.8, z + H], [x, 0, z + H]] : [[x, 1.8, z], [x, 0, z], [x, 0, z + H], [x, 1.8, z + H]], d)
        for (let i = 0; i < 5; i++) t.juntai(a, c - 2 + i, -1.0, z + 1.0, 0.4, 0.5, 0.4, 18, [0x4c6b2f, 0x6d8a3f], f === 4 ? 0.02 : 0.15)
        if (f === 2) for (let i = 0; i < 15; i++) { const g = Math.PI * (1.5 + (i - 7) * 0.058), h = "TEKNIK GEOFISIKA"[i + (i > 5 ? 1 : 0)] ?? " "; t.dalam(c + Math.cos(g) * r * 1.01, Math.sin(g) * 1.53, Math.atan2(-Math.cos(g) * 1.5, -Math.sin(g) * r) * -1, 0, () => tulis(t.kulit, h, 0, z + 0.25, 0.3, hitamHuruf, { font: "serif", rata: "tengah", tebal: 0.03 })) }
      }
      // the porch: a deep canopy over glass doors, steps, a ramp with black rails
      t.dinding(0, L, 0, H, cat(0xc9c5ba, 0.5), jendela(t, c - 6, c + 6, 0, 4, 2.6, 0.02, 2.8, hitam, { kolom: 4, baris: [0.72], d: 0.12 }), 1.2); t.kulit.kotak(c - 12, -4.6, H - 0.25, c + 12, 0, H + 0.55, d, "n"); for (const x of [c - 9, c - 4.4, c + 4.4, c + 9]) t.kulit.kotak(x - 0.3, -3.4, -0.4, x + 0.3, -2.8, H - 0.25, d, "ak")
      t.kulit.kotak(c - 12, -4.4, -1.6, c + 12, 1.2, 0, cat(0x9f9a8e, 0.5, B.beton), "k"); for (let i = 0; i < 9; i++) t.kulit.kotak(c - 1.5, -4.4 - (i + 1) * 0.32, -1.6, c + 5.5, -4.4 - i * 0.32, -0.17 * (i + 1), cat(0x7b6d62, 0.5, B.beton), "k"); for (const x of [c - 1.5, c + 5.5]) t.terali([x, -4.4, 0], [x, -7.3, -1.55], 0.95, hitam, 4, 1.1, 0.028, false); t.terali([c - 12, -4.3, 0], [c - 1.5, -4.3, 0], 1, hitam, 4, 1.8, 0.028, false); t.terali([c + 5.5, -4.3, 0], [c + 12, -4.3, 0], 1, hitam, 4, 1.8, 0.028, false)
      tulis(t.kulit, "FAKULTAS", c - 11, 2.65, 0.26, hitamHuruf, { y: 1.2, font: "serif" }); tulis(t.kulit, "TEKNIK PERTAMBANGAN", c - 11, 2.25, 0.26, hitamHuruf, { y: 1.2, font: "serif" }); tulis(t.kulit, "DAN PERMINYAKAN", c - 11, 1.85, 0.26, hitamHuruf, { y: 1.2, font: "serif" })
      void nama
    } else {
      const l: Array<Lubang> = []; for (let f = 0; f < n; f++) l.push(...jendela(t, 0.5, L - 0.5, f * H, 3.7, 3.0, 1, 2.95, kusenHitam, { kolom: 4, d: 0.3, baris: [0.65] })); t.dinding(0, L, 0, top + 1, d, l)
      for (let f = 1; f <= n; f++) t.kulit.kotak(0, -0.75, f * H - 0.4, L, 0, f * H - 0.2, d, "n"); for (let i = 0; i < 14; i++) t.ac(1 + a() * (L - 2), Math.floor(1 + a() * 4) * H + 0.05); for (let x = 4; x < L; x += 11) t.talang(x, 0, top, 0)
    }
  })
  if (atap === 0) { atapDatar(t, kotakRing(-ex, -ny, ex, ny), top, 1, dakBeton, d); isiAtap(t, -ex + 1.5, -ny + 1.5, ex - 1.5, ny - 1.5, top, a, { toren: 2, ac: 7, kepala: true, antena: 1 }) } else atapPelana(t, -ex, -ny, ex, ny, top + 0.7, top + 3.2, 0.9, ex > ny ? "x" : "y", cat(atap, 0.5, B.spandek, 0.95), d, d)
}
/** Gedung laboratorium serbaguna: bidang putih, jendela pita, tritisan beton, atap datar berisi. */
export function kotakPutih(t: Tukang, b: Building, o: { n: number; H?: number; w?: number; atap?: "datar" | "limas" | "pelana"; warnaAtap?: number; nama?: string; muka?: string; pita?: boolean; modul?: number }) {
  const { ring } = bingkai(t, b), a = seeded(b.id), H = o.H ?? 3.7, top = o.n * H, d = cat(o.w ?? 0xe6e4dd, 0.55), m = o.modul ?? 3.6
  tiapMuka(t, ring, (L, s, i) => {
    const l: Array<Lubang> = []
    if (L > 3) for (let f = 0; f < o.n; f++) l.push(...jendela(t, 0.4, L - 0.4, f * H, m, o.pita ? m - 0.35 : m * 0.62, 0.95, 2.85, i % 2 ? kusenPutih : kusenHitam, { kolom: 3, d: 0.22, baris: [0.65], lewati: (k) => f === 0 && k % 5 === 2 }), ...(f === 0 ? t.jajar(0.4, L - 0.4, m, 1.5, (p, q, k) => k % 5 === 2 ? { a: p, b: q, z0: 0, z1: 2.4, d: 0.2, pintu: kayuTua, kusen: { cat: kusenHitam, kolom: 2, baris: [0.82] } } : null) : []))
    t.dinding(0, L, -0.3, top, d, l); if (L > 3) for (let f = 1; f <= o.n; f++) t.kulit.kotak(0, -0.6, f * H - 0.35, L, 0, f * H - 0.18, d, "n")
    for (let k = 0; k < L / 7; k++) t.ac(0.8 + a() * Math.max(0.1, L - 1.6), Math.floor(a() * o.n) * H + 0.2); if (L > 8) t.talang(L * 0.5, 0, top, 0)
    if (o.nama && s === o.muka) tulis(t.kulit, o.nama, L / 2, H + 0.12, 0.42, hitamHuruf, { rata: "tengah", font: "serif", tebal: 0.06 })
    if (s === o.muka && L > 9) { t.kulit.kotak(L / 2 - 3, -2.6, H - 0.7, L / 2 + 3, 0, H - 0.45, d, "n"); for (const x of [L / 2 - 2.7, L / 2 + 2.7]) t.kulit.kotak(x - 0.14, -2.4, -0.3, x + 0.14, -2.12, H - 0.7, d, "ak") }
  })
  let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity; for (const [x, y] of ring) { x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y) }
  const w = o.warnaAtap ?? 0x9b9d99
  if (o.atap === "limas") atapLimas(t, x0, y0, x1, y1, top, top + Math.min(x1 - x0, y1 - y0) * 0.22, 1.1, cat(w, 0.45, w === 0x9b9d99 ? B.spandek : B.genteng), d)
  else if (o.atap === "pelana") atapPelana(t, x0, y0, x1, y1, top, top + Math.min(x1 - x0, y1 - y0) * 0.16, 0.9, x1 - x0 > y1 - y0 ? "x" : "y", cat(w, 0.5, B.spandek, 0.95), d, d)
  else { atapDatar(t, ring, top, 0.8, dakBeton, d); if (x1 - x0 > 7 && y1 - y0 > 7) isiAtap(t, x0 + 2, y0 + 2, x1 - 2, y1 - 2, top, a, { toren: 1, ac: 4, kepala: x1 - x0 > 16 }) }
}
/** Basic Science B: putih, sudut timurnya membulat, atap logam putih. */
export function bscB(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), H = 3.8, n = 5, top = n * H, d = cat(0xebeae5, 0.45)
  tiapMuka(t, kotakRing(-ex, -ny, ex - 7, ny), (L, s) => {
    const l: Array<Lubang> = []; for (let f = 0; f < n; f++) l.push(...jendela(t, 0.5, L - 0.5, f * H, 3.6, 2.5, 0.95, 2.9, kusenHitam, { kolom: 3, d: 0.3, baris: [0.62] }))
    t.dinding(0, L, 0, top, d, l); for (let f = 1; f <= n; f++) t.kulit.kotak(0, -0.85, f * H - 0.45, L, 0, f * H - 0.2, d, "n"); if (s === "b") tulis(t.kulit, "BASIC SCIENCE CENTER B", L / 2, H - 0.12, 0.4, hitamHuruf, { rata: "tengah", font: "serif", y: -0.86 }); for (let i = 0; i < 9; i++) t.ac(1 + a() * (L - 2), Math.floor(1 + a() * 4) * H + 0.02)
  })
  for (let f = 0; f < n; f++) { t.kulit.busur(ex - 7, -0.5, 5.6, f * H, f * H + 1, 20, d, -Math.PI / 2, Math.PI / 2); t.kulit.busur(ex - 7, -0.5, 5.6, f * H + 2.9, (f + 1) * H, 20, d, -Math.PI / 2, Math.PI / 2); for (let i = 0; i < 10; i++) { const g = -Math.PI / 2 + ((i + 0.5) / 10) * Math.PI; t.dalam(ex - 7 + Math.cos(g) * 5.5, -0.5 + Math.sin(g) * 5.5, g + Math.PI / 2, 0, () => { t.lembarKaca(-0.87, 0.87, f * H + 1, f * H + 2.9, kacaBiasa, 0.02, f * H); t.kusen(-0.87, 0.87, f * H + 1, f * H + 2.9, { cat: kusenPutih, l: 0.06, kolom: 1, baris: [0.62] }, 0) }) } }
  t.kulit.poligon(Array.from({ length: 21 }, (_, i): Xy => [ex - 7 + Math.cos(-Math.PI / 2 + (i / 20) * Math.PI) * 5.8, -0.5 + Math.sin(-Math.PI / 2 + (i / 20) * Math.PI) * 5.8]), top + 0.05, dakBeton); t.kulit.busur(ex - 7, -0.5, 5.8, top - 0.3, top + 0.7, 20, d, -Math.PI / 2, Math.PI / 2)
  atapDatar(t, kotakRing(-ex, -ny, ex - 7, ny), top, 1, dakBeton, d); atapPelana(t, -ex + 5, -ny + 2, ex - 12, ny - 2, top + 0.4, top + 1.7, 0.2, "x", cat(0xe9eae8, 0.35, B.spandek, 0.8), d, d); isiAtap(t, ex - 11.6, -6, ex - 8, 6, top, a, { toren: 2, ac: 1, pipa: false })
}
/** Gedung Kimia: dinding krem berjendela, atap limas merah, serambi berkolom bulat dan bidang marun berusuk di pintu baratnya. */
export function kimia(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), H = 3.8, n = 4, top = n * H, d = cat(0xe6e0cf, 0.5), marun = cat(0x7a2438, 0.3, B.polos, 0.8, 0.1)
  tiapMuka(t, kotakRing(-ex + 1, -ny + 1, ex - 1, ny - 1), (L, s) => {
    const l: Array<Lubang> = []; for (let f = 0; f < n; f++) l.push(...jendela(t, 0.5, L - 0.5, f * H, 3.5, 2.7, 0.95, 2.9, kusenPutih, { kolom: 4, d: 0.3, baris: [0.35, 0.7], lewati: (i) => s === "b" && f < 2 && i > 0 && i < 5 }))
    t.dinding(0, L, 0, top, d, l); for (let f = 1; f <= n; f++) t.kulit.kotak(0, -0.6, f * H - 0.35, L, 0, f * H - 0.18, d, "n"); for (let i = 0; i < L / 5; i++) t.ac(1 + a() * (L - 2), Math.floor(a() * n) * H + 0.2)
    if (s !== "b") return
    const c = L / 2; t.kulit.kotak(c - 5, -0.9, H, c + 5, 0, top - 0.6, marun, "nk"); for (let x = c - 5; x <= c + 5; x += 0.36) t.kulit.kotak(x - 0.06, -1.02, H, x + 0.06, -0.9, top - 0.6, marun, "nk")
    t.dinding(c - 4, c + 4, 0, H, d, [{ a: c - 1.4, b: c + 1.4, z0: 0, z1: 2.7, d: 0.3, kaca: { ...kacaBiasa, tirai: 0 }, kusen: { cat: aluminium, kolom: 4, baris: [0.76] }, lt: 0 }], -0.3); tulis(t.kulit, "KIMIA", c, 3.0, 0.42, hitamHuruf, { rata: "tengah", tebal: 0.08, y: -0.3 })
    for (const x of [-7.4, -4.6, -2.1, 2.1, 4.6, 7.4]) for (const y of [-2.2, -5.2]) if (Math.abs(x) < 3 || y > -3) { t.kulit.silinder(c + x, y, -0.4, 3.55, 0.36, 0.34, 18, cat(0xdfd6bd, 0.5), false); t.kulit.silinder(c + x, y, 3.55, 3.75, 0.46, 0.46, 18, cat(0xdfd6bd, 0.5)) }
    t.kulit.kotak(c - 3.4, -6.4, 3.85, c + 3.4, -0.2, 4.15, cat(0x9aa09f, 0.4, B.spandek, 0.8, 0.3), ""); for (let y = -6.2; y < 0; y += 0.9) t.rinci.kotak(c - 3.4, y, 3.72, c + 3.4, y + 0.08, 3.86, aluminium, "k"); t.kulit.kotak(c - 8.4, -3, 3.8, c + 8.4, -0.2, 3.95, cat(0x8f9594, 0.4, B.spandek), ""); t.kulit.kotak(c - 1.7, -9, -0.5, c + 1.7, 0, 0.02, cat(0x9d998f, 0.6, B.trotoar), "k"); for (const x of [c - 1.95, c + 1.7]) t.kulit.kotak(x, -9, -0.5, x + 0.25, -3, 0.5, d, "k")
  })
  t.kulit.kotak(-ex + 0.6, -ny + 0.6, top - 0.1, ex - 0.6, ny - 0.6, top + 0.35, d); atapLimas(t, -ex + 2.4, -ny + 2.4, ex - 2.4, ny - 2.4, top + 0.6, top + 5.2, 1.2, cat(0x74302f, 0.5, B.spandek, 1.3), cat(0xd9d5c9, 0.4)); for (let x = -ex + 14; x < ex - 13; x += 3.4) t.kulit.silinder(x, 0, top + 5, top + 5.7, 0.28, 0.28, 8, cat(0xd6d6d2, 0.4, B.polos, 0.7, 0.3))
}
/** RMMF (Labtek XV): delapan lantai putih, celah jendela mendatar di ujung barat, kolom kisi putih, logo dan nama. */
export function rmmf(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), H = 3.85, n = 8, top = n * H, d = cat(0xededea, 0.4), bilah = cat(0xf0f0ee, 0.3, B.polos, 0.8), kaki = cat(0x54585c, 0.3)
  tiapMuka(t, kotakRing(-ex + 1, -ny + 0.4, ex - 1, ny - 0.4), (L, s) => {
    const l: Array<Lubang> = []
    if (s === "b") {
      // x runs from north to south here; the louvred column stands near the south corner
      for (let f = 3; f < n; f++) l.push({ a: 1.1, b: L - 9.4, z0: f * H + 1.6, z1: f * H + 2.15, d: 0.5, kaca: kacaGelap, kusen: { cat: kusenPutih, kolom: 6 }, lt: f * H })
      l.push({ a: L - 8.2, b: L - 1.9, z0: H + 1.1, z1: top - 1.1, d: 2.6, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 3, baris: [0.15, 0.29, 0.43, 0.57, 0.71, 0.86] }, lt: H })
      t.dinding(-1, L + 1, H, top + 1, d, l); kisiDatar(t, L - 8.2, L - 1.9, H + 1.3, top - 1.3, 0.36, 0.42, bilah, 0.45); for (let f = 2; f < n; f++) t.kulit.kotak(L - 8.2, 0.3, f * H + 0.2, L - 1.9, 1.2, f * H + 0.5, d, "n")
      t.kulit.kotak(-1.2, -0.55, H - 0.2, L + 1.2, 0, H + 0.35, d, "n"); t.kulit.kotak(-1.2, -0.55, top + 0.3, L + 1.2, 0, top + 1, d, "n"); for (const x of [-1.2, L + 0.7]) t.kulit.kotak(x, -0.55, H, x + 0.5, 0, top + 1, d, "nk")
      tulis(t.kulit, "GEDUNG REKAYASA MOLEKULAR", 1.4, H + 2.4, 0.62, hitamHuruf, { font: "serif", tebal: 0.1, lebar: 0.92 }); tulis(t.kulit, "DAN MATERIAL FUNGSIONAL", 1.4, H + 1.5, 0.62, hitamHuruf, { font: "serif", tebal: 0.1, lebar: 0.92 }); tulis(t.kulit, "PERTAMINA", 8.8, 2 * H + 1.45, 0.62, cat(0x23282b, 0, B.polos), { tebal: 0.1 })
      for (const [x, z, w] of [[7.3, 0.35, 0x2f8a3d], [7.3, 0.9, 0xc4332c], [7.95, 0.62, 0x2558a8]] as const) t.kulit.bidang([[x, -0.1, 2 * H + 1 + z], [x + 0.55, -0.1, 2 * H + 1.2 + z], [x + 0.5, -0.1, 2 * H + 1.65 + z], [x + 0.02, -0.1, 2 * H + 1.42 + z]], cat(w, 0, B.polos))
      // the dark steel canopy at the door, on raking struts
      t.kulit.balok([2, -4.6, H - 0.7], [L - 4, -4.6, H - 0.7], 0.12, 0.3, cat(0x2f3437, 0.2, B.polos)); lereng(t, [[1.6, -5, H - 0.5], [L - 3.6, -5, H - 0.5], [L - 3.6, 0, H - 0.1], [1.6, 0, H - 0.1]], cat(0x4e6066, 0.4, B.spandek, 0.8)); for (const x of [3.6, L / 2 - 1, L - 6]) { t.kulit.balok([x, -1, -0.4], [x + 0.6, -4.4, H - 0.75], 0.16, 0.16, cat(0x2f3437, 0.2, B.polos)); t.kulit.balok([x, -1, -0.4], [x - 0.8, -0.6, H - 0.4], 0.14, 0.14, cat(0x2f3437, 0.2, B.polos)) }
    } else {
      for (let f = 1; f < n; f++) l.push(...jendela(t, 0.6, L - 0.6, f * H, 4.1, 3.0, 0.95, 2.95, kusenHitam, { kolom: 3, d: 0.4, baris: [0.65] }))
      t.dinding(0, L, H, top + 1, d, l)
      if (s === "n" || s === "s") for (let f = 1; f <= n; f++) { t.kulit.kotak(0, -1.05, f * H - 0.25, L, 0, f * H - 0.05, d, "n"); if (f < n) for (let i = 0, m = Math.round(L / 8.2); i < m; i++) { const x0 = (i * L) / m + 0.5, x1 = ((i + 1) * L) / m - 0.5; for (let k = 0; k < 4; k++) t.rinci.balok([x0 + ((x1 - x0) * k) / 4, -1, f * H], [x0 + ((x1 - x0) * (k + 1)) / 4, -1, f * H + 0.95], 0.04, 0.05, bilah, false); t.rinci.balok([x0, -1, f * H + 0.95], [x1, -1, f * H + 0.95], 0.06, 0.06, bilah) } }
      for (let i = 0; i < L / 3; i++) t.ac(1 + a() * (L - 2), Math.floor(1 + a() * 6) * H + 0.02, -0.15)
    }
    t.dinding(3, L - 3, 0, H, cat(0xd5d6d2, 0.4), jendela(t, 3.5, L - 3.5, 0, 4, 3, 0.1, 2.9, kusenHitam, { kolom: 4, d: 0.2 }), 3.4); t.kulit.bidang([[0, 3.4, H], [L, 3.4, H], [L, 0, H], [0, 0, H]], d)
    for (let i = 0, m = Math.max(2, Math.round(L / 8.2)); i <= m; i++) { const x = Math.min(L - 0.6, Math.max(0.6, (i * L) / m)); t.kulit.kotak(x - 0.6, 0.05, -0.5, x + 0.6, 0.9, 1.5, kaki, "ak"); t.kulit.kotak(x - 0.6, 0.05, 1.5, x + 0.6, 0.9, H, d, "ak") }
  })
  const r = kotakRing(-ex + 1, -ny + 0.4, ex - 1, ny - 0.4); atapDatar(t, r, top, 1, cat(0xb3aea0, 0.8, B.dak), d, 0.4)
  for (let y = 3; y < 9; y += 1.5) t.kulit.kotak(-ex + 14, y, top + 2.4, ex - 14, y + 0.35, top + 2.6, bilah, ""); for (let x = -ex + 14; x < ex - 13; x += 7) for (const y of [3, 9]) t.kulit.kotak(x - 0.15, y - 0.15, top, x + 0.15, y + 0.15, top + 2.4, d, "ak")
  t.kulit.kotak(-ex + 4, -9, top, -ex + 10, -4, top + 3, d); t.kulit.kotak(ex - 12, -8, top, ex - 6, -2, top + 3, d); for (let k = 0; k < 4; k++) { const x = -12 + k * 6; t.kulit.silinder(x, -3, top, top + 3.6, 0.22, 0.22, 10, cat(0x8a8d8c, 0.4, B.polos, 0.7, 0.6)); t.kulit.silinder(x, -3, top + 3.6, top + 4.1, 0.4, 0.05, 10, cat(0x8a8d8c, 0.4, B.polos, 0.7, 0.6)) }
  isiAtap(t, -ex + 11, -9, ex - 14, 0, top, a, { toren: 3, ac: 12 })
}
/** Lab Hidrolika: balai panjang beratap sirap besar dengan kotak ventilasi, dan rumah-rumah kecil beratap gunungan di selatannya. */
export function hidrolika(t: Tukang, b: Building) {
  const { ex, ny } = bingkai(t, b), a = seeded(b.id), h = 8.2, atap = sirap(0x6b625a, 0.45), lis = cat(0x4a3b33, 0.3, B.polos), d = cat(0xd8d3c4, 0.5), y0 = -6, y1 = ny - 1.2
  tiapMuka(t, kotakRing(-ex + 3, y0, ex - 3, y1), (L) => { t.dinding(0, L, 0, h, d, [...jendela(t, 0.5, L - 0.5, 0, 5.2, 3.6, 1.1, 3.1, kusenHitam, { kolom: 4, d: 0.2, baris: [0.6] }), ...jendela(t, 0.5, L - 0.5, 0, 5.2, 4.2, 5.4, 7.2, kusenHitam, { kolom: 5, d: 0.2 })]); for (let i = 0; i <= L / 5.2 + 0.01; i++) t.kulit.kotak(i * 5.2 - 0.2, -0.25, 0, i * 5.2 + 0.2, 0, h, d, "nk"); t.kulit.kotak(0, -0.06, 0, L, 0, 0.9, { b: B.batubelah, w: 0x6c665d, k: 0.4 }, "nk"); t.kulit.kotak(0, -0.9, 3.7, L, 0, 3.9, d, "n") })
  atapLimas(t, -ex + 3, y0, ex - 3, y1, h, h + 6.4, 2, atap, lis, kayuTua, 0.35)
  for (const x of [-16, 13]) { t.kulit.kotak(x - 3.6, (y0 + y1) / 2 - 2.4, h + 4.6, x + 3.6, (y0 + y1) / 2 + 2.4, h + 6.9, cat(0x8b867a, 0.5, B.seng)); for (let k = 0; k < 9; k++) t.kulit.kotak(x - 3.6 + k * 0.85, (y0 + y1) / 2 - 2.5, h + 6.9, x - 3.1 + k * 0.85, (y0 + y1) / 2 + 2.5, h + 7.02, cat(0xa49f92, 0.5, B.spandek), "k") }
  for (const [x, y, A, Bv, p] of [[-ex + 9, -ny + 4.2, 6.6, 3.7, 7.4], [-4.5, -ny + 5.6, 5.6, 5.4, 8.6]] as const) t.dalam(x, y, 0, 0, () => { tiapMuka(t, kotakRing(-A, -Bv, A, Bv), (L) => t.dinding(0, L, 0, 3.9, d, jendela(t, 0.4, L - 0.4, 0, 2.8, 1.9, 1, 2.7, kusenHitam, { kolom: 2, d: 0.15 }))); gunungan(t, { A: A + 1.3, B: Bv + 1.3, z: 3.8, tekuk: [2.4, (Bv + 1.3) * 0.5, 5.1], puncak: p, angin: [A - 2.2, p - 0.7], tanduk: [A - 1.4, 0.7], atap, lis: cat(0x8d352d, 0.3, B.polos), bawah: kayuTua, kasau: 0.9 }) })
  t.kulit.kotak(4, -ny + 1.6, 0, ex - 5, y0, 4, d); atapPelana(t, 4, -ny + 1.6, ex - 5, y0, 4, 5.4, 0.8, "x", cat(0x6d6a63, 0.6, B.spandek), lis, d); void a
}
/** Muka barat GKU Timur (foto A2613-ITB-GKU_timur): dua relung setinggi tiga lantai di antara dinding putih tebal, dan lantai teratas yang menjorok dengan pita kisi putih. */
function mukaGku(t: Tukang, L: number, d: Cat, top: number, a: () => number) {
  const s = L / 24.8, relung = [[3.6 * s, 11.7 * s], [12.6 * s, 20.8 * s]] as const, zk = top - 4, dl = 2.1, j = t.kulit, dalam = cat(0xcfd0cb, 0.45), putih = cat(0xe6e7e4, 0.4)
  t.dinding(0, L, -0.3, zk, d, relung.map(([p, q]) => ({ a: p, b: q, z0: 0, z1: zk - 1.35, d: dl })))
  for (const [i, [p, q]] of relung.entries()) {
    // ground floor: glazed doors far back between blue panels; two storeys of windows behind deep parapets above
    t.dinding(p, q, 0, zk - 1.35, dalam, [{ a: p + 0.4, b: q - 0.4, z0: 0, z1: 2.9, d: 0.1, kaca: { ...kacaGelap, nyala: 0.9 }, kusen: { cat: kusenHitam, kolom: 6, baris: [0.74] }, lt: 0 }, ...[5.25, 9.15].map((z): Lubang => ({ a: p + 0.25, b: q - 0.25, z0: z, z1: z + 1.95, d: 0.12, kaca: kacaGelap, kusen: { cat: kusenHitam, l: 0.08, kolom: 7, baris: [0.32] }, lt: z - 1 }))], dl)
    for (const z of [3.55, 7.5]) { j.kotak(p, -0.02, z, q, 0.16, z + 1.55, d, ""); j.kotak(p, 0.16, z, q, dl, z + 0.3, dalam, "sk"); t.terali([p + 0.1, 0.07, z + 1.55], [q - 0.1, 0.07, z + 1.55], 0.45, cat(0x8f9290, 0.3, B.polos), 1, 1.6, 0.022) }
    for (let k = 1; k < 3; k++) j.kotak(p + ((q - p) * k) / 3 - 0.2, dl - 0.3, 0, p + ((q - p) * k) / 3 + 0.2, dl, zk - 1.35, dalam, "ka")
    for (let k = 0; k < 3; k++) t.ac(p + 1.2 + a() * (q - p - 2.4), k % 2 ? 8.15 : 4.2, dl - 0.05)
    if (i === 0) for (const [teks, z, h] of [["GEDUNG KULIAH UMUM TIMUR", 4.52, 0.27], ["PARAGON INNOVATION", 4.02, 0.36]] as const) tulis(j, teks, (p + q) / 2, z, h, hitamHuruf, { rata: "tengah", font: "serif", y: -0.03 })
    for (const x of [p + 0.8, q - 0.8]) { t.rinci.kotak(x - 0.45, dl - 0.16, 0.3, x + 0.45, dl - 0.1, 2.6, cat(0x2f6fb0, 0.2, B.polos, 0.7), ""); t.rinci.kotak(x - 0.35, dl - 0.17, 1.6, x + 0.35, dl - 0.16, 2.35, cat(0xe9ecee, 0.2, B.polos, 0.7), "") }
  }
  // the top storey leans out over the front: a blank parapet, a strip of white louvres before the windows, a flat lid on rods
  const m = 1.35, x0 = -0.5, x1 = L + 0.5
  j.kotak(x0, -m, zk, x1, 0, zk + 2.35, d, "sa"); j.kotak(x0, -m, zk + 3.5, x1, 0, top + 0.5, d, "s"); t.dinding(x0, x1, zk + 2.35, zk + 3.5, cat(0x6d7274, 0.4), t.jajar(x0 + 0.3, x1 - 0.3, 2.6, 2.4, (p, q) => ({ a: p, b: q, z0: zk + 2.45, z1: zk + 3.4, d: 0.1, kaca: kacaGelap, kusen: { cat: kusenHitam, kolom: 2 }, lt: zk })), -m + 0.5)
  for (let k = 0; k < 4; k++) j.kotak(x0, -m, zk + 2.5 + k * 0.26, x1, -m + 0.16, zk + 2.55 + k * 0.26, putih, "")
  const nk = 10; for (let k = 0; k <= nk; k++) { const x = x0 + 0.08 + ((x1 - x0 - 0.16) * k) / nk; j.kotak(x - 0.08, -m, zk + 2.35, x + 0.08, -m + 0.4, zk + 3.5, d, "ka"); if (k % 2) j.balok([x, -m - 0.02, zk + 1.2], [x, -m - 0.02, zk + 2.4], 0.07, 0.07, putih, true) }
  j.kotak(x0 - 0.1, -m - 0.55, top + 0.2, x1 + 0.1, -m, top + 0.42, d, "s"); t.dinding(0, L, zk, top + 0.8, d)
}
/** GKU Timur: rangka putih, balkon dalam di tiap lantai, dua atap limas terakota bersusun. */
export function gkuTimur(t: Tukang, b: Building) {
  const { ex } = bingkai(t, b), a = seeded(b.id), H = 4.1, n = 4, top = n * H + 0.8, d = cat(0xefeeea, 0.4), genteng = cat(0xa2705c, 0.5, B.genteng, 1), lis = cat(0x7b5444, 0.3, B.polos)
  for (const [x0, y0, x1, y1] of [[-ex, -14, -0.5, 14], [1.5, -8.6, ex, 14]] as const) {
    tiapMuka(t, kotakRing(x0 + 1.6, y0 + 1.6, x1 - 1.6, y1 - 1.6), (L, s) => {
      if (s === "b" && x0 < 0) { mukaGku(t, L, d, n * H, a); return }
      const m = Math.max(2, Math.round(L / 7.6)), p = L / m
      for (let f = 0; f < n; f++) for (let i = 0; i < m; i++) {
        const u = i * p, z = f * H
        t.dinding(u + 0.4, u + p - 0.4, z, z + H, cat(0xd3d4d0, 0.4), jendela(t, u + 0.5, u + p - 0.5, z, 3, 2.3, 0.9, 2.9, kusenHitam, { kolom: 3, d: 0.1, baris: [0.62] }), 1.5)
        for (const x of [u + 0.4, u + p - 0.4]) t.kulit.bidang(x < u + p / 2 ? [[x, 0, z], [x, 1.5, z], [x, 1.5, z + H], [x, 0, z + H]] : [[x, 1.5, z], [x, 0, z], [x, 0, z + H], [x, 1.5, z + H]], d)
        t.kulit.kotak(u + 0.4, 0, z - 0.5, u + p - 0.4, 1.5, z, d, "n"); if (f > 0) { t.kulit.kotak(u + 0.4, 0, z, u + p - 0.4, 0.12, z + 0.55, d, "k"); t.terali([u + 0.4, 0.06, z + 0.55], [u + p - 0.4, 0.06, z + 0.55], 0.5, cat(0xdadbd8, 0.3, B.polos), 2, 1.5, 0.02) }
      }
      for (let i = 0; i <= m; i++) t.kulit.kotak(Math.max(0, i * p - 0.45), -0.12, -0.3, Math.min(L, i * p + 0.45), 0.02, n * H, d, "nk"); for (let f = 1; f <= n; f++) t.kulit.kotak(0, -0.1, f * H - 0.55, L, 0.02, f * H + (f < n ? 0.1 : 0.8), d, "nk")
      t.dinding(0, L, n * H - 0.4, top, d); for (let x = 0.8; x < L; x += 1.6) { t.kulit.kotak(x - 0.07, -1.1, n * H + 0.15, x + 0.07, 0, n * H + 0.35, d, "n") }
      for (let i = 0; i < L / 6; i++) t.ac(1 + a() * (L - 2), Math.floor(1 + a() * 3) * H + 0.02, 1.3)
    })
    const u0 = x0 + 1.6, v0 = y0 + 1.6, u1 = x1 - 1.6, v1 = y1 - 1.6, e = 5.2
    t.kulit.poligon(kotakRing(u0 - 1.9, v0 - 1.9, u1 + 1.9, v1 + 1.9), top - 0.02, d, true)
    // two tiers: a skirt of tiles, a gap in shadow, then the steeper cap
    const tepi = kotakRing(u0 - 2, v0 - 2, u1 + 2, v1 + 2), dlm = kotakRing(u0 + e, v0 + e, u1 - e, v1 - e)
    for (let i = 0; i < 4; i++) { const p = tepi[i]!, q = tepi[(i + 1) % 4]!, r = dlm[(i + 1) % 4]!, s = dlm[i]!; lereng(t, [[p[0], p[1], top], [q[0], q[1], top], [r[0], r[1], top + 2.7], [s[0], s[1], top + 2.7]], genteng); t.kulit.balok([p[0], p[1], top - 0.03], [q[0], q[1], top - 0.03], 0.14, 0.26, lis, true); t.kulit.balok([p[0], p[1], top + 0.05], [s[0], s[1], top + 2.75], 0.24, 0.12, cat(0xa2563b, 0.3, B.polos), false) }
    t.tembok(dlm, top + 2.4, top + 3.1, d); atapLimas(t, u0 + e, v0 + e, u1 - e, v1 - e, top + 3.1, top + 6.2, 0.6, genteng, lis, d)
  }
  t.kulit.kotak(-2.1, -6, 0, 3.1, 12, n * H - 0.6, cat(0xdfdfda, 0.5)); isiAtap(t, -1.8, -5, 2.8, 11, n * H - 0.6, a, { toren: 2, ac: 5, pipa: false })
}
