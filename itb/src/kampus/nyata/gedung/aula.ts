/**
 * Aula Barat dan Aula Timur (1920, Maclaine Pont): ruang tengah yang tinggi diapit empat sayap, masing-masing beratap
 * tanduk dengan tepi bersusun dua, dilingkari emper sirap di atas deret tiang batu kali. Ukurannya dari ortofoto drone dan
 * dari foto-foto yang kameranya dipecahkan: bingkai (u timur, v utara) berpusat di ruang tengah, tinggi dari kaki bukitnya;
 * lantainya 0,65 m di atas titik nol itu.
 */
import { seeded } from "../../geo.ts"
import type { Building } from "../../campus.ts"
import type { Xy } from "../../types.ts"
import type { V3 } from "../jaring.ts"
import { lereng, sirap } from "./gunungan.ts"
import { naunganCincin, persegi, type TeritisCincin } from "./naungan-cincin.ts"
import { atapTanduk, emper, hadap, jurai } from "./tanduk.ts"
import { B, type Cat, type Tukang } from "./tukang.ts"

export const putihLama: Cat = { b: B.plester, w: 0xe9e4d6, k: 0.4 }

type Rentang = readonly [number, number]
/** u barat, u timur, v selatan, v utara. */
type Kotak = readonly [number, number, number, number]
interface Sayap {
  /** Garis bubungannya, dan kedua ujung tanduknya. */
  readonly v: number
  readonly tanduk: Rentang
  /** Tepi atap atas dan tepi atap bawahnya. */
  readonly atas: Kotak
  readonly bawah: Kotak
  /** Bagian yang terangkat: pusat, setengah panjang di bubungan dan di kakinya. */
  readonly tengah?: readonly [number, number, number]
  readonly tanpa?: string
}
interface Tingkap { readonly a: Xy; readonly b: Xy; readonly jenis: "putih" | "pola" | "kotak"; readonly petak: ReadonlyArray<Rentang>; readonly z?: readonly [number, number, number, number] }
type Petak = readonly [number, number, "putih" | "pintu" | "kaca"]
export interface DataAula {
  readonly pusat: Xy
  readonly atap: Cat
  readonly curam: Cat
  readonly merah: number
  readonly utama: Sayap
  readonly sayap: ReadonlyArray<Sayap>
  /** Dinding dalam serambi, berlawanan arah jarum jam, dan isi tiap sisinya. */
  readonly dinding: ReadonlyArray<Xy>
  readonly isi: Readonly<Record<number, ReadonlyArray<Petak>>>
  /** Rantai emper: garis dindingnya, garis tepinya. */
  readonly emper: ReadonlyArray<readonly [ReadonlyArray<Xy>, ReadonlyArray<Xy>]>
  readonly tepiEmper: ReadonlyArray<Xy>
  /** Atap sudut: puncak pinggulnya, ujung kedua lerengnya, tepi atas dan tepi bawahnya. */
  readonly pojok: ReadonlyArray<{ readonly u: number; readonly v: number; readonly v0: number; readonly u0: number; readonly atas: Xy; readonly bawah: Xy }>
  readonly tingkap: ReadonlyArray<Tingkap>
  readonly tiang: ReadonlyArray<ReadonlyArray<Xy>>
  /** Gumpalan rambat: u, v, tinggi, jari-jari, naik, turun, jenis (0 hijau, 1 kekuningan, 2 berbunga jingga, 3 mengering, 4 ungu muda). */
  readonly rambat: ReadonlyArray<readonly [number, number, number, number, number, number, number]>
  /** Rambatan menerus di sepanjang balok: titik-titiknya, tinggi baloknya. */
  readonly untai: ReadonlyArray<readonly [Xy, Xy, number]>
  /** Batang rambat berkayu di pangkal tiang. */
  readonly batang?: ReadonlyArray<Xy>
}

const F = 0.65
const UTAMA = { z: 18.28, naik: 0.95, kaki: [1.6, 16.3], ekor: [2.6, 15.95], patah: [2.95, 13.25], atas: 10.05, bawah: 9.03, tengah: [1.85, 0.62, 1.05] } as const
const SAMPING = { z: 11.25, naik: 0.5, kaki: [0.88, 9.93], ekor: [1.97, 9.5], patah: [1.93, 8.65], atas: 7.1, bawah: 6.4, tengah: [1.93, 0.15, 0.5] } as const
const lisGelap: Cat = { b: B.papan, w: 0x2a2320, k: 0.3, r: 1 }, langitPucat: Cat = { b: B.papan, w: 0xaaa498, k: 0.35 }, langitGelap: Cat = { b: B.papan, w: 0x3a302a, k: 0.3 }
const papanGelap: Cat = { b: B.papan, w: 0x2f2722, k: 0.3, r: 1.05 }, tiangHitam: Cat = { b: B.papan, w: 0x231d1a, k: 0.2, r: 1 }, putihPanel: Cat = { b: B.plester, w: 0xe8e5dc, k: 0.22 }
const senAbu: Cat = { b: B.polos, w: 0x8d979d, k: 0.35, r: 0.8, m: 0.25 }

function atapSayap(t: Tukang, s: Sayap, d: DataAula, q: typeof UTAMA | typeof SAMPING) {
  const [a0, a1, b0, b1] = s.atas, [c0, c1, e0, e1] = s.bawah, k = (b1 - b0) / 2 - q.patah[0], merah: Cat = { b: B.polos, w: d.merah, k: 0.28, r: 0.95 }
  t.dalam(0, s.v, 0, 0, () => atapTanduk(t, {
    tanduk: [s.tanduk[0], s.tanduk[1], q.z, q.naik], kaki: [s.tanduk[0] + q.kaki[0], s.tanduk[1] - q.kaki[0], q.kaki[1]], ekor: q.ekor, patah: [a0 + k, a1 - k, -q.patah[0], q.patah[0], q.patah[1]],
    tepi: [a0, a1, b0 - s.v, b1 - s.v, q.atas], susun: [c0, c1, e0 - s.v, e1 - s.v, q.bawah], ...(s.tengah ? { tengah: [...s.tengah, ...q.tengah] as const } : {}), ...(s.tanpa ? { tanpa: s.tanpa } : {}),
    atap: d.atap, curam: d.curam, jurai: merah, lebarJurai: q === UTAMA ? 0.62 : 0.55, bubung: { ...merah, w: 0x6f2a26 }, lis: lisGelap, langit: langitPucat, masuk: 1.36
  }))
}

/** Bagian segi banyak cembung di dalam petak kaca (x0…x1, z0…z1). */
function pangkas(p: ReadonlyArray<Xy>, x0: number, x1: number, z0: number, z1: number): Array<Xy> {
  let r = [...p]
  for (const [i, k, s] of [[0, x0, 1], [0, x1, -1], [1, z0, 1], [1, z1, -1]] as const) {
    const o: Array<Xy> = []
    for (let n = 0; n < r.length; n++) {
      const a = r[n]!, b = r[(n + 1) % r.length]!, da = (a[i] - k) * s, db = (b[i] - k) * s
      if (da >= 0) o.push(a)
      if (da * db < 0) { const f = da / (da - db); o.push([a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f]) }
    }
    r = o
  }
  return r
}

