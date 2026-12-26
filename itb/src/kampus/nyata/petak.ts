/**
 * Jaring diam yang dipecah menjadi ruas-ruas kecil. Segitiganya diurutkan per sel ruang, lalu per arah muka, lalu dari
 * kepingan terbesar ke yang terhalus. Tiap bingkai hanya ruas yang bisa terlihat yang digambar: yang di dalam pandangan,
 * tak tertutup, menghadap kamera, dan tak lebih halus dari sebagian kecil piksel; bayangan memilih ruasnya sendiri.
 * Seberapa banyak pun ruasnya, satu jaring tetap satu panggilan gambar (WEBGL_multi_draw).
 */
import { BufferAttribute, BufferGeometry, InstancedMesh, InterleavedBuffer, InterleavedBufferAttribute, Matrix4, Mesh, ShaderChunk, Sphere, Vector3, type MeshStandardMaterial, type RenderItem, type WebGLRenderer } from "three"
import { BUKA, buka, type Kemasan, type Letak } from "./kemas.ts"
import type { Pandang } from "./pandang.ts"
import type { Blok } from "./rakit.ts"
import { BATAS, KELAS, TEBAL, type Petakan } from "./petakan.ts"

/** Ruas-ruas yang akan digambar: letak (byte) dan banyaknya indeks. */
class Ruas {
  n = 0
  total = 0
  readonly mulai: Int32Array
  readonly hitung: Int32Array
  private akhir = -1
  constructor(kapasitas: number) {
    this.mulai = new Int32Array(kapasitas); this.hitung = new Int32Array(kapasitas)
  }
  kosongkan() { this.n = 0; this.total = 0; this.akhir = -1 }
  tambah(awal: number, banyak: number, byte: number) {
    if (awal === this.akhir) this.hitung[this.n - 1]! += banyak
    else { this.mulai[this.n] = awal * byte; this.hitung[this.n++] = banyak }
    this.akhir = awal + banyak; this.total += banyak
  }
}

/**
 * Untuk apa adegan sedang didaftar: gambar utama (k = −1), sebuah peta bayangan (0…2), atau peta kasar dari langit (3).
 * Kotak cahayanya diberi sebagai pusat, tiga sumbu, dan setengah panjangnya.
 */
export class Tahap {
  k = -1
  /** Ke arah matahari. */
  readonly arah = new Vector3(0, 1, 0)
  readonly pusat = new Vector3()
  private readonly sumbu = new Float64Array(9)
  private readonly setengah = new Float64Array(3)
  /** Kepingan yang lebih tipis dari ini (m) tak membayangi. */
  tebal = 0
  /** Lebar satu titik peta bayangan (m). */
  titik = 0
  /** Mulai mendaftar untuk peta bayangan k: kotak cahaya selebar 2r di sekeliling `pusat`, sedalam 2 × `dalam`. */
  bayangan(k: number, arah: Vector3, pusat: Vector3, r: number, dalam: number, tebal: number) {
    this.k = k; this.arah.copy(arah).normalize(); this.pusat.copy(pusat); this.tebal = tebal; this.titik = tebal / 0.6
    const e = new Matrix4().lookAt(this.arah, new Vector3(), new Vector3(0, 1, 0)).elements
    for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) this.sumbu[i * 3 + j] = e[i * 4 + j]!
    this.setengah.set([r, r, dalam])
  }
  /** Kembali ke gambar utama. */
  selesai() { this.k = -1 }
  /** Kotak ini (sebagian) di dalam kotak cahaya? */
  kena(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): boolean {
    const cx = (x0 + x1) / 2 - this.pusat.x, cy = (y0 + y1) / 2 - this.pusat.y, cz = (z0 + z1) / 2 - this.pusat.z, hx = (x1 - x0) / 2, hy = (y1 - y0) / 2, hz = (z1 - z0) / 2, s = this.sumbu
    for (let i = 0; i < 3; i++) {
      const a = s[i * 3]!, b = s[i * 3 + 1]!, c = s[i * 3 + 2]!
      if (Math.abs(cx * a + cy * b + cz * c) > this.setengah[i]! + Math.abs(a) * hx + Math.abs(b) * hy + Math.abs(c) * hz) return false
    }
    return true
  }
}

let bersama = new Ruas(4096)
let multi: WEBGL_multi_draw | null | undefined

