/**
 * Labtek IX A, B dan C, jembatan SAPPK, dan balai pilotis di antara IX B dan IX C. Bentuknya dibaca dari foto drone resmi
 * (kameranya dipecahkan), ortofoto, dan foto jembatan SAPPK: atap sirap patah berujung haluan dengan panel yang terangkat,
 * rok sirap di tiap lantai dengan langit-langit putih, kolom batu kali berkepala putih, dan (di IX B, C) sudut-sudut
 * dinding putih serta kotak tanam putih yang menyembul dari rok atapnya. Satu lantai 3,35 m; nol = lantai dasar.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { tulis } from "../huruf.ts"
import type { V3 } from "../jaring.ts"
import { lereng, sirap } from "./gunungan.ts"
import { naunganCincin, persegi, type TeritisCincin } from "./naungan-cincin.ts"
import { emper, hadap, jurai } from "./tanduk.ts"
import { B, type Cat, type Kaca, type Lubang, type Tukang } from "./tukang.ts"

const T = 3.35
const krem: Cat = { b: B.plester, w: 0xddd3b0, k: 0.42 }, kremTeduh: Cat = { b: B.plester, w: 0xcdc3a2, k: 0.5 }, putih: Cat = { b: B.plester, w: 0xebe8df, k: 0.4 }, langitPutih: Cat = { b: B.plester, w: 0xd8cfc3, k: 0.3 }
const lisTua: Cat = { b: B.polos, w: 0x473c38, k: 0.4, r: 1.2 }, lisTua2: Cat = { b: B.polos, w: 0x62554f, k: 0.4, r: 1.2 }, gelap: Cat = { b: B.polos, w: 0x12100f, r: 1.4 }
const kusen: Cat = { b: B.polos, w: 0x25262a, k: 0.1, r: 0.7, m: 0.2 }, pipaPutih: Cat = { b: B.polos, w: 0xe3e1da, k: 0.2, r: 0.6 }, cokelat: Cat = { b: B.papan, w: 0x4d3b33, k: 0.2 }
const kaca: Kaca = { w: 0x8f9a98, tirai: 0.45, nyala: 0.35, lantai: T }, kacaCermin: Kaca = { w: 0x6c7a78, tirai: 0.12, nyala: 0.4, lantai: T }
const rokAtas = sirap(0x857d75, 0.5), tanah: Cat = { b: B.tanah, w: 0x4b4034, k: 0.3 }
const daunRambat = [0x3f5a28, 0x4d6b30, 0x5b7a38] as const

interface Haluan {
  /** Setengah panjang bubungan, tingginya, dan naiknya di ujung. */
  readonly R: number
  readonly zr: number
  readonly naik: number
  /** Puncak pinggul: setengah panjang, setengah lebar. */
  readonly K: readonly [number, number]
  /** Garis patah lereng, dan tepi atap di sudut-sudutnya: setengah panjang, setengah lebar, tinggi. */
  readonly P: readonly [number, number, number]
  readonly E: readonly [number, number, number]
  /** Bagian tengah sisi panjang yang menjorok lebih jauh: setengah panjang, setengah lebar. */
  readonly tonjol?: readonly [number, number]
  /** Panel yang terangkat: ujung-ujungnya sepanjang bubungan, jarak tepi atas dan bawahnya dari bubungan, kenaikan di tepi bawah. */
  readonly panel?: { readonly u: ReadonlyArray<readonly [number, number]>; readonly atas: number; readonly bawah: number; readonly naik: number }
  readonly atap: Cat
  readonly haluan: Cat
  readonly jurai: Cat
  readonly garis: Cat
  readonly lebarJurai: number
  /** Garis dinding tempat langit-langitnya berhenti. */
  readonly dinding: readonly [number, number]
}

