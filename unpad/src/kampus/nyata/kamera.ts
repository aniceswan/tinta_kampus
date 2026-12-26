/**
 * Tiga cara melihat: peta (kamera udara yang mengitari satu titik di tanah, dari setinggi jalan sampai seluruh kota),
 * jalan kaki (setinggi mata, menabrak dinding, naik tangga), dan drone (mengikuti jalur drone.ts). Keadaannya dalam koordinat peta: x timur, y utara, meter;
 * arah pandang derajat dari utara searah jarum jam; sudut derajat dari mendatar.
 */
import { Matrix4, Quaternion, Vector3, type PerspectiveCamera } from "three"
import type { Building } from "../campus.ts"
import { inside } from "../geo.ts"
import { Jalur, type Sikap } from "./drone.ts"
import { KISI, type Medan } from "./medan.ts"
import { LANGKAH, type Tabrak } from "./tabrak.ts"

export interface Pandangan {
  x: number
  y: number
  /** Jarak kamera dari titik yang dilihat (m). */
  jarak: number
  arah: number
  sudut: number
}

const rad = (d: number) => (d * Math.PI) / 180, jepit = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v))
/** Selisih arah terpendek a → b (derajat). */
const selisih = (a: number, b: number) => ((((b - a) % 360) + 540) % 360) - 180
const halus = (t: number) => t * t * t * (t * (6 * t - 15) + 10)

export const FOV_PETA = 42, FOV_JALAN = 60
/** Di layar tegak pandangannya dibuka ke atas-bawah, supaya ke samping tetap cukup lebar. */
const fovJalan = (aspek: number) => jepit((2 * Math.atan(Math.tan((23 * Math.PI) / 180) / aspek) * 180) / Math.PI, FOV_JALAN, 76)
const fovDrone = (aspek: number) => jepit((2 * Math.atan(Math.tan((27 * Math.PI) / 180) / aspek) * 180) / Math.PI, 50, 72)
const ATAS = new Vector3(0, 1, 0), MAJU = new Vector3(0, 0, -1), mLihat = new Matrix4(), vKe = new Vector3(), qMiring = new Quaternion()
/** Tinggi mata orang 1,7 m. */
export const MATA = 1.58
const BADAN = 0.27
/** Laju berjalan (m/dtk): secepat orang berlari santai, supaya kampusnya cepat dijelajahi. Lompatannya setinggi 0,9 m. */
const LAJU = 5.2, GRAVITASI = 9.8, LONCAT = 4.2
export const BATAS = { jarakMin: 9, jarakMaks: 3400, sudutMin: 1.5, sudutMaks: 89.4, x0: -1050, y0: -1250, x1: 1050, y1: 1250 } as const
/** Pandangan awal: dari atas gerbang ke utara, naik mengikuti lereng kampus sampai Rektorat. */
export const AWAL: Pandangan = { x: 90, y: -150, jarak: 980, arah: -14, sudut: 34 }
/** Pemandangan di belakang menu: kampus yang menanjak ke Rektorat, dengan Manglayang di cakrawala. */
export const PEMBUKA: Pandangan = { x: 20, y: 60, jarak: 620, arah: -16, sudut: 16 }

export class Kamera {
  readonly cam: PerspectiveCamera
  private readonly medan: Medan
  private readonly tabrak: Tabrak
  private readonly gedung: ReadonlyArray<Building>
  private readonly tinggiGedung: (b: Building) => number
  /** "bebas": letak kameranya diatur dari luar (untuk pemeriksaan). */
  mode: "peta" | "jalan" | "drone" | "bebas" = "peta"
  /** Yang dituju dan yang sekarang; yang sekarang menyusul dengan halus. */
  readonly tuju: Pandangan = { ...AWAL }
  readonly kini: Pandangan = { ...AWAL }
  private zTuju = 0
  private penerbangan: { dari: Pandangan; ke: Pandangan; t: number; lama: number; naik: number } | null = null
  /** Titik yang dilihat dan jari-jari daerah yang perlu bayangan tajam (untuk Mesin). */
  readonly fokus = new Vector3()
  jari = 60

