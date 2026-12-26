/**
 * Bahan-bahan peta realistis. Hampir semua benda memakai satu bahan ("padat"): dua larik tekstur (warna relatif, dan
 * normal + kekasaran), warna cat per titik, noda hujan dan debu yang dihitung di shader. Tanah, daun, kaca dan air
 * punya bahan turunannya. Cahaya langsungnya dari satu matahari dengan bayangan bertingkat (bayang.ts), cahaya
 * langitnya dari peta lingkungan (langit.ts) yang diredupkan oleh seberapa banyak langit terlihat (terbuka.ts).
 */
import {
  ClampToEdgeWrapping, Color, Data3DTexture, DataArrayTexture, DataTexture, DoubleSide, EqualDepth, ExternalTexture, FrontSide, LinearFilter, LinearMipmapLinearFilter, MeshDepthMaterial,
  MeshStandardMaterial, NoColorSpace, RedFormat, RepeatWrapping, RGBADepthPacking, RGBAFormat, ShaderChunk, SRGBColorSpace, Texture, UnsignedByteType, Vector2,
  Vector3, Vector4, type IUniform, type WebGLProgramParametersWithUniforms, type WebGLRenderer
} from "three"
import { seeded } from "../geo.ts"
import { giliran, unduh } from "./unduh.ts"
import { HIJAU, LAPIS } from "./lapis.ts"
import { Mampat } from "./mampat.ts"
import { KISI } from "./medan.ts"

// ---------------------------------------------------------------- shared uniforms
const satu = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1, RGBAFormat)
satu.needsUpdate = true
/** Warna rumput dalam hitungan cahaya, sebagai vec3 GLSL; dan warna bagian yang tipis dan menguning. */
const HIJAU_GLSL = (([r, g, b]) => `vec3( ${r!.toFixed(4)}, ${g!.toFixed(4)}, ${b!.toFixed(4)} )`)(new Color(HIJAU).toArray()), TIPIS_GLSL = "vec3( 0.092, 0.104, 0.0150 )"
const nol = new DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1, RGBAFormat)
nol.needsUpdate = true

/**
 * Lebar tiap bahan (m) menurut lapisnya, ditulis sebagai tetapan. Bukan larik uniform: di iPhone, membaca larik uniform dengan
 * indeks yang dihitung bisa menjatuhkan WebGL seketika, walau indeksnya masih di dalam larik.
 */
const SISI_GLSL = (() => {
  const per = new Map<number, Array<number>>()
  LAPIS.forEach(([, s], i) => { const l = per.get(s); if (l) l.push(i); else per.set(s, [i]) })
  const [biasa, ...lain] = [...per].sort((a, b) => b[1].length - a[1].length)
  return `float sisiLapis( int i ) {\n${lain.map(([s, l]) => `\tif ( ${l.map((i) => `i == ${i}`).join(" || ")} ) return ${s.toFixed(4)};`).join("\n")}\n\treturn ${biasa![0].toFixed(4)};\n}`
})()

export const seragam = {
  tAlb: { value: null as Texture | null },
  tNrm: { value: null as Texture | null },
  /** 1 bila tekstur bahan dipadatkan (mampat.ts): kekasarannya lalu tersimpan di kanal keempat warnanya. */
  uPadat: { value: 0 },
  tDerau: { value: null as DataTexture | null },
  tRanting: { value: null as Data3DTexture | null },
  tButir: { value: null as Data3DTexture | null },
  uWaktu: { value: 0 },
  /** 0 siang … 1 malam. */
  uMalam: { value: 0 },
  /** Kebasahan permukaan (setelah hujan), 0…1. */
  uBasah: { value: 0 },
  uAngin: { value: 0.5 },
  /** Tampak langit di tiap titik (terbuka.ts): empat ketinggian dalam RGBA, dan kotaknya di peta (x0, z0, 1/lebar, 1/tinggi). */
  tTerbuka: { value: satu as Texture },
  uTerbuka: { value: new Vector4(0, 0, 0, 0) },
  /** Dalam kotak yang sama: tinggi tanah (R, meter), tinggi atap atau tajuk di atasnya (G); dan langit yang tampak dari sana. */
  tTinggi: { value: nol as Texture },
  tAtap: { value: satu as Texture },
  /** Cahaya matahari yang terpantul dari tanah dan dinding ke tempat teduh. */
  uPantul: { value: new Color(0, 0, 0) },
  /** Bagian tanah dan atap yang kena matahari (terbuka.ts), dan warna tanahnya sendiri (akar terang, kotak uTerbuka). */
  tCerah: { value: satu as Texture },
  tWarnaTanah: { value: nol as Texture },
  /** Cahaya langit dan cahaya matahari yang jatuh di tanah datar, dan pantulan tanah rata-rata yang sudah ada di peta langit. */
  uTanahLangit: { value: new Color(0, 0, 0) },
  uTanahSurya: { value: new Color(0, 0, 0) },
  uTanahPeta: { value: new Color(0, 0, 0) },
  /** Cahaya lampu malam dari atas (lampu.ts), kotaknya, dan warnanya. */
  tLampu: { value: nol as Texture },
  uLampu: { value: new Vector4(0, 0, 0, 0) },
  tLampuKota: { value: nol as Texture },
  uLampuKota: { value: new Vector4(0, 0, 0, 0) },
  /** Peta tanah: serasah, aus, naungan (tanah.ts), kotaknya. */
  tPeta: { value: nol as Texture },
  uPeta: { value: new Vector4(0, 0, 0, 0) },
  /** Tinggi tanah kampus, satu texel tiap titik kisi (rumput.ts). */
  tMedan: { value: nol as Texture },
  uMatahari: { value: new Vector3(0, 1, 0) },
  /** Lebar satu piksel pada jarak satu meter dari kamera (m). */
  uPiksel: { value: 0.001 },
  /** Gambar digambar sekian kali lebih jarang daripada hasilnya (pasca.ts): pengali turunan tekstur, log2-nya, dan nomor bingkai untuk derau. */
  uRasio: { value: 1 },
  uBias: { value: 0 },
  uAcak: { value: 0 }
} satisfies Record<string, IUniform>

// ---------------------------------------------------------------- one sun, three shadow maps
/** Panggil sekali sebelum bahan apa pun dibuat: matahari tunggal dengan tiga peta bayangan (dekat, tengah, seluruh kampus). */
export function pasangKaskade() {
  const mark = "#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )"
  const src = ShaderChunk.lights_fragment_begin
  const a = src.indexOf(mark)
  const b = src.indexOf("#if ( NUM_RECT_AREA_LIGHTS > 0 )", a)
  if (a < 0 || b < 0) throw new Error("lights_fragment_begin berubah")
  ShaderChunk.lights_fragment_begin = src.slice(0, a) + /* glsl */ `
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight = directionalLights[ 0 ];
	getDirectionalLightInfo( directionalLight, directLight );
	float bayang = 1.0;
	// what faces away from the sun is dark without asking the shadow maps, unless light comes through it (TEMBUS: leaves, grass)
	bool menghadap = dot( geometryNormal, directLight.direction ) > 0.0;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 2
		#ifndef TEMBUS
			if ( menghadap )
		#endif
		if ( receiveShadow ) {
			bayang = bayanganKaskade();
			directLight.color *= bayang;
		}
	#endif
	if ( menghadap && bayang > 0.0 ) RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
` + src.slice(b)
  // Turquin's single and multiple scattering are only ever used as their sum, which is much shorter; and hardly anything here is metal
  const fisik = ShaderChunk.lights_physical_pars_fragment, c = fisik.indexOf("void RE_IndirectDiffuse_Physical("), d = fisik.indexOf("#define RE_Direct")
  if (c < 0 || d < c) throw new Error("lights_physical_pars_fragment berubah")
  ShaderChunk.lights_physical_pars_fragment = fisik.slice(0, c) + /* glsl */ `
float pantulan( const in vec2 fab, const in float f0 ) { return ( f0 * fab.x + fab.y ) / ( 1.0 - ( 1.0 - fab.x - fab.y ) * ( f0 * 0.952381 + 0.047619 ) ); }
vec3 pantulan( const in vec2 fab, const in vec3 f0 ) { return ( f0 * fab.x + fab.y ) / ( 1.0 - ( 1.0 - fab.x - fab.y ) * ( f0 * 0.952381 + 0.047619 ) ); }
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - pantulan( material.dfg, material.specularColor.r ) );
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 k = vec3( pantulan( material.dfg, material.specularColor.r ) );
	if ( material.metalness > 0.0 ) k = mix( k, pantulan( material.dfg, material.diffuseColor ), material.metalness );
	reflectedLight.indirectSpecular += radiance * k;
}
` + fisik.slice(d)
  ShaderChunk.shadowmap_pars_fragment += /* glsl */ `
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 2
	float tepiKaskade( vec3 c, float lebar ) {
		vec3 d = min( c, 1.0 - c );
		return clamp( min( min( d.x, d.y ), d.z * 4.0 ) / lebar, 0.0, 1.0 );
	}
	// a tent over 3 × 3 texels in four filtered reads (Castaño): an even half shadow, where turning a few samples by noise leaves a raster of dots
	float saring( sampler2DShadow t, DirectionalLightShadow d, vec3 c ) {
		#ifdef USE_REVERSED_DEPTH_BUFFER
			c.z -= d.shadowBias;
		#else
			c.z += d.shadowBias;
		#endif
		if ( c.x <= 0.0 || c.y <= 0.0 || c.x >= 1.0 || c.y >= 1.0 || c.z > 1.0 ) return 1.0;
		vec2 q = c.xy * d.shadowMapSize + 0.5, i = floor( q ), f = q - i, n = 1.0 / d.shadowMapSize;
		vec2 w0 = 3.0 - 2.0 * f, w1 = 1.0 + 2.0 * f, a = ( i - 1.5 + ( 2.0 - f ) / w0 ) * n, b = ( i + 0.5 + f / w1 ) * n;
		return ( w0.x * w0.y * texture( t, vec3( a, c.z ) ) + w1.x * w0.y * texture( t, vec3( b.x, a.y, c.z ) ) + w0.x * w1.y * texture( t, vec3( a.x, b.y, c.z ) ) + w1.x * w1.y * texture( t, vec3( b, c.z ) ) ) * 0.0625;
	}
	// the place in each shadow map is worked out here and not handed over by the corners: with this many small triangles,
	// twelve numbers more for every corner cost more than the whole shadow
	uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
	vec3 tempatKaskade( mat4 m, DirectionalLightShadow d, vec3 p, vec3 n ) { return ( m * vec4( p + n * d.shadowNormalBias, 1.0 ) ).xyz; }
	float bayanganKaskade() {
		vec3 p = cameraPosition - vViewPosition * mat3( viewMatrix ), n = normalize( vNormal ) * mat3( viewMatrix );
		vec3 c0 = tempatKaskade( directionalShadowMatrix[ 0 ], directionalLightShadows[ 0 ], p, n ), c1 = tempatKaskade( directionalShadowMatrix[ 1 ], directionalLightShadows[ 1 ], p, n );
		float m0 = tepiKaskade( c0, 0.08 ), m1 = tepiKaskade( c1, 0.08 );
		float s = 1.0;
		if ( m0 < 1.0 ) {
			if ( m1 < 1.0 ) s = saring( directionalShadowMap[ 2 ], directionalLightShadows[ 2 ], tempatKaskade( directionalShadowMatrix[ 2 ], directionalLightShadows[ 2 ], p, n ) );
			if ( m1 > 0.0 ) s = mix( s, saring( directionalShadowMap[ 1 ], directionalLightShadows[ 1 ], c1 ), m1 );
		}
		if ( m0 > 0.0 ) s = mix( s, saring( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ], c0 ), m0 );
		return s;
	}
#endif
`
}

// ---------------------------------------------------------------- textures
/** Derau berulang 256²: R awan besar, G bercak sedang, B alur tegak (noda hujan), A butiran. */
function derau(): DataTexture {
  const N = 256, out = new Uint8Array(N * N * 4), acak = seeded(7)
  const lattice = (n: number, m: number) => {
    const g = new Float32Array(n * m)
    for (let i = 0; i < g.length; i++) g[i] = acak()
    return (x: number, y: number) => {
      const fx = (x / N) * n, fy = (y / N) * m, i = Math.floor(fx), j = Math.floor(fy), u = fx - i, v = fy - j
      const a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v)
      const q = (p: number, r: number) => g[(((r % m) + m) % m) * n + (((p % n) + n) % n)]!
      return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b
    }
  }
  const fbm = (n: number, m: number, k: number) => {
    const l = Array.from({ length: k }, (_, i) => lattice(n << i, m << i))
    return (x: number, y: number) => {
      let s = 0, w = 0, a = 1
      for (const f of l) { s += f(x, y) * a; w += a; a *= 0.55 }
      return s / w
    }
  }
  const r = fbm(4, 4, 6), g = fbm(14, 14, 4), b = fbm(48, 3, 3)
  const spread = (v: number) => Math.max(0, Math.min(255, Math.round((v - 0.5) * 1.9 * 255 + 127.5)))
  for (let y = 0; y < N; y++)
    for (let x = 0; x < N; x++) {
      const i = (y * N + x) * 4
      out[i] = spread(r(x, y)); out[i + 1] = spread(g(x, y)); out[i + 2] = spread(b(x, y)); out[i + 3] = Math.floor(acak() * 256)
    }
  const t = new DataTexture(out, N, N, RGBAFormat, UnsignedByteType)
  t.wrapS = t.wrapT = RepeatWrapping
  t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter
  t.generateMipmaps = true; t.anisotropy = 4
  t.needsUpdate = true
  return t
}

