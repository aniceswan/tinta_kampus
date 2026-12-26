/** Lapis-lapis bahan (public/nyata/bahan, dibuat alat-unpad/bahan.py dari pindaian CC0) dan ukuran satu ubinnya (m). */
export const LAPIS = [
  ["plester", 2], ["beton", 3], ["batukali", 2.2], ["batubelah", 2.4], ["sirap", 2.4], ["genteng", 2.4], ["seng", 2], ["spandek", 2], ["dak", 4],
  ["papan", 2], ["kayu", 1.6], ["bata", 1.8], ["keramik", 2.4], ["aspal", 3], ["andesit", 2.6], ["conblock", 2], ["trotoar", 3], ["paving", 2.2],
  ["rumput", 1.6], ["rumputtipis", 2.6], ["serasah", 2.4], ["tanah", 3], ["kerikil", 2], ["lintasan", 2.4], ["kulitkasar", 1.6], ["kulithalus", 1.6],
  ["kulitpalem", 1.4], ["polos", 2], ["panel", 2.4], ["batualam", 2.4], ["sisik", 2.4], ["kubus", 2.56], ["kulitkelupas", 1.8]
] as const

export type NamaLapis = (typeof LAPIS)[number][0]
/** Warna rumput pangkas (dari foto rumput kampus yang kena matahari), dipakai tanah dan helai-helainya. */
export const HIJAU = 0x4e5d17
/** Nomor lapis tiap bahan. */
export const B = Object.fromEntries(LAPIS.map(([n], i) => [n, i])) as Record<NamaLapis, number>
