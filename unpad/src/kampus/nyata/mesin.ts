/** Mesin gambar peta realistis: perender, adegan, cahaya, tanah; gedung, pohon dan pernik ditambahkan modul lain. */
import { AmbientLight, BufferAttribute, BufferGeometry, Color, Group, Matrix4, Mesh, MeshBasicMaterial, type MeshStandardMaterial, NoToneMapping, type Object3D, PCFShadowMap, PerspectiveCamera, type Points, Scene, type ShaderMaterial, Vector3, Vector4, WebGLRenderer, WebGLRenderTarget } from "three"
import { bahanAir, bahanDaun, bahanJauh, bahanBening, bahanKaca, bahanKota, bahanMarka, bahanPadat, bahanTanah, muatBahan, pasangKaskade, seragam } from "./bahan.ts"
import { Bayang } from "./bayang.ts"
import { inside } from "../geo.ts"
import type { Panggung } from "./gedung/tukang.ts"
import type { Lampu } from "./halaman/lahan.ts"
import { Hutan, muatDaun, type DaftarPohon } from "./hutan.ts"
import { Mampat } from "./mampat.ts"
import { bentuk } from "./jaring.ts"
import type { PurwaSiap } from "./jenis-pohon.ts"
import { pasangLampu } from "./lampu.ts"
import { Langit, suasana, type Suasana } from "./langit.ts"
import type { Daur } from "./lentur.ts"
import { KISI, Medan } from "./medan.ts"
import type { BangunanSiap, GedungSiap, LahanSiap, MobilSiap, ParkirSiap } from "./pabrik-isi.ts"
import { Pandang } from "./pandang.ts"
import { Pasca } from "./pasca.ts"
import { bentukKemasan, JaringLepas, JaringPetak, Rombongan, Tahap, urutkan } from "./petak.ts"
import type { Blok } from "./rakit.ts"
import type { Kemasan } from "./kemas.ts"
import { Rumput, teksturMedan } from "./rumput.ts"
import { Tanah } from "./tanah.ts"
import { Terbuka } from "./terbuka.ts"

export interface Mutu {
  /** Piksel layar per piksel CSS, dan bagian sisinya yang digambar tiap bingkai (0…1); sisanya dikumpulkan dari bingkai sebelumnya. */
  readonly skala: number
  readonly rasio: number
  /** Sisi tekstur bahan (piksel). */
  readonly tekstur: 512 | 1024
  /** Sisi satu rumpun daun (piksel). */
  readonly daun: 256 | 512
  readonly bayang: readonly [number, number, number]
  readonly ao: boolean
  readonly pendar: boolean
}

export type Maju = (bagian: number, teks: string) => void

/** Urutan gambar: yang menutupi lebih dulu, latar paling akhir, supaya piksel yang tertutup tak dihitung. */
export const URUT = { gedung: 0, daunAwal: 1, daun: 2, tanah: 3, alas: 4, kota: 5, bukit: 6, marka: 7, air: 8, langit: 10, bening: 12 } as const

interface BentukMobil { readonly rombongan: boolean; readonly dekat: BufferGeometry; readonly kaca: BufferGeometry | null; readonly warna: Map<number, BufferGeometry> }

/** Jarak terjauh rincian kecil bangunan digambar (m, pada patokan FOKUS); yang terhalus sudah hilang jauh sebelumnya. */
const RINCI = 150

