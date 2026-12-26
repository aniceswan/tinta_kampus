/**
 * Kota Bandung di sekeliling kampus (public/nyata/kota.bin, alat-itb/kota.py): rumah-rumah beratap genteng, gedung, jalan,
 * sungai, dan jembatan layang Pasupati. Dibangun per petak 400 m sesudah kampusnya tampil.
 */
import { BufferAttribute, BufferGeometry, CanvasTexture, ClampToEdgeWrapping, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, SRGBColorSpace, type Texture, type WebGLRenderer } from "three"
import { rectOf, seeded, wingsOf, type Rect } from "../geo.ts"
import type { Xy } from "../types.ts"
import type { Lampu } from "./halaman/lahan.ts"
import type { DaftarPohon } from "./hutan.ts"
import { Jaring, type Cat, type V3 } from "./jaring.ts"
import { B } from "./lapis.ts"
import { Mampat } from "./mampat.ts"
import type { Medan } from "./medan.ts"
import { URUT, type Mesin } from "./mesin.ts"
import { rakit, satukan } from "./rakit.ts"
import { kemas, type Kemasan } from "./kemas.ts"
import { giliran, unduh } from "./unduh.ts"

type Bagian = "lampu" | "titik" | "pohon" | "layang" | "banyak" | "tinggi" | "bentuk" | "warna" | "tajuk" | "layangK"
interface Garis {
  readonly lebar: number
  readonly p: ReadonlyArray<Xy>
}
/** Setengah sisi tekstur tanah kota (m), sama dengan kisi medan kotanya. */
const SISI = 2400

const DINDING = [0xe9e4d8, 0xe2dccb, 0xefece4, 0xd8cfba, 0xf2efe8, 0xcfd6cf, 0xe3d3c0, 0xc9d3dc, 0xd9c3ae, 0xb9b3a6, 0xa58d78, 0xe8dcc0, 0xc7bfb0, 0xdcd9d2, 0xb7c6b4, 0xe5c9b4]

/** Atap limasan (perisai) atau pelana di atas persegi; `naik`: kemiringan, `lebih`: tritisan. */
function atap(j: Jaring, r: Rect, z: number, bentuk: number, cat: Cat, dinding: Cat, lebih: number, tritisan: boolean) {
  const L = r.length / 2 + lebih, W = r.width / 2 + lebih, t = bentuk === 3 ? 0.2 : 0.58, h = W * t, e = z - lebih * t - 0.04
  j.di(r.cx, r.cy, r.angle, 0)
  if (tritisan) {
    // the eaves from below, and the board along their edge
    const l = L - lebih, w = W - lebih, b = e - 0.02, c: Cat = { ...dinding, w: 0xcfc6b4, k: 0.7 }
    j.bidang([[-L, W, b], [L, W, b], [l, w, b], [-l, w, b]], c); j.bidang([[-l, -w, b], [l, -w, b], [L, -W, b], [-L, -W, b]], c)
    j.bidang([[-L, W, b], [-l, w, b], [-l, -w, b], [-L, -W, b]], c); j.bidang([[l, w, b], [L, W, b], [L, -W, b], [l, -w, b]], c)
  }
  if (bentuk === 1) {
    const k = Math.max(0, L - W)
    j.bidang([[-L, -W, e], [L, -W, e], [k, 0, e + h], [-k, 0, e + h]], cat); j.bidang([[L, W, e], [-L, W, e], [-k, 0, e + h], [k, 0, e + h]], cat)
    j.bidang([[L, -W, e], [L, W, e], [k, 0, e + h]], cat); j.bidang([[-L, W, e], [-L, -W, e], [-k, 0, e + h]], cat)
  } else {
    j.bidang([[-L, -W, e], [L, -W, e], [L, 0, e + h], [-L, 0, e + h]], cat); j.bidang([[L, W, e], [-L, W, e], [-L, 0, e + h], [L, 0, e + h]], cat)
    const l = L - lebih, w = W - lebih, a = e + h - 0.06, b = z - 0.1
    j.bidang([[l, -w, b], [l, w, b], [l, 0, a]], dinding); j.bidang([[-l, w, b], [-l, -w, b], [-l, 0, a]], dinding)
  }
}

