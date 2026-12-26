/**
 * Situs Ketawanggede: batu-batu purbakala (yoni dan balok andesit) di bawah cungkup kecil beratap genteng, berpagar rendah
 * (jpnn.com, "Ditemukan Situs Ketawang Gede", 2012). Letaknya dari OpenStreetMap.
 */
import { seeded } from "../../geo.ts"
import { kerucut } from "../gedung/atap.ts"
import { gayaAtap } from "../gedung/ragam.ts"
import { B, betonAbu, type Cat } from "../gedung/tukang.ts"
import { kotakRing } from "../gedung/unsur.ts"
import { tulis } from "../huruf.ts"
import type { Lahan } from "./lahan.ts"

export function ketawanggede(l: Lahan) {
  const a = seeded(1291), t = l.di(-234, 559, 0.1), j = t.kulit, tua: Cat = { b: B.batualam, w: 0x5f5b52, k: 0.7 }, lumut: Cat = { b: B.batualam, w: 0x5d6348, k: 0.75 }, kayu: Cat = { b: B.kayu, w: 0x5b4332, k: 0.4 }
  j.kotak(-3.2, -3.2, -1, 3.2, 3.2, 0.3, tua, "k"); j.kotak(-2.9, -2.9, 0.3, 2.9, 2.9, 0.42, betonAbu, "k"); t.tangga(-0.9, 0.9, -3.9, -0.1, 0.42, tua)
  for (const x of [-2.5, 2.5]) for (const y of [-2.5, 2.5]) { j.kotak(x - 0.28, y - 0.28, 0.42, x + 0.28, y + 0.28, 0.8, tua, "k"); j.kotak(x - 0.12, y - 0.12, 0.8, x + 0.12, y + 0.12, 3.1, kayu, "ka") }
  for (let f = 0; f < 4; f++) t.dalam(0, 0, (f * Math.PI) / 2, 0, () => j.balok([-2.6, -2.5, 3.05], [2.6, -2.5, 3.05], 0.14, 0.2, kayu))
  kerucut(t, kotakRing(-2.5, -2.5, 2.5, 2.5), 3.15, 2.5, gayaAtap(0x6b4a3c, { w: 0.9 }))
  // the yoni: a stepped block with a spout and a socket for the linga
  for (const [e, z0, z1] of [[0.62, 0.42, 0.58], [0.52, 0.58, 0.7], [0.4, 0.7, 1], [0.52, 1, 1.12], [0.6, 1.12, 1.3]] as const) j.kotak(-e, -e, z0, e, e, z1, tua, "k")
  j.kotak(-0.12, -1.02, 1.16, 0.12, -0.6, 1.28, tua, ""); j.kotak(-0.2, -0.2, 1.3, 0.2, 0.2, 1.305, { b: B.polos, w: 0x24221f }, "k"); j.silinder(0, 0, 1.3, 1.62, 0.13, 0.12, 12, lumut)
  // loose carved blocks of the old temple, laid out in rows under the roof and on the grass round it
  for (let i = 0; i < 26; i++) {
    const dalam = i < 12, x = dalam ? (i % 2 ? 1 : -1) * (1.35 + a() * 0.7) : (a() - 0.5) * 9.5, y = dalam ? -1.8 + Math.floor(i / 2) * 0.72 : (a() < 0.5 ? -1 : 1) * (3.9 + a() * 1.3), z = dalam ? 0.42 : 0, p = 0.22 + a() * 0.2, q = 0.16 + a() * 0.14, h = 0.18 + a() * 0.24
    t.dalam(x, y, a() * 0.5 - 0.25, 0, () => { j.kotak(-p, -q, z - 0.1, p, q, z + h, a() < 0.4 ? lumut : tua, "k"); if (a() < 0.4) j.kotak(-p * 0.6, -q * 0.6, z + h, p * 0.6, q * 0.6, z + h + 0.09, tua, "k") })
  }
  for (const [x0, y0, x1, y1] of [[-5.6, -5.6, -1.2, -5.6], [1.2, -5.6, 5.6, -5.6], [5.6, -5.6, 5.6, 5.6], [5.6, 5.6, -5.6, 5.6], [-5.6, 5.6, -5.6, -5.6]] as const) t.jeruji([x0, y0, 0], [x1, y1, 0], 0.9, { b: B.polos, w: 0x2b3330, k: 0.3, r: 0.8 }, 0.18, 0.02)
  t.dalam(3.2, -6.1, 0, 0, () => { j.kotak(-0.05, 0, -0.2, 0.05, 0.08, 1.5, kayu, "k"); j.kotak(-0.95, -0.04, 1, 0.95, 0, 1.75, { b: B.polos, w: 0x1f4a35, r: 0.7 }, ""); tulis(j, "SITUS", 0, 1.48, 0.14, betonAbu, { rata: "tengah", tebal: 0.01, y: -0.04 }); tulis(j, "KETAWANGGEDE", 0, 1.2, 0.17, betonAbu, { rata: "tengah", tebal: 0.01, y: -0.04 }) })
}
