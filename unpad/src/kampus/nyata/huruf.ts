/** Tulisan timbul di gedung: huruf bertebal dari garis tepi di public/nyata/huruf.json (alat-unpad/huruf.py). */
import { ShapeUtils, Vector2 } from "three"
import type { Cat, Jaring } from "./jaring.ts"

interface Font {
  readonly tinggi: number
  readonly h: Readonly<Record<string, { readonly l: number; readonly k: ReadonlyArray<ReadonlyArray<number>> }>>
}
export type NamaFont = "tebal" | "serif" | "tipis"
let fonts: Readonly<Record<NamaFont, Font>> | null = null

export function pakaiHuruf(json: string) {
  fonts = JSON.parse(json) as Record<NamaFont, Font>
}

export interface OpsiTulis {
  readonly font?: NamaFont
  readonly rata?: "kiri" | "tengah" | "kanan"
  /** Tebal huruf (m), dan muka dinding tempatnya menempel. */
  readonly tebal?: number
  readonly y?: number
  /** Jarak antarhuruf tambahan (kali tinggi huruf). */
  readonly renggang?: number
  /** Memipihkan (< 1) atau melebarkan huruf. */
  readonly lebar?: number
  /** Rebahkan bidang tulisan ke belakang (radian), berporos di garis alasnya; hanya untuk tulisan tanpa tebal. */
  readonly condong?: number
}

export function lebarTulisan(teks: string, tinggi: number, o: OpsiTulis = {}): number {
  const f = fonts?.[o.font ?? "tebal"]
  if (!f) return 0
  const s = (tinggi / f.tinggi) * (o.lebar ?? 1)
  let x = 0
  for (const c of teks) x += (f.h[c] ?? f.h[" "]!).l * s + (o.renggang ?? 0) * tinggi
  return x - (o.renggang ?? 0) * tinggi
}

/** Tulis teks di dinding: x arah tulisan, z garis alasnya, muka huruf menghadap −y (bingkai setempat jaring). */
export function tulis(j: Jaring, teks: string, x: number, z: number, tinggi: number, cat: Cat, o: OpsiTulis = {}) {
  const f = fonts?.[o.font ?? "tebal"]
  if (!f) return
  const sz = tinggi / f.tinggi, sx = sz * (o.lebar ?? 1), t = o.tebal ?? 0.05, y1 = o.y ?? 0, y0 = y1 - t, cg = Math.cos(o.condong ?? 0), sg = Math.sin(o.condong ?? 0)
  let u = x - (o.rata === "tengah" ? lebarTulisan(teks, tinggi, o) / 2 : o.rata === "kanan" ? lebarTulisan(teks, tinggi, o) : 0)
  for (const c of teks) {
    const g = f.h[c] ?? f.h[" "]!
    const cincin = g.k.map((k) => { const p: Array<Vector2> = []; for (let i = 0; i < k.length; i += 2) p.push(new Vector2(k[i]!, k[i + 1]!)); return p })
    // the larger rings are the letters' outlines, the ones turning the other way the holes in them
    const luar = cincin.filter((p) => ShapeUtils.isClockWise(p)), dalam = cincin.filter((p) => !ShapeUtils.isClockWise(p))
    for (const p of luar) {
      const isi = dalam.filter((h) => didalam(h[0]!, p)), semua = [...p, ...isi.flat()]
      const first = j.titik
      for (const q of semua) j.v(u + q.x * sx, y0 + q.y * sz * sg, z + q.y * sz * cg, 0, -cg, sg, u + q.x * sx, z + q.y * sz, cat)
      for (const s of ShapeUtils.triangulateShape(p, isi)) {
        const [a, b, d] = s as [number, number, number], A = semua[a]!, Bq = semua[b]!, C = semua[d]!
        // counter-clockwise as seen from outside (x to the right, z up)
        if ((Bq.x - A.x) * (C.y - A.y) - (Bq.y - A.y) * (C.x - A.x) > 0) j.i3(first + a, first + b, first + d)
        else j.i3(first + a, first + d, first + b)
      }
      if (t > 0) for (const r of [p, ...isi]) for (let i = 0; i < r.length; i++) {
        const a = r[i]!, b = r[(i + 1) % r.length]!
        j.bidang([[u + b.x * sx, y0, z + b.y * sz], [u + a.x * sx, y0, z + a.y * sz], [u + a.x * sx, y1, z + a.y * sz], [u + b.x * sx, y1, z + b.y * sz]], cat)
      }
    }
    u += g.l * sx + (o.renggang ?? 0) * tinggi
  }
}
const didalam = (q: Vector2, p: ReadonlyArray<Vector2>) => {
  let c = false
  for (let i = 0, k = p.length - 1; i < p.length; k = i++) {
    const a = p[i]!, b = p[k]!
    if (a.y > q.y !== b.y > q.y && q.x < ((b.x - a.x) * (q.y - a.y)) / (b.y - a.y) + a.x) c = !c
  }
  return c
}