/** Dinding kayu di atas emper dengan deretan panel putih, kaca berpola jajaran genjang, atau kaca berkotak-kotak. */
function tingkap(t: Tukang, q: Tingkap, a: () => number) {
  const [z0, zb, za, z1] = q.z ?? [5.0, 5.3, 6.2, 6.9], L = Math.hypot(q.b[0] - q.a[0], q.b[1] - q.a[1]), j = t.kulit
  t.dalam(q.a[0], q.a[1], Math.atan2(q.b[1] - q.a[1], q.b[0] - q.a[0]), 0, () => {
    const papan = (x0: number, x1: number, c: number, d: number) => { if (x1 - x0 > 0.01) j.bidang([[x0, 0, c], [x1, 0, c], [x1, 0, d], [x0, 0, d]], papanGelap) }
    papan(0, L, z0, zb); papan(0, L, za, z1)
    let x = 0
    for (const [c, d] of [...q.petak, [L, L] as const]) { papan(x, c, zb, za); x = d }
    for (const z of [zb - 0.07, za + 0.07]) j.kotak(0, -0.07, z - 0.06, L, 0, z + 0.06, tiangHitam, "nbt")
    for (const x0 of new Set([0.1, ...q.petak.flatMap(([c, d]) => [c - 0.07, d + 0.07]), L - 0.1])) j.kotak(x0 - 0.07, -0.1, z0, x0 + 0.07, 0, z1, tiangHitam, "nka")
    for (const [c, d] of q.petak) {
      if (q.jenis === "putih") {
        j.bidang([[c, 0.02, zb], [d, 0.02, zb], [d, 0.02, za], [c, 0.02, za]], putihPanel)
        const n = Math.max(1, Math.round((d - c) / 0.9)); for (let i = 1; i < n; i++) t.rinci.kotak(c + ((d - c) * i) / n - 0.008, 0.005, zb, c + ((d - c) * i) / n + 0.008, 0.02, za, { b: B.polos, w: 0x8f8b80 }, "nka")
        // thin laths bent like an S, side by side above the panels
        for (let u = c + 0.05; u < d - 0.1; u += 0.13) { const h = z1 - 0.12 - za - 0.14, P = (f: number): V3 => [u + 0.05 * Math.sin(f * Math.PI * 2) + 0.05 * f, -0.03, za + 0.14 + h * f]; for (let k = 0; k < 4; k++) t.rinci.balok(P(k / 4), P((k + 1) / 4), 0.028, 0.02, { b: B.polos, w: 0x8b8274, k: 0.3 }, false) }
      } else {
        t.lembarKaca(c, d, zb, za, { w: 0x8f9b9c, tirai: 0.06, nyala: 0.3, lantai: 4.5 }, 0.05, zb - 4)
        if (q.jenis === "kotak") { t.kusen(c, d, zb, za, { cat: tiangHitam, l: 0.07, b: 0.035, kolom: Math.max(2, Math.round((d - c) / 0.52)), baris: [0.25, 0.5, 0.75] }, 0.05); continue }
        // slanting tiles of stained glass, eight rows to a pane: by day they only stand out dimly, at night they glow
        const w = 0.42, h = 0.112, m = (c + d) / 2, WARNA = [0x9ba3a5, 0x8d979b, 0x7c8a92, 0x6f7f89, 0x5c6a73, 0x4e5a62, 0x7a6236]
        for (let r = -5; r < 13; r++) for (let k = -5; k < 6; k++) {
          const e = a(); if (e < 0.46) continue
          const g = (u: number, v: number): Xy => { const s = (k + 0.5 * (r % 2) + u) * w, y = (r + v) * h; return [m + s + y * 0.55, zb + 0.1 + y - s * 0.32] }
          const p = pangkas([g(0.04, 0.05), g(0.96, 0.05), g(0.96, 0.95), g(0.04, 0.95)], c + 0.05, d - 0.05, zb + 0.05, za - 0.05)
          if (p.length > 2) hadap(t.rinci, p.map(([u, v]): V3 => [u, 0.042, v]), { b: B.polos, w: WARNA[Math.floor(a() * WARNA.length)]!, k: 0.2, r: 0.55, e: 0.22 }, 0, -1, 0)
        }
      }
    }
  })
}

/** Dinding dalam serambi: bilah gelap bergerigi di bawah, panel putih, pintu atau deretan kaca buram di atasnya. */
function dindingSerambi(t: Tukang, L: number, isi: ReadonlyArray<Petak>, a: () => number) {
  const j = t.kulit, P = 1.62, A = 2.75, kaca = isi.some((p) => p[2] === "kaca")
  for (const [c, d] of [[F - 0.05, P], [P, A], [A, 3.5], [3.5, 5.1]] as const) j.bidang([[0, 0, c], [L, 0, c], [L, 0, d], [0, 0, d]], papanGelap)
  if (!kaca) j.kotak(0, -0.06, F, L, 0, P, papanGelap, "nk")
  j.kotak(0, -0.08, A, L, 0, A + 0.24, tiangHitam, "n")
  for (const [c, d, k] of isi) {
    if (k === "pintu") {
      j.kotak(c, -0.075, F, d, 0, A, { b: B.papan, w: 0x54372c, k: 0.3 }, "nk"); t.rinci.kotak((c + d) / 2 - 0.012, -0.085, F + 0.05, (c + d) / 2 + 0.012, -0.07, A - 0.05, tiangHitam, "nk")
      for (const x of [c - 0.06, d + 0.06]) j.kotak(x - 0.07, -0.1, F, x + 0.07, 0, A, tiangHitam, "nk")
      continue
    }
    for (const x of [c - 0.07, d + 0.07]) j.kotak(x - 0.07, -0.1, F, x + 0.07, 0, A, tiangHitam, "nk")
    if (k === "putih") {
      j.bidang([[c, -0.03, P], [d, -0.03, P], [d, -0.03, A], [c, -0.03, A]], putihPanel)
      // the boards end in merlons, in groups of four
      for (let x = c + 0.16, i = 0; x < d - 0.2; x += 0.5, i++) if (i % 5 !== 4) t.rinci.kotak(x, -0.06, P, x + 0.22, -0.03, P + 0.13, papanGelap, "nk")
    } else {
      const n = Math.max(1, Math.round((d - c) / 0.55))
      t.lembarKaca(c, d, 1.22, 1.93, { w: 0xc9cbc4, buram: true, tirai: 0.8, nyala: 0.4 }, -0.03, F)
      t.kusen(c, d, 1.2, 1.95, { cat: tiangHitam, l: 0.06, b: 0.05, kolom: n }, -0.03)
      t.lembarKaca(c, d, 1.97, A, { w: 0x9aa3a0, tirai: a() < 0.35 ? 0.9 : 0.1, nyala: 0.3, lantai: 4.4 }, -0.03, F)
      t.kusen(c, d, 1.97, A, { cat: tiangHitam, l: 0.05, b: 0.03, kolom: n }, -0.03)
    }
  }
}

