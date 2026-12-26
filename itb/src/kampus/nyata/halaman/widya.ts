/**
 * Plaza Widya Nusantara: undakan setengah lingkaran dari sisi Jalan IV turun ke pelataran kolam, diapit dua ramp berbelok
 * bertembok batu kali; air terjun batu hitam di tengahnya; penyeberangan berpola lingkaran; dan undakan landai ke taman
 * di antara Oktagon dan TVST. Ukurannya dari ortofoto 2016 dan foto A2613-ITB-Plawid_3 (2025).
 */
import type { Xy } from "../../types.ts"
import { B, betonAbu, type Cat, type V3 } from "../gedung/tukang.ts"
import type { Lahan } from "./lahan.ts"
import { lentera } from "./poros.ts"

/** Pusat undakan bawah dan atas; angka-angka ini dipakai pula oleh alat-itb/tapak.py. */
const X = -3.4, Y = 136.9, YU = 148.4
const ATAS = 8.42, LANTAI = 7.16, BORDES = 7.96
/** Tepi pelataran bawah, tembok dalam, sekat, tembok luar ramp; setengah lebar jalan ke kolam. */
const R0 = 9.95, RI = 10.6, RM = 12.4, RO = 14.2, T = 7.45
/** Jari-jari tiap anak tangga dan tinggi pijakan di luarnya. */
const ANAK: ReadonlyArray<readonly [number, number]> = [[5.7, 8.28], [6, 8.14], [6.3, 8], [6.6, 7.86], [8.75, 7.72], [9.05, 7.58], [9.35, 7.44], [9.65, 7.3], [R0, LANTAI]]
const UTARA: ReadonlyArray<readonly [number, number]> = [[7, 8.93], [10.3, 9.04], [12, 9.15], [13.5, 9.26]]
const DASAR_UTARA = 8.82
/** Setengah lebar undakan utara menurut y. */
const LEBAR: ReadonlyArray<Xy> = [[146.5, 8.2], [148.4, 7.1], [151, 7.3], [154, 7.1], [157, 6.3], [160, 5.1], [163, 3.6], [165.4, 2.2]]
/** Pohon di kedua sayap undakan, menurut citra: x, y, jari-jari tajuk, tinggi, jenis. */
export const POHON_WIDYA: ReadonlyArray<readonly [number, number, number, number, string]> = [
  [14.6, 136, 4.4, 14, "rindang"], [22, 135.6, 4.4, 13, "kuning"]
]
/** Lingkaran tempat dugaan pohon dari citra dibuang: x, y, jari-jari. */
export const BERSIH_WIDYA: ReadonlyArray<readonly [number, number, number]> = [[-3.4, 134, 15.5], [-13.3, 115.4, 2], [3.6, 113.7, 2], [18.5, 133.2, 1.5]]
const rad = (d: number) => (d * Math.PI) / 180
const antara = (p: ReadonlyArray<Xy>, u: number) => {
  for (let i = 1; i < p.length; i++) if (u <= p[i]![0]) { const [a, b] = p[i - 1]!, [c, d] = p[i]!; return b + ((d - b) * (Math.max(a, u) - a)) / (c - a) }
  return p[p.length - 1]![1]
}
/** Tinggi ramp pada sudut `f` (derajat dari ujung utaranya): lajur luar turun dari jalan, lajur dalam terus ke pelataran. */
const rampLuar = (f: number) => (f >= 37 ? BORDES : 8.47 - (0.51 * f) / 37)
const rampDalam = (f: number) => (f >= 37 ? BORDES : LANTAI + ((BORDES - LANTAI) * Math.max(0, f - 7)) / 30)

/** Tinggi lantai Plaza Widya di titik ini, atau null di luar undakan dan rampnya. */
export function lantaiWidya(x: number, y: number): number | null {
  const dx = Math.abs(x - X)
  if (y > 121 && y < Y + 0.12) {
    const dy = Y - y, r = Math.hypot(dx, dy)
    if (r < R0) { let z = ATAS; for (const [q, h] of ANAK) if (r >= q) z = h; return z }
    if (dx <= T || r > RO + 0.15) return null
    const f = (Math.atan2(Math.max(0, dy), dx) * 180) / Math.PI
    return r < RI ? LANTAI : r > RM ? rampLuar(f) : rampDalam(f)
  }
  if (y >= 146.5 && y < 165.4 && dx < antara(LEBAR, y)) { const r = Math.hypot(dx, y - YU); let z = DASAR_UTARA; if (y > YU) for (const [q, h] of UTARA) if (r >= q) z = h; return z }
  return null
}

