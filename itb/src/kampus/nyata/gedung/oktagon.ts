/**
 * Oktagon dan TVST, dua gedung kuliah kembar di barat taman: bujur sangkar miring bersudut pancung. Keempat ujungnya
 * muka putih di atas lobi terbuka, keempat sisi miringnya ruang kuliah bertingkat yang menonjol berwarna terakota.
 * Atap Oktagon berupa empat kelopak mengelilingi kubah rendah; atap TVST utuh dengan limas krem di tengahnya.
 * Ukurannya dari ortofoto 2016 dan citra satelit, bentuk mukanya dari foto A2613-ITB-Oktagon dan -TVST (2025).
 */
import type { Building } from "../../campus.ts"
import { seeded } from "../../geo.ts"
import type { Xy } from "../../types.ts"
import type { V3 } from "../jaring.ts"
import { lereng } from "./gunungan.ts"
import { B, type Cat, type Tukang } from "./tukang.ts"
import { kacaBiasa, kacaGelap, kusenHitam, kusenPutih } from "./unsur.ts"

const cat = (w: number, k = 0.4, b: number = B.plester, r = 1, m = 0): Cat => ({ b, w, k, r, m })
/** Setengah muka ujung dan jaraknya dari pusat: garis dinding, tepi bawah lisplang, tepi atasnya. */
const A = 4.75, R = 20.3, AB = 5.1, RB = 22.35, AT = 4.9, RT = 21.75, S = (R - A) * Math.SQRT2, LENGAN = 6.58, SAMPING = (S - LENGAN) / 2, U = SAMPING / Math.SQRT2
const H = 4.1, top = 8.9, ATAP = 11.3
const segi = (a: number, r: number): Array<Xy> => [[-a, -r], [a, -r], [r, -a], [r, a], [a, r], [-a, r], [-r, a], [-r, -a]]
const putar = (p: Xy, k: number): Xy => { const c = Math.round(Math.cos((k * Math.PI) / 2)), s = Math.round(Math.sin((k * Math.PI) / 2)); return [p[0] * c - p[1] * s, p[0] * s + p[1] * c] }

