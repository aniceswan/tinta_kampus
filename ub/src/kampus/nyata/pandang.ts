/**
 * Apa yang tampak dari kamera: bidang pandangnya, dan apa yang tertutup benda di depannya. Kedalaman gambar yang baru
 * selesai diperkecil jadi petak-petak (yang terjauh dan yang terdekat di tiap petak) lalu dibaca kembali tanpa menunggu
 * kartu grafis; satu dua bingkai kemudian kotak yang seluruhnya di belakang petak-petak itu tak perlu digambar.
 */
import {
  BufferGeometry, Float32BufferAttribute, Matrix4, Mesh, NearestFilter, NoBlending, OrthographicCamera, RGBAFormat, ShaderMaterial, UnsignedByteType, Vector3, WebGLRenderTarget,
  type PerspectiveCamera, type Texture, type WebGLRenderer
} from "three"

/** Banyaknya petak kedalaman (mendatar, tegak), dan petak besarnya yang empat kali lebih kasar. */
const NX = 128, NY = 72, MX = NX / 4, MY = NY / 4
/** Jarak disimpan sebagai logaritma 16 bit, dari 5 cm sampai cakrawala. */
const JARAK0 = 0.05, OKTAF = 21
/** Patokan jarak rincian: piksel per radian pada gambar 720 baris dan lensa 50°. */
export const FOKUS = 772
/** Yang pernah tampak tetap digambar selama sekian kali pemilihan, supaya celah daun yang buka tutup tak membuatnya berkedip. */
const TAHAN = 24
/** Setelah kamera diam selama ini (bingkai), pemilihan diulang sesekali saja. */
const TENANG = TAHAN + 6, SESEKALI = 12

interface Bacaan {
  readonly pbo: WebGLBuffer
  sinyal: WebGLSync | null
  readonly vp: Float64Array
  readonly mata: Vector3
  readonly maju: Vector3
  fokus: number
}

const sandi = (d: number) => (Math.log2(Math.max(d, JARAK0) / JARAK0) / OKTAF) * 65535

export class Pandang {
  /** Letak kamera bingkai ini. */
  x = 0
  y = 0
  z = 0
  /** Pengali jarak: lensa yang lebih panjang dan (setengahnya) gambar yang lebih besar membuat jarak yang sama terasa lebih dekat. */
  jauh = 1
  /** Lebar satu piksel layar pada jarak 1 m (m). */
  piksel = 0
  /** Nomor pemilihan. */
  putaran = 0
  /** Sembunyikan yang tertutup; dimatikan untuk pemeriksaan. */
  pakai = true
  /** Lima bidang batas pandangan (a, b, c, d), tanpa yang terjauh. */
  private readonly bidang = new Float64Array(20)
  private readonly lalu = new Float64Array(18)
  private diam = 0
  private readonly m = new Matrix4()
  private readonly arah = new Vector3()

  // what came back from the graphics card
  private readonly vp = new Float64Array(16)
  private readonly mata = new Vector3(NaN)
  private readonly maju = new Vector3()
  private fokus = 1
  private readonly dalam = new Uint16Array(NX * NY)
  private readonly muka = new Uint16Array(NX * NY)
  private readonly dalam4 = new Uint16Array(MX * MY)
  private readonly muka4 = new Uint16Array(MX * MY)
  private ada = false
  private geser = 0
  private putar = 0

  private readonly gl: WebGLRenderer
  private readonly rt = new WebGLRenderTarget(NX, NY, { type: UnsignedByteType, format: RGBAFormat, depthBuffer: false, generateMipmaps: false, minFilter: NearestFilter, magFilter: NearestFilter })
  private readonly kecil: Mesh<BufferGeometry, ShaderMaterial>
  private readonly datar = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private readonly bebas: Array<Bacaan> = []
  private readonly antre: Array<Bacaan> = []
  private readonly byte = new Uint8Array(NX * NY * 4)