/** Derau ruang berulang 32³ (petak dasar 1/4, tiga oktaf): R, G, B arah acak, A terang gelap. */
function derauRuang(): Data3DTexture {
  const N = 32, out = new Uint8Array(N * N * N * 4), acak = seeded(23)
  for (let c = 0; c < 4; c++) {
    const nilai = new Float32Array(N * N * N)
    for (let o = 0, a = 1; o < 3; o++, a *= 0.62) {
      const n = 4 << o, kisi = Float32Array.from({ length: n * n * n }, acak), k = N / n
      const i0 = new Int32Array(N), i1 = new Int32Array(N), f = new Float32Array(N)
      for (let i = 0; i < N; i++) { const q = i / k, b = Math.floor(q), u = q - b; i0[i] = b; i1[i] = (b + 1) % n; f[i] = u * u * (3 - 2 * u) }
      for (let z = 0; z < N; z++) for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
        const g = (i: number, j: number, l: number) => kisi[(l * n + j) * n + i]!, u = f[x]!, v = f[y]!, w = f[z]!
        const A = (l: number) => (g(i0[x]!, i0[y]!, l) * (1 - u) + g(i1[x]!, i0[y]!, l) * u) * (1 - v) + (g(i0[x]!, i1[y]!, l) * (1 - u) + g(i1[x]!, i1[y]!, l) * u) * v
        nilai[(z * N + y) * N + x]! += (A(i0[z]!) * (1 - w) + A(i1[z]!) * w - 0.5) * a
      }
    }
    for (let i = 0; i < nilai.length; i++) out[i * 4 + c] = Math.max(0, Math.min(255, Math.round(nilai[i]! * 255 * 0.95 + 127.5)))
  }
  const t = new Data3DTexture(out, N, N, N)
  t.format = RGBAFormat; t.type = UnsignedByteType
  t.wrapS = t.wrapT = t.wrapR = RepeatWrapping
  t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter
  t.generateMipmaps = true; t.needsUpdate = true
  return t
}

/** Butiran acak 32³ tanpa mipmap: satu texel satu nilai. */
function butir(): Data3DTexture {
  const N = 32, acak = seeded(29), t = new Data3DTexture(Uint8Array.from({ length: N * N * N }, () => Math.floor(acak() * 256)), N, N, N)
  t.format = RedFormat; t.type = UnsignedByteType
  t.wrapS = t.wrapT = t.wrapR = RepeatWrapping
  t.magFilter = t.minFilter = LinearFilter
  t.unpackAlignment = 1; t.needsUpdate = true
  return t
}

function larik(n: number, sisi: number, srgb: boolean, aniso: number): DataArrayTexture {
  const t = new DataArrayTexture(null, sisi, sisi, n)
  t.format = RGBAFormat; t.type = UnsignedByteType
  t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace
  t.wrapS = t.wrapT = RepeatWrapping
  t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter
  t.generateMipmaps = true; t.anisotropy = aniso
  t.source.dataReady = false
  t.needsUpdate = true
  return t
}

/** Gambar yang dibuat di sini, bukan dari pindaian: permukaan polos, sambungan panel, batu kubus. */
function buatan(nama: string, sisi: number): [HTMLCanvasElement, HTMLCanvasElement] {
  const a = document.createElement("canvas"), b = document.createElement("canvas")
  a.width = a.height = b.width = b.height = sisi
  const p = a.getContext("2d")!, q = b.getContext("2d")!
  const abu = "#bcbcbc" // sRGB of 0.5 linear: the mean of every layer
  p.fillStyle = abu; p.fillRect(0, 0, sisi, sisi)
  q.fillStyle = nama === "polos" ? "rgb(128,128,110)" : "rgb(128,128,90)"; q.fillRect(0, 0, sisi, sisi)
  if (nama === "panel") {
    // aluminium panels 1.2 × 0.8 m with 1 cm shadow gaps
    const m = sisi / 2.4, g = Math.max(2, 0.012 * m)
    for (let y = 0; y < 3; y++)
      for (let x = 0; x < 2; x++) {
        const v = 184 + ((x * 7 + y * 5) % 3) * 4
        p.fillStyle = `rgb(${v},${v},${v})`
        p.fillRect(x * 1.2 * m, y * 0.8 * m, 1.2 * m, 0.8 * m)
      }
    for (let x = 0; x <= 2; x++) {
      p.fillStyle = "#4c4c4c"; p.fillRect(x * 1.2 * m - g / 2, 0, g, sisi)
      q.fillStyle = "rgb(70,128,200)"; q.fillRect(x * 1.2 * m - g / 2, 0, g / 2, sisi)
      q.fillStyle = "rgb(186,128,200)"; q.fillRect(x * 1.2 * m, 0, g / 2, sisi)
    }
    for (let y = 0; y <= 3; y++) {
      p.fillStyle = "#4c4c4c"; p.fillRect(0, y * 0.8 * m - g / 2, sisi, g)
      q.fillStyle = "rgb(128,186,200)"; q.fillRect(0, y * 0.8 * m - g / 2, sisi, g / 2)
      q.fillStyle = "rgb(128,70,200)"; q.fillRect(0, y * 0.8 * m, sisi, g / 2)
    }
  }
  return [a, b]
}

export type Kemajuan = (bagian: number, teks: string) => void

/**
 * Unduh semua lapis dan pasang sebagai dua larik tekstur bersisi `sisi` piksel. `santai`: dikerjakan sedikit demi sedikit
 * selagi petanya sudah tampil, lalu menggantikan yang lama sekaligus.
 */
