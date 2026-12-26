/**
 * Kolam Indonesia Tenggelam ("Intel") di tengah Plaza Widya: dasar berubin pucat dengan peta Indonesia dari tegel hijau
 * dan ibu kota provinsi dari tegel merah, bibir granit abu-abu, dan cincin granit gelap mengilap yang rata dengan lantai.
 * Di cincin itu nama program studi terukir memancar ke arah gedungnya masing-masing (itb.ac.id, 23 November 2010).
 *
 * Letak peta, cincin dan jari-jarinya mengikuti foto. Tulisan di foto terlalu kecil untuk dibaca, jadi daftar namanya
 * disusun dari program studi yang ada saat cincin ini dibuat (2006/2007) dan gedung yang ditempatinya waktu itu.
 */
import type { Xy } from "../../types.ts"
import { B, type Cat } from "../gedung/tukang.ts"
import { lebarTulisan, tulis } from "../huruf.ts"
import type { Lahan } from "./lahan.ts"

const TAU = Math.PI * 2, RAD = Math.PI / 180
/** Pusat kolam di peta; jari-jari air, tepi luar bibir, tepi luar cincin nama. */
export const INTEL = { x: -3.1, y: 92.4, air: 5.52, bibir: 6.14, cincin: 8.45 } as const

/** Garis pantai Natural Earth 1:10 juta (domain publik) di atas kisi tegel: persegi x, y, lebar, tinggi, masing-masing dua angka basis 36. */
const KOLOM = 227, BARIS = 84, UBIN = 0.045
const DARAT = "0100010100010101020101050102010303020205050306060c03010c0b04010b0d04010e0e05010d040701010f07010c4c0701042u08090q060905010g09020b1s0902022t09011333090203070a04010i0a010c090b02010j0b010e460b01010a0c01010k0c020g330c01010m0d010g1j0d01010n0e010h1g0e01011w0e01012r0e020y330e010e030f02010o0f010h450f0101040g03010p0g010h340g010a4l0g0103060h01010q0h010i2q0h010w350h01024k0h01030a0i02010s0i020l2p0i010w4i0i01050r0j010i0u0j030o1z0j010h4h0j01051y0k010e350k01050x0l030p1x0l0107200l010e2e0l030o2o0l010t360l0104430l02024g0l01064l0l01040a0m0301100m010r210m010d2c0m020o2h0m010n2l0m030o370m0103420m01034j0m02030b0n0301120n010s180n01021a0n0102220n010i2i0n030m380n01023j0n0404410n0104430n01020c0o0301110o010q130o010s150o010t170o0102190o01021b0o0102230o010k260o060k390o01013i0o01033n0o05033u0o0203400o01034i0o01040d0p02011w0p0103240p020j3g0p02023s0p02023w0p04034f0p01014h0p01064j0p01020d0q0101140q010q3f0q010v4k0q0202160r01053e0r010u3g0r01013v0r01014m0r01010h0s02010l0s01011a0s01010g0t01011b0t01023d0t01014p0t01014u0t04020h0u01021a0u01031c0u01011x0u01023q0u01014e0u01024i0u01034y0u01010g0v01013n0v02014f0v02024v0v0201530v0509330w01013t0w03024j0w0101520w0108580w010i5j0w01013d0x010p3g0x010o3m0x02063q0x03024h0x01014k0x01014v0x02014z0x0304590x04075k0x02010i0y0203160y040k2u0y07013c0y010e3h0y01093o0y02043v0y01044w0y03025g0y01015l0y03011a0z010n2u0z06013l0z010e3q0z02013t0z02023w0z01034g0z01034r0z01015d0z01020k1001022u1005013i1003073q1001014f1001014h1002024x1002015v10010k0j1101011f1104031w1101012u110406411103024j1101015j1105015t11020i5w11020l1e120102211201013u12010140120101441206014r1204015d1201015m1204015r12020g5y12020n0m1301010t1301031b13020i3b1301083m13010a481301024s1302016013020v0n1401011h1403042y1401013n14010d54140401591401095b1402085o14030d6214020u1d15040g1k1501033o15010c571501095a1501065d1501085f1501095n15010c6415050t0o1602011l1601031q16030339160204531602025e1601075m16010a6916020k0p1702010v1702011p1701011t1701012u1703053k1701053p1702094j1705024p17030352170101551702030q1801020w1801011h180202251802012b1801034a1803044i1801044o1801024s1803035g1801075l1801082e1902012k190102491901024d1902034g1901014k1904014v1901035k1901070y1a02011h1a010c2n1a01012x1a01013a1a01013h1a01023j1a01014k1a02014w1a0102561a01035h1a03050z1b01014j1b01014u1b01012r1c01012w1c01013r1c01034e1c01013s1d03014z1d01013s1e02073m1f01013u1f01025i1f01013h1g01013p1g01013r1g01045q1h0101171i03013c1i01033o1i01020z1j0101181j02013p1j02013u1j0101191k01013h1k0101571k01025e1k02071b1l01021d1l01011g1l01012f1l0101551l02015d1l01061i1m01051n1m02083h1m01033z1m0101561m01015x1m01011h1n01041j1n04051p1n01081q1o04075g1o01011g1p01021u1p0107251p02095c1p01025z1p010a1e1q0201271q0308691q010c1v1r0a042a1r05072g1r06012s1r01016a1r010b1k1s03022f1s06012n1s01012u1s01013i1s01014l1s0101501s02012f1t01064z1t02021o1u01014b1u01024f1u01014x1u02015w1u03051r1v03011w1v09012g1v0803481v03014c1v01014y1v02015v1v0104221w0301481w01014a1w01014q1w02014y1w0101241x01012o1x0502331x03023t1x0103411x03024h1x02014n1x01014x1x01015u1x0102291y02012c1y03012g1y01012i1y06012t1y01012w1y0303311y0104361y05033f1y05033s1y01023u1y0701601y0101671y02012k1z04012q1z03012z1z0203321z02033c1z03013k1z06023r1z01023v1z02013z1z0101681z01012o2001012r2001012t2001012v200101342002013d2002013q2001012x210101342101013k210101412204013b2305033z2305023a2401013g2401043x2402043h2501033z2504013e2602013i2601023z2603013w2701023z2702013x2801013o2901013v2901013t2a0201"
/** Ibu kota ke-33 provinsi tahun 2007. */
const IBUKOTA = "00010i0b0q0y0v0q1a0o16111c181i130z1b1e1k1i1n1m1n1q1r241r231v2f1t2r1z2w1z3w271y0t2l142o19310v3c1i39163r1c3e0x3u0q430l4j1b4g0p5c0x6815"
const angka = (s: string, n: number) => Array.from({ length: s.length / (2 * n) }, (_, i) => Array.from({ length: n }, (_, k) => Number.parseInt(s.slice((i * n + k) * 2, (i * n + k) * 2 + 2), 36)))

