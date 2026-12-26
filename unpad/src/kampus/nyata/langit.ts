/**
 * Langit Jatinangor: matahari di tempatnya yang benar (lintang kampus, 23 Desember), awan, langit malam dengan cahaya kota,
 * dan peta lingkungan yang menerangi semua benda. Kecerahan langit diukur dari gambarnya sendiri, supaya
 * perbandingan matahari dan langit selalu wajar pada jam mana pun.
 */
import {
  BackSide, Color, CubeCamera, FloatType, Mesh, MeshBasicMaterial, PMREMGenerator, Scene, SphereGeometry, Vector3, WebGLCubeRenderTarget,
  type Texture, type WebGLRenderer, type WebGLRenderTarget
} from "three"
import { Sky } from "three/addons/objects/Sky.js"

export type Suasana = "pagi" | "siang" | "sore" | "malam"

interface Resep {
  readonly nama: string
  /** Jam WIB. */
  readonly jam: number
  readonly awan: number
  readonly pekat: number
  readonly rayleigh: number
  readonly mie: number
  /** Penyinaran matahari tegak lurus terhadap langit mendatar. */
  readonly banding: number
  readonly pajanan: number
  /** Kejenuhan warna langit, dan seberapa jauh kamera menetralkan warna cahayanya (0…1). */
  readonly jenuh: number
  readonly netral: number
  /** Kontras dan kejenuhan gambar akhir, dan kehangatan di atas penyetelan putih (pengali merah dan biru). */
  readonly rasa: readonly [number, number]
  readonly hangat: readonly [number, number]
  /** Kabut: jarak (m) saat separuh warna hilang di permukaan tanah. */
  readonly kabut: number
  /** Terang rata-rata yang dianggap wajar oleh pajanan otomatis; 0: pajanan tetap. */
  readonly kunci: number
  /** Berkas cahaya di antara pepohonan. */
  readonly berkas: number
  /** Seberapa jauh bagian yang teduh diterangi, seperti kamera ponsel (0…1). */
  readonly angkat: number
}

export const suasana: Record<Suasana, Resep> = {
  pagi: { nama: "Pagi", jam: 6.75, awan: 0.38, pekat: 0.3, rayleigh: 1.7, mie: 0.011, banding: 3.9, pajanan: 2.6, rasa: [1.4, 1.05], hangat: [1.06, 0.93], jenuh: 0.74, netral: 0.42, kabut: 5200, kunci: 0.15, berkas: 0.015, angkat: 1 },
  siang: { nama: "Siang", jam: 10.3, awan: 0.44, pekat: 0.42, rayleigh: 1.15, mie: 0.0045, banding: 4.3, pajanan: 2.7, rasa: [1.5, 1.03], hangat: [1.045, 0.94], jenuh: 0.86, netral: 0.72, kabut: 14000, kunci: 0.17, berkas: 0, angkat: 0.5 },
  sore: { nama: "Sore", jam: 17.05, awan: 0.46, pekat: 0.4, rayleigh: 2.3, mie: 0.010, banding: 3.7, pajanan: 2.6, rasa: [1.42, 1.08], hangat: [1.09, 0.84], jenuh: 0.9, netral: 0.12, kabut: 9000, kunci: 0.12, berkas: 0.011, angkat: 1 },
  malam: { nama: "Malam", jam: 20, awan: 0.4, pekat: 0.3, rayleigh: 1, mie: 0.005, banding: 0.5, pajanan: 1.5, rasa: [1.26, 1.1], hangat: [1, 1], jenuh: 1, netral: 0, kabut: 9000, kunci: 0, berkas: 0, angkat: 0 }
}

const LAT = (-6.9255 * Math.PI) / 180, DEKLINASI = (-23.43 * Math.PI) / 180
/** Arah matahari (three.js: x timur, y naik, z selatan) pada jam WIB di Jatinangor; bawaannya 23 Desember. `perata`: perata waktu (jam). */
export function arahMatahari(jam: number, deklinasi = DEKLINASI, perata = -0.02): Vector3 {
  const surya = jam + (107.7735 - 105) / 15 + perata, H = ((surya - 12) * Math.PI) / 12
  const e = Math.cos(deklinasi) * -Math.sin(H)
  const n = Math.cos(LAT) * Math.sin(deklinasi) - Math.sin(LAT) * Math.cos(deklinasi) * Math.cos(H)
  const u = Math.sin(LAT) * Math.sin(deklinasi) + Math.cos(LAT) * Math.cos(deklinasi) * Math.cos(H)
  return new Vector3(e, u, -n).normalize()
}

