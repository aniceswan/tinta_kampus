/**
 * Rumput di dekat kamera: helai-helai sungguhan di atas tanah berlapis rumput, semak rumput liar di tanah yang tak
 * dipangkas, dan daun kering yang gugur di bawah pohon. Letaknya dihitung di kartu grafis: petak helai yang sama selalu
 * mengikuti pengamat, tetapi tiap helai tetap di tempatnya di peta.
 */
import {
  DataTexture, DoubleSide, FloatType, InstancedBufferAttribute, InstancedBufferGeometry, BufferAttribute, LinearFilter, Mesh, NearestFilter, NoBlending, OrthographicCamera, RedFormat, RGBAFormat,
  Scene, ShaderMaterial, UnsignedByteType, Vector2, Vector3, WebGLRenderTarget, type MeshStandardMaterial, type PerspectiveCamera
} from "three"
import { seeded } from "../geo.ts"
import { bahanRumput, GLSL_MEDAN, seragam, type JenisRumput } from "./bahan.ts"
import { BUKA } from "./kemas.ts"
import { B } from "./lapis.ts"
import { KISI, type Medan } from "./medan.ts"
import type { Mesin } from "./mesin.ts"

/** Ukuran satu piksel peta lapis (m). */
const S = 0.3

/** Tinggi tanah sebagai tekstur: nilai kisinya persis seperti jaring tanah. */
export function teksturMedan(m: Medan): DataTexture {
  const t = new DataTexture(Float32Array.from(m.dekat), KISI.nx, KISI.ny, RedFormat, FloatType)
  t.minFilter = t.magFilter = NearestFilter
  t.needsUpdate = true
  return t
}

/**
 * Peta lapis tanah dari atas: R rumput, G tanah berserasah atau gundul, B tinggi di atas medan (0…2 m), A 1 bila tanahnya
 * terbuka. Yang tertutup bangunan dan benda besar kosong.
 */
function petaLapis(mesin: Mesin): DataTexture {
  const gl = mesin.gl, w = Math.round((KISI.x1 - KISI.x0) / S), h = Math.round((KISI.y1 - KISI.y0) / S), n = 2
  const hasil = new DataTexture(null, w, h, RGBAFormat, UnsignedByteType)
  hasil.minFilter = hasil.magFilter = LinearFilter; hasil.generateMipmaps = false
  hasil.source.dataReady = false; hasil.needsUpdate = true
  gl.initTexture(hasil)
  const uBagian = { value: new Vector2() }, balik = gl.capabilities.reversedDepthBuffer
  const buat = (tutup: boolean) => new ShaderMaterial({
    side: DoubleSide, blending: NoBlending, uniforms: { tMedan: seragam.tMedan, uBagian },
    vertexShader: /* glsl */ `
	${BUKA}
	attribute vec4 bahan; uniform vec2 uBagian; varying vec3 vP; flat varying float vL;
	void main() {
		vec4 w = modelMatrix * vec4( bukaTitik( position ), 1.0 );
		vP = w.xyz; vL = bahan.x;
		vec2 q = ( vec2( w.x, w.z ) - vec2( ${KISI.x0.toFixed(1)}, ${(-KISI.y1).toFixed(1)} ) ) / vec2( ${(KISI.x1 - KISI.x0).toFixed(1)}, ${(KISI.y1 - KISI.y0).toFixed(1)} );
		q = q * ${n}.0 - uBagian;
		float t = ( w.y + ${tutup ? "60.03" : "60.0"} ) / 300.0;
		gl_Position = vec4( q * 2.0 - 1.0, ${balik ? "t" : "1.0 - 2.0 * t"}, 1.0 );
	}`,
    fragmentShader: /* glsl */ `
	varying vec3 vP; flat varying float vL;
	${GLSL_MEDAN}
	void main() {
		${tutup ? "gl_FragColor = vec4( 0.0 );" : /* glsl */ `
		float n = vP.y - tinggiMedan( vP.xz ), l = floor( vL + 0.5 );
		gl_FragColor = vec4( l == ${B.rumput}.0 ? 1.0 : l == ${B.rumputtipis}.0 ? 0.8 : 0.0, l == ${B.serasah}.0 || l == ${B.tanah}.0 ? 1.0 : 0.0, clamp( n * 0.5, 0.0, 1.0 ), n > - 0.3 && n < 2.0 ? 1.0 : 0.0 );
		if ( gl_FragColor.a < 0.5 ) gl_FragColor = vec4( 0.0 );`}
	}`
  })
  const buka = buat(false), tutup = buat(true), adegan = new Scene(), b = mesin.bahan
  mesin.scene.traverse((o) => {
    if (!(o instanceof Mesh) || "isInstancedMesh" in o || o.geometry.getAttribute("bahan") === undefined) return
    const m = o.material as MeshStandardMaterial, pakai = m === b.tanah ? buka : m === b.padat || m === b.kaca || m === b.marka || m === b.air ? tutup : null
    if (!pakai || (pakai === tutup && !o.castShadow && m === b.padat)) return
    const s = new Mesh(o.geometry, pakai)
    s.frustumCulled = false; s.matrixAutoUpdate = false; s.matrixWorldAutoUpdate = false; s.matrixWorld.copy(o.matrixWorld)
    adegan.add(s)
  })
  const t = new WebGLRenderTarget(w / n, h / n, { minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: true, generateMipmaps: false }), cam = new OrthographicCamera(), ke = new Vector2()
  const jernih = gl.getClearAlpha()
  gl.setClearColor(0, 0)
  for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
    uBagian.value.set(i, j)
    gl.setRenderTarget(t); gl.clear(); gl.render(adegan, cam)
    gl.copyTextureToTexture(t.texture, hasil, null, ke.set((i * w) / n, (j * h) / n))
  }
  gl.setRenderTarget(null); gl.setClearColor(0, jernih)
  t.dispose(); buka.dispose(); tutup.dispose()
  return hasil
}

