/** Memecah sebuah jaring menjadi ruas-ruas kecil menurut letak, arah muka dan kehalusannya; petak.ts yang menggambarnya. */
import type { Potongan } from "./jaring.ts"

/** Jarak (m, pada patokan FOKUS) tempat kepingan tiap kelas tak digambar lagi; kelas 0 selalu digambar. */
export const BATAS = [Infinity, 480, 160, 80, 40, 20] as const
export const KELAS = BATAS.length
/** Tebal kepingan (m) yang pada jarak 1 m selebar PUDAR piksel. */
const PUDAR = 0.2
/** Bagian kartu daun yang tak digambar lagi di luar jarak tiap kelas: dari jauh tajuk tetap rapat tanpanya. */
const JARANG = [0, 0.3, 0.3, 0, 0, 0] as const
export const TEBAL = PUDAR / 772
/** Arah muka: atas, bawah, delapan mata angin, dan campuran yang tak pernah dianggap membelakangi. */
const CAMPUR = 10, ARAH = 11
/** Rata-rata segitiga per sel, dan isi terkecil sebuah ruas berarah. */
const ISI = 1300, SEDIKIT = 30

export interface Petakan {
  readonly sel: number
  /** Enam angka tiap sel: sudut terkecil dan terbesar kotaknya. */
  readonly kotak: Float32Array
  /** Ruas pertama tiap sel; satu lebih banyak daripada selnya. */
  readonly ruas: Uint32Array
  /** Enam angka tiap ruas: sumbu arah mukanya, sinus dan tangen setengah sudut sebarannya, dan bidang terdekat di sumbu itu. */
  readonly kerucut: Float32Array
  readonly awal: Uint32Array
  /** Banyaknya indeks tiap ruas sampai tiap kelas kehalusan. */
  readonly sampai: Uint32Array
  /** Bentuk-bentuk ringkas tiap ruas untuk jarak jauh, makin lama makin kasar; indeksnya menyusul sesudah yang lengkap. */
  readonly kasar: ReadonlyArray<Ringkas>
  /** Banyaknya indeks bentuk lengkap. */
  readonly penuh: number
}

export interface Ringkas {
  /** Dipakai begitu satu piksel layar selebar ini (m) atau lebih. */
  readonly beda: number
  readonly awal: Uint32Array
  readonly sampai: Uint32Array
}

/**
 * Bentuk ringkas: titik-titik yang sekotak kisi sebesar ini (m) dilebur menjadi satu. Segitiga kecil yang menjadi garis
 * hilang; yang panjangnya lebih dari PANJANG kotak tak disentuh, jadi dinding, tiang dan kabel tetap di tempatnya.
 */
export const KASAR = [0.08, 0.2, 0.5] as const
const PANJANG = 4

let sandiA = new Int32Array(1 << 16), sandiB = new Int32Array(1 << 16), wakil = new Uint32Array(1 << 16), wadah = new Int32Array(1 << 17)

/** Isi `wakil`: titik pertama yang sekotak, sehadap, sebahan dan hampir sewarna dengan tiap titik. */
function wakilkan(j: Titik, e: number) {
  const { pos: p, nrm: n, wrn: w, bhn: b } = j, N = p.length / 3
  if (sandiA.length < N) { const m = Math.ceil(N * 1.3); sandiA = new Int32Array(m); sandiB = new Int32Array(m); wakil = new Uint32Array(m) }
  let M = 1 << 10
  while (M < N * 2) M <<= 1
  if (wadah.length < M) wadah = new Int32Array(M)
  wadah.fill(0, 0, M)
  const x0 = p[0]!, y0 = p[1]!, z0 = p[2]!
  for (let i = 0; i < N; i++) {
    const cx = Math.floor((p[i * 3]! - x0) / e), cy = Math.floor((p[i * 3 + 1]! - y0) / e), cz = Math.floor((p[i * 3 + 2]! - z0) / e)
    const A = (cx & 0xffff) | (cz << 16), B = (cy & 0x7ff) | (((n[i * 4]! + 128) >> 6) << 11) | (((n[i * 4 + 1]! + 128) >> 6) << 13) | (((n[i * 4 + 2]! + 128) >> 6) << 15) | ((b[i * 4]! & 63) << 17) | ((w[i * 4]! >> 5) << 23) | ((w[i * 4 + 1]! >> 5) << 26) | ((w[i * 4 + 2]! >> 5) << 29)
    let h = Math.imul(A ^ Math.imul(B, 0x9e3779b1), 0x85ebca6b)
    h = (h ^ (h >>> 15)) & (M - 1)
    for (;;) {
      const q = wadah[h]!
      if (q === 0) { wadah[h] = i + 1; wakil[i] = i; sandiA[i] = A; sandiB[i] = B; break }
      if (sandiA[q - 1] === A && sandiB[q - 1] === B) { wakil[i] = q - 1; break }
      h = (h + 1) & (M - 1)
    }
  }
}

