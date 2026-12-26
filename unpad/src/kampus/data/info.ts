/**
 * Info dan sejarah Universitas Padjadjaran, Jatinangor, dari sumber terbuka. Hanya yang ada sumbernya yang ditulis.
 */
import type { Building } from "../campus.ts"

export interface Source {
  readonly title: string
  readonly url: string
}
export interface BuildingInfo {
  /** Nama resmi atau nama lain gedung. */
  readonly official?: string
  /** Ringkas: kapan dibangun/diresmikan. */
  readonly built?: string
  readonly architect?: string
  /** Fungsi sekarang. */
  readonly use: string
  /** Sejarah, satu paragraf tiap butir. */
  readonly history: ReadonlyArray<string>
  /** Fakta menarik dan cerita kampus. */
  readonly facts?: ReadonlyArray<string>
  readonly sources: ReadonlyArray<Source>
  /** Gedung dengan cerita sendiri: tampil di daftar "Tentang kampus" dan namanya ditonjolkan di peta. */
  readonly unggulan?: true
}

const S = {
  cnn: { title: "CNN Indonesia: Daftar Fakultas dan Jurusan di Unpad", url: "https://www.cnnindonesia.com/edukasi/20220104151207-566-742460/daftar-fakultas-dan-jurusan-di-unpad" },
  pp: { title: "Peraturan Pemerintah No. 37 Tahun 1957 (JDIH BPK)", url: "https://peraturan.bpk.go.id/Details/76736/pp-no-37-tahun-1957" },
  wiki: { title: "Wikipedia: Padjadjaran University", url: "https://en.wikipedia.org/wiki/Padjadjaran_University" },
  unpad: { title: "Unpad: History", url: "https://unpad.ac.id/en/?p=6375" },
  rektorat: { title: "detikEdu: Uniknya Gedung Rektorat Unpad", url: "https://www.detik.com/edu/detikpedia/d-5568982/uniknya-gedung-rektorat-unpad-mirip-koloseum-roma-berkonsep-desa-bambu" },
  kandaga: { title: "Bibliotika (Universitas Negeri Malang): Grha Kandaga Unpad", url: "https://journal2.um.ac.id/index.php/bibliotika/article/download/30584/11560" },
  kandagaSitus: { title: "Kandaga Unpad", url: "https://kandaga.unpad.ac.id/en" },
  bersyukur: { title: "Unpad: Unpad Bersyukur", url: "https://www.unpad.ac.id/en/?p=37501" },
  lab: { title: "Unpad: Opening of Central Laboratory", url: "https://www.unpad.ac.id/en/?p=39483" },
  feb: { title: "Unpad: FEB Building in Jatinangor", url: "https://www.unpad.ac.id/en/?p=36268" },
  febPindah: { title: "Unpad: FEB and FH Students in Jatinangor", url: "https://www.unpad.ac.id/en/?p=33126" },
  perawat: { title: "Unpad: Faculty of Nursing Moved to New Building", url: "https://www.unpad.ac.id/en/?p=34536" },
  fpik: { title: "Unpad: Two New Buildings of FPIK", url: "https://www.unpad.ac.id/en/?p=34283" },
  stadion: { title: "Unpad: Unpad Stadium and the U-20 World Cup", url: "https://fib.unpad.ac.id/en/unpad-stadium-prepares-to-welcome-the-u-20-world-cup" },
  olahraga: { title: "Unpad: Sport facilities", url: "https://www.unpad.ac.id/en/?p=7511" },
  tugu: { title: "Unpad: Tugu Makalangan", url: "https://www.unpad.ac.id/en/?p=126836" },
  cincin: { title: "Good News From Indonesia: Jembatan Cincin", url: "https://www.goodnewsfromindonesia.id/2023/08/25/sekilas-jembatan-cincin-arsitektur-jalur-kereta-ala-romawi-di-jatinangor" },
  mojok: { title: "Mojok: Jembatan Cincin Jatinangor", url: "https://mojok.co/terminal/jembatan-cincin-jatinangor-saksi-bisu-perubahan-wajah-jatinangor/" },
  tsukuba: { title: "Mojok: Unpad Jatinangor dan Kota Akademik Tsukuba", url: "https://mojok.co/terminal/unpad-jatinangor-dan-inspirasi-kota-akademik-tsukuba/" },
  arboretum: { title: "Antara Jabar: Arboretum Unpad", url: "https://jabar.antaranews.com/berita/52228/arboretum-unpad-jadi-wahana-wisata-pendidikan" },
  osm: { title: "OpenStreetMap", url: "https://www.openstreetmap.org/" }
} satisfies Record<string, Source>

