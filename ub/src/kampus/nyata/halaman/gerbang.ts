/**
 * Gerbang Veteran dan jalan ke FKG: sepasang gapura bata terbelah meniru Wringin Lawang, kanopi abu tua di atas kedua
 * lajur, pos jaga dan palang, arca Raden Wijaya sebagai Harihara di pulau Jl. Veteran, lalu gerbang dan halaman FKG.
 * Letaknya dari OpenStreetMap dan citra udara, rupanya dari foto jalan (KartaView 2020) dan foto Commons 27-09-2025.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { B, betonAbu, type Cat, type Tukang, type V3 } from "../gedung/tukang.ts"
import { lebarTulisan, tulis } from "../huruf.ts"
import type { Jaring } from "../jaring.ts"
import { sepanjang } from "./garis.ts"
import type { Lahan } from "./lahan.ts"
import { lampuJalan } from "./pernik.ts"
import { baja, bangku, hitam, lambang, papanArah, rambu } from "./umum.ts"

const TAU = Math.PI * 2
const bata: Cat = { b: B.bata, w: 0x8f5a48, k: 0.6 }, bataTua: Cat = { b: B.bata, w: 0x764a3c, k: 0.55 }, batuAbu: Cat = { b: B.andesit, w: 0x74746f, k: 0.5 }, batuTua: Cat = { b: B.andesit, w: 0x4a4b4c, k: 0.45 }
const tembaga: Cat = { b: B.polos, w: 0x5b4636, k: 0.6, r: 0.5, m: 0.55 }, putih: Cat = { b: B.polos, w: 0xeceae4, k: 0.2, r: 0.7 }, terakota: Cat = { b: B.plester, w: 0x9a6550, k: 0.4 }

/** Separuh candi bentar: sisi dalamnya tegak rata, sisi luarnya bertingkat menyempit. Bingkai: jalan di −x·s. */
function belahan(t: Tukang, s: -1 | 1) {
  const j = t.kulit, bagian = (w: number, d: number, z0: number, z1: number, c: Cat, tanpa = "k") => j.kotak(s > 0 ? 0 : -w, -d, z0, s > 0 ? w : 0, d, z1, c, tanpa)
  bagian(4.9, 2.5, -1.5, 0.45, betonAbu); bagian(4.4, 2.2, 0.45, 0.8, batuAbu); bagian(4.2, 2.05, 0.8, 3, batuAbu); bagian(4.5, 2.3, 3, 3.25, batuAbu, ""); bagian(4.75, 2.45, 3.25, 3.55, batuAbu, "")
  // the body with sunk panels, then seven tiers, each with a moulded edge and small corner antefixes
  bagian(3.7, 1.75, 3.55, 6.1, bata); for (const y of [-1, 1]) for (const [a, b] of [[0.45, 1.7], [2.05, 3.3]] as const) { j.kotak(Math.min(s * a, s * b), y * 1.75 - 0.07, 3.95, Math.max(s * a, s * b), y * 1.75 + 0.07, 5.7, bataTua, ""); j.kotak(Math.min(s * (a + 0.2), s * (b - 0.2)), y * 1.8 - 0.07, 4.2, Math.max(s * (a + 0.2), s * (b - 0.2)), y * 1.8 + 0.07, 5.45, bata, "") }
  let z = 6.1
  for (let k = 0; k < 7; k++) {
    const w = 3.95 - k * 0.44, d = 1.95 - k * 0.2, h = 0.92 - k * 0.035
    bagian(w, d, z, z + 0.2, bataTua, ""); bagian(w + 0.18, d + 0.16, z + 0.2, z + 0.36, bata, ""); bagian(w - 0.25, d - 0.2, z + 0.36, z + h, bata)
    for (const y of [-1, 1]) { const x = s * (w - 0.05), Y = y * (d - 0.1); j.kotak(Math.min(x, x - s * 0.36), Math.min(Y, Y - y * 0.36), z + 0.36, Math.max(x, x - s * 0.36), Math.max(Y, Y - y * 0.36), z + 0.82, bataTua, "k") }
    z += h
  }
  bagian(0.85, 0.55, z, z + 0.5, bataTua); bagian(0.55, 0.38, z + 0.5, z + 1, bata)
}