const gambarTanah = async (dasar: string) => createImageBitmap(await (await unduh(dasar + "kota-tanah.avif")).blob(), { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" })
function teksturTanah(g: ImageBitmap): Texture {
  const t: Texture = new CanvasTexture(g)
  t.colorSpace = SRGBColorSpace; t.flipY = false; t.wrapS = t.wrapT = ClampToEdgeWrapping; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter; t.anisotropy = 8
  return t
}

export class Kota {
  private readonly data: ArrayBuffer
  private readonly awal: number
  private readonly kepala: { readonly petak: Record<string, number>; readonly bagian: Record<Bagian, readonly [number, number]> }
  private readonly gambar: ImageBitmap | null
  tanah: MeshStandardMaterial | null = null

  constructor(data: ArrayBuffer, gambar: ImageBitmap | null) {
    this.data = data; this.gambar = gambar
    const n = new Uint32Array(data, 0, 1)[0]!
    this.kepala = JSON.parse(new TextDecoder().decode(new Uint8Array(data, 4, n))) as Kota["kepala"]
    this.awal = 4 + n
  }
  /** `data`: isi kota.bin; gambar tanahnya diunduh di sini, separuh sisinya dulu. */
  static async muat(dasar: string, data: Promise<ArrayBuffer>): Promise<Kota> {
    return new Kota(await data, await gambarTanah(dasar + "kecil/"))
  }
  /** Ganti gambar tanahnya dengan yang penuh. */
  async pertajam(gl: WebGLRenderer, dasar: string) {
    const g = await gambarTanah(dasar), lama = this.tanah?.map, padat = Mampat.siap(gl)
    await giliran()
    if (this.tanah && padat) {
      const t = padat.buat(g.width, g.height, 0, "warna", 8, false)
      if (g.width === g.height && g.width > 1024 && Number.isInteger(Math.log2(g.width))) await padat.bertahap(g, t)
      else { const a = Mampat.asal(g, true); padat.tulis(a, t, g.width, g.height, 0); a.dispose() }
      this.tanah.map = t
      padat.buang(); g.close()
    } else if (this.tanah) this.tanah.map = teksturTanah(g)
    lama?.dispose()
  }
  private b8(n: Bagian) { const [o, l] = this.kepala.bagian[n]; return new Uint8Array(this.data, this.awal + o, l) }
  private b16(n: Bagian) { const [o, l] = this.kepala.bagian[n]; return new Int16Array(this.data, this.awal + o, l) }
  private garis(kep: Bagian, isi: Bagian): Array<Garis> {
    const k = this.b8(kep), v = this.b16(isi), out: Array<Garis> = []
    for (let i = 0, o = 0; i < k.length; i += 4) {
      const n = k[i + 2]! + k[i + 3]! * 256
      out.push({ lebar: k[i + 1]! / 4, p: Array.from({ length: n }, (_, q): Xy => [v[o + q * 2]! / 10, v[o + q * 2 + 1]! / 10]) })
      o += n * 2
    }
    return out
  }

  /** Lampu-lampu jalan di luar kampus. */
  lampu(): Array<Lampu> {
    const v = this.b16("lampu"), a = seeded(83)
    return Array.from({ length: v.length / 2 }, (_, i): Lampu => ({ x: v[i * 2]! / 10, y: v[i * 2 + 1]! / 10, t: 6.2, r: 11.5, kuat: 0.75 + a() * 0.45, w: a() < 0.62 ? 0xffb968 : 0xf4f0e4 }))
  }
  /** Pohon-pohon kota, ditambahkan ke daftar pohon kampus. */
  pohon(d: DaftarPohon, banyak = Infinity): DaftarPohon {
    const p = this.b16("pohon"), t = this.b8("tajuk"), a = seeded(77), k = (n: string) => Math.max(0, d.jenis.indexOf(n))
    const besar = [k("rindang"), k("rindang"), k("raksasa"), k("trembesi")], kecil = [k("kecil"), k("kecil"), k("rindang")], pohon = [...d.pohon]
    const n = p.length / 2, ambil = Math.min(1, banyak / n)
    for (let i = 0; i < n; i++) {
      if (a() > ambil) continue
      const r = t[i * 3]! / 20, h = t[i * 3 + 1]! / 10, j = r > 3.4 ? besar : kecil
      pohon.push([p[i * 2]! / 10, p[i * 2 + 1]! / 10, r, h, j[Math.floor(a() * j.length)]!])
    }
    return { jenis: d.jenis, pohon }
  }

  /** Pasang bidang tanahnya, jembatan layang, dan rumah-rumah yang sudah dibangun pekerja (`rumah`). */
  dirikan(m: Mesin, rumah: ReadonlyArray<Kemasan>) {
    this.pasangTanah(m)
    this.layang(m)
    m.padatkan(m.pasang(rumah, m.bahan.kota))
  }
  /** Bangun rumah-rumah dalam `jari` meter dari kampus, satu jaring per petak 400 m. */
  rumahan(medan: Medan, jari = 2100): Array<Jaring> {
    const v = this.b16("titik"), n = this.b8("banyak"), tinggi = this.b8("tinggi"), bentuk = this.b8("bentuk"), warna = this.b8("warna"), semua: Array<Jaring> = []
    let i = 0, o = 0
    for (const [nama, banyak] of Object.entries(this.kepala.petak)) {
      const [px, py] = nama.split(",").map(Number) as [number, number], jauh = Math.hypot(px * 400 - 2200, py * 400 - 2200), j = new Jaring()
      const a = seeded(px * 131 + py * 7919 + 5)
      for (let q = 0; q < banyak; q++, i++) {
        const m0 = n[i]!, p: Array<Xy> = Array.from({ length: m0 }, (_, s): Xy => [v[(o + s) * 2]! / 10, v[(o + s) * 2 + 1]! / 10])
        o += m0
        if (jauh < jari) this.rumah(j, medan, p, tinggi[i]! / 4, bentuk[i]!, (warna[i * 3]! << 16) | (warna[i * 3 + 1]! << 8) | warna[i * 3 + 2]!, a, jauh < 1000)
      }
      if (!j.kosong()) semua.push(j)
    }
    return semua
  }

  private rumah(j: Jaring, medan: Medan, p: ReadonlyArray<Xy>, tinggi: number, bentuk: number, w: number, a: () => number, dekat: boolean) {
    let alas = 0
    for (const [x, y] of p) alas += medan.tinggi(x, y) / p.length
    const z = alas + tinggi, benih = 0.02 + a() * 0.96, dd = DINDING[Math.floor(a() * a() * DINDING.length * 1.2) % DINDING.length]!, dinding: Cat = { b: B.plester, w: dd, k: 0.35 + a() * 0.6, m: benih }
    j.di(0, 0)
    for (let i = 0; i < p.length; i++) {
      const c = p[i]!, d = p[(i + 1) % p.length]!, L = Math.hypot(d[0] - c[0], d[1] - c[1])
      if (L < 0.15) continue
      const nx = (d[1] - c[1]) / L, ny = -(d[0] - c[0]) / L, kolom = Math.round(L / 2.9), u = kolom > 0 ? kolom * 2.9 : 0.4, cat = kolom > 0 ? dinding : { ...dinding, m: 0 }
      const q0 = j.v(c[0], c[1], alas - 3, nx, ny, 0, 0, -3, cat), q1 = j.v(d[0], d[1], alas - 3, nx, ny, 0, u, -3, cat), q2 = j.v(d[0], d[1], z, nx, ny, 0, u, tinggi, cat), q3 = j.v(c[0], c[1], z, nx, ny, 0, 0, tinggi, cat)
      j.i3(q0, q1, q2); j.i3(q0, q2, q3)
    }
    const r = rectOf(p), datar: Cat = { b: B.dak, w, k: 0.6 }, polos: Cat = { ...dinding, m: 0 }
    if (bentuk === 0) {
      j.di(0, 0); j.poligon(p, z, datar)
      // what stands on a flat roof: a stair head, a water tank
      if (dekat && r.width > 7) { j.di(r.cx, r.cy, r.angle, 0); const x = (a() - 0.5) * r.length * 0.5; j.kotak(x - 1.4, -1.3, z, x + 1.4, 1.3, z + 2.3, polos) }
    } else {
      const lebih = Math.min(0.7, r.width * 0.09), sayap = p.length > 5 ? wingsOf(p, r) ?? [r] : [r], cat: Cat = { b: bentuk === 3 ? B.seng : B.genteng, w, k: 0.45 + a() * 0.5 }
      j.di(0, 0); if (sayap.length > 1 || r.width > 14) j.poligon(p, z - 0.25, datar)
      for (const s of sayap) atap(j, s, z, bentuk, cat, polos, lebih, dekat)
    }
    if (dekat && a() < 0.16) {
      // the drum on its stand that nearly every roof in Bandung carries
      j.di(r.cx, r.cy, r.angle, 0)
      const x = (a() - 0.5) * r.length * 0.7, y = (a() - 0.5) * r.width * 0.7, h = z + (bentuk === 0 ? 0.5 : 0.9), c: Cat = { b: B.polos, w: a() < 0.55 ? 0xc9691f : a() < 0.6 ? 0x2f5f9e : 0xb9bcbb, k: 0.5, r: 1.1 }
      j.silinder(x, y, h, h + 1.25, 0.52, 0.5, 8, c); j.kotak(x - 0.45, y - 0.45, z - 0.6, x + 0.45, y + 0.45, h, { b: B.polos, w: 0x6a665f, k: 0.6 }, "ak")
    }
  }

  private pasangTanah(m: Mesin) {
    const g = m.medan.petaKota(() => [1, 1, 1]), p = g.getAttribute("position"), uv = new Float32Array(p.count * 2)
    for (let i = 0; i < p.count; i++) { uv[i * 2] = (p.getX(i) + SISI) / (2 * SISI); uv[i * 2 + 1] = (SISI - p.getZ(i)) / (2 * SISI) }
    g.setAttribute("uv", new BufferAttribute(uv, 2)); g.deleteAttribute("color")
    this.tanah = new MeshStandardMaterial({ map: teksturTanah(this.gambar!), roughness: 1 })
    const s = new Mesh(g as BufferGeometry, this.tanah)
    s.receiveShadow = true; s.renderOrder = URUT.kota; s.matrixAutoUpdate = false
    m.scene.add(s)
  }

  /** Jembatan layang Pasupati: dua jalur di atas pilar, melintasi lembah Cikapundung dengan satu pilon berkabel. */
  private layang(m: Mesin) {
    const j = new Jaring(), K: ReadonlyArray<Xy> = [[-1830, -23.8], [-1700, -22.4], [-1560, -19], [-1400, -17], [-1139, -15.6], [-900, -15.8], [-700, -16], [-480, -15], [-300, -13.6], [-100, -11.8], [100, -11.6], [300, -14.4], [480, -19.6], [610, -23.8]]
    const z = (x: number) => {
      // a smooth profile through the measured points
      let i = 0
      while (i < K.length - 2 && x > K[i + 1]![0]) i++
      const [x0, a] = K[i]!, [x1, b] = K[i + 1]!, sl = (q: number) => q <= 0 || q >= K.length - 1 ? 0 : (K[q + 1]![1] - K[q - 1]![1]) / (K[q + 1]![0] - K[q - 1]![0])
      const t = Math.max(0, Math.min(1, (x - x0) / (x1 - x0))), h = x1 - x0
      return a * (2 * t ** 3 - 3 * t * t + 1) + sl(i) * h * (t ** 3 - 2 * t * t + t) + b * (-2 * t ** 3 + 3 * t * t) + sl(i + 1) * h * (t ** 3 - t * t)
    }
    const beton: Cat = { b: B.beton, w: 0xb0aca2, k: 0.7 }, aspal: Cat = { b: B.aspal, w: 0x4a4846, k: 0.3 }, putih: Cat = { b: B.polos, w: 0xd8d6ce, k: 0.4 }
    j.di(0, 0)
    for (const { p: asli } of this.garis("layangK", "layang")) {
      if (asli.some(([x]) => Math.abs(x) > 1840)) continue
      // resample, then a normal at every station
      const p: Array<Xy> = [asli[0]!]
      for (let i = 0; i + 1 < asli.length; i++) { const [a, b] = [asli[i]!, asli[i + 1]!], n = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1]) / 14)); for (let q = 1; q <= n; q++) p.push([a[0] + ((b[0] - a[0]) * q) / n, a[1] + ((b[1] - a[1]) * q) / n]) }
      const nm = p.map((_, i): Xy => { const a = p[Math.max(0, i - 1)]!, b = p[Math.min(p.length - 1, i + 1)]!, l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l] })
      const W = 5.5, S = (i: number, o: number, h: number): V3 => [p[i]![0] + nm[i]![0] * o, p[i]![1] + nm[i]![1] * o, z(p[i]![0]) + h]
      let jalan = 0
      for (let i = 0; i + 1 < p.length; i++) {
        const s = (o0: number, h0: number, o1: number, h1: number, c: Cat) => j.bidang([S(i, o0, h0), S(i + 1, o0, h0), S(i + 1, o1, h1), S(i, o1, h1)], c)
        s(-W, 0, W, 0, aspal); s(-W - 0.35, 0.95, -W, 0.95, beton); s(W, 0.95, W + 0.35, 0.95, beton); s(-W, 0.95, -W, 0, beton); s(W, 0, W, 0.95, beton)
        s(-W - 0.35, -0.55, -W - 0.35, 0.95, beton); s(W + 0.35, 0.95, W + 0.35, -0.55, beton); s(-3, -2.1, -W - 0.35, -0.55, beton); s(W + 0.35, -0.55, 3, -2.1, beton); s(3, -2.1, -3, -2.1, beton)
        if (i % 2 === 0) s(-0.09, 0.02, 0.09, 0.02, putih)
        jalan += Math.hypot(p[i + 1]![0] - p[i]![0], p[i + 1]![1] - p[i]![1])
        const [x, y] = p[i]!, dasar = m.medan.tinggi(x, y), atas = z(x) - 2.1
        // piers stand every forty metres where there is air below, but none in the valley's main span
        if (jalan > 40 && atas - dasar > 2 && !(x > -460 && x < -330)) { jalan = 0; j.di(x, y, Math.atan2(nm[i]![1], nm[i]![0]), 0); j.kotak(-1.5, -0.9, dasar - 2, 1.5, 0.9, atas, beton, "ak"); j.bidang([[-1.5, -0.9, atas - 2], [1.5, -0.9, atas - 2], [2.9, -0.9, atas], [-2.9, -0.9, atas]], beton); j.bidang([[1.5, 0.9, atas - 2], [-1.5, 0.9, atas - 2], [-2.9, 0.9, atas], [2.9, 0.9, atas]], beton); j.di(0, 0) }
      }
    }
    // the pylon and its single fan of white stays
    const P: Xy = [-497, -947], d = Math.atan2(62, 130), c = Math.cos(d), s = Math.sin(d), z0 = z(P[0]), kabel: Cat = { b: B.polos, w: 0xe9e9e4, k: 0.2, r: 0.7 }
    j.di(P[0], P[1], d, 0)
    for (const e of [-1, 1]) j.balok([-1.5, e * 2.2, z0 - 26], [2.5, e * 0.7, z0 + 37], 2.6, 1.6, beton)
    j.kotak(1, -1.4, z0 + 30, 4, 1.4, z0 + 38, { b: B.polos, w: 0xb3392c, k: 0.3 }, "")
    j.di(0, 0)
    for (const e of [-1, 1]) for (let i = 1; i <= 10; i++) {
      const u = e * (12 + i * (e < 0 ? 4.6 : 8)), x = P[0] + c * u, y = P[1] + s * u, h = 14 + i * 2.2
      for (const q of [-0.35, 0.35]) j.balok([P[0] + c * 1.5 - s * q, P[1] + s * 1.5 + c * q, z0 + h], [x - s * q, y + c * q, z(x) + 0.4], 0.17, 0.17, kabel, false)
    }
    m.pasang(satukan([rakit(j)]).map(kemas), m.bahan.padat)
  }
}