export interface Opsi {
  /** Pengali jarak kelas kehalusan: lebih dari 1 menahan rincian lebih jauh. */
  readonly tahan?: number
  /** Jarak terjauh (m, pada patokan FOKUS) jaring ini digambar; yang dibatasi tak ikut dalam peta kasar dari langit. */
  readonly jauh?: number
  /** Berapa piksel bentuk sederhana boleh meleset sebelum dipakai; bawaannya satu. */
  readonly meleset?: number
  /** Jaring lain berbentuk sama yang pilihannya dipakai bersama. */
  readonly saudara?: JaringPetak
  readonly petakan: Petakan
  readonly blok?: ReadonlyArray<Blok> | undefined
}

// every built-in material opens packed points before it does anything else with them, shadows and depth included
ShaderChunk.batching_pars_vertex = BUKA + ShaderChunk.batching_pars_vertex
ShaderChunk.begin_vertex += "\n#ifdef TITIK_KEMASAN\n\ttransformed = bukaTitik( transformed );\n#endif\n"

/** Letak bentuk-bentuk yang dikemas; yang lain ada di tempatnya. */
const letaknya = new WeakMap<BufferGeometry, Letak>()
/** Matriks yang membawa bentuk ini ke tempatnya. */
export function letakkan(g: BufferGeometry): Matrix4 {
  const [x, y, z, s] = letaknya.get(g) ?? [0, 0, 0, 1]
  return new Matrix4().makeScale(s, s, s).setPosition(x, y, z)
}
/** Bola ini (m, di dunia) dalam ukuran bentuk yang dikemas. */
const kemasBola = ([x, y, z, r]: Blok["bola"], [x0, y0, z0, s]: Letak) => new Sphere(new Vector3((x - x0) / s, (y - y0) / s, (z - z0) / s), r / s)
export function bentukKemasan(m: Kemasan): BufferGeometry {
  const g = new BufferGeometry(), t = new InterleavedBuffer(m.titik, 4)
  g.setAttribute("position", new InterleavedBufferAttribute(t, 3, 0)); g.setAttribute("halus", new InterleavedBufferAttribute(t, 1, 3))
  g.setAttribute("normal", new BufferAttribute(m.nrm, 4, true)); g.setAttribute("uv", new BufferAttribute(m.uvs, 2))
  g.setAttribute("warna", new BufferAttribute(m.wrn, 4, true)); g.setAttribute("bahan", new BufferAttribute(m.bhn, 4, false))
  g.setIndex(new BufferAttribute(m.idx, 1))
  letaknya.set(g, m.letak); g.boundingSphere = kemasBola(m.bola, m.letak)
  return g
}

/** Penyangga di kartu grafis milik larik yang salinannya di sini sudah dibuang. */
type Penyimpan = BufferAttribute | InterleavedBuffer
const diKartu = new WeakMap<Penyimpan, WebGLBuffer>()
/** Sesudah terkirim ke kartu grafis, larik-larik bentuk ini tak perlu disimpan dua kali. */
function lepaskanSalinan(g: BufferGeometry, gl: WebGL2RenderingContext) {
  for (const a of new Set([...Object.values(g.attributes), g.index].map((q) => (q instanceof InterleavedBufferAttribute ? q.data : q)))) {
    if (!(a instanceof BufferAttribute || a instanceof InterleavedBuffer)) continue
    a.onUpload(() => {
      const b: unknown = gl.getParameter(a === g.index ? gl.ELEMENT_ARRAY_BUFFER_BINDING : gl.ARRAY_BUFFER_BINDING)
      if (!(b instanceof WebGLBuffer)) return
      diKartu.set(a, b)
      a.array = a.array.slice(0, 0)
    })
  }
}
type Larik = Float32Array | Uint16Array | Uint32Array
/** Isi sebagian larik ini, dibaca kembali dari kartu grafis bila di sini sudah tak ada. */
function bacaLarik(gl: WebGL2RenderingContext, a: Penyimpan, awal: number, banyak: number): Larik {
  const b = diKartu.get(a), L = a.array as Larik
  if (!b) return L.subarray(awal, awal + banyak)
  const o = L instanceof Float32Array ? new Float32Array(banyak) : L instanceof Uint16Array ? new Uint16Array(banyak) : new Uint32Array(banyak)
  gl.bindBuffer(gl.COPY_READ_BUFFER, b); gl.getBufferSubData(gl.COPY_READ_BUFFER, awal * o.BYTES_PER_ELEMENT, o); gl.bindBuffer(gl.COPY_READ_BUFFER, null)
  return o
}

/** Sel-sel yang tampak: jarak (per 6 m) × 2^18 + nomornya, supaya sekali urut yang terdekat di depan dan yang bersebelahan tetap berurutan. */
let tampakan = new Float64Array(8192)

