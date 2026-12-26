/**
 * Memadatkan gambar di kartu grafis menjadi seperempat ukurannya. Warna: BC7 mode 6 (satu garis warna dan 16 langkah tiap
 * 4 × 4 piksel); arah permukaan: BC5 (kedua kanalnya masing-masing 8 langkah, sebab keduanya tak sejalan). Unduhannya tetap berkas AVIF yang kecil; yang tersimpan di memori kartu, dan yang dibaca tiap bingkai, jauh
 * berkurang. Ponsel, yang tak mengenal kedua format itu, memakai ETC2 dan EAC; perangkat yang tak mengenal semuanya memakai tekstur biasa.
 */
import {
  DataTexture, ExternalTexture, GLSL3, LinearFilter, LinearMipmapLinearFilter, Mesh, NearestFilter, NoColorSpace, OrthographicCamera, PlaneGeometry, RawShaderMaterial, RGBAIntegerFormat, Scene, SRGBColorSpace,
  Texture, UnsignedIntType, Vector2, WebGLRenderTarget, type WebGLRenderer
} from "three"
import { giliran } from "./unduh.ts"

const VERT = /* glsl */ `
in vec3 position;
void main() { gl_Position = vec4( position.xy, 0.0, 1.0 ); }
`
const FRAG = /* glsl */ `
precision highp float;
precision highp int;
precision highp sampler2D;
uniform sampler2D tAsal;
uniform int uTingkat;
uniform bool uSrgb;
uniform sampler2D tKeempat;
uniform bool uBerempat;
out uvec4 keluar;
vec4 x[ 16 ];
int langkah[ 16 ];
const float BOBOT[ 16 ] = float[ 16 ]( 0.0, 4.0, 9.0, 13.0, 17.0, 21.0, 26.0, 30.0, 34.0, 38.0, 43.0, 47.0, 51.0, 55.0, 60.0, 64.0 );
// the nearest end point of 7 bits and a shared last bit
vec4 bulat( vec4 v, float p ) { return clamp( floor( ( v - p ) * 0.5 + 0.5 ), 0.0, 127.0 ) * 2.0 + p; }
// steps along the line from a to b for all 16 pixels, and the squared error they leave
float ukur( vec4 a, vec4 b ) {
	vec4 d = b - a;
	float l = dot( d, d ), g = l > 0.0 ? 15.0 / l : 0.0, e = 0.0;
	for ( int i = 0; i < 16; i ++ ) {
		int k = int( clamp( dot( x[ i ] - a, d ) * g + 0.5, 0.0, 15.0 ) ), pilih = k;
		float baik = 1e9;
		// the steps are not quite even: the neighbours are tried as well
		for ( int q = max( k - 1, 0 ); q <= min( k + 1, 15 ); q ++ ) {
			vec4 s = x[ i ] - floor( ( a * ( 64.0 - BOBOT[ q ] ) + b * BOBOT[ q ] + 32.0 ) / 64.0 );
			float n = dot( s, s );
			if ( n < baik ) { baik = n; pilih = q; }
		}
		langkah[ i ] = pilih; e += baik;
	}
	return e;
}
#ifdef ARAH
// one channel: two end values and eight even steps between them
uvec2 kanal( int k ) {
	float lo = 255.0, hi = 0.0;
	for ( int i = 0; i < 16; i ++ ) { lo = min( lo, x[ i ][ k ] ); hi = max( hi, x[ i ][ k ] ); }
	float baik = 1e9; uvec2 jadi = uvec2( 0u );
	// drawing the ends in a little often serves the values between them better
	for ( int s = 0; s < 9; s ++ ) {
		float a = hi - floor( ( hi - lo ) * float( s % 3 ) / 28.0 + 0.5 ), b = lo + floor( ( hi - lo ) * float( s / 3 ) / 28.0 + 0.5 );
		if ( a <= b ) { if ( s > 0 ) continue; if ( a < 255.0 ) a += 1.0; else b -= 1.0; }
		float e = 0.0; uvec2 w = uvec2( uint( a ) | uint( b ) << 8, 0u );
		for ( int i = 0; i < 16; i ++ ) {
			float t = clamp( floor( ( a - x[ i ][ k ] ) / ( a - b ) * 7.0 + 0.5 ), 0.0, 7.0 ), d = x[ i ][ k ] - mix( a, b, t / 7.0 );
			e += d * d;
			uint n = t == 0.0 ? 0u : t == 7.0 ? 1u : uint( t ) + 1u;
			int g = 16 + 3 * i;
			if ( g < 32 ) { w.x |= n << g; if ( g > 29 ) w.y |= n >> ( 32 - g ); } else w.y |= n << ( g - 32 );
		}
		if ( e < baik ) { baik = e; jadi = w; }
	}
	return jadi;
}
#endif
void main() {
	ivec2 o = ivec2( gl_FragCoord.xy ) * 4, tepi = textureSize( tAsal, uTingkat ) - 1;
#ifdef ARAH
	for ( int i = 0; i < 16; i ++ ) x[ i ] = floor( texelFetch( tAsal, min( o + ivec2( i & 3, i >> 2 ), tepi ), uTingkat ) * 255.0 + 0.5 );
	keluar = uvec4( kanal( 0 ), kanal( 1 ) );
#else
	vec4 r = vec4( 0.0 ), lo = vec4( 255.0 ), hi = vec4( 0.0 );
	for ( int i = 0; i < 16; i ++ ) {
		vec4 c = texelFetch( tAsal, min( o + ivec2( i & 3, i >> 2 ), tepi ), uTingkat );
		if ( uBerempat ) c.a = texelFetch( tKeempat, min( o + ivec2( i & 3, i >> 2 ), tepi ), uTingkat ).b;
		if ( uSrgb ) c.rgb = mix( c.rgb * 12.92, 1.055 * pow( max( c.rgb, vec3( 1e-6 ) ), vec3( 1.0 / 2.4 ) ) - 0.055, step( 0.0031308, c.rgb ) );
		x[ i ] = floor( c * 255.0 + 0.5 );
		r += x[ i ] / 16.0; lo = min( lo, x[ i ] ); hi = max( hi, x[ i ] );
	}
	// the main direction of the 16 colours
	mat4 M = mat4( 0.0 );
	for ( int i = 0; i < 16; i ++ ) { vec4 d = x[ i ] - r; M += outerProduct( d, d ); }
	vec4 u = vec4( 0.0 );
	{ float besar = -1.0; for ( int k = 0; k < 4; k ++ ) if ( M[ k ][ k ] > besar ) { besar = M[ k ][ k ]; u = M[ k ]; } }
	for ( int i = 0; i < 10; i ++ ) { float l = length( u ); if ( l < 1e-6 ) break; u = M * ( u / l ); }
	{ float l = length( u ); u = l > 1e-6 ? u / l : vec4( 0.0 ); }
	float t0 = 0.0, t1 = 0.0;
	for ( int i = 0; i < 16; i ++ ) { float t = dot( x[ i ] - r, u ); t0 = min( t0, t ); t1 = max( t1, t ); }
	vec4 a = clamp( r + u * t0, 0.0, 255.0 ), b = clamp( r + u * t1, 0.0, 255.0 ), A = a, B = b;
	float baik = 1e12, P = 0.0, Q = 0.0;
	int isi[ 16 ];
	for ( int putar = 0; putar < 3; putar ++ ) {
		int coba[ 16 ];
		float sini = 1e12;
		for ( int k = 0; k < 4; k ++ ) {
			float p = float( k & 1 ), q = float( k >> 1 );
			vec4 a1 = bulat( a, p ), b1 = bulat( b, q );
			float e = ukur( a1, b1 );
			if ( e < sini ) { sini = e; coba = langkah; }
			if ( e < baik ) { baik = e; A = a1; B = b1; P = p; Q = q; isi = langkah; }
		}
		// the end points that fit these steps best (least squares)
		float aa = 0.0, ab = 0.0, bb = 0.0; vec4 ax = vec4( 0.0 ), bx = vec4( 0.0 );
		for ( int i = 0; i < 16; i ++ ) { float w = BOBOT[ coba[ i ] ] / 64.0, v = 1.0 - w; aa += v * v; ab += v * w; bb += w * w; ax += v * x[ i ]; bx += w * x[ i ]; }
		float det = aa * bb - ab * ab;
		if ( det < 1e-4 ) break;
		a = clamp( ( ax * bb - bx * ab ) / det, 0.0, 255.0 ); b = clamp( ( bx * aa - ax * ab ) / det, 0.0, 255.0 );
	}
	// the first pixel's step is stored without its top bit
	if ( isi[ 0 ] > 7 ) { vec4 v = A; A = B; B = v; float p = P; P = Q; Q = p; for ( int i = 0; i < 16; i ++ ) isi[ i ] = 15 - isi[ i ]; }
	uvec4 e0 = uvec4( A ) >> 1, e1 = uvec4( B ) >> 1;
	keluar.x = 64u | e0.r << 7 | e1.r << 14 | e0.g << 21 | e1.g << 28;
	keluar.y = e1.g >> 4 | e0.b << 3 | e1.b << 10 | e0.a << 17 | e1.a << 24 | uint( P ) << 31;
	keluar.z = uint( Q ) | uint( isi[ 0 ] ) << 1;
	for ( int i = 1; i < 8; i ++ ) keluar.z |= uint( isi[ i ] ) << ( 4 * i );
	keluar.w = 0u;
	for ( int i = 8; i < 16; i ++ ) keluar.w |= uint( isi[ i ] ) << ( 4 * i - 32 );
#endif
}
`
/** ETC2 untuk warna dan EAC untuk kanal keempat dan arah: format yang dikenal ponsel, juga satu byte tiap piksel. */
const FRAG_ETC = /* glsl */ `
precision highp float;
precision highp int;
precision highp sampler2D;
uniform sampler2D tAsal;
uniform int uTingkat;
uniform bool uSrgb;
uniform sampler2D tKeempat;
uniform bool uBerempat;
out uvec4 keluar;
vec4 x[ 16 ];
const ivec4 EAC_A[ 16 ] = ivec4[ 16 ]( ivec4( -3, -6, -9, -15 ), ivec4( -3, -7, -10, -13 ), ivec4( -2, -5, -8, -13 ), ivec4( -2, -4, -6, -13 ), ivec4( -3, -6, -8, -12 ), ivec4( -3, -7, -9, -11 ), ivec4( -4, -7, -8, -11 ), ivec4( -3, -5, -8, -11 ), ivec4( -2, -6, -8, -10 ), ivec4( -2, -5, -8, -10 ), ivec4( -2, -4, -8, -10 ), ivec4( -2, -5, -7, -10 ), ivec4( -3, -4, -7, -10 ), ivec4( -1, -2, -3, -10 ), ivec4( -4, -6, -8, -9 ), ivec4( -3, -5, -7, -9 ) );
const vec2 LANGKAH[ 8 ] = vec2[ 8 ]( vec2( 2.0, 8.0 ), vec2( 5.0, 17.0 ), vec2( 9.0, 29.0 ), vec2( 13.0, 42.0 ), vec2( 18.0, 60.0 ), vec2( 24.0, 80.0 ), vec2( 33.0, 106.0 ), vec2( 47.0, 183.0 ) );
// blocks are stored with their highest byte first
uint balik( uint v ) { return v << 24 | ( v & 0xff00u ) << 8 | ( v >> 8 & 0xff00u ) | v >> 24; }
// one channel: a base, a multiplier, and one of 16 tables of eight steps
uvec2 kanal( int k ) {
	float lo = 255.0, hi = 0.0;
	for ( int i = 0; i < 16; i ++ ) { lo = min( lo, x[ i ][ k ] ); hi = max( hi, x[ i ][ k ] ); }
	float baik = 1e9; uvec2 jadi = uvec2( 0u );
	for ( int t = 0; t < 16; t ++ ) {
		// the upper four steps mirror the lower ones: -1 - step
		vec4 T = vec4( EAC_A[ t ] ), U = -1.0 - T;
		float m = clamp( floor( ( hi - lo ) / ( U.w - T.w ) + 0.5 ), 1.0, 15.0 ), b = hi == lo ? lo : clamp( floor( ( lo + hi ) * 0.5 + 0.5 * m + 0.5 ), 0.0, 255.0 ), e = 0.0;
		uvec2 w = uvec2( uint( b ) << 24 | uint( m ) << 20 | uint( t ) << 16, 0u );
		for ( int i = 0; i < 16; i ++ ) {
			float v = x[ ( i & 3 ) * 4 + ( i >> 2 ) ][ k ];
			vec4 p = abs( clamp( b + T * m, 0.0, 255.0 ) - v ), q = abs( clamp( b + U * m, 0.0, 255.0 ) - v );
			uint n = 0u; float d = p.x;
			if ( p.y < d ) { d = p.y; n = 1u; } if ( p.z < d ) { d = p.z; n = 2u; } if ( p.w < d ) { d = p.w; n = 3u; }
			if ( q.x < d ) { d = q.x; n = 4u; } if ( q.y < d ) { d = q.y; n = 5u; } if ( q.z < d ) { d = q.z; n = 6u; } if ( q.w < d ) { d = q.w; n = 7u; }
			e += d * d;
			int g = 45 - 3 * i;
			if ( g >= 32 ) w.x |= n << ( g - 32 ); else { if ( g > 29 ) w.x |= n >> ( 32 - g ); w.y |= n << g; }
		}
		if ( e < baik ) { baik = e; jadi = w; }
	}
	return uvec2( balik( jadi.x ), balik( jadi.y ) );
}
#ifndef ARAH
uvec2 warna() {
	float baik = 1e12; uvec2 jadi = uvec2( 0u );
	for ( int rebah = 0; rebah < 2; rebah ++ ) {
		vec3 r[ 2 ]; r[ 0 ] = r[ 1 ] = vec3( 0.0 );
		for ( int i = 0; i < 16; i ++ ) r[ rebah == 0 ? ( i & 3 ) >> 1 : i >> 3 ] += x[ i ].rgb / 8.0;
		// both halves in 5 bits when they are close, otherwise in 4 bits each
		ivec3 a = ivec3( floor( r[ 0 ] * 31.0 / 255.0 + 0.5 ) ), b = ivec3( floor( r[ 1 ] * 31.0 / 255.0 + 0.5 ) ), d = b - a;
		bool dekat = all( greaterThanEqual( d, ivec3( -4 ) ) ) && all( lessThanEqual( d, ivec3( 3 ) ) );
		vec3 c[ 2 ]; uint w;
		if ( dekat ) {
			c[ 0 ] = vec3( a << 3 | a >> 2 ); c[ 1 ] = vec3( b << 3 | b >> 2 );
			uvec3 A = uvec3( a ), D = uvec3( d & 7 );
			w = A.r << 27 | D.r << 24 | A.g << 19 | D.g << 16 | A.b << 11 | D.b << 8 | 2u;
		} else {
			uvec3 A = uvec3( floor( r[ 0 ] / 17.0 + 0.5 ) ), B = uvec3( floor( r[ 1 ] / 17.0 + 0.5 ) );
			c[ 0 ] = vec3( A * 17u ); c[ 1 ] = vec3( B * 17u );
			w = A.r << 28 | B.r << 24 | A.g << 20 | B.g << 16 | A.b << 12 | B.b << 8;
		}
		w |= uint( rebah );
		float e = 0.0; uint isi = 0u;
		for ( int s = 0; s < 2; s ++ ) {
			float sini = 1e12; uint pilih = 0u, tabel = 0u;
			for ( int t = 0; t < 8; t ++ ) {
				float j = 0.0; uint n = 0u;
				for ( int i = 0; i < 16; i ++ ) {
					if ( ( rebah == 0 ? ( i & 3 ) >> 1 : i >> 3 ) != s ) continue;
					vec3 v = x[ i ].rgb - c[ s ];
					float m = ( v.r + v.g + v.b ) / 3.0, h = abs( m ) > ( LANGKAH[ t ].x + LANGKAH[ t ].y ) * 0.5 ? LANGKAH[ t ].y : LANGKAH[ t ].x;
					vec3 q = clamp( c[ s ] + ( m < 0.0 ? -h : h ), 0.0, 255.0 ) - x[ i ].rgb;
					j += dot( q, q );
					int p = ( i & 3 ) * 4 + ( i >> 2 );
					if ( h == LANGKAH[ t ].y ) n |= 1u << p;
					if ( m < 0.0 ) n |= 1u << ( p + 16 );
				}
				if ( j < sini ) { sini = j; pilih = n; tabel = uint( t ); }
			}
			e += sini; isi |= pilih; w |= tabel << ( s == 0 ? 5 : 2 );
		}
		if ( e < baik ) { baik = e; jadi = uvec2( w, isi ); }
	}
	return uvec2( balik( jadi.x ), balik( jadi.y ) );
}
#endif
void main() {
	ivec2 o = ivec2( gl_FragCoord.xy ) * 4, tepi = textureSize( tAsal, uTingkat ) - 1;
	for ( int i = 0; i < 16; i ++ ) {
		ivec2 p = min( o + ivec2( i & 3, i >> 2 ), tepi );
		vec4 c = texelFetch( tAsal, p, uTingkat );
#ifndef ARAH
		if ( uBerempat ) c.a = texelFetch( tKeempat, p, uTingkat ).b;
		if ( uSrgb ) c.rgb = mix( c.rgb * 12.92, 1.055 * pow( max( c.rgb, vec3( 1e-6 ) ), vec3( 1.0 / 2.4 ) ) - 0.055, step( 0.0031308, c.rgb ) );
#endif
		x[ i ] = floor( c * 255.0 + 0.5 );
	}
#ifdef ARAH
	keluar = uvec4( kanal( 0 ), kanal( 1 ) );
#else
	keluar = uvec4( kanal( 3 ), warna() );
#endif
}
`
/** Ukuran sebuah tingkat dalam kotak 4 × 4 piksel. */
const kotak = (n: number, l: number) => Math.max(1, Math.ceil((n >> l) / 4))

