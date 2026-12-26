/** Apa yang bisa dibangun tanpa perender: gedung, halaman, tanah, purwarupa pohon dan rumah kota. Dijalankan di pekerja latar. */
import type { Building } from "../campus.ts"
import { bangunGedung, lantaiDasar } from "./gedung/index.ts"
import type { Panggung, Tukang } from "./gedung/tukang.ts"
import { halaman, pasangLantai, type Kelompok } from "./halaman/index.ts"
import { pamerMobil } from "./halaman/kendaraan.ts"
import type { Lahan, Lampu, Terparkir } from "./halaman/lahan.ts"
import { warnaLapangan } from "./halaman/lapangan.ts"
import type { Mobil } from "./halaman/mobil.ts"
import { pakaiHuruf } from "./huruf.ts"
import type { DaftarPohon } from "./hutan.ts"
import { Jaring, type Mentah, type Potongan } from "./jaring.ts"
import { tumbuhkan, type PurwaSiap } from "./jenis-pohon.ts"
import { Kota } from "./kota.ts"
import { Medan } from "./medan.ts"
import { ringkasan } from "./petakan.ts"
import { rakit, satukan, tipiskan, type Siap } from "./rakit.ts"
import { kemas, type Kemasan } from "./kemas.ts"
import { Tanah } from "./tanah.ts"

/** Data yang dibutuhkan semua pekerjaan. */
export interface Bekal {
  readonly medan: ArrayBuffer
  readonly tapak: ArrayBuffer
  readonly huruf: string
  readonly kota: ArrayBuffer | null
  /** Untuk perangkat yang memorinya sedikit. 1: rincian halus dilebur, tanpa pelat nomor kendaraan; 2 (halamannya sempat mati): tanpa rincian gedung sama sekali. */
  readonly ringkas: 0 | 1 | 2
}
export interface BangunanSiap {
  readonly kulit: ReadonlyArray<Kemasan>
  readonly rinci: ReadonlyArray<Kemasan>
  readonly kaca: ReadonlyArray<Kemasan>
  readonly bening: ReadonlyArray<Kemasan>
  readonly daun: ReadonlyArray<Kemasan>
}
/** Beberapa gedung yang jaring-jaringnya sudah disatukan. */
export interface GedungSiap extends BangunanSiap {
  readonly satu: ReadonlyArray<SatuGedung>
}
export interface SatuGedung {
  readonly id: number
  /** Nomor blok bentuk luarnya di antara semua blok `kulit`, atau −1. */
  readonly blok: number
  readonly lantaiTinggi: ReadonlyArray<Panggung>
  /** Tinggi atapnya dari tanah di tengahnya (m). */
  readonly puncak: number
}
export interface MobilSiap { readonly dekat: Mentah; readonly kaca: Mentah | null; readonly rombongan: boolean }
/** Mobil yang diam: bentuk jauhnya satu blok tiap petak, dan tiap mobil dalam petak itu (bentuk, warna, x, y, z, arah). */
export interface ParkirSiap { readonly jauh: ReadonlyArray<Kemasan>; readonly petak: ReadonlyArray<ReadonlyArray<readonly [number, number, number, number, number, number]>> }
export interface LahanSiap extends BangunanSiap {
  readonly muka: ReadonlyArray<Kemasan>
  readonly marka: ReadonlyArray<Kemasan>
  readonly air: ReadonlyArray<Kemasan>
  readonly lampu: ReadonlyArray<Lampu>
  readonly parkir: ParkirSiap
}

/** Pekerjaan yang bisa diminta, dan hasilnya. */
export interface Pekerjaan {
  readonly gedung: { readonly beri: ReadonlyArray<Building>; readonly hasil: GedungSiap }
  readonly halaman: { readonly beri: { readonly kelompok: Kelompok; readonly hutan: DaftarPohon; readonly pameran: boolean }; readonly hasil: { readonly lahan: LahanSiap; readonly mobil: ReadonlyArray<MobilSiap> } }
  readonly tanah: { readonly beri: null; readonly hasil: { readonly bidang: ReadonlyArray<Kemasan>; readonly kerb: ReadonlyArray<Kemasan> } }
  readonly pohon: { readonly beri: string; readonly hasil: ReadonlyArray<PurwaSiap> }
  readonly kota: { readonly beri: number; readonly hasil: ReadonlyArray<Kemasan> }
}
export type NamaKerja = keyof Pekerjaan

