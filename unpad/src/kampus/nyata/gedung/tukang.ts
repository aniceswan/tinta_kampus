/**
 * Tukang: perkakas untuk membangun satu gedung. Semua ukuran dalam meter pada bingkai setempat yang diatur `di()` atau
 * `sisi()`. Untuk dinding, bingkainya: x sepanjang dinding, −y ke luar, z ke atas dari lantai dasar gedung.
 *
 * Hasilnya empat jaring: kulit (selalu digambar), rinci (hanya dari dekat: kusen kecil, AC, talang, terali), kaca, dan daun
 * (tanaman yang menempel pada gedung).
 */
import type { Xy } from "../../types.ts"
import { Jaring, type Cat, type V3, type Naung } from "../jaring.ts"
import { B } from "../lapis.ts"
import { D, tulisHelai, tulisKartu, type NamaDaun } from "../tumbuh.ts"

export type { Cat, V3 }
export { B }

/** Cat kaca: warna bias, kadar tirai, peluang lampunya menyala malam hari, tinggi ruang di baliknya. */
export interface Kaca {
  readonly w: number
  readonly buram?: boolean
  readonly tirai?: number
  readonly nyala?: number
  readonly lantai?: number
}
export interface Kusen {
  readonly cat: Cat
  /** Lebar batang kusen luar dan batang pembaginya. */
  readonly l?: number
  readonly b?: number
  /** Banyaknya kolom kaca, dan letak batang mendatar (0…1 dari bawah). */
  readonly kolom?: number
  readonly baris?: ReadonlyArray<number>
  /** Hanya digambar dari dekat (jendela kecil di gedung tinggi). */
  readonly dekat?: boolean
}
/** Lantai gedung yang menggantikan tanah di peta cahaya: titik petanya, tingginya (m dari DATUM), dan warnanya. */
export interface Panggung {
  readonly ring: ReadonlyArray<Xy>
  readonly z: number
  readonly w: number
}
/** Lubang di dinding dan pengisinya. */
export interface Lubang {
  readonly a: number
  readonly b: number
  readonly z0: number
  readonly z1: number
  /** Dalamnya kusen dari muka dinding. */
  readonly d?: number
  readonly kaca?: Kaca | null
  readonly kusen?: Kusen
  /** Daun pintu pejal alih-alih kaca. */
  readonly pintu?: Cat
  /** Ambang menonjol di bawah jendela. */
  readonly ambang?: Cat
  /** Tinggi lantai ruang di balik kaca (untuk ruangan semunya). */
  readonly lt?: number
  /** Warna sisi dalam lubang; bawaannya sewarna dinding. */
  readonly tepi?: Cat
}

/** Gumpalan tanaman rambat di kepala kolom: jari-jari, tinggi kubahnya, panjang tirainya. */
export interface Rimbun {
  readonly r: number
  readonly naik: number
  readonly turun: number
  /** Jari-jari ujung bawah dibanding yang terlebar. */
  readonly leher?: number
  /** Kerapatan daunnya; 1 menutup permukaannya dua lapis. */
  readonly rapat?: number
  /** Bentuk untaiannya: "tirai" (serambut) atau "untai" (berdaun kecil). */
  readonly jenis?: NamaDaun
  /** Daun kedua yang mengisi kubahnya (bugenvil: ranting berdaun ke segala arah di antara untaiannya). */
  readonly campur?: NamaDaun
  /** Bagian daun kedua itu; bawaannya 1. */
  readonly kadarCampur?: number
  /** Ukuran kartu daunnya dibanding bawaan; di bawah 1 daunnya lebih kecil dan kartunya lebih banyak. */
  readonly s?: number
  /** Banyaknya pucuk liar yang mencuat dari kubahnya. */
  readonly liar?: number
  /** Gepeng: arah memanjangnya (rad) dan perbandingan lebar tegak lurusnya; dipakai di sepanjang balok, tempat rambatan bersambung. */
  readonly pipih?: readonly [number, number]
  readonly daun: ReadonlyArray<number>
  /** Warna pucuk-pucuk muda di puncak kubahnya. */
  readonly pucuk?: ReadonlyArray<number>
  /** Warna bagian bawahnya yang mengering. */
  readonly kering?: ReadonlyArray<number>
  readonly inti?: number
  /** Bunga: `kadar` bagian permukaan yang tertutup; `larik`: berderet di sepanjang untaian, bukan bertandan; `s`: ukurannya; `rata`: tersebar merata. */
  readonly bunga?: { readonly lapis: NamaDaun; readonly w: ReadonlyArray<number>; readonly kadar: number; readonly larik?: boolean; readonly s?: number; readonly rata?: boolean }
  /** Peluang sehelai daun di titik ini dibuang (1: di dalam dinding, 0: bebas). */
  readonly tolak?: (x: number, y: number, z: number) => number
}

export const kayuTua: Cat = { b: B.papan, w: 0x4a3a2e, k: 0.25, r: 0.9 }
export const hitamKayu: Cat = { b: B.papan, w: 0x2b2420, k: 0.2, r: 0.85 }
export const besi: Cat = { b: B.polos, w: 0x3c4146, r: 0.8, m: 0.2 }
export const putihCat: Cat = { b: B.plester, w: 0xe9e7e0, k: 0.45 }
export const betonAbu: Cat = { b: B.beton, w: 0x9f9b93, k: 0.6 }

export class Tukang {
  readonly kulit = new Jaring()
  readonly rinci = new Jaring()
  readonly kaca = new Jaring()
  /** Kaca bening yang tembus pandang (atrium, rumah kaca); `k` pada catnya: tebalnya lapisan debu. */
  readonly bening = new Jaring()
  readonly daun = new Jaring()
  readonly lantaiTinggi: Array<Panggung> = []
  /** Tinggi lantai dasar gedung (m dari DATUM). */
  readonly alas: number
  private readonly tumpuk: Array<[number, number, number, number]> = []
  private f: [number, number, number, number] = [0, 0, 0, 0]
  constructor(alas: number) {
    this.alas = alas
    this.di(0, 0)
  }

