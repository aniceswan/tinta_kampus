/**
 * Semua pohon kampus: letak, tajuk dan jenisnya dari public/nyata/pohon.json (alat-unpad/pohon.py). Tiap bingkai pohon
 * yang tampak dipilihkan tingkat rinciannya menurut besarnya di layar dan digambar sebagai salinan purwarupanya;
 * peta bayangan memakai daftar salinannya sendiri.
 */
import {
  ClampToEdgeWrapping, DataArrayTexture, DataTexture, DynamicDrawUsage, Group, InstancedBufferAttribute, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Matrix4,
  NoColorSpace, RGBAFormat, SRGBColorSpace, UnsignedByteType, Vector3, type BufferGeometry, type Material, type WebGLRenderer
} from "three"
import { seeded } from "../geo.ts"
import { seragam, type bahanDaun, type TeksturDaun } from "./bahan.ts"
import type { Tingkat } from "./bayang.ts"
import { Mampat } from "./mampat.ts"
import { KISI } from "./medan.ts"
import { URUT, type Mesin } from "./mesin.ts"
import { FOKUS, type Pandang } from "./pandang.ts"
import type { PurwaSiap } from "./jenis-pohon.ts"
import { bentuk } from "./jaring.ts"
import { DAUN } from "./tumbuh.ts"
import { giliran, unduh } from "./unduh.ts"

export interface DaftarPohon {
  readonly jenis: ReadonlyArray<string>
  /** x, y, jari-jari tajuk, tinggi, jenis, dan (bila ditentukan) nomor purwarupanya. */
  readonly pohon: ReadonlyArray<readonly [number, number, number, number, number, number?]>
}

/** Muat petak-petak rumpun daun menjadi dua larik tekstur (warna + alfa, normal + kekasaran); `santai`: selapis tiap bingkai. */
export async function muatDaun(gl: WebGLRenderer, dasar: string, santai = false): Promise<TeksturDaun> {
  const KOL = 4, n = DAUN.length
  const gambar = async (f: string) => createImageBitmap(await (await unduh(dasar + f)).blob(), { colorSpaceConversion: "none", premultiplyAlpha: "none" })
  const [w, m] = await Promise.all([gambar("daun.avif"), gambar("daun-n.avif")]), P = w.width / KOL
  const kanvas = document.createElement("canvas")
  kanvas.width = kanvas.height = P
  const x = kanvas.getContext("2d", { willReadFrequently: true })!
  const petak = (b: ImageBitmap, i: number) => { x.drawImage(b, -(i % KOL) * P, -Math.floor(i / KOL) * P); return x.getImageData(0, 0, P, P).data }
  // only the directions are packed: the edges and veins of the leaves would lose a little of their sharpness
  const padat = Mampat.siap(gl), arah = padat?.buat(P, P, n, "arah", 4, false)
  const a = new Uint8Array(P * P * n * 4), b = new Uint8Array(P * P * (padat ? 1 : n) * 4)
  for (let i = 0; i < n; i++) {
    if (santai) await giliran()
    const c = petak(w, i), e = petak(m, i)
    const o = padat ? 0 : i * P * P * 4
    for (let s = 0, d = i * P * P * 4; s < c.length; s += 4, d += 4) {
      a[d] = c[s]!; a[d + 1] = c[s + 1]!; a[d + 2] = c[s + 2]!; a[d + 3] = e[s + 2]!
      b[o + s] = e[s]!; b[o + s + 1] = e[s + 1]!; b[o + s + 3] = 255
    }
    if (!padat || !arah) continue
    const t = new DataTexture(b, P, P, RGBAFormat, UnsignedByteType)
    t.minFilter = LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true
    padat.tulis(t, arah, P, P, n, i)
    t.dispose()
  }
  w.close(); m.close()
  padat?.buang()
  if (santai) await giliran()
  const tek = (data: Uint8Array<ArrayBuffer>, srgb: boolean) => {
    const t = new DataArrayTexture(data, P, P, n)
    t.format = RGBAFormat; t.type = UnsignedByteType; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace
    t.wrapS = t.wrapT = ClampToEdgeWrapping
    t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter
    t.generateMipmaps = true; t.anisotropy = 4
    t.needsUpdate = true
    gl.initTexture(t)
    return t
  }
  const warna = tek(a, true)
  if (santai) await giliran()
  return { warna, normal: arah ?? tek(b, false) }
}

