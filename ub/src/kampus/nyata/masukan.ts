/**
 * Tetikus, touchpad, layar sentuh, papan ketik dan gamepad untuk kedua cara melihat. Peta: seret menggeser, klik kanan atau
 * Ctrl memutar dan memiringkan, roda memperbesar; di touchpad dua jari memiringkan dan memutar, cubit memperbesar; di layar
 * sentuh dua jari mencubit, memutar, dan memiringkan. Jalan kaki: seret menoleh, W/A/S/D.
 */
import type { Kamera } from "./kamera.ts"
import type { Stik } from "./stik.ts"

interface Titik {
  x: number
  y: number
}
const derajat = (r: number) => (r * 180) / Math.PI
const lipat = (a: number) => Math.atan2(Math.sin(a), Math.cos(a))

/**
 * Peristiwa gulir ini dari touchpad, bukan dari roda tetikus? Perambannya tidak memberi tahu; roda dikenali dari langkahnya yang
 * bulat: per baris, kelipatan 120, atau 4,000244 di macOS.
 */
export function dariTouchpad(e: { readonly deltaX: number; readonly deltaY: number; readonly deltaMode: number; readonly wheelDeltaY?: number }): boolean {
  if (e.deltaMode !== 0) return false
  if (e.deltaX !== 0) return true
  const roda = Math.abs(e.wheelDeltaY ?? 0), n = Math.abs(e.deltaY) / 4.000244140625
  if (n >= 1 && Math.abs(n - Math.round(n)) < 1e-6) return false
  // a precise device reports three times its pixels, and only a wheel lands on whole notches otherwise
  return roda === 0 ? Math.abs(e.deltaY) < 50 : Math.abs(roda - 3 * Math.abs(e.deltaY)) < 0.01 || roda % 120 !== 0
}

export interface Kabar {
  /** Diklik (bukan diseret) di titik layar ini, −1…1. */
  klik(nx: number, ny: number): void
}

export class Masukan {
  /** Tuas jalan di layar sentuh, −1…1. */
  readonly tuas: Titik = { x: 0, y: 0 }
  /** Dua jari di touchpad memiringkan dan memutar; kalau tidak, semua gulir memperbesar. */
  touchpad = true
  private usap = { t: -1e9, ya: false }
  private readonly kanvas: HTMLCanvasElement
  private readonly kam: Kamera
  private readonly kabar: Kabar
  private readonly tekan = new Set<string>()
  private readonly jari = new Map<number, Titik>()
  private seret: { id: number; cara: "geser" | "putar" | "toleh"; x: number; y: number; x0: number; y0: number; jauh: boolean; vx: number; vy: number; t: number } | null = null
  private cubit: { a: Titik; b: Titik; jarak: number; sudut: number; jarak0: number; sudut0: number; cx: number; cy: number; cara: "" | "miring" | "cubit"; putar: boolean } | null = null
  private ketuk = { t: 0, x: 0, y: 0 }
  private banyak = false