/** Atap seperempat di sudut dalam dua sayap: turun ke dua arah dari talang kotak bercat merah, tepinya bersusun dua. */
function atapPojok(t: Tukang, p: DataAula["pojok"][number], d: DataAula) {
  const j = t.kulit, s = Math.sign(p.u), zp = 6.76, z1 = 5.0, z2 = 4.3, [U1, V1] = p.atas, [U2, V2] = p.bawah, merah: Cat = { b: B.polos, w: d.merah, k: 0.28, r: 0.95 }, u = (x: number, k: number) => x - s * k
  const Q = (a: number, b: number, z: number): V3 => [a, b, z], zi = z2 + (Math.abs(U2 - U1) + 0.32) * 0.5, X = u(U1, 0.32), Y = V1 - 0.32
  lereng(t, [Q(U1, p.v0, z1), Q(U1, V1, z1), Q(p.u, p.v, zp), Q(p.u, p.v0, zp)], d.atap)
  lereng(t, [Q(p.u0, V1, z1), Q(U1, V1, z1), Q(p.u, p.v, zp), Q(p.u0, p.v, zp)], d.atap)
  lereng(t, [Q(U2, p.v0, z2), Q(U2, V2, z2), Q(X, Y, zi), Q(X, p.v0, zi)], d.atap)
  lereng(t, [Q(p.u0, V2, z2), Q(U2, V2, z2), Q(X, Y, zi), Q(p.u0, Y, zi)], d.atap)
  for (const [a, b, z, h] of [[U1, V1, z1, 0.16], [U2, V2, z2, 0.14]] as const) {
    hadap(j, [Q(a, p.v0, z + 0.02), Q(a, b, z + 0.02), Q(a, b, z - h), Q(a, p.v0, z - h)], lisGelap, s, 0, 0); hadap(j, [Q(p.u0, b, z + 0.02), Q(a, b, z + 0.02), Q(a, b, z - h), Q(p.u0, b, z - h)], lisGelap, 0, 1, 0)
  }
  hadap(j, [Q(X, p.v0, zi - 0.1), Q(X, Y, zi - 0.1), Q(X, Y, z1), Q(X, p.v0, z1)], tiangHitam, s, 0, 0); hadap(j, [Q(p.u0, Y, zi - 0.1), Q(X, Y, zi - 0.1), Q(X, Y, z1), Q(p.u0, Y, z1)], tiangHitam, 0, 1, 0)
  lereng(t, [Q(U2, p.v0, z2 - 0.12), Q(U2, V2, z2 - 0.12), Q(p.u, p.v, zp - 0.4), Q(p.u, p.v0, zp - 0.4)], langitGelap, true); lereng(t, [Q(p.u0, V2, z2 - 0.12), Q(U2, V2, z2 - 0.12), Q(p.u, p.v, zp - 0.4), Q(p.u0, p.v, zp - 0.4)], langitGelap, true)
  // zinc flashing where the two slopes run against the wings
  const e = 0.03, lebar = 0.85
  lereng(t, [Q(U1, p.v0, z1 + e), Q(U1, p.v0 + lebar * 0.4, z1 + e), Q(p.u, p.v0 + lebar, zp + e), Q(p.u, p.v0, zp + e)], senAbu)
  lereng(t, [Q(p.u0, V1, z1 + e), Q(p.u0 + s * lebar * 0.4, V1, z1 + e), Q(p.u0 + s * lebar, p.v, zp + e), Q(p.u0, p.v, zp + e)], senAbu)
  jurai(t, [Q(p.u, p.v, zp), Q(U1, V1, z1)], [[Q(U1, p.v0, z1), Q(p.u0, V1, z1)]], 0.6, merah, lisGelap); jurai(t, [Q(X, Y, zi), Q(U2, V2, z2)], [[Q(U2, p.v0, z2), Q(p.u0, V2, z2)]], 0.6, merah, lisGelap)
  // the box gutter: red towards the side wing, pale along the wall of the great hall
  const v0 = p.v0 - 1.5, dalam = u(p.u, 1.8)
  j.poligon(s > 0 ? [[dalam, v0], [p.u, v0], [p.u, p.v], [dalam, p.v]] : [[p.u, v0], [dalam, v0], [dalam, p.v], [p.u, p.v]], zp + 0.12, senAbu)
  j.balok([p.u, v0, zp + 0.21], [p.u, p.v + 0.05, zp + 0.21], 0.07, 0.42, merah, true, false); j.balok([dalam, p.v + 0.02, zp + 0.2], [p.u, p.v + 0.02, zp + 0.2], 0.07, 0.4, { b: B.polos, w: 0xc8c6bf, k: 0.35 }, true, false)
  // louvres between the posts under these eaves
  const lu = u(U2, 0.7), lv = V2 - 0.8
  for (let i = 0; i < 6; i++) { const z = 3.52 + i * 0.13; t.rinci.balok([lu, p.v0 + 1.6, z], [lu, lv, z], 0.02, 0.1, lisGelap, false); t.rinci.balok([p.u0 + s * 3.4, lv, z], [lu, lv, z], 0.02, 0.1, lisGelap, false) }
}

/** Sirap kaca berselang-seling di kaki lereng yang menghadap ruang tengah (ortofoto: 45 lembar berjarak 0,52 m). */
function gentengKaca(t: Tukang, d: DataAula) {
  const kaca: Cat = { b: B.polos, w: 0xb9c1c2, k: 0.25, r: 0.45 }, gelap: Cat = { b: B.polos, w: 0x3d4143, k: 0.2 }
  for (const [s, v0, v1] of [[d.sayap[0]!, d.utama.bawah[2] - 1.15, d.utama.bawah[2] - 0.1], [d.sayap[1]!, d.utama.bawah[3] + 1.0, d.utama.bawah[3] + 0.05]] as const) {
    const m = (SAMPING.patah[1] - SAMPING.atas) / (Math.abs((s.v < 0 ? s.atas[3] : s.atas[2]) - s.v) - SAMPING.patah[0]), tepi = s.v < 0 ? s.atas[3] : s.atas[2], z = (v: number) => SAMPING.atas + Math.abs(tepi - v) * m + 0.02
    for (let i = 0; i < 46; i++) { const u = -11.8 + i * 0.52; lereng(t, [[u, v0, z(v0)], [u + 0.26, v0, z(v0)], [u + 0.26, v1, z(v1)], [u, v1, z(v1)]], i % 9 === 4 ? gelap : kaca, false, true) }
  }
}

/**
 * Sayap timur Aula Timur (foto drone resmi dan ortofoto): atapnya lebih dalam dan lebih tinggi daripada sayap lain. Lereng
 * ujungnya turun rata sampai ke emper dengan dua celah angin melintang, diapit dua gerbel kecil yang bubungannya mendatar.
 */
