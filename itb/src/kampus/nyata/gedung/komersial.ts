/**
 * Balai di samping Aula Timur, dekat gerbang selatan: ATM Center yang menghadap Boulevard dan kantin KKP di belakangnya.
 * Tapaknya berbentuk L di sekeliling halaman rumput; atapnya dua pelana rendah dari lembaran toska yang sudah kusam, tiap
 * lembar ketiga tembus cahaya, di atas rangka baja ringan.
 *
 * Garis atap, modul lembarannya dan kanopi catur di ujung selatan diukur dari ortofoto 2016/17. Isinya (bilik ATM, kios,
 * meja makan) tertutup atap dan pohon di semua gambar: disusun menurut keterangan ITB bahwa kantin KKP bersebelahan dengan
 * ATM Center tepat di dalam gerbang utama. Papan namanya tanpa merek bank. Serambi di sisi utaranya menurut foto Gedung LFM.
 */
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import { tulis } from "../huruf.ts"
import type { V3 } from "../jaring.ts"
import { mejaMakan } from "./barat.ts"
import { B, betonAbu, type Cat, type Tukang } from "./tukang.ts"

const cat = (w: number, k = 0.3, b: number = B.polos, r = 1, m = 0): Cat => ({ b, w, k, r, m })
/** Tepi atap sayap utara (x0…x1, y0…y1) dan sayap barat, bubungan masing-masing, tinggi teritis dan bubungan. */
const N = { x0: 13, x1: 52.3, y0: -103.4, y1: -87.3 } as const, S = { x0: 13.2, x1: 28.3, y0: -126.2 } as const
const YB = (N.y0 + N.y1) / 2, XB = (S.x0 + S.x1) / 2, W = XB - S.x0, H = YB - N.y0, Z0 = 3, Z1 = 3.4
/** Atap besar berhenti di atas deretan tiang serambi utara; di bawahnya selembar atap rendah sampai ke tepi lantai. */
const NU = -88.6
const BAJA = cat(0xd3d6d3, 0.4, B.polos, 0.7, 0.1), GORDING = cat(0x9aa09f, 0.5, B.polos, 0.8, 0.2), LANTAI = cat(0xb4ab9a, 0.5, B.keramik, 0.85), DINDING = cat(0xe2ddcc, 0.55, B.plester)
/** Toska yang sudah kusam: tiap lembar menua sendiri-sendiri, makin cokelat ke arah talang tempat daun dan debu mengendap. */
const TOSKA = [0x54736c, 0x5e7c74, 0x4b6861, 0x668079, 0x596f66, 0x62756b] as const, DEBU = 0x5c5140