interface Fakultas { readonly nama: string; readonly berdiri: string; readonly cerita: ReadonlyArray<string>; readonly sumber: ReadonlyArray<Source> }
const F = {
  fk: { nama: "Fakultas Kedokteran", berdiri: "Fakultasnya berdiri 1957, bersama Unpad", cerita: ["Gagasan fakultas kedokteran di Bandung muncul dalam kongres Ikatan Dokter Indonesia di Surabaya pada 1953. Fakultasnya berdiri bersamaan dengan Unpad.", "Selain Kedokteran, di fakultas ini ada Kedokteran Hewan dan Kebidanan."], sumber: [S.cnn] },
  fkg: { nama: "Fakultas Kedokteran Gigi", berdiri: "Fakultasnya berdiri 1 September 1959", cerita: ["Program sarjananya satu, Kedokteran Gigi, dilanjutkan pendidikan profesi dan spesialis."], sumber: [S.cnn] },
  mipa: { nama: "Fakultas Matematika dan Ilmu Pengetahuan Alam", berdiri: "Fakultasnya berdiri 1958", cerita: ["Peresmian fakultas ini dilakukan Presiden Soekarno pada 17 November 1959.", "Farmasi dan Geologi, yang sekarang jadi fakultas sendiri, dulunya jurusan di sini."], sumber: [S.cnn] },
  faperta: { nama: "Fakultas Pertanian", berdiri: "Fakultasnya berdiri 1 September 1959", cerita: ["Fakultas Pertanian yang pertama pindah ke Jatinangor, saat Unpad mulai memindahkan kuliahnya ke sini secara bertahap sejak 1983."], sumber: [S.cnn, S.unpad] },
  fisip: { nama: "Fakultas Ilmu Sosial dan Ilmu Politik", berdiri: "Fakultasnya berdiri 12 Agustus 1960", cerita: ["Program studinya antara lain Hubungan Internasional, Administrasi Publik, Ilmu Pemerintahan, Antropologi, Sosiologi dan Ilmu Politik."], sumber: [S.cnn] },
  fib: { nama: "Fakultas Ilmu Budaya", berdiri: "Dibuka 1 November 1958 sebagai Fakultas Sastra", cerita: ["Ada Sastra Sunda di sini, berdampingan dengan Indonesia, Inggris, Prancis, Jepang, Rusia, Jerman dan Arab, juga Ilmu Sejarah."], sumber: [S.cnn] },
  psb: { nama: "Pusat Studi Bahasa Jepang", berdiri: "", cerita: ["Kelompok gedung ini berdiri di sebelah Fakultas Ilmu Budaya, yang punya program studi Sastra Jepang."], sumber: [S.osm, S.cnn] },
  fapsi: { nama: "Fakultas Psikologi", berdiri: "Fakultasnya diresmikan 2 September 1961", cerita: ["Program studinya satu, Psikologi, dari sarjana sampai doktor."], sumber: [S.cnn] },
  fikom: { nama: "Fakultas Ilmu Komunikasi", berdiri: "Fakultasnya berdiri 18 September 1960 sebagai Fakultas Publisistik", cerita: ["Sering disebut fakultas ilmu komunikasi pertama di Indonesia. Jurnalistik, Hubungan Masyarakat, Televisi dan Film, sampai Perpustakaan ada di sini."], sumber: [S.cnn] },
  fkep: { nama: "Fakultas Keperawatan", berdiri: "Menjadi fakultas 8 Juni 2005; gedung barunya diresmikan 21 Juli 2016", cerita: ["Awalnya program studi di bawah Fakultas Kedokteran."], sumber: [S.cnn, S.perawat] },
  fpik: { nama: "Fakultas Perikanan dan Ilmu Kelautan", berdiri: "Menjadi fakultas pada 2005", cerita: ["Awalnya Jurusan Perikanan. Dua gedung barunya di Jatinangor diresmikan 14 Juli 2016."], sumber: [S.cnn, S.fpik] },
  ftip: { nama: "Fakultas Teknologi Industri Pertanian", berdiri: "Fakultasnya berdiri 13 September 2005", cerita: ["Program studinya Teknik Pertanian, Teknologi Pangan, dan Teknologi Industri Pertanian."], sumber: [S.cnn, S.wiki] },
  ftg: { nama: "Fakultas Teknik Geologi", berdiri: "Menjadi fakultas 12 Desember 2007", cerita: ["Berawal dari Jurusan Geologi yang dibuka pada 1959."], sumber: [S.cnn] },
  feb: { nama: "Fakultas Ekonomi dan Bisnis", berdiri: "Fakultasnya berdiri 18 September 1957; gedung Jatinangor diresmikan 19 Agustus 2016", cerita: ["Salah satu fakultas pertama Unpad. Mahasiswa barunya mulai kuliah di Jatinangor pada tahun ajaran 2016/2017; sebelumnya semua di Jalan Dipati Ukur, Bandung."], sumber: [S.cnn, S.feb, S.febPindah] }
} satisfies Record<string, Fakultas>
const dekanat = (f: Fakultas): BuildingInfo => ({ official: `Dekanat ${f.nama}`, ...(f.berdiri ? { built: f.berdiri } : {}), use: `Kantor pimpinan dan layanan ${f.nama}.`, history: f.cerita, sources: f.sumber, unggulan: true })
const gedung = (f: Fakultas, use = `Ruang kuliah dan laboratorium ${f.nama}.`): BuildingInfo => ({ ...(f.berdiri ? { built: f.berdiri } : {}), use, history: f.cerita, sources: f.sumber })
const kecil = (use: string): BuildingInfo => ({ use, history: [], sources: [S.osm] })

