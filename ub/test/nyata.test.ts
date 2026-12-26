import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import { gunzipSync } from "node:zlib"
import { test } from "node:test"
import { Color, GreaterEqualCompare, LessEqualCompare, Scene, Vector3 } from "three"
import { Bayang } from "../src/kampus/nyata/bayang.ts"
import { Tahap } from "../src/kampus/nyata/petak.ts"
import { loadCampus } from "../src/kampus/campus.ts"
import { inside, toSegment } from "../src/kampus/geo.ts"
import { Jalur, LAMA } from "../src/kampus/nyata/drone.ts"
import { bangunGedung, punyaBentuk } from "../src/kampus/nyata/gedung/index.ts"
import { KELOMPOK, rapikanPohon } from "../src/kampus/nyata/halaman/index.ts"
import type { DaftarPohon } from "../src/kampus/nyata/hutan.ts"
import { Jaring, type Cat, type Mentah } from "../src/kampus/nyata/jaring.ts"
import { Isi, type BangunanSiap } from "../src/kampus/nyata/pabrik-isi.ts"
import { BATAS, KASAR, KELAS, type Petakan } from "../src/kampus/nyata/petakan.ts"
import { buka, kemas, type Kemasan } from "../src/kampus/nyata/kemas.ts"
import { penyangga, rakit, satukan, type Siap } from "../src/kampus/nyata/rakit.ts"
import { Lentur } from "../src/kampus/nyata/lentur.ts"
import { Medan } from "../src/kampus/nyata/medan.ts"
import { Tabrak } from "../src/kampus/nyata/tabrak.ts"
import { Tanah } from "../src/kampus/nyata/tanah.ts"
import { unduhBiner } from "../src/kampus/nyata/unduh.ts"
import { dariTouchpad } from "../src/kampus/nyata/masukan.ts"
import { susunan, tuasHalus } from "../src/kampus/nyata/stik.ts"

const baca = (f: string) => readFileSync(new URL(`../public/nyata/${f}`, import.meta.url))
const penuh = (f: string): ArrayBuffer => new Uint8Array(gunzipSync(baca(f))).buffer
const isi = new Isi({ medan: penuh("medan.bin"), tapak: penuh("tapak.bin"), huruf: baca("huruf.json").toString(), kota: penuh("kota.bin"), ringkas: 0 })
const abu: Cat = { b: 0, w: 0x808080 }

/** Segitiga-segitiga sebuah jaring tanpa memedulikan urutannya. */
const segitiga = (idx: ArrayLike<number>) => Array.from({ length: idx.length / 3 }, (_, i) => `${idx[i * 3]},${idx[i * 3 + 1]},${idx[i * 3 + 2]}`).sort()
const banyak = (p: Petakan, k: number) => Array.from(p.awal, (_, r) => p.sampai[r * KELAS + k]!).reduce((s, n) => s + n, 0)

/** Tiap ruas utuh, kotaknya memuat isinya, dan tak ada titik yang bukan angka. */
function sehat(s: Siap | Kemasan, nama: string) {
  const pos = "pos" in s ? s.pos : buka(s.titik, s.letak)
  assert.equal(banyak(s.petakan, KELAS - 1), s.petakan.penuh, `${nama}: every triangle belongs to exactly one range`)
  assert.ok(s.idx.every((i) => i < pos.length / 3), `${nama}: indices within the points`)
  assert.ok(pos.every(Number.isFinite), `${nama}: finite positions`)
  const { kotak, ruas, awal, sampai, sel } = s.petakan
  for (let c = 0; c < sel; c++) for (let r = ruas[c]!; r < ruas[c + 1]!; r++) for (let i = awal[r]!; i < awal[r]! + sampai[r * KELAS + KELAS - 1]!; i += 97) for (let e = 0; e < 3; e++) {
    const v = pos[s.idx[i]! * 3 + e]!
    assert.ok(v >= kotak[c * 6 + e]! - 1e-3 && v <= kotak[c * 6 + 3 + e]! + 1e-3, `${nama}: a cell's box holds its triangles`)
  }
}
const bagian = (s: BangunanSiap) => [s.kulit, s.rinci, s.kaca, s.bening, s.daun].flat()

