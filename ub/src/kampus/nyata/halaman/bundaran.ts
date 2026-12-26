/**
 * Bundaran Tugu UB dan Lapangan Rektorat: tugu jam batu hitam di tengah kolam bundar, empat petak taman bunga di antara
 * jalan setapak, "UNIVERSITAS BRAWIJAYA" berhuruf biru di sisi selatan (foto Commons "MonumenTuguUB.jpg", seri
 * 27-09-2025, dan citra udara); di lapangan: tiang bendera, "I ♥ UB", dan kubus tembaga.
 */
import { seeded } from "../../geo.ts"
import { B, betonAbu, type Cat, type Tukang, type V3 } from "../gedung/tukang.ts"
import { lebarTulisan, tulis } from "../huruf.ts"
import type { Lahan } from "./lahan.ts"
import { baja, bangku, bola, hitam, lambang } from "./umum.ts"

const TAU = Math.PI * 2, BX = -5.2, BY = -78.3
const batuHitam: Cat = { b: B.andesit, w: 0x33373a, k: 0.5 }, krem: Cat = { b: B.plester, w: 0xdcc48a, k: 0.4 }, emas: Cat = { b: B.polos, w: 0xcf9f33, r: 0.35, m: 0.7 }, putih: Cat = { b: B.polos, w: 0xf1efe8, k: 0.2, r: 0.6 }, kepala: Cat = { b: B.beton, w: 0xcac4b6, k: 0.5 }

/** Lentera emas berbentuk candi kecil di atas tiang batu. */
function lentera(t: Tukang, x: number, y: number, H: number, s: number) {
  const j = t.kulit
  j.kotak(x - 0.3 * s, y - 0.3 * s, -0.2, x + 0.3 * s, y + 0.3 * s, 0.35, batuHitam, "k"); j.kotak(x - 0.2 * s, y - 0.2 * s, 0.35, x + 0.2 * s, y + 0.2 * s, H, batuHitam, "ka"); j.kotak(x - 0.3 * s, y - 0.3 * s, H, x + 0.3 * s, y + 0.3 * s, H + 0.1, emas, "")
  bola(j, x, y, H + 0.42 * s, 0.17 * s, { b: B.polos, w: 0xfbf0d2, r: 0.35, e: 1 })
  for (let i = 0; i < 6; i++) { const g = (i / 6) * TAU, c = Math.cos(g), d = Math.sin(g), P = (r: number, z: number): V3 => [x + c * r * s, y + d * r * s, H + z * s]; j.pipa([P(0.26, 0.1), P(0.27, 0.6), P(0.18, 0.86), P(0.04, 1.05)], 0.018 * s, 5, emas, false) }
  j.silinder(x, y, H + 1.02 * s, H + 1.5 * s, 0.05 * s, 0.006, 8, emas)
}

