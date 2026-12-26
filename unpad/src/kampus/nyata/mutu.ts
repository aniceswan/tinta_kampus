/** Pilihan kualitas peta realistis: resolusi, tekstur, bayangan, rumput, dan seberapa lengkap kota di sekelilingnya. */
import type { Mutu } from "./mesin.ts"

export type MutuId = "hemat" | "seimbang" | "tinggi" | "ultra"

export interface Pilihan {
  readonly id: MutuId
  readonly label: string
  readonly note: string
  readonly mesin: (dpr: number) => Mutu
  readonly rumput: boolean
  /** Pohon di luar kampus yang ditanam, dan seberapa jauh rumah-rumah kota didirikan (m). */
  readonly pohonKota: number
  readonly jariKota: number
  /** Foto tanah kota diperkecil untuk perangkat dengan memori sedikit. */
  readonly kotaKecil: boolean
  /** Rincian pohon: makin besar makin rinci dari jauh. */
  readonly rapat: number
}

export const mutu: Record<MutuId, Pilihan> = {
  hemat: {
    id: "hemat", label: "Hemat", note: "Ponsel atau laptop lama: tanpa rumput berdiri, bayangan dan kota lebih sederhana.",
    mesin: (dpr) => ({ skala: Math.min(dpr, 1.5), rasio: dpr > 1.2 ? 0.55 : 0.75, tekstur: 512, daun: 256, bayang: [1024, 1024, 2048], ao: false, pendar: true }),
    rumput: false, pohonKota: 2600, jariKota: 1100, kotaKecil: true, rapat: 0.62
  },
  seimbang: {
    id: "seimbang", label: "Seimbang", note: "Rumput dan bayangan sudut, tajam di layar biasa.",
    mesin: (dpr) => ({ skala: Math.min(dpr, 2), rasio: dpr > 1.6 ? 0.5 : dpr > 1.2 ? 0.62 : 0.8, tekstur: 512, daun: 512, bayang: [2048, 1024, 2048], ao: true, pendar: true }),
    rumput: true, pohonKota: 6000, jariKota: 1700, kotaKecil: true, rapat: 0.85
  },
  tinggi: {
    id: "tinggi", label: "Tinggi", note: "Tekstur penuh, bayangan halus, seluruh kota. Untuk kebanyakan komputer.",
    mesin: (dpr) => ({ skala: Math.min(dpr, 2.5), rasio: dpr > 1.6 ? 0.55 : dpr > 1.2 ? 0.72 : 1, tekstur: 1024, daun: 512, bayang: [2048, 2048, 4096], ao: true, pendar: true }),
    rumput: true, pohonKota: Infinity, jariKota: 2100, kotaKecil: false, rapat: 1
  },
  ultra: {
    id: "ultra", label: "Ultra", note: "Tiap bingkai digambar penuh, bayangan paling halus, pohon paling rinci. Untuk kartu grafis kuat.",
    mesin: (dpr) => ({ skala: Math.min(dpr, 3), rasio: 1, tekstur: 1024, daun: 512, bayang: [4096, 4096, 4096], ao: true, pendar: true }),
    rumput: true, pohonKota: Infinity, jariKota: 2100, kotaKecil: false, rapat: 1.7
  }
}
const adaMutu = (s: string | null): s is MutuId => s !== null && Object.hasOwn(mutu, s)

/** Ponsel dan tablet yang memorinya sedikit, atau (Safari) tak menyebutkannya: di sana peramban menutup halaman yang boros. */
export const perangkatRingkas = (): boolean => {
  const url = new URLSearchParams(location.search).get("memori")
  if (url) return url === "kecil"
  if (!matchMedia("(pointer: coarse)").matches) return false
  return !("deviceMemory" in navigator && typeof navigator.deviceMemory === "number") || navigator.deviceMemory <= 4
}

const KUNCI = "padjadjaran-nyata/kualitas"
/** Yang diminta alamat, yang tersimpan, atau tebakan dari perangkatnya. */
export function mutuTersimpan(): MutuId {
  const url = new URLSearchParams(location.search).get("kualitas")
  if (adaMutu(url)) return url
  try {
    const s = localStorage.getItem(KUNCI)
    if (adaMutu(s)) return s
  } catch {
    // storage may be off
  }
  if (perangkatRingkas()) return "hemat"
  const sentuh = matchMedia("(pointer: coarse)").matches, memori = "deviceMemory" in navigator && typeof navigator.deviceMemory === "number" ? navigator.deviceMemory : 8
  if (sentuh) return "seimbang"
  return memori <= 4 ? "seimbang" : "tinggi"
}
export function simpanMutu(id: MutuId) {
  try {
    localStorage.setItem(KUNCI, id)
  } catch {
    // storage may be off
  }
}
