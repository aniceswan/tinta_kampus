/**
 * Halaman kampus: semua yang ada di luar gedung. Tiap kawasan satu `Lahan` supaya yang tak tampak tak digambar;
 * kendaraan dan pernik yang tersebar dibagi per petak 120 m.
 */
import type { Building } from "../../campus.ts"
import type { DaftarPohon } from "../hutan.ts"
import type { LapisTanah, Tanah } from "../tanah.ts"
import { jalanKampus, jalanKota, pagarKampus } from "./jalan.ts"
import { kendaraan } from "./kendaraan.ts"
import { Lahan } from "./lahan.ts"
import { gerbang, jembatanCincin, kolamRektorat, lantaiCincin, plazaRektorat, stadion } from "./tokoh.ts"
import { sungai } from "./sungai.ts"
import { beriRuang } from "./ruang-tajuk.ts"
import { deretan } from "./tanaman.ts"
import { penahan, tanggaSetapak } from "./lereng.ts"
import { pernik } from "./pernik.ts"

/** Tinggi buatan tangan di atas medan: tangga, lubang, jembatan. Dipasang ke `Tanah` sebelum apa pun ditaruh. */
export function pasangLantai(t: Tanah) {
  t.timpa.push(lantaiCincin(t))
}

/** Bagian-bagian yang bisa dibangun terpisah: kawasan yang masing-masing satu `Lahan` (dibagi tiga), yang tersebar per petak, dan kendaraan. */
export const KELOMPOK = ["kendaraan", "petak", 0, 1, 2] as const
export type Kelompok = (typeof KELOMPOK)[number]
const KAWASAN: ReadonlyArray<(l: Lahan) => void> = [gerbang, kolamRektorat, stadion, jembatanCincin, plazaRektorat]

export function halaman(tanah: Tanah, hutan: DaftarPohon, kelompok: Kelompok, ringkas = false): Array<Lahan> {
  const semua: Array<Lahan> = [], petak = new Map<string, Lahan>()
  const baru = (isi: (l: Lahan) => void) => { const l = new Lahan(tanah); isi(l); semua.push(l) }
  const di = (x: number, y: number) => {
    const k = `${Math.floor(x / 120)},${Math.floor(y / 120)}`
    let l = petak.get(k)
    if (!l) { petak.set(k, (l = new Lahan(tanah))); semua.push(l) }
    return l
  }
  if (typeof kelompok === "number") { KAWASAN.forEach((f, i) => { if (i % 3 === kelompok) baru(f) }); return semua }
  if (kelompok === "petak") {
    for (const f of [jalanKampus, jalanKota, pagarKampus, sungai, tanggaSetapak, penahan]) f(di)
    pernik(di, hutan)
    return semua
  }
  baru((l) => kendaraan(l, (x, y, rinci) => (rinci ? di(x, y).t.rinci : di(x, y).t.kulit), ringkas))
  return semua
}

/** Tempat yang memang terbuka (x, y, jari-jari): kolam dan pelataran rektorat, pelataran Bale Aweuhan, pulau gerbang, badan Jembatan Cincin. */
const BEBAS: ReadonlyArray<readonly [number, number, number]> = [[-229, 492, 13], [-243, 479, 11], [-256, 465, 7], [-215, 506, 13], [233, -583, 21], [248, -589, 19], [292, -652, 14], [290, -667, 13], [290, -704, 16], [276, -692, 5], [610, 23, 5], [600, 10, 5], [589, -4, 5], [579, -20, 5], [572, -32, 5], [566, -45, 5], [560, -61, 5], [555, -76, 5], [595, 3, 5], [584, -12, 5], [606, -14, 11], [592, -34, 11], [580, -52, 10], [618, -32, 9], [586, 22, 13], [572, 4, 14], [560, -16, 13], [551, -38, 11], [545, 18, 13], [533, -8, 12]]
const LUNAK: ReadonlySet<LapisTanah> = new Set(["rumput", "tanah", "serasah", "kota"])
/** Lapis yang tak mungkin ditumbuhi pohon; di paving dan pelataran pohon berdiri di lubang tanamnya sendiri. */
const TERLARANG: ReadonlySet<LapisTanah> = new Set(["lapangan", "trek", "air", "lubang", "aspal", "beton"])

/**
 * Rapikan letak pohon dari citra udara: titik tengah tajuk bisa meleset beberapa meter dari batangnya, jadi batang yang
 * jatuh di jalan atau lapangan digeser ke tanah terdekat; yang tak punya tempat dibuang. Tajuknya tidak menembus dinding gedung.
 */
export function rapikanPohon(tanah: Tanah, d: DaftarPohon, gedung: ReadonlyArray<Building>): DaftarPohon {
  const pohon: Array<DaftarPohon["pohon"][number]> = []
  for (const p of d.pohon) {
    const [x, y, R] = p
    if (BEBAS.some(([a, b, r]) => Math.hypot(x - a, y - b) < r + Math.min(R, 3) * 0.6)) continue
    if (!TERLARANG.has(tanah.lapisDi(x, y))) { pohon.push(p); continue }
    let ada: readonly [number, number] | null = null
    for (let r = 0.6; r < Math.max(3, R * 0.95) && !ada; r += 0.6)
      for (let i = 0; i < 16 && !ada; i++) {
        const g = (i / 16) * Math.PI * 2, X = x + Math.cos(g) * r, Y = y + Math.sin(g) * r
        // not only the trunk: its foot needs half a metre of soil around it
        if (LUNAK.has(tanah.lapisDi(X, Y)) && [0, 1, 2, 3].every((q) => LUNAK.has(tanah.lapisDi(X + Math.cos(q * 1.571) * 0.45, Y + Math.sin(q * 1.571) * 0.45)))) ada = [X, Y]
      }
    if (ada) pohon.push(p[5] === undefined ? [ada[0], ada[1], p[2], p[3], p[4]] : [ada[0], ada[1], p[2], p[3], p[4], p[5]])
  }
  return beriRuang(deretan(tanah, { jenis: d.jenis, pohon }), gedung, (x, y) => !TERLARANG.has(tanah.lapisDi(x, y)))
}
