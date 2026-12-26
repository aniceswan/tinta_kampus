/**
 * Menumbuhkan purwarupa pohon: kerangka cabang yang mencari tempat daunnya, jari-jari cabang menurut jumlah daun yang
 * ditanggungnya, dan tajuk bergumpal dari kartu rumpun daun. Tiap jenis punya beberapa purwarupa dengan empat
 * tingkat rincian; satu kampus memakai purwarupa yang sama berkali-kali dengan putaran, ukuran dan warna berbeda.
 */
import { seeded } from "../geo.ts"
import { Jaring, type Cat, type V3 } from "./jaring.ts"
import { B } from "./lapis.ts"

/** Petak rumpun daun di public/nyata/daun.avif (alat-ub/daun.py). */
export const DAUN = [
  "lebar", "lonjong", "majemuk", "majemuk2", "perak", "hati", "araukaria", "pinus", "palem", "bugenvil", "bungur", "flamboyan", "kuning", "pagar", "semak", "rumput", "bambu",
  "pisang", "pakis", "kering", "tirai", "untai", "kongea", "pucuk", "jerami", "cemara", "roset", "kipas",
  "gantung", "serat", "udang", "kacang"
] as const
export type NamaDaun = (typeof DAUN)[number]
export const D = Object.fromEntries(DAUN.map((n, i) => [n, i])) as Record<NamaDaun, number>
/** Lapis yang tegak dari dasarnya: polanya tak boleh diulang dalam satu kartu. */
export const TEGAK: ReadonlySet<NamaDaun> = new Set(["araukaria", "palem", "semak", "rumput", "pisang", "pakis", "tirai", "untai", "kongea", "pucuk", "jerami", "cemara", "roset", "kipas"])
/** Lapis yang punya atas dan bawah tetapi boleh diulang: cerminannya hanya kiri-kanan (lihat PETAK_DAUN di bahan.ts). */
const BERARAH: ReadonlySet<NamaDaun> = new Set(["gantung", "serat", "udang"])
/** Setengah sisi satu petak rumpun (m): menentukan panjang daunnya, 8 cm pada daun majemuk sampai 16 cm pada daun lebar. */
const POLA: Partial<Record<NamaDaun, number>> = { lebar: 0.52, lonjong: 0.47, hati: 0.5, majemuk: 0.47, majemuk2: 0.42, perak: 0.38, bugenvil: 0.4, bungur: 0.46, flamboyan: 0.46, kuning: 0.44, gantung: 0.54, serat: 0.4, udang: 0.42, kacang: 0.18 }
const BERBUNGA: ReadonlySet<NamaDaun> = new Set(["bugenvil", "bungur", "flamboyan", "kuning", "kering"])

export interface Purwa {
  readonly tinggi: number
  readonly jari: number
  /** Lima atau enam tingkat rincian, dari yang terdekat. */
  readonly lod: ReadonlyArray<{ readonly daun: Jaring; readonly batang: Jaring }>
  /** Pohon yang diukur satu per satu berdiri dengan arah ini (rad) dan ukuran aslinya; yang lain diputar dan diskala. */
  readonly tetap?: number
}

/** Batang yang bentuknya diukur dari foto: sumbunya, benjolannya, dan dahan besar pertamanya. */
export interface Pokok {
  /** x, y, tinggi dan jari-jari (m) simpul sumbu, dari dalam tanah sampai tempat tajuk bermula. */
  readonly sumbu: ReadonlyArray<readonly [number, number, number, number]>
  /** Tinggi, arah (rad), setengah tinggi, setengah lebar (rad) dan tonjolan (m) tiap benjolan atau akar. */
  readonly benjol: ReadonlyArray<readonly [number, number, number, number, number]>
  /** Dahan besar: nomor simpul sumbu tempatnya keluar, jari-jari pangkalnya (m), lalu titik-titiknya. */
  readonly dahan: ReadonlyArray<readonly [number, number, ReadonlyArray<V3>]>
  /** Gumpal daun yang menjuntai di bawah tajuk: x, y, tinggi, jari-jari mendatar dan tegak (m). */
  readonly juntai: ReadonlyArray<readonly [number, number, number, number, number]>
  /** Pergeseran pusat tajuk dari kaki batang (m), dan arah pohonnya di peta (rad). */
  readonly tajuk: readonly [number, number]
  readonly arah: number
}

type Acak = () => number
const TAU = Math.PI * 2
const campur = (a: number, b: number, t: number) => a + (b - a) * t
const jepit = (v: number, a = 0, b = 1) => Math.max(a, Math.min(b, v))
const hex = (r: number, g: number, b: number) => (Math.round(jepit(r, 0, 255)) << 16) | (Math.round(jepit(g, 0, 255)) << 8) | Math.round(jepit(b, 0, 255))
/** Warna yang digeser terangnya (f) dan kuningnya (k). */
const ubah = (w: number, f: number, k = 0) => hex(((w >> 16) & 255) * f * (1 + 0.5 * k), ((w >> 8) & 255) * f * (1 + 0.18 * k), (w & 255) * f * (1 - 0.35 * k))
const norm = (x: number, y: number, z: number): V3 => {
  const l = Math.hypot(x, y, z) || 1
  return [x / l, y / l, z / l]
}
const gauss = (a: Acak) => (a() + a() + a() + a() - 2) * 0.87

/** Bagian kartu daun yang tersisa di tiap tingkat rincian; ukurannya membesar supaya kerapatannya tetap. */
const BAGIAN = [1, 0.36, 0.12, 0.034, 0.011, 0.0045] as const

// ---------------------------------------------------------------- the skeleton
interface Simpul {
  readonly p: V3
  readonly induk: number
  /** Panjang jalan dari akar. */
  readonly l: number
  /** Beban daun (jumlah ujung). */
  beban: number
  /** Jari-jari terbesar (m) dahan yang diukur, dan apa pun yang keluar darinya. */
  readonly maks?: number
}

/** Kerangka: tiap sasaran disambung ke simpul yang paling masuk akal (dekat, dan tak jauh dari akar). */
function rangka(acak: Acak, batang: ReadonlyArray<V3>, sasaran: ReadonlyArray<V3>, alfa: number, lengkung = 0.4, dahan: Pokok["dahan"] = []): Array<Simpul> {
  const s: Array<Simpul> = []
  batang.forEach((p, i) => {
    const q = batang[i - 1]
    s.push({ p, induk: i - 1, l: q ? s[i - 1]!.l + Math.hypot(p[0] - q[0], p[1] - q[1], p[2] - q[2]) : 0, beban: 0 })
  })
  for (const [dari, r, titik] of dahan) {
    let induk = dari
    titik.forEach((p, i) => { const o = s[induk]!; s.push({ p, induk, l: o.l + Math.hypot(p[0] - o.p[0], p[1] - o.p[1], p[2] - o.p[2]), beban: 0, maks: r * (1 - (0.45 * i) / titik.length) }); induk = s.length - 1 })
  }
  // foliage never grows from a measured trunk itself, only from its limbs
  const mulai = dahan.length ? batang.length : Math.max(1, Math.floor(batang.length * 0.45))
  // the same nodes as plain numbers: every target looks through all of them
  let datar = new Float64Array(4 * 4096), ada = 0
  for (const t of sasaran) {
    if (s.length * 4 > datar.length) { const b = new Float64Array(s.length * 8); b.set(datar); datar = b }
    for (; ada < s.length; ada++) { const n = s[ada]!, o = ada * 4; datar[o] = n.p[0]; datar[o + 1] = n.p[1]; datar[o + 2] = n.p[2]; datar[o + 3] = alfa * n.l }
    let best = mulai, bd = Infinity
    for (let i = mulai, o = mulai * 4; i < ada; i++, o += 4) {
      const dz = t[2] - datar[o + 2]!, jalan = datar[o + 3]!, sisa = bd - jalan - (dz < 0 ? -dz * 1.1 : 0)
      if (sisa <= 0) continue
      const dx = t[0] - datar[o]!, dy = t[1] - datar[o + 1]!
      if (dx * dx + dy * dy + dz * dz > sisa * sisa * 1.000001) continue
      // limbs grow outwards and up: joining a node that lies higher than the leaf costs extra
      const c = Math.hypot(dx, dy, dz) + jalan + (dz < 0 ? -dz * 1.1 : 0)
      if (c < bd) { bd = c; best = i }
    }
    const n = s[best]!, d = Math.hypot(t[0] - n.p[0], t[1] - n.p[1], t[2] - n.p[2])
    if (d < 0.05) continue
    const q = s[Math.max(0, n.induk)]!, lama = norm(n.p[0] - q.p[0], n.p[1] - q.p[1], n.p[2] - q.p[2] + 1e-6)
    const k = Math.max(2, Math.min(6, Math.ceil(d / 0.9))), c: V3 = [n.p[0] + (lama[0] * 0.55 + (t[0] - n.p[0]) / d * 0.3) * d * lengkung, n.p[1] + (lama[1] * 0.55 + (t[1] - n.p[1]) / d * 0.3) * d * lengkung, n.p[2] + (lama[2] * 0.45 + 0.4) * d * lengkung]
    let induk = best
    for (let i = 1; i <= k; i++) {
      const u = i / k, a = (1 - u) * (1 - u), b = 2 * u * (1 - u), e = u * u, g = i < k ? 0.035 * d : 0
      const p: V3 = [n.p[0] * a + c[0] * b + t[0] * e + gauss(acak) * g, n.p[1] * a + c[1] * b + t[1] * e + gauss(acak) * g, n.p[2] * a + c[2] * b + t[2] * e + gauss(acak) * g]
      const o = s[induk]!
      s.push({ p, induk, l: o.l + Math.hypot(p[0] - o.p[0], p[1] - o.p[1], p[2] - o.p[2]), beban: 0, ...(o.maks === undefined ? {} : { maks: o.maks * 0.86 }) })
      induk = s.length - 1
    }
  }
  return s
}

/** Batang yang diukur: kulitnya digulung dengan ukuran tetap, jadi benjolan tidak menarik polanya. `l`: tingkat rincian. */
function tulisPokok(j: Jaring, o: Pokok, l: number, kulit: Cat, fase: number) {
  const S = o.sumbu, n = [30, 14, 8, 5, 4][l]!, langkah = [0.11, 0.25, 0.5, 1, 1.6][l]!, z0 = S[0]![2], z1 = S.at(-1)![2], m = Math.ceil((z1 - z0) / langkah)
  // a smooth curve through the measured points
  const di = (z: number): readonly [number, number, number] => {
    let i = 0; while (i + 2 < S.length && S[i + 1]![2] < z) i++
    const a = S[Math.max(0, i - 1)]!, b = S[i]!, c = S[i + 1]!, d = S[Math.min(S.length - 1, i + 2)]!, t = jepit((z - b[2]) / (c[2] - b[2])), H = c[2] - b[2]
    const jalan = (k: 0 | 1 | 3) => { const p = ((c[k] - a[k]) / Math.max(0.05, c[2] - a[2])) * H, q = ((d[k] - b[k]) / Math.max(0.05, d[2] - b[2])) * H, u = t * t, w = u * t; return b[k] * (2 * w - 3 * u + 1) + p * (w - 2 * u + t) + c[k] * (3 * u - 2 * w) + q * (w - u) }
    return [jalan(0), jalan(1), jalan(3)]
  }
  const titik = (z: number, g: number): V3 => {
    const [x, y, r] = di(z); let R = r
    for (const [h, arah, th, tg, b] of o.benjol) { const d = Math.atan2(Math.sin(g - arah), Math.cos(g - arah)), q = ((z - h) / th) ** 2 + (d / tg) ** 2; R += b * (th > 0.38 ? 0.4 * Math.exp(-q) + 0.6 * Math.sqrt(Math.max(0, 1 - q * 0.92)) : Math.exp(-q)) }
    // roots spread at the foot; above, the bark waves a little
    const kaki = Math.exp(-Math.max(0, z + 0.05) * 3.2)
    R *= 1 + kaki * 0.16 * Math.sin(g * 5 + fase) + 0.022 * Math.sin(g * 3 + fase + z * 1.7) + 0.014 * Math.sin(g * 7 - z * 2.6 + fase * 2) + 0.01 * Math.sin(z * 9 + g * 2)
    return [x + Math.cos(g) * R, y + Math.sin(g) * R, z]
  }
  const awal = j.titik, e = 0.03
  for (let i = 0; i <= m; i++) {
    const z = z0 + ((z1 - z0) * i) / m
    for (let k = 0; k <= n; k++) {
      const g = (k / n) * TAU, p = titik(z, g), a = titik(z, g - e), b = titik(z, g + e), c = titik(z - e, g), d = titik(z + e, g), ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = d[0] - c[0], vy = d[1] - c[1], vz = d[2] - c[2]
      const terang = 1 + 0.18 * Math.sin(g * 2.3 + z * 1.9 + fase) * Math.sin(z * 2.7 - g + fase * 3) + 0.1 * Math.sin(g * 9 + z * 7 + fase)
      // where the bark has just come off, the wood shows orange-tan, in upright patches
      const lepas = jepit((Math.sin(g * 5 + fase * 1.7 + 0.8 * Math.sin(z * 2.1)) * Math.sin(z * 2.6 + g * 1.3 + fase) + 0.35 * Math.sin(g * 13 + z * 5)) * 2.6 - 1.7) * 0.75
      const [nx, ny, nz] = norm(uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx)
      j.v(p[0], p[1], p[2], nx, ny, nz, (k / n) * 3.6, z * 1.45, { ...kulit, w: hex(((kulit.w >> 16) & 255) * terang * (1 + 0.1 * lepas), ((kulit.w >> 8) & 255) * terang * (1 - 0.16 * lepas), (kulit.w & 255) * terang * (1 - 0.42 * lepas)) })
    }
  }
  // it closes in a rounded shoulder from which the limbs come out
  const [px, py, pr] = di(z1), B = l < 2 ? 4 : 1
  for (let i = 1; i <= B; i++) for (let k = 0; k <= n; k++) { const f = (i / B) * 1.5, g = (k / n) * TAU, c = Math.cos(f), r = pr * c; j.v(px + Math.cos(g) * r, py + Math.sin(g) * r, z1 + pr * 1.1 * Math.sin(f), Math.cos(g) * c, Math.sin(g) * c, Math.sin(f), (k / n) * 3.6, (z1 + pr * f) * 1.45, kulit) }
  for (let i = 0; i < m + B; i++) for (let k = 0; k < n; k++) { const a = awal + i * (n + 1) + k, b = a + 1, c = b + n + 1, d = a + n + 1; j.i3(a, b, c); j.i3(a, c, d) }
}