export class Mesin {
  readonly gl: WebGLRenderer
  readonly scene = new Scene()
  readonly cam = new PerspectiveCamera(50, 1, 0.2, 90000)
  readonly langit: Langit
  readonly bayang: Bayang
  readonly pasca: Pasca
  medan!: Medan
  tanah!: Tanah
  hutan: Hutan | null = null
  rumput: Rumput | null = null
  daun!: ReturnType<typeof bahanDaun>
  /** Apa yang tampak dari kamera, dan untuk apa adegan sedang didaftar. */
  readonly pandang: Pandang
  readonly tahap = new Tahap()
  /** Semua jaring diam yang ruas-ruasnya dipilih tiap kamera bergerak. */
  private readonly petak: Array<JaringPetak> = []
  /** Petak mobil: bentuk ringkas dan bentuk lengkapnya, berganti menurut jarak. */
  private readonly berganti: Array<{ readonly jauh: JaringPetak; readonly no: number; readonly dekat: Group; readonly lepas: ReadonlyArray<JaringLepas | Rombongan>; readonly r: number }> = []
  /** Tinggi tiap gedung yang didirikan, dari tanah di tengahnya sampai atap tertingginya (m), menurut id-nya. */
  readonly puncak = new Map<number, number>()
  /** Bentuk luar tiap gedung yang didirikan, menurut id-nya. */
  readonly kulit = new Map<number, BufferGeometry>()
  readonly bahan: { padat: MeshStandardMaterial; padat2: MeshStandardMaterial; tanah: MeshStandardMaterial; marka: MeshStandardMaterial; kaca: MeshStandardMaterial; bening: MeshStandardMaterial; air: MeshStandardMaterial; kota: MeshStandardMaterial; jauh: MeshStandardMaterial }
  readonly mutu: Mutu
  /** Titik yang sedang dilihat dan jari-jari daerah yang perlu bayangan tajam. */
  readonly fokus = new Vector3()
  jari = 60
  waktu: Suasana = "siang"
  /** Pengali resolusi sesaat (0,5…1), diturunkan saat gambarnya tersendat. */
  lentur = 1
  /** Seberapa hidup angin, air dan awan (0…1): reda saat halaman lama tak disentuh. */
  hidup = 1
  /** Selagi kamera bergerak, gambar penuhnya setiap dua detak layar saja dan bingkai di antaranya disusun darinya. */
  sela = true
  /** Kamera yang gambarnya sedang tampak di layar: dua detak di belakang `cam` selagi bergerak. */
  readonly tampak = new PerspectiveCamera()
  /** Kamera gambar penuh yang sedang dikerjakan. */
  private readonly potret = new PerspectiveCamera()
  /** Sikap-sikap kamera di detak-detak terakhir. */
  private readonly sikap = Array.from({ length: 8 }, () => ({ proyeksi: new Matrix4(), dunia: new Matrix4() }))
  private nomor = 0
  /** Detak terakhir yang digambar langsung, dan yang kameranya masih bergerak. */
  private langsung = -1
  private gerakAkhir = -99
  /** Nomor sikap gambar penuh yang belum jadi (−1 bila tidak ada), bagian berikutnya, dan banyak bagiannya. */
  private separuh = -1
  private bagian = 0
  private bagi: Daur = 2
  /** Dalam berapa detak gambar penuh berikutnya dikerjakan. */
  daur: Daur = 2
  private dtPenuh = 0
  /** Dipanggil untuk tiap benda padat yang bisa menghalangi pejalan kaki. */
  padat: (m: JaringPetak, b: Blok) => void = () => {}
  private w = 0
  private h = 0

  constructor(kanvas: HTMLCanvasElement, mutu: Mutu) {
    this.mutu = mutu
    pasangKaskade()
    this.gl = new WebGLRenderer({ canvas: kanvas, antialias: false, alpha: false, stencil: false, depth: false, powerPreference: "high-performance", reversedDepthBuffer: true })
    // a flat varying comes from the last corner of its triangle by rule, from the first on Metal and Direct3D: there every draw
    // has its whole index list written out anew, copies that pile up until an iPhone closes the page. All three corners carry
    // the same material here, so the first will do
    const urut = this.gl.getContext().getExtension("WEBGL_provoking_vertex")
    urut?.provokingVertexWEBGL(urut.FIRST_VERTEX_CONVENTION_WEBGL)
    this.gl.toneMapping = NoToneMapping
    this.gl.shadowMap.enabled = true
    this.gl.shadowMap.type = PCFShadowMap
    this.gl.shadowMap.autoUpdate = false
    this.gl.info.autoReset = false
    this.gl.setOpaqueSort(urutkan)
    this.langit = new Langit(this.gl)
    this.bayang = new Bayang(this.scene, mutu.bayang, this.tahap, this.gl.capabilities.reversedDepthBuffer)
    this.pandang = new Pandang(this.gl)
    this.pasca = new Pasca(this.gl, { ao: mutu.ao, pendar: mutu.pendar })
    this.bahan = { padat: bahanPadat(), padat2: bahanPadat(true), tanah: bahanTanah(), marka: bahanMarka(), kaca: bahanKaca(), bening: bahanBening(), air: bahanAir(), kota: bahanKota(), jauh: bahanJauh() }
    const ambien = new AmbientLight(0xffffff, 0)
    ambien.layers.enableAll()
    this.scene.add(ambien)
    this.cam.layers.enableAll()
    for (const c of [this.potret, this.tampak]) { Object.assign(c, { _reversedDepth: this.gl.capabilities.reversedDepthBuffer }); c.matrixAutoUpdate = c.matrixWorldAutoUpdate = false }
    this.scene.matrixWorldAutoUpdate = true
  }