/** Nama di cincin dan arah gedungnya dari kolam (derajat dari utara, searah jarum jam). */
const PRODI: ReadonlyArray<readonly [string, number]> = [
  ["Teknik Geologi", 43], ["Teknik Pertambangan", 45], ["Teknik Geofisika", 47], ["Teknik Perminyakan", 52], ["Kimia", 57], ["Farmasi", 70], ["Teknik Elektro", 111],
  ["Teknik Lingkungan", 126], ["Teknik Geodesi", 128], ["Arsitektur", 135], ["Planologi", 143], ["Seni Rupa", 146], ["Desain", 148], ["Teknik Sipil", 212], ["Fisika", 222],
  ["Teknik Informatika", 248], ["Teknik Telekomunikasi", 263], ["Teknik Mesin", 283], ["Teknik Penerbangan", 286], ["Teknik Fisika", 288], ["Teknik Kelautan", 290],
  ["Biologi", 306], ["Oseanografi", 308], ["Meteorologi", 309], ["Teknik Metalurgi", 311], ["Matematika", 313], ["Astronomi", 314], ["Teknik Industri", 315], ["Teknik Kimia", 328], ["Manajemen", 330]
]
/** Tiap nama menempati satu lempeng (5°) di antara dua garis, sedekat mungkin dengan arah gedungnya dan tetap berurutan. */
const LEMPENG = 5
export function arahNama(): ReadonlyArray<readonly [string, number]> {
  // neighbours that want the same slab share the shift between them (isotonic regression)
  const kelompok: Array<{ jumlah: number; n: number }> = []
  PRODI.forEach(([, d], i) => {
    let k = { jumlah: d / LEMPENG - 0.5 - i, n: 1 }
    for (let a = kelompok.at(-1); a && a.jumlah / a.n > k.jumlah / k.n; a = kelompok.at(-1)) { k = { jumlah: a.jumlah + k.jumlah, n: a.n + k.n }; kelompok.pop() }
    kelompok.push(k)
  })
  const geser = kelompok.flatMap((k) => Array.from({ length: k.n }, () => Math.round(k.jumlah / k.n)))
  return PRODI.map(([n], i) => [n, (geser[i]! + i + 0.5) * LEMPENG])
}

