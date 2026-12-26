/**
 * Tinta Padjadjaran: peta 3D realistis kampus Universitas Padjadjaran, Jatinangor.
 * Dua cara melihat: peta (kamera udara yang bebas digeser, diputar dan dimiringkan) dan jalan kaki (setinggi mata, dengan
 * dinding, tangga dan pohon yang sungguh menghalangi), ditambah tur singkat. Dunianya dibangun dunia.ts dan digambar mesin.ts.
 */
import { Vector3 } from "three"
import { kindLabel, loadCampus, type Building } from "../campus.ts"
import { inside } from "../geo.ts"
import { escape, shortName } from "../panel.ts"
import { WalkGraph } from "../walk.ts"
import { isiInfo, kerangka } from "./antarmuka.ts"
import { bangunDunia, type Dunia } from "./dunia.ts"
import { jatuh, mulaiJejak, ringkasJejak, selesaiJejak, tandai } from "./jejak.ts"
import { KISI } from "./medan.ts"
import { AWAL, FOV_PETA, Kamera, PEMBUKA } from "./kamera.ts"
import { Label } from "./label.ts"
import { suasana, type Suasana } from "./langit.ts"
import { Lentur } from "./lentur.ts"
import { Masukan } from "./masukan.ts"
import { mutu, mutuTersimpan, perangkatRingkas, simpanMutu, type MutuId } from "./mutu.ts"
import { pintasan } from "./pintasan.ts"
import { Sorot } from "./sorot.ts"
import { Stik, tetangga } from "./stik.ts"
import { BERSUARA, LAMA_TUR, Pemandu } from "./tur.ts"
import { longgar } from "./unduh.ts"
import "./gaya.css"

type Cara = "peta" | "jalan" | "tur"
/** Di gerbang selatan, menghadap jalan masuk. */
const GERBANG = { x: 283, y: -678, arah: 14 } as const

const akar = document.querySelector<HTMLElement>("#kampus")!, layarMuat = document.querySelector<HTMLElement>("#loading")!
const q = new URLSearchParams(location.search)
const angka = (k: string) => { const v = q.get(k); return v !== null && v !== "" && Number.isFinite(Number(v)) ? Number(v) : undefined }
const adaSuasana = (s: string | null): s is Suasana => s !== null && Object.hasOwn(suasana, s)
let termaju = 0, langkahKini = ""
const maju = (bagian: number, teks: string) => {
  termaju = Math.max(termaju, bagian)
  if (teks !== langkahKini) tandai((langkahKini = teks))
  layarMuat.style.setProperty("--maju", termaju.toFixed(3))
  layarMuat.querySelector("span")!.textContent = teks
  layarMuat.querySelector("i")!.textContent = `${Math.round(termaju * 100)}%`
}
function gagal(judul: string, isi: string, catatan = "") {
  selesaiJejak()
  layarMuat.classList.remove("done", "kelembar"); layarMuat.classList.add("gagal")
  layarMuat.querySelector("b")!.textContent = judul
  layarMuat.querySelector("span")!.textContent = isi
  if (!catatan) return
  const c = document.createElement("small")
  c.textContent = catatan
  layarMuat.querySelector("p")!.after(c)
}

/** Mesin grafisnya mati saat peta masih dimuat: isinya di kartu grafis hilang, jadi mulai lagi, lebih ringan, paling banyak tiga kali. */
function cobaLagi(): ReadonlyArray<string> | null {
  const semua = jatuh("mesin grafis berhenti")
  if (semua.length > 2) return semua
  // a browser that has just lost its graphics needs a moment before it can give them again
  setTimeout(() => location.reload(), 1500)
  return null
}

