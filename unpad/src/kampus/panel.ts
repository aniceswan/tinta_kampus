/**
 * Potongan antarmuka yang dipakai peta tinta (main.ts) dan peta realistis (nyata/main.ts): ikon garis, lambang, dan
 * isi panel info gedung.
 */
import { kindLabel, type Building } from "./campus.ts"
import type { BuildingInfo } from "./data/info.ts"

export const fmt = (n: number, digits = 0) => n.toLocaleString("id-ID", { maximumFractionDigits: digits, minimumFractionDigits: digits })
export const escape = (s: string) => s.replace(/± (?=\d)/g, "±\u00a0").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!)

// Ikon garis tinta (24 × 24, goresan 1,6).
const icon = (path: string) => `<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round">${path}</svg>`
export const I = {
  map: icon(`<path d="M3 6l6-2 6 2 6-2v14l-6 2-6-2-6 2z"/><path d="M9 4v14M15 6v14"/>`),
  walk: icon(`<circle cx="13" cy="4.5" r="1.8"/><path d="M10 21l2.4-6.2L10 11l3-3 2.5 3.5H19M12.4 14.8L15 21M10 11l-3 2.5V17"/>`),
  book: icon(`<path d="M4 5.5C6.5 4 9.5 4 12 5.5 14.5 4 17.5 4 20 5.5V19c-2.5-1.4-5.5-1.4-8 0-2.5-1.4-5.5-1.4-8 0z"/><path d="M12 5.5V19"/>`),
  gear: icon(`<path d="M4 6h16M4 12h16M4 18h16"/><circle cx="9" cy="6" r="2" fill="currentColor"/><circle cx="15" cy="12" r="2" fill="currentColor"/><circle cx="10" cy="18" r="2" fill="currentColor"/>`),
  full: icon(`<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>`),
  menu: icon(`<path d="M4 7h16M4 12h16M4 17h16"/>`),
  search: icon(`<circle cx="10.5" cy="10.5" r="6"/><path d="M15 15l5 5"/>`),
  sun: icon(`<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.5M12 19v2.5M4.6 4.6l1.8 1.8M17.6 17.6l1.8 1.8M2.5 12H5M19 12h2.5M4.6 19.4l1.8-1.8M17.6 6.4l1.8-1.8"/>`),
  moon: icon(`<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>`),
  left: icon(`<path d="M9 7H5V3"/><path d="M5.6 7A8 8 0 1 1 4 12"/>`),
  right: icon(`<path d="M15 7h4V3"/><path d="M18.4 7A8 8 0 1 0 20 12"/>`),
  home: icon(`<path d="M4 11l8-6.5 8 6.5"/><path d="M6.5 9.5V20h11V9.5"/>`),
  tag: icon(`<path d="M3.5 12.5V4h8.5l8.5 8.5-8.5 8.5z"/><circle cx="8" cy="8.5" r="1.3"/>`),
  look: icon(`<path d="M2.5 12C5 7.5 8.3 5.5 12 5.5s7 2 9.5 6.5c-2.5 4.5-5.8 6.5-9.5 6.5S5 16.5 2.5 12z"/><circle cx="12" cy="12" r="3"/>`),
  close: icon(`<path d="M6 6l12 12M18 6L6 18"/>`)
}
/** Lambang: mata pena yang bahunya atap limas bergunungan, bentuk atap gedung-gedung kampus Unpad. */
export const emblem = `<svg class="emblem" viewBox="0 0 48 48" aria-hidden="true" fill="currentColor" fill-rule="evenodd"><path d="M24 2.500L29.200 10.500H33C35.500 15 39.500 18 45.500 19.500L37.500 21.800C36.800 31 28.500 37 24.900 44.500V28.500A2.700 2.700 0 1 0 23.100 28.500V44.500C19.500 37 11.200 31 10.500 21.800L2.500 19.500C8.500 18 12.500 15 15 10.500H18.800Z"/></svg>`

/** Nama gedung yang dipendekkan untuk label. */
export function shortName(name: string) {
  const n = name.replace(/,.*$/, "").replace(/ \([^)]*\)$/, "")
  return n.length > 40 ? `${n.slice(0, 40).replace(/\s+\S*$/, "")}…` : n
}

const host = (url: string) => {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return url
  }
}
export function story(i: BuildingInfo, open: boolean, sumber = true) {
  return `<details class="story" ${open ? "open" : ""}>
    <summary>${I.book}<span>Sejarah dan fungsi</span></summary>
    <dl class="facts">
      ${i.official ? `<div class="wide"><dt>Nama</dt><dd>${escape(i.official)}</dd></div>` : ""}
      ${i.built ? `<div class="wide"><dt>Dibangun</dt><dd>${escape(i.built)}</dd></div>` : ""}
      ${i.architect ? `<div class="wide"><dt>Arsitek</dt><dd>${escape(i.architect)}</dd></div>` : ""}
      <div class="wide"><dt>Fungsi</dt><dd>${escape(i.use)}</dd></div>
    </dl>
    ${i.history.map((h) => `<p>${escape(h)}</p>`).join("")}
    ${i.facts?.length ? `<ul class="bullets">${i.facts.map((f) => `<li>${escape(f)}</li>`).join("")}</ul>` : ""}
    ${sumber ? `<p class="sources">Sumber: ${i.sources.map((s, k) => `<a href="${escape(s.url)}" target="_blank" rel="noopener" title="${escape(s.title)}">[${k + 1}] ${escape(host(s.url))}</a>`).join(" ")}</p>` : ""}
  </details>`
}
/** Keterangan umum untuk gedung tanpa catatan sejarah. */
export function generic(b: Building) {
  const what = kindLabel[b.kind].toLowerCase()
  if (!b.name) return `<p class="muted">Bangunan ${what} tanpa nama di OpenStreetMap${b.campus ? ", di dalam kampus" : ", di sekitar kampus"}. Bentuk dan tingginya dari data peta.</p>`
  return `<p class="muted">Bangunan ${what} ${b.campus ? "di dalam" : "di sekitar"} kampus. Letak dan ukurannya dari data peta.</p>`
}