export function intel(l: Lahan) {
  const { x, y, air, bibir, cincin } = INTEL
  // the plaza falls a little to the west: the ring clears its highest side
  const lantai = Math.max(...Array.from({ length: 48 }, (_, i) => l.z(x + Math.cos((i / 48) * TAU) * cincin, y + Math.sin((i / 48) * TAU) * cincin))) - 0.035
  const t = l.di(x, y, 0, lantai), j = t.kulit, r = t.rinci
  const hitam: Cat = { b: B.polos, w: 0x303236, k: 0.2, r: 0.42 }, abu: Cat = { b: B.polos, w: 0x55575a, k: 0.3, r: 0.6 }, pucat: Cat = { b: B.beton, w: 0xb9b8b0, k: 0.35, r: 0.8 }, garis: Cat = { b: B.polos, w: 0x54585d, k: 0.2, r: 0.7 }
  const ATAS = 0.05, DASAR = -0.46, n = 96
  // ---------------------------------------------- the dark ring lies flush with the paving, the grey rim a finger higher
  j.busur(0, 0, cincin, -0.25, ATAS, n, hitam); j.cincin(0, 0, ATAS, bibir, cincin, n, hitam)
  j.busur(0, 0, bibir, ATAS, ATAS + 0.03, n, abu); j.cincin(0, 0, ATAS + 0.03, air, bibir, n, abu); r.cincin(0, 0, ATAS + 0.033, bibir - 0.025, bibir - 0.005, n, pucat); j.busur(0, 0, air, -0.2, ATAS + 0.03, n, pucat, 0, TAU, true)
  j.busur(0, 0, air + 0.004, DASAR, -0.2, n, { b: B.keramik, w: 0x4c5650, k: 0.45 }, 0, TAU, true)
  // eight pale spokes, those to the four winds broad; between them the joints of the slabs
  const jari = (g: number, r0: number, r1: number, w: number, z: number, c: Cat, m = j) => { const p = Math.cos(g), q = Math.sin(g), a = (u: number, v: number) => [p * u - q * v, q * u + p * v, z] as const; m.bidang([a(r0, -w), a(r1, -w), a(r1, w), a(r0, w)], c) }
  for (let i = 0; i < 8; i++) jari((i / 8) * TAU, bibir, cincin, i % 2 ? 0.045 : 0.2, ATAS + 0.004, pucat)
  for (let i = 0; i < 72; i++) if (i % 9) jari((i / 72) * TAU, bibir, cincin, 0.007, ATAS + 0.004, garis, r)
  // ---------------------------------------------- the names, cut in and rubbed pale; read from the south, as one comes up the Boulevard
  const terang: Cat = { b: B.polos, w: 0x8f897a, k: 0.25, r: 0.9 }, h = 0.072, o = { font: "tipis" as const, renggang: 0.06 }
  for (const [nama, d] of arahNama()) {
    const g = (90 - d) * RAD, balik = Math.cos(g) < 0, teks = nama.toUpperCase(), lebar = Math.min(1, 1.7 / Math.max(lebarTulisan(teks, h, o), 0.01))
    t.dalam(0, 0, balik ? g + Math.PI : g, 0, () => tulis(r, teks, (balik ? -1 : 1) * (bibir + 0.38), ATAS + 0.004, h, terang, { ...o, rata: balik ? "kanan" : "kiri", tebal: 0, y: -h / 2, condong: Math.PI / 2, lebar }))
  }
  // ---------------------------------------------- the floor: pale tiles, green land, red capitals, true to the compass
  const ubin: Cat = { b: B.polos, w: 0xd3d8cb, k: 0.3, r: 0.6 }, darat: Cat = { b: B.polos, w: 0x1d8a7a, k: 0.12, r: 0.55 }, merah: Cat = { b: B.polos, w: 0xc01508, k: 0, r: 0.5 }, nat: Cat = { b: B.polos, w: 0xb4bcae, k: 0.3 }
  j.cakram(0, 0, DASAR, air + 0.01, 64, ubin)
  const u0 = (-KOLOM * UBIN) / 2, v0 = (BARIS * UBIN) / 2, petak = (a: number, b: number, w: number, k: number, z: number, c: Cat) => j.bidang([[u0 + a * UBIN, v0 - (b + k) * UBIN, z], [u0 + (a + w) * UBIN, v0 - (b + k) * UBIN, z], [u0 + (a + w) * UBIN, v0 - b * UBIN, z], [u0 + a * UBIN, v0 - b * UBIN, z]], c)
  for (const [a, b, w, k] of angka(DARAT, 4)) petak(a!, b!, w!, k!, DASAR + 0.012, darat)
  for (const [a, b] of angka(IBUKOTA, 2)) petak(a! - 0.5, b! - 0.5, 2, 2, DASAR + 0.024, merah)
  // the joints between the tiles run over sea and land alike
  for (const [arah, z] of [[0, 0.014], [1, 0.0145]] as const) for (let i = Math.ceil(-air / 0.135); i <= air / 0.135; i++) {
    const p = i * 0.135, q = Math.sqrt(Math.max(0, air * air - p * p)), w = i % 5 ? 0.0022 : 0.0065
    if (q > 0.2) r.bidang(arah ? [[-q, p - w, DASAR + z], [q, p - w, DASAR + z], [q, p + w, DASAR + z], [-q, p + w, DASAR + z]] : [[p - w, -q, DASAR + z], [p + w, -q, DASAR + z], [p + w, q, DASAR + z], [p - w, q, DASAR + z]], nat)
  }
  // the fountain's nozzle in the middle, a low one over Bandung, and the drain
  const kuningan: Cat = { b: B.polos, w: 0x6b6250, k: 0.3, m: 0.6, r: 0.6 }
  j.silinder(0, 0, DASAR, -0.12, 0.05, 0.035, 12, kuningan); j.silinder(0, 0, DASAR, DASAR + 0.05, 0.12, 0.12, 16, kuningan)
  j.kotak(-0.14, -4.75, DASAR, 0.14, -4.6, DASAR + 0.02, garis)
  // clear shallow water
  const p = Array.from({ length: 64 }, (_, i): Xy => [Math.cos((i / 64) * TAU) * (air + 0.002), Math.sin((i / 64) * TAU) * (air + 0.002)])
  l.air.di(0, 0); l.air.poligon(p.map(([u, v]) => l.petakan([x + u, y + v])), lantai - 0.13, { b: B.polos, w: 0x74ad95, k: 0.24 })
}

