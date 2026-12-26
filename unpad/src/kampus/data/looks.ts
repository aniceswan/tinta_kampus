/**
 * Rupa gedung kampus Unpad Jatinangor dari foto Wikimedia Commons (seri "… Unpad 2016", "… Unpad (2024)", panoramio)
 * dan citra udara. Umumnya berdinding krem atau putih di bawah atap limas sirap gelap. Bentuk rincinya ada di nyata/gedung.
 */
import type { Style } from "../campus.ts"

export interface Look {
  readonly style?: Style
  /** Nama tampilan bila nama OSM-nya kurang jelas. */
  readonly label?: string
  readonly levels?: number
  /** Abaikan tinggi dari OSM. */
  readonly ignoreHeight?: boolean
  /** Dinding: terang dan gelap. */
  readonly wall?: readonly [number, number]
  readonly roof?: number
  /** Gedung modern: kisi logam di lantai atas, jalur kaca biru, sirip tegak, lis warna. */
  readonly screen?: boolean
  readonly glassStrip?: boolean
  readonly fins?: boolean
  /** Dinding polos tanpa pita jendela: jendelanya digambar sendiri. */
  readonly plain?: boolean
  readonly band?: number
  /** Pita berwarna di bawah jendela tiap lantai. */
  readonly floorBand?: number
  /** Atap limas bersusun (tingkat di atas atap utama) dan menara runcing di puncaknya. */
  readonly tiers?: number
  readonly spire?: boolean
  /** Foto acuan (nama berkas di Wikimedia Commons). */
  readonly photo: string
}

const krem = [0xeee6d0, 0xc6bea8] as const, putih = [0xeeece4, 0xc4c2ba] as const
/** Gedung kampus yang tak punya foto: krem di bawah sirap gelap. */
export const campusLook: Look = { style: "limas", wall: krem, roof: 0x5a5450, photo: "citra udara" }
const looks: ReadonlyArray<readonly [RegExp, Look]> = [
  [/^Gedung Rektorat Unpad$/i, { style: "datar", levels: 4, wall: [0xdfd8bf, 0xb8a972], photo: "Commons: Rectorate of University of Padjadjaran.jpg" }],
  [/^Masjid Raya Unpad$/i, { label: "Masjid Raya Unpad Bale Aweuhan", style: "limas", levels: 3, wall: [0xf0efea, 0xc8c8c4], roof: 0x3d302b, photo: "Commons: Bale Aweuhan (2024)" }],
  [/^Masjid Ibnu Sina$/i, { style: "limas", levels: 2, wall: [0xe4dcc6, 0xbbb39d], roof: 0x4d4a4b, tiers: 1, photo: "Commons: Masjid Ibnu Sina UNPAD (panoramio)" }],
  [/^Kandaga/i, { label: "Grha Kandaga, Perpustakaan Unpad", style: "datar", levels: 4, wall: krem, photo: "citra udara" }],
  [/^Hall (Basket|Futsal)|^Bale Santika/i, { style: "datar", levels: 3, wall: putih, roof: 0x4f7fb5, photo: "Commons: Sport Hall Unpad (panoramio)" }],
  [/^Asrama Bale/i, { style: "limas", levels: 4, wall: krem, roof: 0x9c3a34, photo: "Commons: Bale 2, Bale 3, 4 PEDCA UNPAD (panoramio)" }],
  [/^Dekanat Fakultas Kedokteran Gigi/i, { style: "limas", levels: 3, wall: krem, photo: "Commons: FKG Unpad 2016" }],
  [/^Dekanat FTIP Unpad|^FPIK$/i, { style: "limas", levels: 3, wall: krem, photo: "Commons: FTIP, FPIK Unpad 2016" }],
  [/^(Dekanat|Gedung 1 FAPSI)/i, { style: "limas", levels: 2, wall: krem, photo: "Commons: FK, FISIP, Fapsi, Fikom, FMIPA Unpad 2016" }],
  [/^PPBS/i, { style: "limas", levels: 4, wall: putih, floorBand: 0x3c6ea9, photo: "Commons: PT Basic Science PTBS (panoramio)" }],
  [/^Laboratorium Sentral/i, { style: "modern", levels: 4, wall: putih, glassStrip: true, photo: "citra udara" }],
  [/^Gedung (Fisip|1 FISIP)/i, { style: "limas", levels: 3, wall: putih, floorBand: 0x3f6da8, photo: "Commons: Fisip Unpad 2016" }],
  [/^(Bank|BNI)/i, { style: "datar", levels: 1, wall: [0xeadf9f, 0xc4b97b], photo: "Commons: Banks/ATM at Unpad gate (panoramio)" }],
  [/^(Kantin|PAKILUN|Ayam Penyet|Caldera|Gazebo|Pos |Student Cent|Selasar|Lapang)/i, { style: "limas", levels: 1, photo: "citra udara" }]
]
/** Gedung tanpa nama di OpenStreetMap, menurut nomornya. */
export const lookById: ReadonlyMap<number, Look> = new Map([
  [168610496, { style: "datar", levels: 2, label: "Tribun Stadion Jati Padjadjaran", photo: "Commons: Stadion Jati Padjadjaran (2024)" }]
])

/** Rupa sebuah gedung menurut namanya, atau nomornya bila tak bernama. */
export function lookOf(id: number, name: string): Look | null {
  if (name) for (const [re, look] of looks) if (re.test(name)) return look
  return lookById.get(id) ?? null
}
