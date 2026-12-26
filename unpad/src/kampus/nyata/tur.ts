/**
 * Pemandu tur: satu rekaman narasi dan jam yang mengikutinya. Kameranya (drone.ts) memakai jam ini, jadi gambar dan suara
 * tetap seiring; kalau suaranya terlambat atau tidak boleh berbunyi, penerbangannya tetap jalan.
 */
import { LAMA } from "./drone.ts"
import { bersidik } from "./unduh.ts"

/** Selesai sedikit sebelum jalurnya habis, saat drone hampir berhenti. */
export const LAMA_TUR = LAMA - 2.5

/** Ada rekaman narasinya; kalau tidak, turnya terbang tanpa suara dan tanpa tombol suara. */
export const BERSUARA: boolean = false

export class Pemandu {
  /** Detik tur yang sekarang. */
  t = 0
  jeda = false
  /** Suaranya ditolak peramban sampai pengguna menyentuh halaman. */
  ditolak = false
  private suara: HTMLAudioElement | null = null
  private readonly berubah: () => void

  constructor(berubah: () => void) { this.berubah = berubah }
  get bisu() { return !BERSUARA || this.ditolak || (this.suara?.muted ?? false) }

  mulai() {
    this.t = 0; this.jeda = false
    if (!BERSUARA) { this.berubah(); return }
    if (!this.suara) { this.suara = new Audio(bersidik("nyata/narasi.mp3")); this.suara.preload = "auto" }
    this.suara.currentTime = 0
    this.bunyikan()
  }
  private bunyikan() {
    const a = this.suara
    if (!a || a.ended) return
    a.play().then(() => { this.ditolak = false; this.berubah() }, (e: unknown) => {
      if (e instanceof DOMException && e.name === "NotAllowedError") { this.ditolak = true; this.berubah() }
    })
  }
  jedakan(v: boolean) {
    this.jeda = v
    if (v) this.suara?.pause(); else this.bunyikan()
    this.berubah()
  }
  bisukan(v: boolean) {
    if (!this.suara) return
    this.suara.muted = v
    if (!v && this.suara.paused && !this.jeda) { this.suara.currentTime = Math.min(this.t, this.suara.duration || this.t); this.bunyikan() }
    this.berubah()
  }
  usai() { this.suara?.pause() }
  /** Majukan jamnya; ia mengejar atau menunggu suara dengan halus, tak pernah melompat atau mundur. */
  langkah(dt: number): number {
    if (this.jeda) return this.t
    const a = this.suara, seiring = a && !a.paused && !a.ended && a.readyState > 2
    this.t += dt * (seiring ? Math.max(0.3, Math.min(1.7, 1 + (a.currentTime - this.t) * 1.2)) : 1)
    return this.t
  }
}