/** Tulis cabang sebagai pipa: anak yang paling berat meneruskan pipa induknya. */
function tulisBatang(j: Jaring, s: ReadonlyArray<Simpul>, dasar: number, tipis: number, sisi: number, kulit: Cat, opsi: { akar?: number; fase?: number; pokok?: number; min?: number; ukur?: readonly [Pokok, number] } = {}) {
  const anak: Array<Array<number>> = s.map(() => [])
  s.forEach((n, i) => { if (n.induk >= 0) anak[n.induk]!.push(i) })
  const b = new Float64Array(s.length)
  for (let i = s.length - 1; i >= 0; i--) {
    if (b[i] === 0) b[i] = 1
    const p = s[i]!.induk
    if (p >= 0) b[p] = b[p]! + b[i]!
  }
  const jari = (i: number) => Math.min(s[i]!.maks ?? 9, Math.max(opsi.min ?? 0.006, dasar * Math.pow(b[i]! / b[0]!, 1 / 2.25)))
  const jalan: Array<[number, number, number?]> = [[-1, 0]]
  while (jalan.length) {
    const [dari, i0, lanjut] = jalan.pop()!
    const p: Array<V3> = [], r: Array<number> = []
    if (dari >= 0) { p.push(s[dari]!.p); r.push(lanjut ?? Math.min(jari(dari) * 0.9, jari(i0) * (s[i0]!.maks === undefined ? 1.35 : 2))) }
    let i = i0, sambung = -1
    for (;;) {
      const n = s[i]!, R = jari(i)
      if (R < tipis && p.length > 0) break
      // wood tapers from fork to fork instead of dropping to its next size at once
      const o = p.at(-1), turun = o ? r.at(-1)! * Math.exp(-Math.hypot(n.p[0] - o[0], n.p[1] - o[1], n.p[2] - o[2]) / 1.1) : 0
      p.push(n.p); r.push(Math.max(R, Math.min(turun, s[i]!.maks ?? 9)))
      const a = anak[i]!
      // a limb that ends here runs out to a point, not to a sawn-off stump
      if (a.length === 0) { r[r.length - 1] = R; break }
      let utama = a[0]!
      for (const k of a) if (b[k]! > b[utama]!) utama = k
      for (const k of a) if (k !== utama && jari(k) >= tipis) jalan.push([i, k])
      // the trunk ends where the crown begins: what goes on from there is a limb like the others
      if (dari < 0 && utama >= (opsi.pokok ?? Infinity)) { if (opsi.ukur) jalan.push([i, utama]); else { sambung = utama; jalan.push([i, utama, r.at(-1)!]) } break }
      i = utama
    }
    if (p.length < 2) continue
    const R0 = r[dari >= 0 ? 1 : 0]!, n = dari < 0 ? sisi : Math.max(3, Math.min(sisi, Math.round(sisi * Math.pow(R0 / dasar, 0.55))))
    if (dari < 0 && opsi.ukur) tulisPokok(j, opsi.ukur[0], opsi.ukur[1], kulit, opsi.fase ?? 0)
    else if (dari < 0) {
      if (sambung >= 0) {
        // its end runs on inside the main limb, or its open rim would stand there like a collar
        const o = p.at(-1)!, q = s[sambung]!.p, R1 = r.at(-1)!, R2 = Math.max(jari(sambung), R1 * Math.exp(-Math.hypot(q[0] - o[0], q[1] - o[1], q[2] - o[2]) / 1.1))
        p.push([campur(o[0], q[0], 0.4), campur(o[1], q[1], 0.4), campur(o[2], q[2], 0.4)], q); r.push(campur(R1, R2, 0.4) * 0.92, R2 * 0.7)
      }
      // the trunk: roots flare out at the ground in uneven ribs
      const ak = opsi.akar ?? 0.7, f = opsi.fase ?? 0
      const naik = (z: number) => ak * Math.exp(-Math.max(0, z) / (dasar * 1.5 + 0.12))
      j.pipa(p, (q) => r[q]! * (1 + 0.45 * naik(p[q]![2])), n, kulit, false, (q, a) => 1 + naik(p[q]![2]) * (0.34 * Math.cos(a * 4 + f) + 0.2 * Math.cos(a * 7 + f * 2.3)) + 0.04 * Math.sin(a * 3 + p[q]![2] * 0.8 + f))
    } else {
      // limbs inside the crown stand in its shade; one that leaves the trunk starts in the trunk's own colour
      const teduh = campur(0.66, 0.96, jepit(R0 / dasar)), g = { ...kulit, w: ubah(kulit.w, teduh) }
      j.pipa(p, (q) => r[q]!, n, dari < (opsi.pokok ?? 0) ? (q) => (q < 3 ? { ...kulit, w: ubah(kulit.w, campur(1, teduh, q / 3)) } : g) : g, false)
    }
  }
}

// ---------------------------------------------------------------- leaves
export interface Kartu {
  readonly c: V3
  /** Arah muka kartu dan pusat gumpalan yang menentukan cahayanya. */
  readonly hadap: V3
  readonly pusat: V3
  readonly s: number
  readonly putar: number
  readonly lapis: NamaDaun
  readonly w: number
  /** 0 di permukaan tajuk … 1 jauh di dalam. */
  readonly dalam: number
  readonly lentur?: number
  /** Setengah sisi satu rumpun daun (m); kartu yang lebih besar mengulang polanya supaya daunnya tetap seukuran. */
  readonly pola?: number
}

/** Satu kartu rumpun daun; `cembung` memberi titik tengah yang menonjol (4 segitiga). */
export function tulisKartu(j: Jaring, k: Kartu, besar = 1, cembung = false, ragam = 0.5) {
  const [nx, ny, nz] = k.hadap, datar = Math.hypot(nx, ny)
  // two directions across the card
  let ax: number, ay: number, az: number
  if (datar < 0.05) { ax = 1; ay = 0; az = 0 } else { ax = -ny / datar; ay = nx / datar; az = 0 }
  const bx = ny * az - nz * ay, by = nz * ax - nx * az, bz = nx * ay - ny * ax
  const c = Math.cos(k.putar), s = Math.sin(k.putar), h = k.s * besar
  // a large card repeats the cluster across itself, so the leaves keep their size at every level (see petakDaun)
  const ulang = TEGAK.has(k.lapis) ? 1 : Math.max(1, Math.min(8, Math.round(h / (k.pola ?? POLA[k.lapis] ?? 0.33))))
  const cat: Cat = { b: D[k.lapis] + 32 * (ulang - 1), w: k.w, k: jepit(k.dalam), m: k.lentur ?? 0.6, r: ragam * 2, e: BERBUNGA.has(k.lapis) ? 1 : 0 }
  const titik = (u: number, v: number, maju: number) => {
    const p = (u * c - v * s) * h, q = (u * s + v * c) * h, m = maju * h
    const x = k.c[0] + ax * p + bx * q + nx * m, y = k.c[1] + ay * p + by * q + ny * m, z = k.c[2] + az * p + bz * q + nz * m
    const n = norm((x - k.pusat[0]) + nx * h * 0.35, (y - k.pusat[1]) + ny * h * 0.35, (z - k.pusat[2]) + nz * h * 0.35)
    return j.v(x, y, z, n[0], n[1], n[2], (u + 1) / 2, (1 - v) / 2, cat)
  }
  const m = cembung ? -0.2 : 0, p0 = titik(-1, -1, m), p1 = titik(1, -1, m), p2 = titik(1, 1, m), p3 = titik(-1, 1, m)
  if (cembung) {
    const o = titik(0, 0, 0.16)
    j.i3(o, p0, p1); j.i3(o, p1, p2); j.i3(o, p2, p3); j.i3(o, p3, p0)
  } else { j.i3(p0, p1, p2); j.i3(p0, p2, p3) }
}

/** Helai panjang (pelepah palem, daun pisang, cabang araukaria): dua sisi terlipat di sepanjang jalurnya. */
export function tulisHelai(j: Jaring, p: ReadonlyArray<V3>, samping: V3, lebar: number, lipat: number, lapis: NamaDaun, w: number, dalam: number, lentur: number, pusat: V3 | null) {
  const cat: Cat = { b: D[lapis], w, k: jepit(dalam), m: lentur, r: 1 }
  const n = p.length, baris: Array<[number, number, number]> = []
  for (let i = 0; i < n; i++) {
    const a = p[Math.max(0, i - 1)]!, b = p[Math.min(n - 1, i + 1)]!, q = p[i]!, d = norm(b[0] - a[0], b[1] - a[1], b[2] - a[2])
    const t = samping[0] * d[0] + samping[1] * d[1] + samping[2] * d[2], s = norm(samping[0] - d[0] * t, samping[1] - d[1] * t, samping[2] - d[2] * t)
    let u: V3 = [s[1] * d[2] - s[2] * d[1], s[2] * d[0] - s[0] * d[2], s[0] * d[1] - s[1] * d[0]]
    if (u[2] < 0) u = [-u[0], -u[1], -u[2]]
    const c = Math.cos(lipat), f = Math.sin(lipat), v = 1 - i / (n - 1), L = lebar / 2
    const nm = (x: number, y: number, z: number): V3 => pusat ? norm(x - pusat[0] + u[0] * 0.4, y - pusat[1] + u[1] * 0.4, z - pusat[2] + u[2] * 0.4) : u
    const kiri: V3 = [q[0] - s[0] * L * c - u[0] * L * f, q[1] - s[1] * L * c - u[1] * L * f, q[2] - s[2] * L * c - u[2] * L * f]
    const kanan: V3 = [q[0] + s[0] * L * c - u[0] * L * f, q[1] + s[1] * L * c - u[1] * L * f, q[2] + s[2] * L * c - u[2] * L * f]
    const na = nm(...kiri), nb = nm(...q), nc = nm(...kanan)
    baris.push([
      j.v(kiri[0], kiri[1], kiri[2], na[0] - s[0] * 0.3, na[1] - s[1] * 0.3, na[2] - s[2] * 0.3, 0, v, cat), j.v(q[0], q[1], q[2], nb[0], nb[1], nb[2], 0.5, v, cat),
      j.v(kanan[0], kanan[1], kanan[2], nc[0] + s[0] * 0.3, nc[1] + s[1] * 0.3, nc[2] + s[2] * 0.3, 1, v, cat)
    ])
  }
  for (let i = 0; i + 1 < n; i++) {
    const a = baris[i]!, b = baris[i + 1]!
    j.i3(a[0], a[1], b[1]); j.i3(a[0], b[1], b[0]); j.i3(a[1], a[2], b[2]); j.i3(a[1], b[2], b[1])
  }
}

