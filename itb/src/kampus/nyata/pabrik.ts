/** Sekelompok pekerja latar yang membangun isi dunia bersamaan; tanpa mereka semuanya tetap dikerjakan di sini, satu per satu. */
import type { Bekal, Isi, NamaKerja, Pekerjaan } from "./pabrik-isi.ts"

interface Tugas {
  readonly pesan: { readonly nama: NamaKerja; readonly beri: unknown }
  /** Terima hasil dari pekerja. */
  readonly terima: (e: MessageEvent) => void
  /** Kerjakan di sini. */
  readonly di: (isi: Isi) => void
}

export class Pabrik {
  private readonly antre: Array<Tugas> = []
  private readonly bekal: Bekal
  private readonly pekerja = new Set<Worker>()
  private readonly luang: Array<Worker> = []
  private sendiri: Promise<Isi> | null = null
  private tutup = false

  constructor(bekal: Bekal) {
    this.bekal = bekal
    const n = bekal.ringkas ? 1 : Math.min(8, Math.max(2, (navigator.hardwareConcurrency || 4) - 2))
    try {
      for (let i = 0; i < n; i++) this.panggil()
    } catch { /* no workers here: see `jalan` */ }
  }
  private panggil() {
    const w = new Worker(new URL("./pabrik-kerja.ts", import.meta.url), { type: "module" })
    w.postMessage({ bekal: this.bekal })
    this.pekerja.add(w); this.luang.push(w)
  }
  /** Ganti pekerja yang luang dengan yang baru: memori yang sudah dipakainya kembali saat itu juga. */
  segarkan() {
    if (this.luang.length === 0) return
    for (const w of this.luang.splice(0)) { w.terminate(); this.pekerja.delete(w); this.panggil() }
  }

  /** Minta sebuah pekerjaan; yang diminta lebih dulu dikerjakan lebih dulu. */
  minta<K extends NamaKerja>(nama: K, beri: Pekerjaan[K]["beri"]): Promise<Pekerjaan[K]["hasil"]> {
    return new Promise((beres, batal) => {
      this.antre.push({ pesan: { nama, beri }, terima: (e) => beres(e.data), di: (isi) => { try { beres(isi.kerjakan(nama, beri)) } catch (e) { batal(e) } } })
      this.jalan()
    })
  }
  private jalan() {
    if (this.pekerja.size === 0) { void this.sendirian(); return }
    while (this.luang.length > 0 && this.antre.length > 0) {
      const w = this.luang.pop()!, t = this.antre.shift()!
      w.onmessage = (e: MessageEvent) => { this.luang.push(w); t.terima(e); this.jalan(); this.pulangkan() }
      // a worker that fails hands its task back and leaves; the last one gone, the page does the rest itself
      w.onerror = (e) => { e.preventDefault(); console.warn("pekerja latar berhenti:", e.message); w.terminate(); this.pekerja.delete(w); this.antre.unshift(t); this.jalan() }
      w.postMessage(t.pesan)
    }
  }
  private async sendirian() {
    if (this.sendiri) return
    this.sendiri = import("./pabrik-isi.ts").then((m) => new m.Isi(this.bekal))
    const isi = await this.sendiri
    for (let t = this.antre.shift(); t; t = this.antre.shift()) {
      t.di(isi)
      await new Promise((r) => setTimeout(r))
    }
    this.sendiri = null
  }
  /** Tak ada lagi yang akan diminta: pekerja dipulangkan begitu selesai. */
  selesai() { this.tutup = true; this.pulangkan() }
  private pulangkan() {
    if (!this.tutup || this.antre.length > 0) return
    for (const w of this.luang.splice(0)) { w.terminate(); this.pekerja.delete(w) }
  }
}