  readonly badan = { x: 0, y: 0, z: 0, vx: 0, vy: 0, mata: 0, arah: 0, tunduk: 0, arahTuju: 0, tundukTuju: 0, langkah: 0, ayun: 0, vz: 0, udara: false }
  /** Kurangi gerak (pilihan perangkat). */
  tenang = false
  /** Sisa gerak setelah peta dilepas (m/detik). */
  private readonly luncur = { x: 0, y: 0 }
  /** Kamera peta yang dikemudikan sendiri (gamepad): letak, laju dan pandangannya; null selama ia mengitari satu titik. */
  private lepasan: { x: number; y: number; z: number; vx: number; vy: number; vz: number; arah: number; tunduk: number; arahTuju: number; tundukTuju: number; maju: number; samping: number; naik: number } | null = null
  /** Peralihan halus dari sikap kamera yang lama, 0…1. */
  private readonly alih = { t: 1, dari: new Vector3(), putar: new Quaternion() }
  /** Penerbangan drone: detiknya sekarang, dan sikap kamera saat ia diambil alih. */
  readonly drone = { t: 0, masuk: 1, lamaMasuk: 1, puncak: 0, dari: new Vector3(), putar: new Quaternion() }
  private jalur: Jalur | null = null
  private readonly sikap: Sikap = { x: 0, y: 0, z: 0, kx: 0, ky: 0, kz: 0, miring: 0 }
  /** Bidang pandang yang dituju saat berjalan; mengecil untuk melihat yang jauh. */
  private teleskop = 1

  constructor(cam: PerspectiveCamera, medan: Medan, tabrak: Tabrak, gedung: ReadonlyArray<Building>, tinggiGedung: (b: Building) => number) {
    this.cam = cam; this.medan = medan; this.tabrak = tabrak; this.gedung = gedung; this.tinggiGedung = tinggiGedung
    this.zTuju = medan.tinggi(AWAL.x, AWAL.y)
    cam.fov = FOV_PETA
  }