// ---------------------------------------------------------------- broad-leaved trees
interface Gumpal { readonly c: V3; readonly a: number; readonly b: number }

export interface Lebat {
  readonly H: number
  readonly R: number
  /** Tinggi cabang pertama dan alas tajuk (m). */
  readonly cabang: number
  readonly dasar: number
  /** Jari-jari batang setinggi dada. */
  readonly batang: number
  readonly condong?: number
  readonly bentuk: "kubah" | "payung" | "lonjong" | "bulat" | "tingkat"
  readonly gumpal: number
  readonly kartu: number
  /** Setengah sisi kartu daun (m). */
  readonly s: number
  readonly daun: ReadonlyArray<readonly [NamaDaun, number]>
  readonly warna: ReadonlyArray<number>
  readonly bunga?: readonly [NamaDaun, number]
  readonly kulit: Cat
  readonly akar?: number
  /** Batang ganda dari tanah. */
  readonly rumpun?: number
  /** Pohon yang meranggas: banyaknya ujung ranting telanjang yang ikut digambar, dan polong kering yang menggantung. */
  readonly gundul?: number
  readonly polong?: number
  /** Batang yang diukur menggantikan batang yang ditumbuhkan. */
  readonly pokok?: Pokok
}

function gumpalan(a: Acak, o: Lebat): Array<Gumpal> {
  const g: Array<Gumpal> = [], tz = (o.H - o.dasar) / 2, cz = o.dasar + tz
  const n = o.gumpal
  if (o.bentuk === "tingkat") {
    // flat storeys of foliage on whorls of level branches, each smaller than the one below
    const T = Math.max(4, Math.round(n / 6))
    for (let i = 0; i < T; i++) {
      const f = i / (T - 1), R = o.R * (1 - 0.8 * f ** 1.15), z = o.dasar + (o.H - o.dasar) * f, m = f > 0.95 ? 1 : f > 0.6 ? 4 : 6
      for (let k = 0; k < m; k++) { const sd = (k / m) * TAU + i * 1.1 + a() * 0.35, r = m === 1 ? 0 : R * campur(0.5, 0.68, a()), q = m === 1 ? o.R * 0.2 : R * campur(0.33, 0.43, a()); g.push({ c: [Math.cos(sd) * r, Math.sin(sd) * r, z + gauss(a) * 0.12 + r * 0.05], a: q, b: Math.max(0.2, q * 0.13) }) }
      if (m > 1) g.push({ c: [0, 0, z + 0.1], a: R * 0.3, b: 0.2 })
    }
    return g
  }
  for (let i = 0; i < n; i++) {
    const f = (i + 0.5) / n, sd = i * 2.39996 + a() * 0.5
    if (o.bentuk === "payung") {
      const r = o.R * 0.76 * Math.sqrt(f) * (0.92 + 0.16 * a()), k = o.R * campur(0.24, 0.34, a())
      const z = o.H - k * 0.5 - (r / o.R) ** 2 * (o.H - o.dasar) * 0.62 - a() * 0.4
      g.push({ c: [Math.cos(sd) * r, Math.sin(sd) * r, z], a: k, b: k * 0.5 })
    } else {
      // from the top down past the widest part
      const z = 1 - f * (o.bentuk === "bulat" ? 1.7 : 1.5), rr = Math.sqrt(Math.max(0, 1 - z * z))
      const lebar = o.bentuk === "lonjong" ? 0.58 : 0.67, k = o.R * campur(0.27, 0.41, a())
      const r = o.R * lebar * rr * (0.82 + 0.34 * a())
      g.push({ c: [Math.cos(sd) * r, Math.sin(sd) * r, cz + z * (tz - k * 0.72) + gauss(a) * 0.5], a: k, b: k * campur(0.62, 0.85, a()) })
    }
  }
  return g
}

/** Satu ranting berdaun di tepi gumpal: letaknya, arah pucuknya, dan seberapa dalam ia di tajuk. */
interface Ranting { readonly c: V3; readonly d: V3; readonly dalam: number }

/**
 * Pohon berdaun lebar: tajuk dari beberapa gumpal yang saling menaungi, tiap gumpal dari puluhan ranting, dan tiap
 * ranting sebuah payung kecil dari lima kartu daun: pucuknya menghadap cahaya, perutnya gelap, dan langit tampak di sela-selanya.
 */
export function lebat(benih: number, o: Lebat): Purwa {
  const a = seeded(benih), P = o.pokok, [ox, oy] = P?.tajuk ?? [0, 0], g = [...gumpalan(a, o).map((q): Gumpal => (P ? { ...q, c: [q.c[0] + ox, q.c[1] + oy, q.c[2]] } : q)), ...(P?.juntai ?? []).map(([x, y, z, r, t]): Gumpal => ({ c: [x, y, z], a: r, b: t }))], tz = (o.H - o.dasar) / 2, pusat: V3 = [ox, oy, o.dasar + tz * 0.8]
  const luas = g.map((q) => q.a * q.a), total = luas.reduce((x, y) => x + y, 0), DAUN_RANTING = o.gundul ? 2 : 5, rr = o.s * 1.06
  const pucuk: Array<Kartu> = [], samping: Array<Kartu> = [], ujung: Array<V3> = [], ranting: Array<Ranting> = []
  const jenis = () => {
    let t = a() * o.daun.reduce((x, [, w]) => x + w, 0)
    for (const [n, w] of o.daun) { t -= w; if (t <= 0) return n }
    return o.daun[0]![0]
  }
  const acakUrut = <T>(l: Array<T>) => { for (let i = l.length - 1; i > 0; i--) { const k = Math.floor(a() * (i + 1)), t = l[i]!; l[i] = l[k]!; l[k] = t } return l }
  g.forEach((q, i) => {
    const n = Math.max(3, Math.round((o.kartu * luas[i]!) / total / DAUN_RANTING)), f0 = a(), f1 = a()
    let dapat = 0
    for (let k = 0; k < n * 3 && dapat < n; k++) {
      // evenly spread over the clump, some inside it, a few stick out and make the outline ragged
      const z = 1 - 2 * ((k * 0.7548777 + f0) % 1), th = ((k * 0.5698403 + f1) % 1) * TAU + gauss(a) * 0.12, r = Math.sqrt(Math.max(0, 1 - z * z)), u = a()
      const lapis = u < 0.17 ? campur(0.35, 0.75, a()) : u < 0.33 ? campur(1.06, 1.32, a()) : campur(0.82, 1.04, a())
      const d: V3 = [Math.cos(th) * r, Math.sin(th) * r, z < 0 ? z * 0.72 : z]
      const c: V3 = [q.c[0] + d[0] * q.a * lapis, q.c[1] + d[1] * q.a * lapis, q.c[2] + d[2] * q.b * lapis]
      let tutup = 0, buang = false
      for (let m = 0; m < g.length; m++) {
        if (m === i) continue
        const h = g[m]!, t = Math.hypot((c[0] - h.c[0]) / h.a, (c[1] - h.c[1]) / h.a, (c[2] - h.c[2]) / h.b)
        if (t < 0.62) { buang = true; break }
        tutup += Math.max(0, 1.4 - t) * 0.55 * (h.c[2] > c[2] ? 1.35 : 0.7)
      }
      if (buang) continue
      dapat++
      const luar = jepit(Math.hypot((c[0] - ox) / o.R, (c[1] - oy) / o.R, (c[2] - pusat[2]) / (tz * 1.25)))
      const bawah = jepit((pusat[2] - c[2]) / tz) * (1 - 0.4 * luar)
      const dalam = jepit(0.04 + Math.max(0, 1 - lapis) * 0.95 + tutup * 0.5 + bawah * 0.3 + (d[2] < 0 ? -d[2] * 0.2 : 0) + (1 - luar) * 0.28, 0, 0.9)
      const arah = norm(d[0] + gauss(a) * 0.4, d[1] + gauss(a) * 0.4, d[2] * 0.75 + 0.34 + gauss(a) * 0.32)
      ranting.push({ c, d: arah, dalam })
      // colour goes by the spray: here and there a flush of young, light leaves
      const flush = a() < 0.075 && dalam < 0.45, w0 = o.warna[Math.floor(a() * o.warna.length)]!, muda = flush ? 1.1 : jepit((c[2] - o.dasar) / (o.H - o.dasar)) * 0.4 + (a() - 0.5) * 0.5, terang = campur(0.84, 1.14, a()) * (flush ? 1.22 : 1)
      const berbunga = o.bunga !== undefined && a() < o.bunga[1] * (d[2] > -0.1 ? 1.15 : 0.35) * (1 - dalam * 0.6), lp = jenis()
      // two directions across the spray
      const ds = Math.hypot(arah[0], arah[1]) || 1, ux: V3 = [-arah[1] / ds, arah[0] / ds, 0], uy: V3 = [arah[1] * ux[2] - arah[2] * ux[1], arah[2] * ux[0] - arah[0] * ux[2], arah[0] * ux[1] - arah[1] * ux[0]]
      const poros: V3 = [campur(c[0] - arah[0] * rr * 1.15, q.c[0], 0.3), campur(c[1] - arah[1] * rr * 1.15, q.c[1], 0.3), campur(c[2] - arah[2] * rr * 1.15, q.c[2] - q.b * 0.2, 0.3)], sd0 = a() * TAU
      for (let e = 0; e < DAUN_RANTING; e++) {
        const sd = sd0 + ((e - 1) / (DAUN_RANTING - 1)) * TAU + gauss(a) * 0.25, cs = Math.cos(sd), sn = Math.sin(sd), t: V3 = [ux[0] * cs + uy[0] * sn, ux[1] * cs + uy[1] * sn, ux[2] * cs + uy[2] * sn]
        const maju = e === 0 ? 0.34 : campur(-0.34, 0.04, a()), keluar = e === 0 ? 0 : campur(0.42, 0.68, a()), lereng = e === 0 ? 0.16 : campur(0.75, 1.35, a())
        const redup = jepit(dalam + (e === 0 ? 0 : 0.1 + (t[2] < 0 ? -t[2] * 0.2 : 0)), 0, 0.95), arahnya = BERARAH.has(lp)
        ;(e === 0 ? pucuk : samping).push({
          c: [c[0] + arah[0] * rr * maju + t[0] * rr * keluar, c[1] + arah[1] * rr * maju + t[1] * rr * keluar, c[2] + arah[2] * rr * maju + t[2] * rr * keluar],
          // hanging leaves are seen from the side and keep their own up and down
          hadap: norm(arah[0] + t[0] * lereng, arah[1] + t[1] * lereng, (arah[2] + t[2] * lereng) * (arahnya ? 0.45 : 1)), pusat: poros, s: o.s * campur(0.8, 1.16, a()), putar: arahnya ? gauss(a) * 0.35 : a() * TAU,
          lapis: berbunga && a() < 0.8 ? o.bunga![0] : lp, w: ubah(w0, terang * campur(0.94, 1.06, a()) * (1 - redup * 0.18), muda * 0.35), dalam: redup
        })
      }
    }
    ujung.push([q.c[0], q.c[1], q.c[2] - q.b * 0.25])
  })
  // the far levels keep the tips of the sprays and drop their sides first
  const kartu = [...acakUrut(pucuk), ...acakUrut(samping)]
  acakUrut(ranting)
  // the wood: trunk, limbs to each clump, then branches and twigs
  const halus = o.gundul ? 0.42 : 1
  const c1 = (o.condong ?? 0) * (a() - 0.5) * 2, c2 = (o.condong ?? 0) * (a() - 0.5) * 2, puncak = o.bentuk === "payung" || o.bentuk === "bulat" ? o.cabang * 1.12 : o.bentuk === "tingkat" ? o.H * 0.95 : campur(o.cabang, o.H, o.bentuk === "lonjong" ? 0.62 : 0.36)
  const pokok = (kx: number, ky: number, mir: number, arah: number): Array<V3> => {
    const zs = [-0.5, 0, 0.12, 0.3, 0.6, 1.1]
    for (let z = 1.9; z < puncak; z += Math.max(0.7, o.H * 0.06)) zs.push(z)
    zs.push(puncak)
    return zs.map((z) => { const t = z / puncak; return [kx + c1 * t * t + Math.cos(arah) * mir * z + gauss(a) * 0.035 * o.H * 0.1 * Math.max(0, t), ky + c2 * t * t + Math.sin(arah) * mir * z + gauss(a) * 0.035 * o.H * 0.1 * Math.max(0, t), z] })
  }
  const dahan: Array<V3> = [...ujung].sort((p, q) => Math.hypot(p[0], p[1], p[2] - o.cabang) - Math.hypot(q[0], q[1], q[2] - o.cabang))
  for (const q of g) for (let i = 0; i < 7; i++) { const z = 1 - 1.5 * a(), t = a() * TAU, r = Math.sqrt(Math.max(0, 1 - z * z)); dahan.push([q.c[0] + Math.cos(t) * r * q.a * 0.66, q.c[1] + Math.sin(t) * r * q.a * 0.66, q.c[2] + z * q.b * 0.62]) }
  for (const q of ranting.slice(0, 280)) dahan.push([q.c[0] - q.d[0] * rr * 0.35, q.c[1] - q.d[1] * rr * 0.35, q.c[2] - q.d[2] * rr * 0.35])
  for (let i = 0; i < (o.gundul ?? 0); i++) { const q = g[Math.floor(a() * g.length)]!, z = 1 - 1.75 * a(), t = a() * TAU, r = Math.sqrt(Math.max(0, 1 - z * z)), k = campur(0.72, 1.16, a()); dahan.push([q.c[0] + Math.cos(t) * r * q.a * k, q.c[1] + Math.sin(t) * r * q.a * k, q.c[2] + z * q.b * k]) }
  const pohon: Array<ReadonlyArray<Simpul>> = [], panjangPokok: Array<number> = []
  const banyak = o.rumpun ?? 1
  for (let k = 0; k < banyak; k++) {
    const arah = (k / banyak) * TAU + a(), tepi = banyak > 1 ? o.batang * 1.5 : 0
    const milik = banyak === 1 ? dahan : dahan.filter((p) => { const t = Math.atan2(p[1], p[0]) - arah, d = Math.atan2(Math.sin(t), Math.cos(t)); return Math.abs(d) <= Math.PI / banyak + 0.2 })
    const batangnya = P ? P.sumbu.map(([x, y, z]): V3 => [x, y, z]) : pokok(Math.cos(arah) * tepi, Math.sin(arah) * tepi, banyak > 1 ? 0.13 : 0, arah); panjangPokok.push(batangnya.length)
    pohon.push(rangka(a, batangnya, milik, o.bentuk === "payung" ? 0.22 : 0.38, o.gundul ? 0.85 : 0.4, P?.dahan))
  }
  const lod = [0, 1, 2, 3, 4, 5].map((l) => {
    const batang = new Jaring(), daun = new Jaring()
    if (l < 5) pohon.forEach((p, i) => tulisBatang(batang, p, o.batang * (banyak > 1 ? 0.62 : 1), [0.012, 0.045, 0.11, 0.3, 0.55][l]! * (o.batang > 0.16 ? 1 : 0.5) * halus, [12, 7, 4, 3, 3][l]!, o.kulit, { akar: l < 2 ? (o.akar ?? 0.7) : 0.3, fase: benih + i * 2, pokok: panjangPokok[i]!, ...(o.gundul ? { min: 0.0095 } : {}), ...(P ? { ukur: [P, l] as const } : {}) }))
    const n = Math.round(kartu.length * BAGIAN[l]!), besar = Math.pow(kartu.length / n, 0.47)
    for (let i = 0; i < n; i++) tulisKartu(daun, kartu[i]!, besar, l === 0, (i * 0.618) % 1)
    if (l < 3) for (let i = 0; i < (o.polong ?? 0); i += 1 + l) { const q = ranting[(i * 7) % ranting.length]!.c, b = ((i * 0.618) % 1) * 0.9 - 0.45, p = 0.24 + 0.2 * ((i * 0.377) % 1), x = q[0] + b, y = q[1] + ((i * 0.731) % 1) * 0.9 - 0.45, z = q[2] - 0.1; batang.pipa([[x, y, z], [x + b * 0.1, y + 0.02, z - p * 0.5], [x + b * 0.06, y + 0.05, z - p]], (k) => [0.006, 0.021, 0.008][k]!, 3, { b: B.polos, w: i % 3 ? 0x3d2c22 : 0x584031, k: 0.4 }, false) }
    return { daun, batang }
  })
  return { tinggi: o.H, jari: o.R, lod, ...(P ? { tetap: P.arah } : {}) }
}