export async function muatBahan(gl: WebGLRenderer, sisi: number, dasar: string, maju: (f: number) => void, santai = false): Promise<void> {
  const n = LAPIS.length, aniso = Math.min(sisi >= 1024 ? 8 : 4, gl.capabilities.getMaxAnisotropy())
  const padat = Mampat.siap(gl), wadah = (srgb: boolean) => {
    if (padat) return padat.buat(sisi, sisi, n, srgb ? "warna" : "arah", aniso, true)
    const t = larik(n, sisi, srgb, aniso)
    gl.initTexture(t)
    t.generateMipmaps = false
    return t
  }
  const alb = wadah(true), nrm = wadah(false)
  const gambar = async (nama: string): Promise<ImageBitmap> => {
    const blob = await (await unduh(`${dasar}${nama}.avif`)).blob()
    // v climbs a wall while the rows of a picture run down it: turned over, so that courses, joints and their relief stand upright
    return createImageBitmap(blob, { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none", resizeWidth: sisi, resizeHeight: sisi, resizeQuality: "high" })
  }
  const titik = new Vector3()
  let selesai = 0
  const pasang = async (dst: Texture, img: ImageBitmap | HTMLCanvasElement, i: number) => {
    if (santai) await giliran()
    const t = new Texture(img as HTMLCanvasElement)
    t.flipY = false; t.colorSpace = dst.colorSpace; t.generateMipmaps = false
    gl.copyTextureToTexture(t, dst, null, titik.set(0, 0, i))
    t.dispose()
    if ("close" in img) img.close()
  }
  const kerja = async ([nama]: (typeof LAPIS)[number], i: number) => {
    const [a, b] = nama === "polos" || nama === "panel" ? buatan(nama, sisi) : await Promise.all([gambar(nama), gambar(`${nama}-n`)])
    if (padat && alb instanceof ExternalTexture && nrm instanceof ExternalTexture) {
      if (santai) await giliran()
      const w = Mampat.asal(a, true), m = Mampat.asal(b, false)
      gl.initTexture(w)
      if (santai) await giliran()
      gl.initTexture(m)
      if (santai) await giliran()
      padat.tulis(w, alb, sisi, sisi, n, i, m)
      if (santai) await giliran()
      padat.tulis(m, nrm, sisi, sisi, n, i)
      for (const t of [w, m]) t.dispose()
      for (const g of [a, b]) if ("close" in g) g.close()
    } else { await pasang(alb, a, i); await pasang(nrm, b, i) }
    maju(++selesai / n)
  }
  if (santai) await Promise.all([0, 1, 2].map(async (k) => { for (let i = k; i < n; i += 3) await kerja(LAPIS[i]!, i) }))
  else await Promise.all(LAPIS.map(kerja))
  padat?.buang()
  for (const t of padat ? [] : [alb, nrm]) {
    if (santai) await giliran()
    t.generateMipmaps = true
    const p = gl.properties.get(t) as { __webglTexture: WebGLTexture }
    const c = gl.getContext() as WebGL2RenderingContext
    gl.state.activeTexture(c.TEXTURE0)
    gl.state.bindTexture(c.TEXTURE_2D_ARRAY, p.__webglTexture)
    c.generateMipmap(c.TEXTURE_2D_ARRAY)
  }
  const lama = [seragam.tAlb.value, seragam.tNrm.value]
  seragam.tAlb.value = alb
  seragam.tNrm.value = nrm
  seragam.uPadat.value = padat ? 1 : 0
  if (lama[0]) { for (const t of lama) t?.dispose(); return }
  seragam.tDerau.value = derau()
  seragam.tRanting.value = derauRuang()
  seragam.tButir.value = butir()
}

// ---------------------------------------------------------------- shader pieces
const PARS_V = /* glsl */ `
attribute vec4 warna;
attribute vec4 bahan;
varying vec2 vMeter;
varying vec3 vDunia;
varying vec4 vWarna;
flat varying vec4 vBahan;
`
const MAIN_V = /* glsl */ `
	vMeter = bukaMeter( uv );
	vWarna = warna;
	vBahan = bahan;
	{
		vec4 dw = vec4( transformed, 1.0 );
		#ifdef USE_INSTANCING
			dw = instanceMatrix * dw;
		#endif
		vDunia = ( modelMatrix * dw ).xyz;
	}
`
const PARS_F = /* glsl */ `
precision highp sampler2DArray;
uniform sampler2DArray tAlb;
uniform sampler2DArray tNrm;
uniform float uPadat;
uniform float uBias;
vec4 ambil( sampler2DArray t, vec3 u ) { return texture( t, u, uBias ); }
uniform sampler2D tDerau;
uniform sampler2D tTerbuka;
uniform sampler2D tTinggi;
uniform sampler2D tAtap;
uniform sampler2D tCerah;
uniform sampler2D tWarnaTanah;
uniform vec3 uPantul;
uniform vec3 uTanahLangit;
uniform vec3 uTanahSurya;
uniform vec3 uTanahPeta;
uniform vec3 uMatahari;
uniform sampler2D tLampu;
uniform sampler2D tLampuKota;
uniform vec4 uLampuKota;
uniform vec4 uTerbuka;
uniform vec4 uLampu;
${SISI_GLSL}
uniform float uWaktu;
uniform float uMalam;
/** Cahaya di dalam terowongan (halaman/terowongan.ts): lampu di langit-langit petak, dan pita hangat di selatan tiap rusuk tebal. */
vec3 lampuTerowongan( vec3 p, vec3 n, vec3 v ) {
	float y = - p.z, h = p.y - 5.25, x = abs( p.x + 3.95 );
	// one lamp in every sixth square of the ceiling, 3.12 m apart
	float irama = 0.5 + 0.5 * cos( ( y - 367.22 ) * 2.0138 ), lurus = 1.0 - smoothstep( 417.5, 421.5, y );
	float r = length( vec2( p.x + 3.95, 4.2 - h ) );
	float e = h > 4.19 ? ( n.y < - 0.5 ? ( h > 4.3 ? 0.40 : 0.62 ) : mix( 0.95, 0.42, clamp( ( h - 4.2 ) * 5.0, 0.0, 1.0 ) ) * ( 0.72 + 0.28 * n.z ) ) : ( 0.34 + 0.55 * max( ( n.y * ( 4.2 - h ) + n.x * ( - 3.95 - p.x ) ) / max( r, 0.1 ), 0.0 ) ) * 3.6 / ( r + 1.6 ) + 0.12;
	e *= 1.0 + 0.16 * ( irama - 0.5 );
	vec3 c = mix( vec3( 0.24, 0.29, 0.26 ), vec3( 0.95, 0.985, 1.0 ), lurus ) * e;
	if ( lurus > 0.0 && h < 3.04 ) {
		// how far south of the next stout rib: its lamp washes the slanting panel, and a little of what lies below
		float d = 3.0 - mod( y - 366.93, 3.0 ), ada = step( 364.5, y ) * step( y, 418.9 );
		float panel = smoothstep( 1.4, 1.5, h ) * step( 0.2, - n.y );
		c += ada * vec3( 1.35, 0.72, 0.21 ) * ( panel * ( 2.4 * exp( - d * d / 0.03 ) + 1.0 * exp( - d / 0.3 ) ) + ( 1.0 - panel ) * 0.16 * exp( - d / 0.5 ) * smoothstep( 3.0, 4.6, x ) );
	}
	return c * 3.3;
}
uniform float uBasah;
varying vec2 vMeter;
vec3 vDunia; // filled in by parsF()
varying vec4 vWarna;
flat varying vec4 vBahan;
// (a sample at the edge of a thin pipe carries colours from beyond its corners: keep them inside 0…1)
vec3 linier( vec3 c ) { c = clamp( c, 0.0, 1.0 ); return c * ( c * ( c * 0.305306011 + 0.682171111 ) + 0.012522878 ); }
// how much of the sky a point sees, from the baked top-down view (four heights above the ground)
float langitTerbuka( vec3 p, vec3 n ) {
	if ( uTerbuka.z == 0.0 ) return 1.0;
	vec2 q = ( p.xz + n.xz * 1.1 - uTerbuka.xy ) * uTerbuka.zw;
	if ( q.x <= 0.0 || q.y <= 0.0 || q.x >= 1.0 || q.y >= 1.0 ) return 1.0;
	vec4 t = texture2D( tTerbuka, q );
	vec2 g = texture2D( tTinggi, q ).rg;
	float h = p.y - g.r + n.y * 0.6;
	float v = h < 3.0 ? mix( t.r, t.g, clamp( h / 3.0, 0.0, 1.0 ) ) : h < 9.0 ? mix( t.g, t.b, ( h - 3.0 ) / 6.0 ) : mix( t.b, t.a, clamp( ( h - 9.0 ) / 12.0, 0.0, 1.0 ) );
	v = mix( v, 1.0, clamp( ( h - 21.0 ) / 14.0, 0.0, 1.0 ) );
	// under a gallery whose floor counts as the ground
	v *= 1.0 - 0.55 * smoothstep( 0.6, 1.8, - h );
	// on a roof the levels below are blind: take the view from the roof itself
	return mix( v, max( v, texture2D( tAtap, q ).r ), smoothstep( g.g - 2.0, g.g - 0.6, h ) * smoothstep( - 0.1, 0.4, n.y ) );
}
// the ground a surface looks at, its colour and (alpha) how much of it lies in the sun: a few metres round the foot of a wall,
// a wider patch higher up; above a roof or a crown it is that roof or crown that counts
vec4 tanahDekat( vec3 p, vec3 n ) {
	if ( uTerbuka.z == 0.0 ) return vec4( 0.17, 0.165, 0.135, 1.0 );
	float h = p.y - texture2D( tTinggi, ( p.xz - uTerbuka.xy ) * uTerbuka.zw ).r;
	vec2 q = ( p.xz + n.xz * mix( 3.4, 9.0, clamp( h / 14.0, 0.0, 1.0 ) ) - uTerbuka.xy ) * uTerbuka.zw;
	if ( q.x <= 0.0 || q.y <= 0.0 || q.x >= 1.0 || q.y >= 1.0 ) return vec4( 0.17, 0.165, 0.135, 1.0 );
	vec4 c = texture2D( tCerah, q );
	vec3 w = texture2D( tWarnaTanah, q ).rgb;
	float a = texture2D( tTinggi, q ).g, d = smoothstep( a - 1.0, a - 0.2, h + 0.1 ), k = clamp( ( h - a * d ) / 14.0, 0.0, 1.0 );
	return vec4( mix( w * w, vec3( 0.19, 0.18, 0.16 ), d * smoothstep( 0.5, 2.0, a ) ), mix( mix( c.r, c.g, k ), mix( c.b, c.a, k ), d ) );
}
// what a ray from a pane or from water runs into: a walk over the baked heights. rgb: the light that comes from it, a: how much it hides
vec4 halang( vec3 p, vec3 r ) {
	if ( uTerbuka.z == 0.0 ) return vec4( 0.0 );
	float t = 2.6, tutup = 0.0; vec3 w = vec3( 0.0 );
	// a pane under an eave or a gallery: the ray first has to get out from below that roof, or ends on its dark underside
	vec3 g0 = texture2D( tTinggi, ( p.xz - uTerbuka.xy ) * uTerbuka.zw ).rgb;
	float atap = g0.r + g0.g;
	if ( atap > p.y + 0.5 ) {
		float s = 0.0; bool keluar = false;
		for ( int i = 0; i < 9; i ++ ) {
			s += 0.5 + 0.13 * float( i );
			vec3 q = p + r * s, g = texture2D( tTinggi, ( q.xz - uTerbuka.xy ) * uTerbuka.zw ).rgb;
			float h = g.r + g.g;
			if ( h <= q.y ) {
				vec3 g2 = texture2D( tTinggi, ( q.xz + r.xz * 0.8 / max( length( r.xz ), 0.05 ) - uTerbuka.xy ) * uTerbuka.zw ).rgb;
				keluar = min( h, g2.r + g2.g ) < atap - 1.2; break;
			}
			if ( r.y < 0.0 && q.y < g.r + 0.1 ) break;
			atap = h;
		}
		if ( ! keluar ) return vec4( uTanahLangit * vec3( 0.0115, 0.0105, 0.0085 ), 1.0 );
		t = max( t, s );
	}
	vec3 depan = normalize( vec3( - r.x, 0.3, - r.z ) );
	vec3 kena = ( uTanahLangit * 0.6 + uTanahSurya / max( uMatahari.y, 0.2 ) * max( 0.0, dot( depan, uMatahari ) ) * 0.75 ) * 0.31831;
	for ( int i = 0; i < 15; i ++ ) {
		vec3 q = p + r * t; vec2 u = ( q.xz - uTerbuka.xy ) * uTerbuka.zw;
		if ( u.x <= 0.0 || u.y <= 0.0 || u.x >= 1.0 || u.y >= 1.0 ) break;
		vec3 g = texture2D( tTinggi, u ).rgb;
		float d = g.r + g.g - q.y, a = smoothstep( 0.0, 0.3 + t * 0.035, d ) * ( 1.0 - tutup );
		if ( a > 0.0 ) {
			vec3 c;
			if ( g.g < 0.4 || q.y < g.r + 0.3 ) { vec3 m = texture2D( tWarnaTanah, u ).rgb; c = m * m * ( uTanahLangit * 0.85 + uTanahSurya * texture2D( tCerah, u ).r ) * 0.31831; }
			else {
				float daun = smoothstep( 0.8, 2.0, g.g - g.b ), n = texture2D( tDerau, vec2( u.x * 41.0 + u.y * 37.0, q.y * 0.07 ) ).g;
				c = kena * mix( vec3( 0.34, 0.33, 0.30 ) * ( 0.7 + 0.6 * n ), vec3( 0.045, 0.072, 0.026 ) * ( 0.35 + 1.3 * n ), daun );
			}
			w += c * a; tutup += a;
			if ( tutup > 0.97 ) break;
		}
		t *= 1.32;
	}
	return vec4( w, tutup );
}
// the mirror image of the surroundings in place of the bare sky map
vec3 pantulSekitar( vec3 langit, vec3 pos, vec3 V, vec3 n, float f0 ) {
	vec4 h = halang( pos, inverseTransformDirection( reflect( - V, n ), viewMatrix ) );
	float m = 1.0 - clamp( dot( n, V ), 0.0, 1.0 );
	return langit * ( 1.0 - h.a ) + h.rgb * ( f0 + ( 1.0 - f0 ) * m * m * m * m * m );
}
// lamps at night: the light map from above, fading with height
vec3 cahayaLampu( vec3 p, vec3 n ) {
	if ( uMalam <= 0.0 || uLampu.z == 0.0 ) return vec3( 0.0 );
	vec2 q = ( p.xz + n.xz * 1.5 - uLampu.xy ) * uLampu.zw;
	if ( q.x <= 0.0 || q.y <= 0.0 || q.x >= 1.0 || q.y >= 1.0 ) return texture2D( tLampuKota, ( p.xz + n.xz * 1.5 - uLampuKota.xy ) * uLampuKota.zw ).rgb * 1.7 * ( 0.62 + 0.38 * n.y ) * uMalam;
	vec4 l = texture2D( tLampu, q );
	vec2 g = ( p.xz - uTerbuka.xy ) * uTerbuka.zw;
	float h = p.y - texture2D( tTinggi, g ).r;
	return l.rgb * exp( - max( h - 3.5, 0.0 ) * 0.22 ) * ( 0.62 + 0.38 * n.y ) * uMalam;
}
mat3 kerangka( vec3 pos, vec3 N, vec2 st ) {
	vec3 q0 = dFdx( pos ), q1 = dFdy( pos );
	vec2 st0 = dFdx( st ), st1 = dFdy( st );
	vec3 q1p = cross( q1, N ), q0p = cross( N, q0 );
	vec3 T = q1p * st0.x + q0p * st1.x, Bt = q1p * st0.y + q0p * st1.y;
	float d = max( dot( T, T ), dot( Bt, Bt ) ), s = d == 0.0 ? 0.0 : inversesqrt( d );
	return mat3( T * s, Bt * s, N );
}
`
/** PARS_F, dan vDunia terisi paling dulu. */
const parsF = (f: string, lain = "") => ganti(ganti(f, "#include <common>", "#include <common>\n" + PARS_F + lain), "#include <clipping_planes_fragment>", "vDunia = cameraPosition - vViewPosition * mat3( viewMatrix );")
/** Warna dan normal dari larik, dengan ragam warna besar dan noda. */
const WARNA_F = /* glsl */ `
	int lapis = int( vBahan.x + 0.5 );
	float sisi = sisiLapis( lapis );
	vec2 uvb = vMeter / sisi;
	vec3 tint = linier( vWarna.rgb );
	vec4 texAk = ambil( tAlb, vec3( uvb, float( lapis ) ) );
	vec3 texA = texAk.rgb;
	vec4 texN = ambil( tNrm, vec3( uvb, float( lapis ) ) );
	texN.b += texAk.a * uPadat;
	vec4 d1 = texture2D( tDerau, vDunia.xz * 0.021 + vDunia.y * vec2( 0.013, 0.017 ) );
	float kotor = vBahan.y / 255.0;
	float halusBayang = 1.0;
`
const PADAT_F = /* glsl */ `
	vec2 ddx4 = dFdx( vMeter ), ddy4 = dFdy( vMeter );
	float lebarMeter = abs( ddx4.x ) + abs( ddy4.x );
	diffuseColor.rgb = tint * texA * 2.0;
	{
		// broad unevenness of paint, then dirt: streaks under edges, splashes near the ground
		diffuseColor.rgb *= 0.93 + 0.14 * d1.r;
		vec3 wn = inverseTransformDirection( normalize( vNormal ), viewMatrix );
		float tegak = 1.0 - smoothstep( 0.35, 0.75, abs( wn.y ) );
		vec4 d2 = texture2D( tDerau, vec2( vMeter.x * 0.071 + vDunia.z * 0.0013, vMeter.y * 0.017 + vDunia.x * 0.003 ) );
		vec4 d3 = texture2D( tDerau, vec2( vMeter.x * 0.019, vMeter.y * 0.043 ) + vDunia.xz * 0.0017 );
		float alur = smoothstep( 0.60, 1.0, d2.b ) * smoothstep( 0.42, 0.85, d3.r ) * tegak;
		float bercak = smoothstep( 0.45, 0.9, d3.g * 0.6 + d1.g * 0.5 );
		float dt = kotor * ( alur * 0.62 + bercak * 0.42 );
		diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * vec3( 0.42, 0.40, 0.36 ), clamp( dt, 0.0, 0.85 ) );
		// narrow runs a few centimetres wide: soot and moss washed down by rain, pale lime where it has dried
		// (from afar they are narrower than a pixel and even out to nothing)
		float tipis = ( 1.0 - smoothstep( 0.09, 0.13, lebarMeter ) ) * tegak * kotor;
		if ( tipis > 0.0 ) {
		float r4 = textureGrad( tDerau, vec2( vMeter.x * 0.33 + vDunia.z * 0.0021, vMeter.y * 0.021 + vDunia.x * 0.0017 ), ddx4 * vec2( 0.33, 0.021 ), ddy4 * vec2( 0.33, 0.021 ) ).b, r5 = textureGrad( tDerau, vec2( vMeter.x * 0.41 + 0.37, vMeter.y * 0.027 + 0.61 ) + vDunia.xz * 0.0019, ddx4 * vec2( 0.41, 0.027 ), ddy4 * vec2( 0.41, 0.027 ) ).b;
		diffuseColor.rgb *= 1.0 - vec3( 0.40, 0.42, 0.46 ) * smoothstep( 0.62, 0.92, r4 ) * smoothstep( 0.35, 0.7, d3.g ) * tipis * 0.36;
		diffuseColor.rgb = mix( diffuseColor.rgb, diffuseColor.rgb * 1.28 + 0.012, smoothstep( 0.66, 0.95, r5 ) * smoothstep( 0.38, 0.72, d3.r ) * tipis * 0.4 );
		}
		// a sloping roof weathers down the way the rain runs: dull and pale streaks from ridge to eave, never the same twice
		float landai = smoothstep( 0.30, 0.50, wn.y ) * ( 1.0 - smoothstep( 0.985, 0.998, wn.y ) );
		if ( landai > 0.0 ) {
			float a1 = texture2D( tDerau, vec2( vMeter.x * 0.043 + vDunia.z * 0.0011, vMeter.y * 0.011 + vDunia.x * 0.0009 ) ).b;
			diffuseColor.rgb *= 1.0 + landai * ( ( a1 - 0.5 ) * 0.26 + ( d2.b - 0.5 ) * 0.14 + ( d3.r - 0.5 ) * 0.16 ) * ( 0.55 + kotor );
		}
	}
`
const NORMAL_F = /* glsl */ `
	{
		vec3 mn = vec3( texN.xy * 2.0 - 1.0, 0.0 );
		mn.z = sqrt( max( 0.0, 1.0 - dot( mn.xy, mn.xy ) ) );
		mat3 tb = kerangka( - vViewPosition, normal, vMeter );
		normal = normalize( tb * mn );
	}
`
const KASAR_F = /* glsl */ `
	float roughnessFactor = clamp( texN.b * vBahan.w / 127.5, 0.05, 1.0 );
	roughnessFactor = mix( roughnessFactor, roughnessFactor * 0.35, uBasah * smoothstep( 0.6, 1.0, inverseTransformDirection( normalize( vNormal ), viewMatrix ).y ) );
`
/** Yang menyala sendiri: di luar hanya malam hari, di dalam terowongan (halaman/terowongan.ts) siang malam. */
const NYALA_F = `if ( vWarna.a > 0.0 ) {
		bool terowongan = abs( vDunia.x + 9.0 ) < 14.0 && abs( vDunia.z + 401.75 ) < 36.4 && vDunia.y < 10.3;
		totalEmissiveRadiance += terowongan && vWarna.a < 0.6 ? lampuTerowongan( vDunia, wn2, inverseTransformDirection( geometryViewDir, viewMatrix ) ) * linier( vWarna.rgb ) * vWarna.a : vec3( vWarna.a * ( terowongan ? 0.7 : uMalam ) * 6.0 ) * linier( vWarna.rgb );
	}`
/** Peredupan cahaya langit oleh sekitarnya, dan lampu malam. */
const TERBUKA_F = /* glsl */ `
	{
		vec3 wn2 = inverseTransformDirection( geometryNormal, viewMatrix );
		float lt = langitTerbuka( vDunia, wn2 ) * halusBayang;
		// the sky map has the same sunlit ground below it everywhere: put the ground that is really there in its place
		vec4 tn = wn2.y < 0.85 ? tanahDekat( vDunia, wn2 ) : vec4( 0.17, 0.165, 0.135, 1.0 );
		vec3 bawah = vec3( 0.0 );
		if ( wn2.y < 0.85 ) {
			vec3 muka = diffuseColor.rgb * ( 0.5 - 0.5 * wn2.y ) * 0.31831;
			reflectedLight.indirectDiffuse = max( vec3( 0.0 ), reflectedLight.indirectDiffuse - muka * uTanahPeta );
			bawah = muka * tn.rgb * ( uTanahLangit * ( 0.25 + 0.6 * lt ) + uTanahSurya * tn.a ) * ( 0.7 + 0.3 * lt );
		}
		// light that bounces about under cover keeps the shade from going black
		reflectedLight.indirectDiffuse = reflectedLight.indirectDiffuse * ( 0.10 + 0.90 * lt ) + bawah + uPantul * diffuseColor.rgb * ( 1.0 - lt ) * ( 0.25 + 0.75 * tn.a ) * ( 0.45 + 0.55 * tn.rgb * 6.2 );
		reflectedLight.indirectSpecular *= smoothstep( 0.05, 0.75, lt );
		reflectedLight.indirectDiffuse += cahayaLampu( vDunia, wn2 ) * diffuseColor.rgb;
${NYALA_F}
	}
`

type Tambal = (s: WebGLProgramParametersWithUniforms) => void
const ganti = (s: string, a: string, b: string) => {
  if (!s.includes(a)) throw new Error(`shader three.js berubah: ${a}`)
  return s.replace(a, b)
}
const dasarUber: Tambal = (s) => {
  Object.assign(s.uniforms, seragam)
  s.vertexShader = ganti(s.vertexShader, "#include <common>", "#include <common>\n" + PARS_V)
  s.vertexShader = ganti(s.vertexShader, "#include <project_vertex>", MAIN_V + "#include <project_vertex>")
  s.fragmentShader = parsF(s.fragmentShader)
  s.fragmentShader = ganti(s.fragmentShader, "#include <map_fragment>", WARNA_F + PADAT_F)
  s.fragmentShader = ganti(s.fragmentShader, "#include <roughnessmap_fragment>", KASAR_F)
  s.fragmentShader = ganti(s.fragmentShader, "#include <metalnessmap_fragment>", "float metalnessFactor = vBahan.z / 255.0;")
  s.fragmentShader = ganti(s.fragmentShader, "#include <normal_fragment_maps>", NORMAL_F)
  s.fragmentShader = ganti(s.fragmentShader, "#include <aomap_fragment>", TERBUKA_F)
}

const buat = (kunci: string, ...tambal: ReadonlyArray<Tambal>) => {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0 })
  m.onBeforeCompile = (s) => { for (const t of tambal) t(s) }
  m.customProgramCacheKey = () => kunci
  return m
}

