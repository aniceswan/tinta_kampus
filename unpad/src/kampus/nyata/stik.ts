/**
 * Gamepad: dibaca sekali tiap bingkai menjadi dua tuas, pelatuk, dan tombol yang baru saja ditekan. Nama tombolnya menurut
 * letaknya di gamepad Xbox; di PlayStation A B X Y adalah silang, lingkaran, kotak, segitiga.
 */
export type TombolStik = "a" | "b" | "x" | "y" | "lb" | "rb" | "pilih" | "mulai" | "l3" | "r3" | "atas" | "bawah" | "kiri" | "kanan"

type Tombol = TombolStik | "lt" | "rt" | null
interface Susunan {
  readonly tombol: ReadonlyArray<Tombol>
  /** Sumbu tuas kanan: ke samping, ke bawah. */
  readonly kanan: readonly [number, number]
  /** Sumbu kedua pelatuk, kalau bukan tombol. */
  readonly pelatuk?: readonly [number, number]
  /** Sumbu tombol arah: dua sumbu, atau satu yang memuat kedelapan arahnya. */
  readonly arah?: readonly [number, number] | readonly [number]
}
const BAKU: ReadonlyArray<Tombol> = ["a", "b", "x", "y", "lb", "rb", "lt", "rt", "pilih", "mulai", "l3", "r3", "atas", "bawah", "kiri", "kanan"]
const XBOX: ReadonlyArray<Tombol> = ["a", "b", "x", "y", "lb", "rb", "pilih", "mulai", null, "l3", "r3"]
const UMUM: ReadonlyArray<Tombol> = ["x", "a", "b", "y", "lb", "rb", "lt", "rt", "pilih", "mulai", "l3", "r3"]
/** Yang tombolnya bernomor lain, menurut pembuat dan jenisnya (SDL_GameControllerDB); `silang`: kedua sumbu kanannya tertukar. */
const KHUSUS: Readonly<Record<string, { readonly tombol: ReadonlyArray<Tombol>; readonly silang?: true }>> = {
  // the plain USB gamepads and PlayStation adapters sold everywhere
  "0810:0001": { tombol: ["y", "b", "a", "x", "lt", "rt", "lb", "rb", "pilih", "mulai", "l3", "r3"], silang: true },
  "0079:0006": { tombol: ["y", "b", "a", "x", "lb", "rb", "lt", "rt", "pilih", "mulai", "l3", "r3"] }
}
/** Susunan sebuah gamepad; yang tak dikenali perambannya ditebak dari jenis dan banyak sumbunya. */
export function susunan(g: { readonly id: string; readonly mapping: string; readonly axes: ReadonlyArray<number> }): Susunan {
  if (g.mapping === "standard") return { tombol: BAKU, kanan: [2, 3] }
  const m = /Vendor:\s*([0-9a-f]+)\s+Product:\s*([0-9a-f]+)/i.exec(g.id) ?? /^([0-9a-f]{1,4})-([0-9a-f]{1,4})-/i.exec(g.id), n = g.axes.length
  const k = m ? KHUSUS[`${m[1]!.padStart(4, "0")}:${m[2]!.padStart(4, "0")}`.toLowerCase()] : undefined
  // Linux gives an Xbox pad eight axes, its triggers among them
  if (n === 8 && !k) return { tombol: XBOX, kanan: [3, 4], pelatuk: [2, 5], arah: [6, 7] }
  // Windows and macOS always give ten, with the cross of buttons on the last one; Linux only those there are
  const s: readonly [number, number] = n >= 10 ? [2, 5] : n === 7 ? [3, 4] : [2, 3]
  return { tombol: k?.tombol ?? UMUM, kanan: k?.silang ? [s[1], s[0]] : s, ...(n >= 10 ? { arah: [9] as const } : n >= 6 ? { arah: [n - 2, n - 1] as const } : {}) }
}
/** Tuas yang dilepas jarang kembali tepat ke nol. */
const MATI = 0.16

/** Tuas (x, y) tanpa daerah matinya; gerak kecilnya diperhalus. */
export function tuasHalus(x: number, y: number): readonly [number, number] {
  const l = Math.hypot(x, y)
  if (!(l > MATI)) return [0, 0]
  const u = Math.min(1, (l - MATI) / (0.96 - MATI)), k = (u * (0.35 + 0.65 * u)) / l
  return [x * k, y * k]
}

export class Stik {
  /** Tuas kiri dan kanan, −1…1; ke kanan dan ke depan positif. */
  kiriX = 0; kiriY = 0; kananX = 0; kananY = 0
  /** Pelatuk kanan dikurangi pelatuk kiri. */
  dekat = 0
  /** Yang baru ditekan di bingkai ini. */
  readonly baru = new Set<TombolStik>()
  /** Arah untuk berpindah di menu, dari tombol arah atau tuas kiri; berulang selama ditahan. */
  arah: "atas" | "bawah" | "kiri" | "kanan" | null = null
  /** Gamepad sedang disentuh. */
  hidup = false
  private no = -1
  private lalu = new Set<TombolStik>()
  private arahLalu: Stik["arah"] = null
  private ulang = 0
  /** Pelatuk di sumbu baru dapat dipercaya sesudah pernah bergerak: sebelum itu ia terbaca setengah ditekan. */
  private readonly pernah = new Set<number>()

