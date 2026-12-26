/** Membangun seluruh dunia peta realistis: tanah, pohon, gedung, halaman, langit, rumput, kota, dan benturannya. */
import { Mesh, MeshStandardMaterial } from "three"
import type { Building } from "../campus.ts"
import { punyaBentuk } from "./gedung/index.ts"
import { KELOMPOK, pasangLantai, rapikanPohon } from "./halaman/index.ts"
import { KOLAM } from "./halaman/tokoh.ts"
import type { Lampu } from "./halaman/lahan.ts"
import type { DaftarPohon } from "./hutan.ts"
import { Kota } from "./kota.ts"
import { lampuDinding } from "./lampu.ts"
import { Mesin, URUT, type Maju } from "./mesin.ts"
import type { Pilihan } from "./mutu.ts"
import { Pabrik } from "./pabrik.ts"
import { Tabrak } from "./tabrak.ts"
import type { PurwaSiap } from "./jenis-pohon.ts"
import { unduh, unduhBiner } from "./unduh.ts"

export interface Dunia {
  readonly mesin: Mesin
  readonly tabrak: Tabrak
  /** Banyaknya pohon yang ditanam. */
  readonly pohon: number
  /** Unduh dan pasang tekstur penuhnya; dipanggil setelah petanya tampil. */
  readonly pertajam: () => Promise<void>
}

/** ?pameran: satu dari tiap purwarupa pohon di Lapangan Rektorat, untuk dilihat dari dekat. Nama, jari-jari, tinggi, ragam. */
const PAMER: ReadonlyArray<readonly [string, number, number, number]> = [
  ["rindang", 6.4, 18, 0], ["rindang", 7.8, 16, 1], ["rindang", 5.4, 20, 2], ["rindang", 8.2, 15, 3], ["rindang", 6, 17, 4], ["raksasa", 8.4, 24, 0], ["raksasa", 7.8, 23, 1], ["trembesi", 9.2, 14, 0], ["trembesi", 8.4, 16, 1],
  ["kecil", 2.5, 6.2, 0], ["kecil", 2.8, 6.8, 1], ["kecil", 2.9, 5.6, 2], ["kecil", 2, 7.4, 3], ["perak", 3.6, 7.6, 0], ["perak", 3.3, 8.4, 1], ["cemara", 2.9, 21, 0], ["juniper", 3.3, 11.9, 0], ["palem", 2.6, 9, 0], ["palem", 2.4, 7.4, 1],
  ["flamboyan", 10, 12.5, 0], ["kuning", 7.6, 11.5, 0], ["bungur", 4.4, 10.5, 0], ["pisang", 1.8, 3.6, 0], ["bambu", 3.4, 10, 0], ["perdu", 1.5, 1.9, 0], ["perdu", 1.6, 2.1, 1], ["perdu", 1.4, 1.6, 2]
]
const PAMER_JENIS = ["kenari", "ketapang", "juniper"] as const
const pameran = (d: DaftarPohon): DaftarPohon => ({
  jenis: [...d.jenis, ...PAMER_JENIS], pohon: [...d.pohon.filter(([x, y]) => x < -140 || x > 0 || y < -110 || y > -20), ...PAMER.map(([n, r, t, v], i): readonly [number, number, number, number, number, number] => [-98 + (i % 7) * 12, -100 + Math.floor(i / 7) * 14, r, t, [...d.jenis, ...PAMER_JENIS].indexOf(n), v])]
})

/**
 * Bangun semuanya di kanvas ini. `q` boleh mematikan bagian-bagiannya untuk pemeriksaan: gundul (tanpa pohon), pameran,
 * tanpabuka, tanpakota, tanparumput, sembunyi=ID,ID (gedung yang tak didirikan); surya=HARI,JAM memindahkan matahari ke
 * hari ke-n tahun itu dan jam WIB sebuah foto. `maju` dipanggil dengan bagian yang sudah selesai (0…1) dan keterangannya.
 */
