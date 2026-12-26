/**
 * Information Center: paviliun bundar di antara kedua Campus Center. Lantainya sejajar pelataran bawah, atap rumputnya sejajar
 * pelataran atas; di tengah atap itu berdiri lentera cahaya dari bilah kayu dengan tudung cakram.
 *
 * Bingkainya alun-alun (alun.ts): u ke timur, v ke utara, z tinggi di atas pelataran bawah. Ukuran luar dari foto
 * A2613-ITB-CC_timur dan CC_barat (kolom, bibir, huruf, pintu, panel kayu di balik kaca) dan ortofoto 2016 (atap); isi
 * ruangnya di balik pintu hanya mengikuti yang samar-samar terlihat di kedua foto itu.
 */
import { ALUN } from "../alun.ts"
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { lebarTulisan, tulis } from "../huruf.ts"
import { tulisKartu } from "../tumbuh.ts"
import { B, type Cat, type Tukang } from "./tukang.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
const TAU = Math.PI * 2, SELATAN = -Math.PI / 2
/** Jari-jari kaca, garis kolom, tepi lantai yang ditinggikan, tepi dalam dan luar bibir atap; lalu tinggi lantai, plafon, dan bibirnya. */
export const PAVILIUN = { kaca: 5.27, kolom: 5.89, alas: 6.78, rumput: 6.7, bibir: 7, lantai: 0.17, kaki: 0.09, plafon: 3.117, atap: 3.47 } as const
const { kaca: RG, kolom: RK, alas: RA, rumput: RR, bibir: RB, lantai: Z0, plafon: Z1, atap: Z2 } = PAVILIUN
const N = 12, BENTANG = TAU / N, KEPALA = 2.84, PINTU = { v: -5.17, w: 1.5, h: 2.58, muka: -5.5 } as const
const krem = cat(0xe6e0d2, 0.22), putih = cat(0xe7e4dc, 0.42), gelap = cat(0x22252a, 0.15, B.polos, 0.6), kayu = cat(0x7a5638, 0.35, B.papan, 0.95), kayuTua = cat(0x4d3526, 0.4, B.papan)
const bening: Cat = { b: 0, w: 0xb4c4bd, k: 0.045 }, pitaKaca: Cat = { b: 0, w: 0xc6d2c6, k: 0.62 }

const di = (g: number, r: number): Xy => [Math.cos(g) * r, Math.sin(g) * r]
const cincinTitik = (r: number, n: number, x = 0, y = 0): Array<Xy> => Array.from({ length: n }, (_, i): Xy => [x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r])

export function pusatInformasi(t: Tukang) {
  t.di(ALUN.x, ALUN.y, ALUN.arah, ALUN.alas - t.alas)
  const a = seeded(203438496)
  badan(t); pintu(t); ruang(t, a); atap(t, a)
}

/** Bingkai di sepanjang tali busur dari sudut g0 ke g1; luarnya di −y. */
function tali(t: Tukang, g0: number, g1: number, r: number, isi: (L: number) => void) {
  const p = di(g0, r), q = di(g1, r)
  t.dalam(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0]), 0, () => isi(Math.hypot(q[0] - p[0], q[1] - p[1])))
}

function badan(t: Tukang) {
  const j = t.kulit, batu = cat(0x67625b, 0.45, B.beton, 0.85), tepi = cat(0x3f3c38, 0.5, B.beton)
  // the raised floor with its dark edge, the flat soffit, the white rim with the name on it
  j.cincin(0, 0, Z0, RG - 0.12, RA, 72, batu); j.busur(0, 0, RA, -0.1, Z0, 72, tepi)
  j.cincin(0, 0, Z1, RG - 0.2, RB, 72, krem, 0, TAU, true)
  j.busur(0, 0, RB, Z1, Z2, 96, putih); j.cincin(0, 0, Z2, RR, RB, 96, putih); j.busur(0, 0, RR, Z2 - 0.1, Z2, 96, putih, 0, TAU, true)
  for (let i = 0; i < N; i++) { const [x, y] = di(SELATAN + BENTANG * (i + 0.5), RK); j.silinder(x, y, Z0, Z1, 0.165, 0.165, 22, krem, false) }
  nama(t)

  // two panes to a bay, a pale film over their heads; the northern third is a closed wall against the earth
  for (let i = 1; i < N * 2 - 1; i++) {
    const m = N * 2 - 2, g0 = SELATAN + (i === 1 ? 0.31 : (BENTANG / 2) * i), g1 = SELATAN + (i === m ? TAU - 0.31 : (BENTANG / 2) * (i + 1)), tutup = i >= 9 && i < 15
    tali(t, g0, g1, RG, (L) => {
      if (tutup) { j.bidang([[0, 0, Z0], [L, 0, Z0], [L, 0, Z1], [0, 0, Z1]], krem); j.bidang([[L, 0.12, Z0], [0, 0.12, Z0], [0, 0.12, Z1], [L, 0.12, Z1]], krem); return }
      j.kotak(0, -0.03, Z0, L, 0.045, Z0 + 0.05, cat(0xc9c8c2, 0.3, B.polos, 0.7, 0.2), "k"); j.kotak(0, -0.04, KEPALA, L, 0.09, Z1, krem, "a")
      t.bening.bidang([[0, 0, Z0 + 0.05], [L, 0, Z0 + 0.05], [L, 0, KEPALA - 0.25], [0, 0, KEPALA - 0.25]], bening); t.bening.bidang([[0, 0, KEPALA - 0.25], [L, 0, KEPALA - 0.25], [L, 0, KEPALA], [0, 0, KEPALA]], pitaKaca)
      const sendi = i % 2 === 0 ? 0.011 : 0.018
      j.kotak(-sendi, -0.02, Z0 + 0.05, sendi, 0.025, KEPALA, gelap, "ak")
    })
  }
}