/** Atap patah berujung haluan: dua bidang curam yang bertemu di garis tengah, di bawah bubungan yang mencuat. */
export function atapHaluan(t: Tukang, g: Haluan) {
  const j = t.kulit, [Ku, Kv] = g.K, [Pu, Pv, zp] = g.P, [Eu, Ev, ze] = g.E, { R, zr } = g, m1 = (zr - zp) / Pv, m2 = (zp - ze) / (Ev - Pv), zk = zr - m1 * Kv, lk = Math.min(3, R * 0.5), di = R - lk, [Tu, Tv] = g.tonjol ?? [0, Ev], zt = ze - m2 * (Tv - Ev)
  const naikDi = (z: V3, d: number): V3 => [z[0], z[1], z[2] + d]
  for (const s of [-1, 1] as const) {
    lereng(t, [[-Eu, s * Ev, ze], [Eu, s * Ev, ze], [Pu, s * Pv, zp], [-Pu, s * Pv, zp]], g.atap)
    if (g.tonjol) lereng(t, [[-Tu, s * Tv, zt], [Tu, s * Tv, zt], [Tu, s * Ev, ze], [-Tu, s * Ev, ze]], g.atap)
    lereng(t, [[-Pu, s * Pv, zp], [Pu, s * Pv, zp], [Ku, s * Kv, zk], [-Ku, s * Kv, zk]], g.atap)
    lereng(t, [[-di, s * Kv, zk], [di, s * Kv, zk], [di, 0, zr], [-di, 0, zr]], g.atap)
    for (const e of [-1, 1] as const) {
      // the slope under the tip of the ridge sweeps up and out; its edge is the barge board
      const Q = 7, C = 5, tip = R + 0.55, U = (q: number) => tip + (Ku - tip) * Math.pow(q, 0.9), H = (q: number) => g.naik * Math.pow(1 - q, 1.7), tepi = (q: number): V3 => [e * U(q), s * Kv * q, zr - m1 * Kv * q + H(q)]
      j.kisi(Array.from({ length: Q + 1 }, (_, r) => { const q = r / Q; return Array.from({ length: C + 1 }, (_, c): V3 => { const a = c / C; return [e * (di + (U(q) - di) * a), s * Kv * q, zr - m1 * Kv * q + H(q) * Math.pow(a, 2.2)] }) }), g.atap, e * s < 0)
      for (let r = 0; r < Q; r++) {
        const a = tepi(r / Q), b = tepi((r + 1) / Q)
        hadap(j, [a, b, naikDi(b, -0.2), naikDi(a, -0.2)], lisTua, e, s * 0.4, 0)
        hadap(j, [naikDi(a, -0.2), naikDi(b, -0.2), [b[0] - e * 0.8, b[1], b[2] - 0.16], [a[0] - e * 0.8, a[1], a[2] - 0.16]], langitPutih, 0, 0, -1)
        j.balok(naikDi(a, 0.03), naikDi(b, 0.03), 0.17, 0.09, g.jurai, r === 0 || r === Q - 1)
      }
      // steep lower part of the end, then the hip down to the eaves
      const Kp: V3 = [e * Ku, s * Kv, zk], p: V3 = [e * Pu, s * Pv, zp], c: V3 = [e * Eu, s * Ev, ze], B0: V3 = [e * Pu, 0, zp], q = 0.4, Cq = tepi(q), M: V3 = [e * (Math.abs(Cq[0]) + 0.34), 0, Cq[2] - 0.05]
      lereng(t, [p, B0, Kp], g.atap)
      hadap(j, [Kp, B0, M, [Cq[0] - e * 0.05, Cq[1], Cq[2] - 0.05]], g.haluan, e, s * 0.4, 0.2)
      jurai(t, [Kp, p, c], [[[0, s * Pv, zp], [e * Pu, 0, zp]], [[0, s * Ev, ze], [e * Eu, 0, ze]]], g.lebarJurai, g.jurai, lisTua)
    }
    // the raised panels: a flatter sheet lifted off the slope, a strip of windows under its lower edge
    if (g.panel) for (const [a, b] of g.panel.u) {
      const P = g.panel, z = (v: number) => v <= Pv ? zr - m1 * v : zp - m2 * (v - Pv), za = z(P.atas) + 0.05, zb = z(P.bawah) + P.naik, w = P.bawah - 0.42
      lereng(t, [[a, s * P.bawah, zb], [b, s * P.bawah, zb], [b, s * P.atas, za], [a, s * P.atas, za]], g.atap)
      hadap(j, [[a, s * P.bawah, zb], [b, s * P.bawah, zb], [b, s * P.bawah, zb - 0.2], [a, s * P.bawah, zb - 0.2]], lisTua2, 0, s, 0)
      lereng(t, [[a, s * P.bawah, zb - 0.2], [b, s * P.bawah, zb - 0.2], [b, s * w, zb - 0.16], [a, s * w, zb - 0.16]], langitPutih, true)
      for (const [u, e] of [[a, -1], [b, 1]] as const) {
        hadap(j, [[u, s * P.atas, za], [u, s * P.bawah, zb], [u, s * P.bawah, zb - 0.2], [u, s * w, z(w) - 0.1], [u, s * Pv, zp - 0.1]], lisTua2, e, 0, 0)
        j.balok([u, s * P.atas, za + 0.04], [u, s * P.bawah, zb + 0.04], 0.14, 0.09, g.garis, true)
      }
      j.balok([a, s * P.atas, za + 0.04], [b, s * P.atas, za + 0.04], 0.13, 0.07, g.garis, true)
      const h = zb - 0.18 - z(w)
      if (h > 0.45) t.dalam(s < 0 ? a : b, s * w, s < 0 ? 0 : Math.PI, 0, () => { t.lembarKaca(0.08, b - a - 0.08, z(w), zb - 0.18, { ...kaca, nyala: 0.5 }, 0, z(w) - 1.2); t.kusen(0, b - a, z(w), zb - 0.18, { cat: putih, l: 0.09, b: 0.07, kolom: Math.round((b - a) / 1.3) }, 0) })
      else hadap(j, [[a, s * w, z(w) - 0.05], [b, s * w, z(w) - 0.05], [b, s * w, zb - 0.16], [a, s * w, zb - 0.16]], gelap, 0, s, 0)
    }
    // the thin coping along the break of the slope stops at the panels
    const henti = [...(g.panel?.u ?? [])].sort((p, q) => p[0] - q[0]); let u0 = -Pu
    for (const [a, b] of [...henti, [Pu, Pu] as const]) { if (a - u0 > 0.4) j.balok([u0 + 0.1, s * Pv, zp + 0.03], [a - 0.35, s * Pv, zp + 0.03], 0.12, 0.05, g.garis, true); u0 = b + 0.35 }
  }
  for (const e of [-1, 1] as const) {
    lereng(t, [[e * Eu, -Ev, ze], [e * Eu, Ev, ze], [e * Pu, Pv, zp], [e * Pu, -Pv, zp]], g.atap)
    j.balok([e * Pu, -Pv, zp + 0.03], [e * Pu, Pv, zp + 0.03], 0.12, 0.05, g.garis, false)
    // the hollow under the tip
    const q = 0.4, ub = e * (R - 0.5), v = Kv * q - 0.04, z = zr - m1 * Kv * q; hadap(j, [[ub, -v, z - 0.05], [ub, v, z - 0.05], [ub, 0, zr - 0.05]], gelap, e, 0, 0); hadap(j, [[ub, -v, z - 0.06], [ub, v, z - 0.06], [e * (R + 0.3), 0, z - 0.06]], lisTua, 0, 0, 1)
  }
  // ridge, lifted at its tips
  const pb = Array.from({ length: 19 }, (_, i): V3 => { const u = -R - 0.55 + ((2 * R + 1.1) * i) / 18, c = Math.max(0, (Math.abs(u) - di) / (R + 0.55 - di)); return [u, 0, zr + g.naik * Math.pow(c, 2.2) + 0.04] })
  for (let i = 0; i + 1 < pb.length; i++) j.balok(pb[i]!, pb[i + 1]!, 0.3, 0.17, g.jurai, i === 0 || i === pb.length - 2)
  // fascia in two steps and the pale soffit rising to the wall
  const [Wu, Wv] = g.dinding, sudut: Array<V3> = g.tonjol ? [[-Eu, -Ev, ze], [-Tu, -Ev, ze], [-Tu, -Tv, zt], [Tu, -Tv, zt], [Tu, -Ev, ze], [Eu, -Ev, ze], [Eu, Ev, ze], [Tu, Ev, ze], [Tu, Tv, zt], [-Tu, Tv, zt], [-Tu, Ev, ze], [-Eu, Ev, ze]] : [[-Eu, -Ev, ze], [Eu, -Ev, ze], [Eu, Ev, ze], [-Eu, Ev, ze]]
  for (let i = 0; i < sudut.length; i++) {
    const a = sudut[i]!, b = sudut[(i + 1) % sudut.length]!, L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = (b[1] - a[1]) / L, ny = -(b[0] - a[0]) / L, k = (p: V3, d: number, z: number): V3 => [p[0] - nx * d, p[1] - ny * d, p[2] + z]
    hadap(j, [k(a, 0, 0.03), k(b, 0, 0.03), k(b, 0, -0.2), k(a, 0, -0.2)], lisTua, nx, ny, 0)
    hadap(j, [k(a, 0, -0.2), k(b, 0, -0.2), k(b, 0.07, -0.2), k(a, 0.07, -0.2)], lisTua, 0, 0, -1)
    hadap(j, [k(a, 0.07, -0.2), k(b, 0.07, -0.2), k(b, 0.07, -0.42), k(a, 0.07, -0.42)], lisTua2, nx, ny, 0)
  }
  const dalamZ = ze + 0.35, langit = (p: ReadonlyArray<V3>) => lereng(t, p, langitPutih, true)
  for (const s of [-1, 1] as const) {
    if (g.tonjol) { langit([[-Tu, s * Tv, zt - 0.4], [Tu, s * Tv, zt - 0.4], [Tu, s * Wv, dalamZ], [-Tu, s * Wv, dalamZ]]); for (const e of [-1, 1]) langit([[e * Eu, s * Ev, ze - 0.4], [e * Tu, s * Ev, ze - 0.4], [e * Tu, s * Wv, dalamZ], [e * Wu, s * Wv, dalamZ]]) }
    else langit([[-Eu, s * Ev, ze - 0.4], [Eu, s * Ev, ze - 0.4], [Wu, s * Wv, dalamZ], [-Wu, s * Wv, dalamZ]])
    langit([[s * Eu, -Ev, ze - 0.4], [s * Eu, Ev, ze - 0.4], [s * Wu, Wv, dalamZ], [s * Wu, -Wv, dalamZ]])
  }
}