/** Bahan umum: dinding, atap, perabot, kendaraan. */
export function bahanPadat(duaSisi = false): MeshStandardMaterial {
  const m = buat(duaSisi ? "padat2" : "padat", dasarUber)
  m.side = duaSisi ? DoubleSide : FrontSide
  m.shadowSide = duaSisi ? DoubleSide : FrontSide
  return m
}

/**
 * Rumah-rumah kota: seperti bahan umum, dengan jendela dan pintu yang digambar di dinding plester (uv: meter di sepanjang
 * dinding, tinggi dari tanah), dan kaki dinding yang teduh karena gangnya sempit. bahan.z: benih, 0 = dinding buta.
 */
export function bahanKota(): MeshStandardMaterial {
  const m = buat("kota", dasarUber, (s) => {
    s.fragmentShader = ganti(s.fragmentShader, PADAT_F, PADAT_F + /* glsl */ `
	float kacaKota = 0.0, nyala = 0.0;
	if ( lapis == ${LAPIS.findIndex(([n]) => n === "plester")} ) {
		halusBayang *= mix( 0.35, 1.0, smoothstep( - 1.0, 6.0, vMeter.y ) );
		diffuseColor.rgb *= mix( 0.62, 1.0, smoothstep( - 0.3, 1.3, vMeter.y ) );
		if ( vBahan.z > 0.5 ) {
			vec2 q = vMeter / vec2( 2.9, 3.15 ), c = floor( q ), f = ( q - c ) * vec2( 2.9, 3.15 ), w = max( fwidth( vMeter ), vec2( 1e-3 ) ) * 0.7;
			vec3 a = fract( sin( vec3( dot( vec3( c, vBahan.z ), vec3( 12.99, 78.23, 3.77 ) ), dot( vec3( c, vBahan.z ), vec3( 39.3, 11.1, 8.31 ) ), dot( vec3( c, vBahan.z ), vec3( 73.1, 52.2, 5.17 ) ) ) ) * 43758.5 );
			float pintu = step( a.y, 0.24 ) * step( c.y, 0.5 ), lebar = mix( 0.5 + 0.42 * a.x, 0.45, pintu ), bawah = mix( 0.95, 0.02, pintu ), atas = 2.3, ada = step( a.z, 0.84 ) * step( 0.0, vMeter.y );
			float kx = smoothstep( lebar + w.x, lebar - w.x, abs( f.x - 1.45 ) ), ky = smoothstep( bawah - w.y, bawah + w.y, f.y ) * smoothstep( atas + w.y, atas - w.y, f.y );
			float kusen = kx * ky * ada;
			kx = smoothstep( lebar - 0.07 + w.x, lebar - 0.07 - w.x, abs( f.x - 1.45 ) ) * smoothstep( 0.02 - w.x, 0.02 + w.x, abs( f.x - 1.45 ) ); ky = smoothstep( bawah + 0.07 - w.y, bawah + 0.07 + w.y, f.y ) * smoothstep( atas - 0.07 + w.y, atas - 0.07 - w.y, f.y );
			kacaKota = kx * ky * ada * ( 1.0 - pintu );
			diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.55, 0.53, 0.48 ), vec3( 0.10, 0.055, 0.03 ), max( pintu, step( 0.6, a.x ) ) ), kusen );
			diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.020, 0.024, 0.028 ) + 0.10 * a.y * a.y, kacaKota );
			nyala = kacaKota * step( 0.48, fract( a.y * 7.3 + a.z ) ) * ( 0.35 + a.x );
		}
	}
`)
    s.fragmentShader = ganti(s.fragmentShader, KASAR_F, KASAR_F + "\troughnessFactor = mix( roughnessFactor, 0.12, kacaKota );\n")
    s.fragmentShader = ganti(s.fragmentShader, "float metalnessFactor = vBahan.z / 255.0;", "float metalnessFactor = 0.0;")
    s.fragmentShader = ganti(s.fragmentShader, TERBUKA_F, TERBUKA_F + "\ttotalEmissiveRadiance += nyala * uMalam * vec3( 1.0, 0.66, 0.34 ) * 1.6;\n")
  })
  m.shadowSide = FrontSide
  return m
}

/** Dataran Jatinangor di luar kota yang dibangun: rumah, pohon dan sawah di dataran, hutan di lereng gunung; hanya corak dari jauh. */
export function bahanJauh(): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ roughness: 1 })
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { tDerau: seragam.tDerau, uMalam: seragam.uMalam })
    s.vertexShader = ganti(ganti(s.vertexShader, "#include <common>", "#include <common>\nvarying vec3 vDunia; varying vec3 vTegak;"), "#include <project_vertex>", "#include <project_vertex>\nvDunia = position; vTegak = normal;")
    s.fragmentShader = ganti(s.fragmentShader, "#include <common>", "#include <common>\nvarying vec3 vDunia; varying vec3 vTegak; uniform sampler2D tDerau; uniform float uMalam; float lampuKota = 0.0;")
    s.fragmentShader = ganti(s.fragmentShader, "#include <map_fragment>", /* glsl */ `
	{
		vec2 p = vDunia.xz;
		// every octave is turned and stretched differently, so that no repeat ever lines up
		const mat2 r1 = mat2( 0.83, 0.56, - 0.56, 0.83 ), r2 = mat2( 0.36, 0.93, - 0.93, 0.36 ), r3 = mat2( 0.62, - 0.78, 0.78, 0.62 );
		vec4 a = texture2D( tDerau, p * 0.000071 ), b = 0.5 * ( texture2D( tDerau, r1 * p * 0.00031 + 0.37 ) + texture2D( tDerau, r3 * p * 0.000193 + 0.71 ).gbra );
		vec4 c = 0.5 * ( texture2D( tDerau, r2 * p * 0.0023 + 0.11 ) + texture2D( tDerau, r1 * p * 0.00137 + 0.53 ).brag ), d = 0.5 * ( texture2D( tDerau, r3 * p * 0.0113 ) + texture2D( tDerau, r2 * p * 0.0071 + 0.29 ).gbra );
		c = clamp( ( c - 0.5 ) * 1.4 + 0.5, 0.0, 1.0 ); b = clamp( ( b - 0.5 ) * 1.4 + 0.5, 0.0, 1.0 ); d = clamp( ( d - 0.5 ) * 1.4 + 0.5, 0.0, 1.0 );
		float lereng = 1.0 - normalize( vTegak ).y, tinggi = vDunia.y + a.r * 160.0 - 80.0;
		float gunung = clamp( smoothstep( 0.012, 0.06, lereng ) + smoothstep( 170.0, 420.0, tinggi ), 0.0, 1.0 );
		vec3 hutan = mix( vec3( 0.020, 0.036, 0.012 ), vec3( 0.052, 0.075, 0.026 ), b.g * 0.6 + c.r * 0.5 ) * ( 0.62 + 0.76 * d.b );
		vec3 ladang = mix( vec3( 0.075, 0.105, 0.034 ), vec3( 0.15, 0.13, 0.062 ), smoothstep( 0.4, 0.7, c.g ) );
		vec3 atap = mix( vec3( 0.17, 0.085, 0.052 ), vec3( 0.19, 0.18, 0.16 ), smoothstep( 0.3, 0.6, d.r ) ) * ( 0.4 + 1.1 * d.g );
		float padat = smoothstep( 0.36, 0.66, b.r * 0.5 + c.b * 0.5 );
		vec3 dataran = mix( mix( hutan * 1.25, ladang, smoothstep( 0.55, 0.75, a.g ) * smoothstep( 5000.0, 11000.0, length( p ) ) ), atap, padat * 0.62 );
		diffuseColor.rgb = mix( dataran, mix( hutan, ladang, smoothstep( 0.62, 0.8, b.b ) * 0.45 * ( 1.0 - smoothstep( 500.0, 900.0, tinggi ) ) ), gunung );
		// under its lights the built-up land glows a little; the lamps themselves are points (lampu.ts)
		lampuKota = mix( padat, 0.0, gunung );
	}`)
    s.fragmentShader = ganti(s.fragmentShader, "#include <emissivemap_fragment>", "totalEmissiveRadiance += vec3( 1.0, 0.72, 0.42 ) * lampuKota * uMalam * 0.035;")
  }
  m.customProgramCacheKey = () => "jauh"
  return m
}