export class JaringPetak extends Mesh<BufferGeometry, MeshStandardMaterial> {
  readonly petakan: Petakan
  /** Jarak ruas terdekat yang tampak (m), untuk mengurutkan gambarnya dari depan. */
  dekat = 0
  private readonly utama: Ruas
  private readonly tahan: Uint32Array
  private readonly tahap: Tahap
  private readonly jauh: number
  private readonly rinci: number
  private readonly meleset: number
  /** Kotak tiap blok, sel pertamanya dan sel sesudah yang terakhir. */
  private readonly kotak: Float32Array
  private readonly batas: Uint32Array
  readonly blok: ReadonlyArray<Blok>
  /** Blok yang sedang disembunyikan (1). */
  readonly sembunyi: Uint8Array
  /** Ukuran satu indeks (byte). */
  private readonly byte: number

  constructor(g: BufferGeometry, bahan: MeshStandardMaterial, tahap: Tahap, opsi: Opsi) {
    super(g, bahan)
    this.tahap = tahap
    this.petakan = opsi.petakan
    this.utama = opsi.saudara?.utama ?? new Ruas(this.petakan.awal.length); this.tahan = new Uint32Array(this.petakan.sel)
    if (bersama.mulai.length < this.petakan.awal.length) bersama = new Ruas(this.petakan.awal.length * 2)
    this.jauh = opsi.jauh ?? Infinity; this.rinci = opsi.tahan ?? 1; this.meleset = opsi.meleset ?? 1
    this.byte = g.index!.array.BYTES_PER_ELEMENT
    const k = this.petakan.kotak
    this.blok = opsi.blok ?? []
    this.sembunyi = opsi.saudara?.sembunyi ?? new Uint8Array(this.blok.length)
    this.kotak = new Float32Array(this.blok.length * 6); this.batas = new Uint32Array(this.blok.length * 2)
    this.blok.forEach(({ sel }, q) => {
      const s = this.kotak.subarray(q * 6, q * 6 + 6)
      s.fill(Infinity, 0, 3); s.fill(-Infinity, 3)
      this.batas.set(sel, q * 2)
      for (let i = sel[0] * 6; i < sel[1] * 6; i += 6) for (let e = 0; e < 3; e++) { s[e] = Math.min(s[e]!, k[i + e]!); s[e + 3] = Math.max(s[e + 3]!, k[i + 3 + e]!) }
    })
    if (tampakan.length < this.petakan.sel) tampakan = new Float64Array(this.petakan.sel * 2)
    g.setDrawRange(0, this.petakan.penuh)
    this.matrixAutoUpdate = false; this.matrix.copy(letakkan(g))
    this.onBeforeRender = () => this.pertama(this.utama)
    this.onAfterRender = (gl) => this.sisanya(gl, this.utama)
    this.onBeforeShadow = () => this.pertama(bersama)
    this.onAfterShadow = (gl) => this.sisanya(gl, bersama)
  }