  private kosong() {
    this.kiriX = this.kiriY = this.kananX = this.kananY = this.dekat = 0
    this.baru.clear(); this.arah = null; this.hidup = false
  }
  /** Lupakan yang sedang ditahan, supaya satu tekanan tak terbaca dua kali di layar yang berbeda. */
  baca(t: number) {
    this.kosong()
    if (typeof navigator.getGamepads !== "function" || !document.hasFocus()) { this.lalu.clear(); return }
    const semua = [...navigator.getGamepads()].filter((g): g is Gamepad => g !== null && g.connected && g.axes.length >= 2)
    // the one that was touched last leads
    const g = semua.find((p) => p.index !== this.no && p.buttons.some((b) => b.pressed)) ?? semua.find((p) => p.index === this.no) ?? semua[0]
    if (!g) { this.no = -1; this.lalu.clear(); return }
    if (g.index !== this.no) { this.no = g.index; this.lalu.clear(); this.pernah.clear() }
    const u = susunan(g), s = (i: number) => g.axes[i] ?? 0, tekan = new Set<TombolStik>()
    let lt = 0, rt = 0
    g.buttons.forEach((b, i) => { const n = u.tombol[i]; if (n === "lt") lt = b.value; else if (n === "rt") rt = b.value; else if (n && b.pressed) tekan.add(n) })
    if (u.pelatuk) [lt, rt] = u.pelatuk.map((i) => { if (s(i) !== 0) this.pernah.add(i); return this.pernah.has(i) ? (s(i) + 1) / 2 : 0 }) as [number, number]
    if (u.arah?.length === 2) {
      const [x, y] = [s(u.arah[0]), s(u.arah[1])]
      if (Math.abs(x) > 0.5) tekan.add(x < 0 ? "kiri" : "kanan")
      if (Math.abs(y) > 0.5) tekan.add(y < 0 ? "atas" : "bawah")
    } else if (u.arah && Math.abs(s(u.arah[0])) <= 1.01 && (this.pernah.has(u.arah[0]) || s(u.arah[0]) !== 0)) {
      // −1 is up, and every 2/7 an eighth of a turn clockwise; at rest it lies beyond 1
      this.pernah.add(u.arah[0])
      const i = Math.round(((s(u.arah[0]) + 1) * 7) / 2)
      if (i === 7 || i <= 1) tekan.add("atas")
      if (i >= 1 && i <= 3) tekan.add("kanan")
      if (i >= 3 && i <= 5) tekan.add("bawah")
      if (i >= 5 && i <= 7) tekan.add("kiri")
    }
    const [kx, ky] = tuasHalus(s(0), -s(1)), [rx, ry] = tuasHalus(s(u.kanan[0]), -s(u.kanan[1])), d = rt - lt
    this.kiriX = kx; this.kiriY = ky; this.kananX = rx; this.kananY = ry
    this.dekat = Math.abs(d) > 0.06 ? d : 0
    for (const n of tekan) if (!this.lalu.has(n)) this.baru.add(n)
    this.lalu = tekan
    const besar = Math.hypot(kx, ky) > 0.45, a = tekan.has("atas") ? "atas" : tekan.has("bawah") ? "bawah" : tekan.has("kiri") ? "kiri" : tekan.has("kanan") ? "kanan" : !besar ? null : Math.abs(ky) >= Math.abs(kx) ? (ky > 0 ? "atas" : "bawah") : kx > 0 ? "kanan" : "kiri"
    if (a !== this.arahLalu) { this.arahLalu = a; this.arah = a; this.ulang = t + 420 } else if (a && t > this.ulang) { this.arah = a; this.ulang = t + 130 }
    this.hidup = tekan.size > 0 || Boolean(kx || ky || rx || ry || this.dekat)
  }
}

/** Kendali di dalam `akar` yang terdekat dari yang sekarang, ke satu arah; tanpa yang sekarang, yang pertama. */
export function tetangga(akar: HTMLElement, arah: NonNullable<Stik["arah"]>): HTMLElement | null {
  // a radio button or a switch is as large as its label; links lead to other pages, where the gamepad is of no use
  const kotak = (e: HTMLElement) => (e.closest("label") ?? e).getBoundingClientRect()
  const semua = [...akar.querySelectorAll<HTMLElement>("button, input, summary")].filter((e) => !e.matches(":disabled") && e.checkVisibility() && kotak(e).width > 0)
  const kini = document.activeElement instanceof HTMLElement && semua.includes(document.activeElement) ? document.activeElement : null
  if (!kini) return semua.find((e) => !e.matches(".tutup, .pojok *")) ?? semua[0] ?? null
  const a = kotak(kini), datar = arah === "kiri" || arah === "kanan", tanda = arah === "kanan" || arah === "bawah" ? 1 : -1
  let pilih: HTMLElement | null = null, terbaik = Infinity
  for (const e of semua) {
    if (e === kini) continue
    const b = kotak(e), maju = datar ? (b.left + b.right - a.left - a.right) / 2 : (b.top + b.bottom - a.top - a.bottom) / 2
    if (maju * tanda < 4) continue
    // beside the way: only what the two do not share counts
    const lepas = datar ? Math.max(0, b.top - a.bottom, a.top - b.bottom) : Math.max(0, b.left - a.right, a.left - b.right), n = maju * tanda + lepas * 3
    if (n < terbaik) { terbaik = n; pilih = e }
  }
  return pilih
}
