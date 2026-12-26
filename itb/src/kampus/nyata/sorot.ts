/**
 * Garis tepi di sekeliling siluet gedung yang sedang dipilih: bentuk gedungnya digambar polos ke sebuah topeng, lalu tepi
 * topeng itu ditarik sebagai garis tajam dengan pendar tipis di atas gambar akhir. Tampak juga di balik pohon.
 */
import {
  BufferAttribute, BufferGeometry, DoubleSide, Float32BufferAttribute, LinearFilter, Mesh, MeshBasicMaterial, NormalBlending, OrthographicCamera, RedFormat, Scene, ShaderMaterial, ShapeUtils,
  UnsignedByteType, Vector2, WebGLRenderTarget, type PerspectiveCamera, type WebGLRenderer
} from "three"
import type { Building } from "../campus.ts"
import type { Medan } from "./medan.ts"
import { letakkan } from "./petak.ts"

export class Sorot {
  private readonly gl: WebGLRenderer
  private readonly medan: Medan
  private readonly adegan = new Scene()
  private readonly bentuk = new Mesh(new BufferGeometry(), new MeshBasicMaterial({ color: 0xffffff, side: DoubleSide, depthTest: false, depthWrite: false, toneMapped: false }))
  private readonly layar: Mesh<BufferGeometry, ShaderMaterial>
  private readonly datar = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private topeng: WebGLRenderTarget | null = null
  private kuat = 0
  private ada = false
  /** Bentuk buatan sendiri dibuang saat diganti; milik mesin tidak. */
  private milikku = true

  constructor(gl: WebGLRenderer, medan: Medan) {
    this.gl = gl; this.medan = medan
    this.bentuk.frustumCulled = false; this.bentuk.matrixAutoUpdate = false
    this.adegan.add(this.bentuk)
    const g = new BufferGeometry()
    g.setAttribute("position", new Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3)); g.setAttribute("uv", new Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2))
    this.layar = new Mesh(g, new ShaderMaterial({
      vertexShader: `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`,
      fragmentShader: /* glsl */ `
	uniform sampler2D tTopeng; uniform vec2 uPiksel; uniform float uKuat; uniform float uTebal; varying vec2 vUv;
	void main() {
		float dalam = texture2D( tTopeng, vUv ).r, garis = 0.0, pendar = 0.0;
		for ( int i = 0; i < 12; i ++ ) {
			vec2 a = vec2( cos( float( i ) * 0.5235988 ), sin( float( i ) * 0.5235988 ) ) * uPiksel;
			garis = max( garis, texture2D( tTopeng, vUv + a * uTebal ).r );
			pendar += texture2D( tTopeng, vUv + a * uTebal * 3.2 ).r + texture2D( tTopeng, vUv + a * uTebal * 6.4 ).r;
		}
		float luar = 1.0 - dalam, k = max( garis * luar, pendar / 24.0 * luar * 0.5 ) + dalam * 0.07;
		if ( k < 0.004 ) discard;
		gl_FragColor = vec4( mix( vec3( 1.0, 0.62, 0.20 ), vec3( 1.0, 0.76, 0.42 ), garis * luar ), k * uKuat );
	}`,
      uniforms: { tTopeng: { value: null }, uPiksel: { value: new Vector2() }, uKuat: { value: 0 }, uTebal: { value: 2 } }, transparent: true, depthTest: false, depthWrite: false, blending: NormalBlending, toneMapped: false
    }))
    this.layar.frustumCulled = false
  }

  /** `kulit`: bentuk gedungnya di adegan; tanpa itu tapaknya ditegakkan setinggi `tinggi` meter. */
  pilih(b: Building | null, kulit: BufferGeometry | undefined, tinggi: number) {
    this.ada = b !== null
    if (!b) return
    if (this.milikku) this.bentuk.geometry.dispose()
    this.milikku = kulit === undefined
    this.bentuk.geometry = kulit ?? this.balok(b, tinggi)
    this.bentuk.matrix.copy(letakkan(this.bentuk.geometry)); this.bentuk.matrixWorldNeedsUpdate = true
    this.kuat = 0
  }
  private balok(b: Building, tinggi: number): BufferGeometry {
    const f = b.footprint, z = this.medan.tinggi(b.centre[0], b.centre[1]), pos: Array<number> = [], idx: Array<number> = [], n = f.length
    for (const h of [z - 1.5, z + tinggi]) for (const [x, y] of f) pos.push(x, h, -y)
    for (let i = 0; i < n; i++) { const j = (i + 1) % n; idx.push(i, j, n + j, i, n + j, n + i) }
    for (const t of ShapeUtils.triangulateShape(f.map(([x, y]) => new Vector2(x, y)), [])) idx.push(...t.map((i) => n + i))
    const g = new BufferGeometry()
    g.setAttribute("position", new BufferAttribute(new Float32Array(pos), 3)); g.setIndex(idx)
    return g
  }

  /** Gambar garis tepinya di atas gambar yang sudah jadi. */
  gambar(cam: PerspectiveCamera, dt: number, tampak: boolean) {
    this.kuat += ((this.ada && tampak ? 1 : 0) - this.kuat) * (1 - Math.exp(-9 * dt))
    if (this.kuat < 0.01) return
    const gl = this.gl, { width: w, height: h } = gl.domElement, u = this.layar.material.uniforms
    if (this.topeng?.width !== w || this.topeng.height !== h) {
      this.topeng?.dispose()
      this.topeng = new WebGLRenderTarget(w, h, { type: UnsignedByteType, format: RedFormat, depthBuffer: false, generateMipmaps: false, minFilter: LinearFilter, magFilter: LinearFilter, samples: 4 })
    }
    gl.setRenderTarget(this.topeng)
    gl.render(this.adegan, cam)
    u["tTopeng"]!.value = this.topeng.texture; u["uPiksel"]!.value.set(1 / w, 1 / h); u["uKuat"]!.value = this.kuat; u["uTebal"]!.value = Math.max(1.4, h / 520)
    gl.setRenderTarget(null)
    const otomatis = gl.autoClear
    gl.autoClear = false
    gl.render(this.layar, this.datar)
    gl.autoClear = otomatis
  }
}