  /** Bentuk tanah; semua yang ditaruh di atasnya membaca tingginya dari sini. */
  bertanah(medan: ArrayBuffer, tapak: ArrayBuffer) {
    this.medan = new Medan(medan)
    this.tanah = new Tanah(tapak, this.medan)
    seragam.tMedan.value = teksturMedan(this.medan)
    seragam.uPeta.value = new Vector4(KISI.x0, -KISI.y1, 1 / (KISI.x1 - KISI.x0), 1 / (KISI.y1 - KISI.y0))
  }
  /** Unduh tekstur bahan dan daun, setengah sisinya dulu supaya petanya cepat tampil. */
  async muat(dasar: string, maju: (f: number) => void) {
    const daun = muatDaun(this.gl, dasar + "kecil/")
    await muatBahan(this.gl, this.ringkas && !Mampat.siap(this.gl) ? 256 : 512, dasar + "kecil/", maju)
    this.daun = bahanDaun(await daun)
  }
  /** Ganti tekstur kecil dengan yang penuh, selagi petanya sudah dipakai. */
  async pertajam(dasar: string) {
    if (this.mutu.daun === 512) this.daun.tekstur(await muatDaun(this.gl, dasar, true))
    if (this.mutu.tekstur === 1024) await muatBahan(this.gl, 1024, dasar + "bahan/", () => {}, true)
  }

  /** Tanam semua pohon dari purwarupa yang sudah tumbuh. */
  tanam(daftar: DaftarPohon, purwa: ReadonlyArray<readonly [string, ReadonlyArray<PurwaSiap>]>) {
    this.hutan = Hutan.tanam(this, this.daun, daftar, purwa)
    this.hutan.petaTanah()
    this.bayang.siapkan = (k) => this.hutan?.membayangi(k)
    this.bayang.semua()
  }