/** Rok atap di muka dinding sepanjang x0…x1 (bingkai sisi: −y keluar), menjorok `w`, dari z1 di dinding ke z0 di tepinya; ujungnya limas. */
function rok(t: Tukang, x0: number, x1: number, w: number, z1: number, z0: number, y = 0, cat: Cat = rokAtas, kiri = w, kanan = w) {
  emper(t, [[x0 + kiri, y], [x0 + kiri, y], [x1 - kanan, y], [x1 - kanan, y]], [[x0, y], [x0, y - w], [x1, y - w], [x1, y]], z1, z0, { atap: cat, jurai: { b: B.polos, w: 0x7b6a62, k: 0.4, r: 1 }, lis: lisTua, langit: langitPutih, lebarJurai: 0.3, kasau: 1.85 })
  // second, set-back strip of the fascia, as on the photograph
  t.kulit.kotak(x0 + 0.06, y - w + 0.05, z0 - 0.3, x1 - 0.06, y - w + 0.1, z0 - 0.1, lisTua2, "n")
}

/** Kotak tanam putih yang menyembul dari rok atap: tiga sisi beton, isinya tanah dan kadang semak. */
function kotakTanam(t: Tukang, x: number, y0: number, y1: number, zAtas: number, zBawah: number, a: () => number) {
  const j = t.kulit, w = 0.72, z = (y: number) => zAtas + ((zBawah - zAtas) * (y - y0)) / (y1 - y0), top = z((y0 + y1) / 2) + 0.42
  for (const s of [-1, 1]) j.kotak(x + s * w - 0.07, y1, z(y1) - 0.1, x + s * w + 0.07, y0, top, putih, "k")
  j.kotak(x - w, y1 - 0.07, z(y1) - 0.1, x + w, y1 + 0.07, top, putih, "k"); j.bidang([[x - w, y1, top - 0.28], [x + w, y1, top - 0.28], [x + w, y0, top - 0.28], [x - w, y0, top - 0.28]], tanah)
  if (a() < 0.3) t.perdu(a, x, (y0 + y1) / 2, top - 0.3, 0.42 + a() * 0.2, 0.5 + a() * 0.4, daunRambat, { jenis: "semak" })
}

/** Kolom batu kali berkepala: leher putih yang mengecil di atas cincin putih. */
function kolom(t: Tukang, x: number, y: number, z0: number, z1: number, r = 0.55, leher = 0.42) {
  t.kolomBatu(x, y, z0, z1 - leher, r * 1.07, r * 0.97, 0x77726a, 1.7)
  t.kulit.silinder(x, y, z1 - leher - 0.02, z1 - leher + 0.1, r * 1.12, r * 1.12, 16, putih); t.kulit.silinder(x, y, z1 - leher + 0.1, z1 - leher + 0.2, r * 1.0, r * 0.82, 16, putih, false); t.kulit.silinder(x, y, z1 - leher + 0.2, z1 + 0.02, r * 0.8, r * 0.8, 14, putih, false)
}
/** Lubang-lubang angin kecil berjajar tepat di bawah langit-langit. */
const lubangKecil = (x: number, z: number, n = 5): Array<Lubang> => Array.from({ length: n }, (_, i) => ({ a: x + i * 0.62, b: x + i * 0.62 + 0.2, z0: z, z1: z + 0.42, d: 0.16, pintu: gelap }))
/** Siku krem bertingkat di muka balok, di atas kepala kolom. */
function siku(t: Tukang, x: number, y: number, z: number, cat = krem, s = 1) {
  t.kulit.kotak(x - 0.28 * s, y - 0.14, z, x + 0.28 * s, y, z + 0.86 * s, cat, "n"); t.kulit.kotak(x - 0.2 * s, y - 0.3, z + 0.12 * s, x + 0.2 * s, y - 0.14, z + 0.42 * s, cat, "n"); t.kulit.kotak(x - 0.14 * s, y - 0.22, z + 0.42 * s, x + 0.14 * s, y - 0.14, z + 0.72 * s, cat, "n")
}

/** Jendela pita di antara tiang-tiang: tiap petak `modul`, kusen gelap dua baris; petak pejal diberi lubang angin. */
function pitaJendela(t: Tukang, L: number, z: number, modul: number, a: () => number, o: { ambang?: number; atas?: number; d?: number; pejal?: number; x0?: number; x1?: number } = {}): Array<Lubang> {
  const x0 = o.x0 ?? 0.3, x1 = o.x1 ?? L - 0.3, n = Math.max(1, Math.round((x1 - x0) / modul)), s = (x1 - x0) / n, out: Array<Lubang> = []
  for (let i = 0; i < n; i++) {
    const c = x0 + i * s, pejal = a() < (o.pejal ?? 0)
    if (pejal) { out.push(...lubangKecil(c + s / 2 - 1.34, z + (o.atas ?? 2.6) - 0.5)); continue }
    out.push({ a: c + 0.55, b: c + s - 0.55, z0: z + (o.ambang ?? 1), z1: z + (o.atas ?? 2.6), d: o.d ?? 0.28, kaca, kusen: { cat: kusen, l: 0.08, b: 0.055, kolom: Math.max(2, Math.round((s - 1.1) / 1.18)), baris: [0.62] }, lt: z, ambang: krem })
  }
  return out
}