function sayapPanggung(t: Tukang, d: DataAula) {
  const j = t.kulit, merah: Cat = { b: B.polos, w: d.merah, k: 0.32, r: 0.95 }, V = -0.1, G = 4.55, ug = 35.75, up = 31.65, zp = 8.2, zt = 6.05, Q = (u: number, v: number, z: number): V3 => [u, v, z]
  t.dalam(0, V, 0, 0, () => {
    atapTanduk(t, {
      tanduk: [19.6, 29.25, 12.3, 0.5], kaki: [20.6, 28.65, 10.95], ekor: [1.97, 10.4], patah: [17.5, up, -G, G, zp], tepi: [15.8, up, -7.9, 7.9, zt], tanpa: "b", lepas: "t",
      atap: d.atap, curam: d.curam, jurai: merah, lebarJurai: 0.55, bubung: { ...merah, w: 0x6f2a26 }, lis: lisGelap, langit: langitPucat, masuk: 0.5
    })
    // the plane of the end slope, and where it runs out on the lower roof
    const z = (u: number) => zp - (u - up) * 0.98, ua = 34.55, za = z(ua), m = (zp - zt) / (7.9 - G)
    for (const s of [-1, 1]) {
      const vd = s * (G - (ug - up) * (0.98 / 0.82)), zd = zp - (G - Math.abs(vd)) * 0.82
      // outer slope of the small gable runs on from the main slope, the inner one falls into the end slope
      lereng(t, [Q(up, s * G, zp), Q(ug, s * G, zp), Q(ug, s * 7.9, zt), Q(up, s * 7.9, zt)], d.atap)
      lereng(t, [Q(up, s * G, zp), Q(ug, s * G, zp), Q(ug, vd, zd)], d.atap)
      jurai(t, [Q(up - 0.1, s * G, zp + 0.01), Q(ug, s * G, zp + 0.05)], [[Q(33, s * 7.9, zt), Q(ug, vd, zd)]], 0.5, merah, lisGelap)
      // the dark gable under it, set back behind its barge boards
      hadap(j, [Q(ug - 0.45, s * 7.75, zt - 0.05), Q(ug - 0.45, s * 7.75, 4.9), Q(ug - 0.45, vd, 4.9), Q(ug - 0.45, vd, zd), Q(ug - 0.45, s * G, zp - 0.06)], papanGelap, 1, 0, 0)
      for (const [a, b] of [[Q(ug, s * G, zp), Q(ug, s * 7.9, zt)], [Q(ug, s * G, zp), Q(ug, vd, zd)]] as const) j.balok([a[0], a[1], a[2] - 0.06], [b[0], b[1], b[2] - 0.06], 0.07, 0.22, lisGelap, true)
      for (let k = 1; k < 6; k++) { const v = s * (G - 1.9 + k * 0.62), h = zp - 0.12 - Math.abs(Math.abs(v) - G) * 0.75; t.rinci.kotak(ug - 0.47, v - 0.05, 5.1, ug - 0.4, v + 0.05, h, tiangHitam, "nk") }
      // eaves along the side
      hadap(j, [Q(up, s * 7.9, zt + 0.02), Q(ug, s * 7.9, zt + 0.02), Q(ug, s * 7.9, zt - 0.15), Q(up, s * 7.9, zt - 0.15)], lisGelap, 0, s, 0)
      lereng(t, [Q(15.8, s * 7.9, zt - 0.13), Q(ug, s * 7.9, zt - 0.13), Q(ug, s * 7.4, zt + 0.12), Q(15.8, s * 7.4, zt + 0.12)], langitGelap, true)
      hadap(j, [Q(17.6, s * 7.42, 5.0), Q(34.9, s * 7.42, 5.0), Q(34.9, s * 7.42, zt + 0.25), Q(17.6, s * 7.42, zt + 0.25)], tiangHitam, 0, s, 0)
      for (let u = 19; u < 34; u += 2.4) for (const h of [5.35, 5.55, 5.75]) t.rinci.kotak(u, s * 7.42 - 0.03, h - 0.04, u + 1.9, s * 7.42 + 0.03, h + 0.04, papanGelap, "")
    }
    // the end slope itself, in three lengths with a dark vent under each step
    const lebar = (u: number) => G - (u - up) * (0.98 / 0.82), L1 = 31.75, L2 = 33.05
    const bilah = (u0: number, u1: number, dz: number) => lereng(t, [Q(u1, -lebar(u1), z(u1) + dz), Q(u1, lebar(u1), z(u1) + dz), Q(u0, lebar(u0), z(u0) + dz), Q(u0, -lebar(u0), z(u0) + dz)], d.atap)
    bilah(up, ua, 0)
    for (const [u0, u1, v0, v1] of [[L1, L2 + 0.1, -2.2, 2.5], [L2, 34.2, -2.5, 2.9]] as const) {
      const h = 0.52, a = Math.max(v0, -lebar(u1) + 0.15), b = Math.min(v1, lebar(u1) - 0.15)
      lereng(t, [Q(u1, a, z(u1) + h), Q(u1, b, z(u1) + h), Q(u0 - 0.35, b, z(u0 - 0.35) + 0.02), Q(u0 - 0.35, a, z(u0 - 0.35) + 0.02)], d.atap)
      hadap(j, [Q(u1 - 0.04, a, z(u1)), Q(u1 - 0.04, b, z(u1)), Q(u1 - 0.04, b, z(u1) + h), Q(u1 - 0.04, a, z(u1) + h)], { b: B.polos, w: 0x15110f, r: 1.4 }, 1, 0, 0)
      for (const v of [a, b]) hadap(j, [Q(u0 - 0.35, v, z(u0 - 0.35)), Q(u1, v, z(u1)), Q(u1, v, z(u1) + h)], lisGelap, 0, v > 0 ? 1 : -1, 0)
      j.balok(Q(u1, a - 0.04, z(u1) + h - 0.03), Q(u1, b + 0.04, z(u1) + h - 0.03), 0.06, 0.1, lisGelap, true)
    }
    j.balok(Q(ua, -lebar(ua), za), Q(ua, lebar(ua), za), 0.1, 0.06, lisGelap, true)
    // paler shingles where the slopes were mended
    const baru: Cat = { ...d.atap, w: 0x9c9a93, k: 0.3 }, zu = (v: number) => (Math.abs(v) < G ? zp + (G - Math.abs(v)) * 0.901 : zp - (Math.abs(v) - G) * m) + 0.025
    for (const [u0, u1, w0, w1, v0, v1] of [[20.4, 28.8, 21.4, 28.2, 7.7, 5.3], [22.2, 27.8, 22.6, 27.4, 5.3, 4.56], [22.6, 27.4, 22.8, 27.2, 4.54, 2.6], [22.5, 27.2, 22.8, 27, -4.56, -5.4], [22.8, 27, 22.9, 26.9, -2.7, -4.54]] as const) lereng(t, [Q(u0, v0, zu(v0)), Q(u1, v0, zu(v0)), Q(w1, v1, zu(v1)), Q(w0, v1, zu(v1))], baru)
    // three skylights on the slope towards the great hall
    for (const v of [1.7, 0.1, -1.4]) { const h = (u: number) => zp + (u - 17.5) * (2.75 / 3.1) + 0.04; lereng(t, [Q(17.85, v - 0.62, h(17.85)), Q(17.85, v + 0.62, h(17.85)), Q(18.65, v + 0.62, h(18.65)), Q(18.65, v - 0.62, h(18.65))], { b: B.polos, w: 0xb4bcc0, k: 0.3, r: 0.4 }) }
  })
  // box gutters in the corners towards the southern wing
  const kuning: Cat = { b: B.polos, w: 0xb39a54, k: 0.4 }, jambon: Cat = { b: B.polos, w: 0x9a7480, k: 0.45, r: 0.9 }
  j.kotak(-20.9, -6.75, 6.9, -17.3, -4.6, 7.22, jambon, "k"); for (const v of [-6.75, -4.6]) j.balok([-20.95, v, 7.28], [-17.3, v, 7.28], 0.16, 0.14, kuning, true, false)
  j.kotak(17.2, -6.55, 6.9, 21.7, -5.95, 7.2, kuning, "k"); j.kotak(21.75, -9.1, 5.6, 23.2, -6.3, 5.95, merah, "k")
}

const DAUN = [
  { daun: [0x4f6b2a, 0x5c7a30, 0x46602a], pucuk: [0x86a13c, 0x74923a] },
  { daun: [0x75803a, 0x86903f, 0x66722f], pucuk: [0xa9b04a, 0x98a044] },
  { daun: [0x4c7a26, 0x5b8a2c, 0x436c22], pucuk: [0x86b03a, 0x76a236], bunga: { lapis: "bugenvil" as const, w: [0xe5662a, 0xd9541f, 0xee7d3a], kadar: 0.13, s: 0.55 } },
  { daun: [0x5c6a2e, 0x6d7a35, 0x7c8040], pucuk: [0x8b9a42], kering: [0x8a7650, 0x9c875e, 0x75623f] },
  { daun: [0x54663a, 0x627242, 0x4a5b34], pucuk: [0x8c8f62, 0x9a8f8c], bunga: { lapis: "kongea" as const, w: [0xb8a0ae, 0xa892a6], kadar: 0.12, s: 0.5 } }
] as const

