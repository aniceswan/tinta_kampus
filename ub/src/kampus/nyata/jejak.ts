/**
 * Catatan langkah pemuatan, supaya halaman yang ditutup paksa perambannya (Safari di iPhone memuat ulang tanpa memberi tahu)
 * bisa dikenali sesudahnya, dan ketahuan matinya di langkah mana. Hanya disimpan di perangkat itu sendiri, tidak dikirim ke mana pun.
 */
const KUNCI = "tinta-jejak", SEGAR = 4 * 60_000
interface Catatan { mati: Array<string>; kini: string; kapan: number }

const c: Catatan = { mati: [], kini: "", kapan: 0 }
let t0 = 0, aktif = false, terakhir = ""
const simpan = () => { try { localStorage.setItem(KUNCI, JSON.stringify(c)) } catch { /* storage may be off */ } }
const hapus = () => { try { localStorage.removeItem(KUNCI) } catch { /* storage may be off */ } }
const adaCatatan = (v: unknown): v is Catatan => typeof v === "object" && v !== null && "mati" in v && Array.isArray(v.mati) && "kini" in v && typeof v.kini === "string" && "kapan" in v && typeof v.kapan === "number"

/** Mulai mencatat; hasilnya langkah-langkah tempat pemuatan sebelumnya mati, yang terlama dulu. */
export function mulaiJejak(): ReadonlyArray<string> {
  t0 = performance.now()
  try {
    const v: unknown = JSON.parse(localStorage.getItem(KUNCI) ?? "null")
    if (adaCatatan(v) && Date.now() - v.kapan < SEGAR) c.mati = v.kini ? [...v.mati, v.kini].slice(-4) : v.mati
  } catch { /* storage may be off */ }
  aktif = true
  tandai("mulai")
  // leaving, or being put aside, is no crash
  addEventListener("pagehide", () => { if (aktif) { c.kini = ""; simpan() } })
  document.addEventListener("visibilitychange", () => { if (aktif) { if (document.hidden) { terakhir = c.kini; c.kini = "" } else c.kini ||= terakhir; c.kapan = Date.now(); simpan() } })
  return c.mati
}
/** Halaman sampai di langkah ini. */
export function tandai(langkah: string) {
  if (!aktif) return
  c.kini = `${langkah} (${((performance.now() - t0) / 1000).toFixed(0)} dtk)`; c.kapan = Date.now()
  simpan()
}
/** Mesin grafisnya berhenti di langkah ini, padahal halamannya masih hidup: dihitung seperti mati. */
export function jatuh(apa: string): ReadonlyArray<string> {
  if (aktif) { c.mati = [...c.mati, `${c.kini || "peta tampil"}, ${apa}`].slice(-4); c.kini = ""; c.kapan = Date.now(); aktif = false; simpan() }
  return c.mati
}
/** Halaman ini sudah terbukti bertahan, atau pemuatannya berhenti dengan pesan: tak ada lagi yang dicatat. */
export function selesaiJejak() { aktif = false; hapus() }
/** Keterangan singkat untuk dikirim orang yang mengalaminya. */
export const ringkasJejak = (mati: ReadonlyArray<string>, lain: ReadonlyArray<string> = []) => {
  const ua = navigator.userAgent, os = /(?:iPhone OS|CPU OS|Android) [\d_.]+/.exec(ua)?.[0].replaceAll("_", ".") ?? "", versi = /Version\/[\d.]+/.exec(ua)?.[0] ?? /Chrome\/\d+|CriOS\/\d+|Firefox\/\d+/.exec(ua)?.[0] ?? ""
  return ["Catatan: " + (mati.length ? "berhenti di " + mati.join(", ") : "tanpa jejak"), [os, versi].filter(Boolean).join(" "), `${innerWidth}×${innerHeight}@${devicePixelRatio}`, ...lain].filter(Boolean).join(" · ")
}
