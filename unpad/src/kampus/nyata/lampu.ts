/**
 * Cahaya lampu malam. Semua lampu dilukis dari atas ke dua peta cahaya (kampus 0,6 m per piksel, kota 3 m) yang dibaca
 * bahan-bahan di tanah dan dinding; lampunya sendiri digambar sebagai titik supaya tetap terlihat dari jauh. Dibuat
 * saat malam pertama kali dipilih.
 */
import {
  AddEquation, AdditiveBlending, BufferAttribute, BufferGeometry, Color, CustomBlending, Float32BufferAttribute, HalfFloatType, InstancedBufferAttribute, InstancedBufferGeometry, LinearFilter, Mesh,
  OneFactor, OrthographicCamera, Points, RGBAFormat, Scene, ShaderMaterial, Vector4, WebGLRenderTarget, type Texture, type WebGLRenderer
} from "three"
import { seeded } from "../geo.ts"
import { seragam } from "./bahan.ts"
import type { Building } from "../campus.ts"
import type { Lampu } from "./halaman/lahan.ts"
import { KISI, type Medan } from "./medan.ts"

type Kotak = readonly [number, number, number, number]
const KAMPUS: Kotak = [KISI.x0, KISI.y0, KISI.x1, KISI.y1], KOTA: Kotak = [-2400, -2400, 2400, 2400]

/** Lampu-lampu kecil di dinding gedung kampus: di atas pintu, teras dan selasarnya. */
export function lampuDinding(gedung: ReadonlyArray<Building>): Array<Lampu> {
  const out: Array<Lampu> = []
  for (const b of gedung) {
    if (!b.campus) continue
    const w = b.id % 3 ? 0xffe0b4 : 0xf2f3ff
    b.footprint.forEach((p, i) => {
      const q = b.footprint[(i + 1) % b.footprint.length]!, L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.floor(L / 9)
      if (L < 5) return
      const tx = (q[0] - p[0]) / L, ty = (q[1] - p[1]) / L
      for (let k = 0; k < Math.max(1, n); k++) {
        // never the same twice, but the same every time
        const u = Math.abs(Math.sin(b.id * 0.37 + i * 12.9 + k * 78.2) * 43758.5) % 1
        if (u < 0.22) continue
        const s = ((k + 0.5) / Math.max(1, n)) * L
        out.push({ x: p[0] + tx * s + ty * 0.9, y: p[1] + ty * s - tx * 0.9, t: 2.9, r: 6.5, kuat: 0.34 + u * 0.5, w })
      }
    })
  }
  return out
}

function peta(gl: WebGLRenderer, lampu: ReadonlyArray<Lampu>, k: Kotak, S: number): Texture {
  const W = k[2] - k[0], H = k[3] - k[1], g = new InstancedBufferGeometry(), w = new Color()
  g.setAttribute("position", new BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3)); g.setIndex([0, 1, 2, 0, 2, 3])
  const letak = new Float32Array(lampu.length * 4), warna = new Float32Array(lampu.length * 3)
  lampu.forEach((l, i) => { letak.set([l.x, -l.y, Math.max(0.8, Math.abs(l.t)), l.r], i * 4); w.set(l.w); warna.set([w.r * l.kuat, w.g * l.kuat, w.b * l.kuat], i * 3) })
  g.setAttribute("aLetak", new InstancedBufferAttribute(letak, 4)); g.setAttribute("aWarna", new InstancedBufferAttribute(warna, 3)); g.instanceCount = lampu.length
  const m = new ShaderMaterial({
    depthTest: false, depthWrite: false, transparent: true, blending: CustomBlending, blendEquation: AddEquation, blendSrc: OneFactor, blendDst: OneFactor,
    vertexShader: /* glsl */ `
	attribute vec4 aLetak; attribute vec3 aWarna; varying vec2 vQ; varying vec3 vW; varying vec2 vTR;
	void main() {
		float r = aLetak.w * 1.9; vQ = position.xy * r; vW = aWarna; vTR = vec2( aLetak.z, r );
		gl_Position = vec4( ( aLetak.xy + vQ - vec2( ${k[0].toFixed(1)}, ${(-k[3]).toFixed(1)} ) ) / vec2( ${W.toFixed(1)}, ${H.toFixed(1)} ) * 2.0 - 1.0, 0.0, 1.0 );
	}`,
    fragmentShader: /* glsl */ `
	varying vec2 vQ; varying vec3 vW; varying vec2 vTR;
	void main() {
		float d2 = dot( vQ, vQ ), h2 = vTR.x * vTR.x, c = h2 / ( h2 + d2 ), j = clamp( 1.0 - d2 / ( vTR.y * vTR.y ), 0.0, 1.0 );
		// inverse square with the light's slant, and a little that skims further out from the lamp's side
		gl_FragColor = vec4( vW * ( c * sqrt( c ) + 0.10 ) * j * j, 1.0 );
	}`
  })
  const mesh = new Mesh(g, m), s = new Scene(), t = new WebGLRenderTarget(Math.round(W / S), Math.round(H / S), { type: HalfFloatType, format: RGBAFormat, minFilter: LinearFilter, magFilter: LinearFilter, depthBuffer: false, generateMipmaps: false })
  mesh.frustumCulled = false; s.add(mesh)
  const lama = gl.getRenderTarget()
  gl.setRenderTarget(t); gl.setClearColor(0, 0); gl.clear(); gl.render(s, new OrthographicCamera()); gl.setRenderTarget(lama)
  g.dispose(); m.dispose()
  return t.texture
}

