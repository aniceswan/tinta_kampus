/**
 * Kota Malang di sekeliling kampus (public/nyata/kota.bin, alat-ub/kota.py): rumah-rumah beratap genteng, gedung, jalan
 * dan sungai. Dibangun per petak 400 m sesudah kampusnya tampil.
 */
import { BufferAttribute, BufferGeometry, CanvasTexture, ClampToEdgeWrapping, LinearFilter, LinearMipmapLinearFilter, Mesh, MeshStandardMaterial, SRGBColorSpace, type Texture, type WebGLRenderer } from "three"
import { rectOf, seeded, wingsOf, type Rect } from "../geo.ts"
import type { Xy } from "../types.ts"
import type { Lampu } from "./halaman/lahan.ts"
import type { DaftarPohon } from "./hutan.ts"
import { Jaring, type Cat } from "./jaring.ts"
import { B } from "./lapis.ts"
import { Mampat } from "./mampat.ts"
import type { Medan } from "./medan.ts"
import { URUT, type Mesin } from "./mesin.ts"
import { type Kemasan } from "./kemas.ts"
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

  /** Pasang bidang tanahnya dan rumah-rumah yang sudah dibangun pekerja (`rumah`). */
  dirikan(m: Mesin, rumah: ReadonlyArray<Kemasan>) {
    this.pasangTanah(m)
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
      // the drum on its stand that nearly every roof in Malang carries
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
}