/** Sosok bertajuk: badan berkain, dada, lengan, kepala bermahkota tinggi. `lengan`: letak kedua tangan depan dan belakang. */
function sosok(j: Jaring, x: number, y: number, z: number, s: number, c: Cat, lengan: ReadonlyArray<ReadonlyArray<V3>>) {
  const P = [[0.3, 0], [0.33, 0.05], [0.26, 0.3], [0.25, 0.75], [0.27, 1.02], [0.21, 1.2], [0.24, 1.42], [0.27, 1.55], [0.12, 1.66], [0.09, 1.72], [0.13, 1.78], [0.145, 1.88], [0.12, 1.98], [0.15, 2.0], [0.12, 2.1], [0.09, 2.24], [0.05, 2.34], [0.01, 2.44]] as const
  j.kisi(P.map(([r, h]) => Array.from({ length: 17 }, (_, i): V3 => { const g = (i / 16) * TAU, f = h < 1.7 ? 0.68 : 0.95; return [x + Math.cos(g) * r * s, y + Math.sin(g) * r * f * s, z + h * s] })), c)
  for (const l of lengan) { j.pipa(l.map((p): V3 => [x + p[0] * s, y + p[1] * s, z + p[2] * s]), 0.062 * s, 8, c); const e = l[l.length - 1]!; j.kotak(x + (e[0] - 0.06) * s, y + (e[1] - 0.05) * s, z + (e[2] - 0.05) * s, x + (e[0] + 0.06) * s, y + (e[1] + 0.05) * s, z + (e[2] + 0.1) * s, c, "") }
  // belt, necklace and bracelets catch the light
  for (const [h, r] of [[1.02, 0.29], [1.5, 0.27]] as const) j.pipa(Array.from({ length: 19 }, (_, i): V3 => { const g = (i / 18) * TAU; return [x + Math.cos(g) * r * s, y + Math.sin(g) * r * 0.7 * s, z + h * s] }), 0.025 * s, 6, c, false)
}
/** Arca Raden Wijaya sebagai Harihara diapit dua dewi, menghadap ke barat daya ke arah datangnya jalan. */
function arca(l: Lahan) {
  const x = -122.6, y = -490, t = l.di(x, y, 0.1), j = t.kulit, a = seeded(48)
  for (const [w, z0, z1] of [[3.4, -0.6, 0.35], [2.9, 0.35, 0.7], [2.3, 0.7, 2.9], [2.55, 2.9, 3.15], [2.3, 3.15, 3.4]] as const) j.kotak(-w, -w * 0.62, z0, w, w * 0.62, z1, batuTua, z0 < 0 ? "k" : "")
  for (const [s, h, z] of [["RADEN WIJAYA", 0.3, 2.1], ["UNIVERSITAS BRAWIJAYA", 0.2, 1.65]] as const) tulis(j, s, 0, z, h, { b: B.polos, w: 0xc9a13f, r: 0.4, m: 0.6 }, { rata: "tengah", tebal: 0.03, y: -2.3 * 0.62 })
  // the carved slab behind, pointed like a flame, with its lower shoulders
  const tepi: ReadonlyArray<Xy> = [[-1.35, 0], [-1.45, 1.6], [-1.2, 2.9], [-0.7, 3.9], [0, 4.6], [0.7, 3.9], [1.2, 2.9], [1.45, 1.6], [1.35, 0]]
  for (const [d, k, c] of [[0.62, 1, batuTua], [0.54, 0.9, tembaga]] as const) for (let i = 0; i + 1 < tepi.length; i++) { const p = tepi[i]!, q = tepi[i + 1]!; j.bidang([[p[0] * k, d, 3.4 + p[1] * k], [0, d, 3.4 + 1.8], [q[0] * k, d, 3.4 + q[1] * k]], c, true); j.bidang([[q[0], 0.8, 3.4 + q[1]], [0, 0.8, 3.4 + 1.8], [p[0], 0.8, 3.4 + p[1]]], batuTua, true); if (k === 1) j.bidang([[p[0], d, 3.4 + p[1]], [q[0], d, 3.4 + q[1]], [q[0], 0.8, 3.4 + q[1]], [p[0], 0.8, 3.4 + p[1]]], batuTua) }
  j.silinder(0, 0.05, 3.4, 3.65, 0.75, 0.62, 16, tembaga)
  sosok(j, 0, 0.05, 3.65, 1.62, tembaga, [[[-0.25, 0, 1.5], [-0.42, -0.02, 1.22], [-0.24, -0.24, 1.14]], [[0.25, 0, 1.5], [0.42, -0.02, 1.22], [0.24, -0.24, 1.14]], [[-0.25, 0.04, 1.52], [-0.52, 0.05, 1.42], [-0.5, 0.02, 1.78]], [[0.25, 0.04, 1.52], [0.52, 0.05, 1.42], [0.5, 0.02, 1.78]]])
  for (const s of [-1, 1]) { j.silinder(s * 1.7, 0, 3.4, 3.6, 0.45, 0.4, 14, tembaga); sosok(j, s * 1.7, 0, 3.6, 1.05, tembaga, [[[-0.24, 0, 1.5], [-0.36, -0.04, 1.2], [-0.07, -0.26, 1.28]], [[0.24, 0, 1.5], [0.36, -0.04, 1.2], [0.07, -0.26, 1.28]]]) }
  const z = l.z(x, y)
  l.di(0, 0, 0, 0)
  for (let i = 0; i < 26; i++) { const g = (i / 26) * TAU, X = x + Math.cos(g) * 5.1, Y = y + Math.sin(g) * 3.5; if (l.tanah.lapisDi(X, Y) === "aspal") continue; l.t.perdu(a, X, Y, l.z(X, Y), 0.6, 0.62, i % 3 ? [0x8f9a35, 0xa3a83c] : [0x7a2f33, 0x8f3b35], { jenis: "pucuk" }) }
  l.terang(x, y - 2, 4 + z - z, 9, 0.9, 0xffd9a0)
}