export function aula(t: Tukang, b: Building, barat: boolean) {
  const d = barat ? BARAT : TIMUR, a = seeded(b.id), j = t.kulit, [cx, cy] = d.pusat
  t.di(cx, cy, 0.028, -F)
  const eaves: Array<TeritisCincin> = [{ ring: d.tepiEmper, z: 3.5, naik: 0.41, sisa: 0.8 }, { ring: persegi(d.utama.bawah[0], d.utama.bawah[1], d.utama.bawah[2], d.utama.bawah[3]), z: 8.9, naik: 0.45 }]
  // against the great hall the eaves have no edge, so their rings run on under it
  for (const s of d.sayap) { const [u0, u1, v0, v1] = s.bawah, m = s.tanpa ?? ""; eaves.push({ ring: persegi(u0 - (m === "b" ? 4 : 0), u1 + (m === "t" ? 4 : 0), v0 - (m === "s" ? 4 : 0), v1 + (m === "n" ? 4 : 0)), z: 6.26, naik: 0.42 }) }
  if (!barat) eaves.push({ ring: persegi(14, 35.75, -8, 7.8), z: 5.9, naik: 0.4 })
  t.naungi(naunganCincin(cx, cy, 0.028, t.alas - F, eaves))
  atapSayap(t, d.utama, d, UTAMA)
  for (const s of d.sayap) atapSayap(t, s, d, SAMPING)
  for (const p of d.pojok) atapPojok(t, p, d)
  if (!barat) sayapPanggung(t, d)
  gentengKaca(t, d)
  for (const q of d.tingkap) tingkap(t, q, a)
  const merah: Cat = { b: B.polos, w: d.merah, k: 0.28, r: 0.95 }
  for (const [dalam, luar] of d.emper) emper(t, dalam, luar, 5.17, 3.64, { atap: d.atap, jurai: merah, lis: lisGelap, langit: langitGelap })
  t.tiapSisi(d.dinding, (L, i) => dindingSerambi(t, L, d.isi[i] ?? bagi(L), a))
  // floor of dark tiles on a plinth of rubble
  const lantai = susut(d.tepiEmper, 0.35)
  j.poligon(lantai, F, { b: B.keramik, w: 0x7a7168, k: 0.5 }, false, d.dinding)
  for (let i = 0; i < lantai.length; i++) { const p = lantai[i]!, q = lantai[(i + 1) % lantai.length]!; hadap(j, [[p[0], p[1], -1.3], [q[0], q[1], -1.3], [q[0], q[1], F], [p[0], p[1], F]], { b: B.batubelah, w: 0x8b8375, k: 0.45 }, q[1] - p[1], p[0] - q[0], 0); j.balok([p[0], p[1], F - 0.05], [q[0], q[1], F - 0.05], 0.16, 0.13, { b: B.andesit, w: 0x6f6a62, k: 0.45 }, true, false) }
  // river-stone pillars with the beams that rest on them
  for (const baris of d.tiang) baris.forEach((p, i) => {
    t.kolomBatu(p[0], p[1], 0.35, 3.32, 0.27 + 0.02 * a(), 0.25, [0x8a7c69, 0x82745f, 0x8f826f][Math.floor(a() * 3)]!)
    const q = baris[i + 1]
    if (q) { j.balok([p[0], p[1], 3.42], [q[0], q[1], 3.42], 0.15, 0.22, tiangHitam, true); if (Math.hypot(q[0] - p[0], q[1] - p[1]) > 1.6) t.rinci.balok([p[0], p[1], 3.16], [q[0], q[1], 3.16], 0.07, 0.07, langitGelap, false) }
  })
  t.naungi(null)
  // lightning rods on the ridge of the great hall
  for (const [u, z] of [[-9.2, 19.9], [0.1, 21.5], [8.9, 20]] as const) j.silinder(u, 0, 18.2, z, 0.022, 0.012, 5, { b: B.polos, w: 0x8e8c88, m: 0.5 }, false)
  // climbers: clipped umbrellas on single pillars, and curtains that run along the beams
  for (const [u, v, z, r, naik, turun, k] of d.rambat) { const c = DAUN[k]!; t.rimbun(a, u, v, z, { r, naik, turun, jenis: "untai", campur: "majemuk", kadarCampur: 0.7, leher: 0.74, s: 0.82, rapat: 1.15, liar: 0.7, ...c }) }
  for (const [p, q, z] of d.untai) {
    const L = Math.hypot(q[0] - p[0], q[1] - p[1]), arah = Math.atan2(q[1] - p[1], q[0] - p[0])
    for (let s = 0.4; s < L; s += 0.85 + 0.3 * a()) { if (a() < 0.1) continue; const f = s / L; t.rimbun(a, p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f, z + 0.12 * (a() - 0.5), { r: 0.78 + 0.25 * a(), naik: 0.22 + 0.14 * a(), turun: 0.4 + 0.5 * a() * a() + 0.15 * a(), pipih: [arah, 0.5], jenis: "untai", campur: "majemuk", kadarCampur: 0.7, leher: 0.6, s: 0.85, liar: 0.9, ...DAUN[a() < 0.75 ? 0 : 3]! }) }
  }
  for (const [u, v] of d.batang ?? []) for (let i = 0; i < 2; i++) t.lilitan(a, u, v, 0.3, 3.2, 0.28, 0.065 + 0.02 * a(), { b: B.kulitkasar, w: 0x6d5f4c, k: 0.4 })
  if (barat) tanggaSelatan(t)
}

/** Panel putih selebar jarak dua tiang di sepanjang sisi, bila tak ada catatan dari foto. */
function bagi(L: number): Array<Petak> {
  const n = Math.max(1, Math.round((L - 0.6) / 2.3)), s = (L - 0.6) / n
  return Array.from({ length: n }, (_, i): Petak => [0.3 + i * s + 0.14, 0.3 + (i + 1) * s - 0.14, "putih"])
}
/** Cincin yang diciutkan ke dalam sejauh k (sudutnya siku semua). */
function susut(r: ReadonlyArray<Xy>, k: number): Array<Xy> {
  const n = r.length
  return r.map((p, i): Xy => {
    const a = r[(i + n - 1) % n]!, c = r[(i + 1) % n]!, l0 = Math.hypot(p[0] - a[0], p[1] - a[1]), l1 = Math.hypot(c[0] - p[0], c[1] - p[1]), nx0 = -(p[1] - a[1]) / l0, ny0 = (p[0] - a[0]) / l0, nx1 = -(c[1] - p[1]) / l1, ny1 = (c[0] - p[0]) / l1, q = 1 + nx0 * nx1 + ny0 * ny1
    return [p[0] + ((nx0 + nx1) * k) / q, p[1] + ((ny0 + ny1) * k) / q]
  })
}
function tanggaSelatan(t: Tukang) {
  const batu: Cat = { b: B.andesit, w: 0x77726a, k: 0.5 }
  t.tangga(0.45, 2.4, -20.8, -0.06, F, batu, 0.32, batu)
  for (const u of [0.3, 2.55]) t.kulit.balok([u, -20.9, 0.02], [u, -19.0, 0.72], 0.2, 0.18, { b: B.beton, w: 0xb5b0a4, k: 0.5 }, true, false)
}

