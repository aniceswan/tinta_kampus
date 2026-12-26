/**
 * Bayangan bertingkat: satu matahari dengan tiga peta bayangan. Yang terjauh memuat seluruh kampus dan digambar
 * sekali saja; dua yang dekat mengikuti pengamat dan digambar ulang hanya saat perlu, paling banyak satu tiap bingkai.
 */
import { DepthTexture, DirectionalLight, GreaterEqualCompare, LessEqualCompare, LinearFilter, Matrix4, Object3D, RedFormat, UnsignedByteType, UnsignedIntType, Vector3, WebGLRenderTarget, type Color, type Scene } from "three"
import type { Tahap } from "./petak.ts"

export type Tingkat = 0 | 1 | 2

/** Peta kedalaman yang dibandingkan langsung oleh kartunya, seperti yang dibuat three.js untuk PCFShadowMap. */
function petaDalam(n: number, balik: boolean): DepthTexture {
  const d = new DepthTexture(n, n, UnsignedIntType)
  d.compareFunction = balik ? GreaterEqualCompare : LessEqualCompare; d.minFilter = d.magFilter = LinearFilter
  return d
}

export class Bayang {
  readonly lampu: ReadonlyArray<DirectionalLight>
  private readonly pusat = [new Vector3(NaN), new Vector3(NaN), new Vector3(NaN)]
  private readonly jari = [0, 0, 0]
  private readonly kotor = [true, true, true]
  private readonly arah = new Vector3(0, 1, 0)
  private readonly m = new Matrix4()
  private readonly sx = new Vector3()
  private readonly sy = new Vector3()
  private readonly sz = new Vector3()
  private readonly ukuran: readonly [number, number, number]
  /** Kedalaman mesinnya terbalik (1 di dekat, 0 di jauh); kamera dan pembanding peta bayangannya harus ikut, sejak gambar pertama. */
  private readonly balik: boolean
  /** Dipanggil tepat sebelum satu tingkat digambar: pilih benda yang ikut membayangi kotak cahaya di `tahap`. */
  siapkan: (k: Tingkat) => void = () => {}
  /** Berapa kali peta bayangan digambar (untuk pemeriksaan). */
  hitung = 0

  constructor(scene: Scene, ukuran: readonly [number, number, number], tahap: Tahap, balik: boolean) {
    this.ukuran = ukuran; this.balik = balik
    this.lampu = ukuran.map((n, k) => {
      const l = new DirectionalLight(0xffffff, 0)
      l.castShadow = true
      l.shadow.mapSize.set(n, n)
      l.shadow.autoUpdate = false
      Object.assign(l.shadow.camera, { _reversedDepth: balik })
      // the scene is drawn in parts (see Mesin.detak); its lights and shadows belong to all of them
      l.layers.enableAll(); l.shadow.camera.layers.enableAll()
      // three.js calls this after the visible objects are listed and before the casters are: caster-only copies appear here
      const asli = l.shadow.updateMatrices.bind(l.shadow)
      l.shadow.updateMatrices = (x) => {
        asli(x)
        const c = l.shadow.camera, r = c.right
        tahap.bayangan(k, this.arah, l.target.position, r, c.far / 2, (1.2 * r) / n)
        this.siapkan(k as Tingkat)
      }
      l.target = new Object3D()
      scene.add(l, l.target)
      return l
    })
  }

  atur(arah: Vector3, warna: Color, kuat: number) {
    this.arah.copy(arah).normalize()
    // only the first light shines (see pasangKaskade); the others lend their shadow maps
    this.lampu[0]!.color.copy(warna)
    this.lampu[0]!.intensity = kuat
    this.semua()
  }
  /** Tandai semua tingkat untuk digambar ulang. */
  semua() {
    this.kotor.fill(true)
  }

  private letakkan(k: number, x: number, y: number, z: number, r: number, dalam: number) {
    const l = this.lampu[k]!, s = l.shadow, n = this.ukuran[k as Tingkat], t = (2 * r) / n
    // snap the centre to whole texels in the light's own axes, so edges do not crawl
    this.m.lookAt(this.arah, new Vector3(0, 0, 0), new Vector3(0, 1, 0))
    this.m.extractBasis(this.sx, this.sy, this.sz)
    const p = new Vector3(x, y, z)
    const u = Math.round(p.dot(this.sx) / t) * t, v = Math.round(p.dot(this.sy) / t) * t, w = p.dot(this.sz)
    p.set(0, 0, 0).addScaledVector(this.sx, u).addScaledVector(this.sy, v).addScaledVector(this.sz, w)
    l.target.position.copy(p)
    l.position.copy(p).addScaledVector(this.arah, dalam)
    l.updateMatrixWorld(); l.target.updateMatrixWorld()
    const c = s.camera
    c.left = c.bottom = -r; c.right = c.top = r
    c.near = 1; c.far = dalam * 2
    c.updateProjectionMatrix()
    s.bias = (-0.35 * t) / (dalam * 2)
    // wider than the soft edge (1.6 texels), or walls and car doors that the sun just grazes shade themselves in stripes
    s.normalBias = Math.min(0.5, t * 2.2)
    // only its depth is read: the picture three.js wants beside it gets one byte a pixel instead of four. Made just before
    // it is first drawn, for a map that exists is also read
    s.map ??= new WebGLRenderTarget(n, n, { format: RedFormat, type: UnsignedByteType, generateMipmaps: false, depthTexture: petaDalam(n, this.balik) })
    s.needsUpdate = true
    this.hitung++
  }

  /**
   * Sesuaikan dengan pengamat: `fokus` titik yang dilihat dan `r` jari-jari daerah dekatnya.
   * Mengembalikan true bila ada peta bayangan yang akan digambar bersama bingkai ini.
   */
  perbarui(fokus: Vector3, r: number): boolean {
    const mau = [r, Math.min(r * 4.4, 420), 760]
    for (let k = 0; k < 2; k++) {
      const p = this.pusat[k]!, R = mau[k]!
      const geser = Math.hypot(p.x - fokus.x, p.z - fokus.z, (p.y - fokus.y) * 0.5)
      if (!(geser < this.jari[k]! * 0.14) || R > this.jari[k]! * 1.02 || R < this.jari[k]! * 0.6) this.kotor[k] = true
    }
    for (const k of [2, 1, 0] as const) {
      if (!this.kotor[k]) continue
      this.kotor[k] = false
      if (k === 2) this.letakkan(2, 0, 10, -118, 700, 760)
      else {
        const R = mau[k]! * 1.12
        this.jari[k] = R
        this.pusat[k]!.copy(fokus)
        this.letakkan(k, fokus.x, fokus.y, fokus.z, R, Math.max(R * 1.6, 160))
      }
      return true
    }
    return false
  }
  get peta() {
    return this.lampu.map((l) => l.shadow.map?.depthTexture ?? null)
  }
  get matriks() {
    return this.lampu.map((l) => l.shadow.matrix)
  }
  get beres() {
    return !this.kotor[0] && !this.kotor[1] && !this.kotor[2]
  }
}