/** Kanopi, pos jaga dan palang di atas lajur masuk (barat) dan keluar (timur). */
function kanopi(l: Lahan) {
  const t = l.di(-128.3, -451.5, -0.03), j = t.kulit, x = 10.9, y = 5.4, h = 5.3, abu: Cat = { b: B.polos, w: 0x53575a, k: 0.25, r: 0.75 }, tiang: Cat = { b: B.polos, w: 0xc9cbc8, k: 0.25, r: 0.7 }
  for (const u of [-x + 0.5, -0.1, x - 0.5]) for (const v of [-y + 0.7, y - 0.7]) { j.kotak(u - 0.24, v - 0.24, -0.3, u + 0.24, v + 0.24, h, tiang, "ak"); j.kotak(u - 0.36, v - 0.36, -0.3, u + 0.36, v + 0.36, 0.9, batuTua, "k") }
  for (const v of [-y + 0.7, y - 0.7]) j.kotak(-x, v - 0.16, h - 0.45, x, v + 0.16, h, tiang, ""); for (let u = -x + 0.5; u <= x; u += 2.08) j.kotak(u - 0.07, -y + 0.7, h - 0.3, u + 0.07, y - 0.7, h - 0.05, tiang, "")
  // the tiled gable, its ridge across the road; a sloped white ceiling and lamps below
  const X = x + 1, Y = y + 1.2, r = h + 3.1, gtg: Cat = { b: B.genteng, w: 0x4c4c4c, k: 0.45 }
  j.bidang([[-X, -Y, h], [X, -Y, h], [X, 0, r], [-X, 0, r]], gtg); j.bidang([[X, Y, h], [-X, Y, h], [-X, 0, r], [X, 0, r]], gtg); j.bidang([[-X, Y, h - 0.02], [X, Y, h - 0.02], [X, -Y, h - 0.02], [-X, -Y, h - 0.02]], putih)
  for (const s of [-1, 1]) { const p: ReadonlyArray<V3> = [[s * (X - 0.35), -Y, h], [s * (X - 0.35), Y, h], [s * (X - 0.35), 0, r]]; j.bidang(s > 0 ? p : [p[1]!, p[0]!, p[2]!], abu); for (const v of [-Y, Y]) j.balok([s * X, v, h + 0.02], [s * X, 0, r + 0.06], 0.16, 0.34, abu) }
  for (const v of [-Y, Y]) j.kotak(-X, v - 0.07, h - 0.24, X, v + 0.07, h + 0.05, abu, ""); j.balok([-X, 0, r + 0.05], [X, 0, r + 0.05], 0.34, 0.2, abu)
  j.kotak(-6.6, -Y - 0.16, h + 0.1, 6.6, -Y - 0.02, h + 1.25, abu, ""); tulis(j, "UNIVERSITAS BRAWIJAYA", 0, h + 0.4, 0.72, putih, { rata: "tengah", tebal: 0.08, y: -Y - 0.16 })
  for (const u of [-5.2, 5]) for (const v of [-2.5, 2.5]) { j.bidang([[u - 0.7, v + 0.12, h - 0.04], [u + 0.7, v + 0.12, h - 0.04], [u + 0.7, v - 0.12, h - 0.04], [u - 0.7, v - 0.12, h - 0.04]], { ...putih, e: 1 }); const [p, q] = j.peta(u, v); l.terang(p, q, h - 0.5, 9, 0.9, 0xfff1da) }
  // the island between the lanes, its guard post and the two booms
  const m = l.di(-127.9, -440.2, -0.03), k = m.kulit, kaca: Cat = { b: B.polos, w: 0x2d3940, r: 0.2, m: 0.3 }
  k.kotak(-1.35, -10, -0.4, 1.35, 5.4, 0.2, betonAbu, "k"); for (let i = 0; i < 8; i++) for (const s of [-1, 1]) k.kotak(s > 0 ? 1.35 : -1.38, -10 + i * 1.92, 0.02, s > 0 ? 1.38 : -1.35, -9.05 + i * 1.92, 0.2, i % 2 ? hitam : { ...putih, w: 0xe8c32c }, "")
  k.kotak(-1.15, -1.6, 0.2, 1.15, 1.6, 1.15, abu, "k"); k.kotak(-1.12, -1.57, 1.15, 1.12, 1.57, 2.3, kaca, "ka"); for (const u of [-1.1, 0, 1.1]) for (const v of [-1.55, 1.55]) k.kotak(u - 0.05, v - 0.05, 1.15, u + 0.05, v + 0.05, 2.3, abu, ""); k.kotak(-1.15, -1.6, 2.3, 1.15, 1.6, 2.7, abu, ""); k.kotak(-1.5, -1.95, 2.7, 1.5, 1.95, 2.88, { ...abu, w: 0x3a3d40 }, "")
  for (const s of [-1, 1]) {
    k.kotak(s * 1 - 0.2, 4, 0.2, s * 1 + 0.2, 4.45, 1.2, { b: B.polos, w: 0xd8772a, k: 0.3, r: 0.6 }, "k")
    for (let i = 0; i < 8; i++) { const u = s * (1.2 + i * 0.45), v = s * (1.65 + i * 0.45); k.kotak(Math.min(u, v), 4.18, 1.02, Math.max(u, v), 4.26, 1.12, i % 2 ? { b: B.polos, w: 0xc4272a, r: 0.6 } : putih, "") }
  }
}

