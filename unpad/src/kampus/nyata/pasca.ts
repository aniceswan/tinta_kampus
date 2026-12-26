/**
 * Pascaproses: gambar HDR, bayangan sudut (AO) dari kedalaman, kabut udara menurut jarak, pendar cahaya, nada warna
 * seperti kamera ponsel, lalu pengumpulan antar-bingkai: tiap bingkai digambar lebih jarang daripada layar dengan kisi
 * yang digeser sedikit, dan gambar layarnya dikumpulkan dari bingkai-bingkai itu. Selagi kamera bergerak, gambar yang
 * sudah jadi juga dipakai menyusun bingkai di antaranya: dilihat dari letak kamera yang lain, menurut kedalamannya.
 */
import {
  BufferGeometry, Color, DepthTexture, Float32BufferAttribute, FloatType, HalfFloatType, LinearFilter, Matrix4, Mesh, NearestFilter, NoBlending, OrthographicCamera,
  RedFormat, RGBAFormat, RGFormat, ShaderMaterial, UnsignedByteType, Vector2, Vector3, WebGLRenderTarget, type PerspectiveCamera, type Scene, type Texture, type WebGLRenderer
} from "three"

const VERT = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 ); }`

const DALAM = /* glsl */ `
	uniform highp sampler2D tDalam;
	uniform mat4 uInv;
	uniform float uBalik;
	varying vec2 vUv;
	float mentah( vec2 q ) { return texture2D( tDalam, q ).r; }
	bool langit( float d ) { return uBalik > 0.5 ? d <= 0.0 : d >= 1.0; }
	vec3 posisi( vec2 q, float d ) {
		vec4 p = uInv * vec4( q * 2.0 - 1.0, uBalik > 0.5 ? d : d * 2.0 - 1.0, 1.0 );
		return p.xyz / p.w;
	}
