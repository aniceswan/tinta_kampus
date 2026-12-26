<div align="center">

# Tinta Brawijaya

**Peta 3D kampus Universitas Brawijaya, Malang**

<a href="https://yube3d.online"><img src="docs/gambar/bundaran.jpg" alt="Bundaran dan menara jam UB sore hari, dengan gedung FEB dan Masjid Raden Patah di belakangnya" width="100%"></a>

### [Buka petanya di yube3d.online](https://yube3d.online)

[Fitur](#fitur) · [Menjalankan](#menjalankan) · [Cara kerja](#cara-kerja) · [Ikut membantu](#ikut-membantu) · [Kredit](#kredit-dan-lisensi) · [English](#in-english)

</div>

Jelajahi kampus UB langsung dari peramban: terbang di atasnya, berjalan kaki dari gerbang Veteran sampai Bundaran, atau ikut tur drone yang bercerita. Tanpa memasang apa pun.

<table>
<tr>
<td width="50%"><img src="docs/gambar/gapura.jpg" alt="Gerbang Veteran dan patung Raden Wijaya"><br><sub>Gerbang Veteran dan patung Raden Wijaya</sub></td>
<td width="50%"><img src="docs/gambar/fkg.jpg" alt="Fakultas Kedokteran Gigi, pagi hari"><br><sub>Fakultas Kedokteran Gigi, pagi hari</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/gambar/rektorat.jpg" alt="Rektorat menjelang magrib"><br><sub>Rektorat menjelang magrib</sub></td>
<td width="50%"><img src="docs/gambar/utara.jpg" alt="Sisi utara kampus, dengan gunung di kejauhan"><br><sub>Sisi utara kampus, dengan gunung di kejauhan</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/gambar/kampus.jpg" alt="Seluruh kampus dan kota di sekelilingnya"><br><sub>Seluruh kampus dan kota di sekelilingnya</sub></td>
<td width="50%"><img src="docs/gambar/malam.jpg" alt="Bundaran di malam hari"><br><sub>Bundaran di malam hari</sub></td>
</tr>
</table>

<sub>Semua gambar di atas diambil langsung dari petanya.</sub>

## Fitur

Kampus UB di Jalan Veteran: gerbang, Bundaran, Rektorat, masjid, semua fakultas, halaman, jalan, dan pepohonannya, lalu kota Malang sampai sekitar 2 km di sekelilingnya.

- **Jelajahi.** Geser, putar, miringkan, dan perbesar. Klik gedung untuk membaca ceritanya.
- **Jalan kaki.** Setinggi mata, di jalan dan trotoarnya. Bisa loncat, dan dinding tetap dinding.
- **Tur drone.** Penerbangan hampir empat menit yang dipandu suara, dari gerbang Veteran ke FKG, Bundaran, Rektorat, lalu memutari Fakultas Teknik.
- **Pagi, siang, sore, malam.** Cahaya, bayangan, dan lampunya ikut berganti.
- **Pencarian.** Juga dengan sebutan sehari-hari: "filkom", "rektorat", "samantha krida".
- **Info gedung.** Keterangan untuk semua gedung bernama, masing-masing dengan sumbernya.
- **Simpan gambar dan bagikan tautan** persis dari sudut yang sedang dilihat.
- **Mouse, touchpad, layar sentuh, keyboard, atau gamepad.** Daftar kendalinya ada di Pengaturan > Tentang kampus.
- **Laptop, tablet, dan ponsel.** Kualitas gambar menyesuaikan perangkat dan bisa diganti di Pengaturan.

## Menjalankan

Perlu [Node.js](https://nodejs.org) 22.18 atau lebih baru dan [pnpm](https://pnpm.io).

```sh
git clone https://github.com/aniceswan/tinta_kampus.git
cd tinta_kampus/ub
pnpm install
pnpm dev
```

| Perintah | Gunanya |
| --- | --- |
| `pnpm dev` | server pengembangan |
| `pnpm build` | hasil siap tayang di `dist/` |
| `pnpm preview` | menyajikan `dist/` |
| `pnpm check` | tipe, gaya kode, dan tes sekaligus |

<details>
<summary><b>Alamat yang membawa keadaan awal</b></summary>

| Parameter | Contoh | Artinya |
| --- | --- | --- |
| `waktu` | `?waktu=malam` | `pagi`, `siang`, `sore`, atau `malam` |
| `mode` | `?mode=tur` | langsung `jalan` atau `tur` |
| `gedung` | `?gedung=Rektorat` | menuju sebuah gedung |
| `x`, `y`, `jarak`, `arah`, `sudut` | `?x=0&y=-100&jarak=260` | letak kamera: meter dari tengah kampus, dan derajat |
| `kualitas` | `?kualitas=tinggi` | `hemat`, `seimbang`, `tinggi`, atau `ultra` |
| `menu`, `label` | `?menu=0&label=0` | tanpa menu awal, tanpa nama gedung |

</details>

## Cara kerja

Tidak ada berkas model 3D di sini. Gedung, jalan, pohon, dan kendaraan **dibentuk oleh kode** di perangkatmu saat peta dibuka, dari data peta dan ukuran yang ringkas, lalu digambar dengan [three.js](https://threejs.org).

```mermaid
flowchart LR
  A["OpenStreetMap,<br>ketinggian tanah"] --> B["alat-ub/<br>pembuat data"]
  B --> C["public/nyata/<br>data ringkas"]
  C --> D["pekerja latar<br>membentuk gedung,<br>halaman, dan pohon"]
  D --> E["mesin gambar<br>cahaya, bayangan,<br>penghalusan"]
  E --> F["peta di layar"]
```

- **Pembentukan di latar.** Bentuk 3D dibuat di *web worker*, jadi halaman tetap menanggapi selagi memuat.
- **Hanya yang tampak.** Yang di luar pandangan atau terlalu kecil di layar tidak digambar.
- **Cahaya langit.** Saat memuat, kampus dilihat dari 64 arah langit untuk mengetahui bagian yang teduh.
- **Gambar yang dikumpulkan.** Tiap bingkai digambar lebih jarang daripada layar, lalu dikumpulkan antarbingkai menjadi gambar yang tajam.
- **Resolusi lentur.** Kalau perangkat mulai kewalahan, resolusinya turun sebentar supaya geraknya tetap lancar.

| Tempat | Isi |
| --- | --- |
| `src/kampus/nyata/` | mesin gambar, kamera, tur, dan antarmuka |
| `src/kampus/nyata/gedung/` | bentuk gedung: penanda khas dibuat satu per satu, sisanya dari resep |
| `src/kampus/nyata/halaman/` | gerbang, Bundaran, jalan, sungai, kendaraan, dan pohon |
| `src/kampus/data/` | data peta, rupa gedung, dan cerita beserta sumbernya |
| `public/nyata/` | data ringkas, tekstur, dan suara tur |
| `alat-ub/` | pembuat data di `public/nyata/`; `potret.mjs` memotret gambar di halaman ini |
| `test/` | tes |

### Seberapa tepat

Tapak gedung dan jalan berasal dari OpenStreetMap; rupa gedung dicocokkan dengan foto. Yang tidak ada fotonya dibuat sewajarnya, begitu juga letak kendaraan dan benda kecil.

## Ikut membantu

Ada gedung yang salah nama, atap yang keliru warna, atau bagian yang berubah sejak dipetakan? [Buka *issue*](https://github.com/aniceswan/tinta_kampus/issues) dan sebutkan gedungnya. Tangkapan layar dari peta sangat membantu.

Untuk mengirim kode:

1. *Fork* repo ini, lalu buat cabang baru.
2. Ubah, lalu jalankan `pnpm check` sampai lulus.
3. Kirim *pull request* dengan gambar sebelum dan sesudahnya.

Dua aturan: keterangan gedung harus punya sumber, dan **foto atau citra satelit tidak boleh dimasukkan ke repo**. Keduanya hanya acuan bentuk.

## Kredit dan lisensi

- Data peta: © [kontributor OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL. Kota di sekelilingnya lewat [OpenFreeMap](https://openfreemap.org).
- Muka tanah: AWS Terrain Tiles (SRTM, NASA/USGS) dan Copernicus DEM GLO-30.
- Tekstur: [Poly Haven](https://polyhaven.com) dan [ambientCG](https://ambientcg.com), CC0.
- Huruf: Barlow, Poppins, dan Liberation Serif, SIL OFL.
- Penggambar: [three.js](https://threejs.org), MIT.
- Suara tur dibuat dengan [ElevenLabs](https://elevenlabs.io), **hanya untuk pemakaian nonkomersial**. Musik latarnya dibuat sendiri.
- Proyek ini berawal dari [Inkline Town](https://github.com/SandroMaglione/inkline-town) oleh Sandro Maglione, Apache-2.0.

Kodenya berlisensi [Apache 2.0](LICENSE); rincian bahan pihak lain ada di [NOTICE](NOTICE). Data peta tetap ODbL, dan rekaman suara tur tidak termasuk lisensi kode.

Proyek pribadi, bukan produk resmi Universitas Brawijaya.

Lihat juga **[Tinta Ganesha](https://github.com/aniceswan/tinta_kampus/tree/main/itb)**, peta 3D kampus ITB.

## In English

A realistic 3D map of Universitas Brawijaya, Malang, Indonesia, that runs in the browser: fly over it, walk through it, or take a narrated drone tour. Every building, road, and tree is shaped by code on your device from OpenStreetMap data and measurements, then drawn with three.js; there are no 3D model files. Try it at [yube3d.online](https://yube3d.online), or run it with `pnpm install && pnpm dev`. Code: Apache 2.0. Map data: © OpenStreetMap contributors, ODbL. Issues and pull requests are welcome in Indonesian or English.