/**
 * Tanah: bahannya sama, tetapi polanya dipecah supaya tak tampak berulang, dan rumput bercampur dengan rumput tipis,
 * tanah dan serasah menurut peta tanah (serasah di bawah pohon, aus di tepi jalan setapak).
 */
export function bahanTanah(): MeshStandardMaterial {
  const L = (n: string) => LAPIS.findIndex(([m]) => m === n)
  return buat("tanah", dasarUber, (s) => {
    s.fragmentShader = ganti(s.fragmentShader, "#include <common>", "#include <common>\nuniform sampler2D tPeta;\nuniform vec4 uPeta;\nvec4 bacaTanah( highp sampler2DArray t, vec2 u, float l, vec2 dx, vec2 dy ) { return textureGrad( t, vec3( u, l ), dx, dy ); }\n// the scan's autumn colours, toned down to the browns of leaves that fall in the tropics\nvec3 pudarDaun( vec3 c ) { return mix( vec3( dot( c, vec3( 0.30, 0.59, 0.11 ) ) ) * vec3( 1.10, 1.0, 0.84 ), c, 0.55 ); }\n")
    s.fragmentShader = ganti(s.fragmentShader, PADAT_F, /* glsl */ `
	bool alami = lapis == ${L("rumput")} || lapis == ${L("serasah")} || lapis == ${L("tanah")};
	{
		vec4 peta = texture2D( tPeta, ( vDunia.xz - uPeta.xy ) * uPeta.zw );
		vec4 dk = texture2D( tDerau, vDunia.xz * 0.13 );
		// the same scan again, turned and larger: no visible grid of tiles from above
		vec2 uv2 = mat2( 0.62, 0.785, - 0.785, 0.62 ) * uvb * 0.31;
		vec3 jauhA = ambil( tAlb, vec3( uv2, float( lapis ) ) ).rgb;
		float jm = alami ? 0.5 : 0.28;
		// leaves, bare earth and thin grass are read only where some of them lies
		vec2 gx = dFdx( vMeter ) * exp2( uBias ), gy = dFdy( vMeter ) * exp2( uBias );
		texA = mix( texA, texA * jauhA * 2.0, jm );
		if ( lapis == ${L("rumput")} ) {
			float ser = clamp( peta.r * 0.95 - 0.52 + ( dk.g - 0.5 ) * 0.9 + ( d1.r - 0.5 ) * 0.5, 0.0, 1.0 );
			float aus = clamp( peta.g * 1.1 - 0.36 + ( dk.r - 0.5 ) * 0.7, 0.0, 1.0 );
			float tipis = clamp( ( d1.g - 0.42 ) * 1.9 + ( dk.g - 0.5 ) * 0.8, 0.0, 1.0 );
			vec2 ut = vMeter / ${LAPIS[L("rumputtipis")]![1].toFixed(2)}, us = vMeter / ${LAPIS[L("serasah")]![1].toFixed(2)}, uh = vMeter / ${LAPIS[L("tanah")]![1].toFixed(2)};
			vec3 c = tint * texA;
			if ( tipis > 0.0 ) c = mix( c, bacaTanah( tAlb, ut, ${L("rumputtipis")}.0, gx / ${LAPIS[L("rumputtipis")]![1].toFixed(2)}, gy / ${LAPIS[L("rumputtipis")]![1].toFixed(2)} ).rgb * ${TIPIS_GLSL}, tipis * 0.55 );
			if ( aus > 0.0 ) {
				vec2 hx = gx / ${LAPIS[L("tanah")]![1].toFixed(2)}, hy = gy / ${LAPIS[L("tanah")]![1].toFixed(2)};
				vec4 ta = bacaTanah( tAlb, uh, ${L("tanah")}.0, hx, hy ), tn = bacaTanah( tNrm, uh, ${L("tanah")}.0, hx, hy );
				tn.b += ta.a * uPadat;
				c = mix( c, ta.rgb * vec3( 0.135, 0.084, 0.045 ), aus );
				texN = mix( texN, tn, aus );
			}
			if ( ser > 0.0 ) {
				vec2 sx = gx / ${LAPIS[L("serasah")]![1].toFixed(2)}, sy = gy / ${LAPIS[L("serasah")]![1].toFixed(2)};
				vec4 ta = bacaTanah( tAlb, us, ${L("serasah")}.0, sx, sy ), tn = bacaTanah( tNrm, us, ${L("serasah")}.0, sx, sy );
				tn.b += ta.a * uPadat;
				c = mix( c, pudarDaun( ta.rgb ) * vec3( 0.120, 0.084, 0.048 ), ser );
				texN = mix( texN, tn, ser );
			}
			diffuseColor.rgb = c * 2.0 * ( 0.82 + 0.36 * d1.r );
		} else {
			if ( lapis == ${L("serasah")} ) {
				// weeds and seedlings green the forest floor in patches
				texA = pudarDaun( texA );
				float liar = smoothstep( 0.42, 0.62, dk.r * 0.62 + d1.g * 0.38 ) * 0.8;
				if ( liar > 0.0 ) texA = mix( texA, bacaTanah( tAlb, vMeter / ${LAPIS[L("rumputtipis")]![1].toFixed(2)}, ${L("rumputtipis")}.0, gx / ${LAPIS[L("rumputtipis")]![1].toFixed(2)}, gy / ${LAPIS[L("rumputtipis")]![1].toFixed(2)} ).rgb * vec3( 0.105, 0.135, 0.030 ) / tint, liar );
			}
			diffuseColor.rgb = tint * texA * 2.0 * ( 0.86 + 0.28 * d1.r );
			// leaves and dust gather on paving under the trees, and moss in the shade
			float ser = clamp( peta.r * 0.8 - 0.42 + ( dk.g - 0.5 ) * 1.1, 0.0, 0.55 ) * ( alami ? 1.0 : 0.75 );
			if ( ser > 0.0 ) {
				vec3 aS = pudarDaun( bacaTanah( tAlb, vMeter / ${LAPIS[L("serasah")]![1].toFixed(2)}, ${L("serasah")}.0, gx / ${LAPIS[L("serasah")]![1].toFixed(2)}, gy / ${LAPIS[L("serasah")]![1].toFixed(2)} ).rgb );
				diffuseColor.rgb = mix( diffuseColor.rgb, aS * vec3( 0.33, 0.208, 0.096 ), ser * step( 0.52, aS.r * 0.8 + dk.a * 0.2 ) );
			}
			float bercak = smoothstep( 0.5, 0.9, dk.r * 0.6 + d1.g * 0.5 );
			diffuseColor.rgb *= 1.0 - 0.24 * bercak * kotor;
		}
	}
`)
    // a lawn or a bed of leaves is a maze of small gaps: far less of the sky glances off it than off a smooth surface
    s.fragmentShader = ganti(s.fragmentShader, "#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n\tif ( alami ) { material.specularColor *= 0.22; material.specularColorBlended *= 0.22; }")
  })
}

/** Marka dan garis lapangan: cat tipis di atas tanah, sedikit terkikis. */
export function bahanMarka(): MeshStandardMaterial {
  const m = buat("marka", dasarUber, (s) => {
    s.fragmentShader = ganti(s.fragmentShader, "#include <alphamap_fragment>", /* glsl */ `
	{
		float aus = texture2D( tDerau, vDunia.xz * 0.9 ).g * 0.6 + texture2D( tDerau, vDunia.xz * 0.11 ).r * 0.5;
		diffuseColor.a *= mix( 1.0, smoothstep( 0.86, 0.5, aus ), kotor );
	}
`)
  })
  m.transparent = true
  m.depthWrite = false
  m.polygonOffset = true
  m.polygonOffsetFactor = -2
  m.polygonOffsetUnits = -4
  return m
}

/**
 * Kaca: pantulan langit di luar, ruangan semu di dalam (dihitung dari arah pandang, bukan geometri), tirai, dan lampu
 * yang menyala acak di malam hari. uv: meter di sepanjang dinding dan tinggi dari lantai ruangnya;
 * bahan: jenis kaca, kadar tirai, peluang menyala, tinggi lantai × 20.
 */
export function bahanKaca(): MeshStandardMaterial {
  const m = buat("kaca", (s) => {
    dasarUber(s)
    s.fragmentShader = ganti(s.fragmentShader, WARNA_F + PADAT_F, /* glsl */ `
	vec3 tint = linier( vWarna.rgb );
	vec4 d1 = texture2D( tDerau, vDunia.xz * 0.021 + vDunia.y * vec2( 0.013, 0.017 ) );
	float kotor = 0.0, halusBayang = 1.0;
	vec4 texN = vec4( 0.5, 0.5, 0.06, 1.0 );
	vec3 dalamnya = vec3( 0.0 );
	float nyala = 0.0, siangnya = 0.15;
	{
		vec3 N0 = normalize( vNormal );
		mat3 tb = kerangka( - vViewPosition, N0, vMeter );
		vec3 arah = normalize( - vViewPosition ) * - 1.0;
		// the ray into the room, in the wall's own axes (x along, y up, z inwards)
		vec3 r = vec3( dot( - arah, tb[ 0 ] ), dot( - arah, tb[ 1 ] ), dot( - arah, - N0 ) );
		// a ray exactly level or square to the wall would never reach a side of the room
		r = mix( r, vec3( 1e-4 ), vec3( lessThan( abs( r ), vec3( 1e-4 ) ) ) );
		r.z = max( r.z, 0.04 );
		float lebar = 6.4, tinggi = vBahan.w / 20.0, dalamR = 5.5;
		float petak = floor( vMeter.x / lebar );
		vec3 p = vec3( mod( vMeter.x, lebar ), mod( vMeter.y, tinggi ), 0.0 );
		vec3 batas = vec3( r.x > 0.0 ? lebar : 0.0, r.y > 0.0 ? tinggi - 0.35 : 0.0, dalamR );
		vec3 t3 = ( batas - p ) / r;
		float t = min( t3.x, min( t3.y, t3.z ) );
		vec3 q = p + r * t;
		float acak = fract( sin( dot( vec2( petak, floor( vDunia.y / max( tinggi, 1.0 ) ) ), vec2( 12.9898, 78.233 ) ) + vWarna.r * 7.0 ) * 43758.5453 );
		vec3 dinding = mix( vec3( 0.46, 0.44, 0.40 ), vec3( 0.36, 0.40, 0.42 ), acak );
		vec3 c;
		if ( t == t3.y ) {
			if ( r.y > 0.0 ) { c = vec3( 0.55 ); float lam = step( 0.42, fract( q.x / 2.1 ) ) * step( fract( q.x / 2.1 ), 0.62 ) * step( 0.18, fract( q.z / 1.9 ) ) * step( fract( q.z / 1.9 ), 0.82 ); nyala += lam * 5.0; }
			else c = vec3( 0.26, 0.23, 0.20 );
		} else if ( t == t3.z ) { c = dinding; if ( q.y < 1.9 && fract( q.x / 1.7 + acak ) < 0.6 ) c *= 0.55; }
		else c = dinding * 0.85;
		// desks and cabinets as a dark band low in the room
		if ( q.y < 0.8 && t != t3.y ) c *= 0.6;
		c *= exp( - q.z * 0.28 );
		// curtains or blinds over some of the panes
		float tirai = step( fract( acak * 7.31 ), vBahan.y / 255.0 ), tutup = 0.0;
		float turun = tinggi * ( 0.35 + 0.6 * fract( acak * 3.77 ) );
		if ( tirai > 0.5 && p.y > tinggi - turun ) { c = mix( vec3( 0.62, 0.60, 0.54 ), vec3( 0.42, 0.46, 0.44 ), acak ) * ( 0.75 + 0.25 * sin( vMeter.y * 140.0 ) ) * 0.8; nyala *= 0.35; tutup = 1.0; }
		float hidup = step( fract( acak * 13.7 ), vBahan.z / 255.0 );
		dalamnya = c * tint * 1.6;
		// by day a room holds a few hundredths of the light outside: only a blind right behind the pane shows its colour
		siangnya = mix( 0.15, 0.5, tutup );
		nyala = ( nyala + 0.9 ) * hidup;
	}
	diffuseColor.rgb = dalamnya * siangnya;
	float frosted = step( 0.5, vBahan.x ) * step( vBahan.x, 1.5 );
	diffuseColor.rgb = mix( diffuseColor.rgb, tint * 0.55, frosted * 0.8 );
`)
    s.fragmentShader = ganti(s.fragmentShader, NORMAL_F, /* glsl */ `
	{
		// panes are never perfectly flat: each bends the reflection a little
		vec2 g = ( texture2D( tDerau, vMeter * 0.09 ).rg - 0.5 ) * 0.022;
		mat3 tb = kerangka( - vViewPosition, normal, vMeter );
		normal = normalize( tb * vec3( g, 1.0 ) );
	}
`)
    s.fragmentShader = ganti(s.fragmentShader, KASAR_F, "float roughnessFactor = mix( 0.045, 0.4, frosted );\n")
    s.fragmentShader = ganti(s.fragmentShader, "float metalnessFactor = vBahan.z / 255.0;", "float metalnessFactor = 0.0;")
    s.fragmentShader = ganti(s.fragmentShader, "#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n\tmaterial.specularColor = vec3( 0.075 );\n\tmaterial.specularColorBlended = vec3( 0.075 );\n")
    s.fragmentShader = ganti(s.fragmentShader, NYALA_F, "totalEmissiveRadiance += dalamnya * nyala * vec3( 1.0, 0.86, 0.62 ) * uMalam * 2.4;\n\t\treflectedLight.indirectSpecular = pantulSekitar( reflectedLight.indirectSpecular, vDunia, geometryViewDir, normal, 0.075 );")
  })
  return m
}