/** Gapura masuk FKG dari Jl. Veteran: dua tiang batu gelap bermahkota tiga lempeng putih, dengan palang di antaranya. */
function gerbangFkg(l: Lahan) {
  const G = 1.75
  for (const s of [-1, 1]) {
    const t = l.di(21.1 + s * 4.9, -443.4 + s * 0.9, G - Math.PI / 2), j = t.kulit
    j.kotak(-0.6, -0.6, -0.6, 0.6, 0.6, 4.4, batuTua, "k"); for (const z of [3.2, 3.75, 4.3]) j.kotak(-0.95, -0.95, z, 0.95, 0.95, z + 0.15, putih, ""); j.kotak(-0.38, -0.38, 4.45, 0.38, 0.38, 5.2, batuTua, "k"); j.kotak(-0.5, -0.5, 5.2, 0.5, 0.5, 5.32, putih, "")
    if (s < 0) { j.kotak(1, -0.2, -0.2, 1.4, 0.25, 1.05, { b: B.polos, w: 0xd8772a, k: 0.3, r: 0.6 }, "k"); for (let i = 0; i < 14; i++) j.kotak(1.4 + i * 0.48, -0.02, 0.9, 1.88 + i * 0.48, 0.06, 0.99, i % 2 ? { b: B.polos, w: 0xc4272a, r: 0.6 } : putih, "") }
  }
  papanArah(l, 28.2, -441.6, 0.15, ["FKG UB", "RSGM UB", "IGD 24 JAM"])
}