// ---------------------------------------------------------------- pines
/** Garis luar tajuk tusam tua: jari-jari (bagian dari R) menurut tingginya (bagian dari H). */
const TAJUK_TUSAM = [[0.3, 0.3], [0.4, 0.82], [0.5, 1], [0.62, 0.96], [0.75, 0.82], [0.87, 0.6], [0.95, 0.36], [1, 0.1]] as const
/**
 * Tusam (Pinus merkusii) tua: batang tinggi yang telanjang di bawah; dahannya mendatar dan tiap ujungnya bantalan jarum
 * yang berjumbai, sehingga tajuknya berlapis-lapis dengan langit di antaranya.
 */
export function tusam(benih: number, H: number, R: number): Purwa {
  const a = seeded(benih), mx = gauss(a) * 0.9, my = gauss(a) * 0.9, poros = (z: number): V3 => [mx * (z / H) ** 2 + 0.16 * Math.sin(z * 0.31), my * (z / H) ** 2 + 0.16 * Math.cos(z * 0.27), z]
  interface Jumbai { readonly p: V3; readonly d: V3; readonly dalam: number; readonly w: number; readonly s: number; readonly z: number }
  const dahan: Array<{ readonly p: Array<V3>; readonly r: ReadonlyArray<number>; readonly t: number }> = [], jumbai: Array<Jumbai> = [], n = 54, warna = [0x65753f, 0x728248, 0x596937, 0x7c8b4f]
  for (let i = 0; i < n; i++) {
    const t = i / (n - 1), z0 = H * campur(0.35, 0.965, Math.pow(t, 0.92)), l = R * garisLuar(TAJUK_TUSAM, z0 / H) * campur(0.62, 1.1, a()), th = i * 2.39996 + gauss(a) * 0.35, naik = campur(0.2, 0.95, t * t) + gauss(a) * 0.1, q0 = poros(z0), lk = gauss(a) * 0.25
    const P = (u: number): V3 => { const g = th + lk * u; return [q0[0] + Math.cos(g) * l * u, q0[1] + Math.sin(g) * l * u, z0 + l * (naik * u - 0.34 * u * u) + 0.06 * l * Math.sin(u * 7 + i)] }
    dahan.push({ p: [0, 0.2, 0.45, 0.72, 1].map(P), r: [0.085, 0.07, 0.05, 0.03, 0.014].map((v) => v * (0.5 + (0.7 * l) / R)), t: 0 })
    for (let k = 0, m = Math.max(6, Math.round(l * 4)); k < m; k++) {
      const u = campur(0.26, 1, (k + a()) / m), g = th + (k % 2 ? 1 : -1) * campur(0.35, 1.3, a()), q = P(u), L = (1.12 - u) * l * 0.4 * campur(0.6, 1.25, a()) + 0.34, e = 0.1 + 0.22 * a(), v: V3 = [q[0] + Math.cos(g) * L, q[1] + Math.sin(g) * L, q[2] + e * L]
      dahan.push({ p: [q, v], r: [0.018, 0.009], t: 1 })
      for (const f of [0.25, 0.55, 0.82, 1.08]) jumbai.push({ p: [q[0] + (v[0] - q[0]) * f + gauss(a) * 0.09, q[1] + (v[1] - q[1]) * f + gauss(a) * 0.09, q[2] + (v[2] - q[2]) * f + 0.08 + gauss(a) * 0.07], d: norm(Math.cos(g), Math.sin(g), 0.35 + 0.5 * a()), dalam: jepit(0.62 * (1 - u * f) + 0.12 * a()), w: ubah(warna[Math.floor(a() * 4)]!, campur(0.88, 1.12, a())), s: campur(0.36, 0.54, a()), z: z0 })
    }
  }
  for (let i = jumbai.length - 1; i > 0; i--) { const k = Math.floor(a() * (i + 1)), t = jumbai[i]!; jumbai[i] = jumbai[k]!; jumbai[k] = t }
  const lod = [0, 1, 2, 3, 4].map((l) => {
    const daun = new Jaring(), batang = new Jaring(), kulit: Cat = { b: B.kulitkasar, w: 0x5b4a3d, k: 0.35 }, zs = l > 1 ? [-0.4, H * 0.4, H * 0.97] : [-0.4, 0, 0.2, 0.7, H * 0.12, H * 0.25, H * 0.4, H * 0.55, H * 0.7, H * 0.85, H * 0.97], rb = 0.0095 * H + 0.06
    batang.pipa(zs.map(poros), (i) => rb * (1 - 0.86 * Math.max(0, zs[i]!) / H) * (1 + 0.35 * Math.exp(-Math.max(0, zs[i]!) / 0.35)), [12, 8, 5, 4, 3][l]!, kulit, false)
    for (const c of dahan) if (c.t < [2, 1, 1, 0, 0][l]!) batang.pipa(c.p, (i) => c.r[i]!, [6, 4, 3, 3, 3][l]!, { ...kulit, w: 0x4d3f34 }, false)
    const m = Math.round(jumbai.length * [1, 0.6, 0.27, 0.12, 0.05][l]!), besar = Math.pow(jumbai.length / m, 0.47)
    for (let i = 0; i < m; i++) {
      const q = jumbai[i]!, o = poros(q.z - 1.4), pusat: V3 = [campur(o[0], q.p[0], 0.4), campur(o[1], q.p[1], 0.4), q.p[2] - 0.9], h1 = ((i * 7) % 10) / 10, h2 = ((i * 3) % 10) / 10
      tulisKartu(daun, { c: q.p, hadap: norm(q.d[0] * 0.4 + (h1 - 0.5) * 0.5, q.d[1] * 0.4 + (h2 - 0.5) * 0.5, 1), pusat, s: q.s, putar: h1 * TAU, lapis: "pinus", w: q.w, dalam: q.dalam, lentur: 0.35 }, besar, false, h2)
      if (l < 4) tulisKartu(daun, { c: [q.p[0], q.p[1], q.p[2] + 0.05], hadap: norm(-q.d[1] + (h2 - 0.5) * 0.4, q.d[0] + (h1 - 0.5) * 0.4, 0.2), pusat, s: q.s * 0.92, putar: h2 * TAU, lapis: "pinus", w: ubah(q.w, 0.96), dalam: jepit(q.dalam + 0.1), lentur: 0.35 }, besar, false, h1)
    }
    return { daun, batang }
  })
  return { tinggi: H, jari: R, lod }
}

// ---------------------------------------------------------------- jamuju
/** Garis luar jamuju (diukur dari foto kedua Campus Center): jari-jari (bagian dari R) menurut tingginya di atas alas tajuk. */
const TAJUK_JAMUJU = [[0, 0.45], [0.08, 0.76], [0.2, 0.95], [0.34, 1], [0.5, 0.92], [0.64, 0.79], [0.76, 0.64], [0.86, 0.46], [0.94, 0.27], [1, 0.12]] as const
/**
 * Jamuju (Dacrycarpus imbricatus): tiang lurus yang gelap, dahan-dahan pendek yang naik, dan jumbai halus hijau muda yang
 * bertumpuk rapat; tajuknya sempit, tepinya compang-camping, pucuknya lancip. `sela`: jarak antardahan (m).
 */