  // ---------------------------------------------------------------- the map camera
  private rapikan(p: Pandangan) {
    p.x = jepit(p.x, BATAS.x0, BATAS.x1); p.y = jepit(p.y, BATAS.y0, BATAS.y1)
    p.jarak = jepit(p.jarak, BATAS.jarakMin, BATAS.jarakMaks); p.sudut = jepit(p.sudut, BATAS.sudutMin, BATAS.sudutMaks)
  }
  /** Pindah seketika. */
  letakkan(p: Partial<Pandangan>) {
    this.penerbangan = null; this.lepasan = null; this.alih.t = 1
    this.luncur.x = this.luncur.y = 0
    Object.assign(this.tuju, p); this.rapikan(this.tuju); Object.assign(this.kini, this.tuju)
    this.zTuju = this.medan.tinggi(this.kini.x, this.kini.y)
  }
  /** Terbang ke pandangan baru; yang jauh naik dulu lalu turun. */
  terbang(p: Partial<Pandangan>, lama?: number) {
    this.kitari()
    const ke = { ...this.tuju, ...p }, dari = { ...this.kini }
    this.rapikan(ke)
    ke.arah = dari.arah + selisih(dari.arah, ke.arah)
    const d = Math.hypot(ke.x - dari.x, ke.y - dari.y)
    this.penerbangan = { dari, ke, t: 0, lama: this.tenang ? 0.01 : (lama ?? jepit(0.9 + d / 420, 0.9, 2.6)), naik: Math.max(0, d * 0.55 - Math.max(dari.jarak, ke.jarak) * 0.5) }
    Object.assign(this.tuju, ke)
  }
  get terbangKah() { return this.penerbangan !== null }
  hentikanTerbang() {
    this.kitari()
    this.luncur.x = this.luncur.y = 0
    if (!this.penerbangan) return
    this.penerbangan = null
    Object.assign(this.tuju, this.kini)
  }
  /** Geser titik pandang sejauh (kanan, maju) meter menurut arah kamera. */
  geserMeter(kanan: number, maju: number) {
    this.hentikanTerbang()
    const a = rad(this.kini.arah)
    this.tuju.x += Math.cos(a) * kanan + Math.sin(a) * maju; this.tuju.y += -Math.sin(a) * kanan + Math.cos(a) * maju
    this.rapikan(this.tuju)
  }
  /** Meter di tanah untuk geseran (dx, dy) piksel di layar setinggi H piksel. */
  private meter(dx: number, dy: number, H: number): readonly [number, number] {
    const k = (2 * this.kini.jarak * Math.tan(rad(FOV_PETA / 2))) / H, kanan = -dx * k, maju = (dy * k) / Math.max(0.2, Math.sin(rad(this.kini.sudut))), a = rad(this.kini.arah)
    return [Math.cos(a) * kanan + Math.sin(a) * maju, -Math.sin(a) * kanan + Math.cos(a) * maju]
  }
  /** Seret peta: tanah ikut bergerak bersama penunjuk, seketika. */
  seret(dx: number, dy: number, H: number) {
    this.hentikanTerbang()
    const [x, y] = this.meter(dx, dy, H)
    for (const p of [this.tuju, this.kini]) { p.x += x; p.y += y; this.rapikan(p) }
  }
  /** Lepas peta dengan laju (vx, vy) piksel/detik: meluncur sebentar lalu berhenti. */
  lepas(vx: number, vy: number, H: number) {
    if (this.tenang || Math.hypot(vx, vy) < 90) return
    const [x, y] = this.meter(vx, vy, H)
    this.luncur.x = x; this.luncur.y = y
  }
  putar(dArah: number, dSudut: number) {
    this.hentikanTerbang()
    this.tuju.arah += dArah; this.tuju.sudut = jepit(this.tuju.sudut + dSudut, BATAS.sudutMin, BATAS.sudutMaks)
  }
  /** Perbesar f kali; titik tanah di bawah (nx, ny) layar (−1…1) tetap di tempatnya. */
  perbesar(f: number, nx = 0, ny = 0) {
    this.hentikanTerbang()
    const lama = this.tuju.jarak, baru = jepit(lama / f, BATAS.jarakMin, BATAS.jarakMaks), p = nx || ny ? this.tanahDi(nx, ny) : null
    this.tuju.jarak = baru
    if (p && Math.hypot(p[0] - this.tuju.x, p[1] - this.tuju.y) < lama * 3) {
      const k = 1 - baru / lama
      this.tuju.x += (p[0] - this.tuju.x) * k; this.tuju.y += (p[1] - this.tuju.y) * k
      this.rapikan(this.tuju)
    }
  }
  /** Titik di bidang datar setinggi titik pandang yang terlihat di (nx, ny) layar. */
  tanahDi(nx: number, ny: number): readonly [number, number] | null {
    const o = this.cam.position, d = this.sinar(nx, ny)
    if (d.y > -1e-3) return null
    const t = (this.zTuju - o.y) / d.y
    return t > 0 && t < 20000 ? [o.x + d.x * t, -(o.z + d.z * t)] : null
  }
  /** Arah pandang lewat satu titik layar (koordinat dunia three.js). */
  sinar(nx: number, ny: number): Vector3 {
    return new Vector3(nx, ny, 0.5).unproject(this.cam).sub(this.cam.position).normalize()
  }

