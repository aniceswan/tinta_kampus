<div align="center">

# Tinta Ganesha

**Peta 3D kampus ITB Ganesha, Bandung**

<a href="https://itbtown.online"><img src="docs/gambar/poros.jpg" alt="Poros kampus ITB sore hari, diapit atap Labtek kembar dengan kolam Indonesia Tenggelam di tengahnya" width="100%"></a>

### [Buka petanya di itbtown.online](https://itbtown.online)

[Fitur](#fitur) · [Menjalankan](#menjalankan) · [Cara kerja](#cara-kerja) · [Ikut membantu](#ikut-membantu) · [Kredit](#kredit-dan-lisensi) · [English](#in-english)

</div>

Jelajahi kampus ITB Ganesha langsung dari peramban: terbang di atasnya, berjalan kaki sampai ke dalam terowongan, atau ikut tur drone yang bercerita. Tanpa memasang apa pun.

<table>
<tr>
<td width="50%"><img src="docs/gambar/gerbang.jpg" alt="Gerbang depan dan rambatan bunganya"><br><sub>Gerbang depan dan rambatan bunganya</sub></td>
<td width="50%"><img src="docs/gambar/aula.jpg" alt="Aula dan pelataran parkirnya"><br><sub>Aula dan pelataran parkirnya</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/gambar/kolam.jpg" alt="Kolam Indonesia Tenggelam"><br><sub>Kolam Indonesia Tenggelam</sub></td>
<td width="50%"><img src="docs/gambar/taman.jpg" alt="Di antara dua Labtek kembar"><br><sub>Di antara dua Labtek kembar</sub></td>
</tr>
<tr>
<td width="50%"><img src="docs/gambar/utara.jpg" alt="Saraga, Sabuga, dan kampus dari utara"><br><sub>Saraga, Sabuga, dan kampus dari utara</sub></td>
<td width="50%"><img src="docs/gambar/malam.jpg" alt="Poros kampus di malam hari"><br><sub>Poros kampus di malam hari</sub></td>
</tr>
</table>

<sub>Semua gambar di atas diambil langsung dari petanya.</sub>

## Fitur

Seluruh kampus Ganesha beserta Sabuga, Saraga, dan Taman Ganesha: gedung, halaman, tangga, kolam, terowongan, dan pepohonannya, lalu kota Bandung sampai sekitar 2 km di sekelilingnya.

- **Jelajahi.** Geser, putar, miringkan, dan perbesar. Klik gedung untuk membaca ceritanya.
- **Jalan kaki.** Setinggi mata, di jalan dan trotoarnya. Bisa loncat, dan dinding tetap dinding.
- **Tur drone.** Penerbangan sekitar empat menit yang dipandu suara, dari gerbang depan lewat Boulevard sampai ke Saraga.
- **Pagi, siang, sore, malam.** Cahaya, bayangan, dan lampunya ikut berganti.
- **Pencarian.** Juga dengan sebutan sehari-hari: "sabuga", "cc", "albar".
- **Info gedung.** Keterangan gedung dengan denah dan sumbernya.
- **Simpan gambar dan bagikan tautan** persis dari sudut yang sedang dilihat.
- **Mouse, touchpad, layar sentuh, keyboard, atau gamepad.** Daftar kendalinya ada di Pengaturan > Tentang kampus.
- **Laptop, tablet, dan ponsel.** Kualitas gambar menyesuaikan perangkat dan bisa diganti di Pengaturan.

## Menjalankan

Perlu [Node.js](https://nodejs.org) 22.18 atau lebih baru dan [pnpm](https://pnpm.io).

```sh
git clone https://github.com/aniceswan/tinta_kampus.git
cd tinta_kampus/itb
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
| `gedung` | `?gedung=Labtek%20V` | menuju sebuah gedung |
| `x`, `y`, `jarak`, `arah`, `sudut` | `?x=0&y=-100&jarak=260` | letak kamera: meter dari tengah kampus, dan derajat |
| `kualitas` | `?kualitas=tinggi` | `hemat`, `seimbang`, `tinggi`, atau `ultra` |
| `menu`, `label` | `?menu=0&label=0` | tanpa menu awal, tanpa nama gedung |

</details>

## Cara kerja

Tidak ada berkas model 3D di sini. Gedung, jalan, pohon, dan kendaraan **dibentuk oleh kode** di perangkatmu saat peta dibuka, dari data peta dan ukuran yang ringkas, lalu digambar dengan [three.js](https://threejs.org).

```mermaid
flowchart LR
  A["OpenStreetMap,<br>ketinggian tanah"] --> B["alat-itb/<br>pembuat data"]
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
| `src/kampus/nyata/gedung/` | bentuk tiap gedung |
| `src/kampus/nyata/halaman/` | bentuk tiap halaman, tangga, kolam, dan terowongan |
| `src/kampus/data/` | data peta, rupa gedung, dan cerita beserta sumbernya |
| `public/nyata/` | data ringkas, tekstur, dan suara tur |
| `alat-itb/` | pembuat data di `public/nyata/`; `potret.mjs` memotret gambar di halaman ini |
| `test/` | tes |

### Seberapa tepat

Tapak gedung dan jalan berasal dari OpenStreetMap; letak pohon dan warna atap juga dicocokkan dengan peta resmi kampus; rupa gedung dengan foto. Yang tidak ada fotonya dibuat sewajarnya, begitu juga letak kendaraan dan benda kecil.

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

Proyek pribadi, bukan produk resmi Institut Teknologi Bandung.

Lihat juga **[Tinta Brawijaya](https://github.com/aniceswan/tinta_kampus/tree/main/ub)**, peta 3D kampus UB.

## In English

A realistic 3D map of the ITB Ganesha campus in Bandung, Indonesia, that runs in the browser: fly over it, walk through it, or take a narrated drone tour. Every building, road, and tree is shaped by code on your device from OpenStreetMap data and measurements, then drawn with three.js; there are no 3D model files. Try it at [itbtown.online](https://itbtown.online), or run it with `pnpm install && pnpm dev`. Code: Apache 2.0. Map data: © OpenStreetMap contributors, ODbL. Issues and pull requests are welcome in Indonesian or English.