test("splitting a mesh into cells keeps every triangle, and drops only thin pieces from afar", () => {
  const j = new Jaring()
  for (let i = 0; i < 40; i++) for (let k = 0; k < 10; k++) j.di(i * 6, k * 6).kotak(0, 0, 0, 3, 3, 3, abu)
  for (let i = 0; i < 400; i++) j.di(i * 0.5, 3).kotak(0, 0, 4, 0.01, 0.01, 1, abu)
  const s = rakit(j)!, asal = j.mentah()
  assert.deepEqual(segitiga(s.idx.subarray(0, s.petakan.penuh)), segitiga(asal.idx))
  sehat(s, "boxes")
  // the forms for far away: fewer triangles, no point moved further than the diagonal of a grid cell, large faces untouched
  assert.equal(s.petakan.kasar.length, KASAR.length)
  // a range that hardly shrinks points at the form before it instead of being kept twice
  const isi = (e: number) => { const k = s.petakan.kasar[e]!, l = e ? s.petakan.kasar[e - 1]! : s.petakan; return Array.from(k.awal, (a, r) => ({ a, n: k.sampai[r * KELAS + KELAS - 1]!, bersama: a === l.awal[r] })) }
  assert.equal(s.idx.length, s.petakan.penuh + KASAR.reduce((n, _, e) => n + isi(e).reduce((m, r) => m + (r.bersama ? 0 : r.n), 0), 0))
  const besarSaja = (l: ReadonlyArray<string>) => l.filter((q) => { const [a, b, c] = q.split(",").map((i) => [0, 1, 2].map((e) => s.pos[Number(i) * 3 + e]!)); return Math.max(jarak(a!, b!), jarak(b!, c!), jarak(a!, c!)) > 1.01 }), jarak = (a: ReadonlyArray<number>, b: ReadonlyArray<number>) => Math.hypot(...a.map((v, i) => v - b[i]!))
  const ringkas = Uint32Array.from(isi(1).flatMap(({ a, n }) => Array.from(s.idx.subarray(a, a + n))))
  assert.ok(ringkas.length < s.petakan.penuh)
  assert.deepEqual(besarSaja(segitiga(ringkas)), besarSaja(segitiga(asal.idx)))
  const besar = banyak(s.petakan, 0), semua = banyak(s.petakan, KELAS - 1)
  assert.ok(besar > 0 && besar < semua, "the boxes are always drawn, the wires only from nearby")
  for (let k = 1; k < KELAS; k++) assert.ok(banyak(s.petakan, k) >= banyak(s.petakan, k - 1) && BATAS[k]! < BATAS[k - 1]!)
})

test("a range that is skipped for facing away really does face away", () => {
  const j = new Jaring()
  for (let i = 0; i < 60; i++) j.di((i % 10) * 7, Math.floor(i / 10) * 7, i * 0.2).kotak(0, 0, 0, 3, 2, 4, abu)
  const { pos, idx, petakan: p } = rakit(j)!
  for (const [x, y, z] of [[-80, 12, 40], [30, 90, -20], [200, 2, 5]] as const) for (let c = 0; c < p.sel; c++) {
    const terjauh = Math.max(...[0, 3].flatMap((a) => [1, 4].flatMap((b) => [2, 5].map((d) => Math.hypot(p.kotak[c * 6 + a]! - x, p.kotak[c * 6 + b]! - y, p.kotak[c * 6 + d]! - z)))))
    for (let r = p.ruas[c]!; r < p.ruas[c + 1]!; r++) {
      const q = r * 6, k = p.kerucut
      if (!(k[q + 5]! - (k[q]! * x + k[q + 1]! * y + k[q + 2]! * z) > 0.001 + k[q + 4]! * terjauh)) continue
      for (let i = p.awal[r]!; i < p.awal[r]! + p.sampai[r * KELAS + KELAS - 1]!; i += 3) {
        const t = (n: number) => [0, 1, 2].map((e) => pos[idx[i + n]! * 3 + e]!) as [number, number, number], [a, b, d] = [t(0), t(1), t(2)]
        const u = b.map((v, e) => v - a[e]!) as [number, number, number], w = d.map((v, e) => v - a[e]!) as [number, number, number]
        const n = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]] as const
        assert.ok(n[0] * (x - a[0]) + n[1] * (y - a[1]) + n[2] * (z - a[2]) <= 1e-3)
      }
    }
  }
})

