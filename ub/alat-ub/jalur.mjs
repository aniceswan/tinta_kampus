/**
 * Susun jalur drone (src/kampus/nyata/drone.ts, `TITIK`) dari titik-titik lintasan, lalu periksa jaraknya ke pohon, gedung
 * dan tanah. Pakai: node alat-ub/jalur.mjs [tulis]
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
  [0, -128, -680, 140, -90, -330, 8], [7.5, -118, -590, 66, -120, -470, 8], [13, -119, -541, 31, -122.6, -489, 7], [20, -124.5, -511, 11.5, -123.4, -489, 6.5], [27, -131.6, -490, 5, -128.5, -448, 4.6], [33, -132.6, -464, 3.2, -130.5, -425, 3.6],
  [38, -131.4, -437, 2.9, -126, -390, 3.4], [44, -127.6, -397, 3, -118, -347, 4], [48.5, -122.6, -364, 3.1, -98, -346, 4], [52, -110, -351.6, 3.3, -62, -358.5, 5], [55.5, -84, -355.2, 3.7, -12, -370, 11], [59.5, -52, -359.6, 4.6, 0, -372, 14],
  [64, -34, -361.5, 6.2, 2, -375, 14], [69, -28, -382, 9.5, 2, -379, 14.5], [74.5, -24, -405, 15, 9, -391, 16], [79.5, -2, -432, 22, 10, -398, 18], [85, 30, -440, 27, 40, -404, 19], [92, 40, -426, 36, 34, -380, 24],
  [97.5, 14, -408, 47, -20, -330, 16], [101.8, -26, -372, 47, -54, -270, 8], [105.6, -50, -318, 41, -50, -215, 6], [109.2, -52, -262, 32, -24, -140, 6], [112.6, -37, -200, 21, -6, -84, 9], [116.4, -23, -136, 15.5, -5.2, -78.3, 9.5],
  [118.4, -20.5, -120, 12.6, -5.2, -78.3, 9], [120.9, -13.5, -105, 8.8, -5.2, -78.3, 8.5], [124.6, 7, -95.5, 6.6, -5.2, -78.3, 9], [128, 15.5, -74, 8.4, -5.2, -78.3, 10.5], [131, 4, -57.6, 10.8, -7, -78.3, 11.5], [133.6, -17, -60.5, 11, -40, -66, 9],
  [136, -36, -67.5, 9.6, -104, -62, 7], [138.4, -60, -66, 7.2, -108, -61, 4.5], [141.4, -76, -68.5, 7, -112, -58, 6], [144.6, -88, -76, 9, -140, -52, 15], [148, -102, -80, 17, -152, -48, 24], [152, -107, -56, 32, -120, 0, 17],
  [156, -96, -26, 47, -84, 20, 30], [160, -66, -20, 60, -46, 14, 52], [164.5, -30, -22, 64, -44, 12, 56], [169, 8, -22, 60, 20, 10, 36], [173.5, 56, -30, 52, 132, 16, 34], [177.5, 92, -27, 47, 138, 18, 40],
  [181, 117, -6, 46, 136, 50, 42], [184.5, 115, 34, 53, 96, 130, 34], [188.5, 92, 88, 68, 30, 220, 24], [192.5, 62, 140, 75, -40, 300, 18], [196.5, 28, 192, 80, -110, 310, 34], [200.5, -14, 240, 88, -190, 326, 62], [205, -74, 280, 101, -262, 300, 78],
  [210, -148, 298, 121, -286, 160, 84], [215.5, -226, 290, 144, -214, 92, 74], [221, -292, 268, 163, -140, 84, 62], [228, -338, 246, 176, -126, 52, 60]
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