  /**
   * Kemudikan kamera peta seperti drone: maju (searah pandangan), samping dan naik −1…1, dan menoleh serta menengadah sekian
   * derajat di tempatnya. Dipanggil tiap bingkai selama tuasnya dipegang.
   */
  kemudi(maju: number, samping: number, naik: number, dArah: number, dTunduk: number) {
    if (this.mode !== "peta") return
    if (!this.lepasan) {
      const o = this.cam.position, d = this.cam.getWorldDirection(vKe), arah = this.kini.arah + selisih(this.kini.arah, (Math.atan2(d.x, -d.z) * 180) / Math.PI), tunduk = (Math.asin(jepit(d.y, -1, 1)) * 180) / Math.PI
      this.penerbangan = null; this.luncur.x = this.luncur.y = 0; this.alih.t = 1
      this.lepasan = { x: o.x, y: -o.z, z: o.y, vx: 0, vy: 0, vz: 0, arah, tunduk, arahTuju: arah, tundukTuju: tunduk, maju: 0, samping: 0, naik: 0 }
    }
    const l = this.lepasan
    l.maju = maju; l.samping = samping; l.naik = naik
    l.arahTuju += dArah; l.tundukTuju = jepit(l.tundukTuju + dTunduk, -89, 45)
  }
  private pasangLepasan(dt: number) {
    const l = this.lepasan!, c = this.cam, e = this.tenang ? 1 : 1 - Math.exp(-15 * dt), g = 1 - Math.exp(-7 * dt)
    l.arah += (l.arahTuju - l.arah) * e; l.tunduk += (l.tundukTuju - l.tunduk) * e
    const a = rad(l.arah), t = rad(l.tunduk), dx = Math.sin(a) * Math.cos(t), dy = Math.cos(a) * Math.cos(t), dz = Math.sin(t)
    // high up it covers ground fast, low down it slows to the pace of a careful pilot
    const laju = 7 + jepit(l.z - this.medan.tinggi(l.x, l.y), 0, 700) * 0.95
    l.vx += ((dx * l.maju + Math.cos(a) * l.samping) * laju - l.vx) * g; l.vy += ((dy * l.maju - Math.sin(a) * l.samping) * laju - l.vy) * g; l.vz += ((dz * l.maju + l.naik * 0.7) * laju - l.vz) * g
    l.maju = l.samping = l.naik = 0
    if (Math.hypot(l.vx, l.vy, l.vz) < 0.02) l.vx = l.vy = l.vz = 0
    l.x = jepit(l.x + l.vx * dt, BATAS.x0 - 500, BATAS.x1 + 500); l.y = jepit(l.y + l.vy * dt, BATAS.y0 - 500, BATAS.y1 + 500)
    // it climbs over a roof a moment before it gets there
    const X = l.x + l.vx * 0.4, Y = l.y + l.vy * 0.4, dasar = Math.max(this.medan.tinggi(l.x, l.y) + 1.7, this.medan.tinggi(X, Y) + 1.7, this.atap(l.x, l.y), this.atap(X, Y))
    l.z = Math.min(l.z + l.vz * dt, 1900)
    if (l.z < dasar) { l.z += (dasar - l.z) * (1 - Math.exp(-9 * dt)); l.vz = Math.max(0, l.vz) }
    c.position.set(l.x, l.z, -l.y)
    c.lookAt(l.x + dx, l.z + dz, -l.y - dy)
    // the rest of the page goes on knowing where the map is looked at
    const h = Math.max(2, l.z - this.medan.tinggi(l.x, l.y)), turun = Math.max(-dz, Math.sin(rad(12))), L = jepit(h / turun, BATAS.jarakMin, BATAS.jarakMaks), datar = Math.sqrt(1 - turun * turun) * L
    Object.assign(this.kini, { x: l.x + Math.sin(a) * datar, y: l.y + Math.cos(a) * datar, jarak: L, arah: l.arah, sudut: (Math.asin(turun) * 180) / Math.PI })
    this.rapikan(this.kini); Object.assign(this.tuju, this.kini)
    this.zTuju = this.medan.tinggi(this.kini.x, this.kini.y)
    const f = jepit(h * 1.6, 13, 420)
    this.fokus.set(l.x + dx * f, l.z + dz * f, -(l.y + dy * f))
    this.jari = Math.max(26, f * 0.4)
  }
  /** Kembali mengitari titik yang sedang dilihat; selisih sikapnya hilang dengan halus. */
  private kitari() {
    if (!this.lepasan) return
    this.lepasan = null
    if (this.mode !== "peta") return
    this.alih.t = this.tenang ? 1 : 0
    this.alih.dari.copy(this.cam.position); this.alih.putar.copy(this.cam.quaternion)
  }
  private haluskanAlih(dt: number) {
    const a = this.alih, c = this.cam
    if (a.t >= 1) return
    a.t = Math.min(1, a.t + dt / 0.7)
    const u = halus(a.t)
    vKe.copy(c.position); c.position.lerpVectors(a.dari, vKe, u)
    qMiring.copy(c.quaternion); c.quaternion.slerpQuaternions(a.putar, qMiring, u)
  }

