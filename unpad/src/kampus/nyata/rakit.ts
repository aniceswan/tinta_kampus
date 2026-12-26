/** Jaring yang siap dipasang: larik-lariknya dan ruas-ruasnya, tanpa apa pun yang terikat pada perender. */
import { Jaring, type Mentah } from "./jaring.ts"
import { KELAS, petakkan, ringkaskan, type Petakan, type Ringkas } from "./petakan.ts"
import { D, TEGAK } from "./tumbuh.ts"

export interface Siap extends Mentah {
  readonly petakan: Petakan
  /** Jaring-jaring asalnya, bila ini gabungan dari beberapa. */
  readonly blok?: ReadonlyArray<Blok>
}
/** Satu jaring di dalam gabungan: bola yang memuatnya, sel-selnya, titik-titiknya, dan indeks bentuk lengkapnya. */
export interface Blok {
  readonly bola: Mentah["bola"]
  readonly sel: readonly [number, number]
  readonly titik: readonly [number, number]
  readonly indeks: readonly [number, number]
}

/** `berarah`: mukanya hanya tampak dari depan; `goyang`: bergerak sejauh ini ditiup angin (m). */
export function rakit(j: Jaring, berarah = true, goyang = 0): Siap | null {
  if (j.kosong()) return null
  const m = j.mentah()
  const petakan = petakkan(m.pos, m.idx, m.bola[3], berarah, goyang)
  return berarah ? { ...m, ...ringkaskan(m, m.idx, petakan) } : goyang > 0 ? jarangkan({ ...m, petakan }) : { ...m, petakan }
}