/**
 * Kaca bening: apa yang di baliknya sungguh terlihat. Warnanya dikeluarkan sudah dikalikan alfa, jadi pantulan langit tetap
 * utuh walau kacanya tembus: alfa = debu + pantulan Fresnel. bahan.y: tebal lapisan debu.
 */
export function bahanBening(): MeshStandardMaterial {
  const m = buat("bening", (s) => {
    dasarUber(s)
    s.fragmentShader = ganti(s.fragmentShader, WARNA_F + PADAT_F, /* glsl */ `
	vec3 tint = linier( vWarna.rgb );
	float halusBayang = 1.0;
	vec4 texN = vec4( 0.5, 0.5, 0.06, 1.0 );
	float debu = vBahan.y / 255.0 * ( 0.35 + 1.0 * texture2D( tDerau, vec2( vMeter.x * 0.31, vMeter.y * 0.045 ) + vDunia.xz * 0.003 ).g );
	diffuseColor.rgb = tint * debu;
`)
    s.fragmentShader = ganti(s.fragmentShader, NORMAL_F, /* glsl */ `
	{
		vec2 g = ( texture2D( tDerau, vMeter * 0.09 + vDunia.xz * 0.01 ).rg - 0.5 ) * 0.03;
		mat3 tb = kerangka( - vViewPosition, normal, vMeter );
		normal = normalize( tb * vec3( g, 1.0 ) );
	}
`)
    s.fragmentShader = ganti(s.fragmentShader, KASAR_F, "float roughnessFactor = 0.05;\n")
    s.fragmentShader = ganti(s.fragmentShader, NYALA_F, NYALA_F + "\n\t\treflectedLight.indirectSpecular = pantulSekitar( reflectedLight.indirectSpecular, vDunia, geometryViewDir, normal, 0.075 );")
    s.fragmentShader = ganti(s.fragmentShader, "float metalnessFactor = vBahan.z / 255.0;", "float metalnessFactor = 0.0;")
    s.fragmentShader = ganti(s.fragmentShader, "#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n\tmaterial.specularColor = vec3( 0.075 );\n\tmaterial.specularColorBlended = vec3( 0.075 );\n")
    s.fragmentShader = ganti(s.fragmentShader, "#include <opaque_fragment>", /* glsl */ `
	float miring = 1.0 - abs( dot( normal, normalize( vViewPosition ) ) );
	gl_FragColor = vec4( outgoingLight, clamp( debu + 0.075 + 0.925 * miring * miring * miring * miring * miring, 0.0, 1.0 ) );
`)
    s.fragmentShader = ganti(s.fragmentShader, "#include <premultiplied_alpha_fragment>", "")
  })
  m.transparent = true
  m.premultipliedAlpha = true
  m.depthWrite = false
  m.side = DoubleSide
  return m
}

export interface TeksturDaun {
  readonly warna: Texture
  readonly normal: Texture
}

/**
 * Daun: kartu rumpun daun dari larik tekstur sendiri, dua sisi, tembus cahaya, bergoyang. Atribut `bahan`: lapis
 * rumpun, kedalaman di dalam tajuk (0 luar … 255 dalam), kelenturan, ragam; `warna`: warna daun dan nada bunganya.
 */
/**
 * Petak daun sebuah kartu: byte lapisnya juga menyimpan berapa kali polanya diulang (dibalik acak supaya tak kentara).
 * Kartu berulang memakai kisi kedua yang bergeser setengah petak, untuk menutup celah di antara rumpunnya.
 */
const PETAK_DAUN = /* glsl */ `
const float TAJAM = 0.45;
uniform float uRasio;
vec3 petakDaun( vec2 uv, float b, float geser, out vec2 dx, out vec2 dy, out float ada ) {
	float n = floor( ( b + 0.5 ) / 32.0 ) + 1.0, lapis = floor( b + 0.5 ) - 32.0 * ( n - 1.0 );
	vec2 q = uv * n + geser, c = clamp( floor( q ), vec2( 0.0 ), vec2( n - 1.0 + 2.0 * geser ) );
	// cells of the shifted grid that the card's edge would cut are left out
	ada = geser == 0.0 ? 1.0 : step( 0.5, min( min( c.x, c.y ), min( n - c.x, n - c.y ) ) );
	dx = dFdx( q ) * TAJAM * uRasio; dy = dFdy( q ) * TAJAM * uRasio;
	q -= c;
	vec2 balik = step( 0.5, fract( sin( vec2( dot( c, vec2( 12.7, 31.1 ) ), dot( c, vec2( 26.9, 18.3 ) ) ) + lapis + geser * 7.0 ) * 437.5 ) ) * step( 1.5, n );
	// cells 28 to 30 hang or stand: mirrored left to right only
	balik.y *= 1.0 - step( 27.5, lapis ) * step( lapis, 30.5 );
	return vec3( mix( q, 1.0 - q, balik ), lapis );
}
// where a leaf is smaller than a pixel its picture is a haze anyway: one plain read does, instead of several along the slant
vec4 lihatDaun( sampler2DArray t, vec3 u, vec2 dx, vec2 dy ) {
	float m = 0.5 * log2( max( dot( dx, dx ), dot( dy, dy ) ) * 262144.0 );
	return m > 1.6 ? textureLod( t, u, m - 0.35 ) : textureGrad( t, u, dx, dy );
}
// the leaf at this spot: which of the two grids covers it, and how much
float pilihDaun( sampler2DArray t, vec2 uv, float b, out vec3 u, out vec2 dx, out vec2 dy ) {
	float ada, a;
	u = petakDaun( uv, b, 0.0, dx, dy, ada );
	a = lihatDaun( t, u, dx, dy ).a;
	if ( b > 31.5 ) {
		vec2 ex, ey;
		vec3 v = petakDaun( uv, b, 0.5, ex, ey, ada );
		float c = ada > 0.5 ? lihatDaun( t, v, ex, ey ).a : 0.0;
		if ( c > a ) { a = c; u = v; dx = ex; dy = ey; }
	}
	return a;
}
`

/**
 * Butiran tajuk: selagi daun lebih kecil dari satu piksel, sebuah kartu bukan lagi gambar daun melainkan gerombol daun
 * yang renggang. Butirannya selebar kira-kira dua piksel dan terkunci di ruang, jadi tidak ikut bergeser dengan kamera.
 */
const BUTIR_DAUN = /* glsl */ `
uniform float uPiksel;
const mat3 PUTAR = mat3( 0.80, 0.36, -0.48, -0.60, 0.48, -0.64, 0.0, 0.80, 0.60 );
float butirDaun( vec3 p ) {
	float b = log2( max( 0.07, length( cameraPosition - p ) * uPiksel * 1.6 ) ), b0 = floor( b );
	vec3 q = PUTAR * p;
	return mix( textureLod( tButir, q * exp2( - b0 - 5.0 ), 0.0 ).r, textureLod( tButir, q * exp2( - b0 - 6.0 ), 0.0 ).r, b - b0 );
}
`