export function balaiKomersial(t: Tukang) {
  const a = seeded(2978), j = t.kulit, r = t.rinci, pilih = <T>(w: ReadonlyArray<T>): T => w[Math.floor(a() * w.length)]!
  const awal = () => t.di(0, 0, 0, 0)
  awal()
  // the hall's own floor: one step above the yard, tiles worn pale along the ways
  t.pelat([[S.x0, S.y0], [S.x1, S.y0], [S.x1, N.y0], [N.x1, N.y0], [N.x1, N.y1], [N.x0, N.y1], [N.x0, N.y0], [S.x0, N.y0]], -0.45, 0, LANTAI, cat(0x9a9588, 0.75, B.beton), null)

  // ------------------------------------------------ the roof: sheets a metre wide, every third one clear
  const lembar = (p: ReadonlyArray<V3>, i: number) => {
    const terang = i % 3 === 1, balik = (d: number): Array<V3> => p.map(([x, y, z]): V3 => [x, y, z - d]).reverse()
    if (terang) { t.bening.bidang(p, { b: 0, w: 0x8fc4ba, k: 0.5 }); return }
    const w = pilih(TOSKA), f = 0.12 + a() * 0.22, k = 0.6 + a() * 0.3, N = 4, di = (t: number, s: 0 | 1): V3 => { const [u, v] = s ? [p[1]!, p[2]!] : [p[0]!, p[3] ?? p[2]!]; return [u[0] + (v[0] - u[0]) * t, u[1] + (v[1] - u[1]) * t, u[2] + (v[2] - u[2]) * t] }
    const redup = (i: number) => { const t = i / N, e = Math.min(0.85, f + 0.5 * (1 - t) ** 3 + 0.1 * t ** 6); return [16, 8, 0].reduce((s, b) => s | (Math.round(((w >> b) & 255) * (1 - e) + ((DEBU >> b) & 255) * e) << b), 0) }
    j.kisi(Array.from({ length: N + 1 }, (_, i) => [di(i / N, 0), di(i / N, 1)]), (i) => cat(redup(i), k, B.spandek, 0.95)); j.bidang(balik(0.02), cat(0x9db8b1, 0.4, B.spandek, 0.95))
  }
  const naikS = (x: number): number => Z1 - ((Z1 - Z0) * Math.abs(x - XB)) / W, naikU = (y: number): number => Z1 - ((Z1 - Z0) * Math.abs(y - YB)) / H
  /** Garis lembah: ordinat tempat kedua atap bertemu, dan absisnya dari bubungan sayap barat. */
  const lembahY = (x: number) => (Math.abs(x - XB) >= W ? N.y0 : N.y0 + H * (1 - Math.abs(x - XB) / W)), lembahX = (y: number) => (y <= N.y0 ? W : W * (1 - (y - N.y0) / H))
  const nu = 38, su = (N.x1 - N.x0) / nu
  for (let i = 0; i < nu; i++) {
    const p = N.x0 + i * su, q = p + su, yp = lembahY(p), yq = lembahY(q)
    if (Math.min(YB - yp, YB - yq) > 0.02 || Math.max(YB - yp, YB - yq) > 0.4) lembar([[p, yp, naikU(yp)], [q, yq, naikU(yq)], [q, YB, Z1], [p, YB, Z1]], i)
    lembar([[q, NU, naikU(NU)], [p, NU, naikU(NU)], [p, YB, Z1], [q, YB, Z1]], i + 1)
  }
  const ns = 30, ss = (YB - S.y0) / ns
  for (let i = 0; i < ns; i++) {
    const p = S.y0 + i * ss, q = p + ss, op = lembahX(p), oq = lembahX(q)
    if (oq < 0.05 && op < 0.3) continue
    lembar([[XB + op, p, naikS(XB + op)], [XB + oq, q, naikS(XB + oq)], [XB, q, Z1], [XB, p, Z1]], i); lembar([[XB - oq, q, naikS(XB - oq)], [XB - op, p, naikS(XB - op)], [XB, p, Z1], [XB, q, Z1]], i + 2)
  }
  // ridge caps, gutters along the eaves, and the leaves that gather in the valleys
  const bubung = cat(0x7f9f99, 0.6, B.polos, 0.8)
  j.balok([N.x0 - 0.05, YB, Z1 + 0.02], [N.x1 + 0.05, YB, Z1 + 0.02], 0.36, 0.05, bubung); j.balok([XB, S.y0 - 0.05, Z1 + 0.03], [XB, YB, Z1 + 0.03], 0.36, 0.05, bubung)
  const talang = cat(0xb9bdb9, 0.6, B.polos, 0.75, 0.1)
  j.balok([S.x1 + 0.06, S.y0, Z0 - 0.06], [S.x1 + 0.06, N.y0 - 0.1, Z0 - 0.06], 0.14, 0.13, talang); j.balok([S.x1 + 0.1, N.y0 - 0.06, Z0 - 0.06], [N.x1, N.y0 - 0.06, Z0 - 0.06], 0.14, 0.13, talang); j.balok([S.x0 - 0.06, S.y0, Z0 - 0.06], [S.x0 - 0.06, N.y0, Z0 - 0.06], 0.14, 0.13, talang); serambiUtara(t, a)
  // leaves slide down the ribs and lie there in thin lines, thick in the gutters and the valleys
  const daun = [0x6a5638, 0x5c4a30, 0x74603f, 0x4d4029, 0x806a42], garis = (x: number, y: number, dx: number, dy: number, l: number, w: number, z: (X: number, Y: number) => number) => { const q = Math.hypot(dx, dy), nx = (-dy / q) * w, ny = (dx / q) * w, X = x + (dx / q) * l, Y = y + (dy / q) * l; j.bidang([[x - nx, y - ny, z(x, y)], [X - nx, Y - ny, z(X, Y)], [X + nx, Y + ny, z(X, Y)], [x + nx, y + ny, z(x, y)]], cat(pilih(daun), 0.5, B.serasah, 1.1)) }
  for (let i = 0; i < 620; i++) {
    const s = a() < 0.5 ? -1 : 1, d = a() * a() * (H - 0.4), l = 0.12 + a() * a() * 1.1
    if (a() < 0.62) { const x = N.x0 + 0.3 + a() * (N.x1 - N.x0 - 0.6), y = s < 0 ? N.y0 + d : N.y1 - d; if (y > NU - 0.15) continue; if (s < 0 && Math.abs(x - XB) < W && y < lembahY(x) + 0.15) continue; if (Math.abs(y - s * l * -1 - YB) < 0.3 || d + l > H - 0.2) continue; garis(x, y, 0, -s, l, 0.02 + a() * 0.035, (_, Y) => naikU(Y) + 0.022) }
    else { const e = (d * W) / H, y = S.y0 + 0.3 + a() * (N.y0 - S.y0 + 3), x = XB + s * (W - e); if (Math.abs(x - XB) > lembahX(y) - 0.15 && y > N.y0) continue; if (e + l > W - 0.2) continue; garis(x, y, -s, 0, l, 0.02 + a() * 0.035, (X) => naikS(X) + 0.022) }
  }
  for (const s of [-1, 1]) for (let i = 0; i < 40; i++) { const p = i / 40, q = (i + 1) / 40, x = (k: number) => XB + s * W * (1 - k), y = (k: number) => N.y0 + H * k, w = 0.05 + 0.16 * (1 - p) * (0.6 + a() * 0.8), P = (k: number, e: number): V3 => { const X = x(k) + e * 0.7 * s, Y = y(k) + e * 0.7, b = Math.max(naikU(Y), Math.abs(X - XB) < W ? naikS(X) : 0); return [X, Y, b + 0.03] }; const b: Array<V3> = [P(p, -w), P(q, -w), P(q, w), P(p, w)]; j.bidang(s < 0 ? b : b.reverse(), cat(pilih(daun), 0.5, B.serasah, 1.1)) }
  // the old kenari in the yard's corner grows up through a framed opening
  { const x = 23.6, y = -104, z = naikS(x), k = cat(0x8b8f8a, 0.6, B.polos, 0.7, 0.2); for (const [x0, y0, x1, y1] of [[-0.8, -0.8, 0.8, -0.72], [-0.8, 0.72, 0.8, 0.8], [-0.8, -0.72, -0.72, 0.72], [0.72, -0.72, 0.8, 0.72]] as const) j.kotak(x + x0, y + y0, z - 0.3, x + x1, y + y1, z + 0.3, k, ""); j.kotak(x - 0.72, y - 0.72, z + 0.1, x + 0.72, y + 0.72, z + 0.12, cat(0x1c1a16, 0.6), "nskbt") }

  // ------------------------------------------------ light steel: posts, trussed rafters, purlins
  const tiang = (x: number, y: number, z: number) => { j.kotak(x - 0.05, y - 0.05, 0, x + 0.05, y + 0.05, z, BAJA, "ak"); j.kotak(x - 0.11, y - 0.11, 0, x + 0.11, y + 0.11, 0.16, cat(0x8f8b80, 0.7, B.beton), "k") }
  const kuda = (p: V3, q: V3) => { j.balok(p, q, 0.06, 0.09, BAJA, false); const b = (k: number): V3 => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, p[2] + (q[2] - p[2]) * k]; r.balok([p[0], p[1], p[2] - 0.05], [q[0], q[1], p[2] - 0.05], 0.05, 0.05, BAJA, false); for (let k = 1; k < 6; k++) { const u = b(k / 6), v = b((k + (k % 2 ? 1 : 0)) / 6); r.balok([u[0], u[1], p[2] - 0.05], [v[0], v[1], v[2] - 0.04], 0.03, 0.03, BAJA, false) } }
  const bx = 10, dx = (N.x1 - N.x0 - 0.8) / bx
  for (let i = 0; i <= bx; i++) {
    const x = N.x0 + 0.4 + i * dx, dilembah = Math.abs(x - XB) < W, y = dilembah ? lembahY(x) : N.y0 + 0.35
    if (!dilembah) tiang(x, y, naikU(y) - 0.06)
    tiang(x, YB, Z1 - 0.1); kuda([x, y, naikU(y) - 0.07], [x, YB, Z1 - 0.07]); kuda([x, NU - 0.03, naikU(NU) - 0.06], [x, YB, Z1 - 0.07])
  }
  const by = 6, dy = (N.y0 - S.y0 - 0.4) / by
  for (let i = 0; i <= by; i++) { const y = S.y0 + 0.35 + i * dy; for (const s of [-1, 1]) { tiang(XB + s * (W - 0.35), y, naikS(XB + W - 0.35) - 0.06); kuda([XB + s * (W - 0.1), y, Z0 - 0.05], [XB, y, Z1 - 0.07]) } tiang(XB, y, Z1 - 0.1) }
  for (let k = 0; k < 7; k++) { const d = (k + 0.5) * (H / 7), z = Z0 + ((Z1 - Z0) * d) / H - 0.05; if (N.y1 - d < NU) r.balok([N.x0, N.y1 - d, z], [N.x1, N.y1 - d, z], 0.05, 0.06, GORDING, false); r.balok([S.x1 - d * (W / H), N.y0 + d, z], [N.x1, N.y0 + d, z], 0.05, 0.06, GORDING, false); for (const s of [-1, 1]) { const e = W - (d * W) / H; r.balok([XB + s * e, S.y0, z], [XB + s * e, N.y0 + H * (1 - e / W), z], 0.05, 0.06, GORDING, false) } }
  // tube lamps under the rafters
  for (let i = 0; i < bx; i++) for (const y of [YB - 3.6, YB + 2.2]) { const x = N.x0 + 0.4 + (i + 0.5) * dx; r.kotak(x - 0.62, y - 0.03, 2.98, x + 0.62, y + 0.03, 3.03, { ...cat(0xf2f3ee, 0.05), e: 1 }, ""); r.kotak(x - 0.64, y - 0.05, 3.03, x + 0.64, y + 0.05, 3.08, cat(0xc9ccc8), "k") }
  for (let i = 0; i < by; i++) { const y = S.y0 + 0.35 + (i + 0.5) * dy; r.kotak(XB + 3.3, y - 0.62, 2.98, XB + 3.36, y + 0.62, 3.03, { ...cat(0xf2f3ee, 0.05), e: 1 }, "") }

  // ------------------------------------------------ ATM Center: a row of glazed booths towards the Boulevard, one machine in each
  const ax = 14.35, bxk = 17.4, y0 = -125.2, y1 = -105.4, n = 9, m = (y1 - y0) / n, biru = cat(0x1f4f86, 0.25, B.polos, 0.7), alum = cat(0xb7bcbd, 0.25, B.polos, 0.55, 0.35), dinB = cat(0xe9e7de, 0.4, B.plester)
  t.dalam(ax, y1, -Math.PI / 2, 0, () => {
    // seen from the west: x runs southwards along the fronts, +y into the booths
    const L = y1 - y0, D = bxk - ax, warna = [0x1d5fa8, 0xd8832a, 0x1f7a5a, 0x233f86, 0xb7352c, 0x2f86b8, 0x5a5f66, 0xc7a02e, 0x2b6b8c]
    j.kotak(0, D, 0, L, D + 0.12, 2.75, dinB, "k"); for (let i = 0; i <= n; i++) j.kotak(i * m - 0.05, 0.02, 0, i * m + 0.05, D, 2.75, dinB, "nk")
    j.bidang([[0, 0, 2.62], [0, D, 2.62], [L, D, 2.62], [L, 0, 2.62]], cat(0xeceae2, 0.2)); j.kotak(-0.05, 0, 2.62, L + 0.05, D + 0.12, 2.75, dinB, "k")
    for (let i = 0; i < n; i++) {
      const p = i * m + 0.05, q = (i + 1) * m - 0.05, c = (p + q) / 2, w = warna[i]!, pintu = p + 0.95
      // frames, the clear front with its film of stripes at eye level, the handle
      for (const x of [p + 0.03, pintu, q - 0.03]) j.kotak(x - 0.03, -0.02, 0, x + 0.03, 0.04, 2.35, alum, "k"); for (const z of [0.04, 2.35]) j.kotak(p, -0.02, z - 0.04, q, 0.04, z + 0.04, alum, "")
      t.bening.bidang([[p, 0, 0.08], [q, 0, 0.08], [q, 0, 2.31], [p, 0, 2.31]], { b: 0, w: 0xdfe9ea, k: 0.12 }); for (const z of [1.02, 1.1, 1.18]) r.bidang([[p + 0.06, -0.004, z], [q - 0.06, -0.004, z], [q - 0.06, -0.004, z + 0.04], [p + 0.06, -0.004, z + 0.04]], cat(0xe9eeee, 0.1))
      r.balok([pintu - 0.1, -0.06, 0.85], [pintu - 0.1, -0.06, 1.35], 0.03, 0.03, alum)
      j.kotak(p, -0.03, 2.39, q, 0.03, 2.62, { ...cat(w, 0.15, B.polos, 0.6), e: 0.55 }, "n"); t.dalam(c, -0.032, 0, 0, () => tulis(r, "ATM", 0, 2.45, 0.12, { ...cat(0xf4f3ee, 0.05), e: 0.7 }, { rata: "tengah", tebal: 0.004 }))
      // the machine: cabinet, sloping keyboard shelf, screen, coloured head
      const mx = c - 0.38, my = D - 0.72
      j.kotak(mx, my, 0, mx + 0.76, D, 1.05, cat(0xc4c8ca, 0.2, B.polos, 0.7), "kn"); j.kotak(mx, my + 0.18, 1.05, mx + 0.76, D, 1.72, cat(0xd5d8d9, 0.2, B.polos, 0.7), "kn"); j.kotak(mx - 0.02, my + 0.08, 1.72, mx + 0.78, D, 1.98, { ...cat(w, 0.15, B.polos, 0.6), e: 0.6 }, "n")
      r.bidang([[mx + 0.14, my + 0.176, 1.18], [mx + 0.5, my + 0.176, 1.18], [mx + 0.5, my + 0.176, 1.52], [mx + 0.14, my + 0.176, 1.52]], { ...cat(0x7fb6dd, 0, B.polos, 0.2), e: 1 }); r.kotak(mx + 0.18, my - 0.06, 1.02, mx + 0.52, my + 0.1, 1.06, cat(0x5a5e61)); r.kotak(mx + 0.56, my + 0.165, 1.2, mx + 0.68, my + 0.18, 1.3, cat(0x2c2f31))
      r.silinder(q - 0.22, 0.32, 0, 0.42, 0.11, 0.13, 10, cat(0x6d7173, 0.3)); r.kotak(c - 0.6, 0.6, 2.58, c + 0.6, 0.68, 2.62, { ...cat(0xf6f7f2, 0), e: 1 }, "a")
    }
    // the sign along the whole front, a rail for the queue
    j.kotak(1.2, -1.42, 2.6, L - 1.2, -1.31, 3.26, biru, ""); for (const x of [1.6, 5.2, L / 2, L - 5.2, L - 1.6]) j.balok([x, -1.31, 2.7], [x, -0.75, 2.7], 0.05, 0.05, BAJA, false)
    t.dalam(L / 2, -1.425, 0, 0, () => tulis(j, "ATM CENTER", 0, 2.73, 0.4, { ...cat(0xf5f4ee, 0.1), e: 0.9 }, { rata: "tengah", tebal: 0.02 }))
    for (const x of [2.2, 6.6, 11, 15.4]) t.terali([x, -0.98, 0], [x + 2.6, -0.98, 0], 0.92, cat(0xc3c6c4, 0.2, B.polos, 0.4, 0.7), 2, 1.3, 0.024)
  })

  // ------------------------------------------------ the canteen: stalls along the northern wall, a shop and an office at its ends
  const yk = -95.9, yb = -91.52, kx = [13.6, 21.2, 24.8, 28.4, 32, 35.6, 39.2, 42.8, 51.9], nama = ["KOPERASI KKP", "NASI RAMES", "SOTO & BASO", "AYAM GORENG", "MIE & KWETIAU", "JUS BUAH", "KOPI & TEH", "KANTOR KAS"], papan = [0x9b2b25, 0xc77a22, 0x2f6b45, 0x9b2b25, 0x2a5a8c, 0x5e8f2d, 0x5a3a26, 0x24457d]
  for (let k = 0; k < nama.length; k++) {
    const p = kx[k]!, q = kx[k + 1]!, c = (p + q) / 2, w = papan[k]!, tutup = k === 0 || k === nama.length - 1
    j.kotak(p - 0.06, yk, 0, p + 0.06, yb, 2.75, DINDING, "nk"); if (k === nama.length - 1) j.kotak(q - 0.06, yk, 0, q + 0.06, yb, 2.75, DINDING, "nk")
    j.kotak(p + 0.06, yk - 0.05, 2.3, q - 0.06, yk + 0.05, 2.78, { ...cat(w, 0.25, B.polos, 0.7), e: 0.35 }, ""); t.dalam(c, yk - 0.054, 0, 0, () => tulis(r, nama[k]!, 0, 2.43, 0.2, { ...cat(0xf3eedd, 0.1), e: 0.5 }, { rata: "tengah", tebal: 0.01, lebar: 0.92 }))
    j.bidang([[p, yk, 2.74], [p, yb, 2.74], [q, yb, 2.74], [q, yk, 2.74]], cat(0xe6e3d8, 0.3))
    if (tutup) {
      // shop and cash office: glazed fronts with a door in the middle
      t.dalam(p + 0.06, yk, 0, 0, () => t.dinding(0, q - p - 0.12, 0, 2.3, DINDING, [{ a: 0.25, b: q - p - 0.37, z0: 0.02, z1: 2.25, d: 0.06, kaca: { w: 0x9aa6a8, tirai: 0.05, nyala: 1, lantai: 2.7 }, kusen: { cat: alum, l: 0.06, b: 0.045, kolom: Math.round((q - p) / 1.15), baris: [0.38] }, lt: 0 }]))
      continue
    }
    // a tiled counter with a glass case on it, the stove behind, shelves and a menu board on the back wall
    const ubin = cat(pilih([0xd9d4c4, 0xb9cfcb, 0xd8c8a8, 0xc9d2d8]), 0.35, B.keramik, 0.6)
    j.kotak(p + 0.25, yk + 0.1, 0, q - 1.15, yk + 0.75, 0.92, ubin, "k"); j.kotak(p + 0.2, yk + 0.05, 0.92, q - 1.1, yk + 0.8, 0.97, cat(0x8b9092, 0.2, B.polos, 0.45, 0.5), "")
    r.kotak(p + 0.4, yk + 0.18, 1.42, q - 1.5, yk + 0.62, 1.45, alum, ""); for (const x of [p + 0.4, q - 1.53]) r.kotak(x, yk + 0.18, 0.97, x + 0.03, yk + 0.21, 1.42, alum, "ak"); t.bening.bidang([[p + 0.4, yk + 0.19, 0.97], [q - 1.5, yk + 0.19, 0.97], [q - 1.5, yk + 0.19, 1.42], [p + 0.4, yk + 0.19, 1.42]], { b: 0, w: 0xe4eeee, k: 0.14 })
    for (let i = 0; i < 5; i++) { const x = p + 0.62 + i * 0.36; if (x < q - 1.7) r.silinder(x, yk + 0.4, 0.97, 1.06, 0.13, 0.15, 10, cat(pilih([0xd6d8d8, 0xe8e6de]), 0.1, B.polos, 0.5, 0.3)); if (x < q - 1.7) r.cakram(x, yk + 0.4, 1.055, 0.13, 10, cat(pilih([0x7a4a22, 0x9b5a1f, 0x3f5a26, 0xb98a3a, 0x8a2f1c]), 0.2)) }
    j.kotak(p + 0.4, yb - 0.72, 0, q - 0.5, yb - 0.02, 0.85, cat(0xa9aeb0, 0.35, B.polos, 0.6, 0.4), "nk"); for (const x of [p + 0.9, p + 1.7]) r.silinder(x, yb - 0.38, 0.85, 1.2, 0.2, 0.2, 12, cat(0xb4b8ba, 0.3, B.polos, 0.35, 0.8))
    for (const z of [1.55, 1.95]) r.kotak(p + 0.4, yb - 0.32, z, q - 0.6, yb - 0.02, z + 0.03, cat(0x8a6b48, 0.3, B.papan), ""); for (let i = 0; i < 9; i++) r.silinder(p + 0.55 + a() * (q - p - 1.4), yb - 0.18, a() < 0.5 ? 1.58 : 1.98, (a() < 0.5 ? 1.58 : 1.98) + 0.2, 0.05, 0.04, 7, cat(pilih([0xb23a2a, 0xd9a83a, 0x3d7a4a, 0xe4e1d6, 0x3a5f8a]), 0.1))
    r.kotak(q - 0.98, yb - 0.03, 1.35, q - 0.2, yb, 2.2, cat(0x26302c, 0.2), "n"); for (let i = 0; i < 6; i++) r.kotak(q - 0.92, yb - 0.034, 1.42 + i * 0.12, q - 0.5 + a() * 0.24, yb - 0.03, 1.45 + i * 0.12, cat(0xdcd9cc, 0.1), "n")
    for (let i = 0; i < 3; i++) { const x = p + 0.7 + i * 0.75; r.silinder(x, yk - 0.55, 0.0, 0.46, 0.15, 0.13, 9, cat(pilih([0xb23a2a, 0x2b63a8, 0x3c8a4e]), 0.15)) }
  }
  // tables: four rows in the northern wing, two along the courtyard side of the western one
  for (let i = 0; i < 9; i++) for (const y of [-101.5, -98.6]) { const x = 23.4 + i * 3.02; if (Math.abs(((x - N.x0 - 0.4) / dx) % 1) < 0.02 || a() < 0.1) continue; mejaMakan(t, x + (a() - 0.5) * 0.3, y + (a() - 0.5) * 0.25, pilih([0xc9432f, 0x2b63a8, 0xe0a72e, 0x3c8a4e, 0xd9d6cc])) }
  for (let i = 0; i < 6; i++) for (const x of [22.7, 25.7]) { if (a() < 0.08) continue; mejaMakan(t, x + (a() - 0.5) * 0.2, -123.8 + i * 3.25 + (a() - 0.5) * 0.3, pilih([0xc9432f, 0x2b63a8, 0xe0a72e, 0x3c8a4e, 0xd9d6cc])) }
  // washbasins on the back of the booths
  t.dalam(bxk + 0.12, y0 + 2, Math.PI / 2, 0, () => { j.kotak(0, -0.5, 0.72, 3.2, 0, 0.86, cat(0xd8d6ca, 0.3, B.keramik, 0.6), "n"); r.kotak(0, -0.02, 0.86, 3.2, 0, 1.35, cat(0xb9cfcb, 0.3, B.keramik, 0.6), "n"); for (let i = 0; i < 4; i++) { const x = 0.4 + i * 0.8; r.cakram(x, -0.27, 0.865, 0.17, 12, cat(0xf0f0ec, 0.05, B.polos, 0.3)); r.pipa([[x, -0.04, 0.95], [x, -0.12, 1.06], [x, -0.22, 1.02]], 0.012, 6, cat(0xc9cdce, 0.1, B.polos, 0.2, 0.9)) } })
  // names over the ways in from the yard and from the crossing road
  j.kotak(33.2, N.y0 - 0.16, 2.35, 41.6, N.y0 - 0.1, 2.8, cat(0x2f6b45, 0.3, B.polos, 0.7), ""); t.dalam(37.4, N.y0 - 0.163, 0, 0, () => tulis(r, "KANTIN KKP", 0, 2.45, 0.26, { ...cat(0xf3eedd, 0.1), e: 0.6 }, { rata: "tengah", tebal: 0.012 }))

  // ------------------------------------------------ the canopy at the southern end that leads to the hall: aged pale sheets, a few of them renewed in turquoise
  const c0 = 26.75, c1 = 36.8, d0 = -130.3, d1 = -126.45, h = 2.72, K = 10, Q = 4
  for (let i = 0; i < K; i++) for (let k = 0; k < Q; k++) { const p = c0 + ((c1 - c0) * i) / K, q = c0 + ((c1 - c0) * (i + 1)) / K, u = d0 + ((d1 - d0) * k) / Q, v = d0 + ((d1 - d0) * (k + 1)) / Q, z = (y: number) => h + ((y - d0) / (d1 - d0)) * 0.22, w = a() < 0.14 ? 0x7fb3a8 : [0xd8d3bd, 0xcfc9b2, 0xe0dccb][(i * 2 + k) % 3]!; t.bening.bidang([[p + 0.02, u + 0.02, z(u)], [q - 0.02, u + 0.02, z(u)], [q - 0.02, v - 0.02, z(v)], [p + 0.02, v - 0.02, z(v)]], { b: 0, w, k: 0.85 }) }
  for (let i = 0; i <= K; i++) { const x = c0 + ((c1 - c0) * i) / K; r.balok([x, d0, h - 0.03], [x, d1, h + 0.19], 0.04, 0.05, BAJA, false) } for (let k = 0; k <= Q; k++) { const y = d0 + ((d1 - d0) * k) / Q, z = h + (k / Q) * 0.22 - 0.05; j.balok([c0, y, z], [c1, y, z], 0.06, 0.08, BAJA, false) }
  for (const x of [c0 + 0.1, (c0 + c1) / 2, c1 - 0.1]) for (const y of [d0 + 0.1, d1 - 0.1]) j.kotak(x - 0.045, y - 0.045, -0.7, x + 0.045, y + 0.045, h, BAJA, "ak")
  t.pelat([[c0, d0], [c1, d0], [c1, S.y0], [c0, S.y0]] satisfies ReadonlyArray<Xy>, -0.45, -0.03, cat(0x9d978a, 0.6, B.keramik, 0.9), betonAbu, null)
}