  constructor(gl: WebGLRenderer) {
    this.gl = gl
    const g = new BufferGeometry()
    g.setAttribute("position", new Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3))
    this.kecil = new Mesh(g, new ShaderMaterial({
      depthTest: false, depthWrite: false, blending: NoBlending, toneMapped: false,
      uniforms: { tDalam: { value: null }, uDekat: { value: 0.2 }, uJauh: { value: 1000 }, uBalik: { value: gl.capabilities.reversedDepthBuffer ? 1 : 0 } },
      vertexShader: "void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }",
      fragmentShader: /* glsl */ `
	uniform highp sampler2D tDalam; uniform float uDekat; uniform float uJauh; uniform float uBalik;
	vec2 sandi( float d, float lebih ) {
		float jarak = uDekat * uJauh / ( uBalik > 0.5 ? uDekat + d * ( uJauh - uDekat ) : uJauh - d * ( uJauh - uDekat ) );
		float v = clamp( floor( log2( max( jarak, ${JARAK0} ) / ${JARAK0} ) / ${OKTAF}.0 * 65535.0 + lebih ), 0.0, 65535.0 );
		return vec2( floor( v / 256.0 ), mod( v, 256.0 ) ) / 255.0;
	}
	void main() {
		ivec2 n = textureSize( tDalam, 0 ), p = ivec2( gl_FragCoord.xy ), a = p * n / ivec2( ${NX}, ${NY} ), b = min( ( ( p + 1 ) * n + ivec2( ${NX - 1}, ${NY - 1} ) ) / ivec2( ${NX}, ${NY} ), n );
		float lo = 1.0, hi = 0.0;
		for ( int y = a.y; y < b.y; y ++ ) for ( int x = a.x; x < b.x; x ++ ) { float d = texelFetch( tDalam, ivec2( x, y ), 0 ).r; lo = min( lo, d ); hi = max( hi, d ); }
		// the farthest rounded up, the nearest rounded down
		gl_FragColor = uBalik > 0.5 ? vec4( sandi( lo, 1.0 ), sandi( hi, 0.0 ) ) : vec4( sandi( hi, 1.0 ), sandi( lo, 0.0 ) );
	}`
    }))
    this.kecil.frustumCulled = false
  }

  /** Mulai bingkai dari kamera ini; true bila yang tampak perlu dipilih ulang. */
  mulai(cam: PerspectiveCamera, tinggi: number): boolean {
    this.terima()
    const e = cam.matrixWorld.elements, f = cam.projectionMatrix.elements
    let beda = Math.abs(this.lalu[16]! - f[5]! * tinggi) > 0.5 || Math.abs(this.lalu[17]! - f[0]!) > 1e-4
    for (let i = 0; i < 16 && !beda; i++) beda = Math.abs(this.lalu[i]! - e[i]!) > (i >= 12 ? 0.002 : 0.0002)
    // after the last change let the readings settle, then look only now and then
    if (beda) this.diam = 0
    else if (++this.diam > TENANG && this.diam % SESEKALI !== 0) return false
    this.putaran++
    if (beda) { for (let i = 0; i < 16; i++) this.lalu[i] = e[i]!; this.lalu[16] = f[5]! * tinggi; this.lalu[17] = f[0]! }
    this.x = cam.position.x; this.y = cam.position.y; this.z = cam.position.z
    this.jauh = (FOKUS / (f[5]! * 360)) * Math.sqrt(720 / tinggi)
    this.piksel = 2 / (f[5]! * tinggi)
    this.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
    const q = this.m.elements, b = this.bidang
    // left, right, bottom, top and the near side, each pointing inwards
    for (let k = 0; k < 5; k++) {
      const s = k === 4 ? 0 : k & 1 ? -1 : 1, o = k < 2 ? 0 : 1
      const A = q[3]! + s * q[o]!, B = q[7]! + s * q[4 + o]!, C = q[11]! + s * q[8 + o]!, D = q[15]! + s * q[12 + o]!, l = Math.hypot(A, B, C)
      b[k * 4] = A / l; b[k * 4 + 1] = B / l; b[k * 4 + 2] = C / l; b[k * 4 + 3] = D / l
    }
    cam.getWorldDirection(this.arah)
    this.geser = this.ada ? Math.hypot(this.x - this.mata.x, this.y - this.mata.y, this.z - this.mata.z) : Infinity
    this.putar = this.ada ? this.arah.distanceTo(this.maju) : Infinity
    return true
  }

  /** Kotak ini (sebagian) di dalam pandangan? */
  dalamPandang(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): boolean {
    const b = this.bidang
    for (let k = 0; k < 20; k += 4) {
      const A = b[k]!, B = b[k + 1]!, C = b[k + 2]!
      if (A * (A > 0 ? x1 : x0) + B * (B > 0 ? y1 : y0) + C * (C > 0 ? z1 : z0) + b[k + 3]! < 0) return false
    }
    return true
  }
  /** Jarak dari kamera ke titik terdekat kotak ini (m). */
  jarak(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): number {
    const dx = Math.max(x0 - this.x, 0, this.x - x1), dy = Math.max(y0 - this.y, 0, this.y - y1), dz = Math.max(z0 - this.z, 0, this.z - z1)
    return Math.sqrt(dx * dx + dy * dy + dz * dz)
  }

  /** Kotak ini seluruhnya di belakang benda lain? Tanpa bacaan yang cocok jawabannya selalu tidak. */
  tertutup(x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): boolean {
    if (!this.pakai || !this.ada) return false
    const m = this.vp
    let u0 = Infinity, u1 = -Infinity, v0 = Infinity, v1 = -Infinity, w0 = Infinity
    for (let k = 0; k < 8; k++) {
      const x = k & 1 ? x1 : x0, y = k & 2 ? y1 : y0, z = k & 4 ? z1 : z0, w = m[3]! * x + m[7]! * y + m[11]! * z + m[15]!
      if (w < 0.3) return false
      const u = (m[0]! * x + m[4]! * y + m[8]! * z + m[12]!) / w, v = (m[1]! * x + m[5]! * y + m[9]! * z + m[13]!) / w
      if (u < u0) u0 = u
      if (u > u1) u1 = u
      if (v < v0) v0 = v
      if (v > v1) v1 = v
      if (w < w0) w0 = w
    }
    if (u1 <= -1 || u0 >= 1 || v1 <= -1 || v0 >= 1) return false
    // past the edge of that picture nothing is known; it only matters once the camera has turned
    if ((this.putar > 0.002 || this.geser > 0.05) && (u0 < -1 || u1 > 1 || v0 < -1 || v1 > 1)) return false
    const batas = sandi(w0 * 0.999 - 0.04), kasar = (u1 - u0) * NX > 20 || (v1 - v0) * NY > 20
    const nx = kasar ? MX : NX, ny = kasar ? MY : NY, D = kasar ? this.dalam4 : this.dalam, d = kasar ? this.muka4 : this.muka
    // an edge near the camera moves over what lies behind it as the camera moves: look that much wider
    let lebar = 1
    for (let ulang = 0; ; ulang++) {
      const i0 = Math.max(0, Math.floor((u0 * 0.5 + 0.5) * nx) - lebar), i1 = Math.min(nx - 1, Math.floor((u1 * 0.5 + 0.5) * nx) + lebar), j0 = Math.max(0, Math.floor((v0 * 0.5 + 0.5) * ny) - lebar), j1 = Math.min(ny - 1, Math.floor((v1 * 0.5 + 0.5) * ny) + lebar)
      let dekat = 65535
      for (let j = j0; j <= j1; j++) for (let i = i0, o = j * nx + i0; i <= i1; i++, o++) {
        if (D[o]! >= batas) return false
        if (d[o]! < dekat) dekat = d[o]!
      }
      if (this.geser < 0.002) return true
      const perlu = 1 + Math.ceil((this.fokus * 0.62 * ny * this.geser) / (JARAK0 * 2 ** ((dekat / 65535) * OKTAF)))
      if (perlu <= lebar) return true
      if (perlu > 9 || ulang > 2) return false
      lebar = perlu
    }
  }

  /** Kotak ke-i dari sebuah daftar tampak? `tahan` mengingat sampai pemilihan ke berapa tiap kotak masih dianggap tampak. */
  tampak(i: number, tahan: Uint32Array, x0: number, y0: number, z0: number, x1: number, y1: number, z1: number): boolean {
    if (!this.dalamPandang(x0, y0, z0, x1, y1, z1)) return false
    if (!this.tertutup(x0, y0, z0, x1, y1, z1)) { tahan[i] = this.putaran + TAHAN; return true }
    return tahan[i]! > this.putaran
  }

  /** Setelah gambar utama selesai: perkecil kedalamannya dan minta dikirim kembali. */
  selesai(cam: PerspectiveCamera, dalam: Texture) {
    if (!this.pakai || (this.diam > TENANG && this.diam % SESEKALI !== SESEKALI - 4) || this.antre.length > 2) return
    const c = this.gl.getContext() as WebGL2RenderingContext
    let b = this.bebas.pop()
    if (!b) {
      const pbo = c.createBuffer()
      c.bindBuffer(c.PIXEL_PACK_BUFFER, pbo); c.bufferData(c.PIXEL_PACK_BUFFER, NX * NY * 4, c.STREAM_READ)
      b = { pbo, sinyal: null, vp: new Float64Array(16), mata: new Vector3(), maju: new Vector3(), fokus: 1 }
    }
    const u = this.kecil.material.uniforms
    u["tDalam"]!.value = dalam; u["uDekat"]!.value = cam.near; u["uJauh"]!.value = cam.far
    this.gl.setRenderTarget(this.rt)
    this.gl.render(this.kecil, this.datar)
    c.bindBuffer(c.PIXEL_PACK_BUFFER, b.pbo)
    c.readPixels(0, 0, NX, NY, c.RGBA, c.UNSIGNED_BYTE, 0)
    c.bindBuffer(c.PIXEL_PACK_BUFFER, null)
    b.sinyal = c.fenceSync(c.SYNC_GPU_COMMANDS_COMPLETE, 0)
    b.vp.set(this.m.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse).elements)
    b.mata.copy(cam.position); cam.getWorldDirection(b.maju); b.fokus = Math.max(cam.projectionMatrix.elements[5]!, (cam.projectionMatrix.elements[0]! * NX) / NY)
    this.antre.push(b)
  }

  /** Ambil bacaan terbaru yang sudah sampai. */
  private terima() {
    const c = this.gl.getContext() as WebGL2RenderingContext
    let jadi: Bacaan | null = null
    while (this.antre.length > 0) {
      const b = this.antre[0]!
      if (!b.sinyal || c.getSyncParameter(b.sinyal, c.SYNC_STATUS) !== c.SIGNALED) break
      c.deleteSync(b.sinyal); b.sinyal = null
      if (jadi) this.bebas.push(jadi)
      jadi = b
      this.antre.shift()
    }
    if (!jadi) return
    const { byte, dalam, muka, dalam4, muka4 } = this
    c.bindBuffer(c.PIXEL_PACK_BUFFER, jadi.pbo); c.getBufferSubData(c.PIXEL_PACK_BUFFER, 0, byte); c.bindBuffer(c.PIXEL_PACK_BUFFER, null)
    for (let i = 0, o = 0; i < NX * NY; i++, o += 4) { dalam[i] = byte[o]! * 256 + byte[o + 1]!; muka[i] = byte[o + 2]! * 256 + byte[o + 3]! }
    for (let j = 0; j < MY; j++) for (let i = 0; i < MX; i++) {
      let D = 0, d = 65535
      for (let q = 0; q < 4; q++) for (let p = 0, o = (j * 4 + q) * NX + i * 4; p < 4; p++, o++) { if (dalam[o]! > D) D = dalam[o]!; if (muka[o]! < d) d = muka[o]! }
      dalam4[j * MX + i] = D; muka4[j * MX + i] = d
    }
    this.vp.set(jadi.vp); this.mata.copy(jadi.mata); this.maju.copy(jadi.maju); this.fokus = jadi.fokus
    this.ada = true
    this.bebas.push(jadi)
  }
  /** Lupakan bacaan lama (kamera berpindah jauh, atau adegannya berganti). */
  lupakan() {
    this.ada = false; this.diam = 0
  }
}
