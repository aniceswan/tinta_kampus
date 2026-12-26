/** Pekerja latar pabrik.ts: menerima bekal sekali, lalu pekerjaan satu per satu. */
import { Isi, type Bekal, type NamaKerja, type Pekerjaan } from "./pabrik-isi.ts"
import { penyangga } from "./rakit.ts"

let isi: Isi | null = null
self.onmessage = (e: MessageEvent<{ readonly bekal: Bekal } | { readonly nama: NamaKerja; readonly beri: Pekerjaan[NamaKerja]["beri"] }>) => {
  const d = e.data
  if ("bekal" in d) { isi = new Isi(d.bekal); return }
  const hasil = isi!.kerjakan(d.nama, d.beri)
  self.postMessage(hasil, { transfer: [...penyangga(hasil)] })
}