export function jamuju(benih: number, H: number, R: number, dasar: number, sela: number, warna: ReadonlyArray<number>, rapat = 1): Purwa {
  const a = seeded(benih), mx = gauss(a) * 0.5, my = gauss(a) * 0.5, poros = (z: number): V3 => [mx * (z / H) ** 2 + 0.07 * Math.sin(z * 0.4), my * (z / H) ** 2 + 0.07 * Math.cos(z * 0.33), z]
  interface Jumbai { readonly p: V3; readonly d: V3; readonly dalam: number; readonly w: number; readonly s: number; readonly poros: V3 }
  const dahan: Array<{ readonly p: Array<V3>; readonly r: number }> = [], jumbai: Array<Jumbai> = [], n = Math.round((H - dasar) / sela)
  for (let i = 0; i < n; i++) {
    // limbs differ in length, so the outline is ragged; a few reach well out of it
    const t = (i + a()) / n, z0 = dasar + (H - dasar) * t * 0.975, l = R * garisLuar(TAJUK_JAMUJU, t) * (a() < 0.12 ? campur(1.05, 1.28, a()) : campur(0.62, 1.04, a())), th = i * 2.39996 + gauss(a) * 0.5, naik = campur(0.24, 1.15, t ** 1.4) + gauss(a) * 0.12, q0 = poros(z0), lk = gauss(a) * 0.3
    const P = (u: number): V3 => { const g = th + lk * u; return [q0[0] + Math.cos(g) * l * u, q0[1] + Math.sin(g) * l * u, z0 + l * (naik * u + 0.2 * u * u - 0.12 * Math.sin(u * 3))] }
    if (l > 0.7) dahan.push({ p: [0, 0.35, 0.7, 0.95].map(P), r: 0.016 + 0.014 * l })
    const muda = campur(-0.12, 0.2, a()), terang = campur(0.88, 1.12, a()), w0 = warna[Math.floor(a() * warna.length)]!
    for (let k = 0, m = Math.max(3, Math.round(l * 4 * rapat)); k < m; k++) {
      // soft pads along the outer part of the limb, wider in its middle
      const u = campur(0.22, 1.04, (k + a()) / m), g = th + lk * u, q = P(u), sisi = (a() - 0.5) * 2 * l * 0.36 * Math.sin(Math.PI * jepit(u * 0.86)), c: V3 = [q[0] - Math.sin(g) * sisi + gauss(a) * 0.08, q[1] + Math.cos(g) * sisi + gauss(a) * 0.08, q[2] + 0.1 + a() * 0.16 - Math.abs(sisi) * 0.12]
      jumbai.push({ p: c, d: norm(Math.cos(g) * 0.7 - Math.sin(g) * sisi, Math.sin(g) * 0.7 + Math.cos(g) * sisi, 0.55 + naik * 0.4), dalam: jepit(0.62 * (1 - u) + (1 - t) * 0.06 + a() * 0.08), w: ubah(w0, terang * campur(0.92, 1.08, a()) * campur(0.86, 1.06, u), muda), s: (campur(0.3, 0.46, a()) / Math.sqrt(rapat)) * campur(0.7, 1, Math.min(1, l / 1.6)), poros: [campur(q0[0], c[0], 0.55), campur(q0[1], c[1], 0.55), c[2] - 0.75] })
    }
  }
  // the leader ends in a tuft of its own
  for (let k = 0; k < 5; k++) { const q = poros(H * (0.965 + k * 0.009)); jumbai.push({ p: [q[0] + gauss(a) * 0.07, q[1] + gauss(a) * 0.07, q[2]], d: [0, 0, 1], dalam: 0.05, w: warna[0]!, s: 0.24 - k * 0.025, poros: [q[0], q[1], q[2] - 0.8] }) }
  for (let i = jumbai.length - 1; i > 0; i--) { const k = Math.floor(a() * (i + 1)), t = jumbai[i]!; jumbai[i] = jumbai[k]!; jumbai[k] = t }
  const lod = [0, 1, 2, 3, 4].map((l) => {
    const daun = new Jaring(), batang = new Jaring(), kulit: Cat = { b: B.kulitkasar, w: 0x54483d, k: 0.35 }, zs = l > 1 ? [-0.4, H * 0.4, H * 0.96] : [-0.4, 0, 0.2, 0.7, H * 0.15, H * 0.3, H * 0.45, H * 0.6, H * 0.75, H * 0.88, H * 0.97], rb = 0.0085 * H + 0.05
    batang.pipa(zs.map(poros), (i) => rb * (1 - 0.9 * Math.max(0, zs[i]!) / H) * (1 + 0.4 * Math.exp(-Math.max(0, zs[i]!) / 0.35)), [12, 8, 5, 4, 3][l]!, kulit, false)
    if (l < 2) for (const c of dahan) batang.pipa(c.p, (i) => c.r * (1 - i * 0.26), [5, 3][l]!, { ...kulit, w: 0x443a31 }, false)
    const m = Math.round(jumbai.length * [1, 0.55, 0.24, 0.09, 0.034][l]!), besar = Math.pow(jumbai.length / m, 0.47)
    for (let i = 0; i < m; i++) {
      const q = jumbai[i]!, h1 = ((i * 7) % 10) / 10, h2 = ((i * 3) % 10) / 10, tegak: V3 = norm(-q.d[1] + (h2 - 0.5) * 0.5, q.d[0] + (h1 - 0.5) * 0.5, 0.25)
      tulisKartu(daun, { c: q.p, hadap: norm(q.d[0], q.d[1], q.d[2] * 0.6 + 0.2), pusat: q.poros, s: q.s, putar: (h1 - 0.5) * 0.9, lapis: "serat", w: q.w, dalam: q.dalam, lentur: 0.4 }, besar, l === 0, h2)
      if (l < 4) tulisKartu(daun, { c: [q.p[0], q.p[1], q.p[2] + 0.04], hadap: tegak, pusat: q.poros, s: q.s * 0.95, putar: (h2 - 0.5) * 0.9, lapis: "serat", w: ubah(q.w, 0.95), dalam: jepit(q.dalam + 0.08), lentur: 0.4 }, besar, false, h1)
      if (l < 2) tulisKartu(daun, { c: [q.p[0] + q.d[0] * 0.1, q.p[1] + q.d[1] * 0.1, q.p[2] - 0.12], hadap: norm(q.d[0], q.d[1], 0.1 + h1 * 0.3), pusat: q.poros, s: q.s * 0.9, putar: (h2 - 0.5) * 1.4, lapis: "serat", w: ubah(q.w, 0.9), dalam: jepit(q.dalam + 0.16), lentur: 0.4 }, besar, false, h2)
    }
    return { daun, batang }
  })
  return { tinggi: H, jari: R, lod }
}

// ---------------------------------------------------------------- araucarias
export function araukaria(benih: number, H: number, R: number): Purwa {
  const a = seeded(benih), miring = (a() - 0.5) * 0.02
  interface Dahan { readonly z: number; readonly th: number; readonly l: number; readonly turun: number }
  const d: Array<Dahan> = []
  for (let z = H * 0.13; z < H * 0.985;) {
    const t = z / H, l = R * Math.pow(Math.sin(Math.PI * Math.min(1, 0.30 + t * 0.70)), 0.75) * campur(0.86, 1.06, a()) + 0.18, n = t > 0.93 ? 4 : 5 + (a() < 0.5 ? 1 : 0), f = a() * TAU
    for (let i = 0; i < n; i++) d.push({ z: z + (a() - 0.5) * 0.12, th: f + (i / n) * TAU + (a() - 0.5) * 0.22, l: l * campur(0.84, 1.1, a()), turun: campur(0.05, 0.3, a()) * (1 - t * 0.7) })
    z += campur(0.62, 0.86, a()) * campur(1, 0.62, t)
  }
  const lod = [0, 1, 2, 3, 4].map((l) => {
    const daun = new Jaring(), batang = new Jaring()
    const zs = l > 1 ? [-0.4, H * 0.5, H * 0.97] : [-0.4, 0, 0.2, 0.6, H * 0.25, H * 0.5, H * 0.75, H * 0.97], rb = 0.016 * H + 0.06
    batang.pipa(zs.map((z) => [miring * z, 0, z] as V3), (i) => Math.max(0.03, rb * (1 - 0.92 * Math.max(0, zs[i]!) / H) * (1 + 0.4 * Math.exp(-Math.max(0, zs[i]!) / 0.25))), [10, 7, 4, 3, 3][l]!, { b: B.kulitkasar, w: 0x6b5d50, k: 0.3 }, false)
    d.forEach((q, i) => {
      if (l > 1 && i % (l === 2 ? 2 : 4)) return
      const c = Math.cos(q.th), s = Math.sin(q.th), x0 = miring * q.z, P = (u: number): V3 => [x0 + c * q.l * u, s * q.l * u, q.z - q.turun * q.l * Math.sin(u * 2.4) * 0.9 + 0.30 * q.l * u * u * u]
      const n = l === 0 ? [0, 0.3, 0.6, 1] : l === 1 ? [0, 0.5, 1] : [0, 1], w = ubah(a() < 0.5 ? 0x3d5a34 : 0x456238, campur(0.9, 1.12, a()), q.z / H * 0.12), lb = Math.min(q.l * 0.62, 1.7) * [1.12, 1.12, 1.6, 2.4, 3.84][l]!
      const poros: V3 = [x0, 0, q.z - q.l * 0.55]
      tulisHelai(daun, n.map(P), [-s, c, 0], lb, 0.16, "araukaria", w, 0.12, 0.22, poros)
      // a second blade on edge: the branches are round brushes, not flat fans
      if (l < 2) tulisHelai(daun, n.map(P), [c * 0.15, s * 0.15, 1], lb * 0.72, 0, "araukaria", ubah(w, 0.9), 0.3, 0.22, poros)
      if (l === 0 && q.l > 0.8) batang.pipa([P(0), P(0.4), P(0.85)], (k) => [0.05, 0.035, 0.012][k]! * (0.6 + q.l * 0.15), 4, { b: B.kulitkasar, w: 0x5d5145 }, false)
    })
    return { daun, batang }
  })
  return { tinggi: H, jari: R, lod }
}

/** Garis luar juniper: jari-jari (bagian dari R) menurut tingginya (bagian dari H). */
const API = [[0, 0.5], [0.08, 0.78], [0.2, 0.97], [0.3, 1], [0.42, 0.88], [0.56, 0.7], [0.7, 0.5], [0.82, 0.33], [0.93, 0.15], [1, 0.03]] as const
const garisLuar = (T: ReadonlyArray<readonly [number, number]>, t: number) => { for (let i = 1; i < T.length; i++) { const p = T[i - 1]!, q = T[i]!; if (t <= q[0]) return campur(p[1], q[1], (t - p[0]) / (q[0] - p[0])) } return 0 }
const lebarApi = (t: number) => garisLuar(API, t)

