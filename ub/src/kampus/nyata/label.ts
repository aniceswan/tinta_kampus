/** Nama-nama gedung di atas atapnya, sebagai elemen halaman yang mengikuti kamera peta. */
import { Vector3, type PerspectiveCamera } from "three"
import type { Building } from "../campus.ts"
import { infoOf } from "../data/info.ts"
import { shortName } from "../panel.ts"
import type { Medan } from "./medan.ts"

const PENTING = /^Gedung Rektorat$|Samantha Krida|Raden Patah|Widyaloka|^Perpustakaan|^FKG|FEB Gedung Utama|^FILKOM F|^FIA E|Layanan Bersama|^FK GPB|Pandhita|Enterpreneurship/i

interface Satu {
  readonly b: Building
  readonly el: HTMLElement
  readonly p: Vector3
  readonly lebar: number
  readonly penting: boolean
  nyala: boolean
}

export class Label {
  private readonly wadah: HTMLElement
  private readonly isi: ReadonlyArray<Satu>
  private readonly v = new Vector3()

  constructor(wadah: HTMLElement, gedung: ReadonlyArray<Building>, medan: Medan, tinggi: (b: Building) => number) {
    this.wadah = wadah
    this.isi = gedung
      .filter((b) => b.name && (b.campus || b.kind === "kantin") && (b.area > 350 || PENTING.test(b.name) || /^FKG|Masjid/i.test(b.name)) && !/Mushola|^Pos /i.test(b.name))
      .sort((a, b) => Number(PENTING.test(b.name)) - Number(PENTING.test(a.name)) || b.area - a.area)
      .map((b) => {
        const el = document.createElement("span")
        el.textContent = shortName(b.label)
        el.classList.toggle("cerita", infoOf(b)?.unggulan === true)
        wadah.append(el)
        return { b, el, p: new Vector3(b.centre[0], medan.tinggi(b.centre[0], b.centre[1]) + tinggi(b) + 0.8, -b.centre[1]), lebar: el.textContent!.length * 5.4 + 12, penting: PENTING.test(b.name), nyala: false }
      })
  }

  /** Letakkan ulang untuk kamera ini; `jarak`: jarak kamera ke titik pandang (m). */
  perbarui(cam: PerspectiveCamera, w: number, h: number, jarak: number, terpilih: Building | null, tampak: boolean) {
    this.wadah.hidden = !tampak
    if (!tampak) return
    const luas = jarak > 1100 ? 3300 : jarak > 640 ? 1700 : jarak > 330 ? 750 : 0, jauh = jarak * 1.9 + 160, ada: Array<readonly [number, number, number]> = []
    for (const s of this.isi) {
      const pilih = s.b === terpilih, v = this.v.copy(s.p).applyMatrix4(cam.matrixWorldInverse), z = -v.z
      let tampil = z > 4 && (pilih || (z < jauh && (s.b.area >= luas || (s.penting && jarak < 1500)))), x = 0, y = 0
      if (tampil) {
        v.applyMatrix4(cam.projectionMatrix)
        x = (v.x * 0.5 + 0.5) * w; y = (0.5 - v.y * 0.5) * h
        tampil = x > -40 && x < w + 40 && y > 74 && y < h + 20 && !ada.some(([a, b, c]) => Math.abs(a - x) < (c + s.lebar) / 2 && Math.abs(b - y) < 20)
      }
      if (tampil) {
        ada.push([x, y, s.lebar])
        s.el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translate(-50%, -100%)`
        s.el.style.opacity = pilih ? "1" : String(Math.max(0.35, Math.min(1, 1.45 - z / jauh)).toFixed(2))
      }
      if (tampil !== s.nyala) { s.nyala = tampil; s.el.style.visibility = tampil ? "visible" : "hidden" }
      s.el.classList.toggle("on", pilih)
    }
  }
}