test("meshes joined into one keep every triangle of each, in their own block", () => {
  const buat = (x: number, n: number) => { const j = new Jaring(); for (let i = 0; i < n; i++) j.di(x + (i % 20) * 3, Math.floor(i / 20) * 3).kotak(0, 0, 0, 1, 1, 1 + (i % 5), abu); return rakit(j)! }
  const l = [buat(0, 300), buat(500, 3), buat(900, 200)], s = satukan([l[0]!, null, l[1]!, l[2]!])[0]!
  sehat(s, "joined")
  assert.equal(s.petakan.penuh, l.reduce((n, q) => n + q.petakan.penuh, 0))
  l.forEach((q, i) => {
    const b = s.blok![i]!, titik = (m: Siap, a: number, z: number) => Array.from(m.idx.subarray(a, z), (v) => [0, 1, 2].map((e) => m.pos[v * 3 + e]))
    assert.deepEqual(titik(s, b.indeks[0], b.indeks[0] + b.indeks[1]), titik(q, 0, q.petakan.penuh))
    // the same ranges, for the full form and for every simple one
    for (let e = -1; e < KASAR.length; e++) {
      const A = e < 0 ? s.petakan : s.petakan.kasar[e]!, B = e < 0 ? q.petakan : (q.petakan.kasar[e] ?? q.petakan), r0 = s.petakan.ruas[b.sel[0]]!
      for (let r = 0; r < q.petakan.awal.length; r++) {
        const n = B.sampai[r * KELAS + KELAS - 1]!
        assert.equal(A.sampai[(r0 + r) * KELAS + KELAS - 1], n)
        assert.deepEqual(titik(s, A.awal[r0 + r]!, A.awal[r0 + r]! + n), titik(q, B.awal[r]!, B.awal[r]! + n))
      }
    }
  })
})

test("every campus building is built whole by a worker, with a roof at a sensible height", () => {
  const gedung = loadCampus().buildings.filter(punyaBentuk)
  assert.ok(gedung.length > 80)
  const l = isi.kerjakan("gedung", gedung)
  for (const s of bagian(l)) sehat(s, "buildings")
  assert.deepEqual(l.satu.map((g) => g.id), gedung.map((g) => g.id))
  for (const g of l.satu) {
    assert.ok(g.puncak >= 0 && g.puncak < 80, `${g.id}: ${g.puncak} m`)
    // each building's own block lies where the building stands
    if (g.blok < 0) continue
    const b = l.kulit.flatMap((s) => s.blok!)[g.blok]!, asal = gedung.find((q) => q.id === g.id)!
    assert.ok(Math.hypot(b.bola[0] - asal.centre[0], -b.bola[2] - asal.centre[1]) < b.bola[3], `${g.id}: its block is its own`)
  }
})

test("the grounds and the parked cars come out whole, whichever worker builds them", () => {
  let mobil = 0
  for (const kelompok of KELOMPOK) {
    const h = isi.kerjakan("halaman", { kelompok, hutan: { jenis: [], pohon: [] }, pameran: false })
    for (const s of [...bagian(h.lahan), ...h.lahan.parkir.jauh]) sehat(s, String(kelompok))
    assert.equal(h.lahan.parkir.jauh.flatMap((s) => s.blok!).length, h.lahan.parkir.petak.length)
    for (const p of h.lahan.parkir.petak) for (const [m] of p) { mobil++; assert.ok(h.mobil[m]) }
  }
  assert.ok(mobil > 100, `${mobil} cars`)
  const t = isi.kerjakan("tanah", null)
  for (const s of [...t.bidang, ...t.kerb, ...isi.kerjakan("kota", 900)]) sehat(s, "ground and city")
})

