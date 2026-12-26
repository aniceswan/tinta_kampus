import type { Xy } from "../../types.ts"
import { B, type Cat } from "../gedung/tukang.ts"
import type { Lahan } from "./lahan.ts"

/**
 * Jalan III, jalan lebar yang memotong poros di utara alun-alun: deretan jamuju di kedua tepinya.
 *
 * Letak dan lebar tajuk dari ortofoto peta resmi ITB; tingginya dari garis pandang foto kedua Campus Center dan dari
 * panjang condongnya di citra satelit.
 */
const J = "jamuju", A = "cemara"

/** Pohon di kedua tepi Jalan III (peta): x, y, jari-jari tajuk, tinggi, jenis. */
export const POHON_JALAN3: ReadonlyArray<readonly [number, number, number, number, string, number?]> = [
  // southern edge, from west to east
  [-125.9, 6.1, 3, 24, J], [-119.6, 5.5, 3, 25, J], [-111.7, 5.5, 3, 24, J], [-105.7, 5.5, 2.8, 23, J], [-98.9, 6.1, 3.9, 26, J], [-91.7, 5.9, 3, 24, J], [-86.1, 7.6, 3.1, 24, J], [-78, 7.4, 3.9, 25, J], [-71.3, 7.2, 3.4, 24, J],
  [-62.6, 7, 2.8, 25, J], [-55.3, 7.4, 3, 26, J], [-45.1, 7.9, 2.5, 26, J], [-38.2, 7.9, 3.2, 27.5, J, 2], [-27.6, 8, 3, 27.5, J, 0], [-22.3, 7.4, 3, 28, J, 1], [21.8, 8.6, 3, 28.5, J, 0], [27.2, 9.4, 3.3, 25, J, 2],
  [39.4, 8.8, 3, 20, A], [53.2, 9.4, 2.7, 19, A], [61.7, 9.4, 3, 19, A], [74, 9.2, 3.8, 25, J], [74.6, 3.4, 3.6, 25, J], [86.8, 12.4, 5.4, 16.5, "kenari", 0],
  // northern edge
  [-127, 19.4, 3, 23, J], [-122.7, 20.2, 2.8, 23, J], [-118, 20.2, 2.7, 22, J], [-112.6, 19.8, 3.4, 24, J], [-106.6, 19.4, 4, 25, J], [-102.6, 20.4, 3, 23, J], [-93, 21.4, 3.4, 25, J], [-85.2, 21.1, 2.8, 22, J], [-79.4, 20.4, 4, 26, J],
  [-74.8, 21, 3, 23, J], [-69.8, 21.2, 3.2, 25, J], [-65.2, 21.6, 3, 24, J], [-60.6, 21, 2.6, 22, J], [-57, 22, 3.6, 25, J], [-52.2, 21.6, 2.7, 22, J], [-46.3, 21.6, 3, 25, J], [-38.3, 21.7, 3.3, 24, J], [-31.1, 21.6, 2.9, 27, J],
  [-24.4, 22.1, 2.9, 29, J, 0], [-17.4, 22.1, 2.4, 25, J, 1], [-8.2, 22.2, 3.2, 21, A], [4.2, 23.2, 3.1, 21, A], [10.9, 28.4, 2.9, 25, A], [11.8, 23.2, 2.6, 27.5, J, 0], [19.6, 23.1, 3, 28.5, J, 1], [26.6, 23.4, 3.5, 30, J, 0],
  [34.7, 23.8, 2.2, 5.6, "kecil"], [41.6, 24, 3.1, 25, J], [46.9, 26, 3, 23, J], [66.3, 23.7, 3.6, 25, J], [72.1, 26.2, 3.3, 25, J], [77.6, 26, 3.3, 26, J], [77.2, 23.2, 3.2, 24, J], [84.2, 24.4, 2.1, 19, J],
  [88.4, 27.2, 2.7, 22, J], [95.8, 26.8, 2.7, 22, J], [103, 25.4, 2.8, 22, J], [103, 30.8, 3.5, 23, J], [112.5, 27.3, 2.3, 20, J], [118.6, 26.8, 2.6, 21, J]
]

/** Marka di aspalnya, dari ortofoto 2016/17: petak serong, petak motor, kotak silang, petak arsir, zebra dan garis hentinya. */
export function markaJalanTiga(l: Lahan) {
  const putih: Cat = { b: B.polos, w: 0xd8d5cb, k: 0.62, r: 0.95 }, kuning: Cat = { b: B.polos, w: 0xd9a42a, k: 0.55, r: 0.92 }, gading: Cat = { b: B.polos, w: 0xd6cda6, k: 0.6, r: 0.95 }
  const g = (p: ReadonlyArray<Xy>, w = 0.12, c = putih) => l.garis(p, w, c, null, { lapis: "aspal" })
  // bays set aslant to the southern kerb: head and foot of the lines, their number and spacing
  for (const [x, y, dx, dy, n, s] of [[-43.7, 13, 1.9, -4, 11, 2.68], [25.15, 14.85, 1.5, -3.6, 6, 2.75], [-120.6, 11.2, -1.8, -2.6, 9, 2.95]] as const) for (let i = 0; i < n; i++) g([[x + i * s, y + i * s * 0.01], [x + i * s + dx, y + i * s * 0.01 + dy]])
  // bars for motorcycles
  g([[11.2, 10.75], [11.2, 13.1]]); for (const [x0, x1, y0, y1, s] of [[12, 23.6, 10.85, 12.65, 0.9], [51.7, 56.6, 11.85, 13.9, 0.96], [-94, -89.5, 8.9, 10.5, 0.82], [-68.4, -56.5, 8.75, 10.5, 0.82]] as const) for (let x = x0; x <= x1; x += s) g([[x, y0], [x, y1]], 0.16)
  // crossed boxes that must stay empty
  for (const [x0, y0, x1, y1] of [[42.9, 11.6, 47.8, 14], [-96.5, 8.35, -94.6, 10.4], [-52.7, 9, -47.8, 11.3]] as const) { g([[x0, y0], [x1, y0], [x1, y1], [x0, y1], [x0, y0]], 0.15, kuning); g([[x0, y0], [x1, y1]], 0.13, kuning); g([[x0, y1], [x1, y0]], 0.13, kuning) }
  // the rounded island at the corner of the eastern road
  g([[57.4, 11.8], [57.4, 14.5], [62.9, 14.5]], 0.15, gading); g([[57.4, 13.42], [64.6, 13.5]], 0.15, gading); g([[57.4, 12.35], [65.3, 12.45]], 0.15, gading)
  g([[62.9, 14.5], [63.7, 14.35], [64.4, 13.85], [64.95, 13.1], [65.35, 12.2], [65.75, 10.7]], 0.15, gading); g([[64.3, 11.7], [64.9, 11.35], [65.4, 10.7], [65.65, 10.1]], 0.12, gading)
  g([[69, 17.15], [78.6, 17.4]], 0.2)
  // zebra between the Boulevard and Plaza Widya, stop lines on both sides of it
  for (let i = 0; i < 13; i++) { const y = 10.35 + i * 0.7; g([[-15.05 - i * 0.02, y], [-12.35 - i * 0.02, y - 0.02]], 0.36) } g([[-16.15, 14.4], [-16.2, 18.8]], 0.32); g([[-11.35, 10.3], [-11.45, 14.8]], 0.32)
}