  /** Letak kamera udara; tak pernah di bawah tanah atau di dalam gedung. */
  private pasangPeta(dt: number) {
    const k = this.kini, t = this.tuju
    if (this.penerbangan) {
      const f = this.penerbangan
      f.t = Math.min(1, f.t + dt / f.lama)
      const u = halus(f.t), a = f.dari, b = f.ke
      k.x = a.x + (b.x - a.x) * u; k.y = a.y + (b.y - a.y) * u; k.arah = a.arah + (b.arah - a.arah) * u
      k.sudut = a.sudut + (b.sudut - a.sudut) * u
      k.jarak = a.jarak * (b.jarak / a.jarak) ** u + f.naik * Math.sin(Math.PI * u) ** 2
      if (f.t >= 1) { this.penerbangan = null; Object.assign(k, b) }
    } else {
      const e = this.tenang ? 1 : 1 - Math.exp(-13 * dt), l = this.luncur
      if (l.x || l.y) {
        for (const p of [t, k]) { p.x += l.x * dt; p.y += l.y * dt; this.rapikan(p) }
        const r = Math.exp(-5.5 * dt)
        l.x *= r; l.y *= r
        if (Math.hypot(l.x, l.y) < k.jarak * 0.004) l.x = l.y = 0
      }
      k.x += (t.x - k.x) * e; k.y += (t.y - k.y) * e; k.arah += (t.arah - k.arah) * e; k.sudut += (t.sudut - k.sudut) * e
      k.jarak *= (t.jarak / k.jarak) ** e
    }
    const z = this.medan.tinggi(k.x, k.y)
    this.zTuju += (z - this.zTuju) * (1 - Math.exp(-5 * dt))
    const a = rad(k.arah), s = rad(k.sudut), mendatar = Math.cos(s) * k.jarak, c = this.cam
    const x = k.x - Math.sin(a) * mendatar, y = k.y - Math.cos(a) * mendatar
    let h = this.zTuju + Math.sin(s) * k.jarak
    h = Math.max(h, this.medan.tinggi(x, y) + 1.7, this.atap(x, y))
    c.position.set(x, h, -y)
    c.lookAt(k.x, this.zTuju + Math.min(2, k.jarak * 0.02), -k.y)
    this.fokus.set(k.x, this.zTuju, -k.y)
    this.jari = Math.max(26, k.jarak * 0.36)
  }
  private atap(x: number, y: number): number {
    for (const b of this.gedung) {
      if (Math.abs(b.centre[0] - x) > 90 || Math.abs(b.centre[1] - y) > 90) continue
      if (inside(x, y, b.footprint)) return this.medan.tinggi(b.centre[0], b.centre[1]) + this.tinggiGedung(b) + 2
    }
    return -1e9
  }

