/**
 * Pembangun umum gedung kampus Unpad: badannya dari tapak sebenarnya, mukanya menurut jenis (muka.ts), atapnya menurut
 * citra udara (atap.ts). Gedung yang perlu lebih dari ini punya pembangun sendiri di tokoh.ts dan fkg.ts.
 */
import { OSM_CAMPUS } from "../../data/osm.ts"
import type { Building } from "../../campus.ts"
import { insetRing, seeded, toSegment } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { atapCincin, atapLengkung, joglo, kerucut, pelanaDenah, type GayaAtap } from "./atap.ts"
import { batuGelap, kacaBiru, pintuMasuk, plester, rias, tingkat, type GayaPintu, type Muka, type Rias } from "./muka.ts"
import { B, type Cat, type Tukang, type V3 } from "./tukang.ts"
import { atapDatar, bingkai, dakBeton, isiAtap, kompas, kotakRing, kusenHitam, kusenPutih, tiraiKaca, type Bingkai, type Kompas } from "./unsur.ts"
import { sirap, sunda } from "./sunda.ts"
import { WARNA_ATAP } from "./warna-atap.ts"

/** Kotak dalam pecahan setengah ukuran gedung: x ke timur, y ke utara, −1…1. */
export type Petak = readonly [number, number, number, number]
export type Atap = "joglo" | "limas" | "datar" | "seng" | "kerucut" | "polos"
  | { readonly puncak: Petak; readonly naik?: number; readonly kedua?: Petak }
  | { readonly lengkung: "x" | "y"; readonly naik: number }
  | { readonly cincin: number }
  /** Pelana yang mengikuti tapaknya, dan bagian lereng dalamnya yang berlembar terang. */
  | { readonly pelana: number; readonly panel?: readonly [number, number] }
export interface Bagian {
  /** Kosong: seluruh tapaknya. */
  readonly p?: Petak
  readonly n?: number
  readonly muka?: Muka | Partial<Record<Kompas, Muka>>
  readonly r?: Rias
  readonly atap?: Atap
  readonly warna?: number
}
export interface Resep {
  readonly bagian?: ReadonlyArray<Bagian>
  readonly atap?: Atap
  /** Muka sisi panjang dan sisi ujungnya, atau menurut mata angin. */
  readonly muka?: readonly [Muka, Muka] | Partial<Record<Kompas, Muka>>
  readonly r?: Rias
  readonly n?: number
  readonly nama?: string
  /** Sisi pintunya; bawaannya yang terdekat ke jalan. false: tanpa serambi masuk. */
  readonly pintu?: Kompas | false
  readonly gaya?: GayaPintu
  readonly geser?: number
  readonly lebar?: number
  readonly warna?: number
  /** Bingkai kelabu berkaca gelap di tengah satu muka, setinggi gedungnya. */
  readonly kaca?: { readonly sisi: Kompas; readonly bagian: number; readonly lebar: number }
}

const terang = (w: number) => ((w >> 16) & 255) * 0.3 + ((w >> 8) & 255) * 0.59 + (w & 255) * 0.11
export const gayaAtap = (w: number, o: Partial<GayaAtap> = {}): GayaAtap => ({ cat: { b: B.genteng, w, k: 0.55, r: 1 }, lis: { b: B.papan, w: 0x5b4b41, k: 0.35 }, ...o })
export const seng = (w: number): Cat => ({ b: B.spandek, w, k: 0.5, r: 0.8, m: 0.15 })

/** Rias gedung dari rupanya (data/looks.ts); gedung yang fotonya tak ada bergiliran memakai krem, putih dan pastel kampus. */
export function riasDari(b: Building): Rias {
  const l = b.look, w = l?.wall?.[0] ?? [0xe9e0c8, 0xeae7de, 0xe6d9c6, 0xdfe0da][b.id % 4]!, aksen = l?.floorBand ?? l?.band ?? [0xb9704f, 0x8e9497, 0xc9b48f, 0x7f8f98][(b.id >> 2) % 4]!
  const bata = (w >> 16) > 0x98 && ((w >> 8) & 255) < 0x80
  return rias(w, aksen, { bata, kaki: b.id % 3 === 0 ? { b: B.batualam, w: 0x7d7a72, k: 0.5 } : batuGelap, tiang: bata ? 0xcfccc4 : l?.floorBand ? w : aksen, kusen: b.id % 5 === 0 ? kusenPutih : kusenHitam, kaca: l?.glassStrip ? kacaBiru : { w: 0x5d6a72, tirai: 0.2, nyala: 0.4, lantai: 3.8 } })
}