/** Ketinggian tempat luas segitiga di atasnya mencapai 1,1 m²: atap, bukan tiang atau antena. */
function atapTertinggi({ pos: p, idx, petakan }: Siap): number {
  const i = idx.subarray(0, petakan.penuh)
  const l: Array<readonly [number, number]> = []
  for (let q = 0; q < i.length; q += 3) {
    const a = i[q]! * 3, b = i[q + 1]! * 3, c = i[q + 2]! * 3, ux = p[b]! - p[a]!, uz = p[b + 2]! - p[a + 2]!, vx = p[c]! - p[a]!, vz = p[c + 2]! - p[a + 2]!, luas = Math.abs(ux * vz - uz * vx) / 2
    if (luas > 0.02) l.push([Math.max(p[a + 1]!, p[b + 1]!, p[c + 1]!), luas])
  }
  l.sort((x, y) => y[0] - x[0])
  let s = 0
  for (const [h, luas] of l) if ((s += luas) > 1.1) return h
  return l[0]?.[0] ?? 0
}

interface Bangunan { readonly kulit: Siap | null; readonly rinci: Siap | null; readonly kaca: Siap | null; readonly bening: Siap | null; readonly daun: Siap | null }
/** Rincian yang dilebur di gedung dan halaman untuk perangkat yang memorinya sedikit (m). */
const HALUS_RINGKAS = 0.05
const lebur = (j: Jaring): Jaring => { if (j.kosong()) return j; const k = new Jaring(); k.salin(ringkasan(j.potongan(), HALUS_RINGKAS)); return k }
const bangunan = (t: Tukang, ringkas: 0 | 1 | 2): Bangunan => ({ kulit: rakit(t.kulit), rinci: ringkas > 1 ? null : rakit(ringkas ? lebur(t.rinci) : t.rinci), kaca: rakit(t.kaca), bening: rakit(t.bening, false), daun: rakit(ringkas > 1 ? tipiskan(tipiskan(t.daun)) : ringkas ? tipiskan(t.daun) : t.daun, false, 0.25) })
const kemasi = (l: Iterable<Siap | null>, utuh = false) => satukan(l, utuh).map(kemas)
/** Kulit gedung tetap satu blok tiap gedung: garis tepi gedung yang dipilih digambar dari bloknya. */
const sebangun = (l: ReadonlyArray<Bangunan>, utuh = false): BangunanSiap => ({ kulit: kemasi(l.map((s) => s.kulit), utuh), rinci: kemasi(l.map((s) => s.rinci)), kaca: kemasi(l.map((s) => s.kaca)), bening: kemasi(l.map((s) => s.bening)), daun: kemasi(l.map((s) => s.daun)) })

/** Rincian yang dilebur di bentuk jauh kendaraan (m): di bawah satu piksel pada jarak ia mulai dipakai. */
const HALUS_MOBIL = 0.022, HALUS_MOBIL_RINGKAS = 0.15, HALUS_MOBIL_DARURAT = 0.25

export class Isi {
  private readonly bekal: Bekal
  private readonly medan: Medan
  private tanahnya: Tanah | null = null
  private readonly mobil = new Map<Mobil, { readonly no: number; readonly jauh: Potongan }>()
  constructor(bekal: Bekal) {
    this.bekal = bekal
    this.medan = new Medan(bekal.medan)
    pakaiHuruf(bekal.huruf)
  }
  private get tanah(): Tanah {
    if (!this.tanahnya) pasangLantai((this.tanahnya = new Tanah(this.bekal.tapak, this.medan)))
    return this.tanahnya
  }