interface Ring {
  readonly mesh: Mesh
  /** Sisi petak yang berulang (m). */
  readonly sisi: number
  readonly pusat: Vector2
}

/** Rumpun berisi `n` helai dalam lingkaran berjari-jari r; `ruas`: berapa bagian tiap helainya. */
function rumpun(n: number, r: number, ruas: number, acak: () => number) {
  const pos: Array<number> = [], bilah: Array<number> = [], idx: Array<number> = []
  for (let i = 0; i < n; i++) {
    const a = i * 2.39996, q = r * Math.sqrt((i + 0.5) / n), x = Math.cos(a) * q + (acak() - 0.5) * r * 0.3, y = Math.sin(a) * q + (acak() - 0.5) * r * 0.3, arah = acak() * Math.PI * 2, u = acak(), o = pos.length / 3
    for (let k = 0; k < ruas; k++) for (const s of [-1, 1]) { pos.push(s * (1 - 0.22 * (k / ruas) ** 2), k / ruas, 0); bilah.push(x, y, arah, u) }
    pos.push(0, 1, 0); bilah.push(x, y, arah, u)
    for (let k = 0; k < ruas; k++) { const p = o + k * 2; if (k + 1 < ruas) idx.push(p, p + 1, p + 3, p, p + 3, p + 2); else idx.push(p, p + 1, p + 2) }
  }
  return { pos, bilah, idx }
}

/** Daun gugur: selembar daun terlipat di tulangnya; position.x sepanjang daun, y melintang, z tinggi lengkungnya. */
function lembar() {
  const pos = [-1, 0, 0.35, -0.45, 0.4, 0.75, -0.45, 0, 0.05, -0.45, -0.4, 0.75, 0.3, 0.44, 0.7, 0.3, 0, 0, 0.3, -0.44, 0.7, 1, 0, 0.5]
  return { pos, bilah: pos.flatMap((_, i) => (i % 3 ? [] : [0, 0, 0, 0])), idx: [0, 2, 1, 0, 3, 2, 1, 2, 5, 1, 5, 4, 2, 3, 6, 2, 6, 5, 4, 5, 7, 5, 6, 7] }
}

export class Rumput {
  private readonly cincin: Array<Ring> = []
  private readonly mesin: Mesin
  private readonly maju = new Vector3()
  /** Peta lapis tanah dari atas (petaLapis). */
  readonly lapis: DataTexture

  constructor(mesin: Mesin) {
    this.mesin = mesin
    this.lapis = petaLapis(mesin)
    const lapis = { value: this.lapis }, acak = seeded(61)
    const tambah = (jenis: JenisRumput, g: { pos: Array<number>; bilah: Array<number>; idx: Array<number> }, sisi: number, padat: number, r0: number) => {
      const n = Math.round(Math.sqrt(sisi * sisi * padat)), geo = new InstancedBufferGeometry(), letak = new Float32Array(n * n * 4)
      // one clump per cell of a jittered grid: even cover without rows
      for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) letak.set([((i + 0.08 + acak() * 0.84) / n) * sisi, ((j + 0.08 + acak() * 0.84) / n) * sisi, acak() * Math.PI * 2, acak()], (j * n + i) * 4)
      geo.setAttribute("position", new BufferAttribute(new Float32Array(g.pos), 3)); geo.setAttribute("aBilah", new BufferAttribute(new Float32Array(g.bilah), 4))
      // computed in the shader; without the attribute three.js would shade every triangle flat
      geo.setAttribute("normal", new BufferAttribute(new Float32Array(g.pos.length), 3))
      geo.setAttribute("aLetak", new InstancedBufferAttribute(letak, 4)); geo.setIndex(g.idx); geo.instanceCount = n * n
      const pusat = new Vector2(), m = new Mesh(geo, bahanRumput(jenis, { tLapis: lapis, uPusat: { value: pusat }, uPetak: { value: sisi }, uDalam: { value: r0 } }))
      m.frustumCulled = false; m.matrixAutoUpdate = false; m.castShadow = false; m.receiveShadow = true; m.renderOrder = 1
      m.visible = false
      mesin.scene.add(m)
      this.cincin.push({ mesh: m, sisi, pusat })
    }
    tambah("bilah", rumpun(16, 0.108, 2, acak), 13, 76, 0)
    tambah("jauh", rumpun(9, 0.24, 1, acak), 44, 13, 4.4)
    tambah("liar", rumpun(18, 0.2, 3, acak), 36, 4.6, 0)
    tambah("gugur", lembar(), 34, 9, 0)
  }

  /** Geser petak-petaknya ke depan pengamat; dari udara tak digambar. */
  perbarui(cam: PerspectiveCamera) {
    const p = cam.position, t = p.y - this.mesin.medan.tinggi(p.x, -p.z)
    cam.getWorldDirection(this.maju)
    for (const { mesh, sisi, pusat } of this.cincin) {
      mesh.visible = t < Math.min(16, sisi * 0.62)
      pusat.set(p.x + this.maju.x * sisi * 0.36, p.z + this.maju.z * sisi * 0.36)
    }
  }
}