/** Juniper: kerucut rapat dari dahan-dahan bertumpuk; tiap dahan berujung segerombol jambul runcing yang menunjuk ke luar dan ke atas. */
export function juniper(benih: number, H: number, R: number): Purwa {
  const a = seeded(benih)
  interface Jambul { readonly p: V3; readonly d: V3; readonly l: number; readonly dalam: number; readonly w: number; readonly poros: V3 }
  const jambul: Array<Jambul> = [], dahan: Array<V3> = [], isi: Array<Kartu> = [], n = Math.round(30 + H * R * 1.35)
  const tambah = (p: V3, d: V3, l: number, dalam: number, w: number, poros: V3) => jambul.push({ p, d, l, dalam, w, poros })
  for (let i = 0; i < n; i++) {
    const t = Math.pow((i + 0.5) / n, 0.92) * 0.9 + 0.05, th = i * 2.39996 + gauss(a) * 0.25, dlm = i % 4 === 3 ? campur(0.4, 0.66, a()) : campur(0.82, 1.02, a())
    const lebar = R * lebarApi(t) * (1 + 0.1 * Math.sin(th * 3 + benih) + 0.08 * Math.sin(th * 5 + t * 14)), b = campur(0.34, 0.2, t) * R * campur(0.8, 1.15, a()), r = Math.max(0, lebar * dlm - b * 0.7), z = t * H, w0 = ubah([0x3f5c39, 0x48653f, 0x365033][i % 3]!, campur(0.88, 1.12, a()), t * 0.2)
    const cx = Math.cos(th) * r, cy = Math.sin(th) * r
    dahan.push([cx, cy, z - b * 0.2])
    // the bough itself: dense small scales in its own shade, so that the trunk shows only here and there
    for (let k = 0; k < 4; k++) { const g = th + (k - 1.5) * 0.95 + gauss(a) * 0.2, h = norm(Math.cos(g), Math.sin(g), 0.35 + gauss(a) * 0.3); isi.push({ c: [cx + h[0] * b * 0.08, cy + h[1] * b * 0.08, z + h[2] * b * 0.12], hadap: h, pusat: [cx - Math.cos(th) * b * 0.8, cy - Math.sin(th) * b * 0.8, z - b * 0.6], s: b * campur(0.68, 0.92, a()), putar: a() * TAU, lapis: "pagar", w: ubah(w0, 0.9), dalam: jepit(0.4 + (1 - dlm) * 0.8), lentur: 0.14, pola: 0.42 }) }
    for (let k = 0; k < 12; k++) {
      // tufts over the upper and outer side of the bough
      const g = k * 2.39996 + i, e = campur(-0.4, 1, (k + 0.5) / 12), h = Math.sqrt(Math.max(0, 1 - e * e)), d = norm(Math.cos(g) * h + Math.cos(th) * 0.55, Math.sin(g) * h + Math.sin(th) * 0.55, e * 0.8 + 0.62), l = campur(0.06, 0.048, t) * H * campur(0.85, 1.35, a()) + 0.2
      tambah([cx + (Math.cos(g) * h + Math.cos(th) * 0.3) * b * 0.55, cy + (Math.sin(g) * h + Math.sin(th) * 0.3) * b * 0.55, z + e * b * 0.42], d, l, jepit((1 - dlm) * 1.3 + (e < 0.1 ? 0.24 : 0) + (1 - t) * 0.1), ubah(w0, campur(0.9, 1.1, a())), [cx, cy, z - b * 0.5])
    }
  }
  // the leaders: slim spires of tufts that stand above the cone
  for (const [x, y, z0, z1] of [[0, 0, 0.8, 1], [0.12, 0.06, 0.74, 0.93], [-0.13, 0.08, 0.7, 0.9], [0.03, -0.14, 0.68, 0.87], [-0.05, 0.2, 0.62, 0.82]] as const)
    for (let k = 0; k < 11; k++) { const u = k / 10, z = campur(z0, z1, u) * H - 0.3, g = k * 2.4, h = 0.13 * (1 - u) * R * 0.5; tambah([x * R + Math.cos(g) * h, y * R + Math.sin(g) * h, z], norm(Math.cos(g) * 0.42 * (1.1 - u), Math.sin(g) * 0.42 * (1.1 - u), 1), 0.035 * H + 0.2, 0.05, ubah(0x45623c, campur(0.9, 1.1, a()), 0.1), [x * R, y * R, z - 0.5]) }
  const urut = jambul.map((_, i) => i); for (let i = urut.length - 1; i > 0; i--) { const k = Math.floor(a() * (i + 1)), t = urut[i]!; urut[i] = urut[k]!; urut[k] = t }
  const lod = [0, 1, 2, 3, 4].map((l) => {
    const daun = new Jaring(), batang = new Jaring(), rb = 0.014 * H + 0.05, kulit: Cat = { b: B.kulitkasar, w: 0x5d5044, k: 0.35 }
    batang.pipa([[0, 0, -0.4], [0, 0, 0.1], [0.02, 0, H * 0.3], [0, 0.03, H * 0.7]], (i) => [rb * 1.35, rb * 1.15, rb * 0.8, rb * 0.25][i]!, [9, 6, 4, 3, 3][l]!, kulit, false)
    if (l < 2) for (const q of dahan) { const z0 = Math.max(0.4, q[2] - Math.hypot(q[0], q[1]) * 0.55); batang.pipa([[0, 0, z0], [q[0] * 0.55, q[1] * 0.55, campur(z0, q[2], 0.45)], q], (k) => [0.055, 0.035, 0.014][k]!, 4, kulit, false) }
    const m = Math.round(urut.length * [1, 0.62, 0.2, 0.05, 0.012][l]!), besar = Math.pow(urut.length / m, 0.42), mi = Math.round(isi.length * [1, 1, 0.55, 0.2, 0.07][l]!), bi = Math.pow(isi.length / mi, 0.45)
    for (let i = 0; i < mi; i++) tulisKartu(daun, isi[(i * 37) % isi.length]!, bi, l === 0, (i * 0.618) % 1)
    for (let i = 0; i < m; i++) {
      const q = jambul[urut[i]!]!, L = q.l * besar, ds = Math.hypot(q.d[0], q.d[1]) || 1, ux: V3 = [-q.d[1] / ds, q.d[0] / ds, 0], uy: V3 = [q.d[1] * ux[2] - q.d[2] * ux[1], q.d[2] * ux[0] - q.d[0] * ux[2], q.d[0] * ux[1] - q.d[1] * ux[0]]
      for (let k = 0; k < (l === 0 ? 3 : l === 1 ? 2 : 1); k++) {
        const sd = i * 1.3 + (k / 3) * Math.PI, cs = Math.cos(sd), sn = Math.sin(sd), s: V3 = [ux[0] * cs + uy[0] * sn, ux[1] * cs + uy[1] * sn, ux[2] * cs + uy[2] * sn]
        tulisHelai(daun, (l === 0 ? [0, 0.55, 1] : [0, 1]).map((u): V3 => [q.p[0] + q.d[0] * L * u, q.p[1] + q.d[1] * L * u, q.p[2] + q.d[2] * L * u + 0.12 * L * u * u]), s, L * campur(0.62, 0.8, (k * 0.618) % 1), 0.12, "araukaria", ubah(q.w, k % 2 ? 0.94 : 1.05), q.dalam, 0.14, q.poros)
      }
    }
    return { daun, batang }
  })
  return { tinggi: H, jari: R, lod }
}

/** Garis luar dua araukaria tua, diukur dari foto Labtek VI dan VII: jari-jari (bagian dari R) menurut tingginya (bagian dari H). */
export const MENARA = [[0, 0.7], [0.07, 0.9], [0.14, 1], [0.3, 0.95], [0.49, 0.85], [0.665, 0.74], [0.78, 0.59], [0.894, 0.375], [0.95, 0.25], [1, 0.04]] as const
export const MENARA_LANCIP = [[0, 0.74], [0.07, 0.93], [0.14, 1], [0.255, 0.95], [0.37, 0.87], [0.48, 0.765], [0.6, 0.57], [0.71, 0.4], [0.82, 0.275], [0.95, 0.09], [1, 0.02]] as const

/**
 * Araukaria tua yang rapat (cemara Cook di sudut Labtek VI dan VII): karangan dahan pendek setiap setengah meter, hampir
 * mendatar, tiap ujungnya sikat ranting bertali sisik yang melengkung ke atas. Dari jauh tampak sebagai lapis-lapis tipis
 * gelap; batangnya baru terlihat di pucuk, tempat karangannya jarang.
 */
export function cook(benih: number, H: number, R: number, menara: ReadonlyArray<readonly [number, number]> = MENARA): Purwa {
  const a = seeded(benih), arah = a() * TAU, X = (z: number) => Math.cos(arah) * 0.016 * z, Y = (z: number) => Math.sin(arah) * 0.016 * z
  interface Dahan { readonly z: number; readonly th: number; readonly l: number; readonly turun: number; readonly w: number; readonly s: number }
  const d: Array<Dahan> = [], warna = [0x3f4c34, 0x37442d, 0x465237, 0x323e2a]
  for (let z = H * 0.07; z < H * 0.985;) {
    const t = z / H, l = R * garisLuar(menara, t), n = Math.max(5, Math.round(campur(14, 5.5, Math.min(1, t * 1.1)))), f = a() * TAU, langkah = campur(0.52, 0.4, t) * campur(0.8, 1.2, a())
    for (let i = 0; i < n; i++) d.push({ z: z + (a() - 0.5) * langkah * 0.7, th: f + (i / n) * TAU + (a() - 0.5) * 0.3, l: l * campur(0.84, 1.07, a()) + 0.08, turun: campur(0.13, -0.02, t) + (a() - 0.4) * 0.1, w: ubah(warna[Math.floor(a() * 4)]!, campur(0.86, 1.12, a()), t * 0.08), s: a() })
    z += langkah
  }
  const lod = [0, 1, 2, 3, 4].map((l) => {
    const daun = new Jaring(), batang = new Jaring(), rb = 0.011 * H + 0.08, zs = l > 1 ? [-0.4, H * 0.12, H * 0.97] : [-0.4, 0, 0.25, 0.8, H * 0.12, H * 0.5, H * 0.97]
    batang.pipa(zs.map((z) => [X(z), Y(z), z] as V3), (i) => rb * (1 - 0.94 * Math.max(0, zs[i]!) / H) * (1 + 0.45 * Math.exp(-Math.max(0, zs[i]!) / 0.3)), [12, 8, 5, 4, 3][l]!, { b: B.kulitkasar, w: 0x5f5348, k: 0.35 }, false)
    const m = [12, 10, 7, 5, 4][l]!, inti = [0.095, 0.15, 0.3, 0.5, 0.7, 0.84]
    batang.kisi(inti.map((t, i) => Array.from({ length: m + 1 }, (_, q): V3 => { const g = ((q % m) / m) * TAU, r = i ? R * garisLuar(menara, t) * (l > 1 ? 0.62 : 0.5) : 0.3; return [X(t * H) + Math.cos(g) * r, Y(t * H) + Math.sin(g) * r, t * H] })), { b: B.tanah, w: 0x1d2417, k: 0.8, r: 1.5 })
    // behind the boughs' ends: foliage in their shade, not a black trunk
    const kulitDalam = [260, 130, 50, 0, 0][l]!
    for (let i = 0; i < kulitDalam; i++) {
      const t = 0.09 + 0.86 * Math.pow((i + 0.5) / kulitDalam, 1.25), g = i * 2.39996, r = R * garisLuar(menara, t) * campur(0.6, 0.74, ((i * 7) % 10) / 10), C = Math.cos(g), Q = Math.sin(g)
      tulisKartu(daun, { c: [X(t * H) + C * r, Y(t * H) + Q * r, t * H], hadap: norm(C, Q, 0.25), pusat: [X(t * H), Y(t * H), t * H - 1], s: campur(0.62, 0.34, t) * [1, 1.35, 1.9, 1, 1][l]!, putar: ((i * 5) % 7) * 0.9, lapis: "pagar", w: ubah(warna[i % 4]!, 0.86), dalam: 0.5, lentur: 0.05, pola: 0.42 })
    }
    d.forEach((q, i) => {
      if (l > 1 && i % [1, 1, 2, 5, 11][l]!) return
      const c = Math.cos(q.th), s = Math.sin(q.th), x0 = X(q.z), y0 = Y(q.z), dari = q.l > 1.2 ? 0.34 : 0.1
      const P = (v: number): V3 => { const u = dari + (1 - dari) * v; return [x0 + c * q.l * u, y0 + s * q.l * u, q.z - q.turun * q.l * Math.sin(u * 2.4) + 0.2 * Math.min(q.l, 2) * u * u * u] }
      const n = l === 0 ? [0, 0.5, 1] : [0, 1], lb = Math.min(q.l * 0.7 + 0.2, 1.05) * [1, 1.15, 1.75, 2.8, 4.2][l]!, poros: V3 = [x0, y0, q.z - q.l * 0.3]
      tulisHelai(daun, n.map(P), [-s, c, 0], lb, 0.24, "cemara", q.w, 0.24, 0.1, poros)
      if (l < 3) tulisHelai(daun, n.map(P), [-s * 0.35, c * 0.35, 0.94], lb * (l < 2 ? 0.5 : 0.8), 0, "cemara", ubah(q.w, 0.9), 0.36, 0.1, poros)
      // brushes along the outer half of the bough: they fan out sideways and curl up
      const jumbai = [7, 3, 0, 0, 0][l]!
      for (let e = 0; e < jumbai; e++) {
        const h1 = ((i * 7 + e * 3) % 10) / 10, h2 = ((i * 3 + e * 7) % 10) / 10, g = q.th + (e - (jumbai - 1) / 2) * 0.32 + (h1 - 0.5) * 0.5, tegak = -0.08 + 0.42 * h2, o = P(campur(0.46, 0.88, ((i + e * 2) % 5) / 4)), C = Math.cos(g), Q = Math.sin(g), L = campur(0.34, 0.58, h1) * Math.min(1, 0.5 + q.l * 0.35) * (l ? 1.35 : 1)
        tulisHelai(daun, (l === 0 ? [0, 0.5, 1] : [0, 1]).map((u): V3 => [o[0] + C * Math.cos(tegak) * L * u, o[1] + Q * Math.cos(tegak) * L * u, o[2] + Math.sin(tegak) * L * u + 0.3 * L * u * u]), e % 2 ? [-Q, C, 0.2] : [-Q * 0.45, C * 0.45, 0.89], L * 0.74, 0.16, "cemara", ubah(q.w, campur(0.9, 1.08, ((i + e * 5) % 7) / 7), 0.03), 0.1, 0.14, poros)
      }
    })
    return { daun, batang }
  })
  return { tinggi: H, jari: R, lod }
}

