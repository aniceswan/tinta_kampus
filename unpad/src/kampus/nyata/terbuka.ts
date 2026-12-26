/**
 * Keterbukaan langit: berapa bagian langit yang terlihat dari tiap titik kampus. Saat memuat, seluruh kampus digambar
 * kedalamannya dari puluhan arah langit; tiap titik peta (1 m) pada empat ketinggian, dan di permukaan teratasnya (atap
 * atau tajuk), menghitung arah mana yang tak terhalang. Hasilnya meneduhkan kolong pohon, lorong, dan Sunken Court.
 * Dengan cara yang sama, tiap kali suasana berganti, dicatat tanah dan atap mana yang kena matahari: hanya itu yang
 * memantulkan cahaya ke bawah teritis dan ke dinding di dekatnya.
 */
import {
  AddEquation, CustomBlending, DataTexture, DataUtils, DirectionalLight, GLSL3, HalfFloatType, LinearFilter, Matrix4, Mesh, NoBlending, Object3D, OneFactor, OrthographicCamera,
  BufferGeometry, Float32BufferAttribute, MeshBasicMaterial, PerspectiveCamera, RedFormat, RGBAFormat, Scene, ShaderMaterial, UnsignedByteType, Vector3, Vector4, WebGLRenderTarget, type WebGLRenderer
} from "three"
import { seragam } from "./bahan.ts"
import { KISI } from "./medan.ts"
import type { Tahap } from "./petak.ts"

const W = KISI.x1 - KISI.x0, H = KISI.y1 - KISI.y0
/** Ukuran kisi tinggi tanah (m). */
const S = 1.5

const VERTEKS = /* glsl */ `
	out vec2 vUv;
	void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`
const LIHAT = /* glsl */ `
	precision highp float; precision highp sampler2DShadow;
	uniform sampler2D tMuka; uniform sampler2DShadow tPeta; uniform mat4 uM; uniform vec4 uKotak; uniform vec3 uArah;
	in vec2 vUv;
	float lihat( vec3 p ) { vec4 q = uM * vec4( p + uArah * 0.45, 1.0 ); return texture( tPeta, q.xyz ); }`

export class Terbuka {
  private readonly gl: WebGLRenderer
  private readonly lampu = new DirectionalLight(0xffffff, 0)
  private readonly cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private readonly mata = new PerspectiveCamera()
  private readonly mesh: Mesh<BufferGeometry, ShaderMaterial>
  /** RGBA: langit yang terlihat 0, 3, 9 dan 21 m di atas tanah; lampiran kedua: di permukaan teratas. */
  private readonly jumlah: WebGLRenderTarget
  /** R tinggi tanah (m), G tinggi permukaan teratas di atasnya, B sama tanpa pohon. */
  private readonly muka: WebGLRenderTarget
  private readonly keras: WebGLRenderTarget
  /** Bagian tanah yang kena matahari dalam 3,5 m (R) dan 14 m (G) dari tiap titik; B dan A: hal yang sama di permukaan teratas. */
  private readonly cerah: WebGLRenderTarget
  private readonly mCerah: ShaderMaterial
  private readonly tanah: DataTexture
  private readonly mPuncak: ShaderMaterial
  private readonly mTambah: ShaderMaterial
  private readonly kotak = new Vector4(KISI.x0, -KISI.y1, W, H)
  private readonly tahap: Tahap