  private bangunan(s: BangunanSiap): ReadonlyArray<JaringPetak> {
    const k = this.pasang(s.kulit, this.bahan.padat), c = this.pasang(s.kaca, this.bahan.kaca, { bayang: false }), r = this.pasang(s.rinci, this.bahan.padat, { jauh: RINCI })
    for (const o of [k, c, r]) this.padatkan(o)
    this.pasang(s.bening, this.bahan.bening, { bayang: false, urut: URUT.bening })
    this.pasangDaun(s.daun)
    return k
  }
  /** Benda dalam jaring ini menghalangi pejalan kaki. */
  padatkan(l: ReadonlyArray<JaringPetak>) {
    for (const m of l) for (const b of m.blok) this.padat(m, b)
  }
  /** Dirikan gedung-gedung ini. */
  dirikan(l: GedungSiap) {
    const k = this.bangunan(l).flatMap((m) => m.blok.map((b) => () => m.sebagian(b)))
    for (const g of l.satu) {
      this.lantaiTinggi.push(...g.lantaiTinggi)
      const b = k[g.blok]
      if (b) { this.kulit.set(g.id, b()); this.puncak.set(g.id, g.puncak) }
    }
  }
  /** Tunggu kartu grafisnya menyelesaikan semua yang sudah dikirim. Bila ia mati, kejadian webglcontextlost yang melanjutkan. */
  async tuntas() {
    const c = this.gl.getContext() as WebGL2RenderingContext, s = c.fenceSync(c.SYNC_GPU_COMMANDS_COMPLETE, 0), t = performance.now()
    c.flush()
    do await new Promise((r) => setTimeout(r, 3))
    while (s && !c.isContextLost() && performance.now() - t < 10_000 && c.clientWaitSync(s, 0, 0) === c.TIMEOUT_EXPIRED)
    c.deleteSync(s)
    if (c.isContextLost()) await new Promise(() => {})
  }
  /**
   * Gambar pertama, sebahan demi sebahan: tiap bahan merakit shadernya dan digambar sendiri, lalu ditunggu. Semuanya sekaligus
   * adalah pekerjaan terberat sepanjang halaman ini, dan di ponsel bisa mematikan mesin grafisnya. `kini`: bahan yang mulai digambar.
   */
  async panaskan(kini: (nama: string, bagian: number) => void) {
    const benda: Array<Object3D> = [], nama = new Map<unknown, string>(Object.entries(this.bahan).map(([n, b]) => [b, n])), grup = new Map<unknown, Array<Object3D>>()
    this.scene.traverse((o) => {
      if (!("material" in o)) return
      benda.push(o)
      const g = grup.get(o.material)
      if (g) g.push(o); else grup.set(o.material, [o])
    })
    const lapis = benda.map((o) => o.layers.mask), kamera = this.cam.layers.mask
    let i = 0
    for (const [b, isi] of grup) {
      kini(nama.get(b) ?? `lain ${isi[0]!.renderOrder}`, i++ / (grup.size + 3))
      // layer 0 carries the lights
      for (const o of benda) o.layers.mask = 4
      for (const o of isi) o.layers.mask = 2
      this.cam.layers.mask = 3
      this.bayang.semua()
      this.gambar(0.016)
      await this.tuntas()
    }
    benda.forEach((o, k) => { o.layers.mask = lapis[k]! })
    this.cam.layers.mask = kamera
    this.bayang.semua(); this.pasca.ulangi()
    // the three shadow maps come one with each picture
    for (let k = 0; k < 3; k++) { kini(`lengkap ${k + 1}`, i++ / (grup.size + 3)); this.gambar(0.016); await this.tuntas() }
    this.pasca.ulangi()
  }
  /** Hitung keterbukaan langit setelah gedung, halaman dan pohon berdiri; rincian kecil tak diikutkan. `jeda`: bertahap, ditunggu di antaranya. */
  async bukaLangit(jeda: ((bagian: number) => Promise<void>) | null = null) {
    const lantai = this.tanah
    const dek = this.lantaiTinggi.map((d) => ({ ...d, x0: Math.min(...d.ring.map((p) => p[0])), x1: Math.max(...d.ring.map((p) => p[0])), y0: Math.min(...d.ring.map((p) => p[1])), y1: Math.max(...d.ring.map((p) => p[1])) }))
    const dekDi = (x: number, y: number) => { let q: Panggung | null = null; for (const d of dek) if (x > d.x0 && x < d.x1 && y > d.y0 && y < d.y1 && (q === null || d.z > q.z) && inside(x, y, d.ring)) q = d; return q }
    const t = new Terbuka(this.gl, this.tahap, (x, y) => (x > -17 && x < 9 && y > 282 && y < 363.5 ? lantai.tinggi(x, y, 11) : (dekDi(x, y)?.z ?? this.medan.tinggi(x, y))), this.ringkas)
    this.terbuka = t
    seragam.tWarnaTanah.value = lantai.petaWarna((x, y) => dekDi(x, y)?.w ?? null)
    const pohon = (ya: boolean) => { if (ya) this.hutan?.membayangi(2, true); else this.hutan?.selesai() }
    if (jeda) {
      this.kecilHilang()
      await t.hitungBertahap(this.scene, pohon, jeda)
      this.besarSaja(() => t.matahari(this.scene, this.langit.arah))
    } else this.besarSaja(() => { t.hitung(this.scene, pohon); t.matahari(this.scene, this.langit.arah) })
  }
  private terbuka: Terbuka | null = null
  private readonly lantaiTinggi: Array<Panggung> = []
  /** Kerjakan `f` selagi hanya benda besar dan pohon kasar yang membayangi. */
  private kecilHilang() {
    for (const { jauh, no, dekat } of this.berganti) { jauh.sembunyi[no] = 0; dekat.visible = false }
    this.hutan?.membayangi(2, true)
  }
  private besarSaja(f: () => void) {
    this.kecilHilang()
    f()
    this.hutan?.selesai()
    this.bayang.semua()
  }
  /** Lampu-lampu untuk malam hari: halaman, dinding gedung, dan jalan-jalan kota. */
  lampu: { readonly kampus: ReadonlyArray<Lampu>; readonly dinding: ReadonlyArray<Lampu>; readonly kota: ReadonlyArray<Lampu> } | null = null
  private titikLampu: Points | null = null
  /** Tumbuhkan rumput di dekat kamera, setelah tanah, gedung dan halaman terpasang. */
  rumputkan() {
    this.rumput = new Rumput(this)
  }
  /** Pasang satu kawasan halaman: benda-benda, cat jalan, air, dan mobil yang diam di sana. */
  pasangLahan(l: LahanSiap, mobil: ReadonlyArray<BentukMobil>) {
    this.bangunan(l)
    this.pasang(l.muka, this.bahan.tanah, { bayang: false, urut: URUT.tanah })
    this.pasang(l.marka, this.bahan.marka, { bayang: false, urut: URUT.marka })
    this.pasang(l.air, this.bahan.air, { bayang: false, urut: URUT.air })
    const jauh = this.pasang(l.parkir.jauh, this.bahan.padat)
    this.padatkan(jauh)
    const blok = jauh.flatMap((m) => m.blok.map((_, no) => [m, no] as const))
    l.parkir.petak.forEach((isi, i) => this.parkirkan(...blok[i]!, isi, mobil))
  }
  bentukMobil(m: MobilSiap): BentukMobil {
    return { rombongan: m.rombongan, dekat: bentuk(m.dekat), kaca: m.kaca ? bentuk(m.kaca) : null, warna: new Map() }
  }
  /**
   * Satu petak mobil: dari jauh satu jaring gabungan bentuk ringkasnya, dari dekat model lengkap tiap mobil. Bentuk
   * lengkap dipakai bersama; yang disalin untuk tiap warna hanya larik warnanya.
   */
  private parkirkan(jauh: JaringPetak, no: number, isi: ParkirSiap["petak"][number], mobil: ReadonlyArray<BentukMobil>) {
    const berwarna = (b: BentukMobil, w: number) => {
      let g = b.warna.get(w)
      if (g) return g
      const asal = b.dekat.getAttribute("warna").array, c = new Uint8Array(asal)
      for (let i = 0; i < c.length; i += 4) if (c[i] === 255 && c[i + 1] === 0 && c[i + 2] === 255) { c[i] = w >> 16; c[i + 1] = (w >> 8) & 255; c[i + 2] = w & 255 }
      g = new BufferGeometry(); g.setIndex(b.dekat.index); g.boundingSphere = b.dekat.boundingSphere
      for (const n of ["position", "normal", "uv", "bahan"]) g.setAttribute(n, b.dekat.getAttribute(n))
      g.setAttribute("warna", new BufferAttribute(c, 4, true)); b.warna.set(w, g)
      return g
    }
    const dekat = new Group(), lepas: Array<JaringLepas | Rombongan> = [], ramai = mobil[isi[0]![0]]!.rombongan
    const sejenis = new Map<string, Array<(typeof isi)[number]>>()
    if (ramai) for (const v of isi) { const k = `${v[0]},${v[1]}`, l = sejenis.get(k); if (l) l.push(v); else sejenis.set(k, [v]) }
    if (ramai) for (const l of sejenis.values()) {
      const o = new Rombongan(berwarna(mobil[l[0]![0]]!, l[0]![1]), this.bahan.padat, this.tahap, l.map(([, , x, y, z, h]) => new Matrix4().makeRotationY(h).setPosition(x, z, -y)))
      o.castShadow = o.receiveShadow = true; o.renderOrder = URUT.gedung
      dekat.add(o); lepas.push(o)
    } else for (const [m, w, x, y, z, h] of isi) {
      const b = mobil[m]!, badan = new JaringLepas(berwarna(b, w), this.bahan.padat, this.tahap), lembar = [badan]
      badan.castShadow = badan.receiveShadow = true; badan.renderOrder = URUT.gedung
      if (b.kaca) { const c = new JaringLepas(b.kaca, this.bahan.bening, this.tahap); c.receiveShadow = true; c.renderOrder = URUT.bening; lembar.push(c) }
      for (const o of lembar) { o.matrix.makeRotationY(h).setPosition(x, z, -y); o.letakkan(); dekat.add(o); lepas.push(o) }
    }
    dekat.matrixAutoUpdate = false; dekat.visible = false; this.scene.add(dekat); dekat.updateMatrixWorld(true)
    this.berganti.push({ jauh, no, dekat, lepas, r: 44 })
  }
  /** Kartu daun yang diam di tempatnya (tanaman di gedung, pagar hidup): dua lintasan seperti pohon. */
  private pasangDaun(l: ReadonlyArray<Kemasan>) {
    for (const a of this.pasang(l, this.daun.awal, { bayang: false, terima: false, urut: URUT.daunAwal, meleset: 1.5 })) {
      const m = new JaringPetak(a.geometry, this.daun.bahan, this.tahap, { saudara: a, petakan: a.petakan, blok: a.blok })
      m.receiveShadow = m.castShadow = true; m.renderOrder = URUT.daun; m.customDepthMaterial = this.daun.dalam
      this.scene.add(m)
    }
  }