/**
 * Serambi di sisi utara, menghadap jalan kecil dan balai LFM: tiang beton krem berleher sempit tiap 2,92 m, atap rendah
 * selembar dengan bibir hijau pucat, dan dinding gelap berpapan poster di belakangnya.
 */
function serambiUtara(t: Tukang, a: () => number) {
  const j = t.kulit, r = t.rinci, krem = cat(0xcdc6b3, 0.5, B.plester), lis = cat(0x8fae96, 0.5, B.polos, 0.8), gelap = cat(0x2f2925, 0.35, B.plester), kayu = cat(0x3b332c, 0.4, B.papan), yp = -88.7, yw = -91.4, zu = 2.86, zb = 2.72
  // the lower sheet roof between the posts and the edge of the floor, and the pale rims of both roofs
  const lembar = 40, w = (N.x1 - N.x0) / lembar
  for (let i = 0; i < lembar; i++) { const p = N.x0 + i * w, q = p + w; j.bidang([[q, N.y1 + 0.12, zb], [p, N.y1 + 0.12, zb], [p, NU - 0.4, zu], [q, NU - 0.4, zu]], cat([0x5b766d, 0x4f6a62, 0x647d72][i % 3]!, 0.65, B.spandek, 0.95)) }
  j.bidang([[N.x0, N.y1 + 0.12, zb - 0.03], [N.x1, N.y1 + 0.12, zb - 0.03], [N.x1, NU - 0.4, zu - 0.03], [N.x0, NU - 0.4, zu - 0.03]], kayu)
  j.balok([N.x0, N.y1 + 0.14, zb - 0.01], [N.x1, N.y1 + 0.14, zb], 0.06, 0.06, lis, true); j.balok([N.x0, NU + 0.05, 3.09], [N.x1, NU + 0.05, 3.09], 0.06, 0.06, lis, true)
  // between both edges a dark strip of boards, below them the beam that rests on the posts
  j.bidang([[N.x1, NU - 0.06, zu - 0.02], [N.x0, NU - 0.06, zu - 0.02], [N.x0, NU - 0.06, 3.07], [N.x1, NU - 0.06, 3.07]], kayu); j.balok([N.x0 + 0.1, yp, 2.68], [N.x1 - 0.1, yp, 2.68], 0.16, 0.2, kayu, true)
  for (let x = N.x0 + 0.5; x < N.x1; x += 0.98) r.balok([x, N.y1 + 0.06, zb - 0.07], [x, NU - 0.4, zu - 0.07], 0.06, 0.08, kayu, true)
  // concrete posts: broad to shoulder height, then a chamfer and a narrower neck
  for (let x = 52; x > N.x0 + 0.2; x -= 2.92) {
    const b = 0.2, l = 0.13, z0 = 1.93, z1 = 2.1
    j.kotak(x - b, yp - b, 0, x + b, yp + b, z0, krem, "ak"); j.kotak(x - l, yp - l, z1, x + l, yp + l, 2.6, krem, "ak"); r.kotak(x - b - 0.015, yp - b - 0.015, 0, x + b + 0.015, yp + b + 0.015, 0.14, cat(0x8f897b, 0.7, B.beton), "k")
    for (const [ux, uy] of [[1, 0], [0, 1], [-1, 0], [0, -1]] as const) { const P = (q: number, e: number, z: number): V3 => [x + ux * q - uy * e * q, yp + uy * q + ux * e * q, z]; j.bidang([P(b, -1, z0), P(b, 1, z0), P(l, 1, z1), P(l, -1, z1)], krem) }
  }
  // the dark wall with what hangs on it; seen from the lane, x runs westwards
  t.dalam(N.x1 - 0.1, yw, Math.PI, 0, () => {
    const L = N.x1 - N.x0 - 0.2, X = (x: number) => N.x1 - 0.1 - x, papan = (x: number, w: number, z0: number, z1: number, c: Cat, tepi: Cat) => { r.kotak(X(x) - w / 2 - 0.03, -0.035, z0 - 0.03, X(x) + w / 2 + 0.03, 0, z1 + 0.03, tepi, "n"); r.kotak(X(x) - w / 2, -0.04, z0, X(x) + w / 2, -0.03, z1, c, "n") }
    j.kotak(0, 0, 0, L, 0.1, 3.1, gelap, "k"); j.kotak(0, -0.02, 0, L, 0, 0.12, cat(0x1f1b18, 0.4), "nk")
    for (const x of [30.6, 21.8]) { j.kotak(X(x) - 0.5, -0.03, 0, X(x) + 0.5, 0, 2.15, cat(0x51443a, 0.35, B.papan), "nk"); r.balok([X(x) + 0.36, -0.07, 0.95], [X(x) + 0.36, -0.07, 1.2], 0.02, 0.03, BAJA) }
    for (const x of [27.6, 18.4]) { t.lembarKaca(X(x) - 0.9, X(x) + 0.9, 1.05, 2.2, { w: 0x55605f, tirai: 0.3, nyala: 0.5, lantai: 2.8 }, -0.01, 0); t.kusen(X(x) - 0.9, X(x) + 0.9, 1.05, 2.2, { cat: cat(0x6a6f6c, 0.3), l: 0.05, b: 0.03, kolom: 3 }, -0.02) }
    const isi = (x: number, w: number, z0: number, z1: number, k: number, m: number) => { for (let i = 0; i < k; i++) for (let n = 0; n < m; n++) { if (a() < 0.12) continue; const u = X(x) - w / 2 + ((i + 0.12) * w) / k, v = z0 + ((n + 0.12) * (z1 - z0)) / m; r.kotak(u, -0.046, v, u + (w * 0.74) / k, -0.04, v + ((z1 - z0) * 0.76) / m, cat([0x6f8ba0, 0xa58a5f, 0x5f7a52, 0x8d6f66, 0xc6bfae, 0x49545e][Math.floor(a() * 6)]!, 0.15), "n") } }
    const putih = cat(0xe5e2d8, 0.2), abu = cat(0x6e6a62, 0.3)
    for (const [x, k, m] of [[48.05, 3, 5], [36.4, 3, 4], [24.6, 2, 4]] as const) { papan(x, 1, 0.78, 2.24, putih, abu); isi(x, 1, 0.78, 2.24, k, m) }
    for (const [x, z, w, h] of [[45.5, 2.06, 0.42, 0.5], [44.85, 2.0, 0.36, 0.5], [44.85, 1.35, 0.36, 0.42], [40.4, 1.9, 0.45, 0.6], [39.7, 1.9, 0.45, 0.6], [33.9, 1.85, 0.5, 0.62]] as const) { papan(x, w, z - h / 2, z + h / 2, cat(0xd9d6cb, 0.2), cat(0x2b241f, 0.3)); isi(x, w, z - h / 2, z + h / 2, 1, 3) }
    // the box for complaints, two extinguishers
    r.kotak(X(46.95) - 0.2, -0.24, 1.05, X(46.95) + 0.2, 0, 1.52, cat(0xb5492f, 0.3, B.polos, 0.7), "n"); for (const x of [45.5, 29.4]) { r.silinder(X(x), -0.12, 0.28, 0.72, 0.075, 0.07, 12, cat(0xb8281f, 0.15, B.polos, 0.4)); r.silinder(X(x), -0.12, 0.72, 0.8, 0.03, 0.025, 8, cat(0x25272a)) }
    // benches along the wall, lamps under the roof
    for (const x of [42.6, 34.8, 25.6]) { j.kotak(X(x) - 0.9, -0.5, 0.4, X(x) + 0.9, -0.12, 0.45, cat(0x6d4a33, 0.4, B.papan), ""); for (const e of [-0.72, 0.66]) j.kotak(X(x) + e, -0.46, 0, X(x) + e + 0.06, -0.16, 0.4, cat(0x2b2521), "k") }
    for (let x = 2; x < L; x += 5.84) r.kotak(x - 0.6, -1.45, 2.74, x + 0.6, -1.38, 2.79, { ...cat(0xf2f3ee, 0.05), e: 0.9 }, "a")
  })
  j.bidang([[N.x0, yw, 3.06], [N.x0, yp, 2.8], [N.x1, yp, 2.8], [N.x1, yw, 3.06]], kayu)
}