// ---------------------------------------------------------------- palms, bananas, bamboo
export function palem(benih: number, H: number, R: number, gemuk: number, warna: number, buah?: number): Purwa {
  const a = seeded(benih), zt = H - R * 0.55, n = 17
  const dahan = Array.from({ length: n }, (_, i) => ({ th: i * 2.39996 + a() * 0.3, naik: campur(1.25, -0.35, Math.pow(i / (n - 1), 0.85)) + (a() - 0.5) * 0.12, l: R * campur(1.0, 1.22, a()), putar: (a() - 0.5) * 0.5 }))
  const lod = [0, 1, 2, 3, 4].map((l) => {
    const daun = new Jaring(), batang = new Jaring()
    const zs = l > 1 ? [-0.3, zt] : [-0.3, 0, 0.15, 0.5, zt * 0.3, zt * 0.6, zt * 0.85, zt]
    batang.pipa(zs.map((z) => [0.012 * z * z / H, 0, z] as V3), (i) => gemuk * (1 + 0.5 * Math.exp(-Math.max(0, zs[i]!) / 0.3)) * (1 - 0.32 * Math.max(0, zs[i]!) / zt), [12, 8, 5, 3, 3][l]!, { b: B.kulitpalem, w: 0x8d8577, k: 0.3 }, true)
    const x0 = 0.012 * zt * zt / H
    // the green crownshaft under the fronds
    batang.pipa([[x0, 0, zt - 0.02], [x0 * 1.05, 0, zt + R * 0.12], [x0 * 1.1, 0, zt + R * 0.30]], (i) => [gemuk * 0.86, gemuk * 0.8, gemuk * 0.3][i]!, [10, 7, 4, 3, 3][l]!, { b: B.polos, w: 0x6f8a45, r: 0.8 }, true)
    // bunches of fruit: a bent stalk under the crownshaft, and a tassel of beaded strings
    if (buah !== undefined && l < 3) for (let i = 0; i < 5; i++) {
      const g = i * 1.35 + 0.4, c = Math.cos(g), s = Math.sin(g), b = zt - 0.1 - (i % 2) * 0.22, e: V3 = [x0 + c * 0.36, s * 0.36, b - 0.22], r = seeded(benih * 7 + i)
      batang.pipa([[x0, 0, b], [x0 + c * 0.22, s * 0.22, b - 0.03], e], 0.018, 5, { b: B.polos, w: 0x8c7a3a, k: 0.3 }, false)
      for (let k = 0; k < [22, 11, 6][l]!; k++) { const h = r() * TAU, d = Math.sqrt(r()) * 0.2, u = 0.4 + r() * 0.35, x = e[0] + Math.cos(h) * d, y = e[1] + Math.sin(h) * d; batang.pipa([[e[0], e[1], e[2] + 0.02], [x, y, e[2] - u * 0.35], [x + Math.cos(h) * 0.04, y + Math.sin(h) * 0.04, e[2] - u]], (q) => [0.008, 0.02, 0.013][q]! * [1, 1.5, 2.2][l]!, 4, { b: B.kerikil, w: buah, k: 0.25, r: 0.8 }, false) }
    }
    dahan.forEach((q, i) => {
      if (l === 1 && i % 4 === 3) return
      if (l > 1 && i % 2) return
      const c = Math.cos(q.th), s = Math.sin(q.th), P: Array<V3> = [], m = [7, 4, 3, 2, 2][l]!
      let x = x0 * 1.06, y = 0, z = zt + R * 0.16, e = q.naik
      for (let k = 0; k < m; k++) {
        P.push([x, y, z])
        const d = q.l / (m - 1)
        x += c * Math.cos(e) * d; y += s * Math.cos(e) * d; z += Math.sin(e) * d
        e -= (1.55 + q.naik * 0.35) / (m - 1)
      }
      tulisHelai(daun, P, [-s + c * q.putar, c + s * q.putar, q.putar * 0.6], q.l * 0.62 * (l > 1 ? 1.25 : 1), 0.42, "palem", ubah(warna, campur(0.85, 1.12, a()), jepit(q.naik) * 0.3), jepit(0.35 - q.naik * 0.3), 0.8, null)
    })
    return { daun, batang }
  })
  return { tinggi: H, jari: R, lod }
}

/**
 * Kelapa sawit tua di tepi jalan kampus UB: batang gemuk yang masih terbungkus pangkal pelepah dan ditumbuhi pakis, pelepah
 * panjang yang melengkung ke segala arah sampai menjuntai di bawah mahkotanya.
 */
export function sawit(benih: number, H: number, R: number, gemuk: number, warna: number): Purwa {
  const a = seeded(benih), zt = H - R * 0.42, n = 30
  const dahan = Array.from({ length: n }, (_, i) => ({ th: i * 2.39996 + a() * 0.25, naik: campur(1.32, -0.42, Math.pow(i / (n - 1), 0.8)) + (a() - 0.5) * 0.14, l: R * campur(1.02, 1.26, a()), putar: (a() - 0.5) * 0.7 }))
  const pakis = Array.from({ length: 26 }, () => ({ z: campur(zt * 0.35, zt * 0.97, a()), th: a() * TAU, l: campur(0.5, 1.05, a()) }))
  const lod = [0, 1, 2, 3, 4].map((l) => {
    const daun = new Jaring(), batang = new Jaring()
    const zs = l > 1 ? [-0.3, zt * 0.5, zt] : [-0.3, 0, 0.3, zt * 0.3, zt * 0.55, zt * 0.8, zt]
    batang.pipa(zs.map((z) => [0.008 * z * z / H, 0, z] as V3), (i) => gemuk * [1.35, 1.2, 1, 0.95, 1.02, 1.12, 0.9][l > 1 ? [0, 3, 6][i]! : i]!, [14, 9, 6, 4, 3][l]!, { b: B.kulitpalem, w: 0x554d43, k: 0.75 }, false)
    const x0 = 0.008 * zt * zt / H
    // stubs of the cut fronds, spiralling up the trunk
    if (l < 2) for (let i = 0; i < (l ? 26 : 60); i++) {
      const z = zt * (0.12 + 0.86 * (i / (l ? 26 : 60))), g = i * 2.39996, c = Math.cos(g), s = Math.sin(g), r = gemuk * 0.95
      batang.balok([x0 * (z / zt) ** 2 + c * r, s * r, z], [x0 * (z / zt) ** 2 + c * (r + 0.075), s * (r + 0.075), z + 0.26], 0.17, 0.05, { b: B.kulitpalem, w: 0x5f574b, k: 0.7 }, true)
    }
    if (l < 3) pakis.forEach((q, i) => {
      if (l > 0 && i % (l + 1)) return
      const c = Math.cos(q.th), s = Math.sin(q.th), P: Array<V3> = [[c * gemuk, s * gemuk, q.z], [c * (gemuk + q.l * 0.45), s * (gemuk + q.l * 0.45), q.z + 0.12], [c * (gemuk + q.l * 0.75), s * (gemuk + q.l * 0.75), q.z - 0.35]]
      tulisHelai(daun, P, [-s, c, 0], 0.42 * (1 + l * 0.4), 0.3, "pakis", ubah(0x4f7030, campur(0.85, 1.15, (i * 0.37) % 1), 0.15), 0.35, 0.5, null)
    })
    dahan.forEach((q, i) => {
      if (l === 1 && i % 3 === 2) return
      if (l > 1 && i % (l > 2 ? 3 : 2)) return
      const c = Math.cos(q.th), s = Math.sin(q.th), P: Array<V3> = [], m = [8, 5, 4, 3, 2][l]!
      let x = x0 + c * 0.1, y = s * 0.1, z = zt - 0.05, e = q.naik
      for (let k = 0; k < m; k++) {
        P.push([x, y, z])
        const d = q.l / (m - 1)
        x += c * Math.cos(e) * d; y += s * Math.cos(e) * d; z += Math.sin(e) * d
        e -= (1.75 + q.naik * 0.3) / (m - 1)
      }
      tulisHelai(daun, P, [-s + c * q.putar, c + s * q.putar, q.putar * 0.6], q.l * 0.46 * [1, 1.2, 1.5, 1.8, 2][l]!, 0.5, "palem", ubah(warna, campur(0.82, 1.14, a()), jepit(q.naik) * 0.25), jepit(0.4 - q.naik * 0.3), 0.7, null)
    })
    return { daun, batang }
  })
  return { tinggi: H, jari: R, lod }
}

export function pisang(benih: number, H: number, R: number): Purwa {
  const a = seeded(benih), batangnya = Array.from({ length: 3 }, (_, i) => ({ x: Math.cos(i * 2.2) * 0.45 * (i ? 1 : 0.2), y: Math.sin(i * 2.2) * 0.45 * (i ? 1 : 0.2), h: H * campur(0.42, 0.62, a()) * (i ? 0.8 : 1), f: a() * TAU }))
  const lod = [0, 1, 2, 3, 4].map((l) => {
    const daun = new Jaring(), batang = new Jaring()
    for (const q of batangnya) {
      batang.pipa([[q.x, q.y, -0.2], [q.x, q.y, 0.1], [q.x, q.y, q.h]], (i) => [0.14, 0.13, 0.075][i]!, [8, 6, 4, 3, 3][l]!, { b: B.kulithalus, w: 0x8a8a52, k: 0.5 }, false)
      const n = [8, 6, 4, 3, 3][l]!
      for (let i = 0; i < n; i++) {
        const th = q.f + i * 2.39996, c = Math.cos(th), s = Math.sin(th), L = (H - q.h) * campur(1.15, 1.6, a()), P: Array<V3> = [], m = [6, 4, 3, 2, 2][l]!
        let x = q.x, y = q.y, z = q.h - 0.05, e = campur(1.35, 0.55, i / n)
        for (let k = 0; k < m; k++) { P.push([x, y, z]); const d = L / (m - 1); x += c * Math.cos(e) * d; y += s * Math.cos(e) * d; z += Math.sin(e) * d; e -= 1.7 / (m - 1) }
        tulisHelai(daun, P, [-s, c, 0], L * 0.86, 0.3, "pisang", ubah(0x62843a, campur(0.85, 1.15, a())), 0.15, 1, null)
      }
    }
    return { daun, batang }
  })
  return { tinggi: H, jari: R, lod }
}

/** Kamboja: batang gemuk kelabu yang bercabang dua atau tiga berulang-ulang; daunnya hanya roset di ujung-ujung cabang. */
export function kamboja(benih: number, H: number, R: number, tingkat: number, bunga = 0): Purwa {
  const a = seeded(benih), cabang: Array<{ p: Array<V3>; t: number }> = [], ujung: Array<V3> = []
  const tumbuh = (p: V3, d: V3, t: number) => {
    const L = campur(0.7, 1.15, a()) * (t === 0 ? 1.25 : 1), e = norm(d[0] * 0.8, d[1] * 0.8, d[2] + 0.42), m: V3 = [p[0] + d[0] * L * 0.5, p[1] + d[1] * L * 0.5, p[2] + d[2] * L * 0.5], q: V3 = [m[0] + e[0] * L * 0.5, m[1] + e[1] * L * 0.5, m[2] + e[2] * L * 0.5]
    cabang.push({ p: [p, m, q], t })
    if (t >= tingkat || (t > 1 && a() < 0.14)) { ujung.push(q); return }
    const n = a() < 0.35 ? 3 : 2, f = a() * TAU, u = norm(-e[1] || 0.01, e[0], 0), w: V3 = [e[1] * u[2] - e[2] * u[1], e[2] * u[0] - e[0] * u[2], e[0] * u[1] - e[1] * u[0]]
    for (let k = 0; k < n; k++) { const g = f + (k / n) * TAU + gauss(a) * 0.3, s = campur(0.55, 0.95, a()), c = Math.cos(s), v = Math.sin(s); tumbuh(q, norm(e[0] * c + (u[0] * Math.cos(g) + w[0] * Math.sin(g)) * v, e[1] * c + (u[1] * Math.cos(g) + w[1] * Math.sin(g)) * v, e[2] * c + (u[2] * Math.cos(g) + w[2] * Math.sin(g)) * v), t + 1) }
  }
  tumbuh([0, 0, -0.1], norm(gauss(a) * 0.3, gauss(a) * 0.3, 1), 0)
  // fit the skeleton to the height and spread asked for; a rosette adds a quarter of a metre
  const kr = (R - 0.25) / Math.max(...ujung.map((q) => Math.hypot(q[0], q[1]))), kz = (H - 0.3) / Math.max(...ujung.map((q) => q[2])), pas = (q: V3): V3 => [q[0] * kr, q[1] * kr, q[2] * kz], tebal = 0.034 + 0.02 * R
  for (let i = ujung.length - 1; i > 0; i--) { const k = Math.floor(a() * (i + 1)), t = ujung[i]!; ujung[i] = ujung[k]!; ujung[k] = t }
  const lod = [0, 1, 2, 3, 4].map((l) => {
    const daun = new Jaring(), batang = new Jaring(), m = Math.max(2, Math.round(ujung.length * [1, 0.8, 0.55, 0.34, 0.2][l]!)), besar = Math.pow(ujung.length / m, 0.5)
    for (const c of cabang) if (c.t <= [9, 9, 3, 2, 1][l]!) { const r = (t: number) => tebal * Math.pow(0.74, t); batang.pipa(c.p.map(pas), (i) => r(c.t + i / 2), [7, 5, 4, 3, 3][l]!, { b: B.kulithalus, w: 0x8d887c, k: 0.45 }, false) }
    for (let i = 0; i < m; i++) {
      const q = pas(ujung[i]!), f = i * 1.3
      rosetKamboja(daun, q, besar * 0.92, f, H, i, l < 2 ? 3 : 2, l < 3 ? 2 - Math.min(1, l) : 1)
      if (bunga && l < 3 && i % 2 === 0) tulisKartu(daun, { c: [q[0], q[1], q[2] + 0.26], hadap: norm(Math.cos(f) * 0.4, Math.sin(f) * 0.4, 1), pusat: [0, 0, H * 0.3], s: 0.11, putar: f, lapis: "kongea", w: bunga, dalam: 0, lentur: 0.5 })
    }
    return { daun, batang }
  })
  return { tinggi: H, jari: R, lod }
}