/**
 * Monumen Persahabatan dari alumni ITB angkatan 1970, di ujung utara jalur partitur: tiang baja tahan karat di atas alas granit
 * hitam, dengan cakram bersirip meliuk di puncaknya. Plakatnya, "Sekali Teman Tetap Teman", menghadap ke kolam. Ukurannya
 * ditaksir dari foto (lebar plakat sekitar setengah meter).
 */
export function monumenTeman(l: Lahan, x: number, y: number) {
  // the local frame is turned round: its front (−y) looks north, at the pond
  const t = l.di(x, y, Math.PI), k = t.kulit, r = t.rinci
  const baja: Cat = { b: B.polos, w: 0x8d8a85, k: 0.3, r: 0.55, m: 0.85 }, terang: Cat = { b: B.polos, w: 0xa9a7a2, k: 0.15, r: 0.45, m: 0.85 }, granit: Cat = { b: B.polos, w: 0x24272b, k: 0.2, r: 0.35 }, ukir: Cat = { b: B.polos, w: 0x2b2723, k: 0.1, r: 0.8 }, gelap: Cat = { b: B.polos, w: 0x4a4640, k: 0.3, r: 0.7 }
  k.kotak(-0.83, -0.55, -0.05, 0.83, 0.55, 0.24, granit)
  k.kotak(-0.31, -0.2, 0.24, 0.31, 0.2, 0.3, gelap, "")
  k.kotak(-0.38, -0.25, 0.3, 0.38, 0.25, 1.9, baja, "ak"); for (const u of [-0.36, 0.36]) k.kotak(u - 0.012, -0.262, 0.3, u + 0.012, 0.262, 1.9, terang, "")
  k.kotak(-0.33, -0.21, 1.9, 0.33, 0.21, 1.94, gelap, ""); k.kotak(-0.38, -0.25, 1.94, 0.38, 0.25, 2.2, baja, "")
  // the capital's hollow top, then the neck
  for (const u of [-1, 1]) k.bidang(u > 0 ? [[0, -0.25, 2.2], [0.38, -0.25, 2.2], [0.38, -0.25, 2.27], [0, -0.25, 2.21]] : [[-0.38, -0.25, 2.2], [0, -0.25, 2.2], [0, -0.25, 2.21], [-0.38, -0.25, 2.27]], baja)
  k.kotak(-0.09, -0.09, 2.18, 0.09, 0.09, 2.46, baja, "")
  // ---------------------------------------------- the plaque
  const p = -0.252
  for (const [a, b, c, d] of [[-0.25, 0.58, 0.25, 0.592], [-0.25, 1.188, 0.25, 1.2], [-0.25, 0.58, -0.238, 1.2], [0.238, 0.58, 0.25, 1.2]] as const) k.kotak(a, p - 0.012, b, c, p + 0.01, d, gelap, "")
  const tulisan = (teks: string, z: number, h: number, c: Cat) => tulis(r, teks, 0, z, h, c, { font: "serif", rata: "tengah", tebal: 0, y: p - 0.003 })
  tulisan("ALUMNI ITB 70", 1.02, 0.02, gelap); tulisan("UNTUK ALMAMATER", 0.945, 0.017, gelap); tulisan("SEKALI TEMAN", 0.89, 0.034, ukir); tulisan("TETAP TEMAN", 0.838, 0.034, ukir)
  // ---------------------------------------------- the disc and its fins, which run past its rim at the top
  const R = 0.88, H = 3.32, n = 40, tepi = Array.from({ length: n }, (_, i): readonly [number, number] => [Math.cos((i / n) * TAU) * R, H + Math.sin((i / n) * TAU) * R])
  for (const s of [-1, 1]) { const v = tepi.map(([u, z]) => [u, s * 0.018, z] as const); for (let i = 1; i + 1 < n; i++) k.bidang(s < 0 ? [v[0]!, v[i]!, v[i + 1]!] : [v[0]!, v[i + 1]!, v[i]!], terang) }
  for (let i = 0; i < n; i++) { const [a, b] = tepi[i]!, [c, d] = tepi[(i + 1) % n]!; k.bidang([[a, -0.018, b], [a, 0.018, b], [c, 0.018, d], [c, -0.018, d]], baja) }
  const S = 9, M = 10, sirip = (f: number, q: number) => { const xb = -0.42 + 0.8 * f, zb = -Math.sqrt(1 - xb * xb), xt = -0.28 + 1.06 * f, zt = 1.24 - 0.56 * f; return [(xb + (xt - xb) * q + 0.075 * Math.sin(q * TAU)) * R, H + (zb + (zt - zb) * q) * R, 0.02 + 0.17 * Math.sin(Math.PI * Math.min(1, q * 0.86 + 0.04))] as const }
  for (let i = 0; i < S; i++) for (let j = 0; j < M; j++) {
    const [a, za, da] = sirip(i / (S - 1), j / M), [b, zb, db] = sirip(i / (S - 1), (j + 1) / M), e = 0.013
    for (const s of [-1, 1]) k.bidang(s > 0 ? [[a + e, -da, za], [a + e, da, za], [b + e, db, zb], [b + e, -db, zb]] : [[a - e, da, za], [a - e, -da, za], [b - e, -db, zb], [b - e, db, zb]], baja)
    k.bidang([[a - e, -da, za], [a + e, -da, za], [b + e, -db, zb], [b - e, -db, zb]], terang); k.bidang([[a + e, da, za], [a - e, da, za], [b - e, db, zb], [b + e, db, zb]], terang)
    // short blades between one fin and the next
    if (i > 1 && i + 1 < S && j > 0 && j < M - 1) for (const g of [0.3, 0.8]) { const [u, zu, du] = sirip(i / (S - 1), (j + g) / M), [w, zw] = sirip((i + 1) / (S - 1), (j + g) / M); for (const s of [-1, 1]) r.bidang(s > 0 ? [[w, 0.02, zw], [u, 0.02, zu], [u, du * 0.8, zu + 0.03], [w, du * 0.8, zw + 0.03]] : [[u, -0.02, zu], [w, -0.02, zw], [w, -du * 0.8, zw + 0.03], [u, -du * 0.8, zu + 0.03]], gelap) }
  }
}