/** Lampu sebagai titik cahaya: setidaknya satu setengah piksel, meredup dengan jarak seperti lampu sungguhan. */
function titik(lampu: ReadonlyArray<Lampu>, medan: Medan): Points {
  const g = new BufferGeometry(), w = new Color(), pos: Array<number> = [], warna: Array<number> = []
  const satu = (x: number, y: number, z: number, hex: number, kuat: number) => { pos.push(x, z, -y); w.set(hex); warna.push(w.r * kuat, w.g * kuat, w.b * kuat) }
  for (const l of lampu) satu(l.x, l.y, medan.tinggi(l.x, l.y) + l.t, l.w, l.kuat)
  // the rest of the city, out to the far side of the basin: dense where it is low and level, thin up the slopes
  const a = seeded(97)
  for (let i = 0; i < 26000; i++) {
    const arah = a() * Math.PI * 2, r = 2350 * Math.pow(12, a() ** 1.25), z = medan.tinggiJauh(arah, r), curam = Math.abs(medan.tinggiJauh(arah, r * 1.05) - z) / (r * 0.05)
    if (a() < Math.min(0.97, curam * 14) || a() < (z - 60) / 420) continue
    satu(Math.sin(arah) * r, Math.cos(arah) * r, z + 9, a() < 0.66 ? 0xffb968 : a() < 0.8 ? 0xf6f1e6 : 0xffd9a0, 0.35 + a() ** 3 * 1.9)
  }
  g.setAttribute("position", new Float32BufferAttribute(pos, 3)); g.setAttribute("aWarna", new Float32BufferAttribute(warna, 3))
  const p = new Points(g, new ShaderMaterial({
    transparent: true, depthWrite: false, blending: AdditiveBlending, uniforms: { uTinggi: { value: 720 } },
    vertexShader: /* glsl */ `
	attribute vec3 aWarna; uniform float uTinggi; varying vec3 vW;
	void main() {
		vec4 p = modelViewMatrix * vec4( position, 1.0 );
		float d = length( p.xyz ), s = 0.55 * uTinggi * projectionMatrix[ 1 ][ 1 ] * 0.5 / d;
		gl_PointSize = clamp( s, 2.2, 26.0 );
		// a lamp smaller than its point spreads the same light thinner; near ones are drawn as real lamps
		vW = aWarna * 26.0 * clamp( s * s / 4.84, 0.22, 1.0 ) * smoothstep( 25.0, 70.0, d );
		gl_Position = projectionMatrix * p;
	}`,
    fragmentShader: /* glsl */ `
	varying vec3 vW;
	void main() { float r = length( gl_PointCoord - 0.5 ) * 2.0; gl_FragColor = vec4( vW * exp( - r * r * 3.0 ) * step( r, 1.0 ), 1.0 ); }`
  }))
  p.frustumCulled = false
  return p
}

/** Nyalakan semuanya: peta cahaya ke bahan-bahan, dan titik lampunya untuk dipasang di adegan. */
export function pasangLampu(gl: WebGLRenderer, medan: Medan, kampus: ReadonlyArray<Lampu>, dinding: ReadonlyArray<Lampu>, kota: ReadonlyArray<Lampu>): Points {
  const ada = new Set(kampus.map((l) => `${Math.round(l.x / 14)},${Math.round(l.y / 14)}`))
  // where the campus streets have lamps of their own the town's list steps back
  const luar = kota.filter((l) => { const i = Math.round(l.x / 14), j = Math.round(l.y / 14); for (let a = -1; a < 2; a++) for (let b = -1; b < 2; b++) if (ada.has(`${i + a},${j + b}`)) return false; return true })
  seragam.tLampu.value = peta(gl, [...kampus, ...dinding, ...luar.filter((l) => l.x > KISI.x0 && l.x < KISI.x1 && Math.abs(l.y) < 840)], KAMPUS, 0.6)
  seragam.uLampu.value = new Vector4(KAMPUS[0], -KAMPUS[3], 1 / (KAMPUS[2] - KAMPUS[0]), 1 / (KAMPUS[3] - KAMPUS[1]))
  seragam.tLampuKota.value = peta(gl, luar, KOTA, 3)
  seragam.uLampuKota.value = new Vector4(KOTA[0], -KOTA[3], 1 / (KOTA[2] - KOTA[0]), 1 / (KOTA[3] - KOTA[1]))
  return titik([...kampus.filter((l) => l.t > 1.6), ...luar], medan)
}