/** Nama gedung, huruf timbul kelabu tua, mengikuti lengkung bibirnya di sisi selatan. */
function nama(t: Tukang) {
  const teks = "INFORMATION CENTER", h = 0.222, w = cat(0x4b4641, 0.1, B.polos, 0.8), R = RB + 0.004, lebar = [...teks].map((c) => (c === " " ? 0.2 : lebarTulisan(c, h) + 0.052))
  // the letters fill the arc between 16 degrees on either side of the axis, as in the photographs
  const jumlah = lebar.reduce((p, q) => p + q, 0), k = ((31.9 * Math.PI) / 180) * R / jumlah
  let s = 0
  for (const [i, c] of [...teks].entries()) {
    const g = SELATAN + ((s + lebar[i]! / 2 - jumlah / 2) * k) / R
    s += lebar[i]!
    if (c !== " ") t.dalam(...di(g, R), g + Math.PI / 2, 0, () => tulis(t.kulit, c, 0, 3.182, h, w, { rata: "tengah", tebal: 0.045, lebar: Math.min(1.12, k) }))
  }
}

/** Bentang di muka tangga datar: empat daun kaca di belakang dua kolom, balok krem dengan sensor dan kotak putih di atasnya. */
function pintu(t: Tukang) {
  const j = t.kulit, { v: V, w: W, h: H, muka: M } = PINTU, r = t.rinci, baja = cat(0xb9bdc0, 0.1, B.polos, 0.4, 0.8)
  j.kotak(-W - 0.02, M, H, W + 0.02, V + 0.1, Z1, krem, "abt")
  for (const s of [-1, 1] as const) {
    const kotak = (p: number, y0: number, q: number, y1: number, tanpa: string) => { const [x0, x1] = s > 0 ? [p, q] : [-q, -p]; j.kotak(x0, y0, Z0, x1, y1, H + 0.02, krem, tanpa) }
    // two slim posts make the jamb, a groove between them
    kotak(W, V - 0.06, W + 0.09, V + 0.12, "ak"); kotak(W + 0.015, M + 0.04, W + 0.1, V - 0.085, "ak")
    // steel pulls on the two middle leaves
    r.silinder(s * 0.09, V - 0.05, 0.98, 1.48, 0.014, 0.014, 8, baja); for (const z of [1.03, 1.43]) r.balok([s * 0.09, V - 0.05, z], [s * 0.09, V, z], 0.012, 0.012, baja, false)
  }
  t.bening.bidang([[-W, V, Z0 + 0.03], [W, V, Z0 + 0.03], [W, V, H - 0.04], [-W, V, H - 0.04]], bening)
  for (const x of [-0.9, 0, 0.9]) j.kotak(x - 0.009, V - 0.012, Z0 + 0.03, x + 0.009, V + 0.012, H - 0.04, gelap, "ak")
  j.kotak(-W, V - 0.03, H - 0.045, W, V + 0.03, H, gelap, "a"); j.kotak(-W, V - 0.014, Z0, W, V + 0.014, Z0 + 0.035, gelap, "k")
  // a white box hangs from the soffit before the beam, a sensor sits beneath it
  j.kotak(-0.42, M - 0.24, 2.78, -0.1, M + 0.02, Z1, putih, "an"); r.kotak(-0.12, M - 0.06, 2.68, 0.04, M, 2.735, gelap, "n")
}