/** Kartu daun dari jauh: tinggal sebagian, masing-masing lebih besar, seperti tingkat-tingkat pohon. */
const DAUN_JAUH = [{ beda: 0.12, sisa: 0.5, besar: 1.42 }, { beda: 0.22, sisa: 0.22, besar: 2.05 }, { beda: 0.45, sisa: 0.08, besar: 3 }] as const
const TEGAKNYA = new Set([...TEGAK].map((n) => D[n]))
/** Separuh kartu daun ini, masing-masing lebih besar: untuk perangkat yang memorinya sedikit. */
export function tipiskan(asal: Jaring): Jaring {
  if (asal.kosong()) return asal
  const p = asal.potongan(), { sisa, besar } = DAUN_JAUH[0], idx: Array<number> = [], pos = p.pos.slice(), bhn = p.bhn.slice(), pakai = new Int32Array(p.titik).fill(-1), titik: Array<number> = []
  const ambil = (v: number) => { if (pakai[v]! < 0) pakai[v] = titik.push(v) - 1; idx.push(pakai[v]!) }
  for (let q = 0; q < p.idx.length; q += 3) {
    const i = p.idx[q]!, j = p.idx[q + 1]!, k = p.idx[q + 2]!
    if (!(q + 5 < p.idx.length && j === i + 1 && k === i + 2 && p.idx[q + 3] === i && p.idx[q + 4] === k && p.idx[q + 5] === k + 1)) { ambil(i); ambil(j); ambil(k); continue }
    q += 3
    if (Math.abs(Math.sin(i * 78.233) * 43758.5453) % 1 >= sisa) continue
    for (let e = 0; e < 3; e++) {
      const c = (pos[i * 3 + e]! + pos[i * 3 + 3 + e]! + pos[i * 3 + 6 + e]! + pos[i * 3 + 9 + e]!) / 4
      for (let v = 0; v < 4; v++) pos[(i + v) * 3 + e] = c + (pos[(i + v) * 3 + e]! - c) * besar
    }
    const l = p.bhn[i * 4]! & 31, ulang = Math.min(8, Math.round(((p.bhn[i * 4]! >> 5) + 1) * besar)) - 1
    if (!TEGAKNYA.has(l)) for (let v = 0; v < 4; v++) bhn[(i + v) * 4] = l + 32 * ulang
    for (const v of [i, i + 1, i + 2, i, i + 2, i + 3]) ambil(v)
  }
  const n = titik.length, o = { titik: n, pos: new Float32Array(n * 3), nrm: new Int8Array(n * 4), uvs: new Float32Array(n * 2), wrn: new Uint8Array(n * 4), bhn: new Uint8Array(n * 4), idx: Uint32Array.from(idx), ...(p.skala === undefined ? {} : { skala: p.skala }) }
  titik.forEach((v, i) => {
    o.pos.set(pos.subarray(v * 3, v * 3 + 3), i * 3); o.uvs.set(p.uvs.subarray(v * 2, v * 2 + 2), i * 2)
    o.nrm.set(p.nrm.subarray(v * 4, v * 4 + 4), i * 4); o.wrn.set(p.wrn.subarray(v * 4, v * 4 + 4), i * 4); o.bhn.set(bhn.subarray(v * 4, v * 4 + 4), i * 4)
  })
  const hasil = new Jaring()
  hasil.salin(o)
  return hasil
}
function jarangkan(s: Siap): Siap {
  const { idx, petakan: p } = s, R = p.awal.length, penuh = idx.length, tambah: Array<number> = [], asal: Array<number> = [], besar: Array<number> = [], kasar: Array<Ringkas> = []
  if (penuh < 3 * 400) return s
  let n = s.pos.length / 3
  for (const { beda, sisa, besar: b } of DAUN_JAUH) {
    const awal = new Uint32Array(R), sampai = new Uint32Array(R * KELAS)
    for (let r = 0; r < R; r++) {
      const m = tambah.length, a = p.awal[r]!, z = a + p.sampai[r * KELAS + KELAS - 1]!
      awal[r] = penuh + m
      for (let q = a; q < z; q += 3) {
        const i = idx[q]!, j = idx[q + 1]!, k = idx[q + 2]!
        // two triangles over four points of their own are a card; anything else stays as it is
        if (q + 5 < z && j === i + 1 && k === i + 2 && idx[q + 3] === i && idx[q + 4] === k && idx[q + 5] === k + 1) {
          q += 3
          if (Math.abs(Math.sin(i * 78.233) * 43758.5453) % 1 >= sisa) continue
          asal.push(i); besar.push(b); tambah.push(n, n + 1, n + 2, n, n + 2, n + 3); n += 4
        } else tambah.push(i, j, k)
      }
      // the thinning by distance is already in the share that is left
      for (let c = 0; c < KELAS; c++) sampai[r * KELAS + c] = tambah.length - m
    }
    kasar.push({ beda, awal, sampai })
  }
  const n0 = s.pos.length / 3, pos = new Float32Array(n * 3), nrm = new Int8Array(n * 4), uvs = new Float32Array(n * 2), wrn = new Uint8Array(n * 4), bhn = new Uint8Array(n * 4), baru = n < 65536 ? new Uint16Array(penuh + tambah.length) : new Uint32Array(penuh + tambah.length)
  pos.set(s.pos); nrm.set(s.nrm); uvs.set(s.uvs); wrn.set(s.wrn); bhn.set(s.bhn); baru.set(idx); baru.set(tambah, penuh)
  asal.forEach((i, q) => {
    const o = n0 + q * 4, b = besar[q]!
    nrm.copyWithin(o * 4, i * 4, i * 4 + 16); uvs.copyWithin(o * 2, i * 2, i * 2 + 8); wrn.copyWithin(o * 4, i * 4, i * 4 + 16); bhn.copyWithin(o * 4, i * 4, i * 4 + 16)
    for (let e = 0; e < 3; e++) {
      const c = (pos[i * 3 + e]! + pos[i * 3 + 3 + e]! + pos[i * 3 + 6 + e]! + pos[i * 3 + 9 + e]!) / 4
      for (let v = 0; v < 4; v++) pos[(o + v) * 3 + e] = c + (pos[(i + v) * 3 + e]! - c) * b
    }
    // the leaves on it keep their size: the cluster repeats more often (see tulisKartu)
    const l = bhn[i * 4]! & 31
    if (!TEGAKNYA.has(l)) for (let v = 0; v < 4; v++) bhn[(o + v) * 4] = l + 32 * (Math.min(8, Math.round(((bhn[i * 4]! >> 5) + 1) * b)) - 1)
  })
  return { pos, nrm, uvs, wrn, bhn, idx: baru, bola: s.bola, petakan: { ...p, kasar } }
}

const jumlah = <T>(l: ReadonlyArray<T>, f: (v: T) => number) => l.reduce((s, v) => s + f(v), 0)
/** Sambung larik-larik ini, masing-masing ditambah gesernya. */
function sambung(l: ReadonlyArray<{ readonly a: ArrayLike<number>; readonly g: number }>, lebih = 0): Uint32Array {
  const o = new Uint32Array(jumlah(l, (x) => x.a.length) + lebih)
  let n = 0
  for (const { a, g } of l) { for (let i = 0; i < a.length; i++) o[n + i] = a[i]! + g; n += a.length }
  return o
}

