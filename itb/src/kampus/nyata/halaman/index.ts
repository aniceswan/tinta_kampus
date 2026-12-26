/**
 * Halaman kampus: semua yang ada di luar gedung. Tiap kawasan satu `Lahan` supaya yang tak tampak tak digambar;
 * kendaraan dan pernik yang tersebar dibagi per petak 120 m.
 */
import { seeded, toSegment } from "../../geo.ts"
import type { Building } from "../../campus.ts"
import type { DaftarPohon } from "../hutan.ts"
import type { LapisTanah, Tanah } from "../tanah.ts"
import { alunAlun, POHON_ALUN, TATA_ULANG_ALUN } from "./alun.ts"
import { halamanAula, POHON_AULA, TATA_ULANG_AULA } from "./aula.ts"
import { BERSIH_BARAT, halamanAmfiteater, halamanGkuBarat, parkirLima, POHON_BARAT } from "./barat.ts"
import { boulevard, penyeberangan, POHON_BOULEVARD } from "./boulevard.ts"
import { BERSIH_BARAT_LAUT, halamanKimia, halamanSith, jalanE, POHON_BARAT_LAUT, TATA_ULANG_BARAT_LAUT } from "./barat-laut.ts"
import { lantaiFtmd, terasFtmd } from "./ftmd.ts"
import { gerbangSelatan } from "./gerbang-selatan.ts"
import { gerbangUtama, POHON_GERBANG, TATA_ULANG_GERBANG } from "./gerbang.ts"
import { geser, sepanjang } from "./garis.ts"
import { dago, DAGO, LEBAR_DAGO, pagarKampus, tamanSari } from "./jalan.ts"
import { markaJalanTiga, POHON_JALAN3 } from "./jalan-tiga.ts"
import { jalurMasuk } from "./jalur-masuk.ts"
import { kendaraan } from "./kendaraan.ts"
import { pernik } from "./pernik.ts"
import { Lahan } from "./lahan.ts"
import { lapangan } from "./lapangan.ts"
import { plaza, tamanSegi } from "./poros.ts"
import { dibawahAtap, semuaSelasar } from "./selasar.ts"
import { POHON_KEMBAR, TATA_ULANG_KEMBAR, tamanKembar } from "./kembar.ts"
import { lapanganBarat, lapanganTimur, POHON_TENGAH, TATA_ULANG_TENGAH } from "./lapangan-tengah.ts"
import { halamanFisika, POHON_FISIKA, TATA_ULANG_FISIKA } from "./fisika.ts"
import { BUANG_BARAT_DAYA, POHON_BARAT_DAYA, sudutBaratDaya } from "./barat-daya.ts"
import { instalasiAir, pohonTepi } from "./hutan-tepi.ts"
import { halamanTimur, lantaiTimur, POHON_TIMUR, TATA_ULANG_TIMUR } from "./timur.ts"
import { halamanSipil, POHON_SIPIL, TATA_ULANG_SIPIL } from "./sipil.ts"
import { halamanLfm, POHON_LFM } from "./lfm.ts"
import { BERSIH_SELATAN, POHON_SELATAN, selatan } from "./selatan.ts"
import { lantaiSunken, sunken } from "./sunken.ts"
import { lantaiTerowongan, terowongan } from "./terowongan.ts"
import { halamanTenggara, jalanTenggara, lantaiTenggara, padangSelatan, POHON_TENGGARA, TATA_ULANG_TENGGARA } from "./tenggara.ts"
import { lantaiTaman, POHON_TAMAN, tamanGanesha, TATA_ULANG_TAMAN } from "./taman.ts"
import { BERSIH_UTARA, gerbangUtara, lantaiGerbangUtara, menaraAir, plazaKipas, POHON_UTARA } from "./utara.ts"
import { lantaiAlun } from "../alun.ts"
import { POHON_GANESHA, sisihTembok, tepiGanesha } from "./tepi-ganesha.ts"
import { beriRuang } from "./ruang-tajuk.ts"
import { tribun } from "./tribun.ts"
import { BERSIH_WIDYA, lantaiWidya, POHON_WIDYA, undakanTaman, undakanWidya } from "./widya.ts"

