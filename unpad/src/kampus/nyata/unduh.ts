/** Mengunduh data peta. Berkas .bin disimpan termampatkan (alat-unpad/kemas.py) dan dibuka di sini. */

declare const __SIDIK__: string | undefined
/** Alamat berkas di public/nyata beserta sidiknya: peramban menyimpannya lama, dan berkas baru punya alamat baru. */
export const bersidik = (url: string) => (typeof __SIDIK__ === "string" && __SIDIK__ ? `${url}?v=${__SIDIK__}` : url)

export async function unduh(url: string): Promise<Response> {
  const r = await fetch(bersidik(url))
  if (!r.ok) throw new Error(`${url.split("/").pop() ?? url}: ${r.status}`)
  return r
}

export async function unduhBiner(url: string): Promise<ArrayBuffer> {
  const d = await (await unduh(url)).arrayBuffer(), b = new Uint8Array(d, 0, Math.min(2, d.byteLength))
  // a server may have unpacked it on the way
  if (b[0] !== 0x1f || b[1] !== 0x8b) return d
  if (typeof DecompressionStream === "function") return new Response(new Blob([d]).stream().pipeThrough(new DecompressionStream("gzip"))).arrayBuffer()
  const { gunzipSync } = await import("three/examples/jsm/libs/fflate.module.js")
  return new Uint8Array(gunzipSync(new Uint8Array(d))).buffer
}

/** Tunggu bingkai berikutnya, supaya pekerjaan di latar tak menahan gambar. */
export const bingkai = () => new Promise<void>((r) => { requestAnimationFrame(() => setTimeout(r)) })
/** Diisi mesinnya: benar bila bingkai yang baru lewat longgar, jadi masih muat pekerjaan titipan. */
export const longgar = { kini: () => true }
/** Antre sampai bingkai yang longgar: tiap pemanggil mendapat bingkainya sendiri, jadi pekerjaan berat tak pernah menumpuk. */
export const giliran = () => (antrean = antrean.then(async () => { for (let i = 0; i < 5; i++) { await bingkai(); if (longgar.kini()) return } }))
let antrean: Promise<void> = Promise.resolve()