/** Papan nama FKG: panel emas di satu tiang abu, lambang biru di kepalanya, nama berhuruf baja. */
function papanFkg(l: Lahan, x: number, y: number, arah: number) {
  const t = l.di(x, y, arah), j = t.kulit, emas: Cat = { b: B.polos, w: 0xb1933c, k: 0.3, r: 0.45, m: 0.45 }, perak: Cat = { b: B.polos, w: 0xe6e7e8, r: 0.35, m: 0.5 }
  j.kotak(-1.1, -0.5, -0.4, 1.1, 0.5, 0.35, batuTua, "k"); j.kotak(-0.3, -0.18, 0.35, 0.3, 0.18, 1.2, betonAbu, "k"); j.kotak(-2, -0.16, 1.1, 2, 0.16, 4.5, emas, ""); j.kotak(-2.08, -0.2, 4.5, 2.08, 0.2, 4.62, batuTua, "")
  for (const f of [0, Math.PI]) t.dalam(0, 0, f, 0, () => {
    lambang(j, 0, 3.72, 0.6, -0.17)
    for (const [s, z, h] of [["FAKULTAS", 2.58, 0.36], ["KEDOKTERAN GIGI", 2.1, 0.33], ["UNIVERSITAS BRAWIJAYA", 1.6, 0.22]] as const) tulis(j, s, 0, z, h, perak, { rata: "tengah", tebal: 0.03, y: -0.16, lebar: Math.min(1, 3.6 / lebarTulisan(s, h)) })
  })
  l.terang(x, y, 2.6, 5, 0.5, 0xffe7b8)
}

/** Petak tanam bertembok rendah berkepala terakota, seperti di trotoar Jl. Veteran, berisi perdu. */
function bak(l: Lahan, x: number, y: number, arah: number, p: number, q: number, a: () => number, kosong = false) {
  const t = l.di(x, y, arah), j = t.kulit
  for (const [x0, y0, x1, y1] of [[-p, -q, p, -q + 0.22], [-p, q - 0.22, p, q], [-p, -q + 0.22, -p + 0.22, q - 0.22], [p - 0.22, -q + 0.22, p, q - 0.22]] as const) { j.kotak(x0, y0, -0.3, x1, y1, 0.42, betonAbu, "ka"); j.kotak(x0 - 0.04, y0 - 0.04, 0.42, x1 + 0.04, y1 + 0.04, 0.52, terakota, "") }
  j.kotak(-p + 0.2, -q + 0.2, 0, p - 0.2, q - 0.2, 0.36, { b: B.tanah, w: 0x4c3a2a, k: 0.5 }, "k")
  if (!kosong) for (let u = -p + 0.6; u < p - 0.4; u += 0.7) t.perdu(a, u, (a() - 0.5) * 0.3, 0.34, 0.42, 0.55, a() < 0.5 ? [0x4d6e2c, 0x5f8238] : [0x9aa63a, 0xb3b648], { jenis: "pucuk" })
}

/** Halaman FKG: lapangan tanah merah berumput tipis, jalan paving mengelilinginya, papan nama, bangku, lampu dan bak tanaman. */
function halamanFkg(l: Lahan) {
  const a = seeded(716), H = -0.115
  papanFkg(l, 14.5, -412.2, H); papanFkg(l, -108.2, -345.6, -1.45)
  const merah: Cat = { b: B.tanah, w: 0x75604a, k: 0.6 }
  l.hampar([[-36.4, -397.2], [-6.8, -399.6], [-3.6, -370.2], [-34.2, -367.4]], merah, { dz: 0.05, lapis: "trotoar", arah: H })
  l.garis([[-34.4, -367.2], [-3.4, -370], [-6.6, -399.8], [-36.6, -397.4], [-34.4, -367.2]], 0.22, betonAbu, null, { dz: 0.07, lapis: "trotoar" })
  // football goals, two metres high, that the students set up on the bare field
  for (const [x, y, s] of [[-19, -369.6, 1], [-21.6, -397.6, -1]] as const) { const t = l.di(x, y, H); for (const u of [-1.5, 1.5]) { t.kulit.silinder(u, 0, -0.1, 2, 0.04, 0.04, 8, putih); t.rinci.balok([u, 0, 2], [u, s * 0.9, 0], 0.03, 0.03, putih) } t.kulit.balok([-1.5, 0, 2], [1.5, 0, 2], 0.08, 0.08, putih) }
  for (const y of [-372, -380, -388, -396]) lampuJalan(l, -37.6 - (y + 372) * -0.09, y, 0)
  for (let i = 0; i < 5; i++) { const x = -31 + i * 6.4, y = -365.4 - i * 0.55; bak(l, x, y, H, 1.5, 0.55, a) }
  for (let i = 0; i < 4; i++) { l.di(-5.4 - i * 0.72, -374.5 - i * 6.2, H - Math.PI / 2); bangku(l) }
  for (const [x, y] of [[-3.4, -345.5], [-7, -349], [4, -403.6], [30, -404]] as const) bak(l, x, y, H, 1.2, 0.8, a)
  // the way in: lamps on the north side, boards at each turn
  sepanjang([[-104, -353.2], [-49.5, -359.4], [-7.1, -363.2]], 17, (x, y, g) => { const X = x - Math.sin(g) * 4, Y = y + Math.cos(g) * 4; if (!["aspal", "lubang"].includes(l.tanah.lapisDi(X, Y))) lampuJalan(l, X, Y, g - Math.PI / 2) }, 8)
  papanArah(l, -108.8, -357.6, 1.45, ["FKG", "RSGM", "FMIPA"], 0x1f5a3c); rambu(l, -117.4, -372, 1.42, "20"); rambu(l, -104.5, -357.3, 0, "parkir")
  // "KEDOKTERAN" in green letters behind a stone wall at the bend of the main road
  const t = l.di(-118.8, -326.5, 1.21), hijau: Cat = { b: B.polos, w: 0x2c9a4f, r: 0.5 }
  t.kulit.kotak(-5.2, 0, -0.8, 5.2, 0.4, 0.9, { b: B.batukali, w: 0x8a857a, k: 0.5 }, "k"); t.kulit.kotak(-5.3, -0.08, 0.9, 5.3, 0.48, 1.02, betonAbu, ""); t.dalam(0, 0, Math.PI, 0, () => tulis(t.kulit, "KEDOKTERAN", 0, 1.02, 1.15, hijau, { rata: "tengah", tebal: 0.22, y: -0.1 })); t.dalam(0, 0, 0, 0, () => tulis(t.kulit, "KEDOKTERAN", 0, 1.02, 1.15, hijau, { rata: "tengah", tebal: 0.03, y: 0.08 }))
}