/** Roset daun di ujung cabang kamboja: tiga kartu tegak bersilang dan dua yang rebah ke luar. */
function rosetKamboja(j: Jaring, q: V3, besar: number, f: number, H: number, i: number, tegak: number, rebah: number) {
  const w = [0x87982c, 0x99a836, 0x74882c, 0xa8b240][i % 4]!
  for (let k = 0; k < tegak + rebah; k++) {
    const g = f + (k * Math.PI) / tegak + (k >= tegak ? 0.5 : 0), s = 0.215 * besar * campur(0.84, 1.16, ((i * 7 + k * 3) % 10) / 10), e = k >= tegak ? 0.9 : 0.12, C = Math.cos(g), S = Math.sin(g)
    tulisKartu(j, { c: [q[0] - C * e * s * 0.55, q[1] - S * e * s * 0.55, q[2] + s * (k >= tegak ? 0.42 : 0.66)], hadap: norm(C, S, e), pusat: [q[0] * 0.55, q[1] * 0.55, H * 0.4], s, putar: (((i * 3 + k * 7) % 10) / 10 - 0.5) * 0.5, lapis: "roset", w: ubah(w, 0.94 + 0.12 * (((i + k) % 5) / 5)), dalam: k >= tegak ? 0 : 0.12, lentur: 0.45 })
  }
}

/** Kamboja tua yang melebar: batang pendek, dahan besar yang berliku hampir mendatar, daun hanya di ujung-ujung rantingnya. */
export function kambojaTua(benih: number, H: number, R: number): Purwa {
  const a = seeded(benih), cabang: Array<{ readonly p: Array<V3>; readonly r: Array<number>; readonly t: number }> = [], ujung: Array<V3> = []
  const atap = (x: number, y: number) => H * (0.6 + 0.4 * Math.sqrt(Math.max(0, 1 - (x * x + y * y) / (R * R)))) - 0.32
  const tumbuh = (p: V3, th: number, naik: number, L: number, r: number, t: number) => {
    const P: Array<V3> = [p], q: Array<number> = [r], n = t === 0 ? 6 : 3
    let [x, y, z] = p, e = naik, g = th
    for (let i = 0; i < n; i++) {
      g += gauss(a) * (t ? 0.8 : 0.6); e = jepit(e + gauss(a) * 0.55 + (t ? 0.08 : 0), -0.25, 1.25)
      if (Math.hypot(x + Math.cos(g) * 0.4, y + Math.sin(g) * 0.4) > R - 0.35) { g += Math.PI * 0.5; e = 1 }
      const d = L / n; x += Math.cos(g) * Math.cos(e) * d; y += Math.sin(g) * Math.cos(e) * d; z = Math.max(0.55, Math.min(z + Math.sin(e) * d, atap(x, y)))
      P.push([x, y, z]); const s = r * (1 - (0.52 * (i + 1)) / n); q.push(s)
      if (t < 2 && (i > 0 || t > 0)) tumbuh([x, y, z], g + (i % 2 ? 1 : -1) * campur(0.55, 1.3, a()), e + campur(0.25, 0.8, a()), L * campur(0.36, 0.56, a()), s * 0.72, t + 1)
    }
    cabang.push({ p: P, r: q, t }); const m = t > 1 ? 5 : 6, f = a() * TAU
    for (let i = 0; i < m; i++) { const u = f + (i / m) * TAU, l = campur(0.14, 0.46, a()), o: V3 = [x + Math.cos(u) * l * 0.82, y + Math.sin(u) * l * 0.82, z + l * 0.55]; cabang.push({ p: [[x, y, z], o], r: [q[n]! * 0.8, 0.014], t: t + 1 }); ujung.push(o) }
  }
  const tebal = 0.055 + 0.028 * R, pokok: V3 = [gauss(a) * 0.15, gauss(a) * 0.15, H * 0.1], m = 4, f = a() * TAU
  for (let i = 0; i < m; i++) tumbuh(pokok, f + (i / m) * TAU + gauss(a) * 0.4, campur(0.12, 0.8, a()), R * campur(0.86, 1.16, a()), tebal * campur(0.6, 0.86, a()), 0)
  for (let i = ujung.length - 1; i > 0; i--) { const k = Math.floor(a() * (i + 1)), t = ujung[i]!; ujung[i] = ujung[k]!; ujung[k] = t }
  const lod = [0, 1, 2, 3, 4].map((l) => {
    const daun = new Jaring(), batang = new Jaring(), n = Math.max(4, Math.round(ujung.length * [1, 0.8, 0.45, 0.2, 0.08][l]!)), besar = Math.pow(ujung.length / n, 0.48), kulit: Cat = { b: B.kulitkasar, w: 0x5d5346, k: 0.5 }
    batang.pipa([[0, 0, -0.2], [0, 0, 0.05], [pokok[0] * 0.4, pokok[1] * 0.4, pokok[2] * 0.6], pokok], (i) => tebal * [1.5, 1.2, 1, 0.95][i]!, [9, 7, 5, 4, 3][l]!, kulit, false)
    for (const c of cabang) if (c.t <= [9, 2, 1, 0, 0][l]!) batang.pipa(c.p, (i) => c.r[i]!, [7, 5, 4, 3, 3][l]!, kulit, false)
    for (let i = 0; i < n; i++) rosetKamboja(daun, ujung[i]!, besar, i * 1.3, H, i, l === 0 ? 3 : 2, l < 3 ? 2 - Math.min(1, l) : 1)
    return { daun, batang }
  })
  return { tinggi: H, jari: R, lod }
}

export function bambu(benih: number, H: number, R: number): Purwa {
  const a = seeded(benih), n = 30
  const buluh = Array.from({ length: n }, () => { const th = a() * TAU, r = 0.75 * Math.sqrt(a()); return { th: th + (a() - 0.5) * 0.7, x: Math.cos(th) * r, y: Math.sin(th) * r, l: H * campur(0.8, 1.1, a()), mir: campur(0.05, 0.34, a()), leng: campur(0.5, 1.15, a()) } })
  const jalur = (q: (typeof buluh)[number], m: number): Array<V3> => {
    const P: Array<V3> = []
    let x = q.x, y = q.y, z = -0.2, e = Math.PI / 2 - q.mir
    for (let i = 0; i <= m; i++) { P.push([x, y, z]); const d = q.l / m; x += Math.cos(q.th) * Math.cos(e) * d; y += Math.sin(q.th) * Math.cos(e) * d; z += Math.sin(e) * d; e -= (q.leng * (i + 0.5) * 2) / (m * m) }
    return P
  }
  const kartu: Array<Kartu> = []
  for (const q of buluh) {
    const P = jalur(q, 12)
    for (let i = 5; i <= 12; i++) {
      const p = P[i]!
      for (let k = 0; k < 2; k++) {
        const d = norm(gauss(a), gauss(a), gauss(a) * 0.5), c: V3 = [p[0] + d[0] * 0.5, p[1] + d[1] * 0.5, p[2] + d[2] * 0.4 - 0.1], r = Math.hypot(c[0], c[1]) / R
        kartu.push({ c, hadap: norm(c[0] * 0.3 + d[0], c[1] * 0.3 + d[1], 0.35 + d[2]), pusat: [0, 0, c[2] - 1.6], s: campur(0.55, 0.85, a()), putar: (a() - 0.5) * 0.8, lapis: "bambu", w: ubah(0x6d8438, campur(0.8, 1.15, a()), 0.1), dalam: jepit(0.75 - r * 0.8), lentur: 1 })
      }
    }
  }
  for (let i = kartu.length - 1; i > 0; i--) { const k = Math.floor(a() * (i + 1)), t = kartu[i]!; kartu[i] = kartu[k]!; kartu[k] = t }
  const lod = [0, 1, 2, 3, 4].map((l) => {
    const daun = new Jaring(), batang = new Jaring()
    buluh.forEach((q, i) => { if (l === 0 || i % (l * 3) === 0) batang.pipa(jalur(q, [9, 5, 3, 2, 2][l]!), (k) => 0.042 * (1 - 0.8 * (k / [9, 5, 3, 2, 2][l]!)), [5, 4, 3, 3, 3][l]!, { b: B.polos, w: i % 3 ? 0x8a9448 : 0xa39a55, r: 0.7 }, false) })
    const m = Math.round(kartu.length * BAGIAN[l]!), besar = Math.pow(kartu.length / m, 0.46)
    for (let i = 0; i < m; i++) tulisKartu(daun, kartu[i]!, besar, false, (i * 0.618) % 1)
    return { daun, batang }
  })
  return { tinggi: H, jari: R, lod }
}

/** Semak: gumpalan kartu rendah tanpa batang. */
export function semak(benih: number, H: number, R: number, lapis: NamaDaun, warna: ReadonlyArray<number>, n: number, s: number, helai = false): Purwa {
  const a = seeded(benih), kartu: Array<Kartu> = []
  for (let i = 0; i < n; i++) {
    if (helai) {
      // blades standing in a clump: upright cards crossing at the middle
      const th = (i / n) * Math.PI + a() * 0.4, r = R * 0.35 * Math.sqrt(a()), t = a() * TAU
      kartu.push({ c: [Math.cos(t) * r, Math.sin(t) * r, s * 0.94 - 0.03], hadap: norm(-Math.sin(th), Math.cos(th), 0.12), pusat: [0, 0, -H * 0.6], s, putar: 0, lapis, w: ubah(warna[i % warna.length]!, campur(0.88, 1.12, a())), dalam: 0.12, lentur: 0.6 })
      continue
    }
    const z = 1 - 1.05 * a(), th = a() * TAU, r = Math.sqrt(Math.max(0, 1 - z * z)), k = campur(0.7, 1, a()), c: V3 = [Math.cos(th) * r * (R - s * 0.5) * k, Math.sin(th) * r * (R - s * 0.5) * k, Math.max(s * 0.35, z * (H - s * 0.5) * k)]
    kartu.push({ c, hadap: norm(c[0] / R + gauss(a) * 0.4, c[1] / R + gauss(a) * 0.4, z + 0.2 + gauss(a) * 0.3), pusat: [0, 0, H * 0.1], s: s * campur(0.8, 1.2, a()), putar: a() * TAU, lapis, w: ubah(warna[Math.floor(a() * warna.length)]!, campur(0.85, 1.15, a()), z * 0.2), dalam: jepit(0.75 - k * 0.6 + (1 - z) * 0.25), lentur: 0.4 })
  }
  const lod = [0, 1, 2, 3, 4].map((l) => {
    const daun = new Jaring(), m = Math.max(2, Math.round(n * [1, 0.5, 0.24, 0.1, 0.0417][l]!)), besar = helai ? 1 : Math.pow(n / m, 0.45)
    for (let i = 0; i < m; i++) tulisKartu(daun, kartu[i]!, besar, l === 0 && !helai, (i * 0.618) % 1)
    return { daun, batang: new Jaring() }
  })
  return { tinggi: H, jari: R, lod }
}
