/**
 * Gedung-gedung yang menjadi wajah kampus: Rektorat, Gedung Utama FEB, Masjid Raden Patah dengan menaranya, dan Widyaloka.
 * Susunannya dari citra udara, rupanya dari foto (Wikimedia Commons, seri 27-09-2025; foto pengunjung 2017–2024).
 */
import type { Building } from "../../campus.ts"
import { insetRing, seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { tulis } from "../huruf.ts"
import { joglo, kerucut } from "./atap.ts"
import { teritis } from "./gunungan.ts"
import { batuGelap, rias, tingkat, type Rias } from "./muka.ts"
import { badan, gayaAtap } from "./ragam.ts"
import { B, type Cat, type Kaca, type Tukang, type V3 } from "./tukang.ts"
import { atapDatar, bingkai, dakBeton, kacaGelap, kotakRing, kusenHitam, kusenPutih, tiraiKaca } from "./unsur.ts"

const TAU = Math.PI * 2, emas: Cat = { b: B.polos, w: 0xd6a52e, r: 0.3, m: 0.75 }, hitam: Cat = { b: B.polos, w: 0x24272b, k: 0.2, r: 0.6 }, bajaPutih: Cat = { b: B.polos, w: 0xeceae4, k: 0.2, r: 0.7 }
const genteng: Cat = { b: B.genteng, w: 0x54443c, k: 0.5 }, lisKayu: Cat = { b: B.papan, w: 0x4c3d34, k: 0.35 }

export function rektorat(t: Tukang, b: Building) {
  const { ex } = bingkai(t, b), a = seeded(219), r = rias(0xe8e9e4, 0xc4c8c4, { tiang: 0xdfe1dc }), H = 4, j = t.kulit
  const lapis = (e: number, dari: number, n: number, muka: "pita" | "jendela" | "bingkai", pintu = false) => badan(t, kotakRing(-e, -e, e, e), n, H, r, () => muka, a, pintu ? { sisi: "t", x: 0 } : null, dari)
  // a broad base of three floors, the office tower, two floors set back under the roof, each step under its own tiled eave
  lapis(ex, 0, 3, "pita", true); atapDatar(t, kotakRing(-ex, -ex, ex, ex), 3 * H, 0.5, dakBeton, r.dinding)
  teritis(t, kotakRing(-ex, -ex, ex, ex), 1.7, 3 * H - 0.1, 3 * H - 0.9, genteng, lisKayu)
  const e1 = 13.4, e2 = 9.4
  lapis(e1, 3 * H, 4, "bingkai"); teritis(t, kotakRing(-e1, -e1, e1, e1), 2.2, 7 * H + 1.6, 7 * H - 0.4, genteng, lisKayu, { kasau: 1.2 }); atapDatar(t, kotakRing(-e1, -e1, e1, e1), 7 * H, 0, dakBeton, r.dinding)
  lapis(e2, 7 * H, 2, "pita"); const z = joglo(t, -e2, -e2, e2, e2, 9 * H, gayaAtap(0x54443c, { w: 2, curam: 1.1 }))
  // the glazed lantern on the ridge and its mast
  const g = 4.1, z0 = z - 3.6, kaca: Kaca = { w: 0xc3d3d6, tirai: 0, nyala: 0.9, lantai: 4 }
  t.tiapSisi(kotakRing(-g, -g, g, g), (L) => { t.dinding(0, L, z0, z0 + 2.4, r.dinding, t.jajar(0.3, L - 0.3, 1.5, 1.2, (p, q) => ({ a: p, b: q, z0: z0 + 0.7, z1: z0 + 2, d: 0.08, kaca, kusen: { cat: kusenPutih, kolom: 1 } }))) })
  const p: V3 = [0, 0, z0 + 6.2], c = kotakRing(-g - 0.5, -g - 0.5, g + 0.5, g + 0.5)
  for (let i = 0; i < 4; i++) {
    const q = c[i]!, s = c[(i + 1) % 4]!, m: V3 = [(q[0] + s[0]) / 2, (q[1] + s[1]) / 2, z0 + 2.4]
    j.bidang([[q[0], q[1], z0 + 2.4], [s[0], s[1], z0 + 2.4], p], { b: B.polos, w: 0xcfdadb, r: 0.25, m: 0.2 }); j.bidang([[s[0], s[1], z0 + 2.38], [q[0], q[1], z0 + 2.38], [0, 0, z0 + 2.38]], r.dinding)
    j.balok([q[0], q[1], z0 + 2.45], [p[0], p[1], p[2] + 0.05], 0.14, 0.14, hitam); j.balok(m, p, 0.09, 0.1, hitam); j.balok([q[0], q[1], z0 + 2.4], [s[0], s[1], z0 + 2.4], 0.16, 0.2, bajaPutih)
  }
  j.silinder(0, 0, z0 + 6, z0 + 15, 0.09, 0.03, 8, bajaPutih); for (const h of [8, 10, 12]) t.rinci.silinder(0, 0, z0 + h, z0 + h + 0.12, 0.35, 0.35, 10, emas)
  // the porch on the side of Lapangan Rektorat, broad and flat, on stone columns
  t.dalam(ex, 0, Math.PI / 2, 0, () => {
    const w = 10, d = 7
    j.kotak(-w, -d, 4.2, w, 0, 5.2, r.dinding, "n"); t.pelat(kotakRing(-w - 0.6, -d - 0.6, w + 0.6, 0), 5.2, 5.5, dakBeton, r.aksen, r.aksen)
    for (const x of [-w + 0.9, -w / 3, w / 3, w - 0.9]) for (const y of [-d + 0.9, -1.2]) { j.kotak(x - 0.5, y - 0.5, -1.5, x + 0.5, y + 0.5, 4.2, batuGelap, "ak"); j.kotak(x - 0.7, y - 0.7, -1.5, x + 0.7, y + 0.7, 0.5, batuGelap, "k") }
    tulis(j, "UNIVERSITAS BRAWIJAYA", 0, 4.38, 0.62, { b: B.polos, w: 0xb58a2c, r: 0.4, m: 0.6 }, { rata: "tengah", tebal: 0.08, y: -d })
    t.tangga(-w + 1, w - 1, -d - 0.6, -0.5, -0.02, { b: B.keramik, w: 0x9a9388, k: 0.4 })
  })
}

const BATA = 0x8c5d4e
export function febUtama(t: Tukang, b: Building) {
  bingkai(t, b); const a = seeded(296), j = t.kulit, H = 4, n = 12, top = n * H, r = rias(BATA, 0xefece4, { bata: true, tiang: 0xefece4 }), batu: Cat = { b: B.andesit, w: 0x4b545c, k: 0.35 }
  // two arms that meet at a glazed corner; the main door lies in the fold on the north side
  const V: ReadonlyArray<Xy> = [[0, -13.5], [24.2, 14.1], [13.6, 23.4], [2, 10.6], [-0.9, 13.1], [-3.6, 10.3], [-16.8, 22.4], [-27.9, 10.7]]
  t.tiapSisi(V, (L, i) => {
    j.kotak(-0.05, -0.06, -3, L + 0.05, 0.02, 0.6, batuGelap, "nk")
    if (i === 1 || i === 6) {
      // the ends of the arms: slabs of dark stone higher than the roof, a slit of windows between them
      for (let k = 0; k < n; k++) t.dinding(0, L, k * H, k * H + H, r.dinding, [{ a: L / 2 - 1.3, b: L / 2 + 1.3, z0: k * H + 0.8, z1: k * H + 3, d: 0.2, kaca: kacaGelap, kusen: { cat: kusenPutih, kolom: 2, baris: [0.6], dekat: true }, lt: k * H }])
      for (const [p, q] of [[0, L * 0.3], [L * 0.7, L]] as const) j.kotak(p, -0.7, -0.5, q, 0.3, top + 3.2, batu, "k")
      return
    }
    if (i === 3 || i === 4) { for (let k = 0; k < n; k++) t.lembarKaca(0, L, k * H, k * H + H, { ...kacaGelap, w: 0x3c4a58 }, 0, k * H); for (let k = 0; k <= n; k++) j.kotak(0, -0.12, k * H - 0.25, L, 0.02, k * H + 0.25, batu, "n"); for (const x of [0.1, L / 2, L - 0.1]) j.kotak(x - 0.06, -0.14, 0, x + 0.06, 0, top, hitam, "nka"); return }
    for (let k = 0; k < n; k++) tingkat(t, L, "bingkai", r, { z: k * H, H, i: k, n, a })
  })
  t.pelat(insetRing(V, -0.6), top, top + 0.28, r.aksen, r.aksen, r.dinding); atapDatar(t, V, top + 0.35, 1, dakBeton, r.dinding)
  // brown lean-to roofs along both arms
  for (const [x, y, g, l, w] of [[-13.3, 6.1, 2.406, 18, 6.2], [12.2, 7.2, 0.852, 18, 5.6]] as const) t.dalam(x, y, g, 0, () => { t.tiapSisi(kotakRing(-l / 2, -w / 2, l / 2, w / 2), (L) => t.dinding(0, L, top, top + 2, r.dinding)); joglo(t, -l / 2, -w / 2, l / 2, w / 2, top + 2, gayaAtap(0x5b4237, { w: 0.9 })) })
  // the crown over the fold: a dark glazed cube, a white lattice in three steps, the gold letters
  t.dalam(-0.6, 5.6, Math.PI / 4, 0, () => {
    const e = 3.6, z = top + 6.5
    t.tiapSisi(kotakRing(-e, -e, e, e), (L) => { t.dinding(0, L, top, top + 2.5, { ...r.dinding }); tiraiKaca(t, 0.1, L - 0.1, top + 2.5, z, 4, 1.2, 2, { ...kacaGelap, w: 0x35424f }, hitam, 0) })
    t.pelat(kotakRing(-e - 0.5, -e - 0.5, e + 0.5, e + 0.5), z, z + 0.35, dakBeton, hitam, hitam)
    let q = z + 0.35
    for (let k = 0; k < 4; k++) {
      const h = 2.6 - k * 0.62, m = 2.6 - (k + 1) * 0.62, s = 3.2 - k * 0.3, A = kotakRing(-h, -h, h, h), C = kotakRing(-m, -m, m, m)
      for (let i = 0; i < 4; i++) { const o = (i + 1) % 4, p = A[i]!, u = A[o]!, v = C[i]!, w = C[o]!; j.balok([p[0], p[1], q], [v[0], v[1], q + s], 0.12, 0.12, bajaPutih); j.balok([p[0], p[1], q], [u[0], u[1], q], 0.09, 0.09, bajaPutih); j.balok([p[0], p[1], q], [w[0], w[1], q + s], 0.06, 0.06, bajaPutih); j.balok([u[0], u[1], q], [v[0], v[1], q + s], 0.06, 0.06, bajaPutih) }
      q += s
    }
    j.silinder(0, 0, q - 1, q + 4, 0.07, 0.02, 6, bajaPutih)
    t.tiapSisi(kotakRing(-2.75, -2.75, 2.75, 2.75), (L) => tulis(j, "FEB", L / 2, z + 0.7, 1.9, emas, { rata: "tengah", tebal: 0.12, y: 0 }))
  })
  // the two curved wings with roof gardens on the side of the Bundaran
  const barat: ReadonlyArray<Xy> = [[-21.5, 4.8], [-24.2, 1.4], [-26.5, -4.7], [-26.6, -12.4], [-25, -18], [-22, -23.4], [-11.6, -18.1], [-13.5, -14.6], [-14.3, -11], [-14.1, -7.2], [-11.8, -3.1]]
  const timur: ReadonlyArray<Xy> = [[9.7, -2.1], [13, -5.2], [14.4, -9.1], [14.4, -13.4], [12.7, -17.6], [23.9, -22.8], [26.7, -17], [27.9, -12.4], [27.9, -6.2], [26.5, -0.8], [24.5, 3.7], [18.9, 8.8]]
  const rendah = rias(0xe9e6dd, 0x55585c, { tiang: 0xd8d4c8 }), rumput: Cat = { b: B.rumput, w: 0x5c7a34 }
  for (const p of [barat, timur]) {
    t.tiapSisi(p, (L) => { if (L > 1) for (let k = 0; k < 2; k++) tingkat(t, L, L > 3 ? "pita" : "polos", rendah, { z: k * H, H, i: k, n: 2, a }) })
    atapDatar(t, p, 2 * H, 0.9, { b: B.keramik, w: 0xcbb9a0, k: 0.3 }, rendah.dinding); t.kulit.poligon(insetRing(p, 2.6), 2 * H + 0.12, rumput)
  }
  // the porch in the fold: black granite pillars, a fascia of brick between dark belts
  t.dalam(-0.8, 13.6, Math.PI, 0, () => {
    const w = 8.4, d = 9
    j.kotak(-w, -d, 6.4, w, 6, 7, hitam, ""); j.kotak(-w + 0.15, -d + 0.15, 7, w - 0.15, 6, 9.4, r.dinding, "ka"); j.kotak(-w, -d, 9.4, w, 6, 9.9, hitam, "")
    for (const x of [-w + 1, -w / 3, w / 3, w - 1]) for (const y of [-d + 0.9, -3]) j.kotak(x - 0.5, y - 0.5, -2, x + 0.5, y + 0.5, 6.4, { b: B.andesit, w: 0x2b2d31, k: 0.2, r: 0.6 }, "ak")
    tiraiKaca(t, -w + 0.6, w - 0.6, 0, 6.4, 6.4, 1.6, 2.1, { w: 0x6c7b85, tirai: 0, nyala: 1, lantai: 6 }, hitam, -1.2); j.kotak(-w, -d - 0.4, -3, w, 0, 0, { b: B.keramik, w: 0x8d877d, k: 0.35 }, "nk")
    for (const [s, z, h] of [["GEDUNG UTAMA", 8.5, 0.52], ["FAKULTAS EKONOMI DAN BISNIS", 7.95, 0.34], ["UNIVERSITAS BRAWIJAYA", 7.42, 0.34]] as const) tulis(j, s, 0, z, h, bajaPutih, { rata: "tengah", tebal: 0.06, y: -d + 0.15 })
  })
}

const bataMasjid: Cat = { b: B.bata, w: 0x94634e, k: 0.35 }, batuMasjid: Cat = { b: B.batualam, w: 0x8f8475, k: 0.45 }
/** Bingkai batu bertingkat seperti garis luar candi, dengan jendela gelap di dalamnya. */
function bingkaiCandi(t: Tukang, x: number, z: number, s: number) {
  const j = t.kulit
  for (const [w, z0, z1, d] of [[0.55, -1.7, -1.1, 0.16], [1.15, -1.1, -0.5, 0.2], [1.75, -0.5, 0.2, 0.24], [2.3, 0.2, 5, 0.28], [1.8, 5, 5.8, 0.24], [1.3, 5.8, 6.6, 0.2], [0.8, 6.6, 7.3, 0.16], [0.35, 7.3, 7.9, 0.12]] as const) j.kotak(x - w * s, -d, z + z0 * s, x + w * s, 0, z + z1 * s, batuMasjid, "n")
  tiraiKaca(t, x - 1.55 * s, x + 1.55 * s, z + 0.6 * s, z + 5.6 * s, 5 * s, 1.05 * s, 1.25 * s, { w: 0x37434b, tirai: 0.1, nyala: 0.8, lantai: 6 }, { ...batuMasjid, w: 0x6f665a }, -0.3)
}
export function masjidRadenPatah(t: Tukang, b: Building) {
  bingkai(t, b); const j = t.kulit, X0 = -31.8, X1 = 15.3, Y = 25.5, h = 11.6
  const sisi = (ring: ReadonlyArray<Xy>, tinggi: number) => t.tiapSisi(ring, (L) => {
    j.kotak(-0.1, -0.12, -3, L + 0.1, 0.02, 1.2, batuMasjid, "nk"); t.dinding(0, L, 1.2, tinggi, bataMasjid)
    const n = Math.max(1, Math.floor(L / 9.6)), s = L / n
    for (let k = 0; k <= n; k++) { const x = Math.min(L - 0.65, Math.max(0.65, k * s)); j.kotak(x - 0.65, -0.55, -0.5, x + 0.65, 0, tinggi + 0.4, batuMasjid, "nk"); j.kotak(x - 0.4, -0.4, tinggi + 0.4, x + 0.4, 0.2, tinggi + 1.2, batuMasjid, "k") }
    if (L > 6) for (let k = 0; k < n; k++) bingkaiCandi(t, (k + 0.5) * s, 2.7, Math.min(1, s / 7))
    // stepped battlements along the parapet
    for (let x = 1.8; x < L - 1.8; x += 2.2) { j.kotak(x - 0.7, -0.25, tinggi, x + 0.7, 0.15, tinggi + 0.45, batuMasjid, "k"); j.kotak(x - 0.35, -0.25, tinggi + 0.45, x + 0.35, 0.15, tinggi + 0.85, batuMasjid, "k") }
  })
  const ring = kotakRing(X0, -Y, X1, Y); sisi(ring, h); atapDatar(t, ring, h - 0.9, 0.9, { b: B.dak, w: 0xb5ab98, k: 0.6 }, batuMasjid)
  sisi(kotakRing(X1 - 0.2, 7, 31.8, 19.3), 6.4); atapDatar(t, kotakRing(X1, 7, 31.8, 19.3), 5.6, 0.8, { b: B.dak, w: 0xb5ab98, k: 0.6 }, batuMasjid)
  // the great pyramid over the prayer hall and the four small ones at its corners
  const cx = (X0 + X1) / 2, g = gayaAtap(0x4c3a34, { w: 1.6 })
  t.tiapSisi(kotakRing(cx - 13.6, -13.6, cx + 13.6, 13.6), (L) => { t.dinding(0, L, h - 1, h + 3, bataMasjid, t.jajar(1, L - 1, 2.3, 1.7, (p, q) => ({ a: p, b: q, z0: h + 0.9, z1: h + 2.5, d: 0.15, kaca: { w: 0x46535c, tirai: 0, nyala: 0.9 }, kusen: { cat: kusenHitam, kolom: 2 } }))) })
  t.dalam(cx, 0, 0, 0, () => {
    const p = h + 3 + 17.5; kerucut(t, kotakRing(-13.6, -13.6, 13.6, 13.6), h + 3, 17.5, g, 0.44)
    t.tiapSisi(kotakRing(-1.1, -1.1, 1.1, 1.1), (L) => t.dinding(0, L, p - 2.4, p + 0.7, batuMasjid)); kerucut(t, kotakRing(-1.1, -1.1, 1.1, 1.1), p + 0.7, 1.9, { ...g, w: 0.6 }); j.silinder(0, 0, p + 2.4, p + 3.2, 0.12, 0.3, 10, emas); j.silinder(0, 0, p + 3.2, p + 4.6, 0.3, 0.02, 10, emas)
  })
  for (const [x, y] of [[X0 + 5.6, -Y + 5.6], [X1 - 5.6, -Y + 5.6], [X1 - 5.6, Y - 5.6], [X0 + 5.6, Y - 5.6]] as const) t.dalam(x, y, 0, 0, () => { t.tiapSisi(kotakRing(-4.6, -4.6, 4.6, 4.6), (L) => t.dinding(0, L, h - 1, h + 1.4, bataMasjid)); kerucut(t, kotakRing(-4.6, -4.6, 4.6, 4.6), h + 1.4, 7, { ...g, w: 1 }, 0.44) })
  // the broad door on the south side towards the road
  t.dalam((X0 + X1) / 2, -Y, 0, 0, () => {
    for (let k = 0; k < 5; k++) j.kotak(-5.2 + k * 0.75, -3.4 + k * 0.18, 5.4 + k * 0.9, 5.2 - k * 0.75, 0, 6.3 + k * 0.9, k % 2 ? bataMasjid : batuMasjid, "n")
    for (const x of [-4.4, -1.5, 1.5, 4.4]) j.kotak(x - 0.45, -3.3, -1.5, x + 0.45, -2.4, 5.4, batuMasjid, "ak"); j.kotak(-5.4, -3.8, -3, 5.4, 0, 0, { b: B.keramik, w: 0x9d9488, k: 0.3 }, "nk"); t.tangga(-5, 5, -5.1, -0.6, 0, { b: B.keramik, w: 0x9d9488, k: 0.35 })
    j.bidang([[-3.8, -0.35, 0], [3.8, -0.35, 0], [3.8, -0.35, 4.6], [-3.8, -0.35, 4.6]], { b: B.papan, w: 0x3a2c22, k: 0.2 })
  })
}

/** Menara bata Masjid Raden Patah: badan persegi bersabuk batu, balkon bergerigi, kepala batu gelap dan kubah emas. */
export function menaraMasjid(t: Tukang, b: Building) {
  bingkai(t, b); const j = t.kulit, puncak = b.eave - 0.45
  t.tiapSisi(kotakRing(-6.1, -6.1, 6.1, 6.1), (L) => { j.kotak(-0.1, -0.1, -3, L + 0.1, 0, 1, batuMasjid, "nk"); t.dinding(0, L, 1, 6.4, bataMasjid); for (const x of [0.6, L - 0.6]) j.kotak(x - 0.6, -0.4, -0.5, x + 0.6, 0, 7.4, batuMasjid, "nk"); bingkaiCandi(t, L / 2, 1.5, 0.6) }); atapDatar(t, kotakRing(-6.1, -6.1, 6.1, 6.1), 6.4, 0.7, dakBeton, batuMasjid)
  const n = 10, h = (puncak - 6.4) / n
  for (let k = 0; k < n; k++) {
    const e = 4.3 - k * 0.07, z = 6.4 + k * h
    t.tiapSisi(kotakRing(-e, -e, e, e), (L) => { t.dinding(0, L, z, z + h, bataMasjid, [{ a: L / 2 - 0.55, b: L / 2 + 0.55, z0: z + 1.1, z1: z + h - 0.9, d: 0.25, kaca: { ...kacaGelap, nyala: 0.9 } }]); for (const x of [0.45, L - 0.45]) j.kotak(x - 0.45, -0.16, z, x + 0.45, 0, z + h, batuMasjid, "nka"); j.kotak(-0.2, -0.24, z + h - 0.45, L + 0.2, 0, z + h, batuMasjid, "n") })
  }
  const balkon = (e: number, z: number) => { t.pelat(kotakRing(-e, -e, e, e), z - 0.5, z, dakBeton, batuMasjid, batuMasjid); t.tiapSisi(kotakRing(-e, -e, e, e), (L) => { j.kotak(0, 0, z, L, 0.2, z + 0.8, batuMasjid, "k"); for (let x = 0.7; x < L - 0.4; x += 1.4) { j.kotak(x - 0.45, 0, z + 0.8, x + 0.45, 0.2, z + 1.15, batuMasjid, "k"); j.kotak(x - 0.22, 0, z + 1.15, x + 0.22, 0.2, z + 1.5, batuMasjid, "k") } }) }
  balkon(5.2, puncak + 0.4)
  const gelap: Cat = { b: B.andesit, w: 0x4a4b4d, k: 0.35 }
  t.tiapSisi(kotakRing(-2.9, -2.9, 2.9, 2.9), (L) => t.dinding(0, L, puncak + 0.4, puncak + 6.4, gelap, [{ a: L / 2 - 1.1, b: L / 2 + 1.1, z0: puncak + 1.2, z1: puncak + 5, d: 0.3, kaca: { ...kacaGelap, nyala: 1 } }])); balkon(3.4, puncak + 6.6)
  for (let i = 0; i < 8; i++) { const g = (i / 8) * TAU; j.silinder(Math.cos(g) * 2, Math.sin(g) * 2, puncak + 6.6, puncak + 9, 0.16, 0.16, 8, gelap) }
  j.silinder(0, 0, puncak + 9, puncak + 9.4, 2.4, 2.4, 20, gelap)
  const P = [[2.1, 0], [2.4, 0.7], [2.35, 1.5], [1.85, 2.6], [1.05, 3.7], [0.42, 4.6], [0.08, 5.6]] as const
  j.kisi(P.map(([r, z]) => Array.from({ length: 21 }, (_, i): V3 => [Math.cos((i / 20) * TAU) * r, Math.sin((i / 20) * TAU) * r, puncak + 9.4 + z])), emas); j.silinder(0, 0, puncak + 15, puncak + 16.4, 0.05, 0.02, 6, emas)
}

/** Widyaloka: balai segi enam putih di atas kolom-kolom bulat tinggi, di bawah satu atap limas raksasa. */
export function widyaloka(t: Tukang, b: Building) {
  const { ring } = bingkai(t, b), j = t.kulit, a = seeded(952), H = 4, r: Rias = rias(0xefeeea, 0xc6c4bd, { tiang: 0xe4e2db }), dalam = insetRing(ring, 3.2), bulat: Cat = { b: B.batualam, w: 0x86837b, k: 0.45 }
  t.tiapSisi(dalam, (L) => { for (let k = 0; k < 4; k++) tingkat(t, L, k === 0 ? "polos" : "pita", r, { z: k * H, H, i: k, n: 4, a }) })
  t.pelat(ring, 2 * H - 0.5, 2 * H, { b: B.keramik, w: 0xb9b2a4, k: 0.35 }, r.dinding, r.dinding); t.tiapSisi(ring, (L) => { j.kotak(0, 0, 2 * H, L, 0.15, 2 * H + 1, r.dinding, "k"); const n = Math.round(L / 6); for (let k = 0; k <= n; k++) { const x = Math.min(L - 0.6, Math.max(0.6, (k * L) / n)); j.silinder(x, 0.65, -2, 4 * H, 0.48, 0.45, 16, bulat, false) } })
  kerucut(t, ring, 4 * H, 13.5, gayaAtap(0x504743, { w: 2.2 }), 0.42)
  // the great stair under its gabled canopy, on the side of the road
  t.dalam((ring[5]![0] + ring[0]![0]) / 2, (ring[5]![1] + ring[0]![1]) / 2, Math.atan2(ring[0]![1] - ring[5]![1], ring[0]![0] - ring[5]![0]), 0, () => {
    const w = 3.4, d = 15, merah: Cat = { b: B.keramik, w: 0x9a5a48, k: 0.35 }
    t.tangga(-w, w, -d, -0.4, 2 * H, merah, d / 51, r.dinding)
    for (const s of [-1, 1]) {
      const x = s * (w + 0.2); j.balok([x, -d, 0.5], [x, 0, 2 * H + 0.9], 0.3, 0.9, r.dinding)
      for (const y of [-d + 1.4, -d / 2]) j.silinder(s * (w + 1.2), y, -2, 9.6, 0.5, 0.45, 16, bulat, false)
      const A: V3 = [s * (w + 2.2), -d - 1, 9.6], C: V3 = [s * (w + 2.2), 0, 9.6], P: V3 = [0, -d - 1, 13], Q: V3 = [0, 0, 13]
      j.bidang(s < 0 ? [A, P, Q, C] : [P, A, C, Q], { b: B.spandek, w: 0x6f665c, k: 0.4 }); j.bidang((s < 0 ? [C, Q, P, A] : [Q, C, A, P]).map(([X, y, z]): V3 => [X, y, z - 0.18]), r.dinding); j.balok([A[0], A[1], A[2] - 0.2], [P[0], P[1], P[2] - 0.2], 0.25, 0.6, r.dinding, true)
    }
    j.kotak(-2.8, -d - 1.05, 9.5, 2.8, -d - 0.9, 10.6, hitam, ""); tulis(j, "WIDYALOKA", 0, 9.75, 0.62, { b: B.polos, w: 0xd8c9a0, r: 0.4, m: 0.5 }, { rata: "tengah", tebal: 0.05, y: -d - 1.05 })
  })
}

/** Kubah kecil di puncak atap masjid fakultas: leher bundar, kubah berjari-jari `r`, dan mustaka di ujungnya; `z`: puncak atapnya. */
export function kubahKecil(t: Tukang, b: Building, z: number, r: number) {
  bingkai(t, b); const j = t.kulit, hijau: Cat = { b: B.polos, w: 0x4f7a68, k: 0.35, r: 0.45, m: 0.3 }, P = [[1, 0], [1.1, 0.28], [1.04, 0.62], [0.82, 0.98], [0.48, 1.28], [0.16, 1.5], [0.03, 1.68]] as const
  j.silinder(0, 0, z - r * 0.8, z + 0.25, r, r, 20, dakBeton); j.silinder(0, 0, z + 0.25, z + 0.42, r * 1.12, r * 1.12, 20, dakBeton)
  j.kisi(P.map(([e, h]) => Array.from({ length: 21 }, (_, i): V3 => [Math.cos((i / 20) * TAU) * e * r, Math.sin((i / 20) * TAU) * e * r, z + 0.42 + h * r])), hijau)
  j.silinder(0, 0, z + 0.4 + r * 1.66, z + 1.3 + r * 1.66, 0.05, 0.02, 6, emas)
}