/** Potongan ini dengan rincian di bawah `e` meter dilebur, dan titik yang tak lagi terpakai dibuang. */
export function ringkasan(p: Potongan, e: number): Potongan {
  wakilkan(p, e)
  const q = p.pos, idx: Array<number> = [], pakai = new Int32Array(p.titik).fill(-1), asal: Array<number> = [], batas = (PANJANG * e) ** 2
  const jarak2 = (a: number, b: number) => (q[a * 3]! - q[b * 3]!) ** 2 + (q[a * 3 + 1]! - q[b * 3 + 1]!) ** 2 + (q[a * 3 + 2]! - q[b * 3 + 2]!) ** 2
  for (let i = 0; i < p.idx.length; i += 3) {
    let t = [p.idx[i]!, p.idx[i + 1]!, p.idx[i + 2]!] as const
    if (Math.max(jarak2(t[0], t[1]), jarak2(t[1], t[2]), jarak2(t[0], t[2])) <= batas) {
      t = [wakil[t[0]]!, wakil[t[1]]!, wakil[t[2]]!]
      if (t[0] === t[1] || t[1] === t[2] || t[0] === t[2]) continue
    }
    for (const v of t) { if (pakai[v]! < 0) pakai[v] = asal.push(v) - 1; idx.push(pakai[v]!) }
  }
  const n = asal.length, o = { titik: n, pos: new Float32Array(n * 3), nrm: new Int8Array(n * 4), uvs: new Float32Array(n * 2), wrn: new Uint8Array(n * 4), bhn: new Uint8Array(n * 4), idx: Uint32Array.from(idx), ...(p.skala === undefined ? {} : { skala: p.skala }) }
  asal.forEach((v, i) => {
    o.pos.set(q.subarray(v * 3, v * 3 + 3), i * 3); o.uvs.set(p.uvs.subarray(v * 2, v * 2 + 2), i * 2)
    o.nrm.set(p.nrm.subarray(v * 4, v * 4 + 4), i * 4); o.wrn.set(p.wrn.subarray(v * 4, v * 4 + 4), i * 4); o.bhn.set(p.bhn.subarray(v * 4, v * 4 + 4), i * 4)
  })
  return o
}

/** Larik-larik titik yang dibaca `ringkaskan`. */
export interface Titik {
  readonly pos: Float32Array
  readonly nrm: Int8Array
  readonly wrn: Uint8Array
  readonly bhn: Uint8Array
}

/** Bentuk ringkas yang isinya masih lebih dari sekian bagian bentuk sebelumnya tak disimpan: ruasnya menunjuk yang sebelumnya. */
const HEMAT = 0.8