  constructor(gl: WebGLRenderer, tahap: Tahap, tinggi: (x: number, y: number) => number, ringkas = false) {
    this.gl = gl; this.tahap = tahap
    const w = W / S, h = H / S, d = new Uint16Array(w * h)
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) d[j * w + i] = DataUtils.toHalfFloat(tinggi(KISI.x0 + (i + 0.5) * S, KISI.y1 - (j + 0.5) * S))
    this.tanah = new DataTexture(d, w, h, RedFormat, HalfFloatType)
    this.tanah.minFilter = this.tanah.magFilter = LinearFilter; this.tanah.needsUpdate = true
    const k = ringkas ? 0.5 : 1, rt = { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false, generateMipmaps: false } as const
    this.jumlah = new WebGLRenderTarget(W * k, H * k, { ...rt, count: 2 }); this.muka = new WebGLRenderTarget(W * k, H * k, rt); this.keras = new WebGLRenderTarget(W * k, H * k, rt)
    this.cerah = new WebGLRenderTarget(Math.round(W / 2), Math.round(H / 2), { ...rt, type: UnsignedByteType })
    const l = this.lampu
    l.castShadow = true; l.target = new Object3D()
    l.shadow.mapSize.set(2048, 2048); l.shadow.bias = 0; l.shadow.normalBias = 0
    const u = { tMuka: { value: null }, tKeras: { value: null }, tPeta: { value: null }, uM: { value: new Matrix4() }, uKotak: { value: this.kotak }, uArah: { value: new Vector3() } }
    this.mPuncak = new ShaderMaterial({
      glslVersion: GLSL3, depthTest: false, depthWrite: false, blending: NoBlending, uniforms: u, vertexShader: VERTEKS,
      fragmentShader: LIHAT + /* glsl */ `
	uniform sampler2D tKeras;
	out vec4 hasil;
	void main() {
		float g = texture( tMuka, vUv ).r, lo = 0.0, hi = 64.0; vec2 q = uKotak.xy + vUv * uKotak.zw;
		// straight up a point is either under something or not, so halving finds the topmost surface
		for ( int i = 0; i < 11; i ++ ) { float m = ( lo + hi ) * 0.5; if ( lihat( vec3( q.x, g + m, q.y ) ) > 0.5 ) hi = m; else lo = m; }
		hasil = vec4( g, hi < 0.1 ? 0.0 : hi, texture( tKeras, vUv ).g, 1.0 );
	}`
    })
    this.mTambah = new ShaderMaterial({
      glslVersion: GLSL3, depthTest: false, depthWrite: false, transparent: true, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor,
      uniforms: { ...u, uBobot: { value: 1 } }, vertexShader: VERTEKS,
      fragmentShader: LIHAT + /* glsl */ `
	uniform float uBobot;
	layout( location = 0 ) out vec4 tingkat; layout( location = 1 ) out vec4 atas;
	void main() {
		vec2 g = texture( tMuka, vUv ).rg, q = uKotak.xy + vUv * uKotak.zw; vec3 p = vec3( q.x, g.r + 0.2, q.y );
		tingkat = vec4( lihat( p ), lihat( p + vec3( 0.0, 2.8, 0.0 ) ), lihat( p + vec3( 0.0, 8.8, 0.0 ) ), lihat( p + vec3( 0.0, 20.8, 0.0 ) ) ) * uBobot;
		atas = vec4( lihat( p + vec3( 0.0, g.g + 0.2, 0.0 ) ), 0.0, 0.0, 0.0 ) * uBobot;
	}`
    })
    this.mCerah = new ShaderMaterial({
      glslVersion: GLSL3, depthTest: false, depthWrite: false, blending: NoBlending, uniforms: u, vertexShader: VERTEKS,
      fragmentShader: LIHAT + /* glsl */ `
	out vec4 hasil;
	void main() {
		vec4 s = vec4( 0.0 );
		for ( int i = 0; i < 24; i ++ ) {
			float r = sqrt( ( float( i ) + 0.5 ) / 24.0 ), a = float( i ) * 2.399963; vec2 o = vec2( cos( a ), sin( a ) ) * r;
			for ( int k = 0; k < 2; k ++ ) {
				vec2 q = uKotak.xy + vUv * uKotak.zw + o * ( k == 0 ? 3.5 : 14.0 ), g = texture( tMuka, ( q - uKotak.xy ) / uKotak.zw ).rg; vec3 p = vec3( q.x, g.r + 0.2, q.y );
				vec2 c = vec2( lihat( p ), lihat( p + vec3( 0.0, g.g + 0.2, 0.0 ) ) );
				if ( k == 0 ) s.xz += c; else s.yw += c;
			}
		}
		hasil = s / 24.0;
	}`
    })
    const g = new BufferGeometry()
    g.setAttribute("position", new Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)); g.setAttribute("uv", new Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2))
    this.mesh = new Mesh(g, this.mPuncak); this.mesh.frustumCulled = false
  }

  /** Peta kedalaman kampus dilihat dari arah ini. */
  private potret(scene: Scene, arah: Vector3) {
    const l = this.lampu, R = 790, c = l.shadow.camera
    l.target.position.set(0, 6, -120); l.position.copy(l.target.position).addScaledVector(arah, 900)
    l.updateMatrixWorld(); l.target.updateMatrixWorld()
    c.left = c.bottom = -R; c.right = c.top = R; c.near = 1; c.far = 1800
    c.updateProjectionMatrix()
    this.gl.shadowMap.needsUpdate = true
    this.tahap.bayangan(3, arah, l.target.position, R, 900, 0.2)
    this.gl.shadowMap.render([l], scene, this.mata)
    this.tahap.selesai()
    const u = this.mTambah.uniforms
    u["tPeta"]!.value = l.shadow.map!.depthTexture; (u["uM"]!.value as Matrix4).copy(l.shadow.matrix); (u["uArah"]!.value as Vector3).copy(arah)
  }
  private lukis(m: ShaderMaterial, ke: WebGLRenderTarget) {
    this.mesh.material = m
    this.gl.setRenderTarget(ke); this.gl.render(this.mesh, this.cam)
  }

  /** Hitung seluruhnya. Pemanggil memastikan hanya benda besar yang ikut membayangi; `pohon` menampilkan atau menyembunyikan pohonnya. */
  hitung(scene: Scene, pohon: (tampak: boolean) => void, n = 64) {
    this.dalamGambar(() => { this.awali(scene, pohon, n); for (let i = 0; i < n; i++) this.dariArah(scene, i, n); this.akhiri() })
  }
  /**
   * Yang sama, beberapa arah sekali kerja, dan `jeda` ditunggu di antaranya: kampusnya digambar 66 kali, dan mesin grafis ponsel
   * yang menerima semuanya sekaligus bisa dianggap macet lalu dimatikan perambannya.
   */
  async hitungBertahap(scene: Scene, pohon: (tampak: boolean) => void, jeda: (bagian: number) => Promise<void>, n = 64) {
    this.dalamGambar(() => this.awali(scene, pohon, n))
    await jeda(0)
    for (let i = 0; i < n; i += 4) {
      this.dalamGambar(() => { for (let k = i; k < Math.min(n, i + 4); k++) this.dariArah(scene, k, n) })
      await jeda((i + 4) / n)
    }
    this.akhiri()
  }
  /** Catat tanah dan atap yang kena matahari dari arah ini. */
  matahari(scene: Scene, arah: Vector3) {
    this.dalamGambar(() => {
      scene.updateMatrixWorld()
      this.potret(scene, arah); this.mTambah.uniforms["tMuka"]!.value = this.muka.texture; this.lukis(this.mCerah, this.cerah)
      this.lampu.shadow.map?.dispose(); this.lampu.shadow.map = null
    })
    seragam.tCerah.value = this.cerah.texture
  }
  private dalamGambar(kerja: () => void) {
    // three.js draws shadow maps only from within a render call, so the work runs as a callback of a one-pixel drawing
    const gl = this.gl, s = new Scene(), m = new Mesh(this.mesh.geometry, new MeshBasicMaterial()), t = new WebGLRenderTarget(1, 1)
    let sekali = true
    m.frustumCulled = false
    m.onBeforeRender = () => {
      if (!sekali) return
      sekali = false
      const bersih = gl.autoClear
      gl.autoClear = false; kerja(); gl.autoClear = bersih
      gl.shadowMap.needsUpdate = false; gl.setRenderTarget(t)
    }
    s.add(m)
    gl.setRenderTarget(t); gl.render(s, this.cam); gl.setRenderTarget(null)
    t.dispose()
  }
  private awali(scene: Scene, pohon: (tampak: boolean) => void, n: number) {
    const gl = this.gl, u = this.mTambah.uniforms
    scene.updateMatrixWorld()
    u["tMuka"]!.value = this.tanah
    const tegak = new Vector3(0.0001, 1, 0.0002).normalize()
    pohon(false); this.potret(scene, tegak); this.lukis(this.mPuncak, this.keras)
    pohon(true); this.potret(scene, tegak); u["tKeras"]!.value = this.keras.texture; this.lukis(this.mPuncak, this.muka); u["tKeras"]!.value = null; this.keras.dispose()
    u["tMuka"]!.value = this.muka.texture; u["uBobot"]!.value = 1 / n
    gl.setRenderTarget(this.jumlah); gl.setClearColor(0, 0); gl.clearColor()
  }
  private dariArah(scene: Scene, i: number, n: number) {
    // directions weighted by the cosine: each stands for the same share of the light on level ground
    const r = Math.sqrt((i + 0.5) / n) * 0.985, a = i * 2.399963, e = Math.sqrt(1 - r * r)
    this.potret(scene, new Vector3(Math.cos(a) * r, e, Math.sin(a) * r))
    this.lukis(this.mTambah, this.jumlah)
  }
  private akhiri() {
    this.lampu.shadow.map?.dispose(); this.lampu.shadow.map = null
    seragam.tTerbuka.value = this.jumlah.textures[0]!; seragam.tAtap.value = this.jumlah.textures[1]!; seragam.tTinggi.value = this.muka.texture
    seragam.uTerbuka.value = new Vector4(this.kotak.x, this.kotak.y, 1 / W, 1 / H)
  }
}