  /** Perangkat yang memorinya sedikit: tiap jaring langsung dikirim ke kartu grafis, supaya salinannya di sini bisa dibuang. */
  ringkas = false
  private pengirim: { readonly adegan: Scene; readonly jaring: Mesh; readonly rt: WebGLRenderTarget; readonly kam: PerspectiveCamera } | null = null
  private kirim(g: BufferGeometry) {
    const p = (this.pengirim ??= { adegan: new Scene(), jaring: new Mesh(g, new MeshBasicMaterial()), rt: new WebGLRenderTarget(1, 1, { depthBuffer: false }), kam: new PerspectiveCamera() }), { start, count } = g.drawRange, lama = this.gl.getRenderTarget()
    p.jaring.geometry = g; p.jaring.frustumCulled = false; p.adegan.add(p.jaring)
    g.setDrawRange(0, 3)
    this.gl.setRenderTarget(p.rt); this.gl.render(p.adegan, p.kam); this.gl.setRenderTarget(lama)
    g.setDrawRange(start, count)
  }
  /** Jaring-jaring diam, dipecah menjadi ruas-ruas yang digambar seperlunya. `jauh`: jarak terjauh ia digambar (m). */
  pasang(l: ReadonlyArray<Kemasan>, bahan: MeshStandardMaterial, opsi: { bayang?: boolean; terima?: boolean; urut?: number; jauh?: number; meleset?: number } = {}): Array<JaringPetak> {
    return l.map((j) => {
      const m = new JaringPetak(bentukKemasan(j), bahan, this.tahap, { petakan: j.petakan, blok: j.blok, ...(opsi.jauh === undefined ? {} : { jauh: opsi.jauh }), ...(opsi.meleset === undefined ? {} : { meleset: opsi.meleset }) })
      m.castShadow = opsi.bayang ?? true
      m.receiveShadow = opsi.terima ?? true
      m.renderOrder = opsi.urut ?? URUT.gedung
      this.scene.add(m)
      this.petak.push(m.ringankan(this.gl))
      if (this.ringkas) this.kirim(m.geometry)
      return m
    })
  }