/** Trotoar Jl. Veteran di depan kampus: bak tanaman terakota, bangku, lampu jalan bertenaga surya. */
function trotoarVeteran(l: Lahan) {
  const a = seeded(91), p: ReadonlyArray<Xy> = [[-104, -465.6], [22, -443.2], [92, -432]]
  sepanjang(p, 9, (x, y, g, _s, i) => {
    if (Math.abs(x - 21) < 9 || ["aspal", "lubang"].includes(l.tanah.lapisDi(x, y))) return
    if (i % 3 === 0) bak(l, x + Math.sin(g) * -1.4, y + Math.cos(g) * 1.4, g, 1.9, 0.8, a)
    else if (i % 3 === 1) { l.di(x - Math.sin(g) * 1.6, y + Math.cos(g) * 1.6, g); bangku(l, 1.7) }
    else {
      const t = l.di(x + Math.sin(g) * 1.5, y - Math.cos(g) * 1.5, g), j = t.kulit
      j.kotak(-0.24, -0.24, -0.3, 0.24, 0.24, 0.55, betonAbu, "k"); j.silinder(0, 0, 0.5, 7.8, 0.09, 0.06, 10, baja, false); j.pipa([[0, 0, 7.5], [0, -0.8, 7.9], [0, -1.8, 8.05]], 0.035, 6, baja, false); j.kotak(-0.14, -2.4, 8, 0.14, -1.75, 8.1, { b: B.polos, w: 0x565c60, r: 0.6, m: 0.3 }, ""); j.bidang([[-0.12, -1.8, 7.99], [0.12, -1.8, 7.99], [0.12, -2.35, 7.99], [-0.12, -2.35, 7.99]], { ...putih, e: 1 })
      j.bidang([[-0.7, -0.4, 7.95], [0.7, -0.4, 7.95], [0.7, 0.45, 8.45], [-0.7, 0.45, 8.45]], { b: B.polos, w: 0x1c2c4c, r: 0.25, m: 0.3 }); j.bidang([[0.7, -0.4, 7.92], [-0.7, -0.4, 7.92], [-0.7, 0.45, 8.42], [0.7, 0.45, 8.42]], baja)
      const [u, v] = j.peta(0, -2); l.terang(u, v, 7.8, 13, 1, 0xfff4e2)
    }
  })
}

export function gerbangVeteran(l: Lahan) {
  const z = Math.max(l.z(-141.5, -466), l.z(-115, -464))
  for (const [x, y, s] of [[-140.6, -466.6, -1], [-115.6, -464.8, 1]] as const) belahan(l.di(x, y, 0.06, z), s)
  kanopi(l); arca(l)
}
export function jalanKeFkg(l: Lahan) { halamanFkg(l); gerbangFkg(l) }
export { trotoarVeteran }