const MALAM_GLSL = /* glsl */ `
	uniform float uFaktor;
	uniform float uJenuh;
	uniform float uMalam;
	float acakB( vec3 p ) { p = fract( p * 0.3183099 + 0.1 ); p *= 17.0; return fract( p.x * p.y * p.z * ( p.x + p.y + p.z ) ); }
	vec3 langitMalam( vec3 d ) {
		float t = clamp( d.y, 0.0, 1.0 );
		// the sky over a city: deep blue overhead, a warm haze on the horizon
		vec3 c = mix( vec3( 0.075, 0.062, 0.058 ), vec3( 0.0085, 0.013, 0.028 ), pow( t, 0.42 ) );
		vec3 q = d * 260.0, i = floor( q ), f = fract( q ) - 0.5;
		float h = acakB( i );
		c += vec3( 0.9, 0.95, 1.0 ) * smoothstep( 0.28, 0.0, length( f ) ) * step( 0.9965, h ) * ( h - 0.9965 ) * 220.0 * smoothstep( 0.05, 0.4, d.y );
		return c;
	}
`

export class Langit {
  readonly langit: Sky
  readonly arah = new Vector3(0, 1, 0)
  /** Hari ke-n dan jam WIB yang dipaksakan, untuk membandingkan dengan foto bertanggal. */
  surya: readonly [number, number] | null = null
  readonly warnaMatahari = new Color(1, 1, 1)
  /** Warna langit di kaki langit (untuk kabut) dan penyinaran langit mendatar. */
  readonly kaki = new Color(0.6, 0.7, 0.8)
  kuat = 1
  /** Cahaya langit (tanpa matahari) yang jatuh di tanah datar; rata-ratanya 1. */
  readonly datar = new Color(1, 1, 1)
  /** Penyetelan putih kamera. */
  readonly putih = new Color(1, 1, 1)
  resep: Resep = suasana.siang
  private readonly gl: WebGLRenderer
  private readonly pmrem: PMREMGenerator
  private readonly ruang = new Scene()
  private readonly tanah: Mesh<SphereGeometry, MeshBasicMaterial>
  private rt: WebGLRenderTarget | null = null

  constructor(gl: WebGLRenderer) {
    this.gl = gl
    this.langit = new Sky()
    this.langit.scale.setScalar(60000)
    this.langit.frustumCulled = false
    this.langit.renderOrder = 10
    const m = this.langit.material
    m.uniforms["uFaktor"] = { value: 1 }
    m.uniforms["uMalam"] = { value: 0 }
    m.uniforms["uJenuh"] = { value: 1 }
    m.fragmentShader = m.fragmentShader
      .replace("void main() {", MALAM_GLSL + "\n\t\tvoid main() {")
      .replace("gl_FragColor = vec4( texColor, 1.0 );", "{ float l0 = max( dot( texColor, vec3( 0.25, 0.6, 0.15 ) ), 1e-5 ); texColor *= pow( min( l0, 3.0 ) / 0.2, -0.58 ); }\n\t\t\ttexColor = min( texColor * uFaktor, vec3( 90.0 ) );\n\t\t\ttexColor = mix( vec3( dot( texColor, vec3( 0.25, 0.6, 0.15 ) ) ), texColor, uJenuh );\n\t\t\tgl_FragColor = vec4( mix( texColor, langitMalam( direction ) + texColor * 0.004, uMalam ), 1.0 );")
    this.pmrem = new PMREMGenerator(gl)
    // light from below: sunlit ground seen from the air
    this.tanah = new Mesh(new SphereGeometry(400, 32, 16, 0, Math.PI * 2, Math.PI * 0.502, Math.PI * 0.498), new MeshBasicMaterial({ side: BackSide }))
  }