export function bahanDaun(tek: TeksturDaun): { bahan: MeshStandardMaterial; awal: MeshStandardMaterial; dalam: MeshDepthMaterial; tekstur: (t: TeksturDaun) => void } {
  const tDaun = { value: tek.warna }, tDaunN = { value: tek.normal }
  const angin = /* glsl */ `
uniform float uWaktu;
uniform float uAngin;
vec3 goyang( vec3 p, vec3 akar, float lentur, float fase ) {
	float t = uWaktu, k = uAngin * lentur;
	float besar = sin( t * 0.9 + akar.x * 0.11 + akar.z * 0.07 ) + 0.5 * sin( t * 1.7 + akar.x * 0.23 );
	vec3 d = vec3( besar * 0.055, 0.0, besar * 0.03 ) * k * max( p.y - akar.y, 0.0 ) * 0.12;
	d += vec3( sin( t * 3.1 + fase * 6.28 + p.y ), sin( t * 2.6 + fase * 9.1 ) * 0.6, cos( t * 2.9 + fase * 7.7 ) ) * 0.035 * k;
	return p + d;
}
`
  // two passes: the first lays down depth where there is leaf, the second shades only the leaves in front
  const vertex: Tambal = (s) => {
    Object.assign(s.uniforms, seragam, { tDaun, tDaunN })
    s.vertexShader = ganti(s.vertexShader, "#include <common>", "#include <common>\ninvariant gl_Position;\n" + PARS_V + angin + "\n#ifdef USE_INSTANCING\nattribute vec4 rupa;\n#endif\nvarying vec4 vRupa;\n")
    s.vertexShader = ganti(s.vertexShader, "#include <project_vertex>", MAIN_V + /* glsl */ `
	vec4 mvPosition;
	{
		vec4 dw = vec4( transformed, 1.0 );
		vec3 akar = vec3( 0.0 );
		vRupa = vec4( 1.0 );
		#ifdef USE_INSTANCING
			dw = instanceMatrix * dw;
			akar = instanceMatrix[ 3 ].xyz;
			vRupa = rupa;
		#endif
		dw = modelMatrix * dw;
		dw.xyz = goyang( dw.xyz, akar, bahan.z / 255.0, bahan.w / 255.0 );
		vDunia = dw.xyz;
		mvPosition = viewMatrix * dw;
		gl_Position = projectionMatrix * mvPosition;
	}
`)
  }
  const awal = new MeshStandardMaterial({ side: DoubleSide })
  awal.colorWrite = false
  awal.customProgramCacheKey = () => "daun-awal"
  awal.onBeforeCompile = (s) => {
    vertex(s)
    s.fragmentShader = /* glsl */ `
precision highp sampler2DArray;
precision highp sampler3D;
uniform sampler2DArray tDaun;
uniform sampler3D tRanting;
uniform sampler3D tButir;
varying vec2 vMeter;
varying vec3 vDunia;
flat varying vec4 vBahan;
varying vec4 vRupa;
uniform float uAcak;
${PETAK_DAUN}
${BUTIR_DAUN}
void main() {
	vec2 dx, dy;
	vec3 uvd;
	float a = pilihDaun( tDaun, vMeter, vBahan.x, uvd, dx, dy );
	// keep the crown as dense far away as it is near: alpha loses coverage in the smaller mipmaps
	float mip = max( 0.0, 0.5 * log2( max( dot( dx, dx ), dot( dy, dy ) ) * 262144.0 ) );
	a *= 1.0 + 0.16 * mip;
	// from afar a twig is a haze of leaves, not a solid shape: let its edge thin out over the samples of the pixel
	float w = mix( max( fwidth( a ), 1e-4 ) * 0.5, 0.34, smoothstep( 1.6, 4.2, mip ) );
	a = smoothstep( 0.5 - w, 0.5 + w, a );
	a += ( fract( 52.9829189 * fract( dot( gl_FragCoord.xy + 31.7, vec2( 0.00583715, 0.06711056 ) ) ) ) - 0.5 ) * 0.5 * a * ( 1.0 - a ) * 4.0 * step( 1.2, mip );
	vec3 muka = normalize( cross( dFdx( vDunia ), dFdy( vDunia ) ) );
	a *= smoothstep( 0.06, 0.30, abs( dot( muka, normalize( cameraPosition - vDunia ) ) ) );
	// what follows only takes away: the gaps between the leaves can stop here
	if ( a <= 0.02 ) discard;
	// cut the card up into clusters of leaves, fixed in space, and drop cards seen on edge: neither the card's outline
	// nor its slant may show in the crown
	float pecah = smoothstep( 0.6, 2.0, mip );
	if ( pecah > 0.0 ) {
		float rumpun = texture( tRanting, PUTAR * vDunia * 0.29, -0.7 ).a;
		a *= mix( 1.0, smoothstep( 0.30, 0.56, butirDaun( vDunia ) * 0.72 + rumpun * 0.28 ), pecah );
	}
	if ( a <= 0.02 ) discard;
	// one level of detail comes in before the other goes: half way both are whole, so the crown never thins
	if ( vRupa.a < 0.999 ) {
		float derauLayar = fract( 52.9829189 * fract( dot( gl_FragCoord.xy, vec2( 0.06711056, 0.00583715 ) ) ) );
		a *= clamp( vRupa.a * 1.35 - 0.35 * derauLayar, 0.0, 1.0 );
		if ( a <= 0.02 ) discard;
	}
	// a leaf edge that covers part of a pixel is there in that share of the frames, which pasca.ts gathers
	if ( a < clamp( fract( 52.9829189 * fract( dot( gl_FragCoord.xy + uAcak * 5.588238, vec2( 0.06711056, 0.00583715 ) ) ) ), 0.03, 0.97 ) ) discard;
	gl_FragColor = vec4( 0.0, 0.0, 0.0, a );
}`
  }
  const bahan = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, side: DoubleSide })
  bahan.depthFunc = EqualDepth
  bahan.depthWrite = false
  bahan.shadowSide = DoubleSide
  bahan.customProgramCacheKey = () => "daun"
  bahan.onBeforeCompile = (s) => {
    vertex(s)
    s.fragmentShader = parsF(s.fragmentShader, "\n#define TEMBUS\nprecision highp sampler3D;\nuniform sampler3D tRanting;\nuniform sampler3D tButir;\nuniform sampler2DArray tDaun;\nuniform sampler2DArray tDaunN;\nvarying vec4 vRupa;\n" + PETAK_DAUN + BUTIR_DAUN)
    s.fragmentShader = ganti(s.fragmentShader, "#include <map_fragment>", /* glsl */ `
	vec2 ddx, ddy;
	vec3 uvd;
	pilihDaun( tDaun, vMeter, vBahan.x, uvd, ddx, ddy );
	vec3 texA = lihatDaun( tDaun, uvd, ddx, ddy ).rgb, texR = max( textureLod( tDaun, uvd, 6.0 ).rgb, vec3( 0.02 ) );
	// a leaf in the light against the dark between the leaves: more contrast than the flat scans have
	texA = texR * pow( texA / texR, vec3( 2.1 ) ) * 0.94;
	vec4 texN = lihatDaun( tDaunN, uvd, ddx, ddy );
	float dalamTajuk = vBahan.y / 255.0;
	vec3 tint = linier( vWarna.rgb ) * linier( vRupa.rgb );
	float bunga = step( 0.5, vWarna.a );
	// straw and scaly conifer twigs are fine all over: no patches of light and dark the size of a hand
	float lapisDaun = mod( vBahan.x + 0.5, 32.0 ), halusSerat = step( 24.0, lapisDaun ) * step( lapisDaun, 25.0 ), halusCemara = step( 25.0, lapisDaun ) * step( lapisDaun, 26.0 ), serat = 1.0 - 0.78 * halusSerat - 0.5 * halusCemara;
	diffuseColor.rgb = texA * mix( tint * vec3( 1.62, 1.50, 2.05 ), vec3( 1.0 ), bunga );
	float kotor = 0.0;
	// deep in the crown little sky is left: the gaps between the clumps go dark, as in every photograph of a tree
	float halusBayang = ( 1.0 - 0.72 * dalamTajuk ) * ( 1.0 - 0.55 * dalamTajuk );
	// twigs: light and dark at the size of a handful of leaves, tied to the place and not to the card, so that a card's outline does not show
	vec3 pr = PUTAR * vDunia;
	vec4 rt = texture( tRanting, pr * 0.47, -0.7 ) - 0.5, rs = texture( tRanting, pr.yzx * 0.105 + 0.31, -0.7 ) - 0.5;
	float ranting = ( rt.a * 1.25 + rs.a * 0.85 ) * serat;
	// leaves smaller than a pixel still glint and shade one another: grains of light and dark about two pixels wide,
	// fixed in space, that take over where the picture of the leaves blurs
	float mipD = 0.5 * log2( max( dot( ddx, ddx ), dot( ddy, ddy ) ) * 262144.0 );
	float butiran = ( butirDaun( vDunia ) - 0.62 ) * 2.2;
	butiran *= smoothstep( 0.4, 2.4, mipD ) * ( 1.0 - 0.4 * bunga );
	diffuseColor.rgb *= mix( 1.0, clamp( 1.0 + ranting * 1.05, 0.42, 1.55 ), 1.0 - 0.5 * bunga );
	diffuseColor.rgb *= 1.0 + butiran * vec3( 0.62, 0.58, 0.40 );
	halusBayang *= clamp( 0.92 + ranting * 0.9, 0.35, 1.15 ) * ( 1.0 + 0.5 * butiran );
`)
    s.fragmentShader = ganti(s.fragmentShader, "#include <roughnessmap_fragment>", "float roughnessFactor = 0.588;")
    s.fragmentShader = ganti(s.fragmentShader, "#include <metalnessmap_fragment>", "float metalnessFactor = 0.0;")
    s.fragmentShader = ganti(s.fragmentShader, "#include <normal_fragment_begin>", /* glsl */ `
	// the crown's own normal lights a card; the leaves' normal only ruffles it
	vec3 normal = normalize( vNormal );
	vec3 nonPerturbedNormal = normal;
	vec3 nMuka = normalize( cross( dFdx( vViewPosition ), dFdy( vViewPosition ) ) );
	{
		mat3 tb = kerangka( - vViewPosition, nMuka, vMeter );
		vec3 mn = vec3( texN.xy * 2.0 - 1.0, 0.0 );
		mn.z = sqrt( max( 0.0, 1.0 - dot( mn.xy, mn.xy ) ) );
		normal = normalize( normal * 1.25 + tb * vec3( mn.xy * 1.5, 0.0 ) + nMuka * 0.12 + ( viewMatrix * vec4( ( rt.rgb * 1.7 + rs.rgb * 1.1 ) * serat, 0.0 ) ).xyz );
	}
`)
    s.fragmentShader = ganti(s.fragmentShader, "#include <normal_fragment_maps>", "")
    // seen from a few metres a crown hardly glints: each leaf tilts its own way, and white sheen would wash the green out
    s.fragmentShader = ganti(s.fragmentShader, "#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n\tmaterial.specularColor *= 0.3; material.specularColorBlended *= 0.3;")
    s.fragmentShader = ganti(s.fragmentShader, "#include <opaque_fragment>", "#include <opaque_fragment>\n\tgl_FragColor.a = 0.0; // it sways: see mKumpul in pasca.ts")
    // the sheen of a rough leaf needs no reflection lookup: the sky's mean light will do
    s.fragmentShader = ganti(s.fragmentShader, "#include <lights_fragment_maps>", "irradiance += getIBLIrradiance( geometryNormal );\n\tradiance += irradiance * RECIPROCAL_PI * 0.55;\n")
    s.fragmentShader = ganti(s.fragmentShader, "#include <aomap_fragment>", TERBUKA_F.replace(NYALA_F, "") + /* glsl */ `
	#if NUM_DIR_LIGHTS > 0
	{
		// light through the leaves: yellow-green, strongest looking towards the sun
		vec3 L = directionalLights[ 0 ].direction;
		reflectedLight.directDiffuse *= ( 1.0 - 0.6 * dalamTajuk * dalamTajuk ) * clamp( 1.0 + 0.75 * butiran, 0.2, 1.8 );
		reflectedLight.directSpecular *= 1.0 - 0.8 * dalamTajuk;
		float balik = pow( saturate( dot( - geometryViewDir, L ) ), 3.0 );
		float tembus = saturate( - dot( normal, L ) * 0.6 + 0.45 );
		vec3 lewat = diffuseColor.rgb * vec3( 1.22, 1.26, 0.55 );
		reflectedLight.directDiffuse += lewat * directionalLights[ 0 ].color * bayang * ( 0.20 * tembus + 0.34 * balik ) * ( 1.0 - 0.45 * dalamTajuk );
		// strands of straw shade one another by the hundred: an even half-light, not the blotches of a shadow map
		if ( halusSerat > 0.5 ) reflectedLight.directDiffuse = mix( reflectedLight.directDiffuse, diffuseColor.rgb * RECIPROCAL_PI * directionalLights[ 0 ].color * ( 0.11 + 0.34 * saturate( dot( normalize( vNormal ), L ) ) ), 0.6 );
		// what has already passed through other leaves: a dim green glow inside the crown
		reflectedLight.indirectDiffuse += diffuseColor.rgb * vec3( 1.1, 1.1, 0.8 ) * directionalLights[ 0 ].color * ( 0.030 * ( 1.0 - 0.6 * dalamTajuk ) );
		// and skylight handed on from leaf to leaf: even under an eave foliage is never black
		reflectedLight.indirectDiffuse += diffuseColor.rgb * uTanahLangit * ( 0.054 * ( 1.0 - 0.5 * dalamTajuk ) );
	}
	#endif
`)
  }
  const dalam = new MeshDepthMaterial({ depthPacking: RGBADepthPacking, side: DoubleSide, alphaTest: 0.42 })
  dalam.customProgramCacheKey = () => "daun-bayang"
  dalam.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, { uWaktu: { value: 0 }, uAngin: { value: 0 }, uRasio: { value: 1 }, tDaun })
    s.vertexShader = ganti(s.vertexShader, "#include <common>", "#include <common>\nattribute vec4 bahan;\nvarying vec2 vMeter;\nflat varying float vLapis;\n")
    s.vertexShader = ganti(s.vertexShader, "#include <begin_vertex>", "#include <begin_vertex>\n\tvMeter = bukaMeter( uv );\n\tvLapis = bahan.x;\n")
    s.fragmentShader = ganti(s.fragmentShader, "#include <common>", "#include <common>\nprecision highp sampler2DArray;\nuniform sampler2DArray tDaun;\nvarying vec2 vMeter;\nflat varying float vLapis;\n" + PETAK_DAUN)
    s.fragmentShader = ganti(s.fragmentShader, "#include <map_fragment>", "vec2 ddx, ddy; vec3 uvd; diffuseColor.a = pilihDaun( tDaun, vMeter, vLapis, uvd, ddx, ddy );")
  }
  const tekstur = (t: TeksturDaun) => {
    tDaun.value.dispose(); tDaunN.value.dispose()
    tDaun.value = t.warna; tDaunN.value = t.normal
  }
  return { bahan, awal, dalam, tekstur }
}

/** Tinggi tanah di titik dunia (x, z): dua segitiga yang sama dengan jaring tanahnya. */
export const GLSL_MEDAN = /* glsl */ `
uniform highp sampler2D tMedan;
float tinggiMedan( vec2 q ) {
	vec2 f = clamp( vec2( q.x - ${KISI.x0.toFixed(1)}, - q.y - ${KISI.y0.toFixed(1)} ) / ${KISI.s.toFixed(1)}, vec2( 0.0 ), vec2( ${(KISI.nx - 1.001).toFixed(3)}, ${(KISI.ny - 1.001).toFixed(3)} ) );
	ivec2 i = ivec2( floor( f ) );
	vec2 u = f - vec2( i );
	float a = texelFetch( tMedan, i, 0 ).r, b = texelFetch( tMedan, i + ivec2( 1, 0 ), 0 ).r, c = texelFetch( tMedan, i + ivec2( 1, 1 ), 0 ).r, d = texelFetch( tMedan, i + ivec2( 0, 1 ), 0 ).r;
	return u.x >= u.y ? a + ( b - a ) * u.x + ( c - b ) * u.y : a + ( c - d ) * u.x + ( d - a ) * u.y;
}
`

/** bilah: rumput pangkas dekat kaki; jauh: rumpun yang lebih kasar di sekitarnya; liar: rumput tinggi di tanah berserasah; gugur: daun kering. */
export type JenisRumput = "bilah" | "jauh" | "liar" | "gugur"

