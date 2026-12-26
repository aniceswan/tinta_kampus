/** Memilihkan pembangun untuk tiap gedung kampus UB. */
import type { Building } from "../../campus.ts"
import { fkgKuliah, rsgm } from "./fkg.ts"
import { ragam } from "./ragam.ts"
import { RESEP } from "./resep.ts"
import { febUtama, kubahKecil, masjidRadenPatah, menaraMasjid, rektorat, widyaloka } from "./tokoh.ts"
import { Tukang } from "./tukang.ts"

type Pembangun = (t: Tukang, b: Building) => void
const khusus: Readonly<Record<number, Pembangun>> = {
  1181055413: fkgKuliah,
  395819957: rsgm,
  21205466: rektorat,
  438095296: febUtama,
  395819948: masjidRadenPatah,
  1548277859: menaraMasjid,
  395819952: widyaloka
}

/** Masjid fakultas yang berkubah kecil: tinggi puncak atap dari lantai dasarnya, dan jari-jari kubahnya (m). */
const KUBAH: Readonly<Record<number, readonly [number, number]>> = { 403023791: [11.2, 1.5], 1419322301: [14.1, 2.1] }

/** Gedung kampus dibangun satu per satu; yang lain digambar bersama kota (kota.ts). */
export const punyaBentuk = (b: Building) => b.campus
/** Tinggi lantai dasar gedung: sedikit di atas tanah di tengahnya. */
export const lantaiDasar = (_b: Building, tanah: number) => tanah + 0.45
export function bangunGedung(b: Building, alas: number): Tukang {
  const t = new Tukang(alas), k = khusus[b.id]
  if (k) k(t, b); else ragam(t, b, RESEP[b.id])
  const q = KUBAH[b.id]
  if (q) kubahKecil(t, b, q[0], q[1])
  return t
}