// -------------------------------------------------------------- the western hall
const deret = (dari: number, ke: number, n: number, v: number): Array<Xy> => Array.from({ length: n + 1 }, (_, i): Xy => [dari + ((ke - dari) * i) / n, v])
const BARAT: DataAula = {
  pusat: [-65.85, -136.35], atap: sirap(0x7b6d61, 0.44), curam: sirap(0x907f71, 0.5), merah: 0x95332d,
  utama: { v: 0, tanduk: [-11.9, 11.9], atas: [-16.2, 16.2, -7.2, 7.2], bawah: [-17.1, 17.1, -8.05, 8.2], tengah: [0, 4.2, 2.3] },
  sayap: [
    { v: -11.5, tanduk: [-16.6, 16.4], atas: [-19.3, 19.3, -16.3, -6.7], bawah: [-20.15, 20.15, -17.2, -6.7], tengah: [0.2, 5.2, 3.86], tanpa: "n" },
    { v: 11.6, tanduk: [-12.15, 12.15], atas: [-14.9, 14.9, 7, 16.2], bawah: [-15.7, 15.7, 7, 17.1], tengah: [0, 5, 3.6], tanpa: "s" },
    { v: -0.2, tanduk: [18.7, 26.65], atas: [15.8, 29.3, -4.9, 4.5], bawah: [15.8, 30.2, -5.75, 5.4], tanpa: "b" },
    { v: 0.1, tanduk: [-26.65, -18.75], atas: [-29.1, -15.8, -4.75, 4.85], bawah: [-30, -15.8, -5.6, 5.8], tanpa: "t" }
  ],
  dinding: [[18.8, -4.53], [28.8, -4.53], [28.8, 4.13], [17.5, 4.13], [17.5, 8.2], [14.4, 8.2], [14.4, 15.7], [-14.4, 15.7], [-14.4, 8.2], [-17.5, 8.2], [-17.5, 4.6], [-28.6, 4.6], [-28.6, -4.35], [-18.8, -4.35], [-18.8, -15.8], [18.8, -15.8]],
  isi: {
    1: [[0.5, 1.95, "putih"], [2.32, 3.84, "putih"], [4.77, 6.39, "putih"], [6.7, 7.33, "pintu"], [7.51, 7.95, "putih"]],
    2: [[1.7, 3.5, "putih"], [5.86, 7.6, "putih"], [8.1, 9.9, "putih"]],
    14: [[0.35, 2.05, "putih"], [2.3, 3.45, "pintu"], [3.75, 6.6, "kaca"], [6.85, 9.7, "kaca"], [9.95, 12.75, "kaca"], [13.0, 15.8, "kaca"], [16.05, 18.65, "kaca"], [19.2, 21.25, "pintu"], [21.8, 24.7, "kaca"], [24.95, 27.8, "kaca"], [28.05, 30.85, "kaca"], [31.1, 33.9, "kaca"], [34.2, 35.3, "pintu"], [35.55, 37.25, "putih"]]
  },
  emper: [
    [[[-17.5, 4.6], [-28.6, 4.6], [-28.6, -4.35], [-18.8, -4.35], [-18.8, -15.8], [18.8, -15.8], [18.8, -4.53], [28.8, -4.53], [28.8, 4.13], [17.5, 4.13]], [[-17.5, 8], [-32.4, 8], [-32.4, -8], [-22.45, -8], [-22.45, -19.35], [22.45, -19.35], [22.45, -7.9], [32.5, -7.9], [32.5, 7.85], [17.5, 7.85]]],
    [[[14.4, 10.5], [14.4, 15.7], [-14.4, 15.7], [-14.4, 10.5]], [[18, 10.5], [18, 19.4], [-18, 19.4], [-18, 10.5]]]
  ],
  tepiEmper: [[-22.45, -19.35], [22.45, -19.35], [22.45, -7.9], [32.5, -7.9], [32.5, 7.85], [21.7, 7.85], [21.7, 12.6], [18, 12.6], [18, 19.4], [-18, 19.4], [-18, 12.7], [-21.5, 12.7], [-21.5, 8], [-32.4, 8], [-32.4, -8], [-22.45, -8]],
  pojok: [{ u: 17.5, v: 8.2, v0: 5.7, u0: 14.6, atas: [20.8, 11.7], bawah: [21.7, 12.6] }, { u: -17.5, v: 8.3, v0: 5.9, u0: -14.6, atas: [-20.6, 11.8], bawah: [-21.5, 12.7] }],
  tingkap: [
    { a: [28.8, -4.53], b: [28.8, 4.13], jenis: "putih", petak: [[0.42, 2.14], [2.43, 6.27], [6.53, 8.25]] },
    { a: [18.8, -4.53], b: [28.8, -4.53], jenis: "pola", petak: [[1.9, 3.85], [4.05, 6.05], [6.25, 8.1], [8.34, 9.8]] },
    { a: [28.8, 4.13], b: [16.5, 4.13], jenis: "pola", petak: [[0.2, 1.7], [1.9, 3.75], [3.95, 5.95], [6.15, 8.1]] },
    { a: [18.8, -15.8], b: [18.8, -4.53], jenis: "pola", petak: [[0.22, 2.03], [2.17, 4.07], [4.24, 6.26], [6.44, 8.3]] },
    { a: [-18.8, -4.35], b: [-18.8, -15.8], jenis: "pola", petak: [[3.15, 5.0], [5.2, 7.2], [7.4, 9.3], [9.45, 11.23]] },
    { a: [-18.8, -15.8], b: [18.8, -15.8], jenis: "pola", petak: [[0.22, 2.0], [2.25, 6.45], [6.75, 9.5], [9.75, 12.55], [12.85, 15.6], [15.85, 18.65], [18.95, 21.75], [22, 24.75], [25.05, 27.85], [28.1, 30.85], [31.15, 35.35], [35.6, 37.38]], z: [4.9, 5.25, 6.2, 6.9] },
    { a: [-28.6, 4.6], b: [-28.6, -4.35], jenis: "putih", petak: [[0.42, 2.2], [2.5, 6.45], [6.75, 8.53]] },
    { a: [-28.6, -4.35], b: [-18.8, -4.35], jenis: "pola", petak: [[0.2, 1.7], [2, 3.8], [4, 5.65], [5.95, 7.8]] },
    { a: [-16.5, 4.6], b: [-28.6, 4.6], jenis: "pola", petak: [[4.2, 6.1], [6.3, 8.2], [8.4, 10.2], [10.4, 11.9]] },
    { a: [14.4, 7], b: [14.4, 15.7], jenis: "pola", petak: [[0.4, 2.3], [2.5, 4.45], [4.75, 6.65], [6.9, 8.6]] },
    { a: [-14.4, 15.7], b: [-14.4, 7], jenis: "pola", petak: [[0.1, 1.8], [2.05, 3.95], [4.25, 6.2], [6.4, 8.3]] },
    { a: [14.4, 15.7], b: [-14.4, 15.7], jenis: "pola", petak: [[0.2, 2.05], [2.35, 5.1], [5.35, 8.15], [8.45, 11.2], [11.5, 14.25], [14.55, 17.3], [17.6, 20.35], [20.65, 23.45], [23.7, 26.45], [26.75, 28.6]] },
    { a: [15.7, -6.7], b: [15.7, 6.7], jenis: "kotak", petak: [[0.15, 0.75], [0.9, 4], [4.2, 6.6], [6.8, 9.2], [9.4, 12.5], [12.65, 13.25]], z: [6.4, 7.05, 9.0, 9.6] },
    { a: [-15.7, 6.7], b: [-15.7, -6.7], jenis: "kotak", petak: [[0.15, 0.75], [0.9, 4], [4.2, 6.6], [6.8, 9.2], [9.4, 12.5], [12.65, 13.25]], z: [6.4, 7.05, 9.0, 9.6] },
    { a: [15.7, 6.7], b: [-15.7, 6.7], jenis: "kotak", petak: [[0.15, 2.4], [2.6, 5.1], [5.3, 7.8], [23.6, 26.1], [26.3, 28.8], [29, 31.25]], z: [6.4, 7.05, 9.0, 9.6] },
    { a: [-15.7, -6.7], b: [15.7, -6.7], jenis: "kotak", petak: [[0.15, 2.4], [2.6, 5.1], [5.3, 7.8], [23.6, 26.1], [26.3, 28.8], [29, 31.25]], z: [6.4, 7.05, 9.0, 9.6] }
  ],
  tiang: [
    [[-21.8, -19], [-21, -18.75], [-18.85, -18.75], [-16.6, -18.75], [-15.9, -18.75], ...deret(-12.25, 12.25, 8, -18.75), [15.9, -18.75], [16.6, -18.75], [18.85, -18.75], [21, -18.75], [21.8, -19], [21.8, -17.9], [21.8, -15.8], [21.8, -13.3], [21.8, -10.9], [21.85, -8.4]],
    [[21.85, -8.4], [23.9, -7.15], [26.1, -7.15], [28.35, -7.15], [30.65, -7.15], [31.85, -7.15], [31.85, -5], [31.85, -2.5], [31.85, 0], [31.85, 2.5], [31.85, 5], [31.9, 7.15], [30.85, 7.15], [28.5, 7.15], [26.4, 7.15], [24.3, 7.15], [22.2, 7.15], [20.1, 7.15]],
    [[21, 6.6], [21, 8.7], [21, 10.7], [20.95, 11.75], [20.3, 11.95], [18.2, 11.9], [17.3, 13.4], [17.3, 15], [17.3, 15.55], [17.3, 18], [17.1, 18.6], [15.8, 18.6], [13.3, 18.6], [11.1, 18.6], [9.56, 18.6], [6.14, 18.6], [3, 18.6], [0, 18.6], [-3, 18.6], [-6.14, 18.6], [-9.56, 18.6], [-11.1, 18.6], [-13.3, 18.6], [-15.8, 18.6], [-17.1, 18.6], [-17.3, 18], [-17.3, 15.5], [-17.3, 13.4], [-18.2, 12], [-20.2, 12], [-20.8, 11.8], [-20.8, 10.7], [-20.8, 8.7], [-20.8, 6.6]],
    [[-21.9, -7.3], [-24.3, -7.3], [-26.55, -7.3], [-28.8, -7.3], [-31, -7.3], [-31.75, -7.3], [-31.75, -5], [-31.75, -2.5], [-31.75, 0], [-31.75, 2.5], [-31.75, 5], [-31.75, 7.35], [-30.7, 7.35], [-28.5, 7.35], [-26.4, 7.35], [-24.3, 7.35], [-22.2, 7.35]],
    [[-21.85, -8.4], [-21.8, -10.9], [-21.8, -13.3], [-21.8, -15.8], [-21.8, -17.9], [-21.8, -19]]
  ],
  rambat: [
    [22, -15.8, 3.3, 0.85, 0.42, 0.7, 1], [21.95, -8.7, 3.6, 0.65, 0.4, 0.7, 3], [27.9, -7.3, 3.35, 1.15, 0.62, 0.62, 3], [30.75, -7.4, 3.35, 1.6, 0.62, 0.62, 2], [25.4, 7.6, 3.05, 1.3, 0.5, 0.65, 0], [30.9, 7.7, 2.75, 1.5, 0.35, 0.5, 0], [34.7, 7.7, 1.95, 0.7, 0.35, 0.4, 0],
    [17.7, 14.7, 2.85, 0.75, 0.35, 0.4, 0], [17.9, 18.4, 2.7, 1.75, 1.5, 1.25, 4], [-22, -13.3, 3.2, 1, 0.45, 0.8, 0], [-31.8, -7.4, 3.2, 1.2, 0.5, 0.9, 0], [-31.8, 7.4, 3.2, 1.1, 0.5, 0.9, 3]
  ],
  untai: [[[21.05, 7.2], [21.05, 12], 3.2], [[21, 12], [18.4, 12], 3.2], [[-22, -19.1], [-14.6, -19.1], 3.1], [[-12.6, -19.1], [-7.4, -19.1], 3.1], [[-5.4, -19.1], [-1.6, -19.1], 3.1], [[2.6, -19.1], [19.6, -19.1], 3.1], [[20.4, -19.2], [22, -19.2], 3.2], [[22.1, -19], [22.1, -17.4], 3.2]]
}