async function mulai() {
  // a phone's browser closes a page it finds too heavy and opens it again without a word: each time it did, begin lighter
  const jejak = mulaiJejak(), mati = jejak.length
  if (mati > 2) return gagal("Peta ini berhenti di perangkatmu", "Sudah dicoba tiga kali, makin ringan tiap kalinya. Tutup tab dan aplikasi lain, lalu muat ulang. Kalau tetap begini, kirimkan gambar layar ini kepada yang membagikan petanya.", ringkasJejak(jejak))
  if (mati > 1) for (const k of ["tanpakota", "tanparumput"]) q.set(k, "")
  const sentuh = matchMedia("(pointer: coarse), (hover: none)").matches, campus = loadCampus(), idMutu = mati ? "hemat" : mutuTersimpan()
  document.body.classList.toggle("sentuh", sentuh)
  document.body.dataset["cara"] = "peta"
  akar.innerHTML = kerangka(campus, sentuh)
  const $ = <T extends HTMLElement>(s: string) => akar.querySelector<T>(s)!
  const kanvas = $<HTMLCanvasElement>("#kanvas")
  const coba = document.createElement("canvas").getContext("webgl2")
  if (coba?.isContextLost()) return gagal("Mesin grafis peramban sedang mati", "Tutup perambannya sepenuhnya (geser dari daftar aplikasi), lalu buka lagi halaman ini.", ringkasJejak(jejak))
  if (!coba) return gagal("Belum bisa ditampilkan", "Peramban ini tidak menyediakan WebGL 2, yang dibutuhkan peta ini. Coba buka dengan Chrome, Edge, Firefox atau Safari versi terbaru.")
  kanvas.addEventListener("webglcontextlost", (e) => {
    e.preventDefault()
    if (layarMuat.classList.contains("gagal")) return
    const semua = layarMuat.classList.contains("done") ? jatuh("mesin grafis berhenti") : cobaLagi()
    if (!semua) return
    const turun: Record<MutuId, MutuId> = { ultra: "tinggi", tinggi: "seimbang", seimbang: "hemat", hemat: "hemat" }
    simpanMutu(turun[idMutu])
    gagal("Kartu grafis berhenti", "Kualitasnya sudah diturunkan satu tingkat. Muat ulang halaman untuk mencoba lagi.", ringkasJejak(semua))
  })

  const dunia: Dunia = await bangunDunia(kanvas, mutu[idMutu], campus.buildings, q, maju, mati ? 2 : perangkatRingkas() ? 1 : 0), m = dunia.mesin
  const tinggi = (b: Building) => m.puncak.get(b.id) ?? b.top
  const kam = new Kamera(m.cam, m.medan, dunia.tabrak, campus.buildings, tinggi), sorot = new Sorot(m.gl, m.medan), label = new Label($("#label"), campus.buildings, m.medan, tinggi), lentur = new Lentur()
  kam.tenang = matchMedia("(prefers-reduced-motion: reduce)").matches
  // the best quality draws every picture whole, as long as the graphics card keeps up
  const selalu = (m.sela = idMutu !== "ultra" && q.get("sela") !== "0")
  let cara: Cara = "peta", terpilih: Building | null = null, pakaiNama = q.get("label") !== "0", pakaiLentur = !q.has("tetap"), graf: WalkGraph | null = null

  // ---------------------------------------------------------------- moods
  const tombolSuasana = [...akar.querySelectorAll<HTMLButtonElement>("[data-suasana]")]
  function gantiSuasana(s: Suasana) {
    m.suasana(s)
    for (const b of tombolSuasana) b.setAttribute("aria-pressed", String(b.dataset["suasana"] === s))
    document.body.dataset["suasana"] = s
    document.querySelector<HTMLMetaElement>("meta[name=theme-color]")!.content = s === "malam" ? "#111a2e" : "#f1f4f3"
  }
  for (const b of tombolSuasana) b.onclick = () => { const s = b.dataset["suasana"] ?? null; if (adaSuasana(s)) gantiSuasana(s) }

  // ---------------------------------------------------------------- the chosen building
  const info = $("#info")
  function pilih(b: Building | null, terbang = false) {
    terpilih = b
    sorot.pilih(b, b ? m.kulit.get(b.id) : undefined, b ? tinggi(b) : 0)
    info.hidden = b === null
    document.body.classList.toggle("ada-info", b !== null)
    if (!b) return
    info.innerHTML = isiInfo(b, tinggi(b))
    if (terbang && kam.mode === "peta") dekatiGedung(b)
  }
  function dekatiGedung(b: Building) {
    const jarak = Math.max(62, Math.min(430, Math.max(b.rect.length * 1.95, tinggi(b) * 3.6))), arah = kam.kini.arah, a = (arah * Math.PI) / 180, k = (2 * jarak * Math.tan((FOV_PETA * Math.PI) / 360)) / innerHeight
    // centre it in what the panel leaves free
    const lebar = innerWidth > 720 ? 187 * k : 0, turun = innerWidth > 720 ? 0 : innerHeight * 0.17 * k * 1.6
    kam.terbang({ x: b.centre[0] - Math.cos(a) * lebar - Math.sin(a) * turun, y: b.centre[1] + Math.sin(a) * lebar - Math.cos(a) * turun, jarak, sudut: Math.max(24, Math.min(46, kam.kini.sudut)) })
  }
  info.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target : null, id = (s: string) => campus.byId.get(Number(t?.closest<HTMLElement>(`[data-${s}]`)?.dataset[s]))
    if (t?.closest("[data-tutup-info]")) return pilih(null)
    const ke = id("ke"), lihat = id("lihat")
    if (ke) jalanKe(ke)
    else if (lihat) { gantiCara("peta"); dekatiGedung(lihat) }
  })

  // ---------------------------------------------------------------- map, walk, tour
  const masukan = new Masukan(kanvas, kam, {
    klik: (nx, ny) => pilih(kam.tunjuk(nx, ny, kam.mode === "jalan" ? 260 : 6000))
  })
  const stik = new Stik()
  const tombolCara = [...akar.querySelectorAll<HTMLButtonElement>("[data-cara]")], kotakTur = $("#tur"), garisTur = kotakTur.querySelector("i")!
  const tombolJeda = $("#tur-jeda"), tombolSuara = $("#tur-suara")
  tombolSuara.hidden = !BERSUARA
  const pemandu = new Pemandu(() => {
    const isi = (b: HTMLElement, v: boolean, ya: string, tidak: string) => { b.setAttribute("aria-pressed", String(v)); b.title = v ? ya : tidak; b.setAttribute("aria-label", b.title) }
    isi(tombolJeda, pemandu.jeda, "Lanjutkan", "Jeda")
    isi(tombolSuara, pemandu.bisu, "Nyalakan suara", "Matikan suara")
  })
  /** Selama tur, kendalinya hilang sesudah penunjuk diam sebentar. */
  let jamSepi = 0
  function bangunkan() {
    clearTimeout(jamSepi)
    document.body.classList.remove("sepi")
    if (cara === "tur") jamSepi = window.setTimeout(() => { if (cara === "tur" && !pemandu.jeda && !pemandu.ditolak && !kotakTur.matches(":focus-within:has(:focus-visible)")) document.body.classList.add("sepi") }, 2600)
  }
  for (const k of ["pointermove", "pointerdown", "keydown"] as const) addEventListener(k, () => {
    if (cara !== "tur") return
    // a browser that refused the voice allows it once the page has been touched
    if (k !== "pointermove" && pemandu.ditolak) pemandu.bisukan(false)
    bangunkan()
  })
  let jedaSembunyi = false
  document.addEventListener("visibilitychange", () => {
    if (cara !== "tur") return
    if (document.hidden) { if (!pemandu.jeda) { jedaSembunyi = true; pemandu.jedakan(true) } } else if (jedaSembunyi) { jedaSembunyi = false; pemandu.jedakan(false) }
  })
  function gantiCara(c: Cara) {
    if (c === cara) return
    masukan.lepaskan()
    if (cara === "jalan" && c !== "tur") kam.berhentiJalan()
    if (cara === "tur") { pemandu.usai(); kam.akhiriDrone() }
    cara = c
    document.body.dataset["cara"] = c
    for (const b of tombolCara) b.setAttribute("aria-pressed", String(b.dataset["cara"] === c))
    kotakTur.hidden = c !== "tur"
    $("#depan").hidden = true
    if (c === "tur") { pilih(null); kam.mulaiDrone(); pemandu.mulai() }
    bangunkan()
    lega(false)
  }
  function mulaiJalan(x: number, y: number, arah: number, ke?: readonly [number, number]) {
    pilih(null)
    gantiCara("jalan")
    kam.mulaiJalan(x, y, arah, ke)
  }
  const dalamGedung = (x: number, y: number) => campus.buildings.some((b) => Math.abs(b.centre[0] - x) < 90 && Math.abs(b.centre[1] - y) < 90 && inside(x, y, b.footprint))
  function jalanDariPeta() {
    const { x, y, arah } = kam.kini
    if (x > KISI.x0 + 20 && x < KISI.x1 - 20 && y > KISI.y0 + 20 && y < KISI.y1 - 20 && !dalamGedung(x, y) && !["air", "lubang"].includes(m.tanah.lapisDi(x, y))) mulaiJalan(x, y, arah)
    else mulaiJalan(GERBANG.x, GERBANG.y, GERBANG.arah)
  }
  /** Berdiri di depan pintunya, menghadap gedung. */
  function jalanKe(b: Building) {
    graf ??= new WalkGraph(campus)
    const [cx, cy] = b.centre, [px, py] = graf.doors.get(b.id)?.at ?? [cx, cy - b.rect.width / 2], l = Math.hypot(px - cx, py - cy) || 1, ux = (px - cx) / l, uy = (py - cy) / l
    let x = px + ux * 13, y = py + uy * 13
    for (let i = 0; i < 24 && (dalamGedung(x, y) || ["air", "lubang"].includes(m.tanah.lapisDi(x, y))); i++) { x += ux * 2; y += uy * 2 }
    mulaiJalan(x, y, 0, [cx, cy])
  }
  for (const b of tombolCara) b.onclick = () => {
    const c = b.dataset["cara"]
    if (c === "jalan") { if (cara !== "jalan") jalanDariPeta() } else if (c === "peta" || c === "tur") gantiCara(c)
    kanvas.focus({ preventScroll: true })
  }
  tombolJeda.onclick = () => pemandu.jedakan(!pemandu.jeda)
  tombolSuara.onclick = () => pemandu.bisukan(!pemandu.bisu)
  $("#tur-usai").onclick = () => gantiCara("peta")

  // ---------------------------------------------------------------- camera buttons
  $("#dekat").onclick = () => { masukan.lepaskan(); kam.perbesar(1.5) }
  $("#jauh").onclick = () => { masukan.lepaskan(); kam.perbesar(1 / 1.5) }
  $("#kompas").onclick = () => { if (kam.mode === "jalan") kam.badan.arahTuju = Math.round(kam.badan.arah / 360) * 360; else kam.terbang({ arah: 0 }, 0.6) }
  const tegak = $("#tegak")
  tegak.onclick = () => kam.terbang({ sudut: kam.tuju.sudut > 75 ? 34 : 89 }, 0.8)
  const tombolNama = $("#nama"), aturNama = $<HTMLInputElement>("#atur-nama")
  function gantiNama(v: boolean) { pakaiNama = v; tombolNama.setAttribute("aria-pressed", String(v)); aturNama.checked = v }
  tombolNama.onclick = () => gantiNama(!pakaiNama)
  aturNama.onchange = () => gantiNama(aturNama.checked)
  gantiNama(pakaiNama)
  const keAwal = () => { pilih(null); gantiCara("peta"); kam.terbang(AWAL) }
  $("#awal").onclick = keAwal

  $("#loncat").addEventListener("pointerdown", (e) => { e.preventDefault(); kam.loncat() })
  $("#loncat").onclick = (e) => { if (e.detail === 0) kam.loncat() }
  const tuas = $("#tuas"), bonggol = tuas.querySelector<HTMLElement>("i")!
  let jariTuas = -1
  const gerakTuas = (e: PointerEvent) => {
    const r = tuas.getBoundingClientRect(), R = r.width / 2
    let dx = e.clientX - r.left - R, dy = e.clientY - r.top - R
    const l = Math.hypot(dx, dy)
    if (l > R) { dx *= R / l; dy *= R / l }
    bonggol.style.transform = `translate(${dx}px, ${dy}px)`
    masukan.tuas.x = dx / R; masukan.tuas.y = -dy / R
  }
  tuas.addEventListener("pointerdown", (e) => { jariTuas = e.pointerId; tuas.setPointerCapture(e.pointerId); gerakTuas(e) })
  tuas.addEventListener("pointermove", (e) => { if (e.pointerId === jariTuas) gerakTuas(e) })
  const lepasTuas = () => { jariTuas = -1; bonggol.style.transform = ""; masukan.tuas.x = masukan.tuas.y = 0 }
  tuas.addEventListener("pointerup", lepasTuas); tuas.addEventListener("pointercancel", lepasTuas)

  // ---------------------------------------------------------------- search
  const cari = $<HTMLInputElement>("#cari"), hasil = $("#hasil"), kotakHasil = $("#kotak-hasil"), bernama = campus.buildings.filter((b) => b.name).sort((a, b) => Number(b.campus) - Number(a.campus))
  /** Sebutan sehari-hari yang tidak tertulis di peta. */
  const panggilan: ReadonlyArray<readonly [RegExp, string]> = [
    [/^Gedung Rektorat/, "rektorat kantor pusat lembur awi koloseum"], [/^Masjid Raya/, "mru bale aweuhan masjid agung"], [/^Masjid Ibnu Sina/, "ibnu sina masjid"], [/^Kandaga/, "perpustakaan pusat perpus grha kandaga"], [/Bale Santika/, "bale santika gor aula wisuda olahraga"],
    [/Kedokteran Gigi|FKG/, "fkg kedokteran gigi"], [/Kedokteran|FK Unpad/, "fk kedokteran"], [/MIPA/, "fmipa mipa sains"], [/Faperta/, "pertanian faperta"], [/FISIP|Fisip/, "sosial politik fisip"], [/Budaya|FIB/, "fib sastra budaya"], [/PSBJ|Jepang/, "bahasa jepang psbj"],
    [/FAPSI/, "psikologi fapsi"], [/Fikom/, "fikom komunikasi"], [/Keperawatan/, "fkep keperawatan"], [/FPIK/, "perikanan kelautan"], [/FTIP/, "teknologi industri pertanian"], [/FTG/, "teknik geologi"], [/FEB/, "ekonomi bisnis"], [/^PPBS/, "ilmu dasar tpb"], [/^Asrama/, "asrama bale padjadjaran kos"]
  ]
  /** Yang ditawarkan sebelum ada yang diketik. */
  const terkenal = [/^Gedung Rektorat/i, /^Masjid Raya/i, /^Kandaga/i, /^Hall Basket/i, /^Dekanat Fakultas Kedokteran$/i, /^Dekanat Fakultas MIPA/i].flatMap((r) => bernama.find((b) => r.test(b.label) || r.test(b.name)) ?? [])
  /** Yang bukan gedung: sebutannya, keterangannya, dan apa yang terjadi bila dipilih. */
  interface Tempat { readonly label: string; readonly sebutan: string; readonly ket: string; readonly buka: () => void }
  const tempat: ReadonlyArray<Tempat> = [
    { label: "Gerbang utama", sebutan: "tugu makalangan jalan masuk pintu api", ket: "Jalan kaki dari Tugu Makalangan", buka: () => mulaiJalan(GERBANG.x, GERBANG.y, GERBANG.arah) },
    { label: "Jembatan Cincin", sebutan: "viaduk cikuda rel kereta jembatan", ket: "Jalan kaki di atas jembatan tahun 1918", buka: () => mulaiJalan(606, 17.5, 218) },
    { label: "Kolam Rektorat", sebutan: "bundaran air mancur rektorat", ket: "Jalan kaki di muka rektorat", buka: () => mulaiJalan(-268, 451, 45) },
    { label: "Stadion Jati Padjadjaran", sebutan: "lapangan sepak bola lari jogging jati", ket: "Jalan kaki di lintasan lari", buka: () => mulaiJalan(362, -606, 3) }
  ]
  let temuan: ReadonlyArray<Building | Tempat> = [], ke = 0
  function cariGedung() {
    const kata = cari.value.trim().toLowerCase().split(/\s+/).filter(Boolean)
    // a whole word counts before the start of one, and that before a stretch inside; the kind of building comes last
    const nilai = (b: Building | Tempat) => {
      const n = ("buka" in b ? `${b.label} ${b.sebutan}` : `${b.label} ${b.name} ${panggilan.find(([r]) => r.test(b.name))?.[1] ?? ""}`).toLowerCase(), w = n.split(/[^\p{L}\p{N}]+/u), j = "buka" in b ? "" : kindLabel[b.kind].toLowerCase()
      return kata.reduce((s, k) => s + (w.includes(k) ? 0 : w.some((q) => q.startsWith(k)) ? 1 : n.includes(k) ? 2 : j.includes(k) ? 4 : Infinity), n.startsWith(kata[0]!) ? 0 : 0.5) + ("buka" in b || b.campus ? 0 : 1.5)
    }
    temuan = kata.length ? [...tempat, ...bernama].map((b) => [nilai(b), b] as const).filter(([n]) => n < Infinity).sort((a, b) => a[0] - b[0] || a[1].label.localeCompare(b[1].label, "id", { numeric: true })).slice(0, 9).map(([, b]) => b) : [...terkenal, ...tempat]
    ke = 0
    kotakHasil.hidden = false
    cari.setAttribute("aria-expanded", String(!kotakHasil.hidden))
    hasil.innerHTML = temuan.length ? temuan.map((b, i) => `<li role="option" data-i="${i}" aria-selected="${i === 0}">${escape(b.label)}<small>${escape("buka" in b ? b.ket : kindLabel[b.kind])}${"buka" in b || b.campus ? "" : ", di luar kampus"}</small></li>`).join("") : `<li class="kosong">Tidak ada gedung dengan nama itu. Coba kata yang lebih pendek.</li>`
  }
  function ambilTemuan(i: number) {
    const b = temuan[i]
    if (!b) return
    kotakHasil.hidden = true
    cari.value = ""
    cari.blur()
    if ("buka" in b) { b.buka(); kanvas.focus({ preventScroll: true }); return }
    gantiCara("peta")
    pilih(b, true)
  }
  cari.oninput = cariGedung
  cari.onfocus = cariGedung
  cari.onblur = () => setTimeout(() => { kotakHasil.hidden = true; cari.setAttribute("aria-expanded", "false") }, 150)
  cari.onkeydown = (e) => {
    if (e.key === "Enter") ambilTemuan(ke)
    else if (e.key === "Escape") { cari.value = ""; cari.blur() }
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      ke = Math.max(0, Math.min(temuan.length - 1, ke + (e.key === "ArrowDown" ? 1 : -1)))
      hasil.querySelectorAll("li").forEach((l, i) => l.setAttribute("aria-selected", String(i === ke)))
    }
  }
  hasil.addEventListener("pointerdown", (e) => { const i = (e.target instanceof Element ? e.target.closest<HTMLElement>("[data-i]") : null)?.dataset["i"]; if (i !== undefined) { e.preventDefault(); ambilTemuan(Number(i)) } })

  // ---------------------------------------------------------------- dialogs
  const dialog = { menu: $("#menu"), atur: $("#atur"), tentang: $("#tentang") }
  const lembarMenu = dialog.menu.querySelector<HTMLElement>(".lembar")!
  const terbuka = () => Object.values(dialog).some((d) => !d.hidden)
  let pembuka: HTMLElement | null = null, dariMenu = false
  function buka(d: keyof typeof dialog | null) {
    // a sheet opened from the menu gives the menu back when it closes
    if (d === null && dariMenu) d = "menu"
    dariMenu = d !== null && d !== "menu" && (dariMenu || !dialog.menu.hidden)
    masukan.lepaskan()
    bukaLainnya(false)
    if (d && !terbuka()) pembuka = document.activeElement instanceof HTMLElement && document.activeElement.matches("button:focus-visible") ? document.activeElement : null
    for (const [k, el] of Object.entries(dialog)) el.hidden = k !== d
    // the page behind an open sheet can be neither clicked nor reached with Tab
    for (const el of akar.children) if (el instanceof HTMLElement && !el.classList.contains("dialog")) el.inert = d !== null
    document.body.classList.toggle("ada-menu", d === "menu")
    lega(false)
    if (d) dialog[d].querySelector<HTMLElement>(".lembar")!.focus({ preventScroll: true })
    else (pembuka?.isConnected && pembuka.offsetParent !== null ? pembuka : kanvas).focus({ preventScroll: true })
  }
  const tombolLainnya = $("#lainnya"), daftarAlat = $("#alat")
  function bukaLainnya(v: boolean) { daftarAlat.classList.toggle("buka", v); tombolLainnya.setAttribute("aria-expanded", String(v)) }
  tombolLainnya.onclick = () => bukaLainnya(!daftarAlat.classList.contains("buka"))
  addEventListener("pointerdown", (e) => { if (e.target instanceof Element && !e.target.closest("#alat, #lainnya")) bukaLainnya(false) })
  daftarAlat.addEventListener("click", () => bukaLainnya(false))
  akar.addEventListener("click", (e) => {
    const t = e.target instanceof Element ? e.target : null, data = (k: string) => t?.closest<HTMLElement>(`[data-${k}]`)?.dataset[k]
    if (t?.classList.contains("dialog") || t?.closest("[data-tutup]")) return buka(null)
    const b = data("buka"), mulaiDari = data("mulai"), g = data("gedung")
    if (b === "tentang" || b === "atur") return buka(b)
    if (g !== undefined) { dariMenu = false; buka(null); gantiCara("peta"); pilih(campus.byId.get(Number(g)) ?? null, true) }
    if (mulaiDari) {
      buka(null)
      // any of the three ways in opens the map across the whole screen; where that is not allowed it simply stays in its window
      if (document.fullscreenEnabled && !document.fullscreenElement) void document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(() => {})
      if (mulaiDari === "jalan") mulaiJalan(GERBANG.x, GERBANG.y, GERBANG.arah)
      else if (mulaiDari === "tur") gantiCara("tur")
      else { gantiCara("peta"); kam.terbang(AWAL, 2) }
    }
  })
  $("#buka-menu").onclick = () => { lembarMenu.classList.add("lagi"); dariMenu = false; buka("menu") }
  $("#buka-atur").onclick = () => buka("atur")
  /** Tombol-tombolnya menyingkir sendiri sesudah sekian ms tak dipakai; menggerakkan petanya tidak memanggilnya kembali. */
  const SINGKIR = 3000
  const tombolan = [...akar.querySelectorAll<HTMLElement>(".atas, .kanan, #cara")]
  let jamLega = 0
  function lega(v: boolean) {
    clearTimeout(jamLega)
    document.body.classList.toggle("lega", v)
    if (!v) { jamLega = window.setTimeout(menyingkir, SINGKIR); return }
    bukaLainnya(false)
    if (tombolan.some((e) => e.contains(document.activeElement))) kanvas.focus({ preventScroll: true })
  }
  function menyingkir() {
    // not while a sheet or a list is open, a word is being typed, a button is held down, or the keyboard is among them
    const dipakai = terbuka() || cara === "tur" || daftarAlat.classList.contains("buka") || document.activeElement === cari || tombolan.some((e) => e.matches(":active, :has(:focus-visible)"))
    lega(!dipakai)
  }
  for (const e of tombolan) for (const k of ["pointermove", "pointerdown", "click", "input", "keydown"] as const) e.addEventListener(k, () => lega(false))
  $("#munculkan").onclick = (e) => { lega(false); if (e.detail === 0) tombolCara.find((b) => b.getAttribute("aria-pressed") === "true")?.focus() }
  for (const r of akar.querySelectorAll<HTMLInputElement>("input[name=mutu]")) {
    r.checked = r.value === idMutu
    r.onchange = () => { simpanMutu(r.value as MutuId); const u = tautan(); u.searchParams.delete("kualitas"); location.replace(u) }
  }
  const aturLentur = $<HTMLInputElement>("#atur-lentur")
  aturLentur.checked = pakaiLentur
  aturLentur.onchange = () => { pakaiLentur = aturLentur.checked }
  const aturTouchpad = $<HTMLInputElement>("#atur-touchpad"), SIMPAN_TOUCHPAD = "peta.touchpad"
  try { masukan.touchpad = localStorage.getItem(SIMPAN_TOUCHPAD) !== "0" } catch { /* storage may be blocked */ }
  aturTouchpad.checked = masukan.touchpad
  aturTouchpad.onchange = () => {
    masukan.touchpad = aturTouchpad.checked
    try { localStorage.setItem(SIMPAN_TOUCHPAD, aturTouchpad.checked ? "1" : "0") } catch { /* it then holds for this visit */ }
  }
  const gl = m.gl.getContext(), nama = gl.getExtension("WEBGL_debug_renderer_info")
  $("#kartu").textContent = `Digambar oleh ${nama ? String(gl.getParameter(nama.UNMASKED_RENDERER_WEBGL)).replace(/^ANGLE \((.*)\)$/, "$1") : "WebGL 2"}`

  // ---------------------------------------------------------------- links, pictures, full screen
  /** Alamat halaman ini dengan pandangan yang sekarang. */
  function tautan(halaman = location.pathname): URL {
    const u = new URL(halaman, location.href), p = u.searchParams, taruh = (k: string, v: number, d: number) => p.set(k, String(Number(v.toFixed(d))))
    p.set("waktu", m.waktu)
    if (kam.mode === "jalan") { const b = kam.badan; p.set("mode", "jalan"); taruh("x", b.x, 1); taruh("y", b.y, 1); taruh("arah", ((b.arah % 360) + 360) % 360, 0) } else { const k = kam.tuju; taruh("x", k.x, 1); taruh("y", k.y, 1); taruh("jarak", k.jarak, 0); taruh("arah", ((k.arah % 360) + 360) % 360, 0); taruh("sudut", k.sudut, 0) }
    if (terpilih?.name) p.set("gedung", terpilih.name)
    return u
  }
  const kabar = $("#pesan")
  let jamKabar = 0
  function pesan(teks: string) {
    kabar.textContent = teks
    kabar.hidden = false
    clearTimeout(jamKabar)
    jamKabar = window.setTimeout(() => { kabar.hidden = true }, 2600)
  }
  $("#bagi").onclick = async () => {
    const u = tautan()
    history.replaceState(null, "", u)
    try { await navigator.clipboard.writeText(u.href); pesan("Tautan pandangan ini sudah disalin") } catch { pesan("Tautan pandangan ini ada di bilah alamat") }
  }
  let mintaFoto = false
  $("#foto").onclick = () => { mintaFoto = true }
  function simpanFoto() {
    kanvas.toBlob((mentah) => {
      if (!mentah) return
      // the credit travels inside the file, as a JPEG comment right after its first marker, and not on the picture
      const k = new TextEncoder().encode("Tinta Padjadjaran. Map data (c) OpenStreetMap contributors, ODbL: https://www.openstreetmap.org/copyright"), b = new Blob([mentah.slice(0, 2), Uint8Array.of(0xff, 0xfe, (k.length + 2) >> 8, (k.length + 2) & 255), k, mentah.slice(2)], { type: "image/jpeg" })
      const a = document.createElement("a")
      a.href = URL.createObjectURL(b); a.download = `tinta-padjadjaran-${m.waktu}.jpg`; a.click()
      setTimeout(() => URL.revokeObjectURL(a.href), 4000)
      pesan("Gambar disimpan")
    }, "image/jpeg", 0.93)
  }
  const penuh = $("#penuh")
  penuh.hidden = !document.fullscreenEnabled
  penuh.onclick = () => void (document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen()).catch(() => {})

  const ambilPintasan = pintasan({ jalan: "KeyV", jeda: "Space", suara: "KeyM", sembunyi: "KeyH", awal: "Home", cari: "/", pagi: "1", siang: "2", sore: "3", malam: "4" })
  addEventListener("keydown", (e) => {
    if (e.key !== "Escape" || e.repeat || e.target === cari) return
    if (daftarAlat.classList.contains("buka")) bukaLainnya(false)
    else if (terbuka()) buka(null)
    else if (cara === "tur") gantiCara("peta")
    else if (terpilih) pilih(null)
    else if (cara === "jalan") gantiCara("peta")
    else if (document.body.classList.contains("lega")) lega(false)
  })
  /** Tombol pintas, dibaca sekali tiap bingkai. */
  function bacaTombol() {
    const a = ambilPintasan()
    if (!a.size || terbuka()) return
    if (a.has("jalan")) { if (cara === "jalan") gantiCara("peta"); else jalanDariPeta() }
    if (cara === "tur" && a.has("jeda") && !kotakTur.contains(document.activeElement)) pemandu.jedakan(!pemandu.jeda)
    if (cara === "tur" && a.has("suara")) pemandu.bisukan(!pemandu.bisu)
    if (a.has("sembunyi") && cara !== "tur") lega(!document.body.classList.contains("lega"))
    if (a.has("awal")) keAwal()
    if (a.has("cari")) { lega(false); cari.focus(); if (document.activeElement !== cari) setTimeout(() => cari.focus(), 80) }
    for (const s of ["pagi", "siang", "sore", "malam"] as const) if (a.has(s)) gantiSuasana(s)
  }

  // ---------------------------------------------------------------- gamepad
  const URUT_CARA = ["peta", "jalan", "tur"] as const, URUT_WAKTU = ["pagi", "siang", "sore", "malam"] as const
  const bidik = $("#bidik")
  let jedaMenu = false
  addEventListener("gamepadconnected", () => { bangun(); pesan("Gamepad tersambung") })
  for (const k of ["pointermove", "pointerdown", "keydown"] as const) addEventListener(k, () => document.body.classList.remove("stik"), { passive: true })
  /** Lembar yang sedang terbuka, atau panel info: di sana tombol arah berpindah, dan A menekan. */
  const lembarKini = () => Object.values(dialog).find((d) => !d.hidden)?.querySelector<HTMLElement>(".lembar") ?? (info.hidden ? null : info)
  function bukaMenu() {
    lembarMenu.classList.add("lagi")
    dariMenu = false
    // the tour waits behind the menu, and goes on when it closes
    if (cara === "tur" && !pemandu.jeda) { jedaMenu = true; pemandu.jedakan(true) }
    buka("menu")
  }
  function tutupSemua() { dariMenu = false; buka(null) }
  function bacaStik(t: number) {
    stik.baca(t)
    if (jedaMenu && !terbuka()) { jedaMenu = false; if (cara === "tur") pemandu.jedakan(false) }
    if (!stik.hidup) return
    bangun(); bangunkan()
    document.body.classList.add("stik")
    const b = stik.baru, lembar = lembarKini()
    if (b.has("mulai")) return terbuka() ? tutupSemua() : bukaMenu()
    // with the info panel open the left stick still moves the map: only the cross of buttons walks through the panel
    if (lembar && stik.arah && (terbuka() || !(stik.kiriX || stik.kiriY))) {
      // text between two buttons is read first: the sheet scrolls until the next button comes into sight
      const ke = tetangga(lembar, stik.arah), isi = lembar.querySelector<HTMLElement>(".isi-lembar, .isi-info"), turun = stik.arah === "bawah" ? 1 : stik.arah === "atas" ? -1 : 0
      const k = isi?.getBoundingClientRect(), r = ke?.getBoundingClientRect(), jauh = isi && k && r && isi.contains(ke) && (turun > 0 ? r.top > k.bottom + 60 : r.bottom < k.top - 60)
      if (isi && turun && (!ke || jauh)) isi.scrollBy({ top: turun * 110, behavior: kam.tenang ? "auto" : "smooth" })
      else if (ke) { ke.focus({ preventScroll: true }); ke.scrollIntoView({ block: "nearest" }) }
    }
    const terfokus = lembar && document.activeElement instanceof HTMLElement && document.activeElement !== lembar && lembar.contains(document.activeElement) ? document.activeElement : null
    if (terbuka()) {
      if (b.has("a")) { if (terfokus) terfokus.click(); else if (!dialog.menu.hidden) lembarMenu.querySelector<HTMLElement>(".utama")?.click() }
      if (b.has("b")) buka(null)
      return
    }
    if (b.has("lb") || b.has("rb")) {
      const c = URUT_CARA[(URUT_CARA.indexOf(cara) + (b.has("rb") ? 1 : 2)) % 3]!
      if (c === "jalan") jalanDariPeta(); else gantiCara(c)
      kanvas.focus({ preventScroll: true })
      return
    }
    if (b.has("y")) gantiSuasana(URUT_WAKTU[(URUT_WAKTU.findIndex((s) => s === m.waktu) + 1) % 4]!)
    if (cara === "tur") {
      // a browser that wants the page touched first may refuse the voice; the button asks again
      if (b.has("a")) { if (pemandu.ditolak) pemandu.bisukan(false); else pemandu.jedakan(!pemandu.jeda) }
      if (b.has("x")) pemandu.bisukan(!pemandu.bisu)
      if (b.has("b")) gantiCara("peta")
      return
    }
    if (b.has("a") && terfokus) terfokus.click()
    else if (cara === "jalan" ? b.has("x") : b.has("a") || b.has("x")) { pilih(kam.tunjuk(0, 0, cara === "jalan" ? 260 : 6000)); kanvas.focus({ preventScroll: true }) } else if (b.has("a")) kam.loncat()
    if (b.has("b")) { if (terpilih) { pilih(null); kanvas.focus({ preventScroll: true }) } else if (cara === "jalan") gantiCara("peta") }
    if (b.has("r3")) $("#kompas").click()
    if (b.has("pilih")) keAwal()
  }

  // ---------------------------------------------------------------- where to begin
  const ukur = () => m.ukuran(innerWidth, innerHeight)
  addEventListener("resize", ukur)
  ukur()
  tandai("langit")
  gantiSuasana(adaSuasana(q.get("waktu")) ? (q.get("waktu") as Suasana) : "siang")
  const x = angka("x"), y = angka("y"), cocok = q.get("gedung")?.toLowerCase(), gedung = cocok ? bernama.find((b) => b.name.toLowerCase() === cocok) ?? bernama.find((b) => b.name.toLowerCase().includes(cocok)) : undefined
  if (q.get("mode") === "jalan") {
    if (gedung && x === undefined) jalanKe(gedung)
    else mulaiJalan(x ?? GERBANG.x, y ?? GERBANG.y, angka("arah") ?? GERBANG.arah)
  } else {
    if (gedung) pilih(gedung)
    if (x !== undefined && y !== undefined) kam.letakkan({ x, y, jarak: angka("jarak") ?? 240, arah: angka("arah") ?? 0, sudut: angka("sudut") ?? 34 })
    else if (gedung) dekatiGedung(gedung)
    if (q.get("mode") === "tur") gantiCara("tur")
  }
  if (!["x", "gedung", "mode", "cam"].some((k) => q.has(k)) && q.get("menu") !== "0") { kam.letakkan(PEMBUKA); buka("menu") }

  lega(false)

  // ---------------------------------------------------------------- the loop
  const jarum = $("#kompas i"), depan = $("#depan"), lalu = new Float64Array(6), arahKini = new Vector3()
  let t0 = performance.now(), n = 0, ms = 16, diDepan = ""
  function bergerak(): boolean {
    const c = m.cam, p = c.position
    c.getWorldDirection(arahKini)
    const s = [p.x, p.y, p.z, arahKini.x, arahKini.y, arahKini.z], skala = Math.max(1, kam.mode === "peta" ? kam.kini.jarak / 40 : 1)
    let beda = false
    s.forEach((v, i) => { if (Math.abs(v - lalu[i]!) > (i < 3 ? 0.004 * skala : 0.0002)) beda = true; lalu[i] = v })
    return beda
  }
  /** Kamera bergerak di bingkai ini, dan sudah berapa lama ia diam (detik). */
  let geraknya = true, diam = 0
  /**
   * Halaman yang tak disentuh lama tidur: angin reda, gambarnya sempat menjadi setajam-tajamnya, lalu tak ada lagi yang
   * digambar sampai penunjuk, papan ketik, atau isinya sendiri membangunkannya.
   */
  const LELAP = 12_000
  let sentuhan = performance.now(), tenang = 0
  const bangun = () => { sentuhan = performance.now() }
  for (const k of ["pointermove", "pointerdown", "pointerup", "wheel", "keydown", "resize", "focus"] as const) addEventListener(k, bangun, { passive: true })
  document.addEventListener("visibilitychange", bangun)
  /** Peta sedang berayun pelan di belakang menu: itu bukan tanda ada orangnya. */
  longgar.kini = () => m.longgar
  let berputar = false, ayun = 0, caraLalu: Cara = cara
  function langkah(dt: number) {
    bacaTombol()
    bacaStik(performance.now())
    berputar = false
    if (!terbuka()) masukan.langkah(dt, stik)
    else if (!dialog.menu.hidden && cara === "peta" && !kam.tenang && !kam.terbangKah) {
      // to and fro, so that the view that was chosen stays in the picture
      const d = 7 * (Math.sin((ayun + dt * m.hidup) * 0.12) - Math.sin(ayun * 0.12))
      berputar = true; ayun += dt * m.hidup; kam.tuju.arah += d; kam.kini.arah += d
    }
    if (cara === "tur") {
      kam.drone.t = pemandu.langkah(dt)
      garisTur.style.transform = `scaleX(${Math.min(1, pemandu.t / LAMA_TUR).toFixed(4)})`
      if (pemandu.t >= LAMA_TUR) gantiCara("peta")
    }
    kam.terapkan(dt)
    if (kam.mode !== "bebas") { m.fokus.copy(kam.fokus); m.jari = kam.jari; if (m.hutan) m.hutan.bersih = kam.bersih }
    const gerak = (geraknya = bergerak())
    const berganti = pakaiLentur && kam.mode !== "bebas" ? lentur.langkah(dt, gerak) : !pakaiLentur && (m.lentur !== 1 || m.daur !== 2) && !q.has("tetap")
    if (berganti || cara !== caraLalu) {
      const n = pakaiLentur ? lentur.nilai : 1
      caraLalu = cara
      // the tour answers to nobody's hand: its pictures may come a little later, in smaller and more even portions
      if (!q.has("tetap")) m.daur = cara === "tur" && (selalu || lentur.daur > 2) ? 4 : pakaiLentur ? lentur.daur : 2
      m.sela = selalu || (m.daur > 2 && q.get("sela") !== "0")
      if (n !== m.lentur) { m.lentur = n; ukur() }
    }
  }
  function perbaruiHalaman() {
    label.perbarui(m.tampak, innerWidth, innerHeight, kam.kini.jarak, terpilih, pakaiNama && kam.mode === "peta" && cara === "peta" && Boolean(dialog.menu.hidden))
    bidik.hidden = cara !== "peta" || terbuka() || !document.body.classList.contains("stik")
    jarum.style.transform = `rotate(${(-kam.arah).toFixed(1)}deg)`
    if (n % 15 === 0) {
      tegak.setAttribute("aria-pressed", String(kam.kini.sudut > 75))
      if (cara === "jalan") {
        const b = kam.tunjuk(0, 0, 130), teks = b && b !== terpilih ? shortName(b.label) : ""
        if (teks !== diDepan) { diDepan = teks; depan.textContent = teks; depan.hidden = !teks }
      } else diDepan = ""
    }
  }
  /** Irama layarnya sendiri (ms), dan detak terakhirnya. */
  let layar = 16.7, tl = 0
  const bingkai = (t: number) => {
    requestAnimationFrame(bingkai)
    if (t - tl > 3) layar = Math.min(t - tl, layar + 0.02)
    tl = t
    // some 60 pictures a second will do on a faster screen too, in even steps of its own beat; and with the camera at rest
    // only leaves stir: once the picture is complete, half that rate
    if (t - t0 < (diam > 0.7 ? 30 : (Math.max(1, Math.floor(17.5 / layar)) - 0.5) * layar)) return
    const dt = Math.min(0.1, (t - t0) / 1000), asli = (t - t0) / 1000
    t0 = t
    ms += (asli * 1000 - ms) * 0.05; n++
    langkah(dt)
    if (geraknya && !berputar) bangun()
    const lelap = t - sentuhan > (berputar ? 30_000 : LELAP)
    m.hidup = Math.max(0, Math.min(1, m.hidup + (lelap ? -dt / 2.5 : dt)))
    tenang = m.hidup === 0 ? tenang + 1 : 0
    if (tenang > 48) return
    diam = geraknya ? 0 : diam + dt
    if (mintaFoto) m.gambar(dt); else m.bingkai(dt, geraknya)
    sorot.gambar(m.tampak, dt, kam.mode === "peta")
    if (mintaFoto) { mintaFoto = false; simpanFoto() }
    perbaruiHalaman()
  }
  // the first frames compile the shaders: draw them behind the loading screen
  tandai("gambar pertama")
  langkah(0.016)
  if (m.ringkas) {
    await m.tuntas()
    await m.panaskan((nama, f) => { maju(0.97 + f * 0.03, "Menyalakan matahari"); tandai(`gambar ${nama}`) })
  } else m.gambar(0.016)
  langkah(0.016); m.gambar(0.016)
  maju(1, "Siap")
  requestAnimationFrame((t) => { t0 = t; bingkai(t + 16) })
  setTimeout(() => {
    layarMuat.classList.add("done")
  }, 420)
  // the full textures follow once the map is in use, unless the visitor asked to save data
  tandai("peta tampil")
  setTimeout(selesaiJejak, 60_000)
  const hematData = "connection" in navigator && (navigator.connection as { readonly saveData?: boolean } | undefined)?.saveData === true
  if (!hematData) setTimeout(() => { dunia.pertajam().then(() => { document.body.dataset["tajam"] = "ya"; bangun() }, (e: unknown) => console.warn("tekstur penuh tidak terunduh:", e)) }, 900)

  // ---------------------------------------------------------------- for checks and screenshots
  /** Kamera bebas di (x, y) setinggi t m dari tanah, memandang (kx, ky, kt); antarmukanya disembunyikan. */
  const lihat = (x: number, y: number, t: number, kx: number, ky: number, kt: number, fov = 60) => {
    const z = m.medan.tinggi(x, y), kz = m.medan.tinggi(kx, ky), ke = new Vector3(kx, kz + kt, -ky)
    kam.mode = "bebas"
    document.body.classList.add("polos")
    m.lentur = 1; ukur()
    if (m.hutan) m.hutan.bersih = 0
    m.cam.fov = fov; m.cam.near = 0.2; m.cam.updateProjectionMatrix()
    m.cam.position.set(x, z + t, -y)
    m.cam.lookAt(ke)
    m.cam.updateMatrixWorld()
    const d = m.cam.position.distanceTo(ke)
    m.fokus.copy(m.cam.position).lerp(ke, t < 8 ? Math.min(1, 14 / d) : 1)
    m.jari = t < 8 ? 26 : Math.max(26, d * 0.35)
  }
  const cam = q.get("cam")?.split(",").map(Number)
  if (cam) lihat(...(cam as [number, number, number, number, number, number]))
  Object.assign(window, {
    kampus: {
      mesin: m, kam, tabrak: dunia.tabrak, campus, lihat, suasana: gantiSuasana, pilih, gantiCara, mulaiJalan, jalanKe, pemandu, tautan,
      /** Lama satu bingkai (ms) tanpa menunggu layar: gambar beberapa kali lalu baca satu piksel. */
      ukur: (banyak = 24) => {
        const c = m.gl.getContext(), b = new Uint8Array(4), baca = () => c.readPixels(0, 0, 1, 1, c.RGBA, c.UNSIGNED_BYTE, b)
        for (let i = 0; i < 4; i++) m.gambar(0.016)
        baca()
        const t = performance.now()
        for (let i = 0; i < banyak; i++) m.gambar(0.016)
        baca()
        return Math.round(((performance.now() - t) / banyak) * 100) / 100
      },
      kePada: (t: number) => { pemandu.t = t },
      stats: () => ({ ms: Math.round(ms * 10) / 10, draw: m.gl.info.render.calls, tri: m.gl.info.render.triangles, bayang: m.bayang.hitung, lentur: m.lentur, bingkai: n })
    }
  })
}
mulai().catch((e: unknown) => {
  console.error(e)
  if (document.querySelector<HTMLCanvasElement>("#kanvas")?.getContext("webgl2")?.isContextLost()) {
    const semua = cobaLagi()
    if (semua) gagal("Mesin grafis peramban sedang mati", "Tutup perambannya sepenuhnya (geser dari daftar aplikasi), lalu buka lagi halaman ini.", ringkasJejak(semua))
    return
  }
  gagal("Gagal memuat kampus", "Sambungan terputus atau berkasnya tidak lengkap. Muat ulang halaman untuk mencoba lagi.")
})