  constructor(kanvas: HTMLCanvasElement, kam: Kamera, kabar: Kabar) {
    this.kanvas = kanvas; this.kam = kam; this.kabar = kabar
    kanvas.addEventListener("contextmenu", (e) => e.preventDefault())
    kanvas.addEventListener("wheel", (e) => this.gulir(e), { passive: false })
    // Safari on a Mac reports a pinch on the touchpad with events of its own
    if (navigator.maxTouchPoints === 0) {
      let skala = 1
      kanvas.addEventListener("gesturestart", (e) => { e.preventDefault(); skala = 1 })
      kanvas.addEventListener("gesturechange", (e) => {
        e.preventDefault()
        if (!("scale" in e) || typeof e.scale !== "number" || !(e.scale > 0)) return
        this.cubitan(e.scale / skala, "clientX" in e ? Number(e.clientX) : innerWidth / 2, "clientY" in e ? Number(e.clientY) : innerHeight / 2)
        skala = e.scale
      })
    }
    kanvas.addEventListener("pointerdown", (e) => this.turun(e))
    kanvas.addEventListener("pointermove", (e) => this.gerak(e))
    kanvas.addEventListener("pointerup", (e) => this.naik(e, false))
    kanvas.addEventListener("pointercancel", (e) => this.naik(e, true))
    kanvas.addEventListener("dblclick", (e) => {
      if (kam.mode === "jalan") void Promise.resolve(kanvas.requestPointerLock?.()).catch(() => {})
      else if (kam.mode === "peta") this.dekati(e.clientX, e.clientY)
    })
    addEventListener("keydown", (e) => { if (!this.mengetik(e) && !e.ctrlKey && !e.metaKey && !e.altKey) this.tekan.add(e.code) })
    addEventListener("keyup", (e) => this.tekan.delete(e.code))
    addEventListener("blur", () => this.tekan.clear())
  }
  private mengetik(e: KeyboardEvent) {
    return e.target instanceof HTMLElement && e.target.closest("input, textarea, select, .dialog") !== null
  }
  /** Lepaskan semua tombol dan jari (saat dialog dibuka atau cara melihat berganti). */
  lepaskan() {
    this.tekan.clear(); this.jari.clear()
    this.seret = null; this.cubit = null
    this.tuas.x = this.tuas.y = 0
    if (document.pointerLockElement === this.kanvas) document.exitPointerLock()
  }
  private layar(x: number, y: number): readonly [number, number] {
    const r = this.kanvas.getBoundingClientRect()
    return [((x - r.left) / r.width) * 2 - 1, 1 - ((y - r.top) / r.height) * 2]
  }
  private get tinggi() { return this.kanvas.clientHeight || 1 }
  private dekati(x: number, y: number) {
    const p = this.kam.tanahDi(...this.layar(x, y))
    if (p) this.kam.terbang({ x: p[0], y: p[1], jarak: this.kam.tuju.jarak * 0.5 }, 0.8)
  }

  private cubitan(f: number, x: number, y: number) {
    if (this.kam.mode === "jalan") this.kam.teropong(f)
    else if (this.kam.mode === "peta") this.kam.perbesar(f, ...this.layar(x, y))
  }
  private gulir(e: WheelEvent) {
    e.preventDefault()
    // Firefox counts in lines only for those who ask for the mode first
    const mode = e.deltaMode, satuan = mode === 1 ? 24 : mode === 2 ? 320 : 1, u = this.usap
    // one stroke stays what it began as, also while it runs out
    if (!e.ctrlKey) { u.ya = e.timeStamp - u.t < 260 ? u.ya || e.deltaX !== 0 && e.deltaY !== 0 : dariTouchpad(e); u.t = e.timeStamp }
    if (this.touchpad && u.ya && !e.ctrlKey && !e.shiftKey) return this.duaJari(e.deltaX, e.deltaY)
    const d = (e.deltaY || (e.shiftKey ? e.deltaX : 0)) * satuan
    this.cubitan(Math.exp(-Math.max(-260, Math.min(260, d)) * (e.ctrlKey ? 0.0085 : 0.0016)), e.clientX, e.clientY)
  }
  /** Dua jari bergerak di touchpad: pandangannya ikut jari, seperti diseret dengan klik kanan. */
  private duaJari(dx: number, dy: number) {
    // hardly anyone strokes perfectly straight: the lesser direction only counts when it is meant
    const x = Math.abs(dx) < Math.abs(dy) * 0.4 ? 0 : dx, y = Math.abs(dy) < Math.abs(dx) * 0.4 ? 0 : dy
    if (this.kam.mode === "peta") this.kam.putar(-x * 0.2, -y * 0.16)
    else if (this.kam.mode === "jalan") this.kam.toleh(x * 0.16, -y * 0.13)
  }