/** Labtek IX B (Arsitektur) dan IX C (Geodesi): atap lebar, dua baris rok atap berkotak tanam, dan empat sudut dinding putih. */
export function labtekBC(t: Tukang, cx: number, cy: number, nomor: "B" | "C") {
  const a = seeded(nomor === "B" ? 911 : 733), S = 24.4, W = 27.2, V = 11.2, v = 9.7, D = 5.7, w = 26.2, ze = 16.95, zt = 16.3
  t.di(cx, cy)
  const jurai: Cat = { b: B.polos, w: 0xb58d86, k: 0.45, r: 1 }, garis: Cat = { b: B.polos, w: 0xb4756a, k: 0.45, r: 1 }, rokTepi = [[13.4 + 0.95, 12.65], [10.05 + 0.95, 9.3], [6.7 + 0.95, 5.95]] as const
  const eaves: Array<TeritisCincin> = [{ ring: persegi(-28.4, 28.4, -12.9, 12.9), z: zt - 0.4, naik: 0.2 }, ...[0, 1].flatMap((k): Array<TeritisCincin> => [{ ring: persegi(-S, S, -v - 2.9, v + 2.9), z: rokTepi[k]![1] - 0.15, naik: 0.55 }, { ring: persegi(-w - 3.7, w + 3.7, -D, D), z: rokTepi[k]![1] - 0.15, naik: 0.45 }]), { ring: persegi(-S, S, -11.7, 11.7), z: 2.75, naik: 0 }]
  t.naungi(naunganCincin(cx, cy, 0, t.alas, eaves))
  const ring: Array<Xy> = [[-W, -V], [-S, -V], [-S, -v], [S, -v], [S, -V], [W, -V], [W, -D], [w, -D], [w, D], [W, D], [W, V], [S, V], [S, v], [-S, v], [-S, V], [-W, V], [-W, D], [-w, D], [-w, -D], [-W, -D]]
  // the eastern end of IX C stands on posts, seen on the drone photo of the official map
  const batuDasar: Cat = { b: B.batukali, w: 0x7d766b, k: 0.45 }, buka = nomor === "C"
  t.tiapSisi(ring, (L, i) => {
    const lepas = buka && i > 3 && i < 11, dasar = lepas ? T : -3.35
    const jenis = L > 40 ? "panjang" : L > 10 ? "pendek" : L > 2 ? "menara" : "pipi"
    if (jenis === "pipi") { t.dinding(0, L, dasar, ze + 0.25, putih); return }
    if (jenis === "menara") {
      // the white corners: bare wall with two round holes on the long side, a stack of grooves on the short one
      const depan = i % 10 === 0 || i % 10 === 4 || i % 10 === 1, H = ze + 0.25
      t.dinding(0, L, dasar, H, putih, depan ? [] : [{ a: L * 0.3, b: L * 0.72, z0: 3.6, z1: 5.6, d: 0.3, kaca, kusen: { cat: kusen, kolom: 2, baris: [0.6] }, lt: T }])
      if (depan) for (const z of [11.4, 14.6]) { t.kulit.dalam(L * 0.52, -0.012, z, 0.34, 18, gelap); t.kulit.dalam(L * 0.52, -0.02, z, 0.43, 18, { ...putih, k: 0.7 }, 0.34) }
      else for (let k = 0; k < 6; k++) t.kulit.kotak(0.25, -0.1, 7.2 + k * 0.62, L - 0.2, 0, 7.2 + k * 0.62 + 0.3, putih, "n")
      if (lepas) { if (i === 5) { t.kulit.kotak(0.45, -2.7, 9.26, 4.3, 0, 9.5, putih, "n"); t.kulit.kotak(0.4, -2.75, 9.5, 4.35, -2.6, 9.62, putih, "k") } }
      else t.kulit.kotak(-0.03, -0.05, -3.4, L + 0.03, 0, -2.3, batuDasar, "nk"); t.talang(L - 0.35, lepas ? T + 0.2 : -3.2, H - 0.6, 0); if (a() < 0.6) t.ac(L * 0.4, 3.9 + (a() < 0.5 ? T : 0), 0)
      return
    }
    const panjang = jenis === "panjang", timur = i === 7, m = panjang ? 6 : 2, s = L / m
    // top storey under the eaves, then the storeys behind the two skirts
    t.dinding(0, L, 13.4, ze + 0.3, cokelat, pitaJendela(t, L, 13.4, s, a, { ambang: 0.95, atas: 2.55, d: 0.2 }))
    t.dinding(0, L, 10.05, 13.4 + 0.02, krem, pitaJendela(t, L, 10.05, s, a, { ambang: 1.05, atas: 2.55 }))
    t.dinding(0, L, 6.7, 10.07, krem, pitaJendela(t, L, 6.7, s, a, { ambang: 1.0, atas: 2.5, pejal: 0.2 }))
    for (let k = 0; k < (timur && !buka ? 3 : 2); k++) {
      const [z1, z0] = rokTepi[k]!, ww = panjang ? 2.9 + k * 0.12 : 3.7
      rok(t, 0, L, ww, z1, z0)
      if (panjang) for (let q = 0; q < 6; q++) kotakTanam(t, (q + 0.5) * s, -ww * 0.36, -ww * 0.74, z1 + (z0 - z1) * 0.36, z1 + (z0 - z1) * 0.74, a)
    }
    if (panjang) {
      // the first floor is a gallery with a mossy parapet, planted here and there
      const lumut: Cat = { b: B.plester, w: 0xb9bda0, k: 0.85 }, b = -2.0
      t.dinding(0, L, T, 6.72, kremTeduh, t.jajar(0.3, L - 0.3, s / 2, 2.7, (x, y, q) => ({ a: x, b: y, z0: q % 3 === 1 ? T : T + 0.95, z1: T + 2.5, d: 0.2, ...(q % 3 === 1 ? { pintu: cokelat } : { kaca }), kusen: { cat: kusen, l: 0.08, b: 0.05, kolom: 3, baris: [0.7] }, lt: T })))
      t.pelat([[-0.02, b], [L + 0.02, b], [L + 0.02, 0.02], [-0.02, 0.02]], T - 0.5, T, { b: B.keramik, w: 0x8d867b, k: 0.5 }, krem, langitPutih)
      t.kulit.kotak(0, b - 0.02, T - 0.02, L, b + 0.12, T + 0.92, lumut, "k"); t.kulit.kotak(0, b - 0.32, T + 0.74, L, b - 0.02, T + 0.9, lumut, ""); t.kulit.kotak(0, b + 0.1, 5.95, L, b + 0.45, 6.6, krem, "")
      for (let q = 0; q <= m; q++) { const x = Math.min(L - 0.6, Math.max(0.6, q * s)); kolom(t, x, b + 0.45, -3.35, T - 0.48, 0.56); t.kulit.kotak(x - 0.24, b + 0.12, T, x + 0.24, b + 0.5, 6.72, krem, "ak"); siku(t, x, b - 0.02, T - 0.5, krem, 0.8) }
      for (let q = 0; q < 9; q++) if (a() < 0.62) t.juntai(a, 1 + a() * (L - 2), b - 0.18, T + 0.86, 0.5 + a() * 0.5, 0.3, 0.5 + a() * 0.7, 26, [...daunRambat], 0.02)
      t.dinding(0, L, -3.35, T - 0.45, kremTeduh, [...t.jajar(0.6, L - 0.6, s, s - 1.5, (x, y, q) => ({ a: x, b: y, z0: q % 2 ? 0.05 : 0.8, z1: 2.55, d: 0.3, kaca: { ...kaca, nyala: 0.6 }, kusen: { cat: kusen, l: 0.09, b: 0.06, kolom: 5, baris: [0.72] }, lt: 0 })), ...t.jajar(0.6, L - 0.6, s, s - 2.4, (x, y, q) => ({ a: x, b: y, z0: q % 2 ? -3.2 : -2.3, z1: -0.75, d: 0.25, ...(q % 2 ? { pintu: cokelat } : { kaca }), kusen: { cat: kusen, l: 0.08, kolom: 4 }, lt: -3.3 }))])
      t.pelat([[0, b + 0.2], [L, b + 0.2], [L, 0.02], [0, 0.02]], -0.35, 0, { b: B.keramik, w: 0x8d867b, k: 0.5 }, krem, langitPutih); t.terali([0.1, b + 0.28, 0], [L - 0.1, b + 0.28, 0], 0.95, pipaPutih, 4, 1.4, 0.026)
      for (let q = 0; q < 5; q++) t.ac(1.4 + a() * (L - 3), a() < 0.5 ? 7.0 : 0.3, 0)
    } else {
      t.dinding(0, L, T, 6.72, krem, pitaJendela(t, L, T, s, a, { ambang: 0.95, atas: 2.5, pejal: 0.3 }))
      if (!lepas) t.dinding(0, L, -3.35, T + 0.02, kremTeduh, [{ a: 1.0, b: 4.4, z0: 0.9, z1: 2.6, d: 0.2, kaca, kusen: { cat: kusen, kolom: 3, baris: [0.62] }, lt: 0 }, { a: L / 2 - 0.5, b: L / 2 + 2.1, z0: timur ? -3.2 : 0, z1: timur ? -0.9 : 2.4, d: 0.25, pintu: cokelat, kusen: { cat: kusen, kolom: 2, baris: [0.8] } }, { a: L - 3.6, b: L - 0.8, z0: 0.9, z1: 2.6, d: 0.2, kaca, kusen: { cat: kusen, kolom: 3, baris: [0.62] }, lt: 0 }])
      if (timur && !buka) {
        // brick-red terrace with a white rim over the entrance on the road side
        t.pelat([[-0.4, -3.4], [L + 0.4, -3.4], [L + 0.4, 0.02], [-0.4, 0.02]], -0.35, 0, { b: B.keramik, w: 0x9c7f76, k: 0.5 }, putih, langitPutih); t.kulit.kotak(-0.45, -3.45, 0, L + 0.45, -3.25, 0.75, putih, "k"); for (const x of [-0.45, L + 0.25]) t.kulit.kotak(x, -3.25, 0, x + 0.2, 0, 0.75, putih, "k")
        for (const x of [0.4, L / 2, L - 0.4]) kolom(t, x, -2.8, -3.35, -0.34, 0.45)
      }
      t.dalam(L / 2, 0, 0, 0, () => tulis(t.kulit, `LABTEK IX ${nomor}`, 0, lepas ? 3.62 : 2.75, 0.42, { b: B.polos, w: 0x8b7440, m: 0.4, r: 0.6 }, { font: "serif", rata: "tengah", tebal: 0.05 }))
    }
    if (!lepas) t.kulit.kotak(-0.02, -0.06, -3.4, L + 0.02, 0, -2.4, batuDasar, "nk")
  })
  if (buka) {
    const merahTua: Cat = { b: B.plester, w: 0x85615a, k: 0.55 }, jingga: Cat = { b: B.polos, w: 0xc2683a, k: 0.35, r: 0.8 }
    t.pelat([[24.3, -V], [W, -V], [W, -D], [w, -D], [w, D], [W, D], [W, V], [24.3, V]], T - 0.42, T, { b: B.beton, w: 0xa8a194, k: 0.5 }, putih, langitPutih)
    for (const y of [-10.6, -5.4, 0, 5.4, 10.6]) { t.kulit.silinder(26.5, y, -3.6, T - 0.4, 0.17, 0.17, 14, putih, false); t.kulit.balok([24.3, y, T - 0.55], [w + 0.1, y, T - 0.55], 0.22, 0.28, putih, true) }
    t.dalam(24.32, -v, Math.PI / 2, 0, () => {
      t.dinding(0, 2 * v, -3.6, T - 0.4, merahTua, [...[-8.5, -2.1, 4.2].map((y): Lubang => ({ a: y + v, b: y + v + 2.2, z0: 0.9, z1: 2.3, d: 0.16, kaca, kusen: { cat: kusen, kolom: 3, baris: [0.62] }, lt: 0 })), ...[1.05, 7.6, -4.4].map((y): Lubang => ({ a: y + v - 0.95, b: y + v + 0.95, z0: -3 + (y + v) * 0.085, z1: -0.62 + (y + v) * 0.085, d: 0.15, pintu: jingga, kusen: { cat: kusen, kolom: 2 } }))].sort((p, q) => p.a - q.a))
      for (const y of [4.6, 11, 17.2]) t.rinci.kotak(y - 0.6, -0.16, 2.62, y + 0.6, -0.06, 2.7, { b: B.polos, w: 0xf0eee6, k: 0.1, e: 0.7 }, "")
    })
  }
  t.naungi(null)
  const atap = sirap(0x7c7976, 0.42)
  atapHaluan(t, { R: 22.4, zr: 27.0, naik: 0.45, K: [21.0, 4.35], P: [23.1, 6.6, 20.0], E: [28.4, 11.85, ze], tonjol: [24.3, 12.95], panel: { u: [[-16.6, -5.0], [5.0, 16.7]], atas: 3.25, bawah: 7.55, naik: 1.45 }, atap, haluan: sirap(0xa08478, 0.3), jurai, garis, lebarJurai: 0.36, dinding: [25.4, 9.1] })
}