/** Titik sebanyak ini masih bisa ditunjuk indeks 16-bit, yang separuh ukuran 32-bit. */
const MUAT = 65535
/** Pecah jaring yang titiknya terlalu banyak untuk indeks 16-bit, sel demi sel; titik di batasnya tersimpan di keduanya. */
function pecah(s: Siap): Array<Siap> {
  const T = s.pos.length / 3, p = s.petakan
  if (T <= MUAT) return [s]
  const bentuknya = [p, ...p.kasar], hasil: Array<Siap> = [], milik = new Int32Array(T).fill(-1), nomor = new Uint32Array(T)
  let c0 = 0, asal: Array<number> = []
  const tutup = (c1: number) => {
    const r0 = p.ruas[c0]!, R = p.ruas[c1]! - r0, n = asal.length, isi: Array<number> = [], jadi: Array<Omit<Ringkas, "beda">> = []
    asal.forEach((v, i) => { nomor[v] = i })
    let penuh = 0
    bentuknya.forEach((b, e) => {
      const awal = new Uint32Array(R)
      for (let r = 0; r < R; r++) {
        const a = b.awal[r0 + r]!, m = b.sampai[(r0 + r) * KELAS + KELAS - 1]!
        // the same range as the form before it: still kept once
        if (e > 0 && a === bentuknya[e - 1]!.awal[r0 + r]!) { awal[r] = jadi[e - 1]!.awal[r]!; continue }
        awal[r] = isi.length
        for (let q = a; q < a + m; q++) isi.push(nomor[s.idx[q]!]!)
      }
      jadi.push({ awal, sampai: b.sampai.slice(r0 * KELAS, (r0 + R) * KELAS) })
      if (e === 0) penuh = isi.length
    })
    const pos = new Float32Array(n * 3), nrm = new Int8Array(n * 4), uvs = new Float32Array(n * 2), wrn = new Uint8Array(n * 4), bhn = new Uint8Array(n * 4), lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity]
    asal.forEach((v, i) => {
      for (let e = 0; e < 3; e++) { const x = (pos[i * 3 + e] = s.pos[v * 3 + e]!); lo[e] = Math.min(lo[e]!, x); hi[e] = Math.max(hi[e]!, x) }
      for (let e = 0; e < 2; e++) uvs[i * 2 + e] = s.uvs[v * 2 + e]!
      for (let e = 0; e < 4; e++) { nrm[i * 4 + e] = s.nrm[v * 4 + e]!; wrn[i * 4 + e] = s.wrn[v * 4 + e]!; bhn[i * 4 + e] = s.bhn[v * 4 + e]! }
    })
    hasil.push({
      pos, nrm, uvs, wrn, bhn, idx: n < 65536 ? Uint16Array.from(isi) : Uint32Array.from(isi),
      bola: [(lo[0]! + hi[0]!) / 2, (lo[1]! + hi[1]!) / 2, (lo[2]! + hi[2]!) / 2, Math.hypot(hi[0]! - lo[0]!, hi[1]! - lo[1]!, hi[2]! - lo[2]!) / 2],
      petakan: {
        sel: c1 - c0, kotak: p.kotak.slice(c0 * 6, c1 * 6), ruas: p.ruas.slice(c0, c1 + 1).map((r) => r - r0), kerucut: p.kerucut.slice(r0 * 6, (r0 + R) * 6),
        ...jadi[0]!, kasar: p.kasar.map(({ beda }, e) => ({ beda, ...jadi[e + 1]! })), penuh
      }
    })
    c0 = c1; asal = []
  }
  for (let c = 0; c < p.sel; c++) {
    const tambah = () => {
      for (const b of bentuknya) for (let r = p.ruas[c]!; r < p.ruas[c + 1]!; r++) for (let q = b.awal[r]!, z = q + b.sampai[r * KELAS + KELAS - 1]!; q < z; q++) {
        const v = s.idx[q]!
        if (milik[v] !== hasil.length) { milik[v] = hasil.length; asal.push(v) }
      }
    }
    const n = asal.length
    tambah()
    if (asal.length > MUAT && c > c0) { asal.length = n; tutup(c); tambah() }
  }
  tutup(p.sel)
  return hasil
}

/**
 * Jadikan jaring-jaring ini sesedikit mungkin, supaya sekali perintah menggambar banyak; tiap sel tetap dipilih
 * sendiri-sendiri. Urutan bloknya tetap urutan asalnya; `utuh`: satu blok tiap jaring, sebesar apa pun.
 */
