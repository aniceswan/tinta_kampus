/**
 * Mobil dan motor yang parkir. Barisnya mengikuti yang tampak di citra udara; jenis dan warnanya acak dengan sebaran
 * yang lazim di kampus (banyak putih, perak dan hitam). Tiap jenis dibuat sekali sebagai potongan, lalu disalin.
 */
import { seeded } from "../../geo.ts"
import { lebarTulisan, tulis } from "../huruf.ts"
import { Jaring, type Cat } from "../jaring.ts"
import { B } from "../lapis.ts"
import { OSM_CAMPUS } from "../../data/osm.ts"
import type { Xy } from "../../types.ts"
import { geser, sepanjang } from "./garis.ts"
import { barisParkir } from "./parkir.ts"
import type { Lahan } from "./lahan.ts"
import { bentukMotor, motorBalok, motorJauh, PELAT_MOTOR } from "./motor.ts"
import { ANGKOT, BENTUK, bentukMobil, trukBoks, type Mobil } from "./mobil.ts"

const merah: Cat = { b: B.polos, w: 0x8e1418, r: 0.2 }

/** Kendaraan yang berjalan sendiri-sendiri: x, y, arah, ragam di BENTUK, warna. */
const SATUAN: ReadonlyArray<readonly [number, number, number, number, number]> = []
const WARNA_MOBIL: ReadonlyArray<readonly [number, number]> = [[0xe9e9e6, 0.34], [0xa4a8ab, 0.2], [0x17181a, 0.17], [0x34373c, 0.11], [0x8f1f22, 0.07], [0x22365a, 0.04], [0x6b5a48, 0.04], [0xc8b89a, 0.03]]
/** Papan trayek di puncak kaca depan van: letak kaki papan dan condongnya. */
const ANGKOT_KACA = { x: 1.17, z: 1.6, miring: 0.84 }
const WARNA_MOTOR = [0x1a1b1d, 0x1a1b1d, 0xb3222a, 0xdedfdd, 0x1f4fa0, 0x5a5e63, 0x8a8f94, 0x7a2230, 0x2d6b5e]

/** ?pameran: satu dari tiap bentuk mobil di Lapangan Rektorat, dari depan dan dari belakang. */
export function pamerMobil(l: Lahan) {
  const semua = [...BENTUK, ...ANGKOT.map((x) => x.bentuk)].map(bentukMobil), w = [0xe9e9e6, 0x8f1f22, 0x34373c, 0xa4a8ab, 0x17181a, 0xe9e9e6, 0xa4a8ab, 0x2c7a48, 0x2c7a48, 0x2a5ca8]
  semua.push(trukBoks()); w.push(0x1f2f9a)
  semua.forEach((m, i) => { for (const [y, h] of [[-62, -1.05], [-70, 2.2]] as const) { const x = -72 + i * 5; l.mobil.push({ m, w: w[i]!, x, y, z: l.z(x, y), h }) } })
}