  private turun(e: PointerEvent) {
    this.kanvas.focus({ preventScroll: true })
    try { this.kanvas.setPointerCapture(e.pointerId) } catch { /* the pointer may be gone already */ }
    const jalan = this.kam.mode === "jalan"
    if (this.kam.mode === "drone") return
    if (e.pointerType === "touch" && !jalan) {
      this.jari.set(e.pointerId, { x: e.clientX, y: e.clientY })
      if (this.jari.size === 2) { this.seret = null; this.banyak = true; this.mulaiCubit(); return }
      if (this.jari.size > 2) return
      this.banyak = false
    } else if (this.seret) return
    const putar = e.button === 2 || e.button === 1 || e.ctrlKey || e.shiftKey
    this.kam.hentikanTerbang()
    this.seret = { id: e.pointerId, cara: jalan ? "toleh" : putar ? "putar" : "geser", x: e.clientX, y: e.clientY, x0: e.clientX, y0: e.clientY, jauh: e.button !== 0 && e.pointerType !== "touch", vx: 0, vy: 0, t: e.timeStamp }
  }

  private gerak(e: PointerEvent) {
    if (document.pointerLockElement === this.kanvas) return this.kam.toleh(e.movementX * 0.12, -e.movementY * 0.12)
    const j = this.jari.get(e.pointerId)
    if (j) { j.x = e.clientX; j.y = e.clientY }
    if (this.cubit) return this.gerakCubit()
    const s = this.seret
    if (!s || s.id !== e.pointerId) return
    const dx = e.clientX - s.x, dy = e.clientY - s.y
    if (!s.jauh && Math.hypot(e.clientX - s.x0, e.clientY - s.y0) > 5) s.jauh = true
    if (!s.jauh) return
    s.x = e.clientX; s.y = e.clientY
    const dt = Math.max(1, e.timeStamp - s.t) / 1000, k = Math.min(1, dt / 0.05)
    s.t = e.timeStamp; s.vx += (dx / dt - s.vx) * k; s.vy += (dy / dt - s.vy) * k
    if (s.cara === "geser") this.kam.seret(dx, dy, this.tinggi)
    else if (s.cara === "putar") this.kam.putar(dx * 0.28, dy * 0.22)
    else { const q = e.pointerType === "touch" ? 0.24 : 0.2; this.kam.toleh(-dx * q, dy * q) }
  }

  private naik(e: PointerEvent, batal: boolean) {
    this.jari.delete(e.pointerId)
    if (this.cubit) {
      if (this.jari.size >= 2) return
      this.cubit = null
      const [sisa] = this.jari
      // the finger left on the glass goes on dragging the map
      if (sisa) this.seret = { id: sisa[0], cara: "geser", x: sisa[1].x, y: sisa[1].y, x0: sisa[1].x, y0: sisa[1].y, jauh: true, vx: 0, vy: 0, t: e.timeStamp }
      return
    }
    const s = this.seret
    if (!s || s.id !== e.pointerId) return
    this.seret = null
    if (batal) return
    if (s.jauh) { if (s.cara === "geser" && e.timeStamp - s.t < 60) this.kam.lepas(s.vx, s.vy, this.tinggi); return }
    if (e.pointerType === "touch" && this.banyak) return
    if (e.pointerType === "touch" && this.kam.mode === "peta" && e.timeStamp - this.ketuk.t < 320 && Math.hypot(e.clientX - this.ketuk.x, e.clientY - this.ketuk.y) < 36) {
      this.ketuk.t = 0
      return this.dekati(e.clientX, e.clientY)
    }
    this.ketuk = { t: e.timeStamp, x: e.clientX, y: e.clientY }
    this.kabar.klik(...this.layar(e.clientX, e.clientY))
  }