export function satukan(masuk: Iterable<Siap | null>, utuh = false): Array<Siap> {
  const semua = utuh ? masuk : Array.from(masuk).flatMap((s) => (s ? pecah(s) : []))
  const isi: Array<Array<Siap>> = []
  let n = Infinity
  for (const s of semua) {
    if (!s) continue
    const t = s.pos.length / 3
    if (n + t > MUAT) { isi.push([]); n = 0 }
    isi.at(-1)!.push(s); n += t
  }
  return isi.map(gabung)
}
function gabung(l: ReadonlyArray<Siap>): Siap {
  const T = jumlah(l, (s) => s.pos.length / 3), I = jumlah(l, (s) => s.idx.length), penuh = jumlah(l, (s) => s.petakan.penuh)
  const pos = new Float32Array(T * 3), nrm = new Int8Array(T * 4), uvs = new Float32Array(T * 2), wrn = new Uint8Array(T * 4), bhn = new Uint8Array(T * 4), idx = T < 65536 ? new Uint16Array(I) : new Uint32Array(I)
  // the full forms of all of them first, then the simple ones: f and k are where those of this mesh go
  const blok: Array<Blok> = [], letak: Array<{ readonly s: Siap; readonly f: number; readonly k: number; readonly r: number }> = []
  let t = 0, f = 0, k = penuh, c = 0, r = 0
  for (const s of l) {
    const n = s.pos.length / 3, p = s.petakan
    pos.set(s.pos, t * 3); nrm.set(s.nrm, t * 4); uvs.set(s.uvs, t * 2); wrn.set(s.wrn, t * 4); bhn.set(s.bhn, t * 4)
    for (let q = 0; q < p.penuh; q++) idx[f + q] = s.idx[q]! + t
    for (let q = p.penuh, o = k - p.penuh; q < s.idx.length; q++) idx[o + q] = s.idx[q]! + t
    blok.push({ bola: s.bola, sel: [c, c + p.sel], titik: [t, n], indeks: [f, p.penuh] }); letak.push({ s, f, k: k - p.penuh, r })
    t += n; f += p.penuh; k += s.idx.length - p.penuh; c += p.sel; r += p.awal.length
  }
  const kotak = new Float32Array(c * 6), kerucut = new Float32Array(r * 6), q = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity]
  letak.forEach(({ s, r }, n) => { kotak.set(s.petakan.kotak, blok[n]!.sel[0] * 6); kerucut.set(s.petakan.kerucut, r * 6) })
  for (let o = 0; o < kotak.length; o += 6) for (let e = 0; e < 3; e++) { q[e] = Math.min(q[e]!, kotak[o + e]!); q[e + 3] = Math.max(q[e + 3]!, kotak[o + e + 3]!) }
  const ruas = sambung(letak.map(({ s, r }) => ({ a: s.petakan.ruas.subarray(0, s.petakan.sel), g: r })), 1)
  ruas[c] = r
  // a mesh without simple forms stands in with its full one
  const kasar = (l.find((s) => s.petakan.kasar.length)?.petakan.kasar ?? []).map(({ beda }, e) => ({
    beda,
    awal: sambung(letak.map(({ s, f, k }) => { const q = s.petakan.kasar[e]; return q ? { a: q.awal.map((v) => v + (v < s.petakan.penuh ? f : k)), g: 0 } : { a: s.petakan.awal, g: f } })),
    sampai: sambung(letak.map(({ s }) => ({ a: (s.petakan.kasar[e] ?? s.petakan).sampai, g: 0 })))
  }))
  const petakan: Petakan = { sel: c, kotak, ruas, kerucut, awal: sambung(letak.map(({ s, f }) => ({ a: s.petakan.awal, g: f }))), sampai: sambung(letak.map(({ s }) => ({ a: s.petakan.sampai, g: 0 }))), kasar, penuh }
  return { pos, nrm, uvs, wrn, bhn, idx, petakan, blok, bola: [(q[0]! + q[3]!) / 2, (q[1]! + q[4]!) / 2, (q[2]! + q[5]!) / 2, Math.hypot(q[3]! - q[0]!, q[4]! - q[1]!, q[5]! - q[2]!) / 2] }
}

/** Semua penyangga di dalam sebuah hasil, supaya dipindahkan antarpekerja alih-alih disalin. */
export function penyangga(v: unknown, l = new Set<ArrayBuffer>()): Set<ArrayBuffer> {
  if (ArrayBuffer.isView(v)) { if (v.buffer instanceof ArrayBuffer) l.add(v.buffer) }
  else if (Array.isArray(v)) { if (typeof v[0] !== "number") for (const q of v) penyangga(q, l) }
  else if (v && typeof v === "object") for (const q of Object.values(v)) penyangga(q, l)
  return l
}