const JALAN = OSM_CAMPUS.roads.filter((r) => /service|residential|secondary|primary|living|unclassified/.test(r.k)).flatMap((r) => r.p.slice(1).map((q, i) => [r.p[i]!, q] as const))
/** Sisi gedung yang paling dekat ke jalan. */
export function sisiJalan(t: Tukang, f: Bingkai): Kompas {
  let pilih: Kompas = "s", terbaik = Infinity
  for (const [k, x, y, L] of [["s", 0, -f.ny, f.ex], ["t", f.ex, 0, f.ny], ["n", 0, f.ny, f.ex], ["b", -f.ex, 0, f.ny]] as const) {
    const [X, Y] = t.kulit.peta(x, y)
    let d = Infinity
    for (const [a, b] of JALAN) if (Math.abs(a[0] - X) < 90 && Math.abs(a[1] - Y) < 90) d = Math.min(d, toSegment(X, Y, a, b).distance)
    // the long side wins when both face a road
    const n = d - (L >= Math.max(f.ex, f.ny) - 0.1 ? 5 : 0)
    if (n < terbaik) { terbaik = n; pilih = k }
  }
  return pilih
}

const kotakDari = (f: Bingkai, [a, b, c, d]: Petak): ReadonlyArray<Xy> => kotakRing(a * f.ex, b * f.ny, c * f.ex, d * f.ny)

/** Atap datar bertembok tepi dengan lis menonjol, dan limas kecil di atas ruang tangga dan mesinnya. */
export function atapPuncak(t: Tukang, f: Bingkai, ring: ReadonlyArray<Xy>, z: number, r: Rias, g: GayaAtap, a: () => number, o: { puncak: Petak; naik?: number; kedua?: Petak }) {
  t.pelat(insetRing(ring, -0.55), z - 0.12, z + 0.14, r.aksen, r.aksen, r.dinding)
  atapDatar(t, ring, z + 0.22, 0.95, dakBeton, r.dinding)
  const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1])
  isiAtap(t, Math.min(...xs) + 1, Math.min(...ys) + 1, Math.max(...xs) - 1, Math.max(...ys) - 1, z + 0.24, a, { toren: 1, ac: 4, antena: 1 })
  for (const p of o.kedua ? [o.puncak, o.kedua] : [o.puncak]) {
    const [x0, y0, x1, y1] = [p[0] * f.ex, p[1] * f.ny, p[2] * f.ex, p[3] * f.ny], h = o.naik ?? 3
    t.tiapSisi(kotakRing(x0, y0, x1, y1), (L) => t.dinding(0, L, z, z + h, r.dinding, t.jajar(0.6, L - 0.6, 3, 1.1, (q, s) => ({ a: q, b: s, z0: z + h - 1.35, z1: z + h - 0.5, d: 0.12, kaca: r.kaca }))))
    joglo(t, x0, y0, x1, y1, z + h, { ...g, w: 1.3 })
  }
}

/** Badan satu bagian gedung: muka-mukanya tingkat demi tingkat. */
export function badan(t: Tukang, ring: ReadonlyArray<Xy>, n: number, H: number, r: Rias, muka: (s: Kompas, L: number) => Muka, a: () => number, pintu: { sisi: Kompas; x: number } | null = null, dari = 0) {
  // the door sits on the longest wall that faces that way
  let sasaran = -1, L0 = 0
  if (pintu) for (let i = 0; i < ring.length; i++) { const p = ring[i]!, q = ring[(i + 1) % ring.length]!, L = Math.hypot(q[0] - p[0], q[1] - p[1]); if (kompas(p, q) === pintu.sisi && L > L0) { L0 = L; sasaran = i } }
  t.tiapSisi(ring, (L, i) => {
    if (L < 0.05) return
    const s = kompas(ring[i]!, ring[(i + 1) % ring.length]!), m = L < 2.6 ? "polos" : muka(s, L)
    for (let k = 0; k < n; k++) tingkat(t, L, m, r, { z: dari + k * H, H, i: k + (dari > 0 ? 1 : 0), n: n + (dari > 0 ? 1 : 0), a, pintu: i === sasaran ? L / 2 + pintu!.x * L / 2 : null })
  })
  return { sasaran, L: L0 }
}