  /** Pilih ruas yang tampak di gambar utama, dari yang terdekat. */
  pilih(p: Pandang) {
    const { kotak, ruas, kerucut, awal, sampai, kasar } = this.petakan, r = this.utama, lebar = p.piksel * this.meleset, { jauh, rinci, kotak: a, batas, sembunyi } = this, by = this.byte
    let n = 0
    r.kosongkan()
    for (let q = 0, o = 0; q < sembunyi.length; q++, o += 6) {
      if (sembunyi[q]! || !p.dalamPandang(a[o]!, a[o + 1]!, a[o + 2]!, a[o + 3]!, a[o + 4]!, a[o + 5]!) || (jauh < Infinity && p.jarak(a[o]!, a[o + 1]!, a[o + 2]!, a[o + 3]!, a[o + 4]!, a[o + 5]!) * p.jauh > jauh)) continue
      for (let c = batas[q * 2]!, z = batas[q * 2 + 1]!; c < z; c++) {
        const e = c * 6, x0 = kotak[e]!, y0 = kotak[e + 1]!, z0 = kotak[e + 2]!, x1 = kotak[e + 3]!, y1 = kotak[e + 4]!, z1 = kotak[e + 5]!, d = p.jarak(x0, y0, z0, x1, y1, z1)
        if (d * p.jauh <= jauh && p.tampak(c, this.tahan, x0, y0, z0, x1, y1, z1)) tampakan[n++] = Math.floor(d / 6) * 262144 + c
      }
    }
    if (n > 1) tampakan.subarray(0, n).sort()
    if (n > 0) this.dekat = Math.floor(tampakan[0]! / 262144) * 6
    for (let q = 0; q < n; q++) {
      const c = tampakan[q]! % 262144, o = c * 6, x0 = kotak[o]!, y0 = kotak[o + 1]!, z0 = kotak[o + 2]!, x1 = kotak[o + 3]!, y1 = kotak[o + 4]!, z1 = kotak[o + 5]!, d0 = p.jarak(x0, y0, z0, x1, y1, z1), d = d0 * p.jauh
      let k = KELAS - 1, L = kasar.length
      while (k > 0 && d > BATAS[k]! * rinci) k--
      // the simplest form that is off by less than a pixel from here
      while (L > 0 && d0 * lebar < kasar[L - 1]!.beda) L--
      const a0 = L ? kasar[L - 1]!.awal : awal, s0 = L ? kasar[L - 1]!.sampai : sampai, terjauh = d0 + Math.hypot(x1 - x0, y1 - y0, z1 - z0)
      for (let i = ruas[c]!; i < ruas[c + 1]!; i++) {
        const q = i * 6, m = s0[i * KELAS + k]!
        if (m === 0) continue
        // every face of the range turned away?
        if (kerucut[q + 5]! - (kerucut[q]! * p.x + kerucut[q + 1]! * p.y + kerucut[q + 2]! * p.z) > 0.001 + kerucut[q + 4]! * terjauh) continue
        r.tambah(a0[i]!, m, by)
      }
    }
  }
  /** Pilih ruas yang membayangi peta yang sedang digambar. */
  private bayangi(): boolean {
    const { kotak, ruas, kerucut, kasar } = this.petakan, r = bersama, t = this.tahap, a = this.kotak, L = t.arah, by = this.byte
    r.kosongkan()
    if (t.k === 3 && this.jauh < Infinity) return false
    let k = KELAS - 1
    while (k > 0 && BATAS[k]! * TEBAL <= t.tebal) k--
    let e = kasar.length
    while (e > 0 && t.titik < kasar[e - 1]!.beda) e--
    const { awal, sampai } = e ? kasar[e - 1]! : this.petakan
    for (let q = 0; q < this.sembunyi.length; q++) if (!this.sembunyi[q]! && t.kena(a[q * 6]!, a[q * 6 + 1]!, a[q * 6 + 2]!, a[q * 6 + 3]!, a[q * 6 + 4]!, a[q * 6 + 5]!)) for (let c = this.batas[q * 2]!, z = this.batas[q * 2 + 1]!; c < z; c++) {
      const o = c * 6
      if (!t.kena(kotak[o]!, kotak[o + 1]!, kotak[o + 2]!, kotak[o + 3]!, kotak[o + 4]!, kotak[o + 5]!)) continue
      for (let i = ruas[c]!; i < ruas[c + 1]!; i++) {
        const q = i * 6, m = sampai[i * KELAS + k]!
        if (m > 0 && kerucut[q]! * L.x + kerucut[q + 1]! * L.y + kerucut[q + 2]! * L.z >= -kerucut[q + 3]!) r.tambah(awal[i]!, m, by)
      }
    }
    return r.n > 0
  }
  override intersectsFrustum(): boolean {
    return this.tahap.k < 0 ? this.utama.n > 0 : this.bayangi()
  }

  private pertama(r: Ruas) {
    this.geometry.setDrawRange(r.mulai[0]! / this.byte, r.hitung[0]!)
  }
  private sisanya(gl: WebGLRenderer, r: Ruas) {
    this.geometry.setDrawRange(0, this.petakan.penuh)
    if (r.n < 2) return
    const c = gl.getContext() as WebGL2RenderingContext, jenis = this.byte === 2 ? c.UNSIGNED_SHORT : c.UNSIGNED_INT
    if (multi === undefined) multi = c.getExtension("WEBGL_multi_draw")
    if (multi) multi.multiDrawElementsWEBGL(c.TRIANGLES, r.hitung, 1, jenis, r.mulai, 1, r.n - 1)
    else for (let i = 1; i < r.n; i++) c.drawElements(c.TRIANGLES, r.hitung[i]!, jenis, r.mulai[i]!)
    gl.info.update(r.total - r.hitung[0]!, c.TRIANGLES, 1)
  }
  /** Titik-titik dan indeks lengkap satu blok, untuk benturan. */
  baca(gl: WebGLRenderer, b: Blok): readonly [Larik, Larik, number] {
    const c = gl.getContext() as WebGL2RenderingContext, p = this.geometry.getAttribute("position"), t = p instanceof InterleavedBufferAttribute ? bacaLarik(c, p.data, b.titik[0] * 4, b.titik[1] * 4) : null, l = letaknya.get(this.geometry)
    return t instanceof Uint16Array && l ? [buka(t, l), bacaLarik(c, this.geometry.index!, ...b.indeks), b.titik[0]] : [new Float32Array(), new Uint32Array(), 0]
  }
  /** Bentuk satu blok saja, dengan penyangga yang sama. */
  sebagian(b: Blok): BufferGeometry {
    const g = new BufferGeometry(), l = letaknya.get(this.geometry)
    for (const n of ["position", "halus"]) g.setAttribute(n, this.geometry.getAttribute(n))
    g.setIndex(this.geometry.index); g.setDrawRange(...b.indeks)
    // its corners live on the graphics card only: three.js could not work the sphere out by itself
    if (l) { letaknya.set(g, l); g.boundingSphere = kemasBola(b.bola, l) }
    return g
  }
  /** Buang salinan larik-lariknya di sini begitu kartu grafis memegangnya. */
  ringankan(gl: WebGLRenderer): this {
    lepaskanSalinan(this.geometry, gl.getContext() as WebGL2RenderingContext)
    return this
  }
  /** Segitiga yang digambar di gambar utama terakhir. */
  get segitiga() { return this.utama.total / 3 }
}