/** `warna`: warna dengan kanal keempat; `arah`: hanya dua kanal pertamanya. */
export type Isi = "warna" | "arah"

export class Mampat {
  private readonly c: WebGL2RenderingContext
  private readonly gl: WebGLRenderer
  private readonly format: Record<Isi, number>
  private readonly mesh: Mesh<PlaneGeometry, RawShaderMaterial>
  private readonly bahan: Record<Isi, RawShaderMaterial>
  private readonly adegan = new Scene()
  private readonly kam = new OrthographicCamera()
  private readonly kotakan: WebGLBuffer
  private rt: WebGLRenderTarget | null = null

  private constructor(gl: WebGLRenderer, c: WebGL2RenderingContext, format: Record<Isi, number>, etc: boolean) {
    this.gl = gl; this.c = c; this.format = format
    const bahan = (defines: Record<string, string>) => new RawShaderMaterial({ glslVersion: GLSL3, defines, vertexShader: VERT, fragmentShader: etc ? FRAG_ETC : FRAG, depthTest: false, depthWrite: false, uniforms: { tAsal: { value: null }, tKeempat: { value: null }, uBerempat: { value: false }, uTingkat: { value: 0 }, uSrgb: { value: true } } })
    this.bahan = { warna: bahan({}), arah: bahan({ ARAH: "" }) }
    this.mesh = new Mesh(new PlaneGeometry(2, 2), this.bahan.warna)
    this.mesh.frustumCulled = false
    this.adegan.add(this.mesh)
    this.kotakan = c.createBuffer()
  }
  /** Tanpa hasil bila kartunya tak mengenal format-format ini, atau hasil percobaannya keliru. */
  static siap(gl: WebGLRenderer): Mampat | null {
    const c = gl.getContext()
    if (!(c instanceof WebGL2RenderingContext) || Mampat.lulus.get(gl) === false) return null
    const a = c.getExtension("EXT_texture_compression_bptc"), b = c.getExtension("EXT_texture_compression_rgtc")
    const e = a && b ? null : c.getExtension("WEBGL_compressed_texture_etc")
    if (!(a && b) && !e) return null
    const m = a && b ? new Mampat(gl, c, { warna: a.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT, arah: b.COMPRESSED_RED_GREEN_RGTC2_EXT }, false) : new Mampat(gl, c, { warna: e!.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC, arah: e!.COMPRESSED_RG11_EAC }, true)
    if (!Mampat.lulus.has(gl)) Mampat.lulus.set(gl, m.coba(e ? 12 : 5))
    if (Mampat.lulus.get(gl)) return m
    m.buang()
    return null
  }
  private static readonly lulus = new WeakMap<WebGLRenderer, boolean>()
  /**
   * Padatkan dan baca kembali, sekali saja: dua lapis yang berbeda warna, di tingkat terbesar dan di tingkat yang kecil. Tak semua
   * peramban menyalin penyangga ke tekstur padat dengan benar; ada Safari yang tekstur tunggalnya utuh, tetapi tingkat-tingkat
   * kecil lariknya kosong, dan tanah serta atapnya menjadi hitam.
   */
  private coba(beda: number): boolean {
    const { gl } = this, N = 64, rt = new WebGLRenderTarget(1, 1, { depthBuffer: false }), hasil = new Uint8Array(4), sebelum = gl.getRenderTarget()
    const lihat = (larik: boolean) => new RawShaderMaterial({
      glslVersion: GLSL3, vertexShader: VERT, depthTest: false, depthWrite: false, uniforms: { t: { value: null }, u: { value: new Vector2() } },
      fragmentShader: `precision highp float; precision highp sampler2DArray; uniform ${larik ? "sampler2DArray" : "sampler2D"} t; uniform vec2 u; out vec4 o; void main() { o = textureLod( t, ${larik ? "vec3( 0.4, 0.4, u.x )" : "vec2( 0.4 )"}, u.y ); }`
    })
    const satu = lihat(false), larik = lihat(true)
    const asal = [[200, 100, 50, 180], [50, 200, 100, 90]].map((w) => { const d = new Uint8Array(N * N * 4); for (let i = 0; i < N * N; i++) d.set(w, i * 4); return d })
    // the colours come back linear
    const mau = { warna: [[147, 32, 8, 180], [8, 147, 32, 90]], arah: [[200, 100, 0, 255], [50, 200, 0, 255]] } as const
    const baik = (["warna", "arah"] as const).every((isi) => [0, 2].every((n) => {
      const t = this.buat(N, N, n, isi, 1, false), m = n ? larik : satu
      for (let i = 0; i < Math.max(1, n); i++) {
        const a = new DataTexture(asal[i]!, N, N)
        a.colorSpace = t.colorSpace; a.minFilter = LinearMipmapLinearFilter; a.generateMipmaps = true; a.needsUpdate = true
        this.tulis(a, t, N, N, n, i)
        a.dispose()
      }
      this.mesh.material = m; m.uniforms["t"]!.value = t
      const sama = mau[isi].slice(0, Math.max(1, n)).every((w, i) => [0, 3].every((l) => {
        (m.uniforms["u"]!.value as Vector2).set(i, l)
        gl.setRenderTarget(rt); gl.render(this.adegan, this.kam); gl.readRenderTargetPixels(rt, 0, 0, 1, 1, hasil)
        return w.every((v, k) => Math.abs(v - hasil[k]!) < beda)
      }))
      t.dispose()
      return sama
    }))
    gl.setRenderTarget(sebelum)
    rt.dispose(); satu.dispose(); larik.dispose()
    return baik
  }