/** Labtek IX A (Perencanaan Wilayah dan Kota): enam lantai, atap lebih ramping berpelisir krem, dan muka barat berkolom batu dua lantai. */
export function labtekA(t: Tukang) {
  const a = seeded(1907), cx = 105.7, cy = -38.6, U = 25.4, V = 8.6, ze = 19.75
  t.di(cx, cy)
  const jurai: Cat = { b: B.polos, w: 0xe3d3a0, k: 0.35, r: 1 }, rokTepi = [[16.75 + 0.75, 16.0, 12.3], [13.4 + 0.9, 12.65, 12.5], [10.05 + 0.9, 9.3, 12.9]] as const
  const eaves: Array<TeritisCincin> = [{ ring: persegi(-27.7, 27.7, -9.6, 9.6), z: ze - 0.4, naik: 0.3 }, ...rokTepi.flatMap(([, z0, vv]): Array<TeritisCincin> => [{ ring: persegi(-25.6, 25.6, -vv, vv), z: z0 - 0.15, naik: 0.42 }, { ring: persegi(-28.4, 28.4, -10.4, 10.4), z: z0 - 0.15, naik: 0.5 }]), { ring: persegi(-26.4, U, -10.2, 10.2), z: 2.7, naik: 0 }]
  t.naungi(naunganCincin(cx, cy, 0, t.alas, eaves))
  const ring: Array<Xy> = [[-U, -V], [U, -V], [U, V], [-U, V]], keramik: Cat = { b: B.keramik, w: 0x8d867b, k: 0.5 }, ceruk = 5.7, Vc = 6.2, sudut = [[2.0, 0.95], [2.1, 1.0], [3.4, 1.6]] as const
  t.tiapSisi(ring, (L, i) => {
    const panjang = i % 2 === 0, barat = i === 3, m = panjang ? 7 : 3, s = L / m, p0 = i === 0 ? ceruk : barat ? V - Vc : 0, p1 = i === 2 ? L - ceruk : barat ? L - V + Vc : L
    t.dinding(0, L, 16.75, ze + 0.32, panjang ? cokelat : putih, pitaJendela(t, L, 16.75, s, a, { ambang: 1.05, atas: 2.5, d: 0.2, pejal: panjang ? 0 : 1 }))
    for (const z of [13.4, 10.05]) t.dinding(p0, p1, z, z + 3.37, krem, pitaJendela(t, L, z, s, a, { ambang: 0.95, atas: 2.5, pejal: panjang ? 0.28 : 0.5, x0: p0 + 0.3, x1: p1 - 0.3 }))
    for (const [k, [z1, z0, vv]] of rokTepi.entries()) {
      const w = panjang ? vv - V : 3.0, atas = k < 2
      if (panjang) rok(t, i === 0 && atas ? ceruk - 3 : -0.2, i === 2 && atas ? L - ceruk + 3 : L + 0.2, w, z1, z0)
      else if (barat) rok(t, atas ? 0.2 : -1.8, atas ? L - 0.2 : L + 1.8, w, z1, z0)
      else rok(t, -sudut[k]![1], L + sudut[k]![1], sudut[k]![0], z1, z0, 0, rokAtas, sudut[k]![1], sudut[k]![1])
      // the corner strip on the long side: it meets the eastern skirt on the hip
      if (panjang) { const [su, sv] = sudut[k]!; if (i === 0) rok(t, L - 4.4, L + su, sv, z1, z0, 0, rokAtas, 0, su); else rok(t, -su, 4.4, sv, z1, z0, 0, rokAtas, su, 0) }
    }
    if (barat) return
    if (panjang) {
      // stepped-out piers carry the skirts; between them deep window bays on three storeys
      const x = { x0: p0 + 0.3, x1: p1 - 0.3 }
      t.dinding(p0, p1, T, 10.07, krem, [...pitaJendela(t, L, T, s, a, { ambang: 0.95, atas: 2.6, d: 0.45, pejal: 0.12, ...x }), ...pitaJendela(t, L, 6.7, s, a, { ambang: 0.95, atas: 2.45, d: 0.45, pejal: 0.12, ...x })])
      t.dinding(p0, p1, -0.6, T + 0.02, kremTeduh, t.jajar(p0 + 0.5, p1 - 0.5, s / 2, 2.6, (x, y, q) => ({ a: x, b: y, z0: q % 4 === 2 ? 0 : 0.95, z1: 2.5, d: 0.2, ...(q % 4 === 2 ? { pintu: cokelat } : { kaca }), kusen: { cat: kusen, l: 0.08, b: 0.05, kolom: 3, baris: [0.68] }, lt: 0 })))
      for (let q = i === 0 ? 1 : 0; q <= (i === 2 ? m - 1 : m); q++) { const x = Math.min(p1 - 0.5, Math.max(p0 + 0.5, q * s)); t.kulit.kotak(x - 0.24, -1.35, 2.9, x + 0.24, 0, 9.6, krem, "nk"); kolom(t, x, -1.0, -0.6, 2.92, 0.52); t.kulit.kotak(x - 0.24, -1.85, 8.2, x + 0.24, -1.35, 9.2, krem, "n") }
      for (const z of [T, 6.7]) t.kulit.kotak(p0, -0.95, z - 0.42, p1, 0, z - 0.05, putih, "n")
      for (let q = 0; q < 6; q++) t.ac(p0 + 1.5 + a() * (p1 - p0 - 3), a() < 0.5 ? T + 0.1 : 6.8, -0.1, false)
      t.kulit.kotak(p0, -0.05, -0.7, p1, 0, 0.75, { b: B.batukali, w: 0x7d766b, k: 0.45 }, "nk")
      return
    }
    t.dinding(0, L, 6.7, 10.07, krem, pitaJendela(t, L, 6.7, s, a, { ambang: 0.95, atas: 2.45, pejal: 0.5 })); t.dinding(0, L, T, 6.72, krem, pitaJendela(t, L, T, s, a, { ambang: 0.95, atas: 2.5, pejal: 0.3 }))
    t.dinding(0, L, -0.6, T + 0.02, kremTeduh, [{ a: 2, b: 4.2, z0: 0, z1: 2.3, d: 0.2, pintu: cokelat, kusen: { cat: kusen, kolom: 2, baris: [0.82] } }, { a: 7, b: 13, z0: 0.95, z1: 2.5, d: 0.2, kaca, kusen: { cat: kusen, kolom: 5, baris: [0.66] }, lt: 0 }]); t.kulit.kotak(0, -0.05, -0.7, L, 0, 0.75, { b: B.batukali, w: 0x7d766b, k: 0.45 }, "nk")
  })
  // the notches: return walls, and the underside of the top storey that spans them
  for (const s of [-1, 1] as const) {
    t.dalam(s < 0 ? -U : -U + ceruk, s * Vc, s < 0 ? 0 : Math.PI, 0, () => t.dinding(0, ceruk, 10.05, 16.77, krem, lubangKecil(1.2, 15.4, 4)))
    t.dalam(-U + ceruk, s < 0 ? -Vc : V, -Math.PI / 2, 0, () => t.dinding(0, V - Vc, 10.05, 16.77, krem)); t.kulit.kotak(-U, s < 0 ? -V : Vc, 16.7, -U + ceruk, s < 0 ? -Vc : V, 16.76, langitPutih, "a"); t.kulit.poligon(s < 0 ? persegi(-U, -U + ceruk, -V, -Vc) : persegi(-U, -U + ceruk, Vc, V), 10.02, { b: B.dak, w: 0x8d867b, k: 0.6 })
  }
  for (const s of [-1, 1]) t.kulit.kotak(s < 0 ? -U - 1.5 : U, -V - 0.25, 17.62, s < 0 ? -U : U + 1.5, V + 0.25, ze + 0.1, putih, s < 0 ? "t" : "b")
  mukaBarat(t, a, keramik)
  t.naungi(null)
  atapHaluan(t, { R: 20.4, zr: 28.35, naik: 0.35, K: [19.7, 1.55], P: [22.2, 4.05, 23.55], E: [27.7, 9.6, ze], panel: { u: [[-15.1, -3.4], [3.1, 15.1]], atas: 2.4, bawah: 4.85, naik: 0.62 }, atap: sirap(0x7a7773, 0.42), haluan: sirap(0x94887c, 0.3), jurai, garis: jurai, lebarJurai: 0.62, dinding: [U - 0.4, V - 0.3] })
}