`

/** Deret Halton ke-i dengan dasar b (0…1). */
function halton(i: number, b: number): number {
  let r = 0
  for (let f = 1 / b; i > 0; i = Math.floor(i / b), f /= b) r += f * (i % b)
  return r
}

const quad = (fs: string, uniforms: Record<string, { value: unknown }>, defines: Record<string, string | number> = {}, vs = VERT) =>
  new ShaderMaterial({ vertexShader: vs, fragmentShader: fs, uniforms, defines, depthTest: false, depthWrite: false, blending: NoBlending, toneMapped: false })

const u1 = (m: ShaderMaterial, k: string) => m.uniforms[k]!

export interface Pengaturan {
  readonly ao: boolean
  readonly pendar: boolean
}

/** Peta bayangan matahari (bayang.ts) dari yang terdekat, dan matriks dunia → peta itu. */
export interface PetaMatahari {
  readonly peta: ReadonlyArray<Texture | null>
  readonly matriks: ReadonlyArray<Matrix4>
}

/** Gambar layar yang terkumpul: kamera yang melihatnya, nomor sikapnya, dan hitungan terbesar yang disimpan di alfanya. */
interface Kumpulan { readonly rt: WebGLRenderTarget; readonly takar: number; readonly vp: Matrix4; sikap: number }

/** Petak-petak kedalaman terdekat, tempat pencarian bingkai sela dimulai. */
const KX = 128, KY = 72

export class Pasca {
  private readonly gl: WebGLRenderer
  private readonly cam = new OrthographicCamera(-1, 1, 1, -1, 0, 1)
  private readonly mesh: Mesh<BufferGeometry, ShaderMaterial>
  utama!: WebGLRenderTarget
  private aoA!: WebGLRenderTarget
  private aoB!: WebGLRenderTarget
  private akhir!: WebGLRenderTarget
  private tangga: Array<WebGLRenderTarget> = []
  private readonly balik: boolean
  private readonly atur: Pengaturan
  private readonly mAo: ShaderMaterial
  private readonly mHalus: ShaderMaterial
  private readonly mTurun: ShaderMaterial
  private readonly mNaik: ShaderMaterial
  private readonly mGabung: ShaderMaterial
  /** Pengumpul untuk kamera yang diam, dan yang bergerak. */
  private readonly mKumpul: ShaderMaterial
  private readonly mKumpulGerak: ShaderMaterial
  private readonly mTampil: ShaderMaterial
  private readonly mRapat: ShaderMaterial
  private readonly mPetak: ShaderMaterial
  private readonly mGeser: ShaderMaterial
  private readonly mSela: ShaderMaterial
  /**
   * Gambar yang terkumpul, seukuran layar, bergantian dibaca dan ditulis: yang halus untuk kamera diam (kumpulannya
   * panjang), yang ringkas selagi ia bergerak.
   */
  private halus: [Kumpulan, Kumpulan] | null = null
  private ringkas: [Kumpulan, Kumpulan] | null = null
  /** Yang terbaru, dan yang sebelumnya. */
  private kini: Kumpulan | null = null
  private dulu: Kumpulan | null = null
  private W = 0
  private H = 0
  /** Kedalaman terdekat di sekitar tiap piksel gambar terakhir (makin besar makin dekat), dan rangkumannya per petak. */
  private rapat: WebGLRenderTarget | null = null
  private readonly petak = [0, 1].map(() => new WebGLRenderTarget(KX, KY, { type: HalfFloatType, format: RedFormat, depthBuffer: false, generateMipmaps: false, minFilter: NearestFilter, magFilter: NearestFilter }))
  /** Dari mana tiap piksel bingkai sela diambil. */
  private asalnya: WebGLRenderTarget | null = null
  /** Letak kisi gambar terakhir yang jadi. */
  private readonly geserJadi = new Vector2()
  /** Gambar terakhir sudah dirangkum untuk bingkai sela. */
  private siap = false
  private readonly geser = new Vector2()
  private readonly vp = new Matrix4()
  private bingkai = 0
  private baru = true
  /** Kamera diam sejak bingkai lalu. */
  private diam = false
  /** Bingkai sejak kamera berhenti. */
  private henti = 0
  private readonly inv = new Matrix4()
  private readonly acak = { value: 0 }
  /** Pajanan, kabut dan warnanya: diisi tiap ganti suasana. */
  pajanan = 1
  kabut = 9000
  readonly warnaKabut = new Color(0.6, 0.7, 0.8)
  readonly putih = new Color(1, 1, 1)
  /** Kontras dan kejenuhan akhir. */
  readonly rasa = new Vector2(1.22, 1.08)
  readonly warnaMatahari = new Color(1, 0.9, 0.7)
  readonly arahMatahari = new Vector3(0, 1, 0)
  malam = 0
  /** Kuat berkas cahaya di antara pepohonan; 0 mematikannya. */
  berkas = 0
  /** Seberapa jauh bagian yang teduh diterangi (0…1). */
  angkat = 1
  matahari: PetaMatahari | null = null
  /** Terang rata-rata adegan yang tak perlu penyesuaian pajanan; 0 mematikan pajanan otomatis. */
  kunci = 0.16
  /** Penajaman akhir (0…1). */
  tajam = 0.7
  /** Lupakan yang terkumpul: adegannya berganti seketika. */
  ulangi() { this.baru = true }

  constructor(gl: WebGLRenderer, atur: Pengaturan) {
    this.gl = gl
    this.atur = atur
    this.balik = gl.capabilities.reversedDepthBuffer
    const g = new BufferGeometry()
    g.setAttribute("position", new Float32BufferAttribute([-1, 3, 0, -1, -1, 0, 3, -1, 0], 3))
    g.setAttribute("uv", new Float32BufferAttribute([0, 2, 0, 0, 2, 0], 2))
    const b = { value: this.balik ? 1 : 0 }, inv = { value: this.inv }
    this.mAo = quad(/* glsl */ `
	${DALAM}
	uniform vec2 uPiksel;
	uniform mat4 uProj;
	uniform float uJari; uniform float uAcak;
	uniform highp sampler2DShadow tBayang0; uniform highp sampler2DShadow tBayang1; uniform highp sampler2DShadow tBayang2;
	uniform mat4 uBayang0; uniform mat4 uBayang1; uniform mat4 uBayang2;
	uniform float uBerkas;
	float ign( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
	bool dalam3( vec3 q ) { return all( greaterThan( q, vec3( 0.002 ) ) ) && all( lessThan( q, vec3( 0.998 ) ) ); }
	/** Whether the sun reaches this place (view space): asks the finest shadow map that holds it. */
	float kena( vec3 p ) {
		vec3 q = ( uBayang0 * vec4( p, 1.0 ) ).xyz;
		if ( dalam3( q ) ) return textureLod( tBayang0, q, 0.0 );
		q = ( uBayang1 * vec4( p, 1.0 ) ).xyz;
		if ( dalam3( q ) ) return textureLod( tBayang1, q, 0.0 );
		q = ( uBayang2 * vec4( p, 1.0 ) ).xyz;
		return dalam3( q ) ? textureLod( tBayang2, q, 0.0 ) : 1.0;
	}
	/** The share of the sight line that lies in the sun: shafts of light between the trees. */
	float berkas( vec3 P, float acak ) {
		if ( uBerkas <= 0.0 ) return 0.0;
		vec3 a = P * min( 1.0, 110.0 / length( P ) );
		float s = 0.0;
		for ( int i = 0; i < 7; i ++ ) { float t = ( float( i ) + acak ) / 7.0; s += kena( a * t * t ) * t; }
		return s * 2.0 / 7.0;
	}
	void main() {
		float d = mentah( vUv );
		float putar = fract( ign( gl_FragCoord.xy ) + uAcak * 0.618034 ), geser = fract( ign( gl_FragCoord.yx + 37.0 ) + uAcak * 0.754878 );
		bool lgt = langit( d );
		vec3 P = posisi( vUv, lgt ? ( uBalik > 0.5 ? 1e-6 : 0.999999 ) : d );
		float sinar = berkas( P, putar );
		if ( lgt ) { gl_FragColor = vec4( 1.0, sinar, 0.0, 1.0 ); return; }
		// the flatter of the two neighbours on each side gives the normal
		vec3 l = posisi( vUv - vec2( uPiksel.x, 0.0 ), mentah( vUv - vec2( uPiksel.x, 0.0 ) ) ) - P, r = posisi( vUv + vec2( uPiksel.x, 0.0 ), mentah( vUv + vec2( uPiksel.x, 0.0 ) ) ) - P;
		vec3 b = posisi( vUv - vec2( 0.0, uPiksel.y ), mentah( vUv - vec2( 0.0, uPiksel.y ) ) ) - P, t = posisi( vUv + vec2( 0.0, uPiksel.y ), mentah( vUv + vec2( 0.0, uPiksel.y ) ) ) - P;
		vec3 dx = abs( l.z ) < abs( r.z ) ? - l : r, dy = abs( b.z ) < abs( t.z ) ? - b : t;
		vec3 N = normalize( cross( dx, dy ) ), V = normalize( - P );
		float R = uJari * clamp( - P.z / 26.0, 0.55, 7.0 );
		float rp = R * uProj[ 1 ][ 1 ] * 0.5 / max( 0.2, - P.z );      // radius in screen heights
		rp = min( rp, 0.16 );
		if ( rp < uPiksel.y * 1.5 ) { gl_FragColor = vec4( 1.0, sinar, 0.0, 1.0 ); return; }
		float asp = uPiksel.x / uPiksel.y;
		float vis = 0.0;
		for ( int s = 0; s < IRIS; s ++ ) {
			float a = ( float( s ) + putar ) * 3.14159265 / float( IRIS );
			vec2 w = vec2( cos( a ), sin( a ) );
			vec3 D = vec3( w, 0.0 ), oD = D - dot( D, V ) * V, ax = cross( D, V );
			vec3 pN = N - ax * dot( N, ax );
			float ln = length( pN ), cn = clamp( dot( pN, V ) / max( ln, 1e-4 ), 0.0, 1.0 );
			float n = sign( dot( oD, pN ) ) * acos( cn );
			float h[ 2 ];
			for ( int k = 0; k < 2; k ++ ) {
				float f = k == 0 ? - 1.0 : 1.0, c = - 1.0;
				for ( int j = 0; j < LANGKAH; j ++ ) {
					float u = ( float( j ) + geser ) / float( LANGKAH );
					vec2 q = vUv + w * f * vec2( asp, 1.0 ) * rp * ( u * u + 0.02 );
					float dq = mentah( q );
					if ( langit( dq ) ) continue;
					vec3 e = posisi( q, dq ) - P;
					float le = length( e );
					float ch = dot( e / max( le, 1e-4 ), V );
					c = max( c, mix( - 1.0, ch, clamp( 1.0 - ( le - R * 0.35 ) / ( R * 0.65 ), 0.0, 1.0 ) ) );
				}
				h[ k ] = c;
			}
			float h1 = n + max( - acos( h[ 0 ] ) - n, - 1.5707963 ), h2 = n + min( acos( h[ 1 ] ) - n, 1.5707963 );
			vis += ln * 0.25 * ( ( cn + 2.0 * h1 * sin( n ) - cos( 2.0 * h1 - n ) ) + ( cn + 2.0 * h2 * sin( n ) - cos( 2.0 * h2 - n ) ) );
		}
		vis = clamp( vis / float( IRIS ), 0.0, 1.0 );
		gl_FragColor = vec4( vis, sinar, 0.0, 1.0 );
	}`, { tDalam: { value: null }, uInv: inv, uBalik: b, uPiksel: { value: new Vector2() }, uProj: { value: new Matrix4() }, uJari: { value: 1.3 }, uAcak: this.acak,
      tBayang0: { value: null }, tBayang1: { value: null }, tBayang2: { value: null }, uBayang0: { value: new Matrix4() }, uBayang1: { value: new Matrix4() }, uBayang2: { value: new Matrix4() },
      uBerkas: { value: 0 } }, { IRIS: 2, LANGKAH: 5 })
    this.mHalus = quad(/* glsl */ `
	${DALAM}
	uniform sampler2D tAo;
	uniform vec2 uArah;
	float z( vec2 q ) { return max( posisi( q, max( mentah( q ), 1e-7 ) ).z, - 20000.0 ); }
	void main() {
		float z0 = z( vUv );
		vec2 s = vec2( 0.0 ), w = vec2( 0.0 );
		for ( int i = - 3; i <= 3; i ++ ) {
			vec2 q = vUv + uArah * float( i );
			float t = max( 0.0, 1.0 - abs( z( q ) - z0 ) / ( 0.25 - z0 * 0.015 ) ), r = float( i * i );
			vec2 k = t * exp( - r * vec2( 0.16, 0.08 ) );
			s += texture2D( tAo, q ).rg * k; w += k;
		}
		gl_FragColor = vec4( s / max( w, vec2( 1e-5 ) ), 0.0, 1.0 );
	}`, { tDalam: { value: null }, uInv: inv, uBalik: b, tAo: { value: null }, uArah: { value: new Vector2() } })
    this.mTurun = quad(/* glsl */ `
	uniform sampler2D tSumber; uniform vec2 uPiksel; uniform float uAwal; varying vec2 vUv;
	vec3 s( vec2 o ) { vec3 c = texture2D( tSumber, vUv + o * uPiksel ).rgb; return min( c, vec3( 40.0 ) ); }
	void main() {
		vec3 a = s( vec2( - 1.0, - 1.0 ) ), b = s( vec2( 1.0, - 1.0 ) ), c = s( vec2( - 1.0, 1.0 ) ), d = s( vec2( 1.0, 1.0 ) ), e = s( vec2( 0.0 ) );
		vec3 r = e * 0.2 + ( a + b + c + d ) * 0.2;
		// the first step keeps single bright pixels from flickering
		if ( uAwal > 0.5 ) r *= 1.0 / ( 1.0 + max( r.r, max( r.g, r.b ) ) * 0.05 );
		gl_FragColor = vec4( r, 1.0 );
	}`, { tSumber: { value: null }, uPiksel: { value: new Vector2() }, uAwal: { value: 0 } })
    this.mNaik = quad(/* glsl */ `
	uniform sampler2D tSumber; uniform sampler2D tBesar; uniform vec2 uPiksel; varying vec2 vUv;
	void main() {
		vec3 r = vec3( 0.0 );
		for ( int i = - 1; i <= 1; i ++ ) for ( int j = - 1; j <= 1; j ++ ) r += texture2D( tSumber, vUv + vec2( i, j ) * uPiksel ).rgb * ( i == 0 ? 2.0 : 1.0 ) * ( j == 0 ? 2.0 : 1.0 ) / 16.0;
		gl_FragColor = vec4( mix( texture2D( tBesar, vUv ).rgb, r, 0.62 ), 1.0 );
	}`, { tSumber: { value: null }, tBesar: { value: null }, uPiksel: { value: new Vector2() } })
    this.mGabung = quad(/* glsl */ `
	${DALAM}
	uniform sampler2D tWarna; uniform sampler2D tAo; uniform sampler2D tPendar;
	uniform float uAcak; uniform float uKabut; uniform float uMalam; uniform float uPendar; uniform float uAoKuat; uniform float uBerkas; uniform float uAngkat;
	uniform vec2 uRasa; uniform vec3 uPutih; uniform vec3 uWarnaKabut; uniform vec3 uMatahari; uniform vec3 uArahMatahari;
	uniform mat4 uKameraDunia; uniform vec3 uKamera;
	varying float vPajanan;
	// a filmic curve close to a phone camera's: soft shoulder, open shadows, a little contrast
	vec3 nada( vec3 x ) {
		const mat3 masuk = mat3( 0.842479, 0.0423282, 0.0423757, 0.0784336, 0.878469, 0.0784336, 0.0792237, 0.0791661, 0.879143 );
		const mat3 keluar = mat3( 1.19688, - 0.0528969, - 0.0529716, - 0.0980209, 1.15190, - 0.0980435, - 0.0990297, - 0.0989612, 1.15107 );
		x = masuk * max( x, vec3( 0.0 ) );
		x = clamp( ( log2( max( x, vec3( 1e-10 ) ) ) + 12.47393 ) / 16.5, 0.0, 1.0 );
		vec3 x2 = x * x, x4 = x2 * x2;
		x = 15.5 * x4 * x2 - 40.14 * x4 * x + 31.96 * x4 - 6.868 * x2 * x + 0.4298 * x2 + 0.1191 * x - 0.00232;
		// look: more punch than the neutral base
		float l = dot( x, vec3( 0.2126, 0.7152, 0.0722 ) );
		x = pow( max( x, vec3( 0.0 ) ), vec3( uRasa.x ) );
		l = dot( x, vec3( 0.2126, 0.7152, 0.0722 ) );
		x = l + ( x - l ) * uRasa.y;
		x = keluar * x;
		return pow( max( x, vec3( 0.0 ) ), vec3( 2.2 ) );
	}
	float ign( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
	void main() {
		vec3 c = texture2D( tWarna, vUv ).rgb;
		float d = mentah( vUv );
		bool lgt = langit( d );
		vec3 P = posisi( vUv, lgt ? ( uBalik > 0.5 ? 1e-6 : 0.999999 ) : d );
		vec3 arah = normalize( ( uKameraDunia * vec4( P, 0.0 ) ).xyz ), cahaya = texture2D( tAo, vUv ).rgb;
		if ( ! lgt ) {
			float ao = cahaya.r, jauh = length( P );
			float lum = dot( c, vec3( 0.2126, 0.7152, 0.0722 ) ) * vPajanan;
			ao = mix( ao, 1.0, clamp( lum * 0.55, 0.0, 0.6 ) );
			c *= mix( 1.0, ao, uAoKuat );
			// air: thins out with height, glows towards the sun
			float h0 = uKamera.y, dh = arah.y * jauh, H = 900.0;
			float tebal = abs( dh ) < 1.0 ? jauh * exp( - max( h0, 0.0 ) / H ) : jauh * exp( - max( h0, 0.0 ) / H ) * ( 1.0 - exp( - dh / H ) ) / ( dh / H );
			vec3 beta = vec3( 0.80, 1.0, 1.32 ) * 0.693 / uKabut;
			vec3 T = exp( - beta * tebal );
			float g = pow( max( dot( arah, uArahMatahari ), 0.0 ), 6.0 );
			vec3 udara = uWarnaKabut * ( 0.92 + 0.5 * g ) + uMatahari * g * 0.12;
			c = c * T + udara * ( 1.0 - T );
		}
		if ( uBerkas > 0.0 ) {
			// dust and damp in the air scatter mostly forwards: the shafts glow when one looks towards the sun
			float m = dot( arah, uArahMatahari ), f = 0.64 / pow( 1.36 - 1.2 * m, 1.5 );
			c += uMatahari * uBerkas * f * cahaya.g * ( 1.0 - exp( - min( length( P ), 110.0 ) / 90.0 ) );
		}
		vec3 sekitar = texture2D( tPendar, vUv ).rgb;
		// a phone holds the sky and still opens the shade: whole dark areas are lifted, their own contrast stays
		c *= 1.0 + uAngkat * ( clamp( pow( 0.2 / max( dot( sekitar, vec3( 0.2126, 0.7152, 0.0722 ) ) * vPajanan, 0.004 ), 0.42 ), 1.0, 2.1 ) - 1.0 );
		c += sekitar * uPendar;
		vec2 e = vUv - 0.5;
		c *= 1.0 - dot( e, e ) * 0.28;
		c = nada( c * uPutih * vPajanan );
		// stray light in a phone's lens: its deepest shadows are never quite black
		c += vec3( 0.0032, 0.0034, 0.0037 ) * ( 1.0 - 0.75 * uMalam );
		c = mix( c * 12.92, 1.055 * pow( max( c, vec3( 0.0 ) ), vec3( 1.0 / 2.4 ) ) - 0.055, step( 0.0031308, c ) );
		// as brightness and two differences: what follows compares and mixes colours, and never needs to convert them
		vec3 derau = fract( vec3( ign( gl_FragCoord.xy ), ign( gl_FragCoord.yx + 17.0 ), ign( gl_FragCoord.xy + 41.0 ) ) + uAcak * 0.618034 ) - 0.5;
		gl_FragColor = vec4( vec3( dot( c, vec3( 0.25, 0.5, 0.25 ) ), 0.5 + 0.5 * ( c.r - c.b ), 0.5 + dot( c, vec3( - 0.25, 0.5, - 0.25 ) ) ) + derau / 255.0, texture2D( tWarna, vUv ).a );
	}`, {
      tWarna: { value: null }, tDalam: { value: null }, tAo: { value: null }, tPendar: { value: null }, uInv: inv, uBalik: b, uPajanan: { value: 1 }, uKabut: { value: 9000 }, uMalam: { value: 0 },
      uPendar: { value: 0.05 }, uAoKuat: { value: 1 }, uBerkas: { value: 0 }, uAngkat: { value: 0 }, uRasa: { value: this.rasa }, uPutih: { value: this.putih }, uWarnaKabut: { value: this.warnaKabut }, uMatahari: { value: this.warnaMatahari }, uArahMatahari: { value: this.arahMatahari },
      uKameraDunia: { value: new Matrix4() }, uKamera: { value: new Vector3() }, uAcak: this.acak, tKecil: { value: null }, uKunci: { value: 0 }
    }, {}, /* glsl */ `
	varying vec2 vUv; varying float vPajanan;
	uniform sampler2D tKecil; uniform float uPajanan; uniform float uKunci;
	void main() {
		vUv = uv; gl_Position = vec4( position.xy, 0.0, 1.0 );
		// exposure follows the scene like a phone's: brighter under the trees, darker over sunlit roofs (metered low, where the subject is)
		float s = 0.0, w = 0.0;
		for ( int i = 0; i < 7; i ++ ) for ( int j = 0; j < 5; j ++ ) {
			vec2 q = vec2( ( float( i ) + 0.5 ) / 7.0, ( float( j ) + 0.5 ) / 5.0 );
			float l = dot( texture2D( tKecil, q ).rgb, vec3( 0.2126, 0.7152, 0.0722 ) ), k = 1.25 - q.y;
			s += log2( clamp( l, 0.004, 1.2 ) ) * k; w += k;
		}
		vPajanan = uPajanan * ( uKunci > 0.0 ? clamp( pow( uKunci / exp2( s / w ), 0.42 ), 0.8, 1.7 ) : 1.0 );
	}`)
    /**
     * The frame of this moment covers only some of the picture's pixels, each time at slightly shifted places. Here it is laid
     * over what earlier frames gathered: the history is fetched from where this surface stood before, held to the colours now
     * around it, and grows sharper with every frame. Its alpha counts how much has been gathered.
     */
    const kumpul = (diam: 0 | 1) => quad(/* glsl */ `
	uniform sampler2D tKini; uniform highp sampler2D tRapat; uniform sampler2D tLalu;
	uniform vec2 uKecil; uniform vec2 uBesar; uniform vec2 uGeser; uniform mat4 uSilam; uniform float uBalik; uniform float uDiam; uniform float uBaru; uniform float uRapi; uniform float uTakar; uniform float uAcak;
	varying vec2 vUv;
	// how much is remembered while moving, how far the history may stray from what is there now, and how keenly it is read
	const vec2 INGAT = vec2( 2.5, 9.0 ), LONGGAR = vec2( 1.15, 2.0 ), LAJU = vec2( 0.3, 1.5 ); const float RUNCING = 0.65;
	// bicubic history in five reads: it stays sharp while the camera moves
	vec4 silam( vec2 uv ) {
		vec2 p = uv * uBesar, c = floor( p - 0.5 ) + 0.5, f = p - c;
		vec2 w0 = - RUNCING * f * ( 1.0 - f ) * ( 1.0 - f ), w1 = 1.0 + f * f * ( ( 2.0 - RUNCING ) * f - 3.0 + RUNCING ), w3 = - RUNCING * f * f * ( 1.0 - f ), w2 = 1.0 - w0 - w1 - w3, wt = w1 + w2;
		vec2 a = ( c - 1.0 ) / uBesar, b = ( c + w2 / wt ) / uBesar, d = ( c + 2.0 ) / uBesar;
		vec4 r = texture2D( tLalu, vec2( b.x, a.y ) ) * wt.x * w0.y + texture2D( tLalu, vec2( a.x, b.y ) ) * w0.x * wt.y + texture2D( tLalu, b ) * wt.x * wt.y + texture2D( tLalu, vec2( d.x, b.y ) ) * w3.x * wt.y + texture2D( tLalu, vec2( b.x, d.y ) ) * wt.x * w3.y;
		float w = wt.x * w0.y + w0.x * wt.y + wt.x * wt.y + w3.x * wt.y + wt.x * w3.y;
		return max( r / w, vec4( 0.0 ) );
	}
	void main() {
		vec2 P = vUv * uKecil - uGeser, q = floor( P ), f = P - q - 0.5, a = ( q + 0.5 ) / uKecil;
		// at rest each place drawn colours the pixel it falls on; while the camera moves it spreads over its neighbours, or edges
		// and what has just come into view would show as a raster of dots
		vec3 dx = vec3( - 1.0, 0.0, 1.0 ) - f.x, dy = vec3( - 1.0, 0.0, 1.0 ) - f.y, wx = exp( - dx * dx * uRapi ), wy = exp( - dy * dy * uRapi );
		vec3 jml = vec3( 0.0 ), m1 = vec3( 0.0 ), m2 = vec3( 0.0 ), lo = vec3( 9.0 ), hi = vec3( - 9.0 );
		float tenang = 1.0, g = max( max( wx.x, max( wx.y, wx.z ) ) * max( wy.x, max( wy.y, wy.z ) ), 0.03 );
		vec4 t, l;${[-1, 0, 1].map((y) => [-1, 0, 1].map((x) => `
		t = textureLodOffset( tKini, a, 0.0, ivec2( ${x}, ${y} ) ); jml += t.rgb * ( wx[ ${x + 1} ] * wy[ ${y + 1} ] ); m1 += t.rgb; m2 += t.rgb * t.rgb; lo = min( lo, t.rgb ); hi = max( hi, t.rgb ); tenang = min( tenang, t.a );`).join("")).join("")}
		vec3 kini = jml / ( ( wx.x + wx.y + wx.z ) * ( wy.x + wy.y + wy.z ) );
		bool ada = uBaru < 0.5;
		// every reading of the history softens it, so while things move a short memory is the sharper one; only where the picture
		// creeps along must it be longer, or the leaves would sparkle. 1: hardly moved since the picture before, 0: at a pace
		float lambat = 1.0;
#if DIAM
		l = texelFetch( tLalu, ivec2( gl_FragCoord.xy ), 0 );
#else
		float dekat = max( texture2D( tRapat, a ).r, 1e-7 );
		vec4 h = uSilam * vec4( vUv * 2.0 - 1.0, uBalik > 0.5 ? dekat : 1.0 - 2.0 * dekat, 1.0 );
		vec2 u = h.xy / h.w * 0.5 + 0.5;
		ada = ada && h.w > 0.0 && u.x >= 0.0 && u.y >= 0.0 && u.x <= 1.0 && u.y <= 1.0;
		l = ada ? silam( u ) : vec4( 0.0 );
		lambat = 1.0 - smoothstep( LAJU.x, LAJU.y, length( ( u - vUv ) * uBesar ) );
#endif
		float n = ada ? l.a * uTakar : 0.0;
		vec3 rata = m1 / 9.0, sg = sqrt( max( m2 / 9.0 - rata * rata, vec3( 0.0 ) ) ), H = l.rgb;
		// hold the history to what is there now, closely while the camera moves. At rest only what sways needs it: everything
		// else gathers freely, and the thinnest bars and railings come out whole (but not in the first frames after a stop:
		// what is left of the view before must go first, or it lingers for seconds as a raster of dots)
#if DIAM
		bool bebas = uDiam > 0.9 && tenang > 0.5;
		vec3 a0 = max( rata - sg * 2.2, lo - sg ) - 0.004, a1 = min( rata + sg * 2.2, hi + sg ) + 0.004;
#else
		const bool bebas = false;
		float longgar = mix( LONGGAR.x, LONGGAR.y, lambat );
		vec3 a0 = max( rata - sg * longgar, lo ) - 0.004, a1 = min( rata + sg * longgar, hi ) + 0.004;
#endif
		vec3 c = ( a0 + a1 ) * 0.5, o = abs( H - c ) / ( ( a1 - a0 ) * 0.5 );
		float lewat = max( o.x, max( o.y, o.z ) );
		if ( lewat > 1.0 && ! bebas ) { H = c + ( H - c ) / lewat; n *= 1.0 / ( 1.0 + ( lewat - 1.0 ) * ( DIAM == 1 ? 0.25 : 0.6 ) ); }
		n = min( n, DIAM == 1 ? 40.0 : mix( INGAT.x, INGAT.y, lambat ) );
		vec3 hasil = n < 0.02 ? kini : mix( H, kini, g / ( n + g ) );
#if ! DIAM
		// kept in bytes, a long memory would stop short of the truth by several steps: noise carries it there
		hasil += ( fract( 52.9829189 * fract( dot( gl_FragCoord.xy + uAcak * 5.588238, vec2( 0.06711056, 0.00583715 ) ) ) ) - 0.5 ) / 255.0;
#endif
		gl_FragColor = vec4( hasil, min( n + g, TAKAR ) / TAKAR );
	}`, {
      tKini: { value: null }, tRapat: { value: null }, tLalu: { value: null }, uKecil: { value: new Vector2() }, uBesar: { value: new Vector2() }, uGeser: { value: this.geser }, uSilam: { value: new Matrix4() },
      uBalik: b, uDiam: { value: 0 }, uBaru: { value: 1 }, uRapi: { value: 3.8 }, uTakar: { value: 64 }, uAcak: this.acak
    }, { DIAM: diam, TAKAR: diam ? "64.0" : "16.0" })
    this.mKumpul = kumpul(1)
    this.mKumpulGerak = kumpul(0)
    // to the screen: contrast-aware sharpening (after AMD's RCAS) and a grain too fine to see that keeps skies from banding
    const AKHIR = /* glsl */ `
	uniform float uTajam;
	vec3 dari( vec3 c ) { c.yz -= 0.5; return max( vec3( c.x + c.y - c.z, c.x + c.z, c.x - c.y - c.z ), vec3( 0.0 ) ); }
	float ign( vec2 p ) { return fract( 52.9829189 * fract( dot( p, vec2( 0.06711056, 0.00583715 ) ) ) ); }
	vec3 pertajam( vec3 e, vec3 b, vec3 d, vec3 f, vec3 h ) {
		vec3 lo = min( min( b, d ), min( f, h ) ), hi = max( max( b, d ), max( f, h ) );
		vec3 a = min( lo, e ) / ( 4.0 * hi + 1e-4 ), c = ( 1.0 - max( hi, e ) ) / ( 4.0 * lo - 4.0 - 1e-4 ), k3 = max( - a, c );
		float k = max( - 0.1875, min( max( k3.r, max( k3.g, k3.b ) ), 0.0 ) ) * uTajam;
		return ( k * ( b + d + f + h ) + e ) / ( 4.0 * k + 1.0 ) + ( ign( gl_FragCoord.xy ) - 0.5 ) / 255.0;
	}
`
    this.mTampil = quad(/* glsl */ `
	uniform sampler2D tWarna; ${AKHIR}
	void main() {
		ivec2 p = ivec2( gl_FragCoord.xy ), n = textureSize( tWarna, 0 ) - 1;
		gl_FragColor = vec4( pertajam( dari( texelFetch( tWarna, p, 0 ).rgb ), dari( texelFetch( tWarna, max( p - ivec2( 0, 1 ), ivec2( 0 ) ), 0 ).rgb ), dari( texelFetch( tWarna, max( p - ivec2( 1, 0 ), ivec2( 0 ) ), 0 ).rgb ),
			dari( texelFetch( tWarna, min( p + ivec2( 1, 0 ), n ), 0 ).rgb ), dari( texelFetch( tWarna, min( p + ivec2( 0, 1 ), n ), 0 ).rgb ) ), 1.0 );
	}`, { tWarna: { value: null }, uTajam: { value: 0.5 } })
    // the nearest depth around each pixel, so that the soft edge of a thing moves along with the thing; kept as nearness
    this.mRapat = quad(/* glsl */ `
	uniform highp sampler2D tDalam; uniform float uBalik;
	float k( ivec2 p ) { float d = texelFetch( tDalam, p, 0 ).r; return uBalik > 0.5 ? d : 1.0 - d; }
	void main() {
		ivec2 p = ivec2( gl_FragCoord.xy ), n = textureSize( tDalam, 0 ) - 1;
		gl_FragColor = vec4( max( k( p ), max( max( k( max( p - ivec2( 1, 0 ), ivec2( 0 ) ) ), k( min( p + ivec2( 1, 0 ), n ) ) ), max( k( max( p - ivec2( 0, 1 ), ivec2( 0 ) ) ), k( min( p + ivec2( 0, 1 ), n ) ) ) ) ), 0.0, 0.0, 1.0 );
	}`, { tDalam: { value: null }, uBalik: b })
    this.mPetak = quad(/* glsl */ `
	uniform highp sampler2D tSumber; uniform float uKecilkan;
	void main() {
		ivec2 n = textureSize( tSumber, 0 ), p = ivec2( gl_FragCoord.xy ), a = p - 1, b = p + 2;
		if ( uKecilkan > 0.5 ) { a = p * n / ivec2( ${KX}, ${KY} ); b = ( ( p + 1 ) * n + ivec2( ${KX - 1}, ${KY - 1} ) ) / ivec2( ${KX}, ${KY} ); }
		a = max( a, ivec2( 0 ) ); b = min( b, n );
		float m = 0.0;
		for ( int y = a.y; y < b.y; y ++ ) for ( int x = a.x; x < b.x; x ++ ) m = max( m, texelFetch( tSumber, ivec2( x, y ), 0 ).r );
		gl_FragColor = vec4( m, 0.0, 0.0, 1.0 );
	}`, { tSumber: { value: null }, uKecilkan: { value: 1 } })
    /**
     * A finished picture as seen from a camera a moment away. First, as coarsely as the scene itself is drawn, the place in
     * that picture is sought whose surface lands here, starting from the nearest thing around, so that what is in front
     * wins. What the picture does not hold (behind an edge, beyond the border) comes from the one before it, which looked
     * from the other side.
     */
    this.mGeser = quad(/* glsl */ `
	uniform highp sampler2D tRapat; uniform highp sampler2D tPetak;
	uniform mat4 uKe; uniform mat4 uDari; uniform mat4 uDulu; uniform vec2 uKecil; uniform vec2 uBesar; uniform vec2 uGeser; uniform float uBalik; uniform float uAda;
	varying vec2 vUv;
	vec2 pindah( mat4 m, vec2 s, float d ) { vec4 h = m * vec4( s * 2.0 - 1.0, uBalik > 0.5 ? d : 1.0 - 2.0 * d, 1.0 ); return h.xy / h.w * 0.5 + 0.5; }
	float dalam( vec2 s ) { return max( texture2D( tRapat, s - uGeser / uKecil ).r, 1e-7 ); }
	bool luar( vec2 s ) { return s.x < 0.0 || s.y < 0.0 || s.x > 1.0 || s.y > 1.0; }
	void main() {
		float jauh = max( texture2D( tPetak, vUv ).r, 1e-7 ), r = 0.0;
		vec2 s = pindah( uDari, vUv, jauh ), e = vec2( 0.0 );
		for ( int i = 0; i < 4; i ++ ) {
			float d = dalam( s );
			jauh = min( jauh, d );
			e = vUv - pindah( uKe, s, d ); s += e;
			r = length( e * uBesar );
			if ( r < 0.4 ) break;
		}
		gl_FragColor = vec4( s - vUv, 0.0, 1.0 );
		if ( uAda > 0.5 && ( r > 1.4 || luar( s ) ) ) {
			// hidden in that picture: the surface behind goes on past the edge that hides it
			if ( r > 1.4 ) jauh = min( jauh, min( dalam( s + e * 1.5 ), dalam( s - e * 1.5 ) ) );
			vec2 t = pindah( uDulu, vUv, jauh );
			if ( ! luar( t ) ) gl_FragColor = vec4( t - vUv, 1.0, 1.0 );
		}
	}`, {
      tRapat: { value: null }, tPetak: { value: this.petak[1]!.texture }, uKe: { value: new Matrix4() }, uDari: { value: new Matrix4() }, uDulu: { value: new Matrix4() },
      uKecil: { value: new Vector2() }, uBesar: { value: new Vector2() }, uGeser: { value: this.geserJadi }, uBalik: b, uAda: { value: 1 }
    })
    this.mSela = quad(/* glsl */ `
	uniform sampler2D tJadi; uniform sampler2D tLalu; uniform highp sampler2D tGeser; uniform vec2 uBesar; ${AKHIR}
	varying vec2 vUv;
	void main() {
		vec3 g = texture2D( tGeser, vUv ).rgb;
		vec2 s = vUv + g.xy, o = 1.0 / uBesar;
		if ( g.z > 0.5 ) gl_FragColor = vec4( dari( textureLod( tLalu, s, 0.0 ).rgb ), 1.0 );
		else {
			vec3 e = textureLod( tJadi, s, 0.0 ).rgb, b = textureLod( tJadi, s - vec2( 0.0, o.y ), 0.0 ).rgb, d = textureLod( tJadi, s - vec2( o.x, 0.0 ), 0.0 ).rgb, f = textureLod( tJadi, s + vec2( o.x, 0.0 ), 0.0 ).rgb, h = textureLod( tJadi, s + vec2( 0.0, o.y ), 0.0 ).rgb;
			// reading between pixels softens, most of all halfway: give back as much as that takes
			vec2 k = fract( s * uBesar - 0.5 ); k *= ( 1.0 - k ) * 0.7;
			gl_FragColor = vec4( pertajam( dari( e + k.x * ( 2.0 * e - d - f ) + k.y * ( 2.0 * e - b - h ) ), dari( b ), dari( d ), dari( f ), dari( h ) ), 1.0 );
		}
	}`, { tJadi: { value: null }, tLalu: { value: null }, tGeser: { value: null }, uBesar: { value: new Vector2() }, uTajam: { value: 0.5 } })
    this.mesh = new Mesh(g, this.mAo)
    this.mesh.frustumCulled = false
  }

  /** `w`, `h`: gambar tiap bingkai; `W`, `H`: layarnya (piksel). */
  ukuran(w: number, h: number, W: number, H: number) {
    if (this.W !== W || this.H !== H) {
      for (const k of [...(this.halus ?? []), ...(this.ringkas ?? [])]) k.rt.dispose()
      this.W = W; this.H = H; this.halus = this.ringkas = this.kini = this.dulu = null; this.baru = true
    }
    if (this.utama?.width === w && this.utama.height === h) return
    for (const t of [this.utama, this.aoA, this.aoB, this.akhir, ...this.tangga]) t?.dispose()
    const d = new DepthTexture(w, h, FloatType)
    d.minFilter = d.magFilter = NearestFilter
    this.utama = new WebGLRenderTarget(w, h, { type: HalfFloatType, format: RGBAFormat, depthTexture: d, minFilter: LinearFilter, magFilter: LinearFilter, generateMipmaps: false })
    const w2 = Math.ceil(w / 2), h2 = Math.ceil(h / 2), rg = { type: UnsignedByteType, format: RGFormat, depthBuffer: false, generateMipmaps: false } as const
    this.aoA = new WebGLRenderTarget(w2, h2, rg); this.aoB = new WebGLRenderTarget(w2, h2, rg)
    this.akhir = new WebGLRenderTarget(w, h, { type: UnsignedByteType, format: RGBAFormat, depthBuffer: false, generateMipmaps: false, minFilter: NearestFilter, magFilter: NearestFilter })
    this.tangga = []
    let a = w2, b = h2
    for (let i = 0; i < 6 && Math.min(a, b) > 8; i++) {
      this.tangga.push(new WebGLRenderTarget(a, b, { type: HalfFloatType, format: RGBAFormat, depthBuffer: false, generateMipmaps: false }))
      a = Math.ceil(a / 2); b = Math.ceil(b / 2)
    }
  }

  private jalan(m: ShaderMaterial, ke: WebGLRenderTarget | null) {
    this.mesh.material = m
    this.gl.setRenderTarget(ke)
    this.gl.render(this.mesh, this.cam)
  }

  /** Gambar adegan ini langsung ke layar; `sesudah` menerima kedalamannya begitu gambar utamanya selesai. */
  gambar(scene: Scene, cam: PerspectiveCamera, sikap = -1, sesudah: (dalam: Texture) => void = () => {}) {
    this.mulai(cam)
    this.lukis(scene, cam, true)
    this.olah(cam, sikap, sesudah)
    this.tampilkan(this.kini!)
  }
  /** Gambar yang terkumpul, dipertajam, ke layar. */
  private tampilkan(k: Kumpulan) {
    u1(this.mTampil, "tWarna").value = k.rt.texture; u1(this.mTampil, "uTajam").value = this.tajam
    this.jalan(this.mTampil, null)
  }
  /** Tampilkan yang terlihat dari sikap kamera nomor `sikap` (`vp`: dunia → layarnya), disusun dari gambar-gambar yang sudah jadi. */
  sela(vp: Matrix4, sikap: number) {
    const a = this.kini!, b = this.dulu, w = this.rapat!.width, h = this.rapat!.height, m = this.mGeser
    if (a.sikap === sikap || b?.sikap === sikap) { this.tampilkan(a.sikap === sikap ? a : b!); return }
    if (!this.siap) {
      u1(this.mPetak, "tSumber").value = this.rapat!.texture; u1(this.mPetak, "uKecilkan").value = 1
      this.jalan(this.mPetak, this.petak[0]!)
      u1(this.mPetak, "tSumber").value = this.petak[0]!.texture; u1(this.mPetak, "uKecilkan").value = 0
      this.jalan(this.mPetak, this.petak[1]!)
      this.siap = true
    }
    if (this.asalnya?.width !== w || this.asalnya.height !== h) {
      this.asalnya?.dispose()
      this.asalnya = new WebGLRenderTarget(w, h, { type: HalfFloatType, format: RGBAFormat, depthBuffer: false, generateMipmaps: false, minFilter: NearestFilter, magFilter: NearestFilter })
    }
    const balik = this.m4.copy(vp).invert()
    u1(m, "tRapat").value = this.rapat!.texture
    ;(u1(m, "uDari").value as Matrix4).multiplyMatrices(a.vp, balik); (u1(m, "uKe").value as Matrix4).copy(a.vp).invert().premultiply(vp)
    if (b) (u1(m, "uDulu").value as Matrix4).multiplyMatrices(b.vp, balik)
    u1(m, "uAda").value = b ? 1 : 0
    ;(u1(m, "uKecil").value as Vector2).set(w, h); (u1(m, "uBesar").value as Vector2).set(this.W, this.H)
    this.jalan(m, this.asalnya)
    const q = this.mSela
    u1(q, "tJadi").value = a.rt.texture; u1(q, "tLalu").value = (b ?? a).rt.texture; u1(q, "tGeser").value = this.asalnya.texture; u1(q, "uTajam").value = this.tajam
    ;(u1(q, "uBesar").value as Vector2).set(this.W, this.H)
    this.jalan(q, null)
  }
  private readonly m4 = new Matrix4()

  /** Mulai satu gambar penuh dari kamera ini. */
  mulai(cam: PerspectiveCamera) {
    const { utama, W } = this, w = utama.width, h = utama.height, e = cam.projectionMatrix.elements, lalu = this.kini?.vp.elements
    this.vp.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)
    this.diam = !this.baru && lalu !== undefined && this.vp.elements.every((v, i) => Math.abs(v - lalu[i]!) < 1e-5 * Math.max(1, Math.abs(v)))
    // shift the grid by less than a pixel, by the Halton sequence: as many places as it takes to fill every pixel of the screen
    const banyak = Math.min(48, Math.ceil((8 * W * W) / (w * w))), k = (this.bingkai++ % banyak) + 1
    this.e8 = e[8]!; this.e9 = e[9]!
    this.geser.set(halton(k, 2) - 0.5, halton(k, 3) - 0.5)
    e[8] = this.e8 + (2 * this.geser.x) / w; e[9] = this.e9 + (2 * this.geser.y) / h
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
  }
  private e8 = 0
  private e9 = 0
  /** Gambar adegannya, atau sebagiannya (menurut lapisan yang dilihat kameranya); bagian pertama mengosongkan kanvasnya dulu. */
  lukis(scene: Scene, cam: PerspectiveCamera, pertama: boolean) {
    this.gl.setRenderTarget(this.utama)
    this.gl.autoClear = pertama
    this.gl.render(scene, cam)
    this.gl.autoClear = true
  }
  /** Olah gambar yang adegannya sudah lengkap: sudut gelap, pendar, udara, nada, lalu kumpulkan. */
  olah(cam: PerspectiveCamera, sikap: number, sesudah: (dalam: Texture) => void = () => {}) {
    const { utama, W, H } = this, w = utama.width, h = utama.height, e = cam.projectionMatrix.elements
    sesudah(utama.depthTexture!)
    this.inv.copy(cam.projectionMatrixInverse)
    this.acak.value = this.bingkai % 64
    const u = (m: ShaderMaterial, k: string) => m.uniforms[k]!
    const mt = this.matahari, terang = this.atur.ao && this.berkas > 0 && mt !== null && mt.peta.every((t) => t !== null)
    if (this.atur.ao) {
      if (terang) mt.peta.forEach((t, i) => {
        u(this.mAo, `tBayang${i}`).value = t
        ;(u(this.mAo, `uBayang${i}`).value as Matrix4).multiplyMatrices(mt.matriks[i]!, cam.matrixWorld)
      })
      u(this.mAo, "uBerkas").value = terang ? this.berkas : 0
      u(this.mAo, "tDalam").value = utama.depthTexture
      ;(u(this.mAo, "uPiksel").value as Vector2).set(1 / this.aoA.width, 1 / this.aoA.height)
      ;(u(this.mAo, "uProj").value as Matrix4).copy(cam.projectionMatrix)
      this.jalan(this.mAo, this.aoA)
      u(this.mHalus, "tDalam").value = utama.depthTexture
      u(this.mHalus, "tAo").value = this.aoA.texture
      ;(u(this.mHalus, "uArah").value as Vector2).set(1 / this.aoA.width, 0)
      this.jalan(this.mHalus, this.aoB)
      u(this.mHalus, "tAo").value = this.aoB.texture
      ;(u(this.mHalus, "uArah").value as Vector2).set(0, 1 / this.aoA.height)
      this.jalan(this.mHalus, this.aoA)
    }
    if (this.atur.pendar) {
      let src = utama.texture, sw = w, sh = h
      this.tangga.forEach((t, i) => {
        u(this.mTurun, "tSumber").value = src
        ;(u(this.mTurun, "uPiksel").value as Vector2).set(1 / sw, 1 / sh)
        u(this.mTurun, "uAwal").value = i === 0 ? 1 : 0
        this.jalan(this.mTurun, t)
        src = t.texture; sw = t.width; sh = t.height
      })
      // back up, each level blended into the next larger one
      for (let i = this.tangga.length - 2; i >= 1; i--) {
        const a = this.tangga[i + 1]!, b = this.tangga[i]!, c = this.naikan(i, b)
        u(this.mNaik, "tSumber").value = a.texture
        u(this.mNaik, "tBesar").value = b.texture
        ;(u(this.mNaik, "uPiksel").value as Vector2).set(1 / a.width, 1 / a.height)
        this.jalan(this.mNaik, c)
        this.tangga[i] = c
        this.cadangan[i] = b
      }
    }
    const m = this.mGabung
    u(m, "tWarna").value = utama.texture; u(m, "tDalam").value = utama.depthTexture; u(m, "tAo").value = this.aoA.texture
    u(m, "uAoKuat").value = this.atur.ao ? 1 : 0
    u(m, "uBerkas").value = terang ? this.berkas : 0
    u(m, "uAngkat").value = this.atur.pendar && this.malam < 0.5 ? this.angkat : 0
    u(m, "tPendar").value = this.tangga[1]!.texture
    u(m, "uPendar").value = this.atur.pendar ? (this.malam > 0.5 ? 0.14 : 0.045) : 0
    u(m, "tKecil").value = this.tangga[this.tangga.length - 1]!.texture; u(m, "uKunci").value = this.atur.pendar ? this.kunci : 0
    u(m, "uPajanan").value = this.pajanan; u(m, "uKabut").value = this.kabut; u(m, "uMalam").value = this.malam
    ;(u(m, "uKameraDunia").value as Matrix4).copy(cam.matrixWorld)
    ;(u(m, "uKamera").value as Vector3).setFromMatrixPosition(cam.matrixWorld)
    this.jalan(m, this.akhir)
    e[8] = this.e8; e[9] = this.e9
    cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert()
    if (this.rapat?.width !== w || this.rapat.height !== h) {
      this.rapat?.dispose()
      this.rapat = new WebGLRenderTarget(w, h, { type: HalfFloatType, format: RedFormat, depthBuffer: false, generateMipmaps: false, minFilter: NearestFilter, magFilter: NearestFilter })
    }
    u(this.mRapat, "tDalam").value = utama.depthTexture
    this.jalan(this.mRapat, this.rapat)
    this.geserJadi.copy(this.geser); this.siap = false
    const { diam } = this, lalu = this.kini, q = diam ? this.mKumpul : this.mKumpulGerak, r = w / W
    const buat = (type: typeof HalfFloatType | typeof UnsignedByteType, takar: number): Kumpulan =>
      ({ rt: new WebGLRenderTarget(W, H, { type, format: RGBAFormat, depthBuffer: false, generateMipmaps: false, minFilter: LinearFilter, magFilter: LinearFilter }), takar, vp: new Matrix4(), sikap: -1 })
    const dua = diam ? (this.halus ??= [buat(HalfFloatType, 64), buat(HalfFloatType, 64)]) : (this.ringkas ??= [buat(UnsignedByteType, 16), buat(UnsignedByteType, 16)]), kini = dua[0] === lalu ? dua[1] : dua[0]
    u(q, "tKini").value = this.akhir.texture; u(q, "tRapat").value = this.rapat.texture; u(q, "tLalu").value = (lalu ?? dua[1]).rt.texture; u(q, "uTakar").value = lalu?.takar ?? 1
    ;(u(q, "uKecil").value as Vector2).set(w, h); (u(q, "uBesar").value as Vector2).set(W, H)
    if (lalu) (u(q, "uSilam").value as Matrix4).copy(this.vp).invert().premultiply(lalu.vp)
    this.henti = diam ? this.henti + 1 : 0
    u(q, "uDiam").value = this.henti > 12 ? 1 : 0.7; u(q, "uBaru").value = this.baru ? 1 : 0; u(q, "uRapi").value = diam ? 1 / (0.38 * r * r + 0.015) : 3.8
    this.jalan(q, kini.rt)
    // what was gathered before the scene changed must not be mixed into the next in-between picture
    this.dulu = this.baru ? null : lalu
    this.kini = kini; kini.vp.copy(this.vp); kini.sikap = sikap; this.baru = false
  }
  private readonly cadangan: Array<WebGLRenderTarget | undefined> = []
  private naikan(i: number, mirip: WebGLRenderTarget): WebGLRenderTarget {
    const c = this.cadangan[i]
    if (c && c.width === mirip.width && c.height === mirip.height) return c
    c?.dispose()
    return new WebGLRenderTarget(mirip.width, mirip.height, { type: HalfFloatType, format: RGBAFormat, depthBuffer: false, generateMipmaps: false })
  }
}