const batu: Cat = { b: B.aspal, w: 0x7d7b78, k: 0.35, r: 0.8 }, tegak: Cat = { b: B.aspal, w: 0x5f5d5a, k: 0.4, r: 0.85 }, hidung: Cat = { b: B.polos, w: 0xbdb9ac, k: 0.5, r: 0.9 }
const sambung: Cat = { b: B.polos, w: 0x35332f, k: 0.3 }, topi: Cat = { b: B.beton, w: 0x6f6a5f, k: 0.75 }, kali: Cat = { b: B.batukali, w: 0x57534c, k: 0.35 }, baja: Cat = { b: B.polos, w: 0xc3c7ca, k: 0.1, r: 0.35, m: 0.85 }

/** Tembok rendah berpenutup beton di sepanjang jalur; tiap titik membawa tinggi puncaknya. */
function tembok(l: Lahan, p: ReadonlyArray<readonly [number, number, number]>, bawah: number, tebal: number, muka: Cat, rel: boolean) {
  const t = l.t, h = tebal / 2
  for (let i = 0; i + 1 < p.length; i++) {
    const [ax, ay, za] = p[i]!, [bx, by, zb] = p[i + 1]!, L = Math.hypot(bx - ax, by - ay)
    if (L < 0.02) continue
    t.di(0, 0, 0, 0)
    t.dalam(ax, ay, Math.atan2(by - ay, bx - ax), 0, () => {
      const j = t.kulit; j.bidang([[0, -h, bawah], [L, -h, bawah], [L, -h, zb], [0, -h, za]], muka); j.bidang([[L, h, bawah], [0, h, bawah], [0, h, za], [L, h, zb]], muka)
      j.balok([-0.03, 0, za - 0.05], [L + 0.03, 0, zb - 0.05], tebal + 0.05, 0.1, topi, true)
      if (rel) t.terali([0, 0, za], [L, 0, zb], 0.82, baja, 2, 1.45, 0.024, false)
    })
  }
  for (const k of [0, p.length - 1]) { const [x, y, z] = p[k]!; t.di(0, 0, 0, 0); t.kulit.silinder(x, y, bawah, z - 0.04, h, h, 10, muka, false) }
}

