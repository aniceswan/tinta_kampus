/** Tombol pintas keyboard: tiap tekanan dicatat sekali, lalu diambil saat bingkai berikutnya digambar. */

const terlihat = (e: Element) => e.checkVisibility?.({ visibilityProperty: true, opacityProperty: true }) ?? true
/** Kolom isian memakai tombolnya sendiri. */
const mengetik = (e: EventTarget | null) => e instanceof HTMLElement && (e.isContentEditable || e.matches("input, textarea, select"))
const adaDialog = () => [...document.querySelectorAll("[aria-modal=true]")].some(terlihat)

/** `daftar`: nama pintasan dan tombolnya, sebagai letak di keyboard ("KeyV") atau huruf yang dihasilkan ("/"). */
export function pintasan<N extends string>(daftar: Record<N, string>): () => ReadonlySet<N> {
  const nama = Object.keys(daftar) as Array<N>
  let ditekan = new Set<N>()
  /** Kendali yang dicapai dengan Tab: spasi menekan kendali itu. Setelah diklik dengan mouse, spasi tetap milik peta. */
  let lewatTab: EventTarget | null = null
  const cari = (e: KeyboardEvent) => nama.find((n) => daftar[n] === e.code || daftar[n] === e.key)
  const milikHalaman = (e: KeyboardEvent) =>
    e.defaultPrevented || e.metaKey || (e.ctrlKey && !e.altKey) || mengetik(e.target) || (e.code === "Space" && e.target === lewatTab) || adaDialog()

  addEventListener("focusin", (e) => {
    lewatTab = e.target instanceof HTMLElement && e.target.tagName !== "CANVAS" && e.target.matches(":focus-visible") ? e.target : null
  })
  addEventListener("keydown", (e) => {
    const n = cari(e)
    if (n === undefined || milikHalaman(e)) return
    e.preventDefault()
    if (!e.repeat) ditekan.add(n)
  })
  // Firefox menekan tombol yang terfokus saat spasi dilepas
  addEventListener("keyup", (e) => {
    if (e.code === "Space" && cari(e) !== undefined && !milikHalaman(e)) e.preventDefault()
  })
  addEventListener("blur", () => ditekan.clear())
  return () => {
    const ini = ditekan
    if (ini.size) ditekan = new Set()
    return ini
  }
}