/** Yang terlihat di balik kacanya: panel bilah kayu, papan putih, rak cendera mata, spanduk ungu, layar, meja, lampu plafon. */
function ruang(t: Tukang, a: () => number) {
  const j = t.kulit, r = t.rinci, z0 = Z0 + 0.01, P = 3.02, bilah = cat(0xb08a5e, 0.2, B.papan, 0.9), alasPanel = cat(0x7d5c3c, 0.2, B.papan), hitam = cat(0x1f2023, 0.1, B.polos, 0.5)
  j.cakram(0, 0, z0, RG - 0.06, 48, cat(0x8b7c6b, 0.15, B.keramik, 0.7))
  j.poligon(cincinTitik(RG - 0.05, 48), P, cat(0x8a7761, 0.1, B.papan), true, cincinTitik(1.5, 28)); j.busur(0, 0, 1.5, P, 4.04, 28, cat(0xe9e6dc, 0.1), 0, TAU, true); j.cakram(0, 0, 4.035, 1.52, 28, { ...cat(0xf1efe6, 0, B.polos), e: 0.25 }, true)
  // the closed wall at the back is clad in dark wood
  j.busur(0, 0, RG - 0.2, z0, P, 24, cat(0x6d5540, 0.15, B.papan), Math.PI / 4, (3 * Math.PI) / 4, true)

  const papan = (p: Xy, q: Xy, z: number, isi: (L: number) => void) => t.dalam(p[0], p[1], Math.atan2(q[1] - p[1], q[0] - p[0]), z, () => isi(Math.hypot(q[0] - p[0], q[1] - p[1])))
  for (const [p, q] of [[[-3.05, -2.74], [-2.5, -3.36]], [[-2.32, -3.47], [-1.7, -3.93]], [[-1.52, -4.02], [-0.98, -4.4]]] as const) papan(p, q, z0, (L) => {
    j.kotak(0, 0, 0, L, 0.05, 1.96, alasPanel, "k")
    for (let x = 0.02; x < L - 0.02; x += 0.052) r.kotak(x, -0.022, 0.02, x + 0.03, 0, 1.95, bilah, "nk")
    j.kotak(-0.02, -0.03, 1.95, L + 0.02, 0.06, 1.99, bilah, "k")
  })
  papan([-0.95, -4.52], [-0.62, -4.62], z0, (L) => { j.kotak(0, 0, 0, L, 0.05, 1.75, cat(0xe4e4e0, 0.1, B.polos, 0.6), "k"); r.kotak(0.04, -0.006, 1.0, L - 0.04, 0, 1.6, cat(0x9db6c9, 0.1, B.polos, 0.6), "n") })

  // shelves with shirts, mugs and caps stand across the room behind the door
  const warna = [0x7c2f55, 0x2d4c86, 0xd9d6cd, 0x31343a, 0xb8412f, 0x3f7f77, 0xd0a53a, 0x86543c, 0x5a4f8a] as const
  papan([-1.5, -1.75], [1.75, -1.95], z0, (L) => {
    j.kotak(0, 0, 0, L, 0.42, 0.7, cat(0xa5815a, 0.2, B.papan), "k"); j.kotak(0, 0.3, 0.7, L, 0.42, 2.1, cat(0x8d6a48, 0.2, B.papan), "k")
    for (const z of [1.12, 1.55, 1.98]) j.kotak(0, 0, z, L, 0.32, z + 0.03, bilah, "")
    for (let i = 0; i <= 4; i++) j.kotak((L * i) / 4 - 0.018, 0, 0.7, (L * i) / 4 + 0.018, 0.32, 2.1, bilah, "k")
    for (const z of [0.7, 1.15, 1.58]) for (let x = 0.1; x < L - 0.2;) {
      const w = 0.12 + a() * 0.22, h = 0.12 + a() * 0.22, c = cat(warna[Math.floor(a() * warna.length)]!, 0.1, B.polos, 0.9)
      if (a() > 0.12) j.kotak(x, 0.05 + a() * 0.04, z, x + w, 0.26, z + h, c, "k")
      x += w + 0.02 + a() * 0.05
    }
  })
  // a rail of hanging shirts left of the shelves, the purple banner and two dark screens to the right
  for (let i = 0; i < 9; i++) t.dalam(-2.15 + i * 0.075, -1.5 + i * 0.012, 1.45 + (a() - 0.5) * 0.2, z0, () => j.kotak(-0.21, -0.012, 0.95, 0.21, 0.012, 1.62, cat(warna[Math.floor(a() * warna.length)]!, 0.1, B.polos, 1.1), ""))
  j.balok([-2.25, -1.5, 1.76], [-1.45, -1.4, 1.76], 0.02, 0.02, hitam); for (const x of [-2.25, -1.45]) j.silinder(x, -1.45, z0, 1.76, 0.015, 0.015, 6, hitam, false)
  papan([1.34, -4], [1.78, -3.81], z0, (L) => { j.kotak(0, 0, 1.05, L, 0.015, 2.72, cat(0x4b4a9a, 0.05, B.polos, 1), ""); r.kotak(0.08, -0.004, 1.9, L - 0.08, 0, 2.3, cat(0xc9c4e2, 0.05, B.polos, 1), "n"); r.kotak(0.08, -0.004, 1.2, L - 0.2, 0, 1.24, cat(0xc9c4e2, 0.05, B.polos, 1), "n") })
  for (const [p, q] of [[[2.75, -2.15], [3.3, -1.5]], [[3.45, -1.0], [3.62, -0.1]]] as const) papan(p, q, z0, (L) => { j.kotak(0, 0, 0.9, L, 0.06, 1.55, hitam, ""); r.bidang([[0.03, -0.003, 0.93], [L - 0.03, -0.003, 0.93], [L - 0.03, -0.003, 1.52], [0.03, -0.003, 1.52]], { ...cat(0x38507a, 0, B.polos, 0.3), e: 0.6 }); j.kotak(L / 2 - 0.03, 0.01, 0, L / 2 + 0.03, 0.05, 0.9, hitam, "ak") })
  // the round counter under the lantern
  j.busur(0, 0.6, 1.25, z0, 1.02, 28, bilah, -2.6, 1.9); j.cincin(0, 0.6, 1.05, 0.8, 1.32, 28, cat(0xe5e2da, 0.1, B.polos, 0.5), -2.6, 1.9); j.busur(0, 0.6, 1.32, 1.02, 1.05, 28, cat(0xe5e2da, 0.1, B.polos, 0.5), -2.6, 1.9)
  // ceiling spots and a ring of light
  for (let i = 0; i < 14; i++) { const [x, y] = di(SELATAN + (i - 6.5) * 0.3, 3.75); r.silinder(x, y, P - 0.16, P, 0.045, 0.045, 9, cat(0xe5e5e0, 0.1, B.polos)); r.cakram(x, y, P - 0.162, 0.038, 9, { ...cat(0xfff0d4, 0, B.polos), e: 1 }, true) }
  j.cincin(0, 0, P - 0.012, 1.9, 2.05, 36, { ...cat(0xf6efdf, 0, B.polos), e: 1 }, 0, TAU, true)
}