  suasana(s: Suasana) {
    this.waktu = s
    this.pasca.ulangi()
    // a picture half done belongs to the mood before
    this.separuh = this.langsung = -1
    const r = suasana[s]
    this.scene.environment = this.langit.atur(s)
    if (!this.langit.langit.parent) this.scene.add(this.langit.langit)
    this.scene.environmentIntensity = s === "malam" ? 1.9 : 1
    if (s === "malam" && !this.titikLampu && this.lampu) this.scene.add((this.titikLampu = pasangLampu(this.gl, this.medan, this.lampu.kampus, this.lampu.dinding, this.lampu.kota)))
    if (this.titikLampu) this.titikLampu.visible = s === "malam"
    this.bayang.atur(this.langit.arah, this.langit.warnaMatahari, this.langit.kuat)
    seragam.uMalam.value = s === "malam" ? 1 : 0
    seragam.uMatahari.value.copy(this.langit.arah)
    seragam.uPantul.value.copy(this.langit.warnaMatahari).multiplyScalar(this.langit.kuat * Math.max(0, this.langit.arah.y) * 0.04).multiply(new Color(1.02, 1, 0.95))
    // what falls on level ground, for the light that comes back up from it; the last one is what the sky map already holds
    const siang = s === "malam" ? 0 : 1, surya = siang * this.langit.kuat * Math.max(0, this.langit.arah.y)
    seragam.uTanahLangit.value.copy(this.langit.datar).multiplyScalar(siang); seragam.uTanahSurya.value.copy(this.langit.warnaMatahari).multiplyScalar(surya); seragam.uTanahPeta.value.setRGB(0.17, 0.165, 0.115).multiplyScalar(siang * (1 + surya))
    const t = this.terbuka
    if (t && s !== "malam") this.besarSaja(() => t.matahari(this.scene, this.langit.arah))
    this.pasca.pajanan = r.pajanan
    this.pasca.kunci = r.kunci
    this.pasca.malam = s === "malam" ? 1 : 0
    this.pasca.putih.copy(this.langit.putih)
    this.pasca.warnaKabut.copy(this.langit.kaki)
    this.pasca.warnaMatahari.copy(this.langit.warnaMatahari).multiplyScalar(s === "malam" ? 0 : this.langit.kuat)
    this.pasca.arahMatahari.copy(this.langit.arah)
  }

