/**
 * Susun jalur drone (src/kampus/nyata/drone.ts, `TITIK`) dari titik-titik lintasan, lalu periksa jaraknya ke pohon, gedung
 * dan tanah. Pakai: node alat-unpad/jalur.mjs [tulis]
 */
import { readFileSync, writeFileSync } from "node:fs"
import { gunzipSync } from "node:zlib"
import { loadCampus } from "../src/kampus/campus.ts"
import { rapikanPohon } from "../src/kampus/nyata/halaman/index.ts"
import { Medan } from "../src/kampus/nyata/medan.ts"
import { Tanah } from "../src/kampus/nyata/tanah.ts"

const baca = (f) => readFileSync(new URL(`../public/nyata/${f}`, import.meta.url)), penuh = (f) => new Uint8Array(gunzipSync(baca(f))).buffer
const medan = new Medan(penuh("medan.bin")), z = (x, y) => medan.tinggi(x, y)
// seconds of the recording (public/nyata/narasi.mp3; word times in the narration notes), camera x y and height above the ground, target x y and height above the ground
const L = [
  [0, 300, -800, 95, 290, -560, 6], [8, 296, -742, 28, 292, -640, 8], [14, 289, -706, 15, 291, -648, 8], [19, 276, -676, 17, 262, -612, 9], [25, 263, -640, 26, 215, -578, 9],
  [31, 262, -605, 29, 205, -572, 10], [38, 286, -560, 37, 300, -470, 4], [44, 325, -515, 41, 400, -470, 5], [49, 392, -478, 38, 480, -450, 8], [56, 450, -405, 40, 555, -400, 10],
  [63, 520, -300, 42, 585, -120, 0], [70, 556, -190, 34, 588, -40, 8], [76, 550, -108, 30, 590, 0, 8], [82, 532, -48, 20, 588, -14, 6], [88, 528, 12, 21, 584, -4, 6],
  [95, 480, 64, 42, 500, -70, 6], [102, 405, 34, 52, 330, -100, 8], [109, 335, -60, 48, 225, -150, 8], [116, 285, -150, 46, 190, -250, 10], [123, 225, -190, 46, 110, -200, 8],
  [130, 170, -130, 46, 70, -70, 8], [137, 130, -40, 48, 70, 160, 8], [144, 100, 70, 52, 50, 280, 8], [151, 30, 150, 52, -60, 330, 8], [158, -70, 220, 50, -160, 420, 10],
  [165, -170, 310, 46, -190, 500, 10], [172, -235, 390, 32, -185, 530, 10], [178, -262, 446, 17, -175, 545, 11], [184, -242, 474, 16, -172, 549, 12], [191, -205, 470, 32, -169, 552, 10],
  [198, -120, 452, 58, -169, 552, 6], [206, -60, 520, 78, -169, 552, 4], [214, -90, 620, 92, -169, 540, 4], [222, -190, 660, 104, -120, 400, 4], [230, -290, 640, 120, 0, 120, 0],
  [238, -360, 600, 135, 60, -60, 0]
]
const MULAI = Number(process.env.MULAI ?? 0), S = 2, akhir = L.at(-1)[0], abs = L.map(([t, x, y, h, u, v, w]) => [t, x, y, z(x, y) + h, u, v, z(u, v) + w])
// monotone cubic (Fritsch and Carlson) through the waypoints, so it never overshoots a height
const lereng = [1, 2, 3, 4, 5, 6].map((e) => { const d = abs.slice(1).map((q, i) => (q[e] - abs[i][e]) / (q[0] - abs[i][0])); return abs.map((_, i) => { if (i === 0) return d[0] * 0.5; if (i === abs.length - 1) return 0; const a = d[i - 1], b = d[i]; return a * b <= 0 ? 0 : (2 * a * b) / (a + b) }) })
const di = (t) => { let i = 0; while (i < abs.length - 2 && abs[i + 1][0] < t) i++; const a = abs[i], b = abs[i + 1], h = b[0] - a[0], f = (t - a[0]) / h; return [1, 2, 3, 4, 5, 6].map((e, k) => (2 * f ** 3 - 3 * f * f + 1) * a[e] + (f ** 3 - 2 * f * f + f) * h * lereng[k][i] + (-2 * f ** 3 + 3 * f * f) * b[e] + (f ** 3 - f * f) * h * lereng[k][i + 1]) }
const titik = []; for (let t = 0; t <= akhir; t += S) titik.push(di(t).map((v) => Math.round(v * 100) / 100))
const berkas = new URL("../src/kampus/nyata/drone.ts", import.meta.url)
if (process.argv.includes("tulis")) {
  const baris = []; for (let i = 0; i < titik.length; i += 4) baris.push("  " + titik.slice(i, i + 4).map((q) => `[${q.join(", ")}]`).join(", "))
  writeFileSync(berkas, readFileSync(berkas, "utf8").replace(/(const TITIK: ReadonlyArray<Titik> = \[\n)[\s\S]*?(\n\])/, (_, a, b) => a + baris.join(",\n") + b))
}
const { Jalur, LAMA } = await import(`${berkas.href}?${Date.now()}`), j = new Jalur(), o = {}, gedung = loadCampus().buildings, pohon = rapikanPohon(new Tanah(penuh("tapak.bin"), medan), JSON.parse(baca("pohon.json").toString()), gedung)
const jenis = pohon.jenis; let gl = null, kabar = new Map()
const catat = (k, t, s) => { const v = kabar.get(k); if (v) v[1] = t; else kabar.set(k, [t, t, s]) }
for (let t = MULAI; t <= LAMA; t += 0.1) {
  const s = j.sikap(t, o), h = s.z - z(s.x, s.y), g = Math.atan2(s.ky - s.y, s.kx - s.x), v = j.laju(t)
  if (v > 28) catat("cepat", t, v.toFixed(0)); if (h < 2) catat("rendah", t, h.toFixed(1))
  if (gl !== null) { const p = Math.abs(Math.atan2(Math.sin(g - gl), Math.cos(g - gl))) / 0.1; if (p > 0.38) catat("putar", t, p.toFixed(2)) } gl = g
  for (const [x, y, R, H, e] of pohon.pohon) { const d = Math.hypot(x - s.x, y - s.y), dz = s.z - z(x, y); if (dz < H + 1 && (d < 1.3 || (d < R + 0.8 && dz > H * (/sawit|palem/.test(jenis[e]) ? 0.62 : 0.4)))) catat(`pohon ${jenis[e]} ${x.toFixed(0)},${y.toFixed(0)}`, t, `jarak ${d.toFixed(1)} dari ${R.toFixed(1)}, tinggi ${dz.toFixed(1)} dari ${H.toFixed(1)}`) }
  for (const b of gedung) if (b.footprint.some(([x, y]) => Math.hypot(x - s.x, y - s.y) < 9) && s.z < z(...b.centre) + b.top - b.base + 3) catat(`gedung ${b.name || b.id}`, t, `${h.toFixed(0)} m`)
}
console.log(`lama ${LAMA} s`); for (const [k, [a, b, s]] of kabar) console.log(`${a.toFixed(1)}–${b.toFixed(1)}`, k, s)
