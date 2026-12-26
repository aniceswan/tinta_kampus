/** Kerangka halaman peta realistis: bilah atas, kendali, panel info, dan dialog (gayanya di gaya.css). */
import { kindLabel, type Building, type Campus } from "../campus.ts"
import { campusStory, infoOf } from "../data/info.ts"
import { escape, fmt, generic, I, shortName, story } from "../panel.ts"
import { suasana, type Suasana } from "./langit.ts"
import { mutu } from "./mutu.ts"
import { BERSUARA } from "./tur.ts"

const ikon = (d: string) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`
const J = {
  pagi: ikon(`<path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 4v5M9.6 6.2L12 4l2.4 2.2M4.6 11l1.6 1.4M19.4 11l-1.6 1.4"/>`),
  siang: I.sun,
  sore: ikon(`<path d="M3 18h18M6.5 18a5.5 5.5 0 0 1 11 0M12 9V4M9.6 6.8L12 9l2.4-2.2M4.6 11l1.6 1.4M19.4 11l-1.6 1.4"/>`),
  malam: I.moon,
  tur: ikon(`<circle cx="12" cy="12" r="8.5"/><path d="M15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z"/>`),
  bagi: ikon(`<path d="M9.5 14.5l5-5M8.2 11.3l-2.4 2.4a3.4 3.4 0 0 0 4.8 4.8l2.4-2.4M15.8 12.7l2.4-2.4a3.4 3.4 0 0 0-4.8-4.8L11 7.9"/>`),
  foto: ikon(`<path d="M4 8h3.2L9 5.5h6L16.8 8H20v11H4z"/><circle cx="12" cy="13" r="3.4"/>`),
  loncat: ikon(`<path d="M12 15V4M7 9l5-5 5 5M5 20h14"/>`),
  munculkan: ikon(`<path d="M4 7h16M4 12h16M4 17h16"/>`),
  suara: ikon(`<path d="M4 9.500v5h3.500L12 18.500v-13L7.500 9.500z"/><path class="bunyi" d="M15.200 9.200a4 4 0 0 1 0 5.600M17.800 6.800a7.500 7.500 0 0 1 0 10.400"/><path class="bisu" d="M15.500 9.500l5 5M20.500 9.500l-5 5"/>`),
  jeda: ikon(`<path class="sela" d="M9 6v12M15 6v12"/><path class="putar" d="M8 5.5l10 6.5-10 6.5z"/>`),
  kode: ikon(`<path d="M8 7.500L3.500 12 8 16.500M16 7.500l4.500 4.500-4.500 4.500M13.500 5.500l-3 13"/>`),
  tambah: ikon(`<path d="M12 5.5v13M5.500 12h13"/>`),
  kurang: ikon(`<path d="M5.500 12h13"/>`),
  lainnya: ikon(`<path d="M5 12h.01M12 12h.01M19 12h.01" stroke-width="2.800"/>`)
}
/** Kode sumber peta ini. */
const REPO = "https://github.com/aniceswan/tinta_kampus"
const URUT_SUASANA = ["pagi", "siang", "sore", "malam"] as const satisfies ReadonlyArray<Suasana>

/** Ikon berpasangan dengan namanya: namanya tampil di daftar "Lainnya", dan dibacakan di tombol yang hanya bergambar. */
const alat = (id: string, gambar: string, nama: string) => `<button id="${id}" title="${nama}">${gambar}<span>${nama}</span></button>`
const pilihSuasana = `${URUT_SUASANA.map((s) => `<button data-suasana="${s}" aria-pressed="false" title="${suasana[s].nama}">${J[s]}<span>${suasana[s].nama}</span></button>`).join("")}`

/** Semua sumber cerita kampus dan gedung, tiap halaman sekali. */
function sumberCerita(c: Campus): string {
  const s = new Map([campusStory, ...c.buildings.flatMap((b) => infoOf(b) ?? [])].flatMap((i) => i.sources.map((q) => [q.url, q.title] as const)))
  return [...s].map(([u, t]) => `<a href="${escape(u)}" target="_blank" rel="noopener">${escape(t)}</a>`).join(", ")
}