test("a tree has no more triangles at any level further away", () => {
  for (const nama of ["rindang", "palem", "gersang"]) for (const p of isi.kerjakan("pohon", nama)) {
    const n = p.lod.map((l) => l.daun.idx.length)
    assert.ok(p.lod.length >= 5 && n.every((v, i) => i === 0 || v <= n[i - 1]!) && n.at(-1)! < n[0]! / 8, `${nama}: ${n.join(" ")}`)
  }
})

test("the planted rows stand on soil or pavement, and no tree grows in the gate, the roundabout or the yard of FKG", () => {
  const tanah = new Tanah(penuh("tapak.bin"), new Medan(penuh("medan.bin"))), semua = rapikanPohon(tanah, JSON.parse(baca("pohon.json").toString()) as DaftarPohon, loadCampus().buildings), jenis = (n: string) => semua.pohon.filter((p) => semua.jenis[p[4]] === n)
  assert.ok(jenis("sawit").length > 90, `${jenis("sawit").length} oil palms`)
  assert.ok(jenis("palemraja").length > 8 && jenis("glodokan").length > 15)
  for (const n of ["sawit", "palemraja", "glodokan"]) for (const [x, y] of jenis(n)) assert.ok(!["aspal", "lapangan", "air", "lubang"].includes(tanah.lapisDi(x, y)), `${n} ${x.toFixed(0)} ${y.toFixed(0)}`)
  for (const [x, y] of semua.pohon) {
    assert.ok(Math.hypot(x + 5.2, y + 78.3) > 19, "nothing over the clock tower")
    assert.ok(!(x > -137 && x < -119 && y > -462 && y < -432), "the lanes of the gate are free")
    assert.ok(!(x > -35 && x < -2 && y > -400 && y < -366), "the yard of FKG is open")
  }
})

test("a result hands over each of its buffers once", () => {
  const j = new Jaring()
  j.di(0, 0).kotak(0, 0, 0, 1, 1, 1, abu)
  const m: Mentah = j.mentah(), l = penyangga({ a: [m, m], b: null, c: [1, 2, 3], d: "x" })
  assert.equal(l.size, 6)
  assert.ok(l.has(m.idx.buffer as ArrayBuffer))
})

test("packed data opens the same, whether the server has unpacked it already or not", async () => {
  const lama = globalThis.fetch, asli = new Uint8Array(penuh("medan.bin"))
  try {
    for (const d of [new Uint8Array(baca("medan.bin")), asli]) {
      globalThis.fetch = async () => new Response(d)
      assert.deepEqual(new Uint8Array(await unduhBiner("medan.bin")), asli)
    }
    globalThis.fetch = async () => new Response(null, { status: 404 })
    await assert.rejects(unduhBiner("x/medan.bin"), /medan\.bin: 404/)
  } finally {
    globalThis.fetch = lama
  }
})