  // ---------------------------------------------------------------- on foot
  private berdiri(x: number, y: number): readonly [number, number, number] {
    const z = this.tabrak.lantai(x, y, Math.max(this.medan.tinggi(x, y) + 1.2, this.tabrak.teratas(x, y) + 0.2)), [X, Y] = this.tabrak.dorong(x, y, z, BADAN)
    return [X, Y, this.tabrak.lantai(X, Y, z + 0.2)]
  }
  /** Mulai berjalan di (x, y), menghadap `arah` atau titik `ke`; kalau di sana terkurung, di tempat lega yang terdekat. */
  mulaiJalan(x: number, y: number, arah: number, ke?: readonly [number, number]) {
    const b = this.badan
    this.mode = "jalan"
    this.lepasan = null
    this.penerbangan = null
    this.tabrak.dekati(x, y, 40)
    const buntu = new Set<number>(), batas = performance.now() + 500
    let [X, Y, z] = this.berdiri(x, y), ada = this.tabrak.lega(X, Y, z, BADAN, 9, buntu)
    // someone sent to look at a building should not find a column or a trunk right before the eyes
    const tampak = (p: number, q: number, h: number) => !ke || this.tabrak.lurus(p, q, h, BADAN, ke[0], ke[1], 4)
    for (let i = 1, pas = ada && tampak(X, Y, z); !pas && i < (ada ? 30 : 90) && performance.now() < batas; i++) {
      // outwards along a spiral, a metre and a half at a time
      const s = 0.9 * Math.sqrt(i) * 1.6, a = i * 2.399963, px = x + Math.cos(a) * s, py = y + Math.sin(a) * s
      if (!this.tabrak.kering(px, py) || this.atap(px, py) > -1e8) continue
      const c = this.berdiri(px, py)
      pas = tampak(...c)
      if ((ada && !pas) || !this.tabrak.lega(...c, BADAN, 9, buntu)) { pas = false; continue }
      if (pas || !ada) [X, Y, z] = c
      ada = true
    }
    if (ke) arah = (Math.atan2(ke[0] - X, ke[1] - Y) * 180) / Math.PI
    Object.assign(b, { x: X, y: Y, z, vx: 0, vy: 0, vz: 0, udara: false, mata: z + MATA, arah, tunduk: -2, arahTuju: arah, tundukTuju: -2, langkah: 0, ayun: 0 })
    this.teleskop = 1; this.cam.fov = fovJalan(this.cam.aspect); this.cam.updateProjectionMatrix()
  }
  /** Teropong: perbesar pandangan f kali saat berjalan. */
  teropong(f: number) {
    this.teleskop = jepit(this.teleskop * f, 0.85, 4.5)
  }
  /** Kembali ke peta, tepat di atas tempat berhentinya. */
  berhentiJalan() {
    if (this.mode !== "jalan") return
    const b = this.badan
    this.mode = "peta"
    this.cam.fov = FOV_PETA; this.cam.updateProjectionMatrix()
    this.letakkan({ x: b.x, y: b.y, jarak: 16, arah: b.arah, sudut: 8 })
    this.terbang({ x: b.x, y: b.y, jarak: 150, arah: b.arah, sudut: 34 }, 1.5)
  }
  /** Lompat, kalau sedang menginjak sesuatu. */
  loncat() {
    const b = this.badan
    if (this.mode !== "jalan" || b.udara) return
    b.udara = true; b.vz = LONCAT
  }
  toleh(dArah: number, dTunduk: number) {
    // through the glass the view turns slower
    const k = 1 / Math.max(1, this.teleskop)
    this.badan.arahTuju += dArah * k
    this.badan.tundukTuju = jepit(this.badan.tundukTuju + dTunduk * k, -78, 80)
  }
  /** Satu langkah waktu: maju dan samping −1…1. */
  langkahJalan(dt: number, maju: number, samping: number) {
    const b = this.badan, besar = Math.hypot(maju, samping), f = besar > 1 ? 1 / besar : 1, e = 1 - Math.exp(-24 * dt)
    b.arah += (b.arahTuju - b.arah) * e; b.tunduk += (b.tundukTuju - b.tunduk) * e
    const a = rad(b.arah), laju = LAJU, mx = (Math.sin(a) * maju + Math.cos(a) * samping) * f * laju, my = (Math.cos(a) * maju - Math.sin(a) * samping) * f * laju, g = 1 - Math.exp(-(besar > 0.01 ? 9 : 12) * dt)
    b.vx += (mx - b.vx) * g; b.vy += (my - b.vy) * g
    if (besar < 0.01 && Math.hypot(b.vx, b.vy) < 0.02) b.vx = b.vy = 0
    this.tabrak.dekati(b.x, b.y)
    const x0 = b.x, y0 = b.y, z0 = b.z, terbang = b.udara, n = Math.max(1, Math.ceil((Math.max(Math.hypot(b.vx, b.vy), Math.abs(b.vz)) * dt) / 0.12))
    for (let i = 0; i < n; i++) {
      const [x, y] = this.tabrak.dorong(b.x + (b.vx * dt) / n, b.y + (b.vy * dt) / n, b.z, BADAN), X = jepit(x, KISI.x0 + 6, KISI.x1 - 6), Y = jepit(y, KISI.y0 + 6, KISI.y1 - 6), z = this.tabrak.lantai(X, Y, b.z)
      // a ledge too high to climb stops the body like a wall
      const buntu = z > b.z + LANGKAH + 0.02
      if (buntu && !b.udara) break
      // nobody walks into a lake or a pool
      if (this.tabrak.berair(X, Y) && !this.tabrak.berair(b.x, b.y)) { b.vx = b.vy = 0; if (!b.udara) break }
      if (!buntu && (b.vx || b.vy || !this.tabrak.berair(X, Y))) { b.x = X; b.y = Y }
      if (b.udara) {
        const h = buntu ? this.tabrak.lantai(b.x, b.y, b.z) : z
        b.vz -= (GRAVITASI * dt) / n; b.z += (b.vz * dt) / n
        if (b.z <= h) { b.z = h; if (b.vz <= 0) { b.vz = 0; b.udara = false } }
        continue
      }
      // down a drop one falls, up a step one climbs at once and the eyes follow
      b.z = z < b.z ? Math.max(z, b.z - 7 * (dt / n)) : z
    }
    const d = Math.hypot(b.x - x0, b.y - y0)
    b.langkah += d
    b.ayun += ((dt > 0 && d > 1e-4 && !b.udara ? jepit(d / dt / LAJU, 0, 1) * 1.2 : 0) - b.ayun) * (1 - Math.exp(-9 * dt))
    // in the air the eyes go with the body; on the ground they follow it up and down smoothly
    if (terbang) b.mata += b.z - z0
    b.mata += (b.z + MATA - b.mata) * (1 - Math.exp(-(b.z + MATA > b.mata ? 11 : 15) * dt))
  }
  private pasangJalan() {
    const b = this.badan, c = this.cam, ayun = this.tenang ? 0 : b.ayun, fase = b.langkah * Math.PI * 0.85
    const naik = Math.sin(fase * 1) * 0.021 * ayun, ke = Math.cos(fase * 0.5) * 0.012 * ayun, a = rad(b.arah), t = rad(b.tunduk)
    c.position.set(b.x + Math.cos(a) * ke, b.mata + naik, -(b.y - Math.sin(a) * ke))
    c.lookAt(c.position.x + Math.sin(a) * Math.cos(t), c.position.y + Math.sin(t), c.position.z - Math.cos(a) * Math.cos(t))
    this.fokus.set(b.x + Math.sin(a) * 13, b.z, -(b.y + Math.cos(a) * 13))
    this.jari = 26
  }