  /** Ukuran kanvas di halaman (piksel CSS). */
  ukuran(w: number, h: number) {
    const s = this.mutu.skala, r = this.mutu.rasio * this.lentur, W = Math.max(8, Math.round(w * s)), H = Math.max(8, Math.round(h * s))
    this.pasca.ukuran(Math.max(8, Math.round(W * r)), Math.max(8, Math.round(H * r)), W, H)
    // the pictures gathered so far are gone: the next one has to be a whole one
    this.separuh = this.langsung = -1
    seragam.uRasio.value = r; seragam.uBias.value = Math.log2(r) - 0.4
    if (W === this.w && H === this.h) return
    this.w = W; this.h = H
    this.gl.setPixelRatio(1)
    this.gl.setSize(W, H, false)
    this.cam.aspect = W / H
    this.cam.updateProjectionMatrix()
  }

  /**
   * Satu detak layar. Kamera yang diam digambar langsung. Selagi ia bergerak, tiap gambar penuh dikerjakan dalam dua
   * sampai empat detak (yang menutupi dulu, sisanya belakangan), dan layarnya menampilkan sikap dua sampai enam detak yang
   * lalu: gambar penuhnya sendiri, atau yang disusun dari gambar penuh sebelum dan sesudahnya. Bebannya terbagi rata.
   */
  bingkai(dt: number, bergerak: boolean) {
    if (bergerak) this.gerakAkhir = this.nomor
    if (this.sela && this.nomor - this.gerakAkhir < Math.max(6, 2 * this.bagi) && this.langsung >= 0) this.detak(dt); else this.gambar(dt)
  }
  /** Gambar penuhnya baru saja jadi: detak terakhirnya yang paling ringan. */
  get longgar() { return this.separuh < 0 }
  private catat(): number {
    const n = this.nomor++, s = this.sikap[n % 8]!
    this.cam.updateMatrixWorld()
    s.proyeksi.copy(this.cam.projectionMatrix); s.dunia.copy(this.cam.matrixWorld)
    return n
  }
  private detak(dt: number) {
    const n = this.catat(), awal = this.langsung === n - 1
    this.dtPenuh += dt
    if (awal) this.separuh = -1
    const lanjut = this.separuh >= 0
    if (lanjut) {
      this.potret.layers.mask = 2 << this.bagian
      this.pasca.lukis(this.scene, this.potret, false)
      if (++this.bagian === this.bagi) {
        this.pasca.olah(this.potret, this.separuh, (d) => this.pandang.selesai(this.potret, d))
        this.separuh = -1
      }
    }
    // late enough that a finished picture lies on either side: one guessed ahead shows jagged edges round whatever is near
    const i = Math.max(n - 2 * this.bagi + 2, this.langsung), s = this.sikap[i % 8]!, t = this.tampak
    t.projectionMatrix.copy(s.proyeksi); t.projectionMatrixInverse.copy(s.proyeksi).invert()
    t.matrixWorld.copy(s.dunia); t.matrixWorldInverse.copy(s.dunia).invert(); t.position.setFromMatrixPosition(s.dunia)
    this.pasca.sela(this.vp.multiplyMatrices(t.projectionMatrix, t.matrixWorldInverse), i)
    if (lanjut) return
    this.bagi = this.daur; this.bagian = 1
    this.susun(this.dtPenuh)
    this.dtPenuh = 0
    this.potret.copy(this.cam, false); this.potret.matrixAutoUpdate = this.potret.matrixWorldAutoUpdate = false
    // layer 0 stays on for all of them: the cameras that take the sky and the view from above see nothing else
    this.scene.traverseVisible((o) => { if ("isMesh" in o || "isPoints" in o || "isLine" in o) o.layers.mask = 1 | (2 << this.bagianDari(o)) })
    this.potret.layers.mask = 2
    this.pasca.mulai(this.potret)
    this.pasca.lukis(this.scene, this.potret, true)
    this.tahap.selesai()
    this.hutan?.selesai()
    this.separuh = n
  }
  private readonly vp = new Matrix4()
  /** Di bagian ke berapa benda ini digambar. Dalam tiga bagian, sebagian pohon ikut gedungnya supaya bebannya rata. */
  private bagianDari(o: Object3D): number {
    const r = o.renderOrder
    if (this.bagi === 2) return r <= URUT.daunAwal ? 0 : 1
    // in four, the first also has the scene to prepare: half the buildings are enough for it
    if (this.bagi === 4) return r === URUT.gedung ? o.id % 2 : r === URUT.daunAwal ? 1 + (o.id % 2) : r === URUT.daun ? 2 : 3
    return r === URUT.gedung || (r === URUT.daunAwal && o.id % 3 === 0) ? 0 : r <= URUT.daun ? 1 : 2
  }