export function kerangka(c: Campus, sentuh: boolean): string {
  return `
  <canvas id="kanvas" tabindex="0" aria-label="Peta 3D kampus Universitas Padjadjaran, Jatinangor. Seret untuk menggeser, klik kanan dan seret untuk memutar, gulir untuk memperbesar."></canvas>
  <div id="label" aria-hidden="true"></div>
  <header class="atas">
    <div class="cari">
      <label class="kertas">${I.search}<span class="sr">Cari gedung</span><input id="cari" type="search" placeholder="Cari gedung" autocomplete="off" spellcheck="false" enterkeyhint="search" role="combobox" aria-expanded="false" aria-controls="hasil"></label>
      <div class="kertas gulung" id="kotak-hasil" hidden><ul id="hasil" role="listbox" aria-label="Hasil pencarian"></ul></div>
    </div>
    <div class="kertas segmen suasana" role="group" aria-label="Suasana waktu">${pilihSuasana}</div>
    <button class="kertas" id="lainnya" aria-expanded="false" aria-controls="alat" title="Lainnya">${J.lainnya}<span class="sr">Lainnya</span></button>
    <div class="kertas" id="alat">
      ${alat("bagi", J.bagi, "Salin tautan")}
      ${alat("foto", J.foto, "Simpan gambar")}
      ${alat("penuh", I.full, "Layar penuh")}
      ${alat("buka-atur", I.gear, "Pengaturan")}
    </div>
  </header>
  <aside class="kertas gulung" id="info" aria-label="Keterangan gedung" hidden></aside>
  <div class="kanan">
    <button class="kertas kompas" id="kompas" title="Hadapkan ke utara" aria-label="Hadapkan ke utara"><i><svg viewBox="0 0 48 48" aria-hidden="true"><path d="M24 7l5 17H19z" fill="currentColor"/><path d="M24 41l5-17H19z" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linejoin="round"/><path d="M8 24h4M36 24h4" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></i></button>
    <nav class="kertas tumpuk hanya-peta" aria-label="Kendali kamera">
      <button id="dekat" title="Perbesar" aria-label="Perbesar">${J.tambah}</button>
      <button id="jauh" title="Perkecil" aria-label="Perkecil">${J.kurang}</button>
      <button id="tegak" title="Lihat tegak lurus dari atas" aria-label="Lihat tegak lurus dari atas" aria-pressed="false"><b>2D</b></button>
      <button id="nama" title="Nama gedung" aria-label="Nama gedung" aria-pressed="true">${I.tag}</button>
      <button id="awal" title="Pandangan awal" aria-label="Pandangan awal">${I.home}</button>
    </nav>
  </div>
  <div class="bawah">
    <p class="kertas" id="depan" hidden></p>
    <section class="kertas" id="tur" aria-label="Tur kampus" hidden>
      <button id="tur-jeda" title="Jeda" aria-label="Jeda" aria-pressed="false">${J.jeda}</button><button id="tur-suara" title="Matikan suara" aria-label="Matikan suara" aria-pressed="false">${J.suara}</button><button id="tur-usai" title="Akhiri tur" aria-label="Akhiri tur">${I.close}</button>
      <i></i>
    </section>
    <div class="kertas segmen" id="cara" role="group" aria-label="Cara melihat">
      <button data-cara="peta" aria-pressed="true">${I.map}<span>Peta</span></button>
      <button data-cara="jalan" aria-pressed="false">${I.walk}<span>Jalan kaki</span></button>
      <button data-cara="tur" aria-pressed="false">${J.tur}<span>Tur</span></button>
    </div>
  </div>
  <i id="bidik" aria-hidden="true" hidden></i>
  <div id="tuas" class="hanya-jalan" aria-label="Tuas jalan" ${sentuh ? "" : "hidden"}><i></i></div>
  <button class="kertas hanya-jalan" id="loncat" title="Loncat (Spasi)">${J.loncat}<span>Loncat</span></button>
  <p id="pesan" class="kertas" role="status" hidden></p>
  <button class="kertas" id="munculkan" title="Tampilkan menu" aria-label="Tampilkan menu">${J.munculkan}</button>
  <div class="dialog" id="menu" hidden>
    <div class="lembar menu" role="dialog" tabindex="-1" aria-modal="true" aria-labelledby="menu-judul">
      <div class="pojok"><a href="${REPO}" target="_blank" rel="noopener" title="Kode sumber di GitHub" aria-label="Kode sumber di GitHub">${J.kode}</a><button data-buka="atur" title="Pengaturan" aria-label="Pengaturan">${I.gear}</button><button class="tutup" data-tutup title="Tutup menu" aria-label="Tutup menu">${I.close}</button></div>
      <h1 id="menu-judul">Tinta Padjadjaran</h1>
      <div class="pilihan">
        <button class="utama" data-mulai="peta">${I.map}Jelajahi</button>
        <button data-mulai="jalan">${I.walk}Jalan kaki</button>
        <button data-mulai="tur">${J.tur}Tur drone</button>
      </div>
    </div>
  </div>
  <div class="dialog" id="atur" hidden>
    <div class="gulung lembar" role="dialog" tabindex="-1" aria-modal="true" aria-labelledby="atur-judul">
      <button class="tutup" data-tutup aria-label="Tutup">${I.close}</button>
      <div class="isi-lembar">
      <h2 id="atur-judul">Pengaturan</h2>
      <h3>Kualitas gambar</h3>
      <div class="mutu" role="radiogroup" aria-label="Kualitas gambar">${Object.values(mutu).map((m) => `<label><input type="radio" name="mutu" value="${m.id}"><span><b>${m.label}</b><small>${escape(m.note)}</small></span></label>`).join("")}</div>
      <p class="muted small">Mengganti kualitas memuat ulang halaman. Tempat dan pandanganmu tetap.</p>
      <h3>Tampilan</h3>
      <label class="sakelar"><input type="checkbox" id="atur-nama" checked><span>Nama gedung di peta</span></label>
      <label class="sakelar"><input type="checkbox" id="atur-lentur" checked><span>Jaga gerak tetap lancar dengan menurunkan resolusi sementara</span></label>
      <label class="sakelar"><input type="checkbox" id="atur-touchpad" checked><span>Dua jari di touchpad memiringkan dan memutar</span></label>
      <p class="muted small">Matikan kalau roda mouse malah memiringkan peta.</p>
      <p class="muted small" id="kartu"></p>
      <h3>Lainnya</h3>
      <p class="kaki"><button id="buka-menu">Menu utama</button><button data-buka="tentang">Tentang kampus</button><a href="${REPO}" target="_blank" rel="noopener">Kode sumber di GitHub</a></p>
      <details id="kredit"><summary>Kredit dan sumber data</summary>
      <ul class="bullets sumber">
        <li>Gedung, jalan dan batas kampus: © <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">kontributor OpenStreetMap</a> (ODbL); bangunan kota lewat OpenFreeMap.</li>
        <li>Letak pohon, warna atap dan ukuran halaman diukur dari citra satelit Esri, Maxar dan mitranya; citranya sendiri tidak dipakai sebagai gambar.</li>
        <li>Muka tanah: AWS Terrain Tiles (SRTM, NASA/USGS) dan Copernicus DEM GLO-30, © DLR e.V. 2010–2014 dan © Airbus Defence and Space GmbH 2014–2018, disediakan dalam program COPERNICUS oleh Uni Eropa dan ESA; hak cipta dilindungi.</li>
        <li>Rupa gedung dan halaman dicocokkan dengan foto di Wikimedia Commons, KartaView, Google Maps dan situs-situs fakultas; bentuknya dibuat ulang, fotonya tidak disertakan.</li>
        <li>Tekstur bahan: Poly Haven dan ambientCG (CC0). Huruf: Barlow, Poppins dan Liberation Serif (SIL OFL). Penggambar: three.js (MIT).</li>
        <li>Peta ini sumber terbuka (Apache-2.0): <a href="${REPO}" target="_blank" rel="noopener">kodenya di GitHub</a>. Berawal dari <a href="https://github.com/SandroMaglione/inkline-town" target="_blank" rel="noopener">Inkline Town</a> oleh Sandro Maglione.</li>
        <li>Benda kecil seperti kendaraan, bangku dan rambu ditempatkan menurut foto dan citra, tetapi tidak semuanya persis.</li>
        ${BERSUARA ? "<li>Suara tur: buatan komputer, dengan ElevenLabs (elevenlabs.io). Musik latarnya dibuat sendiri.</li>" : ""}
        <li>Cerita gedung: ${sumberCerita(c)}.</li>
      </ul>
      </details>
    </div></div>
  </div>
  <div class="dialog" id="tentang" hidden>
    <div class="gulung lembar lebar" role="dialog" tabindex="-1" aria-modal="true" aria-labelledby="tentang-judul">
      <button class="tutup" data-tutup aria-label="Tutup">${I.close}</button>
      <div class="isi-lembar">
      <h2 id="tentang-judul">Tentang kampus</h2>
      ${story(campusStory, true, false)}
      <h3>Gedung dengan cerita sendiri</h3>
      <ul class="keping">${c.buildings.filter((b) => infoOf(b)?.unggulan).map((b) => `<li><button data-gedung="${b.id}">${escape(shortName(b.label))}</button></li>`).join("")}</ul>
      <h3>Kendali</h3>
      <dl class="tombol">
        <div><dt>Mouse</dt><dd>seret: geser · klik kanan atau Ctrl + seret: putar dan miringkan · roda: perbesar · klik dua kali: mendekat</dd></div>
        <div><dt>Touchpad</dt><dd>dua jari ke atas atau bawah: miringkan · dua jari ke kiri atau kanan: putar · cubit: perbesar</dd></div>
        <div><dt>Keyboard</dt><dd>W A S D atau panah: geser · Q E: putar · R F: miringkan · + −: perbesar · 1–4: suasana · V: jalan kaki · H: tampilkan atau sembunyikan tombol · Home: pandangan awal</dd></div>
        <div><dt>Jalan kaki</dt><dd>W A S D: berjalan · seret atau panah kiri/kanan: menoleh · Spasi: loncat · roda atau cubit: perbesar pandangan · klik dua kali: kunci mouse · Esc: kembali</dd></div>
        <div><dt>Tur</dt><dd>spasi: jeda · M: suara · Esc: akhiri</dd></div>
        <div><dt>Layar sentuh</dt><dd>satu jari: geser · dua jari: cubit, putar, dan dorong ke atas atau bawah untuk memiringkan · saat berjalan: tuas di kiri, seret untuk menoleh</dd></div>
        <div><dt>Gamepad</dt><dd>stik kiri: maju dan mundur searah pandangan, geser ke samping, atau berjalan · stik kanan: menoleh, menengadah, menunduk · RT LT: naik, turun; saat berjalan memperbesar pandangan · LB RB: ganti Peta, Jalan kaki, Tur · Start: menu · A: info gedung di tengah layar, loncat saat berjalan, jeda saat tur · X: info gedung saat berjalan, suara saat tur · B: kembali · Y: ganti waktu · tekan stik kanan: hadap utara · Select: pandangan awal</dd></div>
      </dl>
    </div></div>
  </div>`
}