  // ---------------------------------------------------------------- the drone
  /** Mulai terbang dari sikap kamera yang sekarang; ia menyusul jalurnya dengan halus. */
  mulaiDrone() {
    const d = this.drone, c = this.cam, s = (this.jalur ??= new Jalur()).sikap(0, this.sikap)
    this.penerbangan = null; this.lepasan = null
    this.mode = "drone"
    d.t = 0
    d.dari.copy(c.position); d.putar.copy(c.quaternion)
    const L = Math.hypot(s.x - c.position.x, s.z - c.position.y, s.y + c.position.z)
    // from low down it climbs clear of the roofs and crowns before it crosses to the path
    d.puncak = Math.max(0, 90 - Math.max(0, c.position.y)) * 0.8
    d.masuk = this.tenang ? 1 : 0; d.lamaMasuk = jepit(2.6 + L / 260, 3, 6)
  }
  private pasangDrone(dt: number) {
    const d = this.drone, c = this.cam, s = this.jalur!.sikap(d.t, this.sikap)
    c.position.set(s.x, s.z, -s.y); mLihat.lookAt(c.position, vKe.set(s.kx, s.kz, -s.ky), ATAS); c.quaternion.setFromRotationMatrix(mLihat)
    if (!this.tenang) c.quaternion.multiply(qMiring.setFromAxisAngle(MAJU, s.miring))
    if (d.masuk < 1) {
      d.masuk = Math.min(1, d.masuk + dt / d.lamaMasuk)
      const u = halus(d.masuk)
      vKe.copy(c.position); c.position.lerpVectors(d.dari, vKe, u); c.position.y += Math.sin(Math.PI * u) * d.puncak
      qMiring.copy(c.quaternion); c.quaternion.slerpQuaternions(d.putar, qMiring, u)
    }
    const tinggi = this.setinggi, f = jepit(tinggi * 1.6, 13, 420)
    this.fokus.copy(MAJU).applyQuaternion(c.quaternion).multiplyScalar(f).add(c.position)
    this.jari = Math.max(26, f * 0.4)
  }
  /** Tinggi kamera di atas tanah (m). */
  private get setinggi() { const p = this.cam.position; return p.y - this.medan.tinggi(p.x, -p.z) }
  /** Tinggalkan jalurnya: peta mengambil alih dari sikap yang sama, dan naik kalau sedang rendah. */
  akhiriDrone() {
    if (this.mode !== "drone") return
    const c = this.cam, d = new Vector3(0, 0, -1).applyQuaternion(c.quaternion), turun = -d.y, o = c.position, z = this.medan.tinggi(o.x, -o.z)
    const L = jepit(turun > 0.02 ? (o.y - z) / turun : 1e9, 12, turun > 0.2 ? 1400 : 60)
    this.mode = "peta"
    this.letakkan({ x: o.x + d.x * L, y: -(o.z + d.z * L), jarak: L, arah: (Math.atan2(d.x, -d.z) * 180) / Math.PI, sudut: (Math.asin(jepit(turun, 0, 1)) * 180) / Math.PI })
    if (this.kini.jarak < 150 || this.kini.sudut < 24) this.terbang({ jarak: Math.max(170, this.kini.jarak), sudut: Math.max(34, this.kini.sudut) }, 1.6)
  }