/** Tinggi buatan tangan di atas medan: tangga, lubang, jembatan. Dipasang ke `Tanah` sebelum apa pun ditaruh. */
export function pasangLantai(t: Tanah) {
  t.timpa.push(lantaiAlun, lantaiSunken, lantaiTerowongan, lantaiWidya, lantaiGerbangUtara, lantaiTaman, lantaiTimur, lantaiTenggara, lantaiFtmd(t))
}

/** Bagian-bagian yang bisa dibangun terpisah: kawasan yang masing-masing satu `Lahan` (dibagi tiga), yang tersebar per petak, dan kendaraan. */
export const KELOMPOK = ["kendaraan", "petak", 0, 1, 2] as const
export type Kelompok = (typeof KELOMPOK)[number]

export function halaman(tanah: Tanah, hutan: DaftarPohon, kelompok: Kelompok, ringkas = false): Array<Lahan> {
  const semua: Array<Lahan> = [], petak = new Map<string, Lahan>()
  const baru = (isi: (l: Lahan) => void) => { const l = new Lahan(tanah); isi(l); semua.push(l) }
  const di = (x: number, y: number) => {
    const k = `${Math.floor(x / 120)},${Math.floor(y / 120)}`
    let l = petak.get(k)
    if (!l) { petak.set(k, (l = new Lahan(tanah))); semua.push(l) }
    return l
  }
  if (typeof kelompok === "number") {
    for (const f of [alunAlun, tribun, boulevard, penyeberangan, jalurMasuk, gerbangUtama, gerbangSelatan, plaza, undakanWidya, undakanTaman, tamanSegi, sunken, terowongan, gerbangUtara, plazaKipas, menaraAir, lapangan, tamanGanesha, terasFtmd, halamanSith, halamanKimia, jalanE, halamanAmfiteater, halamanGkuBarat, parkirLima, lapanganBarat, lapanganTimur, markaJalanTiga, halamanTenggara, jalanTenggara, padangSelatan, halamanAula, halamanLfm, halamanFisika, halamanSipil, sudutBaratDaya, halamanTimur, instalasiAir].filter((_, i) => i % 3 === kelompok)) baru(f)
    return semua
  }
  if (kelompok === "petak") {
    for (const f of [tamanSari, dago, pagarKampus, semuaSelasar, tamanKembar, selatan, tepiGanesha]) f(di)
    pernik(di, hutan)
    return semua
  }
  baru((l) => kendaraan(l, (x, y, rinci) => (rinci ? di(x, y).t.rinci : di(x, y).t.kulit), ringkas))
  return semua
}

const LUNAK: ReadonlySet<LapisTanah> = new Set(["rumput", "tanah", "serasah", "kota"])
/** Lapis yang tak mungkin ditumbuhi pohon; di paving dan pelataran pohon berdiri di lubang tanamnya sendiri. */
const TERLARANG: ReadonlySet<LapisTanah> = new Set(["lapangan", "trek", "air", "lubang", "aspal", "beton"])

/**
 * Rapikan letak pohon dari citra udara: titik tengah tajuk bisa meleset beberapa meter dari batangnya, jadi batang yang
 * jatuh di jalan atau lapangan digeser ke tanah terdekat; yang tak punya tempat dibuang. Tajuknya tidak menembus dinding gedung.
 */