/** Taruh semua kendaraan. `ambil` memberi jaring untuk petak tempatnya: badan (tampak jauh) dan rincian. */
export function kendaraan(l: Lahan, ambil: (x: number, y: number, rinci: boolean) => Jaring, ringkas = false) {
  const a = seeded(2025), m = BENTUK.map(bentukMobil), angkot = ANGKOT.map((x) => ({ ...x, k: bentukMobil(x.bentuk) })), mt = bentukMotor().map((x, i): Mobil => {
    const j = new Jaring()
    j.salin(x.badan.potongan()); j.salin(x.rinci.potongan())
    return { jauh: ringkas ? motorBalok(i === 2) : motorJauh(i === 2), dekat: j, kaca: new Jaring(), plat: [0, 0, 0, 0], rombongan: true }
  })
  const garis: Cat = { b: B.polos, w: 0xd6d3c9, k: 0.7, r: 0.95 }
  const platPutih: Cat = { b: B.polos, w: 0xecece6, k: 0.2, r: 0.7 }, platHitam: Cat = { b: B.polos, w: 0x131314, k: 0.2, r: 0.7 }, platKuning: Cat = { b: B.polos, w: 0xd9b01f, k: 0.25, r: 0.7 }, HURUF = "ABCDEFGHJKLMNPQRSTUVWXYZ"
  const huruf = () => HURUF[Math.floor(a() * HURUF.length)]!, nomorAcak = () => `${["N", "N", "N", "N", "N", "N", "L", "W", "AG", "B"][Math.floor(a() * 10)]!} ${1000 + Math.floor(a() * 8999)} ${huruf()}${huruf()}${a() < 0.6 ? huruf() : ""}`
  /** Pelat nomor setengah lebar `w`, setengah tinggi `t`, menghadap −y bingkainya. */
  const nomor = (r: Jaring, x: number, y: number, h: number, z: number, w: number, t: number, teks: string, dasar: Cat) => {
    if (ringkas) return
    r.di(x, y, h, z); r.kotak(-w, 0, -t, w, 0.006, t, dasar, "")
    tulis(r, teks, 0, -t * 0.42, t, dasar === platHitam ? platPutih : platHitam, { rata: "tengah", tebal: 0, y: -0.002, lebar: Math.min(0.95, (w * 1.75) / lebarTulisan(teks, t)) })
  }
  const pasang = (k: Mobil, w: number, x: number, y: number, h: number, xp: number, yp: number, plat: Cat | null) => {
    const r = ambil(xp, yp, true), z = l.z(x, y) + 0.004
    l.mobil.push({ m: k, w, x, y, z, h })
    if (!plat) return
    const teks = nomorAcak()
    for (const [px, pz, balik] of [[k.plat[0], k.plat[1], 1], [k.plat[2], k.plat[3], -1]] as const) nomor(r, x + Math.cos(h) * px, y + Math.sin(h) * px, h + (balik * Math.PI) / 2, z + pz, 0.215, 0.0675, teks, plat)
  }
  /** Satu mobil dengan warna, jenis dan pelat nomornya sendiri. */
  const taruhMobil = (x: number, y: number, h: number, xp: number, yp: number, bernomor: boolean) => {
    let u = a(), w = WARNA_MOBIL[0]![0]
    for (const [c, p] of WARNA_MOBIL) { if (u < p) { w = c; break } u -= p }
    pasang(m[Math.min(m.length - 1, Math.floor(Math.pow(a(), 1.1) * m.length))]!, w, x, y, h, xp, yp, bernomor ? (a() < 0.55 ? platPutih : platHitam) : null)
  }
  /** Angkot dengan trayeknya di kaca depan; pelat angkutan umum kuning. */
  const taruhAngkot = (jenis: number, x: number, y: number, h: number) => {
    const g = ANGKOT_KACA, k = angkot[jenis]!, r = ambil(x, y, true), teks = k.trayek[Math.floor(a() * k.trayek.length)]!, z = l.z(x, y) + 0.004
    pasang(k.k, k.w, x, y, h, x, y, platKuning); r.di(x + Math.cos(h) * g.x, y + Math.sin(h) * g.x, h + Math.PI / 2, z + g.z)
    const c = Math.cos(g.miring), s = Math.sin(g.miring); r.bidang([[-0.46, 0, 0], [0.46, 0, 0], [0.46, 0.13 * s, 0.13 * c], [-0.46, 0.13 * s, 0.13 * c]], platPutih); tulis(r, teks, 0, 0.035, 0.062, merah, { rata: "tengah", tebal: 0, y: 0.018, condong: g.miring, lebar: Math.min(1, 0.84 / lebarTulisan(teks, 0.062)) })
  }
  const { mobil: PARKIR, motor: MOTOR } = barisParkir()
  for (const b of PARKIR) {
    const [x0, y0, x1, y1] = b.p, L = Math.hypot(x1 - x0, y1 - y0), n = Math.max(1, Math.round(L / b.jarak)), dx = (x1 - x0) / L, dy = (y1 - y0) / L, fx = Math.cos(b.h), fy = Math.sin(b.h)
    for (let i = 0; i < n; i++) {
      const s = ((i + 0.5) / n) * L, x = x0 + dx * s, y = y0 + dy * s
      if (a() > b.isi) continue
      const mundur = a() < 0.35 ? Math.PI : 0, e = (a() - 0.5) * 0.35, h = b.h + mundur + (a() - 0.5) * 0.05
      taruhMobil(x + fx * e, y + fy * e, h, x, y, true)
    }
    if (b.garis) for (let i = 0; i <= n; i++) { const s = (i / n) * L, x = x0 + dx * s, y = y0 + dy * s; l.garis([[x - fx * 2.4, y - fy * 2.4], [x + fx * 2.4, y + fy * 2.4]], 0.1, garis, null, { lapis: "aspal" }) }
  }
  const mobilDi = (x: number, y: number, h: number) => taruhMobil(x, y, h, x, y, true)
  const tepi = (p: ReadonlyArray<Xy>, d: number, jarak: number, isi: number, balik: boolean, boleh: (x: number, y: number) => boolean, umum: ReadonlyArray<number> = []) => sepanjang(geser(p, d), jarak, (x, y, g) => {
    if (a() < isi && boleh(x, y) && [-2.4, 0, 2.4].every((e) => l.tanah.lapisDi(x + Math.cos(g) * e, y + Math.sin(g) * e) === "aspal")) { const px = x + (a() - 0.5) * 0.12, py = y + (a() - 0.5) * 0.12, h = g + (balik ? Math.PI : 0) + (a() - 0.5) * 0.05; if (umum.length > 0 && a() < 0.24) taruhAngkot(umum[Math.floor(a() * umum.length)]!, px, py, h); else mobilDi(px, py, h) }
  })
  // both ways along the city streets, a few cars at the kerb of the campus roads
  for (const r of OSM_CAMPUS.roads) {
    const kota = ["primary", "secondary"].includes(r.k)
    if (kota) for (const s of [-1, 1]) tepi(r.p, s * Math.max(1.5, r.w / 4), 27, 0.55, false, (x, y) => Math.abs(x) < 520 && Math.abs(y) < 580, [0])
    else if (r.k === "service" && /Universitas Brawijaya|Rektorat|Samantha/.test(r.n ?? "")) tepi(r.p, -r.w / 2 + 1.15, 47, 0.4, false, (_x, y) => y > -405)
  }
  for (const [x, y, h, i, w] of SATUAN) pasang(m[i]!, w, x, y, h, x, y, a() < 0.55 ? platPutih : platHitam)
  for (const b of MOTOR) {
    const [x0, y0, x1, y1] = b.p, L = Math.hypot(x1 - x0, y1 - y0), n = Math.round(L / b.jarak), dx = (x1 - x0) / L, dy = (y1 - y0) / L
    for (let i = 0; i < n; i++) {
      if (a() > b.isi) continue
      const s = ((i + 0.5) / n) * L, x = x0 + dx * s, y = y0 + dy * s, u = a(), k = mt[u < 0.38 ? 0 : u < 0.62 ? 1 : u < 0.76 ? 2 : 3]!, px = x + (a() - 0.5) * 0.14, py = y + (a() - 0.5) * 0.14, h = b.h + (a() - 0.5) * 0.16, w = WARNA_MOTOR[Math.floor(a() * WARNA_MOTOR.length)]!
      l.mobil.push({ m: k, w, x: px, y: py, z: l.z(px, py) + 0.004, h }); nomor(ambil(x, y, true), px + Math.cos(h) * PELAT_MOTOR[0] - Math.sin(h) * PELAT_MOTOR[1], py + Math.sin(h) * PELAT_MOTOR[0] + Math.cos(h) * PELAT_MOTOR[1], h - Math.PI / 2, l.z(px, py) + PELAT_MOTOR[2], 0.128, 0.053, nomorAcak(), a() < 0.5 ? platPutih : platHitam)
    }
    l.garis([[x0, y0], [x1, y1]].map(([x, y]) => [x! - Math.cos(b.h) * 1.15, y! - Math.sin(b.h) * 1.15] as const), 0.1, garis, null, { lapis: "aspal" })
  }
}