test("the drone flies smoothly, above every roof it crosses, and low only over the way from the gate to FKG and round the roundabout", () => {
  const medan = new Medan(penuh("medan.bin")), j = new Jalur(), o = { x: 0, y: 0, z: 0, kx: 0, ky: 0, kz: 0, miring: 0 }, D = 0.1, gedung = loadCampus().buildings
  let lalu = NaN
  for (let t = 0; t <= LAMA; t += D) {
    const s = j.sikap(t, o), h = s.z - medan.tinggi(s.x, s.y), arah = Math.atan2(s.ky - s.y, s.kx - s.x)
    assert.ok(j.laju(t) < 28, `${t.toFixed(1)} s: no faster than a real drone (${j.laju(t).toFixed(0)} m/s)`)
    if (t > 7 && t < LAMA - 7) assert.ok(j.laju(t) > 0.45, `${t.toFixed(1)} s: it never stops`)
    if (!Number.isNaN(lalu)) assert.ok(Math.abs(Math.atan2(Math.sin(arah - lalu), Math.cos(arah - lalu))) / D < 0.4, `${t.toFixed(1)} s: it turns calmly`)
    lalu = arah
    assert.ok(h > 2.4, `${t.toFixed(1)} s: ${h.toFixed(1)} m above the ground`)
    if (h < 6) assert.ok(s.y < -350 || Math.hypot(s.x + 5.2, s.y + 78.3) < 32, `${t.toFixed(1)} s: low only where the way is clear`)
    for (const b of gedung) {
      if (Math.hypot(b.centre[0] - s.x, b.centre[1] - s.y) > 90) continue
      const jarak = Math.min(...b.footprint.map((p, i) => toSegment(s.x, s.y, p, b.footprint[(i + 1) % b.footprint.length]!).distance))
      if (inside(s.x, s.y, b.footprint) || jarak < 2.5) assert.ok(s.z > medan.tinggi(...b.centre) + b.top - b.base + 2, `${t.toFixed(1)} s: ${b.label} under it`)
    }
  }
})

test("beban lentur: daur tiga detak dulu, resolusi belakangan, dan tidak bolak-balik", () => {
  const l = new Lentur(), jalan = (n: number, ms: (l: Lentur) => number) => { let ganti = 0; for (let i = 0; i < n; i++) if (l.langkah(ms(l) / 1000, true)) ganti++; return ganti }
  jalan(120, () => 16.7)
  assert.deepEqual([l.daur, l.nilai], [2, 1])
  // a card that manages three ticks but not two: settles there at full sharpness, and tries again ever more rarely
  const beban = (q: Lentur) => (q.daur === 2 ? 25 : 16.7)
  jalan(200, beban)
  assert.deepEqual([l.daur, l.nilai], [3, 1])
  assert.ok(jalan(6000, beban) <= 12)
  assert.ok(jalan(6000, beban) <= 4)
  // one that is slower still gives up resolution, and gets it back as soon as the camera rests
  jalan(400, (q) => 40 * q.nilai)
  assert.ok(l.nilai < 1)
  for (let i = 0; i < 40; i++) l.langkah(0.0167, false)
  assert.equal(l.nilai, 1)
  // when fewer pixels do not help, the sharp picture stays
  const m = new Lentur()
  let kabur = 0
  for (let i = 0; i < 3000; i++) { m.langkah(0.033, true); if (m.nilai < 1) kabur++ }
  assert.ok(kabur < 200, `${kabur} blurred frames for nothing`)
})

test("a mesh too large for short indices is split without losing a triangle, and packing moves no point visibly", () => {
  const j = new Jaring()
  for (let i = 0; i < 4200; i++) j.di((i % 70) * 5, Math.floor(i / 70) * 5).kotak(0, 0, 0, 1 + (i % 3), 1, 1 + (i % 5), abu)
  const s = rakit(j)!, l = satukan([s])
  assert.ok(s.pos.length / 3 > 65535 && l.length > 1)
  const bentuknya = (m: Siap, e: number) => { const k = e < 0 ? m.petakan : m.petakan.kasar[e]!, o: Array<string> = []
    k.awal.forEach((a, r) => { for (let q = a; q < a + k.sampai[r * KELAS + KELAS - 1]!; q += 3) o.push([0, 1, 2].map((t) => Array.from(m.pos.subarray(m.idx[q + t]! * 3, m.idx[q + t]! * 3 + 3)).join()).join(";")) })
    return o }
  for (const m of l) { assert.ok(m.idx instanceof Uint16Array); sehat(m, "split") }
  for (let e = -1; e < KASAR.length; e++) assert.deepEqual(l.flatMap((m) => bentuknya(m, e)).sort(), bentuknya(s, e).sort())
  for (const m of l) {
    const k = kemas(m), p = buka(k.titik, k.letak)
    for (let i = 0; i < p.length; i++) assert.ok(Math.abs(p[i]! - m.pos[i]!) < 0.0005)
    for (let i = 0; i < m.uvs.length; i++) { const t = k.titik[(i >> 1) * 4 + 3]! >> 14; assert.ok(Math.abs(k.uvs[i]! / [1, 4096, 1024, 256][t]! - m.uvs[i]!) < 0.0021) }
  }
  assert.ok(satukan([s], true).length === 1)
})