  /** Bingkai setempat di titik peta (x, y) dengan sumbu x berarah `arah`, dan z dihitung dari lantai dasar. */
  di(x: number, y: number, arah = 0, z = 0): this {
    this.f = [x, y, arah, z]
    for (const j of [this.kulit, this.rinci, this.kaca, this.bening, this.daun]) j.di(x, y, arah, this.alas + z)
    return this
  }
  /** Catat lantai tinggi ini (dek, podium): cahaya langit dan pantulan di atasnya dihitung dari permukaannya, bukan dari tanah di bawahnya. */
  panggung(ring: ReadonlyArray<Xy>, z: number, w: number): this {
    this.lantaiTinggi.push({ ring: ring.map(([x, y]) => this.kulit.peta(x, y)), z: this.alas + this.f[3] + z, w })
    return this
  }
  /** Naungan untuk semua yang dibangun sesudahnya (kecuali daun); null menghentikannya. */
  naungi(n: Naung | null): this {
    for (const j of [this.kulit, this.rinci, this.kaca, this.bening]) j.naung = n
    return this
  }
  /** Bingkai dinding dari a ke b: x sepanjang dinding, −y ke luar (untuk tapak berlawanan arah jarum jam). Mengembalikan panjangnya. */
  sisi(a: Xy, b: Xy, z = 0): number {
    this.di(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), z)
    return Math.hypot(b[0] - a[0], b[1] - a[1])
  }
  /** Bingkai baru di dalam bingkai sekarang, lalu kembali seperti semula. */
  dalam(x: number, y: number, putar: number, z: number, isi: () => void) {
    const [, , c, d] = this.f, [px, py] = this.kulit.peta(x, y)
    this.tumpuk.push(this.f)
    this.di(px, py, c + putar, d + z)
    isi()
    const s = this.tumpuk.pop()!
    this.di(...s)
  }

  /** Jalankan `isi` di bingkai tiap sisi cincin setempat (berlawanan arah jarum jam): x sepanjang sisi, −y ke luar. */
  tiapSisi(ring: ReadonlyArray<Xy>, isi: (panjang: number, i: number) => void, z = 0) {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i]!, b = ring[(i + 1) % ring.length]!
      this.dalam(a[0], a[1], Math.atan2(b[1] - a[1], b[0] - a[0]), z, () => isi(Math.hypot(b[0] - a[0], b[1] - a[1]), i))
    }
  }

  // -------------------------------------------------------------- walls and openings
  /** Dinding datar sepanjang x (0…L) dengan lubang-lubangnya; tiap lubang diisi kusen dan kaca. */
  dinding(x0: number, x1: number, z0: number, z1: number, cat: Cat, lubang: ReadonlyArray<Lubang> = [], y = 0) {
    const j = this.kulit, urut = [...lubang].filter((l) => l.b > x0 + 0.02 && l.a < x1 - 0.02).sort((p, q) => p.a - q.a || p.z0 - q.z0)
    const muka = (a: number, b: number, c: number, d: number) => { if (b - a > 1e-3 && d - c > 1e-3) j.bidang([[a, y, c], [b, y, c], [b, y, d], [a, y, d]], cat) }
    let x = x0
    for (let i = 0; i < urut.length;) {
      // openings that overlap along the wall form one group; inside it the wall is filled band by band
      const kol = [urut[i]!], a = Math.max(x0, urut[i]!.a)
      let b = Math.min(x1, urut[i]!.b), k = i + 1
      while (k < urut.length && urut[k]!.a < b - 0.02) { b = Math.max(b, Math.min(x1, urut[k]!.b)); kol.push(urut[k++]!) }
      muka(x, a, z0, z1)
      const zs = [...new Set([z0, z1, ...kol.flatMap((q) => [Math.max(z0, q.z0), Math.min(z1, q.z1)])])].sort((p, q) => p - q)
      let mulai: number | null = null
      for (let r = 0; r + 1 < zs.length; r++) {
        const m = (zs[r]! + zs[r + 1]!) / 2, isi = kol.filter((q) => q.z0 < m && q.z1 > m)
        if (isi.length === 0) { mulai ??= zs[r]!; continue }
        if (mulai !== null) { muka(a, b, mulai, zs[r]!); mulai = null }
        let u = a
        for (const q of isi) { muka(u, Math.max(x0, q.a), zs[r]!, zs[r + 1]!); u = Math.max(u, Math.min(x1, q.b)) }
        muka(u, b, zs[r]!, zs[r + 1]!)
      }
      if (mulai !== null) muka(a, b, mulai, z1)
      x = b
      i = k
    }
    muka(x, x1, z0, z1)
    for (const l of urut) this.isiLubang(l, cat, y)
  }

  /** Sisi dalam lubang, kaca, kusen, pintu dan ambangnya. */
  isiLubang(l: Lubang, dinding: Cat, y = 0) {
    const j = this.kulit, d = l.d ?? 0.14, t = l.tepi ?? dinding, { a, b, z0, z1 } = l, y1 = y + d
    j.bidang([[a, y, z0], [a, y1, z0], [a, y1, z1], [a, y, z1]], t)
    j.bidang([[b, y1, z0], [b, y, z0], [b, y, z1], [b, y1, z1]], t)
    j.bidang([[a, y1, z1], [b, y1, z1], [b, y, z1], [a, y, z1]], t)
    if (z0 > 0.05) j.bidang([[a, y, z0], [b, y, z0], [b, y1, z0], [a, y1, z0]], t)
    if (l.kaca) this.lembarKaca(a, b, z0, z1, l.kaca, y1, l.lt ?? z0 - 0.9)
    if (l.pintu) j.bidang([[a, y1, z0], [b, y1, z0], [b, y1, z1], [a, y1, z1]], l.pintu)
    if (l.kusen) this.kusen(a, b, z0, z1, l.kusen, y1)
    if (l.ambang) this.rinci.kotak(a - 0.06, y - 0.07, z0 - 0.07, b + 0.06, y + 0.02, z0, l.ambang, "n")
  }

  /** Selembar kaca tegak di bidang y. `lt`: tinggi lantai ruang di baliknya. */
  lembarKaca(a: number, b: number, z0: number, z1: number, k: Kaca, y = 0, lt = 0) {
    const h = k.lantai ?? 3.6, cat: Cat = { b: k.buram ? 1 : 0, w: k.w, k: k.tirai ?? 0.3, m: k.nyala ?? 0.35, r: Math.min(12.7, h) * 20 / 127.5 }, j = this.kaca, f = this.f[0] * 0.37 + this.f[1] * 0.61
    const v = (x: number, z: number) => j.v(x, y, z, 0, -1, 0, x + f, z - lt, cat)
    const p = v(a, z0), q = v(b, z0), r = v(b, z1), s = v(a, z1)
    j.i3(p, q, r); j.i3(p, r, s)
  }

  /** Kusen dan batang pembagi di muka kaca (bidang y). */
  kusen(a: number, b: number, z0: number, z1: number, k: Kusen, y = 0) {
    const j = k.dekat ? this.rinci : this.kulit, l = k.l ?? 0.07, t = k.b ?? 0.045, m = y - 0.055, n = y - 0.004
    const tegak = (x: number, w: number, c = z0, d = z1) => j.kotak(x - w / 2, m, c, x + w / 2, n, d, k.cat, "nka")
    const datar = (z: number, w: number) => j.kotak(a, m + 0.004, z - w / 2, b, n, z + w / 2, k.cat, "nbt")
    tegak(a + l / 2, l); tegak(b - l / 2, l)
    datar(z0 + l / 2, l); datar(z1 - l / 2, l)
    const n2 = k.kolom ?? 1
    for (let i = 1; i < n2; i++) tegak(a + ((b - a) * i) / n2, t, z0 + l, z1 - l)
    for (const r of k.baris ?? []) datar(z0 + (z1 - z0) * r, t)
  }

  /** Jendela berjajar di sepanjang x0…x1: `modul` jarak antarsumbu, `lebar` bukaannya. */
  jajar(x0: number, x1: number, modul: number, lebar: number, buat: (a: number, b: number, i: number) => Lubang | null): Array<Lubang> {
    const n = Math.max(1, Math.floor((x1 - x0 + 0.01) / modul)), s = (x1 - x0) / n, out: Array<Lubang> = []
    for (let i = 0; i < n; i++) {
      const c = x0 + (i + 0.5) * s, w = Math.min(lebar, s - 0.1), l = buat(c - w / 2, c + w / 2, i)
      if (l) out.push(l)
    }
    return out
  }

  /** Pita jendela menerus dengan batang tegak tiap `jarak`. */
  pita(x0: number, x1: number, z0: number, z1: number, k: Kaca, r: Cat, jarak: number, y = 0.12, lt = 0, baris: ReadonlyArray<number> = []) {
    this.lembarKaca(x0, x1, z0, z1, k, y, lt)
    const n = Math.max(1, Math.round((x1 - x0) / jarak))
    this.kusen(x0, x1, z0, z1, { cat: r, l: 0.06, b: 0.05, kolom: n, baris }, y)
  }

  // -------------------------------------------------------------- structure
  /** Kolom batu kali: bulat, agak mengerucut, muka tak rata. */
  kolomBatu(x: number, y: number, z0: number, z1: number, r0: number, r1: number, w = 0x827c72, pola = 1, lapis: number = B.batukali) {
    const j = this.kulit, n = 11, m = Math.max(2, Math.ceil((z1 - z0) / 0.8)), cat: Cat = { b: lapis, w, k: 0.45 }
    const p: Array<Array<V3>> = []
    for (let i = 0; i <= m; i++) {
      const t = i / m, r = r0 + (r1 - r0) * t, b: Array<V3> = []
      for (let k = 0; k <= n; k++) {
        const a = (k / n) * Math.PI * 2, e = 1 + 0.035 * Math.sin(a * 3 + i * 1.7 + x) + 0.03 * Math.sin(a * 5 - i * 2.3 + y)
        b.push([x + Math.cos(a) * r * (k === n ? 1 + 0.035 * Math.sin(i * 1.7 + x) + 0.03 * Math.sin(-i * 2.3 + y) : e), y + Math.sin(a) * r * (k === n ? 1 + 0.035 * Math.sin(i * 1.7 + x) + 0.03 * Math.sin(-i * 2.3 + y) : e), z0 + (z1 - z0) * t])
      }
      p.push(b)
    }
    j.kisi(p, cat, false, pola)
    j.cakram(x, y, z1, r1, n, cat)
  }
  /** Pelat datar bersegi banyak: muka atas, bawah, dan tepinya. */
  pelat(ring: ReadonlyArray<Xy>, z0: number, z1: number, atas: Cat, tepi: Cat, bawah: Cat | null, lubang: ReadonlyArray<Xy> | null = null) {
    const j = this.kulit
    j.poligon(ring, z1, atas, false, lubang)
    if (bawah) j.poligon(ring, z0, bawah, true, lubang)
    const sekeliling = (r: ReadonlyArray<Xy>, balik: boolean) => {
      for (let i = 0; i < r.length; i++) {
        const a = r[i]!, b = r[(i + 1) % r.length]!, p = balik ? b : a, q = balik ? a : b
        j.bidang([[p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1]], tepi)
      }
    }
    sekeliling(ring, false)
    if (lubang) sekeliling(lubang, true)
  }
  /** Tembok polos mengelilingi cincin titik (berlawanan arah jarum jam), menghadap keluar. */
  tembok(ring: ReadonlyArray<Xy>, z0: number, z1: number, cat: Cat, balik = false) {
    for (let i = 0; i < ring.length; i++) {
      const a = ring[i]!, b = ring[(i + 1) % ring.length]!, p = balik ? b : a, q = balik ? a : b
      this.kulit.bidang([[p[0], p[1], z0], [q[0], q[1], z0], [q[0], q[1], z1], [p[0], p[1], z1]], cat)
    }
  }

  // -------------------------------------------------------------- railings, stairs, gutters
  /** Terali pipa: tiang tiap `jarak`, `n` pipa mendatar. Dari p ke q (boleh miring). */
  terali(p: V3, q: V3, tinggi: number, cat: Cat, n = 3, jarak = 1.5, tebal = 0.025, dekat = true) {
    const j = dekat ? this.rinci : this.kulit, L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(L / jarak))
    const di = (t: number, z: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t + z]
    for (let i = 0; i <= m; i++) { const a = di(i / m, 0), b = di(i / m, tinggi); j.balok(a, b, tebal * 1.7, tebal * 1.7, cat, false) }
    for (let i = 0; i < n; i++) j.balok(di(0, tinggi * (1 - i / n) - 0.01), di(1, tinggi * (1 - i / n) - 0.01), tebal * (i === 0 ? 2 : 1.3), tebal * (i === 0 ? 2 : 1.3), cat, true)
  }
  /** Terali jeruji tegak. */
  jeruji(p: V3, q: V3, tinggi: number, cat: Cat, jarak = 0.13, tebal = 0.018) {
    const j = this.rinci, L = Math.hypot(q[0] - p[0], q[1] - p[1]), m = Math.max(1, Math.round(L / jarak))
    const di = (t: number, z: number): V3 => [p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t, p[2] + (q[2] - p[2]) * t + z]
    for (let i = 0; i <= m; i++) j.balok(di(i / m, 0.08), di(i / m, tinggi - 0.03), tebal, tebal, cat, false)
    for (const z of [0.08, tinggi]) j.balok(di(0, z), di(1, z), 0.045, 0.035, cat, true)
  }
  /** Tangga lurus ke arah +y dari (x0…x1, y0), naik dari z0 ke z1. Mengembalikan y ujungnya. */
  tangga(x0: number, x1: number, y0: number, z0: number, z1: number, cat: Cat, injak = 0.3, sisi: Cat = cat): number {
    const j = this.kulit, n = Math.max(1, Math.round(Math.abs(z1 - z0) / 0.165)), h = (z1 - z0) / n
    for (let i = 0; i < n; i++) {
      const y = y0 + i * injak, a = z0 + i * h, b = a + h
      j.bidang([[x0, y, a], [x1, y, a], [x1, y, b], [x0, y, b]], cat)
      j.bidang([[x0, y, b], [x1, y, b], [x1, y + injak, b], [x0, y + injak, b]], cat)
      j.bidang([[x0, y + injak, z0], [x0, y, z0], [x0, y, b], [x0, y + injak, b]], sisi)
      j.bidang([[x1, y, z0], [x1, y + injak, z0], [x1, y + injak, b], [x1, y, b]], sisi)
    }
    return y0 + n * injak
  }
  /** Pipa talang tegak di muka dinding. */
  talang(x: number, z0: number, z1: number, y = 0, cat: Cat = { b: B.polos, w: 0xd8d6cf, r: 0.7 }) {
    this.rinci.silinder(x, y - 0.07, z0, z1, 0.05, 0.05, 7, cat, false)
    for (let z = z0 + 1.2; z < z1; z += 2.6) this.rinci.kotak(x - 0.07, y - 0.13, z, x + 0.07, y, z + 0.04, cat, "n")
  }
  /** AC luar ruang di muka dinding, alasnya di z. */
  ac(x: number, z: number, y = 0, rangka = true) {
    const j = this.rinci, c: Cat = { b: B.polos, w: 0xd9d8d2, k: 0.35, r: 0.8 }, g: Cat = { b: B.polos, w: 0x4b4d4e, r: 1 }
    if (rangka) { j.balok([x - 0.3, y, z - 0.03], [x - 0.3, y - 0.45, z - 0.03], 0.035, 0.035, g); j.balok([x + 0.3, y, z - 0.03], [x + 0.3, y - 0.45, z - 0.03], 0.035, 0.035, g) }
    j.kotak(x - 0.4, y - 0.42, z, x + 0.4, y - 0.12, z + 0.55, c, "")
    j.dalam(x - 0.1, y - 0.424, z + 0.28, 0.215, 12, g, 0)
    j.dalam(x - 0.1, y - 0.428, z + 0.28, 0.06, 8, c, 0)
    for (let i = 0; i < 5; i++) j.kotak(x + 0.17, y - 0.426, z + 0.08 + i * 0.09, x + 0.36, y - 0.42, z + 0.1 + i * 0.09, g, "nkbt")
  }

  // -------------------------------------------------------------- plants on buildings
  /**
   * Tanaman rambat yang menggumpal di kepala kolom lalu jatuh sebagai tirai: kubah dan rok yang menyempit ke bawah,
   * dibungkus dua lapis untaian daun di luar kulit daun yang teduh, sulur lepas di tepinya, dan bunga yang mengelompok.
   */
  rimbun(benih: () => number, x: number, y: number, z: number, o: Rimbun) {
    const { r, naik, turun } = o, leher = o.leher ?? 0.55, f = [benih() * 6, benih() * 6, benih() * 6] as const, jenis = o.jenis ?? "untai", tolak = o.tolak ?? (() => 0), TAU = Math.PI * 2
    const panjang = (a: number) => turun * (0.84 + 0.1 * Math.sin(a * 2 + f[0]) + 0.08 * Math.sin(a * 5 + f[1]))
    const jari = (h: number, a: number) => {
      const elips = o.pipih ? 1 / Math.hypot(Math.cos(a - o.pipih[0]), Math.sin(a - o.pipih[0]) / o.pipih[1]) : 1
      const lob = (1 + 0.08 * Math.sin(a * 3 + f[1] + h * 0.6) + 0.05 * Math.sin(a * 5 + f[2] - h * 1.1)) * elips
      if (h > 0) return r * lob * Math.sqrt(Math.max(0, 1 - (h / naik) ** 2))
      const s = Math.min(1, -h / turun)
      return r * lob * (s < 0.2 ? 1 + 0.05 * Math.sin((s / 0.2) * Math.PI) : 1 - (1 - leher) * Math.pow((s - 0.2) / 0.8, 0.75))
    }
    // a point of the skin at height h and bearing a, drawn in where a wall or a column stands
    const kulitDi = (h: number, a: number, k: number): V3 => {
      let q = jari(h, a) * k
      for (let i = 0; i < 14 && tolak(x + Math.cos(a) * q, y + Math.sin(a) * q, z + h) >= 1; i++) q *= 0.84
      return [x + Math.cos(a) * q, y + Math.sin(a) * q, z + h]
    }
    const n = Math.max(10, Math.round(r * 5.5)), tingkat = [0.985, 0.8, 0.45, 0, -0.3, -0.6, -0.86].map((s) => (a: number) => (s > 0 ? naik * s : -s * -panjang(a)))
    const inti = tingkat.slice(0, 6).reverse().map((h, i) => Array.from({ length: n + 1 }, (_, k): V3 => { const a = ((k % n) / n) * TAU; return kulitDi(h(a), a, i === 0 ? 0.45 : 0.76) }))
    this.kulit.kisi(inti, { b: B.tanah, w: o.inti ?? 0x20260f, k: 0.8, r: 1.5 })
    const pilih = (w: ReadonlyArray<number>) => w[Math.floor(benih() * w.length)]!, pusat = (h: number): V3 => [x, y, z + Math.min(0, h) * 0.85 - naik * 0.4]
    // the inner skin: cells of dense foliage, each with its own piece of the leaf picture
    for (let i = 0; i + 1 < tingkat.length; i++) for (let k = 0; k < n; k++) {
      const a0 = (k / n) * TAU, a1 = ((k + 1) / n) * TAU, h0 = tingkat[i]!, h1 = tingkat[i + 1]!, q = [kulitDi(h1(a0), a0, 0.88), kulitDi(h1(a1), a1, 0.88), kulitDi(h0(a1), a1, 0.88), kulitDi(h0(a0), a0, 0.88)] as const
      const besar = Math.max(Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1], q[2][2] - q[1][2])), c = pusat(h0(a0)), bawah = i > 3 && o.kering && benih() < 0.6
      const cat: Cat = { b: D.pagar + 32 * Math.min(7, Math.max(0, Math.round(besar / 0.8) - 1)), w: pilih(bawah ? o.kering! : o.daun), k: 0.42 + 0.1 * i / tingkat.length, m: 0.25, r: benih() * 2 }
      const p = q.map((v, e) => { const l = Math.hypot(v[0] - c[0], v[1] - c[1], v[2] - c[2]) || 1; return this.daun.v(v[0], v[1], v[2], (v[0] - c[0]) / l, (v[1] - c[1]) / l, (v[2] - c[2]) / l, e === 1 || e === 2 ? 1 : 0, e > 1 ? 0 : 1, cat) })
      this.daun.i3(p[0]!, p[1]!, p[2]!); this.daun.i3(p[0]!, p[2]!, p[3]!)
    }
    // the strands: cards that lie along the skin and hang down it
    const luasKubah = 1.05 * r * Math.sqrt((r * r + naik * naik) / 2), luasRok = r * turun * 0.86 * (0.55 + 0.45 * leher), kubah = luasKubah / (luasKubah + luasRok), luas = TAU * (luasKubah + luasRok)
    const kartu = (a: number, h: number, k: number, lapis: NamaDaun, w: number, s: number, dalam: number, condong: number, putar: number, pola?: number) => {
      const q = jari(h, a) * k, cx = Math.cos(a) * q, cy = Math.sin(a) * q, buang = tolak(x + cx, y + cy, z + h)
      if (buang > 0 && benih() < buang) return
      const e = h > 0 ? Math.min(1, h / naik) : 0, d = Math.sqrt(1 - e * e), nx = Math.cos(a) * (d + 0.12), ny = Math.sin(a) * (d + 0.12), nz = e * (r / naik) * 0.8 - 0.06, l = Math.hypot(nx, ny, nz) || 1
      tulisKartu(this.daun, { c: [x + cx, y + cy, z + h], hadap: [nx / l + (benih() - 0.5) * condong, ny / l + (benih() - 0.5) * condong, nz / l + (benih() - 0.5) * condong * 0.7], pusat: pusat(h), s, putar, lapis, w, dalam, lentur: 0.55, ...(pola ? { pola } : {}) }, 1, false, benih())
    }
    const acak = () => { const a = benih() * TAU; if (benih() < kubah) { const p = Math.sqrt(benih()) * 0.99; return [a, naik * Math.sqrt(1 - p * p)] as const } return [a, -panjang(a) * Math.pow(benih(), 0.95)] as const }
    const us = o.s ?? 1, banyak = Math.round((luas / 0.62) * 2.3 * (o.rapat ?? 1) / (us * us))
    for (let i = 0; i < banyak; i++) {
      const [a, h] = acak(), s = Math.max(0, -h / turun), k = 0.93 + 0.13 * benih()
      kartu(a, h, k, o.campur && benih() < (h > 0 ? 0.8 : 0.5) * (o.kadarCampur ?? 1) ? o.campur : jenis, o.pucuk && benih() < 0.12 + (h > 0 ? 0.7 * (h / naik) : -0.35 * s) ? pilih(o.pucuk) : o.kering && benih() < s * 1.5 ? pilih(o.kering) : pilih(o.daun), (0.33 + 0.16 * benih()) * us, Math.max(0, (1.04 - k) * 2.4) + 0.22 * s, 0.4, (benih() - 0.5) * 0.5, 0.25)
    }
    // trails that fall below the skirt, single shoots standing off the crown
    for (let i = 0; i < luas * 0.5; i++) { const a = benih() * TAU; kartu(a, -panjang(a) * (0.86 + 0.2 * benih()), 0.8 + 0.3 * benih(), jenis, pilih(o.kering ?? o.daun), 0.22 + 0.2 * benih(), 0.3, 0.7, (benih() - 0.5) * 0.4) }
    for (let i = 0; i < luas * 0.22 * (o.liar ?? 1); i++) { const [a, h] = acak(), t = 0.13 + 0.13 * benih() * (o.liar ?? 1); if (h > -0.3) kartu(a, h, 1.02 + t * 0.3, "untai", pilih(o.pucuk ?? o.daun), t, 0, 1.1, Math.PI + (benih() - 0.5) * 1.6) }
    if (!o.bunga) return
    const { lapis, w, kadar } = o.bunga
    if (o.bunga.larik) {
      const kecil = o.bunga.s
      if (kecil) {
        // small bracts crowd in patches that trail down with the strands, dense in the middle and fraying at the edges, and single ones are scattered over the crown
        for (let i = 0, m = Math.max(2, Math.round((luas * kadar) / 5)); i < m; i++) {
          const a0 = benih() * TAU, h0 = naik * (0.95 * benih() - 0.1), L = (0.2 + 0.5 * benih() * benih()) * (naik + turun), lebar = 0.16 + 0.34 * benih(), geser = (benih() - 0.5) * 0.8
          for (let k = 0, n = Math.round(L * lebar * 58); k < n; k++) {
            const d = benih(), h = h0 - d * L, g = (benih() + benih() + benih() - 1.5) * lebar * (0.6 + 0.9 * Math.sin(Math.PI * Math.min(1, 0.12 + 0.85 * d)))
            if (h > -panjang(a0) && benih() > 0.4 * d) kartu(a0 + (g + geser * d * L * 0.4) / r, h, 1.02 + 0.08 * benih(), lapis, pilih(w), kecil * (0.6 + 0.7 * benih()), 0, 0.9, benih() * 6.28)
          }
        }
        for (let i = 0; i < luas * kadar * 9; i++) { const [a, h] = acak(); if (h > -turun * 0.75 && benih() < 0.65 + 0.5 * Math.sin(a * 3 + f[1] + h * 0.8)) kartu(a, h, 1.02 + 0.06 * benih(), lapis, pilih(w), kecil * (0.5 + 0.5 * benih()), 0.1, 1, benih() * 6.28) }
        return
      }
      // blossom runs down along single strands
      for (let i = 0; i < luas * kadar * 1.5; i++) { let [a, h] = acak(); const m = 3 + Math.floor(benih() * 7), s0 = 0.15 + benih() * 0.12; for (let k = 0; k < m; k++) { kartu(a, h, 1.03 + 0.05 * benih(), lapis, pilih(w), s0 * (1.1 - (0.5 * k) / m), 0, 0.7, benih() * 6.28); h -= 0.17 + 0.1 * benih(); a += ((benih() - 0.5) * 0.16) / r; if (h < -panjang(a)) break } }
      return
    }
    const sb = o.bunga.s ?? 1
    for (let i = 0, m = (luas * kadar) / (0.2 * sb * sb); i < m; i++) {
      const [a, h] = acak(), derau = Math.sin(a * 3 + f[0] + h * 0.9) * 0.5 + Math.sin(a * 5 - h * 1.7 + f[1]) * 0.35 + Math.sin(h * 2.6 + f[2]) * 0.3
      if (benih() > 0.62 + derau * (o.bunga.rata ? 0.22 : 0.75) + (h < -turun * 0.75 ? -0.25 : 0)) continue
      kartu(a, h, 1.0 + 0.11 * benih(), lapis, pilih(w), (0.3 + 0.2 * benih()) * sb, 0.08 * benih(), 0.75, (benih() - 0.5) * 1.1)
    }
  }
  /**
   * Perdu berdaun rapat dari tanah: badan yang teduh di dalam kulit daun, lalu pucuk-pucuk di luarnya. `pucuk`: warna
   * daun mudanya, makin ke atas makin banyak; `s`: setengah sisi kartu daunnya.
   */
  perdu(benih: () => number, x: number, y: number, z: number, r: number, h: number, warna: ReadonlyArray<number>, o: { readonly jenis?: NamaDaun; readonly pucuk?: ReadonlyArray<number>; readonly bunga?: { readonly lapis: NamaDaun; readonly w: ReadonlyArray<number>; readonly kadar: number }; readonly s?: number; readonly rapat?: number } = {}) {
    const jenis = o.jenis ?? "pucuk", s0 = o.s ?? Math.min(0.28, 0.12 + r * 0.11), f = [benih() * 6, benih() * 6] as const, c = h * 0.44, n = Math.max(8, Math.round(r * 7)), TAU = Math.PI * 2, pilih = (w: ReadonlyArray<number>) => w[Math.floor(benih() * w.length)]!
    const P = (e: number, a: number, k: number): V3 => { const q = r * (1 + 0.1 * Math.sin(a * 3 + f[0]) + 0.07 * Math.sin(a * 5 + f[1] + e * 2)) * Math.pow(Math.max(0, 1 - e * e), 0.42) * k; return [x + Math.cos(a) * q, y + Math.sin(a) * q, z + c + e * (e > 0 ? h - c : c) * k] }
    const baris = [-0.9, -0.45, 0, 0.45, 0.8, 0.975], tegak: Cat = { b: B.tanah, w: 0x1d2312, k: 0.8, r: 1.5 }
    this.kulit.kisi(baris.map((e) => Array.from({ length: n + 1 }, (_, i): V3 => P(e, ((i % n) / n) * TAU, 0.74))), tegak)
    for (let i = 0; i + 1 < baris.length; i++) for (let k = 0; k < n; k++) {
      const a0 = (k / n) * TAU, a1 = ((k + 1) / n) * TAU, q = [P(baris[i]!, a0, 0.87), P(baris[i]!, a1, 0.87), P(baris[i + 1]!, a1, 0.87), P(baris[i + 1]!, a0, 0.87)] as const, besar = Math.max(Math.hypot(q[1][0] - q[0][0], q[1][1] - q[0][1]), Math.hypot(q[2][0] - q[1][0], q[2][1] - q[1][1], q[2][2] - q[1][2]))
      const cat: Cat = { b: D.pagar + 32 * Math.min(7, Math.max(0, Math.round(besar / (s0 * 3)) - 1)), w: pilih(warna), k: 0.52 - 0.05 * i, m: 0.2, r: benih() * 2 }
      const p = q.map((v, e) => { const l = Math.hypot(v[0] - x, v[1] - y, v[2] - z - c * 0.6) || 1; return this.daun.v(v[0], v[1], v[2], (v[0] - x) / l, (v[1] - y) / l, (v[2] - z - c * 0.6) / l, e === 1 || e === 2 ? 1 : 0, e > 1 ? 0 : 1, cat) })
      this.daun.i3(p[0]!, p[1]!, p[2]!); this.daun.i3(p[0]!, p[2]!, p[3]!)
    }
    const banyak = Math.round(((TAU * r * (0.45 * r + 0.8 * h)) / (4 * s0 * s0 * 0.6)) * 1.7 * (o.rapat ?? 1))
    for (let i = 0; i < banyak; i++) {
      const e = -0.8 + 1.78 * Math.pow(benih(), 0.85), a = benih() * TAU, k = 0.92 + 0.14 * benih(), q = P(e, a, k), d = Math.sqrt(Math.max(0, 1 - e * e)), bunga = o.bunga && e > -0.4 && benih() < o.bunga.kadar, muda = o.pucuk && benih() < 0.25 + 0.6 * e
      tulisKartu(this.daun, { c: q, hadap: [Math.cos(a) * (d + 0.15) + (benih() - 0.5) * 0.6, Math.sin(a) * (d + 0.15) + (benih() - 0.5) * 0.6, Math.max(0, e) * 0.9 + 0.12 + (benih() - 0.5) * 0.4], pusat: [x, y, z + c * 0.5], s: s0 * (0.8 + 0.4 * benih()) * (bunga ? 0.75 : 1), putar: (benih() - 0.5) * 0.8, lapis: bunga ? o.bunga!.lapis : jenis, w: bunga ? pilih(o.bunga!.w) : muda ? pilih(o.pucuk!) : pilih(warna), dalam: Math.max(0, (1.03 - k) * 2.6 - e * 0.15), lentur: 0.35 }, 1, false, benih())
    }
  }
  /** Pagar tanaman yang dipangkas rata: kotak daun bersudut tumpul sepanjang garis `p` (x, y, tinggi tanah). */
  pagar(benih: () => number, p: ReadonlyArray<V3>, lebar: number, tinggi: number, warna: ReadonlyArray<number>, o: { readonly jenis?: NamaDaun; readonly pucuk?: ReadonlyArray<number>; readonly s?: number; readonly rapat?: number } = {}) {
    const jenis = o.jenis ?? "pagar", s0 = o.s ?? 0.12, W = lebar / 2, H = tinggi, TAU = Math.PI * 2, pilih = (w: ReadonlyArray<number>) => w[Math.floor(benih() * w.length)]!
    // across the hedge: offset and height of the skin, then its normal (sideways, up)
    const PR = [[-1, 0.03, -1, 0], [-1.05, 0.5, -1, 0.1], [-0.97, 0.89, -0.85, 0.5], [-0.72, 1, -0.3, 0.95], [0, 1.02, 0, 1], [0.72, 1, 0.3, 0.95], [0.97, 0.89, 0.85, 0.5], [1.05, 0.5, 1, 0.1], [1, 0.03, 1, 0]] as const
    for (let i = 0; i + 1 < p.length; i++) {
      const A = p[i]!, C = p[i + 1]!, L = Math.hypot(C[0] - A[0], C[1] - A[1])
      if (L < 0.05) continue
      const ux = (C[0] - A[0]) / L, uy = (C[1] - A[1]) / L, n = Math.max(1, Math.round(L / 0.62)), f0 = A[0] * 1.7 + A[1] * 2.3
      const P = (f: number, v: number, h: number, k: number): V3 => { const s = f * L, g = 1 + 0.05 * Math.sin((f0 + s) * 2.1) + 0.04 * Math.sin((f0 + s) * 5.3 + v * 3), q = v * W * k * g; return [A[0] + ux * s - uy * q, A[1] + uy * s + ux * q, A[2] + (C[2] - A[2]) * f + h * H * (h > 0.6 ? 1 - (1 - k) * 0.8 : 1) * (1 + 0.03 * Math.sin((f0 + s) * 3.3 + v))] }
      const ujung = (f: number) => (f <= 0 && i === 0 ? 0.04 : f >= 1 && i === p.length - 2 ? 1 - 0.04 / Math.max(1, L) : f)
      this.kulit.kisi(PR.map((q) => Array.from({ length: n + 1 }, (_, k): V3 => P(ujung(k / n), q[0], q[1], 0.78))), { b: B.tanah, w: 0x1f2613, k: 0.8, r: 1.5 })
      for (let r = 0; r + 1 < PR.length; r++) for (let k = 0; k < n; k++) {
        const a = PR[r]!, b = PR[r + 1]!, q = [P(k / n, a[0], a[1], 0.92), P((k + 1) / n, a[0], a[1], 0.92), P((k + 1) / n, b[0], b[1], 0.92), P(k / n, b[0], b[1], 0.92)] as const
        const besar = Math.max(L / n, Math.hypot(q[3][0] - q[0][0], q[3][1] - q[0][1], q[3][2] - q[0][2])), cat: Cat = { b: D.pagar + 32 * Math.min(7, Math.max(0, Math.round(besar / (s0 * 3.2)) - 1)), w: pilih(warna), k: r === 0 || r === PR.length - 2 ? 0.6 : 0.42, m: 0.12, r: benih() * 2 }
        const t = q.map((v, e) => { const c = e < 2 ? a : b; return this.daun.v(v[0], v[1], v[2], -uy * c[2], ux * c[2], c[3], e === 1 || e === 2 ? 1 : 0, e > 1 ? 0 : 1, cat) })
        this.daun.i3(t[0]!, t[1]!, t[2]!); this.daun.i3(t[0]!, t[2]!, t[3]!)
      }
      const potongan: Array<readonly [number, number]> = []
      if (i === 0) potongan.push([0, -1])
      if (i === p.length - 2) potongan.push([1, 1])
      for (const [f1, e] of potongan) {
        const s = f1 + (e * 0.05) / L, kiri = PR.slice(0, 5), kanan = PR.slice(4).reverse()
        for (let r = 0; r < 4; r++) {
          const q = [P(s, kiri[r]![0], kiri[r]![1], 0.92), P(s, kanan[r]![0], kanan[r]![1], 0.92), P(s, kanan[r + 1]![0], kanan[r + 1]![1], 0.92), P(s, kiri[r + 1]![0], kiri[r + 1]![1], 0.92)], cat: Cat = { b: D.pagar + 32 * Math.min(7, Math.max(0, Math.round(lebar / (s0 * 3.2)) - 1)), w: pilih(warna), k: r ? 0.42 : 0.6, m: 0.12, r: benih() * 2 }
          const t = q.map((v, k) => this.daun.v(v[0], v[1], v[2], ux * e, uy * e, 0.15 + r * 0.15, k === 1 || k === 2 ? 1 : 0, k > 1 ? 0 : 1, cat))
          this.daun.i3(t[0]!, t[1]!, t[2]!); this.daun.i3(t[0]!, t[2]!, t[3]!)
        }
        for (let k = 0, n = Math.round(((lebar * H) / (4 * s0 * s0 * 0.62)) * 1.7 * (o.rapat ?? 1)); k < n; k++) {
          const h = 0.06 + 0.92 * benih(), c = P(f1 + (e * (0.03 + 0.07 * benih())) / L, (benih() - 0.5) * 1.9, h, 0.97)
          tulisKartu(this.daun, { c, hadap: [ux * e + (benih() - 0.5) * 0.7, uy * e + (benih() - 0.5) * 0.7, 0.12 + 0.5 * h * h], pusat: [c[0] - ux * e * W, c[1] - uy * e * W, c[2] - 0.2], s: s0 * (0.8 + 0.45 * benih()), putar: benih() * TAU, lapis: jenis, w: o.pucuk && benih() < 0.35 * h ? pilih(o.pucuk) : pilih(warna), dalam: 0.12 + (h < 0.3 ? 0.25 : 0), lentur: 0.12 }, 1, false, benih())
        }
      }
      const keliling = 2 * H + 2 * W, banyak = Math.round(((keliling * L) / (4 * s0 * s0 * 0.62)) * 1.5 * (o.rapat ?? 1))
      for (let k = 0; k < banyak; k++) {
        const u = benih() * keliling, f = benih(), atas = u > 2 * H, v = atas ? (benih() - 0.5) * 2 : u < H ? -1 : 1, h = atas ? 1 : 0.06 + 0.94 * Math.pow(benih(), 0.8), g = 0.95 + 0.1 * benih() + (benih() < 0.05 ? 0.1 : 0), c = P(f, v * (atas ? 0.95 : 1), h * (atas ? 0.99 + 0.05 * benih() : 0.97), g)
        const naik = atas ? 1 : 0.12 + 0.5 * h * h, sisi = atas ? v * 0.35 : v
        tulisKartu(this.daun, { c, hadap: [-uy * sisi + (benih() - 0.5) * 0.7, ux * sisi + (benih() - 0.5) * 0.7, naik + (benih() - 0.5) * 0.5], pusat: [c[0] + uy * v * W * 0.8, c[1] - ux * v * W * 0.8, c[2] - 0.2], s: s0 * (0.8 + 0.45 * benih()), putar: benih() * TAU, lapis: jenis, w: o.pucuk && benih() < (atas ? 0.6 : 0.3 * h) ? pilih(o.pucuk) : pilih(warna), dalam: Math.max(0, 0.35 - (g - 0.95) * 3) + (h < 0.3 ? 0.25 : 0), lentur: 0.12 }, 1, false, benih())
      }
    }
  }
  /** Roset helai panjang dari satu pangkal (agave, hanjuang, pandan, nanas hias): `tegak` sudut helai dalam dan luar (rad). */
  roset(benih: () => number, x: number, y: number, z: number, o: { readonly n: number; readonly l: number; readonly lebar: number; readonly tegak: readonly [number, number]; readonly lengkung: number; readonly w: ReadonlyArray<number>; readonly batang?: number }) {
    const f0 = benih() * 6, zb = z + (o.batang ?? 0)
    if (o.batang) this.rinci.silinder(x, y, z - 0.1, zb + 0.05, 0.035, 0.025, 6, { b: B.kulithalus, w: 0x847a68, k: 0.5 }, false)
    for (let i = 0; i < o.n; i++) {
      const u = i / Math.max(1, o.n - 1), th = f0 + i * 2.39996, C = Math.cos(th), S = Math.sin(th), L = o.l * (0.8 + 0.3 * benih()) * (0.72 + 0.28 * Math.sin(Math.PI * Math.min(1, 0.25 + u * 0.8))), P: Array<V3> = [], m = 4
      let px = x + C * 0.03, py = y + S * 0.03, pz = zb, e = o.tegak[0] + (o.tegak[1] - o.tegak[0]) * u
      for (let k = 0; k < m; k++) { P.push([px, py, pz]); const d = L / (m - 1); px += C * Math.cos(e) * d; py += S * Math.cos(e) * d; pz = Math.max(z + 0.02, pz + Math.sin(e) * d); e -= o.lengkung / (m - 1) }
      tulisHelai(this.daun, P, [-S, C, 0], o.lebar * 2.4, 0.35, "pisang", o.w[Math.floor(benih() * o.w.length)]!, 0.22 * (1 - u), 0.35, null)
    }
  }
  /** Batang rambat berkayu yang memanjat kolom dari z0 ke z1: berkelok, sering berdua dan saling melilit; `lepas`: sejauh apa lekuknya menjauh dari batu. */
  lilitan(benih: () => number, x: number, y: number, z0: number, z1: number, r: number, tebal: number, cat: Cat, lepas = 0.12) {
    const n = 15, a0 = benih() * 6.28, putar = (benih() - 0.5) * 1.5, f = [benih() * 6, benih() * 6, benih() * 6] as const
    for (const [k, w] of benih() < 0.55 ? [[0, 1], [1, 0.6]] as const : [[0, 1]] as const) {
      const p = Array.from({ length: n + 1 }, (_, i): V3 => {
        const u = i / n, a = a0 + putar * u + 0.17 * Math.sin(u * 8 + f[0]) + 0.07 * Math.sin(u * 21 + f[1]) + k * 0.13 * Math.sin(u * 13 + f[2]), q = r + tebal * 0.9 + lepas * (0.5 + 0.5 * Math.sin(u * 7 + f[1] + k * 1.7)) * (1 - 0.65 * u) + 0.015 * Math.sin(u * 19 + f[2])
        return [x + Math.cos(a) * q, y + Math.sin(a) * q, z0 + (z1 - z0) * u]
      })
      this.rinci.pipa(p, (i: number) => tebal * w * (1.15 - 0.5 * (i / n)), 6, cat, false)
    }
  }
  /** Gumpalan daun menjuntai (bugenvil di pot gantung): pusat, jari-jari mendatar, tinggi ke atas dan ke bawah. */
  juntai(benih: () => number, x: number, y: number, z: number, r: number, naik: number, turun: number, n: number, warna: ReadonlyArray<number>, bunga: number, jenis: NamaDaun = "majemuk") {
    for (let i = 0; i < n; i++) {
      // a dome on top, then trails of uneven length that thin out downwards
      const a = benih() * Math.PI * 2, atas = benih() < 0.42, lob = 0.82 + 0.28 * Math.sin(a * 3 + x) * Math.sin(a * 2 + y), q = Math.sqrt(benih())
      const jatuh = turun * (0.55 + 0.45 * Math.sin(a * 4 + x * 2 + y)), tz = atas ? naik * (1 - q * q) : -jatuh * Math.pow(benih(), 0.85)
      const rr = r * lob * (atas ? q : 0.84 + 0.22 * benih() + 0.10 * tz / turun)
      const cx = Math.cos(a) * rr, cy = Math.sin(a) * rr, cz = z + tz, flor = benih() < bunga * (tz > -turun * 0.6 ? 1 : 0.5)
      const w = warna[Math.floor(benih() * warna.length)]!, l = Math.hypot(cx, cy) || 1, k = rr / r
      tulisKartu(this.daun, {
        c: [x + cx, y + cy, cz], hadap: [cx / l * 0.8 + (benih() - 0.5) * 0.8, cy / l * 0.8 + (benih() - 0.5) * 0.8, atas ? 0.8 : 0.12], pusat: [x, y, z - turun * 0.1 + tz * 0.4], s: 0.26 + 0.17 * benih(), putar: benih() * 6.28,
        lapis: flor ? "bugenvil" : jenis, w, dalam: Math.max(0, Math.min(0.8, (0.98 - k) * 1.1 + (atas ? 0 : 0.12))), lentur: 0.7
      }, 1, false, benih())
    }
  }
}