/** Muka barat Labtek IX A: serambi dasar yang teduh, teras lantai satu berterali pipa, pita krem bertulisan, dan kolom batu besar yang berdiri di depan tepi terasnya. */
function mukaBarat(t: Tukang, a: () => number, keramik: Cat) {
  // frame of the west side: x from north to south, −y towards the road; 0 = the line x 81 of the map
  t.dalam(-24.7, 11.4, -Math.PI / 2, 0, () => {
    const L = 24.1, dalam = 4.6, tepi = -1.1, besar = [0.8, 6.3, 11.8, 17.3, 22.8], y0 = -1.0
    // ground floor: recessed dark walls, a roller shutter, a double door
    t.dinding(0, L - 2, 0, 2.8, kremTeduh, [{ a: 1.2, b: 4.4, z0: 0.95, z1: 2.4, d: 0.2, kaca, kusen: { cat: kusen, kolom: 3, baris: [0.66] }, lt: 0 }, { a: 6.6, b: 9.0, z0: 0, z1: 2.4, d: 0.2, pintu: cokelat, kusen: { cat: kusen, kolom: 2, baris: [0.8] } }, { a: 11.2, b: 15.6, z0: 0, z1: 2.45, d: 0.1, pintu: { b: B.seng, w: 0x5b5a66, k: 0.3 } }, { a: 17.2, b: 19.6, z0: 0, z1: 2.4, d: 0.25, kaca: { ...kaca, nyala: 0.7 }, kusen: { cat: kusen, kolom: 2, baris: [0.72] }, lt: 0 }], dalam)
    t.rinci.kotak(19.75, dalam - 0.03, 0.9, 20.5, dalam - 0.01, 2.0, { b: B.polos, w: 0x8fc6d8, r: 0.6 }, "n")
    for (const x of [1.8, 7.5, 13.16, 18.86, 24.6]) kolom(t, x, -0.45, -0.2, 2.8, 0.47)
    // the slab with its white edge; the railing runs between the great columns
    t.pelat([[-0.6, tepi], [L + 2, tepi], [L + 2, dalam + 5], [-0.6, dalam + 5]], 2.79, 3.22, keramik, putih, langitPutih); t.kulit.kotak(-0.6, tepi - 0.02, 2.77, L + 2, tepi + 0.12, 3.27, putih, "")
    for (let k = -1; k < besar.length; k++) { const x0 = k < 0 ? -0.5 : besar[k]! + 0.68, x1 = k + 1 < besar.length ? besar[k + 1]! - 0.68 : L + 1.9; if (x1 - x0 > 0.6) t.terali([x0, tepi + 0.06, 3.27], [x1, tepi + 0.06, 3.27], 0.74, pipaPutih, 3, 1.4, 0.021) }
    t.panggung([[-0.6, tepi], [L + 2, tepi], [L + 2, dalam + 5], [-0.6, dalam + 5]], 3.22, 0x8d867b)
    t.dinding(0, L - 2.4, 3.22, 6.72, krem, [{ a: 2.2, b: 5.2, z0: 3.22, z1: 5.6, d: 0.2, kaca: { ...kaca, nyala: 0.6 }, kusen: { cat: kusen, kolom: 3, baris: [0.8] }, lt: T }, { a: 7.6, b: 13.4, z0: 4.2, z1: 5.7, d: 0.2, kaca, kusen: { cat: kusen, kolom: 5, baris: [0.62] }, lt: T }, { a: 15.8, b: 17.0, z0: 3.22, z1: 5.5, d: 0.2, pintu: { b: B.papan, w: 0x6b4a34, k: 0.2 } }], dalam + 0.6)
    for (let k = 0; k < 4; k++) { const x = 2.4 + k * 5, y = 1.1; t.rinci.kotak(x, y, 3.92, x + 1.7, y + 0.75, 3.97, { b: B.kayu, w: 0x7a4632, k: 0.2 }, ""); for (const e of [0.12, 1.46]) t.rinci.kotak(x + e, y + 0.1, 3.22, x + e + 0.08, y + 0.65, 3.92, besiTua, "ak"); for (const v of [-0.42, 0.88]) { t.rinci.kotak(x, y + v, 3.62, x + 1.7, y + v + 0.28, 3.66, { b: B.kayu, w: 0x7a4632, k: 0.2 }, ""); for (const e of [0.12, 1.46]) t.rinci.kotak(x + e, y + v + 0.05, 3.22, x + e + 0.08, y + v + 0.23, 3.62, besiTua, "ak") } }
    // two-storey stone columns in front of the slab: a thin cap, a cream pier with an ear on either side, and the band they carry
    for (const x of besar) {
      t.kolomBatu(x, -0.8, -0.2, 5.3, 0.76, 0.65, 0x77726a, 1.7); t.kulit.silinder(x, -0.8, 5.28, 5.4, 0.7, 0.7, 20, { b: B.plester, w: 0x8d877c, k: 0.6 })
      t.kulit.kotak(x - 0.42, y0 - 0.3, 5.4, x + 0.42, y0 + 0.02, 7.1, krem, "nk"); for (const s of [-1, 1]) t.kulit.kotak(x + s * 0.62 - 0.14, y0 - 0.26, 5.62, x + s * 0.62 + 0.14, y0, 6.12, krem, "n")
    }
    t.dinding(-0.2, L - 1.4, 5.15, 8.9, krem, [...[6.7, 12.2, 17.75].map((x): Lubang => ({ a: x, b: x + 1.35, z0: 6.7, z1: 7.8, d: 0.55, kaca, kusen: { cat: kusen, kolom: 2, baris: [0.6] }, lt: 6.7 })), ...lubangKecil(1.6, 8.25, 5), ...lubangKecil(19.4, 8.25, 5)], y0)
    t.kulit.kotak(-0.2, y0, 5.12, L - 1.4, dalam + 0.6, 5.2, langitPutih, "a"); t.kulit.kotak(-0.25, y0 - 0.06, 5.1, L - 1.35, y0, 5.42, krem, "n"); t.dalam(L - 1.4, y0, Math.PI / 2, 0, () => t.dinding(0, 6, 5.15, 8.9, krem)); t.dalam(-0.2, dalam + 1, -Math.PI / 2, 0, () => t.dinding(0, 6, 5.15, 8.9, krem)); t.kulit.kotak(-0.2, y0, 8.88, L - 1.4, dalam + 1, 8.92, krem, "k")
    const huruf: Cat = { b: B.polos, w: 0x6e5c3c, m: 0.3, r: 0.7 }, pipa: Cat = { b: B.polos, w: 0x3a3735, r: 0.8, k: 0.3 }
    tulis(t.kulit, "PERENCANAAN", 20.65, 7.48, 0.25, huruf, { font: "serif", rata: "tengah", tebal: 0.05, y: y0, renggang: 0.04 }); tulis(t.kulit, "WILAYAH & KOTA", 20.65, 6.86, 0.25, huruf, { font: "serif", rata: "tengah", tebal: 0.05, y: y0, renggang: 0.04 })
    for (const x of [0.2, 16.5]) t.talang(x, 0, 8.8, y0, pipa)
    // the gutter pipe by the last pier, down behind the column; the conduits in the recess before the bridge
    t.kulit.pipa([[22.25, y0 - 0.08, 8.8], [22.25, y0 - 0.08, 6.9], [23.35, y0 - 0.34, 6.3], [23.5, y0 + 0.1, 5.2], [23.5, y0 + 0.1, 0]], 0.05, 8, pipa); t.kulit.pipa([[21.9, 1.42, 3.22], [21.9, 1.42, 6.3], [24.4, 1.42, 6.42]], 0.05, 6, pipa)
    void a
  })
}
const besiTua: Cat = { b: B.polos, w: 0x35383c, k: 0.2, r: 0.8, m: 0.2 }