test("shadow maps are drawn and compared the same way round every time, whichever way the depth runs", () => {
  for (const balik of [true, false]) {
    const b = new Bayang(new Scene(), [64, 64, 64], new Tahap(), balik), gambar = () => { while (b.perbarui(new Vector3(0, 6, 0), 100)); return b.lampu.map((l) => l.shadow.camera.projectionMatrix.toArray()) }
    b.atur(new Vector3(0.3, 1, 0.2), new Color(0xffffff), 3)
    const awal = gambar()
    b.semua()
    assert.deepEqual(gambar(), awal)
    for (const l of b.lampu) {
      assert.equal(l.shadow.camera.reversedDepth, balik)
      assert.equal(l.shadow.map!.depthTexture!.compareFunction, balik ? GreaterEqualCompare : LessEqualCompare)
      // the near end of the box is 1 when the depth runs backwards, and −1 otherwise
      assert.ok(Math.abs(new Vector3(0, 0, -l.shadow.camera.near).applyMatrix4(l.shadow.camera.projectionMatrix).z - (balik ? 1 : -1)) < 1e-6)
    }
  }
})

test("a device with little memory gets the same campus in smaller pieces", () => {
  const ringkas = new Isi({ medan: penuh("medan.bin"), tapak: penuh("tapak.bin"), huruf: baca("huruf.json").toString(), kota: penuh("kota.bin"), ringkas: 1 })
  const berat = (x: unknown): number => (ArrayBuffer.isView(x) ? x.byteLength : typeof x === "object" && x !== null ? Object.values(x).reduce((a: number, b: unknown) => a + berat(b), 0) : 0)
  const penuhnya = isi.kerjakan("pohon", "rindang"), kecil = ringkas.kerjakan("pohon", "rindang")
  assert.equal(kecil.length, penuhnya.length)
  assert.ok(berat(kecil) < berat(penuhnya) * 0.75, `${berat(kecil)} of ${berat(penuhnya)}`)
  for (const [i, p] of kecil.entries()) { assert.equal(p.lod.length, penuhnya[i]!.lod.length); assert.equal(p.tinggi, penuhnya[i]!.tinggi) }
})

test("every campus building has a roof", () => {
  for (const b of loadCampus().buildings.filter(punyaBentuk)) {
    const t = bangunGedung(b, 0)
    let atap = 0
    for (const j of [t.kulit, t.bening]) {
      if (j.kosong()) continue
      const { pos, idx } = j.potongan()
      for (let i = 0; i < idx.length; i += 3) {
        const [p, q, r] = [idx[i]! * 3, idx[i + 1]! * 3, idx[i + 2]! * 3] as const
        if (Math.min(pos[p + 1]!, pos[q + 1]!, pos[r + 1]!) < 2.1) continue
        atap += Math.max(0, (pos[q + 2]! - pos[p + 2]!) * (pos[r]! - pos[p]!) - (pos[q]! - pos[p]!) * (pos[r + 2]! - pos[p + 2]!)) / 2
      }
    }
    // the gazebos of one faculty share a footprint that is mostly garden
    assert.ok(atap > b.area * 0.25, `${b.name || b.id}: ${Math.round(atap)} m2 of roof over ${Math.round(b.area)} m2`)
  }
})