interface Bagian {
  readonly daun: InstancedMesh
  /** Lintasan kedalaman sebelum daunnya diwarnai (hanya untuk gambar utama). */
  readonly awal: InstancedMesh | null
  readonly batang: InstancedMesh | null
  readonly rupa: InstancedBufferAttribute | null
  n: number
}
interface Jenis {
  readonly purwa: PurwaSiap
  /** Daftar gambar utama per tingkat rincian, dan daftar bayangan untuk tiga tingkat yang pertama. */
  readonly utama: ReadonlyArray<Bagian>
  readonly bayang: ReadonlyArray<Bagian>
}

const BATAS = [380, 125, 48, 17, 7] as const // height on screen (px) where the next level takes over
const LEBUR = 0.08
/** Pohon yang lebih rendah dari ini di layar (px) hanya diperiksa bersama selnya; satu sel berisi sampai sekian pohon. */
const SENDIRI = 30, ISI_SEL = 14
/** Lebih dekat dari ini (m) bayangan pohon memakai daun yang selengkap pohonnya. */
const BAYANG_LENGKAP = 14

/** Rumput yang aus sampai ke tanahnya menurut foto: pusat, jari-jari timur dan utara, kuatnya (0…1). */
const AUS: ReadonlyArray<readonly [number, number, number, number, number]> = [
  [-11.8, -103.5, 5.5, 8, 0.95], [-17, -106.8, 5.5, 4.4, 0.78], [-21.2, -108, 3.4, 2.4, 0.8], [-13.5, -115, 4.5, 6.5, 0.72], [-27, -108.5, 6.5, 4, 0.6], [-44.8, -113.4, 3.6, 2.3, 1], [-38.6, -109.4, 3.6, 3, 0.85],
  [13.6, -106, 4, 11, 0.7], [40, -114.5, 7, 6, 0.6], [30, -118, 4.5, 4, 0.55]
]

export class Hutan {
  readonly banyak: number
  private readonly jenis: Array<Jenis> = []
  private readonly milik: Uint8Array
  private readonly mat: Float32Array
  private readonly rupa: Float32Array
  /** x, y, z pusat, jari-jari, tinggi. */
  private readonly bola: Float32Array
  /** Jari-jari mendatar tajuknya (m). */
  private readonly lebar: Float32Array
  private readonly kunci: Uint32Array
  /** Pohon-pohon menurut sel, pohon pertama tiap sel di `urutan`, dan kotak tiap sel. */
  private urutan = new Uint32Array(0)
  private sel = new Uint32Array(1)
  private kotak = new Float32Array(0)
  private tahanSel = new Uint32Array(0)
  private readonly tahan: Uint32Array
  /** Tebal batang di setinggi dada (m), untuk benturan. */
  private readonly tebal: Float32Array
  private readonly mesin: Mesin
  /** Makin besar makin rinci. */
  rapat = 1
  /** Pohon yang tajuknya lebih dekat dari ini ke kamera udara memudar, supaya tak menghalangi (m). */
  bersih = 0
  readonly grup = new Group()

  private constructor(mesin: Mesin, n: number) {
    this.mesin = mesin; this.banyak = n
    this.milik = new Uint8Array(n); this.mat = new Float32Array(n * 16); this.rupa = new Float32Array(n * 4); this.bola = new Float32Array(n * 5); this.kunci = new Uint32Array(n); this.tebal = new Float32Array(n)
    this.lebar = new Float32Array(n); this.tahan = new Uint32Array(n)
    this.grup.matrixAutoUpdate = false
  }