/** Undakan utama, ramp, dan air terjun batu. */
export function undakanWidya(l: Lahan) {
  const t = l.t, j = t.kulit, n = 72, a0 = Math.PI - 0.012, a1 = Math.PI * 2 + 0.012
  t.di(0, 0, 0, 0)
  // ------------------------------------------------ the half-round landing at the street, then two flights with a walk between
  j.poligon([...Array.from({ length: n + 1 }, (_, i): Xy => { const g = Math.PI + (i / n) * Math.PI; return [X + Math.cos(g) * 5.7, Y + Math.sin(g) * 5.7] }), [X + 5.7, Y + 0.13], [X - 5.7, Y + 0.13]], ATAS, batu)
  for (const [r0, r1, w] of [[0, 2.1, 0x8f8b84], [3.7, 4.5, 0x8a867f]] as const) j.cincin(X, Y, ATAS + 0.004, r0, r1, n, { ...batu, w }, Math.PI, Math.PI * 2)
  let zu = ATAS
  ANAK.forEach(([r, z], i) => {
    const luar = ANAK[i + 1]?.[0] ?? r
    j.busur(X, Y, r, z - 0.02, zu, n, tegak, a0, a1); if (luar > r) j.cincin(X, Y, z, r, luar, n, batu, a0, a1)
    j.cincin(X, Y, zu + 0.003, r - 0.075, r + 0.004, n, hidung, a0, a1); j.busur(X, Y, r + 0.004, zu - 0.035, zu + 0.003, n, hidung, a0, a1); zu = z
  })
  // joints of the big slabs on the walk between the flights
  for (let g = 6; g < 180; g += 12) { const c = Math.cos(rad(180 + g)), s = Math.sin(rad(180 + g)); j.bidang([[X + c * 6.6 + s * 0.011, Y + s * 6.6 - c * 0.011, 7.864], [X + c * 8.68 + s * 0.011, Y + s * 8.68 - c * 0.011, 7.864], [X + c * 8.68 - s * 0.011, Y + s * 8.68 + c * 0.011, 7.864], [X + c * 6.6 - s * 0.011, Y + s * 6.6 + c * 0.011, 7.864]], sambung) }
  // ------------------------------------------------ either wing: a ramp from the street to a landing and back down to the plaza
  for (const s of [-1, 1]) {
    t.di(0, 0, 0, 0)
    const P = (f: number, r: number, z: number): V3 => [X + s * Math.cos(rad(f)) * r, Y - Math.sin(rad(f)) * r, z], batas = (f: number) => Math.max(RI, T / Math.cos(rad(f)))
    const bidang = (f0: number, f1: number, r0: (f: number) => number, r1: number, z: (f: number) => number, m = 14) => { const f = Array.from({ length: m + 1 }, (_, i) => f0 + ((f1 - f0) * i) / m); j.kisi([f.map((q) => P(q, r1, z(q))), f.map((q) => P(q, (r1 + r0(q)) / 2, z(q))), f.map((q) => P(q, r0(q), z(q)))], batu, s > 0) }
    const ujung = (Math.acos(T / RO) * 180) / Math.PI, sudut = (Math.acos(T / RI) * 180) / Math.PI
    bidang(-0.6, 37, () => RM, RO, rampLuar); bidang(-0.6, 37, () => RI, RM, rampDalam); bidang(37, ujung, batas, RO, () => BORDES, 10)
    { const m = 10, akhir = (r: number) => (Math.acos(T / r) * 180) / Math.PI + 0.4; j.kisi([RI + 0.05, R0].map((r) => Array.from({ length: m + 1 }, (_, i) => P(-0.6 + ((akhir(r) + 0.6) * i) / m, r, LANTAI))), batu, s > 0) }
    for (let f = 6; f < 56; f += 6.4) for (const [r0, r1, z] of f < 37 ? [[RM + 0.14, RO - 0.12, rampLuar(f)], [RI + 0.16, RM - 0.14, rampDalam(f)]] as const : [[batas(f) + 0.16, RO - 0.12, BORDES]] as const) j.balok(P(f, r0, z + 0.002), P(f, r1, z + 0.002), 0.022, 0.006, sambung, false)
    const busur = (f0: number, f1: number, r: number, z: (f: number) => number, m: number) => Array.from({ length: m + 1 }, (_, i): readonly [number, number, number] => { const f = f0 + ((f1 - f0) * i) / m, p = P(f, r, z(f)); return [p[0], p[1], p[2]] })
    const tikung = P(sudut, RI, 0), ekor = P(ujung, RO, 0)
    tembok(l, busur(8, sudut, RI, (f) => rampDalam(f) + 0.13, 7), 6.8, 0.3, kali, true)
    tembok(l, [[tikung[0], tikung[1], BORDES + 0.13], [ekor[0], ekor[1], BORDES + 0.13]], 6.8, 0.3, kali, true)
    tembok(l, busur(ujung, 0, RO, (f) => rampLuar(f) + 0.13, 10), 6.6, 0.26, kali, true)
    tembok(l, busur(37, 0, RM, (f) => rampLuar(f) + 0.13, 7), 6.9, 0.24, kali, true)
    // lanterns stand on the ends of the walls
    lentera(l, tikung[0], tikung[1], BORDES + 0.1); lentera(l, ekor[0], ekor[1] - 0.05, BORDES + 0.1)
    { const p = P(38.6, RM, 0); t.di(0, 0, 0, 0); j.silinder(p[0], p[1], BORDES - 0.1, BORDES + 0.13, 0.24, 0.24, 14, topi); lentera(l, p[0], p[1], BORDES + 0.1) }
    { const p = P(0, RO, 0); lentera(l, p[0], p[1] + 0.25, 8.5) }
    // the long seat wall between the steps and the street, a retaining wall on the plaza's side
    const u0 = X + s * 4.25, u1 = X + s * 12.25, z = 8.46; t.di(0, 0, 0, 0)
    j.kotak(Math.min(u0, u1), Y + 0.1, 6.8, Math.max(u0, u1), Y + 0.62, z + 0.42, kali); j.kotak(Math.min(u0, u1) - 0.06, Y + 0.04, z + 0.42, Math.max(u0, u1) + 0.06, Y + 0.68, z + 0.52, { b: B.beton, w: 0xb9ab9c, k: 0.5 }, "")
    lentera(l, u1 + s * 0.05, Y + 0.95)
  }
  // ------------------------------------------------ the black stone in the middle: a tapering slab, then water sliding down to the trough
  {
    t.di(0, 0, 0, 0)
    const g: Cat = { b: B.keramik, w: 0x2b2927, k: 0.3, r: 0.45 }, sisi: Cat = { b: B.aspal, w: 0x3b3936, k: 0.4 }, garis: Cat = { b: B.polos, w: 0xcac7bb, k: 0.3, r: 0.5 }, zt = 8.5, ya = 136.3, yb = 129.9, yc = 126.35
    j.bidang([[X - 0.95, yb, zt], [X + 0.95, yb, zt], [X, ya, zt]], g); j.bidang([[X, ya, zt], [X - 0.95, yb, zt], [X - 0.95, yb, 7.7], [X, ya, 7.8]], sisi); j.bidang([[X, ya, 7.8], [X + 0.95, yb, 7.7], [X + 0.95, yb, zt], [X, ya, zt]], sisi)
    j.bidang([[X - 0.95, yb, 7.9], [X + 0.95, yb, 7.9], [X + 0.95, yb, zt], [X - 0.95, yb, zt]], g)
    const lu = 8.14, lb = 7.5; j.bidang([[X - 1.45, yc, lb], [X + 1.45, yc, lb], [X + 1.0, yb, lu], [X - 1.0, yb, lu]], g); j.bidang([[X - 1.45, yc, 7], [X + 1.45, yc, 7], [X + 1.45, yc, lb], [X - 1.45, yc, lb]], sisi)
    j.bidang([[X - 1.0, yb, 7], [X - 1.45, yc, 7], [X - 1.45, yc, lb], [X - 1.0, yb, lu]], sisi); j.bidang([[X + 1.45, yc, 7], [X + 1.0, yb, 7], [X + 1.0, yb, lu], [X + 1.45, yc, lb]], sisi)
    j.balok([X, ya - 0.5, zt + 0.012], [X, yb + 0.02, zt + 0.012], 0.12, 0.03, garis); j.balok([X, yb - 0.02, lu + 0.012], [X, yc + 0.02, lb + 0.012], 0.12, 0.03, garis)
  }
  // ------------------------------------------------ slab joints on the plaza floor, manhole covers in the lawns
  const g = (p: ReadonlyArray<Xy>) => l.garis(p, 0.022, sambung, null, { dz: 0.012 })
  for (const [x0, x1] of [[X - 7.4, X - 4.1], [X + 4.1, X + 7.4]] as const) { const xm = (x0 + x1) / 2; g([[xm, 97], [xm, 127]]); for (let y = 97.6, i = 0; y < 127; y += 0.72, i++) g(i % 2 ? [[x0, y], [xm, y]] : [[xm, y], [x1, y]]) }
  for (let x = -13.4; x < 7.4; x += 1.62) if (x < X - 7.5 || Math.abs(x - X) < 4 || x > X + 7.5) g([[x, 118.15], [x, 121.95]]); g([[-13.9, 120.05], [7.5, 120.05]])
  l.busur(X, Y, 11.3, 0.022, sambung, rad(228), rad(312), { dz: 0.012 }); for (let q = 228; q <= 312; q += 7) { const c = Math.cos(rad(q)), s = Math.sin(rad(q)); g([[X + c * R0, Y + s * R0], [X + c * 12.6, Y + s * 12.6]]) }
  for (const [x, y] of [[-6.5, 123], [-6.4, 115.2], [0.1, 124.6]] as const) { l.di(x, y, 0.06); j.kotak(-0.36, -0.27, -0.05, 0.36, 0.27, 0.03, { b: B.polos, w: 0x86a386, k: 0.3 }, "k"); j.kotak(-0.31, -0.22, 0.03, 0.31, 0.22, 0.1, { b: B.polos, w: 0xa9cba4, k: 0.25 }, "k") }
}