/** Tambahkan bentuk-bentuk ringkas di belakang indeks yang sudah dipetakkan. */
export function ringkaskan(j: Titik, idx: Uint16Array | Uint32Array, k: Petakan): { readonly idx: Uint16Array | Uint32Array; readonly petakan: Petakan } {
  const p = j.pos, R = k.awal.length, penuh = idx.length, kasar: Array<Ringkas> = []
  // a mesh that is small anyway gains nothing
  if (penuh < 3 * 400) return { idx, petakan: k }
  let o = new Uint32Array(penuh), m = 0
  const jarak2 = (a: number, b: number) => (p[a * 3]! - p[b * 3]!) ** 2 + (p[a * 3 + 1]! - p[b * 3 + 1]!) ** 2 + (p[a * 3 + 2]! - p[b * 3 + 2]!) ** 2
  let lalu: Omit<Ringkas, "beda"> = k
  for (const e of KASAR) {
    wakilkan(j, e)
    const awal = new Uint32Array(R), sampai = new Uint32Array(R * KELAS), batas = (PANJANG * e) ** 2
    for (let r = 0; r < R; r++) {
      const mulai = m
      awal[r] = penuh + m
      for (let c = 0; c < KELAS; c++) {
        const a = k.awal[r]! + (c ? k.sampai[r * KELAS + c - 1]! : 0), z = k.awal[r]! + k.sampai[r * KELAS + c]!
        if (m + z - a > o.length) { const l = new Uint32Array(Math.ceil((m + z - a) * 1.6)); l.set(o.subarray(0, m)); o = l }
        for (let q = a; q < z; q += 3) {
          const A = idx[q]!, B = idx[q + 1]!, C = idx[q + 2]!
          if (Math.max(jarak2(A, B), jarak2(B, C), jarak2(A, C)) > batas) { o[m++] = A; o[m++] = B; o[m++] = C; continue }
          const u = wakil[A]!, v = wakil[B]!, w = wakil[C]!
          if (u === v || v === w || u === w) continue
          o[m++] = u; o[m++] = v; o[m++] = w
        }
        sampai[r * KELAS + c] = m - mulai
      }
      if (m - mulai > HEMAT * lalu.sampai[r * KELAS + KELAS - 1]!) {
        m = mulai; awal[r] = lalu.awal[r]!
        sampai.set(lalu.sampai.subarray(r * KELAS, r * KELAS + KELAS), r * KELAS)
      }
    }
    kasar.push({ beda: e, awal, sampai }); lalu = { awal, sampai }
  }
  const semua = idx instanceof Uint16Array ? new Uint16Array(penuh + m) : new Uint32Array(penuh + m)
  semua.set(idx); semua.set(o.subarray(0, m), penuh)
  return { idx: semua, petakan: { ...k, kasar } }
}

let kunci = new Uint32Array(1 << 16), kelas = new Uint8Array(1 << 16), arah = new Float32Array(3 << 16), salinan = new Uint32Array(3 << 16)

/**
 * Urutkan ulang indeks jaring ini dan catat ruas-ruasnya. `berarah`: mukanya hanya tampak dari depan; `goyang`: kotaknya
 * dilebarkan sekian meter untuk bentuk yang bergerak ditiup angin.
 */
