/** Memilihkan pembangun untuk tiap gedung kampus Unpad. */
import type { Building } from "../../campus.ts"
import { ragam } from "./ragam.ts"
import { DEKANAT, RESEP } from "./resep.ts"
import { dekanat } from "./sunda.ts"
import { asrama, baleAweuhan, bank, delapan, hall, ibnuSina, kandaga, rektorat, tribun } from "./tokoh.ts"
import { Tukang } from "./tukang.ts"

type Pembangun = (t: Tukang, b: Building) => void
const khusus: Readonly<Record<number, Pembangun>> = {
  135693391: rektorat, 133848463: baleAweuhan, 133848464: ibnuSina, 895741626: kandaga, 133956645: delapan, 168610496: tribun, 133959411: bank, 133959412: bank,
  134012562: hall(4.2, 9.5, "BALE SANTIKA", true), 134012560: hall(5, 9, "HALL FUTSAL", false), 134012565: hall(3, 7.5, "BALE SANTIKA", true),
  134013315: asrama(0xe08a3a, 1), 134013312: asrama(0xd98a96, 2), 134497385: asrama(0xe2bd4a, 3), 134497387: asrama(0xd98a96, 4)
}

/** Gedung kampus dibangun satu per satu; yang lain digambar bersama kota (kota.ts). */
export const punyaBentuk = (b: Building) => b.campus
/** Tinggi lantai dasar gedung: sedikit di atas tanah di tengahnya. */
export const lantaiDasar = (_b: Building, tanah: number) => tanah + 0.45
export function bangunGedung(b: Building, alas: number): Tukang {
  const t = new Tukang(alas), k = khusus[b.id], d = DEKANAT[b.id]
  if (k) k(t, b); else if (d) dekanat(t, b, d); else ragam(t, b, RESEP[b.id])
  return t
}