function tuguJam(t: Tukang) {
  const j = t.kulit, H = 13.4
  // the stepped foot in the pool, then the shaft of black stone with flutes on its faces
  j.silinder(0, 0, -1, 1.25, 3.5, 3.5, 40, batuHitam); j.cincin(0, 0, 1.27, 3.1, 3.62, 40, kepala); j.kotak(-2, -2, 1.2, 2, 2, 2.5, batuHitam, "k"); j.kotak(-2.15, -2.15, 2.5, 2.15, 2.15, 2.7, batuHitam, "")
  j.kotak(-1.32, -1.32, 2.7, 1.32, 1.32, H, batuHitam, "ka")
  for (let f = 0; f < 4; f++) t.dalam(0, 0, (f * Math.PI) / 2, 0, () => {
    for (const x of [-0.95, -0.48, 0, 0.48, 0.95]) j.kotak(x - 0.1, -1.42, 3.2, x + 0.1, -1.32, H - 0.2, { ...batuHitam, w: 0x3f4447 }, "")
    // the clock: a dark bezel, a white dial with marks, the hands at ten past ten
    const z = H + 1.5
    j.dalam(0, -1.52, z, 0.98, 36, { ...hitam, r: 0.4 }, 0.72); j.dalam(0, -1.5, z, 0.76, 36, { b: B.polos, w: 0xf4f1e6, r: 0.4, e: 0.25 }, 0)
    for (let i = 0; i < 12; i++) { const g = (i / 12) * TAU, a: V3 = [Math.sin(g) * 0.56, -1.515, z + Math.cos(g) * 0.56], b: V3 = [Math.sin(g) * 0.68, -1.515, z + Math.cos(g) * 0.68]; t.rinci.balok(a, b, 0.01, i % 3 ? 0.03 : 0.06, hitam) }
    for (const [g, r, w] of [[-1.05, 0.36, 0.07], [1.05, 0.54, 0.05]] as const) j.balok([0, -1.53, z], [Math.sin(g) * r, -1.53, z + Math.cos(g) * r], 0.015, w, hitam)
  })
  j.kotak(-1.48, -1.48, H, 1.48, 1.48, H + 3, krem, ""); j.kotak(-1.56, -1.56, H - 0.14, 1.56, 1.56, H + 0.06, krem, ""); j.kotak(-1.56, -1.56, H + 2.94, 1.56, 1.56, H + 3.14, krem, "")
  const z = H + 3.14; j.kotak(-1.12, -1.12, z, 1.12, 1.12, z + 2.8, batuHitam, "ka"); j.kotak(-1.3, -1.3, z + 2.8, 1.3, 1.3, z + 3.05, krem, "")
  // the cage: a square railing, then eight ribs closing to a small dome, and the needle
  const q = z + 3.05
  for (const x of [-1.05, 1.05]) for (const y of [-1.05, 1.05]) { j.kotak(x - 0.07, y - 0.07, q, x + 0.07, y + 0.07, q + 1.1, emas, "k"); j.silinder(x, y, q + 1.1, q + 1.4, 0.08, 0.005, 6, emas) }
  for (const h of [0.55, 1.05]) for (let f = 0; f < 4; f++) t.dalam(0, 0, (f * Math.PI) / 2, 0, () => j.balok([-1.05, -1.05, q + h], [1.05, -1.05, q + h], 0.05, 0.05, emas))
  for (let i = 0; i < 8; i++) { const g = (i / 8) * TAU, P = (r: number, h: number): V3 => [Math.cos(g) * r, Math.sin(g) * r, q + h]; j.pipa([P(0.8, 0), P(0.8, 1.9), P(0.72, 2.45), P(0.45, 3), P(0.12, 3.45)], 0.045, 6, emas, false) }
  for (const [r, h] of [[0.8, 1.2], [0.8, 1.9], [0.6, 2.75]] as const) j.pipa(Array.from({ length: 25 }, (_, i): V3 => [Math.cos((i / 24) * TAU) * r, Math.sin((i / 24) * TAU) * r, q + h]), 0.035, 6, emas, false)
  j.silinder(0, 0, q + 3.4, q + 3.9, 0.16, 0.06, 10, emas); j.silinder(0, 0, q + 3.8, q + 10.6, 0.05, 0.012, 8, baja, false)
}