  /** Gambar satu bingkai penuh langsung ke layar. */
  gambar(dt: number) {
    this.langsung = this.catat()
    this.separuh = -1
    this.susun(dt + this.dtPenuh)
    this.dtPenuh = 0
    this.tampak.copy(this.cam, false); this.tampak.matrixAutoUpdate = this.tampak.matrixWorldAutoUpdate = false
    this.pasca.gambar(this.scene, this.cam, this.langsung, (d) => this.pandang.selesai(this.cam, d))
    this.tahap.selesai()
    this.hutan?.selesai()
  }

  /** Siapkan adegannya untuk kamera yang sekarang: waktu, yang tampak, bayangan, dan suasana gambarnya. */
  private susun(dt: number) {
    seragam.uWaktu.value += dt * this.hidup
    seragam.uAcak.value = (seragam.uAcak.value + 1) % 64
    seragam.uPiksel.value = 2 / (this.cam.projectionMatrix.elements[5]! * this.h)
    this.langit.gerak(dt * this.hidup)
    this.langit.langit.position.copy(this.cam.position)
    this.langit.langit.updateMatrixWorld()
    this.gl.info.reset()
    this.cam.updateMatrixWorld()
    if (this.pandang.mulai(this.cam, this.h)) {
      for (const { jauh, no, dekat, lepas, r } of this.berganti) {
        const [x, y, z, R] = jauh.blok[no]!.bola, p = this.cam.position
        dekat.visible = Math.hypot(x - p.x, y - p.y, z - p.z) - R < r; jauh.sembunyi[no] = dekat.visible ? 1 : 0
        if (dekat.visible) for (const o of lepas) o.pilih(this.pandang)
      }
      for (const p of this.petak) p.pilih(this.pandang)
      this.hutan?.perbarui(this.pandang)
    }
    this.rumput?.perbarui(this.cam)
    this.gl.shadowMap.needsUpdate = this.bayang.perbarui(this.fokus, this.jari)
    // from the air a camera is set for contrast; at eye level for detail in the shade
    const r = suasana[this.waktu], p = this.cam.position, naik = Math.min(1, Math.max(0, (p.y - this.medan.tinggi(p.x, -p.z) - 8) / 110)), f = naik * naik * (3 - 2 * naik)
    this.pasca.rasa.set(r.rasa[0] * (1 + 0.2 * f), r.rasa[1] + 0.03 * f)
    this.pasca.kabut = r.kabut * (1 + 0.6 * f)
    this.pasca.berkas = r.berkas * (1 - f)
    this.pasca.angkat = r.angkat * (1 - 0.6 * f)
    this.pasca.matahari = this.bayang
    // and at night a camera held above the city is left open longer
    this.pasca.pajanan = r.pajanan * (this.waktu === "malam" ? 1 + 1.1 * f : 1)
    if (this.titikLampu?.visible) (this.titikLampu.material as ShaderMaterial).uniforms["uTinggi"]!.value = this.h
  }
}

export { Color }