export const buildingInfo: ReadonlyArray<readonly [RegExp, BuildingInfo]> = [
  [/^Koridor/i, kecil("Selasar beratap penghubung antargedung.")],
  [/^Gedung Rektorat Unpad$/i, {
    official: "Gedung Rektorat Universitas Padjadjaran", built: "Dipakai sejak 5 Januari 2012", architect: "Yogi Yogama Suhamdan, pemenang sayembara 2009",
    use: "Kantor rektor dan pusat administrasi universitas.",
    history: ["Rancangannya dipilih lewat sayembara bersama Ikatan Arsitek Indonesia pada 2009. Judulnya Lembur Awi, bahasa Sunda untuk kampung bambu, dan kulit gedungnya memang meniru anyaman.", "Bentuk bulatnya dikaitkan dengan kebiasaan orang Sunda berkumpul, dan dengan tugas gedung ini menyatukan semua fakultas."],
    facts: ["Pola krawangnya memakai motif kujang.", "Di tengahnya ada halaman terbuka yang memasukkan cahaya dan angin.", "Luasnya sekitar 14.000 m², empat lantai dan satu lantai bawah tanah."],
    sources: [S.rektorat, S.unpad], unggulan: true
  }],
  [/^Masjid Raya Unpad/i, {
    official: "Masjid Raya Universitas Padjadjaran, Bale Aweuhan", use: "Masjid utama kampus Jatinangor, juga dipakai untuk acara universitas.",
    history: ["Dua ujung atapnya menjulang seperti tanduk, mengapit dinding putih bercelah tegak. Tangga lebarnya menghadap ke arah stadion dan gerbang."],
    sources: [S.bersyukur], unggulan: true
  }],
  [/^Masjid Ibnu Sina$/i, { use: "Masjid di sisi timur kampus, dekat asrama Bale Padjadjaran.", history: ["Atapnya tajug bersusun dua, bentuk yang lazim pada masjid-masjid lama di Jawa."], sources: [S.osm], unggulan: true }],
  [/^Masjid|Musholla/i, kecil("Tempat salat di dalam kampus.")],
  [/^Kandaga/i, {
    official: "Grha Kandaga, perpustakaan pusat Unpad", built: "Layanannya dibuka Agustus 2016", use: "Perpustakaan pusat: ruang baca, koleksi cetak dan digital, ruang diskusi dan seminar.",
    history: ["Gedungnya empat lantai, dengan luas sekitar 4.000 m². Denahnya bundar, dengan halaman lonjong di tengahnya."], sources: [S.kandaga, S.kandagaSitus], unggulan: true
  }],
  [/^(Hall (Basket|Futsal)|Bale Santika)/i, { official: "Bale Santika", use: "Gedung olahraga dalam ruangan, juga dipakai sebagai aula besar.", history: ["Unpad punya dua pusat olahraga di Jatinangor: Bale Santika untuk yang di dalam ruangan dan Stadion Jati Padjadjaran untuk yang di luar."], sources: [S.olahraga], unggulan: true }],
  [/^Laboratorium Sentral/i, { built: "Diresmikan 2 Desember 2016", use: "Laboratorium bersama untuk penelitian semua fakultas.", history: ["Peresmiannya sekaligus menandai selesainya 18 gedung yang dibangun dengan dana Islamic Development Bank."], sources: [S.lab], unggulan: true }],
  [/^Asrama Bale Padjadjaran/i, { official: "Asrama mahasiswa Bale Padjadjaran", use: "Tempat tinggal mahasiswa di dalam kampus.", history: [], sources: [S.osm] }],
  [/^PPBS/i, { use: "Gedung kuliah dan laboratorium ilmu dasar.", history: ["PPBS terdiri dari empat gedung, A sampai D, yang berjajar di lereng barat Bale Santika."], sources: [S.osm] }],
  [/^Dekanat Fakultas Kedokteran Gigi/i, dekanat(F.fkg)], [/FKG/, gedung(F.fkg)],
  [/^Dekanat Fakultas Kedokteran$/i, dekanat(F.fk)], [/Kedokteran|\bFK\b/i, gedung(F.fk)],
  [/^Dekanat Fakultas MIPA/i, dekanat(F.mipa)], [/^Perpustakaan FMIPA/i, gedung(F.mipa, "Perpustakaan Fakultas MIPA.")],
  [/^Kantin/i, kecil("Tempat makan mahasiswa.")], [/MIPA/i, gedung(F.mipa)],
  [/^Dekanat Faperta/i, dekanat(F.faperta)], [/Faperta|PEDCA/i, gedung(F.faperta)],
  [/^Dekanat FISIP/i, dekanat(F.fisip)], [/FISIP/i, gedung(F.fisip)],
  [/^Dekanat Fakultas Ilmu Budaya/i, dekanat(F.fib)], [/\bFIB\b/i, gedung(F.fib)], [/PSBJ|Bahasa Jepang/i, gedung(F.psb, "Ruang kuliah dan pertemuan Pusat Studi Bahasa Jepang.")],
  [/^Gedung 1 FAPSI/i, dekanat(F.fapsi)], [/^Gazebo/i, kecil("Tempat duduk mahasiswa.")], [/FAPSI/i, gedung(F.fapsi)],
  [/^Dekanat Fikom/i, dekanat(F.fikom)], [/Fikom/i, gedung(F.fikom)],
  [/^Dekanat Fakultas Keperawatan/i, dekanat(F.fkep)],
  [/^FPIK$/i, dekanat(F.fpik)], [/FPIK/i, gedung(F.fpik)],
  [/^Dekanat FTIP/i, dekanat(F.ftip)], [/FTIP/i, gedung(F.ftip)],
  [/^Dekanat FTG/i, dekanat(F.ftg)], [/FTG/i, gedung(F.ftg)],
  [/FEB/, { ...gedung(F.feb), unggulan: true }],
  [/Vokasi/i, kecil("Ruang kuliah program vokasi.")], [/^Student Cent/i, kecil("Sekretariat dan ruang kegiatan mahasiswa.")],
  [/^(Bank|BNI)/i, kecil("Kantor layanan bank di gerbang kampus.")], [/^Pos /i, kecil("Pos jaga keamanan kampus.")],
  [/^Lapang/i, kecil("Lapangan dan tempat parkir beratap.")], [/^(PAKILUN|Ayam Penyet|Caldera)/i, kecil("Tempat makan mahasiswa.")],
]