test("someone inside a column is known to be stuck, and beside it free", () => {
  const medan = { tinggi: () => 0 } as Partial<Medan> as Medan, tanah = { tinggi: () => 0, medan, lapisDi: () => "rumput" } as Partial<Tanah> as Tanah, t = new Tabrak(tanah), R = 0.6, n = 12
  // a closed round column, 3 m tall, in three.js axes
  const pos = Array.from({ length: n }, (_, i) => [0, 3].flatMap((h) => [Math.cos((i / n) * Math.PI * 2) * R, h, Math.sin((i / n) * Math.PI * 2) * R])).flat(), idx = Array.from({ length: n }, (_, i) => { const a = i * 2, b = ((i + 1) % n) * 2; return [a, b, b + 1, a, b + 1, a + 1] }).flat()
  t.tambah({ bola: [0, 1.5, 0, 2] } as Partial<Parameters<Tabrak["tambah"]>[0]> as Parameters<Tabrak["tambah"]>[0], () => [pos, idx, 0])
  t.dekati(0, 0)
  assert.equal(t.lega(0.05, 0.02, 0, 0.27), false)
  assert.equal(t.lega(1.5, 0, 0, 0.27), true)
  assert.equal(t.lurus(2, 0, 0, 0.27, 0, 0, 4), false)
  assert.equal(t.lurus(2, 0, 0, 0.27, 9, 0, 4), true)
})

test("setiap gedung kampus yang bernama punya keterangan bersumber", async () => {
  const { infoOf, buildingInfo } = await import("../src/kampus/data/info.ts"), { loadCampus: muat } = await import("../src/kampus/campus.ts")
  const nama = muat().buildings.filter((b) => b.campus && b.name)
  assert.deepEqual(nama.filter((b) => !infoOf(b)?.sources.length).map((b) => b.name), [])
  assert.deepEqual(buildingInfo.filter(([, i]) => !nama.some((b) => infoOf(b) === i)).map(([re]) => String(re)), [])
})

test("roda tetikus dan touchpad dibedakan, dan tuas gamepad punya daerah mati", () => {
  const e = (deltaY: number, wheelDeltaY: number, deltaX = 0, deltaMode = 0) => ({ deltaX, deltaY, deltaMode, wheelDeltaY })
  // wheels: Chrome on Windows and Linux, Firefox by lines, a Mac
  for (const r of [e(100, -120), e(-120, 120), e(53, -120), e(3, -120, 0, 1), e(4.000244140625, -12), e(240, -240)]) assert.equal(dariTouchpad(r), false, JSON.stringify(r))
  for (const r of [e(2, -6), e(-14, 42), e(40, -120), e(7, -7), e(0, 0, 5), e(30, -90, -4)]) assert.equal(dariTouchpad(r), true, JSON.stringify(r))
  assert.deepEqual(tuasHalus(0.1, -0.1), [0, 0])
  const [x, y] = tuasHalus(0.8, 0.8)
  assert.ok(Math.abs(Math.hypot(x, y) - 1) < 1e-9 && Math.abs(x - y) < 1e-9)
  assert.ok(tuasHalus(0.4, 0)[0] < 0.4 && tuasHalus(0.4, 0)[0] > 0)
})

test("susunan gamepad USB biasa, Xbox di Linux, dan yang baku", () => {
  const g = (id: string, n: number, mapping = "") => susunan({ id, mapping, axes: Array.from({ length: n }, () => 0) })
  const usb = " USB Gamepad           (Vendor: 0810 Product: 0001)", nama = (s: ReturnType<typeof g>, t: string) => s.tombol.findIndex((q) => q === t)
  // on Linux the kernel numbers Z before RZ; on Windows RZ is the sixth axis
  assert.deepEqual([g(usb, 6).kanan, g(usb, 6).arah, g(usb, 10).kanan, g(usb, 10).arah], [[3, 2], [4, 5], [5, 2], [9]])
  assert.deepEqual(["a", "b", "x", "y", "lb", "rb", "lt", "rt", "pilih", "mulai", "r3"].map((t) => nama(g(usb, 6), t)), [2, 1, 3, 0, 6, 7, 4, 5, 8, 9, 11])
  assert.deepEqual(g("0810-0001- USB Gamepad          ", 6), g(usb, 6))
  assert.deepEqual([g("Xbox (Vendor: 045e Product: 02ea)", 8).pelatuk, g("apa saja", 4, "standard").kanan], [[2, 5], [2, 3]])
})
