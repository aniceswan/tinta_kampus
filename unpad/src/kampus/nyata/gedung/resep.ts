/** Resep tiap gedung kampus Unpad: bentuk atapnya dari citra udara, mukanya dari foto, namanya untuk papan di atas pintunya. */
import { rias, type Rias } from "./muka.ts"
import type { Resep } from "./ragam.ts"
import type { Dekanat } from "./sunda.ts"
import { kacaBiru, kusenPutih } from "./unsur.ts"

const krem = rias(0xeee6d0, 0xd9cdb0, { tiang: 0xeee6d0 }), putih = rias(0xeeece4, 0xdcd9cf, { tiang: 0xeeece4 }), biru = rias(0xeeece4, 0x3f6da8, { tiang: 0xeeece4 }), unpad = "UNIVERSITAS PADJADJARAN"
const d = (atap: number, r: Rias, nama: ReadonlyArray<string>, o: Partial<Dekanat> = {}): Dekanat => ({ atap, r, nama, ...o })

export const DEKANAT: Readonly<Record<number, Dekanat>> = {
  133953219: d(0x5a5450, krem, ["FAKULTAS KEDOKTERAN", unpad]),
  133953220: d(0x625b54, krem, ["FAKULTAS KEDOKTERAN GIGI", unpad], { n: 3 }),
  133953027: d(0x5b544d, putih, ["FAKULTAS MIPA", "OTTO SOEMARWOTO", unpad]),
  133953622: d(0x625c54, krem, ["FAKULTAS ILMU BUDAYA", unpad]),
  133953621: d(0x43454a, biru, ["FAKULTAS ILMU SOSIAL", "DAN ILMU POLITIK", unpad]),
  133953623: d(0x4d4c4b, putih, ["FAKULTAS ILMU KOMUNIKASI", unpad]),
  133955428: d(0x47474a, putih, ["FAKULTAS KEPERAWATAN", unpad]),
  168609967: d(0x55504a, putih, ["FAKULTAS PSIKOLOGI", unpad]),
  133848473: d(0x4f4a46, krem, ["FAKULTAS PERTANIAN", unpad]),
  740633161: d(0x4c423f, krem, ["FAKULTAS TEKNOLOGI", "INDUSTRI PERTANIAN", unpad], { n: 3 }),
  134497370: d(0x4a3b37, krem, ["FAKULTAS PERIKANAN", "DAN ILMU KELAUTAN", unpad], { n: 3 })
}

const ppbs = (n: string): Resep => ({ n: 4, muka: ["bingkai", "ujung"], r: rias(0xeeefec, 0x3c6ea9, { tiang: 0xeeefec, kaca: kacaBiru }), nama: `PPBS ${n}`, gaya: "gunungan" })
const feb = (nama: string, n: number): Resep => ({ n, muka: ["sirip", "ujung"], r: rias(0xe9e6dc, 0x8d8b84, { kusen: kusenPutih }), nama, atap: { puncak: [-0.62, -0.62, 0.62, 0.62], naik: 1.6 } })
export const RESEP: Readonly<Record<number, Resep>> = {
  133952527: ppbs("A"), 133952528: ppbs("B"), 133956279: ppbs("C"), 133956278: ppbs("D"),
  901416830: feb("GEDUNG EPSILON", 3), 901416829: feb("GEDUNG LAMBDA", 4), 901416831: feb("GEDUNG ALPHA", 3), 901416828: feb("GEDUNG DELTA", 3),
  1275557818: { n: 4, muka: ["pita", "ujung"], r: rias(0xe8e6de, 0x6c7a80, { kaca: kacaBiru }), nama: "LABORATORIUM SENTRAL", atap: "datar" },
  133953222: { nama: "GEDUNG FKG 2", r: krem }, 133953221: { nama: "GEDUNG C2", r: krem }, 133848471: { r: krem, nama: "FAPERTA 3" },
  133953032: { r: putih, nama: "BIOLOGI" }, 133953029: { r: putih, nama: "GEOFISIKA" }, 133953034: { r: putih, nama: "KIMIA" }, 168609947: { r: putih, nama: "FISIKA" },
  133952521: { r: putih, nama: "PERPUSTAKAAN FMIPA" }, 134012568: { r: krem, nama: "FTG AKADEMIK 2" }, 134012569: { r: krem, nama: "FTG AKADEMIK 1" }, 134012567: { r: krem, nama: "DEKANAT FTG", atap: "seng", n: 3 },
  133953626: { r: biru, nama: "FISIP 2" }, 133953625: { r: biru, nama: "FISIP 1" }, 133953624: { r: putih, nama: "FIKOM 1" }
}