/** Jembatan SAPPK: ruang berkaca hitam di atas dua belas kolom batu, balok krem bertulisan, dan atap limas bertanduk. */
export function jembatanSappk(t: Tukang) {
  t.di(0, 0)
  const x0 = 81.2, x1 = 94.6, yU = -51.8, yS = -63.5, zl = 3.99, zk = 6.66, zb = 3.15
  t.naungi(naunganCincin(0, 0, 0, t.alas, [{ ring: persegi(x0 - 0.5, x1 + 0.5, yS - 0.4, yU + 0.4), z: zb, naik: 0 }, { ring: persegi(77.3, 98.3, -66, -49.7), z: 7.1, naik: 0.24 }]))
  for (const x of [80.95, 87.6, 94.1]) for (const y of [-54.2, -62.8]) kolom(t, x + 0.1, y, -0.3, zb, 0.56)
  // floor slab with its ribs, and the deep cream beam round it
  t.pelat([[x0, yS], [x1, yS], [x1, yU], [x0, yU]], zb + 0.22, 3.4, { b: B.papan, w: 0x9a7a55, k: 0.15 }, krem, langitPutih)
  for (let y = yS + 1.3; y < yU; y += 1.45) t.kulit.kotak(x0 + 0.1, y - 0.1, zb + 0.02, x1 - 0.1, y + 0.1, zb + 0.24, langitPutih, "a"); for (const x of [87.6]) t.kulit.kotak(x - 0.2, yS + 0.1, zb, x + 0.2, yU - 0.1, zb + 0.24, langitPutih, "a")
  const huruf: Cat = { b: B.polos, w: 0x9c8b52, m: 0.4, r: 0.6 }, ring: Array<Xy> = [[x0, yU], [x0, yS], [x1, yS], [x1, yU]]
  t.tiapSisi(ring, (L, i) => {
    const kacaan = i !== 3, n = Math.round(L / 1.17)
    t.kulit.kotak(-0.12, -0.12, zb, L + 0.12, 0.12, zl, krem, "")
    if (kacaan) {
      t.lembarKaca(0, L, zl, zk, kacaCermin, 0.02, 3.4); t.kusen(0, L, zl, zk, { cat: kusen, l: 0.1, b: 0.06, kolom: n, baris: [0.375] }, 0.02)
      // three of the upper panes stand open
      if (i === 0) for (const k of [1, 4, 7]) { const a = (k * L) / n + 0.05, b = ((k + 1) * L) / n - 0.05, z = zl + (zk - zl) * 0.4, p = 0.42; t.kulit.balok([a, -p, z], [b, -p, z], 0.06, 0.07, { b: B.polos, w: 0xb7a58a, r: 0.7 }, true); for (const x of [a, b]) t.kulit.balok([x, -0.02, zk - 0.1], [x, -p, z], 0.05, 0.05, kusen, true); hadap(t.kulit, [[a, -p, z], [b, -p, z], [b, -0.03, zk - 0.1], [a, -0.03, zk - 0.1]], { b: B.polos, w: 0x40504c, r: 0.12, m: 0.55 }, 0, -1, 0); hadap(t.kulit, [[a, -p + 0.01, z], [b, -p + 0.01, z], [b, -0.02, zk - 0.1], [a, -0.02, zk - 0.1]], { b: B.polos, w: 0x2e3835, r: 0.3, m: 0.4 }, 0, 1, 0) }
    } else t.dinding(0, L, zl, zk, krem, [{ a: 3, b: 4.2, z0: zl, z1: zl + 2.2, d: 0.15, pintu: cokelat }])
    t.dinding(-0.1, L + 0.1, zk, 7.95, krem, [], -0.1); t.kulit.kotak(-0.16, -0.2, zk + 0.02, L + 0.16, -0.1, zk + 0.72, krem, "n")
    for (const x of [0.75, L - 0.75]) { siku(t, x, -0.12, zb + 0.05, krem, 0.9); t.kulit.kotak(x - 0.24, -0.34, zk - 0.02, x + 0.24, -0.2, zk + 0.2, krem, "n") }
    if (i === 0) tulis(t.kulit, "SAPPK", 9.15, zb + 0.2, 0.4, huruf, { font: "serif", rata: "tengah", tebal: 0.07, y: -0.12, renggang: 0.1 })
  })
  // link along the south side towards the art faculty: slab, railing, gutter posts
  t.pelat([[80.6, -68.6], [95, -68.6], [95, yS - 0.12], [80.6, yS - 0.12]], 2.9, 3.35, { b: B.keramik, w: 0x8d867b, k: 0.5 }, krem, langitPutih); t.panggung([[80.6, -68.6], [95, -68.6], [95, yS - 0.12], [80.6, yS - 0.12]], 3.35, 0x8d867b)
  t.terali([80.7, -68.5, 3.35], [80.7, yS - 0.2, 3.35], 1.0, pipaPutih, 4, 1.3, 0.028); t.terali([94.9, yS - 0.2, 3.35], [94.9, -68.5, 3.35], 1.0, pipaPutih, 4, 1.3, 0.028)
  for (const x of [81.4, 94.2]) t.kulit.kotak(x - 0.16, -66.0, 0 - 0.3, x + 0.16, -65.7, 7.4, krem, "ak")
  t.naungi(null)
  t.dalam(87.8, -57.85, 0, 0, () => {
    const atap = sirap(0x7b706b, 0.45), jurai: Cat = { b: B.polos, w: 0xb58d86, k: 0.45, r: 1 }
    atapHaluan(t, { R: 4.6, zr: 14.75, naik: 0.45, K: [4.7, 1.55], P: [5.2, 3.05, 10.75], E: [10.5, 8.15, 7.55], atap, haluan: sirap(0xa08478, 0.3), jurai, garis: jurai, lebarJurai: 0.36, dinding: [6.6, 5.7] })
  })
  // flat strip with a white rim between this roof and the art faculty
  t.pelat([[88, -68.2], [96.6, -68.2], [96.6, -66], [88, -66]], 6.5, 6.75, { b: B.dak, w: 0x7e786c, k: 0.7 }, putih, putih); t.kulit.kotak(88, -68.35, 6.6, 96.75, -68.15, 7.0, putih, ""); t.kulit.kotak(96.55, -68.2, 6.6, 96.75, -65.6, 7.0, putih, "")
}