/** Rumput dan daun gugur (rumput.ts): seluruh bentuknya dihitung di shader titik, warnanya dari peta tanah yang sama. */
export function bahanRumput(jenis: JenisRumput, u: Record<"tLapis" | "uPusat" | "uPetak" | "uDalam", IUniform>): MeshStandardMaterial {
  const m = new MeshStandardMaterial({ color: 0xffffff, roughness: 1, metalness: 0, side: DoubleSide })
  const L = (n: string) => LAPIS.findIndex(([k]) => k === n)
  m.customProgramCacheKey = () => "rumput-" + jenis
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, seragam, u)
    s.vertexShader = ganti(s.vertexShader, "#include <common>", "#include <common>\n" + /* glsl */ `
attribute vec4 aLetak;
attribute vec4 aBilah;
uniform sampler2D tLapis;
uniform sampler2D tPeta;
uniform vec4 uPeta;
uniform sampler2D tDerau;
uniform vec2 uPusat;
uniform float uPetak;
uniform float uDalam;
uniform float uWaktu;
uniform float uAngin;
varying vec2 vMeter;
varying vec3 vDunia;
varying vec4 vWarna;
flat varying vec4 vBahan;
float acakR( float s ) { return fract( sin( s * 91.7 + aLetak.w * 311.3 + aBilah.w * 127.1 ) * 43758.5453 ); }
${GLSL_MEDAN}`)
    s.vertexShader = ganti(s.vertexShader, "#include <beginnormal_vertex>", /* glsl */ `
	vec3 letakR, objectNormal;
	{
		vec2 c = aLetak.xy + uPetak * floor( ( uPusat - aLetak.xy ) / uPetak + 0.5 );
		float cs = cos( aLetak.z ), sn = sin( aLetak.z );
		vec2 akar = c + mat2( cs, sn, - sn, cs ) * aBilah.xy;
		float jarak = distance( akar, cameraPosition.xz ), tepi = distance( akar, uPusat ) / ( uPetak * 0.5 );
		vec4 k = texture2D( tLapis, ( akar - uPeta.xy ) * uPeta.zw ), peta = texture2D( tPeta, ( akar - uPeta.xy ) * uPeta.zw );
		vec4 dk = texture2D( tDerau, akar * 0.13 );
		float dasar = tinggiMedan( akar );
		vec4 d1 = texture2D( tDerau, akar * 0.021 + dasar * vec2( 0.013, 0.017 ) );
		float ser = clamp( peta.r * 0.95 - 0.52 + ( dk.g - 0.5 ) * 0.9 + ( d1.r - 0.5 ) * 0.5, 0.0, 1.0 );
		float aus = clamp( peta.g * 1.1 - 0.36 + ( dk.r - 0.5 ) * 0.7, 0.0, 1.0 );
		float tipis = clamp( ( d1.g - 0.42 ) * 1.9 + ( dk.g - 0.5 ) * 0.8, 0.0, 1.0 );
		float pudar = ( 1.0 - smoothstep( 0.72, 0.98, tepi ) ) * ( uDalam > 0.0 ? smoothstep( uDalam, uDalam * 1.6, jarak ) : 1.0 );
		float a1 = acakR( 1.0 ), a2 = acakR( 2.0 ), a3 = acakR( 3.0 );
		float y0 = dasar + k.b * 2.0;
		vec3 akar3 = vec3( akar.x, y0, akar.y );
		${jenis === "gugur" ? /* glsl */ `
		// more leaves lie on soil and lawn than on paving, which is swept; the wind sweeps them into drifts
		float banyak = clamp( peta.r * 1.25 - 0.10 + ( dk.r - 0.5 ) * 0.7, 0.0, 1.0 ) * mix( 0.42, 0.9, max( k.r, k.g ) );
		float ada = step( 0.9, k.a ) * step( aLetak.w, banyak ) * pudar;
		float p = mix( 0.022, 0.055, a1 * a1 ) * ada, l = p * mix( 0.75, 1.25, a2 ), ar = a3 * 6.2831853;
		vec2 d = vec2( cos( ar ), sin( ar ) ), sm = vec2( - d.y, d.x );
		float lengkung = mix( - 0.12, 0.5, acakR( 4.0 ) );
		letakR = akar3 + vec3( d.x, 0.0, d.y ) * position.x * p + vec3( sm.x, 0.0, sm.y ) * position.y * l + vec3( 0.0, 0.006 + abs( position.z * lengkung ) * p, 0.0 );
		objectNormal = normalize( vec3( - d.x * position.x * lengkung * 0.8 - sm.x * position.y * lengkung * 1.6, 1.0, - d.y * position.x * lengkung * 0.8 - sm.y * position.y * lengkung * 1.6 ) );
		float w0 = acakR( 5.0 );
		vec3 warnaD = w0 < 0.46 ? vec3( 0.155, 0.082, 0.036 ) : w0 < 0.70 ? vec3( 0.27, 0.165, 0.058 ) : w0 < 0.84 ? vec3( 0.36, 0.27, 0.075 ) : w0 < 0.94 ? vec3( 0.12, 0.13, 0.040 ) : vec3( 0.21, 0.066, 0.038 );
		vWarna = vec4( warnaD * mix( 0.7, 1.25, acakR( 6.0 ) ) * ( 1.0 - 0.25 * step( abs( position.y ), 0.01 ) ), 0.0 );
		vMeter = vec2( 1.0, 0.0 );` : /* glsl */ `
		float t = position.y;
		vec3 hijau = mix( ${HIJAU_GLSL}, ${TIPIS_GLSL}, tipis * 0.55 ) * ( 0.82 + 0.36 * d1.r );
		${jenis === "liar" ? /* glsl */ `
		// unmown: tall arching blades in patches, never where people walk
		float ada = step( 0.55, k.g ) * step( 0.9, k.a ) * smoothstep( 0.40, 0.56, dk.r * 0.62 + d1.g * 0.38 ) * step( aLetak.w, 0.94 ) * ( 1.0 - aus );
		float h = mix( 0.12, 0.46, a1 * a1 ) * ( 0.55 + 0.9 * dk.b ) * ada * pudar, lebar = mix( 0.0045, 0.0085, a2 ), rebah = mix( 0.35, 1.25, a3 );
		hijau = mix( vec3( 0.078, 0.118, 0.030 ), vec3( 0.175, 0.170, 0.062 ), a2 * 0.7 );` : jenis === "jauh" ? /* glsl */ `
		float ada = step( 0.55, k.r ) * ( 1.0 - smoothstep( 0.35, 0.75, ser ) ) * ( 1.0 - 0.8 * aus );
		float h = mix( 0.045, 0.085, a1 ) * ( 0.7 + 0.6 * dk.r ) * ada * pudar, lebar = mix( 0.009, 0.017, a2 ), rebah = mix( 0.2, 1.0, a3 );` : /* glsl */ `
		float ada = step( 0.55, k.r ) * step( a3, 1.12 - ser * 1.3 - aus * 0.8 ) * ( 1.0 - 0.45 * aus );
		float h = mix( 0.026, 0.062, a1 * a1 ) * ( 0.75 + 0.6 * dk.r ) * ada * pudar, lebar = mix( 0.0042, 0.0080, a2 ), rebah = mix( 0.25, 1.35, a3 );`}
		if ( h < 0.004 ) lebar = 0.0;
		float ar = aBilah.z + aLetak.z;
		vec2 d = vec2( cos( ar ), sin( ar ) ), sm = vec2( - d.y, d.x );
		float hembus = ( sin( uWaktu * 1.9 + akar.x * 0.9 + akar.y * 0.6 ) + 0.5 * sin( uWaktu * 4.3 + a1 * 6.28 ) ) * uAngin * ${jenis === "liar" ? "0.16" : "0.09"};
		float r = rebah * t * t;
		letakR = akar3 + vec3( d.x, 0.0, d.y ) * h * ( r + hembus * t * t ) + vec3( sm.x, 0.0, sm.y ) * position.x * lebar * 0.5 + vec3( 0.0, h * ( t - 0.36 * r ), 0.0 );
		vec3 N = normalize( cross( vec3( sm.x, 0.0, sm.y ), vec3( d.x * 2.0 * rebah * t, 1.0 - 0.72 * rebah * t, d.y * 2.0 * rebah * t ) ) );
		N *= N.y < 0.0 ? - 1.0 : 1.0;
		// lit mostly as the lawn as a whole is, each blade turning a little out of it
		objectNormal = normalize( N * 0.75 + vec3( 0.0, 1.0, 0.0 ) + vec3( sm.x, 0.0, sm.y ) * position.x * 0.35 );
		hijau *= mix( 0.72, 1.45, acakR( 5.0 ) );
		if ( acakR( 6.0 ) < ${jenis === "liar" ? "0.16" : "0.07"} ) hijau = mix( hijau, vec3( 0.30, 0.235, 0.105 ), 0.75 );
		vWarna = vec4( hijau * mix( 0.62, 1.28, t ), 0.0 );
		vMeter = vec2( t, 1.0 );`}
		vBahan = vec4( ${L("rumput")}.0, 0.0, 0.0, 127.0 );
		vDunia = letakR;
	}
	#ifdef USE_TANGENT
		vec3 objectTangent = vec3( tangent.xyz );
	#endif
`)
    s.vertexShader = ganti(s.vertexShader, "#include <begin_vertex>", "vec3 transformed = letakR;")
    s.fragmentShader = parsF(s.fragmentShader, "\n#define TEMBUS\n")
    s.fragmentShader = ganti(s.fragmentShader, "#include <map_fragment>", /* glsl */ `
	float kotor = 0.0, halusBayang = mix( 0.55, 1.0, vMeter.x );
	diffuseColor.rgb = vWarna.rgb;
`)
    s.fragmentShader = ganti(s.fragmentShader, "#include <roughnessmap_fragment>", `float roughnessFactor = ${jenis === "gugur" ? "0.78" : "0.58"} - 0.3 * uBasah;`)
    s.fragmentShader = ganti(s.fragmentShader, "#include <lights_physical_fragment>", "#include <lights_physical_fragment>\n\tmaterial.specularColor *= 0.3; material.specularColorBlended *= 0.3;")
    s.fragmentShader = ganti(s.fragmentShader, "#include <opaque_fragment>", "#include <opaque_fragment>\n\tgl_FragColor.a = 0.0; // it sways: see mKumpul in pasca.ts")
    s.fragmentShader = ganti(s.fragmentShader, "#include <normal_fragment_begin>", "vec3 normal = normalize( vNormal );\n\tvec3 nonPerturbedNormal = normal;")
    s.fragmentShader = ganti(s.fragmentShader, "#include <normal_fragment_maps>", "")
    s.fragmentShader = ganti(s.fragmentShader, "#include <aomap_fragment>", TERBUKA_F + /* glsl */ `
	#if NUM_DIR_LIGHTS > 0
	if ( vMeter.y > 0.5 ) {
		// sun through the blades, brightest when looking towards it
		float balik = pow( saturate( dot( - geometryViewDir, directionalLights[ 0 ].direction ) ), 3.0 );
		reflectedLight.directDiffuse += diffuseColor.rgb * vec3( 1.35, 1.2, 0.5 ) * directionalLights[ 0 ].color * bayang * vMeter.x * ( 0.05 + 0.22 * balik );
	}
	#endif
`)
  }
  return m
}

/** Air: beriak, memantulkan langit, hijau keruh atau biru kolam menurut warnanya. */
export function bahanAir(): MeshStandardMaterial {
  const m = buat("air", (s) => {
    dasarUber(s)
    s.fragmentShader = ganti(s.fragmentShader, WARNA_F + PADAT_F, /* glsl */ `
	vec3 tint = linier( vWarna.rgb );
	vec4 d1 = texture2D( tDerau, vDunia.xz * 0.05 );
	vec4 texN = vec4( 0.5, 0.5, 0.05, 1.0 );
	float kotor = 0.0, halusBayang = 1.0;
	diffuseColor.rgb = tint * ( 0.75 + 0.5 * d1.r );
	diffuseColor.a = vBahan.y / 255.0;
`)
    s.fragmentShader = ganti(s.fragmentShader, NORMAL_F, /* glsl */ `
	{
		vec2 a = texture2D( tDerau, vDunia.xz * 0.21 + uWaktu * vec2( 0.011, 0.007 ) ).rg + texture2D( tDerau, vDunia.zx * 0.37 - uWaktu * vec2( 0.009, 0.013 ) ).gr - 1.0;
		vec3 wn = normalize( vec3( a.x * 0.07, 1.0, a.y * 0.07 ) );
		normal = normalize( ( viewMatrix * vec4( wn, 0.0 ) ).xyz );
	}
`)
    s.fragmentShader = ganti(s.fragmentShader, KASAR_F, "float roughnessFactor = 0.05;\n")
    s.fragmentShader = ganti(s.fragmentShader, NYALA_F, NYALA_F + "\n\t\treflectedLight.indirectSpecular = pantulSekitar( reflectedLight.indirectSpecular, vDunia, geometryViewDir, normal, 0.03 );")
  })
  m.transparent = true
  return m
}

export const warnaLinier = (hex: number) => new Color(hex)
export { ClampToEdgeWrapping, Vector2 }