export function petakkan(p: Float32Array, idx: Uint16Array | Uint32Array, jari: number, berarah: boolean, goyang = 0, isi = ISI): Petakan {
  const n = idx.length / 3
  if (kunci.length < n) { const m = Math.ceil(n * 1.3); kunci = new Uint32Array(m); kelas = new Uint8Array(m); arah = new Float32Array(m * 3); salinan = new Uint32Array(m * 3) }
  let X0 = Infinity, Y0 = Infinity, Z0 = Infinity, X1 = -Infinity, Y1 = -Infinity, Z1 = -Infinity
  for (let i = 0; i < p.length; i += 3) {
    const x = p[i]!, y = p[i + 1]!, z = p[i + 2]!
    if (x < X0) X0 = x
    if (x > X1) X1 = x
    if (y < Y0) Y0 = y
    if (y > Y1) Y1 = y
    if (z < Z0) Z0 = z
    if (z > Z1) Z1 = z
  }
  // cubes, as many as it takes to share the triangles out; a surface fills only part of them
  let S = Math.max(5, 2 * jari)
  const mau = Math.min(2048, n / isi)
  for (; S > 5 && Math.ceil((X1 - X0) / S) * Math.ceil((Z1 - Z0) / S) * Math.ceil((Y1 - Y0) / S) < mau; S *= 0.86);
  const nx = Math.max(1, Math.ceil((X1 - X0) / S)), ny = Math.max(1, Math.ceil((Y1 - Y0) / S)), nz = Math.max(1, Math.ceil((Z1 - Z0) / S)), kisi = nx * ny * nz

  // a piece is a run of triangles that share points; its thickness decides how far away it still counts
  let q0 = 0, v1 = -1, luas = 0, x0 = Infinity, y0 = Infinity, z0 = Infinity, x1 = -Infinity, y1 = -Infinity, z1 = -Infinity
  const tutup = (sampai: number) => {
    const a = x1 - x0, b = y1 - y0, c = z1 - z0, kedua = Math.max(Math.min(a, b), Math.min(Math.max(a, b), c)), tebal = Math.min(kedua, (1.3 * luas) / (Math.sqrt(a * a + b * b + c * c) + 1e-9))
    let k = 0
    if (berarah) while (k + 1 < KELAS && tebal < BATAS[k + 1]! * TEBAL) k++
    else {
      // leaf cards: chance decides, the same way at every visit
      let u = Math.abs(Math.sin(q0 * 12.9898) * 43758.5453) % 1
      for (let e = 1; e < KELAS; e++) if ((u -= JARANG[e]!) < 0) { k = e; break }
    }
    kelas.fill(k, q0, sampai)
  }
  for (let q = 0; q < n; q++) {
    const i = idx[q * 3]!, j = idx[q * 3 + 1]!, k = idx[q * 3 + 2]!
    if (i > v1 && j > v1 && k > v1) {
      if (q > 0) tutup(q)
      q0 = q; luas = 0; x0 = y0 = z0 = Infinity; x1 = y1 = z1 = -Infinity
    }
    if (i > v1) v1 = i
    if (j > v1) v1 = j
    if (k > v1) v1 = k
    const ax = p[i * 3]!, ay = p[i * 3 + 1]!, az = p[i * 3 + 2]!, bx = p[j * 3]!, by = p[j * 3 + 1]!, bz = p[j * 3 + 2]!, cx = p[k * 3]!, cy = p[k * 3 + 1]!, cz = p[k * 3 + 2]!
    const lx = Math.min(ax, bx, cx), ly = Math.min(ay, by, cy), lz = Math.min(az, bz, cz), hx = Math.max(ax, bx, cx), hy = Math.max(ay, by, cy), hz = Math.max(az, bz, cz)
    if (lx < x0) x0 = lx
    if (ly < y0) y0 = ly
    if (lz < z0) z0 = lz
    if (hx > x1) x1 = hx
    if (hy > y1) y1 = hy
    if (hz > z1) z1 = hz
    const ux = bx - ax, uy = by - ay, uz = bz - az, wx = cx - ax, wy = cy - ay, wz = cz - az, mx = uy * wz - uz * wy, my = uz * wx - ux * wz, mz = ux * wy - uy * wx, l = Math.sqrt(mx * mx + my * my + mz * mz)
    luas += l * 0.5
    let d = CAMPUR
    if (berarah && l > 1e-12) {
      const ex = mx / l, ey = my / l, ez = mz / l, a = Math.abs(ex), b = Math.abs(ez)
      arah[q * 3] = ex; arah[q * 3 + 1] = ey; arah[q * 3 + 2] = ez
      // sectors centred on the compass points: most walls here run close to them
      d = ey > 0.86 ? 0 : ey < -0.86 ? 1 : b < 0.414 * a ? (ex > 0 ? 2 : 6) : a < 0.414 * b ? (ez > 0 ? 4 : 8) : ex > 0 ? (ez > 0 ? 3 : 9) : ez > 0 ? 5 : 7
    }
    const gx = Math.min(nx - 1, Math.floor((lx + hx - 2 * X0) / (2 * S))), gy = Math.min(ny - 1, Math.floor((ly + hy - 2 * Y0) / (2 * S))), gz = Math.min(nz - 1, Math.floor((lz + hz - 2 * Z0) / (2 * S)))
    kunci[q] = ((gz * nx + gx) * ny + gy) * ARAH + d
  }
  tutup(n)

  // small groups of a direction are not worth a range of their own
  const hitung = new Uint32Array(kisi * ARAH)
  for (let q = 0; q < n; q++) hitung[kunci[q]!]!++
  const ganti = new Uint32Array(kisi * ARAH)
  for (let i = 0; i < ganti.length; i++) ganti[i] = hitung[i]! < SEDIKIT ? i - (i % ARAH) + CAMPUR : i
  const mulai = new Uint32Array(kisi * ARAH * KELAS + 1)
  for (let q = 0; q < n; q++) { const k = ganti[kunci[q]!]! * KELAS + kelas[q]!; kunci[q] = k; mulai[k + 1]!++ }
  for (let i = 0; i + 1 < mulai.length; i++) mulai[i + 1]! += mulai[i]!
  const isiRuas: Array<number> = [], isiSel: Array<number> = [], ruasSel: Array<number> = [0]
  for (let c = 0; c < kisi; c++) {
    const a = c * ARAH * KELAS
    if (mulai[a + ARAH * KELAS]! === mulai[a]!) continue
    for (let d = 0; d < ARAH; d++) if (mulai[a + (d + 1) * KELAS]! > mulai[a + d * KELAS]!) isiRuas.push(a + d * KELAS)
    isiSel.push(c); ruasSel.push(isiRuas.length)
  }
  const R = isiRuas.length, awal = new Uint32Array(R), sampai = new Uint32Array(R * KELAS), kerucut = new Float32Array(R * 6), kotak = new Float32Array(isiSel.length * 6)
  isiRuas.forEach((k, r) => {
    awal[r] = mulai[k]! * 3
    for (let e = 0; e < KELAS; e++) sampai[r * KELAS + e] = (mulai[k + e + 1]! - mulai[k]!) * 3
  })
  const letak = mulai.slice(), urut = salinan
  for (let q = 0; q < n; q++) { const o = letak[kunci[q]!]!++ * 3; urut[o] = idx[q * 3]!; urut[o + 1] = idx[q * 3 + 1]!; urut[o + 2] = idx[q * 3 + 2]!; kunci[q] = o }
  if (berarah) {
    // the cone that holds the directions of a range, and the plane in front of which its faces show
    const asal = new Uint32Array(n)
    for (let q = 0; q < n; q++) asal[kunci[q]! / 3] = q
    for (let r = 0; r < R; r++) {
      const a = awal[r]! / 3, b = a + sampai[r * KELAS + KELAS - 1]! / 3, o = r * 6
      if ((isiRuas[r]! / KELAS) % ARAH === CAMPUR) { kerucut[o + 3] = 2; kerucut[o + 4] = Infinity; continue }
      let sx = 0, sy = 0, sz = 0
      for (let q = a; q < b; q++) { const e = asal[q]! * 3; sx += arah[e]!; sy += arah[e + 1]!; sz += arah[e + 2]! }
      const l = Math.hypot(sx, sy, sz)
      sx /= l; sy /= l; sz /= l
      let c = 1, d = Infinity
      for (let q = a; q < b; q++) {
        const e = asal[q]! * 3, f = arah[e]! * sx + arah[e + 1]! * sy + arah[e + 2]! * sz
        if (f < c) c = f
        for (let k = 0; k < 3; k++) { const v = urut[q * 3 + k]! * 3, h = p[v]! * sx + p[v + 1]! * sy + p[v + 2]! * sz; if (h < d) d = h }
      }
      const sn = Math.sqrt(Math.max(0, 1 - c * c)) + 1e-4
      kerucut[o] = sx; kerucut[o + 1] = sy; kerucut[o + 2] = sz; kerucut[o + 3] = c > 0.2 ? sn : 2; kerucut[o + 4] = c > 0.2 ? sn / c : Infinity; kerucut[o + 5] = d
    }
  } else for (let r = 0; r < R; r++) { kerucut[r * 6 + 3] = 2; kerucut[r * 6 + 4] = Infinity }
  isiSel.forEach((_, c) => {
    let a0 = Infinity, b0 = Infinity, c0 = Infinity, a1 = -Infinity, b1 = -Infinity, c1 = -Infinity
    const r1 = ruasSel[c + 1]! - 1, akhir = awal[r1]! + sampai[r1 * KELAS + KELAS - 1]!
    for (let i = awal[ruasSel[c]!]!; i < akhir; i++) {
      const v = urut[i]! * 3, x = p[v]!, y = p[v + 1]!, z = p[v + 2]!
      if (x < a0) a0 = x
      if (x > a1) a1 = x
      if (y < b0) b0 = y
      if (y > b1) b1 = y
      if (z < c0) c0 = z
      if (z > c1) c1 = z
    }
    kotak.set([a0 - goyang, b0 - goyang, c0 - goyang, a1 + goyang, b1 + goyang, c1 + goyang], c * 6)
  })
  for (let i = 0; i < idx.length; i++) idx[i] = urut[i]!
  return { sel: isiSel.length, kotak, ruas: Uint32Array.from(ruasSel), kerucut, awal, sampai, kasar: [], penuh: idx.length }
}