  /** Atur jam, ukur langitnya, dan kembalikan peta lingkungan yang baru. */
  atur(s: Suasana): Texture {
    const r = (this.resep = suasana[s]), u = this.langit.material.uniforms, malam = s === "malam"
    if (malam) this.arah.set(-0.42, 0.72, 0.55).normalize() // a high moon
    else if (this.surya) { const [n, jam] = this.surya, B = (2 * Math.PI * (n - 81)) / 364; this.arah.copy(arahMatahari(jam, (23.44 * Math.PI / 180) * Math.sin((2 * Math.PI * (284 + n)) / 365), (9.87 * Math.sin(2 * B) - 7.53 * Math.cos(B) - 1.5 * Math.sin(B)) / 60)) }
    else this.arah.copy(arahMatahari(r.jam))
    const set = (k: string, v: number) => { u[k]!.value = v }
    ;(u["sunPosition"]!.value as Vector3).copy(malam ? arahMatahari(17.95) : this.arah)
    set("rayleigh", r.rayleigh); set("mieCoefficient", r.mie); set("mieDirectionalG", 0.82)
    set("cloudCoverage", r.awan); set("cloudDensity", r.pekat); set("cloudElevation", 0.42)
    set("time", 5200 + r.jam * 900); set("cloudSpeed", 0.00004)
    set("showSunDisc", 0); set("uFaktor", 1); set("uMalam", 0); set("uJenuh", malam ? 1 : r.jenuh * 0.56)

    // measure the raw sky
    const gl = this.gl, N = 32
    const cube = new WebGLCubeRenderTarget(N, { type: FloatType, generateMipmaps: false }), cam = new CubeCamera(1, 200000, cube)
    this.ruang.clear(); this.ruang.add(this.langit)
    const lama = gl.getRenderTarget()
    cam.update(gl, this.ruang)
    const E = [0, 0, 0], kaki = [0, 0, 0]
    let wk = 0
    const px = new Float32Array(N * N * 4)
    for (let f = 0; f < 6; f++) {
      gl.readRenderTargetPixels(cube, 0, 0, N, N, px, f)
      for (let j = 0; j < N; j++)
        for (let i = 0; i < N; i++) {
          const a = ((i + 0.5) / N) * 2 - 1, b = ((j + 0.5) / N) * 2 - 1, l = Math.hypot(1, a, b)
          // direction of the texel; only its height matters
          const y = (f === 2 ? 1 : f === 3 ? -1 : -b) / l, dw = 4 / (N * N * l * l * l), k = (j * N + i) * 4
          if (y > 0) for (let c = 0; c < 3; c++) E[c]! += px[k + c]! * y * dw
          if (y > 0.02 && y < 0.12) { wk += dw; for (let c = 0; c < 3; c++) kaki[c]! += px[k + c]! * dw }
        }
    }
    cube.dispose()
    const mean = (E[0]! + E[1]! + E[2]!) / 3 || 1, faktor = malam ? 1 / mean : 1 / mean
    set("uFaktor", faktor); set("uMalam", malam ? 1 : 0)
    this.datar.setRGB(E[0]! * faktor, E[1]! * faktor, E[2]! * faktor)
    if (malam) this.kaki.setRGB(0.052, 0.046, 0.05)
    else this.kaki.setRGB((kaki[0]! / wk) * faktor, (kaki[1]! / wk) * faktor, (kaki[2]! / wk) * faktor)
    this.kuat = r.banding
    // the sun's colour reddens with the air it crosses
    if (malam) this.warnaMatahari.setRGB(0.55, 0.68, 1)
    else {
      const am = 1 / (Math.max(this.arah.y, 0.03) + 0.15 * Math.pow(93.885 - (90 - Math.asin(this.arah.y) * 57.2958), -1.253) || 1)
      const t = [0.11, 0.19, 0.36].map((k) => Math.exp(-k * Math.min(am, 14) * 0.82))
      const p = Math.max(...t)
      this.warnaMatahari.setRGB(t[0]! / p, t[1]! / p, t[2]! / p)
    }
    // a camera's white balance: most of the way to neutral for a grey card lying in the open
    const abu = [0, 1, 2].map((c) => (E[c]! * faktor) + r.banding * this.arah.y * [this.warnaMatahari.r, this.warnaMatahari.g, this.warnaMatahari.b][c]!)
    const rata = (abu[0]! + abu[1]! + abu[2]!) / 3
    const [pr, pg, pb] = abu.map((v) => Math.pow(rata / v, r.netral)) as [number, number, number]
    this.putih.setRGB(pr * r.hangat[0], pg, pb * r.hangat[1])
    // the ground that lights things from below: grass, roofs and asphalt, about 17 % grey-green
    const datar = (malam ? 0.06 : 1) + (malam ? 0.02 : r.banding * this.arah.y)
    this.tanah.material.color.setRGB((0.17 * datar) / Math.PI, (0.165 * datar) / Math.PI, (0.115 * datar) / Math.PI)
    this.ruang.add(this.tanah)
    this.rt?.dispose()
    this.rt = this.pmrem.fromScene(this.ruang, 0.012, 1, 200000)
    this.ruang.clear()
    gl.setRenderTarget(lama)
    // a camera shows the sky's own blue, but the light bounced about below it is far less so
    set("showSunDisc", malam ? 0 : 1); set("uJenuh", malam ? 1 : r.jenuh)
    return this.rt.texture
  }

  /** Awan bergerak pelan. */
  gerak(dt: number) {
    this.langit.material.uniforms["time"]!.value += dt
  }
}