// -------------------------------------------------------------- the eastern hall
const kerawang = [[0.15, 0.75], [0.9, 4], [4.2, 6.6], [6.8, 9.2], [9.4, 12.5], [12.65, 13.25]] as const, kerawangPanjang = [[0.15, 2.4], [2.6, 5.1], [5.3, 7.8], [23.6, 26.1], [26.3, 28.8], [29, 31.25]] as const
const TIMUR: DataAula = {
  pusat: [69.16, -133.1], atap: sirap(0x7d766d, 0.38), curam: sirap(0x877f76, 0.42), merah: 0x8c3a3c,
  utama: BARAT.utama,
  sayap: [
    { v: -11.35, tanduk: [-17.9, 17.65], atas: [-20.75, 20.75, -16.1, -6.7], bawah: [-21.55, 21.55, -16.95, -6.7], tengah: [-0.1, 5.45, 3.95], tanpa: "n" },
    { v: 11.4, tanduk: [-12.0, 12.0], atas: [-14.9, 14.9, 7, 16.1], bawah: [-15.7, 15.7, 7, 17.0], tengah: [-0.4, 4.6, 3.4], tanpa: "s" },
    { v: 0.4, tanduk: [-26.45, -18.45], atas: [-29.2, -15.8, -4.3, 5.25], bawah: [-30, -15.8, -5.15, 6.15], tanpa: "t" }
  ],
  dinding: [[-20.25, -15.6], [20.25, -15.6], [20.25, -7.4], [34.4, -7.4], [34.4, 7.45], [14.4, 7.45], [14.4, 15.6], [-14.4, 15.6], [-14.4, 8.2], [-17.5, 8.2], [-17.5, 5.05], [-28.6, 5.05], [-28.6, -3.9], [-20.25, -3.9]],
  isi: {
    0: [[0.35, 2.05, "putih"], [2.3, 3.45, "pintu"], [3.75, 6.6, "kaca"], [6.85, 9.7, "kaca"], [9.95, 12.75, "kaca"], [13, 15.8, "kaca"], [16.05, 18.65, "kaca"], [19.2, 21.3, "pintu"], [21.8, 24.7, "kaca"], [24.95, 27.8, "kaca"], [28.05, 30.85, "kaca"], [31.1, 33.9, "kaca"], [34.1, 36.6, "kaca"], [36.9, 38.05, "pintu"], [38.4, 40.15, "putih"]],
    3: [[0.4, 2.6, "putih"], [2.9, 4.1, "pintu"], [4.5, 7.2, "putih"], [7.6, 10.3, "putih"], [10.7, 11.9, "pintu"], [12.2, 14.4, "putih"]]
  },
  emper: [
    [[[-17.5, 5.05], [-28.6, 5.05], [-28.6, -3.9], [-20.25, -3.9], [-20.25, -15.6], [20.25, -15.6], [20.25, -7.4], [34.4, -7.4], [34.4, 7.45], [17.6, 7.45]], [[-17.5, 7.95], [-32.4, 7.95], [-32.4, -7.6], [-24, -7.6], [-24, -18.95], [24, -18.95], [24, -10.95], [38.1, -10.95], [38.1, 11.45], [17.6, 11.45]]],
    [[[14.4, 10.5], [14.4, 15.6], [-14.4, 15.6], [-14.4, 10.5]], [[17.75, 10.5], [17.75, 19.2], [-17.75, 19.2], [-17.75, 10.5]]]
  ],
  tepiEmper: [[-24, -18.95], [24, -18.95], [24, -10.95], [38.1, -10.95], [38.1, 11.45], [22.7, 11.45], [22.7, 13.8], [17.75, 13.8], [17.75, 19.2], [-17.75, 19.2], [-17.75, 12.4], [-22.3, 12.4], [-22.3, 7.95], [-32.4, 7.95], [-32.4, -7.6], [-24, -7.6]],
  pojok: [{ u: 17.0, v: 8.1, v0: 5.6, u0: 14.6, atas: [21.7, 12.8], bawah: [22.7, 13.8] }, { u: -17.5, v: 8.0, v0: 5.9, u0: -14.6, atas: [-21.4, 11.5], bawah: [-22.3, 12.4] }],
  tingkap: [
    { a: [-28.6, 5.05], b: [-28.6, -3.9], jenis: "putih", petak: [[0.45, 2.3], [2.75, 6.4], [6.8, 8.6]] },
    { a: [-28.6, -3.9], b: [-26.95, -3.9], jenis: "putih", petak: [[0.2, 1.6]] },
    { a: [-26.95, -3.9], b: [-20.25, -3.9], jenis: "pola", petak: [[0.12, 1.75], [1.95, 3.65], [3.85, 5.5], [5.7, 6.55]] },
    { a: [-20.25, -3.9], b: [-20.25, -15.6], jenis: "pola", petak: [[3.34, 5.2], [5.5, 7.3], [7.45, 9.24], [9.5, 11.4]] },
    { a: [-20.25, -15.6], b: [20.25, -15.6], jenis: "pola", petak: [[0.22, 2], [2.25, 6.45], ...Array.from({ length: 9 }, (_, i): Rentang => [6.75 + 3 * i, 9.5 + 3 * i]), [34.05, 38.25], [38.5, 40.28]], z: [4.9, 5.25, 6.2, 6.9] },
    { a: [20.25, -15.6], b: [20.25, -7.4], jenis: "pola", petak: [[0.22, 2.03], [2.17, 4.07], [4.24, 6.26], [6.44, 8]] },
    { a: [-16.5, 5.05], b: [-28.6, 5.05], jenis: "pola", petak: [[4.2, 6.1], [6.3, 8.2], [8.4, 10.2], [10.4, 11.9]] },
    { a: [14.4, 7], b: [14.4, 15.6], jenis: "pola", petak: [[0.4, 2.3], [2.5, 4.45], [4.75, 6.65], [6.9, 8.5]] },
    { a: [-14.4, 15.6], b: [-14.4, 7], jenis: "pola", petak: [[0.1, 1.8], [2.05, 3.95], [4.25, 6.2], [6.4, 8.3]] },
    { a: [14.4, 15.6], b: [-14.4, 15.6], jenis: "pola", petak: [[0.2, 2.05], [2.35, 5.1], [5.35, 8.15], [8.45, 11.2], [11.5, 14.25], [14.55, 17.3], [17.6, 20.35], [20.65, 23.45], [23.7, 26.45], [26.75, 28.6]] },
    { a: [15.7, -6.7], b: [15.7, 6.7], jenis: "kotak", petak: kerawang, z: [6.4, 7.05, 9, 9.6] },
    { a: [-15.7, 6.7], b: [-15.7, -6.7], jenis: "kotak", petak: kerawang, z: [6.4, 7.05, 9, 9.6] },
    { a: [15.7, 6.7], b: [-15.7, 6.7], jenis: "kotak", petak: kerawangPanjang, z: [6.4, 7.05, 9, 9.6] },
    { a: [-15.7, -6.7], b: [15.7, -6.7], jenis: "kotak", petak: kerawangPanjang, z: [6.4, 7.05, 9, 9.6] }
  ],
  tiang: [
    [[-23.35, -8.2], [-23.3, -11], [-23.3, -13.1], [-23.3, -15.5], [-23.3, -17.7], [-23.3, -18.5], [-22.4, -18.35], [-20.2, -18.35], [-17.9, -18.35], [-17.1, -18.35], ...deret(-13.4, 13.4, 9, -18.35), [17.1, -18.35], [17.9, -18.35], [20.2, -18.35], [22.4, -18.35], [23.3, -18.5], [23.3, -17.7], [23.3, -15.4], [23.3, -12.9], [23.35, -10.4]],
    [[23.35, -10.4], ...deret(26, 36, 4, -10.35), [37.4, -10.35], [37.45, -8.2], [37.45, -5.5], [37.45, -2.7], [37.45, 0], [37.45, 2.7], [37.45, 5.5], [37.45, 8.2], [37.45, 10.8], ...deret(36, 23.6, 5, 10.8)],
    [[22.05, 11.1], [22.05, 13.2], [20, 13.2], [17.15, 13.2], [17.1, 15.4], [17.1, 17.9], [16.9, 18.5], [15.6, 18.5], ...deret(13.1, -13.1, 10, 18.5), [-15.6, 18.5], [-16.9, 18.5], [-17.1, 17.9], [-17.1, 15.4], [-17.1, 13], [-18.2, 11.75], [-20.6, 11.75], [-21.65, 11.7], [-21.65, 10.4], [-21.65, 8.5], [-21.65, 6.6]],
    [[-24, -7], [-26.05, -7], [-28.45, -7], [-30.75, -7], [-31.85, -7], [-31.85, -4.9], [-31.85, -2.4], [-31.85, 0.1], [-31.85, 2.6], [-31.85, 5.1], [-31.85, 7.3], [-30.7, 7.3], [-28.5, 7.3], [-26.4, 7.3], [-24.3, 7.3], [-22.4, 7.3]]
  ],
  rambat: [
    [-23.4, -11, 3.15, 0.95, 0.45, 0.6, 0], [-23.4, -13.1, 3.3, 1.2, 0.55, 0.8, 0], [-23.4, -15.5, 3.35, 1.15, 0.5, 0.95, 0], [-23.5, -17.8, 3.3, 1.15, 0.5, 0.95, 0], [-23.7, -19, 3.35, 1.55, 0.75, 1.7, 0], [-23.5, -8.1, 3.1, 0.8, 0.4, 0.5, 1],
    [-31.5, -7.2, 3.2, 1.25, 0.5, 0.9, 1], [-29.4, -7.25, 3.4, 1.35, 0.55, 1.05, 0], [-26.05, -7.1, 3.1, 0.75, 0.32, 0.5, 3], [23.6, -18.6, 3.2, 1.2, 0.5, 0.9, 0], [37.5, -10.4, 3.2, 1.1, 0.5, 0.8, 0], [17.4, 18.6, 3, 1.3, 0.7, 0.9, 0], [-17.4, 18.6, 3, 1.2, 0.6, 0.8, 3]
  ],
  untai: [[[-23.65, -17.6], [-23.65, -15.8], 3.35], [[-23.65, -10.6], [-23.65, -8.6], 3.15], [[-22, -18.75], [-15.4, -18.75], 3.15], [[-13.6, -18.75], [-7, -18.75], 3.1], [[-5.4, -18.75], [2.2, -18.75], 3.1], [[4.8, -18.75], [14.6, -18.75], 3.1], [[17.6, -18.75], [22.6, -18.75], 3.2], [[-31.2, -7.35], [-28, -7.35], 3.3]],
  batang: [[-23.3, -13.1], [-23.3, -15.5], [-23.4, -18.7], [-23.6, -19.1], [-30.75, -7]]
}