/** Atap: rumput tipis di dalam bibir putih, di tengahnya lentera bersegi enam belas dari bilah kayu dengan tudung cakram. */
function atap(t: Tukang, a: () => number) {
  const j = t.kulit, Z = Z2 - 0.05, R = 1.61, S = 16, T0 = 4.07, krt = cat(0xd8ccb0, 0.35), rumput: Cat = { b: B.serasah, w: 0x8a6c4c, k: 0.3 }
  j.poligon(cincinTitik(RR, 72), Z, rumput, false, cincinTitik(R - 0.1, 28))
  // low tufts, thinner round the lantern
  for (let i = 0; i < 2600; i++) {
    const g = a() * TAU, r = Math.sqrt(a()) * (RR - 0.08), [u, v] = di(g, r)
    if (r < 1.85 || (r < 2.9 && a() < 0.5) || Math.sin(u * 1.7 + v) + Math.sin(v * 2.1 - u * 0.6) > 1.35 + a() * 0.6) continue
    const s = 0.035 + a() * 0.05, h = a() * TAU
    tulisKartu(t.daun, { c: [u, v, Z + s * 0.75], hadap: [Math.cos(h), Math.sin(h), 0.35], pusat: [u, v, Z - 0.5], s, putar: 0, lapis: "rumput", w: [0xa08a5a, 0xb39a68, 0x8b8a4e, 0xc2aa78][Math.floor(a() * 4)]!, dalam: 0, lentur: 0.3 }, 1, false, a())
  }
  j.busur(0, 0, R - 0.12, Z - 0.05, T0, 36, cat(0x2f241c, 0.3, B.papan))
  for (let i = 0; i < S; i++) {
    const g0 = ((i - 0.5) / S) * TAU, g1 = ((i + 0.5) / S) * TAU
    tali(t, g0, g1, R, (L) => { for (let k = 0; k < 6; k++) { const z = Z + 0.075 + k * 0.094; j.bidang([[0, 0, z], [L, 0, z], [L, 0.035, z + 0.062], [0, 0.035, z + 0.062]], kayu); j.bidang([[L, 0, z], [0, 0, z], [0, 0.05, z], [L, 0.05, z]], kayu) } })
    const [u, v] = di(g0, 1)
    t.dalam(u * (R + 0.015), v * (R + 0.015), g0, 0, () => j.kotak(-0.045, -0.04, Z - 0.02, 0.045, 0.04, T0, kayuTua, "ak")); j.balok([u * R, v * R, T0 - 0.05], [u * 2, v * 2, T0 - 0.03], 0.045, 0.06, kayuTua)
  }
  j.cincin(0, 0, T0, R - 0.12, 2.08, 56, krt, 0, TAU, true); j.busur(0, 0, 2.08, T0, T0 + 0.05, 56, krt); j.cakram(0, 0, T0 + 0.05, 2.08, 56, cat(0x3b3026, 0.5, B.dak))
}