export function segiDelapan(t: Tukang, b: Building, oktagon: boolean) {
  const a = seeded(b.id), p = cat(0xebe9e3, 0.4), dadu = cat(oktagon ? 0xc68a73 : 0xc98d77, 0.4), lis = cat(0xb0694a, 0.35, B.spandek, 0.9), kayu = cat(0x4d3d30, 0.3, B.papan), krem = cat(0xd6d2c7, 0.45), nat = cat(0xc9c7c0, 0.3)
  t.di(b.rect.cx, b.rect.cy, 0)
  const pipa = (x0: number, x1: number) => {
    for (let i = 0; i < 4; i++) t.kulit.balok([x0, -0.62, top - 0.95 - i * 0.26], [x1, -0.62, top - 0.95 - i * 0.26], 0.07, 0.07, p, false)
    for (let x = x0 + 0.4, n = Math.max(1, Math.round((x1 - x0 - 0.8) / 1.5)), s = (x1 - x0 - 0.8) / n, i = 0; i <= n; i++, x += s) { t.rinci.kotak(x - 0.03, -0.66, top - 1.8, x + 0.03, 0, top - 1.72, p, ""); t.rinci.kotak(x - 0.03, -0.66, top - 1.8, x + 0.03, -0.58, top - 0.3, p, "") }
  }
  // blades of clear glass above a fixed pane
  const nako = (x0: number, x1: number, z0: number, z1: number) => { for (let z = z0; z < z1; z += 0.13) t.rinci.balok([x0, 0.1, z], [x1, 0.1, z], 0.1, 0.014, cat(0x9fa9aa, 0, B.polos, 0.4, 0.3), false) }
  for (let k = 0; k < 4; k++) t.dalam(0, 0, (k * Math.PI) / 2, 0, () => {
    const q = top - 0.7
    // ------------------------------------------ the end face over the open lobby
    t.dalam(-A, -R, 0, 0, () => {
      const L = 2 * A
      if (oktagon) {
        const w = 2.35, k2 = { cat: kusenPutih, l: 0.07, kolom: 2, baris: [0.52] }
        t.dinding(0, L, H - 0.2, top, p, [{ a: 0.42, b: 0.42 + w, z0: H + 0.85, z1: q, d: 0.2, kaca: kacaBiasa, kusen: k2, lt: H + 0.4 }, { a: 0.42 + w + 0.14, b: L - 0.42 - w - 0.14, z0: q - 0.42, z1: q, d: 0.16, kaca: kacaGelap, kusen: { cat: kusenPutih, l: 0.06, kolom: 3 }, lt: H + 0.4 }, { a: L - 0.42 - w, b: L - 0.42, z0: H + 0.85, z1: q, d: 0.2, kaca: kacaBiasa, kusen: k2, lt: H + 0.4 }])
        t.kulit.kotak(0.42 + w + 0.1, -0.09, H + 0.8, L - 0.52 - w, 0.02, q - 0.42, p, "n"); for (const [x0, x1] of [[0.5, 0.36 + w], [L - 0.36 - w, L - 0.5]] as const) nako(x0, x1, q - 1.35, q - 0.08)
        for (const z of [H + 0.42, H + 1.35]) t.rinci.kotak(0, -0.012, z, L, 0, z + 0.025, nat, "nkatb"); t.rinci.kotak(L / 2 - 0.012, -0.102, H + 0.8, L / 2 + 0.012, -0.09, q - 0.42, nat, "nbt")
      } else {
        t.dinding(0, L, H - 0.2, top, p, [{ a: 0.32, b: L - 0.32, z0: H + 1.75, z1: q, d: 0.28, kaca: kacaGelap, kusen: { cat: kusenPutih, l: 0.07, kolom: 7, baris: [0.72] }, lt: H + 0.4 }]); pipa(-0.3, L + 0.3); if (k !== 3) t.ac(L - 1.9, H + 0.75, 0, false)
      }
      // corner posts run through the wall to the ground, twin fins at the wall's foot
      for (const x of [0.32, L - 0.32]) { t.kulit.kotak(x - 0.26, 0.05, -0.3, x + 0.26, 0.57, H, p, "a"); t.kulit.kotak(x - 0.16, -0.14, H - 0.2, x + 0.16, 0, top, p, "n"); for (const [i, z] of [[0, H + 0.12], [1, H - 0.18]] as const) t.kulit.kotak(x - 0.18, -0.52 + i * 0.12, z, x + 0.18, 0, z + 0.2, p, "n") }
      // steps between low hedges, tiled floor
      const ubin = cat(0xc6bfae, 0.4, B.keramik); for (let i = 0; i < 3; i++) t.kulit.kotak(L / 2 - 3.5, -0.95 + i * 0.32, -0.3, L / 2 + 3.5, 0.2, 0.14 * (i + 1), ubin)
    })
    for (const s of [-1, 1]) t.dalam(s > 0 ? A : -A - U, s > 0 ? -R : -R + U, (s * Math.PI) / 4, 0, () => {
      const L = SAMPING, x0 = s > 0 ? 0.55 : 0.3, x1 = s > 0 ? L - 0.3 : L - 0.55
      t.dinding(0, L, H - 0.2, top, p, [{ a: x0, b: x1, z0: oktagon ? q - 1.45 : H + 1.75, z1: q, d: 0.2, kaca: oktagon ? kacaBiasa : kacaGelap, kusen: { cat: kusenPutih, l: 0.06, kolom: 6, baris: oktagon ? [] : [0.72] }, lt: H + 0.4 }])
      if (oktagon) { for (const [u, v] of [[x0, x0 + 2.05], [x1 - 1, x1]] as const) nako(u + 0.06, v, q - 1.38, q - 0.06); for (const z of [H + 0.42, H + 1.35]) t.rinci.kotak(0, -0.012, z, L, 0, z + 0.025, nat, "nkatb") } else pipa(0.2, L - 0.2)
      t.kulit.kotak(s > 0 ? L - 0.75 : 0.25, 0.1, -0.3, s > 0 ? L - 0.25 : 0.75, 0.6, H, p, "a")
    })
    // ------------------------------------------ the lobby: timber ceiling with white beams, glazed doors at the back
    const lantai: Array<Xy> = [[-A, -R + 0.05], [A, -R + 0.05], [A + U, -R + U], [4.65, -9.4], [-4.65, -9.4], [-A - U, -R + U]]
    t.kulit.poligon(lantai, H - 0.2, kayu, true); t.kulit.poligon(lantai, 0.42, cat(0xb9b2a2, 0.4, B.keramik)); t.tembok(lantai, -0.4, 0.42, krem)
    for (const s of [-1, 1]) { t.kulit.balok([s * 4.5, -R + 0.3, H - 0.38], [s * 1.2, -14.8, H - 0.38], 0.3, 0.36, p); t.kulit.balok([s * 9.6, -14.9, H - 0.38], [s * 3, -14.9, H - 0.38], 0.3, 0.36, p); t.rinci.kotak(s * 2.3 - 0.62, -18.1, H - 0.28, s * 2.3 + 0.62, -17.98, H - 0.22, { ...cat(0xf3f3ee, 0, B.polos), e: 0.9 }, "") }
    t.kulit.balok([-A, -R + 2.6, H - 0.38], [A, -R + 2.6, H - 0.38], 0.3, 0.36, p)
    t.dalam(-4.9, -14.4, 0, 0, () => {
      t.dinding(0, 9.8, 0.42, H - 0.2, krem, [{ a: 2.4, b: 7.4, z0: 0.42, z1: 3.3, d: 0.18, kaca: { ...kacaBiasa, tirai: 0 }, kusen: { cat: kusenHitam, kolom: 6, baris: [0.74] }, lt: 0.42 }])
      for (const x of [0.35, 7.95]) { t.rinci.kotak(x, -0.09, 1.3, x + 1.5, 0, 2.4, cat(0x7a4a34, 0.1, B.kayu), "n"); t.rinci.kotak(x + 0.07, -0.1, 1.37, x + 1.43, -0.09, 2.33, cat(0xb9a88a, 0.2, B.polos), "n") }
    })
    for (const s of [-1, 1]) t.dalam(s > 0 ? 4.9 : -A - U, s > 0 ? -9.55 : -R + U, (-s * Math.PI) / 4, 0, () => t.dinding(0, 7.35, 0.42, H - 0.2, dadu))
    // ------------------------------------------ the raked lecture room that projects from the slanting side
    t.dalam(A + U, -R + U, Math.PI / 4, 0, () => {
      const L = LENGAN, d = oktagon ? 2.7 : 1.5, z0 = 1.05, zt = oktagon ? 8.2 : top, m = 4.2, j = t.kulit
      j.bidang([[0, -d, z0 + 1.9], [L, -d, z0 + 1.9], [L, -d, zt], [0, -d, zt]], dadu); j.bidang([[0, m, 0.1], [L, m, 0.1], [L, -d, z0 + 1.9], [0, -d, z0 + 1.9]], cat(0x9e9a90, 0.5))
      j.bidang([[0, m, 0.1], [0, -d, z0 + 1.9], [0, -d, zt], [0, m, zt]], dadu)
      j.bidang([[L, -d, z0 + 1.9], [L, m, 0.1], [L, m, zt], [L, -d, zt]], dadu)
      for (const x of [L / 3, (2 * L) / 3]) t.rinci.kotak(x - 0.025, -d - 0.025, z0 + 1.9, x + 0.025, -d, zt, cat(0xb27c67, 0.4), "nb")
      for (const x of [0.9, L - 0.9]) t.kulit.kotak(x - 0.2, -d + 0.5, -0.3, x + 0.2, -d + 0.9, z0 + 1.8, p, "ab")
      t.ac(L * (0.25 + 0.5 * a()), z0 + 2.7, -d); if (!oktagon) return
      // Oktagon: the room ends lower than the wings, a tiled band round it, its flat roof full of plant
      j.kotak(-0.15, -d - 0.25, zt, L + 0.15, -d + 0.1, zt + 0.95, lis, ""); for (const x of [-0.15, L - 0.1]) j.kotak(x, -d, zt, x + 0.25, 3, zt + 0.95, lis, "b")
      const dk = zt + 0.35; j.poligon([[0, -d], [L, -d], [L, 13.2], [0, 13.2]], dk, cat(0x8d887c, 0.85, B.dak))
      j.kotak(1.1, -d + 0.5, dk, L - 1.1, -d + 2.9, dk + 1.3, cat(0xa9bfc6, 0.5, B.seng, 0.9, 0.2), "b"); j.kotak(L / 2 - 1.75, 10.1, dk, L / 2 + 1.75, 10.5, dk + 1.2, cat(0xb04a4a, 0.4, B.polos))
      for (let i = 0; i < 5; i++) { const x = 0.7 + a() * (L - 1.6), y = 1.6 + a() * 9; j.kotak(x - 0.5, y - 0.4, dk + 0.1, x + 0.5, y + 0.4, dk + 1.05, cat(0xc6c7c2, 0.55, B.polos, 0.8, 0.15), "b"); t.rinci.cakram(x, y, dk + 1.06, 0.32, 12, cat(0x3b3e40, 0, B.polos)) }
      t.rinci.pipa([[0.5, 0.8, dk + 0.15], [0.5, 9, dk + 0.15], [L / 2, 10.6, dk + 0.15]], 0.05, 6, cat(0xb9b9b3, 0.4, B.polos)); j.silinder(L - 1, 8.6, dk, dk + 1.5, 0.55, 0.55, 14, cat(0x3f6fa8, 0.3, B.polos, 0.6))
    })
  })
  // -------------------------------------------------- roofs
  const dak = oktagon ? cat(0x5a524b, 0.65, B.dak) : cat(0x716c63, 0.9, B.dak), bub = cat(0x877f73, 0.5, B.polos)
  const lisplang = (p0: Xy, p1: Xy, q0: Xy, q1: Xy, d0: Xy, d1: Xy) => {
    lereng(t, [[p0[0], p0[1], top], [p1[0], p1[1], top], [q1[0], q1[1], ATAP], [q0[0], q0[1], ATAP]], lis)
    t.kulit.bidang([[d0[0], d0[1], top - 0.01], [d1[0], d1[1], top - 0.01], [p1[0], p1[1], top - 0.01], [p0[0], p0[1], top - 0.01]], p); t.kulit.balok([q0[0], q0[1], ATAP + 0.04], [q1[0], q1[1], ATAP + 0.04], 0.24, 0.14, lis, true)
    for (let i = 1, n = Math.max(2, Math.round(Math.hypot(p1[0] - p0[0], p1[1] - p0[1]) / 1.1)); i < n; i++) { const f = i / n, m = (u: Xy, v: Xy): Xy => [u[0] + (v[0] - u[0]) * f, u[1] + (v[1] - u[1]) * f], g = m(p0, p1), h = m(q0, q1); t.rinci.balok([g[0], g[1], top + 0.02], [h[0], h[1], ATAP], 0.05, 0.05, lis, false) }
  }
  if (oktagon) {
    const G = 3.05, zd = ATAP + 0.75, potong = (r: number, s: number): Xy => [(s * (r - G * Math.SQRT2)) / 2, -(r + G * Math.SQRT2) / 2]
    const uB = AB + RB, uT = AT + RT, uD = A + R
    for (let k = 0; k < 4; k++) {
      const P = (q: Xy) => putar(q, k), bk = potong(uB, 1), tk = potong(uT, 1), dk = potong(uD, 1), bl = potong(uB, -1), tl = potong(uT, -1), dl = potong(uD, -1)
      lisplang(P([-AB, -RB]), P([AB, -RB]), P([-AT, -RT]), P([AT, -RT]), P([-A, -R]), P([A, -R])); lisplang(P([AB, -RB]), P(bk), P([AT, -RT]), P(tk), P([A, -R]), P(dk)); lisplang(P(bl), P([-AB, -RB]), P(tl), P([-AT, -RT]), P(dl), P([-A, -R]))
      // the wing's roof: a shallow fan that climbs to the drum, bare walls towards the arms
      const i1: Xy = [2.45, -6.75], i0: Xy = [-2.45, -6.75], v = (q: Xy, z: number): V3 => { const w = P(q); return [w[0], w[1], z] }
      lereng(t, [v([-AT, -RT], ATAP), v([AT, -RT], ATAP), v(i1, zd), v(i0, zd)], dak); lereng(t, [v([AT, -RT], ATAP), v(tk, ATAP), v(i1, zd)], dak); lereng(t, [v(tl, ATAP), v([-AT, -RT], ATAP), v(i0, zd)], dak)
      t.kulit.bidang([v(tk, 7.6), v(i1, 7.6), v(i1, zd), v(tk, ATAP)], krem); t.kulit.bidang([v(i0, 7.6), v(tl, 7.6), v(tl, ATAP), v(i0, zd)], krem)
      for (const [m, n] of [[tk, i1], [tl, i0]] as const) t.kulit.balok(v(m, ATAP + 0.06), v(n, zd + 0.06), 0.26, 0.16, krem, true)
    }
    // the low drum: sixteen weathered panels, a dark square at the crown with a mast
    const ring = (r: number, z: number) => Array.from({ length: 33 }, (_, i): V3 => { const g = (i / 32) * Math.PI * 2; return [Math.cos(g) * r, Math.sin(g) * r, z] }), kubah = cat(0x89806f, 0.7, B.seng, 1, 0.05)
    t.kulit.silinder(0, 0, 7.6, zd + 0.35, 6.95, 6.95, 32, krem, false); t.kulit.kisi([ring(7.1, zd + 0.3), ring(4.6, zd + 0.72), ring(1.2, zd + 1.1), ring(0.05, zd + 1.12)], kubah)
    for (let i = 0; i < 16; i++) { const g = (i / 16) * Math.PI * 2; t.kulit.balok([Math.cos(g) * 7.1, Math.sin(g) * 7.1, zd + 0.33], [Math.cos(g) * 1.2, Math.sin(g) * 1.2, zd + 1.12], 0.1, 0.06, bub, false) }
    t.kulit.kotak(-0.95, -0.95, zd + 1, 0.95, 0.95, zd + 1.5, cat(0x4d4037, 0.5, B.polos)); t.kulit.silinder(0.1, 0.1, zd + 1.5, zd + 4.6, 0.045, 0.03, 8, cat(0xb9bcbd, 0.2, B.polos, 0.6, 0.6))
  } else {
    const luar = segi(AB, RB), atas = segi(AT, RT), dinding = segi(A, R), dalam = segi(0.05, 7.26), zd = ATAP + 0.75
    for (let i = 0; i < 8; i++) {
      const n = (i + 1) % 8, q0 = atas[i]!, q1 = atas[n]!, e0 = dalam[i]!, e1 = dalam[n]!
      lisplang(luar[i]!, luar[n]!, q0, q1, dinding[i]!, dinding[n]!)
      lereng(t, [[q0[0], q0[1], ATAP], [q1[0], q1[1], ATAP], [e1[0], e1[1], zd], [e0[0], e0[1], zd]], i % 2 ? { ...dak, w: 0x7d786d } : dak); t.kulit.balok([q0[0], q0[1], ATAP + 0.03], [e0[0], e0[1], zd + 0.03], 0.16, 0.05, bub, false)
    }
    // the cream lantern: a low pyramid turned on its corner
    const w = 7.3, kremAtap = cat(0xc9ab76, 0.45, B.polos), titik: Array<Xy> = [[0, -w], [w, 0], [0, w], [-w, 0]], pusat = 2.5
    t.tembok(titik, zd - 0.3, zd + 0.7, cat(0xd2c4a4, 0.5)); for (let i = 0; i < 4; i++) { const u = titik[i]!, v = titik[(i + 1) % 4]!, f = pusat / w; lereng(t, [[u[0], u[1], zd + 0.7], [v[0], v[1], zd + 0.7], [v[0] * f, v[1] * f, zd + 1.25], [u[0] * f, u[1] * f, zd + 1.25]], kremAtap); t.kulit.balok([u[0], u[1], zd + 0.72], [u[0] * f, u[1] * f, zd + 1.27], 0.14, 0.05, cat(0xb99c69, 0.4, B.polos), false) }
    const kecil = titik.map(([x, y]): Xy => [(x * pusat) / w, (y * pusat) / w]); t.tembok(kecil, zd + 1.1, zd + 1.7, cat(0x6d5a48, 0.4)); for (let i = 0; i < 4; i++) { const u = kecil[i]!, v = kecil[(i + 1) % 4]!; lereng(t, [[u[0], u[1], zd + 1.7], [v[0], v[1], zd + 1.7], [0, 0, zd + 2.3]], cat(0x6a5542, 0.5, B.polos)) }
    // stair heads at the middle of the slanting sides
    for (let k = 0; k < 4; k++) t.dalam(0, 0, Math.PI / 4 + (k * Math.PI) / 2, 0, () => {
      t.kulit.kotak(-2.05, -19.3, 10.6, 2.05, -15.5, 12.35, cat(0xe3e0d7, 0.6), "b"); lereng(t, [[-2.3, -19.6, 12.35], [2.3, -19.6, 12.35], [2.3, -15.2, 12.75], [-2.3, -15.2, 12.75]], cat(0x7a3f3a, 0.5, B.spandek)); t.kulit.bidang([[2.3, -15.2, 12.3], [-2.3, -15.2, 12.3], [-2.3, -15.2, 12.75], [2.3, -15.2, 12.75]], cat(0x7a3f3a, 0.4, B.polos))
      t.rinci.kotak(-1.4, -15.5, 11.5, -0.5, -15.44, 12.25, cat(0x3a3d3f, 0.2, B.polos), "k"); for (let i = 0; i < 2; i++) { const x = -1 + i * 2, y = -13.6 - a(); t.kulit.kotak(x - 0.5, y - 0.4, 11.6, x + 0.5, y + 0.4, 12.75, cat(0xc6c7c2, 0.55, B.polos, 0.8, 0.15), "b") }
    })
  }
}