  private mulaiCubit() {
    const [a, b] = [...this.jari.values()]
    if (!a || !b) return
    const jarak = Math.hypot(b.x - a.x, b.y - a.y), sudut = Math.atan2(b.y - a.y, b.x - a.x)
    this.cubit = { a: { ...a }, b: { ...b }, jarak, sudut, jarak0: jarak, sudut0: sudut, cx: (a.x + b.x) / 2, cy: (a.y + b.y) / 2, cara: "", putar: false }
  }
  private gerakCubit() {
    const c = this.cubit!, [a, b] = [...this.jari.values()]
    if (!a || !b) return
    const jarak = Math.hypot(b.x - a.x, b.y - a.y), sudut = Math.atan2(b.y - a.y, b.x - a.x), cx = (a.x + b.x) / 2, cy = (a.y + b.y) / 2, rentang = Math.abs(jarak - c.jarak0), belok = Math.abs(lipat(sudut - c.sudut0))
    if (!c.cara) {
      const ay = a.y - c.a.y, by = b.y - c.b.y, tegak = Math.abs((ay + by) / 2), datar = Math.abs((a.x - c.a.x + b.x - c.b.x) / 2)
      if (ay * by > 0 && Math.abs(ay) > 8 && Math.abs(by) > 8 && tegak > rentang * 1.1 && tegak > datar * 1.1) c.cara = "miring"
      else if (rentang > 14 || belok > 0.13 || Math.hypot(cx - c.cx, cy - c.cy) > 22) c.cara = "cubit"
    }
    if (c.cara === "miring") this.kam.putar(0, (cy - c.cy) * 0.24)
    else if (c.cara === "cubit") {
      this.kam.seret(cx - c.cx, cy - c.cy, this.tinggi)
      if (c.jarak > 10 && jarak > 10) this.kam.perbesar(jarak / c.jarak, ...this.layar(cx, cy))
      if (belok > 0.13) c.putar = true
      if (c.putar) this.kam.putar(derajat(-lipat(sudut - c.sudut)), 0)
    } else return
    c.jarak = jarak; c.sudut = sudut; c.cx = cx; c.cy = cy
  }

  private pegang(...k: ReadonlyArray<string>) { return k.some((q) => this.tekan.has(q)) ? 1 : 0 }
  /** Terapkan tombol dan tuas gamepad yang sedang ditekan selama dt detik. */
  langkah(dt: number, stik: Stik) {
    this.langkahStik(dt, stik)
    const p = (...k: ReadonlyArray<string>) => this.pegang(...k), kam = this.kam
    if (kam.mode === "jalan") {
      const toleh = p("ArrowRight", "KeyE") - p("ArrowLeft", "KeyQ"), tengadah = p("PageUp", "KeyR") - p("PageDown", "KeyF")
      if (toleh || tengadah) kam.toleh(toleh * 95 * dt, tengadah * 60 * dt)
      if (p("Space")) kam.loncat()
      kam.langkahJalan(dt, p("KeyW", "ArrowUp") - p("KeyS", "ArrowDown") + this.tuas.y + stik.kiriY, p("KeyD") - p("KeyA") + this.tuas.x + stik.kiriX)
      return
    }
    if (kam.mode !== "peta") return
    const kanan = p("KeyD", "ArrowRight") - p("KeyA", "ArrowLeft"), maju = p("KeyW", "ArrowUp") - p("KeyS", "ArrowDown"), putar = p("KeyE") - p("KeyQ"), miring = p("KeyR", "PageUp") - p("KeyF", "PageDown"), dekat = p("Equal", "NumpadAdd") - p("Minus", "NumpadSubtract")
    if (!(kanan || maju || putar || miring || dekat)) return
    const v = kam.kini.jarak * 0.85 * dt * (p("ShiftLeft", "ShiftRight") ? 2.2 : 1)
    if (kanan || maju) kam.geserMeter(kanan * v, maju * v)
    if (putar || miring) kam.putar(putar * 62 * dt, miring * 38 * dt)
    if (dekat) kam.perbesar(Math.exp(dekat * 1.5 * dt))
  }
  /**
   * Di peta kameranya terbang seperti drone: tuas kiri maju dan mundur searah pandangan serta bergeser ke samping, tuas kanan
   * menoleh dan menengadah di tempat, pelatuk naik dan turun. Saat berjalan: tuas kanan menoleh, pelatuk memperbesar.
   */
  private langkahStik(dt: number, s: Stik) {
    const kam = this.kam
    if (kam.mode === "jalan") {
      if (s.kananX || s.kananY) kam.toleh(s.kananX * 135 * dt, s.kananY * 85 * dt)
      if (s.dekat) kam.teropong(Math.exp(s.dekat * 1.4 * dt))
      return
    }
    if (kam.mode !== "peta") return
    if (s.kiriX || s.kiriY || s.kananX || s.kananY || s.dekat) kam.kemudi(s.kiriY, s.kiriX, s.dekat, s.kananX * 80 * dt, s.kananY * 55 * dt)
  }
}