/** Cerita kampus (panel "Tentang kampus"). */
export const campusStory: BuildingInfo = {
  official: "Universitas Padjadjaran · Jatinangor, Sumedang",
  built: "Berdiri 11 September 1957, mulai pindah ke Jatinangor 1983",
  use: "Kampus utama Universitas Padjadjaran di kaki Gunung Manglayang.",
  history: [
    "Unpad didirikan dengan Peraturan Pemerintah No. 37 Tahun 1957 yang berlaku sejak 11 September 1957, lalu diresmikan Presiden Soekarno pada 24 September 1957. Rektor pertamanya Prof. Iwa Koesoemasoemantri. Namanya diambil dari Kerajaan Padjadjaran.",
    "Awalnya semua kuliah di Bandung, tersebar di banyak tempat. Lahan di Jatinangor ini bekas perkebunan Baron Baud yang sudah ada sejak 1840. Fakultas Pertanian yang pertama pindah, dan rektoratnya menyusul pada 5 Januari 2012.",
    "Kampusnya naik mengikuti lereng: gerbang di selatan kira-kira 55 meter lebih rendah daripada rektorat di utara. Kalau jalan kaki, terasa.",
    "Tugu Makalangan di gerbang, setinggi 14 meter, diresmikan 4 Oktober 2024. Makalangan bahasa Sunda, artinya siap berlaga.",
    "Arboretumnya bermula pada 1995 dari 1,98 hektare, untuk menyelamatkan tanaman khas Jawa Barat. Sekarang menjadi salah satu bagian kampus yang paling rimbun.",
    "Di timur kampus ada Jembatan Cincin atau Viaduk Cikuda, dibangun perusahaan kereta Staatsspoorwegen pada 1917 sampai 1918 untuk jalur Rancaekek ke Tanjungsari. Relnya sudah tidak ada; sepuluh lengkungnya masih dilewati pejalan kaki dan motor."
  ],
  sources: [S.pp, S.wiki, S.unpad, S.tsukuba, S.tugu, S.arboretum, S.cincin, S.mojok, S.stadion]
}

/** Info gedung di dalam kampus; gedung kota di sekitarnya hanya punya keterangan umum. */
export function infoOf(b: Building): BuildingInfo | null {
  if (!b.campus) return null
  if (b.id === 168610496) return { use: "Tribun penonton Stadion Jati Padjadjaran.", history: ["Stadionnya dipakai sebagai tempat latihan pada Asian Games 2018, lalu rumputnya diperbarui untuk persiapan Piala Dunia U-20."], sources: [S.stadion], unggulan: true }
  for (const [re, info] of buildingInfo) if (re.test(b.name)) return info
  return null
}