/** Penyeberangan berlantai pola lingkaran di Jalan IV dan undakan landai ke taman segi delapan. */
export function undakanTaman(l: Lahan) {
  const t = l.t, j = t.kulit, muda: Cat = { b: B.andesit, w: 0x8b867b, k: 0.35 }, tua: Cat = { b: B.andesit, w: 0x595651, k: 0.35 }, o = { lapis: "andesit", dz: 0.008 } as const
  for (const [r, w, c] of [[0.55, 1.1, tua], [1.55, 0.7, muda], [2.4, 0.5, tua]] as const) l.busur(X, 143.1, r, w, c, 0, Math.PI * 2, o)
  for (const s of [-1, 1]) l.busur(X + s * 4.6, 143.1, 3.02, 0.5, muda, s > 0 ? -Math.PI / 2 : Math.PI / 2, s > 0 ? Math.PI / 2 : Math.PI * 1.5, o)
  for (const y of [140.08, 146.12]) l.garis([[X - 4.6, y], [X + 4.6, y]], 0.5, muda, null, o)
  // two dark panels in the pavement either side of the fan's pale disc
  for (const s of [-1, 1]) l.hampar((s < 0 ? [[X - 5.6, 137.75], [X - 1.9, 137.75], [X - 2.9, 139.85], [X - 5.6, 139.85]] : [[X + 1.9, 137.75], [X + 5.6, 137.75], [X + 5.6, 139.85], [X + 2.9, 139.85]]) as Array<Xy>, tua, o)
  l.garis([[X - 0.8, 139.95], [X + 7.4, 139.95]], 0.12, hidung, null, { ...o, dz: 0.012 })
  t.di(0, 0, 0, 0)
  const batas = (r: number) => { let lo = 0, hi = Math.PI / 2; for (let i = 0; i < 26; i++) { const g = (lo + hi) / 2; if (r * Math.sin(g) < antara(LEBAR, YU + r * Math.cos(g))) lo = g; else hi = g } return lo }
  const baris = (r: number, z: number, m = 28) => { const b = batas(r); return Array.from({ length: m + 1 }, (_, i): V3 => { const g = -b + (2 * b * i) / m; return [X - r * Math.sin(g), YU + r * Math.cos(g), z] }) }
  // landing, then four shallow treads that narrow towards the garden
  const b7 = batas(7); j.poligon([[X - 8.2, 146.5], [X + 8.2, 146.5], ...Array.from({ length: 33 }, (_, i): Xy => { const g = b7 - (2 * b7 * i) / 32; return [X + 7 * Math.sin(g), YU + 7 * Math.cos(g)] })], DASAR_UTARA, batu)
  j.kotak(X - 8.35, 146.36, 8.3, X + 8.35, 146.52, DASAR_UTARA + 0.004, { b: B.beton, w: 0xa8a396, k: 0.5 }, "n")
  // the echo spot ("titik gema"): a small blue mark where the joints of the fan meet; its exact place is a guess from written accounts
  j.cakram(X, YU, DASAR_UTARA + 0.008, 0.16, 20, { b: B.polos, w: 0x2a5fb0, k: 0.25, r: 0.6 })
  let zu = DASAR_UTARA
  UTARA.forEach(([r, z], i) => {
    const luar = UTARA[i + 1]?.[0] ?? 16.9, m = 4
    j.kisi([baris(r, z), baris(r, zu - 0.02)], tegak); j.kisi([baris(r + 0.075, z + 0.003), baris(r - 0.004, z + 0.003), baris(r - 0.004, z - 0.035)], hidung)
    j.kisi(Array.from({ length: m + 1 }, (_, k) => baris(luar - ((luar - r) * k) / m, z)), batu); zu = z
  })
  for (let q = -80; q <= 80; q += 16) { const s = Math.sin(rad(q)), c = Math.cos(rad(q)); j.balok([X + s * 2.2, YU + c * 2.2, DASAR_UTARA + 0.002], [X + s * 6.85, YU + c * 6.85, DASAR_UTARA + 0.002], 0.022, 0.006, sambung, false) }
  for (const s of [-1, 1]) tembok(l, LEBAR.map(([y, b]) => [X + s * (b + 0.1), y, (lantaiWidya(X + s * (b - 0.15), y + 0.01) ?? 9.26) + 0.14] as const), 8.1, 0.22, betonAbu, false)
}