function pasangAtap(t: Tukang, f: Bingkai, ring: ReadonlyArray<Xy>, z: number, r: Rias, jenis: Atap, w: number, a: () => number) {
  const xs = ring.map((p) => p[0]), ys = ring.map((p) => p[1]), x0 = Math.min(...xs), x1 = Math.max(...xs), y0 = Math.min(...ys), y1 = Math.max(...ys), g = gayaAtap(w)
  if (jenis === "polos") return
  // the campus's own shingle roofs with their little gables; small ones stay plain hips
  if (jenis === "joglo" && Math.min(x1 - x0, y1 - y0) > 7.5) { sunda(t, x0, y0, x1, y1, z, sirap(w)); return }
  if (jenis === "joglo" || jenis === "limas") { joglo(t, x0, y0, x1, y1, z, { ...g, rata: jenis === "limas", w: Math.min(1.7, 0.6 + Math.min(x1 - x0, y1 - y0) * 0.07) }); return }
  if (jenis === "kerucut") { kerucut(t, ring, z, Math.min(x1 - x0, y1 - y0) * 0.36, g); return }
  if (jenis === "seng") {
    // a low metal roof, falling to both sides of its ridge
    const c = seng(w), datar = x1 - x0 >= y1 - y0, naik = Math.min(x1 - x0, y1 - y0) * 0.09, o = 0.7, m = datar ? (y0 + y1) / 2 : (x0 + x1) / 2
    const A: ReadonlyArray<ReadonlyArray<V3>> = datar
      ? [[[x0 - o, y0 - o, z], [x1 + o, y0 - o, z], [x1 + o, m, z + naik], [x0 - o, m, z + naik]], [[x1 + o, y1 + o, z], [x0 - o, y1 + o, z], [x0 - o, m, z + naik], [x1 + o, m, z + naik]]]
      : [[[x1 + o, y0 - o, z], [x1 + o, y1 + o, z], [m, y1 + o, z + naik], [m, y0 - o, z + naik]], [[x0 - o, y1 + o, z], [x0 - o, y0 - o, z], [m, y0 - o, z + naik], [m, y1 + o, z + naik]]]
    for (const p of A) { t.kulit.bidang(p, c); t.kulit.bidang([...p].reverse().map(([x, y, h]): V3 => [x, y, h - 0.1]), { ...c, w: 0x8d8f8c }); t.kulit.balok(p[0]!, p[1]!, 0.12, 0.22, r.aksen, true); t.kulit.balok(p[1]!, p[2]!, 0.1, 0.2, r.aksen, true); t.kulit.balok(p[3]!, p[0]!, 0.1, 0.2, r.aksen, true) }
    for (const s of [0, 1]) { const p: ReadonlyArray<V3> = datar ? [[s ? x1 : x0, y0, z - 0.02], [s ? x1 : x0, y1, z - 0.02], [s ? x1 : x0, m, z + naik - 0.08]] : [[x0, s ? y1 : y0, z - 0.02], [x1, s ? y1 : y0, z - 0.02], [m, s ? y1 : y0, z + naik - 0.08]]; t.kulit.bidang(datar === (s === 1) ? p : [...p].reverse(), r.dinding) }
    return
  }
  if (jenis === "datar") {
    t.pelat(insetRing(ring, -0.35), z - 0.1, z + 0.1, r.aksen, r.aksen, r.dinding); atapDatar(t, ring, z + 0.18, 0.75, dakBeton, r.dinding)
    if ((x1 - x0) * (y1 - y0) > 90) isiAtap(t, x0 + 1, y0 + 1, x1 - 1, y1 - 1, z + 0.2, a, { toren: 1, ac: 3 })
    return
  }
  if ("lengkung" in jenis) { atapLengkung(t, x0, y0, x1, y1, z, jenis.naik, jenis.lengkung, seng(w), r.dinding); return }
  if ("puncak" in jenis) { atapPuncak(t, f, ring, z, r, g, a, jenis); return }
  if ("pelana" in jenis) { t.tembok(ring, z, z + 0.5, r.dinding); pelanaDenah(t, ring, z + 0.5, jenis.pelana, g, r.dinding, jenis.panel && { dari: jenis.panel[0], sampai: jenis.panel[1], cat: seng(0xe9ecec) }); return }
  const q = 1 - jenis.cincin
  atapCincin(t, [x0, y0, x1, y1], [x0 + ((x1 - x0) / 2) * q, y0 + ((y1 - y0) / 2) * q, x1 - ((x1 - x0) / 2) * q, y1 - ((y1 - y0) / 2) * q], z, g)
}