/** Urutan gambar: menurut renderOrder, lalu bahannya, lalu dari yang terdekat supaya yang di belakang tak sempat diwarnai. */
export function urutkan(a: RenderItem, b: RenderItem): number {
  const j = (o: RenderItem) => (o.object instanceof JaringPetak ? o.object.dekat : 0)
  return a.groupOrder - b.groupOrder || a.renderOrder - b.renderOrder || a.material.id - b.material.id || j(a) - j(b) || a.z - b.z || a.id - b.id
}

/** Beberapa benda sebentuk dan sewarna yang berdekatan (motor): digambar dengan satu perintah, bersama-sama atau tidak sama sekali. */
export class Rombongan extends InstancedMesh<BufferGeometry, MeshStandardMaterial> {
  private readonly tahap: Tahap
  private readonly kotak = new Float32Array([Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity])
  private readonly tahan = new Uint32Array(1)
  private tampak = true
  constructor(g: BufferGeometry, bahan: MeshStandardMaterial, tahap: Tahap, letak: ReadonlyArray<Matrix4>) {
    super(g, bahan, letak.length)
    this.tahap = tahap; this.matrixAutoUpdate = false
    if (!g.boundingBox) g.computeBoundingBox()
    letak.forEach((m, i) => {
      this.setMatrixAt(i, m)
      const b = g.boundingBox!.clone().applyMatrix4(m), k = this.kotak
      ;[b.min.x, b.min.y, b.min.z].forEach((v, e) => { k[e] = Math.min(k[e]!, v) }); [b.max.x, b.max.y, b.max.z].forEach((v, e) => { k[e + 3] = Math.max(k[e + 3]!, v) })
    })
  }
  pilih(p: Pandang) {
    const k = this.kotak
    this.tampak = p.tampak(0, this.tahan, k[0]!, k[1]!, k[2]!, k[3]!, k[4]!, k[5]!)
  }
  override intersectsFrustum(): boolean {
    const k = this.kotak
    return this.tahap.k < 0 ? this.tampak : this.tahap.kena(k[0]!, k[1]!, k[2]!, k[3]!, k[4]!, k[5]!)
  }
}

/** Benda lepas dengan letaknya sendiri (mobil): seluruhnya digambar atau tidak sama sekali. */
export class JaringLepas extends Mesh<BufferGeometry, MeshStandardMaterial> {
  private readonly tahap: Tahap
  private readonly kotak = new Float32Array(6)
  private readonly tahan = new Uint32Array(1)
  private tampak = true
  constructor(g: BufferGeometry, bahan: MeshStandardMaterial, tahap: Tahap) {
    super(g, bahan)
    this.tahap = tahap; this.matrixAutoUpdate = false
  }
  /** Catat kotaknya setelah matriksnya diisi. */
  letakkan() {
    const g = this.geometry
    if (!g.boundingBox) g.computeBoundingBox()
    const b = g.boundingBox!.clone().applyMatrix4(this.matrix)
    this.kotak.set([...b.min.toArray(), ...b.max.toArray()])
  }
  pilih(p: Pandang) {
    const k = this.kotak
    this.tampak = p.tampak(0, this.tahan, k[0]!, k[1]!, k[2]!, k[3]!, k[4]!, k[5]!)
  }
  override intersectsFrustum(): boolean {
    const k = this.kotak
    return this.tahap.k < 0 ? this.tampak : this.tahap.kena(k[0]!, k[1]!, k[2]!, k[3]!, k[4]!, k[5]!)
  }
}