  static tanam(mesin: Mesin, b: ReturnType<typeof bahanDaun>, daftar: DaftarPohon, siap: ReadonlyArray<readonly [string, ReadonlyArray<PurwaSiap>]>): Hutan {
    const h = new Hutan(mesin, daftar.pohon.length), purwa: Array<PurwaSiap> = [], per = new Map<string, Array<number>>()
    for (const [nama, isi] of siap) per.set(nama, isi.map((p) => purwa.push(p) - 1))
    const m = new Matrix4(), q = new Vector3(), hitung = new Uint32Array(purwa.length)
    daftar.pohon.forEach(([x, y, r, t, j, mana], i) => {
      const a = seeded(Math.round(x * 131 + y * 977) + 17), pilihan = per.get(daftar.jenis[j]!)!
      // the prototype whose proportions fit best, with some chance
      let best = pilihan[0]!, bd = Infinity
      for (const p of pilihan) {
        const w = purwa[p]!, d = Math.abs(Math.log((r / w.jari) / (t / w.tinggi))) + a() * 0.5
        if (d < bd) { bd = d; best = p }
      }
      if (mana !== undefined) best = pilihan[mana % pilihan.length]!
      const p = purwa[best]!
      let sx = r / p.jari, sy = t / p.tinggi
      const k = sx / sy
      if (k > 1.35) sy = sx / 1.35
      if (k < 0.7) sx = sy * 0.7
      const z = mesin.tanah.tinggi(x, y) - 0.04
      if (p.tetap !== undefined) { sx = 1; sy = 1 }
      m.makeRotationY(p.tetap ?? a() * Math.PI * 2).scale(q.set(sx, sy, sx)).setPosition(x, z, -y)
      m.toArray(h.mat, i * 16)
      // neighbours differ: many dark crowns, some fresh yellow-green ones; the forest of Lebak Siliwangi is darker still
      const u = a(), hutan = x < -262 && y > -260 && y < 700 ? 0.86 : 1, g = hutan * (u < 0.48 ? 0.8 + a() * 0.12 : u < 0.8 ? 0.9 + a() * 0.12 : 1 + a() * 0.1), kn = u < 0.48 ? a() * 0.08 - 0.06 : u < 0.8 ? (a() - 0.5) * 0.1 : a() * 0.12
      h.rupa.set([g * (1 + kn), g * (1 + kn * 0.3), g * (1 - kn * 0.6), 1], i * 4)
      h.bola.set([x, z + (p.tinggi * sy) / 2, -y, Math.hypot((p.tinggi * sy) / 2, p.jari * sx * 1.1), p.tinggi * sy], i * 5)
      h.milik[i] = best
      h.lebar[i] = p.jari * sx * 1.1
      h.tebal[i] = p.pangkal * sx
      hitung[best]!++
    })
    purwa.forEach((p, i) => {
      const n = Math.max(1, hitung[i]!)
      const bagian = (d: BufferGeometry, w: BufferGeometry | null, bayang: boolean): Bagian => {
        const g = bayang ? d : d.clone()
        let rupa: InstancedBufferAttribute | null = null
        if (!bayang) { rupa = new InstancedBufferAttribute(new Float32Array(n * 4), 4); rupa.setUsage(DynamicDrawUsage); g.setAttribute("rupa", rupa) }
        const buat = (geo: BufferGeometry, mat: Material) => {
          const im = new InstancedMesh(geo, mat, n)
          im.instanceMatrix.setUsage(DynamicDrawUsage)
          im.count = 0; im.frustumCulled = false; im.matrixAutoUpdate = false
          im.castShadow = bayang; im.receiveShadow = true; im.visible = false
          h.grup.add(im)
          return im
        }
        const daun = buat(g, b.bahan), batang = w ? buat(w, mesin.bahan.padat) : null
        let awal: InstancedMesh | null = null
        if (bayang) daun.customDepthMaterial = b.dalam
        else {
          awal = buat(g, b.awal)
          awal.instanceMatrix = daun.instanceMatrix
          awal.receiveShadow = false
          awal.renderOrder = URUT.daunAwal; daun.renderOrder = URUT.daun
        }
        return { daun, awal, batang, rupa, n: 0 }
      }
      const geo = p.lod.map((l) => ({ d: bentuk(l.daun), w: l.batang ? bentuk(l.batang) : null }))
      h.jenis.push({ purwa: p, utama: geo.map((g) => bagian(g.d, g.w, false)), bayang: [0, 1, 2].map((k) => bagian(geo[k]!.d, geo[k]!.w, true)) })
    })
    mesin.scene.add(h.grup)
    h.bagi()
    return h
  }
  /** Bagi semua pohon menjadi sel-sel kecil yang berdekatan (belah dua berulang di sisi terpanjangnya). */
  private bagi() {
    const semua = Array.from({ length: this.banyak }, (_, i) => i), b = this.bola, sel: Array<ReadonlyArray<number>> = []
    const belah = (l: Array<number>) => {
      if (l.length <= ISI_SEL) { if (l.length > 0) sel.push(l); return }
      let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity
      for (const i of l) { const x = b[i * 5]!, z = b[i * 5 + 2]!; x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z) }
      const e = x1 - x0 > z1 - z0 ? 0 : 2, m = l.length >> 1
      l.sort((p, q) => b[p * 5 + e]! - b[q * 5 + e]!)
      belah(l.slice(0, m)); belah(l.slice(m))
    }
    belah(semua)
    this.urutan = Uint32Array.from(sel.flat()); this.sel = new Uint32Array(sel.length + 1); this.kotak = new Float32Array(sel.length * 6); this.tahanSel = new Uint32Array(sel.length)
    sel.forEach((l, c) => {
      this.sel[c + 1] = this.sel[c]! + l.length
      const k = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
      for (const i of l) { const o = i * 5, r = this.lebar[i]!, h = b[o + 4]! / 2 + 0.4; [r, h, r].forEach((s, e) => { k[e] = Math.min(k[e]!, b[o + e]! - s); k[e + 3] = Math.max(k[e + 3]!, b[o + e]! + s) }) }
      this.kotak.set(k, c * 6)
    })
  }

  /** Letak dan jari-jari semua batang (koordinat peta). */
  *batang(): Generator<readonly [number, number, number]> {
    for (let i = 0; i < this.banyak; i++) if (this.tebal[i]! > 0.04) yield [this.bola[i * 5]!, -this.bola[i * 5 + 2]!, this.tebal[i]!]
  }

  /** `tegak`: batangnya ikut digambar. */
  private isi(b: Bagian, i: number, pudar: number, tegak = true) {
    const o = b.n++ * 16, s = i * 16, m = this.mat, d = b.daun.instanceMatrix.array
    for (let e = 0; e < 16; e++) d[o + e] = m[s + e]!
    if (b.batang) { const w = b.batang.instanceMatrix.array; for (let e = 0; e < 16; e++) w[o + e] = tegak ? m[s + e]! : 0 }
    if (b.rupa) {
      const r = b.rupa.array, k = o / 4, q = i * 4
      r[k] = this.rupa[q]!; r[k + 1] = this.rupa[q + 1]!; r[k + 2] = this.rupa[q + 2]!; r[k + 3] = pudar
    }
  }
  private kirim(b: Bagian) {
    if (b.awal) { b.awal.count = b.n; b.awal.visible = b.n > 0 }
    for (const m of [b.daun, b.batang]) {
      if (!m) continue
      m.count = b.n
      m.visible = b.n > 0
      if (b.n === 0) continue
      m.instanceMatrix.clearUpdateRanges(); m.instanceMatrix.addUpdateRange(0, b.n * 16)
      m.instanceMatrix.needsUpdate = true
    }
    if (b.rupa && b.n > 0) { b.rupa.clearUpdateRanges(); b.rupa.addUpdateRange(0, b.n * 4); b.rupa.needsUpdate = true }
  }

  /** Pilih pohon yang tampak dan tingkat rinciannya untuk pandangan ini. */
  perbarui(p: Pandang) {
    const F = (FOKUS / p.jauh) * this.rapat, { sel, kotak, urutan, bola, kunci, bersih } = this
    let n = 0
    for (let c = 0; c + 1 < sel.length; c++) {
      const o = c * 6, x0 = kotak[o]!, y0 = kotak[o + 1]!, z0 = kotak[o + 2]!, x1 = kotak[o + 3]!, y1 = kotak[o + 4]!, z1 = kotak[o + 5]!
      if (p.tampak(c, this.tahanSel, x0, y0, z0, x1, y1, z1)) kunci[n++] = Math.min(16383, Math.floor(p.jarak(x0, y0, z0, x1, y1, z1) * 4)) * 131072 + c
    }
    for (const j of this.jenis) for (const b of j.utama) b.n = 0
    for (const k of kunci.subarray(0, n).sort()) {
      const c = k % 131072
      for (let q = sel[c]!; q < sel[c + 1]!; q++) {
        const i = urutan[q]!, o = i * 5, x = bola[o]!, y = bola[o + 1]!, z = bola[o + 2]!, d = Math.max(1, Math.hypot(x - p.x, y - p.y, z - p.z)), px = (bola[o + 4]! * F) / d
        if (px > SENDIRI) { const r = this.lebar[i]!, h = bola[o + 4]! / 2 + 0.4; if (!p.tampak(i, this.tahan, x - r, y - h, z - r, x + r, y + h, z + r)) continue }
        const u = this.jenis[this.milik[i]!]!.utama, akhir = u.length - 1, jelas = bersih > 0 ? Math.min(1, (d - bola[o + 3]! * 0.8 - bersih * 0.86) / (bersih * 0.14)) : 1
        if (jelas <= 0) continue
        // between two levels both are drawn: the next fades in, then this one fades out
        let l = 0
        for (; l < akhir; l++) {
          const batas = BATAS[l]!, f = (px - batas * (1 - LEBUR)) / (2 * LEBUR * batas)
          if (f <= 0) continue
          this.isi(u[l]!, i, Math.min(jelas, 2 * f), jelas > 0.5)
          if (f < 1) this.isi(u[l + 1]!, i, Math.min(jelas, 2 * (1 - f)), jelas > 0.5)
          break
        }
        if (l === akhir) this.isi(u[l]!, i, jelas, jelas > 0.5)
      }
    }
    for (const j of this.jenis) for (const b of j.utama) this.kirim(b)
  }

  /**
   * Isi daftar pohon yang membayangi peta bayangan tingkat k (dipanggil tepat sebelum peta itu digambar); `semua`: seluruh
   * kampus dengan bentuk kasarnya, untuk peta dari langit.
   */
  membayangi(k: Tingkat, semua = false) {
    const t = this.mesin.tahap, { sel, kotak, urutan, bola } = this, { x: X, y: Y, z: Z } = this.mesin.cam.position
    for (const j of this.jenis) for (const b of j.bayang) b.n = 0
    for (let c = 0; c + 1 < sel.length; c++) {
      const o = c * 6
      if (semua ? kotak[o]! > 730 || kotak[o + 3]! < -730 || kotak[o + 2]! > 848 || kotak[o + 5]! < -612 : !t.kena(kotak[o]!, kotak[o + 1]!, kotak[o + 2]!, kotak[o + 3]!, kotak[o + 4]!, kotak[o + 5]!)) continue
      for (let q = sel[c]!; q < sel[c + 1]!; q++) {
        const i = urutan[q]!, e = i * 5, x = bola[e]!, y = bola[e + 1]!, z = bola[e + 2]!, r = this.lebar[i]!, h = bola[e + 4]! / 2
        if (!semua && !t.kena(x - r, y - h, z - r, x + r, y + h, z + r)) continue
        this.isi(this.jenis[this.milik[i]!]!.bayang[semua || k > 0 ? 2 : Math.hypot(x - X, y - Y, z - Z) < BAYANG_LENGKAP + r ? 0 : 1]!, i, 1)
      }
    }
    for (const j of this.jenis) for (const b of j.bayang) this.kirim(b)
  }
  private sembunyi(b: Bagian) {
    b.daun.visible = false
    if (b.batang) b.batang.visible = false
  }
  /** Setelah bingkai digambar: daftar bayangan tak boleh ikut gambar utama. */
  selesai() {
    for (const j of this.jenis) for (const b of j.bayang) this.sembunyi(b)
  }

  /** Peta tanah 2 m: R serasah di bawah tajuk, G rumput aus di tepi perkerasan. */
  petaTanah(): DataTexture {
    const s = 2, w = Math.round((KISI.x1 - KISI.x0) / s), h = Math.round((KISI.y1 - KISI.y0) / s), a = new Float32Array(w * h), g = new Float32Array(w * h)
    const acak = seeded(3)
    for (let i = 0; i < this.banyak; i++) {
      const x = this.bola[i * 5]!, z = this.bola[i * 5 + 2]!, t = this.bola[i * 5 + 4]!, R = Math.max(1.6, this.bola[i * 5 + 3]! * 0.78), kuat = t > 8 ? 0.5 + acak() * 0.35 : 0.22
      const i0 = Math.floor((x - R - KISI.x0) / s), i1 = Math.ceil((x + R - KISI.x0) / s), j0 = Math.floor((z - R + KISI.y1) / s), j1 = Math.ceil((z + R + KISI.y1) / s)
      for (let j = Math.max(0, j0); j <= Math.min(h - 1, j1); j++)
        for (let k = Math.max(0, i0); k <= Math.min(w - 1, i1); k++) {
          const d = Math.hypot(KISI.x0 + (k + 0.5) * s - x, -KISI.y1 + (j + 0.5) * s - z) / R
          if (d < 1) a[j * w + k] = Math.min(1, a[j * w + k]! + kuat * (1 - d * d))
        }
    }
    const keras = new Uint8Array(w * h)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const l = this.mesin.tanah.lapisDi(KISI.x0 + (i + 0.5) * s, KISI.y1 - (j + 0.5) * s)
      keras[j * w + i] = l === "paving" || l === "andesit" || l === "granit" || l === "conblock" ? 1 : 0
    }
    for (let j = 1; j + 1 < h; j++) for (let i = 1; i + 1 < w; i++) {
      let n = 0
      for (let q = -1; q <= 1; q++) for (let p = -1; p <= 1; p++) n += keras[(j + q) * w + i + p]!
      g[j * w + i] = n / 9
    }
    // lawns worn down to the soil where the photographs show it, whatever stands near
    for (const [x, y, rx, ry, k] of AUS) for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
      const u = (KISI.x0 + (i + 0.5) * s - x) / rx, v = (KISI.y1 - (j + 0.5) * s - y) / ry, q = 1 - u * u - v * v
      if (q > 0) { const o = j * w + i, t = k * Math.min(1, q * 1.7); g[o] = Math.max(g[o]!, t / 1.3); a[o] = Math.max(a[o]!, t * 0.42) }
    }
    const d = new Uint8Array(w * h * 4)
    for (let i = 0; i < w * h; i++) { d[i * 4] = Math.round(a[i]! * 255); d[i * 4 + 1] = Math.round(Math.min(1, g[i]! * 1.3) * 255); d[i * 4 + 3] = 255 }
    const t = new DataTexture(d, w, h, RGBAFormat, UnsignedByteType)
    t.magFilter = LinearFilter; t.minFilter = LinearFilter
    t.needsUpdate = true
    seragam.tPeta.value = t
    return t
  }
}