/** Denah tapak: garis luar gedung menurut utara peta, dengan batang skala. */
function denah(b: Building): string {
  const xs = b.footprint.map((p) => p[0]), ys = b.footprint.map((p) => p[1]), x0 = Math.min(...xs), y1 = Math.max(...ys), w = Math.max(...xs) - x0, h = y1 - Math.min(...ys)
  const k = Math.min(124 / w, 84 / h), batang = [100, 50, 20, 10, 5, 2].find((n) => n * k <= 62) ?? 1, a = (n: number) => n.toFixed(1)
  return `<svg class="denah" viewBox="0 0 168 116" role="img" aria-label="Denah tapak ${escape(b.label)}">
      <path class="tapak" d="M${b.footprint.map(([x, y]) => `${a(8 + (124 - w * k) / 2 + (x - x0) * k)} ${a(6 + (84 - h * k) / 2 + (y1 - y) * k)}`).join("L")}Z"/>
      <path class="skala" d="M8 101v5h${a(batang * k)}v-5"/><text x="${a(14 + batang * k)}" y="107">${batang} m</text>
      <path class="utara" d="M152 24V8M148 13l4-6 4 6"/><text x="152" y="37" text-anchor="middle">U</text>
    </svg>`
}

/** Isi panel sebuah gedung. */
export function isiInfo(b: Building, tinggi: number): string {
  const k = infoOf(b)
  return `
    <button class="tutup" data-tutup-info aria-label="Tutup">${I.close}</button>
    <div class="isi-info"><p class="jenis">${escape(kindLabel[b.kind])}${b.campus ? "" : ", di luar kampus"}</p>
    <h2>${escape(b.label)}</h2>
    <div class="tindakan"><button data-ke="${b.id}">${I.walk}<span>Jalan kaki ke sini</span></button><button data-lihat="${b.id}">${I.look}<span>Dekati</span></button></div>
    <div class="ukuran">${denah(b)}<dl class="facts">
      <div><dt>Lantai</dt><dd>${b.levels}</dd></div>
      <div><dt>Tinggi</dt><dd>± ${fmt(tinggi)} m</dd></div>
      <div><dt>Luas tapak</dt><dd>${fmt(b.area)} m²</dd></div>
    </dl></div>
    ${k ? story(k, true, false) : generic(b)}</div>`
}