export async function bangunDunia(kanvas: HTMLCanvasElement, pilihan: Pilihan, gedung: ReadonlyArray<Building>, q: URLSearchParams, maju: Maju, ringkas: 0 | 1 | 2 = 0): Promise<Dunia> {
  const dasar = new URL("nyata/", document.baseURI).href, m = new Mesin(kanvas, pilihan.mesin(devicePixelRatio || 1)), jeda = () => new Promise((r) => setTimeout(r))
  m.ringkas = ringkas > 0
  const surya = (q.get("surya") ?? "").split(",").map(Number)
  if (surya.length === 2 && surya.every(Number.isFinite)) m.langit.surya = [surya[0]!, surya[1]!]
  let t0 = performance.now()
  const catat = (nama: string) => { const t = performance.now(); console.info(nama, Math.round(t - t0), "ms"); t0 = t }

  maju(0.02, "Mengunduh kampus")
  const dataKota = q.has("tanpakota") ? null : unduhBiner(dasar + "kota.bin"), unduhKota = dataKota && Kota.muat(dasar, dataKota)
  const bahan = m.muat(dasar, (f) => maju(0.02 + f * 0.56, "Menyiapkan bahan"))
  const [medan, tapak, huruf, asli, isiKota] = await Promise.all([unduhBiner(dasar + "medan.bin"), unduhBiner(dasar + "tapak.bin"), unduh(dasar + "huruf.json").then((r) => r.text()), unduh(dasar + "pohon.json").then((r) => r.json() as Promise<DaftarPohon>), dataKota])
  catat("data")
  // everything that needs no renderer is built by workers, side by side, while the textures are still coming in
  const pabrik = new Pabrik({ medan, tapak, huruf, kota: isiKota, ringkas })
  // little memory: one thing at a time, asked for only when the one before is on the card
  const minta = <T>(f: () => Promise<T>) => { const p = ringkas ? null : f(); return () => p ?? f() }, bagian = ringkas ? 10 : 4
  const sembunyi = new Set((q.get("sembunyi") ?? "").split(",").filter(Boolean).map(Number)), pilih = gedung.filter((b) => punyaBentuk(b) && !sembunyi.has(b.id))
  m.bertanah(medan, tapak)
  pasangLantai(m.tanah)
  const hutan = q.has("pameran") || q.has("gundul") ? { jenis: [], pohon: [] } : rapikanPohon(m.tanah, asli, gedung)
  const siapHalaman = KELOMPOK.map((kelompok) => minta(() => pabrik.minta("halaman", { kelompok, hutan, pameran: q.has("pameran") })))
  const siapGedung = Array.from({ length: bagian }, (_, k) => minta(() => pabrik.minta("gedung", pilih.filter((_, i) => i % bagian === k))))
  const siapTanah = minta(() => pabrik.minta("tanah", null)), siapKota = minta(() => pabrik.minta("kota", ringkas > 1 ? 700 : pilihan.jariKota))
  const kota = isiKota ? new Kota(isiKota, null) : null
  const pohon = q.has("gundul") ? hutan : q.has("pameran") ? pameran(asli) : kota ? kota.pohon(hutan, pilihan.pohonKota) : hutan
  const siapPohon = [...new Set(pohon.pohon.map((p) => pohon.jenis[p[4]]!))].map((n) => minta(async () => [n, await pabrik.minta("pohon", n)] as const))
  if (!ringkas) pabrik.selesai()
  catat("persiapan")
  // little memory: what has been sent to the graphics card is done before more is sent
  const usai = async (nama: string) => { if (ringkas) await m.tuntas(); catat(nama) }

  const tabrak = new Tabrak(m.tanah)
  tabrak.kolam.push(KOLAM, ...m.tanah.danau.map((d) => d.p))
  m.padat = (j, b) => tabrak.tambah(b, (q) => j.baca(m.gl, q))
  await bahan
  await usai("bahan")
  maju(0.6, "Membentuk tanah")
  const bidang = await siapTanah()
  if (ringkas) pabrik.segarkan()
  m.pasang(bidang.bidang, m.bahan.tanah, { bayang: false, urut: URUT.tanah })
  m.pasang(bidang.kerb, m.bahan.padat, { bayang: false })
  const jauh = new Mesh(m.medan.petaJauh(() => [1, 1, 1]), m.bahan.jauh)
  jauh.renderOrder = URUT.bukit
  const alas = new Mesh(m.medan.petaDasar(0.3, () => false), new MeshStandardMaterial({ color: 0x3a3126, roughness: 1 }))
  alas.renderOrder = URUT.alas
  m.scene.add(jauh, alas)
  await usai("tanah")

  maju(0.64, "Mendirikan gedung")
  for (const [i, g] of siapGedung.entries()) { m.dirikan(await g()); if (ringkas) { await m.tuntas(); if (i % 3 === 2) pabrik.segarkan() } }
  await usai("gedung")
  maju(0.68, "Menata halaman")
  const lampu: Array<Lampu> = []
  for (const siap of siapHalaman) {
    const { lahan, mobil } = await siap()
    if (ringkas) pabrik.segarkan()
    const bentuk = mobil.map((x) => m.bentukMobil(x))
    m.pasangLahan(lahan, bentuk); lampu.push(...lahan.lampu)
  }
  await usai("halaman")
  maju(0.72, "Menanam pohon")
  const purwa: Array<readonly [string, ReadonlyArray<PurwaSiap>]> = []
  for (const p of siapPohon) purwa.push(await p())
  if (ringkas) pabrik.segarkan()
  if (!q.has("gundul")) {
    m.tanam(pohon, purwa)
    for (const [x, y, r] of m.hutan?.batang() ?? []) tabrak.tambahPohon(x, y, r)
    if (m.hutan) m.hutan.rapat = pilihan.rapat * Math.sqrt(m.mutu.rasio)
  }
  m.lampu = { kampus: lampu, dinding: lampuDinding(gedung), kota: kota?.lampu() ?? [] }
  m.bayang.semua()
  await usai("pohon")

  maju(0.76, "Menghitung cahaya langit")
  await jeda()
  if (!q.has("tanpabuka")) await m.bukaLangit(ringkas ? async (f) => { maju(0.76 + f * 0.07, "Menghitung cahaya langit"); await m.tuntas() } : null)
  await usai("langit terbuka")
  if (pilihan.rumput && !q.has("tanparumput")) m.rumputkan()
  await usai("rumput")
  const berkota = await unduhKota
  if (berkota) {
    maju(0.83, "Membangun Jatinangor di sekelilingnya")
    berkota.dirikan(m, await siapKota())
    m.bayang.semua()
  }
  if (ringkas) pabrik.selesai()
  await usai("kota")
  maju(0.97, "Menyalakan matahari")
  await jeda()
  return { mesin: m, tabrak, pohon: pohon.pohon.length, pertajam: async () => { await m.pertajam(dasar); if (!pilihan.kotaKecil) await berkota?.pertajam(m.gl, dasar) } }
}