  kerjakan<K extends NamaKerja>(nama: K, beri: Pekerjaan[K]["beri"]): Pekerjaan[K]["hasil"] {
    const kerja: { readonly [J in NamaKerja]: (b: Pekerjaan[J]["beri"]) => Pekerjaan[J]["hasil"] } = {
      gedung: (l) => {
        const semua = l.map((b) => this.gedung(b))
        let n = 0
        return { ...sebangun(semua.map((g) => g.s), true), satu: semua.map(({ s, ...g }) => ({ ...g, blok: s.kulit ? n++ : -1 })) }
      },
      halaman: ({ kelompok, hutan, pameran }) => {
        const l = halaman(this.tanah, hutan, kelompok, this.bekal.ringkas > 0)
        if (pameran && kelompok === "kendaraan") pamerMobil(l[0]!)
        this.mobil.clear()
        const lahan = this.lahan(l)
        return { lahan, mobil: [...this.mobil.keys()].map((m) => ({ dekat: m.dekat.mentah(), kaca: m.kaca.kosong() ? null : m.kaca.mentah(), rombongan: m.rombongan ?? false })) }
      },
      tanah: () => {
        const kerb = new Map<string, Jaring>()
        this.tanah.kerb((x, y) => {
          const k = `${Math.floor(x / 120)},${Math.floor(y / 120)}`
          let j = kerb.get(k)
          if (!j) kerb.set(k, (j = new Jaring()))
          return j
        })
        const siap = (l: Iterable<Jaring>) => kemasi(Array.from(l, (j) => rakit(j)))
        return { bidang: siap(this.tanah.jaring(warnaLapangan).map((p) => p.jaring)), kerb: siap(kerb.values()) }
      },
      // the closest form of a tree is by far the heaviest: with little memory the next one stands in for it
      pohon: (jenis) => this.bekal.ringkas ? tumbuhkan(jenis).map((p) => ({ ...p, lod: p.lod.map((l, i) => p.lod[Math.max(i, Math.min(this.bekal.ringkas, p.lod.length - 1))] ?? l) })) : tumbuhkan(jenis),
      kota: (jari) => this.bekal.kota ? kemasi(new Kota(this.bekal.kota, null).rumahan(this.medan, jari).map((j) => rakit(j))) : []
    }
    return kerja[nama](beri)
  }

  private gedung(b: Building) {
    const alas = this.medan.tinggi(b.centre[0], b.centre[1]), t = bangunGedung(b, lantaiDasar(b, alas)), s = bangunan(t, this.bekal.ringkas)
    return { s, id: b.id, lantaiTinggi: t.lantaiTinggi, puncak: s.kulit ? atapTertinggi(s.kulit) - alas : 0 }
  }
  private lahan(l: ReadonlyArray<Lahan>): LahanSiap {
    return { ...sebangun(l.map((q) => bangunan(q.t, this.bekal.ringkas))), muka: kemasi(l.map((q) => rakit(q.muka))), marka: kemasi(l.map((q) => rakit(q.marka))), air: kemasi(l.map((q) => rakit(q.air))), lampu: l.flatMap((q) => q.lampu), parkir: this.parkir(l.flatMap((q) => q.mobil)) }
  }
  /** Mobil yang diam, per petak 36 m; dari jauh satu jaring gabungan bentuk ringkasnya. */
  private parkir(semua: ReadonlyArray<Terparkir>): ParkirSiap {
    const petak = new Map<string, Array<Terparkir>>()
    for (const v of semua) {
      const k = `${Math.floor(v.x / 36)},${Math.floor(v.y / 36)},${v.m.rombongan ?? false}`, p = petak.get(k)
      if (p) p.push(v); else petak.set(k, [v])
      if (!this.mobil.has(v.m)) this.mobil.set(v.m, { no: this.mobil.size, jauh: ringkasan(v.m.jauh.potongan(), [HALUS_MOBIL, HALUS_MOBIL_RINGKAS, HALUS_MOBIL_DARURAT][this.bekal.ringkas]!) })
    }
    const l = [...petak.values()]
    const jauh = kemasi(l.map((isi) => {
      const j = new Jaring()
      for (const v of isi) { j.di(v.x, v.y, v.h, v.z); j.salin(this.mobil.get(v.m)!.jauh, v.w) }
      return rakit(j)
    }), true)
    return { jauh, petak: l.map((isi) => isi.map((v) => [this.mobil.get(v.m)!.no, v.w, v.x, v.y, v.z, v.h] as const)) }
  }
}
