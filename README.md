<div align="center">

# Tinta Kampus

**Peta 3D kampus-kampus Indonesia, langsung di peramban**

</div>

Terbang di atas kampus, berjalan kaki di jalannya, atau ikut tur drone yang bercerita. Tanpa memasang apa pun, di laptop, tablet, maupun ponsel.

<table>
<tr>
<td width="50%"><a href="https://yube3d.online"><img src="ub/docs/gambar/bundaran.jpg" alt="Bundaran dan menara jam UB sore hari"></a></td>
<td width="50%"><a href="https://itbtown.online"><img src="itb/docs/gambar/poros.jpg" alt="Poros kampus ITB Ganesha sore hari"></a></td>
</tr>
<tr>
<td><b>Tinta Brawijaya</b><br>Universitas Brawijaya, Malang<br><a href="https://yube3d.online">Buka petanya</a> · <a href="ub">Kode dan keterangan</a></td>
<td><b>Tinta Ganesha</b><br>ITB Ganesha, Bandung<br><a href="https://itbtown.online">Buka petanya</a> · <a href="itb">Kode dan keterangan</a></td>
</tr>
<tr>
<td width="50%"><a href="unpad"><img src="unpad/docs/gambar/rektorat.jpg" alt="Gedung Rektorat Unpad Jatinangor sore hari"></a></td>
<td width="50%"><a href="unpad"><img src="unpad/docs/gambar/jembatan.jpg" alt="Jembatan Cincin di atas lembah Cikuda"></a></td>
</tr>
<tr>
<td colspan="2"><b>Tinta Padjadjaran</b><br>Universitas Padjadjaran, Jatinangor<br><a href="unpad">Kode dan keterangan</a></td>
</tr>
</table>

<sub>Semua gambar diambil langsung dari petanya.</sub>

## Isi repo

| Folder | Kampus | Alamat |
| --- | --- | --- |
| [`ub/`](ub) | Universitas Brawijaya, Malang | [yube3d.online](https://yube3d.online) |
| [`itb/`](itb) | Institut Teknologi Bandung, kampus Ganesha | [itbtown.online](https://itbtown.online) |
| [`unpad/`](unpad) | Universitas Padjadjaran, Jatinangor | jalankan sendiri, lihat di bawah |

Tiap folder berdiri sendiri: kode, data, tes, dan README-nya lengkap di dalamnya. Mesin gambarnya sama, gedung dan halamannya dibuat khusus untuk kampus itu.

## Menjalankan

Perlu [Node.js](https://nodejs.org) 22.18 atau lebih baru dan [pnpm](https://pnpm.io).

```sh
git clone https://github.com/aniceswan/tinta_kampus.git
cd tinta_kampus/ub      # atau tinta_kampus/itb, tinta_kampus/unpad
pnpm install
pnpm dev
```

`pnpm build` membuat hasil siap tayang di `dist/`, dan `pnpm check` menjalankan tipe, gaya kode, dan tes sekaligus.

## Cara kerja singkat

Tidak ada berkas model 3D. Gedung, jalan, pohon, dan kendaraan dibentuk oleh kode di perangkatmu saat peta dibuka, dari data OpenStreetMap, ketinggian tanah, dan ukuran yang ringkas, lalu digambar dengan [three.js](https://threejs.org). Penjelasan lengkapnya ada di README tiap kampus.

## Ikut membantu

Menemukan gedung yang salah nama, atap yang keliru warna, atau bagian yang sudah berubah? [Buka *issue*](https://github.com/aniceswan/tinta_kampus/issues), sebutkan kampus dan gedungnya, dan sertakan tangkapan layar kalau ada.

Dua aturan: keterangan gedung harus punya sumber, dan **foto atau citra satelit tidak boleh dimasukkan ke repo**. Keduanya hanya acuan bentuk.

## Kredit dan lisensi

Kodenya berlisensi [Apache 2.0](LICENSE). Data peta © [kontributor OpenStreetMap](https://www.openstreetmap.org/copyright), ODbL. Suara tur dibuat dengan [ElevenLabs](https://elevenlabs.io), hanya untuk pemakaian nonkomersial, dan tidak termasuk lisensi kode. Rincian tiap bahan ada di [NOTICE](NOTICE), juga di NOTICE [UB](ub/NOTICE), [ITB](itb/NOTICE), dan [Unpad](unpad/NOTICE).

Proyek pribadi, bukan produk resmi universitas mana pun.

## In English

Realistic 3D maps of Indonesian university campuses that run in the browser: Universitas Brawijaya in Malang ([yube3d.online](https://yube3d.online)) and ITB Ganesha in Bandung ([itbtown.online](https://itbtown.online)). Fly over them, walk through them, or take a narrated drone tour. Each folder is a self-contained project; run one with `pnpm install && pnpm dev` inside it. Code: Apache 2.0. Map data: © OpenStreetMap contributors, ODbL.