  /** Tekstur kosong selebar w × h; `lapis` 0 berarti tekstur biasa, bukan larik. */
  buat(w: number, h: number, lapis: number, isi: Isi, aniso: number, ulang: boolean): ExternalTexture {
    const { c } = this, f = this.format[isi], raw = c.createTexture(), jenis = lapis ? c.TEXTURE_2D_ARRAY : c.TEXTURE_2D, tingkat = Math.floor(Math.log2(Math.max(w, h))) + 1
    const tepi = ulang ? c.REPEAT : c.CLAMP_TO_EDGE
    this.gl.state.activeTexture(c.TEXTURE0); this.gl.state.bindTexture(jenis, raw)
    if (lapis) c.texStorage3D(jenis, tingkat, f, w, h, lapis)
    else c.texStorage2D(jenis, tingkat, f, w, h)
    c.texParameteri(jenis, c.TEXTURE_WRAP_S, tepi); c.texParameteri(jenis, c.TEXTURE_WRAP_T, tepi)
    c.texParameteri(jenis, c.TEXTURE_MAG_FILTER, c.LINEAR); c.texParameteri(jenis, c.TEXTURE_MIN_FILTER, c.LINEAR_MIPMAP_LINEAR)
    const e = c.getExtension("EXT_texture_filter_anisotropic")
    if (e && aniso > 1) c.texParameterf(jenis, e.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(aniso, this.gl.capabilities.getMaxAnisotropy()))
    const t = new ExternalTexture(raw)
    t.colorSpace = isi === "warna" ? SRGBColorSpace : NoColorSpace
    // three.js leaves a texture it did not make alone
    t.addEventListener("dispose", () => { c.deleteTexture(raw) })
    return t
  }
  /**
   * Padatkan `asal` (sudah bertingkat) ke lapis ke-i dari `ke`; `keempat`: kanal birunya mengisi kanal keempat. `petak`:
   * `asal` hanya sepetak dari tekstur biasa, bersudut (x, y) di tingkat `turun`-nya; ditulis tingkat `dari` … `sampai`.
   */
  tulis(asal: Texture, ke: ExternalTexture, w: number, h: number, lapis: number, i = 0, keempat: Texture | null = null, petak = { x: 0, y: 0, turun: 0, dari: 0, sampai: Math.floor(Math.log2(Math.max(w, h))) }) {
    const { c, gl } = this, isi: Isi = ke.colorSpace === SRGBColorSpace ? "warna" : "arah", bahan = this.bahan[isi], u = bahan.uniforms, sebelum = gl.getRenderTarget(), raw = ke.sourceTexture
    if (!(raw instanceof WebGLTexture)) return
    this.mesh.material = bahan
    const W = kotak(w, 0), H = kotak(h, 0), jenis = lapis ? c.TEXTURE_2D_ARRAY : c.TEXTURE_2D, f = this.format[isi]
    if (this.rt?.width !== W || this.rt.height !== H) {
      this.rt?.dispose()
      this.rt = new WebGLRenderTarget(W, H, { format: RGBAIntegerFormat, type: UnsignedIntType, internalFormat: "RGBA32UI", minFilter: NearestFilter, magFilter: NearestFilter, depthBuffer: false, generateMipmaps: false })
      c.bindBuffer(c.PIXEL_PACK_BUFFER, this.kotakan); c.bufferData(c.PIXEL_PACK_BUFFER, W * H * 16, c.STREAM_COPY); c.bindBuffer(c.PIXEL_PACK_BUFFER, null)
    }
    u["tAsal"]!.value = asal; u["tKeempat"]!.value = keempat; u["uBerempat"]!.value = keempat !== null
    for (let l = petak.dari; l <= petak.sampai; l++) {
      const a = kotak(w, l), b = kotak(h, l)
      u["uTingkat"]!.value = l
      this.rt.viewport.set(0, 0, a, b)
      gl.setRenderTarget(this.rt); gl.render(this.adegan, this.kam)
      // from the picture into a buffer and from there into the texture: nothing passes through the processor
      c.bindBuffer(c.PIXEL_PACK_BUFFER, this.kotakan); c.readPixels(0, 0, a, b, c.RGBA_INTEGER, c.UNSIGNED_INT, 0); c.bindBuffer(c.PIXEL_PACK_BUFFER, null)
      gl.state.activeTexture(c.TEXTURE0); gl.state.bindTexture(jenis, raw)
      c.bindBuffer(c.PIXEL_UNPACK_BUFFER, this.kotakan)
      if (lapis) c.compressedTexSubImage3D(jenis, l, 0, 0, i, Math.max(1, w >> l), Math.max(1, h >> l), 1, f, a * b * 16, 0)
      else c.compressedTexSubImage2D(jenis, l + petak.turun, petak.x >> l, petak.y >> l, Math.max(1, w >> l), Math.max(1, h >> l), f, a * b * 16, 0)
      c.bindBuffer(c.PIXEL_UNPACK_BUFFER, null)
    }
    gl.setRenderTarget(sebelum)
    u["tAsal"]!.value = u["tKeempat"]!.value = null
  }
  /** Padatkan gambar persegi yang besar sepetak demi sepetak, satu tiap bingkai, supaya kameranya tidak tersendat. */
  async bertahap(g: ImageBitmap, ke: ExternalTexture) {
    const S = 1024, n = g.width, habis = Math.log2(S) - 2, apa = { premultiplyAlpha: "none", colorSpaceConversion: "none" } as const
    const tulis = async (b: ImageBitmap, letak: { x: number; y: number; turun: number; dari: number; sampai: number }) => {
      await giliran()
      const a = Mampat.asal(b, true)
      this.gl.initTexture(a)
      await giliran()
      this.tulis(a, ke, S, S, 0, 0, null, letak)
      a.dispose(); b.close()
    }
    for (let y = 0; y < n; y += S) for (let x = 0; x < n; x += S) await tulis(await createImageBitmap(g, x, y, S, S, apa), { x, y, turun: 0, dari: 0, sampai: habis })
    // the smallest levels, where a tile is less than one block, from the whole picture made small
    const turun = Math.log2(n / S)
    await tulis(await createImageBitmap(g, { ...apa, resizeWidth: S, resizeHeight: S, resizeQuality: "high" }), { x: 0, y: 0, turun, dari: habis + 1 - turun, sampai: Math.log2(S) })
  }
  /** Gambar yang akan dipadatkan: diunggah biasa dan bertingkat, lalu dilepas lagi oleh pemakainya. */
  static asal(img: TexImageSource, srgb: boolean): Texture {
    const t = new Texture(img as HTMLCanvasElement)
    t.flipY = false; t.colorSpace = srgb ? SRGBColorSpace : NoColorSpace; t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter
    t.generateMipmaps = true; t.needsUpdate = true
    return t
  }
  buang() {
    this.rt?.dispose(); this.mesh.geometry.dispose(); this.bahan.warna.dispose(); this.bahan.arah.dispose(); this.c.deleteBuffer(this.kotakan)
  }
}