export function rapikanPohon(tanah: Tanah, d: DaftarPohon, gedung: ReadonlyArray<Building>): DaftarPohon {
  const buang: ReadonlyArray<readonly [number, number]> = [[4.9, 299.5], [4.1, 313], [0, 129.3], [-17.5, -125], [-17.8, -112], [-17, -100], [22.5, -116], [22.8, -104], [-4.8, -252.9], [2.1, -278.9], [2.6, -316.5], [14, -245.6], ...BUANG_BARAT_DAYA], jenis = [...d.jenis, "kenari", "ketapang", "juniper", "kamboja", "cook", "kambojatua", "gersang", "tusam", "zaitun", "pinang", "kaya", "jamuju", "udang", "rumpun", "senja", "lebardaun", "cemaratua", "halamanaula"], k = (n: string) => Math.max(0, jenis.indexOf(n))
  const pohon: Array<DaftarPohon["pohon"][number]> = []
  for (const p of d.pohon) {
    const [x, y, R] = p
    if ([TATA_ULANG_ALUN, ...TATA_ULANG_BARAT_LAUT, ...TATA_ULANG_KEMBAR, ...TATA_ULANG_GERBANG, ...TATA_ULANG_TAMAN, ...TATA_ULANG_TENGAH, ...TATA_ULANG_TENGGARA, ...TATA_ULANG_AULA, ...TATA_ULANG_FISIKA, ...TATA_ULANG_SIPIL, ...TATA_ULANG_TIMUR].some(([x0, y0, x1, y1]) => x > x0 && x < x1 && y > y0 && y < y1) || buang.some(([a, b]) => Math.hypot(a - x, b - y) < 1.2) || [...BERSIH_SELATAN, ...BERSIH_WIDYA, ...BERSIH_UTARA, ...BERSIH_BARAT_LAUT, ...BERSIH_BARAT].some(([a, b, r]) => Math.hypot(a - x, b - y) < r)) continue
    // along the Boulevard the rows are set out below, right behind the benches as in the photographs
    if (x > -13.5 && x < 18.5 && y > -137 && y < -23) continue
    // both edges of Jalan III are planted tree by tree (jalan-tiga.ts); west of it a row of conifers replaces whatever the image's shadows were taken for
    if (x > -131 && x < 82 && y > jalanDua(x) - 15 && y < jalanDua(x) + 9.5) continue
    // the way out of the tunnel is kept clear; the crowns of its neighbours close over it
    if (Math.hypot(x + 17.1, y - 436.6) < 1) { pohon.push([-24.6, 433.2, p[2], p[3], p[4]]); continue }
    if (Math.hypot(x + 4.9, y - 418.2) < 1) { pohon.push([4.6, 415.4, p[2], p[3], p[4]]); continue }
    if (R < 7.4 && x > -239 && x < 121 && Math.abs(y - jalanDua(x)) < 9.5) continue
    // the FTMD terrace: one broad old tree overhangs its deck
    if (x > -184 && x < -156.5 && y > 153 && y < 175.5) continue
    const sisih = sisihTembok(x, y)
    if (sisih) { pohon.push(p[5] === undefined ? [sisih[0], sisih[1], p[2], p[3], p[4]] : [sisih[0], sisih[1], p[2], p[3], p[4], p[5]]); continue }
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
  pohon.splice(0, pohon.length, ...beriRuang({ jenis: d.jenis, pohon }, gedung, (x, y) => !TERLARANG.has(tanah.lapisDi(x, y))).pohon)
  // the garden of the Sunken Court, and the trees round it as the image shows them
  for (const [x, y, R, H, n] of [[-1.6, 306.2, 3.3, 9, "kecil"], [-1, 297.6, 3.5, 10, "kecil"], [8.3, 297, 4.6, 13, "rindang"], [8.8, 304.5, 4.2, 12, "rindang"], [8.6, 288.5, 4.2, 13, "rindang"], [9.3, 312, 3.6, 11, "rindang"]] as const) pohon.push([x, y, R, H, k(n)])
  for (const [x, y, R, H, n] of [[-159.4, 173.7, 7.6, 13, "rindang"], [-163.8, 152.6, 4.6, 9, "kecil"], [-170.5, 153.2, 4.4, 8.4, "kecil"], [-178.5, 153, 4.2, 8, "kecil"]] as const) pohon.push([x, y, R, H, k(n)])
  const tertata: ReadonlyArray<readonly [number, number, number, number, string, number?]> = [...POHON_ALUN, ...POHON_JALAN3, ...POHON_BOULEVARD, ...POHON_GERBANG, ...POHON_TAMAN, ...POHON_GANESHA, ...POHON_SELATAN, ...POHON_WIDYA, ...POHON_UTARA, ...POHON_BARAT_LAUT, ...POHON_BARAT, ...POHON_KEMBAR, ...POHON_TENGAH, ...POHON_TENGGARA, ...POHON_AULA, ...POHON_LFM, ...POHON_FISIKA, ...POHON_SIPIL, ...POHON_BARAT_DAYA, ...POHON_TIMUR]
  for (const [x, y, R, H, n, m] of tertata) pohon.push(m === undefined ? [x, y, R, H, k(n)] : [x, y, R, H, k(n), m])
  for (const [x, y, R, H, n] of pohonTepi(tanah, pohon)) pohon.push([x, y, R, H, k(n)])
  const acak = seeded(41)
  // the road's western end: narrow conifers some twenty metres tall, evenly spaced behind both pavements
  const cemaraDua = seeded(23)
  for (const s of [-1, 1]) for (let x = -236; x < -188; x += 6.1) {
    const X = x + (cemaraDua() - 0.5) * 1.4 + (s > 0 ? 2.6 : 0), Y = jalanDua(X) + s * (5.3 + cemaraDua() * 0.8)
    if (cemaraDua() < 0.1 || !LUNAK.has(tanah.lapisDi(X, Y)) || pohon.some(([a, b, R]) => Math.hypot(a - X, b - Y) < Math.min(4.6, R * 0.8))) continue
    pohon.push([X, Y, 2.3 + cemaraDua() * 0.9, 17 + cemaraDua() * 6, k("cemara")])
  }
  // nothing grows through a walkway's roof
  for (let i = pohon.length - 1; i >= 0; i--) if (dibawahAtap(pohon[i]![0], pohon[i]![1], 0.6)) pohon.splice(i, 1)
  // Dago's rows of conifers on both pavements; only the broad old crowns found in the image stay between them
  const cemara = k("cemara"), dekatDago = (x: number, y: number) => x > 240 && DAGO.some((p) => p.some((q, i) => i > 0 && jarakRuas(x, y, p[i - 1]!, q) < 12))
  const sisa = pohon.filter(([x, y, R]) => R > 6.3 || !dekatDago(x, y))
  for (const p of DAGO) sepanjang(geser(p, LEBAR_DAGO / 2 + 1.5), 6.6, (x, y) => {
    if (y < -480 || y > 735 || Math.abs(x) > 440 || tanah.lapisDi(x, y) !== "trotoar" || acak() < 0.12 || sisa.some(([a, b, R]) => R > 6.3 && Math.hypot(a - x, b - y) < 5)) return
    sisa.push([x + (acak() - 0.5) * 0.5, y + (acak() - 0.5) * 1.2, 2.4 + acak() * 1.0, 13 + acak() * 7, cemara])
  }, 3)
  return { jenis, pohon: sisa.map((p) => mundurDariTepi(tanah, p)) }
}

/** Setengah lebar kaki pohon besar (m), dan turunnya tanah di sana yang membuat akarnya menggantung. */
const KAKI = 1.15, GANTUNG = 0.22
/** Seberapa jauh tanah di sekeliling kaki pohon di titik ini jatuh di bawah batangnya (m). */
export function jatuhDiKaki(tanah: Tanah, x: number, y: number): number {
  const z = tanah.tinggi(x, y)
  let jatuh = 0
  for (let i = 0; i < 12; i++) jatuh = Math.max(jatuh, z - tanah.tinggi(x + Math.cos(i * 0.5236) * KAKI, y + Math.sin(i * 0.5236) * KAKI))
  return jatuh
}
/** Pohon besar di bibir undakan mundur paling jauh 1,2 m, sampai seluruh kakinya di tanah. */
function mundurDariTepi(tanah: Tanah, p: DaftarPohon["pohon"][number]): DaftarPohon["pohon"][number] {
  const [x, y, R, H] = p
  if (H < 11 || R < 3.5) return p
  let jatuh = jatuhDiKaki(tanah, x, y), ke: readonly [number, number] | null = null
  if (jatuh < GANTUNG) return p
  const lapis = tanah.lapisDi(x, y), z = tanah.tinggi(x, y)
  for (const r of [0.4, 0.8, 1.2]) for (let i = 0; i < 12; i++) {
    const X = x + Math.cos(i * 0.5236) * r, Y = y + Math.sin(i * 0.5236) * r, t = tanah.lapisDi(X, Y) === lapis && tanah.tinggi(X, Y) > z - 0.1 ? jatuhDiKaki(tanah, X, Y) : Infinity
    // back from the ledge, never down over it; and a farther place must be clearly better
    if (t < jatuh - 0.06) { jatuh = t; ke = [X, Y] }
  }
  return ke ? (p[5] === undefined ? [ke[0], ke[1], R, H, p[4]] : [ke[0], ke[1], R, H, p[4], p[5]]) : p
}
const jarakRuas = (x: number, y: number, a: readonly [number, number], b: readonly [number, number]) => toSegment(x, y, a, b).distance

/** Garis tengah Jalan II: y menurut x. */
const jalanDua = (x: number) => 12.3 + ((x + 188.3) / 379.7) * 9.2 + (x < -188.3 ? ((-188.3 - x) / 379.7) * 9.2 : 0) + 0.9 * Math.max(0, 1 - Math.abs(x + 60) / 130)