  /** Terapkan ke kamera three.js; panggil sekali tiap bingkai. */
  terapkan(dt: number) {
    if (this.mode === "bebas") return
    if (this.lepasan) this.pasangLepasan(dt)
    else if (this.mode === "peta") { this.pasangPeta(dt); this.haluskanAlih(dt) }
    else if (this.mode === "drone") this.pasangDrone(dt)
    else this.pasangJalan()
    // the near plane moves out with the camera: more depth precision left for what is far
    const c = this.cam, near = this.mode === "peta" && !this.lepasan ? jepit(this.kini.jarak * 0.012, 0.2, 12) : this.mode !== "jalan" ? jepit(this.setinggi * 0.04, 0.1, 3) : 0.1, luas = this.mode === "peta" ? FOV_PETA : fovDrone(c.aspect), fov = this.mode !== "jalan" ? (Math.abs(luas - c.fov) < 0.05 ? luas : c.fov + (luas - c.fov) * (1 - Math.exp(-2.4 * dt))) : c.fov + (fovJalan(c.aspect) / this.teleskop - c.fov) * (1 - Math.exp(-14 * dt))
    if (Math.abs(near - c.near) > c.near * 0.08 || Math.abs(fov - c.fov) > 0.01) { c.near = near; c.fov = fov; c.updateProjectionMatrix() }
    c.updateMatrixWorld()
  }
  /** Seberapa jauh pohon di depan kamera udara disingkirkan (m). */
  get bersih() { return this.mode === "peta" && !this.lepasan ? Math.min(34, this.kini.jarak * 0.3) : this.mode !== "jalan" ? jepit((this.setinggi - 5) * 1.1, 0, 26) : 0 }
  /** Arah pandang sekarang (derajat dari utara). */
  get arah() { return this.mode === "jalan" ? this.badan.arah : this.kini.arah }

  /** Gedung pertama yang kena sinar dari kamera lewat (nx, ny) layar. */
  tunjuk(nx: number, ny: number, jauh = 6000): Building | null {
    const o = this.cam.position, d = this.sinar(nx, ny), ada: Array<readonly [number, Building]> = []
    for (const b of this.gedung) {
      // the ray against the upright prism over the footprint
      const alas = this.medan.tinggi(b.centre[0], b.centre[1]) - 1, atas = alas + this.tinggiGedung(b) + 1
      let t0 = 0, t1 = jauh
      if (Math.abs(d.y) > 1e-6) { const p = (alas - o.y) / d.y, q = (atas - o.y) / d.y; t0 = Math.max(t0, Math.min(p, q)); t1 = Math.min(t1, Math.max(p, q)) } else if (o.y < alas || o.y > atas) continue
      if (t0 >= t1) continue
      const ax = o.x + d.x * t0, ay = -(o.z + d.z * t0), bx = o.x + d.x * t1, by = -(o.z + d.z * t1)
      const r = Math.hypot(b.rect.length, b.rect.width) / 2 + 2, L2 = (bx - ax) ** 2 + (by - ay) ** 2, w = L2 > 0 ? jepit(((b.centre[0] - ax) * (bx - ax) + (b.centre[1] - ay) * (by - ay)) / L2, 0, 1) : 0
      if (Math.hypot(b.centre[0] - ax - (bx - ax) * w, b.centre[1] - ay - (by - ay) * w) > r) continue
      if (inside(ax, ay, b.footprint)) { ada.push([t0, b]); continue }
      let s = Infinity
      const f = b.footprint
      for (let i = 0; i < f.length; i++) {
        const c = f[i]!, e = f[(i + 1) % f.length]!, sx = e[0] - c[0], sy = e[1] - c[1], rx = bx - ax, ry = by - ay, den = rx * sy - ry * sx
        if (Math.abs(den) < 1e-9) continue
        const p = ((c[0] - ax) * sy - (c[1] - ay) * sx) / den, q = ((c[0] - ax) * ry - (c[1] - ay) * rx) / den
        if (p >= 0 && p <= 1 && q >= 0 && q <= 1) s = Math.min(s, p)
      }
      if (s < Infinity) ada.push([t0 + (t1 - t0) * s, b])
    }
    return ada.sort((p, q) => p[0] - q[0])[0]?.[1] ?? null
  }
}