/** Balai pilotis Geodesi di antara IX B dan IX C: atap limas di atas kolom-kolom batu setinggi dua lantai, terbuka di bawahnya. */
export function pilotisGeodesi(t: Tukang) {
  t.di(185.6, -57.3)
  const X = 9.7, Y = 5.3, zl = 0.08, atas = 7.2
  t.naungi(naunganCincin(185.6, -57.3, 0, t.alas, [{ ring: persegi(-X, X, -Y, Y), z: atas, naik: 0.25 }]))
  t.pelat([[-X + 0.3, -Y], [X - 0.2, -Y], [X - 0.2, Y], [-X + 0.3, Y]], -0.6, zl, { b: B.keramik, w: 0x8d867b, k: 0.5 }, { b: B.batukali, w: 0x7d766b, k: 0.45 }, null)
  for (const x of [-7.6, 0, 7.6]) for (const y of [-3.6, 3.6]) { kolom(t, x, y, -0.4, atas - 0.6, 0.5); t.kulit.kotak(x - 0.2, y - 0.2, atas - 0.62, x + 0.2, y + 0.2, atas + 0.3, krem, "ak") }
  for (const y of [-3.6, 3.6]) t.kulit.kotak(-8.4, y - 0.17, atas - 0.62, 8.4, y + 0.17, atas - 0.05, krem, ""); for (const x of [-7.6, 0, 7.6]) t.kulit.kotak(x - 0.15, -3.6, atas - 0.55, x + 0.15, 3.6, atas - 0.1, krem, "")
  // the white gutter beam on the road side, deeper in its southern half
  t.kulit.kotak(X - 0.12, -Y - 1.8, atas - 0.55, X + 0.18, 0.4, atas + 0.55, putih, ""); t.kulit.kotak(X - 0.12, 0.4, atas, X + 0.18, Y, atas + 0.45, putih, "")
  for (const [x, y] of [[-5, 0], [-1.6, -1.4], [2.6, 1.2]] as const) { t.rinci.kotak(x - 0.9, y - 0.22, zl + 0.42, x + 0.9, y + 0.22, zl + 0.47, { b: B.kayu, w: 0x7a4632, k: 0.2 }, ""); for (const e of [-0.7, 0.62]) t.rinci.kotak(x + e, y - 0.18, zl, x + e + 0.08, y + 0.18, zl + 0.42, besiTua, "ak") }
  t.naungi(null)
  const jurai: Cat = { b: B.polos, w: 0xb4756a, k: 0.45, r: 1 }
  atapHaluan(t, { R: 4.4, zr: atas + 5.6, naik: 0.35, K: [4.5, 1.3], P: [5.3, 2.7, atas + 2.55], E: [X, Y, atas + 0.35], atap: sirap(0x6d5a50, 0.5), haluan: sirap(0x8b6d5e, 0.35), jurai, garis: jurai, lebarJurai: 0.36, dinding: [8.4, 4] })
}