/** Bangunan kecil: pos jaga, gardu, kios, gudang. */
function pondok(t: Tukang, f: Bingkai, b: Building, w: number) {
  const j = t.kulit, x = f.ex - 0.35, y = f.ny - 0.35, h = 2.75, d = plester([0xe6dfcd, 0xd9dcd8, 0xe8e6de][b.id % 3]!)
  t.tiapSisi(kotakRing(-x, -y, x, y), (l, i) => {
    t.dinding(0, l, -1.5, h, d, l < 1.6 ? [] : i === 0 ? [{ a: l / 2 - 0.45, b: l / 2 + 0.45, z0: 0.02, z1: 2.1, d: 0.1, pintu: { b: B.papan, w: 0x5b4636, k: 0.4 } }] : t.jajar(0.4, l - 0.4, 2.8, 1.2, (p, q) => ({ a: p, b: q, z0: 1, z1: 2.1, d: 0.1, kaca: { w: 0x5d6a72, tirai: 0.3 }, kusen: { cat: kusenPutih, kolom: 2 }, lt: 0 })))
  })
  if (terang(w) > 150) { for (const s of [1, -1]) t.dalam(0, 0, s > 0 ? 0 : Math.PI, 0, () => { j.bidang([[-f.ex, -f.ny, h], [f.ex, -f.ny, h], [f.ex, 0, h + f.ny * 0.25], [-f.ex, 0, h + f.ny * 0.25]], seng(w)); j.balok([-f.ex, -f.ny, h - 0.05], [f.ex, -f.ny, h - 0.05], 0.06, 0.14, { b: B.polos, w: 0xd5d6d3 }); j.bidang([[f.ex - 0.35, -y, h], [f.ex - 0.35, y, h], [f.ex - 0.35, 0, h + f.ny * 0.24]], d) }) }
  else joglo(t, -x, -y, x, y, h, gayaAtap(w, { rata: true, w: 0.6 }))
}

/** Gedung tinggi: tiang sudut yang menonjol, dan di muka panjangnya selajur kaca di ruang tangga dari lantai dua sampai atap. */
function menara(t: Tukang, ring: ReadonlyArray<Xy>, z: number, H: number, r: Rias, panjang: (L: number, i: number) => boolean) {
  const j = t.kulit, kaca = r.kaca.w === kacaBiru.w ? kacaBiru : { w: 0x4b5a66, tirai: 0.05, nyala: 0.6, lantai: H }
  t.tiapSisi(ring, (L, i) => {
    if (L < 6) return
    for (const x of [0.6, L - 0.6]) j.kotak(x - 0.62, -0.56, -0.02, x + 0.62, 0, z + 1.1, r.dinding, "nk")
    if (!panjang(L, i)) return
    const n = L > 42 ? 2 : 1
    for (let k = 0; k < n; k++) {
      const x = n === 1 ? L / 2 : L * (k ? 0.74 : 0.26), w = 2.6
      j.kotak(x - w - 0.55, -0.62, H, x + w + 0.55, 0, z + 1.6, r.tiang, "n"); tiraiKaca(t, x - w, x + w, H + 0.7, z + 0.5, H, 1.3, H / 2, kaca, kusenHitam, -0.64)
    }
  })
}

