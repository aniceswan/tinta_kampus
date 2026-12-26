/**
 * Beban lentur: selagi kamera bergerak dan gambarnya tersendat, pekerjaannya diringankan bertingkat. Mula-mula tiap gambar
 * penuh dibagi ke tiga detak layar, bukan dua (ketajamannya tetap); kalau belum cukup, barulah resolusinya turun. Begitu
 * kamera diam, gambarnya kembali penuh. Tingkat yang cocok diingat, jadi gerakan berikutnya langsung lancar.
 */
export type Daur = 2 | 3 | 4
/** Banyaknya detak tiap gambar penuh, dan pengali resolusinya. */
const TINGKAT = [[2, 1], [3, 1], [3, 0.85], [3, 0.72], [3, 0.6], [3, 0.5]] as const satisfies ReadonlyArray<readonly [Daur, number]>

export class Lentur {
  /** Pengali resolusi sekarang. */
  nilai = 1
  /** Dalam berapa detak tiap gambar penuh dikerjakan selagi bergerak. */
  daur: Daur = 2
  private gerak = 0
  private rata = 16
  private tunggu = 30
  private diam = 0
  private bergerak = false
  /** Detak bergerak sejak terakhir naik, dan berapa lama harus lancar sebelum mencoba naik lagi: makin sering gagal makin lama. */
  private sejakNaik = 1e6
  private lancar = 0
  /** Sudah berapa detak rata-ratanya lambat: resolusi baru disentuh sesudah angkanya mantap. */
  private lambat = 0
  private sabar = 60
  /** Rata-rata sebelum resolusinya terakhir diturunkan (0: tidak sedang dicoba), dan sampai kapan tak boleh diturunkan lagi. */
  private sebelum = 0
  private mentok = 0

  /** Satu bingkai selama dt detik; true bila resolusi atau daurnya berganti. */
  langkah(dt: number, bergerak: boolean): boolean {
    const ms = dt * 1000
    this.diam = bergerak ? 0 : this.diam + dt
    const g = bergerak || this.diam < 0.35
    if (g !== this.bergerak) {
      // the timing of the other state says nothing about this one
      this.bergerak = g; this.rata = 18; this.tunggu = 14
      return this.pakai()
    }
    if (ms > 150 || !g) return false // a hitch, or standing still at full size
    this.rata += (ms - this.rata) * 0.09
    this.sejakNaik++; this.mentok--
    this.lancar = this.rata < 17.4 ? this.lancar + 1 : 0
    this.lambat = this.rata > 26 ? this.lambat + 1 : 0
    if (this.tunggu-- > 0) return false
    const sia = this.sebelum > 0 && this.rata > this.sebelum * 0.94
    this.sebelum = 0
    if (sia && this.gerak > 1) {
      // fewer pixels did not help, so it is not the pixels that are slow: keep the sharp picture
      this.gerak--; this.mentok = 1800
    } else if (this.gerak === 0 ? this.rata > 20.5 : this.lambat > 30 && this.mentok <= 0 && this.gerak < TINGKAT.length - 1) {
      if (this.sejakNaik < 240) this.sabar = Math.min(7200, this.sabar * 3)
      if (this.gerak > 0) this.sebelum = this.rata
      this.gerak++
    } else if (this.lancar > this.sabar && this.gerak > 0) { this.gerak--; this.sejakNaik = 0 }
    else return false
    this.tunggu = this.gerak === 1 ? 24 : 60; this.rata = 19; this.lancar = this.lambat = 0
    return this.pakai()
  }
  private pakai(): boolean {
    const [d, r] = TINGKAT[this.gerak]!, n = this.bergerak ? r : 1
    if (n === this.nilai && d === this.daur) return false
    this.nilai = n; this.daur = d
    return true
  }
}