export function bundaran(l: Lahan) {
  let z = -1e9; for (let i = 0; i < 24; i++) z = Math.max(z, l.z(BX + Math.cos((i / 24) * TAU) * 18.6, BY + Math.sin((i / 24) * TAU) * 18.6))
  const t = l.di(BX, BY, 0, z), j = t.kulit, a = seeded(1963), N = 72, paving: Cat = { b: B.keramik, w: 0xb9b0a0, k: 0.45 }, tepi: Cat = { b: B.beton, w: 0x8f8b82, k: 0.6 }, tanahB: Cat = { b: B.tanah, w: 0x4a3a29, k: 0.6 }, rumput: Cat = { b: B.rumput, w: 0x5f7f33 }
  j.busur(0, 0, 18.3, -2, 0.14, N, tepi); j.cincin(0, 0, 0.14, 16.1, 18.3, N, paving)
  // four beds between four paths that slant to the pool
  const LORONG = [0.62, 2.12, 3.75, 5.3] as const, lebar = 0.085
  for (let k = 0; k < 4; k++) {
    const g0 = LORONG[k]! + lebar, g1 = (k < 3 ? LORONG[k + 1]! : LORONG[0] + TAU) - lebar
    j.busur(0, 0, 16.1, 0.14, 0.5, 20, batuHitam, g0, g1); j.cincin(0, 0, 0.5, 15.7, 16.15, 20, kepala, g0, g1); j.cincin(0, 0, 0.42, 9.3, 15.7, 20, tanahB, g0, g1); j.cincin(0, 0, 0.44, 13.7, 15.7, 20, rumput, g0, g1)
    j.busur(0, 0, 9.3, 0.14, 0.62, 20, batuHitam, g0, g1, true); j.cincin(0, 0, 0.62, 9.3, 9.65, 20, kepala, g0, g1)
    for (const g of [g0, g1]) j.balok([Math.cos(g) * 9.4, Math.sin(g) * 9.4, 0.32], [Math.cos(g) * 16, Math.sin(g) * 16, 0.32], 0.24, 0.4, batuHitam)
    const s = g1 - g0, isi = (r: number, rapat: number, jari: number, h: number, w: ReadonlyArray<number>, pucuk?: ReadonlyArray<number>) => { const n = Math.floor((s * r) / rapat); for (let i = 0; i < n; i++) { const g = g0 + ((i + 0.5) / n) * s; t.perdu(a, Math.cos(g) * r, Math.sin(g) * r, 0.42, jari, h, w, pucuk ? { jenis: "pucuk", pucuk } : { jenis: "pucuk" }) } }
    isi(10.5, 0.95, 0.62, 0.85, [0x6e2a26, 0x8a3527, 0x9b4a24], [0xb35a2a, 0xa83a2c]); isi(11.9, 0.95, 0.66, 0.62, [0xa7ad35, 0xbdbf42], [0xd0cc4e, 0xc3c944])
    t.pagar(a, Array.from({ length: 13 }, (_, i): V3 => { const g = g0 + 0.03 + (i / 12) * (s - 0.06); return [Math.cos(g) * 13.2, Math.sin(g) * 13.2, 0.42] }), 0.7, 0.42, [0x3f5f26, 0x4c6f2c])
    for (const g of [g0 + 0.1, g1 - 0.1]) t.roset(a, Math.cos(g) * 12.6, Math.sin(g) * 12.6, 0.4, { n: 26, l: 1.3, lebar: 0.09, tegak: [0.5, 1.3], lengkung: 0.9, w: [0x8aa03a, 0xa3b244] })
  }
  j.cincin(0, 0, 0.13, 6.9, 16.1, N, paving)
  // the round pool: a black wall under a pale coping, with jets round the clock tower
  j.busur(0, 0, 6.95, 0.1, 0.85, N, batuHitam); j.cincin(0, 0, 0.85, 6.2, 7.1, N, kepala); j.busur(0, 0, 6.2, 0.1, 0.85, N, batuHitam, 0, TAU, true); j.cakram(0, 0, 0.16, 6.3, 40, { b: B.keramik, w: 0x4f7f8c, k: 0.3 })
  l.air.di(0, 0); l.air.poligon(Array.from({ length: 48 }, (_, i) => [BX + Math.cos((i / 48) * TAU) * 6.22, BY + Math.sin((i / 48) * TAU) * 6.22] as const), z + 0.66, { b: B.polos, w: 0x5d8f93, k: 0.3 })
  for (let i = 0; i < 8; i++) { const g = ((i + 0.5) / 8) * TAU, x = Math.cos(g) * 4.9, y = Math.sin(g) * 4.9; j.silinder(x, y, 0.2, 0.8, 0.05, 0.04, 8, baja) }
  tuguJam(t)
  for (let i = 0; i < 12; i++) { const g = (i / 12) * TAU + 0.1; lentera(t, Math.cos(g) * 8.35, Math.sin(g) * 8.35, 1.5, 1); if (i % 3 === 0) { const [x, y] = [BX + Math.cos(g) * 8.35, BY + Math.sin(g) * 8.35]; l.terang(x, y, 2, 8, 0.8, 0xffd79a) } }
  l.terang(BX, BY - 4, 14, 14, 0.8, 0xffe9c4)
  // the blue letters on the southern bed, read from the south
  const teks = "UNIVERSITAS BRAWIJAYA", h = 1.12, R = 15, o = { lebar: 1, tebal: 0.16 }, sela = 0.16, L = [...teks].map((c) => (c === " " ? 0.75 : lebarTulisan(c, h, o)) + sela), total = L.reduce((p, q) => p + q, 0), biru: Cat = { b: B.polos, w: 0x2450cc, r: 0.35 }
  let s = -total / 2
  ;[...teks].forEach((c, i) => {
    const g = -Math.PI / 2 + (s + L[i]! / 2) / R; s += L[i]!
    if (c !== " ") t.dalam(Math.cos(g) * R, Math.sin(g) * R, g + Math.PI / 2, 0, () => { tulis(j, c, 0, 0.62, h, biru, { ...o, rata: "tengah" }); j.kotak(-0.3, -0.12, 0.42, 0.3, -0.02, 0.62, baja, "") })
  })
}