export function ragam(t: Tukang, b: Building, resep: Resep = {}) {
  const f = bingkai(t, b), a = seeded(b.id % 1000003), w = resep.warna ?? WARNA_ATAP.get(b.id) ?? 0x6e5a4b
  if (b.area < 95 && !resep.bagian && !resep.atap) { pondok(t, f, b, w); return }
  const r = resep.r ?? riasDari(b), n = resep.n ?? b.levels, H = Math.min(4.2, (b.eave - b.base) / b.levels), panjangX = f.ex >= f.ny, siku = f.ring.length <= 4 || b.area > f.ex * f.ny * 4 * 0.93
  const bawaan: readonly [Muka, Muka] = n >= 5 ? ["jendela", "jendela"] : n === 1 ? ["pita", "ujung"] : ([["serambi", "ujung"], ["pita", "ujung"], ["jendela", "ujung"]] as const)[Math.floor(a() * 2.7)]!
  const pilih = (m: Resep["muka"] | Muka, s: Kompas): Muka => {
    if (typeof m === "string") return m
    if (m && !("0" in m)) { const q = (m as Partial<Record<Kompas, Muka>>)[s]; if (q) return q }
    const p = m && "0" in m ? m : bawaan, k = (s === "s" || s === "n") === panjangX ? p[0] : p[1]
    return k === "serambi" && !siku ? "pita" : k
  }
  const sisi = resep.pintu === false ? null : resep.pintu ?? sisiJalan(t, f), pintu = sisi ? { sisi, x: resep.geser ?? 0 } : null
  const bagian: ReadonlyArray<Bagian> = resep.bagian ?? [{}]
  let L = 0, ring0 = f.ring
  bagian.forEach((p, i) => {
    // parts are drawn as rectangles; a building in one part keeps its true outline
    const ring = p.p ? kotakDari(f, p.p) : siku && !resep.bagian ? kotakRing(-f.ex, -f.ny, f.ex, f.ny) : f.ring, R = p.r ?? r, m = p.n ?? n
    const d = badan(t, ring, m, H, R, (s) => pilih(p.muka ?? resep.muka, s), a, i === 0 ? pintu : null)
    if (i === 0) { L = d.L; ring0 = ring }
    if (m >= 7 && !(resep.kaca?.bagian === i)) menara(t, ring, m * H, H, R, (l, k) => { const g = pilih(p.muka ?? resep.muka, kompas(ring[k]!, ring[(k + 1) % ring.length]!)); return l > 19 && (g === "jendela" || g === "bingkai") })
    const q = resep.kaca
    if (q?.bagian === i) t.tiapSisi(ring, (l, k) => {
      if (kompas(ring[k]!, ring[(k + 1) % ring.length]!) !== q.sisi) return
      const x0 = l / 2 - q.lebar / 2, x1 = l / 2 + q.lebar / 2, z = m * H - 0.6
      t.kulit.kotak(x0, -1.1, H, x1, 0, z, { b: B.panel, w: 0xb6babc, k: 0.3 }, "n")
      for (const [p0, p1] of [[H + 1, (H + z) / 2 - 0.7], [(H + z) / 2 + 0.9, z - 1]] as const) tiraiKaca(t, x0 + 1.3, x1 - 1.3, p0, p1, H, 1.6, H / 2, { w: 0x3e4a54, tirai: 0.05, nyala: 0.6, lantai: 4 }, kusenHitam, -1.12)
    })
    pasangAtap(t, f, ring, m * H, R, p.atap ?? (resep.bagian ? "joglo" : resep.atap ?? (terang(w) > 165 ? "seng" : n >= 5 ? { puncak: [-0.62, -0.6, 0.62, 0.6] } : b.wings.length > 1 ? "polos" : "joglo")), p.warna ?? w, a)
  })
  // L, T and U shapes under one roof per wing
  if (!resep.bagian && !resep.atap && b.wings.length > 1 && n < 5 && terang(w) <= 165) {
    t.dalam(0, 0, 0, 0, () => {
      for (const q of b.wings) { t.di(q.cx, q.cy, q.angle); sunda(t, -q.length / 2, -q.width / 2, q.length / 2, q.width / 2, n * H, sirap(w)) }
    })
  }
  if (sisi && L > 6 && n * H > 3.6) {
    let pas = -1, L1 = 0
    for (let i = 0; i < ring0.length; i++) { const p = ring0[i]!, q = ring0[(i + 1) % ring0.length]!, l = Math.hypot(q[0] - p[0], q[1] - p[1]); if (kompas(p, q) === sisi && l > L1) { L1 = l; pas = i } }
    t.tiapSisi(ring0, (l, i) => { if (i === pas) pintuMasuk(t, l / 2 + (resep.geser ?? 0) * l / 2, r, { lebar: resep.lebar ?? Math.min(8.4, Math.max(4.6, l * 0.24)), gaya: resep.gaya ?? (["datar", "limas", "datar"] as const)[b.id % 3]!, ...(resep.nama ? { nama: resep.nama } : {}), atap: gayaAtap(terang(w) > 165 ? 0x7b6554 : w) }) })
  }
}