/** Tugu "kubus UB": kubus tembaga berlubang huruf, bertumpu di satu sudutnya di atas tumpuan segi enam. */
function kubus(l: Lahan) {
  const t = l.di(-103, -51), j = t.kulit, tembaga: Cat = { b: B.polos, w: 0xb06a42, k: 0.4, r: 0.4, m: 0.6 }, tua: Cat = { ...tembaga, w: 0x7f4a30 }, bataMuda: Cat = { b: B.bata, w: 0xa9573a, k: 0.4 }
  j.cakram(0, 0, 0.05, 2.9, 6, { b: B.keramik, w: 0xb5ae9f, k: 0.4 })
  for (const [r, z0, z1, c] of [[1.25, -0.4, 1.35, bataMuda], [1.34, 1.35, 1.48, batuHitam], [1, 1.48, 1.66, putih], [0.76, 1.66, 1.84, putih], [0.52, 1.84, 2.04, putih]] as const) j.silinder(0, 0, z0, z1, r, r, 6, c)
  j.silinder(0, 0, 2.04, 2.45, 0.1, 0.28, 12, tembaga)
  const A = 1.5, zc = 2.36 + (A * Math.sqrt(3)) / 2, r2 = Math.SQRT1_2, r6 = 1 / Math.sqrt(6), r3 = 1 / Math.sqrt(3), at = (u: number, v: number, w: number): V3 => { const [p, q, s] = [(u * A) / 2, (v * A) / 2, (w * A) / 2], X = (p - q) * r2, Y = (p + q - 2 * s) * r6; return [X * 0.94 - Y * 0.34, X * 0.34 + Y * 0.94, zc + (p + q + s) * r3] }
  for (let n = 0; n < 3; n++) for (const s of [-1, 1]) {
    const P = (a: number, b: number): V3 => { const c = [0, 0, 0]; c[n] = s; c[(n + 1) % 3] = a; c[(n + 2) % 3] = b; return at(c[0]!, c[1]!, c[2]!) }, i = 0.94
    for (const [p, q] of [[P(-i, -i), P(i, -i)], [P(i, -i), P(i, i)], [P(i, i), P(-i, i)], [P(-i, i), P(-i, -i)]] as const) j.balok(p, q, 0.12, 0.12, tembaga)
    // the strokes of U and B across the opening
    for (const [p, q] of n === 1 ? [[P(-0.45, -0.5), P(-0.45, 0.5)], [P(-0.45, -0.5), P(0.35, -0.5)], [P(-0.45, 0), P(0.35, 0)], [P(-0.45, 0.5), P(0.35, 0.5)], [P(0.45, -0.4), P(0.45, 0.4)]] as const : [[P(-0.45, 0.94), P(-0.45, -0.45)], [P(0.45, 0.94), P(0.45, -0.45)], [P(-0.45, -0.45), P(0.45, -0.45)]] as const) j.balok(p, q, 0.1, 0.2, n === 1 ? tua : tembaga)
  }
}

export function lapanganRektorat(l: Lahan) {
  // the flagpole on its round stone plinth, the flag at full height
  const t = l.di(-93, -62), j = t.kulit, H = 17
  j.silinder(0, 0, -0.6, 0.35, 2.4, 2.4, 24, { b: B.keramik, w: 0x9f988a, k: 0.4 }); j.silinder(0, 0, 0.35, 0.7, 1.6, 1.6, 24, batuHitam); j.silinder(0, 0, 0.7, H, 0.085, 0.045, 12, putih, false); bola(j, 0, 0, H + 0.1, 0.12, emas)
  const kain = (z0: number, z1: number, w: number) => { const p = [0, 1, 2].map((r) => Array.from({ length: 11 }, (_, i): V3 => { const f = i / 10; return [0.06 + f * 2.7, Math.sin(f * 6.5) * 0.16 * f, z0 + ((z1 - z0) * r) / 2 - f * f * 0.32] })), c: Cat = { b: B.polos, w, r: 0.9 }; j.kisi(p, c); j.kisi(p, c, true) }
  kain(H - 1, H - 0.1, 0xc4181f); kain(H - 1.9, H - 1, 0xf4f2ec)
  for (const g of [0.4, 1.97, 3.54, 5.11]) { l.di(-93 + Math.cos(g) * 4.6, -62 + Math.sin(g) * 4.6, g - Math.PI / 2); bangku(l) }
  // "I ♥ UB" at the west end, read from the lawn
  const u = l.di(-105, -70, Math.PI / 2), k = u.kulit, perak: Cat = { b: B.polos, w: 0xd4d7d9, r: 0.35, m: 0.5 }
  k.kotak(-4.6, -0.8, -0.5, 4.6, 0.8, 0.4, betonAbu, "k"); const o = { rata: "tengah" as const, tebal: 0.35, y: 0.17 }
  tulis(k, "I", -3.4, 0.4, 2, perak, o); tulis(k, "UB", 2.4, 0.4, 2, perak, o)
  for (const [f, y] of [[0, -0.18], [Math.PI, -0.18]] as const) u.dalam(-1.15, 0, f, 0, () => { lambang(k, 0, 1.5, 1.1, y) })
  kubus(l)
}
